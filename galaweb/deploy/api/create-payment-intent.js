'use strict';

/* =========================================================
   POST /api/create-payment-intent
   ---------------------------------------------------------
   Crea (o reutiliza de forma idempotente) una reserva pending
   y su Stripe PaymentIntent. El precio se calcula SIEMPRE en el
   servidor desde el catálogo autorizado. La confirmación de la
   tarjeta ocurre en el navegador con Stripe Elements (sin redirect).
   ========================================================= */

const crypto = require('crypto');
const { getStripe } = require('../server/lib/stripe');
const { getSupabase } = require('../server/lib/supabase');
const catalog = require('../server/lib/tour-catalog');
const { computeWebPricing } = require('../server/lib/pricing-engine');
const { resolveNotesForBooking } = require('../server/lib/tour-notes');
const depositPolicy = require('../server/lib/deposit-policy');
const { handleBalanceRequest } = require('../server/lib/balance-payment');
const { isStripeTestMode } = require('../server/lib/runtime-mode');
const {
  sendJson, sendError, logServer, methodNotAllowed, readJsonBody, rejectUnknownKeys,
  isUuid, isEmail, normalizeEmail, isNonEmptyString, isPositiveInt,
  isRealYmd, isNotPastGalapagos, todayInGalapagos, getTenantId
} = require('../server/lib/http');

/* La casilla de promociones jamás debe poder romper un cobro: la validación va protegida y,
   ante cualquier problema (incluso al cargar el módulo), simplemente se ignora. */
function isValidMarketingOptin(v) {
  try {
    const cur = require('../server/lib/subscribers').SIGNUP_CONSENT_VERSION;
    return !!v && typeof v === 'object' && !Array.isArray(v) && v.accepted === true && v.version === cur;
  } catch (e) { return false; }
}

const ALLOWED_KEYS = ['request_id', 'tour_id', 'booking_date', 'guests',
  'customer_name', 'customer_email', 'customer_phone', 'notes', 'notes_ack', 'discount_code',
  'payment_plan', 'deposit_ack', 'marketing_optin'];
const MAX_GUESTS = 20;
const MAX_CODE_LEN = 30;
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sin 0/O/1/I ambiguos
const MAX_CODE_TRIES = 6;
const REUSABLE_PI_STATUSES = ['requires_payment_method', 'requires_confirmation', 'requires_action', 'processing'];

function genBookingCode(year) {
  const bytes = crypto.randomBytes(6);
  let s = '';
  for (let i = 0; i < 6; i++) s += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  return 'HA-' + year + '-' + s;
}

async function fetchByRequestId(supabase, tenant, requestId) {
  const { data, error } = await supabase
    .from('bookings').select('*')
    .eq('tenant_id', tenant).eq('client_request_id', requestId)
    .limit(1).maybeSingle();
  if (error) throw new Error('lookup failed: ' + (error.message || 'unknown'));
  return data || null;
}

/* Detecta si el MISMO request_id se reutiliza con datos DISTINTOS. No
   compara amount_cents a propósito: el importe se deriva de tour+guests,
   y si una regla de descuento cambió entre intentos NO es "otro dato" —
   es la misma solicitud. La reserva conserva su snapshot e importe
   originales (no se recalcula con la regla nueva). */
function bookingDataMismatch(row, exp) {
  return row.request_type !== 'booking'
    || row.tour_id !== exp.tour_id
    || String(row.booking_date) !== exp.booking_date
    || row.guests !== exp.guests
    || row.customer_email !== exp.emailNorm
    || (row.payment_plan || 'full') !== exp.payment_plan;
}

async function markFailed(supabase, id) {
  try {
    await supabase.from('bookings')
      .update({ payment_status: 'failed', booking_status: 'failed' })
      .eq('id', id);
  } catch (e) { logServer('markFailed', e); }
}

module.exports = async function handler(req, res) {
  try {
    if (req.method !== 'POST') return methodNotAllowed(res);

    const tenant = getTenantId(); // lanza si falta TENANT_ID → catch → 500 seguro

    let body;
    try { body = await readJsonBody(req); }
    catch (e) { return sendError(res, 400, 'INVALID_JSON', 'Request body must be valid JSON'); }

    /* Modo saldo: se despacha ANTES de validar la reserva (el cliente solo envía mode + token). */
    if (body && typeof body === 'object' && !Array.isArray(body) && body.mode !== undefined) {
      return await handleBalanceRequest(body, res, { supabase: getSupabase(), stripe: getStripe(), tenant: tenant });
    }

    if (rejectUnknownKeys(body, ALLOWED_KEYS)) {
      return sendError(res, 400, 'INVALID_BODY', 'Unexpected or invalid fields');
    }

    const { request_id, tour_id, booking_date, guests,
      customer_name, customer_email, customer_phone, notes } = body;

    if (!isUuid(request_id)) return sendError(res, 400, 'INVALID_REQUEST_ID', 'request_id must be a valid UUID');

    const tour = catalog.getSellableTour(tour_id);   // retirados (p3, punta-pitt) ya no se venden
    if (!tour) return sendError(res, 400, 'INVALID_TOUR', 'Unknown tour_id');
    if (tour.requiresQuote) return sendError(res, 400, 'QUOTE_REQUIRED', 'This experience requires a quote request');
    /* Checkout de PAQUETES reactivado: el bug de display 100x del total del modal
       se corrigió (frontend divide centavos a dólares una sola vez). El cobro
       siempre se derivó del catálogo server-side (computeWebPricing) — el navegador
       nunca envía importes (ALLOWED_KEYS no incluye 'amount'). */

    if (!isRealYmd(booking_date)) return sendError(res, 400, 'INVALID_DATE', 'booking_date must be a real YYYY-MM-DD date');
    if (!isNotPastGalapagos(booking_date)) return sendError(res, 400, 'DATE_IN_PAST', 'booking_date cannot be in the past');

    if (!isPositiveInt(guests)) return sendError(res, 400, 'INVALID_GUESTS', 'guests must be a positive integer');
    if (guests < tour.minGuests) return sendError(res, 400, 'GUESTS_BELOW_MIN', 'guests is below the minimum for this experience');
    if (guests > MAX_GUESTS) return sendError(res, 400, 'GUESTS_TOO_MANY', 'guests exceeds the maximum allowed');

    if (!isNonEmptyString(customer_name, 2, 120)) return sendError(res, 400, 'INVALID_NAME', 'customer_name is required');
    if (!isEmail(customer_email)) return sendError(res, 400, 'INVALID_EMAIL', 'customer_email must be valid');
    if (customer_phone != null && (typeof customer_phone !== 'string' || customer_phone.length > 40)) {
      return sendError(res, 400, 'INVALID_PHONE', 'customer_phone is invalid');
    }
    if (notes != null && (typeof notes !== 'string' || notes.length > 1000)) {
      return sendError(res, 400, 'INVALID_NOTES', 'notes is too long');
    }
    if (body.discount_code != null && (typeof body.discount_code !== 'string' || body.discount_code.length > MAX_CODE_LEN)) {
      return sendError(res, 400, 'INVALID_DISCOUNT_CODE', 'discount_code is invalid');
    }

    /* Plan de pago: 'full' (por defecto) o 'deposit' (30 %). El depósito exige
       aceptar los términos vigentes; con 'full' deposit_ack se ignora. */
    const paymentPlan = body.payment_plan == null ? 'full' : body.payment_plan;
    if (paymentPlan !== 'full' && paymentPlan !== 'deposit') {
      return sendError(res, 400, 'INVALID_PAYMENT_PLAN', 'payment_plan must be full or deposit');
    }
    if (paymentPlan === 'deposit') {
      const dAck = body.deposit_ack;
      if (!dAck || typeof dAck !== 'object' || dAck.accepted !== true || dAck.version !== depositPolicy.DEPOSIT_TERMS_VERSION) {
        return sendError(res, 400, 'DEPOSIT_TERMS_REQUIRED', 'Please accept the deposit terms');
      }
    }

    const emailNorm = normalizeEmail(customer_email);
    const expected = { tour_id, booking_date, guests, emailNorm, payment_plan: paymentPlan };

    const supabase = getSupabase();
    const stripe = getStripe();

    /* Precio SIEMPRE del motor único (bruto, descuento, total, costo,
       snapshot). El navegador nunca envía importes. */
    let pricing;
    try { pricing = await computeWebPricing({ tenantId: tenant, tourId: tour.id, guests: guests, code: body.discount_code }); }
    catch (e) {
      if (e && e.message === 'QUOTE_ONLY') return sendError(res, 400, 'QUOTE_REQUIRED', 'This experience requires a quote request');
      /* Paquete sin precio publicado (ni fallback válido): se BLOQUEA aquí,
         ANTES de crear la reserva o el PaymentIntent. No se cobra nada. */
      if (e && e.message === 'PACKAGE_PRICE_UNAVAILABLE') return sendError(res, 409, 'PACKAGE_PRICE_UNAVAILABLE', 'Package price is not available');
      logServer('pricing', e && e.message); return sendError(res, 500, 'INTERNAL_ERROR', 'Unable to price the booking');
    }

    /* ---- idempotencia por (tenant_id, client_request_id) ---- */
    let row = await fetchByRequestId(supabase, tenant, request_id);
    let freshlyInserted = false;

    if (!row) {
      /* Elegibilidad del depósito SOLO al crear la fila: un reintento (p. ej. 3-D Secure
         tras medianoche) respeta el plan y los importes congelados de la fila existente. */
      let split = null, dDates = null;
      if (paymentPlan === 'deposit') {
        const elig = depositPolicy.isDepositEligible(tour, booking_date, todayInGalapagos());
        if (!elig.eligible) return sendError(res, 400, 'DEPOSIT_NOT_ELIGIBLE', 'Deposit is not available for this booking');
        split = depositPolicy.splitAmounts(pricing.amountCents);
        dDates = depositPolicy.depositDates(booking_date);
      }

      /* Gate + snapshot de notas (server-authoritative): si alguna nota activa
         exige aceptación y no se aceptó (o la versión no coincide), se rechaza.
         El snapshot se congela en la reserva; cambiar notas después no la altera. */
      const ackIn = (body.notes_ack && typeof body.notes_ack === 'object') ? body.notes_ack : {};
      let notesResolved;
      try {
        notesResolved = await resolveNotesForBooking({
          tenant: tenant, tourId: tour.id,
          acknowledged: ackIn.acknowledged === true, ackVersion: ackIn.version
        });
      } catch (e) { logServer('notes', e && e.message); return sendError(res, 500, 'INTERNAL_ERROR', 'Unable to load booking notes'); }
      if (notesResolved.error) return sendError(res, 400, notesResolved.error, 'Please review and accept the important notes');

      const year = todayInGalapagos().slice(0, 4);
      let insertConflict = false;
      for (let attempt = 0; attempt < MAX_CODE_TRIES; attempt++) {
        const candidate = {
          booking_code: genBookingCode(year),
          tenant_id: tenant,
          client_request_id: request_id,
          request_type: 'booking',
          tour_id: tour.id,
          tour_name: tour.name,
          unit: tour.unit,
          booking_date: booking_date,
          guests: guests,
          customer_name: customer_name.trim(),
          customer_email: emailNorm,
          customer_phone: customer_phone || null,
          notes: notes || null,
          amount_cents: pricing.amountCents,
          gross_amount_cents: pricing.grossAmountCents,
          discount_cents: pricing.discountCents,
          discount_rule_id: pricing.appliedDiscount ? pricing.appliedDiscount.id : null,
          cost_cents: pricing.costCents,
          pricing_snapshot: pricing.pricingSnapshot,
          currency: catalog.CURRENCY,
          payment_status: 'pending',
          booking_status: 'pending_payment',
          is_test: isStripeTestMode(),   // TRUE mientras el sistema use Stripe TEST; false en LIVE
          important_notes_snapshot: notesResolved.snapshot,
          notes_acknowledged_at: notesResolved.acknowledgedAt,
          notes_acknowledgement_version: notesResolved.acknowledgementVersion,
          payment_plan: paymentPlan
        };
        if (split) {
          candidate.deposit_cents = split.depositCents;
          candidate.balance_cents = split.balanceCents;
          candidate.balance_due_date = dDates.balanceDueDate;
          candidate.deposit_refundable_until = dDates.depositRefundableUntil;
          candidate.balance_refundable_until = dDates.balanceRefundableUntil;
          candidate.deposit_terms_version = depositPolicy.DEPOSIT_TERMS_VERSION;
          candidate.deposit_terms_accepted_at = new Date().toISOString();
        }
        /* Casilla opcional de promociones: SOLO con {accepted:true, version:<vigente>} exactos se
           guardan las dos columnas; cualquier otro valor se ignora en silencio (nunca un 400, nunca
           cambia las columnas del insert). Sin casilla el insert es el mismo de siempre. */
        if (isValidMarketingOptin(body.marketing_optin)) {
          candidate.marketing_optin_version = require('../server/lib/subscribers').SIGNUP_CONSENT_VERSION;
          candidate.marketing_optin_at = new Date().toISOString();
        }
        let { data: inserted, error } = await supabase.from('bookings').insert(candidate).select().single();
        /* Red de seguridad del dinero: si la migración de la casilla aún no está aplicada (columnas
           ausentes), se reintenta UNA vez sin esas dos claves. Cualquier otro error sigue igual. */
        if (error && ('marketing_optin_at' in candidate || 'marketing_optin_version' in candidate) &&
            (error.code === 'PGRST204' || error.code === '42703' || /marketing_optin/.test(error.message || ''))) {
          logServer('marketing-optin-columns', error.message || error.code);
          delete candidate.marketing_optin_version;
          delete candidate.marketing_optin_at;
          ({ data: inserted, error } = await supabase.from('bookings').insert(candidate).select().single());
        }
        if (!error) { row = inserted; freshlyInserted = true; break; }
        if (error.code === '23505') {
          const blob = (error.message || '') + ' ' + (error.details || '');
          if (blob.includes('client_request')) { insertConflict = true; break; } // otra llamada concurrente
          if (blob.includes('booking_code')) { continue; }                        // colisión de código → reintentar
          throw new Error('insert unique violation: ' + (error.message || ''));
        }
        throw new Error('insert failed: ' + (error.message || 'unknown'));
      }
      if (insertConflict) row = await fetchByRequestId(supabase, tenant, request_id);
      if (!row) return sendError(res, 500, 'INTERNAL_ERROR', 'Unable to create the booking');
    }

    /* Lo que se cobra ahora: el depósito congelado, o el total en pago completo. */
    const rowPlan = row.payment_plan || 'full';
    const chargeCents = rowPlan === 'deposit' ? row.deposit_cents : row.amount_cents;

    if (!freshlyInserted) {
      // Fila existente (previa o insertada por una llamada concurrente).
      if (bookingDataMismatch(row, expected)) {
        return sendError(res, 409, 'REQUEST_ID_CONFLICT', 'This request_id was already used with different data');
      }
      if (row.stripe_payment_intent_id) {
        let pi;
        try { pi = await stripe.paymentIntents.retrieve(row.stripe_payment_intent_id); }
        catch (e) { logServer('pi-retrieve', e); return sendError(res, 500, 'INTERNAL_ERROR', 'Unable to load payment status'); }

        if (pi.status === 'succeeded') {
          return sendJson(res, 200, { alreadyPaid: true, paymentPlan: rowPlan, bookingCode: row.booking_code, amountCents: row.amount_cents, chargeCents: chargeCents, currency: row.currency, tourName: tour.name });
        }
        if (pi.status === 'canceled') {
          return sendError(res, 409, 'PAYMENT_ATTEMPT_CANCELED', 'This payment attempt was canceled');
        }
        if (REUSABLE_PI_STATUSES.indexOf(pi.status) !== -1) {
          return sendJson(res, 200, { clientSecret: pi.client_secret, bookingCode: row.booking_code, amountCents: row.amount_cents, paymentPlan: rowPlan, chargeCents: chargeCents, currency: row.currency, tourName: tour.name });
        }
        logServer('pi-status', new Error('unexpected PI status: ' + pi.status));
        return sendError(res, 409, 'PAYMENT_ATTEMPT_UNAVAILABLE', 'This payment attempt cannot be resumed');
      }
      if (row.payment_status === 'failed' || row.booking_status === 'failed') {
        return sendError(res, 409, 'PAYMENT_ATTEMPT_FAILED', 'This payment attempt failed; start a new request');
      }
      // pending sin PaymentIntent → reutilizar esta misma fila.
    }

    /* ---- crear el PaymentIntent sobre `row` ---- */
    let pi;
    try {
      pi = await stripe.paymentIntents.create({
        amount: chargeCents,
        currency: row.currency,
        payment_method_types: ['card'],
        receipt_email: emailNorm,
        description: 'Galápagos Hook Adventure — ' + tour.name + ' (' + row.booking_code + ')',
        metadata: { booking_id: row.id, booking_code: row.booking_code, tenant_id: tenant, kind: rowPlan }
      }, { idempotencyKey: 'create-pi:' + row.id });
    } catch (e) {
      logServer('pi-create', e);
      await markFailed(supabase, row.id);
      return sendError(res, 500, 'INTERNAL_ERROR', 'Unable to initialise payment');
    }

    const { error: upErr } = await supabase.from('bookings')
      .update({ stripe_payment_intent_id: pi.id }).eq('id', row.id);
    if (upErr) {
      // El PaymentIntent se creó pero no pudimos guardarlo: cancelar + marcar failed.
      try { await stripe.paymentIntents.cancel(pi.id); } catch (e) { logServer('pi-cancel', e); }
      await markFailed(supabase, row.id);
      logServer('pi-save', upErr);
      return sendError(res, 500, 'INTERNAL_ERROR', 'Unable to complete payment setup');
    }

    return sendJson(res, 200, {
      clientSecret: pi.client_secret,
      bookingCode: row.booking_code,
      amountCents: row.amount_cents,
      paymentPlan: rowPlan,
      chargeCents: chargeCents,
      currency: row.currency,
      tourName: tour.name
    });
  } catch (err) {
    logServer('create-payment-intent', err);
    return sendError(res, 500, 'INTERNAL_ERROR', 'Unable to process the request');
  }
};

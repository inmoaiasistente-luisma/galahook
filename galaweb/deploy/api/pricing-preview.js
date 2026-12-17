'use strict';

/* =========================================================
   POST /api/pricing-preview   body: { tour_id, guests }
   ---------------------------------------------------------
   Previsualización PÚBLICA del precio de una reserva web. La usa el
   checkout para mostrar el total, y NO crea reserva ni PaymentIntent.

   Devuelve solo lo que el cliente puede ver: bruto, descuento, total,
   moneda y una etiqueta de descuento. NUNCA costos, utilidad ni la
   configuración interna. El navegador no envía ni decide importes.
   ========================================================= */

const { sendJson, sendError, logServer, methodNotAllowed, readJsonBody, rejectUnknownKeys, isPositiveInt, getTenantId, isRealYmd, isNotPastGalapagos, todayInGalapagos } = require('../server/lib/http');
const catalog = require('../server/lib/tour-catalog');
const { computeWebPricing, resolveQuoteDiscount } = require('../server/lib/pricing-engine');
const { getPublicNotesForTour } = require('../server/lib/tour-notes');
const { publicPackagePriceList } = require('../server/lib/package-pricing');
const depositPolicy = require('../server/lib/deposit-policy');

const ALLOWED_KEYS = ['tour_id', 'guests', 'discount_code', 'booking_date'];
const MAX_GUESTS = 20;
const MAX_CODE_LEN = 30;

module.exports = async function handler(req, res) {
  /* El precio canónico NUNCA se cachea: cada consulta refleja el precio vivo. */
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Pragma', 'no-cache');

  let tenant;
  try { tenant = getTenantId(); }
  catch (e) { logServer('pricing-preview', e.message); return sendError(res, 500, 'INTERNAL_ERROR', 'Unable to price'); }

  /* GET → lista PÚBLICA de precios de paquetes publicados (para las tarjetas).
     Solo campos visibles; nunca costos, márgenes, borradores ni historial. */
  if (req.method === 'GET') {
    try {
      const r = await publicPackagePriceList(tenant);
      if (!r || !r.ok) return sendError(res, 503, 'PRICES_UNAVAILABLE', 'Prices are temporarily unavailable');
      return sendJson(res, 200, { packages: r.packages, source: r.source });
    } catch (e) {
      logServer('pricing-preview:list', e && e.message);
      return sendError(res, 503, 'PRICES_UNAVAILABLE', 'Prices are temporarily unavailable');
    }
  }

  if (req.method !== 'POST') return methodNotAllowed(res);

  let body;
  try { body = await readJsonBody(req); } catch (e) { return sendError(res, 400, 'INVALID_JSON', 'Invalid JSON'); }
  if (rejectUnknownKeys(body, ALLOWED_KEYS)) return sendError(res, 400, 'INVALID_BODY', 'Unexpected or invalid fields');

  const tour = catalog.getSellableTour(body.tour_id);   // retirados ya no se cotizan
  if (!tour) return sendError(res, 400, 'INVALID_TOUR', 'Unknown tour_id');
  if (tour.requiresQuote) {
    /* Experiencia de cotización: mantiene el 400 QUOTE_REQUIRED, pero incluye
       las notas activas para que el modal pueda mostrarlas y aplicar el gate. */
    let n = { notes: [], notes_version: null, requires_acknowledgement: false };
    try { n = await getPublicNotesForTour(tenant, tour.id); }
    catch (e) { logServer('pricing-preview:notes', e && e.message); }
    /* Código de descuento en cotización: solo se valida (sin precio) para
       que el modal diga "aplicado: X %" o "no válido" antes de enviar. */
    let qd = null;
    const qGuests = isPositiveInt(body.guests) ? body.guests : 1;
    if (typeof body.discount_code === 'string' && body.discount_code.length <= MAX_CODE_LEN) {
      try { qd = await resolveQuoteDiscount({ tenantId: tenant, tourId: tour.id, guests: qGuests, code: body.discount_code }); }
      catch (e) { logServer('pricing-preview:quote-code', e && e.message); qd = null; }
    }
    return sendJson(res, 400, {
      error: 'QUOTE_REQUIRED', message: 'This experience requires a quote request',
      notes: n.notes, notesVersion: n.notes_version, requiresAcknowledgement: n.requires_acknowledgement,
      codeInvalid: !!(qd && qd.codeInvalid),
      quoteDiscount: (qd && !qd.codeInvalid) ? { code: qd.code, percent: qd.percent } : null
    });
  }
  if (!isPositiveInt(body.guests)) return sendError(res, 400, 'INVALID_GUESTS', 'guests must be a positive integer');
  if (body.guests < tour.minGuests) return sendError(res, 400, 'GUESTS_BELOW_MIN', 'guests is below the minimum');
  if (body.guests > MAX_GUESTS) return sendError(res, 400, 'GUESTS_TOO_MANY', 'guests exceeds the maximum');
  if (body.discount_code != null && (typeof body.discount_code !== 'string' || body.discount_code.length > MAX_CODE_LEN)) {
    return sendError(res, 400, 'INVALID_DISCOUNT_CODE', 'discount_code is invalid');
  }

  try {
    const p = await computeWebPricing({ tenantId: tenant, tourId: tour.id, guests: body.guests, code: body.discount_code });

    /* Notas importantes activas del tour (fail-soft: si fallan, no rompen el
       precio; el cliente vería sin notas y el gate se reaplica en el submit). */
    let notes = { notes: [], notes_version: null, requires_acknowledgement: false };
    try { notes = await getPublicNotesForTour(tenant, tour.id); }
    catch (e) { logServer('pricing-preview:notes', e && e.message); }

    /* Bloque de depósito (informativo): solo si llega una fecha válida y no pasada.
       Con fecha mala se omite sin error; create-payment-intent valida de nuevo. */
    let deposit;
    if (body.booking_date != null && isRealYmd(body.booking_date) && isNotPastGalapagos(body.booking_date)) {
      const elig = depositPolicy.isDepositEligible(tour, body.booking_date, todayInGalapagos());
      const sp = depositPolicy.splitAmounts(p.amountCents);
      const dd = depositPolicy.depositDates(body.booking_date);
      deposit = {
        eligible: elig.eligible, reason: elig.reason, pct: depositPolicy.DEPOSIT_PCT,
        depositCents: sp.depositCents, balanceCents: sp.balanceCents,
        balanceDueDate: dd.balanceDueDate, depositRefundableUntil: dd.depositRefundableUntil,
        termsVersion: depositPolicy.DEPOSIT_TERMS_VERSION
      };
    }

    /* Proyección pública: SOLO precios visibles; nada de costos ni config. */
    const out = {
      tourId: tour.id,
      guests: body.guests,
      grossAmountCents: p.grossAmountCents,
      discountCents: p.discountCents,
      amountCents: p.amountCents,
      currency: catalog.CURRENCY,
      discountLabel: p.appliedDiscount ? p.appliedDiscount.name : null,
      codeInvalid: p.codeInvalid,
      pricingVersion: p.packagePricing ? p.packagePricing.pricingVersion : null,
      publishedAt: p.packagePricing ? p.packagePricing.publishedAt : null,
      priceSource: p.packagePricing ? p.packagePricing.source : 'catalog',
      notes: notes.notes,
      notesVersion: notes.notes_version,
      requiresAcknowledgement: notes.requires_acknowledgement
    };
    if (deposit) out.deposit = deposit;
    return sendJson(res, 200, out);
  } catch (err) {
    if (err && err.message === 'QUOTE_ONLY') return sendError(res, 400, 'QUOTE_REQUIRED', 'This experience requires a quote request');
    if (err && err.message === 'PACKAGE_PRICE_UNAVAILABLE') return sendError(res, 409, 'PACKAGE_PRICE_UNAVAILABLE', 'Package price is not available');
    logServer('pricing-preview', err && err.message);
    return sendError(res, 500, 'INTERNAL_ERROR', 'Unable to price');
  }
};

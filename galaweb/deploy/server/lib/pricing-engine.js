'use strict';

/* =========================================================
   LOAN-IX Booking Engine — motor único de precios
   ---------------------------------------------------------
   Única fuente para el importe de una reserva WEB. El navegador
   nunca decide el precio: envía tour_id + guests y el servidor
   calcula bruto, descuento (una sola regla), total y costo.

   NO acumula descuentos: elige UNA regla por prioridad. Los
   descuentos viven en public.discount_rules (configurables por
   owner); el antiguo −20 % fijo se retiró del catálogo.

   El snapshot que se guarda en la reserva contiene solo datos
   comerciales no secretos (nunca claves ni tokens).
   ========================================================= */

const catalog = require('./tour-catalog');
const { getSupabase } = require('./supabase');
const { resolvePackageBasePriceCents } = require('./package-pricing');

function normalizeDiscountCode(c) { return (c == null ? '' : String(c)).trim().toUpperCase(); }

/* ---- selección de regla ---------------------------------------------
   Entre las reglas aplicables se ordena y se toma la PRIMERA:
   1) con código coincidente antes que automática (el cliente lo pidió)
   2) tour específico antes que global (tour_id null)
   3) mayor priority
   4) mayor min_guests
   5) created_at más reciente (último desempate)
   Una regla con `code` NO nulo es de canje: solo aplica si el código que
   envía el cliente coincide (case-insensitive). Sin código escrito, esas
   reglas quedan fuera del filtro — nunca se aplican solas.            */
function pickRule(rules, tourId, guests, nowIso, code) {
  const normCode = normalizeDiscountCode(code);
  const applicable = (rules || []).filter(function (r) {
    if (r.active !== true) return false;
    if (r.tour_id != null && r.tour_id !== tourId) return false;        // específico de otro tour
    if (r.code != null && r.code !== '') {
      if (!normCode || normalizeDiscountCode(r.code) !== normCode) return false; // requiere código exacto
    }
    const min = Number(r.min_guests || 1);
    if (guests < min) return false;
    if (r.max_guests != null && guests > Number(r.max_guests)) return false;
    if (r.starts_at && nowIso < new Date(r.starts_at).toISOString()) return false;
    if (r.ends_at && nowIso >= new Date(r.ends_at).toISOString()) return false;
    return true;
  });
  applicable.sort(function (a, b) {
    const aCoded = (a.code != null && a.code !== '') ? 1 : 0;
    const bCoded = (b.code != null && b.code !== '') ? 1 : 0;
    if (aCoded !== bCoded) return bCoded - aCoded;                      // con código primero
    const aSpecific = a.tour_id != null ? 1 : 0;
    const bSpecific = b.tour_id != null ? 1 : 0;
    if (aSpecific !== bSpecific) return bSpecific - aSpecific;          // específico primero
    if (Number(a.priority) !== Number(b.priority)) return Number(b.priority) - Number(a.priority);
    if (Number(a.min_guests) !== Number(b.min_guests)) return Number(b.min_guests) - Number(a.min_guests);
    return String(b.created_at || '').localeCompare(String(a.created_at || '')); // más reciente
  });
  return applicable[0] || null;
}

/* ---- descuento en centavos a partir de la regla elegida -------------- */
function discountForRule(rule, gross, guests) {
  if (!rule) return 0;
  if (rule.discount_type === 'percentage') {
    return Math.round(gross * Number(rule.percentage_bps) / 10000);
  }
  if (rule.discount_type === 'fixed_total') {
    return Number(rule.amount_cents);
  }
  if (rule.discount_type === 'fixed_per_pax') {
    return Number(rule.amount_cents) * guests;
  }
  return 0;
}

/**
 * Calcula el precio de una reserva web.
 * @param {object} o { tenantId, tourId, guests, now?:Date }
 * @returns {Promise<{grossAmountCents,discountCents,amountCents,costCents,appliedDiscount,pricingSnapshot}>}
 * @throws  Error('QUOTE_ONLY') si el tour es de cotización.
 */
async function computeWebPricing(o) {
  const tenantId = o && o.tenantId;
  const guests = o && o.guests;
  const now = (o && o.now) || new Date();
  const nowIso = now.toISOString();

  const tour = catalog.getSellableTour(o && o.tourId);   // retirado → INVALID_TOUR
  if (!tour) throw new Error('INVALID_TOUR');
  if (tour.requiresQuote || tour.priceCents == null) throw new Error('QUOTE_ONLY');

  /* PRECIO BASE: los PAQUETES toman su precio de Supabase (fuente de verdad,
     editable por el owner); el resto usa el catálogo. Si un paquete no tiene
     precio publicado (ni fallback válido) se lanza PACKAGE_PRICE_UNAVAILABLE
     y el checkout/preview se bloquea (nunca se inventa un precio). */
  let basePriceCents = tour.priceCents;
  let packagePricing = null;
  if (tour.type === 'package') {
    packagePricing = await resolvePackageBasePriceCents(o && o.tenantId, tour); // throws PACKAGE_PRICE_UNAVAILABLE
    basePriceCents = packagePricing.priceCents;
  }
  const effectiveTour = (basePriceCents === tour.priceCents) ? tour : Object.assign({}, tour, { priceCents: basePriceCents });

  const gross = catalog.calculateGrossCents(effectiveTour, guests);

  const supabase = getSupabase();

  /* Reglas del tenant que apliquen a este tour o a todos (global). */
  let rules = [];
  try {
    const res = await supabase.from('discount_rules').select('*')
      .eq('tenant_id', tenantId).eq('active', true);
    if (!res.error && Array.isArray(res.data)) rules = res.data;
  } catch (e) { rules = []; }                    // sin reglas → sin descuento

  const normCode = normalizeDiscountCode(o && o.code);
  const rule = pickRule(rules, tour.id, guests, nowIso, normCode);
  /* El cliente escribió un código pero ninguna regla lo reconoció para este
     tour/fecha/pax: se lo decimos explícitamente (no inferir por descuento=0,
     que también pasa sin ningún código). */
  const codeInvalid = !!normCode && !(rule && rule.code);

  /* Descuento con clamp: nunca deja el total < 1 centavo ni negativo. */
  let discount = discountForRule(rule, gross, guests);
  if (discount < 0) discount = 0;
  if (discount > gross - 1) discount = gross - 1;
  const amount = gross - discount;

  /* Costo desde tour_financial_settings activo; si no hay → null. */
  let costCents = null;
  let costSettings = null;
  try {
    const cs = await supabase.from('tour_financial_settings').select('*')
      .eq('tenant_id', tenantId).eq('tour_id', tour.id).eq('active', true).maybeSingle();
    if (!cs.error && cs.data) {
      costSettings = { fixed_cost_cents: Number(cs.data.fixed_cost_cents) || 0, cost_per_pax_cents: Number(cs.data.cost_per_pax_cents) || 0 };
      costCents = costSettings.fixed_cost_cents + costSettings.cost_per_pax_cents * guests;
    }
  } catch (e) { costCents = null; }

  const appliedDiscount = rule ? {
    id: rule.id,
    name: rule.name,
    type: rule.discount_type,
    value: rule.discount_type === 'percentage' ? Number(rule.percentage_bps) : Number(rule.amount_cents),
    discount_cents: discount
  } : null;

  const pricingSnapshot = {
    base_price_cents: basePriceCents,                 // precio efectivo (paquetes: Supabase; resto: catálogo)
    catalog_price_cents: tour.priceCents,             // referencia del catálogo (respaldo)
    package_price_source: packagePricing ? packagePricing.source : null,      // 'db' | 'fallback' | null
    package_pricing_version: packagePricing ? packagePricing.pricingVersion : null,
    unit: tour.unit,
    guests: guests,
    rule: rule ? { id: rule.id, name: rule.name, type: rule.discount_type,
      value_bps: rule.discount_type === 'percentage' ? Number(rule.percentage_bps) : null,
      value_cents: rule.discount_type !== 'percentage' ? Number(rule.amount_cents) : null } : null,
    cost_settings: costSettings,      // null si no hay configuración
    calculated_at: nowIso
  };

  return {
    grossAmountCents: gross,
    discountCents: discount,
    amountCents: amount,
    costCents: costCents,             // null si no hay configuración de costo
    appliedDiscount: appliedDiscount, // null si no hubo regla
    codeInvalid: codeInvalid,         // true si el cliente escribió un código que no coincidió con ninguna regla
    packagePricing: packagePricing,   // {priceCents,source,currency,pricingVersion,publishedAt} o null (no-paquete)
    pricingSnapshot: pricingSnapshot
  };
}

/* Costo para una reserva de agencia (tour de catálogo con costo activo).
   No aplica descuentos web. Devuelve { costCents, costSettings } o nulls. */
async function computeAgencyCost(tenantId, tourId, guests) {
  if (!tourId || tourId === 'custom') return { costCents: null, costSettings: null };
  try {
    const supabase = getSupabase();
    const cs = await supabase.from('tour_financial_settings').select('*')
      .eq('tenant_id', tenantId).eq('tour_id', tourId).eq('active', true).maybeSingle();
    if (!cs.error && cs.data) {
      const settings = { fixed_cost_cents: Number(cs.data.fixed_cost_cents) || 0, cost_per_pax_cents: Number(cs.data.cost_per_pax_cents) || 0 };
      return { costCents: settings.fixed_cost_cents + settings.cost_per_pax_cents * guests, costSettings: settings };
    }
  } catch (e) { /* sin costo */ }
  return { costCents: null, costSettings: null };
}

/* ---- código de descuento en experiencias por COTIZACIÓN ---------------
   (p. ej. la expedición de pesca de 8 días). No hay precio ni cobro: solo
   se valida el código y se devuelve el % para que el equipo lo aplique al
   cotizar. Solo cuentan reglas DE CANJE (con code) y de porcentaje; una
   regla automática nunca "aplica" a una cotización.
   Devuelve null si no se escribió código; si no, { rule, codeInvalid, code, percent }. */
function pickQuoteRule(rules, tourId, guests, nowIso, code) {
  const normCode = normalizeDiscountCode(code);
  if (!normCode) return null;
  const coded = (rules || []).filter(function (r) {
    return r && r.code != null && r.code !== '' && r.discount_type === 'percentage';
  });
  const rule = pickRule(coded, tourId, guests, nowIso, normCode);
  if (!rule) return { rule: null, codeInvalid: true, code: normCode, percent: null };
  return { rule: rule, codeInvalid: false, code: normalizeDiscountCode(rule.code), percent: Number(rule.percentage_bps) / 100 };
}

async function resolveQuoteDiscount(o) {
  const normCode = normalizeDiscountCode(o && o.code);
  if (!normCode) return null;
  const nowIso = ((o && o.now) || new Date()).toISOString();
  let rules = [];
  try {
    const res = await getSupabase().from('discount_rules').select('*')
      .eq('tenant_id', o.tenantId).eq('active', true);
    if (!res.error && Array.isArray(res.data)) rules = res.data;
  } catch (e) { rules = []; }                    // sin reglas → el código no es válido
  return pickQuoteRule(rules, o.tourId, o.guests, nowIso, normCode);
}

module.exports = { computeWebPricing, computeAgencyCost, pickRule, discountForRule, pickQuoteRule, resolveQuoteDiscount };

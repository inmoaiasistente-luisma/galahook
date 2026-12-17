'use strict';

/* =========================================================
   LOAN-IX Booking Engine — catálogo autorizado de experiencias
   ---------------------------------------------------------
   FUENTE DE VERDAD de precios. El servidor NUNCA acepta el
   precio enviado por el navegador; lo calcula desde aquí.

   Precios en CENTAVOS de USD. Nombres canónicos en inglés
   (se guardan tal cual en Supabase como tour_name).

   Cálculo del BRUTO (calculateGrossCents):
     - unit 'person': gross = price * guests
     - unit 'boat'  : gross = price (plano; guests no multiplica)
   Los DESCUENTOS ya no viven aquí: los aplica pricing-engine.js con
   reglas configurables (public.discount_rules). El antiguo −20 % fijo
   por grupo se retiró; sin regla activa, el bruto es el total.
   ========================================================= */

const CURRENCY = 'usd';

const TOURS = {
  // ---- Paquetes (person, mínimo 2) ----
  // Correcciones del owner (2026-12-17): cada paquete tiene dos niveles de
  // hotel, LUX (id original) y MEDIA (id con sufijo "m"), con precio propio.
  // El precio que se cobra sale de public.package_prices (Supabase); priceCents
  // aquí es solo el espejo/fallback. retired:true = ya no se vende (no aparece
  // en precios ni en el checkout), pero se conserva para reservas históricas.
  p3:   { name: 'Island Escape (4 Days)',                                     priceCents: 349900, unit: 'person', minGuests: 2, requiresQuote: false, type: 'package', retired: true },
  p4:   { name: 'Hook Signature (5 Days) — LUX',                              priceCents: 399900, unit: 'person', minGuests: 2, requiresQuote: false, type: 'package' },
  p4m:  { name: 'Hook Signature (5 Days) — MEDIA',                            priceCents: 359900, unit: 'person', minGuests: 2, requiresQuote: false, type: 'package' },
  p7:   { name: 'Wild Galápagos (7 Days) — LUX',                             priceCents: 479900, unit: 'person', minGuests: 2, requiresQuote: false, type: 'package' },
  p7m:  { name: 'Wild Galápagos (7 Days) — MEDIA',                           priceCents: 429900, unit: 'person', minGuests: 2, requiresQuote: false, type: 'package' },
  p8sc: { name: 'Island Hopper — Santa Cruz & San Cristóbal (8 Days) — LUX',  priceCents: 535000, unit: 'person', minGuests: 2, requiresQuote: false, type: 'package' },
  p8scm:{ name: 'Island Hopper — Santa Cruz & San Cristóbal (8 Days) — MEDIA',priceCents: 475000, unit: 'person', minGuests: 2, requiresQuote: false, type: 'package' },
  p8is: { name: 'Island Hopper — Santa Cruz & Isabela (8 Days) — LUX',        priceCents: 535000, unit: 'person', minGuests: 2, requiresQuote: false, type: 'package' },
  p8ism:{ name: 'Island Hopper — Santa Cruz & Isabela (8 Days) — MEDIA',      priceCents: 475000, unit: 'person', minGuests: 2, requiresQuote: false, type: 'package' },
  p10:  { name: 'Island Hopping (3 Islands, 10 Days) — LUX',                  priceCents: 580000, unit: 'person', minGuests: 2, requiresQuote: false, type: 'package' },
  p10m: { name: 'Island Hopping (3 Islands, 10 Days) — MEDIA',                priceCents: 499900, unit: 'person', minGuests: 2, requiresQuote: false, type: 'package' },

  // ---- Tours de día (person, mínimo 1) ----
  kicker:       { name: 'Kicker Rock — León Dormido', priceCents: 19500, unit: 'person', minGuests: 1, requiresQuote: false, type: 'tour' },
  t360:         { name: 'San Cristóbal 360°',         priceCents: 24000, unit: 'person', minGuests: 1, requiresQuote: false, type: 'tour' },
  diving:       { name: 'Diving Kicker Rock',         priceCents: 29500, unit: 'person', minGuests: 1, requiresQuote: false, type: 'tour' },
  lobos:        { name: 'Isla Lobos & Playa Ochoa',   priceCents: 19000, unit: 'person', minGuests: 1, requiresQuote: false, type: 'tour' },
  highlands:    { name: 'Highlands & El Junco',       priceCents: 9000,  unit: 'person', minGuests: 1, requiresQuote: false, type: 'tour' },
  // Punta Pitt retirado (2026-12-17): el Parque ya no permite desembarcar.
  'punta-pitt': { name: 'Punta Pitt',                 priceCents: 26000, unit: 'person', minGuests: 1, requiresQuote: false, type: 'tour', retired: true },
  espanola:     { name: 'Española Day Trip',          priceCents: 31500, unit: 'person', minGuests: 1, requiresQuote: false, type: 'tour' },
  // 2026-12-17 (documento v2): Bartolomé pasa a $350 y se suman los tours de
  // Santa Cruz e Isabela, con precio final por persona.
  bartolome:    { name: 'Bartolomé Island',           priceCents: 35000, unit: 'person', minGuests: 1, requiresQuote: false, type: 'tour' },
  seymour:      { name: 'North Seymour',              priceCents: 40000, unit: 'person', minGuests: 1, requiresQuote: false, type: 'tour' },
  plazas:       { name: 'Plazas Island',              priceCents: 29000, unit: 'person', minGuests: 1, requiresQuote: false, type: 'tour' },
  t180:         { name: 'Tour 180',                   priceCents: 24000, unit: 'person', minGuests: 1, requiresQuote: false, type: 'tour' },
  santafe:      { name: 'Santa Fe Island',            priceCents: 30000, unit: 'person', minGuests: 1, requiresQuote: false, type: 'tour' },
  'floreana-land':{ name: 'Floreana Land Tour',         priceCents: 25000, unit: 'person', minGuests: 1, requiresQuote: false, type: 'tour' },
  'floreana-snorkel':{ name: 'Floreana Snorkeling',        priceCents: 25000, unit: 'person', minGuests: 1, requiresQuote: false, type: 'tour' },
  kayak:        { name: 'Kayak',                      priceCents: 14000, unit: 'person', minGuests: 1, requiresQuote: false, type: 'tour' },
  'bay-tour':   { name: 'Bay Tour (Puerto Ayora)',    priceCents: 8000,  unit: 'person', minGuests: 1, requiresQuote: false, type: 'tour' },
  'sz-highlands':{ name: 'Santa Cruz Highlands',       priceCents: 9000,  unit: 'person', minGuests: 1, requiresQuote: false, type: 'tour' },
  'sierra-negra':{ name: 'Sierra Negra Volcano',       priceCents: 9000,  unit: 'person', minGuests: 1, requiresQuote: false, type: 'tour' },
  tuneles:      { name: 'Los Túneles',                priceCents: 20000, unit: 'person', minGuests: 1, requiresQuote: false, type: 'tour' },
  tintoreras:   { name: 'Las Tintoreras',             priceCents: 15000, unit: 'person', minGuests: 1, requiresQuote: false, type: 'tour' },
  private:      { name: 'Private Boat Charter',       priceCents: null,  unit: 'boat',   minGuests: 1, requiresQuote: true,  type: 'tour' },

  // ---- Pesca deportiva (boat) ----
  // Half-Day y Full-Day tienen precio público (fijado por el owner el
  // 2026-11-09: $1,900 y $2,900 por bote) y se cobran por Stripe como cualquier
  // tour. La expedición de 8 días muestra su precio ($24,999 + impuestos por
  // grupo) en sport-fishing.html, pero se reserva por solicitud: priceCents=null
  // + requiresQuote=true fuerzan el flujo de /api/quote-request. (Las reservas
  // históricas conservan su importe; esto solo cambia el catálogo vigente.)
  // 2026-12-17: medio día = pesca de 5 h (sin marlín); "mix" = pesca + snorkel
  // en Kicker Rock + playa Bahía Sardina; día completo = 8 h con marlín.
  half:       { name: '5-Hour Fishing Charter',             priceCents: 190000, unit: 'boat', minGuests: 1, requiresQuote: false, type: 'fishing' },
  mix:        { name: 'Fishing + Kicker Rock + Bahía Sardina', priceCents: 280000, unit: 'boat', minGuests: 1, requiresQuote: false, type: 'fishing' },
  full:       { name: 'Full-Day Marlin Charter (8 hrs)',    priceCents: 290000, unit: 'boat', minGuests: 1, requiresQuote: false, type: 'fishing' },
  expedition: { name: '8-Day Galápagos Fishing Expedition', priceCents: null,   unit: 'boat', minGuests: 1, requiresQuote: true,  type: 'fishing' }
};

/** Devuelve una copia inmutable del tour (con su id) o null si no existe.
 *  Incluye los retirados: sirve para leer reservas históricas. */
function getTour(tourId) {
  if (typeof tourId !== 'string' || !Object.prototype.hasOwnProperty.call(TOURS, tourId)) return null;
  return Object.assign({ id: tourId }, TOURS[tourId]);
}

/** Como getTour, pero null si el tour está retirado: para VENDER
 *  (precio, checkout, cotización, reglas nuevas). */
function getSellableTour(tourId) {
  const t = getTour(tourId);
  return (t && !t.retired) ? t : null;
}

/**
 * Precio BRUTO en centavos (sin descuentos). Solo para tours pagables.
 * Los descuentos ya NO viven aquí: los aplica server/lib/pricing-engine.js
 * con las reglas configurables (public.discount_rules). El antiguo −20 %
 * fijo por grupo se retiró: sin regla activa, el bruto es el total.
 * @param {object} tour   objeto devuelto por getTour()
 * @param {number} guests entero positivo
 * @returns {number} bruto en centavos (entero exacto)
 */
function calculateGrossCents(tour, guests) {
  if (tour.requiresQuote || tour.priceCents == null) {
    throw new Error('calculateGrossCents called on a quote-only tour');
  }
  const priceUsd = tour.priceCents / 100;                 // los precios son dólares enteros
  const grossUsd = tour.unit === 'person' ? priceUsd * guests : priceUsd;
  return Math.round(grossUsd * 100);                      // a centavos (entero exacto)
}

module.exports = { TOURS, CURRENCY, getTour, getSellableTour, calculateGrossCents };

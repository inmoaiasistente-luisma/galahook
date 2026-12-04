'use strict';

/* =========================================================
   Pruebas — Inscripciones, sección 5: casilla opcional de
   promociones en el pago (RUTA DE DINERO EN VIVO).
   Regla de oro: la casilla o la inscripción NUNCA rompen el cobro.
   Sin red: Supabase en memoria, Stripe y correos simulados.
   ========================================================= */

const fs = require('fs');
const path = require('path');
const BASE = path.resolve(__dirname, '..');
const { createFakeSupabase } = require('./helpers/fake-supabase');
function read(rel) { return fs.readFileSync(path.join(BASE, rel), 'utf8'); }

let pass = 0, fail = 0;
function ok(name, cond) { if (cond) { pass++; console.log('PASS  ' + name); } else { fail++; console.log('FAIL  ' + name); } }

process.env.TENANT_ID = 'hook-adventure';
process.env.PUBLIC_SITE_URL = 'https://galapagoshookadventure.com';
process.env.QR_SIGNING_SECRET = 'test-secret-signup-checkout-0123456789';
process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test';
process.env.STRIPE_SECRET_KEY = 'sk_test_x';

let FAKE = createFakeSupabase({});
let MAIL = [];
function mockModule(rel, exp) { const p = require.resolve(BASE + rel); require.cache[p] = { id: p, filename: p, loaded: true, exports: exp }; }
mockModule('/server/lib/supabase.js', { getSupabase: function () { return FAKE; } });
mockModule('/server/lib/booking-email-service.js', {
  notifyBooking: async function (b, c, o) { MAIL.push({ c: c, o: o }); return {}; },
  sendBookingEmail: async function () { return {}; }, QR_CID: 'qr'
});
mockModule('/server/lib/resend.js', { getMailConfig: function () { return { notifyTo: 'Owner@Example.com' }; }, getResend: function () { return null; } });
mockModule('/server/lib/passenger-intake.js', { ensurePassengerForm: async function () { return { id: 'f1' }; } });
mockModule('/server/lib/passenger-intake-emails.js', { sendInvitation: async function () {} });
const fakeStripe = {
  webhooks: { constructEvent: function (raw) { return JSON.parse(raw); } },
  paymentIntents: {
    create: async function () { return { id: 'pi_new_1', client_secret: 'cs_new', status: 'requires_payment_method' }; },
    retrieve: async function (id) { return { id: id, status: 'requires_payment_method', client_secret: 'cs_old' }; },
    cancel: async function () { return {}; }
  }
};
mockModule('/server/lib/stripe.js', { getStripe: function () { return fakeStripe; } });
mockModule('/server/lib/raw-body.js', { readRawBody: async function (req) { return req.__raw; } });
mockModule('/server/lib/tour-notes.js', {
  getPublicNotesForTour: async function () { return { notes: [], notes_version: null, requires_acknowledgement: false }; },
  resolveNotesForBooking: async function () { return { snapshot: [], acknowledgedAt: null, acknowledgementVersion: null }; }
});

const realError = console.error;
console.error = function () {};

const { SIGNUP_CONSENT_VERSION, upsertCheckoutSubscriber } = require(BASE + '/server/lib/subscribers.js');
const { shiftYmd } = require(BASE + '/server/lib/pretrip-reminders.js');
const { todayInGalapagos } = require(BASE + '/server/lib/http.js');
const DEPOSIT_VERSION = require(BASE + '/server/lib/deposit-policy.js').DEPOSIT_TERMS_VERSION;
const createH = require(BASE + '/api/create-payment-intent.js');
const webhook = require(BASE + '/api/stripe-webhook.js');
const processEvent = webhook._test.processEvent;

function mockRes() { return { statusCode: 200, headers: {}, body: null, setHeader: function (k, v) { this.headers[String(k).toLowerCase()] = v; }, end: function (b) { this.body = b; } }; }
async function callHandler(handler, body) {
  const res = mockRes();
  await handler({ method: 'POST', body: body, headers: {} }, res);
  let j = {}; try { j = JSON.parse(res.body); } catch (e) {}
  return { status: res.statusCode, json: j };
}
const OPTIN_AT = '2026-12-02T15:00:00.000Z';
function booking(extra) {
  return Object.assign({
    id: 'b-1', tenant_id: 'hook-adventure', booking_code: 'HK-1', currency: 'usd',
    customer_name: 'Ana Pérez', customer_email: 'ana@example.com',
    amount_cents: 100000, payment_plan: 'full', deposit_cents: null, balance_cents: null,
    payment_status: 'pending', booking_status: 'pending_payment',
    stripe_payment_intent_id: 'pi_full', balance_payment_intent_id: null,
    paid_at: null, marketing_optin_version: null, marketing_optin_at: null
  }, extra || {});
}
function depBooking(extra) {
  return booking(Object.assign({ payment_plan: 'deposit', deposit_cents: 30000, balance_cents: 70000,
    stripe_payment_intent_id: 'pi_dep', balance_payment_intent_id: 'pi_bal' }, extra || {}));
}
const OPTED = { marketing_optin_version: SIGNUP_CONSENT_VERSION, marketing_optin_at: OPTIN_AT };
function reset(rows, subsRows) {
  FAKE = createFakeSupabase({ bookings: rows || [], stripe_webhook_events: [], marketing_subscribers: subsRows || [], discount_rules: [] });
  MAIL = [];
}
function subs() { return FAKE.db.tables.marketing_subscribers; }
function bk() { return FAKE.db.tables.bookings[0]; }
function piEvent(obj, id) { return { id: id || 'evt_1', type: 'payment_intent.succeeded', created: 1790000000, livemode: false, data: { object: obj } }; }
function pi(id, amount, kind) {
  return { id: id, amount: amount, amount_received: amount, currency: 'usd', created: 1790000000,
    metadata: { tenant_id: 'hook-adventure', booking_id: 'b-1', booking_code: 'HK-1', kind: kind } };
}
async function postWebhook(evt) {
  const res = mockRes();
  await webhook({ method: 'POST', headers: { 'stripe-signature': 'sig' }, __raw: JSON.stringify(evt) }, res);
  return { status: res.statusCode, json: JSON.parse(res.body) };
}
function throwOnSubscribers() {
  const real = FAKE.from;
  FAKE.from = function (t) { if (t === 'marketing_subscribers') throw new Error('tabla ausente'); return real(t); };
}

(async function main() {
  console.log('\n--- 5 · casilla de promociones en el pago ---');

  /* ---- create-payment-intent ---- */
  const today = todayInGalapagos();
  let n = 0;
  function cpBody(extra) {
    n++;
    return Object.assign({ request_id: '00000000-0000-4000-8000-' + String(800000000000 + n), tour_id: 'kicker',
      booking_date: shiftYmd(today, 40), guests: 2, customer_name: 'Ana Pérez', customer_email: 'ana@example.com' }, extra || {});
  }
  reset();
  let r = await callHandler(createH, cpBody());
  ok('5.1 sin casilla: 200 y la fila NO trae columnas de promociones',
    r.status === 200 && !!r.json.clientSecret && !('marketing_optin_at' in bk()) && !('marketing_optin_version' in bk()));
  reset();
  r = await callHandler(createH, cpBody({ marketing_optin: { accepted: true, version: SIGNUP_CONSENT_VERSION } }));
  ok('5.2 con casilla válida: 200 y la fila guarda versión y fecha',
    r.status === 200 && !!r.json.clientSecret && bk().marketing_optin_version === SIGNUP_CONSENT_VERSION && !isNaN(Date.parse(bk().marketing_optin_at)));
  const bad = [
    { accepted: false, version: SIGNUP_CONSENT_VERSION }, { accepted: true, version: '1999-01-01' }, { accepted: true },
    { accepted: 'true', version: SIGNUP_CONSENT_VERSION }, true, 'yes', 42, [], [{ accepted: true, version: SIGNUP_CONSENT_VERSION }],
    null, { accepted: true, version: { x: 1 } }, { __proto__: null }
  ];
  let allOk = true;
  for (const b of bad) {
    reset();
    const rr = await callHandler(createH, cpBody({ marketing_optin: b }));
    const rw = bk();
    if (rr.status !== 200 || !rr.json.clientSecret || !rw || 'marketing_optin_at' in rw || 'marketing_optin_version' in rw) allOk = false;
  }
  ok('5.3 valores inválidos/desconocidos: el pago sigue igual (200), sin columnas, nunca un 400', allOk);
  reset();
  r = await callHandler(createH, cpBody({ marketing_optin: { accepted: true, version: SIGNUP_CONSENT_VERSION }, payment_plan: 'deposit', deposit_ack: { accepted: true, version: DEPOSIT_VERSION } }));
  ok('5.4 con depósito también se guarda', r.status === 200 && bk().payment_plan === 'deposit' && !!bk().marketing_optin_at);
  ok('5.5 ALLOWED_KEYS incluye marketing_optin', /ALLOWED_KEYS = \[[^\]]*'marketing_optin'/.test(read('api/create-payment-intent.js')));
  reset();
  r = await callHandler(createH, cpBody({ otra_cosa: 1 }));
  ok('5.6 una clave realmente desconocida sigue rechazándose', r.status === 400);
  ok('5.7 cotizaciones: quote-request no conoce la casilla', !/marketing_optin/.test(read('api/quote-request.js')));

  /* ---- columnas de la casilla ausentes: reintento UNA vez sin ellas ---- */
  function failBookingInsert(errObj, onlyWhenOptin) {
    const calls = []; const rf = FAKE.from;
    FAKE.from = function (t) {
      const q = rf(t);
      if (t !== 'bookings') return q;
      const ri = q.insert;
      q.insert = function (row) {
        calls.push(Object.assign({}, row));
        if (errObj && (!onlyWhenOptin || 'marketing_optin_at' in row)) {
          return { select: function () { return { single: async function () { return { data: null, error: errObj }; } }; } };
        }
        return ri.call(q, row);
      };
      return q;
    };
    return calls;
  }
  const OPT = { accepted: true, version: SIGNUP_CONSENT_VERSION };
  for (const errObj of [{ code: 'PGRST204', message: "Could not find the 'marketing_optin_at' column" }, { code: '42703', message: 'column "marketing_optin_at" does not exist' }, { code: 'XX', message: 'x marketing_optin_version y' }]) {
    reset();
    const calls = failBookingInsert(errObj, true);
    r = await callHandler(createH, cpBody({ marketing_optin: OPT }));
    ok('5.2a columnas ausentes (' + errObj.code + '): reintento sin las 2 claves y el pago sigue',
      r.status === 200 && !!r.json.clientSecret && calls.length === 2 && 'marketing_optin_at' in calls[0]
      && !('marketing_optin_at' in calls[1]) && !('marketing_optin_version' in calls[1]) && FAKE.db.tables.bookings.length === 1);
  }
  reset();
  let callsB = failBookingInsert({ code: 'XX000', message: 'boom' }, false);
  r = await callHandler(createH, cpBody({ marketing_optin: OPT }));
  ok('5.2b otro error de insert: sin reintento y 500 como siempre', r.status === 500 && callsB.length === 1);
  reset();
  callsB = failBookingInsert(null, false);
  r = await callHandler(createH, cpBody());
  ok('5.2c sin casilla: un solo insert, sin columnas de promociones', r.status === 200 && callsB.length === 1 && !('marketing_optin_at' in callsB[0]));
  reset();
  callsB = failBookingInsert({ code: 'PGRST204', message: "Could not find the 'marketing_optin_at' column" }, false);
  r = await callHandler(createH, cpBody());
  ok('5.2d sin casilla y mismo error: NO reintenta (comportamiento de antes)', r.status === 500 && callsB.length === 1);

  /* ---- webhook: sin casilla / con casilla ---- */
  reset([booking()]);
  await processEvent(FAKE, piEvent(pi('pi_full', 100000, 'full')));
  ok('5.8 pago completo SIN casilla: pagado y ningún suscriptor', bk().payment_status === 'paid' && subs().length === 0);

  reset([booking(OPTED)]);
  await processEvent(FAKE, piEvent(pi('pi_full', 100000, 'full')));
  let s = subs()[0];
  ok('5.9 pago completo CON casilla: suscriptor confirmed, source checkout, consentimiento de la reserva',
    bk().payment_status === 'paid' && subs().length === 1 && s.status === 'confirmed' && s.source === 'checkout'
    && s.email === 'ana@example.com' && s.tenant_id === 'hook-adventure' && s.name === 'Ana Pérez'
    && s.consent_version === SIGNUP_CONSENT_VERSION && s.consent_email_at === OPTIN_AT && !!s.confirmed_at && s.consent_whatsapp_at == null);
  ok('5.10 sin correo de confirmación de inscripción (solo el de la reserva)', MAIL.length === 1 && MAIL[0].c === 'customer_booking_confirmation');

  reset([depBooking(OPTED)]);
  await processEvent(FAKE, piEvent(pi('pi_dep', 30000, 'deposit')));
  ok('5.11 depósito CON casilla: deposit_paid y suscriptor confirmed', bk().payment_status === 'deposit_paid' && subs().length === 1 && subs()[0].status === 'confirmed');
  await processEvent(FAKE, piEvent(pi('pi_dep', 30000, 'deposit'), 'evt_2'));
  ok('5.12 evento repetido: sigue habiendo una sola fila', subs().length === 1);

  reset([depBooking(Object.assign({ payment_status: 'deposit_paid', booking_status: 'confirmed' }, OPTED))]);
  await processEvent(FAKE, piEvent(pi('pi_bal', 70000, 'balance')));
  ok('5.13 el pago del saldo no toca la lista', bk().payment_status === 'paid' && subs().length === 0);
  reset([booking(Object.assign({ booking_status: 'cancelled' }, OPTED))]);
  await processEvent(FAKE, piEvent(pi('pi_full', 100000, 'full')));
  ok('5.14 reserva cancelada (evento ignorado): no inscribe', subs().length === 0);

  /* ---- filas existentes ---- */
  const old = { id: 's1', tenant_id: 'hook-adventure', email: 'ana@example.com', status: 'confirmed', source: 'footer', name: 'Original', consent_email_at: '2026-01-01T00:00:00.000Z' };
  reset([booking(OPTED)], [Object.assign({}, old)]);
  await processEvent(FAKE, piEvent(pi('pi_full', 100000, 'full')));
  ok('5.15 ya confirmado: la fila queda intacta (sin reescribir ni duplicar)',
    subs().length === 1 && subs()[0].name === 'Original' && subs()[0].source === 'footer' && subs()[0].consent_email_at === '2026-01-01T00:00:00.000Z');
  reset([booking(OPTED)], [Object.assign({}, old, { status: 'unsubscribed', name: null, unsubscribed_at: '2026-02-01T00:00:00.000Z' })]);
  await processEvent(FAKE, piEvent(pi('pi_full', 100000, 'full')));
  s = subs()[0];
  ok('5.16 de baja + casilla nueva: una sola fila, confirmed con consentimiento nuevo',
    subs().length === 1 && s.status === 'confirmed' && s.consent_email_at === OPTIN_AT && s.unsubscribed_at === null && s.source === 'checkout');
  reset([booking(OPTED)], [Object.assign({}, old, { status: 'pending', source: 'popup' })]);
  await processEvent(FAKE, piEvent(pi('pi_full', 100000, 'full')));
  ok('5.17 pendiente: pasa a confirmed sin duplicar', subs().length === 1 && subs()[0].status === 'confirmed');

  const rich = { consent_whatsapp_at: '2026-01-05T00:00:00.000Z', consent_adult_at: '2026-01-05T00:00:00.000Z' };
  reset([booking(OPTED)], [Object.assign({}, old, rich, { status: 'pending', source: 'popup' })]);
  await processEvent(FAKE, piEvent(pi('pi_full', 100000, 'full')));
  ok('5.17b pendiente: WhatsApp se borra, mayoría de edad se conserva',
    subs()[0].consent_whatsapp_at === null && subs()[0].consent_adult_at === rich.consent_adult_at);
  reset([booking(OPTED)], [Object.assign({}, old, rich, { status: 'unsubscribed' })]);
  await processEvent(FAKE, piEvent(pi('pi_full', 100000, 'full')));
  ok('5.17c de baja: WhatsApp y mayoría de edad se borran', subs()[0].consent_whatsapp_at === null && subs()[0].consent_adult_at === null && subs()[0].status === 'confirmed');
  reset([booking(OPTED)], [Object.assign({}, old, rich)]);
  await processEvent(FAKE, piEvent(pi('pi_full', 100000, 'full')));
  ok('5.17d confirmado: no se toca nada', subs()[0].consent_whatsapp_at === rich.consent_whatsapp_at && subs()[0].consent_adult_at === rich.consent_adult_at);
  ok('5.17e la huella del formulario incluye la casilla', read('assets/js/app.js').indexOf("const optin=(document.getElementById('bkOptin')||{}).checked?1:0;") !== -1 && read('assets/js/app.js').indexOf('plan, optin].join') !== -1);
  {
    reset([], []);
    const rf = FAKE.from; let k = 0;
    FAKE.from = function (t) {
      const q = rf(t);
      if (t !== 'marketing_subscribers') return q;
      q.insert = function () { return { select: function () { return { single: async function () { return { data: null, error: { code: '23505', message: 'dup' } }; } }; } }; };
      const ms = q.maybeSingle; q.maybeSingle = function () { k++; return k > 1 ? Promise.resolve({ data: null, error: { message: 'relee mal' } }) : ms.call(q); };
      return q;
    };
    let msg = ''; try { await upsertCheckoutSubscriber(FAKE, booking(OPTED)); } catch (e) { msg = e.message; }
    ok('5.18b error en la relectura tras 23505 aparece en el mensaje', /relee mal/.test(msg));
  }
  /* carrera: el insert da 23505 porque otra petición creó la fila → se relee y se actualiza */
  reset([], []);
  const realFrom = FAKE.from;
  const racer = { id: 'r1', tenant_id: 'hook-adventure', email: 'ana@example.com', status: 'pending', source: 'footer' };
  FAKE.from = function (t) {
    const q = realFrom(t);
    if (t !== 'marketing_subscribers') return q;
    q.insert = function () {
      return { select: function () { return { single: async function () { subs().push(racer); return { data: null, error: { code: '23505', message: 'dup' } }; } }; } };
    };
    return q;
  };
  const rc = await upsertCheckoutSubscriber(FAKE, booking(OPTED));
  ok('5.18 carrera 23505: se relee y se confirma la fila existente', rc.updated === true && subs().length === 1 && subs()[0].status === 'confirmed');
  reset([], []);
  ok('5.19 helper sin casilla o con correo inválido: no hace nada',
    (await upsertCheckoutSubscriber(FAKE, booking())).skipped === true
    && (await upsertCheckoutSubscriber(FAKE, booking(Object.assign({ customer_email: 'x' }, OPTED)))).skipped === true && subs().length === 0);

  /* ---- fallos de la inscripción: el pago y el webhook siguen bien ---- */
  reset([booking(OPTED)]);
  FAKE.db.fail.marketing_subscribers = { message: 'boom', code: 'XX000' };
  let w = await postWebhook(piEvent(pi('pi_full', 100000, 'full')));
  ok('5.20 insert con error de BD: webhook 200, reserva pagada, ledger processed',
    w.status === 200 && w.json.received === true && bk().payment_status === 'paid' && bk().booking_status === 'confirmed'
    && FAKE.db.tables.stripe_webhook_events[0].processing_status === 'processed');
  reset([booking(OPTED)]);
  throwOnSubscribers();
  w = await postWebhook(piEvent(pi('pi_full', 100000, 'full')));
  ok('5.21 el cliente de BD LANZA al tocar la lista: webhook 200 y reserva pagada', w.status === 200 && w.json.received === true && bk().payment_status === 'paid');
  reset([depBooking(OPTED)]);
  throwOnSubscribers();
  w = await postWebhook(piEvent(pi('pi_dep', 30000, 'deposit')));
  ok('5.22 igual con depósito', w.status === 200 && bk().payment_status === 'deposit_paid');
  reset([booking(OPTED)]);
  w = await postWebhook(piEvent(pi('pi_full', 100000, 'full')));
  ok('5.23 camino feliz por el handler: 200 y suscriptor creado', w.status === 200 && subs().length === 1);

  /* ---- el SELECT del webhook trae la columna; el gancho está solo donde debe ---- */
  const wh = read('api/stripe-webhook.js');
  ok('5.24 la búsqueda de la reserva en el webhook usa select(*) (incluye marketing_optin_at)', /from\('bookings'\)\.select\('\*'\)\.eq\(kindCol\[0\], piId\)/.test(wh));
  const fullIdx = wh.indexOf('async function fullSucceeded'), balIdx = wh.indexOf('async function balanceSucceeded');
  ok('5.25 el gancho se llama solo en pago completo y depósito (2 llamadas, ambas antes del saldo)',
    (wh.match(/await subscribeAfterPayment\(supabase, booking\)/g) || []).length === 2
    && wh.slice(fullIdx, balIdx).split('await subscribeAfterPayment(supabase, booking)').length === 3);

  /* ---- frontend ---- */
  const app = read('assets/js/app.js'), content = read('assets/js/content.js'), idx = read('index.html');
  ok('5.26 casilla sin marcar (sin checked) en el modal de pago', /id="bkOptin"/.test(app) && !/id="bkOptin"[^>]*checked/.test(app));
  ok('5.27 payload solo si está marcada, con accepted:true y la versión vigente',
    /if\(oc&&oc\.checked\) payload\.marketing_optin=\{ accepted:true, version:MARKETING_OPTIN_VERSION \}/.test(app)
    && app.indexOf("MARKETING_OPTIN_VERSION='" + SIGNUP_CONSENT_VERSION + "'") !== -1);
  ok('5.28 la clave se añade después de la rama de cotización (nunca viaja en cotizaciones)',
    app.indexOf('payload.marketing_optin') > app.indexOf("bkPost('/api/quote-request', payload)"));
  ok('5.29 la casilla se oculta en solicitudes y se desmarca al abrir',
    /bkOptinWrap'\); if\(ow\) ow\.style\.display=request\?'none':''/.test(app) && /oc\.checked=false/.test(app));
  ok('5.30 textos aprobados ES/EN en content.js',
    content.indexOf('Quiero recibir promociones por correo (puedo darme de baja cuando quiera).') !== -1
    && content.indexOf('Send me promotions by email (I can unsubscribe at any time).') !== -1);
  ok('5.31 cache-busters siguen en hp14', /content\.js\?v=hp14/.test(idx) && /app\.js\?v=hp14/.test(idx));

  console.error = realError;
  console.log('\n' + pass + ' PASS / ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(function (e) { console.error = realError; console.log('FAIL  excepción: ' + (e && e.stack || e)); process.exit(1); });

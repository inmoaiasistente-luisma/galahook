'use strict';

/* =========================================================
   Pruebas — el webhook nunca degrada un pago completo ya pagado,
   reembolsado o cancelado (eventos de Stripe viejos o reordenados).
   Sin red: Supabase en memoria, correos y intake simulados.
   ========================================================= */

const path = require('path');
const BASE = path.resolve(__dirname, '..');
const { createFakeSupabase } = require('./helpers/fake-supabase');

let pass = 0, fail = 0;
function ok(name, cond) { if (cond) { pass++; console.log('PASS  ' + name); } else { fail++; console.log('FAIL  ' + name); } }

process.env.TENANT_ID = 'hook-adventure';
process.env.PUBLIC_SITE_URL = 'https://galapagoshookadventure.com';
process.env.QR_SIGNING_SECRET = 'test-secret-deposit-webhook-0123456789';
process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test';
process.env.STRIPE_SECRET_KEY = 'sk_test_x';

let FAKE = createFakeSupabase({});
let MAIL = [];      // notifyBooking
let OWNER = [];     // sendBookingEmail (solo dueño)
let INTAKE = [];
function mockModule(rel, exp) { const p = require.resolve(BASE + rel); require.cache[p] = { id: p, filename: p, loaded: true, exports: exp }; }
mockModule('/server/lib/supabase.js', { getSupabase: function () { return FAKE; } });
mockModule('/server/lib/booking-email-service.js', {
  notifyBooking: async function (b, c, o, ctx) { MAIL.push({ booking: b, customerType: c, ownerType: o, ctx: ctx }); return {}; },
  sendBookingEmail: async function (o) { OWNER.push(o); return {}; }, QR_CID: 'qr'
});
mockModule('/server/lib/resend.js', { getMailConfig: function () { return { notifyTo: 'Owner@Example.com' }; }, getResend: function () { return null; } });
mockModule('/server/lib/passenger-intake.js', { ensurePassengerForm: async function (b) { INTAKE.push('form:' + b.id); return { id: 'f1' }; } });
mockModule('/server/lib/passenger-intake-emails.js', { sendInvitation: async function (b) { INTAKE.push('invite:' + b.id); } });
mockModule('/server/lib/stripe.js', { getStripe: function () { return { webhooks: { constructEvent: function (raw) { return JSON.parse(raw); } } }; } });
mockModule('/server/lib/raw-body.js', { readRawBody: async function (req) { return req.__raw; } });

/* El webhook registra avisos con console.error; se silencian para una salida limpia. */
const realError = console.error;
console.error = function () {};

const webhook = require(BASE + '/api/stripe-webhook.js');
const processEvent = webhook._test.processEvent;
const { balanceUrl } = require(BASE + '/server/lib/deposit-policy.js');

function booking(extra) {
  return Object.assign({
    id: 'b-1', tenant_id: 'hook-adventure', booking_code: 'HK-1', currency: 'usd',
    amount_cents: 100000, payment_plan: 'deposit', deposit_cents: 30000, balance_cents: 70000,
    payment_status: 'pending', booking_status: 'pending_payment',
    stripe_payment_intent_id: 'pi_dep', balance_payment_intent_id: 'pi_bal',
    customer_email: 'c@example.com', paid_at: null, deposit_paid_at: null, balance_paid_at: null,
    balance_payment_method: null, needs_review_reason: null
  }, extra || {});
}
function fullBooking(extra) {
  return booking(Object.assign({ payment_plan: 'full', deposit_cents: null, balance_cents: null,
    balance_payment_intent_id: null, stripe_payment_intent_id: 'pi_full' }, extra || {}));
}
function reset(rows) { FAKE = createFakeSupabase({ bookings: rows || [], stripe_webhook_events: [] }); MAIL = []; OWNER = []; INTAKE = []; }
function row(id) { return FAKE.db.tables.bookings.filter(function (r) { return r.id === (id || 'b-1'); })[0]; }
function bookingWrites() { return FAKE.db.writes.filter(function (w) { return w.table === 'bookings'; }); }
function ledgerNote(note) {
  return FAKE.db.writes.some(function (w) { return w.table === 'stripe_webhook_events' && w.payload && w.payload.payload && w.payload.payload.note === note; });
}
function piEvent(type, obj, id) {
  return { id: id || 'evt_1', type: type, created: 1790000000, livemode: false, data: { object: obj } };
}
function pi(id, amount, kind, extra) {
  return Object.assign({ id: id, amount: amount, amount_received: amount, currency: 'usd', created: 1790000000,
    metadata: { tenant_id: 'hook-adventure', booking_id: 'b-1', booking_code: 'HK-1', kind: kind } }, extra || {});
}
async function throws(fn) { try { await fn(); return null; } catch (e) { return e.message; } }
const EV_ISO = new Date(1790000000 * 1000).toISOString();

(async function main() {
  /* Un pago COMPLETO ya pagado/reembolsado/cancelado no se degrada con eventos viejos o reordenados. */
  const P = pi('pi_full', 100000, 'full');
  const cases = [
    ['payment_intent.processing', { payment_status: 'paid', booking_status: 'confirmed', paid_at: 'x' }],
    ['payment_intent.payment_failed', { payment_status: 'paid', booking_status: 'confirmed', paid_at: 'x' }],
    ['payment_intent.canceled', { payment_status: 'paid', booking_status: 'confirmed', paid_at: 'x' }],
    ['payment_intent.payment_failed', { payment_status: 'refunded', booking_status: 'cancelled' }],
    ['payment_intent.processing', { payment_status: 'refunded', booking_status: 'cancelled' }],
    ['payment_intent.canceled', { payment_status: 'pending', booking_status: 'cancelled' }]
  ];
  let n = 1;
  for (const c of cases) {
    reset([fullBooking(c[1])]);
    const err = await throws(function () { return processEvent(FAKE, piEvent(c[0], P)); });
    const r = row();
    ok('D' + (n++) + ' ' + c[0] + ' sobre ' + c[1].payment_status + '/' + c[1].booking_status + ' no cambia la reserva',
      !err && r.payment_status === c[1].payment_status && r.booking_status === c[1].booking_status && bookingWrites().length === 0);
  }

  /* Siguen funcionando los cambios normales hacia delante. */
  reset([fullBooking()]);
  await processEvent(FAKE, piEvent('payment_intent.processing', P));
  ok('D7 processing sobre pending → processing', row().payment_status === 'processing' && row().booking_status === 'pending_payment');
  reset([fullBooking({ payment_status: 'processing' })]);
  await processEvent(FAKE, piEvent('payment_intent.payment_failed', P));
  ok('D8 failed sobre processing → failed', row().payment_status === 'failed' && row().booking_status === 'failed');
  reset([fullBooking({ payment_status: 'failed', booking_status: 'failed' })]);
  await processEvent(FAKE, piEvent('payment_intent.processing', P));
  ok('D9 reintento: processing sobre failed → processing', row().payment_status === 'processing');
  reset([fullBooking({ payment_status: 'failed', booking_status: 'failed' })]);
  await processEvent(FAKE, piEvent('payment_intent.succeeded', P));
  ok('D10 succeeded sobre failed → paid/confirmed', row().payment_status === 'paid' && row().booking_status === 'confirmed');

  /* Carrera: la fila leída estaba en processing pero otro evento la pagó antes de escribir → la escritura exige no-paid. */
  const src = require('fs').readFileSync(BASE + '/api/stripe-webhook.js', 'utf8');
  const failBlock = src.slice(src.indexOf("case 'payment_intent.payment_failed':"), src.indexOf('default:'));
  const procBlock = src.slice(src.indexOf("case 'payment_intent.processing':"), src.indexOf("case 'payment_intent.succeeded':"));
  ok('D11 la escritura failed lleva precondición (no pagada/reembolsada/cancelada)', /NO_DOWNGRADE/.test(failBlock));
  ok('D12 la escritura processing lleva la misma precondición', /NO_DOWNGRADE/.test(procBlock));

  console.error = realError;
  console.log('\n' + pass + ' PASS / ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(function (e) { console.error = realError; console.error(e); process.exit(1); });

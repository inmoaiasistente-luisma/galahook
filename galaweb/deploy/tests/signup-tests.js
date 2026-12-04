'use strict';

/* =========================================================
   Pruebas — inscripciones a promociones.
   Sección 1: datos y reglas (migración 0029 + server/lib/subscribers.js).
   Sin red ni base de datos.
   ========================================================= */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const BASE = path.resolve(__dirname, '..');

let pass = 0, fail = 0;
function ok(name, cond) { if (cond) { pass++; console.log('PASS  ' + name); } else { fail++; console.log('FAIL  ' + name); } }

process.env.TENANT_ID = 'hook-adventure';
process.env.PUBLIC_SITE_URL = 'https://galapagoshookadventure.com';
process.env.QR_SIGNING_SECRET = 'test-secret-signups-0123456789abcdef';

const S = require(BASE + '/server/lib/subscribers.js');

/* ---------------- Sección 1: reglas ---------------- */
function base(over) {
  return Object.assign({
    name: 'Ana Pérez', email: ' Ana@Example.COM ', phone: '', country: 'EC',
    interests: ['packages', 'diving'], consent_email: true, consent_adult: true,
    consent_whatsapp: false, source: 'footer', source_page: '/index.html?x=1#y', lang: 'es', company: ''
  }, over || {});
}

ok('constantes', S.SIGNUP_CONSENT_VERSION === '2026-12-02' &&
  JSON.stringify(S.INTERESTS) === JSON.stringify(['packages', 'day_tours', 'sport_fishing', 'fishing_expedition', 'diving', 'other']) &&
  JSON.stringify(S.SOURCES) === JSON.stringify(['footer', 'home', 'popup', 'checkout']));

let r = S.validateSignup(base());
ok('válido: ok y email normalizado', r.ok === true && r.value.email === 'ana@example.com');
ok('válido: source_page sin query/fragmento', r.value.source_page === '/index.html');
ok('válido: phone null y whatsapp false', r.value.phone === null && r.value.consent_whatsapp === false);
ok('válido: lang por defecto es', S.validateSignup(base({ lang: undefined })).value.lang === 'es');
ok('lang en', S.validateSignup(base({ lang: 'en' })).value.lang === 'en');
ok('lang inválido → es', S.validateSignup(base({ lang: 'fr' })).value.lang === 'es');

ok('nombre vacío', S.validateSignup(base({ name: '  ' })).ok === false);
ok('nombre 121 chars', S.validateSignup(base({ name: 'a'.repeat(121) })).ok === false);
ok('nombre 120 chars', S.validateSignup(base({ name: 'a'.repeat(120) })).ok === true);
ok('email inválido', S.validateSignup(base({ email: 'nope' })).ok === false);
ok('país 3 letras', S.validateSignup(base({ country: 'ECU' })).ok === false);
ok('país minúsculas', S.validateSignup(base({ country: 'ec' })).ok === false);
ok('país con dígito', S.validateSignup(base({ country: 'E1' })).ok === false);
ok('intereses vacío', S.validateSignup(base({ interests: [] })).ok === false);
ok('intereses desconocido', S.validateSignup(base({ interests: ['packages', 'x'] })).ok === false);
ok('intereses no array', S.validateSignup(base({ interests: 'packages' })).ok === false);
ok('intereses duplicados se dedupican', JSON.stringify(S.validateSignup(base({ interests: ['diving', 'diving'] })).value.interests) === '["diving"]');
ok('sin consent_email', S.validateSignup(base({ consent_email: false })).ok === false);
ok('sin consent_adult', S.validateSignup(base({ consent_adult: false })).ok === false);
ok('consent como string no vale', S.validateSignup(base({ consent_email: 'true' })).ok === false);
ok('source checkout rechazado (solo servidor)', S.validateSignup(base({ source: 'checkout' })).ok === false);
ok('source popup/home ok', S.validateSignup(base({ source: 'popup' })).ok && S.validateSignup(base({ source: 'home' })).ok);

r = S.validateSignup(base({ phone: '+593 99 123-4567', consent_whatsapp: true }));
ok('teléfono normalizado + whatsapp aceptado', r.ok && r.value.phone === '+593991234567' && r.value.consent_whatsapp === true);
r = S.validateSignup(base({ phone: '', consent_whatsapp: true }));
ok('whatsapp ignorado sin teléfono', r.ok && r.value.consent_whatsapp === false);
r = S.validateSignup(base({ phone: '12', consent_whatsapp: true }));
ok('teléfono inválido → null y whatsapp ignorado', r.ok && r.value.phone === null && r.value.consent_whatsapp === false);

r = S.validateSignup(base({ company: 'spam inc' }));
ok('honeypot → SPAM', r.ok === false && r.code === 'SPAM');
r = S.validateSignup(Object.assign(base(), { extra: 1 }));
ok('clave desconocida → INVALID_BODY', r.ok === false && r.code === 'INVALID_BODY');
ok('cuerpo no objeto → INVALID_BODY', S.validateSignup(null).code === 'INVALID_BODY' && S.validateSignup([]).code === 'INVALID_BODY');

/* tokens */
const t = S.signSubscriberToken('abc-123', 'confirm');
ok('token ida y vuelta', S.verifySubscriberToken(t, 'confirm') === 'abc-123');
ok('propósito equivocado → null', S.verifySubscriberToken(t, 'unsub') === null);
ok('propósito inválido al firmar → lanza', (function () { try { S.signSubscriberToken('x', 'otro'); return false; } catch (e) { return true; } })());
const parts = t.split('.');
const tampered = Buffer.from('otro-id').toString('base64url') + '.' + parts[1];
ok('manipulado → null', S.verifySubscriberToken(tampered, 'confirm') === null);
ok('firma alterada → null', S.verifySubscriberToken(parts[0] + '.' + parts[1].slice(0, -2) + 'AA', 'confirm') === null);
ok('basura → null', S.verifySubscriberToken('xx', 'confirm') === null && S.verifySubscriberToken(null, 'confirm') === null && S.verifySubscriberToken('a.b.c', 'confirm') === null);
{
  // Variantes no canónicas del mismo token: relleno "=", caracteres extra, firma de otra longitud, id vacío.
  ok('token con relleno base64 → null', S.verifySubscriberToken(parts[0] + '=' + '.' + parts[1], 'confirm') === null &&
    S.verifySubscriberToken(parts[0] + '.' + parts[1] + '=', 'confirm') === null);
  ok('token con caracteres extra → null', S.verifySubscriberToken(' ' + t, 'confirm') === null &&
    S.verifySubscriberToken(t + '\n', 'confirm') === null && S.verifySubscriberToken(parts[0] + '.' + parts[1] + '*', 'confirm') === null);
  ok('firma de longitud equivocada → null', S.verifySubscriberToken(parts[0] + '.' + parts[1].slice(0, 20), 'confirm') === null &&
    S.verifySubscriberToken(parts[0] + '.' + parts[1] + 'AAAA', 'confirm') === null);
  ok('id vacío → null', S.verifySubscriberToken('.' + parts[1], 'confirm') === null && S.verifySubscriberToken('', 'confirm') === null);
}
ok('nombre sin caracteres de control', S.validateSignup(base({ name: 'Ana\n\tPérez\u0000\u007f ' })).value.name === 'AnaPérez');
ok('nombre solo de control → inválido', S.validateSignup(base({ name: '\n\t' })).code === 'INVALID_NAME');
ok('token de saldo no sirve', S.verifySubscriberToken(require(BASE + '/server/lib/deposit-policy.js').signBalanceToken('abc-123'), 'confirm') === null);
ok('confirmUrl usa /inscripcion#t=', S.confirmUrl('abc-123').indexOf('https://galapagoshookadventure.com/inscripcion#t=') === 0 &&
  S.verifySubscriberToken(S.confirmUrl('abc-123').split('#t=')[1], 'confirm') === 'abc-123');
ok('unsubUrl usa /baja#t=', S.unsubUrl('abc-123').indexOf('https://galapagoshookadventure.com/baja#t=') === 0 &&
  S.verifySubscriberToken(S.unsubUrl('abc-123').split('#t=')[1], 'unsub') === 'abc-123');
{
  const saved = process.env.QR_SIGNING_SECRET;
  delete process.env.QR_SIGNING_SECRET;
  let threw = false; try { S.signSubscriberToken('a', 'confirm'); } catch (e) { threw = true; }
  let threw2 = false; try { S.verifySubscriberToken(t, 'confirm'); } catch (e) { threw2 = true; }
  ok('sin secreto lanza (firmar y verificar)', threw && threw2);
  process.env.QR_SIGNING_SECRET = saved;
}

/* hashIp */
ok('hashIp = sha256("signup:" + ip)', S.hashIp('1.2.3.4') === crypto.createHash('sha256').update('signup:1.2.3.4').digest('hex') && S.hashIp('1.2.3.4').indexOf('1.2.3.4') === -1);

/* CSV */
const HEADER = ['Fecha de inscripción', 'Nombre', 'Correo', 'Teléfono', 'País', 'Intereses', 'WhatsApp', 'Idioma', 'Origen', 'Enlace de baja'];
function row(over) {
  return Object.assign({
    name: 'Ana', email: 'ana@example.com', phone: '+593991234567', country: 'EC',
    interests: ['packages', 'sport_fishing'], lang: 'es', source: 'footer',
    consent_whatsapp_at: '2026-12-02T10:00:00Z', confirmed_at: '2026-12-03T12:00:00Z',
    created_at: '2026-12-02T09:00:00Z', unsub_url: 'https://x/baja#t=abc'
  }, over || {});
}
let csv = S.toCsv([row(), row({ name: 'Say "hi"', consent_whatsapp_at: null, confirmed_at: null, interests: ['diving'], source: 'popup' })]);
const lines = csv.split('\r\n');
ok('CSV: BOM', csv.charCodeAt(0) === 0xFEFF);
ok('CSV: cabecera exacta y entre comillas', lines[0] === '\uFEFF' + HEADER.map(function (h) { return '"' + h + '"'; }).join(','));
ok('CSV: fila 1 completa, intereses en español', lines[1] === '"2026-12-03","Ana","ana@example.com"," +593991234567","EC","Paquetes, Pesca deportiva","Sí","es","footer","https://x/baja#t=abc"');
ok('CSV: comillas duplicadas, WhatsApp No, fecha created_at', lines[2].indexOf('"Say ""hi"""') !== -1 && lines[2].indexOf('"2026-12-02"') === 0 && lines[2].indexOf('"No"') !== -1 && lines[2].indexOf('"Buceo"') !== -1);
csv = S.toCsv([row({ name: '=HYPERLINK("http://evil","x")', email: '@a.com' }), row({ name: '-1+1' }), row({ name: '+cmd' })]);
ok('CSV: fórmula con prefijo apóstrofo', csv.indexOf('"\'=HYPERLINK(""http://evil"",""x"")"') !== -1);
ok('CSV: guard en @ - +', csv.indexOf('"\'@a.com"') !== -1 && csv.indexOf('"\'-1+1"') !== -1 && csv.indexOf('"\'+cmd"') !== -1);
ok('CSV: teléfono = espacio + número (sin apóstrofo)', csv.indexOf('" +593991234567"') !== -1 && csv.indexOf('"\'+593991234567"') === -1);
ok('CSV: teléfono no canónico conserva la guarda', S.toCsv([row({ phone: '=1+1' })]).indexOf('"\'=1+1"') !== -1);
ok('CSV: guarda también con tabulador y retorno de carro', S.toCsv([row({ name: '\tx' })]).indexOf('"\'\tx"') !== -1 && S.toCsv([row({ name: '\rx' })]).indexOf('"\'\rx"') !== -1);
{
  const c2 = S.toCsv([row({ name: 'Pérez, "Ana"\nSegunda línea' })]);
  ok('CSV: coma, comilla y salto de línea quedan dentro de una celda entrecomillada', c2.indexOf('"Pérez, ""Ana""\nSegunda línea"') !== -1);
}
ok('CSV: el BOM es el escape \\uFEFF (sin carácter invisible en la fuente)',
  fs.readFileSync(BASE + '/server/lib/subscribers.js', 'utf8').indexOf(String.fromCharCode(0xFEFF)) === -1 &&
  fs.readFileSync(__filename, 'utf8').indexOf(String.fromCharCode(0xFEFF)) === -1);
ok('CSV: vacío = solo cabecera', S.toCsv([]).split('\r\n').length === 1);

/* migración */
const mig = fs.readFileSync(BASE + '/supabase/migrations/0029_marketing_subscribers.sql', 'utf8');
ok('migración: RLS activada', /enable row level security/i.test(mig));
ok('migración: índice único (tenant_id, lower(email))', /create unique index[\s\S]*\(\s*tenant_id\s*,\s*lower\(email\)\s*\)/i.test(mig));
ok('migración: sin create policy', !/create policy/i.test(mig));
ok('migración: re-ejecutable', /create table if not exists public\.marketing_subscribers/i.test(mig) && /create unique index if not exists/i.test(mig));
ok('migración: bookings marketing_optin_*', /add column if not exists marketing_optin_version text/i.test(mig) && /add column if not exists marketing_optin_at timestamptz/i.test(mig));
ok('migración: estados y orígenes', /'pending'\s*,\s*'confirmed'\s*,\s*'unsubscribed'/.test(mig) && /'footer'\s*,\s*'home'\s*,\s*'popup'\s*,\s*'checkout'/.test(mig));

/* ---------------- Sección 2: endpoints públicos + correo ---------------- */
const { createFakeSupabase } = require('./helpers/fake-supabase.js');
function mockModule(rel, exp) { const p = require.resolve(BASE + rel); require.cache[p] = { id: p, filename: p, loaded: true, exports: exp }; }

let FAKE = createFakeSupabase({ marketing_subscribers: [], rate_limit_hits: [], contact_messages: [] });
let SENT = [];
let SEND_MODE = 'ok'; // ok | throw | error
mockModule('/server/lib/supabase.js', { getSupabase: function () { return FAKE; } });
mockModule('/server/lib/resend.js', {
  getMailConfig: function () { return { from: 'Hook <no-reply@example.com>', replyTo: 'info@example.com', notifyTo: 'owner@example.com' }; },
  getResend: function () {
    return { emails: { send: async function (p) {
      if (SEND_MODE === 'throw') throw new Error('boom');
      if (SEND_MODE === 'error') return { error: { message: 'bad' } };
      SENT.push(p); return { data: { id: 'em_' + SENT.length } };
    } } };
  }
});
const realConsoleError = console.error;
console.error = function () {};

const handler = require(BASE + '/api/contact-message.js');
const ORIGIN = 'https://galapagoshookadventure.com';
let ipSeq = 0;

async function call(action, body, o) {
  o = o || {};
  const res = { statusCode: 0, headers: {}, body: '', setHeader: function (k, v) { this.headers[k] = v; }, end: function (b) { this.body = b; } };
  const headers = { host: 'galapagoshookadventure.com', 'x-real-ip': o.ip || ('9.9.9.' + (++ipSeq)) };
  if (o.origin !== null) headers.origin = o.origin || ORIGIN;
  const req = { method: o.method || 'POST', headers: headers, query: action ? { action: action } : {}, body: body };
  await handler(req, res);
  let json = null; try { json = JSON.parse(res.body); } catch (e) { /* sin cuerpo */ }
  return { status: res.statusCode, json: json, headers: res.headers };
}
function form(over) {
  return Object.assign({
    name: 'Ana Pérez', email: 'Ana@Example.com', phone: '', country: 'EC', interests: ['packages'],
    consent_email: true, consent_adult: true, source: 'footer', source_page: '/index.html', lang: 'es', company: ''
  }, over || {});
}
function rowsOf(email) { return FAKE.db.tables.marketing_subscribers.filter(function (r) { return !email || r.email === email; }); }
function tokenOf(mail, kind) { const m = new RegExp('/' + kind + '#t=([A-Za-z0-9_.-]+)').exec(mail.html); return m && m[1]; }
function reset() { FAKE = createFakeSupabase({ marketing_subscribers: [], rate_limit_hits: [], contact_messages: [] }); SENT = []; SEND_MODE = 'ok'; }

(async function section2() {
  /* alta nueva */
  let r = await call('subscribe', form({ phone: '+593 99 123 4567', consent_whatsapp: true }));
  ok('S2 alta nueva → 200 {ok:true}', r.status === 200 && r.json.ok === true && Object.keys(r.json).length === 1);
  let rows = rowsOf('ana@example.com');
  ok('S2 alta: una fila pending con datos y consentimientos', rows.length === 1 && rows[0].status === 'pending' && rows[0].tenant_id === 'hook-adventure' &&
    rows[0].name === 'Ana Pérez' && rows[0].phone === '+593991234567' && rows[0].country === 'EC' && rows[0].interests[0] === 'packages' &&
    rows[0].consent_version === '2026-12-02' && !!rows[0].consent_email_at && !!rows[0].consent_adult_at && !!rows[0].consent_whatsapp_at && rows[0].source === 'footer');
  ok('S2 alta: ip_hash sha256 y nunca la IP en claro', /^[0-9a-f]{64}$/.test(rows[0].ip_hash) && JSON.stringify(rows[0]).indexOf('9.9.9.') === -1);
  ok('S2 alta: 1 correo a la persona con /inscripcion#t=, /baja#t= y dirección', SENT.length === 1 && SENT[0].to[0] === 'ana@example.com' &&
    SENT[0].html.indexOf('/inscripcion#t=') !== -1 && SENT[0].html.indexOf('/baja#t=') !== -1 && SENT[0].html.indexOf('12515 Lake Square Cir, Orlando, FL 32821') !== -1 &&
    SENT[0].text.indexOf('/inscripcion#t=') !== -1 && SENT[0].replyTo === 'info@example.com');
  ok('S2 correo ES: asunto exacto', SENT[0].subject === 'Confirma tu inscripción — Galápagos Hook Adventure');
  const id1 = rows[0].id;
  ok('S2 correo: el token de confirmación corresponde a la fila', S.verifySubscriberToken(tokenOf(SENT[0], 'inscripcion'), 'confirm') === id1 &&
    S.verifySubscriberToken(tokenOf(SENT[0], 'baja'), 'unsub') === id1);

  /* anti-bombardeo: reenvío dentro de 10 min → {ok:true}, sin correo y sin tocar la fila */
  {
    const snapT = JSON.stringify(rowsOf('ana@example.com')[0]), mT = SENT.length;
    const mw2 = function () { return FAKE.db.writes.filter(function (x) { return x.table === 'marketing_subscribers'; }).length; }, wT = mw2();
    r = await call('subscribe', form({ name: 'Intento rápido', interests: ['diving'] }));
    ok('S2 throttle: reenvío < 10 min → 200 {ok:true}, sin correo, sin escrituras y fila intacta',
      r.status === 200 && r.json.ok === true && Object.keys(r.json).length === 1 && SENT.length === mT &&
      mw2() === wT && JSON.stringify(rowsOf('ana@example.com')[0]) === snapT);
    rowsOf('ana@example.com')[0].consent_email_at = new Date(Date.now() - 9 * 60 * 1000).toISOString();
    r = await call('subscribe', form({ name: 'Intento 9 min' }));
    ok('S2 throttle: a los 9 min sigue bloqueado', SENT.length === mT && rowsOf('ana@example.com')[0].name === 'Ana Pérez');
    rowsOf('ana@example.com')[0].consent_email_at = new Date(Date.now() - 11 * 60 * 1000).toISOString();
  }

  /* mismo correo otra vez (pasados los 10 min) */
  r = await call('subscribe', form({ email: 'ANA@example.com', name: 'Ana P.', interests: ['diving', 'other'], lang: 'en' }));
  rows = rowsOf('ana@example.com');
  ok('S2 repetido: misma respuesta {ok:true}', r.status === 200 && r.json.ok === true && Object.keys(r.json).length === 1);
  ok('S2 repetido: sigue 1 fila, intereses nuevos, pending, mismo id', rows.length === 1 && rows[0].id === id1 && rows[0].status === 'pending' &&
    rows[0].name === 'Ana P.' && rows[0].interests.join() === 'diving,other' && rows[0].phone === null && rows[0].consent_whatsapp_at === null);
  ok('S2 repetido: segundo correo en inglés', SENT.length === 2 && SENT[1].subject === 'Confirm your sign-up — Galápagos Hook Adventure' && SENT[1].html.indexOf('Confirm my email') !== -1);

  /* confirmar */
  const ctoken = tokenOf(SENT[1], 'inscripcion'), utoken = tokenOf(SENT[1], 'baja');
  r = await call('subscribe_confirm', { token: ctoken });
  rows = rowsOf('ana@example.com');
  ok('S2 confirmar: pending → confirmed con confirmed_at', r.status === 200 && r.json.ok === true && !r.json.already && rows[0].status === 'confirmed' && !!rows[0].confirmed_at);
  r = await call('subscribe_confirm', { token: ctoken });
  ok('S2 confirmar de nuevo → already:true', r.status === 200 && r.json.ok === true && r.json.already === true);

  /* alta de un confirmado */
  r = await call('subscribe', form({ interests: ['day_tours'] }));
  rows = rowsOf('ana@example.com');
  ok('S2 confirmado + nueva alta → sigue confirmed, sin cambios y sin 3er correo', r.json.ok === true && rows.length === 1 && rows[0].status === 'confirmed' &&
    !!rows[0].confirmed_at && rows[0].interests.join() === 'diving,other' && SENT.length === 2);

  /* tokens malos */
  r = await call('subscribe_confirm', { token: utoken });
  ok('S2 confirmar con token de baja → 400 INVALID_TOKEN', r.status === 400 && r.json.error === 'INVALID_TOKEN');
  r = await call('subscribe_confirm', { token: ctoken.slice(0, -2) + 'AA' });
  ok('S2 confirmar con token manipulado → 400', r.status === 400 && r.json.error === 'INVALID_TOKEN');
  r = await call('subscribe_confirm', {});
  ok('S2 confirmar sin token → 400', r.status === 400 && r.json.error === 'INVALID_TOKEN');
  r = await call('subscribe_confirm', { token: S.signSubscriberToken('no-existe', 'confirm') });
  ok('S2 confirmar con token firmado de fila inexistente → 400', r.status === 400 && r.json.error === 'INVALID_TOKEN');
  r = await call('subscribe_confirm', { token: ctoken, extra: 1 });
  ok('S2 confirmar con campo extra → 400', r.status === 400);
  r = await call('unsubscribe', { token: ctoken });
  ok('S2 baja con token de confirmación → 400 INVALID_TOKEN', r.status === 400 && r.json.error === 'INVALID_TOKEN' && rowsOf('ana@example.com')[0].status === 'confirmed');
  r = await call('unsubscribe', { token: 'basura' });
  ok('S2 baja con basura → 400', r.status === 400 && r.json.error === 'INVALID_TOKEN');

  /* baja */
  await call('subscribe_confirm', { token: ctoken });
  r = await call('unsubscribe', { token: utoken });
  rows = rowsOf('ana@example.com');
  ok('S2 baja: unsubscribed, datos personales borrados, correo conservado', r.status === 200 && r.json.ok === true && rows.length === 1 && rows[0].status === 'unsubscribed' &&
    !!rows[0].unsubscribed_at && rows[0].name === null && rows[0].phone === null && rows[0].country === null && rows[0].interests === null && rows[0].lang === null && rows[0].email === 'ana@example.com');
  ok('S2 baja: ip_hash y source_page también a null; versión y marcas de consentimiento se conservan', rows[0].ip_hash === null && rows[0].source_page === null &&
    rows[0].consent_version === '2026-12-02' && !!rows[0].consent_email_at && !!rows[0].consent_adult_at);
  r = await call('unsubscribe', { token: utoken });
  ok('S2 baja idempotente', r.status === 200 && r.json.ok === true && rowsOf('ana@example.com')[0].status === 'unsubscribed');
  r = await call('subscribe_confirm', { token: ctoken });
  ok('S2 confirmar tras la baja → {ok:false, code:UNSUBSCRIBED} y sigue de baja', r.status === 200 && r.json.ok === false && r.json.code === 'UNSUBSCRIBED' && rowsOf('ana@example.com')[0].status === 'unsubscribed');
  const before = SENT.length;
  r = await call('subscribe', form({ name: 'Ana Nueva', interests: ['diving'] }));
  rows = rowsOf('ana@example.com');
  ok('S2 re-alta tras la baja → pending de nuevo, 1 fila, correo nuevo', r.json.ok === true && rows.length === 1 && rows[0].status === 'pending' && rows[0].name === 'Ana Nueva' &&
    rows[0].unsubscribed_at === null && SENT.length === before + 1);
  r = await call('unsubscribe', { token: S.signSubscriberToken('fantasma', 'unsub') });
  ok('S2 baja de fila ya borrada → ok (idempotente)', r.status === 200 && r.json.ok === true);

  /* defensas */
  const nRows = FAKE.db.tables.marketing_subscribers.length, nMail = SENT.length;
  r = await call('subscribe', form({ email: 'bot@example.com', company: 'Acme' }));
  ok('S2 honeypot → {ok:true}, sin fila ni correo', r.status === 200 && r.json.ok === true && FAKE.db.tables.marketing_subscribers.length === nRows && SENT.length === nMail);
  r = await call('subscribe', form({ email: 'x@example.com' }), { origin: 'https://evil.example' });
  ok('S2 origen cruzado → 403', r.status === 403 && rowsOf('x@example.com').length === 0);
  r = await call('subscribe', form(), { method: 'GET' });
  ok('S2 GET → 405 con Allow', r.status === 405 && r.headers.Allow === 'POST');
  r = await call('subscribe', form({ email: 'x@example.com', consent_adult: false }));
  ok('S2 sin consentimiento → 400 CONSENT_REQUIRED y sin fila', r.status === 400 && r.json.error === 'CONSENT_REQUIRED' && rowsOf('x@example.com').length === 0);
  r = await call('subscribe', form({ email: 'x@example.com', source: 'checkout' }));
  ok('S2 source checkout público → 400 INVALID_SOURCE', r.status === 400 && r.json.error === 'INVALID_SOURCE');
  r = await call('subscribe', form({ email: 'nope' }));
  ok('S2 correo inválido → 400 INVALID_EMAIL', r.status === 400 && r.json.error === 'INVALID_EMAIL');
  let last = null;
  for (let i = 0; i < 6; i++) last = await call('subscribe', form({ email: 'rl' + i + '@example.com' }), { ip: '7.7.7.7' });
  ok('S2 límite de ritmo: la 6.ª en 10 min → 429 RATE_LIMITED con Retry-After', last.status === 429 && last.json.error === 'RATE_LIMITED' && last.headers['Retry-After'] === '600' && rowsOf('rl5@example.com').length === 0 && rowsOf('rl4@example.com').length === 1);
  ok('S2 límite de ritmo: clave signup:<hash> sin IP en claro', FAKE.db.tables.rate_limit_hits.some(function (h) { return /^signup:[0-9a-f]{40}$/.test(h.bucket_key); }) &&
    FAKE.db.tables.rate_limit_hits.every(function (h) { return h.bucket_key.indexOf('7.7.7.7') === -1; }));
  FAKE.db.tables.marketing_subscribers.push({ id: 'otro-tenant', tenant_id: 'otro', email: 'multi@example.com', status: 'confirmed' });
  await call('subscribe', form({ email: 'multi@example.com' }));
  ok('S2 el mismo correo en otro tenant no se toca', FAKE.db.tables.marketing_subscribers.filter(function (x) { return x.email === 'multi@example.com'; }).length === 2 &&
    FAKE.db.tables.marketing_subscribers.filter(function (x) { return x.id === 'otro-tenant'; })[0].status === 'confirmed');

  /* fallos controlados */
  SEND_MODE = 'throw';
  r = await call('subscribe', form({ email: 'fail1@example.com' }));
  ok('S2 Resend lanza → {ok:true} y la fila queda', r.status === 200 && r.json.ok === true && rowsOf('fail1@example.com').length === 1);
  SEND_MODE = 'error';
  r = await call('subscribe', form({ email: 'fail2@example.com' }));
  ok('S2 Resend devuelve error → {ok:true}', r.status === 200 && r.json.ok === true && rowsOf('fail2@example.com').length === 1);
  SEND_MODE = 'ok';
  FAKE.db.fail.marketing_subscribers = { code: 'XX', message: 'db down' };
  r = await call('subscribe', form({ email: 'fail3@example.com' }));
  ok('S2 BD caída → 500 INTERNAL_ERROR sin detalles', r.status === 500 && r.json.error === 'INTERNAL_ERROR' && JSON.stringify(r.json).indexOf('db down') === -1);
  r = await call('unsubscribe', { token: utoken });
  ok('S2 BD caída en baja → 500', r.status === 500);
  delete FAKE.db.fail.marketing_subscribers;
  {
    const savedSecret = process.env.QR_SIGNING_SECRET, w = FAKE.db.writes.length, m = SENT.length;
    delete process.env.QR_SIGNING_SECRET;
    const a = await call('subscribe', form({ email: 'nosecret@example.com' }));
    const b = await call('subscribe_confirm', { token: ctoken });
    const c = await call('unsubscribe', { token: utoken });
    process.env.QR_SIGNING_SECRET = savedSecret;
    ok('S2 sin QR_SIGNING_SECRET → 500 INTERNAL_ERROR (no INVALID_TOKEN), sin escrituras ni correo',
      [a, b, c].every(function (x) { return x.status === 500 && x.json.error === 'INTERNAL_ERROR'; }) && FAKE.db.writes.length === w && SENT.length === m);
  }

  /* plantilla */
  const tpl = require(BASE + '/server/lib/signup-email.js').buildSignupConfirmEmail({ id: 'abc', email: 'a@b.co', name: '<img src=x onerror=1>\r\nBcc: x@y.z', lang: 'es' });
  ok('S2 plantilla: nombre escapado y sin caracteres de control', tpl.html.indexOf('<img') === -1 && tpl.html.indexOf('&lt;img') !== -1 && !/[\r\n]Bcc/.test(tpl.text) && tpl.text.indexOf('Hola <img') !== -1);
  ok('S2 plantilla: asunto sin nombre ni saltos', tpl.subject === 'Confirma tu inscripción — Galápagos Hook Adventure');

  /* el formulario de contacto sigue igual */
  reset();
  r = await call('', { name: 'Luis', email: 'luis@example.com', message: 'Hola' });
  ok('S2 contacto sin action: 201 y guarda en contact_messages', r.status === 201 && r.json.ok === true && FAKE.db.tables.contact_messages.length === 1 && FAKE.db.tables.marketing_subscribers.length === 0);
  r = await call('otra-cosa', { name: 'Luis', email: 'luis@example.com' });
  ok('S2 contacto con action desconocida: mismo comportamiento', r.status === 201 && FAKE.db.tables.contact_messages.length === 2);
  r = await call('', { name: 'Luis' });
  ok('S2 contacto: validación existente intacta (CONTACT_REQUIRED)', r.status === 400 && r.json.error === 'CONTACT_REQUIRED');

  /* fila ya confirmada: nada cambia y no hay correo */
  reset();
  r = await call('subscribe', form({ email: 'conf@example.com' }));
  const cid = rowsOf('conf@example.com')[0].id;
  await call('subscribe_confirm', { token: S.signSubscriberToken(cid, 'confirm') });
  const mw = function () { return FAKE.db.writes.filter(function (x) { return x.table === 'marketing_subscribers'; }).length; };
  const snap = JSON.stringify(rowsOf('conf@example.com')[0]), w0 = mw(), m0 = SENT.length;
  r = await call('subscribe', form({ email: 'CONF@example.com', name: 'Otro Nombre', interests: ['diving'] }));
  ok('S2 ya confirmada: 200 {ok:true}, sin escrituras, fila intacta y sin correo', r.status === 200 && r.json.ok === true && Object.keys(r.json).length === 1 &&
    mw() === w0 && JSON.stringify(rowsOf('conf@example.com')[0]) === snap && rowsOf('conf@example.com')[0].status === 'confirmed' && SENT.length === m0);

  /* carrera: la inserción choca con la restricción única y se actualiza la fila que ganó */
  reset();
  FAKE.db.tables.marketing_subscribers.push({ id: 'race-1', tenant_id: 'hook-adventure', email: 'race@example.com', status: 'pending', name: 'Vieja' });
  const realFrom = FAKE.from; let finds = 0, inserts = 0;
  FAKE.from = function (t) {
    const b = realFrom.call(FAKE, t);
    if (t !== 'marketing_subscribers') return b;
    return {
      select: function (c) {
        if (finds++ === 0) { const q = { eq: function () { return q; }, maybeSingle: async function () { return { data: null, error: null }; } }; return q; }
        return b.select(c);
      },
      insert: function () { inserts++; return { select: function () { return { single: async function () { return { data: null, error: { code: '23505', message: 'duplicate' } }; } }; } }; },
      update: function (d) { return b.update(d); }
    };
  };
  r = await call('subscribe', form({ email: 'race@example.com', name: 'Nueva' }));
  FAKE.from = realFrom;
  ok('S2 carrera 23505: 200, una sola fila actualizada (mismo id) y un correo', r.status === 200 && r.json.ok === true && inserts === 1 && finds === 2 &&
    rowsOf('race@example.com').length === 1 && rowsOf('race@example.com')[0].id === 'race-1' && rowsOf('race@example.com')[0].name === 'Nueva' && SENT.length === 1);

  /* rewrites */
  const vj = JSON.parse(fs.readFileSync(BASE + '/vercel.json', 'utf8'));
  function rw(src) { const x = vj.rewrites.filter(function (e) { return e.source === src; })[0]; return x && x.destination; }
  ok('S2 vercel.json: rewrites de los 3 endpoints', rw('/api/subscribe') === '/api/contact-message?action=subscribe' &&
    rw('/api/subscribe-confirm') === '/api/contact-message?action=subscribe_confirm' && rw('/api/unsubscribe') === '/api/contact-message?action=unsubscribe');
  ok('S2 sin archivo nuevo en api/ (11 funciones)', fs.readdirSync(BASE + '/api').filter(function (f) { return /\.js$/.test(f); }).length === 11);

  console.error = realConsoleError;
  console.log('\n' + pass + ' PASS / ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(function (e) { console.error = realConsoleError; console.log('ERROR ' + (e && e.stack || e)); process.exit(1); });

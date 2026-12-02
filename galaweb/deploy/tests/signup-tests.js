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
ok('CSV: cabecera exacta y entre comillas', lines[0] === '﻿' + HEADER.map(function (h) { return '"' + h + '"'; }).join(','));
ok('CSV: fila 1 completa, intereses en español', lines[1] === '"2026-12-03","Ana","ana@example.com","\'+593991234567","EC","Paquetes, Pesca deportiva","Sí","es","footer","https://x/baja#t=abc"');
ok('CSV: comillas duplicadas, WhatsApp No, fecha created_at', lines[2].indexOf('"Say ""hi"""') !== -1 && lines[2].indexOf('"2026-12-02"') === 0 && lines[2].indexOf('"No"') !== -1 && lines[2].indexOf('"Buceo"') !== -1);
csv = S.toCsv([row({ name: '=HYPERLINK("http://evil","x")', email: '@a.com' }), row({ name: '-1+1' }), row({ name: '+cmd' })]);
ok('CSV: fórmula con prefijo apóstrofo', csv.indexOf('"\'=HYPERLINK(""http://evil"",""x"")"') !== -1);
ok('CSV: guard en @ - +', csv.indexOf('"\'@a.com"') !== -1 && csv.indexOf('"\'-1+1"') !== -1 && csv.indexOf('"\'+cmd"') !== -1);
ok('CSV: el teléfono con + inicial también se prefija (guard uniforme)', csv.indexOf('"\'+593991234567"') !== -1);
ok('CSV: vacío = solo cabecera', S.toCsv([]).split('\r\n').length === 1);

/* migración */
const mig = fs.readFileSync(BASE + '/supabase/migrations/0029_marketing_subscribers.sql', 'utf8');
ok('migración: RLS activada', /enable row level security/i.test(mig));
ok('migración: índice único (tenant_id, lower(email))', /create unique index[\s\S]*\(\s*tenant_id\s*,\s*lower\(email\)\s*\)/i.test(mig));
ok('migración: sin create policy', !/create policy/i.test(mig));
ok('migración: re-ejecutable', /create table if not exists public\.marketing_subscribers/i.test(mig) && /create unique index if not exists/i.test(mig));
ok('migración: bookings marketing_optin_*', /add column if not exists marketing_optin_version text/i.test(mig) && /add column if not exists marketing_optin_at timestamptz/i.test(mig));
ok('migración: estados y orígenes', /'pending'\s*,\s*'confirmed'\s*,\s*'unsubscribed'/.test(mig) && /'footer'\s*,\s*'home'\s*,\s*'popup'\s*,\s*'checkout'/.test(mig));

console.log('\n' + pass + ' PASS / ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);

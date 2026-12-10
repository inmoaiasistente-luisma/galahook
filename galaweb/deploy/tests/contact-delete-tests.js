'use strict';

/* =========================================================
   Pruebas — Borrar mensajes de la bandeja (solo owner)
   POST /api/admin-contact-message-delete  body: { id }
   ========================================================= */

const fs = require('fs');
const path = require('path');
const BASE = path.resolve(__dirname, '..');
const { createFakeSupabase } = require('./helpers/fake-supabase');
function read(rel) { return fs.readFileSync(path.join(BASE, rel), 'utf8'); }

process.env.SESSION_SECRET = 'test-secret-for-contact-delete';
process.env.TENANT_ID = 'hook-adventure';

let fake = createFakeSupabase();
require.cache[require.resolve(BASE + '/server/lib/supabase')] = {
  id: 'fake', filename: 'fake', loaded: true, exports: { getSupabase: function () { return fake; } }
};

const auth = require(BASE + '/server/lib/admin-auth');
const delH = require(BASE + '/server/admin-handlers/contact-message-delete');
const router = require(BASE + '/api/admin-router');

let pass = 0, fail = 0;
function ok(name, cond) { if (cond) { pass++; console.log('PASS  ' + name); } else { fail++; console.log('FAIL  ' + name); } }

const HOST = 'www.galapagoshookadventure.com';
const OWNER = '11111111-1111-4111-8111-111111111111';
const ADMIN = '22222222-2222-4222-8222-222222222222';
const STAFF = '33333333-3333-4333-8333-333333333333';
const ID = function (n) { return '00000000-0000-4000-8000-' + String(n).padStart(12, '0'); };

function cookieFor(userId, role) {
  const t = auth.createSessionToken(process.env.SESSION_SECRET, {
    user_id: userId, email: role + '@example.com', full_name: role, role: role, tenant_id: 'hook-adventure'
  });
  return auth.COOKIE_NAME + '=' + t;
}
async function call(o) {
  o = o || {};
  const headers = Object.assign({ host: HOST, origin: 'https://' + HOST }, o.headers || {});
  if (o.as) headers.cookie = cookieFor(o.as === 'owner' ? OWNER : o.as === 'admin' ? ADMIN : STAFF, o.as);
  const req = { method: o.method || 'POST', headers: headers, body: o.body === undefined ? {} : o.body, url: '/', query: {} };
  const res = {
    statusCode: 200, headers: {}, raw: null, payload: null,
    setHeader(k, v) { this.headers[k.toLowerCase()] = v; },
    end(s) { this.raw = s || ''; try { this.payload = s ? JSON.parse(s) : null; } catch (e) { this.payload = null; } }
  };
  await delH(req, res);
  return res;
}
function msg(n, over) {
  return Object.assign({
    id: ID(n), tenant_id: 'hook-adventure', name: 'Persona ' + n, email: 'p' + n + '@example.com', phone: null,
    message: 'Hola ' + n, status: 'archived', source: 'contact_form', created_at: '2026-01-0' + n + 'T10:00:00Z'
  }, over || {});
}
function freshDb(rows) {
  fake = createFakeSupabase({
    admin_profiles: [
      { user_id: OWNER, tenant_id: 'hook-adventure', full_name: 'Owner', role: 'owner', active: true },
      { user_id: ADMIN, tenant_id: 'hook-adventure', full_name: 'Admin', role: 'admin', active: true },
      { user_id: STAFF, tenant_id: 'hook-adventure', full_name: 'Staff', role: 'staff', active: true }
    ],
    contact_messages: rows || [], admin_audit_log: []
  });
}
function rows() { return fake.db.tables.contact_messages; }
function audits() { return fake.db.tables.admin_audit_log; }

(async function main() {
  freshDb([msg(1), msg(2), msg(3, { tenant_id: 'otro-tenant' })]);
  const a = await call({ as: 'admin', body: { id: ID(1) } });
  const s = await call({ as: 'staff', body: { id: ID(1) } });
  const n = await call({ body: { id: ID(1) } });
  ok('1 admin → 403, staff → 403, sin sesión → 401', a.statusCode === 403 && s.statusCode === 403 && n.statusCode === 401);
  ok('2 nadie más borró nada', rows().length === 3 && audits().length === 0);
  ok('3 otro origen → 403 y no borra',
    (await call({ as: 'owner', body: { id: ID(1) }, headers: { origin: 'https://evil.example' } })).statusCode === 403 && rows().length === 3);
  ok('4 GET → 405', (await call({ as: 'owner', method: 'GET' })).statusCode === 405);
  ok('5 id inválido / campos extra → 400',
    (await call({ as: 'owner', body: { id: 'x' } })).statusCode === 400
    && (await call({ as: 'owner', body: { id: ID(1), extra: 1 } })).statusCode === 400 && rows().length === 3);

  let r = await call({ as: 'owner', body: { id: ID(1) } });
  ok('6 owner borra el mensaje', r.statusCode === 200 && r.payload && r.payload.ok === true
    && !rows().some(function (x) { return x.id === ID(1); }) && rows().length === 2);
  ok('7 auditoría contact_message.delete sin datos personales',
    audits().length === 1 && audits()[0].action === 'contact_message.delete' && audits()[0].entity_id === ID(1)
    && !/p[0-9]@example|Persona|Hola/.test(JSON.stringify(audits()[0])));
  ok('8 ya borrado → 404', (await call({ as: 'owner', body: { id: ID(1) } })).statusCode === 404);
  r = await call({ as: 'owner', body: { id: ID(3) } });
  ok('9 otro tenant → 404 y la fila sigue', r.statusCode === 404 && rows().some(function (x) { return x.id === ID(3); }));

  const rewrites = {};
  JSON.parse(read('vercel.json')).rewrites.forEach(function (x) { rewrites[x.source] = x.destination; });
  ok('10 router + rewrite', router.ROUTE_NAMES.indexOf('contact-message-delete') !== -1
    && rewrites['/api/admin-contact-message-delete'] === '/api/admin-router?action=contact-message-delete');

  const src = read('assets/js/admin.js');
  const sec = src.slice(src.indexOf('function panelMessages('), src.indexOf('function panelsFor('));
  ok('11 UI: botón Borrar llama a la ruta nueva', /\/api\/admin-contact-message-delete/.test(sec));
  ok('12 UI: Borrar solo para el owner', /role===['"]owner['"]/.test(sec));
  ok('13 UI: pide confirmación antes de borrar', /confirm\(/.test(sec));

  console.log('\n' + pass + ' PASS / ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(function (e) { console.error(e); process.exit(1); });

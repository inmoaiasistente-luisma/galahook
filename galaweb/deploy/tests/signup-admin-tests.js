'use strict';

/* =========================================================
   Pruebas — Inscripciones, sección 6: pestaña "Inscritos" del panel
   (lista, filtros, baja / borrado y descarga CSV). Solo owner.
   Handlers reales con la autenticación real; solo Supabase en memoria.
   ========================================================= */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const BASE = path.resolve(__dirname, '..');
const { createFakeSupabase } = require('./helpers/fake-supabase');
function read(rel) { return fs.readFileSync(path.join(BASE, rel), 'utf8'); }

process.env.SESSION_SECRET = 'test-secret-for-signup-admin';
process.env.TENANT_ID = 'hook-adventure';
process.env.PUBLIC_SITE_URL = 'https://galapagoshookadventure.com';
process.env.QR_SIGNING_SECRET = 'test-secret-signups-admin-0123456789';

let fake = createFakeSupabase();
require.cache[require.resolve(BASE + '/server/lib/supabase')] = {
  id: 'fake', filename: 'fake', loaded: true, exports: { getSupabase: function () { return fake; } }
};

const auth = require(BASE + '/server/lib/admin-auth');
const listH = require(BASE + '/server/admin-handlers/subscribers-list');
const updH = require(BASE + '/server/admin-handlers/subscriber-update');
const expH = require(BASE + '/server/admin-handlers/subscribers-export');
const router = require(BASE + '/api/admin-router');
const S = require(BASE + '/server/lib/subscribers');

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

async function call(handler, o) {
  o = o || {};
  const headers = Object.assign({ host: HOST, origin: 'https://' + HOST }, o.headers || {});
  if (o.as) headers.cookie = cookieFor(o.as === 'owner' ? OWNER : o.as === 'admin' ? ADMIN : STAFF, o.as);
  const req = { method: o.method || 'GET', headers: headers, body: o.body === undefined ? {} : o.body, url: o.url || '/', query: {} };
  const res = {
    statusCode: 200, headers: {}, raw: null, payload: null,
    setHeader(k, v) { this.headers[k.toLowerCase()] = v; },
    end(s) { this.raw = s || ''; try { this.payload = s ? JSON.parse(s) : null; } catch (e) { this.payload = null; } }
  };
  await handler(req, res);
  return res;
}

function sub(n, over) {
  return Object.assign({
    id: ID(n), tenant_id: 'hook-adventure', email: 'p' + n + '@example.com', name: 'Persona ' + n, phone: null,
    country: 'EC', interests: ['packages'], lang: 'es', status: 'confirmed', source: 'footer', source_page: '/',
    consent_email_at: '2026-12-01T10:00:00Z', consent_adult_at: '2026-12-01T10:00:00Z', consent_whatsapp_at: null,
    ip_hash: 'secret-hash-' + n, confirmed_at: '2026-12-01T10:05:00Z', unsubscribed_at: null,
    created_at: '2026-12-01T10:0' + (n % 10) + ':00Z', updated_at: '2026-12-01T10:05:00Z'
  }, over || {});
}

function freshDb(subs) {
  fake = createFakeSupabase({
    admin_profiles: [
      { user_id: OWNER, tenant_id: 'hook-adventure', full_name: 'Owner', role: 'owner', active: true },
      { user_id: ADMIN, tenant_id: 'hook-adventure', full_name: 'Admin', role: 'admin', active: true },
      { user_id: STAFF, tenant_id: 'hook-adventure', full_name: 'Staff', role: 'staff', active: true }
    ],
    marketing_subscribers: subs || [], admin_audit_log: []
  });
  return fake;
}
function rowsOf() { return fake.db.tables.marketing_subscribers; }
function audits() { return fake.db.tables.admin_audit_log; }

(async function main() {
  /* ---------- permisos: solo owner ---------- */
  freshDb([sub(1)]);
  for (const [name, h, m, b] of [['list', listH, 'GET'], ['export', expH, 'GET'], ['update', updH, 'POST', { id: ID(1), action: 'delete' }]]) {
    const a = await call(h, { as: 'admin', method: m, body: b });
    const s = await call(h, { as: 'staff', method: m, body: b });
    const n = await call(h, { method: m, body: b });
    ok('6.1 ' + name + ': admin → 403, staff → 403, sin sesión → 401', a.statusCode === 403 && s.statusCode === 403 && n.statusCode === 401);
  }
  ok('6.2 admin/staff no borraron ni exportaron nada', rowsOf().length === 1 && audits().length === 0);
  ok('6.3 cruce de origen → 403', (await call(listH, { as: 'owner', headers: { origin: 'https://evil.example' } })).statusCode === 403
    && (await call(updH, { as: 'owner', method: 'POST', body: { id: ID(1), action: 'delete' }, headers: { origin: 'https://evil.example' } })).statusCode === 403
    && rowsOf().length === 1);
  ok('6.4 método equivocado → 405', (await call(listH, { as: 'owner', method: 'POST' })).statusCode === 405
    && (await call(updH, { as: 'owner', method: 'GET' })).statusCode === 405
    && (await call(expH, { as: 'owner', method: 'POST' })).statusCode === 405);

  /* ---------- lista ---------- */
  freshDb([
    sub(1, { created_at: '2026-12-01T10:01:00Z' }),
    sub(2, { status: 'pending', confirmed_at: null, country: 'US', interests: ['diving', 'day_tours'], created_at: '2026-12-01T10:03:00Z' }),
    sub(3, { status: 'unsubscribed', name: null, phone: null, country: null, interests: null, created_at: '2026-12-01T10:02:00Z', unsubscribed_at: '2026-12-01T11:00:00Z' }),
    sub(4, { country: 'US', interests: ['diving'], consent_whatsapp_at: '2026-12-01T10:00:00Z', phone: '+15551234567', created_at: '2026-12-01T10:04:00Z' }),
    sub(5, { tenant_id: 'otro-tenant', created_at: '2026-12-01T10:05:00Z' })
  ]);
  let r = await call(listH, { as: 'owner', url: '/api/admin-subscribers' });
  ok('6.5 lista: owner 200, ready, totales por estado del tenant', r.statusCode === 200 && r.payload.ready === true
    && r.payload.totals.confirmed === 2 && r.payload.totals.pending === 1 && r.payload.totals.unsubscribed === 1);
  ok('6.6 lista: más nuevos primero, sin filas de otro tenant', r.payload.rows.map(function (x) { return x.id; }).join() === [ID(4), ID(2), ID(3), ID(1)].join());
  ok('6.7 lista: nunca devuelve ip_hash ni tenant_id', !/ip_hash|secret-hash|tenant_id/.test(r.raw));
  ok('6.8 lista: países presentes', JSON.stringify(r.payload.countries) === '["EC","US"]');
  r = await call(listH, { as: 'owner', url: '/api/admin-subscribers?status=pending' });
  ok('6.9 filtro status', r.payload.rows.length === 1 && r.payload.rows[0].id === ID(2) && r.payload.totals.confirmed === 2);
  r = await call(listH, { as: 'owner', url: '/api/admin-subscribers?interest=diving' });
  ok('6.10 filtro interés', r.payload.rows.map(function (x) { return x.id; }).join() === [ID(4), ID(2)].join());
  r = await call(listH, { as: 'owner', url: '/api/admin-subscribers?country=US&status=confirmed' });
  ok('6.11 filtros combinados', r.payload.rows.length === 1 && r.payload.rows[0].id === ID(4));
  ok('6.12 filtros inválidos → 400', (await call(listH, { as: 'owner', url: '/api/admin-subscribers?status=x' })).statusCode === 400
    && (await call(listH, { as: 'owner', url: '/api/admin-subscribers?interest=x' })).statusCode === 400
    && (await call(listH, { as: 'owner', url: '/api/admin-subscribers?country=ecu' })).statusCode === 400);
  fake.db.fail.marketing_subscribers = { code: '42P01', message: 'relation "marketing_subscribers" does not exist' };
  r = await call(listH, { as: 'owner' });
  ok('6.13 sin migración 0029 → ready:false (no error)', r.statusCode === 200 && r.payload.ready === false && r.payload.rows.length === 0);
  const many = [];
  for (let i = 1; i <= 520; i++) many.push(sub(i, { created_at: new Date(Date.UTC(2026, 11, 1, 0, 0, i)).toISOString() }));
  freshDb(many);
  r = await call(listH, { as: 'owner' });
  ok('6.14 límite de 500 filas, totales completos', r.payload.rows.length === 500 && r.payload.totals.confirmed === 520);

  /* ---------- exportación CSV ---------- */
  freshDb([
    sub(1, { name: 'Ana, "la" Pérez\nSegunda línea', created_at: '2026-12-01T10:01:00Z', interests: ['packages', 'diving'] }),
    sub(2, { status: 'pending', confirmed_at: null, created_at: '2026-12-01T10:02:00Z' }),
    sub(3, { status: 'unsubscribed', created_at: '2026-12-01T10:03:00Z' }),
    sub(4, { name: '=HYPERLINK("http://x","clic")', phone: '+593991234567', consent_whatsapp_at: '2026-12-01T10:00:00Z', created_at: '2026-12-01T10:04:00Z' }),
    sub(5, { tenant_id: 'otro-tenant' })
  ]);
  r = await call(expH, { as: 'owner', url: '/api/admin-subscribers-export' });
  const csv = r.raw;
  ok('6.15 export: 200, text/csv utf-8, adjunto inscritos-AAAA-MM-DD.csv',
    r.statusCode === 200 && r.headers['content-type'] === 'text/csv; charset=utf-8'
    && /^attachment; filename="inscritos-\d{4}-\d{2}-\d{2}\.csv"$/.test(r.headers['content-disposition']));
  ok('6.16 export: BOM UTF-8 y encabezado exacto', csv.charCodeAt(0) === 0xFEFF
    && csv.split('\r\n')[0] === '﻿' + '"Fecha de inscripción","Nombre","Correo","Teléfono","País","Intereses","WhatsApp","Idioma","Origen","Enlace de baja"');
  ok('6.17 export: solo confirmados del tenant (ni pendientes, ni de baja, ni otro tenant)',
    /p1@example\.com/.test(csv) && /p4@example\.com/.test(csv) && !/p2@example\.com|p3@example\.com|p5@example\.com/.test(csv));
  const links = csv.match(/https:\/\/galapagoshookadventure\.com\/baja#t=[A-Za-z0-9_.\-]+/g) || [];
  ok('6.18 export: un enlace de baja firmado por persona, que verifica contra su id',
    links.length === 2 && links.map(function (l) { return S.verifySubscriberToken(l.split('#t=')[1], 'unsub'); }).sort().join() === [ID(1), ID(4)].join());
  ok('6.19 export: nombre con comas, comillas y salto queda en UNA celda (un registro por persona)',
    csv.indexOf('"Ana, ""la"" Pérez\nSegunda línea"') !== -1);
  ok('6.20 export: sin ejecución de fórmulas y teléfono sin apóstrofo', csv.indexOf('"\'=HYPERLINK(') !== -1 && csv.indexOf('"\'+593') === -1 && csv.indexOf('" +593991234567"') !== -1);
  ok('6.21 export: WhatsApp Sí/No e intereses con etiqueta', /"Sí"/.test(csv) && /"No"/.test(csv) && csv.indexOf('"Paquetes, Buceo"') !== -1);
  const au = audits();
  ok('6.22 export: auditoría subscribers.export con count y sin datos personales',
    au.length === 1 && au[0].action === 'subscribers.export' && au[0].after_data && au[0].after_data.count === 2
    && !/p[0-9]@example|Ana|baja#t=|\+593/.test(JSON.stringify(au[0])));

  // Más de 1000 confirmados: pide por tandas, no corta en 1000.
  const big = [];
  for (let i = 1; i <= 1205; i++) big.push(sub(i, { created_at: new Date(Date.UTC(2026, 11, 1, 0, 0, 0, i)).toISOString() }));
  freshDb(big);
  r = await call(expH, { as: 'owner' });
  ok('6.23 export: 1205 confirmados → 1205 filas + encabezado', r.raw.split('\r\n').length === 1206);
  freshDb([]);
  r = await call(expH, { as: 'owner' });
  ok('6.24 export vacío: solo encabezado, count 0', r.statusCode === 200 && r.raw.split('\r\n').length === 1 && audits()[0].after_data.count === 0);

  ok('6.24b export: orden created_at y desempate por id (paginación estable)',
    /\.order\('created_at', \{ ascending: true \}\)\s*\.order\('id'/.test(read('server/admin-handlers/subscribers-export.js')));
  {
    const same = '2026-12-01T00:00:00.000Z', ties = [];
    for (let i = 1; i <= 5; i++) ties.push(sub(i, { created_at: same }));
    freshDb(ties.slice().reverse());
    r = await call(expH, { as: 'owner' });
    ok('6.24c export con created_at idéntico: las 5 filas salen una sola vez', r.raw.split('\r\n').length === 6);
  }

  /* ---------- baja y borrado ---------- */
  freshDb([sub(1, { phone: '+593991234567', consent_whatsapp_at: '2026-12-01T10:00:00Z' }), sub(2), sub(3, { tenant_id: 'otro-tenant' })]);
  r = await call(updH, { as: 'owner', method: 'POST', body: { id: ID(1), action: 'unsubscribe' } });
  let row = rowsOf().filter(function (x) { return x.id === ID(1); })[0];
  ok('6.25 baja: igual que la pública (estado, fecha, datos y hash borrados, consentimientos conservados)',
    r.statusCode === 200 && row.status === 'unsubscribed' && row.unsubscribed_at && row.email === 'p1@example.com'
    && row.name === null && row.phone === null && row.country === null && row.interests === null && row.ip_hash === null && row.source_page === null
    && row.consent_email_at && row.consent_whatsapp_at && row.consent_adult_at);
  ok('6.26 baja: auditoría subscriber.unsubscribe solo con id y estado',
    audits().length === 1 && audits()[0].action === 'subscriber.unsubscribe' && audits()[0].entity_id === ID(1)
    && !/p[0-9]@example|Persona|\+593/.test(JSON.stringify(audits()[0])));
  r = await call(updH, { as: 'owner', method: 'POST', body: { id: ID(1), action: 'unsubscribe' } });
  ok('6.27 baja repetida: idempotente, sin segunda auditoría', r.statusCode === 200 && audits().length === 1);
  r = await call(updH, { as: 'owner', method: 'POST', body: { id: ID(2), action: 'delete' } });
  ok('6.28 borrar: elimina la fila', r.statusCode === 200 && !rowsOf().some(function (x) { return x.id === ID(2); }) && rowsOf().length === 2);
  ok('6.29 borrar: auditoría subscriber.delete sin datos personales',
    audits().length === 2 && audits()[1].action === 'subscriber.delete' && audits()[1].entity_id === ID(2) && !/p[0-9]@example|Persona/.test(JSON.stringify(audits()[1])));
  r = await call(updH, { as: 'owner', method: 'POST', body: { id: ID(3), action: 'delete' } });
  ok('6.30 otro tenant → 404 y la fila sigue', r.statusCode === 404 && rowsOf().some(function (x) { return x.id === ID(3); }));
  ok('6.31 id/acción/campos inválidos → 400',
    (await call(updH, { as: 'owner', method: 'POST', body: { id: 'x', action: 'delete' } })).statusCode === 400
    && (await call(updH, { as: 'owner', method: 'POST', body: { id: ID(1), action: 'otra' } })).statusCode === 400
    && (await call(updH, { as: 'owner', method: 'POST', body: { id: ID(1), action: 'delete', extra: 1 } })).statusCode === 400);
  ok('6.32 id inexistente → 404', (await call(updH, { as: 'owner', method: 'POST', body: { id: ID(99), action: 'delete' } })).statusCode === 404);

  /* ---------- router y rewrites ---------- */
  const rewrites = {};
  JSON.parse(read('vercel.json')).rewrites.forEach(function (x) { rewrites[x.source] = x.destination; });
  ok('6.33 router y rewrites de las 3 rutas',
    ['subscribers-list', 'subscriber-update', 'subscribers-export'].every(function (a) { return router.ROUTE_NAMES.indexOf(a) !== -1; })
    && rewrites['/api/admin-subscribers'] === '/api/admin-router?action=subscribers-list'
    && rewrites['/api/admin-subscriber-update'] === '/api/admin-router?action=subscriber-update'
    && rewrites['/api/admin-subscribers-export'] === '/api/admin-router?action=subscribers-export');
  ok('6.34 sin archivos nuevos en api/ (límite de funciones de Vercel)',
    fs.readdirSync(path.join(BASE, 'api')).filter(function (f) { return /subscri/i.test(f); }).length === 0);
  ok('6.35 los handlers usan requireWriter (solo owner)', ['subscribers-list', 'subscriber-update', 'subscribers-export'].every(function (n) {
    return /requireWriter\(req, res\)/.test(read('server/admin-handlers/' + n + '.js'));
  }));

  /* ---------- interfaz ---------- */
  const html = read('admin.html');
  ok('6.36 admin.html: admin-subscribers.js?v=su1 antes de admin.js?v=app1',
    html.indexOf('assets/js/admin-subscribers.js?v=su1') !== -1
    && html.indexOf('assets/js/admin-subscribers.js?v=su1') < html.indexOf('assets/js/admin.js?v=app1') && !/admin\.js\?v=dep31/.test(html));
  const adm = read('assets/js/admin.js');
  ok('6.37 admin.js: gancho mínimo dentro de Visitas (solo owner)',
    /role==='owner'\)\{\s*panels\.push\(\{id:'visits'[^\n]*GHAAdminSubscribers\.wrap\(panelVisits\(role\)/.test(adm));
  const src = read('assets/js/admin-subscribers.js');
  ok('6.38 UI: textos y botones exigidos',
    /Inscritos/.test(src) && /Confirmados/.test(src) && /Pendientes/.test(src) && /De baja/.test(src) && /Descargar Excel \(CSV\)/.test(src)
    && src.indexOf('Incluye el enlace de baja de cada persona en cada promoción; si alguien te pide la baja por otro medio, márcala aquí.') !== -1
    && /Dar de baja/.test(src) && /Borrar/.test(src) && /window\.confirm\(/.test(src));
  ok('6.39 UI: llama a las 3 rutas y descarga con credenciales', /\/api\/admin-subscribers'/.test(src) && /\/api\/admin-subscriber-update/.test(src)
    && /\/api\/admin-subscribers-export/.test(src) && /credentials:'same-origin'/.test(src));
  ok('6.40 archivos bajo 500 líneas', ['assets/js/admin-subscribers.js', 'server/admin-handlers/subscribers-list.js',
    'server/admin-handlers/subscriber-update.js', 'server/admin-handlers/subscribers-export.js', 'tests/signup-admin-tests.js']
    .every(function (f) { return read(f).split('\n').length < 500; }));

  const ctx = { window: {}, document: undefined };
  vm.runInNewContext(src, ctx);
  const UI = ctx.window.GHAAdminSubscribers;
  const evil = '<img src=x onerror=alert(1)>';
  const th = UI.tableHtml([sub(1, { name: evil, email: '"><script>alert(2)</script>@x.com', phone: evil, country: evil, interests: [evil, 'diving'], id: '"><b>' })], { ES: true });
  ok('6.41 XSS: nombre, correo, teléfono, país, interés e id salen escapados',
    th.indexOf('<img') === -1 && th.indexOf('<script') === -1 && th.indexOf('<b>') === -1
    && th.indexOf('&lt;img src=x onerror=alert(1)&gt;') !== -1 && th.indexOf('&lt;script&gt;') !== -1 && th.indexOf('data-id="&quot;&gt;&lt;b&gt;"') !== -1);
  const tu = UI.tableHtml([sub(1, { status: 'unsubscribed' }), sub(2)], { ES: true, sortKey: 'name', sortDir: 'asc' });
  ok('6.42 tabla: 8 columnas ordenables, Dar de baja solo si no está de baja, Borrar siempre, contenedor con scroll propio',
    (tu.match(/data-sk="/g) || []).length === 8 && (tu.match(/data-act="unsubscribe"/g) || []).length === 1
    && (tu.match(/data-act="delete"/g) || []).length === 2 && /sub-scroll/.test(tu) && /Persona 1[\s\S]*Persona 2/.test(tu));
  ok('6.43 tabla vacía: mensaje, sin tabla', /dash-empty/.test(UI.tableHtml([], { ES: true })) && UI.tableHtml([], { ES: true }).indexOf('<table') === -1);

  ok('6.44 layout: el scroll de la tabla no empuja el ancho de admin-main (width:0 + min-width:100%) y la raíz tiene min-width:0',
    /\.sub-scroll\{width:0;min-width:100%/.test(src) && /\.sub-root\{min-width:0;max-width:100%\}/.test(src) && /bk-screen sub-root/.test(src));
  const byDate = UI.tableHtml([sub(1, { created_at: '2026-12-01T10:09:00Z', confirmed_at: '2026-12-01T10:10:00Z', name: 'Antes' }), sub(2, { created_at: '2026-12-01T10:01:00Z', confirmed_at: '2026-12-01T10:30:00Z', name: 'Despues' })], { ES: true, sortKey: 'created_at', sortDir: 'desc' });
  ok('6.45 orden por Fecha usa confirmed_at (lo que se ve)', byDate.indexOf('Despues') < byDate.indexOf('Antes'));

  console.log('\n' + pass + ' PASS / ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(function (e) { console.error(e); process.exit(1); });

'use strict';
/* Pruebas — Panel admin "tipo app" en el celular (assets/js/admin-mobile.js) */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const BASE = path.resolve(__dirname, '..');
function read(rel) { return fs.readFileSync(path.join(BASE, rel), 'utf8'); }
let pass = 0, fail = 0;
function ok(name, cond) { if (cond) { pass++; console.log('PASS  ' + name); } else { fail++; console.log('FAIL  ' + name); } }

const src = read('assets/js/admin-mobile.js');
const ctx = { window: {} }; ctx.window.window = ctx.window;
vm.runInNewContext(src, ctx);
const A = ctx.window.GHAAdminApp;
ok('1 módulo expuesto', A && typeof A.tabsFor === 'function');

const own = A.tabsFor('owner', true).map(function (t) { return t.id; }).join();
const stf = A.tabsFor('staff', true).map(function (t) { return t.id; }).join();
ok('2 owner/admin: Inicio · Reservas · Calendario · Mensajes · Más', own === 'home,bookings,calendar,messages,more' && A.tabsFor('admin', true).length === 5);
ok('3 staff: solo sus 4 pantallas (sin Inicio con dinero ni Más)', stf === 'schedule,calendar,sales,passengers');
const panels = ['dashboard', 'bookings', 'messages', 'reviews', 'calendar', 'sales', 'finance', 'content', 'settings', 'visits'].map(function (id) { return { id: id, label: id }; });
ok('4 "Más" lleva lo que no está abajo, en orden', A.moreItems(panels, A.tabsFor('owner', true)).map(function (p) { return p.id; }).join() === 'dashboard,reviews,sales,finance,content,settings,visits');

function st(b) { return A.statusOf(b, true).text; }
ok('5 estados en español claro', st({ booking_status: 'confirmed', payment_status: 'paid' }) === 'Pagada'
  && st({ booking_status: 'confirmed', payment_status: 'deposit_paid' }) === 'Falta saldo'
  && st({ booking_status: 'cancelled', payment_status: 'paid' }) === 'Cancelada'
  && st({ payment_status: 'pending' }) === 'Pago pendiente' && st({ payment_status: 'failed' }) === 'Pago fallido'
  && st({ request_type: 'quote' }) === 'Cotización' && st({ payment_status: 'refunded' }) === 'Reembolsada');
ok('6 estados en inglés si el panel está en inglés', A.statusOf({ payment_status: 'paid' }, false).text === 'Paid');

const evil = '<img src=x onerror=alert(1)>';
const card = A.bookingCardHtml({ customer_name: evil, tour_name: evil, booking_code: evil, guests: 2, amount_cents: 298000, booking_date: '2027-01-15', payment_status: 'deposit_paid' }, true);
ok('7 tarjeta: todo escapado (XSS)', card.indexOf('<img') === -1 && card.indexOf('&lt;img') !== -1);
ok('8 tarjeta: monto, pax y estado', /\$2,980/.test(card) && /2 pax/.test(card) && /Falta saldo/.test(card));
const dh = A.detailHeadHtml({ customer_name: evil, customer_phone: '+593 99-123', customer_email: '"x@y.com', booking_code: 'HA-1', payment_status: 'deposit_paid', balance_cents: 208600 }, true);
ok('9 detalle: WhatsApp solo con dígitos, correo escapado, saldo', dh.indexOf('https://wa.me/59399123"') !== -1 && dh.indexOf('mailto:&quot;x@y.com') !== -1 && dh.indexOf('Falta saldo: $2,086') !== -1 && dh.indexOf('<img') === -1);
const dh2 = A.detailHeadHtml({ customer_name: 'A' }, true);
ok('10 detalle sin teléfono ni correo: sin botones rotos', dh2.indexOf('wa.me') === -1 && dh2.indexOf('mailto') === -1);
const home = A.homeHtml({ name: evil, todayCount: 3, todayPax: 9, monthCount: 5, unread: 2, dueCents: 482000, soldCents: 1230000, upcoming: [{ customer_name: evil, guests: 2, tour_name: 'León', booking_date: '2026-12-11' }] }, true);
ok('11 inicio: números y escapado', /salidas hoy · 9 pasajeros/.test(home) && /\$4,820/.test(home) && /\$12,300/.test(home) && home.indexOf('<img') === -1);
ok('12 inicio: mensajes sin leer en rojo solo si hay', /app-tile alert/.test(home) && !/app-tile alert/.test(A.homeHtml({ unread: 0 }, true)));
ok('13 inicio cargando: puntos suspensivos, sin "undefined"', A.homeHtml({}, true).indexOf('undefined') === -1);
ok('14 barra: insignia de mensajes y pestaña activa', /id="msgTabBadge"/.test(A.tabBarHtml(A.tabsFor('owner', true), 'home')) && /app-tab on" data-tab="home"/.test(A.tabBarHtml(A.tabsFor('owner', true), 'home')));
ok('15 filtros rápidos usan estados reales del sistema', A.chipDefs(true).map(function (c) { return c[2] + '/' + c[3]; }).join() === '/,deposit_paid/,pending/,paid/,/cancelled');

const css = read('assets/css/admin-mobile.css');
const outside = css.slice(0, css.indexOf('@media(max-width:760px)'));
ok('16 CSS: fuera del celular solo OCULTA las piezas nuevas (computadora igual)', /\.app-tabs,\.app-only,\.app-cards,\.app-chips\{display:none;\}/.test(outside) && outside.replace(/\/\*[\s\S]*?\*\//g, '').trim().split('{').length === 2);
const html = read('admin.html');
ok('17 admin.html carga el CSS y el módulo antes de admin.js', /admin-mobile\.css\?v=app2/.test(html) && html.indexOf('admin-mobile.js?v=app1') < html.indexOf('admin.js?v=app1') && html.indexOf('admin-mobile.js') > 0);
const adm = read('assets/js/admin.js');
ok('18 admin.js: menú de abajo, Inicio y Más', /APP\.tabBarHtml\(TABS/.test(adm) && /VIRTUAL\.home=/.test(adm) && /VIRTUAL\.more=/.test(adm) && /open\(TABS\[0\]\.id\)/.test(adm));
ok('19 admin.js: Inicio y Más solo para owner/admin', /if\(user\.role!=='staff'\)\{\s*VIRTUAL\.home/.test(adm));
ok('20 admin.js: tarjetas, filtros y cabecera del detalle', /APPX\.bookingCard\(b,ES,openDetail\)/.test(adm) && /APPX\.chipsEl\(/.test(adm) && /GHAAdminApp\.detailHeadHtml\(b,ES\)/.test(adm));
ok('21 el detalle no repite el botón Eliminar (ya existe al final, solo owner)', adm.indexOf('app-del') === -1);
ok('22 al cerrar sesión se quita el menú de abajo', /function showLogin\(\)\{\s*\{ const tb=document\.getElementById\('appTabs'\)/.test(adm));
ok('23 insignia de mensajes también en el menú de abajo', /getElementById\('msgTabBadge'\)/.test(adm));
ok('24 archivos nuevos < 500 líneas', src.split('\n').length < 500 && css.split('\n').length < 500);
ok('25 iPhone: barra de arriba y X del detalle bajan bajo la hora (safe-area-inset-top)',
  /\.admin-top\{padding-top:calc\(8px \+ env\(safe-area-inset-top\)\)/.test(css) && /\.bk-modal-x\{top:calc\(10px \+ env\(safe-area-inset-top\)\)/.test(css)
  && /viewport-fit=cover/.test(html));

console.log('\n' + pass + ' PASS / ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);

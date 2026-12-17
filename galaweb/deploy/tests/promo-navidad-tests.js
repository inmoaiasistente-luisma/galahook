'use strict';

/* =========================================================
   Pruebas — Promo de Navidad 2026 (pedido del owner,
   2026-12-11; antes Black Friday). Anuncia XMAS20 / XMAS10; se apaga
   sola el miércoles 6 ene 2027 23:59:59 hora de Galápagos y lo comprado sirve para
   viajar hasta el 31 dic 2027. Sin red, sin DB.
   ========================================================= */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const BASE = path.resolve(__dirname, '..');

let pass = 0, fail = 0;
function ok(name, cond) { if (cond) { pass++; console.log('PASS  ' + name); } else { fail++; console.log('FAIL  ' + name); } }
function read(rel) { return fs.readFileSync(path.join(BASE, rel), 'utf8').replace(/\r\n/g, '\n'); }

const box = { window: {} };
vm.runInNewContext(read('assets/js/content.js'), box);
const C = box.window.GHA_DEFAULT, P = C.promo;
const promoBox = { window: {}, document: {}, navigator: {}, setTimeout: setTimeout, clearInterval: clearInterval, setInterval: setInterval };
vm.runInNewContext(read('assets/js/promo-bf.js'), promoBox);
const G = promoBox.window.GHAPromo;
const catalog = require(BASE + '/server/lib/tour-catalog');

const BEFORE = Date.parse('2026-12-12T15:00:00Z');
const LAST_SEC = Date.parse('2027-01-07T05:59:58Z');
const AFTER = Date.parse('2027-01-07T06:00:00Z');   // jueves 7 ene 00:00 en Galápagos

/* ---------------- fechas ---------------- */
ok('1 la promo termina el miércoles 6 ene 2027 23:59:59 hora de Galápagos (UTC-6)', P.endsAt === '2027-01-07T05:59:59Z' && P.id === 'xmas2026' && P.theme === 'xmas');
ok('2 vigente desde ya y hasta el último segundo del 6 ene', G.active(P, BEFORE) === true && G.active(P, LAST_SEC) === true);
ok('3 desde el jueves 7 ene 00:00 (Galápagos) se apaga sola', G.active(P, AFTER) === false && G.codeFor(P, 'p4', AFTER) === null);

/* ---------------- códigos ---------------- */
/* 2026-12-17: Island Escape (p3) y Punta Pitt quedan retirados. Los ids
   nuevos (niveles MEDIA, Island Hopping p10/p10m y el mix de pesca) no tienen
   todavía regla XMAS en Supabase (discount_rules); la barra no los anuncia
   hasta que el owner cree esas reglas en el panel. */
const NO_RULE_YET = ['p4m', 'p7m', 'p8scm', 'p8ism', 'p10', 'p10m', 'mix',
  /* tours de Santa Cruz e Isabela (documento v2): precio final, sin promo */
  'seymour', 'plazas', 't180', 'santafe', 'floreana-land', 'floreana-snorkel', 'kayak', 'bay-tour',
  'sz-highlands', 'sierra-negra', 'tuneles', 'tintoreras'];
const sellable = function (id) { return !catalog.TOURS[id].retired && NO_RULE_YET.indexOf(id) === -1; };
const tourIds = Object.keys(catalog.TOURS).filter(function (id) { return catalog.TOURS[id].type === 'tour' && !catalog.TOURS[id].requiresQuote && sellable(id); });
const pkgIds = Object.keys(catalog.TOURS).filter(function (id) { return catalog.TOURS[id].type === 'package' && sellable(id); });
ok('4 XMAS20 (20 %) para los paquetes LUX y la pesca deportiva con regla (charters y expedición)',
  pkgIds.concat(['expedition', 'half', 'full']).every(function (id) { const c = G.codeFor(P, id, BEFORE); return c && c.code === 'XMAS20' && c.pct === 20; }));
ok('5 XMAS10 (10 %) para todos los tours de día',
  tourIds.filter(function (id) { return id !== 'half' && id !== 'full'; }).every(function (id) { const c = G.codeFor(P, id, BEFORE); return c && c.code === 'XMAS10' && c.pct === 10; }));
ok('6 sin código para el charter privado (por cotización)', G.codeFor(P, 'private', BEFORE) === null);
ok('7 cada experiencia del catálogo tiene a lo sumo un código', Object.keys(catalog.TOURS).every(function (id) {
  return P.codes.filter(function (c) { return c.ids.indexOf(id) !== -1; }).length <= 1;
}));
ok('8 todos los ids de la promo existen en el catálogo', P.codes.every(function (c) { return c.ids.every(function (id) { return !!catalog.getTour(id); }); }));

/* ---------------- textos ---------------- */
const es = G.barHtml(P, 'es', BEFORE), en = G.barHtml(P, 'en', BEFORE);
ok('9 la barra (es) muestra los dos códigos, sus % y qué cubren',
  /XMAS20/.test(es) && /XMAS10/.test(es) && /−20%/.test(es) && /−10%/.test(es) && /paquetes y pesca deportiva/.test(es) && /tours de día/.test(es));
ok('10 la barra (es) dice cuándo termina y que se viaja hasta el 31 dic 2027',
  /Termina en 25d 14h 59m 59s/.test(es) && /compra hasta el mié 6 ene · 11:59 pm/.test(es) && /Viaja hasta el 31 dic 2027/.test(es));
ok('11 la barra (en) en inglés', /Ends in 25d 14h 59m 59s/.test(en) && /Travel through Dec 31, 2027/.test(en) && /packages &amp; sport fishing/.test(en));
ok('12 cuenta regresiva: días/horas/minutos y vacía al terminar',
  G.timeLeft(P, 'es', Date.parse('2027-01-06T05:59:59Z')) === 'Termina en 1d 0h 0m 00s' &&
  G.timeLeft(P, 'en', Date.parse('2027-01-07T05:29:59Z')) === 'Ends in 30m 00s' && G.timeLeft(P, 'es', AFTER) === '');
ok('13 los códigos se pueden copiar (botón) y la barra se puede cerrar', /class="bf-code" data-code="XMAS20"/.test(es) && /id="bfClose"/.test(es));

/* ---------------- integración en app.js ---------------- */
const app = read('assets/js/app.js');
ok('14 app.js carga la barra solo mientras la promo está vigente', /function loadPromo\(\)/.test(app) && /Date\.parse\(S\.promo\.endsAt\)>Date\.now\(\)/.test(app) && /loadPromo\(\);/.test(app));
ok('15 la barra se repinta al cambiar de idioma', /if\(window\.GHAPromo\) GHAPromo\.render\(S\.promo, L\)/.test(app));
ok('16 el checkout sugiere el código de la experiencia con botón Aplicar',
  /id="bkPromoSuggest"/.test(app) && /GHAPromo\.codeFor\(S\.promo, bkState\.tourId\)/.test(app) && /bf-sg-apply/.test(app) && /viaja hasta el 31 dic 2027/.test(app));

/* ---------------- estilos ---------------- */
const css = read('assets/css/promo-bf.css');
ok('17 alto contraste: fondo negro con texto claro y códigos oscuros sobre crema',
  /\.bf-bar\{[^}]*background:#0b0b0b;color:#f7f3eb/.test(css) && /\.bf-code\{[^}]*color:#0b0b0b;background:#f7f3eb/.test(css));
ok('18 el header fijo baja lo que mide la barra (no se encima)', /html\.bf-on \.site-header\{top:var\(--bf-top,0px\);\}/.test(css) && /html\.bf-on body\{padding-top:var\(--bf-h,0px\);\}/.test(css));

/* ---------------- popup (una vez por sesión) ---------------- */
const pes = G.popHtml(P, 'es', BEFORE), pen = G.popHtml(P, 'en', BEFORE);
ok('19 popup (es): título, los dos cupones con su % y qué cubren, y los códigos para copiar',
  /class="bfp-title"[^>]*>Oferta de Navidad</.test(pes) && /<b>20%<\/b>/.test(pes) && /<b>10%<\/b>/.test(pes) &&
  /Paquetes de varios días y pesca deportiva/.test(pes) && /Tours de día/.test(pes) &&
  /class="bfp-code" data-code="XMAS20"/.test(pes) && /class="bfp-code" data-code="XMAS10"/.test(pes));
ok('20 popup (es): fecha límite, cuenta regresiva de 4 casillas y viaje hasta el 31 dic 2027',
  /Solo hasta el miércoles 6 de enero · 11:59 pm \(hora de Galápagos\)/.test(pes) && (pes.match(/class="bfp-n"/g) || []).length === 4 &&
  /data-u="d">25</.test(pes) && /Compra ahora y viaja hasta el 31 de diciembre de 2027\./.test(pes));
ok('21 popup: botones a paquetes y tours, y "Ahora no"; también en inglés',
  /href="\/packages\.html"/.test(pes) && /href="\/tours\.html"/.test(pes) && /Ahora no/.test(pes) &&
  /See packages/.test(pen) && /Book now and travel through December 31, 2027\./.test(pen) && /Not now/.test(pen));
const src = read('assets/js/promo-bf.js');
ok('22 el popup sale una vez por sesión y espera a que no haya otra ventana encima (intro, contacto, checkout)',
  /POP_KEY = 'gha_promo_pop_seen'/.test(src) && /sessionStorage\.setItem\(POP_KEY/.test(src) &&
  /getElementById\('globeIntro'\)/.test(src) && /querySelector\('\.ghn-back'\)/.test(src) && /querySelector\('#bkDrop\.open'\)/.test(src));
ok('23 el botón BLACK FRIDAY de la barra vuelve a abrir el popup',
  /id="bfOpen"/.test(es) && /getElementById\('bfOpen'\)\.addEventListener\('click', openPop\)/.test(src));
ok('24 el popup de contacto no se encima con el de Black Friday',
  /if\(document\.getElementById\('bfPop'\)\)\{ disarm\(\); timer=setTimeout\(trigger, 8000\); return; \}/.test(app));
ok('25 animado (brillo, pulso, entrada) pero sin animación si el visitante pide movimiento reducido',
  /@keyframes bfShine/.test(css) && /@keyframes bfPulse/.test(css) && /@keyframes bfpShimmer/.test(css) && /@keyframes bfpIn/.test(css) &&
  /@media \(prefers-reduced-motion:reduce\)\{[\s\S]*animation:none !important/.test(css));
ok('26 al vencer se quita todo (barra y popup) sin recargar', /if \(!active\(state\.cfg\)\) \{ stopAll\(\); return; \}/.test(src));

/* ---------------- Navidad: imagen y colores ---------------- */
ok('27 popup con la imagen de la promo (con texto alternativo) y el archivo existe',
  /<img class="bfp-img" src="\/assets\/img\/promo\/navidad-2026\.webp" alt="Navidad y Año Nuevo/.test(pes) && fs.existsSync(path.join(BASE, 'assets/img/promo/navidad-2026.webp')));
ok('28 tema Navidad: azul noche + rojo, y se quita al vencer', /html\.promo-xmas \.bf-bar\{background:linear-gradient\(90deg,#0d1b3d/.test(css)
  && /classList\.toggle\('promo-xmas', cfg\.theme === 'xmas'\)/.test(src) && /classList\.remove\('promo-xmas'\)/.test(src));
ok('29 la sugerencia del checkout usa el nombre de la promo (no "Black Friday" fijo)', /bf-sg-badge">'\+esc\(\(S\.promo\.badge/.test(app) && !/bf-sg-badge">Black Friday/.test(app));
ok('30 caché nueva: promo-bf.js y su CSS en xm1', /promo-bf\.js\?v=xm1/.test(app) && /promo-bf\.css\?v=xm1/.test(src));

console.log('\n' + pass + ' PASS / ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);

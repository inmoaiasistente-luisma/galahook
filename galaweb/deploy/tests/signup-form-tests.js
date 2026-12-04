'use strict';

/* =========================================================
   Pruebas — inscripciones, sección 4: formulario (pie, portada, popup).
   Revisa el código fuente y ejecuta signup.js en un vm con un DOM mínimo.
   Sin red ni base de datos.
   ========================================================= */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const BASE = path.resolve(__dirname, '..');
const read = function (f) { return fs.readFileSync(path.join(BASE, f), 'utf8'); };

let pass = 0, fail = 0;
function ok(name, cond) { if (cond) { pass++; console.log('PASS  ' + name); } else { fail++; console.log('FAIL  ' + name); } }

process.env.TENANT_ID = 'hook-adventure';
process.env.PUBLIC_SITE_URL = 'https://galapagoshookadventure.com';
process.env.QR_SIGNING_SECRET = 'test-secret-signups-0123456789abcdef';
const SRV = require(BASE + '/server/lib/subscribers.js');

const js = read('assets/js/signup.js');
const app = read('assets/js/app.js');
const css = read('assets/css/site.css');

const cbox = {}; cbox.window = cbox;
vm.runInNewContext(read('assets/js/content.js'), cbox);
let SU = null;
for (const k of Object.keys(cbox)) { if (k !== 'window' && cbox[k] && cbox[k].signup && cbox[k].signup.confirmDone) SU = cbox[k].signup; }

/* ---- sandbox: DOM mínimo, sin huecos; storage configurable ---- */
function load(opts) {
  opts = opts || {};
  const timers = [];
  const mem = { l: Object.assign({}, opts.ls), s: Object.assign({}, opts.ss) };
  function mk(o) {
    if (opts.noStorage) return { getItem: function () { throw new Error('x'); }, setItem: function () { throw new Error('x'); }, removeItem: function () { throw new Error('x'); } };
    return { getItem: function (k) { return k in o ? o[k] : null; }, setItem: function (k, v) { o[k] = String(v); }, removeItem: function (k) { delete o[k]; } };
  }
  const sb = {
    GHA: { lang: opts.lang || 'es', content: { signup: SU } },
    document: {
      readyState: 'complete',
      body: { getAttribute: function () { return opts.page || 'index'; } },
      getElementById: function () { return null; }, querySelector: function () { return null; },
      addEventListener: function () {}, removeEventListener: function () {}, documentElement: { style: {} }
    },
    location: { pathname: opts.path || '/index.html' },
    localStorage: mk(mem.l), sessionStorage: mk(mem.s),
    setTimeout: function (fn, ms) { timers.push(ms); return timers.length; }, clearTimeout: function () {},
    addEventListener: function () {}, removeEventListener: function () {}
  };
  sb.window = sb;
  if (opts.noIntl) sb.Intl = undefined;
  vm.runInNewContext(js, sb);
  return { sb: sb, G: sb.GHASignup, timers: timers, mem: mem };
}

/* ---- textos aprobados ---- */
ok('S4 S.signup: C1/C2/C3 y confirmación, textos aprobados (ES/EN)', !!SU
  && SU.c1.es === 'Quiero recibir por correo promociones y novedades de Galápagos Hook Adventure. Puedo darme de baja cuando quiera. Ver la [Política de privacidad].'
  && SU.c1.en === 'I want to receive promotions and news from Galápagos Hook Adventure by email. I can unsubscribe at any time. See the [Privacy Policy].'
  && SU.c2.es === 'Tengo 18 años o más.' && SU.c2.en === 'I am 18 or older.'
  && SU.c3.es === 'También acepto recibir promociones por WhatsApp/SMS en este número, incluso enviadas con sistemas automáticos. No es condición para comprar.'
  && SU.c3.en === 'I also agree to receive promotions by WhatsApp/SMS at this number, including messages sent with automated systems. This is not a condition of purchase.'
  && SU.okMsg.es === 'Revisa tu correo para confirmar' && SU.okMsg.en === 'Check your email to confirm');
ok('S4 las claves de S.signup ya existentes siguen (confirmDone, retry, invalid...)', !!SU && ['confirmTitle', 'unsubTitle', 'loading', 'confirmDone', 'confirmAlready', 'confirmUnsub', 'unsubDone', 'invalid', 'error', 'retry'].every(function (k) { return SU[k]; }));
ok('S4 cada clave de S.signup tiene EN y ES', !!SU && Object.keys(SU).every(function (k) { return SU[k].en && SU[k].es; }));

const G = load({ lang: 'es' }).G;
ok('S4 window.GHASignup expuesto', !!G && typeof G.html === 'function' && typeof G.validate === 'function' && typeof G.payload === 'function' && typeof G.popupSkip === 'function');

/* ---- render ---- */
for (const lng of ['es', 'en']) {
  const g = load({ lang: lng }).G;
  const h = g.html('footer', lng);
  ok('S4 render ' + lng + ': campos nombre, correo, pais, telefono, 6 intereses, trampa, enviar',
    /name="name"/.test(h) && /name="email"/.test(h) && /name="country"/.test(h) && /name="phone"/.test(h)
    && (h.match(/name="interest"/g) || []).length === 6 && /name="company"[^>]*tabindex="-1"/.test(h) && /type="submit"/.test(h));
  ok('S4 render ' + lng + ': C1 con enlace a la politica, C2 y C3 con el texto aprobado',
    h.indexOf('href="security-policy.html"') > 0 && h.indexOf(SU.c2[lng]) > 0 && h.indexOf(SU.c3[lng]) > 0
    && h.indexOf(lng === 'es' ? 'Política de privacidad</a>.' : 'Privacy Policy</a>.') > 0);
  ok('S4 render ' + lng + ': ninguna casilla viene marcada y C3 viene oculta', !/\schecked[\s>=]/.test(h) && /class="su-check su-c3" hidden/.test(h));
}
ok('S4 render: ids unicos por ubicacion (pie, portada, popup)', ['footer', 'home', 'popup'].every(function (s) { return G.html(s, 'es').indexOf('id="su-' + s + '-email"') > 0; }));
ok('S4 render: popup con titulo accesible', G.html('popup', 'es').indexOf('id="suPopTitle"') > 0 && G.html('footer', 'es').indexOf('suPopTitle') === -1);

/* ---- paises ---- */
const cs = G.countries('es'), ce = G.countries('en');
ok('S4 paises: >= 240 codigos ISO unicos de 2 letras', G.CODES.length >= 240 && new Set(G.CODES).size === G.CODES.length && G.CODES.every(function (c) { return /^[A-Z]{2}$/.test(c); }));
ok('S4 paises: Ecuador, Estados Unidos, Reino Unido y Espana en la lista', ['EC', 'US', 'GB', 'ES'].every(function (c) { return G.CODES.indexOf(c) >= 0; }));
ok('S4 paises: nombres con Intl.DisplayNames en el idioma del sitio', cs.filter(function (c) { return c.code === 'EC'; })[0].name === 'Ecuador'
  && cs.filter(function (c) { return c.code === 'US'; })[0].name === 'Estados Unidos' && ce.filter(function (c) { return c.code === 'US'; })[0].name === 'United States');
const fb = load({ lang: 'es', noIntl: true }).G.countries('es');
ok('S4 paises: sin Intl se muestra el codigo', fb.length === G.CODES.length && fb.every(function (c) { return c.name === c.code; }));

/* ---- validacion y consentimientos ---- */
function good(over) { return Object.assign({ name: 'Ana Pérez', email: 'ana@example.com', phone: '', country: 'EC', interests: ['packages'], c1: true, c2: true, c3: false, company: '' }, over || {}); }
ok('S4 validar: formulario completo pasa', G.validate(good()) === null);
ok('S4 validar: sin C1 bloquea el envio', (G.validate(good({ c1: false })) || {}).key === 'errConsent');
ok('S4 validar: sin C2 bloquea el envio', (G.validate(good({ c2: false })) || {}).key === 'errConsent');
ok('S4 validar: C3 marcada NO sustituye a C1/C2', (G.validate(good({ c1: false, c2: false, c3: true, phone: '+593987654321' })) || {}).key === 'errConsent');
ok('S4 validar: nombre, correo, pais e intereses obligatorios',
  (G.validate(good({ name: '  ' })) || {}).key === 'errName' && (G.validate(good({ email: 'no-es-correo' })) || {}).key === 'errEmail'
  && (G.validate(good({ country: '' })) || {}).key === 'errCountry' && (G.validate(good({ interests: [] })) || {}).key === 'errInterests');
ok('S4 validar: telefono opcional pero, si hay, 7-18 digitos', G.validate(good({ phone: '' })) === null && G.validate(good({ phone: '+593 98 765 4321' })) === null
  && (G.validate(good({ phone: '123' })) || {}).key === 'errPhone' && (G.validate(good({ phone: '1'.repeat(19) })) || {}).key === 'errPhone');
ok('S4 todos los errores tienen texto ES/EN en S.signup', ['errName', 'errEmail', 'errCountry', 'errInterests', 'errPhone', 'errConsent', 'errRate', 'errGeneric'].every(function (k) { return SU[k] && SU[k].es && SU[k].en; }));

/* ---- C3 solo con telefono ---- */
ok('S4 payload: C3 marcada sin telefono -> consent_whatsapp false', G.payload(good({ c3: true, phone: '' }), 'footer', 'es', '/').consent_whatsapp === false);
ok('S4 payload: C3 marcada con telefono valido -> true', G.payload(good({ c3: true, phone: '+593987654321' }), 'footer', 'es', '/').consent_whatsapp === true);
ok('S4 payload: telefono sin marcar C3 -> false', G.payload(good({ c3: false, phone: '+593987654321' }), 'footer', 'es', '/').consent_whatsapp === false);
ok('S4 fuente: C3 se oculta y se desmarca cuando el telefono queda vacio', /row\.hidden\s*=\s*!has/.test(js) && /c3\.checked\s*=\s*false/.test(js) && /addEventListener\("input"/.test(js));

/* ---- forma exacta del cuerpo (validada con las reglas reales del servidor) ---- */
const body = G.payload(good({ name: ' Ana ', email: ' ana@example.com ', phone: '+593 987 654 321', c3: true, interests: ['diving', 'packages'] }), 'popup', 'en', '/tours.html');
ok('S4 payload: claves exactas aceptadas por /api/subscribe', Object.keys(body).sort().join() === ['company', 'consent_adult', 'consent_email', 'consent_whatsapp', 'country', 'email', 'interests', 'lang', 'name', 'phone', 'source', 'source_page'].sort().join());
ok('S4 payload: valores (recortados, source, lang, pagina, honeypot vacio)', body.name === 'Ana' && body.email === 'ana@example.com' && body.source === 'popup' && body.lang === 'en'
  && body.source_page === '/tours.html' && body.company === '' && body.consent_email === true && body.consent_adult === true && Array.isArray(body.interests));
const sv = SRV.validateSignup(body);
ok('S4 payload: lo acepta validateSignup del servidor (con WhatsApp)', sv.ok === true && sv.value.consent_whatsapp === true && sv.value.interests.length === 2);
ok('S4 payload: ninguna ubicacion publica usa un source que el servidor rechace', ['footer', 'home', 'popup'].every(function (s) { return SRV.validateSignup(G.payload(good(), s, 'es', '/')).ok === true; }));
ok('S4 payload: honeypot relleno lo trata el servidor como SPAM', SRV.validateSignup(Object.assign({}, body, { company: 'x' })).code === 'SPAM');

/* ---- envio ---- */
ok('S4 fuente: envia con POST a /api/subscribe solo tras validate', /validate\(v\)/.test(js) && /if \(bad\)[\s\S]*?return;[\s\S]*?fetch\("\/api\/subscribe"/.test(js) && /method: "POST"/.test(js));
ok('S4 fuente: exito marca gha_signup_done y muestra "Revisa tu correo para confirmar"', /sent\[src\] = true; markDone\(\)/.test(js) && /localStorage\.setItem\(K_DONE/.test(js) && /T\("okMsg"\)/.test(js));
ok('S4 fuente: 429 -> mensaje de demasiados intentos', /429 \? "errRate"/.test(js));

/* ---- popup: reglas ---- */
const NOW = 1800000000000;
function env(o) {
  o = o || {};
  const l = o.ls || {}, s = o.ss || {};
  return { path: o.path || '/index.html', page: o.page || 'index', ls: function (k) { return k in l ? l[k] : null; }, ss: function (k) { return k in s ? s[k] : null; },
    bfOpen: !!o.bfOpen, nudgeOpen: !!o.nudgeOpen, now: NOW };
}
ok('S4 popup: visitante nuevo en pagina publica -> puede salir', G.popupSkip(env()) === '');
const BLOCKED = ['/admin.html', '/admin', '/passengers.html', '/checkin.html', '/lock.html', '/tarjeta', '/tarjeta.html', '/saldo', '/inscripcion', '/baja'];
ok('S4 popup: nunca en admin, passengers, checkin, lock, tarjeta, saldo, inscripcion, baja', BLOCKED.every(function (p) { return G.popupSkip(env({ path: p })) === 'blocked-page' && G.isBlockedPath(p, ''); }));
ok('S4 popup: tampoco por data-page', ['admin', 'passengers', 'checkin', 'lock', 'tarjeta', 'saldo', 'inscripcion', 'baja'].every(function (p) { return G.popupSkip(env({ path: '/x', page: p })) === 'blocked-page'; }));
ok('S4 popup: paginas publicas no bloqueadas', ['/', '/index.html', '/tours.html', '/packages.html', '/sport-fishing.html', '/contact.html', '/about.html', '/terms.html'].every(function (p) { return !G.isBlockedPath(p, ''); }));
ok('S4 popup: ya inscrito -> nunca', G.popupSkip(env({ ls: { gha_signup_done: '1' } })) === 'signed-up');
ok('S4 popup: cerrado hace 29 dias -> no; hace 31 dias -> si',
  G.popupSkip(env({ ls: { gha_signup_dismissed: String(NOW - 29 * 86400000) } })) === 'dismissed' && G.popupSkip(env({ ls: { gha_signup_dismissed: String(NOW - 31 * 86400000) } })) === '');
ok('S4 popup: ya salio en esta visita -> no repite', G.popupSkip(env({ ss: { gha_signup_pop: '1' } })) === 'already-this-visit');
ok('S4 popup: misma visita que Black Friday (visto o abierto) -> no', G.popupSkip(env({ ss: { gha_promo_pop_seen: 'bf2026' } })) === 'black-friday-seen' && G.popupSkip(env({ bfOpen: true })) === 'black-friday-open');
ok('S4 popup: misma visita que el aviso recurrente (abierto o < 2 h) -> no',
  G.popupSkip(env({ nudgeOpen: true })) === 'nudge-open' && G.popupSkip(env({ ls: { gha_nudge: String(NOW - 3600000) } })) === 'nudge-recent'
  && G.popupSkip(env({ ls: { gha_nudge: String(NOW - 3 * 3600000) } })) === '');
ok('S4 popup: 30 s o 50 % de scroll', /POP_DELAY_MS = 30000/.test(js) && /POP_SCROLL = 0\.5/.test(js));

/* ---- popup: arranque en el vm ---- */
ok('S4 vm: pagina publica con storage -> se arma el temporizador de 30 s', load({ path: '/tours.html' }).timers.indexOf(30000) >= 0);
ok('S4 vm: sin almacenamiento (lanza) -> sin popup y sin romper', (function () { try { return load({ noStorage: true }).timers.length === 0; } catch (e) { return false; } })());
ok('S4 vm: pagina bloqueada (/saldo) -> ni popup ni nada', load({ path: '/saldo', page: 'saldo' }).timers.length === 0);
ok('S4 vm: ya inscrito -> no se arma', load({ ls: { gha_signup_done: '1' } }).timers.length === 0);
ok('S4 vm: cerrado hace 5 dias -> no se arma', load({ ls: { gha_signup_dismissed: String(Date.now() - 5 * 86400000) } }).timers.length === 0);
ok('S4 vm: Black Friday ya visto en la sesion -> no se arma', load({ ss: { gha_promo_pop_seen: 'bf2026' } }).timers.length === 0);
ok('S4 vm: aviso recurrente reciente -> no se arma', load({ ls: { gha_nudge: String(Date.now() - 60000) } }).timers.length === 0);
ok('S4 fuente: todo acceso a storage va en try/catch', (function () {
  const lines = js.split(/\r?\n/);
  return lines.every(function (ln, i) {
    if (!/(localStorage|sessionStorage|window\[kind\])\.(getItem|setItem|removeItem)/.test(ln)) return true;
    return /try\s*\{/.test(ln) || /try\s*\{/.test(lines.slice(Math.max(0, i - 4), i).join('\n'));
  });
})());
ok('S4 popup: al llegar al éxito se quita el enlace "Ahora no" (queda solo Cerrar)',
  /src === "popup" && later && later\.parentNode\) later\.parentNode\.removeChild\(later\)/.test(js) && /su-later/.test(js) && js.indexOf('removeChild(later)') > js.indexOf('okHtml(src === "popup")'));
ok('S4 popup: al mostrarse marca sessionStorage gha_signup_pop y cerrar guarda gha_signup_dismissed',
  /sessionStorage\.setItem\(K_SESSION, "1"\)/.test(js) && /localStorage\.setItem\(K_DISMISS, String\(Date\.now\(\)\)\)/.test(js) && /K_SESSION = "gha_signup_pop"/.test(js) && /K_DISMISS = "gha_signup_dismissed"/.test(js));
ok('S4 popup: Escape, fondo, cerrar y "Ahora no" lo cierran; accesible (role=dialog, aria-modal)', /e\.key === "Escape"/.test(js) && /t === overlay/.test(js) && /data-su-close/.test(js) && /role", "dialog"/.test(js) && /aria-modal/.test(js));

/* ---- app.js: pie y aviso recurrente ---- */
ok('S4 app.js: el pie trae el hueco #signupFooter', /id="signupFooter"/.test(app));
ok('S4 app.js: el aviso recurrente no sale si salio el popup de inscripcion (al inicio y al disparar)', (app.match(/gha_signup_pop/g) || []).length === 2);
ok('S4 app.js: NOCHECKOUT_PAGES sigue con 3 usos', (app.match(/NOCHECKOUT_PAGES\.indexOf/g) || []).length === 3);

/* ---- paginas y cache-busters ---- */
const pages = fs.readdirSync(BASE).filter(function (f) { return /\.html$/.test(f); });
const withApp = pages.filter(function (f) { return /assets\/js\/app\.js/.test(read(f)); });
const EXCL = ['saldo.html', 'inscripcion.html', 'baja.html'];
ok('S4 signup.js?v=su1 en toda pagina publica que carga app.js (menos saldo/inscripcion/baja), despues de app.js',
  withApp.filter(function (f) { return EXCL.indexOf(f) < 0; }).every(function (f) { const h = read(f); return /<script src="assets\/js\/signup\.js\?v=su1"><\/script>/.test(h) && h.indexOf('signup.js') > h.indexOf('app.js'); }));
ok('S4 saldo, inscripcion y baja NO cargan signup.js', EXCL.every(function (f) { return !/signup\.js/.test(read(f)); }));
ok('S4 solo las paginas que cargan app.js cargan signup.js (no admin, passengers, checkin, lock, tarjeta)', pages.filter(function (f) { return /signup\.js\?/.test(read(f)); }).every(function (f) { return withApp.indexOf(f) >= 0; }));
ok('S4 app.js y content.js siguen en hp14 en toda pagina', withApp.every(function (f) { const h = read(f); return /app\.js\?v=hp14/.test(h) && /content\.js\?v=hp14/.test(h); }));
const idx = read('index.html');
ok('S4 index.html: seccion #signupHome antes del pie', idx.indexOf('id="signupHome"') > 0 && idx.indexOf('id="signupHome"') < idx.indexOf('id="site-footer"'));

/* ---- estilos ---- */
const flat = css.replace(/\r?\n/g, '');
ok('S4 site.css: tarjeta clara con texto oscuro, foco visible, selects opacos',
  /\.su-card\{[^}]*background:var\(--paper\)[^}]*color:var\(--ink\)/.test(css) && /\.su-f select:focus/.test(css) && /outline:3px solid var\(--sea\)/.test(css)
  && /\.su-f input,\.su-f select\{[^}]*background-color:#fff/.test(css));
ok('S4 site.css: una columna y sin desborde en movil; campos a 16 px; objetivos tactiles >= 44 px',
  /@media \(max-width:600px\)\{\s*\.su-grid\{grid-template-columns:minmax\(0,1fr\)/.test(flat) && /\.su-f input,\.su-f select\{[^}]*font-size:16px/.test(css)
  && /\.su-chip\{[^}]*min-height:44px/.test(css) && /\.su-x\{[^}]*width:44px;height:44px/.test(css));

/* ---- formato ---- */
ok('S4 archivos nuevos: CRLF y < 500 lineas', /\r\n/.test(js) && js.split('\n').length < 500 && /\r\n/.test(read('tests/signup-form-tests.js')));

console.log('\n' + pass + ' PASS / ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);

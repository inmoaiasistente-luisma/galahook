'use strict';

/* =========================================================
   Pruebas — inscripciones, sección 3: páginas /inscripcion y /baja.
   Revisa el código fuente y ejecuta signup-pages.js en un vm con un
   DOM mínimo y un fetch falso. Sin red.
   ========================================================= */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const BASE = path.resolve(__dirname, '..');
const read = function (f) { return fs.readFileSync(path.join(BASE, f), 'utf8'); };

let pass = 0, fail = 0;
function ok(name, cond) { if (cond) { pass++; console.log('PASS  ' + name); } else { fail++; console.log('FAIL  ' + name); } }

const js = read('assets/js/signup-pages.js');
const app = read('assets/js/app.js');
const box = {}; box.window = box;
vm.runInNewContext(read('assets/js/content.js'), box);
function findSignup() {
  for (const k of Object.keys(box)) { if (k !== 'window' && box[k] && box[k].signup && box[k].signup.confirmDone) return box[k].signup; }
  return null;
}
const SU = findSignup();

/* ---- páginas y rewrites ---- */
for (const p of ['inscripcion', 'baja']) {
  const h = read(p + '.html');
  ok('S3 ' + p + '.html: noindex, hero compacto, un solo h1, data-page',
    /noindex, nofollow/.test(h) && /pagehero-compact/.test(h) && (h.match(/<h1/g) || []).length === 1 && h.indexOf('data-page="' + p + '"') > 0);
  ok('S3 ' + p + '.html: carga signup-pages.js hp14 y sin Stripe', /signup-pages\.js\?v=hp14/.test(h) && !/stripe|payments\.js/i.test(h) && /id="signupRoot"/.test(h));
}
const vj = JSON.parse(read('vercel.json'));
function rw(s) { const x = vj.rewrites.filter(function (e) { return e.source === s; })[0]; return x && x.destination; }
ok('S3 vercel.json: rewrites /inscripcion y /baja', rw('/inscripcion') === '/inscripcion.html' && rw('/baja') === '/baja.html');
ok('S3 vercel.json: línea /api/admin-login con su formato original', /\{ "source": "\/api\/admin-login", "destination"/.test(read('vercel.json')));

/* ---- cache-busters ---- */
const pages = fs.readdirSync(BASE).filter(function (f) { return /\.html$/.test(f); });
ok('S3 ninguna página pide content.js/app.js en hp13', pages.every(function (f) { return !/(content|app)\.js\?v=hp13/.test(read(f)); }));
ok('S3 las páginas que cargan app.js usan app.js y content.js en hp14',
  pages.filter(function (f) { return /app\.js\?v=/.test(read(f)); }).every(function (f) { const h = read(f); return /app\.js\?v=hp14/.test(h) && /content\.js\?v=hp14/.test(h); }));

/* ---- app.js: exclusiones ---- */
ok('S3 app.js: inscripcion y baja sin botón Reservar, sin checkout ni promo',
  /NOCHECKOUT_PAGES\s*=\s*\[[^\]]*'inscripcion'[^\]]*'baja'/.test(app) && (app.match(/NOCHECKOUT_PAGES\.indexOf/g) || []).length === 3);
ok('S3 app.js: BLOCK del recordatorio de visita incluye /inscripcion y /baja', /BLOCK=\[[^\]]*'\/inscripcion'[^\]]*'\/baja'/.test(app));

/* ---- textos ES/EN ---- */
ok('S3 S.signup con textos aprobados', !!SU && SU.confirmDone.es === '¡Listo! Tu inscripción está confirmada.' && SU.confirmDone.en === 'Done! Your sign-up is confirmed.' &&
  SU.confirmAlready.es === 'Tu inscripción ya estaba confirmada.' && SU.confirmAlready.en === 'Your sign-up was already confirmed.' &&
  SU.unsubDone.es === 'Listo, ya no recibirás nuestras promociones.' && SU.unsubDone.en === 'Done, you will no longer receive our promotions.' &&
  SU.invalid.es === 'Este enlace no es válido.' && SU.invalid.en === 'This link is not valid.' &&
  SU.confirmUnsub.es === 'Este correo se dio de baja. Si quieres volver a recibir promociones, inscríbete de nuevo en nuestro sitio.');
ok('S3 cada clave de S.signup tiene EN y ES', !!SU && Object.keys(SU).every(function (k) { return SU[k].en && SU[k].es; }));

/* ---- fuente de signup-pages.js ---- */
ok('S3 token solo de location.hash, sin storage/cookies/query/consola/replaceState',
  /location\.hash/.test(js) && !/location\.search|URLSearchParams|document\.cookie|localStorage|sessionStorage|console\.|history\.replaceState/.test(js));

/* ---- humo en vm ---- */
/* El POST solo ocurre al hacer clic en el botón (#signupGo) o en Reintentar (#signupRetry). */
function run(page, hash, respond, lang, clicks) {
  return new Promise(function (resolve) {
    const calls = [], root = { innerHTML: '' }, handlers = {};
    const sandbox = {
      document: {
        title: '', body: { getAttribute: function () { return page; } },
        getElementById: function (id) {
          if (id === 'signupRoot') return root;
          if ((id === 'signupGo' || id === 'signupRetry') && root.innerHTML.indexOf('id="' + id + '"') !== -1) {
            return { addEventListener: function (ev, fn) { handlers[id] = fn; } };
          }
          return null;
        },
        addEventListener: function () {}
      },
      location: { hash: hash },
      GHA: { lang: lang || 'es', content: SU ? { signup: SU } : {}, svg: function () { return '<svg/>'; } },
      fetch: function (url, opt) { calls.push({ url: url, opt: opt }); return respond ? respond() : Promise.reject(new Error('x')); }
    };
    sandbox.window = sandbox;
    vm.runInNewContext(js, sandbox);
    const before = { calls: calls.length, html: root.innerHTML };
    const out = function () { return { calls: calls, root: root, doc: sandbox.document, before: before, handlers: handlers }; };
    const seq = clicks || ['signupGo'];
    let i = 0;
    (function step() {
      if (i >= seq.length) return setTimeout(function () { resolve(out()); }, 30);
      const h = handlers[seq[i]];
      i++;
      if (h) h();
      setTimeout(step, 30);
    })();
  });
}
function reply(status, data) {
  return function () { return Promise.resolve({ ok: status >= 200 && status < 300, status: status, json: function () { return Promise.resolve(data); } }); };
}

(async function () {
  let r = await run('inscripcion', '#t=abc.def', reply(200, { ok: true }), 'es', []);
  ok('S3 vm confirmar: al cargar NO hay POST y se ve el botón "Confirmar mi correo"',
    r.calls.length === 0 && r.root.innerHTML.indexOf('id="signupGo"') !== -1 && r.root.innerHTML.indexOf('Confirmar mi correo') !== -1 && r.root.innerHTML.indexOf('disabled') === -1);
  r = await run('inscripcion', '#t=abc', reply(200, { ok: true }), 'en', []);
  ok('S3 vm confirmar (EN): botón "Confirm my email" sin POST', r.calls.length === 0 && r.root.innerHTML.indexOf('Confirm my email') !== -1);
  r = await run('baja', '#t=abc', reply(200, { ok: true }), 'es', []);
  ok('S3 vm baja: sin POST y botón "Darme de baja"', r.calls.length === 0 && r.root.innerHTML.indexOf('Darme de baja') !== -1);
  r = await run('baja', '#t=abc', reply(200, { ok: true }), 'en', []);
  ok('S3 vm baja (EN): botón "Unsubscribe me"', r.calls.length === 0 && r.root.innerHTML.indexOf('Unsubscribe me') !== -1);
  ok('S3 S.signup trae los 4 textos de botón', !!SU && SU.confirmBtn.es === 'Confirmar mi correo' && SU.confirmBtn.en === 'Confirm my email' &&
    SU.unsubBtn.es === 'Darme de baja' && SU.unsubBtn.en === 'Unsubscribe me');
  r = await run('inscripcion', '#t=abc.def', reply(200, { ok: true }));
  ok('S3 vm confirmar: tras clic, UN POST a /api/subscribe-confirm con body exacto {token}',
    r.calls.length === 1 && r.calls[0].url === '/api/subscribe-confirm' && r.calls[0].opt.method === 'POST' && r.calls[0].opt.body === JSON.stringify({ token: 'abc.def' }));
  ok('S3 vm confirmar: estado "listo" en ES y título localizado', r.root.innerHTML.indexOf('¡Listo! Tu inscripción está confirmada.') !== -1 && /^Confirma tu inscripción/.test(r.doc.title));
  r = await run('inscripcion', '#t=abc', () => new Promise(function () {}), 'es');
  ok('S3 vm mientras envía: botón deshabilitado', r.root.innerHTML.indexOf('id="signupGo" disabled') !== -1 && r.calls.length === 1);
  r = await run('inscripcion', '#t=abc', () => new Promise(function () {}), 'es', ['signupGo', 'signupGo']);
  ok('S3 vm doble clic mientras envía: sigue siendo UN POST', r.calls.length === 1);
  r = await run('inscripcion', '#t=abc', reply(200, { ok: true, already: true }), 'en');
  ok('S3 vm confirmar: already (EN)', r.root.innerHTML.indexOf('Your sign-up was already confirmed.') !== -1 && /^Confirm your sign-up/.test(r.doc.title));
  r = await run('inscripcion', '#t=abc', reply(200, { ok: false, code: 'UNSUBSCRIBED' }));
  ok('S3 vm confirmar: dado de baja', r.root.innerHTML.indexOf('Este correo se dio de baja.') !== -1);
  r = await run('inscripcion', '#t=abc', reply(400, { error: 'INVALID_TOKEN' }));
  ok('S3 vm confirmar: token inválido sin reintento', r.root.innerHTML.indexOf('Este enlace no es válido.') !== -1 && r.root.innerHTML.indexOf('signupRetry') === -1);
  r = await run('inscripcion', '#t=abc', reply(500, { error: 'INTERNAL_ERROR' }));
  ok('S3 vm confirmar: error 500 con botón de reintento', r.root.innerHTML.indexOf('signupRetry') !== -1 && r.root.innerHTML.indexOf('Reintentar') !== -1);
  r = await run('inscripcion', '#t=abc', reply(500, { error: 'INTERNAL_ERROR' }), 'es', ['signupGo', 'signupRetry']);
  ok('S3 vm reintento: un POST más por clic', r.calls.length === 2);
  r = await run('inscripcion', '', reply(200, { ok: true }));
  ok('S3 vm sin token: inválido de inmediato, sin botón y SIN POST', r.calls.length === 0 && r.root.innerHTML.indexOf('Este enlace no es válido.') !== -1 && r.root.innerHTML.indexOf('signupGo') === -1);
  r = await run('baja', '', reply(200, { ok: true }), 'es', []);
  ok('S3 vm baja sin token: inválido de inmediato, sin botón', r.calls.length === 0 && r.root.innerHTML.indexOf('Este enlace no es válido.') !== -1 && r.root.innerHTML.indexOf('signupGo') === -1);
  r = await run('inscripcion', '#x=1&t=zzz', reply(200, { ok: true }));
  ok('S3 vm token dentro del fragmento con otros parámetros', r.calls.length === 1 && JSON.parse(r.calls[0].opt.body).token === 'zzz');
  r = await run('inscripcion', '#t=abc');
  ok('S3 vm fallo de red → error con reintento', r.root.innerHTML.indexOf('signupRetry') !== -1);
  r = await run('baja', '#t=abc.def', reply(200, { ok: true }));
  ok('S3 vm baja: tras clic UN POST a /api/unsubscribe con {token} y mensaje final', r.calls.length === 1 && r.calls[0].url === '/api/unsubscribe' &&
    r.calls[0].opt.body === JSON.stringify({ token: 'abc.def' }) && r.root.innerHTML.indexOf('Listo, ya no recibirás nuestras promociones.') !== -1 && /^Darse de baja/.test(r.doc.title));
  r = await run('baja', '#t=abc', reply(400, { error: 'INVALID_TOKEN' }), 'en');
  ok('S3 vm baja: token inválido (EN)', r.root.innerHTML.indexOf('This link is not valid.') !== -1);

  console.log('\n' + pass + ' PASS / ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})();

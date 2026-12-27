// El admin abría en blanco: no se pintaba nada hasta que /api/admin-session
// contestaba. Aquí esa respuesta se retrasa a propósito.
// Necesita Playwright (PLAYWRIGHT_MODULE y BROWSER_CHANNEL, como mobile-legibility).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const root = path.resolve(__dirname, '..');
const origin = 'http://galapagos.test';
const types = { html: 'text/html', css: 'text/css', js: 'text/javascript', json: 'application/json', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg' };
const OWNER = { authenticated: true, user: { full_name: 'Prueba', email: 'prueba@example.com', role: 'owner' } };
const wait = ms => new Promise(r => setTimeout(r, ms));

// session: { delay, body } — cuándo y qué contesta el servidor. delay null = nunca.
async function open(browser, session, { seen = false, scripts = true } = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  page.errors = [];
  page.on('pageerror', e => page.errors.push(e.message));
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    const json = body => route.fulfill({ contentType: 'application/json', body: JSON.stringify(body) }).catch(() => {});
    if (url.origin !== origin) return route.abort();
    if (url.pathname === '/api/admin-session') { if (session.delay === null) return; await wait(session.delay); return json(session.body); }
    if (url.pathname === '/api/admin-login') return json(OWNER);
    if (url.pathname.startsWith('/api/')) return json({});
    if (!scripts && url.pathname.endsWith('.js')) return route.abort();
    const file = path.resolve(root, '.' + decodeURIComponent(url.pathname));
    try { await route.fulfill({ body: await readFile(file), contentType: types[path.extname(file).slice(1)] || 'application/octet-stream' }); }
    catch { await route.fulfill({ status: 404 }).catch(() => {}); }
  });
  if (seen) await page.addInitScript(() => { if (!sessionStorage.t) { sessionStorage.t = 1; localStorage.setItem('gha_admin_seen', '1'); } });
  await page.goto(origin + '/admin.html', { waitUntil: 'domcontentloaded' });
  return { page, context };
}

test('admin: la pantalla nunca queda en blanco', { concurrency: 3 }, async t => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL });
  t.after(() => browser.close());
  const it = (name, session, opts, fn) => t.test(name, async () => {
    const { page, context } = await open(browser, session, opts);
    try { await fn(page); assert.deepEqual(page.errors, []); } finally { await context.close(); }
  });
  const login = (page, timeout) => page.locator('#loginForm').waitFor({ timeout });
  const panel = (page, timeout) => page.locator('.admin-top').waitFor({ timeout });

  await Promise.all([
    it('sin sesión previa el login sale enseguida aunque el servidor no conteste', { delay: null }, {}, page => login(page, 800)),

    it('una respuesta tardía "sin sesión" no borra lo que ya se escribió', { delay: 1500, body: { authenticated: false } }, {}, async page => {
      await login(page, 800);
      await page.fill('#aEmail', 'prueba@example.com');
      await wait(1800);
      assert.equal(await page.inputValue('#aEmail'), 'prueba@example.com');
    }),

    it('con sesión abierta se ve la carga (no el login) y luego entra', { delay: 1200, body: OWNER }, { seen: true }, async page => {
      assert.ok(await page.locator('#adminBoot').isVisible());
      assert.equal(await page.locator('#loginForm').count(), 0);
      await panel(page, 3000);
      assert.equal(await page.locator('#adminBoot').count(), 0);
    }),

    it('con sesión abierta y servidor atascado, el login sale solo y la respuesta tardía entra', { delay: 6500, body: OWNER }, { seen: true }, async page => {
      await login(page, 5500);
      await panel(page, 4000);
    }),

    it('entrar con la clave antes de la respuesta tardía no saca del panel', { delay: 1800, body: { authenticated: false } }, {}, async page => {
      await login(page, 800);
      await page.fill('#aEmail', 'prueba@example.com');
      await page.fill('#aPass', 'clave-de-prueba');
      await page.click('#loginBtn');
      await panel(page, 1500);
      await wait(2000);
      assert.equal(await page.locator('.admin-top').count(), 1);
      assert.equal(await page.evaluate(() => localStorage.getItem('gha_admin_seen')), '1');
    }),

    it('si el código no carga, hay aviso y botón para volver a cargar', { delay: 0, body: {} }, { scripts: false }, async page => {
      assert.ok(await page.locator('#adminBoot').isVisible());
      await page.locator('#adminBoot a[href="/admin.html"]').click({ timeout: 11000 });
    }),
  ]);
});

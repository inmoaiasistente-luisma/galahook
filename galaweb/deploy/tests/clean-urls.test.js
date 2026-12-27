'use strict';

/* =========================================================
   Pruebas — Direcciones cortas (sin .html)
   ---------------------------------------------------------
   /tours, /packages, etc. daban 404: las páginas solo existen con .html.
   Cada página pública debe abrir con y sin .html, y también con / al final.
   Las rutas cortas REDIRIGEN (no copian) para que haya una sola dirección
   por página y las rutas relativas "assets/..." no se rompan en "/tours/".
   ========================================================= */

const { readFileSync, readdirSync, existsSync } = require('node:fs');
const { join } = require('node:path');
const assert = require('node:assert/strict');
const { test } = require('node:test');

const ROOT = join(__dirname, '..');
const cfg = JSON.parse(readFileSync(join(ROOT, 'vercel.json'), 'utf8'));

// Fuera: la portada ya vive en "/" y lock.html es la pantalla de bloqueo vieja.
const NOT_SHORT = ['index', 'lock'];
const pages = readdirSync(ROOT).filter((f) => f.endsWith('.html')).map((f) => f.slice(0, -5))
  .filter((p) => !NOT_SHORT.includes(p));

// Traduce un source sencillo de Vercel ("/a", "/a/", "/(a|b)", "/(a|b)/") a RegExp.
const match = (source, path) => new RegExp('^' + source + '$').exec(path);

function resolve(path) {
  for (const r of cfg.redirects) {
    const m = match(r.source, path);
    if (m) return { kind: 'redirect', permanent: r.permanent, to: r.destination.replace(/\$(\d)/g, (_, n) => m[n]) };
  }
  if (path.endsWith('.html') && existsSync(join(ROOT, path))) return { kind: 'file', to: path };
  for (const r of cfg.rewrites) if (match(r.source, path)) return { kind: 'rewrite', to: r.destination };
  return null;
}

test('every public page opens without .html, with and without a trailing slash', () => {
  assert.ok(pages.includes('tours') && pages.includes('packages'));
  for (const p of pages) {
    for (const path of ['/' + p, '/' + p + '/']) {
      const r = resolve(path);
      assert.ok(r, path + ' da 404');
      const final = r.kind === 'redirect' ? resolve(r.to) : r;
      assert.ok(final && final.kind !== 'redirect', path + ' no puede encadenar redirecciones');
      assert.equal(final.to, '/' + p + '.html', path);
    }
  }
});

test('the .html pages themselves never redirect (no loops)', () => {
  for (const p of pages) assert.deepEqual(resolve('/' + p + '.html'), { kind: 'file', to: '/' + p + '.html' });
});

test('/index opens the home page', () => {
  assert.equal(resolve('/index').to, '/');
});

test('the short addresses already shared in print and email keep working in place', () => {
  for (const p of ['tarjeta', 'saldo', 'inscripcion', 'baja', 'resena']) {
    assert.deepEqual(resolve('/' + p), { kind: 'rewrite', to: '/' + p + '.html' });
  }
});

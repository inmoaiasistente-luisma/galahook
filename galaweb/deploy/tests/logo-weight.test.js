'use strict';

/* =========================================================
   Pruebas — Logo liviano
   ---------------------------------------------------------
   logo.png pesa casi 2 MB y se bajaba en todas las páginas (cabecera, pie e
   ícono de la pestaña). Las páginas usan logo-384.webp y logo-icon-96.png;
   el original queda solo para los correos (Outlook no abre WebP) y para
   lock.html, la pantalla de bloqueo vieja.
   ========================================================= */

const { readFileSync, readdirSync, statSync } = require('node:fs');
const { join } = require('node:path');
const assert = require('node:assert/strict');
const { test } = require('node:test');

const ROOT = join(__dirname, '..');
const read = (f) => readFileSync(join(ROOT, f), 'utf8');
const pages = readdirSync(ROOT).filter((f) => f.endsWith('.html') && f !== 'lock.html');
const scripts = readdirSync(join(ROOT, 'assets/js')).filter((f) => f.endsWith('.js')).map((f) => 'assets/js/' + f);

test('no page or script loads the 2 MB logo', () => {
  assert.ok(pages.length > 10 && scripts.length > 5);
  for (const f of [...pages, ...scripts]) assert.ok(!read(f).includes('assets/img/logo.png'), f);
});

test('every page keeps a tab icon, and it is the light one', () => {
  for (const f of pages) assert.match(read(f), /<link rel="icon" href="assets\/img\/logo-icon-96\.png">/, f);
});

test('the logo files are light', () => {
  const max = { 'assets/img/logo-384.webp': 60, 'assets/img/logo-icon-96.png': 20, 'trivia/brand/gha-logo.png': 60 };
  for (const [f, kb] of Object.entries(max)) assert.ok(statSync(join(ROOT, f)).size < kb * 1024, f);
});

test('emails still use the PNG', () => {
  assert.ok(read('server/lib/email-templates.js').includes('/assets/img/logo.png'));
  assert.ok(statSync(join(ROOT, 'assets/img/logo.png')).isFile());
});

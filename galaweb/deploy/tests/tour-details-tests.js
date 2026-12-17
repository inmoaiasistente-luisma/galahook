'use strict';

/* =========================================================
   Pruebas — fichas "Más info" de los tours (owner, 2026-12-17):
   todos los tours tienen ficha completa en los dos idiomas, con
   fotos que existen, y el precio de la página es el que cobra
   Stripe. Sin red, sin DB.
   ========================================================= */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const BASE = path.resolve(__dirname, '..');
const catalog = require(BASE + '/server/lib/tour-catalog');

let pass = 0, fail = 0;
function ok(name, bad) { if (!bad.length) { pass++; console.log('PASS  ' + name); } else { fail++; console.log('FAIL  ' + name + ' → ' + bad.join(', ')); } }

const box = { window: {} };
['content', 'details'].forEach(function (f) { vm.runInNewContext(fs.readFileSync(path.join(BASE, 'assets/js/' + f + '.js'), 'utf8'), box); });
const tours = box.window.GHA_DEFAULT.tours;
const det = box.window.GHA_DETAILS.tours;
const ids = function (f) { return tours.filter(f).map(function (t) { return t.id; }); };

/* Textos {en, es} vacíos o con un solo idioma. */
function gaps(o, p) {
  if (!o || typeof o !== 'object') return [];
  if ('en' in o || 'es' in o) return (o.en && o.es) ? [] : [p];
  return Object.keys(o).reduce(function (a, k) { return a.concat(gaps(o[k], p + '.' + k)); }, []);
}

ok('1 todos los tours tienen ficha', ids(function (t) { return !det[t.id]; }));
ok('2 cada ficha trae lo mejor, el día, lo incluido, lo no incluido y los datos',
  ids(function (t) { const d = det[t.id]; return !(d && d.intro && d.highlights.length >= 3 && d.agenda.length >= 2 && d.included.length >= 3 && d.notIncluded.length && d.facts.duration && d.facts.level && d.facts.start); }));
ok('3 todo está en inglés y en español', tours.reduce(function (a, t) { return a.concat(gaps(det[t.id], t.id)); }, []));
ok('4 las fotos existen', tours.reduce(function (a, t) {
  return a.concat(det[t.id].gallery.concat(det[t.id].agenda.map(function (x) { return x.img; }).filter(Boolean)).filter(function (g) { return !fs.existsSync(path.join(BASE, g)); }));
}, []));
ok('5 la tarjeta dice cuánto dura', ids(function (t) { return !(t.duration && t.duration.en && t.duration.es); }));
ok('6 el precio de la página es el que cobra Stripe',
  ids(function (t) { return t.price && catalog.getTour(t.id).priceCents !== t.price * 100; }));
ok('7 Sierra Negra $90 y Las Tintoreras $150',
  [['sierra-negra', 9000], ['tintoreras', 15000]].filter(function (x) { return catalog.getTour(x[0]).priceCents !== x[1]; }).map(String));

console.log('\n' + pass + ' PASS / ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);

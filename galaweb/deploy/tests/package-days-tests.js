'use strict';

/* =========================================================
   Pruebas — duración de los paquetes (corrección del owner,
   2026-12-17): sin el día libre extra antes de la salida. 5/4,
   7/6, 8/7, 8/7 y 10/9; días seguidos; el último día es el
   regreso (mañana libre, sin tour); el regreso de Isabela a
   Santa Cruz es en el ferry de la mañana. Sin red, sin DB.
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
const C = box.window.GHA_DEFAULT, D = box.window.GHA_DETAILS.packages;
const pk = function (id) { return C.packages.find(function (p) { return p.id === id; }); };
const WANT = { p4: [5, 4], p7: [7, 6], p8sc: [8, 7], p8is: [8, 7], p10: [10, 9] };
const ids = Object.keys(WANT);
const each = function (f) { return ids.filter(function (id) { return !f(id, WANT[id][0], WANT[id][1], pk(id), D[id]); }); };
const last = function (id) { return D[id].agenda[D[id].agenda.length - 1]; };

ok('1 son 5 paquetes y el primero es Hook Signature (el de 4 días no existe)',
  C.packages.length === 5 && C.packages[0].id === 'p4' && !pk('p3') ? [] : ['lista']);
ok('2 días y noches en la tarjeta (es/en)', each(function (id, d, n, p) {
  return p.days.es === d + ' Días' && p.days.en === d + ' Days' && p.nights.es === n + ' Noches' && p.nights.en === n + ' Nights';
}));
ok('3 la ficha dice lo mismo y cuenta las mismas noches', each(function (id, d, n, p, x) {
  return x.facts.length.es === d + ' días / ' + n + ' noches' && x.facts.length.en === d + ' days / ' + n + ' nights' &&
    x.included[0].es.indexOf(n + ' noches') === 0 && x.included[0].en.indexOf(n + ' nights') === 0 &&
    p.includes[0].es.indexOf(n + ' noches') === 0 && p.includes[0].en.indexOf(n + ' nights') === 0;
}));
ok('4 un día por cada día del paquete, numerados seguidos', each(function (id, d, n, p, x) {
  return x.agenda.length === d && x.agenda.every(function (a, i) { return a.title.es.indexOf('Día ' + (i + 1) + ' · ') === 0 && a.title.en.indexOf('Day ' + (i + 1) + ' · ') === 0; });
}));
const LIBRE = /d[ií]a libre|free day|\+ ?1 noche|\+ ?1 night|noche extra|extra night|d[ií]a extra|extra day/i;
ok('5 no queda "día libre", "+1 noche" ni "día extra" en ningún paquete', each(function (id, d, n, p, x) {
  return !LIBRE.test(JSON.stringify(p)) && !LIBRE.test(JSON.stringify(x));
}));
ok('6 el último día es el regreso: mañana libre hasta el aeropuerto, sin tour', each(function (id) {
  const u = last(id);
  return /aeropuerto/.test(u.body.es) && /airport/.test(u.body.en) && /ningún tour/.test(u.body.es) && /no tour/i.test(u.body.en) &&
    /mañana/.test(u.body.es) && !u.img;
}));
ok('7 regreso de Isabela a Santa Cruz en el ferry de la mañana, nunca en la tarde', ['p8is', 'p10'].filter(function (id) {
  const u = last(id);
  return !(/Isabela → Santa Cruz/.test(u.title.es) && /Ferry de la mañana de Puerto Villamil a Santa Cruz/.test(u.body.es) &&
    /Morning ferry from Puerto Villamil to Santa Cruz/.test(u.body.en) && !/tarde|afternoon/i.test(u.body.es + u.body.en));
}));
ok('8 Island Hopping sigue de 10 días y el día 10 es el día en que se van', D.p10.agenda.length === 10 && /^Día 10 · .*regreso$/.test(last('p10').title.es) ? [] : ['p10']);
ok('9 el nombre que cobra Stripe dice los mismos días', each(function (id, d) {
  return [id, id + 'm'].every(function (k) { return catalog.getTour(k).name.indexOf('(' + d + ' Days)') !== -1 || (id === 'p10' && /10 Days/.test(catalog.getTour(k).name)); });
}));
const milu = fs.readFileSync(path.join(BASE, 'server/lib/milu-tourism.js'), 'utf8');
ok('10 la fecha de regreso interna usa los mismos días', each(function (id, d) {
  return new RegExp('\\b' + id + ': ' + d + ', ' + id + 'm: ' + d + '\\b').test(milu);
}));

/* Precio (owner, 2026-12-17): los dos de 8 días a $5,350 LUX / $4,750 MEDIA. */
ok('11 cada nivel cuesta lo mismo en la página y en el servidor', C.packages.reduce(function (a, p) {
  return a.concat(p.tiers.filter(function (t) { return catalog.getTour(t.id).priceCents !== t.price * 100; }).map(function (t) { return t.id; }));
}, []));
ok('12 los dos paquetes de 8 días: $5,350 LUX y $4,750 MEDIA', ['p8sc', 'p8is'].filter(function (id) {
  const p = pk(id); return !(p.price === 5350 && p.tiers[0].price === 5350 && p.tiers[1].price === 4750);
}));

console.log('\n' + pass + ' PASS / ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);

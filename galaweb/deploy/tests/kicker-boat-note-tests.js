'use strict';

/* =========================================================
   Pruebas — Tour Kicker Rock — León Dormido ($195). La nota
   "sujeto a disponibilidad de la lancha" se quitó por pedido del
   owner (2026-12-17): siempre hay disponibilidad. Sin red, sin DB.
   ========================================================= */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const BASE = path.resolve(__dirname, '..');
const catalog = require(BASE + '/server/lib/tour-catalog');

let pass = 0, fail = 0;
function ok(name, cond) { if (cond) { pass++; console.log('PASS  ' + name); } else { fail++; console.log('FAIL  ' + name); } }
function read(rel) { return fs.readFileSync(path.join(BASE, rel), 'utf8'); }

const box = { window: {} };
vm.runInNewContext(read('assets/js/content.js'), box);
const C = box.window.GHA_DEFAULT;
const tour = function (id) { return C.tours.find(function (x) { return x.id === id; }); };
const kicker = tour('kicker');

/* ---------------- el tour sigue a la venta, igual ---------------- */
ok('1 el tour León Dormido sigue en la página a $195 por persona',
  !!kicker && kicker.price === 195 && kicker.priceLabel.es === 'por persona' && /León Dormido/.test(kicker.name.es));
ok('2 el catálogo del servidor (lo que cobra Stripe) no cambia: $195 por persona',
  catalog.getTour('kicker').priceCents === 19500 && catalog.getTour('kicker').unit === 'person' && !catalog.getTour('kicker').requiresQuote);
ok('3 buceo y 360° siguen en la página', !!tour('diving') && !!tour('t360'));

/* ---------------- sin mensaje de disponibilidad ---------------- */
const app = read('assets/js/app.js').replace(/\r\n/g, '\n');
const detail = app.slice(app.indexOf('function openDetail('), app.indexOf('function renderTours('));
ok('4 ningún tour lleva nota de disponibilidad', C.tours.every(function (x) { return !x.note; }));
ok('5 no queda el mensaje en ninguna parte (es/en)',
  ['assets/js/content.js', 'assets/js/details.js', 'index.html', 'tours.html'].every(function (f) {
    return !/disponibilidad de la lancha|boat availability|charters de buceo|diving charters|30 days ahead|Reserva con 30 días/i.test(read(f));
  }) && !/tcard-note|dt-note/.test(app + read('assets/css/site.css')));

/* ---------------- horario e itinerario (owner, 2026-11-26) ----------------
   Sale 8:30 am, regresa al puerto 2:30 pm; 2 horas de snorkel en el León;
   playa Manglesito o Puerto Grande según el día. */
const dbox = { window: {} };
vm.runInNewContext(read('assets/js/details.js'), dbox);
const D = dbox.window.GHA_DETAILS.tours.kicker;
const dtxt = JSON.stringify(D);
ok('14 duración: 6 horas, de 8:30 am a 2:30 pm (tarjeta y ventana "Ver más")',
  kicker.duration.es === '6 horas · 8:30 am – 2:30 pm' && kicker.duration.en === '6 hours · 8:30 am – 2:30 pm' &&
  D.facts.duration.es === kicker.duration.es && D.facts.duration.en === kicker.duration.en);
ok('15 itinerario: sale 8:30 AM, 2 horas de snorkel en el León, regreso al puerto 2:30 PM',
  /^8:30 AM/.test(D.agenda[0].title.es) && /^8:30 AM/.test(D.agenda[0].title.en) &&
  /2 horas de snorkel en León Dormido/.test(D.agenda[1].title.es) && /2 hours of snorkeling/.test(D.agenda[1].title.en) &&
  /2:30 PM/.test(D.agenda[3].title.es) && /Regreso al puerto a las 2:30 PM/.test(D.agenda[3].body.es) && /Back in port at 2:30 PM/.test(D.agenda[3].body.en));
ok('16 la playa es Manglesito o Puerto Grande, según el itinerario del día',
  /Playa Manglesito o Playa Puerto Grande, según el itinerario del día/.test(D.agenda[3].body.es) &&
  /Playa Manglesito or Playa Puerto Grande, depending on the day's itinerary/.test(D.agenda[3].body.en) &&
  /Manglesito/.test(D.highlights[3].es) && /Puerto Grande/.test(D.highlights[3].en));
ok('17 ya no quedan los datos viejos (8:00 AM, 6–7 horas, 40 minutos, playa genérica)',
  !/8:00 AM|6–7|40 min|playa autorizada|authorized beach/.test(dtxt) && !/6–7/.test(JSON.stringify(kicker)));
ok('19 la portada ya no dice 6–7 horas para el León Dormido',
  /un tour de 6 horas desde San Cristóbal \(8:30 am – 2:30 pm\)/.test(read('index.html')) && !/6–7 hour/.test(read('index.html')));
ok('20 el buceo en Kicker Rock no cambia', /6–7 horas · 2 tanques/.test(JSON.stringify(tour('diving').duration)));

/* ---------------- comidas de los tours (owner, 2026-11-26) ----------------
   Los tours de día dan snacks y almuerzo, no desayuno. Los paquetes siguen
   con desayuno (hotel: 7 desayunos). */
ok('21 los tours de día dicen "Snacks y almuerzo incluidos" (es/en), sin desayuno',
  C.mealNote.es === 'Snacks y almuerzo incluidos — la cena y las bebidas alcohólicas no.' &&
  C.mealNote.en === 'Snacks & lunch are included — dinner and alcoholic beverages are not.' &&
  !/desayuno|breakfast/i.test(JSON.stringify(C.mealNote)));
ok('22 paquetes (owner, 2026-12-17): desayuno diario, almuerzo en los tours y cena solo la de Hook (1 en San Cristóbal, 1 por isla)',
  /^Cenas, salvo la que invita Hook: 1 en los paquetes de San Cristóbal, y 1 en cada isla/.test(C.pkgMealNote.es) &&
  /^Dinners, except the one on Hook: 1 on the San Cristóbal packages, and 1 on each island/.test(C.pkgMealNote.en) &&
  (read('assets/js/details.js').match(/Desayuno todos los días, y almuerzo en los tours/g) || []).length === 5 &&
  ['packages.html', 'index.html', 'assets/js/content.js', 'assets/js/details.js'].every(function (f) {
    return !/Todas las comidas|All meals|, comidas,|, meals,|Desayunos y almuerzos|Breakfasts & lunches/.test(fs.readFileSync(path.join(BASE, f), 'utf8'));
  }));
ok('23 la ventana "Ver más" usa la nota de paquetes solo en paquetes y la de tours en tours',
  /type==='package'\?S\.pkgMealNote:S\.mealNote/.test(detail));
ok('24 una copia local vieja del editor no tapa la nota nueva',
  /delete stored\.mealNote; delete stored\.pkgMealNote;/.test(app));

console.log('\n' + pass + ' PASS / ' + fail + ' FAIL');
process.exit(fail ? 1 : 0);

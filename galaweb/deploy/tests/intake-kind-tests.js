'use strict';

/* =========================================================
   Pruebas: formulario después de pagar según lo que se compró (sin vuelos)
   ---------------------------------------------------------
   Diseño: docs/superpowers/specs/2026-12-02-formulario-sin-vuelos-design.md
   - intakeKind: tour / paquete por tour_id.
   - /api/passenger-form REAL con Supabase simulado: tour = nombres +
     alimentación; paquete = sin ciudad obligatoria, estadía opcional en
     Quito/Guayaquil, llegada a San Cristóbal; nada guardado se borra.
   ========================================================= */

const fs = require('fs');
const path = require('path');
const BASE = path.resolve(__dirname, '..');

let pass = 0, fail = 0;
function ok(name, cond) { if (cond) { pass++; console.log('PASS  ' + name); } else { fail++; console.log('FAIL  ' + name); } }
function read(rel) { return fs.readFileSync(path.join(BASE, rel), 'utf8'); }

/* ---------------- Supabase simulado (cadena mínima) ---------------- */
function makeClient(db) {
  function from(table) {
    const st = { filters: [], op: 'select', patch: null, single: false };
    function match(r) { return st.filters.every(function (f) { return r[f[0]] === f[1]; }) && (st.ins || []).every(function (f) { return f[1].indexOf(r[f[0]]) !== -1; }); }
    function exec() {
      const rows = db[table] = db[table] || [];
      if (st.op === 'insert') {
        const row = Object.assign({ id: table + '-' + rows.length }, st.patch);
        rows.push(row);
        return Promise.resolve({ data: row, error: null });
      }
      const hit = rows.filter(match);
      if (st.op === 'update') hit.forEach(function (r) { Object.assign(r, st.patch); });
      return Promise.resolve({ data: st.single ? (hit[0] || null) : hit, error: null, count: hit.length });
    }
    const q = {
      select: function () { return q; },
      eq: function (k, v) { st.filters.push([k, v]); return q; },
      in: function (k, arr) { st.ins = (st.ins || []).concat([[k, arr]]); return q; },
      range: function () { return q; },
      order: function () { return q; },
      update: function (p) { st.op = 'update'; st.patch = p; return q; },
      insert: function (p) { st.op = 'insert'; st.patch = p; return q; },
      maybeSingle: function () { st.single = true; return exec(); },
      single: function () { st.single = true; return exec(); },
      then: function (res, rej) { return exec().then(res, rej); }
    };
    return q;
  }
  return { from: from };
}
let CLIENT = makeClient({});
function mockModule(rel, exp) { const p = require.resolve(BASE + rel); require.cache[p] = { id: p, filename: p, loaded: true, exports: exp }; }
mockModule('/server/lib/supabase.js', { getSupabase: function () { return CLIENT; } });
mockModule('/server/lib/passenger-crypto.js', {
  encryptDocumentNumber: function (v) { return { ciphertext: 'c', iv: 'i', authTag: 'a', last4: String(v).slice(-4), keyId: 'k' }; },
  decryptDocumentNumber: function () { return 'X'; },
  maskDocument: function (l4) { return l4 ? '****' + l4 : null; }
});
mockModule('/server/lib/passenger-intake-emails.js', { sendOwnerSubmitted: async function () {} });
mockModule('/server/lib/rate-limit.js', { checkRateLimit: async function () { return { allowed: true }; } });
mockModule('/server/lib/passenger-audit.js', { clientIpMasked: function () { return '0.0.0.x'; } });

const intake = require(BASE + '/server/lib/passenger-intake.js');
intake.verifyFormToken = function (t) { return t === 'tok' ? { publicId: 'pub-1', tokenVersion: 1 } : null; };
intake.syncBookingIntakeStatus = async function () {};
process.env.TENANT_ID = 'hook-adventure';
const handler = require(BASE + '/api/passenger-form.js');

function freshDb(tourId, formExtra) {
  return {
    booking_passenger_forms: [Object.assign({
      id: 'f1', public_id: 'pub-1', tenant_id: 'hook-adventure', token_version: 1, active: true,
      status: 'pending', booking_id: 'b1', submission_version: 0, preferred_connection_city: null,
      expires_at: new Date(Date.now() + 86400000).toISOString(), data_consent_at: null, data_consent_version: null
    }, formExtra || {})],
    bookings: [{ id: 'b1', tenant_id: 'hook-adventure', booking_code: 'HA-1', tour_id: tourId, tour_name: 'Tour', booking_date: '2027-03-05', guests: 1, customer_name: 'Ana', customer_email: 'a@b.c' }],
    booking_passengers: [],
    booking_lodging_requirements: []
  };
}
function adult(extra) {
  return Object.assign({
    passenger_number: 1, legal_first_name: 'Ana', legal_last_name: 'Perez', date_of_birth: '1990-05-05',
    nationality: 'EC', document_type: 'passport', document_number: 'AB12345',
    document_expiration_date: '2035-01-01', issuing_country: 'EC'
  }, extra || {});
}
function mockRes() { return { statusCode: 200, headers: {}, body: null, setHeader(k, v) { this.headers[String(k).toLowerCase()] = v; }, end(s) { this.body = s; } }; }
async function call(db, action, body) {
  CLIENT = makeClient(db);
  const res = mockRes();
  await handler({ method: 'POST', headers: {}, body: Object.assign({ action: action, token: 'tok' }, body || {}) }, res);
  let data = {}; try { data = JSON.parse(res.body); } catch (e) {}
  return { status: res.statusCode, data: data };
}
function activeCustomerLodging(db) {
  return db.booking_lodging_requirements.filter(function (l) { return l.source === 'customer' && l.active === true; });
}

(async function main() {
  /* ================= Tarea 1: servidor ================= */
  ok('1.1 intakeKind: paquete p4 → package', intake.intakeKind('p4') === 'package');
  ok('1.2 intakeKind: expedición de 8 días → package', intake.intakeKind('expedition') === 'package');
  ok('1.3 intakeKind: venta directa custom → package', intake.intakeKind('custom') === 'package');
  ok('1.4 intakeKind: tour de día, charter de pesca y privado → tour',
    intake.intakeKind('kicker') === 'tour' && intake.intakeKind('half') === 'tour' && intake.intakeKind('full') === 'tour' && intake.intakeKind('private') === 'tour');
  ok('1.5 intakeKind: nulo o desconocido → tour (nunca pedir pasaporte por error)',
    intake.intakeKind(null) === 'tour' && intake.intakeKind(undefined) === 'tour' && intake.intakeKind('nope') === 'tour');

  let db = freshDb('kicker');
  let r = await call(db, 'load');
  const tourKind = r.status === 200 && r.data.kind === 'tour';
  db = freshDb('p4');
  r = await call(db, 'load');
  ok('1.6 load devuelve kind: tour para kicker, package para p4', tourKind && r.status === 200 && r.data.kind === 'package');

  db = freshDb('kicker');
  r = await call(db, 'submit', { passengers: [{ passenger_number: 1, legal_first_name: 'Ana', legal_last_name: 'Perez', dietary_requirements: 'Maní' }], consent: true });
  ok('1.7 tour: enviar solo nombre + alergia con autorización → 200 submitted',
    r.status === 200 && r.data.submitted === true && db.booking_passenger_forms[0].status === 'submitted'
    && db.booking_passengers.length === 1 && db.booking_passengers[0].dietary_requirements === 'Maní');

  db = freshDb('kicker');
  r = await call(db, 'submit', { passengers: [{ passenger_number: 1, legal_first_name: 'Ana', legal_last_name: '' }], consent: true });
  const noLast = r.status === 400 && r.data.error === 'MISSING_NAME';
  db = freshDb('kicker');
  r = await call(db, 'submit', { passengers: [{ passenger_number: 1, legal_first_name: 'Ana', legal_last_name: 'Perez' }] });
  const noConsentSubmit = r.status === 400 && r.data.error === 'CONSENT_REQUIRED';
  db = freshDb('kicker');
  r = await call(db, 'save-draft', { passengers: [{ passenger_number: 1, legal_first_name: 'Ana', legal_last_name: 'Perez', dietary_requirements: 'Celíaca' }] });
  const dietDraftNeedsConsent = r.status === 400 && r.data.error === 'CONSENT_REQUIRED';
  db = freshDb('kicker');
  r = await call(db, 'save-draft', { passengers: [{ passenger_number: 1, legal_first_name: 'Ana', legal_last_name: 'Perez' }] });
  ok('1.8 tour: falta apellido → MISSING_NAME; sin autorización al enviar → CONSENT_REQUIRED; borrador con alergia pide autorización; borrador solo con nombres no',
    noLast && noConsentSubmit && dietDraftNeedsConsent && r.status === 200 && r.data.saved === true);

  db = freshDb('kicker');
  db.booking_passengers.push({ id: 'px1', passenger_form_id: 'f1', tenant_id: 'hook-adventure', passenger_number: 1, active: true,
    legal_first_name: 'Ana', legal_last_name: 'Vieja', nationality: 'EC', document_type: 'passport',
    document_number_ciphertext: 'c', document_number_last4: '2345', date_of_birth: '1990-05-05' });
  r = await call(db, 'save-draft', { passengers: [{ passenger_number: 1, legal_first_name: 'Ana', legal_last_name: 'Perez', dietary_requirements: 'Vegana' }], consent: true });
  const px = db.booking_passengers[0];
  ok('1.9 tour: guardar sobre un borrador viejo NO borra pasaporte, nacionalidad ni fecha de nacimiento',
    r.status === 200 && px.legal_last_name === 'Perez' && px.dietary_requirements === 'Vegana'
    && px.nationality === 'EC' && px.document_type === 'passport' && px.document_number_ciphertext === 'c' && px.date_of_birth === '1990-05-05');

  db = freshDb('p4');
  r = await call(db, 'submit', { form: {}, passengers: [adult()], lodging: { needs_hotel: false }, consent: true });
  ok('1.10 paquete: enviar sin ciudad de conexión ya no se exige → 200 submitted', r.status === 200 && r.data.submitted === true);

  db = freshDb('p4');
  r = await call(db, 'save-draft', {
    form: { mainland_stay_requested: true, preferred_connection_city: 'guayaquil', ecuador_arrival_date: '2027-03-01', ecuador_arrival_time: '14:00',
      mainland_arrival_flight: 'AV 123', sc_arrival_date: '2027-03-02', sc_arrival_time: '10:30', sc_arrival_flight: 'LA 1471' },
    passengers: [adult()], lodging: { needs_hotel: true, nights: 1, rooms_required: 1, guest_count: 2 }
  });
  let f = db.booking_passenger_forms[0];
  let lodg = activeCustomerLodging(db);
  ok('1.11 paquete: estadía en Guayaquil + llegada allá + llegada a San Cristóbal se guardan',
    r.status === 200 && f.mainland_stay_requested === true && f.preferred_connection_city === 'guayaquil'
    && f.ecuador_arrival_date === '2027-03-01' && f.ecuador_arrival_time === '14:00' && f.mainland_arrival_flight === 'AV 123'
    && f.sc_arrival_date === '2027-03-02' && f.sc_arrival_time === '10:30' && f.sc_arrival_flight === 'LA 1471'
    && lodg.length === 1 && lodg[0].destination === 'guayaquil' && lodg[0].lodging_required === true);

  r = await call(db, 'save-draft', { form: { mainland_stay_requested: false }, passengers: [adult()], lodging: { needs_hotel: false } });
  f = db.booking_passenger_forms[0];
  lodg = activeCustomerLodging(db);
  ok('1.12 paquete: desmarcar la estadía guarda "no" y NO borra ciudad, llegada ni vuelo ya guardados; hotel queda no requerido',
    r.status === 200 && f.mainland_stay_requested === false && f.preferred_connection_city === 'guayaquil'
    && f.ecuador_arrival_date === '2027-03-01' && f.ecuador_arrival_time === '14:00' && f.mainland_arrival_flight === 'AV 123'
    && f.sc_arrival_date === '2027-03-02' && lodg.length === 1 && lodg[0].lodging_required === false);

  db = freshDb('p4', { preferred_connection_city: 'either' });
  r = await call(db, 'submit', { form: { mainland_stay_requested: true }, passengers: [adult()], lodging: { needs_hotel: true, nights: 1 }, consent: true });
  ok('1.13 paquete: estadía marcada con ciudad vieja "either" (o ninguna) → 400 MISSING_STAY_CITY',
    r.status === 400 && r.data.error === 'MISSING_STAY_CITY' && db.booking_passenger_forms[0].status === 'pending');

  db = freshDb('p4');
  db.booking_passengers.push(Object.assign({ id: 'px1', passenger_form_id: 'f1', tenant_id: 'hook-adventure', active: true,
    gender: 'female', baggage_notes: '2 maletas', document_number_ciphertext: 'c' }, adult()));
  r = await call(db, 'save-draft', { form: {}, passengers: [adult({ document_number: undefined })], lodging: { needs_hotel: false } });
  ok('1.14 paquete: el formulario nuevo no manda género ni equipaje y NO se borran los guardados',
    r.status === 200 && db.booking_passengers[0].gender === 'female' && db.booking_passengers[0].baggage_notes === '2 maletas');

  db = freshDb('p4', { preferred_connection_city: 'quito', mainland_stay_requested: null });
  db.booking_lodging_requirements.push({ id: 'l1', passenger_form_id: 'f1', tenant_id: 'hook-adventure', source: 'customer', active: true, destination: 'quito', lodging_required: true, nights: 2 });
  r = await call(db, 'load');
  const inferredYes = r.status === 200 && r.data.form.mainland_stay_requested === true;
  db = freshDb('p4', { preferred_connection_city: 'quito', mainland_stay_requested: null });
  r = await call(db, 'load');
  ok('1.15 load: casilla de estadía marcada si nunca se respondió pero ya pedía hotel; si no, desmarcada',
    inferredYes && r.status === 200 && r.data.form.mainland_stay_requested === false
    && 'sc_arrival_date' in r.data.form && 'mainland_arrival_flight' in r.data.form);

  let mig = '';
  try { mig = read('supabase/migrations/0029_passenger_form_arrivals.sql'); } catch (e) {}
  const cols = ['mainland_stay_requested', 'mainland_arrival_flight', 'sc_arrival_date', 'sc_arrival_time', 'sc_arrival_flight'];
  ok('1.16 migración 0029: agrega las 5 columnas, sin drop ni grant',
    cols.every(function (c) { return new RegExp('add column if not exists ' + c + '\\b', 'i').test(mig); })
    && !/\bdrop\b/i.test(mig) && !/\bgrant\b/i.test(mig));

  /* ================= Tarea 2: página del formulario ================= */
  const pjs = read('assets/js/passengers.js');
  // "aerolínea y número de vuelo" SÍ se permite: es el vuelo del propio cliente, para recogerlo.
  const banned = ['international_flights_purchased', 'f_intl', 'required by airline', 'la aerolínea lo exige', 'preparing flight', 'preparing your flights',
    'preparar opciones de vuelos', 'preparar tus vuelos', 'tus vuelos', 'opciones de vuelos', 'flight options', 'Baggage notes', 'Gender (if required'];
  const hits = banned.filter(function (w) { return pjs.indexOf(w) !== -1; });
  ok('2.1 passengers.js: sin preguntas ni textos de vuelos/aerolínea, sin género ni equipaje' + (hits.length ? ' — quedan: ' + hits.join(', ') : ''), hits.length === 0);
  ok('2.2 passengers.js: rama de tour con la pregunta de alergias en ES/EN',
    /STATE\.kind === 'tour'/.test(pjs) && pjs.indexOf('¿Hay algo que no come o alguna alergia?') !== -1 && pjs.indexOf("Anything they don\\'t eat, or any allergy?") !== -1);
  ok('2.3 passengers.js: casilla f_stay de estadía en Quito/Guayaquil; ciudad solo Quito o Guayaquil',
    /id="f_stay"|'f_stay'/.test(pjs) && pjs.indexOf('¿Desean estadía en Quito o Guayaquil y que los recojamos allá?') !== -1
    && /\[\['', '—'\], \['quito', 'Quito'\], \['guayaquil', 'Guayaquil'\]\]/.test(pjs) && !/\['either'/.test(pjs));
  ok('2.4 passengers.js: llegada a San Cristóbal (día, hora, vuelo) con aviso de dejarla en blanco',
    /f_sc_date/.test(pjs) && /f_sc_time/.test(pjs) && /f_sc_flight/.test(pjs) && pjs.indexOf('Si aún no tienes tu vuelo, déjalo en blanco') !== -1);
  ok('2.5 passengers.js: mensaje para MISSING_STAY_CITY', /MISSING_STAY_CITY:\s*T\(/.test(pjs));
  ok('2.6 passengers.html: el script lleva cache-buster', /assets\/js\/passengers\.js\?v=\w+/.test(read('passengers.html')));
  db = freshDb('kicker');
  r = await call(db, 'submit', { passengers: [{ passenger_number: 1, legal_first_name: 'Ana', legal_last_name: 'Perez' }], consent: true });
  ok('2.7 tour: la autorización guarda su propia versión de texto (TOUR_CONSENT_VERSION ≠ la del paquete)',
    r.status === 200 && typeof intake.TOUR_CONSENT_VERSION === 'string' && intake.TOUR_CONSENT_VERSION !== intake.DATA_CONSENT_VERSION
    && db.booking_passenger_forms[0].data_consent_version === intake.TOUR_CONSENT_VERSION);

  /* ================= Tarea 3: correos ================= */
  const et = require(BASE + '/server/lib/email-templates');
  const { TOURS } = require(BASE + '/server/lib/tour-catalog');
  const mkB = function (tourId) { return { booking_code: 'HA-2026-ZZZ999', customer_name: 'Ana', tour_name: 'X', booking_date: '2026-12-20', guests: 2, tour_id: tourId }; };
  const allIds = Object.keys(TOURS).concat(['custom', null]);
  const ctxF = { formUrl: 'https://example.test/passengers.html#t=abc', note: 'Revisa el apellido' };
  const flightRe = /flight|vuelo|airline|aerol|ticket/i;
  const offenders = [];
  allIds.forEach(function (id) {
    ['customer_passenger_form_invitation', 'customer_passenger_form_changes_requested', 'customer_passenger_form_completed'].forEach(function (t) {
      const m = et.TEMPLATES[t].build(mkB(id), ctxF);
      if (flightRe.test(m.html + m.text + m.subject)) offenders.push(t + ':' + id);
    });
  });
  ok('3.1 correos 7/9/10: ningún producto menciona vuelos, aerolíneas ni tickets' + (offenders.length ? ' — ' + offenders.slice(0, 4).join(', ') : ''), offenders.length === 0);
  const invT = et.TEMPLATES.customer_passenger_form_invitation.build(mkB('kicker'), ctxF);
  const invP = et.TEMPLATES.customer_passenger_form_invitation.build(mkB('p4'), ctxF);
  ok('3.2 invitación: tour pregunta alergias; paquete pide datos y ofrece Quito o Guayaquil',
    invT.subject.indexOf('Any food allergies?') === 0 && invT.html.indexOf('alergia') !== -1 && invT.text.indexOf('alergia') !== -1
    && invP.subject.indexOf('Complete your passenger details') === 0 && invP.html.indexOf('Quito o Guayaquil') !== -1 && invP.text.indexOf('Quito o Guayaquil') !== -1);
  const cT = et.TEMPLATES.customer_passenger_form_completed.build(mkB('kicker'));
  const cP = et.TEMPLATES.customer_passenger_form_completed.build(mkB('expedition'));
  ok('3.3 completado: texto de tour y de paquete',
    (cT.html + cT.text).indexOf('las tendremos en cuenta en tu tour') !== -1 && (cP.html + cP.text).indexOf('Con ellos organizamos tu viaje') !== -1);
  const oT = et.TEMPLATES.owner_passenger_form_submitted.build(mkB('kicker'), { form: {} });
  const oP = et.TEMPLATES.owner_passenger_form_submitted.build(mkB('p4'), { form: { mainland_stay_requested: true, preferred_connection_city: 'quito', sc_arrival_date: '2026-12-20', sc_arrival_time: '10:30', sc_arrival_flight: 'LA1471' } });
  ok('3.4 aviso interno: muestra Tipo; paquete con estadía y llegada a San Cristóbal',
    /Tipo[\s\S]{0,80}Tour/.test(oT.html) && oT.text.indexOf('Tipo: Tour') !== -1
    && oP.text.indexOf('Tipo: Paquete') !== -1 && oP.text.indexOf('Estadía en Quito/Guayaquil') !== -1 && oP.text.indexOf('Quito') !== -1
    && oP.text.indexOf('Llegada a San Cristóbal') !== -1 && oP.text.indexOf('LA1471') !== -1 && oP.html.indexOf('Llegada a San Cristóbal') !== -1);
  const hs = ['passenger-intake-renew', 'passenger-intake-request-changes', 'passenger-intake-review'].filter(function (h) {
    return !/select\('id,tenant_id,booking_code,tour_id,/.test(read('server/admin-handlers/' + h + '.js'));
  });
  ok('3.5 los tres manejadores del panel leen tour_id de la reserva' + (hs.length ? ' — faltan: ' + hs.join(', ') : ''), hs.length === 0);

  /* ================= Tarea 4: panel ================= */
  const sendSrc = read('server/admin-handlers/booking-communication-send.js');
  const mt = (sendSrc.match(/const MESSAGE_TYPES = \[([\s\S]*?)\];/) || [])[1] || '';
  ok('4.1 envío manual: MESSAGE_TYPES sin air_ticket', mt.length > 0 && mt.indexOf('air_ticket') === -1);
  const bdocs = require(BASE + '/server/lib/booking-documents');
  ok('4.2 documentos: NEW_DOC_TYPES sin air_ticket; DOC_TYPES lo conserva para registros viejos; save/upload validan con NEW_DOC_TYPES',
    Array.isArray(bdocs.NEW_DOC_TYPES) && bdocs.NEW_DOC_TYPES.indexOf('air_ticket') === -1 && bdocs.NEW_DOC_TYPES.indexOf('hotel_voucher') !== -1
    && bdocs.DOC_TYPES.indexOf('air_ticket') !== -1
    && /NEW_DOC_TYPES\.indexOf\(body\.doc_type\)/.test(read('server/admin-handlers/booking-document-save.js'))
    && /NEW_DOC_TYPES\.indexOf\(body\.doc_type\)/.test(read('server/admin-handlers/booking-document-upload-url.js')));
  const ajs = read('assets/js/admin.js');
  const msgList = (ajs.match(/const BK_MSG_TYPES=\[([\s\S]*?)\];/) || [])[1] || '';
  const docList = (ajs.match(/const BK_DOC_TYPES=\[([\s\S]*?)\];/) || [])[1] || '';
  ok('4.3 admin.js: menús sin air_ticket, pero los registros viejos conservan su nombre (Ticket aéreo)',
    msgList.length > 0 && docList.length > 0 && msgList.indexOf('air_ticket') === -1 && docList.indexOf('air_ticket') === -1
    && /BK_OLD_TYPES=\{[^}]*air_ticket[^}]*Ticket aéreo/.test(ajs));
  ok('4.4 admin.js: sin "Vuelos internacionales comprados"; muestra Llegada a San Cristóbal y Estadía en Quito/Guayaquil',
    ajs.indexOf('Vuelos internacionales comprados') === -1 && ajs.indexOf('Llegada a San Cristóbal') !== -1 && ajs.indexOf('Estadía en Quito/Guayaquil') !== -1);

  mockModule('/server/lib/admin-auth.js', { requireAdmin: async function () { return { role: 'owner' }; } });
  const listHandler = require(BASE + '/server/admin-handlers/passenger-intakes-list.js');
  async function listFor(db) {
    CLIENT = makeClient(db);
    const res = mockRes();
    await listHandler({ method: 'GET', url: '/api/admin-passenger-intakes', headers: {} }, res);
    let d = {}; try { d = JSON.parse(res.body); } catch (e) {}
    return (d.intakes || [])[0] || {};
  }
  let it = await listFor(freshDb('kicker', { status: 'submitted' }));
  const tourOk = it.kind === 'tour' && (it.alerts || []).indexOf('missing_arrival') === -1;
  it = await listFor(freshDb('p4', { status: 'submitted' }));
  const pkgMissing = it.kind === 'package' && (it.alerts || []).indexOf('missing_arrival') !== -1;
  it = await listFor(freshDb('p4', { status: 'submitted', sc_arrival_date: '2027-03-05' }));
  const pkgOk = (it.alerts || []).indexOf('missing_arrival') === -1;
  const db4 = freshDb('p4', { status: 'submitted', sc_arrival_date: '2027-03-05', mainland_stay_requested: false });
  db4.booking_lodging_requirements.push({ passenger_form_id: 'f1', destination: 'connection_tbd', lodging_required: false, status: 'not_required', active: true });
  it = await listFor(db4);
  const noStayNoCity = (it.alerts || []).indexOf('connection_tbd_unresolved') === -1;
  ok('4.5 lista del panel: tour sin llegada no alerta; paquete alerta si falta la llegada a San Cristóbal; "ciudad por definir" solo si pidió estadía',
    tourOk && pkgMissing && pkgOk && noStayNoCity);

  /* ================= Tarea 5: política de privacidad ================= */
  const priv = read('security-policy.html');
  const privBanned = ['airlines', 'aerolíneas', 'flights, lodging', 'vuelos, alojamiento', 'tickets or vouchers', 'tickets o vouchers',
    'boletos o vouchers', 'gender', 'género', 'baggage notes', 'notas de equipaje'];
  const privHits = privBanned.filter(function (w) { return priv.indexOf(w) !== -1; });
  ok('5.1 privacidad: sin vuelos, aerolíneas, tickets, género ni equipaje' + (privHits.length ? ' — quedan: ' + privHits.join(', ') : ''), privHits.length === 0);
  ok('5.2 privacidad: proveedores = alojamiento, embarcaciones, traslados y guías (ES y EN)',
    priv.indexOf('alojamiento, embarcaciones, traslados y guías') !== -1 && priv.indexOf('lodging, boats, transfers and guides') !== -1);
  ok('5.3 privacidad: tours solo nombres y alergias; paquetes documento + llegada para recogerte (ES y EN)',
    /en los tours solo pedimos/i.test(priv) && priv.indexOf('para recogerte') !== -1
    && /for tours we only ask/i.test(priv) && priv.indexOf('to pick you up') !== -1
    && priv.indexOf('vouchers o itinerarios') !== -1 && priv.indexOf('vouchers or itineraries') !== -1);

  /* ================= Revisión final: panel ================= */
  const ajs2 = read('assets/js/admin.js');
  const rd = (ajs2.match(/function renderDetail\(d\)\{([\s\S]*?)\n  \}/) || [])[1] || '';
  ok('6.1 panel Pasajeros (detalle): muestra hora/vuelo de San Cristóbal y llegada/vuelo a Quito-Guayaquil (bloque compartido)',
    /function bkPkgLogistics\(f\)/.test(ajs2) && /bkPkgLogistics\(f\)/.test(rd)
    && /sc_arrival_time/.test((ajs2.match(/function bkPkgLogistics\(f\)\{([\s\S]*?)\n\}/) || [])[1] || '')
    && /mainland_arrival_flight/.test((ajs2.match(/function bkPkgLogistics\(f\)\{([\s\S]*?)\n\}/) || [])[1] || ''));
  ok('6.2 panel: con estadía en "No" igual se ven la ciudad y la llegada guardadas',
    ajs2.indexOf("f.mainland_stay_requested===false?'':") === -1 && /no solicitada/.test(ajs2));

  console.log('\n' + pass + ' PASS / ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(function (e) { console.error(e); process.exit(1); });

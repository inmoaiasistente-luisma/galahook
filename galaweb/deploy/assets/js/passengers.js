/* =========================================================
   GALÁPAGOS HOOK ADVENTURE — formulario de pasajeros
   ---------------------------------------------------------
   Página PÚBLICA protegida por token firmado. El token viaja en el
   FRAGMENTO (#t=…): el navegador no lo envía al servidor en la carga
   inicial, así que no aparece en logs ni en Referer. Se guarda SOLO en
   memoria (nunca localStorage) y se retira de la barra con
   history.replaceState. Se envía por POST en el cuerpo JSON.

   El número de documento nunca se muestra en claro: en la carga solo se
   indica ****last4. Tours y pesca: solo nombre y comida/alergias.
   Paquetes: datos de viaje, llegada a San Cristóbal y estadía opcional
   en Quito o Guayaquil (no se compran vuelos). Se minimizan los datos médicos (solo necesidades
   operativas de accesibilidad/movilidad, sin diagnósticos).
   ========================================================= */
(function () {
  "use strict";

  var ES = (function () { try { return localStorage.getItem('GHA_LANG') === 'es'; } catch (e) { return false; } })();
  var root = document.getElementById('pfRoot');

  var TOKEN = (function () {
    try {
      var frag = String(window.location.hash || '').replace(/^#/, '');
      if (!frag) return '';
      var v = new URLSearchParams(frag).get('t');
      return v ? String(v) : '';
    } catch (e) { return ''; }
  })();
  (function stripTokenFromUrl() {
    try { if (window.history && history.replaceState) history.replaceState(null, document.title, window.location.pathname); }
    catch (e) { /* noop */ }
  })();

  var STATE = { kind: 'package', editable: true, guests: 0, form: {}, passengers: [], lodging: null };

  function T(en, es) { return ES ? es : en; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function api(action, extra) {
    var body = Object.assign({ action: action, token: TOKEN }, extra || {});
    return fetch('/api/passenger-form', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body)
    }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, status: r.status, data: d }; }); });
  }
  function val(id) { var el = document.getElementById(id); return el ? el.value : ''; }
  function num(id) { var v = parseInt(val(id), 10); return Number.isInteger(v) ? v : null; }
  function checked(id) { var el = document.getElementById(id); return !!(el && el.checked); }

  function errorText(code) {
    var m = {
      INVALID_TOKEN: T('This link is invalid or has expired.', 'Este enlace no es válido o ha expirado.'),
      FORM_EXPIRED: T('This link has expired. Please ask us for a new one.', 'Este enlace expiró. Solicítanos uno nuevo.'),
      FORM_REVOKED: T('This link is no longer active.', 'Este enlace ya no está activo.'),
      NOT_EDITABLE: T('This form was already submitted.', 'Este formulario ya fue enviado.'),
      RATE_LIMITED: T('Too many requests. Please wait a moment.', 'Demasiadas solicitudes. Espera un momento.'),
      PASSENGER_COUNT_MISMATCH: T('Please complete every passenger.', 'Completa todos los pasajeros.'),
      MISSING_NAME: T('A legal name is missing.', 'Falta un nombre legal.'),
      MISSING_DOB: T('A date of birth is missing.', 'Falta una fecha de nacimiento.'),
      INVALID_DOB: T('Please check the dates of birth.', 'Revisa las fechas de nacimiento.'),
      MISSING_NATIONALITY: T('A nationality is missing.', 'Falta una nacionalidad.'),
      MISSING_DOC_TYPE: T('A document type is missing.', 'Falta un tipo de documento.'),
      MISSING_DOC_NUMBER: T('A document number is missing.', 'Falta un número de documento.'),
      MISSING_DOC_EXP: T('A document expiration date is missing.', 'Falta una fecha de expiración.'),
      DOC_EXPIRED: T('A document is expired.', 'Un documento está vencido.'),
      MISSING_STAY_CITY: T('Please choose Quito or Guayaquil for your stay.', 'Elige Quito o Guayaquil para tu estadía.'),
      INVALID_STAY: T('Please review the Quito/Guayaquil stay.', 'Revisa la estadía en Quito o Guayaquil.'),
      INVALID_ARRIVAL_DATE: T('Please check the arrival date.', 'Revisa la fecha de llegada.'),
      INVALID_TEXT: T('One of the answers is too long.', 'Una de las respuestas es demasiado larga.'),
      INVALID_LODGING: T('Please review the hotel details.', 'Revisa los datos del hotel.'),
      CONSENT_REQUIRED: T('Please tick the authorization box at the end of the form.', 'Marca la casilla de autorización al final del formulario.')
    };
    return m[code] || T('Please review the form and try again.', 'Revisa el formulario e inténtalo de nuevo.');
  }
  function msg(kind, text) {
    var box = document.getElementById('pfMsg');
    if (!box) return;
    box.className = 'pf-msg show ' + (kind === 'ok' ? 'ok' : 'err');
    box.textContent = text;
    try { box.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
  }

  /* ---------------- carga ---------------- */
  function boot() {
    if (!TOKEN) { root.innerHTML = '<div class="pf-card"><p class="pf-muted">' + esc(errorText('INVALID_TOKEN')) + '</p></div>'; return; }
    root.innerHTML = '<div class="pf-card"><p class="pf-muted">' + T('Loading…', 'Cargando…') + '</p></div>';
    api('load').then(function (r) {
      if (r.ok && r.data && r.data.booking) { STATE = normalize(r.data); render(); return; }
      var code = (r.data && r.data.error) || 'INVALID_TOKEN';
      root.innerHTML = '<div class="pf-card"><p class="pf-muted">' + esc(errorText(code)) + '</p></div>';
    }).catch(function () {
      root.innerHTML = '<div class="pf-card"><p class="pf-muted">' + T('Connection error. Please try again.', 'Error de conexión. Inténtalo de nuevo.') + '</p></div>';
    });
  }
  function normalize(d) {
    var byNum = {};
    (d.passengers || []).forEach(function (p) { byNum[p.passenger_number] = p; });
    return { kind: d.kind === 'tour' ? 'tour' : 'package', editable: d.editable !== false, guests: (d.booking && d.booking.guests) || 0, booking: d.booking || {}, form: d.form || {}, lodging: d.lodging || null, byNum: byNum, status: d.status };
  }

  /* ---------------- render ---------------- */
  function selOpts(opts, cur) {
    return opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(cur) === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('');
  }
  function field(id, label, value, type, ph) {
    return '<div class="pf-field"><label>' + esc(label) + '</label><input id="' + id + '" type="' + (type || 'text') + '" value="' + esc(value == null ? '' : value) + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : '') + '></div>';
  }
  function textarea(id, label, value, ph) {
    return '<div class="pf-field"><label>' + esc(label) + '</label><textarea id="' + id + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : '') + '>' + esc(value == null ? '' : value) + '</textarea></div>';
  }
  function select(id, label, opts, cur) {
    return '<div class="pf-field"><label>' + esc(label) + '</label><select id="' + id + '">' + selOpts(opts, cur) + '</select></div>';
  }

  /* Encabezado común: título, texto y resumen de la reserva. */
  function headCard(title, sub) {
    var b = STATE.booking, f = STATE.form;
    return '<div class="pf-card">'
      + '<h1 class="pf-h">' + title + '</h1>'
      + '<p class="pf-sub">' + sub + '</p>'
      + '<div class="pf-recap">'
      + '<div><span>' + T('Booking', 'Reserva') + '</span><b>' + esc(b.booking_code) + '</b></div>'
      + '<div><span>' + T('Tour', 'Tour') + '</span><b>' + esc(b.tour_name) + '</b></div>'
      + '<div><span>' + T('Date', 'Fecha') + '</span><b>' + esc(b.booking_date) + '</b></div>'
      + '<div><span>Pax</span><b>' + esc(b.guests) + '</b></div>'
      + '<div><span>' + T('Contact', 'Contacto') + '</span><b>' + esc(b.customer_name) + '</b></div>'
      + '</div>'
      + (!STATE.editable ? '<div class="pf-ro">' + T('This form has been submitted and is now read-only. We will contact you if anything else is needed.', 'Este formulario fue enviado y ahora es de solo lectura. Te contactaremos si se necesita algo más.') + '</div>' : '')
      + (f.changes_requested_note ? '<div class="pf-ro"><b>' + T('Requested changes: ', 'Cambios solicitados: ') + '</b>' + esc(f.changes_requested_note) + '</div>' : '')
      + '</div>'
      + '<div class="pf-msg" id="pfMsg"></div>';
  }

  /* Autorización expresa (LOPDP arts. 21 y 26) + botones. */
  function consentAndActions(textEn, textEs, submitEn, submitEs) {
    if (!STATE.editable) return '';
    return '<div class="pf-card">'
      + '<label class="pf-check"><input type="checkbox" id="pf_consent"' + (STATE.form.data_consent ? ' checked' : '') + '><span>'
      + T(textEn, textEs)
      + '<a href="security-policy.html" target="_blank" rel="noopener">' + T('Privacy &amp; Security Policy', 'Política de Privacidad y Seguridad') + '</a>. '
      + T('I can withdraw it by writing to galahookadventure@outlook.com.', 'Puedo retirarla escribiendo a galahookadventure@outlook.com.')
      + '</span></label>'
      + '<div class="pf-hint">' + T('Required to submit the form.', 'Obligatoria para enviar el formulario.') + '</div>'
      + '</div>'
      + '<div class="pf-actions">'
      + '<button class="btn btn-ink" id="pfSave" type="button">' + T('Save draft', 'Guardar borrador') + '</button>'
      + '<button class="btn btn-gold" id="pfSubmit" type="button">' + T(submitEn, submitEs) + '</button>'
      + '</div>';
  }
  function wireActions() {
    if (!STATE.editable) return;
    document.getElementById('pfSave').addEventListener('click', function () { save(false); });
    document.getElementById('pfSubmit').addEventListener('click', function () { save(true); });
  }

  function render() { if (STATE.kind === 'tour') renderTour(); else renderPackage(); }

  /* ---------- TOUR: solo nombre y comida/alergias de cada persona ---------- */
  function tourPassengerBlock(n) {
    var p = STATE.byNum[n] || {};
    return '<div class="pf-pax">'
      + '<div class="pf-pax-h">' + T('Person ', 'Persona ') + n + '</div>'
      + '<div class="pf-row">'
      + field('p' + n + '_fn', T('First name', 'Nombre'), p.legal_first_name)
      + field('p' + n + '_ln', T('Last name', 'Apellido'), p.legal_last_name)
      + '</div>'
      + field('p' + n + '_dr', T('Anything they don\'t eat, or any allergy? (optional)', '¿Hay algo que no come o alguna alergia? (opcional)'), p.dietary_requirements)
      + '</div>';
  }
  function renderTour() {
    var paxHtml = '';
    for (var n = 1; n <= STATE.guests; n++) paxHtml += tourPassengerBlock(n);
    root.innerHTML = headCard(T('Food &amp; allergies', 'Comida y alergias'),
        T('So we can take good care of you on your tour, tell us each person\'s name and whether they have a food allergy or something they don\'t eat.',
          'Para atenderte bien en tu tour, indícanos el nombre de cada persona y si tiene alguna alergia o algo que no come.'))
      + '<div class="pf-card">'
      + '<div class="pf-sec-h">' + T('Your group', 'Tu grupo') + ' (' + STATE.guests + ')</div>'
      + paxHtml
      + '</div>'
      + consentAndActions(
          'I authorize Galápagos Hook Adventure to use the food and allergy details I provided and, as parent or legal guardian, the details of any minors listed, only to look after us on this tour, as described in the ',
          'Autorizo a Galápagos Hook Adventure a usar los datos de alimentación y alergias que indiqué y, como padre, madre o representante legal, los datos de los menores incluidos, solo para atendernos en este tour, según la ',
          'Send', 'Enviar');
    wireActions();
  }

  /* ---------- PAQUETE: pasajeros, estadía opcional y llegada a San Cristóbal ---------- */
  function passengerBlock(n) {
    var p = STATE.byNum[n] || {};
    var docHint = p.has_document ? (T('Saved: ', 'Guardado: ') + (p.document_hint || '••••') + T(' — leave blank to keep', ' — deja en blanco para conservar')) : '';
    return '<div class="pf-pax">'
      + '<div class="pf-pax-h">' + T('Passenger ', 'Pasajero ') + n + '</div>'
      + '<div class="pf-row">'
      + field('p' + n + '_fn', T('Legal first name', 'Nombre(s) legal'), p.legal_first_name)
      + field('p' + n + '_ln', T('Legal last name', 'Apellido(s) legal'), p.legal_last_name)
      + '</div>'
      + '<div class="pf-row">'
      + field('p' + n + '_mn', T('Middle name (optional)', 'Segundo nombre (opcional)'), p.legal_middle_name)
      + field('p' + n + '_dob', T('Date of birth', 'Fecha de nacimiento'), p.date_of_birth, 'date')
      + '</div>'
      + field('p' + n + '_nat', T('Nationality', 'Nacionalidad'), p.nationality)
      + '<div class="pf-row">'
      + select('p' + n + '_dt', T('Document type', 'Tipo de documento'),
          [['', '—'], ['passport', T('Passport', 'Pasaporte')], ['national_id', T('National ID', 'Cédula / ID')], ['other', T('Other', 'Otro')]], p.document_type)
      + field('p' + n + '_dn', T('Document number', 'Número de documento'), '', 'text', p.has_document ? '••••' : '')
      + '</div>'
      + (docHint ? '<div class="pf-hint">' + esc(docHint) + '</div>' : '')
      + '<div class="pf-row">'
      + field('p' + n + '_de', T('Document expiration', 'Expiración del documento'), p.document_expiration_date, 'date')
      + field('p' + n + '_ic', T('Issuing country', 'País emisor'), p.issuing_country)
      + '</div>'
      + field('p' + n + '_sa', T('Special assistance (optional)', 'Asistencia especial (opcional)'), p.special_assistance)
      + field('p' + n + '_dr', T('Anything they don\'t eat, or any allergy? (optional)', '¿Hay algo que no come o alguna alergia? (opcional)'), p.dietary_requirements)
      + textarea('p' + n + '_am', T('Accessibility or mobility needs (optional)', 'Necesidades de accesibilidad o movilidad (opcional)'), p.accessibility_or_mobility_needs)
      + '<div class="pf-hint">' + T('Do not include diagnoses or medical histories. Only describe the operational assistance required during the trip.', 'No incluya diagnósticos ni historiales médicos. Indique únicamente la asistencia operativa requerida durante el viaje.') + '</div>'
      + '</div>';
  }

  function renderPackage() {
    var f = STATE.form, lo = STATE.lodging || {};
    var stay = f.mainland_stay_requested === true;
    var paxHtml = '';
    for (var n = 1; n <= STATE.guests; n++) paxHtml += passengerBlock(n);
    var budgetDollars = (lo.approximate_budget_cents != null) ? Math.round(lo.approximate_budget_cents / 100) : '';

    root.innerHTML = headCard(T('Passenger details', 'Datos de los pasajeros'),
        T('Please complete each traveler\'s details so we can organize your trip: hotels, transfers and boats.',
          'Completa los datos de cada viajero para organizar tu viaje: hoteles, traslados y lanchas.'))

      // Llegada a San Cristóbal (para recogerlos en el aeropuerto)
      + '<div class="pf-card">'
      + '<div class="pf-sec-h">' + T('Your arrival in San Cristóbal', 'Tu llegada a San Cristóbal') + '</div>'
      + '<p class="pf-note">' + T('So we can pick you up at the airport. If you don\'t have your flight yet, leave it blank and send it to us later by replying to our email.',
          'Para recogerte en el aeropuerto. Si aún no tienes tu vuelo, déjalo en blanco y envíanoslo después respondiendo a nuestro correo.') + '</p>'
      + '<div class="pf-row">'
      + field('f_sc_date', T('Arrival date', 'Fecha de llegada'), f.sc_arrival_date, 'date')
      + field('f_sc_time', T('Arrival time', 'Hora de llegada'), f.sc_arrival_time, 'text', T('e.g. 10:30', 'ej. 10:30'))
      + '</div>'
      + field('f_sc_flight', T('Airline and flight number', 'Aerolínea y número de vuelo'), f.sc_arrival_flight, 'text', T('e.g. LATAM LA1471', 'ej. LATAM LA1471'))
      + textarea('f_notes', T('Other notes about your arrival (optional)', 'Otras notas sobre tu llegada (opcional)'), f.connection_notes)
      + '</div>'

      // Estadía opcional en Quito o Guayaquil
      + '<div class="pf-card">'
      + '<div class="pf-sec-h">' + T('Stay in Quito or Guayaquil (optional)', 'Estadía en Quito o Guayaquil (opcional)') + '</div>'
      + '<label class="pf-check"><input type="checkbox" id="f_stay"' + (stay ? ' checked' : '') + '><span>'
      + T('Would you like a stay in Quito or Guayaquil, and for us to pick you up there?', '¿Desean estadía en Quito o Guayaquil y que los recojamos allá?') + '</span></label>'
      + '<div id="pfStayBox"' + (stay ? '' : ' style="display:none"') + '>'
      + select('f_city', T('City', 'Ciudad'), [['', '—'], ['quito', 'Quito'], ['guayaquil', 'Guayaquil']], f.preferred_connection_city)
      + '<div class="pf-row">'
      + field('f_arr_date', T('Arrival date in that city', 'Fecha de llegada a esa ciudad'), f.ecuador_arrival_date, 'date')
      + field('f_arr_time', T('Arrival time', 'Hora de llegada'), f.ecuador_arrival_time, 'text', T('e.g. 14:30', 'ej. 14:30'))
      + '</div>'
      + field('f_mainland_flight', T('Airline and flight number (optional)', 'Aerolínea y número de vuelo (opcional)'), f.mainland_arrival_flight)
      + '<div class="pf-row">'
      + field('l_nights', T('Nights', 'Noches'), lo.nights, 'number')
      + field('l_rooms', T('Rooms', 'Habitaciones'), lo.rooms_required, 'number')
      + '</div>'
      + '<div class="pf-row">'
      + field('l_guests', T('Guests', 'Huéspedes'), lo.guest_count, 'number')
      + field('l_budget', T('Approx. budget per night (USD, optional)', 'Presupuesto aprox. por noche (USD, opcional)'), budgetDollars, 'number')
      + '</div>'
      + field('l_rp', T('Room preferences (optional)', 'Preferencias de habitación (opcional)'), lo.room_preferences)
      + field('l_an', T('Accessibility notes (optional)', 'Notas de accesibilidad (opcional)'), lo.accessibility_notes)
      + '</div>'
      + '</div>'

      // Pasajeros
      + '<div class="pf-card">'
      + '<div class="pf-sec-h">' + T('Passengers', 'Pasajeros') + ' (' + STATE.guests + ')</div>'
      + paxHtml
      + '</div>'
      + consentAndActions(
          'I authorize Galápagos Hook Adventure to use the optional special assistance, dietary, accessibility or mobility details I provided and, as parent or legal guardian, the details of any minors listed, only to organize this trip, as described in the ',
          'Autorizo a Galápagos Hook Adventure a usar los datos opcionales de asistencia especial, alimentación, accesibilidad o movilidad que indiqué y, como padre, madre o representante legal, los datos de los menores incluidos, solo para organizar este viaje, según la ',
          'Submit all passengers', 'Enviar todos los pasajeros');

    var box = document.getElementById('f_stay');
    if (box) box.addEventListener('change', function () {
      var wrap = document.getElementById('pfStayBox');
      if (wrap) wrap.style.display = box.checked ? '' : 'none';
    });
    wireActions();
  }

  /* ---------------- envío ---------------- */
  function gatherTourPassengers() {
    var out = [];
    for (var n = 1; n <= STATE.guests; n++) {
      out.push({
        passenger_number: n,
        legal_first_name: val('p' + n + '_fn'),
        legal_last_name: val('p' + n + '_ln'),
        dietary_requirements: val('p' + n + '_dr') || null
      });
    }
    return out;
  }
  function gatherPassengers() {
    var out = [];
    for (var n = 1; n <= STATE.guests; n++) {
      var p = { passenger_number: n };
      p.legal_first_name = val('p' + n + '_fn');
      p.legal_middle_name = val('p' + n + '_mn') || null;
      p.legal_last_name = val('p' + n + '_ln');
      p.date_of_birth = val('p' + n + '_dob') || null;
      p.nationality = val('p' + n + '_nat') || null;
      p.document_type = val('p' + n + '_dt') || null;
      var dn = val('p' + n + '_dn');
      if (dn && dn.trim() !== '') p.document_number = dn.trim();   // vacío → conservar el guardado
      p.document_expiration_date = val('p' + n + '_de') || null;
      p.issuing_country = val('p' + n + '_ic') || null;
      p.special_assistance = val('p' + n + '_sa') || null;
      p.dietary_requirements = val('p' + n + '_dr') || null;
      p.accessibility_or_mobility_needs = val('p' + n + '_am') || null;
      out.push(p);
    }
    return out;
  }
  function gatherForm() {
    var stay = checked('f_stay');
    var out = {
      mainland_stay_requested: stay,
      sc_arrival_date: val('f_sc_date') || null,
      sc_arrival_time: val('f_sc_time') || null,
      sc_arrival_flight: val('f_sc_flight') || null,
      connection_notes: val('f_notes') || null
    };
    if (stay) {
      out.preferred_connection_city = val('f_city') || null;
      out.ecuador_arrival_date = val('f_arr_date') || null;
      out.ecuador_arrival_time = val('f_arr_time') || null;
      out.mainland_arrival_flight = val('f_mainland_flight') || null;
    }
    return out;
  }
  function gatherLodging() {
    var budget = num('l_budget');
    return {
      needs_hotel: checked('f_stay'),
      nights: num('l_nights'),
      rooms_required: num('l_rooms'),
      guest_count: num('l_guests'),
      approximate_budget_cents: budget != null ? budget * 100 : null,
      room_preferences: val('l_rp') || null,
      accessibility_notes: val('l_an') || null
    };
  }

  function save(isSubmit) {
    var saveBtn = document.getElementById('pfSave'), subBtn = document.getElementById('pfSubmit');
    if (saveBtn) saveBtn.disabled = true; if (subBtn) subBtn.disabled = true;
    var payload = STATE.kind === 'tour'
      ? { passengers: gatherTourPassengers(), consent: checked('pf_consent') }
      : { form: gatherForm(), passengers: gatherPassengers(), lodging: gatherLodging(), consent: checked('pf_consent') };
    api(isSubmit ? 'submit' : 'save-draft', payload).then(function (r) {
      if (saveBtn) saveBtn.disabled = false; if (subBtn) subBtn.disabled = false;
      if (r.ok && r.data && (r.data.submitted || r.data.saved)) {
        if (r.data.submitted) { renderThankYou(); return; }
        msg('ok', T('Draft saved. You can return to this link anytime.', 'Borrador guardado. Puedes volver a este enlace cuando quieras.'));
        return;
      }
      msg('err', errorText(r.data && r.data.error));
    }).catch(function () {
      if (saveBtn) saveBtn.disabled = false; if (subBtn) subBtn.disabled = false;
      msg('err', T('Connection error. Please try again.', 'Error de conexión. Inténtalo de nuevo.'));
    });
  }

  function renderThankYou() {
    var text = STATE.kind === 'tour'
      ? T('Thank you. We received your answers and will keep them in mind on your tour.', 'Gracias. Recibimos tus respuestas y las tendremos en cuenta en tu tour.')
      : T('Thank you. We received the information for all passengers. We will use it to organize your trip.', 'Gracias. Recibimos los datos de todos los pasajeros. Con ellos organizamos tu viaje.');
    root.innerHTML = '<div class="pf-card">'
      + '<h1 class="pf-h">' + T('Thank you', 'Gracias') + '</h1>'
      + '<p class="pf-sub">' + text + '</p>'
      + '</div>';
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
  }

  boot();
})();

'use strict';

/* =========================================================
   LOAN-IX Booking Engine — plantillas de correo
   ---------------------------------------------------------
   · Cliente  → BILINGÜE: inglés primero, español después.
   · Internos → español.
   Todo valor introducido por el usuario pasa por esc().
   Sin JavaScript y sin imágenes externas obligatorias.
   ========================================================= */

const reminders = require('./pretrip-reminders');
const { buildDepositTemplates } = require('./deposit-email-templates');
const { intakeKind } = require('./passenger-intake');

const BRAND = 'Galápagos Hook Adventure';
const INK = '#11302f', GOLD = '#cf9f54', PAPER = '#fbf8f1', SOFT = '#3c534f', LINE = '#e2ddd0';

/* ---------------- utilidades ---------------- */
function esc(v) {
  return String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function money(cents, currency) {
  if (cents == null) return '—';
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: String(currency || 'usd').toUpperCase() })
      .format(Number(cents) / 100);
  } catch (e) { return '$' + (Number(cents) / 100).toFixed(2); }
}
function methodLabel(m) {
  const map = { cash: 'Efectivo / Cash', card: 'Tarjeta / Card', bank_transfer: 'Transferencia / Bank transfer', zelle: 'Zelle', other: 'Otro / Other', stripe: 'Stripe' };
  return map[m] || (m || '—');
}
function siteUrl() { return String(process.env.PUBLIC_SITE_URL || '').replace(/\/+$/, ''); }
function replyTo() { return process.env.EMAIL_REPLY_TO || ''; }
/* Logo oficial servido por URL pública ESTABLE (PUBLIC_SITE_URL): nunca base64
   ni ruta local, y no se adjunta. En Production PUBLIC_SITE_URL debe ser el
   dominio canónico, no una URL de Preview. El QR sigue yendo como adjunto. */
function logoUrl() { const u = siteUrl(); return u ? (u + '/assets/img/logo.png') : ''; }

/* ---------------- envoltorio HTML ---------------- */
function shell(title, innerHtml) {
  return '<!doctype html><html><head><meta charset="utf-8">'
    + '<meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<title>' + esc(title) + '</title></head>'
    + '<body style="margin:0;padding:0;background:' + PAPER + ';">'
    + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:' + PAPER + ';padding:24px 12px;">'
    + '<tr><td align="center">'
    + '<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border:1px solid ' + LINE + ';border-radius:12px;overflow:hidden;font-family:Helvetica,Arial,sans-serif;">'
    /* Encabezado en TABLA (no flex/background-image): logo por <img> real +
       texto. El texto queda visible aunque la imagen no cargue; el alt lleva
       la marca. Compatible con Outlook desktop y móvil (usa width/height y
       valign en atributos, no solo CSS). */
    + '<tr><td style="background:' + INK + ';padding:18px 26px;">'
    + '<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>'
    + (logoUrl()
        ? ('<td valign="middle" style="vertical-align:middle;padding-right:14px;">'
           + '<img src="' + esc(logoUrl()) + '" alt="' + esc(BRAND) + '" width="50" height="50" '
           + 'style="display:block;width:50px;height:50px;border-radius:50%;background:' + PAPER + ';border:0;outline:none;text-decoration:none;">'
           + '</td>')
        : '')
    + '<td valign="middle" style="vertical-align:middle;">'
    + '<div style="color:' + PAPER + ';font-size:19px;font-weight:700;letter-spacing:.02em;">' + BRAND + '</div>'
    + '<div style="color:' + GOLD + ';font-size:12px;letter-spacing:.14em;text-transform:uppercase;margin-top:4px;">San Cristóbal · Galápagos</div>'
    + '</td>'
    + '</tr></table>'
    + '</td></tr>'
    + '<tr><td style="padding:26px;color:' + INK + ';font-size:15px;line-height:1.6;">' + innerHtml + '</td></tr>'
    + '<tr><td style="background:' + PAPER + ';padding:18px 26px;border-top:1px solid ' + LINE + ';color:' + SOFT + ';font-size:12px;line-height:1.6;">'
    + (replyTo() ? ('Contact / Contacto: <a href="mailto:' + esc(replyTo()) + '" style="color:' + INK + ';">' + esc(replyTo()) + '</a><br>') : '')
    + (siteUrl() ? ('<a href="' + esc(siteUrl()) + '" style="color:' + INK + ';">' + esc(siteUrl()) + '</a>') : '')
    + '</td></tr></table></td></tr></table></body></html>';
}
function h1(en, es) {
  return '<div style="font-size:22px;font-weight:700;color:' + INK + ';margin:0 0 4px;">' + esc(en) + '</div>'
    + '<div style="font-size:15px;color:' + SOFT + ';margin:0 0 20px;">' + esc(es) + '</div>';
}
function rows(pairs) {
  return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ' + LINE + ';border-radius:8px;overflow:hidden;margin:6px 0 18px;">'
    + pairs.filter(Boolean).map(function (p, i) {
      return '<tr style="background:' + (i % 2 ? '#faf8f3' : '#ffffff') + ';">'
        + '<td style="padding:9px 14px;color:' + SOFT + ';font-size:12px;text-transform:uppercase;letter-spacing:.06em;white-space:nowrap;">' + esc(p[0]) + '</td>'
        + '<td style="padding:9px 14px;color:' + INK + ';font-weight:600;">' + p[1] + '</td></tr>';
    }).join('') + '</table>';
}
function para(en, es) {
  return '<p style="margin:0 0 6px;color:' + INK + ';">' + esc(en) + '</p>'
    + '<p style="margin:0 0 18px;color:' + SOFT + ';">' + esc(es) + '</p>';
}
/* Bloque del QR: imagen inline por CID cuando el cliente lo soporta,
   más el adjunto y la URL de respaldo, que siempre están disponibles. */
function qrBlock(qrUrl, cid) {
  return '<div style="text-align:center;border:1px solid ' + LINE + ';border-radius:10px;padding:18px;margin:6px 0 18px;background:#faf8f3;">'
    + (cid ? '<img src="cid:' + esc(cid) + '" alt="QR" width="220" style="display:block;margin:0 auto 12px;width:220px;max-width:100%;height:auto;">' : '')
    + '<div style="font-weight:700;color:' + INK + ';margin-bottom:2px;">Show this QR code to the Hook Adventure team on the day of your tour.</div>'
    + '<div style="color:' + SOFT + ';margin-bottom:12px;">Muestra este código QR al equipo de Hook Adventure el día de tu tour.</div>'
    + '<div style="color:' + SOFT + ';font-size:12px;">The QR image is also attached to this email. / La imagen del QR también va adjunta.</div>'
    + '<div style="margin-top:10px;word-break:break-all;font-size:12px;"><a href="' + esc(qrUrl) + '" style="color:' + INK + ';">' + esc(qrUrl) + '</a></div>'
    + '</div>';
}
function adminLink() {
  const u = siteUrl();
  return u ? ('<p style="margin:14px 0 0;"><a href="' + esc(u) + '/admin.html" style="background:' + GOLD + ';color:' + INK + ';padding:11px 20px;border-radius:6px;text-decoration:none;font-weight:700;display:inline-block;">Abrir panel</a></p>') : '';
}

/* ---------------- datos comunes ---------------- */
function bookingPairs(b, opts) {
  opts = opts || {};
  const out = [
    ['Booking code / Código', esc(b.booking_code)],
    ['Tour', esc(b.tour_name)],
    ['Date / Fecha', esc(b.booking_date)],
    ['Guests / Pax', esc(b.guests)]
  ];
  if (opts.name) out.push(['Name / Nombre', esc(b.customer_name)]);
  if (opts.amount && b.amount_cents != null) out.push(['Total', esc(money(b.amount_cents, b.currency))]);
  if (opts.method && b.payment_method) out.push(['Payment / Pago', esc(methodLabel(b.payment_method))]);
  return out;
}
function textBlock(lines) { return lines.filter(function (l) { return l != null; }).join('\n'); }

/* =====================================================================
   PLANTILLAS
   ===================================================================== */

/* --- 1. Cliente: reserva web pagada (con QR) --- */
function customerBookingConfirmation(b, ctx) {
  ctx = ctx || {};
  const subject = 'Your Galápagos booking is confirmed — ' + (b.booking_code || '');
  const html = shell(subject,
    h1('Booking confirmed', 'Reserva confirmada')
    + para('Thank you, ' + (b.customer_name || '') + '. Your payment was received and your booking is confirmed.',
           'Gracias, ' + (b.customer_name || '') + '. Recibimos tu pago y tu reserva está confirmada.')
    + rows(bookingPairs(b, { name: true, amount: true }))
    + (ctx.qrUrl ? qrBlock(ctx.qrUrl, ctx.cid) : '')
    + para('See you in San Cristóbal!', '¡Nos vemos en San Cristóbal!'));
  const text = textBlock([
    'BOOKING CONFIRMED / RESERVA CONFIRMADA', '',
    'Booking code / Código: ' + (b.booking_code || ''),
    'Tour: ' + (b.tour_name || ''),
    'Date / Fecha: ' + (b.booking_date || ''),
    'Guests / Pax: ' + (b.guests || ''),
    'Total: ' + money(b.amount_cents, b.currency), '',
    ctx.qrUrl ? 'Show this QR code to the Hook Adventure team on the day of your tour.' : null,
    ctx.qrUrl ? 'Muestra este código QR al equipo de Hook Adventure el día de tu tour.' : null,
    ctx.qrUrl ? ctx.qrUrl : null, '',
    replyTo() ? ('Contact / Contacto: ' + replyTo()) : null,
    siteUrl() || null
  ]);
  return { subject: subject, html: html, text: text };
}

/* --- 2. Interno: nueva reserva web pagada --- */
function ownerBookingNotification(b) {
  const subject = 'Nueva reserva pagada — ' + (b.booking_code || '') + ' — ' + (b.tour_name || '');
  const html = shell(subject,
    h1('Nueva reserva pagada', 'Canal: web · Stripe')
    + rows([
      ['Código', esc(b.booking_code)],
      ['Cliente', esc(b.customer_name)],
      ['Email', esc(b.customer_email || '—')],
      ['Teléfono', esc(b.customer_phone || '—')],
      ['Tour', esc(b.tour_name)],
      ['Fecha', esc(b.booking_date)],
      ['Pax', esc(b.guests)],
      ['Monto', esc(money(b.amount_cents, b.currency))],
      ['Canal', esc(b.sales_channel || 'web')],
      ['Pagado', esc(b.paid_at || '—')]
    ])
    + adminLink());
  const text = textBlock([
    'NUEVA RESERVA PAGADA', '',
    'Código: ' + (b.booking_code || ''),
    'Cliente: ' + (b.customer_name || ''),
    'Email: ' + (b.customer_email || '—'),
    'Teléfono: ' + (b.customer_phone || '—'),
    'Tour: ' + (b.tour_name || ''),
    'Fecha: ' + (b.booking_date || ''),
    'Pax: ' + (b.guests || ''),
    'Monto: ' + money(b.amount_cents, b.currency),
    'Canal: ' + (b.sales_channel || 'web'),
    'Pagado: ' + (b.paid_at || '—'), '',
    siteUrl() ? (siteUrl() + '/admin.html') : null
  ]);
  return { subject: subject, html: html, text: text };
}

/* --- 3. Cliente: cotización recibida (sin QR) --- */
function customerQuoteAcknowledgement(b, ctx) {
  const subject = 'We received your request — ' + (b.booking_code || '');
  /* Código de descuento validado en la solicitud (p. ej. HOOK20): se confirma
     al cliente que su cotización lo incluirá. */
  const qd = ctx && ctx.quoteDiscount;
  const qdEn = qd ? ('Your discount code ' + qd.code + ' (' + qd.percent + '% off) is saved on this request — your quote will include it.') : null;
  const qdEs = qd ? ('Tu código de descuento ' + qd.code + ' (' + qd.percent + '% de descuento) quedó registrado en esta solicitud: tu cotización lo incluirá.') : null;
  const html = shell(subject,
    h1('Request received', 'Solicitud recibida')
    + para('Thank you, ' + (b.customer_name || '') + '. We received your request and our team will contact you shortly with a personalized quote.',
           'Gracias, ' + (b.customer_name || '') + '. Recibimos tu solicitud y nuestro equipo te contactará en breve con una cotización personalizada.')
    + (qd ? para(qdEn, qdEs) : '')
    + rows(bookingPairs(b, { name: true }))
    + para('This is not a confirmed or paid booking yet.',
           'Esta solicitud todavía no es una reserva confirmada ni pagada.'));
  const text = textBlock([
    'REQUEST RECEIVED / SOLICITUD RECIBIDA', '',
    'Booking code / Código: ' + (b.booking_code || ''),
    'Tour: ' + (b.tour_name || ''),
    'Date / Fecha: ' + (b.booking_date || ''),
    'Guests / Pax: ' + (b.guests || ''), '',
    qdEn, qdEs, qd ? '' : null,
    'This is not a confirmed or paid booking yet.',
    'Esta solicitud todavía no es una reserva confirmada ni pagada.', '',
    replyTo() ? ('Contact / Contacto: ' + replyTo()) : null
  ]);
  return { subject: subject, html: html, text: text };
}

/* --- 4. Interno: nueva cotización --- */
function ownerQuoteNotification(b) {
  const subject = 'Nueva solicitud de cotización — ' + (b.booking_code || '');
  const html = shell(subject,
    h1('Nueva solicitud de cotización', 'Requiere respuesta del equipo')
    + rows([
      ['Código', esc(b.booking_code)],
      ['Cliente', esc(b.customer_name)],
      ['Email', esc(b.customer_email || '—')],
      ['Teléfono', esc(b.customer_phone || '—')],
      ['Experiencia', esc(b.tour_name)],
      ['Fecha', esc(b.booking_date)],
      ['Pax', esc(b.guests)],
      b.notes ? ['Notas', esc(b.notes)] : null
    ])
    + adminLink());
  const text = textBlock([
    'NUEVA SOLICITUD DE COTIZACIÓN', '',
    'Código: ' + (b.booking_code || ''),
    'Cliente: ' + (b.customer_name || ''),
    'Email: ' + (b.customer_email || '—'),
    'Teléfono: ' + (b.customer_phone || '—'),
    'Experiencia: ' + (b.tour_name || ''),
    'Fecha: ' + (b.booking_date || ''),
    'Pax: ' + (b.guests || ''),
    b.notes ? ('Notas: ' + b.notes) : null, '',
    siteUrl() ? (siteUrl() + '/admin.html') : null
  ]);
  return { subject: subject, html: html, text: text };
}

/* --- 5. Cliente: venta directa de agencia (con QR, sin mencionar Stripe) --- */
function customerAgencyConfirmation(b, ctx) {
  ctx = ctx || {};
  const subject = 'Your booking is confirmed — ' + (b.booking_code || '');
  const html = shell(subject,
    h1('Booking confirmed', 'Reserva confirmada')
    + para('Thank you, ' + (b.customer_name || '') + '. Your booking has been recorded and your payment was received.',
           'Gracias, ' + (b.customer_name || '') + '. Tu reserva quedó registrada y tu pago fue recibido.')
    + rows(bookingPairs(b, { name: true, amount: true, method: true }))
    + (ctx.qrUrl ? qrBlock(ctx.qrUrl, ctx.cid) : '')
    + para('See you in San Cristóbal!', '¡Nos vemos en San Cristóbal!'));
  const text = textBlock([
    'BOOKING CONFIRMED / RESERVA CONFIRMADA', '',
    'Booking code / Código: ' + (b.booking_code || ''),
    'Tour: ' + (b.tour_name || ''),
    'Date / Fecha: ' + (b.booking_date || ''),
    'Guests / Pax: ' + (b.guests || ''),
    'Total: ' + money(b.amount_cents, b.currency),
    'Payment / Pago: ' + methodLabel(b.payment_method), '',
    ctx.qrUrl ? 'Show this QR code to the Hook Adventure team on the day of your tour.' : null,
    ctx.qrUrl ? 'Muestra este código QR al equipo de Hook Adventure el día de tu tour.' : null,
    ctx.qrUrl ? ctx.qrUrl : null, '',
    replyTo() ? ('Contact / Contacto: ' + replyTo()) : null
  ]);
  return { subject: subject, html: html, text: text };
}

/* --- 6. Interno: venta directa registrada --- */
function ownerAgencyNotification(b) {
  const subject = 'Venta directa registrada — ' + (b.booking_code || '') + ' — ' + (b.created_by_name || '');
  const html = shell(subject,
    h1('Venta directa registrada', 'Canal: agencia')
    + rows([
      ['Código', esc(b.booking_code)],
      ['Cliente', esc(b.customer_name)],
      ['Teléfono', esc(b.customer_phone || '—')],
      ['Email', esc(b.customer_email || '—')],
      ['Tour / destino', esc(b.tour_name)],
      ['Fecha', esc(b.booking_date)],
      ['Pax', esc(b.guests)],
      ['Monto', esc(money(b.amount_cents, b.currency))],
      ['Método', esc(methodLabel(b.payment_method))],
      ['Vendido', esc(b.sold_at || '—')],
      ['Registró', esc(b.created_by_name || '—')]
    ])
    + adminLink());
  const text = textBlock([
    'VENTA DIRECTA REGISTRADA', '',
    'Código: ' + (b.booking_code || ''),
    'Cliente: ' + (b.customer_name || ''),
    'Teléfono: ' + (b.customer_phone || '—'),
    'Email: ' + (b.customer_email || '—'),
    'Tour / destino: ' + (b.tour_name || ''),
    'Fecha: ' + (b.booking_date || ''),
    'Pax: ' + (b.guests || ''),
    'Monto: ' + money(b.amount_cents, b.currency),
    'Método: ' + methodLabel(b.payment_method),
    'Vendido: ' + (b.sold_at || '—'),
    'Registró: ' + (b.created_by_name || '—'), '',
    siteUrl() ? (siteUrl() + '/admin.html') : null
  ]);
  return { subject: subject, html: html, text: text };
}

/* Botón de acción reutilizable (sin JS, compatible con clientes de correo). */
function ctaButton(url, label) {
  if (!url) return '';
  return '<p style="margin:16px 0 8px;"><a href="' + esc(url) + '" style="background:' + GOLD + ';color:' + INK + ';padding:12px 22px;border-radius:6px;text-decoration:none;font-weight:700;display:inline-block;">' + esc(label) + '</a></p>';
}
function connectionCityLabel(v) {
  const map = { quito: 'Quito', guayaquil: 'Guayaquil', either: 'Cualquiera / Either', connection_tbd: 'Por definir / TBD' };
  return map[v] || (v || '—');
}

/* Tipo de formulario: tours y pesca solo preguntan comida y alergias;
   paquetes y la expedición piden los datos de viaje. Hook Adventure NO
   compra boletos aéreos: ningún correo al cliente habla de vuelos. */
function isTourIntake(b) { return intakeKind(b && b.tour_id) === 'tour'; }
function yesNo(v) { return v === true ? 'Sí' : (v === false ? 'No' : '—'); }

/* --- 7. Cliente: invitación al formulario (sin QR) --- */
function customerPassengerFormInvitation(b, ctx) {
  ctx = ctx || {};
  const url = ctx.formUrl || (siteUrl() ? siteUrl() + '/passengers.html' : '');
  const tour = isTourIntake(b);
  const name = b.customer_name || '';
  const subject = (tour ? 'Any food allergies? — ' : 'Complete your passenger details — ') + (b.booking_code || '');
  const introEn = tour
    ? 'Thank you, ' + name + '. So we can take good care of you on your tour, let us know if anyone in your group has a food allergy or something they don\'t eat.'
    : 'Thank you, ' + name + '. To organize your trip (hotels, transfers and boats), please complete each passenger\'s details. If you wish, you can also ask us for a stay in Quito or Guayaquil and for us to pick you up there.';
  const introEs = tour
    ? 'Gracias, ' + name + '. Para atenderte bien en tu tour, cuéntanos si alguien de tu grupo tiene alguna alergia o algo que no come.'
    : 'Gracias, ' + name + '. Para organizar tu viaje (hoteles, traslados y lanchas), completa los datos de cada pasajero. Si deseas, también puedes pedirnos estadía en Quito o Guayaquil y que te recojamos allá.';
  const button = tour ? 'Answer / Responder' : 'Complete passenger details / Completar datos';
  const html = shell(subject,
    (tour ? h1('Any food allergies?', '¿Alguna alergia o algo que no comen?') : h1('Complete your passenger details', 'Completa los datos de tus pasajeros'))
    + para(introEn, introEs)
    + rows(bookingPairs(b, { name: true }))
    + ctaButton(url, button)
    + para('This secure link is personal to your booking — please do not share it.',
           'Este enlace seguro es personal de tu reserva — por favor no lo compartas.'));
  const text = textBlock([
    tour ? 'ANY FOOD ALLERGIES? / ¿ALGUNA ALERGIA O ALGO QUE NO COMEN?' : 'COMPLETE YOUR PASSENGER DETAILS / COMPLETA LOS DATOS DE TUS PASAJEROS', '',
    introEn, introEs, '',
    'Booking code / Código: ' + (b.booking_code || ''),
    'Tour: ' + (b.tour_name || ''),
    'Date / Fecha: ' + (b.booking_date || ''),
    'Guests / Pax: ' + (b.guests || ''), '',
    url ? ('Open your secure form / Abre tu formulario seguro: ' + url) : null, '',
    'This secure link is personal to your booking — please do not share it.',
    'Este enlace seguro es personal de tu reserva — por favor no lo compartas.'
  ]);
  return { subject: subject, html: html, text: text };
}

/* --- 8. Interno: formulario recibido (sin documentos) --- */
function ownerPassengerFormSubmitted(b, ctx) {
  ctx = ctx || {};
  const form = ctx.form || {};
  const tour = isTourIntake(b);
  const pairs = [
    ['Tipo', tour ? 'Tour' : 'Paquete'],
    ['Código', esc(b.booking_code)],
    ['Cliente', esc(b.customer_name)],
    ['Tour', esc(b.tour_name)],
    ['Fecha', esc(b.booking_date)],
    ['Pax', esc(b.guests)]
  ];
  const lines = [];
  if (!tour) {
    const stay = form.mainland_stay_requested === true
      ? ('Sí' + (form.preferred_connection_city ? ', ' + connectionCityLabel(form.preferred_connection_city) : ''))
      : yesNo(form.mainland_stay_requested);
    const sc = [form.sc_arrival_date, form.sc_arrival_time, form.sc_arrival_flight].filter(Boolean).join(' · ') || 'Por confirmar';
    pairs.push(['Estadía en Quito/Guayaquil', esc(stay)]);
    pairs.push(['Llegada a San Cristóbal', esc(sc)]);
    lines.push('Estadía en Quito/Guayaquil: ' + stay, 'Llegada a San Cristóbal: ' + sc);
  }
  const subject = (tour ? 'Formulario de tour recibido — ' : 'Formulario de pasajeros recibido — ') + (b.booking_code || '');
  const html = shell(subject,
    h1(tour ? 'Formulario de tour recibido' : 'Formulario de pasajeros recibido', 'Requiere revisión del equipo')
    + rows(pairs)
    + '<p style="margin:0 0 12px;color:' + SOFT + ';">Por seguridad, este correo no incluye números de documento. Abre el panel para revisar el expediente completo.</p>'
    + adminLink());
  const text = textBlock([
    (tour ? 'FORMULARIO DE TOUR RECIBIDO' : 'FORMULARIO DE PASAJEROS RECIBIDO'), '',
    'Tipo: ' + (tour ? 'Tour' : 'Paquete'),
    'Código: ' + (b.booking_code || ''),
    'Cliente: ' + (b.customer_name || ''),
    'Tour: ' + (b.tour_name || ''),
    'Fecha: ' + (b.booking_date || ''),
    'Pax: ' + (b.guests || '')
  ].concat(lines).concat([
    '',
    'Por seguridad, este correo no incluye números de documento.',
    siteUrl() ? (siteUrl() + '/admin.html') : null
  ]));
  return { subject: subject, html: html, text: text };
}

/* --- 9. Cliente: se solicitan cambios en el formulario --- */
function customerPassengerFormChangesRequested(b, ctx) {
  ctx = ctx || {};
  const url = ctx.formUrl || (siteUrl() ? siteUrl() + '/passengers.html' : '');
  const tour = isTourIntake(b);
  const note = ctx.note
    ? ('<p style="margin:0 0 10px;color:' + INK + ';"><strong>' + esc(ctx.note) + '</strong></p>')
    : '';
  const subject = 'We need a few changes — ' + (b.booking_code || '');
  const html = shell(subject,
    h1('We need a few changes', 'Necesitamos algunos cambios')
    + para('Thank you for your answers, ' + (b.customer_name || '') + '. Please review and update ' + (tour ? 'your details' : 'the passenger details') + ' using your secure link.',
           'Gracias por enviar tus respuestas, ' + (b.customer_name || '') + '. Por favor revisa y actualiza ' + (tour ? 'tus datos' : 'los datos de los pasajeros') + ' con tu enlace seguro.')
    + note
    + rows(bookingPairs(b, { name: true }))
    + ctaButton(url, 'Update details / Actualizar datos'));
  const text = textBlock([
    'WE NEED A FEW CHANGES / NECESITAMOS ALGUNOS CAMBIOS', '',
    ctx.note ? ('Note / Nota: ' + ctx.note) : null,
    'Booking code / Código: ' + (b.booking_code || ''), '',
    url ? ('Update your details / Actualiza tus datos: ' + url) : null
  ]);
  return { subject: subject, html: html, text: text };
}

/* --- 10. Cliente: formulario completado --- */
function customerPassengerFormCompleted(b) {
  const tour = isTourIntake(b);
  const en = tour
    ? 'Thank you. We received your answers and will keep them in mind on your tour.'
    : 'Thank you. We received the information for all passengers. We will use it to organize your trip.';
  const es = tour
    ? 'Gracias. Recibimos tus respuestas y las tendremos en cuenta en tu tour.'
    : 'Gracias. Recibimos los datos de todos los pasajeros. Con ellos organizamos tu viaje.';
  const subject = (tour ? 'Answers received — ' : 'All passenger details received — ') + (b.booking_code || '');
  const html = shell(subject,
    h1('Thank you — all set', 'Gracias — todo listo')
    + para(en, es)
    + rows(bookingPairs(b, { name: true })));
  const text = textBlock([
    tour ? 'ANSWERS RECEIVED / RESPUESTAS RECIBIDAS' : 'ALL PASSENGER DETAILS RECEIVED / DATOS DE PASAJEROS RECIBIDOS', '',
    en, es, '',
    'Booking code / Código: ' + (b.booking_code || '')
  ]);
  return { subject: subject, html: html, text: text };
}

/* ---------------- registro ---------------- */
/* --- 11. Cliente: recordatorio pre-viaje (7 / 5 / 3 / 1 / 0 días) ---
   Una sola plantilla parametrizada por la etapa. El texto en español es el
   que fijó el owner e indica SIEMPRE cuántos días faltan; el día 0 cambia
   de tono. Se adjunta el QR y se incluye lo que EXISTA del viaje (vuelos,
   hotel, punto de encuentro, horarios, contactos, documentos): lo que no
   está, no se inventa — sencillamente no aparece. */
function buildPretripReminder(days) {
  return function (b, ctx) {
    ctx = ctx || {};
    const c = reminders.copyFor(days);
    const subject = c.subjectEn + ' — ' + (b.booking_code || '');

    const facts = reminders.tripFacts(b, ctx).map(function (f) {
      return [f.en + ' / ' + f.es, esc(f.value)];
    });

    const html = shell(subject,
      h1(c.en, c.es)
      + para('Hello ' + (b.customer_name || '') + ', here is everything we have ready for your trip.',
             'Hola ' + (b.customer_name || '') + ', esto es todo lo que tenemos listo para tu viaje.')
      + rows(facts)
      + (ctx.qrUrl ? qrBlock(ctx.qrUrl, ctx.cid) : '')
      + (ctx.notes ? para(String(ctx.notes), String(ctx.notes)) : '')
      + para('If anything has changed, reply to this email and we will help you.',
             'Si algo cambió, responde a este correo y te ayudamos.'));

    const text = textBlock([
      c.en.toUpperCase(), c.es.toUpperCase(), '',
      'Booking code / Código: ' + (b.booking_code || ''),
      'Tour: ' + (b.tour_name || ''),
      'Date / Fecha: ' + (b.booking_date || ''),
      'Guests / Pax: ' + (b.guests || ''),
      ctx.flights ? ('Flights / Vuelos: ' + ctx.flights) : null,
      ctx.hotel ? ('Hotel: ' + ctx.hotel) : null,
      ctx.meetingPoint ? ('Meeting point / Punto de encuentro: ' + ctx.meetingPoint) : null,
      ctx.schedule ? ('Schedule / Horario: ' + ctx.schedule) : null,
      ctx.contact ? ('Contact / Contacto: ' + ctx.contact) : null,
      ctx.documents ? ('Documents / Documentos: ' + ctx.documents) : null,
      ctx.qrUrl ? ('QR: ' + ctx.qrUrl) : null, '',
      'If anything has changed, reply to this email. / Si algo cambió, responde a este correo.'
    ]);
    return { subject: subject, html: html, text: text };
  };
}

/* --- 12. Cliente: mensaje enviado A MANO desde la reserva ---
   Reenvío de QR o confirmación, envío de tickets aéreos, vouchers de hotel,
   itinerarios, instrucciones o aviso de un cambio. Va FUERA del registro
   idempotente de email_notifications (que existe para que un correo
   transaccional no se duplique nunca): estos envíos SÍ pueden repetirse a
   voluntad del owner y se anotan en booking_communications. */
const MESSAGE_TITLES = {
  qr_resend: ['Your QR code', 'Tu código QR'],
  confirmation_resend: ['Your booking confirmation', 'Tu confirmación de reserva'],
  air_ticket: ['Your flight tickets', 'Tus tickets aéreos'],
  hotel_voucher: ['Your hotel voucher', 'Tu voucher de hotel'],
  itinerary: ['Your itinerary', 'Tu itinerario'],
  instructions: ['Instructions for your trip', 'Instrucciones para tu viaje'],
  change_notice: ['An update about your booking', 'Una actualización de tu reserva'],
  reminder_manual: ['A reminder about your trip', 'Un recordatorio de tu viaje'],
  other: ['A message about your booking', 'Un mensaje sobre tu reserva']
};

function messageTitle(type) { return MESSAGE_TITLES[type] || MESSAGE_TITLES.other; }

function bookingMessage(b, ctx) {
  ctx = ctx || {};
  const t = messageTitle(ctx.messageType);
  const subject = t[0] + ' — ' + (b.booking_code || '');
  const note = ctx.note ? String(ctx.note) : '';

  const html = shell(subject,
    h1(t[0], t[1])
    + para('Hello ' + (b.customer_name || '') + ',', 'Hola ' + (b.customer_name || '') + ',')
    + rows(bookingPairs(b, {}))
    + (note ? '<p style="margin:0 0 18px;color:' + INK + ';white-space:pre-wrap;">' + esc(note) + '</p>' : '')
    + (ctx.documentUrl ? ctaButton(ctx.documentUrl, ctx.documentLabel || 'Open document / Abrir documento') : '')
    + (ctx.qrUrl ? qrBlock(ctx.qrUrl, ctx.cid) : '')
    + para('If you have any questions, just reply to this email.',
           'Si tienes alguna duda, responde a este correo.'));

  const text = textBlock([
    t[0].toUpperCase() + ' / ' + t[1].toUpperCase(), '',
    'Booking code / Código: ' + (b.booking_code || ''),
    'Tour: ' + (b.tour_name || ''),
    'Date / Fecha: ' + (b.booking_date || ''), '',
    note || null,
    ctx.documentUrl ? ((ctx.documentLabel || 'Document / Documento') + ': ' + ctx.documentUrl) : null,
    ctx.qrUrl ? ('QR: ' + ctx.qrUrl) : null, '',
    'If you have any questions, just reply to this email. / Si tienes dudas, responde a este correo.'
  ]);
  return { subject: subject, html: html, text: text };
}

const TEMPLATES = {
  customer_booking_confirmation: { build: customerBookingConfirmation, qr: true },
  owner_booking_notification: { build: ownerBookingNotification, qr: false },
  customer_quote_acknowledgement: { build: customerQuoteAcknowledgement, qr: false },
  owner_quote_notification: { build: ownerQuoteNotification, qr: false },
  customer_agency_confirmation: { build: customerAgencyConfirmation, qr: true },
  owner_agency_notification: { build: ownerAgencyNotification, qr: false },
  customer_passenger_form_invitation: { build: customerPassengerFormInvitation, qr: false },
  owner_passenger_form_submitted: { build: ownerPassengerFormSubmitted, qr: false },
  customer_passenger_form_changes_requested: { build: customerPassengerFormChangesRequested, qr: false },
  customer_passenger_form_completed: { build: customerPassengerFormCompleted, qr: false },
  /* Recordatorios pre-viaje: 7, 5, 3, 1 y 0 días antes. Llevan QR adjunto. */
  pretrip_reminder_d7: { build: buildPretripReminder(7), qr: true },
  pretrip_reminder_d5: { build: buildPretripReminder(5), qr: true },
  pretrip_reminder_d3: { build: buildPretripReminder(3), qr: true },
  pretrip_reminder_d1: { build: buildPretripReminder(1), qr: true },
  pretrip_reminder_d0: { build: buildPretripReminder(0), qr: true }
};

/* Plantillas del depósito 30 % (módulo aparte; helpers inyectados para evitar require circular). */
Object.assign(TEMPLATES, buildDepositTemplates({ shell, h1, rows, para, ctaButton, money, esc, textBlock, bookingPairs, replyTo, siteUrl, qrBlock, adminLink, methodLabel }));

module.exports = { TEMPLATES, esc, money, methodLabel, bookingMessage, MESSAGE_TITLES };

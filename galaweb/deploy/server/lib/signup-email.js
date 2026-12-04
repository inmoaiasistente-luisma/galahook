'use strict';

/* =========================================================
   Galápagos Hook Adventure — correo de confirmación de inscripción
   ---------------------------------------------------------
   Doble confirmación: el correo lleva un botón a /inscripcion#t=…
   (el token va en el fragmento; la página hace el POST) y el enlace
   de baja /baja#t=…, más la dirección física exigida por CAN-SPAM.
   Bilingüe según el idioma guardado en la inscripción.

   Usa getResend()/getMailConfig() directamente (no el "ledger" de
   correos de reservas: esto no pertenece a ninguna reserva).
   NUNCA lanza: un fallo de envío se registra y se informa por retorno.
   ========================================================= */

const { getResend, getMailConfig } = require('./resend');
const { logServer, isEmail, normalizeEmail } = require('./http');
const { confirmUrl, unsubUrl } = require('./subscribers');

const BRAND = 'Galápagos Hook Adventure';
const ADDRESS = '12515 Lake Square Cir, Orlando, FL 32821';
const INK = '#11302f', GOLD = '#cf9f54', PAPER = '#fbf8f1', SOFT = '#3c534f', LINE = '#e2ddd0';

function esc(v) {
  return String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
/* El nombre se escribe en el cuerpo del correo: fuera caracteres de control. */
function cleanName(v) { return String(v == null ? '' : v).replace(/[\x00-\x1f\x7f]/g, '').trim(); }

const COPY = {
  es: {
    subject: 'Confirma tu inscripción — Galápagos Hook Adventure',
    title: 'Confirma tu inscripción',
    hello: function (n) { return n ? 'Hola ' + n + ',' : 'Hola,'; },
    body: 'Recibimos tu solicitud para recibir promociones y novedades de Galápagos Hook Adventure por correo. Para activarla, confirma tu correo con el botón de abajo.',
    button: 'Confirmar mi correo',
    ignore: 'Si no fuiste tú, ignora este mensaje: no recibirás nada y borraremos la solicitud en 30 días.',
    unsub: 'Darme de baja',
    unsubLead: '¿Ya no quieres recibir nuestros correos?',
    altLink: 'Si el botón no funciona, copia este enlace en tu navegador:'
  },
  en: {
    subject: 'Confirm your sign-up — Galápagos Hook Adventure',
    title: 'Confirm your sign-up',
    hello: function (n) { return n ? 'Hi ' + n + ',' : 'Hi,'; },
    body: 'We received your request to get promotions and news from Galápagos Hook Adventure by email. To activate it, confirm your email with the button below.',
    button: 'Confirm my email',
    ignore: 'If this was not you, just ignore this message: you will not receive anything and we will delete the request in 30 days.',
    unsub: 'Unsubscribe',
    unsubLead: 'Do not want our emails anymore?',
    altLink: 'If the button does not work, copy this link into your browser:'
  }
};

/** @param {{id:string,email:string,name?:string,lang?:string}} sub */
function buildSignupConfirmEmail(sub) {
  const c = COPY[sub.lang === 'en' ? 'en' : 'es'];
  const name = cleanName(sub.name);
  const confirm = confirmUrl(sub.id);
  const unsub = unsubUrl(sub.id);
  const html = '<!doctype html><html><head><meta charset="utf-8">'
    + '<meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(c.title) + '</title></head>'
    + '<body style="margin:0;padding:0;background:' + PAPER + ';">'
    + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:' + PAPER + ';padding:24px 12px;"><tr><td align="center">'
    + '<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border:1px solid ' + LINE + ';border-radius:12px;overflow:hidden;font-family:Helvetica,Arial,sans-serif;">'
    + '<tr><td style="background:' + INK + ';padding:18px 26px;"><div style="color:' + PAPER + ';font-size:19px;font-weight:700;">' + esc(BRAND) + '</div>'
    + '<div style="color:' + GOLD + ';font-size:12px;letter-spacing:.14em;text-transform:uppercase;margin-top:4px;">San Cristóbal · Galápagos</div></td></tr>'
    + '<tr><td style="padding:26px;color:' + INK + ';font-size:15px;line-height:1.6;">'
    + '<div style="font-size:22px;font-weight:700;margin:0 0 14px;">' + esc(c.title) + '</div>'
    + '<p style="margin:0 0 10px;">' + esc(c.hello(name)) + '</p>'
    + '<p style="margin:0 0 20px;">' + esc(c.body) + '</p>'
    + '<p style="margin:0 0 20px;"><a href="' + esc(confirm) + '" style="display:inline-block;background:' + INK + ';color:' + PAPER + ';text-decoration:none;font-weight:700;padding:13px 26px;border-radius:8px;">' + esc(c.button) + '</a></p>'
    + '<p style="margin:0 0 6px;color:' + SOFT + ';font-size:13px;">' + esc(c.altLink) + '</p>'
    + '<p style="margin:0 0 20px;font-size:12px;word-break:break-all;"><a href="' + esc(confirm) + '" style="color:' + INK + ';">' + esc(confirm) + '</a></p>'
    + '<p style="margin:0 0 6px;color:' + SOFT + ';font-size:13px;">' + esc(c.ignore) + '</p>'
    + '<p style="margin:14px 0 0;color:' + SOFT + ';font-size:13px;">' + esc(c.unsubLead) + ' <a href="' + esc(unsub) + '" style="color:' + INK + ';">' + esc(c.unsub) + '</a></p>'
    + '</td></tr>'
    + '<tr><td style="padding:14px 26px;border-top:1px solid ' + LINE + ';color:' + SOFT + ';font-size:12px;">' + esc(BRAND) + ' · ' + esc(ADDRESS) + '</td></tr>'
    + '</table></td></tr></table></body></html>';
  const text = c.title + '\n\n' + c.hello(name) + '\n' + c.body + '\n\n' + c.button + ': ' + confirm + '\n\n'
    + c.ignore + '\n\n' + c.unsubLead + ' ' + c.unsub + ': ' + unsub + '\n\n' + BRAND + ' · ' + ADDRESS + '\n';
  return { subject: c.subject, html: html, text: text };
}

/**
 * Envía el correo de confirmación. NUNCA lanza.
 * @returns {Promise<'sent'|'failed'|'no_recipient'>}
 */
async function sendSignupConfirmEmail(sub) {
  try {
    const to = normalizeEmail((sub && sub.email) || '');
    if (!isEmail(to)) return 'no_recipient';
    const cfg = getMailConfig();
    const t = buildSignupConfirmEmail(sub);
    const payload = { from: cfg.from, to: [to], subject: t.subject, html: t.html, text: t.text };
    if (cfg.replyTo) payload.replyTo = cfg.replyTo;
    const resp = await getResend().emails.send(payload);
    if (!resp || resp.error) throw new Error('resend error');
    return 'sent';
  } catch (e) {
    logServer('signup-email', e && e.message);
    return 'failed';
  }
}

module.exports = { sendSignupConfirmEmail, buildSignupConfirmEmail, ADDRESS };

'use strict';

/* =========================================================
   Hook Adventure — inscripciones a promociones (reglas)
   ---------------------------------------------------------
   Validación del formulario público, tokens firmados de
   confirmación/baja, hash de IP y exportación CSV.
   Sin red ni base de datos: lo usan los endpoints (tarea 2),
   el checkout (tarea 5) y el panel del dueño (tarea 6).
   ========================================================= */

const crypto = require('crypto');
const { isEmail, normalizeEmail } = require('./http');
const { sanitizePath } = require('./visit-tracking');

const INTERESTS = ['packages', 'day_tours', 'sport_fishing', 'fishing_expedition', 'diving', 'other'];
/* 'checkout' solo lo escribe el servidor (casilla del pago): el formulario público no puede usarlo. */
const SOURCES = ['footer', 'home', 'popup', 'checkout'];
const PUBLIC_SOURCES = ['footer', 'home', 'popup'];
const LANGS = ['en', 'es'];
const PURPOSES = ['confirm', 'unsub'];
const SIGNUP_CONSENT_VERSION = '2026-12-02';

const NAME_MAX = 120;
const ALLOWED_KEYS = ['name', 'email', 'phone', 'country', 'interests', 'consent_email', 'consent_adult',
  'consent_whatsapp', 'source', 'source_page', 'lang', 'company'];

const INTEREST_LABELS = {
  packages: 'Paquetes',
  day_tours: 'Tours de día',
  sport_fishing: 'Pesca deportiva',
  fishing_expedition: 'Expedición de pesca',
  diving: 'Buceo',
  other: 'Otro'
};

/* Teléfono/WhatsApp: igual que normalizePhone de api/contact-message.js.
   Devuelve "+? dígitos" (7–18 dígitos) o null. */
function normalizePhone(v) {
  if (typeof v !== 'string') return null;
  const trimmed = v.trim();
  if (!trimmed || trimmed.length > 32) return null;
  const hasPlus = trimmed.charAt(0) === '+';
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 18) return null;
  return (hasPlus ? '+' : '') + digits;
}

function fail(code, message) { return { ok: false, code: code, message: message }; }

/** Valida el cuerpo del formulario público. @returns {{ok:true,value:object}|{ok:false,code:string,message:string}} */
function validateSignup(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return fail('INVALID_BODY', 'Invalid JSON body');
  for (const k of Object.keys(body)) {
    if (ALLOWED_KEYS.indexOf(k) === -1) return fail('INVALID_BODY', 'Unexpected field: ' + k);
  }
  // Honeypot: un bot rellena "company"; el endpoint responde {ok:true} sin guardar nada.
  if (typeof body.company === 'string' ? body.company.trim() !== '' : (body.company != null && body.company !== '')) {
    return fail('SPAM', 'Rejected');
  }

  // Sin caracteres de control (saltos de línea, tabuladores…): el nombre acaba en correos y en el CSV.
  const name = typeof body.name === 'string' ? body.name.replace(/[\x00-\x1f\x7f]/g, '').trim() : '';
  if (!name || name.length > NAME_MAX) return fail('INVALID_NAME', 'name must be 1-' + NAME_MAX + ' characters');

  const email = typeof body.email === 'string' ? normalizeEmail(body.email) : '';
  if (!isEmail(email)) return fail('INVALID_EMAIL', 'Invalid email');

  const country = body.country;
  if (typeof country !== 'string' || !/^[A-Z]{2}$/.test(country)) return fail('INVALID_COUNTRY', 'country must be 2 letters A-Z');

  if (!Array.isArray(body.interests) || !body.interests.length) return fail('INVALID_INTERESTS', 'Select at least one interest');
  const interests = [];
  for (const i of body.interests) {
    if (INTERESTS.indexOf(i) === -1) return fail('INVALID_INTERESTS', 'Unknown interest');
    if (interests.indexOf(i) === -1) interests.push(i);
  }

  if (body.consent_email !== true || body.consent_adult !== true) {
    return fail('CONSENT_REQUIRED', 'Email consent and age confirmation are required');
  }

  if (PUBLIC_SOURCES.indexOf(body.source) === -1) return fail('INVALID_SOURCE', 'Invalid source');

  const phone = normalizePhone(typeof body.phone === 'string' ? body.phone : '');
  // WhatsApp/SMS solo cuenta si hay teléfono válido.
  const consentWhatsapp = body.consent_whatsapp === true && phone !== null;

  return {
    ok: true,
    value: {
      name: name,
      email: email,
      phone: phone,
      country: country,
      interests: interests,
      consent_email: true,
      consent_adult: true,
      consent_whatsapp: consentWhatsapp,
      source: body.source,
      source_page: sanitizePath(body.source_page),
      lang: LANGS.indexOf(body.lang) !== -1 ? body.lang : 'es'
    }
  };
}

/* ---------------- tokens de confirmación / baja ---------------- */
function getSecret() {
  const s = process.env.QR_SIGNING_SECRET;
  if (!s) throw new Error('QR_SIGNING_SECRET no está configurada');
  return s;
}
function getPublicSiteUrl() {
  const u = process.env.PUBLIC_SITE_URL;
  if (!u) throw new Error('PUBLIC_SITE_URL no está configurada');
  return String(u).replace(/\/+$/, '');
}
function mac(purpose, id) {
  return crypto.createHmac('sha256', getSecret()).update('subscriber:' + purpose + ':' + id).digest();
}

/** Token = base64url(id) + '.' + base64url(HMAC). @param {'confirm'|'unsub'} purpose */
function signSubscriberToken(id, purpose) {
  if (PURPOSES.indexOf(purpose) === -1) throw new Error('Propósito de token inválido');
  const sid = String(id);
  return Buffer.from(sid).toString('base64url') + '.' + mac(purpose, sid).toString('base64url');
}

/** Verifica firma y formato (no consulta la base). Sin secreto lanza. @returns {string|null} id del suscriptor */
function verifySubscriberToken(token, purpose) {
  getSecret(); // fuera del try: un despliegue sin secreto debe fallar fuerte, no devolver null
  if (PURPOSES.indexOf(purpose) === -1) return null;
  try {
    if (typeof token !== 'string' || token.length < 8 || token.length > 512) return null;
    const dot = token.indexOf('.');
    if (dot < 1 || dot !== token.lastIndexOf('.')) return null;
    const payload = token.slice(0, dot);
    const sigB64 = token.slice(dot + 1);
    const id = Buffer.from(payload, 'base64url').toString('utf8');
    if (!id || Buffer.from(id).toString('base64url') !== payload) return null; // sin variantes no canónicas
    const provided = Buffer.from(sigB64, 'base64url');
    if (provided.toString('base64url') !== sigB64) return null;
    const expected = mac(purpose, id);
    if (provided.length !== expected.length) return null;
    if (!crypto.timingSafeEqual(provided, expected)) return null;
    return id;
  } catch (e) { return null; }
}

/* El token va en el fragmento (#t=), nunca en la query: los escáneres de correo no lo envían al servidor. */
function confirmUrl(id) { return getPublicSiteUrl() + '/inscripcion#t=' + signSubscriberToken(id, 'confirm'); }
function unsubUrl(id) { return getPublicSiteUrl() + '/baja#t=' + signSubscriberToken(id, 'unsub'); }

/** Hash de la IP (nunca se guarda en claro), espacio propio 'signup:'. */
function hashIp(ip) {
  return crypto.createHash('sha256').update('signup:' + String(ip || '')).digest('hex');
}

/* ---------------- exportación CSV ---------------- */
const CSV_HEADER = ['Fecha de inscripción', 'Nombre', 'Correo', 'Teléfono', 'País', 'Intereses', 'WhatsApp', 'Idioma', 'Origen', 'Enlace de baja'];

function csvCell(v) {
  let s = v == null ? '' : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;       // guarda contra inyección de fórmulas
  return '"' + s.replace(/"/g, '""') + '"';
}
/* Teléfono: se guarda "+" y solo dígitos; con un espacio delante Excel no lo toma por fórmula
   y la celda no muestra el apóstrofo. Cualquier otro valor conserva la guarda normal. */
function csvPhoneCell(v) {
  const s = v == null ? '' : String(v);
  return /^\+\d+$/.test(s) ? '" ' + s + '"' : csvCell(s);
}
function ymd(v) {
  if (!v) return '';
  if (v instanceof Date) return isNaN(v) ? '' : v.toISOString().slice(0, 10);
  return String(v).slice(0, 10);
}

/** Filas con la forma de la tabla + `unsub_url` ya resuelto por quien llama. UTF-8 con BOM, CRLF. */
function toCsv(rows) {
  const lines = [CSV_HEADER.map(csvCell).join(',')];
  (rows || []).forEach(function (r) {
    const labels = (Array.isArray(r.interests) ? r.interests : []).map(function (c) { return INTEREST_LABELS[c] || c; });
    lines.push([
      csvCell(ymd(r.confirmed_at || r.created_at)),
      csvCell(r.name), csvCell(r.email), csvPhoneCell(r.phone), csvCell(r.country),
      csvCell(labels.join(', ')),
      csvCell(r.consent_whatsapp_at ? 'Sí' : 'No'),
      csvCell(r.lang), csvCell(r.source), csvCell(r.unsub_url)
    ].join(','));
  });
  return '\uFEFF' + lines.join('\r\n');
}

/* ---------------- alta desde el pago (casilla opcional) ----------------
   Tras un pago completo o un depósito, si la reserva trae marketing_optin_at, el cliente
   queda `confirmed` (pago + casilla marcada = consentimiento explícito; sin correo de
   confirmación). Una fila por correo/tenant, igual que subscriber-endpoints.js:
   - ya confirmada → no se toca (sin degradar ni reescribir);
   - pendiente o de baja → pasa a confirmed con los consentimientos de ESTA compra;
   - inexistente → se inserta; si otra petición la creó a la vez (23505) se relee y se aplica lo anterior.
   Solo guarda nombre y correo (no el teléfono de la reserva: no se pidió para promociones).
   LANZA ante un error de base de datos: quien llama (webhook) lo registra y sigue. */
async function upsertCheckoutSubscriber(supabase, booking) {
  if (!booking || !booking.marketing_optin_at) return { skipped: true };
  const email = normalizeEmail(booking.customer_email);
  if (!isEmail(email)) return { skipped: true };
  const tenant = booking.tenant_id;
  const TABLE = 'marketing_subscribers';
  const nowIso = new Date().toISOString();
  const name = typeof booking.customer_name === 'string' && booking.customer_name.trim()
    ? booking.customer_name.trim().slice(0, 120) : null;
  const data = {
    name: name, status: 'confirmed', source: 'checkout',
    consent_version: booking.marketing_optin_version || SIGNUP_CONSENT_VERSION,
    consent_email_at: booking.marketing_optin_at,
    confirmed_at: nowIso, unsubscribed_at: null, updated_at: nowIso
  };
  const find = function () {
    return supabase.from(TABLE).select('id,status').eq('tenant_id', tenant).eq('email', email).maybeSingle();
  };
  const apply = async function (row) {
    if (row.status === 'confirmed') return { unchanged: true };
    // El pago nunca pregunta WhatsApp: una marca previa (nunca confirmada o ya de baja) no se hereda.
    // La mayoría de edad solo se conserva si la fila estaba pendiente (el formulario sí la pidió).
    const patch = Object.assign({}, data, { consent_whatsapp_at: null });
    if (row.status === 'unsubscribed') patch.consent_adult_at = null;
    const upd = await supabase.from(TABLE).update(patch).eq('id', row.id).eq('tenant_id', tenant);
    if (upd.error) throw new Error('subscriber update failed: ' + (upd.error.message || ''));
    return { updated: true };
  };
  const found = await find();
  if (found.error) throw new Error('subscriber lookup failed: ' + (found.error.message || ''));
  if (found.data && found.data.id) return apply(found.data);
  const ins = await supabase.from(TABLE).insert(Object.assign({ tenant_id: tenant, email: email }, data)).select('id').single();
  if (!ins.error) return { inserted: true };
  if (ins.error.code === '23505') {
    const again = await find();
    if (again.error) throw new Error('subscriber retry lookup failed: ' + (again.error.message || ''));
    if (again.data && again.data.id) return apply(again.data);
  }
  throw new Error('subscriber insert failed: ' + (ins.error.message || ''));
}

/* Retención: borra inscripciones `pending` de más de 30 días (nunca confirmaron). Se mide desde el último
   consentimiento (consent_email_at), no desde created_at: una re-inscripción reinicia el plazo.
   Nunca lanza: si la tabla no existe (migración sin aplicar) o falla, devuelve
   { error: true } y el barrido diario sigue. Los confirmados y las bajas no se tocan. */
const PENDING_MAX_DAYS = 30;
async function purgeStalePending(supabase, tenantId, now) {
  try {
    const cutoff = new Date((now || new Date()).getTime() - PENDING_MAX_DAYS * 24 * 3600 * 1000).toISOString();
    const found = await supabase.from('marketing_subscribers').select('id')
      .eq('tenant_id', tenantId).eq('status', 'pending').lt('consent_email_at', cutoff).limit(1000);
    if (found.error) throw new Error(found.error.message);
    const ids = (found.data || []).map(function (r) { return r.id; });
    if (!ids.length) return { purged: 0 };
    const del = await supabase.from('marketing_subscribers').delete()
      .eq('tenant_id', tenantId).eq('status', 'pending').lt('consent_email_at', cutoff).in('id', ids);
    if (del.error) throw new Error(del.error.message);
    return { purged: ids.length };
  } catch (e) {
    try { require('./http').logServer('subscribers-purge', e && e.message); } catch (e2) { /* sin log */ }
    return { error: true };
  }
}

module.exports = {
  INTERESTS, SOURCES, SIGNUP_CONSENT_VERSION, purgeStalePending,
  validateSignup, signSubscriberToken, verifySubscriberToken,
  confirmUrl, unsubUrl, hashIp, toCsv, upsertCheckoutSubscriber
};

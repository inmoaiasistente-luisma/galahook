'use strict';

/* =========================================================
   Inscripciones a promociones — endpoints PÚBLICOS
   ---------------------------------------------------------
   Viven dentro de api/contact-message.js (despacho por ?action=)
   para no pasar el límite de funciones de Vercel Hobby.

     subscribe          POST  formulario → fila `pending` + correo de confirmación
     subscribe_confirm  POST  { token }  → pending → confirmed
     unsubscribe        POST  { token }  → unsubscribed (borra datos personales)

   Respuesta de `subscribe` siempre { ok:true } (sin enumeración de correos).
   Los tokens viajan en el fragmento de la URL; la página hace el POST, así
   un escáner de correo que abre el enlace no confirma ni da de baja nada.
   ========================================================= */

const {
  sendJson, sendError, logServer, readJsonBody, rejectUnknownKeys, getTenantId
} = require('./http');
const { getSupabase } = require('./supabase');
const { sameOrigin } = require('./admin-auth');
const { checkRateLimit } = require('./rate-limit');
const { clientIp } = require('./visit-tracking');
const { validateSignup, verifySubscriberToken, hashIp, SIGNUP_CONSENT_VERSION } = require('./subscribers');
const { sendSignupConfirmEmail } = require('./signup-email');

const ACTIONS = ['subscribe', 'subscribe_confirm', 'unsubscribe'];
const TABLE = 'marketing_subscribers';
const RESEND_THROTTLE_MS = 10 * 60 * 1000;   // reenvío de confirmación: mínimo 10 min entre correos

/** Acción pedida: req.query.action (Vercel) o, si falta, el query string de la URL. */
function actionOf(req) {
  if (req && req.query && typeof req.query.action === 'string') return req.query.action;
  try { return new URL((req && req.url) || '', 'http://x').searchParams.get('action') || ''; }
  catch (e) { return ''; }
}

function internal(res, context, err) {
  logServer(context, err);
  return sendError(res, 500, 'INTERNAL_ERROR', 'Server error');
}

/* Comprobaciones comunes: método, origen, secreto, cuerpo JSON y tenant. Devuelve null si ya respondió. */
async function prepare(req, res, context) {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); sendError(res, 405, 'METHOD_NOT_ALLOWED', 'Only POST is allowed'); return null; }
  if (!sameOrigin(req)) { sendError(res, 403, 'FORBIDDEN', 'Forbidden'); return null; }
  // Sin secreto no hay tokens: falla fuerte antes de tocar nada (no se confunde con "token inválido").
  if (!process.env.QR_SIGNING_SECRET) { internal(res, context, 'QR_SIGNING_SECRET no está configurada'); return null; }
  let body;
  try { body = await readJsonBody(req); }
  catch (e) { sendError(res, 400, 'INVALID_JSON', 'Invalid JSON body'); return null; }
  let tenant;
  try { tenant = getTenantId(); }
  catch (e) { internal(res, context, e); return null; }
  return { body: body, tenant: tenant };
}

/* ---------------- subscribe ---------------- */
async function subscribe(req, res) {
  const ctx = await prepare(req, res, 'subscribe');
  if (!ctx) return;
  const tenant = ctx.tenant;

  const v = validateSignup(ctx.body);
  // Honeypot: fingimos éxito, sin guardar ni enviar nada.
  if (!v.ok && v.code === 'SPAM') return sendJson(res, 200, { ok: true });

  const ip = clientIp(req.headers || {});
  try {
    const rl = await checkRateLimit({ tenant: tenant, bucketKey: 'signup:' + hashIp(ip).slice(0, 40), limit: 5, windowSeconds: 600 });
    if (rl && rl.allowed === false) {
      if (rl.retryAfter) res.setHeader('Retry-After', String(rl.retryAfter));
      return sendError(res, 429, 'RATE_LIMITED', 'Too many attempts, please try again later');
    }
  } catch (e) { /* fail-open */ }

  if (!v.ok) return sendError(res, 400, v.code, v.message);
  const s = v.value;

  const nowIso = new Date().toISOString();
  const data = {
    name: s.name, phone: s.phone, country: s.country, interests: s.interests, lang: s.lang,
    status: 'pending', source: s.source, source_page: s.source_page,
    consent_version: SIGNUP_CONSENT_VERSION,
    consent_email_at: nowIso, consent_adult_at: nowIso,
    consent_whatsapp_at: s.consent_whatsapp ? nowIso : null,
    ip_hash: hashIp(ip), confirmed_at: null, unsubscribed_at: null, updated_at: nowIso
  };

  let id = null;
  try {
    const db = getSupabase();
    const find = function () {
      return db.from(TABLE).select('id,status,consent_email_at').eq('tenant_id', tenant).eq('email', s.email).maybeSingle();
    };
    const found = await find();
    if (found.error) return internal(res, 'subscribe', found.error.message);
    id = found.data && found.data.id;
    let needUpdate = !!id;
    // Ya confirmada: no se toca la fila ni se manda correo (misma respuesta pública, sin enumeración).
    if (found.data && found.data.status === 'confirmed') return sendJson(res, 200, { ok: true });
    // Anti-bombardeo: pendiente cuya confirmación se mandó hace menos de 10 min → misma respuesta,
    // sin reenviar correo y sin tocar la fila.
    if (id && found.data.status === 'pending' && found.data.consent_email_at) {
      const last = Date.parse(found.data.consent_email_at);
      if (!isNaN(last) && Date.now() - last >= 0 && Date.now() - last < RESEND_THROTTLE_MS) return sendJson(res, 200, { ok: true });
    }
    if (!id) {
      const ins = await db.from(TABLE).insert(Object.assign({ tenant_id: tenant, email: s.email }, data)).select('id').single();
      if (ins.error && ins.error.code === '23505') {
        // Carrera: otra petición creó la fila entre la lectura y la inserción → se actualiza esa.
        const again = await find();
        id = again.data && again.data.id;
        needUpdate = !!id;
        if (again.data && again.data.status === 'confirmed') return sendJson(res, 200, { ok: true });
      } else if (ins.error) { return internal(res, 'subscribe', ins.error.message); }
      else { id = ins.data && ins.data.id; }
    }
    if (id && needUpdate) {
      // Vuelve a 'pending' con los datos y consentimientos nuevos (también tras confirmar o darse de baja).
      const upd = await db.from(TABLE).update(data).eq('id', id).eq('tenant_id', tenant);
      if (upd.error) return internal(res, 'subscribe', upd.error.message);
    }
  } catch (e) { return internal(res, 'subscribe', e && e.message); }
  if (!id) return internal(res, 'subscribe', 'sin id de suscriptor');

  // Best-effort: un fallo de correo se registra y la respuesta no cambia.
  await sendSignupConfirmEmail({ id: id, email: s.email, name: s.name, lang: s.lang });
  return sendJson(res, 200, { ok: true });
}

/* ---------------- token → fila ---------------- */
async function loadByToken(res, ctx, purpose, context) {
  if (rejectUnknownKeys(ctx.body, ['token'])) { sendError(res, 400, 'INVALID_BODY', 'Unexpected field'); return null; }
  const id = verifySubscriberToken(ctx.body.token, purpose);
  if (!id) { sendError(res, 400, 'INVALID_TOKEN', 'Invalid or expired link'); return null; }
  const r = await getSupabase().from(TABLE).select('id,status').eq('id', id).eq('tenant_id', ctx.tenant).maybeSingle();
  if (r.error) { internal(res, context, r.error.message); return null; }
  return { id: id, row: r.data || null };
}

/* ---------------- subscribe_confirm ---------------- */
async function subscribeConfirm(req, res) {
  const ctx = await prepare(req, res, 'subscribe-confirm');
  if (!ctx) return;
  try {
    const hit = await loadByToken(res, ctx, 'confirm', 'subscribe-confirm');
    if (!hit) return;
    // Fila inexistente (p. ej. pendiente borrada a los 30 días): el enlace ya no sirve.
    if (!hit.row) return sendError(res, 400, 'INVALID_TOKEN', 'Invalid or expired link');
    if (hit.row.status === 'confirmed') return sendJson(res, 200, { ok: true, already: true });
    if (hit.row.status === 'unsubscribed') return sendJson(res, 200, { ok: false, code: 'UNSUBSCRIBED' });
    const nowIso = new Date().toISOString();
    // Condicionado a 'pending': si alguien se dio de baja entre la lectura y la escritura, no se resucita.
    const upd = await getSupabase().from(TABLE).update({ status: 'confirmed', confirmed_at: nowIso, updated_at: nowIso })
      .eq('id', hit.id).eq('tenant_id', ctx.tenant).eq('status', 'pending');
    if (upd.error) return internal(res, 'subscribe-confirm', upd.error.message);
    return sendJson(res, 200, { ok: true });
  } catch (e) { return internal(res, 'subscribe-confirm', e && e.message); }
}

/* ---------------- unsubscribe ---------------- */
async function unsubscribe(req, res) {
  const ctx = await prepare(req, res, 'unsubscribe');
  if (!ctx) return;
  try {
    const hit = await loadByToken(res, ctx, 'unsub', 'unsubscribe');
    if (!hit) return;
    // Idempotente: ya de baja o ya borrada → mismo resultado.
    if (!hit.row || hit.row.status === 'unsubscribed') return sendJson(res, 200, { ok: true });
    const nowIso = new Date().toISOString();
    const upd = await getSupabase().from(TABLE).update({
      status: 'unsubscribed', unsubscribed_at: nowIso, updated_at: nowIso,
      name: null, phone: null, country: null, interests: null, lang: null,
      ip_hash: null, source_page: null   // las marcas y la versión del consentimiento quedan como evidencia
    }).eq('id', hit.id).eq('tenant_id', ctx.tenant);
    if (upd.error) return internal(res, 'unsubscribe', upd.error.message);
    return sendJson(res, 200, { ok: true });
  } catch (e) { return internal(res, 'unsubscribe', e && e.message); }
}

const HANDLERS = { subscribe: subscribe, subscribe_confirm: subscribeConfirm, unsubscribe: unsubscribe };

function isSubscriberAction(req) { return ACTIONS.indexOf(actionOf(req)) !== -1; }
function handleSubscriberAction(req, res) { return HANDLERS[actionOf(req)](req, res); }

module.exports = { ACTIONS, isSubscriberAction, handleSubscriberAction, actionOf };

'use strict';

/* =========================================================
   POST /api/admin-subscriber-update   (solo OWNER)   action=subscriber-update
   body: { id, action: 'unsubscribe' | 'delete' }
   ---------------------------------------------------------
   · unsubscribe: igual que la baja pública (status, unsubscribed_at; borra los
     datos personales y el hash de IP; las marcas de consentimiento quedan como
     evidencia). Idempotente. Sirve cuando alguien pide la baja por otro medio.
   · delete: borra la fila (derecho de eliminación). Acción explícita del owner.
   La auditoría guarda solo el id y el estado: nunca correo, nombre ni teléfono.
   ========================================================= */

const { sendJson, sendError, logServer, readJsonBody, rejectUnknownKeys, isUuid, getTenantId } = require('../lib/http');
const { getSupabase } = require('../lib/supabase');
const { requireWriter, sameOrigin } = require('../lib/admin-auth');
const { recordAudit } = require('../lib/admin-audit');

const TABLE = 'marketing_subscribers';
const ALLOWED_KEYS = ['id', 'action'];
const ACTIONS = ['unsubscribe', 'delete'];

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return sendError(res, 405, 'METHOD_NOT_ALLOWED', 'Only POST is allowed'); }
  const session = await requireWriter(req, res);
  if (!session) return;
  if (!sameOrigin(req)) return sendError(res, 403, 'FORBIDDEN', 'Forbidden');

  let tenant;
  try { tenant = getTenantId(); }
  catch (e) { logServer('subscriber-update', e.message); return sendError(res, 500, 'INTERNAL_ERROR', 'Server error'); }

  let body;
  try { body = await readJsonBody(req); } catch (e) { return sendError(res, 400, 'INVALID_JSON', 'Invalid JSON'); }
  if (rejectUnknownKeys(body, ALLOWED_KEYS)) return sendError(res, 400, 'INVALID_BODY', 'Unexpected or invalid fields');
  if (!isUuid(body.id)) return sendError(res, 400, 'INVALID_ID', 'id must be a UUID');
  if (ACTIONS.indexOf(body.action) === -1) return sendError(res, 400, 'INVALID_ACTION', 'Invalid action');

  try {
    const supabase = getSupabase();
    const cur = await supabase.from(TABLE).select('id,status').eq('tenant_id', tenant).eq('id', body.id).maybeSingle();
    if (cur.error) { logServer('subscriber-update', cur.error.message); return sendError(res, 500, 'INTERNAL_ERROR', 'Server error'); }
    if (!cur.data) return sendError(res, 404, 'NOT_FOUND', 'Subscriber not found');
    const before = cur.data.status;

    if (body.action === 'delete') {
      const del = await supabase.from(TABLE).delete().eq('tenant_id', tenant).eq('id', body.id);
      if (del.error) { logServer('subscriber-update', del.error.message); return sendError(res, 500, 'INTERNAL_ERROR', 'Server error'); }
      await recordAudit(session, {
        action: 'subscriber.delete', entity_type: 'subscriber', entity_id: body.id, always: true,
        before: { status: before }, after: { status: 'deleted' }
      });
      return sendJson(res, 200, { ok: true });
    }

    // unsubscribe — idempotente: ya de baja no se vuelve a tocar.
    if (before === 'unsubscribed') return sendJson(res, 200, { ok: true, already: true });
    const nowIso = new Date().toISOString();
    const upd = await supabase.from(TABLE).update({
      status: 'unsubscribed', unsubscribed_at: nowIso, updated_at: nowIso,
      name: null, phone: null, country: null, interests: null, lang: null,
      ip_hash: null, source_page: null
    }).eq('tenant_id', tenant).eq('id', body.id);
    if (upd.error) { logServer('subscriber-update', upd.error.message); return sendError(res, 500, 'INTERNAL_ERROR', 'Server error'); }
    await recordAudit(session, {
      action: 'subscriber.unsubscribe', entity_type: 'subscriber', entity_id: body.id, always: true,
      before: { status: before }, after: { status: 'unsubscribed' }
    });
    return sendJson(res, 200, { ok: true });
  } catch (err) {
    logServer('subscriber-update', err && err.message);
    return sendError(res, 500, 'INTERNAL_ERROR', 'Server error');
  }
};

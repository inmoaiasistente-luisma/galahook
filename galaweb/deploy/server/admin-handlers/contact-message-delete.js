'use strict';

/* =========================================================
   POST /api/admin-contact-message-delete   (solo OWNER)
   action=contact-message-delete   body: { id }
   ---------------------------------------------------------
   Borra para siempre un mensaje de la bandeja (para limpiar mensajes
   viejos). El admin y el staff no pueden: solo archivan. sameOrigin como
   defensa CSRF. La auditoría guarda solo el id y el estado, nunca el
   nombre, correo, teléfono ni el texto del mensaje.
   ========================================================= */

const { sendJson, sendError, logServer, readJsonBody, rejectUnknownKeys, isUuid, getTenantId } = require('../lib/http');
const { getSupabase } = require('../lib/supabase');
const { requireWriter, sameOrigin } = require('../lib/admin-auth');
const { recordAudit } = require('../lib/admin-audit');

const TABLE = 'contact_messages';

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return sendError(res, 405, 'METHOD_NOT_ALLOWED', 'Only POST is allowed'); }
  const session = await requireWriter(req, res);
  if (!session) return;
  if (!sameOrigin(req)) return sendError(res, 403, 'FORBIDDEN', 'Forbidden');

  let tenant;
  try { tenant = getTenantId(); }
  catch (e) { logServer('contact-message-delete', e.message); return sendError(res, 500, 'INTERNAL_ERROR', 'Server error'); }

  let body;
  try { body = await readJsonBody(req); } catch (e) { return sendError(res, 400, 'INVALID_JSON', 'Invalid JSON'); }
  if (rejectUnknownKeys(body, ['id'])) return sendError(res, 400, 'INVALID_BODY', 'Unexpected or invalid fields');
  if (!isUuid(body.id)) return sendError(res, 400, 'INVALID_ID', 'id must be a UUID');

  try {
    const supabase = getSupabase();
    const cur = await supabase.from(TABLE).select('id,status').eq('tenant_id', tenant).eq('id', body.id).maybeSingle();
    if (cur.error) { logServer('contact-message-delete', cur.error.message); return sendError(res, 500, 'INTERNAL_ERROR', 'Server error'); }
    if (!cur.data) return sendError(res, 404, 'NOT_FOUND', 'Message not found');

    const del = await supabase.from(TABLE).delete().eq('tenant_id', tenant).eq('id', body.id);
    if (del.error) { logServer('contact-message-delete', del.error.message); return sendError(res, 500, 'INTERNAL_ERROR', 'Server error'); }
    await recordAudit(session, {
      action: 'contact_message.delete', entity_type: 'contact_message', entity_id: body.id, always: true,
      before: { status: cur.data.status }, after: { status: 'deleted' }
    });
    return sendJson(res, 200, { ok: true });
  } catch (err) {
    logServer('contact-message-delete', err && err.message);
    return sendError(res, 500, 'INTERNAL_ERROR', 'Server error');
  }
};

'use strict';

/* =========================================================
   GET /api/admin-subscribers      (solo OWNER)   action=subscribers-list
   ---------------------------------------------------------
   Lista de inscritos a promociones para la pestaña "Inscritos" de Visitas.
     · totals: cuántos hay en cada estado (confirmados, pendientes, de baja);
     · rows: los más nuevos primero (máximo 500), con filtros opcionales
       ?status=pending|confirmed|unsubscribed &interest=<código> &country=XX;
     · countries: países presentes, para armar el filtro.
   Nunca devuelve ip_hash. Solo owner (requireWriter): admin y staff reciben 403
   del servidor. Tolerante: si la migración 0029 falta, responde ready:false.
   ========================================================= */

const { sendJson, sendError, logServer, getTenantId } = require('../lib/http');
const { getSupabase } = require('../lib/supabase');
const { requireWriter, sameOrigin } = require('../lib/admin-auth');
const { INTERESTS } = require('../lib/subscribers');

const TABLE = 'marketing_subscribers';
const STATUSES = ['pending', 'confirmed', 'unsubscribed'];
const LIMIT = 500;
const COLUMNS = 'id,name,email,phone,country,interests,lang,status,source,consent_whatsapp_at,created_at,confirmed_at,unsubscribed_at';

function isMissing(err) {
  if (!err) return false;
  if (err.code === '42P01') return true;
  const m = String(err.message || '').toLowerCase();
  return m.indexOf('marketing_subscribers') !== -1 || m.indexOf('does not exist') !== -1 || m.indexOf('schema cache') !== -1;
}

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return sendError(res, 405, 'METHOD_NOT_ALLOWED', 'Only GET is allowed'); }

  const session = await requireWriter(req, res);   // SOLO owner
  if (!session) return;                           // 401/403 ya enviado
  if (!sameOrigin(req)) return sendError(res, 403, 'FORBIDDEN', 'Forbidden');

  let tenant;
  try { tenant = getTenantId(); }
  catch (e) { logServer('subscribers-list', e.message); return sendError(res, 500, 'INTERNAL_ERROR', 'Server error'); }

  let q;
  try { q = new URL(req.url || '/', 'http://localhost').searchParams; } catch (e) { q = new URLSearchParams(''); }
  const status = q.get('status') || '';
  const interest = q.get('interest') || '';
  const country = q.get('country') || '';
  if (status && STATUSES.indexOf(status) === -1) return sendError(res, 400, 'INVALID_STATUS', 'Invalid status');
  if (interest && INTERESTS.indexOf(interest) === -1) return sendError(res, 400, 'INVALID_INTEREST', 'Invalid interest');
  if (country && !/^[A-Z]{2}$/.test(country)) return sendError(res, 400, 'INVALID_COUNTRY', 'Invalid country');

  const empty = { ready: false, totals: { confirmed: 0, pending: 0, unsubscribed: 0 }, rows: [], countries: [] };

  try {
    const supabase = getSupabase();

    // Totales por estado (sin filtros: son el panorama completo de la lista).
    const totals = { confirmed: 0, pending: 0, unsubscribed: 0 };
    for (const st of STATUSES) {
      const c = await supabase.from(TABLE).select('id', { count: 'exact', head: true }).eq('tenant_id', tenant).eq('status', st);
      if (c.error) {
        if (isMissing(c.error)) return sendJson(res, 200, empty);
        logServer('subscribers-list', c.error.message);
        return sendError(res, 500, 'INTERNAL_ERROR', 'Server error');
      }
      totals[st] = c.count || 0;
    }

    let query = supabase.from(TABLE).select(COLUMNS).eq('tenant_id', tenant);
    if (status) query = query.eq('status', status);
    if (interest) query = query.contains('interests', [interest]);
    if (country) query = query.eq('country', country);
    const rows = await query.order('created_at', { ascending: false }).limit(LIMIT);
    if (rows.error) {
      if (isMissing(rows.error)) return sendJson(res, 200, empty);
      logServer('subscribers-list', rows.error.message);
      return sendError(res, 500, 'INTERNAL_ERROR', 'Server error');
    }

    const cs = await supabase.from(TABLE).select('country').eq('tenant_id', tenant).not('country', 'is', null).limit(5000);
    const seen = {};
    ((cs.error ? [] : cs.data) || []).forEach(function (r) { if (r.country) seen[r.country] = true; });

    return sendJson(res, 200, { ready: true, totals: totals, rows: rows.data || [], countries: Object.keys(seen).sort() });
  } catch (err) {
    if (isMissing(err)) return sendJson(res, 200, empty);
    logServer('subscribers-list', err && err.message);
    return sendError(res, 500, 'INTERNAL_ERROR', 'Server error');
  }
};

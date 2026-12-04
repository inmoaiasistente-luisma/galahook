'use strict';

/* =========================================================
   GET /api/admin-subscribers-export   (solo OWNER)   action=subscribers-export
   ---------------------------------------------------------
   Descarga CSV (UTF-8 con BOM, abre bien en Excel) de los inscritos
   CONFIRMADOS. Los pendientes y los de baja nunca salen. Cada fila lleva su
   enlace de baja firmado (unsubUrl) para pegarlo en cada promoción.
   Audita subscribers.export con el conteo (sin datos personales).
   ========================================================= */

const { sendError, logServer, getTenantId, todayInGalapagos } = require('../lib/http');
const { getSupabase } = require('../lib/supabase');
const { requireWriter, sameOrigin } = require('../lib/admin-auth');
const { recordAudit } = require('../lib/admin-audit');
const { toCsv, unsubUrl } = require('../lib/subscribers');

const TABLE = 'marketing_subscribers';
const COLUMNS = 'id,name,email,phone,country,interests,lang,source,consent_whatsapp_at,created_at,confirmed_at';
const PAGE = 1000;   // Supabase corta en 1000 filas por consulta: se pide por tandas.

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return sendError(res, 405, 'METHOD_NOT_ALLOWED', 'Only GET is allowed'); }

  const session = await requireWriter(req, res);   // SOLO owner
  if (!session) return;
  if (!sameOrigin(req)) return sendError(res, 403, 'FORBIDDEN', 'Forbidden');

  let tenant;
  try { tenant = getTenantId(); }
  catch (e) { logServer('subscribers-export', e.message); return sendError(res, 500, 'INTERNAL_ERROR', 'Server error'); }

  try {
    const supabase = getSupabase();
    const all = [];
    for (let from = 0; ; from += PAGE) {
      const r = await supabase.from(TABLE).select(COLUMNS)
        .eq('tenant_id', tenant).eq('status', 'confirmed')
        .order('created_at', { ascending: true })
        .order('id', { ascending: true })   // desempate estable entre filas con el mismo created_at (paginación por tandas)
        .range(from, from + PAGE - 1);
      if (r.error) { logServer('subscribers-export', r.error.message); return sendError(res, 500, 'INTERNAL_ERROR', 'Server error'); }
      const part = r.data || [];
      part.forEach(function (row) { all.push(row); });
      if (part.length < PAGE) break;
    }

    const rows = all.map(function (r) { return Object.assign({}, r, { unsub_url: unsubUrl(r.id) }); });
    const csv = toCsv(rows);

    await recordAudit(session, {
      action: 'subscribers.export', entity_type: 'subscribers', entity_id: null, always: true,
      after: { count: rows.length }
    });

    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="inscritos-' + todayInGalapagos() + '.csv"');
    res.setHeader('Cache-Control', 'no-store');
    res.end(csv);
  } catch (err) {
    logServer('subscribers-export', err && err.message);
    return sendError(res, 500, 'INTERNAL_ERROR', 'Server error');
  }
};

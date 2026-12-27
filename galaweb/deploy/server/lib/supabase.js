'use strict';
const { createClient } = require('@supabase/supabase-js');

let _client = null;

const CLOCK_SKEW = 'PGRST303';
const RETRY_MS = 500;

/**
 * Repite UNA vez el 401 pasajero de Supabase "JWT issued at future".
 * Con sb_secret_ la puerta de Supabase firma un JWT por petición; si su reloj
 * va adelantado, PostgREST lo rechaza antes de ejecutar nada (por eso también
 * es seguro repetir escrituras). HEAD no trae cuerpo: se mira proxy-status.
 */
async function fetchWithSkewRetry(input, init) {
  const res = await fetch(input, init);
  if (res.status !== 401) return res;
  const body = init && init.body;
  if (body != null && typeof body !== 'string') return res;   // un stream no se puede reenviar
  const hint = (res.headers.get('proxy-status') || '') + await res.clone().text().catch(() => '');
  if (!hint.includes(CLOCK_SKEW)) return res;
  await new Promise((r) => setTimeout(r, RETRY_MS));
  return fetch(input, init);
}

/**
 * Cliente Supabase SERVER-ONLY con la SECRET KEY (sb_secret_...).
 *
 * SOLO debe ejecutarse dentro de funciones serverless (carpeta /api).
 * NUNCA debe importarse ni exponerse en el navegador, en assets/js,
 * en HTML ni en variables NEXT_PUBLIC_*. La secret key hace bypass de
 * RLS, por lo que su filtración comprometería toda la base de datos.
 */
function getSupabase() {
  if (_client) return _client;

  const url = process.env.SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secretKey) {
    throw new Error('SUPABASE_URL / SUPABASE_SECRET_KEY no están configuradas');
  }

  _client = createClient(url, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false
    },
    global: { fetch: fetchWithSkewRetry }
  });

  return _client;
}

module.exports = { getSupabase };

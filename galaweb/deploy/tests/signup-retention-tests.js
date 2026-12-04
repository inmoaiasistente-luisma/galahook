'use strict';

/* =========================================================
   Pruebas — inscripciones, sección 7: retención y página de privacidad.
   Sin red ni base de datos real.
   ========================================================= */

const fs = require('fs');
const path = require('path');
const { createFakeSupabase } = require('./helpers/fake-supabase');
const BASE = path.resolve(__dirname, '..');
const read = function (p) { return fs.readFileSync(path.join(BASE, p), 'utf8'); };

let pass = 0, fail = 0;
function ok(name, cond) { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name); } }

(async function () {
  const { purgeStalePending } = require('../server/lib/subscribers');
  const NOW = new Date('2026-12-02T12:00:00Z');
  const day = 24 * 3600 * 1000;
  const iso = function (n) { return new Date(NOW.getTime() - n * day).toISOString(); };
  const T = 'tenant-a';

  const sb = createFakeSupabase({ marketing_subscribers: [
    { id: 'old', tenant_id: T, status: 'pending', created_at: iso(31), consent_email_at: iso(31) },
    { id: 'recent', tenant_id: T, status: 'pending', created_at: iso(5), consent_email_at: iso(5) },
    { id: 'resignup', tenant_id: T, status: 'pending', created_at: iso(90), consent_email_at: iso(2) },
    { id: 'conf-old', tenant_id: T, status: 'confirmed', created_at: iso(90) },
    { id: 'unsub-old', tenant_id: T, status: 'unsubscribed', created_at: iso(90) },
    { id: 'other-tenant', tenant_id: 'tenant-b', status: 'pending', created_at: iso(90) }
  ] });
  const r = await purgeStalePending(sb, T, NOW);
  const ids = sb.db.tables.marketing_subscribers.map(function (x) { return x.id; }).sort();
  ok('1 borra el pendiente de más de 30 días', ids.indexOf('old') === -1);
  ok('2 conserva pendiente reciente, confirmado, baja y otro tenant',
    ids.join(',') === ['conf-old', 'other-tenant', 'recent', 'resignup', 'unsub-old'].sort().join(','));
  ok('2b re-inscripción (created_at viejo, consentimiento reciente) se conserva', ids.indexOf('resignup') !== -1);
  ok('3 devuelve el conteo', r && r.purged === 1);

  const sb2 = createFakeSupabase({ marketing_subscribers: [] });
  sb2.db.fail.marketing_subscribers = { message: 'relation does not exist' };
  let threw = false, r2;
  try { r2 = await purgeStalePending(sb2, T, NOW); } catch (e) { threw = true; }
  ok('4 tabla ausente o fallo: no lanza y devuelve error', !threw && r2 && r2.error === true);

  const src = read('server/admin-handlers/reminders-run.js');
  ok('5 reminders-run llama a la limpieza después del depósito y la pone en el resumen',
    /purgeStalePending/.test(src) && /subscribers_purged/.test(src) &&
    src.indexOf('summary.deposit = { error: true }') < src.indexOf('purgeStalePending(') );

  const priv = read('security-policy.html');
  ok('6 privacidad: frase nueva ES y EN',
    priv.indexOf('Solo te enviamos promociones si te inscribes y confirmas tu correo, y nunca vendemos tu información a terceros.') > 0 &&
    priv.indexOf('We only send you promotions if you sign up and confirm your email, and we never sell your information to third parties.') > 0);
  ok('7 privacidad: ya no dice la frase vieja',
    !/No enviamos correos promocionales/.test(priv) && !/We do not send promotional emails/.test(priv));
  ok('8 privacidad: sección Lista de promociones aprobada, después de "Qué datos tratamos"',
    priv.indexOf('Lista de promociones') > priv.indexOf('Qué datos tratamos y para qué') &&
    priv.indexOf('Promotions list') > 0 &&
    priv.indexOf('Si no confirmas tu correo en 30 días, borramos la inscripción.') > 0 &&
    priv.indexOf('If you do not confirm your email within 30 days, we delete the sign-up.') > 0);
  ok('9 privacidad: fecha diciembre 2026',
    /Last updated: December 2026/.test(priv) && /Última actualización: diciembre de 2026/.test(priv) && !/noviembre de 2026/.test(priv));
  ok('10 sin marcadores PENDIENTE/PENDING en la página pública', !/\[PENDIENTE|\[PENDING/.test(priv));

  const doc = read('docs/loanix/WEB_COMPLIANCE.md');
  ok('11 WEB_COMPLIANCE: sección de inscripciones con versión, aprobación y direcciones',
    /Inscripciones a promociones/.test(doc) && /2026-12-02/.test(doc) && /Sí, apruebo/.test(doc) &&
    /LOPDP/.test(doc) && /CAN-SPAM/.test(doc) && /501\.059/.test(doc) && /12515 Lake Square Cir/.test(doc));

  console.log('\n' + pass + ' PASS / ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})();

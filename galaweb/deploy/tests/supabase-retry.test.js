'use strict';

/* =========================================================
   Pruebas — Reintento del 401 pasajero de Supabase (PGRST303)
   ---------------------------------------------------------
   Con las llaves sb_secret_ la puerta de Supabase firma un JWT corto por
   petición. Si su reloj va adelantado, PostgREST lo rechaza con 401
   "JWT issued at future" ANTES de ejecutar nada; medio segundo después ya
   sirve. Se repite una sola vez, y solo ese error.
   ========================================================= */

process.env.SUPABASE_URL = 'https://ejemplo.supabase.co';
process.env.SUPABASE_SECRET_KEY = 'sb_secret_prueba';

const assert = require('node:assert/strict');
const { test, beforeEach, after } = require('node:test');
const { getSupabase } = require('../server/lib/supabase');

const realFetch = global.fetch;
let calls, answers;
beforeEach(() => {
  calls = [];
  global.fetch = async (url, init) => { calls.push({ url: String(url), init }); return answers.shift()(); };
});
after(() => { global.fetch = realFetch; });

const json = (status, body, headers) => () =>
  new Response(body === null ? null : JSON.stringify(body), { status, headers: Object.assign({ 'content-type': 'application/json' }, headers) });
const skew = json(401, { code: 'PGRST303', details: null, hint: null, message: 'JWT issued at future' });

test('a clock-skew 401 is repeated once and the visitor never sees it', async () => {
  answers = [skew, json(200, [{ rating: 5 }])];
  const r = await getSupabase().from('reviews').select('rating');
  assert.equal(r.error, null);
  assert.deepEqual(r.data, [{ rating: 5 }]);
  assert.equal(calls.length, 2);
});

test('a write is repeated with exactly the same body', async () => {
  answers = [skew, json(201, null)];
  const r = await getSupabase().from('page_views').insert({ path: '/tours.html' });
  assert.equal(r.error, null);
  assert.equal(calls.length, 2);
  assert.equal(calls[1].init.method, 'POST');
  assert.equal(calls[1].init.body, calls[0].init.body);
});

test('a HEAD request has no body: the proxy-status header is enough', async () => {
  answers = [json(401, null, { 'proxy-status': 'PostgREST; error=PGRST303' }), json(200, null, { 'content-range': '*/3' })];
  const r = await getSupabase().from('rate_limit_hits').select('id', { count: 'exact', head: true });
  assert.equal(r.count, 3);
  assert.equal(calls.length, 2);
});

test('it gives up after one retry', async () => {
  answers = [skew, skew, json(200, [])];
  const r = await getSupabase().from('reviews').select('rating');
  assert.equal(r.error.code, 'PGRST303');
  assert.equal(calls.length, 2);
});

test('any other error is never repeated', async () => {
  for (const a of [json(401, { code: 'PGRST301', message: 'bad key' }), json(409, { code: '23505', message: 'duplicate' }), json(400, { code: 'PGRST303', message: 'x' })]) {
    calls = []; answers = [a, json(200, [])];
    const r = await getSupabase().from('reviews').select('rating');
    assert.ok(r.error);
    assert.equal(calls.length, 1);
  }
});

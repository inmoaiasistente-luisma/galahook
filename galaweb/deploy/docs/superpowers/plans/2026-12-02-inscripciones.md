# Inscripciones a promociones — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Visitors (and, optionally, paying customers) can sign up for promotions with double opt-in; the owner sees the list in the admin ("Visitas" → "Inscritos") and downloads it as an Excel-compatible CSV with a one-click unsubscribe link per person.

**Architecture:** One new table (`marketing_subscribers`, migration 0029) used only by the service role. Public endpoints live inside the existing `api/contact-message.js` function (dispatch by `?action=`), admin endpoints inside `api/admin-router.js`; no new Vercel function (11/12 in use). Tokens are stateless HMACs with the existing `QR_SIGNING_SECRET`, domain-separated with the prefix `'subscriber:'` (same scheme as the balance link). Front end: one new script `assets/js/signup.js` (footer block, home section, one-time popup), two small static pages (`/inscripcion` confirm, `/baja` unsubscribe), one admin script `assets/js/admin-subscribers.js`.

**Tech Stack:** Node serverless (Vercel), Supabase (supabase-js), Resend, vanilla JS, plain node test scripts.

**Spec:** `docs/superpowers/specs/2026-11-26-deposito-e-inscripciones-design.md` — section 6 (and 7 for the privacy page).

## Global Constraints

- Work in `C:/Users/Luisma/Documents/galahook/galaweb/deploy`, branch `feat/signups` (from `main`). Never push, never merge, never touch `main`, never edit `C:/Users/Luisma/Desktop/gala hook/...`.
- No new file under `api/` (Vercel Hobby, 11/12 functions).
- Table `marketing_subscribers`, RLS enabled with NO policies (service role only). Email unique per tenant (`lower(email)`).
- Statuses: `pending` → `confirmed` → `unsubscribed`. Only `confirmed` rows are exported.
- Interests (codes): `packages`, `day_tours`, `sport_fishing`, `fishing_expedition`, `diving`, `other`. At least one.
- Consent version constant: `SIGNUP_CONSENT_VERSION = '2026-12-02'`. Required: `consent_email` and `consent_adult`. Optional `consent_whatsapp`, accepted only when a phone was given.
- Evidence stored: each consent timestamp, version, source page, language, `ip_hash` (sha256 of `'signup:' + ip`), `confirmed_at`. Never the IP in clear.
- Token: `HMAC-SHA256(QR_SIGNING_SECRET, 'subscriber:' + purpose + ':' + subscriber_id)`, `purpose` ∈ `confirm` | `unsub`; token string = `base64url(id) + '.' + base64url(hmac)`; compare with `timingSafeEqual`. Links: `PUBLIC_SITE_URL + '/inscripcion#t=' + token` and `PUBLIC_SITE_URL + '/baja#t=' + token` (fragment, never query string; the page POSTs it, so mail scanners that prefetch links cannot confirm or unsubscribe).
- Every confirmation email carries the unsubscribe link and the physical address `12515 Lake Square Cir, Orlando, FL 32821`.
- Same public response for new, existing, confirmed or unsubscribed emails (`{ ok: true }`): no email enumeration.
- Retention: `pending` older than 30 days deleted by the daily cron; on unsubscribe, `name`, `phone`, `country`, `interests`, `lang` are cleared and only `email` + `unsubscribed_at` remain ("do not send").
- Re-signup with the same email: interests/name/phone/country updated, status back to `pending`, new confirmation email.
- Defences on public POSTs: `sameOrigin`, honeypot field `company`, `checkRateLimit` on the hashed IP (pattern of `api/contact-message.js`).
- Admin: owner only (`requireAdmin(req,res,['owner'])` for reads; `requireWriter` + `sameOrigin` for writes). Admin and staff never see the tab.
- CSV: UTF-8 with BOM, `;`-free comma CSV with every cell quoted, formula injection guard (prefix `'` when a cell starts with `= + - @`), columns in this order: `Fecha de inscripción, Nombre, Correo, Teléfono, País, Intereses, WhatsApp, Idioma, Origen, Enlace de baja`. The export is audited (`subscribers.export`, count only).
- Copy bilingual ES/EN, dark text on light cards, comments in Spanish, CRLF, files < 500 lines, Spanish commit messages with NO `Co-Authored-By` trailer.
- Cache-busters: bump every changed public asset on every page that loads it (current: `app.js?v=hp13`, `content.js?v=hp13`, `deposit-ui.js?v=hp11`, `admin.js?v=dep31`).

## Approved copy (owner approves with this plan; use verbatim)

Consent boxes (all unchecked):
- C1 (required) ES: "Quiero recibir por correo promociones y novedades de Galápagos Hook Adventure. Puedo darme de baja cuando quiera. Ver la [Política de privacidad]." EN: "I want to receive promotions and news from Galápagos Hook Adventure by email. I can unsubscribe at any time. See the [Privacy Policy]."
- C2 (required) ES: "Tengo 18 años o más." EN: "I am 18 or older."
- C3 (optional, only shown when a phone is typed) ES: "También acepto recibir promociones por WhatsApp/SMS en este número, incluso enviadas con sistemas automáticos. No es condición para comprar." EN: "I also agree to receive promotions by WhatsApp/SMS at this number, including messages sent with automated systems. This is not a condition of purchase."
- Checkout box (optional) ES: "Quiero recibir promociones por correo (puedo darme de baja cuando quiera)." EN: "Send me promotions by email (I can unsubscribe at any time)."

Privacy page (`security-policy.html`):
- Replace "No enviamos correos promocionales y nunca vendemos tu información a terceros." with ES: "Solo te enviamos promociones si te inscribes y confirmas tu correo, y nunca vendemos tu información a terceros." EN: "We only send you promotions if you sign up and confirm your email, and we never sell your information to third parties."
- New section after "Qué datos tratamos y para qué", title ES "Lista de promociones" / EN "Promotions list". ES: "Si te inscribes, guardamos tu nombre, correo, país, teléfono (opcional) e intereses para enviarte promociones de nuestros tours. La base es tu consentimiento, que das al marcar las casillas y confirmar tu correo; guardamos la fecha y la versión del texto que aceptaste. Puedes darte de baja con el enlace que va en cada correo o escribiéndonos. Al darte de baja borramos tus datos de la lista y solo conservamos tu correo para no volver a escribirte. Si no confirmas tu correo en 30 días, borramos la inscripción. Solo te escribimos por WhatsApp o SMS si marcaste esa casilla." EN: "If you sign up, we keep your name, email, country, phone (optional) and interests to send you promotions for our tours. The basis is your consent, which you give by ticking the boxes and confirming your email; we keep the date and the version of the text you accepted. You can unsubscribe with the link in every email or by writing to us. When you unsubscribe we delete your details from the list and keep only your email so we do not write to you again. If you do not confirm your email within 30 days, we delete the sign-up. We only contact you by WhatsApp or SMS if you ticked that box."
- "Última actualización" → "diciembre de 2026" / "December 2026".

---

### Task 1: Data and rules

**Files:**
- Create: `supabase/migrations/0029_marketing_subscribers.sql` — table `marketing_subscribers` (`id uuid pk default gen_random_uuid()`, `tenant_id text not null`, `email text not null`, `name text`, `phone text`, `country text` (ISO-3166 alpha-2), `interests text[]`, `lang text`, `status text not null default 'pending'` check in the 3 statuses, `source text not null` check in `('footer','home','popup','checkout')`, `source_page text`, `consent_version text`, `consent_email_at timestamptz`, `consent_adult_at timestamptz`, `consent_whatsapp_at timestamptz`, `ip_hash text`, `confirmed_at`, `unsubscribed_at`, `created_at default now()`, `updated_at default now()`); unique index `(tenant_id, lower(email))`; RLS enabled, no policies; re-runnable. Also `bookings` gains `marketing_optin_version text`, `marketing_optin_at timestamptz` (Task 5).
- Create: `server/lib/subscribers.js` — `INTERESTS`, `SOURCES`, `SIGNUP_CONSENT_VERSION`, `validateSignup(body) -> {ok, value|code}`, `signSubscriberToken(id, purpose)`, `verifySubscriberToken(token, purpose) -> id|null`, `confirmUrl(id)`, `unsubUrl(id)`, `hashIp(ip)`, `toCsv(rows) -> string`.
- Test: `tests/signup-tests.js` section 1.

- [ ] Step 1: failing tests — validation (name 1–120, email valid, country 2 letters A–Z, phone normalized like `normalizePhone` in contact-message or null, interests non-empty subset of INTERESTS, consent_email && consent_adult true, consent_whatsapp ignored without phone, honeypot non-empty → `code:'SPAM'`); token round-trip, wrong purpose → null, tampered → null, missing secret → throws; `confirmUrl` uses `/inscripcion#t=`; CSV: BOM, header order exact, quotes doubled, `=HYPERLINK(...)` cell prefixed with `'`; migration text has `enable row level security`, the unique index and no `create policy`.
- [ ] Step 2: run → FAIL. Step 3: implement. Step 4: run → PASS + full suite. Step 5: commit.

### Task 2: Public endpoints and confirmation email

**Files:**
- Modify: `api/contact-message.js` — at the top of the handler, if `req.query.action` ∈ `subscribe|subscribe_confirm|unsubscribe` delegate to `server/lib/subscriber-endpoints.js` (new) BEFORE the contact body checks; any other value → existing behaviour unchanged.
- Modify: `vercel.json` — rewrites `/api/subscribe`, `/api/subscribe-confirm`, `/api/unsubscribe` → `/api/contact-message?action=…`.
- Create: `server/lib/subscriber-endpoints.js` — `subscribe` (POST, upsert by email per tenant: insert pending or update existing to pending with new data + consents; send `signup_confirm` email; always `{ok:true}`), `subscribe_confirm` (POST `{token}` → pending→confirmed, `confirmed_at`; already confirmed → `{ok:true, already:true}`; unsubscribed → `{ok:false, code:'UNSUBSCRIBED'}`; bad token → 400 `INVALID_TOKEN`), `unsubscribe` (POST `{token}` → status unsubscribed, clear personal fields; idempotent `{ok:true}`; bad token → 400).
- Create: `server/lib/signup-email.js` — bilingual confirm email via `getResend()`/`getMailConfig()` (not the booking ledger), with a button to `confirmUrl`, the unsubscribe link and the physical address; escape all values. Send failure → logged, response still `{ok:true}`.
- Test: `tests/signup-tests.js` section 2 (fake Supabase + mocked Resend): new email → pending row + 1 email with `/inscripcion#t=`; same email again → still 1 row, updated interests, status pending, second email; confirmed → re-signup sets pending; honeypot → `{ok:true}` and no row; cross-origin → 403; rate limit → 429; confirm/unsubscribe flows and bad tokens; unsubscribe clears name/phone/country/interests; contact form still works (one existing contact test re-run).

### Task 3: Confirm and unsubscribe pages

**Files:** Create `inscripcion.html`, `baja.html` (noindex, compact hero like `saldo.html`, no booking modal/popups — add both to the visit-nudge BLOCK list and the promo/popup exclusions in `app.js`), `assets/js/signup-pages.js` (reads `#t=` only from the hash, POSTs once on load, states: loading, done, already, unsubscribed, invalid, error with retry; ES/EN from `content.js` `S.signup`); `vercel.json` rewrites `/inscripcion`, `/baja`. Test section 3 (source checks + vm smoke of body `{token}`).

### Task 4: The form (footer, home, popup)

**Files:** Create `assets/js/signup.js` (`window.GHASignup`): renders the same form into `#signupFooter` (all public pages' footer block) and `#signupHome` (new section in `index.html` before the footer); popup rules exactly as spec 6.5 (30 s or 50 % scroll; never on admin, passengers, checkin, lock, tarjeta, saldo, inscripcion, baja; never in the same visit as the Black Friday popup or the returning-visitor nudge — read their existing session flags in `app.js`; dismissed → not for 30 days; signed up → never, via `localStorage` key `gha_signup_done`, all storage in try/catch). Country select built from an ISO code list with `Intl.DisplayNames` in the site language (fallback: code). C3 appears only when the phone field has text. Submit → POST `/api/subscribe` → message "Revisa tu correo para confirmar" / "Check your email to confirm". Copy in `content.js` `S.signup`; styles in `site.css` (dark text on light cards, focus states, 375 px no overflow). Load `signup.js?v=su1` on every public page that loads `app.js`; bump `content.js`/`app.js` if touched. Tests section 4 (render, required consents block submit, C3 only with phone, payload shape, popup exclusions list, cache-busters). Controller does the browser check (desktop + 375 px, ES).

### Task 5: Checkout opt-in (LIVE money path — must never break payment)

**Files:** `assets/js/app.js` (optional unchecked box under the booking consents, copy above; payload `marketing_optin: {accepted:true, version}` only when checked); `api/create-payment-intent.js` (accept the key; store `marketing_optin_version`/`marketing_optin_at` on the new booking row; invalid value → ignored, never an error); `api/stripe-webhook.js` (after a successful full or deposit payment, best-effort upsert of the customer as `confirmed`, `source:'checkout'`, consents from the booking columns, inside try/catch that only logs — a failure never changes the webhook response); never for quotes. Tests section 5: checkout without the box → no subscriber; with the box → confirmed subscriber after `succeeded`; subscriber insert throwing → booking still paid and webhook OK; unknown/invalid `marketing_optin` → payment unaffected.

### Task 6: Admin "Inscritos" tab and CSV

**Files:** Create `server/admin-handlers/subscribers-list.js` (owner GET; totals by status; rows with filters `status`, `interest`, `country`; newest first; limit 500), `server/admin-handlers/subscriber-update.js` (owner POST `{id, action:'unsubscribe'|'delete'}`; audit `subscriber.unsubscribe` / `subscriber.delete` without personal data), `server/admin-handlers/subscribers-export.js` (owner GET → `text/csv; charset=utf-8`, `Content-Disposition: attachment; filename="inscritos-YYYY-MM-DD.csv"`, only confirmed, uses `toCsv` with `unsubUrl` per row; audit `subscribers.export {count}`); router entries + rewrites `/api/admin-subscribers`, `/api/admin-subscriber-update`, `/api/admin-subscribers-export`. Create `assets/js/admin-subscribers.js` (tab "Inscritos" inside Visitas, owner only: 3 tiles Confirmados / Pendientes / De baja, filters, sortable table date·name·email·phone·country·interests·WhatsApp·status, buttons Dar de baja / Borrar with confirm, "Descargar Excel (CSV)" button and the reminder text "Incluye el enlace de baja de cada persona en cada promoción; si alguien te pide la baja por otro medio, márcala aquí."); hook in `admin.js` minimal; `admin.html` loads it before `admin.js`, bump `admin.js` to `?v=su1`. Tests section 6: admin/staff → 403; owner list/filters; export only confirmed, header/BOM, unsubscribe link per row, audit; delete removes row; XSS escaping in the table.

### Task 7: Retention and privacy page

**Files:** `server/admin-handlers/reminders-run.js` (after the deposit sweep, delete `pending` subscribers with `created_at` older than 30 days; failure logged, never breaks the run; count in the run summary); `security-policy.html` + `content.js` if it mirrors the text (approved copy above, "December 2026"); `docs/loanix/WEB_COMPLIANCE.md` (signups: LOPDP consent, CAN-SPAM address + unsubscribe, FL 501.059 for C3 — record the approved versions and the date of owner approval). Tests section 7: old pending deleted, recent pending and confirmed kept; privacy page contains the new text and no longer the old sentence.

### Release (controller)
Final whole-branch review → fixes → owner OK → apply 0029 in Production → merge `--no-ff` → push → smoke test (sign up with a real address, confirm, unsubscribe, CSV download).

## Review Focus
1. Same email signed up twice, or after unsubscribing → one row, pending again, never two rows; unsubscribed people never appear in the CSV.
2. Mail scanners opening links → nothing confirmed or unsubscribed without the page's POST.
3. Checkout box or subscriber insert failing → the payment and webhook still succeed (Task 5 tests).
4. Excel opening the CSV → accents correct (BOM), no formula execution, one person per line even with commas/newlines in names.
5. The popup never shows on the same visit as the Black Friday popup or the returning-visitor nudge, nor on /saldo, /inscripcion, /baja or the admin.

# Formulario sin vuelos — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The post-payment passenger form and its emails change by product (short food/allergy form for tours, package form without flights), and no customer-facing text says we buy or prepare flights.

**Architecture:** One server function `intakeKind(tourId)` decides `'tour' | 'package'` at request time. `/api/passenger-form` returns the kind and validates/saves per kind. `passengers.js` renders per kind. Email templates 7/8/9/10 branch on the same function. Migration 0029 adds five nullable columns to `booking_passenger_forms`.

**Tech Stack:** Node (Vercel functions, CommonJS), Supabase Postgres, plain-JS frontend, tests as `node tests/<name>-tests.js` printing `PASS`/`FAIL` lines.

**Spec:** `docs/superpowers/specs/2026-12-02-formulario-sin-vuelos-design.md`

## Global Constraints

- Work only in worktree `C:\Users\Luisma\Documents\galahook-sinvuelos` (branch `fix/formulario-sin-vuelos`); another session owns `C:\Users\Luisma\Documents\galahook`.
- Files are CRLF: edit with scripts that preserve `\r\n`, or the Edit tool on exact text.
- No new Vercel function (11/12 in use).
- Nothing already stored is deleted or nulled by the new code paths.
- Customer-facing copy (emails 7/9/10, `passengers.js`, privacy) must not contain `flight`, `vuelo`, `airline`, `aerolínea`, `ticket` except: the San Cristóbal / Quito-Guayaquil arrival fields ("your arrival flight… so we can pick you up") — those are the customer's own flight for pickup.
- Commits: no `Co-Authored-By` trailer (project CLAUDE.md rule).
- Migration 0029 is applied in Production only with the owner's OK, before the merge.

## Review Focus

1. A tour form saved on top of an old draft that already holds passport data must keep that data (tour save writes only names + dietary). → Task 1 test 1.9.
2. A package customer who unchecks the Quito/Guayaquil stay keeps the city and arrival already stored. → Task 1 test 1.12.
3. Stay checked with an old `either` city (or none) cannot be submitted without choosing Quito or Guayaquil. → Task 1 test 1.13.
4. `tour_id` null / unknown → tour form; `custom` and `expedition` → package. → Task 1 tests 1.1–1.5.
5. Emails 7/9/10 for every catalog id contain no flight wording. → Task 3 test 3.1.

---

### Task 1: Server — kind, migration 0029 and `/api/passenger-form`

**Files:**
- Modify: `server/lib/passenger-intake.js` (add + export `intakeKind`)
- Create: `supabase/migrations/0029_passenger_form_arrivals.sql`
- Modify: `api/passenger-form.js`
- Modify: `tests/legal-consent-tests.js` (`freshDb()` booking gets `tour_id: 'p4'`; those tests are about the package form)
- Create: `tests/intake-kind-tests.js` (same fake-Supabase pattern as `tests/legal-consent-tests.js` lines 23–95)

**Interfaces:**
- Produces: `intakeKind(tourId: string|null) -> 'tour'|'package'` from `server/lib/passenger-intake.js`: `'package'` when `getTour(tourId).type === 'package'` or `tourId` is `'expedition'` or `'custom'`; otherwise `'tour'`.
- Produces: `load` response gains `kind` and, inside `form`: `mainland_stay_requested` (boolean, inferred), `mainland_arrival_flight`, `sc_arrival_date`, `sc_arrival_time`, `sc_arrival_flight`.
- Produces: accepted keys inside `body.form`: `mainland_stay_requested` (boolean|null), `mainland_arrival_flight` (≤80), `sc_arrival_date` (real YYYY-MM-DD), `sc_arrival_time` (≤40), `sc_arrival_flight` (≤80). New error code `MISSING_STAY_CITY`.

- [ ] **Step 1: Write the failing tests** in `tests/intake-kind-tests.js`:
  - 1.1 `intakeKind('p4') === 'package'`; 1.2 `intakeKind('expedition') === 'package'`; 1.3 `intakeKind('custom') === 'package'`; 1.4 `intakeKind('kicker') === 'tour'` and `intakeKind('half') === 'tour'` and `intakeKind('private') === 'tour'`; 1.5 `intakeKind(null) === 'tour'` and `intakeKind('nope') === 'tour'`.
  - 1.6 load on a `kicker` booking → `data.kind === 'tour'`; on `p4` → `'package'`.
  - 1.7 tour submit with `[{passenger_number:1, legal_first_name:'Ana', legal_last_name:'Perez', dietary_requirements:'Maní'}]`, `consent:true`, no form/lodging → 200 submitted (no DOB/doc/city needed).
  - 1.8 tour submit missing last name → 400 `MISSING_NAME`; tour submit without consent → 400 `CONSENT_REQUIRED`; tour draft with dietary text and no consent → 400 `CONSENT_REQUIRED`; tour draft with names only and no consent → 200.
  - 1.9 tour save over an existing passenger row holding `nationality:'EC', document_type:'passport', document_number_ciphertext:'c', date_of_birth:'1990-05-05'` keeps all four unchanged.
  - 1.10 package submit with full passenger, `consent:true`, `form:{}` (no city) → 200 submitted (connection city no longer required).
  - 1.11 package draft with `form:{mainland_stay_requested:true, preferred_connection_city:'guayaquil', ecuador_arrival_date:'2027-03-01', ecuador_arrival_time:'14:00', mainland_arrival_flight:'AV 123', sc_arrival_date:'2027-03-02', sc_arrival_time:'10:30', sc_arrival_flight:'LA 1471'}`, `lodging:{needs_hotel:true, nights:1, rooms_required:1, guest_count:2}` → form row has those values, `mainland_stay_requested === true`, one active customer lodging row `destination:'guayaquil', lodging_required:true`.
  - 1.12 then draft with `form:{mainland_stay_requested:false}`, `lodging:{needs_hotel:false}` → `mainland_stay_requested === false`, `preferred_connection_city === 'guayaquil'`, `ecuador_arrival_date === '2027-03-01'`, `mainland_arrival_flight === 'AV 123'` unchanged; lodging row `lodging_required === false`.
  - 1.13 package submit with `form:{mainland_stay_requested:true}` on a form whose stored city is `'either'` → 400 `MISSING_STAY_CITY`.
  - 1.14 package save with passenger lacking `gender`/`baggage_notes` keys over a row holding `gender:'female', baggage_notes:'2 maletas'` keeps both.
  - 1.15 load infers `mainland_stay_requested: true` when the column is null and the customer lodging row has `lodging_required: true`; `false` otherwise.
  - 1.16 migration file adds exactly the five columns with `add column if not exists`, no `drop`, no `grant`.

- [ ] **Step 2: Run** `node tests/intake-kind-tests.js` → FAIL (`intakeKind is not a function`).
- [ ] **Step 3: Implement.**
  - `intakeKind` in `server/lib/passenger-intake.js` (require `./tour-catalog`).
  - `0029_passenger_form_arrivals.sql`: `alter table public.booking_passenger_forms add column if not exists mainland_stay_requested boolean, … mainland_arrival_flight text, … sc_arrival_date date, … sc_arrival_time text, … sc_arrival_flight text;` with length checks `char_length(...) <= 80/40` as named constraints.
  - `api/passenger-form.js`: booking select adds `tour_id`; compute `kind`; `doLoad` adds `kind`, the four new columns and the inferred stay flag; `doSave` branches: `kind === 'tour'` → validate names (+ dietary ≤1000), strict requires both names and `guests` rows, consent strict-always / draft-if-dietary, rows written with only `legal_first_name`, `legal_last_name`, `dietary_requirements`, `active`, `updated_at` (inserts also tenant/form/number), form patch only status/consent/updated_at; `kind === 'package'` → current flow minus `MISSING_CONNECTION_CITY`, plus: if `f.mainland_stay_requested === true` write city/ecuador arrival/`mainland_arrival_flight` and, on submit, require city ∈ {quito, guayaquil} (stored or incoming) else `MISSING_STAY_CITY`; if `false` write only the flag and pass `{needs_hotel:false}` to `upsertCustomerLodging`; always write `sc_*` when present in `f`; `gender`/`baggage_notes` written only when the key is present on the incoming passenger.
- [ ] **Step 4: Run** `node tests/intake-kind-tests.js` and `node tests/legal-consent-tests.js` → all PASS.
- [ ] **Step 5: Commit** `git commit -m "Formulario: tipo tour/paquete en el servidor, llegada a San Cristóbal y estadía opcional (0029)"`

### Task 2: Customer form page `passengers.js`

**Files:**
- Modify: `assets/js/passengers.js`, `passengers.html` (cache-buster on the script tag)
- Test: `tests/intake-kind-tests.js` (append section "página")

**Interfaces:**
- Consumes: `load` → `data.kind`, `data.form.mainland_stay_requested`, `sc_*`, `mainland_arrival_flight` (Task 1).
- Produces: payload — tour: `{ passengers:[{passenger_number, legal_first_name, legal_last_name, dietary_requirements}], consent }`; package: `{ form:{mainland_stay_requested, preferred_connection_city, ecuador_arrival_date, ecuador_arrival_time, mainland_arrival_flight, sc_arrival_date, sc_arrival_time, sc_arrival_flight, connection_notes}, passengers:[…without gender/baggage_notes], lodging:{needs_hotel: <stay checkbox>, …}, consent }`.

- [ ] **Step 1: Write the failing tests** (source regexes, like `legal-consent-tests.js` 24–26):
  - 2.1 no `international_flights_purchased`, `f_intl`, `airline`, `aerolínea`, `preparing flight`, `preparar opciones de vuelos`, `tus vuelos`, `Baggage notes`, `Gender (if required` in `passengers.js`.
  - 2.2 a `STATE.kind === 'tour'` branch exists and its copy contains `¿Hay algo que no come o alguna alergia?` and `Anything they don't eat, or any allergy?`.
  - 2.3 stay checkbox id `f_stay` with copy `¿Desean estadía en Quito o Guayaquil y que los recojamos allá?`; city select offers only `quito` and `guayaquil`.
  - 2.4 fields `f_sc_date`, `f_sc_time`, `f_sc_flight` and hint `Si aún no tienes tu vuelo, déjalo en blanco`.
  - 2.5 `MISSING_STAY_CITY: T(` present in the error map.
  - 2.6 `passengers.html` script tag cache-buster changed from the current value.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement.** Store `kind` in `STATE` at boot; split `render()` into `renderTour()` / `renderPackage()`; stay fields wrapped in a container shown/hidden on `f_stay` change (hidden when unchecked; values stay in the DOM); thank-you copy per kind (tour: "Gracias. Recibimos tus respuestas y las tendremos en cuenta en tu tour." / package: "Gracias. Recibimos los datos de todos los pasajeros. Con ellos organizamos tu viaje."). Tour consent text: authorizes the allergy/food details and minors' names, only to look after them on the tour, linking the privacy policy as today.
- [ ] **Step 4: Run** → PASS (whole file).
- [ ] **Step 5: Commit** `"Formulario: versión corta para tours y paquete sin vuelos en la página"`

### Task 3: Emails 7/8/9/10 by kind

**Files:**
- Modify: `server/lib/email-templates.js` (templates 7–10), `server/admin-handlers/passenger-intake-renew.js:57`, `passenger-intake-request-changes.js:65`, `passenger-intake-review.js:60` (add `tour_id` to the booking select)
- Test: `tests/intake-kind-tests.js` (append section "correos")

**Interfaces:**
- Consumes: `intakeKind` (Task 1).

- [ ] **Step 1: Write the failing tests** (render through the exported registry the way `tests/phase9-tests.js` ~line 417 calls templates):
  - 3.1 for every id in `tour-catalog.TOURS` plus `'custom'` and `null`: invitation, changes-requested and completed `html + text + subject` do not match `/flight|vuelo|airline|aerol|ticket/i`.
  - 3.2 tour invitation subject starts `Any food allergies?` and contains `alergia`; package subject starts `Complete your passenger details` and mentions `Quito o Guayaquil`.
  - 3.3 completed: tour contains `las tendremos en cuenta en tu tour`; package contains `Con ellos organizamos tu viaje`.
  - 3.4 internal (8) shows `Tipo` = `Tour` or `Paquete`; package with stay shows `Estadía en Quito/Guayaquil` and `Llegada a San Cristóbal`.
  - 3.5 the three admin handlers' booking selects include `tour_id`.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** copy as fixed in the spec ("Correos al cliente"); English first, Spanish second, as the file does.
- [ ] **Step 4: Run** this file plus `node tests/phase9-tests.js` → PASS.
- [ ] **Step 5: Commit** `"Correos del formulario: versión de tour y de paquete, sin vuelos"`

### Task 4: Admin panel and "Tickets aéreos"

**Files:**
- Modify: `assets/js/admin.js` (`BK_MSG_TYPES`, `BK_DOC_TYPES`, `bkLabelOf` callers for old rows, `bkFullPaxForm`, `bkRenderPaxDetail`, intakes list/detail), `admin.html` cache-buster for `admin.js`
- Modify: `server/admin-handlers/booking-communication-send.js:35` (drop `air_ticket`), `server/lib/booking-documents.js` (export `NEW_DOC_TYPES` = `DOC_TYPES` without `air_ticket`), `server/admin-handlers/booking-document-save.js:27,69` and `booking-document-upload-url.js:41` (validate against `NEW_DOC_TYPES`)
- Modify: `server/admin-handlers/passenger-intakes-list.js` (select new columns + booking `tour_id`; item `kind`; `missing_arrival` only for packages and based on `sc_arrival_date`; `connection_tbd_unresolved` only when stay requested), `passenger-intake-detail.js` (add `kind`)
- Test: `tests/intake-kind-tests.js` (append section "panel")

- [ ] **Step 1: Write the failing tests:** 4.1 `booking-communication-send.js` MESSAGE_TYPES has no `air_ticket`; 4.2 `NEW_DOC_TYPES` excludes `air_ticket`, `DOC_TYPES` still includes it; 4.3 `admin.js` `BK_MSG_TYPES`/`BK_DOC_TYPES` have no `air_ticket`, but an old-label map still names it (`Ticket aéreo`); 4.4 `admin.js` has no `Vuelos internacionales comprados` and has `Llegada a San Cristóbal` and `Estadía en Quito/Guayaquil`; 4.5 list handler alert logic: tour form with no arrival → no `missing_arrival` (run the handler with the fake client).
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** → PASS, plus `node tests/phase9-tests.js` and `node tests/phase9-corrections-tests.js`.
- [ ] **Step 5: Commit** `"Panel: sin tickets aéreos; formulario muestra tipo, estadía y llegada a San Cristóbal"`

### Task 5: Privacy policy

**Files:**
- Modify: `security-policy.html` (items at lines 31, 32, 51 — both `data-en`/`data-es` and the visible text)
- Test: `tests/intake-kind-tests.js` (append section "privacidad")

- [ ] **Step 1: Write the failing tests:** 5.1 no `airlines`, `aerolíneas`, `flights, lodging`, `vuelos, alojamiento`, `tickets or vouchers`, `tickets o vouchers`, `gender`, `baggage notes` in `security-policy.html`; 5.2 contains `alojamiento, embarcaciones, traslados y guías`; 5.3 the passenger item says tours ask only names and, optionally, allergies (`en los tours solo pedimos`), and packages the document details plus arrival for pickup (`para recogerte`); 5.4 `node tests/legal-consent-tests.js` still all PASS (test 34 text kept).
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement** (ES and EN in parallel, same facts). **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `"Privacidad: sin vuelos ni aerolíneas; tours solo nombres y alergias"`

### Task 6: Whole-branch verification (no code)

- [ ] Run every `tests/*-tests.js` in a loop and count PASS/FAIL; `node --check` every changed `.js`.
- [ ] Local preview of `passengers.html` (tour and package) via the scratchpad mock server with a stubbed `/api/passenger-form`; screenshots ES for the owner.
- [ ] Owner approves texts (privacy included) → apply 0029 in Production (owner OK) → merge `--no-ff` → verify live.

-- =====================================================================
-- LOAN-IX Booking Engine — 0029_marketing_subscribers
-- Lista de promociones (inscripciones con doble confirmación por correo).
--
-- Aditiva y re-ejecutable (if not exists / drop constraint if exists).
-- No toca datos existentes.
--
-- 1) marketing_subscribers: un correo por tenant (lower(email)), con la
--    evidencia del consentimiento (fechas, versión, página, idioma, hash
--    de IP; nunca la IP en claro). RLS activada SIN políticas: solo el
--    service role (servidor) lee y escribe.
-- 2) bookings: marcas de la casilla opcional de promociones del pago.
-- =====================================================================

begin;

create table if not exists public.marketing_subscribers (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null,
  email text not null,
  name text,
  phone text,
  country text,                       -- ISO-3166 alpha-2
  interests text[],
  lang text,
  status text not null default 'pending',
  source text not null,
  source_page text,
  consent_version text,
  consent_email_at timestamptz,
  consent_adult_at timestamptz,
  consent_whatsapp_at timestamptz,
  ip_hash text,
  confirmed_at timestamptz,
  unsubscribed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.marketing_subscribers
  drop constraint if exists chk_marketing_subscribers_status;
alter table public.marketing_subscribers
  add constraint chk_marketing_subscribers_status
  check (status in ('pending', 'confirmed', 'unsubscribed'));

alter table public.marketing_subscribers
  drop constraint if exists chk_marketing_subscribers_source;
alter table public.marketing_subscribers
  add constraint chk_marketing_subscribers_source
  check (source in ('footer', 'home', 'popup', 'checkout'));

-- Un correo por tenant, sin distinguir mayúsculas.
create unique index if not exists uq_marketing_subscribers_tenant_email
  on public.marketing_subscribers (tenant_id, lower(email));

-- Apoyo: exportación (confirmados) y barrido diario de pendientes viejos.
create index if not exists idx_marketing_subscribers_status
  on public.marketing_subscribers (tenant_id, status, created_at desc);

-- RLS activada y SIN políticas: anon/authenticated no pueden leer ni escribir.
alter table public.marketing_subscribers enable row level security;

-- 2) Casilla opcional de promociones en el pago.
alter table public.bookings
  add column if not exists marketing_optin_version text,
  add column if not exists marketing_optin_at timestamptz;

commit;

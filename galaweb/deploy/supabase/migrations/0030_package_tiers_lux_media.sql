-- =====================================================================
-- LOAN-IX Booking Engine — 0030_package_tiers_lux_media
-- Correcciones del owner (2026-12-17): cada paquete se vende en dos
-- niveles de hotel, LUX (id original) y MEDIA (id + "m"), y se añade el
-- paquete Island Hopping de 10 días (3 islas).
--
-- Ejecutar UNA sola vez, manualmente, tras revisión y con aprobación del
-- owner. (Esta migración NO se ejecuta desde Claude.)
--
-- Qué hace (aditiva e idempotente):
--   1) Amplía los CHECK de package_prices / package_price_history a los
--      ids nuevos: p4m, p7m, p8scm, p8ism, p10, p10m.
--   2) Siembra el precio published v1 de esos 6 ids con los montos del
--      documento del owner (por persona, en centavos). Si ya existe un
--      published para el id, no lo toca.
--   3) Registra el origen v1 en el historial (sin duplicar).
--
-- Qué NO hace:
--   · No cambia los precios LUX vigentes (p4, p7, p8sc, p8is ya publicados
--     con los mismos montos del documento).
--   · No borra p3 (Island Escape): queda en la tabla para reservas
--     históricas; el servidor ya no lo vende (retired en tour-catalog.js).
--   · No crea reglas de descuento: XMAS20 hoy existe por tour_id solo para
--     los ids LUX. Si el owner quiere la promo en MEDIA y Island Hopping,
--     se agrega desde el panel (Descuentos).
-- =====================================================================

begin;

alter table public.package_prices drop constraint if exists chk_pp_package;
alter table public.package_prices add constraint chk_pp_package
  check (package_id in ('p3','p4','p4m','p7','p7m','p8sc','p8scm','p8is','p8ism','p10','p10m'));

alter table public.package_price_history drop constraint if exists chk_pph_package;
alter table public.package_price_history add constraint chk_pph_package
  check (package_id in ('p3','p4','p4m','p7','p7m','p8sc','p8scm','p8is','p8ism','p10','p10m'));

insert into public.package_prices
  (tenant_id, package_id, base_price_cents, currency, status, pricing_version, effective_from, published_at)
values
  ('hook-adventure', 'p4m',   359900, 'USD', 'published', 1, now(), now()),  -- Hook Signature MEDIA
  ('hook-adventure', 'p7m',   429900, 'USD', 'published', 1, now(), now()),  -- Wild Galápagos MEDIA
  ('hook-adventure', 'p8scm', 471900, 'USD', 'published', 1, now(), now()),  -- Island Hopper SCZ & SCY MEDIA
  ('hook-adventure', 'p8ism', 471900, 'USD', 'published', 1, now(), now()),  -- Island Hopper SCZ & ISA MEDIA
  ('hook-adventure', 'p10',   580000, 'USD', 'published', 1, now(), now()),  -- Island Hopping 10 días LUX
  ('hook-adventure', 'p10m',  499900, 'USD', 'published', 1, now(), now())   -- Island Hopping 10 días MEDIA
on conflict (tenant_id, package_id) where status = 'published' do nothing;

insert into public.package_price_history
  (tenant_id, package_id, old_price_cents, new_price_cents, old_version, new_version, action, change_reason)
select pp.tenant_id, pp.package_id, null, pp.base_price_cents, null, 1, 'publish', 'Initial seed (LUX/MEDIA tiers, 2026-12-17)'
from public.package_prices pp
where pp.status = 'published' and pp.pricing_version = 1
  and pp.package_id in ('p4m','p7m','p8scm','p8ism','p10','p10m')
  and not exists (
    select 1 from public.package_price_history h
    where h.tenant_id = pp.tenant_id and h.package_id = pp.package_id
      and h.action = 'publish' and h.new_version = 1
  );

commit;

-- =====================================================================
-- Verificación sugerida (solo lectura) tras aplicar:
--   select package_id, base_price_cents, pricing_version
--   from public.package_prices where status='published' order by package_id;
-- Deben aparecer p4m=359900, p7m=429900, p8scm=471900, p8ism=471900,
--   p10=580000, p10m=499900 (además de los LUX que ya estaban).
-- Hasta aplicarla, la web muestra "Precio temporalmente no disponible" en
-- las opciones MEDIA y en Island Hopping (no se puede cobrar sin precio).
-- =====================================================================

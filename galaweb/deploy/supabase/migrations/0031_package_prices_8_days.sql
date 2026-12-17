-- =========================================================
-- 0031 — Precio de los dos paquetes de 8 días (owner, 2026-12-17)
--   Island Hopper Santa Cruz + San Cristóbal (p8sc / p8scm) y
--   Island Hopper Santa Cruz + Isabela (p8is / p8ism):
--   LUX $5,319 → $5,350 · MEDIA $4,719 → $4,750 por persona.
-- Igual que update_package_price_atomic: archiva la fila publicada,
-- publica la nueva versión y deja el cambio en el historial
-- (append-only). Idempotente: si el precio ya es el nuevo, no hace nada.
-- =========================================================
do $$
declare
  r      record;
  v_old  public.package_prices;
  v_next integer;
begin
  for r in select * from (values ('p8sc', 535000), ('p8is', 535000), ('p8scm', 475000), ('p8ism', 475000)) v(pkg, cents) loop
    perform pg_advisory_xact_lock(hashtext('hook-adventure|' || r.pkg)::bigint);
    select * into v_old from public.package_prices
     where tenant_id = 'hook-adventure' and package_id = r.pkg and status = 'published'
     for update;
    if v_old.id is not null and v_old.base_price_cents = r.cents then continue; end if;
    select coalesce(max(pricing_version), 0) + 1 into v_next from public.package_prices
     where tenant_id = 'hook-adventure' and package_id = r.pkg and pricing_version is not null;
    if v_old.id is not null then
      update public.package_prices set status = 'archived', updated_at = now() where id = v_old.id;
    end if;
    insert into public.package_prices
      (tenant_id, package_id, base_price_cents, currency, status, pricing_version, effective_from, published_at)
    values ('hook-adventure', r.pkg, r.cents, 'USD', 'published', v_next, now(), now());
    insert into public.package_price_history
      (tenant_id, package_id, old_price_cents, new_price_cents, old_version, new_version, changed_by_user_id, change_reason, action)
    values ('hook-adventure', r.pkg, v_old.base_price_cents, r.cents, v_old.pricing_version, v_next, null,
            'Pedido del owner (2026-12-17): paquetes de 8 días a $5,350 LUX / $4,750 MEDIA', 'publish');
  end loop;
end $$;

-- Verificación: p8sc=535000, p8is=535000, p8scm=475000, p8ism=475000 (published)
-- select package_id, base_price_cents, pricing_version from public.package_prices
--  where tenant_id = 'hook-adventure' and status = 'published' and package_id like 'p8%' order by 1;

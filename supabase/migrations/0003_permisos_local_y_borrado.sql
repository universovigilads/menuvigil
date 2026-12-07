-- ============================================================
-- 0003 · Permisos del usuario de local y borrado de usuarios
-- Ejecutar una vez en Supabase > SQL Editor.
-- ============================================================

-- 1) Cartas: el usuario de local solo ve las cartas asignadas a SU local (solo lectura).
--    Admin, comercial, cartas y editor siguen viendo todas.
create or replace function public.puede_ver_carta(p_carta uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.tiene_rol(array['admin','comercial','cartas','editor']::public.rol[])
      or (public.mi_rol() = 'encargado'
          and exists (select 1 from public.carta_locales cl where cl.carta_id = p_carta and cl.local_id = public.mi_local()))
$$;
grant execute on function public.puede_ver_carta(uuid) to authenticated;

drop policy if exists cartas_ver on public.cartas;
create policy cartas_ver on public.cartas for select to authenticated using (public.puede_ver_carta(id));

drop policy if exists carta_locales_ver on public.carta_locales;
create policy carta_locales_ver on public.carta_locales for select to authenticated using (public.puede_ver_carta(carta_id));

drop policy if exists carta_productos_ver on public.carta_productos;
create policy carta_productos_ver on public.carta_productos for select to authenticated using (public.puede_ver_carta(carta_id));

drop policy if exists carta_versiones_ver on public.carta_versiones;
create policy carta_versiones_ver on public.carta_versiones for select to authenticated using (public.puede_ver_carta(carta_id));

-- 2) Borrar un usuario no borra el historial: quedan las gift cards, canjes y actividad,
--    con el autor en blanco.
do $$
declare r record;
begin
  for r in
    select con.conname, cl.relname as tabla, att.attname as columna
    from pg_constraint con
    join pg_class cl on cl.oid = con.conrelid
    join pg_namespace ns on ns.oid = cl.relnamespace
    join pg_attribute att on att.attrelid = con.conrelid and att.attnum = con.conkey[1]
    where con.contype = 'f' and ns.nspname = 'public'
      and con.confrelid = 'public.perfiles'::regclass
  loop
    execute format('alter table public.%I drop constraint %I', r.tabla, r.conname);
    execute format('alter table public.%I add constraint %I foreign key (%I) references public.perfiles(id) on delete set null',
                   r.tabla, r.conname, r.columna);
  end loop;
end $$;

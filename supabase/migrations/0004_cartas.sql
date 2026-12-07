-- ============================================================
-- 0004 · Cartas: estructura para precios, historial e impresión
-- Ejecutar una vez en Supabase > SQL Editor (antes del 0005).
-- ============================================================

-- Locales nuevos que tienen carta propia
insert into public.locales (nombre, marca) values
  ('Planta 1', 'Vigil Wine Club'),
  ('Chachingo Fábrica', 'Chachingo')
on conflict (nombre) do nothing;

-- Datos de cada carta
alter table public.cartas add column if not exists zona text;
alter table public.cartas add column if not exists telefono text;
alter table public.cartas add column if not exists prefijo text unique;   -- BUR, CHI… (prefijo del ID de producto)
alter table public.cartas add column if not exists orden integer not null default 0;
alter table public.cartas add column if not exists url_butter text;

-- Datos de cada producto
alter table public.carta_productos add column if not exists descripcion text;
alter table public.carta_productos add column if not exists destacado boolean not null default false;
alter table public.carta_productos add column if not exists imagen text;
alter table public.carta_productos add column if not exists activo boolean not null default true;
alter table public.carta_productos add column if not exists actualizado_por uuid references public.perfiles(id) on delete set null default auth.uid();
create index if not exists carta_productos_carta_orden_idx on public.carta_productos (carta_id, orden);

-- Historial de cambios de precio y nombre (quién, cuándo, antes y después)
create table if not exists public.carta_cambios (
  id          bigint generated always as identity primary key,
  carta_id    uuid not null references public.cartas(id) on delete cascade,
  codigo      text not null,
  campo       text not null,
  antes       text,
  despues     text,
  usuario_id  uuid references public.perfiles(id) on delete set null default auth.uid(),
  creado_en   timestamptz not null default now()
);
create index if not exists carta_cambios_carta_idx on public.carta_cambios (carta_id, creado_en desc);
alter table public.carta_cambios enable row level security;
drop policy if exists carta_cambios_ver on public.carta_cambios;
create policy carta_cambios_ver on public.carta_cambios for select to authenticated using (public.puede_ver_carta(carta_id));
grant select on public.carta_cambios to authenticated;

create or replace function public.registrar_cambio_producto()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.precio is distinct from old.precio then
    insert into public.carta_cambios (carta_id, codigo, campo, antes, despues) values (new.carta_id, new.codigo, 'precio', old.precio::text, new.precio::text);
  end if;
  if new.nombre is distinct from old.nombre then
    insert into public.carta_cambios (carta_id, codigo, campo, antes, despues) values (new.carta_id, new.codigo, 'nombre', old.nombre, new.nombre);
  end if;
  if new.activo is distinct from old.activo then
    insert into public.carta_cambios (carta_id, codigo, campo, antes, despues) values (new.carta_id, new.codigo, 'activo', old.activo::text, new.activo::text);
  end if;
  if (new.precio, new.nombre, new.descripcion, new.activo) is distinct from (old.precio, old.nombre, old.descripcion, old.activo) then
    new.actualizado_en := now();
    new.actualizado_por := auth.uid();
    update public.cartas set actualizada_en = now() where id = new.carta_id;
  end if;
  return new;
end $$;

drop trigger if exists al_cambiar_producto on public.carta_productos;
create trigger al_cambiar_producto before update on public.carta_productos
  for each row execute function public.registrar_cambio_producto();

-- Próximo ID libre de una carta (ej. BUR-0057) para productos nuevos
create or replace function public.siguiente_codigo(p_carta uuid)
returns text language sql stable security definer set search_path = public as $$
  select c.prefijo || '-' || lpad((coalesce(max(nullif(regexp_replace(p.codigo, '^.*-', ''), '')::int), 0) + 1)::text, 4, '0')
  from public.cartas c left join public.carta_productos p on p.carta_id = c.id
  where c.id = p_carta group by c.prefijo
$$;
grant execute on function public.siguiente_codigo(uuid) to authenticated;

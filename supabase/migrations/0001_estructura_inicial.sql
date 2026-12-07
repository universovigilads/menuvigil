-- ============================================================
-- Menú Vigil (menuvigil.com) · Estructura inicial de la base (Supabase)
-- Ejecutar una sola vez en: Supabase > SQL Editor > New query
-- ============================================================

create extension if not exists pgcrypto;

-- ---------- Roles ----------
do $$ begin
  create type public.rol as enum ('admin', 'comercial', 'cartas', 'editor', 'encargado');
exception when duplicate_object then null; end $$;

-- ---------- Locales ----------
create table if not exists public.locales (
  id          uuid primary key default gen_random_uuid(),
  nombre      text not null unique,
  marca       text,
  direccion   text,
  activo      boolean not null default true,
  creado_en   timestamptz not null default now()
);

-- ---------- Perfiles (1 por usuario de Supabase Auth) ----------
-- rol null = usuario sin acceso hasta que un admin le asigne uno.
create table if not exists public.perfiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  nombre      text not null default '',
  email       text not null,
  rol         public.rol,
  local_id    uuid references public.locales(id) on delete set null,
  activo      boolean not null default true,
  creado_en   timestamptz not null default now(),
  constraint encargado_con_local check (rol is distinct from 'encargado' or local_id is not null)
);

-- Crea el perfil automáticamente cuando se crea un usuario en Auth
create or replace function public.crear_perfil()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.perfiles (id, email, nombre)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'nombre', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists al_crear_usuario on auth.users;
create trigger al_crear_usuario after insert on auth.users
  for each row execute function public.crear_perfil();

-- ---------- Funciones de permisos (usadas por RLS) ----------
create or replace function public.mi_rol()
returns public.rol language sql stable security definer set search_path = public as $$
  select rol from public.perfiles where id = auth.uid() and activo
$$;

create or replace function public.mi_local()
returns uuid language sql stable security definer set search_path = public as $$
  select local_id from public.perfiles where id = auth.uid() and activo
$$;

create or replace function public.tiene_rol(roles public.rol[])
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.mi_rol() = any(roles), false)
$$;

-- ---------- Cartas ----------
create table if not exists public.cartas (
  id               uuid primary key default gen_random_uuid(),
  nombre           text not null,
  archivo_original text,                -- ruta en Storage (bucket "cartas")
  version          integer not null default 0,
  slug             text unique,         -- menuvigil.com/<slug>
  actualizada_en   timestamptz,
  creado_en        timestamptz not null default now()
);

create table if not exists public.carta_locales (
  carta_id  uuid not null references public.cartas(id) on delete cascade,
  local_id  uuid not null references public.locales(id) on delete cascade,
  primary key (carta_id, local_id)
);

create table if not exists public.carta_productos (
  id         uuid primary key default gen_random_uuid(),
  carta_id   uuid not null references public.cartas(id) on delete cascade,
  codigo     text not null,             -- ID fijo del Excel / Sheets
  categoria  text,
  nombre     text not null,
  precio     numeric(12,2) not null,
  orden      integer not null default 0,
  pdf_ref    jsonb,                     -- ubicación del texto en el PDF original
  actualizado_en timestamptz not null default now(),
  unique (carta_id, codigo)
);

create table if not exists public.carta_versiones (
  id          uuid primary key default gen_random_uuid(),
  carta_id    uuid not null references public.cartas(id) on delete cascade,
  version     integer not null,
  archivo_pdf text,
  cambios     jsonb not null default '[]',
  creado_por  uuid references public.perfiles(id),
  creado_en   timestamptz not null default now(),
  unique (carta_id, version)
);

create table if not exists public.importaciones (
  id          uuid primary key default gen_random_uuid(),
  carta_id    uuid not null references public.cartas(id) on delete cascade,
  archivo     text,
  diferencias jsonb not null default '[]',
  estado      text not null default 'pendiente' check (estado in ('pendiente', 'aplicada', 'cancelada')),
  creado_por  uuid references public.perfiles(id),
  creado_en   timestamptz not null default now()
);

-- ---------- Convenios y vouchers ----------
create table if not exists public.convenios (
  id         uuid primary key default gen_random_uuid(),
  nombre     text not null,
  local_id   uuid references public.locales(id),
  activo     boolean not null default true,
  creado_en  timestamptz not null default now()
);

create sequence if not exists public.voucher_seq start 1;
create table if not exists public.vouchers (
  id           uuid primary key default gen_random_uuid(),
  codigo       text not null unique default ('VC-' || lpad(nextval('public.voucher_seq')::text, 4, '0')),
  convenio_id  uuid not null references public.convenios(id),
  local_id     uuid not null references public.locales(id),
  monto        numeric(12,2) not null check (monto > 0),
  a_nombre_de  text,
  vence        date not null,
  estado       text not null default 'emitido' check (estado in ('emitido', 'canjeado', 'anulado')),
  canjeado_en  timestamptz,
  canjeado_por uuid references public.perfiles(id),
  creado_por   uuid references public.perfiles(id),
  creado_en    timestamptz not null default now()
);

-- ---------- Gift cards ----------
create sequence if not exists public.gift_card_seq start 1;
create table if not exists public.gift_cards (
  id           uuid primary key default gen_random_uuid(),
  codigo       text not null unique default ('GC-' || lpad(nextval('public.gift_card_seq')::text, 4, '0')),
  titular      text not null,
  dni          text not null,
  monto        numeric(12,2) not null check (monto > 0),
  local_id     uuid not null references public.locales(id),
  comprador    text,
  comprada_el  date not null default current_date,
  vence        date not null,
  canjeada_en  timestamptz,
  canjeada_por uuid references public.perfiles(id),
  creado_por   uuid references public.perfiles(id),
  creado_en    timestamptz not null default now(),
  check (vence >= comprada_el)
);
create index if not exists gift_cards_dni_idx on public.gift_cards (dni);

-- ---------- Contenido del sitio ----------
create table if not exists public.contenido_web (
  id             uuid primary key default gen_random_uuid(),
  seccion        text not null unique,
  etiqueta       text not null,
  titulo         text,
  texto          text,
  botones        jsonb not null default '[]',   -- [{ "texto": "...", "link": "..." }]
  imagen         text,
  orden          integer not null default 0,
  publicado      boolean not null default false,
  actualizado_por uuid references public.perfiles(id),
  actualizado_en timestamptz not null default now()
);

-- ---------- Actividad ----------
create table if not exists public.actividad (
  id          bigint generated always as identity primary key,
  usuario_id  uuid references public.perfiles(id) default auth.uid(),
  modulo      text not null,
  accion      text not null,
  detalle     text,
  creado_en   timestamptz not null default now()
);

-- ============================================================
-- Canje seguro (el encargado no puede editar montos ni fechas,
-- solo canjear lo de su local si está vigente)
-- ============================================================
create or replace function public.canjear_gift_card(p_codigo text)
returns public.gift_cards language plpgsql security definer set search_path = public as $$
declare g public.gift_cards;
begin
  select * into g from public.gift_cards where codigo = upper(p_codigo) for update;
  if not found then raise exception 'No existe la gift card %', p_codigo; end if;
  if not public.tiene_rol(array['admin','comercial']::public.rol[])
     and not (public.mi_rol() = 'encargado' and g.local_id = public.mi_local()) then
    raise exception 'Esta gift card no corresponde a tu local';
  end if;
  if g.canjeada_en is not null then raise exception 'La gift card ya fue canjeada'; end if;
  if g.vence < (now() at time zone 'America/Argentina/Buenos_Aires')::date then
    raise exception 'La gift card está vencida';
  end if;
  update public.gift_cards set canjeada_en = now(), canjeada_por = auth.uid() where id = g.id returning * into g;
  insert into public.actividad (modulo, accion, detalle) values ('gift_cards', 'canje', g.codigo);
  return g;
end $$;

create or replace function public.canjear_voucher(p_codigo text)
returns public.vouchers language plpgsql security definer set search_path = public as $$
declare v public.vouchers;
begin
  select * into v from public.vouchers where codigo = upper(p_codigo) for update;
  if not found then raise exception 'No existe el voucher %', p_codigo; end if;
  if not public.tiene_rol(array['admin','comercial']::public.rol[])
     and not (public.mi_rol() = 'encargado' and v.local_id = public.mi_local()) then
    raise exception 'Este voucher no corresponde a tu local';
  end if;
  if v.estado <> 'emitido' then raise exception 'El voucher no está disponible (%)', v.estado; end if;
  if v.vence < (now() at time zone 'America/Argentina/Buenos_Aires')::date then
    raise exception 'El voucher está vencido';
  end if;
  update public.vouchers set estado = 'canjeado', canjeado_en = now(), canjeado_por = auth.uid() where id = v.id returning * into v;
  insert into public.actividad (modulo, accion, detalle) values ('vouchers', 'canje', v.codigo);
  return v;
end $$;

-- ============================================================
-- Seguridad por filas (RLS)
-- ============================================================
alter table public.locales          enable row level security;
alter table public.perfiles         enable row level security;
alter table public.cartas           enable row level security;
alter table public.carta_locales    enable row level security;
alter table public.carta_productos  enable row level security;
alter table public.carta_versiones  enable row level security;
alter table public.importaciones    enable row level security;
alter table public.convenios        enable row level security;
alter table public.vouchers         enable row level security;
alter table public.gift_cards       enable row level security;
alter table public.contenido_web    enable row level security;
alter table public.actividad        enable row level security;

-- Locales: todos los usuarios con rol los ven; solo admin los edita
create policy locales_ver on public.locales for select to authenticated using (public.mi_rol() is not null);
create policy locales_admin on public.locales for all to authenticated
  using (public.tiene_rol(array['admin']::public.rol[])) with check (public.tiene_rol(array['admin']::public.rol[]));

-- Perfiles: cada uno ve el suyo; admin ve y edita todos
create policy perfiles_propio on public.perfiles for select to authenticated using (id = auth.uid());
create policy perfiles_admin on public.perfiles for all to authenticated
  using (public.tiene_rol(array['admin']::public.rol[])) with check (public.tiene_rol(array['admin']::public.rol[]));

-- Cartas: las ven todos los roles; editan admin y gestor de cartas
create policy cartas_ver on public.cartas for select to authenticated using (public.mi_rol() is not null);
create policy cartas_editar on public.cartas for all to authenticated
  using (public.tiene_rol(array['admin','cartas']::public.rol[])) with check (public.tiene_rol(array['admin','cartas']::public.rol[]));
create policy carta_locales_ver on public.carta_locales for select to authenticated using (public.mi_rol() is not null);
create policy carta_locales_editar on public.carta_locales for all to authenticated
  using (public.tiene_rol(array['admin','cartas']::public.rol[])) with check (public.tiene_rol(array['admin','cartas']::public.rol[]));
create policy carta_productos_ver on public.carta_productos for select to authenticated using (public.mi_rol() is not null);
create policy carta_productos_editar on public.carta_productos for all to authenticated
  using (public.tiene_rol(array['admin','cartas']::public.rol[])) with check (public.tiene_rol(array['admin','cartas']::public.rol[]));
create policy carta_versiones_ver on public.carta_versiones for select to authenticated using (public.mi_rol() is not null);
create policy carta_versiones_editar on public.carta_versiones for all to authenticated
  using (public.tiene_rol(array['admin','cartas']::public.rol[])) with check (public.tiene_rol(array['admin','cartas']::public.rol[]));
create policy importaciones_cartas on public.importaciones for all to authenticated
  using (public.tiene_rol(array['admin','cartas']::public.rol[])) with check (public.tiene_rol(array['admin','cartas']::public.rol[]));

-- Convenios: admin y comercial todo; encargado solo los de su local (lectura)
create policy convenios_comercial on public.convenios for all to authenticated
  using (public.tiene_rol(array['admin','comercial']::public.rol[])) with check (public.tiene_rol(array['admin','comercial']::public.rol[]));
create policy convenios_local on public.convenios for select to authenticated
  using (public.mi_rol() = 'encargado' and local_id = public.mi_local());

-- Vouchers: admin y comercial todo; encargado solo lee los de su local (canjea con canjear_voucher)
create policy vouchers_comercial on public.vouchers for all to authenticated
  using (public.tiene_rol(array['admin','comercial']::public.rol[])) with check (public.tiene_rol(array['admin','comercial']::public.rol[]));
create policy vouchers_local on public.vouchers for select to authenticated
  using (public.mi_rol() = 'encargado' and local_id = public.mi_local());

-- Gift cards: idem vouchers
create policy gift_cards_comercial on public.gift_cards for all to authenticated
  using (public.tiene_rol(array['admin','comercial']::public.rol[])) with check (public.tiene_rol(array['admin','comercial']::public.rol[]));
create policy gift_cards_local on public.gift_cards for select to authenticated
  using (public.mi_rol() = 'encargado' and local_id = public.mi_local());

-- Contenido web: el sitio público lee lo publicado; editan admin y editor
create policy contenido_publico on public.contenido_web for select to anon, authenticated using (publicado or public.mi_rol() is not null);
create policy contenido_editar on public.contenido_web for all to authenticated
  using (public.tiene_rol(array['admin','editor']::public.rol[])) with check (public.tiene_rol(array['admin','editor']::public.rol[]));

-- Actividad: cualquiera con rol registra; solo admin y comercial leen
create policy actividad_registrar on public.actividad for insert to authenticated
  with check (public.mi_rol() is not null and usuario_id = auth.uid());
create policy actividad_ver on public.actividad for select to authenticated
  using (public.tiene_rol(array['admin','comercial']::public.rol[]));

grant execute on function public.canjear_gift_card(text) to authenticated;
grant execute on function public.canjear_voucher(text) to authenticated;

-- ============================================================
-- Archivos (Storage)
-- ============================================================
insert into storage.buckets (id, name, public) values ('cartas', 'cartas', false) on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('sitio', 'sitio', true) on conflict (id) do nothing;

create policy cartas_archivos_ver on storage.objects for select to authenticated
  using (bucket_id = 'cartas' and public.mi_rol() is not null);
create policy cartas_archivos_subir on storage.objects for insert to authenticated
  with check (bucket_id = 'cartas' and public.tiene_rol(array['admin','cartas']::public.rol[]));
create policy cartas_archivos_editar on storage.objects for update to authenticated
  using (bucket_id = 'cartas' and public.tiene_rol(array['admin','cartas']::public.rol[]));
create policy sitio_archivos_subir on storage.objects for insert to authenticated
  with check (bucket_id = 'sitio' and public.tiene_rol(array['admin','editor']::public.rol[]));
create policy sitio_archivos_editar on storage.objects for update to authenticated
  using (bucket_id = 'sitio' and public.tiene_rol(array['admin','editor']::public.rol[]));

-- ============================================================
-- Datos iniciales
-- ============================================================
insert into public.locales (nombre, marca) values
  ('Chachingo Arístides', 'Chachingo'),
  ('Chachingo Dalvian', 'Chachingo'),
  ('Chachingo Palmares', 'Chachingo'),
  ('Chachingo Circuito', 'Chachingo'),
  ('Chachingo Luján', 'Chachingo'),
  ('Katsu Dalvian', 'Katsu'),
  ('Katsu Luján', 'Katsu'),
  ('Bur 22', 'Bur 22'),
  ('Bistró CV Palmares', 'Bistró CV'),
  ('República Palmares', 'República'),
  ('La Cantina de Chipirón', 'Chipirón'),
  ('Chipirón Planta Uno', 'Chipirón'),
  ('Vigil Wine Club Aeropuerto Pre Embarque', 'Vigil Wine Club'),
  ('Vigil Wine Club Aeropuerto Puerta 7', 'Vigil Wine Club')
on conflict (nombre) do nothing;

insert into public.contenido_web (seccion, etiqueta, orden) values
  ('portada', 'Portada', 1),
  ('historia', 'Historia de la familia', 2),
  ('marcas', 'Marcas', 3),
  ('tienda', 'Tienda online', 4),
  ('reservas', 'Reservas', 5),
  ('pie', 'Pie y redes', 6)
on conflict (seccion) do nothing;

-- ============================================================
-- PERMISOS DE LA API (explícitos: no depender de la opción
-- "Grant API access to new tables automatically" del proyecto)
-- La seguridad real la dan las políticas RLS de arriba.
-- ============================================================
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant select on public.contenido_web to anon;
grant execute on function public.mi_rol() to anon, authenticated;
grant execute on function public.mi_local() to authenticated;
grant execute on function public.tiene_rol(public.rol[]) to authenticated;

-- ============================================================
-- PRIMER ADMINISTRADOR
-- 1) Supabase > Authentication > Users > Add user (con tu email y contraseña)
-- 2) Ejecutá (con tu email):
--    update public.perfiles set rol = 'admin', nombre = 'Nico B.' where email = 'TU_EMAIL';
-- ============================================================

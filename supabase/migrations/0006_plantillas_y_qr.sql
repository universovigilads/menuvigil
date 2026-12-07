-- ============================================================
-- 0006 · Carta impresa (PDF del diseñador) y carta online (QR)
-- Ejecutar una vez en Supabase > SQL Editor (después del 0005c).
-- ============================================================

-- Plantilla = PDF original del diseñador con cada precio marcado
create table if not exists public.carta_plantillas (
  id         uuid primary key default gen_random_uuid(),
  carta_id   uuid not null references public.cartas(id) on delete cascade,
  nombre     text not null,              -- "Carta B4", "Cafetería A4"
  archivo    text not null,              -- /public/plantillas/<archivo>.pdf
  formato    text,                       -- A4, B4…
  orden      integer not null default 0,
  creado_en  timestamptz not null default now(),
  unique (carta_id, archivo)
);

-- Cada precio impreso en la plantilla y el producto del que toma el precio
create table if not exists public.plantilla_precios (
  id            uuid primary key default gen_random_uuid(),
  plantilla_id  uuid not null references public.carta_plantillas(id) on delete cascade,
  marca         text not null,           -- marcador dentro del PDF (#CB001)
  pagina        integer not null,
  original      text not null,           -- precio impreso por el diseñador ("$34.800")
  nombre_impreso text,                   -- texto de la carta ("PICADA DEL 10")
  producto_id   uuid references public.carta_productos(id) on delete set null,
  digitos_faltantes text not null default '',  -- números que la fuente del PDF no trae
  x numeric, y numeric,
  unique (plantilla_id, marca)
);

-- Historial de cartas impresas generadas
create table if not exists public.carta_impresiones (
  id           bigint generated always as identity primary key,
  carta_id     uuid not null references public.cartas(id) on delete cascade,
  plantilla_id uuid references public.carta_plantillas(id) on delete set null,
  precios      jsonb not null default '[]',
  usuario_id   uuid references public.perfiles(id) on delete set null default auth.uid(),
  creado_en    timestamptz not null default now()
);

-- Carta online: lo que muestra el QR. Solo cambia al tocar "Publicar y generar QR".
create table if not exists public.carta_publicaciones (
  id          bigint generated always as identity primary key,
  carta_id    uuid not null references public.cartas(id) on delete cascade,
  version     integer not null,
  contenido   jsonb not null,           -- {carta, locales, productos[]}
  usuario_id  uuid references public.perfiles(id) on delete set null default auth.uid(),
  creado_en   timestamptz not null default now(),
  unique (carta_id, version)
);
create index if not exists carta_publicaciones_ultima_idx on public.carta_publicaciones (carta_id, version desc);

alter table public.carta_plantillas    enable row level security;
alter table public.plantilla_precios   enable row level security;
alter table public.carta_impresiones   enable row level security;
alter table public.carta_publicaciones enable row level security;

drop policy if exists plantillas_ver on public.carta_plantillas;
create policy plantillas_ver on public.carta_plantillas for select to authenticated using (public.puede_ver_carta(carta_id));
drop policy if exists plantillas_editar on public.carta_plantillas;
create policy plantillas_editar on public.carta_plantillas for all to authenticated
  using (public.tiene_rol(array['admin','cartas']::public.rol[])) with check (public.tiene_rol(array['admin','cartas']::public.rol[]));

drop policy if exists plantilla_precios_ver on public.plantilla_precios;
create policy plantilla_precios_ver on public.plantilla_precios for select to authenticated
  using (exists (select 1 from public.carta_plantillas t where t.id = plantilla_id and public.puede_ver_carta(t.carta_id)));
drop policy if exists plantilla_precios_editar on public.plantilla_precios;
create policy plantilla_precios_editar on public.plantilla_precios for all to authenticated
  using (public.tiene_rol(array['admin','cartas']::public.rol[])) with check (public.tiene_rol(array['admin','cartas']::public.rol[]));

drop policy if exists impresiones_ver on public.carta_impresiones;
create policy impresiones_ver on public.carta_impresiones for select to authenticated using (public.puede_ver_carta(carta_id));
drop policy if exists impresiones_registrar on public.carta_impresiones;
create policy impresiones_registrar on public.carta_impresiones for insert to authenticated with check (public.puede_ver_carta(carta_id));

-- La carta online es pública (la ve cualquiera que escanea el QR)
drop policy if exists publicaciones_ver on public.carta_publicaciones;
create policy publicaciones_ver on public.carta_publicaciones for select to anon, authenticated using (true);
drop policy if exists publicaciones_crear on public.carta_publicaciones;
create policy publicaciones_crear on public.carta_publicaciones for insert to authenticated
  with check (public.tiene_rol(array['admin','cartas']::public.rol[]));
drop policy if exists cartas_publicas on public.cartas;
create policy cartas_publicas on public.cartas for select to anon using (true);

grant select, insert, update, delete on public.carta_plantillas, public.plantilla_precios to authenticated;
grant select, insert on public.carta_impresiones, public.carta_publicaciones to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant select on public.carta_publicaciones, public.cartas to anon;

-- Fotos de productos: el gestor de cartas puede subirlas (bucket público "sitio", carpeta productos/)
drop policy if exists productos_fotos_subir on storage.objects;
create policy productos_fotos_subir on storage.objects for insert to authenticated
  with check (bucket_id = 'sitio' and name like 'productos/%' and public.tiene_rol(array['admin','cartas']::public.rol[]));
drop policy if exists productos_fotos_editar on storage.objects;
create policy productos_fotos_editar on storage.objects for update to authenticated
  using (bucket_id = 'sitio' and name like 'productos/%' and public.tiene_rol(array['admin','cartas']::public.rol[]));
drop policy if exists productos_fotos_borrar on storage.objects;
create policy productos_fotos_borrar on storage.objects for delete to authenticated
  using (bucket_id = 'sitio' and name like 'productos/%' and public.tiene_rol(array['admin','cartas']::public.rol[]));

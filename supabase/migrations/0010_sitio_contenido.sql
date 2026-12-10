-- Contenido del sitio universovigil.com, editable desde la app.
-- Cada sección guarda un borrador (lo que se está editando) y lo publicado (lo que ve el sitio).
create table if not exists public.sitio_contenido (
  seccion         text primary key,
  borrador        jsonb not null default '{}',
  publicado       jsonb,
  actualizado_en  timestamptz not null default now(),
  actualizado_por uuid references public.perfiles(id) on delete set null default auth.uid(),
  publicado_en    timestamptz,
  publicado_por   uuid references public.perfiles(id) on delete set null
);
alter table public.sitio_contenido enable row level security;

drop policy if exists sitio_contenido_editar on public.sitio_contenido;
create policy sitio_contenido_editar on public.sitio_contenido for all to authenticated
  using (public.tiene_rol(array['admin','editor']::public.rol[]))
  with check (public.tiene_rol(array['admin','editor']::public.rol[]));
grant select, insert, update on public.sitio_contenido to authenticated;

-- El sitio público solo puede leer lo publicado (nunca los borradores)
create or replace view public.sitio_publicado as
  select seccion, publicado as datos, publicado_en from public.sitio_contenido where publicado is not null;
grant select on public.sitio_publicado to anon, authenticated;

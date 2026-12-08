-- Avisos de la campanita marcados como vistos por cada usuario.
create table if not exists public.avisos_vistos (
  usuario_id uuid not null default auth.uid() references public.perfiles(id) on delete cascade,
  clave text not null,
  visto_en timestamptz not null default now(),
  primary key (usuario_id, clave)
);
alter table public.avisos_vistos enable row level security;
drop policy if exists avisos_vistos_propios on public.avisos_vistos;
create policy avisos_vistos_propios on public.avisos_vistos
  for all to authenticated using (usuario_id = auth.uid()) with check (usuario_id = auth.uid());
grant select, insert, delete on public.avisos_vistos to authenticated;

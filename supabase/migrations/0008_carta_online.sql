-- ============================================================
-- 0008 · Carta online (la del QR): destacados, maridaje y pie
-- Ejecutar una vez en Supabase > SQL Editor.
-- ============================================================

-- Maridaje sugerido para los platos destacados ("Va bien con: Malbec por copa")
alter table public.carta_productos add column if not exists maridaje text;

-- Pie de la carta online: Wi-Fi, reseña en Google e Instagram del local
alter table public.cartas add column if not exists wifi_red text;
alter table public.cartas add column if not exists wifi_clave text;
alter table public.cartas add column if not exists url_resena text;
alter table public.cartas add column if not exists instagram text;

-- Solo admin y gestor de cartas cambian estos datos
drop policy if exists cartas_editar_datos on public.cartas;
create policy cartas_editar_datos on public.cartas for update to authenticated
  using (public.tiene_rol(array['admin','cartas']::public.rol[]))
  with check (public.tiene_rol(array['admin','cartas']::public.rol[]));
grant update (wifi_red, wifi_clave, url_resena, instagram) on public.cartas to authenticated;

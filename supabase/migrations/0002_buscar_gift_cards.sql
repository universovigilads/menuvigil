-- ============================================================
-- 0002 · Búsqueda de gift cards para validar en el local
-- Busca SOLO por código exacto o DNI exacto (no permite listar).
-- Al encargado le devuelve también las de otros locales, marcadas,
-- para poder mostrar "ES DE OTRO LOCAL · NO SE PUEDE RECIBIR".
-- Ejecutar una vez en Supabase > SQL Editor.
-- ============================================================
create or replace function public.buscar_gift_cards(p_q text)
returns table (
  codigo text, titular text, dni text, monto numeric, comprada_el date, vence date,
  canjeada_en timestamptz, local_id uuid, local_nombre text, es_de_mi_local boolean
)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
declare
  v_rol   public.rol := public.mi_rol();
  v_local uuid := public.mi_local();
  v_q     text := upper(trim(coalesce(p_q, '')));
  v_num   text := regexp_replace(coalesce(p_q, ''), '\D', '', 'g');
begin
  if v_rol is null or v_rol not in ('admin', 'comercial', 'encargado') then
    raise exception 'Sin permiso';
  end if;
  if length(v_q) < 1 then return; end if;

  return query
    select g.codigo, g.titular, g.dni, g.monto, g.comprada_el, g.vence, g.canjeada_en, g.local_id, l.nombre,
           (v_rol in ('admin', 'comercial') or g.local_id = v_local)
    from public.gift_cards g
    join public.locales l on l.id = g.local_id
    where g.codigo = v_q
       or (length(v_num) between 1 and 6 and g.codigo = 'GC-' || lpad(v_num, 4, '0'))
       or (length(v_num) >= 6 and g.dni = v_num)
    order by g.vence desc
    limit 20;
end $$;

revoke all on function public.buscar_gift_cards(text) from public, anon;
grant execute on function public.buscar_gift_cards(text) to authenticated;

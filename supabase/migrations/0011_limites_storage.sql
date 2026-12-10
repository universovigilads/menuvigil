-- Límites del almacenamiento: Supabase rechaza en el servidor cualquier archivo que no cumpla,
-- aunque alguien se saltee la compresión de la app.
update storage.buckets
   set file_size_limit = 2097152, -- 2 MB por imagen (comprimidas pesan entre 30 y 400 KB)
       allowed_mime_types = array['image/webp', 'image/jpeg', 'image/png']
 where id = 'sitio';

update storage.buckets
   set file_size_limit = 20971520, -- 20 MB por PDF
       allowed_mime_types = array['application/pdf']
 where id = 'cartas';

-- Historial de publicaciones de cartas: se guardan las últimas 20 por carta (cada una es una copia completa)
create or replace function public.recortar_publicaciones() returns trigger language plpgsql security definer set search_path = public as $$
begin
  delete from public.carta_publicaciones p
   where p.carta_id = new.carta_id
     and p.version <= new.version - 20;
  return new;
end $$;
drop trigger if exists recortar_publicaciones on public.carta_publicaciones;
create trigger recortar_publicaciones after insert on public.carta_publicaciones
  for each row execute function public.recortar_publicaciones();

import { createClient } from '@supabase/supabase-js';
import { SECCIONES, type Datos } from '@/lib/sitio';

/**
 * Lee el contenido publicado de universovigil.com (sin sesión, solo lo publicado).
 * Lo usa el sitio público; los borradores nunca salen de la app.
 */
export async function leerSitioPublicado(): Promise<Record<string, Datos>> {
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false },
  });
  const { data } = await supabase.from('sitio_publicado').select('seccion, datos');
  const porSeccion = Object.fromEntries(((data ?? []) as { seccion: string; datos: Datos }[]).map((f) => [f.seccion, f.datos]));
  return Object.fromEntries(SECCIONES.map((s) => [s.clave, porSeccion[s.clave] ?? {}]));
}

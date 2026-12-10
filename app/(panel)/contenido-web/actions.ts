'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { requireRol } from '@/lib/auth';
import { limpiar, seccionPorClave } from '@/lib/sitio';

type Res = { ok?: string; error?: string };
const EDITAN = ['admin', 'editor'] as const;

async function registrar(accion: string, detalle: string) {
  const supabase = await createClient();
  await supabase.from('actividad').insert({ modulo: 'contenido', accion, detalle });
}

/** Guarda el borrador de una sección. El sitio no cambia hasta publicar. */
export async function guardarSeccion(clave: string, entrada: unknown, publicar: boolean): Promise<Res> {
  await requireRol([...EDITAN]);
  const sec = seccionPorClave(clave);
  if (!sec) return { error: 'Sección inexistente.' };
  const r = limpiar(sec.campos, entrada);
  if ('error' in r) return { error: r.error };

  const supabase = await createClient();
  const ahora = new Date().toISOString();
  const { data: claims } = await supabase.auth.getClaims();
  const uid = claims?.claims?.sub as string | undefined;
  const fila: Record<string, unknown> = { seccion: clave, borrador: r.datos, actualizado_en: ahora, actualizado_por: uid };
  if (publicar) Object.assign(fila, { publicado: r.datos, publicado_en: ahora, publicado_por: uid });
  const { error } = await supabase.from('sitio_contenido').upsert(fila, { onConflict: 'seccion' });
  if (error) return { error: 'No se pudo guardar: ' + error.message };

  await registrar(publicar ? 'publicó en el sitio' : 'guardó un borrador', sec.nombre);
  revalidatePath('/contenido-web', 'layout');
  return { ok: publicar ? 'Publicado. El sitio ya muestra estos cambios.' : 'Borrador guardado. El sitio todavía muestra la versión publicada.' };
}

/** Vuelve el borrador a lo que está publicado. */
export async function descartarBorrador(clave: string): Promise<Res> {
  await requireRol([...EDITAN]);
  const sec = seccionPorClave(clave);
  if (!sec) return { error: 'Sección inexistente.' };
  const supabase = await createClient();
  const { data } = await supabase.from('sitio_contenido').select('publicado').eq('seccion', clave).maybeSingle();
  if (!data?.publicado) return { error: 'Esta sección todavía no se publicó: no hay versión a la que volver.' };
  const { error } = await supabase.from('sitio_contenido').update({ borrador: data.publicado, actualizado_en: new Date().toISOString() }).eq('seccion', clave);
  if (error) return { error: error.message };
  await registrar('descartó cambios sin publicar', sec.nombre);
  revalidatePath('/contenido-web', 'layout');
  return { ok: 'Cambios descartados.' };
}

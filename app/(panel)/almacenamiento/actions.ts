'use server';

import { revalidatePath } from 'next/cache';
import { requireRol } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import { imagenesSinUso, listarBucket } from '@/lib/almacenamiento';
import { mb } from '@/lib/imagenes';

/** Borra las imágenes que no usa ningún producto, carta publicada ni sección del sitio. */
export async function limpiarImagenes(): Promise<{ ok?: string; error?: string }> {
  await requireRol(['admin']);
  const admin = createAdminClient();
  if (!admin) return { error: 'Falta SUPABASE_SECRET_KEY en el servidor.' };
  try {
    const sobran = await imagenesSinUso(await listarBucket('sitio'));
    if (!sobran.length) return { ok: 'No hay imágenes sin uso.' };
    for (let i = 0; i < sobran.length; i += 100) {
      const { error } = await admin.storage.from('sitio').remove(sobran.slice(i, i + 100).map((a) => a.ruta));
      if (error) return { error: error.message };
    }
    const bytes = sobran.reduce((t, a) => t + a.bytes, 0);
    const supabase = await createClient();
    await supabase.from('actividad').insert({ modulo: 'usuarios', accion: 'limpió imágenes sin uso', detalle: `${sobran.length} archivos · ${mb(bytes)}` });
    revalidatePath('/almacenamiento');
    return { ok: `Se borraron ${sobran.length} imágenes sin uso (${mb(bytes)}).` };
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'No se pudo limpiar.' };
  }
}

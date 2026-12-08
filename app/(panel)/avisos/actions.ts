'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

/** Marca avisos como vistos o como no vistos para el usuario actual. */
export async function marcarAvisos(claves: string[], visto: boolean): Promise<{ ok?: true; error?: string }> {
  const lista = claves.filter((c) => typeof c === 'string' && c.length < 300).slice(0, 500);
  if (!lista.length) return { ok: true };
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const uid = data?.claims?.sub as string | undefined;
  if (!uid) return { error: 'Sesión vencida.' };
  const { error } = visto
    ? await supabase.from('avisos_vistos').upsert(lista.map((clave) => ({ usuario_id: uid, clave })), { onConflict: 'usuario_id,clave', ignoreDuplicates: true })
    : await supabase.from('avisos_vistos').delete().eq('usuario_id', uid).in('clave', lista);
  if (error) return { error: error.message };
  revalidatePath('/', 'layout');
  return { ok: true };
}

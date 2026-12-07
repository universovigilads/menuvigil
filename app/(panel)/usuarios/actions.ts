'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { requireRol } from '@/lib/auth';
import { ROLES, type Rol } from '@/lib/roles';

export type EstadoUsuario = { error?: string; ok?: string } | undefined;

export async function actualizarUsuario(_prev: EstadoUsuario, formData: FormData): Promise<EstadoUsuario> {
  const yo = await requireRol(['admin']);
  const id = String(formData.get('id') ?? '');
  const rolRaw = String(formData.get('rol') ?? '');
  const localId = String(formData.get('local_id') ?? '') || null;
  const activo = formData.get('activo') === 'on';
  const nombre = String(formData.get('nombre') ?? '').trim();

  const rol = rolRaw ? (rolRaw as Rol) : null;
  if (rol && !(rol in ROLES)) return { error: 'Rol inválido.' };
  if (rol === 'encargado' && !localId) return { error: 'El encargado necesita un local.' };
  if (id === yo.id && (rol !== 'admin' || !activo)) return { error: 'No podés quitarte el rol de administrador a vos mismo.' };

  const supabase = await createClient();
  const { error } = await supabase
    .from('perfiles')
    .update({ rol, local_id: rol === 'encargado' ? localId : null, activo, ...(nombre ? { nombre } : {}) })
    .eq('id', id);
  if (error) return { error: 'No se pudo guardar: ' + error.message };

  await supabase.from('actividad').insert({ modulo: 'usuarios', accion: 'actualizó', detalle: `${nombre || id} → ${rol ? ROLES[rol].label : 'sin rol'}` });
  revalidatePath('/usuarios');
  return { ok: 'Guardado.' };
}

'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient, generarClave, slug } from '@/lib/supabase/admin';
import { requireRol } from '@/lib/auth';
import { ROLES, type Rol } from '@/lib/roles';
import { emailDeUsuario, usuarioDeEmail, usuarioValido, esUsuarioInterno } from '@/lib/usuarios';

export type EstadoUsuario = { error?: string; ok?: string } | undefined;

export async function actualizarUsuario(_prev: EstadoUsuario, formData: FormData): Promise<EstadoUsuario> {
  const yo = await requireRol(['admin']);
  const id = String(formData.get('id') ?? '');
  const rolRaw = String(formData.get('rol') ?? '');
  const localId = String(formData.get('local_id') ?? '') || null;
  const activo = formData.get('activo') === 'on';
  const nombre = String(formData.get('nombre') ?? '').trim();
  const emailActual = String(formData.get('email_actual') ?? '');
  const usuarioNuevo = formData.has('usuario') ? String(formData.get('usuario') ?? '').trim().toLowerCase() : null;

  const rol = rolRaw ? (rolRaw as Rol) : null;
  if (rol && !(rol in ROLES)) return { error: 'Rol inválido.' };
  if (rol === 'encargado' && !localId) return { error: 'El usuario de local necesita un local.' };
  if (id === yo.id && (rol !== 'admin' || !activo)) return { error: 'No podés quitarte el rol de administrador a vos mismo.' };

  // Cambio de nombre de usuario (solo cuentas internas @menuvigil.com)
  let emailNuevo: string | null = null;
  if (usuarioNuevo !== null && esUsuarioInterno(emailActual) && usuarioNuevo !== usuarioDeEmail(emailActual)) {
    if (!usuarioValido(usuarioNuevo)) return { error: 'Usuario inválido: usá letras, números, punto o guion (2 a 40).' };
    const admin = createAdminClient();
    if (!admin) return { error: SIN_CLAVE_SECRETA };
    emailNuevo = emailDeUsuario(usuarioNuevo);
    const { error: eU } = await admin.auth.admin.updateUserById(id, { email: emailNuevo, email_confirm: true });
    if (eU) return { error: /already|registered|exists/i.test(eU.message) ? 'Ese usuario ya existe.' : 'No se pudo cambiar el usuario: ' + eU.message };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from('perfiles')
    .update({ rol, local_id: rol === 'encargado' ? localId : null, activo, ...(nombre ? { nombre } : {}), ...(emailNuevo ? { email: emailNuevo } : {}) })
    .eq('id', id);
  if (error) return { error: 'No se pudo guardar: ' + error.message };

  await supabase.from('actividad').insert({ modulo: 'usuarios', accion: 'actualizó', detalle: `${nombre || id} → ${rol ? ROLES[rol].label : 'sin rol'}` });
  revalidatePath('/usuarios');
  return { ok: 'Guardado.' };
}

// ------------------------------------------------------------
// Alta de usuarios (requiere SUPABASE_SECRET_KEY en el servidor)
// ------------------------------------------------------------
const SIN_CLAVE_SECRETA =
  'Falta configurar SUPABASE_SECRET_KEY (Supabase › Project Settings › API Keys › secret). Cargala en .env.local y en Vercel.';

export type Credencial = { local: string; email: string; clave: string };
export type EstadoAlta = { error?: string; ok?: string; credenciales?: Credencial[] } | undefined;

/** Crea un usuario con email y contraseña inicial, y le asigna rol y local. */
export async function crearUsuario(_prev: EstadoAlta, formData: FormData): Promise<EstadoAlta> {
  await requireRol(['admin']);
  const admin = createAdminClient();
  if (!admin) return { error: SIN_CLAVE_SECRETA };

  const usuarioOEmail = String(formData.get('email') ?? '').trim().toLowerCase();
  const email = emailDeUsuario(usuarioOEmail);
  const nombre = String(formData.get('nombre') ?? '').trim();
  const rolRaw = String(formData.get('rol') ?? '');
  const localId = String(formData.get('local_id') ?? '') || null;
  const rol = rolRaw in ROLES ? (rolRaw as Rol) : null;

  if (usuarioOEmail.includes('@') ? !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) : !usuarioValido(usuarioOEmail)) {
    return { error: 'Usuario inválido: usá letras, números, punto o guion (o un email).' };
  }
  if (!rol) return { error: 'Elegí un rol.' };
  if (rol === 'encargado' && !localId) return { error: 'El usuario de local necesita un local.' };

  const clave = generarClave();
  const { data, error } = await admin.auth.admin.createUser({ email, password: clave, email_confirm: true, user_metadata: { nombre } });
  if (error || !data.user) {
    return { error: /already|registered|exists/i.test(error?.message ?? '') ? 'Ese usuario ya existe.' : 'No se pudo crear: ' + (error?.message ?? '') };
  }

  const supabase = await createClient();
  const { error: e2 } = await supabase
    .from('perfiles')
    .update({ rol, local_id: rol === 'encargado' ? localId : null, nombre: nombre || email.split('@')[0], activo: true })
    .eq('id', data.user.id);
  if (e2) return { error: 'Usuario creado, pero no se pudo asignar el rol: ' + e2.message };

  await supabase.from('actividad').insert({ modulo: 'usuarios', accion: 'creó', detalle: `${email} → ${ROLES[rol].label}` });
  revalidatePath('/usuarios');
  return { ok: 'Usuario creado.', credenciales: [{ local: nombre || usuarioDeEmail(email), email, clave }] };
}

/** Crea el usuario de cada local activo que todavía no tenga uno. */
export async function crearUsuariosLocales(_prev: EstadoAlta, _formData: FormData): Promise<EstadoAlta> {
  await requireRol(['admin']);
  const admin = createAdminClient();
  if (!admin) return { error: SIN_CLAVE_SECRETA };

  const supabase = await createClient();
  const [{ data: locs }, { data: perfiles }] = await Promise.all([
    supabase.from('locales').select('id, nombre').eq('activo', true).order('nombre'),
    supabase.from('perfiles').select('local_id, rol').eq('rol', 'encargado'),
  ]);
  const conUsuario = new Set((perfiles ?? []).map((p: { local_id: string | null }) => p.local_id));
  const pendientes = ((locs ?? []) as { id: string; nombre: string }[]).filter((l) => !conUsuario.has(l.id));
  if (pendientes.length === 0) return { ok: 'Todos los locales ya tienen su usuario.' };

  const credenciales: Credencial[] = [];
  const errores: string[] = [];
  for (const l of pendientes) {
    const email = emailDeUsuario(slug(l.nombre).replace(/^vigil-wine-club-aeropuerto-/, 'vwc-').replace(/^la-cantina-de-/, 'cantina-'));
    const clave = generarClave();
    const { data, error } = await admin.auth.admin.createUser({ email, password: clave, email_confirm: true, user_metadata: { nombre: l.nombre } });
    if (error || !data.user) {
      errores.push(`${l.nombre}: ${error?.message ?? 'error'}`);
      continue;
    }
    const { error: e2 } = await supabase.from('perfiles').update({ rol: 'encargado', local_id: l.id, nombre: l.nombre, activo: true }).eq('id', data.user.id);
    if (e2) errores.push(`${l.nombre}: creado sin rol (${e2.message})`);
    credenciales.push({ local: l.nombre, email, clave });
  }

  await supabase.from('actividad').insert({ modulo: 'usuarios', accion: 'creó', detalle: `${credenciales.length} usuarios de local` });
  revalidatePath('/usuarios');
  return {
    ok: `${credenciales.length} usuario${credenciales.length === 1 ? '' : 's'} creado${credenciales.length === 1 ? '' : 's'}.`,
    error: errores.length ? 'Con errores: ' + errores.join(' · ') : undefined,
    credenciales,
  };
}

/** Genera una contraseña nueva para un usuario (los emails de local no reciben correo). */
export async function nuevaClave(_prev: EstadoAlta, formData: FormData): Promise<EstadoAlta> {
  await requireRol(['admin']);
  const admin = createAdminClient();
  if (!admin) return { error: SIN_CLAVE_SECRETA };
  const id = String(formData.get('id') ?? '');
  const email = String(formData.get('email') ?? '');
  const clave = generarClave();
  const { error } = await admin.auth.admin.updateUserById(id, { password: clave });
  if (error) return { error: 'No se pudo cambiar: ' + error.message };
  const supabase = await createClient();
  await supabase.from('actividad').insert({ modulo: 'usuarios', accion: 'cambió contraseña', detalle: email });
  return { ok: 'Contraseña nueva', credenciales: [{ local: '', email, clave }] };
}

/** Elimina el usuario (login y perfil). El historial de gift cards y canjes se conserva. */
export async function eliminarUsuario(_prev: EstadoAlta, formData: FormData): Promise<EstadoAlta> {
  const yo = await requireRol(['admin']);
  const admin = createAdminClient();
  if (!admin) return { error: SIN_CLAVE_SECRETA };
  const id = String(formData.get('id') ?? '');
  const email = String(formData.get('email') ?? '');
  if (id === yo.id) return { error: 'No podés eliminar tu propio usuario.' };

  const { error } = await admin.auth.admin.deleteUser(id);
  if (error) return { error: 'No se pudo eliminar: ' + error.message };

  const supabase = await createClient();
  await supabase.from('actividad').insert({ modulo: 'usuarios', accion: 'eliminó', detalle: email });
  revalidatePath('/usuarios');
  return { ok: 'Eliminado.' };
}

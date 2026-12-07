import { redirect } from 'next/navigation';
import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';
import { ROLES, type Rol } from '@/lib/roles';

export type Perfil = {
  id: string;
  nombre: string;
  email: string;
  rol: Rol | null;
  local_id: string | null;
  activo: boolean;
  local: { nombre: string } | null;
};

/** Usuario logueado + su perfil. Redirige al login si no hay sesión. */
export const getPerfil = cache(async (): Promise<Perfil> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data } = await supabase
    .from('perfiles')
    .select('id, nombre, email, rol, local_id, activo, local:locales(nombre)')
    .eq('id', user.id)
    .single();

  if (!data) {
    return { id: user.id, nombre: user.email ?? '', email: user.email ?? '', rol: null, local_id: null, activo: false, local: null };
  }
  return data as unknown as Perfil;
});

/** Exige uno de los roles indicados; si no, lleva al inicio del rol del usuario. */
export async function requireRol(roles: Rol[]): Promise<Perfil & { rol: Rol }> {
  const perfil = await getPerfil();
  if (!perfil.rol || !perfil.activo) redirect('/sin-acceso');
  if (!roles.includes(perfil.rol)) redirect(ROLES[perfil.rol].inicio);
  return perfil as Perfil & { rol: Rol };
}

/** Fecha de hoy en Argentina, formato YYYY-MM-DD */
export function hoyAR(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' });
}

export function sumarDias(iso: string, dias: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const f = new Date(Date.UTC(y, m - 1, d + dias));
  return f.toISOString().slice(0, 10);
}

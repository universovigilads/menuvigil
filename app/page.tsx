import { redirect } from 'next/navigation';
import { getPerfil } from '@/lib/auth';
import { ROLES } from '@/lib/roles';

/** Entrada: manda a cada usuario a la pantalla de inicio de su rol. */
export default async function Inicio() {
  const perfil = await getPerfil();
  if (!perfil.rol || !perfil.activo) redirect('/sin-acceso');
  redirect(ROLES[perfil.rol].inicio);
}

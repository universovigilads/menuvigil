import type { Metadata } from 'next';
import AuthShell from '@/components/AuthShell';
import { cerrarSesion } from '@/app/auth/actions';
import { getPerfil } from '@/lib/auth';

export const metadata: Metadata = { title: 'Sin acceso' };

export default async function SinAccesoPage() {
  const perfil = await getPerfil();
  return (
    <AuthShell title="Tu usuario todavía no tiene acceso" subtitle={`Ingresaste como ${perfil.email}.`}>
      <p className="text-sm text-gray-600">
        Un administrador tiene que asignarte un rol (y un local, si sos encargado) para que puedas usar el panel.
      </p>
      <form action={cerrarSesion} className="mt-6">
        <button type="submit" className="btn-outline w-full">Cerrar sesión</button>
      </form>
    </AuthShell>
  );
}

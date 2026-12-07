import { redirect } from 'next/navigation';
import Shell from '@/components/Shell';
import { getPerfil } from '@/lib/auth';
import { navPara, ROLES } from '@/lib/roles';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const perfil = await getPerfil();
  if (!perfil.rol || !perfil.activo) redirect('/sin-acceso');

  return (
    <Shell
      items={navPara(perfil.rol)}
      usuario={{ nombre: perfil.nombre || perfil.email, rolLabel: ROLES[perfil.rol].label, local: perfil.local?.nombre ?? null }}
    >
      {children}
    </Shell>
  );
}

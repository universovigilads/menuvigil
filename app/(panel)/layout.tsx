import { redirect } from 'next/navigation';
import Shell from '@/components/Shell';
import { getPerfil } from '@/lib/auth';
import { navPara, ROLES } from '@/lib/roles';
import { avisosPara } from '@/lib/avisos';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const perfil = await getPerfil();
  if (!perfil.rol || !perfil.activo) redirect('/sin-acceso');
  const avisos = await avisosPara(perfil.rol).catch(() => []);

  return (
    <Shell
      items={navPara(perfil.rol)}
      avisos={avisos}
      usuario={{ nombre: perfil.nombre || perfil.email, rolLabel: ROLES[perfil.rol].label, local: perfil.local?.nombre ?? null }}
    >
      {children}
    </Shell>
  );
}

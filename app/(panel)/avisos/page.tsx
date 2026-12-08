import type { Metadata } from 'next';
import { getPerfil } from '@/lib/auth';
import { avisosPara } from '@/lib/avisos';
import { ListaAvisos } from '@/components/Avisos';
import { PageHeader } from '@/components/ui';

export const metadata: Metadata = { title: 'Avisos' };

export default async function AvisosPage() {
  const perfil = await getPerfil();
  const avisos = perfil?.rol ? await avisosPara(perfil.rol).catch(() => []) : [];
  return (
    <>
      <PageHeader title="Avisos" subtitle="Tocá el ojito para marcar un aviso como visto o volver a dejarlo pendiente" />
      <ListaAvisos avisos={avisos} />
    </>
  );
}

import type { Metadata } from 'next';
import { requireRol } from '@/lib/auth';
import { EnConstruccion, PageHeader } from '@/components/ui';

export const metadata: Metadata = { title: 'Mi local' };

export default async function MiLocalPage() {
  const perfil = await requireRol(['admin', 'comercial', 'encargado']);
  return (
    <>
      <PageHeader title="Mi local" subtitle={perfil.local ? `Local: ${perfil.local.nombre}` : 'Todos los locales'} />
      <EnConstruccion
        etapa="Etapa 4"
        items={[
          "Buscar gift cards y vouchers por código o DNI",
          "Cartel rojo si está vencida o es de otro local",
          "Marcar como canjeada (el sistema valida local, vencimiento y estado)",
        ]}
      />
    </>
  );
}

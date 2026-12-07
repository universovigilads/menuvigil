import type { Metadata } from 'next';
import { requireRol } from '@/lib/auth';
import { EnConstruccion, PageHeader } from '@/components/ui';

export const metadata: Metadata = { title: 'Gift cards' };

export default async function GiftCardsPage() {
  await requireRol(['admin', 'comercial']);
  return (
    <>
      <PageHeader title="Gift cards" />
      <EnConstruccion
        etapa="Etapa 4"
        items={[
          "Cargar gift cards con titular, DNI, monto, local y vencimiento",
          "Estado automático: vigente, vence pronto, vencida o canjeada",
          "Búsqueda por nombre, DNI o código",
        ]}
      />
    </>
  );
}

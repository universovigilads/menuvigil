import type { Metadata } from 'next';
import { requireRol } from '@/lib/auth';
import { EnConstruccion, PageHeader } from '@/components/ui';

export const metadata: Metadata = { title: 'Vouchers' };

export default async function VouchersPage() {
  await requireRol(['admin', 'comercial']);
  return (
    <>
      <PageHeader title="Vouchers" />
      <EnConstruccion
        etapa="Etapa 4"
        items={[
          "Crear convenios con empresas o socios",
          "Emitir vouchers con monto, local y vencimiento",
          "Liquidación por convenio y exportación a Excel",
        ]}
      />
    </>
  );
}

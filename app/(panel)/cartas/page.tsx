import type { Metadata } from 'next';
import { requireRol } from '@/lib/auth';
import { EnConstruccion, PageHeader } from '@/components/ui';

export const metadata: Metadata = { title: 'Cartas y QR' };

export default async function CartasPage() {
  await requireRol(['admin', 'cartas']);
  return (
    <>
      <PageHeader title="Cartas y QR" />
      <EnConstruccion
        etapa="Etapa 3"
        items={[
          "Subir el PDF original de cada carta y asignarla a sus locales",
          "Importar precios desde Excel, CSV o Google Sheets y ver los cambios",
          "Generar el PDF nuevo con el diseño original y el QR fijo de cada carta",
        ]}
      />
    </>
  );
}

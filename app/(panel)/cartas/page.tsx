import type { Metadata } from 'next';
import { requireRol } from '@/lib/auth';
import { EnConstruccion, PageHeader } from '@/components/ui';

export const metadata: Metadata = { title: 'Cartas y QR' };

export default async function CartasPage() {
  const perfil = await requireRol(['admin', 'cartas', 'encargado']);

  // Usuario de local: solo ve las cartas de su local, sin editar
  if (perfil.rol === 'encargado') {
    return (
      <>
        <PageHeader title="Cartas y QR" subtitle={`Cartas de ${perfil.local?.nombre ?? 'tu local'} · solo consulta`} />
        <EnConstruccion
          etapa="Etapa 3"
          items={[
            'Ver las cartas de tu local con los precios actualizados',
            'Descargar el PDF de la carta para imprimir',
            'Descargar el QR de la carta (PNG o SVG)',
          ]}
        />
      </>
    );
  }

  return (
    <>
      <PageHeader title="Cartas y QR" />
      <EnConstruccion
        etapa="Etapa 3"
        items={[
          'Subir el PDF original de cada carta y asignarla a sus locales',
          'Importar precios desde Excel, CSV o Google Sheets y ver los cambios',
          'Generar el PDF nuevo con el diseño original y el QR fijo de cada carta',
        ]}
      />
    </>
  );
}

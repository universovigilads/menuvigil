import type { Metadata } from 'next';
import { requireRol } from '@/lib/auth';
import { EnConstruccion, PageHeader } from '@/components/ui';

export const metadata: Metadata = { title: 'Contenido web' };

export default async function ContenidoWebPage() {
  await requireRol(['admin', 'editor']);
  return (
    <>
      <PageHeader title="Contenido web" />
      <EnConstruccion
        etapa="Etapa 5"
        items={[
          "Editar títulos, textos, botones, links e imágenes por sección",
          "Guardar borrador y publicar en universovigil.com",
          "Subir imágenes al almacenamiento del sitio",
        ]}
      />
    </>
  );
}

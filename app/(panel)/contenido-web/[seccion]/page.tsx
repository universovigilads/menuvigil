import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { requireRol } from '@/lib/auth';
import { seccionPorClave, type Datos } from '@/lib/sitio';
import { fechaHora } from '@/lib/giftcards';
import { PageHeader } from '@/components/ui';
import EditorSeccion from './EditorSeccion';

export const metadata: Metadata = { title: 'Editar sección' };

export default async function EditarSeccionPage({ params }: { params: Promise<{ seccion: string }> }) {
  await requireRol(['admin', 'editor']);
  const { seccion } = await params;
  const sec = seccionPorClave(seccion);
  if (!sec) notFound();
  const supabase = await createClient();
  const { data } = await supabase
    .from('sitio_contenido')
    .select('borrador, publicado, actualizado_en, publicado_en, editor:perfiles!sitio_contenido_actualizado_por_fkey(nombre)')
    .eq('seccion', seccion)
    .maybeSingle();
  const fila = data as unknown as { borrador: Datos; publicado: Datos | null; actualizado_en: string; publicado_en: string | null; editor: { nombre: string | null } | null } | null;

  return (
    <>
      <PageHeader title={sec.nombre} subtitle={sec.descripcion}>
        <Link href="/contenido-web" className="btn-outline">Volver</Link>
      </PageHeader>
      {fila && (
        <p className="-mt-2 mb-4 text-xs text-gray-500">
          Última edición {fechaHora(fila.actualizado_en)}
          {fila.editor?.nombre ? ` por ${fila.editor.nombre}` : ''}
          {fila.publicado_en ? ` · Publicado ${fechaHora(fila.publicado_en)}` : ' · Todavía no se publicó'}
        </p>
      )}
      <EditorSeccion
        clave={sec.clave}
        campos={sec.campos}
        inicial={fila?.borrador ?? {}}
        publicado={fila?.publicado ?? null}
      />
    </>
  );
}

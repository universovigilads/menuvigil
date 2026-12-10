import type { Metadata } from 'next';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { requireRol } from '@/lib/auth';
import { SECCIONES } from '@/lib/sitio';
import { fechaHora } from '@/lib/giftcards';
import { PageHeader } from '@/components/ui';

export const metadata: Metadata = { title: 'Contenido web' };

type Fila = { seccion: string; borrador: unknown; publicado: unknown; actualizado_en: string; publicado_en: string | null };

/** Panel de contenido de universovigil.com: una tarjeta por sección con su estado. */
export default async function ContenidoWebPage() {
  await requireRol(['admin', 'editor']);
  const supabase = await createClient();
  const { data, error } = await supabase.from('sitio_contenido').select('seccion, borrador, publicado, actualizado_en, publicado_en');
  const filas = new Map(((data ?? []) as Fila[]).map((f) => [f.seccion, f]));

  return (
    <>
      <PageHeader title="Contenido web" subtitle="Textos, imágenes, botones y links de universovigil.com" />
      {error && (
        <p className="card mb-4 text-sm text-error-700">
          Falta preparar la base: corré la migración <b>0010_sitio_contenido.sql</b> en Supabase.
        </p>
      )}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {SECCIONES.map((s) => {
          const f = filas.get(s.clave);
          const estado = !f?.publicado
            ? { t: f ? 'Borrador sin publicar' : 'Sin cargar', c: 'bg-gray-300' }
            : JSON.stringify(f.borrador) !== JSON.stringify(f.publicado)
              ? { t: 'Cambios sin publicar', c: 'bg-warning-500' }
              : { t: 'Publicado', c: 'bg-success-500' };
          return (
            <Link key={s.clave} href={`/contenido-web/${s.clave}`} className="card group block transition hover:border-brand-300">
              <div className="flex items-start justify-between gap-2">
                <p className="font-semibold text-gray-900 group-hover:text-brand-500">{s.nombre}</p>
                <span className="flex shrink-0 items-center gap-1.5 text-[11px] text-gray-500">
                  <span className={`h-1.5 w-1.5 rounded-full ${estado.c}`} />
                  {estado.t}
                </span>
              </div>
              <p className="mt-1 text-sm text-gray-500">{s.descripcion}</p>
              {f && <p className="mt-3 text-xs text-gray-400">Última edición: {fechaHora(f.actualizado_en)}</p>}
            </Link>
          );
        })}
      </div>
    </>
  );
}

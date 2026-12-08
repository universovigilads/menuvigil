import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { requireRol } from '@/lib/auth';
import { EDITAN_CARTAS } from '@/lib/cartas';
import { marcaDeCarta, FONDO_NEUTRO } from '@/lib/marcas';
import { fechaHora } from '@/lib/giftcards';
import { PageHeader } from '@/components/ui';

export const metadata: Metadata = { title: 'Cartas y QR' };

type Fila = {
  id: string; nombre: string; slug: string; zona: string | null; actualizada_en: string | null;
  carta_locales: { local: { nombre: string } | null }[];
  carta_productos: { count: number }[];
  carta_publicaciones: { creado_en: string }[];
};

export default async function CartasPage() {
  const perfil = await requireRol(['admin', 'cartas', 'encargado']);
  const puedeEditar = EDITAN_CARTAS.includes(perfil.rol);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('cartas')
    .select('id, nombre, slug, zona, actualizada_en, carta_locales(local:locales(nombre)), carta_productos(count), carta_publicaciones(creado_en)')
    .order('orden');
  const cartas = (data ?? []) as unknown as Fila[];

  return (
    <>
      <PageHeader
        title="Cartas y QR"
        subtitle={puedeEditar ? 'Actualizá precios y generá la carta para imprimir' : `Cartas de ${perfil.local?.nombre ?? 'tu local'} · solo consulta`}
      />

      {error && <p className="card mb-4 text-sm text-error-700">No se pudieron cargar las cartas: {error.message}</p>}
      {!error && cartas.length === 0 && (
        <p className="card text-sm text-gray-500">
          {puedeEditar ? 'Todavía no hay cartas cargadas. Corré los archivos 0004 y 0005 en Supabase.' : 'Tu local todavía no tiene cartas asignadas.'}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cartas.map((c) => {
          const locales = c.carta_locales.map((x) => x.local?.nombre).filter(Boolean) as string[];
          const marca = marcaDeCarta(c.nombre, locales);
          const total = c.carta_productos[0]?.count ?? 0;
          const publicada = c.carta_publicaciones.map((p) => p.creado_en).sort().pop();
          const estado = !publicada
            ? { t: 'Sin publicar', c: 'bg-gray-300' }
            : c.actualizada_en && c.actualizada_en > publicada
              ? { t: 'Cambios sin publicar', c: 'bg-warning-500' }
              : { t: 'Online al día', c: 'bg-success-500' };
          return (
            <Link key={c.id} href={`/cartas/${c.slug}`} className="group overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:border-brand-300">
              <div className="flex h-20 items-center px-4" style={{ backgroundColor: (marca ?? FONDO_NEUTRO).fondo }}>
                {marca ? (
                  <Image src={marca.logo} alt={marca.nombre} width={marca.w} height={marca.h} unoptimized className="max-h-12 w-auto max-w-[160px] object-contain" />
                ) : (
                  <span className="text-sm font-semibold text-white">{c.nombre}</span>
                )}
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-gray-900 group-hover:text-brand-500">{c.nombre}</p>
                  {puedeEditar && (
                    <span className="flex shrink-0 items-center gap-1.5 text-[11px] text-gray-500" title="Estado de la carta online (QR)">
                      <span className={`h-1.5 w-1.5 rounded-full ${estado.c}`} />
                      {estado.t}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 truncate text-xs text-gray-500">{locales.length ? locales.join(' · ') : 'Sin local asignado'}</p>
                <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
                  <span>{total} productos</span>
                  <span>{c.actualizada_en ? `Act. ${fechaHora(c.actualizada_en)}` : ''}</span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
}

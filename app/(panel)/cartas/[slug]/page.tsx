import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { requireRol } from '@/lib/auth';
import { EDITAN_CARTAS, precioTexto } from '@/lib/cartas';
import { fechaHora } from '@/lib/giftcards';
import Icon from '@/components/Icon';
import AccionesCarta from './AccionesCarta';
import EditorCarta, { type FilaProducto } from './EditorCarta';
import DatosOnline from './DatosOnline';
import ImportarExcel from './ImportarExcel';

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  return { title: `Carta ${slug}` };
}

type Carta = {
  id: string; nombre: string; slug: string; actualizada_en: string | null;
  wifi_red: string | null; wifi_clave: string | null; url_resena: string | null; instagram: string | null;
  carta_locales: { local: { nombre: string } | null }[];
};
type Cambio = { id: number; codigo: string; campo: string; antes: string | null; despues: string | null; creado_en: string };

export default async function CartaPage({ params }: { params: Params }) {
  const perfil = await requireRol(['admin', 'cartas', 'encargado']);
  const puedeEditar = EDITAN_CARTAS.includes(perfil.rol);
  const { slug } = await params;
  const supabase = await createClient();

  const { data } = await supabase
    .from('cartas')
    .select('id, nombre, slug, actualizada_en, wifi_red, wifi_clave, url_resena, instagram, carta_locales(local:locales(nombre))')
    .eq('slug', slug)
    .maybeSingle();
  if (!data) notFound();
  const carta = data as unknown as Carta;

  const [{ data: prods }, { data: cambios }, { data: plantillas }, { data: pub }] = await Promise.all([
    supabase
      .from('carta_productos')
      .select('id, codigo, categoria, nombre, descripcion, precio, activo, orden, imagen, destacado, maridaje')
      .eq('carta_id', carta.id)
      .order('orden')
      .limit(3000),
    supabase.from('carta_cambios').select('id, codigo, campo, antes, despues, creado_en').eq('carta_id', carta.id).order('creado_en', { ascending: false }).limit(8),
    supabase.from('carta_plantillas').select('id, nombre, formato, plantilla_precios(producto_id)').eq('carta_id', carta.id).order('orden'),
    supabase.from('carta_publicaciones').select('version, creado_en').eq('carta_id', carta.id).order('version', { ascending: false }).limit(1),
  ]);
  const productos = ((prods ?? []) as FilaProducto[]).map((p) => ({ ...p, precio: Number(p.precio) }));
  const ultimos = (cambios ?? []) as Cambio[];
  const tpls = (plantillas ?? []) as unknown as { id: string; nombre: string; formato: string | null; plantilla_precios: { producto_id: string | null }[] }[];
  const impresos = [...new Set(tpls.flatMap((t) => t.plantilla_precios.map((x) => x.producto_id)).filter(Boolean) as string[])];
  const publicada = (pub?.[0] as { version: number; creado_en: string } | undefined) ?? null;
  const pendiente = Boolean(publicada && carta.actualizada_en && carta.actualizada_en > publicada.creado_en);
  const locales = carta.carta_locales.map((x) => x.local?.nombre).filter(Boolean) as string[];

  return (
    <>
      <nav className="mb-2 flex items-center gap-1 text-xs text-gray-500" aria-label="Ruta">
        <Link href="/cartas" className="hover:text-gray-900">Cartas</Link>
        <Icon name="chevron" size={12} />
        <span className="text-gray-900">{carta.nombre}</span>
      </nav>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">{carta.nombre}</h1>
          <p className="mt-0.5 text-sm text-gray-500">
            {locales.length ? locales.join(' · ') : 'Sin local asignado'} · {productos.length} productos
            {carta.actualizada_en ? ` · lista actualizada ${fechaHora(carta.actualizada_en)}` : ''}
          </p>
          {puedeEditar && (
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
              <a href={`/cartas/${carta.slug}/excel`} className="text-xs text-gray-500 underline-offset-2 hover:text-gray-900 hover:underline">
                Descargar lista en Excel
              </a>
              <ImportarExcel cartaId={carta.id} slug={carta.slug} />
            </p>
          )}
        </div>
        <div className="sm:text-right">
          <AccionesCarta
            cartaId={carta.id}
            slug={carta.slug}
            puedeEditar={puedeEditar}
            plantillas={tpls.map(({ id, nombre, formato }) => ({ id, nombre, formato }))}
            publicada={publicada}
            pendiente={pendiente}
          />
        </div>
      </div>

      <EditorCarta cartaId={carta.id} slug={carta.slug} productos={productos} puedeEditar={puedeEditar} impresos={impresos} />

      {puedeEditar && (
        <DatosOnline
          cartaId={carta.id}
          slug={carta.slug}
          inicial={{ wifi_red: carta.wifi_red ?? '', wifi_clave: carta.wifi_clave ?? '', url_resena: carta.url_resena ?? '', instagram: carta.instagram ?? '' }}
        />
      )}

      {puedeEditar && ultimos.length > 0 && (
        <section className="card mt-4">
          <h2 className="text-sm font-semibold text-gray-900">Últimos cambios</h2>
          <ul className="mt-2 divide-y divide-gray-100 text-sm">
            {ultimos.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center gap-x-3 gap-y-0.5 py-2">
                <span className="font-mono text-xs text-gray-500">{c.codigo}</span>
                <span className="text-gray-700">
                  {c.campo === 'precio'
                    ? `${precioTexto(c.antes ?? 0)} → ${precioTexto(c.despues ?? 0)}`
                    : c.campo === 'activo'
                      ? c.despues === 'true' ? 'Visible' : 'Oculto'
                      : `${c.antes} → ${c.despues}`}
                </span>
                <span className="ml-auto text-xs text-gray-400">{fechaHora(c.creado_en)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

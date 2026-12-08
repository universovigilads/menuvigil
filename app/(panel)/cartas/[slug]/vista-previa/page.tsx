import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { requireRol } from '@/lib/auth';
import { marcaDeCarta } from '@/lib/marcas';
import { serifCarta } from '@/lib/fuentes';
import CartaOnlineVista, { type ProductoOnline } from '@/components/CartaOnlineVista';

export const metadata: Metadata = { title: 'Vista previa carta online' };

/** Cómo va a quedar la carta online con los datos actuales, antes de publicarla. */
export default async function VistaPrevia({ params }: { params: Promise<{ slug: string }> }) {
  await requireRol(['admin', 'cartas', 'encargado']);
  const { slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from('cartas')
    .select('id, nombre, wifi_red, wifi_clave, url_resena, instagram, carta_locales(local:locales(nombre))')
    .eq('slug', slug)
    .maybeSingle();
  if (!data) notFound();
  const carta = data as unknown as {
    id: string; nombre: string; wifi_red: string | null; wifi_clave: string | null; url_resena: string | null; instagram: string | null;
    carta_locales: { local: { nombre: string } | null }[];
  };
  const { data: prods } = await supabase
    .from('carta_productos')
    .select('codigo, categoria, nombre, descripcion, precio, imagen, destacado, maridaje')
    .eq('carta_id', carta.id)
    .eq('activo', true)
    .order('orden')
    .limit(3000);
  const locales = carta.carta_locales.map((x) => x.local?.nombre).filter(Boolean) as string[];

  return (
    <div className="-m-4 bg-gray-100 py-4 sm:-m-5 lg:-m-6">
      <div className="mx-auto mb-3 flex max-w-xl items-center justify-between px-4 text-sm">
        <Link href={`/cartas/${slug}`} className="text-gray-600 hover:text-gray-900">← Volver a la carta</Link>
        <span className="text-xs text-gray-500">Vista previa: todavía no está publicada</span>
      </div>
      <div className="mx-auto max-w-xl overflow-hidden rounded-2xl shadow-lg">
        <CartaOnlineVista
          claseSerif={serifCarta.variable}
          nombre={carta.nombre}
          marca={marcaDeCarta(carta.nombre, locales)}
          productos={((prods ?? []) as ProductoOnline[]).map((p) => ({ ...p, precio: Number(p.precio) }))}
          pie={carta}
          aviso="Vista previa · Para que la vean los clientes, tocá «Publicar y generar QR»."
        />
      </div>
    </div>
  );
}

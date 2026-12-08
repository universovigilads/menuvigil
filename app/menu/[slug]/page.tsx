import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import { serifCarta } from '@/lib/fuentes';
import { cache } from 'react';
import { marcaDeCarta } from '@/lib/marcas';
import CartaOnlineVista, { type PieOnline, type ProductoOnline } from '@/components/CartaOnlineVista';

/**
 * Carta online pública: es lo que abre el QR de cada carta (menuvigil.com/menu/<carta>).
 * No usa sesión ni cookies y no tiene ningún enlace al sistema: solo lee la última
 * versión publicada de esa carta.
 */
export const dynamic = 'force-dynamic';
/** La barra del navegador del celular toma el color de papel de cada carta. */
export async function generateViewport({ params }: { params: Promise<{ slug: string }> }): Promise<Viewport> {
  const { slug } = await params;
  const d = await cargar(slug);
  const c = d?.pub?.contenido;
  const marca = d ? marcaDeCarta(c?.carta ?? d.nombre, c?.locales ?? []) : null;
  return { width: 'device-width', initialScale: 1, themeColor: marca?.carta.papel ?? '#F6F3EE' };
}

type Contenido = { carta: string; locales: string[]; productos: ProductoOnline[]; pie?: PieOnline };

const cargar = cache(async (slug: string) => {
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: carta } = await supabase.from('cartas').select('id, nombre').eq('slug', slug).maybeSingle();
  if (!carta) return null;
  const { data: pub } = await supabase
    .from('carta_publicaciones')
    .select('contenido, creado_en')
    .eq('carta_id', carta.id)
    .order('version', { ascending: false })
    .limit(1)
    .maybeSingle();
  return { nombre: carta.nombre as string, pub: pub as { contenido: Contenido; creado_en: string } | null };
});

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const d = await cargar(slug);
  return { title: { absolute: d ? `Carta · ${d.nombre}` : 'Carta' }, robots: { index: false, follow: false } };
}

export default async function MenuPublico({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = await cargar(slug);
  if (!d) notFound();
  const c = d.pub?.contenido;
  return (
    <CartaOnlineVista
      nombre={d.nombre}
      marca={marcaDeCarta(c?.carta ?? d.nombre, c?.locales ?? [])}
      productos={c?.productos ?? []}
      pie={c?.pie ?? {}}
      actualizada={d.pub?.creado_en}
      claseSerif={serifCarta.variable}
    />
  );
}

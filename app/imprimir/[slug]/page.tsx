import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getPerfil } from '@/lib/auth';
import { marcaDeCarta } from '@/lib/marcas';
import CartaImprimible from './CartaImprimible';

export const metadata: Metadata = { title: 'Carta para imprimir' };

type Carta = { id: string; nombre: string; slug: string; actualizada_en: string | null; carta_locales: { local: { nombre: string } | null }[] };

export default async function ImprimirPage({ params }: { params: Promise<{ slug: string }> }) {
  const perfil = await getPerfil();
  if (!perfil.rol || !perfil.activo) redirect('/sin-acceso');
  const { slug } = await params;
  const supabase = await createClient();

  // La base solo devuelve la carta si el usuario puede verla
  const { data } = await supabase
    .from('cartas')
    .select('id, nombre, slug, actualizada_en, carta_locales(local:locales(nombre))')
    .eq('slug', slug)
    .maybeSingle();
  if (!data) notFound();
  const carta = data as unknown as Carta;

  const { data: prods } = await supabase
    .from('carta_productos')
    .select('id, codigo, categoria, nombre, descripcion, precio')
    .eq('carta_id', carta.id)
    .eq('activo', true)
    .order('orden')
    .limit(2000);

  const locales = carta.carta_locales.map((x) => x.local?.nombre).filter(Boolean) as string[];
  const marca = marcaDeCarta(carta.nombre, locales);

  return (
    <CartaImprimible
      nombre={carta.nombre}
      slug={carta.slug}
      actualizada={carta.actualizada_en}
      marca={marca}
      productos={((prods ?? []) as { id: string; codigo: string; categoria: string | null; nombre: string; descripcion: string | null; precio: number }[]).map((p) => ({ ...p, precio: Number(p.precio) }))}
    />
  );
}

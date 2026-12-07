import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { requireRol } from '@/lib/auth';
import { EDITAN_CARTAS } from '@/lib/cartas';
import Icon from '@/components/Icon';
import Vinculos, { type SlotFila } from './Vinculos';

export const metadata: Metadata = { title: 'Vínculos de la carta impresa' };

export default async function PlantillaPage({ params }: { params: Promise<{ slug: string; id: string }> }) {
  await requireRol(EDITAN_CARTAS);
  const { slug, id } = await params;
  const supabase = await createClient();
  const { data: t } = await supabase.from('carta_plantillas').select('id, nombre, carta_id, carta:cartas!inner(slug, nombre)').eq('id', id).maybeSingle();
  const tpl = t as unknown as { id: string; nombre: string; carta_id: string; carta: { slug: string; nombre: string } } | null;
  if (!tpl || tpl.carta.slug !== slug) notFound();

  const [{ data: slots }, { data: prods }] = await Promise.all([
    supabase.from('plantilla_precios').select('id, marca, pagina, original, nombre_impreso, producto_id, digitos_faltantes').eq('plantilla_id', id).order('marca'),
    supabase.from('carta_productos').select('id, codigo, nombre, precio, categoria').eq('carta_id', tpl.carta_id).order('orden').limit(3000),
  ]);

  return (
    <>
      <nav className="mb-2 flex items-center gap-1 text-xs text-gray-500" aria-label="Ruta">
        <Link href="/cartas" className="hover:text-gray-900">Cartas</Link>
        <Icon name="chevron" size={12} />
        <Link href={`/cartas/${slug}`} className="hover:text-gray-900">{tpl.carta.nombre}</Link>
        <Icon name="chevron" size={12} />
        <span className="text-gray-900">{tpl.nombre}</span>
      </nav>
      <h1 className="text-xl font-semibold text-gray-900">{tpl.nombre}: precios impresos</h1>
      <p className="mb-5 mt-0.5 text-sm text-gray-500">
        Cada precio del PDF del diseñador toma el precio del producto vinculado. Si alguno quedó mal, elegí el producto correcto.
      </p>
      <Vinculos
        slug={slug}
        slots={(slots ?? []) as SlotFila[]}
        productos={((prods ?? []) as { id: string; codigo: string; nombre: string; precio: number; categoria: string | null }[]).map((p) => ({ ...p, precio: Number(p.precio) }))}
      />
    </>
  );
}

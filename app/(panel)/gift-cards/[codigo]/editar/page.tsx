import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { hoyAR, requireRol } from '@/lib/auth';
import { EDITAN_GIFT_CARDS } from '@/lib/roles';
import Icon from '@/components/Icon';
import NuevaGiftCardForm, { type GiftCardInicial } from '../../nueva/NuevaGiftCardForm';

export const metadata: Metadata = { title: 'Editar gift card' };

export default async function EditarGiftCardPage({ params }: { params: Promise<{ codigo: string }> }) {
  await requireRol(EDITAN_GIFT_CARDS);
  const { codigo } = await params;
  const supabase = await createClient();
  const [{ data }, { data: locs }] = await Promise.all([
    supabase
      .from('gift_cards')
      .select('codigo, titular, dni, monto, local_id, comprada_el, vence, comprador, canjeada_en')
      .eq('codigo', decodeURIComponent(codigo).toUpperCase())
      .maybeSingle(),
    supabase.from('locales').select('id, nombre').eq('activo', true).order('nombre'),
  ]);
  if (!data) notFound();
  const g = data as GiftCardInicial & { canjeada_en: string | null };

  return (
    <>
      <nav className="mb-2 flex items-center gap-1 text-xs text-gray-500" aria-label="Ruta">
        <Link href="/gift-cards" className="hover:text-gray-900">Gift cards</Link>
        <Icon name="chevron" size={12} />
        <Link href={`/gift-cards/${g.codigo}`} className="hover:text-gray-900">{g.codigo}</Link>
        <Icon name="chevron" size={12} />
        <span className="text-gray-900">Editar</span>
      </nav>
      <h1 className="mb-5 text-xl font-semibold text-gray-900">Editar {g.codigo}</h1>
      {g.canjeada_en && (
        <p className="mb-4 rounded-lg border border-warning-500/40 bg-warning-50 px-3 py-2.5 text-sm text-warning-700">
          Esta gift card ya fue canjeada. Podés corregir datos, pero el canje se mantiene.
        </p>
      )}
      <NuevaGiftCardForm locales={(locs ?? []) as { id: string; nombre: string }[]} hoy={hoyAR()} inicial={g} />
    </>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { hoyAR, requireRol } from '@/lib/auth';
import Icon from '@/components/Icon';
import NuevaGiftCardForm from './NuevaGiftCardForm';

export const metadata: Metadata = { title: 'Cargar gift card' };

export default async function NuevaGiftCardPage() {
  await requireRol(['admin', 'comercial']);
  const supabase = await createClient();
  const { data } = await supabase.from('locales').select('id, nombre').eq('activo', true).order('nombre');

  return (
    <>
      <nav className="mb-2 flex items-center gap-1 text-xs text-gray-500" aria-label="Ruta">
        <Link href="/gift-cards" className="hover:text-gray-900">Gift cards</Link>
        <Icon name="chevron" size={12} />
        <span className="text-gray-900">Nueva</span>
      </nav>
      <h1 className="mb-5 text-xl font-semibold text-gray-900">Cargar gift card</h1>
      <NuevaGiftCardForm locales={(data ?? []) as { id: string; nombre: string }[]} hoy={hoyAR()} />
    </>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { hoyAR, requireRol, sumarDias } from '@/lib/auth';
import { PageHeader } from '@/components/ui';
import NuevaGiftCardForm from './NuevaGiftCardForm';

export const metadata: Metadata = { title: 'Cargar gift card' };

export default async function NuevaGiftCardPage() {
  await requireRol(['admin', 'comercial']);
  const supabase = await createClient();
  const { data } = await supabase.from('locales').select('id, nombre').eq('activo', true).order('nombre');
  const hoy = hoyAR();

  return (
    <>
      <PageHeader title="Cargar gift card" subtitle="El código se genera solo al guardar">
        <Link href="/gift-cards" className="btn-outline">Volver</Link>
      </PageHeader>
      <NuevaGiftCardForm locales={(data ?? []) as { id: string; nombre: string }[]} hoy={hoy} venceSugerido={sumarDias(hoy, 90)} />
    </>
  );
}

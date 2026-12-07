import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { hoyAR, requireRol, sumarDias } from '@/lib/auth';
import { estadoGC, fechaHora } from '@/lib/giftcards';
import EstadoGiftCard from '@/components/EstadoGiftCard';
import { CanjearBoton } from '@/components/giftcards';
import TarjetaGiftCard from '@/components/TarjetaGiftCard';
import ConfirmarAccion from '@/components/ConfirmarAccion';
import { EDITAN_GIFT_CARDS } from '@/lib/roles';
import { eliminarGiftCard } from '../actions';
import { PageHeader, fecha, money } from '@/components/ui';

type Params = Promise<{ codigo: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { codigo } = await params;
  return { title: decodeURIComponent(codigo).toUpperCase() };
}

type GC = {
  codigo: string; titular: string; dni: string; monto: number; comprador: string | null;
  comprada_el: string; vence: string; canjeada_en: string | null; creado_en: string;
  local: { nombre: string } | null;
};

export default async function GiftCardPage({ params, searchParams }: { params: Params; searchParams: Promise<{ nueva?: string; editada?: string }> }) {
  const perfil = await requireRol(['admin', 'comercial', 'encargado']);
  const puedeEditar = EDITAN_GIFT_CARDS.includes(perfil.rol);
  const { codigo } = await params;
  const { nueva, editada } = await searchParams;
  const supabase = await createClient();

  const { data } = await supabase
    .from('gift_cards')
    .select('codigo, titular, dni, monto, comprador, comprada_el, vence, canjeada_en, creado_en, local:locales(nombre)')
    .eq('codigo', decodeURIComponent(codigo).toUpperCase())
    .maybeSingle();
  if (!data) notFound();
  const g = data as unknown as GC;

  const hoy = hoyAR();
  const estado = estadoGC(g, hoy, sumarDias(hoy, 7));
  const canjeable = estado === 'vigente' || estado === 'por_vencer';

  const datos: [string, string][] = [
    ['Titular', g.titular],
    ['DNI', g.dni],
    ['Monto', money(g.monto)],
    ['Local', g.local?.nombre ?? '—'],
    ['Fecha de compra', fecha(g.comprada_el)],
    ['Vence', fecha(g.vence)],
    ['Comprador', g.comprador ?? '—'],
    ['Cargada', fechaHora(g.creado_en)],
  ];

  return (
    <>
      <PageHeader title={g.codigo} subtitle={`${g.titular} · ${money(g.monto)}`}>
        <Link href="/gift-cards" className="btn-outline">Volver</Link>
        <Link href={`/tarjeta/${g.codigo}`} target="_blank" className="btn-outline">Imprimir tarjeta</Link>
        {puedeEditar && (
          <>
            <Link href={`/gift-cards/${g.codigo}/editar`} className="btn-outline">Editar</Link>
            <ConfirmarAccion
              accion={eliminarGiftCard}
              campos={{ codigo: g.codigo }}
              texto="Eliminar"
              pregunta={`¿Eliminar ${g.codigo}? No se puede deshacer.`}
            />
          </>
        )}
      </PageHeader>

      {editada && (
        <p className="mb-4 rounded-lg bg-success-50 px-3 py-2.5 text-sm font-medium text-success-700">✓ Cambios guardados.</p>
      )}
      {nueva && (
        <p className="mb-4 rounded-lg bg-success-50 px-3 py-2.5 text-sm font-medium text-success-700">
          ✓ Gift card {g.codigo} cargada.
        </p>
      )}

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-4">
        <EstadoGiftCard estado={estado} vence={g.vence} canjeadaEn={g.canjeada_en} />

        <section className="card">
          <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
            {datos.map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs text-gray-500">{k}</dt>
                <dd className="text-sm font-medium text-gray-900">{v}</dd>
              </div>
            ))}
          </dl>
          {canjeable && (
            <div className="mt-4 border-t border-gray-100 pt-4">
              <CanjearBoton codigo={g.codigo} montoTexto={money(g.monto)} />
            </div>
          )}
        </section>
      </div>
      <div className="order-first lg:order-none">
        <TarjetaGiftCard monto={money(g.monto)} titular={g.titular} local={g.local?.nombre} vence={fecha(g.vence)} codigo={g.codigo} />
      </div>
      </div>
    </>
  );
}

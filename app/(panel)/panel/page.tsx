import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { hoyAR, requireRol, sumarDias } from '@/lib/auth';
import { Badge, PageHeader, QuickLink, StatCard, fecha, money } from '@/components/ui';

export const metadata: Metadata = { title: 'Panel' };

type Vencimiento = { codigo: string; titular: string; monto: number; vence: string; local: { nombre: string } | null };
type Movimiento = { id: number; modulo: string; accion: string; detalle: string | null; creado_en: string };

export default async function PanelPage() {
  const perfil = await requireRol(['admin', 'comercial']);
  const supabase = await createClient();
  const hoy = hoyAR();
  const en7 = sumarDias(hoy, 7);
  const inicioMes = hoy.slice(0, 8) + '01';

  const cuenta = (q: PromiseLike<{ count: number | null }>) => q.then((r) => r.count ?? 0);

  const [activas, porVencer, vencidas, emitidos, canjeados, cartas, canjesMes, proximos, actividad] = await Promise.all([
    cuenta(supabase.from('gift_cards').select('id', { count: 'exact', head: true }).is('canjeada_en', null).gte('vence', hoy)),
    cuenta(supabase.from('gift_cards').select('id', { count: 'exact', head: true }).is('canjeada_en', null).gte('vence', hoy).lte('vence', en7)),
    cuenta(supabase.from('gift_cards').select('id', { count: 'exact', head: true }).is('canjeada_en', null).lt('vence', hoy)),
    cuenta(supabase.from('vouchers').select('id', { count: 'exact', head: true }).eq('estado', 'emitido')),
    cuenta(supabase.from('vouchers').select('id', { count: 'exact', head: true }).eq('estado', 'canjeado')),
    cuenta(supabase.from('cartas').select('id', { count: 'exact', head: true })),
    supabase.from('vouchers').select('monto').eq('estado', 'canjeado').gte('canjeado_en', inicioMes),
    supabase
      .from('gift_cards')
      .select('codigo, titular, monto, vence, local:locales(nombre)')
      .is('canjeada_en', null)
      .gte('vence', hoy)
      .order('vence', { ascending: true })
      .limit(5),
    supabase.from('actividad').select('id, modulo, accion, detalle, creado_en').order('creado_en', { ascending: false }).limit(5),
  ]);

  const aLiquidar = (canjesMes.data ?? []).reduce((s, v: { monto: number }) => s + Number(v.monto), 0);
  const listaVenc = (proximos.data ?? []) as unknown as Vencimiento[];
  const listaAct = (actividad.data ?? []) as Movimiento[];
  const nombre = (perfil.nombre || perfil.email).split(' ')[0];

  return (
    <>
      <PageHeader title={`Hola, ${nombre}`} subtitle={`Resumen de hoy, ${fecha(hoy)}`} />

      <section aria-label="Resumen" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Gift cards activas" value={activas} hint={`${porVencer} vencen en 7 días`} icon="gift" tono="brand" />
        <StatCard label="Vencidas sin canjear" value={vencidas} hint="No se pueden recibir" icon="alert" tono="error" />
        <StatCard label="Vouchers" value={`${canjeados} / ${emitidos + canjeados}`} hint="Canjeados / emitidos" icon="vouchers" tono="success" />
        <StatCard label="A liquidar este mes" value={money(aLiquidar)} hint={`${cartas} cartas cargadas`} icon="money" tono="violet" />
      </section>

      <section aria-label="Accesos rápidos" className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
        <QuickLink href="/mi-local" icon="check" title="Validar y canjear" text="Gift cards y vouchers por código o DNI" tono="brand" />
        <QuickLink href="/gift-cards" icon="gift" title="Cargar gift card" text="Titular, DNI, monto, local y vencimiento" tono="success" />
        <QuickLink href="/vouchers" icon="plus" title="Emitir voucher" text="Para un convenio con empresa o socio" tono="violet" />
      </section>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="card h-full">
          <h2 className="text-base font-semibold text-gray-900">Próximos vencimientos</h2>
          {listaVenc.length === 0 ? (
            <p className="mt-3 text-sm text-gray-500">No hay gift cards por vencer. Cuando cargues gift cards, aparecen acá.</p>
          ) : (
            <ul className="mt-2 divide-y divide-gray-100">
              {listaVenc.map((g) => (
                <li key={g.codigo} className="flex items-center gap-3 py-2.5">
                  <span className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg bg-brand-50 text-brand-500">
                    <span className="text-sm font-semibold leading-none">{g.vence.slice(8, 10)}</span>
                    <span className="text-[10px] font-medium">{g.vence.slice(5, 7)}/{g.vence.slice(2, 4)}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-gray-900">{g.codigo} · {g.titular}</span>
                    <span className="block text-xs text-gray-500">{g.local?.nombre}</span>
                  </span>
                  <span className="text-sm font-semibold text-gray-900">{money(g.monto)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card h-full">
          <h2 className="text-base font-semibold text-gray-900">Actividad reciente</h2>
          {listaAct.length === 0 ? (
            <p className="mt-3 text-sm text-gray-500">Todavía no hay movimientos.</p>
          ) : (
            <ul className="mt-2 divide-y divide-gray-100">
              {listaAct.map((a) => (
                <li key={a.id} className="flex items-center gap-3 py-2.5">
                  <Badge tono="brand">{a.modulo}</Badge>
                  <span className="min-w-0 flex-1 truncate text-sm text-gray-700">
                    {a.accion} {a.detalle ? `· ${a.detalle}` : ''}
                  </span>
                  <span className="text-xs text-gray-500">{fecha(a.creado_en)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

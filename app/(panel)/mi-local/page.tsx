import type { Metadata } from 'next';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { hoyAR, requireRol, sumarDias } from '@/lib/auth';
import { estadoGC } from '@/lib/giftcards';
import EstadoGiftCard from '@/components/EstadoGiftCard';
import { CanjearBoton } from '@/components/giftcards';
import Icon from '@/components/Icon';
import { Badge, PageHeader, fecha, money } from '@/components/ui';

export const metadata: Metadata = { title: 'Validar y canjear' };

type Resultado = {
  codigo: string; titular: string; dni: string; monto: number; comprada_el: string; vence: string;
  canjeada_en: string | null; local_nombre: string; es_de_mi_local: boolean;
};
type Vigente = { codigo: string; titular: string; monto: number; vence: string };

export default async function MiLocalPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const perfil = await requireRol(['admin', 'comercial', 'encargado']);
  const { q = '' } = await searchParams;
  const busqueda = q.trim();
  const supabase = await createClient();
  const hoy = hoyAR();
  const en7 = sumarDias(hoy, 7);
  const esEncargado = perfil.rol === 'encargado';

  const [busq, vig] = await Promise.all([
    busqueda ? supabase.rpc('buscar_gift_cards', { p_q: busqueda }) : Promise.resolve({ data: null, error: null }),
    // El encargado ve las vigentes de su local (la base filtra por su local)
    esEncargado
      ? supabase.from('gift_cards').select('codigo, titular, monto, vence').is('canjeada_en', null).gte('vence', hoy).order('vence').limit(50)
      : Promise.resolve({ data: null, error: null }),
  ]);
  const resultados = (busq.data ?? []) as Resultado[];
  const vigentes = (vig.data ?? []) as Vigente[];

  return (
    <>
      <PageHeader
        title="Validar y canjear"
        subtitle={perfil.local ? `Local: ${perfil.local.nombre}` : 'Todos los locales'}
      />

      <form method="get" className="card mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><Icon name="search" size={16} /></span>
          <input
            name="q"
            defaultValue={busqueda}
            autoFocus
            autoComplete="off"
            placeholder="Código (GC-0001 o solo 1) o DNI del titular"
            aria-label="Código o DNI"
            className="input pl-9"
          />
        </div>
        <button type="submit" className="btn-dark">Buscar</button>
      </form>

      {busqueda && (
        <section aria-label="Resultado" className="mb-6 max-w-3xl space-y-4">
          {busq.error ? (
            <p className="card text-sm text-error-700">No se pudo buscar: {busq.error.message}</p>
          ) : resultados.length === 0 ? (
            <div className="card">
              <p className="text-sm font-medium text-gray-900">No se encontró ninguna gift card con “{busqueda}”.</p>
              <p className="mt-1 text-sm text-gray-500">Revisá el código o probá con el DNI del titular, sin puntos.</p>
            </div>
          ) : (
            resultados.map((g) => {
              const estado = estadoGC(g, hoy, en7);
              const otroLocal = g.es_de_mi_local ? null : g.local_nombre;
              const canjeable = !otroLocal && (estado === 'vigente' || estado === 'por_vencer');
              return (
                <article key={g.codigo} className="card space-y-4">
                  <EstadoGiftCard estado={estado} vence={g.vence} canjeadaEn={g.canjeada_en} otroLocal={otroLocal} />
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <p className="text-xs text-gray-500">{g.codigo} · {g.local_nombre}</p>
                      <p className="text-lg font-semibold text-gray-900">{g.titular}</p>
                      <p className="text-sm text-gray-500">DNI {g.dni} · Vence {fecha(g.vence)}</p>
                    </div>
                    <p className="text-3xl font-semibold text-gray-900">{money(g.monto)}</p>
                  </div>
                  {canjeable && (
                    <div className="border-t border-gray-100 pt-4">
                      <CanjearBoton codigo={g.codigo} montoTexto={money(g.monto)} />
                    </div>
                  )}
                </article>
              );
            })
          )}
        </section>
      )}

      {esEncargado && (
        <section className="card max-w-3xl">
          <h2 className="text-base font-semibold text-gray-900">Gift cards vigentes en tu local</h2>
          {vigentes.length === 0 ? (
            <p className="mt-3 text-sm text-gray-500">No hay gift cards vigentes para este local.</p>
          ) : (
            <ul className="mt-2 divide-y divide-gray-100">
              {vigentes.map((g) => {
                const porVencer = g.vence <= en7;
                return (
                  <li key={g.codigo}>
                    <Link href={`/mi-local?q=${g.codigo}`} className="flex items-center gap-3 py-2.5 hover:bg-gray-50">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-gray-900">{g.codigo} · {g.titular}</span>
                        <span className="block text-xs text-gray-500">Vence {fecha(g.vence)}</span>
                      </span>
                      {porVencer && <Badge tono="warning">Vence pronto</Badge>}
                      <span className="text-sm font-semibold text-gray-900">{money(g.monto)}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}

      {!esEncargado && !busqueda && (
        <p className="text-sm text-gray-500">
          Buscá por código o DNI para validar una gift card. Para ver todas, entrá a{' '}
          <Link href="/gift-cards" className="font-medium text-brand-500 hover:underline">Gift cards</Link>.
        </p>
      )}
    </>
  );
}

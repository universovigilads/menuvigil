import type { Metadata } from 'next';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { hoyAR, requireRol, sumarDias } from '@/lib/auth';
import { Badge, PageHeader, QuickLink, StatCard, fecha, money } from '@/components/ui';
import { cartasSinPublicar } from '@/lib/avisos';

export const metadata: Metadata = { title: 'Panel' };

type Vencimiento = { codigo: string; titular: string; monto: number; vence: string; local: { nombre: string } | null };
type Movimiento = { id: number; modulo: string; accion: string; detalle: string | null; creado_en: string; usuario: { nombre: string | null } | null };

export default async function PanelPage() {
  const perfil = await requireRol(['admin', 'comercial']);
  const supabase = await createClient();
  const hoy = hoyAR();
  const en7 = sumarDias(hoy, 7);
  // Inicio del mes en Argentina (UTC-3)
  const inicioMes = `${hoy.slice(0, 8)}01T03:00:00Z`;

  const cuenta = (q: PromiseLike<{ count: number | null }>) => q.then((r) => r.count ?? 0);
  const gc = () => supabase.from('gift_cards').select('id', { count: 'exact', head: true });

  const [activas, porVencer, vencidas, canjeadasMes, proximos, actividad, sinPublicar] = await Promise.all([
    cuenta(gc().is('canjeada_en', null).gte('vence', hoy)),
    cuenta(gc().is('canjeada_en', null).gte('vence', hoy).lte('vence', en7)),
    cuenta(gc().is('canjeada_en', null).lt('vence', hoy)),
    cuenta(gc().gte('canjeada_en', inicioMes)),
    supabase
      .from('gift_cards')
      .select('codigo, titular, monto, vence, local:locales(nombre)')
      .is('canjeada_en', null)
      .gte('vence', hoy)
      .order('vence', { ascending: true })
      .limit(5),
    supabase.from('actividad').select('id, modulo, accion, detalle, creado_en, usuario:perfiles(nombre)').order('creado_en', { ascending: false }).limit(6),
    perfil.rol === 'admin' ? cartasSinPublicar() : Promise.resolve([]),
  ]);

  const listaVenc = (proximos.data ?? []) as unknown as Vencimiento[];
  const listaAct = (actividad.data ?? []) as unknown as Movimiento[];
  const nombre = (perfil.nombre || perfil.email).split(' ')[0];

  return (
    <>
      <PageHeader title={`Hola, ${nombre}`} subtitle={`Resumen de hoy, ${fecha(hoy)}`} />

      <section aria-label="Resumen" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Gift cards activas" value={activas} hint="Vigentes sin canjear" icon="gift" tono="brand" />
        <StatCard label="Vencen en 7 días" value={porVencer} hint="Avisar al titular" icon="clock" tono="warning" />
        <StatCard label="Vencidas sin canjear" value={vencidas} hint="No se pueden recibir" icon="alert" tono="error" />
        <StatCard label="Canjeadas este mes" value={canjeadasMes} hint="En todos los locales" icon="check" tono="success" />
      </section>

      <section aria-label="Accesos rápidos" className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <QuickLink href="/gift-cards" icon="check" title="Buscar y canjear" text="Por código, nombre o DNI del titular" tono="brand" />
        <QuickLink href="/gift-cards/nueva" icon="gift" title="Cargar gift card" text="Titular, DNI, monto, local y vencimiento" tono="success" />
      </section>

      {sinPublicar.length > 0 && (
        <section className="card mt-4 border-brand-200 bg-brand-50/40">
          <h2 className="text-base font-semibold text-gray-900">Cartas con cambios sin publicar</h2>
          <p className="text-xs text-gray-500">La carta online (QR) todavía muestra los precios anteriores. Entrá y tocá «Publicar y generar QR».</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {sinPublicar.map((c) => (
              <Link key={c.slug} href={`/cartas/${c.slug}`} className="rounded-full border border-gray-200 bg-white px-3 py-1 text-sm text-gray-700 hover:border-brand-300">
                {c.nombre}
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="card h-full">
          <h2 className="text-base font-semibold text-gray-900">Próximos vencimientos</h2>
          {listaVenc.length === 0 ? (
            <p className="mt-3 text-sm text-gray-500">No hay gift cards por vencer. Cuando cargues gift cards, aparecen acá.</p>
          ) : (
            <ul className="mt-2 divide-y divide-gray-100">
              {listaVenc.map((g) => (
                <li key={g.codigo}>
                  <Link href={`/gift-cards/${g.codigo}`} className="flex items-center gap-3 py-2.5 hover:bg-gray-50">
                    <span className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg bg-brand-50 text-brand-500">
                      <span className="text-sm font-semibold leading-none">{g.vence.slice(8, 10)}</span>
                      <span className="text-[10px] font-medium">{g.vence.slice(5, 7)}/{g.vence.slice(2, 4)}</span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-gray-900">{g.codigo} · {g.titular}</span>
                      <span className="block text-xs text-gray-500">{g.local?.nombre}</span>
                    </span>
                    {g.vence <= en7 && <Badge tono="warning">Vence pronto</Badge>}
                    <span className="text-sm font-semibold text-gray-900">{money(g.monto)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card h-full">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-gray-900">Actividad reciente</h2>
            {perfil.rol === 'admin' && <Link href="/actividad" className="text-xs text-gray-500 hover:text-gray-900 hover:underline">Ver todo</Link>}
          </div>
          {listaAct.length === 0 ? (
            <p className="mt-3 text-sm text-gray-500">Todavía no hay movimientos.</p>
          ) : (
            <ul className="mt-2 divide-y divide-gray-100">
              {listaAct.map((a) => (
                <li key={a.id} className="flex items-center gap-3 py-2.5">
                  <Badge tono="brand">{a.modulo.replace('_', ' ')}</Badge>
                  <span className="min-w-0 flex-1 truncate text-sm text-gray-700">
                    {a.usuario?.nombre && <b className="font-medium text-gray-900">{a.usuario.nombre.split(' ')[0]} </b>}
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

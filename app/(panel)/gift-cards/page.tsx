import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { hoyAR, requireRol, sumarDias } from '@/lib/auth';
import { ESTADO_GC, estadoGC } from '@/lib/giftcards';
import { EDITAN_GIFT_CARDS } from '@/lib/roles';
import Icon from '@/components/Icon';
import EscanerQR from '@/components/EscanerQR';
import { Badge, PageHeader, fecha, money } from '@/components/ui';

export const metadata: Metadata = { title: 'Gift cards' };

type Fila = { codigo: string; titular: string; dni: string; monto: number; vence: string; canjeada_en: string | null; local: { nombre: string } | null };
type SP = Promise<{ q?: string; estado?: string; local?: string; eliminada?: string }>;

export default async function GiftCardsPage({ searchParams }: { searchParams: SP }) {
  const perfil = await requireRol(['admin', 'comercial', 'encargado']);
  const puedeEditar = EDITAN_GIFT_CARDS.includes(perfil.rol);
  const { q = '', estado = '', local = '', eliminada } = await searchParams;
  const supabase = await createClient();
  const hoy = hoyAR();
  const en7 = sumarDias(hoy, 7);

  // Búsqueda exacta por código o DNI: si hay una sola, se abre directo para canjear.
  // Si es de otro local, se avisa (el usuario de local no puede verla ni canjearla).
  type Exacta = { codigo: string; local_nombre: string; es_de_mi_local: boolean };
  let deOtroLocal: Exacta[] = [];
  if (q.trim()) {
    const { data: exactas } = await supabase.rpc('buscar_gift_cards', { p_q: q.trim() });
    const lista = (exactas ?? []) as Exacta[];
    const propias = lista.filter((x) => x.es_de_mi_local);
    deOtroLocal = lista.filter((x) => !x.es_de_mi_local);
    if (propias.length === 1 && deOtroLocal.length === 0) redirect(`/gift-cards/${propias[0].codigo}`);
  }

  let consulta = supabase
    .from('gift_cards')
    .select('codigo, titular, dni, monto, vence, canjeada_en, local:locales(nombre)')
    .order('creado_en', { ascending: false })
    .limit(300);

  // Búsqueda por código, nombre o DNI (se quitan caracteres que rompen el filtro)
  const texto = q.replace(/[,()*%\\]/g, ' ').trim();
  if (texto) {
    const filtros = [`codigo.ilike.*${texto}*`, `titular.ilike.*${texto}*`];
    const dni = texto.replace(/\D/g, '');
    if (dni) filtros.push(`dni.ilike.*${dni}*`);
    consulta = consulta.or(filtros.join(','));
  }
  if (estado === 'vigente') consulta = consulta.is('canjeada_en', null).gt('vence', en7);
  if (estado === 'por_vencer') consulta = consulta.is('canjeada_en', null).gte('vence', hoy).lte('vence', en7);
  if (estado === 'vencida') consulta = consulta.is('canjeada_en', null).lt('vence', hoy);
  if (estado === 'canjeada') consulta = consulta.not('canjeada_en', 'is', null);
  if (local) consulta = consulta.eq('local_id', local);

  const [{ data, error }, { data: locs }] = await Promise.all([
    consulta,
    supabase.from('locales').select('id, nombre').eq('activo', true).order('nombre'),
  ]);
  const filas = (data ?? []) as unknown as Fila[];
  const locales = (locs ?? []) as { id: string; nombre: string }[];
  const hayFiltros = Boolean(texto || estado || local);

  return (
    <>
      <PageHeader
        title="Gift cards"
        subtitle={puedeEditar ? 'Buscá por código o DNI para canjear, o cargá una nueva' : `${perfil.local?.nombre ?? 'Tu local'} · buscá por código o DNI para canjear`}
      >
        {puedeEditar && (
          <Link href="/gift-cards/nueva" className="btn-dark">
            <Icon name="plus" size={16} /> Cargar gift card
          </Link>
        )}
      </PageHeader>

      {deOtroLocal.map((x) => (
        <div key={x.codigo} className="mb-4 rounded-xl bg-error-500 px-4 py-3 text-white">
          <p className="text-base font-bold tracking-wide">{x.codigo} ES DE OTRO LOCAL · NO SE PUEDE RECIBIR</p>
          <p className="text-sm opacity-90">Corresponde a {x.local_nombre}.</p>
        </div>
      ))}

      {eliminada && (
        <p className="mb-4 rounded-lg bg-gray-100 px-3 py-2.5 text-sm text-gray-700">Gift card {eliminada} eliminada.</p>
      )}

      <form method="get" className={`card mb-4 grid grid-cols-1 gap-3 ${puedeEditar ? 'sm:grid-cols-[1fr_180px_220px_auto]' : 'sm:grid-cols-[1fr_180px_auto]'}`}>
        <input name="q" defaultValue={q} autoFocus autoComplete="off" placeholder="Código (GC-0001 o solo 1), nombre o DNI" aria-label="Buscar" className="input" />
        <select name="estado" defaultValue={estado} aria-label="Estado" className="input">
          <option value="">Todos los estados</option>
          <option value="vigente">Vigentes</option>
          <option value="por_vencer">Vencen pronto</option>
          <option value="vencida">Vencidas</option>
          <option value="canjeada">Canjeadas</option>
        </select>
        {puedeEditar && (
          <select name="local" defaultValue={local} aria-label="Local" className="input">
            <option value="">Todos los locales</option>
            {locales.map((l) => (
              <option key={l.id} value={l.id}>{l.nombre}</option>
            ))}
          </select>
        )}
        <div className="flex gap-2">
          <button type="submit" className="btn-dark">Buscar</button>
          <EscanerQR />
          {hayFiltros && <Link href="/gift-cards" className="btn-outline">Limpiar</Link>}
        </div>
      </form>

      <section className="card overflow-hidden p-0">
        {error ? (
          <p className="p-4 text-sm text-error-700">No se pudieron cargar las gift cards: {error.message}</p>
        ) : filas.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm text-gray-500">{hayFiltros ? 'No hay gift cards con esos filtros.' : 'Todavía no hay gift cards cargadas.'}</p>
            {!hayFiltros && puedeEditar && (
              <Link href="/gift-cards/nueva" className="btn-dark mt-4">
                <Icon name="plus" size={16} /> Cargar la primera
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Código</th>
                  <th className="px-4 py-2.5 font-medium">Titular</th>
                  <th className="px-4 py-2.5 font-medium">Local</th>
                  <th className="px-4 py-2.5 text-right font-medium">Monto</th>
                  <th className="px-4 py-2.5 font-medium">Vence</th>
                  <th className="px-4 py-2.5 font-medium">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filas.map((g) => {
                  const e = ESTADO_GC[estadoGC(g, hoy, en7)];
                  return (
                    <tr key={g.codigo} className="hover:bg-gray-50">
                      <td className="px-4 py-2.5">
                        <Link href={`/gift-cards/${g.codigo}`} className="font-medium text-brand-500 hover:underline">{g.codigo}</Link>
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="block font-medium text-gray-900">{g.titular}</span>
                        <span className="block text-xs text-gray-500">DNI {g.dni}</span>
                      </td>
                      <td className="px-4 py-2.5 text-gray-700">{g.local?.nombre ?? '—'}</td>
                      <td className="px-4 py-2.5 text-right font-medium text-gray-900">{money(g.monto)}</td>
                      <td className="px-4 py-2.5 text-gray-700">{fecha(g.vence)}</td>
                      <td className="px-4 py-2.5"><Badge tono={e.tono}>{e.label}</Badge></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {filas.length > 0 && <p className="mt-2 text-xs text-gray-500">{filas.length} gift card{filas.length === 1 ? '' : 's'}</p>}
    </>
  );
}

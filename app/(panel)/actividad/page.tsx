import type { Metadata } from 'next';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { requireRol } from '@/lib/auth';
import { fechaHora } from '@/lib/giftcards';
import { usuarioDeEmail } from '@/lib/usuarios';
import { Badge, PageHeader } from '@/components/ui';

export const metadata: Metadata = { title: 'Actividad' };

const MODULOS: Record<string, string> = { gift_cards: 'Gift cards', cartas: 'Cartas', usuarios: 'Usuarios', vouchers: 'Vouchers', contenido: 'Contenido web' };
const POR_PAGINA = 100;

type Fila = { id: number; modulo: string; accion: string; detalle: string | null; creado_en: string; usuario: { nombre: string | null; email: string } | null };
type SP = Promise<{ modulo?: string; usuario?: string; desde?: string; hasta?: string; pagina?: string }>;

/** Registro de actividad: quién hizo cada cambio y cuándo. */
export default async function ActividadPage({ searchParams }: { searchParams: SP }) {
  await requireRol(['admin']);
  const { modulo = '', usuario = '', desde = '', hasta = '', pagina = '1' } = await searchParams;
  const n = Math.max(1, Number(pagina) || 1);
  const supabase = await createClient();

  let q = supabase
    .from('actividad')
    .select('id, modulo, accion, detalle, creado_en, usuario:perfiles(nombre, email)', { count: 'exact' })
    .order('creado_en', { ascending: false })
    .range((n - 1) * POR_PAGINA, n * POR_PAGINA - 1);
  if (modulo) q = q.eq('modulo', modulo);
  if (usuario) q = q.eq('usuario_id', usuario);
  if (/^\d{4}-\d{2}-\d{2}$/.test(desde)) q = q.gte('creado_en', `${desde}T03:00:00Z`);
  if (/^\d{4}-\d{2}-\d{2}$/.test(hasta)) q = q.lt('creado_en', new Date(Date.parse(`${hasta}T03:00:00Z`) + 86400000).toISOString());

  const [{ data, count, error }, { data: personas }] = await Promise.all([
    q,
    supabase.from('perfiles').select('id, nombre, email').order('nombre'),
  ]);
  const filas = (data ?? []) as unknown as Fila[];
  const total = count ?? 0;
  const paginas = Math.max(1, Math.ceil(total / POR_PAGINA));
  const link = (p: number) => `/actividad?${new URLSearchParams({ ...(modulo && { modulo }), ...(usuario && { usuario }), ...(desde && { desde }), ...(hasta && { hasta }), pagina: String(p) })}`;

  return (
    <>
      <PageHeader title="Actividad" subtitle="Quién hizo cada cambio y cuándo" />

      <form method="get" className="card mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[180px_220px_160px_160px_auto] lg:items-end">
        <div>
          <label htmlFor="modulo" className="label">Sección</label>
          <select id="modulo" name="modulo" defaultValue={modulo} className="input">
            <option value="">Todas</option>
            {Object.entries(MODULOS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="usuario" className="label">Usuario</label>
          <select id="usuario" name="usuario" defaultValue={usuario} className="input">
            <option value="">Todos</option>
            {((personas ?? []) as { id: string; nombre: string | null; email: string }[]).map((p) => (
              <option key={p.id} value={p.id}>{p.nombre || usuarioDeEmail(p.email)}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="desde" className="label">Desde</label>
          <input id="desde" name="desde" type="date" defaultValue={desde} className="input" />
        </div>
        <div>
          <label htmlFor="hasta" className="label">Hasta</label>
          <input id="hasta" name="hasta" type="date" defaultValue={hasta} className="input" />
        </div>
        <div className="flex gap-2">
          <button type="submit" className="btn-dark">Filtrar</button>
          {(modulo || usuario || desde || hasta) && <Link href="/actividad" className="btn-outline">Limpiar</Link>}
        </div>
      </form>

      <section className="card overflow-hidden p-0">
        {error ? (
          <p className="p-4 text-sm text-error-700">{error.message}</p>
        ) : filas.length === 0 ? (
          <p className="p-8 text-center text-sm text-gray-500">No hay movimientos con esos filtros.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Fecha</th>
                  <th className="px-4 py-2.5 font-medium">Usuario</th>
                  <th className="px-4 py-2.5 font-medium">Sección</th>
                  <th className="px-4 py-2.5 font-medium">Qué hizo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filas.map((a) => (
                  <tr key={a.id}>
                    <td className="whitespace-nowrap px-4 py-2.5 text-gray-500">{fechaHora(a.creado_en)}</td>
                    <td className="px-4 py-2.5 text-gray-900">{a.usuario ? a.usuario.nombre || usuarioDeEmail(a.usuario.email) : <span className="text-gray-400">Usuario eliminado</span>}</td>
                    <td className="px-4 py-2.5"><Badge tono="gray">{MODULOS[a.modulo] ?? a.modulo}</Badge></td>
                    <td className="px-4 py-2.5 text-gray-700">
                      {a.accion}
                      {a.detalle && <span className="text-gray-500"> · {a.detalle}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {paginas > 1 && (
        <nav className="mt-3 flex items-center justify-between text-sm text-gray-500">
          <span>{total} movimientos · página {n} de {paginas}</span>
          <span className="flex gap-2">
            {n > 1 && <Link href={link(n - 1)} className="btn-outline">← Anteriores</Link>}
            {n < paginas && <Link href={link(n + 1)} className="btn-outline">Siguientes →</Link>}
          </span>
        </nav>
      )}
    </>
  );
}

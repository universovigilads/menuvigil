'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { vincularPrecio } from '../../../actions';
import { formatoPrecioImpreso } from '@/lib/cartas';

export type SlotFila = { id: string; marca: string; pagina: number; original: string; nombre_impreso: string | null; producto_id: string | null; digitos_faltantes: string };
type Prod = { id: string; codigo: string; nombre: string; precio: number; categoria: string | null };

export default function Vinculos({ slug, slots, productos }: { slug: string; slots: SlotFila[]; productos: Prod[] }) {
  const router = useRouter();
  const porId = new Map(productos.map((p) => [p.id, p]));
  const porCodigo = new Map(productos.map((p) => [p.codigo, p]));
  const [error, setError] = useState<string | null>(null);
  const [guardando, iniciar] = useTransition();

  function cambiar(slotId: string, valor: string) {
    const codigo = valor.split(' ')[0].trim().toUpperCase();
    const p = porCodigo.get(codigo);
    if (valor && !p) return;
    setError(null);
    iniciar(async () => {
      const r = await vincularPrecio(slotId, p?.id ?? null, slug);
      if (r.error) setError(r.error);
      router.refresh();
    });
  }

  const paginas = [...new Set(slots.map((s) => s.pagina))];
  return (
    <div className="space-y-4">
      <datalist id="productos-carta">
        {productos.map((p) => (
          <option key={p.id} value={`${p.codigo} · ${p.nombre}`} />
        ))}
      </datalist>
      {error && <p className="card text-sm text-error-700">{error}</p>}
      {paginas.map((pg) => (
        <section key={pg} className="card overflow-hidden p-0">
          <h2 className="border-b border-gray-100 bg-gray-50 px-4 py-2.5 text-sm font-semibold text-gray-900">Página {pg}</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="text-[11px] uppercase tracking-wide text-gray-400">
                <tr>
                  <th className="px-4 py-2 font-medium">En la carta impresa</th>
                  <th className="w-28 py-2 font-medium">PDF original</th>
                  <th className="py-2 font-medium">Toma el precio de</th>
                  <th className="w-32 py-2 pr-4 text-right font-medium">Se imprime</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {slots.filter((s) => s.pagina === pg).map((s) => {
                  const p = s.producto_id ? porId.get(s.producto_id) : undefined;
                  const sale = p ? formatoPrecioImpreso(p.precio, s.original) : s.original;
                  const falta = p ? [...sale].find((c) => s.digitos_faltantes.includes(c)) : undefined;
                  return (
                    <tr key={s.id} className={p ? '' : 'bg-warning-50'}>
                      <td className="px-4 py-2 text-gray-900">{s.nombre_impreso || <span className="text-gray-400">{s.marca}</span>}</td>
                      <td className="py-2 text-gray-500">{s.original}</td>
                      <td className="py-2 pr-3">
                        <input
                          key={s.producto_id ?? 'vacio'}
                          list="productos-carta"
                          defaultValue={p ? `${p.codigo} · ${p.nombre}` : ''}
                          placeholder="Buscar producto por nombre o ID"
                          onBlur={(e) => e.target.value !== (p ? `${p.codigo} · ${p.nombre}` : '') && cambiar(s.id, e.target.value)}
                          disabled={guardando}
                          className="input"
                        />
                      </td>
                      <td className="py-2 pr-4 text-right font-medium text-gray-900">
                        {falta ? <span className="text-error-700" title={`La fuente no tiene el ${falta}`}>{s.original} ⚠</span> : sale}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  );
}

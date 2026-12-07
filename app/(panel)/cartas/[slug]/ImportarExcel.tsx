'use client';

import { useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { aplicarImportacion, cancelarImportacion, previsualizarImportacion, type Previa } from '../importar';
import { precioTexto } from '@/lib/cartas';

/** Subir Excel o CSV → ver qué cambia (por ID) → confirmar. */
export default function ImportarExcel({ cartaId, slug }: { cartaId: string; slug: string }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [previa, setPrevia] = useState<Previa | null>(null);
  const [ocultar, setOcultar] = useState(false);
  const [msg, setMsg] = useState<{ ok?: string; error?: string } | null>(null);
  const [trabajando, iniciar] = useTransition();

  function elegir(archivo: File | undefined) {
    if (!archivo) return;
    setMsg(null);
    const fd = new FormData();
    fd.append('archivo', archivo);
    iniciar(async () => {
      const r = await previsualizarImportacion(cartaId, fd);
      if (r.error) setMsg({ error: r.error });
      else if (r.previa) { setPrevia(r.previa); setOcultar(false); }
      if (input.current) input.current.value = '';
    });
  }

  function aplicar() {
    if (!previa) return;
    iniciar(async () => {
      const r = await aplicarImportacion(previa.importacionId, slug, ocultar);
      setMsg(r);
      if (r.ok) { setPrevia(null); router.refresh(); }
    });
  }

  function cerrar() {
    if (previa) void cancelarImportacion(previa.importacionId);
    setPrevia(null);
  }

  const sinCambios = previa && !previa.cambios.length && !previa.nuevos.length && !(ocultar && previa.ausentes.length);

  return (
    <>
      <button type="button" onClick={() => input.current?.click()} disabled={trabajando} className="text-xs text-gray-500 underline-offset-2 hover:text-gray-900 hover:underline">
        {trabajando && !previa ? 'Leyendo archivo…' : 'Importar precios desde Excel'}
      </button>
      <input ref={input} type="file" accept=".xlsx,.csv" className="sr-only" onChange={(e) => elegir(e.target.files?.[0])} />
      {msg && !previa && <span className={`ml-2 text-xs ${msg.error ? 'text-error-700' : 'text-success-700'}`}>{msg.error ?? `✓ ${msg.ok}`}</span>}

      {previa && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-gray-900/50 p-4">
          <div className="flex max-h-[90dvh] w-full max-w-2xl flex-col rounded-2xl bg-white">
            <div className="border-b border-gray-100 p-5">
              <h2 className="text-base font-semibold text-gray-900">Revisá los cambios antes de aplicar</h2>
              <p className="mt-0.5 text-xs text-gray-500">
                Hoja «{previa.hoja}» · {previa.filas} filas leídas · se compara por ID
              </p>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5 text-sm">
              {previa.cambios.length > 0 && (
                <section>
                  <h3 className="mb-1.5 font-semibold text-gray-900">{previa.cambios.length} producto(s) con cambios</h3>
                  <ul className="divide-y divide-gray-100 rounded-lg border border-gray-200">
                    {previa.cambios.map((c) => {
                      const pct = c.precio && c.precio[0] ? ((c.precio[1] - c.precio[0]) / c.precio[0]) * 100 : 0;
                      return (
                        <li key={c.codigo} className="px-3 py-2">
                          <div className="flex flex-wrap items-baseline gap-x-2">
                            <span className="font-mono text-[11px] text-gray-400">{c.codigo}</span>
                            <span className="text-gray-900">{c.nombre}</span>
                            {c.precio && (
                              <span className="ml-auto whitespace-nowrap text-gray-700">
                                {precioTexto(c.precio[0])} → <b>{precioTexto(c.precio[1])}</b>{' '}
                                <span className={`text-xs ${Math.abs(pct) > 30 ? 'font-semibold text-error-700' : pct >= 0 ? 'text-success-700' : 'text-warning-700'}`}>
                                  {pct >= 0 ? '+' : ''}{pct.toFixed(1)}%
                                </span>
                              </span>
                            )}
                          </div>
                          {c.nombreNuevo && <p className="text-xs text-gray-500">Nombre: «{c.nombreNuevo}»</p>}
                          {c.descripcion && <p className="text-xs text-gray-500">Descripción: «{c.descripcion[1] ?? '(vacía)'}»</p>}
                          {c.activo && <p className="text-xs text-gray-500">{c.activo[1] ? 'Pasa a visible' : 'Se oculta'}</p>}
                        </li>
                      );
                    })}
                  </ul>
                  {previa.cambios.some((c) => c.precio && c.precio[0] && Math.abs((c.precio[1] - c.precio[0]) / c.precio[0]) > 0.3) && (
                    <p className="mt-1.5 text-xs text-error-700">Hay precios que cambian más de 30%: revisá que no sea un error de tipeo.</p>
                  )}
                </section>
              )}

              {previa.nuevos.length > 0 && (
                <section>
                  <h3 className="mb-1.5 font-semibold text-gray-900">{previa.nuevos.length} producto(s) nuevos (filas sin ID)</h3>
                  <ul className="divide-y divide-gray-100 rounded-lg border border-gray-200">
                    {previa.nuevos.map((n, i) => (
                      <li key={i} className="flex justify-between px-3 py-2">
                        <span>{n.nombre} <span className="text-xs text-gray-400">{n.categoria || 'Otros'}</span></span>
                        <b>{precioTexto(n.precio)}</b>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {previa.noEncontrados.length > 0 && (
                <p className="rounded-lg bg-warning-50 p-3 text-xs text-warning-700">
                  {previa.noEncontrados.length} ID que no son de esta carta y se ignoran: {previa.noEncontrados.slice(0, 12).join(', ')}
                  {previa.noEncontrados.length > 12 ? '…' : ''}
                </p>
              )}

              {previa.ausentes.length > 0 && (
                <label className="flex items-start gap-2 rounded-lg border border-gray-200 p-3 text-xs text-gray-700">
                  <input type="checkbox" checked={ocultar} onChange={(e) => setOcultar(e.target.checked)} className="mt-0.5 h-4 w-4 accent-brand-500" />
                  <span>
                    Ocultar los {previa.ausentes.length} producto(s) visibles que no están en el archivo
                    <span className="block text-gray-400">{previa.ausentes.slice(0, 6).map((a) => a.nombre).join(', ')}{previa.ausentes.length > 6 ? '…' : ''}</span>
                  </span>
                </label>
              )}

              {sinCambios && <p className="text-center text-gray-500">El archivo no tiene diferencias con la carta actual.</p>}
              {msg?.error && <p className="text-xs text-error-700">{msg.error}</p>}
            </div>

            <div className="flex justify-end gap-2 border-t border-gray-100 p-4">
              <button type="button" onClick={cerrar} disabled={trabajando} className="btn-outline">Cancelar</button>
              <button type="button" onClick={aplicar} disabled={trabajando || Boolean(sinCambios)} className="btn-dark">
                {trabajando ? 'Aplicando…' : 'Aplicar cambios'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

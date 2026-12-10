'use client';

import { useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { actualizarFoto, crearProducto, eliminarProducto, eliminarProductos, guardarCambiosCarta, type Cambio } from '../actions';
import { porCategoria, precioTexto } from '@/lib/cartas';
import { subirFotoProducto } from '@/lib/fotos';
import { miniatura } from '@/lib/imagenes';
import Icon from '@/components/Icon';

export type FilaProducto = {
  id: string; codigo: string; categoria: string | null; nombre: string; descripcion: string | null;
  precio: number; activo: boolean; orden: number; imagen: string | null; destacado: boolean; maridaje: string | null;
};
type Props = { cartaId: string; slug: string; productos: FilaProducto[]; puedeEditar: boolean; impresos: string[] };
type Edicion = { precio?: string; nombre?: string; descripcion?: string; activo?: boolean; destacado?: boolean; maridaje?: string };

const aNumero = (v: string) => Number(v.replace(/\./g, '').replace(',', '.'));
const conPuntos = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

export default function EditorCarta({ cartaId, slug, productos, puedeEditar, impresos }: Props) {
  const router = useRouter();
  const enImpresa = useMemo(() => new Set(impresos), [impresos]);
  const [ed, setEd] = useState<Record<string, Edicion>>({});
  const [busca, setBusca] = useState('');
  const [msg, setMsg] = useState<{ ok?: string; error?: string } | null>(null);
  const [guardando, iniciar] = useTransition();
  const [borrando, setBorrando] = useState<string | null>(null);
  const [subiendo, setSubiendo] = useState<string | null>(null);

  // Selección con check
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [selPct, setSelPct] = useState('');
  const [confirmarBorrado, setConfirmarBorrado] = useState(false);
  const alternar = (ids: string[], marcar: boolean) =>
    setSel((x) => {
      const n = new Set(x);
      ids.forEach((id) => (marcar ? n.add(id) : n.delete(id)));
      return n;
    });

  // Aumento masivo
  const categorias = useMemo(() => porCategoria(productos).map(([c]) => c), [productos]);
  const [catAumento, setCatAumento] = useState('');
  const [porcentaje, setPorcentaje] = useState('');
  const [redondeo, setRedondeo] = useState('100');

  // Nuevo producto
  const [nuevoAbierto, setNuevoAbierto] = useState(false);
  const [nuevo, setNuevo] = useState({ categoria: '', nombre: '', descripcion: '', precio: '' });
  const [nuevaFoto, setNuevaFoto] = useState<File | null>(null);

  const filtrados = useMemo(() => {
    const t = busca.trim().toLowerCase();
    if (!t) return productos;
    return productos.filter((p) => p.nombre.toLowerCase().includes(t) || p.codigo.toLowerCase().includes(t) || (p.categoria ?? '').toLowerCase().includes(t));
  }, [busca, productos]);
  const grupos = useMemo(() => porCategoria(filtrados), [filtrados]);

  const cambios: Cambio[] = useMemo(() => {
    const out: Cambio[] = [];
    for (const p of productos) {
      const e = ed[p.id];
      if (!e) continue;
      const c: Cambio = { id: p.id };
      if (e.precio !== undefined) {
        const n = aNumero(e.precio);
        if (Number.isFinite(n) && n !== p.precio) c.precio = n;
      }
      if (e.nombre !== undefined && e.nombre.trim() !== p.nombre) c.nombre = e.nombre;
      if (e.descripcion !== undefined && (e.descripcion.trim() || null) !== (p.descripcion ?? null)) c.descripcion = e.descripcion;
      if (e.activo !== undefined && e.activo !== p.activo) c.activo = e.activo;
      if (e.destacado !== undefined && e.destacado !== p.destacado) c.destacado = e.destacado;
      if (e.maridaje !== undefined && (e.maridaje.trim() || null) !== (p.maridaje ?? null)) c.maridaje = e.maridaje;
      if (Object.keys(c).length > 1) out.push(c);
    }
    return out;
  }, [ed, productos]);

  const editar = (id: string, campo: keyof Edicion, valor: string | boolean) => setEd((x) => ({ ...x, [id]: { ...x[id], [campo]: valor } }));

  function aplicarAumento(soloIds?: Set<string>, pctTexto = porcentaje) {
    const pct = Number(pctTexto.replace(',', '.'));
    const r = Number(redondeo) || 1;
    if (!Number.isFinite(pct) || pct === 0) return;
    const nuevos = { ...ed };
    for (const p of productos) {
      if (soloIds ? !soloIds.has(p.id) : catAumento && (p.categoria ?? 'Sin categoría') !== catAumento) continue;
      const base = nuevos[p.id]?.precio !== undefined ? aNumero(nuevos[p.id].precio!) : p.precio;
      nuevos[p.id] = { ...nuevos[p.id], precio: conPuntos(Math.round((base * (1 + pct / 100)) / r) * r) };
    }
    setEd(nuevos);
    setMsg(null);
  }

  function guardar() {
    setMsg(null);
    iniciar(async () => {
      const r = await guardarCambiosCarta(cartaId, slug, cambios);
      setMsg(r);
      if (r.ok) {
        setEd({});
        router.refresh();
      }
    });
  }

  function agregar() {
    setMsg(null);
    iniciar(async () => {
      try {
        const imagen = nuevaFoto ? await subirFotoProducto(nuevaFoto, slug) : null;
        const r = await crearProducto(cartaId, slug, { ...nuevo, precio: aNumero(nuevo.precio), imagen });
        setMsg(r);
        if (r.ok) {
          setNuevo({ categoria: nuevo.categoria, nombre: '', descripcion: '', precio: '' });
          setNuevaFoto(null);
          router.refresh();
        }
      } catch (e) {
        setMsg({ error: 'No se pudo subir la foto: ' + (e as Error).message });
      }
    });
  }

  /** Marca destacado / visible en toda la selección (queda como cambio sin guardar). */
  function aSeleccion(campo: 'destacado' | 'activo', valor: boolean) {
    setEd((x) => {
      const n = { ...x };
      sel.forEach((id) => (n[id] = { ...n[id], [campo]: valor }));
      return n;
    });
    setMsg(null);
  }

  function borrarSeleccion() {
    setMsg(null);
    iniciar(async () => {
      const r = await eliminarProductos([...sel], slug);
      setMsg(r);
      setConfirmarBorrado(false);
      if (r.ok) {
        setEd((x) => Object.fromEntries(Object.entries(x).filter(([id]) => !sel.has(id))));
        setSel(new Set());
        router.refresh();
      }
    });
  }

  function borrar(id: string) {
    setMsg(null);
    iniciar(async () => {
      const r = await eliminarProducto(id, slug);
      setMsg(r);
      setBorrando(null);
      if (r.ok) router.refresh();
    });
  }

  async function cambiarFoto(id: string, archivo: File | undefined) {
    if (!archivo) return;
    setSubiendo(id);
    setMsg(null);
    try {
      const url = await subirFotoProducto(archivo, slug);
      const r = await actualizarFoto(id, slug, url);
      setMsg(r);
      router.refresh();
    } catch (e) {
      setMsg({ error: 'No se pudo subir la foto: ' + (e as Error).message });
    } finally {
      setSubiendo(null);
    }
  }

  return (
    <div className="space-y-4">
      {/* Herramientas */}
      <div className="card flex flex-col gap-3 lg:flex-row lg:items-end">
        <div className="flex-1">
          <label htmlFor="busca" className="label">Buscar</label>
          <input id="busca" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Producto, categoría o ID" className="input" />
        </div>
        {puedeEditar && (
          <>
            <div className="flex flex-wrap items-end gap-2 border-t border-gray-100 pt-3 lg:border-l lg:border-t-0 lg:pl-3 lg:pt-0">
              <div>
                <label htmlFor="aum-cat" className="label">Aumentar precios de</label>
                <select id="aum-cat" value={catAumento} onChange={(e) => setCatAumento(e.target.value)} className="input w-48">
                  <option value="">Toda la carta</option>
                  {categorias.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="aum-pct" className="label">%</label>
                <input id="aum-pct" value={porcentaje} onChange={(e) => setPorcentaje(e.target.value)} inputMode="decimal" placeholder="10" className="input w-16" />
              </div>
              <div>
                <label htmlFor="aum-red" className="label">Redondear</label>
                <select id="aum-red" value={redondeo} onChange={(e) => setRedondeo(e.target.value)} className="input w-24">
                  <option value="1">$ 1</option>
                  <option value="10">$ 10</option>
                  <option value="100">$ 100</option>
                  <option value="500">$ 500</option>
                  <option value="1000">$ 1.000</option>
                </select>
              </div>
              <button type="button" onClick={() => aplicarAumento()} className="btn-outline">Aplicar</button>
            </div>
            <button type="button" onClick={() => setNuevoAbierto((v) => !v)} className="btn-dark">
              <Icon name="plus" size={16} /> Agregar producto
            </button>
          </>
        )}
      </div>

      {/* Alta de producto */}
      {puedeEditar && nuevoAbierto && (
        <div className="card grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[180px_1fr_1fr_130px_auto] lg:items-end">
          <div>
            <label htmlFor="n-cat" className="label">Categoría</label>
            <input id="n-cat" list="categorias" value={nuevo.categoria} onChange={(e) => setNuevo({ ...nuevo, categoria: e.target.value })} placeholder="Elegí o escribí" className="input" />
            <datalist id="categorias">
              {categorias.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>
          <div>
            <label htmlFor="n-nom" className="label">Producto</label>
            <input id="n-nom" value={nuevo.nombre} onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })} className="input" />
          </div>
          <div>
            <label htmlFor="n-desc" className="label">Descripción <span className="font-normal text-gray-400">· opcional</span></label>
            <input id="n-desc" value={nuevo.descripcion} onChange={(e) => setNuevo({ ...nuevo, descripcion: e.target.value })} className="input" />
          </div>
          <div>
            <label htmlFor="n-pre" className="label">Precio</label>
            <input id="n-pre" value={nuevo.precio} onChange={(e) => setNuevo({ ...nuevo, precio: e.target.value.replace(/[^\d.,]/g, '') })} inputMode="decimal" className="input text-right" />
          </div>
          <div className="flex items-end gap-2">
            <label className="btn-outline cursor-pointer" title="Foto (opcional)">
              <Icon name="upload" size={16} /> {nuevaFoto ? 'Foto ✓' : 'Foto'}
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => setNuevaFoto(e.target.files?.[0] ?? null)} />
            </label>
            <button type="button" onClick={agregar} disabled={guardando || !nuevo.nombre.trim() || !nuevo.precio} className="btn-dark">
              {guardando ? 'Guardando…' : 'Agregar'}
            </button>
          </div>
        </div>
      )}

      {grupos.length > 1 && (
        <nav className="flex gap-1.5 overflow-x-auto pb-1" aria-label="Categorías">
          {grupos.map(([c, ps]) => (
            <a key={c} href={`#cat-${encodeURIComponent(c)}`} className="shrink-0 rounded-full border border-gray-200 bg-white px-3 py-1 text-xs text-gray-700 hover:border-gray-300">
              {c} <span className="text-gray-400">{ps.length}</span>
            </a>
          ))}
        </nav>
      )}

      {grupos.length === 0 && <p className="card text-sm text-gray-500">No hay productos que coincidan.</p>}

      {/* Tabla por categoría */}
      {grupos.map(([cat, ps]) => (
        <section key={cat} id={`cat-${encodeURIComponent(cat)}`} className="card scroll-mt-20 overflow-hidden p-0">
          <h2 className="border-b border-gray-100 bg-gray-50 px-4 py-2.5 text-sm font-semibold text-gray-900">
            {cat} <span className="font-normal text-gray-400">· {ps.length}</span>
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="text-[11px] uppercase tracking-wide text-gray-400">
                <tr>
                  {puedeEditar && (
                    <th className="w-10 py-2 pl-4">
                      <input
                        type="checkbox"
                        checked={ps.every((p) => sel.has(p.id))}
                        ref={(el) => { if (el) el.indeterminate = !ps.every((p) => sel.has(p.id)) && ps.some((p) => sel.has(p.id)); }}
                        onChange={(ev) => alternar(ps.map((p) => p.id), ev.target.checked)}
                        aria-label={`Seleccionar todo ${cat}`}
                        className="h-4 w-4 accent-brand-500"
                      />
                    </th>
                  )}
                  <th className="w-14 px-4 py-2 font-medium">Foto</th>
                  <th className="w-24 py-2 font-medium">ID</th>
                  <th className="py-2 font-medium">Producto</th>
                  <th className="w-36 py-2 text-right font-medium">Precio</th>
                  {puedeEditar && <th className="w-20 py-2 text-center font-medium" title="Destacado en la carta online: foto grande arriba de su categoría">Destacado</th>}
                  {puedeEditar && <th className="w-20 py-2 text-center font-medium">Visible</th>}
                  {puedeEditar && <th className="w-24 py-2 pr-4" />}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {ps.map((p) => {
                  const e = ed[p.id] ?? {};
                  const activo = e.activo ?? p.activo;
                  const precioEditado = e.precio !== undefined && aNumero(e.precio) !== p.precio;
                  const destacado = e.destacado ?? p.destacado;
                  return (
                    <tr key={p.id} className={sel.has(p.id) ? 'bg-brand-50/60' : activo ? '' : 'bg-gray-50 text-gray-400'}>
                      {puedeEditar && (
                        <td className="py-2 pl-4">
                          <input type="checkbox" checked={sel.has(p.id)} onChange={(ev) => alternar([p.id], ev.target.checked)} aria-label={`Seleccionar ${p.nombre}`} className="h-4 w-4 accent-brand-500" />
                        </td>
                      )}
                      <td className="px-4 py-2">
                        <label className={`relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-lg bg-gray-100 ${puedeEditar ? 'cursor-pointer hover:ring-2 hover:ring-brand-300' : ''}`} title={puedeEditar ? 'Cambiar foto' : undefined}>
                          {p.imagen ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={miniatura(p.imagen)!} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                          ) : (
                            <Icon name="upload" size={14} className="text-gray-300" />
                          )}
                          {subiendo === p.id && <span className="absolute inset-0 flex items-center justify-center bg-white/70 text-[10px]">…</span>}
                          {puedeEditar && <input type="file" accept="image/*" className="sr-only" onChange={(ev) => cambiarFoto(p.id, ev.target.files?.[0])} />}
                        </label>
                      </td>
                      <td className="py-2 align-middle">
                        <span className="font-mono text-[11px] text-gray-400">{p.codigo}</span>
                        {enImpresa.has(p.id) && (
                          <span className="mt-0.5 block w-fit rounded bg-violet-50 px-1.5 text-[10px] font-medium text-violet-500" title="Este precio aparece en la carta impresa">
                            Impresa
                          </span>
                        )}
                      </td>
                      <td className="py-2 pr-3">
                        {puedeEditar ? (
                          <>
                            <input
                              value={e.nombre ?? p.nombre}
                              onChange={(ev) => editar(p.id, 'nombre', ev.target.value)}
                              aria-label="Nombre"
                              className="w-full rounded-md border border-transparent bg-transparent px-1.5 py-0.5 text-sm text-gray-900 hover:border-gray-200 focus:border-brand-500 focus:bg-white focus:outline-none"
                            />
                            <input
                              value={e.descripcion ?? p.descripcion ?? ''}
                              onChange={(ev) => editar(p.id, 'descripcion', ev.target.value)}
                              placeholder="Agregar descripción"
                              aria-label="Descripción"
                              className="w-full rounded-md border border-transparent bg-transparent px-1.5 py-0.5 text-xs text-gray-500 placeholder:text-gray-300 hover:border-gray-200 focus:border-brand-500 focus:bg-white focus:outline-none"
                            />
                            {destacado && (
                              <input
                                value={e.maridaje ?? p.maridaje ?? ''}
                                onChange={(ev) => editar(p.id, 'maridaje', ev.target.value)}
                                placeholder="Va bien con… (ej. Malbec por copa)"
                                aria-label="Maridaje sugerido"
                                className="mt-0.5 w-full rounded-md border border-violet-100 bg-violet-50/50 px-1.5 py-0.5 text-xs text-gray-700 placeholder:text-violet-300 focus:border-brand-500 focus:bg-white focus:outline-none"
                              />
                            )}
                          </>
                        ) : (
                          <>
                            <span className="block text-gray-900">{p.nombre}</span>
                            {p.descripcion && <span className="block text-xs text-gray-500">{p.descripcion}</span>}
                          </>
                        )}
                      </td>
                      <td className="py-2 text-right">
                        {puedeEditar ? (
                          <span className="relative inline-block w-32">
                            <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-gray-400">$</span>
                            <input
                              value={e.precio ?? conPuntos(p.precio)}
                              onChange={(ev) => editar(p.id, 'precio', ev.target.value.replace(/[^\d.,]/g, ''))}
                              inputMode="decimal"
                              aria-label={`Precio de ${p.nombre}`}
                              className={`input pl-6 text-right font-medium ${precioEditado ? 'border-warning-500 bg-warning-50' : ''}`}
                            />
                          </span>
                        ) : (
                          <span className="font-medium text-gray-900">{precioTexto(p.precio)}</span>
                        )}
                      </td>
                      {puedeEditar && (
                        <td className="py-2 text-center">
                          <button
                            type="button"
                            onClick={() => editar(p.id, 'destacado', !destacado)}
                            aria-pressed={destacado}
                            title={p.imagen ? 'Mostrar con foto grande en la carta online' : 'Necesita foto para verse grande'}
                            className={`text-lg leading-none ${destacado ? 'text-warning-500' : 'text-gray-300 hover:text-gray-400'}`}
                          >
                            ★
                          </button>
                        </td>
                      )}
                      {puedeEditar && (
                        <td className="py-2 text-center">
                          <input type="checkbox" checked={activo} onChange={(ev) => editar(p.id, 'activo', ev.target.checked)} aria-label="Visible en la carta" className="h-4 w-4 accent-brand-500" />
                        </td>
                      )}
                      {puedeEditar && (
                        <td className="py-2 pr-4 text-right">
                          {borrando === p.id ? (
                            <span className="flex justify-end gap-2 text-xs">
                              <button type="button" onClick={() => borrar(p.id)} className="font-medium text-error-700 hover:underline">Eliminar</button>
                              <button type="button" onClick={() => setBorrando(null)} className="text-gray-500 hover:underline">No</button>
                            </span>
                          ) : (
                            <button type="button" onClick={() => setBorrando(p.id)} className="text-xs text-gray-400 hover:text-error-700" title={enImpresa.has(p.id) ? 'Está en la carta impresa: se imprimirá su precio original' : 'Eliminar'}>
                              Eliminar
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ))}

      {puedeEditar && sel.size > 0 && (
        <div className={`sticky z-10 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-brand-200 bg-white px-4 py-3 shadow-lg ${cambios.length > 0 || msg ? 'bottom-20' : 'bottom-3'}`}>
          <span className="text-sm text-gray-900">
            <b>{sel.size}</b> seleccionado{sel.size === 1 ? '' : 's'}
            {sel.size < filtrados.length && (
              <button type="button" onClick={() => alternar(filtrados.map((p) => p.id), true)} className="ml-2 text-xs text-brand-500 hover:underline">
                Seleccionar los {filtrados.length}
              </button>
            )}
          </span>
          <span className="flex items-center gap-1.5 border-l border-gray-200 pl-3">
            <input value={selPct} onChange={(e) => setSelPct(e.target.value)} inputMode="decimal" placeholder="%" aria-label="Porcentaje de aumento" className="input w-16" />
            <button type="button" onClick={() => aplicarAumento(sel, selPct)} disabled={!selPct} className="btn-outline" title={`Redondea a $ ${redondeo}, como el aumento general`}>
              Subir precio
            </button>
          </span>
          <span className="flex flex-wrap items-center gap-1.5 border-l border-gray-200 pl-3">
            <button type="button" onClick={() => aSeleccion('destacado', true)} className="btn-outline"><span className="text-warning-500">★</span> Destacar</button>
            <button type="button" onClick={() => aSeleccion('destacado', false)} className="btn-outline">Quitar ★</button>
            <button type="button" onClick={() => aSeleccion('activo', false)} className="btn-outline">Ocultar</button>
            <button type="button" onClick={() => aSeleccion('activo', true)} className="btn-outline">Mostrar</button>
          </span>
          <span className="flex items-center gap-1.5 border-l border-gray-200 pl-3">
            {confirmarBorrado ? (
              <>
                <span className="text-xs text-error-700">¿Eliminar {sel.size}?</span>
                <button type="button" onClick={borrarSeleccion} disabled={guardando} className="btn-dark bg-error-500 hover:bg-error-700">{guardando ? 'Eliminando…' : 'Sí, eliminar'}</button>
                <button type="button" onClick={() => setConfirmarBorrado(false)} className="btn-outline">No</button>
              </>
            ) : (
              <button type="button" onClick={() => setConfirmarBorrado(true)} className="btn-outline text-error-700 hover:bg-error-50">Eliminar</button>
            )}
          </span>
          <button type="button" onClick={() => { setSel(new Set()); setConfirmarBorrado(false); }} className="ml-auto text-xs text-gray-500 hover:underline">
            Quitar selección
          </button>
        </div>
      )}

      {(cambios.length > 0 || msg) && (
        <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-lg">
          <span className="text-sm">
            {msg?.error ? (
              <span className="text-error-700">{msg.error}</span>
            ) : msg?.ok && cambios.length === 0 ? (
              <span className="font-medium text-success-700">✓ {msg.ok}</span>
            ) : (
              <span className="text-gray-700"><b>{cambios.length}</b> cambio{cambios.length === 1 ? '' : 's'} sin guardar</span>
            )}
          </span>
          {cambios.length > 0 && (
            <span className="flex gap-2">
              <button type="button" onClick={() => { setEd({}); setMsg(null); }} disabled={guardando} className="btn-outline">Descartar</button>
              <button type="button" onClick={guardar} disabled={guardando} className="btn-dark">{guardando ? 'Guardando…' : 'Guardar cambios'}</button>
            </span>
          )}
          {cambios.length === 0 && msg && (
            <button type="button" onClick={() => setMsg(null)} className="text-xs text-gray-500 hover:underline">Cerrar</button>
          )}
        </div>
      )}
    </div>
  );
}

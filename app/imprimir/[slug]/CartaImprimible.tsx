'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { porCategoria, precioTexto } from '@/lib/cartas';
import type { Marca } from '@/lib/marcas';

type P = { id: string; codigo: string; categoria: string | null; nombre: string; descripcion: string | null; precio: number };
type Props = { nombre: string; slug: string; actualizada: string | null; marca: Marca | null; productos: P[] };

const FONDO = '#101828';

export default function CartaImprimible({ nombre, slug, actualizada, marca, productos }: Props) {
  const grupos = useMemo(() => porCategoria(productos), [productos]);
  const [elegidas, setElegidas] = useState<Set<string>>(() => new Set(grupos.map(([c]) => c)));
  const [columnas, setColumnas] = useState(2);
  const [descripciones, setDescripciones] = useState(true);
  const [tamano, setTamano] = useState(10);

  const visibles = grupos.filter(([c]) => elegidas.has(c));
  const fondo = marca?.fondo ?? FONDO;
  const fecha = actualizada
    ? new Date(actualizada).toLocaleDateString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires' })
    : new Date().toLocaleDateString('es-AR');

  function alternar(c: string) {
    const s = new Set(elegidas);
    if (s.has(c)) s.delete(c);
    else s.add(c);
    setElegidas(s);
  }

  return (
    <div className="min-h-screen bg-gray-100 print:bg-white">
      <style>{`
        @page { size: A4; margin: 12mm 12mm 14mm; }
        @media print {
          .no-print { display: none !important; }
          .hoja { box-shadow: none !important; margin: 0 !important; width: auto !important; padding: 0 !important; }
          html, body { background: #fff !important; }
        }
        .hoja * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        .item { break-inside: avoid; }
        .cat-titulo { break-after: avoid; }
      `}</style>

      {/* Barra de herramientas (no se imprime) */}
      <div className="no-print sticky top-0 z-10 border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-[210mm] flex-wrap items-center gap-3 px-4 py-3">
          <Link href={`/cartas/${slug}`} className="btn-outline">← Volver</Link>
          <span className="text-sm font-semibold text-gray-900">{nombre}</span>
          <span className="ml-auto flex flex-wrap items-center gap-3 text-sm text-gray-700">
            <label className="flex items-center gap-1.5">
              Columnas
              <select value={columnas} onChange={(e) => setColumnas(Number(e.target.value))} className="input h-8 w-16 py-0">
                <option value={1}>1</option>
                <option value={2}>2</option>
                <option value={3}>3</option>
              </select>
            </label>
            <label className="flex items-center gap-1.5">
              Letra
              <select value={tamano} onChange={(e) => setTamano(Number(e.target.value))} className="input h-8 w-20 py-0">
                <option value={9}>Chica</option>
                <option value={10}>Normal</option>
                <option value={11.5}>Grande</option>
              </select>
            </label>
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={descripciones} onChange={(e) => setDescripciones(e.target.checked)} className="h-4 w-4 accent-brand-500" />
              Descripciones
            </label>
            <button type="button" onClick={() => window.print()} className="btn-dark">Imprimir / Guardar PDF</button>
          </span>
        </div>
        <details className="mx-auto max-w-[210mm] px-4 pb-3">
          <summary className="cursor-pointer text-xs font-medium text-gray-600">
            Categorías a imprimir ({elegidas.size} de {grupos.length})
          </summary>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <button type="button" onClick={() => setElegidas(new Set(grupos.map(([c]) => c)))} className="rounded-full border border-gray-300 px-2.5 py-0.5 text-xs">Todas</button>
            <button type="button" onClick={() => setElegidas(new Set())} className="rounded-full border border-gray-300 px-2.5 py-0.5 text-xs">Ninguna</button>
            <button
              type="button"
              onClick={() => setElegidas(new Set(grupos.map(([c]) => c).filter((c) => !/vino|espumos|copa de vino/i.test(c))))}
              className="rounded-full border border-gray-300 px-2.5 py-0.5 text-xs"
            >
              Sin vinos
            </button>
            {grupos.map(([c, ps]) => (
              <label key={c} className={`flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs ${elegidas.has(c) ? 'border-gray-900 bg-gray-900 text-white' : 'border-gray-300 text-gray-600'}`}>
                <input type="checkbox" checked={elegidas.has(c)} onChange={() => alternar(c)} className="sr-only" />
                {c} <span className="opacity-60">{ps.length}</span>
              </label>
            ))}
          </div>
        </details>
      </div>

      {/* Hoja A4 */}
      <div className="hoja mx-auto my-6 w-[210mm] bg-white p-[12mm] shadow-lg" style={{ fontSize: `${tamano}pt` }}>
        <header className="mb-[6mm] flex items-center justify-between rounded-[3mm] px-[7mm] py-[5mm] text-white" style={{ backgroundColor: fondo }}>
          {marca ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={marca.logo} alt={marca.nombre} style={{ maxHeight: '18mm', maxWidth: '70mm', objectFit: 'contain' }} />
          ) : (
            <span style={{ fontSize: '20pt', fontWeight: 600 }}>{nombre}</span>
          )}
          <span className="text-right" style={{ fontSize: '8pt', opacity: 0.8, letterSpacing: '0.15em', textTransform: 'uppercase' }}>
            Carta
          </span>
        </header>

        <main style={{ columnCount: columnas, columnGap: '9mm' }}>
          {visibles.map(([cat, ps]) => (
            <section key={cat} className="mb-[5mm]">
              <h2 className="cat-titulo mb-[2mm] border-b pb-[1mm] font-semibold uppercase" style={{ fontSize: '1.05em', letterSpacing: '0.08em', borderColor: fondo, color: fondo }}>
                {cat}
              </h2>
              {ps.map((p) => (
                <div key={p.id} className="item mb-[1.6mm]" data-id={p.codigo}>
                  <div className="flex items-baseline gap-[2mm]">
                    <span className="font-medium text-gray-900">{p.nombre}</span>
                    <span className="flex-1 border-b border-dotted border-gray-400" style={{ transform: 'translateY(-0.25em)' }} />
                    <span className="whitespace-nowrap font-semibold text-gray-900">{precioTexto(p.precio)}</span>
                  </div>
                  {descripciones && p.descripcion && (
                    <p className="text-gray-500" style={{ fontSize: '0.85em', lineHeight: 1.3 }}>{p.descripcion}</p>
                  )}
                </div>
              ))}
            </section>
          ))}
          {visibles.length === 0 && <p className="text-gray-400">Elegí al menos una categoría.</p>}
        </main>

        <footer className="mt-[4mm] border-t border-gray-200 pt-[2mm] text-center text-gray-400" style={{ fontSize: '7pt' }}>
          Precios en pesos argentinos · Actualizada el {fecha}
        </footer>
      </div>
    </div>
  );
}

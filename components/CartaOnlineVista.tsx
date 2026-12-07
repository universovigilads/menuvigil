'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { Marca } from '@/lib/marcas';

export type ProductoOnline = {
  codigo: string; categoria: string | null; nombre: string; descripcion: string | null;
  precio: number; imagen: string | null; destacado?: boolean; maridaje?: string | null;
};
export type PieOnline = { wifi_red?: string | null; wifi_clave?: string | null; url_resena?: string | null; instagram?: string | null };
type Props = { nombre: string; marca: Marca | null; productos: ProductoOnline[]; pie: PieOnline; actualizada?: string | null; aviso?: string };

const FONDO = '#101828';
/** 24500 → "24.500" (sin $, como pide el diseño) */
const precio = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
/** "BASTONES DE QUESO" → "Bastones de queso" (solo si el nombre vino todo en mayúsculas) */
const lindo = (t: string) => {
  if (!/[A-ZÁÉÍÓÚÑ]/.test(t) || t !== t.toUpperCase()) return t;
  const m = t.toLowerCase();
  return m.charAt(0).toUpperCase() + m.slice(1);
};
const ancla = (c: string) => 'cat-' + c.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');

/**
 * Carta online (la del QR), pensada para el celular:
 * 1 encabezado mínimo · 2 categorías fijas arriba · 3 destacados con foto grande
 * · 4 el resto en filas compactas · 5 pie con Wi-Fi, reseña e Instagram.
 */
export default function CartaOnlineVista({ nombre, marca, productos, pie, actualizada, aviso }: Props) {
  const fondo = marca?.fondo ?? FONDO;
  const grupos = useMemo(() => {
    const m = new Map<string, ProductoOnline[]>();
    for (const p of productos) {
      const c = p.categoria ?? 'Otros';
      if (!m.has(c)) m.set(c, []);
      m.get(c)!.push(p);
    }
    return [...m.entries()];
  }, [productos]);
  const [activa, setActiva] = useState(grupos[0]?.[0] ?? '');
  const barra = useRef<HTMLElement>(null);

  // Marca la categoría que se está viendo y la mantiene visible en la barra
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entradas) => {
        const visible = entradas.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActiva(visible.target.getAttribute('data-cat') ?? '');
      },
      { rootMargin: '-110px 0px -65% 0px' },
    );
    document.querySelectorAll('[data-cat]').forEach((s) => obs.observe(s));
    return () => obs.disconnect();
  }, [grupos]);
  useEffect(() => {
    barra.current?.querySelector(`[data-tab="${CSS.escape(activa)}"]`)?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [activa]);

  const fecha = actualizada ? new Date(actualizada).toLocaleDateString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires' }) : null;
  const insta = pie.instagram?.replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/\/$/, '');

  return (
    <div className="mx-auto min-h-dvh max-w-xl bg-white text-gray-900">
      {/* 1 · Encabezado mínimo */}
      <header className="flex h-16 items-center justify-center px-4" style={{ backgroundColor: fondo }}>
        {marca ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={marca.logo} alt={marca.nombre} className="max-h-10 max-w-[180px] object-contain" />
        ) : (
          <span className="text-lg font-semibold text-white">{nombre}</span>
        )}
      </header>

      {aviso && <p className="bg-warning-50 px-4 py-2 text-center text-xs text-warning-700">{aviso}</p>}

      {/* 2 · Categorías fijas arriba */}
      {grupos.length > 1 && (
        <nav ref={barra} className="sticky top-0 z-10 flex gap-1 overflow-x-auto border-b border-gray-100 bg-white/95 px-3 py-2.5 backdrop-blur [scrollbar-width:none]" aria-label="Categorías">
          {grupos.map(([c]) => (
            <a
              key={c}
              data-tab={c}
              href={`#${ancla(c)}`}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-[15px] transition ${activa === c ? 'font-semibold text-white' : 'text-gray-600'}`}
              style={activa === c ? { backgroundColor: fondo } : undefined}
            >
              {lindo(c)}
            </a>
          ))}
        </nav>
      )}

      <main className="px-4 pb-4">
        {grupos.length === 0 && <p className="py-20 text-center text-gray-500">La carta se está actualizando. Volvé a intentar en unos minutos.</p>}

        {grupos.map(([cat, ps]) => {
          // 3 · Hasta 2 destacados con foto por categoría
          const destacados = ps.filter((p) => p.destacado && p.imagen).slice(0, 2);
          const resto = ps.filter((p) => !destacados.includes(p));
          return (
            <section key={cat} id={ancla(cat)} data-cat={cat} className="scroll-mt-16 pt-6">
              <h2 className="mb-3 text-xl font-semibold">{lindo(cat)}</h2>

              {destacados.map((p) => (
                <article key={p.codigo} className="mb-3 overflow-hidden rounded-2xl border border-gray-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.imagen!} alt={lindo(p.nombre)} loading="lazy" className="aspect-[16/10] w-full object-cover" />
                  <div className="p-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-[17px] font-semibold leading-snug">{lindo(p.nombre)}</h3>
                      <p className="shrink-0 text-[17px] font-medium">{precio(p.precio)}</p>
                    </div>
                    {p.descripcion && <p className="mt-0.5 line-clamp-2 text-[15px] text-gray-500">{p.descripcion}</p>}
                    {p.maridaje && <p className="mt-1.5 text-sm text-gray-700">Va bien con: {p.maridaje}</p>}
                  </div>
                </article>
              ))}

              {/* 4 · El resto en filas compactas: texto a la izquierda, foto chica a la derecha */}
              {resto.map((p) => (
                <article key={p.codigo} className="mb-2.5 flex items-center gap-3 rounded-2xl border border-gray-200 p-3.5">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-[16px] font-semibold leading-snug">{lindo(p.nombre)}</h3>
                    {p.descripcion && <p className="mt-0.5 line-clamp-2 text-sm text-gray-500">{p.descripcion}</p>}
                    <p className="mt-1 text-[15px] text-gray-700">{precio(p.precio)}</p>
                  </div>
                  {p.imagen && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.imagen} alt="" loading="lazy" className="h-[72px] w-[72px] shrink-0 rounded-xl object-cover" />
                  )}
                </article>
              ))}
            </section>
          );
        })}
      </main>

      {/* 5 · Pie: lo institucional */}
      <footer className="border-t border-gray-100 px-4 pb-10 pt-5 text-center text-sm text-gray-500">
        <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
          {pie.wifi_red && (
            <span>
              Wi-Fi: <b className="font-medium text-gray-700">{pie.wifi_red}</b>
              {pie.wifi_clave && <> · Clave: <b className="font-medium text-gray-700">{pie.wifi_clave}</b></>}
            </span>
          )}
          {pie.url_resena && (
            <>
              {pie.wifi_red && <span aria-hidden="true">·</span>}
              <a href={pie.url_resena} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Dejanos tu reseña</a>
            </>
          )}
          {insta && (
            <>
              {(pie.wifi_red || pie.url_resena) && <span aria-hidden="true">·</span>}
              <a href={`https://instagram.com/${insta}`} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">@{insta}</a>
            </>
          )}
        </p>
        <p className="mt-2">¿Preferís la carta impresa? Pedísela a tu mozo.</p>
        {fecha && <p className="mt-3 text-xs text-gray-400">Precios en pesos argentinos · Actualizada el {fecha}</p>}
      </footer>
    </div>
  );
}

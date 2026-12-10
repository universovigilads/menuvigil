'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { TEMA_NEUTRO, type Fuente, type Marca } from '@/lib/marcas';
import { miniatura } from '@/lib/imagenes';

export type ProductoOnline = {
  codigo: string; categoria: string | null; nombre: string; descripcion: string | null;
  precio: number; imagen: string | null; destacado?: boolean; maridaje?: string | null;
};
export type PieOnline = { wifi_red?: string | null; wifi_clave?: string | null; url_resena?: string | null; instagram?: string | null };
type Props = { nombre: string; marca: Marca | null; productos: ProductoOnline[]; pie: PieOnline; actualizada?: string | null; aviso?: string; claseSerif?: string };

/** Mezcla un color con transparencia (para bordes y textos suaves). */
const suave = (color: string, pct: number) => `color-mix(in srgb, ${color} ${pct}%, transparent)`;

const FAMILIA: Record<Fuente, string | undefined> = {
  serif: 'var(--fc-serif), Georgia, serif',
  condensada: 'var(--fc-cond), "Arial Narrow", sans-serif',
  impacto: 'var(--fc-impacto), Impact, sans-serif',
  redonda: 'var(--fc-redonda), sans-serif',
  marcador: 'var(--fc-marcador), cursive',
  base: undefined,
};
const fuente = (f: Fuente) => (FAMILIA[f] ? { fontFamily: FAMILIA[f] } : {});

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
export default function CartaOnlineVista({ nombre, marca, productos, pie, actualizada, aviso, claseSerif = '' }: Props) {
  const t = marca?.carta ?? TEMA_NEUTRO;
  const tenue = suave(t.tinta, 62);
  // Lo que va directo sobre el fondo (pie, títulos) usa blanco si el fondo es oscuro
  const sobreFondo = t.oscuro ? '#FFFFFF' : t.tinta;
  const colorCat = (i: number) => (t.colorCategoria?.length ? t.colorCategoria[i % t.colorCategoria.length] : t.precio);
  const nombreProd = (n: string) => (t.mayus ? n.toUpperCase() : lindo(n));
  const estiloNombre = { ...fuente(t.fNombre), ...(t.fNombre === 'condensada' || t.fNombre === 'impacto' ? { letterSpacing: '0.01em' } : {}) };
  const Precio = ({ n, grande }: { n: number; grande?: boolean }) =>
    t.precioPastilla ? (
      <span className={`inline-block rounded-md px-2 py-0.5 text-white ${grande ? 'text-[19px]' : 'text-[15px]'}`} style={{ ...fuente(t.fPrecio), backgroundColor: t.precio, letterSpacing: '0.02em' }}>
        ${precio(n)}
      </span>
    ) : (
      <span className={grande ? 'text-[20px] font-medium' : 'text-[17px]'} style={{ ...fuente(t.fPrecio), color: t.precio }}>{precio(n)}</span>
    );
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
    <div className={`min-h-dvh ${claseSerif}`} style={{ backgroundColor: t.papel, backgroundImage: t.textura, color: sobreFondo }}>
      <div className="mx-auto max-w-xl">
        {/* 1 · Encabezado: logo de la marca sobre su papel */}
        <header className="flex items-center justify-between gap-3 px-5 pb-3 pt-6">
          {marca && t.logoOriginal ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={marca.logo} alt={marca.nombre} className="h-14 w-auto max-w-[70vw] object-contain object-left" />
          ) : marca ? (
            <span
              role="img"
              aria-label={marca.nombre}
              className="block h-12"
              style={{
                width: `min(${Math.round((48 * marca.w) / marca.h)}px, 70vw)`,
                backgroundColor: t.oscuro ? '#FFFFFF' : (t.logo ?? t.marca),
                WebkitMaskImage: `url(${marca.logo})`,
                maskImage: `url(${marca.logo})`,
                WebkitMaskRepeat: 'no-repeat',
                maskRepeat: 'no-repeat',
                WebkitMaskSize: 'contain',
                maskSize: 'contain',
                WebkitMaskPosition: 'left center',
                maskPosition: 'left center',
              }}
            />
          ) : (
            <span className="text-2xl font-semibold" style={fuente(t.fCategoria)}>{nombre}</span>
          )}
        </header>

        {aviso && <p className="mx-5 mb-2 rounded-lg bg-warning-50 px-3 py-2 text-center text-xs text-warning-700">{aviso}</p>}

        {/* 2 · Categorías: barra con borde de la marca, fija arriba al bajar */}
        {grupos.length > 1 && (
          <div className="sticky top-0 z-10 px-4 pb-2 pt-2" style={{ backgroundColor: t.papel }}>
            <nav
              ref={barra}
              aria-label="Categorías"
              className="flex gap-1 overflow-x-auto rounded-2xl border p-1 [scrollbar-width:none]"
              style={{ borderColor: t.oscuro ? suave('#FFFFFF', 40) : suave(t.marca, 45) }}
            >
              {grupos.map(([c]) => (
                <a
                  key={c}
                  data-tab={c}
                  href={`#${ancla(c)}`}
                  className="shrink-0 rounded-xl px-4 py-2 text-[16px] transition-colors"
                  style={{
                    ...fuente(t.fCategoria === 'marcador' ? t.fNombre : t.fCategoria),
                    ...(activa === c ? { backgroundColor: t.marca, color: t.marcaTexto ?? '#fff' } : { color: suave(sobreFondo, 80) }),
                  }}
                >
                  {t.mayus ? c.toUpperCase() : lindo(c)}
                </a>
              ))}
            </nav>
          </div>
        )}

        <main className="px-4 pb-2">
          {grupos.length === 0 && <p className="py-20 text-center" style={{ color: suave(sobreFondo, 62) }}>La carta se está actualizando. Volvé a intentar en unos minutos.</p>}

          {grupos.map(([cat, ps], i) => {
            // 3 · Hasta 2 destacados con foto grande por categoría
            const destacados = ps.filter((p) => p.destacado && p.imagen).slice(0, 2);
            const resto = ps.filter((p) => !destacados.includes(p));
            const color = colorCat(i);
            return (
              <section key={cat} id={ancla(cat)} data-cat={cat} className="scroll-mt-20 pt-5">
                {t.categoria === 'grande' ? (
                  <h2 className="mb-3 px-1 text-[28px] uppercase leading-none" style={{ ...fuente(t.fCategoria), color }}>{lindo(cat)}</h2>
                ) : t.categoria === 'banda' ? (
                  <h2 className="mb-3 inline-block px-2.5 py-1 text-[13px] uppercase tracking-[0.12em] text-white" style={{ ...fuente(t.fCategoria), backgroundColor: color }}>{lindo(cat)}</h2>
                ) : t.categoria === 'centrada' ? (
                  <h2 className="mb-3 flex items-center gap-3 text-[14px] uppercase tracking-[0.25em]" style={{ ...fuente(t.fCategoria), color }}>
                    <span className="h-px flex-1" style={{ backgroundColor: suave(color, 35) }} />
                    {lindo(cat)}
                    <span className="h-px flex-1" style={{ backgroundColor: suave(color, 35) }} />
                  </h2>
                ) : (
                  <h2 className="mb-3 px-1 text-[13px] font-medium uppercase tracking-[0.18em]" style={{ ...fuente(t.fCategoria), color }}>{lindo(cat)}</h2>
                )}

                {destacados.map((p) => (
                  <article key={p.codigo} className="mb-4 overflow-hidden rounded-2xl border shadow-[0_1px_3px_rgba(0,0,0,0.06)]" style={{ backgroundColor: t.tarjeta, borderColor: suave(t.tinta, 10), color: t.tinta }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.imagen!} alt={lindo(p.nombre)} loading="lazy" decoding="async" className="aspect-[16/9] w-full object-cover" />
                    <div className="flex items-center justify-between gap-4 px-4 py-3.5">
                      <div className="min-w-0">
                        <h3 className="text-[20px] font-semibold leading-tight" style={estiloNombre}>{nombreProd(p.nombre)}</h3>
                        {p.descripcion && <p className="mt-1 line-clamp-2 text-[15px]" style={{ color: tenue }}>{p.descripcion}</p>}
                        {p.maridaje && (
                          <p className="mt-1 text-[15px]" style={{ color: tenue }}>
                            Va bien con: <span style={{ color: t.tinta }}>{p.maridaje}</span>
                          </p>
                        )}
                      </div>
                      <p className="shrink-0"><Precio n={p.precio} grande /></p>
                    </div>
                  </article>
                ))}

                {/* 4 · El resto en tarjetas compactas: texto a la izquierda, foto a la derecha */}
                {resto.map((p) => (
                  <article key={p.codigo} className="mb-3 flex min-h-[88px] items-stretch overflow-hidden rounded-2xl border shadow-[0_1px_2px_rgba(0,0,0,0.04)]" style={{ backgroundColor: t.tarjeta, borderColor: suave(t.tinta, 10), color: t.tinta }}>
                    <div className="flex min-w-0 flex-1 flex-col justify-center px-4 py-3">
                      <h3 className="text-[17px] font-semibold leading-snug" style={estiloNombre}>{nombreProd(p.nombre)}</h3>
                      {p.descripcion && <p className="mt-0.5 line-clamp-2 text-[13.5px]" style={{ color: tenue }}>{p.descripcion}</p>}
                      <p className="mt-1"><Precio n={p.precio} /></p>
                    </div>
                    {p.imagen && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={miniatura(p.imagen)!} alt="" loading="lazy" decoding="async" className="m-1.5 w-[118px] shrink-0 rounded-xl object-cover" />
                    )}
                  </article>
                ))}
              </section>
            );
          })}
        </main>

        {/* 5 · Pie: lo institucional */}
        <footer className="mx-5 mt-4 border-t pb-12 pt-6 text-center text-sm" style={{ borderColor: suave(sobreFondo, 22), color: suave(sobreFondo, 70) }}>
          <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
            {pie.wifi_red && (
              <span>
                Wi-Fi: <b className="font-medium" style={{ color: sobreFondo }}>{pie.wifi_red}</b>
                {pie.wifi_clave && <> · Clave: <b className="font-medium" style={{ color: sobreFondo }}>{pie.wifi_clave}</b></>}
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
          <p className="mt-4 text-[17px]" style={{ ...fuente(t.fCategoria === 'marcador' || t.fCategoria === 'impacto' ? t.fNombre : t.fCategoria), color: t.oscuro ? '#FFFFFF' : colorCat(0) }}>
            ¿Preferís la carta impresa? Pedísela a tu mozo.
          </p>
          {fecha && <p className="mt-3 text-xs" style={{ color: suave(sobreFondo, 45) }}>Precios en pesos argentinos · Actualizada el {fecha}</p>}
        </footer>
      </div>
    </div>
  );
}

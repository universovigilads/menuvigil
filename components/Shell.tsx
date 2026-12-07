'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Icon from '@/components/Icon';
import { cerrarSesion } from '@/app/auth/actions';
import type { NavItem } from '@/lib/roles';
import type { Aviso } from '@/lib/avisos';

type Props = {
  items: NavItem[];
  avisos?: Aviso[];
  usuario: { nombre: string; rolLabel: string; local: string | null };
  children: React.ReactNode;
};

export default function Shell({ items, avisos = [], usuario, children }: Props) {
  const pathname = usePathname();
  // Escritorio: el menú arranca contraído (solo íconos) cada vez que se abre la app.
  const [expandido, setExpandido] = useState(false);
  // Celular: menú como panel que se abre encima.
  const [abiertoMovil, setAbiertoMovil] = useState(false);
  const [verAvisos, setVerAvisos] = useState(false);

  useEffect(() => setAbiertoMovil(false), [pathname]);

  function alternarMenu() {
    if (window.matchMedia('(min-width: 1024px)').matches) setExpandido((v) => !v);
    else setAbiertoMovil(true);
  }

  // En escritorio contraído se ocultan los textos; en el celular el panel siempre muestra textos.
  const soloEscritorioOculto = expandido ? '' : 'lg:hidden';

  const iniciales = usuario.nombre
    .split(' ')
    .map((p) => p[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();

  // Buscador de la barra: admin/comercial van al listado; el encargado, a validar.
  const buscarEn = items.some((i) => i.href === '/gift-cards') ? '/gift-cards' : items.some((i) => i.href === '/mi-local') ? '/mi-local' : null;

  let grupoAnterior = '';

  return (
    <div className="flex min-h-screen">
      {abiertoMovil && <div className="fixed inset-0 z-30 bg-gray-900/40 lg:hidden" onClick={() => setAbiertoMovil(false)} aria-hidden="true" />}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[240px] flex-col border-r border-gray-200 bg-white py-4 transition-all duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          abiertoMovil ? 'translate-x-0' : '-translate-x-full'
        } ${expandido ? 'px-3 lg:w-[240px]' : 'px-3 lg:w-[64px] lg:px-2.5'}`}
        aria-label="Menú principal"
      >
        {/* Marca */}
        <div className={`flex items-center ${expandido ? 'justify-between' : 'justify-between lg:justify-center'}`}>
          <Link href="/" className="flex items-center gap-2.5 px-0.5" title="Menú Vigil">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-900 text-[11px] font-semibold tracking-wide text-white">MV</span>
            <span className={`whitespace-nowrap text-base font-semibold text-gray-900 ${soloEscritorioOculto}`}>Menú Vigil</span>
          </Link>
          <button type="button" onClick={() => setAbiertoMovil(false)} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 lg:hidden" aria-label="Cerrar menú">
            <Icon name="close" />
          </button>
        </div>

        {/* Navegación */}
        <nav className="mt-5 flex flex-1 flex-col gap-0.5 overflow-y-auto overflow-x-hidden">
          {items.map((item) => {
            const activo = pathname === item.href || pathname.startsWith(item.href + '/');
            const nuevoGrupo = item.grupo !== grupoAnterior;
            const primero = grupoAnterior === '';
            grupoAnterior = item.grupo;
            return (
              <div key={item.href}>
                {nuevoGrupo && (
                  <>
                    <p className={`px-2.5 pb-1.5 pt-3 text-[11px] font-medium uppercase tracking-wide text-gray-400 ${soloEscritorioOculto}`}>{item.grupo}</p>
                    {!expandido && !primero && <div className="mx-auto my-2 hidden h-px w-6 bg-gray-200 lg:block" aria-hidden="true" />}
                  </>
                )}
                <Link
                  href={item.href}
                  prefetch
                  title={item.label}
                  className={`flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium transition ${
                    expandido ? '' : 'lg:justify-center lg:px-0'
                  } ${activo ? 'bg-brand-50 text-brand-500' : 'text-gray-700 hover:bg-gray-100'}`}
                  aria-current={activo ? 'page' : undefined}
                >
                  <Icon name={item.icon} size={18} className="shrink-0" />
                  <span className={`whitespace-nowrap ${soloEscritorioOculto}`}>{item.label}</span>
                </Link>
              </div>
            );
          })}
        </nav>

        {/* Pie del menú */}
        <form action={cerrarSesion} className="pt-3">
          <button
            type="submit"
            title="Cerrar sesión"
            className={`flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 ${
              expandido ? '' : 'lg:justify-center lg:px-0'
            }`}
          >
            <Icon name="logout" size={18} className="shrink-0" />
            <span className={`whitespace-nowrap ${soloEscritorioOculto}`}>Cerrar sesión</span>
          </button>
        </form>
        <a
          href="https://pantech.com.ar"
          target="_blank"
          rel="noopener noreferrer"
          className={`mt-2 flex items-center gap-2 px-2.5 text-[11px] text-gray-400 [&>img]:opacity-40 [&>img]:grayscale ${soloEscritorioOculto}`}
        >
          Desarrollado por <Image src="/logos/pantech.png" alt="Pantech" width={52} height={14} />
        </a>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-gray-200 bg-white px-4 py-2 sm:px-5">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              onClick={alternarMenu}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-100"
              aria-label={expandido ? 'Contraer menú' : 'Expandir menú'}
              aria-expanded={expandido}
            >
              <Icon name="menu" size={18} />
            </button>
            {buscarEn && (
              <form action={buscarEn} method="get" role="search" className="relative hidden w-full max-w-sm sm:block">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><Icon name="search" size={16} /></span>
                <input type="search" name="q" placeholder="Buscar gift card por código o DNI…" aria-label="Buscar gift card" className="input pl-9" />
              </form>
            )}
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                type="button"
                onClick={() => setVerAvisos((v) => !v)}
                className="relative flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 text-gray-700 hover:bg-gray-100"
                aria-label={`Avisos${avisos.length ? ` (${avisos.length})` : ''}`}
                aria-expanded={verAvisos}
              >
                <Icon name="bell" size={18} />
                {avisos.length > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-error-500 px-1 text-[10px] font-semibold text-white">
                    {avisos.length}
                  </span>
                )}
              </button>
              {verAvisos && (
                <>
                  <button type="button" aria-label="Cerrar avisos" className="fixed inset-0 z-30 cursor-default" onClick={() => setVerAvisos(false)} />
                  <div className="absolute right-0 z-40 mt-2 w-80 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
                    <p className="border-b border-gray-100 px-4 py-2.5 text-sm font-semibold text-gray-900">Avisos</p>
                    {avisos.length === 0 ? (
                      <p className="px-4 py-4 text-sm text-gray-500">No hay nada pendiente.</p>
                    ) : (
                      <ul className="max-h-80 divide-y divide-gray-100 overflow-y-auto">
                        {avisos.map((a, i) => (
                          <li key={i}>
                            <Link href={a.href} onClick={() => setVerAvisos(false)} className="flex gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                              <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${a.tono === 'error' ? 'bg-error-500' : a.tono === 'warning' ? 'bg-warning-500' : 'bg-brand-500'}`} />
                              {a.texto}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </>
              )}
            </div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold text-brand-500">{iniciales}</span>
              <span className="hidden flex-col leading-tight sm:flex">
                <span className="text-sm font-medium text-gray-900">{usuario.nombre}</span>
                <span className="text-xs text-gray-500">
                  {usuario.rolLabel}
                  {usuario.local ? ` · ${usuario.local}` : ''}
                </span>
              </span>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1320px] flex-1 p-4 sm:p-5 lg:p-6">{children}</main>
      </div>
    </div>
  );
}

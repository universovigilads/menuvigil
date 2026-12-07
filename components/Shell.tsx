'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Icon from '@/components/Icon';
import { cerrarSesion } from '@/app/auth/actions';
import type { NavItem } from '@/lib/roles';

type Props = {
  items: NavItem[];
  usuario: { nombre: string; rolLabel: string; local: string | null };
  children: React.ReactNode;
};

export default function Shell({ items, usuario, children }: Props) {
  const pathname = usePathname();
  // Escritorio: el menú arranca contraído (solo íconos) cada vez que se abre la app.
  const [expandido, setExpandido] = useState(false);
  // Celular: menú como panel que se abre encima.
  const [abiertoMovil, setAbiertoMovil] = useState(false);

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

  let grupoAnterior = '';

  return (
    <div className="flex min-h-screen">
      {abiertoMovil && <div className="fixed inset-0 z-30 bg-gray-900/40 lg:hidden" onClick={() => setAbiertoMovil(false)} aria-hidden="true" />}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[270px] flex-col border-r border-gray-200 bg-white py-6 transition-all duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          abiertoMovil ? 'translate-x-0' : '-translate-x-full'
        } ${expandido ? 'px-5 lg:w-[270px]' : 'px-5 lg:w-[88px] lg:px-4'}`}
        aria-label="Menú principal"
      >
        {/* Marca */}
        <div className={`flex items-center ${expandido ? 'justify-between' : 'justify-between lg:justify-center'}`}>
          <Link href="/" className="flex items-center gap-3" title="Menú Vigil">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-900 text-sm font-semibold tracking-wide text-white">MV</span>
            <span className={`whitespace-nowrap text-lg font-semibold text-gray-900 ${soloEscritorioOculto}`}>Menú Vigil</span>
          </Link>
          <button type="button" onClick={() => setAbiertoMovil(false)} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 lg:hidden" aria-label="Cerrar menú">
            <Icon name="close" />
          </button>
        </div>

        {/* Navegación */}
        <nav className="mt-6 flex flex-1 flex-col gap-1 overflow-y-auto overflow-x-hidden">
          {items.map((item) => {
            const activo = pathname === item.href || pathname.startsWith(item.href + '/');
            const nuevoGrupo = item.grupo !== grupoAnterior;
            const primero = grupoAnterior === '';
            grupoAnterior = item.grupo;
            return (
              <div key={item.href}>
                {nuevoGrupo && (
                  <>
                    <p className={`px-3 pb-2 pt-4 text-xs font-medium uppercase text-gray-400 ${soloEscritorioOculto}`}>{item.grupo}</p>
                    {!expandido && !primero && <div className="mx-auto my-3 hidden h-px w-8 bg-gray-200 lg:block" aria-hidden="true" />}
                  </>
                )}
                <Link
                  href={item.href}
                  title={item.label}
                  className={`flex h-11 items-center gap-3 rounded-lg px-3 text-[15px] font-medium transition ${
                    expandido ? '' : 'lg:justify-center lg:px-0'
                  } ${activo ? 'bg-brand-50 text-brand-500' : 'text-gray-700 hover:bg-gray-100'}`}
                  aria-current={activo ? 'page' : undefined}
                >
                  <Icon name={item.icon} size={22} className="shrink-0" />
                  <span className={`whitespace-nowrap ${soloEscritorioOculto}`}>{item.label}</span>
                </Link>
              </div>
            );
          })}
        </nav>

        {/* Pie del menú */}
        <form action={cerrarSesion} className="pt-4">
          <button
            type="submit"
            title="Cerrar sesión"
            className={`flex h-11 w-full items-center gap-3 rounded-lg px-3 text-[15px] font-medium text-gray-700 hover:bg-gray-100 ${
              expandido ? '' : 'lg:justify-center lg:px-0'
            }`}
          >
            <Icon name="logout" size={22} className="shrink-0" />
            <span className={`whitespace-nowrap ${soloEscritorioOculto}`}>Cerrar sesión</span>
          </button>
        </form>
        <a
          href="https://pantech.com.ar"
          target="_blank"
          rel="noopener noreferrer"
          className={`mt-3 flex items-center gap-2 px-3 text-xs text-gray-400 [&>img]:opacity-40 [&>img]:grayscale ${soloEscritorioOculto}`}
        >
          Desarrollado por <Image src="/logos/pantech.png" alt="Pantech" width={58} height={15} />
        </a>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-gray-200 bg-white px-4 py-3 sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              onClick={alternarMenu}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-100"
              aria-label={expandido ? 'Contraer menú' : 'Expandir menú'}
              aria-expanded={expandido}
            >
              <Icon name="menu" />
            </button>
            <div className="relative hidden w-full max-w-md sm:block">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"><Icon name="search" /></span>
              <input type="search" placeholder="Buscar gift card, voucher o DNI…" aria-label="Buscar" className="input pl-12" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" className="relative flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 text-gray-700 hover:bg-gray-100" aria-label="Notificaciones">
              <Icon name="bell" />
            </button>
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-sm font-semibold text-brand-500">{iniciales}</span>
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

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { marcarAvisos } from '@/app/(panel)/avisos/actions';
import Icon from '@/components/Icon';
import type { Aviso } from '@/lib/avisos';

/** Estado de "visto" con respuesta inmediata en pantalla; se guarda en la base en segundo plano. */
export function useAvisos(avisos: Aviso[]) {
  const router = useRouter();
  const [local, setLocal] = useState<Record<string, boolean>>({});
  const [, iniciar] = useTransition();
  const lista = avisos.map((a) => ({ ...a, visto: local[a.clave] ?? a.visto }));
  const marcar = (claves: string[], visto: boolean) => {
    if (!claves.length) return;
    setLocal((x) => ({ ...x, ...Object.fromEntries(claves.map((c) => [c, visto])) }));
    iniciar(async () => {
      await marcarAvisos(claves, visto);
      router.refresh();
    });
  };
  return { lista, noVistos: lista.filter((a) => !a.visto), marcar };
}

export function fechaAviso(iso: string) {
  if (iso.length === 10) return `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;
  return new Date(iso).toLocaleString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}

const PUNTO = { error: 'bg-error-500', warning: 'bg-warning-500', brand: 'bg-brand-500' } as const;

/** Una fila de aviso: el punto de color indica que no está visto; el ojito lo marca o desmarca. */
export function FilaAviso({ a, marcar, onAbrir }: { a: Aviso; marcar: (c: string[], v: boolean) => void; onAbrir?: () => void }) {
  return (
    <div className={`group flex items-start gap-2.5 px-4 py-2.5 hover:bg-gray-50 ${a.visto ? 'opacity-60' : ''}`}>
      <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${a.visto ? 'bg-transparent ring-1 ring-gray-300' : PUNTO[a.tono]}`} />
      <Link
        href={a.href}
        onClick={() => {
          if (!a.visto) marcar([a.clave], true);
          onAbrir?.();
        }}
        className="min-w-0 flex-1 text-sm"
      >
        <span className={a.visto ? 'text-gray-500' : 'font-medium text-gray-800'}>{a.texto}</span>
        <span className="mt-0.5 block text-xs text-gray-400">{fechaAviso(a.fecha)}</span>
      </Link>
      <button
        type="button"
        onClick={() => marcar([a.clave], !a.visto)}
        title={a.visto ? 'Marcar como no visto' : 'Marcar como visto'}
        aria-label={a.visto ? 'Marcar como no visto' : 'Marcar como visto'}
        className={`mt-0.5 shrink-0 rounded-md p-1 hover:bg-gray-100 ${a.visto ? 'text-gray-400' : 'text-brand-500'}`}
      >
        <Icon name={a.visto ? 'eye-off' : 'eye'} size={16} />
      </button>
    </div>
  );
}

/** Campanita del encabezado: cuenta solo los no vistos. */
export function CampanitaAvisos({ avisos }: { avisos: Aviso[] }) {
  const [abierto, setAbierto] = useState(false);
  const { noVistos, marcar } = useAvisos(avisos);
  const mostrar = noVistos.slice(0, 8);
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        className="relative flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 text-gray-700 hover:bg-gray-100"
        aria-label={`Avisos${noVistos.length ? ` (${noVistos.length} sin ver)` : ''}`}
        aria-expanded={abierto}
      >
        <Icon name="bell" size={18} />
        {noVistos.length > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-error-500 px-1 text-[10px] font-semibold text-white">
            {noVistos.length > 99 ? '99+' : noVistos.length}
          </span>
        )}
      </button>
      {abierto && (
        <>
          <button type="button" aria-label="Cerrar avisos" className="fixed inset-0 z-30 cursor-default" onClick={() => setAbierto(false)} />
          <div className="absolute right-0 z-40 mt-2 w-[22rem] max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-2.5">
              <p className="text-sm font-semibold text-gray-900">Avisos</p>
              {noVistos.length > 0 && (
                <button type="button" onClick={() => marcar(noVistos.map((a) => a.clave), true)} className="text-xs text-gray-500 hover:text-gray-900 hover:underline">
                  Marcar todo como visto
                </button>
              )}
            </div>
            {mostrar.length === 0 ? (
              <p className="px-4 py-5 text-center text-sm text-gray-500">Estás al día. No hay avisos sin ver.</p>
            ) : (
              <div className="max-h-96 divide-y divide-gray-100 overflow-y-auto">
                {mostrar.map((a) => (
                  <FilaAviso key={a.clave} a={a} marcar={marcar} onAbrir={() => setAbierto(false)} />
                ))}
              </div>
            )}
            <Link href="/avisos" onClick={() => setAbierto(false)} className="block border-t border-gray-100 px-4 py-2.5 text-center text-sm font-medium text-gray-700 hover:bg-gray-50">
              Ver todos los avisos{noVistos.length > mostrar.length ? ` (${noVistos.length - mostrar.length} más sin ver)` : ''}
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

/** Lista completa para la página /avisos. */
export function ListaAvisos({ avisos }: { avisos: Aviso[] }) {
  const { lista, noVistos, marcar } = useAvisos(avisos);
  const [filtro, setFiltro] = useState<'todos' | 'no_vistos' | 'vistos'>('todos');
  const filas = lista.filter((a) => (filtro === 'todos' ? true : filtro === 'vistos' ? a.visto : !a.visto));
  return (
    <section className="card overflow-hidden p-0">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 px-4 py-2.5">
        <div className="flex gap-1">
          {([['todos', `Todos (${lista.length})`], ['no_vistos', `Sin ver (${noVistos.length})`], ['vistos', `Vistos (${lista.length - noVistos.length})`]] as const).map(([k, t]) => (
            <button key={k} type="button" onClick={() => setFiltro(k)} className={`rounded-full px-3 py-1 text-xs ${filtro === k ? 'bg-gray-900 text-white' : 'text-gray-600 hover:bg-gray-100'}`}>
              {t}
            </button>
          ))}
        </div>
        {noVistos.length > 0 && (
          <button type="button" onClick={() => marcar(noVistos.map((a) => a.clave), true)} className="btn-outline">
            Marcar todo como visto
          </button>
        )}
      </div>
      {filas.length === 0 ? (
        <p className="p-8 text-center text-sm text-gray-500">No hay avisos acá.</p>
      ) : (
        <div className="divide-y divide-gray-100">
          {filas.map((a) => (
            <FilaAviso key={a.clave} a={a} marcar={marcar} />
          ))}
        </div>
      )}
    </section>
  );
}

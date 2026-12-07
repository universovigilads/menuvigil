'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { publicarCarta } from '../actions';
import { fechaHora } from '@/lib/giftcards';

type Plantilla = { id: string; nombre: string; formato: string | null };
type Props = {
  cartaId: string;
  slug: string;
  puedeEditar: boolean;
  plantillas: Plantilla[];
  publicada: { version: number; creado_en: string } | null;
  pendiente: boolean; // hay cambios posteriores a la última publicación
};

type Revision = { plantilla: Plantilla; avisos: string[]; cambiados: number; total: number } | null;

export default function AccionesCarta({ cartaId, slug, puedeEditar, plantillas, publicada, pendiente }: Props) {
  const router = useRouter();
  const [verQR, setVerQR] = useState(false);
  const [menuImprimir, setMenuImprimir] = useState(false);
  const [revision, setRevision] = useState<Revision>(null);
  const [cargando, setCargando] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok?: string; error?: string } | null>(null);
  const [publicando, iniciar] = useTransition();

  function publicar() {
    setMsg(null);
    iniciar(async () => {
      const r = await publicarCarta(cartaId, slug);
      setMsg(r);
      if (r.ok) {
        setVerQR(true);
        router.refresh();
      }
    });
  }

  async function revisar(p: Plantilla) {
    setMenuImprimir(false);
    setCargando(p.id);
    try {
      const r = await fetch(`/cartas/${slug}/imprimir/${p.id}?avisos=1`);
      const j = await r.json();
      setRevision({ plantilla: p, avisos: j.avisos ?? [], cambiados: j.cambiados ?? 0, total: j.total ?? 0 });
    } catch {
      setRevision({ plantilla: p, avisos: ['No se pudo revisar la plantilla.'], cambiados: 0, total: 0 });
    } finally {
      setCargando(null);
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {/* Botón 1: carta online + QR */}
        {puedeEditar ? (
          <button type="button" onClick={publicar} disabled={publicando} className="btn-outline">
            {publicando ? 'Publicando…' : 'Publicar y generar QR'}
          </button>
        ) : null}
        {publicada && (
          <button type="button" onClick={() => setVerQR(true)} className="btn-outline">
            Ver QR
          </button>
        )}
        <Link href={`/cartas/${slug}/vista-previa`} className="btn-outline">
          Vista previa online
        </Link>

        {/* Botón 2: carta impresa */}
        <div className="relative">
          <button type="button" onClick={() => setMenuImprimir((v) => !v)} className="btn-dark" aria-expanded={menuImprimir}>
            {cargando ? 'Revisando…' : 'Imprimir carta'}
          </button>
          {menuImprimir && (
            <div className="absolute right-0 z-20 mt-1 w-72 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
              {plantillas.length === 0 && (
                <p className="px-4 py-2.5 text-xs text-gray-500">Esta carta todavía no tiene el PDF del diseñador cargado.</p>
              )}
              {plantillas.map((p) => (
                <button key={p.id} type="button" onClick={() => revisar(p)} className="block w-full px-4 py-2.5 text-left text-sm hover:bg-gray-50">
                  <span className="font-medium text-gray-900">{p.nombre}</span>
                  <span className="block text-xs text-gray-500">Diseño original{p.formato ? ` · ${p.formato}` : ''} · PDF tamaño real</span>
                </button>
              ))}
              <Link href={`/imprimir/${slug}`} target="_blank" className="block border-t border-gray-100 px-4 py-2.5 text-sm hover:bg-gray-50">
                <span className="font-medium text-gray-900">Lista completa (sin diseño)</span>
                <span className="block text-xs text-gray-500">A4 simple con todos los productos, para uso interno</span>
              </Link>
            </div>
          )}
        </div>
      </div>

      <p className="mt-2 text-xs text-gray-500">
        {publicada ? (
          <>
            Carta online: versión {publicada.version}, publicada {fechaHora(publicada.creado_en)}
            {pendiente && <span className="ml-1 font-medium text-warning-700">· hay cambios sin publicar</span>}
          </>
        ) : (
          'La carta online todavía no se publicó.'
        )}
        {msg?.error && <span className="ml-2 text-error-700">{msg.error}</span>}
      </p>

      {/* Modal QR */}
      {verQR && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-gray-900/50 p-4" onClick={() => setVerQR(false)}>
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 text-center" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-base font-semibold text-gray-900">QR de la carta</h2>
            {msg?.ok && <p className="mt-1 text-xs font-medium text-success-700">✓ {msg.ok}</p>}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/cartas/${slug}/qr?formato=svg`} alt="Código QR de la carta" className="mx-auto mt-3 h-56 w-56" />
            <p className="mt-2 break-all text-xs text-gray-500">menuvigil.com/menu/{slug}</p>
            <p className="mt-1 text-xs text-gray-400">El QR es siempre el mismo: los que ya están impresos siguen funcionando.</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <a href={`/cartas/${slug}/qr?formato=png&descargar=1`} className="btn-outline">PNG</a>
              <a href={`/cartas/${slug}/qr?formato=svg&descargar=1`} className="btn-outline">SVG</a>
              <a href={`/menu/${slug}`} target="_blank" rel="noopener" className="btn-dark col-span-2">Ver carta online</a>
            </div>
            <button type="button" onClick={() => setVerQR(false)} className="mt-3 text-xs text-gray-500 hover:underline">Cerrar</button>
          </div>
        </div>
      )}

      {/* Revisión antes de descargar la carta impresa */}
      {revision && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-gray-900/50 p-4" onClick={() => setRevision(null)}>
          <div className="w-full max-w-lg rounded-2xl bg-white p-5" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-base font-semibold text-gray-900">{revision.plantilla.nombre}</h2>
            <p className="mt-1 text-sm text-gray-600">
              {revision.total} precios en la carta · {revision.cambiados} cambian respecto del PDF original. No modifica la carta online ni el QR.
            </p>
            {revision.avisos.length > 0 && (
              <ul className="mt-3 max-h-48 space-y-1 overflow-y-auto rounded-lg bg-warning-50 p-3 text-xs text-warning-700">
                {revision.avisos.map((a, i) => (
                  <li key={i}>• {a}</li>
                ))}
              </ul>
            )}
            <div className="mt-4 flex flex-wrap justify-end gap-2">
              {puedeEditar && (
                <Link href={`/cartas/${slug}/plantillas/${revision.plantilla.id}`} className="btn-outline">Revisar vínculos</Link>
              )}
              <a href={`/cartas/${slug}/imprimir/${revision.plantilla.id}?descargar=1`} className="btn-outline" onClick={() => setTimeout(() => setRevision(null), 300)}>
                Descargar PDF
              </a>
              <a href={`/cartas/${slug}/imprimir/${revision.plantilla.id}`} target="_blank" rel="noopener" className="btn-dark" onClick={() => setTimeout(() => setRevision(null), 300)}>
                Ver carta para imprimir
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

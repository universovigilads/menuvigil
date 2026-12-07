'use client';

import { useActionState, useState } from 'react';
import { crearGiftCard } from '../actions';

type Props = { locales: { id: string; nombre: string }[]; hoy: string; venceSugerido: string };

function sumar(iso: string, dias: number) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + dias)).toISOString().slice(0, 10);
}

export default function NuevaGiftCardForm({ locales, hoy, venceSugerido }: Props) {
  const [estado, accion, pendiente] = useActionState(crearGiftCard, undefined);
  const [comprada, setComprada] = useState(hoy);
  const [vence, setVence] = useState(venceSugerido);

  return (
    <form action={accion} className="card max-w-3xl space-y-4">
      {estado?.error && (
        <div role="alert" className="rounded-lg border border-error-500/30 bg-error-50 px-3 py-2.5 text-sm text-error-700">
          {estado.error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="titular" className="label">Titular</label>
          <input id="titular" name="titular" required autoComplete="off" placeholder="Nombre y apellido" className="input" />
        </div>
        <div>
          <label htmlFor="dni" className="label">DNI</label>
          <input id="dni" name="dni" required inputMode="numeric" autoComplete="off" placeholder="30111222" className="input" />
        </div>
        <div>
          <label htmlFor="monto" className="label">Monto</label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">$</span>
            <input id="monto" name="monto" required inputMode="decimal" autoComplete="off" placeholder="50.000" className="input pl-7" />
          </div>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="local_id" className="label">Local donde se usa</label>
          <select id="local_id" name="local_id" required defaultValue="" className="input">
            <option value="" disabled>Elegí un local</option>
            {locales.map((l) => (
              <option key={l.id} value={l.id}>{l.nombre}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="comprada_el" className="label">Fecha de compra</label>
          <input
            id="comprada_el"
            name="comprada_el"
            type="date"
            required
            value={comprada}
            onChange={(e) => {
              const nueva = e.target.value;
              // Mantiene la misma duración al cambiar la fecha de compra
              if (nueva && comprada && vence) {
                const dur = Math.round((Date.parse(vence) - Date.parse(comprada)) / 86400000);
                setVence(sumar(nueva, dur));
              }
              setComprada(nueva);
            }}
            className="input"
          />
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label htmlFor="vence" className="text-[13px] font-medium text-gray-700">Vence</label>
            <span className="flex gap-1">
              {[30, 90, 180].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => comprada && setVence(sumar(comprada, d))}
                  className="rounded-md border border-gray-200 px-1.5 py-0.5 text-[11px] text-gray-600 hover:bg-gray-100"
                >
                  +{d} días
                </button>
              ))}
            </span>
          </div>
          <input id="vence" name="vence" type="date" required min={comprada} value={vence} onChange={(e) => setVence(e.target.value)} className="input" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="comprador" className="label">
            Comprador <span className="font-normal text-gray-400">(opcional, si no es el titular)</span>
          </label>
          <input id="comprador" name="comprador" autoComplete="off" placeholder="Quién la compró o regaló" className="input" />
        </div>
      </div>

      <div className="flex justify-end border-t border-gray-100 pt-4">
        <button type="submit" disabled={pendiente} className="btn-dark">
          {pendiente ? 'Guardando…' : 'Guardar gift card'}
        </button>
      </div>
    </form>
  );
}

'use client';

import { useActionState, useState } from 'react';
import { canjearGiftCard } from '@/app/(panel)/gift-cards/actions';

/** Botón de canje en dos pasos para evitar clics accidentales. */
export function CanjearBoton({ codigo, montoTexto }: { codigo: string; montoTexto: string }) {
  const [estado, accion, pendiente] = useActionState(canjearGiftCard, undefined);
  const [confirmando, setConfirmando] = useState(false);

  if (estado?.ok) {
    return <p className="rounded-lg bg-success-50 px-3 py-2.5 text-sm font-medium text-success-700">✓ {estado.ok}</p>;
  }

  return (
    <form action={accion} className="space-y-2">
      <input type="hidden" name="codigo" value={codigo} />
      {estado?.error && (
        <p role="alert" className="rounded-lg border border-error-500/30 bg-error-50 px-3 py-2 text-sm text-error-700">{estado.error}</p>
      )}
      {!confirmando ? (
        <button type="button" onClick={() => setConfirmando(true)} className="btn-dark w-full sm:w-auto">
          Canjear {montoTexto}
        </button>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-gray-700">¿Confirmás el canje de {codigo}?</span>
          <button type="submit" disabled={pendiente} className="btn-primary">
            {pendiente ? 'Canjeando…' : 'Sí, canjear'}
          </button>
          <button type="button" onClick={() => setConfirmando(false)} disabled={pendiente} className="btn-outline">
            Cancelar
          </button>
        </div>
      )}
    </form>
  );
}

'use client';

import { useState, useTransition } from 'react';
import { limpiarImagenes } from './actions';

export default function BotonLimpiar({ cantidad }: { cantidad: number }) {
  const [confirmar, setConfirmar] = useState(false);
  const [msg, setMsg] = useState<{ ok?: string; error?: string } | null>(null);
  const [ocupado, iniciar] = useTransition();
  if (msg) return <p className={`text-sm ${msg.error ? 'text-error-700' : 'text-success-700'}`}>{msg.error ?? msg.ok}</p>;
  return confirmar ? (
    <span className="flex items-center gap-2">
      <span className="text-xs text-gray-600">Se borran para siempre. ¿Seguro?</span>
      <button type="button" disabled={ocupado} onClick={() => iniciar(async () => setMsg(await limpiarImagenes()))} className="btn-dark">
        {ocupado ? 'Borrando…' : `Sí, borrar ${cantidad}`}
      </button>
      <button type="button" onClick={() => setConfirmar(false)} className="btn-outline">No</button>
    </span>
  ) : (
    <button type="button" onClick={() => setConfirmar(true)} className="btn-outline">Borrar imágenes sin uso</button>
  );
}

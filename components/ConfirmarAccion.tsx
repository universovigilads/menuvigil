'use client';

import { useActionState, useState } from 'react';

type Estado = { error?: string; ok?: string } | undefined;

/** Botón con confirmación en dos pasos para acciones delicadas (eliminar). */
export default function ConfirmarAccion({
  accion,
  campos,
  texto,
  pregunta,
  confirmar = 'Sí, eliminar',
  className = 'btn-outline text-error-700 hover:bg-error-50',
}: {
  accion: (prev: Estado, fd: FormData) => Promise<Estado>;
  campos: Record<string, string>;
  texto: string;
  pregunta: string;
  confirmar?: string;
  className?: string;
}) {
  const [estado, enviar, pendiente] = useActionState(accion, undefined);
  const [abierto, setAbierto] = useState(false);

  return (
    <form action={enviar} className="inline-flex flex-col items-end gap-1">
      {Object.entries(campos).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      {!abierto ? (
        <button type="button" onClick={() => setAbierto(true)} className={className}>{texto}</button>
      ) : (
        <span className="flex flex-wrap items-center justify-end gap-2">
          <span className="text-xs text-gray-700">{pregunta}</span>
          <button type="submit" disabled={pendiente} className="inline-flex h-8 items-center rounded-lg bg-error-500 px-3 text-xs font-medium text-white hover:bg-error-700 disabled:opacity-60">
            {pendiente ? 'Procesando…' : confirmar}
          </button>
          <button type="button" onClick={() => setAbierto(false)} disabled={pendiente} className="inline-flex h-8 items-center rounded-lg border border-gray-300 px-3 text-xs text-gray-700 hover:bg-gray-50">
            Cancelar
          </button>
        </span>
      )}
      {estado?.error && <span className="text-xs text-error-700">{estado.error}</span>}
    </form>
  );
}

'use client';

import { useEffect } from 'react';

/** Si una pantalla falla, se muestra esto en lugar de un error técnico. */
export default function ErrorPanel({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="card mx-auto mt-10 max-w-md text-center">
      <h1 className="text-base font-semibold text-gray-900">Algo no salió bien</h1>
      <p className="mt-1 text-sm text-gray-500">No se pudo cargar esta pantalla. Probá de nuevo; si sigue pasando, avisá a Pantech.</p>
      {error.digest && <p className="mt-2 font-mono text-[11px] text-gray-400">Código: {error.digest}</p>}
      <button type="button" onClick={reset} className="btn-dark mt-4">Reintentar</button>
    </div>
  );
}

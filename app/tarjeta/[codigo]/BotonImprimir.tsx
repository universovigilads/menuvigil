'use client';

export default function BotonImprimir() {
  return (
    <button type="button" onClick={() => window.print()} className="btn-dark">
      Imprimir
    </button>
  );
}

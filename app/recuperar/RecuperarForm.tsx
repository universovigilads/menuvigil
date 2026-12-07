'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { enviarRecuperacion } from './actions';

export default function RecuperarForm() {
  const [estado, accion, pendiente] = useActionState(enviarRecuperacion, undefined);

  return (
    <form action={accion} className="space-y-4">
      {estado?.error && (
        <div role="alert" className="rounded-lg border border-error-500/30 bg-error-50 px-4 py-3 text-sm text-error-700">{estado.error}</div>
      )}
      {estado?.ok && (
        <div role="status" className="rounded-lg border border-success-500/30 bg-success-50 px-4 py-3 text-sm text-success-700">{estado.ok}</div>
      )}
      <div>
        <label htmlFor="email" className="label">Email</label>
        <input id="email" name="email" type="email" required autoComplete="username" placeholder="tu@universovigil.com" className="input" />
      </div>
      <button type="submit" disabled={pendiente} className="btn-dark w-full">
        {pendiente ? 'Enviando…' : 'Enviar link'}
      </button>
      <p className="text-center text-sm">
        <Link href="/login" className="font-medium text-brand-500 hover:text-brand-600">Volver a iniciar sesión</Link>
      </p>
    </form>
  );
}

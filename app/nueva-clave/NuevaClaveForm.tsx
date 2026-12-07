'use client';

import { useActionState } from 'react';
import { guardarClave } from './actions';

export default function NuevaClaveForm() {
  const [estado, accion, pendiente] = useActionState(guardarClave, undefined);

  return (
    <form action={accion} className="space-y-4">
      {estado?.error && (
        <div role="alert" className="rounded-lg border border-error-500/30 bg-error-50 px-4 py-3 text-sm text-error-700">{estado.error}</div>
      )}
      <div>
        <label htmlFor="password" className="label">Contraseña nueva</label>
        <input id="password" name="password" type="password" minLength={8} required autoComplete="new-password" className="input" />
      </div>
      <div>
        <label htmlFor="password2" className="label">Repetí la contraseña</label>
        <input id="password2" name="password2" type="password" minLength={8} required autoComplete="new-password" className="input" />
      </div>
      <button type="submit" disabled={pendiente} className="btn-dark w-full">
        {pendiente ? 'Guardando…' : 'Guardar y entrar'}
      </button>
    </form>
  );
}

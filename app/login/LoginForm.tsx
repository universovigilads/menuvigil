'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { iniciarSesion } from './actions';

export default function LoginForm() {
  const [estado, accion, pendiente] = useActionState(iniciarSesion, undefined);
  const [ver, setVer] = useState(false);

  return (
    <form action={accion} className="space-y-4">
      {estado?.error && (
        <div role="alert" className="rounded-lg border border-error-500/30 bg-error-50 px-4 py-3 text-sm text-error-700">
          {estado.error}
        </div>
      )}

      <div>
        <label htmlFor="usuario" className="label">Usuario</label>
        <input
          id="usuario"
          name="usuario"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required
          placeholder="Tu usuario o email"
          className="input"
        />
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label htmlFor="password" className="text-sm font-medium text-gray-700">Contraseña</label>
          <Link href="/recuperar" className="text-sm font-medium text-gray-600 hover:text-gray-900">
            ¿Olvidaste tu contraseña?
          </Link>
        </div>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={ver ? 'text' : 'password'}
            autoComplete="current-password"
            required
            placeholder="Tu contraseña"
            className="input pr-20"
          />
          <button
            type="button"
            onClick={() => setVer((v) => !v)}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-xs font-medium text-gray-500 hover:text-gray-700"
            aria-label={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          >
            {ver ? 'Ocultar' : 'Mostrar'}
          </button>
        </div>
      </div>

      <button type="submit" disabled={pendiente} className="btn-dark mt-2 w-full">
        {pendiente ? 'Ingresando…' : 'Ingresar'}
      </button>
    </form>
  );
}

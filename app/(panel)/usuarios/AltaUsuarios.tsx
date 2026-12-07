'use client';

import { useActionState, useState } from 'react';
import { crearUsuario, crearUsuariosLocales, nuevaClave, type Credencial } from './actions';
import { ROLES, type Rol } from '@/lib/roles';
import { usuarioDeEmail } from '@/lib/usuarios';

/** Muestra usuario y contraseña una sola vez, con botón para copiar. */
export function Credenciales({ lista }: { lista: Credencial[] }) {
  const [copiado, setCopiado] = useState(false);
  const texto = lista.map((c) => [c.local, usuarioDeEmail(c.email), c.clave].filter(Boolean).join('\t')).join('\n');
  return (
    <div className="mt-3 rounded-lg border border-warning-500/40 bg-warning-50 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-medium text-warning-700">Copiá estos datos ahora: la contraseña no se vuelve a mostrar.</p>
        <button
          type="button"
          onClick={() => navigator.clipboard.writeText(texto).then(() => setCopiado(true))}
          className="btn-outline h-8 px-3 text-xs"
        >
          {copiado ? '✓ Copiado' : 'Copiar todo'}
        </button>
      </div>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <tbody className="divide-y divide-warning-500/20">
            {lista.map((c) => (
              <tr key={c.email}>
                {c.local && <td className="py-1.5 pr-3 text-gray-700">{c.local}</td>}
                <td className="py-1.5 pr-3 font-mono font-medium text-gray-900">{usuarioDeEmail(c.email)}</td>
                <td className="py-1.5 font-mono text-gray-900">{c.clave}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function CrearUsuariosLocales({ faltan }: { faltan: number }) {
  const [estado, accion, pendiente] = useActionState(crearUsuariosLocales, undefined);
  return (
    <form action={accion} className="card">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-gray-900">Usuarios de cada local</h2>
          <p className="text-xs text-gray-500">
            {faltan > 0
              ? `${faltan} local${faltan === 1 ? '' : 'es'} sin usuario. Se crean con un usuario (ej. bur-22) y una contraseña inicial.`
              : 'Todos los locales tienen su usuario.'}
          </p>
        </div>
        {faltan > 0 && (
          <button type="submit" disabled={pendiente} className="btn-dark">
            {pendiente ? 'Creando…' : `Crear ${faltan} usuario${faltan === 1 ? '' : 's'}`}
          </button>
        )}
      </div>
      {estado?.ok && <p className="mt-2 text-xs font-medium text-success-700">{estado.ok}</p>}
      {estado?.error && <p className="mt-2 text-xs text-error-700">{estado.error}</p>}
      {estado?.credenciales && estado.credenciales.length > 0 && <Credenciales lista={estado.credenciales} />}
    </form>
  );
}

export function NuevoUsuario({ locales }: { locales: { id: string; nombre: string }[] }) {
  const [estado, accion, pendiente] = useActionState(crearUsuario, undefined);
  const [rol, setRol] = useState<string>('');
  const [abierto, setAbierto] = useState(false);

  return (
    <div className="card">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-gray-900">Nuevo usuario</h2>
          <p className="text-xs text-gray-500">Para administradores, comerciales, cartas o web, o un usuario de local extra.</p>
        </div>
        {!abierto && (
          <button type="button" onClick={() => setAbierto(true)} className="btn-outline">Crear usuario</button>
        )}
      </div>
      {abierto && (
        <form action={accion} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_200px_220px_auto] lg:items-end">
          <div>
            <label htmlFor="nu-nombre" className="label">Nombre</label>
            <input id="nu-nombre" name="nombre" autoComplete="off" className="input" />
          </div>
          <div>
            <label htmlFor="nu-email" className="label">Usuario o email</label>
            <input id="nu-email" name="email" required autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder="ej. juan.perez" className="input" />
          </div>
          <div>
            <label htmlFor="nu-rol" className="label">Rol</label>
            <select id="nu-rol" name="rol" required value={rol} onChange={(e) => setRol(e.target.value)} className="input">
              <option value="" disabled>Elegí</option>
              {(Object.keys(ROLES) as Rol[]).map((r) => (
                <option key={r} value={r}>{ROLES[r].label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="nu-local" className="label">Local</label>
            <select id="nu-local" name="local_id" disabled={rol !== 'encargado'} defaultValue="" className="input disabled:bg-gray-50 disabled:text-gray-400">
              <option value="">{rol === 'encargado' ? 'Elegí un local' : 'Todos'}</option>
              {locales.map((l) => (
                <option key={l.id} value={l.id}>{l.nombre}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={pendiente} className="btn-dark">{pendiente ? 'Creando…' : 'Crear'}</button>
            <button type="button" onClick={() => setAbierto(false)} className="btn-outline">Cerrar</button>
          </div>
        </form>
      )}
      {estado?.error && <p className="mt-2 text-xs text-error-700">{estado.error}</p>}
      {estado?.ok && <p className="mt-2 text-xs font-medium text-success-700">{estado.ok}</p>}
      {estado?.credenciales && <Credenciales lista={estado.credenciales} />}
    </div>
  );
}

export function NuevaClaveBoton({ id, email }: { id: string; email: string }) {
  const [estado, accion, pendiente] = useActionState(nuevaClave, undefined);
  const [confirmando, setConfirmando] = useState(false);
  if (estado?.credenciales) {
    const c = estado.credenciales[0];
    return <p className="mt-1 text-xs text-gray-700">Nueva: <span className="font-mono font-semibold text-gray-900">{c.clave}</span></p>;
  }
  return (
    <form action={accion} className="mt-1">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="email" value={email} />
      {!confirmando ? (
        <button type="button" onClick={() => setConfirmando(true)} className="text-xs text-gray-500 underline-offset-2 hover:text-gray-900 hover:underline">
          Nueva contraseña
        </button>
      ) : (
        <span className="flex items-center justify-end gap-2 text-xs">
          <button type="submit" disabled={pendiente} className="font-medium text-error-700 hover:underline">{pendiente ? 'Generando…' : 'Confirmar'}</button>
          <button type="button" onClick={() => setConfirmando(false)} className="text-gray-500 hover:underline">Cancelar</button>
        </span>
      )}
      {estado?.error && <p className="text-xs text-error-700">{estado.error}</p>}
    </form>
  );
}

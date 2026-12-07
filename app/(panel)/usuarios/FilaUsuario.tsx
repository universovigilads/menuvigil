'use client';

import { useActionState, useState } from 'react';
import { actualizarUsuario, eliminarUsuario } from './actions';
import ConfirmarAccion from '@/components/ConfirmarAccion';
import { NuevaClaveBoton } from './AltaUsuarios';
import { ROLES, type Rol } from '@/lib/roles';
import { esUsuarioInterno, usuarioDeEmail } from '@/lib/usuarios';

type Props = {
  esYo?: boolean;
  usuario: { id: string; nombre: string; email: string; rol: Rol | null; local_id: string | null; activo: boolean };
  locales: { id: string; nombre: string }[];
};

export default function FilaUsuario({ usuario, locales, esYo = false }: Props) {
  const [estado, accion, pendiente] = useActionState(actualizarUsuario, undefined);
  const [rol, setRol] = useState<string>(usuario.rol ?? '');

  return (
    <tr className="border-b border-gray-100 align-top">
      <td className="px-3 py-3">
        <form id={`u-${usuario.id}`} action={accion}>
          <input type="hidden" name="id" value={usuario.id} />
          <input type="hidden" name="email_actual" value={usuario.email} />
        </form>
        <input form={`u-${usuario.id}`} name="nombre" defaultValue={usuario.nombre} aria-label="Nombre" className="input h-9" />
        {esUsuarioInterno(usuario.email) ? (
          <label className="mt-1.5 flex items-center gap-1.5 text-xs text-gray-500">
            Usuario
            <input
              form={`u-${usuario.id}`}
              name="usuario"
              defaultValue={usuarioDeEmail(usuario.email)}
              autoCapitalize="none"
              spellCheck={false}
              aria-label="Usuario para ingresar"
              className="h-7 w-full rounded-md border border-gray-200 bg-gray-50 px-2 font-mono text-xs text-gray-900 focus:border-brand-500 focus:bg-white focus:outline-none"
            />
          </label>
        ) : (
          <span className="mt-1 block text-xs text-gray-500">{usuario.email}</span>
        )}
      </td>
      <td className="px-3 py-3">
        <select form={`u-${usuario.id}`} name="rol" value={rol} onChange={(e) => setRol(e.target.value)} aria-label="Rol" className="input h-9">
          <option value="">Sin rol (sin acceso)</option>
          {(Object.keys(ROLES) as Rol[]).map((r) => (
            <option key={r} value={r}>{ROLES[r].label}</option>
          ))}
        </select>
      </td>
      <td className="px-3 py-3">
        <select
          form={`u-${usuario.id}`}
          name="local_id"
          defaultValue={usuario.local_id ?? ''}
          disabled={rol !== 'encargado'}
          aria-label="Local"
          className="input h-9 disabled:bg-gray-50 disabled:text-gray-400"
        >
          <option value="">{rol === 'encargado' ? 'Elegí un local' : 'Todos'}</option>
          {locales.map((l) => (
            <option key={l.id} value={l.id}>{l.nombre}</option>
          ))}
        </select>
      </td>
      <td className="px-3 py-3">
        <label className="flex h-9 items-center gap-2 text-sm text-gray-700">
          <input form={`u-${usuario.id}`} type="checkbox" name="activo" defaultChecked={usuario.activo} className="h-4 w-4 accent-brand-500" />
          Activo
        </label>
      </td>
      <td className="px-3 py-3 text-right">
        <button form={`u-${usuario.id}`} type="submit" disabled={pendiente} className="btn-primary h-9">
          {pendiente ? 'Guardando…' : 'Guardar'}
        </button>
        {estado?.error && <p className="mt-1 text-xs text-error-700">{estado.error}</p>}
        {estado?.ok && <p className="mt-1 text-xs text-success-700">{estado.ok}</p>}
        <NuevaClaveBoton id={usuario.id} email={usuario.email} />
        {!esYo && (
          <div className="mt-1">
            <ConfirmarAccion
              accion={eliminarUsuario}
              campos={{ id: usuario.id, email: usuario.email }}
              texto="Eliminar usuario"
              pregunta="¿Eliminar este usuario?"
              className="text-xs text-error-700 underline-offset-2 hover:underline"
            />
          </div>
        )}
      </td>
    </tr>
  );
}

'use client';

import { useActionState, useState } from 'react';
import { actualizarUsuario } from './actions';
import { ROLES, type Rol } from '@/lib/roles';

type Props = {
  usuario: { id: string; nombre: string; email: string; rol: Rol | null; local_id: string | null; activo: boolean };
  locales: { id: string; nombre: string }[];
};

export default function FilaUsuario({ usuario, locales }: Props) {
  const [estado, accion, pendiente] = useActionState(actualizarUsuario, undefined);
  const [rol, setRol] = useState<string>(usuario.rol ?? '');

  return (
    <tr className="border-b border-gray-100 align-top">
      <td className="px-3 py-3">
        <form id={`u-${usuario.id}`} action={accion}>
          <input type="hidden" name="id" value={usuario.id} />
        </form>
        <input form={`u-${usuario.id}`} name="nombre" defaultValue={usuario.nombre} aria-label="Nombre" className="input h-10" />
        <span className="mt-1 block text-xs text-gray-500">{usuario.email}</span>
      </td>
      <td className="px-3 py-3">
        <select form={`u-${usuario.id}`} name="rol" value={rol} onChange={(e) => setRol(e.target.value)} aria-label="Rol" className="input h-10">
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
          className="input h-10 disabled:bg-gray-50 disabled:text-gray-400"
        >
          <option value="">{rol === 'encargado' ? 'Elegí un local' : 'Todos'}</option>
          {locales.map((l) => (
            <option key={l.id} value={l.id}>{l.nombre}</option>
          ))}
        </select>
      </td>
      <td className="px-3 py-3">
        <label className="flex h-10 items-center gap-2 text-sm text-gray-700">
          <input form={`u-${usuario.id}`} type="checkbox" name="activo" defaultChecked={usuario.activo} className="h-4 w-4 accent-brand-500" />
          Activo
        </label>
      </td>
      <td className="px-3 py-3 text-right">
        <button form={`u-${usuario.id}`} type="submit" disabled={pendiente} className="btn-primary h-10">
          {pendiente ? 'Guardando…' : 'Guardar'}
        </button>
        {estado?.error && <p className="mt-1 text-xs text-error-700">{estado.error}</p>}
        {estado?.ok && <p className="mt-1 text-xs text-success-700">{estado.ok}</p>}
      </td>
    </tr>
  );
}

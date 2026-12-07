import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { requireRol } from '@/lib/auth';
import { ROLES, type Rol } from '@/lib/roles';
import { Badge, PageHeader, type Tono } from '@/components/ui';
import FilaUsuario from './FilaUsuario';
import { CrearUsuariosLocales, NuevoUsuario } from './AltaUsuarios';

export const metadata: Metadata = { title: 'Usuarios y roles' };

const TONO_ROL: Record<Rol, Tono> = { admin: 'brand', comercial: 'success', cartas: 'warning', editor: 'violet', encargado: 'gray' };

type Fila = { id: string; nombre: string; email: string; rol: Rol | null; local_id: string | null; activo: boolean };

export default async function UsuariosPage() {
  const yo = await requireRol(['admin']);
  const supabase = await createClient();
  const [{ data }, { data: locs }] = await Promise.all([
    supabase.from('perfiles').select('id, nombre, email, rol, local_id, activo').order('creado_en', { ascending: true }),
    supabase.from('locales').select('id, nombre').eq('activo', true).order('nombre'),
  ]);
  const usuarios = (data ?? []) as Fila[];
  const locales = (locs ?? []) as { id: string; nombre: string }[];
  const localesConUsuario = new Set(usuarios.filter((u) => u.rol === 'encargado').map((u) => u.local_id));
  const faltan = locales.filter((l) => !localesConUsuario.has(l.id)).length;

  return (
    <>
      <PageHeader title="Usuarios y roles" subtitle="Creá usuarios, asigná rol y local, y generá contraseñas nuevas." />

      <div className="mb-4 grid grid-cols-1 gap-4">
        <CrearUsuariosLocales faltan={faltan} />
        <NuevoUsuario locales={locales} />
      </div>

      <section aria-label="Roles" className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {(Object.keys(ROLES) as Rol[]).map((r) => (
          <div key={r} className="card h-full">
            <Badge tono={TONO_ROL[r]}>{usuarios.filter((u) => u.rol === r).length}</Badge>
            <p className="mt-3 font-semibold text-gray-900">{ROLES[r].label}</p>
            <p className="mt-1 text-sm text-gray-500">{ROLES[r].descripcion}</p>
          </div>
        ))}
      </section>

      <section className="card">
        <h2 className="text-base font-semibold text-gray-900">Usuarios</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-xs text-gray-500">
                <th className="px-3 py-3 font-medium">Usuario</th>
                <th className="px-3 py-3 font-medium">Rol</th>
                <th className="px-3 py-3 font-medium">Local</th>
                <th className="px-3 py-3 font-medium">Estado</th>
                <th className="px-3 py-3 font-medium"><span className="sr-only">Acciones</span></th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => (
                <FilaUsuario key={u.id} usuario={u} locales={locales} esYo={u.id === yo.id} />
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

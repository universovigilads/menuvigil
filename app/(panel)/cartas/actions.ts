'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { requireRol } from '@/lib/auth';
import { EDITAN_CARTAS } from '@/lib/cartas';

export type Cambio = {
  id: string; precio?: number; activo?: boolean; nombre?: string; descripcion?: string | null; categoria?: string;
  destacado?: boolean; maridaje?: string | null;
};
type Res = { ok?: string; error?: string };

function refrescar(slug: string) {
  revalidatePath(`/cartas/${slug}`);
  revalidatePath('/cartas');
}

/** Guarda cambios de la tabla (precio, nombre, descripción, categoría, visible). El historial lo registra la base. */
export async function guardarCambiosCarta(cartaId: string, slug: string, cambios: Cambio[]): Promise<Res> {
  await requireRol(EDITAN_CARTAS);
  if (!cambios.length) return { ok: 'Sin cambios.' };
  for (const c of cambios) {
    if (c.precio !== undefined && (!Number.isFinite(c.precio) || c.precio < 0)) return { error: 'Hay un precio inválido.' };
    if (c.nombre !== undefined && !c.nombre.trim()) return { error: 'Hay un producto sin nombre.' };
  }

  const supabase = await createClient();
  const errores: string[] = [];
  for (let i = 0; i < cambios.length; i += 20) {
    const res = await Promise.all(
      cambios.slice(i, i + 20).map((c) => {
        const datos: Record<string, unknown> = {};
        if (c.precio !== undefined) datos.precio = Math.round(c.precio * 100) / 100;
        if (c.activo !== undefined) datos.activo = c.activo;
        if (c.nombre !== undefined) datos.nombre = c.nombre.trim();
        if (c.descripcion !== undefined) datos.descripcion = c.descripcion?.trim() || null;
        if (c.categoria !== undefined) datos.categoria = c.categoria.trim() || 'Otros';
        if (c.destacado !== undefined) datos.destacado = c.destacado;
        if (c.maridaje !== undefined) datos.maridaje = c.maridaje?.trim() || null;
        return supabase.from('carta_productos').update(datos).eq('id', c.id).eq('carta_id', cartaId).select('id');
      }),
    );
    res.forEach((r) => {
      if (r.error) errores.push(r.error.message);
      else if (!r.data?.length) errores.push('sin permiso');
    });
  }
  if (errores.length) return { error: `No se pudieron guardar ${errores.length} cambio(s): ${errores[0]}` };

  await supabase.from('actividad').insert({ modulo: 'cartas', accion: 'actualizó la lista', detalle: `${slug} · ${cambios.length} cambio(s)` });
  refrescar(slug);
  return { ok: `${cambios.length} cambio${cambios.length === 1 ? '' : 's'} guardado${cambios.length === 1 ? '' : 's'}.` };
}

/** Agrega un producto con el próximo ID libre de la carta (ej. BUR-0061). */
export async function crearProducto(
  cartaId: string,
  slug: string,
  datos: { categoria: string; nombre: string; descripcion: string; precio: number; imagen?: string | null },
): Promise<Res & { codigo?: string }> {
  await requireRol(EDITAN_CARTAS);
  if (!datos.nombre.trim()) return { error: 'Completá el nombre.' };
  if (!Number.isFinite(datos.precio) || datos.precio < 0) return { error: 'Precio inválido.' };
  const categoria = datos.categoria.trim() || 'Otros';

  const supabase = await createClient();
  const { data: codigo, error: e1 } = await supabase.rpc('siguiente_codigo', { p_carta: cartaId });
  if (e1 || !codigo) return { error: 'No se pudo asignar el ID: ' + (e1?.message ?? '') };

  // Lo ubica al final de su categoría
  const { data: ult } = await supabase
    .from('carta_productos')
    .select('orden')
    .eq('carta_id', cartaId)
    .eq('categoria', categoria)
    .order('orden', { ascending: false })
    .limit(1);
  const { data: max } = await supabase.from('carta_productos').select('orden').eq('carta_id', cartaId).order('orden', { ascending: false }).limit(1);
  const orden = (ult?.[0]?.orden ?? max?.[0]?.orden ?? 0) as number;

  const { error } = await supabase.from('carta_productos').insert({
    carta_id: cartaId,
    codigo,
    categoria,
    nombre: datos.nombre.trim(),
    descripcion: datos.descripcion.trim() || null,
    precio: Math.round(datos.precio * 100) / 100,
    imagen: datos.imagen ?? null,
    orden,
  });
  if (error) return { error: 'No se pudo agregar: ' + error.message };

  await supabase.from('actividad').insert({ modulo: 'cartas', accion: 'agregó producto', detalle: `${codigo} · ${datos.nombre.trim()}` });
  refrescar(slug);
  return { ok: `Agregado ${codigo}.`, codigo: codigo as string };
}

export async function eliminarProducto(id: string, slug: string): Promise<Res> {
  await requireRol(EDITAN_CARTAS);
  const supabase = await createClient();
  const { data, error } = await supabase.from('carta_productos').delete().eq('id', id).select('codigo, nombre');
  if (error) return { error: 'No se pudo eliminar: ' + error.message };
  if (!data?.length) return { error: 'No se encontró el producto o no tenés permiso.' };
  await supabase.from('actividad').insert({ modulo: 'cartas', accion: 'eliminó producto', detalle: `${data[0].codigo} · ${data[0].nombre}` });
  refrescar(slug);
  return { ok: 'Eliminado.' };
}

/** Elimina varios productos de una vez (selección con check en la tabla). */
export async function eliminarProductos(ids: string[], slug: string): Promise<Res> {
  await requireRol(EDITAN_CARTAS);
  const lista = ids.filter((x) => typeof x === 'string').slice(0, 1000);
  if (!lista.length) return { error: 'No hay productos seleccionados.' };
  const supabase = await createClient();
  const { data, error } = await supabase.from('carta_productos').delete().in('id', lista).select('codigo');
  if (error) return { error: 'No se pudo eliminar: ' + error.message };
  if (!data?.length) return { error: 'No se encontraron los productos o no tenés permiso.' };
  const codigos = data.map((d) => d.codigo as string);
  await supabase.from('actividad').insert({ modulo: 'cartas', accion: `eliminó ${data.length} producto${data.length === 1 ? '' : 's'}`, detalle: codigos.slice(0, 12).join(', ') + (codigos.length > 12 ? '…' : '') });
  refrescar(slug);
  return { ok: `${data.length} producto${data.length === 1 ? ' eliminado' : 's eliminados'}.` };
}

export async function actualizarFoto(id: string, slug: string, url: string | null): Promise<Res> {
  await requireRol(EDITAN_CARTAS);
  const supabase = await createClient();
  const { error } = await supabase.from('carta_productos').update({ imagen: url }).eq('id', id);
  if (error) return { error: 'No se pudo guardar la foto: ' + error.message };
  refrescar(slug);
  return { ok: 'Foto actualizada.' };
}

/**
 * Publica la carta online con los precios actuales. Es lo que ve el cliente al escanear el QR.
 * El QR no cambia nunca; lo que cambia es el contenido publicado.
 */
export async function publicarCarta(cartaId: string, slug: string): Promise<Res & { version?: number }> {
  await requireRol(EDITAN_CARTAS);
  const supabase = await createClient();
  const [{ data: carta }, { data: prods }, { data: ult }] = await Promise.all([
    supabase.from('cartas').select('nombre, wifi_red, wifi_clave, url_resena, instagram, carta_locales(local:locales(nombre))').eq('id', cartaId).maybeSingle(),
    supabase
      .from('carta_productos')
      .select('codigo, categoria, nombre, descripcion, precio, imagen, destacado, maridaje')
      .eq('carta_id', cartaId)
      .eq('activo', true)
      .order('orden')
      .limit(3000),
    supabase.from('carta_publicaciones').select('version').eq('carta_id', cartaId).order('version', { ascending: false }).limit(1),
  ]);
  if (!carta) return { error: 'Carta no encontrada.' };
  const c = carta as unknown as {
    nombre: string; wifi_red: string | null; wifi_clave: string | null; url_resena: string | null; instagram: string | null;
    carta_locales: { local: { nombre: string } | null }[];
  };
  const version = ((ult?.[0]?.version as number | undefined) ?? 0) + 1;
  const contenido = {
    carta: c.nombre,
    locales: c.carta_locales.map((x) => x.local?.nombre).filter(Boolean),
    productos: (prods ?? []).map((p) => ({ ...p, precio: Number(p.precio) })),
    pie: { wifi_red: c.wifi_red, wifi_clave: c.wifi_clave, url_resena: c.url_resena, instagram: c.instagram },
  };
  const { error } = await supabase.from('carta_publicaciones').insert({ carta_id: cartaId, version, contenido });
  if (error) return { error: 'No se pudo publicar: ' + error.message };

  await supabase.from('actividad').insert({ modulo: 'cartas', accion: 'publicó carta online', detalle: `${slug} · versión ${version}` });
  revalidatePath(`/menu/${slug}`);
  refrescar(slug);
  return { ok: `Carta online actualizada (versión ${version}).`, version };
}

/** Cambia qué producto toma cada precio de la carta impresa. */
export async function vincularPrecio(slotId: string, productoId: string | null, slug: string): Promise<Res> {
  await requireRol(EDITAN_CARTAS);
  const supabase = await createClient();
  const { error } = await supabase.from('plantilla_precios').update({ producto_id: productoId }).eq('id', slotId);
  if (error) return { error: error.message };
  revalidatePath(`/cartas/${slug}`, 'layout');
  return { ok: 'Vinculado.' };
}

/** Datos del pie de la carta online (Wi-Fi, reseña, Instagram). Se ven después de publicar. */
export async function guardarDatosOnline(
  cartaId: string,
  slug: string,
  datos: { wifi_red: string; wifi_clave: string; url_resena: string; instagram: string },
): Promise<Res> {
  await requireRol(EDITAN_CARTAS);
  const limpio = (v: string) => v.trim() || null;
  if (datos.url_resena.trim() && !/^https?:\/\//.test(datos.url_resena.trim())) return { error: 'El link de reseña tiene que empezar con https://' };
  const supabase = await createClient();
  const { error } = await supabase
    .from('cartas')
    .update({ wifi_red: limpio(datos.wifi_red), wifi_clave: limpio(datos.wifi_clave), url_resena: limpio(datos.url_resena), instagram: limpio(datos.instagram) })
    .eq('id', cartaId);
  if (error) return { error: 'No se pudo guardar: ' + error.message };
  refrescar(slug);
  return { ok: 'Datos guardados. Se ven en la carta online al publicar.' };
}

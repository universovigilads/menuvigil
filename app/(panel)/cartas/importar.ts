'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { requireRol } from '@/lib/auth';
import { EDITAN_CARTAS } from '@/lib/cartas';
import { leerPlanilla, numeroDePlanilla, type Hoja } from '@/lib/planilla';
import { crearProducto, guardarCambiosCarta, type Cambio } from './actions';

export type CambioImport = {
  id: string; codigo: string; nombre: string;
  precio?: [number, number]; nombreNuevo?: string; descripcion?: [string | null, string | null]; activo?: [boolean, boolean];
};
export type NuevoImport = { categoria: string; nombre: string; descripcion: string; precio: number };
export type Previa = {
  importacionId: string; hoja: string; filas: number;
  cambios: CambioImport[]; nuevos: NuevoImport[]; noEncontrados: string[]; ausentes: { codigo: string; nombre: string }[];
};

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

function columnas(cab: string[]) {
  const idx = (pred: (h: string) => boolean) => cab.findIndex((h) => pred(norm(h)));
  return {
    id: idx((h) => h === 'id' || h === 'codigo' || h === 'cod'),
    nombre: idx((h) => h === 'producto' || h === 'nombre'),
    descripcion: idx((h) => h.startsWith('descrip')),
    precio: idx((h) => h.startsWith('precio')),
    categoria: idx((h) => h.startsWith('categor')),
    visible: idx((h) => h === 'visible' || h === 'activo'),
  };
}

/** Elige la hoja que más IDs de esta carta tiene (sirve el Excel con todas las cartas). */
function elegirHoja(hojas: Hoja[], prefijo: string) {
  let mejor: { hoja: Hoja; fila: number; col: ReturnType<typeof columnas>; puntos: number } | null = null;
  for (const hoja of hojas) {
    for (let f = 0; f < Math.min(10, hoja.filas.length); f++) {
      const col = columnas(hoja.filas[f]);
      if (col.precio < 0 || (col.id < 0 && col.nombre < 0)) continue;
      const puntos = hoja.filas.slice(f + 1).filter((r) => (r[col.id] ?? '').toUpperCase().startsWith(prefijo + '-')).length;
      if (!mejor || puntos > mejor.puntos) mejor = { hoja, fila: f, col, puntos };
      break;
    }
  }
  return mejor;
}

export async function previsualizarImportacion(cartaId: string, formData: FormData): Promise<{ error?: string; previa?: Previa }> {
  await requireRol(EDITAN_CARTAS);
  const archivo = formData.get('archivo');
  if (!(archivo instanceof File) || archivo.size === 0) return { error: 'Elegí un archivo .xlsx o .csv.' };
  if (archivo.size > 8 * 1024 * 1024) return { error: 'El archivo es muy grande (máx. 8 MB).' };

  const supabase = await createClient();
  const [{ data: carta }, { data: prods }] = await Promise.all([
    supabase.from('cartas').select('prefijo').eq('id', cartaId).maybeSingle(),
    supabase.from('carta_productos').select('id, codigo, nombre, descripcion, precio, activo').eq('carta_id', cartaId).limit(5000),
  ]);
  if (!carta) return { error: 'Carta no encontrada.' };

  let hojas: Hoja[];
  try {
    hojas = leerPlanilla(new Uint8Array(await archivo.arrayBuffer()), archivo.name);
  } catch (e) {
    return { error: 'No se pudo leer el archivo: ' + (e as Error).message };
  }
  const elegida = elegirHoja(hojas, String(carta.prefijo ?? ''));
  if (!elegida) return { error: 'No encontré una fila de títulos con las columnas "ID" y "Precio".' };
  const { hoja, fila, col } = elegida;

  type Prod = { id: string; codigo: string; nombre: string; descripcion: string | null; precio: number; activo: boolean };
  const lista = (prods ?? []) as Prod[];
  const porCodigo = new Map<string, Prod>(lista.map((p) => [String(p.codigo).toUpperCase(), p]));
  const vistos = new Set<string>();
  const cambios: CambioImport[] = [];
  const nuevos: NuevoImport[] = [];
  const noEncontrados: string[] = [];
  let filas = 0;

  for (const r of hoja.filas.slice(fila + 1)) {
    const codigo = (col.id >= 0 ? r[col.id] ?? '' : '').trim().toUpperCase();
    const nombre = col.nombre >= 0 ? (r[col.nombre] ?? '').trim() : '';
    const precio = numeroDePlanilla(r[col.precio] ?? '');
    if (!codigo && !nombre) continue;
    filas++;
    if (!codigo) {
      if (nombre && Number.isFinite(precio)) {
        nuevos.push({ nombre, precio, descripcion: col.descripcion >= 0 ? (r[col.descripcion] ?? '').trim() : '', categoria: col.categoria >= 0 ? (r[col.categoria] ?? '').trim() : '' });
      }
      continue;
    }
    const p = porCodigo.get(codigo);
    if (!p) { noEncontrados.push(codigo); continue; }
    vistos.add(codigo);
    const c: CambioImport = { id: p.id, codigo, nombre: p.nombre };
    if (Number.isFinite(precio) && Math.round(precio * 100) !== Math.round(Number(p.precio) * 100)) c.precio = [Number(p.precio), precio];
    if (nombre && nombre !== p.nombre) c.nombreNuevo = nombre;
    if (col.descripcion >= 0) {
      const d = (r[col.descripcion] ?? '').trim() || null;
      if (d !== (p.descripcion ?? null)) c.descripcion = [p.descripcion ?? null, d];
    }
    if (col.visible >= 0 && (r[col.visible] ?? '').trim()) {
      const v = !/^(no|0|false|oculto)$/i.test((r[col.visible] ?? '').trim());
      if (v !== p.activo) c.activo = [p.activo, v];
    }
    if (c.precio || c.nombreNuevo || c.descripcion || c.activo) cambios.push(c);
  }
  const ausentes = lista
    .filter((p) => p.activo && !vistos.has(String(p.codigo).toUpperCase()))
    .map((p) => ({ codigo: p.codigo, nombre: p.nombre }));

  const { data: imp, error } = await supabase
    .from('importaciones')
    .insert({ carta_id: cartaId, archivo: archivo.name, diferencias: { hoja: hoja.nombre, filas, cambios, nuevos, noEncontrados, ausentes } })
    .select('id')
    .single();
  if (error || !imp) return { error: 'No se pudo preparar la importación: ' + (error?.message ?? '') };

  return { previa: { importacionId: imp.id, hoja: hoja.nombre, filas, cambios, nuevos, noEncontrados, ausentes } };
}

/** Aplica lo que se previsualizó (se lee de la base, no del navegador). */
export async function aplicarImportacion(importacionId: string, slug: string, ocultarAusentes: boolean): Promise<{ ok?: string; error?: string }> {
  await requireRol(EDITAN_CARTAS);
  const supabase = await createClient();
  const { data: imp } = await supabase.from('importaciones').select('id, carta_id, estado, diferencias').eq('id', importacionId).maybeSingle();
  if (!imp) return { error: 'Importación no encontrada.' };
  if (imp.estado !== 'pendiente') return { error: 'Esta importación ya se aplicó o se canceló.' };
  const d = imp.diferencias as { cambios: CambioImport[]; nuevos: NuevoImport[]; ausentes: { codigo: string }[] };

  const lista: Cambio[] = d.cambios.map((c) => ({
    id: c.id,
    ...(c.precio ? { precio: c.precio[1] } : {}),
    ...(c.nombreNuevo ? { nombre: c.nombreNuevo } : {}),
    ...(c.descripcion ? { descripcion: c.descripcion[1] } : {}),
    ...(c.activo ? { activo: c.activo[1] } : {}),
  }));
  if (ocultarAusentes && d.ausentes.length) {
    const { data: ps } = await supabase.from('carta_productos').select('id, codigo').eq('carta_id', imp.carta_id).in('codigo', d.ausentes.map((a) => a.codigo));
    for (const p of (ps ?? []) as { id: string }[]) lista.push({ id: p.id, activo: false });
  }
  if (lista.length) {
    const r = await guardarCambiosCarta(imp.carta_id, slug, lista);
    if (r.error) return r;
  }
  let agregados = 0;
  for (const n of d.nuevos) {
    const r = await crearProducto(imp.carta_id, slug, { ...n, categoria: n.categoria || 'Otros' });
    if (r.error) return { error: `Se aplicaron los cambios, pero falló al agregar "${n.nombre}": ${r.error}` };
    agregados++;
  }
  await supabase.from('importaciones').update({ estado: 'aplicada' }).eq('id', importacionId);
  revalidatePath(`/cartas/${slug}`);
  return { ok: `Importación aplicada: ${d.cambios.length} producto(s) actualizados${agregados ? `, ${agregados} nuevo(s)` : ''}${ocultarAusentes && d.ausentes.length ? `, ${d.ausentes.length} oculto(s)` : ''}.` };
}

export async function cancelarImportacion(importacionId: string): Promise<void> {
  await requireRol(EDITAN_CARTAS);
  const supabase = await createClient();
  await supabase.from('importaciones').update({ estado: 'cancelada' }).eq('id', importacionId).eq('estado', 'pendiente');
}

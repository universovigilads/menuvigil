'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { requireRol } from '@/lib/auth';
import { parseMonto, soloDigitos } from '@/lib/giftcards';
import { EDITAN_GIFT_CARDS } from '@/lib/roles';

export type EstadoGiftCard = { error?: string; ok?: string } | undefined;

const FECHA = /^\d{4}-\d{2}-\d{2}$/;

type DatosGC = { titular: string; dni: string; monto: number; local_id: string; comprada_el: string; vence: string; comprador: string | null };

function leerDatos(formData: FormData): DatosGC | { error: string } {
  const titular = String(formData.get('titular') ?? '').trim().replace(/\s+/g, ' ');
  const dni = soloDigitos(String(formData.get('dni') ?? ''));
  const monto = parseMonto(String(formData.get('monto') ?? ''));
  const local_id = String(formData.get('local_id') ?? '');
  const comprada_el = String(formData.get('comprada_el') ?? '');
  const vence = String(formData.get('vence') ?? '');
  const comprador = String(formData.get('comprador') ?? '').trim() || null;

  if (titular.length < 3) return { error: 'Completá el nombre del titular.' };
  if (dni.length < 6 || dni.length > 9) return { error: 'El DNI debe tener entre 6 y 9 números.' };
  if (!Number.isFinite(monto) || monto <= 0) return { error: 'El monto tiene que ser mayor a cero.' };
  if (!local_id) return { error: 'Elegí el local donde se puede usar.' };
  if (!FECHA.test(comprada_el) || !FECHA.test(vence)) return { error: 'Revisá las fechas.' };
  if (vence < comprada_el) return { error: 'El vencimiento no puede ser anterior a la fecha de compra.' };
  return { titular, dni, monto, local_id, comprada_el, vence, comprador };
}

export async function crearGiftCard(_prev: EstadoGiftCard, formData: FormData): Promise<EstadoGiftCard> {
  const perfil = await requireRol(EDITAN_GIFT_CARDS);
  const datos = leerDatos(formData);
  if ('error' in datos) return datos;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('gift_cards')
    .insert({ ...datos, creado_por: perfil.id })
    .select('codigo')
    .single();
  if (error || !data) return { error: 'No se pudo guardar la gift card. ' + (error?.message ?? '') };

  await supabase.from('actividad').insert({ modulo: 'gift_cards', accion: 'cargó', detalle: `${data.codigo} · ${datos.titular}` });
  revalidatePath('/gift-cards');
  revalidatePath('/panel');
  redirect(`/gift-cards/${data.codigo}?nueva=1`);
}

export async function actualizarGiftCard(_prev: EstadoGiftCard, formData: FormData): Promise<EstadoGiftCard> {
  await requireRol(EDITAN_GIFT_CARDS);
  const codigo = String(formData.get('codigo') ?? '').toUpperCase();
  const datos = leerDatos(formData);
  if ('error' in datos) return datos;

  const supabase = await createClient();
  const { data, error } = await supabase.from('gift_cards').update(datos).eq('codigo', codigo).select('codigo');
  if (error) return { error: 'No se pudo guardar. ' + error.message };
  if (!data?.length) return { error: 'No se encontró la gift card o no tenés permiso para editarla.' };

  await supabase.from('actividad').insert({ modulo: 'gift_cards', accion: 'editó', detalle: `${codigo} · ${datos.titular}` });
  revalidatePath('/gift-cards', 'layout');
  revalidatePath('/panel');
  redirect(`/gift-cards/${codigo}?editada=1`);
}

export async function eliminarGiftCard(_prev: EstadoGiftCard, formData: FormData): Promise<EstadoGiftCard> {
  await requireRol(EDITAN_GIFT_CARDS);
  const codigo = String(formData.get('codigo') ?? '').toUpperCase();
  const supabase = await createClient();
  const { data, error } = await supabase.from('gift_cards').delete().eq('codigo', codigo).select('codigo');
  if (error) return { error: 'No se pudo eliminar. ' + error.message };
  if (!data?.length) return { error: 'No se encontró la gift card o no tenés permiso.' };

  await supabase.from('actividad').insert({ modulo: 'gift_cards', accion: 'eliminó', detalle: codigo });
  revalidatePath('/gift-cards');
  revalidatePath('/panel');
  redirect('/gift-cards?eliminada=' + codigo);
}

/** Canje: la base valida local, vencimiento y que no esté canjeada. */
export async function canjearGiftCard(_prev: EstadoGiftCard, formData: FormData): Promise<EstadoGiftCard> {
  await requireRol(['admin', 'comercial', 'encargado']);
  const codigo = String(formData.get('codigo') ?? '').trim().toUpperCase();
  if (!codigo) return { error: 'Falta el código.' };

  const supabase = await createClient();
  const { error } = await supabase.rpc('canjear_gift_card', { p_codigo: codigo });
  if (error) return { error: error.message || 'No se pudo canjear.' };

  revalidatePath('/mi-local');
  revalidatePath('/gift-cards', 'layout');
  revalidatePath('/panel');
  return { ok: `${codigo} canjeada.` };
}

'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { requireRol } from '@/lib/auth';
import { parseMonto, soloDigitos } from '@/lib/giftcards';

export type EstadoGiftCard = { error?: string; ok?: string } | undefined;

const FECHA = /^\d{4}-\d{2}-\d{2}$/;

export async function crearGiftCard(_prev: EstadoGiftCard, formData: FormData): Promise<EstadoGiftCard> {
  const perfil = await requireRol(['admin', 'comercial']);

  const titular = String(formData.get('titular') ?? '').trim().replace(/\s+/g, ' ');
  const dni = soloDigitos(String(formData.get('dni') ?? ''));
  const monto = parseMonto(String(formData.get('monto') ?? ''));
  const localId = String(formData.get('local_id') ?? '');
  const compradaEl = String(formData.get('comprada_el') ?? '');
  const vence = String(formData.get('vence') ?? '');
  const comprador = String(formData.get('comprador') ?? '').trim() || null;

  if (titular.length < 3) return { error: 'Completá el nombre del titular.' };
  if (dni.length < 6 || dni.length > 9) return { error: 'El DNI debe tener entre 6 y 9 números.' };
  if (!Number.isFinite(monto) || monto <= 0) return { error: 'El monto tiene que ser mayor a cero.' };
  if (!localId) return { error: 'Elegí el local donde se puede usar.' };
  if (!FECHA.test(compradaEl) || !FECHA.test(vence)) return { error: 'Revisá las fechas.' };
  if (vence < compradaEl) return { error: 'El vencimiento no puede ser anterior a la fecha de compra.' };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('gift_cards')
    .insert({ titular, dni, monto, local_id: localId, comprada_el: compradaEl, vence, comprador, creado_por: perfil.id })
    .select('codigo')
    .single();

  if (error || !data) return { error: 'No se pudo guardar la gift card. ' + (error?.message ?? '') };

  await supabase.from('actividad').insert({ modulo: 'gift_cards', accion: 'cargó', detalle: `${data.codigo} · ${titular}` });
  revalidatePath('/gift-cards');
  revalidatePath('/panel');
  redirect(`/gift-cards/${data.codigo}?nueva=1`);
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

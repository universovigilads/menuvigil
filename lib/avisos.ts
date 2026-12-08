import { createClient } from '@/lib/supabase/server';
import { hoyAR, sumarDias } from '@/lib/auth';
import type { Rol } from '@/lib/roles';

/** Un aviso tiene una clave estable: si cambia la situación (ej. la carta se vuelve a editar), es un aviso nuevo. */
export type Aviso = { clave: string; texto: string; href: string; tono: 'warning' | 'error' | 'brand'; fecha: string; visto: boolean };
export type CartaPendiente = { nombre: string; slug: string; actualizada_en: string | null };

const pesos = (n: number) => '$ ' + Math.round(n).toLocaleString('es-AR');
const dm = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

/** Cartas cuya lista cambió después de la última publicación online (o que nunca se publicaron). */
export async function cartasSinPublicar(): Promise<CartaPendiente[]> {
  const supabase = await createClient();
  const { data } = await supabase.from('cartas').select('nombre, slug, actualizada_en, carta_publicaciones(creado_en)').order('orden');
  return ((data ?? []) as unknown as (CartaPendiente & { carta_publicaciones: { creado_en: string }[] })[])
    .filter((c) => {
      const ultima = c.carta_publicaciones.map((p) => p.creado_en).sort().pop();
      return !ultima || (c.actualizada_en !== null && c.actualizada_en > ultima);
    })
    .map(({ nombre, slug, actualizada_en }) => ({ nombre, slug, actualizada_en }));
}

type GC = { codigo: string; titular: string; monto: number; vence: string };

/** Todos los avisos del usuario según su rol, con fecha y si ya los vio. La base filtra por local al usuario de local. */
export async function avisosPara(rol: Rol): Promise<Aviso[]> {
  const supabase = await createClient();
  const hoy = hoyAR();
  const avisos: Omit<Aviso, 'visto'>[] = [];

  if (rol === 'admin' || rol === 'comercial' || rol === 'encargado') {
    const gc = () => supabase.from('gift_cards').select('codigo, titular, monto, vence').is('canjeada_en', null).limit(200);
    const [{ data: porVencer }, { data: vencidas }] = await Promise.all([
      gc().gte('vence', hoy).lte('vence', sumarDias(hoy, 7)).order('vence'),
      // Vencidas en los últimos 30 días (las más viejas ya no son novedad)
      rol === 'encargado' ? Promise.resolve({ data: [] as GC[] }) : gc().lt('vence', hoy).gte('vence', sumarDias(hoy, -30)).order('vence', { ascending: false }),
    ]);
    for (const g of (porVencer ?? []) as GC[]) {
      avisos.push({ clave: `gc-vence:${g.codigo}`, texto: `Gift card ${g.codigo} (${g.titular}, ${pesos(g.monto)}) ${g.vence === hoy ? 'vence hoy' : `vence el ${dm(g.vence)}`}`, href: `/gift-cards/${g.codigo}`, tono: 'warning', fecha: g.vence });
    }
    for (const g of (vencidas ?? []) as GC[]) {
      avisos.push({ clave: `gc-vencida:${g.codigo}`, texto: `Gift card ${g.codigo} (${g.titular}, ${pesos(g.monto)}) venció el ${dm(g.vence)} sin canjear`, href: `/gift-cards/${g.codigo}`, tono: 'error', fecha: g.vence });
    }
  }

  if (rol === 'admin' || rol === 'cartas') {
    for (const c of await cartasSinPublicar()) {
      avisos.push({ clave: `carta:${c.slug}:${c.actualizada_en ?? ''}`, texto: `${c.nombre}: hay cambios sin publicar en la carta online`, href: `/cartas/${c.slug}`, tono: 'brand', fecha: c.actualizada_en ?? hoy });
    }
  }

  // Si la tabla de vistos todavía no existe (migración 0009 sin correr), todo figura como no visto.
  const vistos = new Set<string>();
  if (avisos.length) {
    const { data } = await supabase.from('avisos_vistos').select('clave').in('clave', avisos.map((a) => a.clave));
    for (const v of data ?? []) vistos.add(v.clave as string);
  }
  return avisos
    .map((a) => ({ ...a, visto: vistos.has(a.clave) }))
    .sort((a, b) => Number(a.visto) - Number(b.visto) || b.fecha.localeCompare(a.fecha));
}

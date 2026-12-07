import { createClient } from '@/lib/supabase/server';
import { hoyAR, sumarDias } from '@/lib/auth';
import type { Rol } from '@/lib/roles';

export type Aviso = { texto: string; href: string; tono: 'warning' | 'error' | 'brand' };
export type CartaPendiente = { nombre: string; slug: string };

/** Cartas cuya lista cambió después de la última publicación online (o que nunca se publicaron). */
export async function cartasSinPublicar(): Promise<CartaPendiente[]> {
  const supabase = await createClient();
  const { data } = await supabase.from('cartas').select('nombre, slug, actualizada_en, carta_publicaciones(creado_en)').order('orden');
  return ((data ?? []) as unknown as { nombre: string; slug: string; actualizada_en: string | null; carta_publicaciones: { creado_en: string }[] }[])
    .filter((c) => {
      const ultima = c.carta_publicaciones.map((p) => p.creado_en).sort().pop();
      return !ultima || (c.actualizada_en !== null && c.actualizada_en > ultima);
    })
    .map(({ nombre, slug }) => ({ nombre, slug }));
}

/** Avisos de la campanita según el rol. La base ya filtra por local al usuario de local. */
export async function avisosPara(rol: Rol): Promise<Aviso[]> {
  const supabase = await createClient();
  const hoy = hoyAR();
  const avisos: Aviso[] = [];

  if (rol === 'admin' || rol === 'comercial' || rol === 'encargado') {
    const gc = () => supabase.from('gift_cards').select('id', { count: 'exact', head: true }).is('canjeada_en', null);
    const [{ count: porVencer }, { count: vencidas }] = await Promise.all([
      gc().gte('vence', hoy).lte('vence', sumarDias(hoy, 7)),
      rol === 'encargado' ? Promise.resolve({ count: 0 }) : gc().lt('vence', hoy),
    ]);
    if (porVencer) avisos.push({ texto: `${porVencer} gift card${porVencer === 1 ? ' vence' : 's vencen'} en los próximos 7 días`, href: '/gift-cards?estado=por_vencer', tono: 'warning' });
    if (vencidas) avisos.push({ texto: `${vencidas} gift card${vencidas === 1 ? '' : 's'} vencida${vencidas === 1 ? '' : 's'} sin canjear`, href: '/gift-cards?estado=vencida', tono: 'error' });
  }

  if (rol === 'admin' || rol === 'cartas') {
    const pendientes = await cartasSinPublicar();
    for (const c of pendientes.slice(0, 5)) {
      avisos.push({ texto: `${c.nombre}: hay cambios sin publicar en la carta online`, href: `/cartas/${c.slug}`, tono: 'brand' });
    }
    if (pendientes.length > 5) avisos.push({ texto: `Y ${pendientes.length - 5} carta(s) más sin publicar`, href: '/cartas', tono: 'brand' });
  }
  return avisos;
}

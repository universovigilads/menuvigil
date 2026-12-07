import type { Tono } from '@/components/ui';

export type EstadoGC = 'vigente' | 'por_vencer' | 'vencida' | 'canjeada';

export const ESTADO_GC: Record<EstadoGC, { label: string; tono: Tono }> = {
  vigente: { label: 'Vigente', tono: 'success' },
  por_vencer: { label: 'Vence pronto', tono: 'warning' },
  vencida: { label: 'Vencida', tono: 'error' },
  canjeada: { label: 'Canjeada', tono: 'gray' },
};

/** Estado según la fecha de hoy (YYYY-MM-DD, hora Argentina). "Vence pronto" = 7 días o menos. */
export function estadoGC(g: { vence: string; canjeada_en: string | null }, hoy: string, en7: string): EstadoGC {
  if (g.canjeada_en) return 'canjeada';
  if (g.vence < hoy) return 'vencida';
  if (g.vence <= en7) return 'por_vencer';
  return 'vigente';
}

/** "50.000", "$ 50000", "50000,50" → número */
export function parseMonto(v: string): number {
  const limpio = v.replace(/[\s$]/g, '').replace(/\./g, '').replace(',', '.');
  const n = Number(limpio);
  return Number.isFinite(n) ? n : NaN;
}

export function soloDigitos(v: string): string {
  return v.replace(/\D/g, '');
}

/** Fecha y hora en Argentina: dd/mm/aaaa hh:mm */
export function fechaHora(iso: string | null | undefined): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('es-AR', {
    timeZone: 'America/Argentina/Buenos_Aires',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

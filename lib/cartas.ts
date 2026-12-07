import type { Rol } from '@/lib/roles';

/** Roles que editan precios de las cartas. */
export const EDITAN_CARTAS: Rol[] = ['admin', 'cartas'];

export type Producto = {
  id: string;
  codigo: string;
  categoria: string | null;
  nombre: string;
  descripcion: string | null;
  precio: number;
  activo: boolean;
  orden: number;
};

/** 28900 → "$ 28.900" */
export function precioTexto(n: number | string): string {
  const v = Math.round(Number(n) * 100) / 100;
  const [ent, dec] = v.toFixed(2).split('.');
  const conPuntos = ent.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `$ ${conPuntos}${dec !== '00' ? ',' + dec : ''}`;
}

/** Agrupa productos por categoría respetando el orden original. */
export function porCategoria<T extends { categoria: string | null }>(lista: T[]): [string, T[]][] {
  const mapa = new Map<string, T[]>();
  for (const p of lista) {
    const c = p.categoria ?? 'Sin categoría';
    if (!mapa.has(c)) mapa.set(c, []);
    mapa.get(c)!.push(p);
  }
  return [...mapa.entries()];
}

/** Precio para la carta impresa: 34800 → "$34.800", respetando si el original lleva espacio después del $. */
export function formatoPrecioImpreso(precio: number, original: string): string {
  const miles = String(Math.round(precio)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (/^\$\s/.test(original) ? '$ ' : '$') + miles;
}

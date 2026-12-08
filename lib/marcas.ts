/**
 * Logo y color de tarjeta por local.
 * Los logos están en /public/logos/marcas (versión blanca, para fondo oscuro).
 */
export type Marca = { logo: string; w: number; h: number; fondo: string; acento: string; nombre: string; carta: TemaCarta };

/**
 * Colores de la carta online (QR) de cada marca: fondo papel claro, color de marca para el logo,
 * la categoría activa y los precios. Los logos blancos se tiñen con el color de marca. `serif` usa la tipografía clásica; si no, la moderna.
 */
export type TemaCarta = { papel: string; tarjeta: string; tinta: string; marca: string; precio: string; serif: boolean; logoOriginal?: boolean };
const T = (papel: string, marca: string, precio = marca, serif = true, tarjeta = '#FFFDFA', tinta = '#2A2522'): TemaCarta => ({ papel, tarjeta, tinta, marca, precio, serif });
export const TEMA_NEUTRO = T('#F6F3EE', '#2A2522');
const TEMAS: Record<string, TemaCarta> = {
  chachingo: T('#F3F0EA', '#1F1D1B', '#B4532A', false, '#FFFFFF', '#1F1D1B'),
  katsu: T('#FAF4F1', '#A3313A', '#A3313A', false, '#FFFFFF', '#2B1D1E'),
  // El logo de Bur 22 es a color: se muestra tal cual en lugar de teñirlo
  bur22: { ...T('#F2F1F0', '#3A3839', '#BC1725', false, '#FFFFFF', '#262425'), logoOriginal: true },
  bistro: T('#F5EFE6', '#26221E', '#8A6A3E', true, '#FFFDF8', '#26221E'),
  republica: T('#F1F4F6', '#0F5071', '#0F5071', true, '#FFFFFF', '#14222B'),
  vwc: T('#F6F0EA', '#6B1E2B', '#7A2232', true, '#FFFCF9', '#2A1E20'),
  chipiron: T('#F2F3F6', '#323C54', '#C64A2C', false, '#FFFFFF', '#1E2433'),
};

const M = (nombre: string, archivo: string, w: number, h: number, fondo: string, acento = 'rgba(255,255,255,0.12)', tema = 'neutro'): Marca => ({
  nombre,
  carta: TEMAS[tema] ?? TEMA_NEUTRO,
  logo: `/logos/marcas/${archivo}.png`,
  w,
  h,
  fondo,
  acento,
});

const CHACHINGO = '#1F1D1B';

/** Color de la tarjeta cuando todavía no se eligió un local (sin logo). */
export const FONDO_NEUTRO = { fondo: '#101828', acento: 'rgba(255,255,255,0.08)' };

const MARCAS: [RegExp, Marca][] = [
  [/chachingo.*ar[ií]stides/, M('Chachingo Arístides', 'chachingo-aristides', 480, 200, CHACHINGO, undefined, 'chachingo')],
  [/chachingo.*dalvi[aá]n/, M('Chachingo Dalvián', 'chachingo-dalvian', 481, 200, CHACHINGO, undefined, 'chachingo')],
  [/chachingo.*palmares/, M('Chachingo Palmares', 'chachingo-palmares', 480, 200, CHACHINGO, undefined, 'chachingo')],
  [/chachingo.*circuito/, M('Chachingo Circuito', 'chachingo-circuito', 480, 200, CHACHINGO, undefined, 'chachingo')],
  [/chachingo.*luj[aá]n/, M('Chachingo Luján', 'chachingo-lujan', 480, 200, CHACHINGO, undefined, 'chachingo')],
  [/chachingo.*f[aá]brica/, M('Chachingo Fábrica', 'chachingo-fabrica', 480, 200, CHACHINGO, undefined, 'chachingo')],
  [/katsu/, M('Katsu Roll', 'katsu', 646, 200, '#A3313A', undefined, 'katsu')],
  [/bur\s*22/, M('Bur 22', 'bur22', 366, 200, '#3A3839', 'rgba(188,23,37,0.35)', 'bur22')],
  [/bistr[oó]|casa vigil palmares/, M('Casa Vigil Bistró', 'bistro-cv', 348, 200, '#26221E', 'rgba(175,147,108,0.25)', 'bistro')],
  [/rep[uú]blica/, M('República Palmares', 'republica-palmares', 352, 200, '#0F5071', undefined, 'republica')],
  [/^planta (1|uno)/, M('Vigil Wine Club Planta Uno', 'vwc-planta-uno', 212, 200, '#3A1118', 'rgba(175,147,108,0.35)', 'vwc')],
  [/cantina/, M('La Cantina del Chipirón', 'cantina-chipiron', 567, 200, '#323C54', 'rgba(220,90,54,0.35)', 'chipiron')],
  [/chipir[oó]n/, M('Chipirón', 'chipiron', 241, 200, '#323C54', 'rgba(220,90,54,0.35)', 'chipiron')],
  [/wine club|vwc|casa vigil aeropuerto/, M('Vigil Wine Club', 'vwc-aeropuerto', 212, 200, '#3A1118', 'rgba(175,147,108,0.35)', 'vwc')],
];

/** Devuelve la marca según el nombre del local, o null si no hay local (o no tiene logo cargado). */
export function marcaDeLocal(nombreLocal?: string | null): Marca | null {
  if (!nombreLocal) return null;
  const n = nombreLocal.toLowerCase();
  return MARCAS.find(([re]) => re.test(n))?.[1] ?? null;
}

/** Marca de una carta: por su primer local asignado o, si no tiene, por el nombre de la carta. */
export function marcaDeCarta(nombreCarta: string, locales: string[] = []): Marca | null {
  for (const l of locales) {
    const m = marcaDeLocal(l);
    if (m) return m;
  }
  return marcaDeLocal(nombreCarta);
}

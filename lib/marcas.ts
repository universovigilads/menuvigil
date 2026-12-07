/**
 * Logo y color de tarjeta por local.
 * Los logos están en /public/logos/marcas (versión blanca, para fondo oscuro).
 */
export type Marca = { logo: string; w: number; h: number; fondo: string; acento: string; nombre: string };

const M = (nombre: string, archivo: string, w: number, h: number, fondo: string, acento = 'rgba(255,255,255,0.12)'): Marca => ({
  nombre,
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
  [/chachingo.*ar[ií]stides/, M('Chachingo Arístides', 'chachingo-aristides', 480, 200, CHACHINGO)],
  [/chachingo.*dalvi[aá]n/, M('Chachingo Dalvián', 'chachingo-dalvian', 481, 200, CHACHINGO)],
  [/chachingo.*palmares/, M('Chachingo Palmares', 'chachingo-palmares', 480, 200, CHACHINGO)],
  [/chachingo.*circuito/, M('Chachingo Circuito', 'chachingo-circuito', 480, 200, CHACHINGO)],
  [/chachingo.*luj[aá]n/, M('Chachingo Luján', 'chachingo-lujan', 480, 200, CHACHINGO)],
  [/chachingo.*f[aá]brica/, M('Chachingo Fábrica', 'chachingo-fabrica', 480, 200, CHACHINGO)],
  [/katsu/, M('Katsu Roll', 'katsu', 646, 200, '#A3313A')],
  [/bur\s*22/, M('Bur 22', 'bur22', 366, 200, '#3A3839', 'rgba(188,23,37,0.35)')],
  [/bistr[oó]|casa vigil palmares/, M('Casa Vigil Bistró', 'bistro-cv', 348, 200, '#26221E', 'rgba(175,147,108,0.25)')],
  [/rep[uú]blica/, M('República Palmares', 'republica-palmares', 352, 200, '#0F5071')],
  [/^planta (1|uno)/, M('Vigil Wine Club Planta Uno', 'vwc-planta-uno', 212, 200, '#3A1118', 'rgba(175,147,108,0.35)')],
  [/cantina/, M('La Cantina del Chipirón', 'cantina-chipiron', 567, 200, '#323C54', 'rgba(220,90,54,0.35)')],
  [/chipir[oó]n/, M('Chipirón', 'chipiron', 241, 200, '#323C54', 'rgba(220,90,54,0.35)')],
  [/wine club|vwc|casa vigil aeropuerto/, M('Vigil Wine Club', 'vwc-aeropuerto', 212, 200, '#3A1118', 'rgba(175,147,108,0.35)')],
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

/**
 * Logo y color de tarjeta por local.
 * Los logos están en /public/logos/marcas (versión blanca, para fondo oscuro).
 */
export type Marca = { logo: string; w: number; h: number; fondo: string; acento: string; nombre: string; carta: TemaCarta };

/** Tipografía de un elemento de la carta online (ver lib/fuentes.ts). */
export type Fuente = 'serif' | 'condensada' | 'impacto' | 'redonda' | 'marcador' | 'base';

/**
 * Estilo de la carta online (QR) de cada marca, tomado de su carta impresa.
 * La estructura es la misma para todas; cambian colores, tipografías y cómo se ven los títulos.
 */
export type TemaCarta = {
  papel: string; // color de fondo
  textura?: string; // fondo extra (degradés que imitan el papel de la carta impresa)
  oscuro?: boolean; // fondo oscuro: textos del fondo en blanco
  tarjeta: string; // fondo de cada producto
  tinta: string; // texto principal dentro de las tarjetas
  marca: string; // categoría activa y bordes
  marcaTexto?: string; // texto de la categoría activa (por defecto blanco)
  logo?: string; // color del logo (los logos blancos se tiñen); por defecto `marca`
  logoOriginal?: boolean; // el logo ya es a color: se muestra tal cual
  precio: string;
  precioPastilla?: boolean; // precio en etiqueta de color (Bur 22)
  categoria: 'linea' | 'centrada' | 'banda' | 'grande';
  colorCategoria?: string[]; // uno o varios colores que se van alternando por categoría
  fCategoria: Fuente;
  fNombre: Fuente;
  fPrecio: Fuente;
  mayus?: boolean; // nombres de productos en mayúsculas, como en la carta impresa
};

export const TEMA_NEUTRO: TemaCarta = {
  papel: '#F6F3EE', tarjeta: '#FFFDFA', tinta: '#2A2522', marca: '#2A2522', precio: '#2A2522',
  categoria: 'linea', fCategoria: 'base', fNombre: 'serif', fPrecio: 'serif',
};

const TEMAS: Record<string, TemaCarta> = {
  // Chachingo: fondo blanco marmolado, títulos redondos en azul, naranja, rojo y verde
  chachingo: {
    papel: '#F3F3F1',
    textura: 'radial-gradient(ellipse 60% 40% at 15% 20%, rgba(0,0,0,0.035), transparent 70%), radial-gradient(ellipse 50% 35% at 85% 65%, rgba(0,0,0,0.04), transparent 70%)',
    tarjeta: '#FFFFFF', tinta: '#141414', marca: '#1D5FA6', logo: '#141414', precio: '#141414',
    categoria: 'grande', colorCategoria: ['#1D5FA6', '#E8892B', '#E2562A', '#2E9A55'],
    fCategoria: 'redonda', fNombre: 'condensada', fPrecio: 'condensada', mayus: true,
  },
  // Katsu Roll: papel kraft con círculos rojos y títulos a mano
  katsu: {
    papel: '#E8DBC0',
    textura: 'radial-gradient(circle at 104% 0%, #C0272D 0 64px, transparent 65px), radial-gradient(circle at -4% 46%, #C0272D 0 34px, transparent 35px), radial-gradient(ellipse at 50% 50%, rgba(255,255,255,0.18), transparent 70%)',
    tarjeta: '#F5EDDC', tinta: '#1E1A17', marca: '#C0272D', logo: '#1E1A17', precio: '#1E1A17',
    categoria: 'grande', colorCategoria: ['#C0272D'],
    fCategoria: 'marcador', fNombre: 'condensada', fPrecio: 'condensada', mayus: true,
  },
  // Bur 22: rojo profundo, tarjetas blancas, títulos de impacto y precio en etiqueta roja
  bur22: {
    papel: '#8C1A1D', oscuro: true,
    textura: 'repeating-linear-gradient(160deg, rgba(0,0,0,0.07) 0 14px, transparent 14px 28px)',
    tarjeta: '#FFFFFF', tinta: '#1C1C1C', marca: '#F6D98B', marcaTexto: '#8C1A1D', logoOriginal: true,
    precio: '#C8202A', precioPastilla: true,
    categoria: 'grande', colorCategoria: ['#FFFFFF'],
    fCategoria: 'impacto', fNombre: 'impacto', fPrecio: 'impacto', mayus: true,
  },
  // Casa Vigil Bistró: gris perla, títulos dorados, sobrio
  bistro: {
    papel: '#EEECE8', tarjeta: '#FAF9F7', tinta: '#2A2826', marca: '#2A2826', logo: '#2A2826', precio: '#2A2826',
    categoria: 'linea', colorCategoria: ['#B08A4D'],
    fCategoria: 'condensada', fNombre: 'base', fPrecio: 'base',
  },
  // República Patisserie: papel rosado marmolado, azul petróleo y tipografía clásica
  republica: {
    papel: '#F5EFEB',
    textura: 'radial-gradient(ellipse 70% 45% at 20% 10%, #FAF6F3, transparent 70%), radial-gradient(ellipse 60% 40% at 80% 70%, #EEE2DD, transparent 70%)',
    tarjeta: '#FFFCFA', tinta: '#2E3A40', marca: '#2D6178', precio: '#2E3A40',
    categoria: 'centrada', colorCategoria: ['#2D6178'],
    fCategoria: 'serif', fNombre: 'serif', fPrecio: 'serif',
  },
  // Vigil Wine Club: papel piedra, bandas azul pizarra en las categorías, nombres condensados
  vwc: {
    papel: '#E8E2D5', tarjeta: '#F6F2EA', tinta: '#2B2A28', marca: '#5E7489', logo: '#7A5F45', precio: '#2B2A28',
    categoria: 'banda', colorCategoria: ['#5E7489'],
    fCategoria: 'serif', fNombre: 'condensada', fPrecio: 'condensada', mayus: true,
  },
  // Chipirón y La Cantina (sin carta impresa de referencia todavía)
  chipiron: {
    papel: '#F2F3F6', tarjeta: '#FFFFFF', tinta: '#1E2433', marca: '#323C54', precio: '#C64A2C',
    categoria: 'grande', colorCategoria: ['#323C54'],
    fCategoria: 'redonda', fNombre: 'base', fPrecio: 'base',
  },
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

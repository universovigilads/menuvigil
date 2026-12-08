import { Anton, Lilita_One, Lora, Oswald, Permanent_Marker } from 'next/font/google';

/**
 * Tipografías de las cartas online, elegidas para parecerse a las cartas impresas de cada marca.
 * El navegador solo descarga las que usa cada carta.
 */
const serif = Lora({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--fc-serif', display: 'swap' });
const condensada = Oswald({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--fc-cond', display: 'swap' });
const impacto = Anton({ subsets: ['latin'], weight: '400', variable: '--fc-impacto', display: 'swap' });
const redonda = Lilita_One({ subsets: ['latin'], weight: '400', variable: '--fc-redonda', display: 'swap' });
const marcador = Permanent_Marker({ subsets: ['latin'], weight: '400', variable: '--fc-marcador', display: 'swap' });

export const fuentesCarta = [serif, condensada, impacto, redonda, marcador].map((f) => f.variable).join(' ');

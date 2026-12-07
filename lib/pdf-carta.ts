/**
 * Genera la carta impresa a partir de la plantilla del diseñador.
 *
 * La plantilla es el PDF original con cada precio reemplazado por un marcador
 * de largo fijo, por ejemplo "(#CB001##################)". Para imprimir se
 * reemplaza cada marcador por el precio nuevo, relleno con espacios hasta el
 * mismo largo: el archivo no cambia de tamaño ni se rompe, y el diseño, las
 * fuentes y las imágenes quedan idénticos.
 */
import { formatoPrecioImpreso } from '@/lib/cartas';

const LARGO_MARCA = 24;

export type PrecioPlantilla = {
  marca: string;           // #CB001
  original: string;        // "$34.800" o "$ 5.400"
  precio: number | null;   // precio actual del producto vinculado (null = sin vincular)
  faltan: string;          // dígitos que la fuente del PDF no tiene
  nombre: string;          // texto impreso, para los avisos
};


export function generarPdfCarta(plantilla: Uint8Array, precios: PrecioPlantilla[]) {
  const pdf = Buffer.from(plantilla);
  const avisos: string[] = [];
  let cambiados = 0;

  for (const p of precios) {
    const marca = `(${p.marca}${'#'.repeat(LARGO_MARCA - p.marca.length)})`;
    const desde = pdf.indexOf(marca, 0, 'latin1');
    if (desde < 0) {
      avisos.push(`No se encontró el precio ${p.marca} en la plantilla.`);
      continue;
    }
    let texto = p.original;
    if (p.precio === null) {
      avisos.push(`"${p.nombre}" no está vinculado a ningún producto: se imprime el precio original (${p.original}).`);
    } else {
      const nuevo = formatoPrecioImpreso(p.precio, p.original);
      const falta = [...nuevo].find((c) => p.faltan.includes(c));
      if (falta) {
        avisos.push(`"${p.nombre}": la fuente del diseñador no tiene el número ${falta}; se dejó ${p.original}.`);
      } else {
        texto = nuevo;
        if (nuevo !== p.original) cambiados++;
      }
    }
    // Paréntesis y barra invertida no aparecen en un precio, pero por las dudas:
    const seguro = texto.replace(/[()\\]/g, '');
    const reemplazo = `(${seguro})`.padEnd(marca.length, ' ');
    pdf.write(reemplazo.slice(0, marca.length), desde, 'latin1');
  }
  return { pdf, avisos, cambiados };
}

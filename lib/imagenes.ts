/** Reglas de tamaño de las imágenes que se suben a Supabase (compartidas por cliente y servidor). */

export const IMG = {
  producto: 1000, // lado mayor de la foto de un plato
  web: 1920, // lado mayor de una imagen del sitio
  miniatura: 360, // versión chica para listas y tablas
  calidad: 0.8,
  maxArchivoOriginal: 25 * 1024 * 1024, // lo que se acepta elegir (antes de comprimir)
  maxSubida: 1.5 * 1024 * 1024, // lo que puede pesar ya comprimida
  limitePlanGratis: 1024 ** 3, // 1 GB de almacenamiento en Supabase Free (Pro: 100 GB)
};

/**
 * URL de la miniatura de una imagen nuestra (foto-m.webp al lado de foto.webp).
 * Las imágenes que no son nuestras (Butter) se devuelven igual.
 */
export function miniatura(url: string | null | undefined): string | null {
  if (!url) return null;
  return /\/storage\/v1\/object\/public\/sitio\/.+\.webp$/.test(url) ? url.replace(/\.webp$/, '-m.webp') : url;
}

export function mb(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} MB`;
}

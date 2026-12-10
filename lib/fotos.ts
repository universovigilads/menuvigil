'use client';

import { createClient } from '@/lib/supabase/client';
import { IMG, mb } from '@/lib/imagenes';

/** Foto de un plato: máx. 1000 px en WebP, más una miniatura de 360 px. */
export async function subirFotoProducto(archivo: File, carpeta: string): Promise<string> {
  return subirImagen(archivo, `productos/${carpeta}`, IMG.producto);
}

/** Imagen del sitio universovigil.com: máx. 1920 px en WebP (conserva la transparencia de los logos). */
export async function subirImagenWeb(archivo: File, seccion: string): Promise<string> {
  return subirImagen(archivo, `web/${seccion}`, IMG.web);
}

/** Dibuja la imagen achicada y la comprime. WebP si el navegador puede; si no, JPEG (o PNG si tiene transparencia). */
async function comprimir(img: ImageBitmap, maximo: number, transparente: boolean): Promise<Blob> {
  const escala = Math.min(1, maximo / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.width * escala));
  canvas.height = Math.max(1, Math.round(img.height * escala));
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const aBlob = (tipo: string, q?: number) => new Promise<Blob | null>((ok) => canvas.toBlob(ok, tipo, q));

  let blob = await aBlob('image/webp', IMG.calidad);
  // Safari viejo no genera WebP y devuelve PNG: en ese caso, JPEG (o PNG si hay transparencia)
  if (!blob || blob.type !== 'image/webp') blob = transparente ? await aBlob('image/png') : await aBlob('image/jpeg', IMG.calidad);
  if (!blob) throw new Error('No se pudo procesar la imagen');
  return blob;
}

const EXT: Record<string, string> = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' };

async function subirImagen(archivo: File, carpeta: string, maximo: number): Promise<string> {
  if (!archivo.type.startsWith('image/')) throw new Error('El archivo tiene que ser una imagen (JPG, PNG o WebP).');
  if (archivo.size > IMG.maxArchivoOriginal) throw new Error(`La imagen pesa ${mb(archivo.size)}. El máximo es ${mb(IMG.maxArchivoOriginal)}.`);

  const img = await createImageBitmap(archivo);
  const transparente = archivo.type === 'image/png' || archivo.type === 'image/webp';
  const grande = await comprimir(img, maximo, transparente);
  if (grande.size > IMG.maxSubida) throw new Error(`Aun comprimida pesa ${mb(grande.size)}. Probá con otra imagen.`);
  const chica = grande.type === 'image/webp' ? await comprimir(img, IMG.miniatura, transparente) : null;
  img.close();

  const base = `${carpeta}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const ruta = `${base}.${EXT[grande.type] ?? 'jpg'}`;
  const supabase = createClient();
  // Nombre único por subida: el navegador y el CDN pueden guardarla en caché un año (menos tráfico)
  const opciones = { contentType: grande.type, upsert: false, cacheControl: '31536000' };
  const { error } = await supabase.storage.from('sitio').upload(ruta, grande, opciones);
  if (error) throw new Error(error.message);
  if (chica) await supabase.storage.from('sitio').upload(`${base}-m.webp`, chica, { ...opciones, contentType: 'image/webp' });
  return supabase.storage.from('sitio').getPublicUrl(ruta).data.publicUrl;
}

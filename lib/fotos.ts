'use client';

import { createClient } from '@/lib/supabase/client';

/** Achica la foto en el navegador (máx. 1200 px, JPEG) y la sube al bucket público "sitio". */
export async function subirFotoProducto(archivo: File, carpeta: string): Promise<string> {
  const img = await createImageBitmap(archivo);
  const escala = Math.min(1, 1200 / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.width * escala);
  canvas.height = Math.round(img.height * escala);
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
  const blob: Blob = await new Promise((ok, mal) => canvas.toBlob((b) => (b ? ok(b) : mal(new Error('No se pudo procesar la foto'))), 'image/jpeg', 0.82));

  const ruta = `productos/${carpeta}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`;
  const supabase = createClient();
  const { error } = await supabase.storage.from('sitio').upload(ruta, blob, { contentType: 'image/jpeg', upsert: false });
  if (error) throw new Error(error.message);
  return supabase.storage.from('sitio').getPublicUrl(ruta).data.publicUrl;
}

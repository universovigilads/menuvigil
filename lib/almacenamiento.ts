/** Solo servidor: usa la clave secreta de Supabase. */
import { createAdminClient } from '@/lib/supabase/admin';

export type Archivo = { ruta: string; bytes: number; creado: string };

/** Lista todos los archivos de un bucket (recorre las carpetas). Usa la clave secreta: solo servidor. */
export async function listarBucket(bucket: string): Promise<Archivo[]> {
  const admin = createAdminClient();
  if (!admin) throw new Error('Falta SUPABASE_SECRET_KEY en el servidor.');
  const salida: Archivo[] = [];
  const pendientes = [''];
  while (pendientes.length) {
    const carpeta = pendientes.pop()!;
    for (let offset = 0; ; offset += 1000) {
      const { data, error } = await admin.storage.from(bucket).list(carpeta, { limit: 1000, offset });
      if (error) throw new Error(error.message);
      for (const it of data ?? []) {
        const ruta = carpeta ? `${carpeta}/${it.name}` : it.name;
        if (it.id === null) pendientes.push(ruta); // es una carpeta
        else salida.push({ ruta, bytes: Number((it.metadata as { size?: number } | null)?.size ?? 0), creado: it.created_at ?? '' });
      }
      if (!data || data.length < 1000) break;
    }
  }
  return salida;
}

/** Rutas del bucket "sitio" que se usan en algún lado: productos, cartas publicadas y contenido del sitio. */
export async function rutasEnUso(): Promise<Set<string>> {
  const admin = createAdminClient();
  if (!admin) throw new Error('Falta SUPABASE_SECRET_KEY en el servidor.');
  const usadas = new Set<string>();
  const marca = '/storage/v1/object/public/sitio/';
  const anotar = (texto: string) => {
    for (const m of texto.matchAll(/\/storage\/v1\/object\/public\/sitio\/([^"'\s?)]+)/g)) {
      const ruta = decodeURIComponent(m[1]);
      usadas.add(ruta);
      if (ruta.endsWith('.webp')) usadas.add(ruta.replace(/\.webp$/, '-m.webp'));
    }
  };
  for (let desde = 0; ; desde += 1000) {
    const { data, error } = await admin.from('carta_productos').select('imagen').like('imagen', `%${marca}%`).range(desde, desde + 999);
    if (error) throw new Error(error.message);
    (data ?? []).forEach((r) => anotar(String(r.imagen)));
    if (!data || data.length < 1000) break;
  }
  const [{ data: pubs, error: e1 }, { data: web, error: e2 }] = await Promise.all([
    admin.from('carta_publicaciones').select('contenido'),
    admin.from('sitio_contenido').select('borrador, publicado'),
  ]);
  if (e1) throw new Error(e1.message);
  (pubs ?? []).forEach((p) => anotar(JSON.stringify(p.contenido)));
  if (!e2) (web ?? []).forEach((w) => anotar(JSON.stringify(w)));
  return usadas;
}

/** Imágenes que nadie usa, con más de un día (para no borrar una que se acaba de subir y todavía no se guardó). */
export async function imagenesSinUso(archivos: Archivo[]): Promise<Archivo[]> {
  const usadas = await rutasEnUso();
  const limite = Date.now() - 24 * 3600 * 1000;
  return archivos.filter((a) => !usadas.has(a.ruta) && (!a.creado || Date.parse(a.creado) < limite));
}

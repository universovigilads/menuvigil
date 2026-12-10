import type { Metadata } from 'next';
import { requireRol } from '@/lib/auth';
import { imagenesSinUso, listarBucket, type Archivo } from '@/lib/almacenamiento';
import { IMG, mb } from '@/lib/imagenes';
import { PageHeader } from '@/components/ui';
import BotonLimpiar from './BotonLimpiar';

export const metadata: Metadata = { title: 'Almacenamiento' };
export const dynamic = 'force-dynamic';

/** Cuánto ocupan las imágenes y PDFs en Supabase, y limpieza de lo que no se usa. */
export default async function AlmacenamientoPage() {
  await requireRol(['admin']);
  let archivos: Archivo[] = [];
  let pdfs: Archivo[] = [];
  let sobran: Archivo[] = [];
  let error: string | null = null;
  try {
    [archivos, pdfs] = await Promise.all([listarBucket('sitio'), listarBucket('cartas')]);
    sobran = await imagenesSinUso(archivos);
  } catch (e) {
    error = e instanceof Error ? e.message : 'No se pudo leer el almacenamiento.';
  }

  const total = [...archivos, ...pdfs].reduce((t, a) => t + a.bytes, 0);
  const pct = Math.min(100, (total / IMG.limitePlanGratis) * 100);
  const grupos = new Map<string, { n: number; bytes: number }>();
  for (const a of archivos) {
    const partes = a.ruta.split('/');
    const g = partes[0] === 'productos' ? `Fotos de platos · ${partes[1]}` : partes[0] === 'web' ? `Sitio · ${partes[1]}` : 'Otros';
    const x = grupos.get(g) ?? { n: 0, bytes: 0 };
    grupos.set(g, { n: x.n + 1, bytes: x.bytes + a.bytes });
  }
  if (pdfs.length) grupos.set('PDFs', { n: pdfs.length, bytes: pdfs.reduce((t, a) => t + a.bytes, 0) });
  const filas = [...grupos.entries()].sort((a, b) => b[1].bytes - a[1].bytes);
  const bytesSobran = sobran.reduce((t, a) => t + a.bytes, 0);

  return (
    <>
      <PageHeader title="Almacenamiento" subtitle="Imágenes y archivos guardados en Supabase" />
      {error && <p className="card mb-4 text-sm text-error-700">{error}</p>}

      <section className="card mb-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-2xl font-semibold text-gray-900">{mb(total)}</p>
            <p className="text-sm text-gray-500">{archivos.length + pdfs.length} archivos · plan gratis: 1 GB · plan Pro: 100 GB</p>
          </div>
          <p className="text-sm text-gray-500">{pct.toFixed(1).replace('.', ',')} % del plan gratis</p>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-100">
          <div className={`h-full rounded-full ${pct > 80 ? 'bg-error-500' : pct > 50 ? 'bg-warning-500' : 'bg-success-500'}`} style={{ width: `${Math.max(pct, 0.5)}%` }} />
        </div>
        <p className="mt-3 text-xs text-gray-500">
          Las fotos se comprimen al subirlas (WebP, máx. {IMG.producto} px los platos y {IMG.web} px el sitio, más una miniatura de {IMG.miniatura} px).
          Supabase además rechaza cualquier imagen de más de 2 MB. Los PDFs de las cartas no se guardan: se generan cada vez que se imprimen.
        </p>
      </section>

      <section className="card mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-semibold text-gray-900">Imágenes sin uso</p>
          <p className="text-sm text-gray-500">
            {sobran.length
              ? `${sobran.length} imágenes (${mb(bytesSobran)}) que ya no usa ningún producto, carta publicada ni sección del sitio.`
              : 'No hay imágenes sin uso.'}
          </p>
        </div>
        {sobran.length > 0 && <BotonLimpiar cantidad={sobran.length} />}
      </section>

      <section className="card overflow-hidden p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-4 py-2.5 font-medium">Carpeta</th>
              <th className="px-4 py-2.5 text-right font-medium">Archivos</th>
              <th className="px-4 py-2.5 text-right font-medium">Tamaño</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filas.length === 0 && (
              <tr><td colSpan={3} className="px-4 py-6 text-center text-gray-500">Todavía no hay archivos.</td></tr>
            )}
            {filas.map(([g, x]) => (
              <tr key={g}>
                <td className="px-4 py-2.5 text-gray-800">{g}</td>
                <td className="px-4 py-2.5 text-right text-gray-500">{x.n}</td>
                <td className="px-4 py-2.5 text-right text-gray-900">{mb(x.bytes)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}

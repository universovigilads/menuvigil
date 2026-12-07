import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import { marcaDeCarta, FONDO_NEUTRO } from '@/lib/marcas';
import { porCategoria, precioTexto } from '@/lib/cartas';

export const dynamic = 'force-dynamic';

// Carta online pública: lo que se ve al escanear el QR. Muestra la última versión publicada.
type Contenido = {
  carta: string;
  locales: string[];
  productos: { codigo: string; categoria: string | null; nombre: string; descripcion: string | null; precio: number; imagen: string | null; destacado?: boolean }[];
};

async function cargar(slug: string) {
  // Sin la sesión del visitante: la carta online es pública para todos
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: carta } = await supabase.from('cartas').select('id, nombre').eq('slug', slug).maybeSingle();
  if (!carta) return null;
  const { data: pub } = await supabase
    .from('carta_publicaciones')
    .select('contenido, creado_en')
    .eq('carta_id', carta.id)
    .order('version', { ascending: false })
    .limit(1)
    .maybeSingle();
  return { nombre: carta.nombre as string, pub: pub as { contenido: Contenido; creado_en: string } | null };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const d = await cargar(slug);
  return { title: { absolute: d ? `Carta · ${d.nombre}` : 'Carta' }, robots: { index: false, follow: false } };
}

export default async function CartaOnline({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = await cargar(slug);
  if (!d) notFound();
  const contenido = d.pub?.contenido;
  const marca = marcaDeCarta(contenido?.carta ?? d.nombre, contenido?.locales ?? []);
  const fondo = (marca ?? FONDO_NEUTRO).fondo;
  const grupos = contenido ? porCategoria(contenido.productos) : [];

  return (
    <div className="min-h-dvh bg-gray-50">
      <header className="px-5 pb-6 pt-8 text-center text-white" style={{ backgroundColor: fondo }}>
        {marca ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={marca.logo} alt={marca.nombre} className="mx-auto max-h-20 max-w-[220px] object-contain" />
        ) : (
          <h1 className="text-2xl font-semibold">{d.nombre}</h1>
        )}
      </header>

      {grupos.length > 1 && (
        <nav className="sticky top-0 z-10 flex gap-2 overflow-x-auto border-b border-gray-200 bg-white/95 px-4 py-3 backdrop-blur" aria-label="Categorías">
          {grupos.map(([c]) => (
            <a key={c} href={`#${encodeURIComponent(c)}`} className="shrink-0 rounded-full border border-gray-200 px-3 py-1 text-sm text-gray-700">
              {c}
            </a>
          ))}
        </nav>
      )}

      <main className="mx-auto max-w-2xl px-4 py-5">
        {!contenido && <p className="py-16 text-center text-gray-500">La carta se está actualizando. Volvé a intentar en unos minutos.</p>}
        {grupos.map(([cat, ps]) => (
          <section key={cat} id={encodeURIComponent(cat)} className="mb-6 scroll-mt-16">
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wider" style={{ color: fondo }}>{cat}</h2>
            <ul className="divide-y divide-gray-100 overflow-hidden rounded-2xl bg-white">
              {ps.map((p) => (
                <li key={p.codigo} className="flex gap-3 p-3">
                  {p.imagen && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.imagen} alt="" loading="lazy" className="h-20 w-20 shrink-0 rounded-xl object-cover" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-medium text-gray-900">{p.nombre}</p>
                      <p className="whitespace-nowrap font-semibold text-gray-900">{precioTexto(p.precio)}</p>
                    </div>
                    {p.descripcion && <p className="mt-0.5 text-sm text-gray-500">{p.descripcion}</p>}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {d.pub && (
          <p className="pb-6 pt-2 text-center text-xs text-gray-400">
            Precios en pesos argentinos · Actualizada el{' '}
            {new Date(d.pub.creado_en).toLocaleDateString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires' })}
          </p>
        )}
      </main>
    </div>
  );
}

import { createClient } from '@/lib/supabase/server';
import { generarPdfCarta, type PrecioPlantilla } from '@/lib/pdf-carta';

export const runtime = 'nodejs';

type Slot = { marca: string; original: string; nombre_impreso: string | null; digitos_faltantes: string; producto: { precio: number } | null };

/**
 * Carta impresa con el diseño original y los precios actuales.
 * ?avisos=1 → solo revisa y devuelve los avisos (sin generar el archivo).
 * No toca la carta online ni el QR.
 */
export async function GET(req: Request, { params }: { params: Promise<{ slug: string; plantilla: string }> }) {
  const { slug, plantilla } = await params;
  const pedido = new URL(req.url);
  const soloAvisos = pedido.searchParams.has('avisos');
  const descargar = pedido.searchParams.has('descargar');
  const supabase = await createClient();

  const { data: t } = await supabase
    .from('carta_plantillas')
    .select('id, nombre, archivo, carta_id, carta:cartas!inner(slug, nombre)')
    .eq('id', plantilla)
    .maybeSingle();
  const tpl = t as unknown as { id: string; nombre: string; archivo: string; carta_id: string; carta: { slug: string; nombre: string } } | null;
  if (!tpl || tpl.carta.slug !== slug) return new Response('No encontrada', { status: 404 });

  const { data } = await supabase
    .from('plantilla_precios')
    .select('marca, original, nombre_impreso, digitos_faltantes, producto:carta_productos(precio)')
    .eq('plantilla_id', tpl.id)
    .order('marca');
  const slots = (data ?? []) as unknown as Slot[];
  const precios: PrecioPlantilla[] = slots.map((s) => ({
    marca: s.marca,
    original: s.original,
    precio: s.producto ? Number(s.producto.precio) : null,
    faltan: s.digitos_faltantes ?? '',
    nombre: s.nombre_impreso ?? s.marca,
  }));

  const archivo = await fetch(new URL(`/plantillas/${tpl.archivo}.pdf`, req.url));
  if (!archivo.ok) return new Response('No se encontró el archivo de la plantilla.', { status: 500 });
  const { pdf, avisos, cambiados } = generarPdfCarta(new Uint8Array(await archivo.arrayBuffer()), precios);

  if (soloAvisos) return Response.json({ avisos, cambiados, total: precios.length });

  await supabase.from('carta_impresiones').insert({
    carta_id: tpl.carta_id,
    plantilla_id: tpl.id,
    precios: precios.map((p) => ({ marca: p.marca, precio: p.precio })),
  });

  const fecha = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' });
  const nombre = `${tpl.carta.nombre} - ${tpl.nombre} - ${fecha}.pdf`.replace(/[^\w .()-áéíóúñÁÉÍÓÚÑ]/g, '');
  return new Response(new Blob([new Uint8Array(pdf)], { type: 'application/pdf' }), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `${descargar ? 'attachment' : 'inline'}; filename*=UTF-8''${encodeURIComponent(nombre)}`,
      'Cache-Control': 'no-store',
    },
  });
}

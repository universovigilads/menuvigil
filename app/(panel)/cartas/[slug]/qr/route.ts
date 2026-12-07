import QRCode from 'qrcode';
import { createClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';

/** QR fijo de la carta online: siempre apunta a menuvigil.com/menu/<slug>. */
export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const pedido = new URL(req.url);
  const supabase = await createClient();
  const { data: carta } = await supabase.from('cartas').select('nombre').eq('slug', slug).maybeSingle();
  if (!carta) return new Response('No encontrada', { status: 404 });

  const base = process.env.NEXT_PUBLIC_SITE_URL || pedido.origin;
  const url = `${base.replace(/\/$/, '')}/menu/${slug}`;
  const descargar = pedido.searchParams.has('descargar');
  const nombre = `QR - ${carta.nombre}`;

  if (pedido.searchParams.get('formato') === 'svg') {
    const svg = await QRCode.toString(url, { type: 'svg', margin: 2, errorCorrectionLevel: 'M' });
    return new Response(svg, {
      headers: {
        'Content-Type': 'image/svg+xml',
        ...(descargar ? { 'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(nombre)}.svg` } : {}),
      },
    });
  }
  const png = await QRCode.toBuffer(url, { type: 'png', width: 1200, margin: 2, errorCorrectionLevel: 'M' });
  return new Response(new Blob([new Uint8Array(png)], { type: 'image/png' }), {
    headers: {
      'Content-Type': 'image/png',
      ...(descargar ? { 'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(nombre)}.png` } : {}),
    },
  });
}

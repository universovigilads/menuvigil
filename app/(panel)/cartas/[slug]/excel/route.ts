import { createClient } from '@/lib/supabase/server';

/** Descarga la carta como CSV para Excel (separador ; y tildes correctas). */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: carta } = await supabase.from('cartas').select('id, nombre').eq('slug', slug).maybeSingle();
  if (!carta) return new Response('No encontrada', { status: 404 });

  const { data } = await supabase
    .from('carta_productos')
    .select('codigo, categoria, nombre, descripcion, precio, activo')
    .eq('carta_id', carta.id)
    .order('orden');

  const esc = (v: unknown) => {
    const s = v === null || v === undefined ? '' : String(v);
    return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const filas = [['ID', 'Categoría', 'Producto', 'Descripción', 'Precio', 'Visible']];
  for (const p of (data ?? []) as { codigo: string; categoria: string | null; nombre: string; descripcion: string | null; precio: number; activo: boolean }[]) {
    filas.push([p.codigo, p.categoria ?? '', p.nombre, p.descripcion ?? '', String(Number(p.precio)).replace('.', ','), p.activo ? 'Sí' : 'No']);
  }
  const csv = '﻿' + filas.map((f) => f.map(esc).join(';')).join('\r\n');
  const fecha = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="carta-${slug}-${fecha}.csv"`,
    },
  });
}

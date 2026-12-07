import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import QRCode from 'qrcode';
import { createClient } from '@/lib/supabase/server';
import { requireRol } from '@/lib/auth';
import { marcaDeLocal, FONDO_NEUTRO } from '@/lib/marcas';
import { money, fecha } from '@/components/ui';
import BotonImprimir from './BotonImprimir';

export const metadata: Metadata = { title: 'Gift card para imprimir' };

type GC = { codigo: string; titular: string; monto: number; vence: string; local: { nombre: string } | null };

/** Gift card imprimible (tamaño tarjeta 85 × 54 mm) con el QR del código. */
export default async function TarjetaImprimible({ params }: { params: Promise<{ codigo: string }> }) {
  await requireRol(['admin', 'comercial', 'encargado']);
  const { codigo } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from('gift_cards')
    .select('codigo, titular, monto, vence, local:locales(nombre)')
    .eq('codigo', decodeURIComponent(codigo).toUpperCase())
    .maybeSingle();
  if (!data) notFound();
  const g = data as unknown as GC;
  const marca = marcaDeLocal(g.local?.nombre);
  const fondo = (marca ?? FONDO_NEUTRO).fondo;
  // El QR contiene solo el código: al escanearlo en la app abre la gift card
  const qr = await QRCode.toString(g.codigo, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#101828', light: '#ffffff' } });

  return (
    <div className="flex min-h-dvh flex-col items-center gap-6 bg-gray-100 py-10 print:block print:bg-white print:py-0">
      <style>{`@page { size: A4; margin: 15mm; } .gc * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }`}</style>
      <div className="no-print flex flex-col items-center gap-2 text-center print:hidden">
        <p className="text-sm text-gray-600">Tamaño tarjeta de crédito (85 × 54 mm). Imprimí en papel grueso y recortá.</p>
        <BotonImprimir />
      </div>

      <div className="gc relative flex overflow-hidden rounded-[3mm] text-white shadow-xl print:shadow-none" style={{ width: '85.6mm', height: '54mm', backgroundColor: fondo }}>
        <div className="flex flex-1 flex-col justify-between p-[4mm]">
          <div className="flex h-[11mm] items-center">
            {marca ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={marca.logo} alt={marca.nombre} style={{ maxHeight: '11mm', maxWidth: '38mm', objectFit: 'contain' }} />
            ) : (
              <span className="text-[10pt] font-semibold">{g.local?.nombre}</span>
            )}
          </div>
          <div>
            <p className="text-[6pt] uppercase tracking-[0.2em] text-white/60">Gift card</p>
            <p className="text-[17pt] font-semibold leading-none">{money(g.monto)}</p>
            <p className="mt-[1mm] max-w-[44mm] truncate text-[7.5pt] text-white/85">{g.titular}</p>
          </div>
          <p className="text-[6pt] text-white/70">
            Válida hasta el {fecha(g.vence)} · {g.local?.nombre}
          </p>
        </div>
        <div className="flex w-[30mm] flex-col items-center justify-center gap-[1.5mm] bg-white p-[3mm] text-gray-900">
          <div className="h-[22mm] w-[22mm] [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: qr }} />
          <p className="font-mono text-[7pt] font-semibold tracking-wider">{g.codigo}</p>
        </div>
      </div>
    </div>
  );
}

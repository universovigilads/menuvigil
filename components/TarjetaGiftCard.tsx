import Image from 'next/image';
import { FONDO_NEUTRO, marcaDeLocal } from '@/lib/marcas';

type Props = { monto: string; titular: string; local?: string | null; vence: string; codigo?: string };

/** Tarjeta visual de la gift card con el logo y el color del local. */
export default function TarjetaGiftCard({ monto, titular, local, vence, codigo }: Props) {
  const marca = marcaDeLocal(local);
  const colores = marca ?? FONDO_NEUTRO;
  return (
    <div
      className="relative overflow-hidden rounded-xl p-5 text-white transition-colors duration-300"
      style={{ backgroundColor: colores.fondo }}
    >
      <div className="pointer-events-none absolute -bottom-16 -right-16 h-40 w-40 rounded-full" style={{ backgroundColor: colores.acento }} aria-hidden="true" />
      <div className="relative flex items-start justify-between gap-3">
        <div className="flex h-14 max-w-[170px] items-center">
          {marca ? (
            <Image key={marca.logo} src={marca.logo} alt={marca.nombre} width={marca.w} height={marca.h} unoptimized className="max-h-14 w-auto max-w-full object-contain object-left" />
          ) : (
            <span className="text-xs text-white/35">{local ? '' : 'Elegí un local'}</span>
          )}
        </div>
        <div className="shrink-0 text-right text-[11px] uppercase leading-5 tracking-widest text-white/60">
          <p>Gift card</p>
          <p className="text-white/45">{codigo ?? 'GC-····'}</p>
        </div>
      </div>
      <p className="relative mt-4 text-3xl font-semibold">{monto}</p>
      <p className="relative mt-1 truncate text-sm text-white/80">{titular}</p>
      <div className="relative mt-6 grid grid-cols-2 gap-3 border-t border-white/15 pt-3 text-xs">
        <div className="min-w-0">
          <p className="text-white/55">Local</p>
          <p className="truncate font-medium">{local ?? '—'}</p>
        </div>
        <div>
          <p className="text-white/55">Válida hasta</p>
          <p className="font-medium">{vence}</p>
        </div>
      </div>
    </div>
  );
}

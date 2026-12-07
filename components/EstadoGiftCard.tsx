import { fecha } from '@/components/ui';
import { fechaHora, type EstadoGC } from '@/lib/giftcards';

/** Cartel grande con el estado de la gift card. */
export default function EstadoGiftCard({
  estado,
  vence,
  canjeadaEn,
  otroLocal,
}: {
  estado: EstadoGC;
  vence: string;
  canjeadaEn: string | null;
  otroLocal?: string | null;
}) {
  if (otroLocal && estado !== 'canjeada') {
    return (
      <div className="rounded-xl bg-error-500 px-4 py-3 text-white">
        <p className="text-base font-bold tracking-wide">ES DE OTRO LOCAL · NO SE PUEDE RECIBIR</p>
        <p className="text-sm opacity-90">Corresponde a {otroLocal}.</p>
      </div>
    );
  }
  if (estado === 'vencida') {
    return (
      <div className="rounded-xl bg-error-500 px-4 py-3 text-white">
        <p className="text-base font-bold tracking-wide">VENCIDA · NO SE PUEDE RECIBIR</p>
        <p className="text-sm opacity-90">Venció el {fecha(vence)}.</p>
      </div>
    );
  }
  if (estado === 'canjeada') {
    return (
      <div className="rounded-xl bg-gray-800 px-4 py-3 text-white">
        <p className="text-base font-bold tracking-wide">YA CANJEADA · NO SE PUEDE RECIBIR</p>
        <p className="text-sm opacity-90">Canjeada el {fechaHora(canjeadaEn)}.</p>
      </div>
    );
  }
  if (estado === 'por_vencer') {
    return (
      <div className="rounded-xl border border-warning-500/40 bg-warning-50 px-4 py-3 text-warning-700">
        <p className="text-base font-bold tracking-wide">VIGENTE · VENCE PRONTO</p>
        <p className="text-sm">Se puede recibir hasta el {fecha(vence)}.</p>
      </div>
    );
  }
  return (
    <div className="rounded-xl border border-success-500/40 bg-success-50 px-4 py-3 text-success-700">
      <p className="text-base font-bold tracking-wide">VIGENTE · SE PUEDE RECIBIR</p>
      <p className="text-sm">Válida hasta el {fecha(vence)}.</p>
    </div>
  );
}

'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { actualizarGiftCard, crearGiftCard } from '../actions';
import TarjetaGiftCard from '@/components/TarjetaGiftCard';

export type GiftCardInicial = {
  codigo: string; titular: string; dni: string; monto: number; local_id: string;
  comprada_el: string; vence: string; comprador: string | null;
};
type Props = { locales: { id: string; nombre: string }[]; hoy: string; inicial?: GiftCardInicial };

function montoInicial(m: number) {
  const n = Number(m);
  return Number.isInteger(n) ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : n.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

const PLAZOS = [30, 60, 90, 180];

function sumar(iso: string, dias: number) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + dias)).toISOString().slice(0, 10);
}
function diasEntre(a: string, b: string) {
  return Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
}
function ddmmaaaa(iso: string) {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}
/** Muestra el monto con puntos de miles mientras se escribe */
function formatearMonto(v: string) {
  const [entero, dec] = v.replace(/[^\d,]/g, '').split(',');
  const conPuntos = (entero ?? '').replace(/^0+(?=\d)/, '').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return dec !== undefined ? `${conPuntos},${dec.slice(0, 2)}` : conPuntos;
}

function Seccion({ titulo, texto, children }: { titulo: string; texto: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white">
      <header className="border-b border-gray-100 px-4 py-3">
        <h2 className="text-sm font-semibold text-gray-900">{titulo}</h2>
        <p className="text-xs text-gray-500">{texto}</p>
      </header>
      <div className="p-4">{children}</div>
    </section>
  );
}

export default function NuevaGiftCardForm({ locales, hoy, inicial }: Props) {
  const [estado, accion, pendiente] = useActionState(inicial ? actualizarGiftCard : crearGiftCard, undefined);
  const [titular, setTitular] = useState(inicial?.titular ?? '');
  const [monto, setMonto] = useState(inicial ? montoInicial(inicial.monto) : '');
  const [localId, setLocalId] = useState(inicial?.local_id ?? '');
  const [comprada, setComprada] = useState(inicial?.comprada_el ?? hoy);
  const [vence, setVence] = useState(inicial?.vence ?? sumar(hoy, 90));

  const plazo = comprada && vence ? diasEntre(comprada, vence) : 0;
  const localNombre = locales.find((l) => l.id === localId)?.nombre;

  return (
    <form action={accion} className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
      {inicial && <input type="hidden" name="codigo" value={inicial.codigo} />}
      {/* Columna del formulario */}
      <div className="space-y-4">
        {estado?.error && (
          <div role="alert" className="rounded-lg border border-error-500/30 bg-error-50 px-3 py-2.5 text-sm text-error-700">
            {estado.error}
          </div>
        )}

        <Seccion titulo="Titular" texto="Quién la va a usar. En el local se busca por su DNI.">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_200px]">
            <div>
              <label htmlFor="titular" className="label">Nombre y apellido</label>
              <input id="titular" name="titular" required autoComplete="off" value={titular} onChange={(e) => setTitular(e.target.value)} className="input" />
            </div>
            <div>
              <label htmlFor="dni" className="label">DNI</label>
              <input id="dni" name="dni" required inputMode="numeric" autoComplete="off" placeholder="Sin puntos" defaultValue={inicial?.dni} className="input" />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="comprador" className="label">
                Comprador <span className="font-normal text-gray-400">· opcional</span>
              </label>
              <input id="comprador" name="comprador" autoComplete="off" placeholder="Si la compró o regaló otra persona" defaultValue={inicial?.comprador ?? ''} className="input" />
            </div>
          </div>
        </Seccion>

        <Seccion titulo="Gift card" texto="Monto y local donde se puede canjear.">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[200px_1fr]">
            <div>
              <label htmlFor="monto" className="label">Monto</label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">$</span>
                <input
                  id="monto"
                  name="monto"
                  required
                  inputMode="decimal"
                  autoComplete="off"
                  value={monto}
                  onChange={(e) => setMonto(formatearMonto(e.target.value))}
                  className="input pl-7 text-right font-medium"
                />
              </div>
            </div>
            <div>
              <label htmlFor="local_id" className="label">Local</label>
              <select id="local_id" name="local_id" required value={localId} onChange={(e) => setLocalId(e.target.value)} className="input">
                <option value="" disabled>Elegí un local</option>
                {locales.map((l) => (
                  <option key={l.id} value={l.id}>{l.nombre}</option>
                ))}
              </select>
            </div>
          </div>
        </Seccion>

        <Seccion titulo="Vigencia" texto="Desde la compra hasta el último día en que se puede usar.">
          <div className="space-y-4">
            <div>
              <span className="label">Plazo</span>
              <div className="inline-flex flex-wrap rounded-lg border border-gray-200 bg-gray-50 p-0.5" role="group" aria-label="Plazo">
                {PLAZOS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => comprada && setVence(sumar(comprada, d))}
                    aria-pressed={plazo === d}
                    className={`h-8 rounded-md px-3 text-sm font-medium transition ${
                      plazo === d ? 'bg-white text-gray-900 shadow-sm ring-1 ring-gray-200' : 'text-gray-500 hover:text-gray-900'
                    }`}
                  >
                    {d} días
                  </button>
                ))}
                <span
                  className={`flex h-8 items-center rounded-md px-3 text-sm font-medium ${
                    PLAZOS.includes(plazo) ? 'text-gray-400' : 'bg-white text-gray-900 shadow-sm ring-1 ring-gray-200'
                  }`}
                >
                  Otro
                </span>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="comprada_el" className="label">Fecha de compra</label>
                <input
                  id="comprada_el"
                  name="comprada_el"
                  type="date"
                  required
                  value={comprada}
                  onChange={(e) => {
                    const nueva = e.target.value;
                    if (nueva && comprada && vence) setVence(sumar(nueva, diasEntre(comprada, vence)));
                    setComprada(nueva);
                  }}
                  className="input"
                />
              </div>
              <div>
                <label htmlFor="vence" className="label">Vence</label>
                <input id="vence" name="vence" type="date" required min={comprada} value={vence} onChange={(e) => setVence(e.target.value)} className="input" />
              </div>
            </div>
          </div>
        </Seccion>
      </div>

      {/* Columna de vista previa y guardado */}
      <aside className="space-y-3 lg:sticky lg:top-20">
        <TarjetaGiftCard
          monto={monto ? `$ ${monto}` : '$ 0'}
          titular={titular || 'Titular'}
          local={localNombre}
          vence={ddmmaaaa(vence)}
          codigo={inicial?.codigo}
        />

        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <dl className="space-y-1.5 text-sm">
            <div className="flex justify-between"><dt className="text-gray-500">Plazo</dt><dd className="font-medium text-gray-900">{plazo > 0 ? `${plazo} días` : '—'}</dd></div>
            <div className="flex justify-between"><dt className="text-gray-500">Código</dt><dd className="text-gray-900">{inicial?.codigo ?? 'Se asigna al guardar'}</dd></div>
          </dl>
          <button type="submit" disabled={pendiente} className="btn-dark mt-4 w-full">
            {pendiente ? 'Guardando…' : inicial ? 'Guardar cambios' : 'Guardar gift card'}
          </button>
          <Link href={inicial ? `/gift-cards/${inicial.codigo}` : '/gift-cards'} className="btn-outline mt-2 w-full">Cancelar</Link>
        </div>
      </aside>
    </form>
  );
}

'use client';

import { useState, useTransition } from 'react';
import { guardarDatosOnline } from '../actions';

type Datos = { wifi_red: string; wifi_clave: string; url_resena: string; instagram: string };

/** Pie de la carta online: Wi-Fi, reseña en Google e Instagram del local. */
export default function DatosOnline({ cartaId, slug, inicial }: { cartaId: string; slug: string; inicial: Datos }) {
  const [d, setD] = useState(inicial);
  const [msg, setMsg] = useState<{ ok?: string; error?: string } | null>(null);
  const [guardando, iniciar] = useTransition();
  const cambio = JSON.stringify(d) !== JSON.stringify(inicial);

  return (
    <section className="card mt-4">
      <h2 className="text-sm font-semibold text-gray-900">Pie de la carta online</h2>
      <p className="text-xs text-gray-500">Aparece al final de la carta que abre el QR. Se actualiza al publicar.</p>
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="wifi-red" className="label">Wi-Fi: red</label>
          <input id="wifi-red" value={d.wifi_red} onChange={(e) => setD({ ...d, wifi_red: e.target.value })} className="input" />
        </div>
        <div>
          <label htmlFor="wifi-clave" className="label">Wi-Fi: clave</label>
          <input id="wifi-clave" value={d.wifi_clave} onChange={(e) => setD({ ...d, wifi_clave: e.target.value })} className="input" />
        </div>
        <div>
          <label htmlFor="resena" className="label">Link de reseña en Google</label>
          <input id="resena" value={d.url_resena} onChange={(e) => setD({ ...d, url_resena: e.target.value })} placeholder="https://g.page/r/…" className="input" />
        </div>
        <div>
          <label htmlFor="insta" className="label">Instagram</label>
          <input id="insta" value={d.instagram} onChange={(e) => setD({ ...d, instagram: e.target.value })} placeholder="@chachingo" className="input" />
        </div>
      </div>
      <div className="mt-3 flex items-center justify-end gap-3">
        {msg?.ok && <span className="text-xs text-success-700">✓ {msg.ok}</span>}
        {msg?.error && <span className="text-xs text-error-700">{msg.error}</span>}
        <button
          type="button"
          disabled={!cambio || guardando}
          onClick={() => iniciar(async () => setMsg(await guardarDatosOnline(cartaId, slug, d)))}
          className="btn-outline"
        >
          {guardando ? 'Guardando…' : 'Guardar'}
        </button>
      </div>
    </section>
  );
}

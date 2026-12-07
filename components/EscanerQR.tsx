'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

type Detector = { detect(fuente: HTMLVideoElement): Promise<{ rawValue: string }[]> };
type DetectorClase = new (opciones: { formats: string[] }) => Detector;

/**
 * Lee el QR de una gift card con la cámara y abre la búsqueda.
 * Funciona en Chrome (Android y computadoras). En iPhone el navegador no lo permite:
 * ahí se escribe el código, o se usa un lector de QR USB, que "tipea" el código solo.
 */
export default function EscanerQR({ destino = '/gift-cards' }: { destino?: string }) {
  const router = useRouter();
  const video = useRef<HTMLVideoElement>(null);
  const [abierto, setAbierto] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!abierto) return;
    let stream: MediaStream | null = null;
    let activo = true;
    const Clase = (window as unknown as { BarcodeDetector?: DetectorClase }).BarcodeDetector;
    if (!Clase) {
      setError('Este navegador no puede leer QR con la cámara (pasa en iPhone). Escribí el código o usá un lector USB.');
      return;
    }
    const detector = new Clase({ formats: ['qr_code'] });
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (!video.current) return;
        video.current.srcObject = stream;
        await video.current.play();
        while (activo) {
          const res = await detector.detect(video.current).catch(() => []);
          const valor = res[0]?.rawValue?.trim();
          if (valor) {
            activo = false;
            setAbierto(false);
            router.push(`${destino}?q=${encodeURIComponent(valor)}`);
            break;
          }
          await new Promise((r) => setTimeout(r, 250));
        }
      } catch {
        setError('No se pudo abrir la cámara. Revisá el permiso del navegador.');
      }
    })();
    return () => {
      activo = false;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [abierto, destino, router]);

  return (
    <>
      <button type="button" onClick={() => { setError(null); setAbierto(true); }} className="btn-outline" title="Escanear el QR de la gift card">
        Escanear QR
      </button>
      {abierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/80 p-4" onClick={() => setAbierto(false)}>
          <div className="w-full max-w-sm overflow-hidden rounded-2xl bg-white" onClick={(e) => e.stopPropagation()}>
            {error ? (
              <p className="p-5 text-sm text-gray-700">{error}</p>
            ) : (
              <div className="relative bg-black">
                <video ref={video} playsInline muted className="aspect-square w-full object-cover" />
                <div className="pointer-events-none absolute inset-[18%] rounded-2xl border-2 border-white/80" />
              </div>
            )}
            <div className="flex items-center justify-between p-3">
              <span className="text-xs text-gray-500">{error ? '' : 'Apuntá al QR de la gift card'}</span>
              <button type="button" onClick={() => setAbierto(false)} className="btn-outline">Cerrar</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

'use client';

import { useEffect, useId, useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import type { Boton, Campo, Datos, Valor } from '@/lib/sitio';
import { subirImagenWeb } from '@/lib/fotos';
import { miniatura } from '@/lib/imagenes';
import { descartarBorrador, guardarSeccion } from '../actions';

type Props = { clave: string; campos: Campo[]; inicial: Datos; publicado: Datos | null };

const vacio = (c: Campo): Valor => (c.tipo === 'lista' ? [] : c.tipo === 'boton' ? { texto: '', url: '' } : '');

/** Formulario de una sección del sitio: guarda borrador o publica. */
export default function EditorSeccion({ clave, campos, inicial, publicado }: Props) {
  const router = useRouter();
  const [datos, setDatos] = useState<Datos>(inicial);
  const [base, setBase] = useState(JSON.stringify(inicial));
  const [msg, setMsg] = useState<{ ok?: string; error?: string } | null>(null);
  const [ocupado, iniciar] = useTransition();
  const sinGuardar = JSON.stringify(datos) !== base;
  const difierePublicado = useMemo(() => publicado !== null && JSON.stringify(datos) !== JSON.stringify(publicado), [datos, publicado]);

  // Avisar si se cierra la pestaña con cambios sin guardar
  useEffect(() => {
    if (!sinGuardar) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [sinGuardar]);

  const guardar = (publicar: boolean) =>
    iniciar(async () => {
      setMsg(null);
      const r = await guardarSeccion(clave, datos, publicar);
      setMsg(r);
      if (r.ok) {
        setBase(JSON.stringify(datos));
        router.refresh();
      }
    });

  const descartar = () =>
    iniciar(async () => {
      setMsg(null);
      const r = await descartarBorrador(clave);
      setMsg(r);
      if (r.ok && publicado) {
        setDatos(publicado);
        setBase(JSON.stringify(publicado));
        router.refresh();
      }
    });

  return (
    <div className="space-y-4 pb-24">
      <div className="card space-y-5">
        {campos.map((c) => (
          <CampoEditor key={c.clave} campo={c} seccion={clave} valor={datos[c.clave] ?? vacio(c)} onChange={(v) => setDatos((d) => ({ ...d, [c.clave]: v }))} />
        ))}
      </div>

      <div className="sticky bottom-3 z-10 flex flex-wrap items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-lg">
        <p className={`mr-auto text-sm ${msg?.error ? 'text-error-700' : msg?.ok ? 'text-success-700' : 'text-gray-500'}`}>
          {msg?.error ?? msg?.ok ?? (sinGuardar ? 'Tenés cambios sin guardar.' : difierePublicado ? 'Hay cambios guardados que todavía no se publicaron.' : publicado ? 'El sitio muestra esta versión.' : 'Esta sección todavía no se publicó.')}
        </p>
        {difierePublicado && !sinGuardar && (
          <button type="button" onClick={descartar} disabled={ocupado} className="btn-outline">Descartar cambios</button>
        )}
        <button type="button" onClick={() => guardar(false)} disabled={ocupado || !sinGuardar} className="btn-outline">
          Guardar borrador
        </button>
        <button type="button" onClick={() => guardar(true)} disabled={ocupado || (!sinGuardar && !difierePublicado && publicado !== null)} className="btn-dark">
          {ocupado ? 'Guardando…' : 'Publicar en el sitio'}
        </button>
      </div>
    </div>
  );
}

function Contador({ n, max }: { n: number; max?: number }) {
  if (!max) return null;
  return <span className={`text-[11px] ${n > max ? 'text-error-700' : 'text-gray-400'}`}>{n}/{max}</span>;
}

function CampoEditor({ campo: c, seccion, valor, onChange }: { campo: Campo; seccion: string; valor: Valor; onChange: (v: Valor) => void }) {
  const id = useId();
  const cabecera = (n?: number) => (
    <div className="mb-1 flex items-end justify-between gap-2">
      <label htmlFor={id} className="label mb-0">{c.etiqueta}</label>
      {n !== undefined && <Contador n={n} max={c.max} />}
    </div>
  );
  const ayuda = c.ayuda && <p className="mt-1 text-xs text-gray-400">{c.ayuda}</p>;

  if (c.tipo === 'lista') return <ListaEditor campo={c} seccion={seccion} valor={Array.isArray(valor) ? valor : []} onChange={onChange} />;

  if (c.tipo === 'boton') {
    const b = (valor && typeof valor === 'object' && !Array.isArray(valor) ? valor : { texto: '', url: '' }) as Boton;
    return (
      <div>
        <p className="label">{c.etiqueta}</p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_2fr]">
          <input aria-label={`${c.etiqueta}: texto`} value={b.texto} onChange={(e) => onChange({ ...b, texto: e.target.value })} placeholder="Texto del botón" className="input" maxLength={40} />
          <input aria-label={`${c.etiqueta}: link`} value={b.url} onChange={(e) => onChange({ ...b, url: e.target.value })} placeholder="https://…" className="input" inputMode="url" />
        </div>
        {ayuda}
      </div>
    );
  }

  const s = typeof valor === 'string' ? valor : '';
  if (c.tipo === 'imagen') return <ImagenEditor id={id} campo={c} seccion={seccion} valor={s} onChange={onChange} />;

  if (c.tipo === 'parrafo')
    return (
      <div>
        {cabecera(s.length)}
        <textarea id={id} value={s} onChange={(e) => onChange(e.target.value)} rows={Math.min(12, Math.max(3, Math.ceil((c.max ?? 300) / 120)))} className="input" />
        {ayuda}
      </div>
    );

  return (
    <div>
      {cabecera(c.tipo === 'texto' ? s.length : undefined)}
      <input id={id} value={s} onChange={(e) => onChange(e.target.value)} className="input" inputMode={c.tipo === 'url' ? 'url' : undefined} placeholder={c.tipo === 'url' ? 'https://…' : undefined} />
      {ayuda}
    </div>
  );
}

function ImagenEditor({ id, campo, seccion, valor, onChange }: { id: string; campo: Campo; seccion: string; valor: string; onChange: (v: Valor) => void }) {
  const [subiendo, setSubiendo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <div>
      <p className="label">{campo.etiqueta}</p>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex h-24 w-36 items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-[repeating-conic-gradient(#f3f4f6_0_25%,#fff_0_50%)] bg-[length:16px_16px]">
          {valor ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={miniatura(valor)!} alt="" className="h-full w-full object-contain" />
          ) : (
            <span className="text-xs text-gray-400">Sin imagen</span>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor={id} className="btn-outline cursor-pointer">
            {subiendo ? 'Subiendo…' : valor ? 'Cambiar imagen' : 'Subir imagen'}
          </label>
          <input
            id={id}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            disabled={subiendo}
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (!f) return;
              setError(null);
              setSubiendo(true);
              try {
                onChange(await subirImagenWeb(f, seccion));
              } catch (err) {
                setError(err instanceof Error ? err.message : 'No se pudo subir la imagen');
              } finally {
                setSubiendo(false);
              }
            }}
          />
          {valor && <button type="button" onClick={() => onChange('')} className="text-left text-xs text-gray-500 hover:text-error-700 hover:underline">Quitar imagen</button>}
        </div>
      </div>
      {error && <p className="mt-1 text-xs text-error-700">{error}</p>}
      {campo.ayuda && <p className="mt-1 text-xs text-gray-400">{campo.ayuda}</p>}
    </div>
  );
}

function ListaEditor({ campo: c, seccion, valor, onChange }: { campo: Campo; seccion: string; valor: Datos[]; onChange: (v: Valor) => void }) {
  const [abierto, setAbierto] = useState<number | null>(valor.length === 0 ? null : -1);
  const subcampos = c.campos ?? [];
  const titulo = (d: Datos, i: number) => {
    const primero = subcampos.find((s) => s.tipo === 'texto');
    const t = primero ? d[primero.clave] : '';
    return typeof t === 'string' && t ? t : `${c.elemento ?? 'Elemento'} ${i + 1}`;
  };
  const mover = (i: number, d: -1 | 1) => {
    const n = [...valor];
    [n[i], n[i + d]] = [n[i + d], n[i]];
    onChange(n);
    setAbierto(abierto === i ? i + d : abierto);
  };
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <p className="label mb-0">{c.etiqueta} <span className="font-normal text-gray-400">({valor.length})</span></p>
        <button
          type="button"
          onClick={() => {
            onChange([...valor, Object.fromEntries(subcampos.map((s) => [s.clave, vacio(s)]))]);
            setAbierto(valor.length);
          }}
          className="btn-outline"
        >
          + Agregar {c.elemento ?? 'elemento'}
        </button>
      </div>
      {valor.length === 0 && <p className="rounded-lg border border-dashed border-gray-200 p-4 text-center text-sm text-gray-400">Todavía no hay {c.etiqueta.toLowerCase()}.</p>}
      <div className="space-y-2">
        {valor.map((d, i) => (
          <div key={i} className="rounded-lg border border-gray-200">
            <div className="flex items-center gap-2 px-3 py-2">
              <button type="button" onClick={() => setAbierto(abierto === i ? -1 : i)} className="min-w-0 flex-1 truncate text-left text-sm font-medium text-gray-800">
                <span className="mr-2 text-gray-400">{abierto === i ? '▾' : '▸'}</span>
                {titulo(d, i)}
              </button>
              <button type="button" onClick={() => mover(i, -1)} disabled={i === 0} className="rounded px-1.5 text-gray-500 hover:bg-gray-100 disabled:opacity-30" aria-label="Subir">↑</button>
              <button type="button" onClick={() => mover(i, 1)} disabled={i === valor.length - 1} className="rounded px-1.5 text-gray-500 hover:bg-gray-100 disabled:opacity-30" aria-label="Bajar">↓</button>
              <button
                type="button"
                onClick={() => {
                  if (confirm(`¿Quitar "${titulo(d, i)}"?`)) {
                    onChange(valor.filter((_, j) => j !== i));
                    setAbierto(-1);
                  }
                }}
                className="rounded px-1.5 text-xs text-gray-500 hover:bg-error-50 hover:text-error-700"
              >
                Quitar
              </button>
            </div>
            {abierto === i && (
              <div className="space-y-4 border-t border-gray-100 p-3">
                {subcampos.map((s) => (
                  <CampoEditor key={s.clave} campo={s} seccion={seccion} valor={d[s.clave] ?? vacio(s)} onChange={(v) => onChange(valor.map((x, j) => (j === i ? { ...x, [s.clave]: v } : x)))} />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

import { inflateRawSync } from 'node:zlib';

/**
 * Lee planillas .xlsx y .csv sin librerías externas (solo en el servidor).
 * Devuelve cada hoja como una matriz de textos.
 */
export type Hoja = { nombre: string; filas: string[][] };

export function leerPlanilla(datos: Uint8Array, archivo: string): Hoja[] {
  const buf = Buffer.from(datos);
  if (/\.xlsx$/i.test(archivo) || (buf[0] === 0x50 && buf[1] === 0x4b)) return leerXlsx(buf);
  return [{ nombre: archivo.replace(/\.[^.]+$/, ''), filas: leerCsv(buf.toString('utf8').replace(/^﻿/, '')) }];
}

// ---------- CSV (separador ; o , detectado solo) ----------
function leerCsv(texto: string): string[][] {
  const primera = texto.split(/\r?\n/, 1)[0] ?? '';
  const sep = (primera.match(/;/g)?.length ?? 0) >= (primera.match(/,/g)?.length ?? 0) ? ';' : ',';
  const filas: string[][] = [];
  let fila: string[] = [];
  let celda = '';
  let comillas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (comillas) {
      if (c === '"' && texto[i + 1] === '"') { celda += '"'; i++; }
      else if (c === '"') comillas = false;
      else celda += c;
    } else if (c === '"') comillas = true;
    else if (c === sep) { fila.push(celda); celda = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && texto[i + 1] === '\n') i++;
      fila.push(celda); filas.push(fila); fila = []; celda = '';
    } else celda += c;
  }
  if (celda || fila.length) { fila.push(celda); filas.push(fila); }
  return filas;
}

// ---------- XLSX (zip + XML) ----------
function descomprimir(buf: Buffer): Map<string, Buffer> {
  const archivos = new Map<string, Buffer>();
  // Fin del directorio central
  let fin = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { fin = i; break; }
  }
  if (fin < 0) throw new Error('El archivo no es un Excel válido.');
  const total = buf.readUInt16LE(fin + 10);
  let p = buf.readUInt32LE(fin + 16);
  for (let n = 0; n < total; n++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) break;
    const metodo = buf.readUInt16LE(p + 10);
    const comprimido = buf.readUInt32LE(p + 20);
    const largoNombre = buf.readUInt16LE(p + 28);
    const largoExtra = buf.readUInt16LE(p + 30);
    const largoComent = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const nombre = buf.toString('utf8', p + 46, p + 46 + largoNombre);
    const inicio = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const datos = buf.subarray(inicio, inicio + comprimido);
    archivos.set(nombre, metodo === 8 ? inflateRawSync(datos) : Buffer.from(datos));
    p += 46 + largoNombre + largoExtra + largoComent;
  }
  return archivos;
}

const desescapar = (s: string) =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d))).replace(/&amp;/g, '&');
const textoDe = (xml: string) => desescapar([...xml.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((m) => m[1]).join(''));

function columna(ref: string): number {
  const letras = ref.replace(/\d+/g, '');
  let n = 0;
  for (const l of letras) n = n * 26 + (l.charCodeAt(0) - 64);
  return n - 1;
}

function leerXlsx(buf: Buffer): Hoja[] {
  const z = descomprimir(buf);
  const leer = (ruta: string) => z.get(ruta)?.toString('utf8') ?? '';
  const compartidos = [...leer('xl/sharedStrings.xml').matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) => textoDe(m[1]));
  const rels = new Map([...leer('xl/_rels/workbook.xml.rels').matchAll(/<Relationship\b[^>]*>/g)].map((m) => {
    const id = /Id="([^"]+)"/.exec(m[0])?.[1] ?? '';
    const destino = /Target="([^"]+)"/.exec(m[0])?.[1] ?? '';
    return [id, destino.replace(/^\/?(xl\/)?/, 'xl/')];
  }));
  const hojas: Hoja[] = [];
  for (const m of leer('xl/workbook.xml').matchAll(/<sheet\b[^>]*>/g)) {
    const nombre = desescapar(/name="([^"]*)"/.exec(m[0])?.[1] ?? '');
    const rid = /r:id="([^"]+)"/.exec(m[0])?.[1] ?? '';
    const xml = leer(rels.get(rid) ?? '');
    const filas: string[][] = [];
    for (const f of xml.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)) {
      const fila: string[] = [];
      for (const c of f[1].matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const attrs = c[1];
        const ref = /r="([A-Z]+\d+)"/.exec(attrs)?.[1];
        const tipo = /t="([^"]+)"/.exec(attrs)?.[1];
        const cuerpo = c[2] ?? '';
        const v = /<v>([\s\S]*?)<\/v>/.exec(cuerpo)?.[1];
        let valor = '';
        if (tipo === 's' && v !== undefined) valor = compartidos[Number(v)] ?? '';
        else if (tipo === 'inlineStr') valor = textoDe(cuerpo);
        else if (v !== undefined) valor = desescapar(v);
        const i = ref ? columna(ref) : fila.length;
        while (fila.length < i) fila.push('');
        fila[i] = valor;
      }
      filas.push(fila);
    }
    hojas.push({ nombre, filas });
  }
  return hojas;
}

/** "$ 18.000", "18000", "18.000,50" o 18000.5 (número de Excel) → número */
export function numeroDePlanilla(v: string): number {
  const t = String(v ?? '').trim().replace(/[$\s]/g, '');
  if (!t) return NaN;
  if (/^\d+(\.\d+)?$/.test(t) && !/^\d{1,3}(\.\d{3})+$/.test(t)) return Number(t); // número crudo de Excel
  return Number(t.replace(/\./g, '').replace(',', '.'));
}

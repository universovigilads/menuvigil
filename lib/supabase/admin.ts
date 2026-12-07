import { createClient } from '@supabase/supabase-js';

/**
 * Cliente con la clave secreta de Supabase: SOLO para usar en el servidor
 * (crear usuarios, cambiar contraseñas). Nunca importarlo en un componente 'use client'.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secret) return null;
  return createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
}

/** Contraseña inicial fácil de dictar: sin letras confusas (0/O, 1/l). */
export function generarClave(): string {
  const letras = 'abcdefghjkmnpqrstuvwxyz';
  const numeros = '23456789';
  const r = (s: string) => s[crypto.getRandomValues(new Uint32Array(1))[0] % s.length];
  const parte = (n: number, s: string) => Array.from({ length: n }, () => r(s)).join('');
  return `${parte(4, letras)}-${parte(4, numeros)}-${parte(4, letras)}`;
}

/** "Chachingo Arístides" → "chachingo-aristides" */
export function slug(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

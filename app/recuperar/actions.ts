'use server';

import { createClient } from '@/lib/supabase/server';
import type { EstadoForm } from '@/app/login/actions';

export async function enviarRecuperacion(_prev: EstadoForm, formData: FormData): Promise<EstadoForm> {
  const email = String(formData.get('email') ?? '').trim();
  if (!email) return { error: 'Ingresá tu email.' };

  const supabase = await createClient();
  const sitio = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${sitio}/auth/confirm?next=/nueva-clave` });

  // Mismo mensaje exista o no la cuenta, para no revelar qué emails están registrados.
  return { ok: 'Si el email está registrado, te llegó un link para crear una contraseña nueva.' };
}

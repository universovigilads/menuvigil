'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { emailDeUsuario } from '@/lib/usuarios';

export type EstadoForm = { error?: string; ok?: string } | undefined;

export async function iniciarSesion(_prev: EstadoForm, formData: FormData): Promise<EstadoForm> {
  const usuario = String(formData.get('usuario') ?? formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  if (!usuario || !password) return { error: 'Completá usuario y contraseña.' };
  const email = emailDeUsuario(usuario);

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: 'Usuario o contraseña incorrectos.' };

  redirect('/');
}

'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { EstadoForm } from '@/app/login/actions';

export async function guardarClave(_prev: EstadoForm, formData: FormData): Promise<EstadoForm> {
  const password = String(formData.get('password') ?? '');
  const password2 = String(formData.get('password2') ?? '');
  if (password.length < 8) return { error: 'La contraseña tiene que tener al menos 8 caracteres.' };
  if (password !== password2) return { error: 'Las contraseñas no coinciden.' };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: 'No pudimos guardar la contraseña. Pedí un link nuevo e intentá otra vez.' };

  redirect('/');
}

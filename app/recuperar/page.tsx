import type { Metadata } from 'next';
import AuthShell from '@/components/AuthShell';
import RecuperarForm from './RecuperarForm';

export const metadata: Metadata = { title: 'Recuperar contraseña' };

export default function RecuperarPage() {
  return (
    <AuthShell title="Recuperar contraseña" subtitle="Te enviamos un link a tu email para crear una contraseña nueva.">
      <RecuperarForm />
    </AuthShell>
  );
}

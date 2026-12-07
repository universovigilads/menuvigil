import type { Metadata } from 'next';
import AuthShell from '@/components/AuthShell';
import NuevaClaveForm from './NuevaClaveForm';

export const metadata: Metadata = { title: 'Nueva contraseña' };

export default function NuevaClavePage() {
  return (
    <AuthShell title="Nueva contraseña" subtitle="Elegí una contraseña de al menos 8 caracteres.">
      <NuevaClaveForm />
    </AuthShell>
  );
}

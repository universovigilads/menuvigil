import type { Metadata } from 'next';
import AuthShell from '@/components/AuthShell';
import LoginForm from './LoginForm';

export const metadata: Metadata = { title: 'Iniciar sesión' };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <AuthShell title="Iniciar sesión" subtitle="Ingresá con tu usuario y contraseña.">
      {error === 'link' && (
        <div role="alert" className="mb-5 rounded-lg border border-warning-500/30 bg-warning-50 px-4 py-3 text-sm text-warning-700">
          El link venció o ya se usó. Pedí uno nuevo desde “¿Olvidaste tu contraseña?”.
        </div>
      )}
      <LoginForm />
    </AuthShell>
  );
}

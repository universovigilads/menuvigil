import Link from 'next/link';

export default function NoEncontrado() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-gray-50 px-4 text-center">
      <p className="text-5xl font-semibold text-gray-300">404</p>
      <h1 className="text-lg font-semibold text-gray-900">No encontramos esta página</h1>
      <p className="max-w-sm text-sm text-gray-500">Puede que el link esté mal escrito o que lo que buscás ya no exista.</p>
      <Link href="/" className="btn-dark mt-2">Ir al inicio</Link>
    </main>
  );
}

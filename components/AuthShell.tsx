import Image from 'next/image';

/** Estructura común de login, recuperar y nueva contraseña. */
export default function AuthShell({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-gray-50 px-4 py-6">
      <div className="w-full max-w-[440px]">
        <div className="mb-6 flex justify-center">
          <Image src="/logos/vigil.svg" alt="Casa Vigil" width={150} height={106} priority unoptimized />
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-7 shadow-[0_1px_3px_rgba(16,24,40,0.06)]">
          <h1 className="text-2xl font-semibold text-gray-900">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-gray-500">{subtitle}</p>}
          <div className="mt-6">{children}</div>
        </div>
      </div>

      <a
        href="https://pantech.com.ar"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-4 right-5 flex items-center gap-2 text-xs text-gray-400 transition hover:text-gray-500 [&>img]:opacity-40 [&>img]:grayscale hover:[&>img]:opacity-60"
      >
        <span>Desarrollado por</span>
        <Image src="/logos/pantech.png" alt="Pantech" width={66} height={17} />
      </a>
    </main>
  );
}

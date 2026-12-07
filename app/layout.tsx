import type { Metadata } from 'next';
import { Outfit } from 'next/font/google';
import './globals.css';

const outfit = Outfit({ subsets: ['latin'], variable: '--font-outfit', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'Menú Vigil · Panel de gestión', template: '%s · Menú Vigil' },
  description: 'Menú Vigil: la app de gestión de Vigil para cartas y QR, vouchers, gift cards y el contenido de universovigil.com.',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={outfit.variable}>
      <body className="min-h-screen font-sans antialiased">{children}</body>
    </html>
  );
}

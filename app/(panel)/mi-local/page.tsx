import { redirect } from 'next/navigation';

// "Validar y canjear" se unificó con Gift cards.
export default async function MiLocalPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  redirect(q ? `/gift-cards?q=${encodeURIComponent(q)}` : '/gift-cards');
}

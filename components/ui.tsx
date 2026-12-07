import Link from 'next/link';
import Icon, { type IconKey } from '@/components/Icon';

export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
        {subtitle && <p className="mt-0.5 text-sm text-gray-500">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-3">{children}</div>}
    </div>
  );
}

const TONOS = {
  brand: 'bg-brand-50 text-brand-500',
  success: 'bg-success-50 text-success-700',
  warning: 'bg-warning-50 text-warning-700',
  error: 'bg-error-50 text-error-700',
  violet: 'bg-violet-50 text-violet-500',
  gray: 'bg-gray-100 text-gray-700',
} as const;
export type Tono = keyof typeof TONOS;

export function StatCard({ label, value, hint, icon, tono = 'brand' }: { label: string; value: string | number; hint?: string; icon: IconKey; tono?: Tono }) {
  return (
    <div className="card flex h-full flex-col gap-3">
      <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${TONOS[tono]}`}>
        <Icon name={icon} size={18} strokeWidth={2} />
      </span>
      <div className="min-w-0">
        <p className="text-[13px] text-gray-500">{label}</p>
        <p className="mt-0.5 whitespace-nowrap text-2xl font-semibold text-gray-900">{value}</p>
        {hint && <p className="mt-0.5 text-xs text-gray-500">{hint}</p>}
      </div>
    </div>
  );
}

export function Badge({ tono = 'gray', children }: { tono?: Tono; children: React.ReactNode }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${TONOS[tono]}`}>{children}</span>;
}

export function QuickLink({ href, icon, title, text, tono = 'brand' }: { href: string; icon: IconKey; title: string; text: string; tono?: Tono }) {
  return (
    <Link href={href} className="card flex h-full items-center gap-3 transition hover:border-brand-300">
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${TONOS[tono]}`}>
        <Icon name={icon} size={18} strokeWidth={2} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-gray-900">{title}</span>
        <span className="block text-xs text-gray-500">{text}</span>
      </span>
      <Icon name="chevron" size={16} className="text-gray-400" />
    </Link>
  );
}

export function EnConstruccion({ etapa, items }: { etapa: string; items: string[] }) {
  return (
    <div className="card">
      <div className="flex items-center gap-3">
        <Badge tono="warning">En construcción · {etapa}</Badge>
      </div>
      <p className="mt-3 text-sm text-gray-600">Esta sección se completa en la etapa indicada. Va a incluir:</p>
      <ul className="mt-3 space-y-2">
        {items.map((i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
            <Icon name="check" size={16} className="mt-0.5 text-success-500" />
            {i}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function money(n: number | string | null | undefined) {
  return '$ ' + Math.round(Number(n) || 0).toLocaleString('es-AR');
}

export function fecha(iso: string | null | undefined) {
  if (!iso) return '—';
  const [y, m, d] = iso.slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
}

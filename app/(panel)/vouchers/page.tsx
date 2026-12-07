import { redirect } from 'next/navigation';

// Vouchers y convenios quedan en pausa por ahora.
export default function VouchersPage() {
  redirect('/panel');
}

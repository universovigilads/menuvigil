import { type NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';

export async function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Todo menos archivos estáticos, imágenes, PDF de plantillas y la carta online pública (/menu)
  matcher: ['/((?!_next/static|_next/image|favicon.ico|logos/|plantillas/|menu/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|pdf)$).*)'],
};

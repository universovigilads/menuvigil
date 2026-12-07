import { type NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';

export async function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Todo menos archivos estáticos, imágenes y PDF de plantillas
  matcher: ['/((?!_next/static|_next/image|favicon.ico|logos/|plantillas/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|pdf)$).*)'],
};

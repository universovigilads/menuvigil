/**
 * Login por nombre de usuario.
 * Supabase necesita un email, así que el usuario "bur-22" es internamente "bur-22@menuvigil.com".
 * Quien tenga un email real (admins) puede seguir entrando con su email.
 */
export const DOMINIO_USUARIOS = 'menuvigil.com';

/** "Bur-22" → "bur-22@menuvigil.com"; "nico@pantech.com.ar" queda igual. */
export function emailDeUsuario(valor: string): string {
  const v = valor.trim().toLowerCase();
  if (v.includes('@')) return v;
  return `${v.replace(/[^a-z0-9._-]/g, '')}@${DOMINIO_USUARIOS}`;
}

/** "bur-22@menuvigil.com" → "bur-22"; un email real se muestra completo. */
export function usuarioDeEmail(email: string): string {
  const sufijo = `@${DOMINIO_USUARIOS}`;
  return email.endsWith(sufijo) ? email.slice(0, -sufijo.length) : email;
}

export function esUsuarioInterno(email: string): boolean {
  return email.endsWith(`@${DOMINIO_USUARIOS}`);
}

/** Letras, números, punto, guion; de 2 a 40 caracteres. */
export function usuarioValido(u: string): boolean {
  return /^[a-z0-9][a-z0-9._-]{1,39}$/.test(u);
}

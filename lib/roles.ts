export type Rol = 'admin' | 'comercial' | 'cartas' | 'editor' | 'encargado';

export const ROLES: Record<Rol, { label: string; inicio: string; descripcion: string }> = {
  admin: { label: 'Administrador', inicio: '/panel', descripcion: 'Ve y gestiona todo' },
  comercial: { label: 'Comercial', inicio: '/panel', descripcion: 'Convenios, vouchers y gift cards' },
  cartas: { label: 'Gestor de cartas', inicio: '/cartas', descripcion: 'Precios, cartas, PDF y QR' },
  editor: { label: 'Editor web', inicio: '/contenido-web', descripcion: 'Textos, botones y links del sitio' },
  encargado: { label: 'Encargado de restaurante', inicio: '/mi-local', descripcion: 'Valida y canjea en su local' },
};

export type IconName = 'panel' | 'web' | 'cartas' | 'vouchers' | 'gift' | 'local' | 'usuarios';

export type NavItem = { href: string; label: string; icon: IconName; grupo: string; roles: Rol[] };

export const NAV: NavItem[] = [
  { href: '/panel', label: 'Panel', icon: 'panel', grupo: 'Menú', roles: ['admin', 'comercial'] },
  { href: '/contenido-web', label: 'Contenido web', icon: 'web', grupo: 'Menú', roles: ['admin', 'editor'] },
  { href: '/cartas', label: 'Cartas y QR', icon: 'cartas', grupo: 'Menú', roles: ['admin', 'cartas'] },
  { href: '/vouchers', label: 'Vouchers', icon: 'vouchers', grupo: 'Menú', roles: ['admin', 'comercial'] },
  { href: '/gift-cards', label: 'Gift cards', icon: 'gift', grupo: 'Menú', roles: ['admin', 'comercial'] },
  { href: '/mi-local', label: 'Mi local', icon: 'local', grupo: 'Locales', roles: ['admin', 'comercial', 'encargado'] },
  { href: '/usuarios', label: 'Usuarios y roles', icon: 'usuarios', grupo: 'Administración', roles: ['admin'] },
];

export function navPara(rol: Rol): NavItem[] {
  return NAV.filter((n) => n.roles.includes(rol));
}

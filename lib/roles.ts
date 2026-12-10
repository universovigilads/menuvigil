export type Rol = 'admin' | 'comercial' | 'cartas' | 'editor' | 'encargado';

export const ROLES: Record<Rol, { label: string; inicio: string; descripcion: string }> = {
  admin: { label: 'Administrador', inicio: '/panel', descripcion: 'Ve y gestiona todo' },
  comercial: { label: 'Comercial', inicio: '/panel', descripcion: 'Carga y controla gift cards' },
  cartas: { label: 'Gestor de cartas', inicio: '/cartas', descripcion: 'Precios, cartas, PDF y QR' },
  editor: { label: 'Editor web', inicio: '/contenido-web', descripcion: 'Textos, botones y links del sitio' },
  encargado: { label: 'Usuario de local', inicio: '/gift-cards', descripcion: 'Valida y canjea gift cards de su local' },
};

export type IconName = 'panel' | 'web' | 'cartas' | 'vouchers' | 'gift' | 'local' | 'usuarios' | 'clock' | 'disco';

export type NavItem = { href: string; label: string; icon: IconName; grupo: string; roles: Rol[] };

export const NAV: NavItem[] = [
  { href: '/panel', label: 'Panel', icon: 'panel', grupo: 'Menú', roles: ['admin', 'comercial'] },
  { href: '/contenido-web', label: 'Contenido web', icon: 'web', grupo: 'Menú', roles: ['admin', 'editor'] },
  { href: '/cartas', label: 'Cartas y QR', icon: 'cartas', grupo: 'Menú', roles: ['admin', 'cartas', 'encargado'] },
  { href: '/gift-cards', label: 'Gift cards', icon: 'gift', grupo: 'Menú', roles: ['admin', 'comercial', 'encargado'] },
  { href: '/usuarios', label: 'Usuarios y roles', icon: 'usuarios', grupo: 'Administración', roles: ['admin'] },
  { href: '/actividad', label: 'Actividad', icon: 'clock', grupo: 'Administración', roles: ['admin'] },
  { href: '/almacenamiento', label: 'Almacenamiento', icon: 'disco', grupo: 'Administración', roles: ['admin'] },
];

/** Roles que pueden cargar, editar y eliminar gift cards. */
export const EDITAN_GIFT_CARDS: Rol[] = ['admin', 'comercial'];

export function navPara(rol: Rol): NavItem[] {
  return NAV.filter((n) => n.roles.includes(rol));
}

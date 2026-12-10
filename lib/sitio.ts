/**
 * Estructura del contenido de universovigil.com.
 * Para sumar o quitar un campo cuando se apruebe el diseño, se cambia solo este archivo:
 * lo ya cargado se conserva (los campos que se quitan simplemente dejan de mostrarse).
 */

export type TipoCampo = 'texto' | 'parrafo' | 'url' | 'boton' | 'imagen' | 'lista';

export type Campo = {
  clave: string;
  etiqueta: string;
  tipo: TipoCampo;
  ayuda?: string;
  max?: number; // largo máximo de texto
  campos?: Campo[]; // para listas: los campos de cada elemento
  elemento?: string; // para listas: cómo se llama cada elemento ("marca", "local")
};

export type Seccion = { clave: string; nombre: string; descripcion: string; campos: Campo[] };

export type Boton = { texto: string; url: string };
export type Valor = string | Boton | Datos[];
export type Datos = Record<string, Valor>;

export const SECCIONES: Seccion[] = [
  {
    clave: 'inicio',
    nombre: 'Portada',
    descripcion: 'Lo primero que se ve al entrar al sitio',
    campos: [
      { clave: 'titulo', etiqueta: 'Título', tipo: 'texto', max: 80 },
      { clave: 'subtitulo', etiqueta: 'Bajada', tipo: 'parrafo', max: 240 },
      { clave: 'imagen', etiqueta: 'Imagen o foto de fondo', tipo: 'imagen', ayuda: 'Horizontal, idealmente 1920 × 1080' },
      { clave: 'boton_principal', etiqueta: 'Botón principal', tipo: 'boton' },
      { clave: 'boton_secundario', etiqueta: 'Botón secundario', tipo: 'boton' },
    ],
  },
  {
    clave: 'historia',
    nombre: 'Historia',
    descripcion: 'Quiénes son Alejandro Vigil y el universo de marcas',
    campos: [
      { clave: 'titulo', etiqueta: 'Título', tipo: 'texto', max: 80 },
      { clave: 'texto', etiqueta: 'Texto', tipo: 'parrafo', max: 2000, ayuda: 'Dejá una línea en blanco entre párrafos' },
      { clave: 'cita', etiqueta: 'Frase destacada', tipo: 'parrafo', max: 240 },
      { clave: 'imagen', etiqueta: 'Foto', tipo: 'imagen' },
    ],
  },
  {
    clave: 'marcas',
    nombre: 'Marcas',
    descripcion: 'Cada restaurante y proyecto del grupo',
    campos: [
      { clave: 'titulo', etiqueta: 'Título de la sección', tipo: 'texto', max: 80 },
      { clave: 'intro', etiqueta: 'Introducción', tipo: 'parrafo', max: 400 },
      {
        clave: 'items', etiqueta: 'Marcas', tipo: 'lista', elemento: 'marca',
        campos: [
          { clave: 'nombre', etiqueta: 'Nombre', tipo: 'texto', max: 60 },
          { clave: 'descripcion', etiqueta: 'Descripción', tipo: 'parrafo', max: 500 },
          { clave: 'logo', etiqueta: 'Logo', tipo: 'imagen' },
          { clave: 'foto', etiqueta: 'Foto', tipo: 'imagen' },
          { clave: 'web', etiqueta: 'Sitio web', tipo: 'url' },
          { clave: 'reservas', etiqueta: 'Link de reservas', tipo: 'url' },
          { clave: 'instagram', etiqueta: 'Instagram', tipo: 'url' },
        ],
      },
    ],
  },
  {
    clave: 'locales',
    nombre: 'Locales',
    descripcion: 'Direcciones, horarios y contacto de cada local',
    campos: [
      { clave: 'titulo', etiqueta: 'Título de la sección', tipo: 'texto', max: 80 },
      {
        clave: 'items', etiqueta: 'Locales', tipo: 'lista', elemento: 'local',
        campos: [
          { clave: 'nombre', etiqueta: 'Nombre', tipo: 'texto', max: 60 },
          { clave: 'marca', etiqueta: 'Marca', tipo: 'texto', max: 60 },
          { clave: 'direccion', etiqueta: 'Dirección', tipo: 'texto', max: 120 },
          { clave: 'horarios', etiqueta: 'Horarios', tipo: 'parrafo', max: 300, ayuda: 'Un renglón por día o franja' },
          { clave: 'telefono', etiqueta: 'Teléfono / WhatsApp', tipo: 'texto', max: 40 },
          { clave: 'mapa', etiqueta: 'Link de Google Maps', tipo: 'url' },
          { clave: 'reservas', etiqueta: 'Link de reservas', tipo: 'url' },
          { clave: 'foto', etiqueta: 'Foto', tipo: 'imagen' },
        ],
      },
    ],
  },
  {
    clave: 'reservas',
    nombre: 'Reservas',
    descripcion: 'Dónde reservar en cada marca',
    campos: [
      { clave: 'titulo', etiqueta: 'Título', tipo: 'texto', max: 80 },
      { clave: 'texto', etiqueta: 'Texto', tipo: 'parrafo', max: 400 },
      {
        clave: 'items', etiqueta: 'Botones de reserva', tipo: 'lista', elemento: 'botón',
        campos: [
          { clave: 'marca', etiqueta: 'Marca o local', tipo: 'texto', max: 60 },
          { clave: 'url', etiqueta: 'Link de reservas', tipo: 'url' },
        ],
      },
    ],
  },
  {
    clave: 'tienda',
    nombre: 'Tienda',
    descripcion: 'Acceso a la tienda online (Shopify)',
    campos: [
      { clave: 'titulo', etiqueta: 'Título', tipo: 'texto', max: 80 },
      { clave: 'texto', etiqueta: 'Texto', tipo: 'parrafo', max: 400 },
      { clave: 'imagen', etiqueta: 'Imagen', tipo: 'imagen' },
      { clave: 'boton', etiqueta: 'Botón a la tienda', tipo: 'boton' },
    ],
  },
  {
    clave: 'pie',
    nombre: 'Pie y redes',
    descripcion: 'Contacto y redes que aparecen al final de todas las páginas',
    campos: [
      { clave: 'email', etiqueta: 'Email de contacto', tipo: 'texto', max: 120 },
      { clave: 'telefono', etiqueta: 'Teléfono', tipo: 'texto', max: 40 },
      { clave: 'direccion', etiqueta: 'Dirección', tipo: 'texto', max: 160 },
      { clave: 'instagram', etiqueta: 'Instagram', tipo: 'url' },
      { clave: 'facebook', etiqueta: 'Facebook', tipo: 'url' },
      { clave: 'legal', etiqueta: 'Texto legal', tipo: 'parrafo', max: 400, ayuda: 'Ej.: "Beber con moderación. Prohibida su venta a menores de 18 años."' },
    ],
  },
  {
    clave: 'seo',
    nombre: 'Google y redes sociales',
    descripcion: 'Cómo aparece el sitio en Google y al compartirlo por WhatsApp o redes',
    campos: [
      { clave: 'titulo', etiqueta: 'Título en Google', tipo: 'texto', max: 60, ayuda: 'Hasta 60 caracteres' },
      { clave: 'descripcion', etiqueta: 'Descripción en Google', tipo: 'parrafo', max: 160, ayuda: 'Hasta 160 caracteres' },
      { clave: 'imagen', etiqueta: 'Imagen al compartir', tipo: 'imagen', ayuda: '1200 × 630' },
    ],
  },
  {
    clave: 'redirecciones',
    nombre: 'Redirecciones',
    descripcion: 'Direcciones del sitio viejo que tienen que seguir funcionando',
    campos: [
      {
        clave: 'items', etiqueta: 'Redirecciones', tipo: 'lista', elemento: 'redirección',
        campos: [
          { clave: 'desde', etiqueta: 'Dirección vieja', tipo: 'texto', max: 200, ayuda: 'Ej.: /bodega/vinos' },
          { clave: 'hacia', etiqueta: 'Lleva a', tipo: 'url', ayuda: 'Ej.: /marcas o https://…' },
        ],
      },
    ],
  },
];

export const seccionPorClave = (clave: string) => SECCIONES.find((s) => s.clave === clave) ?? null;

const URL_OK = /^(https?:\/\/|\/|#|mailto:|tel:)/i;

/** Valida y limpia lo que llega del formulario según la estructura. Devuelve los datos limpios o el primer error. */
export function limpiar(campos: Campo[], entrada: unknown, prefijo = ''): { datos: Datos } | { error: string } {
  const src = (entrada && typeof entrada === 'object' ? entrada : {}) as Record<string, unknown>;
  const datos: Datos = {};
  for (const c of campos) {
    const v = src[c.clave];
    const nombre = prefijo + c.etiqueta;
    if (c.tipo === 'lista') {
      const arr = Array.isArray(v) ? v.slice(0, 100) : [];
      const items: Datos[] = [];
      for (let i = 0; i < arr.length; i++) {
        const r = limpiar(c.campos ?? [], arr[i], `${c.elemento ?? 'Elemento'} ${i + 1} · `);
        if ('error' in r) return r;
        if (Object.values(r.datos).some((x) => (typeof x === 'string' ? x : x && typeof x === 'object' && 'url' in x ? (x as Boton).url || (x as Boton).texto : '') !== '')) items.push(r.datos);
      }
      datos[c.clave] = items;
    } else if (c.tipo === 'boton') {
      const b = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
      const texto = String(b.texto ?? '').trim().slice(0, 40);
      const url = String(b.url ?? '').trim().slice(0, 500);
      if (url && !URL_OK.test(url)) return { error: `${nombre}: el link tiene que empezar con https://, / o mailto:` };
      datos[c.clave] = { texto, url };
    } else {
      const s = String(v ?? '').replace(/\r\n/g, '\n').trim();
      if (c.max && s.length > c.max) return { error: `${nombre}: tiene ${s.length} caracteres y el máximo es ${c.max}` };
      if ((c.tipo === 'url' || c.tipo === 'imagen') && s && !URL_OK.test(s)) return { error: `${nombre}: el link tiene que empezar con https:// o /` };
      datos[c.clave] = s.slice(0, 5000);
    }
  }
  return { datos };
}

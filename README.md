# Menú Vigil · menuvigil.com

App de gestión de todo Vigil, publicada en **menuvigil.com**: login con roles, panel general, cartas y QR, vouchers, gift cards y el contenido del sitio **universovigil.com** (el sitio web es un proyecto aparte; esta app lo administra).
Hecho con **Next.js 15 (App Router) + TypeScript + Tailwind CSS 4 + Supabase**. Se publica en **Vercel** con el dominio **menuvigil.com**.

Desarrollado por Pantech.

---

## 1. Requisitos en tu computadora

- Node.js 20 o superior (`node -v`)
- Git (`git --version`)
- Una terminal (en Windows: PowerShell o la terminal de VS Code)

## 2. Instalar el proyecto

```bash
cd menuvigil
npm install
```

## 3. Preparar Supabase (una sola vez)

1. **Crear las tablas:** Supabase › SQL Editor › New query. Pegá todo el contenido de `supabase/migrations/0001_estructura_inicial.sql` y tocá **Run**.
   Crea los roles, las tablas, la seguridad por filas, los 14 locales, las secciones del sitio y los buckets de archivos.
2. **Cerrar el registro abierto:** Authentication › Sign In / Providers › Email: desactivá **Allow new users to sign up**. Los usuarios entran solo por invitación.
3. **URLs permitidas:** Authentication › URL Configuration
   - Site URL: `https://menuvigil.com`
   - Redirect URLs: `http://localhost:3000/**`, `https://menuvigil.com/**`, `https://*.vercel.app/**`
4. **Tu usuario administrador:**
   - Authentication › Users › **Add user** › Create new user (tu email y una contraseña, con *Auto Confirm User* marcado).
   - En SQL Editor ejecutá, con tu email:
     ```sql
     update public.perfiles set rol = 'admin', nombre = 'Nico B.' where email = 'TU_EMAIL';
     ```

## 4. Variables de entorno

Copiá `.env.example` como `.env.local` y completá con Supabase › Project Settings › API:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

`.env.local` no se sube a GitHub (está en `.gitignore`).

## 5. Correrlo en tu computadora

```bash
npm run dev
```

Abrí http://localhost:3000 e ingresá con tu usuario administrador.

## 6. Subirlo a GitHub

Creá en GitHub un repositorio **vacío** y privado llamado `menuvigil` (sin README ni .gitignore). Después:

```bash
git init
git add .
git commit -m "Proyecto base: login, roles y panel"
git branch -M main
git remote add origin https://github.com/pantech-mza/menuvigil.git
git push -u origin main
```

## 7. Publicarlo en Vercel

1. Vercel › **Add New… › Project** › importá `pantech-mza/menuvigil`.
2. En **Environment Variables** cargá las tres variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` = `https://menuvigil.com`
3. **Deploy.** Cada `git push` a `main` vuelve a publicar solo.

## 8. Apuntar el dominio menuvigil.com

1. Vercel › tu proyecto › Settings › **Domains** › agregá `menuvigil.com` y `www.menuvigil.com`.
2. En el panel DNS de donde compraste el dominio, cargá los registros que te muestra Vercel. Normalmente son:
   - `A` · `@` · `76.76.21.21`
   - `CNAME` · `www` · `cname.vercel-dns.com`
3. Esperá a que Vercel marque el dominio como **Valid** (de minutos a unas horas). El certificado HTTPS se crea solo.

---

## Roles

| Rol | Entra a | Ve |
| --- | --- | --- |
| Administrador | Panel | Todo |
| Comercial | Panel | Panel, vouchers, gift cards y validación |
| Gestor de cartas | Cartas y QR | Cartas, precios, PDF y QR |
| Editor web | Contenido web | Textos, botones y links del sitio |
| Encargado de restaurante | Mi local | Solo lo asignado a su local |

Un usuario nuevo entra **sin rol** y ve "Tu usuario todavía no tiene acceso" hasta que un administrador le asigna rol (y local, si es encargado) en **Usuarios y roles**.
Para sumar personas: Supabase › Authentication › Users › **Invite user**. Les llega un mail para crear su contraseña.

La seguridad no depende solo de la pantalla: la base de datos (RLS) impide que un encargado vea o toque datos de otro local, y el canje pasa por funciones que validan local, vencimiento y estado.

## Estructura

```
app/
  login/            Inicio de sesión
  recuperar/        Pedir link para nueva contraseña
  nueva-clave/      Crear contraseña nueva
  auth/confirm/     Destino de los links de Supabase
  sin-acceso/       Usuario sin rol asignado
  (panel)/          Todo lo que va con menú lateral
    panel/          Panel general (admin y comercial)
    usuarios/       Usuarios y roles (admin)
    contenido-web/  cartas/  vouchers/  gift-cards/  mi-local/
components/         Menú y barra (Shell), tarjetas, íconos
lib/                Supabase, roles y sesión
supabase/migrations Estructura de la base
public/logos        Casa Vigil y Pantech
```

## Próximos pasos (según el checklist)

- Etapa 3 · Cartas, precios, PDF y QR
- Etapa 4 · Gift cards, vouchers y Mi local
- Etapa 5 · Sitio universovigil.com y contenido web

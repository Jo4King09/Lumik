# Configurar Supabase

## 1. Crear el proyecto
1. Crea una cuenta en https://supabase.com y un proyecto nuevo llamado `lumik` (región São Paulo).
2. Guarda la contraseña de la base de datos en un lugar seguro.

## 2. Crear las tablas
Cada archivo de `supabase/migrations/` se aplica una vez, en orden:
1. En Supabase abre **SQL Editor** → **New query**.
2. Pega el contenido del archivo de migración y presiona **Run**.

Más adelante podemos usar la CLI de Supabase para aplicarlas automáticamente.

## 3. Configurar el inicio de sesión
En **Authentication → URL Configuration**:
- **Site URL**: `https://lumik-eight.vercel.app` (dirección de producción en Vercel).
- **Redirect URLs**: agrega `https://lumik-eight.vercel.app/**`, `https://*-lumik1.vercel.app/**` (enlaces de prueba) y `http://localhost:3000/**`.

## 4. Copiar las claves
En **Project Settings → API Keys** copia:
- `NEXT_PUBLIC_SUPABASE_URL`: la URL del proyecto.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: la *publishable key* (empieza con `sb_publishable_`).

Pégalas en:
- **Vercel** → proyecto lumik → **Settings → Environment Variables** (Production y Preview). Después vuelve a desplegar.
- Tu computador: copia `.env.example` como `.env.local` y complétalo.

Nunca compartas la *secret key*: no la necesitamos en la app.

## 5. Volver a publicar
Las variables nuevas solo se aplican a publicaciones nuevas. Basta con un nuevo commit en la rama, o en Vercel: **Deployments → ⋯ → Redeploy** (sin marcar "Use existing Build Cache").

## 6. Nombrar a quienes revisan preguntas
Las preguntas del banco llegan a los alumnos solo cuando un revisor las aprueba en la página **/revisar**. Para nombrar a alguien que ya tiene cuenta en Lumik, corre esto en **SQL Editor** con su correo:

```sql
update public.profiles set is_reviewer = true
where id = (select id from auth.users where email = 'correo@ejemplo.cl');
```

Para quitarle el permiso, cambia `true` por `false`.

## 7. Conectar la IA que crea preguntas
Lumik usa Workers AI de Cloudflare, que tiene un cupo gratis diario.

1. En [dash.cloudflare.com](https://dash.cloudflare.com) abre **Workers AI** → **Use REST API**.
2. Crea la clave con **Create a Workers AI API Token** y copia también el **Account ID**.
3. En Vercel → **Settings → Environment Variables** agrega `CLOUDFLARE_ACCOUNT_ID` y `CLOUDFLARE_API_TOKEN` (Production y Preview) y vuelve a publicar.

A la IA solo se le manda asignatura, nivel, habilidad, dificultad y enunciados que ya existen. **Nunca** datos de alumnos.

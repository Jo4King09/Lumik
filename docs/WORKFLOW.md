# Cómo trabajamos en Lumik

Claude escribe el código y Joaquín revisa y aprueba. Todo pasa por GitHub.

## 1. Las tareas viven en Issues

- Cada cosa por hacer es un **issue** (funcionalidad, error o mejora).
- Cada issue pertenece a una **etapa** (milestone) de la [hoja de ruta](ROADMAP.md).
- Las **etiquetas** dicen de qué tipo es y a qué parte de la app toca.
- Para pedir algo nuevo: abre un issue con la plantilla "Funcionalidad" o "Error", o pídelo en el chat del proyecto.

## 2. Una rama por tarea

- `main` es la versión estable. Nadie trabaja directo sobre ella.
- Cada tarea se hace en su propia rama, con este formato:
  - `feat/<descripcion-corta>` para algo nuevo (ej. `feat/crear-materia`)
  - `fix/<descripcion-corta>` para un error
  - `chore/<descripcion-corta>` para configuración, documentación o limpieza

## 3. Pull request para cada cambio

- Al terminar una tarea, Claude abre un **pull request (PR)** hacia `main` usando la plantilla.
- El PR dice qué cambió, cómo probarlo y qué issue cierra (`Cierra #12`).
- Los PR son pequeños: una tarea por PR, para que sean fáciles de revisar.

## 4. Revisión

- Vercel crea un **enlace de prueba** para cada PR. Ahí Joaquín prueba el cambio sin afectar la versión real.
- Las revisiones automáticas (cuando existan: tipos, lint, pruebas y build) deben pasar en verde.
- Si algo no gusta, se comenta en el PR y Claude lo corrige en la misma rama.
- Joaquín aprueba y hace **merge** (squash). Se borra la rama.

## 5. Publicación

- Cada merge a `main` se publica solo en Vercel (producción).
- Los cambios en la base de datos van como **migraciones** de Supabase dentro del mismo PR, nunca a mano en producción.

## Mensajes de commit

Formato corto, en español: `tipo: qué cambió`

- `feat: crear materias desde el panel del profesor`
- `fix: el alumno no veía las tareas del curso`
- `chore: configurar Tailwind`
- `docs: actualizar hoja de ruta`

## Entornos

| Entorno | Dónde | Para qué |
|---|---|---|
| Local | Tu computador (carpeta Lumik) | Probar en `localhost` |
| Prueba | Enlace de Vercel de cada PR | Revisar antes de aprobar |
| Producción | Dominio principal en Vercel | Lo que ven profesores y alumnos |

Para tener el código en tu computador: `git clone https://github.com/Jo4King09/Lumik.git` dentro de tu carpeta, y `git pull` después de cada merge.

## Secretos

Las claves (Supabase, pagos) van en `.env.local` en tu computador y en la configuración de Vercel. **Nunca** se suben a GitHub.

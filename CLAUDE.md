# Lumik: reglas para Claude

Aula virtual con juegos para alumnos. Eslogan: "Iluminamos el camino para aprender". El dueño es Joaquín; escribe en español y toda la interfaz, los textos de la app y la documentación van en español.

## Cómo trabajar
- Sigue [docs/WORKFLOW.md](docs/WORKFLOW.md): una rama por tarea, PR hacia `main`, nunca push directo a `main`.
- Un PR por issue, pequeño y con la plantilla completa. Enlaza el issue con `Cierra #N`.
- Commits: `tipo: descripción en español` (feat, fix, chore, docs, refactor, test).
- Respeta el orden de [docs/ROADMAP.md](docs/ROADMAP.md). No adelantes el juego multijugador ni los pagos.

## Stack
- Next.js (App Router) + TypeScript estricto + Tailwind CSS.
- Supabase: Postgres, Auth, Storage y Realtime. Cambios de esquema solo con migraciones versionadas en el repo.
- Seguridad por filas (RLS) activada en todas las tablas: un profesor solo ve sus materias; un alumno solo ve los cursos donde está inscrito.
- Publicación en Vercel.

## Código
- Nombres de código (variables, tablas, funciones) en inglés; textos visibles para el usuario en español.
- Nunca subas claves ni `.env*` (salvo `.env.example`).
- Antes de abrir un PR: que pasen tipos, lint, pruebas y build.

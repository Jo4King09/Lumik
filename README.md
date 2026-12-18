# Lumik

**Iluminamos el camino para aprender.**

Lumik es un aula virtual con juegos. Cada profesor crea su materia (por ejemplo, Matemáticas), agrega cursos, sube contenido y asigna tareas. Los alumnos hacen las tareas y además practican con juegos cortos estilo Duolingo, armados con el contenido de su profesor.

## Documentación

- [Cómo trabajamos](docs/WORKFLOW.md): ramas, pull requests, revisiones y publicación.
- [Hoja de ruta](docs/ROADMAP.md): las etapas del proyecto.
- [Primera versión](docs/PRIMERA_VERSION.md): qué hace Lumik en su primera versión.
- [Configurar Supabase](docs/SUPABASE.md): base de datos, login y claves.
- [Sistema de diseño](DESIGN.md): colores, letras, mascota y componentes. Vista previa en `design/preview.html`.

## Probarlo en tu computador

Necesitas [Node.js](https://nodejs.org) 22 o superior.

```bash
git clone https://github.com/Jo4King09/Lumik.git
cd Lumik
npm install
npm run dev
```

Luego abre http://localhost:3000. Otros comandos: `npm run lint`, `npm run typecheck` y `npm run build`.

## Tecnologías

| Para qué | Herramienta |
|---|---|
| Página web y servidor | Next.js 16 + TypeScript |
| Diseño | Tailwind CSS 4 (colores y letras en `src/app/globals.css`) |
| Base de datos, login, archivos y tiempo real | Supabase (Postgres) |
| Publicación y enlaces de prueba | Vercel |
| Código, tareas y revisiones | GitHub |

Más adelante: Phaser (juego multijugador) y Stripe o Mercado Pago (suscripciones).

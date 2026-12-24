# Hoja de ruta de Lumik

## Etapa 1: Definir la primera versión
Documento corto que Joaquín aprueba antes de programar:
- Qué ve y hace el profesor, qué ve y hace el alumno.
- Cómo se organiza: Materia → Curso → Contenido y Tareas.
- Los primeros 2 o 3 tipos de juego (elegir la respuesta, completar, unir parejas).
- Identidad visual básica (colores, logo, tono).

## Etapa 2: Base técnica
- Proyecto Next.js + TypeScript + Tailwind.
- Supabase conectado, con login y roles de profesor y alumno.
- Revisiones automáticas en GitHub (tipos, lint, build).
- Primera versión publicada en Vercel.

## Etapa 3: Lado del profesor y aula
- El profesor crea materias y cursos.
- El profesor sube contenido y crea tareas.
- El alumno se une a un curso con un código, ve el contenido y entrega tareas.

Desde la etapa 4, Lumik tiene dos secciones que avanzan juntas: **Clases** (la maneja el profesor) y **SIMCE** (el alumno practica cuando quiere, y el profesor también puede enviar prácticas). Las dos son para todos los cursos, de 1° básico a 4° medio.

## Etapa 4: Base común de Clases y SIMCE
- Lista de asignaturas, niveles, objetivos de aprendizaje y habilidades.
- Preguntas creadas con IA (Cloudflare Workers AI, cupo gratis). La IA resuelve cada una otra vez y se descartan las que no coinciden. El profesor las crea dentro de una **actividad** de su curso, con un plazo; los alumnos responden y al vencer el plazo hay una revisión.
- Menú con las secciones Clases y SIMCE.
- Nivel de cada alumno, para mostrarle la práctica que le corresponde.

## Etapa 5: Practicar
- Lecciones cortas estilo Duolingo, en Clases y en SIMCE.
- Práctica SIMCE libre: como no hay un profesor que arme la actividad, la IA crea las preguntas cuando el alumno practica.
- El profesor envía prácticas SIMCE a su curso y elige si llevan nota.

## Etapa 6: Contenido para todo el colegio
- Lectura y Matemática en los 12 niveles: pocas preguntas en todos primero, y después crecen parejo.
- Ciencias Naturales, partiendo por los niveles hasta 6° básico.
- Historia, Inglés y las demás asignaturas.
- Solo preguntas y textos originales o de dominio público. No se usan libros con derechos de autor.

## Etapa 7: Progreso y ensayos
- Puntos, racha de días y progreso por alumno, compartidos entre las dos secciones.
- Ensayo SIMCE completo, con tiempo.
- Resultados por habilidad para que el profesor sepa qué reforzar.

## Más adelante
- Preguntas creadas con IA desde el material que sube el profesor.
- Juego multijugador tipo "party" entre compañeros de curso (tiempo real).
- Suscripciones mensuales y anuales.

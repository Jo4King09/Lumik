# Lumik: primera versión

Este documento define qué hace la primera versión de Lumik antes de programarla. Lo marcado como **[propuesta]** es una decisión de Claude que Joaquín puede cambiar.

## Para qué

Que un profesor pueda armar su materia en Lumik y que sus alumnos aprendan con tareas y con juegos cortos hechos con ese mismo contenido. Y que cualquier alumno, de cualquier curso, pueda reforzar lo que mide el SIMCE. El éxito de esta versión: un profesor real arma un curso y sus alumnos vuelven a jugar varios días seguidos.

## Quiénes la usan

Alumnos de **6 a 18 años**, de 1° básico a 4° medio. Cada curso indica su nivel (ej. 3° básico). **[propuesta]** El diseño es claro, con textos cortos y botones grandes, para que sirva a los más chicos sin verse infantil para los de media.

- **Profesor**: crea materias y cursos, sube contenido, crea tareas y preguntas, y ve el progreso de sus alumnos.
- **Alumno**: se une a cursos, ve el contenido, entrega tareas y juega lecciones.
- Al registrarse, cada persona elige si es profesor o alumno. **[propuesta]** Por ahora no hay cuentas de colegio ni administrador.

## Cómo se organiza

```
Materia (ej. Matemáticas)            ← la crea un profesor
 └─ Curso (ej. 7°B 2027)             ← grupo de alumnos, con código para unirse
     └─ Unidad (ej. Fracciones)      ← agrupa todo lo del tema
         ├─ Contenido                ← material para estudiar
         ├─ Tareas                   ← trabajos con fecha de entrega
         └─ Preguntas                ← con ellas se arman los juegos
```

"Curso" es el grupo de alumnos (como 7°B), y los temas se ordenan en **Unidades** dentro del curso. Así los alumnos de un mismo curso son los "compañeros" que más adelante se enfrentarán en el juego multijugador.

## Las dos secciones

- **Clases**: lo que arma el profesor. Materias, cursos, unidades, contenido, tareas y juegos.
- **SIMCE**: práctica por habilidad para todos los niveles, con más énfasis en Lectura y Matemática. El alumno entra cuando quiere, aunque no tenga un profesor en Lumik. El profesor también puede enviar una práctica a su curso.

Las dos usan los mismos tipos de pregunta, los mismos juegos y el mismo progreso del alumno. No hay un banco fijo de preguntas: la IA las crea para cada actividad o práctica. Cada una se comprueba antes de que la vea un alumno: la IA la resuelve otra vez sin ver la respuesta y se descarta si no coincide. El alumno puede avisar de un error y el profesor revisa las que envía.

**[propuesta]** El profesor elige si una práctica SIMCE enviada lleva nota. Lo que el alumno practica por su cuenta nunca lleva nota.

## Lo que hace el profesor

1. **Crear una materia** con nombre, descripción y color.
2. **Crear cursos** dentro de la materia. Cada curso tiene un **código de 6 letras** para que los alumnos se unan.
3. **Crear unidades** dentro del curso y ordenarlas.
4. **Subir contenido** a una unidad: texto con formato, imágenes, PDF y enlaces de video (YouTube).
5. **Crear tareas**: título, instrucciones, archivo opcional y fecha de entrega. Revisa las entregas y pone **nota de 1,0 a 7,0** con un comentario.
6. **Crear actividades** en una unidad: título, plazo y preguntas creadas con IA para la asignatura y el nivel del curso. Las corrige o borra antes de publicar, y al vencer el plazo ve una revisión por alumno y por pregunta. Hay 3 tipos:
   - **Elegir la respuesta**: pregunta con 2 a 4 opciones y una correcta.
   - **Completar**: frase con un espacio en blanco y la respuesta correcta.
   - **Unir parejas**: de 3 a 5 pares (ej. país y capital).
7. **Ver el progreso**: por curso y por alumno, tareas entregadas, notas, lecciones jugadas y porcentaje de aciertos por unidad.

## Lo que hace el alumno

1. **Elegir su nivel** (1° básico a 4° medio) al registrarse, y cambiarlo al pasar de curso. Después, **unirse a un curso** con el código del profesor.
2. **Inicio**: sus cursos, tareas pendientes ordenadas por fecha, su racha y sus puntos.
3. **Ver el contenido** de cada unidad.
4. **Entregar tareas** con texto o archivo, antes de la fecha. Ve su nota y el comentario.
5. **Responder actividades** una vez, dentro del plazo. Ve su puntaje al enviar y las respuestas correctas cuando vence el plazo.
6. **Jugar lecciones** de una unidad (ver abajo).

## Cómo funcionan los juegos

- Una **lección** son **8 preguntas** al azar de la unidad (en Clases) o de la habilidad (en SIMCE), mezclando los tipos. **[propuesta]**
- Después de cada respuesta se ve al tiro si estuvo bien y, si estuvo mal, cuál era la correcta.
- Las preguntas falladas vuelven a aparecer al final de la lección.
- **Puntos (XP)**: 10 por respuesta correcta y un bono por terminar la lección.
- **Racha**: días seguidos jugando al menos una lección.
- **Avance por unidad**: barra que se llena al acertar las preguntas de la unidad.
- **[propuesta]** Sin "vidas" en esta versión, para no frustrar al alumno.

## Pantallas

- Inicio público (presentación de Lumik), registro e inicio de sesión.
- Profesor: mis materias → materia → curso (unidades, alumnos, código) → unidad (contenido, tareas, preguntas) → entregas de una tarea → progreso.
- Alumno: inicio → curso → unidad (contenido, tareas, botón **Jugar**) → lección → resultado.
- La web se ve bien en el celular. **[propuesta]** No hay app nativa por ahora.

## Fuera de esta versión

- Juego multijugador entre compañeros.
- Suscripciones y pagos.
- Cuentas de colegio y administrador.
- Generar preguntas con IA desde el material que sube el profesor.
- Chat o foro del curso.
- App nativa para iOS o Android.

## Decisiones confirmadas por Joaquín

1. "Curso" es el grupo de alumnos (ej. 7°B) y los temas van en unidades.
2. Edades: 6 a 18 años (1° básico a 4° medio).
3. Notas de tareas en escala de 1,0 a 7,0.
4. Lumik tiene dos secciones, Clases y SIMCE, para todos los cursos y todas las materias.
5. La práctica SIMCE es libre para el alumno, y el profesor también puede enviarla.
6. No se usan libros con derechos de autor.

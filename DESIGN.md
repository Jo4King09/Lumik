# Lumik: sistema de diseño

Vista previa: abre `design/preview.html` en el navegador. Tokens: `design/tokens.css`. Contexto de producto: `PRODUCT.md`.

## Idea
**Noche y luz: cada unidad es una constelación.** Aprender es encender estrellas en un cielo oscuro. Cada lección completada enciende una estrella; al terminar la unidad se completa su constelación. El azul noche da calma y profundidad; el amarillo luz marca lo importante: la acción principal, el progreso y los premios.

Lo que hace a Lumik propio (y distinto de otras apps de aprendizaje):
- **El alumno vive en la noche**: su espacio es oscuro con estrellas; el profesor trabaja sobre crema y blanco.
- **Constelaciones, no caminos ni barras**: el avance de una unidad es una constelación; el avance de una lección es una fila de estrellas.
- **Luz, no relieve**: los elementos importantes brillan (halos suaves) en vez de tener sombras duras o bordes gruesos.
- **Acertar es encender**: la respuesta correcta brilla en amarillo luz, no en verde.
- **Vocabulario propio**: "encender" una lección, "noches encendidas" (racha), "tu luz" (estrellas acumuladas), "Mi cielo" (inicio).

## Mascota: Lumi
Luciérnaga lila de perfil, volando, con el farol de la cola encendido y una estela de puntos de luz (`design/lumi.svg`). Mira hacia adelante, hacia el camino. Acompaña al alumno: saluda, celebra y anima. Nunca regaña. Versión provisional; se puede reemplazar por una ilustración profesional manteniendo esta idea.
- Básica (1° a 6°): Lumi aparece en inicio, lecciones y resultados.
- Media (7° a 4° medio): Lumi solo en celebraciones y estados vacíos.

## Logo
Palabra "lumik" en minúsculas (Bricolage Grotesque, 800) donde el punto de la i es una luz encendida con halo. Sobre noche en blanco; sobre fondo claro en noche 900.

## Color
| Token | Uso |
|---|---|
| `--night-900` | Texto principal y fondos de portada |
| `--night-700` | Botones secundarios fuertes (profesor) |
| `--night-500` | Texto secundario |
| `--night-100` | Bordes y superficies sutiles |
| `--glow-400` | **Una** acción principal por pantalla, barras de progreso, XP |
| `--cream` | Fondo de la app |
| `--ok-*` / `--oops-*` | Correcto / "Casi" |
| `--subject-*` | 8 colores de materia; el profesor elige uno |

Reglas: texto sobre `--glow-400` siempre en `--night-950`. Texto sobre colores de materia siempre blanco y en negrita de 18px o más. El rojo nunca se usa para el alumno salvo en una respuesta incorrecta o una fecha que vence.

## Tipografía
- **Bricolage Grotesque** (700, 800): títulos, preguntas, celebraciones y números grandes.
- **Lexend** (400, 500, 600): todo lo demás. Fue diseñada para facilitar la lectura.
- Tamaño mínimo de lectura para el alumno: 16px (18px en básica). Preguntas de lección: 28 a 32px.

## Forma y componentes
- Esquinas redondeadas: 12, 18 y 28px. Botones en forma de píldora.
- **Halo de luz** (`--halo-sm`, `--halo-lg`) para la acción principal; **borde de luz** (`--rim`) para superficies sobre noche.
- Botones: Luz (acción principal, con ícono de estrella), Noche (acciones del profesor), Suave (secundaria), Línea (secundaria sobre noche).
- Estrella de 4 puntas: ícono de marca para lecciones, progreso y premios.
- Constelación de unidad: estrellas encendidas (luz con halo), estrella actual (más grande, con anillo y tarjeta "Encender"), estrellas apagadas (solo contorno) unidas por líneas punteadas.
- Opción de respuesta: ficha translúcida con borde de luz; al acertar brilla en amarillo, al fallar se marca en coral suave.
- Área táctil mínima: 48px.

## Computador y celular
- **Computador**: tres columnas. Menú a la izquierda, cielo de la unidad al centro, racha, luz y tareas a la derecha.
- **Celular**: una columna. Lista de materias con mini-constelación, botón principal fijo abajo, lecciones a pantalla completa.

## Movimiento
Suave (`--ease-soft`). La luz "respira" lento en la estrella actual; Lumi flota. Al acertar, la estrella se enciende con un destello corto. Con "reducir movimiento" activado, todo queda quieto.

## Panel del profesor
Misma paleta y letras, menos juego: fondo blanco, tablas y formularios claros, color de materia solo como acento, sin mascota salvo en estados vacíos.

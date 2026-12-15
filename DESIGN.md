# Lumik: sistema de diseño

Vista previa: abre `design/preview.html` en el navegador. Tokens: `design/tokens.css`. Contexto de producto: `PRODUCT.md`.

## Idea
**Noche y luz.** Aprender es un camino oscuro que se ilumina paso a paso. El azul noche da profundidad y calma; el amarillo luz marca lo importante: la acción principal, el progreso y los premios. Todo lo demás es crema cálido y blanco.

## Mascota: Lumi
Luciérnaga azul con la cola encendida (`design/lumi.svg`). Acompaña al alumno: saluda en el inicio, celebra aciertos y anima cuando falla. Nunca regaña.
- Básica (1° a 6°): Lumi aparece en inicio, lecciones y resultados.
- Media (7° a 4° medio): Lumi solo en celebraciones y estados vacíos.

## Logo
Palabra "lumik" en minúsculas (Baloo 2, 800) donde el punto de la i es una luz amarilla con brillo. Sobre fondo noche en blanco; sobre fondo claro en noche 900.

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
- **Baloo 2** (600, 800): títulos, preguntas, celebraciones.
- **Nunito** (500, 700, 800): todo lo demás.
- Tamaño mínimo de lectura para el alumno: 18px. Preguntas de lección: 28 a 32px.

## Forma y componentes
- Esquinas redondeadas: 12, 18 y 28px.
- **Botones y fichas con relieve**: borde inferior de 5px en un tono más oscuro; al presionar bajan 5px. Es la firma táctil de Lumik.
- Botones: Luz (acción principal), Bien (continuar tras acierto), Noche (acciones del profesor), Fantasma (secundaria).
- Tarjeta de materia: color de la materia, nombre, unidad actual, barra de avance y botón ▶.
- Opción de respuesta: ficha blanca con número; se vuelve verde al acertar o coral al fallar.
- Área táctil mínima: 48px.

## Movimiento
Rebote corto (`--ease-bounce`, 120 a 220ms) al presionar, acertar y subir de nivel. Lumi flota suave. Con "reducir movimiento" activado, todo queda quieto.

## Panel del profesor
Misma paleta y letras, menos juego: fondo blanco, tablas y formularios claros, color de materia solo como acento, sin mascota salvo en estados vacíos.

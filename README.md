# variedades
Curvas, superficies y variedades: libro interactivo de geometría diferencial

Una guía minuciosa a nivel de posgrado, en español y en inglés, para estudiar por cuenta propia. Sigue la estructura de do Carmo, *Differential Geometry of Curves and Surfaces* (1976), y después la de Jeffrey M. Lee, *Manifolds and Differential Geometry* (GSM 107). El tercer libro es Serge Lang, *Differential and Riemannian Manifolds* (GTM 160): cada sección señala dónde trata lo mismo en cualquier dimensión. Las explicaciones y las demostraciones están escritas para este sitio. Los ejercicios se señalan por libro, sección y número: hay que tener el libro a mano.

Por ahora están completos los capítulos 1 (curvas), 2 (superficies regulares) y 3 (la aplicación de Gauss) de do Carmo, y las cinco primeras secciones del capítulo 4 (la geometría intrínseca).

## Qué hay

- **Lector**, de corrido o por páginas, con demostraciones que se abren por partes: idea, esqueleto y prueba paso a paso.
- **Figuras** calculadas en vivo a partir de sus fórmulas, con derivadas exactas. Las de aplicaciones muestran a la vez las dos superficies, sus cartas y sus planos tangentes. Un programa comprueba en cada una las propiedades de las que habla su texto.
- **Enunciados precisos.** Las afirmaciones dichas con palabras llevan un enlace que abre debajo lo mismo en notación matemática, con sus cuantificadores y su comprobación. También se pueden comprobar en el taller y pedir su revisión.
- **Preguntas de fondo** al final de cada sección, con pistas y respuesta, que relacionan lo que se acaba de leer con la topología y la teoría de grupos. Se pueden trabajar en el taller y pedir su revisión. Siete **hilos** las recorren de un capítulo a otro: cada uno sigue una idea.
- **Ejercicios guiados** de cálculo, paso a paso, que la propia página comprueba y en los que reconoce los errores más comunes; y ejercicios de práctica generados al azar.
- **Taller** para resolver ejercicios a mano, con teclado o con fotos, con pistas que tardan en abrirse y revisión de Claude.
- **Cuaderno**, **repaso espaciado**, **laboratorio** para curvas y superficies propias, y un **apéndice** que explica los modelos.
- **Dos idiomas.** Se cambia en la portada, en el índice o en los ajustes de lectura («Aa»), y la página conserva el sitio donde ibas y todo tu trabajo.

## Cómo verlo en tu computador

Hace falta un servidor local, porque usa módulos de JavaScript:

```
python3 -m http.server 8000
```

y abrir `http://localhost:8000`. No hay compilación ni dependencias que instalar. Fuera de Claude, el trabajo se guarda en el navegador.

## Cómo está organizado

| Carpeta | Contenido |
| --- | --- |
| `contenido/` | Textos (`1-5.md`) y guías de los ejercicios (`1-5.ej.md`), en español; `hilos.md` ordena las preguntas de fondo; la versión en inglés está en `contenido/en/` |
| `js/motor/` | Matemática: expresiones, jets, curvas, superficies, curvatura, superficies regladas, SE(3), cuaterniones, grado de una aplicación |
| `js/escena/` | Dibujo en 3D (WebGL2) y 2D, y controles de las figuras |
| `js/figuras/` | Las figuras de cada capítulo |
| `js/libro/` | Lector, taller, cuaderno, repaso, laboratorio y apéndice |
| `js/idioma/` | El cambio de idioma y el diccionario inglés de la interfaz y las figuras |
| `pruebas/` | `node pruebas/motor.mjs`, `contenido.mjs`, `practica.mjs`, `idioma.mjs` y `formulas.mjs`. Las de `pruebas/navegador/` abren la página en Chromium y necesitan [Playwright](https://playwright.dev): `figuras.cjs` mueve los controles de cada figura y mide las propiedades que promete, `lapiz.cjs` prueba la tinta con lápiz, dedo y palma, `lectura.cjs`, que al pasar páginas, girar la pantalla o cambiar la letra no se pierda el lugar, y `ancho.cjs`, que nada se salga a lo ancho, con letra normal y grande |
| `docs/` | [Cómo se escribe una sección](docs/CONTENIDO.md), [protocolo de revisión](docs/PROTOCOLO_REVISION.md) para Claude Code y [notas para una futura app](docs/APP.md) |

Incluye copias de [KaTeX](https://katex.org) (MIT) y de las tipografías STIX Two Text, Old Standard TT e Instrument Sans (SIL OFL).

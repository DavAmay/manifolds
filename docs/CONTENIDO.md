# Cómo se escribe una sección

Cada sección tiene dos archivos en `contenido/`: el texto (`2-4.md`) y la guía de sus ejercicios (`2-4.ej.md`). Se dan de alta en `js/libro/indice.js`. Al terminar hay que pasar `node pruebas/contenido.mjs`, que revisa las fórmulas, las referencias, las figuras y las respuestas de los ejercicios guiados. El español es el idioma de origen; más abajo se explica [cómo se traduce](#la-versión-en-inglés).

## Reglas de fondo

- Se sigue el orden del libro, pero la exposición y las demostraciones se escriben con palabras propias. No se copian enunciados de ejercicios, ni párrafos, ni figuras.
- Los ejercicios se citan por libro, sección y número, con un tema de pocas palabras.
- La pregunta va antes que la respuesta, y cada demostración empieza por la idea.
- «Diferenciable» es $C^\infty$ y la torsión cumple $b'=\tau n$, como en do Carmo. Los demás convenios están en `convenios`, en `js/libro/revision.js`. Cuando Lee o Lang usan otro, se avisa.
- Notación: `\norma{…}`, `\ip{u}{v}`, `\operatorname{grad}h`, `\log` (no `\ln`), `\iint … \,dA`. Se escribe `\sin` en los dos idiomas; en español la página muestra «sen».
- El repositorio es público: no se suben los libros ni los apuntes de nadie.

## El texto

Empieza con una cabecera entre líneas `---`:

```
---
objetivo: Demostrar que…
libro: do Carmo §2-4, pp. 83–88 (ejercicios, pp. 88–92)
libro: Lee §2.1, pp. 55–65
---
```

Después admite `## Título | #id`, listas, tablas, `$…$`, `$$…$$`, `*énfasis*` y `**término**`. Cada párrafo va en una sola línea. Una lista numerada conserva la cuenta aunque haya una fórmula de bloque entre dos puntos.

Las referencias son `[[id]]`, `[[1-5/id]]` o `[[id|texto]]`. La página escribe «Proposición 1-5.4», así que en español llevan artículo: «por la `[[id]]`». En inglés no: “by `[[id]]`”.

Los bloques tienen la forma

```
:::proposicion Nombre | #id | dC p. 83
texto
:::
```

Un bloque tiene un solo título, que puede llevar fórmulas. La cita del libro empieza por `dC`, `Lee` o `Lang` y sigue con `p.`, `pp.` o `§`.

| Bloque | Para qué | Partes |
| --- | --- | --- |
| `definicion`, `proposicion`, `teorema`, `lema`, `corolario`, `ejemplo`, `observacion` | Enunciados numerados | |
| `demostracion` | Se abre por partes | `--- idea`, `--- esqueleto` (opcional), `--- prueba` con pasos separados por `+++` |
| `antes`, `detente` | Preguntas con respuesta escondida | `--- respuesta` |
| `fondo` | Pregunta de fondo, al final de la sección | una o más `--- pista`, `--- respuesta` |
| `preciso` | Enunciado preciso, detrás del párrafo que lo enlaza | `--- porque` |
| `recuerdo` | La hoja en blanco del final | `--- compara` |
| `puente` | Qué queda de esto en una variedad | |
| `figura id caso modo clave=valor` | Una figura; el texto es el pie. Las claves son los nombres de sus controles | |
| `guiado`, `practica` | Cálculo que comprueba la página | ver abajo |
| `nota`, `errata` | Avisos | |

Macros propias: `\x`, `\y`, `\R`, `\ip{u}{v}`, `\norma{u}`, `\parc{f}{x}`, `\azul{}`, `\rojo{}`, `\verde{}`. Azul es $u$ y la tangente; rojo, $v$, la normal y la curvatura; verde, la binormal, la torsión y $N$.

### Enunciados precisos

Toda afirmación dicha con palabras lleva un enlace que abre, debajo de su párrafo, lo mismo en notación matemática y con su comprobación:

```
En un plano hay dos sentidos de giro. […] [[+p-orientacion|dos bases están **igualmente orientadas** si …]]. Una parametrización […]

:::preciso Título sin fórmulas | #p-orientacion | dC p. 11
Los objetos, los cuantificadores y la afirmación, con la notación de la sección.
--- porque
La demostración completa. Si no se demuestra aquí, el teorema exacto y dónde está (libro y página).
:::
```

- El id empieza por `p-`. El bloque va justo detrás del párrafo o de la lista (y de la fórmula destacada en la que siga la frase). Cada enlace abre un solo bloque, y cada bloque tiene un solo enlace.
- La frase enlazada no lleva `|` ni `]`, tampoco dentro de una fórmula. El signo de puntuación que la sigue se une solo al enlace.
- El texto tiene que entenderse sin abrir ninguno. El enunciado preciso no añade ideas: dice qué son los objetos, para todo qué, existe qué, y en qué orden.
- No se enlaza dentro de los pies de figura, los pasos guiados, los títulos ni otro enunciado preciso (ahí se usan referencias normales, `[[p-signo|tiene signo constante]]`).
- Si la comprobación es un ejercicio del libro, no se resuelve: se dice cuál es.
- En el taller es `#pre-<sección>-<id>`. El ajuste «Enunciados precisos» del panel Aa los deja siempre abiertos.

### Preguntas de fondo

Van bajo el título `## Preguntas de fondo | #fondo` (en inglés, `## Deeper questions | #fondo`), después de `:::puente` y antes de `:::recuerdo`:

```
:::fondo Título sin fórmulas | #f-algo | ~topología y grupos | dC p. 387
Una situación concreta y dos o tres preguntas que llevan de lo que se acaba de leer a otra idea.
--- pista
Una pregunta que indique por dónde empezar.
--- respuesta
La respuesta completa, con la relación dicha con claridad.
:::
```

El tema es `~grupos`, `~topología` o `~topología y grupos`, y el `#id` empieza por `f-`. La página pide escribir una conjetura antes de enseñar la respuesta. «Trabajarla en el taller» la abre como un ejercicio más, y la revisión de Claude recibe la respuesta como guía. Si se cita un teorema que todavía no se ha visto, se dice cuál es y dónde está.

### Hilos

`contenido/hilos.md` ordena todas las preguntas de fondo por ideas. Es la página `#hilos`. Cada hilo es un título con `#id`, un párrafo con la pregunta que lo guía, una lista numerada y un párrafo que dice adónde lleva:

```
## Un grupo que actúa | #accion

¿Qué propiedades de una figura no puede cambiar un grupo de transformaciones?

1. [[1-1/f-klein]]. Una frase con lo que esa pregunta añade a la idea.
2. [[1-3/f-parametros]]. …

El hilo lleva a los espacios homogéneos (Lee §5.8, p. 240).
```

Las preguntas van en el orden del curso, y cada una está al menos en un hilo. Al escribir una pregunta nueva hay que ponerla en el suyo, en los dos idiomas: `node pruebas/contenido.mjs` avisa si falta. Al abrir la respuesta de una pregunta, la página ofrece la siguiente de cada uno de sus hilos.

### Cómo se parten las fórmulas

El navegador no corta ninguna por su cuenta: lo decide `js/escena/formula.js`. Nunca se corta dentro de un paréntesis, de una integral ni de una fracción.

- Una fórmula de bloque que no cabe se corta delante de una relación (`=`, `≤`, `→`…) y las líneas siguientes se alinean con ella. A veces basta con reducirla un poco. Si no hay relación, se corta delante de un `+` o un `−` que no esté encerrado.
- Una fórmula en línea baja entera a la línea siguiente. Si es más ancha que la columna de un teléfono (unos 320 px), hay que escribirla como fórmula de bloque, en los dos idiomas.
- Un vector con componentes largas va en columna, con `pmatrix`.
- En medio de un párrafo no van fracciones altas (`\dfrac`): separan los renglones. Van en una fórmula de bloque.
- `\quad` y `\qquad` separan dos fórmulas de un mismo bloque: en una pantalla estrecha quedan una debajo de otra.

`node pruebas/formulas.mjs` comprueba todas las de los textos y las de la práctica al azar.

## Ejercicios guiados

```
:::guiado Título | #id
Texto introductorio.
--- paso
Calcula $\x_u$.
respuesta: (-v sin(u), v cos(u), a)
etiqueta: \x_u
vars: u v a
dominio: u .3 1.4; v .2 2
pista: Se puede repetir.
error: (v sin(u), v cos(u), a) => Mensaje para ese error concreto.
explica: Aparece al acertar.
--- paso
¿Es inyectiva?
opcion: + La buena. => Comentario.
opcion: - Otra. => Comentario.
:::
```

Cada campo ocupa una sola línea. `dominio`, `error`, `explica` y `proporcional: sí` son opcionales; `pista` es obligatoria, salvo en los pasos con opciones. La respuesta se compara con la escrita en puntos al azar, así que vale cualquier forma equivalente.

`:::practica tipo` genera ejercicios al azar. Tipos: `tangentes`, `metrica`, `nivel`, `gradiente`, `curvatura`, `segunda`, `principales`, `campo`, `corchete`, `reglada`, `conjugada` y `pullback`. Están en `js/libro/practica.js`, y `node pruebas/practica.mjs` genera muchos de cada uno y comprueba sus soluciones.

## La guía de los ejercicios

```
## 6* | 88 | Tema en pocas palabras
clave: sí
figura: lab-superficie f=(u,v,u*v) u0=-1 u1=1 v0=-1 v1=1
errata: Lo que el libro imprime mal. Se muestra.
criterio: Lo que debe contener una solución. Solo lo lee Claude.
pista: De la más vaga a la más concreta. Se muestran de una en una.
```

El asterisco indica que el libro da una indicación al final, y el segundo campo es la página donde empieza el ejercicio, un solo número. `clave` marca los ejercicios que conviene no saltarse. `criterio` va en texto corrido, sin `$`. Antes de escribirlo hay que resolver el ejercicio: varios enunciados y respuestas del libro tienen erratas.

## Figuras

Viven en `js/figuras/` y se declaran con `definir(id, (fig, op) => { … })`. Las de las preguntas de fondo están aparte, en `cap1-fondo.js`, `cap2-fondo.js` y `cap3-fondo.js`. Las del laboratorio (`lab-curva`, `lab-superficie`, `lab-nivel`, `lab-aplicacion`) aceptan sus datos en la propia línea, y con ellas basta para casi todos los ejercicios. Para una aplicación entre superficies está `diagrama`, que dibuja a la vez las superficies, las cartas y los planos tangentes. `pruebas/figura.html?m=cap2&f=carta` muestra una figura suelta.

Cada figura declara las propiedades de las que habla su texto, con `fig.propiedad('N′ es paralelo a α′', () => error, tolerancia)`. El error se mide sobre lo que se dibuja, no sobre la fórmula de partida. `node pruebas/navegador/figuras.cjs` mueve los controles al azar y las comprueba todas; admite nombres (`cap3`, `lineas,dupin`), `--estados=40`, `--ancho=390` y `--lista`.

Un deslizador cambia algo en todo su recorrido. Si el intervalo posible depende del estado, se ajusta con `.limites(a, b)`; si a un valor no le corresponde nada que dibujar, la nota dice por qué. `--recorrido` busca los tramos que no hacen nada.

## La versión en inglés

El texto en inglés de `contenido/2-4.md` está en `contenido/en/2-4.md`, y el de sus ejercicios, en `contenido/en/2-4.ej.md`. Si falta alguno, la página muestra el texto en español con un aviso.

- Los dos archivos tienen los mismos bloques, en el mismo orden y con los mismos `#id`. Las palabras del formato no se traducen: `:::proposicion`, `--- idea`, `respuesta:`, `pista:`, `objetivo:`, `dC p. 83`.
- Las fórmulas son iguales, salvo lo que va dentro de `\text{…}`. También son iguales `respuesta`, `vars`, `dominio` y la fórmula de cada `error`.
- En el archivo de ejercicios solo van la línea `## 6 | 88 | Tema`, `errata:` y `pista:`. `clave`, `figura` y `criterio` se toman del archivo en español.
- Se traduce el sentido, no la frase, y se evita acercarse a la redacción de los libros. Ortografía estadounidense, comillas “ ” y apóstrofo ’.

Las cadenas de la interfaz y de las figuras se escriben en español en el código, dentro de `` T`…` `` o de las funciones que ya traducen (`h`, `fig.deslizador`, `fig.nota`…), y su traducción se añade a `js/idioma/en.js`. La clave es la propia cadena en español, con `{0}`, `{1}`… en lugar de los valores. Una nota con valores se escribe como plantilla etiquetada, `` tr`Con ${n} pasos` ``, y no pegando trozos: si no, no se puede traducir.

`node pruebas/idioma.mjs` compara los dos idiomas fragmento por fragmento, y `pruebas/figura.html?m=cap2&f=carta&idioma=en` muestra una figura en inglés.

Vocabulario: *trace* (traza), *speed* (rapidez), *velocity* (velocidad), *cusp* (cúspide), *one-to-one* (inyectiva, para aplicaciones), *injective* (inyectiva, para diferenciales), *onto* (sobreyectiva), *arc length*, *trihedron*, *vector product*, *chart* (carta), *level set* (nivel), *stretch factor* (estiramiento), *workshop* (taller), *blank page* (hoja en blanco), *misprint* (errata). Del capítulo 3: *Gauss map* (aplicación de Gauss), *shape operator* (operador de forma), *normal section* (sección normal), *line of curvature*, *asymptotic curve*, *umbilical point*, *planar point* (punto plano), *monkey saddle* (silla de mono), *trajectory* (trayectoria), *first integral* (integral primera), *field of directions* (campo de direcciones), *sense* (sentido), *net* (red), *gap* (hueco del cuadrilátero), *ruling* (generatriz), *directrix* (directriz), *line of striction* (línea de estricción), *central point*, *distribution parameter*, *developable* (desarrollable), *envelope* (envolvente), *strip* (tira), *soap film* (película de jabón). De las preguntas de fondo: *deeper question*, *two-sheeted covering* (recubrimiento de dos hojas), *half-turn* (media vuelta de un camino), *half-twist* (media vuelta de una banda), *directed line* (recta con sentido), *coset* (clase lateral), *kernel* (núcleo), *one-parameter subgroup* (subgrupo de un parámetro), *connected sum* (suma conexa), *degree* (grado), *periods* (periodos).

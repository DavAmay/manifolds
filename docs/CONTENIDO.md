# Cómo se escribe una sección

Cada sección tiene dos archivos en `contenido/`: el texto (`2-4.md`) y la guía de sus ejercicios (`2-4.ej.md`). Se dan de alta en `js/libro/indice.js`. Al terminar hay que pasar `node pruebas/contenido.mjs`, que revisa las fórmulas, las referencias, las figuras y las respuestas de los ejercicios guiados.

## Reglas de fondo

- Se sigue el orden del libro, pero la exposición y las demostraciones se escriben con palabras propias. No se copian enunciados de ejercicios, ni párrafos, ni figuras.
- Los ejercicios se citan por libro, sección y número, con un tema de pocas palabras.
- La pregunta va antes que la respuesta, y cada demostración empieza por la idea.
- «Diferenciable» es $C^\infty$ y la torsión cumple $b'=\tau n$, como en do Carmo. Cuando Lee o Lang usan otro convenio, se avisa.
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

Después admite `## Título | #id`, listas, tablas, `$…$`, `$$…$$`, `*énfasis*` y `**término**`. Las referencias son `[[id]]`, `[[1-5/id]]` o `[[id|texto]]`.

Los bloques tienen la forma

```
:::proposicion Nombre | #id | dC p. 83
texto
:::
```

| Bloque | Para qué | Partes |
| --- | --- | --- |
| `definicion`, `proposicion`, `teorema`, `lema`, `corolario`, `ejemplo`, `observacion` | Enunciados numerados | |
| `demostracion` | Se abre por partes | `--- idea`, `--- esqueleto` (opcional), `--- prueba` con pasos separados por `+++` |
| `antes`, `detente` | Preguntas con respuesta escondida | `--- respuesta` |
| `recuerdo` | La hoja en blanco del final | `--- compara` |
| `puente` | Qué queda de esto en una variedad | |
| `figura id caso modo` | Una figura; el texto es el pie | |
| `guiado`, `practica` | Cálculo que comprueba la página | ver abajo |
| `nota`, `errata` | Avisos | |

Macros propias: `\x`, `\y`, `\R`, `\ip{u}{v}`, `\norma{u}`, `\parc{f}{x}`, `\azul{}`, `\rojo{}`, `\verde{}`. Azul es $u$ y la tangente; rojo, $v$, la normal y la curvatura; verde, la binormal, la torsión y $N$.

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

Cada campo ocupa una sola línea. `dominio`, `error`, `explica` y `proporcional: sí` son opcionales. La respuesta se compara con la escrita en puntos al azar, así que vale cualquier forma equivalente.

`:::practica tipo` genera ejercicios al azar. Tipos: `tangentes`, `metrica`, `nivel`, `gradiente`, `curvatura`, `corchete` y `pullback`.

## La guía de los ejercicios

```
## 6* | 88 | Tema en pocas palabras
clave: sí
figura: lab-superficie f=(u,v,u*v) u0=-1 u1=1 v0=-1 v1=1
errata: Lo que el libro imprime mal. Se muestra.
criterio: Lo que debe contener una solución. Solo lo lee Claude.
pista: De la más vaga a la más concreta. Se muestran de una en una.
```

El asterisco indica que el libro da una indicación al final, y el segundo campo es la página. `clave` marca los ejercicios que conviene no saltarse. `criterio` va en texto corrido, sin `$`. Antes de escribirlo hay que resolver el ejercicio: varios enunciados y respuestas del libro tienen erratas.

## Figuras

Viven en `js/figuras/` y se declaran con `definir(id, (fig, op) => { … })`. Las del laboratorio (`lab-curva`, `lab-superficie`, `lab-nivel`, `lab-aplicacion`) aceptan sus datos en la propia línea, y con ellas basta para casi todos los ejercicios. Para una aplicación entre superficies está `diagrama`, que dibuja a la vez las superficies, las cartas y los planos tangentes. `pruebas/figura.html?m=cap2&f=carta` muestra una figura suelta.

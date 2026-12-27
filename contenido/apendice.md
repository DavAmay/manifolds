---
objetivo: Saber qué calcula cada figura, con qué error, y qué no puede demostrar.
---
Ninguna figura de este sitio es un dibujo guardado. Cada una parte de una aplicación escrita con su fórmula, la misma que aparece debajo, y todo lo demás se calcula a partir de ella en tu dispositivo: puntos, derivadas, triedros, curvaturas, longitudes. Este apéndice explica cómo, con qué error y dónde termina la confianza que merecen los números.

## Las derivadas: jets | #jets

Una fórmula como $(a\cos t,\ a\sin t,\ bt)$ se guarda como un árbol de operaciones. Para derivarla no se usan diferencias finitas ni se manipulan símbolos: se cambia de álgebra.

:::definicion Jet | #jet
Sea $I_p\subset C^\infty(\R^d)$ el ideal de las funciones que se anulan en $p$. El **jet** de orden $k$ de $f$ en $p$ es la clase
$$j^k_pf\in C^\infty(\R^d)/I_p^{\,k+1}\;\cong\;\R[h_1,\dots,h_d]\,/\,(h_1,\dots,h_d)^{k+1}.$$
El isomorfismo manda $f$ a su polinomio de Taylor de grado $k$ en $p$.
:::

El cociente es un álgebra de dimensión $\binom{d+k}{k}$, y $f\mapsto j^k_pf$ respeta sumas y productos. El jet de un producto es, entonces, el producto de los jets, truncado. Con una función elemental $g$ ocurre algo parecido: si $j^k_pf=c+n$, con $c=f(p)$ y $n$ sin término constante, entonces $n^{k+1}=0$ y la serie se corta sola:
$$j^k_p(g\circ f)=\sum_{j=0}^{k}\frac{g^{(j)}(c)}{j!}\,n^j .$$

El programa recorre el árbol una sola vez con estos polinomios en lugar de números. Las derivadas salen exactas, salvo el redondeo de la aritmética de 16 cifras. Las curvas llevan jets de orden 4 en una variable, las superficies de orden 2 en dos variables y las ecuaciones $F(x,y,z)=c$ de orden 1 en tres.

:::figura ap-jets
Error al derivar $f(x)=e^{\sin x}$ en $x=0{,}7$. Con diferencias centrales hay que elegir un paso $h$. Si es grande, manda el error de Taylor; si es pequeño, el de redondeo. La recta azul es el error del jet, que no depende de ningún paso.
:::

:::puente El espacio cotangente | #cotangente
Con $k=1$ este cociente ya es geometría. El espacio $I_p/I_p^{\,2}$ tiene dimensión $d$ y la clase de $f-f(p)$ es la diferencial $df_p$. La construcción solo usa el álgebra de funciones, sin coordenadas, así que sirve igual en una variedad: es una de las definiciones de $T_p^*M$.
:::

## Curvas: triedro, curvatura y torsión | #frenet

Con el jet de orden 4 se obtienen $\alpha',\alpha'',\alpha''',\alpha''''$ y se aplican las fórmulas de [[1-5/formulas]], válidas para cualquier parámetro regular:
$$k=\frac{|\alpha'\wedge\alpha''|}{|\alpha'|^3},\qquad \tau=-\frac{\ip{\alpha'\wedge\alpha''}{\alpha'''}}{|\alpha'\wedge\alpha''|^2}.$$

El signo menos es el convenio de do Carmo, $b'=\tau n$. Muchos autores, Lee entre ellos, definen $\tau$ con el signo contrario.

| | do Carmo | Lee |
| Definición | $b'=\tau n$ | $B'=-\tau N$ |
| Hélice $(a\cos t,a\sin t,bt)$ | $\tau=-b/(a^2+b^2)$ | $\tau=b/(a^2+b^2)$ |
| $n'$ | $-kt-\tau b$ | $-\kappa T+\tau B$ |

Donde $\alpha'=0$ no hay tangente, y donde $k=0$ no hay normal ni binormal. En esos puntos las figuras dejan de dibujar el vector y muestran una raya en lugar de inventar un número.

## Longitud de arco | #arco

La integral $s(t)=\int_{t_0}^t|\alpha'|$ se calcula con cuadratura de Gauss y Legendre: 256 subintervalos con 5 nodos cada uno, exacta en cada subintervalo para polinomios de grado 9. Donde la rapidez es diferenciable, el error queda al nivel del redondeo. En un punto singular la rapidez se comporta como $|t|$ y la convergencia es más lenta.

Para recorrer una curva por longitud de arco hace falta la inversa $t(s)$. Existe y es diferenciable porque $s'=|\alpha'|>0$. Se busca en una tabla y se refina con el método de Newton, cuya derivada es la propia rapidez.

## De la curvatura a la curva | #magnus

El teorema fundamental ([[1-5/fundamental]]) pide resolver las ecuaciones de Frenet. Un método común trata las doce incógnitas por separado, y al cabo de muchos pasos $t,n,b$ dejan de ser ortonormales. Aquí se integra en el grupo donde vive la solución.

El triedro y el punto forman una curva $g(s)=(F(s),\alpha(s))$ en el grupo $\SE(3)$ de los movimientos rígidos, con $F=(t\;n\;b)\in\SO(3)$. Las ecuaciones de Frenet junto con $\alpha'=t$ dicen que
$$g^{-1}g'=\xi(s)=\big([\omega]_\times,\,e_1\big)\in\se(3),\qquad \omega=(-\tau,\,0,\,k).$$

Cada paso de longitud $h$ multiplica por la exponencial de un elemento del álgebra de Lie:
$$g_{j+1}=g_j\exp\!\Big(\tfrac h2(\xi_1+\xi_2)+\tfrac{\sqrt3}{12}\,h^2[\xi_1,\xi_2]\Big),$$
donde $\xi_1,\xi_2$ son los valores de $\xi$ en los dos nodos de Gauss del intervalo. Es el desarrollo de Magnus truncado en orden 4. El producto de movimientos rígidos es un movimiento rígido, de modo que el triedro no pierde la ortonormalidad por el método. Si $k$ y $\tau$ son constantes, el corchete se anula y la hélice sale exacta.

:::figura ap-magnus
Error al reconstruir una curva de solución conocida, $k=1/(2+s^2)$ y $\tau=-1/(2+s^2)$, en $0\le s\le 12$. Los dos métodos son de orden 4: al duplicar los pasos, el error se divide por 16. La diferencia está en las líneas de puntos, que miden cuánto falla la ortonormalidad del triedro.
:::

## Superficies parametrizadas | #superficies

De $\x:U\to\R^3$ se toma una malla de puntos de $U$, y en cada uno se calculan $\x$, $\x_u$, $\x_v$ y la normal $N=\x_u\wedge\x_v/|\x_u\wedge\x_v|$ con jets. Lo que ves es un poliedro con muchos triángulos, iluminado con las normales verdaderas. La distancia entre el poliedro y la superficie decrece como el cuadrado del lado de la malla.

:::figura ap-malla
Un toro como poliedro. Al duplicar $n$, la distancia máxima a la superficie se divide más o menos por 4. Con triángulos bien proporcionados, el área también converge.
:::

Que el área converja no es automático. Hay poliedros inscritos en un cilindro cuyos vértices se acercan tanto como se quiera y cuya área crece sin límite: es el ejemplo de Schwarz. Por eso las áreas de este sitio no se miden sumando triángulos, sino integrando $\sqrt{EG-F^2}$ con cuadratura de Gauss.

Las **líneas coordenadas** no son poligonales pegadas a la superficie. Cada píxel conoce sus coordenadas $(u,v)$ y se oscurece si está cerca de un múltiplo del paso, así que las líneas tienen el mismo grosor a cualquier distancia.

El **contorno** que recorta la superficie es el conjunto donde la normal es perpendicular a la dirección de la mirada. Dicho de otro modo, son los puntos críticos de la proyección desde el ojo, restringida a la superficie.

## Superficies de nivel | #implicitas

Para $F(x,y,z)=c$ no hay parametrización de la que partir. El cubo se divide en celdas y cada celda en seis tetraedros que comparten una diagonal. En cada tetraedro el signo de $F-c$ en los cuatro vértices indica por dónde pasa la superficie, sin casos ambiguos. Los vértices obtenidos por interpolación se llevan después a la superficie con tres pasos de Newton en la dirección del gradiente:
$$p\;\longmapsto\;p-\frac{F(p)-c}{|\nabla F(p)|^2}\,\nabla F(p).$$

El método supone que $\nabla F\neq0$ cerca de la superficie, la misma hipótesis que pide el teorema del valor regular. Por eso las figuras muestran el mínimo de $|\nabla F|$ sobre los vértices: si es casi cero, desconfía del dibujo y estudia ese punto a mano.

## Medir curvas con rectas al azar | #crofton

En [[1-7/crofton]] la longitud se estima contando cortes. Las rectas que tocan el disco de radio $R$ se eligen con $\theta$ uniforme en $[0,\pi)$ y $p$ uniforme en $[-R,R]$, que es la medida invariante por movimientos rígidos. Si $\bar n$ es el promedio de cortes de $N$ rectas, el estimador es $\hat l=\pi R\,\bar n$. Su error típico es $\pi R\,\sigma/\sqrt N$, donde $\sigma$ es la desviación del número de cortes. Para ganar una cifra decimal hacen falta cien veces más rectas: es un experimento, no una forma práctica de medir.

## La superficie de la portada | #portada

La portada muestra una familia de superficies que empieza en un helicoide y termina en un catenoide:
$$\x_\theta=\cos\theta\;X+\sin\theta\;Y,$$
$$\begin{aligned}X&=(\sinh v\sin u,\,-\sinh v\cos u,\,u),\\ Y&=(\cosh v\cos u,\,\cosh v\sin u,\,v).\end{aligned}$$

:::figura deformacion
Mientras $\theta$ cambia, los coeficientes $E$, $F$, $G$ se quedan quietos.
:::

:::proposicion La deformación es isométrica | #isometrica
Para todo $\theta$ se tiene $E=G=\cosh^2v$ y $F=0$. Además la normal $N(u,v)$ no depende de $\theta$, y todas las superficies de la familia tienen curvatura media nula.
:::

:::demostracion | #dem-isometrica
--- prueba
Basta derivar para ver que $X_u=Y_v$ y $X_v=-Y_u$. Son las ecuaciones de Cauchy y Riemann, componente a componente.
+++
Con ellas, $(\x_\theta)_u=\cos\theta\,X_u-\sin\theta\,X_v$ y $(\x_\theta)_v=\sin\theta\,X_u+\cos\theta\,X_v$: el par $(\x_u,\x_v)$ gira un ángulo $\theta$ dentro de un mismo plano. Como $|X_u|=|X_v|=\cosh v$ y $\ip{X_u}{X_v}=0$, el par girado sigue siendo ortogonal y con la misma longitud. Eso da $E=G=\cosh^2v$ y $F=0$.
+++
El plano que generan no cambia y la orientación tampoco, de modo que $\x_u\wedge\x_v=X_u\wedge X_v$ y la normal es la misma.
+++
Por último, $X_{uu}+X_{vv}=0$ y lo mismo vale para $Y$. En una parametrización con $E=G$ y $F=0$ se tiene $2H=\ip{N}{\x_{uu}+\x_{vv}}/E$, que es cero.
:::

Cada longitud, cada ángulo y cada área medidos sobre la superficie se conservan durante toda la película, aunque su forma en el espacio cambie por completo. Eso es lo que estudia la geometría intrínseca. Do Carmo la propone en el ejercicio 14 de la sección 3-5 y la retoma en la 4-2 (pp. 221–222).

## Cómo se revisa una demostración | #revision

Cuando pides una revisión, Claude recibe el número del ejercicio y su tema, una guía de corrección escrita para este sitio, el enunciado como tú lo escribiste, tu texto, las imágenes de tus hojas y tus fotos, tus notas sobre dónde te atascaste y el tiempo que llevas. No recibe el enunciado del libro.

Tiene tres instrucciones de fondo:

- Rehacer cada paso antes de aceptarlo o rechazarlo, y aceptar cualquier argumento correcto aunque no sea el previsto.
- No escribir nunca el paso que falta. Señala el lugar, dice qué clase de problema es y hace una pregunta.
- Si no puede leer algo, decirlo en lugar de adivinar.

Aun así, puede equivocarse. Puede leer mal un subíndice, dejar pasar un hueco o señalar un error que no existe. Mira siempre «Lo que Claude leyó en tus hojas», y si crees que tienes razón, defiende el paso: la conversación está para eso. Una revisión favorable es una opinión informada, no una verificación formal.

## Lo que estas figuras no pueden hacer | #limites

- **Demostrar.** Una curvatura que en pantalla vale 0,000 puede ser $10^{-7}$. Las figuras sirven para sospechar y para encontrar contraejemplos.
- **Ver lo que ocurre entre dos puntos de la malla.** Una oscilación más fina que la malla no se ve.
- **Decidir la regularidad.** Que un polo de la esfera se vea liso no dice nada de la carta que se usó para dibujarlo: en ella $\x_u\wedge\x_v=0$.
- **Escapar del espacio.** Todo se dibuja dentro de $\R^3$. Una botella de Klein aparece cortándose a sí misma por culpa del dibujo, no de la superficie.

## Pruebas en vivo | #pruebas

Estas cuentas se hacen ahora mismo en tu dispositivo, con el motor que mueve las figuras. A la derecha está el valor que da la teoría.

---
objetivo: Saber qué calcula cada figura, con qué error, y qué no puede demostrar.
---
Ninguna figura de este sitio es un dibujo guardado. Cada una parte de una aplicación escrita con su fórmula, la misma que aparece debajo, y todo lo demás se calcula a partir de ella en tu dispositivo: puntos, derivadas, triedros, curvaturas, longitudes. Este apéndice explica cómo, con qué error y dónde termina la confianza que merecen los números.

## Las derivadas: jets | #jets

Una fórmula como $(a\cos t,\ a\sin t,\ bt)$ se guarda como un árbol de operaciones. Para derivarla no se usan diferencias finitas ni se manipulan símbolos: se cambia de álgebra.

:::definicion Jet | #jet
Sea $I_p\subset C^\infty(\R^d)$ el ideal de las funciones que se anulan en $p$. El **jet** de orden $k$ de $f$ en $p$ es la clase
$$j^k_pf\in C^\infty(\R^d)/I_p^{\,k+1}\;\cong\;\R[h_1,\dots,h_d]\,/\,(h_1,\dots,h_d)^{k+1}.$$
El isomorfismo [[+p-jets-iso|manda $f$ a su polinomio de Taylor de grado $k$ en $p$]].

:::preciso El ideal y el polinomio de Taylor | #p-jets-iso
Una función $f\in C^\infty(\R^d)$ está en $I_p^{\,k+1}$ si y solo si todas sus derivadas parciales de orden $\leq k$ se anulan en $p$. Por eso la aplicación
$$f\longmapsto\sum_{\norma\alpha\leq k}\frac{D^\alpha f(p)}{\alpha!}\,h^\alpha$$
es un homomorfismo sobreyectivo en $\R[h_1,\dots,h_d]/(h_1,\dots,h_d)^{k+1}$, y su núcleo es $I_p^{\,k+1}$.
--- porque
*Si $f\in I_p^{\,k+1}$*, es una suma de productos de $k+1$ funciones que se anulan en $p$. Al derivarla $k$ veces o menos, en cada sumando queda algún factor sin derivar, que vale $0$ en $p$.

*Si las derivadas se anulan*, la fórmula de Taylor con resto integral escribe $f(p+h)$ como suma de productos $h^\alpha g_\alpha$ con $\norma\alpha=k+1$ y $g_\alpha$ diferenciable. Cada uno está en $I_p^{\,k+1}$, porque las $h_i$ se anulan en $p$.

Es un homomorfismo por la regla de Leibniz,
$$\frac{D^\alpha(fg)}{\alpha!}=\sum_{\beta+\gamma=\alpha}\frac{D^\beta f}{\beta!}\,\frac{D^\gamma g}{\gamma!},$$
que es la regla para multiplicar polinomios. Es sobreyectivo porque cada polinomio es su propio desarrollo.
:::
:::

El cociente es [[+p-dimension-jets|un álgebra de dimensión $\binom{d+k}{k}$]], y $f\mapsto j^k_pf$ respeta sumas y productos. El jet de un producto es, entonces, el producto de los jets, truncado. Con una función elemental $g$ ocurre algo parecido: si $j^k_pf=c+n$, con $c=f(p)$ y $n$ sin término constante, entonces $n^{k+1}=0$ y [[+p-serie-corta|la serie se corta sola]]:
$$j^k_p(g\circ f)=\sum_{j=0}^{k}\frac{g^{(j)}(c)}{j!}\,n^j .$$

:::preciso Cuántos coeficientes tiene un jet | #p-dimension-jets
Los monomios $h_1^{\alpha_1}\cdots h_d^{\alpha_d}$ con $\alpha_1+\dots+\alpha_d\leq k$ forman una base del cociente, y hay $\binom{d+k}k$. En los tres casos del programa, $(d,k)$ es $(1,4)$, $(2,2)$ y $(3,1)$, y salen $5$, $6$ y $4$ coeficientes.
--- porque
A cada monomio se le asocia una fila de $k$ puntos y $d$ barras: $\alpha_1$ puntos, una barra, $\alpha_2$ puntos, una barra, y así hasta $\alpha_d$ puntos, la última barra y los puntos que sobran. Es una biyección con las maneras de elegir el lugar de los puntos entre $d+k$.

Los monomios de grado mayor que $k$ son cero en el cociente. Los demás son linealmente independientes, porque los polinomios del ideal $(h_1,\dots,h_d)^{k+1}$ no tienen términos de grado $\leq k$.
:::

:::preciso La composición, con jets | #p-serie-corta
Sea $g$ diferenciable cerca de $c=f(p)$. El jet de $g\circ f$ en $p$ es el polinomio de Taylor de $g$ en $c$, de grado $k$, evaluado en $n=j^k_pf-c$ con las operaciones del cociente.
--- porque
Por la fórmula de Taylor,
$$g(y)=\sum_{j=0}^k\frac{g^{(j)}(c)}{j!}\,(y-c)^j+(y-c)^{k+1}\,r(y),$$
con $r$ diferenciable. Se pone $y=f(x)$. La función $f-c$ se anula en $p$, así que el último término está en $I_p^{\,k+1}$ y es cero en el cociente. Tomar jets respeta sumas y productos, y queda la fórmula.

Con $g=\sin$, $\cos$, $\exp$ o $1/y$ las derivadas $g^{(j)}(c)$ se conocen, y basta un número finito de sumas y productos.
:::

El programa recorre el árbol una sola vez con estos polinomios en lugar de números. [[+p-exactas|Las derivadas salen exactas]], salvo el redondeo de la aritmética de 16 cifras. Las curvas llevan jets de orden 4 en una variable, las superficies de orden 2 en dos variables y las ecuaciones $F(x,y,z)=c$ de orden 1 en tres.

:::preciso Por qué son exactas | #p-exactas
Sea $f$ una fórmula formada con constantes, variables, sumas, productos, cocientes y funciones elementales. Si las operaciones se hicieran con números reales, sin redondeo, el programa obtendría exactamente los coeficientes $D^\alpha f(p)/\alpha!$ con $\norma\alpha\leq k$.
--- porque
Por inducción sobre el árbol. El jet de una constante es ella misma, y el de la variable $x_i$ es $p_i+h_i$. En cada nodo, el jet del resultado sale de los jets de los hijos sin aproximar nada: en una suma o en un producto, porque tomar jets es un homomorfismo, y en una función elemental, por [[p-serie-corta|la fórmula de la composición]]. Un cociente es un producto por la composición con $1/y$.
:::

:::figura ap-jets
Error al derivar $f(x)=e^{\sin x}$ en $x=0{,}7$. Con diferencias centrales hay que elegir un paso $h$. Si es grande, manda el error de Taylor; si es pequeño, el de redondeo. La recta azul es el error del jet, que no depende de ningún paso.
:::

El mejor paso es del orden de $10^{-5}$, y aun con él [[+p-mejor-paso|se pierde la tercera parte de las cifras]].

:::preciso El mejor paso de las diferencias centrales | #p-mejor-paso
Sea $M$ una cota de $\norma{f'''}$ cerca de $x$, y sea $\delta$ una cota del error al evaluar $f$. El error que se comete al tomar $\frac{f(x+h)-f(x-h)}{2h}$ en lugar de $f'(x)$ es como mucho
$$\frac{Mh^2}6+\frac\delta h.$$
Esta cota es mínima en $h=(3\delta/M)^{1/3}$, y allí vale $\frac12(9M\delta^2)^{1/3}$.
--- porque
Al restar los desarrollos de Taylor de $f(x+h)$ y de $f(x-h)$ se van los términos en $1$ y en $h^2$, y los dos restos suman como mucho $Mh^3/3$. Se divide por $2h$. Los dos errores de evaluación añaden como mucho $2\delta/2h$.

La derivada de la cota es $Mh/3-\delta/h^2$. Con $M$ del orden de $1$ y $\delta$ del orden de $10^{-16}$, el mejor $h$ es del orden de $10^{-5}$ y el error, del orden de $10^{-11}$. Quedan unas $11$ cifras de $16$.
:::

:::puente El espacio cotangente | #cotangente
Con $k=1$ este cociente ya es geometría. El espacio $I_p/I_p^{\,2}$ tiene dimensión $d$ y [[+p-cotangente|la clase de $f-f(p)$ es la diferencial $df_p$]]. La construcción solo usa el álgebra de funciones, sin coordenadas, así que sirve igual en una variedad: es una de las definiciones de $T_p^*M$.

:::preciso El espacio cotangente, sin coordenadas | #p-cotangente
La aplicación que lleva la clase de $f$ a $df_p$,
$$I_p/I_p^{\,2}\longrightarrow(T_p\R^d)^*,$$
está bien definida y es un isomorfismo lineal. Vale lo mismo en una variedad $M$, con $I_p\subset C^\infty(M)$.
--- porque
Si $f$ y $g$ se anulan en $p$, $d(fg)_p=f(p)\,dg_p+g(p)\,df_p=0$: está bien definida. Es inyectiva por [[p-jets-iso|la descripción de $I_p^{\,2}$]]: si $f(p)=0$ y $df_p=0$, $f\in I_p^{\,2}$. Es sobreyectiva porque las diferenciales de $x_i-p_i$ forman la base dual.

En una variedad se usa una carta y una función que vale $1$ cerca de $p$ y $0$ fuera de la carta. Un vector tangente es entonces lo mismo que una función lineal en $I_p/I_p^{\,2}$, es decir, que [[2-4/p-derivacion|una derivación en $p$]].
:::
:::

## Curvas: triedro, curvatura y torsión | #frenet

Con el jet de orden 4 se obtienen $\alpha',\alpha'',\alpha''',\alpha''''$ y se aplican las fórmulas de la [[1-5/formulas]], válidas para cualquier parámetro regular:
$$k=\frac{|\alpha'\wedge\alpha''|}{|\alpha'|^3},\qquad \tau=-\frac{\ip{\alpha'\wedge\alpha''}{\alpha'''}}{|\alpha'\wedge\alpha''|^2}.$$

El signo menos es el convenio de do Carmo, $b'=\tau n$. Muchos autores, Lee entre ellos, definen $\tau$ con el signo contrario.

| | do Carmo | Lee |
| Definición | $b'=\tau n$ | $B'=-\tau N$ |
| Hélice $(a\cos t,a\sin t,bt)$ | $\tau=-b/(a^2+b^2)$ | $\tau=b/(a^2+b^2)$ |
| $n'$ | $-kt-\tau b$ | $-\kappa T+\tau B$ |

Donde $\alpha'=0$ el vector $t$ no está definido, y donde $k=0$ no lo están $n$ ni $b$. En esos puntos las figuras dejan de dibujar el vector y muestran una raya en lugar de inventar un número.

## Longitud de arco | #arco

La integral $s(t)=\int_{t_0}^t|\alpha'|$ se calcula con cuadratura de Gauss y Legendre: 256 subintervalos con 5 nodos cada uno, [[+p-gauss-legendre|exacta en cada subintervalo para polinomios de grado 9]]. Donde la rapidez es diferenciable, el error queda al nivel del redondeo. En un punto singular la rapidez se comporta como $|t|$ y [[+p-rapidez-singular|la convergencia es más lenta]].

:::preciso Cinco nodos, grado nueve | #p-gauss-legendre
Sean $x_1,\dots,x_5$ los ceros del polinomio de Legendre $P_5$, que son reales, distintos y están en $(-1,1)$. Hay números $w_1,\dots,w_5$ tales que, para todo polinomio $p$ de grado $\leq9$,
$$\int_{-1}^1p(x)\,dx=\sum_{i=1}^5w_i\,p(x_i).$$
--- porque
$P_5$ tiene grado $5$ y es ortogonal a todos los polinomios $q$ de grado $\leq4$: la integral de $P_5\,q$ en $[-1,1]$ es cero. Se eligen los $w_i$ de modo que la fórmula valga si $p$ tiene grado $\leq4$. Se puede, porque un polinomio así está determinado por sus valores en los cinco nodos.

Si $p$ tiene grado $\leq9$, se divide por $P_5$: $p=P_5\,q+r$, con $q$ y $r$ de grado $\leq4$. La integral de $P_5\,q$ es cero, y en los nodos $p(x_i)=r(x_i)$. Queda la fórmula para $r$.

*Los ceros.* Si $P_5$ cambiara de signo en menos de cinco puntos de $(-1,1)$, el producto $q$ de los factores $x-c$ correspondientes tendría grado $\leq4$. Pero $P_5\,q$ no cambia de signo, y su integral no sería cero.
:::

:::preciso La rapidez en un punto singular | #p-rapidez-singular
Si $\alpha'(0)=0$ y $\alpha''(0)\neq0$,
$$\norma{\alpha'(t)}=\norma{\alpha''(0)}\,\norma t+O(t^2),$$
que no es derivable en $t=0$. En el subintervalo que contiene el $0$, de longitud $h$, el error de la cuadratura es como mucho $C\,h^2$. En cada uno de los demás es como mucho $C\,h^{11}$.
--- porque
$\alpha'(t)=t\,\beta(t)$, con $\beta$ diferenciable y $\beta(0)=\alpha''(0)$. Por lo tanto $\norma{\alpha'(t)}=\norma t\,\norma{\beta(t)}$, que a cada lado del $0$ es diferenciable hasta el borde. Allí el error solo viene de los términos de Taylor de grado $\geq10$.

En el subintervalo del $0$ la rapidez es como mucho $C\,h$, y tanto la integral como la suma de los cinco términos son de orden $h^2$. Si el $0$ es un extremo de dos subintervalos, no se pierde precisión.
:::

Para recorrer una curva por longitud de arco hace falta la inversa $t(s)$. [[1-3/repar|Existe y es diferenciable]] porque $s'=|\alpha'|>0$. Se busca en una tabla y [[+p-newton-arco|se refina con el método de Newton]], cuya derivada es la propia rapidez.

:::preciso Newton, para el parámetro | #p-newton-arco
Dado $s_0$, se busca el $t$ con $s(t)=s_0$. Cada paso es
$$t_{j+1}=t_j-\frac{s(t_j)-s_0}{\norma{\alpha'(t_j)}}.$$
Si la rapidez es como mínimo $m>0$ y su derivada es como mucho $M$ en valor absoluto, el error $e_j=\norma{t_j-t}$ cumple $e_{j+1}\leq\frac M{2m}\,e_j^2$.
--- porque
Sea $v=s'$ la rapidez. Por la fórmula de Taylor,
$$s_0=s(t)=s(t_j)+v(t_j)\,(t-t_j)+r,\qquad\norma r\leq\frac M2\,e_j^2.$$
Al sustituir en el paso queda $t_{j+1}=t+r/v(t_j)$.

Cuando el error ya es pequeño, el número de cifras correctas casi se duplica en cada paso.
:::

## De la curvatura a la curva | #magnus

El teorema fundamental ([[1-5/fundamental]]) pide resolver las ecuaciones de Frenet. Un método común trata las doce incógnitas por separado, y al cabo de muchos pasos [[+p-se-tuercen|$t,n,b$ dejan de ser ortonormales]]. Aquí se integra en el grupo donde vive la solución.

:::preciso Lo que pierde el método común | #p-se-tuercen
Si $k$ y $\tau$ son constantes, la matriz $F=(t\;n\;b)$ cumple $F'=F\,\Omega$, con $\Omega$ antisimétrica y constante. Un paso de longitud $h$ del método de Runge y Kutta de orden 4 cambia $F$ por $F\,R$, con
$$R=I+h\Omega+\frac{(h\Omega)^2}2+\frac{(h\Omega)^3}6+\frac{(h\Omega)^4}{24},$$
que no es una matriz ortogonal. En el plano perpendicular al eje de $\Omega$ multiplica las longitudes por
$$\sqrt{1-\frac{y^6}{72}+\frac{y^8}{576}},\qquad y=h\sqrt{k^2+\tau^2}.$$
--- porque
En ese plano $\Omega$ es el giro de $90^\circ$ multiplicado por $\sqrt{k^2+\tau^2}$, así que $h\Omega$ actúa como el número complejo $iy$, y $R$ como
$$1+iy-\frac{y^2}2-\frac{iy^3}6+\frac{y^4}{24}.$$
El cuadrado de su módulo es $1-\frac{y^6}{72}+\frac{y^8}{576}$, que es menor que $1$ si $0<y<2\sqrt2$.

Lo mismo le pasa a la trayectoria de un giro del plano: en cada paso se acerca un poco al centro, y se sale de su circunferencia.
:::

El triedro y el punto forman una curva $g(s)=(F(s),\alpha(s))$ en el grupo $\SE(3)$ de los movimientos rígidos, con $F=(t\;n\;b)\in\SO(3)$. [[+p-ecuacion-grupo|Las ecuaciones de Frenet junto con $\alpha'=t$]] dicen que
$$g^{-1}g'=\xi(s)=\big([\omega]_\times,\,e_1\big)\in\se(3),\qquad \omega=(-\tau,\,0,\,k).$$

:::preciso La ecuación en el grupo | #p-ecuacion-grupo
Con las matrices
$$g=\begin{pmatrix}F&\alpha\\0&1\end{pmatrix},\qquad\xi=\begin{pmatrix}0&-k&0&1\\k&0&\tau&0\\0&-\tau&0&0\\0&0&0&0\end{pmatrix},$$
la ecuación $g'=g\,\xi$ equivale a las fórmulas de Frenet y a $\alpha'=t$. El bloque $3\times3$ de $\xi$ es la matriz $[\omega]_\times$ de la aplicación $x\mapsto\omega\wedge x$, con $\omega=(-\tau,0,k)$.
--- porque
Las columnas de $g\,\xi$ son, sin contar la última fila,
$$k\,n,\qquad-k\,t-\tau\,b,\qquad\tau\,n,\qquad t.$$
Se igualan a $t'$, $n'$, $b'$ y $\alpha'$. Para $\omega$ basta ver que $\omega\wedge e_1=k\,e_2$, $\omega\wedge e_2=-k\,e_1-\tau\,e_3$ y $\omega\wedge e_3=\tau\,e_2$.

$\xi$ multiplica por la derecha. Por eso la ecuación no cambia si $g$ se sustituye por $Ag$, con $A$ un movimiento rígido fijo: la curvatura y la torsión determinan la curva salvo un movimiento.
:::

Cada paso de longitud $h$ multiplica por la exponencial de un elemento del álgebra de Lie:
$$g_{j+1}=g_j\exp\!\Big(\tfrac h2(\xi_1+\xi_2)+\tfrac{\sqrt3}{12}\,h^2[\xi_1,\xi_2]\Big),$$
donde $\xi_1,\xi_2$ son los valores de $\xi$ en los dos nodos de Gauss del intervalo. [[+p-magnus|Es el desarrollo de Magnus truncado en orden 4]]. El producto de movimientos rígidos es un movimiento rígido, de modo que [[+p-no-pierde|el triedro no pierde la ortonormalidad por el método]]. Si $k$ y $\tau$ son constantes, el corchete se anula y [[1-5/p-xi|la hélice sale exacta]].

:::preciso El error de un paso y el error total | #p-magnus
En un intervalo de longitud $h$ y centro $m$, sean $\Omega(h)$ el logaritmo de $g(m-\frac h2)^{-1}g(m+\frac h2)$ y $\tilde\Omega(h)$ el exponente de la fórmula. Si $\xi$ es diferenciable,
$$\Omega(h)-\tilde\Omega(h)=O(h^5).$$
Al recorrer un intervalo fijo con pasos iguales, el error final es $O(h^4)$.
--- porque
Escribe $\xi(m+s)=A+s\,B+s^2\,C+O(s^3)$.

*Los dos exponentes son funciones impares de $h$.* Al cambiar $h$ por $-h$, el movimiento $g(m-\frac h2)^{-1}g(m+\frac h2)$ pasa a su inverso, y $\xi_1$ y $\xi_2$ se intercambian. En los dos casos el exponente cambia de signo. No hay, por tanto, términos en $h^2$ ni en $h^4$.

*Coinciden hasta $h^3$.* Los nodos de Gauss son $s=\mp\frac h{2\sqrt3}$, y al sustituir sale
$$\tilde\Omega(h)=h\,A+\frac{h^3}{12}\,\bigl(C+[A,B]\bigr)+O(h^5).$$
El desarrollo de Taylor de la solución de $g'=g\,\xi$ da lo mismo para $\Omega(h)$.

*El error total.* El error en un paso es un movimiento que difiere de la identidad en $O(h^5)$. En un intervalo de longitud $L$ se componen $L/h$ de ellos.
:::

:::preciso La exponencial se queda en el grupo | #p-no-pierde
Si $\xi\in\se(3)$, $\exp\xi\in\SE(3)$. El corchete de $(A,v)$ y $(B,u)$, con $A$ y $B$ antisimétricas, es $(AB-BA,\ Au-Bv)$, que también está en $\se(3)$.
--- porque
En la matriz $4\times4$ de $\xi=(A,v)$ la última fila es cero, y la de $\exp\xi$ es $(0\;0\;0\;1)$. El bloque $3\times3$ de $\exp\xi$ es $e^A$, y como $A^{\mathsf T}=-A$,
$$(e^A)^{\mathsf T}e^A=e^{-A}e^A=I,\qquad\det e^A=e^{\tr A}=1.$$
El corchete sale al multiplicar las matrices, y $AB-BA$ es antisimétrica.

Cada paso multiplica un elemento de $\SE(3)$ por otro. En el programa solo queda el redondeo.
:::

:::figura ap-magnus
Error al reconstruir una curva de solución conocida, $k=1/(2+s^2)$ y $\tau=-1/(2+s^2)$, en $0\le s\le 12$. Los dos métodos son de orden 4: al duplicar los pasos, el error se divide por 16. La diferencia está en las líneas de puntos, que miden cuánto falla la ortonormalidad del triedro.
:::

## Superficies parametrizadas | #superficies

De $\x:U\to\R^3$ se toma una malla de puntos de $U$, y en cada uno se calculan $\x$, $\x_u$, $\x_v$ y la normal $N=\x_u\wedge\x_v/|\x_u\wedge\x_v|$ con jets. Lo que ves es un poliedro con muchos triángulos, iluminado con las normales verdaderas. La distancia entre el poliedro y la superficie [[+p-malla|decrece como el cuadrado del lado de la malla]].

:::preciso El error de un triángulo | #p-malla
Sea $T\subset U$ un triángulo de diámetro $h$ y sea $L:T\to\R^3$ la aplicación afín que coincide con $\x$ en los tres vértices. Si las derivadas segundas $D^2\x_q(w,w)$ con $\norma w=1$ miden como mucho $M$, entonces, para todo $q\in T$,
$$\norma{\x(q)-L(q)}\leq\frac M2\,h^2.$$
--- porque
Sean $q_1,q_2,q_3$ los vértices y $q=\sum\lambda_iq_i$, con $\lambda_i\geq0$ y $\sum\lambda_i=1$. Por la fórmula de Taylor,
$$\x(q_i)=\x(q)+d\x_q(q_i-q)+r_i,\qquad\norma{r_i}\leq\frac M2\,h^2.$$
Se multiplica por $\lambda_i$ y se suma. Como $\sum\lambda_i(q_i-q)=0$, queda $L(q)=\x(q)+\sum\lambda_ir_i$.
:::

:::figura ap-malla
Un toro como poliedro. Al duplicar $n$, la distancia máxima a la superficie se divide más o menos por 4. Con triángulos bien proporcionados, el área también converge.
:::

[[+p-area-malla|Que el área converja no es automático]]. Hay poliedros inscritos en un cilindro cuyos vértices se acercan tanto como se quiera y cuya área crece sin límite: es el [[2-8/fig-schwarz|ejemplo de Schwarz]]. Por eso las áreas de este sitio no se miden sumando triángulos, sino integrando $\sqrt{EG-F^2}$ con cuadratura de Gauss.

:::preciso Cuándo converge el área | #p-area-malla
Sea $\x$ regular en un compacto $\bar D$, y considera mallas de $\bar D$ cuyos triángulos tienen diámetro $\leq h$ y todos sus ángulos $\geq\theta_0>0$. El área del poliedro difiere de la de $\x(\bar D)$ en $O(h)$.
--- porque
Sean $q$ un vértice de un triángulo $T$ de diámetro $\varrho$, y $a$ y $b$ los lados que salen de él. Los lados correspondientes del poliedro son $d\x_q(a)+O(\varrho^2)$ y $d\x_q(b)+O(\varrho^2)$, y el área de su triángulo es
$$\frac12\,\norma{d\x_q(a)\wedge d\x_q(b)}+O(\varrho^3).$$
El área de $\x(T)$ es la misma, salvo otro $O(\varrho^3)$. Como los ángulos son $\geq\theta_0$, el área de $T$ es como mínimo $c\,\varrho^2$, y el error es como mucho $C\,h$ por el área de $T$. Se suma.

Sin la condición de los ángulos, el área de $T$ puede ser mucho menor que $\varrho^2$, y entonces el error $O(\varrho^3)$ de los triángulos deja de ser pequeño al lado de su área.
:::

Las **líneas coordenadas** no son poligonales pegadas a la superficie. Cada píxel conoce sus coordenadas $(u,v)$ y se oscurece si está cerca de un múltiplo del paso, así que las líneas tienen el mismo grosor a cualquier distancia.

El **contorno** que recorta la superficie es el conjunto donde la normal es perpendicular a la dirección de la mirada. Dicho de otro modo, [[+p-contorno|son los puntos críticos de la proyección desde el ojo]], restringida a la superficie.

:::preciso El contorno y los puntos críticos | #p-contorno
Sea $o\notin S$ la posición del ojo y sea $\pi(q)=(q-o)/\norma{q-o}$, que lleva cada punto a la dirección en la que se ve. Un punto $p\in S$ es crítico para la restricción de $\pi$ a $S$ si y solo si
$$\ip{p-o}{N(p)}=0.$$
--- porque
La diferencial de $\pi$ en $p$ es
$$d\pi_p(w)=\frac1{\norma{p-o}}\,\bigl(w-\ip w{\pi(p)}\,\pi(p)\bigr),$$
que solo se anula en los múltiplos de $p-o$. En $T_pS$ tiene rango menor que $2$ si y solo si $p-o\in T_pS$, es decir, si $p-o$ es perpendicular a $N(p)$.

En los demás puntos la proyección es un difeomorfismo local. Donde $\ip{p-o}{N(p)}$ cambia de signo, se pasa de ver una cara de la superficie a ver la otra.
:::

## Una aplicación, vista en todas partes a la vez | #diagrama

El [[2-4/fig-diferencial|diagrama completo]] reúne seis dibujos: las dos superficies, sus dominios de coordenadas y los dos planos tangentes. Todos salen de tres fórmulas: las de las cartas $\x$ e $\y$ y la de la expresión en coordenadas $\hat\varphi=\y^{-1}\circ\varphi\circ\x$. Lo demás se calcula:

- El punto $\varphi(p)$ es $\y(\hat\varphi(q))$. Las curvas coordenadas de $S_1$ se llevan a $S_2$ del mismo modo, punto a punto.
- La matriz $A$ de $d\varphi_p$, en las bases $\{\x_u,\x_v\}$ y $\{\y_{\bar u},\y_{\bar v}\}$, es [[2-4/p-jacobiana|la jacobiana de $\hat\varphi$ en $q$]].
- Los planos tangentes se dibujan con sus longitudes verdaderas, que dan las primeras formas $G_1$ y $G_2$. El disco unidad de $T_pS_1$ va a una elipse de $T_{\varphi(p)}S_2$.
- Los **estiramientos** [[+p-estiramientos|son los semiejes de esa elipse]]: las raíces cuadradas de los valores propios de $G_1^{-1}A^{\mathsf T}G_2A$. Si los dos valen $1$, [[+p-cuatro-casos|la diferencial conserva longitudes en ese punto]]. Si son iguales y no nulos, conserva ángulos. Si su producto es $1$, conserva áreas. Si uno es $0$, no hay difeomorfismo local en $p$.

:::preciso Los estiramientos y los valores propios | #p-estiramientos
Sean $\sigma_1\geq\sigma_2\geq0$ los semiejes de la imagen del disco unidad de $T_pS_1$ por $d\varphi_p$. Los valores propios de $G_1^{-1}A^{\mathsf T}G_2A$ son $\sigma_1^2$ y $\sigma_2^2$.
--- porque
Por [[2-4/p-elipse|la elipse de una aplicación lineal]], hay una base ortonormal $e_1,e_2$ de $T_pS_1$ cuyas imágenes son perpendiculares y miden $\sigma_1$ y $\sigma_2$. Sea $P$ la matriz que tiene por columnas las coordenadas de $e_1$ y de $e_2$. Entonces
$$P^{\mathsf T}G_1P=I,\qquad P^{\mathsf T}(A^{\mathsf T}G_2A)P=\begin{pmatrix}\sigma_1^2&0\\0&\sigma_2^2\end{pmatrix}.$$
De la primera igualdad sale $G_1^{-1}=PP^{\mathsf T}$, y por lo tanto
$$P^{-1}\,(G_1^{-1}A^{\mathsf T}G_2A)\,P=P^{\mathsf T}(A^{\mathsf T}G_2A)P,$$
que es la matriz diagonal.
:::

:::preciso Qué conserva la diferencial | #p-cuatro-casos
1. $d\varphi_p$ conserva las longitudes si y solo si $\sigma_1=\sigma_2=1$.
2. Conserva los ángulos si y solo si $\sigma_1=\sigma_2>0$.
3. Conserva las áreas si y solo si $\sigma_1\sigma_2=1$.
4. Es un isomorfismo si y solo si $\sigma_2>0$. Eso equivale a que $\varphi$ sea un difeomorfismo local en $p$.
--- porque
En la base $e_1,e_2$ del enunciado anterior, la imagen de $x\,e_1+y\,e_2$ mide $\sqrt{\sigma_1^2x^2+\sigma_2^2y^2}$, y salen la 1 y la primera parte de la 4. El cuadrado de lados $e_1$ y $e_2$ va a un rectángulo de área $\sigma_1\sigma_2$, y todas las áreas se multiplican por ese número.

*Los ángulos.* Si $\sigma_1=\sigma_2=\sigma>0$, todos los productos interiores se multiplican por $\sigma^2$. Al revés, $e_1+e_2$ y $e_1-e_2$ son perpendiculares, y el producto interior de sus imágenes es $\sigma_1^2-\sigma_2^2$.

La equivalencia de la 4 es la [[2-4/difeolocal]], y en el otro sentido, la regla de la cadena.
:::

El diagrama está hecho con cartas, pero los estiramientos no dependen de ellas. En el [laboratorio](#laboratorio), pestaña «Aplicación», puedes escribir las tres fórmulas.

:::detente ¿Por qué no dependen? | #sin-cartas
Al cambiar de carta en $S_1$, la matriz $A$ pasa a $AP$, con $P$ invertible. ¿A qué pasa $G_1$? Comprueba que los valores propios de $G_1^{-1}A^{\mathsf T}G_2A$ son los mismos.
--- respuesta
$G_1$ pasa a $P^{\mathsf T}G_1P$. El producto queda
$$(P^{\mathsf T}G_1P)^{-1}(AP)^{\mathsf T}G_2(AP)=P^{-1}\bigl(G_1^{-1}A^{\mathsf T}G_2A\bigr)P,$$
que es semejante al anterior. Un cambio de carta en $S_2$ lleva $A$ a $QA$ y $G_2$ a $Q^{-\mathsf T}G_2Q^{-1}$, y el producto no cambia.
:::

## Superficies de nivel | #implicitas

Para $F(x,y,z)=c$ no hay parametrización de la que partir. El cubo se divide en celdas y cada celda en [[+p-seis-tetraedros|seis tetraedros que comparten una diagonal]]. En cada tetraedro el signo de $F-c$ en los cuatro vértices indica por dónde pasa la superficie, [[+p-sin-ambiguos|sin casos ambiguos]]. Los vértices obtenidos por interpolación [[+p-newton-nivel|se llevan después a la superficie con tres pasos de Newton en la dirección del gradiente]]:
$$p\;\longmapsto\;p-\frac{F(p)-c}{|\nabla F(p)|^2}\,\nabla F(p).$$

:::preciso Seis tetraedros y seis permutaciones | #p-seis-tetraedros
Para cada permutación $\sigma$ de $\{1,2,3\}$, sea $T_\sigma$ el conjunto de los puntos del cubo $0\leq x_i\leq1$ con
$$x_{\sigma(1)}\geq x_{\sigma(2)}\geq x_{\sigma(3)}.$$
Los seis $T_\sigma$ son tetraedros de volumen $\frac16$. Cubren el cubo, solo se cortan en caras, aristas o vértices, y todos contienen la diagonal de $(0,0,0)$ a $(1,1,1)$. Dos cubos vecinos dividen su cara común de la misma manera.
--- porque
Las coordenadas de un punto se pueden ordenar, y si son distintas el orden es único. Los vértices de $T_\sigma$ son $0$, $e_{\sigma(1)}$, $e_{\sigma(1)}+e_{\sigma(2)}$ y $(1,1,1)$. El grupo $S_3$ actúa en el cubo permutando las coordenadas, que son isometrías, y lleva cualquiera de los seis a cualquier otro. Por eso tienen el mismo volumen.

La cara $x_3=0$ se divide por la diagonal $x_1=x_2$, y la cara $x_3=1$, también. La segunda es la cara $x_3=0$ del cubo de encima. Lo mismo ocurre en las otras dos direcciones.
:::

:::preciso Un tetraedro no deja dudas | #p-sin-ambiguos
Sea $L$ la función afín que coincide con $F-c$ en los cuatro vértices de un tetraedro, y supón que no se anula en ninguno. Los puntos del tetraedro con $L=0$ forman el conjunto vacío si los cuatro signos son iguales, un triángulo si uno es distinto de los otros tres, y un cuadrilátero si hay dos de cada signo.
--- porque
Si los signos no son todos iguales, $L=0$ es un plano. Corta una arista si y solo si sus extremos tienen signos distintos, y eso ocurre en tres aristas o en cuatro. La sección de un tetraedro por un plano es el polígono convexo que tiene por vértices esos puntos.

En una cara cuadrada de un cubo los signos se pueden alternar. Entonces hay dos maneras de unir los cuatro cortes, y los signos no dicen cuál es la buena.
:::

:::preciso Un paso de Newton hacia el nivel | #p-newton-nivel
Sea $p'$ el punto al que va $p$. Si las derivadas segundas $D^2F(w,w)$ con $\norma w=1$ son como mucho $M$ en valor absoluto,
$$\norma{F(p')-c}\leq\frac{M}{2\,\norma{\nabla F(p)}^2}\,\bigl(F(p)-c\bigr)^2.$$
El vector $p'-p$ es el más corto de los $v$ con $F(p)+\ip{\nabla F(p)}v=c$.
--- porque
Sea $v=p'-p$. Por la fórmula de Taylor,
$$F(p')=F(p)+\ip{\nabla F(p)}v+r,\qquad\norma r\leq\frac M2\,\norma v^2.$$
Los dos primeros términos suman $c$, y $\norma v=\norma{F(p)-c}/\norma{\nabla F(p)}$.

Las soluciones $v$ de la ecuación lineal forman un plano perpendicular a $\nabla F(p)$, y el punto de ese plano más cercano al origen es un múltiplo de $\nabla F(p)$.
:::

El método supone que $\nabla F\neq0$ cerca de la superficie, la misma hipótesis que pide el [[2-2/valor-regular|teorema del valor regular]]. Por eso las figuras muestran el mínimo de $|\nabla F|$ sobre los vértices: si es casi cero, desconfía del dibujo y estudia ese punto a mano.

## La aplicación de Gauss en un punto | #gauss

Para la segunda forma basta el jet de orden 2 de $\x$ en $q$. De él salen $\x_u$, $\x_v$, las derivadas segundas, la normal $N$ y los coeficientes $E,F,G,e,f,g$. La matriz de $-dN_p$ en la base $\{\x_u,\x_v\}$ no suele ser simétrica, aunque el operador sea autoadjunto, porque esa base no suele ser ortonormal. Por eso el programa pasa a la base ortonormal $u_1=\x_u/|\x_u|$, $u_2=N\wedge u_1$. [[+p-matriz-ortonormal|En ella la segunda forma tiene una matriz simétrica]]:
$$\begin{pmatrix}a&b\\b&c\end{pmatrix},\qquad a=\frac eE,\qquad b=\frac{Ef-Fe}{E\sqrt{EG-F^2}},\qquad c=\frac{E^2g-2EFf+F^2e}{E(EG-F^2)}.$$

:::preciso La matriz en la base ortonormal | #p-matriz-ortonormal
Sea $W=\sqrt{EG-F^2}$. Entonces
$$u_1=\frac1{\sqrt E}\,\x_u,\qquad u_2=\frac1{\sqrt E\,W}\,(E\,\x_v-F\,\x_u),$$
y los números $a$, $b$ y $c$ son $II_p(u_1)$, $\ip{-dN_p(u_1)}{u_2}$ y $II_p(u_2)$.
--- porque
$E\,\x_v-F\,\x_u$ es perpendicular a $\x_u$, su longitud al cuadrado es $E\,(EG-F^2)$, y la base $\x_u$, $\x_v$, $N$ es positiva. Luego $u_2=N\wedge u_1$.

La forma bilineal $B(w_1,w_2)=\ip{-dN_p(w_1)}{w_2}$ vale $e$ en $(\x_u,\x_u)$, $f$ en $(\x_u,\x_v)$ y $g$ en $(\x_v,\x_v)$. Se sustituye y se desarrolla. Por ejemplo, $B(u_1,u_2)$ es el producto de $1/(E\,W)$ y $E\,f-F\,e$. La matriz es simétrica por la [[3-2/autoadjunta]].
:::

Las curvaturas principales son sus valores propios,
$$k_1,k_2=\frac{a+c}2\pm\sqrt{\Bigl(\frac{a-c}2\Bigr)^2+b^2},$$
y [[+p-angulo-doble|el ángulo $\theta$ de $u_1$ a $e_1$ cumple]]
$$(a-c,\,2b)=(k_1-k_2)\,(\cos2\theta,\,\sin2\theta).$$

:::preciso El ángulo doble | #p-angulo-doble
Supón $k_1>k_2$. El vector $\cos\theta\,u_1+\sin\theta\,u_2$ tiene la dirección principal de $k_1$ si y solo si se cumple esa ecuación. Ella determina $2\theta$ salvo múltiplos de $2\pi$, y por eso determina $e_1$ salvo el signo.
--- porque
Si $e_1=\cos\theta\,u_1+\sin\theta\,u_2$ y $e_2=N\wedge e_1$, la fórmula de Euler da
$$a=k_1\cos^2\theta+k_2\sin^2\theta,\qquad c=k_1\sin^2\theta+k_2\cos^2\theta,\qquad b=(k_1-k_2)\cos\theta\sin\theta.$$
Se restan las dos primeras y se usan las fórmulas del ángulo doble. Al revés, $a-c$ y $b$, junto con $a+c=k_1+k_2$, determinan la matriz.

El vector $(a-c,\,2b)$ gira el doble que la dirección principal. Si da una vuelta mientras $p$ rodea un punto umbilical, la dirección da media: su [[3-2/p-indice|índice]] es $\frac12$.
:::

Con $k_1,k_2,e_1,e_2$ se calcula todo lo demás: $II_p$, la curvatura normal, $dN_p$, las direcciones conjugadas y las asintóticas. En un punto umbilical los dos lados de la última ecuación son cero y $\theta$ no está determinado. El programa toma entonces $\theta=0$, y esa elección no dice nada de la superficie.

:::detente ¿Por qué no usar $H^2-K$? | #cancelacion
Dentro de la raíz hay una expresión conocida: $\frac14(a-c)^2+b^2=H^2-K$. Sin embargo, si el programa calculara $\sqrt{H^2-K}$ cerca de un punto umbilical, perdería la mitad de las cifras. ¿Por qué?
--- respuesta
Cerca de un punto umbilical $H^2$ y $K$ casi coinciden. Si las curvaturas son del orden de $1$, cada uno lleva un error de redondeo del orden de $10^{-16}$, y la resta lo conserva. Al sacar la raíz, [[+p-raiz-error|un error de $10^{-16}$ puede convertirse en uno de $10^{-8}$]], y a veces la resta incluso sale negativa. La otra expresión resta los datos, $a$ y $c$, y después suma cuadrados. El error de la raíz sigue siendo del orden de $10^{-16}$.

:::preciso El error de una raíz | #p-raiz-error
Si $x\geq0$ y $x+\delta\geq0$,
$$\norma{\sqrt{x+\delta}-\sqrt x}\leq\sqrt{\norma\delta},$$
con igualdad si $x=0$. Si $x$ es mucho mayor que $\norma\delta$, la diferencia es más o menos $\delta/(2\sqrt x)$.
--- porque
Si $\delta\geq0$, $(\sqrt x+\sqrt\delta)^2\geq x+\delta$. Si $\delta<0$, se intercambian los dos números. La última frase sale de
$$\sqrt{x+\delta}-\sqrt x=\frac\delta{\sqrt{x+\delta}+\sqrt x}.$$
En un punto umbilical, $x=H^2-K=0$ es el peor caso.
:::
:::

## Líneas de curvatura y curvas asintóticas | #direcciones

Estas curvas no son trayectorias de un campo de vectores. En cada punto hay una recta de $T_pS$, y a veces no hay manera continua de darle un sentido en toda la superficie, como en el [[3-4/sin-sentido]]. El programa avanza por longitud de arco con [[+p-orden-cuatro|el método de Runge y Kutta de orden 4]], aplicado a las coordenadas $(u,v)$. En cada evaluación toma un vector unitario $w$ de la recta y halla sus coordenadas con la primera forma:
$$w=\xi\,\x_u+\eta\,\x_v,\qquad \begin{pmatrix}E&F\\F&G\end{pmatrix}\begin{pmatrix}\xi\\\eta\end{pmatrix}=\begin{pmatrix}\ip{w}{\x_u}\\\ip{w}{\x_v}\end{pmatrix}.$$

:::preciso Qué quiere decir orden cuatro | #p-orden-cuatro
Sea $y'=f(y)$ con $f$ diferenciable, $\varphi_h$ su flujo y $\Psi_h$ un paso del método. Cerca de la trayectoria,
$$\norma{\Psi_h(y)-\varphi_h(y)}\leq C\,h^5.$$
Por eso, después de recorrer un tiempo fijo $L$ con pasos de longitud $h$, el error es como mucho $C'h^4$. Con la mitad de paso, esa cota se divide por $16$.
--- porque
La primera desigualdad dice que los desarrollos de Taylor de $\Psi_h(y)$ y de $\varphi_h(y)$ coinciden hasta el término en $h^4$. Si $f(y)=Ay$ se ve enseguida, porque $\Psi_h$ es [[p-se-tuercen|la serie de la exponencial cortada en $h^4$]]. El caso general es una cuenta larga, y no se hace aquí.

*El error final.* Sea $E_j$ el error después de $j$ pasos y sea $\Lambda$ una constante de Lipschitz de $f$. El flujo cumple $\norma{\varphi_h(a)-\varphi_h(b)}\leq e^{\Lambda h}\norma{a-b}$, y entonces
$$E_{j+1}\leq e^{\Lambda h}E_j+C\,h^5.$$
Al cabo de $L/h$ pasos, el error es como mucho $e^{\Lambda L}\,L\,C\,h^4$.
:::

Quedan dos sentidos, $w$ y $-w$, y el programa elige el que forma con el anterior un ángulo menor que $\pi/2$. Con pasos cortos, [[+p-prolongar-sentido|eso equivale a prolongar por continuidad el sentido inicial]].

:::preciso Levantar el camino | #p-prolongar-sentido
Sea $\gamma:[0,L]\to S$ un camino y sea $\ell(s)\subset T_{\gamma(s)}S$ una recta que depende de $s$ de forma continua. Hay exactamente dos campos unitarios continuos con $w(s)\in\ell(s)$, y son opuestos. Existe $\delta>0$ tal que, si $\norma{s'-s}<\delta$, el ángulo de $w(s)$ y $w(s')$ es menor que $\frac\pi2$.
--- porque
Los pares $(s,w)$ con $w\in\ell(s)$ unitario forman un recubrimiento de dos hojas del intervalo $[0,L]$. Todo recubrimiento de un intervalo es trivial: aquí, dos copias del intervalo, y cada una da un campo. La última frase es la continuidad uniforme de $w$ en un compacto. El ángulo de $w(s)$ y $-w(s')$ es entonces mayor que $\frac\pi2$, y el programa no se confunde.

Si $\gamma$ es un lazo, el campo puede volver como $-w$. Es lo que ocurre alrededor de un punto umbilical de índice $\frac12$.
:::

Para medir el error hace falta un caso con solución conocida. Lo da el elipsoide de semiejes $a>b>c$. Por cada punto suyo que no está en los planos coordenados [[+p-tres-cuadricas|pasan tres cuádricas de la familia confocal]]
$$\frac{x^2}{a^2-\lambda}+\frac{y^2}{b^2-\lambda}+\frac{z^2}{c^2-\lambda}=1.$$

:::preciso Tres raíces reales | #p-tres-cuadricas
Sean $a>b>c>0$ y $(x,y,z)$ con las tres coordenadas distintas de cero. La ecuación en $\lambda$ tiene exactamente tres soluciones, y
$$\lambda_1<c^2<\lambda_2<b^2<\lambda_3<a^2.$$
Corresponden a un elipsoide, a un hiperboloide de una hoja y a uno de dos hojas.
--- porque
Sea $f(\lambda)$ el primer miembro. Su derivada es una suma de tres términos positivos, así que $f$ crece en cada intervalo en el que está definida. En $(-\infty,c^2)$ va de $0$ a $+\infty$. En $(c^2,b^2)$ y en $(b^2,a^2)$ va de $-\infty$ a $+\infty$. En cada uno toma el valor $1$ una sola vez. Si $\lambda>a^2$, es negativa.

El número de denominadores negativos es $0$, $1$ y $2$ en los tres casos. En el elipsoide de partida $\lambda_1=0$, y dentro de cada octante $(\lambda_2,\lambda_3)$ son coordenadas.
:::

Una es el propio elipsoide, con $\lambda=0$. Las otras dos son hiperboloides. Las tres se cortan en ángulo recto, y el teorema de Dupin (§3-2, ejercicio 20) dice que entonces se cortan en líneas de curvatura. Por tanto, a lo largo de cada línea de curvatura del elipsoide es constante el $\lambda$ de uno de los dos hiperboloides.

:::figura ap-lineas
La curva azul sale de $p$ y sigue paso a paso una dirección principal del elipsoide de semiejes 1,6; 1,2 y 0,8. En ocre, el hiperboloide confocal que pasa por $p$: la línea de curvatura exacta es su intersección con el elipsoide. A la derecha, lo que llega a cambiar $\lambda$ a lo largo de la curva dibujada, según el paso $h$. Al reducir $h$ a la mitad, el error se divide más o menos por 16, y a veces por más. Arrastra $p$.
:::

:::detente ¿Por qué se cortan en ángulo recto? | #confocales
Sean $\lambda\neq\mu$ los valores de dos de esas cuádricas que pasan por $(x,y,z)$. ¿Qué queda al restar sus ecuaciones?
--- respuesta
Queda, después de dividir por $\lambda-\mu$,
$$\frac{x^2}{(a^2-\lambda)(a^2-\mu)}+\frac{y^2}{(b^2-\lambda)(b^2-\mu)}+\frac{z^2}{(c^2-\lambda)(c^2-\mu)}=0.$$
El primer miembro es la cuarta parte del producto interior de los dos gradientes en ese punto, así que las normales son perpendiculares.
:::

## Flujos y corchetes | #flujos

El flujo $\varphi_t(p)$ de un campo se calcula con el mismo método, y aquí el sentido no da problemas. Si el campo es tangente a una superficie de $\R^3$, [[+p-se-queda|la trayectoria exacta se queda en ella]], pero [[p-se-tuercen|la numérica se separa un poco en cada paso]]. El programa la devuelve a la superficie antes de dar el siguiente.

:::preciso Un campo tangente no saca de la superficie | #p-se-queda
Sea $X$ un campo diferenciable en un abierto $V$ de $\R^3$ y sea $S\subset V$ una superficie regular, cerrada en $V$, con $X(q)\in T_qS$ para todo $q\in S$. La trayectoria de $X$ que empieza en un punto de $S$ está en $S$ durante todo su intervalo.
--- porque
Sea $\alpha:I\to V$ la trayectoria. El conjunto de los $t\in I$ con $\alpha(t)\in S$ es cerrado, porque $S$ es cerrada en $V$. También es abierto. Si $\alpha(t_0)\in S$, la restricción de $X$ a $S$ tiene una trayectoria en $S$ que pasa por $\alpha(t_0)$ en el instante $t_0$. Es también una trayectoria de $X$ en $V$, y por la unicidad coincide con $\alpha$ cerca de $t_0$. Como $I$ es conexo, el conjunto es todo $I$.
:::

Un flujo mal calculado se delata de dos maneras: deja de cumplir $\varphi_{s+t}=\varphi_s\circ\varphi_t$, o cambia el valor de una integral primera. Las figuras de la §3-4 se prueban con esas dos cuentas.

El corchete, en cambio, no se mide siguiendo trayectorias. Se calcula con las derivadas exactas de las componentes, $[X,Y]=DY\,X-DX\,Y$. Después se compara con el hueco del cuadrilátero de la [[3-4/cuadrilatero]], dividido por $st$.

## Rectas, tiras y películas de jabón | #regladas

Una superficie reglada se da con dos curvas: $\alpha(t)$ y la dirección $w(t)$ de la generatriz, que el programa hace unitaria. Con las derivadas primeras de las dos se obtienen el punto central $\beta$, el parámetro de distribución $\lambda$ y la curvatura a distancia $r$ del punto central:
$$\beta=\alpha-\frac{\ip{\alpha'}{w'}}{\norma{w'}^2}\,w,\qquad \lambda=\frac{(\alpha',w,w')}{\norma{w'}^2},\qquad K=-\frac{\lambda^2}{(\lambda^2+r^2)^2}.$$

Para extender sobre el plano la tira de la [[3-5/fig-envolvente|figura de la envolvente]], el programa dibuja la curva plana que tiene en cada instante la misma rapidez y la misma curvatura geodésica $k_g$, y coloca cada generatriz con el mismo ángulo respecto de la tangente. Si $\alpha$ está parametrizada por longitud de arco, $k_g=\ip{\alpha''}{N\wedge\alpha'}$: [[+p-kg|es la parte tangente de la aceleración, con su signo]]. Que ese número no cambie al doblar la superficie [[4-4/p-tres-curvaturas|es un resultado del capítulo 4]].

:::preciso La curvatura geodésica, con cualquier parámetro | #p-kg
Sea $\alpha$ una curva de $S$ parametrizada por longitud de arco, y sea $N$ la normal a lo largo de ella. Entonces
$$\alpha''=k_g\,(N\wedge\alpha')+k_n\,N,\qquad k_g=\ip{\alpha''}{N\wedge\alpha'}.$$
Si $t$ es otro parámetro que crece con el arco, $k_g=\ip{\ddot\alpha}{N\wedge\dot\alpha}/\norma{\dot\alpha}^3$.
--- porque
$\alpha'$, $N\wedge\alpha'$ y $N$ forman una base ortonormal, y $\ip{\alpha''}{\alpha'}=0$ porque $\norma{\alpha'}=1$. La componente en $N$ es la curvatura normal.

Con el parámetro $t$ es $\dot\alpha=\dot s\,\alpha'$ y $\ddot\alpha=\dot s^2\,\alpha''+\ddot s\,\alpha'$. El último término es perpendicular a $N\wedge\dot\alpha$, y queda $\ip{\ddot\alpha}{N\wedge\dot\alpha}=\dot s^3\,k_g$. Es la fórmula que usa el programa. El ejercicio 10 de la §4-4 da otra manera de ver $k_g$, sin salir de un plano.
:::

Los catenoides de la [[3-5/fig-jabon|película de jabón]] salen de una ecuación. Si los aros tienen radio $1$ y están a distancia $d$, con $x=d/(2c)$ la condición $c\cosh\frac{d}{2c}=1$ se convierte en $d=2x/\cosh x$. El segundo miembro crece hasta que $x\tanh x=1$ y después decrece. Hay, por tanto, [[+p-catenoides-aros|dos catenoides, uno o ninguno]], y cada uno se busca en su lado del máximo.

:::preciso Cuántos catenoides unen dos aros | #p-catenoides-aros
Sea $x_0$ la única solución positiva de $x\tanh x=1$ y sea $d_0=2x_0/\cosh x_0$. Con cuatro decimales, $x_0=1{,}1997$ y $d_0=1{,}3255$. El número de catenoides que contienen dos aros de radio $1$ con el mismo eje que ellos, a distancia $d$, es $2$ si $d<d_0$, $1$ si $d=d_0$ y $0$ si $d>d_0$.
--- porque
Un catenoide con ese eje tiene radio $c\cosh\frac{z-z_0}c$ a la altura $z$. En $z=\frac d2$ y en $z=-\frac d2$ el radio es el mismo, y por eso $z_0=0$. Queda $c\cosh\frac d{2c}=1$, es decir, $d=\rho(x)$ con
$$\rho(x)=\frac{2x}{\cosh x},\qquad\rho'(x)=\frac{2\,(1-x\tanh x)}{\cosh x}.$$
La función $x\tanh x$ crece de $0$ a $\infty$. Luego $\rho$ crece de $0$ a $d_0$ en $(0,x_0]$, y después decrece hacia $0$.
:::

En la [[3-5/fig-variacion|figura de la primera variación]], la gráfica y su recta tangente se calculan por separado: el área $A(t)$, integrando $\sqrt{EG-F^2}$ en cada superficie de la familia; la pendiente de la recta, con la fórmula $-2\iint hH\,dA$. Que la recta salga tangente no demuestra la fórmula, pero la pone a prueba.

## Medir curvas con rectas al azar | #crofton

En el [[1-7/crofton]] la longitud se estima contando cortes. Las rectas que tocan el disco de radio $R$ se eligen con $\theta$ uniforme en $[0,\pi)$ y $p$ uniforme en $[-R,R]$, que es [[1-7/medida|la medida invariante por movimientos rígidos]]. Si $\bar n$ es el promedio de cortes de $N$ rectas, el estimador es $\hat l=\pi R\,\bar n$. Su [[1-7/p-azar|error típico]] es $\pi R\,\sigma/\sqrt N$, donde $\sigma$ es la desviación del número de cortes. Para ganar una cifra decimal hacen falta cien veces más rectas: es un experimento, no una forma práctica de medir.

## Lazos, recubrimientos y grados | #topologia

Las figuras de las preguntas de fondo tienen que dibujar objetos que no caben en $\R^3$, y decidir si un lazo se contrae o cuántas preimágenes tiene un punto. En cada una, la topología se traduce a algo que se puede calcular.

**Un lazo de giros** ([[1-5/f-vuelta|§1-5]]). El giro de ángulo $\theta\le\pi$ alrededor del vector unitario $e$ se dibuja como el punto $\theta e$ de la bola de radio $\pi$. [[1-5/p-bola|Dos puntos opuestos de la superficie son el mismo giro]], y por eso el lazo salta de uno a otro. Para calcular, cada giro se guarda como un cuaternión unitario $q$, que [[1-4/p-giro|actúa en $\R^3$]] por $x\mapsto qx\bar q$. [[1-4/p-nucleo|Los cuaterniones $q$ y $-q$ dan el mismo giro.]] El programa recorre el lazo y elige en cada paso, de los dos, [[+p-cerca|el que queda más cerca del anterior]]. [[1-4/p-recubridor|Si al final vuelve a $1$, el lazo se contrae]]. Si acaba en $-1$, no.

:::preciso El cuaternión más cercano | #p-cerca
Sean $q$ y $q'$ cuaterniones unitarios. $q'$ está más cerca de $q$ que $-q'$ si y solo si $\ip q{q'}>0$. El producto $\ip q{q'}$ es cero si y solo si el giro que lleva uno de los dos triedros al otro es una media vuelta. Si, entre dos puntos seguidos de la muestra, el triedro se mantiene a menos de $180^\circ$ del primero, la elección del programa da el final del levantamiento continuo.
--- porque
$\norma{q'-q}^2=2-2\,\ip q{q'}$ y $\norma{q'+q}^2=2+2\,\ip q{q'}$. El producto $\ip q{q'}$ es la parte real de $q'\bar q$, que es $\pm\cos\frac\theta2$, con $\theta\in[0,\pi]$ el ángulo del giro $q'\bar q$.

*El levantamiento.* Sea $q(t)$ el levantamiento continuo entre los dos puntos, con $q(0)=q$. La función $\ip q{q(t)}$ empieza en $1$ y no se anula. Sigue siendo positiva al final, y el levantamiento termina en el más cercano.
:::

Para contraerlo [[+p-contraer|se usa que $S^3$ es un grupo]]. Sea $a$ un punto de $S^3$ tal que el lazo no pasa por $-a$. Cada $q$ se acerca a $a$ por el segmento que los une, proyectado a la esfera, y al multiplicar por un inverso el comienzo del lazo vuelve a $1$:
$$h_c(q)=\frac{(1-c)\,q+c\,a}{\norma{(1-c)\,q+c\,a}},\qquad q\longmapsto h_c(1)^{-1}\,h_c(q).$$

:::preciso La contracción | #p-contraer
Sea $q:[0,1]\to S^3$ un lazo diferenciable en $1$. Hay un $a\in S^3$ con $q(u)\neq-a$ para todo $u$. Con él,
$$H(c,u)=h_c(1)^{-1}\,h_c(q(u))$$
es una homotopía de lazos en $1$ que empieza en $q$ y termina en el lazo constante.
--- porque
*El punto $a$.* Si el lazo tiene longitud $\ell$, está contenido en $n$ bolas de radio $\ell/n$, cuyo volumen total es como mucho $C\,n\,(\ell/n)^3$, que tiende a $0$. No puede llenar $S^3$.

*La homotopía.* $(1-c)\,q+c\,a$ solo se anula si $q=-a$ y $c=\frac12$. Por eso $h_c(q(u))$ está definida y es continua. En los extremos del lazo $q=1$, y $H=h_c(1)^{-1}h_c(1)=1$. Además $h_0(q)=q$, y $h_1(q)=a$ para todo $q$.

Sin el factor $h_c(1)^{-1}$, el origen del lazo se movería de $1$ a $a$. Ese factor existe porque $S^3$ es un grupo.
:::

:::detente ¿Qué puede salir mal al contar cruces? | #cruces
El programa solo conoce el lazo en unos cientos de puntos. Si entre dos de ellos el lazo cruza dos veces la superficie de la bola, esos cruces no se ven. ¿Puede equivocarse al decidir si el lazo se contrae?
--- respuesta
No por eso. Lo que decide es la paridad, y dos cruces seguidos no la cambian. Además, el programa no se fía de los cruces: compara el último cuaternión con $1$ y con $-1$, que están muy lejos uno de otro, y ningún error de redondeo lleva de uno a otro. Solo podría fallar si, entre dos puntos seguidos de la muestra, el triedro girase $180^\circ$ o más.
:::

**Las rectas del plano** ([[1-7/f-rectas|§1-7]]). Los pares $(p,\theta)$ y $(-p,\theta+\pi)$ son la misma recta con los dos sentidos. La banda de la figura es
$$\x(\theta,p)=\begin{pmatrix}(1+\lambda p\cos\theta)\cos2\theta\\(1+\lambda p\cos\theta)\sin2\theta\\\lambda p\sin\theta\end{pmatrix},$$
con $\lambda=0{,}22$, y cumple $\x(\theta+\pi,-p)=\x(\theta,p)$ y $N(\theta+\pi,-p)=-N(\theta,p)$. Así [[+p-banda-rectas|cada recta es un punto, y cada sentido, una de las dos normales]].

:::preciso La banda de las rectas, en el espacio | #p-banda-rectas
En el dominio $\lambda\norma p<1$, $\x$ es regular, y $\x(\theta,p)=\x(\theta',p')$ si y solo si los dos pares dan la misma recta. La superficie es, por tanto, difeomorfa al espacio de las rectas que están a distancia menor que $1/\lambda$ del origen. Sus dos normales unitarias en un punto corresponden a los dos sentidos de la recta.
--- porque
La distancia de $\x(\theta,p)$ al eje $z$ es $1+\lambda p\cos\theta>0$, y su ángulo, $2\theta$. Eso determina $p\cos\theta$, y $\theta$ salvo múltiplos de $\pi$. La tercera coordenada determina $p\sin\theta$. Si $\theta$ se cambia por $\theta+\pi$, $p$ se cambia por $-p$.

$\x_p$ no es cero y es perpendicular a $w=(-\sin2\theta,\cos2\theta,0)$, y $\ip{\x_\theta}w=2\,(1+\lambda p\cos\theta)>0$. Son linealmente independientes. Al derivar $\x(\theta+\pi,-p)=\x(\theta,p)$ se ve que $\x_\theta$ vuelve igual y $\x_p$, con el signo contrario: por eso $N$ cambia de signo.
:::

**Las aplicaciones del toro** ([[2-3/f-matrices|§2-3]]). Las preimágenes de $q$ por $\varphi_A$ son las clases de los puntos $A^{-1}(q+m)$, con $m\in\Z^2$. Dos valores de $m$ dan la misma [[+p-preimagenes-toro|si se diferencian en un vector de $A\Z^2$]], y eso se decide con números enteros, sin redondeo. Al ondular la aplicación, $A$ se compone con un difeomorfismo del toro que se puede deformar en la identidad, y las preimágenes se corrigen con el método de Newton.

:::preciso Las preimágenes, contadas con enteros | #p-preimagenes-toro
Si $\det A\neq0$, las preimágenes de la clase de $q$ son las clases de $A^{-1}(q+m)$, con $m\in\Z^2$. Hay tantas como elementos tiene $\Z^2/A\Z^2$, que son $\norma{\det A}$.
--- porque
La clase de $x$ va a la de $q$ si y solo si $Ax=q+m$ con $m\in\Z^2$. Los puntos $A^{-1}(q+m)$ y $A^{-1}(q+m')$ son de la misma clase si y solo si $A^{-1}(m-m')\in\Z^2$, es decir, si $m-m'\in A\Z^2$. El número está en [[2-3/p-indice|cuántos elementos tiene el núcleo]].
:::

**Las orientaciones** ([[2-6/f-doble|§2-6]]). El par $(p,N)$ se dibuja como el punto $p+\varepsilon N$. Si la normal vuelve cambiada de signo tras una vuelta, [[2-6/p-lazos|hay que dar dos]] para que la superficie de esos puntos se cierre: por eso aparece una sola hoja, el doble de larga.

**El grado de la aplicación de Gauss** ([[3-3/f-grado|§3-3]]). La superficie es un nivel $F=0$ deformado por $\Phi_h(q)=q+h\,W(q)\,e$, donde $W$ es una función y $e$ un vector fijo. Los puntos con $N=\pm\nu$ [[+p-multiplicadores|son los puntos críticos de la altura $\ip{\Phi_h(q)}\nu$ en ese nivel]], es decir, las soluciones de
$$\nabla\ip{\Phi_h}\nu=\lambda\,\nabla F,\qquad F=0.$$

:::preciso Normales y multiplicadores | #p-multiplicadores
Sea $S$ el nivel $F=0$, con $\nabla F\neq0$ en todos sus puntos, y sea $\Phi$ un difeomorfismo de un entorno de $S$ sobre un abierto de $\R^3$. Para $q\in S$ son equivalentes:

1. $\nu$ es perpendicular al plano tangente de $\Phi(S)$ en $\Phi(q)$;
2. $q$ es un punto crítico de la restricción de $f=\ip\Phi\nu$ a $S$;
3. $\nabla f(q)=\lambda\,\nabla F(q)$ para algún $\lambda\in\R$.
--- porque
El plano tangente de $\Phi(S)$ en $\Phi(q)$ es $d\Phi_q(T_qS)$, y $df_q(w)=\ip{d\Phi_q(w)}\nu$. Por eso la 1 y la 2 dicen lo mismo. Además $df_q(w)=\ip{\nabla f(q)}w$, que es cero para todo $w\in T_qS$ si y solo si $\nabla f(q)$ es perpendicular a $T_qS$, es decir, múltiplo de $\nabla F(q)$.
:::

Es un sistema de cuatro ecuaciones en $(q,\lambda)$. Se resuelve con el método de Newton, saliendo de cada triángulo de la malla cuya imagen esférica pasa cerca de $\nu$. [[3-3/p-altura-hessiana|El signo de $K$ es el del determinante de la hessiana de la altura]], que se calcula con derivadas exactas. La dificultad está cerca de la curva $K=0$, donde dos soluciones casi coinciden. El propio teorema sirve de prueba: en más de once mil casos al azar, muchos de ellos junto a esa curva, la suma salió siempre $1$, $0$ y $-1$ en los géneros $0$, $1$ y $2$.

## La superficie de la portada | #portada

La portada muestra una familia de superficies que [[+p-portada|empieza en un helicoide y termina en un catenoide]]:
$$\x_\theta=\cos\theta\;X+\sin\theta\;Y,$$
$$\begin{aligned}X&=(\sinh v\sin u,\,-\sinh v\cos u,\,u),\\ Y&=(\cosh v\cos u,\,\cosh v\sin u,\,v).\end{aligned}$$

:::preciso Los extremos de la familia y los demás | #p-portada
1. Si $\theta=0$, la superficie es $r\,(\sin u,-\cos u,0)+(0,0,u)$ con $r=\sinh v$: un helicoide.
2. Si $\theta=\frac\pi2$, se obtiene al girar la curva $x=\cosh z$ alrededor del eje $z$: un catenoide.
3. $\x_\theta$ es la superficie de parámetro $t=\theta-\frac\pi2$ de la [[3-5/p-familia|familia asociada]] a ese catenoide.
--- porque
La 1 y la 2 se leen en las fórmulas de $X$ y de $Y$. Para la 3, sean $\phi^X=X_u-i\,X_v$ y $\phi^Y=Y_u-i\,Y_v$. Como $X_u=Y_v$ y $X_v=-Y_u$, $\phi^X=i\,\phi^Y$. Entonces
$$\cos\theta\,\phi^X+\sin\theta\,\phi^Y=(\sin\theta+i\cos\theta)\,\phi^Y=e^{-i(\theta-\pi/2)}\,\phi^Y.$$
:::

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

[[2-5/p-mismos-coeficientes|Cada longitud, cada ángulo y cada área medidos sobre la superficie se conservan]] durante toda la película, aunque su forma en el espacio cambie por completo. Eso es lo que estudia la geometría intrínseca. Do Carmo la propone en el ejercicio 14 de la sección 3-5 y la retoma en la 4-2 (pp. 221–222).

## Lo que se comprueba en cada figura | #propiedades

Cada figura lleva anotadas las propiedades de las que habla su texto. Algunas del capítulo 3: $N'$ es paralelo a $\alpha'$ en las líneas de curvatura; la generatriz de la envolvente es conjugada a la tangente; $E$, $F$, $G$ y $K$ no cambian al pasar del catenoide al helicoide. Antes de cada versión, un programa mueve los controles al azar, varias decenas de veces por figura, y mide cuánto se aparta de esas propiedades lo que se ve en pantalla.

Así aparecen errores que una buena fórmula no evita: una flecha al revés, una curva que se sale de la superficie, un plano tangente que no toca donde debe. Es una prueba del dibujo, no del teorema. El teorema te toca a ti.

## Cómo se revisa una demostración | #revision

Cuando pides una revisión, Claude recibe el número del ejercicio y su tema, una guía de corrección escrita para este sitio, el enunciado como tú lo escribiste, tu texto, las imágenes de tus hojas y tus fotos, tus notas sobre dónde te atascaste y el tiempo que llevas. No recibe el enunciado del libro.

Tiene tres instrucciones de fondo:

- Rehacer cada paso antes de aceptarlo o rechazarlo, y aceptar cualquier argumento correcto aunque no sea el previsto.
- No escribir nunca el paso que falta. Señala el lugar, dice qué clase de problema es y hace una pregunta.
- Si no puede leer algo, decirlo en lugar de adivinar.

Aun así, puede equivocarse. Puede leer mal un subíndice, dejar pasar un hueco o señalar un error que no existe. Mira siempre «Lo que Claude leyó en tus hojas», y si crees que tienes razón, defiende el paso: la conversación está para eso. Una revisión favorable es una opinión informada, no una verificación formal.

## Cómo se comprueba un cálculo | #respuestas

Las respuestas de los ejercicios paso a paso no pasan por Claude. Tu fórmula y la correcta se evalúan en 16 puntos al azar del dominio, dentro de la página, y se comparan con una tolerancia de $10^{-7}$. Por eso da igual cómo escribas el resultado: $1-\sin^2u$ y $\cos^2u$ son la misma respuesta.

:::detente ¿Bastan 16 puntos? | #azar
Dos funciones analíticas distintas pueden coincidir en algún punto. ¿Por qué es casi imposible que coincidan en los 16?
--- respuesta
Si $f$ es analítica en un abierto conexo y no es la función cero, [[+p-ceros-analitica|su conjunto de ceros tiene medida cero]]. La diferencia de dos fórmulas distintas es una de esas funciones, así que un solo punto elegido al azar la descubre con probabilidad $1$. Lo que limita la prueba es el redondeo: dos fórmulas que difieran en menos de $10^{-7}$ en todo el dominio pasarían por iguales.

:::preciso Los ceros de una función analítica | #p-ceros-analitica
Sea $U\subset\R^n$ abierto y conexo, y sea $f:U\to\R$ analítica y no idénticamente nula. El conjunto de los puntos con $f=0$ tiene medida cero.
--- porque
Por inducción en $n$. *Si $n=1$*, los ceros son aislados, y forman un conjunto numerable.

*Si $n>1$*, basta verlo en una caja $B=B'\times J$ contenida en $U$. En ella $f$ no es idénticamente nula, porque entonces lo sería en todo $U$, que es conexo. Fija $t_0\in J$ y escribe, para $x'\in B'$ y $t$ cerca de $t_0$,
$$f(x',t)=\sum_{k\geq0}a_k(x')\,(t-t_0)^k.$$
Algún coeficiente $a_k$, que es analítico, no es idénticamente nulo. Por la hipótesis de inducción, salvo para un conjunto de $x'$ de medida cero, la función $t\mapsto f(x',t)$ no es idénticamente nula en $J$, y sus ceros son numerables. Por el teorema de Fubini, los ceros de $f$ en $B$ tienen medida cero.
:::
:::

En los ejercicios de práctica los datos cambian cada vez. Las soluciones se obtienen derivando la fórmula con las reglas del cálculo y simplificando después, sin aproximar.

## Lo que estas figuras no pueden hacer | #limites

- **Demostrar.** Una curvatura que en pantalla vale 0,000 puede ser $10^{-7}$. Las figuras sirven para sospechar y para encontrar contraejemplos.
- **Ver lo que ocurre entre dos puntos de la malla.** Una oscilación más fina que la malla no se ve.
- **Decidir la regularidad.** Que un polo de la esfera se vea liso no dice nada de la carta que se usó para dibujarlo: [[+p-polo|en ella $\x_u\wedge\x_v=0$]].
- **Escapar del espacio.** Todo se dibuja dentro de $\R^3$. [[2-7/p-klein|Una botella de Klein aparece cortándose a sí misma]] por culpa del dibujo, no de la superficie.

:::preciso Un polo liso y una carta que falla | #p-polo
Sea $\x(u,v)=(\sin u\cos v,\ \sin u\sin v,\ \cos u)$. Entonces $\x_u\wedge\x_v=\sin u\;\x(u,v)$, que es cero en el polo $u=0$. La esfera, sin embargo, es una superficie regular también en ese punto.
--- porque
$\x_u=(\cos u\cos v,\ \cos u\sin v,\ -\sin u)$ y $\x_v=\sin u\,(-\sin v,\ \cos v,\ 0)$. El segundo se anula si $u=0$. Cerca del polo, la esfera es la gráfica de $z=\sqrt{1-x^2-y^2}$, que es diferenciable.

Que una parametrización falle no dice nada malo de la superficie. Tampoco basta con que el dibujo se vea liso: el vértice de un cono muy abierto también lo parece.
:::

## Pruebas en vivo | #pruebas

Estas cuentas se hacen ahora mismo en tu dispositivo, con el motor que mueve las figuras. A la derecha está el valor que da la teoría.

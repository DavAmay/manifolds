---
objetivo: Know what each figure computes, with what error, and what it cannot prove.
---
No figure on this site is a stored drawing. Each one starts from a map written with its formula, the same one that appears below it, and everything else is computed from it on your device: points, derivatives, trihedra, curvatures, lengths. This appendix explains how, with what error, and where the trust that the numbers deserve comes to an end.

## Derivatives: jets | #jets

A formula such as $(a\cos t,\ a\sin t,\ bt)$ is stored as a tree of operations. Differentiating it uses neither finite differences nor symbolic manipulation: what changes is the algebra.

:::definicion Jet | #jet
Let $I_p\subset C^\infty(\R^d)$ be the ideal of the functions that vanish at $p$. The **jet** of order $k$ of $f$ at $p$ is the class
$$j^k_pf\in C^\infty(\R^d)/I_p^{\,k+1}\;\cong\;\R[h_1,\dots,h_d]\,/\,(h_1,\dots,h_d)^{k+1}.$$
The isomorphism [[+p-jets-iso|sends $f$ to its Taylor polynomial of degree $k$ at $p$]].

:::preciso The ideal and the Taylor polynomial | #p-jets-iso
A function $f\in C^\infty(\R^d)$ is in $I_p^{\,k+1}$ if and only if all its partial derivatives of order $\leq k$ vanish at $p$. That is why the map
$$f\longmapsto\sum_{\norma\alpha\leq k}\frac{D^\alpha f(p)}{\alpha!}\,h^\alpha$$
is a homomorphism onto $\R[h_1,\dots,h_d]/(h_1,\dots,h_d)^{k+1}$, and its kernel is $I_p^{\,k+1}$.
--- porque
*If $f\in I_p^{\,k+1}$*, it is a sum of products of $k+1$ functions that vanish at $p$. When we differentiate it $k$ times or fewer, in each term some factor is left undifferentiated, and it is $0$ at $p$.

*If the derivatives vanish*, Taylor’s formula with integral remainder writes $f(p+h)$ as a sum of products $h^\alpha g_\alpha$ with $\norma\alpha=k+1$ and $g_\alpha$ differentiable. Each of them is in $I_p^{\,k+1}$, because the $h_i$ vanish at $p$.

It is a homomorphism by Leibniz’s rule,
$$\frac{D^\alpha(fg)}{\alpha!}=\sum_{\beta+\gamma=\alpha}\frac{D^\beta f}{\beta!}\,\frac{D^\gamma g}{\gamma!},$$
which is the rule for multiplying polynomials. It is onto because each polynomial is its own expansion.
:::
:::

The quotient is [[+p-dimension-jets|an algebra of dimension $\binom{d+k}{k}$]], and $f\mapsto j^k_pf$ respects sums and products. The jet of a product is, therefore, the product of the jets, truncated. Something similar happens with an elementary function $g$: if $j^k_pf=c+n$, with $c=f(p)$ and $n$ without constant term, then $n^{k+1}=0$ and [[+p-serie-corta|the series cuts itself off]]:
$$j^k_p(g\circ f)=\sum_{j=0}^{k}\frac{g^{(j)}(c)}{j!}\,n^j .$$

:::preciso How many coefficients a jet has | #p-dimension-jets
The monomials $h_1^{\alpha_1}\cdots h_d^{\alpha_d}$ with $\alpha_1+\dots+\alpha_d\leq k$ form a basis of the quotient, and there are $\binom{d+k}k$ of them. In the three cases of the program, $(d,k)$ is $(1,4)$, $(2,2)$, and $(3,1)$, and we get $5$, $6$, and $4$ coefficients.
--- porque
To each monomial we associate a row of $k$ dots and $d$ bars: $\alpha_1$ dots, a bar, $\alpha_2$ dots, a bar, and so on up to $\alpha_d$ dots, the last bar, and the remaining dots. It is a bijection with the ways of choosing the places of the dots among $d+k$.

The monomials of degree greater than $k$ are zero in the quotient. The others are linearly independent, because the polynomials of the ideal $(h_1,\dots,h_d)^{k+1}$ have no terms of degree $\leq k$.
:::

:::preciso Composition, with jets | #p-serie-corta
Let $g$ be differentiable near $c=f(p)$. The jet of $g\circ f$ at $p$ is the Taylor polynomial of $g$ at $c$, of degree $k$, evaluated at $n=j^k_pf-c$ with the operations of the quotient.
--- porque
By Taylor’s formula,
$$g(y)=\sum_{j=0}^k\frac{g^{(j)}(c)}{j!}\,(y-c)^j+(y-c)^{k+1}\,r(y),$$
with $r$ differentiable. Put $y=f(x)$. The function $f-c$ vanishes at $p$, so the last term is in $I_p^{\,k+1}$ and is zero in the quotient. Taking jets respects sums and products, and we are left with the formula.

With $g=\sin$, $\cos$, $\exp$, or $1/y$ the derivatives $g^{(j)}(c)$ are known, and a finite number of sums and products is enough.
:::

The program walks the tree only once, with these polynomials in place of numbers. [[+p-exactas|The derivatives come out exact]], except for the rounding of 16-digit arithmetic. Curves carry jets of order 4 in one variable, surfaces of order 2 in two variables, and equations $F(x,y,z)=c$ of order 1 in three.

:::preciso Why they are exact | #p-exactas
Let $f$ be a formula made of constants, variables, sums, products, quotients, and elementary functions. If the operations were done with real numbers, without rounding, the program would obtain exactly the coefficients $D^\alpha f(p)/\alpha!$ with $\norma\alpha\leq k$.
--- porque
By induction on the tree. The jet of a constant is the constant itself, and that of the variable $x_i$ is $p_i+h_i$. At each node, the jet of the result comes from the jets of the children without approximating anything: for a sum or a product, because taking jets is a homomorphism, and for an elementary function, by [[p-serie-corta|the formula for the composition]]. A quotient is a product by the composition with $1/y$.
:::

:::figura ap-jets
Error in differentiating $f(x)=e^{\sin x}$ at $x=0.7$. With central differences one has to choose a step $h$. If it is large, the Taylor error dominates; if it is small, the rounding error does. The blue line is the error of the jet, which does not depend on any step.
:::

The best step is of the order of $10^{-5}$, and even with it [[+p-mejor-paso|a third of the digits are lost]].

:::preciso The best step for central differences | #p-mejor-paso
Let $M$ be a bound for $\norma{f'''}$ near $x$, and let $\delta$ be a bound for the error in evaluating $f$. The error made when $\frac{f(x+h)-f(x-h)}{2h}$ is taken instead of $f'(x)$ is at most
$$\frac{Mh^2}6+\frac\delta h.$$
This bound is smallest at $h=(3\delta/M)^{1/3}$, and there it is $\frac12(9M\delta^2)^{1/3}$.
--- porque
When we subtract the Taylor expansions of $f(x+h)$ and $f(x-h)$, the terms in $1$ and in $h^2$ go away, and the two remainders add up to at most $Mh^3/3$. We divide by $2h$. The two evaluation errors add at most $2\delta/2h$.

The derivative of the bound is $Mh/3-\delta/h^2$. With $M$ of the order of $1$ and $\delta$ of the order of $10^{-16}$, the best $h$ is of the order of $10^{-5}$ and the error, of the order of $10^{-11}$. About $11$ digits out of $16$ are left.
:::

:::puente The cotangent space | #cotangente
With $k=1$ this quotient is already geometry. The space $I_p/I_p^{\,2}$ has dimension $d$ and [[+p-cotangente|the class of $f-f(p)$ is the differential $df_p$]]. The construction uses only the algebra of functions, without coordinates, so it works just as well on a manifold: it is one of the definitions of $T_p^*M$.

:::preciso The cotangent space, without coordinates | #p-cotangente
The map that takes the class of $f$ to $df_p$,
$$I_p/I_p^{\,2}\longrightarrow(T_p\R^d)^*,$$
is well defined and is a linear isomorphism. The same holds on a manifold $M$, with $I_p\subset C^\infty(M)$.
--- porque
If $f$ and $g$ vanish at $p$, $d(fg)_p=f(p)\,dg_p+g(p)\,df_p=0$: it is well defined. It is injective by [[p-jets-iso|the description of $I_p^{\,2}$]]: if $f(p)=0$ and $df_p=0$, $f\in I_p^{\,2}$. It is onto because the differentials of $x_i-p_i$ form the dual basis.

On a manifold we use a chart and a function that is $1$ near $p$ and $0$ outside the chart. A tangent vector is then the same as a linear function on $I_p/I_p^{\,2}$, that is, the same as [[2-4/p-derivacion|a derivation at $p$]].
:::
:::

## Curves: trihedron, curvature and torsion | #frenet

The jet of order 4 gives $\alpha',\alpha'',\alpha''',\alpha''''$, and then the formulas of [[1-5/formulas]] are applied, in the version that holds for any regular parameter:
$$k=\frac{|\alpha'\wedge\alpha''|}{|\alpha'|^3},\qquad \tau=-\frac{\ip{\alpha'\wedge\alpha''}{\alpha'''}}{|\alpha'\wedge\alpha''|^2}.$$

The minus sign is do Carmo’s convention, $b'=\tau n$. Many authors, Lee among them, define $\tau$ with the opposite sign.

| | do Carmo | Lee |
| Definition | $b'=\tau n$ | $B'=-\tau N$ |
| Helix $(a\cos t,a\sin t,bt)$ | $\tau=-b/(a^2+b^2)$ | $\tau=b/(a^2+b^2)$ |
| $n'$ | $-kt-\tau b$ | $-\kappa T+\tau B$ |

Where $\alpha'=0$ the vector $t$ is not defined, and where $k=0$ neither $n$ nor $b$ is. At those points the figures stop drawing the vector and show a dash instead of making up a number.

## Arc length | #arco

The integral $s(t)=\int_{t_0}^t|\alpha'|$ is computed with Gauss–Legendre quadrature: 256 subintervals with 5 nodes each, [[+p-gauss-legendre|exact on each subinterval for polynomials of degree 9]]. Where the speed is differentiable, the error stays at the level of rounding. At a singular point the speed behaves like $|t|$ and [[+p-rapidez-singular|convergence is slower]].

:::preciso Five nodes, degree nine | #p-gauss-legendre
Let $x_1,\dots,x_5$ be the zeros of the Legendre polynomial $P_5$, which are real, distinct, and in $(-1,1)$. There are numbers $w_1,\dots,w_5$ such that, for every polynomial $p$ of degree $\leq9$,
$$\int_{-1}^1p(x)\,dx=\sum_{i=1}^5w_i\,p(x_i).$$
--- porque
$P_5$ has degree $5$ and is orthogonal to all the polynomials $q$ of degree $\leq4$: the integral of $P_5\,q$ on $[-1,1]$ is zero. We choose the $w_i$ so that the formula holds if $p$ has degree $\leq4$. This is possible because such a polynomial is determined by its values at the five nodes.

If $p$ has degree $\leq9$, we divide it by $P_5$: $p=P_5\,q+r$, with $q$ and $r$ of degree $\leq4$. The integral of $P_5\,q$ is zero, and at the nodes $p(x_i)=r(x_i)$. We are left with the formula for $r$.

*The zeros.* If $P_5$ changed sign at fewer than five points of $(-1,1)$, the product $q$ of the corresponding factors $x-c$ would have degree $\leq4$. But $P_5\,q$ does not change sign, and its integral would not be zero.
:::

:::preciso The speed at a singular point | #p-rapidez-singular
If $\alpha'(0)=0$ and $\alpha''(0)\neq0$,
$$\norma{\alpha'(t)}=\norma{\alpha''(0)}\,\norma t+O(t^2),$$
which is not differentiable at $t=0$. On the subinterval that contains $0$, of length $h$, the error of the quadrature is at most $C\,h^2$. On each of the others it is at most $C\,h^{11}$.
--- porque
$\alpha'(t)=t\,\beta(t)$, with $\beta$ differentiable and $\beta(0)=\alpha''(0)$. Therefore $\norma{\alpha'(t)}=\norma t\,\norma{\beta(t)}$, which on each side of $0$ is differentiable up to the end. There the error comes only from the Taylor terms of degree $\geq10$.

On the subinterval of $0$ the speed is at most $C\,h$, and both the integral and the sum of the five terms are of order $h^2$. If $0$ is an endpoint of two subintervals, no accuracy is lost.
:::

To traverse a curve by arc length one needs the inverse $t(s)$. [[1-3/repar|It exists and is differentiable]] because $s'=|\alpha'|>0$. It is looked up in a table and [[+p-newton-arco|refined with Newton’s method]], whose derivative is the speed itself.

:::preciso Newton, for the parameter | #p-newton-arco
Given $s_0$, we look for the $t$ with $s(t)=s_0$. Each step is
$$t_{j+1}=t_j-\frac{s(t_j)-s_0}{\norma{\alpha'(t_j)}}.$$
If the speed is at least $m>0$ and its derivative is at most $M$ in absolute value, the error $e_j=\norma{t_j-t}$ satisfies $e_{j+1}\leq\frac M{2m}\,e_j^2$.
--- porque
Let $v=s'$ be the speed. By Taylor’s formula,
$$s_0=s(t)=s(t_j)+v(t_j)\,(t-t_j)+r,\qquad\norma r\leq\frac M2\,e_j^2.$$
Substituting in the step we get $t_{j+1}=t+r/v(t_j)$.

Once the error is small, the number of correct digits almost doubles at each step.
:::

## From the curvature to the curve | #magnus

The fundamental theorem ([[1-5/fundamental]]) requires solving the Frenet equations. A common method treats the twelve unknowns separately, and after many steps [[+p-se-tuercen|$t,n,b$ stop being orthonormal]]. Here the integration takes place in the group where the solution lives.

:::preciso What the common method loses | #p-se-tuercen
If $k$ and $\tau$ are constant, the matrix $F=(t\;n\;b)$ satisfies $F'=F\,\Omega$, with $\Omega$ antisymmetric and constant. A step of length $h$ of the Runge–Kutta method of order 4 replaces $F$ by $F\,R$, with
$$R=I+h\Omega+\frac{(h\Omega)^2}2+\frac{(h\Omega)^3}6+\frac{(h\Omega)^4}{24},$$
which is not an orthogonal matrix. In the plane perpendicular to the axis of $\Omega$ it multiplies lengths by
$$\sqrt{1-\frac{y^6}{72}+\frac{y^8}{576}},\qquad y=h\sqrt{k^2+\tau^2}.$$
--- porque
In that plane $\Omega$ is the rotation through $90^\circ$ multiplied by $\sqrt{k^2+\tau^2}$, so $h\Omega$ acts like the complex number $iy$, and $R$ like
$$1+iy-\frac{y^2}2-\frac{iy^3}6+\frac{y^4}{24}.$$
The square of its modulus is $1-\frac{y^6}{72}+\frac{y^8}{576}$, which is less than $1$ if $0<y<2\sqrt2$.

The same happens to the trajectory of a rotation of the plane: at each step it comes a little closer to the center, and it leaves its circle.
:::

The trihedron and the point form a curve $g(s)=(F(s),\alpha(s))$ in the group $\SE(3)$ of rigid motions, with $F=(t\;n\;b)\in\SO(3)$. [[+p-ecuacion-grupo|The Frenet equations together with $\alpha'=t$]] say that
$$g^{-1}g'=\xi(s)=\big([\omega]_\times,\,e_1\big)\in\se(3),\qquad \omega=(-\tau,\,0,\,k).$$

:::preciso The equation in the group | #p-ecuacion-grupo
With the matrices
$$g=\begin{pmatrix}F&\alpha\\0&1\end{pmatrix},\qquad\xi=\begin{pmatrix}0&-k&0&1\\k&0&\tau&0\\0&-\tau&0&0\\0&0&0&0\end{pmatrix},$$
the equation $g'=g\,\xi$ is equivalent to the Frenet formulas and $\alpha'=t$. The $3\times3$ block of $\xi$ is the matrix $[\omega]_\times$ of the map $x\mapsto\omega\wedge x$, with $\omega=(-\tau,0,k)$.
--- porque
The columns of $g\,\xi$ are, leaving out the last row,
$$k\,n,\qquad-k\,t-\tau\,b,\qquad\tau\,n,\qquad t.$$
We set them equal to $t'$, $n'$, $b'$, and $\alpha'$. For $\omega$ it is enough to see that $\omega\wedge e_1=k\,e_2$, $\omega\wedge e_2=-k\,e_1-\tau\,e_3$, and $\omega\wedge e_3=\tau\,e_2$.

$\xi$ multiplies on the right. That is why the equation does not change if $g$ is replaced by $Ag$, with $A$ a fixed rigid motion: the curvature and the torsion determine the curve up to a motion.
:::

Each step of length $h$ multiplies by the exponential of an element of the Lie algebra:
$$g_{j+1}=g_j\exp\!\Big(\tfrac h2(\xi_1+\xi_2)+\tfrac{\sqrt3}{12}\,h^2[\xi_1,\xi_2]\Big),$$
where $\xi_1,\xi_2$ are the values of $\xi$ at the two Gauss nodes of the interval. [[+p-magnus|It is the Magnus expansion truncated at order 4]]. The product of rigid motions is a rigid motion, so [[+p-no-pierde|the trihedron does not lose its orthonormality because of the method]]. If $k$ and $\tau$ are constant, the bracket vanishes and [[1-5/p-xi|the helix comes out exact]].

:::preciso The error of one step and the total error | #p-magnus
On an interval of length $h$ and center $m$, let $\Omega(h)$ be the logarithm of $g(m-\frac h2)^{-1}g(m+\frac h2)$ and let $\tilde\Omega(h)$ be the exponent of the formula. If $\xi$ is differentiable,
$$\Omega(h)-\tilde\Omega(h)=O(h^5).$$
Over a fixed interval with equal steps, the final error is $O(h^4)$.
--- porque
Write $\xi(m+s)=A+s\,B+s^2\,C+O(s^3)$.

*The two exponents are odd functions of $h$.* When $h$ is replaced by $-h$, the motion $g(m-\frac h2)^{-1}g(m+\frac h2)$ becomes its inverse, and $\xi_1$ and $\xi_2$ are exchanged. In both cases the exponent changes sign. So there are no terms in $h^2$ or in $h^4$.

*They agree up to $h^3$.* The Gauss nodes are $s=\mp\frac h{2\sqrt3}$, and substituting we get
$$\tilde\Omega(h)=h\,A+\frac{h^3}{12}\,\bigl(C+[A,B]\bigr)+O(h^5).$$
The Taylor expansion of the solution of $g'=g\,\xi$ gives the same for $\Omega(h)$.

*The total error.* The error in one step is a motion that differs from the identity by $O(h^5)$. On an interval of length $L$, $L/h$ of them are composed.
:::

:::preciso The exponential stays in the group | #p-no-pierde
If $\xi\in\se(3)$, $\exp\xi\in\SE(3)$. The bracket of $(A,v)$ and $(B,u)$, with $A$ and $B$ antisymmetric, is $(AB-BA,\ Au-Bv)$, which is also in $\se(3)$.
--- porque
In the $4\times4$ matrix of $\xi=(A,v)$ the last row is zero, and that of $\exp\xi$ is $(0\;0\;0\;1)$. The $3\times3$ block of $\exp\xi$ is $e^A$, and since $A^{\mathsf T}=-A$,
$$(e^A)^{\mathsf T}e^A=e^{-A}e^A=I,\qquad\det e^A=e^{\tr A}=1.$$
The bracket comes from multiplying the matrices, and $AB-BA$ is antisymmetric.

Each step multiplies one element of $\SE(3)$ by another. In the program only the rounding is left.
:::

:::figura ap-magnus
Error in reconstructing a curve whose solution is known, $k=1/(2+s^2)$ and $\tau=-1/(2+s^2)$, on $0\le s\le 12$. The two methods are of order 4: when the number of steps is doubled, the error is divided by 16. The difference is in the dotted lines, which measure how far the trihedron is from being orthonormal.
:::

## Parametrized surfaces | #superficies

For $\x:U\to\R^3$ we take a grid of points of $U$, and at each one $\x$, $\x_u$, $\x_v$ and the normal $N=\x_u\wedge\x_v/|\x_u\wedge\x_v|$ are computed with jets. What you see is a polyhedron with many triangles, lit with the true normals. The distance between the polyhedron and the surface [[+p-malla|decreases like the square of the side of the grid]].

:::preciso The error of a triangle | #p-malla
Let $T\subset U$ be a triangle of diameter $h$ and let $L:T\to\R^3$ be the affine map that agrees with $\x$ at the three vertices. If the second derivatives $D^2\x_q(w,w)$ with $\norma w=1$ have norm at most $M$, then, for every $q\in T$,
$$\norma{\x(q)-L(q)}\leq\frac M2\,h^2.$$
--- porque
Let $q_1,q_2,q_3$ be the vertices and $q=\sum\lambda_iq_i$, with $\lambda_i\geq0$ and $\sum\lambda_i=1$. By Taylor’s formula,
$$\x(q_i)=\x(q)+d\x_q(q_i-q)+r_i,\qquad\norma{r_i}\leq\frac M2\,h^2.$$
Multiply by $\lambda_i$ and add. Since $\sum\lambda_i(q_i-q)=0$, we get $L(q)=\x(q)+\sum\lambda_ir_i$.
:::

:::figura ap-malla
A torus as a polyhedron. When $n$ is doubled, the maximum distance to the surface is divided by about 4. With well-proportioned triangles, the area converges too.
:::

[[+p-area-malla|That the area converges is not automatic]]. There are polyhedra inscribed in a cylinder whose vertices come as close together as you like and whose area grows without bound: this is [[2-8/fig-schwarz|Schwarz’s example]]. That is why areas on this site are not measured by adding triangles, but by integrating $\sqrt{EG-F^2}$ with Gauss quadrature.

:::preciso When the area converges | #p-area-malla
Let $\x$ be regular on a compact set $\bar D$, and consider grids of $\bar D$ whose triangles have diameter $\leq h$ and all their angles $\geq\theta_0>0$. The area of the polyhedron differs from that of $\x(\bar D)$ by $O(h)$.
--- porque
Let $q$ be a vertex of a triangle $T$ of diameter $\varrho$, and let $a$ and $b$ be the sides that start at it. The corresponding sides of the polyhedron are $d\x_q(a)+O(\varrho^2)$ and $d\x_q(b)+O(\varrho^2)$, and the area of its triangle is
$$\frac12\,\norma{d\x_q(a)\wedge d\x_q(b)}+O(\varrho^3).$$
The area of $\x(T)$ is the same, up to another $O(\varrho^3)$. Since the angles are $\geq\theta_0$, the area of $T$ is at least $c\,\varrho^2$, and the error is at most $C\,h$ times the area of $T$. Add them up.

Without the condition on the angles, the area of $T$ can be much smaller than $\varrho^2$, and then the error $O(\varrho^3)$ of the triangles is no longer small compared with their area.
:::

The **coordinate lines** are not polygonal lines stuck onto the surface. Each pixel knows its coordinates $(u,v)$ and darkens if it is close to a multiple of the step, so the lines have the same thickness at any distance.

The **outline** that bounds the surface is the set where the normal is perpendicular to the direction of sight. In other words, [[+p-contorno|it consists of the critical points of the projection from the eye]], restricted to the surface.

:::preciso The outline and the critical points | #p-contorno
Let $o\notin S$ be the position of the eye and let $\pi(q)=(q-o)/\norma{q-o}$, which takes each point to the direction in which it is seen. A point $p\in S$ is critical for the restriction of $\pi$ to $S$ if and only if
$$\ip{p-o}{N(p)}=0.$$
--- porque
The differential of $\pi$ at $p$ is
$$d\pi_p(w)=\frac1{\norma{p-o}}\,\bigl(w-\ip w{\pi(p)}\,\pi(p)\bigr),$$
which vanishes only on the multiples of $p-o$. On $T_pS$ it has rank less than $2$ if and only if $p-o\in T_pS$, that is, if $p-o$ is perpendicular to $N(p)$.

At the other points the projection is a local diffeomorphism. Where $\ip{p-o}{N(p)}$ changes sign, we go from seeing one side of the surface to seeing the other.
:::

## A map, seen everywhere at once | #diagrama

The [[2-4/fig-diferencial|complete diagram]] brings together six drawings: the two surfaces, their coordinate domains and the two tangent planes. All of them come from three formulas: those of the charts $\x$ and $\y$ and that of the expression in coordinates $\hat\varphi=\y^{-1}\circ\varphi\circ\x$. The rest is computed:

- The point $\varphi(p)$ is $\y(\hat\varphi(q))$. The coordinate curves of $S_1$ are carried to $S_2$ in the same way, point by point.
- The matrix $A$ of $d\varphi_p$, in the bases $\{\x_u,\x_v\}$ and $\{\y_{\bar u},\y_{\bar v}\}$, is [[2-4/p-jacobiana|the Jacobian matrix of $\hat\varphi$ at $q$]].
- The tangent planes are drawn with their true lengths, which are given by the first forms $G_1$ and $G_2$. The unit disk of $T_pS_1$ goes to an ellipse in $T_{\varphi(p)}S_2$.
- The **stretch factors** [[+p-estiramientos|are the semiaxes of that ellipse]]: the square roots of the eigenvalues of $G_1^{-1}A^{\mathsf T}G_2A$. If both equal $1$, [[+p-cuatro-casos|the differential preserves lengths at that point]]. If they are equal and nonzero, it preserves angles. If their product is $1$, it preserves areas. If one is $0$, there is no local diffeomorphism at $p$.

:::preciso The stretch factors and the eigenvalues | #p-estiramientos
Let $\sigma_1\geq\sigma_2\geq0$ be the semiaxes of the image of the unit disk of $T_pS_1$ under $d\varphi_p$. The eigenvalues of $G_1^{-1}A^{\mathsf T}G_2A$ are $\sigma_1^2$ and $\sigma_2^2$.
--- porque
By [[2-4/p-elipse|the ellipse of a linear map]], there is an orthonormal basis $e_1,e_2$ of $T_pS_1$ whose images are perpendicular and have lengths $\sigma_1$ and $\sigma_2$. Let $P$ be the matrix whose columns are the coordinates of $e_1$ and of $e_2$. Then
$$P^{\mathsf T}G_1P=I,\qquad P^{\mathsf T}(A^{\mathsf T}G_2A)P=\begin{pmatrix}\sigma_1^2&0\\0&\sigma_2^2\end{pmatrix}.$$
From the first equality we get $G_1^{-1}=PP^{\mathsf T}$, and therefore
$$P^{-1}\,(G_1^{-1}A^{\mathsf T}G_2A)\,P=P^{\mathsf T}(A^{\mathsf T}G_2A)P,$$
which is the diagonal matrix.
:::

:::preciso What the differential preserves | #p-cuatro-casos
1. $d\varphi_p$ preserves lengths if and only if $\sigma_1=\sigma_2=1$.
2. It preserves angles if and only if $\sigma_1=\sigma_2>0$.
3. It preserves areas if and only if $\sigma_1\sigma_2=1$.
4. It is an isomorphism if and only if $\sigma_2>0$. This is equivalent to $\varphi$ being a local diffeomorphism at $p$.
--- porque
In the basis $e_1,e_2$ of the previous statement, the image of $x\,e_1+y\,e_2$ has length $\sqrt{\sigma_1^2x^2+\sigma_2^2y^2}$, and this gives 1 and the first part of 4. The square with sides $e_1$ and $e_2$ goes to a rectangle of area $\sigma_1\sigma_2$, and all areas are multiplied by that number.

*The angles.* If $\sigma_1=\sigma_2=\sigma>0$, all inner products are multiplied by $\sigma^2$. Conversely, $e_1+e_2$ and $e_1-e_2$ are perpendicular, and the inner product of their images is $\sigma_1^2-\sigma_2^2$.

The equivalence in 4 is [[2-4/difeolocal]], and in the other direction, the chain rule.
:::

The diagram is made with charts, but the stretch factors do not depend on them. In the [laboratory](#laboratorio), tab “Map”, you can write the three formulas.

:::detente Why do they not depend on the charts? | #sin-cartas
When the chart on $S_1$ changes, the matrix $A$ becomes $AP$, with $P$ invertible. What does $G_1$ become? Check that the eigenvalues of $G_1^{-1}A^{\mathsf T}G_2A$ are the same.
--- respuesta
$G_1$ becomes $P^{\mathsf T}G_1P$. The product turns into
$$(P^{\mathsf T}G_1P)^{-1}(AP)^{\mathsf T}G_2(AP)=P^{-1}\bigl(G_1^{-1}A^{\mathsf T}G_2A\bigr)P,$$
which is similar to the previous one. A change of chart on $S_2$ takes $A$ to $QA$ and $G_2$ to $Q^{-\mathsf T}G_2Q^{-1}$, and the product does not change.
:::

## Level surfaces | #implicitas

For $F(x,y,z)=c$ there is no parametrization to start from. The cube is divided into cells and each cell into [[+p-seis-tetraedros|six tetrahedra that share a diagonal]]. In each tetrahedron the sign of $F-c$ at the four vertices shows where the surface passes, [[+p-sin-ambiguos|with no ambiguous cases]]. The vertices obtained by interpolation [[+p-newton-nivel|are then taken to the surface with three Newton steps in the direction of the gradient]]:
$$p\;\longmapsto\;p-\frac{F(p)-c}{|\nabla F(p)|^2}\,\nabla F(p).$$

:::preciso Six tetrahedra and six permutations | #p-seis-tetraedros
For each permutation $\sigma$ of $\{1,2,3\}$, let $T_\sigma$ be the set of the points of the cube $0\leq x_i\leq1$ with
$$x_{\sigma(1)}\geq x_{\sigma(2)}\geq x_{\sigma(3)}.$$
The six $T_\sigma$ are tetrahedra of volume $\frac16$. They cover the cube, they meet only in faces, edges, or vertices, and all of them contain the diagonal from $(0,0,0)$ to $(1,1,1)$. Two neighboring cubes divide their common face in the same way.
--- porque
The coordinates of a point can be put in order, and if they are distinct the order is unique. The vertices of $T_\sigma$ are $0$, $e_{\sigma(1)}$, $e_{\sigma(1)}+e_{\sigma(2)}$, and $(1,1,1)$. The group $S_3$ acts on the cube by permuting the coordinates, which are isometries, and it takes any of the six to any other. That is why they have the same volume.

The face $x_3=0$ is divided by the diagonal $x_1=x_2$, and so is the face $x_3=1$. The second one is the face $x_3=0$ of the cube above. The same happens in the other two directions.
:::

:::preciso A tetrahedron leaves no doubt | #p-sin-ambiguos
Let $L$ be the affine function that agrees with $F-c$ at the four vertices of a tetrahedron, and suppose that it does not vanish at any of them. The points of the tetrahedron with $L=0$ form the empty set if the four signs are equal, a triangle if one is different from the other three, and a quadrilateral if there are two of each sign.
--- porque
If the signs are not all equal, $L=0$ is a plane. It cuts an edge if and only if its endpoints have different signs, and this happens on three edges or on four. The section of a tetrahedron by a plane is the convex polygon that has those points as vertices.

On a square face of a cube the signs can alternate. Then there are two ways of joining the four intersections, and the signs do not say which is the right one.
:::

:::preciso A Newton step toward the level set | #p-newton-nivel
Let $p'$ be the point to which $p$ goes. If the second derivatives $D^2F(w,w)$ with $\norma w=1$ are at most $M$ in absolute value,
$$\norma{F(p')-c}\leq\frac{M}{2\,\norma{\nabla F(p)}^2}\,\bigl(F(p)-c\bigr)^2.$$
The vector $p'-p$ is the shortest of the $v$ with $F(p)+\ip{\nabla F(p)}v=c$.
--- porque
Let $v=p'-p$. By Taylor’s formula,
$$F(p')=F(p)+\ip{\nabla F(p)}v+r,\qquad\norma r\leq\frac M2\,\norma v^2.$$
The first two terms add up to $c$, and $\norma v=\norma{F(p)-c}/\norma{\nabla F(p)}$.

The solutions $v$ of the linear equation form a plane perpendicular to $\nabla F(p)$, and the point of that plane closest to the origin is a multiple of $\nabla F(p)$.
:::

The method assumes that $\nabla F\neq0$ near the surface, the same hypothesis that the [[2-2/valor-regular|regular value theorem]] requires. That is why the figures show the minimum of $|\nabla F|$ over the vertices: if it is almost zero, do not trust the drawing, and study that point by hand.

## The Gauss map at a point | #gauss

For the second form, the jet of order 2 of $\x$ at $q$ is enough. It gives $\x_u$, $\x_v$, the second derivatives, the normal $N$ and the coefficients $E,F,G,e,f,g$. The matrix of $-dN_p$ in the basis $\{\x_u,\x_v\}$ is not usually symmetric, even though the operator is self-adjoint, because that basis is not usually orthonormal. So the program changes to the orthonormal basis $u_1=\x_u/|\x_u|$, $u_2=N\wedge u_1$. [[+p-matriz-ortonormal|In it the second form has a symmetric matrix]]:
$$\begin{pmatrix}a&b\\b&c\end{pmatrix},\qquad a=\frac eE,\qquad b=\frac{Ef-Fe}{E\sqrt{EG-F^2}},\qquad c=\frac{E^2g-2EFf+F^2e}{E(EG-F^2)}.$$

:::preciso The matrix in the orthonormal basis | #p-matriz-ortonormal
Let $W=\sqrt{EG-F^2}$. Then
$$u_1=\frac1{\sqrt E}\,\x_u,\qquad u_2=\frac1{\sqrt E\,W}\,(E\,\x_v-F\,\x_u),$$
and the numbers $a$, $b$, and $c$ are $II_p(u_1)$, $\ip{-dN_p(u_1)}{u_2}$, and $II_p(u_2)$.
--- porque
$E\,\x_v-F\,\x_u$ is perpendicular to $\x_u$, the square of its length is $E\,(EG-F^2)$, and the basis $\x_u$, $\x_v$, $N$ is positive. So $u_2=N\wedge u_1$.

The bilinear form $B(w_1,w_2)=\ip{-dN_p(w_1)}{w_2}$ is $e$ on $(\x_u,\x_u)$, $f$ on $(\x_u,\x_v)$, and $g$ on $(\x_v,\x_v)$. Substitute and expand. For example, $B(u_1,u_2)$ is the product of $1/(E\,W)$ and $E\,f-F\,e$. The matrix is symmetric by [[3-2/autoadjunta]].
:::

The principal curvatures are its eigenvalues,
$$k_1,k_2=\frac{a+c}2\pm\sqrt{\Bigl(\frac{a-c}2\Bigr)^2+b^2},$$
and [[+p-angulo-doble|the angle $\theta$ from $u_1$ to $e_1$ satisfies]]
$$(a-c,\,2b)=(k_1-k_2)\,(\cos2\theta,\,\sin2\theta).$$

:::preciso The double angle | #p-angulo-doble
Suppose that $k_1>k_2$. The vector $\cos\theta\,u_1+\sin\theta\,u_2$ has the principal direction of $k_1$ if and only if that equation holds. The equation determines $2\theta$ up to multiples of $2\pi$, and so it determines $e_1$ up to sign.
--- porque
If $e_1=\cos\theta\,u_1+\sin\theta\,u_2$ and $e_2=N\wedge e_1$, Euler’s formula gives
$$a=k_1\cos^2\theta+k_2\sin^2\theta,\qquad c=k_1\sin^2\theta+k_2\cos^2\theta,\qquad b=(k_1-k_2)\cos\theta\sin\theta.$$
Subtract the first two and use the double angle formulas. Conversely, $a-c$ and $b$, together with $a+c=k_1+k_2$, determine the matrix.

The vector $(a-c,\,2b)$ turns twice as much as the principal direction. If it makes one turn while $p$ goes around an umbilical point, the direction makes half a turn: its [[3-2/p-indice|index]] is $\frac12$.
:::

Everything else is computed from $k_1,k_2,e_1,e_2$: $II_p$, the normal curvature, $dN_p$, the conjugate directions and the asymptotic ones. At an umbilical point both sides of the last equation are zero and $\theta$ is not determined. The program then takes $\theta=0$, and that choice says nothing about the surface.

:::detente Why not use $H^2-K$? | #cancelacion
Inside the root there is a familiar expression: $\frac14(a-c)^2+b^2=H^2-K$. And yet, if the program computed $\sqrt{H^2-K}$ near an umbilical point, it would lose half of the digits. Why?
--- respuesta
Near an umbilical point $H^2$ and $K$ almost coincide. If the curvatures are of the order of $1$, each of them carries a rounding error of the order of $10^{-16}$, and the subtraction keeps it. When the root is taken, [[+p-raiz-error|an error of $10^{-16}$ can turn into one of $10^{-8}$]], and sometimes the subtraction even comes out negative. The other expression subtracts the data, $a$ and $c$, and then adds squares. The error of the root is still of the order of $10^{-16}$.

:::preciso The error of a square root | #p-raiz-error
If $x\geq0$ and $x+\delta\geq0$,
$$\norma{\sqrt{x+\delta}-\sqrt x}\leq\sqrt{\norma\delta},$$
with equality if $x=0$. If $x$ is much larger than $\norma\delta$, the difference is about $\delta/(2\sqrt x)$.
--- porque
If $\delta\geq0$, $(\sqrt x+\sqrt\delta)^2\geq x+\delta$. If $\delta<0$, exchange the two numbers. The last sentence comes from
$$\sqrt{x+\delta}-\sqrt x=\frac\delta{\sqrt{x+\delta}+\sqrt x}.$$
At an umbilical point, $x=H^2-K=0$ is the worst case.
:::
:::

## Lines of curvature and asymptotic curves | #direcciones

These curves are not trajectories of a vector field. At each point there is a line of $T_pS$, and sometimes there is no continuous way to give it a sense on the whole surface, as in [[3-4/sin-sentido]]. The program moves forward by arc length with [[+p-orden-cuatro|the Runge–Kutta method of order 4]], applied to the coordinates $(u,v)$. At each evaluation it takes a unit vector $w$ on the line and finds its coordinates with the first form:
$$w=\xi\,\x_u+\eta\,\x_v,\qquad \begin{pmatrix}E&F\\F&G\end{pmatrix}\begin{pmatrix}\xi\\\eta\end{pmatrix}=\begin{pmatrix}\ip{w}{\x_u}\\\ip{w}{\x_v}\end{pmatrix}.$$

:::preciso What order four means | #p-orden-cuatro
Let $y'=f(y)$ with $f$ differentiable, let $\varphi_h$ be its flow and $\Psi_h$ one step of the method. Near the trajectory,
$$\norma{\Psi_h(y)-\varphi_h(y)}\leq C\,h^5.$$
That is why, after a fixed time $L$ with steps of length $h$, the error is at most $C'h^4$. With half the step, that bound is divided by $16$.
--- porque
The first inequality says that the Taylor expansions of $\Psi_h(y)$ and $\varphi_h(y)$ agree up to the term in $h^4$. If $f(y)=Ay$ this is seen at once, because $\Psi_h$ is [[p-se-tuercen|the exponential series cut at $h^4$]]. The general case is a long computation, and it is not done here.

*The final error.* Let $E_j$ be the error after $j$ steps and let $\Lambda$ be a Lipschitz constant for $f$. The flow satisfies $\norma{\varphi_h(a)-\varphi_h(b)}\leq e^{\Lambda h}\norma{a-b}$, and then
$$E_{j+1}\leq e^{\Lambda h}E_j+C\,h^5.$$
After $L/h$ steps, the error is at most $e^{\Lambda L}\,L\,C\,h^4$.
:::

Two senses are left, $w$ and $-w$, and the program chooses the one that makes an angle smaller than $\pi/2$ with the previous one. With short steps, [[+p-prolongar-sentido|this amounts to extending the initial sense by continuity]].

:::preciso Lifting the path | #p-prolongar-sentido
Let $\gamma:[0,L]\to S$ be a path and let $\ell(s)\subset T_{\gamma(s)}S$ be a line that depends continuously on $s$. There are exactly two continuous unit fields with $w(s)\in\ell(s)$, and they are opposite. There is a $\delta>0$ such that, if $\norma{s'-s}<\delta$, the angle between $w(s)$ and $w(s')$ is less than $\frac\pi2$.
--- porque
The pairs $(s,w)$ with $w\in\ell(s)$ of length one form a two-sheeted covering of the interval $[0,L]$. Every covering of an interval is trivial: here, two copies of the interval, and each one gives a field. The last sentence is the uniform continuity of $w$ on a compact set. The angle between $w(s)$ and $-w(s')$ is then greater than $\frac\pi2$, and the program does not get confused.

If $\gamma$ is a loop, the field can come back as $-w$. This is what happens around an umbilical point of index $\frac12$.
:::

To measure the error we need a case with a known solution. The ellipsoid with semiaxes $a>b>c$ provides one. Through each of its points outside the coordinate planes [[+p-tres-cuadricas|pass three quadrics of the confocal family]]
$$\frac{x^2}{a^2-\lambda}+\frac{y^2}{b^2-\lambda}+\frac{z^2}{c^2-\lambda}=1.$$

:::preciso Three real roots | #p-tres-cuadricas
Let $a>b>c>0$ and let $(x,y,z)$ have its three coordinates different from zero. The equation in $\lambda$ has exactly three solutions, and
$$\lambda_1<c^2<\lambda_2<b^2<\lambda_3<a^2.$$
They correspond to an ellipsoid, a hyperboloid of one sheet, and one of two sheets.
--- porque
Let $f(\lambda)$ be the left-hand side. Its derivative is a sum of three positive terms, so $f$ increases on each interval where it is defined. On $(-\infty,c^2)$ it goes from $0$ to $+\infty$. On $(c^2,b^2)$ and on $(b^2,a^2)$ it goes from $-\infty$ to $+\infty$. On each of them it takes the value $1$ just once. If $\lambda>a^2$, it is negative.

The number of negative denominators is $0$, $1$, and $2$ in the three cases. On the ellipsoid we started from, $\lambda_1=0$, and inside each octant $(\lambda_2,\lambda_3)$ are coordinates.
:::

One is the ellipsoid itself, with $\lambda=0$. The other two are hyperboloids. The three meet at right angles, and Dupin’s theorem (§3-2, Exercise 20) says that they then meet in lines of curvature. Therefore, along each line of curvature of the ellipsoid the value of $\lambda$ of one of the two hyperboloids is constant.

:::figura ap-lineas
The blue curve starts at $p$ and follows, step by step, a principal direction of the ellipsoid with semiaxes 1.6, 1.2 and 0.8. In ochre, the confocal hyperboloid through $p$: the exact line of curvature is its intersection with the ellipsoid. On the right, how much $\lambda$ comes to change along the drawn curve, according to the step $h$. When $h$ is halved, the error is divided by about 16, and sometimes by more. Drag $p$.
:::

:::detente Why do they meet at right angles? | #confocales
Let $\lambda\neq\mu$ be the values of two of those quadrics that pass through $(x,y,z)$. What is left when their equations are subtracted?
--- respuesta
After dividing by $\lambda-\mu$, what is left is
$$\frac{x^2}{(a^2-\lambda)(a^2-\mu)}+\frac{y^2}{(b^2-\lambda)(b^2-\mu)}+\frac{z^2}{(c^2-\lambda)(c^2-\mu)}=0.$$
The left-hand side is one fourth of the inner product of the two gradients at that point, so the normals are perpendicular.
:::

## Flows and brackets | #flujos

The flow $\varphi_t(p)$ of a field is computed with the same method, and here the sense causes no trouble. If the field is tangent to a surface in $\R^3$, [[+p-se-queda|the exact trajectory stays on it]], but [[p-se-tuercen|the numerical one moves away a little at each step]]. The program brings it back to the surface before taking the next one.

:::preciso A tangent field does not lead off the surface | #p-se-queda
Let $X$ be a differentiable field on an open subset $V$ of $\R^3$ and let $S\subset V$ be a regular surface, closed in $V$, with $X(q)\in T_qS$ for every $q\in S$. The trajectory of $X$ that starts at a point of $S$ is in $S$ on its whole interval.
--- porque
Let $\alpha:I\to V$ be the trajectory. The set of the $t\in I$ with $\alpha(t)\in S$ is closed, because $S$ is closed in $V$. It is also open. If $\alpha(t_0)\in S$, the restriction of $X$ to $S$ has a trajectory in $S$ that passes through $\alpha(t_0)$ at the time $t_0$. It is also a trajectory of $X$ in $V$, and by uniqueness it agrees with $\alpha$ near $t_0$. Since $I$ is connected, the set is all of $I$.
:::

A badly computed flow gives itself away in two ways: it stops satisfying $\varphi_{s+t}=\varphi_s\circ\varphi_t$, or it changes the value of a first integral. The figures of §3-4 are tested with these two computations.

The bracket, on the other hand, is not measured by following trajectories. It is computed with the exact derivatives of the components, $[X,Y]=DY\,X-DX\,Y$. It is then compared with the gap of the quadrilateral in [[3-4/cuadrilatero]], divided by $st$.

## Lines, strips and soap films | #regladas

A ruled surface is given by two curves: $\alpha(t)$ and the direction $w(t)$ of the ruling, which the program makes a unit vector. The first derivatives of the two give the central point $\beta$, the distribution parameter $\lambda$ and the curvature at distance $r$ from the central point:
$$\beta=\alpha-\frac{\ip{\alpha'}{w'}}{\norma{w'}^2}\,w,\qquad \lambda=\frac{(\alpha',w,w')}{\norma{w'}^2},\qquad K=-\frac{\lambda^2}{(\lambda^2+r^2)^2}.$$

To spread on the plane the strip in the [[3-5/fig-envolvente|figure of the envelope]], the program draws the plane curve that has at each instant the same speed and the same geodesic curvature $k_g$, and it places each ruling at the same angle to the tangent. If $\alpha$ is parametrized by arc length, $k_g=\ip{\alpha''}{N\wedge\alpha'}$: [[+p-kg|it is the tangential part of the acceleration, with its sign]]. That this number does not change when the surface is bent [[4-4/p-tres-curvaturas|is a result of Chapter 4]].

:::preciso The geodesic curvature, with any parameter | #p-kg
Let $\alpha$ be a curve on $S$ parametrized by arc length, and let $N$ be the normal along it. Then
$$\alpha''=k_g\,(N\wedge\alpha')+k_n\,N,\qquad k_g=\ip{\alpha''}{N\wedge\alpha'}.$$
If $t$ is another parameter that increases with arc length, $k_g=\ip{\ddot\alpha}{N\wedge\dot\alpha}/\norma{\dot\alpha}^3$.
--- porque
$\alpha'$, $N\wedge\alpha'$ and $N$ form an orthonormal basis, and $\ip{\alpha''}{\alpha'}=0$ because $\norma{\alpha'}=1$. The component along $N$ is the normal curvature.

With the parameter $t$ we have $\dot\alpha=\dot s\,\alpha'$ and $\ddot\alpha=\dot s^2\,\alpha''+\ddot s\,\alpha'$. The last term is perpendicular to $N\wedge\dot\alpha$, and this leaves $\ip{\ddot\alpha}{N\wedge\dot\alpha}=\dot s^3\,k_g$. This is the formula that the program uses. Exercise 10 of §4-4 gives another way to see $k_g$, without leaving a plane.
:::

The catenoids of the [[3-5/fig-jabon|soap film]] come from an equation. If the rings have radius $1$ and are at distance $d$, then with $x=d/(2c)$ the condition $c\cosh\frac{d}{2c}=1$ becomes $d=2x/\cosh x$. The right-hand side increases until $x\tanh x=1$ and decreases afterwards. So there are [[+p-catenoides-aros|two catenoids, one or none]], and each is sought on its own side of the maximum.

:::preciso How many catenoids join two rings | #p-catenoides-aros
Let $x_0$ be the only positive solution of $x\tanh x=1$ and let $d_0=2x_0/\cosh x_0$. To four decimals, $x_0=1.1997$ and $d_0=1.3255$. The number of catenoids that contain two rings of radius $1$ with the same axis as they have, at distance $d$, is $2$ if $d<d_0$, $1$ if $d=d_0$, and $0$ if $d>d_0$.
--- porque
A catenoid with that axis has radius $c\cosh\frac{z-z_0}c$ at height $z$. At $z=\frac d2$ and at $z=-\frac d2$ the radius is the same, and so $z_0=0$. We are left with $c\cosh\frac d{2c}=1$, that is, $d=\rho(x)$ with
$$\rho(x)=\frac{2x}{\cosh x},\qquad\rho'(x)=\frac{2\,(1-x\tanh x)}{\cosh x}.$$
The function $x\tanh x$ increases from $0$ to $\infty$. So $\rho$ increases from $0$ to $d_0$ on $(0,x_0]$, and afterwards it decreases toward $0$.
:::

In the [[3-5/fig-variacion|figure of the first variation]], the graph and its tangent line are computed separately: the area $A(t)$, by integrating $\sqrt{EG-F^2}$ on each surface of the family; the slope of the line, with the formula $-2\iint hH\,dA$. That the line comes out tangent does not prove the formula, but it puts it to the test.

## Measuring curves with random lines | #crofton

In [[1-7/crofton]] the length is estimated by counting intersections. The lines that meet the disk of radius $R$ are chosen with $\theta$ uniform on $[0,\pi)$ and $p$ uniform on $[-R,R]$, which is [[1-7/medida|the measure invariant under rigid motions]]. If $\bar n$ is the average number of intersections of $N$ lines, the estimator is $\hat l=\pi R\,\bar n$. Its [[1-7/p-azar|typical error]] is $\pi R\,\sigma/\sqrt N$, where $\sigma$ is the standard deviation of the number of intersections. Gaining one decimal digit takes a hundred times more lines: it is an experiment, not a practical way to measure.

## Loops, coverings, and degrees | #topologia

The figures of the deeper questions have to draw objects that do not fit in $\R^3$, and decide whether a loop can be contracted or how many preimages a point has. In each one, topology is translated into something that can be computed.

**A loop of rotations** ([[1-5/f-vuelta|§1-5]]). The rotation through the angle $\theta\le\pi$ about the unit vector $e$ is drawn as the point $\theta e$ of the ball of radius $\pi$. [[1-5/p-bola|Two opposite points of the surface are the same rotation]], and that is why the loop jumps from one to the other. To compute, each rotation is stored as a unit quaternion $q$, which [[1-4/p-giro|acts on $\R^3$]] by $x\mapsto qx\bar q$. [[1-4/p-nucleo|The quaternions $q$ and $-q$ give the same rotation.]] The program goes along the loop and at each step chooses, of the two, [[+p-cerca|the one closer to the previous one]]. [[1-4/p-recubridor|If at the end it comes back to $1$, the loop can be contracted]]. If it ends at $-1$, it cannot.

:::preciso The closest quaternion | #p-cerca
Let $q$ and $q'$ be unit quaternions. $q'$ is closer to $q$ than $-q'$ is if and only if $\ip q{q'}>0$. The product $\ip q{q'}$ is zero if and only if the rotation that takes one of the two trihedra to the other is a half-turn. If, between two consecutive points of the sample, the trihedron stays at less than $180^\circ$ from the first one, the program’s choice gives the end of the continuous lift.
--- porque
$\norma{q'-q}^2=2-2\,\ip q{q'}$ and $\norma{q'+q}^2=2+2\,\ip q{q'}$. The product $\ip q{q'}$ is the real part of $q'\bar q$, which is $\pm\cos\frac\theta2$, with $\theta\in[0,\pi]$ the angle of the rotation $q'\bar q$.

*The lift.* Let $q(t)$ be the continuous lift between the two points, with $q(0)=q$. The function $\ip q{q(t)}$ starts at $1$ and does not vanish. It is still positive at the end, and the lift ends at the closest one.
:::

To contract it [[+p-contraer|we use the fact that $S^3$ is a group]]. Let $a$ be a point of $S^3$ such that the loop does not pass through $-a$. Each $q$ approaches $a$ along the segment that joins them, projected onto the sphere, and multiplying by an inverse takes the beginning of the loop back to $1$:
$$h_c(q)=\frac{(1-c)\,q+c\,a}{\norma{(1-c)\,q+c\,a}},\qquad q\longmapsto h_c(1)^{-1}\,h_c(q).$$

:::preciso The contraction | #p-contraer
Let $q:[0,1]\to S^3$ be a differentiable loop at $1$. There is an $a\in S^3$ with $q(u)\neq-a$ for every $u$. With it,
$$H(c,u)=h_c(1)^{-1}\,h_c(q(u))$$
is a homotopy of loops at $1$ that starts at $q$ and ends at the constant loop.
--- porque
*The point $a$.* If the loop has length $\ell$, it is contained in $n$ balls of radius $\ell/n$, whose total volume is at most $C\,n\,(\ell/n)^3$, which tends to $0$. It cannot fill $S^3$.

*The homotopy.* $(1-c)\,q+c\,a$ vanishes only if $q=-a$ and $c=\frac12$. That is why $h_c(q(u))$ is defined and continuous. At the ends of the loop $q=1$, and $H=h_c(1)^{-1}h_c(1)=1$. Moreover, $h_0(q)=q$, and $h_1(q)=a$ for every $q$.

Without the factor $h_c(1)^{-1}$, the base point of the loop would move from $1$ to $a$. That factor exists because $S^3$ is a group.
:::

:::detente What can go wrong when counting crossings? | #cruces
The program knows the loop only at a few hundred points. If between two of them the loop crosses the surface of the ball twice, those crossings are not seen. Can it be wrong when it decides whether the loop can be contracted?
--- respuesta
Not for that reason. What decides is the parity, and two consecutive crossings do not change it. Besides, the program does not rely on the crossings: it compares the last quaternion with $1$ and with $-1$, which are very far from each other, and no rounding error leads from one to the other. It could only fail if, between two consecutive points of the sample, the trihedron turned through $180^\circ$ or more.
:::

**The lines of the plane** ([[1-7/f-rectas|§1-7]]). The pairs $(p,\theta)$ and $(-p,\theta+\pi)$ are the same line with its two directions. The band in the figure is
$$\x(\theta,p)=\begin{pmatrix}(1+\lambda p\cos\theta)\cos2\theta\\(1+\lambda p\cos\theta)\sin2\theta\\\lambda p\sin\theta\end{pmatrix},$$
with $\lambda=0.22$, and it satisfies $\x(\theta+\pi,-p)=\x(\theta,p)$ and $N(\theta+\pi,-p)=-N(\theta,p)$. So [[+p-banda-rectas|each line is a point, and each direction, one of the two normals]].

:::preciso The band of lines, in space | #p-banda-rectas
On the domain $\lambda\norma p<1$, $\x$ is regular, and $\x(\theta,p)=\x(\theta',p')$ if and only if the two pairs give the same line. The surface is, therefore, diffeomorphic to the space of the lines at distance less than $1/\lambda$ from the origin. Its two unit normals at a point correspond to the two directions of the line.
--- porque
The distance from $\x(\theta,p)$ to the $z$ axis is $1+\lambda p\cos\theta>0$, and its angle, $2\theta$. This determines $p\cos\theta$, and $\theta$ up to multiples of $\pi$. The third coordinate determines $p\sin\theta$. If $\theta$ is replaced by $\theta+\pi$, $p$ is replaced by $-p$.

$\x_p$ is not zero and is perpendicular to $w=(-\sin2\theta,\cos2\theta,0)$, and $\ip{\x_\theta}w=2\,(1+\lambda p\cos\theta)>0$. They are linearly independent. Differentiating $\x(\theta+\pi,-p)=\x(\theta,p)$ we see that $\x_\theta$ comes back the same and $\x_p$, with the opposite sign: that is why $N$ changes sign.
:::

**The maps of the torus** ([[2-3/f-matrices|§2-3]]). The preimages of $q$ under $\varphi_A$ are the classes of the points $A^{-1}(q+m)$, with $m\in\Z^2$. Two values of $m$ give the same one [[+p-preimagenes-toro|if they differ by a vector of $A\Z^2$]], and this is decided with integers, without rounding. When the map is made wavy, $A$ is composed with a diffeomorphism of the torus that can be deformed into the identity, and the preimages are corrected with Newton’s method.

:::preciso The preimages, counted with integers | #p-preimagenes-toro
If $\det A\neq0$, the preimages of the class of $q$ are the classes of $A^{-1}(q+m)$, with $m\in\Z^2$. There are as many as elements in $\Z^2/A\Z^2$, namely $\norma{\det A}$.
--- porque
The class of $x$ goes to that of $q$ if and only if $Ax=q+m$ with $m\in\Z^2$. The points $A^{-1}(q+m)$ and $A^{-1}(q+m')$ are in the same class if and only if $A^{-1}(m-m')\in\Z^2$, that is, if $m-m'\in A\Z^2$. The number is in [[2-3/p-indice|how many elements the kernel has]].
:::

**The orientations** ([[2-6/f-doble|§2-6]]). The pair $(p,N)$ is drawn as the point $p+\varepsilon N$. If the normal comes back with its sign changed after one turn, [[2-6/p-lazos|it takes two turns]] for the surface of those points to close up: that is why a single sheet appears, twice as long.

**The degree of the Gauss map** ([[3-3/f-grado|§3-3]]). The surface is a level set $F=0$ deformed by $\Phi_h(q)=q+h\,W(q)\,e$, where $W$ is a function and $e$ is a fixed vector. The points with $N=\pm\nu$ [[+p-multiplicadores|are the critical points of the height $\ip{\Phi_h(q)}\nu$ on that level set]], that is, the solutions of
$$\nabla\ip{\Phi_h}\nu=\lambda\,\nabla F,\qquad F=0.$$

:::preciso Normals and multipliers | #p-multiplicadores
Let $S$ be the level set $F=0$, with $\nabla F\neq0$ at all its points, and let $\Phi$ be a diffeomorphism from a neighborhood of $S$ onto an open subset of $\R^3$. For $q\in S$ the following are equivalent:

1. $\nu$ is perpendicular to the tangent plane of $\Phi(S)$ at $\Phi(q)$;
2. $q$ is a critical point of the restriction of $f=\ip\Phi\nu$ to $S$;
3. $\nabla f(q)=\lambda\,\nabla F(q)$ for some $\lambda\in\R$.
--- porque
The tangent plane of $\Phi(S)$ at $\Phi(q)$ is $d\Phi_q(T_qS)$, and $df_q(w)=\ip{d\Phi_q(w)}\nu$. That is why 1 and 2 say the same. Moreover, $df_q(w)=\ip{\nabla f(q)}w$, which is zero for every $w\in T_qS$ if and only if $\nabla f(q)$ is perpendicular to $T_qS$, that is, a multiple of $\nabla F(q)$.
:::

This is a system of four equations in $(q,\lambda)$. It is solved with Newton’s method, starting from each triangle of the mesh whose spherical image passes near $\nu$. [[3-3/p-altura-hessiana|The sign of $K$ is that of the determinant of the Hessian of the height]], which is computed with exact derivatives. The difficulty lies near the curve $K=0$, where two solutions almost coincide. The theorem itself serves as a test: in more than eleven thousand random cases, many of them next to that curve, the sum was always $1$, $0$, and $-1$ for genus $0$, $1$, and $2$.

## The surface on the cover | #portada

The cover shows a family of surfaces that [[+p-portada|begins with a helicoid and ends with a catenoid]]:
$$\x_\theta=\cos\theta\;X+\sin\theta\;Y,$$
$$\begin{aligned}X&=(\sinh v\sin u,\,-\sinh v\cos u,\,u),\\ Y&=(\cosh v\cos u,\,\cosh v\sin u,\,v).\end{aligned}$$

:::preciso The ends of the family and the others | #p-portada
1. If $\theta=0$, the surface is $r\,(\sin u,-\cos u,0)+(0,0,u)$ with $r=\sinh v$: a helicoid.
2. If $\theta=\frac\pi2$, it is obtained by rotating the curve $x=\cosh z$ about the $z$ axis: a catenoid.
3. $\x_\theta$ is the surface with parameter $t=\theta-\frac\pi2$ in the [[3-5/p-familia|associated family]] of that catenoid.
--- porque
1 and 2 can be read in the formulas for $X$ and $Y$. For 3, let $\phi^X=X_u-i\,X_v$ and $\phi^Y=Y_u-i\,Y_v$. Since $X_u=Y_v$ and $X_v=-Y_u$, $\phi^X=i\,\phi^Y$. Then
$$\cos\theta\,\phi^X+\sin\theta\,\phi^Y=(\sin\theta+i\cos\theta)\,\phi^Y=e^{-i(\theta-\pi/2)}\,\phi^Y.$$
:::

:::figura deformacion
While $\theta$ changes, the coefficients $E$, $F$, $G$ stay still.
:::

:::proposicion The deformation is isometric | #isometrica
For every $\theta$ we have $E=G=\cosh^2v$ and $F=0$. Moreover the normal $N(u,v)$ does not depend on $\theta$, and all the surfaces of the family have zero mean curvature.
:::

:::demostracion | #dem-isometrica
--- prueba
It is enough to differentiate to see that $X_u=Y_v$ and $X_v=-Y_u$. These are the Cauchy–Riemann equations, component by component.
+++
With them, $(\x_\theta)_u=\cos\theta\,X_u-\sin\theta\,X_v$ and $(\x_\theta)_v=\sin\theta\,X_u+\cos\theta\,X_v$: the pair $(\x_u,\x_v)$ rotates through an angle $\theta$ within one fixed plane. Since $|X_u|=|X_v|=\cosh v$ and $\ip{X_u}{X_v}=0$, the rotated pair is still orthogonal and of the same length. This gives $E=G=\cosh^2v$ and $F=0$.
+++
The plane they span does not change, and neither does the orientation, so $\x_u\wedge\x_v=X_u\wedge X_v$ and the normal is the same.
+++
Finally, $X_{uu}+X_{vv}=0$, and the same holds for $Y$. In a parametrization with $E=G$ and $F=0$ we have $2H=\ip{N}{\x_{uu}+\x_{vv}}/E$, which is zero.
:::

[[2-5/p-mismos-coeficientes|Every length, every angle, and every area measured on the surface is preserved]] throughout the film, even though its shape in space changes completely. That is what intrinsic geometry studies. Do Carmo proposes it in Exercise 14 of Section 3-5 and takes it up again in 4-2 (pp. 221–222).

## What is checked in each figure | #propiedades

Each figure carries a list of the properties that its text talks about. Some from Chapter 3: $N'$ is parallel to $\alpha'$ along the lines of curvature; the ruling of the envelope is conjugate to the tangent; $E$, $F$, $G$ and $K$ do not change on the way from the catenoid to the helicoid. Before each version, a program moves the controls at random, several dozen times per figure, and measures how far what you see on the screen is from having those properties.

This brings out mistakes that a good formula does not prevent: an arrow pointing the wrong way, a curve that leaves the surface, a tangent plane that does not touch where it should. It is a test of the drawing, not of the theorem. The theorem is up to you.

## How a proof is checked | #revision

When you ask for a check, Claude receives the number of the exercise and its topic, a correction guide written for this site, the statement as you wrote it, your text, the images of your sheets and your photos, your notes on where you got stuck, and the time you have spent. It does not receive the statement from the book.

It has three basic instructions:

- To redo each step before accepting or rejecting it, and to accept any correct argument even if it is not the expected one.
- Never to write the missing step. It points to the place, says what kind of problem it is and asks a question.
- If it cannot read something, to say so instead of guessing.

Even so, it can be wrong. It may misread a subscript, let a gap go by, or point out an error that does not exist. Always look at “What Claude read on your sheets”, and if you think you are right, defend the step: that is what the conversation is for. A favorable check is an informed opinion, not a formal verification.

## How a computation is checked | #respuestas

The answers to the step-by-step exercises do not go through Claude. Your formula and the correct one are evaluated at 16 random points of the domain, inside the page, and compared with a tolerance of $10^{-7}$. That is why it does not matter how you write the result: $1-\sin^2u$ and $\cos^2u$ are the same answer.

:::detente Are 16 points enough? | #azar
Two different analytic functions may agree at some point. Why is it almost impossible for them to agree at all 16?
--- respuesta
If $f$ is analytic on a connected open set and is not the zero function, [[+p-ceros-analitica|its zero set has measure zero]]. The difference of two different formulas is one of these functions, so a single point chosen at random exposes it with probability $1$. What limits the test is rounding: two formulas that differ by less than $10^{-7}$ on the whole domain would pass for equal.

:::preciso The zeros of an analytic function | #p-ceros-analitica
Let $U\subset\R^n$ be open and connected, and let $f:U\to\R$ be analytic and not identically zero. The set of the points with $f=0$ has measure zero.
--- porque
By induction on $n$. *If $n=1$*, the zeros are isolated, and they form a countable set.

*If $n>1$*, it is enough to see it on a box $B=B'\times J$ contained in $U$. On it $f$ is not identically zero, because then it would be so on all of $U$, which is connected. Fix $t_0\in J$ and write, for $x'\in B'$ and $t$ near $t_0$,
$$f(x',t)=\sum_{k\geq0}a_k(x')\,(t-t_0)^k.$$
Some coefficient $a_k$, which is analytic, is not identically zero. By the induction hypothesis, except for a set of $x'$ of measure zero, the function $t\mapsto f(x',t)$ is not identically zero on $J$, and its zeros are countable in number. By Fubini’s theorem, the zeros of $f$ in $B$ have measure zero.
:::
:::

In the practice exercises the data change every time. The solutions are obtained by differentiating the formula with the rules of calculus and simplifying afterwards, without approximating.

## What these figures cannot do | #limites

- **Prove.** A curvature that reads 0.000 on the screen may be $10^{-7}$. Figures are good for suspecting and for finding counterexamples.
- **See what happens between two points of the grid.** An oscillation finer than the grid cannot be seen.
- **Decide regularity.** That a pole of the sphere looks smooth says nothing about the chart used to draw it: [[+p-polo|in that chart $\x_u\wedge\x_v=0$]].
- **Escape from space.** Everything is drawn inside $\R^3$. [[2-7/p-klein|A Klein bottle appears crossing itself]] because of the drawing, not because of the surface.

:::preciso A smooth pole and a chart that fails | #p-polo
Let $\x(u,v)=(\sin u\cos v,\ \sin u\sin v,\ \cos u)$. Then $\x_u\wedge\x_v=\sin u\;\x(u,v)$, which is zero at the pole $u=0$. The sphere, however, is a regular surface at that point too.
--- porque
$\x_u=(\cos u\cos v,\ \cos u\sin v,\ -\sin u)$ and $\x_v=\sin u\,(-\sin v,\ \cos v,\ 0)$. The second vanishes if $u=0$. Near the pole, the sphere is the graph of $z=\sqrt{1-x^2-y^2}$, which is differentiable.

That a parametrization fails says nothing bad about the surface. Nor is it enough for the drawing to look smooth: the vertex of a very open cone looks smooth too.
:::

## Live tests | #pruebas

These computations are being done right now on your device, with the same engine that moves the figures. On the right is the value given by the theory.

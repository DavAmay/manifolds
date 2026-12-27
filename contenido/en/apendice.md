---
objetivo: Know what each figure computes, with what error, and what it cannot prove.
---
No figure on this site is a stored drawing. Each one starts from a map written with its formula, the same one that appears below it, and everything else is computed from it on your device: points, derivatives, trihedra, curvatures, lengths. This appendix explains how, with what error, and where the trust that the numbers deserve comes to an end.

## Derivatives: jets | #jets

A formula such as $(a\cos t,\ a\sin t,\ bt)$ is stored as a tree of operations. Differentiating it uses neither finite differences nor symbolic manipulation: what changes is the algebra.

:::definicion Jet | #jet
Let $I_p\subset C^\infty(\R^d)$ be the ideal of the functions that vanish at $p$. The **jet** of order $k$ of $f$ at $p$ is the class
$$j^k_pf\in C^\infty(\R^d)/I_p^{\,k+1}\;\cong\;\R[h_1,\dots,h_d]\,/\,(h_1,\dots,h_d)^{k+1}.$$
The isomorphism sends $f$ to its Taylor polynomial of degree $k$ at $p$.
:::

The quotient is an algebra of dimension $\binom{d+k}{k}$, and $f\mapsto j^k_pf$ respects sums and products. The jet of a product is, therefore, the product of the jets, truncated. Something similar happens with an elementary function $g$: if $j^k_pf=c+n$, with $c=f(p)$ and $n$ without constant term, then $n^{k+1}=0$ and the series cuts itself off:
$$j^k_p(g\circ f)=\sum_{j=0}^{k}\frac{g^{(j)}(c)}{j!}\,n^j .$$

The program walks the tree only once, with these polynomials in place of numbers. The derivatives come out exact, except for the rounding of 16-digit arithmetic. Curves carry jets of order 4 in one variable, surfaces of order 2 in two variables, and equations $F(x,y,z)=c$ of order 1 in three.

:::figura ap-jets
Error in differentiating $f(x)=e^{\sin x}$ at $x=0.7$. With central differences one has to choose a step $h$. If it is large, the Taylor error dominates; if it is small, the rounding error does. The blue line is the error of the jet, which does not depend on any step.
:::

:::puente The cotangent space | #cotangente
With $k=1$ this quotient is already geometry. The space $I_p/I_p^{\,2}$ has dimension $d$ and the class of $f-f(p)$ is the differential $df_p$. The construction uses only the algebra of functions, without coordinates, so it works just as well on a manifold: it is one of the definitions of $T_p^*M$.
:::

## Curves: trihedron, curvature and torsion | #frenet

The jet of order 4 gives $\alpha',\alpha'',\alpha''',\alpha''''$, and then the formulas of [[1-5/formulas]] are applied, in the version that holds for any regular parameter:
$$k=\frac{|\alpha'\wedge\alpha''|}{|\alpha'|^3},\qquad \tau=-\frac{\ip{\alpha'\wedge\alpha''}{\alpha'''}}{|\alpha'\wedge\alpha''|^2}.$$

The minus sign is do Carmo’s convention, $b'=\tau n$. Many authors, Lee among them, define $\tau$ with the opposite sign.

| | do Carmo | Lee |
| Definition | $b'=\tau n$ | $B'=-\tau N$ |
| Helix $(a\cos t,a\sin t,bt)$ | $\tau=-b/(a^2+b^2)$ | $\tau=b/(a^2+b^2)$ |
| $n'$ | $-kt-\tau b$ | $-\kappa T+\tau B$ |

Where $\alpha'=0$ there is no tangent, and where $k=0$ there is no normal and no binormal. At those points the figures stop drawing the vector and show a dash instead of making up a number.

## Arc length | #arco

The integral $s(t)=\int_{t_0}^t|\alpha'|$ is computed with Gauss–Legendre quadrature: 256 subintervals with 5 nodes each, exact on each subinterval for polynomials of degree 9. Where the speed is differentiable, the error stays at the level of rounding. At a singular point the speed behaves like $|t|$ and convergence is slower.

To traverse a curve by arc length one needs the inverse $t(s)$. It exists and is differentiable because $s'=|\alpha'|>0$. It is looked up in a table and refined with Newton’s method, whose derivative is the speed itself.

## From the curvature to the curve | #magnus

The fundamental theorem ([[1-5/fundamental]]) requires solving the Frenet equations. A common method treats the twelve unknowns separately, and after many steps $t,n,b$ stop being orthonormal. Here the integration takes place in the group where the solution lives.

The trihedron and the point form a curve $g(s)=(F(s),\alpha(s))$ in the group $\SE(3)$ of rigid motions, with $F=(t\;n\;b)\in\SO(3)$. The Frenet equations together with $\alpha'=t$ say that
$$g^{-1}g'=\xi(s)=\big([\omega]_\times,\,e_1\big)\in\se(3),\qquad \omega=(-\tau,\,0,\,k).$$

Each step of length $h$ multiplies by the exponential of an element of the Lie algebra:
$$g_{j+1}=g_j\exp\!\Big(\tfrac h2(\xi_1+\xi_2)+\tfrac{\sqrt3}{12}\,h^2[\xi_1,\xi_2]\Big),$$
where $\xi_1,\xi_2$ are the values of $\xi$ at the two Gauss nodes of the interval. It is the Magnus expansion truncated at order 4. The product of rigid motions is a rigid motion, so the trihedron does not lose its orthonormality because of the method. If $k$ and $\tau$ are constant, the bracket vanishes and the helix comes out exact.

:::figura ap-magnus
Error in reconstructing a curve whose solution is known, $k=1/(2+s^2)$ and $\tau=-1/(2+s^2)$, on $0\le s\le 12$. The two methods are of order 4: when the number of steps is doubled, the error is divided by 16. The difference is in the dotted lines, which measure how far the trihedron is from being orthonormal.
:::

## Parametrized surfaces | #superficies

For $\x:U\to\R^3$ we take a grid of points of $U$, and at each one $\x$, $\x_u$, $\x_v$ and the normal $N=\x_u\wedge\x_v/|\x_u\wedge\x_v|$ are computed with jets. What you see is a polyhedron with many triangles, lit with the true normals. The distance between the polyhedron and the surface decreases like the square of the side of the grid.

:::figura ap-malla
A torus as a polyhedron. When $n$ is doubled, the maximum distance to the surface is divided by about 4. With well-proportioned triangles, the area converges too.
:::

That the area converges is not automatic. There are polyhedra inscribed in a cylinder whose vertices come as close together as you like and whose area grows without bound: this is Schwarz’s example. That is why areas on this site are not measured by adding triangles, but by integrating $\sqrt{EG-F^2}$ with Gauss quadrature.

The **coordinate lines** are not polygonal lines stuck onto the surface. Each pixel knows its coordinates $(u,v)$ and darkens if it is close to a multiple of the step, so the lines have the same thickness at any distance.

The **outline** that bounds the surface is the set where the normal is perpendicular to the direction of sight. In other words, it consists of the critical points of the projection from the eye, restricted to the surface.

## A map, seen everywhere at once | #diagrama

The [[2-4/fig-diferencial|complete diagram]] brings together six drawings: the two surfaces, their coordinate domains and the two tangent planes. All of them come from three formulas: those of the charts $\x$ and $\y$ and that of the expression in coordinates $\hat\varphi=\y^{-1}\circ\varphi\circ\x$. The rest is computed:

- The point $\varphi(p)$ is $\y(\hat\varphi(q))$. The coordinate curves of $S_1$ are carried to $S_2$ in the same way, point by point.
- The matrix $A$ of $d\varphi_p$, in the bases $\{\x_u,\x_v\}$ and $\{\y_{\bar u},\y_{\bar v}\}$, is the Jacobian matrix of $\hat\varphi$ at $q$.
- The tangent planes are drawn with their true lengths, which are given by the first forms $G_1$ and $G_2$. The unit disk of $T_pS_1$ goes to an ellipse in $T_{\varphi(p)}S_2$.
- The **stretch factors** are the semiaxes of that ellipse: the square roots of the eigenvalues of $G_1^{-1}A^{\mathsf T}G_2A$. If both equal $1$, the differential preserves lengths at that point. If they are equal and nonzero, it preserves angles. If their product is $1$, it preserves areas. If one is $0$, there is no local diffeomorphism at $p$.

The diagram is made with charts, but the stretch factors do not depend on them. In the [laboratory](#laboratorio), tab “Map”, you can write the three formulas.

:::detente Why do they not depend on the charts? | #sin-cartas
When the chart on $S_1$ changes, the matrix $A$ becomes $AP$, with $P$ invertible. What does $G_1$ become? Check that the eigenvalues of $G_1^{-1}A^{\mathsf T}G_2A$ are the same.
--- respuesta
$G_1$ becomes $P^{\mathsf T}G_1P$. The product turns into
$$(P^{\mathsf T}G_1P)^{-1}(AP)^{\mathsf T}G_2(AP)=P^{-1}\bigl(G_1^{-1}A^{\mathsf T}G_2A\bigr)P,$$
which is similar to the previous one. A change of chart on $S_2$ takes $A$ to $QA$ and $G_2$ to $Q^{-\mathsf T}G_2Q^{-1}$, and the product does not change.
:::

## Level surfaces | #implicitas

For $F(x,y,z)=c$ there is no parametrization to start from. The cube is divided into cells and each cell into six tetrahedra that share a diagonal. In each tetrahedron the sign of $F-c$ at the four vertices shows where the surface passes, with no ambiguous cases. The vertices obtained by interpolation are then taken to the surface with three Newton steps in the direction of the gradient:
$$p\;\longmapsto\;p-\frac{F(p)-c}{|\nabla F(p)|^2}\,\nabla F(p).$$

The method assumes that $\nabla F\neq0$ near the surface, the same hypothesis that the regular value theorem requires. That is why the figures show the minimum of $|\nabla F|$ over the vertices: if it is almost zero, do not trust the drawing, and study that point by hand.

## Measuring curves with random lines | #crofton

In [[1-7/crofton]] the length is estimated by counting intersections. The lines that meet the disk of radius $R$ are chosen with $\theta$ uniform on $[0,\pi)$ and $p$ uniform on $[-R,R]$, which is the measure invariant under rigid motions. If $\bar n$ is the average number of intersections of $N$ lines, the estimator is $\hat l=\pi R\,\bar n$. Its typical error is $\pi R\,\sigma/\sqrt N$, where $\sigma$ is the standard deviation of the number of intersections. Gaining one decimal digit takes a hundred times more lines: it is an experiment, not a practical way to measure.

## The surface on the cover | #portada

The cover shows a family of surfaces that begins with a helicoid and ends with a catenoid:
$$\x_\theta=\cos\theta\;X+\sin\theta\;Y,$$
$$\begin{aligned}X&=(\sinh v\sin u,\,-\sinh v\cos u,\,u),\\ Y&=(\cosh v\cos u,\,\cosh v\sin u,\,v).\end{aligned}$$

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

Every length, every angle and every area measured on the surface is preserved throughout the film, even though its shape in space changes completely. That is what intrinsic geometry studies. Do Carmo proposes it in Exercise 14 of Section 3-5 and takes it up again in 4-2 (pp. 221–222).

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
If $f$ is analytic on a connected open set and is not the zero function, its zero set has measure zero. The difference of two different formulas is one of these functions, so a single point chosen at random exposes it with probability $1$. What limits the test is rounding: two formulas that differ by less than $10^{-7}$ on the whole domain would pass for equal.
:::

In the practice exercises the data change every time. The solutions are obtained by differentiating the formula with the rules of calculus and simplifying afterwards, without approximating.

## What these figures cannot do | #limites

- **Prove.** A curvature that reads 0.000 on the screen may be $10^{-7}$. Figures are good for suspecting and for finding counterexamples.
- **See what happens between two points of the grid.** An oscillation finer than the grid cannot be seen.
- **Decide regularity.** That a pole of the sphere looks smooth says nothing about the chart used to draw it: in that chart $\x_u\wedge\x_v=0$.
- **Escape from space.** Everything is drawn inside $\R^3$. A Klein bottle appears crossing itself because of the drawing, not because of the surface.

## Live tests | #pruebas

These computations are being done right now on your device, with the same engine that moves the figures. On the right is the value given by the theory.

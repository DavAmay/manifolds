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

## The Gauss map at a point | #gauss

For the second form, the jet of order 2 of $\x$ at $q$ is enough. It gives $\x_u$, $\x_v$, the second derivatives, the normal $N$ and the coefficients $E,F,G,e,f,g$. The matrix of $-dN_p$ in the basis $\{\x_u,\x_v\}$ is not usually symmetric, even though the operator is self-adjoint, because that basis is not usually orthonormal. So the program changes to the orthonormal basis $u_1=\x_u/|\x_u|$, $u_2=N\wedge u_1$. In it the second form has a symmetric matrix:
$$\begin{pmatrix}a&b\\b&c\end{pmatrix},\qquad a=\frac eE,\qquad b=\frac{Ef-Fe}{E\sqrt{EG-F^2}},\qquad c=\frac{E^2g-2EFf+F^2e}{E(EG-F^2)}.$$

The principal curvatures are its eigenvalues,
$$k_1,k_2=\frac{a+c}2\pm\sqrt{\Bigl(\frac{a-c}2\Bigr)^2+b^2},$$
and the angle $\theta$ from $u_1$ to $e_1$ satisfies
$$(a-c,\,2b)=(k_1-k_2)\,(\cos2\theta,\,\sin2\theta).$$

Everything else is computed from $k_1,k_2,e_1,e_2$: $II_p$, the normal curvature, $dN_p$, the conjugate directions and the asymptotic ones. At an umbilical point both sides of the last equation are zero and $\theta$ is not determined. The program then takes $\theta=0$, and that choice says nothing about the surface.

:::detente Why not use $H^2-K$? | #cancelacion
Inside the root there is a familiar expression: $\frac14(a-c)^2+b^2=H^2-K$. And yet, if the program computed $\sqrt{H^2-K}$ near an umbilical point, it would lose half of the digits. Why?
--- respuesta
Near an umbilical point $H^2$ and $K$ almost coincide. If the curvatures are of the order of $1$, each of them carries a rounding error of the order of $10^{-16}$, and the subtraction keeps it. When the root is taken, an error of $10^{-16}$ can turn into one of $10^{-8}$, and sometimes the subtraction even comes out negative. The other expression subtracts the data, $a$ and $c$, and then adds squares. The error of the root is still of the order of $10^{-16}$.
:::

## Lines of curvature and asymptotic curves | #direcciones

These curves are not trajectories of a vector field. At each point there is a line of $T_pS$, and sometimes there is no continuous way to give it a sense on the whole surface, as in [[3-4/sin-sentido]]. The program moves forward by arc length with the Runge–Kutta method of order 4, applied to the coordinates $(u,v)$. At each evaluation it takes a unit vector $w$ on the line and finds its coordinates with the first form:
$$w=\xi\,\x_u+\eta\,\x_v,\qquad \begin{pmatrix}E&F\\F&G\end{pmatrix}\begin{pmatrix}\xi\\\eta\end{pmatrix}=\begin{pmatrix}\ip{w}{\x_u}\\\ip{w}{\x_v}\end{pmatrix}.$$

Two senses are left, $w$ and $-w$, and the program chooses the one that makes an angle smaller than $\pi/2$ with the previous one. With short steps, this amounts to extending the initial sense by continuity.

To measure the error we need a case with a known solution. The ellipsoid with semiaxes $a>b>c$ provides one. Through each of its points outside the coordinate planes pass three quadrics of the confocal family
$$\frac{x^2}{a^2-\lambda}+\frac{y^2}{b^2-\lambda}+\frac{z^2}{c^2-\lambda}=1.$$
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

The flow $\varphi_t(p)$ of a field is computed with the same method, and here the sense causes no trouble. If the field is tangent to a surface in $\R^3$, the exact trajectory stays on it, but the numerical one moves away a little at each step. The program brings it back to the surface before taking the next one.

A badly computed flow gives itself away in two ways: it stops satisfying $\varphi_{s+t}=\varphi_s\circ\varphi_t$, or it changes the value of a first integral. The figures of §3-4 are tested with these two computations.

The bracket, on the other hand, is not measured by following trajectories. It is computed with the exact derivatives of the components, $[X,Y]=DY\,X-DX\,Y$. It is then compared with the gap of the quadrilateral in [[3-4/cuadrilatero]], divided by $st$.

## Lines, strips and soap films | #regladas

A ruled surface is given by two curves: $\alpha(t)$ and the direction $w(t)$ of the ruling, which the program makes a unit vector. The first derivatives of the two give the central point $\beta$, the distribution parameter $\lambda$ and the curvature at distance $r$ from the central point:
$$\beta=\alpha-\frac{\ip{\alpha'}{w'}}{\norma{w'}^2}\,w,\qquad \lambda=\frac{(\alpha',w,w')}{\norma{w'}^2},\qquad K=-\frac{\lambda^2}{(\lambda^2+r^2)^2}.$$

To spread on the plane the strip in the [[3-5/fig-envolvente|figure of the envelope]], the program draws the plane curve that has at each instant the same speed and the same geodesic curvature $k_g$, and it places each ruling at the same angle to the tangent. If $\alpha$ is parametrized by arc length, $k_g=\ip{\alpha''}{N\wedge\alpha'}$: it is the signed curvature of the projection of the curve onto the tangent plane. That this number does not change when the surface is bent is a result of Chapter 4.

The catenoids of the [[3-5/fig-jabon|soap film]] come from an equation. If the rings have radius $1$ and are at distance $d$, then with $x=d/(2c)$ the condition $c\cosh\frac{d}{2c}=1$ becomes $d=2x/\cosh x$. The right-hand side increases until $x\tanh x=1$ and decreases afterwards. So there are two catenoids, one or none, and each is sought on its own side of the maximum.

In the [[3-5/fig-variacion|figure of the first variation]], the graph and its tangent line are computed separately: the area $A(t)$, by integrating $\sqrt{EG-F^2}$ on each surface of the family; the slope of the line, with the formula $-2\iint hH\,dA$. That the line comes out tangent does not prove the formula, but it puts it to the test.

## Measuring curves with random lines | #crofton

In [[1-7/crofton]] the length is estimated by counting intersections. The lines that meet the disk of radius $R$ are chosen with $\theta$ uniform on $[0,\pi)$ and $p$ uniform on $[-R,R]$, which is the measure invariant under rigid motions. If $\bar n$ is the average number of intersections of $N$ lines, the estimator is $\hat l=\pi R\,\bar n$. Its typical error is $\pi R\,\sigma/\sqrt N$, where $\sigma$ is the standard deviation of the number of intersections. Gaining one decimal digit takes a hundred times more lines: it is an experiment, not a practical way to measure.

## Loops, coverings, and degrees | #topologia

The figures of the deeper questions have to draw objects that do not fit in $\R^3$, and decide whether a loop can be contracted or how many preimages a point has. In each one, topology is translated into something that can be computed.

**A loop of rotations** ([[1-5/f-vuelta|§1-5]]). The rotation through the angle $\theta\le\pi$ about the unit vector $e$ is drawn as the point $\theta e$ of the ball of radius $\pi$. Two opposite points of the surface are the same rotation, and that is why the loop jumps from one to the other. To compute, each rotation is stored as a unit quaternion $q$, which acts on $\R^3$ by $x\mapsto qx\bar q$. The quaternions $q$ and $-q$ give the same rotation. The program goes along the loop and at each step chooses, of the two, the one closer to the previous one. If at the end it comes back to $1$, the loop can be contracted. If it ends at $-1$, it cannot.

To contract it we use the fact that $S^3$ is a group. Let $a$ be a point of $S^3$ such that the loop does not pass through $-a$. Each $q$ approaches $a$ along the segment that joins them, projected onto the sphere, and multiplying by an inverse takes the beginning of the loop back to $1$:
$$h_c(q)=\frac{(1-c)\,q+c\,a}{\norma{(1-c)\,q+c\,a}},\qquad q\longmapsto h_c(1)^{-1}\,h_c(q).$$

:::detente What can go wrong when counting crossings? | #cruces
The program knows the loop only at a few hundred points. If between two of them the loop crosses the surface of the ball twice, those crossings are not seen. Can it be wrong when it decides whether the loop can be contracted?
--- respuesta
Not for that reason. What decides is the parity, and two consecutive crossings do not change it. Besides, the program does not rely on the crossings: it compares the last quaternion with $1$ and with $-1$, which are very far from each other, and no rounding error leads from one to the other. It could only fail if, between two consecutive points of the sample, the trihedron turned through $180^\circ$ or more.
:::

**The lines of the plane** ([[1-7/f-rectas|§1-7]]). The pairs $(p,\theta)$ and $(-p,\theta+\pi)$ are the same line with its two directions. The band in the figure is
$$\x(\theta,p)=\begin{pmatrix}(1+\lambda p\cos\theta)\cos2\theta\\(1+\lambda p\cos\theta)\sin2\theta\\\lambda p\sin\theta\end{pmatrix},$$
with $\lambda=0.22$, and it satisfies $\x(\theta+\pi,-p)=\x(\theta,p)$ and $N(\theta+\pi,-p)=-N(\theta,p)$. So each line is a point, and each direction, one of the two normals.

**The maps of the torus** ([[2-3/f-matrices|§2-3]]). The preimages of $q$ under $\varphi_A$ are the classes of the points $A^{-1}(q+m)$, with $m\in\Z^2$. Two values of $m$ give the same one if they differ by a vector of $A\Z^2$, and this is decided with integers, without rounding. When the map is made wavy, $A$ is composed with a diffeomorphism of the torus that can be deformed into the identity, and the preimages are corrected with Newton’s method.

**The orientations** ([[2-6/f-doble|§2-6]]). The pair $(p,N)$ is drawn as the point $p+\varepsilon N$. If the normal comes back with its sign changed after one turn, it takes two turns for the surface of those points to close up: that is why a single sheet appears, twice as long.

**The degree of the Gauss map** ([[3-3/f-grado|§3-3]]). The surface is a level set $F=0$ deformed by $\Phi_h(q)=q+h\,W(q)\,e$, where $W$ is a function and $e$ is a fixed vector. The points with $N=\pm\nu$ are the critical points of the height $\ip{\Phi_h(q)}\nu$ on that level set, that is, the solutions of
$$\nabla\ip{\Phi_h}\nu=\lambda\,\nabla F,\qquad F=0.$$
This is a system of four equations in $(q,\lambda)$. It is solved with Newton’s method, starting from each triangle of the mesh whose spherical image passes near $\nu$. The sign of $K$ is that of the determinant of the Hessian of the height, with exact derivatives. The difficulty lies near the curve $K=0$, where two solutions almost coincide. The theorem itself serves as a test: in more than eleven thousand random cases, many of them next to that curve, the sum was always $1$, $0$, and $-1$ for genus $0$, $1$, and $2$.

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

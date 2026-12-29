// La esfera de Riemann y sus aplicaciones conformes. Un punto es una recta de C², [z : w], que en el plano es z/w (proyección
// estereográfica desde el polo norte). Las matrices actúan linealmente, así que el infinito no es un caso especial.
export const cx = {
  por: (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], suma: (a, b) => [a[0] + b[0], a[1] + b[1]], resta: (a, b) => [a[0] - b[0], a[1] - b[1]], conj: a => [a[0], -a[1]], op: a => [-a[0], -a[1]],
  inv: a => { const m = a[0] * a[0] + a[1] * a[1]; return [a[0] / m, -a[1] / m]; }, exp: a => [Math.exp(a[0]) * Math.cos(a[1]), Math.exp(a[0]) * Math.sin(a[1])], n2: a => a[0] * a[0] + a[1] * a[1]
};
/** [z : w] → punto de S²; y al revés, con norma 1 en C². */
export const aEsfera = ([z, w]) => { const a = cx.n2(z), b = cx.n2(w), m = a + b, p = cx.por(z, cx.conj(w)); return [2 * p[0] / m, 2 * p[1] / m, (a - b) / m]; };
export const deEsfera = ([x, y, h]) => { const [z, w] = h > 0 ? [[1 + h, 0], [x, -y]] : [[x, y], [1 - h, 0]], m = Math.sqrt(cx.n2(z) + cx.n2(w)); return [z.map(t => t / m), w.map(t => t / m)]; };
/** Matrices [a, b, c, d] de números complejos. */
export const actua = ([a, b, c, d], [z, w]) => [cx.suma(cx.por(a, z), cx.por(b, w)), cx.suma(cx.por(c, z), cx.por(d, w))];
export const prod = ([a, b, c, d], [e, f, g, h]) => [cx.suma(cx.por(a, e), cx.por(b, g)), cx.suma(cx.por(a, f), cx.por(b, h)), cx.suma(cx.por(c, e), cx.por(d, g)), cx.suma(cx.por(c, f), cx.por(d, h))];
export const determinante = ([a, b, c, d]) => cx.resta(cx.por(a, d), cx.por(b, c)), traza = ([a, , , d]) => cx.suma(a, d);
const inversa = M => { const k = cx.inv(determinante(M)), [a, b, c, d] = M; return [d, cx.op(b), cx.op(c), a].map(t => cx.por(k, t)); };
/** Matriz de determinante 1 con puntos fijos p y q de la esfera (distintos): en la coordenada que lleva q a 0 y p a ∞ es ζ ↦ e^s ζ, con s complejo. */
export function dosFijos(p, q, s) { const a = deEsfera(p), b = deEsfera(q), P = [a[0], b[0], a[1], b[1]], h = [s[0] / 2, s[1] / 2]; return prod(prod(P, [cx.exp(h), [0, 0], [0, 0], cx.exp(cx.op(h))]), inversa(P)); }
/** Un solo punto fijo p: en una coordenada que lo lleva a ∞ con un giro de la esfera es ζ ↦ ζ + s. */
export function unFijo(p, s) { const a = deEsfera(p), U = [a[0], cx.op(cx.conj(a[1])), a[1], cx.conj(a[0])]; return prod(prod(U, [[1, 0], s, [0, 0], [1, 0]]), inversa(U)); }
/** Factor conforme en el punto x de la esfera de la aplicación de matriz M, de determinante 1. */
export const factor = (M, x) => 1 / actua(M, deEsfera(x)).reduce((t, z) => t + cx.n2(z), 0);
/** Mayor factor conforme en toda la esfera; el menor es su inverso. */
export const mayorFactor = M => { const F = M.reduce((t, z) => t + cx.n2(z), 0) / 2; return F + Math.sqrt(Math.max(0, F * F - 1)); };

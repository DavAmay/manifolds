// Superficies de curvatura constante K = 1, 0 y −1, comparadas con su modelo: la esfera x² + y² + z² = 1, el plano z = 1 y la hoja z > 0 de
// x² + y² − z² = −1. En los tres modelos las geodésicas son x(ρ) = c(ρ) P + s(ρ) T, con s'' + K s = 0, s(0) = 0, s'(0) = 1 y c = s'.
// Cada superficie tiene coordenadas (u, v) con métrica φ(v)² du² + dv², y una carta del modelo con la misma métrica.
import { Revolucion } from './regladas.js';
import { cruz } from './vec.js';

export const S = (K, r) => K > 0 ? Math.sin(r) : K < 0 ? Math.sinh(r) : r;
export const C = (K, r) => K > 0 ? Math.cos(r) : K < 0 ? Math.cosh(r) : 1;
/** Producto de dos vectores tangentes del modelo. */
export const prod = (K, x, y) => x[0] * y[0] + x[1] * y[1] + K * x[2] * y[2];
/** El punto a distancia ρ de P en la dirección del vector unitario T. */
export const avanza = (K, P, T, r) => { const c = C(K, r), s = S(K, r); return [0, 1, 2].map(i => c * P[i] + s * T[i]); };
/** Vector unitario en P que apunta hacia Q, y distancia entre los dos. */
export function hacia(K, P, Q) {
  const k = K ? K * prod(K, P, Q) : 1, V = [0, 1, 2].map(i => Q[i] - k * P[i]), n = Math.sqrt(Math.max(0, prod(K, V, V))); return { T: n > 1e-14 ? V.map(x => x / n) : null, d: K > 0 ? Math.atan2(n, k) : K < 0 ? Math.asinh(n) : n };
}
/** La isometría del modelo que lleva la terna {P, E, F} a {P2, E2, F2}, aplicada al punto X. */
export function traslada(K, [P, E, F], [P2, E2, F2], X) { const a = K ? K * prod(K, X, P) : 1, Y = K ? X : [0, 1, 2].map(i => X[i] - P[i]), b = prod(K, Y, E), c = prod(K, Y, F); return [0, 1, 2].map(i => a * P2[i] + b * E2[i] + c * F2[i]); }

const cerca = (l, l0) => l + 2 * Math.PI * Math.round((l0 - l) / (2 * Math.PI)), co = Math.cos, se = Math.sin, ch = Math.cosh, sh = Math.sinh;
/** carta(u, v): terna {P, x_u/|x_u|, x_v} del modelo. inversa(X, u0): coordenadas del punto X, con u cerca de u0. S: la superficie de R³, si es de revolución. */
const esferica = c => { const a = c > 1 ? Math.asin(1 / c) : Math.PI / 2; return { K: 1, v: [-a, a], S: new Revolucion({ phi: v => c * co(v), dphi: v => -c * se(v), ddphi: v => -c * co(v), v: [-a, a] }),
  carta: (u, v) => { const l = c * u; return [[co(v) * co(l), co(v) * se(l), se(v)], [-se(l), co(l), 0], [-se(v) * co(l), -se(v) * se(l), co(v)]]; }, inversa: (X, u0) => [cerca(Math.atan2(X[1], X[0]), c * u0) / c, Math.asin(Math.max(-1, Math.min(1, X[2])))] }; };
export const TIPOS = {
  esfera: () => esferica(1), huso: (c = .6) => esferica(c), barril: (c = 1.2) => esferica(c),
  cilindro: () => ({ K: 0, v: [-1.5, 1.5], S: new Revolucion({ phi: () => 1, dphi: () => 0, ddphi: () => 0, v: [-1.5, 1.5] }), carta: (u, v) => [[u, v, 1], [1, 0, 0], [0, 1, 0]], inversa: X => [X[0], X[1]] }),
  cono: (a = Math.PI / 6, b = 2.6) => { const s = Math.sin(a); return { K: 0, v: [0, b], S: new Revolucion({ phi: v => s * v, dphi: () => s, ddphi: () => 0, v: [0, b] }), carta: (u, v) => { const l = s * u; return [[v * co(l), v * se(l), 1], [-se(l), co(l), 0], [co(l), se(l), 0]]; }, inversa: (X, u0) => [cerca(Math.atan2(X[1], X[0]), s * u0) / s, Math.hypot(X[0], X[1])] }; },
  seudoesfera: (b = 2.6) => ({ K: -1, v: [-b, 0], S: new Revolucion({ phi: Math.exp, dphi: Math.exp, ddphi: Math.exp, v: [-b, 0] }),
    carta: (x, v) => { const y = Math.exp(-v); return [[(x * x + y * y - 1) / (2 * y), x / y, (x * x + y * y + 1) / (2 * y)], [x, 1, x], [(x * x - y * y - 1) / (2 * y), x / y, (x * x - y * y + 1) / (2 * y)]]; }, inversa: X => { const y = 1 / (X[2] - X[0]); return [X[1] * y, -Math.log(y)]; } }),
  cintura: (c = .5, b = Math.min(1.45, Math.asinh(1 / c))) => ({ K: -1, v: [-b, b], S: new Revolucion({ phi: v => c * ch(v), dphi: v => c * sh(v), ddphi: v => c * ch(v), v: [-b, b] }),
    carta: (u, v) => { const l = c * u; return [[sh(v), ch(v) * sh(l), ch(v) * ch(l)], [0, ch(l), sh(l)], [ch(v), sh(v) * sh(l), sh(v) * ch(l)]]; }, inversa: X => [Math.atanh(X[1] / X[2]) / c, Math.asinh(X[0])] }),
  punta: (c = .4) => { const b = Math.acosh(1 / c); return { K: -1, v: [0, b], S: new Revolucion({ phi: v => c * sh(v), dphi: v => c * ch(v), ddphi: v => c * sh(v), v: [0, b] }),
    carta: (u, v) => { const l = c * u; return [[sh(v) * co(l), sh(v) * se(l), ch(v)], [-se(l), co(l), 0], [ch(v) * co(l), ch(v) * se(l), sh(v)]]; }, inversa: (X, u0) => [cerca(Math.atan2(X[1], X[0]), c * u0) / c, Math.acosh(Math.max(1, X[2]))] }; }
};
/** La terna girada un ángulo f: {P, cos f E + sen f F, −sen f E + cos f F}. */
export const girada = ([P, E, F], f) => [P, [0, 1, 2].map(i => co(f) * E[i] + se(f) * F[i]), [0, 1, 2].map(i => -se(f) * E[i] + co(f) * F[i])];
/** La isometría local entre dos superficies de la misma curvatura que lleva p1 a p2 y la base (x_u, x_v) de p1 a la de p2 girada un ángulo f.
 *  Devuelve q ↦ coordenadas (u, v) de la imagen. */
export function minding(A, p1, B, p2, f = 0) { const X = A.carta(...p1), Y = girada(B.carta(...p2), f); return q => B.inversa(traslada(A.K, X, Y, A.carta(...q)[0]), p2[0]); }
/** exp_p en la superficie A: coordenadas del punto a distancia ρ en la dirección θ, medida desde x_u. */
export function exponencial(A, p, r, t) { const [P, E, F] = girada(A.carta(...p), t); return A.inversa(avanza(A.K, P, E, r), p[0]); }
/** Puntos de la geodésica entre dos puntos dados por sus coordenadas, y su longitud. */
export function segmento(A, a, b, n = 40) { const P = A.carta(...a)[0], h = hacia(A.K, P, A.carta(...b)[0]); return { d: h.d, L: Array.from({ length: n + 1 }, (_, i) => h.T ? A.inversa(avanza(A.K, P, h.T, h.d * i / n), a[0]) : a.slice()) }; }
/** Normal de la superficie en (u, v), también en los polos de la esfera. */
export const normal = (A, u, v) => { const s = A.S.en(u, v); return s.N; };
export const base = (A, u, v) => { const N = normal(A, u, v), e = [-Math.sin(u), Math.cos(u), 0]; return [e, cruz(N, e), N]; };

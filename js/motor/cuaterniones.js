// Cuaterniones unitarios q = (w, x, y, z): el recubrimiento de dos hojas S³ → SO(3).
//
// q actúa en R³ por x ↦ q x q̄, un giro. q y −q dan el mismo giro, así que un lazo de giros se levanta a un camino
// de S³ que acaba en q(0) o en −q(0). Ese signo es el tipo del lazo: el elemento de π₁(SO(3)) = Z/2.
import { norma, por } from './vec.js';

export const mul = (a, b) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2], a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
export const conj = q => [q[0], -q[1], -q[2], -q[3]];
export const esc4 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
export const unit4 = q => { const n = Math.hypot(...q); return q.map(x => x / n); };
const opuesto = q => q.map(x => -x);
/** x ↦ q x q̄ */
export const gira = (q, x) => mul(mul(q, [0, ...x]), conj(q)).slice(1);
/** Uno de los dos cuaterniones del giro que lleva la base ortonormal positiva A a la B. */
export function deBases(A, B) {
  const R = [0, 1, 2].map(i => [0, 1, 2].map(j => B[0][i] * A[0][j] + B[1][i] * A[1][j] + B[2][i] * A[2][j])), [[a, b, c], [d, e, f], [g, h, k]] = R;
  // las cuatro columnas son proporcionales a q; se toma la mayor
  return unit4([[1 + a + e + k, h - f, c - g, d - b], [h - f, 1 + a - e - k, b + d, c + g], [c - g, b + d, 1 - a + e - k, f + h], [d - b, c + g, f + h, 1 - a - e + k]].reduce((m, x) => esc4(x, x) > esc4(m, m) ? x : m));
}
/** El giro ±q como punto de la bola de radio π: el ángulo, en la dirección del eje. */
export function aBola(q) { const v = q[0] < 0 ? opuesto(q) : q, n = Math.hypot(v[1], v[2], v[3]); return n < 1e-15 ? [0, 0, 0] : por(2 * Math.atan2(n, v[0]) / n, v.slice(1)); }
export const deBola = w => { const a = norma(w), k = a < 1e-9 ? .5 : Math.sin(a / 2) / a; return [Math.cos(a / 2), k * w[0], k * w[1], k * w[2]]; };
/** Levanta un camino de giros a S³: elige los signos para que sea continuo y salga de w ≥ 0. */
export function levantar(L) { const S = []; for (const q of L) { const a = S[S.length - 1]; S.push((a ? esc4(a, q) : q[0]) < 0 ? opuesto(q) : q); } return S; }
/** Un camino de S³ dibujado en la bola de radio π. Al llegar a la superficie salta al punto opuesto, que es el mismo giro: ahí se corta la línea. */
export function enBola(Q) {
  const L = [], cruces = []; Q.forEach((q, i) => {
    const a = Q[i - 1]; if (a && a[0] * q[0] < 0) { const t = a[0] / (a[0] - q[0]), m = unit4(a.map((x, j) => x + t * (q[j] - x))), P = por(Math.PI * Math.sign(a[0]) / Math.hypot(m[1], m[2], m[3]), m.slice(1)); L.push(P, null, por(-1, P)); cruces.push([P, por(-1, P)]); }
    L.push(aBola(q));
  }); return { L, cruces };
}
/** Homotopía que contrae a la identidad un lazo de S³ que sale de 1 y no pasa por −a. En S³ se acerca q al punto a por el segmento que los une, proyectado a la esfera,
 *  y el producto del grupo devuelve el comienzo del lazo a 1. Es q para c = 0 y la constante 1 para c = 1. */
export function contraer(q, c, a) { const h = p => unit4(p.map((x, i) => (1 - c) * x + c * a[i])); return mul(conj(h([1, 0, 0, 0])), h(q)); }

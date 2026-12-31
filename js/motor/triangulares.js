// Grupos triangulares en las tres geometrías de curvatura constante, con una sola fórmula para las tres.
// El modelo es la superficie x² + y² + εz² = ε de R³: la esfera si ε = 1, el plano z = 1 si ε = 0 y una hoja de hiperboloide si ε = −1.
// Las rectas son los cortes con planos que pasan por el origen, y las simetrías son aplicaciones lineales. (x, y)/(1 + z) es una carta conforme.
import { cruz, punto } from './vec.js';

export const aplica = (M, x) => M.map(f => punto(f, x));
export const producto = (A, B) => A.map(f => [0, 1, 2].map(j => f[0] * B[0][j] + f[1] * B[1][j] + f[2] * B[2][j]));
export const carta = x => [x[0] / (1 + x[2]), x[1] / (1 + x[2])];
export const curvatura = (p, q, r) => { const s = 1 / p + 1 / q + 1 / r - 1; return Math.abs(s) < 1e-9 ? 0 : Math.sign(s); };
/** Reflexión en la recta de los puntos x con ⟨n, x⟩ = 0. */
export const reflexion = (n, e) => { const w = [n[0], n[1], e * n[2]], k = 2 / punto(n, w); return [0, 1, 2].map(i => [0, 1, 2].map(j => (i === j ? 1 : 0) - k * w[i] * n[j])); };
/** Lleva un punto cualquiera del cono sobre el modelo al propio modelo. */
export const normaliza = (x, e) => { const k = e ? 1 / Math.sqrt(Math.abs(x[0] * x[0] + x[1] * x[1] + e * x[2] * x[2])) : 1 / x[2]; return [k * x[0], k * x[1], k * x[2]]; };
/** Punto del segmento que une P con Q, con t entre 0 y 1. */
export const entre = (P, Q, t, e) => normaliza([0, 1, 2].map(i => P[i] + t * (Q[i] - P[i])), e);
/** Triángulo de ángulos π/p, π/q y π/r en A, B y C, con A = (0, 0, 1). En el plano el tamaño es libre. */
export function triangulo(p, q, r) {
  const e = curvatura(p, q, r), [a, b, c] = [p, q, r].map(n => Math.PI / n), co = (x, y, z) => (Math.cos(x) + Math.cos(y) * Math.cos(z)) / (Math.sin(y) * Math.sin(z)), arc = e > 0 ? x => Math.acos(Math.max(-1, Math.min(1, x))) : x => Math.acosh(Math.max(1, x));
  const AB = e ? arc(co(c, a, b)) : 1.1 * Math.sin(c) / Math.max(Math.sin(a), Math.sin(b), Math.sin(c)), AC = e ? arc(co(b, a, c)) : 1.1 * Math.sin(b) / Math.max(Math.sin(a), Math.sin(b), Math.sin(c)), S = x => e > 0 ? Math.sin(x) : e < 0 ? Math.sinh(x) : x, C = x => e > 0 ? Math.cos(x) : e < 0 ? Math.cosh(x) : 1;
  return { e, V: [[0, 0, 1], [S(AB), 0, C(AB)], [S(AC) * Math.cos(a), S(AC) * Math.sin(a), C(AC)]], area: e ? Math.abs(Math.PI * (1 / p + 1 / q + 1 / r - 1)) : AB * AC * Math.sin(a) / 2 };
}
/** Las reflexiones en los tres lados: R[0] en BC, R[1] en CA y R[2] en AB. */
export const lados = ({ V, e }) => [[1, 2], [2, 0], [0, 1]].map(([i, j]) => reflexion(cruz(V[i], V[j]), e));
/** Elementos del grupo generado por las tres reflexiones, por capas, desde la identidad: [{M: matriz, s: ±1, n: capa}]. En el plano y en el plano
 *  hiperbólico el grupo es infinito, y solo se guardan los elementos que llevan el triángulo cerca del centro. */
export function grupo(T, max = 2400, lim = T.e ? 26 : 5.4) {
  const R = lados(T), c = normaliza([0, 1, 2].map(i => T.V[0][i] + T.V[1][i] + T.V[2][i]), T.e), clave = M => aplica(M, c).map(x => Math.round(x * 1e4) + 0).join(), id = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], L = [{ M: id, s: 1, n: 0 }], ya = new Set([clave(id)]);
  for (let i = 0; i < L.length && L.length < max; i++) for (const r of R) { const M = producto(L[i].M, r), x = aplica(M, c), k = clave(M); if (ya.has(k) || (T.e < 0 ? x[2] > lim : !T.e && Math.hypot(x[0], x[1]) > lim)) continue; ya.add(k); L.push({ M, s: -L[i].s, n: L[i].n + 1 }); }
  return L;
}
/** Giro de ángulo t alrededor del vértice k del triángulo: dos reflexiones en rectas que pasan por él y forman un ángulo t/2. */
export function giro({ V, e }, k, t) {
  const P = V[k], n = cruz(P, V[(k + 1) % 3]), w = [n[0], n[1], e * n[2]], m = cruz(P, w), q = x => punto(x, [x[0], x[1], e * x[2]]); let u = m; if (!e) u = [-n[1], n[0], -(-n[1] * P[0] + n[0] * P[1]) / P[2]];
  // n y u son dos rectas perpendiculares que pasan por P
  const a = Math.sqrt(Math.abs(q(n))), b = Math.sqrt(Math.abs(q(u))), c = Math.cos(t / 2), s = Math.sin(t / 2), f = n.map((x, i) => c * x / a + s * u[i] / b); return producto(reflexion(f, e), reflexion(n, e));
}
/** Cuántos elementos del grupo se escriben con n reflexiones y no con menos, para n = 0, …, N − 1. Se usa la fórmula de Steinberg:
 *  1/W(1/t) es la suma de (−1)^|J|/W_J(t) sobre los subgrupos finitos W_J que generan partes J de las tres reflexiones. */
export function capas(p, q, r, N) {
  if (curvatura(p, q, r) > 0) { const c = Array(N).fill(0); for (const o of grupo(triangulo(p, q, r))) if (o.n < N) c[o.n]++; return c; }
  // con z = 1/t: 1/W(z) = 1 − 3z/(1 + z) + Σ zᵐ/((1 + z)(1 + z + … + zᵐ⁻¹)), como serie de potencias
  const inv = a => { const b = Array(N).fill(0); b[0] = 1 / a[0]; for (let n = 1; n < N; n++) { let s = 0; for (let k = 1; k <= n; k++) s += (a[k] || 0) * b[n - k]; b[n] = -s / a[0]; } return b; }, uno = Array.from({ length: N }, (_, n) => n % 2 ? -1 : 1), d = Array(N).fill(0); d[0] = 1;
  for (let n = 1; n < N; n++) d[n] -= 3 * uno[n - 1]; for (const m of [p, q, r]) { const g = inv(Array(m).fill(1)); for (let n = m; n < N; n++) for (let k = 0; k <= n - m; k++) d[n] += uno[k] * g[n - m - k]; } return inv(d).map(Math.round);
}
/** Límite de (número de elementos de longitud ≤ n)^(1/n): 1 en la esfera y en el plano, mayor que 1 en el plano hiperbólico. */
export function razon(p, q, r) {
  if (curvatura(p, q, r) >= 0) return 1; const f = z => 1 - 3 * z / (1 + z) + [p, q, r].reduce((s, m) => s + z ** m * (1 - z) / ((1 + z) * (1 - z ** m)), 0); let a = 0, b = 1 / 1.05; while (f(b) > 0) b = (b + 1) / 2; for (let i = 0; i < 80; i++) { const c = (a + b) / 2; f(c) > 0 ? a = c : b = c; } return 2 / (a + b);
}

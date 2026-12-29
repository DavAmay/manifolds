// Regiones de una superficie encerradas por una curva cerrada simple del dominio, y áreas con signo en la esfera.
import { punto, cruz } from './vec.js';
import { nodosGauss } from './numerico.js';
import { curvaturasEn } from './curvatura.js';

/** Arco parabólico de P a Q con punto de control M: t ↦ [u, v, u', v', u'', v''], con t entre 0 y 1. */
export const arco = (P, M, Q) => t => { const s = 1 - t, r = []; for (const i of [0, 1]) r[i] = s * s * P[i] + 2 * s * t * M[i] + t * t * Q[i]; for (const i of [0, 1]) r[2 + i] = 2 * (s * (M[i] - P[i]) + t * (Q[i] - M[i])); for (const i of [0, 1]) r[4 + i] = 2 * (P[i] - 2 * M[i] + Q[i]); return r; };
export const areaPlana = P => { let s = 0; for (let i = 0; i < P.length; i++) { const [a, b] = P[i], [c, d] = P[(i + 1) % P.length]; s += a * d - b * c; } return s / 2; };
const lado = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
/** ¿Es simple el polígono P? Compara todos los pares de lados que no son vecinos. */
export function esSimple(P) {
  const n = P.length; for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) { if (!i && j === n - 1) continue; const a = P[i], b = P[i + 1], c = P[j], d = P[(j + 1) % n]; if (lado(a, b, c) * lado(a, b, d) <= 0 && lado(c, d, a) * lado(c, d, b) <= 0) return false; } return true;
}
/** Malla del interior del polígono simple P: tiras entre las ordenadas de sus vértices, cortadas en trapecios de tamaño (hu, hv) como mucho. */
export function mallar(P, hu, hv) {
  const n = P.length, vs = [...new Set(P.map(p => p[1]))].sort((a, b) => a - b), Y = [], uv = [], idx = [];
  vs.forEach((v, i) => { if (i) { const a = vs[i - 1], k = Math.max(1, Math.ceil((v - a) / hv)); for (let j = 1; j < k; j++) Y.push(a + (v - a) * j / k); } Y.push(v); });
  for (let i = 0; i + 1 < Y.length; i++) {
    const a = Y[i], b = Y[i + 1], m = (a + b) / 2, C = []; if (b - a < 1e-9) continue;
    for (let k = 0; k < n; k++) { const p = P[k], q = P[(k + 1) % n]; if ((p[1] < m) === (q[1] < m)) continue; const x = y => p[0] + (y - p[1]) / (q[1] - p[1]) * (q[0] - p[0]); C.push([x(a), x(b), x(m)]); }
    C.sort((r, s) => r[2] - s[2]);
    for (let k = 0; k + 1 < C.length; k += 2) { const l = C[k], r = C[k + 1], c = Math.max(1, Math.ceil(Math.max(r[0] - l[0], r[1] - l[1]) / hu)), o = uv.length / 2; for (let j = 0; j <= c; j++) { const t = j / c, z = o + 2 * j; uv.push(l[0] + t * (r[0] - l[0]), a, l[1] + t * (r[1] - l[1]), b); if (j < c) idx.push(z, z + 2, z + 3, z, z + 3, z + 1); } }
  }
  return { uv: Float32Array.from(uv), idx: Uint32Array.from(idx), n: uv.length / 2 };
}
/** ∬ K dA y área de la región que rodean los arcos L. Se integra en los segmentos que van de O a cada punto del borde: por la fórmula
 *  de Green el resultado es correcto aunque algunos se salgan de la región, siempre que no se salgan del dominio. */
export function integrarRegion(S, L, O, n = 4) {
  const us = [], vs = [], w = [], R = [...nodosGauss(0, .5), ...nodosGauss(.5, 1)];
  for (const c of L) for (let i = 0; i < n; i++) for (const [t, p] of nodosGauss(i / n, (i + 1) / n)) { const [u, v, a, b] = c(t), x = u - O[0], y = v - O[1], J = x * b - y * a; for (const [r, q] of R) { us.push(O[0] + r * x); vs.push(O[1] + r * y); w.push(p * q * r * J); } }
  const { K, da } = curvaturasEn(S, Float64Array.from(us), Float64Array.from(vs)); let k = 0, A = 0; w.forEach((p, i) => { k += p * da[i] * K[i]; A += p * da[i]; }); return { K: k, area: A };
}

/** Área con signo del triángulo de la esfera unidad con vértices a, b, c. */
export const areaTriangulo = (a, b, c) => 2 * Math.atan2(punto(cruz(a, b), c), 1 + punto(a, b) + punto(b, c) + punto(c, a));
/** Área con signo de la imagen de una malla cuyos vértices tienen normales nor: partes positiva y negativa por separado. */
export function areaImagen(nor, idx) {
  let mas = 0, menos = 0; const v = i => { const k = 3 * i, x = nor[k], y = nor[k + 1], z = nor[k + 2], l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
  for (let k = 0; k < idx.length; k += 3) { if (idx[k] === idx[k + 1] || idx[k + 1] === idx[k + 2] || idx[k] === idx[k + 2]) continue; const A = areaTriangulo(v(idx[k]), v(idx[k + 1]), v(idx[k + 2])); if (A > 0) mas += A; else menos += A; }
  return { mas, menos, total: mas + menos };
}

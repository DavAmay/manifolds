// Retículos del plano y el grupo modular SL(2, Z), que actúa en el semiplano H por τ ↦ (aτ + b)/(cτ + d).
import { mas, resta } from './vec.js';
const PI = Math.PI;

/** Lleva τ al dominio fundamental |Re τ| ≤ 1/2, |τ| ≥ 1. Devuelve τ' y la matriz [[a, b], [c, d]] con τ' = (aτ + b)/(cτ + d). */
export function reducir([x, y]) {
  let M = [[1, 0], [0, 1]]; const pasos = [[x, y]]; for (let i = 0; i < 60; i++) { const n = Math.round(x); if (n) { x -= n; M = [[M[0][0] - n * M[1][0], M[0][1] - n * M[1][1]], M[1]]; pasos.push([x, y]); } const m = x * x + y * y; if (m >= 1 - 1e-12) break; [x, y] = [-x / m, y / m]; M = [[-M[1][0], -M[1][1]], M[0]]; pasos.push([x, y]); } return { t: [x, y], M, pasos };
}
/** Celda de Voronoi del origen en el retículo Z + Zτ. */
export function celda(t) { let P = [[-9, -9], [9, -9], [9, 9], [-9, 9]]; const N = []; for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) if (i || j) N.push([i + j * t[0], j * t[1]]); N.sort((a, b) => Math.hypot(...a) - Math.hypot(...b)); for (const n of N.slice(0, 40)) { const c = (n[0] ** 2 + n[1] ** 2) / 2; P = P.flatMap((a, i) => { const b = P[(i + 1) % P.length], x = c - a[0] * n[0] - a[1] * n[1], y = c - b[0] * n[0] - b[1] * n[1], o = x >= 0 ? [a] : []; if (x * y < 0) o.push(mas(a, x / (x - y), resta(b, a))); return o; }); } return P; }
/** Imágenes de los bordes del dominio fundamental por los elementos de SL(2, Z) que caen en la ventana |x| ≤ X. */
export function teselado(X, max = 60) {
  const L = [], mcd = (a, b) => b ? mcd(b, a % b) : Math.abs(a), borde = [...Array.from({ length: 24 }, (_, i) => [.5, Math.sqrt(3) / 2 + (1 - i / 24) ** 3 * 7]), ...Array.from({ length: 25 }, (_, i) => [Math.cos(PI / 3 + PI / 3 * i / 24), Math.sin(PI / 3 + PI / 3 * i / 24)])];
  for (let c = 0; c * c <= max; c++) for (let d = -8; d <= 8; d++) { if (mcd(c, d) !== 1 || c * c + d * d > max || !c && d !== 1) continue; let a = 1, b = 0; if (c) for (a = 0; a < c; a++) if ((a * d - 1) % c === 0) { b = (a * d - 1) / c; break; } for (let n = -Math.ceil(X) - 2; n <= X + 2; n++) { const Q = borde.map(([x, y]) => { const u = a * x + b, w = c * x + d, m = w * w + c * c * y * y; return [(u * w + a * c * y * y) / m + n, y / m]; }); if (Q.some(q => Math.abs(q[0]) < X && q[1] > .02)) L.push(...Q, null); } } return L;
}

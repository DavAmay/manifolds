// Puntos de una superficie cerrada que tienen una normal dada, con el signo de K.
// La superficie es S_h = Φ_h(S), con S = {F = 0} y Φ_h(q) = q + h W(q) e, un difeomorfismo de R³. En S_h la normal es dΦ⁻ᵀ∇F,
// y los puntos con N = ±ν son los puntos críticos en S de la altura H(q) = ⟨Φ_h(q), ν⟩.
import { cruz, unit, punto, norma, resta, ortogonal } from './vec.js';

/** Hessianas como [xx, yy, zz, xy, xz, yz]. */
const aplica = (H, v) => [H[0] * v[0] + H[3] * v[1] + H[4] * v[2], H[3] * v[0] + H[1] * v[1] + H[5] * v[2], H[4] * v[0] + H[5] * v[1] + H[2] * v[2]];
export const esferaF = ([x, y, z]) => ({ f: x * x + y * y + z * z - 1, g: [2 * x, 2 * y, 2 * z], H: [2, 2, 2, 0, 0, 0] });
export const toroF = (R, r) => ([x, y, z]) => {
  const p = Math.hypot(x, y) || 1e-9, c = x / p, s = y / p, k = 2 * R / p;
  return { f: (p - R) ** 2 + z * z - r * r, g: [2 * (p - R) * c, 2 * (p - R) * s, 2 * z], H: [2 - k * s * s, 2 - k * c * c, 2, k * c * s, 0, 0] };
};
/** Dos asas: f² + a z² = b, con f = x² − x⁴ − y². */
export const dobleF = (a, b) => ([x, y, z]) => {
  const f = x * x - x ** 4 - y * y, p = 2 * x - 4 * x ** 3, q = -2 * y;
  return { f: f * f + a * z * z - b, g: [2 * f * p, 2 * f * q, 2 * a * z], H: [2 * p * p + 2 * f * (2 - 12 * x * x), 2 * q * q - 4 * f, 2 * a, 2 * p * q, 0, 0] };
};
/** Bulto de Gauss centrado en c, con un peso para cada eje. */
export const bulto = (m, c, k) => q => {
  const d = resta(q, c), a = d.map((x, i) => -2 * k[i] * x), w = m * Math.exp(-(k[0] * d[0] ** 2 + k[1] * d[1] ** 2 + k[2] * d[2] ** 2));
  return { f: w, g: a.map(x => w * x), H: [w * (a[0] * a[0] - 2 * k[0]), w * (a[1] * a[1] - 2 * k[1]), w * (a[2] * a[2] - 2 * k[2]), w * a[0] * a[1], w * a[0] * a[2], w * a[1] * a[2]] };
};
export const silla = m => ([x, y]) => ({ f: m * (x * x - y * y), g: [2 * m * x, -2 * m * y, 0], H: [2 * m, -2 * m, 0, 0, 0, 0] });

/** Resuelve un sistema 4×4 por eliminación con pivote; null si es singular. */
function resuelve(A, b) {
  const n = 4, M = A.map((f, i) => [...f, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let i = c + 1; i < n; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i; if (Math.abs(M[p][c]) < 1e-14) return null; if (p !== c) [M[p], M[c]] = [M[c], M[p]];
    for (let i = c + 1; i < n; i++) { const k = M[i][c] / M[c][c]; if (k) for (let j = c; j <= n; j++) M[i][j] -= k * M[c][j]; }
  }
  const x = new Array(n); for (let i = n - 1; i >= 0; i--) { let s = M[i][n]; for (let j = i + 1; j < n; j++) s -= M[i][j] * x[j]; x[i] = s / M[i][i]; } return x;
}

export class Cerrada {
  /** base: {pos, idx} de S; F, W: funciones que devuelven valor, gradiente y hessiana; e: dirección en la que se empuja. */
  constructor({ F, W, e, base }) { this.F = F; this.W = W; this.e = e; this.n = base.pos.length / 3; this.q = Float64Array.from(base.pos); this.idx = base.idx; this.g = new Float64Array(3 * this.n); this.poner(0); }
  imagen(q) { return q.map((x, i) => x + this.h * this.W(q).f * this.e[i]); }
  /** Normal, sin normalizar, de S_h en Φ_h(q). */
  normal(q, g = this.F(q).g, w = this.W(q).g) { const k = this.h * punto(this.e, g) / (1 + this.h * punto(w, this.e)); return g.map((x, i) => x - k * w[i]); }
  /** Curvatura de Gauss de S_h en Φ_h(q): la hessiana de la altura H en T_qS, dividida entre el cuadrado del área que dΦ_h da a una base ortonormal. */
  K(q) {
    const F = this.F(q), W = this.W(q), n = unit(this.normal(q, F.g, W.g)), h = this.h, en = h * punto(this.e, n), gH = n.map((x, i) => x + en * W.g[i]), l = punto(gH, F.g) / punto(F.g, F.g), A = F.H.map((x, i) => en * W.H[i] - l * x);
    const u = unit(F.g), a = ortogonal(u), b = cruz(u, a), d = v => v.map((x, i) => x + h * punto(W.g, v) * this.e[i]), Aa = aplica(A, a), Ab = aplica(A, b), ar = norma(cruz(d(a), d(b)));
    return (punto(a, Aa) * punto(b, Ab) - punto(a, Ab) ** 2) / (ar * ar);
  }
  poner(h) {
    if (h === this.h) return this; this.h = h; const { n, q } = this; this.pos = new Float32Array(3 * n); this.nor = new Float32Array(3 * n); this.cur = new Float64Array(n);
    for (let i = 0; i < n; i++) { const x = [q[3 * i], q[3 * i + 1], q[3 * i + 2]], y = this.imagen(x), m = unit(this.normal(x)); for (let j = 0; j < 3; j++) { this.pos[3 * i + j] = y[j]; this.nor[3 * i + j] = m[j]; } this.cur[i] = this.K(x); }
    return this;
  }
  /** Punto crítico de ⟨Φ_h, ν⟩ en S al que se llega desde q con el método de Newton, o null. */
  critico(q, nu) {
    const en = this.h * punto(this.e, nu); let l = null;
    for (let i = 0; i < 24; i++) {
      const F = this.F(q), W = this.W(q), g = nu.map((x, j) => x + en * W.g[j]); if (l === null) l = punto(g, F.g) / punto(F.g, F.g); const r = [...g.map((x, j) => l * F.g[j] - x), -F.f]; if (i && Math.hypot(...r) < 1e-12) return q;
      const A = F.H.map((x, j) => en * W.H[j] - l * x), d = resuelve([[A[0], A[3], A[4], -F.g[0]], [A[3], A[1], A[5], -F.g[1]], [A[4], A[5], A[2], -F.g[2]], [...F.g, 0]], r); if (!d) return null;
      const t = Math.min(1, .35 / (Math.hypot(d[0], d[1], d[2]) + 1e-12)); q = q.map((x, j) => x + t * d[j]); l += t * d[3]; if (!Number.isFinite(l)) return null;
    }
    return null;
  }
  /** Los puntos con N = ν, cada uno con el valor de K. Se sale de todos los triángulos cuya imagen esférica queda cerca de ν. */
  con(nu) {
    const { nor: N, idx: I, q: Q } = this, S = [];
    for (let k = 0; k < I.length; k += 3) {
      const a = 3 * I[k], b = 3 * I[k + 1], c = 3 * I[k + 2]; if (Math.max(N[a] * nu[0] + N[a + 1] * nu[1] + N[a + 2] * nu[2], N[b] * nu[0] + N[b + 1] * nu[1] + N[b + 2] * nu[2], N[c] * nu[0] + N[c + 1] * nu[1] + N[c + 2] * nu[2]) < .7) continue;
      const m = [0, 1, 2].map(j => (N[a + j] + N[b + j] + N[c + j]) / 3), r = Math.max(...[a, b, c].map(i => Math.hypot(N[i] - m[0], N[i + 1] - m[1], N[i + 2] - m[2]))); if (Math.hypot(nu[0] - m[0], nu[1] - m[1], nu[2] - m[2]) > 1.25 * r + .002) continue;
      const q = this.critico([0, 1, 2].map(j => (Q[a + j] + Q[b + j] + Q[c + j]) / 3), nu); if (!q || punto(this.normal(q), nu) <= 0 || S.some(s => norma(resta(s.q, q)) < 1e-6)) continue; S.push({ q, p: this.imagen(q), K: this.K(q) }); if (S.length > 24) break;
    }
    return S;
  }
  /** Lleva q a S = {F = 0} siguiendo el gradiente. */
  pega(q) { for (let i = 0; i < 3; i++) { const F = this.F(q), k = F.f / punto(F.g, F.g); q = q.map((x, j) => x - k * F.g[j]); } return q; }
  /** Las curvas con K = 0, como lista de puntos de S separadas por null, su imagen en S_h y su imagen por la aplicación de Gauss. */
  parabolica(paso = .012) {
    const { idx: I, cur: K, q: Q, n } = this, corte = new Map(), une = new Map(), v = i => [Q[3 * i], Q[3 * i + 1], Q[3 * i + 2]];
    const halla = (a, b) => { // punto de la arista a-b con K = 0, afinado con el método de Illinois
      if (a > b) [a, b] = [b, a]; const k = a * n + b; if (!corte.has(k)) { let x = v(a), y = v(b), f = K[a], g = K[b], z, l = 0; const m = 1e-4 * (Math.abs(f) + Math.abs(g)); for (let i = 0; i < 12; i++) { const s = f / (f - g); z = this.pega(x.map((c, j) => c + s * (y[j] - c))); const w = this.K(z); if (Math.abs(w) < m) break; if ((w < 0) === (f < 0)) { x = z; f = w; if (l === 1) g /= 2; l = 1; } else { y = z; g = w; if (l === -1) f /= 2; l = -1; } } corte.set(k, z); } return k;
    };
    const ata = (a, b) => { for (const [x, y] of [[a, b], [b, a]]) { const l = une.get(x); if (l) l.push(y); else une.set(x, [y]); } };
    for (let k = 0; k < I.length; k += 3) { const c = []; for (let j = 0; j < 3; j++) { const a = I[k + j], b = I[k + (j + 1) % 3]; if (a !== b && (K[a] < 0) !== (K[b] < 0)) c.push(halla(a, b)); } if (c.length === 2 && c[0] !== c[1]) ata(...c); }
    const C = [], visto = new Set(), lejos = (p, q) => !q || norma(resta(p, q)) > paso;
    for (const e of [...[...une.keys()].filter(k => une.get(k).length === 1), ...une.keys()]) { // sigue cada curva de arista en arista y salta los puntos demasiado juntos
      if (visto.has(e)) continue; const L = []; let a = e, ant = null;
      while (a !== undefined) { visto.add(a); const p = corte.get(a); if (lejos(p, L[L.length - 1])) L.push(p); const s = une.get(a).find(b => b !== ant && !visto.has(b)); if (s === undefined && ant !== e && une.get(a).includes(e)) L.push(corte.get(e)); ant = a; a = s; }
      if (L.length > 4) { if (C.length) C.push(null); C.push(...L); }
    }
    return { S: C, P: C.map(q => q && this.imagen(q)), N: C.map(q => q && unit(this.normal(q))) };
  }
}

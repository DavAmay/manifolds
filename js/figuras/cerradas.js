// Superficies cerradas de género 0, 1 y 2 que se pueden deformar. Las usan figuras de los capítulos 3 y 4.
import { Superficie, indices } from '../motor/superficies.js';
import { Implicita } from '../motor/implicitas.js';
import { Cerrada, esferaF, toroF, dobleF, bulto, silla } from '../motor/grado.js';
import { unit, resta, norma, cruz, punto, TAU } from '../motor/vec.js';
import { PI } from './comun.js';

const malla = (f, D, nu, nv) => ({ pos: new Superficie(f, { u: D[0], v: D[1] }).malla(nu, nv).pos, idx: indices(nu, nv) }), DV = [.62, .028], CEN = unit([1, -.55, .3]);
// ---------- triangulaciones gruesas ----------
/** Icosaedro con cada cara dividida en n² triángulos y proyectado desde el centro. */
function icosaedro(n) {
  const f = (1 + Math.sqrt(5)) / 2, V = []; for (const a of [-1, 1]) for (const b of [-f, f]) V.push([0, a, b], [a, b, 0], [b, 0, a]);
  const T = [], d = (p, q) => norma(resta(p, q)); for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) { const [a, b, c] = [V[i], V[j], V[k]]; if (Math.max(d(a, b), d(b, c), d(a, c)) < 2.1) T.push(punto(cruz(a, b), c) > 0 ? [a, b, c] : [a, c, b]); }
  const L = []; for (const [a, b, c] of T) { const p = (i, j) => a.map((x, k) => x + (i * (b[k] - x) + j * (c[k] - x)) / n); for (let i = 0; i < n; i++) for (let j = 0; i + j < n; j++) { L.push([p(i, j), p(i + 1, j), p(i, j + 1)]); if (i + j < n - 1) L.push([p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)]); } } return [[unit, L]];
}
const cuadros = (a, b, h) => { const L = []; for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const p = (x, y) => h(i + x, j + y); L.push([p(0, 0), p(1, 0), p(1, 1)], [p(0, 0), p(1, 1), p(0, 1)]); } return L; };
/** Las dos asas: cuatro trozos, z ≥ 0 o z ≤ 0 y x ≥ 0 o x ≤ 0. En cada uno, rayos desde el centro del agujero hasta el borde exterior o hasta x = 0. */
function dobleRed(n) {
  const [a, b] = DV, c = Math.SQRT1_2, B = Math.sqrt(b), y0 = Math.sqrt(B), t0 = Math.atan2(y0, -c), f = (x, y) => x * x - x ** 4 - y * y, busca = (t, m, z) => { let p = m, q = z; const g = r => f(c + r * Math.cos(t), r * Math.sin(t)); const v = z > .5 ? -B : B; for (let i = 0; i < 50; i++) { const h = (p + q) / 2; if (g(h) > v) p = h; else q = h; } return (p + q) / 2; };
  const rayo = t => { t = ((t % TAU) + TAU) % TAU; const r1 = busca(t, 0, .45), frente = t > t0 - 1e-9 && t < TAU - t0 + 1e-9; return [r1, frente ? -c / Math.cos(t) : busca(t, r1, 1.2)]; }, ang = i => { const g = 30 * i / n; return g <= 150 ? g / 150 * t0 : g <= 210 ? t0 + (g - 150) / 60 * (TAU - 2 * t0) : TAU - t0 + (g - 210) / 150 * t0; };
  const carta = (sx, sz) => ([t, s]) => { const [r1, r2] = rayo(t), r = r1 + s * (r2 - r1), x = c + r * Math.cos(t), y = r * Math.sin(t), q = f(x, y); return [sx * x, y, sz * Math.sqrt(Math.max(0, (b - q * q) / a))]; };
  return [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, z]) => [carta(x, z), cuadros(12 * n, n + 1, (i, j) => [ang(i), (1 - Math.cos(PI * j / (n + 1))) / 2])]);
}

/** g: género; base: malla de la superficie sin deformar; red(n): triangulación gruesa, como lista de [función, triángulos de su dominio]; nu: dirección con la que se abre la figura «grado». */
export const CERRADAS = {
  esfera: { n: 'Esfera', g: 0, F: esferaF, W: bulto(-.72, CEN, [1.9, 1.9, 4.2]), e: CEN, base: () => malla('(sin(u) cos(v), sin(u) sin(v), cos(u))', [[0, PI], [0, TAU]], 72, 108), red: icosaedro, r: 1.35, nu: unit([1, -.42, .42]) },
  toro: { n: 'Toro', g: 1, F: toroF(1.25, .55), W: silla(.17), e: [0, 0, 1], base: () => malla('((5/4 + 11/20 cos(u)) cos(v), (5/4 + 11/20 cos(u)) sin(v), 11/20 sin(u))', [[0, TAU], [0, TAU]], 60, 120), red: n => [[([u, v]) => [(1.25 + .55 * Math.cos(u)) * Math.cos(v), (1.25 + .55 * Math.cos(u)) * Math.sin(v), .55 * Math.sin(u)], cuadros(2 * n + 1, 4 * n + 2, (i, j) => [TAU * i / (2 * n + 1), TAU * j / (4 * n + 2)])]], r: 2, el: .55, nu: unit([.12, -.3, 1]) },
  doble: { n: 'Género dos', g: 2, F: dobleF(...DV), W: silla(.36), e: [0, 0, 1], base: () => new Implicita(`(x^2 - x^4 - y^2)^2 + ${DV[0]} z^2 - ${DV[1]}`, { caja: [[-1.12, 1.12], [-.7, .7], [-.25, .25]] }).malla(0, 40), red: dobleRed, r: 1.2, h0: .45, k: .12, az: -1.15, el: .85, nu: unit([.2, -.45, .85]) }
};
/** La superficie u deformada con el parámetro h entre 0 y 1. Cada figura guarda las suyas en hechas. */
export const cerrada = (hechas, u, h) => { const o = CERRADAS[u], S = hechas[u] ||= new Cerrada({ F: o.F, W: o.W, e: o.e, base: o.base() }); return S.poner((o.h0 || 0) + (1 - (o.h0 || 0)) * h); };
/** Malla coloreada con el signo de K: rojo donde es positiva y azul donde es negativa. */
export const mallaCerrada = (S, o) => ({ pos: S.pos, nor: S.nor, idx: S.idx, uv: new Float32Array(2 * S.n), esc: Float32Array.from(S.cur, k => .62 * Math.tanh((o.k || 1.2) * k)) });
/** Vértices, aristas y triángulos de una red. Dos aristas son la misma si tienen los mismos extremos y el mismo punto medio. */
export function cuenta(red) {
  const V = [], A = new Map(), F = [], donde = new Map(), clave = p => p.map(x => Math.round(x * 1e5) + 0).join();
  for (const [f, L] of red) for (const t of L) { const ids = t.map(q => { const p = f(q), k = clave(p); if (!donde.has(k)) { donde.set(k, V.length); V.push(p); } return donde.get(k); }); F.push(ids); t.forEach((p, i) => { const q = t[(i + 1) % 3], m = clave(f(p.map((x, j) => (x + q[j]) / 2))); A.set([Math.min(ids[i], ids[(i + 1) % 3]), Math.max(ids[i], ids[(i + 1) % 3]), m].join(), s => f(p.map((x, j) => x + s * (q[j] - x)))); }); }
  return { V, A: [...A.values()], F };
}

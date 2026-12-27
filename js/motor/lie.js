// Integración de las ecuaciones de Frenet en el grupo de movimientos rígidos SE(3).
//
// El triedro móvil es una curva g(s) = (F(s), p(s)) en SE(3), con F = [t n b] en SO(3).
// Las ecuaciones de Frenet junto con p' = t dicen que g^{-1} g' = xi(s), donde
//     xi = ( Omega, e1 ),   Omega = velocidad angular en el triedro.
// Con la convención de do Carmo (n' = -k t - tau b, b' = tau n) la velocidad angular es
//     w = (-tau, 0, k):   F' = F [w]_x .
// Se avanza con g_{j+1} = g_j exp(M_j), M_j = desarrollo de Magnus de orden 4. Cada paso es
// un elemento del grupo, así que t, n, b siguen siendo ortonormales por construcción,
// y si k y tau son constantes la hélice sale exacta.

import { cruz, por, punto, suma, mas } from './vec.js';

/** exp: se(3) -> SE(3), con w (rotación) y v (traslación). Devuelve {R: filas, p}. */
export function expSE3(w, v) {
  const th2 = punto(w, w), th = Math.sqrt(th2);
  let A, B, C; // sin(th)/th, (1-cos th)/th², (th - sin th)/th³
  if (th < 1e-4) { A = 1 - th2 / 6; B = 0.5 - th2 / 24; C = 1 / 6 - th2 / 120; }
  else { A = Math.sin(th) / th; B = (1 - Math.cos(th)) / th2; C = (1 - A) / th2; }
  const [x, y, z] = w;
  const R = [
    [1 - B * (y * y + z * z), -A * z + B * x * y, A * y + B * x * z],
    [A * z + B * x * y, 1 - B * (x * x + z * z), -A * x + B * y * z],
    [-A * y + B * x * z, A * x + B * y * z, 1 - B * (x * x + y * y)]
  ];
  const wv = cruz(w, v), wwv = cruz(w, wv);
  const p = [v[0] + B * wv[0] + C * wwv[0], v[1] + B * wv[1] + C * wwv[1], v[2] + B * wv[2] + C * wwv[2]];
  return { R, p };
}
/** Corchete de se(3): [(w1,v1),(w2,v2)] = (w1 x w2, w1 x v2 - w2 x v1). */
export const corchete = (a, b) => ({ w: cruz(a.w, b.w), v: mas(cruz(a.w, b.v), -1, cruz(b.w, a.v)) });

/** g = {F:[t,n,b] (columnas como vectores), p}. Producto g·h con h = expSE3(...). */
export function componer(g, h) {
  const [t, n, b] = g.F, R = h.R;
  const col = j => [0, 1, 2].map(i => t[i] * R[0][j] + n[i] * R[1][j] + b[i] * R[2][j]);
  return { F: [col(0), col(1), col(2)], p: [0, 1, 2].map(i => g.p[i] + t[i] * h.p[0] + n[i] * h.p[1] + b[i] * h.p[2]) };
}

const R3 = Math.sqrt(3) / 6;
/** Curva con curvatura k(s) y torsión tau(s) (signo de do Carmo) desde el triedro g0. */
export function integrarFrenet(k, tau, s0, s1, pasos, g0 = { F: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], p: [0, 0, 0] }) {
  const h = (s1 - s0) / pasos, sal = [{ s: s0, ...g0 }];
  let g = g0;
  const xi = s => ({ w: [-tau(s), 0, k(s)], v: [1, 0, 0] });
  for (let j = 0; j < pasos; j++) {
    const s = s0 + j * h, A1 = xi(s + h * (0.5 - R3)), A2 = xi(s + h * (0.5 + R3)), c = corchete(A1, A2);
    // g' = g xi  =>  M = h/2 (A1+A2) + (sqrt3/12) h² [A1, A2]
    const q = Math.sqrt(3) / 12 * h * h;
    const w = mas(por(h / 2, suma(A1.w, A2.w)), q, c.w), v = mas(por(h / 2, suma(A1.v, A2.v)), q, c.v);
    g = componer(g, expSE3(w, v));
    sal.push({ s: s + h, ...g });
  }
  return sal;
}

/** Desviación máxima de F respecto de SO(3): |F^T F - I|. */
export function defectoOrtonormal(F) {
  let m = 0;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) m = Math.max(m, Math.abs(punto(F[i], F[j]) - (i === j ? 1 : 0)));
  return m;
}

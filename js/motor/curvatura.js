// La aplicación de Gauss en un punto: el operador −dN, sus valores y direcciones propias, y las curvas que
// siguen en cada punto una dirección tangente (líneas de curvatura, curvas asintóticas, trayectorias).
// Todo parte de s = S.en(u, v), que trae x_u, x_v, N y los coeficientes E, F, G, e, f, g calculados con jets.
import { cruz, punto, norma, por, unit } from './vec.js';

/** Vector tangente a·x_u + b·x_v. */
export const tangente = (s, a, b) => [0, 1, 2].map(i => a * s.xu[i] + b * s.xv[i]);
/** Coordenadas (a, b) de un vector tangente w en la base {x_u, x_v}. */
export const coordenadas = (s, w) => { const p = punto(w, s.xu), q = punto(w, s.xv), D = s.E * s.G - s.F * s.F; return [(s.G * p - s.F * q) / D, (s.E * q - s.F * p) / D]; };

/** Operador de forma. sg = ±1 elige la orientación, N = sg · x_u∧x_v / |x_u∧x_v|.
 *  Las direcciones principales son unitarias, e2 = N∧e1, y cumplen dN(e_i) = −k_i e_i con k1 ≥ k2. */
export function forma(s, sg = 1) {
  const { E, F, G } = s, D = E * G - F * F, r = Math.sqrt(D), N = por(sg, s.N), e = sg * s.e, f = sg * s.f, g = sg * s.g, u1 = por(1 / Math.sqrt(E), s.xu), u2 = cruz(N, u1);
  // matriz simétrica de II en la base ortonormal {u1, u2}
  const a = e / E, b = sg * (E * f - F * e) / (E * r), c = (E * E * g - 2 * E * F * f + F * F * e) / (E * D), H = (a + c) / 2, d = Math.hypot((a - c) / 2, b), th = d > 0 ? .5 * Math.atan2(2 * b, a - c) : 0, C = Math.cos(th), S = Math.sin(th);
  const e1 = [0, 1, 2].map(i => C * u1[i] + S * u2[i]), e2 = cruz(N, e1), k1 = H + d, k2 = H - d, m = Math.max(Math.abs(k1), Math.abs(k2)), W = { s, N, e, f, g, k1, k2, H, K: k1 * k2, e1, e2, u1, u2, d, m };
  /** Matriz de −dN en la base {x_u, x_v}: su columna j son las coordenadas de −N_u o de −N_v. */
  W.A = [[(e * G - f * F) / D, (f * G - g * F) / D], [(f * E - e * F) / D, (g * E - f * F) / D]];
  W.en = t => [0, 1, 2].map(i => Math.cos(t) * e1[i] + Math.sin(t) * e2[i]);          // vector unitario a ángulo t de e1
  W.II = (v, w = v) => k1 * punto(v, e1) * punto(w, e1) + k2 * punto(v, e2) * punto(w, e2);
  W.kn = t => k1 * Math.cos(t) ** 2 + k2 * Math.sin(t) ** 2;                            // fórmula de Euler
  W.dN = v => { const p = -k1 * punto(v, e1), q = -k2 * punto(v, e2); return [0, 1, 2].map(i => p * e1[i] + q * e2[i]); };
  /** Dirección conjugada de v: la perpendicular a dN(v) dentro del plano tangente. null si dN(v) = 0. */
  W.conjugada = v => { const n = W.dN(v); return norma(n) > 1e-9 * (m || 1) * norma(v) ? unit(cruz(N, n)) : null; };
  return W;
}
/** Tipo de punto, con una tolerancia relativa al tamaño de las curvaturas (escala: 1/longitud típica). */
export function tipo(W, escala = 1, tol = 1e-6) { const e = tol * escala; if (W.m < e) return 'plano'; const x = Math.min(Math.abs(W.k1), Math.abs(W.k2)); return x < tol * Math.max(W.m, escala) ? 'parabolico' : W.k1 * W.k2 > 0 ? 'eliptico' : 'hiperbolico'; }
/** Ángulo, medido desde e1, de las direcciones asintóticas: ±θ0. null donde K > 0. */
export const anguloAsintotico = W => W.k1 < 0 || W.k2 > 0 ? null : Math.atan2(Math.sqrt(Math.max(0, W.k1)), Math.sqrt(Math.max(0, -W.k2)));

/** Campos de direcciones listos para `seguir`: devuelven un vector tangente (su signo no importa) o null donde no hay dirección definida. */
export const CAMPOS = {
  principal: (i, tol = 1e-7) => s => { const W = forma(s); return W.d > tol * (1 + W.m) ? W['e' + i] : null; },
  asintotica: sg => s => { const W = forma(s), t = anguloAsintotico(W); return t === null || W.m < 1e-9 ? null : W.en(sg * t); },
  /** la curva que corta a las líneas de la primera familia con un ángulo constante */
  oblicua: t => s => { const W = forma(s); return W.d > 1e-7 * (1 + W.m) ? W.en(t) : null; }
};

/** Curva que pasa por q0 y es tangente en cada punto a dir(s, u, v). Avanza por longitud de arco, con Runge-Kutta 4, hacia los dos lados.
 *  D: rectángulo del dominio; cierra: qué parámetros son periódicos. Devuelve la lista ordenada de puntos [u, v]; en .i0 está el índice de q0
 *  y .cerrada dice si la curva vuelve a q0. */
export function seguir(S, q0, dir, { h = .02, n = 400, D = [S.u, S.v], cierra = [S.cierraU, S.cierraV], ambos = true, para } = {}) {
  const dentro = q => D.every(([a, b], i) => cierra[i] || (q[i] >= a && q[i] <= b)), x0 = S.punto(...q0);
  const vel = (q, ref) => { const s = S.en(q[0], q[1]); if (!s.N) return null; let w = dir(s, q[0], q[1]); if (!w) return null; const l = norma(w); if (!(l > 1e-12)) return null; w = por((ref && punto(w, ref) < 0 ? -1 : 1) / l, w); return { w, c: coordenadas(s, w) }; };
  const ini = vel(q0, null), sal = [q0.slice()]; sal.i0 = 0; sal.cerrada = false; if (!ini) return sal;
  /** Un paso de longitud k desde q, con el sentido de ref. */
  const paso = (q, ref, k) => { const a = vel(q, ref); if (!a) return null; const mueve = (v, r) => [q[0] + r * v.c[0], q[1] + r * v.c[1]], b = vel(mueve(a, k / 2), a.w), c = b && vel(mueve(b, k / 2), b.w), d = c && vel(mueve(c, k), c.w); if (!d) return null; const z = [0, 1].map(j => q[j] + k / 6 * (a.c[j] + 2 * b.c[j] + 2 * c.c[j] + d.c[j])); return Number.isFinite(z[0] + z[1]) ? { z, w: d.w } : null; };
  /** Fracción del paso q → z con la que se llega al borde del rectángulo. */
  const borde = (q, z) => { let t = 1; D.forEach(([m, M], j) => { if (cierra[j]) return; const e = z[j] - q[j]; if (z[j] < m) t = Math.min(t, (m - q[j]) / e); else if (z[j] > M) t = Math.min(t, (M - q[j]) / e); }); return t; };
  const lado = sg => {
    const L = []; let q = q0.slice(), ref = por(sg, ini.w);
    for (let i = 0; i < n; i++) {
      const p = paso(q, ref, h); if (!p) break;
      if (!dentro(p.z)) { let k = h * borde(q, p.z); for (let j = 0; j < 4 && k > 1e-9; j++) { const r = paso(q, ref, k * 1.0001); if (!r || dentro(r.z)) break; k *= borde(q, r.z) * 1.0001; } const r = k > 1e-7 * h && paso(q, ref, k); if (r) L.push(r.z.map((x, j) => cierra[j] ? x : Math.min(D[j][1], Math.max(D[j][0], x)))); break; }
      ref = p.w; q = p.z; L.push(q); if (para?.(q)) break;
      if (sg > 0 && i > 8) { const y = S.punto(...q), e = Math.hypot(y[0] - x0[0], y[1] - x0[1], y[2] - x0[2]); if (e < .75 * h && punto(p.w, ini.w) > .9) { L.cerrada = true; break; } }
    }
    return L;
  };
  const A = lado(1); if (A.cerrada) { const P = [q0.slice(), ...A]; P.i0 = 0; P.cerrada = true; return P; } if (!ambos) { const P = [q0.slice(), ...A]; P.i0 = 0; P.cerrada = false; return P; }
  const B = lado(-1), P = [...B.reverse(), q0.slice(), ...A]; P.i0 = B.length; P.cerrada = false; return P;
}
/** Imagen por S de una lista de puntos del dominio (null corta). */
export function subir(S, q) { const us = Float64Array.from(q, x => x ? x[0] : 0), vs = Float64Array.from(q, x => x ? x[1] : 0); if (!q.length) return []; const r = S.c1.evaluar(q.length, [us, vs], S.params); return q.map((x, i) => x && [r[0][i], r[1][i], r[2][i]]); }

/** Curvaturas K y H, y elemento de área |x_u∧x_v|, en todos los nodos de una malla de S (la que devuelve S.malla). */
export function curvaturas(S, M) { const n = M.n, us = new Float64Array(n), vs = new Float64Array(n); for (let i = 0; i < n; i++) { us[i] = M.uv[2 * i]; vs[i] = M.uv[2 * i + 1]; } return curvaturasEn(S, us, vs); }
export function curvaturasEn(S, us, vs) {
  const n = us.length, da = new Float64Array(n);
  const R = S.c2.evaluar(n, [us, vs], S.params), Z = S.c2.paso, A = S.c2.alg, K = new Float64Array(n), H = new Float64Array(n), ind = [A.de(1, 0), A.de(0, 1), A.de(2, 0), A.de(1, 1), A.de(0, 2)];
  for (let i = 0; i < n; i++) {
    const [a, b, c, d, e] = ind.map((q, j) => { const m = j === 2 || j === 4 ? 2 : 1; return [m * R[0][q * Z + i], m * R[1][q * Z + i], m * R[2][q * Z + i]]; }), w = cruz(a, b), W = punto(w, w); da[i] = Math.sqrt(W); if (!(W > 1e-18)) { K[i] = H[i] = NaN; continue; }
    const E = punto(a, a), F = punto(a, b), G = punto(b, b), L = punto(w, c), M1 = punto(w, d), N1 = punto(w, e); K[i] = (L * N1 - M1 * M1) / (W * W); H[i] = (L * G - 2 * M1 * F + N1 * E) / (2 * W * Math.sqrt(W));
  }
  return { K, H, da };
}

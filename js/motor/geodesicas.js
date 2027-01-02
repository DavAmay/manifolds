// Geometría intrínseca: símbolos de Christoffel, curvatura a partir de E, F, G, transporte paralelo, geodésicas,
// aplicación exponencial y triángulos geodésicos.
// Las geodésicas se integran en R³, sobre la superficie F = 0, porque ahí no hay polos ni cambios de carta:
//   x'' = −(Hess F(x', x') / |grad F|²) grad F,     y'' + K y = 0,  y(0) = 0,  y'(0) = 1,
// donde y = √G es la distancia entre rayos vecinos en coordenadas polares geodésicas.
import { Cinta } from './cinta.js';
import { analizar, componentes } from './expresion.js';
import { cruz, punto, norma, por, mas, unit, resta } from './vec.js';

/** Símbolos de Christoffel a partir de s = S.en(u, v): {g1: [Γ¹₁₁, Γ¹₁₂, Γ¹₂₂], g2: [Γ²₁₁, Γ²₁₂, Γ²₂₂]}. */
export function christoffel(s) {
  const D = s.E * s.G - s.F * s.F, R = [s.xuu, s.xuv, s.xvv].map(w => { const p = punto(w, s.xu), q = punto(w, s.xv); return [(s.G * p - s.F * q) / D, (s.E * q - s.F * p) / D]; });
  return { g1: R.map(r => r[0]), g2: R.map(r => r[1]) };
}

/** Métrica dada por tres fórmulas «(E, F, G)» en u, v. Todo se calcula con derivadas exactas de E, F y G, sin ninguna superficie. */
export class Metrica {
  constructor(fuente, { vars = ['u', 'v'], params = {} } = {}) { this.params = { ...params }; const L = Object.keys(params); this.c = new Cinta(componentes(fuente, [...vars, ...L]), vars, 2, L); }
  poner(p) { Object.assign(this.params, p); return this; }
  en(u, v) {
    const r = this.c.evaluar(1, [u, v], this.params), Z = this.c.paso, A = this.c.alg, d = (k, i, j) => r[k][A.de(i, j) * Z] * (i === 2 || j === 2 ? 2 : 1), [E, F, G] = [0, 1, 2].map(k => d(k, 0, 0)), [Eu, Fu, Gu] = [0, 1, 2].map(k => d(k, 1, 0)), [Ev, Fv, Gv] = [0, 1, 2].map(k => d(k, 0, 1)), D = E * G - F * F;
    const P = [[Eu / 2, Fu - Ev / 2], [Ev / 2, Gu / 2], [Fv - Gu / 2, Gv / 2]].map(([p, q]) => [(G * p - F * q) / D, (E * q - F * p) / D]);
    // fórmula de Brioschi
    const a = -d(0, 0, 2) / 2 + d(1, 1, 1) - d(2, 2, 0) / 2, det = (x, y, z) => punto(cruz(x, y), z), K = (det([a, Eu / 2, Fu - Ev / 2], [Fv - Gu / 2, E, F], [Gv / 2, F, G]) - det([0, Ev / 2, Gu / 2], [Ev / 2, E, F], [Gu / 2, F, G])) / (D * D);
    return { E, F, G, D, Eu, Ev, Fu, Fv, Gu, Gv, g1: P.map(r => r[0]), g2: P.map(r => r[1]), K };
  }
}

/** Mueve la terna (x_u, x_v, N) y el punto x con las ecuaciones de la terna, en línea recta desde q0 hasta q1 en el dominio.
 *  dat(u, v) da {E, F, G, g1, g2, e, f, g}. Estado: {x, a: x_u, b: x_v, n: N}. */
export function moverTerna(dat, q0, q1, st, n = 40) {
  const [du, dv] = [q1[0] - q0[0], q1[1] - q0[1]], z0 = [...st.x, ...st.a, ...st.b, ...st.n], f = (t, z) => {
    const m = dat(q0[0] + t * du, q0[1] + t * dv), D = m.E * m.G - m.F * m.F, x = z.slice(3, 6), y = z.slice(6, 9), N = z.slice(9, 12), com = (p, q, r) => [0, 1, 2].map(i => p * x[i] + q * y[i] + r * N[i]);
    const xuu = com(m.g1[0], m.g2[0], m.e), xuv = com(m.g1[1], m.g2[1], m.f), xvv = com(m.g1[2], m.g2[2], m.g), Nu = com((m.f * m.F - m.e * m.G) / D, (m.e * m.F - m.f * m.E) / D, 0), Nv = com((m.g * m.F - m.f * m.G) / D, (m.f * m.F - m.g * m.E) / D, 0);
    return [x, xuu, xuv, Nu].flatMap((p, i) => p.map((v, j) => du * v + dv * [y, xuv, xvv, Nv][i][j]));
  };
  const h = 1 / n, L = [z0]; let z = z0; const ax = (k, b) => z.map((v, i) => v + k * b[i]);
  for (let i = 0; i < n; i++) { const t = i * h, a = f(t, z), b = f(t + h / 2, ax(h / 2, a)), c = f(t + h / 2, ax(h / 2, b)), d = f(t + h, ax(h, c)); z = z.map((v, j) => v + h / 6 * (a[j] + 2 * b[j] + 2 * c[j] + d[j])); L.push(z); }
  return { x: z.slice(0, 3), a: z.slice(3, 6), b: z.slice(6, 9), n: z.slice(9, 12), camino: L.map(v => v.slice(0, 3)) };
}

/** Curva t ↦ x(c(t)) de la superficie S. c(t) = [u, v, u', v', u'', v'']. Devuelve punto, velocidad, aceleración, normal, rapidez,
 *  base {T, N∧T} y curvaturas normal y geodésica. sg cambia la orientación. */
export function enCurva(S, c, t, sg = 1) {
  const [u, v, a, b, aa, bb] = c(t), s = S.en(u, v), d = [0, 1, 2].map(i => a * s.xu[i] + b * s.xv[i]), dd = [0, 1, 2].map(i => a * a * s.xuu[i] + 2 * a * b * s.xuv[i] + b * b * s.xvv[i] + aa * s.xu[i] + bb * s.xv[i]), r = norma(d), N = por(sg, s.N), T = por(1 / r, d), V = cruz(N, T);
  return { s, x: s.x, d, dd, r, N, T, V, kn: punto(dd, N) / (r * r), kg: punto(dd, V) / (r * r) };
}
/** Transporte paralelo a lo largo de la curva. El vector paralelo forma con T el ángulo φ, con φ' = −k_g |α'|. Se integra con Simpson.
 *  Devuelve los n+1 puntos con .giro = ∫ k_g ds desde a, y .w(φ0) = vector paralelo unitario que en t = a forma con T el ángulo φ0;
 *  .p y .h son el punto y el ángulo de la tangente en el desarrollo de la curva sobre el plano. */
export function transportar(S, c, a, b, n = 200, sg = 1) {
  const h = (b - a) / n, L = []; let g = 0, p = [0, 0], y = enCurva(S, c, a, sg); const pon = y => { y.giro = g; y.p = p; y.w = f => { const q = f - y.giro; return [0, 1, 2].map(i => Math.cos(q) * y.T[i] + Math.sin(q) * y.V[i]); }; L.push(y); }; pon(y);
  for (let i = 1; i <= n; i++) {
    const m = enCurva(S, c, a + (i - .5) * h, sg), z = enCurva(S, c, a + i * h, sg), k = [y, m, z].map(o => o.kg * o.r), g1 = g + h * (5 * k[0] + 8 * k[1] - k[2]) / 24, g2 = g + h * (k[0] + 4 * k[1] + k[2]) / 6, q = [[y.r, g], [m.r, g1], [z.r, g2]];
    p = [0, 1].map(j => { const f = q.map(([r, t]) => r * (j ? Math.sin(t) : Math.cos(t))); return p[j] + h * (f[0] + 4 * f[1] + f[2]) / 6; }); g = g2; y = z; pon(y);
  }
  return L;
}

/** Superficie de nivel F(x, y, z) = 0 orientada por N = sg · grad F/|grad F|. */
export class Nivel {
  constructor(fuente, { params = {}, sg = 1 } = {}) { this.params = { ...params }; this.sg = sg; const L = Object.keys(params), e = analizar(fuente, ['x', 'y', 'z', ...L]); this.c = new Cinta([e.op === 'ec' ? { op: '-', a: e.a, b: e.b } : e], ['x', 'y', 'z'], 2, L); const A = this.c.alg; this.i = [A.de(1, 0, 0), A.de(0, 1, 0), A.de(0, 0, 1), A.de(2, 0, 0), A.de(0, 2, 0), A.de(0, 0, 2), A.de(1, 1, 0), A.de(1, 0, 1), A.de(0, 1, 1)]; }
  poner(p) { Object.assign(this.params, p); return this; }
  /** f, gradiente y hessiana de m puntos dados por tres vectores de coordenadas. */
  jets(m, X) { const [r] = this.c.evaluar(m, X, this.params), Z = this.c.paso; return { r, o: this.i.map(q => q * Z) }; }
  en(x) {
    const { r, o } = this.jets(1, x), g = [r[o[0]], r[o[1]], r[o[2]]], [a, b, c] = [2 * r[o[3]], 2 * r[o[4]], 2 * r[o[5]]], h = r[o[6]], k = r[o[7]], l = r[o[8]], G2 = punto(g, g), Hv = v => [a * v[0] + h * v[1] + k * v[2], h * v[0] + b * v[1] + l * v[2], k * v[0] + l * v[1] + c * v[2]];
    const K = (g[0] * g[0] * (b * c - l * l) + g[1] * g[1] * (a * c - k * k) + g[2] * g[2] * (a * b - h * h) + 2 * (g[0] * g[1] * (k * l - h * c) + g[0] * g[2] * (h * l - b * k) + g[1] * g[2] * (h * k - a * l))) / (G2 * G2), N = por(this.sg / Math.sqrt(G2), g);
    return { f: r[0], g, N, K, II: (v, w = v) => -this.sg * punto(Hv(v), w) / Math.sqrt(G2), Hv, G2 };
  }
  /** Punto de la superficie más cercano, por Newton en la dirección del gradiente. */
  pegar(x, n = 4) { for (let i = 0; i < n; i++) { const e = this.en(x); x = mas(x, -e.f / e.G2, e.g); } return x; }
  /** Base ortonormal positiva {e1, e2} del plano tangente en x; e1 es la proyección de `dir`. */
  marco(x, dir = [1, 0, 0]) { const { N } = this.en(x); let e = mas(dir, -punto(dir, N), N); if (norma(e) < 1e-6) { dir = Math.abs(N[0]) < .7 ? [1, 0, 0] : [0, 1, 0]; e = mas(dir, -punto(dir, N), N); } e = unit(e); return [e, cruz(N, e)]; }

  /** m geodésicas a la vez, con Runge-Kutta 4 de n pasos. X: puntos de salida; W: velocidades unitarias; L: longitudes (una lista, o un número para todas).
   *  Devuelve, para cada paso j y cada geodésica i, el punto x(i, j), la velocidad w(i, j), y = √G e y'. */
  lanzar(X, W, L, n = 60) {
    const m = X.length, T = 8 * m, z = new Float64Array(T), out = new Float64Array((n + 1) * T), h = Float64Array.from(X, (_, i) => (typeof L === 'number' ? L : L[i]) / n), c = [0, 1, 2].map(() => new Float64Array(m)), k = [0, 1, 2, 3].map(() => new Float64Array(T)), t = new Float64Array(T);
    for (let i = 0; i < m; i++) { for (let j = 0; j < 3; j++) { z[j * m + i] = X[i][j]; z[(3 + j) * m + i] = W[i][j]; } z[7 * m + i] = 1; } out.set(z, 0);
    const f = (z, d) => {
      for (let j = 0; j < 3; j++) c[j].set(z.subarray(j * m, (j + 1) * m)); const { r, o } = this.jets(m, c);
      for (let i = 0; i < m; i++) {
        const x = r[o[0] + i], y = r[o[1] + i], q = r[o[2] + i], a = 2 * r[o[3] + i], b = 2 * r[o[4] + i], e = 2 * r[o[5] + i], hh = r[o[6] + i], kk = r[o[7] + i], l = r[o[8] + i], u = z[3 * m + i], v = z[4 * m + i], w = z[5 * m + i], G2 = x * x + y * y + q * q, A = -(a * u * u + b * v * v + e * w * w + 2 * (hh * u * v + kk * u * w + l * v * w)) / G2;
        const K = (x * x * (b * e - l * l) + y * y * (a * e - kk * kk) + q * q * (a * b - hh * hh) + 2 * (x * y * (kk * l - hh * e) + x * q * (hh * l - b * kk) + y * q * (hh * kk - a * l))) / (G2 * G2);
        d[i] = u; d[m + i] = v; d[2 * m + i] = w; d[3 * m + i] = A * x; d[4 * m + i] = A * y; d[5 * m + i] = A * q; d[6 * m + i] = z[7 * m + i]; d[7 * m + i] = -K * z[6 * m + i];
      }
    };
    const paso = (q, s) => { for (let j = 0; j < 8; j++) for (let i = 0; i < m; i++) t[j * m + i] = z[j * m + i] + s * h[i] * q[j * m + i]; return t; };
    for (let j = 1; j <= n; j++) {
      f(z, k[0]); f(paso(k[0], .5), k[1]); f(paso(k[1], .5), k[2]); f(paso(k[2], 1), k[3]); for (let q = 0; q < 8; q++) for (let i = 0; i < m; i++) { const p = q * m + i; z[p] += h[i] / 6 * (k[0][p] + 2 * k[1][p] + 2 * k[2][p] + k[3][p]); }
      for (let q = 0; q < 3; q++) c[q].set(z.subarray(q * m, (q + 1) * m)); const { r, o } = this.jets(m, c); // vuelta a la superficie y al plano tangente
      for (let i = 0; i < m; i++) { const g = [r[o[0] + i], r[o[1] + i], r[o[2] + i]], G2 = punto(g, g), s = r[i] / G2; let w = [z[3 * m + i], z[4 * m + i], z[5 * m + i]]; w = unit(mas(w, -punto(w, g) / G2, g)); for (let q = 0; q < 3; q++) { z[q * m + i] -= s * g[q]; z[(3 + q) * m + i] = w[q]; } }
      out.set(z, j * T);
    }
    const v = (q, i, j) => { const p = j * T + i; return [out[p + q * m], out[p + (q + 1) * m], out[p + (q + 2) * m]]; };
    return { n, m, h, x: (i, j) => v(0, i, j), w: (i, j) => v(3, i, j), y: (i, j) => out[j * T + 6 * m + i], dy: (i, j) => out[j * T + 7 * m + i], linea: (i, a = 0, b = n) => { const R = []; for (let j = a; j <= b; j++) R.push(v(0, i, j)); return R; } };
  }
  /** Una sola geodésica: lista de puntos con .w, .y y .dy en el extremo. */
  geodesica(x, w, L, n = 120) { const G = this.lanzar([x], [w], L, n), R = G.linea(0); R.w = G.w(0, n); R.y = G.y(0, n); R.dy = G.dy(0, n); R.G = G; return R; }
  /** Coordenadas polares geodésicas alrededor de p: nt rayos de longitud r. .ang[i] es el ángulo del rayo i, medido desde e1. */
  polares(p, r, nt = 72, nr = 40, [e1, e2] = this.marco(p)) { const ang = Array.from({ length: nt }, (_, i) => 2 * Math.PI * i / nt), D = this.lanzar(ang.map(() => p), ang.map(t => [0, 1, 2].map(j => Math.cos(t) * e1[j] + Math.sin(t) * e2[j])), r, nr); D.ang = ang; D.r = r; D.e = [e1, e2]; return D; }
  /** Geodésica de p a cada punto de Q, por el método de Newton: el error en la dirección de la geodésica corrige la longitud,
   *  y el error perpendicular, dividido entre √G, corrige el ángulo. W0, L0: valores iniciales; si faltan, los de la cuerda.
   *  p puede ser una lista con un punto de salida para cada punto de Q. errores: la distancia que le falta a cada una. */
  unir(p, Q, W0, L0, n = 40, it = 12) {
    const varios = Array.isArray(p[0]), P = varios ? p : Q.map(() => p), N1 = varios ? null : this.en(p).N, N = P.map(x => N1 || this.en(x).N); W0 ||= Q.map((q, i) => resta(q, P[i])); L0 ||= Q.map((q, i) => norma(resta(q, P[i])));
    let W = W0.map((w, i) => unit(mas(w, -punto(w, N[i]), N[i]))), L = L0.slice(), G, e, errores;
    for (let k = 0; k < it; k++) {
      G = this.lanzar(P, W, L, n); e = 0; errores = []; const D = Q.map((q, i) => { const x = G.x(i, n), t = G.w(i, n), d = resta(q, x), v = cruz(this.en(x).N, t); errores.push(norma(d)); e = Math.max(e, errores[i]); return [punto(d, t), punto(d, v), G.y(i, n)]; }); if (e < 1e-10 || !Number.isFinite(e) || k === it - 1) break;
      W = W.map((w, i) => { let a = D[i][1] / (Math.abs(D[i][2]) > .05 ? D[i][2] : .05 * (D[i][2] < 0 ? -1 : 1)); a = Math.max(-.6, Math.min(.6, a)); const v = cruz(N[i], w); return unit([0, 1, 2].map(j => Math.cos(a) * w[j] + Math.sin(a) * v[j])); }); L = L.map((l, i) => Math.max(.02 * l, l + Math.max(-.5 * l, Math.min(.5 * l, D[i][0]))));
    }
    return { W, L, G, error: e, errores };
  }
  /** Geodésicas de p a cada punto de Q con longitud menor que R, de la más corta a la más larga: [{w, l, y, dy}], con w la velocidad de salida, y = √G e y' al llegar.
   *  Se busca en una red de rayos que salen de p dónde pasan cerca de q, y cada candidato se corrige con Newton. */
  caminos(p, Q, R, { nt = 72, nr = 36, n = 40, it = 9 } = {}) {
    const D = this.polares(p, R, nt, nr), h = R / nr, tol = 1.3 * Math.hypot(h / 2, R * Math.PI / nt), X = []; for (let i = 0; i < nt; i++) { X.push([]); for (let j = 0; j <= nr; j++) X[i].push(D.x(i, j)); }
    const de = [], W = [], L = [], W1 = X.map((_, i) => D.w(i, 0));
    Q.forEach((q, k) => {
      const d0 = norma(resta(q, p)); if (d0 < 1e-9) return; if (d0 < 3 * h) { de.push(k); W.push(resta(q, p)); L.push(d0); }
      const E = X.map(r => r.map(x => Math.hypot(x[0] - q[0], x[1] - q[1], x[2] - q[2])));
      for (let i = 0; i < nt; i++) for (let j = 2; j <= nr; j++) { const e = E[i][j]; if (e > tol) continue; let min = true; for (let a = -1; a <= 1 && min; a++) for (let b = -1; b <= 1; b++) if ((a || b) && j + b <= nr) { const z = E[(i + a + nt) % nt][j + b]; if (z < e || z === e && (a < 0 || !a && b < 0)) { min = false; break; } } if (min) { de.push(k); W.push(W1[i]); L.push(j * h); } }
    });
    const S = Q.map(() => []); if (!de.length) return S; const r = this.unir(p, de.map(k => Q[k]), W, L, n, it);
    de.forEach((k, i) => { const c = { w: r.W[i], l: r.L[i], y: r.G.y(i, n), dy: r.G.dy(i, n) }; if (r.errores[i] < 1e-5 && c.l < 1.02 * R && !S[k].some(z => Math.abs(z.l - c.l) < 1e-4 && norma(resta(z.w, c.w)) < 1e-2)) S[k].push(c); });
    Q.forEach((q, k) => { if (norma(resta(q, p)) < 1e-9) S[k].push({ w: W1[0], l: 0, y: 0, dy: 1 }); S[k].sort((a, b) => a.l - b.l); }); return S;
  }
}

const angulo = (a, b, N) => Math.atan2(punto(cruz(a, b), N), punto(a, b));
/** Triángulo geodésico de vértices A, B, C (en sentido positivo) sobre el nivel S. Devuelve los lados, los ángulos interiores y ∬ K dA.
 *  La integral se calcula sin usar los ángulos: en coordenadas polares de vértice A, ∬ K √G dρ dθ = ∫ (1 − ∂√G/∂ρ) dθ hasta el lado BC.
 *  antes: resultado anterior, para partir de una solución cercana. n debe ser múltiplo de m, y m, par. */
export function triangulo(S, [A, B, C], antes, n = 40, m = 20) {
  const tira = (p, q, a) => a ? [a.w, a.l] : [resta(q, p), norma(resta(q, p))], une = (p, q, a) => { const [w, l] = tira(p, q, a), r = S.unir(p, [q], [w], [l], n); return { w: r.W[0], l: r.L[0], fin: r.G.w(0, n), P: r.G.linea(0), G: r.G, error: r.error }; };
  const c = une(A, B, antes?.c), a = une(B, C, antes?.a), b = une(A, C, antes?.b), NA = S.en(A).N, NB = S.en(B).N, NC = S.en(C).N, al = angulo(c.w, b.w, NA), be = angulo(a.w, por(-1, c.fin), NB), ga = angulo(por(-1, b.fin), por(-1, a.fin), NC);
  // abanico de geodésicas de A a los puntos de BC
  const k = n / m, Q = Array.from({ length: m + 1 }, (_, i) => a.P[i * k]), V = cruz(NA, c.w), W0 = Q.map((_, i) => { const t = al * i / m; return [0, 1, 2].map(j => Math.cos(t) * c.w[j] + Math.sin(t) * V[j]); }), L0 = Q.map((_, i) => (1 - i / m) * c.l + i / m * b.l);
  const F = S.unir(A, Q, antes?.F?.W || W0, antes?.F?.L || L0, n), th = F.W.map(w => angulo(c.w, w, NA)), dy = F.W.map((_, i) => F.G.dy(i, n)), y = F.W.map((_, i) => F.G.y(i, n)), ds = a.l / m; let I = 0, area = 0; // sector: ∫ √G dρ a lo largo de cada rayo
  const sector = F.W.map((_, i) => { let s = 0; for (let j = 0; j <= n; j++) s += (j % n ? (j % 2 ? 4 : 2) : 1) * F.G.y(i, j); return s * F.L[i] / (3 * n); });
  // θ'(s) = ⟨x'(s), N∧T⟩/√G; la integral en s se hace con la regla de Simpson
  const g = Q.map((q, i) => { const t = F.G.w(i, n), v = cruz(S.en(q).N, t), xs = a.G.w(0, i * k); return punto(xs, v) / y[i]; });
  for (let i = 0; i <= m; i++) { const p = ds / 3 * (i % m ? (i % 2 ? 4 : 2) : 1) * g[i]; I += p * (1 - dy[i]); area += p * sector[i]; }
  return { A, B, C, a, b, c, ang: [al, be, ga], K: I, area, F, th, error: Math.max(a.error, b.error, c.error, F.error) };
}

// Superficies parametrizadas x: U -> R^3 y su primera forma fundamental.
import { componentes, aTeX } from './expresion.js';
import { Cinta } from './cinta.js';
import { cruz, punto, norma, por } from './vec.js';
import { T } from '../idioma/idioma.js';

export class Superficie {
  /** fuente: "(cos(u) sin(v), sin(u) sin(v), cos(v))"
   *  op: {vars:['u','v'], u:[a,b], v:[c,d], params, cierraU, cierraV} */
  constructor(fuente, op = {}) {
    this.vars = op.vars || ['u', 'v'];
    this.u = (op.u || [0, 1]).slice(); this.v = (op.v || [0, 1]).slice();
    this.params = { ...(op.params || {}) };
    this.cierraU = !!op.cierraU; this.cierraV = !!op.cierraV;
    this.arbol = componentes(fuente, [...this.vars, ...Object.keys(this.params)]);
    if (this.arbol.length !== 3) throw new Error(T('Una superficie necesita tres componentes.'));
    const libres = Object.keys(this.params);
    this.c1 = new Cinta(this.arbol, this.vars, 1, libres);
    this.c2 = new Cinta(this.arbol, this.vars, 2, libres);
  }
  tex(op) { return aTeX({ op: 'vec', xs: this.arbol }, op); }
  poner(p) { Object.assign(this.params, p); return this; }

  punto(u, v) { const r = this.c1.evaluar(1, [u, v], this.params); return [r[0][0], r[1][0], r[2][0]]; }

  /** x, x_u, x_v, segundas derivadas, N y los coeficientes E, F, G (y e, f, g con el signo de N). */
  en(u, v) {
    const r = this.c2.evaluar(1, [u, v], this.params), N = this.c2.paso, A = this.c2.alg;
    const c = (i, j, w) => { const q = A.de(i, j); return [r[0][q * N] * w, r[1][q * N] * w, r[2][q * N] * w]; };
    const x = c(0, 0, 1), xu = c(1, 0, 1), xv = c(0, 1, 1), xuu = c(2, 0, 2), xuv = c(1, 1, 1), xvv = c(0, 2, 2);
    const w = cruz(xu, xv), a = norma(w), n = a > 1e-14 ? por(1 / a, w) : null;
    const E = punto(xu, xu), F = punto(xu, xv), G = punto(xv, xv);
    const s = { u, v, x, xu, xv, xuu, xuv, xvv, N: n, area: a, E, F, G };
    if (n) {
      s.e = punto(n, xuu); s.f = punto(n, xuv); s.g = punto(n, xvv);
      const D = E * G - F * F; s.K = (s.e * s.g - s.f * s.f) / D; s.H = (s.e * G - 2 * s.f * F + s.g * E) / (2 * D);
    }
    return s;
  }

  /** Malla de (nu+1)x(nv+1) vértices con posición, normal unitaria y coordenadas (u,v). */
  malla(nu = 64, nv = 64, op = {}) {
    const [a, b] = op.u || this.u, [c, d] = op.v || this.v, n = (nu + 1) * (nv + 1);
    const us = new Float64Array(n), vs = new Float64Array(n);
    for (let j = 0, q = 0; j <= nv; j++) for (let i = 0; i <= nu; i++, q++) { us[q] = a + (b - a) * i / nu; vs[q] = c + (d - c) * j / nv; }
    const r = this.c1.evaluar(n, [us, vs], this.params), N = this.c1.paso;
    const pos = op.pos || new Float32Array(3 * n), nor = op.nor || new Float32Array(3 * n), uv = op.uv || new Float32Array(2 * n);
    const mal = [];
    for (let q = 0; q < n; q++) {
      const xu = [r[0][N + q], r[1][N + q], r[2][N + q]], xv = [r[0][2 * N + q], r[1][2 * N + q], r[2][2 * N + q]];
      const w = cruz(xu, xv), l = norma(w);
      for (let j = 0; j < 3; j++) { pos[3 * q + j] = r[j][q]; nor[3 * q + j] = l > 1e-12 ? w[j] / l : 0; }
      if (!(l > 1e-9 * (1 + norma(xu) * norma(xv)))) mal.push(q);
      uv[2 * q] = us[q]; uv[2 * q + 1] = vs[q];
    }
    // donde x_u ∧ x_v = 0 (polos de la carta) se toma la normal de un punto vecino de U
    for (const q of mal) {
      const e = 1e-4, u = us[q] + (us[q] > (a + b) / 2 ? -e : e) * (b - a), v = vs[q] + (vs[q] > (c + d) / 2 ? -e : e) * (d - c);
      const s = this.en(u, v); if (s.N) for (let j = 0; j < 3; j++) nor[3 * q + j] = s.N[j];
    }
    return { pos, nor, uv, nu, nv, n };
  }
  /** Parámetros (u,v) de un punto que mira hacia una cámara {az, el}; si `actual` ya se ve bien, lo respeta. */
  alFrente({ az, el }, centro, radio, actual) {
    const d = [Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el)], nota = (u, v) => { const s = this.en(u, v); return s.N && Number.isFinite(s.x[0] + s.x[1] + s.x[2]) ? punto([s.x[0] - centro[0], s.x[1] - centro[1], s.x[2] - centro[2]], d) / radio + .6 * Math.abs(punto(s.N, d)) : -Infinity; };
    if (actual && nota(...actual) > .55) return actual; let q = null, m = -Infinity; const [a, b] = this.u, [c, e] = this.v;
    for (let i = 3; i < 18; i++) for (let j = 3; j < 18; j++) { const u = a + (b - a) * (i + .37) / 21, v = c + (e - c) * (j + .37) / 21, n = nota(u, v); if (n > m) { m = n; q = [u, v]; } } return q || actual || [(a + b) / 2, (c + e) / 2];
  }
  /** Área de x(R): integral de |x_u ∧ x_v| = sqrt(EG - F²) con Gauss-Legendre de 5x5 nodos por celda. */
  area(op = {}) {
    const [a, b] = op.u || this.u, [c, d] = op.v || this.v, m = op.n || 24;
    const gx = [-0.9061798459386640, -0.5384693101056831, 0, 0.5384693101056831, 0.9061798459386640], gw = [0.2369268850561891, 0.4786286704993665, 0.5688888888888889, 0.4786286704993665, 0.2369268850561891];
    const M = 5 * m, us = new Float64Array(M * M), vs = new Float64Array(M * M), w = new Float64Array(M * M), hu = (b - a) / m / 2, hv = (d - c) / m / 2;
    for (let i = 0; i < M; i++) for (let j = 0; j < M; j++) { const q = i * M + j; us[q] = a + (2 * ((i / 5) | 0) + 1 + gx[i % 5]) * hu; vs[q] = c + (2 * ((j / 5) | 0) + 1 + gx[j % 5]) * hv; w[q] = gw[i % 5] * gw[j % 5] * hu * hv; }
    const r = this.c1.evaluar(M * M, [us, vs], this.params), N = this.c1.paso; let A = 0;
    for (let q = 0; q < M * M; q++) A += w[q] * norma(cruz([r[0][N + q], r[1][N + q], r[2][N + q]], [r[0][2 * N + q], r[1][2 * N + q], r[2][2 * N + q]]));
    return A;
  }
}

/** Triángulos de una malla rectangular. */
export function indices(nu, nv) {
  const idx = new Uint32Array(6 * nu * nv); let q = 0;
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx[q++] = a; idx[q++] = b; idx[q++] = d; idx[q++] = a; idx[q++] = d; idx[q++] = c; }
  return idx;
}
/** Ejes de la elipse I_p = 1 en el plano (u,v): donde la métrica mide 1. */
export function elipseMetrica(E, F, G) {
  const m = (E + G) / 2, d = Math.hypot((E - G) / 2, F), l1 = m + d, l2 = m - d, th = 0.5 * Math.atan2(2 * F, E - G);
  return { a: 1 / Math.sqrt(l1), b: 1 / Math.sqrt(l2), th }; // semieje a en la dirección th, b en la ortogonal
}

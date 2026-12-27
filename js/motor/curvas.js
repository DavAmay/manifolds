// Curvas parametrizadas alpha: I -> R^3 (o R^2, con tercera coordenada nula).
// Todo sale de los jets de la fórmula; el signo de la torsión es el de do Carmo: b' = tau n.
import { componentes, aTeX, analizar } from './expresion.js';
import { Cinta } from './cinta.js';
import { cruz, punto, norma, por, unit, resta, mas, det } from './vec.js';
import { nodosGauss } from './numerico.js';
import { T } from '../idioma/idioma.js';

const CERO = { op: 'num', v: 0 };

export class Curva {
  /** fuente: "(a cos(t), a sin(t), b t)"; op: {param, dominio, params:{a:1}, cerrada, orden} */
  constructor(fuente, op = {}) {
    this.param = op.param || 't';
    this.params = { ...(op.params || {}) };
    this.dominio = (op.dominio || [0, 1]).slice();
    this.cerrada = !!op.cerrada;
    this.fuente = fuente;
    this.arbol = componentes(fuente, [this.param, ...Object.keys(this.params)]);
    this.plana = this.arbol.length === 2;
    if (this.arbol.length < 2 || this.arbol.length > 3) throw new Error(T('Una curva necesita dos o tres componentes.'));
    this.comp = this.plana ? [...this.arbol, CERO] : this.arbol;
    const libres = Object.keys(this.params);
    this.c1 = new Cinta(this.comp, [this.param], 1, libres);
    this.c4 = new Cinta(this.comp, [this.param], 4, libres);
  }
  tex(op) { return aTeX({ op: 'vec', xs: this.arbol }, op); }
  poner(params) { Object.assign(this.params, params); this._arco = null; return this; }

  /** Derivadas 0..orden en t. Devuelve [alpha, alpha', alpha'', ...] sin factoriales. */
  jet(t, orden = 3) {
    const r = this.c4.evaluar(1, [t], this.params), N = this.c4.paso, F = [1, 1, 2, 6, 24], sal = [];
    for (let m = 0; m <= orden; m++) sal.push([r[0][m * N] * F[m], r[1][m * N] * F[m], r[2][m * N] * F[m]]);
    return sal;
  }
  en(t) { return this.jet(t, 0)[0]; }
  /** n puntos (y velocidades) en ts: Float64Array. */
  lote(ts, conVelocidad = false) {
    const r = this.c1.evaluar(ts.length, [ts], this.params), N = this.c1.paso, n = ts.length;
    const p = new Float64Array(3 * n), v = conVelocidad ? new Float64Array(3 * n) : null;
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { p[3 * i + j] = r[j][i]; if (v) v[3 * i + j] = r[j][N + i]; }
    return conVelocidad ? { p, v } : p;
  }
  puntos(n = 400, a = this.dominio[0], b = this.dominio[1]) {
    const ts = new Float64Array(n); for (let i = 0; i < n; i++) ts[i] = a + (b - a) * i / (n - 1);
    return this.lote(ts);
  }

  /** Aparato de Frenet en t (parámetro cualquiera). Los campos valen null donde no están definidos. */
  frenet(t) {
    const [p, d1, d2, d3, d4] = this.jet(t, 4), v = norma(d1);
    const r = { t, p, d1, d2, d3, d4, rapidez: v, T: null, N: null, B: null, k: null, tau: null };
    if (!(v > 1e-12)) return r;
    r.T = por(1 / v, d1);
    const c = cruz(d1, d2), nc = norma(c);
    r.k = nc / v ** 3;
    if (this.plana) { r.kSigno = c[2] / v ** 3; }
    if (nc > 1e-10 * v ** 3) {
      r.B = por(1 / nc, c); r.N = cruz(r.B, r.T);
      r.tau = -punto(c, d3) / (nc * nc);
    }
    return r;
  }
  /** Curvatura con signo de una curva plana, y su derivada respecto del arco. */
  curvaturaPlana(t) {
    const [, a, b, c] = this.jet(t, 3), v2 = a[0] * a[0] + a[1] * a[1], v = Math.sqrt(v2);
    const w = a[0] * b[1] - a[1] * b[0], w1 = a[0] * c[1] - a[1] * c[0], vv = a[0] * b[0] + a[1] * b[1];
    const k = w / v ** 3;
    return { k, dk: (w1 / v ** 3 - 3 * w * vv / v ** 5) / v, v, T: [a[0] / v, a[1] / v, 0], N: [-a[1] / v, a[0] / v, 0] };
  }

  // ---- longitud de arco ----
  tablaArco(n = 256) {
    if (this._arco && this._arco.n === n) return this._arco;
    const [a, b] = this.dominio, ts = new Float64Array(5 * n), ws = new Float64Array(5 * n);
    for (let i = 0; i < n; i++) nodosGauss(a + (b - a) * i / n, a + (b - a) * (i + 1) / n).forEach(([x, w], j) => { ts[5 * i + j] = x; ws[5 * i + j] = w; });
    const { v } = this.lote(ts, true), S = new Float64Array(n + 1);
    for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < 5; j++) { const q = 5 * i + j; s += ws[q] * Math.hypot(v[3 * q], v[3 * q + 1], v[3 * q + 2]); } S[i + 1] = S[i] + s; }
    return this._arco = { n, S, total: S[n] };
  }
  longitud() { return this.tablaArco().total; }
  /** s(t): longitud desde el inicio del dominio. */
  arco(t) {
    const { n, S } = this.tablaArco(), [a, b] = this.dominio;
    const i = Math.min(n - 1, Math.max(0, Math.floor((t - a) / (b - a) * n))), ti = a + (b - a) * i / n;
    let s = S[i]; for (const [x, w] of nodosGauss(ti, t)) s += w * norma(this.jet(x, 1)[1]);
    return s;
  }
  /** t(s): inversa de la longitud de arco (tabla y Newton). */
  tDeArco(s) {
    const { n, S, total } = this.tablaArco(), [a, b] = this.dominio;
    if (s <= 0) return a; if (s >= total) return b;
    let lo = 0, hi = n; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m] <= s) lo = m; else hi = m; }
    let t = a + (b - a) * (lo + (s - S[lo]) / (S[hi] - S[lo] || 1)) / n;
    for (let i = 0; i < 4; i++) { const v = norma(this.jet(t, 1)[1]); if (v < 1e-9) break; const dt = (s - this.arco(t)) / v; t += dt; if (Math.abs(dt) < 1e-13) break; }
    return Math.min(b, Math.max(a, t));
  }
  /** Centro de curvatura de una curva plana (evoluta), con curvatura con signo. */
  evoluta(t) { const { k, N } = this.curvaturaPlana(t), p = this.en(t); return Math.abs(k) < 1e-9 ? null : mas(p, 1 / k, N); }
  /** Índice de rotación: vueltas netas de la tangente, (1/2π)∮ k ds. */
  indiceRotacion(n = 2000) {
    const ts = new Float64Array(n + 1), [a, b] = this.dominio; for (let i = 0; i <= n; i++) ts[i] = a + (b - a) * i / n;
    const { v } = this.lote(ts, true); let th = 0;
    for (let i = 0; i < n; i++) { const x = v[3 * i], y = v[3 * i + 1], X = v[3 * i + 3], Y = v[3 * i + 4]; th += Math.atan2(x * Y - y * X, x * X + y * Y); }
    return th / (2 * Math.PI);
  }
  /** Área con signo encerrada por una curva plana cerrada: ½∮(x y' - y x') dt. */
  area(n = 400) {
    const [a, b] = this.dominio, ts = new Float64Array(5 * n), ws = new Float64Array(5 * n);
    for (let i = 0; i < n; i++) nodosGauss(a + (b - a) * i / n, a + (b - a) * (i + 1) / n).forEach(([x, w], j) => { ts[5 * i + j] = x; ws[5 * i + j] = w; });
    const { p, v } = this.lote(ts, true); let A = 0;
    for (let q = 0; q < 5 * n; q++) A += ws[q] * (p[3 * q] * v[3 * q + 1] - p[3 * q + 1] * v[3 * q]) / 2;
    return A;
  }
}

/** Vector de curvatura, circunferencia osculatriz: centro, radio y ejes. */
export function osculatriz(f) {
  if (!f.N || !(f.k > 1e-9)) return null;
  const R = 1 / f.k; return { centro: mas(f.p, R, f.N), radio: R, e1: f.T, e2: f.N };
}
export { analizar, det, resta, unit };

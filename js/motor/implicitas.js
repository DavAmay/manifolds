// Superficies de nivel F(x,y,z) = c por tetraedros marchantes, con los vértices llevados
// a la superficie por Newton a lo largo de grad F (gradiente exacto: jets en 3 variables).
import { analizar, aTeX } from './expresion.js';
import { Cinta } from './cinta.js';

// Descomposición de Kuhn del cubo en 6 tetraedros (vértices del cubo codificados en bits x,y,z)
const TETRAS = [[0, 1, 3, 7], [0, 1, 5, 7], [0, 2, 3, 7], [0, 2, 6, 7], [0, 4, 5, 7], [0, 4, 6, 7]];

export class Implicita {
  constructor(fuente, op = {}) {
    this.params = { ...(op.params || {}) };
    this.caja = op.caja || [[-2, 2], [-2, 2], [-2, 2]];
    const e = analizar(fuente, ['x', 'y', 'z', ...Object.keys(this.params)]);
    this.arbol = e;
    const F = e.op === 'ec' ? { op: '-', a: e.a, b: e.b } : e, libres = Object.keys(this.params);
    this.c0 = new Cinta([F], ['x', 'y', 'z'], 0, libres);
    this.c1 = new Cinta([F], ['x', 'y', 'z'], 1, libres);
  }
  tex(op) { return aTeX(this.arbol, op); }
  poner(p) { Object.assign(this.params, p); return this; }
  /** F y su gradiente en un punto */
  en(p) { const [r] = this.c1.evaluar(1, p, this.params), N = this.c1.paso; return { F: r[0], g: [r[N], r[2 * N], r[3 * N]] }; }

  malla(c = 0, m = 40) {
    const [[x0, x1], [y0, y1], [z0, z1]] = this.caja, n = m + 1, T = n * n * n;
    if (this._m !== m) {
      this._m = m; this.X = new Float64Array(T); this.Y = new Float64Array(T); this.Z = new Float64Array(T);
      let q = 0;
      for (let k = 0; k < n; k++) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++, q++) { this.X[q] = x0 + (x1 - x0) * i / m; this.Y[q] = y0 + (y1 - y0) * j / m; this.Z[q] = z0 + (z1 - z0) * k / m; }
    }
    const { X, Y, Z } = this, f = this.c0.evaluar(T, [X, Y, Z], this.params)[0];
    const pos = [], idx = [], arista = new Map();
    const corte = (a, b) => { // vértice sobre la arista a-b, compartido por los tetraedros vecinos
      if (a > b) { const t = a; a = b; b = t; }
      const llave = a * T + b, y = arista.get(llave); if (y !== undefined) return y;
      const fa = f[a] - c, fb = f[b] - c, t = fa / (fa - fb), id = pos.length / 3;
      pos.push(X[a] + t * (X[b] - X[a]), Y[a] + t * (Y[b] - Y[a]), Z[a] + t * (Z[b] - Z[a])); arista.set(llave, id); return id;
    };
    const tri = (a, b, d) => { if (a !== b && b !== d && a !== d) idx.push(a, b, d); };
    for (let k = 0; k < m; k++) for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) {
      const base = i + n * (j + n * k), V = b => base + (b & 1) + n * ((b >> 1) & 1) + n * n * ((b >> 2) & 1);
      for (const te of TETRAS) {
        const w = te.map(V), den = w.filter(q => f[q] < c), fue = w.filter(q => !(f[q] < c));
        if (den.length === 1) tri(corte(den[0], fue[0]), corte(den[0], fue[1]), corte(den[0], fue[2]));
        else if (den.length === 3) tri(corte(den[0], fue[0]), corte(den[1], fue[0]), corte(den[2], fue[0]));
        else if (den.length === 2) { const A = corte(den[0], fue[0]), B = corte(den[0], fue[1]), C = corte(den[1], fue[1]), D = corte(den[1], fue[0]); tri(A, B, C); tri(A, C, D); }
      }
    }
    return this.proyectar(pos, idx, c, (x1 - x0) / m);
  }
  /** Newton sobre la normal y orientación de los triángulos según grad F. */
  proyectar(pos, idx, c, celda) {
    const n = pos.length / 3, P = [0, 1, 2].map(j => { const a = new Float64Array(n); for (let i = 0; i < n; i++) a[i] = pos[3 * i + j]; return a; });
    const nor = new Float32Array(3 * n), rap = new Float32Array(n), p = new Float32Array(3 * n);
    for (let it = 0; it < 4 && n; it++) {
      const [r] = this.c1.evaluar(n, P, this.params), N = this.c1.paso;
      for (let i = 0; i < n; i++) {
        const a = r[N + i], b = r[2 * N + i], d = r[3 * N + i], g2 = a * a + b * b + d * d, g = Math.sqrt(g2);
        rap[i] = g; if (g > 0) { nor[3 * i] = a / g; nor[3 * i + 1] = b / g; nor[3 * i + 2] = d / g; }
        if (it < 3 && g2 > 1e-10) { let s = (r[i] - c) / g2; const tope = 0.6 * celda / g; s = Math.max(-tope, Math.min(tope, s)); P[0][i] -= s * a; P[1][i] -= s * b; P[2][i] -= s * d; }
      }
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) p[3 * i + j] = P[j][i];
    for (let q = 0; q < idx.length; q += 3) { // antihorario visto desde donde crece F
      const [a, b, d] = [idx[q], idx[q + 1], idx[q + 2]], e = j => p[3 * b + j] - p[3 * a + j], h = j => p[3 * d + j] - p[3 * a + j];
      const m = [e(1) * h(2) - e(2) * h(1), e(2) * h(0) - e(0) * h(2), e(0) * h(1) - e(1) * h(0)];
      if (m[0] * (nor[3 * a] + nor[3 * b] + nor[3 * d]) + m[1] * (nor[3 * a + 1] + nor[3 * b + 1] + nor[3 * d + 1]) + m[2] * (nor[3 * a + 2] + nor[3 * b + 2] + nor[3 * d + 2]) < 0) { idx[q + 1] = d; idx[q + 2] = b; }
    }
    return { pos: p, nor, idx: Uint32Array.from(idx), rapidez: rap, n };
  }
}

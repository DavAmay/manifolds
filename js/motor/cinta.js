// Cinta: evalúa un árbol de expresiones en el álgebra de polinomios de Taylor truncados.
//
// Un «jet» de orden k en d variables es la clase de una función módulo términos de orden k+1:
//     f(p+h) = sum_{|m|<=k} c_m h^m + o(|h|^k),   c_m = D^m f(p) / m!
// Esas clases forman un anillo (producto = convolución truncada) y las funciones elementales
// actúan por composición de series. Así las derivadas salen exactas salvo redondeo:
// no hay diferencias finitas ni un paso h que elegir.
//
// El programa se guarda como lista de instrucciones y cada una recorre un lote de N puntos,
// de modo que una malla de 10^4 vértices con sus derivadas cuesta unos pocos milisegundos.

const cacheAlgebra = new Map();
export function algebra(d, k) {
  const llave = d + ',' + k;
  if (cacheAlgebra.has(llave)) return cacheAlgebra.get(llave);
  const exps = [];
  for (let g = 0; g <= k; g++) (function rec(pref, resto, faltan) {
    if (faltan === 1) { exps.push([...pref, resto]); return; }
    for (let i = resto; i >= 0; i--) rec([...pref, i], resto - i, faltan - 1);
  })([], g, d);
  const indice = new Map(exps.map((e, i) => [e.join(), i]));
  const prod = [];
  exps.forEach((a, i) => exps.forEach((b, j) => {
    const l = indice.get(a.map((x, q) => x + b[q]).join());
    if (l !== undefined) prod.push([i, j, l]);
  }));
  const fact = n => n <= 1 ? 1 : n * fact(n - 1);
  const pesos = exps.map(e => e.reduce((a, x) => a * fact(x), 1));
  const A = { d, k, M: exps.length, exps, indice, prod, pesos, de: (...e) => indice.get(e.join()) };
  cacheAlgebra.set(llave, A);
  return A;
}

const entero = v => Number.isInteger(v) && Math.abs(v) <= 12;

export class Cinta {
  /** raices: árboles; vars: variables que se derivan; libres: parámetros constantes; orden: k */
  constructor(raices, vars, orden = 0, libres = []) {
    this.vars = vars; this.libres = libres; this.orden = orden;
    this.alg = algebra(Math.max(1, vars.length), orden);
    this.ins = []; this.cache = new Map(); this.N = 0; this.reg = [];
    this.salidas = raices.map(r => this.compilar(r));
    this.constantes = this.ins.map(i => i.k === 'c');
  }
  emitir(k, a, b, extra) {
    const llave = [k, a, b, extra].join('|');
    if (this.cache.has(llave)) return this.cache.get(llave);
    this.ins.push({ k, a, b, x: extra });
    this.cache.set(llave, this.ins.length - 1);
    return this.ins.length - 1;
  }
  valorConst(e) {
    switch (e.op) {
      case 'num': return e.v; case 'pi': return Math.PI; case 'e': return Math.E;
      case 'neg': { const a = this.valorConst(e.a); return a === null ? null : -a; }
      case '+': case '-': case '*': case '/': case '^': {
        const a = this.valorConst(e.a), b = this.valorConst(e.b);
        if (a === null || b === null) return null;
        return e.op === '+' ? a + b : e.op === '-' ? a - b : e.op === '*' ? a * b : e.op === '/' ? a / b : Math.pow(a, b);
      }
    }
    return null;
  }
  compilar(e) {
    const c = this.valorConst(e);
    if (c !== null) return this.emitir('c', undefined, undefined, c);
    switch (e.op) {
      case 'var': {
        const i = this.vars.indexOf(e.n);
        if (i >= 0) return this.emitir('v', undefined, undefined, i);
        if (this.libres.includes(e.n)) return this.emitir('p', undefined, undefined, e.n);
        throw new Error(`Variable sin definir: ${e.n}`);
      }
      case 'neg': return this.emitir('esc', this.compilar(e.a), undefined, -1);
      case '+': return this.emitir('+', this.compilar(e.a), this.compilar(e.b));
      case '-': return this.emitir('-', this.compilar(e.a), this.compilar(e.b));
      case '*': {
        const ca = this.valorConst(e.a), cb = this.valorConst(e.b);
        if (ca !== null) return this.emitir('esc', this.compilar(e.b), undefined, ca);
        if (cb !== null) return this.emitir('esc', this.compilar(e.a), undefined, cb);
        return this.emitir('*', this.compilar(e.a), this.compilar(e.b));
      }
      case '/': {
        const cb = this.valorConst(e.b);
        if (cb !== null) return this.emitir('esc', this.compilar(e.a), undefined, 1 / cb);
        const inv = this.emitir('pow', this.compilar(e.b), undefined, -1);
        const ca = this.valorConst(e.a);
        return ca !== null ? this.emitir('esc', inv, undefined, ca) : this.emitir('*', this.compilar(e.a), inv);
      }
      case '^': {
        const p = this.valorConst(e.b);
        if (p !== null) {
          const a = this.compilar(e.a);
          if (p === 0) return this.emitir('c', undefined, undefined, 1);
          if (p === 1) return a;
          if (entero(p) && p > 1) { // potencia entera por cuadrados: válida para cualquier signo
            let r = null, q = a, n = p;
            while (n) { if (n & 1) r = r === null ? q : this.emitir('*', r, q); n >>= 1; if (n) q = this.emitir('*', q, q); }
            return r;
          }
          return this.emitir('pow', a, undefined, p);
        }
        const l = this.emitir('f', this.compilar(e.a), undefined, 'log');
        return this.emitir('f', this.emitir('*', this.compilar(e.b), l), undefined, 'exp');
      }
      case 'f': {
        const a = this.compilar(e.a);
        const F = (n, x) => this.emitir('f', x, undefined, n), inv = x => this.emitir('pow', x, undefined, -1);
        switch (e.f) {
          case 'tan': return this.emitir('*', F('sin', a), inv(F('cos', a)));
          case 'cot': return this.emitir('*', F('cos', a), inv(F('sin', a)));
          case 'sec': return inv(F('cos', a));
          case 'csc': return inv(F('sin', a));
          case 'sech': return inv(F('cosh', a));
          case 'sqrt': return this.emitir('pow', a, undefined, 0.5);
          case 'cbrt': return F('cbrt', a);
          default: return F(e.f, a);
        }
      }
      case 'si': return this.emitir('si', this.compilar({ op: '-', a: e.izq, b: e.der }), undefined,
        e.c + ',' + this.compilar(e.a) + ',' + this.compilar(e.b));
      case 'ec': return this.compilar({ op: '-', a: e.a, b: e.b });
    }
    throw new Error('No sé evaluar ' + e.op);
  }

  reservar(N) {
    if (N <= this.N) return;
    this.N = N;
    this.reg = this.ins.map(() => new Float64Array(this.alg.M * N));
    this.tmp = [0, 1, 2].map(() => new Float64Array(this.alg.M * N));
    this.g = Array.from({ length: this.orden + 1 }, () => new Float64Array(N));
  }

  /** valores: un Float64Array (o número) por variable; par: {nombre: número}. Devuelve los registros de salida.
   *  La coeficiente c del punto n está en salida[c*N + n], con N = this.paso. */
  evaluar(n, valores, par = {}) {
    this.reservar(n);
    const { M, prod, d } = this.alg, N = this.N, K = this.orden;
    this.paso = N;
    for (let q = 0; q < this.ins.length; q++) {
      const { k, a, b, x } = this.ins[q], R = this.reg[q];
      switch (k) {
        case 'c': case 'p': {
          const v = k === 'c' ? x : par[x];
          R.fill(0); for (let i = 0; i < n; i++) R[i] = v; break;
        }
        case 'v': {
          R.fill(0); const V = valores[x];
          if (typeof V === 'number') for (let i = 0; i < n; i++) R[i] = V; else for (let i = 0; i < n; i++) R[i] = V[i];
          if (K > 0) { const o = (1 + x) * N; for (let i = 0; i < n; i++) R[o + i] = 1; }
          break;
        }
        case 'esc': { const P = this.reg[a]; for (let c = 0; c < M; c++) for (let o = c * N, i = o; i < o + n; i++) R[i] = x * P[i]; break; }
        case '+': { const P = this.reg[a], Q = this.reg[b]; for (let c = 0; c < M; c++) for (let o = c * N, i = o; i < o + n; i++) R[i] = P[i] + Q[i]; break; }
        case '-': { const P = this.reg[a], Q = this.reg[b]; for (let c = 0; c < M; c++) for (let o = c * N, i = o; i < o + n; i++) R[i] = P[i] - Q[i]; break; }
        case '*': this.multiplicar(this.reg[a], this.reg[b], R, n); break;
        case 'pow': case 'f': this.componer(k === 'pow' ? 'pow' : x, k === 'pow' ? x : 0, this.reg[a], R, n); break;
        case 'si': {
          const [c, ia, ib] = x.split(','), C = this.reg[a], P = this.reg[+ia], Q = this.reg[+ib];
          for (let i = 0; i < n; i++) {
            const z = C[i], s = c === '<' ? z < 0 : c === '>' ? z > 0 : c === '<=' ? z <= 0 : z >= 0;
            const S = s ? P : Q; for (let m = 0; m < M; m++) R[m * N + i] = S[m * N + i];
          }
          break;
        }
      }
    }
    return this.salidas.map(s => this.reg[s]);
  }

  multiplicar(P, Q, R, n) {
    const { prod, M } = this.alg, N = this.N;
    if (M === 1) { for (let i = 0; i < n; i++) R[i] = P[i] * Q[i]; return; }
    const S = (R === P || R === Q) ? this.tmp[2] : R;
    for (let c = 0; c < M; c++) S.fill(0, c * N, c * N + n);
    for (const [i, j, l] of prod) { const a = i * N, b = j * N, c = l * N; for (let q = 0; q < n; q++) S[c + q] += P[a + q] * Q[b + q]; }
    if (S !== R) for (let c = 0; c < M; c++) for (let o = c * N, i = o; i < o + n; i++) R[i] = S[i];
  }

  /** R = f(P): g[m] = f^(m)(p0)/m!, y Horner en h = P - p0 (nilpotente). */
  componer(f, p, P, R, n) {
    const g = this.g, K = this.orden, N = this.N, M = this.alg.M;
    for (let i = 0; i < n; i++) coeficientes(f, p, P[i], K, g, i);
    if (K === 0) { for (let i = 0; i < n; i++) R[i] = g[0][i]; return; }
    if (K === 1) {
      for (let c = 1; c < M; c++) for (let o = c * N, i = 0; i < n; i++) R[o + i] = P[o + i] === 0 ? 0 : g[1][i] * P[o + i];
      for (let i = 0; i < n; i++) R[i] = g[0][i];
      return;
    }
    const [H, U] = this.tmp; // H = P sin término constante; U acumula
    for (let c = 1; c < M; c++) for (let o = c * N, i = o; i < o + n; i++) H[i] = P[i];
    for (let i = 0; i < n; i++) H[i] = 0;
    for (let c = 0; c < M; c++) U.fill(0, c * N, c * N + n);
    for (let i = 0; i < n; i++) U[i] = g[K][i];
    for (let m = K - 1; m >= 0; m--) {
      this.multiplicar(U, H, this.tmp[2], n);
      for (let c = 0; c < M; c++) for (let o = c * N, i = o; i < o + n; i++) U[i] = this.tmp[2][i];
      for (let i = 0; i < n; i++) U[i] += g[m][i];
    }
    for (let c = 0; c < M; c++) for (let o = c * N, i = o; i < o + n; i++) R[i] = U[i];
  }
}

/** Coeficientes de Taylor de f en x hasta orden K; quedan en g[m][i]. */
function coeficientes(f, p, x, K, g, i) {
  switch (f) {
    case 'sin': case 'cos': {
      const s = Math.sin(x), c = Math.cos(x), a = f === 'sin' ? [s, c, -s, -c] : [c, -s, -c, s];
      for (let m = 0, q = 1; m <= K; q *= ++m) g[m][i] = a[m & 3] / q; return;
    }
    case 'sinh': case 'cosh': {
      const s = Math.sinh(x), c = Math.cosh(x), a = f === 'sinh' ? [s, c] : [c, s];
      for (let m = 0, q = 1; m <= K; q *= ++m) g[m][i] = a[m & 1] / q; return;
    }
    case 'exp': { const e = Math.exp(x); for (let m = 0, q = 1; m <= K; q *= ++m) g[m][i] = e / q; return; }
    case 'log': { g[0][i] = Math.log(x); for (let m = 1, q = x; m <= K; m++, q *= -x) g[m][i] = 1 / (m * q); return; }
    case 'pow': { // coeficiente binomial generalizado: C(p,m) x^(p-m)
      let c = 1; for (let m = 0; m <= K; m++) { g[m][i] = c === 0 ? 0 : c * Math.pow(x, p - m); c *= (p - m) / (m + 1); } return;
    }
    case 'cbrt': { const r = Math.cbrt(x); let c = 1, q = r; for (let m = 0; m <= K; m++) { g[m][i] = c * q; c *= (1 / 3 - m) / (m + 1); q /= x; } return; }
    case 'tanh': {
      const t = Math.tanh(x), u = 1 - t * t, a = [t, u, -t * u, -u * (1 - 3 * t * t) / 3, t * u * (2 - 3 * t * t) / 3];
      for (let m = 0; m <= K; m++) g[m][i] = a[m]; return;
    }
    case 'atan': { // f' = 1/(1+x²): recurrencia de la serie recíproca
      const q = 1 + x * x; let a = 0, b = 1 / q; g[0][i] = Math.atan(x);
      for (let m = 1; m <= K; m++) { g[m][i] = b / m; const c = -(2 * x * b + a) / q; a = b; b = c; } return;
    }
    case 'asin': case 'acos': { // f' = ±(1-x²)^(-1/2)
      const w0 = 1 - x * x, w1 = -2 * x, w2 = -1, s = f === 'asin' ? 1 : -1, h = [1 / Math.sqrt(w0)];
      for (let m = 1; m < K; m++) h[m] = ((-0.5 - (m - 1)) * w1 * h[m - 1] + (m > 1 ? (-1 - (m - 2)) * w2 * h[m - 2] : 0)) / (m * w0);
      g[0][i] = f === 'asin' ? Math.asin(x) : Math.acos(x);
      for (let m = 1; m <= K; m++) g[m][i] = s * h[m - 1] / m; return;
    }
    case 'abs': { g[0][i] = Math.abs(x); if (K > 0) g[1][i] = Math.sign(x); for (let m = 2; m <= K; m++) g[m][i] = 0; return; }
    case 'sign': { g[0][i] = Math.sign(x); for (let m = 1; m <= K; m++) g[m][i] = 0; return; }
  }
  throw new Error('Función sin derivadas: ' + f);
}

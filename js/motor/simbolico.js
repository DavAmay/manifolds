// Álgebra simbólica mínima: derivar y simplificar lo bastante para escribir soluciones legibles.
// Forma normal: suma de términos {c, f}; f es un Map clave → [átomo, exponente]. Son átomos las variables,
// π, e, las funciones con el argumento ya en forma normal y las sumas con exponente negativo o fraccionario.
import { A, analizar, componentes } from './expresion.js';

const cte = c => c ? [{ c, f: new Map() }] : [], arbolDe = e => typeof e === 'string' ? analizar(e) : e;
const claveT = t => [...t.f.keys()].sort().map(k => `${k}^${t.f.get(k)[1]}`).join('·');
const claveP = p => p.map(t => `${+t.c.toPrecision(11)}*${claveT(t)}`).sort().join('+') || '0';
const claveA = a => a.op === 'var' ? a.n : a.op === 'f' ? `${a.f}(${claveP(a.p)})` : a.op === 's' ? `(${claveP(a.p)})` : a.op;
const atomo = (a, n = 1) => ({ c: 1, f: new Map([[claveA(a), [a, n]]]) });
const une = (f, g, m = 1) => { const r = new Map(f); for (const [k, [a, n]] of g) { const s = (r.get(k)?.[1] || 0) + m * n; if (Math.abs(s) < 1e-12) r.delete(k); else r.set(k, [a, s]); } return r; };
const escala = (p, k) => k ? p.map(t => ({ c: t.c * k, f: t.f })) : [];
const junta = ts => { const m = new Map(); for (const t of ts) { const k = claveT(t), q = m.get(k); m.set(k, { c: (q?.c || 0) + t.c, f: t.f }); } return pitagoras([...m.values()].filter(t => Math.abs(t.c) > 1e-11)); };
/** sen² + cos² = 1, cosh² − senh² = 1 y sus variantes. Cada regla quita un término, así que termina. */
function pitagoras(ts) {
  for (const t of ts) for (const [k, [a, n]] of t.f) {
    if (a.op !== 'f' || n < 2 || !['sin', 'cos', 'sinh', 'cosh'].includes(a.f)) continue; const hip = a.f.endsWith('h'), otra = { ...a, f: { sin: 'cos', cos: 'sin', sinh: 'cosh', cosh: 'sinh' }[a.f] }, resto = une(t.f, new Map([[k, [a, 2]]]), -1), con = une(resto, new Map([[claveA(otra), [otra, 2]]]));
    const busca = (f, c) => { const q = claveT({ f }); return ts.find(x => x !== t && claveT(x) === q && Math.abs(x.c - c) < 1e-11); }; let x;
    if (x = busca(con, hip ? -t.c : t.c)) return junta([...ts.filter(y => y !== t && y !== x), { c: hip && a.f === 'sinh' ? -t.c : t.c, f: resto }]);
    if (x = busca(resto, a.f === 'sinh' ? t.c : -t.c)) return junta([...ts.filter(y => y !== t && y !== x), { c: hip ? t.c : -t.c, f: con }]);
  }
  return ts;
}
function normaT(t) { // junta las exponenciales y desarrolla las sumas con exponente entero positivo
  let extra = null, ex = null; const f = new Map(); for (const [k, [a, n]] of t.f) { if (a.op === 'f' && a.f === 'exp') ex = junta([...(ex || []), ...escala(a.p, n)]); else if (a.op === 's' && Number.isInteger(n) && n > 0) extra = extra ? prod(extra, pot(a.p, n)) : pot(a.p, n); else f.set(k, [a, n]); }
  if (ex?.length) { const a = { op: 'f', f: 'exp', p: ex }; f.set(claveA(a), [a, 1]); } const r = [{ c: t.c, f }]; return extra ? prod(r, extra) : r;
}
const prod = (p, q) => junta(p.flatMap(a => q.flatMap(b => normaT({ c: a.c * b.c, f: une(a.f, b.f) }))));
const cuadrado = n => { let s = 1; for (let d = 2; d * d <= n; d++) while (n % (d * d) === 0) { n /= d * d; s *= d; } return [s, n]; }, mcd = (a, b) => b ? mcd(b, a % b) : a;
const POSITIVAS = new Set(['exp', 'cosh', 'sech', 'abs', 'sqrt']);
function pot(p, n) {
  if (n === 0) return cte(1); if (!p.length) return n > 0 ? [] : [atomo({ op: 's', p: [] }, n)]; if (Number.isInteger(n) && n > 0 && (p.length === 1 || n <= 6)) { let r = p; for (let i = 1; i < n; i++) r = prod(r, p); return r; }
  // factor común: mayor potencia de cada átomo y mayor entero que divide a todos los términos
  let f = new Map(p[0].f); for (const t of p) for (const [k, [a, m]] of f) { const x = t.f.get(k)?.[1] || 0; if (x <= 0 && m > 0 || x < m) { if (x) f.set(k, [a, x]); else f.delete(k); } } if (p.length > 1) for (const [k, [, m]] of f) if (m < 0 && !p.every(t => t.f.get(k)?.[1] === m)) f.delete(k);
  let c = p.length === 1 ? Math.abs(p[0].c) : p.every(t => Math.abs(t.c - Math.round(t.c)) < 1e-11) ? p.reduce((g, t) => mcd(g, Math.round(Math.abs(t.c))), 0) : 1; const ent = Number.isInteger(n); let s = 1; if (ent && p.every(t => t.c < 0) || p.length === 1 && p[0].c < 0 && ent) s = -1;
  const S = junta(p.map(t => ({ c: t.c / (s * c), f: une(t.f, f, -1) }))), fuera = [], g = new Map(), dentro = []; let k = 1;
  if (ent) { k = s ** Math.abs(n) * c ** n; for (const [q, [a, m]] of f) g.set(q, [a, m * n]); }
  else { const [r, q] = Math.abs(n * 2) % 2 === 1 && Number.isInteger(c) ? cuadrado(c) : [1, c]; k = r ** (2 * n); if (q !== 1) dentro.push(...cte(q)); for (const [w, [a, m]] of f) { const par = Number.isInteger(m) && m % 2 === 0; if (!par) { dentro.push({ c: 1, f: new Map([[w, [a, m]]]) }); continue; } if (a.op === 'f' && POSITIVAS.has(a.f) || (m / 2) % 2 === 0) g.set(w, [a, m * n]); else fuera.push([{ op: 'f', f: 'abs', p: [{ c: 1, f: new Map([[w, [a, 1]]]) }] }, m * n]); } }
  for (const [a, m] of fuera) g.set(claveA(a), [a, m]); let base = S; if (!ent && S.length > 1 && Math.abs(n) === .5 && !dentro.length) { const z = raizPoli(S); if (z) { const a = { op: 'f', f: 'abs', p: z }; g.set(claveA(a), [a, 2 * n]); base = cte(1); } } for (const d of dentro) base = prod(base, [d]); const cabeza = [{ c: k, f: g }]; if (base.length === 1 && !base[0].f.size && Math.abs(base[0].c - 1) < 1e-12) return cabeza;
  if (base.length === 1 && base[0].f.size === 1 && base[0].c === 1) { const [[q, [a, m]]] = base[0].f; return prod(cabeza, [{ c: 1, f: new Map([[q, [a, m * n]]]) }]); } return prod(cabeza, [atomo({ op: 's', p: base }, n)]);
}
// ---------- división exacta, raíz de un cuadrado y factor común (los átomos hacen de variables) ----------
const monomio = (a, b) => { const k = [...new Set([...a.f.keys(), ...b.f.keys()])].sort(); for (const q of k) { const d = (b.f.get(q)?.[1] || 0) - (a.f.get(q)?.[1] || 0); if (d) return d; } return 0; }, guia = p => p.reduce((m, t) => monomio(m, t) > 0 ? t : m), entre = (a, b) => { const f = une(a.f, b.f, -1); for (const [, n] of f.values()) if (n < 0 || !Number.isInteger(n)) return null; return { c: a.c / b.c, f }; };
function divide(n, d) { const g = guia(d), q = []; for (let i = 0; n.length && i < 80; i++) { const t = entre(guia(n), g); if (!t) return null; q.push(t); n = junta([...n, ...escala(prod(d, [t]), -1)]); } return n.length ? null : junta(q); }
function raizPoli(p) { const m = guia(p), [r] = racional(Math.sqrt(m.c)); if (m.c <= 0 || Math.abs(r * r - m.c) > 1e-9) return null; const f = new Map(); for (const [k, [a, n]] of m.f) { if (n % 2 || n < 0) return null; f.set(k, [a, n / 2]); } const g = { c: r, f }, R = [g]; for (let i = 0; i < 12; i++) { const z = junta([...p, ...escala(prod(R, R), -1)]); if (!z.length) return junta(R); const t = entre(guia(z), { c: 2 * r, f }); if (!t || R.some(x => claveT(x) === claveT(t))) return null; R.push(t); } return null; }
/** p = k · (monomio común) · resto, para escribirlo factorizado. */
function comun(p) { let f = new Map(p[0].f); for (const t of p) for (const [k, [a, m]] of f) { const x = t.f.get(k)?.[1] || 0; if (x * m <= 0) f.delete(k); else if (Math.abs(x) < Math.abs(m)) f.set(k, [a, x]); } const c = p.every(t => Math.abs(t.c - Math.round(t.c)) < 1e-9) ? p.reduce((g, t) => mcd(g, Math.round(Math.abs(t.c))), 0) : 1; return [{ c, f }, p.map(t => ({ c: t.c / c, f: une(t.f, f, -1) }))]; }
/** Pone todo sobre un mismo denominador y cancela lo que se pueda. */
function reune(p) { const S = new Map(); for (const t of p) for (const [k, [a, n]] of t.f) if (a.op === 's' && n < 0 && Number.isInteger(n)) S.set(k, [a, Math.min(n, S.get(k)?.[1] || 0)]); if (!S.size) return p; let num = p; for (const [k, [a, n]] of S) num = junta(num.flatMap(t => prod([{ c: t.c, f: une(t.f, new Map([[k, [a, t.f.get(k)?.[1] || 0]]]), -1) }], pot(a.p, (t.f.get(k)?.[1] || 0) - n)))); let den = cte(1); for (const [k, [a, n]] of S) { let m = -n, q; while (m > 0 && num.length && (q = divide(num, a.p))) { num = q; m--; } if (m) den = den.map(t => ({ c: t.c, f: une(t.f, new Map([[k, [a, -m]]])) })); } return num.flatMap(t => den.map(d => ({ c: t.c, f: une(t.f, d.f) }))); }

const IMPAR = new Set(['sin', 'tan', 'csc', 'cot', 'asin', 'atan', 'sinh', 'tanh', 'cbrt', 'sign']), PAR = new Set(['cos', 'sec', 'cosh', 'sech', 'abs']), EN0 = { sin: 0, cos: 1, tan: 0, sec: 1, asin: 0, atan: 0, sinh: 0, cosh: 1, tanh: 0, sech: 1, exp: 1, sqrt: 0, cbrt: 0, abs: 0, sign: 0 };
function normal(e) {
  switch (e.op) {
    case 'num': return cte(e.v); case 'pi': case 'e': case 'var': return [atomo(e)]; case 'neg': return escala(normal(e.a), -1); case '+': return junta([...normal(e.a), ...normal(e.b)]); case '-': return junta([...normal(e.a), ...escala(normal(e.b), -1)]); case '*': return prod(normal(e.a), normal(e.b)); case '/': { if (e.b.op === '^') { const n = normal(e.b.b); if (n.length === 1 && !n[0].f.size && Number.isInteger(n[0].c)) return prod(normal(e.a), pot(normal(e.b.a), -n[0].c)); } return prod(normal(e.a), pot(normal(e.b), -1)); }
    case '^': { const n = normal(e.b), b = normal(e.a); if (!n.length) return cte(1); if (n.length === 1 && !n[0].f.size) return pot(b, n[0].c); if (e.a.op === 'e') return normaT(atomo({ op: 'f', f: 'exp', p: n })); return normaT(atomo({ op: 'f', f: 'exp', p: prod(n, normal(A.f('log', e.a))) })); }
    case 'f': { let p = normal(e.a); if (e.f === 'sqrt') return pot(p, .5); if (!p.length && e.f in EN0) return cte(EN0[e.f]); if (e.f === 'log' && claveP(p) === claveP(cte(1))) return []; if (e.f === 'log' && p.length === 1 && p[0].c === 1 && p[0].f.size === 1) { const [[, [a, n]]] = p[0].f; if (a.op === 'f' && a.f === 'exp') return escala(a.p, n); } if (e.f === 'exp') return normaT(atomo({ op: 'f', f: 'exp', p }));
      let s = 1; if ((IMPAR.has(e.f) || PAR.has(e.f)) && ordena(p)[0].c < 0 && p.every(t => t.c < 0)) { p = escala(p, -1); if (IMPAR.has(e.f)) s = -1; } if (e.f === 'abs' && p.length === 1 && !p[0].f.size) return cte(Math.abs(p[0].c)); return escala([atomo({ op: 'f', f: e.f, p })], s); }
  } throw new Error('No sé simplificar ' + e.op);
}
// ---------- forma normal → árbol ----------
const grado = t => { let s = 0; for (const [a, n] of t.f.values()) s += a.op === 'var' ? n : 0; return s; };
const ordena = p => { const q = [...p].sort((a, b) => grado(a) - grado(b) || claveT(a).localeCompare(claveT(b))), k = q.findIndex(t => !t.f.size && t.c < 0); if (k >= 0 && q.length > 1) q.push(...q.splice(k, 1)); const i = q.findIndex(t => t.c > 0); return i > 0 ? [q[i], ...q.slice(0, i), ...q.slice(i + 1)] : q; };
const RANGO = a => a.op === 'pi' ? 0 : a.op === 'e' ? 1 : a.op === 'var' ? 2 : a.op === 'f' ? 3 : 4, racional = c => { for (let q = 1; q <= 360; q++) if (Math.abs(c * q - Math.round(c * q)) < 1e-9) return [Math.round(c * q), q]; return [c, 1]; };
const arbolA = (a, n) => { const b = a.op === 'f' ? A.f(a.f, arbol(a.p)) : a.op === 's' ? arbol(a.p) : a; if (n === 1) return b; if (n === .5) return A.f('sqrt', b); const [p, q] = racional(n); return { op: '^', a: b, b: q === 1 ? A.num(p) : A.entre(A.num(p), A.num(q)) }; };
function arbolT(t) { const [p, q] = racional(Math.abs(t.c)), L = [...t.f.values()].sort((x, y) => RANGO(x[0]) - RANGO(y[0]) || claveA(x[0]).localeCompare(claveA(y[0]))), num = L.filter(x => x[1] > 0).map(x => arbolA(...x)), den = L.filter(x => x[1] < 0).map(x => arbolA(x[0], -x[1])); if (p !== 1 || !num.length) num.unshift(A.num(p)); if (q !== 1) den.unshift(A.num(q)); const P = L => L.reduce((a, b) => A.por(a, b)); return den.length ? A.entre(P(num), P(den)) : P(num); }
function arbol(p) {
  if (!p.length) return A.num(0); if (p.length > 1) { const [m, q] = comun(p), z = raizPoli(q), neg = ordena(q).every(t => t.c < 0); if (z || m.f.size || m.c !== 1) { const a = { op: 's', p: z || (neg ? escala(q, -1) : q) }, t = { c: neg && !z ? -m.c : m.c, f: une(m.f, new Map([[claveA(a), [a, z ? 2 : 1]]])) }, x = arbolT(t); return t.c < 0 ? { op: 'neg', a: x } : x; } }
  return ordena(p).reduce((r, t) => { const x = arbolT(t); return !r ? t.c < 0 ? { op: 'neg', a: x } : x : t.c < 0 ? A.menos(r, x) : A.mas(r, x); }, null); }

export const simplificar = e => arbol(reune(normal(arbolDe(e))));
export const esCero = e => !reune(normal(arbolDe(e))).length;
export const iguales = (a, b) => esCero(A.menos(arbolDe(a), arbolDe(b)));

// ---------- derivadas ----------
const F = A.f, N = A.num, sq = x => ({ op: '^', a: x, b: N(2) });
const DF = { sin: x => F('cos', x), cos: x => ({ op: 'neg', a: F('sin', x) }), tan: x => A.mas(N(1), sq(F('tan', x))), sec: x => A.por(F('sec', x), F('tan', x)), csc: x => ({ op: 'neg', a: A.por(F('csc', x), F('cot', x)) }), cot: x => ({ op: 'neg', a: A.mas(N(1), sq(F('cot', x))) }), asin: x => A.entre(N(1), F('sqrt', A.menos(N(1), sq(x)))), acos: x => A.entre(N(-1), F('sqrt', A.menos(N(1), sq(x)))), atan: x => A.entre(N(1), A.mas(N(1), sq(x))), sinh: x => F('cosh', x), cosh: x => F('sinh', x), tanh: x => A.menos(N(1), sq(F('tanh', x))), sech: x => ({ op: 'neg', a: A.por(F('sech', x), F('tanh', x)) }), exp: x => F('exp', x), log: x => A.entre(N(1), x), sqrt: x => A.entre(N(1), A.por(N(2), F('sqrt', x))), cbrt: x => A.entre(N(1), A.por(N(3), sq(F('cbrt', x)))), abs: x => F('sign', x), sign: () => N(0) };
const D = (e, v) => { const d = x => D(x, v); switch (e.op) { case 'num': case 'pi': case 'e': return N(0); case 'var': return N(+(e.n === v)); case 'neg': return { op: 'neg', a: d(e.a) }; case '+': return A.mas(d(e.a), d(e.b)); case '-': return A.menos(d(e.a), d(e.b)); case '*': return A.mas(A.por(d(e.a), e.b), A.por(e.a, d(e.b))); case '/': { if (e.b.op === '^' && e.b.b.op === 'num') return d(A.por(e.a, { op: '^', a: e.b.a, b: N(-e.b.b.v) })); return A.entre(A.menos(A.por(d(e.a), e.b), A.por(e.a, d(e.b))), sq(e.b)); } case 'f': return A.por(DF[e.f](e.a), d(e.a)); case '^': { const n = normal(e.b); if (!n.length) return N(0); if (n.length === 1 && !n[0].f.size) return A.por(A.por(N(n[0].c), { op: '^', a: e.a, b: N(n[0].c - 1) }), d(e.a)); return A.por(e, A.mas(A.por(d(e.b), F('log', e.a)), A.entre(A.por(e.b, d(e.a)), e.a))); } } throw new Error('No sé derivar ' + e.op); };
export const derivar = (e, v) => simplificar(D(arbolDe(e), v));

// ---------- cálculo con campos y aplicaciones, en coordenadas ----------
const suma = xs => simplificar(xs.reduce((a, b) => A.mas(a, b), N(0)));
export const lista = e => typeof e === 'string' ? componentes(e) : e.op === 'vec' ? e.xs : e;
export const vec = xs => ({ op: 'vec', xs });
export const productoPunto = (a, b) => suma(a.map((x, i) => A.por(x, b[i])));
export const productoCruz = (a, b) => [[1, 2], [2, 0], [0, 1]].map(([i, j]) => simplificar(A.menos(A.por(a[i], b[j]), A.por(a[j], b[i]))));
/** Derivada de la función f en la dirección del campo X (componentes en las variables vars): X f. */
export const derivada = (X, f, vars) => suma(vars.map((v, i) => A.por(X[i], D(arbolDe(f), v))));
/** Corchete de Lie: [X, Y]^k = X(Y^k) − Y(X^k). */
export const corchete = (X, Y, vars) => vars.map((_, k) => simplificar(A.menos(derivada(X, Y[k], vars), derivada(Y, X[k], vars))));
export const jacobiana = (F, vars) => F.map(f => vars.map(v => derivar(f, v)));
/** Primera forma de una parametrización: {xu, xv, E, F, G, n (= x_u ∧ x_v)}. */
export const primeraForma = (x, u = 'u', v = 'v') => { const xu = x.map(f => derivar(f, u)), xv = x.map(f => derivar(f, v)); return { xu, xv, E: productoPunto(xu, xu), F: productoPunto(xu, xv), G: productoPunto(xv, xv), n: productoCruz(xu, xv) }; };
export const sustituye = (e, m) => { e = arbolDe(e); const r = x => x.op === 'var' && x.n in m ? arbolDe(typeof m[x.n] === 'number' ? N(m[x.n]) : m[x.n]) : x.op === 'vec' ? vec(x.xs.map(r)) : Object.fromEntries(Object.entries(x).map(([k, y]) => [k, y && typeof y === 'object' && y.op ? r(y) : y])); return r(e); };

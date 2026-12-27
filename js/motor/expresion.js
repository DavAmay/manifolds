// Expresiones matemáticas: texto -> árbol -> TeX.
// El mismo árbol que se imprime es el que se evalúa (ver cinta.js), de modo que
// la fórmula que se lee y la figura que se ve no pueden contradecirse.

import { T, idioma } from '../idioma/idioma.js';

export const FUNCIONES = {
  sin: '\\sin', cos: '\\cos', tan: '\\tan', sec: '\\sec', csc: '\\csc', cot: '\\cot',
  asin: '\\arcsin', acos: '\\arccos', atan: '\\arctan',
  sinh: '\\sinh', cosh: '\\cosh', tanh: '\\tanh', sech: '\\operatorname{sech}',
  exp: '\\exp', log: '\\log', sqrt: 'raiz', cbrt: 'raiz3', abs: 'abs', sign: '\\operatorname{sgn}'
};
const ALIAS = {
  sen: 'sin', senh: 'sinh', tg: 'tan', arcsin: 'asin', arcsen: 'asin', arccos: 'acos',
  arctan: 'atan', arctg: 'atan', ln: 'log', raiz: 'sqrt', sgn: 'sign', tgh: 'tanh'
};
const GRIEGAS = new Set(['alpha', 'beta', 'gamma', 'delta', 'epsilon', 'theta', 'phi', 'psi', 'lambda',
  'mu', 'nu', 'rho', 'sigma', 'tau', 'omega', 'kappa', 'xi', 'eta', 'zeta']);
const UNICODE = { 'π': 'pi', 'θ': 'theta', 'φ': 'phi', 'ϕ': 'phi', 'ψ': 'psi', 'λ': 'lambda', 'α': 'alpha', 'β': 'beta',
  'τ': 'tau', 'ω': 'omega', 'κ': 'kappa', 'ρ': 'rho', 'σ': 'sigma', 'μ': 'mu', 'ε': 'epsilon' };

export class ErrorExpresion extends Error {
  constructor(mensaje, posicion) { super(mensaje); this.name = 'ErrorExpresion'; this.posicion = posicion; }
}

// ---------- análisis léxico ----------
function lexico(texto) {
  const fichas = [];
  let i = 0;
  const s = texto.replace(/[πθφϕψλαβτωκρσμε]/g, c => ` ${UNICODE[c]} `)
    .replace(/−/g, '-').replace(/[·×]/g, '*').replace(/÷/g, '/')
    .replace(/²/g, '^2').replace(/³/g, '^3').replace(/≤/g, '<=').replace(/≥/g, '>=');
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    const num = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
    if (num) { fichas.push({ t: 'num', v: parseFloat(num[0]), i }); i += num[0].length; continue; }
    const id = /^[A-Za-z]+(_[A-Za-z0-9]+)?/.exec(s.slice(i));
    if (id) { fichas.push({ t: 'id', v: id[0], i }); i += id[0].length; continue; }
    if (s.startsWith('**', i)) { fichas.push({ t: '^', i }); i += 2; continue; }
    if (s.startsWith('<=', i) || s.startsWith('>=', i)) { fichas.push({ t: 'cmp', v: s.slice(i, i + 2), i }); i += 2; continue; }
    if (c === '<' || c === '>') { fichas.push({ t: 'cmp', v: c, i }); i++; continue; }
    if ('+-*/^(),|=[]'.includes(c)) { fichas.push({ t: c === '[' ? '(' : c === ']' ? ')' : c, i }); i++; continue; }
    throw new ErrorExpresion(T`No reconozco el símbolo «${c}»`, i);
  }
  fichas.push({ t: 'fin', i: s.length });
  return fichas;
}

// ---------- análisis sintáctico ----------
const num = v => ({ op: 'num', v });
const bin = (op, a, b) => ({ op, a, b });

export function analizar(texto, conocidas = null) {
  const f = lexico(texto);
  let p = 0, barras = 0;
  const mira = () => f[p];
  const come = t => { if (f[p].t !== t) throw new ErrorExpresion(f[p].t === 'fin' ? T`La expresión termina antes de tiempo: falta «${t}»` : T`Esperaba «${t}»`, f[p].i); return f[p++]; };

  function lista() {
    const xs = [suma()];
    while (mira().t === ',') { p++; xs.push(suma()); }
    return xs;
  }
  function suma() {
    let a = producto();
    while (mira().t === '+' || mira().t === '-') { const o = f[p++].t; a = bin(o, a, producto()); }
    return a;
  }
  const empiezaFactor = () => { const k = mira(); return k.t === 'num' || k.t === 'id' || k.t === '(' || (k.t === '|' && barras === 0); };
  function producto() {
    let a = signo();
    for (;;) {
      const k = mira();
      if (k.t === '*' || k.t === '/') { p++; a = bin(k.t, a, signo()); }
      else if (empiezaFactor()) a = bin('*', a, potencia());
      else return a;
    }
  }
  function signo() {
    if (mira().t === '-') { p++; return { op: 'neg', a: signo() }; }
    if (mira().t === '+') { p++; return signo(); }
    return potencia();
  }
  function potencia() {
    const a = primario();
    if (mira().t === '^') { p++; return bin('^', a, signo()); }
    return a;
  }
  function argumento() {
    if (mira().t === '(') { p++; const e = suma(); come(')'); return e; }
    // sin t, cos 2t: el argumento es el producto que sigue
    let a = potencia();
    while (mira().t === 'num' || (mira().t === 'id' && !nombreFuncion(mira().v)) ) a = bin('*', a, potencia());
    return a;
  }
  const nombreFuncion = n => { const m = ALIAS[n] || n; return m in FUNCIONES ? m : null; };
  function primario() {
    const k = mira();
    if (k.t === 'num') { p++; return num(k.v); }
    if (k.t === '|') { p++; barras++; const e = suma(); come('|'); barras--; return { op: 'f', f: 'abs', a: e }; }
    if (k.t === '(') {
      p++; const guardado = barras; barras = 0; const xs = lista(); barras = guardado; come(')');
      return xs.length === 1 ? xs[0] : { op: 'vec', xs };
    }
    if (k.t === 'id') {
      p++;
      if (k.v === 'si') {
        come('('); const izq = suma(); const c = come('cmp').v; const der = suma();
        come(','); const a = suma(); come(','); const b = suma(); come(')');
        return { op: 'si', c, izq, der, a, b };
      }
      const fn = nombreFuncion(k.v);
      if (fn) {
        let exponente = null;
        if (mira().t === '^') { p++; exponente = primario(); }
        const e = { op: 'f', f: fn, a: argumento() };
        return exponente ? bin('^', e, exponente) : e;
      }
      return identificador(k);
    }
    throw new ErrorExpresion(k.t === 'fin' ? T('La expresión termina antes de tiempo') : T`No esperaba «${k.t}» aquí`, k.i);
  }
  function identificador(k) {
    const n = k.v;
    if (n === 'pi') return { op: 'pi' };
    if (n === 'e' && !(conocidas && conocidas.includes('e'))) return { op: 'e' };
    if (n.length === 1 || GRIEGAS.has(n) || n.includes('_') || (conocidas && conocidas.includes(n))) return { op: 'var', n };
    // «uv» se lee u·v
    return [...n].map((c, j) => identificador({ v: c, i: k.i + j })).reduce((a, b) => bin('*', a, b));
  }

  const r = lista();
  if (mira().t === '=') { // F(x,y,z) = c se lee como F - c
    p++; const d = suma(); if (mira().t !== 'fin') throw new ErrorExpresion(T('Sobra algo al final'), mira().i);
    return { op: 'ec', a: r[0], b: d };
  }
  if (mira().t !== 'fin') throw new ErrorExpresion(T('Sobra algo al final'), mira().i);
  return r.length === 1 ? r[0] : { op: 'vec', xs: r };
}

/** Analiza y devuelve siempre una lista de componentes. */
export function componentes(texto, conocidas) {
  const a = typeof texto === 'string' ? analizar(texto, conocidas) : texto;
  return a.op === 'vec' ? a.xs : [a];
}

export function hijos(e) {
  switch (e.op) {
    case 'num': case 'var': case 'pi': case 'e': return [];
    case 'neg': case 'f': return [e.a];
    case 'vec': return e.xs;
    case 'si': return [e.izq, e.der, e.a, e.b];
    default: return [e.a, e.b];
  }
}
export function variables(e, acc = new Set()) {
  if (e.op === 'var') acc.add(e.n);
  hijos(e).forEach(h => variables(h, acc));
  return acc;
}

/** Sustituye variables por números (para mostrar la fórmula con los valores actuales). */
export function sustituir(e, valores) {
  if (e.op === 'var' && e.n in valores) return num(valores[e.n]);
  if (e.op === 'vec') return { ...e, xs: e.xs.map(x => sustituir(x, valores)) };
  const r = { ...e };
  for (const k of ['a', 'b', 'izq', 'der']) if (r[k] && typeof r[k] === 'object') r[k] = sustituir(r[k], valores);
  return r;
}

// ---------- árbol -> TeX ----------
const PREC = { '+': 1, '-': 1, neg: 2, '*': 3, '/': 3, '^': 5 };
const prec = e => PREC[e.op] ?? 9;
export const nombreTeX = n => {
  const [base, sub] = n.split('_');
  const b = GRIEGAS.has(base) ? '\\' + (base === 'phi' ? 'varphi' : base === 'epsilon' ? 'varepsilon' : base) : base.length > 1 ? `\\mathrm{${base}}` : base;
  return sub ? `${b}_{${sub}}` : b;
};
export const numeroTeX = v => {
  if (Number.isInteger(v)) return String(v);
  const s = String(+v.toFixed(4)); return idioma() === 'es' ? s.replace('.', '{,}') : s;
};
const par = s => `\\left(${s}\\right)`;
const simple = s => /^[\\A-Za-z0-9{},_^']+$/.test(s) && s.length < 14;

/** opciones.color: {t:'azul', ...} pinta variables con las clases de la figura. */
export function aTeX(e, op = {}) {
  if (!op.listo) { e = conSigno(e); op = { ...op, listo: true }; }
  const T = x => aTeX(x, op);
  switch (e.op) {
    case 'num': return numeroTeX(e.v);
    case 'pi': return '\\pi';
    case 'e': return 'e';
    case 'var': { const s = nombreTeX(e.n); return op.color?.[e.n] ? `\\${op.color[e.n]}{${s}}` : s; }
    case 'vec': return `\\left(${e.xs.map(T).join(',\\; ')}\\right)`;
    case 'ec': return `${T(e.a)} = ${T(e.b)}`;
    case 'neg': return prec(e.a) <= 1 ? `-${par(T(e.a))}` : `-${T(e.a)}`;
    case '+': return e.b.op === 'neg' && prec(e.b.a) > 1 ? `${T(e.a)} - ${T(e.b.a)}` : `${T(e.a)} + ${prec(e.b) === 2 ? par(T(e.b)) : T(e.b)}`;
    case '-': return `${T(e.a)} - ${prec(e.b) <= 2 ? par(T(e.b)) : T(e.b)}`;
    case '*': {
      const iz = prec(e.a) <= 2 ? par(T(e.a)) : T(e.a);
      const de = prec(e.b) <= 2 ? par(T(e.b)) : T(e.b);
      const primero = (function g(x) { return x.op === '*' || x.op === '^' ? g(x.a) : x; })(e.b);
      const punto = primero.op === 'num' ? '\\cdot ' : /\\[A-Za-z]+$/.test(iz) ? ' ' : (e.a.op === 'f' || e.b.op === 'f' || iz.endsWith(')') || iz.endsWith('}')) ? '\\,' : '';
      return iz + punto + de;
    }
    case '/': return `\\frac{${T(e.a)}}{${T(e.b)}}`;
    case '^': {
      if (e.a.op === 'f' && !['sqrt', 'cbrt', 'abs', 'exp'].includes(e.a.f)) {
        return `${FUNCIONES[e.a.f]}^{${T(e.b)}}${argTeX(e.a.a, op)}`;
      }
      const b = prec(e.a) < 9 || (e.a.op === 'f') || (e.a.op === 'num' && e.a.v < 0) ? par(T(e.a)) : T(e.a);
      return `${b}^{${T(e.b)}}`;
    }
    case 'f': {
      if (e.f === 'sqrt') return `\\sqrt{${T(e.a)}}`;
      if (e.f === 'cbrt') return `\\sqrt[3]{${T(e.a)}}`;
      if (e.f === 'abs') return `\\left|${T(e.a)}\\right|`;
      if (e.f === 'exp') return `e^{${T(e.a)}}`;
      return FUNCIONES[e.f] + argTeX(e.a, op);
    }
    case 'si': {
      const c = { '<': '<', '>': '>', '<=': '\\le', '>=': '\\ge' }[e.c];
      return `\\begin{cases}${T(e.a)} & ${T(e.izq)} ${c} ${T(e.der)}\\\\ ${T(e.b)} & \\text{en otro caso}\\end{cases}`;
    }
  }
  throw new Error('nodo desconocido ' + e.op);
}
/** Saca el signo menos del primer factor, para escribir -2u² y no (-2)u². */
function conSigno(e) {
  const r = { ...e }; for (const k of ['a', 'b', 'izq', 'der']) if (r[k]?.op) r[k] = conSigno(r[k]); if (r.xs) r.xs = r.xs.map(conSigno);
  if (r.op !== '*' && r.op !== '/') return r; const m = r.a.op === 'neg' ? r.a.a : r.a.op === 'num' && r.a.v < 0 ? { op: 'num', v: -r.a.v } : null;
  return m && prec(m) > 1 ? { op: 'neg', a: { ...r, a: m } } : r;
}
function argTeX(a, op) {
  const s = aTeX(a, op);
  if (a.op === 'var' || a.op === 'pi' || a.op === 'num') return ' ' + s;
  if (a.op === '*' && simple(s)) return ' ' + s;
  if (a.op === '/' && a.a.op !== '+' && a.a.op !== '-') return s;
  return par(s);
}

// Constructores para escribir árboles desde el código
export const A = { num, var: n => ({ op: 'var', n }), mas: (a, b) => bin('+', a, b), menos: (a, b) => bin('-', a, b), por: (a, b) => bin('*', a, b), entre: (a, b) => bin('/', a, b), f: (f, a) => ({ op: 'f', f, a }) };

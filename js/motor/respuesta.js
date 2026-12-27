// Respuestas de cálculo: se leen como expresiones y se comparan con la correcta en puntos al azar.
// Dos expresiones escritas de forma distinta valen lo mismo si coinciden en todos los puntos.
import { componentes, variables } from './expresion.js';
import { Cinta } from './cinta.js';
import { azar } from './numerico.js';
import { T, idioma } from '../idioma/idioma.js';

const minuscula = s => s[0].toLowerCase() + s.slice(1), N = 16, ORDINAL = ['primera', 'segunda', 'tercera', 'cuarta', 'quinta', 'sexta'];
export const listaVars = s => (s || '').split(/[\s,]+/).filter(Boolean);
/** dominio: «u -1 1; v 0 2». Por omisión, valores positivos cercanos a 1, lejos de ceros y polos. */
export const leerDominio = s => Object.fromEntries((s || '').split(';').map(x => x.trim().split(/\s+/)).filter(x => x.length === 3).map(([v, a, b]) => [v, [+a, +b]]));

/** Texto → árboles. Lanza un error con un mensaje que se puede enseñar. */
export function leerRespuesta(texto, vars = []) {
  let s = String(texto || '').trim(); if (!s) throw new Error(T('Escribe tu respuesta.'));
  const m = /^[^=]*=([^=]+)$/.exec(s); if (m) s = m[1].trim(); // se admite «E = …»
  const xs = componentes(s), malas = [...new Set(xs.flatMap(x => [...variables(x)]))].filter(v => !vars.includes(v));
  if (malas.length) throw new Error(vars.length ? T`Aquí las variables son ${vars.join(', ')}. No reconozco «${malas[0]}».` : T`La respuesta es un número: no debería aparecer «${malas[0]}».`);
  return xs;
}
function valores(xs, vars, dom) {
  const r = azar(20261), P = vars.map(v => { const [a, b] = dom[v] || [.31, 1.37]; return Float64Array.from({ length: N }, () => a + (b - a) * r()); }), V = vars.length ? vars : ['_'], Q = vars.length ? P : [new Float64Array(N)];
  const c = new Cinta(xs, V, 0, []), s = c.evaluar(N, Q, {}); return xs.map((_, i) => Float64Array.from(s[i].subarray ? s[i].subarray(0, N) : s[i]).slice(0, N));
}
const cerca = (a, b) => Math.abs(a - b) <= 1e-7 * (1 + Math.abs(b));
/** Compara dos listas de componentes. Devuelve {ok, clase, dato}: la clase dice en qué se diferencian. */
export function comparar(mia, buena, vars = [], { dominio = {}, proporcional = false } = {}) {
  if (mia.length !== buena.length) return { ok: false, clase: 'tamano', dato: buena.length };
  const A = valores(mia, vars, dominio), B = valores(buena, vars, dominio), K = []; let sinDef = 0;
  for (let k = 0; k < N; k++) { if (B.some(b => !Number.isFinite(b[k]))) continue; if (A.some(a => !Number.isFinite(a[k]))) { sinDef++; continue; } K.push(k); }
  if (!K.length) return { ok: false, clase: 'indefinida' };
  const bien = A.map((a, i) => K.every(k => cerca(a[k], B[i][k]))); if (bien.every(Boolean)) return sinDef ? { ok: false, clase: 'indefinida' } : { ok: true };
  // un mismo factor en todas las componentes y en todos los puntos
  const q = []; let prop = true; for (const k of K) for (let i = 0; i < A.length; i++) { const a = A[i][k], b = B[i][k]; if (Math.abs(b) < 1e-9 && Math.abs(a) < 1e-9) continue; if (Math.abs(b) < 1e-9 || Math.abs(a) < 1e-9) { prop = false; continue; } q.push([a / b, k]); }
  const cte = prop && q.length && q.every(([x]) => cerca(x, q[0][0])) ? q[0][0] : null, porPunto = prop && q.length && K.every(k => { const z = q.filter(x => x[1] === k).map(x => x[0]); return z.every(x => cerca(x, z[0])); });
  if (proporcional && porPunto) return { ok: true, factor: cte };
  if (cte !== null) return { ok: false, clase: cerca(cte, -1) ? 'signo' : 'factor', dato: cte };
  if (A.length === 1) {
    const [a] = A, [b] = B, todos = f => K.every(k => f(a[k], b[k]));
    if (todos((x, y) => y >= 0 && cerca(x, Math.sqrt(y)))) return { ok: false, clase: 'raiz' }; if (todos((x, y) => cerca(x, y * y))) return { ok: false, clase: 'cuadrado' }; if (todos((x, y) => cerca(x * y, 1))) return { ok: false, clase: 'inverso' };
    const d = a[K[0]] - b[K[0]]; if (vars.length && todos((x, y) => cerca(x - y, d))) return { ok: false, clase: 'constante' };
  } else {
    const orden = B.every(b => A.some(a => K.every(k => cerca(a[k], b[k])))); if (orden) return { ok: false, clase: 'orden' };
    if (bien.some(Boolean)) return { ok: false, clase: 'parte', dato: bien.map((x, i) => x ? i : -1).filter(i => i >= 0), n: A.length };
  }
  return { ok: false, clase: 'otra' };
}
/** Frase para quien estudia, según la diferencia encontrada. */
export function diagnostico(r) {
  const fr = x => { for (let d = 1; d <= 12; d++) { const n = Math.round(x * d); if (Math.abs(x * d - n) < 1e-6) return d === 1 ? String(n) : `${n}/${d}`; } return idioma() === 'es' ? x.toFixed(3).replace('.', ',') : x.toFixed(3); }, la = i => T('La ' + ORDINAL[i]);
  switch (r.clase) {
    case 'tamano': return r.dato === 1 ? T('La respuesta es una sola expresión, no un vector.') : T`La respuesta tiene ${r.dato} componentes, escritas entre paréntesis y separadas por comas.`;
    case 'indefinida': return T('Tu expresión no está definida en algunos puntos donde la respuesta sí lo está. Revisa raíces y denominadores.');
    case 'signo': return T('Casi: es la respuesta con el signo contrario.');
    case 'factor': return T`Casi: es la respuesta multiplicada por ${fr(r.dato).replace('-', '−')}. ¿De dónde sale ese factor?`;
    case 'raiz': return T('Has escrito la raíz cuadrada de la respuesta.');
    case 'cuadrado': return T('Has escrito el cuadrado de la respuesta.');
    case 'inverso': return T('Has escrito el inverso de la respuesta.');
    case 'constante': return T('Tu expresión se diferencia de la respuesta en una constante.');
    case 'orden': return T('Las componentes son correctas, pero están en otro orden.');
    case 'parte': return r.dato.length === 1 ? T`${la(r.dato[0])} componente está bien. Revisa ${T(r.n === 2 ? 'la otra' : 'las demás')}.` : T`Están bien ${r.dato.slice(0, -1).map(i => minuscula(la(i))).join(', ')} y ${minuscula(la(r.dato.at(-1)))}. Revisa ${T(r.n - r.dato.length === 1 ? 'la que falta' : 'las demás')}.`;
  }
  return T('Todavía no. Repasa el cálculo o pide una pista.');
}

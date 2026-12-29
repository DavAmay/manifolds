// Comprueba por dónde se permite partir las fórmulas: que KaTeX hace los tramos previstos, que ninguno separa un paréntesis,
// una integral o una fracción, y que el reparto en líneas respeta la columna.
//   node pruebas/formulas.mjs
import { readFileSync, existsSync } from 'node:fs';
const raiz = new URL('..', import.meta.url), lee = f => readFileSync(new URL(f, raiz), 'utf8');
const umd = { exports: {} }; new Function('module', 'exports', lee('vendor/katex/katex.min.js'))(umd, umd.exports); const katex = umd.exports; globalThis.window = { katex };
const { preparar, repartir, minima, macros } = await import('../js/escena/formula.js'), { SECCIONES } = await import('../js/libro/indice.js'), { GENERADORES } = await import('../js/libro/practica.js');
const fallos = [], mal = (d, m) => fallos.push(`${d}: ${m}`); let nF = 0, nC = 0;

// ---------- 1. los tramos ----------
/** Paréntesis abiertos al final de un tramo; las barras y los grupos cuentan. */
function abiertos(t) { let n = 0; for (const [x] of t.matchAll(/\\(?:left|right|[bB]igg?[lrm]?)(?![A-Za-z])\s*(?:\\[A-Za-z]+|\\.|.)|\\(?:begin|end)|\\[A-Za-z]+|\\.|./gs)) { if (/^\\(?:left(?![a-z])|begin|[bB]igg?l)|^[([{]$|^\\[{]$|^\\langle$/.test(x)) n++; else if (/^\\(?:right(?![a-z])|end|[bB]igg?r)|^[)\]}]$|^\\[}]$|^\\rangle$/.test(x)) n--; if (n < 0) return n; } return n; }
/** Una integral de una forma, como \\int_{\\partial R}\\omega_{12}, no lleva diferencial: acaba con la forma. */
const deForma = x => /\\i*int(?:[_^](?:\{(?:[^{}]|\{[^{}]*\})*\}|\\[A-Za-z]+|\w))*\s*(?:\\bar\s*)?\\(?:omega|eta)(?:_(?:\{\w+\}|\w))?\s*(?:$|\\nobreak |[+-])/.test(x);
function prueba(tex, bloque, donde) {
  nF++; const F = preparar(tex, bloque), limpio = s => s.replace(/\\(?:nobreak|allowbreak) /g, '').replace(/\\(?:left|right|[bB]igg?[lr])(?=\s*[()])/g, '').replace(/\\cdots/g, '\\dots').replace(/\s|\\q?quad/g, '');
  if (limpio(F.map(f => f.tex).join('')) !== limpio(tex)) mal(donde, `la fórmula ha cambiado: ${tex.slice(0, 90)}`);
  for (const { tex: t, k } of F) {
    let h; try { h = katex.renderToString(t, { displayMode: bloque, throwOnError: true, strict: false, trust: true, macros: macros() }); } catch (e) { mal(donde, `${e.message.slice(0, 120)} ⟶ ${t.slice(0, 80)}`); continue; }
    const n = (h.match(/class="katex-base"/g) || []).length; nC += k.length; if (n !== k.length + 1) mal(donde, `KaTeX hace ${n} tramos y se esperaban ${k.length + 1} (${k}) ⟶ ${t.slice(0, 110)}`);
    if (bloque) t.split('\\allowbreak ').forEach((x, i, a) => { const c = i < a.length - 1 && k[i]; const antes = a.slice(0, i + 1).join(''), q = abiertos(antes); if (c && (c === 'c' ? q !== 1 : q !== 0)) mal(donde, `corte «${c}» con ${q} paréntesis abiertos ⟶ ${t.slice(0, 110)}`); if (c && c !== 'c' && /\\i*int(?![A-Za-z])/.test(x) && !/d(?:[A-Za-z]|\\[A-Za-z]+)/.test(x.slice(x.search(/\\i*int/))) && !deForma(x)) mal(donde, `corte dentro de una integral ⟶ ${t.slice(0, 110)}`); });
  }
}
for (const dir of ['contenido/', 'contenido/en/']) for (const s of [...SECCIONES.flatMap(({ id }) => [id, id + '.ej']), 'apendice', 'hilos']) {
  const f = `${dir}${s}.md`; if (!existsSync(new URL(f, raiz))) continue; const t = lee(f).replace(/^criterio:.*$/gm, ''), B = [...t.matchAll(/\$\$([\s\S]+?)\$\$/g)].map(m => m[1]), L = [...t.replace(/\$\$[\s\S]+?\$\$/g, '').matchAll(/\$([^$]+)\$/g)].map(m => m[1]); B.forEach(x => prueba(x.trim(), true, f)); L.forEach(x => prueba(x.replace(/\n/g, ' '), false, f));
}
{ const real = katex.renderToString; for (const g in GENERADORES) for (let i = 0; i < 40; i++) { const vistas = []; globalThis.window = { katex: { renderToString: (t, o) => { vistas.push([t, o.displayMode]); return real(t, o); } } }; GENERADORES[g](Math.random); globalThis.window = { katex }; for (const [t, b] of new Map(vistas.map(v => [v[0], v]))?.values() || []) prueba(t.replace(/\\(?:nobreak|allowbreak) /g, ''), !!b, 'práctica ' + g); } }
for (const [t, k] of [['A=\\int_a^b x+y\\,dt+c=\\frac12', 'rsr'], ['\\alpha:I\\to\\R^3', 'r'], ['f(x+y)=|a-b|+[c=d]', 'rs'], ['x\\in U,\\ y=1', 'lr'], ['u,v\\in\\R^3', ''], ['-x+(-y)', 's'], ['a\\le b<c', 'rr'], ['\\sum_i a_i+b_i=c', 'r'], ['u=((a+b)\\cos v,\\ (a+b)\\sin v,\\ c\\sin u)', 'rcc'], ['\\bigl\\{x:\\ x=0\\bigr\\}', ''], ['x^+-y_-=0', 'sr'], ['\\leftarrow a\\bigcup b\\not=c', ''], ['g\\big|_0+h=1', 'sr'], ['\\iint_Qf\\,du\\,dv-g=0', 'sr'], ['a_1+\\dots+a_n=b', 'ssr']]) for (const b of [true, false]) { const r = preparar(t, b).map(f => f.k).join('|'); if (r !== k) mal('caso', `${t}: «${r}» en lugar de «${k}»`); }

// ---------- 2. el reparto ----------
let nR = 0; for (let v = 0; v < 6000; v++) {
  const n = 1 + Math.floor(Math.random() * 7), w = Array.from({ length: n }, () => 15 + Math.random() ** 2 * 420), k = Array.from({ length: n - 1 }, () => 'rrrlssc'[Math.floor(Math.random() * 7)]).join(''), C = 240 + Math.random() * 500, em = 15 + Math.random() * 16, p = repartir(w, k, C, em); nR++;
  const total = w.reduce((a, b) => a + b, 0), I = [0, ...p.c, n]; if (total <= C && (p.c.length || p.s !== 1)) mal('reparto', 'parte una fórmula que cabe'); if (p.s < minima(em) || p.s > 1 || p.s * em < Math.min(12.9, .64 * em) - 1e-9) mal('reparto', `escala ${p.s} con letra de ${em}`); if (p.c.some((c, i) => i && c <= p.c[i - 1]) || p.x.some(x => x < 0)) mal('reparto', 'cortes desordenados');
  let sobra = false; for (let i = 0; i + 1 < I.length; i++) { const a = (i ? p.x[i - 1] : 0) + w.slice(I[i], I[i + 1]).reduce((a, b) => a + b, 0) * p.s; if (a > C + .5 + 1e-9) { sobra = true; if (I[i + 1] - I[i] > 1) mal('reparto', 'una línea con varios tramos se sale'); } } if (sobra === p.cabe) mal('reparto', `cabe=${p.cabe} y sobra=${sobra}`);
}
console.log(`${nF} fórmulas, ${nC} cortes posibles, ${nR} repartos. ${fallos.length ? fallos.length + ' problemas:' : 'Sin problemas.'}`); fallos.slice(0, 40).forEach(f => console.log('  ' + f)); process.exit(fallos.length ? 1 : 0);

// Fórmulas. KaTeX las compone; aquí se decide si una que no cabe se puede partir, y por dónde.
// La regla es la de un libro: nunca dentro de un paréntesis, de una integral o de una fracción. Una fórmula de bloque que
// no cabe se corta delante de una relación (=, ≤, →…), y las líneas siguientes se alinean con la primera; a veces basta con
// reducirla un poco. Delante de un + o de una ∪ que no estén encerrados, o entre las componentes de un vector, solo se corta si sale
// mejor que reducirla más. Una fórmula en línea baja entera a la línea siguiente, y solo se corta, detrás de una relación,
// si es más ancha que la columna. El navegador no parte ninguna por su cuenta.
import { T, idioma } from '../idioma/idioma.js';

/** Macros del libro. Los colores son los de las figuras. */
export const MACROS = {
  '\\azul': '\\htmlClass{m-azul}{#1}', '\\rojo': '\\htmlClass{m-rojo}{#1}', '\\verde': '\\htmlClass{m-verde}{#1}', '\\ocre': '\\htmlClass{m-ocre}{#1}', '\\tenue': '\\htmlClass{m-tenue}{#1}',
  '\\R': '\\mathbb{R}', '\\C': '\\mathbb{C}', '\\Z': '\\mathbb{Z}', '\\x': '\\mathbf{x}', '\\y': '\\mathbf{y}', '\\ip': '\\left\\langle #1,\\,#2\\right\\rangle', '\\norma': '\\left|#1\\right|', '\\dd': '\\mathop{}\\!d',
  '\\sin': '\\operatorname{sen}', '\\sinh': '\\operatorname{senh}', '\\tr': '\\operatorname{tr}', '\\sgn': '\\operatorname{sgn}', '\\SO': '\\mathrm{SO}', '\\SE': '\\mathrm{SE}', '\\so': '\\mathfrak{so}', '\\se': '\\mathfrak{se}', '\\id': '\\mathrm{id}', '\\parc': '\\frac{\\partial #1}{\\partial #2}'
};
/** Las macros en el idioma actual: «sen» en español, «sin» en inglés. */
export const macros = () => idioma() === 'es' ? { ...MACROS } : { ...MACROS, '\\sin': '\\operatorname{sin}', '\\sinh': '\\operatorname{sinh}' };
/** Traduce las palabras que van dentro de una fórmula, en \text{…}. */
const traducirTeX = tex => idioma() === 'es' ? tex : tex.replace(/\\text\{(\s*)([^{}]*?)(\s*)\}/g, (_, a, s, b) => `\\text{${a}${T(s)}${b}}`);

// ---------- dónde se puede cortar ----------
const cj = s => new Set(s.split(' '));
const RELACION = cj('= < > \\le \\leq \\ge \\geq \\ne \\neq \\equiv \\approx \\sim \\simeq \\cong \\to \\rightarrow \\longrightarrow \\mapsto \\longmapsto \\Rightarrow \\Longrightarrow \\implies \\iff \\Leftrightarrow \\Longleftrightarrow \\lt \\gt \\ll \\gg \\propto');
const ATADA = cj(': \\in \\notin \\ni \\subset \\subseteq \\supset \\supseteq \\perp \\parallel \\mid \\hookrightarrow \\leftarrow \\gets \\longleftarrow \\Leftarrow \\leftrightarrow \\twoheadrightarrow \\prec \\succ \\asymp \\doteq \\vdash \\dashv \\models \\triangleq \\coloneqq \\smile \\frown \\bowtie \\preceq \\succeq \\sqsubset \\sqsubseteq \\nmid \\nparallel \\rightharpoonup');
const OPERACION = cj('+ - − * \\pm \\mp \\cdot \\times \\wedge \\vee \\circ \\bullet \\ast \\star \\div \\otimes \\oplus \\odot \\cup \\cap \\setminus \\sqcup \\uplus \\amalg \\rtimes \\ltimes \\bmod \\land \\lor'), SUMA = cj('+ - − \\pm \\mp \\cup \\sqcup');
const ESPACIO = cj('\\, \\; \\! \\: \\> \\  \\quad \\qquad ~ \\thinspace \\enspace \\nobreak \\allowbreak'), INTEGRAL = cj('\\int \\iint \\iiint \\oint'), ALCANCE = cj('\\sum \\prod \\lim \\sup \\inf \\min \\max \\bigcup \\bigcap \\bigoplus');
/** Tras el nombre de una función, un signo no es una operación: KaTeX no corta ahí. */
const FUNCION = cj('\\sin \\cos \\tan \\cot \\sec \\csc \\sinh \\cosh \\tanh \\arcsin \\arccos \\arctan \\log \\ln \\exp \\det \\dim \\ker \\arg \\deg \\hom \\gcd \\Pr \\tr \\sgn \\operatorname \\operatorname* \\mathop');
const PIEZA = /\\(?:left|right|[bB]igg?[lrm]?)(?![A-Za-z])\s*(?:\\[A-Za-z]+|\\[^A-Za-z]|[^\\\s])|\\not(?![A-Za-z])\s*(?:\\[A-Za-z]+|[^\\\s])|\\(?:begin|end)\s*\{[^}]*\}|\\[A-Za-z]+|\\[^A-Za-z]|\s+|[^\\\s]/g;
const ABRE = /^(?:[([]|\\\{|\\langle|\\l(?:vert|Vert|floor|ceil|brace|brack))$/, CIERRA = /^(?:[)\]]|\\\}|\\rangle|\\r(?:vert|Vert|floor|ceil|brace|brack))$/, BARRA = /^(?:\||\\\||\\[vV]ert)$/;
const grupo = t => t === '{' || /^\\(?:left(?![a-z])|begin)/.test(t) ? 1 : t === '}' || /^\\(?:right(?![a-z])|end)/.test(t) ? -1 : 0;
const vacia = t => ESPACIO.has(t) || /^\s+$/.test(t);
/** Índice de la pieza que cierra el grupo o el paréntesis abierto en i. */
function cierre(S, i) { let n = 0; for (let j = i; j < S.length; j++) { const g = grupo(S[j]), d = /^\\[bB]igg?([lr])/.exec(S[j])?.[1]; n += g || (d ? (d === 'l' ? 1 : -1) : ABRE.test(S[j]) ? 1 : CIERRA.test(S[j]) ? -1 : 0); if (!n) return j; } return -1; }
/** Un vector largo escrito con \left( … \right) pasa a llevar paréntesis del mismo tamaño que no forman grupo: así se puede cortar entre componentes. */
function soltarVectores(S, bloque) {
  let g = 0; for (let i = 0; i < S.length; i++) {
    if (!g && /^\\left\s*\($/.test(S[i])) {
      const j = cierre(S, i); let n = 0, comas = 0; if (j < 0 || !/^\\right\s*\)$/.test(S[j])) return S; const dentro = S.slice(i + 1, j); for (const t of dentro) { n += grupo(t) || (ABRE.test(t) ? 1 : CIERRA.test(t) ? -1 : 0); if (t === ',' && !n) comas++; }
      if (comas && dentro.join('').length > 44) { const m = /class="mopen[^>]*>(?:<span class="delimsizing (size[1-4]|mult)">)?/.exec(componerTeX(S.slice(i, j + 1).join(''), bloque)), b = { size1: '\\big', size2: '\\Big', size3: '\\bigg', size4: '\\Bigg' }[m?.[1]]; if (m && m[1] !== 'mult') { S[i] = b ? b + 'l(' : '('; S[j] = b ? b + 'r)' : ')'; } }
      i = j; continue;
    }
    g += grupo(S[i]);
  } return S;
}
/** Marca los cortes permitidos con \allowbreak y prohíbe los demás con \nobreak. Devuelve una fila por cada fórmula separada con \quad o \qquad;
 *  k es la clase de cada corte: r relación, l coma entre fórmulas, s suma, c componente. */
export function preparar(tex, bloque = false) {
  if (tex.length > 1500) return [{ tex, k: '' }]; const S = soltarVectores(tex.match(PIEZA) || [], bloque), filas = [], queda = i => { for (i++; i < S.length; i++) if (!vacia(S[i])) return true; return false; }, sig = i => { for (i++; i < S.length; i++) if (!vacia(S[i])) return S[i]; return ''; };
  // KaTeX centra los puntos de «a + … + b» si ve el signo que los sigue; con un corte en medio no lo ve, y se le pide.
  const antes = s => s.replace(/\\dots\s*$/, '\\cdots ');
  let out = '', k = '', g = 0, pila = [], prev = '', ambito = 0, guion = false, nombre = false; const fila = () => { out = out.trim().replace(/\\nobreak$/, ''); if (out) filas.push({ tex: out, k }); out = k = prev = ''; pila = []; ambito = 0; };
  const separa = t => bloque && (t === '\\quad' || t === '\\qquad'), tras = i => { while (i + 1 < S.length && vacia(S[i + 1]) && !separa(S[i + 1])) out += S[++i]; return i; };
  for (let i = 0; i < S.length; i++) {
    const t = S[i], G = grupo(t); if (/^\s+$/.test(t)) { out += t; continue; }
    if (g || G) { g += G; out += t; if (!g) { if (!guion) prev = nombre ? 'o' : 'x'; guion = nombre = false; } continue; }
    if (guion) { out += t; guion = false; continue; } if (t === '^' || t === '_') { out += t; guion = true; continue; }
    const p = pila.length, libre = !p && !guion;
    if (ESPACIO.has(t)) { if (libre && separa(t)) fila(); else out += t; continue; }
    if (RELACION.has(t) || ATADA.has(t) || /^\\(?:not(?![A-Za-z])|[bB]igg?m)/.test(t)) {
      const c = libre && RELACION.has(t) && prev && prev !== 'r' && queda(i); if (c) { k += 'r'; out = antes(out); } out += !c ? `${t}\\nobreak ` : bloque ? `\\allowbreak ${t}\\nobreak ` : t; prev = 'r'; if (!p) ambito = 0; continue;
    }
    if (OPERACION.has(t)) { const c = libre && !ambito && SUMA.has(t) && prev === 'x' && queda(i); if (c) { k += 's'; out = antes(out); } out += !c ? `${t}\\nobreak ` : bloque ? `\\allowbreak ${t}\\nobreak ` : t; prev = 'b'; continue; }
    if (t === ',' || t === ';') { const c = libre && !ambito ? (/^\\(?: |;|q?quad)$/.test(S[i + 1]) ? 'l' : '') : p === 1 && pila[0] === 'v' ? 'c' : ''; out += t; prev = ','; if (c && queda(i)) { i = tras(i); if (!separa(S[i + 1])) { out += '\\allowbreak '; k += c; } } continue; }
    const m = /^\\[bB]igg?([lrm]?)\s*(.*)$/s.exec(t), d = m ? m[2] : t;
    if (BARRA.test(d) && !(m && m[1])) { if (pila.at(-1) === '|') { pila.pop(); prev = 'x'; } else if (sig(i) !== '_') { pila.push('|'); prev = '('; } else prev = 'x'; out += t; continue; }
    if (m?.[1] === 'l' || m?.[1] !== 'r' && ABRE.test(d)) { const j = cierre(S, i); pila.push(j > 0 && S.slice(i + 1, j).join('').length > 26 ? 'v' : '('); prev = '('; out += t; continue; }
    if (m?.[1] === 'r' || CIERRA.test(d)) { pila.pop(); prev = 'x'; out += t; continue; }
    if (!p && INTEGRAL.has(t)) ambito = 1; else if (!p && ALCANCE.has(t)) ambito = 2; else if (t === 'd' && ambito === 1 && !p && /^(?:[A-Za-z]|\\[A-Za-z]+)$/.test(sig(i))) { out += t; while (vacia(S[++i])) out += S[i]; out += S[i]; ambito = 0; prev = 'x'; continue; }
    out += t; nombre = /^\\(operatorname|mathop)$/.test(t); prev = FUNCION.has(t) || ALCANCE.has(t) || INTEGRAL.has(t) ? 'o' : 'x';
  } fila(); return bloque ? filas : filas.length ? filas : [{ tex, k: '' }];
}

// ---------- de TeX a HTML ----------
const cacheTeX = new Map(), limpia = h => h.replace(/\\(?:nobreak|allowbreak) /g, '');
const componerTeX = (t, bloque) => window.katex.renderToString(t, { displayMode: bloque, throwOnError: false, trust: c => c.command === '\\htmlClass', strict: false, macros: macros() });
/** Las filas de una fórmula, ya compuestas. poner(tex) la compone y puede lanzar un error. */
export function envolver(tex, bloque, poner, tras = '') {
  let F; try { F = preparar(tex, bloque).map(({ tex: t, k }) => [limpia(poner(t)), k]); } catch { F = [[poner(tex), '']]; } const K = k => k ? ` data-k="${k}"` : '';
  return bloque ? `<x-tex class="katex-display">${F.map(([h, k]) => `<span class="fila"${K(k)}>${h.replace(/^<span class="katex-display">([^]*)<\/span>$/, '$1')}</span>`).join('')}</x-tex>` : `<x-tex class="nb"${K(F[0][1])}>${F[0][0]}${tras}</x-tex>`;
}
function pedida(clave, tex, hacer) {
  const k = idioma() + clave + tex; if (cacheTeX.has(k)) return cacheTeX.get(k); let h; try { h = hacer(traducirTeX(tex)); } catch { h = tex.replace(/[&<>]/g, ''); } if (cacheTeX.size > 1500) cacheTeX.clear(); cacheTeX.set(k, h); return h;
}
/** Fórmula de bloque, o un rótulo suelto (que no se parte). Para una fórmula dentro de un texto está texLinea. */
export const texHTML = (tex, bloque = false) => bloque ? pedida('B', tex, t => envolver(t, true, x => componerTeX(x, true))) : pedida('R', tex, t => `<span class="nb">${componerTeX(t, false)}</span>`);
/** Fórmula dentro de un texto, junto con el signo de puntuación que la sigue. */
export const texLinea = (tex, tras = '') => pedida('L' + tras + '\u0000', tex, t => envolver(t, false, x => componerTeX(x, false), tras));

// ---------- reparto en líneas ----------
/** Coste de cortar según la clase del corte. Una línea más cuesta 10; reducir la letra, lo que diga mengua(). */
const PENA = { r: 0, l: 1, c: 26, s: 10 }, LINEA = 10, mengua = s => 40 * (1 - s) + 430 * (1 - s) ** 2;
/** Hasta dónde se puede reducir una fórmula con cuerpo de letra em (px): al 64 %, o a 12.9 px si la letra elegida es grande. Por debajo de eso ya no se lee. */
export const minima = em => Math.min(.64, 12.9 / em);
/** Reparte tramos de anchuras w (px, a tamaño normal) en líneas de anchura C. k[i] es la clase del corte que hay entre los tramos i e i + 1, y em el cuerpo de letra.
 *  Elige lo más barato entre reducir un poco la fórmula y partirla. Devuelve { s: escala, c: tramos que empiezan línea, x: sus sangrías, cabe }. */
export function repartir(w, k, C, em, escala = 0) {
  const n = w.length, suma = (i, j) => { let a = 0; while (i < j) a += w[i++]; return a; }, total = suma(0, n), una = (s, cabe = true) => ({ s, c: [], x: [], cabe }); C += .5;
  if (total * (escala || 1) <= C) return una(escala || 1); const M = minima(em); let mejor = null, coste = Infinity; if (!escala && C / total >= M) { mejor = una(C / total); coste = mengua(C / total); }
  const r1 = k.indexOf('r') + 1, cabeza = r1 ? suma(0, r1) : 0, escalas = escala ? [escala] : []; if (!escala) { for (let s = 1; s > M + .005; s -= .03) escalas.push(+s.toFixed(2)); escalas.push(M); }
  const prueba = (s, forzar) => {
    const x0 = (i, S) => !i || k[i - 1] === 'l' ? 0 : S + (k[i - 1] === 'r' ? 0 : (k[i - 1] === 's' ? 1.35 : 1.75) * em * s);
    for (const [e, S] of [[0, cabeza * s], [2, 2.2 * em * s], [3, em * s], [4, 0]]) {
      if (!e && (!r1 || S > .5 * C)) continue; const f = Array(n + 1).fill(null); f[n] = { p: e + mengua(s) };
      for (let i = n - 1; i >= 0; i--) { if (i && !PENA.hasOwnProperty(k[i - 1])) continue; let a = x0(i, S); for (let j = i + 1; j <= n; j++) {
        a += w[j - 1] * s; const sobra = a > C; if (sobra && !(forzar && j === i + 1)) break; if (!f[j]) continue;
        const p = f[j].p + (sobra ? 1000 : 0) + (j < n ? LINEA + PENA[k[j - 1]] + (!i && j === r1 && a < .3 * C ? 8 : 0) : 0); if (!f[i] || p < f[i].p) f[i] = { p, j };
      } }
      if (f[0] && f[0].p < coste) { coste = f[0].p; const c = [], x = []; for (let i = f[0].j; i < n; i = f[i].j) { c.push(i); x.push(x0(i, S)); } mejor = { s, c, x, cabe: coste < 1000 }; }
    }
  };
  escalas.forEach(s => prueba(s, false)); if (!mejor) prueba(escalas.at(-1), true); return mejor || una(escala || M, false);
}

// ---------- medida y ajuste en la página ----------
const vivas = new Set(), bloques = new WeakMap(), oyentes = new Set(), pendientes = new Set(); let cita = '';
/** Si KaTeX ha hecho otros tramos que los previstos, no se corta. */
const segura = (k, w) => k.length === w.length - 1 ? k : '?'.repeat(Math.max(0, w.length - 1));
/** Avisa cuando el ajuste cambia la altura de alguna fórmula. Devuelve la función que deja de avisar. */
export const alAjustar = f => { oyentes.add(f); return () => oyentes.delete(f); };
const pedir = (els, ya) => { for (const e of els) pendientes.add(e); if (cita === 'ya' || !ya && cita) return; cita = ya ? 'ya' : 'luego'; (ya ? queueMicrotask : requestAnimationFrame)(() => ajustar()); };
const bases = e => [...e.querySelectorAll('.katex-html>.katex-base,.katex-html>.tr>.katex-base')], escalaDe = e => +e.style.getPropertyValue('--fx') || 1, ponEscala = (e, s) => s === 1 ? e.style.removeProperty('--fx') : e.style.setProperty('--fx', s.toFixed(4));
const estilo = b => { const c = getComputedStyle(b); return { C: b.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight), em: parseFloat(c.fontSize) }; };
function bloqueDe(e) { let p = e.parentElement; while (p?.parentElement && /^(inline|contents)$/.test(getComputedStyle(p).display)) p = p.parentElement; return p; }
const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(es => { for (const { target: b } of es) { const d = bloques.get(b); if (d && d.clave !== clave(b)) pedir(d.els); } });
const clave = b => `${b.clientWidth} ${getComputedStyle(b).fontSize}`;

/** Ajusta las fórmulas pendientes, o las que se indiquen. Primero mide todas y después escribe. A una de bloque se le quitan 2 px: KaTeX deja a la derecha de los subíndices una tira invisible de ese ancho, y sin ellos la fórmula se podría desplazar. */
export function ajustar(lista) {
  const L = [...(lista || pendientes)].filter(e => e.isConnected); if (!lista) { pendientes.clear(); cita = ''; } if (!L.length) return; let cambio = false;
  const B = new Map(), de = b => { let d = B.get(b); if (!d) B.set(b, d = estilo(b)); return d; }, bloq = [], lin = [];
  for (const e of L) {
    const b = bloqueDe(e); if (!b) continue; if (e._b !== b) { salir(e); e._b = b; let d = bloques.get(b); if (!d) { bloques.set(b, d = { els: new Set() }); ro?.observe(b); } d.els.add(e); }
    if (e.classList.contains('katex-display')) { const C = e.clientWidth - 2; if (C > 0) bloq.push([e, C, [...e.querySelectorAll(':scope>.fila')].map(f => { const s = escalaDe(f), w = bases(f).map(x => x.getBoundingClientRect().width / s); return { f, w, k: f.dataset.k || '', em: parseFloat(getComputedStyle(f).fontSize) / s }; })]); }
    else { const d = de(b), s = escalaDe(e), w = bases(e).map(x => x.getBoundingClientRect().width / s), W = w.reduce((a, x) => a + x, 0) + (e.lastChild?.nodeType === 3 ? e.lastChild.length * d.em * .3 : 0); if (d.C > 0 && W) lin.push({ e, w, W, C: d.C, k: e.dataset.k || '' }); }
  }
  for (const [e, C, F] of bloq) {
    const P = F.map(({ w, k, em }) => repartir(w, segura(k, w), C, em)), s = Math.min(...P.map(p => p.s)); F.forEach((x, i) => { const p = P[i].s === s ? P[i] : repartir(x.w, segura(x.k, x.w), C, x.em, s), q = `${p.s.toFixed(4)} ${p.c.map((c, j) => c + ':' + p.x[j].toFixed(1))}`; P[i] = p; if ((x.f.dataset.p || '1.0000 ') !== q) { cambio = true; partir(x.f, p, q); } }); e.classList.toggle('desborda', P.some(p => !p.cabe));
  }
  for (const x of lin) { const antes = x.e.classList.contains('suelta'), s = x.C / x.W; if (antes) { recoger(x.e); cambio = true; } if (s >= .9) ponEscala(x.e, Math.min(1, s)); else { soltar(x); cambio = true; } }
  for (const e of L) { const d = e._b && bloques.get(e._b); if (d) d.clave = clave(e._b); } if (cambio) oyentes.forEach(f => f());
}
function partir(f, p, q) {
  f.querySelectorAll('br.corte').forEach(b => b.remove()); const B = bases(f); B.forEach(b => b.style.removeProperty('margin-left')); ponEscala(f, p.s); f.classList.toggle('partida', p.c.length > 0); f.dataset.p = q;
  p.c.forEach((i, j) => { const c = document.createElement('br'); c.className = 'corte'; B[i].before(c); if (p.x[j]) B[i].style.marginLeft = p.x[j].toFixed(2) + 'px'; });
}
/** Corta detrás de una relación una fórmula en línea más ancha que la columna; si un tramo es más ancho que la columna, también por dentro, y si no basta se reduce. */
function soltar({ e, w, k, C }) {
  const B = bases(e), G = []; k = segura(k, w); let t = [0]; for (let i = 1; i < B.length; i++) if (/[rl]/.test(k[i - 1])) { G.push(t); t = [i]; } else t.push(i); G.push(t);
  const ancho = t => t.reduce((a, i) => a + w[i], 0), fino = G.flatMap(t => { if (ancho(t) <= C) return [t]; const r = []; let u = [t[0]]; const cl = t.slice(1).some(i => k[i - 1] === 'c') ? 'c' : 's'; for (const i of t.slice(1)) if (k[i - 1] === cl) { r.push(u); u = [i]; } else u.push(i); r.push(u); return r; }), M = Math.max(...fino.map(ancho)) + 6;
  if (B.length) for (const t of fino) { const s = document.createElement('span'); s.className = 'tr'; B[t[0]].before(s); s.append(...t.map(i => B[i])); } e.classList.add('suelta'); ponEscala(e, M > C ? Math.max(.64, C / M) : 1);
}
function recoger(e) { e.querySelectorAll('.tr').forEach(s => s.replaceWith(...s.childNodes)); e.classList.remove('suelta'); ponEscala(e, 1); }
function salir(e) { const d = e._b && bloques.get(e._b); if (d) { d.els.delete(e); if (!d.els.size) { ro?.unobserve(e._b); bloques.delete(e._b); } } e._b = null; }

if (typeof HTMLElement !== 'undefined' && !customElements.get('x-tex')) {
  customElements.define('x-tex', class extends HTMLElement { connectedCallback() { vivas.add(this); pedir([this], true); } disconnectedCallback() { vivas.delete(this); salir(this); } });
  document.fonts?.addEventListener?.('loadingdone', () => pedir(vivas));
}

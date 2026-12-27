// Base común de las vistas 2D y 3D: tamaño, nitidez y rótulos en KaTeX sobre el lienzo.
import { colorCSS } from './paleta.js';
import { T, idioma } from '../idioma/idioma.js';

const cacheTeX = new Map();
export function texHTML(tex, bloque = false) {
  const k = idioma() + (bloque ? 'B' : '') + tex; if (cacheTeX.has(k)) return cacheTeX.get(k); tex = traducirTeX(tex);
  const uno = t => window.katex.renderToString(t, { displayMode: bloque, throwOnError: false, trust: c => c.command === '\\htmlClass', strict: false, macros: macros() });
  let h; try { const P = bloque ? partes(tex) : [tex]; h = P.length < 2 ? uno(tex) : `<span class="katex-display varias">${P.map(t => uno(t).replace(/^<span class="katex-display">([^]*)<\/span>$/, '$1')).join('')}</span>`; } catch (e) { h = tex.replace(/[&<>]/g, ''); }
  if (cacheTeX.size > 1500) cacheTeX.clear(); cacheTeX.set(k, h); return h;
}
/** Traduce las palabras que van dentro de una fórmula, en \text{…}. */
const traducirTeX = tex => idioma() === 'es' ? tex : tex.replace(/\\text\{(\s*)([^{}]*?)(\s*)\}/g, (_, a, s, b) => `\\text{${a}${T(s)}${b}}`);
/** Una fórmula con \qquad son varias, una al lado de otra: si la columna es estrecha, cada una baja a su línea. */
function partes(t) {
  const r = ['']; let n = 0; for (const [s] of t.matchAll(/\\[A-Za-z]+|\\.|[{}]|[^\\{}]+/gs)) { if (s === '\\qquad' && !n) { r.push(''); continue; } if (/^(\{|\\left|\\begin)$/.test(s)) n++; else if (/^(\}|\\right|\\end)$/.test(s)) n--; r[r.length - 1] += s; } return r.map(x => x.trim()).filter(Boolean);
}
/** Macros del libro. Los colores son los de las figuras. */
export const MACROS = {
  '\\azul': '\\htmlClass{m-azul}{#1}', '\\rojo': '\\htmlClass{m-rojo}{#1}', '\\verde': '\\htmlClass{m-verde}{#1}', '\\ocre': '\\htmlClass{m-ocre}{#1}', '\\tenue': '\\htmlClass{m-tenue}{#1}',
  '\\R': '\\mathbb{R}', '\\C': '\\mathbb{C}', '\\Z': '\\mathbb{Z}', '\\x': '\\mathbf{x}', '\\y': '\\mathbf{y}', '\\ip': '\\left\\langle #1,\\,#2\\right\\rangle', '\\norma': '\\left|#1\\right|', '\\dd': '\\mathop{}\\!d',
  '\\sin': '\\operatorname{sen}', '\\sinh': '\\operatorname{senh}', '\\tr': '\\operatorname{tr}', '\\sgn': '\\operatorname{sgn}', '\\SO': '\\mathrm{SO}', '\\SE': '\\mathrm{SE}', '\\so': '\\mathfrak{so}', '\\se': '\\mathfrak{se}', '\\id': '\\mathrm{id}', '\\parc': '\\frac{\\partial #1}{\\partial #2}'
};
/** Las macros en el idioma actual: «sen» en español, «sin» en inglés. */
export const macros = () => idioma() === 'es' ? { ...MACROS } : { ...MACROS, '\\sin': '\\operatorname{sin}', '\\sinh': '\\operatorname{sinh}' };
export const numero = (v, d = 3) => {
  if (v === null || v === undefined || Number.isNaN(v)) return '—'; if (!Number.isFinite(v)) return v > 0 ? '∞' : '−∞';
  const r = Math.abs(v) < 0.5 * 10 ** -d ? 0 : v, s = r.toFixed(d).replace('-', '−'); return idioma() === 'es' ? s.replace('.', ',') : s;
};
/** (1,20; 0,50) en español y (1.20, 0.50) en inglés. */
export const tupla = (xs, d = 2) => `(${xs.map(x => numero(x, d)).join(idioma() === 'es' ? '; ' : ', ')})`;

export class Vista {
  constructor(fig, op = {}) {
    this.fig = fig; this.op = op; this.objetos = []; this.rotulos = []; this.sucia = true; this.w = this.h = 0;
    const d = this.nodo = document.createElement('div'); d.className = 'vista ' + (op.clase || '');
    d.style.aspectRatio = op.razon || '4 / 3'; if (op.ancho) d.style.setProperty('--parte', op.ancho); if (op.minimo) d.style.minWidth = op.minimo;
    this.lienzo = document.createElement('canvas'); this.ctx = this.lienzo.getContext('2d'); this.lienzo.setAttribute('role', 'img');
    this.capa = document.createElement('div'); this.capa.className = 'rotulos'; this.capa.setAttribute('aria-hidden', 'true');
    d.append(this.lienzo, this.capa);
    if (op.titulo) { const t = document.createElement('div'); t.className = 'vista-titulo'; t.innerHTML = op.tituloTeX ? texHTML(op.titulo) : ''; if (!op.tituloTeX) t.textContent = T(op.titulo); d.append(t); }
    this.ro = new ResizeObserver(() => this.medir()); this.ro.observe(d);
  }
  medir() {
    const r = this.nodo.getBoundingClientRect(); if (!r.width || !r.height) return;
    let dpr = Math.min(window.devicePixelRatio || 1, 2.5); const tope = 3.4e6; if (r.width * r.height * dpr * dpr > tope) dpr = Math.sqrt(tope / (r.width * r.height));
    const W = Math.round(r.width * dpr), H = Math.round(r.height * dpr); if (W === this.lienzo.width && H === this.lienzo.height && dpr === this.dpr) return;
    this.dpr = dpr; this.w = r.width; this.h = r.height; this.lienzo.width = W; this.lienzo.height = H; this.sucia = true; this.fig.pedir();
  }
  marcar() { this.sucia = true; this.fig.pedir(); }

  /** Rótulo en TeX anclado a un punto de la escena; dx, dy en píxeles. */
  rotulo(tex, { color = 'tinta', dx = 0, dy = -14, texto = false, clase = '' } = {}) {
    const e = document.createElement('span'); e.className = 'rotulo ' + clase; if (texto) e.textContent = T(tex); else e.innerHTML = texHTML(tex); e.style.color = `var(--fig-${color}, ${color})`; this.capa.append(e);
    const vista = this, r = { e, eje: clase === 'eje', p: null, dx, dy, tex, visible: true, an: 0, /** media anchura en píxeles */ medio() { return r.an ||= e.offsetWidth / 2 || 0; }, poner(p, ox, oy) { r.p = p; if (ox !== undefined) { r.dx = ox; r.dy = oy; } vista.sucia = true; return r; }, ver(b) { r.visible = b; vista.sucia = true; return r; }, texto(t) { if (t !== r.tex) { r.tex = t; r.an = 0; if (texto) e.textContent = T(t); else e.innerHTML = texHTML(t); } return r; } };
    this.rotulos.push(r); return r;
  }
  colocarRotulos(proy) {
    for (const r of this.rotulos) {
      const q = r.visible && r.p ? proy(r.p) : null; if (!q || !(q[0] > -60 && q[0] < this.w + 60 && q[1] > -40 && q[1] < this.h + 40)) { r.e.style.display = 'none'; continue; }
      r.e.style.display = ''; let x = q[0] + r.dx, y = q[1] + r.dy; const m = r.eje ? 0 : r.medio() + 1; // si el punto se ve, su nombre no se sale por los lados
      if (m > 1 && q[0] >= 0 && q[0] <= this.w && 2 * m < this.w) { const z = Math.min(this.w - m, Math.max(m, x)); if (Math.abs(z - x) > 5 && Math.abs(r.dy) < 10) y -= 14; x = z; } r.e.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
    }
  }
  /** Asa arrastrable. pos() -> punto de la escena; mover(evento {x,y}) recibe píxeles. */
  asa(pos, mover, { etiqueta = 'Punto móvil', teclado } = {}) {
    etiqueta = T(etiqueta); const e = document.createElement('div'); e.className = 'asa'; e.tabIndex = 0; e.setAttribute('role', 'slider'); e.setAttribute('aria-label', etiqueta); e.setAttribute('aria-valuetext', etiqueta); this.nodo.append(e);
    const a = { e, pos, visible: true, ver(b) { a.visible = b; e.style.display = b ? '' : 'none'; } }; let dx = 0, dy = 0;
    e.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); e.setPointerCapture(ev.pointerId); e.classList.add('activa'); const r = this.nodo.getBoundingClientRect(); dx = ev.clientX - r.left - a.x; dy = ev.clientY - r.top - a.y; e.focus({ preventScroll: true }); });
    e.addEventListener('pointermove', ev => { if (!e.hasPointerCapture(ev.pointerId)) return; const r = this.nodo.getBoundingClientRect(); mover({ x: ev.clientX - r.left - dx, y: ev.clientY - r.top - dy }); this.fig.cambiar(); });
    const fin = () => e.classList.remove('activa'); e.addEventListener('pointerup', fin); e.addEventListener('pointercancel', fin);
    if (teclado) e.addEventListener('keydown', ev => { const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[ev.key]; if (!m) return; ev.preventDefault(); ev.stopPropagation(); teclado(...m); this.fig.cambiar(); });
    this.asas = this.asas || []; this.asas.push(a); return a;
  }
  colocarAsas(proy) { for (const a of this.asas || []) { if (!a.visible) continue; const p = a.pos(), q = p && proy(p); if (!q) { a.e.style.display = 'none'; continue; } a.e.style.display = ''; a.x = q[0]; a.y = q[1]; a.e.style.transform = `translate(${q[0].toFixed(1)}px, ${q[1].toFixed(1)}px) translate(-50%, -50%)`; } }
  soltar() { this.ro.disconnect(); this.objetos.forEach(o => o.buf?.soltar()); }
}
export { colorCSS };

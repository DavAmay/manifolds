// El lugar de lectura. El texto cambia de medida mientras se lee: una figura que se monta, el iPad que gira, otro tamaño
// de letra, una respuesta que se abre. Aquí se recuerda qué hay arriba del todo y se vuelve ahí, tanto en el texto corrido
// como en el libro de páginas. Las dos clases tienen la misma forma: bloque(), pieza(), irA(e), recalcular(), soltar() y, para
// lo que se abre debajo de un párrafo, descubrir(e), que lo deja a la vista, y quedar(e), que al cerrarlo vuelve a su enlace.
import { h, icono } from './dom.js';
import { T } from '../idioma/idioma.js';

const TROZO = 'p,li,h2,h3,tr,figcaption,.fig,.lamina-hueco,x-tex.katex-display,.b,textarea', LINEA = 66, ARRIBA = 64; // ARRIBA: el scroll-padding-top de libro.css
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Si lo que se leía se ha ocultado, el primer antepasado que todavía se ve. */
const aLaVista = e => { while (e && !e.getClientRects().length) e = e.parentElement; return e; };
/** Abre lo que tenga plegado a «e»: una respuesta, una pista, un paso o un enunciado preciso. Cada pieza lo hace con su abrir(), para que sus botones lo sepan. */
export const destapar = e => { for (let c, n = 9; n-- && (c = e.closest('[hidden]'));) { c.abrir?.(); c.hidden = false; } };

// ---------- texto corrido ----------
export class Corrida {
  constructor(art, hijos, alCambiar = () => { }) {
    this.a = art; this.hijos = hijos; document.documentElement.style.overflowAnchor = 'none'; // Safari no compensa y Chrome sí: lo hacemos nosotros en todos
    this.sc = () => { if (this.yendo) this.llegar(); else this.volver(); alCambiar(); }; this.gesto = () => { this.yendo = null; clearTimeout(this.t); };
    addEventListener('scroll', this.sc, { passive: true }); for (const t of ['wheel', 'touchstart', 'keydown']) addEventListener(t, this.gesto, { passive: true });
    this.ro = new ResizeObserver(() => { if (!this.yendo) this.volver(); }); this.ro.observe(art); this.marcar();
  }
  bloque() { return this.hijos().find(e => e.getBoundingClientRect().bottom > LINEA); }
  pieza() { return this.l?.e; }
  marcar(e) {
    if (!e) { const b = this.bloque(); e = b && ([...b.querySelectorAll(TROZO)].find(x => { const r = x.getBoundingClientRect(); return r.height && r.bottom > LINEA; }) || b); } if (!e) { this.l = null; return; }
    const r = e.getBoundingClientRect(); this.l = { e, y: r.top, s: scrollY, W: this.a.clientWidth, f: r.height ? Math.max(0, (LINEA - r.top) / r.height) : 0 };
  }
  /** Cuánto se ha movido lo que se leía sin que nadie desplazara la página. Si ha cambiado el ancho, los párrafos tienen otra altura y se conserva la proporción. */
  volver() {
    const l = this.l; if (l?.s && l.e.isConnected) {
      const e = aLaVista(l.e), r = e?.getBoundingClientRect(); let d = 0;
      if (r) d = e !== l.e ? Math.min(0, r.top - ARRIBA) : l.W === this.a.clientWidth ? r.top - (l.y + l.s - scrollY) : r.top + l.f * r.height - (l.f ? LINEA : l.y);
      if (Math.abs(d) > 1) scrollBy(0, d);
    } this.marcar();
  }
  recalcular() { }
  irA(e, suave) {
    if (!e) { scrollTo({ top: 0, behavior: suave && !quieto() ? 'smooth' : 'auto' }); return; } const lejos = Math.abs(e.getBoundingClientRect().top - ARRIBA) > innerHeight * 1.6;
    if (suave && !lejos && !quieto()) { this.yendo = e; this.llegar(); e.scrollIntoView({ block: 'start', behavior: 'smooth' }); } else { e.scrollIntoView({ block: 'start' }); this.marcar(e); }
  }
  /** Si lo que se acaba de abrir queda por debajo de la pantalla, sube lo justo para que se vea empezar. */
  descubrir(e) { this.marcar(); const r = e.getBoundingClientRect(), d = r.top + Math.min(r.height, innerHeight * .45) - innerHeight + 24; if (d > 0 && r.top - d > ARRIBA + 60) scrollBy({ top: d, behavior: quieto() ? 'auto' : 'smooth' }); }
  quedar(e) { const r = e.getBoundingClientRect(); if (r.top < LINEA || r.top > innerHeight - 40) e.scrollIntoView({ block: 'center' }); this.marcar(); }
  llegar() { clearTimeout(this.t); this.t = setTimeout(() => { const e = this.yendo; this.yendo = null; if (e && Math.abs(e.getBoundingClientRect().top - ARRIBA) > 2) e.scrollIntoView({ block: 'start' }); this.marcar(e); }, 160); }
  soltar() { this.ro.disconnect(); clearTimeout(this.t); removeEventListener('scroll', this.sc); for (const t of ['wheel', 'touchstart', 'keydown']) removeEventListener(t, this.gesto); document.documentElement.style.overflowAnchor = ''; }
}

// ---------- libro de páginas: columnas de altura fija y desplazamiento horizontal ----------
export class Paginas {
  constructor(marco, art, hijos, alCambiar = () => { }) {
    this.m = marco; this.a = art; this.hijos = hijos; this.actual = 0; this.meta = null; this.lugar = null; marco.classList.add('en-paginas'); this.marcas = h('div', { class: 'pag-marcas', 'aria-hidden': 'true' }); marco.append(this.marcas); marco.tabIndex = 0; marco.setAttribute('aria-label', T('Página del libro. Usa las flechas para avanzar.'));
    const pasa = d => this.ir((this.meta ?? this.actual) + d, true);
    this.num = h('span', { role: 'status' }); this.pie = h('nav', { class: 'pag-pie', 'aria-label': 'Páginas' }, h('button', { type: 'button', class: 'b liso', 'aria-label': 'Página anterior', onclick: () => pasa(-1) }, icono('atras')), this.num, h('button', { type: 'button', class: 'b liso', 'aria-label': 'Página siguiente', onclick: () => pasa(1) }, icono('adelante'))); marco.after(this.pie);
    this.sc = () => { if (marco.clientWidth !== this.W) return; const p = Math.round(marco.scrollLeft / this.W); if (p !== this.actual) { this.actual = p; if (this.meta == null) this.lugar = this.primero(p); this.pinta(); alCambiar(); } this.enMarcha(); }; marco.addEventListener('scroll', this.sc, { passive: true });
    this.dedo = e => { this.tocando = e.touches.length > 0; this.enMarcha(); }; for (const t of ['touchstart', 'touchend', 'touchcancel']) marco.addEventListener(t, this.dedo, { passive: true });
    this.tecla = e => { if (e.target.closest?.('input,textarea,[role=slider],[role=radio],dialog')) return; const d = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key] || (e.key === ' ' && e.target.tagName !== 'BUTTON' ? 1 : 0); if (d) { e.preventDefault(); pasa(d); } }; addEventListener('keydown', this.tecla);
    this.toque = e => { if (e.target.closest('a,button,input,textarea,.fig,.det-res')) return; const x = (e.clientX - marco.getBoundingClientRect().left) / this.W; if (getSelection()?.toString()) return; if (x > .88) pasa(1); else if (x < .12) pasa(-1); }; marco.addEventListener('click', this.toque);
    // al abrir una respuesta, el recuadro puede partirse; si estaba en lo alto de una página, se queda ahí
    this.abre = e => { const n = e.target.closest('.b') && e.target.closest('.detente'); if (n?.querySelector('.det-res')?.hidden) { const r = n.getClientRects()[0]; n.classList.toggle('sujeta', r.top - marco.getBoundingClientRect().top < parseFloat(getComputedStyle(art).paddingTop) + 6); } }; art.addEventListener('click', this.abre, true);
    this.ro = new ResizeObserver(() => { art.querySelectorAll('.sujeta').forEach(n => n.classList.remove('sujeta')); this.meta = null; this.moviendo = false; this.medir(); this.volver(); }); this.ro.observe(marco); this.rh = new ResizeObserver(() => this.recalcular()); [...art.querySelectorAll('.sec-cab,.texto>*')].forEach(e => this.rh.observe(e)); this.medir();
  }
  medir() {
    const W = this.W = this.m.clientWidth, n = this.n = W > 980 && W > this.m.clientHeight * 1.15 ? 2 : 1, hueco = this.hueco = n === 2 ? 72 : Math.max(36, Math.min(96, W * .1)); this.a.style.setProperty('--col', (W / n - hueco) + 'px'); this.a.style.setProperty('--hueco', hueco + 'px'); this.a.style.setProperty('--alto', this.m.clientHeight + 'px'); const col = W / n - hueco; this.m.classList.toggle('col-corta', col < 640); this.m.classList.toggle('col-minima', col < 430); this.marcas.textContent = ''; this.contar();
  }
  /** Cuántas páginas hay. Las marcas son los puntos donde se detiene el desplazamiento: solo se añaden o se quitan al final, para no estorbar a una página que está pasando. */
  contar() {
    this.cortos(); const W = this.W, r = this.a.getBoundingClientRect(); let fin = 0; for (const e of this.a.lastElementChild.children) for (const q of e.getClientRects()) fin = Math.max(fin, q.right - r.left); this.total = Math.max(1, Math.ceil((fin - 4) / W)); this.marcas.style.width = this.total * W + 'px'; while (this.marcas.childElementCount > this.total) this.marcas.lastChild.remove(); for (let i = this.marcas.childElementCount; i < this.total; i++) this.marcas.append(h('i', { style: `left:${i * W}px;width:${W}px` }));
    this.a.querySelectorAll('.fig:not(.ampliada)').forEach(f => f.classList.toggle('partida', f.getClientRects().length > 1)); this.pinta();
  }
  /** Un párrafo de hasta tres renglones no se parte: si no, el navegador deja dos abajo y uno suelto al principio de la página siguiente.
   *  Si ya está partido, su primer trozo llega hasta el pie de la página y mide algo más que sus renglones. */
  cortos() {
    const t = this.a.querySelector('.texto'), ren = t ? parseFloat(getComputedStyle(t).lineHeight) || 30 : 30, L = [...this.a.querySelectorAll('.texto :is(p,li)')].map(e => { const R = e.getClientRects(); let s = 0; for (const q of R) s += q.height; return [e, s > 0 && (s < 3.6 * ren || R.length > 1 && s < 4.6 * ren && R[R.length - 1].height < 1.6 * ren)]; });
    for (const [e, c] of L) if (e.classList.contains('corto') !== c) e.classList.toggle('corto', c);
  }
  pag(r) { return Math.max(0, Math.floor((r.left - this.a.getBoundingClientRect().left + 2) / this.W)); }
  desde(e) { const q = e.getClientRects(); return q.length ? this.pag(q[0]) : -1; }
  hasta(e) { const q = e.getClientRects(); return q.length ? this.pag(q[q.length - 1]) : -1; }
  bloque() { return this.hijos().find(e => this.hasta(e) >= this.actual); }
  pieza() { return this.lugar?.e || this.bloque(); }
  /** Lo primero que se lee en la página p. Si es un párrafo que viene de la anterior, la letra por la que sigue. */
  primero(p) {
    const b = p > 0 && [this.a.querySelector('.sec-cab'), ...this.hijos()].find(e => e && this.hasta(e) >= p); if (!b) return null; // la cabecera también se lee, y en un teléfono ocupa dos páginas
    const e = [...b.querySelectorAll(TROZO)].find(x => this.hasta(x) >= p) || b, d = p - this.desde(e); return d > 0 ? { e, k: d, ...this.letra(e, p) } : { e, k: 0 };
  }
  letra(e, p) {
    const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), r = document.createRange();
    for (let n; (n = w.nextNode());) {
      r.selectNodeContents(n); if (this.hasta(r) < p) continue; let a = 0, b = n.length - 1;
      while (a < b) { const m = (a + b) >> 1; r.setStart(n, m); r.setEnd(n, m + 1); if (this.hasta(r) < p) a = m + 1; else b = m; } r.setStart(n, a); r.setEnd(n, a + 1); return { r };
    }
  }
  volver() {
    const l = this.lugar; let p = this.actual; if (l) { const q = l.r?.startContainer.isConnected ? this.hasta(l.r) : -1; if (q >= 0) p = q; else { const e = aLaVista(l.e); if (e && this.a.contains(e)) p = this.desde(e) + (e === l.e ? l.k : 0); } } this.saltar(p);
  }
  /** Con una página a medio pasar no se toca nada: se espera a que se pare. */
  recalcular() { cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(() => { this.contar(); this.pendiente = this.moviendo; if (!this.moviendo) this.volver(); }); }
  enMarcha() { this.moviendo = true; clearTimeout(this.t); this.t = setTimeout(() => { if (this.tocando) return; this.moviendo = false; this.meta = null; if (this.pendiente) this.recalcular(); }, 140); }
  ir(p, suave) { p = this.tope(p); this.lugar = this.primero(p); this.saltar(p, suave); }
  irA(e, suave) { const p = e ? Math.max(0, this.desde(e)) : 0; this.lugar = p ? { e, k: 0 } : null; this.saltar(p, suave && Math.abs(p - this.actual) < 2); }
  descubrir(e) { this.contar(); this.volver(); if (this.desde(e) > this.actual) this.irA(e, true); }
  quedar(e) { this.contar(); const p = Math.max(0, this.desde(e)); if (p !== this.actual) this.irA(e); else this.ir(p); }
  tope(p) { return Math.max(0, Math.min(this.total - 1, p)); }
  saltar(p, suave) { p = this.tope(p); suave &&= p !== this.actual && !quieto(); this.meta = suave ? p : null; if (suave) this.enMarcha(); else { this.actual = p; this.pinta(); } this.m.scrollTo({ left: p * this.W, behavior: suave ? 'smooth' : 'auto' }); }
  pinta() { this.num.textContent = T`página ${Math.min(this.actual + 1, this.total)} de ${this.total}`; }
  soltar() { this.ro.disconnect(); this.rh.disconnect(); cancelAnimationFrame(this.raf); clearTimeout(this.t); this.m.removeEventListener('scroll', this.sc); for (const t of ['touchstart', 'touchend', 'touchcancel']) this.m.removeEventListener(t, this.dedo); this.m.removeEventListener('click', this.toque); this.a.removeEventListener('click', this.abre, true); removeEventListener('keydown', this.tecla); this.pie.remove(); this.marcas.remove(); this.m.classList.remove('en-paginas', 'col-corta', 'col-minima'); this.m.removeAttribute('tabindex'); this.a.querySelectorAll('.sujeta,.partida,.corto').forEach(n => n.classList.remove('sujeta', 'partida', 'corto')); ['--col', '--hueco', '--alto'].forEach(v => this.a.style.removeProperty(v)); }
}

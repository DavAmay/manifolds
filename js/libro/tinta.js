// Tinta: hojas manuscritas vectoriales, con presión, para lápiz, dedo o ratón.
// Una hoja mide 1000 × 1414 unidades (proporción A4) sea cual sea la pantalla. Cada trazo guarda
// sus puntos en cuartos de unidad, como diferencias entre puntos consecutivos: ~3 bytes por punto.
import { almacen, ajustes, ajustar, alSuceder, nuevoId } from './plataforma.js';
import { colorCSS, alCambiarPaleta } from '../escena/paleta.js';
import { T as tr } from '../idioma/idioma.js';
import { aviso } from './dom.js';

export const ANCHO = 1000, ALTO = 1414;
const COLORES = ['tinta', 'azul', 'rojo', 'verde'], CLARO = ['#15171a', '#1746a2', '#bf2f1b', '#1c7448'], GROSOR = [2.2, 3.4, 5.6];
const ICO = {
  lapiz: c => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.2-4.8L16.4 4l3.6 3.6L8.8 18.8z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M4 20l1.2-4.8 3.6 3.6z" fill="var(--fig-${c})" stroke="var(--fig-${c})" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
  marcador: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20h18" stroke="var(--fig-ocre)" stroke-width="4" opacity=".6"/><path d="M8 15l-1-4 8-8 5 5-8 8z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  goma: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 19.5L3.8 14.8a1.6 1.6 0 0 1 0-2.3l8.7-8.7a1.6 1.6 0 0 1 2.3 0l5.4 5.4a1.6 1.6 0 0 1 0 2.3l-8 8zM8 9l7 7M8.5 19.5H20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/></svg>',
  deshacer: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5L4 9l4 4M4 9h9.5a5.5 5.5 0 0 1 0 11H9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  rehacer: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 5l4 4-4 4M20 9h-9.5a5.5 5.5 0 0 0 0 11H15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  dedo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 13V5.2a1.6 1.6 0 0 1 3.2 0V11l5.3 1.1c1 .2 1.7 1.1 1.6 2.1l-.5 4a3 3 0 0 1-3 2.6h-3.2a4 4 0 0 1-3-1.4L5 14.7c-.6-.8-.4-1.8.3-2.3.6-.4 1.4-.3 2 .2z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  papel: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3.5h14v17H5zM5 9h14M5 14.500h14M10 3.500v17M14.700 3.500v17" fill="none" stroke="currentColor" stroke-width="1.300"/></svg>',
  mas: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  lupa: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6" fill="none" stroke="currentColor" stroke-width="1.700"/><path d="M15 15l5 5M8 10.500h5M10.500 8v5" stroke="currentColor" stroke-width="1.700" stroke-linecap="round"/></svg>'
};

// ---------- codificación ----------
const zig = v => (v << 1) ^ (v >> 31), zag = v => (v >>> 1) ^ -(v & 1);
export function codificar(trazos) {
  return trazos.map(t => {
    const b = []; const v = n => { n = zig(n) >>> 0; while (n > 127) { b.push(n & 127 | 128); n >>>= 7; } b.push(n); }; let x = 0, y = 0, z = 0;
    for (let i = 0; i < t.p.length; i += 3) { const X = Math.round(t.p[i] * 4), Y = Math.round(t.p[i + 1] * 4), Z = Math.round(t.p[i + 2] * 31); v(X - x); v(Y - y); v(Z - z); x = X; y = Y; z = Z; }
    let s = ''; for (let i = 0; i < b.length; i += 4096) s += String.fromCharCode(...b.slice(i, i + 4096)); return `${t.h}${t.c}${t.a}:${btoa(s)}`;
  }).join(' ');
}
export function descodificar(s) {
  if (!s) return []; return s.split(' ').map(q => {
    const d = atob(q.slice(4)), p = []; let i = 0, x = 0, y = 0, z = 0; const v = () => { let n = 0, k = 0, c; do { c = d.charCodeAt(i++); n |= (c & 127) << k; k += 7; } while (c > 127); return zag(n >>> 0); };
    while (i < d.length) { x += v(); y += v(); z += v(); p.push(x / 4, y / 4, z / 31); } return terminar({ h: q[0], c: +q[1], a: +q[2], p });
  });
}
const terminar = t => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < t.p.length; i += 3) { a = Math.min(a, t.p[i]); c = Math.max(c, t.p[i]); b = Math.min(b, t.p[i + 1]); d = Math.max(d, t.p[i + 1]); } const m = t.h === 'm' ? 16 : 5; t.caja = [a - m, b - m, c + m, d + m]; return t; };
const cruzan = (p, q) => p[0] < q[2] && q[0] < p[2] && p[1] < q[3] && q[1] < p[3];

// ---------- dibujo ----------
const radio = (t, z) => GROSOR[t.a] * (.5 + .95 * z);
/** Dibuja un trazo desde el punto i0. La curva pasa por los puntos medios: une cuadráticas con tangente continua. */
function trazar(g, t, color, i0 = 0) {
  const p = t.p, n = p.length / 3; g.lineCap = g.lineJoin = 'round';
  if (t.h === 'm') { g.save(); g.globalAlpha = .3; g.strokeStyle = color; g.lineWidth = 26; g.beginPath(); g.moveTo(p[0], p[1]); if (n === 1) g.lineTo(p[0] + .1, p[1]); for (let i = 1; i < n; i++) { const x = p[3 * i], y = p[3 * i + 1]; if (i < n - 1) g.quadraticCurveTo(x, y, (x + p[3 * i + 3]) / 2, (y + p[3 * i + 4]) / 2); else g.lineTo(x, y); } g.stroke(); g.restore(); return; }
  g.strokeStyle = g.fillStyle = color; if (n === 1) { g.beginPath(); g.arc(p[0], p[1], radio(t, p[2]) * .7, 0, 7); g.fill(); return; }
  let w = -1; const cerrar = () => { if (w > 0) g.stroke(); };
  for (let i = Math.max(1, i0); i < n; i++) {
    const x0 = p[3 * i - 3], y0 = p[3 * i - 2], x = p[3 * i], y = p[3 * i + 1], W = Math.round(radio(t, (p[3 * i - 1] + p[3 * i + 2]) / 2) * 5) / 5, ax = i === 1 ? x0 : (x0 + p[3 * i - 6]) / 2, ay = i === 1 ? y0 : (y0 + p[3 * i - 5]) / 2;
    if (W !== w) { cerrar(); w = W; g.lineWidth = W; g.beginPath(); g.moveTo(ax, ay); } g.quadraticCurveTo(x0, y0, (x0 + x) / 2, (y0 + y) / 2); if (i === n - 1) g.lineTo(x, y);
  } cerrar();
}
function rayado(g, papel, color) {
  if (papel === 'blanco') return; g.save(); g.strokeStyle = g.fillStyle = color; g.lineWidth = 1; g.beginPath();
  if (papel === 'renglones') for (let y = 110; y < ALTO - 30; y += 58) { g.moveTo(0, y); g.lineTo(ANCHO, y); }
  if (papel === 'cuadros') { for (let y = 40; y < ALTO; y += 40) { g.moveTo(0, y); g.lineTo(ANCHO, y); } for (let x = 40; x < ANCHO; x += 40) { g.moveTo(x, 0); g.lineTo(x, ALTO); } }
  g.stroke(); if (papel === 'puntos') for (let y = 40; y < ALTO; y += 40) for (let x = 40; x < ANCHO; x += 40) { g.beginPath(); g.arc(x, y, 1.7, 0, 7); g.fill(); } g.restore();
}

// ---------- estado común a todas las hojas ----------
const util = { h: 'l', c: 0, a: 1 }; let ultimoLapiz = -1e9, activo = null, guarda = 0; const barras = new Set(), grupos = new Set();
const TIPO_LAPIZ = typeof Touch !== 'undefined' && 'touchType' in Touch.prototype; // Safari distingue lápiz y dedo en los eventos táctiles
const elegir = c => { Object.assign(util, c); barras.forEach(b => b()); };
// Con el lápiz en la mano, la palma no escribe ni desplaza la hoja. Mientras el lápiz toca, o pasa por encima en los iPad que lo
// notan, y un momento después, las hojas no responden a los dedos; luego el dedo vuelve a servir para desplazarlas.
const GUARDA = 700, PALMA = 1200, conLapiz = () => activo && !activo.dedo || performance.now() - ultimoLapiz < GUARDA;
function lapizCerca() {
  const antes = guarda; ultimoLapiz = performance.now(); if (!antes) guarda = setTimeout(function suelta() { const r = GUARDA - performance.now() + ultimoLapiz; if (r > 0 || activo) guarda = setTimeout(suelta, Math.max(r, 60)); else { guarda = 0; grupos.forEach(g => g.gesto()); } }, GUARDA);
  if (!antes) grupos.forEach(g => g.gesto());
}

/** Lista de hojas con su barra de herramientas. op: {ids, alCambiar(ids), desplazable: nodo que se desplaza, vacio} */
export class Hojas {
  constructor(nodo, op) {
    this.op = op; this.nodo = nodo; this.ids = [...op.ids]; this.hojas = new Map(); this.zoom = 1; nodo.classList.add('hojas');
    nodo.innerHTML = `<div class="hojas-barra" role="toolbar" aria-label="${tr('Herramientas de escritura')}"></div><div class="hojas-lista"></div>`; this.barra = nodo.firstChild; this.lista = nodo.lastChild;
    this.io = new IntersectionObserver(es => es.forEach(e => this.hojas.get(e.target.dataset.id)?.ver(e.isIntersecting)), { rootMargin: '500px' }); this.montarBarra();
    this.quitar = [alCambiarPaleta(() => this.hojas.forEach(h => h.pintar())), alSuceder('doc', ({ col, id, remoto }) => { if (col === 'tinta' && remoto) this.hojas.get(id)?.remoto(); }), alSuceder('ajustes', () => this.toque())];
    grupos.add(this); const tecla = e => { if (!(e.metaKey || e.ctrlKey) || e.altKey || e.key?.toLowerCase() !== 'z' || e.target.closest?.('input,textarea,dialog') || !nodo.getClientRects().length) return; e.preventDefault(); if (e.shiftKey) this.rehacer(); else this.deshacer(); }; document.addEventListener('keydown', tecla); this.quitar.push(() => { grupos.delete(this); document.removeEventListener('keydown', tecla); });
    this.salir = () => { if (document.visibilityState === 'hidden') this.guardarYa(); }; document.addEventListener('visibilitychange', this.salir); this.quitar.push(() => document.removeEventListener('visibilitychange', this.salir));
    if (!this.ids.length && !op.vacio) this.anadir(false); else this.dibujarLista();
  }
  montarBarra() {
    const b = (html, titulo, f, clase = '') => { const e = document.createElement('button'); e.type = 'button'; e.className = 'herr ' + clase; e.innerHTML = html; e.title = tr(titulo); e.setAttribute('aria-label', e.title); e.addEventListener('click', f); this.barra.append(e); return e; };
    const lapices = COLORES.map((c, i) => [b(ICO.lapiz(c), ['Lápiz negro', 'Lápiz azul', 'Lápiz rojo', 'Lápiz verde'][i], () => elegir({ h: 'l', c: i })), () => util.h === 'l' && util.c === i]);
    const mar = b(ICO.marcador, 'Resaltador', () => elegir({ h: 'm' })), gom = b(ICO.goma, 'Borrador de trazos', () => elegir({ h: util.h === 'g' ? 'l' : 'g' })); const gr = b('', 'Grosor', () => elegir({ a: (util.a + 1) % 3 }), 'grosor');
    b(ICO.deshacer, 'Deshacer', () => this.deshacer()); b(ICO.rehacer, 'Rehacer', () => this.rehacer());
    b(ICO.papel, 'Cambiar el papel', () => { const P = ['cuadros', 'renglones', 'puntos', 'blanco'], n = P[(P.indexOf(ajustes.papel) + 1) % 4]; ajustar({ papel: n }); this.hojas.forEach(h => { h.papel = n; h.sucia = true; h.pintar(); h.guardar(); }); });
    const lup = b(ICO.lupa, 'Acercar', () => { this.zoom = this.zoom === 1 ? 1.6 : 1; this.lista.style.setProperty('--zoom', this.zoom); this.refrescar(); }), ded = b(ICO.dedo, 'Escribir también con el dedo', () => ajustar({ dedo: !ajustes.dedo }));
    this.refrescar = () => { lapices.forEach(([e, f]) => e.setAttribute('aria-pressed', f())); mar.setAttribute('aria-pressed', util.h === 'm'); gom.setAttribute('aria-pressed', util.h === 'g'); gr.innerHTML = `<i style="height:${[2, 4, 7][util.a]}px"></i>`; ded.setAttribute('aria-pressed', !!ajustes.dedo); lup.setAttribute('aria-pressed', this.zoom > 1); };
    barras.add(this.refrescar); this.refrescar();
  }
  toque() { this.refrescar(); this.gesto(); }
  gesto() { this.hojas.forEach(h => h.toque()); }
  /** Con dos dedos se desplaza la hoja aunque se escriba con el dedo. */
  desplazar(dx, dy) { const o = this.op.desplazable, s = o && o.scrollHeight > o.clientHeight + 1 && getComputedStyle(o).overflowY !== 'visible' ? o : document.scrollingElement; s.scrollTop -= dy; this.lista.scrollLeft -= dx; }
  dibujarLista() {
    this.lista.textContent = ''; this.ids.forEach((id, i) => { let h = this.hojas.get(id); if (!h) { h = new Hoja(this, id); this.hojas.set(id, h); this.io.observe(h.nodo); } h.numero(i + 1, this.ids.length); this.lista.append(h.nodo); });
    const m = document.createElement('button'); m.type = 'button'; m.className = 'b hoja-mas'; m.innerHTML = `${ICO.mas}<span>${tr('Añadir hoja')}</span>`; m.addEventListener('click', () => this.anadir(true)); this.lista.append(m);
  }
  anadir(ir) { const id = nuevoId('h'); this.ids.push(id); if (ir) this.op.alCambiar?.([...this.ids]); this.dibujarLista(); if (ir) this.hojas.get(id).nodo.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
  quitarHoja(id) { const h = this.hojas.get(id); this.io.unobserve(h.nodo); h.nodo.remove(); this.hojas.delete(id); this.ids = this.ids.filter(x => x !== id); almacen.borrar('tinta', id); if (!this.ids.length) this.ids.push(nuevoId('h')); this.op.alCambiar?.([...this.ids]); this.dibujarLista(); }
  /** Se llama con el primer trazo de una hoja: así las hojas vacías no se guardan. */
  usada() { this.op.alCambiar?.([...this.ids]); this.op.alEscribir?.(); }
  deshacer() { const h = this.hojas.get(this.ultima) || [...this.hojas.values()].at(-1); h?.deshacer(); } rehacer() { this.hojas.get(this.ultima)?.rehacer(); }
  guardarYa() { this.hojas.forEach(h => h.guardarYa()); }
  async conTinta() { const o = []; for (const id of this.ids) { const h = this.hojas.get(id); if (h) { await h.lista; if (h.trazos.length) o.push(id); } } return o; }
  soltar() { this.guardarYa(); barras.delete(this.refrescar); this.io.disconnect(); this.quitar.forEach(f => f()); this.hojas.forEach(h => almacen.cerrar('tinta', h.id)); this.nodo.textContent = ''; }
}

class Hoja {
  constructor(grupo, id) {
    this.g = grupo; this.id = id; this.trazos = []; this.hechos = []; this.rehechos = []; this.papel = ajustes.papel; this.visible = false; const n = this.nodo = document.createElement('div'); n.className = 'hoja'; n.dataset.id = id;
    n.innerHTML = `<canvas class="hoja-tinta" role="img"></canvas><canvas class="hoja-viva" aria-hidden="true"></canvas><div class="hoja-pie"><span></span><button type="button" class="hoja-quitar">${tr('Quitar hoja')}</button></div>`; [this.c, this.v] = n.querySelectorAll('canvas'); this.pie = n.querySelector('span');
    const q = n.querySelector('button'); q.addEventListener('click', () => { if (!this.trazos.length || q.dataset.seguro) this.g.quitarHoja(id); else { q.dataset.seguro = 1; q.textContent = tr('¿Seguro? Toca otra vez para borrarla'); setTimeout(() => { delete q.dataset.seguro; q.textContent = tr('Quitar hoja'); }, 4000); } });
    new ResizeObserver(() => this.medir()).observe(n); this.toque();
    n.addEventListener('pointerdown', e => this.baja(e)); n.addEventListener('pointermove', e => this.mueve(e)); n.addEventListener('pointerup', e => this.sube(e)); n.addEventListener('pointercancel', e => this.sube(e, true)); n.addEventListener('contextmenu', e => e.target !== q && e.preventDefault());
    // En Safari, anular el toque impide que el lápiz desplace la página y que «Garabato» retenga los trazos rápidos.
    const anula = e => { if (e.target !== q && e.cancelable && (activo || conLapiz() || [...e.changedTouches].some(t => t.touchType === 'stylus'))) e.preventDefault(); }; for (const t of ['touchstart', 'touchmove']) n.addEventListener(t, anula, { passive: false });
    this.lista = almacen.abrir('tinta', id).then(d => { if (d && !this.trazos.length) { this.trazos = descodificar(d.t); this.papel = d.papel || this.papel; this.t0 = d._t; } this.pintar(); });
  }
  numero(i, n) { this.pie.textContent = tr`Hoja ${i} de ${n}`; this.c.setAttribute('aria-label', tr`Hoja manuscrita ${i} de ${n}`); }
  toque() { this.nodo.style.touchAction = ajustes.dedo || guarda || !TIPO_LAPIZ ? 'none' : 'pan-x pan-y pinch-zoom'; }
  remoto() { if (this.sucio || activo?.hoja === this) return; const d = almacen.leer('tinta', this.id); if (d && d._t !== this.t0) { this.trazos = descodificar(d.t); this.papel = d.papel || this.papel; this.t0 = d._t; this.hechos = []; this.rehechos = []; this.pintar(); } }

  ver(b) { this.visible = b; if (b) { this.medir(); } else if (activo?.hoja !== this) { this.c.width = this.c.height = this.v.width = this.v.height = 0; this.W = 0; } }
  medir() { if (!this.visible) return; const w = this.nodo.clientWidth; if (!w) return; let d = Math.min(devicePixelRatio || 1, 2.5); d = Math.min(d, Math.sqrt(5e6 / (w * w * ALTO / ANCHO))); const W = Math.round(w * d), H = Math.round(w * d * ALTO / ANCHO); if (W === this.W) return; this.W = W; this.H = H; this.e = W / ANCHO; for (const c of [this.c, this.v]) { c.width = W; c.height = H; } this.x = this.c.getContext('2d'); this.xv = this.v.getContext('2d', { desynchronized: true }); this.pintar(); }
  /** Vuelve a dibujar la hoja, o solo una caja. */
  pintar(caja) {
    if (!this.W || !this.visible) return; const g = this.x, e = this.e; g.setTransform(1, 0, 0, 1, 0, 0); g.save();
    if (caja) { const [a, b, c, d] = [Math.floor(caja[0] * e) - 1, Math.floor(caja[1] * e) - 1, Math.ceil(caja[2] * e) + 1, Math.ceil(caja[3] * e) + 1]; g.beginPath(); g.rect(a, b, c - a, d - b); g.clip(); g.clearRect(a, b, c - a, d - b); } else g.clearRect(0, 0, this.W, this.H);
    g.scale(e, e); rayado(g, this.papel, colorCSS('linea', .38)); for (const h of ['m', 'l']) for (const t of this.trazos) if (t.h === h && (!caja || cruzan(t.caja, caja))) trazar(g, t, h === 'm' ? colorCSS('ocre') : colorCSS(COLORES[t.c])); g.restore();
  }

  punto(e) { const r = this.rect; return [(e.clientX - r.left) / r.width * ANCHO, (e.clientY - r.top) / r.width * ANCHO, e.pointerType === 'pen' ? Math.min(1, Math.max(.02, e.pressure)) : .42]; }
  baja(e) {
    if (e.target.tagName === 'BUTTON') return; const pluma = e.pointerType === 'pen', dedo = e.pointerType === 'touch';
    if (pluma) { lapizCerca(); if (activo?.dedo) activo.hoja.anular(); if (ajustes.dedo) { this.g.hojas.forEach(h => h.sinPalma()); ajustar({ dedo: false }); aviso('El lápiz escribe y el dedo desplaza la hoja. Para escribir también con el dedo, toca el botón de la mano.', 6000); } }
    if (dedo && !pluma && activo?.dedo && performance.now() - activo.desde < 350) { activo.hoja.anular(); this.arrastre = { id: e.pointerId, x: e.clientX, y: e.clientY }; return; }
    if (activo) return; if (dedo && !ajustes.dedo) { if (!TIPO_LAPIZ && !conLapiz()) this.arrastre = { id: e.pointerId, y: e.clientY, x: e.clientX }; return; } if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault(); try { this.nodo.setPointerCapture(e.pointerId); } catch { /* el puntero ya se levantó */ } this.rect = this.c.getBoundingClientRect(); const p = this.punto(e), h = e.button === 5 || e.buttons & 32 ? 'g' : util.h; this.g.ultima = this.id;
    activo = { hoja: this, id: e.pointerId, dedo, desde: performance.now(), h, t: h === 'g' ? null : { h, c: util.c, a: util.a, p }, quitados: [], u: p }; if (h === 'g') this.borrar(p, p); else if (h === 'l') { this.x.setTransform(this.e, 0, 0, this.e, 0, 0); trazar(this.x, activo.t, colorCSS(COLORES[util.c])); }
  }
  mueve(e) {
    if (e.pointerType === 'pen') lapizCerca(); const f = this.arrastre; if (f && f.id === e.pointerId) { this.g.desplazar(e.clientX - f.x, e.clientY - f.y); f.y = e.clientY; f.x = e.clientX; return; }
    const a = activo; if (!a || a.hoja !== this || a.id !== e.pointerId) return; this.rect = this.c.getBoundingClientRect();
    let L = e.getCoalescedEvents?.() || []; const u = L.at(-1); if (!u || Math.hypot(u.clientX - e.clientX, u.clientY - e.clientY) > 3) L = [e]; // si los puntos intermedios no acaban donde el evento, no son de fiar
    if (a.h === 'g') { for (const q of L) { const p = this.punto(q); this.borrar(a.u, p); a.u = p; } return; }
    const t = a.t, n0 = t.p.length / 3; for (const q of L) { const p = this.punto(q), u = a.u, d = Math.hypot(p[0] - u[0], p[1] - u[1]); if (d < 1.6) continue; const z = u[2] + (p[2] - u[2]) * .5; t.p.push(p[0], p[1], z); a.u = [p[0], p[1], z]; }
    if (t.p.length / 3 === n0) return; if (t.h === 'm') { const g = this.xv; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.W, this.H); g.scale(this.e, this.e); trazar(g, t, colorCSS('ocre')); } else { this.x.setTransform(this.e, 0, 0, this.e, 0, 0); trazar(this.x, t, colorCSS(COLORES[t.c]), n0); }
  }
  sube(e, cancelado) {
    if (this.arrastre?.id === e.pointerId) this.arrastre = null; const a = activo; if (!a || a.hoja !== this || a.id !== e.pointerId) return; activo = null; if (e.pointerType === 'pen') lapizCerca(); else if (a.dedo) a.t && Object.assign(a.t, { dedo: true, fin: performance.now() });
    if (a.h === 'g') { if (a.quitados.length) this.hecho({ q: a.quitados }); return; }
    if (cancelado && a.t.p.length < 12) { this.pintar(terminar(a.t).caja); return; } const primero = !this.trazos.length; terminar(a.t); this.trazos.push(a.t); if (a.t.h === 'm') { this.xv.setTransform(1, 0, 0, 1, 0, 0); this.xv.clearRect(0, 0, this.W, this.H); this.pintar(a.t.caja); } this.hecho({ t: a.t }); if (primero) this.g.usada();
  }
  /** Deshace el trazo en curso: era la palma, o el primero de dos dedos. */
  anular() { const a = activo; activo = null; if (a.h === 'g') { for (const [i, t] of a.quitados.reverse()) this.trazos.splice(i, 0, t); if (a.quitados.length) this.pintar(); return; } if (a.t.h === 'm') { this.xv.setTransform(1, 0, 0, 1, 0, 0); this.xv.clearRect(0, 0, this.W, this.H); } this.pintar(terminar(a.t).caja); }
  /** Quita lo que dibujó la palma justo antes de que llegara el lápiz por primera vez. */
  sinPalma() { let o; while ((o = this.hechos.at(-1)) && o.t?.dedo && performance.now() - o.t.fin < PALMA) { this.hechos.pop(); this.trazos = this.trazos.filter(t => t !== o.t); this.pintar(o.t.caja); this.guardar(); } }
  borrar(p, q) {
    const r = 11, c = [Math.min(p[0], q[0]) - r, Math.min(p[1], q[1]) - r, Math.max(p[0], q[0]) + r, Math.max(p[1], q[1]) + r], fuera = this.trazos.filter(t => cruzan(t.caja, c) && toca(t, p, q, r)); if (!fuera.length) return;
    for (const t of fuera) { activo.quitados.push([this.trazos.indexOf(t), t]); this.trazos.splice(this.trazos.indexOf(t), 1); this.pintar(t.caja); }
  }
  hecho(o) { this.hechos.push(o); if (this.hechos.length > 200) this.hechos.shift(); this.rehechos = []; this.guardar(); }
  deshacer() { const o = this.hechos.pop(); if (!o) return; this.rehechos.push(o); if (o.t) { this.trazos = this.trazos.filter(t => t !== o.t); this.pintar(o.t.caja); } else { for (const [i, t] of [...o.q].reverse()) this.trazos.splice(i, 0, t); this.pintar(); } this.guardar(); }
  rehacer() { const o = this.rehechos.pop(); if (!o) return; this.hechos.push(o); if (o.t) { this.trazos.push(o.t); this.pintar(o.t.caja); } else { const f = new Set(o.q.map(x => x[1])); this.trazos = this.trazos.filter(t => !f.has(t)); this.pintar(); } this.guardar(); }
  guardar() { this.sucio = true; clearTimeout(this.reloj); this.reloj = setTimeout(() => this.guardarYa(), 700); }
  guardarYa() { if (!this.sucio) return; this.sucio = false; clearTimeout(this.reloj); this.t0 = almacen.guardar('tinta', this.id, { papel: this.papel, n: this.trazos.length, t: codificar(this.trazos) })._t; }
}
/** ¿El segmento pq pasa a menos de r de algún tramo del trazo? */
function toca(t, p, q, r) { const P = t.p; for (let i = 0; i < P.length; i += 3) { const x = P[i], y = P[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], l = dx * dx + dy * dy, s = l ? Math.min(1, Math.max(0, ((x - p[0]) * dx + (y - p[1]) * dy) / l)) : 0; if (Math.hypot(x - p[0] - s * dx, y - p[1] - s * dy) < r + (t.h === 'm' ? 8 : 0)) return true; if (i) { const a = P[i - 3], b = P[i - 2], ex = x - a, ey = y - b, m = ex * ex + ey * ey, k = m ? Math.min(1, Math.max(0, ((q[0] - a) * ex + (q[1] - b) * ey) / m)) : 0; if (Math.hypot(q[0] - a - k * ex, q[1] - b - k * ey) < r) return true; } } return false; }

// ---------- salida ----------
/** Convierte hojas en imágenes para Claude: fondo blanco, recortadas al contenido, a ≤1,15 megapíxeles. */
export async function imagenes(ids, max = 8) {
  const T = []; for (const [i, id] of ids.entries()) { const d = await almacen.abrir('tinta', id), t = descodificar(d?.t); if (!t.length) continue; const y0 = Math.max(0, Math.min(...t.map(q => q.caja[1])) - 14), y1 = Math.min(ALTO, Math.max(...t.map(q => q.caja[3])) + 14); T.push({ i, t, y0, y1 }); }
  const partir = T.reduce((s, q) => s + (q.y1 - q.y0 > 820 ? 2 : 1), 0) <= max, o = [];
  for (const { i, t, y0, y1 } of T) {
    const k = partir && y1 - y0 > 820 ? 2 : 1, h = (y1 - y0) / k; for (let j = 0; j < k; j++) { const a = Math.max(0, y0 + j * h - (j ? 45 : 0)), b = Math.min(ALTO, y0 + (j + 1) * h + (j < k - 1 ? 45 : 0)); o.push({ etiqueta: k > 1 ? tr`Hoja ${i + 1}, parte ${j + 1} de ${k}` : tr`Hoja ${i + 1}`, blob: await lienzo(t, a, b) }); if (o.length === max) return o; }
  }
  return o;
}
function lienzo(t, a, b, e) { e ||= Math.min(1.7, Math.sqrt(1.13e6 / (ANCHO * (b - a)))); const c = document.createElement('canvas'); c.width = Math.round(ANCHO * e); c.height = Math.round((b - a) * e); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.scale(e, e); g.translate(0, -a); for (const h of ['m', 'l']) for (const q of t) if (q.h === h) trazar(g, q, h === 'm' ? '#e0a200' : CLARO[q.c]); return new Promise(ok => c.toBlob(ok, 'image/png')); }
/** Hoja completa en PNG, para descargar. */
export async function hojaPNG(id) { const d = await almacen.abrir('tinta', id); return lienzo(descodificar(d?.t), 0, ALTO, 1.6); }
export const TINTA = { util, COLORES };
/** Miniatura de una hoja (canvas de w píxeles CSS de ancho). */
export async function miniatura(id, w = 150) { const d = await almacen.abrir('tinta', id), c = document.createElement('canvas'), e = w * 2 / ANCHO; c.width = w * 2; c.height = Math.round(ALTO * e); c.style.width = w + 'px'; const g = c.getContext('2d'); g.scale(e, e); const t = descodificar(d?.t); for (const h of ['m', 'l']) for (const q of t) if (q.h === h) trazar(g, q, h === 'm' ? colorCSS('ocre') : colorCSS(COLORES[q.c])); almacen.cerrar('tinta', id); return c; }

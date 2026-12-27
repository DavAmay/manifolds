// El lector: una sección como texto corrido o como libro de páginas, con demostraciones que se abren
// por partes y preguntas que piden una respuesta antes de enseñar la suya.
import { h, icono, area, aviso, fecha, estudiar } from './dom.js';
import { almacen, ajustes, ajustar, alSuceder } from './plataforma.js';
import { seccion, vecina } from './indice.js';
import { cargar, doc, html, linea, tarjetasDe } from './contenido.js';
import { montarFigura, figurasDefinidas } from '../escena/figura.js';
import { calificar, programarSeccion } from './repaso.js';
import { estadoDe } from './taller.js';
import { montarGuiado, montarPractica } from './guiado.js';

export const progreso = sec => almacen.leer('progreso', sec) || {};
export const anotar = (sec, f) => almacen.cambiar('progreso', sec, f);
const enMapa = (sec, campo, id, v) => anotar(sec, a => ({ [campo]: { ...a[campo], [id]: { ...a[campo]?.[id], ...v, f: Date.now() } } }));

// ---------- figuras: se montan al acercarse y se sueltan al cambiar de página ----------
const MODULOS = { cap1: () => import('../figuras/cap1.js'), cap2: () => import('../figuras/cap2.js'), diagrama: () => import('../figuras/diagrama.js'), portada: () => import('../figuras/portada.js'), apendice: () => import('../figuras/apendice.js'), laboratorio: () => import('../figuras/laboratorio.js') };
export class Figuras {
  constructor(preferido) { this.vivas = []; this.pref = preferido; this.io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { this.io.unobserve(e.target); this.montar(e.target); } }), { rootMargin: '900px' }); }
  buscar(raiz) { raiz.querySelectorAll('[data-figura]').forEach(n => this.io.observe(n)); return this; }
  async montar(n) { const id = n.dataset.figura; for (const m of [this.pref, ...Object.keys(MODULOS)]) { if (figurasDefinidas().includes(id)) break; if (MODULOS[m]) await MODULOS[m]().catch(e => console.error(e)); } if (this.muerto) return; n.classList.remove('lamina-hueco'); const f = await montarFigura(n, id, { caso: n.dataset.caso, modo: n.dataset.modo }); if (f) this.vivas.push(f); this.alMontar?.(); }
  soltar() { this.muerto = true; this.io.disconnect(); this.vivas.forEach(f => f.soltar()); }
}

// ---------- demostraciones ----------
export function montarDemo(n, sec, cambio = () => { }) {
  const id = n.dataset.demo, partes = Object.fromEntries([...n.querySelectorAll(':scope>[data-parte]')].map(p => [p.dataset.parte, p])), pasos = [...n.querySelectorAll('.paso')], g = progreso(sec).demo?.[id] || {}, reciente = g.f && Date.now() - g.f < 36 * 36e5;
  const e = { idea: !partes.idea || reciente && g.idea, esq: !partes.esqueleto || reciente && g.esq, paso: reciente ? g.paso || 0 : 0 }, pie = h('div', { class: 'demo-pie' }); n.append(pie);
  const guardar = () => enMapa(sec, 'demo', id, { idea: !!e.idea, esq: !!e.esq, paso: e.paso, vista: g.vista || e.paso >= pasos.length ? g.vista || Date.now() : null });
  const b = (t, f, c = '') => h('button', { type: 'button', class: 'b ' + c, onclick: () => { f(); guardar(); pinta(); cambio(); } }, t);
  const pinta = () => {
    const libre = ajustes.estudio === 'corrida'; if (partes.idea) partes.idea.hidden = !(libre || e.idea); if (partes.esqueleto) partes.esqueleto.hidden = libre || !e.esq; pasos.forEach((p, i) => p.hidden = !libre && i >= e.paso); partes.prueba.hidden = !libre && !e.paso; pie.textContent = ''; if (libre) return;
    if (!e.paso) { pie.append(h('p', { class: 'demo-reto' }, g.vista ? `La leíste el ${fecha(g.vista)}. ¿Podrías reconstruirla ahora sin mirar?` : e.idea && e.esq && (partes.idea || partes.esqueleto) ? 'Con esto ya puedes escribirla. Inténtalo antes de seguir.' : 'Intenta demostrarlo tú antes de leer.')); pie.append(h('a', { class: 'b lleno', href: `#dem-${sec}-${id}` }, 'Intentarlo en el taller')); if (!e.idea) pie.append(b('Ver la idea', () => e.idea = true)); else if (!e.esq) pie.append(b('Ver el esqueleto', () => e.esq = true)); pie.append(b(pasos.length > 1 ? 'Leer paso a paso' : 'Leer la demostración', () => e.paso = 1, 'liso')); }
    else if (e.paso < pasos.length) pie.append(h('p', { class: 'demo-reto' }, '¿Cómo seguirías?'), b(`Siguiente paso (${e.paso + 1} de ${pasos.length})`, () => e.paso++), b('Mostrar todo', () => e.paso = pasos.length, 'liso'));
    else pie.append(b('Ocultar la demostración', () => { e.paso = 0; e.idea = !partes.idea; e.esq = !partes.esqueleto; g.vista ||= Date.now(); }, 'liso'));
  }; pinta(); return pinta;
}

// ---------- preguntas ----------
const NOTAS = [[2, 'La tenía'], [1, 'A medias'], [0, 'No la tenía']];
export function montarDetente(n, sec, cambio = () => { }) {
  const id = n.dataset.detente, res = n.querySelector('.det-res'), g = progreso(sec).resp?.[id] || {}, pie = h('div', { class: 'det-pie' }), t = area({ valor: g.t || '', etiqueta: 'Escribe tu respuesta, aunque sea en una frase', guardar: v => { if (v !== (g.t || '')) { g.t = v; enMapa(sec, 'resp', id, { t: v }); } } }); let ver = false;
  res.before(t); n.append(pie);
  const pinta = () => { const libre = ajustes.estudio === 'corrida'; t.hidden = libre; res.hidden = !ver; pie.textContent = '';
    if (!ver) pie.append(h('button', { type: 'button', class: 'b', onclick: () => { if (!libre && !t.value.trim() && !n.dataset.avisado) { n.dataset.avisado = 1; aviso('Escribe algo primero, aunque tengas dudas: recordar es lo que fija. Si ya lo pensaste, toca otra vez.', 6000); t.focus(); return; } ver = true; pinta(); cambio(); } }, libre ? 'Ver la respuesta' : 'Comparar'));
    else pie.append(h('span', { class: 'det-nota' }, g.n == null ? '¿Cómo te fue?' : 'Anotado.'), ...NOTAS.map(([v, s]) => h('button', { type: 'button', class: 'b chico', 'aria-pressed': String(g.n === v), onclick: () => { g.n = v; enMapa(sec, 'resp', id, { n: v }); calificar(`dc-${sec}-${id}`, sec, v); pinta(); } }, s)), h('button', { type: 'button', class: 'b liso chico', onclick: () => { ver = false; pinta(); cambio(); } }, 'Ocultar')); };
  pinta(); return pinta;
}
function montarAntes(n, sec) { const g = progreso(sec); n.append(area({ valor: g.antes || '', etiqueta: 'Tu conjetura', guardar: v => { if (v !== (progreso(sec).antes || '')) anotar(sec, { antes: v }); } }), h('p', { class: 'det-ayuda' }, 'No busques la respuesta todavía: al final de la sección la comparas con lo que escribiste.')); }
function montarCierre(n, sec, cambio) { const g = progreso(sec), res = n.querySelector('.det-res'); res.hidden = true; if (g.antes?.trim()) n.querySelector('.det-res').before(h('blockquote', { class: 'tu-respuesta' }, h('b', {}, 'Escribiste: '), g.antes)); const b = h('button', { type: 'button', class: 'b', onclick: () => { res.hidden = !res.hidden; b.textContent = res.hidden ? 'Ver la respuesta' : 'Ocultar'; cambio(); } }, 'Ver la respuesta'); n.append(b); }
function montarRecuerdo(n, sec, cambio, abrirCuaderno) { const res = n.querySelector('.det-res'); res.hidden = true; const b = h('button', { type: 'button', class: 'b', onclick: () => { res.hidden = !res.hidden; b.textContent = res.hidden ? 'Comparar' : 'Ocultar'; if (!res.hidden) anotar(sec, { recuerdo: Date.now() }); cambio(); } }, 'Comparar'); n.append(h('div', { class: 'det-pie' }, h('button', { type: 'button', class: 'b lleno', onclick: () => abrirCuaderno(sec) }, 'Abrir una hoja'), b)); }

// ---------- ejercicios ----------
export const ESTADOS = { nuevo: 'Sin empezar', curso: 'En curso', huecos: 'Con huecos', error: 'Con un error', bien: 'Correcta' };
export function listaEjercicios(sec) {
  const d = doc(sec), fila = e => { const s = estadoDe('ej-' + e.id); return h('li', {}, h('a', { class: 'ej', href: `#ej-${e.id}` }, h('b', { class: 'ej-n' }, String(e.n), e.estrella ? h('sup', { title: 'El libro da una indicación al final' }, '*') : null), h('span', { class: 'ej-tema', html: linea(sec, e.tema) + (e.errata ? ' <em class="ej-err">errata</em>' : '') }), h('span', { class: 'ej-p' }, 'p. ' + e.p), h('span', { class: 'ej-est e-' + s }, s === 'nuevo' ? '' : ESTADOS[s]))); };
  const c = d.ejercicios.filter(e => e.clave), r = d.ejercicios.filter(e => !e.clave), pp = seccion(sec);
  return h('section', { class: 'ejercicios', id: `dc-${sec}-ejercicios` }, h('h2', {}, 'Ejercicios'), h('p', {}, `Los enunciados están en do Carmo, §${sec} (pp. ${pp.pp}). Ábrelo por la página que se indica: aquí tienes el lugar para trabajar, las pistas y la revisión.`),
    c.length ? [h('h3', {}, 'Empieza por estos'), h('ul', { class: 'ej-lista' }, c.map(fila))] : null, r.length ? [h('h3', {}, c.length ? 'Los demás' : 'Todos'), h('ul', { class: 'ej-lista' }, r.map(fila))] : null, d.ejercicios.some(e => e.estrella) ? h('p', { class: 'ej-aclara' }, 'El asterisco indica que el libro trae una indicación o la respuesta al final. Resiste un rato antes de ir a verla.') : null);
}

// ---------- la página ----------
let abierta = null;
export async function abrirSeccion(raiz, sec, ancla, { abrirCuaderno }) {
  if (abierta?.sec === sec && raiz.contains(abierta.art)) { abierta.ir(ancla, true); return; } cerrarSeccion(); await cargar(); const s = seccion(sec), d = doc(sec); if (d.error) { raiz.append(h('div', { class: 'vacio' }, h('p', {}, `Esta sección no se pudo cargar (${d.error}).`))); return; }
  const antes = d.bloques.find(b => b.tipo === 'antes'), art = h('article', { class: 'seccion' }), ant = vecina(sec, -1), sig = vecina(sec, 1); abierta = { sec, art, figs: new Figuras(s.cap.figuras) };
  art.append(h('header', { class: 'sec-cab' }, h('p', { class: 'sec-cap' }, `Capítulo ${s.cap.n}. ${s.cap.titulo}`), h('h1', {}, h('span', { class: 'sec-num' }, sec), ' ' + s.titulo), h('ul', { class: 'sec-libros' }, (d.meta.libro || []).map(l => h('li', { html: linea(sec, l) }))), d.meta.objetivo ? h('div', { class: 'sec-obj' }, h('p', {}, 'Al terminar deberías poder:'), h('ul', {}, d.meta.objetivo.map(o => h('li', { html: linea(sec, o) })))) : null));
  const cuerpo = h('div', { class: 'texto', html: html(sec, d.bloques) }); art.append(cuerpo);
  const fin = h('footer', { class: 'texto sec-fin' }); if (antes) fin.innerHTML = html(sec, [antes], { final: true }); if (d.ejercicios.length) fin.append(listaEjercicios(sec));
  const leida = h('button', { type: 'button', class: 'b lleno' }), pintaLeida = () => { const l = progreso(sec).leida; leida.textContent = l ? `Leída el ${fecha(l)}` : 'Marcar la sección como leída'; leida.classList.toggle('lleno', !l); };
  leida.addEventListener('click', () => { const l = progreso(sec).leida; anotar(sec, { leida: l ? null : Date.now() }); if (!l) { programarSeccion(sec, tarjetasDe(sec)); aviso('Sus definiciones, teoremas y preguntas empezarán a aparecer en tu repaso.'); } pintaLeida(); }); pintaLeida();
  fin.append(h('nav', { class: 'sec-nav', 'aria-label': 'Secciones vecinas' }, leida, ant ? h('a', { class: 'b', href: `#dc-${ant.id}` }, icono('atras'), `§${ant.id}`) : null, sig ? h('a', { class: 'b', href: `#dc-${sig.id}` }, `§${sig.id} ${sig.titulo}`, icono('adelante')) : null)); art.append(fin);
  const marco = h('div', { class: 'marco' }, art); raiz.append(marco); const cambio = () => abierta?.paginas?.recalcular(true);
  const repintar = [...[...art.querySelectorAll('.demo')].map(n => montarDemo(n, sec, cambio)), ...[...art.querySelectorAll('.detente[data-detente]')].map(n => montarDetente(n, sec, cambio)), ...[...art.querySelectorAll('[data-guiado]')].map(n => montarGuiado(n, sec, cambio, abrirCuaderno)), ...[...art.querySelectorAll('[data-practica]')].map(n => montarPractica(n, sec, cambio))]; art.querySelectorAll('[data-antes]').forEach(n => montarAntes(n, sec)); art.querySelectorAll('[data-cierre]').forEach(n => montarCierre(n, sec, cambio)); art.querySelectorAll('[data-recuerdo]').forEach(n => montarRecuerdo(n, sec, cambio, abrirCuaderno));
  abierta.figs.alMontar = cambio; abierta.figs.buscar(art); if (!progreso(sec).abierta) anotar(sec, { abierta: Date.now() }); estudiar('s:' + sec);
  // posición: se guarda el primer bloque visible, que no depende del tamaño de letra ni del dispositivo
  const hijos = () => [...cuerpo.children, ...fin.children]; let r = 0;
  abierta.visible = () => { const p = abierta.paginas; if (p) return hijos().find(e => p.paginaDe(e) >= p.actual); const y = 70; return hijos().find(e => e.getBoundingClientRect().bottom > y); };
  const recordar = () => { if (r) return; r = setTimeout(() => { r = 0; if (abierta?.sec !== sec) return; const e = abierta.visible(), i = hijos().indexOf(e); try { localStorage.setItem('v-pos', JSON.stringify({ sec, i, t: Date.now() })); localStorage.setItem('v-pos-' + sec, i); } catch { /* sin almacenamiento */ } }, 700); };
  abierta.ir = (a, suave) => { const e = a && document.getElementById(`dc-${sec}-${a}`); if (e) { const c = e.closest('[hidden]'); if (c) c.hidden = false; if (abierta.paginas) abierta.paginas.ir(abierta.paginas.paginaDe(e), suave); else e.scrollIntoView({ block: 'start', behavior: suave ? 'smooth' : 'auto' }); e.classList.add('senalado'); setTimeout(() => e.classList.remove('senalado'), 1800); } else if (!a && suave) (abierta.paginas ? abierta.paginas.ir(0, true) : scrollTo({ top: 0, behavior: 'smooth' })); };
  const modo = () => { const v = abierta.visible?.(); abierta.paginas?.soltar(); abierta.paginas = null; document.documentElement.classList.toggle('paginado', ajustes.modo === 'paginas'); if (ajustes.modo === 'paginas') abierta.paginas = new Paginas(marco, art, recordar); if (v && modo.puesto) (abierta.paginas ? abierta.paginas.ir(abierta.paginas.paginaDe(v)) : v.scrollIntoView()); modo.puesto = true; }; modo();
  const baja = [alSuceder('ajustes', c => { if ('estudio' in c) repintar.forEach(f => f()); if ('modo' in c) modo(); if ('tam' in c || 'estudio' in c) { const v = abierta.visible(); requestAnimationFrame(() => { abierta?.paginas?.recalcular(true); if (v && !abierta?.paginas) v.scrollIntoView(); }); } }), alSuceder('doc', ({ col, id }) => { if (col === 'progreso' && id === sec) pintaLeida(); if (col === 'intentos') { const v = art.querySelector('.ejercicios'); v?.replaceWith(listaEjercicios(sec)); } })]; addEventListener('scroll', recordar, { passive: true });
  abierta.soltar = () => { baja.forEach(f => f()); removeEventListener('scroll', recordar); abierta.paginas?.soltar(); abierta.figs.soltar(); document.documentElement.classList.remove('paginado'); };
  let i = null; try { i = +localStorage.getItem('v-pos-' + sec); } catch { /* idem */ } await document.fonts?.ready; if (ancla) abierta.ir(ancla); else if (i > 0 && hijos()[i]) { const e = hijos()[i]; if (abierta.paginas) abierta.paginas.ir(abierta.paginas.paginaDe(e)); else e.scrollIntoView(); } else scrollTo(0, 0);
}
export function cerrarSeccion() { abierta?.soltar?.(); abierta = null; }
export const seccionAbierta = () => abierta?.sec;

// ---------- modo libro: columnas de altura fija y desplazamiento horizontal por páginas ----------
class Paginas {
  constructor(marco, art, alCambiar) {
    this.m = marco; this.a = art; this.alCambiar = alCambiar; this.actual = 0; marco.classList.add('en-paginas'); this.marcas = h('div', { class: 'pag-marcas', 'aria-hidden': 'true' }); marco.append(this.marcas); marco.tabIndex = 0; marco.setAttribute('aria-label', 'Página del libro. Usa las flechas para avanzar.');
    this.num = h('span', { role: 'status' }); this.pie = h('nav', { class: 'pag-pie', 'aria-label': 'Páginas' }, h('button', { type: 'button', class: 'b liso', 'aria-label': 'Página anterior', onclick: () => this.ir(this.actual - 1, true) }, icono('atras')), this.num, h('button', { type: 'button', class: 'b liso', 'aria-label': 'Página siguiente', onclick: () => this.ir(this.actual + 1, true) }, icono('adelante'))); marco.after(this.pie);
    this.sc = () => { const p = Math.round(marco.scrollLeft / this.W); if (p !== this.actual) { this.actual = p; this.pinta(); alCambiar(); } }; marco.addEventListener('scroll', this.sc, { passive: true });
    this.tecla = e => { if (e.target.closest?.('input,textarea,[role=slider],[role=radio],dialog')) return; const d = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key] || (e.key === ' ' && e.target.tagName !== 'BUTTON' ? 1 : 0); if (d) { e.preventDefault(); this.ir(this.actual + d, true); } }; addEventListener('keydown', this.tecla);
    this.toque = e => { if (e.target.closest('a,button,input,textarea,.fig,.det-res')) return; const x = (e.clientX - marco.getBoundingClientRect().left) / this.W; if (getSelection()?.toString()) return; if (x > .88) this.ir(this.actual + 1, true); else if (x < .12) this.ir(this.actual - 1, true); }; marco.addEventListener('click', this.toque);
    this.ro = new ResizeObserver(() => this.recalcular(true)); this.ro.observe(marco); this.recalcular();
  }
  recalcular(conservar) { cancelAnimationFrame(this.raf); const f = () => { const e = conservar && this.ancla(); this.medir(); if (e) this.ir(this.paginaDe(e)); }; if (conservar) this.raf = requestAnimationFrame(f); else f(); }
  ancla() { return this.actual && [...this.a.querySelectorAll('.texto>*')].find(e => this.paginaDe(e) >= this.actual); }
  medir() {
    const W = this.W = this.m.clientWidth, n = this.n = W > 980 && W > this.m.clientHeight * 1.15 ? 2 : 1, hueco = this.hueco = n === 2 ? 72 : Math.max(36, Math.min(96, W * .1)); this.a.style.setProperty('--col', (W / n - hueco) + 'px'); this.a.style.setProperty('--hueco', hueco + 'px'); this.a.style.setProperty('--alto', this.m.clientHeight + 'px'); const col = W / n - hueco; this.m.classList.toggle('col-corta', col < 640); this.m.classList.toggle('col-minima', col < 430);
    const r = this.a.getBoundingClientRect(); let fin = 0; for (const e of this.a.lastElementChild.children) for (const q of e.getClientRects()) fin = Math.max(fin, q.right - r.left); this.total = Math.max(1, Math.ceil((fin - 4) / W)); this.marcas.style.width = this.total * W + 'px'; this.marcas.textContent = ''; for (let i = 0; i < this.total; i++) this.marcas.append(h('i', { style: `left:${i * W}px;width:${W}px` })); this.pinta();
  }
  paginaDe(e) { const q = e.getClientRects()[0]; if (!q) return this.actual; return Math.max(0, Math.floor((q.left - this.a.getBoundingClientRect().left + 2) / this.W)); }
  ir(p, suave) { p = Math.max(0, Math.min(this.total - 1, p)); this.m.scrollTo({ left: p * this.W, behavior: suave && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto' }); if (!suave) { this.actual = p; this.pinta(); } }
  pinta() { this.num.textContent = `página ${Math.min(this.actual + 1, this.total)} de ${this.total}`; }
  soltar() { this.ro.disconnect(); this.m.removeEventListener('scroll', this.sc); this.m.removeEventListener('click', this.toque); removeEventListener('keydown', this.tecla); this.pie.remove(); this.marcas.remove(); this.m.classList.remove('en-paginas', 'col-corta', 'col-minima'); this.m.removeAttribute('tabindex'); ['--col', '--hueco', '--alto'].forEach(v => this.a.style.removeProperty(v)); }
}
void ajustar;

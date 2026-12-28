// El lector: una sección como texto corrido o como libro de páginas, con demostraciones que se abren
// por partes y preguntas que piden una respuesta antes de enseñar la suya.
import { h, lit, icono, area, aviso, fecha, estudiar } from './dom.js';
import { T, idioma } from '../idioma/idioma.js';
import { almacen, ajustes, ajustar, alSuceder } from './plataforma.js';
import { seccion, vecina } from './indice.js';
import { cargar, doc, html, linea, tarjetasDe, preguntasDe } from './contenido.js';
import { Figuras } from './laminas.js';
import { calificar, programarSeccion } from './repaso.js';
import { estadoDe } from './taller.js';
import { montarGuiado, montarPractica } from './guiado.js';
import { Corrida, Paginas, destapar } from './lugar.js';
import { alAjustar } from '../escena/formula.js';
import { TEMAS } from './marcado.js';
import { siguientes } from './hilos.js';
import { montarPrecisos } from './preciso.js';

export { Figuras };
export const progreso = sec => almacen.leer('progreso', sec) || {};
export const anotar = (sec, f) => almacen.cambiar('progreso', sec, f);
const enMapa = (sec, campo, id, v) => anotar(sec, a => ({ [campo]: { ...a[campo], [id]: { ...a[campo]?.[id], ...v, f: Date.now() } } }));

// ---------- demostraciones ----------
export function montarDemo(n, sec, cambio = () => { }) {
  const id = n.dataset.demo, partes = Object.fromEntries([...n.querySelectorAll(':scope>[data-parte]')].map(p => [p.dataset.parte, p])), pasos = [...n.querySelectorAll('.paso')], g = progreso(sec).demo?.[id] || {}, reciente = g.f && Date.now() - g.f < 36 * 36e5;
  const e = { idea: !partes.idea || reciente && g.idea, esq: !partes.esqueleto || reciente && g.esq, paso: reciente ? g.paso || 0 : 0 }, pie = h('div', { class: 'demo-pie' }); n.append(pie);
  const guardar = () => enMapa(sec, 'demo', id, { idea: !!e.idea, esq: !!e.esq, paso: e.paso, vista: g.vista || e.paso >= pasos.length ? g.vista || Date.now() : null });
  const b = (t, f, c = '') => h('button', { type: 'button', class: 'b ' + c, onclick: () => { f(); guardar(); pinta(); cambio(); } }, t);
  const pinta = () => {
    const libre = ajustes.estudio === 'corrida'; if (partes.idea) partes.idea.hidden = !(libre || e.idea); if (partes.esqueleto) partes.esqueleto.hidden = libre || !e.esq; pasos.forEach((p, i) => p.hidden = !libre && i >= e.paso); partes.prueba.hidden = !libre && !e.paso; pie.textContent = ''; if (libre) return;
    if (!e.paso) { pie.append(h('p', { class: 'demo-reto' }, g.vista ? T`La leíste el ${fecha(g.vista)}. ¿Podrías reconstruirla ahora sin mirar?` : e.idea && e.esq && (partes.idea || partes.esqueleto) ? 'Con esto ya puedes escribirla. Inténtalo antes de seguir.' : 'Intenta demostrarlo tú antes de leer.')); pie.append(h('a', { class: 'b lleno', href: `#dem-${sec}-${id}` }, 'Intentarlo en el taller')); if (!e.idea) pie.append(b('Ver la idea', () => e.idea = true)); else if (!e.esq) pie.append(b('Ver el esqueleto', () => e.esq = true)); pie.append(b(pasos.length > 1 ? 'Leer paso a paso' : 'Leer la demostración', () => e.paso = 1, 'liso')); }
    else if (e.paso < pasos.length) pie.append(h('p', { class: 'demo-reto' }, '¿Cómo seguirías?'), b(T`Siguiente paso (${e.paso + 1} de ${pasos.length})`, () => e.paso++), b('Mostrar todo', () => e.paso = pasos.length, 'liso'));
    else pie.append(b('Ocultar la demostración', () => { e.paso = 0; e.idea = !partes.idea; e.esq = !partes.esqueleto; g.vista ||= Date.now(); }, 'liso'));
  };
  if (partes.idea) partes.idea.abrir = () => { e.idea = true; pinta(); }; if (partes.esqueleto) partes.esqueleto.abrir = () => { e.esq = true; pinta(); }; pasos.forEach((p, i) => p.abrir = () => { e.paso = Math.max(e.paso, i + 1); pinta(); });
  pinta(); return pinta;
}

// ---------- preguntas ----------
const NOTAS = [[2, 'La tenía'], [1, 'A medias'], [0, 'No la tenía']];
export function montarDetente(n, sec, cambio = () => { }) {
  const id = n.dataset.detente, fondo = 'fondo' in n.dataset, pistas = [...n.querySelectorAll('.fondo-pista')], res = n.querySelector('.det-res'), g = progreso(sec).resp?.[id] || {}, pie = h('div', { class: 'det-pie' }), t = area({ valor: g.t || '', etiqueta: fondo ? 'Tu conjetura, en una o dos frases' : 'Escribe tu respuesta, aunque sea en una frase', guardar: v => { if (v !== (g.t || '')) { g.t = v; enMapa(sec, 'resp', id, { t: v }); } } }); let ver = false, np = 0;
  const hs = fondo ? siguientes(sec, id) : []; (pistas[0] || res).before(t); n.append(pie, ...hs);
  const pinta = () => { const libre = ajustes.estudio === 'corrida'; t.hidden = libre; res.hidden = !ver; hs.forEach(x => x.hidden = !ver); pistas.forEach((p, i) => p.hidden = i >= np); pie.textContent = '';
    if (fondo) { const s = estadoDe(`preg-${sec}-${id}`); pie.append(h('a', { class: 'b' + (ver ? '' : ' lleno'), href: `#preg-${sec}-${id}` }, s === 'nuevo' ? 'Trabajarla en el taller' : 'Seguir en el taller'), ...(s === 'nuevo' ? [] : [h('span', { class: 'ej-est e-' + s }, ESTADOS[s])])); if (!ver && np < pistas.length) pie.append(h('button', { type: 'button', class: 'b', onclick: () => { np++; pinta(); cambio(); } }, np ? 'Otra pista' : 'Una pista')); }
    if (!ver) pie.append(h('button', { type: 'button', class: 'b', onclick: () => { if (!libre && !t.value.trim() && !n.dataset.avisado) { n.dataset.avisado = 1; aviso('Escribe algo primero, aunque tengas dudas: recordar es lo que fija. Si ya lo pensaste, toca otra vez.', 6000); t.focus(); return; } ver = true; pinta(); cambio(); } }, libre ? 'Ver la respuesta' : 'Comparar'));
    else pie.append(h('span', { class: 'det-nota' + (fondo ? ' sola' : '') }, g.n == null ? '¿Cómo te fue?' : 'Anotado.'), ...NOTAS.map(([v, s]) => h('button', { type: 'button', class: 'b chico', 'aria-pressed': String(g.n === v), onclick: () => { g.n = v; enMapa(sec, 'resp', id, { n: v }); calificar(`dc-${sec}-${id}`, sec, v); pinta(); } }, s)), h('button', { type: 'button', class: 'b liso chico', onclick: () => { ver = false; pinta(); cambio(); } }, 'Ocultar')); };
  res.abrir = () => { ver = true; pinta(); }; pistas.forEach((p, i) => p.abrir = () => { np = Math.max(np, i + 1); pinta(); }); pinta(); return pinta;
}
function montarAntes(n, sec) { const g = progreso(sec); n.append(area({ valor: g.antes || '', etiqueta: 'Tu conjetura', guardar: v => { if (v !== (progreso(sec).antes || '')) anotar(sec, { antes: v }); } }), h('p', { class: 'det-ayuda' }, 'No busques la respuesta todavía: al final de la sección la comparas con lo que escribiste.')); }
function montarCierre(n, sec, cambio) { const g = progreso(sec), res = n.querySelector('.det-res'); res.hidden = true; if (g.antes?.trim()) n.querySelector('.det-res').before(h('blockquote', { class: 'tu-respuesta' }, h('b', {}, 'Escribiste: '), lit(g.antes))); const pon = v => { res.hidden = !v; b.textContent = T(v ? 'Ocultar' : 'Ver la respuesta'); }, b = h('button', { type: 'button', class: 'b', onclick: () => { pon(res.hidden); cambio(); } }, 'Ver la respuesta'); res.abrir = () => pon(true); n.append(b); }
function montarRecuerdo(n, sec, cambio, abrirCuaderno) { const res = n.querySelector('.det-res'); res.hidden = true; const pon = v => { res.hidden = !v; b.textContent = T(v ? 'Ocultar' : 'Comparar'); }, b = h('button', { type: 'button', class: 'b', onclick: () => { pon(res.hidden); if (!res.hidden) anotar(sec, { recuerdo: Date.now() }); cambio(); } }, 'Comparar'); res.abrir = () => pon(true); n.append(h('div', { class: 'det-pie' }, h('button', { type: 'button', class: 'b lleno', onclick: () => abrirCuaderno(sec) }, 'Abrir una hoja'), b)); }

// ---------- ejercicios ----------
export const ESTADOS = { nuevo: 'Sin empezar', curso: 'En curso', huecos: 'Con huecos', error: 'Con un error', bien: 'Correcta' };
export function listaEjercicios(sec) {
  const d = doc(sec), fila = e => { const s = estadoDe('ej-' + e.id); return h('li', {}, h('a', { class: 'ej', href: `#ej-${e.id}` }, h('b', { class: 'ej-n' }, String(e.n), e.estrella ? h('sup', { title: 'El libro da una indicación al final' }, '*') : null), h('span', { class: 'ej-tema', html: linea(sec, e.tema) + (e.errata ? ` <em class="ej-err">${T('errata')}</em>` : '') }), h('span', { class: 'ej-p' }, 'p. ' + e.p), h('span', { class: 'ej-est e-' + s }, s === 'nuevo' ? '' : ESTADOS[s]))); };
  const c = d.ejercicios.filter(e => e.clave), r = d.ejercicios.filter(e => !e.clave), pp = seccion(sec);
  return h('section', { class: 'ejercicios', id: `dc-${sec}-ejercicios` }, h('h2', {}, 'Ejercicios'), h('p', {}, T`Los enunciados están en do Carmo, §${sec} (pp. ${pp.pp}). Ábrelo por la página que se indica: aquí tienes el lugar para trabajar, las pistas y la revisión.`),
    c.length ? [h('h3', {}, 'Empieza por estos'), h('ul', { class: 'ej-lista' }, c.map(fila))] : null, r.length ? [h('h3', {}, c.length ? 'Los demás' : 'Todos'), h('ul', { class: 'ej-lista' }, r.map(fila))] : null, d.ejercicios.some(e => e.estrella) ? h('p', { class: 'ej-aclara' }, 'El asterisco indica que el libro trae una indicación o la respuesta al final. Inténtalo antes de ir a verla.') : null);
}

/** Las preguntas de fondo de una sección, con lo que llevas de cada una. */
export function listaPreguntas(sec) { const L = preguntasDe(sec); return L.length ? [h('h3', {}, 'Preguntas de fondo'), h('ul', { class: 'ej-lista' }, L.map(b => { const o = `preg-${sec}-${b.id}`, s = estadoDe(o); return h('li', {}, h('a', { class: 'ej preg', href: '#' + o }, h('span', { class: 'ej-tema', html: linea(sec, b.titulo) }), h('span', { class: 'ej-p' }, TEMAS[b.tema]), h('span', { class: 'ej-est e-' + s }, s === 'nuevo' ? '' : ESTADOS[s]))); }))] : null; }

// ---------- la página ----------
let abierta = null;
export async function abrirSeccion(raiz, sec, ancla, { abrirCuaderno }) {
  if (abierta?.sec === sec && raiz.contains(abierta.art)) { abierta.ir(ancla, true); return; } cerrarSeccion(); await cargar(); const s = seccion(sec), d = doc(sec); if (d.error) { raiz.append(h('div', { class: 'vacio' }, h('p', {}, T`Esta sección no se pudo cargar (${d.error}).`))); return; }
  const antes = d.bloques.find(b => b.tipo === 'antes'), art = h('article', { class: 'seccion' }), ant = vecina(sec, -1), sig = vecina(sec, 1); abierta = { sec, art, figs: new Figuras(s.cap.figuras) };
  art.append(h('header', { class: 'sec-cab' }, h('p', { class: 'sec-cap' }, T`Capítulo ${s.cap.n}. ${T(s.cap.titulo)}`), h('h1', {}, h('span', { class: 'sec-num' }, sec), ' ', s.titulo), d.lengua !== idioma() ? h('p', { class: 'sec-lengua' }, 'Esta sección todavía no está traducida: se muestra en español.') : null, h('ul', { class: 'sec-libros' }, (d.meta.libro || []).map(l => h('li', { html: linea(sec, l) }))), d.meta.objetivo ? h('div', { class: 'sec-obj' }, h('p', {}, 'Al terminar deberías poder:'), h('ul', {}, d.meta.objetivo.map(o => h('li', { html: linea(sec, o) })))) : null));
  const cuerpo = h('div', { class: 'texto', lang: d.lengua !== idioma() ? d.lengua : null, html: html(sec, d.bloques, { precisos: true }) }); art.append(cuerpo);
  const fin = h('footer', { class: 'texto sec-fin' }); if (antes) fin.innerHTML = html(sec, [antes], { final: true, precisos: true }); if (d.ejercicios.length) fin.append(listaEjercicios(sec));
  const leida = h('button', { type: 'button', class: 'b lleno' }), pintaLeida = () => { const l = progreso(sec).leida; leida.textContent = l ? T`Leída el ${fecha(l)}` : T('Marcar la sección como leída'); leida.classList.toggle('lleno', !l); };
  leida.addEventListener('click', () => { const l = progreso(sec).leida; anotar(sec, { leida: l ? null : Date.now() }); if (!l) { programarSeccion(sec, tarjetasDe(sec)); aviso('Sus definiciones, teoremas y preguntas empezarán a aparecer en tu repaso.'); } pintaLeida(); }); pintaLeida();
  fin.append(h('nav', { class: 'sec-nav', 'aria-label': 'Secciones vecinas' }, leida, ant ? h('a', { class: 'b', href: `#dc-${ant.id}` }, icono('atras'), `§${ant.id}`) : null, sig ? h('a', { class: 'b', href: `#dc-${sig.id}` }, `§${sig.id} ${T(sig.titulo)}`, icono('adelante')) : null)); art.append(fin);
  const marco = h('div', { class: 'marco' }, art); raiz.append(marco); const cambio = () => abierta?.vista?.recalcular();
  const repintar = [...[...art.querySelectorAll('.demo')].map(n => montarDemo(n, sec, cambio)), ...[...art.querySelectorAll('.detente[data-detente]')].map(n => montarDetente(n, sec, cambio)), ...[...art.querySelectorAll('[data-guiado]')].map(n => montarGuiado(n, sec, cambio, abrirCuaderno)), ...[...art.querySelectorAll('[data-practica]')].map(n => montarPractica(n, sec, cambio))]; art.querySelectorAll('[data-antes]').forEach(n => montarAntes(n, sec)); art.querySelectorAll('[data-cierre]').forEach(n => montarCierre(n, sec, cambio)); art.querySelectorAll('[data-recuerdo]').forEach(n => montarRecuerdo(n, sec, cambio, abrirCuaderno));
  const precisos = montarPrecisos(art, sec, () => abierta?.vista);
  abierta.figs.alMontar = cambio; abierta.figs.buscar(art); if (!progreso(sec).abierta) anotar(sec, { abierta: Date.now() }); estudiar('s:' + sec);
  // posición: se guarda el primer bloque visible, que no depende del tamaño de letra ni del dispositivo
  const hijos = () => [...cuerpo.children, ...fin.children], esPreciso = e => e?.classList.contains('preciso'), fijos = () => hijos().filter(e => !esPreciso(e)); let r = 0; // los enunciados precisos no cuentan: así una posición guardada sigue valiendo aunque se añadan
  const recordar = () => { if (r) return; r = setTimeout(() => { r = 0; if (abierta?.sec !== sec) return; let b = abierta.vista.bloque(); while (esPreciso(b)) b = b.previousElementSibling; const i = fijos().indexOf(b); if (i < 0) return; try { localStorage.setItem('v-pos', JSON.stringify({ sec, i, t: Date.now() })); localStorage.setItem('v-pos-' + sec, i); } catch { /* sin almacenamiento */ } }, 700); };
  abierta.ir = (a, suave) => { const e = a && document.getElementById(`dc-${sec}-${a}`); if (e) { destapar(e); abierta.vista.irA(e, suave); e.classList.add('senalado'); setTimeout(() => e.classList.remove('senalado'), 1800); } else if (!a && suave) abierta.vista.irA(null, true); };
  const modo = () => { const e = abierta.vista?.pieza(), libro = ajustes.modo === 'paginas'; abierta.vista?.soltar(); document.documentElement.classList.toggle('paginado', libro); abierta.vista = libro ? new Paginas(marco, art, hijos, recordar) : new Corrida(art, hijos, recordar); abierta.figs.mirar(libro ? marco : null); if (e) abierta.vista.irA(e); }; modo();
  const baja = [alAjustar(cambio), alSuceder('ajustes', c => { if ('estudio' in c) repintar.forEach(f => f()); precisos(c); if ('precisos' in c) cambio(); if ('modo' in c) modo(); if ('tam' in c || 'estudio' in c) cambio(); }), alSuceder('doc', ({ col, id }) => { if (col === 'progreso' && id === sec) pintaLeida(); if (col === 'intentos') { const v = art.querySelector('.ejercicios'); v?.replaceWith(listaEjercicios(sec)); } })];
  abierta.soltar = () => { baja.forEach(f => f()); clearTimeout(r); abierta.vista.soltar(); abierta.figs.soltar(); document.documentElement.classList.remove('paginado'); };
  let i = null; try { i = +localStorage.getItem('v-pos-' + sec); } catch { /* idem */ } await document.fonts?.ready; if (ancla) abierta.ir(ancla); else if (i > 0 && fijos()[i]) abierta.vista.irA(fijos()[i]); else scrollTo(0, 0);
}
export function cerrarSeccion() { abierta?.soltar?.(); abierta = null; }
export const seccionAbierta = () => abierta?.sec;

void ajustar;

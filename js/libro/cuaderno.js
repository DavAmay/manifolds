// El cuaderno: apuntes a mano por sección. Vive en un panel junto al texto y también a página completa.
import { h, lit, icono, area, aviso } from './dom.js';
import { T } from '../idioma/idioma.js';
import { almacen, preguntar, hayClaude, mensajeDe } from './plataforma.js';
import { cargar, textoDe, doc } from './contenido.js';
import { SECCIONES, seccion } from './indice.js';
import { Hojas, miniatura, hojaPNG } from './tinta.js';
import { descargar } from './plataforma.js';
import { pedirExplicacion, seguro } from './revision.js';
import { llevarAClaude } from './llevar.js';

const de = sec => almacen.leer('cuadernos', sec) || {}, poner = (sec, c) => almacen.cambiar('cuadernos', sec, c);
let panel = null;
export const panelAbierto = () => !!panel;
export function cerrarPanel() { if (!panel) return; panel.hojas?.soltar(); panel.nodo.remove(); panel = null; document.documentElement.classList.remove('con-panel'); dispatchEvent(new Event('resize')); }
export async function abrirPanel(sec, pest = 'apuntes', cita = '') {
  if (panel?.sec === sec && panel.pest === pest && !cita) return; cerrarPanel(); await almacen.listo; const cuerpo = h('div', { class: 'panel-cuerpo' }), nodo = h('aside', { class: 'panel', 'aria-label': T`Cuaderno de la sección ${sec}` }); panel = { sec, pest, nodo };
  const tab = (k, t) => h('button', { type: 'button', role: 'tab', 'aria-selected': String(k === pest), onclick: () => abrirPanel(sec, k) }, t);
  nodo.append(h('header', { class: 'panel-cab' }, h('div', { class: 'pestanas', role: 'tablist' }, tab('apuntes', T`Apuntes de §${sec}`), tab('preguntar', 'Preguntar')), h('button', { type: 'button', class: 'fig-icono', 'aria-label': 'Cerrar el cuaderno', onclick: cerrarPanel }, icono('cerrar'))), cuerpo);
  if (pest === 'apuntes') { const d = h('div'); cuerpo.append(d); panel.hojas = new Hojas(d, { ids: de(sec).hojas || [], desplazable: cuerpo, alCambiar: ids => poner(sec, { hojas: ids }) }); } else await montarPreguntas(cuerpo, sec, cita);
  document.body.append(nodo); document.documentElement.classList.add('con-panel'); dispatchEvent(new Event('resize'));
}

/** Conversación breve sobre lo que se está leyendo. */
async function montarPreguntas(raiz, sec, cita) {
  const lista = h('div', { class: 'charla grande' }), ta = area({ etiqueta: 'Escribe tu duda sobre lo que estás leyendo', filas: 3, valor: cita ? T`Sobre «${cita.slice(0, 400)}»: ` : '' }), b = h('button', { type: 'button', class: 'b lleno' }, 'Preguntar a Claude'); let C = de(sec).charla || [];
  const pinta = () => { lista.textContent = ''; C.forEach(c => lista.append(h('p', { class: 'yo' }, lit(c.q)), h('div', { class: 'el', html: seguro(c.r) }))); if (!C.length) lista.append(h('p', { class: 'tenue' }, T`Claude conoce el texto de §${sec}. Te explicará conceptos; si la duda es cómo resolver un ejercicio, te devolverá una pregunta.`)); }; pinta(); raiz.append(lista, ta, b);
  if (!await hayClaude()) { b.textContent = T('Preguntar en la app de Claude'); b.addEventListener('click', async () => { const q = ta.value.trim(); if (!q) { ta.focus(); return; } await cargar(); await llevarAClaude({ titulo: 'Preguntar a Claude', texto: pedirExplicacion(sec, textoDe(sec), [], q).map(m => m.content).join(`\n\n${T('Mi duda:')} `) }); }); return; }
  b.addEventListener('click', async () => { const q = ta.value.trim(); if (!q) return; b.disabled = true; const el = h('div', { class: 'el' }, h('p', { class: 'tenue' }, 'Pensando')); if (!C.length) lista.textContent = ''; lista.append(h('p', { class: 'yo' }, lit(q)), el); ta.value = ''; el.scrollIntoView({ block: 'nearest' }); try { await cargar(); const r = await preguntar(pedirExplicacion(sec, textoDe(sec), C.slice(-6), q), { alTexto: s => { el.innerHTML = seguro(s); } }); C = [...C, { q, r: r.text, f: Date.now() }].slice(-30); poner(sec, { charla: C }); el.innerHTML = seguro(r.text); } catch (e) { el.remove(); ta.value = q; aviso(mensajeDe(e), 7000); } b.disabled = false; });
}

export async function vistaCuadernos(raiz) {
  await almacen.listo; const p = h('div', { class: 'pagina' }, h('h1', {}, 'Cuaderno')); raiz.append(p); const con = SECCIONES.filter(s => de(s.id).hojas?.length);
  p.append(h('p', { class: 'entradilla' }, con.length ? 'Tus apuntes, sección por sección. Toca uno para seguir escribiendo.' : 'Aquí se reúnen los apuntes que tomes mientras lees. Abre una sección y toca el cuaderno de la barra de arriba, o empieza uno desde aquí.'));
  for (const s of con) { const f = h('div', { class: 'minis' }); p.append(h('section', {}, h('h2', {}, h('a', { href: `#cuaderno-${s.id}` }, `§${s.id} ${T(s.titulo)}`)), f)); for (const id of de(s.id).hojas) miniatura(id).then(c => f.append(h('a', { class: 'mini', href: `#cuaderno-${s.id}`, 'aria-label': T`Hoja de §${s.id}` }, c))); }
  const otras = SECCIONES.filter(s => !con.includes(s)); if (otras.length) p.append(h('section', {}, h('h2', {}, con.length ? 'Sin apuntes todavía' : 'Elige una sección'), h('ul', { class: 'lista-simple' }, otras.map(s => h('li', {}, h('a', { href: `#cuaderno-${s.id}` }, `§${s.id} ${T(s.titulo)}`))))));
}
let grande = null;
export async function vistaCuaderno(raiz, sec) {
  await almacen.listo; const s = seccion(sec); if (!s) return; const d = h('div'), p = h('div', { class: 'pagina ancha' }, h('a', { class: 'volver', href: '#cuaderno' }, icono('atras'), 'Cuaderno'), h('div', { class: 'cab-fila' }, h('h1', {}, T`Apuntes de §${sec}`), h('a', { class: 'b', href: `#dc-${sec}` }, 'Abrir la sección'), h('button', { type: 'button', class: 'b', onclick: async () => { const ids = await grande.conTinta(); if (!ids.length) aviso('Todavía no hay nada escrito.'); for (const [i, id] of ids.entries()) await descargar(`${T('apuntes')}-${sec}-${i + 1}.png`, await hojaPNG(id)); } }, icono('bajar'), 'Descargar')), d);
  raiz.append(p); grande = new Hojas(d, { ids: de(sec).hojas || [], alCambiar: ids => poner(sec, { hojas: ids }) });
}
export function cerrarCuaderno() { grande?.soltar(); grande = null; }
void doc;

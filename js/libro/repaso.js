// Repaso espaciado y bitácora. Las tarjetas salen del propio texto (contenido.js → tarjetasDe).
import { h, lit, area, dia, hoy, duracion, fecha, estudiar } from './dom.js';
import { T } from '../idioma/idioma.js';
import { almacen, alSuceder } from './plataforma.js';
import { cargar, tarjetasDe, html, linea, doc, ejercicio, pregunta, preciso } from './contenido.js';
import { SECCIONES, seccion } from './indice.js';

/** Próximo intervalo en días. Acertar lo multiplica por ~2,3; a medias lo mantiene; fallar vuelve a mañana. */
export const intervalo = (d, nota) => nota === 2 ? (d ? Math.min(240, Math.round(d * 2.3) + 1) : 3) : nota === 1 ? Math.max(2, Math.round((d || 1) * .9)) : 1;
export function calificar(id, sec, nota) { const a = almacen.leer('tarjetas', id) || {}, i = intervalo(a.i || 0, nota); return almacen.guardar('tarjetas', id, { sec, i, v: dia() + i, r: (a.r || 0) + 1, f: (a.f || 0) + (nota ? 0 : 1), u: dia() }); }
/** Al terminar una sección, sus tarjetas entran repartidas en los días siguientes. */
export function programarSeccion(sec, tarjetas) { tarjetas.forEach((t, i) => { if (!almacen.leer('tarjetas', t.id)) almacen.guardar('tarjetas', t.id, { sec, i: 0, v: dia() + 1 + i % 4, r: 0, f: 0 }); }); }
export const pendientes = () => almacen.lista('tarjetas').filter(t => t.v <= dia()).sort((a, b) => a.v - b.v || a.id.localeCompare(b.id));

export async function vistaRepaso(raiz) {
  raiz.append(h('div', { class: 'cargando' }, 'Preparando el repaso')); await Promise.all([cargar(), almacen.listo]); raiz.textContent = ''; estudiar('repaso'); const hoja = h('div', { class: 'pagina' }, h('h1', {}, 'Repaso')); raiz.append(hoja);
  const mazo = h('section', { class: 'mazo' }), todas = new Map(SECCIONES.flatMap(s => tarjetasDe(s.id)).map(t => [t.id, t])); hoja.append(mazo); let cola = pendientes().filter(t => todas.has(t.id)).map(t => t.id), hechas = 0;
  const siguiente = () => {
    mazo.textContent = ''; const id = cola[0]; if (!id) { const f = almacen.lista('tarjetas').filter(t => t.v > dia()).sort((a, b) => a.v - b.v)[0]; mazo.append(h('p', { class: 'mazo-vacio' }, hechas === 1 ? 'Terminaste el repaso de hoy: 1 tarjeta.' : hechas ? T`Terminaste el repaso de hoy: ${hechas} tarjetas.` : 'Hoy no tienes nada que repasar.', ' ', f ? (f.v - dia() === 1 ? 'Lo próximo llega mañana.' : T`Lo próximo llega en ${f.v - dia()} días.`) : 'Cuando marques una sección como leída, sus definiciones, teoremas y preguntas volverán aquí cada cierto tiempo, justo cuando estés a punto de olvidarlos.')); return; }
    const t = todas.get(id), g = almacen.leer('tarjetas', id) || {}, res = h('div', { class: 'tarjeta-res', hidden: true, html: html(t.sec, t.respuesta) }), pie = h('div', { class: 'det-pie' });
    const comparar = h('button', { type: 'button', class: 'b lleno', onclick: () => { res.hidden = false; pie.textContent = ''; pie.append(...[[0, 'No salió'], [1, 'A medias'], [2, 'Salió']].map(([n, s]) => { const i = intervalo(g.i || 0, n); return h('button', { type: 'button', class: 'b', onclick: () => { calificar(id, t.sec, n); cola.shift(); if (!n) cola.push(id); else hechas++; siguiente(); } }, s, h('small', {}, !n ? 'otra vez hoy' : i === 1 ? 'en 1 día' : T`en ${i} días`)); })); } }, 'Comparar'); pie.append(comparar);
    mazo.append(h('p', { class: 'mazo-cuenta' }, T`${cola.length} por repasar`, h('a', { href: `#${id}` }, `§${t.sec}`)), h('article', { class: 'tarjeta' }, h('p', { class: 'tarjeta-clase' }, t.clase), h('div', { class: 'tarjeta-preg', html: html(t.sec, t.pregunta) }), area({ etiqueta: 'Respóndela aquí, en papel o en voz alta antes de comparar', filas: 3 }), res, pie));
  }; siguiente();
  const viejos = almacen.lista('intentos').filter(a => a.estado === 'bien' && Date.now() - a._t > 21 * 864e5).slice(0, 4); if (viejos.length) hoja.append(h('section', {}, h('h2', {}, 'Vuelve a demostrarlo'), h('p', {}, 'Hace más de tres semanas que resolviste estos. Hazlos otra vez en una hoja nueva, sin mirar la anterior.'), h('ul', { class: 'lista-simple' }, viejos.map(a => h('li', {}, h('a', { href: '#' + a.obj }, nombreDe(a.obj)))))));
  hoja.append(bitacora());
}
export function nombreDe(obj) { let m = /^ej-(\d+-\d+)-(\d+)$/.exec(obj); if (m) { const e = ejercicio(`${m[1]}-${m[2]}`); return T`§${m[1]}, ejercicio ${m[2]}` + (e ? ': ' + e.tema.replace(/\$[^$]*\$/g, x => x.slice(1, -1)) : ''); } m = /^dem-(\d+-\d+)-(.+)$/.exec(obj); if (m) return T`§${m[1]}, demostración`; m = /^(preg|pre)-(\d+-\d+)-(.+)$/.exec(obj); const q = m && (m[1] === 'pre' ? preciso : pregunta)(m[2], m[3]); return q ? `§${m[2]}: ${q.titulo.replace(/\$/g, '')}` : obj; }

export function bitacora() {
  const L = new Map(almacen.lista('bitacora').map(b => [b.id, b.s || {}])), dias = []; for (let i = 27; i >= 0; i--) { const d = Date.now() - i * 864e5, k = hoy(d), s = Object.values(L.get(k) || {}).reduce((a, b) => a + b, 0); dias.push([d, s]); } const max = Math.max(3600, ...dias.map(x => x[1])), semana = dias.slice(-7).reduce((a, x) => a + x[1], 0);
  const tema = {}; for (const s of L.values()) for (const [k, v] of Object.entries(s)) tema[k] = (tema[k] || 0) + v; const ejs = Object.entries(tema).filter(([k]) => k.startsWith('e:')).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const notas = almacen.lista('intentos').filter(a => a.destrabo?.trim()).sort((a, b) => b._t - a._t).slice(0, 6);
  return h('section', { class: 'bitacora' }, h('h2', {}, 'Bitácora'), h('p', {}, semana < 60 ? 'Aquí se irá viendo cuánto tiempo le dedicas. Solo cuenta mientras estás leyendo o escribiendo.' : T`En los últimos siete días estudiaste ${duracion(semana)}.`),
    dias.every(x => !x[1]) ? null : h('div', { class: 'barras', role: 'img', 'aria-label': T`Minutos de estudio en las últimas cuatro semanas; ${duracion(semana)} en la última` }, dias.map(([d, s]) => h('i', { style: `height:${s ? Math.max(4, 100 * s / max) : 0}%`, title: `${fecha(d)}: ${duracion(s)}` }))),
    ejs.length ? [h('h3', {}, 'Lo que más has trabajado'), h('ul', { class: 'lista-simple' }, ejs.map(([k, s]) => h('li', {}, h('a', { href: '#' + k.slice(2) }, nombreDe(k.slice(2))), ' ', h('span', { class: 'tenue' }, duracion(s)))))] : null,
    notas.length ? [h('h3', {}, 'Lo que te destrabó'), h('ul', { class: 'lista-simple' }, notas.map(a => h('li', {}, h('a', { href: '#' + a.obj }, nombreDe(a.obj)), h('p', {}, lit(a.destrabo)))))] : null);
}
void alSuceder; void linea; void doc; void seccion;

// Las preguntas de fondo de todas las secciones, ordenadas en hilos: cada hilo sigue una idea de un capítulo a otro.
import { h, lit, icono } from './dom.js';
import { T } from '../idioma/idioma.js';
import { almacen } from './plataforma.js';
import { cargar, hilos, hilosDe, linea, pregunta } from './contenido.js';
import { estadoDe } from './taller.js';
import { ESTADOS } from './lector.js';
import { Corrida } from './lugar.js';

const titulo = p => h('span', { class: 'hilo-tit', html: linea(p.sec, pregunta(p.sec, p.id)?.titulo || '') });
const texto = s => h('p', { html: linea('', s) });

/** Lo que sigue a una pregunta en cada uno de sus hilos: la pregunta siguiente o, en la última, adónde lleva el hilo. */
export const siguientes = (sec, id) => hilosDe(sec, id).map(({ hilo, sigue: p }) => h('a', { class: 'hilo-sig', href: p ? `#dc-${p.sec}-${p.id}` : '#hilos-' + hilo.id },
  h('span', { class: 'hilo-de' }, p ? T`Sigue el hilo «${hilo.titulo}»` : T`Aquí termina el hilo «${hilo.titulo}»`), h('span', { class: 'hilo-a' }, p ? [h('span', { class: 'toc-id' }, p.sec), titulo(p)] : h('span', { class: 'hilo-tit' }, 'Adónde lleva')), icono('adelante')));

export async function vistaHilos(raiz, ancla) {
  await Promise.all([cargar(), almacen.listo]); const { presentacion, lista } = hilos();
  const paso = (H, p) => {
    const s = estadoDe(`preg-${p.sec}-${p.id}`), otros = hilosDe(p.sec, p.id).filter(o => o.hilo !== H);
    return h('li', { class: otros.length ? 'cruce' : null }, h('a', { class: 'hilo-ir', href: `#dc-${p.sec}-${p.id}` }, h('span', { class: 'toc-id' }, p.sec), titulo(p), s === 'nuevo' ? null : h('span', { class: 'ej-est e-' + s }, ESTADOS[s])),
      texto(p.texto), otros.map(o => h('a', { class: 'hilo-otro', href: '#hilos-' + o.hilo.id }, T`También está en «${o.hilo.titulo}»`)));
  };
  const cuerpo = h('div', { class: 'texto hilos' }, lista.map(H => [h('h2', { id: H.id }, lit(H.titulo)), H.intro.map(texto), h('ol', { class: 'hilo' }, H.pasos.map(p => paso(H, p))), H.fin.map(texto)]));
  raiz.append(h('div', { class: 'pagina' }, h('h1', {}, 'Preguntas de fondo'), h('p', { class: 'entradilla' }, lit(presentacion)), h('nav', { class: 'ap-indice', 'aria-label': 'Hilos' }, lista.map(H => h('a', { href: '#hilos-' + H.id }, lit(H.titulo)))), cuerpo));
  const lugar = new Corrida(raiz.querySelector('.pagina'), () => [...cuerpo.querySelectorAll(':scope>:not(ol),.hilo>li')]), n = ancla && document.getElementById(ancla); if (n) requestAnimationFrame(() => lugar.irA(n)); return () => lugar.soltar();
}

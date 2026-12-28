// Enunciados precisos. En el texto, una afirmación dicha con palabras lleva un enlace. Al tocarlo se abre debajo de su
// párrafo lo mismo en notación matemática y, al pedirla, su comprobación, que también se puede escribir en el taller.
import { h } from './dom.js';
import { ajustes } from './plataforma.js';
import { estadoDe } from './taller.js';
import { ESTADOS } from './lector.js';

/**
 * Pone en marcha los enunciados precisos de un texto. «vista» tiene que saber recalcular(), descubrir(e) y quedar(e) (lugar.js).
 * Sin «sec» (en el apéndice) no se ofrece el taller. Devuelve la función que los vuelve a pintar cuando cambian los ajustes.
 */
export function montarPrecisos(art, sec, vista = () => null) {
  const lista = [...art.querySelectorAll('.preciso')].map(n => {
    const id = n.dataset.preciso, enlaces = [...art.querySelectorAll(`a.pre[aria-controls="${n.id}"]`)], por = n.querySelector('.pre-por'), pie = h('div', { class: 'det-pie' }); n.append(pie);
    let abierto = false, ver = false, desde = enlaces[0];
    const boton = (t, f, c = '') => h('button', { type: 'button', class: 'b chico ' + c, onclick: f }, t);
    const pinta = () => {
      const libre = ajustes.estudio === 'corrida', v = libre || ver; n.hidden = !abierto; enlaces.forEach(e => e.setAttribute('aria-expanded', String(abierto))); if (por) por.hidden = !v; pie.textContent = ''; const s = sec ? estadoDe(`pre-${sec}-${id}`) : 'nuevo';
      if (por && !v) pie.append(h('p', { class: 'demo-reto' }, '¿Cómo lo comprobarías?'), boton('Ver la comprobación', () => { ver = true; pinta(); vista()?.recalcular(); }));
      if (sec) pie.append(h('a', { class: 'b chico', href: `#pre-${sec}-${id}` }, s === 'nuevo' ? 'Comprobarlo en el taller' : 'Seguir en el taller'), s === 'nuevo' ? '' : h('span', { class: 'ej-est e-' + s }, ESTADOS[s]));
      if (por && ver && !libre) pie.append(boton('Ocultar la comprobación', () => { ver = false; pinta(); vista()?.recalcular(); vista()?.quedar(n); }, 'liso'));
      pie.append(boton('Cerrar', () => pon(false), 'liso'));
    };
    const pon = v => { if (v === abierto) return; abierto = v; if (!v) ver = false; pinta(); vista()?.recalcular(); if (v) vista()?.descubrir(n); else { desde?.focus({ preventScroll: true }); vista()?.quedar(desde || n.previousElementSibling); } };
    enlaces.forEach(e => { e.addEventListener('click', z => { if (z.metaKey || z.ctrlKey || z.shiftKey) return; z.preventDefault(); desde = e; pon(!abierto); }); e.addEventListener('keydown', z => { if (z.key === ' ') { z.preventDefault(); z.stopPropagation(); desde = e; pon(!abierto); } }); });
    n.abrir = () => { abierto = true; pinta(); }; return { pinta, todos: v => { abierto = v; ver = false; pinta(); } };
  });
  const ajusta = c => { if (!c || 'precisos' in c) lista.forEach(x => x.todos(ajustes.precisos === 'abiertos')); else if ('estudio' in c) lista.forEach(x => x.pinta()); }; ajusta(); return ajusta;
}

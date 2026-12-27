// Página del laboratorio: una figura a la vez, con la fórmula que se escriba.
import { h } from './dom.js';
import { T, idioma } from '../idioma/idioma.js';
import '../figuras/laboratorio.js';
import '../figuras/diagrama.js';
import { montarFigura } from '../escena/figura.js';

const LAB = {
  curva: ['Curva', 'lab-curva', 'Escribe dos componentes para una curva plana o tres para una curva en el espacio. Las gráficas de la derecha son la curvatura y la torsión con el convenio de do Carmo.'],
  superficie: ['Superficie', 'lab-superficie', 'Escribe las tres componentes de una parametrización. Mueve el punto en el dominio o sobre la superficie: las curvas azul y roja son las curvas coordenadas que pasan por él.'],
  nivel: ['Superficie de nivel', 'lab-nivel', 'Escribe una función de x, y, z. El conjunto F = c es una superficie regular si el gradiente no se anula en ninguno de sus puntos.'],
  aplicacion: ['Aplicación', 'lab-aplicacion', 'Una aplicación entre dos superficies, vista a la vez en el espacio, en las cartas y en los planos tangentes. Elige las superficies, o escríbelas, y da la aplicación en coordenadas. Arrastra p, q o la punta de w.']
};
const leer = () => { try { return JSON.parse(localStorage.getItem('v-lab')) || {}; } catch { return {}; } };
const guardar = x => { try { localStorage.setItem('v-lab', JSON.stringify(x)); } catch { /* sin almacenamiento */ } };

export async function vistaLaboratorio(raiz) {
  const est = leer(); if (!LAB[est.cual]) est.cual = 'curva'; let fig = null, turno = 0;
  const texto = h('p', { class: 'lab-texto' }), hueco = h('div', { class: 'lab-fig' }), seg = h('div', { class: 'segmento', role: 'tablist', 'aria-label': 'Qué dibujar' });
  const poner = async k => {
    const n = ++turno; est.cual = k; guardar(est); seg.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.v === k))); texto.textContent = T(LAB[k][2]); fig?.soltar(); fig = null; const e = h('div'); hueco.replaceChildren(e);
    const f = await montarFigura(e, LAB[k][1], { inicial: est[k], alCambiar: x => { est[k] = x; guardar(est); } }); if (n !== turno) { f?.soltar(); return; } fig = f; const arriba = h('div', { class: 'lab-entrada' }); e.querySelector('.fig-cuerpo').before(arriba); arriba.append(...e.querySelectorAll('.fig-controles>.opciones:first-child, .fig-controles>.entrada, .fig-controles>.selector'));
    if (k === 'aplicacion') { const [caso, s1, x, u1, s2, y, u2, phi] = arriba.children; arriba.classList.add('dos-lados'); caso.classList.add('todo'); phi.classList.add('todo'); arriba.replaceChildren(caso, h('div', {}, s1, x, u1), h('div', {}, s2, y, u2), phi); }
  };
  for (const [k, [t]] of Object.entries(LAB)) seg.append(h('button', { type: 'button', role: 'tab', 'data-v': k, onclick: () => poner(k) }, t));
  raiz.append(h('div', { class: 'pagina ancha lab' }, h('h1', {}, 'Laboratorio'), h('p', { class: 'entradilla' }, 'Prueba tus ejemplos y tus contraejemplos antes de demostrar nada.'), seg, texto, hueco, h('details', { class: 'lab-ayuda' }, h('summary', {}, 'Cómo se escriben las fórmulas'), h('p', {}, 'Como en una calculadora: ', h('code', {}, 'cos(t)'), ', ', h('code', {}, idioma() === 'es' ? 'sen(t)' : 'sin(t)'), ', ', h('code', {}, 'exp(-t)'), ', ', h('code', {}, 'sqrt(1 + t^2)'), ', ', h('code', {}, 'log(t)'), ', ', h('code', {}, 'abs(t)'), ', ', h('code', {}, '2pi'), '. Puedes omitir el signo de multiplicar: ', h('code', {}, '2t cos(t)'), '.'), h('p', {}, 'Las letras ', h('code', {}, 'a'), ', ', h('code', {}, 'b'), ' y ', h('code', {}, 'c'), ' son parámetros: si las usas, aparece un control para cada una.'), h('p', {}, 'Las derivadas no se aproximan con diferencias: se calculan con la propia fórmula, como se explica en el ', h('a', { href: '#apendice-jets' }, 'apéndice'), '.'))));
  await poner(est.cual); return () => { turno++; fig?.soltar(); };
}

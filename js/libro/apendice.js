// Apéndice de modelos: qué calcula cada figura, con qué error, y las cuentas repetidas aquí mismo.
import { h } from './dom.js';
import { T } from '../idioma/idioma.js';
import { analizar, numerar, aHTML, enLinea } from './marcado.js';
import { cargar, contexto, leerTexto } from './contenido.js';
import { Figuras } from './laminas.js';
import { Corrida, destapar } from './lugar.js';
import { montarPrecisos } from './preciso.js';
import { alSuceder } from './plataforma.js';
import { numero } from '../escena/vista.js';
import { Curva } from '../motor/curvas.js';
import { Superficie } from '../motor/superficies.js';
import { Implicita } from '../motor/implicitas.js';
import { integrarFrenet, defectoOrtonormal } from '../motor/lie.js';
import { integrar, rk4 } from '../motor/numerico.js';
import { TAU } from '../motor/vec.js';
import { forma, seguir, subir, CAMPOS } from '../motor/curvatura.js';
import { Reglada } from '../motor/regladas.js';

/** Cada prueba: qué se calcula, valor de la teoría y valor del motor. */
const PRUEBAS = [
  ['Curvatura de la hélice $(3\\cos t,3\\sin t,4t)$', () => 3 / 25, () => new Curva('(3cos(t), 3sin(t), 4t)', { dominio: [0, 9] }).frenet(1.7).k],
  ['Torsión de la misma hélice, signo de do Carmo', () => -4 / 25, () => new Curva('(3cos(t), 3sin(t), 4t)', { dominio: [0, 9] }).frenet(1.7).tau],
  ['Longitud de un arco de cicloide', () => 8, () => new Curva('(t - sin(t), 1 - cos(t))', { dominio: [0, TAU] }).longitud()],
  ['Área que encierra la elipse de semiejes 2 y 1', () => TAU, () => new Curva('(2cos(t), sin(t))', { dominio: [0, TAU], cerrada: true }).area()],
  ['$\\tfrac1{2\\pi}\\int k\\,ds$ en una curva cerrada con dos vueltas', () => 2, () => new Curva('((1 + 2cos(t))cos(t), (1 + 2cos(t))sin(t))', { dominio: [0, TAU], cerrada: true }).indiceRotacion()],
  ['$|F^{\\top}F-I|$ tras 2000 pasos en $\\SO(3)$', () => 0, () => defectoOrtonormal(integrarFrenet(s => 1 + Math.sin(s), s => Math.cos(2 * s), 0, 60, 2000).at(-1).F)],
  ['Área del toro con radios 2 y 1', () => 8 * Math.PI ** 2, () => new Superficie('((2 + cos(u))cos(v), (2 + cos(u))sin(v), sin(u))', { u: [0, TAU], v: [0, TAU] }).area()],
  ['Curvatura de la seudoesfera', () => -1, () => new Superficie('(sin(u)cos(v), sin(u)sin(v), cos(u) + log(tan(u/2)))', { u: [.1, 1.5], v: [0, TAU] }).en(.8, 2).K],
  ['Curvatura media del catenoide', () => 0, () => new Superficie('(cosh(v)cos(u), cosh(v)sin(u), v)', { u: [0, TAU], v: [-1, 1] }).en(.4, .9).H],
  ['$\\int_S K\\,dA$ en el elipsoide de semiejes 1, 2 y 3', () => 4 * Math.PI, () => { const S = new Superficie('(sin(u)cos(v), 2sin(u)sin(v), 3cos(u))', { u: [0, Math.PI], v: [0, TAU] }); return integrar(u => integrar(v => { const z = S.en(u, v); return z.N ? z.K * z.area : 0; }, 0, TAU, 16), 0, Math.PI, 16); }],
  ['Mayor curvatura principal del elipsoide de semiejes 1,6; 1,2 y 0,8 en el extremo del eje mayor', () => 2.5, () => forma(new Superficie('(8/5 cos(u) cos(v), 6/5 sin(u) cos(v), 4/5 sin(v))', { u: [0, TAU], v: [-1.5, 1.5] }).en(0, 0), -1).k1],
  ['Cambio de $\\lambda$ en una línea de curvatura de ese elipsoide', () => 0, () => { const S = new Superficie('(8/5 sin(v), 6/5 cos(v) cos(u), 4/5 cos(v) sin(u))', { u: [0, TAU], v: [-1.5, 1.5], cierraU: true }), l = x => { const s = 4.64 - x[0] ** 2 - x[1] ** 2 - x[2] ** 2, p = 6.2464 - 2.08 * x[0] ** 2 - 3.2 * x[1] ** 2 - 4 * x[2] ** 2; return s / 2 - Math.sqrt(s * s / 4 - p); }, X = subir(S, seguir(S, [2.3, .45], CAMPOS.principal(1), { h: .02, n: 500 })); return Math.max(...X.map(x => Math.abs(l(x) - l(X[0])))); }],
  ['$|\\varphi_3(p)-\\varphi_2(\\varphi_1(p))|$ con el flujo del péndulo', () => 0, () => { const f = (t, [x, y]) => [y, -Math.sin(x)], F = (p, t, n) => rk4(f, p, 0, t, n).at(-1)[1], p = [.4, 1.5], a = F(p, 3, 400), b = F(F(p, 1, 250), 2, 300); return Math.hypot(a[0] - b[0], a[1] - b[1]); }],
  ['Parámetro de distribución del helicoide $(v\\cos t,v\\sin t,2t)$', () => 2, () => new Reglada('(0, 0, 2t)', '(cos(t), sin(t), 0)', { t: [0, 6] }).en(1.3).lambda],
  ['$\\max|F-c|$ en un toro implícito', () => 0, () => { const I = new Implicita('(sqrt(x^2 + y^2) - 1.4)^2 + z^2', { caja: [[-2.1, 2.1], [-2.1, 2.1], [-2.1, 2.1]] }), M = I.malla(.35, 26); let m = 0; for (let i = 0; i < M.n; i += 7) m = Math.max(m, Math.abs(I.en([M.pos[3 * i], M.pos[3 * i + 1], M.pos[3 * i + 2]]).F - .35)); return m; }]
];

export async function vistaApendice(raiz, ancla) {
  const [{ t }] = await Promise.all([leerTexto('apendice.md'), cargar()]), d = analizar(t); d.etiquetas = numerar('A', d); const ref = contexto('A').ref;
  const cuerpo = h('div', { class: 'texto', html: aHTML(d.bloques, { ref, precisos: true, raiz: 'apendice-' }) }), ind = h('nav', { class: 'ap-indice', 'aria-label': 'Partes del apéndice' }, ...d.bloques.filter(b => b.t === 'titulo').map(b => h('a', { href: '#apendice-' + b.id }, b.texto)));
  raiz.append(h('div', { class: 'pagina' }, h('h1', {}, 'Apéndice de modelos'), h('p', { class: 'entradilla' }, d.meta.objetivo?.[0] || ''), ind, cuerpo)); cuerpo.querySelectorAll('.demo>.demo-pasos').forEach(p => p.classList.add('entera'));
  cuerpo.querySelectorAll('.detente').forEach(n => { const r = n.querySelector('.det-res'), pon = v => { r.hidden = !v; b.setAttribute('aria-expanded', String(v)); b.textContent = T(v ? 'Ocultar la respuesta' : 'Ver la respuesta'); }, b = h('button', { type: 'button', class: 'b', 'aria-expanded': 'false', onclick: () => pon(r.hidden) }, 'Ver la respuesta'); r.hidden = true; r.abrir = () => pon(true); n.append(h('div', { class: 'det-pie' }, b)); });
  const figs = new Figuras('apendice').buscar(cuerpo), lugar = new Corrida(raiz.querySelector('.pagina'), () => [...cuerpo.children]), precisos = montarPrecisos(cuerpo, null, () => lugar), sinAjustes = alSuceder('ajustes', precisos);
  const e = await import('../figuras/apendice.js'), tabla = h('table', { class: 'ap-pruebas' }, h('thead', {}, h('tr', {}, ['Qué se calcula', 'Teoría', 'Motor', 'Diferencia'].map(x => h('th', {}, x))))), tb = h('tbody'); tabla.append(tb); cuerpo.append(h('div', { class: 'tabla' }, tabla), h('p', { class: 'tenue', id: 'ap-tiempo' }));
  let vivo = true; (async () => { let ms = 0; for (const [nombre, teo, mot] of PRUEBAS) { if (!vivo) return; const t0 = performance.now(), a = teo(), b = mot(); ms += performance.now() - t0; const er = Math.abs(a - b), z = Math.abs(b) < 1e-3 && b !== 0; tb.append(h('tr', {}, h('td', { html: enLinea(T(nombre)) }), h('td', {}, numero(a, 6)), h('td', {}, z ? e.cientifico(Math.abs(b)) : numero(b, 6)), h('td', { class: er > 1e-6 ? 'mal' : '' }, e.cientifico(er)))); await new Promise(r => setTimeout(r)); } document.getElementById('ap-tiempo')?.replaceChildren(T`Tardó ${numero(ms, 0)} ms.`); })();
  const ir = () => { const n = ancla && document.getElementById(ancla); if (n) { destapar(n); lugar.irA(n); } }; requestAnimationFrame(ir); return () => { vivo = false; sinAjustes(); lugar.soltar(); figs.soltar(); };
}

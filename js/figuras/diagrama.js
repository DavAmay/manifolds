// El diagrama completo de una aplicación φ: S₁ → S₂. Arriba las superficies, en medio su expresión en
// cartas φ̂ = y⁻¹∘φ∘x y abajo los planos tangentes con dφ_p. Una sola cuadrícula, la de U₁, se dibuja en
// los cuatro sitios adonde la llevan x, φ y φ̂. Todo sale de φ̂ y de las dos parametrizaciones con jets.
import { definir, pi } from '../escena/figura.js';
import { numero, texHTML } from '../escena/vista.js';
import { Superficie } from '../motor/superficies.js';
import { componentes, aTeX, variables } from '../motor/expresion.js';
import { Cinta } from '../motor/cinta.js';
import { por, suma, resta, cruz, norma, punto, acotar, TAU } from '../motor/vec.js';
import { T as tr } from '../idioma/idioma.js';

const PI = Math.PI;
const ESFERA = { f: '(sin(u) cos(v), sin(u) sin(v), cos(u))', D: [[0, PI], [0, TAU]], cierra: [false, true], paso: [PI / 8, PI / 8], r: 1.32 };
const CILINDRO = (h, r) => ({ f: '(cos(u), sin(u), v)', D: [[0, TAU], [-h, h]], cierra: [true, false], paso: [PI / 8, h / 4], r, el: .3 });
const PLANO = (a, b, r, p = .5) => ({ f: '(u, v, 0)', D: [[-a, a], [-b, b]], cierra: [false, false], paso: [p, p], r, el: .85, igual: true });
const TORO = { f: '((2 + cos(u)) cos(v), (2 + cos(u)) sin(v), sin(u))', D: [[0, TAU], [0, TAU]], cierra: [true, true], paso: [PI / 4, PI / 8], r: 3.1, el: .7 };

const GRAFICA = (h, D, r, c, el = .4) => ({ f: `(u, v, ${h})`, D: [[-D, D], [-D, D]], cierra: [false, false], paso: [D / 4, D / 4], r, c: [0, 0, c], el, igual: true });
/** Carta de S² por proyección desde el centro: con ella, la aplicación de Gauss de la gráfica de h se escribe N̂ = ∇h. */
const CENTRAL = (D, p = .25) => ({ f: '(-u/sqrt(1+u^2+v^2), -v/sqrt(1+u^2+v^2), 1/sqrt(1+u^2+v^2))', D: [[-D, D], [-D, D]], cierra: [false, false], paso: [p, p], r: 1.32, el: .5, igual: true, entera: ESFERA.f }), TEXN = '\\varphi=N,\\qquad N(x,y,h)=\\frac{(-h_x,\\,-h_y,\\,1)}{\\sqrt{1+h_x^2+h_y^2}}';

/** Cada caso: S₁ = X.f(X.D), S₂ = Y.f(Y.D), φ̂ = f en coordenadas; g es φ sin coordenadas; p, un parámetro opcional. */
export const CASOS = {
  giro: { n: 'Rotación', X: ESFERA, Y: ESFERA, f: '(u, v + a)', g: '\\varphi=\\text{giro de ángulo }a\\text{ alrededor del eje }z', p: { min: 0, max: TAU, valor: 1.1, formato: pi() }, q: [1.15, 4.75], nota: 'Isometría: el disco unidad va a un disco unidad. En estas coordenadas la matriz de <i>dφ</i> es la identidad, aunque <i>φ</i> no lo sea.' },
  antipodal: { n: 'Antipodal', X: ESFERA, Y: { ...ESFERA, az: PI - .85 }, f: '(pi - u, v + pi)', g: '\\varphi(p)=-p', q: [1.05, 5.2], nota: 'El determinante es −1: <i>φ</i> conserva las longitudes e invierte el sentido de giro dentro de la superficie. <i>S</i>₂ se ve desde el lado opuesto.' },
  enrollar: { n: 'Enrollar el plano', X: { ...PLANO(PI, 1, 2.5), paso: [PI / 8, .25] }, Y: CILINDRO(1, 1.5), f: '(u, v)', g: '\\varphi(x,y,0)=(\\cos x,\\ \\sin x,\\ y)', q: [-.7, .15], nota: 'Conserva longitudes y ángulos: los dos estiramientos valen 1 en todos los puntos.' },
  arquimedes: { n: 'Esfera a cilindro', X: ESFERA, Y: CILINDRO(1, 1.5), f: '(v, cos(u))', g: '\\varphi(x,y,z)=\\left(\\tfrac{x}{\\sqrt{x^2+y^2}},\\ \\tfrac{y}{\\sqrt{x^2+y^2}},\\ z\\right)', m: .12, q: [.8, 5.5], nota: 'Un estiramiento es el inverso del otro, así que las áreas no cambian. Los ángulos sí.' },
  mercator: { n: 'Mercator', X: ESFERA, Y: { ...CILINDRO(2, 2.2), paso: [PI / 8, .5] }, f: '(v, -log(tan(u/2)))', g: '\\varphi(\\text{colatitud }u,\\ \\text{longitud }v)=\\left(\\cos v,\\ \\sin v,\\ -\\log\\tan\\tfrac u2\\right)', m: .28, q: [.95, 5.5], nota: 'Los dos estiramientos son iguales: se conservan los ángulos. El tamaño crece hacia los polos.' },
  elipsoide: { n: 'Esfera a elipsoide', X: ESFERA, Y: { ...ESFERA, f: '(3/2 sin(u) cos(v), 4/5 sin(u) sin(v), 11/10 cos(u))', r: 1.55 }, f: '(u, v)', g: '\\varphi(x,y,z)=\\left(\\tfrac32x,\\ \\tfrac45y,\\ \\tfrac{11}{10}z\\right)', q: [1.1, 5.4], nota: 'La matriz es la identidad porque las dos parametrizaciones usan los mismos parámetros. La deformación se ve en el disco, que va a una elipse.' },
  paraboloide: { n: 'Paraboloide a plano', X: { f: '(u, v, u^2 + v^2)', D: [[-1, 1], [-1, 1]], cierra: [false, false], paso: [.25, .25], r: 1.75, c: [0, 0, .8], el: .35, igual: true }, Y: PLANO(1, 1, 1.5, .25), f: '(u, v)', g: '\\varphi(x,y,z)=(x,y,0)', q: [.45, -.5], k: .6, nota: 'La proyección acorta, pero nunca anula un vector tangente: los dos estiramientos son positivos.' },
  proyeccion: { n: 'Proyección de la esfera', X: ESFERA, Y: PLANO(1.15, 1.15, 1.6, .25), f: '(sin(u) cos(v), sin(u) sin(v))', g: '\\varphi(x,y,z)=(x,y,0)', q: [.75, 5.4], nota: 'Lleva <i>p</i> al ecuador (<i>u</i> = π/2): un estiramiento se hace 0, el determinante también, y el disco se aplasta en un segmento.' },
  estereografica: { n: 'Estereográfica', X: { ...ESFERA, f: '(sin(u) cos(v), sin(u) sin(v), 1 + cos(u))', D: [[.7, PI], [0, TAU]], c: [0, 0, 1], entera: '(sin(u) cos(v), sin(u) sin(v), 1 + cos(u))' }, Y: PLANO(5.4, 5.4, 6.8), f: '(2 cot(u/2) cos(v), 2 cot(u/2) sin(v))', g: '\\varphi(x,y,z)=\\left(\\tfrac{2x}{2-z},\\ \\tfrac{2y}{2-z},\\ 0\\right)', m: .1, k: .55, kk: 1.6, q: [1.5, 5.2], nota: 'Conforme: el disco va a un disco. Cerca del polo norte se agranda sin límite.' },
  hiperboloide: { n: 'Esfera a hiperboloide', X: ESFERA, Y: { f: '(cosh(v) cos(u), cosh(v) sin(u), sinh(v))', D: [[0, TAU], [-1.1, 1.1]], cierra: [true, false], paso: [PI / 8, .22], r: 2, el: .3 }, f: '(v, log(cos(u) + sqrt(1 + cos(u)^2)))', g: '\\varphi:\\ \\text{misma altura } z \\text{ y misma dirección}', m: .15, q: [1.05, 5.4], nota: 'Cada paralelo de la esfera va al paralelo del hiperboloide que está a la misma altura.' },
  catenoide: { n: 'Catenoide a helicoide', X: { f: '(cosh(v) cos(u), cosh(v) sin(u), v)', D: [[0, TAU], [-1.3, 1.3]], cierra: [true, false], paso: [PI / 8, .325], r: 2.2, el: .3 }, Y: { f: '(sinh(v) sin(u), -sinh(v) cos(u), u)', D: [[0, TAU], [-1.3, 1.3]], cierra: [false, false], paso: [PI / 8, .325], r: 3.4, c: [0, 0, PI], el: .3 }, f: '(u, v)', g: '\\varphi:\\ \\text{mismos parámetros } (u,v)', q: [5.2, .55], k: .5, nota: 'Isometría local entre dos superficies de formas muy distintas: los dos estiramientos valen 1 en todos los puntos.' },
  cubierta: { n: 'Toro dos veces', X: TORO, Y: TORO, f: '(u, 2v)', g: '\\varphi:\\ \\text{dobla el ángulo } v', q: [.9, 5.65], k: .5, nota: 'Difeomorfismo local en todos los puntos, pero no es inyectiva: cada punto de la imagen viene de dos.' },
  cuadrado: { n: 'ζ ↦ ζ² en la esfera', X: ESFERA, Y: ESFERA, f: '(2 atan(tan(u/2)^2), 2v)', g: '\\varphi=\\pi_N^{-1}\\circ(\\zeta\\mapsto\\zeta^2)\\circ\\pi_N', m: .06, q: [1.25, 5.63], nota: 'Conforme salvo en los dos polos, donde <i>dφ</i> = 0. Acerca <i>p</i> a un polo y mira los estiramientos.' },
  identidad: { n: 'Cambio de cartas', X: { f: '(2u/(u^2+v^2+1), 2v/(u^2+v^2+1), (u^2+v^2-1)/(u^2+v^2+1))', D: [[-2, 2], [-2, 2]], cierra: [false, false], paso: [.5, .5], r: 1.32, igual: true, entera: ESFERA.f }, Y: { f: '(2u/(u^2+v^2+1), 2v/(u^2+v^2+1), (1-u^2-v^2)/(u^2+v^2+1))', D: [[-2, 2], [-2, 2]], cierra: [false, false], paso: [.5, .5], r: 1.32, igual: true, entera: ESFERA.f }, f: '(u/(u^2+v^2), v/(u^2+v^2))', g: '\\varphi=\\id_{S^2},\\qquad \\x=\\pi_N^{-1},\\quad \\y=\\pi_S^{-1}', carta: 'La expresión en cartas de la identidad es el cambio de coordenadas <i>h</i> = <b>y</b>⁻¹∘<b>x</b>. Aquí es la inversión: las rectas van a circunferencias que pasan por el origen, o a rectas.', q: [.72, -.8], hueco: .12, k: .5, nota: 'Con <i>φ</i> igual a la identidad, su expresión en cartas es el cambio de coordenadas. La matriz convierte componentes de una base en componentes de la otra.' },
  gausscopa: { n: 'Gauss: copa', X: GRAFICA('u^2/2 + v^2/4', 1.1, 1.75, .4, .5), Y: CENTRAL(1.25), f: '(u, v/2)', g: TEXN, mismo: true, q: [.5, -.55], nota: 'Con la carta central de <i>S</i>², la expresión de <i>N</i> es el gradiente de <i>h</i>, y su matriz es la hessiana. Los dos planos tangentes son paralelos y se dibujan con la misma base: <i>dN<sub>p</sub></i> va de <i>T<sub>p</sub>S</i> en sí mismo.' },
  gausssilla: { n: 'Gauss: silla', X: GRAFICA('v^2/2 - u^2/2', 1.1, 1.7, 0, .5), Y: CENTRAL(1.25), f: '(-u, v)', g: TEXN, mismo: true, q: [.5, -.55], nota: 'El determinante es negativo: la cuadrícula llega a la esfera dada la vuelta. Es lo que significa <i>K</i> &lt; 0.' },
  gausscilindro: { n: 'Gauss: cilindro', X: GRAFICA('u^2/2', 1.1, 1.75, .3, .5), Y: CENTRAL(1.25), f: '(u, 0)', g: TEXN, mismo: true, q: [.5, -.55], nota: 'Una columna de la matriz es cero: la imagen de toda la superficie es un arco, y el disco se aplasta en un segmento. <i>K</i> = 0.' },
  gaussmono: { n: 'Gauss: silla de mono', X: GRAFICA('u^3/3 - u v^2', .95, 1.55, 0, .5), Y: CENTRAL(1.9, .38), f: '(u^2 - v^2, -2u v)', g: TEXN, mismo: true, m: .02, q: [.5, -.4], nota: 'Lleva <i>q</i> al origen: la matriz es cero, y alrededor de ese punto la imagen da dos vueltas, en sentido contrario, por cada vuelta de <i>q</i>.' }
};
/** Superficies con nombre para armar una aplicación propia. */
const SUPERFICIES = {
  plano: ['Plano', '(u, v, 0)', 'u -2 2; v -2 2'], esfera: ['Esfera', ESFERA.f, 'u 0 pi; v 0 2pi'], cilindro: ['Cilindro', '(cos(u), sin(u), v)', 'u 0 2pi; v -1 1'], toro: ['Toro', TORO.f, 'u 0 2pi; v 0 2pi'], cono: ['Cono sin vértice', '(v cos(u), v sin(u), v)', 'u 0 2pi; v .15 1.5'],
  paraboloide: ['Paraboloide', '(u, v, u^2 + v^2)', 'u -1 1; v -1 1'], silla: ['Silla', '(u, v, u^2 - v^2)', 'u -1 1; v -1 1'], hiperboloide: ['Hiperboloide', '(cosh(v) cos(u), cosh(v) sin(u), sinh(v))', 'u 0 2pi; v -1.1 1.1'], catenoide: ['Catenoide', '(cosh(v) cos(u), cosh(v) sin(u), v)', 'u 0 2pi; v -1.3 1.3'], helicoide: ['Helicoide', '(v cos(u), v sin(u), u)', 'u 0 2pi; v -1.5 1.5']
};
const constante = s => { const v = new Cinta(componentes(s, []), ['t'], 0, []).evaluar(1, [0], {})[0][0]; if (!Number.isFinite(v)) throw new Error(tr('Los extremos son números, por ejemplo 2pi.')); return v; };
/** «u 0 2pi; v -1 1» → [[0, 2π], [−1, 1]] */
export const leerRectangulo = s => { const L = s.split(';').map(x => x.trim().split(/\s+/)); if (L.length !== 2 || L.some(x => x.length !== 3)) throw new Error(tr('Escribe el dominio así: u 0 2pi; v -1 1')); const D = ['u', 'v'].map(k => { const x = L.find(y => y[0] === k); if (!x) throw new Error(tr`Faltan los límites de ${k}.`); return [constante(x[1]), constante(x[2])]; }); if (D.some(([a, b]) => !(b > a))) throw new Error(tr('El primer extremo tiene que ser menor que el segundo.')); return D; };
const enPi = x => { const k = Math.round(x / PI * 1e6) / 1e6; return Math.abs(k) > 1e-9 && Number.isInteger(k * 2) ? (k === 1 ? 'pi' : k === -1 ? '-pi' : k + 'pi') : String(Math.round(x * 1e4) / 1e4); };
const textoD = D => D.map(([a, b], i) => `${'uv'[i]} ${enPi(a)} ${enPi(b)}`).join('; ');
/** Encuadre, paso de la cuadrícula y lados que se cierran, para una superficie escrita a mano. */
function deTexto(f, texto) {
  const D = leerRectangulo(texto), S = new Superficie(f, { u: D[0], v: D[1] }), n = 25, us = [], vs = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { us.push(D[0][0] + (D[0][1] - D[0][0]) * i / (n - 1)); vs.push(D[1][0] + (D[1][1] - D[1][0]) * j / (n - 1)); }
  const r = S.c1.evaluar(us.length, [Float64Array.from(us), Float64Array.from(vs)], {}), P = us.map((_, k) => [r[0][k], r[1][k], r[2][k]]), B = P.filter(p => p.every(Number.isFinite)); if (B.length < 9) throw new Error(tr('La fórmula no está definida en ese dominio.'));
  const c = [0, 1, 2].map(i => (Math.min(...B.map(p => p[i])) + Math.max(...B.map(p => p[i]))) / 2), R = Math.max(...B.map(p => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]))) || 1, junto = (a, b) => Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1], P[a][2] - P[b][2]) < 1e-6 * R, todos = g => Array.from({ length: n }, (_, k) => k).every(g);
  const cierra = [todos(k => junto(k, (n - 1) * n + k)), todos(k => junto(k * n, k * n + n - 1))]; return { f, D, cierra, paso: D.map(([a, b]) => (b - a) / 16), r: R * 1.12, c, el: .4, igual: f.replace(/\s/g, '') === '(u,v,0)' };
}
const FLECHA_H = '<svg viewBox="0 0 60 12" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><path d="M0 6h57M50 1.500 58 6l-8 4.500" fill="none" stroke="currentColor" stroke-width="1.400"/></svg>';
const flechaV = arriba => `<svg viewBox="0 0 12 26" aria-hidden="true"><path d="${arriba ? 'M6 26V3M1.500 10 6 2l4.500 8' : 'M6 0v23M1.500 16 6 24l4.500-8'}" fill="none" stroke="currentColor" stroke-width="1.400"/></svg>`;

const montar = (fig, op) => {
  const libre = !!op.libre, lista = (op.caso ? op.caso.split(',') : Object.keys(CASOS)).filter(k => CASOS[k]);
  fig.reparto('diagrama'); const D = fig.dVistas, cel = (cl, html) => { const e = document.createElement('div'); e.className = cl; e.innerHTML = html; D.append(e); return e; };
  const E1 = fig.espacio({ razon: '6 / 5', titulo: 'S_1', tituloTeX: true }); cel('dg-h', texHTML('\\varphi') + FLECHA_H); const E2 = fig.espacio({ razon: '6 / 5', titulo: 'S_2', tituloTeX: true });
  cel('dg-v', flechaV(true) + texHTML('\\x')); cel('', ''); cel('dg-v', flechaV(true) + texHTML('\\y'));
  const U1 = fig.plano({ igual: false, margen: 12, razon: '8 / 5', clase: 'dominio', titulo: 'U_1', tituloTeX: true }); cel('dg-h', texHTML('\\hat\\varphi') + FLECHA_H); const U2 = fig.plano({ igual: false, margen: 12, razon: '8 / 5', clase: 'dominio', titulo: 'U_2', tituloTeX: true });
  const conT = op.modo !== 'cartas', antes = D.childElementCount;
  cel('dg-v', flechaV(false) + texHTML('d\\x_q')); cel('', ''); cel('dg-v', flechaV(false) + texHTML('d\\y_{\\hat\\varphi(q)}'));
  const T1 = fig.plano({ razon: '8 / 5', titulo: 'T_pS_1', tituloTeX: true }); cel('dg-h', texHTML('d\\varphi_p') + FLECHA_H); const T2 = fig.plano({ razon: '8 / 5', titulo: 'T_{\\varphi(p)}S_2', tituloTeX: true });
  if (!conT) [...D.children].slice(antes).forEach(e => e.style.display = 'none'); // sin la fila de los planos tangentes
  // las dos superficies
  const lado = (E, malla) => ({ fondo: E.superficie({ alfa: .16, borde: 0, contorno: 1, color: 'yeso' }), s: E.superficie(malla ? {} : { lineas: [0, 0] }), red: E.linea({ color: 'grabado', ancho: 1.1, oculta: 0, capa: 1.05 }), cu: E.linea({ color: 'azul', ancho: 2.2, oculta: .2, capa: 1.2 }), cv: E.linea({ color: 'rojo', ancho: 2.2, oculta: .2, capa: 1.2 }), al: E.linea({ color: 'tinta', ancho: 2.6, oculta: .25, capa: 1.25 }), pl: E.parche({ color: 'azul', alfa: .15 }), di: E.linea({ color: 'ocre', ancho: 2, oculta: .4, capa: 1.3 }), a: E.flecha({ color: 'azul', ancho: 2.6, cabeza: 11 }), b: E.flecha({ color: 'rojo', ancho: 2.6, cabeza: 11 }), w: E.flecha({ color: 'tinta', ancho: 3, cabeza: 12, tex: malla ? 'w' : 'd\\varphi_p(w)' }), m: E.punto({ color: 'ocre', tam: 8 }), p: E.punto({ tam: 8, tex: malla ? 'p' : '\\varphi(p)', dx: malla ? -12 : -20, dy: 14 }) });
  const A = lado(E1, true), B = lado(E2, false);
  const carta = (P, uno) => ({ marco: P.linea({ color: 'linea', ancho: 1.2, cerrar: true, relleno: 'tinta', alfaRelleno: .035 }), red: P.linea({ color: 'grabado', ancho: .8, alfa: .55 }), cu: P.linea({ color: 'azul', ancho: 1.8 }), cv: P.linea({ color: 'rojo', ancho: 1.8 }), al: P.linea({ color: 'tinta', ancho: 2 }), a: P.flecha({ color: 'azul', cabeza: 10 }), b: P.flecha({ color: 'rojo', cabeza: 10 }), w: P.flecha({ color: 'tinta', ancho: 2.6, cabeza: 10 }), m: P.punto({ color: 'ocre', tam: 7 }), p: P.punto({ tam: 7, tex: uno ? 'q' : '\\hat\\varphi(q)', dx: uno ? -11 : -20, dy: 13 }) });
  const C1 = carta(U1, true), C2 = carta(U2, false);
  const plano = (P, uno) => ({ di: P.linea({ color: 'ocre', ancho: 1.8, cerrar: true, relleno: 'ocre', alfaRelleno: .13 }), ya: uno ? null : P.flecha({ color: 'tenue', ancho: 1.3, cabeza: 8, tex: '\\y_{\\bar u}' }), yb: uno ? null : P.flecha({ color: 'tenue', ancho: 1.3, cabeza: 8, tex: '\\y_{\\bar v}' }), a: P.flecha({ color: 'azul', cabeza: 10, tex: uno ? '\\x_u' : 'd\\varphi_p(\\x_u)' }), b: P.flecha({ color: 'rojo', cabeza: 10, tex: uno ? '\\x_v' : 'd\\varphi_p(\\x_v)' }), w: P.flecha({ color: 'tinta', ancho: 2.8, cabeza: 11, tex: uno ? 'w' : '' }), o: P.punto({ tam: 6 }) });
  const Q1 = plano(T1, true), Q2 = plano(T2, false);

  const LJ = document.createElement('div'); fig.dFormula.after(LJ); LJ.className = 'fig-formula'; const flechas = ['a', 'b', 'w', 'pl', 'di']; const Lw = fig.lectura('|w|'), Ld = fig.lectura('|d\\varphi_p(w)|'), Ls = fig.lectura('\\text{estiramientos}', { color: 'ocre' }), Lc = op.libre ? fig.lectura('\\text{en }p:') : null;
  const campos = {}, ini = op.inicial || {}; let propio = null, sello = '', enCurso = false;
  if (libre) { // laboratorio: las dos superficies y φ̂ se eligen o se escriben
    const c0 = CASOS[ini.caso] || CASOS.arquimedes, S = [['otra', 'La que está escrita'], ...Object.entries(SUPERFICIES).map(([k, x]) => [k, x[0]])], fx = z => { if (componentes(z, ['u', 'v']).length !== 3) throw new Error(tr('Hacen falta tres componentes en u y v.')); void new Superficie(z); return z; }, dx = z => { leerRectangulo(z); return z; };
    campos.caso = fig.selector('caso', { lista: [...lista.map(k => [k, CASOS[k].n]), ['mia', 'La tuya']], valor: ini.caso || 'arquimedes', etiqueta: 'Ejemplo' });
    campos.s1 = fig.selector('s1', { lista: S, etiqueta: 'Primera superficie', tex: 'S_1' }); campos.x = fig.entrada('x', { tex: '\\x(u,v)=', valor: ini.x || c0.X.f, leer: fx, ancho: true }); campos.dx = fig.entrada('dx', { tex: 'U_1:', valor: ini.dx || textoD(c0.X.D), leer: dx });
    campos.s2 = fig.selector('s2', { lista: S, etiqueta: 'Segunda superficie', tex: 'S_2' }); campos.y = fig.entrada('y', { tex: '\\y(u,v)=', valor: ini.y || c0.Y.f, leer: fx, ancho: true }); campos.dy = fig.entrada('dy', { tex: 'U_2:', valor: ini.dy || textoD(c0.Y.D), leer: dx });
    campos.phi = fig.entrada('phi', { tex: '\\hat\\varphi(u,v)=', valor: ini.phi || c0.f, ancho: true, leer: z => { if (componentes(z, ['u', 'v', 'a']).length !== 2) throw new Error(tr('Hacen falta dos componentes en u y v.')); void new Cinta(componentes(z, ['u', 'v', 'a']), ['u', 'v'], 1, ['a']); return z; } });
  } else if (lista.length > 1) fig.opciones('caso', { lista: lista.map(k => [k, CASOS[k].n]), etiqueta: '' }); else fig.v.caso = lista[0];
  const firma = v => [v.x, v.dx, v.y, v.dy, v.phi].join('|'), deCaso = k => [CASOS[k].X.f, textoD(CASOS[k].X.D), CASOS[k].Y.f, textoD(CASOS[k].Y.D), CASOS[k].f].join('|');
  /** Lo que hay escrito, como un caso más. */
  const caso = v => { const f = componentes(v.phi, ['u', 'v', 'a']), X1 = deTexto(v.x, v.dx), Y1 = deTexto(v.y, v.dy), usaA = new Set(f.flatMap(x => [...variables(x)])).has('a'), lado = D => Math.max(...D.map(([a, b]) => b - a));
    return { X: X1, Y: Y1, f: v.phi, arbol: f, q: new Superficie(X1.f, { u: X1.D[0], v: X1.D[1] }).alFrente({ az: -.85, el: .4 }, X1.c, X1.r), k: .3 * X1.r, kk: .3 * Y1.r, kU: .13 * lado(X1.D), kV: .13 * lado(X1.D), m: .02 * Math.min(...X1.D.map(([a, b]) => b - a)), p: usaA ? { min: -3, max: 3, valor: 1 } : null, g: '' }; };
  const da = fig.deslizador('a', { min: 0, max: TAU, valor: 1.1, formato: libre ? undefined : pi(), anim: { dur: 9 } }), dt = fig.deslizador('t', { min: -1, max: 1, valor: 0, color: 'ocre', anim: { dur: 5, modo: 'vaiven' } });
  fig.casilla('al', { texto: 'una curva α y su imagen φ∘α', valor: false }); if (conT) fig.casilla('di', { texto: 'disco unidad y su imagen', valor: true, color: 'ocre' }); else for (const l of [Lw, Ld, Ls]) l.ver(false); const nota = fig.nota();
  let c = null, X, Y, F, cual = '', llave = '', q = [1, 1]; const w = fig.v.w = [.8, .55];
  const limites = () => { const m = c.m ?? .02; return c.X.D.map(([a, b], i) => c.X.cierra[i] ? [a, b] : [a + m, b - m]); };
  const mover = (u, v) => { const L = limites(); q = [u, v].map((x, i) => c.X.cierra[i] ? L[i][0] + ((x - L[i][0]) % (L[i][1] - L[i][0]) + (L[i][1] - L[i][0])) % (L[i][1] - L[i][0]) : acotar(x, ...L[i])); if (c.hueco && Math.hypot(...q) < c.hueco) { const r = Math.hypot(...q) || 1e-9; q = q.map(x => x * c.hueco / r); } fig.cambiar(); };
  const teclado = (dx, dy) => mover(q[0] + dx * (c.X.D[0][1] - c.X.D[0][0]) / 60, q[1] + dy * (c.X.D[1][1] - c.X.D[1][0]) / 60);
  E1.asaEn(A.s, () => X && X.punto(...q), mover, { etiqueta: 'Punto p de la primera superficie', teclado }); U1.asa(() => c && q, e => mover(...U1.mundo(e.x, e.y)), { etiqueta: 'Punto q del dominio', teclado });
  let M1 = [[1, 0], [0, 1]]; T1.asa(() => c && [M1[0][0] * w[0] + M1[0][1] * w[1], M1[1][1] * w[1]], e => { const [x, y] = T1.mundo(e.x, e.y), b = y / M1[1][1], a = (x - M1[0][1] * b) / M1[0][0], k = Math.min(1, 3 / (Math.hypot(x, y) || 1)); w[0] = a * k; w[1] = b * k; }, { etiqueta: 'Extremo del vector w', teclado: (dx, dy) => { w[0] += dx * .05; w[1] += dy * .05; } });

  /** φ̂ sobre una lista de puntos del dominio, llevada al rectángulo U₂ si S₂ se cierra. */
  const llevar = (us, vs) => { const n = us.length, r = F.evaluar(n, [us, vs], X.params), N = F.paso, s = [new Float64Array(n), new Float64Array(n)]; for (let i = 0; i < 2; i++) for (let k = 0; k < n; k++) s[i][k] = r[i][k]; void N; return s; };
  const reducir = (x, i) => { if (!c.Y.cierra[i]) return x; const [a, b] = c.Y.D[i], T = b - a; return a + (((x - a) % T) + T) % T; };
  /** tramos de n puntos: en S con la superficie indicada, y en U₂ cortados donde saltan de un borde al otro */
  const enS = (S, [us, vs], n, sirve) => { const r = S.c1.evaluar(us.length, [us, vs], S.params), p = []; for (let k = 0; k < us.length; k++) { if (k && k % n === 0) p.push(null); p.push(sirve && !sirve(us[k], vs[k]) ? null : [r[0][k], r[1][k], r[2][k]]); } return p; };
  const enU2 = ([us, vs], n) => { const p = [], D = c.Y.D; let u; for (let k = 0; k < us.length; k++) { const z = [reducir(us[k], 0), reducir(vs[k], 1)]; if (k % n === 0) p.push(null); else if (u && (Math.abs(z[0] - u[0]) > (D[0][1] - D[0][0]) / 2 && c.Y.cierra[0] || Math.abs(z[1] - u[1]) > (D[1][1] - D[1][0]) / 2 && c.Y.cierra[1])) p.push(null); p.push(z); u = z; } return p; };
  const dentro = (u, v) => Number.isFinite(u + v) && c.Y.D.every(([a, b], i) => c.Y.cierra[i] || ((i ? v : u) >= a - 1e-9 && (i ? v : u) <= b + 1e-9));
  const tramo = (f, a, b, n = 121) => { const us = new Float64Array(n), vs = new Float64Array(n); for (let k = 0; k < n; k++) [us[k], vs[k]] = f(a + (b - a) * k / (n - 1)); return [us, vs]; };

  function abrir(k) {
    c = k === 'mia' ? propio : CASOS[k]; const pr = c.p ? { a: c.p.valor } : {}; X = new Superficie(c.X.f, { u: c.X.D[0], v: c.X.D[1], cierraU: c.X.cierra[0], cierraV: c.X.cierra[1], params: pr }); Y = new Superficie(c.Y.f, { u: c.Y.D[0], v: c.Y.D[1], cierraU: c.Y.cierra[0], cierraV: c.Y.cierra[1] });
    F = new Cinta(c.arbol ||= componentes(c.f, ['u', 'v', 'a']), ['u', 'v'], 1, ['a']); q = c.q.slice(); da.ver(!!c.p); if (c.p) { da.limites(c.p.min, c.p.max); da.poner(c.p.valor); }
    for (const [E, L, o, S] of [[E1, A, c.X, X], [E2, B, c.Y, Y]]) { Object.assign(E.cam, { radio: o.r, centro: o.c || [0, 0, 0], el: o.el ?? .38, az: o.az ?? -.85, zoom: 1 }); Object.assign(E.inicial, E.cam); L.s.poner({ lineas: L === A ? o.paso : [0, 0], dorso: o.entera ? 'yeso' : 'yeso-dorso' }); L.s.desde(S, 96, 96); L.fondo.ver(!!o.entera); if (o.entera) L.fondo.desde(new Superficie(o.entera, { u: [0, PI], v: [0, TAU], cierraV: true }), 48, 64); }
    for (const [P, L, o] of [[U1, C1, c.X], [U2, C2, c.Y]]) { const [[a, b], [e, f]] = o.D; P.op.igual = !!o.igual; P.ventana([a, b], [e, f]); L.marco.puntos([[a, e], [b, e], [b, f], [a, f]]); }
    nota.poner(conT ? c.nota || '' : c.carta || ''); llave = '';
  }
  function cuadricula() { // las dos familias de curvas coordenadas de U₁ y sus tres imágenes
    const [[a, b], [e, f]] = c.X.D, m = 73, us = [], vs = []; [[0, a, b, e, f], [1, e, f, a, b]].forEach(([i, k0, k1, s0, s1]) => { const p = c.X.paso[i]; for (let k = Math.ceil(k0 / p - 1e-9); k * p <= k1 + 1e-9; k++) for (let j = 0; j < m; j++) { const t = s0 + (s1 - s0) * j / (m - 1); us.push(i ? t : k * p); vs.push(i ? k * p : t); } });
    const L = [Float64Array.from(us), Float64Array.from(vs)], I = llevar(...L), corta = []; for (let k = 0; k < us.length; k++) { if (k % m === 0) corta.push(null); corta.push([us[k], vs[k]]); }
    C1.red.puntos(corta); B.red.puntos(enS(Y, I, m, dentro)); C2.red.puntos(enU2(I, m).map(z => z && dentro(...z) ? z : null));
  }
  let RT = 0, parado = false, fallo = false;
  /** Laboratorio: mantiene de acuerdo el ejemplo, las listas y los campos. Devuelve la clave de lo que hay que dibujar. */
  let u1 = '', u2 = '', uc = '';
  const alDia = v => {
    if (enCurso) return null; enCurso = true;
    try {
      if (v.caso !== uc) { uc = v.caso; if (CASOS[v.caso]) { const o = CASOS[v.caso]; campos.x.poner(o.X.f); campos.dx.poner(textoD(o.X.D)); campos.y.poner(o.Y.f); campos.dy.poner(textoD(o.Y.D)); campos.phi.poner(o.f); } }
      for (const [s, f, d, w] of [['s1', 'x', 'dx', u1], ['s2', 'y', 'dy', u2]]) if (v[s] !== w && v[s] !== 'otra' && w) { campos[f].poner(SUPERFICIES[v[s]][1]); campos[d].poner(SUPERFICIES[v[s]][2]); }
      for (const [s, f, d] of [['s1', 'x', 'dx'], ['s2', 'y', 'dy']]) { const k = Object.keys(SUPERFICIES).find(k => SUPERFICIES[k][1] === v[f] && SUPERFICIES[k][2] === v[d]) || 'otra'; if (v[s] !== k) campos[s].poner(k); } u1 = v.s1; u2 = v.s2;
      if (CASOS[v.caso] && firma(v) !== deCaso(v.caso)) { uc = 'mia'; campos.caso.poner('mia'); } const z = v.caso === 'mia' ? firma(v) : v.caso; if (z !== sello) { if (v.caso === 'mia') propio = caso(v); sello = z; op.alCambiar?.({ caso: v.caso, x: v.x, dx: v.dx, y: v.y, dy: v.dy, phi: v.phi }); } return z;
    } finally { enCurso = false; }
  };
  fig.al(v => {
    if (libre) { let z = null; try { z = alDia(v); } catch (e) { fallo = true; nota.poner(e.message.replace(/[&<]/g, x => x === '<' ? '&lt;' : '&amp;')); if (!c) return; } if (z !== null && z !== cual) { cual = z; abrir(v.caso); v = fig.v; fallo = false; } else if (z !== null && fallo) { fallo = false; nota.poner(c.nota || ''); } }
    else if (v.caso !== cual) { cual = v.caso; abrir(cual); v = fig.v; } X.params.a = v.a; const ll = cual + v.a; if (ll !== llave) { llave = ll; cuadricula(); }
    const s = X.en(...q), r = F.evaluar(1, q, X.params), N = F.paso, J = [[r[0][N], r[0][2 * N]], [r[1][N], r[1][2 * N]]], qq = [reducir(r[0][0], 0), reducir(r[1][0], 1)], t = Y.en(r[0][0], r[1][0]), fuera = !dentro(...qq);
    if (!s.N || !Number.isFinite(r[0][0] + r[1][0] + J[0][0] + J[0][1] + J[1][0] + J[1][1])) { for (const o of [B.p, C2.p]) o.poner(null); for (const L of [A, B, C1, C2]) for (const k of flechas) L[k]?.ver(false); for (const Q of [Q1, Q2]) for (const k of ['a', 'b', 'w', 'di', 'ya', 'yb']) Q[k]?.ver(false); A.p.poner(s.x); C1.p.poner(q); nota.poner(s.N ? 'La fórmula de φ̂ no está definida, o no es derivable, en el punto <i>q</i>.' : 'En <i>q</i> la parametrización de <i>S</i>₁ no es regular: sus derivadas son dependientes.'); parado = true; return; }
    if (parado) { parado = false; nota.poner(conT ? c.nota || '' : c.carta || ''); for (const L of [A, B, C1, C2]) for (const k of flechas) L[k]?.ver(true); for (const Q of [Q1, Q2]) for (const k of ['a', 'b', 'w']) Q[k].ver(true); }
    const D1 = (a, b) => suma(por(a, s.xu), por(b, s.xv)), D2 = (a, b) => suma(por(J[0][0] * a + J[0][1] * b, t.xu), por(J[1][0] * a + J[1][1] * b, t.xv)), k1 = c.k ?? .42, k2 = c.kk ?? k1;
    A.p.poner(s.x); B.p.poner(fuera ? null : t.x); A.a.poner(s.x, por(k1, s.xu)); A.b.poner(s.x, por(k1, s.xv)); A.w.poner(s.x, por(k1, D1(...w))); B.a.poner(t.x, por(k2, D2(1, 0))); B.b.poner(t.x, por(k2, D2(0, 1))); B.w.poner(t.x, por(k2, D2(...w))); for (const o of [B.a, B.b, B.w]) o.ver(!fuera);
    // referencias ortonormales de los dos planos tangentes
    const e1 = por(1 / norma(s.xu), s.xu), e2 = cruz(s.N, e1), f1 = c.mismo ? e1 : por(1 / norma(t.xu), t.xu), f2 = t.N ? cruz(t.N, f1) : [0, 0, 0], en2 = z => [punto(z, f1), punto(z, f2)]; M1 = [[punto(s.xu, e1), punto(s.xv, e1)], [0, punto(s.xv, e2)]];
    const deE = (x, y) => { const b = y / M1[1][1]; return [(x - M1[0][1] * b) / M1[0][0], b]; }, circ = Array.from({ length: 97 }, (_, i) => [Math.cos(TAU * i / 96), Math.sin(TAU * i / 96)]), im = circ.map(([x, y]) => D2(...deE(x, y)));
    A.di.ver(v.di); B.di.ver(v.di && !fuera); Q1.di.ver(v.di); Q2.di.ver(v.di); if (v.di) { A.di.puntos(circ.map(([x, y]) => suma(s.x, por(k1, suma(por(x, e1), por(y, e2)))))); B.di.puntos(im.map(z => suma(t.x, por(k2, z)))); Q1.di.puntos(circ); Q2.di.puntos(im.map(en2)); }
    const g = 1.25 * k1, h = 1.25 * k2; A.pl.paralelogramo(s.x, por(g, e1), por(g, e2)); B.pl.ver(!!t.N && !fuera); if (t.N) B.pl.paralelogramo(t.x, por(h, f1), por(h, f2));
    // curvas coordenadas por p y sus imágenes
    const [[a0, b0], [a1, b1]] = c.X.D, cu = tramo(x => [x, q[1]], a0, b0), cv = tramo(x => [q[0], x], a1, b1), Icu = llevar(...cu), Icv = llevar(...cv), lis = L => Array.from(L[0], (x, i) => [x, L[1][i]]);
    A.cu.puntos(enS(X, cu, 121)); A.cv.puntos(enS(X, cv, 121)); B.cu.puntos(enS(Y, Icu, 121, dentro)); B.cv.puntos(enS(Y, Icv, 121, dentro)); C1.cu.puntos(lis(cu)); C1.cv.puntos(lis(cv)); C2.cu.puntos(enU2(Icu, 121).map(z => z && dentro(...z) ? z : null)); C2.cv.puntos(enU2(Icv, 121).map(z => z && dentro(...z) ? z : null));
    // la curva α(t) = x(q + t w)
    const cerca = x => c.X.D.every(([a, b], i) => c.X.cierra[i] || (x[i] >= a && x[i] <= b)), al = v.al, kc = c.X.igual ? .7 : 1, rec = x => [q[0] + kc * x * w[0], q[1] + kc * x * w[1]]; for (const o of [A.al, B.al, C1.al, C2.al]) o.ver(al); dt.ver(al); for (const o of [A.m, B.m, C1.m, C2.m]) o.ver(al);
    if (al) { const L = tramo(rec, -1, 1), ok = lis(L).map(cerca), I = llevar(...L); A.al.puntos(enS(X, L, 121).map((z, i) => ok[i] ? z : null)); C1.al.puntos(lis(L).map((z, i) => ok[i] ? z : null)); const g2 = enU2(I, 121); C2.al.puntos(g2.map(z => z && dentro(...z) ? z : null)); B.al.puntos(enS(Y, I, 121, dentro).map((z, i) => ok[i] ? z : null)); const z = rec(v.t), hay = cerca(z), y = F.evaluar(1, z, X.params); A.m.poner(hay ? X.punto(...z) : null); C1.m.poner(hay ? z : null); const zz = [reducir(y[0][0], 0), reducir(y[1][0], 1)]; B.m.poner(hay && dentro(...zz) ? Y.punto(...zz) : null); C2.m.poner(hay && dentro(...zz) ? zz : null); }
    // cartas; el nombre del dominio se aparta del punto
    for (const [U, z, [[m, M]]] of [[U1, q, c.X.D], [U2, fuera ? null : qq, c.Y.D]]) U.nodo.classList.toggle('titulo-der', !!z && 2 * z[0] < m + M);
    const kU = (c.kU ?? (c.X.igual ? .5 : .75)); C1.p.poner(q); C1.a.poner(q, [kU, 0]); C1.b.poner(q, [0, kU]); C1.w.poner(q, [kU * w[0], kU * w[1]]); C2.p.poner(fuera ? null : qq); const kV = c.kV ?? kU; for (const [o, a, b] of [[C2.a, 1, 0], [C2.b, 0, 1], [C2.w, ...w]]) o.poner(fuera ? null : qq, [kV * (J[0][0] * a + J[0][1] * b), kV * (J[1][0] * a + J[1][1] * b)]);
    // planos tangentes de frente
    const W1 = [M1[0][0] * w[0] + M1[0][1] * w[1], M1[1][1] * w[1]], a2 = en2(D2(1, 0)), b2 = en2(D2(0, 1)), w2 = en2(D2(...w)); Q1.o.poner([0, 0]); Q2.o.poner([0, 0]); Q1.a.poner([0, 0], [M1[0][0], 0]); Q1.b.poner([0, 0], [M1[0][1], M1[1][1]]); Q1.w.poner([0, 0], W1); Q2.a.poner([0, 0], a2); Q2.b.poner([0, 0], b2); Q2.w.poner([0, 0], w2); const yu = en2(t.xu), yv = en2(t.xv); Q2.ya.poner([0, 0], yu); Q2.yb.poner([0, 0], yv); const igualBase = Math.hypot(J[0][0] - 1, J[0][1], J[1][0], J[1][1] - 1) < 1e-9; Q2.ya.ver(!igualBase); Q2.yb.ver(!igualBase);
    const tam = (...L) => Math.max(1, ...L.map(z => Math.hypot(...z))) * 1.42, esc = R => 1.25 ** Math.ceil(Math.log(R) / Math.log(1.25)), R = esc(Math.min(6, tam([M1[0][0], 0], [M1[0][1], M1[1][1]], W1, a2, b2, w2))); if (R !== RT) { RT = R; T1.ventana([-R * 1.6, R * 1.6], [-R, R]); T2.ventana([-R * 1.6, R * 1.6], [-R, R]); }
    const tapada = z => [a2, b2].some(x => Math.abs(x[0] - z[0]) < .45 * R && Math.abs(x[1] - z[1]) < .22 * R); for (const [y, z] of [[Q2.ya, yu], [Q2.yb, yv]]) if (!igualBase) y.lab.ver(!tapada(z)); // dos nombres en el mismo sitio no se leen
    // si una flecha gris atraviesa el nombre de una de color, el nombre se aparta hacia el lado libre
    for (const [o, x, z] of [[Q2.a, a2, b2], [Q2.b, b2, a2]]) { const l = Math.hypot(...x), cruza = !igualBase && [yu, yv].some(y => { const m = Math.hypot(...y); return m > 1.05 * l && x[0] * y[0] + x[1] * y[1] > 0 && Math.abs(x[0] * y[1] - x[1] * y[0]) < .3 * l * m; }); o.op.lado = cruza ? (x[0] * (z[1] + w2[1]) - x[1] * (z[0] + w2[0]) > 0 ? -1 : 1) : 0; }
    if (!conT) for (const L of [A, B, C1, C2]) for (const k of flechas) L[k]?.ver(false);
    // estiramientos: valores singulares de dφ_p en las referencias ortonormales
    const c1 = en2(D2(...deE(1, 0))), c2 = en2(D2(...deE(0, 1))), tz = c1[0] ** 2 + c1[1] ** 2 + c2[0] ** 2 + c2[1] ** 2, de = Math.abs(c1[0] * c2[1] - c1[1] * c2[0]), ra = Math.sqrt(Math.max(0, tz * tz / 4 - de * de)), s1 = Math.sqrt(tz / 2 + ra), s2 = s1 > 1e-12 ? de / s1 : 0;
    const m = (x, col) => `\\${col}{${numero(x, 2).replace(',', '{,}').replace('−', '-')}}`; fig.formula(c.g || `\\x(u,v)=${X.tex()},\\qquad \\y(u,v)=${Y.tex()}`); const tj = `\\hat\\varphi(u,v)=${aTeX({ op: 'vec', xs: c.arbol })}` + (!conT ? '' : `\\qquad d\\varphi_p=\\begin{pmatrix}${m(J[0][0], 'azul')}&${m(J[0][1], 'rojo')}\\\\ ${m(J[1][0], 'azul')}&${m(J[1][1], 'rojo')}\\end{pmatrix}`); if (LJ._t !== tj) { LJ._t = tj; LJ.innerHTML = texHTML(tj, true); }
    Lw.poner(Math.hypot(...W1)); Ld.poner(Math.hypot(...w2)); Ls.poner(tr`${numero(s1)} y ${numero(s2)}`);
    if (Lc) { const cerca1 = x => Math.abs(x - 1) < 2e-3; Lc.poner(s2 < 2e-3 ? 'dφ no es inyectiva' : cerca1(s1) && cerca1(s2) ? 'conserva longitudes' : cerca1(s2 / s1) ? 'conserva ángulos' : cerca1(s1 * s2) ? 'conserva áreas' : 'difeomorfismo local'); }
  });
  // lo que debe cumplirse con cualquier p y cualquier w
  const quieto = () => parado || libre || !c, imagen = z => { const r = F.evaluar(1, z, X.params); return Y.punto(r[0][0], r[1][0]); };
  fig.propiedad('φ dibujada con las cartas es φ', () => { const g = SIN_CARTAS[cual] || (cual.startsWith('gauss') ? (p, q) => X.en(...q).N : null); return quieto() || !g ? 0 : norma(resta(imagen(q), g(X.punto(...q), q, X.params.a))); }, 1e-7)
    .propiedad('dφ_p(w) es la velocidad de φ∘α', () => { if (quieto() || !B.w.v) return 0; const h = 1e-4, v = por(1 / (2 * h), resta(imagen([q[0] + h * w[0], q[1] + h * w[1]]), imagen([q[0] - h * w[0], q[1] - h * w[1]]))); return norma(resta(v, por(1 / (c.kk ?? c.k ?? .42), B.w.v))) / (1 + norma(v)); }, 1e-5)
    .propiedad('dφ_p conserva longitudes, ángulos o áreas cuando la nota lo dice', () => { const k = CONSERVA[cual]; if (quieto() || !k || !fig.v.di || !Q2.di.p?.length) return 0; const R = Q2.di.p.map(z => Math.hypot(...z)), a = Math.max(...R), b = Math.min(...R); return k === 'longitudes' ? Math.abs(a - 1) + Math.abs(b - 1) : k === 'angulos' ? a / b - 1 : a * b - 1; }, 5e-3)
    .propiedad('en los casos de Gauss los dos planos tangentes son el mismo', () => quieto() || !c.mismo ? 0 : norma(resta(X.en(...q).N, Y.en(...[0, 1].map(i => F.evaluar(1, q, X.params)[i][0])).N)), 1e-9);
};
/** φ escrita sin cartas, para comprobar que el diagrama conmuta. */
const SIN_CARTAS = {
  giro: ([x, y, z], q, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z], antipodal: p => por(-1, p), enrollar: ([x, y]) => [Math.cos(x), Math.sin(x), y], elipsoide: ([x, y, z]) => [1.5 * x, .8 * y, 1.1 * z], paraboloide: ([x, y]) => [x, y, 0], proyeccion: ([x, y]) => [x, y, 0], estereografica: ([x, y, z]) => [2 * x / (2 - z), 2 * y / (2 - z), 0], identidad: p => p,
  arquimedes: ([x, y, z]) => { const r = Math.hypot(x, y); return [x / r, y / r, z]; }, mercator: ([x, y, z]) => { const r = Math.hypot(x, y); return [x / r, y / r, Math.atanh(z)]; }, hiperboloide: ([x, y, z]) => { const r = Math.hypot(x, y), k = Math.sqrt(1 + z * z); return [k * x / r, k * y / r, z]; }, cubierta: ([x, y, z]) => { const r = Math.hypot(x, y), a = 2 * Math.atan2(y, x); return [r * Math.cos(a), r * Math.sin(a), z]; },
  catenoide: ([x, y, z]) => { const u = (Math.atan2(y, x) + TAU) % TAU; return [Math.sinh(z) * Math.sin(u), -Math.sinh(z) * Math.cos(u), u]; }, cuadrado: ([x, y, z]) => { const a = x / (1 - z), b = y / (1 - z), c = a * a - b * b, d = 2 * a * b, m = c * c + d * d + 1; return [2 * c / m, 2 * d / m, (m - 2) / m]; }
}, CONSERVA = { giro: 'longitudes', antipodal: 'longitudes', enrollar: 'longitudes', catenoide: 'longitudes', identidad: 'longitudes', arquimedes: 'areas', mercator: 'angulos', estereografica: 'angulos', cuadrado: 'angulos' };
definir('diagrama', montar);
definir('lab-aplicacion', (fig, op) => montar(fig, { ...op, libre: true }));

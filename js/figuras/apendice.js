// Figuras del apéndice: el motor puesto a prueba contra soluciones conocidas.
import { definir } from '../escena/figura.js';
import { numero } from '../escena/vista.js';
import { analizar } from '../motor/expresion.js';
import { Cinta } from '../motor/cinta.js';
import { Curva } from '../motor/curvas.js';
import { Superficie } from '../motor/superficies.js';
import { integrarFrenet, defectoOrtonormal } from '../motor/lie.js';
import { rk4 } from '../motor/numerico.js';
import { cruz, dist, norma, punto, resta, TAU } from '../motor/vec.js';
import { seguir, subir, CAMPOS } from '../motor/curvatura.js';
import { movil } from './comun.js';
import './portada.js';

const L10 = x => Math.log10(Math.max(x, 1e-17)), SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' }, pot = e => Math.abs(e) < 1e-9 ? '1' : '10' + String(Math.round(e)).replace(/./g, c => SUP[c] || c);
/** Error escrito como 3,2·10⁻⁹. */
export const cientifico = x => { if (!(x > 0)) return '0'; const e = Math.floor(Math.log10(x)); return e >= -2 ? numero(x, 3) : `${numero(x / 10 ** e, 1)}·${pot(e)}`; };

definir('ap-jets', fig => {
  const x0 = .7, f = x => Math.exp(Math.sin(x)), S = Math.sin(x0), C = Math.cos(x0), E = f(x0), ex = [E, C * E, (C * C - S) * E, (C ** 3 - 3 * S * C - C) * E], [r] = new Cinta([analizar('exp(sin(x))', ['x'])], ['x'], 3, []).evaluar(1, [x0], {}), je = [1, 2, 3].map((m, i) => Math.abs(r[m] * [1, 2, 6][i] - ex[m]) / Math.abs(ex[m]));
  const dif = [h => (f(x0 + h) - f(x0 - h)) / (2 * h), h => (f(x0 + h) - 2 * f(x0) + f(x0 - h)) / (h * h), h => (f(x0 + 2 * h) - 2 * f(x0 + h) + 2 * f(x0 - h) - f(x0 - 2 * h)) / (2 * h ** 3)];
  const P = fig.plano({ x: [-14, 0], y: [-17.5, 2], grafica: true, nombres: ['h', ''], razon: '16 / 9', formatoX: pot, formatoY: pot, pasoY: 4, pasoX: 2 }), g = P.linea({ ancho: 1.9 }), j = P.linea({ color: 'azul', ancho: 2.4 }), q = P.punto({ tam: 9 });
  const Lh = fig.lectura('\\text{diferencias}', { formato: cientifico }), Lj = fig.lectura('\\text{jet}', { color: 'azul', formato: cientifico }); fig.opciones('m', { lista: [[1, "f'(x)", true], [2, "f''(x)", true], [3, "f'''(x)", true]], valor: 1, etiqueta: 'Derivada' }); fig.deslizador('h', { min: -14, max: 0, valor: -5, formato: v => numero(10 ** v, 14).replace(/0+$/, '').replace(/[.,]$/, '') || '0' });
  fig.al(v => { const m = v.m - 1, err = e => Math.abs(dif[m](10 ** e) - ex[v.m]) / Math.abs(ex[v.m]), W = []; for (let i = 0; i <= 420; i++) { const e = -14 + 14 * i / 420; W.push([e, Math.min(3, L10(err(e)))]); } g.puntos(W); j.segmento([-14, L10(je[m])], [0, L10(je[m])]); q.poner([v.h, Math.min(2, L10(err(v.h)))]); Lh.poner(err(v.h)); Lj.poner(je[m]); });
  fig.propiedad('los jets dan las derivadas hasta el redondeo', () => Math.max(...je), 1e-13).propiedad('ningún paso h da un error menor que el de los jets', () => Math.max(0, ...[2, 3].map(m => { let e = 9; for (let i = 0; i <= 280; i++) { const h = 10 ** (-14 + i / 20); e = Math.min(e, Math.abs(dif[m - 1](h) - ex[m]) / Math.abs(ex[m])); } return Math.max(...je) - e; })), 1e-13);
});

definir('ap-magnus', fig => {
  const L = 12, k = s => 1 / (2 + s * s), tau = s => -1 / (2 + s * s), c = new Curva('(cosh(t), sinh(t), t)', { dominio: [-1, 4] }), T = Math.asinh(L / Math.SQRT2), i0 = c.frenet(0), fin = c.en(T), g0 = { F: [i0.T, i0.N, i0.B], p: i0.p };
  const f = (s, y) => { const K = k(s), t = tau(s), o = new Array(12); for (let j = 0; j < 3; j++) { o[j] = y[3 + j]; o[3 + j] = K * y[6 + j]; o[6 + j] = -K * y[3 + j] - t * y[9 + j]; o[9 + j] = t * y[6 + j]; } return o; }, y0 = [...i0.p, ...i0.T, ...i0.N, ...i0.B];
  const N = [6, 12, 24, 48, 96, 192, 384], D = N.map(n => { const a = integrarFrenet(k, tau, 0, L, n, g0).at(-1), y = rk4(f, y0, 0, L, n).at(-1)[1]; return { m: dist(a.p, fin), dm: defectoOrtonormal(a.F), r: dist(y.slice(0, 3), fin), dr: defectoOrtonormal([y.slice(3, 6), y.slice(6, 9), y.slice(9, 12)]) }; });
  const P = fig.plano({ x: [-.15, 6.15], y: [-17, 1.5], grafica: true, nombres: ['n', ''], razon: '16 / 9', formatoX: v => String(6 * 2 ** Math.round(v)), pasoX: 1, formatoY: pot, pasoY: 4 }), li = (c, q, raya) => P.linea({ color: c, ancho: raya ? 1.7 : 2.3, raya }).puntos(D.map((d, i) => [i, L10(d[q])])), pu = (c, q) => P.punto({ color: c, tam: 7, aro: false }).poner(D.map((d, i) => [i, L10(d[q])]));
  li('ocre', 'r'); li('ocre', 'dr', [3, 4]); li('azul', 'm'); li('azul', 'dm', [3, 4]); pu('ocre', 'r'); pu('azul', 'm');
  const A = fig.lectura('\\text{Magnus}', { color: 'azul', formato: cientifico }), B = fig.lectura('\\text{Runge–Kutta}', { color: 'ocre', formato: cientifico }), a2 = fig.lectura('\\text{ortonormalidad}', { color: 'azul', formato: cientifico }), b2 = fig.lectura('\\text{ortonormalidad}', { color: 'ocre', formato: cientifico }); const q = P.linea({ color: 'linea', ancho: 1.2 });
  fig.opciones('n', { lista: N.map((n, i) => [i, String(n)]), valor: 3, etiqueta: 'Pasos' }); fig.al(v => { const d = D[v.n]; q.segmento([+v.n, -17], [+v.n, 1.5]); A.poner(d.m); B.poner(d.r); a2.poner(d.dm); b2.poner(d.dr); });
  fig.propiedad('Magnus conserva la ortonormalidad', () => Math.max(...D.map(d => d.dm)), 1e-13).propiedad('los dos métodos son de orden 4', () => Math.max(...['m', 'r'].map(q => Math.abs(Math.log2(D[3][q] / D[4][q]) - 4))), .35).propiedad('Runge–Kutta pierde la ortonormalidad cuando los pasos son grandes', () => D[0].dr > 1e-4 ? 0 : 1);
});

definir('ap-malla', fig => {
  const S = new Superficie('((2 + cos(u))cos(v), (2 + cos(u))sin(v), sin(u))', { u: [0, TAU], v: [0, TAU] }), E = fig.espacio({ radio: 3.05, az: -.8, el: .62, razon: '16 / 10' }), s = E.superficie({ lineas: [0, 0], contorno: 0, borde: 0 }), ar = E.linea({ ancho: 1, alfa: .55, oculta: 0 }), ex = 8 * Math.PI ** 2;
  const La = fig.lectura('\\text{área del poliedro}'), Le = fig.lectura('\\text{área del toro}'), Ld = fig.lectura('\\text{distancia máxima}', { color: 'rojo', formato: cientifico }); fig.deslizador('n', { min: 4, max: 64, paso: 1, valor: 10, d: 0, anim: { dur: 8, modo: 'vaiven' } }); fig.casilla('ar', { texto: 'aristas', valor: true });
  fig.al(v => { const n = v.n, m = 2 * n, M = S.malla(n, m), pos = [], nor = [], idx = [], W = []; let A = 0, d = 0; const at = (i, j) => { const q = 3 * (j * (n + 1) + i); return [M.pos[q], M.pos[q + 1], M.pos[q + 2]]; }, h = p => Math.abs(Math.hypot(Math.hypot(p[0], p[1]) - 2, p[2]) - 1);
    const tri = (a, b, c) => { const w = cruz(resta(b, a), resta(c, a)), l = norma(w); A += l / 2; const q = pos.length / 3; for (const p of [a, b, c]) { pos.push(...p); nor.push(-w[0] / l, -w[1] / l, -w[2] / l); } idx.push(q, q + 1, q + 2); d = Math.max(d, h(a.map((x, i) => (x + b[i] + c[i]) / 3)), h(a.map((x, i) => (x + b[i]) / 2)), h(b.map((x, i) => (x + c[i]) / 2)), h(c.map((x, i) => (x + a[i]) / 2))); };
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), e = at(i, j + 1); tri(a, b, c); tri(a, c, e); W.push(b, a, e, null, a, c, null); }
    s.malla({ pos: new Float32Array(pos), nor: new Float32Array(nor), uv: new Float32Array(2 * pos.length / 3), idx: new Uint32Array(idx) }); ar.ver(v.ar); ar.puntos(W); La.poner(A); Le.poner(ex); Ld.poner(d); });
  fig.propiedad('los vértices están en el toro', () => { const q = s.m.pos; let e = 0; for (let i = 0; i < q.length; i += 3) e = Math.max(e, Math.abs(Math.hypot(Math.hypot(q[i], q[i + 1]) - 2, q[i + 2]) - 1)); return e; }, 1e-6).propiedad('el área se acerca a la del toro con un error del orden de 1/n²', () => Math.max(0, Math.abs(La.valor / Le.valor - 1) * fig.v.n ** 2 - 6)).propiedad('la distancia es del orden de 1/n²', () => Math.max(0, Ld.valor * fig.v.n ** 2 - 14));
});

// Líneas de curvatura del elipsoide seguidas paso a paso. La solución exacta la dan las cuádricas confocales.
definir('ap-lineas', fig => {
  const A = [2.56, 1.44, .64], H = [.4, .2, .1, .05, .025], P4 = 4 * Math.log10(2), // P4: lo que baja log₁₀(h⁴) al reducir h a la mitad
    S = new Superficie('(8/5 sin(v), 6/5 cos(v) cos(u), 4/5 cos(v) sin(u))', { u: [0, TAU], v: [-Math.PI / 2, Math.PI / 2], cierraU: true });
  /** λ de los dos hiperboloides confocales que pasan por un punto del elipsoide: c² ≤ λ₁ ≤ b² ≤ λ₂ ≤ a². */
  const lam = x => { const [a, b, c] = A, s = a + b + c - punto(x, x), p = a * b + b * c + c * a - x[0] ** 2 * (b + c) - x[1] ** 2 * (a + c) - x[2] ** 2 * (a + b), r = Math.sqrt(Math.max(0, s * s / 4 - p)); return [s / 2 - r, s / 2 + r]; };
  const E = fig.espacio({ radio: 1.95, razon: '1 / 1', ancho: '53%', el: .42, az: -1.15 }), P = fig.plano({ x: [-.35, 4.35], y: [-11, 1.8], grafica: true, nombres: ['h', ''], razon: '1 / 1', ancho: '45%', formatoX: v => H[Math.round(v)] ? numero(H[Math.round(v)], 3).replace(/0+$/, '') : '', pasoX: 1, formatoY: pot, pasoY: 2 });
  const s = E.superficie({ lineas: [0, 0], borde: 0 }), hi = E.superficie({ color: 'ocre', dorso: 'ocre', alfa: .3, lineas: [0, 0] }), c = E.linea({ color: 'azul', ancho: 3, capa: 1.3, oculta: .35 }), pasos = E.punto({ color: 'azul', tam: 6, aro: false }), p = E.punto({ tex: 'p', dx: -13, dy: -11 }); s.desde(S, 72, 48);
  const una = new Superficie('(a cosh(v) cos(u), b cosh(v) sin(u), c sinh(v))', { u: [0, TAU], v: [-.94, .94], cierraU: true, params: { a: 1, b: 1, c: 1 } }), dos = new Superficie('(a cosh(v), b sinh(v) cos(u), c sinh(v) sin(u))', { u: [0, TAU], v: [0, 1.08], cierraU: true, params: { a: 1, b: 1, c: 1 } });
  const ref = P.linea({ color: 'tenue', ancho: 1.4, raya: [6, 5] }), li = P.linea({ color: 'azul', ancho: 2.3 }), pu = P.punto({ color: 'azul', tam: 7, aro: false }), ya = P.linea({ color: 'linea', ancho: 1.2 }), rr = P.rotulo('h^4', { color: 'tenue' });
  const Ll = fig.lectura('\\lambda(p)', { d: 4 }), Le = fig.lectura('\\max|\\lambda-\\lambda(p)|', { color: 'azul', formato: cientifico }); fig.opciones('c', { lista: [[0, 'Primera familia'], [1, 'Segunda familia']], valor: 0 }); fig.opciones('h', { lista: H.map((h, i) => [i, numero(h, 3).replace(/0+$/, '')]), valor: 1, etiqueta: 'Paso h' }); const nota = fig.nota(), m = movil(fig, { E, s, S, q: [2.3, .45], D: [[1.95, 2.6], [-.75, .75]], margen: 0 }); let llave, D, L, l, x;
  fig.al(z => {
    const k = +z.c, ll = [k, ...m.q].join(); if (ll !== llave) {
      llave = ll; x = S.punto(...m.q); l = lam(x)[k]; L = H.map(h => seguir(S, m.q, CAMPOS.principal(k + 1), { h, n: Math.ceil(10 / h) })); D = L.map(q => Math.max(...subir(S, q).map(y => Math.abs(lam(y)[k] - l))));
      const [a, b, e] = A.map(y => Math.sqrt(Math.abs(y - l))); if (k) dos.poner({ a: x[0] < 0 ? -a : a, b, c: e }); else una.poner({ a, b, c: e }); hi.desde(k ? dos : una, 72, 32); p.poner(x);
      const Y = D.map(y => Math.max(-11, L10(y))); li.puntos(Y.map((y, i) => [i, y])); pu.poner(Y.map((y, i) => [i, y])); const y0 = Math.max(Y[1] + 1.5, -6); ref.segmento([-.35, y0 + .35 * P4], [4.35, y0 - 4.35 * P4]); rr.poner([3.4, y0 - 3.4 * P4], 10, -13);
      nota.poner(k ? 'Hiperboloide de dos hojas, con <i>b</i>² &lt; <i>λ</i> &lt; <i>a</i>². Se dibuja la hoja que pasa por <i>p</i>. Si <i>p</i> llega al plano <i>x</i> = 0, el hiperboloide se aplasta sobre ese plano y la curva es una elipse.' : 'Hiperboloide de una hoja, con <i>c</i>² &lt; <i>λ</i> &lt; <i>b</i>².');
    }
    // entre dos pasos, la curva se dibuja sobre la superficie
    const Q = L[z.h], T = Q.cerrada ? [...Q, [Q[0][0] + TAU * Math.round((Q.at(-1)[0] - Q[0][0]) / TAU), Q[0][1]]] : Q, n = Math.max(1, Math.round(H[z.h] / .02)); c.puntos(subir(S, T.flatMap((q, i) => i ? Array.from({ length: n }, (_, j) => q.map((y, r) => T[i - 1][r] + (y - T[i - 1][r]) * (j + 1) / n)) : [q]))); pasos.poner(z.h < 3 ? subir(S, Q) : null); ya.segmento([+z.h, -11], [+z.h, 1.8]); Ll.poner(l); Le.poner(D[z.h]);
  });
  const G = q => x.map((y, i) => y / (A[i] - q));
  fig.propiedad('λ es constante en la curva, con un error de orden 4', () => D[2] < 1e-10 ? 0 : Math.max(0, D[4] - 2e-5) + Math.max(0, 3.5 - Math.log2(D[2] / D[3])), 1e-12).propiedad('el hiperboloide pasa por p y corta al elipsoide en ángulo recto', () => { const g = G(l), f = G(0); return A[0] - l < 1e-6 ? 0 : Math.abs(punto(g, x) - 1) + Math.abs(punto(g, f)) / (norma(g) * norma(f)); }, 1e-9).propiedad('el hiperboloide dibujado es el de λ', () => { if (A[0] - l < 1e-3) return 0; const q = hi.m.pos; let e = 0; for (let i = 0; i < q.length; i += 3) e = Math.max(e, Math.abs(q[i] ** 2 / (A[0] - l) + q[i + 1] ** 2 / (A[1] - l) + q[i + 2] ** 2 / (A[2] - l) - 1)); return e; }, 2e-4);
});

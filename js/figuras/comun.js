// Piezas que comparten las figuras de los capítulos 2, 3 y 4.
import { numero, colorCSS } from '../escena/vista.js';
import { suma, resta, mas, cruz, unit, punto as esc, norma, acotar, TAU } from '../motor/vec.js';

export const PI = Math.PI, grados = x => numero(x * 180 / PI, 1) + '°';
/** Pone la cámara de E como pide el caso o: r es el radio de lo que se ve. */
export const camara = (E, o) => { Object.assign(E.cam, { radio: o.r, el: o.el ?? .4, az: o.az ?? -.9, zoom: 1 }); Object.assign(E.inicial, E.cam); };
/** Imagen por S de la curva t ↦ f(t) = (u, v) del dominio. */
export function sobre(S, f, a, b, n = 160) { const us = new Float64Array(n + 1), vs = new Float64Array(n + 1); for (let i = 0; i <= n; i++) [us[i], vs[i]] = f(a + (b - a) * i / n); const r = S.c1.evaluar(n + 1, [us, vs], S.params); return Array.from(us, (_, i) => [r[0][i], r[1][i], r[2][i]]); }
export const circulo = (c, a, b, n = 72) => Array.from({ length: n + 1 }, (_, i) => mas(mas(c, Math.cos(TAU * i / n), a), Math.sin(TAU * i / n), b));
/** Base ortonormal del plano tangente con el primer vector en la dirección de x_u. */
export const marco = s => { const e = unit(norma(s.xu) > 1e-9 ? s.xu : cruz(s.xv, s.N)); return [e, cruz(s.N, e)]; };
/** Base ortonormal {b1, b2} del plano de normal N tal como se ve en la vista E: b2 es lo que más sube en la pantalla y b1 queda a su derecha. */
export function alFrente(E, N) { const { az, el } = E.cam, up = [-Math.sin(el) * Math.cos(az), -Math.sin(el) * Math.sin(az), Math.cos(el)], ojo = [Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el)], n = esc(N, ojo) < 0 ? N.map(x => -x) : N, b2 = unit(mas(up, -esc(up, n), n)); return [cruz(b2, n), b2]; }
/** Malla de triángulos planos: cada uno con su propia normal. */
export function facetas(T) { const n = T.length, pos = new Float32Array(9 * n), nor = new Float32Array(9 * n), idx = new Uint32Array(3 * n); T.forEach((t, i) => { const m = unit(cruz(resta(t[1], t[0]), resta(t[2], t[0]))); for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) { pos[9 * i + 3 * k + j] = t[k][j]; nor[9 * i + 3 * k + j] = m[j]; } idx.set([3 * i, 3 * i + 1, 3 * i + 2], 3 * i); }); return { pos, nor, uv: new Float32Array(6 * n), idx }; }
/** Punto q del dominio que se mueve en el plano U o sobre la superficie. */
export function movil(fig, { E, s, U, S, q, D, cierra = [false, false], margen = .02 }) {
  const o = { q: q.slice(), D, cierra, S }; const pon = (u, v) => { o.q = [u, v].map((x, i) => { const [a, b] = o.D[i], T = b - a; return o.cierra[i] ? a + (((x - a) % T) + T) % T : acotar(x, a + margen, b - margen); }); fig.cambiar(); };
  const teclado = (x, y) => pon(o.q[0] + x * (o.D[0][1] - o.D[0][0]) / 60, o.q[1] + y * (o.D[1][1] - o.D[1][0]) / 60);
  if (E) E.asaEn(s, () => o.S && o.S.punto(...o.q), pon, { etiqueta: 'Punto p de la superficie', teclado }); if (U) U.asa(() => o.q, e => pon(...U.mundo(e.x, e.y)), { etiqueta: 'Punto q del dominio', teclado }); o.pon = pon; return o;
}
export const dominio = (fig, op = {}) => { const U = fig.plano({ x: [0, 1], y: [0, 1], grafica: true, nombres: ['u', 'v'], razon: '1 / 1', ancho: '40%', ...op }); U.r = U.linea({ color: 'linea', ancho: 1.4, cerrar: true, relleno: 'tinta', alfaRelleno: .03 }); U.poner = ([[a, b], [c, d]], m = .06) => { U.ventana([a - m * (b - a), b + m * (b - a)], [c - m * (d - c), d + m * (d - c)]); U.r.puntos([[a, c], [b, c], [b, d], [a, d]]); }; return U; };
/** Muchas flechas pequeñas en el plano P. Se colocan con .poner([[p, v], …]). */
export function flechasPlano(P, { color = 'tenue', ancho = 1.3, cabeza = 5, alfa = .85 } = {}) {
  const o = P.libre((c, V) => { c.strokeStyle = c.fillStyle = colorCSS(color, alfa); c.lineWidth = ancho; c.lineCap = 'round'; for (const [p, v] of o.L) { const a = V.px(p), b = V.px([p[0] + v[0], p[1] + v[1]]), x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y); if (l < 1.5) { c.beginPath(); c.arc(a[0], a[1], 1.6, 0, 7); c.fill(); continue; } const u = x / l, w = y / l, h = Math.min(cabeza, .55 * l); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.moveTo(b[0] - h * u + .5 * h * w, b[1] - h * w - .5 * h * u); c.lineTo(b[0], b[1]); c.lineTo(b[0] - h * u - .5 * h * w, b[1] - h * w + .5 * h * u); c.stroke(); } }); o.L = []; o.poner = L => { o.L = L; P.sucia = true; return o; }; return o;
}
/** Flechas tangentes a una superficie, dibujadas con la línea l: L = [[p, v, N], …]. */
export function flechasSup(l, L, h = .32) { const Q = []; for (const [p, v, N] of L) { const q = suma(p, v), n = cruz(N, v); Q.push(p, q, null, mas(mas(q, -h, v), .5 * h, n), q, mas(mas(q, -h, v), -.5 * h, n), null); } return l.puntos(Q); }
/** Curva integral del campo w del plano que sale de p: φ_s(p) con s entre 0 y t, por Runge-Kutta 4. Se corta al alejarse más de lim. */
export function flujo(w, p, t, n = 120, lim = 60) {
  const L = [p.slice()], h = t / n; if (!t) return L; for (let i = 0; i < n; i++) { const [x, y] = L[L.length - 1], a = w(x, y), b = w(x + h / 2 * a[0], y + h / 2 * a[1]), c = w(x + h / 2 * b[0], y + h / 2 * b[1]), d = w(x + h * c[0], y + h * c[1]), z = [x + h / 6 * (a[0] + 2 * b[0] + 2 * c[0] + d[0]), y + h / 6 * (a[1] + 2 * b[1] + 2 * c[1] + d[1])]; if (!(Math.hypot(...z) < lim)) break; L.push(z); } return L;
}
/** Lo mismo para un campo de R³ tangente a una superficie; pega devuelve el punto a la superficie. */
export function flujo3(w, p, t, n = 120, pega = x => x) { const L = [p.slice()], h = t / n; if (!t) return L; for (let i = 0; i < n; i++) { const x = L[L.length - 1], a = w(x), b = w(mas(x, h / 2, a)), c = w(mas(x, h / 2, b)), d = w(mas(x, h, c)); L.push(pega([0, 1, 2].map(j => x[j] + h / 6 * (a[j] + 2 * b[j] + 2 * c[j] + d[j])))); } return L; }
/** Parte de un polígono convexo del plano (u, v) que queda en el rectángulo D. En una dirección que se cierra no se corta. */
export const recorta = (P, D, cierra = []) => [[0, 1, D[0][0]], [0, -1, D[0][1]], [1, 1, D[1][0]], [1, -1, D[1][1]]].filter(([k]) => !cierra[k]).reduce((P, [k, s, m]) => P.flatMap((a, i) => {
  const b = P[(i + 1) % P.length], x = s * (a[k] - m), y = s * (b[k] - m), r = x >= 0 ? [a] : []; if (x * y < 0) { const c = a.map((q, j) => q + x / (x - y) * (b[j] - q)); c[k] = m; r.push(c); } return r;
}), P);

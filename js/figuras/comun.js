// Piezas que comparten las figuras de los capítulos 2 y 3.
import { numero } from '../escena/vista.js';
import { resta, mas, cruz, unit, punto as esc, norma, acotar, TAU } from '../motor/vec.js';

export const PI = Math.PI, grados = x => numero(x * 180 / PI, 1) + '°';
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

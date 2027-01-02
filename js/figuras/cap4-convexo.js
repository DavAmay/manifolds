// Figuras de la §4-7: discos convexos y lazos que se acortan dentro de su clase de homotopía.
import { definir } from '../escena/figura.js';
import { Superficie } from '../motor/superficies.js';
import { Implicita } from '../motor/implicitas.js';
import { Nivel } from '../motor/geodesicas.js';
import { resta, mas, por, cruz, punto as esc, norma, unit, mezcla, acotar, TAU } from '../motor/vec.js';
import { PI, grados, camara } from './comun.js';
import { SUP, prepara, lugar, dentro } from './cap4-exp.js';

// ---------- ¿es convexo el disco geodésico? ----------
/** q: punto p en la carta; r, R: radio inicial y mayor; L: longitud de la geodésica tangente a cada lado; A, B: los dos puntos del disco, como fracción del radio y ángulo; T: ángulo del punto de tangencia;
 *  C: hasta este radio todos los discos son convexos: el menor de i/2 y π/(2√c), con i el radio hasta el que exp es un difeomorfismo en todos los puntos y c el máximo de K. */
const DISCOS = {
  esfera: { o: { ...SUP.esfera, az: .95, el: .2 }, q: [.3, .5], r: 1.1, R: 2.8, L: 2.2, A: [.9, -2.5], B: [.9, 1.3], T: .2, C: PI / 2 },
  cilindro: { o: { ...SUP.cilindro, D: [[-PI, PI], [-2.3, 2.3]], p: [PI / 12, .25], r: 2.45 }, q: [.1, 0], r: 1.2, R: 2.2, L: 2, A: [.9, 2.9], B: [.9, .15], T: .5, C: PI / 2 },
  toro: { o: SUP.toro, q: [.1, .2], r: .7, R: 1.5, L: 1.5, A: [.9, 1.75], B: [.9, -1.4], T: 2.2, C: PI / 4 },
  colina: { o: { ...SUP.colina, D: [[-2.2, 2.2], [-2.2, 2.2]], m: [72, 72], r: 2.5 }, q: [-.85, 0], r: .8, R: 1.6, L: 1.5, A: [.97, .34], B: [.97, -.3], T: .15, C: PI / 3.6 },
  silla: { o: SUP.silla, q: [0, 0], r: .7, R: 1, L: 1, A: [.9, 2.2], B: [.9, -.6], T: .8, C: Infinity }
}, vuelta = a => a - TAU * Math.round(a / TAU);
/** Distancia de p a cada punto de Q, con la dirección w en la que sale el camino más corto y k = (√G)_ρ/√G, la curvatura geodésica de la circunferencia que pasa por el punto. */
function radial(u, X, p, Q, R) {
  if (u === 'esfera') return Q.map(x => { const c = esc(p, x), t = mas(x, -c, p), s = norma(t); return { l: Math.atan2(s, c), w: s > 1e-12 ? por(1 / s, t) : [0, 0, 0], k: c / s }; });
  if (u === 'cilindro') return Q.map(x => { const a = vuelta(Math.atan2(x[1], x[0]) - Math.atan2(p[1], p[0])), b = x[2] - p[2], l = Math.hypot(a, b); return { l, w: [-p[1] * a / l, p[0] * a / l, b / l], k: 1 / l }; });
  return X.caminos(p, Q, R, { nt: 64, nr: Math.max(20, Math.ceil(R / .08)), n: 24 }).map(c => c[0] ? { l: c[0].l, w: c[0].w, k: c[0].dy / c[0].y } : { l: NaN, w: [0, 0, 0], k: NaN });
}
/** Las dos geodésicas más cortas de a a b. */
function cortas(u, X, a, b, R) {
  if (u === 'esfera') { const { l, w } = radial(u, X, a, [b])[0]; return [{ l, w }, { l: TAU - l, w: por(-1, w) }]; }
  if (u === 'cilindro') { const t = vuelta(Math.atan2(b[1], b[0]) - Math.atan2(a[1], a[0])), z = b[2] - a[2]; return [t, t - TAU * (t > 0 ? 1 : -1)].map(t => { const l = Math.hypot(t, z); return { l, w: [-a[1] * t / l, a[0] * t / l, z / l] }; }); }
  return X.caminos(a, [b], R, { nt: 96, nr: Math.ceil(R / .07) })[0].slice(0, 2);
}
definir('convexo', fig => {
  const n = 60, m = 96, E = fig.espacio({ radio: 1.3, razon: '1 / 1', ancho: '56%' }), U = fig.plano({ x: [0, 1], y: [0, 1], grafica: true, igual: false, nombres: ['s', '\\rho'], razon: '1 / 1', ancho: '42%' }), s = E.superficie({ fuerza: .35 }), d = E.superficie({ color: 'ocre', alfa: .3, borde: 0, contorno: 0, fuerza: 0 }), bo = E.linea({ color: 'ocre', ancho: 2.4, oculta: .3, capa: 1.15 }), ra = E.linea({ color: 'tenue', ancho: 1.6, oculta: .3, capa: 1.15 }), otra = E.linea({ color: 'tenue', ancho: 1.8, oculta: .3, capa: 1.2, raya: [6, 5] }), g3 = ['azul', 'rojo'].map(color => E.linea({ color, ancho: 3.2, oculta: .6, capa: 1.25 })), p3 = E.punto({ tex: 'p' }), q3 = [1, 2].map(i => E.punto({ color: 'azul', tam: 7, tex: 'q_' + i })), t3 = E.punto({ color: 'azul', tam: 7, tex: 'q' }); U.ny.dy = 6; U.ny.dx = 14;
  const fo = U.relleno({ color: 'ocre', alfa: .14 }), lr = U.linea({ color: 'ocre', ancho: 1.8, raya: [6, 5] }), g2 = ['azul', 'rojo'].map(color => U.linea({ color, ancho: 2.8 })), e2 = [0, 1].map(() => U.punto({ color: 'azul', tam: 6 })), rr = U.rotulo('r', { color: 'ocre' });
  fig.formula('\\rho(s)=d(p,\\gamma(s)),\\qquad \\bigl(\\tfrac12\\rho^2\\bigr)\'\'=\\rho\'^2+\\rho\\,\\frac{(\\sqrt G)_\\rho}{\\sqrt G}\\,(1-\\rho\'^2)'); const L1 = fig.lectura('d(q_1,q_2)', { color: 'azul' }), L2 = fig.lectura('\\text{máximo de }\\rho'), L3 = fig.lectura('\\frac{(\\sqrt G)_\\rho}{\\sqrt G}\\text{ en }q'), L4 = fig.lectura('\\rho\'\'(0)');
  fig.opciones('c', { lista: Object.entries(DISCOS).map(([k, z]) => [k, z.o.n]) }); fig.opciones('m', { lista: [['dos', 'Dos puntos del disco'], ['tangente', 'Geodésica tangente']] }); const dr = fig.deslizador('r', { tex: 'r', min: .2, max: 2.8, valor: 1.2, color: 'ocre', anim: { dur: 9, modo: 'vaiven' } }), nota = fig.nota(); let u, o, z, q, P, D, A, B, t, G, H, W = [], X = [], ds, s0, mayor, k0, r0;
  const polar = (a, b) => { const x = o.X.pegar(o.S.punto(a, b)), c = radial(u, o.X, P.x, [x], 1.3 * fig.v.r + .3)[0]; return [c.l, Math.atan2(esc(c.w, P.e[1]), esc(c.w, P.e[0]))]; }, tec = (Z, x, y) => { const a = Z[0] * Math.cos(Z[1]) + .05 * x, b = Z[0] * Math.sin(Z[1]) + .05 * y; return [acotar(Math.hypot(a, b), 0, .97), Math.atan2(b, a)]; }, pon = (a, b) => { q = [a, b]; fig.cambiar(); };
  E.asaEn(s, () => P?.x, pon, { etiqueta: 'Punto p de la superficie', teclado: (x, y) => pon(q[0] + .05 * x, q[1] + .05 * y) });
  const dos = [0, 1].map(i => { const pone = Z => { if (i) B = Z; else A = Z; fig.cambiar(); }; return E.asaEn(s, () => X[i], (a, b) => { const [l, w] = polar(a, b); if (Number.isFinite(l)) pone([acotar(l / fig.v.r, 0, .97), w]); }, { etiqueta: i ? 'Punto q₂ del disco' : 'Punto q₁ del disco', teclado: (x, y) => pone(tec(i ? B : A, x, y)) }); }), ta = E.asaEn(s, () => t3.p, (a, b) => { const [l, w] = polar(a, b); if (Number.isFinite(l)) t = w; fig.cambiar(); }, { etiqueta: 'Punto q de la circunferencia', teclado: x => { t += .06 * x; fig.cambiar(); } });
  const rayo = (a, l, k = 24) => o.X.geodesica(P.x, [0, 1, 2].map(j => Math.cos(a) * P.e[0][j] + Math.sin(a) * P.e[1][j]), Math.max(l, 1e-6), k), alza = x => mas(x, .006 * o.r, o.X.en(x).N);
  /** Parte una lista de puntos en los trozos con ρ ≤ r y los trozos con ρ > r. */
  const fuera = i => H[i] > r0 + 1e-5 ? 1 : 0, parte = (L, r) => { const R = [[], []]; L.forEach((x, i) => { const a = fuera(i); if (i) { const b = fuera(i - 1); if (a !== b) { const f = (r - H[i - 1]) / (H[i] - H[i - 1]), y = x.map((v, j) => L[i - 1][j] + f * (v - L[i - 1][j])); R[b].push(y, null); R[a].push(y); } } R[a].push(x); }); return R; };
  fig.al(v => {
    if (u !== v.c) { const antes = u; u = v.c; z = DISCOS[u]; o = z.o; prepara(o); q = z.q.slice(); A = z.A.slice(); B = z.B.slice(); t = z.T; s.poner({ lineas: o.p }).desde(o.S, ...o.m); camara(E, o); E.cam.centro = E.inicial.centro = [0, 0, o.z || 0]; dr.limites(.2, z.R); if (antes || v.r > z.R) { dr.poner(z.r); v = fig.v; } }
    const r = v.r, tan = v.m === 'tangente'; q = q.map((x, j) => { const [a, b] = o.D[j], e = u === 'esfera' ? .1 : r + .03; return o.cierra?.[j] ? x : acotar(x, a + e, b - e); }); P = lugar(u, o, q); D = o.X.polares(P.x, r, m, 24, P.e);
    { const w = 13, N = (m + 1) * w, M = { pos: new Float32Array(3 * N), nor: new Float32Array(3 * N), uv: new Float32Array(2 * N), idx: [] }; for (let i = 0; i <= m; i++) for (let j = 0; j < w; j++) { const x = D.x(i % m, 2 * j), e = o.X.en(x).N, k = i * w + j; for (let c = 0; c < 3; c++) { M.pos[3 * k + c] = x[c] + .004 * o.r * e[c]; M.nor[3 * k + c] = e[c]; } if (i < m && j < w - 1) M.idx.push(k, k + 1, k + w + 1, k, k + w + 1, k + w); } M.idx = Uint32Array.from(M.idx); d.malla(M); }
    bo.puntos(Array.from({ length: m + 1 }, (_, i) => alza(D.x(i % m, 24)))); p3.poner(P.x); let L, otro = null;
    if (tan) {
      const R = rayo(t, r, 72), x = R.at(-1), T = R.w, w = cruz(o.X.en(x).N, T); k0 = R.dy / R.y; ra.puntos(R.slice(0).map(alza)); G = o.X.lanzar([x, x], [w, por(-1, w)], z.L, n); const fin = [0, 1].map(i => { let j = 0; while (j < n && dentro(u, o, G.x(i, j + 1))) j++; return j; }); L = []; for (let j = fin[1]; j > 0; j--) L.push(G.x(1, j)); for (let j = 0; j <= fin[0]; j++) L.push(G.x(0, j)); ds = z.L / n; s0 = -fin[1] * ds; t3.poner(x);
    } else {
      ra.puntos([]); X = [A, B].map(([f, a]) => rayo(a, f * r).at(-1)); const C = norma(resta(X[0], X[1])) < 1e-6 ? [] : cortas(u, o.X, X[0], X[1], 2.3 * r + .5); if (C[0]) { L = o.X.geodesica(X[0], C[0].w, C[0].l, n).slice(0); ds = C[0].l / n; if (C[1]) otro = o.X.geodesica(X[0], C[1].w, C[1].l, 90).slice(0); } else { L = [X[0]]; ds = 0; } s0 = 0; G = C;
    }
    W = radial(u, o.X, P.x, L, r + (tan ? z.L : n * ds / 2) + .1); H = W.map(c => c.l); r0 = r; mayor = Math.max(...H.filter(Number.isFinite)); otra.puntos(otro ? otro.map(alza) : []); const S = H.map((_, i) => s0 + i * ds), [a3, b3] = parte(L.map(alza), r), [a2, b2] = parte(H.map((h, i) => [S[i], h]), r), [i, j] = tan ? [1, 0] : [0, 1]; g3[i].puntos(a3); g3[j].puntos(b3); g2[i].puntos(a2); g2[j].puntos(b2); W.L = L;
    const a = S[0], b = Math.max(S.at(-1), a + .1), l = b - a, hi = 1.16 * Math.max(r, mayor); U.ventana([a - .06 * l, b + .08 * l], [-.1 * hi, hi]); fo.puntos([[a - .06 * l, 0], [b + .08 * l, 0], [b + .08 * l, r], [a - .06 * l, r]]); lr.segmento([a - .06 * l, r], [b + .08 * l, r]); rr.poner([b + .05 * l, r]); rr.dy = r > .93 * hi ? 12 : -11; rr.dx = 0;
    q3.forEach((e, i) => { e.ver(!tan); if (!tan) e.poner(X[i]); }); t3.ver(tan); dos.forEach(e => e.ver(!tan)); ta.ver(tan); e2[0].poner(tan ? [0, r] : [a, H[0]]); e2[1].ver(!tan); e2[1].poner([S.at(-1), H.at(-1)]); L1.ver(!tan); L2.ver(!tan); L3.ver(tan); L4.ver(tan); L1.poner(n * ds); L2.poner(mayor);
    if (tan) { const h = Math.min(.008, r / 25), e = [0, 1].map(i => i ? por(-1, G.w(0, 0)) : G.w(0, 0)), y = o.X.lanzar([G.x(0, 0), G.x(0, 0)], e, h, 4), c = radial(u, o.X, P.x, [y.x(0, 4), y.x(1, 4), y.x(0, 0)], r + .2); W.dd = (c[0].l + c[1].l - 2 * c[2].l) / (h * h); L3.poner(k0); L4.poner(W.dd); }
    const sale = mayor > r + 1e-4; nota.poner(tan ? (k0 > 1e-3 ? 'Cerca de <i>q</i>, la geodésica queda fuera del disco: <i>ρ</i> tiene un mínimo en <i>s</i> = 0.' : k0 < -1e-3 ? 'La geodésica entra en el disco por los dos lados de <i>q</i>: <i>ρ</i> tiene un máximo en <i>s</i> = 0.' : 'Aquí la circunferencia tiene curvatura geodésica cero en <i>q</i>.') : sale ? 'El camino más corto sale del disco, así que este disco no es convexo. En gris, la segunda geodésica más corta entre los dos puntos.' : u === 'silla' ? '¿Encuentras dos puntos cuyo camino más corto salga del disco?' : 'Con estos dos puntos, el camino más corto se queda en el disco. Mueve los puntos o aumenta <i>r</i>.');
  });
  const liso = k => k > 1 && k < H.length - 2 && [-2, -1, 1, 2].every(i => norma(resta(W[k + i].w, W[k].w)) < .35) && H[k] > .1;
  fig.propiedad('el camino es una geodésica, y une los dos puntos', () => { const L = W.L; if (L.length < 9) return 0; let e = fig.v.m === 'dos' ? norma(resta(L.at(-1), X[1])) : 0; for (let k = 2; k < L.length - 2; k += 7) { const a = [0, 1, 2].map(j => (16 * (L[k + 1][j] + L[k - 1][j]) - L[k + 2][j] - L[k - 2][j] - 30 * L[k][j]) / (12 * ds * ds)), N = o.X.en(L[k]).N; e = Math.max(e, norma(mas(a, -esc(a, N), N)) * ds); } return e; }, 1e-4)
    .propiedad('no hay un camino más corto', () => { if (fig.v.m !== 'dos' || W.L.length < 9) return 0; const l = n * ds; if (u === 'esfera' && l > 2.9) return 0; const c = o.X.caminos(X[1], [X[0]], 2.3 * fig.v.r + .5)[0][0]; return c ? c.l - l : 1; }, 1e-5)
    .propiedad('ρ no cambia más que s', () => Math.max(0, ...H.slice(1).map((h, i) => Math.abs(h - H[i]) - ds)), 1e-5)
    .propiedad('(ρ²/2)″ = ρ′² + ρ k (1 − ρ′²)', () => { let e = 0; for (let k = 2; k < H.length - 2; k += 3) { if (!liso(k)) continue; const f = i => H[k + i] ** 2 / 2, a = (16 * (f(1) + f(-1)) - f(2) - f(-2) - 30 * f(0)) / (12 * ds * ds), b = (8 * (H[k + 1] - H[k - 1]) - H[k + 2] + H[k - 2]) / (12 * ds), c = b * b + H[k] * W[k].k * (1 - b * b); e = Math.max(e, Math.abs(a - c) / Math.max(1, Math.abs(c)) * Math.min(1, (ds / .02) ** 2)); } return e; }, 2e-3)
    .propiedad('ρ″(0) es la curvatura geodésica de la circunferencia', () => fig.v.m === 'tangente' ? (W.dd - k0) / Math.max(1, Math.abs(k0)) : 0, 2e-3)
    .propiedad('los discos pequeños son convexos', () => fig.v.m === 'dos' && fig.v.r <= z.C ? Math.max(0, mayor - fig.v.r) : 0, 1e-6);
});

// ---------- un lazo que se acorta ----------
const C0 = Math.SQRT1_2, enToro = (u, v) => [(1.2 + .5 * Math.cos(v)) * Math.cos(u), (1.2 + .5 * Math.cos(v)) * Math.sin(u), .5 * Math.sin(v)], toro = { n: 'Toro', F: SUP.toro.F, f: SUP.toro.f, D: SUP.toro.D, cierra: [true, true], p: SUP.toro.p, m: SUP.toro.m, r: 1.8 }, doble = { n: 'Género dos', F: '(x^2 - x^4 - y^2)^2 + 31/50 z^2 - 7/250', r: 1.2, doble: true };
/** Lazos: x(t, e) con t de 0 a 1 y e de −1 a 1, que mueve el lazo inicial; N: número de lados. */
const LAZOS = {
  tubo: { s: toro, n: 'Toro, por el agujero', N: 8, az: -.75, el: .75, x: (t, e) => enToro(-.9 + .7 * e + .45 * Math.sin(TAU * t) + .25 * Math.cos(2 * TAU * t), TAU * t) },
  ecuador: { s: toro, n: 'Toro, a lo largo', N: 10, az: -.6, el: .95, x: (t, e) => enToro(TAU * t, .5 * e + .3 * Math.sin(TAU * t) + .2) },
  uno: { s: toro, n: 'Toro, clase (1, 1)', N: 10, az: -.6, el: .95, x: (t, e) => enToro(TAU * t + .3 * Math.sin(TAU * t), TAU * (t + .25 * e) + .5) },
  asa: { s: doble, n: 'Género dos, un asa', N: 8, az: -1.3, el: .8, x: (t, e) => { const a = TAU * t, r = .36 + .03 * e + .04 * Math.cos(2 * a); return [C0 + r * Math.cos(a), r * Math.sin(a), .1]; } },
  cintura: { s: doble, n: 'Género dos, la cintura', N: 8, az: -1.3, el: .55, x: (t, e) => { const a = TAU * t; return [.3 * e + .1 * Math.sin(a), .42 * Math.cos(a), .2 * Math.sin(a)]; } },
  esfera: { s: { n: 'Esfera', F: SUP.esfera.F, f: SUP.esfera.f, D: SUP.esfera.D, cierra: [true, false], p: SUP.esfera.p, m: SUP.esfera.m, r: 1.2 }, n: 'Esfera', N: 10, az: -.6, el: .5, x: (t, e) => { const a = TAU * t, b = .4 + .25 * e + .2 * Math.cos(3 * a); return [Math.cos(b) * Math.cos(a), Math.cos(b) * Math.sin(a), Math.sin(b)]; } },
  cuerno: { s: { n: 'Cuerno', F: 'x^2 + y^2 - exp(-2 z)', f: '(exp(-v) cos(u), exp(-v) sin(u), v)', D: [[-PI, PI], [-.35, 3.1]], cierra: [true, false], p: [PI / 12, .25], m: [96, 48], r: 2.2, z: 1.15 }, n: 'Cuerno', N: 6, az: -.6, el: .3, x: (t, e) => { const a = TAU * t, h = .35 + .2 * e + .15 * Math.cos(a); return [Math.exp(-h) * Math.cos(a), Math.exp(-h) * Math.sin(a), h]; } }
}, PASOS = 80;
/** Un paso: los vértices nuevos son los puntos medios de los lados. Devuelve los lados, que son geodésicas cortas. */
const lados = (X, V) => X.unir(V, V.map((_, i) => V[(i + 1) % V.length]), null, null, 8, 10), medios = G => Array.from({ length: G.m }, (_, i) => G.x(i, 4));
definir('acorta', fig => {
  const E = fig.espacio({ radio: 1.3, razon: '1 / 1', ancho: '56%' }), U = fig.plano({ x: [0, PASOS], y: [0, 1], grafica: true, igual: false, nombres: ['k', 'L'], razon: '1 / 1', ancho: '42%' }), s = E.superficie({ fuerza: .3 }), l0 = E.linea({ color: 'tenue', ancho: 1.8, oculta: .35, capa: 1.15, raya: [6, 5] }), la = E.linea({ color: 'ocre', ancho: 1.8, oculta: .35, capa: 1.18 }), l1 = E.linea({ color: 'azul', ancho: 3.2, oculta: .5, capa: 1.25 }), ve = Array.from({ length: 10 }, () => E.punto({ color: 'azul', tam: 6 })), g = U.linea({ color: 'azul', ancho: 2.6 }), q = U.punto({ color: 'azul' }); U.ny.dy = 6; U.ny.dx = 14;
  fig.formula('x_i\\;\\longmapsto\\;\\exp_{x_i}\\!\\bigl(\\tfrac12\\exp_{x_i}^{-1}(x_{i+1})\\bigr)'); const L1 = fig.lectura('L', { color: 'azul' }), L2 = fig.lectura('\\text{ángulo externo mayor}', { formato: grados });
  fig.opciones('c', { lista: Object.entries(LAZOS).map(([k, o]) => [k, o.n]) }); fig.deslizador('k', { tex: 'k', min: 0, max: PASOS, paso: 1, valor: 2, d: 0, color: 'azul', anim: { dur: 7, modo: 'una' } }); fig.deslizador('e', { texto: 'mover el lazo inicial', min: -1, max: 1, valor: 0 }); const nota = fig.nota(), hechas = {}; let u, o, S, X, H, e0, K, J;
  const linea = G => { const R = []; for (let i = 0; i < G.m; i++) for (let j = i ? 1 : 0; j <= G.n; j++) { const x = G.x(i, j); R.push(mas(x, .006 * S.r, X.en(x).N)); } return R; };
  /** Ángulos externos en los vértices, entre la velocidad con la que llega un lado y aquella con la que sale el siguiente. */
  const angulos = G => Array.from({ length: G.m }, (_, i) => { const a = G.w((i + G.m - 1) % G.m, G.n), b = G.w(i, 0); return Math.atan2(norma(cruz(a, b)), esc(a, b)); }), larga = G => G.h.reduce((s, h) => s + h * G.n, 0);
  fig.al(v => {
    if (u !== v.c) {
      u = v.c; o = LAZOS[u]; S = o.s; e0 = null; X = S.X ||= new Nivel(S.F);
      if (S.doble) { const M = hechas.doble ||= new Implicita(S.F, { caja: [[-1.12, 1.12], [-.7, .7], [-.25, .25]] }).malla(0, 40); s.poner({ lineas: [0, 0] }).malla(M); } else { S.S ||= new Superficie(S.f, { u: S.D[0], v: S.D[1], cierraU: !!S.cierra[0], cierraV: !!S.cierra[1] }); s.poner({ lineas: S.p }).desde(S.S, ...S.m); }
      camara(E, { r: S.r, el: o.el, az: o.az }); E.cam.centro = E.inicial.centro = [0, 0, S.z || 0];
    }
    if (e0 !== v.e) { e0 = v.e; H = []; let V = Array.from({ length: o.N }, (_, i) => X.pegar(o.x(i / o.N, v.e), 12)); for (let k = 0; k <= PASOS; k++) { const G = lados(X, V).G; H[k] = { G, L: larga(G) }; V = medios(G); if (H[k].L < .04) break; } const A = H.map((h, k) => [k, h.L]), b = H.length <= PASOS ? [...A, [PASOS, 0]] : A; U.ventana([-.03 * PASOS, 1.05 * PASOS], [-.1 * H[0].L, 1.12 * H[0].L]); g.puntos(b); l0.puntos(linea(H[0].G)); }
    J = Math.min(v.k, H.length - 1); K = H[J]; l1.puntos(linea(K.G)); la.puntos(J && J < 12 ? linea(H[J - 1].G) : []); const fin = H.length <= PASOS && v.k >= H.length - 1; ve.forEach((p, i) => { p.ver(i < o.N && !fin); if (i < o.N) p.poner(K.G.x(i, 0)); }); q.poner([v.k, fin ? 0 : K.L]); L1.poner(fin ? 0 : K.L); L2.poner(fin ? NaN : Math.max(...angulos(K.G)));
    nota.poner({ tubo: 'El lazo no puede soltarse del tubo. ¿En qué curva se detiene, y de qué depende?', ecuador: 'Empieza cerca del ecuador exterior, que es una geodésica cerrada. ¿Por qué no se queda ahí?', uno: 'Da una vuelta a lo largo y otra alrededor del tubo. ¿Puede convertirse en uno de los dos lazos anteriores?', asa: 'Rodea un agujero. Mueve el lazo inicial: ¿acaba siempre en la misma curva?', cintura: 'Separa la superficie en dos partes. ¿Puede encogerse hasta un punto?', esfera: 'En la esfera todos los lazos se pueden contraer a un punto.', cuerno: 'La longitud tiende a cero, pero el lazo no se contrae a un punto de la superficie: se aleja sin fin.' }[u]);
  });
  const CLASE = { tubo: [0, 1], ecuador: [1, 0], uno: [1, 1] }, vueltas = G => { let a = 0, b = 0; for (let i = 0; i < G.m; i++) for (let j = 0; j < G.n; j++) { const f = x => { const r = Math.hypot(x[0], x[1]); return [Math.atan2(x[1], x[0]), Math.atan2(x[2], r - 1.2)]; }, p = f(G.x(i, j)), q = f(G.x(i, j + 1)); a += vuelta(q[0] - p[0]); b += vuelta(q[1] - p[1]); } return [a / TAU, b / TAU]; };
  fig.propiedad('la longitud no aumenta', () => Math.max(0, ...H.slice(1).map((h, i) => h.L - H[i].L)), 1e-7)
    .propiedad('los lados son geodésicas que unen vértices consecutivos', () => { const m = K.G.m, V = Array.from({ length: m }, (_, i) => i), G = X.lanzar(V.map(i => K.G.x(i, 0)), V.map(i => K.G.w(i, 0)), V.map(i => 8 * K.G.h[i]), 40); let e = 0; for (let i = 0; i < m; i++) { e = Math.max(e, norma(resta(G.x(i, 40), K.G.x((i + 1) % m, 0)))); const h = G.h[i], a = por(1 / (12 * h * h), [0, 1, 2].map(j => 16 * (G.x(i, 19)[j] + G.x(i, 21)[j]) - G.x(i, 18)[j] - G.x(i, 22)[j] - 30 * G.x(i, 20)[j])), N = X.en(G.x(i, 20)).N; e = Math.max(e, norma(mas(a, -esc(a, N), N)) * h); } return e; }, 1e-3)
    .propiedad('cada vértice es el punto medio de un lado del paso anterior', () => { if (!J) return 0; const M = medios(H[J - 1].G); return Math.max(...M.map((x, i) => norma(resta(x, K.G.x(i, 0))))); }, 1e-9)
    .propiedad('en el toro no cambia la clase del lazo', () => { if (S !== toro) return 0; const a = CLASE[u], b = vueltas(K.G); return Math.hypot(a[0] - b[0], a[1] - b[1]); }, 1e-9)
    .propiedad('en el toro la longitud no baja de la cota de su clase', () => S === toro ? Math.max(0, Math.hypot(1.4 * PI * CLASE[u][0], PI * CLASE[u][1]) - H.at(-1).L) : 0, 1e-6)
    .propiedad('al final no quedan esquinas', () => { if (u === 'esfera' || u === 'cuerno' || u === 'ecuador') return 0; const G = H.at(-1).G; return Math.max(...angulos(G)); }, .05);
});

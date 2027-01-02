// Pruebas del motor: node pruebas/motor.mjs
import { analizar, aTeX, componentes } from '../js/motor/expresion.js';
import { Cinta, algebra } from '../js/motor/cinta.js';
import { Curva, osculatriz } from '../js/motor/curvas.js';
import { Superficie, elipseMetrica, indices } from '../js/motor/superficies.js';
import { Implicita } from '../js/motor/implicitas.js';
import { integrarFrenet, defectoOrtonormal, expSE3 } from '../js/motor/lie.js';
import { integrar, ceros, raiz, rk4, azar } from '../js/motor/numerico.js';
import { norma, resta, punto, dist, cruz, unit, mas, por, TAU } from '../js/motor/vec.js';
import { forma, tipo, anguloAsintotico, seguir, subir, CAMPOS, coordenadas, tangente, curvaturas } from '../js/motor/curvatura.js';
import { Reglada, Revolucion } from '../js/motor/regladas.js';
import { mul, gira, unit4, esc4, deBases, aBola, deBola, levantar, enBola, contraer } from '../js/motor/cuaterniones.js';
import { Cerrada, esferaF, toroF, bulto, silla } from '../js/motor/grado.js';
import { Nivel, Metrica, triangulo, christoffel, transportar, moverTerna, enCurva } from '../js/motor/geodesicas.js';
import { reducir, celda, teselado } from '../js/motor/modular.js';
import { cx, aEsfera, deEsfera, actua, prod, determinante, traza, dosFijos, unFijo, factor, mayorFactor } from '../js/motor/moebius.js';
import { arco, areaPlana, esSimple, mallar, integrarRegion, areaTriangulo, areaImagen } from '../js/motor/regiones.js';
import { POLIEDROS, aristas, euler, defecto, estrella } from '../js/motor/poliedros.js';
import * as TRI from '../js/motor/triangulares.js';
import * as CTE from '../js/motor/constante.js';
import { CERRADAS, cuenta } from '../js/figuras/cerradas.js';
let mal = 0, bien = 0;
const cerca = (n, a, b, e = 1e-9) => { if (Math.abs(a - b) <= e * (1 + Math.abs(b))) bien++; else { mal++; console.log('✗', n, 'obtenido', a, 'esperado', b); } };
const igual = (n, a, b) => { if (a === b) bien++; else { mal++; console.log('✗', n, '\n   obtenido ', a, '\n   esperado ', b); } };
const ev = (s, vars, val, k = 0, par = {}) => { const c = new Cinta([analizar(s, [...vars, ...Object.keys(par)])], vars, k, Object.keys(par)); const [r] = c.evaluar(1, val, par); return c.alg.exps.map((e, i) => r[i * c.paso] * c.alg.pesos[i]); };

// --- valores y precedencia
cerca('prec', ev('-x^2', ['x'], [3])[0], -9); cerca('prec2', ev('2^3^2', ['x'], [0])[0], 512); cerca('impl', ev('2x(x+1)', ['x'], [3])[0], 24);
cerca('sin^2', ev('sin^2(x)+cos^2(x)', ['x'], [1.3])[0], 1); cerca('sin x', ev('sin x cos x', ['x'], [0.7])[0], Math.sin(.7) * Math.cos(.7));
cerca('|x|', ev('|x-2| 3', ['x'], [0.5])[0], 4.5); cerca('uv', ev('uv+1', ['u', 'v'], [2, 5])[0], 11); cerca('par', ev('a cos(t)', ['t'], [0], 0, { a: 4 })[0], 4);
cerca('si', ev('si(t>0, exp(-1/t^2), 0)', ['t'], [0], 3)[1], 0); cerca('div', ev('1/2x', ['x'], [4])[0], 2);
// --- derivadas contra fórmulas cerradas
const D = (n, s, x, ds) => { const r = ev(s, ['x'], [x], 4); ds.forEach((d, i) => cerca(n + "^(" + (i + 1) + ")", r[i + 1], d, 1e-8)); };
const x = 0.63, S = Math.sin(x), C = Math.cos(x), Th = Math.tanh(x), T = Math.tan(x);
D('sen', 'sin(x)', x, [C, -S, -C, S]); D('exp', 'exp(2x)', x, [2, 4, 8, 16].map(q => q * Math.exp(2 * x)));
D('log', 'log(x)', x, [1 / x, -1 / x ** 2, 2 / x ** 3, -6 / x ** 4]); D('raiz', 'sqrt(x)', x, [.5 * x ** -.5, -.25 * x ** -1.5, .375 * x ** -2.5, -.9375 * x ** -3.5]);
D('atan', 'atan(x)', x, [1 / (1 + x * x), -2 * x / (1 + x * x) ** 2, (6 * x * x - 2) / (1 + x * x) ** 3, 24 * x * (1 - x * x) / (1 + x * x) ** 4]);
D('asin', 'asin(x)', x, [(1 - x * x) ** -.5, x * (1 - x * x) ** -1.5, (1 + 2 * x * x) * (1 - x * x) ** -2.5, (9 * x + 6 * x ** 3) * (1 - x * x) ** -3.5]);
D('tanh', 'tanh(x)', x, (() => { const u = 1 - Th * Th; return [u, -2 * Th * u, -2 * u * (1 - 3 * Th * Th), 8 * Th * u * (2 - 3 * Th * Th)]; })());
D('tan', 'tan(x)', x, (() => { const u = 1 + T * T; return [u, 2 * T * u, 2 * u * (1 + 3 * T * T), 8 * T * u * (2 + 3 * T * T)]; })());
D('x^x', 'x^x', x, (() => { const f = x ** x, L = 1 + Math.log(x); return [f * L, f * (L * L + 1 / x)]; })());
D('cbrt', 'cbrt(x)', -x, [Math.cbrt(x) / (3 * x), -(-2 / 9) * -1 * Math.cbrt(x) / x ** 2 * -1 * -1].map((v, i) => i === 0 ? v : 2 / 9 * Math.cbrt(x) / x ** 2));
{ // dos y tres variables
  const r = ev('sin(u v) + u^3 v', ['u', 'v'], [.4, 1.1], 3), A = algebra(2, 3), u = .4, v = 1.1, s = Math.sin(u * v), c = Math.cos(u * v);
  cerca('fuv', r[A.de(1, 1)], c - u * v * s + 3 * u * u); cerca('fuuv', r[A.de(2, 1)], -2 * v * s - u * v * v * c + 6 * u); cerca('fvvv', r[A.de(0, 3)], -(u ** 3) * c);
  const g = ev('x^2 y + z^3', ['x', 'y', 'z'], [2, 3, 4], 2), B = algebra(3, 2); cerca('fxy', g[B.de(1, 1, 0)], 4); cerca('fzz', g[B.de(0, 0, 2)], 24);
}
// --- TeX
const tx = s => aTeX(analizar(s, ['a', 'b', 't', 'u', 'v', 'x', 'y', 'z']));
igual('tex1', tx('(a cos(t), a sin(t), b t)'), '\\left(a\\,\\cos t,\\; a\\,\\sin t,\\; bt\\right)');
igual('tex2', tx('sin(t)^2/(1+t)'), '\\frac{\\sin^{2} t}{1 + t}'); igual('tex3', tx('a-(b+t)'), 'a - \\left(b + t\\right)'); igual('tex4', tx('2*pi*t'), '2\\pi t');
igual('tex5', tx('cosh(v) cos(u)'), '\\cosh v\\,\\cos u'); igual('tex6', tx('x^2+y^2-z^2=1'), 'x^{2} + y^{2} - z^{2} = 1'); igual('tex7', tx('a + -(b+t)'), 'a + \\left(-\\left(b + t\\right)\\right)');
for (const m of ['cos(', '2+*3', '(1,2', 'x$', 'si(t>0,1)']) { let e = null; try { analizar(m); } catch (z) { e = z; } igual('error ' + m, e?.name, 'ErrorExpresion'); }
// --- curvas: hélice, con el signo de do Carmo
{
  const a = 1.3, b = .4, h = new Curva('(a cos(t), a sin(t), b t)', { dominio: [0, 6 * Math.PI], params: { a, b } }), f = h.frenet(1.1), c2 = a * a + b * b;
  cerca('k hélice', f.k, a / c2); cerca('tau hélice (do Carmo)', f.tau, -b / c2); cerca('n', punto(f.N, [Math.cos(1.1), Math.sin(1.1), 0]), -1);
  cerca('longitud', h.longitud(), 6 * Math.PI * Math.sqrt(c2)); cerca('t(s)', h.tDeArco(3.3), 3.3 / Math.sqrt(c2)); cerca('s(t)', h.arco(2.2), 2.2 * Math.sqrt(c2));
  const cub = new Curva('(t, t^2, t^3)', { dominio: [0, 1] }), q = cub.frenet(0); cerca('k cúbica', q.k, 2); cerca('tau cúbica', q.tau, -3); // Lee daría +3
  const cic = new Curva('(t-sin(t), 1-cos(t))', { dominio: [0, 2 * Math.PI] }); cerca('cicloide', cic.longitud(), 8, 1e-8);
  const el = new Curva('(2cos(t), sin(t))', { dominio: [0, 2 * Math.PI], cerrada: true }); cerca('área elipse', el.area(), 2 * Math.PI); cerca('rotación', el.indiceRotacion(), 1, 1e-6);
  cerca('k elipse', el.curvaturaPlana(0).k, 2); igual('vértices elipse', ceros(t => el.curvaturaPlana(t).dk, .1, .1 + 2 * Math.PI).length, 4);
  const cat = new Curva('(t, cosh(t))', { dominio: [-1, 1] }), e = cat.evoluta(.7); cerca('evoluta catenaria x', e[0], .7 - Math.sinh(.7) * Math.cosh(.7)); cerca('evoluta y', e[1], 2 * Math.cosh(.7));
  const o = osculatriz(new Curva('(2cos(t),2sin(t),0)', { dominio: [0, 6] }).frenet(1)); cerca('osculatriz', norma(o.centro), 0, 1e-12);
  const h2 = 1e-5, km = el.curvaturaPlana(.9 - h2), kM = el.curvaturaPlana(.9 + h2), k0 = el.curvaturaPlana(.9); cerca('dk/ds', k0.dk, (kM.k - km.k) / (2 * h2) / k0.v, 1e-6);
}
// --- superficies
{
  const c = new Superficie('(cosh(v) cos(u), cosh(v) sin(u), v)', { u: [0, 2 * Math.PI], v: [-1, 1] }), p = c.en(.7, .4);
  cerca('E cat', p.E, Math.cosh(.4) ** 2); cerca('F', p.F, 0); cerca('G', p.G, Math.cosh(.4) ** 2); cerca('K cat', p.K, -1 / Math.cosh(.4) ** 4); cerca('H cat', p.H, 0);
  const t = new Superficie('((r cos(u)+a) cos(v), (r cos(u)+a) sin(v), r sin(u))', { u: [0, 2 * Math.PI], v: [0, 2 * Math.PI], params: { a: 2, r: .7 } }); cerca('área toro', t.area(), 4 * Math.PI ** 2 * 1.4);
  const e = new Superficie('(sin(u) cos(v), sin(u) sin(v), cos(u))', { u: [0, Math.PI], v: [0, 2 * Math.PI] }); cerca('área esfera', e.area(), 4 * Math.PI);
  const m = e.malla(8, 8); cerca('normal en el polo', m.nor[2], 1, 1e-3);
  const q = elipseMetrica(4, 0, 1); cerca('elipse métrica', q.a, .5); cerca('b', q.b, 1); cerca('th', q.th, 0);
}
{ const I = new Implicita('x^2+y^2+z^2=1', { caja: [[-1.4, 1.4], [-1.4, 1.4], [-1.4, 1.4]] }), M = I.malla(0, 20); let m = 0, A = 0; for (let i = 0; i < M.n; i++) m = Math.max(m, Math.abs(Math.hypot(M.pos[3 * i], M.pos[3 * i + 1], M.pos[3 * i + 2]) - 1));
  cerca('esfera implícita', m, 0, 1e-6); const P = i => [M.pos[3 * i], M.pos[3 * i + 1], M.pos[3 * i + 2]]; let or = 0;
  for (let q = 0; q < M.idx.length; q += 3) { const [a, b, c] = [P(M.idx[q]), P(M.idx[q + 1]), P(M.idx[q + 2])], u = resta(b, a), v = resta(c, a), w = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; A += norma(w) / 2; if (punto(w, a) < -1e-9) or++; }
  cerca('área poliedro', A, 4 * Math.PI, .02); igual('orientación', or, 0);
  // característica de Euler V - E + F = 2: la malla es una esfera cerrada
  const ar = new Set(); for (let q = 0; q < M.idx.length; q += 3) for (const [i, j] of [[0, 1], [1, 2], [2, 0]]) { const a = M.idx[q + i], b = M.idx[q + j]; ar.add(Math.min(a, b) + ',' + Math.max(a, b)); } const usados = new Set(M.idx); igual('Euler', usados.size - ar.size + M.idx.length / 3, 2); }
// --- la aplicación de Gauss
{
  const PI = Math.PI, S = new Superficie('(u + v^2/5, v - u v/4, u^2/2 - u v + v^3/6)', { u: [-1, 1], v: [-1, 1] }), s = S.en(.3, -.4), h = 1e-5;
  for (const sg of [1, -1]) {
    const W = forma(s, sg), Nu = [0, 1, 2].map(i => sg * (S.en(.3 + h, -.4).N[i] - S.en(.3 - h, -.4).N[i]) / (2 * h)), Nv = [0, 1, 2].map(i => sg * (S.en(.3, -.4 + h).N[i] - S.en(.3, -.4 - h).N[i]) / (2 * h));
    cerca('dN(x_u) = N_u', dist(W.dN(s.xu), Nu), 0, 1e-8); cerca('dN(x_v) = N_v', dist(W.dN(s.xv), Nv), 0, 1e-8);
    cerca('Weingarten u', dist(tangente(s, -W.A[0][0], -W.A[1][0]), Nu), 0, 1e-8); cerca('Weingarten v', dist(tangente(s, -W.A[0][1], -W.A[1][1]), Nv), 0, 1e-8);
    cerca('K', W.K, s.K); cerca('H', W.H, sg * s.H); cerca('e1 ⟂ e2', punto(W.e1, W.e2), 0); cerca('base positiva', punto(cruz(W.e1, W.e2), W.N), 1); cerca('II(e1,e2)', W.II(W.e1, W.e2), 0); if (W.k1 < W.k2) { mal++; console.log('✗ k1 < k2'); }
    const w = tangente(s, .7, -1.1), [a, b] = coordenadas(s, w); cerca('coordenadas a', a, .7); cerca('coordenadas b', b, -1.1); cerca('II en coordenadas', W.II(w), W.e * a * a + 2 * W.f * a * b + W.g * b * b); const c = W.conjugada(w); cerca('conjugada', W.II(w, c), 0);
  }
  const si = new Superficie('(u, v, v^2 - u^2)', { u: [-1, 1], v: [-1, 1] }), q = forma(si.en(0, 0)); cerca('silla k1', q.k1, 2); cerca('silla k2', q.k2, -2); cerca('asintóticas a 45°', anguloAsintotico(q), PI / 4); igual('hiperbólico', tipo(q), 'hiperbolico');
  igual('plano', tipo(forma(new Superficie('(u, v, u^3 - 3u v^2)').en(0, 0))), 'plano'); igual('parabólico', tipo(forma(new Superficie('(cos(u), sin(u), v)').en(.4, .2))), 'parabolico'); igual('elíptico', tipo(forma(new Superficie('(u, v, u^2 + 2v^2)').en(.1, .2))), 'eliptico');
  // las curvas asintóticas del hiperboloide de una hoja son sus rectas
  const Hi = new Superficie('(cosh(v) cos(u), cosh(v) sin(u), sinh(v))', { u: [0, 2 * PI], v: [-1.5, 1.5], cierraU: true }), L = subir(Hi, seguir(Hi, [.7, .2], CAMPOS.asintotica(1), { h: .02, n: 600 })), d = unit(resta(L.at(-1), L[0])); let m = 0; for (const x of L) { const y = resta(x, L[0]); m = Math.max(m, norma(resta(y, mas([0, 0, 0], punto(y, d), d)))); } cerca('asintóticas rectas', m, 0, 1e-7);
  // línea de curvatura del toro: un paralelo o un meridiano, cerrado
  const To = new Superficie('((2 + cos(u)/2) cos(v), (2 + cos(u)/2) sin(v), sin(u)/2)', { u: [0, 2 * PI], v: [0, 2 * PI], cierraU: true, cierraV: true }), me = seguir(To, [1, 2], CAMPOS.principal(1), { h: .05, n: 900 }); igual('meridiano cerrado', me.cerrada, true); cerca('v constante', Math.max(...me.map(z => Math.abs(z[1] - 2))), 0, 1e-9);
  // parametrización del elipsoide y del paraboloide por líneas de curvatura
  for (const f of ['(sqrt(A/(A-C)) cos(u) sqrt(A-C-(B-C) sin(v)^2), sqrt(B) sin(u) cos(v), sqrt(C/(A-C)) sin(v) sqrt(B-C+(A-B) sin(u)^2))', '(sqrt(A) v cos(u), sqrt(B) sin(u) sqrt(v^2+A-B), (v^2+(A-B) sin(u)^2)/2)']) { const E = new Superficie(f, { params: { A: 4, B: 2.2, C: 1 } }); for (const [u, v] of [[.4, .5], [2, .9], [1.2, .3]]) { const z = E.en(u, v); cerca('F = 0', z.F, 0, 1e-12); cerca('f = 0', z.f, 0, 1e-12); const x = z.x; cerca('está en la superficie', f.includes('C') ? x[0] ** 2 / 4 + x[1] ** 2 / 2.2 + x[2] ** 2 : x[0] ** 2 / 4 + x[1] ** 2 / 2.2 - 2 * x[2], f.includes('C') ? 1 : 0, 1e-12); } }
  const M = To.malla(12, 12), Q = curvaturas(To, M); let e = 0; for (let i = 0; i < M.n; i++) { const u = M.uv[2 * i], r = .5, a = 2; e = Math.max(e, Math.abs(Q.K[i] - Math.cos(u) / (r * (a + r * Math.cos(u)))), Math.abs(Math.abs(Q.H[i]) - Math.abs((1 / r + Math.cos(u) / (a + r * Math.cos(u))) / 2))); } cerca('K y H en la malla', e, 0, 1e-6);
}
// --- superficies regladas y de revolución
{
  const R = new Reglada('(cos(t), sin(t), 0)', '(-sin(t), cos(t), 1)', { t: [0, 6.3] }), S = new Superficie('(cos(u) - v sin(u), sin(u) + v cos(u), v)'); for (const [t, v] of [[.3, .5], [2, -1.2]]) { const r = Math.SQRT2 * v; cerca('hiperboloide K', R.K(t, r), S.en(t, v).K); cerca('estricción', dist(R.en(t).beta, R.en(t).a), 0); cerca('punto', dist(R.punto(t, r), S.punto(t, v)), 0); }
  cerca('λ hiperboloide', Math.abs(R.en(1).lambda), 1); const G = new Reglada('(cos(t) + 1/2, sin(2t), t/3)', '(sin(t), 1 + t/4, cos(3t))', { t: [0, 2] }), t = .8, z = G.en(t), h = 1e-5, db = resta(G.en(t + h).beta, G.en(t - h).beta).map(x => x / (2 * h)); cerca('⟨β\', w\'⟩ = 0', punto(db, z.dw), 0, 1e-7);
  { const F = new Superficie('(cos(u) + 1/2 + v sin(u)/sqrt(sin(u)^2 + (1+u/4)^2 + cos(3u)^2), sin(2u) + v (1+u/4)/sqrt(sin(u)^2 + (1+u/4)^2 + cos(3u)^2), u/3 + v cos(3u)/sqrt(sin(u)^2 + (1+u/4)^2 + cos(3u)^2))'); cerca('K general', G.K(t, .7), F.en(t, .7).K, 1e-9); }
  const T = new Reglada('(cos(t), sin(t), t/3)', '(-sin(t), cos(t), 1/3)', { t: [0, 6] }); cerca('tangente: λ = 0', T.en(1.1).lambda, 0); cerca('tangente: estricción en la curva', dist(T.en(1.1).beta, T.en(1.1).a), 0); igual('cilindro sin estricción', new Reglada('(cos(t), sin(t), 0)', '(0, 0, 1)').en(1).beta, null);
  for (const [K, c, v] of [[1, .6, [-1.4, 1.4]], [1, 1, [-1.4, 1.4]], [1, 1.5, [-.6, .6]]]) { const s = new Revolucion({ phi: x => c * Math.cos(x), dphi: x => -c * Math.sin(x), ddphi: x => -c * Math.cos(x), v }); const p = s.en(.7, .4); cerca('K constante', p.K, K); cerca('K = eg/EG', p.e * p.g / (p.E * p.G), K); const h = 1e-5; cerca('ψ\'', (s.psi(.4 + h) - s.psi(.4 - h)) / (2 * h), s.dpsi(.4), 1e-8); }
  const ps = new Revolucion({ phi: Math.exp, dphi: Math.exp, ddphi: Math.exp, v: [-3, 0] }), p = ps.en(1, -.7); cerca('seudoesfera', p.K, -1); cerca('tractriz: distancia al eje sobre la tangente', Math.hypot(p.x[0], p.x[1]) / Math.hypot(p.xv[0], p.xv[1]), 1);
}
// --- Frenet en SE(3)
{
  const k = 1.2, tau = -.5, r = integrarFrenet(() => k, () => tau, 0, 7, 9), u = r.at(-1), a = k / (k * k + tau * tau), b = -tau / (k * k + tau * tau), w = Math.sqrt(k * k + tau * tau);
  // hélice exacta de radio a y paso b (b>0 si tau<0 con do Carmo), colocada con el mismo triedro inicial
  const H = new Curva('(a cos(w t), a sin(w t), b w t)', { dominio: [0, 7], params: { a, b, w } }), f0 = H.frenet(0), f1 = H.frenet(7), rel = resta(f1.p, f0.p), loc = [punto(rel, f0.T), punto(rel, f0.N), punto(rel, f0.B)];
  cerca('hélice por Magnus', dist(loc, u.p), 0, 1e-12); cerca('ortonormal', defectoOrtonormal(u.F), 0, 1e-13);
  const K = s => 1 + Math.sin(s), Q = s => Math.cos(2 * s) / 2, fino = integrarFrenet(K, Q, 0, 5, 4000).at(-1).p, e1 = dist(integrarFrenet(K, Q, 0, 5, 40).at(-1).p, fino), e2 = dist(integrarFrenet(K, Q, 0, 5, 80).at(-1).p, fino);
  cerca('orden 4', Math.log2(e1 / e2), 4, .06);
  const rk = rk4((s, y) => { const [t, n, b2] = [y.slice(3, 6), y.slice(6, 9), y.slice(9, 12)]; return [...t, ...n.map(v => K(s) * v), ...t.map((v, i) => -K(s) * v - Q(s) * b2[i]), ...n.map(v => Q(s) * v)]; }, [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1], 0, 5, 4000).at(-1)[1]; cerca('Magnus = RK4', dist(rk, fino), 0, 1e-9);
}
// --- cuaterniones: el recubrimiento S³ → SO(3)
{
  const PI = Math.PI, q = unit4([.3, -.7, .2, .5]), p = unit4([.6, .1, -.4, .8]), v = [.3, -1.2, .7], I = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], d4 = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));
  cerca('un giro conserva la norma', norma(gira(q, v)), norma(v)); cerca('homomorfismo', dist(gira(mul(q, p), v), gira(q, gira(p, v))), 0); cerca('dos hojas', dist(gira(q.map(x => -x), v), gira(q, v)), 0);
  cerca('de dos bases a un cuaternión', Math.abs(esc4(deBases(I, I.map(e => gira(q, e))), q)), 1); cerca('punto de la bola', Math.abs(esc4(deBola(aBola(q)), q)), 1);
  // n vueltas alrededor de un eje: el lazo levantado acaba en (−1)ⁿ, y toca n veces la superficie de la bola
  const lazo = n => levantar(Array.from({ length: 401 }, (_, i) => { const a = n * PI * i / 400; return [Math.cos(a), 0, 0, Math.sin(a)]; })); for (const n of [1, 2, 3]) { cerca('final del lazo', lazo(n).at(-1)[0], (-1) ** n); igual('cruces', enBola(lazo(n)).cruces.length, n); }
  const a = [0, 0, 1, 0], uno = [1, 0, 0, 0]; for (const c of [0, .3, .8, 1]) { const L = lazo(2).map(x => contraer(x, c, a)); cerca('la homotopía fija los extremos', d4(L[0], uno) + d4(L.at(-1), uno), 0); if (c === 1) cerca('lazo contraído', Math.max(...L.map(x => d4(x, uno))), 0); }
}
// --- la inversión x ↦ x/|x|² convierte dN en |x|² dN − 2⟨x, N⟩ id: conserva las direcciones principales
{
  const X = ['u + 3/2', 'v - 1/3', '1 + u^2 v - 0.4 v^2 + u/3'], r2 = '(' + X.map(x => `(${x})^2`).join(' + ') + ')', D = { u: [-1, 1], v: [-1, 1] }, A = new Superficie(`(${X.join(', ')})`, D), B = new Superficie(`(${X.map(x => `(${x})/${r2}`).join(', ')})`, D);
  const dN = z => { const d = z.E * z.G - z.F ** 2; return [z.F * z.f - z.G * z.e, z.F * z.g - z.G * z.f, z.F * z.e - z.E * z.f, z.F * z.f - z.E * z.g].map(x => x / d); };
  for (const [u, v] of [[.31, -.62], [-.8, .45], [.77, .9]]) { const a = A.en(u, v), b = B.en(u, v), q = punto(a.x, a.x), c = punto(a.x, a.N), s = Math.sign(punto(resta(a.N, a.x.map(z => 2 * c / q * z)), b.N)), P = dN(a), Q = dN(b); cerca('dN tras la inversión', Math.hypot(...Q.map((z, i) => s * z - q * P[i] + (i % 3 ? 0 : 2 * c))), 0); }
}
// --- grado de la aplicación de Gauss
{
  const PI = Math.PI, base = (f, a, b, n, m) => ({ pos: new Superficie(f, { u: a, v: b }).malla(n, m).pos, idx: indices(n, m) }), es = base('(sin(u) cos(v), sin(u) sin(v), cos(u))', [0, PI], [0, 2 * PI], 48, 72), to = base('((5/4 + cos(u)/2) cos(v), (5/4 + cos(u)/2) sin(v), sin(u)/2)', [0, 2 * PI], [0, 2 * PI], 40, 80), dirs = Array.from({ length: 40 }, (_, i) => { const z = 1 - (2 * i + 1) / 40, r = Math.sqrt(1 - z * z), w = 2.399963 * i; return [r * Math.cos(w), r * Math.sin(w), z]; }), suma = L => L.reduce((s, x) => s + Math.sign(x.K), 0);
  // q + h⟨q, e⟩e lleva la esfera a un elipsoide de semiejes 1, 1, 1 + h, cuya curvatura se conoce
  const E = new Cerrada({ F: esferaF, W: q => ({ f: q[2], g: [0, 0, 1], H: [0, 0, 0, 0, 0, 0] }), e: [0, 0, 1], base: es }).poner(.8), c = 1.8; for (const nu of dirs.slice(3, 8)) { const L = E.con(nu), [x, y, z] = L[0].p, N = unit([x, y, z / c ** 2]); igual('una normal en el elipsoide', L.length, 1); cerca('normal del elipsoide', dist(N, nu), 0); cerca('K del elipsoide', L[0].K, 1 / (c * c * (x * x + y * y + z * z / c ** 4) ** 2)); }
  const T = new Cerrada({ F: toroF(1.25, .5), W: silla(.17), e: [0, 0, 1], base: to }); for (const nu of dirs.slice(4, 9)) { const L = T.con(nu).map(x => x.K).sort((a, b) => a - b), k = Math.hypot(nu[0], nu[1]); igual('dos normales en el toro', L.length, 2); cerca('K interior', L[0], -k / (.5 * (1.25 - .5 * k))); cerca('K exterior', L[1], k / (.5 * (1.25 + .5 * k))); }
  cerca('K = 0 en el toro: dos paralelos', Math.max(...T.parabolica().P.filter(Boolean).map(([x, y, z]) => Math.abs(Math.hypot(x, y) - 1.25) + Math.abs(Math.abs(z) - .5))), 0, 1e-4);
  const d = unit([1, -.55, .3]), B = new Cerrada({ F: esferaF, W: bulto(-.72, d, [1.9, 1.9, 4.2]), e: d, base: es }); for (const h of [.5, 1]) for (const [S, g] of [[B, 0], [T, 1]]) { S.poner(h); igual(`grado 1 − ${g} con h = ${h}`, dirs.every(nu => suma(S.con(nu)) === 1 - g), true); }
}
cerca('integral', integrar(z => Math.exp(z), 0, 1, 2), Math.E - 1, 1e-12); cerca('raíz', raiz(z => z ** 3 - 2, 0, 2), Math.cbrt(2), 1e-12);
{ const s = new Superficie('(cosh(v) cos(u), cosh(v) sin(u), v)', { u: [0, 6.28], v: [-1, 1] }); const t0 = performance.now(); for (let i = 0; i < 20; i++) s.malla(96, 64); console.log('malla 96x64 con normales:', ((performance.now() - t0) / 20).toFixed(2), 'ms'); }
// --- geometría intrínseca
{
  const PI = Math.PI, esf = new Nivel('x^2+y^2+z^2-1'), sil = new Nivel('z-(x^2-y^2)/2'), toro = new Nivel('(sqrt(x^2+y^2)-1.2)^2+z^2-.25'), T = new Superficie('((6/5 + cos(u)/2) cos(v), (6/5 + cos(u)/2) sin(v), sin(u)/2)', { u: [0, 2 * PI], v: [0, 2 * PI] });
  // geodésicas de la esfera: circunferencias máximas, √G = sen ρ
  const g = esf.geodesica([1, 0, 0], [0, .6, .8], 2.5, 120); cerca('geodésica de la esfera', norma(resta(g.at(-1), [Math.cos(2.5), .6 * Math.sin(2.5), .8 * Math.sin(2.5)])), 0, 1e-8); cerca('√G = sen ρ', g.y, Math.sin(2.5), 1e-7); cerca("(√G)' = cos ρ", g.dy, Math.cos(2.5), 1e-7);
  // relación de Clairaut en el toro
  { const s = T.en(.7, 1.1), [e1, e2] = toro.marco(s.x), w = [0, 1, 2].map(i => .8 * e1[i] + .6 * e2[i]), G = toro.lanzar([s.x], [w], 9, 400), c = j => { const x = G.x(0, j), v = G.w(0, j); return x[0] * v[1] - x[1] * v[0]; }; cerca('Clairaut', c(400), c(0), 1e-7); const f = toro.en(G.x(0, 400)); cerca('sigue en el toro', f.f, 0, 1e-10); cerca('K del toro como nivel', toro.en(s.x).K, s.K); }
  // Gauss-Bonnet en triángulos geodésicos: los dos miembros se calculan por separado
  const oct = triangulo(esf, [[1, 0, 0], [0, 1, 0], [0, 0, 1]]); cerca('octante: ángulos', oct.ang.reduce((a, b) => a + b), 1.5 * PI, 1e-9); cerca('octante: ∬K', oct.K, PI / 2, 1e-5); cerca('octante: área', oct.area, PI / 2, 1e-5);
  const P = (x, y) => [x, y, (x * x - y * y) / 2], R = triangulo(sil, [P(.8, -.6), P(.3, .9), P(-1, -.2)]); cerca('silla: exceso = ∬K', R.ang.reduce((a, b) => a + b) - PI, R.K, 1e-5); cerca('silla: los lados llegan', R.error, 0, 1e-9);
  // métricas sin superficie
  const M = new Metrica('(1, 0, sin(u)^2)').en(.8, .3); cerca('Brioschi, esfera', M.K, 1); cerca('Γ¹₂₂', M.g1[2], -Math.sin(.8) * Math.cos(.8)); cerca('Γ²₁₂', M.g2[1], 1 / Math.tan(.8)); const H = new Metrica('(1/v^2, 0, 1/v^2)').en(.8, .3); cerca('semiplano', H.K, -1); cerca('Γ¹₁₂', H.g1[1], -1 / .3);
  const cg = new Superficie('(u + v^2/3, v - u^2/5, u v + sin(u)/2)', { u: [-1, 1], v: [-1, 1] }), s = cg.en(.4, .3), h = 1e-4, mt = (u, v) => { const q = cg.en(u, v); return [q.E, q.F, q.G]; }; // F ≠ 0
  { const C = christoffel(s), d = (k, a, b) => (mt(.4 + a * h, .3 + b * h)[k] - mt(.4 - a * h, .3 - b * h)[k]) / (2 * h); cerca('sistema (2), primera ecuación', C.g1[0] * s.E + C.g2[0] * s.F, d(0, 1, 0) / 2, 1e-6); cerca('sistema (2), última', C.g1[2] * s.F + C.g2[2] * s.G, d(2, 0, 1) / 2, 1e-6); }
  // transporte paralelo en un paralelo de la esfera
  const E = new Superficie('(sin(u) cos(v), sin(u) sin(v), cos(u))', { u: [0, PI], v: [0, 2 * PI] }), L = transportar(E, t => [.9, t, 0, 1, 0, 0], 0, 2 * PI, 100), z = L.at(-1); cerca('giro total en el paralelo', z.giro, 2 * PI * Math.cos(.9), 1e-9);
  { const c = t => [.9 + .3 * Math.sin(2 * t), t, .6 * Math.cos(2 * t), 1, -1.2 * Math.sin(2 * t), 0], Q = transportar(E, c, 0, 5, 1000), i = 500, dw = [0, 1, 2].map(k => (Q[i + 1].w(.4)[k] - Q[i - 1].w(.4)[k]) / .01), y = Q[i]; cerca('Dw/dt = 0', norma(cruz(dw, y.N)), 0, 1e-4); }
  // la terna integrada con las ecuaciones reproduce la superficie
  const dat = (u, v) => { const q = cg.en(u, v), c = christoffel(q); return { ...q, ...c }; }, a = cg.en(-.2, .1), b = cg.en(.5, .6), m = moverTerna(dat, [-.2, .1], [.5, .6], { x: a.x, a: a.xu, b: a.xv, n: a.N }, 60); cerca('terna: punto', norma(resta(m.x, b.x)), 0, 1e-7); cerca('terna: x_u', norma(resta(m.a, b.xu)), 0, 1e-7); cerca('terna: N', norma(resta(m.n, b.N)), 0, 1e-7);
  const y = enCurva(E, t => [t, 2 * t, 1, 2, 0, 0], .8); cerca('k² = k_g² + k_n²', y.kg ** 2 + y.kn ** 2, (() => { const c = cruz(y.d, y.dd); return punto(c, c) / y.r ** 6; })());
}

// --- retículos y SL(2, Z)
{
  const A = P => { let s = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; s += (p[0] * q[1] - p[1] * q[0]) / 2; }); return s; };
  for (const T of [[.37, .21], [-2.6, .4], [1, 1], [.5, .05], [7.3, 2]]) {
    const { t, M: [[a, b], [c, d]] } = reducir(T), m = (c * T[0] + d) ** 2 + (c * T[1]) ** 2; igual('τ′ reducido ' + T, Math.abs(t[0]) <= .5 + 1e-9 && Math.hypot(...t) >= 1 - 1e-9, true); cerca('determinante', a * d - b * c, 1); igual('matriz entera', [a, b, c, d].every(Number.isInteger), true);
    cerca('τ′ = (aτ + b)/(cτ + d), parte real', ((a * T[0] + b) * (c * T[0] + d) + a * c * T[1] ** 2) / m, t[0], 1e-8); cerca('parte imaginaria', T[1] / m, t[1], 1e-8);
  }
  for (const T of [[.3, 1.2], [.5, Math.sqrt(3) / 2], [0, 1]]) cerca('área de la celda', A(celda(T)), T[1], 1e-9);
  const L = teselado(1.4).filter(Boolean); cerca('los puntos de los bordes se reducen al borde', Math.max(...L.filter((_, i) => i % 97 === 0).map(p => { const { t } = reducir(p); return Math.min(Math.abs(Math.abs(t[0]) - .5), Math.abs(Math.hypot(...t) - 1)); })), 0, 1e-6);
}

{ // transformaciones de Möbius de la esfera
  const r = azar(77), al = () => unit([r() - .5, r() - .5, r() - .5]), P = Array.from({ length: 40 }, al).concat([[0, 0, 1], [0, 0, -1]]);
  cerca('esfera ↔ rectas de C²', Math.max(...P.map(x => norma(resta(aEsfera(deEsfera(x)), x)))), 0, 1e-12);
  cerca('z/w es la proyección estereográfica', Math.max(...P.slice(0, 40).map(x => { const [z, w] = deEsfera(x), q = cx.por(z, cx.inv(w)); return Math.hypot(q[0] - x[0] / (1 - x[2]), q[1] - x[1] / (1 - x[2])) * (1 - x[2]); })), 0, 1e-12);
  const p = al(), q = al(), M = dosFijos(p, q, [.7, 1.1]), N = unFijo(p, [.4, -.3]), va = (M, x) => aEsfera(actua(M, deEsfera(x)));
  cerca('dosFijos: fija p y q', norma(resta(va(M, p), p)) + norma(resta(va(M, q), q)), 0, 1e-12); cerca('dosFijos: determinante 1', Math.hypot(...cx.resta(determinante(M), [1, 0])), 0, 1e-12);
  cerca('dosFijos: la traza es 2 cosh(s/2)', Math.hypot(...cx.resta(traza(M), cx.suma(cx.exp([.35, .55]), cx.exp([-.35, -.55])))), 0, 1e-12); cerca('unFijo: fija p y su traza es 2', norma(resta(va(N, p), p)) + Math.hypot(...cx.resta(traza(N), [2, 0])), 0, 1e-12);
  cerca('el factor de una composición es el producto', Math.max(...P.map(x => Math.abs(factor(prod(N, M), x) / (factor(N, va(M, x)) * factor(M, x)) - 1))), 0, 1e-11); cerca('p y −p: es un giro si s es imaginario', Math.max(...P.map(x => Math.abs(factor(dosFijos(p, por(-1, p), [0, 1.3]), x) - 1))), 0, 1e-12);
  let A = 0, mx = 0; const n = 400; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const h = -1 + 2 * (i + .5) / n, t = TAU * (j + .5) / n, c = Math.sqrt(1 - h * h), f = factor(M, [c * Math.cos(t), c * Math.sin(t), h]); A += f * f * 2 / n * TAU / n; mx = Math.max(mx, f); }
  cerca('el área total de la esfera no cambia', A, 2 * TAU, 2e-3); cerca('mayor factor', mx / mayorFactor(M), 1, 1e-3);
}

// --- Gauss-Bonnet: regiones, triangulaciones, poliedros y grupos triangulares
{
  const PI = Math.PI, To = new Superficie('((6/5 + cos(v)/2) cos(u), (6/5 + cos(v)/2) sin(u), sin(v)/2)', { u: [-3, 3], v: [-3, 3] }), V = [[-.8, -.5], [.75, -.35], [.1, 1.6]], M = [[0, -.32], [.48, .4], [-.56, .32]];
  const L = V.map((p, i) => { const q = V[(i + 1) % 3]; return arco(p, [(p[0] + q[0]) / 2 + M[i][0], (p[1] + q[1]) / 2 + M[i][1]], q); }); let kg = 0, ext = 0;
  L.forEach((c, i) => { kg += integrar(t => { const e = enCurva(To, c, t); return e.kg * e.r; }, 0, 1, 6); const a = enCurva(To, L[(i + 2) % 3], 1), b = enCurva(To, c, 0); ext += Math.atan2(punto(cruz(a.T, b.T), b.N), punto(a.T, b.T)); });
  const I = integrarRegion(To, L, [0, .3]); cerca('teorema local de Gauss-Bonnet en el toro', kg + ext + I.K, 2 * PI, 1e-7);
  const P = L.flatMap(c => Array.from({ length: 48 }, (_, i) => c(i / 48).slice(0, 2))), m = mallar(P, .08, .08); let A = 0; for (let k = 0; k < m.idx.length; k += 3) { const [a, b, c] = [0, 1, 2].map(j => [m.uv[2 * m.idx[k + j]], m.uv[2 * m.idx[k + j] + 1]]); A += ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2; }
  igual('el borde es simple', esSimple(P), true); igual('un ocho no lo es', esSimple([[0, 0], [1, 1], [1, 0], [0, 1]]), false); cerca('la malla llena el polígono', A, areaPlana(P), 1e-6);
  cerca('octante: área con signo', areaTriangulo([1, 0, 0], [0, 1, 0], [0, 0, 1]), PI / 2); cerca('al revés cambia de signo', areaTriangulo([0, 1, 0], [1, 0, 0], [0, 0, 1]), -PI / 2);
  { const B = new Superficie('(sin(u) cos(v), sin(u) sin(v), cos(u))', { u: [0, PI], v: [0, 2 * PI] }).malla(24, 36); cerca('la esfera completa', areaImagen(B.nor, indices(24, 36)).total, 4 * PI, 1e-5); }
  for (const [k, o] of Object.entries(CERRADAS)) for (const n of [1, 2, 3]) { const R = cuenta(o.red(n)); igual(`${k} ${n}: V − E + F`, R.V.length - R.A.length + R.F.length, 2 - 2 * o.g); igual(`${k} ${n}: 3F = 2E`, 3 * R.F.length, 2 * R.A.length); cerca(`${k} ${n}: vértices en la superficie`, Math.max(...R.V.map(p => Math.abs(o.F(p).f))), 0, 1e-6); }
  // teorema de Descartes, y estrellas extendidas sin cambiar las distancias
  for (const [k, f] of Object.entries(POLIEDROS)) { const Q = f(); cerca(`${k}: suma de los defectos`, Q.V.reduce((t, _, i) => t + defecto(Q, i), 0), 2 * PI * euler(Q), 1e-10); const [c] = estrella(Q, 0); cerca(`${k}: caras extendidas`, Math.max(...c.c.map((i, a) => Math.max(...c.c.map((j, b) => Math.abs(norma(resta(Q.V[i], Q.V[j])) - Math.hypot(c.Q[a][0] - c.Q[b][0], c.Q[a][1] - c.Q[b][1])))))), 0, 1e-12); }
  igual('icosaedro', [POLIEDROS.icosaedro()].map(Q => [Q.V.length, aristas(Q).length, Q.C.length].join())[0], '12,30,20');
  // los grupos triangulares finitos tienen 4π/área elementos; en los infinitos los tres giros cumplen abc = 1
  for (const [q, n] of [[[2, 3, 3], 24], [[2, 3, 4], 48], [[2, 3, 5], 120], [[2, 2, 6], 24]]) { const Z = TRI.triangulo(...q); igual('orden del grupo ' + q, TRI.grupo(Z).length, n); cerca('4π / área', 4 * PI / Z.area, n, 1e-9); }
  for (const q of [[2, 3, 5], [2, 3, 6], [3, 3, 3], [2, 3, 7], [3, 4, 5]]) { const Z = TRI.triangulo(...q), G = q.map((n, i) => TRI.giro(Z, i, 2 * PI / n)), abc = TRI.producto(G[0], TRI.producto(G[1], G[2])); cerca(`abc = 1 en ${q}`, Math.max(...abc.flatMap((f, i) => f.map((x, j) => Math.abs(x - (i === j ? 1 : 0))))), 0, 1e-10); let X = G[2]; for (let i = 1; i < q[2]; i++) X = TRI.producto(G[2], X); cerca(`c^r = 1 en ${q}`, Math.max(...X.flatMap((f, i) => f.map((x, j) => Math.abs(x - (i === j ? 1 : 0))))), 0, 1e-9); }
}

// --- curvatura constante: cartas de los tres modelos, exponencial, teorema de Minding y crecimiento de los grupos triangulares
{
  const al = azar(46), entre2 = (a, b) => a + (b - a) * al(); const X = (A, q) => A.S.punto(...q), largo = (A, L) => { let s = 0; const n = L.length - 1, P = L.map(q => X(A, q)); for (let i = 0; i < n; i++) s += dist(P[i], P[i + 1]); let r = 0; for (let i = 0; i < n; i += 2) r += dist(P[i], P[i + 2]); return (4 * s - r) / 3; };
  for (const [n, f] of Object.entries(CTE.TIPOS)) {
    const A = f(), [a, b] = A.v, c = a + (b - a) * entre2(.4, .6), q = [entre2(-1, 1), c], [P, E, F] = A.carta(...q), h = 1e-5, d = (i, s) => A.carta(q[0] + (i ? 0 : s), q[1] + (i ? s : 0))[0], der = i => [0, 1, 2].map(j => (d(i, h)[j] - d(i, -h)[j]) / (2 * h)), [du, dv] = [der(0), der(1)];
    cerca(`${n}: el punto está en el modelo`, A.K ? CTE.prod(A.K, P, P) : P[2], A.K || 1, 1e-12); cerca(`${n}: la carta es una isometría`, Math.max(...[0, 1, 2].map(j => Math.abs(du[j] - A.S.phi(c) * E[j]) + Math.abs(dv[j] - F[j]))), 0, 1e-8); cerca(`${n}: base ortonormal`, Math.abs(CTE.prod(A.K, E, E) - 1) + Math.abs(CTE.prod(A.K, F, F) - 1) + Math.abs(CTE.prod(A.K, E, F)), 0, 1e-11);
    const z = A.inversa(P, q[0]); cerca(`${n}: inversa`, Math.hypot(z[0] - q[0], z[1] - q[1]), 0, 1e-10); const s = A.S.en(...q); cerca(`${n}: K de la superficie de R³`, s.K, A.K, 1e-9);
    // la exponencial de la superficie coincide con la que se obtiene integrando el sistema de las geodésicas
    const M = new Metrica('(F, 0, 1)', { vars: ['u', 'v'], params: { F: 1 } }); const t = entre2(-3, 3), r = .3, fi = v => A.S.phi(v), y0 = [q[0], q[1], Math.cos(t) / fi(q[1]), Math.sin(t)], g = y => { const p = fi(y[1]), dp = A.S.dphi(y[1]); return [y[2], y[3], -2 * dp / p * y[2] * y[3], p * dp * y[2] ** 2]; }; let y = y0; const N = 200; for (let i = 0; i < N; i++) { const h = r / N, k1 = g(y), k2 = g(y.map((x, j) => x + h / 2 * k1[j])), k3 = g(y.map((x, j) => x + h / 2 * k2[j])), k4 = g(y.map((x, j) => x + h * k3[j])); y = y.map((x, j) => x + h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j])); }
    const e = CTE.exponencial(A, q, r, t); cerca(`${n}: exponencial`, Math.hypot(e[0] - y[0], e[1] - y[1]), 0, 1e-9);
  }
  for (const [a, b] of [['esfera', 'huso'], ['huso', 'barril'], ['cilindro', 'cono'], ['seudoesfera', 'cintura'], ['seudoesfera', 'punta'], ['punta', 'cintura']]) {
    const A = CTE.TIPOS[a](), B = CTE.TIPOS[b](), m = Z => Z.v[0] < -2 ? -.9 : Z.v[0] + .5 * (Z.v[1] - Z.v[0]), p1 = [.3, m(A)], p2 = [1.1, m(B)], f = entre2(-3, 3), psi = CTE.minding(A, p1, B, p2, f), x = CTE.exponencial(A, p1, .4, entre2(-3, 3)), y = CTE.exponencial(A, p1, .4, entre2(-3, 3)), s = CTE.segmento(A, x, y, 80);
    cerca(`${a} → ${b}: longitud en la primera`, largo(A, s.L), s.d, 1e-7); cerca(`${a} → ${b}: la misma en la segunda`, largo(B, s.L.map(psi)), s.d, 1e-7); const u = psi(CTE.exponencial(A, p1, .37, 1.3)), w = CTE.exponencial(B, p2, .37, 1.3 + f); cerca(`${a} → ${b}: conmuta con las exponenciales`, Math.hypot(u[0] - w[0], u[1] - w[1]), 0, 1e-10);
  }
  // el número de triángulos de cada capa: contando y con la fórmula de Steinberg
  for (const q of [[2, 3, 5], [2, 3, 4], [2, 2, 6], [3, 3, 3], [2, 4, 4], [2, 3, 6], [2, 3, 7], [3, 3, 4], [4, 4, 4], [2, 5, 7]]) { const c = TRI.capas(...q, 10), k = Array(10).fill(0); for (const o of TRI.grupo(TRI.triangulo(...q), 3000, 1e9)) if (o.n < 10) k[o.n]++; igual('capas del grupo ' + q, k.join(), c.join()); }
  igual('(3,3,3): 3n triángulos en la capa n', TRI.capas(3, 3, 3, 40).slice(1).every((x, i) => x === 3 * (i + 1)), true); { const c = TRI.capas(4, 4, 4, 60); cerca('razón de crecimiento de (4,4,4)', c[59] / c[58], TRI.razon(4, 4, 4), 1e-9); }
  { const z = TRI.razon(2, 3, 7), L = [1, 1, 0, -1, -1, -1, -1, -1, 0, 1, 1]; cerca('(2,3,7): la razón es raíz del polinomio de Lehmer', L.reduce((s, a) => s * z + a, 0), 0, 1e-9); cerca('(2,3,7): número de Lehmer', z, 1.17628081825991, 1e-12); }
}

// --- todas las geodésicas cortas que unen dos puntos, y muchas parejas a la vez
{
  const r = azar(47), en = (a, b) => a + (b - a) * r(), esf = new Nivel('x^2+y^2+z^2-1'), cil = new Nivel('x^2+y^2-1'), tor = new Nivel('(sqrt(x^2+y^2)-6/5)^2+z^2-1/4'), P = (a, b) => [Math.cos(b) * Math.cos(a), Math.cos(b) * Math.sin(a), Math.sin(b)], Q = (a, b) => [(1.2 + .5 * Math.cos(b)) * Math.cos(a), (1.2 + .5 * Math.cos(b)) * Math.sin(a), .5 * Math.sin(b)];
  for (let k = 0; k < 6; k++) { const p = P(en(-3, 3), en(-1.2, 1.2)), q = P(en(-3, 3), en(-1.2, 1.2)), d = Math.acos(punto(p, q)), c = esf.caminos(p, [q], 6)[0]; cerca('esfera: el arco corto', c[0].l, d, 1e-5); cerca('esfera: (√G)_ρ/√G = cot ρ', c[0].dy / c[0].y, 1 / Math.tan(d), 1e-4); if (TAU - d < 6) cerca('esfera: el arco largo', c[1].l, TAU - d, 1e-4); }
  for (let k = 0; k < 6; k++) { const a = en(-3, 3), b = en(-3, 3), u = en(-1, 1), v = en(-1, 1), L = [-2, -1, 0, 1, 2].map(n => Math.hypot(a - b + TAU * n, u - v)).filter(l => l < 6).sort((x, y) => x - y), c = cil.caminos([Math.cos(a), Math.sin(a), u], [[Math.cos(b), Math.sin(b), v]], 6)[0]; igual('cilindro: número de hélices', c.length, L.length); L.forEach((l, i) => cerca('cilindro: longitud de la hélice ' + i, c[i].l, l, 1e-4)); }
  for (let k = 0; k < 4; k++) { const p = Q(en(-3, 3), en(-3, 3)), q = Q(en(-3, 3), en(-3, 3)), a = tor.caminos(p, [q], 3)[0], b = tor.caminos(q, [p], 3)[0]; if (a.length && b.length) cerca('toro: d(p,q) = d(q,p)', a[0].l, b[0].l, 1e-5); }
  const V = Array.from({ length: 7 }, (_, i) => Q(TAU * i / 7, .4)), g = tor.unir(V, V.map((_, i) => V[(i + 1) % 7]), null, null, 12); cerca('siete parejas a la vez', g.error, 0, 1e-8); cerca('por simetría, los siete lados miden lo mismo', Math.max(...g.L) - Math.min(...g.L), 0, 1e-9); igual('una lista de errores', g.errores.length, 7);
}

console.log(`${bien} pruebas correctas, ${mal} fallidas`); process.exit(mal ? 1 : 0);

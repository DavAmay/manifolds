// Pruebas del motor: node pruebas/motor.mjs
import { analizar, aTeX, componentes } from '../js/motor/expresion.js';
import { Cinta, algebra } from '../js/motor/cinta.js';
import { Curva, osculatriz } from '../js/motor/curvas.js';
import { Superficie, elipseMetrica } from '../js/motor/superficies.js';
import { Implicita } from '../js/motor/implicitas.js';
import { integrarFrenet, defectoOrtonormal, expSE3 } from '../js/motor/lie.js';
import { integrar, ceros, raiz, rk4 } from '../js/motor/numerico.js';
import { norma, resta, punto, dist } from '../js/motor/vec.js';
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
cerca('integral', integrar(z => Math.exp(z), 0, 1, 2), Math.E - 1, 1e-12); cerca('raíz', raiz(z => z ** 3 - 2, 0, 2), Math.cbrt(2), 1e-12);
{ const s = new Superficie('(cosh(v) cos(u), cosh(v) sin(u), v)', { u: [0, 6.28], v: [-1, 1] }); const t0 = performance.now(); for (let i = 0; i < 20; i++) s.malla(96, 64); console.log('malla 96x64 con normales:', ((performance.now() - t0) / 20).toFixed(2), 'ms'); }
console.log(`${bien} pruebas correctas, ${mal} fallidas`); process.exit(mal ? 1 : 0);

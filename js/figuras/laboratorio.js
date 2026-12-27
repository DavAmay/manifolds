// Laboratorio: el mismo motor de las figuras del texto, con las fórmulas que escriba quien estudia.
import { definir, pi } from '../escena/figura.js';
import { texHTML, numero } from '../escena/vista.js';
import { analizar, variables } from '../motor/expresion.js';
import { Cinta } from '../motor/cinta.js';
import { Curva, osculatriz } from '../motor/curvas.js';
import { Superficie, elipseMetrica } from '../motor/superficies.js';
import { Implicita } from '../motor/implicitas.js';
import { por, mas, norma, cruz, punto, acotar, TAU } from '../motor/vec.js';
import { T as tr } from '../idioma/idioma.js';

const PARS = ['a', 'b', 'c'];
/** Número escrito como fórmula: "2pi", "sqrt(2)/2". */
export const constante = s => { const v = new Cinta([analizar(s, [])], ['t'], 0, []).evaluar(1, [0], {})[0][0]; if (!Number.isFinite(v)) throw new Error(tr('Escribe un número, por ejemplo 2pi.')); return v; };
const usadas = arbol => { const s = new Set(); (Array.isArray(arbol) ? arbol : [arbol]).forEach(e => variables(e, s)); return s; };
const parametros = (fig, lista = PARS) => { const d = lista.map(p => [p, fig.deslizador(p, { min: -3, max: 3, valor: 1, anim: { dur: 8, modo: 'vaiven' } })]); return { ver: s => d.forEach(([p, x]) => x.ver(s.has(p))), poner: q => d.forEach(([p, x]) => x.poner(q?.[p] ?? 1)), leer: v => Object.fromEntries(lista.map(p => [p, v[p]])) }; };
/** Centro y radio que encierran una nube de puntos (x,y,z,x,y,z…). */
const encajar = (E, p) => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < p.length; i += 3) { if (!Number.isFinite(p[i] + p[i + 1] + p[i + 2])) continue; for (let j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], p[i + j]); hi[j] = Math.max(hi[j], p[i + j]); } } if (!(hi[0] >= lo[0])) return 1; const c = lo.map((x, j) => (x + hi[j]) / 2); let r = 0; for (let i = 0; i < p.length; i += 3) { const d = Math.hypot(p[i] - c[0], p[i + 1] - c[1], p[i + 2] - c[2]); if (Number.isFinite(d)) r = Math.max(r, d); } r = acotar(r * 1.04, .05, 1e4); Object.assign(E.cam, { centro: c, radio: r }); Object.assign(E.inicial, { centro: c, radio: r }); return r; };
/** Ejemplos con nombre y una última opción para la fórmula propia. */
const ejemplos = (fig, pre, valor) => fig.opciones('ej', { lista: [...Object.entries(pre).map(([k, o]) => [k, o.n]), ['mia', 'La tuya']], valor, etiqueta: 'Ejemplo' });

// ---------- curvas ----------
const CURVAS = {
  helice: { n: 'Hélice', f: '(a cos(t), a sin(t), b t/3)', d: ['0', '6pi'] }, trebol: { n: 'Nudo de trébol', f: '(sin(t) + 2sin(2t), cos(t) - 2cos(2t), -sin(3t))', d: ['0', '2pi'] },
  cubica: { n: 'Cúbica alabeada', f: '(t, t^2, t^3)', d: ['-1.2', '1.2'] }, viviani: { n: 'Viviani', f: '(1 + cos(t), sin(t), 2sin(t/2))', d: ['0', '4pi'] },
  toroidal: { n: 'Nudo toroidal', f: '((2 + cos(3t))cos(2t), (2 + cos(3t))sin(2t), sin(3t))', d: ['0', '2pi'] }, cuspide: { n: 'Cúspide', f: '(t^3, t^2)', d: ['-1.2', '1.2'] }, clotoide: { n: 'Espiral', f: '(exp(-t/8)cos(t), exp(-t/8)sin(t))', d: ['0', '8pi'] }
};
definir('lab-curva', (fig, op) => {
  const ini = { ej: 'helice', ...op.inicial }, p0 = CURVAS[ini.ej] || CURVAS.helice, E = fig.espacio({ radio: 2, az: -.85, el: .42, razon: '4 / 3', ancho: '56%' }), G = fig.plano({ x: [0, 1], y: [-1, 1], grafica: true, nombres: ['t', ''], razon: '4 / 3', ancho: '42%' });
  const g = E.linea({ ancho: 2.8 }), T = E.flecha({ color: 'azul', tex: 't' }), N = E.flecha({ color: 'rojo', tex: 'n' }), B = E.flecha({ color: 'verde', tex: 'b' }), ci = E.linea({ color: 'rojo', ancho: 1.6 }), p = E.punto(), os = E.parche({ color: 'azul', alfa: .16, contornoLinea: true });
  const gk = G.linea({ color: 'rojo', ancho: 2.2 }), gt = G.linea({ color: 'verde', ancho: 2 }), qk = G.punto({ color: 'rojo', tam: 9 }), qt = G.punto({ color: 'verde', tam: 9 });
  const Lv = fig.lectura("|\\alpha'(t)|"), Lk = fig.lectura('k', { color: 'rojo' }), Lt = fig.lectura('\\tau', { color: 'verde' }), Ll = fig.lectura('\\text{longitud}');
  const ej = ejemplos(fig, CURVAS, ini.ej), prueba = s => { const c = new Curva(s, { params: { a: 1, b: 1, c: 1 } }); void c; return s; };
  const f = fig.entrada('f', { tex: '\\alpha(t)=', valor: ini.f || p0.f, leer: prueba, ancho: true }), t0 = fig.entrada('t0', { tex: 't_0=', valor: ini.d?.[0] || p0.d[0], leer: s => (constante(s), s) }), t1 = fig.entrada('t1', { tex: 't_1=', valor: ini.d?.[1] || p0.d[1], leer: s => (constante(s), s) }), P = parametros(fig);
  const dt = fig.deslizador('t', { min: 0, max: 1, valor: .3, color: 'azul', anim: { dur: 14 } }); fig.casilla('tr', { texto: 'triedro', valor: true }); fig.casilla('ci', { texto: 'circunferencia osculatriz', valor: false, color: 'rojo' }); fig.casilla('os', { texto: 'plano osculador', valor: false, color: 'azul' }); const nota = fig.nota();
  let ultimo = ini.ej, llave = '', c = null, r = 1, sing = null, plana = false; const M = 260;
  fig.al(v => {
    if (v.ej !== ultimo) { ultimo = v.ej; const o = CURVAS[v.ej]; if (o) { t0.poner(o.d[0]); t1.poner(o.d[1]); P.poner(); f.poner(o.f); return; } }
    if (v.ej !== 'mia' && (v.f !== CURVAS[v.ej].f || v.t0 !== CURVAS[v.ej].d[0] || v.t1 !== CURVAS[v.ej].d[1])) { ultimo = 'mia'; ej.poner('mia'); }
    const a = constante(v.t0), b = constante(v.t1); if (!(b > a)) { nota.poner('El intervalo está vacío: hace falta <i>t</i>₀ &lt; <i>t</i>₁.'); return; }
    const forma = [v.f, a, b].join('|'), todo = [forma, v.a, v.b, v.c].join('|');
    if (todo !== llave) {
      const nueva = !llave.startsWith(forma + '|'); llave = todo; if (nueva) { c = new Curva(v.f, { dominio: [a, b], params: P.leer(v) }); fig.formula('\\alpha(t)=' + c.tex()); P.ver(usadas(c.arbol)); dt.limites(a, b); if (v.t <= a || v.t >= b) dt.poner(a + .3 * (b - a)); op.alCambiar?.({ ej: v.ej, f: v.f, d: [v.t0, v.t1] }); } else c.poner(P.leer(v));
      const pts = c.puntos(1400); g.puntos(pts); if (nueva) { r = encajar(E, pts); E.cam.zoom = 1; if (c.plana !== plana) { plana = c.plana; const vista = plana ? { az: -Math.PI / 2, el: Math.PI / 2 - .001 } : { az: -.85, el: .42 }; Object.assign(E.cam, vista); Object.assign(E.inicial, vista); } } // las curvas planas se miran de frente
      const K = [], Q = []; let mk = 0, mt = 0; sing = null; let vm = Infinity, vM = 0; for (let i = 0; i <= M; i++) { const t = a + (b - a) * i / M, z = c.frenet(t); K.push(z.k === null ? null : [t, c.plana ? z.kSigno : z.k]); Q.push(z.tau === null || c.plana ? null : [t, z.tau]); vM = Math.max(vM, z.rapidez); if (z.rapidez < vm) { vm = z.rapidez; sing = t; } }
      if (vm > 1e-3 * vM) sing = null; const ord = (L, q) => { const s = L.filter(Boolean).map(z => Math.abs(z[1])).filter(Number.isFinite).sort((x, y) => x - y); return s.length ? s[Math.floor(q * (s.length - 1))] : 0; }; mk = ord(K, .97) * 1.15; mt = ord(Q, .97) * 1.15; const m = Math.max(mk, mt, .1); G.ventana([a, b], [-(c.plana || mt > 1e-6 ? m : m * .08), m]); gk.puntos(K.map(z => z && Math.abs(z[1]) < 4 * m ? z : null)); gt.puntos(Q.map(z => z && Math.abs(z[1]) < 4 * m ? z : null)); const l = c.longitud(); Ll.poner(Number.isFinite(l) ? numero(l) : '—');
    }
    const z = c.frenet(v.t), e = .34 * r, hay = !!z.N && v.tr; p.poner(z.p); T.ver(!!z.T && v.tr); N.ver(hay); B.ver(hay && !c.plana); if (z.T) T.poner(z.p, por(e, z.T)); if (z.N) { N.poner(z.p, por(e, z.N)); B.poner(z.p, por(e, z.B)); }
    Lv.poner(z.rapidez); Lk.poner(z.k === null ? '—' : numero(c.plana ? z.kSigno : z.k)); Lt.ver(!c.plana); Lt.poner(z.tau === null ? '—' : numero(z.tau)); qk.poner(z.k === null ? null : [v.t, c.plana ? z.kSigno : z.k]); qt.ver(!c.plana); gt.ver(!c.plana); qt.poner(z.tau === null ? null : [v.t, z.tau]);
    const o = z.N ? osculatriz(z) : null; ci.ver(v.ci && !!o); if (v.ci && o) { const L = []; for (let i = 0; i <= 180; i++) { const x = TAU * i / 180; L.push(mas(mas(o.centro, o.radio * Math.cos(x), o.e1), o.radio * Math.sin(x), o.e2)); } ci.puntos(L); } os.ver(v.os && !!z.N); if (v.os && z.N) os.paralelogramo(z.p, por(.55 * r, z.T), por(.55 * r, z.N));
    nota.poner(sing !== null ? tr`La velocidad se anula cerca de <i>t</i> = ${numero(sing, 2)}: ahí la curva tiene un punto singular y no hay curvatura ni triedro.` : z.k !== null && !z.N ? 'Aquí <i>k</i> = 0: no hay normal ni binormal.' : c.plana ? 'Curva plana: <i>k</i> lleva signo.' : '');
  });
  const num = x => parseFloat(String(x).replace(/−/g, '-').replace(/[\s\u202f\u00a0]/g, '').replace(',', '.'));
  fig.propiedad('k y τ son los que dan las diferencias finitas', () => { const z = c.frenet(fig.v.t); if (!z.N || z.rapidez < .05) return 0; const h = 2e-3, x = [-2, -1, 0, 1, 2].map(i => c.en(fig.v.t + i * h)), d1 = por(1 / (12 * h), [0, 1, 2].map(j => x[0][j] - 8 * x[1][j] + 8 * x[3][j] - x[4][j])), d2 = por(1 / (12 * h * h), [0, 1, 2].map(j => -x[0][j] + 16 * x[1][j] - 30 * x[2][j] + 16 * x[3][j] - x[4][j])), d3 = por(1 / (2 * h ** 3), [0, 1, 2].map(j => -x[0][j] + 2 * x[1][j] - 2 * x[3][j] + x[4][j])), w = cruz(d1, d2), k = norma(w) / norma(d1) ** 3; return Math.abs(k - z.k) / (1 + z.k) + (c.plana ? Math.abs(Math.abs(num(Lk.valor)) - z.k) / (1 + z.k) : Math.abs(-punto(w, d3) / punto(w, w) - z.tau) * Math.min(1, z.k) / (1 + Math.abs(z.tau))); }, 5e-3)
    .propiedad('el triedro es ortonormal y positivo', () => { const z = c.frenet(fig.v.t); return z.N ? Math.abs(punto(cruz(z.T, z.N), z.B) - 1) + Math.abs(punto(z.T, z.N)) : 0; });
});

// ---------- superficies ----------
const SUPERFICIES = {
  silla: { n: 'Silla', f: '(u, v, a(u^2 - v^2)/2)', d: ['-1', '1', '-1', '1'] }, esfera: { n: 'Esfera', f: '(sin(u)cos(v), sin(u)sin(v), cos(u))', d: ['0.001', 'pi - 0.001', '0', '2pi'] },
  toro: { n: 'Toro', f: '((2 + a cos(u))cos(v), (2 + a cos(u))sin(v), a sin(u))', d: ['0', '2pi', '0', '2pi'], p: { a: .8 } }, helicoide: { n: 'Helicoide', f: '(v cos(u), v sin(u), a u/2)', d: ['0', '4pi', '-1.5', '1.5'] },
  catenoide: { n: 'Catenoide', f: '(cosh(v)cos(u), cosh(v)sin(u), v)', d: ['0', '2pi', '-1.4', '1.4'] }, moebius: { n: 'Möbius', f: '((2 - v sin(u/2))sin(u), (2 - v sin(u/2))cos(u), v cos(u/2))', d: ['0', '2pi', '-0.8', '0.8'] },
  enneper: { n: 'Enneper', f: '(u - u^3/3 + u v^2, v - v^3/3 + v u^2, u^2 - v^2)', d: ['-1.4', '1.4', '-1.4', '1.4'] }, seudo: { n: 'Seudoesfera', f: '(sin(u)cos(v), sin(u)sin(v), cos(u) + log(tan(u/2)))', d: ['0.12', 'pi/2 - 0.02', '0', '2pi'] },
  klein: { n: 'Botella de Klein', f: '((2 + cos(u/2)sin(v) - sin(u/2)sin(2v))cos(u), (2 + cos(u/2)sin(v) - sin(u/2)sin(2v))sin(u), sin(u/2)sin(v) + cos(u/2)sin(2v))', d: ['0', '2pi', '0', '2pi'] }
};
definir('lab-superficie', (fig, op) => {
  const ini = { ej: 'silla', ...op.inicial }, p0 = SUPERFICIES[ini.ej] || SUPERFICIES.silla, d0 = ini.d || p0.d, E = fig.espacio({ radio: 2, az: -.85, el: .5, razon: '1 / 1', ancho: '56%' }), U = fig.plano({ x: [0, 1], y: [0, 1], grafica: true, nombres: ['u', 'v'], razon: '1 / 1', ancho: '42%' });
  const s = E.superficie({}), tg = E.parche({ color: 'azul', alfa: .2, contornoLinea: true }), cu = E.linea({ color: 'azul', ancho: 2.4, capa: 1.2 }), cv = E.linea({ color: 'rojo', ancho: 2.4, capa: 1.2 }), xu = E.flecha({ color: 'azul', tex: '\\x_u' }), xv = E.flecha({ color: 'rojo', tex: '\\x_v' }), nn = E.flecha({ color: 'verde', tex: 'N' }), p = E.punto();
  const rect = U.linea({ color: 'linea', ancho: 1.5, relleno: 'tinta', alfaRelleno: .035, cerrar: true }), lu = U.linea({ color: 'azul', ancho: 1.8 }), lv = U.linea({ color: 'rojo', ancho: 1.8 }), el = U.linea({ color: 'ocre', ancho: 1.8, cerrar: true, relleno: 'ocre', alfaRelleno: .1 }), q = U.punto();
  const L = ['E', 'F', 'G'].map(x => fig.lectura(x)), LK = fig.lectura('K', { color: 'rojo' }), LH = fig.lectura('H'), LA = fig.lectura('\\text{área}');
  const ej = ejemplos(fig, SUPERFICIES, ini.ej), f = fig.entrada('f', { tex: '\\x(u,v)=', valor: ini.f || p0.f, ancho: true, leer: z => { void new Superficie(z, { params: { a: 1, b: 1, c: 1 } }); return z; } }), D = [['u0', 'u_0='], ['u1', 'u_1='], ['v0', 'v_0='], ['v1', 'v_1=']].map(([k, tex], i) => fig.entrada(k, { tex, valor: d0[i], leer: z => (constante(z), z) })), P = parametros(fig); if (p0.p && !ini.f) P.poner(p0.p);
  fig.opciones('col', { lista: [['y', 'Yeso'], ['k', 'Color según K']], valor: 'y' }); fig.casilla('tg', { texto: 'plano tangente', valor: true, color: 'azul' }); fig.casilla('n', { texto: 'normal', valor: true, color: 'verde' }); fig.casilla('el', { texto: 'elipse I = 1', valor: false, color: 'ocre' }); const nota = fig.nota();
  let ultimo = ini.ej, llave = '', S = null, r = 1, w = [0, 1, 0, 1], M = null; fig.v.q = [.62, .4]; const lim = () => { const [a, b, c, d] = w; return [a + fig.v.q[0] * (b - a), c + fig.v.q[1] * (d - c)]; };
  const mover = (u, v) => { const [a, b, c, d] = w; fig.v.q = [acotar((u - a) / (b - a), .001, .999), acotar((v - c) / (d - c), .001, .999)]; fig.cambiar(); }; U.asa(() => lim(), P2 => { const m = P2.mundo ? P2.mundo(P2.x, P2.y) : U.mundo(P2.x, P2.y); mover(m[0], m[1]); }, { etiqueta: 'Punto q del dominio' }); E.asaEn(s, () => S && S.punto(...lim()), mover, { etiqueta: 'Punto p de la superficie' });
  fig.al(v => {
    if (v.ej !== ultimo) { ultimo = v.ej; const o = SUPERFICIES[v.ej]; if (o) { D.forEach((e, i) => e.poner(o.d[i])); P.poner(o.p); f.poner(o.f); return; } }
    if (v.ej !== 'mia' && (v.f !== SUPERFICIES[v.ej].f || ['u0', 'u1', 'v0', 'v1'].some((k, i) => v[k] !== SUPERFICIES[v.ej].d[i]))) { ultimo = 'mia'; ej.poner('mia'); }
    const d = ['u0', 'u1', 'v0', 'v1'].map(k => constante(v[k])); if (!(d[1] > d[0] && d[3] > d[2])) { nota.poner('El rectángulo del dominio está vacío: revisa sus extremos.'); return; }
    const forma = [v.f, ...d].join('|'), todo = [forma, v.a, v.b, v.c].join('|');
    if (todo !== llave || v.col !== s._col) {
      const nueva = !llave.startsWith(forma + '|'); llave = todo; s._col = v.col; if (nueva) { S = new Superficie(v.f, { u: d.slice(0, 2), v: d.slice(2), params: P.leer(v) }); w = d; fig.formula('\\x(u,v)=' + S.tex()); P.ver(usadas(S.arbol)); s.poner({ lineas: [(d[1] - d[0]) / 16, (d[3] - d[2]) / 16], origen: [d[0], d[2]] }); const mu = .06 * (d[1] - d[0]), mv = .06 * (d[3] - d[2]); U.ventana([d[0] - mu, d[1] + mu], [d[2] - mv, d[3] + mv]); rect.puntos([[d[0], d[2]], [d[1], d[2]], [d[1], d[3]], [d[0], d[3]]]); op.alCambiar?.({ ej: v.ej, f: v.f, d: [v.u0, v.u1, v.v0, v.v1] }); } else S.poner(P.leer(v));
      M = S.malla(110, 110); M.idx = null; s.desde(S, 110, 110); if (nueva) { r = encajar(E, M.pos); E.cam.zoom = 1; const [x, y] = S.alFrente(E.cam, E.cam.centro, E.cam.radio, lim()); fig.v.q = [acotar((x - d[0]) / (d[1] - d[0]), .001, .999), acotar((y - d[2]) / (d[3] - d[2]), .001, .999)]; }
      if (v.col === 'k') { const n = M.n, us = new Float64Array(n), vs = new Float64Array(n); for (let i = 0; i < n; i++) { us[i] = M.uv[2 * i]; vs[i] = M.uv[2 * i + 1]; } const R = S.c2.evaluar(n, [us, vs], S.params), Z = S.c2.paso, A = S.c2.alg, at = (i, j, k, h) => R[k][A.de(i, j) * Z + h], esc = new Float32Array(n); for (let i = 0; i < n; i++) { const V = (a, b, m) => [at(a, b, 0, i) * m, at(a, b, 1, i) * m, at(a, b, 2, i) * m], a = V(1, 0, 1), b = V(0, 1, 1), nz = cruz(a, b), W = punto(nz, nz), e = punto(nz, V(2, 0, 2)), ff = punto(nz, V(1, 1, 1)), g = punto(nz, V(0, 2, 2)); esc[i] = W > 1e-18 ? (e * g - ff * ff) / (W * W) : 0; } const o = Array.from(esc, Math.abs).sort((x, y) => x - y), m = o[Math.floor(.9 * (n - 1))] || 1; for (let i = 0; i < n; i++) esc[i] = m > 1e-9 ? acotar(esc[i] / m, -1, 1) : 0; s.m.esc = esc; s.buf.poner(s.m); }
      s.poner({ escalar: v.col === 'k' }); const A = S.area({ n: 16 }); LA.poner(Number.isFinite(A) ? numero(A) : '—');
    }
    const [u, t] = lim(), z = S.en(u, t), e = .3 * r, k = Math.min(e / (norma(z.xu) || 1), e / (norma(z.xv) || 1)) * 1.15; p.poner(z.x); q.poner([u, t]); lu.puntos([[w[0], t], [w[1], t]]); lv.puntos([[u, w[2]], [u, w[3]]]); const cur = (F, a, b) => Array.from({ length: 161 }, (_, i) => F(a + (b - a) * i / 160)); cu.puntos(cur(x => S.punto(x, t), w[0], w[1])); cv.puntos(cur(x => S.punto(u, x), w[2], w[3]));
    xu.poner(z.x, por(k, z.xu)); xv.poner(z.x, por(k, z.xv)); nn.ver(v.n && !!z.N); if (z.N) nn.poner(z.x, por(e, z.N)); tg.ver(v.tg && !!z.N); if (z.N) { const a = por(1 / norma(z.xu), z.xu), b = cruz(z.N, a); tg.paralelogramo(z.x, por(1.25 * e, a), por(1.25 * e, b)); }
    el.ver(v.el); if (v.el && z.N) { const g = elipseMetrica(z.E, z.F, z.G), h = .12 * r, c = Math.cos(g.th), n = Math.sin(g.th); el.puntos(Array.from({ length: 72 }, (_, i) => { const x = TAU * i / 72, a = h * g.a * Math.cos(x), b = h * g.b * Math.sin(x); return [u + a * c - b * n, t + a * n + b * c]; })); }
    [z.E, z.F, z.G].forEach((x, i) => L[i].poner(x)); LK.poner(z.N ? numero(z.K) : '—'); LH.poner(z.N ? numero(z.H) : '—');
    nota.poner(!z.N ? 'Aquí <b>x</b><sub>u</sub> ∧ <b>x</b><sub>v</sub> = 0: la parametrización no es regular en este punto.' : v.col === 'k' ? 'Rojo: <i>K</i> &gt; 0, la superficie se dobla hacia un solo lado. Azul: <i>K</i> &lt; 0, tiene forma de silla.' : v.el ? 'La elipse reúne los vectores del dominio que en la superficie miden lo mismo (dibujada a escala).' : '');
  });
  fig.propiedad('K es el cociente de áreas con signo de la aplicación de Gauss', () => { const [u, t] = lim(), z = S.en(u, t); if (!z.N || z.area < .02) return 0; const h = 1e-4, n = (a, b) => { const y = S.en(a, b).N, s = Math.sign(punto(y, z.N)); return por(s, y); }, d = (a, b) => por(1 / (2 * h), [0, 1, 2].map(j => a[j] - b[j])), nu = d(n(u + h, t), n(u - h, t)), nv = d(n(u, t + h), n(u, t - h)); return Math.abs(punto(cruz(nu, nv), z.N) / punto(cruz(z.xu, z.xv), z.N) - z.K) / (1 + Math.abs(z.K)); }, 1e-3)
    .propiedad('H es menos la mitad de la traza de dN', () => { const [u, t] = lim(), z = S.en(u, t); if (!z.N || z.area < .02) return 0; const h = 1e-4, n = (a, b) => { const y = S.en(a, b).N, s = Math.sign(punto(y, z.N)); return por(s, y); }, d = (a, b) => por(1 / (2 * h), [0, 1, 2].map(j => a[j] - b[j])), nu = d(n(u + h, t), n(u - h, t)), nv = d(n(u, t + h), n(u, t - h)), w = cruz(z.xu, z.xv); return Math.abs(-(punto(cruz(nu, z.xv), w) + punto(cruz(z.xu, nv), w)) / (2 * punto(w, w)) - z.H) / (1 + Math.abs(z.H)); }, 1e-3)
    .propiedad('E, F y G son los productos de las derivadas numéricas', () => { const [u, t] = lim(), h = 1e-5, d = (a, b) => por(1 / (2 * h), [0, 1, 2].map(j => a[j] - b[j])), a = d(S.punto(u + h, t), S.punto(u - h, t)), b = d(S.punto(u, t + h), S.punto(u, t - h)); return Math.max(...[punto(a, a), punto(a, b), punto(b, b)].map((x, i) => Math.abs(x - L[i].valor) / (1 + Math.abs(x)))); }, 1e-5);
});

// ---------- superficies de nivel ----------
const NIVELES = {
  hiper: { n: 'x² + y² − z²', f: 'x^2 + y^2 - z^2', c: 1, l: 2 }, toro: { n: 'Toro', f: '(sqrt(x^2 + y^2) - 1.4)^2 + z^2', c: .35, l: 2.2 }, doble: { n: 'Doble toro', f: '(x^2(1 - x^2) - y^2)^2 + z^2/2', c: .015, l: 1.3 },
  cubica: { n: 'Cúbica', f: 'x^3 + y^3 + z^3 - 3x y z - (x^2 + y^2 + z^2)', c: -.5, l: 2 }, giro: { n: 'Giroide', f: 'sin(2x)cos(2y) + sin(2y)cos(2z) + sin(2z)cos(2x)', c: 0, l: 2.2 }, mono: { n: 'Silla de mono', f: 'z - x^3 + 3x y^2', c: 0, l: 1.2 }
};
definir('lab-nivel', (fig, op) => {
  const ini = { ej: 'hiper', ...op.inicial }, p0 = NIVELES[ini.ej] || NIVELES.hiper, E = fig.espacio({ radio: 2.6, az: -.8, el: .38, razon: '4 / 3', ejes: { largo: 1.2 } }), s = E.superficie({ borde: 0 }), pc = E.punto({ color: 'rojo', tam: 7, aro: false }), caja = E.linea({ color: 'linea', ancho: 1.1, oculta: .5 });
  const Lm = fig.lectura('\\min|\\nabla F|', { color: 'rojo' }), Lt = fig.lectura('\\text{triángulos}', { formato: x => String(x) }), ej = ejemplos(fig, NIVELES, ini.ej), f = fig.entrada('f', { tex: 'F(x,y,z)=', valor: ini.f || p0.f, ancho: true, leer: z => { void new Implicita(z, { params: { a: 1, b: 1 } }); return z; } });
  const dc = fig.deslizador('c', { min: -2, max: 2, valor: ini.c ?? p0.c, color: 'azul', d: 3, anim: { dur: 9, modo: 'vaiven' } }), dl = fig.deslizador('l', { texto: 'tamaño de la caja', min: .6, max: 5, valor: ini.l ?? p0.l }), P = parametros(fig, ['a', 'b']), nota = fig.nota(); let ultimo = ini.ej, I = null, fu = '';
  fig.al(v => {
    if (v.ej !== ultimo) { ultimo = v.ej; const o = NIVELES[v.ej]; if (o) { dc.poner(o.c); dl.poner(o.l); P.poner(); f.poner(o.f); return; } } if (v.ej !== 'mia' && v.f !== NIVELES[v.ej].f) { ultimo = 'mia'; ej.poner('mia'); }
    if (v.f !== fu) { fu = v.f; I = new Implicita(v.f, { params: { a: v.a, b: v.b } }); fig.formula(I.arbol.op === 'ec' ? I.tex() : 'F(x,y,z)=' + I.tex() + '=\\azul{c}'); P.ver(usadas(I.arbol)); op.alCambiar?.({ ej: v.ej, f: v.f, c: v.c, l: v.l }); } I.poner({ a: v.a, b: v.b }); I.caja = [[-v.l, v.l], [-v.l, v.l], [-v.l, v.l]]; I._m = null; const M = I.malla(v.c, 46); const uv = new Float32Array(2 * M.n); for (let i = 0; i < M.n; i++) uv[2 * i + 1] = M.pos[3 * i + 2]; s.malla({ pos: M.pos, nor: M.nor, uv, idx: M.idx }); s.poner({ lineas: [0, v.l / 8], origen: [0, v.l / 16] }); const k = v.l, q = [[-k, -k], [k, -k], [k, k], [-k, k], [-k, -k]]; caja.puntos([...q.map(z => [...z, -k]), null, ...q.map(z => [...z, k]), ...q.slice(0, 4).flatMap(z => [null, [...z, -k], [...z, k]])]); Object.assign(E.cam, { radio: 1.7 * v.l }); E.inicial.radio = E.cam.radio;
    let m = Infinity, X = 0; for (let i = 0; i < M.n; i++) { m = Math.min(m, M.rapidez[i]); X = Math.max(X, M.rapidez[i]); } const cerca = []; if (M.n && m < .06 * X) for (let i = 0; i < M.n; i++) if (M.rapidez[i] < .06 * X) cerca.push([M.pos[3 * i], M.pos[3 * i + 1], M.pos[3 * i + 2]]); pc.poner(cerca.length ? cerca.slice(0, 1)[0] : null); pc.ver(!!cerca.length);
    Lm.poner(M.n ? numero(m) : '—'); Lt.poner(M.idx.length / 3); nota.poner(!M.n ? 'Con este valor no hay puntos dentro de la caja.' : cerca.length ? 'El gradiente casi se anula en algún punto (en rojo): puede que <i>c</i> no sea un valor regular, y ahí el conjunto puede dejar de ser una superficie.' : 'El gradiente no se anula en los puntos calculados. Si no se anula en ninguno, <i>c</i> es un valor regular y el conjunto es una superficie regular.');
  });
  fig.propiedad('los vértices están en el nivel c', () => { const q = s.m.pos; let e = 0; for (let i = 0; i < q.length; i += 33) { const { F, g } = I.en([q[i], q[i + 1], q[i + 2]]), n = norma(g); if (n > .3) e = Math.max(e, Math.abs(F - fig.v.c) / n / fig.v.l); } return e; }, 2e-3)
    .propiedad('la normal tiene la dirección del gradiente', () => { const q = s.m.pos, w = s.m.nor; let e = 0; for (let i = 0; i < q.length; i += 33) { const { g } = I.en([q[i], q[i + 1], q[i + 2]]), n = norma(g); if (n > .3) e = Math.max(e, norma(cruz(por(1 / n, g), [w[i], w[i + 1], w[i + 2]]))); } return e; }, 1e-4);
});
export { texHTML, pi };

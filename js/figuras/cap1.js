// Figuras del capítulo 1: curvas.
import { definir, pi } from '../escena/figura.js';
import { numero, texHTML } from '../escena/vista.js';
import { Curva, osculatriz } from '../motor/curvas.js';
import { componentes } from '../motor/expresion.js';
import { Cinta } from '../motor/cinta.js';
import { Superficie } from '../motor/superficies.js';
import { integrarFrenet } from '../motor/lie.js';
import { azar, ceros, lin } from '../motor/numerico.js';
import { por, suma, resta, mas, cruz, unit, punto as esc, norma, det, rotar, TAU } from '../motor/vec.js';

const PI = Math.PI;
const vec2 = (p, d = 2) => `(${numero(p[0], d)}; ${numero(p[1], d)})`;

// ---------- 1-2 ----------
definir('helice', fig => {
  const c = new Curva('(a cos(t), a sin(t), b t)', { dominio: [0, 6 * PI], params: { a: 1, b: .16 } });
  const cil = new Superficie('(a cos(u), a sin(u), v)', { u: [0, TAU], v: [0, 1], params: { a: 1 }, cierraU: true });
  const E = fig.espacio({ radio: 2, el: .36, razon: '16 / 11' }), s = E.superficie({ alfa: .13, contorno: 1, borde: 1 }), resto = E.linea({ color: 'tenue', ancho: 1.4 }), rec = E.linea({ ancho: 2.8, capa: 1.7 }), v = E.flecha({ tex: "\\alpha'(t)" }), p = E.punto({ tex: '\\alpha(t)', dx: -26, dy: 6 }), eje = E.linea({ color: 'linea', ancho: 1.2, raya: [6, 5] });
  fig.formula(`\\alpha(\\azul t)=${c.tex({ color: { t: 'azul' } })},\\qquad \\alpha'(t)=(-a\\sin t,\\;a\\cos t,\\;b)`);
  const L = fig.lectura("|\\alpha'(t)|=\\sqrt{a^2+b^2}"), A = fig.lectura("\\angle(\\alpha'(t),e_3)", { formato: x => numero(x * 180 / PI, 1) + '°' });
  fig.deslizador('t', { max: 6 * PI, valor: 5, color: 'azul', formato: pi(), anim: { dur: 12 } }); fig.deslizador('a', { min: .3, max: 1.5, valor: 1 }); fig.deslizador('b', { min: -.2, max: .2, valor: .16 });
  fig.al(({ t, a, b }) => {
    c.poner({ a, b }); cil.poner({ a }); const h = 6 * PI * b, z = [Math.min(0, h) - .12, Math.max(0, h) + .12]; E.cam.centro = [0, 0, h / 2]; s.desde(cil, 64, 2, { v: z }); eje.segmento([0, 0, z[0] - .3], [0, 0, z[1] + .3]);
    resto.puntos(c.puntos(420)); rec.puntos(c.puntos(Math.max(2, Math.round(420 * t / 18.9)), 0, t)); const [q, d] = c.jet(t, 1); p.poner(q); v.poner(q, por(.75, d)); L.poner(norma(d)); A.poner(Math.acos(d[2] / norma(d)));
  });
});

const PLANAS = {
  cuspide: { f: '(t^3, t^2)', d: [-1.35, 1.35], x: [-2.6, 2.6], y: [-.5, 2.1], n: 'Cúspide' },
  nodo: { f: '(t^3-4t, t^2-4)', d: [-2.45, 2.45], x: [-6.2, 6.2], y: [-4.6, 2.6], n: 'Autointersección', k: .22 },
  esquina: { f: '(t, |t|)', d: [-1.6, 1.6], x: [-2.6, 2.6], y: [-.6, 1.9], n: 'Esquina' }
};
definir('singulares', fig => {
  for (const o of Object.values(PLANAS)) o.c = new Curva(o.f, { dominio: o.d });
  const P = fig.plano({ x: [-2.6, 2.6], y: [-.5, 2.1], ejes: true, nombres: ['x', 'y'], razon: '2 / 1' }), g = P.linea({ ancho: 2.6 }), v = P.flecha({ tex: "\\alpha'(t)" }), p = P.punto({ tex: '\\alpha(t)', dx: -24, dy: -10 }), q = P.punto({ color: 'ocre', tam: 7 });
  const Lv = fig.lectura("\\alpha'(t)", { formato: x => x ? vec2(x) : 'no existe' }), Ln = fig.lectura("|\\alpha'(t)|"); const nota = fig.nota();
  fig.opciones('cual', { lista: Object.entries(PLANAS).map(([k, o]) => [k, o.n]), etiqueta: 'Curva' }); const d = fig.deslizador('t', { min: -1.35, max: 1.35, valor: -.9, color: 'azul', anim: { dur: 7, modo: 'vaiven' } }); let u;
  fig.al(({ cual, t }) => {
    const o = PLANAS[cual]; if (u !== cual) { u = cual; d.limites(...o.d); t = fig.v.t; P.ventana(o.x, o.y); g.puntos(o.c.puntos(601)); fig.formula(`\\alpha(\\azul t)=${o.c.tex({ color: { t: 'azul' } })}`); }
    const [a, b] = o.c.jet(t, 1), sin = cual === 'esquina' && Math.abs(t) < .012; p.poner(a); v.poner(a, sin ? [0, 0, 0] : por(o.k || .5, b)); Lv.poner(sin ? null : b); Ln.poner(sin ? NaN : norma(b));
    q.ver(cual === 'nodo'); if (cual === 'nodo') q.poner([0, 0]); nota.poner(cual === 'cuspide' ? (Math.abs(t) < .03 ? 'En <b>t = 0</b> la velocidad se anula: hay un punto singular y la traza hace un pico, aunque α es diferenciable.' : 'α es diferenciable en todo su dominio, también en el pico.') : cual === 'nodo' ? 'El origen se alcanza dos veces, en t = −2 y en t = 2. La curva es regular: α no es inyectiva, pero α′ nunca se anula.' : 'La segunda componente no es derivable en t = 0: esta aplicación no es una curva parametrizada diferenciable.');
  });
});
definir('dos-velocidades', fig => {
  const a = new Curva('(cos(t), sin(t))', { dominio: [0, TAU] }), b = new Curva('(cos(2t), sin(2t))', { dominio: [0, PI] }), P = fig.plano({ x: [-2.6, 2.6], y: [-1.75, 1.75], ejes: true, marcas: false, razon: '16 / 9' });
  P.linea({ ancho: 2.4 }).puntos(a.puntos(300)); const va = P.flecha({ color: 'azul', tex: "\\alpha'(t)" }), vb = P.flecha({ color: 'rojo', tex: "\\beta'(t)" }), pa = P.punto({ color: 'azul' }), pb = P.punto({ color: 'rojo' });
  fig.formula('\\azul{\\alpha(t)=(\\cos t,\\sin t)}\\qquad \\rojo{\\beta(t)=(\\cos 2t,\\sin 2t)}'); fig.deslizador('t', { max: TAU, valor: .55, formato: pi(), anim: { dur: 9 } });
  fig.al(({ t }) => { const [p, d] = a.jet(t, 1), [q, e] = b.jet(t, 1); pa.poner(p); va.poner(p, por(.6, d)); pb.poner(q); vb.poner(q, por(.6, e)); });
});

// ---------- 1-3 ----------
definir('poligonos', fig => {
  const c = new Curva('(t, sin(t) + sin(2.6t)/3)', { dominio: [0, 6.4] }), l = c.longitud(), P = fig.plano({ x: [-.3, 6.7], y: [-1.5, 1.6], razon: '21 / 10' });
  P.linea({ ancho: 6, color: 'linea', alfa: .55 }).puntos(c.puntos(500)); const g = P.linea({ color: 'rojo', ancho: 2 }), q = P.punto({ color: 'rojo', tam: 6 }); const Ll = fig.lectura('\\ell(\\alpha,P)', { d: 5, color: 'rojo' }), Li = fig.lectura("\\int_a^b|\\alpha'|\\,dt", { d: 5 }), Le = fig.lectura('\\text{diferencia}', { d: 5 }), Lp = fig.lectura('|P|', { d: 3 });
  fig.deslizador('n', { tex: 'n', min: 1, max: 60, paso: 1, valor: 5, d: 0, color: 'rojo' }); fig.casilla('al', { texto: 'partición al azar' });
  fig.al(({ n, al }) => { const r = azar(7), ts = al ? [0, ...Array.from({ length: n - 1 }, r).map(x => x * 6.4).sort((a, b) => a - b), 6.4] : [...lin(0, 6.4, n + 1)], p = ts.map(t => c.en(t)); g.puntos(p); q.poner(p); let s = 0, m = 0; for (let i = 0; i < n; i++) { s += norma(resta(p[i + 1], p[i])); m = Math.max(m, ts[i + 1] - ts[i]); } Ll.poner(s); Li.poner(l); Le.poner(l - s); Lp.poner(m); });
});
definir('arco', fig => {
  const c = new Curva('(t, t^2/1.4)', { dominio: [-1.9, 1.9] }), l = c.longitud(), P = fig.plano({ x: [-2.3, 2.3], y: [-.45, 2.9], razon: '1 / 1' }), G = fig.plano({ x: [-1.9, 1.9], y: [0, l * 1.03], grafica: true, razon: '1 / 1', nombres: ['t', 's'] });
  P.linea({ ancho: 2 }).puntos(c.puntos(300)); const marcas = P.punto({ color: 'azul', tam: 8 }), marcas2 = P.punto({ color: 'rojo', tam: 8 }), p = P.punto({ tam: 12 }), gr = []; for (let i = 0; i <= 120; i++) { const t = -1.9 + 3.8 * i / 120; gr.push([t, c.arco(t)]); }
  G.linea({ ancho: 2.2 }).puntos(gr); const h = G.linea({ color: 'rojo', ancho: 1.3 }), v = G.linea({ color: 'azul', ancho: 1.3 }), z = G.punto({ tam: 12 }); fig.formula("s(t)=\\int_{t_0}^{t}|\\alpha'(u)|\\,du,\\qquad \\frac{ds}{dt}=|\\alpha'(t)|");
  const Lt = fig.lectura('t', { color: 'azul' }), Ls = fig.lectura('s(t)', { color: 'rojo' }), Lr = fig.lectura("|\\alpha'(t)|"); fig.deslizador('t', { min: -1.9, max: 1.9, valor: -.6, color: 'azul', anim: { dur: 7, modo: 'vaiven' } }); fig.opciones('m', { lista: [['t', 'Pasos iguales de t'], ['s', 'Pasos iguales de s']], valor: 't' }); const N = 12;
  const T = Array.from({ length: N + 1 }, (_, i) => -1.9 + 3.8 * i / N), S = Array.from({ length: N + 1 }, (_, i) => c.tDeArco(l * i / N)); marcas.poner(T.map(t => c.en(t))); marcas2.poner(S.map(t => c.en(t)));
  const rayas = (L, eje) => { const a = []; for (const t of L) { const y = c.arco(t); if (eje) a.push([-1.9, y], [t, y], null); else a.push([t, 0], [t, y], null); } return a; }; v.puntos(rayas(T, 0)); h.puntos(rayas(S, 1));
  fig.al(({ t, m }) => { marcas.ver(m === 't'); v.ver(m === 't'); marcas2.ver(m === 's'); h.ver(m === 's'); const a = c.arco(t); p.poner(c.en(t)); z.poner([t, a]); Lt.poner(t); Ls.poner(a); Lr.poner(norma(c.jet(t, 1)[1])); });
});
definir('cicloide', fig => {
  const c = new Curva('(t-sin(t), 1-cos(t))', { dominio: [0, 4 * PI] }), P = fig.plano({ x: [-1.2, 13.8], y: [-.5, 2.7], razon: '14 / 4' }); P.linea({ color: 'linea', ancho: 1.4 }).segmento([-1.2, 0], [13.8, 0]);
  const g = P.linea({ ancho: 2.8 }), ci = P.circulo({ color: 'tenue', ancho: 1.6, relleno: 'tenue', alfaRelleno: .1 }), r = P.linea({ color: 'tenue', ancho: 1.6 }), v = P.flecha({ color: 'azul' }), p = P.punto({ color: 'tinta', tam: 10 });
  fig.deslizador('t', { texto: 'giro', max: 4 * PI, valor: 4, formato: pi(), color: 'azul', anim: { dur: 11 } }); const L = fig.lectura('\\text{rapidez}', { color: 'azul' });
  fig.al(({ t }) => { const [q, d] = c.jet(t, 1); g.puntos(c.puntos(Math.max(2, Math.ceil(t * 40)), 0, t)); ci.poner([t, 1], 1); r.segmento([t, 1], q); v.poner(q, por(.8, d)); p.poner(q); L.poner(norma(d)); });
});
definir('clasicas', fig => {
  const P = fig.plano({ x: [-1, 4], y: [-2, 2], razon: '16 / 11', ejes: true, marcas: false }), g = P.linea({ ancho: 2.8 }), aux = P.linea({ color: 'tenue', ancho: 1.4 }), aux2 = P.linea({ color: 'linea', ancho: 1.4, raya: [6, 5] }), ci = P.circulo({ color: 'tenue', ancho: 1.4 }), s1 = P.linea({ color: 'azul', ancho: 3.4 }), s2 = P.linea({ color: 'azul', ancho: 3.4 }), p = P.punto({ tex: 'p', dx: -12, dy: -12 }), B = P.punto({ color: 'azul', tam: 7, tex: 'B', dx: 14, dy: 0 }), C = P.punto({ color: 'azul', tam: 7, tex: 'C', dx: 14, dy: 8 });
  const cis = new Curva('(2t^2/(1+t^2), 2t^3/(1+t^2))', { dominio: [-3.4, 3.4] }), tra = new Curva('(sin(t), cos(t)+log(tan(t/2)))', { dominio: [.045, PI - .045] }), fo = new Curva('(3t/(1+t^3), 3t^2/(1+t^3))', { dominio: [-.62, 30] });
  const nota = fig.nota(); fig.opciones('cual', { lista: [['cis', 'Cisoide de Diocles'], ['tra', 'Tractriz'], ['fol', 'Folium de Descartes']], etiqueta: '' }); const d = fig.deslizador('t', { texto: 'mover', min: 0, max: 1, valor: .7, color: 'azul', formato: () => '', anim: { dur: 8, modo: 'vaiven' } }); let u;
  fig.al(({ cual, t }) => {
    if (u !== cual) { u = cual; ci.ver(cual === 'cis'); [B, C].forEach(o => o.ver(cual === 'cis')); s1.ver(cual !== 'fol'); s2.ver(cual === 'cis'); aux.ver(cual === 'cis'); d.ver(true);
      if (cual === 'cis') { P.ventana([-1.6, 3.8], [-2, 2]); g.puntos(cis.puntos(500)); ci.poner([1, 0], 1); aux2.segmento([2, -3], [2, 3]); nota.poner('Sobre la semirrecta por el origen, los segmentos azules <b>Op</b> y <b>CB</b> miden lo mismo.'); }
      if (cual === 'tra') { P.ventana([-1.7, 3.2], [-2, 2]); g.puntos(tra.puntos(700)); aux2.puntos([]); nota.poner('El segmento de la tangente entre la curva y el eje vertical mide siempre 1.'); }
      if (cual === 'fol') { P.ventana([-3, 3.6], [-2.6, 2.4]); g.puntos([...tr(fo.puntos(700, -.62, 60)), null, ...tr(fo.puntos(300, -60, -1.55))]); aux2.segmento([-4, 3], [4, -5]); nota.poner('La recta punteada es una asíntota. El lazo pasa por el origen y es simétrico respecto de la diagonal.'); } }
    if (cual === 'cis') { const th = -1.15 + 2.3 * t, k = Math.tan(th), q = cis.en(k), c0 = [2 * Math.cos(th) ** 2, 2 * Math.cos(th) * Math.sin(th)], b = [2, 2 * k]; aux.segmento([0, 0], b); s1.segmento([0, 0], q); s2.segmento(c0, b); p.poner(q); B.poner(b); C.poner(c0); }
    if (cual === 'tra') { const w = .12 + (PI - .24) * t, [q, e] = tra.jet(w, 1), m = -q[0] / e[0] || 0; p.poner(q); s1.segmento(q, Math.abs(e[0]) < 1e-3 ? [0, q[1]] : [0, q[1] + m * e[1]]); }
    if (cual === 'fol') { const w = -.55 + Math.tan(t * 1.5); p.poner(fo.en(w)); }
  });
  const tr = a => { const r = []; for (let i = 0; i < a.length; i += 3) r.push([a[i], a[i + 1]]); return r; };
});

// ---------- 1-4 ----------
definir('vectorial', fig => {
  const E = fig.espacio({ radio: 1.75, az: -1.05, el: .4, razon: '16 / 10', centro: [.35, .25, .5] }), u = [1.45, 0, 0], par = E.parche({ color: 'verde', alfa: .2, contornoLinea: true }), fu = E.flecha({ color: 'azul', tex: 'u' }), fv = E.flecha({ color: 'rojo', tex: 'v' }), fc = E.flecha({ color: 'verde', tex: 'u\\wedge v', ancho: 3 }), fw = E.flecha({ color: 'ocre', tex: 'w' }), caja = E.linea({ color: 'ocre', ancho: 1.2, oculta: .3 }); E.ejes({ largo: [1.9, 1.7, 1.85] });
  const A = fig.lectura('|u\\wedge v|', { color: 'verde' }), B = fig.lectura('|u|\\,|v|\\,|\\sin\\theta|'), D = fig.lectura('\\det(u,v,w)=(u\\wedge v)\\cdot w', { color: 'ocre' });
  fig.deslizador('th', { tex: '\\theta', min: -PI, max: PI, valor: 1.15, color: 'rojo', formato: pi(), anim: { dur: 9 } }); fig.deslizador('m', { tex: '|v|', min: .2, max: 1.5, valor: 1.1, color: 'rojo' }); fig.casilla('w', { tex: 'w', texto: 'y el paralelepípedo', color: 'ocre' });
  fig.al(({ th, m, w }) => { const v = [m * Math.cos(th), m * Math.sin(th), 0], c = cruz(u, v), k = [.35, .5, 1.05]; fu.poner([0, 0, 0], u); fv.poner([0, 0, 0], v); fc.poner([0, 0, 0], c); par.paralelogramo([0, 0, 0], u, v, true); A.poner(norma(c)); B.poner(norma(u) * m * Math.abs(Math.sin(th))); fw.ver(w); caja.ver(w); D.e.style.display = w ? '' : 'none'; if (w) { fw.poner([0, 0, 0], k); D.poner(det(u, v, k)); const O = [0, 0, 0], uv = suma(u, v), t = q => suma(q, k); caja.puntos([t(O), t(u), t(uv), t(v), t(O), null, u, t(u), null, uv, t(uv), null, v, t(v)]); } });
});

// ---------- 1-5 ----------
export const ALABEADAS = {
  helice: { n: 'Hélice', f: '(cos(t), sin(t), t/5)', d: [0, 5 * PI], c: [0, 0, PI / 2], r: 2.1 },
  cubica: { n: 'Cúbica alabeada', f: '(t, t^2, t^3)', d: [-1.15, 1.15], c: [0, .55, 0], r: 1.95 },
  viviani: { n: 'Curva de Viviani', f: '(1+cos(t), sin(t), 2 sin(t/2))', d: [0, 4 * PI], c: [.7, 0, 0], r: 2.7, cerrada: true },
  trebol: { n: 'Nudo de trébol', f: '((2+cos(3t)) cos(2t)/2, (2+cos(3t)) sin(2t)/2, sin(3t)/2)', d: [0, TAU], c: [0, 0, 0], r: 1.95, cerrada: true, el: 1.05 },
  onda: { n: 'Con τ de signo variable', f: '(1.3cos(t), 1.3sin(t), sin(3t)/3)', d: [0, TAU], c: [0, 0, 0], r: 1.95, cerrada: true }
};
const graficaKT = (G, L, k, tau) => { const m = Math.max(...k.map(q => q[1]), ...tau.map(q => Math.abs(q[1])), .4), lo = Math.min(0, ...tau.map(q => q[1])); G.ventana([0, L], [Math.min(lo * 1.15, -.06 * m), Math.max(...k.map(q => q[1]), ...tau.map(q => q[1])) * 1.18]); };
definir('frenet', fig => {
  const E = fig.espacio({ radio: 2.1, razon: '16 / 12', ancho: '62%' }), G = fig.plano({ x: [0, 1], y: [-1, 1], grafica: true, razon: '16 / 12', ancho: '36%' });
  const g = E.linea({ ancho: 2.6, halo: true }), osc = E.parche({ color: 'azul', alfa: .13, contornoLinea: true }), nor = E.parche({ color: 'rojo', alfa: .12, contornoLinea: true }), rec = E.parche({ color: 'verde', alfa: .12, contornoLinea: true }), cir = E.linea({ color: 'rojo', ancho: 1.6, oculta: .4 }), T = E.flecha({ color: 'azul', tex: 't', ancho: 3 }), N = E.flecha({ color: 'rojo', tex: 'n', ancho: 3 }), B = E.flecha({ color: 'verde', tex: 'b', ancho: 3 }), p = E.punto({ tam: 8 });
  const gk = G.linea({ color: 'rojo' }), gt = G.linea({ color: 'verde' }), cur = G.linea({ color: 'tenue', ancho: 1.2 }), pk = G.punto({ color: 'rojo', tam: 8 }), pt = G.punto({ color: 'verde', tam: 8 }); G.rotulo('k(s)', { color: 'rojo' }); G.rotulo('\\tau(s)', { color: 'verde' });
  const Lk = fig.lectura('k', { color: 'rojo' }), Lt = fig.lectura('\\tau', { color: 'verde' }), Lr = fig.lectura('1/k');
  fig.opciones('cual', { lista: Object.entries(ALABEADAS).map(([k, o]) => [k, o.n]), etiqueta: '' }); const ds = fig.deslizador('s', { min: 0, max: 1, valor: .35, color: 'azul', anim: { dur: 16 } });
  fig.casilla('oc', { texto: 'plano osculador', valor: true, color: 'azul' }); fig.casilla('ci', { texto: 'circunferencia osculatriz', valor: true, color: 'rojo' }); fig.casilla('no', { texto: 'plano normal', color: 'rojo' }); fig.casilla('re', { texto: 'plano rectificante', color: 'verde' }); let u, c, L;
  fig.al(v => {
    if (u !== v.cual) { u = v.cual; const o = ALABEADAS[u]; c = o.o || (o.o = new Curva(o.f, { dominio: o.d, cerrada: o.cerrada })); L = c.longitud(); const f0 = v.s / ds.max; ds.limites(0, L); if (fig.v.s <= 1) ds.poner(L * Math.min(.95, f0 || .35)); fig.cambio = false; E.cam.centro = o.c; E.cam.radio = o.r; E.cam.az = E.inicial.az = o.az ?? -.9; E.cam.el = E.inicial.el = o.el ?? .42; g.puntos(c.puntos(700)); fig.formula(`\\alpha(t)=${c.tex()}`);
      const k = [], ta = []; for (let i = 0; i <= 300; i++) { const s = L * (i + .001) / 300.01, f = c.frenet(c.tDeArco(s)); k.push([s, f.k]); ta.push([s, f.tau]); } gk.puntos(k); gt.puntos(ta); graficaKT(G, L, k, ta); const al = G.y[1] - G.y[0]; let j = 150, dm = -1; for (let i = 30; i < 285; i++) { const d = Math.min(Math.abs(k[i][1] - ta[i][1]) / al, .3) - .0004 * Math.abs(i - 230) - (Math.max(k[i][1], ta[i][1]) > G.y[1] - .12 * al ? .3 : 0); if (d > dm) { dm = d; j = i; } } const s1 = k[j][1] > ta[j][1] ? -1 : 1; G.rotulos[0].poner(k[j], 0, 13 * s1); G.rotulos[1].poner(ta[j], 0, -13 * s1); }
    const s = fig.v.s, f = c.frenet(c.tDeArco(s)); p.poner(f.p); if (!f.N) return; const R = E.cam.radio, l = .42 * R; T.poner(f.p, por(l, f.T)); N.poner(f.p, por(l, f.N)); B.poner(f.p, por(l, f.B)); const a = .5 * R;
    osc.ver(v.oc); nor.ver(v.no); rec.ver(v.re); osc.paralelogramo(f.p, por(a, f.T), por(a, f.N)); nor.paralelogramo(f.p, por(a, f.N), por(a, f.B)); rec.paralelogramo(f.p, por(a, f.T), por(a, f.B));
    const o = osculatriz(f); cir.ver(v.ci && o && o.radio < 40); if (o) { const q = []; for (let i = 0; i <= 160; i++) { const w = TAU * i / 160; q.push(mas(mas(o.centro, o.radio * Math.cos(w), o.e1), o.radio * Math.sin(w), o.e2)); } cir.puntos(q); }
    Lk.poner(f.k); Lt.poner(f.tau); Lr.poner(1 / f.k); cur.segmento([s, G.y[0]], [s, G.y[1]]); pk.poner([s, f.k]); pt.poner([s, f.tau]);
  });
});
const funcion1 = (texto, x = 's') => { const e = componentes(texto, [x]); if (e.length !== 1) throw new Error('Escribe una sola función de s'); const c = new Cinta(e, [x], 0); const f = s => c.evaluar(1, [s])[0][0]; for (const z of [.1, 1]) if (!Number.isFinite(f(z))) throw new Error('La función no está definida cerca de s = ' + z); f.texto = texto; return f; };
definir('fundamental', fig => {
  const E = fig.espacio({ radio: 3, razon: '16 / 11', az: -1.1, el: .3 }), g = E.linea({ ancho: 3, halo: true }), g2 = E.linea({ ancho: 2.2, color: 'ocre', halo: true }), T = E.flecha({ color: 'azul', tex: 't_0' }), N = E.flecha({ color: 'rojo', tex: 'n_0' }), B = E.flecha({ color: 'verde', tex: 'b_0' }), T2 = E.flecha({ color: 'azul', ancho: 1.8 }), N2 = E.flecha({ color: 'rojo', ancho: 1.8 }), B2 = E.flecha({ color: 'verde', ancho: 1.8 }), p = E.punto({ tex: '\\alpha(0)', dx: -24 });
  fig.formula("t'=\\rojo{k}\\,n,\\qquad n'=-\\rojo{k}\\,t-\\verde{\\tau}\\,b,\\qquad b'=\\verde{\\tau}\\,n");
  const ek = fig.entrada('k', { tex: '\\rojo{k(s)}=', valor: '1 + sin(s)/2', leer: funcion1 }), et = fig.entrada('tau', { tex: '\\verde{\\tau(s)}=', valor: 'cos(s)/2', leer: funcion1 });
  fig.opciones('pre', { etiqueta: 'Prueba con', lista: [['a', 'hélice'], ['b', 'clotoide'], ['c', 'circunferencia'], ['d', 'variable']], valor: 'd' }); fig.deslizador('L', { tex: '|s|\\le', min: .5, max: 14, valor: 6, d: 1 }); fig.casilla('co', { texto: 'otra curva con las mismas k y τ', color: 'ocre' }); const dm = fig.deslizador('m', { texto: 'mover', min: 0, max: 1, valor: 0, color: 'ocre', formato: x => Math.round(x * 100) + ' %' });
  const PRE = { a: ['1', '-1/4'], b: ['s', '0'], c: ['1', '0'], d: ['1 + sin(s)/2', 'cos(s)/2'] }; let u = 'd', eje = unit([.4, -.7, .6]), ang = 2.1, des = [1.5, 1.6, .9]; const nota = fig.nota();
  fig.al(v => {
    if (u !== v.pre) { u = v.pre; ek.poner(PRE[u][0]); et.poner(PRE[u][1]); }
    const n = Math.max(60, Math.round(v.L * 40)), A = integrarFrenet(v.k, v.tau, 0, v.L, n), Z = integrarFrenet(v.k, v.tau, 0, -v.L, n), pts = [...Z.slice(1).reverse(), ...A].map(q => q.p); g.puntos(pts); const l = .8; p.poner([0, 0, 0]); T.poner([0, 0, 0], [l, 0, 0]); N.poner([0, 0, 0], [0, l, 0]); B.poner([0, 0, 0], [0, 0, l]);
    [g2, T2, N2, B2].forEach(o => o.ver(v.co)); dm.ver(v.co); if (v.co) { const w = ang * (1 - v.m), M = q => suma(rotar(q, eje, w), por(1 - v.m, des)); g2.puntos(pts.map(M)); const o = M([0, 0, 0]); [[T2, [l, 0, 0]], [N2, [0, l, 0]], [B2, [0, 0, l]]].forEach(([f, e]) => f.poner(o, rotar(e, eje, w))); }
    let c = [0, 0, 0]; pts.forEach(q => c = suma(c, q)); c = por(1 / pts.length, c); E.cam.centro = c; E.cam.radio = Math.min(9, Math.max(1.6, ...pts.map(q => norma(resta(q, c)))) * (v.co ? 1.12 : .88));
    const neg = [...lin(-v.L, v.L, 60)].some(s => v.k(s) <= 0); nota.poner(neg ? 'El teorema supone <b>k(s) &gt; 0</b>. Aquí k se anula o cambia de signo: la integración sigue teniendo sentido, pero n ya no es la normal principal de la curva.' : '');
  });
});
definir('evoluta', fig => {
  const C = { elipse: ['Elipse', new Curva('(a cos(t), sin(t))', { dominio: [0, TAU], params: { a: 1.7 }, cerrada: true }), [-3, 3], [-2.6, 2.6]], parabola: ['Parábola', new Curva('(t, t^2/2)', { dominio: [-2.4, 2.4], params: { a: 1 } }), [-3.6, 3.6], [-.7, 5.4]], onda: ['Con inflexión', new Curva('(t, sin(t))', { dominio: [-3.1, 3.1], params: { a: 1 } }), [-3.6, 3.6], [-3.1, 3.1]] };
  const P = fig.plano({ x: [-3, 3], y: [-2.6, 2.6], razon: '16 / 12' }), ev = P.linea({ color: 'rojo', ancho: 1.8 }), g = P.linea({ ancho: 2.8 }), ci = P.circulo({ color: 'rojo', ancho: 1.3 }), r = P.linea({ color: 'rojo', ancho: 1.2, raya: [5, 4] }), T = P.flecha({ color: 'azul', tex: 't' }), N = P.flecha({ color: 'rojo', tex: 'n' }), p = P.punto({ tam: 8 }), c = P.punto({ color: 'rojo', tam: 7 });
  const Lk = fig.lectura('k', { color: 'rojo' }), Lr = fig.lectura('1/|k|'); fig.opciones('cual', { lista: Object.entries(C).map(([k, o]) => [k, o[0]]) }); const d = fig.deslizador('t', { max: TAU, valor: .8, color: 'azul', anim: { dur: 11, modo: 'vaiven' } }); fig.casilla('e', { texto: 'lugar de los centros de curvatura', valor: true, color: 'rojo' }); let u;
  fig.al(v => { const [, k, x, y] = C[v.cual]; if (u !== v.cual) { u = v.cual; P.ventana(x, y); d.limites(...k.dominio); g.puntos(k.puntos(500)); const q = []; for (let i = 0; i <= 900; i++) { const z = k.evoluta(k.dominio[0] + (k.dominio[1] - k.dominio[0]) * i / 900); q.push(z && Math.abs(z[0]) < 30 && Math.abs(z[1]) < 30 ? z : null); } ev.puntos(q); }
    ev.ver(v.e); const t = fig.v.t, K = k.curvaturaPlana(t), q = k.en(t); p.poner(q); T.poner(q, por(.9, K.T)); N.poner(q, por(.9, K.N)); const z = Math.abs(K.k) > .03 ? mas(q, 1 / K.k, K.N) : null; c.ver(!!z); r.ver(!!z); ci.ver(!!z); if (z) { c.poner(z); r.segmento(q, z); ci.poner(z, 1 / Math.abs(K.k)); } Lk.poner(K.k); Lr.poner(1 / Math.abs(K.k)); });
});

// ---------- 1-6 ----------
definir('canonica', fig => {
  const op = { igual: true, ejes: true, marcas: false, razon: '1 / 1', ancho: '30%', minimo: '200px' }, E = fig.espacio({ radio: 1.35, razon: '16 / 9', ancho: '100%', az: -.75, el: .38 }), P1 = fig.plano({ ...op, x: [-1.15, 1.15], y: [-.55, 1.2], nombres: ['t', 'n'], titulo: 'Plano osculador' }), P2 = fig.plano({ ...op, x: [-1.15, 1.15], y: [-.9, .9], nombres: ['t', 'b'], titulo: 'Plano rectificante' }), P3 = fig.plano({ ...op, x: [-1.15, 1.15], y: [-.9, .9], nombres: ['n', 'b'], titulo: 'Plano normal' });
  const g = E.linea({ ancho: 3 }), arr = E.linea({ ancho: 3, color: 'verde' }), os = E.parche({ color: 'azul', alfa: .15, contornoLinea: true }); [['azul', 't', [1, 0, 0]], ['rojo', 'n', [0, 1, 0]], ['verde', 'b', [0, 0, 1]]].forEach(([c, n, v]) => E.flecha({ color: c, tex: n }).poner([0, 0, 0], v)); os.paralelogramo([0, 0, 0], [1.05, 0, 0], [0, 1.05, 0]);
  const c = [P1, P2, P3].map(P => [P.linea({ color: 'tenue', ancho: 5, alfa: .35 }), P.linea({ ancho: 2.2 })]); [P1, P2, P3].forEach(P => P.punto({ tam: 7 }).poner([0, 0]));
  fig.formula('x\\approx s,\\qquad y\\approx \\tfrac{k}{2}\\,s^2,\\qquad z\\approx -\\tfrac{k\\tau}{6}\\,s^3'); fig.deslizador('k', { min: .2, max: 2, valor: 1.2, color: 'rojo' }); fig.deslizador('tau', { tex: '\\tau', min: -2.5, max: 2.5, valor: -1.6, color: 'verde' }); fig.deslizador('r', { tex: '|s|\\le', min: .15, max: 1.4, valor: 1, d: 2 }); const nota = fig.nota();
  fig.al(({ k, tau, r }) => { const F = [...integrarFrenet(() => k, () => tau, 0, -r, 50).slice(1).reverse(), ...integrarFrenet(() => k, () => tau, 0, r, 50)].map(q => q.p), A = F.map((_, i) => { const s = -r + 2 * r * i / 100; return [s, k * s * s / 2, -k * tau * s ** 3 / 6]; });
    const arriba = F.map(q => q[2] > 1e-9 ? q : null), abajo = F.map(q => q[2] > 1e-9 ? null : q); g.puntos(abajo); arr.puntos(arriba); [[0, 1], [0, 2], [1, 2]].forEach(([i, j], q) => { c[q][0].puntos(A.map(z => [z[i], z[j]])); c[q][1].puntos(F.map(z => [z[i], z[j]])); });
    nota.poner(Math.abs(tau) < .02 ? 'Con τ = 0 la curva no sale de su plano osculador.' : tau < 0 ? 'τ &lt; 0: al crecer s la curva atraviesa el plano osculador hacia el lado al que apunta b (tramo verde).' : 'τ &gt; 0: al crecer s la curva atraviesa el plano osculador hacia el lado opuesto a b.'); });
});
definir('osculador-limite', fig => {
  const c = new Curva('(1.25cos(t), 1.25sin(t), t/3+sin(2t)/5)', { dominio: [-.6, 3.6] }), t0 = 1.05, f = c.frenet(t0), E = fig.espacio({ radio: 1.75, centro: [0, .4, .5], razon: '16 / 11', az: -.25, el: .62 }); E.linea({ ancho: 2.8, capa: 1.4 }).puntos(c.puntos(300));
  const pl = E.parche({ color: 'ocre', alfa: .2, contornoLinea: true }), os = E.parche({ color: 'azul', alfa: .13, contornoLinea: true }), T = E.linea({ color: 'azul', ancho: 1.8 }), cu = E.linea({ color: 'rojo', ancho: 1.7 }), oc = E.linea({ color: 'rojo', ancho: 1.2, raya: [5, 4] }), p = E.punto({ tex: '\\alpha(s)', dx: 26, dy: 12 }), q = E.punto({ color: 'ocre', tex: '\\alpha(s+h)', dx: 30, dy: -10 }), q2 = E.punto({ color: 'ocre' }); p.poner(f.p); T.segmento(mas(f.p, -1.5, f.T), mas(f.p, 1.5, f.T)); os.paralelogramo(f.p, por(1.05, f.T), por(1.05, f.N));
  const La = fig.lectura('\\text{ángulo con el plano osculador}', { formato: x => numero(x * 180 / PI, 2) + '°', color: 'ocre' }), Lr = fig.lectura('\\text{radio}', { color: 'rojo' }), Lk = fig.lectura('1/k', {}); fig.opciones('m', { lista: [['p', 'Plano por la tangente y un punto'], ['c', 'Circunferencia por tres puntos']] }); fig.deslizador('h', { min: .01, max: 1.7, valor: 1.4, color: 'ocre', anim: { dur: 6, modo: 'vaiven' } });
  const circ = (C, R, a, b) => { const r = []; for (let i = 0; i <= 160; i++) r.push(mas(mas(C, R * Math.cos(TAU * i / 160), a), R * Math.sin(TAU * i / 160), b)); return r; }, o = osculatriz(f); oc.puntos(circ(o.centro, o.radio, o.e1, o.e2)); Lk.poner(o.radio);
  fig.al(({ m, h }) => { const P = m === 'p', A = c.en(t0 + h), Bq = c.en(t0 - .7 * h); q.poner(A); pl.ver(P); T.ver(P); La.e.style.display = P ? '' : 'none'; [cu, oc, q2].forEach(x => x.ver(!P)); Lr.e.style.display = Lk.e.style.display = P ? 'none' : '';
    if (P) { const w = resta(A, f.p), e = unit(mas(w, -esc(w, f.T), f.T)); pl.paralelogramo(f.p, por(1.05, f.T), por(1.05, e)); La.poner(Math.acos(Math.min(1, Math.abs(esc(cruz(f.T, e), f.B))))); }
    else { q2.poner(Bq); const a = resta(A, f.p), b = resta(Bq, f.p), n = cruz(a, b), C = por(1 / (2 * esc(n, n)), suma(por(esc(a, a), cruz(b, n)), por(esc(b, b), cruz(n, a)))), R = norma(C), e1 = unit(por(-1, C)), e2 = cruz(unit(n), e1); cu.puntos(circ(suma(f.p, C), R, e1, e2)); Lr.poner(R); } });
});

// ---------- 1-7 ----------
const OVALOS = { o: ['Óvalo', '((1-m)*cos(t)+m*(1.45cos(t)+.12cos(2t)), (1-m)*sin(t)+m*(.8sin(t)))'], h: ['Huevo', '(cos(t)*(1+m*.35)+m*.22cos(2t), sin(t)*(1-m*.12))'], b: ['No convexa', '(cos(t)*(1+.45m*cos(2t)), sin(t)*(1+.45m*cos(2t)))'] };
definir('isoperimetrica', fig => {
  const C = Object.fromEntries(Object.entries(OVALOS).map(([k, o]) => [k, new Curva(o[1], { dominio: [0, TAU], params: { m: .8 }, cerrada: true })])), P = fig.plano({ x: [-2.1, 2.1], y: [-3.95, 1.25], razon: '4.2 / 5.2', ancho: '46%' }); let D = -2.15;
  const rl = P.linea({ color: 'tenue', ancho: 1.3 }), g = P.linea({ ancho: 2.8, relleno: 'tinta', alfaRelleno: .06, cerrar: true }), ci = P.circulo({ color: 'rojo', ancho: 2, relleno: 'rojo', alfaRelleno: .07 }), un = P.linea({ color: 'linea', ancho: 1.2, raya: [5, 4] }), n = P.flecha({ color: 'azul', tex: '\\nu' }), rad = P.flecha({ color: 'rojo' }), p = P.punto({ tex: '(x,y)', dx: 26, dy: -10 }), q = P.punto({ color: 'rojo', tex: '(x,\\bar y)', dx: 28, dy: 10 });
  const Ll = fig.lectura('l'), LA = fig.lectura('A'), Lr = fig.lectura('r', { color: 'rojo' }), Ld = fig.lectura('l^2-4\\pi A', { d: 4 }), Ls = fig.lectura('A+\\pi r^2\\le l\\,r', { formato: x => x }); fig.opciones('cual', { lista: Object.entries(OVALOS).map(([k, o]) => [k, o[0]]) }); fig.deslizador('m', { texto: 'deformar', min: 0, max: 1, valor: .8 }); fig.deslizador('t', { texto: 'recorrer', max: TAU, valor: .9, color: 'azul', formato: () => '', anim: { dur: 10 } });
  fig.al(({ cual, m, t }) => { const c = C[cual].poner({ m }), pts = c.puntos(720); let a = Infinity, b = -Infinity, y0 = Infinity; for (let i = 0; i < pts.length; i += 3) { a = Math.min(a, pts[i]); b = Math.max(b, pts[i]); y0 = Math.min(y0, pts[i + 1]); } const r = (b - a) / 2, x0 = (a + b) / 2, l = c.longitud(), A = c.area(); D = y0 - r - .16; g.puntos(pts); ci.poner([x0, D], r); rl.puntos([[a, -4], [a, 2], null, [b, -4], [b, 2]]);
    const [z, d] = c.jet(t, 1), v = norma(d), y = Math.sqrt(Math.max(0, r * r - (z[0] - x0) ** 2)) * (d[0] <= 0 ? 1 : -1), Q = [z[0], D + y]; p.poner(z); q.poner(Q); un.segmento(z, Q); n.poner(z, por(.55 / v, [d[1], -d[0], 0])); rad.poner([x0, D], [Q[0] - x0, y]); Ll.poner(l); LA.poner(A); Lr.poner(r); Ld.poner(Math.max(0, l * l - 4 * PI * A)); Ls.poner(`${numero(A + PI * r * r)} ≤ ${numero(l * r)}`); });
});
const CERRADAS = { simple: ['Simple', '(1.5cos(t)+.25cos(2t), sin(t)+.18sin(3t))'], ocho: ['Ocho', '(1.6sin(t), .95sin(2t))'], caracol: ['Caracol', '((.55+1.25cos(t))cos(t)-.55, (.55+1.25cos(t))sin(t))'], tres: ['Tres lóbulos', '((1.1+.55cos(1.5t))*cos(t)*1, (1.1+.55cos(1.5t))*sin(t))', 4 * PI] };
definir('rotacion', fig => {
  const C = Object.fromEntries(Object.entries(CERRADAS).map(([k, o]) => [k, new Curva(o[1], { dominio: [0, o[2] || TAU], cerrada: true })])), P = fig.plano({ x: [-2.2, 2.2], y: [-1.75, 1.75], razon: '5 / 4', titulo: 'La curva' }), S = fig.plano({ x: [-1.75, 1.75], y: [-1.4, 1.4], razon: '5 / 4', titulo: 'Su indicatriz tangente' }), g = P.linea({ ancho: 2.6 }), T = P.flecha({ color: 'azul', tex: 't' }), p = P.punto({ tam: 8 }); S.circulo({ color: 'linea', ancho: 1.4 }).poner([0, 0], 1); const h = S.linea({ color: 'azul', ancho: 2.4 }), T2 = S.flecha({ color: 'azul' }), q = S.punto({ color: 'azul', tam: 8 });
  const L = fig.lectura('\\theta/2\\pi', { color: 'azul' }), I = fig.lectura('I=\\tfrac1{2\\pi}\\int_0^l k\\,ds', { formato: x => numero(Math.round(x * 1000) / 1000, 0) }); fig.opciones('cual', { lista: Object.entries(CERRADAS).map(([k, o]) => [k, o[0]]) }); fig.deslizador('t', { texto: 'recorrer', max: 1, valor: .3, color: 'azul', formato: x => Math.round(100 * x) + ' %', anim: { dur: 12 } }); let u, A;
  fig.al(({ cual, t }) => { const c = C[cual], N = 1200, Tm = c.dominio[1]; if (u !== cual) { u = cual; g.puntos(c.puntos(800)); const { v } = c.lote(lin(0, Tm, N + 1), true); A = [Math.atan2(v[1], v[0])]; for (let i = 0; i < N; i++) { const x = v[3 * i], y = v[3 * i + 1], X = v[3 * i + 3], Y = v[3 * i + 4]; A.push(A[i] + Math.atan2(x * Y - y * X, x * X + y * Y)); } I.poner(c.indiceRotacion()); }
    const [z, d] = c.jet(t * Tm, 1), e = unit(d); p.poner(z); T.poner(z, por(.75, e)); T2.poner([0, 0], e); q.poner(e); const n = Math.round(t * N), r = []; for (let i = 0; i <= n; i += 3) { const w = 1.07 + .19 * (A[i] - A[0]) / TAU; r.push([w * Math.cos(A[i]), w * Math.sin(A[i])]); } h.puntos(r); L.poner((A[n] - A[0]) / TAU); });
});
definir('vertices', fig => {
  const C = { e: ['Elipse', new Curva('((1+.75m)cos(t), sin(t))', { dominio: [0, TAU], params: { m: .7 }, cerrada: true })], h: ['Huevo', new Curva('(1.35cos(t)+.28m*cos(2t), sin(t)+.1m*sin(2t))', { dominio: [0, TAU], params: { m: .7 }, cerrada: true })], s: ['Tres puntas', new Curva('(1.25cos(t)+.13m*cos(2t), 1.25sin(t)-.13m*sin(2t))', { dominio: [0, TAU], params: { m: .7 }, cerrada: true })] };
  const P = fig.plano({ x: [-2.3, 2.3], y: [-1.9, 1.9], razon: '5 / 4' }), G = fig.plano({ x: [0, 1], y: [0, 1], grafica: true, nombres: ['s', 'k'], razon: '5 / 4' }), ev = P.linea({ color: 'ocre', ancho: 1.7 }), g = P.linea({ ancho: 2.8 }), vs = P.punto({ color: 'rojo', tam: 10 }), p = P.punto({ tam: 8 }), k = G.linea({ ancho: 2.2 }), ks = G.punto({ color: 'rojo', tam: 9 }), q = G.punto({ tam: 8 });
  const N = fig.lectura('\\text{vértices}', { color: 'rojo', d: 0 }); fig.opciones('cual', { lista: Object.entries(C).map(([a, o]) => [a, o[0]]) }); fig.deslizador('m', { texto: 'deformar', min: .05, max: 1, valor: .7 }); fig.deslizador('t', { texto: 'recorrer', max: TAU, valor: .6, formato: () => '', anim: { dur: 11 } }); fig.casilla('e', { texto: 'evoluta', valor: true, color: 'ocre' });
  fig.al(v => { const c = C[v.cual][1].poner({ m: v.m }), L = c.longitud(), kk = [], e = []; for (let i = 0; i <= 480; i++) { const t = TAU * i / 480, z = c.curvaturaPlana(t); kk.push([c.arco(Math.min(t, TAU)), z.k]); e.push(c.evoluta(t)); } const M = Math.max(...kk.map(x => x[1])), m = Math.min(...kk.map(x => x[1])); G.ventana([0, L], [Math.min(0, m * 1.2), M * 1.12]); g.puntos(c.puntos(500)); ev.puntos(e); ev.ver(v.e); k.puntos(kk); const z = ceros(t => c.curvaturaPlana(t).dk, .0123, TAU + .0123, 720).map(t => t % TAU); vs.poner(z.map(t => c.en(t))); ks.poner(z.map(t => [c.arco(t), c.curvaturaPlana(t).k])); N.poner(String(z.length)); p.poner(c.en(v.t)); q.poner([c.arco(v.t), c.curvaturaPlana(v.t).k]); });
});
definir('crofton', fig => {
  const c = new Curva('(1.35cos(t)+.2cos(2t), .75sin(2t)+.4sin(t)+.15cos(3t))', { dominio: [.25, 5.5] }), l = c.longitud(), R = 1.9, P = fig.plano({ x: [-2.9, 2.9], y: [-2, 2], razon: '16 / 11' }), ci = P.circulo({ color: 'linea', ancho: 1.2, raya: [5, 4] }).poner([0, 0], R), rec = P.linea({ color: 'azul', ancho: 1, alfa: .5 }), g = P.linea({ ancho: 3 }), x = P.punto({ color: 'rojo', tam: 6, aro: false }), M = 900, W = c.puntos(M); g.puntos(W); void ci;
  const Ln = fig.lectura('\\text{rectas}', { d: 0 }), Lc = fig.lectura('\\textstyle\\sum n', { d: 0, color: 'rojo' }), Le = fig.lectura('\\hat{l}', { color: 'azul' }), Ll = fig.lectura('l'), Lp = fig.lectura('\\text{error}', { formato: v => v === null ? '—' : numero(100 * v, 1) + ' %' }); let r = azar(20), N = 0, S = 0, ult = [], pts = [];
  const cortes = (th, p) => { const a = Math.cos(th), b = Math.sin(th), z = []; let f0 = a * W[0] + b * W[1] - p; for (let i = 1; i < M; i++) { const f = a * W[3 * i] + b * W[3 * i + 1] - p; if (f0 * f < 0) { const t = f0 / (f0 - f), j = 3 * i; z.push([W[j - 3] + t * (W[j] - W[j - 3]), W[j - 2] + t * (W[j + 1] - W[j - 2])]); } f0 = f; } return z; };
  const recta = (th, p) => { const a = Math.cos(th), b = Math.sin(th), h = Math.sqrt(Math.max(0, R * R - p * p)); return [[a * p - b * h, b * p + a * h], [a * p + b * h, b * p - a * h], null]; };
  const lanzar = n => { if (fig.v.m === 'r') { N = S = 0; ult = []; pts = []; } for (let i = 0; i < n; i++) { const th = PI * r(), p = R * (2 * r() - 1), z = cortes(th, p); N++; S += z.length; ult.push(recta(th, p)); pts.push(z); if (ult.length > 70) { ult.shift(); pts.shift(); } } fig.cambiar(); };
  fig.opciones('m', { lista: [['a', 'Rectas al azar'], ['r', 'Rejilla de paralelas']] }); fig.boton('Lanzar 1', () => lanzar(1)); fig.boton('Lanzar 100', () => lanzar(100)); fig.boton('Lanzar 5000', () => lanzar(5000)); fig.boton('Empezar de nuevo', () => { N = S = 0; ult = []; pts = []; r = azar(Math.random() * 1e9 | 0); fig.cambiar(); }); const sep = fig.deslizador('d', { texto: 'separación', min: .06, max: .6, valor: .3 }); const btns = fig.nodo.querySelectorAll('.fig-boton'); let u = 'a'; lanzar(25);
  fig.al(({ m, d }) => { sep.ver(m === 'r'); btns.forEach(b => b.hidden = m === 'r'); if (u !== m) { u = m; N = S = 0; ult = []; pts = []; }
    if (m === 'r') { N = S = 0; ult = []; pts = []; for (let j = 0; j < 4; j++) for (let p = -Math.floor(R / d) * d; p <= R; p += d) { const z = cortes(j * PI / 4, p); N++; S += z.length; ult.push(recta(j * PI / 4, p)); pts.push(z); } }
    rec.puntos(ult.flat()); x.poner(pts.flat()); const e = m === 'r' ? S * d * PI / 8 : N ? PI * R * S / N : null; Ln.poner(String(N)); Lc.poner(String(S)); Le.poner(e); Ll.poner(l); Lp.poner(e ? Math.abs(e - l) / l : null); });
});

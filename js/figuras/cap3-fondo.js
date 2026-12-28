// Figura de las preguntas de fondo del capítulo 3: los puntos de una superficie cerrada con una normal dada, contados con el signo de K.
import { definir } from '../escena/figura.js';
import { Superficie } from '../motor/superficies.js';
import { Implicita } from '../motor/implicitas.js';
import { indices } from '../motor/superficies.js';
import { Cerrada, esferaF, toroF, dobleF, bulto, silla } from '../motor/grado.js';
import { por, resta, mas, cruz, unit, punto as esc, norma, ortogonal, acotar, TAU } from '../motor/vec.js';
import { T as tr } from '../idioma/idioma.js';
import { PI } from './comun.js';

// ---------- 3-3: el grado de la aplicación de Gauss ----------
const malla = (f, D, nu, nv) => ({ pos: new Superficie(f, { u: D[0], v: D[1] }).malla(nu, nv).pos, idx: indices(nu, nv) }), DV = [.62, .028], CEN = unit([1, -.55, .3]);
/** g: género; base: malla de la superficie sin deformar; nu: dirección con la que se abre. */
const CERRADAS = {
  esfera: { n: 'Esfera', g: 0, F: esferaF, W: bulto(-.72, CEN, [1.9, 1.9, 4.2]), e: CEN, base: () => malla('(sin(u) cos(v), sin(u) sin(v), cos(u))', [[0, PI], [0, TAU]], 72, 108), r: 1.35, nu: unit([1, -.42, .42]) },
  toro: { n: 'Toro', g: 1, F: toroF(1.25, .55), W: silla(.17), e: [0, 0, 1], base: () => malla('((5/4 + 11/20 cos(u)) cos(v), (5/4 + 11/20 cos(u)) sin(v), 11/20 sin(u))', [[0, TAU], [0, TAU]], 60, 120), r: 2, el: .55, nu: unit([.12, -.3, 1]) },
  doble: { n: 'Género dos', g: 2, F: dobleF(...DV), W: silla(.36), e: [0, 0, 1], base: () => new Implicita(`(x^2 - x^4 - y^2)^2 + ${DV[0]} z^2 - ${DV[1]}`, { caja: [[-1.12, 1.12], [-.7, .7], [-.25, .25]] }).malla(0, 40), r: 1.2, h0: .45, k: .12, az: -1.15, el: .85, nu: unit([.2, -.45, .85]) }
};
definir('grado', fig => {
  let E, F; const gira = o => c => { o().cam.az = c.az; o().cam.el = c.el; o().marcar(); }; E = fig.espacio({ radio: 1.4, razon: '1 / 1', ancho: '56%', titulo: 'S', tituloTeX: true, alGirar: gira(() => F) }); F = fig.espacio({ radio: 1.4, razon: '1 / 1', ancho: '42%', titulo: 'S^2', tituloTeX: true, alGirar: gira(() => E) });
  const s = E.superficie({ escalar: true, borde: 0, fuerza: .55 }), pc = E.linea({ color: 'ocre', ancho: 2.4, capa: 1.2, oculta: .25 }), mp = E.punto({ color: 'rojo', tam: 11 }), mm = E.punto({ color: 'azul', tam: 11 }), op = E.punto({ color: 'rojo', tam: 7 }), om = E.punto({ color: 'azul', tam: 7 }), fl = Array.from({ length: 9 }, () => E.flecha({ color: 'verde', ancho: 2.2, cabeza: 11 }));
  const es = F.superficie({ alfa: .22, lineas: [PI / 6, PI / 6], fuerza: .3, borde: 0 }).desde(new Superficie('(sin(u) cos(v), sin(u) sin(v), cos(u))', { u: [0, PI], v: [0, TAU], cierraV: true }), 48, 72), nc = F.linea({ color: 'ocre', ancho: 2.4, capa: 1.2, oculta: .4 }), fn = F.flecha({ color: 'verde', tex: '\\nu' }), pn = F.punto({ tam: 9 });
  fig.formula('\\deg N=\\sum_{N(p)=\\nu}\\sgn K(p)'); const Lp = fig.lectura('\\#\\{N=\\nu,\\ K>0\\}', { d: 0, color: 'rojo' }), Lm = fig.lectura('\\#\\{N=\\nu,\\ K<0\\}', { d: 0, color: 'azul' }), Ls = fig.lectura('\\text{suma}', { d: 0 }), Lh = fig.lectura('\\text{máx}-\\text{sillas}+\\text{mín}', { d: 0 });
  fig.opciones('s', { lista: Object.entries(CERRADAS).map(([k, o]) => [k, o.n]) }); fig.deslizador('h', { texto: 'deformar la superficie', min: 0, max: 1, valor: 1, anim: { dur: 7, modo: 'vaiven' } }); fig.casilla('m', { texto: 'marcar también los puntos con N = −ν' }); const nota = fig.nota(), hechas = {}; let u, o, S, nu, h, A, B, curva;
  const pon = (t, f) => { nu = [Math.sin(t) * Math.cos(f), Math.sin(t) * Math.sin(f), Math.cos(t)]; fig.cambiar(); };
  F.asaEn(es, () => nu, pon, { etiqueta: 'Dirección ν', teclado: (x, y) => pon(acotar(Math.acos(acotar(nu[2], -1, 1)) + .06 * y, .02, PI - .02), Math.atan2(nu[1], nu[0]) + .06 * x) });
  fig.al(v => {
    if (u !== v.s) { u = v.s; o = CERRADAS[u]; S = hechas[u] ||= new Cerrada({ F: o.F, W: o.W, e: o.e, base: o.base() }); nu = o.nu.slice(); h = null; for (const V of [E, F]) { Object.assign(V.cam, { az: o.az ?? -.9, el: o.el ?? .42, zoom: 1 }); Object.assign(V.inicial, V.cam); } E.cam.radio = E.inicial.radio = o.r; }
    if (h !== v.h) { h = v.h; S.poner((o.h0 || 0) + (1 - (o.h0 || 0)) * h); curva = S.parabolica(); pc.puntos(curva.P); nc.puntos(curva.N); S.m = { pos: S.pos, nor: S.nor, idx: S.idx, uv: new Float32Array(2 * S.n), esc: Float32Array.from(S.cur, k => .62 * Math.tanh((o.k || 1.2) * k)) }; }
    for (let i = 0; i < S.n; i++) S.m.uv[2 * i] = S.pos[3 * i] * nu[0] + S.pos[3 * i + 1] * nu[1] + S.pos[3 * i + 2] * nu[2]; s.malla(S.m); s.poner({ lineas: [o.r / 9, 0], origen: [o.r / 18, 0] });
    A = S.con(nu); const malo = A.length > 9 || A.some(p => Math.abs(p.K) < 1e-5), mas1 = A.filter(p => p.K > 0), men = A.filter(p => p.K < 0); B = v.m ? S.con(por(-1, nu)) : []; const b1 = B.filter(p => p.K > 0), b2 = B.filter(p => p.K < 0), P = (x, L) => { x.poner(L.map(p => p.p)); x.ver(L.length > 0 && !malo); };
    P(mp, mas1); P(mm, men); P(op, b1); P(om, b2); fl.forEach((f, i) => { const p = malo ? null : A[i]; f.ver(!!p); if (p) f.poner(p.p, por(.36 * o.r, nu)); }); fn.poner([0, 0, 0], nu); pn.poner(nu);
    Lp.poner(malo ? '—' : mas1.length); Lm.poner(malo ? '—' : men.length); Ls.poner(malo ? '—' : mas1.length - men.length); Lh.ver(v.m); Lh.poner(malo ? '—' : mas1.length + b1.length - men.length - b2.length);
    nota.poner(malo ? 'Toda una curva de puntos tiene esta normal: <i>ν</i> es un valor crítico de <i>N</i>. Mueve <i>ν</i> o deforma la superficie.' : v.m ? 'Las curvas grabadas son curvas de nivel de la altura en la dirección de <i>ν</i>. Alrededor de los puntos rojos se cierran, y en los azules se cruzan.'
      : u === 'esfera' && h === 0 ? 'En la esfera unidad <i>N</i> es la identidad, y cada normal aparece una sola vez.' : u === 'toro' && h === 0 ? 'En el toro de revolución, la curva <i>K</i> = 0 son dos paralelos, y <i>N</i> lleva cada uno a un solo punto de la esfera.' : tr`Puntos con normal ν: ${A.length}. Lleva <i>ν</i> al otro lado de la curva ocre. ¿Cuántos aparecen o desaparecen, y con qué signos?`);
  });
  /** Puntos de la superficie a distancia r (en la superficie sin deformar) del punto marcado p. */
  const cerca = (p, r) => { const n = unit(S.F(p.q).g), a = ortogonal(n), b = cruz(n, a); return Array.from({ length: 24 }, (_, i) => S.imagen(S.pega(mas(mas(p.q, r * Math.cos(TAU * i / 24), a), r * Math.sin(TAU * i / 24), b)))); };
  const suma = L => L.reduce((s, p) => s + Math.sign(p.K), 0), raro = () => A.length > 9 || A.some(p => Math.abs(p.K) < 1e-5);
  fig.propiedad('en los puntos marcados ν es normal a la superficie', () => raro() ? 0 : Math.max(0, ...[...A, ...B].map(p => Math.max(...cerca(p, 1e-4).map((x, i, L) => Math.abs(esc(resta(x, L[(i + 12) % 24]), nu)) / norma(resta(x, L[(i + 12) % 24])))))), 1e-5)
    .propiedad('rojo: la altura es máxima o mínima; azul: hay una silla', () => { if (raro()) return 0; let e = 0; for (const p of [...A, ...B]) { if (Math.abs(p.K) < .02) continue; const d = cerca(p, 1e-3).map(x => esc(resta(x, p.p), nu)), a = Math.min(...d), b = Math.max(...d); if ((p.K > 0) !== (a * b > 0)) e = 1; } return e; })
    .propiedad('la suma no depende de ν ni de la deformación: es 1 − g', () => raro() ? 0 : suma(A) - (1 - o.g))
    .propiedad('máximos − sillas + mínimos = 2 − 2g', () => { if (raro()) return 0; const C = S.con(por(-1, nu)); return C.some(p => Math.abs(p.K) < 1e-5) || C.length > 9 ? 0 : suma(A) + suma(C) - (2 - 2 * o.g); })
    .propiedad('el punto más alto y el más bajo están entre los marcados', () => { if (raro()) return 0; let a = -9, b = 9; for (let i = 0; i < S.n; i++) { const x = S.m.uv[2 * i]; a = Math.max(a, x); b = Math.min(b, x); } const H = [...A, ...S.con(por(-1, nu))].filter(p => p.K > 0).map(p => esc(p.p, nu)); return Math.max(0, a - Math.max(...H), Math.min(...H) - b); }, 1e-6)
    .propiedad('la curva ocre está en K = 0, y a la derecha está su imagen', () => { let e = 0; curva.S.forEach((q, i) => { if (q && i % 7 === 0) e = Math.max(e, Math.abs(S.K(q)) * (o.k || 1), norma(resta(unit(S.normal(q)), curva.N[i]))); }); return e; }, .03);
});

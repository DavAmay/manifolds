// Figuras de las preguntas de fondo del capítulo 4.
import { definir } from '../escena/figura.js';
import { numero } from '../escena/vista.js';
import { Superficie } from '../motor/superficies.js';
import { resta, por, mas, cruz, unit, punto as esc, norma, ortogonal, acotar, TAU } from '../motor/vec.js';
import { cx, aEsfera, deEsfera, actua, prod, determinante, traza, dosFijos, unFijo, factor, mayorFactor } from '../motor/moebius.js';
import { PI, circulo } from './comun.js';

const geo = (a, f) => [Math.cos(f) * Math.cos(a), Math.cos(f) * Math.sin(a), Math.sin(f)], complejo = x => numero(x[0], 3) + (Math.abs(x[1]) < 5e-4 ? '' : (x[1] < 0 ? ' − ' : ' + ') + numero(Math.abs(x[1]), 3) + ' i');

// ---------- subgrupos de un parámetro de aplicaciones conformes de la esfera ----------
const MOEB = {
  eli: { n: 'Elíptica', s: t => [0, t], nota: 'Las trayectorias son circunferencias. Es un giro de la esfera solo si los dos puntos fijos son antípodas; entonces <i>λ</i> = 1 en todas partes.' },
  hip: { n: 'Hiperbólica', s: t => [t / 3, 0], nota: 'Todo punto distinto de <i>q</i> avanza hacia <i>p</i> por un arco de circunferencia que va de <i>q</i> a <i>p</i>.' },
  lox: { n: 'Loxodrómica', s: t => [t / 3, t], nota: 'Avanza y gira a la vez. Si <i>p</i> y <i>q</i> son antípodas, las trayectorias son loxodromas.' },
  par: { n: 'Parabólica', s: t => [.32 * t, 0], uno: true, nota: 'Un solo punto fijo. Las trayectorias son circunferencias tangentes en él.' }
};
definir('grupo-conforme', fig => {
  const E = fig.espacio({ radio: 1.12, razon: '1 / 1', ancho: '49%', el: .35 }), W = 3.2, U = fig.plano({ x: [-W, W], y: [-W, W], razon: '1 / 1', ancho: '49%', ejes: true, marcas: false }), s = E.superficie({ lineas: [PI / 6, PI / 6] }).desde(new Superficie('(cos(v) cos(u), cos(v) sin(u), sin(v))', { u: [-PI, PI], v: [-PI / 2, PI / 2], cierraU: true }), 96, 48);
  const cE = E.linea({ color: 'ocre', ancho: 1.7, oculta: .14, capa: 1.2 }), cU = U.linea({ color: 'ocre', ancho: 1.6 }), tE = E.linea({ color: 'azul', ancho: 1.5, oculta: .18, capa: 1.1 }), tU = U.linea({ color: 'azul', ancho: 1.2, alfa: .75 }), pE = E.punto({ tex: 'p', color: 'rojo' }), qE = E.punto({ tex: 'q', color: 'verde' }), pU = U.punto({ tex: 'p', color: 'rojo' }), qU = U.punto({ tex: 'q', color: 'verde' });
  const Lt = fig.lectura('\\operatorname{tr}M', { formato: complejo }), Lm = fig.lectura('\\text{mayor factor }\\lambda'), Ln = fig.lectura('\\text{menor factor }\\lambda'); fig.opciones('c', { lista: Object.entries(MOEB).map(([k, o]) => [k, o.n]) }); fig.deslizador('t', { tex: 't', min: 0, max: TAU, valor: 1.1, anim: { dur: 12, modo: 'ciclo' } }); const nota = fig.nota(); let P = geo(.5, .75), Q = geo(-.9, -.35), M, o, T, hecho;
  const hace = t => o.uno ? unFijo(P, o.s(t)) : dosFijos(P, Q, o.s(t)), lleva = (M, x) => aEsfera(actua(M, deEsfera(x))), mapa = x => { const h = 1 - x[2]; return h < 1e-9 ? null : [x[0] / h, x[1] / h]; };
  /** Curva de la esfera vista en el plano: se corta donde se aleja demasiado. */
  const enPlano = L => { const R = []; for (const x of L) { const z = x && mapa(x); R.push(z && Math.hypot(...z) < 14 ? z : null); } return R; };
  const pon = (k, a, f) => { const x = geo(a, acotar(f, -1.5, 1.5)), y = k ? P : Q; if (norma(resta(x, y)) < .25) return; if (k) Q = x; else P = x; if (norma(resta(P, por(-1, Q))) < .07) k ? Q = por(-1, P) : P = por(-1, Q); fig.cambiar(); };
  [0, 1].forEach(k => E.asaEn(s, () => k ? (o && o.uno ? null : Q) : P, (a, b) => pon(k, a, b), { etiqueta: k ? 'Punto fijo q' : 'Punto fijo p', teclado: (x, y) => { const z = k ? Q : P; pon(k, Math.atan2(z[1], z[0]) + x * .06, Math.asin(acotar(z[2], -1, 1)) + y * .06); } }));
  const centros = []; for (const f of [-1.05, -.52, 0, .52, 1.05]) { const n = Math.abs(f) > 1 ? 5 : 10; for (let i = 0; i < n; i++) centros.push(geo(TAU * (i + .5 * (f > 0)) / n, f)); } const discos = centros.map(x => { const a = ortogonal(x); return circulo(por(Math.cos(.12), x), por(Math.sin(.12), a), por(Math.sin(.12), cruz(x, a)), 48); });
  fig.al(v => {
    o = MOEB[v.c]; M = hace(v.t); const C = []; for (const D of discos) { for (const x of D) C.push(lleva(M, x)); C.push(null); } cE.puntos(C.map(x => x && por(1.003, x))); cU.puntos(enPlano(C));
    // trayectorias: solo dependen de los puntos fijos y del tipo. En la coordenada en la que p = ∞ y q = 0 salen de puntos repartidos por igual
    const clave = [v.c, ...P, ...Q].join(); if (clave !== hecho) { hecho = clave; T = []; const c = resta(P, por(-1, Q)), x0 = o.uno ? por(-1, P) : norma(c) < 1e-6 ? ortogonal(P) : unit(c), N = v.c === 'par' ? 9 : 8, n = v.c === 'lox' ? 300 : 90;
      for (let i = 0; i < N; i++) { const h = i - (N - 1) / 2, x = lleva(o.uno ? unFijo(P, [0, .8 * h]) : dosFijos(P, Q, v.c === 'eli' ? [.62 * h, 0] : [0, TAU * i / N]), x0); for (let j = -n; j <= n; j++) { const w = j / n; T.push(lleva(hace(v.c === 'eli' ? PI * w : o.uno ? 9 * Math.tan(.4975 * PI * w) : 22 * w), x)); } T.push(null); } }
    tE.puntos(T.map(x => x && por(1.002, x))); tU.puntos(enPlano(T)); pE.poner(P); qE.poner(Q); qE.ver(!o.uno); const p2 = mapa(P), q2 = mapa(Q), cabe = z => z && Math.hypot(...z) < 1.4 * W; pU.ver(cabe(p2)); if (cabe(p2)) pU.poner(p2); qU.ver(!o.uno && cabe(q2)); if (cabe(q2)) qU.poner(q2); const g = mayorFactor(M); Lt.poner(traza(M)); Lm.poner(g); Ln.poner(1 / g); nota.poner(o.nota);
  });
  fig.propiedad('la imagen de un círculo es una circunferencia', () => { let m = 0; for (const D of discos) { const L = D.map(x => lleva(M, x)), n = unit(cruz(resta(L[16], L[0]), resta(L[32], L[0]))); for (const x of L) m = Math.max(m, Math.abs(esc(n, resta(x, L[0])))); } return m; }, 1e-9).propiedad('p y q son fijos y el determinante es 1', () => norma(resta(lleva(M, P), P)) + (o.uno ? 0 : norma(resta(lleva(M, Q), Q))) + Math.hypot(...cx.resta(determinante(M), [1, 0])), 1e-9)
    .propiedad('es un grupo de un parámetro: M(t) M(t) = M(2t)', () => { const A = prod(M, M), B = hace(2 * fig.v.t), k = Math.max(1, ...B.map(z => Math.hypot(...z))); return Math.max(...A.map((z, i) => Math.hypot(...cx.resta(z, B[i])))) / k; }, 1e-9)
    .propiedad('es conforme: el factor no depende de la dirección', () => { let m = 0; for (const x of centros.slice(0, 12)) { const a = ortogonal(x), b = cruz(x, a), h = 1e-5, l = factor(M, x); for (const d of [a, b, unit(mas(a, .7, b))]) { const y = norma(resta(lleva(M, unit(mas(x, h, d))), lleva(M, unit(mas(x, -h, d))))) / (2 * h); m = Math.max(m, Math.abs(y / l - 1)); } } return m; }, 1e-6);
});

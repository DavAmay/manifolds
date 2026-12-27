// Portada y prueba del modelo: deformación isométrica helicoide <-> catenoide.
import { definir, pi, quieto } from '../escena/figura.js';
import { Superficie } from '../motor/superficies.js';

export const helicatenoide = () => new Superficie(
  '(cos(t) sinh(v) sin(u) + sin(t) cosh(v) cos(u), -cos(t) sinh(v) cos(u) + sin(t) cosh(v) sin(u), cos(t) u + sin(t) v)',
  { u: [-Math.PI, Math.PI], v: [-1.35, 1.35], params: { t: 0 } });

definir('deformacion', fig => {
  const S = helicatenoide(), E = fig.espacio({ radio: 3.95, az: -.7, el: .33, razon: '16 / 11' }), s = E.superficie({ lineas: [Math.PI / 12, .225] });
  fig.formula('\\x_{\\azul \\theta}(u,v)=\\cos \\azul \\theta\\,(\\sinh v\\sin u,\\,-\\sinh v\\cos u,\\,u)+\\sin \\azul \\theta\\,(\\cosh v\\cos u,\\,\\cosh v\\sin u,\\,v)');
  const lE = fig.lectura('E'), lF = fig.lectura('F'), lG = fig.lectura('G'), lH = fig.lectura('H');
  fig.deslizador('t', { tex: '\\theta', max: Math.PI / 2, valor: .5, color: 'azul', formato: pi(), anim: { dur: 7, modo: 'vaiven' } });
  fig.al(v => { S.poner({ t: v.t }); s.desde(S, 96, 40); const p = S.en(.7, .6); lE.poner(p.E); lF.poner(p.F); lG.poner(p.G); lH.poner(p.H); });
  fig.propiedad('E, F y G no dependen de θ', () => { let e = 0; for (const [u, w] of [[.7, .6], [-2, -1.1], [1.4, 0]]) { const z = S.en(u, w), c = Math.cosh(w) ** 2; e = Math.max(e, Math.abs(z.E - c), Math.abs(z.F), Math.abs(z.G - c)); } return e; }).propiedad('H = 0 y K no cambia', () => { let e = 0; for (const [u, w] of [[.7, .6], [-2, -1.1], [1.4, 0]]) { const z = S.en(u, w); e = Math.max(e, Math.abs(z.H), Math.abs(z.K + Math.cosh(w) ** -4)); } return e; });
});
definir('portada', fig => {
  const S = helicatenoide(), E = fig.espacio({ radio: 3.7, az: -.7, el: .3, razon: 'auto', fondo: 'bermellon' }), s = E.superficie({ lineas: [Math.PI / 12, .225] });
  let t0 = null, f = 1.1; const paso = t => { if (!quieto()) { if (t0 !== null) { const d = Math.min(.05, (t - t0) / 1000); f += d * .22; E.cam.az += d * .1; } t0 = t; fig.v.t = Math.PI / 4 * (1 - Math.cos(f)); fig.cambio = true; } };
  fig.v.t = Math.PI / 4 * (1 - Math.cos(f)); const base = fig.cuadro.bind(fig); fig.cuadro = t => { paso(t); base(t); if (fig.visible && !quieto() && !document.hidden) fig.pedir(); };
  fig.al(v => { S.poner({ t: v.t }); s.desde(S, 96, 40); });
  fig.propiedad('E, F y G no dependen de θ, y H = 0', () => { const z = S.en(.7, .6), c = Math.cosh(.6) ** 2; return Math.abs(z.E - c) + Math.abs(z.F) + Math.abs(z.G - c) + Math.abs(z.H); });
});

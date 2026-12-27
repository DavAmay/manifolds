// Colores de las figuras, leídos de las variables CSS del tema activo.
const NOMBRES = ['fondo', 'tinta', 'tenue', 'linea', 'azul', 'rojo', 'verde', 'ocre', 'yeso', 'yeso-dorso', 'yeso-sombra', 'grabado', 'bermellon'];
let actual = null;
const oyentes = new Set();
function rgb(css) {
  const m = /^#([0-9a-f]{6})$/i.exec(css.trim());
  if (m) { const n = parseInt(m[1], 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
  const q = /rgba?\(([^)]+)\)/.exec(css); if (q) return q[1].trim().split(/[ ,/]+/).slice(0, 3).map(x => parseFloat(x) / 255);
  const w = /color\(srgb ([^)]+)\)/.exec(css); if (w) return w[1].trim().split(/[ /]+/).slice(0, 3).map(parseFloat);
  return [.5, .5, .5];
}
export function paleta() {
  if (actual) return actual;
  // las variables usan light-dark(): se resuelven a rgb() pintando una sonda invisible
  const sonda = document.createElement('i'); sonda.style.cssText = 'position:absolute;visibility:hidden'; document.body.append(sonda);
  const p = { css: {}, gl: {} };
  for (const n of NOMBRES) { sonda.style.color = `var(--fig-${n}, #808080)`; const c = getComputedStyle(sonda).color; p.css[n] = c; p.gl[n] = rgb(c); }
  sonda.remove(); return actual = p;
}
export function refrescarPaleta() { actual = null; oyentes.forEach(f => f()); }
export const alCambiarPaleta = f => { oyentes.add(f); return () => oyentes.delete(f); };
export const colorGL = c => Array.isArray(c) ? c : paleta().gl[c] || rgb(c);
export const colorCSS = (c, a = 1) => { const [r, g, b] = colorGL(c); return `rgba(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)},${a})`; };

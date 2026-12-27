// Cuadratura, raíces y ecuaciones diferenciales de uso general.
const GX = [0, 0.5384693101056831, 0.9061798459386640], GW = [0.5688888888888889, 0.4786286704993665, 0.2369268850561891];
/** Gauss-Legendre de 5 nodos en n subintervalos: exacta para polinomios de grado 9 en cada uno. */
export function integrar(f, a, b, n = 1) {
  const h = (b - a) / n / 2; let s = 0;
  for (let i = 0; i < n; i++) {
    const c = a + (2 * i + 1) * h; s += GW[0] * f(c);
    for (let q = 1; q < 3; q++) s += GW[q] * (f(c - h * GX[q]) + f(c + h * GX[q]));
  }
  return s * h;
}
export const nodosGauss = (a, b) => { const c = (a + b) / 2, h = (b - a) / 2; return [[c - h * GX[2], h * GW[2]], [c - h * GX[1], h * GW[1]], [c, h * GW[0]], [c + h * GX[1], h * GW[1]], [c + h * GX[2], h * GW[2]]]; };

/** Raíz de f en [a,b] con cambio de signo: bisección con paso de secante (Illinois). */
export function raiz(f, a, b, tol = 1e-13) {
  let fa = f(a), fb = f(b); if (fa === 0) return a; if (fb === 0) return b;
  if (fa * fb > 0) return NaN;
  let lado = 0;
  for (let i = 0; i < 200 && Math.abs(b - a) > tol * (1 + Math.abs(a)); i++) {
    const c = i % 4 === 3 ? (a + b) / 2 : (fa * b - fb * a) / (fa - fb), fc = f(c);
    if (fc === 0) return c;
    if (fc * fb > 0) { b = c; fb = fc; if (lado === -1) fa /= 2; lado = -1; } else { a = c; fa = fc; if (lado === 1) fb /= 2; lado = 1; }
  }
  return (a + b) / 2;
}
/** Ceros de f en [a,b] detectados por cambio de signo en una partición de n puntos. */
export function ceros(f, a, b, n = 400) {
  const z = []; let x0 = a, f0 = f(a);
  for (let i = 1; i <= n; i++) { const x1 = a + (b - a) * i / n, f1 = f(x1); if (f0 === 0) z.push(x0); else if (f0 * f1 < 0) z.push(raiz(f, x0, x1)); x0 = x1; f0 = f1; }
  return z;
}
/** Runge-Kutta 4 para y' = f(t,y), y en R^m. */
export function rk4(f, y0, t0, t1, n) {
  const h = (t1 - t0) / n; let y = y0.slice(), t = t0; const sal = [[t, y]];
  const ax = (a, k, b) => a.map((v, i) => v + k * b[i]);
  for (let i = 0; i < n; i++) {
    const a = f(t, y), b = f(t + h / 2, ax(y, h / 2, a)), c = f(t + h / 2, ax(y, h / 2, b)), d = f(t + h, ax(y, h, c));
    y = y.map((v, j) => v + h / 6 * (a[j] + 2 * b[j] + 2 * c[j] + d[j])); t = t0 + (i + 1) * h; sal.push([t, y]);
  }
  return sal;
}
export const lin = (a, b, n) => { const r = new Float64Array(n); for (let i = 0; i < n; i++) r[i] = n === 1 ? a : a + (b - a) * i / (n - 1); return r; };
/** Generador reproducible (mulberry32), para que los experimentos se puedan repetir. */
export const azar = semilla => () => { semilla = semilla + 0x6D2B79F5 | 0; let t = Math.imul(semilla ^ semilla >>> 15, 1 | semilla); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

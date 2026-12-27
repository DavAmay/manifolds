// Vectores de R^3 como arreglos cortos, y rotaciones.
export const v3 = (x = 0, y = 0, z = 0) => [x, y, z];
export const suma = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const por = (k, a) => [k * a[0], k * a[1], k * a[2]];
export const mas = (a, k, b) => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]]; // a + k b
export const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norma = a => Math.hypot(a[0], a[1], a[2]);
export const unit = a => { const n = norma(a); return n > 0 ? [a[0] / n, a[1] / n, a[2] / n] : [0, 0, 0]; };
export const det = (a, b, c) => punto(cruz(a, b), c);
export const mezcla = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const dist = (a, b) => norma(resta(a, b));
/** Un vector unitario ortogonal a a. */
export const ortogonal = a => unit(Math.abs(a[0]) < 0.6 * norma(a) ? cruz(a, [1, 0, 0]) : cruz(a, [0, 1, 0]));
/** Rotación de ángulo w alrededor del eje unitario e aplicada a x (Rodrigues). */
export const rotar = (x, e, w) => {
  const c = Math.cos(w), s = Math.sin(w), k = punto(e, x) * (1 - c), q = cruz(e, x);
  return [x[0] * c + q[0] * s + e[0] * k, x[1] * c + q[1] * s + e[1] * k, x[2] * c + q[2] * s + e[2] * k];
};
export const acotar = (x, a, b) => Math.min(b, Math.max(a, x));
export const TAU = 2 * Math.PI;

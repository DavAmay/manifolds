// Superficies poliédricas: caras, defecto de cada vértice y estrella de un vértice extendida en el plano.
import { cruz, punto, resta, unit, norma, por } from './vec.js';

const TAU = 2 * Math.PI, F = (1 + Math.sqrt(5)) / 2;
/** Caras de un poliedro convexo que tiene el origen dentro, a partir de sus vértices. Cada cara va en sentido positivo vista desde fuera. */
export function convexo(V) {
  const C = new Map(), n = V.length; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
    let m = cruz(resta(V[j], V[i]), resta(V[k], V[i])); if (norma(m) < 1e-9) continue; m = unit(m); let h = punto(m, V[i]); if (h < 0) { m = por(-1, m); h = -h; } if (V.some(p => punto(m, p) > h + 1e-9)) continue;
    const L = []; V.forEach((p, q) => { if (Math.abs(punto(m, p) - h) < 1e-9) L.push(q); }); const c = L.join(); if (C.has(c)) continue; const o = por(h, m), a = unit(resta(V[L[0]], o)), b = cruz(m, a); C.set(c, L.sort((p, q) => { const f = r => { const d = resta(V[r], o); return Math.atan2(punto(d, b), punto(d, a)); }; return f(p) - f(q); }));
  }
  return { V, C: [...C.values()] };
}
/** Superficie que limita una unión de cubos unidad. */
export function cubos(L) {
  const dentro = new Set(L.map(String)), V = [], C = [], donde = new Map(), id = p => { const k = String(p); if (!donde.has(k)) { donde.set(k, V.length); V.push(p); } return donde.get(k); };
  for (const c of L) for (let e = 0; e < 3; e++) for (const s of [0, 1]) { const w = c.slice(); w[e] += s ? 1 : -1; if (dentro.has(String(w))) continue; const a = (e + 1) % 3, b = (e + 2) % 3, q = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([x, y]) => { const p = c.slice(); p[e] += s; p[a] += x; p[b] += y; return id(p); }); C.push(s ? q : q.reverse()); }
  const m = [0, 1, 2].map(j => (Math.min(...V.map(p => p[j])) + Math.max(...V.map(p => p[j]))) / 2); return { V: V.map(p => resta(p, m)), C };
}
const signos = v => [[...v]].concat(v.flatMap((x, i) => x ? [i] : []).reduce((L, i) => L.flatMap(w => { const z = w.slice(); z[i] = -z[i]; return [w, z]; }), [[...v]]).slice(1)), gira = v => [v, [v[1], v[2], v[0]], [v[2], v[0], v[1]]];
export const POLIEDROS = {
  tetraedro: () => convexo([[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]]),
  cubo: () => convexo(signos([1, 1, 1])),
  octaedro: () => convexo(gira([1, 0, 0]).flatMap(signos)),
  icosaedro: () => convexo(gira([0, 1, F]).flatMap(signos)),
  dodecaedro: () => convexo([...signos([1, 1, 1]), ...gira([0, 1 / F, F]).flatMap(signos)]),
  hueco: () => { const L = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 2; k++) if (i !== 1 || j !== 1 || !k) L.push([i, j, k]); return cubos(L); },
  marco: () => { const L = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (i !== 1 || j !== 1) L.push([i, j, 0]); return cubos(L); },
  doble: () => { const L = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) if (i % 2 === 0 || j !== 1) L.push([i, j, 0]); return cubos(L); }
};
/** Número de aristas; cada una está en dos caras. */
export const aristas = P => { const A = new Map(); for (const c of P.C) c.forEach((a, i) => { const b = c[(i + 1) % c.length]; A.set(a < b ? a + ',' + b : b + ',' + a, [a, b]); }); return [...A.values()]; };
export const euler = P => P.V.length - aristas(P).length + P.C.length;
/** Las caras que tienen el vértice v, en sentido positivo alrededor de él. Cada una: {c: cara, a: ángulo en v, d0: ángulo donde empieza al extenderla, Q: sus vértices en el plano, con v en el origen}. */
export function estrella(P, v) {
  const L = P.C.flatMap((c, q) => { const i = c.indexOf(v), n = c.length; return i < 0 ? [] : [{ q, c, sig: c[(i + 1) % n], ant: c[(i + n - 1) % n] }]; }), R = []; let f = L[0], g = 0;
  while (R.length < L.length) {
    const o = P.V[v], e = unit(resta(P.V[f.sig], o)), w = resta(P.V[f.ant], o), n = unit(cruz(e, w)), m = cruz(n, e), a = Math.atan2(punto(w, m), punto(w, e)), co = Math.cos(g), se = Math.sin(g);
    R.push({ q: f.q, c: f.c, a, d0: g, Q: f.c.map(i => { const d = resta(P.V[i], o), x = punto(d, e), y = punto(d, m); return [co * x - se * y, se * x + co * y]; }) }); g += a; const s = f.ant; f = L.find(h => h.sig === s);
  }
  return R;
}
export const defecto = (P, v) => TAU - estrella(P, v).reduce((s, f) => s + f.a, 0);

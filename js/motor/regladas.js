// Superficies regladas x(t, v) = α(t) + v w(t) y superficies de revolución dadas por su perfil.
import { Curva } from './curvas.js';
import { integrar } from './numerico.js';
import { cruz, punto, norma, por, mas, det, unit } from './vec.js';

/** Superficie reglada. alfa y w son fórmulas en t; w no tiene por qué ser unitario. */
export class Reglada {
  constructor(alfa, w, { t = [0, 1], params = {} } = {}) { this.a = new Curva(alfa, { dominio: t, params: { ...params } }); this.w = new Curva(w, { dominio: t, params: { ...params } }); this.t = t; }
  poner(p) { this.a.poner(p); this.w.poner(p); return this; }
  /** Todo lo que depende solo de la generatriz: dirección unitaria w y su derivada, punto central β, parámetro de distribución λ.
   *  Donde w' = 0 (cilindros) no hay punto central y β y λ valen null. */
  en(t) {
    const [a, da] = this.a.jet(t, 1), [q, dq] = this.w.jet(t, 1), l = norma(q), w = por(1 / l, q), dw = por(1 / l, mas(dq, -punto(dq, w), w)), m = punto(dw, dw), s = { t, a, da, w, dw, l, beta: null, lambda: null, v0: null };
    if (m > 1e-16) { s.v0 = -punto(da, dw) / m; s.beta = mas(a, s.v0, w); s.lambda = det(da, w, dw) / m; } return s;
  }
  /** Punto a distancia (con signo) v del punto α(t), medida sobre la generatriz. */
  punto(t, v) { const s = this.en(t); return mas(s.a, v, s.w); }
  /** Normal x_t ∧ x_v en ese punto, sin normalizar: α' ∧ w + v w' ∧ w. */
  normal(t, v) { const s = this.en(t); return mas(cruz(s.da, s.w), v, cruz(s.dw, s.w)); }
  /** Curvatura de Gauss: −λ²/(λ² + r²)², con r la distancia al punto central. */
  K(t, v) { const s = this.en(t); if (s.lambda === null) return 0; const r = v - s.v0, d = s.lambda ** 2 + r * r; return d > 1e-14 ? -(s.lambda ** 2) / (d * d) : NaN; }
  malla(nt, nv, [v0, v1], [t0, t1] = this.t) {
    const n = (nt + 1) * (nv + 1), pos = new Float32Array(3 * n), nor = new Float32Array(3 * n), uv = new Float32Array(2 * n), idx = new Uint32Array(6 * nt * nv); let q = 0, z = 0;
    for (let i = 0; i <= nt; i++) { const t = t0 + (t1 - t0) * i / nt, s = this.en(t), A = cruz(s.da, s.w), B = cruz(s.dw, s.w); for (let j = 0; j <= nv; j++, q++) { const v = v0 + (v1 - v0) * j / nv; let m = mas(A, v, B); if (norma(m) < 1e-9) m = mas(A, v + 1e-4 * (v1 - v0) * (j < nv / 2 ? 1 : -1), B); m = unit(m); for (let k = 0; k < 3; k++) { pos[3 * q + k] = s.a[k] + v * s.w[k]; nor[3 * q + k] = m[k]; } uv[2 * q] = t; uv[2 * q + 1] = v; if (i < nt && j < nv) { const a = q, b = q + 1, c = q + nv + 1, d = c + 1; idx.set([a, c, d, a, d, b], z); z += 6; } } }
    return { pos, nor, uv, idx, n };
  }
}

/** Superficie de revolución con perfil (φ(v), ψ(v)) recorrido por longitud de arco: basta dar φ, φ' y φ'', porque ψ' = √(1 − φ'²). */
export class Revolucion {
  constructor({ phi, dphi, ddphi, v }) { Object.assign(this, { phi, dphi, ddphi, v }); this.u = [0, 2 * Math.PI]; this.tabla = null; }
  dpsi(v) { return Math.sqrt(Math.max(0, 1 - this.dphi(v) ** 2)); }
  /** ψ(v), con ψ = 0 en el centro del intervalo. La raíz de los extremos se integra con el cambio v = extremo ± s². */
  psi(v) {
    const [a, b] = this.v, c = (a + b) / 2, f = x => this.dpsi(x), tramo = (e, x) => { const q = Math.sqrt(Math.abs(c - e)), r = Math.sqrt(Math.abs(x - e)), sg = Math.sign(c - e); return integrar(s => 2 * s * f(e + sg * s * s), r, q, 12); };
    return v < c ? -tramo(a, Math.max(a, v)) : tramo(b, Math.min(b, v));
  }
  punto(u, v) { const r = this.phi(v); return [r * Math.cos(u), r * Math.sin(u), this.psi(v)]; }
  en(u, v) {
    const r = this.phi(v), d = this.dphi(v), dd = this.ddphi(v), z = this.dpsi(v), C = Math.cos(u), S = Math.sin(u), zz = z > 1e-9 ? -d * dd / z : 0, x = [r * C, r * S, this.psi(v)], xu = [-r * S, r * C, 0], xv = [d * C, d * S, z], N = unit([z * C, z * S, -d]); // N = x_u ∧ x_v / |…|
    const s = { u, v, x, xu, xv, xuu: [-r * C, -r * S, 0], xuv: [-d * S, d * C, 0], xvv: [dd * C, dd * S, zz], N, E: r * r, F: 0, G: 1, area: Math.abs(r) }; s.e = punto(N, s.xuu); s.f = 0; s.g = z > 1e-9 ? punto(N, s.xvv) : dd / 1e-9; s.K = -dd / r; s.H = (s.e / s.E + s.g) / 2; return s;
  }
  malla(nu, nv, [u0, u1] = this.u) {
    const n = (nu + 1) * (nv + 1), pos = new Float32Array(3 * n), nor = new Float32Array(3 * n), uv = new Float32Array(2 * n), [a, b] = this.v; let q = 0;
    for (let j = 0; j <= nv; j++) { const t = j / nv, v = a + (b - a) * (1 - Math.cos(Math.PI * t)) / 2, r = this.phi(v), d = this.dphi(v), z = this.dpsi(v), y = this.psi(v); for (let i = 0; i <= nu; i++, q++) { const u = u0 + (u1 - u0) * i / nu, C = Math.cos(u), S = Math.sin(u); pos.set([r * C, r * S, y], 3 * q); nor.set([z * C, z * S, -d], 3 * q); uv.set([u, v], 2 * q); } }
    return { pos, nor, uv, nu, nv, n };
  }
}

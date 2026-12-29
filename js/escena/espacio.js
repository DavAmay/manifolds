// Vista 3D: cámara casi ortográfica que se gira con el dedo, el lápiz o el ratón.
import { Vista } from './vista.js';
import { T } from '../idioma/idioma.js';
import { pintar, BufferMalla, BufferLinea, hayGL } from './gl.js';
import { paleta, colorGL } from './paleta.js';
import { indices } from '../motor/superficies.js';
import { cruz, unit, norma, ortogonal, punto, resta, acotar } from '../motor/vec.js';

const FOV = 15 * Math.PI / 180, INF = 1e9, cacheIdx = new Map();
const idxDe = (nu, nv) => { const k = nu + 'x' + nv; if (!cacheIdx.has(k)) cacheIdx.set(k, indices(nu, nv)); return cacheIdx.get(k); };
const plano3 = pts => { if (pts instanceof Float32Array) return pts; if (pts instanceof Float64Array) return Float32Array.from(pts); const d = new Float32Array(3 * pts.length); pts.forEach((p, i) => { if (!p) d[3 * i] = NaN; else { d[3 * i] = p[0]; d[3 * i + 1] = p[1]; d[3 * i + 2] = p[2] || 0; } }); return d; };

export class Espacio extends Vista {
  /** op: {radio, centro, az, el (radianes), ejes, razon, fijo} */
  constructor(fig, op = {}) {
    super(fig, op); this.nodo.classList.add('vista-3d');
    this.cam = { az: op.az ?? -0.9, el: op.el ?? 0.42, zoom: 1, centro: op.centro || [0, 0, 0], radio: op.radio || 2 }; this.inicial = { ...this.cam };
    if (!hayGL()) { const m = document.createElement('p'); m.className = 'sin-gl'; m.textContent = T('Este navegador no ofrece WebGL2, así que la vista en 3D no se puede dibujar aquí.'); this.nodo.append(m); }
    if (op.ejes) this.ejes(op.ejes === true ? {} : op.ejes);
    if (!op.fijo) this.gestos();
  }
  matriz() {
    const { az, el, zoom, centro, radio } = this.cam, asp = this.w / this.h, D = radio / Math.sin(FOV / 2), n = D - 3 * radio, f = D + 3 * radio;
    const dir = [Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el)], ojo = [0, 1, 2].map(i => centro[i] + D * dir[i]), F = dir.map(x => -x);
    const r = [-Math.sin(az), Math.cos(az), 0], u = cruz(r, F), k = 1 / Math.tan(FOV / 2) * zoom, ky = asp >= 1 ? k : k * asp, kx = ky / asp;
    const V = [r[0], u[0], -F[0], 0, r[1], u[1], -F[1], 0, r[2], u[2], -F[2], 0, -punto(r, ojo), -punto(u, ojo), punto(F, ojo), 1];
    const A = (f + n) / (n - f), B = 2 * f * n / (n - f), vp = new Float32Array(16);
    for (let c = 0; c < 4; c++) { vp[4 * c] = kx * V[4 * c]; vp[4 * c + 1] = ky * V[4 * c + 1]; vp[4 * c + 2] = A * V[4 * c + 2] + B * V[4 * c + 3]; vp[4 * c + 3] = -V[4 * c + 2]; }
    const mundoPorPx = 2 * D / ky / this.h, luz = unit([0, 1, 2].map(i => -.5 * r[i] + .72 * u[i] - .62 * F[i]));
    return this.M = { vp, ojo, r, u, F, D, kx, ky, luz, mundoPorPx, sesgo: .004, dpr: this.dpr, prof: p => p ? punto(resta(p, ojo), F) : D };
  }
  proyectar(p) { const m = this.M.vp, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; if (w <= 0) return null; return [(1 + (m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w) * this.w / 2, (1 - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w) * this.h / 2]; }
  /** Rayo {o, d} que pasa por el píxel (x, y). */
  rayo(x, y) { const M = this.M || this.matriz(), a = (2 * x / this.w - 1) / M.kx, b = (1 - 2 * y / this.h) / M.ky; return { o: M.ojo, d: unit([0, 1, 2].map(i => M.F[i] + a * M.r[i] + b * M.u[i])) }; }

  gestos() {
    const c = this.lienzo, P = new Map(); let d0 = 0, z0 = 1, mov = 0, ini = [0, 0]; c.style.touchAction = 'pan-y';
    c.addEventListener('touchstart', e => { if (e.cancelable && [...e.changedTouches].some(t => t.touchType === 'stylus')) e.preventDefault(); }, { passive: false }); // con el lápiz se gira siempre; con el dedo, la página se desplaza
    c.addEventListener('pointerdown', e => { if (e.button > 0) return; P.set(e.pointerId, [e.clientX, e.clientY]); c.setPointerCapture(e.pointerId); mov = 0; ini = [e.clientX, e.clientY]; if (P.size === 2) { const [a, b] = [...P.values()]; d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); z0 = this.cam.zoom; } });
    c.addEventListener('pointermove', e => {
      const q = P.get(e.pointerId); if (!q) return; const dx = e.clientX - q[0], dy = e.clientY - q[1]; mov = Math.max(mov, P.size > 1 ? 99 : Math.hypot(e.clientX - ini[0], e.clientY - ini[1])); P.set(e.pointerId, [e.clientX, e.clientY]);
      if (P.size === 1) { const k = 3.2 / Math.min(this.w, 560); this.cam.az -= dx * k; this.cam.el = acotar(this.cam.el + dy * k, -Math.PI / 2 + .001, Math.PI / 2 - .001); }
      else if (P.size === 2 && d0) { const [a, b] = [...P.values()]; this.cam.zoom = acotar(z0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / d0, .4, 6); }
      this.op.alGirar?.(this.cam); this.marcar();
    });
    const fin = e => { P.delete(e.pointerId); d0 = 0; if (e.type === 'pointerup' && mov < 8 && e.pointerType !== 'mouse') this.activar(true); };
    c.addEventListener('pointerup', fin); c.addEventListener('pointercancel', fin);
    c.addEventListener('dblclick', () => this.reiniciar());
    c.addEventListener('wheel', e => { if (!e.ctrlKey && !this.nodo.closest('.ampliada')) return; e.preventDefault(); this.cam.zoom = acotar(this.cam.zoom * Math.exp(-e.deltaY * .004), .4, 6); this.marcar(); }, { passive: false });
  }
  /** Tras un toque la figura captura los gestos verticales; se suelta al tocar fuera. */
  activar(b) {
    if (b === this.activa) return; this.activa = b; this.lienzo.style.touchAction = b ? 'none' : 'pan-y'; this.nodo.classList.toggle('activa', b);
    if (b) { const f = e => { if (!this.nodo.contains(e.target)) { this.activar(false); document.removeEventListener('pointerdown', f, true); } }; document.addEventListener('pointerdown', f, true); }
  }
  reiniciar() { Object.assign(this.cam, { az: this.inicial.az, el: this.inicial.el, zoom: 1 }); this.marcar(); }

  agregar(o) { o.visible = true; o.ver = b => { if (o.visible !== !!b) { o.visible = !!b; o.lab?.ver(!!b); this.sucia = true; } return o; }; this.objetos.push(o); return o; }

  /** Superficie. lineas:[du,dv] separa las curvas grabadas; alfa<1 la vuelve translúcida. */
  superficie(op = {}) {
    const vista = this, buf = new BufferMalla(), est = { lineas: [0, 0], origen: [0, 0], alfa: 1, grosor: .9, fuerza: .75, borde: 1.4, contorno: 1.3, color: 'yeso', dorso: 'yeso-dorso', dom: [-INF, INF, -INF, INF], ...op };
    const o = this.agregar({ tipo: 'malla', buf, op: est, centro: null,
      /** a partir de una Superficie del motor */
      desde(S, nu = 72, nv = 48, dom) { const m = S.malla(nu, nv, { ...dom, pos: o._p?.n === (nu + 1) * (nv + 1) ? o._p.pos : undefined, nor: o._p?.n === (nu + 1) * (nv + 1) ? o._p.nor : undefined, uv: o._p?.n === (nu + 1) * (nv + 1) ? o._p.uv : undefined }); m.idx = idxDe(nu, nv); o._p = m; const U = dom?.u || S.u, V = dom?.v || S.v; est.dom = [S.cierraU ? -INF : U[0], S.cierraU ? INF : U[1], S.cierraV ? -INF : V[0], S.cierraV ? INF : V[1]]; return o.malla(m); },
      malla(m) { o.m = m; buf.poner(m); let c = [0, 0, 0]; const n = m.pos.length / 3; for (let i = 0; i < m.pos.length; i += 3) { c[0] += m.pos[i]; c[1] += m.pos[i + 1]; c[2] += m.pos[i + 2]; } o.centro = c.map(x => x / (n || 1)); vista.sucia = true; return o; },
      poner(p) { Object.assign(est, p); vista.sucia = true; return o; } });
    Object.defineProperty(o, 'estilo', { get: () => { const p = paleta().gl, e = est; return { frente: colorGL(e.color), dorso: colorGL(e.dorso), sombra: p['yeso-sombra'], colU: colorGL(e.colU || 'grabado'), colV: colorGL(e.colV || 'grabado'), pos: colorGL(e.positivo || 'rojo'), neg: colorGL('azul'), escalar: e.escalar, paso: e.lineas, origen: e.origen, grosor: e.grosor, fuerza: e.fuerza, alfa: e.alfa, borde: e.borde, dom: e.dom, contorno: e.contorno, rect: e.rect, disco: e.disco, colR: colorGL(e.colR || 'azul'), corte: e.corte, plano: e.plano, sesgo: e.sesgo }; } });
    return o;
  }
  /** Curva en el espacio: puntos como Float64Array (x,y,z,...) o lista de [x,y,z]; null corta. */
  linea(op = {}) {
    const vista = this, buf = new BufferLinea(), est = { color: 'tinta', ancho: 2.2, alfa: 1, oculta: .28, halo: false, raya: null, capa: 1, ...op };
    const o = this.agregar({ tipo: 'linea', buf, op: est, p: null, puntos(p, col) { o.p = p; buf.poner(plano3(p), col); vista.sucia = true; return o; }, segmento: (a, b) => o.puntos([a, b]), poner(p) { Object.assign(est, p); vista.sucia = true; return o; } });
    Object.defineProperty(o, 'estilo', { get: () => ({ ...est, color: colorGL(est.color) }) }); return o;
  }
  /** Vector v aplicado en p. */
  flecha(op = {}) {
    const vista = this, est = { color: 'azul', ancho: 2.4, oculta: .3, cabeza: 13, ...op }, asta = this.linea({ color: est.color, ancho: est.ancho, oculta: est.oculta, capa: 1.3 });
    const o = this.agregar({ tipo: 'flecha', op: est, asta, p: null, v: null, punta: null,
      poner(p, v) { o.p = p; o.v = v; vista.sucia = true; if (o.lab) o.lab.p = p && v ? [p[0] + v[0], p[1] + v[1], p[2] + v[2]] : null; return o; },
      preparar(M) {
        const l = o.v ? norma(o.v) : 0; if (!o.p || !(l > 1e-9)) { o.punta = null; asta.buf.n = 0; return; }
        const d = o.v.map(x => x / l), q = Math.min(est.cabeza * M.mundoPorPx, .45 * l), r = q * .34, e1 = ortogonal(d), e2 = cruz(d, e1); o.punta = [0, 1, 2].map(i => o.p[i] + o.v[i]); o.e1 = e1.map(x => x * r); o.e2 = e2.map(x => x * r); o.e3 = d.map(x => x * q);
        asta.puntos([o.p, [0, 1, 2].map(i => o.punta[i] - .85 * q * d[i])]);
        if (o.lab) { const a = vista.proyectar(o.p), b = vista.proyectar(o.punta); if (a && b) { const x = b[0] - a[0], y = b[1] - a[1], n = Math.hypot(x, y); if (n > 8) { o.lab.dx = x / n * (7 + Math.max(8, o.lab.medio())); o.lab.dy = y / n * 13; } else { o.lab.dx = 13; o.lab.dy = -11; } } }
      } });
    const ver = o.ver; o.ver = b => { asta.ver(b); return ver(b); };
    if (op.tex) o.lab = this.rotulo(op.tex, { color: est.color }); Object.defineProperty(o, 'estilo', { get: () => ({ color: colorGL(est.color), oculta: est.oculta }) }); return o;
  }
  punto(op = {}) {
    const vista = this, est = { color: 'tinta', tam: 9, oculta: .35, aro: true, ...op };
    const o = this.agregar({ tipo: 'punto', op: est, p: null, poner(p) { o.p = p; if (o.lab) o.lab.p = p; vista.sucia = true; return o; } });
    if (op.tex) o.lab = this.rotulo(op.tex, { color: op.colorTex || est.color, dx: op.dx ?? 12, dy: op.dy ?? -12 }); Object.defineProperty(o, 'estilo', { get: () => ({ ...est, color: colorGL(est.color) }) }); return o;
  }
  /** Trozo de plano: paralelogramo p ± a ± b, o disco. */
  parche(op = {}) {
    const s = this.superficie({ color: 'azul', dorso: op.color || 'azul', alfa: .2, borde: 0, contorno: 0, fuerza: 0, plano: 1, ...op });
    s.paralelogramo = (p, a, b, desde0 = false) => { const n = unit(cruz(a, b)), q = desde0 ? [[0, 0], [1, 0], [0, 1], [1, 1]] : [[-1, -1], [1, -1], [-1, 1], [1, 1]]; const pos = new Float32Array(12), nor = new Float32Array(12); q.forEach(([x, y], i) => { for (let j = 0; j < 3; j++) { pos[3 * i + j] = p[j] + x * a[j] + y * b[j]; nor[3 * i + j] = n[j]; } }); s.malla({ pos, nor, uv: new Float32Array(8), idx: new Uint32Array([0, 1, 3, 0, 3, 2]) }); s.contornoPts?.puntos([q[0], q[1], q[3], q[2], q[0]].map(([x, y]) => [0, 1, 2].map(j => p[j] + x * a[j] + y * b[j]))); return s; };
    s.disco = (c, a, b, m = 72) => { const n = unit(cruz(a, b)), pos = new Float32Array(3 * (m + 1)), nor = new Float32Array(3 * (m + 1)), idx = new Uint32Array(3 * m), bor = []; for (let j = 0; j < 3; j++) { pos[3 * m + j] = c[j]; nor[3 * m + j] = n[j]; } for (let i = 0; i <= m; i++) { const t = 2 * Math.PI * i / m, q = [0, 1, 2].map(j => c[j] + Math.cos(t) * a[j] + Math.sin(t) * b[j]); bor.push(q); if (i < m) { for (let j = 0; j < 3; j++) { pos[3 * i + j] = q[j]; nor[3 * i + j] = n[j]; } idx.set([m, i, (i + 1) % m], 3 * i); } } s.malla({ pos, nor, uv: new Float32Array(2 * (m + 1)), idx }); s.contornoPts?.puntos(bor); return s; };
    /** abanico entre dos polilíneas con el mismo número de puntos */
    s.banda = (A, B) => { const m = A.length, pos = new Float32Array(6 * m), nor = new Float32Array(6 * m), idx = []; for (let i = 0; i < m; i++) { const k = Math.min(i, m - 2), n = unit(cruz(resta(A[k + 1], A[k]), resta(B[i], A[i]))); for (let j = 0; j < 3; j++) { pos[6 * i + j] = A[i][j]; pos[6 * i + 3 + j] = B[i][j]; nor[6 * i + j] = nor[6 * i + 3 + j] = n[j]; } if (i < m - 1) { const q = 2 * i; idx.push(q, q + 2, q + 3, q, q + 3, q + 1); } } return s.malla({ pos, nor, uv: new Float32Array(4 * m), idx: Uint32Array.from(idx) }); };
    if (op.contornoLinea) { s.contornoPts = this.linea({ color: op.color || 'azul', ancho: 1.3, oculta: .25 }); const v = s.ver; s.ver = b => { s.contornoPts.ver(b); return v(b); }; }
    return s;
  }
  ejes({ largo = this.cam.radio * .8, nombres = ['x', 'y', 'z'], color = 'linea', desde = 0 } = {}) {
    const E = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((e, i) => { const L = Array.isArray(largo) ? largo[i] : largo, f = this.flecha({ color, ancho: 1.2, cabeza: 9, tex: nombres[i], oculta: .5 }); f.poner(e.map(x => -x * desde), e.map(x => x * (L + desde))); f.lab.e.classList.add('eje'); f.lab.e.style.color = 'var(--fig-tenue)'; return f; });
    this.E = E; return { ver: b => E.forEach(f => f.ver(b)) };
  }
  /** Punto (u,v) de una malla paramétrica bajo el píxel (x,y): intersección rayo-triángulo más cercana. */
  tocar(o, x, y) {
    const m = o.m; if (!m?.uv) return null; const { o: O, d } = this.rayo(x, y), P = m.pos, I = m.idx; let mejor = Infinity, r = null;
    for (let q = 0; q < I.length; q += 3) {
      const a = 3 * I[q], b = 3 * I[q + 1], c = 3 * I[q + 2], e1x = P[b] - P[a], e1y = P[b + 1] - P[a + 1], e1z = P[b + 2] - P[a + 2], e2x = P[c] - P[a], e2y = P[c + 1] - P[a + 1], e2z = P[c + 2] - P[a + 2];
      const hx = d[1] * e2z - d[2] * e2y, hy = d[2] * e2x - d[0] * e2z, hz = d[0] * e2y - d[1] * e2x, de = e1x * hx + e1y * hy + e1z * hz; if (Math.abs(de) < 1e-14) continue;
      const f = 1 / de, sx = O[0] - P[a], sy = O[1] - P[a + 1], sz = O[2] - P[a + 2], s = f * (sx * hx + sy * hy + sz * hz); if (s < 0 || s > 1) continue;
      const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, t = f * (d[0] * qx + d[1] * qy + d[2] * qz); if (t < 0 || s + t > 1) continue; const D = f * (e2x * qx + e2y * qy + e2z * qz); if (D <= 0 || D >= mejor) continue;
      mejor = D; const A = 2 * I[q], B = 2 * I[q + 1], C = 2 * I[q + 2], U = m.uv; r = [U[A] + s * (U[B] - U[A]) + t * (U[C] - U[A]), U[A + 1] + s * (U[B + 1] - U[A + 1]) + t * (U[C + 1] - U[A + 1])];
    }
    return r;
  }
  /** Asa que se desliza sobre una superficie: pos() da el punto y mover(u,v) recibe coordenadas. */
  asaEn(o, pos, mover, op = {}) { return this.asa(pos, ({ x, y }) => { const q = this.tocar(o, x, y); if (q) mover(...q); }, op); }

  pintar() {
    if (!this.w) return; const M = this.matriz(); for (const o of this.objetos) if (o.tipo === 'flecha' && o.visible) o.preparar(M);
    pintar(this.ctx, this.lienzo.width, this.lienzo.height, M, this.objetos, paleta().gl[this.op.fondo || 'fondo']); const pr = p => this.proyectar(p); this.colocarRotulos(pr); this.colocarAsas(pr); this.alPintar?.(); this.sucia = false;
  }
}

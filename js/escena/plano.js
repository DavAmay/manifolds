// Vista 2D: plano coordenado sobre un lienzo normal. Misma interfaz que Espacio.
import { Vista, numero } from './vista.js';
import { colorCSS } from './paleta.js';

export class Plano extends Vista {
  /** op: {x:[a,b], y:[c,d], igual:true, ejes, cuadricula, nombres:['x','y'], marcas} */
  constructor(fig, op = {}) {
    super(fig, { igual: true, ...op }); this.nodo.classList.add('vista-2d'); this.x = op.x || [-2, 2]; this.y = op.y || [-2, 2]; this.lienzo.style.touchAction = op.tactil || 'auto';
    if (op.nombres) { this.nx = this.rotulo(op.nombres[0], { color: 'tenue', dx: -10, dy: -13, clase: 'eje' }); this.ny = this.rotulo(op.nombres[1], { color: 'tenue', dx: 14, dy: 10, clase: 'eje' }); }
  }
  escala() {
    let [a, b] = this.x, [c, d] = this.y; const w = this.w, h = this.h, m = this.op.margen ?? 0;
    if (this.op.grafica) { const I = 40, D = 12, S = 20, B = 24; this.sx = (w - I - D) / (b - a); this.sy = (h - S - B) / (d - c); this.ox = I - this.sx * a; this.oy = h - B + this.sy * c; return; } let sx = (w - 2 * m) / (b - a), sy = (h - 2 * m) / (d - c); if (this.op.igual) sx = sy = Math.min(sx, sy);
    this.sx = sx; this.sy = sy; this.ox = w / 2 - sx * (a + b) / 2; this.oy = h / 2 + sy * (c + d) / 2;
  }
  px(p) { return [this.ox + this.sx * p[0], this.oy - this.sy * p[1]]; }
  mundo(x, y) { return [(x - this.ox) / this.sx, (this.oy - y) / this.sy]; }
  ventana(x, y) { this.x = x; this.y = y; this.marcar(); return this; }
  agregar(o) { o.visible = true; o.ver = b => { if (o.visible !== !!b) { o.visible = !!b; o.lab?.ver(!!b); this.sucia = true; } return o; }; this.objetos.push(o); return o; }

  trazar(p, cerrar = false) { // p: Float64Array de paso 3 o lista de puntos; null o NaN cortan
    const c = this.ctx, { ox, oy, sx, sy } = this; let abierto = false; c.beginPath();
    const ir = (x, y) => { if (!(x === x) || !(y === y)) { abierto = false; return; } const X = ox + sx * x, Y = oy - sy * y; if (Math.abs(X) > 1e5 || Math.abs(Y) > 1e5) { abierto = false; return; } if (abierto) c.lineTo(X, Y); else { c.moveTo(X, Y); abierto = true; } };
    if (ArrayBuffer.isView(p)) for (let i = 0; i < p.length; i += 3) ir(p[i], p[i + 1]); else for (const q of p) q ? ir(q[0], q[1]) : (abierto = false); if (cerrar) c.closePath();
  }
  linea(op = {}) {
    const est = { color: 'tinta', ancho: 2.2, alfa: 1, raya: null, ...op }, V = this;
    const o = this.agregar({ tipo: 'linea', op: est, p: null, puntos(p) { o.p = p; V.sucia = true; return o; }, segmento: (a, b) => o.puntos([a, b]), poner(q) { Object.assign(est, q); V.sucia = true; return o; }, dibujar(c) { if (!o.p) return; V.trazar(o.p, est.cerrar); if (est.relleno) { c.fillStyle = colorCSS(est.relleno, est.alfaRelleno ?? .15); c.fill(est.regla || 'nonzero'); } if (est.ancho > 0) { c.strokeStyle = colorCSS(est.color, est.alfa); c.lineWidth = est.ancho; c.setLineDash(est.raya || []); c.stroke(); c.setLineDash([]); } } }); return o;
  }
  relleno(op = {}) { return this.linea({ ancho: 0, relleno: op.color || 'azul', alfaRelleno: op.alfa ?? .16, cerrar: true, ...op }); }
  circulo(op = {}) { const V = this, l = this.linea({ cerrar: true, ...op }); l.poner2 = l.poner; l.poner = (c, r) => { if (!c || !(r > 0) || r > 1e4) return l.puntos([]); const n = Math.max(48, Math.min(720, Math.round(V.sx * r) || 96)), p = []; for (let i = 0; i < n; i++) { const t = 2 * Math.PI * i / n; p.push([c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)]); } return l.puntos(p); }; return l; }
  flecha(op = {}) {
    const est = { color: 'azul', ancho: 2.4, cabeza: 11, ...op }, V = this;
    const o = this.agregar({ tipo: 'flecha', op: est, p: null, v: null, poner(p, v) { o.p = p; o.v = v; V.sucia = true; if (o.lab) o.lab.p = p && v ? [p[0] + v[0], p[1] + v[1]] : null; return o; },
      dibujar(c) { if (!o.p || !o.v) return; const a = V.px(o.p), b = V.px([o.p[0] + o.v[0], o.p[1] + o.v[1]]), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < 1) return; const u = dx / l, w = dy / l, q = Math.min(est.cabeza, l * .5), r = q * .36; c.strokeStyle = c.fillStyle = colorCSS(est.color, est.alfa ?? 1); c.lineWidth = est.ancho; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0] - .8 * q * u, b[1] - .8 * q * w); c.stroke(); c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(b[0] - q * u - r * w, b[1] - q * w + r * u); c.lineTo(b[0] - q * u + r * w, b[1] - q * w - r * u); c.fill(); if (o.lab) { const z = est.lado, m = o.lab.medio(); o.lab.dx = z ? z * w * (9 + m) : u * (7 + Math.max(8, m)); o.lab.dy = z ? -z * u * 16 : w * 14; } } }); // lado = ±1: el nombre va a la izquierda o a la derecha de la punta
    if (op.tex) o.lab = this.rotulo(op.tex, { color: est.color }); return o;
  }
  punto(op = {}) {
    const est = { color: 'tinta', tam: 9, aro: true, ...op }, V = this;
    const o = this.agregar({ tipo: 'punto', op: est, p: null, poner(p) { o.p = p; if (o.lab) o.lab.p = p; V.sucia = true; return o; }, dibujar(c) { if (!o.p) return; const L = typeof o.p[0] === 'number' ? [o.p] : o.p; for (const p of L) { const [x, y] = V.px(p); c.beginPath(); c.arc(x, y, est.tam / 2 + (est.aro ? 1.2 : 0), 0, 7); if (est.aro) { c.fillStyle = colorCSS('fondo'); c.fill(); c.beginPath(); c.arc(x, y, est.tam / 2, 0, 7); } c.fillStyle = colorCSS(est.color); c.fill(); if (est.hueco) { c.beginPath(); c.arc(x, y, est.tam / 2 - 1.8, 0, 7); c.fillStyle = colorCSS('fondo'); c.fill(); } } } });
    if (op.tex) o.lab = this.rotulo(op.tex, { color: op.colorTex || est.color, dx: op.dx ?? 12, dy: op.dy ?? -12 }); return o;
  }
  /** Dibujo libre: f(ctx, vista) en píxeles. */
  libre(f) { return this.agregar({ tipo: 'libre', dibujar: c => f(c, this) }); }
  fondoEjes(c) {
    const { op } = this; if (!op.ejes && !op.cuadricula && !op.grafica) return; const [x0, y1] = this.mundo(0, 0), [x1, y0] = this.mundo(this.w, this.h); c.lineWidth = 1;
    const paso = (L, px) => { const q = L * 64 / px, p = 10 ** Math.floor(Math.log10(q)); return q / p < 1.5 ? p : q / p < 3.5 ? 2 * p : q / p < 7.5 ? 5 * p : 10 * p; };
    const dx = op.pasoX || paso(x1 - x0, this.w), dy = op.pasoY || paso(y1 - y0, this.h);
    if (op.cuadricula) { c.strokeStyle = colorCSS('linea', .5); c.beginPath(); for (let k = Math.ceil(x0 / dx); k * dx <= x1; k++) { const X = Math.round(this.px([k * dx, 0])[0]) + .5; c.moveTo(X, 0); c.lineTo(X, this.h); } for (let k = Math.ceil(y0 / dy); k * dy <= y1; k++) { const Y = Math.round(this.px([0, k * dy])[1]) + .5; c.moveTo(0, Y); c.lineTo(this.w, Y); } c.stroke(); }
    if (op.grafica) { // ejes en el borde izquierdo y en y = 0; números fuera del dibujo
      const [X] = this.px([this.x[0], 0]), Y0 = this.px([0, 0])[1], yb = this.h - 24, Y = Math.min(yb, Math.max(20, Y0)); c.strokeStyle = colorCSS('linea'); c.beginPath(); c.moveTo(X + .5, 12); c.lineTo(X + .5, yb); c.moveTo(X, Math.round(Y) + .5); c.lineTo(this.w - 8, Math.round(Y) + .5); c.stroke(); c.fillStyle = colorCSS('tenue'); c.font = '11.5px "Instrument Sans", system-ui, sans-serif';
      const dec = q => Math.max(0, -Math.floor(Math.log10(q) + 1e-9)), gx = op.pasoX || paso(this.x[1] - this.x[0], this.w - 52), gy = op.pasoY || paso(this.y[1] - this.y[0], (this.h - 44) * 1.5); c.textAlign = 'center'; c.textBaseline = 'top'; for (let k = Math.ceil(this.x[0] / gx - 1e-9); k * gx <= this.x[1] + 1e-9; k++) { const q = this.px([k * gx, 0])[0]; c.fillRect(q - .5, Y - 2, 1, 4); c.fillText(op.formatoX ? op.formatoX(k * gx) : numero(k * gx, dec(gx)), q, yb + 5); }
      c.textAlign = 'right'; c.textBaseline = 'middle'; for (let k = Math.ceil(this.y[0] / gy - 1e-9); k * gy <= this.y[1] + 1e-9; k++) { const q = this.px([0, k * gy])[1]; if (q < 14 || q > yb + 1) continue; c.fillRect(X - 2, q - .5, 4, 1); c.fillText(op.formatoY ? op.formatoY(k * gy) : numero(k * gy, dec(gy)), X - 6, q); }
      if (this.nx) { this.nx.p = this.mundo(this.w - 2, Y); this.ny.p = this.mundo(X + 5, 6); } return;
    }
    if (op.ejes) {
      const [X, Y] = this.px([op.ejeEn?.[0] ?? 0, op.ejeEn?.[1] ?? 0]).map(v => Math.round(v) + .5); c.strokeStyle = colorCSS('linea'); c.beginPath(); if (Y > 0 && Y < this.h) { c.moveTo(0, Y); c.lineTo(this.w, Y); } if (X > 0 && X < this.w) { c.moveTo(X, 0); c.lineTo(X, this.h); } c.stroke();
      if (op.marcas !== false) { c.fillStyle = colorCSS('tenue'); c.font = '11.5px "Instrument Sans", system-ui, sans-serif'; const fm = v => op.formatoX ? op.formatoX(v) : numero(v, Math.max(0, -Math.floor(Math.log10(dx) + 1e-9))), fy = v => numero(v, Math.max(0, -Math.floor(Math.log10(dy) + 1e-9))); const yb = Math.min(Math.max(Y, 2), this.h - 17); c.textAlign = 'center'; c.textBaseline = 'top'; for (let k = Math.ceil(x0 / dx); k * dx <= x1; k++) { const q = this.px([k * dx, 0])[0]; if (Math.abs(q - X) < 4 || q < 14 || q > this.w - 14) continue; c.fillRect(q - .5, Y - 2, 1, 4); c.fillText(fm(k * dx), q, yb + 4); } c.textAlign = 'right'; c.textBaseline = 'middle'; for (let k = Math.ceil(y0 / dy); k * dy <= y1; k++) { const q = this.px([0, k * dy])[1]; if (Math.abs(q - Y) < 4 || q < 9 || q > this.h - 9) continue; c.fillRect(X - 2, q - .5, 4, 1); c.fillText(fy(k * dy), Math.max(X - 5, 26), q); } }
      if (this.nx) { this.nx.p = this.mundo(this.w, Y); this.ny.p = this.mundo(X, 0); }
    }
  }
  pintar() {
    if (!this.w) return; this.escala(); const c = this.ctx; c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.fillStyle = colorCSS('fondo'); c.fillRect(0, 0, this.w, this.h); c.lineCap = c.lineJoin = 'round'; this.fondoEjes(c);
    for (const o of this.objetos) if (o.visible) o.dibujar(c); const pr = p => this.px(p); this.colocarRotulos(pr); this.colocarAsas(pr); this.sucia = false;
  }
}

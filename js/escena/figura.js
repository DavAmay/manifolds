// Marco de las figuras: parámetros, controles, lecturas numéricas, animación y ampliación.
import { Espacio } from './espacio.js';
import { Plano } from './plano.js';
import { texHTML, numero } from './vista.js';
import { alCambiarPaleta } from './paleta.js';
import { T } from '../idioma/idioma.js';

const ICONO = {
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',
  pausa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5.5h3.6v13H7zM13.4 5.5H17v13h-3.6z" fill="currentColor"/></svg>',
  ampliar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>',
  cerrar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>',
  volver: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12a7 7 0 1 0 2.2-5.1M5 4v4.2h4.2" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>'
};
export const pi = (d = 2) => v => { const q = v / Math.PI; return Math.abs(q) < 1e-9 ? '0' : numero(q, d) + 'π'; };

// ---- un solo reloj para todas las figuras ----
const cola = new Set(); let raf = 0;
const cuadro = t => { raf = 0; const L = [...cola]; cola.clear(); for (const f of L) { try { f.cuadro(t); } catch (e) { f.romper(e); } } if (cola.size && !raf) raf = requestAnimationFrame(cuadro); };
/** En las notas, una expresión como «K = −1» no se parte entre dos líneas. */
const juntas = h => h.replace(/ ([−=≠≈·∧<>]|&[lg]t;) /g, '\u00a0$1\u00a0');
export const quieto = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export class Figura {
  constructor(nodo, op = {}) {
    this.nodo = nodo; this.op = op; this.v = {}; this.vistas = []; this.oyentes = []; this.propiedades = []; this.anim = null; this.visible = true; this.cambio = true; this.usados = {};
    nodo.classList.add('fig');
    nodo.innerHTML = '<div class="fig-cuerpo"><div class="fig-vistas"></div><div class="fig-panel"><div class="fig-formula"></div><div class="fig-lecturas"></div><div class="fig-controles"></div></div></div><div class="fig-acciones"></div>';
    const q = s => nodo.querySelector(s); this.dVistas = q('.fig-vistas'); this.dPanel = q('.fig-panel'); this.dFormula = q('.fig-formula'); this.dLect = q('.fig-lecturas'); this.dCtrl = q('.fig-controles');
    if (!op.sinAcciones) { this.bAmpliar = this.icono('ampliar', 'Ampliar la figura', () => this.ampliar()); this.bAmpliar.classList.add('fig-ampliar'); this.rotular(false); q('.fig-acciones').append(this.bAmpliar); }
    this.quitar = [alCambiarPaleta(() => { this.vistas.forEach(v => v.sucia = true); this.pedir(); })];
    const r = () => { this.vistas.forEach(v => v.sucia = true); this.pedir(); }; document.addEventListener('gl-restaurado', r); this.quitar.push(() => document.removeEventListener('gl-restaurado', r));
    this.io = new IntersectionObserver(es => { for (const e of es) { this.visible = e.isIntersecting; if (this.visible) this.pedir(); } }, { rootMargin: '120px' }); this.io.observe(nodo);
  }
  icono(n, titulo, f) { const b = document.createElement('button'); b.type = 'button'; b.className = 'fig-icono'; b.innerHTML = ICONO[n]; b.title = T(titulo); b.setAttribute('aria-label', b.title); b.addEventListener('click', f); return b; }
  /** El botón de ampliar lleva texto cuando la figura no cabe entera en la página del libro. */
  rotular(abierta) { const b = this.bAmpliar; if (!b) return; b.innerHTML = `<span></span>${ICONO[abierta ? 'cerrar' : 'ampliar']}`; b.firstChild.textContent = T('Ver la figura entera'); b.title = T(abierta ? 'Cerrar' : 'Ampliar la figura'); b.setAttribute('aria-label', b.title); }
  romper(e) { console.error('Figura', this.op.id, e); this.rota = true; this.io.disconnect(); if (!this.nodo.querySelector('.fig-error')) { const p = document.createElement('p'); p.className = 'fig-error'; p.textContent = T`Esta figura no se pudo dibujar: ${e.message}`; this.nodo.append(p); } }

  espacio(op = {}) { const v = new Espacio(this, op); this.vistas.push(v); this.dVistas.append(v.nodo); if (!op.fijo && !this.bVolver && !this.op.sinAcciones) { this.bVolver = this.icono('volver', 'Volver a la vista inicial', () => this.vistas.forEach(w => w.reiniciar?.())); this.bAmpliar.before(this.bVolver); } return v; }
  plano(op = {}) { const v = new Plano(this, op); this.vistas.push(v); this.dVistas.append(v.nodo); return v; }
  /** Reparto de las vistas: 'fila' (lado a lado si caben) o 'columna'. */
  reparto(r) { this.dVistas.dataset.reparto = r; return this; }

  formula(tex) { if (this._f !== tex) { this._f = tex; this.dFormula.innerHTML = tex ? texHTML(tex, true) : ''; } return this; }
  lectura(tex, { d = 3, color, formato } = {}) {
    const e = document.createElement('div'); e.className = 'lectura'; e.innerHTML = '<span></span><output></output>'; const palabra = /^\\text\{([^}]*)\}$/.exec(tex); if (palabra) e.firstChild.textContent = T(palabra[1]); else e.firstChild.innerHTML = texHTML(tex); if (color) e.style.color = `var(--fig-${color})`; this.dLect.append(e); const o = e.lastChild; let u;
    return { e, poner(v) { this.valor = v; const s = typeof v === 'string' ? T(v) : formato ? formato(v) : numero(v, d); if (s !== u) { u = s; o.textContent = s; } }, tex(t) { e.firstChild.innerHTML = texHTML(t); }, ver(b) { e.style.display = b ? '' : 'none'; } };
  }
  nota(html = '') { const e = document.createElement('p'); e.className = 'fig-nota'; e.innerHTML = html = juntas(html && T(html)); this.dCtrl.append(e); let u = html; return { e, poner(h) { if (h) h = juntas(T(h)); if (h !== u) { u = h; e.innerHTML = h; } } }; }

  /** Parámetro continuo. anim: {dur (s), modo:'ciclo'|'vaiven'|'una'} */
  deslizador(id, { tex = id, texto, min = 0, max = 1, paso, valor = min, d = 2, formato, anim, color } = {}) {
    if (texto) texto = T(texto); const f = formato || (v => numero(v, d)), e = document.createElement('div'); e.className = 'desl'; const nid = `d${Math.random().toString(36).slice(2, 8)}`;
    e.innerHTML = `<label for="${nid}">${texto ? '' : texHTML(tex)}</label><span class="desl-via"><input id="${nid}" type="range" min="${min}" max="${max}" step="${paso || (max - min) / 1000}" value="${valor}"><output></output></span>`;
    if (texto) e.firstChild.textContent = texto; if (color) e.style.setProperty('--c', `var(--fig-${color})`); const [inp, out] = e.lastChild.children; inp.setAttribute('aria-label', texto || tex.replace(/[\\{}]/g, ' ').trim());
    const pinta = () => { out.textContent = f(this.v[id]); inp.setAttribute('aria-valuetext', out.textContent); inp.style.setProperty('--p', ((this.v[id] - min) / (max - min) * 100).toFixed(2) + '%'); };
    const p = { id, min, max, valor, e, anim: anim && { dur: 8, modo: 'ciclo', ...(anim === true ? {} : anim) }, poner: v => { if (paso) v = Math.min(max, min + Math.round((v - min) / paso) * paso); this.v[id] = v; inp.value = v; pinta(); this.cambiar(); }, limites: (a, b) => { p.min = min = a; p.max = max = b; inp.min = a; inp.max = b; inp.step = paso || (b - a) / 1000; this.v[id] = Math.min(b, Math.max(a, this.v[id])); inp.value = this.v[id]; pinta(); }, ver: b => { e.style.display = b ? '' : 'none'; } };
    this.v[id] = valor; pinta();
    inp.addEventListener('input', () => { this.v[id] = parseFloat(inp.value); if (this.anim?.p === p) this.parar(); pinta(); this.cambiar(); }); out.addEventListener('dblclick', () => p.poner(p.valor));
    if (p.anim) { p.b = this.icono('play', 'Animar', () => this.anim?.p === p ? this.parar() : this.tocar(p)); p.b.classList.add('desl-play'); e.prepend(p.b); e.classList.add('con-play'); }
    this.dCtrl.append(e); this.usados[id] = p; return p;
  }
  casilla(id, { texto = '', tex, valor = false, color } = {}) {
    const e = document.createElement('label'); e.className = 'casilla'; e.innerHTML = '<input type="checkbox"><i></i><span></span>'; const i = e.firstChild, s = e.lastChild; if (tex) s.innerHTML = texHTML(tex) + ' '; if (texto) s.append(T(texto)); if (color) e.style.setProperty('--c', `var(--fig-${color})`); i.checked = this.v[id] = valor;
    i.addEventListener('change', () => { this.v[id] = i.checked; this.cambiar(); }); this.grupo().append(e); const p = { e, poner: v => { i.checked = this.v[id] = v; this.cambiar(); }, ver: b => { e.style.display = b ? '' : 'none'; } }; this.usados[id] = p; return p;
  }
  opciones(id, { lista, valor = lista[0][0], etiqueta = '' } = {}) {
    const e = document.createElement('div'); e.className = 'opciones'; e.setAttribute('role', 'radiogroup'); e.setAttribute('aria-label', etiqueta ? T(etiqueta) : id); if (etiqueta) { const s = document.createElement('span'); s.className = 'opciones-et'; s.textContent = T(etiqueta); e.append(s); }
    const bs = lista.map(([v, t, tex]) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); if (tex) b.innerHTML = texHTML(t); else b.textContent = T(t); b.addEventListener('click', () => p.poner(v)); e.append(b); return [v, b]; });
    const p = { e, poner: v => { this.v[id] = v; bs.forEach(([w, b]) => b.setAttribute('aria-checked', w === v)); this.cambiar(); } }; p.poner(valor); this.dCtrl.append(e); this.usados[id] = p; return p;
  }
  /** Lista desplegable, para cuando hay demasiados casos para una fila de botones. */
  selector(id, { lista, valor = lista[0][0], etiqueta = '', tex } = {}) {
    const e = document.createElement('label'); e.className = 'selector'; e.innerHTML = `<span>${tex ? texHTML(tex) : ''}</span><select></select>`; etiqueta = T(etiqueta); if (!tex) e.firstChild.textContent = etiqueta; const s = e.lastChild; if (tex) s.setAttribute('aria-label', etiqueta); for (const [v, t] of lista) s.append(new Option(T(t), v));
    const p = { e, poner: v => { this.v[id] = v; s.value = v; this.cambiar(); }, ver: b => { e.style.display = b ? '' : 'none'; } }; s.addEventListener('change', () => p.poner(s.value)); p.poner(valor); this.dCtrl.append(e); this.usados[id] = p; return p;
  }
  /** Campo donde se escribe una fórmula. leer(texto) lanza un error con mensaje si no sirve. */
  entrada(id, { tex, valor = '', leer, ancho } = {}) {
    const e = document.createElement('div'); e.className = ancho ? 'entrada ancha' : 'entrada'; const nid = `e${Math.random().toString(36).slice(2, 8)}`; e.innerHTML = `<label for="${nid}">${texHTML(tex)}</label><input id="${nid}" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"><small role="status"></small>`;
    const i = e.children[1], m = e.children[2]; i.value = valor; let t = 0; const prueba = () => { try { this.v[id] = leer(i.value); m.textContent = ''; e.classList.remove('mal'); this.cambiar(); } catch (z) { m.textContent = z.message; e.classList.add('mal'); } };
    i.addEventListener('input', () => { clearTimeout(t); t = setTimeout(prueba, 250); }); this.v[id] = leer(valor); this.dCtrl.append(e); return this.usados[id] = { e, poner: s => { clearTimeout(t); i.value = s; prueba(); }, texto: () => i.value, ver: b => { e.style.display = b ? '' : 'none'; } };
  }
  boton(texto, f) { const b = document.createElement('button'); b.type = 'button'; b.className = 'fig-boton'; b.textContent = T(texto); b.addEventListener('click', f); this.grupo().append(b); return b; }
  /** Fila que agrupa casillas y botones consecutivos. */
  grupo() { const u = this.dCtrl.lastElementChild; if (u?.classList.contains('fila')) return u; const g = document.createElement('div'); g.className = 'fila'; this.dCtrl.append(g); return g; }

  /** Algo que el dibujo debe cumplir en cualquier estado: error() devuelve cuánto se aparta, medido sobre lo que se ha dibujado. Lo recorre pruebas/navegador/figuras.cjs. */
  propiedad(texto, error, tol = 1e-6) { this.propiedades.push({ texto, error, tol }); return this; }
  al(f) { this.oyentes.push(f); return this; }
  cambiar() { this.cambio = true; this.pedir(); }
  pedir() { if (this.rota || this.muerta) return; cola.add(this); if (!raf) raf = requestAnimationFrame(cuadro); }

  tocar(p) { if (this.anim) this.parar(); const v = this.v[p.id]; let f = (v - p.min) / (p.max - p.min); if (p.anim.modo === 'una' && f > .995) f = 0; this.anim = { p, f, dir: 1, t: null }; p.b.innerHTML = ICONO.pausa; p.b.setAttribute('aria-label', T('Pausar')); this.pedir(); }
  parar() { const a = this.anim; if (!a) return; this.anim = null; a.p.b.innerHTML = ICONO.play; a.p.b.setAttribute('aria-label', T('Animar')); }

  cuadro(t) {
    if (!this.visible && !this.op.siempre) return;
    const a = this.anim;
    if (a) {
      const dt = a.t === null ? 0 : Math.min(.05, (t - a.t) / 1000); a.t = t; a.f += a.dir * dt / a.p.anim.dur;
      if (a.f >= 1) { if (a.p.anim.modo === 'vaiven') { a.f = 2 - a.f; a.dir = -1; } else if (a.p.anim.modo === 'una') { a.f = 1; } else a.f -= 1; } else if (a.f < 0) { a.f = -a.f; a.dir = 1; }
      a.p.poner(a.p.min + a.f * (a.p.max - a.p.min)); if (a.p.anim.modo === 'una' && a.f >= 1) this.parar();
    }
    if (this.cambio) { this.cambio = false; for (const f of this.oyentes) f(this.v); }
    for (const v of this.vistas) if (v.sucia) v.pintar();
    if (this.anim) this.pedir();
  }

  ampliar() {
    if (this.dialogo) { this.dialogo.close(); return; }
    const d = this.dialogo = document.createElement('dialog'); d.className = 'fig-dialogo'; const hueco = document.createElement('div'); hueco.className = 'fig-hueco'; hueco.style.height = this.nodo.offsetHeight + 'px';
    const padre = this.nodo.parentNode; padre.insertBefore(hueco, this.nodo); d.append(this.nodo); document.body.append(d); this.nodo.classList.add('ampliada'); this.rotular(true); this.vistas.forEach(v => v.activar?.(true));
    d.addEventListener('close', () => { hueco.replaceWith(this.nodo); d.remove(); this.dialogo = null; this.nodo.classList.remove('ampliada'); this.rotular(false); this.vistas.forEach(v => v.activar?.(false)); this.cambiar(); this.bAmpliar.focus({ preventScroll: true }); }, { once: true });
    d.addEventListener('click', e => { if (e.target === d) d.close(); }); d.showModal(); this.cambiar();
  }
  soltar() { this.muerta = true; this.dialogo?.close(); this.io.disconnect(); this.quitar.forEach(f => f()); this.vistas.forEach(v => v.soltar()); }
}

// ---- registro: cada módulo de js/figuras declara sus figuras con definir() ----
const registro = new Map();
export const definir = (id, montar) => registro.set(id, montar);
export const figurasDefinidas = () => [...registro.keys()];
export async function montarFigura(nodo, id, op = {}) {
  const f = registro.get(id); if (!f) { nodo.classList.add('fig'); nodo.innerHTML = '<p class="fig-error"></p>'; nodo.firstChild.textContent = T`Falta la figura «${id}».`; return null; }
  const fig = new Figura(nodo, { id, ...op }); try { await f(fig, op); for (const [k, v] of Object.entries(op.pon || {})) fig.usados[k]?.poner(v !== '' && !isNaN(v) ? +v : v); fig.cambiar(); } catch (e) { fig.romper(e); } return fig;
}

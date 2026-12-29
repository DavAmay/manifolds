// Láminas: las figuras se montan al acercarse a ellas y se sueltan al cambiar de página.
import { montarFigura, figurasDefinidas } from '../escena/figura.js';

const MODULOS = { cap1: () => import('../figuras/cap1.js'), cap2: () => import('../figuras/cap2.js'), cap3: () => import('../figuras/cap3.js'), cap4: () => import('../figuras/cap4.js'), diagrama: () => import('../figuras/diagrama.js'), portada: () => import('../figuras/portada.js'), apendice: () => import('../figuras/apendice.js'), laboratorio: () => import('../figuras/laboratorio.js') };

/** «evoluta cual=parabola» o «diagrama antipodal cartas» → {fig, caso, modo, pon:{control: valor}} */
export function leerLamina(texto) {
  const [fig, ...r] = texto.trim().split(/\s+/), pon = Object.fromEntries(r.filter(x => x.includes('=')).map(x => x.split('='))), [caso, modo] = r.filter(x => !x.includes('=')); return { fig, caso, modo, pon };
}
export class Figuras {
  constructor(preferido) { this.vivas = []; this.pref = preferido; this.faltan = new Set(); this.mirar(); }
  /** Las figuras se montan antes de que se vean. En el modo libro las páginas se desplazan dentro del marco, y el margen del observador solo cuenta desde la raíz que se le da. */
  mirar(raiz = null) { this.io?.disconnect(); this.io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && this.faltan.delete(e.target)) { this.io.unobserve(e.target); this.montar(e.target); } }), raiz ? { root: raiz, rootMargin: '0px 200%' } : { rootMargin: '900px' }); this.faltan.forEach(n => this.io.observe(n)); }
  buscar(raiz) { raiz.querySelectorAll('[data-figura]').forEach(n => { this.faltan.add(n); this.io.observe(n); }); return this; }
  async montar(n) {
    const id = n.dataset.figura; for (const m of [this.pref, ...Object.keys(MODULOS)]) { if (figurasDefinidas().includes(id)) break; if (MODULOS[m]) await MODULOS[m]().catch(e => console.error(e)); } if (this.muerto) return;
    n.classList.remove('lamina-hueco'); const f = await montarFigura(n, id, { caso: n.dataset.caso, modo: n.dataset.modo, pon: n.dataset.pon ? JSON.parse(n.dataset.pon) : undefined }); if (f) this.vivas.push(f); this.alMontar?.();
  }
  soltar() { this.muerto = true; this.io.disconnect(); this.vivas.forEach(f => f.soltar()); }
}

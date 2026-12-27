// Utilidades de interfaz: creación de nodos, iconos, avisos y reloj de estudio.
import { almacen } from './plataforma.js';
import { T, idioma } from '../idioma/idioma.js';

/** Texto que no se traduce: lo que escribió quien estudia. */
export const lit = s => document.createTextNode(s);
const DICHO = new Set(['aria-label', 'title', 'placeholder', 'alt']);
/** Dentro de una frase, «§3-4» no se parte por el guion. */
const entero = s => s.replace(/(\s§\d+)-(?=\d)/g, '$1-\u2060');
/** Crea un nodo. Los textos de la interfaz se escriben en español y pasan aquí por el diccionario. */
export const h = (t, a, ...hijos) => {
  const e = document.createElement(t);
  for (const [k, v] of Object.entries(a || {})) { if (v == null || v === false) continue; if (k === 'html') e.innerHTML = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'class') e.className = v; else if (k === 'value') e.value = v; else e.setAttribute(k, v === true ? '' : DICHO.has(k) ? T(v) : v); }
  e.append(...hijos.flat(3).filter(x => x != null && x !== false).map(x => typeof x === 'string' && t !== 'code' ? entero(T(x)) : x)); return e;
};
const S = (d, o = '') => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" ${o}>${d}</svg>`;
export const ICONO = {
  indice: S('<path d="M4 6h16M4 12h16M4 18h10"/>'), cuaderno: S('<path d="M6 3.500h12.500v17H6zM6 7H4M6 12H4M6 17H4M9.500 8h6M9.500 12h6"/>'), cerrar: S('<path d="M5 5l14 14M19 5L5 19"/>'), atras: S('<path d="M14.500 5l-7 7 7 7"/>'), adelante: S('<path d="M9.500 5l7 7-7 7"/>'),
  camara: S('<path d="M4 7.500h3.500L9 5h6l1.500 2.500H20v11.500H4z"/><circle cx="12" cy="13" r="3.500"/>'), enviar: S('<path d="M4 12l16-8-5 16-3.500-6.500z"/>'), nube: S('<path d="M7 18.500a4 4 0 0 1-.4-8A5.500 5.500 0 0 1 17.300 9 4.300 4.300 0 0 1 17 18.500z"/>'), candado: S('<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>'), reloj: S('<circle cx="12" cy="12.500" r="7.500"/><path d="M12 8.500v4l2.500 2"/>'), libro: S('<path d="M12 6.500C10 5 7 4.500 4 5v13.500c3-.500 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.500-6 0-8 1.500zM12 6.500V20"/>'), bien: S('<path d="M5 12.500l4.500 4.500L19 7.500"/>'), copiar: S('<path d="M8.500 8.500H19V20H8.500zM15.500 8.500V4H5v11.500h3.500"/>'), bajar: S('<path d="M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 20h14"/>')
};
export const icono = n => { const s = document.createElement('span'); s.className = 'ico'; s.innerHTML = ICONO[n]; return s; };

let avisoNodo, avisoReloj;
export function aviso(texto, ms = 4200) { avisoNodo ||= document.body.appendChild(h('div', { class: 'aviso', role: 'status' })); avisoNodo.textContent = T(texto); avisoNodo.classList.add('ver'); clearTimeout(avisoReloj); avisoReloj = setTimeout(() => avisoNodo.classList.remove('ver'), ms); }

/** Área de texto que crece con el contenido y guarda sola lo escrito. */
export function area({ valor = '', etiqueta, guardar, filas = 2, ...a }) {
  const t = h('textarea', { rows: filas, 'aria-label': etiqueta, placeholder: etiqueta, spellcheck: 'true', ...a }); t.value = valor; const crecer = () => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; }; let r;
  t.addEventListener('input', () => { crecer(); clearTimeout(r); r = setTimeout(() => guardar?.(t.value), 500); }); t.addEventListener('blur', () => { clearTimeout(r); guardar?.(t.value); }); requestAnimationFrame(crecer); t.crecer = crecer; return t;
}
export const fecha = t => new Date(t).toLocaleDateString(idioma(), { day: 'numeric', month: 'long' });
export const hoy = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const dia = (t = Date.now()) => { const d = new Date(t); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
export const duracion = s => { const m = Math.round(s / 60); return m < 1 ? T('menos de 1 min') : m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60 ? m % 60 + ' min' : ''}`.trim(); };

// ---------- reloj de estudio: cuenta solo el tiempo con la página a la vista y actividad reciente ----------
let tema = null, ultima = Date.now(), acumulado = 0; const latidos = new Set();
for (const ev of ['pointerdown', 'pointermove', 'keydown', 'scroll', 'wheel']) document.addEventListener(ev, () => { ultima = Date.now(); }, { passive: true, capture: true });
const volcar = () => { if (!tema || acumulado < 5) return; const d = hoy(), k = tema, s = acumulado; acumulado = 0; almacen.cambiar('bitacora', d, a => ({ s: { ...a.s, [k]: (a.s?.[k] || 0) + s } })); };
setInterval(() => { if (document.visibilityState !== 'visible' || !tema || Date.now() - ultima > 24e4) return; acumulado += 5; latidos.forEach(f => f(5)); if (acumulado >= 60) volcar(); }, 5000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') volcar(); });
export const estudiar = k => { if (k !== tema) { volcar(); tema = k; ultima = Date.now(); } };
export const alLatir = f => { latidos.add(f); return () => latidos.delete(f); };

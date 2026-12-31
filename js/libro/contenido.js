// Carga los textos de contenido/ y los deja analizados y numerados.
import { analizar, numerar, recorrer, aHTML, aTexto, enLinea, escapar, enteros } from './marcado.js';
import { SECCIONES } from './indice.js';
import { T, idioma } from '../idioma/idioma.js';

let docs = new Map(), losHilos = { presentacion: '', lista: [] }, todo, lengua;
export function analizarEjercicios(texto, sec) {
  const o = []; let e, k;
  for (const l of texto.replace(/\r/g, '').split('\n')) {
    const m = /^## (\d+)(\*?) \| (\d+) \| (.+)$/.exec(l); if (m) { e = { id: `${sec}-${m[1]}`, sec, n: +m[1], estrella: !!m[2], p: m[3], tema: m[4], clave: false, criterio: '', errata: '', figura: '', pistas: [] }; o.push(e); k = null; continue; } if (!e) continue;
    const q = /^(clave|criterio|pista|errata|figura): (.*)$/.exec(l); if (q) { k = q[1]; if (k === 'clave') e.clave = /^s/.test(q[2]); else if (k === 'pista') e.pistas.push(q[2]); else e[k] = q[2]; } else if (l.trim() && k && k !== 'clave') { if (k === 'pista') e.pistas[e.pistas.length - 1] += '\n' + l; else e[k] += '\n' + l; } else if (l.trim()) throw new Error(`${sec}: línea suelta en los ejercicios: ${l.slice(0, 60)}`);
  }
  return o;
}
/** Los hilos de contenido/hilos.md: cada uno es una idea que pasa de una pregunta de fondo a otra. */
export function analizarHilos(t) {
  const d = analizar(t), lista = []; let H;
  for (const b of d.bloques) {
    if (b.t === 'titulo') lista.push(H = { id: b.id, titulo: b.texto, intro: [], pasos: [], fin: [] }); else if (b.t === 'parrafo') H[H.pasos.length ? 'fin' : 'intro'].push(b.texto);
    else if (b.t === 'lista') for (const x of b.items) { const m = /^\[\[(\d+-\d+)\/(f-[\w-]+)\]\]\. ([\s\S]+)$/.exec(x); if (!m) throw new Error(`hilos: línea mal escrita: ${x.slice(0, 60)}`); H.pasos.push({ sec: m[1], id: m[2], texto: m[3] }); }
  }
  return { presentacion: d.meta.objetivo?.[0] || '', lista };
}
const leer = async u => { const r = await fetch(u); if (!r.ok) throw new Error(`${u}: ${r.status}`); return r.text(); };
/** El texto en el idioma elegido o, si aún no está traducido, en español: {t, lengua}. */
export async function leerTexto(f, k = idioma()) { if (k !== 'es') try { return { t: await leer(`contenido/${k}/${f}`), lengua: k }; } catch { /* sin traducir */ } return { t: await leer(`contenido/${f}`), lengua: 'es' }; }
/** Ejercicios de una sección. El criterio, la figura y la marca de recomendado están solo en el archivo en español. */
async function leerEjercicios(sec, k) {
  const E = analizarEjercicios(await leer(`contenido/${sec}.ej.md`), sec); if (k === 'es') return E; const t = await leerTexto(sec + '.ej.md', k); if (t.lengua === 'es') return E;
  const O = new Map(analizarEjercicios(t.t, sec).map(e => [e.n, e])); return E.map(e => { const o = O.get(e.n); return o ? { ...e, tema: o.tema, errata: o.errata, pistas: o.pistas } : e; });
}
export function cargar() {
  const k = idioma(); if (todo && lengua === k) return todo; lengua = k; const M = new Map(); let hs;
  return todo = Promise.all([leerTexto('hilos.md', k).then(({ t }) => { hs = analizarHilos(t); }).catch(z => console.error('No se pudieron leer los hilos', z)), ...SECCIONES.map(async s => {
    try {
      const [{ t, lengua: l }, e] = await Promise.all([leerTexto(s.id + '.md', k), s.sinEj ? [] : leerEjercicios(s.id, k).catch(() => [])]), d = analizar(t);
      d.id = s.id; d.lengua = l; d.etiquetas = numerar(s.id, d); d.ejercicios = e; M.set(s.id, d);
    } catch (z) { console.error('No se pudo leer la sección', s.id, z); M.set(s.id, { id: s.id, error: z.message, bloques: [], etiquetas: new Map(), ejercicios: [], meta: {} }); }
  })]).then(() => { if (lengua !== k) return; docs = M; if (hs) losHilos = hs; });
}
export const doc = id => docs.get(id);

/** Devuelve la función que convierte [[id]] en un enlace con su número. */
export const refs = sec => (id, txt) => {
  let [s, k] = id.includes('/') ? id.split('/') : [sec, id]; const e = docs.get(s)?.etiquetas.get(k); if (!e) { console.warn(`Referencia rota: ${sec} → ${id}`); return txt || '<b class="roto">?</b>'; }
  const t = txt || (e.num ? `${{ Observación: 'Obs.' }[e.nombre] || e.nombre} ${e.num}` : escapar(e.titulo || e.nombre || k)); return `<a class="ref${t.length > 26 || t.includes('\u0001') ? ' larga' : ''}" href="#dc-${s}-${k}">${enteros(t)}</a>`;
};
export const contexto = (sec, extra = {}) => ({ sec, ref: refs(sec), ...extra });
export const html = (sec, bloques, extra) => aHTML(bloques, contexto(sec, extra));
export const linea = (sec, s) => enLinea(s, contexto(sec));
export const ejercicio = id => { const m = /^(\d+-\d+)-(\d+)$/.exec(id); return m && docs.get(m[1])?.ejercicios.find(e => e.n === +m[2]); };
/** Texto plano de unos bloques, para enviarlo a Claude: cada referencia queda como «Proposición 1-5.3» o con el texto que lleve. */
export const plano = (sec, bloques) => aTexto(bloques).replace(/\[\[\+[\w-]+\|([^\]]+)\]\]/g, '$1').replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, id, txt) => refs(sec)(id, txt).replace(/<[^>]+>/g, ''));
export const textoDe = sec => plano(sec, docs.get(sec).bloques);

/** Demostraciones del texto que se pueden intentar en el taller: {id, sec, titulo, enunciado, prueba}. */
export function demostracion(sec, id) {
  const d = docs.get(sec); if (!d) return null; let ultimo = null, r = null; const mira = L => { for (const b of L) { if (r) return; if (b.t !== 'bloque') continue; if (['proposicion', 'teorema', 'lema', 'corolario'].includes(b.tipo)) ultimo = b; if (b.tipo === 'demostracion' && b.id === id) { r = { id, sec, bloque: b, enunciado: ultimo }; return; } for (const p of b.partes) for (const q of p.pasos) mira(q); } }; mira(d.bloques); return r;
}
/** Preguntas de fondo de una sección, en orden, y una de ellas por su id. */
export const preguntasDe = sec => { const o = [], d = docs.get(sec); if (d) recorrer(d.bloques, b => { if (b.tipo === 'fondo') o.push(b); }); return o; };
export const pregunta = (sec, id) => preguntasDe(sec).find(b => b.id === id);
/** Un enunciado preciso, por su id. */
export const preciso = (sec, id) => { const b = docs.get(sec)?.etiquetas.get(id)?.bloque; return b?.tipo === 'preciso' ? b : null; };
/** Todos los hilos, y los que pasan por una pregunta: {hilo, sigue}, con la pregunta que viene después en cada uno. */
export const hilos = () => losHilos;
export const hilosDe = (sec, id) => losHilos.lista.flatMap(hilo => { const i = hilo.pasos.findIndex(p => p.sec === sec && p.id === id); return i < 0 ? [] : [{ hilo, sigue: hilo.pasos[i + 1] }]; });
/** Tarjetas de repaso que salen del propio texto: enunciados con título, ideas de demostración y preguntas. */
export function tarjetasDe(sec) {
  const o = [], d = docs.get(sec); let ult = null; if (!d) return o;
  recorrer(d.bloques, b => {
    if (b.t !== 'bloque') return; const g = `dc-${sec}-${b.id}`; const parte = n => b.partes.find(p => p.nombre === n)?.pasos.flat() || [];
    if (['definicion', 'proposicion', 'teorema', 'lema', 'corolario'].includes(b.tipo)) { ult = b; if (b.titulo) o.push({ id: g, sec, clase: T(b.tipo === 'definicion' ? 'Define con precisión' : 'Enuncia con todas sus hipótesis'), pregunta: [{ t: 'parrafo', texto: b.titulo }], respuesta: parte('') }); }
    if (b.tipo === 'demostracion' && ult && parte('idea').length) o.push({ id: g, sec, clase: T('Cuenta la idea de la demostración'), pregunta: [{ t: 'parrafo', texto: `[[${ult.id}]]${ult.titulo ? ' (' + ult.titulo + ')' : ''}${b.titulo ? ', ' + b.titulo : ''}` }], respuesta: parte('idea') });
    if (b.tipo === 'detente' || b.tipo === 'fondo') o.push({ id: g, sec, clase: b.titulo || T('Responde'), pregunta: parte(''), respuesta: parte('respuesta') });
  });
  return o;
}

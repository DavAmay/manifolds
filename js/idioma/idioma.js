// Idioma del sitio. El español es el de origen: las claves del diccionario (en.js) son las propias cadenas en español.
//   T('Cerrar')              cadena fija
//   T`Hoja ${i} de ${n}`     con huecos; en el diccionario es «Hoja {0} de {1}»
// No depende de ningún otro módulo, porque lo usan el motor, las figuras y la interfaz.
export const IDIOMAS = { es: 'Español', en: 'English' };
let actual = 'es', dic = null;
export const idioma = () => actual;
/** Lo que no está en el diccionario se queda en español. Las pruebas lo recogen en globalThis.sinTraducir, si existe. */
const dichas = new Set(), anota = s => { const p = globalThis.sinTraducir; if (p && /\p{L}/u.test(s) && !dichas.has(s.trim())) p.add(s.trim()); };
const busca = s => { const k = s.trim(), t = dic?.get(k); if (t === undefined) { if (dic) anota(s); return s; } return s === k ? t : s.replace(k, () => t); };
export function T(s, ...v) {
  if (!dic && typeof s === 'string') return s; if (typeof s !== 'string' && !s?.raw) return s;
  const r = typeof s === 'string' ? busca(s) : busca(s.reduce((a, x, i) => `${a}{${i - 1}}${x}`)).replace(/\{(\d)\}/g, (_, i) => v[i]); if (dic && globalThis.sinTraducir) dichas.add(r.trim()); return r;
}
/** Cambia de idioma. El diccionario se descarga la primera vez que hace falta. */
export async function ponerIdioma(k) {
  const d = k !== 'es' && IDIOMAS[k] ? new Map(Object.entries((await import(`./${k}.js`)).default)) : null; dic = d; actual = d ? k : 'es';
}

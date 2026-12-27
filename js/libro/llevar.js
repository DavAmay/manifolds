// Llevar un trabajo a la aplicación de Claude con la cuenta de quien estudia, y traer de vuelta la respuesta.
// Sirve donde la página no puede hablar con Claude por sí misma: GitHub Pages, un archivo local o la app nativa.
import { h, icono, aviso, area } from './dom.js';
import { T } from '../idioma/idioma.js';
import { copiar, descargar, puenteNativo } from './plataforma.js';

/** o: {titulo, texto, imagenes:[{blob, nombre}], motivo, alPegar(crudo) → mensaje de error o nada} */
export async function llevarAClaude(o) {
  const n = o.imagenes?.length || 0, F = (o.imagenes || []).map(x => new File([x.blob], x.nombre, { type: x.blob.type || 'image/png' })), hojas = n === 1 ? T('la imagen') : T`las ${n} imágenes`;
  if (await puenteNativo('revisar', { texto: o.texto, imagenes: F })) return;
  const d = h('dialog', { class: 'llevar', 'aria-label': o.titulo }), cerrar = () => d.close(), comparte = !!navigator.canShare?.(n ? { files: F, text: o.texto } : { text: o.texto }) && matchMedia('(pointer: coarse)').matches;
  const copia = async () => { const ok = await copiar(o.texto); aviso(ok ? 'Texto copiado.' : 'No se pudo copiar. Prueba con otro navegador.'); return ok; };
  const paso1 = h('li', {}, h('p', {}, comparte ? (n ? T`Comparte el texto y ${hojas} con la aplicación de Claude.` : 'Comparte el texto con la aplicación de Claude.') : n ? T`Copia el texto y descarga ${hojas}.` : 'Copia el texto.'), h('div', { class: 'llevar-bot' },
    comparte ? h('button', { type: 'button', class: 'b lleno', onclick: async () => { await copiar(o.texto); try { await navigator.share(n ? { files: F, text: o.texto } : { text: o.texto }); } catch (e) { if (e.name !== 'AbortError') aviso('No se pudo compartir. Usa «Copiar el texto».', 6000); } } }, icono('enviar'), 'Compartir') : null,
    h('button', { type: 'button', class: comparte ? 'b' : 'b lleno', onclick: copia }, 'Copiar el texto'), n ? h('button', { type: 'button', class: 'b', onclick: async () => { for (const f of F) await descargar(f.name, f); } }, icono('bajar'), n === 1 ? 'Descargar la imagen' : 'Descargar las imágenes') : null));
  const paso2 = h('li', {}, h('p', {}, n ? T`En un chat nuevo de Claude, pega el texto y adjunta ${hojas}.` : 'En un chat nuevo de Claude, pega el texto.', ' ', 'Es tu cuenta de siempre: no hace falta una API ni pagar aparte.'), h('div', { class: 'llevar-bot' }, h('a', { class: 'b', href: 'https://claude.ai/new', target: '_blank', rel: 'noopener' }, 'Abrir Claude')));
  const ta = o.alPegar && area({ etiqueta: 'Pega aquí la respuesta completa', filas: 3 }), paso3 = ta && h('li', {}, h('p', {}, 'Copia la respuesta de Claude y tráela aquí. Quedará guardada junto a este intento.'), ta, h('div', { class: 'llevar-bot' }, h('button', { type: 'button', class: 'b', onclick: () => { const m = o.alPegar(ta.value.replace(/^```\w*[ \t]*$/gm, '').trim()); if (m) { aviso(m, 7000); return; } cerrar(); aviso('Revisión guardada.'); } }, 'Guardar la revisión')));
  d.append(h('header', {}, h('h2', {}, o.titulo), h('button', { type: 'button', class: 'fig-icono', 'aria-label': 'Cerrar', onclick: cerrar }, icono('cerrar'))), ...(o.motivo ? [h('p', { class: 'tenue' }, o.motivo)] : []), h('ol', {}, paso1, paso2, paso3)); document.body.append(d); d.addEventListener('close', () => d.remove()); d.addEventListener('click', e => { if (e.target === d) cerrar(); }); d.showModal();
}

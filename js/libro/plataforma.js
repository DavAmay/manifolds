// Lo que cambia según dónde se abra el sitio.
//   Dentro de Claude: window.claude.use(…) da la base de datos, los archivos, Claude y la sesión.
//   Fuera (GitHub Pages, archivo local): todo queda en este navegador, en IndexedDB.
// El resto del programa solo usa lo que exporta este módulo.

import { T } from '../idioma/idioma.js';

export const enClaude = !!window.claude?.use;
const pedidas = {};
/** Capacidad de Claude, o null si aquí no existe. Puede tardar: nunca se espera antes de dibujar. */
export const cap = n => pedidas[n] ||= enClaude ? Promise.resolve(window.claude.use(n)).catch(() => null) : Promise.resolve(null);

// ---------- avisos entre módulos ----------
const oyentes = new Map();
export const alSuceder = (ev, f) => { if (!oyentes.has(ev)) oyentes.set(ev, new Set()); oyentes.get(ev).add(f); return () => oyentes.get(ev).delete(f); };
export const avisar = (ev, d) => oyentes.get(ev)?.forEach(f => { try { f(d); } catch (e) { console.error(e); } });

// ---------- copia local (IndexedDB; si está bloqueada, solo memoria) ----------
const bd = new Promise(ok => { try { const p = indexedDB.open('variedades', 1); p.onupgradeneeded = () => { p.result.createObjectStore('docs'); p.result.createObjectStore('blobs'); }; p.onsuccess = () => ok(p.result); p.onerror = p.onblocked = () => ok(null); } catch { ok(null); } });
const tx = async (tabla, modo, f) => { const b = await bd; if (!b) return; return new Promise((ok, mal) => { let r; const t = b.transaction(tabla, modo); r = f(t.objectStore(tabla)); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => mal(t.error); }).catch(e => { console.warn('IndexedDB', e); }); };
export const local = { poner: (k, v, t = 'docs') => tx(t, 'readwrite', s => s.put(v, k)), leer: (k, t = 'docs') => tx(t, 'readonly', s => s.get(k)), quitar: (k, t = 'docs') => tx(t, 'readwrite', s => s.delete(k)),
  prefijo: async p => { const o = {}; await tx('docs', 'readonly', s => { const c = s.openCursor(IDBKeyRange.bound(p, p + '\uffff')); c.onsuccess = () => { const q = c.result; if (q) { o[q.key] = q.value; q.continue(); } }; return c; }); return o; } };

// ---------- documentos ----------
// Cada documento lleva _t (hora de la última escritura) y, si se borró, _b. Gana siempre el más reciente.
// Ligeras: se cargan enteras y se escuchan. Pesadas (la tinta): se abren de una en una.
const LIGERAS = ['progreso', 'intentos', 'revisiones', 'cuadernos', 'tarjetas', 'bitacora'];
const mem = new Map(), estadoDoc = new Map(); let base = null, col = null;
export const estado = { texto: enClaude ? 'conectando' : 'local', detalle: '' };
const ponEstado = (t, d = '') => { if (estado.texto !== t || estado.detalle !== d) { estado.texto = t; estado.detalle = d; avisar('estado', estado); } };
const K = (c, id) => c + '/' + id, limpio = d => { if (!d || d._b) return null; return d; };

export const almacen = {
  leer: (c, id) => limpio(mem.get(K(c, id))),
  lista: c => { const o = []; for (const [k, d] of mem) if (k.startsWith(c + '/') && !d._b) o.push({ id: k.slice(c.length + 1), ...d }); return o; },
  /** Reemplaza el documento completo. */
  guardar(c, id, d) { const k = K(c, id), n = { ...d, _t: Math.max(Date.now(), (mem.get(k)?._t || 0) + 1) }; delete n.id; mem.set(k, n); local.poner(k, n); if (!LIGERAS.includes(c)) escucharDoc(k); subir(k); avisar('doc', { col: c, id }); return n; },
  cambiar(c, id, f) { const a = this.leer(c, id) || {}; return this.guardar(c, id, { ...a, ...(typeof f === 'function' ? f(a) : f) }); },
  borrar(c, id) { this.guardar(c, id, { _b: 1 }); },
  /** Abre un documento pesado: devuelve lo que haya aquí y avisa ('doc') si llega algo más nuevo. */
  async abrir(c, id) { const k = K(c, id); if (!mem.has(k)) { const d = await local.leer(k); if (d && !mem.has(k)) mem.set(k, d); } escucharDoc(k); return limpio(mem.get(k)); },
  cerrar(c, id) { const k = K(c, id), e = estadoDoc.get(k); e?.baja?.(); if (e) e.baja = null; },
  listo: null
};
almacen.listo = (async () => { for (const c of LIGERAS) for (const [k, d] of Object.entries(await local.prefijo(c + '/') || {})) if (!mem.has(k)) mem.set(k, d); })();

const ficha = k => { let e = estadoDoc.get(k); if (!e) estadoDoc.set(k, e = {}); return e; };
const recibir = (k, d) => { const a = mem.get(k); if (a && a._t >= (d._t || 0)) return false; mem.set(k, d); local.poner(k, d); const i = k.indexOf('/'); avisar('doc', { col: k.slice(0, i), id: k.slice(i + 1), remoto: true }); return true; };
let pendientes = 0;
function subir(k, espera = 1200) {
  const e = ficha(k); e.sucio = true; if (!base || !e.leido && !coleccionLeida.has(k.split('/')[0])) return; if (e.enVuelo) return; clearTimeout(e.reloj);
  e.reloj = setTimeout(async () => {
    e.sucio = false; e.enVuelo = true; pendientes++; ponEstado('guardando'); const d = mem.get(k);
    try { const j = JSON.stringify(d); if (j.length > 250000) throw { code: 'grande' }; await base(k).set(JSON.parse(j)); e.fallos = 0; }
    catch (z) { const c = z?.code; e.sucio = true; e.fallos = (e.fallos || 0) + 1; ponEstado('error', c === 'grande' ? 'Una hoja tiene demasiados trazos: sigue en una hoja nueva.' : c === 'quota_exceeded' ? 'La base de datos del artefacto está llena.' : 'No se pudo guardar en Claude. Tu trabajo sigue en este dispositivo.'); if (c === 'grande' || c === 'quota_exceeded' || c === 'invalid_argument' || c === 'revoked') e.sucio = false; }
    e.enVuelo = false; pendientes--; if (e.sucio) subir(k, e.fallos ? Math.min(60000, 4000 * 2 ** e.fallos) : 1200); else if (!pendientes && estado.texto === 'guardando') ponEstado('guardado');
  }, espera);
}
const coleccionLeida = new Set();
function escucharDoc(k) {
  const e = ficha(k); if (!base || e.baja || coleccionLeida.has(k.split('/')[0])) return;
  e.baja = base(k).onSnapshot(s => { if (s.exists) recibir(k, s.data()); if (!s.metadata.fromCache && !e.leido) { e.leido = true; const a = mem.get(k); if (a && a._t > (s.exists ? s.data()._t || 0 : 0)) subir(k, 0); } }, () => { e.baja = null; });
}
(async () => {
  const [db, user] = await Promise.all([cap('db'), cap('user')]); if (!db) { ponEstado('local'); return; }
  const id = await user?.id?.().catch(() => null); if (!id) { ponEstado('local'); return; }
  await almacen.listo; col = c => db.collection(`data/users/${id}/v/${c}`); base = k => { const i = k.indexOf('/'); return col(k.slice(0, i)).doc(k.slice(i + 1)); }; sesion.uid = id;
  const reloj = setTimeout(() => ponEstado('error', 'La base de datos no responde. Tu trabajo se guarda en este dispositivo.'), 10000); let faltan = LIGERAS.length;
  for (const c of LIGERAS) col(c).onSnapshot(s => {
    const vistos = new Set(); for (const d of s.docs) { vistos.add(d.id); recibir(K(c, d.id), d.data()); }
    if (s.metadata.fromCache || coleccionLeida.has(c)) return; coleccionLeida.add(c);
    const rem = new Map(s.docs.map(d => [d.id, d.data()._t || 0])); for (const [k, d] of mem) if (k.startsWith(c + '/') && d._t > (rem.get(k.slice(c.length + 1)) ?? 0)) subir(k, 0);
    if (!--faltan) { clearTimeout(reloj); if (!pendientes) ponEstado('guardado'); avisar('sincronizado'); }
  }, e => { clearTimeout(reloj); ponEstado('error', 'Se perdió la conexión con la base de datos. Tu trabajo se guarda en este dispositivo.'); console.warn(e); });
  for (const k of estadoDoc.keys()) if (!LIGERAS.includes(k.split('/')[0])) escucharDoc(k);
})();

// ---------- fotos ----------
export async function subirFoto(blob) {
  const a = await cap('assets'), clave = 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); await local.poner(clave, blob, 'blobs');
  if (!a) return { local: clave }; try { const r = await a.upload(blob); return { id: r.id, local: clave }; } catch (e) { console.warn(e); return { local: clave, aviso: e.message || T('No se pudo subir la foto; quedó en este dispositivo.') }; }
}
const urls = new Map();
export async function urlDeFoto(f) { if (urls.has(f.local)) return urls.get(f.local); const b = f.local && await local.leer(f.local, 'blobs'); const u = b ? URL.createObjectURL(b) : f.id ? '/_blob/' + f.id : ''; if (b) urls.set(f.local, u); return u; }
export async function blobDeFoto(f) { const b = f.local && await local.leer(f.local, 'blobs'); if (b) return b; const im = new Image(); im.src = '/_blob/' + f.id; await im.decode(); const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); return new Promise(ok => c.toBlob(ok, 'image/jpeg', .9)); }

// ---------- Claude ----------
const ERRORES = {
  not_granted: 'La página no tiene permiso para usar Claude. Recárgala si quieres que te lo vuelva a pedir.', sampling_disabled: 'Claude no está disponible para esta cuenta.', rate_limited: 'Has llegado a un límite de uso. Espera un poco y vuelve a intentarlo.', session_expired: 'Tu sesión caducó. Vuelve a entrar en Claude.',
  refused: 'Claude no quiso responder a este mensaje.', image_rejected: 'Una de las imágenes no se pudo leer. Prueba con otra foto.', images_unavailable: 'Aquí no se pueden enviar imágenes. Escribe la demostración con el teclado o envíala a tu sesión.', prompt_too_large: 'El texto es demasiado largo para una sola revisión.', empty_completion: 'Claude no devolvió ninguna respuesta. Inténtalo otra vez.', cancelled: ''
};
export const mensajeDe = e => T(ERRORES[e?.code] ?? 'La conexión con Claude falló. Inténtalo otra vez.');
/** Pregunta a Claude. op: {imagenes:[Blob], alTexto(texto), signal}. Lanza {code, text?}. */
export async function preguntar(entrada, { imagenes, alTexto, signal } = {}) {
  const s = await cap('sample'); if (!s) throw { code: 'not_granted' };
  const o = { modelTier: 'complex', cache: false, signal }; if (alTexto) o.onText = ({ text }) => alTexto(text); if (imagenes?.length) o.images = imagenes; return s(entrada, o);
}
export const hayClaude = async () => !!(await cap('sample'));
export const limiteImagenes = async () => { const s = await cap('sample'); return (s && await s.limits().catch(() => null))?.images?.maxCount || 0; };

// ---------- la sesión de Claude Code que cuida este sitio ----------
export const sesion = {
  uid: null,
  async estado() { const c = await cap('comments'); return c?.canSendToClaude ? c.canSendToClaude().catch(() => 'off') : 'off'; },
  async enviar(nodo, texto) { const c = await cap('comments'); return c.sendToClaude({ anchor: await c.anchorFor(nodo), text: texto }); }
};

// ---------- archivos y portapapeles ----------
export async function descargar(nombre, datos, tipo = 'application/octet-stream') {
  const b = datos instanceof Blob ? datos : new Blob([datos], { type: tipo }), d = await cap('downloads'); if (d) { try { await d.save({ filename: nombre, data: b }); } catch (e) { if (e.code !== 'declined') throw e; } return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nombre; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
export async function copiar(t) { try { await navigator.clipboard.writeText(t); return true; } catch { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { /* sin portapapeles */ } a.remove(); return ok; } }

// ---------- app nativa ----------
const aBase64 = b => new Promise((ok, mal) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => mal(r.error); r.readAsDataURL(b); });
const deBase64 = u => { const [, t, d] = /^data:([^;,]+);base64,(.*)$/s.exec(u), s = atob(d), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return new Blob([b], { type: t }); };
/** Si el sitio corre dentro de una app con WKWebView, le pasa el encargo (docs/APP.md). Devuelve true si lo recibió. */
export async function puenteNativo(accion, { texto, imagenes = [] }) { const p = window.webkit?.messageHandlers?.variedades; if (!p) return false; try { p.postMessage({ accion, texto, imagenes: await Promise.all(imagenes.map(async f => ({ nombre: f.name, datos: await aBase64(f) }))) }); return true; } catch (e) { console.warn(e); return false; } }

// ---------- copia completa del trabajo: un archivo JSON que se puede llevar a otro dispositivo ----------
const COLECCIONES = [...LIGERAS, 'tinta'], FORMATO = 'variedades-copia';
export async function exportar() {
  await almacen.listo; const docs = { ...(await local.prefijo('') || {}) }; for (const [k, d] of mem) if (!docs[k] || (d._t || 0) >= (docs[k]._t || 0)) docs[k] = d;
  const hojas = new Set(), fotos = {}; for (const c of almacen.lista('cuadernos')) (c.hojas || []).forEach(i => hojas.add(i)); for (const a of almacen.lista('intentos')) (a.hojas || []).forEach(i => hojas.add(i));
  for (const i of hojas) if (!docs['tinta/' + i] && base) { const s = await base('tinta/' + i).get().catch(() => null); if (s?.exists) docs['tinta/' + i] = s.data(); }
  for (const a of almacen.lista('intentos')) for (const f of a.fotos || []) if (f.local && !fotos[f.local]) try { fotos[f.local] = await aBase64(await blobDeFoto(f)); } catch { /* foto que ya no está en ningún sitio */ }
  return { formato: FORMATO, version: 1, fecha: new Date().toISOString(), docs, fotos };
}
/** Mezcla una copia con lo que ya hay: en cada documento gana la versión más reciente. Devuelve cuántos cambiaron. */
export async function importar(o) {
  if (o?.formato !== FORMATO || typeof o.docs !== 'object') throw new Error(T('Ese archivo no es una copia de este sitio.')); await almacen.listo; let n = 0;
  for (const [k, u] of Object.entries(o.fotos || {})) if (/^f[a-z0-9]+$/.test(k) && /^data:image\//.test(u) && !await local.leer(k, 'blobs')) await local.poner(k, deBase64(u), 'blobs');
  for (const [k, d] of Object.entries(o.docs)) { const c = k.split('/')[0]; if (!COLECCIONES.includes(c) || k.split('/').length !== 2 || typeof d !== 'object' || !d) continue; if (!mem.has(k)) { const v = await local.leer(k); if (v) mem.set(k, v); } if (recibir(k, d)) { n++; if (c === 'tinta') escucharDoc(k); subir(k, 0); } } return n;
}

// ---------- preferencias de este dispositivo ----------
const PREDET = { idioma: 'es', lectura: 'auto', tam: 19, modo: 'corrido', estudio: 'activo', precisos: 'tocar', dedo: true, papel: 'cuadros' };
let pref = { ...PREDET }; try { pref = { ...PREDET, ...JSON.parse(localStorage.getItem('v-pref') || '{}') }; } catch { /* almacenamiento bloqueado */ }
export const ajustes = { ...pref }; export const ajustar = c => { Object.assign(ajustes, c); try { localStorage.setItem('v-pref', JSON.stringify(ajustes)); } catch { /* idem */ } avisar('ajustes', c); };
export const nuevoId = (p = '') => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

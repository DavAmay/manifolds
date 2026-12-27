// El taller: el lugar donde se pelea con un ejercicio o con una demostración del texto.
// Hojas a mano, teclado o fotos; reloj; pistas que se abren con tiempo y escribiendo dónde te atascaste; revisión.
import { h, icono, area, aviso, fecha, duracion, estudiar, alLatir } from './dom.js';
import { almacen, alSuceder, preguntar, hayClaude, limiteImagenes, mensajeDe, sesion, subirFoto, urlDeFoto, blobDeFoto, descargar, cap, nuevoId } from './plataforma.js';
import { cargar, doc, ejercicio, demostracion, html, linea, refs } from './contenido.js';
import { aTexto, NOMBRES } from './marcado.js';
import { seccion } from './indice.js';
import { Hojas, imagenes, hojaPNG } from './tinta.js';
import { Figuras, leerLamina } from './laminas.js';
import { llevarAClaude } from './llevar.js';
import { pedirRevision, pedirPista, pedirCharla, leerRevision, seguro, DUDAS } from './revision.js';

const MIN_PISTA = 15, ESTADO = { correcta: 'bien', huecos: 'huecos', error: 'error' };
const MIENTRAS = ['Escribe con fórmulas qué sabes y qué quieres. ¿Se parecen en algo?', 'Haz un dibujo de un caso concreto y señala en él cada letra del enunciado.', 'Prueba con el caso más sencillo que no sea trivial: una circunferencia, una hélice, una esfera.', '¿Qué hipótesis no has usado todavía? ¿Qué pasaría sin ella?', 'Si la condición es una igualdad que vale para todo valor del parámetro, derívala.', 'Supón que ya lo has demostrado. ¿Cuál habría sido la línea anterior?', '¿Qué resultado de la sección tiene una conclusión parecida a la que buscas?', 'Intenta demostrar lo contrario y mira dónde se rompe.', 'Explícalo en voz alta, como si se lo contaras a alguien que sabe cálculo.'];

/** Identifica el objetivo: ej-1-5-7 (ejercicio del libro) o dem-1-5-dem-plana (demostración del texto). */
export function objetivo(obj) {
  let m = /^ej-((\d+-\d+)-\d+)$/.exec(obj); if (m) { const ej = ejercicio(m[1]); return ej && { obj, sec: m[2], ej, titulo: `Ejercicio ${ej.n}`, volver: `#dc-${m[2]}-ejercicios` }; }
  m = /^dem-(\d+-\d+)-(.+)$/.exec(obj); const d = m && demostracion(m[1], m[2]); if (!d) return null; const e = d.enunciado;
  return { obj, sec: m[1], dem: d, titulo: `${NOMBRES[e.tipo]} ${e.num}`, volver: `#dc-${m[1]}-${e.id}`, enunciado: aTexto([e]), prueba: aTexto([d.bloque]), pistas: ['idea', 'esqueleto'].map(n => d.bloque.partes.find(p => p.nombre === n)).filter(Boolean) };
}
export const intentosDe = obj => almacen.lista('intentos').filter(a => a.obj === obj).sort((a, b) => a.n - b.n);
export const estadoDe = obj => { const L = intentosDe(obj); return L.some(a => a.estado === 'bien') ? 'bien' : L.at(-1)?.estado || 'nuevo'; };
const revisionesDe = a => almacen.lista('revisiones').filter(r => r.obj === a.obj && r.n === a.n).sort((x, y) => y.f - x.f);

let vivo = null;
export function cerrarTaller() { vivo?.soltar(); vivo = null; }
export async function vistaTaller(raiz, obj, n) {
  cerrarTaller(); await Promise.all([cargar(), almacen.listo]); const o = objetivo(obj); if (!o) { raiz.append(h('div', { class: 'vacio' }, h('p', {}, 'No encuentro ese ejercicio.'), h('a', { class: 'b', href: '#portada' }, 'Ir al índice'))); return; }
  const L = intentosDe(obj); let a = structuredClone(L.find(x => x.n === n) || L.at(-1) || { obj, n: 1, creado: Date.now(), seg: 0, estado: 'curso', enun: '', texto: '', hojas: [], fotos: [], atasco: [], pistas: [] }), existe = L.length > 0; const ultimo = !L.length || a.n === L.at(-1).n; delete a.id;
  const guardar = (c = {}) => { Object.assign(a, c); existe = true; const { ...d } = a; almacen.guardar('intentos', `${obj}~${a.n}`, d); };
  estudiar('e:' + obj); const quitar = []; let hojas, ctl = null, enviadas = 0;

  // ---------- información ----------
  const info = h('div', { class: 'taller-info' }), obra = h('div', { class: 'taller-obra' }), barra = h('div', { class: 'taller-barra' }), t = h('div', { class: 'taller' }, info, obra, barra); raiz.append(t);
  info.append(h('a', { class: 'volver', href: o.volver }, icono('atras'), `§${o.sec} ${seccion(o.sec).titulo}`), h('header', { class: 'taller-cab', id: 'taller-cab' }, h('h1', {}, o.titulo), h('p', { class: 'taller-ref' }, o.ej ? `do Carmo §${o.sec}, p. ${o.ej.p}. Abre el libro por ahí.` : 'Una demostración del texto. Escríbela con tus palabras.'), o.ej ? h('p', { class: 'taller-tema', html: linea(o.sec, o.ej.tema) }) : h('div', { class: 'taller-enun texto', html: html(o.sec, [o.dem.enunciado]).replace(/ id="[^"]*"/g, '') }), o.ej?.errata ? h('div', { class: 'errata', html: `<p><b>Errata del libro.</b> ${linea(o.sec, o.ej.errata)}</p>` }) : null));
  if (L.length > 1 || a.n > 1) info.append(h('p', { class: 'taller-intentos' }, 'Intentos: ', ...L.map(x => h('a', { href: `#${obj}-i${x.n}`, 'aria-current': x.n === a.n ? 'true' : null }, String(x.n)))));
  if (o.ej?.figura) { // la figura del ejercicio se monta al abrirla
    const { fig, caso, modo, pon } = leerLamina(o.ej.figura), hueco = h('div', { class: 'lamina-hueco', 'data-figura': fig, 'data-caso': caso, 'data-modo': modo, 'data-pon': JSON.stringify(pon) }); let figs = null; const d = h('details', { class: 'taller-figura' }, h('summary', {}, 'Ver una figura para este ejercicio'), hueco);
    d.addEventListener('toggle', () => { if (d.open && !figs) figs = new Figuras(seccion(o.sec).cap.figuras).buscar(d); }); quitar.push(() => figs?.soltar()); info.append(d);
  }
  if (o.ej) info.append(h('label', { class: 'campo' }, h('span', {}, 'El enunciado, con tus palabras'), area({ valor: a.enun, etiqueta: 'Qué tienes y qué hay que demostrar', guardar: v => { if (v !== a.enun) guardar({ enun: v }); } })));

  // ---------- pistas ----------
  const dPistas = h('section', { class: 'pistas' }); info.append(dPistas); const propias = o.ej ? o.ej.pistas.map(p => ({ html: linea(o.sec, p), txt: p })) : o.pistas.map(p => ({ html: html(o.sec, p.pasos.flat()), txt: aTexto(p.pasos.flat()) })); let atascado = false;
  const abrir = async () => {
    const k = a.pistas.length; if (k < propias.length) { guardar({ pistas: [...a.pistas, { k, seg: a.seg, f: Date.now() }] }); pintaPistas(); return; }
    const caja = h('div', { class: 'pista viva' }, h('p', { class: 'tenue' }, 'Leyendo lo que llevas')); dPistas.querySelector('.pistas-pie').replaceWith(caja); const { ims, ets } = await reunir(4);
    try { const r = await preguntar(pedirPista(o, a, k - propias.length, ets, [...propias.map(p => p.txt), ...a.pistas.filter(p => p.txt).map(p => p.txt)]), { imagenes: ims, alTexto: x => { caja.innerHTML = seguro(x); } }); guardar({ pistas: [...a.pistas, { k, seg: a.seg, f: Date.now(), txt: r.text }] }); } catch (e) { aviso(mensajeDe(e), 7000); } pintaPistas();
  };
  function pintaPistas() {
    dPistas.textContent = ''; const k = a.pistas.length, hay = k < propias.length, min = Math.floor(a.seg / 60), toca = MIN_PISTA * (k + 1); dPistas.append(h('h2', {}, 'Ayuda'));
    a.pistas.forEach((p, i) => dPistas.append(h('div', { class: 'pista' }, h('p', { class: 'pista-et' }, `Pista ${i + 1}`, h('span', {}, (p.txt ? 'de Claude, ' : 'abierta ') + (p.seg < 60 ? 'al empezar' : `a los ${duracion(p.seg)}`))), h('div', { html: p.txt ? seguro(p.txt) : propias[p.k]?.html || '' }))));
    const pie = h('div', { class: 'pistas-pie' }); dPistas.append(pie);
    if (!atascado) { pie.append(h('button', { type: 'button', class: 'b', onclick: () => { atascado = true; pintaPistas(); dPistas.querySelector('textarea')?.focus(); } }, 'Me atasqué'), h('details', { class: 'mientras' }, h('summary', {}, 'Mientras tanto, prueba esto'), h('ul', {}, barajar(MIENTRAS, a.creado + k).slice(0, 4).map(x => h('li', {}, x))))); return; }
    const ta = area({ etiqueta: 'Qué intentaste y en qué punto exacto no puedes seguir', filas: 3 }), pronto = min < toca; const b = h('button', { type: 'button', class: 'b ' + (pronto ? '' : 'lleno'), onclick: async () => { const v = ta.value.trim(); if (v.length < 20) { aviso('Descríbelo con una o dos frases. Muchas veces, al escribirlo, aparece la salida.'); ta.focus(); return; } atascado = false; guardar({ atasco: [...a.atasco, { txt: v, seg: a.seg, f: Date.now() }] }); if (!hay && !await hayClaude()) { aviso('No quedan pistas escritas y aquí no hay conexión con Claude.'); pintaPistas(); return; } await abrir(); } }, hay ? (pronto ? `Abrir la pista ${k + 1} antes de tiempo` : `Abrir la pista ${k + 1}`) : 'Pedir una pista a Claude');
    pie.append(ta, h('p', { class: 'tenue' }, pronto ? `Llevas ${duracion(a.seg)}. Esta pista está pensada para después de ${toca} minutos: lo que pruebes ahora, aunque falle, es lo que hace que luego la idea se quede.` : 'Escríbelo antes de abrirla. Quedará en tu bitácora y le servirá a Claude si le pides ayuda.'), b, h('button', { type: 'button', class: 'b liso', onclick: () => { const v = ta.value.trim(); if (v) guardar({ atasco: [...a.atasco, { txt: v, seg: a.seg, f: Date.now() }] }); atascado = false; pintaPistas(); } }, 'Sigo intentándolo'));
  } pintaPistas();

  // ---------- revisiones ----------
  const dRev = h('section', { class: 'revisiones', 'aria-live': 'polite' }); info.append(dRev);
  function pintaRevisiones() { if (ctl) return; dRev.textContent = ''; const R = revisionesDe(a); if (R.length) dRev.append(h('h2', {}, 'Revisión')); R.forEach((r, i) => dRev.append(tarjetaRevision(r, i === 0)));
    if (a.estado === 'bien') dRev.append(h('label', { class: 'campo' }, h('span', {}, '¿Qué fue lo que te destrabó?'), area({ valor: a.destrabo || '', etiqueta: 'Una frase para tu yo de dentro de un mes', guardar: v => { if (v !== (a.destrabo || '')) guardar({ destrabo: v }); } }))); }
  function tarjetaRevision(r, abierta) {
    const x = r.crudo ? leerRevision(r.crudo) : r, c = h(abierta ? 'article' : 'details', { class: `revision v-${x.veredicto || 'nada'}` }), cab = h(abierta ? 'header' : 'summary', {}, h('b', {}, DUDAS[x.veredicto] || 'Revisión'), h('span', { class: 'tenue' }, ` ${r.via === 'sesion' ? 'por tu sesión' : 'por Claude'}, ${fecha(r.f)}`)); c.append(cab, cuerpoRevision(x));
    const charla = h('div', { class: 'charla' }); const pintaCharla = () => { charla.textContent = ''; (r.charla || []).forEach(q => charla.append(h('p', { class: 'yo' }, q.q), h('div', { class: 'el', html: seguro(q.r) }))); const ta = area({ etiqueta: 'Pregunta algo o defiende tu argumento', filas: 1 }), b = h('button', { type: 'button', class: 'b chico', onclick: async () => { const q = ta.value.trim(); if (!q) return; b.disabled = true; const el = h('div', { class: 'el' }, h('p', { class: 'tenue' }, 'Pensando')); charla.insertBefore(h('p', { class: 'yo' }, q), ta); charla.insertBefore(el, ta); try { const z = await preguntar(pedirCharla(o, a, r.crudo || JSON.stringify(x), r.charla || [], q), { alTexto: s => { el.innerHTML = seguro(s); } }); const { id, ...d } = r; r = { ...almacen.guardar('revisiones', id, { ...d, charla: [...(r.charla || []), { q, r: z.text }] }), id }; pintaCharla(); } catch (e) { el.remove(); aviso(mensajeDe(e), 7000); b.disabled = false; } } }, 'Preguntar'); charla.append(ta, b); };
    if (abierta) { hayClaude().then(s => { if (s) { pintaCharla(); c.append(charla); } }); } return c;
  }

  // ---------- trabajo ----------
  const pest = h('div', { class: 'pestanas', role: 'tablist' }), P = {}; let cual = a.hojas.length || !a.texto && !a.fotos.length ? 'mano' : a.texto ? 'teclado' : 'fotos'; const pon = (k, nombre, nodo) => { const b = h('button', { type: 'button', role: 'tab', onclick: () => { cual = k; pintaPest(); } }, nombre); P[k] = { b, nodo }; pest.append(b); nodo.setAttribute('role', 'tabpanel'); obra.append(nodo); };
  const pintaPest = () => { for (const [k, p] of Object.entries(P)) { p.b.setAttribute('aria-selected', String(k === cual)); p.nodo.hidden = k !== cual; } P.fotos.b.textContent = a.fotos.length ? `Fotos (${a.fotos.length})` : 'Fotos'; }; obra.append(pest);
  const dM = h('div', { class: 'obra-mano' }); pon('mano', 'A mano', dM); hojas = new Hojas(dM, { ids: a.hojas, desplazable: obra, alCambiar: ids => guardar({ hojas: ids }) });
  const prev = h('div', { class: 'previa' }), pintaPrev = v => { prev.innerHTML = v.trim() ? seguro(v) : '<p class="tenue">Aquí se ve cómo queda. Las fórmulas van entre signos de pesos: $k(s)=|\\alpha\'\'(s)|$.</p>'; }; const dT = h('div', { class: 'obra-texto' }, area({ valor: a.texto, etiqueta: 'Escribe tu demostración', filas: 8, guardar: v => { if (v !== a.texto) guardar({ texto: v }); }, oninput: e => pintaPrev(e.target.value) }), prev); pintaPrev(a.texto); pon('teclado', 'Con teclado', dT);
  const dF = h('div', { class: 'obra-fotos' }); pon('fotos', 'Fotos', dF); const ent = h('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp', multiple: true, id: 'foto-' + a.n, class: 'solo-lector' });
  ent.addEventListener('change', async () => { const F = [...ent.files]; ent.value = ''; for (const f of F) { aviso('Guardando la foto'); try { const r = await subirFoto(await reducir(f)); if (r.aviso) aviso(r.aviso, 7000); delete r.aviso; guardar({ fotos: [...a.fotos, r] }); } catch { aviso('Esa imagen no se pudo abrir. Prueba con una foto en JPEG o PNG.', 6000); } pintaFotos(); } aviso(F.length === 1 ? 'Foto guardada.' : 'Fotos guardadas.'); });
  async function pintaFotos() { dF.textContent = ''; dF.append(ent, h('label', { class: 'b lleno', for: ent.id }, icono('camara'), 'Añadir fotos de tu cuaderno'), h('p', { class: 'tenue' }, 'Con luz pareja y la hoja derecha se lee mucho mejor.')); for (const [i, f] of a.fotos.entries()) dF.append(h('figure', { class: 'foto' }, h('img', { src: await urlDeFoto(f), alt: `Foto ${i + 1} del intento` }), h('button', { type: 'button', class: 'b liso chico', onclick: () => { guardar({ fotos: a.fotos.filter((_, j) => j !== i) }); pintaFotos(); } }, 'Quitar'))); pintaPest(); } pintaFotos(); pintaPest();

  async function reunir(max) { hojas.guardarYa(); const ids = await hojas.conTinta(), ims = [], ets = []; const lim = Math.min(max, await limiteImagenes()); if (!lim) return { ims, ets, faltan: ids.length + a.fotos.length }; for (const x of await imagenes(ids, Math.max(1, lim - a.fotos.length))) { ims.push(x.blob); ets.push(x.etiqueta + ' manuscrita'); } for (const [i, f] of a.fotos.entries()) if (ims.length < lim) try { ims.push(await blobDeFoto(f)); ets.push(`foto ${i + 1} de su cuaderno`); } catch { /* foto de otro dispositivo sin subir */ } return { ims, ets, faltan: 0 }; }
  const hayAlgo = async () => !!(a.texto.trim() || a.fotos.length || (await hojas.conTinta()).length); let insistio = false;

  async function revisar() {
    if (ctl) { ctl.abort(); return; } if (!await hayAlgo()) { aviso('Todavía no hay nada que revisar. Escribe al menos un comienzo.'); return; } if (o.ej && !a.enun.trim() && !insistio) { insistio = true; aviso('Antes de pedir revisión, escribe con tus palabras qué hay que demostrar. Si prefieres seguir sin hacerlo, toca otra vez.', 7000); info.querySelector('.campo textarea')?.focus(); return; }
    ctl = new AbortController(); bRev.textContent = 'Detener'; dRev.textContent = ''; const c = h('article', { class: 'revision viva' }, h('p', { class: 'tenue' }, 'Leyendo tu demostración. Suele tardar entre medio minuto y dos minutos.')); dRev.append(h('h2', {}, 'Revisión'), c); dRev.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    try {
      const { ims, ets, faltan } = await reunir(12); if (faltan && !a.texto.trim()) throw { code: 'images_unavailable' }; const ant = revisionesDe(a)[0]; let ultimo = 0;
      const r = await preguntar(pedirRevision(o, a, ets, ant?.crudo), { imagenes: ims, signal: ctl.signal, alTexto: s => { const now = performance.now(); if (now - ultimo < 120) return; ultimo = now; const x = leerRevision(s); c.className = `revision viva v-${x.veredicto || 'nada'}`; c.textContent = ''; c.append(h('header', {}, h('b', {}, DUDAS[x.veredicto] || 'Leyendo')), cuerpoRevision(x)); } });
      const x = leerRevision(r.text); almacen.guardar('revisiones', `${obj}~${a.n}~${nuevoId('p')}`, { obj, n: a.n, via: 'pagina', f: Date.now(), veredicto: x.veredicto, crudo: r.text }); guardar({ estado: a.estado === 'bien' ? 'bien' : ESTADO[x.veredicto] || 'curso' }); if (r.truncated) aviso('La respuesta se cortó antes de terminar.');
    } catch (e) { const m = mensajeDe(e); if (m) aviso(m, 8000); } ctl = null; bRev.textContent = 'Pedir revisión'; pintaRevisiones();
  }
  async function aSesion() {
    if (!await hayAlgo()) { aviso('Todavía no hay nada que enviar.'); return; } const s = await sesion.estado(); if (s !== 'available') { await aClaude(s); return; } guardar(); hojas.guardarYa(); const id = `${obj}~${a.n}`, base = `data/users/${sesion.uid}/v`; enviadas++;
    const subida = (async () => { const as = await cap('assets'); if (!as) return; const ids = []; for (const x of await imagenes(await hojas.conTinta(), 12)) { try { ids.push({ id: (await as.upload(x.blob)).id, et: x.etiqueta }); } catch (e) { console.warn(e); } } guardar({ imgs: ids }); })();
    const txt = `Revisa este intento (protocolo: docs/PROTOCOLO_REVISION.md del repositorio).\n\n${o.ej ? `do Carmo §${o.sec}, ejercicio ${o.ej.n} (p. ${o.ej.p})` : `Demostración: ${o.titulo} de §${o.sec}`}\nIntento: ${base}/intentos/${id}\nHojas y fotos: en ese documento, «imgs» (hojas en PNG) y «fotos», ambas con id de asset. Si «imgs» aún no está, espera unos segundos.\nEscribe la revisión en: ${base}/revisiones/${id}~s${Date.now().toString(36)}\nTiempo: ${duracion(a.seg)}. Pistas abiertas: ${a.pistas.length}.${a.atasco.length ? `\nDónde me atasqué: ${a.atasco.at(-1).txt.slice(0, 900)}` : ''}`;
    try { const r = await sesion.enviar(document.getElementById('taller-cab'), txt); guardar({ sesion: { f: Date.now(), hilo: r.threadId } }); aviso('Enviado. Tu sesión responderá en los comentarios y su revisión aparecerá aquí.', 7000); } catch (e) { if (e.code === 'consent_required') aviso('No se envió: falta tu permiso para que la página comente por ti.', 7000); else await aClaude(e.code); } await subida; pintaBarra();
  }
  async function aClaude(motivo) {
    if (!await hayAlgo()) { aviso('Todavía no hay nada que enviar.'); return; } guardar(); hojas.guardarYa(); const L = [], ets = []; for (const x of await imagenes(await hojas.conTinta(), 8)) { ets.push(x.etiqueta + ' manuscrita'); L.push({ blob: x.blob, nombre: `${obj}-intento${a.n}-${L.length + 1}.${x.blob.type === 'image/png' ? 'png' : 'jpg'}` }); }
    for (const [i, f] of a.fotos.entries()) try { const b = await blobDeFoto(f); ets.push(`foto ${i + 1} de su cuaderno`); L.push({ blob: b, nombre: `${obj}-intento${a.n}-foto${i + 1}.jpg` }); } catch { /* foto de otro dispositivo sin subir */ }
    await llevarAClaude({ titulo: 'Revisar con Claude', texto: pedirRevision(o, a, ets, revisionesDe(a)[0]?.crudo), imagenes: L, motivo: motivo === 'no_session' ? 'Ahora mismo no hay ninguna sesión conectada, pero puedes llevarlo tú.' : '', alPegar: t => { const x = leerRevision(t); if (!x.veredicto) return 'No reconozco el formato. Copia la respuesta entera, desde «@@VEREDICTO» hasta «@@FIN».'; almacen.guardar('revisiones', `${obj}~${a.n}~${nuevoId('p')}`, { obj, n: a.n, via: 'pagina', f: Date.now(), veredicto: x.veredicto, crudo: t }); guardar({ estado: a.estado === 'bien' ? 'bien' : ESTADO[x.veredicto] || 'curso' }); pintaRevisiones(); dRev.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } });
  }
  async function bajar() { const ids = await hojas.conTinta(); if (!ids.length) { aviso('No hay hojas escritas a mano.'); return; } for (const [i, id] of ids.entries()) await descargar(`${obj}-intento${a.n}-hoja${i + 1}.png`, await hojaPNG(id)); }
  const nuevo = () => { guardar(); almacen.guardar('intentos', `${obj}~${a.n + 1}`, { obj, n: a.n + 1, creado: Date.now(), seg: 0, estado: 'curso', enun: a.enun, texto: '', hojas: [], fotos: [], atasco: [], pistas: [] }); location.hash = `${obj}-i${a.n + 1}`; };

  const rel = h('span', { class: 'taller-reloj', title: 'Tiempo de trabajo en este intento' }), bRev = h('button', { type: 'button', class: 'b lleno', onclick: revisar }, 'Pedir revisión'), bSes = h('button', { type: 'button', class: 'b', onclick: aSesion }, icono('enviar'), h('span', {}, 'A mi sesión')), mas = h('details', { class: 'menu' }, h('summary', { class: 'b', 'aria-label': 'Más acciones' }, '⋯'), h('div', {}, h('button', { type: 'button', onclick: nuevo }, 'Empezar un intento nuevo'), h('button', { type: 'button', onclick: bajar }, 'Descargar hojas'), h('button', { type: 'button', onclick: () => aClaude() }, 'Llevar a la app de Claude')));
  mas.addEventListener('click', e => { if (e.target.tagName === 'BUTTON') mas.open = false; }); barra.append(rel, h('span', { class: 'hueco' }), mas, bSes, bRev);
  const pintaBarra = async () => { rel.textContent = duracion(a.seg); const s = await sesion.estado(); bSes.lastChild.textContent = s === 'available' ? (a.sesion && !enviadas ? 'Otra vez a mi sesión' : 'A mi sesión') : 'Revisar con Claude'; bRev.hidden = !await hayClaude(); bSes.classList.toggle('lleno', bRev.hidden); }; pintaBarra(); pintaRevisiones();
  let min = Math.floor(a.seg / 60); quitar.push(alLatir(s => { if (!existe && !hojas.ids.some(i => almacen.leer('tinta', i)) && a.seg > 600) return; a.seg += s; const m = Math.floor(a.seg / 60); if (m !== min) { min = m; rel.textContent = duracion(a.seg); if (existe) guardar(); if (!atascado && m % MIN_PISTA === 0) pintaPistas(); } }));
  quitar.push(alSuceder('doc', ({ col, id, remoto }) => { if (col === 'revisiones' && id.startsWith(`${obj}~${a.n}~`)) { const r = almacen.leer('revisiones', id); if (remoto && r?.via === 'sesion' && a.estado !== 'bien') guardar({ estado: ESTADO[r.veredicto] || a.estado }); pintaRevisiones(); } if (col === 'intentos' && remoto && id === `${obj}~${a.n}` && !t.contains(document.activeElement)) { const r = almacen.leer(col, id); if (r) { const s = Math.max(a.seg, r.seg || 0); a = { ...structuredClone(r), seg: s }; delete a.id; } } }));
  vivo = { soltar() { ctl?.abort(); quitar.forEach(f => f()); if (existe) guardar(); hojas.soltar(); } }; if (!ultimo) aviso('Estás viendo un intento anterior.'); void doc; void refs;
}
function cuerpoRevision(x) {
  const N = { ok: 'Bien', hueco: 'Hueco', error: 'Error', estilo: 'Estilo' };
  return h('div', { class: 'rev-cuerpo' }, x.resumen ? h('div', { html: seguro(x.resumen) }) : null, x.lectura ? h('details', { class: 'rev-lectura' }, h('summary', {}, 'Lo que Claude leyó en tus hojas'), h('div', { html: seguro(x.lectura) })) : null,
    (x.pasos || []).map(p => h('div', { class: 'rev-paso p-' + p.tipo }, h('p', { class: 'rev-tipo' }, N[p.tipo]), p.cita ? h('blockquote', { html: seguro(p.cita) }) : null, p.nota ? h('div', { html: seguro(p.nota) }) : null, p.pregunta ? h('div', { class: 'rev-preg', html: seguro(p.pregunta) }) : null)), x.siguiente ? h('div', { class: 'rev-sig' }, h('b', {}, 'Para seguir'), h('div', { html: seguro(x.siguiente) })) : null);
}
function barajar(L, s) { const a = [...L]; let x = s % 2147483647 || 1; for (let i = a.length - 1; i > 0; i--) { x = x * 48271 % 2147483647; const j = x % (i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; }
/** Foto → JPEG de 2000 px como mucho, con la orientación aplicada. */
async function reducir(f) { const b = await createImageBitmap(f, { imageOrientation: 'from-image' }).catch(async () => { const i = new Image(); i.src = URL.createObjectURL(f); await i.decode(); return i; }), w = b.width || b.naturalWidth, H = b.height || b.naturalHeight, e = Math.min(1, 2000 / Math.max(w, H)), c = document.createElement('canvas'); c.width = Math.round(w * e); c.height = Math.round(H * e); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); return new Promise((ok, mal) => c.toBlob(x => x ? ok(x) : mal(new Error('imagen')), 'image/jpeg', .86)); }

// Arranque, barra, índice, ajustes de lectura y rutas (#dc-1-5, #ej-1-5-7, #repaso…).
import { h, icono, aviso, estudiar, hoy } from './dom.js';
import { ajustes, ajustar, alSuceder, almacen, estado, enClaude, exportar, importar, descargar } from './plataforma.js';
import { CAPITULOS, LEE, LANG, SECCIONES, seccion } from './indice.js';
import { cargar, doc } from './contenido.js';
import { abrirSeccion, cerrarSeccion, seccionAbierta, Figuras, ESTADOS } from './lector.js';
import { vistaTaller, cerrarTaller, estadoDe } from './taller.js';
import { vistaCuadernos, vistaCuaderno, cerrarCuaderno, abrirPanel, cerrarPanel, panelAbierto } from './cuaderno.js';
import { vistaRepaso, pendientes, nombreDe } from './repaso.js';
import { refrescarPaleta } from '../escena/paleta.js';
import { T, idioma, ponerIdioma, IDIOMAS } from '../idioma/idioma.js';

const raiz = document.getElementById('contenido'), html = document.documentElement, $ = id => document.getElementById(id);
let figs = null, turno = 0, limpiar = null;

// ---------- ajustes ----------
function aplicar() { if (ajustes.lectura === 'auto') delete html.dataset.lectura; else html.dataset.lectura = ajustes.lectura; html.style.setProperty('--cuerpo', ajustes.tam + 'px'); refrescarPaleta(); }
aplicar(); alSuceder('ajustes', c => { if ('lectura' in c || 'tam' in c) aplicar(); if ('idioma' in c && c.idioma !== idioma()) hablar(); });
new MutationObserver(refrescarPaleta).observe(html, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', refrescarPaleta);
/** Pone el idioma elegido y vuelve a dibujar lo que haya en pantalla. La posición de lectura se conserva: los bloques son los mismos. */
async function hablar(alEmpezar) {
  try { await ponerIdioma(ajustes.idioma); } catch (e) { console.error(e); ajustar({ idioma: idioma() }); aviso('No se pudo cargar el idioma. Revisa la conexión y prueba otra vez.', 7000); }
  html.lang = idioma(); document.title = T('Curvas, superficies y variedades'); document.querySelector('#b-indice span').textContent = T('Índice'); $('b-aa').setAttribute('aria-label', T('Ajustes de lectura')); $('b-cuaderno').setAttribute('aria-label', T('Cuaderno')); pre.textContent = T('Preguntar sobre esto');
  if (alEmpezar) { ruta(); return; } const a = !!$('ajustes'); await ruta(true); if (a) { $('ajustes')?.remove(); panelAjustes(); }
}
/** Enlace discreto para pasar al otro idioma. */
const otroIdioma = (cl, alTocar) => { const k = Object.keys(IDIOMAS).find(x => x !== idioma()); return h('button', { type: 'button', class: cl, lang: k, onclick: () => { alTocar?.(); ajustar({ idioma: k }); } }, IDIOMAS[k]); };
const grupo = (nombre, k, lista) => { const g = h('div', { class: 'aj', role: 'radiogroup', 'aria-label': nombre }, h('p', {}, nombre)), f = h('div', { class: 'segmento' }); lista.forEach(([v, t]) => f.append(h('button', { type: 'button', role: 'radio', 'data-v': v, 'aria-checked': String(ajustes[k] === v), onclick: () => { ajustar({ [k]: v }); f.querySelectorAll('button').forEach(b => b.setAttribute('aria-checked', String(b.dataset.v === v))); } }, t))); g.append(f); return g; };
function panelAjustes() {
  const v = $('ajustes'); if (v) { v.remove(); return; } const tam = h('output', {}, String(ajustes.tam)), cambia = d => { ajustar({ tam: Math.max(15, Math.min(28, ajustes.tam + d)) }); tam.textContent = ajustes.tam; };
  const p = h('div', { id: 'ajustes', class: 'ajustes', role: 'dialog', 'aria-label': 'Ajustes de lectura' }, grupo('Idioma', 'idioma', Object.entries(IDIOMAS)), h('div', { class: 'aj' }, h('p', {}, 'Tamaño del texto'), h('div', { class: 'aj-tam' }, h('button', { type: 'button', class: 'b', 'aria-label': 'Más pequeño', onclick: () => cambia(-1) }, 'A'), tam, h('button', { type: 'button', class: 'b grande', 'aria-label': 'Más grande', onclick: () => cambia(1) }, 'A'))),
    grupo('Papel', 'lectura', [['auto', 'Auto'], ['claro', 'Blanco'], ['sepia', 'Sepia'], ['noche', 'Noche']]), grupo('Leer', 'modo', [['corrido', 'De corrido'], ['paginas', 'Por páginas']]), grupo('Demostraciones y preguntas', 'estudio', [['activo', 'Primero yo'], ['corrida', 'Todo a la vista']]), h('p', { class: 'aj-nota' }, '«Primero yo» deja cerradas las demostraciones y las respuestas hasta que las pidas.'), grupo('Enunciados precisos', 'precisos', [['tocar', 'Al tocar la frase'], ['abiertos', 'Siempre abiertos']]), h('p', { class: 'aj-estado' }, textoEstado()), copias());
  document.body.append(p); const fuera = e => { if (!p.contains(e.target) && !e.target.closest('#b-aa')) { p.remove(); removeEventListener('pointerdown', fuera, true); } }; addEventListener('pointerdown', fuera, true); p.addEventListener('keydown', e => { if (e.key === 'Escape') { p.remove(); $('b-aa').focus(); } }); p.querySelector('[aria-checked=true]').focus({ preventScroll: true });
}
function copias() {
  const f = h('input', { type: 'file', accept: '.json,application/json', class: 'solo-lector', id: 'copia-archivo', tabindex: '-1' }); f.addEventListener('change', async () => { const a = f.files[0]; f.value = ''; if (!a) return; aviso('Leyendo la copia'); try { const n = await importar(JSON.parse(await a.text())); aviso(n === 1 ? 'Copia cargada: 1 documento nuevo o más reciente.' : n ? T`Copia cargada: ${n} documentos nuevos o más recientes.` : 'Ya tenías todo lo que hay en esa copia.', 6000); if (n) ruta(); } catch (e) { aviso(e instanceof SyntaxError ? 'Ese archivo no se pudo leer.' : e.message, 7000); } });
  return h('div', { class: 'aj-copias' }, h('button', { type: 'button', class: 'b chico', onclick: async () => { aviso('Preparando la copia'); try { await descargar(`variedades-${hoy()}.json`, JSON.stringify(await exportar()), 'application/json'); } catch (e) { console.error(e); aviso('No se pudo guardar la copia.', 6000); } } }, 'Guardar una copia'), h('label', { class: 'b chico', for: 'copia-archivo' }, 'Cargar una copia'), f);
}
const textoEstado = () => T(estado.detalle || { conectando: 'Conectando con tu base de datos.', guardando: 'Guardando.', guardado: 'Tu trabajo está guardado en este artefacto y lo verás en todos tus dispositivos.', local: enClaude ? 'Tu trabajo se guarda en este dispositivo.' : 'Tu trabajo se guarda solo en este navegador. Ábrelo desde Claude para tenerlo en todos tus dispositivos.' }[estado.texto] || '');
let ultimoError = ''; alSuceder('estado', e => { if (e.texto === 'error' && e.detalle !== ultimoError) aviso(ultimoError = e.detalle, 8000); if (e.texto === 'guardado') ultimoError = ''; const n = document.querySelector('.aj-estado'); if (n) n.textContent = textoEstado(); });

// ---------- índice ----------
function listaSecciones() {
  const o = h('ol', { class: 'toc' });
  for (const c of CAPITULOS) {
    const li = h('li', { class: c.listo ? '' : 'pendiente' }, h('p', { class: 'toc-cap' }, h('span', { class: 'toc-n' }, String(c.n)), h('span', {}, c.titulo), c.listo ? null : h('span', { class: 'toc-pp' }, `do Carmo, pp. ${c.pp}`)));
    if (c.listo) li.append(h('ul', {}, c.secciones.map(s => { if (s.falta) return h('li', { class: 'falta' }, h('span', { class: 'toc-id' }, s.id), h('span', { class: 'toc-t' }, s.titulo), h('span', { class: 'toc-e' }, 'en preparación')); const p = almacen.leer('progreso', s.id) || {}, d = doc(s.id), n = d?.ejercicios.length || 0, k = n ? d.ejercicios.filter(e => estadoDe('ej-' + e.id) === 'bien').length : 0; return h('li', {}, h('a', { href: `#dc-${s.id}`, 'aria-current': seccionAbierta() === s.id ? 'page' : null }, h('span', { class: 'toc-id' }, s.id), h('span', { class: 'toc-t' }, s.titulo), h('span', { class: 'toc-e' }, k ? T`${k} de ${n} ` : '', p.leida ? icono('bien') : null))); })));
    o.append(li);
  } return o;
}
const NAV = [['#taller', 'Taller'], ['#cuaderno', 'Cuaderno'], ['#repaso', 'Repaso'], ['#hilos', 'Preguntas de fondo'], ['#laboratorio', 'Laboratorio'], ['#apendice', 'Apéndice de modelos']];
const nav = () => h('nav', { class: 'nav-areas', 'aria-label': 'Áreas' }, NAV.map(([u, t]) => { const n = u === '#repaso' ? pendientes().length : 0; return h('a', { href: u, 'aria-current': location.hash.startsWith(u) ? 'page' : null }, t, n ? h('span', { class: 'cuenta' }, String(n)) : null); }));
async function abrirIndice() {
  await almacen.listo; const d = h('dialog', { class: 'cajon', 'aria-label': 'Índice', autofocus: true, tabindex: '-1' }, h('header', {}, h('a', { href: '#portada', class: 'cajon-tit' }, 'Curvas, superficies y variedades'), otroIdioma('b liso chico', () => d.close()), h('button', { type: 'button', class: 'fig-icono', 'aria-label': 'Cerrar', onclick: () => d.close() }, icono('cerrar'))), nav(), listaSecciones(), h('div', { class: 'toc-lee' }, h('p', { class: 'toc-cap' }, 'Después: Lee y Lang'), h('p', { class: 'tenue' }, 'Las variedades en general. Ya aparecen en los recuadros «Puente a variedades».')));
  document.body.append(d); d.addEventListener('click', e => { if (e.target === d || e.target.closest('a')) d.close(); }); d.addEventListener('close', () => d.remove()); d.showModal(); d.querySelector('[aria-current=page]')?.scrollIntoView({ block: 'center' }); cargar().then(() => { if (d.isConnected) { const s = d.scrollTop; d.querySelector('.toc').replaceWith(listaSecciones()); d.scrollTop = s; } });
}

// ---------- portada ----------
async function portada() {
  html.classList.add('en-portada'); await almacen.listo; let ult = null; try { ult = JSON.parse(localStorage.getItem('v-pos')); } catch { /* sin almacenamiento */ } const s = ult && seccion(ult.sec) || almacen.lista('progreso').filter(p => p.abierta && !p.leida).sort((a, b) => b._t - a._t).map(p => seccion(p.id))[0];
  const fig = h('div', { class: 'port-fig' }), n = pendientes().length, curso = almacen.lista('intentos').filter(a => a.estado !== 'bien').sort((a, b) => b._t - a._t).slice(0, 3);
  raiz.append(h('section', { class: 'portada' }, h('div', { class: 'port-texto' }, h('h1', {}, 'Curvas, superficies y variedades'), h('p', {}, 'Un estudio minucioso de la geometría diferencial: leer, preguntar, relacionar y demostrar. Con do Carmo, Lee y Lang.'), h('div', { class: 'port-bot' }, h('a', { class: 'b blanco', href: s ? `#dc-${s.id}` : '#dc-1-1' }, s ? T`Continuar en §${s.id}` : 'Empezar'), n ? h('a', { class: 'b borde', href: '#repaso' }, T`Repasar (${n})`) : h('a', { class: 'b borde', href: '#laboratorio' }, 'Abrir el laboratorio'))), fig, h('p', { class: 'port-pie' }, 'Un helicoide se dobla hasta ser un catenoide sin estirarse: las longitudes dibujadas sobre él no cambian. ', h('a', { href: '#apendice-portada' }, 'Cómo se calcula'))));
  const p = h('div', { class: 'pagina port-resto' }); raiz.append(p);
  if (curso.length) { await cargar(); p.append(h('section', { class: 'pendiente-hoy' }, h('h2', {}, 'Lo que dejaste a medias'), h('ul', { class: 'lista-simple' }, curso.map(a => h('li', {}, h('a', { href: '#' + a.obj }, nombreDe(a.obj)), ' ', h('span', { class: 'tenue' }, ESTADOS[a.estado])))))); }
  p.append(h('section', {}, h('h2', {}, 'Primera parte: do Carmo'), listaSecciones()), h('section', { class: 'metodo' }, h('h2', {}, 'Cómo está pensado'), h('dl', {}, ...[['Lee con el lápiz en la mano', 'Cada sección empieza con una pregunta y se detiene a hacerte otras. Las demostraciones están cerradas: primero se intentan, después se abre la idea, luego el esqueleto y al final la prueba, paso a paso.'], ['Comprueba lo que lees', 'Las frases con una flecha azul se abren. Debajo aparece lo mismo en notación matemática y, si la pides, su comprobación. También puedes escribirla tú y enviarla a revisión.'], ['Relaciona', 'Las preguntas de fondo enlazan cada sección con las demás, con la topología y con la teoría de grupos. Se contestan como se escribe una demostración, y su respuesta solo se abre cuando la pides.', ['#hilos', 'Verlas todas, ordenadas en hilos']], ['Escribe tus demostraciones', 'Los ejercicios se trabajan en el taller, a mano, con teclado o con fotos de tu cuaderno. Las pistas se abren de una en una, después de escribir qué has intentado.'], ['Pide que te revisen', 'Claude lee tu demostración, señala qué paso falla o falta y te hace una pregunta. No te da la solución. Si quieres una revisión más a fondo, envíala a tu sesión de Claude.'], ['Vuelve', 'Lo que ya leíste regresa en el repaso, cada vez más espaciado, para que siga ahí cuando llegues a variedades.']].flatMap(([a, b, c]) => [h('dt', {}, a), h('dd', {}, b, c ? [' ', h('a', { href: c[0] }, c[1]), '.'] : null)]))),
    h('section', { class: 'toc-lee' }, h('h2', {}, 'Segunda parte: Lee y Lang'), h('p', {}, 'Los dos aparecen ya en los recuadros «Puente a variedades», que dicen cómo se escribe cada idea en el lenguaje general.'), h('h3', {}, 'Lee, Manifolds and Differential Geometry'), h('p', {}, 'La guía de esta parte: variedades, grupos de Lie, fibrados, formas, cohomología y geometría de Riemann.'), h('ol', { class: 'lee' }, LEE.map(t => h('li', {}, t))), h('h3', {}, 'Lang, Differential and Riemannian Manifolds'), h('p', {}, 'El contrapunto: las mismas ideas sin coordenadas, también en dimensión infinita, con las demostraciones más generales.'), h('ol', { class: 'lee' }, LANG.map(t => h('li', {}, t)))));
  figs = new Figuras('portada'); fig.dataset.figura = 'portada'; figs.buscar(raiz); cargar().then(() => { const t = p.querySelector('.toc'); if (t?.isConnected) t.replaceWith(listaSecciones()); });
}
async function vistaTalleres() {
  await Promise.all([cargar(), almacen.listo]); const p = h('div', { class: 'pagina' }, h('h1', {}, 'Taller'), h('p', { class: 'entradilla' }, 'Por sección, los ejercicios de do Carmo y las preguntas de fondo de este curso. Los enunciados de los ejercicios están en el libro.')); raiz.append(p);
  const { listaEjercicios, listaPreguntas } = await import('./lector.js'); for (const s of SECCIONES) { const hay = doc(s.id)?.ejercicios.length, q = listaPreguntas(s.id); if (!hay && !q) continue; const l = hay ? listaEjercicios(s.id) : h('section', { class: 'ejercicios' }, h('h2')); l.querySelector('h2').replaceWith(h('h2', {}, `§${s.id} ${T(s.titulo)}`)); l.querySelector(':scope>p')?.remove(); l.querySelector('.ej-aclara')?.remove(); l.removeAttribute('id'); if (q) l.append(...q); p.append(l); }
}

// ---------- rutas ----------
async function ruta(forzar) {
  const n = ++turno, r = decodeURIComponent(location.hash.slice(1)) || 'portada'; let m; if ((m = /^dc-(\d+-\d+)(?:-(.+))?$/.exec(r)) && seccion(m[1])) { if (seccionAbierta() === m[1] && !forzar) { await abrirSeccion(raiz, m[1], m[2], op); return; } }
  cerrarSeccion(); cerrarTaller(); cerrarCuaderno(); figs?.soltar(); figs = null; limpiar?.(); limpiar = null; html.classList.remove('en-portada'); let reabrir = false; raiz.textContent = ''; document.querySelectorAll('.pag-pie').forEach(x => x.remove()); $('ajustes')?.remove(); const v = h('div', { class: 'vista-raiz' }); raiz.append(v); const dentro = raiz; void dentro; let sitio = '';
  if (panelAbierto() && (forzar || !(m && seccion(m[1])))) { reabrir = forzar && !!m; cerrarPanel(); } html.classList.toggle('en-taller', /^(ej|dem|preg|pre)-/.test(r));
  try {
    if (m && seccion(m[1])) { sitio = `${m[1]} ${T(seccion(m[1]).titulo)}`; if (panelAbierto() || reabrir) abrirPanel(m[1]); await abrirSeccion(raiz, m[1], m[2], op); }
    else if (m = /^((?:ej|dem|preg|pre)-.+?)(?:-i(\d+))?$/.exec(r)) { sitio = T('Taller'); scrollTo(0, 0); await vistaTaller(raiz, m[1], m[2] && +m[2]); }
    else if (r === 'taller') { sitio = T('Taller'); scrollTo(0, 0); estudiar(null); await vistaTalleres(); }
    else if (r === 'cuaderno') { sitio = T('Cuaderno'); scrollTo(0, 0); await vistaCuadernos(raiz); }
    else if ((m = /^cuaderno-(\d+-\d+)$/.exec(r)) && seccion(m[1])) { sitio = `${T('Cuaderno')}, §${m[1]}`; scrollTo(0, 0); estudiar('s:' + m[1]); await vistaCuaderno(raiz, m[1]); }
    else if (r === 'repaso') { sitio = T('Repaso'); scrollTo(0, 0); await vistaRepaso(raiz); }
    else if (r === 'laboratorio') { sitio = T('Laboratorio'); scrollTo(0, 0); estudiar('laboratorio'); limpiar = await (await import('./laboratorio.js')).vistaLaboratorio(raiz); }
    else if (m = /^hilos(?:-(.+))?$/.exec(r)) { sitio = T('Preguntas de fondo'); scrollTo(0, 0); estudiar(null); limpiar = await (await import('./hilos.js')).vistaHilos(raiz, m[1]); }
    else if (m = /^apendice(?:-(.+))?$/.exec(r)) { sitio = T('Apéndice de modelos'); scrollTo(0, 0); estudiar('apendice'); limpiar = await (await import('./apendice.js')).vistaApendice(raiz, m[1]); }
    else { estudiar(null); scrollTo(0, 0); await portada(); }
  } catch (e) { console.error(e); if (n === turno) raiz.append(h('div', { class: 'vacio' }, h('p', {}, 'Esta página no se pudo abrir.'), h('p', { class: 'tenue' }, String(e.message || e)))); }
  if (n !== turno) return; v.remove(); $('sitio').replaceChildren(sitio || otroIdioma('barra-lengua'));
}
const op = { abrirCuaderno: s => abrirPanel(s) };

$('b-indice').addEventListener('click', abrirIndice); $('b-aa').addEventListener('click', panelAjustes); $('b-cuaderno').addEventListener('click', () => { const s = seccionAbierta(); if (!s) location.hash = 'cuaderno'; else if (panelAbierto()) cerrarPanel(); else abrirPanel(s); });
// preguntar sobre lo seleccionado
const pre = h('button', { type: 'button', class: 'b lleno pregunta-sel', hidden: true }, 'Preguntar sobre esto'); document.body.append(pre); const seleccion = () => { const s = getSelection(); if (!s || s.isCollapsed || !s.rangeCount) return ''; const c = s.getRangeAt(0); if (!(c.commonAncestorContainer.nodeType === 1 ? c.commonAncestorContainer : c.commonAncestorContainer.parentElement)?.closest('.texto')) return ''; const f = c.cloneContents(); f.querySelectorAll('.katex').forEach(k => k.replaceWith(`$${k.querySelector('annotation')?.textContent || ''}$`)); return f.textContent.replace(/\s+/g, ' ').trim(); };
let rs; document.addEventListener('selectionchange', () => { clearTimeout(rs); rs = setTimeout(() => { pre.hidden = seleccion().length < 12 || !seccionAbierta(); }, 350); }); pre.addEventListener('pointerdown', e => e.preventDefault()); pre.addEventListener('click', () => { const t = seleccion(); pre.hidden = true; getSelection().removeAllRanges(); abrirPanel(seccionAbierta(), 'preguntar', t); });

addEventListener('hashchange', () => ruta()); hablar(true);

// Ejercicios de cálculo por pasos. La respuesta se comprueba aquí mismo, comparándola con la correcta en
// puntos al azar (js/motor/respuesta.js); no pasa por Claude. Lo que se practica con datos nuevos sale de practica.js.
import { h, icono } from './dom.js';
import { T, idioma } from '../idioma/idioma.js';
import { almacen, ajustes } from './plataforma.js';
import { leerRespuesta, comparar, diagnostico, listaVars, leerDominio } from '../motor/respuesta.js';
import { analizar, aTeX } from '../motor/expresion.js';
import { texHTML, texLinea } from '../escena/formula.js';

const leido = (sec, id) => almacen.leer('progreso', sec)?.guia?.[id] || {};
const anota = (sec, id, f) => almacen.cambiar('progreso', sec, a => ({ guia: { ...a.guia, [id]: { ...a.guia?.[id], ...f, f: Date.now() } } }));
const NOMBRE = { alpha: 'α', beta: 'β', gamma: 'γ', theta: 'θ', phi: 'φ', psi: 'ψ', rho: 'ρ', lambda: 'λ', tau: 'τ', omega: 'ω' };

/** ¿Se ha hablado ya de senos hiperbólicos en el ejercicio, hasta este paso? Solo se mira lo que está a la vista. */
const hiperbolico = li => { const r = document.createRange(); r.setStart(li.closest('[data-guiado],.g-caja') || li.parentNode, 0); r.setEndAfter(li); return /(?:sin|sen|cos)h/.test(r.toString()); };
/** Teclas para lo que cuesta escribir en un teclado de pantalla. */
function teclas(campo, vars, escribir, hip) {
  const t = (v, txt, atras = 0) => h('button', { type: 'button', class: 'g-tecla', tabindex: '-1', onpointerdown: e => e.preventDefault(), onclick: () => { const a = campo.selectionStart ?? campo.value.length, b = campo.selectionEnd ?? a; campo.value = campo.value.slice(0, a) + v + campo.value.slice(b); campo.focus(); const c = a + v.length - atras; campo.setSelectionRange(c, c); escribir(); } }, document.createTextNode(txt)); // un nodo de texto no pasa por el diccionario: la variable «y» no es la conjunción
  const es = idioma() === 'es';
  return h('div', { class: 'g-teclas', role: 'group', 'aria-label': 'Símbolos' }, vars.map(v => t(NOMBRE[v] || v, NOMBRE[v] || v)), t('^2', 'x²'), t('^', 'xⁿ'), t('/', '÷'), t('()', '( )', 1), t('sqrt()', '√', 1), t(es ? 'sen()' : 'sin()', es ? 'sen' : 'sin', 1), t('cos()', 'cos', 1), hip ? [t(es ? 'senh()' : 'sinh()', es ? 'senh' : 'sinh', 1), t('cosh()', 'cosh', 1)] : null, t('π', 'π'));
}
/** Un paso: enunciado, respuesta, pistas y explicación. d viene de datosDePaso (marcado.js) o de practica.js. */
function montarPaso(li, d, g, { guardar, alResolver, cambio }) {
  const vars = listaVars(d.vars), dom = leerDominio(d.dominio), dice = h('p', { class: 'g-dice', role: 'status' }), pie = h('div', { class: 'det-pie' }), pistas = h('div', { class: 'g-pistas' }), sol = h('div', { class: 'g-sol', hidden: true }), et = d.et ? d.et + '=' : ''; let campo, vista;
  const buena = d.respuesta && leerRespuesta(d.respuesta, vars), hecho = () => g.ok || g.v;
  const cierra = () => { li.classList.toggle('hecho', !!hecho()); li.classList.toggle('acertado', !!g.ok); if (campo) campo.readOnly = !!g.ok; sol.hidden = !hecho(); if (!hecho()) return; sol.innerHTML = (buena ? texHTML(et + aTeX(analizar(d.respuesta)).replace(/^\\left\((.*)\\right\)$/s, (m, x) => buena.length > 1 ? `\\left(${x}\\right)` : m), true) : '') + (d.explica ? `<p>${d.explica}</p>` : ''); };
  const pinta = () => { pistas.innerHTML = d.pistas.slice(0, g.p || 0).map((x, i) => `<p><b>${T('Pista')}${d.pistas.length > 1 ? ' ' + (i + 1) : ''}.</b> ${x}</p>`).join(''); pie.textContent = ''; if (hecho()) return; const quedan = d.pistas.length - (g.p || 0);
    if (quedan > 0) pie.append(h('button', { type: 'button', class: 'b chico', onclick: () => { g.p = (g.p || 0) + 1; guardar(g); pinta(); cambio(); } }, g.p ? 'Otra pista' : 'Una pista'));
    if (!quedan || (g.n || 0) >= 3) pie.append(h('button', { type: 'button', class: 'b liso chico', onclick: () => { g.v = 1; guardar(g); dice.textContent = ''; pinta(); cierra(); alResolver(false); cambio(); } }, 'Ver la respuesta')); };
  const bien = () => { g.ok = 1; dice.className = 'g-dice bien'; dice.textContent = T(!g.v && g.n ? 'Correcto. Lo has encontrado insistiendo.' : 'Correcto.'); guardar(g); pinta(); cierra(); alResolver(true); cambio(); }, mal = t => { g.n = (g.n || 0) + 1; dice.className = 'g-dice mal'; dice.innerHTML = t; guardar(g); pinta(); cambio(); };
  if (d.ops?.length) {
    const L = d.ops.map(([si, t, por]) => h('button', { type: 'button', class: 'g-op', onclick: e => { if (hecho()) return; L.forEach(b => b.classList.remove('elegida')); e.currentTarget.classList.add('elegida', si ? 'si' : 'no'); if (si) { if (por) d.explica = por + (d.explica ? ' ' + d.explica : ''); bien(); } else mal(por || T('No es esta. Vuelve a pensarlo.')); }, html: t })); li.append(h('div', { class: 'g-ops' }, L)); if (hecho()) { const i = d.ops.findIndex(o => o[0]); L[i].classList.add('elegida', 'si'); if (d.ops[i][2]) d.explica = d.ops[i][2] + (d.explica ? ' ' + d.explica : ''); }
  } else {
    campo = h('input', { type: 'text', class: 'g-campo', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done', 'aria-label': 'Tu respuesta', placeholder: buena.length > 1 ? `(${buena.map(() => '…').join(', ')})` : '…' }); campo.value = g.t || ''; vista = h('div', { class: 'g-vista', 'aria-hidden': 'true' });
    const ver = () => { try { vista.innerHTML = campo.value.trim() ? texLinea(aTeX(analizar(campo.value.replace(/^[^=]*=/, '')))) : ''; } catch { /* a medio escribir */ } }, comprobar = () => {
      g.t = campo.value; let mia; try { mia = leerRespuesta(campo.value, vars); } catch (e) { dice.className = 'g-dice'; dice.textContent = e.message + (e.name === 'ErrorExpresion' ? T('. Escribe los productos con espacio o con * y las potencias con ^.') : ''); guardar(g); return; }
      const op = { dominio: dom, proporcional: !!d.proporcional }, r = comparar(mia, buena, vars, op); if (r.ok) return bien(); for (const [e, t] of d.errores || []) try { if (comparar(mia, leerRespuesta(e, vars), vars, op).ok) return mal(t); } catch { /* patrón que no aplica */ } mal(diagnostico(r)); };
    campo.addEventListener('input', () => { ver(); dice.textContent = ''; }); campo.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); comprobar(); } }); const tec = teclas(campo, vars, ver, hiperbolico(li)); tec.hidden = true; campo.addEventListener('focus', () => { if (g.ok) return; tec.hidden = false; cambio(); });
    li.append(h('div', { class: 'g-linea' }, d.et ? h('span', { class: 'g-et', html: texHTML(d.et + '=') }) : null, campo, h('button', { type: 'button', class: 'b chico lleno', onclick: comprobar }, 'Comprobar')), tec, vista); ver();
  }
  li.append(dice, pistas, pie, sol); pinta(); cierra(); return { hecho, campo };
}
function montarPasos(ol, datos, estado, op) {
  const pasos = [...ol.children], M = []; const libre = () => op.libre || ajustes.estudio === 'corrida';
  const muestra = () => { let abierto = true; pasos.forEach((li, i) => { li.hidden = !abierto; if (!libre() && !M[i].hecho()) abierto = false; }); if (pasos.every((_, i) => M[i].hecho())) op.alAcabar?.(); };
  pasos.forEach((li, i) => { const g = estado[i] ||= {}; M[i] = montarPaso(li, datos[i], g, { cambio: op.cambio, guardar: () => op.guardar(estado), alResolver: () => { muestra(); const s = M[i + 1]?.campo; if (s && matchMedia('(hover:hover)').matches) s.focus({ preventScroll: true }); } }); }); muestra(); return muestra;
}

export function montarGuiado(n, sec, cambio = () => { }, abrirCuaderno) {
  const id = n.dataset.guiado, ol = n.querySelector('.g-pasos'), datos = [...ol.children].map(li => JSON.parse(li.dataset.paso)), estado = structuredClone(leido(sec, id).r || {}), fin = h('div', { class: 'det-pie g-fin' }); n.append(fin); let muestra;
  const pie = () => { fin.textContent = ''; const alguno = Object.values(estado).some(g => g.ok || g.v || g.n || g.p); if (abrirCuaderno) fin.append(h('button', { type: 'button', class: 'b liso chico', onclick: () => abrirCuaderno(sec) }, icono('cuaderno'), 'Hacer las cuentas en una hoja')); if (alguno) fin.append(h('button', { type: 'button', class: 'b liso chico', onclick: () => { for (const k in estado) delete estado[k]; anota(sec, id, { r: {} }); [...ol.children].forEach((li, i) => { li.classList.remove('hecho'); li.replaceChildren(...originales[i].map(x => x.cloneNode(true))); }); arma(); cambio(); } }, 'Empezar de nuevo')); };
  const originales = [...ol.children].map(li => [...li.childNodes].map(x => x.cloneNode(true))), arma = () => { muestra = montarPasos(ol, datos.map(d => ({ ...d })), estado, { cambio, guardar: r => { anota(sec, id, { r }); pie(); } }); pie(); }; arma(); return () => muestra();
}

export function montarPractica(n, sec, cambio = () => { }) {
  const clase = n.dataset.practica, caja = h('div', { class: 'g-caja' }), fin = h('div', { class: 'det-pie g-fin' }); n.append(caja, fin); let hechos = leido(sec, 'p-' + clase).hechos || 0, sinAyuda = leido(sec, 'p-' + clase).solo || 0;
  const cuenta = h('span', { class: 'det-nota' }), otro = h('button', { type: 'button', class: 'b', onclick: () => nuevo() }), pinta = () => { cuenta.textContent = !hechos ? '' : sinAyuda === hechos ? T`Has resuelto ${hechos}.` : T`Has resuelto ${hechos}, ${sinAyuda} sin ver respuestas.`; };
  async function nuevo() {
    const { GENERADORES } = await import('./practica.js'), p = GENERADORES[clase](Math.random); caja.innerHTML = `<div class="g-dato">${p.texto}</div><ol class="g-pasos">${p.pasos.map(x => `<li class="g-paso">${x.html}</li>`).join('')}</ol>`; const estado = {}; let contado = false; otro.textContent = T('Otro'); otro.className = 'b';
    montarPasos(caja.querySelector('ol'), p.pasos.map(x => ({ pistas: [], errores: [], ops: [], ...x })), estado, { cambio, guardar: () => { }, alAcabar: () => { if (contado) return; contado = true; hechos++; if (!Object.values(estado).some(g => g.v)) sinAyuda++; anota(sec, 'p-' + clase, { hechos, solo: sinAyuda }); otro.textContent = T('Otro más'); otro.className = 'b lleno'; pinta(); } }); cambio();
  }
  otro.textContent = T('Empezar'); otro.className = 'b lleno'; fin.append(otro, cuenta); pinta(); return () => { };
}

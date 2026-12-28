// Comprueba los textos: que se analizan, que todas las fórmulas son válidas y que cada referencia y cada figura existen.
//   node pruebas/contenido.mjs [sección …]
import { readFileSync, existsSync, readdirSync } from 'node:fs';
const raiz = new URL('..', import.meta.url), lee = f => readFileSync(new URL(f, raiz), 'utf8');
const umd = { exports: {} }; new Function('module', 'exports', lee('vendor/katex/katex.min.js'))(umd, umd.exports); const katex = umd.exports; globalThis.window = { katex };
const { analizar, numerar, recorrer, aHTML, aTexto, enLinea } = await import('../js/libro/marcado.js'), { MACROS } = await import('../js/escena/vista.js');
const { leerRespuesta, comparar, listaVars, leerDominio } = await import('../js/motor/respuesta.js'), { GENERADORES } = await import('../js/libro/practica.js');
const { SECCIONES } = await import('../js/libro/indice.js'), { analizarEjercicios, analizarHilos } = await import('../js/libro/contenido.js');
const { leerLamina } = await import('../js/libro/laminas.js'), casos = new Set([...lee('js/figuras/diagrama.js').matchAll(/^  (\w+): \{ n: '/gm)].map(m => m[1])); const figuras = new Set(readdirSync(new URL('js/figuras/', raiz)).flatMap(f => [...lee('js/figuras/' + f).matchAll(/definir\('([\w-]+)'/g)].map(m => m[1])));
const solo = process.argv.slice(2), fallos = [], docs = new Map(); const mal = (s, m) => fallos.push(`${s}: ${m}`);
for (const { id } of SECCIONES) {
  if (!existsSync(new URL(`contenido/${id}.md`, raiz))) { mal(id, 'falta el texto'); continue; }
  try { const d = analizar(lee(`contenido/${id}.md`)); d.etiquetas = numerar(id, d); d.ej = existsSync(new URL(`contenido/${id}.ej.md`, raiz)) ? analizarEjercicios(lee(`contenido/${id}.ej.md`), id) : []; docs.set(id, d); } catch (e) { mal(id, e.message); }
}
{ const d = analizar(lee('contenido/apendice.md')); d.etiquetas = numerar('A', d); d.ej = []; docs.set('apéndice', d); }
{ const d = analizar(lee('contenido/hilos.md')); d.etiquetas = numerar('H', d); d.ej = []; docs.set('hilos', d); }
let nF = 0, nR = 0, nE = 0, nG = 0, nQ = 0, nP = 0; const usadas = new Set();
/** Los enunciados precisos: cada enlace [[+p-id|frase]] tiene su bloque justo detrás del párrafo o la lista, y cada bloque, su enlace. */
function precisos(sec, bloques) {
  const LINK = /\[\[\+([^\]|]+)\|([^\]]+)\]\]/g, enlaces = t => [...(t || '').matchAll(LINK)].map(m => m[1]), de = x => x.t === 'parrafo' ? enlaces(x.texto) : x.t === 'lista' ? x.items.flatMap(enlaces) : x.t === 'tabla' ? x.filas.flat().flatMap(enlaces) : [], vistos = new Map();
  const mira = L => L.forEach((x, i) => {
    if (x.t === 'titulo' && enlaces(x.texto).length || x.t === 'campo' && enlaces(x.v).length || x.titulo && enlaces(x.titulo).length) mal(sec, `enlace a un enunciado preciso fuera de un párrafo (línea ${x.linea ?? '?'})`);
    for (const id of de(x)) { let j = i + 1; while (L[j] && (L[j].tipo === 'preciso' && L[j].id !== id || L[j].t === 'formula' || L[j].t === 'parrafo' && /^(\[\[\+[\w-]+\|)?\p{Ll}/u.test(L[j].texto) && L[j - 1].t === 'formula')) j++; if (L[j]?.tipo !== 'preciso' || L[j].id !== id) mal(sec, `el bloque «${id}» no está justo detrás de su enlace`); if (vistos.has(id)) mal(sec, `dos enlaces abren «${id}»`); vistos.set(id, false); }
    if (x.tipo === 'preciso') { nP++; if (!vistos.has(x.id)) mal(sec, `ningún enlace abre «${x.id}»`); vistos.set(x.id, true); if (!/^p-/.test(x.id)) mal(sec, `el id de un enunciado preciso empieza por «p-»: «${x.id}»`); if (!x.titulo || /\$/.test(x.titulo)) mal(sec, `enunciado preciso sin título, o con fórmulas en el título: «${x.id}»`); const p = Object.fromEntries(x.partes.map(y => [y.nombre, y.pasos.flat()])); if (!p['']?.length || !p.porque?.length) mal(sec, `al enunciado preciso «${x.id}» le falta el texto o la comprobación`); const s = L[i + 1]; if (s && (s.t === 'formula' || s.t === 'parrafo' && /^\p{Ll}/u.test(s.texto))) mal(sec, `«${x.id}» corta una frase: lo que sigue la continúa`); if (JSON.stringify(x.partes).includes('[[+')) mal(sec, `«${x.id}» lleva dentro otro enlace que se abre`); }
    else if (x.partes) x.partes.forEach(p => p.pasos.forEach(mira));
  }); mira(bloques);
}
for (const [sec, d] of docs) {
  const formulas = [], ref = id => { nR++; const [s, k] = id.includes('/') ? id.split('/') : [sec, id]; if (!docs.get(s)?.etiquetas.has(k)) mal(sec, `referencia rota [[${id}]]`); return 'REF'; }, ctx = { sec, ref, formulas, precisos: true };
  let h = ''; try { h = aHTML(d.bloques, ctx) + aHTML(d.bloques.filter(b => b.tipo === 'antes'), { ...ctx, final: true }); for (const o of [...(d.meta.objetivo || []), ...(d.meta.libro || [])]) h += enLinea(o, ctx); } catch (e) { mal(sec, e.message); }
  for (const e of d.ej) { nE++; for (const t of [e.tema, e.errata, ...e.pistas]) h += enLinea(t || '', ctx); if (e.figura) { const l = leerLamina(e.figura); usadas.add(l.fig); if (!figuras.has(l.fig)) mal(sec, `ejercicio ${e.n}: figura inexistente «${l.fig}»`); if (l.fig === 'diagrama' && !(l.caso || '').split(',').every(k => casos.has(k))) mal(sec, `ejercicio ${e.n}: caso inexistente «${l.caso}»`); } if (!e.criterio.trim()) mal(sec, `ejercicio ${e.n} sin criterio`); if (/\$/.test(e.criterio)) mal(sec, `ejercicio ${e.n}: criterio con $`); }
  const ns = d.ej.map(e => e.n); ns.forEach((n, i) => { if (n !== i + 1) mal(sec, `ejercicios desordenados o repetidos: ${ns.join(' ')}`); });
  for (const t of formulas) { nF++; try { katex.renderToString(t, { displayMode: true, throwOnError: true, strict: c => c === 'htmlExtension' ? 'ignore' : 'error', macros: { ...MACROS }, trust: true }); } catch (e) { mal(sec, `fórmula: ${e.message.split('\n')[0].slice(0, 160)}  ⟶ ${t.slice(0, 80)}`); } }
  const plano = h.replace(/<span class="katex[\s\S]*?<\/math><\/span><span class="katex-html"[\s\S]*?(?=<\/span><\/span><\/span>)/g, '').replace(/<[^>]+>/g, ''); const resto = /(\*\*|\[\[|\]\]|:::|\+\+\+|---)/.exec(plano); if (resto) mal(sec, `marca sin interpretar «${plano.slice(Math.max(0, resto.index - 30), resto.index + 40).replace(/\s+/g, ' ')}»`);
  precisos(sec, d.bloques);
  recorrer(d.bloques, b => {
    if (b.t !== 'bloque') return; const p = Object.fromEntries(b.partes.map(x => [x.nombre, x.pasos.flat()]));
    if (b.tipo === 'figura') { usadas.add(b.fig); if (!figuras.has(b.fig)) mal(sec, `figura inexistente «${b.fig}»`); if (b.fig === 'diagrama' && b.caso && !b.caso.split(',').every(k => casos.has(k))) mal(sec, `caso inexistente «${b.caso}»`); }
    if (b.tipo === 'demostracion') { if (!p.prueba?.length) mal(sec, `demostración sin prueba (línea ${b.linea})`); if (!p.idea?.length && sec !== 'apéndice') mal(sec, `demostración sin idea (línea ${b.linea})`); }
    if (b.tipo === 'practica' && !GENERADORES[b.titulo.split(/\s+/)[0]]) mal(sec, `práctica inexistente «${b.titulo}»`);
    if (b.tipo === 'guiado') { const P = b.partes.filter(x => x.nombre === 'paso'); if (!P.length) mal(sec, `guiado sin pasos (línea ${b.linea})`); P.forEach((x, i) => { nG++; const donde = `guiado «${b.titulo}», paso ${i + 1}`, C = x.pasos.flat().filter(z => z.t === 'campo'), c = Object.fromEntries(C.map(z => [z.k, z.v])), ops = C.filter(z => z.k === 'opcion'), v = listaVars(c.vars);
      if (ops.length ? ops.filter(o => o.v[0] === '+').length !== 1 || c.respuesta : !c.respuesta) return mal(sec, `${donde}: hace falta una respuesta, o varias opciones con una sola correcta`); if (!c.pista && !ops.length) mal(sec, `${donde}: sin pista`); if (ops.length) return;
      try { const r = leerRespuesta(c.respuesta, v), o = { dominio: leerDominio(c.dominio), proporcional: !!c.proporcional }; if (!comparar(r, leerRespuesta(c.respuesta, v), v, o).ok) mal(sec, `${donde}: la respuesta no está definida en el dominio de comparación`); for (const z of C.filter(z => z.k === 'error')) if (comparar(leerRespuesta(z.v.split(/\s=>\s/)[0], v), r, v, o).ok) mal(sec, `${donde}: el error previsto coincide con la respuesta`); } catch (e) { mal(sec, `${donde}: ${e.message}`); } }); }
    if (b.tipo === 'fondo') { nQ++; if (!b.titulo || /\$/.test(b.titulo)) mal(sec, `pregunta de fondo sin título, o con fórmulas en el título (línea ${b.linea})`); if (!b.tema) mal(sec, `pregunta de fondo sin tema (línea ${b.linea})`); if (!p.pista?.length) mal(sec, `pregunta de fondo sin pista (línea ${b.linea})`); if (!/^f-/.test(b.id)) mal(sec, `el id de una pregunta de fondo empieza por «f-»: «${b.id}»`); }
    if (['detente', 'antes', 'fondo'].includes(b.tipo) && !p.respuesta?.length) mal(sec, `pregunta sin respuesta (línea ${b.linea})`); if (b.tipo === 'recuerdo' && !p.compara?.length) mal(sec, `recuerdo sin comparación (línea ${b.linea})`);
  });
  if (!solo.length || solo.includes(sec)) console.log(sec.padEnd(5), String(aTexto(d.bloques).split(/\s+/).length).padStart(6), 'palabras', String(formulas.length).padStart(4), 'fórmulas', String(d.ej.length).padStart(3), 'ejercicios');
}
// los hilos pasan por todas las preguntas de fondo, en el orden del curso y sin repetir ninguna en un mismo hilo
{ const orden = SECCIONES.map(s => s.id), Q = new Set(); for (const [s, d] of docs) recorrer(d.bloques, b => { if (b.tipo === 'fondo') Q.add(`${s}/${b.id}`); }); const vistas = new Set(); try { for (const H of analizarHilos(lee('contenido/hilos.md')).lista) { const L = H.pasos.map(p => `${p.sec}/${p.id}`); if (!H.intro.length || !H.fin.length || L.length < 3) mal('hilos', `«${H.titulo}» no tiene presentación, final o tres preguntas`); if (new Set(L).size !== L.length) mal('hilos', `«${H.titulo}» repite una pregunta`); if (H.pasos.some((p, i) => i && orden.indexOf(p.sec) < orden.indexOf(H.pasos[i - 1].sec))) mal('hilos', `«${H.titulo}» no sigue el orden del curso`); L.forEach(x => { vistas.add(x); if (!Q.has(x)) mal('hilos', `«${x}» no es una pregunta de fondo`); }); } } catch (e) { mal('hilos', e.message); } for (const q of Q) if (!vistas.has(q)) mal('hilos', `la pregunta ${q} no está en ningún hilo`); }
const V = fallos.filter(f => !solo.length || solo.some(s => f.startsWith(s + ':')));
for (const f of figuras) if (!usadas.has(f) && !solo.length && !['portada', 'deformacion'].includes(f)) console.log(`aviso: la figura «${f}» no se usa en ningún texto`);
console.log(`\n${nF} fórmulas, ${nR} referencias, ${nE} ejercicios, ${nG} pasos guiados, ${nQ} preguntas de fondo, ${nP} enunciados precisos. ${V.length ? V.length + ' problemas:' : 'Sin problemas.'}`); V.forEach(f => console.log('  ' + f)); process.exit(V.length ? 1 : 0);

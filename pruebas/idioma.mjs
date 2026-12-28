// Comprueba la versión en inglés: que cada texto traducido conserva la estructura, las fórmulas, las referencias y las respuestas
// del original en español, y que las entradas del diccionario tienen los mismos huecos y etiquetas.
//   node pruebas/idioma.mjs [sección …]
import { readFileSync, existsSync } from 'node:fs';
const raiz = new URL('..', import.meta.url), lee = f => readFileSync(new URL(f, raiz), 'utf8'), hay = f => existsSync(new URL(f, raiz));
const umd = { exports: {} }; new Function('module', 'exports', lee('vendor/katex/katex.min.js'))(umd, umd.exports); const katex = umd.exports; globalThis.window = { katex };
const { analizar, numerar, aHTML, enLinea } = await import('../js/libro/marcado.js'), { MACROS } = await import('../js/escena/vista.js');
const { SECCIONES } = await import('../js/libro/indice.js'), { analizarEjercicios } = await import('../js/libro/contenido.js'), { default: DIC } = await import('../js/idioma/en.js');
const solo = process.argv.slice(2), fallos = [], mal = (d, m) => fallos.push(`${d}: ${m}`); let nT = 0, nF = 0;

// Lo que tiene que ser igual en los dos idiomas: fórmulas (salvo el texto de \text{…} y la coma decimal), referencias, código y negritas.
const limpia = t => t.replace(/\\text\{[^{}]*\}/g, '\\text{}').replace(/\{,\}/g, '.').replace(/\s+/g, ' ').trim();
const FORMULA = /\$\$([\s\S]*?)\$\$|\$([^$]+)\$/g, todas = (s, re, f) => [...s.matchAll(re)].map(f).sort();
const formulas = s => todas(s, FORMULA, m => limpia(m[1] ?? m[2])), refs = s => [...todas(s, /\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g, m => m[1]), ...todas(s, /\]\(([^)\s]+)\)/g, m => m[1])], codigo = s => todas(s, /`([^`]+)`/g, m => m[1]), negritas = s => (s.match(/\*\*/g) || []).length;
const faltan = (a, b) => { const c = [...b]; return a.filter(x => { const i = c.indexOf(x); return i < 0 || (c.splice(i, 1), false); }); };
function texto(a, b, d) {
  nT++; if (!b?.trim() !== !a?.trim()) return mal(d, a?.trim() ? `sin traducir «${a.slice(0, 60)}»` : `sobra «${b.slice(0, 60)}»`); if (!a) return;
  for (const [f, n] of [[formulas, 'fórmulas'], [refs, 'referencias'], [codigo, 'código']]) { const A = f(a), B = f(b), x = faltan(A, B), y = faltan(B, A); if (x.length || y.length) mal(d, `${n} distintas: faltan [${x.join(' ; ')}], sobran [${y.join(' ; ')}] en «${b.slice(0, 60)}»`); }
  if (negritas(a) !== negritas(b)) mal(d, `negritas distintas en «${b.slice(0, 60)}»`);
  const r = b.replace(FORMULA, ' ').replace(/`[^`]*`/g, ' ').replace(/Radó|Fáry/g, ' '), e = /[«»¿¡ñáíóú]|['"]/.exec(r); if (e) mal(d, `signo «${e[0]}» en «${r.slice(Math.max(0, e.index - 30), e.index + 30)}»`);
  if (a === b && (a.replace(FORMULA, ' ').match(/\p{L}{3,}/gu) || []).length > 3) mal(d, `igual en los dos idiomas: «${a.slice(0, 60)}»`);
}
const iguales = (a, b, d, q) => { if ((a ?? '') !== (b ?? '')) mal(d, `${q}: «${a}» en español, «${b}» en inglés`); };
function bloques(A, B, d) {
  if (A.length !== B.length) return mal(d, `${A.length} bloques en español y ${B.length} en inglés`);
  A.forEach((a, i) => {
    const b = B[i], q = `${d} › ${a.tipo || a.k || a.t} ${a.id || i + 1}`; if (a.t !== b.t || a.tipo !== b.tipo || a.id !== b.id || a.n !== b.n || a.k !== b.k) return mal(q, `no se corresponde con ${b.tipo || b.k || b.t} ${b.id || i + 1}`);
    if (a.t === 'parrafo' || a.t === 'titulo') texto(a.texto, b.texto, q);
    else if (a.t === 'formula') iguales(limpia(a.tex), limpia(b.tex), q, 'fórmula');
    else if (a.t === 'lista') { iguales(a.num, b.num, q, 'numerada'); iguales(a.items.length, b.items.length, q, 'elementos'); a.items.forEach((x, j) => texto(x, b.items[j] || '', `${q}.${j + 1}`)); }
    else if (a.t === 'tabla') { iguales(a.filas.map(f => f.length).join(), b.filas.map(f => f.length).join(), q, 'filas y columnas'); a.filas.forEach((f, j) => f.forEach((x, k) => texto(x, b.filas[j]?.[k] || '', `${q}.${j + 1}.${k + 1}`))); }
    else if (a.t === 'campo') {
      if (['respuesta', 'vars', 'dominio', 'proporcional'].includes(a.k)) iguales(a.v, b.v, q, 'valor'); else if (a.k === 'etiqueta') iguales(limpia(a.v), limpia(b.v), q, 'valor'); else if (a.k === 'pista' || a.k === 'explica') texto(a.v, b.v, q);
      else { const [x, ...x2] = a.v.split(/\s=>\s/), [y, ...y2] = b.v.split(/\s=>\s/); if (a.k === 'error') iguales(x, y, q, 'error previsto'); else { iguales(x[0], y[0], q, 'signo de la opción'); texto(x, y, q); } iguales(x2.length, y2.length, q, 'comentarios'); if (x2.length) texto(x2.join(' '), y2.join(' '), q); }
    } else if (a.t === 'bloque') {
      iguales(a.ref, b.ref, q, 'página'); iguales(a.tema, b.tema, q, 'tema'); if (a.tipo === 'figura' || a.tipo === 'practica') iguales(a.titulo, b.titulo, q, 'figura'); else texto(a.titulo, b.titulo, q); iguales(a.partes.map(p => `${p.nombre}:${p.pasos.length}`).join(' '), b.partes.map(p => `${p.nombre}:${p.pasos.length}`).join(' '), q, 'partes');
      a.partes.forEach((p, j) => p.pasos.forEach((x, k) => { const y = b.partes[j]?.pasos[k]; if (y) bloques(x, y, q); }));
    }
  });
}
function valida(fs, d) { for (const t of fs) { nF++; try { katex.renderToString(t, { displayMode: true, throwOnError: true, strict: c => c === 'htmlExtension' ? 'ignore' : 'error', macros: { ...MACROS }, trust: true }); } catch (e) { mal(d, `fórmula: ${e.message.split('\n')[0].slice(0, 160)}  ⟶ ${t.slice(0, 80)}`); } } }

let hechas = 0, pendientes = [];
for (const id of [...SECCIONES.map(s => s.id), 'apendice', 'hilos']) {
  if (solo.length && !solo.includes(id)) continue; const f = `${id}.md`, g = `${id}.ej.md`; if (!hay(`contenido/en/${f}`)) { pendientes.push(id); continue; } hechas++;
  const a = analizar(lee(`contenido/${f}`)), b = analizar(lee(`contenido/en/${f}`)), ctx = { sec: id, ref: () => 'REF', formulas: [], precisos: true }; numerar(id, analizar(lee(`contenido/en/${f}`)));
  iguales(Object.keys(a.meta).join(), Object.keys(b.meta).join(), id, 'cabecera'); for (const k in a.meta) { iguales(a.meta[k].length, b.meta[k]?.length, id, k); a.meta[k].forEach((x, i) => texto(x, b.meta[k]?.[i] || '', `${id} › ${k} ${i + 1}`)); }
  bloques(a.bloques, b.bloques, id); numerar(id, b); aHTML(b.bloques, ctx); aHTML(b.bloques.filter(x => x.tipo === 'antes'), { ...ctx, final: true }); for (const o of Object.values(b.meta).flat()) enLinea(o, ctx);
  if (hay(`contenido/${g}`)) if (!hay(`contenido/en/${g}`)) pendientes.push(id + ' (ejercicios)'); else {
    const E = analizarEjercicios(lee(`contenido/${g}`), id), O = analizarEjercicios(lee(`contenido/en/${g}`), id); iguales(E.map(e => `${e.n}${e.estrella ? '*' : ''}|${e.p}`).join(' '), O.map(e => `${e.n}${e.estrella ? '*' : ''}|${e.p}`).join(' '), id, 'ejercicios');
    E.forEach((e, i) => { const o = O[i], q = `${id} › ejercicio ${e.n}`; if (!o) return; texto(e.tema, o.tema, q); texto(e.errata, o.errata, q); iguales(e.pistas.length, o.pistas.length, q, 'pistas'); e.pistas.forEach((p, j) => texto(p, o.pistas[j] || '', `${q}, pista ${j + 1}`)); if (o.criterio || o.figura || o.clave) mal(q, 'criterio, figura y clave van solo en el archivo en español'); for (const t of [o.tema, o.errata, ...o.pistas]) enLinea(t || '', ctx); });
  }
  valida(ctx.formulas, id);
}
if (!solo.length) {
  const huecos = s => todas(s, /\{\d\}/g, m => m[0]).join(), marcas = s => todas(s, /<\/?(\w+)/g, m => m[0]).join();
  for (const [k, t] of Object.entries(DIC)) { const d = `diccionario «${k.slice(0, 50)}»`; if (k !== k.trim()) mal(d, 'la clave lleva espacios en los extremos'); if (huecos(k) !== huecos(t)) mal(d, `huecos distintos en «${t}»`); if (marcas(k) !== marcas(t)) mal(d, `etiquetas distintas en «${t}»`); if (!t.trim()) mal(d, 'vacía'); if (k !== t && /[«»¿¡ñáíóú]/.test(t)) mal(d, `queda español en «${t}»`); }
  const claves = todas(lee('js/idioma/en.js'), /(?<=[{,]\s*)(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"|([\p{L}_][\p{L}\d_]*))(?=\s*:\s*['"`])/gu, m => m[1] ?? m[2] ?? m[3]); claves.forEach((k, i) => { if (k === claves[i - 1]) mal('diccionario', `clave repetida «${k}»`); });
}
if (pendientes.length) console.log('aviso: sin traducir, se leen en español:', pendientes.join(', '));
console.log(`${hechas} textos comparados, ${nT} fragmentos, ${nF} fórmulas, ${Object.keys(DIC).length} entradas del diccionario. ${fallos.length ? fallos.length + ' problemas:' : 'Sin problemas.'}`); fallos.forEach(f => console.log('  ' + f)); process.exit(fallos.length ? 1 : 0);

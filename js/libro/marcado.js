// Lenguaje de marcado del libro → HTML. Lo usan el lector, el repaso y las pruebas de contenido.
//
//   ---                         cabecera con líneas «clave: valor» (las claves se pueden repetir)
//   ## Título   ### Subtítulo   - lista   1. lista   | tabla |   $…$   $$…$$   *énfasis*   **término**
//   [[id]] [[1-4/id]] [[id|texto]]   referencia a un bloque (el número se pone solo)
//   :::tipo Título | #id | dC p. 19     abre un bloque; «:::» lo cierra; se pueden anidar
//   --- parte                   separa las partes de un bloque (idea, esqueleto, prueba, respuesta…)
//   +++                         separa los pasos de una demostración
//   :::guiado …               ejercicio por pasos: «--- paso» con respuesta:, etiqueta:, vars:, pista:, explica:, error: a => b, opcion: +/− …
//   :::practica id            ejercicio con datos al azar (js/libro/practica.js)
//   :::figura id caso1,caso2 modo   una figura, con los casos y el modo que admita (js/figuras/diagrama.js)
//   :::fondo Título | #id | ~grupos   pregunta de fondo, con «--- pista» (una o varias) y «--- respuesta»; se trabaja en el taller como #preg-…
//   [[+p-id|frase]]             una afirmación dicha con palabras. Al tocarla se abre, debajo de su párrafo, el bloque que va detrás de él:
//   :::preciso Título | #p-id | dC p. 103   lo mismo en notación matemática, con «--- porque» (la comprobación); en el taller es #pre-…
import { texHTML, texLinea } from '../escena/formula.js';
import { T, idioma } from '../idioma/idioma.js';

export const NOMBRES = { definicion: 'Definición', proposicion: 'Proposición', teorema: 'Teorema', lema: 'Lema', corolario: 'Corolario', ejemplo: 'Ejemplo', observacion: 'Observación' };
/** De qué tratan las preguntas de fondo. */
export const TEMAS = { grupos: 'Grupos', 'topología': 'Topología', 'topología y grupos': 'Topología y grupos' };
const ENUNCIADOS = new Set(['definicion', 'proposicion', 'teorema', 'lema', 'corolario']);
/** Un número como 3-4 o 3-4.2 no se parte por el guion al final de una línea. */
export const enteros = h => h.replace(/(?:§§?\u00a0?)?\d+[-–]\d+(?:\.\d+)?/g, '<span class="nb">$&</span>');
export const escapar = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- análisis ----------
const ABRE = /^:::\s*([a-záéíóúñ]+)\s*(.*)$/, ESPECIAL = /^(:::|\$\$|##|- |\d+\. |\||--- |\+\+\+)/;
const CAMPO = /^(respuesta|etiqueta|vars|dominio|proporcional|pista|explica|error|opcion):\s?(.*)$/;
export function analizar(texto) {
  const L = texto.replace(/\r/g, '').split('\n'), meta = {}; let i = 0;
  if (L[0] === '---') { for (i = 1; i < L.length && L[i] !== '---'; i++) { const m = /^(\w+):\s*(.*)$/.exec(L[i]); if (m) (meta[m[1]] ||= []).push(m[2]); } i++; }
  const falla = m => { throw new Error(`línea ${i + 1}: ${m}`); };

  function hijos(dentro, tipo) { // devuelve las partes [{nombre, pasos:[[bloques]]}]
    const partes = [{ nombre: '', pasos: [[]] }], pon = b => partes.at(-1).pasos.at(-1).push(b);
    for (; i < L.length; i++) {
      const s = L[i]; if (!s.trim()) continue; let m;
      if (s.trim() === ':::') { if (!dentro) falla('«:::» sin bloque abierto'); return partes; }
      if (dentro && (m = /^--- (\S+)\s*$/.exec(s))) { partes.push({ nombre: m[1], pasos: [[]] }); continue; }
      if (dentro && s.trim() === '+++') { partes.at(-1).pasos.push([]); continue; }
      if (tipo === 'guiado' && (m = CAMPO.exec(s))) { pon({ t: 'campo', k: m[1], v: m[2] }); continue; }
      if (m = ABRE.exec(s)) { const [, tipo, resto] = m, n0 = i + 1, b = { t: 'bloque', tipo, titulo: '', linea: n0 }; for (const q of resto.split(/(?:^|\s)\|\s/).map(x => x.trim()).filter(Boolean)) if (q[0] === '#') b.id = q.slice(1); else if (q[0] === '~') { b.tema = q.slice(1); if (!TEMAS[b.tema]) falla(`tema desconocido «${b.tema}»`); } else if (/^(dC|Lee|Lang) (pp?\. |§)/.test(q)) b.ref = q; else if (b.titulo) falla(`dos títulos: «${b.titulo}» y «${q}»`); else b.titulo = q; i++; b.partes = hijos(true, tipo); if (i >= L.length) { i = n0 - 1; falla(`el bloque «${tipo}» no se cierra`); } pon(b); continue; }
      if (s.startsWith('$$')) { let f = s.slice(2); while (!f.trimEnd().endsWith('$$')) { if (++i >= L.length) falla('fórmula sin cerrar'); f += '\n' + L[i]; } pon({ t: 'formula', tex: f.trimEnd().slice(0, -2).trim() }); continue; }
      if (m = /^(##+) (.+?)(?: \| #(\S+))?$/.exec(s)) { pon({ t: 'titulo', n: m[1].length, texto: m[2], id: m[3] }); continue; }
      if (m = /^(- |\d+\. )/.exec(s)) { const num = m[0] !== '- ' && parseInt(m[0]), it = []; for (; i < L.length; i++) { const q = /^(- |\d+\. )(.*)$/.exec(L[i]); if (q && (q[1] !== '- ') === (num !== false)) it.push(q[2]); else if (/^\s{2,}\S/.test(L[i])) it[it.length - 1] += '\n' + L[i].trim(); else break; } i--; pon({ t: 'lista', num, items: it }); continue; }
      if (s[0] === '|') { const f = []; for (; i < L.length && L[i][0] === '|'; i++) if (!/^\|[\s|:-]+\|$/.test(L[i])) f.push(L[i].trim().slice(1, -1).split(' | ').map(x => x.trim())); i--; pon({ t: 'tabla', filas: f }); continue; }
      const p = [s]; while (i + 1 < L.length && L[i + 1].trim() && !ESPECIAL.test(L[i + 1]) && !(tipo === 'guiado' && CAMPO.test(L[i + 1]))) p.push(L[++i]); pon({ t: 'parrafo', texto: p.join('\n') });
    }
    return partes;
  }
  return { meta, bloques: hijos(false)[0].pasos[0] };
}

/** Recorre todos los bloques, en orden. */
export function recorrer(bloques, f) { for (const b of bloques) { f(b); if (b.partes) for (const p of b.partes) for (const q of p.pasos) recorrer(q, f); } }

/** Numera enunciados y figuras de una sección: devuelve Map(id → {num, nombre, titulo, tipo, ref, bloque}). */
export function numerar(sec, doc) {
  const m = new Map(); let n = 0, f = 0, k = 0;
  recorrer(doc.bloques, b => {
    if (b.t === 'titulo' && b.id) m.set(b.id, { nombre: b.texto, tipo: 'titulo' });
    if (b.t !== 'bloque') return;
    if (NOMBRES[b.tipo]) { b.num = `${sec}.${++n}`; b.nombre = T(NOMBRES[b.tipo]); }
    if (b.tipo === 'figura') { [b.fig, b.caso, b.modo] = b.titulo.split(/\s+/); b.num = `${sec}.${++f}`; b.nombre = T('Figura'); b.id ||= 'fig-' + b.fig; }
    if (!b.id) b.id = `${b.tipo.slice(0, 3).normalize('NFD').replace(/[^a-z]/g, '')}${++k}`;
    if (m.has(b.id)) throw new Error(`${sec}: id repetido «${b.id}»`);
    m.set(b.id, { num: b.num, nombre: b.nombre, titulo: b.titulo, tipo: b.tipo, ref: b.ref, bloque: b });
  });
  return m;
}

// ---------- salida ----------
export const formula = (tex, bloque) => texHTML(tex, bloque);
export function enLinea(s, ctx = {}) {
  const g = [], G = h => `\u0001${g.push(h) - 1}\u0002`;
  s = s.replace(/\$([^$]+)\$([.,;:!?)»”…]*)/g, (_, t, p) => { t = t.replace(/\n/g, ' '); ctx.formulas?.push(t); return G(texLinea(t, p)); });
  s = s.replace(/`([^`\n]+)`/g, (_, t) => G(`<code>${escapar(t)}</code>`));
  s = escapar(s);
  s = s.replace(/\[\[\+([\w-]+)\|([^\]]+)\]\]([.,;:)»”?!]*)/g, (_, id, u, signo) => { const t = u + signo; if (!ctx.precisos) return t; const a = ctx.sec ? `dc-${ctx.sec}-${id}` : id; return G(`<a class="pre" role="button" aria-expanded="false" aria-controls="${a}" href="#${ctx.raiz || ''}${a}">`) + t + G('</a>'); });
  s = s.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, id, txt) => G(ctx.ref ? ctx.ref(id, txt) : txt || id));
  s = s.replace(/\[([^\]]+)\]\((https:[^)\s]+|#[^)\s]*)\)/g, (_, t, u) => G(`<a href="${u}"${u[0] === '#' ? '' : ' target="_blank" rel="noopener"'}>${enteros(t)}</a>`));
  s = s.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*\s][^*]*)\*/g, '<i>$1</i>');
  s = enteros(s.replace(/(§§?|\bpp?\.|\bej\.|\bfig\.|\bcap\.|\bProp\.|\bDef\.|\bEx\.|\bCh\.|\bSec\.) (?=[\d\u0001])/gi, '$1\u00a0').replace(/\n/g, ' '));
  for (let v = 0; v < 3; v++) s = s.replace(/\u0001(\d+)\u0002/g, (_, k) => g[k]);
  return s;
}
const qed = () => `<span class="qed" role="img" aria-label="${T('Fin de la demostración')}"></span>`, fin = h => { const i = h.endsWith('</x-tex>') ? h.lastIndexOf('<x-tex class="katex-display">') : -1; return i >= 0 ? `${h.slice(0, i)}<div class="con-qed">${h.slice(i)}${qed()}</div>` : /<\/p>$/.test(h) ? h.replace(/<\/p>$/, qed() + '</p>') : h + qed(); };
const REF = r => escapar(idioma() === 'en' ? r.replace(/ y /g, ' and ').replace(/\bcap\. /g, 'ch. ') : r).replace(/^dC/, 'do Carmo').replace(/(§|pp?\.) /g, '$1\u00a0');

export function aHTML(bloques, ctx = {}) {
  const li = s => enLinea(s, ctx), gid = id => ctx.sec ? `dc-${ctx.sec}-${id}` : id, H = b => aHTML(b, ctx);
  const partes = b => { const o = {}; for (const p of b.partes) o[p.nombre || 'texto'] = p.pasos; return o; }, todo = ps => (ps || []).map(H).join('');
  return bloques.map(b => {
    switch (b.t) {
      case 'parrafo': return `<p>${li(b.texto)}</p>`;
      case 'formula': ctx.formulas?.push(b.tex); return texHTML(b.tex, true);
      case 'titulo': return `<h${b.n}${b.id ? ` id="${gid(b.id)}"` : ''}>${li(b.texto)}</h${b.n}>`;
      case 'lista': { const e = b.num === false ? 'ul' : 'ol'; return `<${e}${b.num > 1 ? ` start="${b.num}"` : ''}>${b.items.map(x => `<li>${li(x)}</li>`).join('')}</${e}>`; }
      case 'tabla': return `<div class="tabla"><table><thead><tr>${b.filas[0].map(c => `<th>${li(c)}</th>`).join('')}</tr></thead><tbody>${b.filas.slice(1).map(f => `<tr>${f.map(c => `<td>${li(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    }
    const p = partes(b), id = gid(b.id), margen = b.ref ? `<span class="margen">${REF(b.ref)}</span>` : '';
    if (NOMBRES[b.tipo]) return `<section class="enunciado e-${b.tipo}${ENUNCIADOS.has(b.tipo) ? ' formal' : ''}" id="${id}"><p class="e-cab"><b>${b.nombre} ${b.num}</b>${b.titulo ? ` <span class="e-tit">${li(b.titulo)}</span>` : ''}${margen}</p>${todo(p.texto)}</section>`;
    switch (b.tipo) {
      case 'figura': return `<figure class="lamina" id="${id}"><div class="lamina-hueco" data-figura="${escapar(b.fig)}"${b.caso ? ` data-caso="${escapar(b.caso)}"${b.modo ? ` data-modo="${escapar(b.modo)}"` : ''}` : ''}></div><figcaption><b>${b.nombre} ${b.num}.</b> ${todo(p.texto).replace(/^<p>/, '').replace(/<\/p>$/, '')}</figcaption></figure>`;
      case 'demostracion': return `<section class="demo" id="${id}" data-demo="${escapar(b.id)}"><p class="demo-cab"><b>${T('Demostración')}</b>${b.titulo ? ` <span class="e-tit">${li(b.titulo)}</span>` : ''}${margen}</p>${p.texto?.[0]?.length ? `<div class="demo-intro">${todo(p.texto)}</div>` : ''}${p.idea ? `<div class="demo-idea" data-parte="idea"><p class="demo-et">${T('La idea')}</p>${todo(p.idea)}</div>` : ''}${p.esqueleto ? `<div class="demo-esq" data-parte="esqueleto"><p class="demo-et">${T('El esqueleto')}</p>${todo(p.esqueleto)}</div>` : ''}<div class="demo-pasos" data-parte="prueba">${(p.prueba || []).map((s, i, a) => `<div class="paso">${i === a.length - 1 ? fin(H(s)) : H(s)}</div>`).join('')}</div></section>`;
      case 'detente': return `<section class="detente" id="${id}" data-detente="${escapar(b.id)}"><p class="det-cab"><b>${T('Detente')}</b>${b.titulo ? ` <span class="e-tit">${li(b.titulo)}</span>` : ''}</p>${todo(p.texto)}<div class="det-res" data-parte="respuesta">${todo(p.respuesta)}</div></section>`;
      case 'fondo': return `<section class="detente fondo" id="${id}" data-detente="${escapar(b.id)}" data-fondo=""><p class="det-cab"><b>${T('Pregunta de fondo')}</b>${b.tema || b.ref ? `<span class="margen">${[b.tema && T(TEMAS[b.tema]), b.ref && REF(b.ref)].filter(Boolean).join('<br>')}</span>` : ''}<span class="fondo-tit">${li(b.titulo)}</span></p>${todo(p.texto)}${b.partes.filter(x => x.nombre === 'pista').map((x, i) => `<div class="fondo-pista" data-parte="pista"><p class="demo-et">${T('Pista')} ${i + 1}</p>${x.pasos.map(H).join('')}</div>`).join('')}<div class="det-res" data-parte="respuesta">${todo(p.respuesta)}</div></section>`;
      case 'antes': return ctx.final ? `<section class="detente cierre-antes" data-cierre="${escapar(b.id)}"><p class="det-cab"><b>${T('Vuelve a la pregunta del principio')}</b></p>${todo(p.texto)}<div class="det-res" data-parte="respuesta">${todo(p.respuesta)}</div></section>` : `<section class="detente antes" id="${id}" data-antes="${escapar(b.id)}"><p class="det-cab"><b>${T('Antes de leer')}</b></p>${todo(p.texto)}</section>`;
      case 'recuerdo': return `<section class="recuerdo" id="${id}" data-recuerdo="${escapar(b.id)}"><p class="det-cab"><b>${T('Hoja en blanco')}</b></p>${todo(p.texto)}<div class="det-res" data-parte="compara">${todo(p.compara)}</div></section>`;
      case 'puente': return `<section class="puente" id="${id}"><p class="pu-cab"><b>${T('Puente a variedades')}</b>${b.titulo ? ` <span class="e-tit">${li(b.titulo)}</span>` : ''}${margen}</p>${todo(p.texto)}</section>`;
      case 'errata': return `<section class="errata" id="${id}"><p class="e-cab"><b>${T('Errata del libro')}</b>${margen}</p>${todo(p.texto)}</section>`;
      case 'guiado': return `<section class="guiado" id="${id}" data-guiado="${escapar(b.id)}"><p class="det-cab"><b>${T('Paso a paso')}</b>${b.titulo ? ` <span class="e-tit">${li(b.titulo)}</span>` : ''}</p>${todo(p.texto)}<ol class="g-pasos">${b.partes.filter(x => x.nombre === 'paso').map(x => { const B = x.pasos.flat(), d = datosDePaso(B, li); return `<li class="g-paso" data-paso="${escapar(JSON.stringify(d))}">${H(B.filter(z => z.t !== 'campo'))}</li>`; }).join('')}</ol></section>`;
      case 'practica': return `<section class="guiado practica" id="${id}" data-practica="${escapar(b.titulo.split(/\s+/)[0])}"><p class="det-cab"><b>${T('Practica')}</b></p>${todo(p.texto)}</section>`;
      case 'preciso': return ctx.precisos ? `<section class="preciso" id="${id}" data-preciso="${escapar(b.id)}" hidden><p class="pre-cab"><b>${T('Enunciado preciso')}</b>${b.titulo ? ` <span class="e-tit">${li(b.titulo)}</span>` : ''}${margen}</p>${todo(p.texto)}${p.porque ? `<div class="pre-por" data-parte="porque"><p class="demo-et">${T('Comprobación')}</p>${todo(p.porque)}</div>` : ''}</section>` : '';
      case 'nota': return `<section class="nota-al" id="${id}">${b.titulo ? `<p class="e-cab"><b>${li(b.titulo)}</b>${margen}</p>` : margen}${todo(p.texto)}</section>`;
    }
    throw new Error(`tipo de bloque desconocido «${b.tipo}» (línea ${b.linea})`);
  }).join('\n');
}

/** Campos de un paso de un ejercicio guiado, con los textos ya convertidos a HTML. */
export function datosDePaso(bloques, li) {
  const d = { pistas: [], errores: [], ops: [] };
  for (const { t, k, v } of bloques) { if (t !== 'campo') continue; const [a, b] = v.split(/\s=>\s/);
    if (k === 'pista') d.pistas.push(li(v)); else if (k === 'error') d.errores.push([a, li(b || '')]); else if (k === 'opcion') d.ops.push([a[0] === '+', li(a.slice(1).trim()), b ? li(b) : '']); else if (k === 'explica') d.explica = li(v); else if (k === 'etiqueta') d.et = v; else d[k] = v; }
  return d;
}

/** Texto plano aproximado de un documento (para enviarlo a Claude como contexto). Los enunciados precisos van aparte. */
export function aTexto(bloques) {
  return bloques.filter(b => b.tipo !== 'preciso' && (b.t !== 'campo' || b.k === 'respuesta')).map(b => b.t === 'campo' ? `${T('Respuesta')}: ${b.v}` : b.t === 'parrafo' ? b.texto : b.t === 'formula' ? `$$${b.tex}$$` : b.t === 'titulo' ? `\n## ${b.texto}` : b.t === 'lista' ? b.items.map(x => '- ' + x).join('\n') : b.t === 'tabla' ? b.filas.map(f => f.join(' | ')).join('\n') : `[${b.nombre || b.tipo}${b.num ? ' ' + b.num : ''}${b.titulo ? ': ' + b.titulo : ''}]\n` + b.partes.map(p => (p.nombre ? `(${p.nombre}) ` : '') + p.pasos.map(aTexto).join('\n')).join('\n')).join('\n\n');
}

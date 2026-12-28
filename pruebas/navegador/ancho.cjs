// Nada se sale a lo ancho: ni las páginas, ni los paneles, ni las fórmulas, ni nada de su columna en el modo libro. En los dos idiomas y con letra normal y grande.
// Uso: node pruebas/navegador/ancho.cjs [ruta,ruta…] [--anchos=360,390,834,1180] [--idiomas=es,en] [--letra=19,26] [--libro=1180x820,820x1180,390x844]
const { abrir, contar } = require('./comun.cjs'), path = require('node:path'), { pathToFileURL } = require('node:url');
const op = (n, d) => (process.argv.find(a => a.startsWith(`--${n}=`)) || `=${d}`).split('=')[1].split(','), pedidas = process.argv.slice(2).filter(a => !a.startsWith('--')).flatMap(a => a.split(','));

/** En la página: abre todo lo plegado y devuelve lo que sobresale. Lo que tiene su propia barra (tablas) no cuenta. */
function medir(sel) {
  const caja = sel ? document.querySelector(sel) : document.documentElement; if (!caja) return ['no aparece ' + sel];
  const sobra = caja.scrollWidth - caja.clientWidth, mal = [], borde = caja.getBoundingClientRect().left + caja.clientLeft + caja.clientWidth;
  if (sobra > 0) { const S = caja.scrollWidth, q = [...(sel ? caja : document.body).querySelectorAll('*')].filter(e => { const d = e.style.display; e.style.display = 'none'; const menos = caja.scrollWidth < S; e.style.display = d; return menos; }).pop(); mal.push(`sobran ${sobra} px${q ? ` por <${q.tagName.toLowerCase()} class="${q.className}"> «${q.textContent.trim().slice(0, 50)}»` : ''}`); }
  for (const f of caja.querySelectorAll('.katex-display')) {
    const k = f.querySelector('.katex-html'); if (!k || !f.clientWidth) continue; const R = document.createRange(); R.selectNodeContents(k); const w = R.getBoundingClientRect();
    if (w.width > f.clientWidth + 1 || w.right > borde + 1) mal.push(`fórmula ${Math.round(Math.max(w.width - f.clientWidth, w.right - borde))} px más ancha: ${(f.querySelector('annotation')?.textContent || '').slice(0, 60)}`);
  }
  return mal;
}
/** En el modo libro: ningún elemento es más ancho que la columna, y ninguna fórmula queda encajonada junto a otra cosa. */
function medirLibro() {
  const marco = document.querySelector('.marco.en-paginas'); if (!marco) return ['no está el modo libro']; const col = parseFloat(getComputedStyle(marco.querySelector('.seccion')).columnWidth), mal = [];
  for (const e of marco.querySelectorAll('.sec-cab,.sec-cab *,.texto *')) {
    if (e.closest('.katex-html,.katex-mathml,.fig-vistas,svg') || e.closest('table')?.parentElement.matches('.tabla')) continue; const w = Math.max(0, ...[...e.getClientRects()].map(r => r.width)); if (w > col + 1) mal.push(`<${e.tagName.toLowerCase()} class="${e.className}"> mide ${Math.round(w)} px en una columna de ${Math.round(col)}: «${e.textContent.trim().slice(0, 40)}»`);
    if (e.matches('.katex-display') && e.clientWidth) { const R = document.createRange(); R.selectNodeContents(e.querySelector('.katex-html')); const d = R.getBoundingClientRect().width - e.clientWidth; if (d > 1) mal.push(`fórmula ${Math.round(d)} px más ancha: ${(e.querySelector('annotation')?.textContent || '').slice(0, 60)}`); }
  }
  return mal;
}
const abrirTodo = () => { for (const d of document.querySelectorAll('details')) d.open = true; };

(async () => {
  const { SECCIONES } = await import(pathToFileURL(path.join(__dirname, '../../js/libro/indice.js')));
  const rutas = pedidas.length ? pedidas : ['portada', ...SECCIONES.map(s => 'dc-' + s.id), 'ej-1-5-7', 'dem-1-5-dem-plana', 'ej-3-3-5', 'taller', 'cuaderno', 'cuaderno-3-2', 'repaso', 'hilos', 'laboratorio', 'apendice'];
  const n = await abrir(), t = contar();
  await Promise.all(op('anchos', '360,390,834,1180').map(Number).map(async ancho => {
    for (const idioma of op('idiomas', 'es,en')) for (const tam of op('letra', '19,26').map(Number)) {
      const p = await n.pagina({ ancho, alto: 820, pref: { idioma, tam, estudio: 'corrida' }, nombre: `${ancho} ${idioma} ${tam}` }), di = (que, mal) => t.di(!mal.length, `${ancho} px, ${idioma}, letra ${tam}, ${que}: ${mal.slice(0, 3).join(' | ')}`);
      await p.goto(n.base); await p.waitForSelector('.toc'); await p.evaluate(() => document.fonts.ready);
      await p.click('#b-indice'); await p.waitForTimeout(500); di('panel del índice', await p.evaluate(medir, 'dialog[open]')); await p.keyboard.press('Escape'); await p.waitForTimeout(250);
      await p.click('#b-aa'); await p.waitForTimeout(400); di('panel de ajustes', await p.evaluate(medir, '#ajustes')); await p.keyboard.press('Escape');
      for (const r of rutas) { await p.evaluate(r => { location.hash = r; }, r); await p.waitForTimeout(1300); await p.evaluate(abrirTodo); await p.waitForTimeout(250); di(r, await p.evaluate(medir)); }
      await p.context().close();
    }
  }));
  // modo libro
  await Promise.all(op('libro', '1180x820,820x1180,390x844').filter(x => x.includes('x')).map(async v => {
    const [ancho, alto] = v.split('x').map(Number), idioma = op('idiomas', 'es,en')[0]; for (const tam of op('letra', '19,26').map(Number)) {
      const p = await n.pagina({ ancho, alto, pref: { idioma, tam, estudio: 'corrida', modo: 'paginas' }, nombre: `libro ${v} ${tam}` });
      for (const r of rutas.filter(r => r.startsWith('dc-'))) { await p.goto(`${n.base}#${r}`); await p.waitForTimeout(1500); const mal = await p.evaluate(medirLibro); t.di(!mal.length, `modo libro ${v}, letra ${tam}, ${r}: ${mal.slice(0, 3).join(' | ')}`); }
      await p.context().close();
    }
  }));
  await n.cerrar(); t.fin(n.errores);
})();

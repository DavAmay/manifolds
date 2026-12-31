// El modo libro no se salta nada ni deja renglones sueltos, y el lugar de lectura no se pierde: al pasar páginas, al girar el iPad, al cambiar la letra, al volver a una sección.
//   node pruebas/navegador/lectura.cjs [3-3 1-5 …] [--partes=1,4,6]
const { abrir, contar } = require('./comun.cjs');
const secs = process.argv.slice(2).filter(x => /^\d-\d$/.test(x)), SECS = secs.length ? secs : ['1-5', '2-3', '3-3', '3-5'], MEDIDAS = [[1180, 820], [820, 1180], [390, 844]], PARTES = process.argv.find(x => x.startsWith('--partes='))?.slice(9).split(',').map(Number), va = n => !PARTES || PARTES.includes(n);
(async () => {
  const w = await abrir(), { di, fin } = contar(); const nueva = (ancho, alto, pref, pos) => w.pagina({ ancho, alto, reducedMotion: 'no-preference', nombre: `${pref.modo} ${ancho}`, pref: { estudio: 'corrida', ...pref }, antes: pos && `for (const [k, v] of ${JSON.stringify(Object.entries(pos))}) localStorage.setItem(k, v)` });
  const lista = async (p, t = 1300) => { await p.waitForSelector('.sec-fin'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(t); }, TROZO = '.texto :is(p,li,h2,h3,tr,figcaption,.fig,.lamina-hueco,x-tex.katex-display)';
  // lo que hay arriba del todo, con su número de orden, y dónde está
  const arriba = p => p.evaluate(q => { const libro = document.querySelector('.en-paginas'), m = libro?.getBoundingClientRect(), L = [...document.querySelectorAll(q)]; const i = L.findIndex(e => [...e.getClientRects()].some(r => r.height > 0 && (libro ? r.right > m.left + 4 && r.left < m.right - 4 : r.bottom > 66))); const r = L[i] && [...L[i].getClientRects()].find(r => libro ? r.right > m.left + 4 && r.left < m.right - 4 : r.bottom > 66); return { i, y: r && Math.round(r.top), t: L[i]?.textContent.trim().slice(0, 50), pag: libro && +/\d+/.exec(document.querySelector('.pag-pie [role=status]').textContent)[0] }; }, TROZO);
  const aLaVista = (p, i) => p.evaluate(([q, i]) => { const libro = document.querySelector('.en-paginas'), m = libro?.getBoundingClientRect(), e = document.querySelectorAll(q)[i]; return [...e.getClientRects()].some(r => libro ? r.right > m.left + 4 && r.left < m.right - 4 : r.bottom > 60 && r.top < innerHeight); }, [TROZO, i]);

  // 1. al pasar las páginas de una en una se ve todo, y ninguna se salta aunque las figuras se monten por el camino
  if (va(1)) for (const [a, b] of MEDIDAS) for (const sec of SECS) {
    const p = await nueva(a, b, { modo: 'paginas' }); await p.goto(`${w.base}#dc-${sec}`); await lista(p); const vistos = new Set(); let antes = 0, saltos = [];
    for (let k = 0; k < 90; k++) {
      const e = await p.evaluate(q => { const m = document.querySelector('.en-paginas').getBoundingClientRect(), L = [...document.querySelectorAll(q)], n = document.querySelector('.pag-pie [role=status]').textContent.match(/\d+/g).map(Number); return { n, v: L.flatMap((e, i) => { const R = [...e.getClientRects()]; if (!R.length) return [i + ':*']; return R.flatMap((r, j) => r.right > m.left + 4 && r.left < m.right - 4 ? [`${i}:${j}`, ...(j === R.length - 1 ? [i + ':fin'] : [])] : []); }), total: L.length }; }, TROZO);
      e.v.forEach(x => vistos.add(x)); if (k && e.n[0] !== antes + 1) saltos.push(`${antes}->${e.n[0]}`); antes = e.n[0]; if (e.n[0] >= e.n[1]) { const falta = []; for (let i = 0; i < e.total; i++) if (![i + ':*', i + ':0'].some(x => vistos.has(x)) && !vistos.has(i + ':fin')) falta.push(i); di(!saltos.length && !falta.length, `${sec} a ${a}×${b}: ${e.n[1]} páginas; saltos ${saltos.join(' ') || 'ninguno'}; sin ver ${falta.slice(0, 8).join(' ') || 'nada'}`); break; }
      await p.getByRole('button', { name: 'Página siguiente' }).click(); await p.waitForTimeout(620);
    }
    // ningún párrafo deja un solo renglón al pie de una página ni al principio de la siguiente
    const sueltos = await p.evaluate(() => [...document.querySelectorAll('.texto :is(p,li,figcaption)')].filter(e => !e.closest('.fig') && e.getClientRects().length > 1).map(e => {
      const R = document.createRange(); R.selectNodeContents(e); const q = [...R.getClientRects()].filter(r => r.width > .5);
      return [[...e.getClientRects()].map(c => { const s = []; for (const r of q) if (r.left >= c.left - 2 && r.right <= c.right + 60 && r.top >= c.top - 14 && r.bottom <= c.bottom + 14) { const m = (r.top + r.bottom) / 2; if (!s.some(x => Math.abs(x - m) < 13)) s.push(m); } return s.length; }), e.textContent.trim().slice(0, 40)];
    }).filter(([L]) => L[0] < 2 || L.at(-1) < 2).map(([L, t]) => `${L.join('+')} «${t}»`));
    di(!sueltos.length, `${sec} a ${a}×${b}: ${sueltos.slice(0, 4).join(' | ') || 'ningún renglón suelto'}`); await p.context().close();
  }
  // cada página se reconoce por lo primero que hay en ella
  if (va(1)) for (const [a, b] of MEDIDAS) for (const sec of SECS) {
    const p = await nueva(a, b, { modo: 'paginas' }); await p.goto(`${w.base}#dc-${sec}`); await lista(p); const mal = await p.evaluate(async () => { const { Paginas } = await import('/js/libro/lugar.js'), f = Paginas.prototype.saltar; let yo; Paginas.prototype.saltar = function (...a) { yo = this; return f.apply(this, a); }; document.querySelector('.pag-pie button:last-child').click(); Paginas.prototype.saltar = f; await new Promise(r => setTimeout(r, 900)); const L = []; for (let p = 0; p < yo.total; p++) { yo.ir(p); const e = yo.lugar; yo.volver(); if (yo.actual !== p) L.push(`${p}->${yo.actual} ${e?.e?.tagName} ${e?.r?.startContainer.textContent.slice(0, 20)}`); } return L; });
    di(!mal.length, `${sec} a ${a}×${b}: ${mal.slice(0, 5).join(' | ') || 'cada página se reconoce'}`); await p.context().close();
  }
  // 2. dos toques seguidos avanzan dos páginas
  if (va(2)) { const p = await nueva(1180, 820, { modo: 'paginas' }); await p.goto(`${w.base}#dc-3-3`); await lista(p); const b = p.getByRole('button', { name: 'Página siguiente' }); await b.click(); await b.click(); await p.waitForTimeout(1300); const e = await arriba(p); di(e.pag === 3, `dos toques seguidos llevan a la página 3 (${e.pag})`); await p.context().close(); }
  if (va(3)) for (const modo of ['paginas', 'corrido']) {
    // 3. volver a la sección, seguir un enlace, girar, cambiar la letra y cambiar de modo
    for (const [a, b] of MEDIDAS.slice(0, 2)) {
      let p = await nueva(a, b, { modo }, { 'v-pos-3-3': 40 }); await p.goto(`${w.base}#dc-3-3`); await lista(p, 2500);
      let e = await p.evaluate(() => { const L = [...document.querySelector('.seccion>.texto').children].filter(e => !e.matches('[data-preciso]')), r = L[40].getClientRects()[0], m = document.querySelector('.en-paginas')?.getBoundingClientRect(); return m ? r.left >= m.left && r.left < m.right : Math.abs(r.top - 64) < 4; }); di(e, `${modo} ${a}: al volver a la sección se ve el bloque guardado`);
      await p.goto(`${w.base}#dc-3-3-dupin`); await p.waitForTimeout(2200); const enSitio = () => p.evaluate(() => { const r = document.getElementById('dc-3-3-dupin').getClientRects()[0], m = document.querySelector('.en-paginas')?.getBoundingClientRect(); return m ? [r.left >= m.left && r.left < m.right, Math.round(r.left)] : [Math.abs(r.top - 64) < 4, Math.round(r.top)]; }); e = await enSitio(); di(e[0], `${modo} ${a}: el enlace lleva a su sitio (${e[1]})`);
      if (modo === 'corrido') { await p.mouse.move(a / 2, b / 2); await p.mouse.wheel(0, 700); await p.waitForTimeout(900); } else { await p.getByRole('button', { name: 'Página siguiente' }).click(); await p.waitForTimeout(900); }
      let x = await arriba(p); await p.setViewportSize({ width: b, height: a }); await p.waitForTimeout(1200); di(await aLaVista(p, x.i), `${modo} ${a}: al girar sigue a la vista «${x.t}»`);
      await p.setViewportSize({ width: a, height: b }); await p.waitForTimeout(1200); di(await aLaVista(p, x.i), `${modo} ${a}: al volver a girar, también`);
      x = await arriba(p); await p.evaluate(async () => { const { ajustar } = await import('/js/libro/plataforma.js'); ajustar({ tam: 23 }); }); await p.waitForTimeout(1300); di(await aLaVista(p, x.i), `${modo} ${a}: con la letra más grande sigue «${x.t}»`);
      await p.evaluate(async m => { const { ajustar } = await import('/js/libro/plataforma.js'); ajustar({ modo: m }); }, modo === 'paginas' ? 'corrido' : 'paginas'); await p.waitForTimeout(1500); di(await aLaVista(p, x.i), `${modo} ${a}: al cambiar de modo sigue «${x.t}»`); await p.context().close();
    }
  }
  // 4. en el texto corrido, montar figuras por encima no mueve lo que se lee
  if (va(4)) { const p = await nueva(820, 1180, { modo: 'corrido' }, { 'v-pos-3-5': 70 }); await p.goto(`${w.base}#dc-3-5`); await lista(p, 2500); let peor = 0, vistos = 0; for (let k = 0; k < 14; k++) { const x = await arriba(p); await p.evaluate(([q, i]) => { window.guia = document.querySelectorAll(q)[i]; }, [TROZO, x.i]); await p.mouse.move(400, 600); await p.mouse.wheel(0, -500); await p.waitForTimeout(500); const [y, s] = await p.evaluate(() => [window.guia.getClientRects()[0]?.top, scrollY]); if (s > 0 && y != null) { vistos++; peor = Math.max(peor, y - x.y - 500, x.y - y); } } di(peor < 4 && vistos > 8, `al subir por el texto, las figuras que se montan no lo mueven (${peor.toFixed(1)} px, ${vistos} pasos)`); await p.context().close(); }
  // 5. al abrir una respuesta en el modo libro, la pregunta se queda donde estaba
  if (va(5)) for (const [a, b] of MEDIDAS.slice(0, 2)) {
    const p = await nueva(a, b, { modo: 'paginas' }); await p.goto(`${w.base}#dc-3-4`); await lista(p); const n = await p.locator('.detente').count(); let mal = [];
    for (let i = 0; i < n; i++) {
      const d = p.locator('.detente').nth(i), id = await d.getAttribute('id'); if (!id || !await d.locator('.b').first().isVisible().catch(() => false)) continue; await p.evaluate(x => { location.hash = x; }, id); await p.waitForTimeout(1500);
      const sitio = () => d.evaluate(e => { const r = e.getClientRects(), m = document.querySelector('.en-paginas').getBoundingClientRect(); return [Math.round(r[0].left), Math.round(r[0].top), r[0].left >= m.left && r[0].left < m.right, r.length]; }), x = await sitio(); if (!x[2] || x[3] > 1) mal.push(`${id} cerrada ${x}`); await d.locator('.b').last().click(); await p.waitForTimeout(700); const y = await sitio(); if (Math.abs(x[0] - y[0]) > 2 || Math.abs(x[1] - y[1]) > 2) mal.push(`${id} ${x} -> ${y}`);
    } di(!mal.length, `${a}×${b}: las preguntas de la §3-4 no se parten cerradas ni se mueven al abrirse; ${mal.slice(0, 4).join(' | ')}`); await p.context().close();
  }
  // 6. cada hilo lleva de una pregunta a la siguiente
  if (va(6)) { const p = await nueva(820, 1180, { modo: 'corrido' }); await p.goto(`${w.base}#hilos`); await p.waitForSelector('.hilo'); const H = await p.evaluate(() => [...document.querySelectorAll('.hilo')].map(o => [...o.querySelectorAll('.hilo-ir')].map(a => a.hash))), mal = [], todas = new Set(H.flat()); const fs = require('fs'), cont = require('path').join(__dirname, '../../contenido'), nQ = fs.readdirSync(cont).filter(f => /^\d-\d\.md$/.test(f)).reduce((n, f) => n + (fs.readFileSync(`${cont}/${f}`, 'utf8').match(/^:::fondo /gm) || []).length, 0); di(H.length === 7 && todas.size === nQ, `los hilos son ${H.length} y pasan por ${todas.size} de las ${nQ} preguntas`);
    for (const r of todas) { const quiere = H.flatMap((L, i) => L.includes(r) ? [L[L.indexOf(r) + 1] || 'fin'] : []); await p.evaluate(x => { location.hash = x; }, r); const d = p.locator(r); await d.waitFor({ timeout: 9000 }).catch(() => mal.push(`${r}: no aparece`)); if (!await d.count()) continue; await d.locator('.b').last().click(); const da = await d.locator('.hilo-sig').evaluateAll(L => L.filter(a => a.offsetHeight > 43).map(a => a.hash)); if (da.map(x => x.startsWith('#hilos-') ? 'fin' : x).join() !== quiere.join()) mal.push(`${r}: ${da} en lugar de ${quiere}`); }
    di(!mal.length, `al abrir cada respuesta se ofrece la pregunta siguiente de sus hilos; ${mal.slice(0, 4).join(' | ')}`);
    await p.evaluate(x => { location.hash = x; }, H[0][0]); await p.waitForTimeout(1200); await p.locator(H[0][0]).locator('.b').last().click(); await p.locator(H[0][0]).locator('.hilo-sig').first().click(); await p.waitForTimeout(2000); const y = await p.evaluate(x => document.querySelector(x)?.getBoundingClientRect().top, H[0][1]); di(y > 0 && y < 400, `el enlace del hilo abre la pregunta siguiente (a ${Math.round(y)} px)`); await p.context().close(); }
  await w.cerrar(); fin(w.errores);
})().catch(e => { console.error(e); process.exit(1); });

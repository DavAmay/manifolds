// Enunciados precisos: cada enlace abre debajo su recuadro y deja a la vista dónde empieza, la comprobación aparece al pedirla,
// al cerrarlo se vuelve a la frase, y nada de esto mueve el lugar de lectura guardado.
//   node pruebas/navegador/precisos.cjs [2-6 1-5 … | apendice] [--idiomas=es,en] [--rapido]
const { abrir, contar } = require('./comun.cjs');
const { readFileSync, readdirSync } = require('node:fs'), { join } = require('node:path'), dir = join(__dirname, '../../contenido');
const pide = process.argv.slice(2).filter(x => !x.startsWith('--')), op = n => process.argv.find(x => x.startsWith(`--${n}=`))?.split('=')[1], con = readdirSync(dir).filter(f => /^(\d-\d|apendice)\.md$/.test(f) && readFileSync(join(dir, f), 'utf8').includes('[[+')).map(f => f.slice(0, -3));
const SECS = pide.length ? pide : con, IDIOMAS = (op('idiomas') || 'es').split(','), MEDIDAS = [['corrido', 820, 1180], ['paginas', 1180, 820], ['corrido', 390, 844], ['paginas', 820, 1180]].slice(0, process.argv.includes('--rapido') ? 2 : 4);
(async () => {
  const w = await abrir(), { di, fin } = contar();
  for (const idioma of IDIOMAS) for (const [modo, ancho, alto] of MEDIDAS) for (const sec of SECS) {
    const ap = sec === 'apendice'; if (ap && modo === 'paginas') continue; const base = ap ? 'apendice-' : `dc-${sec}-`, p = await w.pagina({ ancho, alto, nombre: `${sec} ${modo} ${ancho}`, pref: { idioma, modo, estudio: 'activo' } }); await p.goto(`${w.base}#${ap ? 'apendice' : 'dc-' + sec}`); await p.waitForSelector('.preciso', { state: 'attached' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(900);
    const ids = await p.evaluate(() => [...document.querySelectorAll('.preciso')].map(e => e.dataset.preciso)), mal = [];
    // ¿se ve el principio de «q»?
    const ve = q => p.evaluate(q => { const e = document.querySelector(q), m = document.querySelector('.en-paginas')?.getBoundingClientRect(), r = e?.getClientRects()[0]; return !!r && r.height > 0 && (m ? r.left >= m.left - 2 && r.right <= m.right + 2 : r.top > 40 && r.top < innerHeight - 20); }, q);
    for (const id of ids) {
      const n = `[data-preciso="${id}"]`, a = `a.pre[aria-controls$="${id}"]`, dice = async (ok, m) => { if (await ok()) return; await p.waitForTimeout(800); if (!await ok()) mal.push(`${id}: ${m}`); }; // una figura que se monta en ese momento puede mover la página: se mira otra vez
      await p.evaluate(h => { location.hash = h; }, base + id); await p.waitForTimeout(modo === 'paginas' ? 420 : 260);
      await dice(() => ve(n), 'el enlace directo no lo deja a la vista'); await dice(() => p.locator(a).getAttribute('aria-expanded').then(v => v === 'true'), 'está abierto y el enlace no lo dice');
      await dice(() => p.evaluate(q => { const e = document.querySelector(q), W = document.documentElement; return e.scrollWidth <= e.clientWidth + 1 && W.scrollWidth <= W.clientWidth; }, n), 'se sale por un lado');
      await p.locator(n).getByRole('button').last().click(); await p.waitForTimeout(modo === 'paginas' ? 420 : 120);
      await dice(() => p.locator(n).isHidden(), 'no se cierra'); await dice(() => ve(a), 'al cerrarlo no se ve la frase'); await dice(() => p.evaluate(q => document.activeElement === document.querySelector(q), a), 'al cerrarlo el foco no vuelve a la frase');
      await p.locator(a).click(); await p.waitForTimeout(modo === 'paginas' ? 620 : 480); await dice(() => ve(n), 'al tocar la frase no se ve el recuadro');
      await dice(() => p.locator(`${n} .pre-por`).isHidden(), 'la comprobación se ve antes de pedirla'); await p.locator(n).getByRole('button').first().click(); await dice(() => p.locator(`${n} .pre-por`).isVisible(), 'la comprobación no aparece');
      await dice(() => p.evaluate(q => { const e = document.querySelector(q), W = document.documentElement; return e.scrollWidth <= e.clientWidth + 1 && W.scrollWidth <= W.clientWidth; }, n), 'la comprobación se sale por un lado');
      await p.locator(n).evaluate(e => e.querySelector('.det-pie button:last-child').click()); await p.waitForTimeout(modo === 'paginas' ? 300 : 60);
    }
    di(!mal.length, `${idioma} ${sec} ${modo} ${ancho}: ${ids.length} enunciados; ${mal.slice(0, 6).join(' | ') || 'todos se abren, se comprueban y se cierran'}`); await p.context().close();
  }
  { const p = await w.pagina({ ancho: 820, alto: 1180, nombre: 'teclado', pref: { modo: 'corrido', estudio: 'activo' } }); await p.goto(`${w.base}#dc-2-6`); await p.waitForSelector('a.pre'); await p.waitForTimeout(900); const a = p.locator('a.pre[aria-controls$="p-orientacion"]'), n = p.locator('[data-preciso="p-orientacion"]');
    await a.focus(); await p.keyboard.press('Enter'); const x = await n.isVisible(); await p.keyboard.press(' '); const y = await n.isHidden(); di(x && y, 'con el teclado, Intro lo abre y la barra espaciadora lo cierra');
    await a.click(); await n.getByRole('link').last().click(); await p.waitForSelector('.taller'); const t = await p.locator('.taller').innerText(); di(/Las dos orientaciones de un plano/.test(t) && p.url().endsWith('#pre-2-6-p-orientacion'), 'el taller se abre con el enunciado'); await p.goBack(); await p.waitForSelector('a.pre'); await p.waitForTimeout(900);
    const { ok, i } = await p.evaluate(async () => { const { ajustar } = await import('/js/libro/plataforma.js'); ajustar({ precisos: 'abiertos' }); const N = [...document.querySelectorAll('.preciso')], ok = N.every(e => !e.hidden); ajustar({ precisos: 'tocar' }); return { ok, i: N.filter(e => !e.hidden).length }; }); di(ok && !i, 'el ajuste los abre todos, y al quitarlo se cierran'); await p.context().close(); }
  for (const modo of ['corrido', 'paginas']) { const p = await w.pagina({ ancho: 1180, alto: 820, nombre: 'lugar ' + modo, pref: { modo, precisos: 'abiertos' }, antes: "localStorage.getItem('v-pos-2-6') || localStorage.setItem('v-pos-2-6', 12)" }); await p.goto(`${w.base}#dc-2-6`); await p.waitForSelector('.preciso'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1800);
    const e = await p.evaluate(() => { const b = [...document.querySelector('.seccion>.texto').children].filter(e => !e.classList.contains('preciso'))[12], r = b.getClientRects()[0], m = document.querySelector('.en-paginas')?.getBoundingClientRect(); return m ? r.left >= m.left && r.left < m.right : Math.abs(r.top - 64) < 4; }); di(e, `${modo}: con todos abiertos se vuelve al bloque guardado`); await p.context().close(); }
  await w.cerrar(); fin(w.errores);
})().catch(e => { console.error(e); process.exit(1); });

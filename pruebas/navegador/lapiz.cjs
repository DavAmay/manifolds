// El taller con lápiz, palma y dedos, como en un iPad con Apple Pencil.
//   node pruebas/navegador/lapiz.cjs
// Una parte usa eventos reales de Chromium (lápiz con presión y toques); otra reproduce el orden en que Safari los entrega
// (pointerdown y después touchstart, con touchType). No sustituye a probarlo en un iPad.
const { abrir, contar } = require('./comun.cjs');
(async () => {
  const w = await abrir(), { di, fin } = contar();
  for (const [ancho, alto] of [[1180, 820], [820, 1180]]) {
    const p = await w.pagina({ ancho, alto, hasTouch: true, isMobile: false, nombre: `${ancho}`, antes: () => { Object.defineProperty(Touch.prototype, 'touchType', { configurable: true, get() { return this.__t || 'direct'; } }); } });
    await p.goto(`${w.base}#ej-1-5-7`); await p.waitForSelector('.hoja-tinta'); await p.waitForTimeout(900);
    const cdp = await p.context().newCDPSession(p), espera = t => p.waitForTimeout(t);
    const arriba = () => p.evaluate(() => { document.querySelector('.taller-obra').scrollTop = 0; const n = document.querySelector('.hoja'), b = document.querySelector('.hojas-barra').getBoundingClientRect(); document.scrollingElement.scrollTop += n.getBoundingClientRect().top - b.height - 110; }), caja = async () => { await arriba(); await espera(250); return p.locator('.hoja-tinta').first().boundingBox(); }; let c = await caja();
    const pluma = (type, x, y, force = .3) => cdp.send('Input.dispatchMouseEvent', { type, x: c.x + x, y: c.y + y, button: type === 'mouseMoved' && !force ? 'none' : 'left', buttons: force ? 1 : 0, force, pointerType: 'pen', clickCount: 1 });
    const trazo = async (L, f = .3) => { await pluma('mousePressed', ...L[0], f); for (const q of L.slice(1)) await pluma('mouseMoved', ...q, f + .2 * Math.sin(q[0] / 20)); await pluma('mouseReleased', ...L.at(-1), 0); };
    const dedos = (type, ...P) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: P.map(([id, x, y]) => ({ id, x: c.x + x, y: c.y + y, radiusX: 12, radiusY: 12, force: .5 })) });
    const onda = (x0, y0, n = 30) => Array.from({ length: n }, (_, i) => [x0 + 6 * i, y0 + 10 * Math.sin(i / 2)]);
    const hoja = () => p.evaluate(async () => { const { almacen, ajustes } = await import('/js/libro/plataforma.js'), { descodificar } = await import('/js/libro/tinta.js'); await new Promise(r => setTimeout(r, 850)); const id = document.querySelector('.hoja').dataset.id, d = almacen.leer('tinta', id), T = descodificar(d?.t); return { n: T.length, puntos: T.map(t => t.p.length / 3), z: T.map(t => { const z = t.p.filter((_, i) => i % 3 === 2); return [Math.min(...z), Math.max(...z)]; }), x0: T.map(t => [t.p[0], t.p[1]]), dedo: ajustes.dedo }; });

    // 1. la palma se apoya antes que el lápiz, la primera vez
    await dedos('touchStart', [1, 300, 420]); await dedos('touchMove', [1, 303, 424]); await trazo(onda(60, 80)); await dedos('touchEnd'); let h = await hoja();
    di(h.n === 1, `con la palma apoyada queda solo el trazo del lápiz (hay ${h.n})`); di(!h.dedo, 'al usar el lápiz, el dedo deja de escribir'); di(h.puntos[0] > 20, `el trazo está completo: ${h.puntos[0]} puntos`); di(Math.abs(h.x0[0][0] - 60 / c.width * 1000) < 2, 'el trazo empieza donde tocó el lápiz'); di(h.z[0][1] - h.z[0][0] > .1, `la presión cambia a lo largo del trazo: ${h.z[0]}`);
    // 2. mientras se escribe y justo después, la palma ni escribe ni desplaza
    const alto0 = await p.evaluate(() => [document.scrollingElement.scrollTop, document.querySelector('.taller-obra').scrollTop]);
    await pluma('mousePressed', 60, 140, .3); await dedos('touchStart', [2, 320, 500]); for (let i = 1; i < 20; i++) { await pluma('mouseMoved', 60 + 6 * i, 140, .3); await dedos('touchMove', [2, 320, 500 - 6 * i]); } await pluma('mouseReleased', 180, 140, 0); await dedos('touchEnd'); h = await hoja();
    di(h.n === 2 && h.puntos[1] >= 19, `la palma no corta el trazo ni dibuja: ${h.n} trazos, ${h.puntos[1]} puntos`); const alto1 = await p.evaluate(() => [document.scrollingElement.scrollTop, document.querySelector('.taller-obra').scrollTop]); di(String(alto0) === String(alto1), `la hoja no se mueve con la palma: ${alto0} -> ${alto1}`);
    const accion = () => p.evaluate(() => document.querySelector('.hoja').style.touchAction); await trazo(onda(60, 200, 8)); di(await accion() === 'none', 'justo después de escribir, la hoja no responde a los dedos'); await espera(1000); di(/pan-y/.test(await accion()), `al rato el dedo vuelve a desplazar: ${await accion()}`);
    // 3. el dedo desplaza y no escribe
    await dedos('touchStart', [3, 250, 480]); for (let i = 1; i < 16; i++) { await dedos('touchMove', [3, 250, 480 - 14 * i]); await espera(12); } await dedos('touchEnd'); await espera(500); const alto2 = await p.evaluate(() => [document.scrollingElement.scrollTop, document.querySelector('.taller-obra').scrollTop]); h = await hoja();
    di(h.n === 3, `el dedo no escribe con el lápiz en uso (${h.n} trazos)`); di(alto2[0] + alto2[1] > alto1[0] + alto1[1] + 60, `el dedo desplaza la hoja: ${alto1} -> ${alto2}`); c = await caja();
    // 4. puntos, borrador, deshacer con botón y con teclado
    await trazo([[400, 60]], .4); await trazo([[410, 60]], .4); h = await hoja(); di(h.n === 5 && h.puntos[3] === 1, `un toque corto deja un punto (${h.n} trazos)`);
    const boton = t => p.getByRole('button', { name: t, exact: true }); await boton('Borrador de trazos').click(); di(await boton('Borrador de trazos').getAttribute('aria-pressed') === 'true', 'el borrador se activa'); await trazo([[120, 100], [120, 130], [120, 160]]); h = await hoja(); di(h.n === 4, `el borrador quita el trazo que cruza (${h.n})`); await boton('Borrador de trazos').click(); di(await boton('Borrador de trazos').getAttribute('aria-pressed') === 'false', 'otro toque en el borrador vuelve al lápiz');
    await p.keyboard.press('Control+z'); h = await hoja(); di(h.n === 5, `Ctrl+Z devuelve el trazo (${h.n})`); await p.keyboard.press('Control+Shift+z'); h = await hoja(); di(h.n === 4, `Ctrl+Mayús+Z lo quita otra vez (${h.n})`); await boton('Deshacer').click(); h = await hoja(); di(h.n === 5, `el botón Deshacer hace lo mismo (${h.n})`);
    // 5. orden de Safari: el toque del lápiz se anula; el del dedo, no
    const safari = await p.evaluate(async () => {
      const { almacen } = await import('/js/libro/plataforma.js'), n = document.querySelector('.hoja'), r = n.getBoundingClientRect(), o = {}; const toque = (tipo, id, x, y, t) => { const T = new Touch({ identifier: id, target: n, clientX: x, clientY: y }); T.__t = t; const e = new TouchEvent(tipo, { bubbles: true, cancelable: true, touches: tipo === 'touchend' ? [] : [T], targetTouches: [T], changedTouches: [T] }); n.dispatchEvent(e); return e.defaultPrevented; };
      const punt = (tipo, id, x, y, tp, extra = {}) => { const e = new PointerEvent(tipo, { bubbles: true, cancelable: true, pointerId: id, pointerType: tp, clientX: x, clientY: y, pressure: .3, buttons: 1, isPrimary: true, ...extra }); n.dispatchEvent(e); return e; };
      await new Promise(f => setTimeout(f, 900)); o.dedoLibre = !toque('touchstart', 9, r.left + 200, r.top + 300, 'direct') && !toque('touchmove', 9, r.left + 200, r.top + 260, 'direct'); toque('touchend', 9, r.left + 200, r.top + 260, 'direct');
      punt('pointerdown', 21, r.left + 80, r.top + 260, 'pen'); o.lapizAnulado = toque('touchstart', 21, r.left + 80, r.top + 260, 'stylus'); let k = 0; for (let i = 1; i < 25; i++) { punt('pointermove', 21, r.left + 80 + 5 * i, r.top + 260, 'pen'); if (toque('touchmove', 21, r.left + 80 + 5 * i, r.top + 260, 'stylus')) k++; } o.movAnulados = k;
      // una lista de puntos intermedios que no acaba donde el evento se descarta
      punt('pointermove', 21, r.left + 210, r.top + 262, 'pen', { coalescedEvents: [new PointerEvent('pointermove', { clientX: 0, clientY: 0, pointerType: 'pen', pressure: .3 })] }); punt('pointerup', 21, r.left + 210, r.top + 262, 'pen'); toque('touchend', 21, r.left + 210, r.top + 262, 'stylus'); await new Promise(f => setTimeout(f, 850));
      const { descodificar } = await import('/js/libro/tinta.js'), T = descodificar(almacen.leer('tinta', n.dataset.id).t).at(-1); o.minX = Math.min(...T.p.filter((_, i) => i % 3 === 0)); o.n = T.p.length / 3; o.esperado = 80 / r.width * 1000;
      // el sistema cancela un trazo largo: se conserva
      punt('pointerdown', 22, r.left + 80, r.top + 300, 'pen'); for (let i = 1; i < 25; i++) punt('pointermove', 22, r.left + 80 + 5 * i, r.top + 300, 'pen'); punt('pointercancel', 22, r.left + 200, r.top + 300, 'pen'); await new Promise(f => setTimeout(f, 850)); o.trasCancelar = descodificar(almacen.leer('tinta', n.dataset.id).t).length; return o;
    });
    di(safari.dedoLibre, 'Safari: el toque del dedo no se anula cuando el lápiz no está cerca'); di(safari.lapizAnulado && safari.movAnulados === 24, `Safari: los toques del lápiz se anulan (${safari.movAnulados} de 24)`); di(safari.minX > safari.esperado - 3, `Safari: una lista de puntos rota no estropea el trazo (${safari.minX.toFixed(1)})`); di(safari.trasCancelar === 7, `Safari: un trazo largo cancelado por el sistema se conserva (${safari.trasCancelar})`);
    // 6. recargar: el trabajo sigue ahí
    const antes = await hoja(); await p.reload(); await p.waitForSelector('.hoja-tinta'); await espera(900); const luego = await hoja(); di(JSON.stringify(antes.puntos) === JSON.stringify(luego.puntos), `al recargar están los mismos trazos (${antes.n} y ${luego.n})`);
    // 7. escribir con el dedo: uno dibuja, dos desplazan
    await p.getByRole('button', { name: 'Escribir también con el dedo' }).click(); await espera(200); c = await caja(); await dedos('touchStart', [5, 100, 330]); for (let i = 1; i < 12; i++) await dedos('touchMove', [5, 100 + 8 * i, 330]); await dedos('touchEnd'); h = await hoja(); di(h.n === luego.n + 1, `con el botón del dedo, el dedo escribe (${h.n})`);
    const s0 = await p.evaluate(() => document.scrollingElement.scrollTop + document.querySelector('.taller-obra').scrollTop); await dedos('touchStart', [6, 200, 480]); await dedos('touchStart', [6, 200, 480], [7, 260, 480]); for (let i = 1; i < 16; i++) await dedos('touchMove', [6, 200, 480 - 12 * i], [7, 260, 480 - 12 * i]); await dedos('touchEnd'); const s1 = await p.evaluate(() => document.scrollingElement.scrollTop + document.querySelector('.taller-obra').scrollTop), h2 = await hoja(); di(h2.n === h.n, `dos dedos no dejan marcas (${h2.n})`); di(s1 - s0 > 100, `dos dedos desplazan la hoja (${s0} -> ${s1})`);
    // 8. rapidez: 600 puntos seguidos
    const ms = await p.evaluate(() => { const n = document.querySelector('.hoja'), r = n.getBoundingClientRect(), t = performance.now(), ev = (tipo, x, y) => n.dispatchEvent(new PointerEvent(tipo, { bubbles: true, cancelable: true, pointerId: 31, pointerType: 'pen', clientX: x, clientY: y, pressure: .3, buttons: 1 })); ev('pointerdown', r.left + 50, r.top + 50); for (let i = 1; i <= 600; i++) ev('pointermove', r.left + 50 + (i % 300), r.top + 50 + i / 4); ev('pointerup', r.left + 50, r.top + 200); return (performance.now() - t) / 600; }); di(ms < 1.5, `cada punto tarda ${ms.toFixed(2)} ms`); console.log(`${ancho}×${alto}: ${ms.toFixed(2)} ms por punto`);
    await p.context().close();
  }
  fin(w.errores); await w.cerrar();
})();

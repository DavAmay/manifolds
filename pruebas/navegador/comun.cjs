// Servidor local y navegador para las pruebas que abren la página. Necesitan Playwright con Chromium.
const { chromium } = require('playwright'), http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const raiz = process.env.RAIZ || path.join(__dirname, '../..'), TIPO = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.md': 'text/markdown; charset=utf-8', '.woff2': 'font/woff2' };
/** Devuelve { base, pagina({ancho, alto, pref, …}), errores, cerrar }. Los errores de la página se juntan en `errores`. */
exports.abrir = async (op = {}) => {
  const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(raiz, u === '/' ? 'index.html' : u); if (!f.startsWith(path.resolve(raiz))) { r.writeHead(403); r.end(); return; } fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TIPO[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
  await new Promise(r => s.once('listening', r)); const base = `http://localhost:${s.address().port}/`, errores = [];
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', ...(op.args || [])] });
  return {
    b, base, errores, cerrar: async () => { await b.close(); s.close(); },
    async pagina({ ancho = 1180, alto = 820, pref, antes, nombre = '', ...resto } = {}) {
      const c = await b.newContext({ viewport: { width: ancho, height: alto }, ...resto }), p = await c.newPage(); if (pref) await p.addInitScript(x => { try { if (!localStorage.getItem('v-pref')) localStorage.setItem('v-pref', x); } catch { /* sin almacenamiento */ } }, JSON.stringify(pref)); if (antes) await p.addInitScript(antes);
      p.on('pageerror', e => errores.push(`${nombre} ${(e.stack || String(e)).slice(0, 400)}`)); p.on('console', m => { if (m.type() === 'error') errores.push(`${nombre} consola: ${m.text().slice(0, 300)}`); }); return p;
    }
  };
};
/** Cuenta aciertos y fallos: di(condición, texto). */
exports.contar = () => { let bien = 0; const mal = []; return { di(c, t) { if (c) bien++; else { mal.push(t); console.log('MAL ', t); } }, fin(e = []) { e.forEach(x => console.log('ERROR', x)); console.log(`${bien} comprobaciones correctas, ${mal.length} fallidas${e.length ? `, ${e.length} errores en la página` : ''}`); process.exitCode = mal.length || e.length ? 1 : 0; } }; };

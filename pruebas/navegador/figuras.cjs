// Mueve los controles y los puntos de cada figura al azar y comprueba, en cada estado, lo que la figura dice que cumple
// (las llamadas a fig.propiedad en js/figuras). También avisa si una figura falla, si aparece un NaN o si una fórmula no se lee.
//   node pruebas/navegador/figuras.cjs                 todas
//   node pruebas/navegador/figuras.cjs cap3            un módulo
//   node pruebas/navegador/figuras.cjs gauss,campo     algunas figuras
//   --estados=40 (por figura), --semilla=7, --ancho=390, --lista (muestra el error mayor de cada propiedad)
const fs = require('node:fs'), path = require('node:path'), { abrir, contar } = require('./comun.cjs');
const op = Object.fromEntries(process.argv.slice(2).filter(x => x.startsWith('--')).map(x => { const [k, v = true] = x.slice(2).split('='); return [k, v]; })), que = process.argv.slice(2).filter(x => !x.startsWith('--')).join(',').split(',').filter(Boolean);
const dir = path.join(__dirname, '../../js/figuras'), FIG = [], MOD = { cap3: ['cap3', 'cap3-campos', 'cap3-minimas'] };
for (const m of ['cap1', 'cap2', 'cap3', 'diagrama', 'portada', 'laboratorio', 'apendice']) for (const f of MOD[m] || [m]) { const t = fs.readFileSync(path.join(dir, f + '.js'), 'utf8'); for (const [, id] of t.matchAll(/definir\('([\w-]+)'/g)) { if (id === 'diagrama') for (const [, c] of t.matchAll(/^ {2}(\w+): \{ n: '/gm)) FIG.push({ m, id, caso: c }); else FIG.push({ m, id }); } }
const elegidas = FIG.filter(f => !que.length || que.includes(f.m) || que.includes(f.id) || que.includes(f.caso)), N = +(op.estados || 24);

/** Se ejecuta en la página. */
async function recorrer([id, N, semilla]) {
  const f = window.figs[id], mal = [], peor = {}; let s = semilla; const az = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, visto = e => e.style.display !== 'none', cuadro = () => { f.cambio = true; f.cuadro(performance.now()); };
  const estado = () => JSON.stringify(Object.fromEntries(Object.entries(f.v).map(([k, v]) => [k, typeof v === 'number' ? +v.toPrecision(5) : typeof v === 'object' ? '…' : v]))) + (f.vistas.flatMap(v => v.asas || []).length ? ' asas ' + f.vistas.flatMap(v => (v.asas || []).map(a => { const p = a.pos(); return p ? '(' + [...p].map(x => (+x).toPrecision(4)).join(',') + ')' : '—'; })).join(' ') : '');
  const mira = () => {
    for (let k = 0; k < 4 && (!k || f.cambio); k++) cuadro(); if (f.rota) { mal.push(`se rompió con ${estado()}`); return false; } const t = [...f.nodo.querySelectorAll('output, .fig-nota')].map(e => e.textContent).join(' '); if (/NaN|undefined|Infinity/.test(t)) mal.push(`lectura rara «${/.{0,20}(NaN|undefined|Infinity).{0,10}/.exec(t)[0]}» con ${estado()}`); if (f.nodo.querySelector('.katex-error')) mal.push('fórmula que no se lee: ' + f.nodo.querySelector('.katex-error').textContent.slice(0, 80));
    for (const p of f.propiedades) { let e; try { e = Math.abs(p.error()); } catch (x) { mal.push(`«${p.texto}» lanza ${x.message} con ${estado()}`); continue; } const q = peor[p.texto] ||= { e: 0, tol: p.tol }; if (!(e <= q.e)) { q.e = e; q.en = estado(); } } return true;
  };
  if (!mira()) return { mal, peor, estados: 0 }; const U = Object.values(f.usados), opc = U.filter(p => p.e.classList.contains('opciones') || p.e.classList.contains('selector')); let n = 1;
  const pon = (extremo) => { for (const p of U) { if (!visto(p.e)) continue; if (p.min !== undefined) { const r = az(), x = extremo ? (r < .5 ? 0 : 1) : r; p.poner(p.min + x * (p.max - p.min)); } else if (p.e.classList.contains('casilla')) { if (az() < .4) p.e.querySelector('input').click(); } } for (const v of f.vistas) for (const a of v.asas || []) { if (!a.visible) continue; const k = Math.floor(az() * 16); for (let i = 0; i < k; i++) a.e.dispatchEvent(new KeyboardEvent('keydown', { key: ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'][Math.floor(az() * 4 * .999)], bubbles: true, cancelable: true })); } };
  // primero, cada opción con sus valores iniciales; después, estados al azar en todas las combinaciones
  const botones = opc.map(p => [...p.e.querySelectorAll('button, option')]), elige = (p, b) => b.tagName === 'OPTION' ? (p.e.querySelector('select').value = b.value, p.e.querySelector('select').dispatchEvent(new Event('change'))) : b.click();
  for (let i = 0; i < opc.length; i++) for (const b of botones[i]) { elige(opc[i], b); n++; if (!mira()) return { mal, peor, estados: n }; }
  const vueltas = Math.max(N, 4 * botones.reduce((a, b) => a * b.length, 1)); for (let i = 0; i < Math.min(vueltas, 160); i++) { if (i % 3 === 0) opc.forEach((p, j) => elige(p, botones[j][Math.floor(az() * botones[j].length * .999)])); cuadro(); pon(i % 6 === 5); n++; if (!mira()) return { mal, peor, estados: n }; }
  return { mal, peor, estados: n };
}

(async () => {
  const A = await abrir(), C = contar(); let total = 0, props = 0; const cola = elegidas.slice(), sin = [];
  const hilo = async () => {
    for (let x; (x = cola.shift());) {
      const nombre = x.id + (x.caso ? ' ' + x.caso : ''), p = await A.pagina({ ancho: +(op.ancho || 820), alto: 900, nombre }); await p.goto(`${A.base}pruebas/figura.html?m=${x.m}&f=${x.id}${x.caso ? '&caso=' + x.caso : ''}`); await p.waitForFunction('window.listo===true', null, { timeout: 60000 });
      await p.waitForTimeout(150); const r = await p.evaluate(recorrer, [x.id, N, +(op.semilla || 1)]).catch(e => ({ mal: [String(e).slice(0, 300)], peor: {}, estados: 0 })); total += r.estados; C.di(!r.mal.length, `${nombre}: ${[...new Set(r.mal)].slice(0, 3).join(' · ')}`); const P = Object.entries(r.peor); if (!P.length) sin.push(nombre); props += P.length;
      for (const [t, q] of P) { C.di(q.e <= q.tol, `${nombre}: «${t}» se aparta ${q.e.toExponential(2)} (tolerancia ${q.tol}) con ${q.en}`); if (op.lista) console.log(`   ${nombre}: ${t}  ${q.e.toExponential(1)} / ${q.tol}`); } await p.context().close();
    }
  };
  await Promise.all([1, 2, 3, 4].map(hilo)); console.log(`${elegidas.length} figuras, ${total} estados, ${props} propiedades`); if (sin.length) console.log('sin propiedades: ' + sin.join(', ')); C.fin(A.errores); await A.cerrar();
})();

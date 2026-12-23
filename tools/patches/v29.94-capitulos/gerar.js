// Gera e confere os mapas dos capítulos. Uso: node tools/patches/v29.94-capitulos/gerar.js [pasta-dos-prints] [ids...]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../../..'), OUT = process.argv[2], SO = process.argv.slice(3);
const TIPO = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.addInitScript(() => { try { navigator.serviceWorker.register = () => Promise.reject(new Error('sem sw')); } catch (e) {} });
  await ctx.route('**/*', (r) => {
    const u = new URL(r.request().url()), f = path.join(ROOT, u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname));
    if (u.hostname !== 'localhost' || !fs.existsSync(f) || !fs.statSync(f).isFile()) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ body: fs.readFileSync(f), contentType: TIPO[path.extname(f)] || 'application/octet-stream' });
  });
  const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('ERRO na página:', e.message));
  p.on('console', (m) => { if (/^mapa/.test(m.text())) console.log(m.text()); });
  await p.goto('http://localhost/', { waitUntil: 'load' });
  await p.waitForFunction(() => window.MAPA && INK.ok && ARTIMG.noite && ARTIMG.noite.width, null, { timeout: 40000 });
  const M = await p.evaluate((src) => { window.__M = (0, eval)(src); const r = {}; for (const id in __M) { const cru = __M[id], j = MAPA.limpa(cru); r[id] = { j, sumiu: cru.salas.map((s, i) => s.itens.filter((q) => q.k === 'obj' && !MAPA.O[q.t]).map((q) => q.t).concat(s.itens.length - j.salas[i].itens.length || [])).flat(), er: MAPA.confere(j) }; } return r; }, fs.readFileSync(path.join(__dirname, 'mapas.js'), 'utf8'));
  for (const id in M) {
    if (SO.length && !SO.includes(id)) continue;
    fs.mkdirSync(path.join(__dirname, 'mapas'), { recursive: true });
    fs.writeFileSync(path.join(__dirname, 'mapas', id + '.json'), JSON.stringify(M[id].j));
    console.log('##', id, M[id].j.salas.map((s) => s.nome + ':' + s.w).join(' | '), 'fora do formato:', M[id].sumiu.join(',') || 'nada');
    for (const e of M[id].er) console.log('  ', e.nivel, e.msg);
    if (OUT) {
      const u = await p.evaluate((j) => { const i = MAPA.instala(j), m = MAPS[i], [c, x] = mkCanvas(m.w, VH); for (let q = 0; q < m.w; q += VW) { const a = Math.min(q, m.w - VW); x.drawImage(MAPA.quadro(i, a, 'noite'), a, 0); } return c.toDataURL(); }, M[id].j);
      fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, id + '.png'), Buffer.from(u.split(',')[1], 'base64'));
    }
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });

// Validador do arquivo exportado pelo CRIADOR DE MAPAS (v29.54). Abre o mapa no jogo de verdade (Chromium), lista erros e
// avisos, tira um print do mapa inteiro nos três horários e joga uns segundos em cada cômodo para ver se roda.
// Uso: node tools/mapas/validar.js mapa.json [pasta-saida] [--rapido] [--index caminho/index.html]
// Sai com código 1 se o mapa tiver erro ou não cumprir o mínimo (3 lugares de loja e todos os perks). --rapido: só confere e tira o print do horário do mapa.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const V = process.argv.slice(2), iI = V.indexOf('--index'), HTML = path.resolve(iI >= 0 ? V[iI + 1] : path.join(__dirname, '../../index.html')), ROOT = path.dirname(HTML);
const A = V.filter((a, i) => !a.startsWith('--') && !(iI >= 0 && i === iI + 1)), RAP = V.includes('--rapido');
if (!A[0]) { console.log('Uso: node tools/mapas/validar.js mapa.json [pasta-saida] [--rapido]'); process.exit(2); }
const OUT = A[1] || 'mapa-validado', texto = fs.readFileSync(A[0], 'utf8');
fs.mkdirSync(OUT, { recursive: true });
let cru;
try { cru = JSON.parse(texto); } catch (e) { console.log('ERRO  o arquivo não é um JSON válido: ' + e.message); process.exit(1); }
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.addInitScript(() => { try { localStorage.setItem('qz_save', JSON.stringify({ created: 1, matches: 5, level: 10, tut: 1, tutDone: 1 })); navigator.serviceWorker.register = () => Promise.reject(); } catch (e) {} });
  await ctx.route('**/*', (r) => {
    const u = new URL(r.request().url()), f = path.join(ROOT, u.pathname === '/' ? path.basename(HTML) : decodeURIComponent(u.pathname));
    if (u.hostname !== 'localhost' || !fs.existsSync(f) || !fs.statSync(f).isFile()) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ body: fs.readFileSync(f), contentType: { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg' }[path.extname(f)] });
  });
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => { if (/^mapa/.test(m.text())) errs.push(m.text().slice(0, 300)); });
  await p.goto('http://localhost/', { waitUntil: 'load' });
  await p.waitForFunction(() => window.MAPA && INK.ok && ARTIMG.noite && ARTIMG.noite.width, null, { timeout: 30000 });
  const r = await p.evaluate((c) => {
    let j;
    try { j = MAPA.limpa(c); } catch (e) { return { fatal: e.message }; }
    window.__j = j;
    const a = JSON.stringify(c.salas), t = j.salas.map((s, i) => ({ nome: s.nome, base: s.base, w: s.w, itens: s.itens.length, sumiu: ((c.salas[i] || {}).itens || []).length - s.itens.length }));
    return { nome: j.nome, periodo: j.periodo, visual: j.visual, inicio: j.inicio, salas: t, mudou: a !== JSON.stringify(j.salas), er: MAPA.confere(j) };
  }, cru);
  if (r.fatal) { console.log('ERRO  ' + r.fatal); await b.close(); process.exit(1); }
  console.log('MAPA  ' + r.nome + ' (' + r.visual + ', ' + r.periodo + '), ' + r.salas.length + ' cômodos, ' + fs.statSync(A[0]).size + ' bytes');
  r.salas.forEach((s, i) => console.log('      ' + (i + 1) + ' ' + s.nome + (i === r.inicio ? ' [começo]' : '') + (s.base ? ' (pronto: ' + s.base + ')' : '') + ', ' + s.w + ' px, ' + s.itens + ' peças' + (s.sumiu > 0 ? ', ' + s.sumiu + ' INVÁLIDAS TIRADAS' : '')));
  if (r.mudou) console.log('AVISO o arquivo tinha valores fora do limite e foi ajustado ao abrir.');
  for (const e of r.er) console.log(({ erro: 'ERRO  ', falta: 'FALTA ' }[e.nivel] || 'AVISO ') + e.msg);
  const salva = async (n, per) => {
    const u = await p.evaluate((per) => { const i = MAPA.instala(__j), m = MAPS[i], [c, x] = mkCanvas(m.w, VH); for (let q = 0; q < m.w; q += VW) { const a = Math.min(q, m.w - VW); x.drawImage(MAPA.quadro(i, a, per), a, 0); } return c.toDataURL(); }, per);
    fs.writeFileSync(path.join(OUT, n), Buffer.from(u.split(',')[1], 'base64'));
    console.log('PRINT ' + path.join(OUT, n));
  };
  let ruim = r.er.some((e) => e.nivel === 'erro');
  for (const per of RAP ? [r.periodo] : ['dia', 'tarde', 'noite']) await salva('mapa-' + per + '.png', per);
  if (!ruim && !RAP) {
    // joga: solta zumbi com o jogador em cada cômodo e vê se alguém chega nele
    for (let i = 0; i < r.salas.length; i++) {
      await p.evaluate((i) => {
        MAPA.ST.imortal = true;
        MAPA.testa(__j, { sala: i });
        for (const d of M().doors) S.opened[d.id] = 1;
        skipPause();
      }, i);
      const chegou = await p.waitForFunction(() => S.mode === 'play' && S.zs.some((z) => z.state !== 'dead' && Math.abs(z.x - S.player.x) < 60 && Math.abs(z.y - S.player.y) < 40), null, { timeout: 45000 }).then(() => 1, () => 0);
      await p.screenshot({ path: path.join(OUT, 'jogo-' + (i + 1) + '.png') });
      if (!chegou) ruim = true;
      console.log((chegou ? 'OK    ' : 'ERRO  ') + 'cômodo ' + (i + 1) + ' ' + r.salas[i].nome + ': ' + (chegou ? 'zumbi chega no jogador' : 'nenhum zumbi chegou no jogador em 45 s'));
      await p.evaluate(() => toMenu());
    }
  }
  for (const e of [...new Set(errs)]) { console.log('ERRO  no jogo: ' + e); ruim = true; }
  const falta = r.er.some((e) => e.nivel === 'falta');
  console.log(ruim ? 'RESULTADO: precisa de conserto' : falta ? 'RESULTADO: roda, mas falta o mínimo de todo mapa (3 lugares de loja e todos os perks)' : 'RESULTADO: mapa válido');
  await b.close();
  process.exit(ruim || falta ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });

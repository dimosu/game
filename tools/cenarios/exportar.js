// Exporta a biblioteca de cenários (v29.55): cada peça em 4 estados, um PNG transparente por estado, 1 px do arquivo = 1 px do jogo.
// Os 4 estados de uma peça saem no mesmo tamanho e no mesmo encaixe, então um troca pelo outro sem mexer na posição.
// O jogo NÃO lê estes arquivos (ele desenha as peças por código): servem de referência, para editar em outro programa e para divulgação.
// Uso: node tools/cenarios/exportar.js [pasta-saida=assets/cenarios] [--folhas pasta]   (--folhas: tira também uma folha de contato por aba)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const V = process.argv.slice(2), iF = V.indexOf('--folhas'), FOLHAS = iF >= 0 ? V[iF + 1] : '';
const ROOT = path.join(__dirname, '../..'), OUT = path.resolve(V[0] && !V[0].startsWith('--') ? V[0] : path.join(ROOT, 'assets/cenarios'));
const TIPO = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp' };
const grava = (f, u) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); };
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.route('**/*', (r) => {
    const u = new URL(r.request().url()), f = path.join(ROOT, u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname));
    if (u.hostname !== 'localhost' || !fs.existsSync(f) || !fs.statSync(f).isFile()) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ body: fs.readFileSync(f), contentType: TIPO[path.extname(f)] });
  });
  await p.goto('http://localhost/', { waitUntil: 'load' });
  await p.waitForFunction(() => window.MAPA && window.CEN && INK.ok, null, { timeout: 30000 });
  const pecas = await p.evaluate(() => {
    DRAW_PERIOD = 'dia';
    const abas = Object.fromEntries(MAPA.CATS);
    window.__f = {};
    return CEN.LISTA.map((q) => {
      const D = MAPA.O[q.id], it = { k: 'obj', t: q.id, x: 0, y: 314, s: 3 };
      for (const k of ['w', 'h', 'cor', 'cor2', 'txt', 'dy', 'bar']) if (D[k] != null) it[k] = D[k];
      if (D.linha) { it.dy = it.dy || 0; it.bar = it.bar || 14; }
      let A = 1e9, B = -1, C = 1e9, E = -1, meio = 0;
      const W = (it.w || 260) + 160, H = 420, Y = D.parede ? 60 : 320;
      const figs = CEN.ESTADOS.map(([e]) => {
        const [cv, c] = mkCanvas(W, H), o = Object.assign({}, it, e === 'a' ? null : { est: e });
        D.fn(c, RNG(it.s * 97 + 13), 80, Y, o);
        if (e !== 'a') CEN.gasta(c, e, it.s, D.mat || (D.linha ? 'pano' : 'metal'), !D.parede && !D.soChao);
        const d = c.getImageData(0, 0, W, H).data;
        for (let j = 0, n = 3; j < H; j++) for (let i = 0; i < W; i++, n += 4) if (d[n]) { if (d[n] < 255) meio++; if (i < A) A = i; if (i > B) B = i; if (j < C) C = j; if (j > E) E = j; }
        return cv;
      });
      const w = B - A + 1, h = E - C + 1;
      const png = figs.map((cv) => { const [o, c] = mkCanvas(w, h); c.drawImage(cv, -A, -C); return o; });
      __f[q.id] = png;
      return { id: q.id, nome: q.nome, categoria: q.cat, aba: abas[q.cat], largura: w, altura: h, camada: q.camada || (D.tras ? 'fundo' : D.atras || D.parede ? 'meio' : 'frente'), encaixe: D.linha ? 'fio' : D.parede ? 'parede' : 'chão',
        ajusta: [D.wm && 'largura', D.hm && 'altura', D.cor && 'cor', D.txt != null && 'texto', D.sorte && 'versão'].filter(Boolean), uso: q.uso || '', meio, png: png.map((c) => c.toDataURL()) };
    });
  });
  let n = 0;
  for (const q of pecas) {
    q.arquivos = q.png.map((u, i) => { const f = q.categoria + '/' + q.id + '/' + q.id + '-' + 'abcd'[i] + '.png'; grava(path.join(OUT, f), u); n++; return f; });
    delete q.png;
  }
  const semi = pecas.filter((q) => q.meio).map((q) => q.id);
  for (const q of pecas) delete q.meio;
  fs.writeFileSync(path.join(OUT, 'catalogo.json'), JSON.stringify({ versao: await p.evaluate(() => QZ_VERSION), escala: '1 px do arquivo = 1 px do jogo; personagem em pé = 62 px', estados: { a: 'habitado', b: 'abandono', c: 'apocalipse', d: 'contaminado' }, pecas }, null, 1) + '\n');
  if (FOLHAS) for (const cat of [...new Set(pecas.map((q) => q.categoria))]) {
    const u = await p.evaluate((ids) => {
      const L = 1500, pos = []; let X = 10, Y = 10, lin = [];
      const fecha = () => { const m = Math.max(...lin.map((q) => q.f.height)); for (const q of lin) { q.y = Y + m - q.f.height; q.b = Y + m; } Y += m + 24; X = 10; lin = []; };
      for (const id of ids) for (let e = 0; e < 4; e++) { const f = __f[id][e], w = Math.max(f.width, e ? 0 : id.length * 6); if (X + w > L - 10) fecha(); const q = { f, x: X, id: e ? '' : id }; pos.push(q); lin.push(q); X += w + (e === 3 ? 26 : 8); }
      fecha();
      const [cv, c] = mkCanvas(L, Y); c.fillStyle = '#9fb4c4'; c.fillRect(0, 0, L, Y);
      for (const q of pos) { c.drawImage(q.f, q.x, q.y); T(c, q.id, q.x, q.b + 6, '#10141c'); }
      return cv.toDataURL();
    }, pecas.filter((q) => q.categoria === cat).map((q) => q.id));
    grava(path.join(FOLHAS, 'folha-' + cat + '.png'), u);
  }
  await b.close();
  console.log(pecas.length + ' peças, ' + n + ' arquivos em ' + path.relative(process.cwd(), OUT));
  if (semi.length) console.log('AVISO com pixel meio transparente: ' + semi.join(', '));
  for (const e of errs) console.log('ERRO ' + e);
  process.exit(errs.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });

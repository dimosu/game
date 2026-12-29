// QA da atualização: quem já tem o jogo guardado pega a versão nova sem ver a base sem roupa (o "menu antigo") nem misturar arquivos.
// Uso: node tools/qa/atualiza.js <saida> [--celular] [--de=b767fc9] [--so=antiga,nova,mistura,falta,lento,sem] [--porta=N]
// "Versão do futuro": a de agora com outro número, um script (noir/hud.js) e uma imagem (media/hud/marcos.webp) trocados, montada só na memória.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), cr = require('crypto'), { execFileSync } = require('child_process');
const args = process.argv.slice(2), OUT = args.find((a) => !a.startsWith('--')) || 'out', op = (n, d) => (args.find((a) => a.startsWith('--' + n + '=')) || '').split('=')[1] || d, CEL = args.includes('--celular'), so = op('so', 'antiga,nova,mistura,falta,lento,sem').split(','), PORTA = +op('porta', 8401), DE = op('de', 'b767fc9');
const ROOT = path.join(__dirname, '../..'), T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg' };
const le = (p) => fs.readFileSync(path.join(ROOT, p)), sha = (b) => cr.createHash('sha1').update(b).digest('hex').slice(0, 7), memo = new Map();
const git = (p) => { if (!memo.has(p)) { let b = null; try { b = execFileSync('git', ['show', DE + ':' + p], { cwd: ROOT, maxBuffer: 1e9, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) {} memo.set(p, b); } return memo.get(p); };
const FUT = (() => {
  const idx = le('index.html').toString(), V = /noir\/versao\.js\?v=([^"]+)"/.exec(idx)[1], VL = /offline-lista\.js\?v=([0-9a-f]+)"/.exec(idx)[1], NV = '99.00-abcdef0', NL = 'abcdef01', o = {};
  o['noir/hud.js'] = Buffer.concat([le('noir/hud.js'), Buffer.from('\nwindow.HUD_FUTURO=1;')]); o['media/hud/marcos.webp'] = Buffer.concat([le('media/hud/marcos.webp'), Buffer.from('futuro')]); o['noir/versao.js'] = Buffer.from(le('noir/versao.js').toString().replace(V, NV));
  const lista = (t) => { t = t.split(V).join(NV).split('"v":"' + VL + '"').join('"v":"' + NL + '"'); for (const p in o) t = t.replace(new RegExp('(\\["' + p.replace(/[./]/g, '\\$&') + '(?:\\?[^"]*)?",")[0-9a-f]{7}'), (m, a) => a + sha(o[p])); return t; };
  o['noir/offline-lista.js'] = Buffer.from(lista(le('noir/offline-lista.js').toString())); o['sw.js'] = Buffer.from(lista(le('sw.js').toString()).replace(/const CACHE = "[^"]+"/, 'const CACHE = "qz-v99.00"'));
  o['index.html'] = Buffer.from(idx.split(V).join(NV).split('offline-lista.js?v=' + VL).join('offline-lista.js?v=' + NL).replace(/const QZ_VERSION='[^']+'/, "const QZ_VERSION='99.00'")); return o;
})();
// o que está "no ar": a = versão antiga (git), n = a de agora, f = a do futuro. pagVelha = quantas vezes a página ainda sai velha
let ar = 'n', pagVelha = 0, demora = 0, falta = null, fora = 0;
const acha = (v, p) => v === 'a' && /^(index\.html|sw\.js|noir\/[^/]+\.(js|css|json)|noir\/pacote\/.+)$/.test(p) ? git(p) : v === 'f' && FUT[p] || (fs.existsSync(path.join(ROOT, p)) && fs.statSync(path.join(ROOT, p)).isFile() ? le(p) : null);
const srv = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/game\//, ''); if (!p || p.endsWith('/')) p += 'index.html'; if (fora) return q.socket.destroy(); if (falta && falta.test(p)) { r.writeHead(503); return r.end(); }
  let v = ar; if (p === 'index.html' && pagVelha > 0 && !/nocache/.test(q.url)) { pagVelha--; v = 'n'; } const b = acha(v, p); if (!b) { r.writeHead(404); return r.end(); }
  setTimeout(() => { r.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'max-age=600', ETag: '"' + sha(b) + '"' }); r.end(b); }, p === 'index.html' ? demora : /^noir\/[^/]+\.(js|css)$/.test(p) ? 25 : 0);
});
let ruins = 0; const ok = (c, m) => { console.log((c ? 'ok     ' : 'FALHOU ') + m); if (!c) ruins++; }, dorme = (n) => new Promise((f) => setTimeout(f, n));
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); await new Promise((f) => srv.listen(PORTA, '127.0.0.1', f)); const U = 'http://localhost:' + PORTA + '/game/';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  /** aparelho novo. "nu" = algum momento em que a página apareceu sem a capa e sem o visual do jogo */
  const aparelho = async () => {
    const c = await b.newContext(CEL ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } : { viewport: { width: 1100, height: 620 } });
    await c.addInitScript(() => {
      try { localStorage.setItem('qz_auth', JSON.stringify({ at: 'tok', rt: 'r', exp: Date.now() + 864e5 })); if (!localStorage.getItem('qz_save')) localStorage.setItem('qz_save', JSON.stringify({ created: true, eu: 1, owner: 'u1', matches: 5, level: 10, coins: 500, onb: 1, name: 'TESTE', won: { adega: 1 } })); } catch (e) {}
      window.__nu = 0; const v = () => { const t = document.getElementById('title'), q = document.getElementById('qzLoad'); if (t && !(q && getComputedStyle(q).opacity > .9) && !(document.body.classList.contains('nmOn') && window.CAIXA)) window.__nu++; requestAnimationFrame(v); }; requestAnimationFrame(v);
    });
    await c.route((u) => u.hostname.endsWith('supabase.co'), (r) => { const J = (x) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(x) }), u = r.request().url(); return u.includes('/profiles') ? J([{ id: 'u1', name: 'TESTE' }]) : u.includes('/rpc/') ? J(null) : J([]); });
    const p = await c.newPage(); p.setDefaultTimeout(90000); return { c, p };
  };
  const aberto = (p) => p.waitForFunction(() => document.readyState === 'complete' && !document.getElementById('qzLoad') && window.PONTE && PONTE.pronto);
  const abre = async (p) => { await p.goto(U).catch(() => {}); for (let i = 0; i < 4; i++) try { await aberto(p); break; } catch (e) { await dorme(500); } }, quieto = (p) => p.evaluate(() => navigator.serviceWorker.ready.then(() => 1)).then(() => dorme(1500));
  const como = (p) => p.evaluate(async () => ({ v: QZ_VERSION, hud: window.HUD_FUTURO ? 'f' : 'n', img: (await (await fetch('media/hud/marcos.webp')).text()).endsWith('futuro') ? 'f' : 'n', nu: window.__nu, vestido: document.body.classList.contains('nmOn') && !!window.OFFLINE && !!window.CAIXA, url: location.search }));
  const foto = (p, n) => p.screenshot({ path: path.join(OUT, n + (CEL ? '-cel' : '-pc') + '.jpg'), type: 'jpeg', quality: 80 }), igual = (s, v) => s.vestido && !s.nu && (v === 'f' ? s.v === '99.00' && s.hud === 'f' && s.img === 'f' : s.v !== '99.00' && s.hud === 'n' && s.img === 'n'), J = JSON.stringify;
  const caso = { async antiga() {
    ar = 'a'; const { c, p } = await aparelho(); await p.goto(U); await p.waitForFunction(() => document.readyState === 'complete' && window.PONTE && PONTE.pronto); await quieto(p); await p.reload(); await p.waitForFunction(() => window.PONTE && PONTE.pronto); { const q = await p.evaluate(() => [QZ_VERSION, window.__nu]); console.log('       no aparelho a v' + q[0] + ', que mostrou o visual sem roupa em ' + q[1] + ' quadros ao abrir'); }
    ar = 'n'; await abre(p); let s = await como(p); ok(igual(s, 'n'), 'da versão antiga para a de agora, inteira ' + J(s)); await quieto(p); await abre(p); s = await como(p); ok(igual(s, 'n'), 'aberta de novo ' + J(s)); await foto(p, '1-atualizou'); await c.close();
  }, async nova() {
    ar = 'n'; const { c, p } = await aparelho(); await abre(p); let s = await como(p); ok(igual(s, 'n'), 'primeira vez ' + J(s)); await quieto(p); await abre(p); ar = 'f'; await p.evaluate(() => qzCheckUpdate()); await p.waitForFunction(() => !$('qzUpd').classList.contains('hidden')); await foto(p, '2-aviso'); await p.evaluate(() => $('qzUpdGo').click()); await p.waitForFunction(() => typeof QZ_VERSION !== 'undefined' && QZ_VERSION === '99.00'); await aberto(p); s = await como(p);
    ok(igual(s, 'f'), 'ATUALIZAR AGORA: página, script e imagem da versão nova ' + J(s)); ok(!s.url, 'endereço limpo'); await quieto(p); await abre(p); s = await como(p); ok(igual(s, 'f'), 'aberta de novo ' + J(s)); await c.close();
  }, async mistura() {
    for (const n of [1, 2]) { ar = 'n'; const { c, p } = await aparelho(); if (n === 2) { await abre(p); await quieto(p); } ar = 'f'; pagVelha = 2; await p.goto(U); await p.waitForFunction(() => typeof QZ_VERSION !== 'undefined' && QZ_VERSION === '99.00' && !document.getElementById('qzLoad')); await aberto(p); const s = await como(p); ok(igual(s, 'f'), 'página velha com arquivos novos ' + (n === 1 ? '(primeira vez)' : '(já tinha o jogo)') + ' acaba na nova ' + J(s)); pagVelha = 0; await c.close(); }
  }, async falta() {
    for (const re of [/noir\/menus\.css$/, /noir\/rua\.js$/]) { ar = 'n'; falta = re; const { c, p } = await aparelho(); await p.goto(U).catch(() => {}); await p.waitForFunction(() => { const q = document.getElementById('qlDeNovo'); return q && q.offsetWidth > 0; }); ok(await p.evaluate(() => !window.__nu && !!document.getElementById('qzLoad')), 'sem ' + re.source + ': capa com o botão, nada do visual antigo'); await foto(p, '3-faltou-' + re.source.replace(/\W+/g, '')); falta = null; await p.click('#qlDeNovo'); await aberto(p); const s = await como(p); ok(igual(s, 'n'), 'TENTAR DE NOVO abre ' + J(s)); await c.close(); }
  }, async lento() {
    ar = 'n'; const { c, p } = await aparelho(); await abre(p); await quieto(p); await p.waitForFunction(() => OFFLINE.pronto('base') || OFFLINE.erro, null, { timeout: 240000 }); ok(await p.evaluate(() => OFFLINE.pronto('base')), 'jogo guardado');
    ar = 'f'; demora = 8000; await abre(p); let s = await como(p); ok(igual(s, 'n'), 'rede lenta: abre a guardada, inteira ' + J(s)); demora = 0; await quieto(p); await abre(p); s = await como(p); ok(igual(s, 'f'), 'rede boa: abre a nova ' + J(s));
    fora = 1; await abre(p); s = await como(p); ok(igual(s, s.v === '99.00' ? 'f' : 'n'), 'sem internet logo depois de atualizar: abre inteira ' + J(s)); fora = 0; await c.close();
  } };
  for (const k of so) if (caso[k]) try { await caso[k](); } catch (e) { ok(0, k + ': ' + e.message.split('\n')[0]); fora = demora = pagVelha = 0; falta = null; }
  console.log(ruins ? ruins + ' falhas' : 'tudo ok'); await b.close(); srv.close(); process.exit(ruins ? 1 : 0);
})();

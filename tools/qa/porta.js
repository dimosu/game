// QA da porta de entrada (v30.33): jogar sem conta, levar o progresso para a conta, convite por link, aviso dentro de outros aplicativos, cartão do link e pacotes do servidor.
// Uso: node tools/qa/porta.js <saida> [--celular] [--tam=568x320] [--so=visita,conta,convite,fora,pacotes]. O servidor é falso.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const args = process.argv.slice(2), OUT = args.find((a) => !a.startsWith('--')) || 'out', CEL = args.includes('--celular'), op = (k) => (args.find((a) => a.startsWith('--' + k + '=')) || '').split('=')[1] || '';
const so = op('so').split(',').filter(Boolean), faz = (n) => !so.length || so.includes(n), [W, H] = (op('tam') || (CEL ? '844x390' : '1366x768')).split('x').map(Number), ROOT = path.join(__dirname, '../..');
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.mp3': 'audio/mpeg', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.ttf': 'font/ttf' };
fs.mkdirSync(OUT, { recursive: true });
let bad = 0;
const ok = (c, m) => { console.log((c ? 'ok     ' : 'FALHOU ') + m); if (!c) bad++; };
const HASH = '#access_token=tok&refresh_token=r&expires_in=3600';
const PACKS = [{ id: 'punhado', name: 'Punhado', zcoin: 300, bonus: 0, price_cents: 490 }, { id: 'saco', name: 'Saco', zcoin: 1200, bonus: 100, price_cents: 2000 }];
const SALA = { id: 'L1', code: 'ABCDE', secret: 's', state: 'open', map: 'adega', camp: 0, seed: null, gen: 0, max: 3, me: 1, members: [{ slot: 0, name: 'ANFITRIAO', ready: true, me: false, look: {}, eq: {}, level: 4 }, { slot: 1, name: 'TESTE', ready: false, me: true, look: {}, eq: {}, level: 3 }], signals: [] };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  /** um aparelho novo. sv = o que o servidor falso responde e anota */
  async function aparelho(save, sv = {}, ua) {
    Object.assign(sv, { rpc: [], patch: [], logins: [] });
    const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: CEL ? 2 : 1, hasTouch: CEL, isMobile: CEL, ...(ua ? { userAgent: ua } : {}) });
    await ctx.addInitScript((s) => { if (location.protocol === 'about:') return; localStorage.setItem('qz_entry_test', '1'); if (s && !localStorage.getItem('qz_save')) localStorage.setItem('qz_save', JSON.stringify(s)); window.confirm = (t) => { window.PERGUNTOU = t; return false; }; try { navigator.serviceWorker.register = () => Promise.reject(); } catch (e) {} }, save || null);
    await ctx.routeWebSocket(/realtime/, () => {});
    await ctx.route('**/*', (r) => {
      const q = r.request(), u = new URL(q.url()), J = (x, st = 200) => r.fulfill({ status: st, contentType: 'application/json', body: JSON.stringify(x) });
      if (u.hostname === 'localhost') { const f = path.join(ROOT, u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname)); return fs.existsSync(f) && fs.statSync(f).isFile() ? r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }) : r.fulfill({ status: 404, body: '' }); }
      if (u.pathname.endsWith('/authorize')) { sv.logins.push(u.searchParams.get('redirect_to')); return r.fulfill({ status: 204, body: '' }); }
      const fn = (u.pathname.match(/\/rpc\/(\w+)/) || [])[1];
      if (fn) { sv.rpc.push([fn, q.postDataJSON()]); if (fn === 'zc_packs_list') return J(PACKS); if (fn === 'lobby_join') return sv.fechada ? J({ message: 'SALA_NAO_ENCONTRADA' }, 400) : J({ id: 'L1', code: 'ABCDE', slot: 1 }); if (fn === 'lobby_create') return J({ id: 'L1', code: 'ABCDE' }); if (fn === 'lobby_state') return J(SALA); if (fn === 'get_economy') return J({ wallet: { chips: 0, zcoin: 0 }, items: [], skills: {}, shop: [], missions: [] }); return J(null); }
      if (u.pathname.endsWith('/profiles')) return J([{ id: 'u1', name: 'TESTE' }]);
      if (u.pathname.endsWith('/progress')) { if (q.method() === 'PATCH') { sv.patch.push(q.postDataJSON()); return J(null); } return J([{ data: sv.remoto || {}, ts: 5, imported_local: false }]); }
      return J([]);
    });
    const p = await ctx.newPage(); p.setDefaultTimeout(60000);
    p.on('pageerror', (e) => { if (/reading 'items'/.test(e.message)) return; if (++bad > 12) { console.log('erros demais'); process.exit(1); } console.log('ERRO', e.message, (e.stack || '').split('\n')[1]); });
    p.vai = async (u) => { await p.goto('about:blank'); await p.goto('http://localhost/' + (u || ''), { waitUntil: 'load' }); await p.waitForFunction(() => window.PONTE && PONTE.pronto && window.PROVADOR, null, { timeout: 120000 }); await p.waitForTimeout(700); };
    p.toca = async () => { await p.evaluate(() => { try { TUT.on = 0; TUT.start = () => {}; } catch (e) {} const e = document.getElementById('qmEntry'); if (e) e.click(); }); await p.waitForTimeout(1500); };
    p.foto = (n) => p.screenshot({ path: path.join(OUT, (CEL ? 'celular-' : 'pc-') + (op('tam') ? op('tam') + '-' : '') + n + '.png') });
    p.tela = () => p.evaluate(() => [...document.querySelectorAll('.screen')].filter((e) => !e.classList.contains('hidden')).map((e) => e.id).join());
    p.ve = (s) => p.evaluate((s) => { const e = document.querySelector(s); if (!e) return ''; const r = e.getBoundingClientRect(); if (!r.width || r.top < 0 || r.left < 0 || r.bottom > innerHeight + 1 || r.right > innerWidth + 1) return ''; const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return t && (e === t || e.contains(t)) ? e.textContent.trim() || 'sim' : ''; }, s);
    return p;
  }
  const JA = { created: true, matches: 4, level: 5, xp: 10, coins: 700, name: 'VISITA', eu: 1, tut: 1, tutDone: 1, won: { adega: 1 } };

  if (faz('visita')) {
    const sv = {}, p = await aparelho(null, sv);
    await p.vai(); await p.toca();
    ok(await p.tela() === 'login' && await p.ve('#bOffline') === 'JOGAR SEM CONTA' && await p.ve('#bLogin'), 'aparelho novo: os dois botões à vista'); await p.foto('1-entrar');
    await p.click('#bOffline'); await p.waitForFunction(() => PROVADOR.criando, null, { timeout: 90000 }); await p.waitForTimeout(2500); await p.foto('2-criar'); ok(true, 'sem conta vai direto para criar o personagem');
    await p.evaluate((d) => { localStorage.setItem('qz_save', JSON.stringify(d)); }, JA); await p.vai(); await p.toca();
    ok(await p.tela() === 'title', 'na volta não pede para entrar de novo: ' + await p.tela()); ok(await p.ve('#bEntrar') === 'ENTRAR NA CONTA' && await p.ve('#bOnline'), 'menu mostra ENTRAR NA CONTA e SALA ONLINE'); await p.foto('3-menu');
    await p.click('#bOnline'); await p.waitForTimeout(500); ok(await p.tela() === 'login' && /online/.test(await p.ve('#loginMsg')) && await p.ve('#bOffline') === 'CONTINUAR SEM CONTA', 'SALA ONLINE explica que precisa da conta'); await p.foto('4-online');
    await p.click('#bOffline'); await p.waitForTimeout(500); ok(await p.tela() === 'title', 'dá para voltar sem entrar');
    for (const id of ['bMShop', 'bChar', 'bProfile']) { await p.evaluate((id) => document.getElementById(id).click(), id); await p.waitForTimeout(1800); await p.foto('5-' + id); await p.evaluate(() => { try { if (VST.ui.on) VST.close(); } catch (e) {} UI.show('title'); }); await p.waitForTimeout(300); }
    await p.evaluate(() => { startGame(0); }).catch((e) => ok(false, 'partida: ' + e.message)); await p.waitForFunction(() => S.mode === 'play' || window.CINE && CINE.on || !document.getElementById('roulette').classList.contains('hidden'), null, { timeout: 60000 }); await p.waitForTimeout(3000); ok(true, 'a partida abre sem conta'); await p.foto('6-partida');
    await p.evaluate(() => toMenu()); await p.waitForTimeout(500); await p.evaluate(() => document.getElementById('bEntrar').click()); await p.click('#bLogin'); await p.waitForTimeout(500);
    ok(sv.logins.length === 1 && sv.rpc.every((x) => /catalog$|^shop_today$/.test(x[0])), 'ENTRAR COM GOOGLE vai para o Google, e sem conta só os catálogos públicos foram pedidos ' + JSON.stringify(sv.rpc.map((x) => x[0])));
    await p.context().close();
  }
  if (faz('conta')) {
    let sv = {}, p = await aparelho(JA, sv); await p.vai(); await p.evaluate(() => { VISITA.visita = 1; }); await p.vai(HASH); await p.waitForTimeout(1500);
    let r = await p.evaluate(() => ({ q: window.PERGUNTOU, m: SAVE.d.matches, o: SAVE.d.owner, v: localStorage.getItem('qz_visita') }));
    ok(!r.q && r.m === 4 && r.o === 'u1' && !r.v && sv.patch.some((x) => x.imported_local === true && x.data.matches === 4 && x.data.won.adega), 'conta nova recebe o progresso sem perguntar ' + JSON.stringify(r)); ok(!await p.evaluate(() => document.getElementById('bEntrar').offsetParent), 'com conta, ENTRAR NA CONTA some'); await p.context().close();
    sv = { remoto: Object.assign({}, JA, { matches: 50, level: 20 }) }; p = await aparelho(JA, sv); await p.vai(); await p.evaluate(() => { VISITA.visita = 1; }); await p.vai(HASH); await p.waitForTimeout(1700);
    r = await p.evaluate(() => ({ m: SAVE.d.matches, l: SAVE.d.level, b: JSON.parse(localStorage.getItem('qz_save_bak')).matches, t: document.getElementById('onToast').textContent })); ok(r.m === 50 && r.b === 4 && /vale o dela/.test(r.t), 'conta que já tinha progresso não é apagada pelo do aparelho ' + JSON.stringify(r));
    await p.evaluate(() => { window.confirm = () => true; document.getElementById('bLogout').click(); }); await p.waitForTimeout(300); ok(await p.tela() === 'login' && !await p.evaluate(() => VISITA.visita) && !await p.evaluate(() => document.getElementById('bLogin').classList.contains('alt')), 'sair da conta volta para a tela de entrar, com o Google em destaque'); await p.context().close();
    sv = {}; p = await aparelho(Object.assign({ owner: 'outro' }, JA), sv); await p.vai(); await p.evaluate(() => { VISITA.visita = 1; }); await p.vai(HASH); await p.waitForTimeout(1500); ok(/Levar para a sua conta/.test(await p.evaluate(() => window.PERGUNTOU || '')), 'progresso que era de outra conta continua perguntando antes'); await p.context().close();
  }
  if (faz('convite')) {
    let sv = {}, p = await aparelho(JA, sv); await p.vai('?sala=abcde&x=1'); await p.toca();
    ok(await p.tela() === 'login' && /ABCDE/.test(await p.ve('#loginMsg')) && await p.evaluate(() => location.search) === '?x=1', 'convidado sem conta vê para qual sala foi chamado'); await p.foto('7-convite');
    sv.remoto = JA; await p.vai(HASH); ok(!sv.rpc.some((x) => x[0] === 'lobby_join'), 'espera a pessoa tocar para entrar'); await p.toca(); await p.waitForFunction(() => !document.getElementById('lobbyScr').classList.contains('hidden'), null, { timeout: 15000 }).catch(() => 0); await p.waitForTimeout(1200);
    ok(sv.rpc.some((x) => x[0] === 'lobby_join' && x[1].p_code === 'ABCDE') && await p.tela() === 'lobbyScr' && !await p.evaluate(() => VISITA.sala()), 'depois do Google cai direto na sala'); await p.foto('8-sala');
    ok(await p.ve('#lbConv') === 'CONVIDAR' && await p.ve('#lbCopy') === 'COPIAR LINK' && await p.ve('#lbBack') && await p.ve('#lbPers'), 'botões da sala à vista'); ok(await p.evaluate(() => { const t = ['lbConv', 'lbCopy', 'lbPers', 'lbBack'].map((i) => document.getElementById(i).getBoundingClientRect().top); return Math.max(...t) - Math.min(...t) < 4; }), 'topo da sala numa linha só');
    await p.evaluate(() => { window.open = (u) => { window.ABRIU = u; }; navigator.share = undefined; Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }); navigator.clipboard.writeText = (t) => { window.COPIOU = t; return Promise.resolve(); }; });
    await p.click('#lbCopy'); await p.click('#lbConv'); await p.waitForTimeout(200); let r = await p.evaluate(() => [window.COPIOU, window.ABRIU, document.getElementById('lbMsg').textContent]); ok(r[0] === 'http://localhost/?sala=ABCDE' && decodeURIComponent(r[1]).startsWith('https://wa.me/?text=Bora') && decodeURIComponent(r[1]).endsWith('?sala=ABCDE'), 'copiar e WhatsApp levam o link da sala ' + JSON.stringify(r));
    await p.evaluate(() => { Object.defineProperty(navigator, 'share', { value: (d) => { window.DIVIDIU = d; return Promise.resolve(); }, configurable: true }); }); await p.click('#lbConv'); ok(await p.evaluate(() => !matchMedia('(pointer:coarse)').matches || /sala=ABCDE/.test(window.DIVIDIU.text)), 'no celular abre o compartilhar do aparelho'); await p.context().close();
    sv = {}; p = await aparelho(null, sv); await p.vai('?sala=ABCDE' + HASH); await p.toca(); await p.waitForFunction(() => PROVADOR.criando, null, { timeout: 60000 }); ok(!sv.rpc.some((x) => x[0] === 'lobby_join'), 'conta nova com convite cria o personagem primeiro');
    for (let i = 0; i < 12 && await p.evaluate(() => !!PROVADOR.criando); i++) { await p.evaluate(() => { const b = [...document.querySelectorAll('#qzPr .tp button')].pop(); b && b.click(); }); await p.waitForTimeout(250); }
    await p.waitForTimeout(1500); ok(await p.tela() === 'lobbyScr' && sv.rpc.some((x) => x[0] === 'lobby_join'), 'e depois cai na sala: ' + await p.tela()); await p.context().close();
    sv = { fechada: 1, remoto: JA }; p = await aparelho(JA, sv); await p.vai('?sala=ABCDE' + HASH); await p.toca(); await p.waitForFunction(() => /já fechou/.test(document.getElementById('onToast').textContent), null, { timeout: 15000 }).catch(() => 0); ok(await p.tela() === 'title' && await p.evaluate(() => { const e = document.getElementById('onToast'); return !e.classList.contains('hidden') && /já fechou/.test(e.textContent); }), 'sala fechada: volta ao menu e diz'); await p.foto('9-fechada'); await p.context().close();
    p = await aparelho(JA, {}); await p.vai('?sala=<b>'); ok(!await p.evaluate(() => VISITA.sala() || location.search), 'código torto é ignorado'); await p.evaluate(() => localStorage.setItem('qz_sala', JSON.stringify({ c: 'ABCDE', t: Date.now() - 31 * 6e4 }))); ok(!await p.evaluate(() => VISITA.sala()), 'convite de mais de 30 minutos não vale'); await p.context().close();
  }
  if (faz('fora')) {
    for (const [n, ua, bt] of [['android', 'Mozilla/5.0 (Linux; Android 14; SM-A055M; wv) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36 Instagram 350.0', 'ABRIR NO CHROMECOPIAR LINK'], ['iphone', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 musical_ly_36 BytedanceWebview', 'COPIAR LINK']]) {
      const sv = {}, p = await aparelho(null, sv, ua); await p.vai('?sala=ABCDE'); await p.toca(); await p.click('#bLogin'); await p.waitForTimeout(400);
      ok(!sv.logins.length && await p.evaluate(() => document.getElementById('loginFora').textContent) === bt && await p.ve('#loginFora .btn') && await p.ve('#bOffline'), 'dentro do aplicativo (' + n + ') explica em vez de ir ao erro do Google'); await p.foto('10-fora-' + n); await p.context().close();
    }
    const p = await aparelho(null, {}, 'Mozilla/5.0 (Linux; Android 14; SM-A055M) AppleWebKit/537.36 Chrome/130.0.0.0 Mobile Safari/537.36'); await p.vai(); ok(!await p.evaluate(() => VISITA.embutido()), 'Chrome comum não é barrado');
    const og = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('meta[property^=og],meta[name=description]')].map((m) => [m.getAttribute('property') || m.name, m.content]))); ok(og['og:image'].startsWith('https://') && og['og:title'] && og.description, 'cartão do link'); await p.context().close();
  }
  if (faz('pacotes')) {
    const p = await aparelho(JA, {}); await p.vai(HASH); await p.toca(); await p.waitForTimeout(800); const r = await p.evaluate(() => ECO.packs); ok(r.length === 2 && r[1].z === 1200 && r[1].b === 100 && r[1].p === 'R$ 20,00', 'pacotes de Z-Coin vêm do servidor ' + JSON.stringify(r[1])); await p.context().close();
  }
  console.log(bad ? bad + ' falhas' : 'tudo ok'); await b.close(); process.exit(bad ? 1 : 0);
})();

// QA v29.45: ARMÁRIO dentro da LOJA DA QUEBRADA (loja da partida) e skin de arma do parceiro no online.
// Uso: node tools/qa/armario-loja.js <pasta-saida> [index.html]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'out', HTML = process.argv[3] || 'index.html';
fs.mkdirSync(OUT, { recursive: true });
const VPS = { pc: { width: 1366, height: 768 }, celular: { width: 844, height: 390 } };
const html = fs.readFileSync(HTML);
let bad = 0;
const ok = (c, m) => { console.log((c ? 'ok  ' : 'FALHA ') + m); if (!c) bad++; };
const T = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch();
  for (const vp of ['pc', 'celular']) {
    const ctx = await b.newContext({ viewport: VPS[vp], deviceScaleFactor: vp === 'pc' ? 1 : 2, hasTouch: vp !== 'pc', isMobile: vp !== 'pc' });
    await ctx.addInitScript(() => { try { const d = JSON.parse(localStorage.getItem('qz_save') || '{}'); d.created = 1; d.matches = 3; d.level = 8; d.tut = 1; d.coins = 5000; d.wsk = ['wsk_rifle_pente-duplo']; localStorage.setItem('qz_save', JSON.stringify(d)); } catch (e) {} });
    await ctx.route('http://localhost/**', (r) => { const u = new URL(r.request().url()); if (u.pathname === '/' || u.pathname === '/index.html') return r.fulfill({ body: html, contentType: 'text/html' }); const f = path.join(path.dirname(HTML), decodeURIComponent(u.pathname)); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404 }); });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => { bad++; console.log(vp, 'ERR', e.message); });
    await p.goto('http://localhost/', { waitUntil: 'load' });
    await T(3000);
    await p.evaluate(() => { try { TUT.on = 0; TUT.start = () => {}; } catch (e) {} try { COOP.setWant(0); } catch (e) {} UI.show('title'); $('hud').classList.add('hidden'); roulette(); });
    await p.waitForFunction(() => S.mode === 'play', null, { timeout: 20000 });
    await T(1500);
    await p.evaluate(() => { for (const s of document.querySelectorAll('.screen')) s.classList.add('hidden'); giveWeapon('rifle', 'gold', 1); S.player.cur = 1; S.buyPhase.active = true; S.buyPhase.t = 0; S.buyPhase.duration = 30; S.shopOpen = true; S.input.fire = false; UI.shopOpen(); });
    await T(2500);
    ok(await p.evaluate(() => !!document.getElementById('shArm') && !$('shop').classList.contains('hidden')), vp + ' botão ARMÁRIO na loja da partida');
    await p.screenshot({ path: `${OUT}/${vp}-1-loja-botao.png` });
    await p.click('#shArm');
    await T(800);
    const a = await p.evaluate(() => ({ on: ARM.ui.on, from: ARM.ui.from, est: document.querySelector('.arEstB').classList.contains('hidden') }));
    ok(a.on && a.from === 'shop' && a.est, vp + ' armário abre por cima da loja, sem estúdio de armas');
    const t0 = await p.evaluate(() => S.buyPhase.t);
    await T(1500);
    const t1 = await p.evaluate(() => S.buyPhase.t);
    ok(Math.abs(t1 - t0) < 0.05, vp + ' relógio da pausa parado com o armário aberto (' + t0.toFixed(2) + ' -> ' + t1.toFixed(2) + ')');
    await p.evaluate(() => { ARM.ui.arma = 'rifle'; SAVE.d.weq.rifle = 'pente-duplo'; ARM.repinta(); });
    await T(500);
    await p.screenshot({ path: `${OUT}/${vp}-2-armario-na-loja.png` });
    await p.keyboard.press('Escape');
    await T(600);
    const c = await p.evaluate(() => ({ on: ARM.ui.on, shop: S.shopOpen && !$('shop').classList.contains('hidden'), sk: GUNS.rifle.skin }));
    ok(!c.on && c.shop, vp + ' ESC volta pra loja (loja continua aberta)');
    ok(c.sk === 'pente-duplo', vp + ' skin trocada vale na hora (' + c.sk + ')');
    await p.screenshot({ path: `${OUT}/${vp}-3-volta-loja.png` });
    // loja fecha com o armário aberto: armário fecha junto
    await p.evaluate(() => ARM.abrir('shop'));
    await T(300);
    await p.evaluate(() => skipPause());
    await T(1200);
    ok(await p.evaluate(() => !ARM.ui.on && $('shop').classList.contains('hidden')), vp + ' ADIANTAR/fim do tempo fecha o armário junto');
    // aba EVOLUIR: mesmo preço da mesa
    await p.evaluate(() => { S.buyPhase.active = true; S.buyPhase.t = 0; S.wait = 0; S.player.cash = 20000; const w = S.player.ws[1]; w.rk = 'blue'; S.shopOpen = true; UI.shopOpen(); });
    await T(1500);
    await p.evaluate(() => { UI.shopTab = 'evo'; UI.shopSel = null; UI.shopRender(); });
    await T(300);
    const e1 = await p.evaluate(() => { const it = shopItems('evo').find((x) => x.gid === 'rifle'); UI.shopSel = it; UI.shopRender(); return { n: shopItems('evo').length, preco: shopState(it).price, mesa: ARM.mesaPreco('blue'), tab: !!Array.from(document.querySelectorAll('#shTabs .shTab')).find((b) => b.textContent === 'EVOLUIR') }; });
    ok(e1.tab && e1.n >= 1, vp + ' aba EVOLUIR na loja com ' + e1.n + ' arma(s)');
    ok(e1.preco === e1.mesa, vp + ' preço de evoluir = preço da mesa (R$' + e1.preco + ' / R$' + e1.mesa + ')');
    await p.screenshot({ path: `${OUT}/${vp}-4-evoluir.png` });
    await p.click('#shBuyBtn');
    await T(400);
    const e2 = await p.evaluate(() => ({ rk: S.player.ws[1].rk, cash: S.player.cash, preco: shopState(UI.shopSel).price, mesa: ARM.mesaPreco('purple') }));
    ok(e2.rk === 'purple' && e2.cash === 15000, vp + ' EVOLUIR: AK virou ' + e2.rk + ', saldo ' + e2.cash);
    ok(e2.preco === e2.mesa, vp + ' próximo degrau também no preço da mesa (R$' + e2.preco + ')');
    await p.screenshot({ path: `${OUT}/${vp}-5-evoluiu.png` });
    await p.evaluate(() => skipPause());
    await T(1200);
    // online: parceiro com as skins dele
    const n = await p.evaluate(() => {
      const sent = [];
      const live0 = ONL.live, ws0 = ONL.wskSend;
      ONL.live = () => true; ONL.wskSend = (d) => sent.push(JSON.stringify(d));
      ARM.netSkin(1, { rifle: 'padrao', m4: 'nao-existe', '<x>': 'y' });
      const pad = ARM.net[1].rifle === 'padrao' && !ARM.net[1].m4 && Object.keys(ARM.net[1]).length === 1;
      const mine = GUNS.rifle.img, g = ARM.gunFor('rifle', 'padrao');
      const pup = newPlayer(); Object.assign(pup, { remote: 1, bot: 1, slot: 1, x: S.player.x + 40, y: S.player.y, ws: [null, { id: 'rifle', rk: 'white', mag: 30, res: 90 }], cur: 1 });
      let seen = null; const G0 = GUNS;
      const ctx = document.createElement('canvas').getContext('2d');
      const dbg = drawPlayer; let during = null;
      const spy = GUNS.rifle; Object.defineProperty(window, '__spy', { value: 1, configurable: true });
      // espia: troca o img na hora do desenho
      const orig = Object.getOwnPropertyDescriptor(G0, 'rifle');
      try { drawPlayer(ctx, pup); } catch (e) { seen = 'erro ' + e.message; }
      const back = GUNS.rifle.img === mine;
      return new Promise((res) => setTimeout(() => { ONL.live = live0; ONL.wskSend = ws0; res({ pad, gf: !!g && g.img !== mine && g.skin === 'padrao', back, sent, seen }); }, 2500));
    });
    ok(n.pad, vp + ' rede: skin do parceiro validada (id estranho e skin inexistente ficam de fora)');
    ok(n.gf, vp + ' arte da arma do parceiro é a dele (padrão), não a minha');
    ok(n.back && !n.seen, vp + ' depois de desenhar o parceiro, a minha arma volta pra minha skin');
    ok(n.sent.length >= 1 && /pente-duplo/.test(n.sent[0]), vp + ' manda minhas skins pro parceiro (' + (n.sent[0] || '-') + ')');
    await ctx.close();
  }
  await b.close();
  console.log(bad ? bad + ' falha(s)' : 'tudo ok');
  process.exit(bad ? 1 : 0);
})();

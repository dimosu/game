// QA v29.69: VAI FALAR COM DEUS apagada na loja sem dinheiro, acesa com a carteira cheia, e no traço das outras.
// Uso: node tools/qa/deus-loja.js <pasta-saida> [index.html]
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
    const ctx = await b.newContext({ viewport: VPS[vp], deviceScaleFactor: 2, hasTouch: vp !== 'pc', isMobile: vp !== 'pc' });
    await ctx.addInitScript(() => { try { const d = JSON.parse(localStorage.getItem('qz_save') || '{}'); d.created = 1; d.matches = 3; d.level = 8; d.tut = 1; localStorage.setItem('qz_save', JSON.stringify(d)); } catch (e) {} });
    await ctx.route('http://localhost/**', (r) => { const u = new URL(r.request().url()); if (u.pathname === '/' || u.pathname === '/index.html') return r.fulfill({ body: html, contentType: 'text/html' }); const f = path.join(path.dirname(HTML), decodeURIComponent(u.pathname)); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404 }); });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => { bad++; console.log(vp, 'ERR', e.message); });
    await p.goto('http://localhost/', { waitUntil: 'load' });
    await T(3000);
    await p.evaluate(() => { try { TUT.on = 0; TUT.start = () => {}; } catch (e) {} try { COOP.setWant(0); } catch (e) {} UI.show('title'); $('hud').classList.add('hidden'); S.mi = 0; roulette(); });
    await p.waitForFunction(() => S.mode === 'play', null, { timeout: 20000 });
    await T(1500);
    await p.evaluate(() => { for (const s of document.querySelectorAll('.screen')) s.classList.add('hidden'); S.zs = []; S.spawnT = 999; S.paused = 0; S.player.cash = 3465; S.buyPhase.active = true; S.buyPhase.t = 0; S.buyPhase.duration = 600; S.shopOpen = true; UI.shopOpen(); });
    await T(3000);
    const ver = (cash) => p.evaluate((cash) => {
      S.player.cash = cash < 0 ? cashMax() : cash;
      UI.shopTab = 'special'; UI.shopSel = null; UI.shopRender();
      return [...document.querySelectorAll('#shGrid .shCard')].map((c) => ({ n: c.querySelector('.cn').firstChild.textContent, poor: c.classList.contains('poor'), op: +getComputedStyle(c.querySelector('canvas')).opacity, cor: getComputedStyle(c.querySelector('.cf span')).color }));
    }, cash);
    const pobre = await ver(3465), d0 = pobre.find((c) => /DEUS/.test(c.n)), ref = pobre.find((c) => c.n === 'M249');
    ok(d0.poor && d0.op === ref.op && d0.cor === ref.cor, `${vp} sem dinheiro: apagada igual à M249 (opacidade ${d0.op}, preço ${d0.cor})`);
    await T(400);
    await p.screenshot({ path: `${OUT}/${vp}-loja-sem-dinheiro.png` });
    const meio = (await ver(20000)).find((c) => /DEUS/.test(c.n));
    ok(meio.poor, vp + ' com R$ 20000 (sem carteira cheia) continua apagada');
    const rico = (await ver(-1)).find((c) => /DEUS/.test(c.n));
    ok(!rico.poor && rico.op === 1, vp + ' carteira cheia: acesa');
    await T(400);
    await p.screenshot({ path: `${OUT}/${vp}-loja-carteira-cheia.png` });
    const comprou = await p.evaluate(() => { const it = shopItems('special').find((i) => i.id === 'deus'); shopBuy(it); return { tem: owns('deus'), cash: S.player.cash, poor: (() => { UI.shopRender(); return [...document.querySelectorAll('#shGrid .shCard')].find((c) => /DEUS/.test(c.textContent)).className; })() }; });
    ok(comprou.tem && comprou.cash === 0 && /mine/.test(comprou.poor), vp + ' compra com a carteira cheia e zera o dinheiro');
    await p.evaluate(() => skipPause());
    await T(1500);
    const mao = await p.evaluate(() => { const pl = S.player; pl.cur = pl.ws.findIndex((w) => w && w.id === 'deus'); S.zs = []; const g = gunPoints(pl); return { w: GUNS.deus.w, h: GUNS.deus.h, muz: g.muz.every(Number.isFinite) }; });
    ok(mao.w === 66 && mao.muz, `${vp} na mão: desenho ${mao.w}x${mao.h}`);
    await T(300);
    await p.screenshot({ path: `${OUT}/${vp}-na-mao.png` });
    await p.evaluate(() => { S.input.fire = true; });
    await T(5200);
    const h = await p.evaluate(() => ({ heat: DEUS.st.heat, mag: S.player.ws[S.player.cur].mag }));
    ok(h.heat > 0.2 && h.mag < 750, `${vp} atira e esquenta (calor ${h.heat.toFixed(2)}, ${h.mag} balas)`);
    await p.screenshot({ path: `${OUT}/${vp}-atirando-quente.png` });
    await p.evaluate(() => { S.input.fire = false; });
    if (vp === 'pc') {
      // folha de conferência: a arma ao lado das outras pesadas, fria, girando e quente
      const url = await p.evaluate(() => {
        const c = document.createElement('canvas'); c.width = 940; c.height = 620; const x = c.getContext('2d');
        x.fillStyle = '#4a4456'; x.fillRect(0, 0, 940, 620); x.imageSmoothingEnabled = false;
        const put = (im, i) => x.drawImage(im, 20 + (i % 2) * 460, 14 + (i >> 1) * 150, im.width * 6, im.height * 6);
        ['m249', 'm60', 'bazuca'].forEach((g, i) => put(GUNS[g].img, i));
        [[0, 0], [2, 0.35], [4, 0.7], [1, 1]].forEach(([f, q], i) => { DEUS.paint(f, q); put(GUNS.deus.img, 3 + i); });
        DEUS.paint(0, 0);
        return c.toDataURL();
      });
      fs.writeFileSync(`${OUT}/comparacao.png`, Buffer.from(url.split(',')[1], 'base64'));
    }
    await ctx.close();
  }
  await b.close();
  console.log(bad ? bad + ' falha(s)' : 'tudo ok');
  process.exit(bad ? 1 : 0);
})();

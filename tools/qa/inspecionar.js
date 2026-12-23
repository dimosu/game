// QA v29.59: ícone em cima do objeto, 1º aperto inspeciona (abre o popup sem comprar), 2º compra; GAMBIARRA só até ROXA.
// Uso: node tools/qa/inspecionar.js <pasta-saida> [index.html]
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
    const ctx = await b.newContext({ viewport: VPS[vp], deviceScaleFactor: 1, hasTouch: vp !== 'pc', isMobile: vp !== 'pc' });
    await ctx.addInitScript(() => { try { localStorage.removeItem('qz_insp'); const d = JSON.parse(localStorage.getItem('qz_save') || '{}'); d.created = 1; d.matches = 3; d.level = 8; d.tut = 1; d.coins = 5000; localStorage.setItem('qz_save', JSON.stringify(d)); } catch (e) {} });
    await ctx.route('http://localhost/**', (r) => { const u = new URL(r.request().url()); if (u.pathname === '/' || u.pathname === '/index.html') return r.fulfill({ body: html, contentType: 'text/html' }); const f = path.join(path.dirname(HTML), decodeURIComponent(u.pathname)); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404 }); });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => { bad++; console.log(vp, 'ERR', e.message); });
    await p.goto('http://localhost/', { waitUntil: 'load' });
    await T(3000);
    await p.evaluate(() => { try { TUT.on = 0; TUT.start = () => {}; } catch (e) {} try { COOP.setWant(0); } catch (e) {} UI.show('title'); $('hud').classList.add('hidden'); S.mi = 0; roulette(); });
    await p.waitForFunction(() => S.mode === 'play', null, { timeout: 20000 });
    await T(1500);
    await p.evaluate(() => { for (const s of document.querySelectorAll('.screen')) s.classList.add('hidden'); S.player.cash = 9000; S.zs = []; S.spawnT = 999; S.paused = 0; });
    if (vp !== 'pc') await p.evaluate(() => { S.input.touch = true; });
    const vai = (x, y) => p.evaluate(([x, y]) => { const pl = S.player; pl.x = x; pl.y = y; pl.vx = 0; pl.vy = 0; S.cam.x = clamp(x - VW / 2, 0, Math.max(0, M().w - VW)); }, [x, y]);
    const estado = () => p.evaluate(() => { const mk = $('actMark'), bA = $('bAct'), r = mk.getBoundingClientRect(); return { k: S.near && S.near.k, mark: !mk.classList.contains('hidden') && r.width > 0, q: getComputedStyle(mk.querySelector('.mq')).display !== 'none', lab: mk.querySelector('.ml').textContent, pop: getComputedStyle(bA).display !== 'none', cash: S.player.cash, inScreen: r.left >= 0 && r.right <= innerWidth && r.top >= 0 }; });
    const aperta = async () => { if (vp === 'pc') { await p.keyboard.down('KeyE'); await T(80); await p.keyboard.up('KeyE'); } else { await p.locator('#actMark:not(.hidden), #bAct:not(.hidden):not(.fechado)').first().tap(); } await T(350); };
    const alvos = await p.evaluate(() => { const m = M(), o = []; if (m.perks[0]) o.push(['perk', m.perks[0].x + 14, m.perks[0].y]); if (m.buys[0]) o.push(['buy', m.buys[0].x, m.buys[0].y]); const d = m.doors.find((d) => !S.opened[d.id]); if (d) o.push(['door', d.x, d.y]); o.push(['box', m.box.x + BOX_W / 2, m.box.y]); if (S.stall) o.push(['pap', papX() + 28, S.stall.y || G0]); return o; });
    for (const [k, x, y] of alvos) {
      await vai(x, y); await T(600);
      let e = await estado();
      ok(e.k === k && e.mark && !e.pop, vp + ' ' + k + ': só o ícone em cima, sem popup');
      ok(e.q, vp + ' ' + k + ': ícone com "?" (nunca visto)');
      ok(e.inScreen, vp + ' ' + k + ': ícone dentro da tela');
      await p.screenshot({ path: `${OUT}/${vp}-${k}-1-icone.png` });
      const c0 = e.cash;
      await aperta();
      e = await estado();
      ok(e.pop && !e.mark && e.cash === c0, vp + ' ' + k + ': 1º aperto abre o popup e não compra (R$ ' + c0 + ' -> ' + e.cash + ')');
      await p.screenshot({ path: `${OUT}/${vp}-${k}-2-inspecionado.png` });
      if (k === 'perk' || k === 'buy' || k === 'box') {
        await aperta();
        e = await estado();
        ok(e.cash < c0, vp + ' ' + k + ': 2º aperto compra (R$ ' + c0 + ' -> ' + e.cash + ')');
      }
      // afasta e volta: fecha e já não tem "?"
      await vai(x + 400, y); await T(400); await vai(x, y); await T(600);
      e = await estado();
      if (k !== 'box' && k !== 'perk') { ok(e.mark && !e.pop && !e.q, vp + ' ' + k + ': voltando, ícone sem "?" e popup fechado (' + e.lab + ')'); }
      if (k === 'buy') await p.screenshot({ path: `${OUT}/${vp}-${k}-3-conhecido.png` });
      await p.evaluate(() => { S.player.cash = 9000; });
    }
    // ação direta: barricada continua de segurar, sem popup
    const bar = await p.evaluate(() => { const b = S.bars.find((b) => b.dir === 0) || S.bars[0]; if (!b) return null; b.planks = 0; return [b.dir === 0 ? b.x : b.x + b.dir * 24, b.y]; });
    if (bar) { await vai(bar[0], bar[1]); await T(600); const e = await estado(); if (e.k === 'bar') { ok(e.mark && !e.pop && /SEGURE/.test(e.lab), vp + ' barricada: ícone "' + e.lab + '", sem popup'); await p.screenshot({ path: `${OUT}/${vp}-barricada.png` }); } }
    // GAMBIARRA só até ROXA
    const g = await p.evaluate(() => {
      const pl = S.player, o = {};
      pl.ws[1] = null; giveWeapon('ray', 'gold', 1); pl.cur = 1; o.gold = pl.ws[1].rk;
      pl.ws[1].rk = 'blue'; o.blueOk = papOk();
      pl.ws[1].rk = 'purple'; o.purpleOk = papOk(); o.msg = papMsg();
      const it = shopItems('evo').find((x) => x.gid === 'ray'); o.evo = it && shopState(it); o.desc = it && it.desc;
      const c0 = pl.cash; o.buy = shopBuy(it); o.rk = pl.ws[1].rk; o.cash = pl.cash === c0;
      giveWeapon('rifle', 'gold', 1); pl.cur = 1; o.otherOk = papOk();
      return o;
    });
    ok(g.gold === 'purple', vp + ' gambiarra que viria dourada entra roxa (' + g.gold + ')');
    ok(g.blueOk && !g.purpleOk && /ROXA/.test(g.msg), vp + ' mesa: azul evolui, roxa não ("' + g.msg + '")');
    ok(g.evo && g.evo.dis && !g.buy && g.rk === 'purple' && g.cash, vp + ' EVOLUIR: gambiarra roxa travada (' + (g.evo && g.evo.label) + ')');
    ok(g.otherOk, vp + ' outras armas douradas continuam evoluindo pra diamante');
    // print da mesa com a gambiarra roxa
    await p.evaluate(() => { const pl = S.player; pl.ws[1] = null; giveWeapon('ray', 'purple', 1); pl.cur = 1; });
    if (alvos.some((a) => a[0] === 'pap')) { const a = alvos.find((a) => a[0] === 'pap'); await vai(a[1] + 300, a[2]); await T(300); await vai(a[1], a[2]); await T(600); await aperta(); const t = await p.evaluate(() => $('bAct').querySelector('.adesc').textContent); ok(/ROXA/.test(t), vp + ' popup da mesa explica: "' + t + '"'); await p.screenshot({ path: `${OUT}/${vp}-mesa-gambiarra-roxa.png` }); }
    await p.evaluate(() => { S.player.cash = 9000; S.buyPhase.active = true; S.buyPhase.t = 0; S.buyPhase.duration = 60; S.shopOpen = true; UI.shopOpen(); });
    await T(4000);
    await p.evaluate(() => { UI.shopTab = 'evo'; UI.shopRender(); });
    await T(600);
    await p.screenshot({ path: `${OUT}/${vp}-loja-evoluir-gambiarra.png` });
    await ctx.close();
  }
  await b.close();
  console.log(bad ? bad + ' falha(s)' : 'tudo ok');
  process.exit(bad ? 1 : 0);
})();

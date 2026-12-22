// QA v29.50: popup de compra que sai do objeto, miniaturas iguais na loja da partida e ROJÃO 12 TIROS.
// Uso: node tools/qa/hud-compra.js <pasta-saida> [index.html]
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
    await ctx.addInitScript(() => { try { const d = JSON.parse(localStorage.getItem('qz_save') || '{}'); d.created = 1; d.matches = 3; d.level = 8; d.tut = 1; d.coins = 5000; localStorage.setItem('qz_save', JSON.stringify(d)); } catch (e) {} });
    await ctx.route('http://localhost/**', (r) => { const u = new URL(r.request().url()); if (u.pathname === '/' || u.pathname === '/index.html') return r.fulfill({ body: html, contentType: 'text/html' }); const f = path.join(path.dirname(HTML), decodeURIComponent(u.pathname)); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404 }); });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => { bad++; console.log(vp, 'ERR', e.message); });
    await p.goto('http://localhost/', { waitUntil: 'load' });
    await T(3000);
    await p.evaluate(() => { try { TUT.on = 0; TUT.start = () => {}; } catch (e) {} try { COOP.setWant(0); } catch (e) {} UI.show('title'); $('hud').classList.add('hidden'); S.mi = 0; roulette(); });
    await p.waitForFunction(() => S.mode === 'play', null, { timeout: 20000 });
    await T(1500);
    await p.evaluate(() => { for (const s of document.querySelectorAll('.screen')) s.classList.add('hidden'); S.player.cash = 1500; S.zs = []; S.spawnT = 999; S.paused = 0; });
    if (vp !== 'pc') await p.evaluate(() => { S.input.touch = true; });
    // vai até cada tipo de objeto e tira print do popup
    const alvos = await p.evaluate(() => {
      const m = M(), o = [];
      if (m.perks[0]) o.push(['perk', m.perks[0].x + 14, m.perks[0].y]);
      if (m.buys[0]) o.push(['buy', m.buys[0].x, m.buys[0].y]);
      const d = m.doors.find((d) => !S.opened[d.id]);
      if (d) o.push(['door', d.x, d.y]);
      o.push(['box', m.box.x + BOX_W / 2, m.box.y]);
      return o;
    });
    for (const [k, x, y] of alvos) {
      const r = await p.evaluate(([x, y]) => {
        const pl = S.player; pl.x = x; pl.y = y; pl.vx = 0; pl.vy = 0; S.input.left = S.input.right = false;
        S.cam.x = clamp(x - VW / 2, 0, Math.max(0, M().w - VW));
        return new Promise((res) => setTimeout(() => {
          // v29.59: o popup só abre depois de inspecionar (1º aperto)
          if (window.INSP && S.near && INSP.precisa(S.near)) INSP.abre(S.near);
          res();
        }, 400)).then(() => new Promise((res) => setTimeout(() => {
          const b = $('bAct'), it = S.near, rc = b.getBoundingClientRect();
          res({ k: it && it.k, vis: !b.classList.contains('hidden'), desc: b.querySelector('.adesc').textContent, main: b.querySelector('.at b').textContent,
            stat: b.querySelector('.astat').textContent, top: rc.top, bottom: rc.bottom, left: rc.left, right: rc.right, cut: [...b.querySelectorAll('.at small,.at b,.adesc')].some((e) => e.scrollWidth > e.clientWidth + 1) });
        }, 400)));
      }, [x, y]);
      ok(r.vis && r.k === k, vp + ' ' + k + ': popup aparece (' + r.main + ')');
      ok(r.desc.length > 10 && !r.cut && !/…|\.\.\.$/.test(r.main), vp + ' ' + k + ': texto inteiro, sem corte: "' + r.desc.slice(0, 60) + '"');
      ok(r.top >= 0 && r.left >= 0 && r.right <= VPS[vp].width, vp + ' ' + k + ': popup dentro da tela');
      await p.screenshot({ path: `${OUT}/${vp}-popup-${k}.png` });
    }
    const some = await p.evaluate(() => { const b = $('bAct'), h = b.classList.contains('hidden'); b.classList.add('hidden'); const d = getComputedStyle(b).display; if (!h) b.classList.remove('hidden'); return d; });
    ok(some === 'none', vp + ' longe de tudo o popup some (display ' + some + ')');
    // sem dinheiro: mostra quanto falta
    const falta = await p.evaluate(() => new Promise((res) => { S.player.cash = 100; setTimeout(() => res($('bAct').querySelector('.astat').textContent), 400); }));
    ok(/FALTA R\$/.test(falta), vp + ' sem dinheiro mostra "' + falta + '"');
    // loja da partida: miniaturas do mesmo tamanho
    await p.evaluate(() => { S.player.cash = 9000; S.buyPhase.active = true; S.buyPhase.t = 0; S.buyPhase.duration = 60; S.shopOpen = true; UI.shopOpen(); });
    await T(4000);
    const tam = await p.evaluate(() => [...document.querySelectorAll('#shGrid .shCard .ci canvas')].map((c) => { const r = c.getBoundingClientRect(), bx = c.parentElement.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), Math.round(bx.width), Math.round(bx.height)]; }));
    const fill = tam.map(([w, h, bw, bh]) => Math.max(w / bw / 0.8, h / bh / 0.7));
    ok(tam.length > 4 && fill.every((f) => f > 0.95 && f < 1.05), vp + ' miniaturas encaixadas na mesma caixa (' + tam.length + ' cartões, ' + tam.slice(0, 4).map((t) => t[0] + 'x' + t[1]).join(' ') + ')');
    await p.screenshot({ path: `${OUT}/${vp}-loja-miniaturas.png` });
    await p.evaluate(() => skipPause());
    await T(800);
    // rojão: sai na geladeira, atira 12 e evolui
    const roj = await p.evaluate(() => {
      const out = {};
      out.pool = /rojao/.test(updateBox.toString());
      giveWeapon('rojao', 'blue', 1);
      const pl = S.player, w = pl.ws[1];
      pl.cur = 1;
      out.mag = w.mag;
      return out;
    });
    ok(roj.pool, vp + ' rojão no sorteio da geladeira');
    ok(roj.mag === 12, vp + ' rojão com 12 tiros no pente (azul: ' + roj.mag + ')');
    const tiro = await p.evaluate(() => new Promise((res) => {
      const pl = S.player, m = M();
      S.zs = [];
      for (let i = 0; i < 4; i++) { try { spawnZ && spawnZ(); } catch (e) {} }
      const hp0 = S.zs.reduce((a, z) => a + z.hp, 0);
      S.input.fire = true;
      setTimeout(() => {
        const n = S.projs.filter((q) => q.k === 'fogo' || q.fogo).length;
        setTimeout(() => { S.input.fire = false; res({ n, mag: pl.ws[1].mag, parts: S.parts.length }); }, 1200);
      }, 350);
    }));
    ok(tiro.mag < 12, vp + ' rojão dispara (pente ' + tiro.mag + '/12, ' + tiro.n + ' no ar)');
    await p.screenshot({ path: `${OUT}/${vp}-rojao-fogos.png` });
    const evo = await p.evaluate(() => { const w = S.player.ws[1]; w.rk = 'gold'; const st = wst(w); return { mag: st.mag, dmg: Math.round(st.dmg) }; });
    ok(evo.mag === 16 && evo.dmg > 260, vp + ' rojão dourado: pente ' + evo.mag + ', dano ' + evo.dmg);
    const sub = await p.evaluate(() => new Promise((res) => { S.fogoSub = []; ROJAO.estouro(S.player.x + 120, S.player.y - 40, 300, '#ff3d8b', 46, 'gold', 0); res(S.fogoSub.length); }));
    ok(sub === 3, vp + ' estouro dourado solta ' + sub + ' estrelinhas');
    await T(500);
    await p.screenshot({ path: `${OUT}/${vp}-rojao-dourado.png` });
    // geladeira pronta com o rojão
    await p.evaluate(() => { const m = M(), pl = S.player; pl.ws[1] = null; giveWeapon('pistol', 'white', 1); pl.cur = 1; S.box.state = 'ready'; S.box.t = 0; S.box.w = 'rojao'; S.box.rk = 'blue'; pl.x = m.box.x + BOX_W / 2; pl.y = m.box.y; S.cam.x = clamp(pl.x - VW / 2, 0, Math.max(0, m.w - VW)); });
    await T(700);
    const gel = await p.evaluate(() => $('bAct').querySelector('.at b').textContent + ' [' + S.box.state + ' ' + JSON.stringify(actInfo(S.near)) + ' ' + S.mode + ' ' + $('bAct').classList + ']');
    ok(/ROJ/.test(gel), vp + ' geladeira mostra "' + gel + '"');
    await p.screenshot({ path: `${OUT}/${vp}-geladeira-rojao.png` });
    await ctx.close();
  }
  await b.close();
  console.log(bad ? bad + ' falha(s)' : 'tudo ok');
  process.exit(bad ? 1 : 0);
})();

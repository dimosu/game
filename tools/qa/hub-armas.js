// QA do hub de armas v29.44: XP por arma, acessórios no ARMÁRIO (liberam por nível, mudam arte e números), mesa em degraus.
// Uso: node tools/qa/hub-armas.js <pasta-saida> [index.html]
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
    await ctx.addInitScript(() => { try { const d = JSON.parse(localStorage.getItem('qz_save') || '{}'); d.created = 1; d.matches = 3; d.level = 8; d.tut = 1; d.coins = 5000; d.wxp = { rifle: 1600, smg: 200 }; localStorage.setItem('qz_save', JSON.stringify(d)); } catch (e) {} });
    await ctx.route('http://localhost/**', (r) => { const u = new URL(r.request().url()); if (u.pathname === '/' || u.pathname === '/index.html') return r.fulfill({ body: html, contentType: 'text/html' }); const f = path.join(path.dirname(HTML), decodeURIComponent(u.pathname)); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404 }); });
    await ctx.route(/supabase\.co/, (r) => r.abort());
    const p = await ctx.newPage();
    p.on('pageerror', (e) => { bad++; console.log(vp, 'ERR', e.message); });
    await p.goto('http://localhost/index.html');
    await p.waitForFunction(() => window.ARM && ARM.ok && typeof assetsReady !== 'undefined' && assetsReady, null, { timeout: 60000 });
    await T(1500);
    await p.evaluate(() => { try { TUT.on = 0; TUT.start = () => {}; } catch (e) {} UI.show('title'); });
    await T(400);
    const n = await p.evaluate(() => ({ ak: ARM.nivel('rifle'), smg: ARM.nivel('smg'), m4: ARM.nivel('m4'), w0: GUNS.rifle.w, sp0: WEAP.rifle.spread }));
    ok(n.ak === 5 && n.smg === 2 && n.m4 === 1, vp + ' níveis pelo XP salvo (AK ' + n.ak + ', MAC-10 ' + n.smg + ', M4 ' + n.m4 + ')');
    await p.click('#bArm');
    await T(600);
    await p.evaluate(() => { [...document.querySelectorAll('.arTab')].find((x) => /FUZIS/.test(x.textContent)).click(); });
    await T(200);
    await p.evaluate(() => document.querySelector('.arSeg[data-k="2"]').click());
    await T(300);
    await p.screenshot({ path: `${OUT}/${vp}-1-acessorios.png` });
    const bts = await p.evaluate(() => [...document.querySelectorAll('.arA')].map((x) => x.textContent));
    ok(bts.length === 2, vp + ' AK tem 2 acessórios: ' + bts.join(' | '));
    await p.evaluate(() => document.querySelectorAll('.arA').forEach((x) => x.click()));
    await T(400);
    await p.screenshot({ path: `${OUT}/${vp}-2-ak-com-acessorios.png` });
    const a = await p.evaluate(() => ({ eq: ARM.accEq('rifle'), w: GUNS.rifle.w, h: GUNS.rifle.h, sp: WEAP.rifle.spread, pi: WEAP.rifle.pierce, dmg: WEAP.rifle.dmg, muz: GUNS.rifle.muz, sil: ARM.silenciada('rifle') }));
    ok(a.eq.cano === 'silenciador' && a.eq.mira === 'luneta', vp + ' silenciador e luneta equipados');
    ok(a.w > n.w0 && a.h > 11 && a.sil, vp + ' arte da AK muda na mão (' + n.w0 + ' -> ' + a.w + 'x' + a.h + ' px, boca do cano ' + a.muz + ')');
    ok(Math.abs(a.sp - n.sp0 * 0.85 * 0.6) < 1e-6 && a.pi === 2 && Math.abs(a.dmg - 57) < 1e-6, vp + ' números mudam: espalhamento ' + n.sp0 + ' -> ' + a.sp.toFixed(4) + ', atravessa ' + a.pi + ', dano ' + a.dmg);
    // M4 nível 1: luneta trancada
    await p.evaluate(() => { [...document.querySelectorAll('.arW')].find((x) => /M4A1/.test(x.textContent)).click(); });
    await T(300);
    const m4 = await p.evaluate(() => { document.querySelectorAll('.arA')[0].click(); return { lock: document.querySelectorAll('.arA.lock').length, eq: Object.keys(ARM.accEq('m4')).length }; });
    ok(m4.lock === 2 && m4.eq === 0, vp + ' M4 nível 1: acessórios trancados');
    await p.screenshot({ path: `${OUT}/${vp}-3-m4-trancada.png` });
    await p.click('.arBack');
    await T(300);
    // partida: XP por kill e mesa em degraus
    await p.evaluate(() => { try { COOP.setWant(0); } catch (e) {} $('hud').classList.add('hidden'); roulette(); });
    await p.waitForFunction(() => S.mode === 'play', null, { timeout: 20000 });
    await T(1500);
    await p.evaluate(() => { for (const s of document.querySelectorAll('.screen')) s.classList.add('hidden'); giveWeapon('rifle', 'blue', 1); S.player.cur = 1; });
    await T(500);
    await p.screenshot({ path: `${OUT}/${vp}-4-partida-ak-acessorios.png` });
    await p.waitForFunction(() => S.zs.some((q) => q.state !== 'dead'), null, { timeout: 40000 }).catch(() => {});
    const x = await p.evaluate(() => {
      const x0 = ARM.xp('rifle');
      const z = S.zs.find((q) => q.state !== 'dead') || null;
      if (z) killZ(z, true, 'gun');
      return { x0, x1: ARM.xp('rifle'), z: !!z };
    });
    ok(x.z && x.x1 === x.x0 + 15, vp + ' matar com a AK dá XP (' + x.x0 + ' -> ' + x.x1 + (x.z ? '' : ', sem zumbi na tela') + ')');
    const mesa = await p.evaluate(() => {
      const r = [];
      S.player.cash = 50000;
      doInteract({ k: 'pap' }, 'edge', 0); // desde a v29.59 o 1º aperto só inspeciona
      for (let i = 0; i < 4; i++) { const w = curW(), rk = w.rk; doInteract({ k: 'pap' }, 'edge', 0); r.push(rk + '>' + curW().rk); }
      return { r, cash: S.player.cash };
    });
    ok(mesa.r.join(',') === 'blue>purple,purple>gold,gold>diamond,diamond>diamond' && mesa.cash === 50000 - 5000 - 12000 - 18000, vp + ' mesa evolui em degraus: ' + mesa.r.join(', ') + ' (sobrou R$' + mesa.cash + ')');
    await T(400);
    await p.screenshot({ path: `${OUT}/${vp}-5-mesa-diamante.png` });
    await ctx.close();
  }
  await b.close();
  console.log(bad ? bad + ' falha(s)' : 'tudo ok');
  process.exit(bad ? 1 : 0);
})();

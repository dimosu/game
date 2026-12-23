// QA v29.73: 9 armas novas (loja, mão, tiro, recarga, ARMÁRIO, skins, luneta), GLOCK nova e fuzis com a madeira da AK-74.
// Uso: node tools/qa/armas-novas.js <pasta-saida> [index.html]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'out', HTML = process.argv[3] || 'index.html';
fs.mkdirSync(OUT, { recursive: true });
const VPS = { pc: { width: 1366, height: 768 }, celular: { width: 844, height: 390 } };
const html = fs.readFileSync(HTML), RAIZ = path.dirname(path.resolve(HTML));
const FUZIS = ['fal', 'g3', 'ia2', 'galil', 'akcurta'], RIFLES = ['caca', 'mosquetao', 'papo', 'dragunov'], NOVAS = FUZIS.concat(RIFLES);
let bad = 0;
const ok = (c, m) => { console.log((c ? 'ok  ' : 'FALHA ') + m); if (!c) bad++; };
const T = (ms) => new Promise((r) => setTimeout(r, ms));
async function roda(b, vp) {
  const ctx = await b.newContext({ viewport: VPS[vp], deviceScaleFactor: 2, hasTouch: vp !== 'pc', isMobile: vp !== 'pc' });
  await ctx.addInitScript(() => { try { const d = JSON.parse(localStorage.getItem('qz_save') || '{}'); d.created = 1; d.matches = 3; d.level = 8; d.tut = 1; d.coins = 9000; d.wxp = { caca: 9000, fal: 9000 }; localStorage.setItem('qz_save', JSON.stringify(d)); } catch (e) {} });
  await ctx.route('http://localhost/**', (r) => { const u = new URL(r.request().url()); if (u.pathname === '/' || u.pathname === '/index.html') return r.fulfill({ body: html, contentType: 'text/html' }); const f = path.join(RAIZ, decodeURIComponent(u.pathname)); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' }); });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => { bad++; console.log(vp, 'ERR', e.message); });
  await p.goto('http://localhost/', { waitUntil: 'load' });
  await p.waitForFunction(() => window.ARM && ARM.ok && GUNS.fal, null, { timeout: 30000 });
  await T(1500);
  const base = await p.evaluate((N) => {
    const cores = (im) => { const d = im.getContext('2d').getImageData(0, 0, im.width, im.height).data, s = {}; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 40) s[[d[i], d[i + 1], d[i + 2]].join()] = 1; return s; };
    const bege = '147,123,95', ak = '196,95,81';
    return { faltam: N.filter((a) => !(WEAP[a] && GUNS[a] && GUNS[a].skin === 'padrao' && ARM.skins(a).filter((x) => !x.kit && !x.est && x.id !== 'padrao').length === 6 && ARM.skins(a).some((x) => x.kit) && MF_KIND[a])),
      fora: N.concat('glock').filter((a) => { const G = GUNS[a]; return [G.grip, G.muz].some((q) => q[0] < 0 || q[1] < 0 || q[0] >= G.w || q[1] >= G.h) || !G.set.has(G.muz.join()); }),
      fuzis: ARM.meta.classes.fuzis.armas.filter((a) => { const c = cores(ARM.corta(a + '.padrao')); return !c[ak] || c[bege]; }),
      glock: [GUNS.glock.w, GUNS.glock.h, !!cores(ARM.corta('glock.padrao'))['0,0,0']], loja: shopItems('primary').map((x) => x.id) };
  }, NOVAS);
  ok(!base.faltam.length, `${vp} as 9 com arte, 6 skins, kit e clarão ${base.faltam}`);
  ok(!base.fora.length, `${vp} mão e boca do cano em cima do desenho ${base.fora}`);
  ok(!base.fuzis.length, `${vp} todos os fuzis com a madeira da AK-74 e sem bege ${base.fuzis}`);
  ok(base.glock[0] === 16 && base.glock[1] === 13 && !base.glock[2], `${vp} GLOCK nova sem contorno preto (${base.glock})`);
  ok(NOVAS.every((a) => base.loja.includes(a)), `${vp} as 9 na loja`);
  // ARMÁRIO
  await p.evaluate(() => { try { TUT.on = 0; TUT.start = () => {}; } catch (e) {} UI.show('title'); ARM.abrir('title'); });
  await T(500);
  await p.screenshot({ path: `${OUT}/${vp}-armario-pistolas.png` });
  const aba = (t, a) => p.evaluate(([t, a]) => { [...document.querySelectorAll('.arTab')].find((x) => x.textContent === t).click(); const L = ARM.meta.classes[ARM.ui.cls].armas; document.querySelectorAll('.arW')[L.indexOf(a)].click(); document.querySelectorAll('.arW')[L.indexOf(a)].scrollIntoView({ block: 'center' }); }, [t, a]);
  await aba('PISTOLAS', 'glock'); await T(300); await p.screenshot({ path: `${OUT}/${vp}-armario-glock.png` });
  await aba('FUZIS', 'fal'); await T(300); await p.screenshot({ path: `${OUT}/${vp}-armario-fal.png` });
  await aba('PRECIS\xC3O', 'caca'); await T(300); await p.screenshot({ path: `${OUT}/${vp}-armario-caca.png` });
  await p.evaluate(() => { SAVE.d.wacc.caca = { mira: 'luneta' }; SAVE.d.wacc.fal = { mira: 'luneta', cano: 'silenciador' }; ARM.aplicar(); });
  const lun = await p.evaluate(() => [GUNS.caca.h, GUNS.fal.w, WEAP.caca.pierce]);
  ok(lun[0] > 13 && lun[1] > 57 && lun[2] === 3, `${vp} luneta e silenciador montam na arma (${lun})`);
  await p.evaluate(() => { ARM.repinta(); document.querySelector('.arSeg[data-k="2"]').click(); }); await T(300); await p.screenshot({ path: `${OUT}/${vp}-armario-caca-luneta.png` });
  const compra = await p.evaluate(() => { ARM.ui.arma = 'dragunov'; ARM.ui.kits = 0; ARM.ui.skin = 'lua-cheia'; ARM.repinta(); const c = SAVE.d.coins; document.querySelector('.arGo').click(); return [c - SAVE.d.coins, GUNS.dragunov.skin]; });
  ok(compra[0] === 1200 && compra[1] === 'lua-cheia', `${vp} compra e equipa skin da DRAGUNOV (${compra})`);
  await p.evaluate(() => { SAVE.d.weq = {}; SAVE.d.wacc = {}; ARM.aplicar(); ARM.fechar(); });
  // partida
  await p.evaluate(() => { try { COOP.setWant(0); } catch (e) {} $('hud').classList.add('hidden'); S.mi = 0; roulette(); });
  await p.waitForFunction(() => S.mode === 'play', null, { timeout: 20000 });
  await T(1500);
  await p.evaluate(() => { for (const s of document.querySelectorAll('.screen')) s.classList.add('hidden'); S.zs = []; S.spawnT = 999; S.player.hp = 1e6; });
  if (vp === 'pc') await p.mouse.move(1250, 480);
  for (const w of NOVAS.concat('glock')) {
    await p.evaluate((w) => { const g = w === 'glock'; S.zs = []; giveWeapon(w, 'blue', g ? 1 : 0); S.player.cur = S.player.ws.findIndex((x) => x && x.id === w); }, w);
    await T(250);
    await p.screenshot({ path: `${OUT}/${vp}-mao-${w}.png` });
    const m0 = await p.evaluate(() => { S.input.fire = true; return curW().mag; });
    await T(500);
    const r = await p.evaluate(() => { S.input.fire = false; const c = curW(); const mag = c.mag; S.player.relT = 0; reload(); return { id: c.id, mag, rel: S.player.relT, bolt: S.player.boltT }; });
    ok(r.id === w && r.mag < m0 && r.rel > 0, `${vp} ${w} atira (${m0} -> ${r.mag}) e recarrega`);
    if (w === 'dragunov') ok(!(r.bolt > 0), `${vp} dragunov não puxa ferrolho a cada tiro`);
    await T(200);
    await p.evaluate(() => { S.player.relT = 0; });
  }
  // loja da partida
  await p.evaluate(() => { S.zs = []; S.player.cash = 3000; S.player.ws[0] = null; S.player.cur = 1; S.buyPhase.active = true; S.buyPhase.t = 0; S.buyPhase.duration = 600; S.shopOpen = true; UI.shopOpen(); });
  await T(3000);
  await p.evaluate(() => { UI.shopTab = 'primary'; UI.shopSel = null; UI.shopRender(); });
  await T(400);
  await p.screenshot({ path: `${OUT}/${vp}-loja.png` });
  await p.evaluate(() => { const c = [...document.querySelectorAll('#shGrid .shCard')]; c[c.length - 1].scrollIntoView(); });
  await T(300);
  await p.screenshot({ path: `${OUT}/${vp}-loja-fim.png` });
  const cp = await p.evaluate(() => { S.player.cash = 5000; const it = shopItems('primary').find((i) => i.id === 'mosquetao'), pr = shopState(it).price; shopBuy(it); return [owns('mosquetao'), 5000 - S.player.cash, pr]; });
  ok(cp[0] && cp[1] === cp[2], `${vp} compra o MOSQUETÃO na partida por R$ ${cp[2]}`);
  await ctx.close();
}
(async () => {
  const b = await chromium.launch();
  await Promise.all(['pc', 'celular'].map((v) => roda(b, v)));
  await b.close();
  console.log(bad ? bad + ' falha(s)' : 'tudo ok');
  process.exit(bad ? 1 : 0);
})();

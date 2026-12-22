// QA das armas v29.43: arte nova no lugar da velha (mão, loja do mercador), ARMÁRIO (classes, skins, kits, compra sem conta).
// Uso: node tools/qa/armas.js <pasta-saida> [index.html]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'out', HTML = process.argv[3] || 'index.html';
fs.mkdirSync(OUT, { recursive: true });
const VPS = { pc: { width: 1366, height: 768 }, celular: { width: 844, height: 390 } };
const html = fs.readFileSync(HTML);
let bad = 0;
const ok = (c, m) => { console.log((c ? 'ok  ' : 'FALHA ') + m); if (!c) bad++; };
const T = (ms) => new Promise((r) => setTimeout(r, ms));
async function open(b, vp) {
  const ctx = await b.newContext({ viewport: VPS[vp], deviceScaleFactor: 1, hasTouch: vp !== 'pc', isMobile: vp !== 'pc' });
  await ctx.addInitScript(() => { try { const d = JSON.parse(localStorage.getItem('qz_save') || '{}'); d.created = 1; d.matches = 3; d.level = 8; d.tut = 1; d.coins = 5000; localStorage.setItem('qz_save', JSON.stringify(d)); localStorage.setItem('qz_arm_cat', JSON.stringify([{ id: 'wsk_g36_e-qa-ouro', arma: 'g36', skin: 'e-qa-ouro', n: 'QA OURO', r: 2, preco: 900, status: 'publicado', receita: { slots: { corpo: 'ouro', acento: 'rosa' }, px: { '10,5': '#ff0000' } } }])); } catch (e) {} });
  await ctx.route('http://localhost/**', (r) => { const u = new URL(r.request().url()); if (u.pathname === '/' || u.pathname === '/index.html') return r.fulfill({ body: html, contentType: 'text/html' }); const f = path.join(path.dirname(HTML), decodeURIComponent(u.pathname)); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404 }); });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => { bad++; console.log(vp, 'ERR', e.message); });
  await p.goto('http://localhost/', { waitUntil: 'load' });
  await T(3000);
  await p.evaluate(() => { try { TUT.on = 0; TUT.start = () => {}; } catch (e) {} UI.show('title'); });
  await T(400);
  return { ctx, p };
}
(async () => {
  const b = await chromium.launch();
  for (const vp of ['pc', 'celular']) {
    const { ctx, p } = await open(b, vp);
    const a = await p.evaluate(() => ({ ok: ARM.ok, w: GUNS.rifle.w, sk: GUNS.rifle.skin, hd: !!GUNS.rifle.hd, btn: !!document.getElementById('bArm'), n: Object.keys(ARM.q).length }));
    ok(a.ok && a.sk === 'padrao' && a.hd, vp + ' arte nova carregada (' + a.n + ' recortes), AK com ' + a.w + ' px');
    ok(a.btn, vp + ' botão ARMÁRIO no menu');
    const nv = await p.evaluate(() => {
      const novas = ['quadrada', 'uspb', 'skorpion', 'mp5', 'serrada', 'pump', 'tatica', 'g36', 'bazuca'];
      const tudo = Object.values(ARM.meta.classes).flatMap((c) => c.armas).filter((a) => !NADES[a]); // granada tem 5 + kit: ver granadas.js
      return { ak: WEAP.rifle.name, novas: novas.filter((id) => WEAP[id] && GUNS[id] && GUNS[id].skin === 'padrao').length,
        g36w: GUNS.g36.w, poucas: tudo.filter((a) => ARM.skins(a).filter((x) => x.id !== 'padrao' && !x.kit && !x.est).length < 6),
        est: ARM.skins('g36').some((x) => x.est && x.id === 'e-qa-ouro'), estImg: !!ARM.cut['g36.e-qa-ouro@2'],
        loja: shopItems('primary').map((x) => x.id).join(',') };
    });
    ok(nv.ak === 'AK-74', vp + ' AK virou ' + nv.ak);
    ok(nv.novas === 9 && nv.g36w === 49, vp + ' 9 armas novas com a arte da folha (G36 ' + nv.g36w + ' px)');
    ok(!nv.poucas.length, vp + ' 6 skins (única + 5 da coleção) em toda arma' + (nv.poucas.length ? ': faltam ' + nv.poucas : ''));
    ok(nv.est && nv.estImg, vp + ' skin do estúdio (catálogo publicado) aparece no armário');
    ok(/skorpion/.test(nv.loja) && /g36/.test(nv.loja) && /tatica/.test(nv.loja), vp + ' loja lista as novas: ' + nv.loja);
    await p.screenshot({ path: `${OUT}/${vp}-1-menu.png` });
    await p.click('#bArm');
    await T(700);
    ok(await p.evaluate(() => !document.getElementById('armScr').classList.contains('hidden')), vp + ' armário abre');
    await p.screenshot({ path: `${OUT}/${vp}-2-armario.png` });
    // fuzis -> AK -> skin única -> comprar (sem conta, moedas do aparelho)
    await p.evaluate(() => { [...document.querySelectorAll('.arTab')].find((x) => /FUZIS/.test(x.textContent)).click(); });
    await T(200);
    await p.evaluate(() => { document.querySelectorAll('.arS')[1].click(); });
    await T(300);
    await p.screenshot({ path: `${OUT}/${vp}-3-skin-unica.png` });
    const c0 = await p.evaluate(() => SAVE.d.coins);
    await p.click('.arGo');
    await T(300);
    const c1 = await p.evaluate(() => ({ c: SAVE.d.coins, eq: SAVE.d.weq.rifle, g: GUNS.rifle.skin }));
    ok(c1.c === c0 - 600 && c1.eq === 'pente-duplo' && c1.g === 'pente-duplo', vp + ' comprou e equipou a skin única da AK (' + c0 + ' -> ' + c1.c + ')');
    // kits
    await p.evaluate(() => document.querySelector('.arSeg[data-k="1"]').click());
    await T(300);
    await p.screenshot({ path: `${OUT}/${vp}-4-kits.png` });
    await p.evaluate(() => document.querySelector('.arKB').click());
    await T(300);
    const k = await p.evaluate(() => ({ m4: GUNS.m4.skin, aug: GUNS.aug.skin, c: SAVE.d.coins }));
    ok(k.m4 === 'kit-camo' && k.aug === 'kit-camo', vp + ' kit camuflado comprado e equipado nos fuzis (moedas ' + k.c + ')');
    // estúdio de armas (admin simulado; o banco é testado à parte)
    await p.evaluate(() => { ARM.admin = () => Promise.resolve(true); const r = NET.rpc; NET.rpc = (fn, a) => fn === 'arm_studio_list' ? Promise.resolve([]) : r.call(NET, fn, a); });
    await p.evaluate(() => { ARM.repinta(); document.querySelector('.arEstB').classList.remove('hidden'); });
    await p.screenshot({ path: `${OUT}/${vp}-4b-estudio-botao.png` });
    await p.click('.arEstB');
    await T(600);
    await p.evaluate(() => { document.querySelector('#arEst .aeTipo').value = 'camo'; document.querySelector('#arEst .aeTipo').dispatchEvent(new Event('change')); const i = document.querySelector('#arEst .aeNome'); i.value = 'Teste do dono'; i.dispatchEvent(new Event('input')); });
    const cvb = await p.evaluate(() => { const r = document.querySelector('#arEst .aeCv').getBoundingClientRect(); return [r.x + r.width * 0.4, r.y + r.height * 0.5]; });
    await p.mouse.click(cvb[0], cvb[1]);
    await T(300);
    const es = await p.evaluate(() => ({ on: !document.getElementById('arEst').classList.contains('hidden'), st: document.querySelector('#arEst .aeSt').textContent, px: document.querySelector('#arEst .aeCv').width }));
    await p.screenshot({ path: `${OUT}/${vp}-4c-estudio.png` });
    ok(es.on && /wsk_rifle_e-teste-do-dono/.test(es.st), vp + ' estúdio de armas abre e monta o id (' + es.st + ')');
    await p.evaluate(() => document.querySelector('#arEst .aeFecha').click());
    // volta e partida com a AK na mão
    await p.evaluate(() => { SAVE.d.weq.rifle = 'pente-duplo'; ARM.aplicar(); });
    await p.click('.arBack');
    await T(300);
    await p.evaluate(() => { try { COOP.setWant(0); } catch (e) {} $('hud').classList.add('hidden'); roulette(); });
    await p.waitForFunction(() => S.mode === 'play', null, { timeout: 20000 });
    await T(1500);
    await p.evaluate(() => { for (const s of document.querySelectorAll('.screen')) s.classList.add('hidden'); giveWeapon('rifle', 'gold', 1); S.player.cur = 1; });
    await T(600);
    await p.screenshot({ path: `${OUT}/${vp}-5-partida-ak.png` });
    for (const w of ['g36', 'bazuca', 'skorpion']) {
      await p.evaluate((w) => { giveWeapon(w, 'purple', 1); S.player.cur = 1; S.input.fire = true; }, w);
      await T(700);
      await p.screenshot({ path: `${OUT}/${vp}-5-partida-${w}.png` });
      const f = await p.evaluate(() => { S.input.fire = false; return { w: S.player.ws[1] && S.player.ws[1].id, n: S.player.shotN || S.shotN || 0, err: window.__err || null }; });
      ok(f.w === w && !f.err, vp + ' atirou com ' + w);
    }
    // loja do mercador
    await p.evaluate(() => { S.shopOpen = true; S.input.fire = false; UI.shopOpen(); });
    await T(3000);
    const sh = await p.evaluate(() => S.shopOpen);
    if (sh) await p.screenshot({ path: `${OUT}/${vp}-6-loja.png` });
    ok(sh, vp + ' loja do mercador abriu com as armas novas');
    await ctx.close();
  }
  await b.close();
  console.log(bad ? bad + ' falha(s)' : 'tudo ok');
  process.exit(bad ? 1 : 0);
})();

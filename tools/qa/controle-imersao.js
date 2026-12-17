// QA do controle imersivo (v29.40): vibração por evento, HUD com os botões, ícones Xbox, AJUSTES > Controle, □ levanta parceiro.
// O controle é falso (navigator.getGamepads trocado) e o vibrationActuator grava cada tremida pedida.
// Uso: node tools/qa/controle-imersao.js <pasta-saida> [index.html]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'out', HTML = process.argv[3] || 'index.html';
fs.mkdirSync(OUT, { recursive: true });
const VPS = { pc: { width: 1366, height: 768 }, celular: { width: 844, height: 390 } };
const html = fs.readFileSync(HTML);
let bad = 0;
const ok = (c, m) => { console.log((c ? 'ok  ' : 'FALHA ') + m); if (!c) bad++; };
const T = (ms) => new Promise((r) => setTimeout(r, ms));
const PADS = { ps: 'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)', xb: 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)' };
async function open(b, vp, kind) {
  const ctx = await b.newContext({ viewport: VPS[vp], deviceScaleFactor: 1, hasTouch: vp !== 'pc', isMobile: vp !== 'pc' });
  await ctx.addInitScript((id) => {
    try { const d = JSON.parse(localStorage.getItem('qz_save') || '{}'); d.created = 1; d.matches = 3; d.level = 8; d.tut = 1; localStorage.setItem('qz_save', JSON.stringify(d)); } catch (e) {}
    window.__fx = [];
    const pad = { id, index: 0, connected: true, mapping: 'standard', timestamp: 0,
      buttons: Array.from({ length: 18 }, () => ({ pressed: false, touched: false, value: 0 })), axes: [0, 0, 0, 0],
      vibrationActuator: { type: 'dual-rumble', effects: /045e/.test(id) ? ['dual-rumble', 'trigger-rumble'] : ['dual-rumble'], playEffect(t, p) { window.__fx.push([t, p]); return Promise.resolve('complete'); }, reset() { return Promise.resolve(); } } };
    window.__pad = pad; window.__padOn = false;
    navigator.getGamepads = () => [window.__padOn ? pad : null, null, null, null];
    window.__btn = (n, v) => { pad.buttons[n] = { pressed: !!v, touched: !!v, value: v ? 1 : 0 }; };
  }, PADS[kind]);
  await ctx.route('http://localhost/**', (r) => { const u = new URL(r.request().url()); if (u.pathname === '/' || u.pathname === '/index.html') return r.fulfill({ body: html, contentType: 'text/html' }); const f = path.join(path.dirname(HTML), u.pathname); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404 }); });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => { bad++; console.log(vp, kind, 'ERR', e.message); });
  p.on('console', (m) => { if (/gp imersão/.test(m.text())) { bad++; console.log(vp, kind, 'CONSOLE', m.text()); } });
  const tap = async (n, hold = 90) => { await p.evaluate((n) => __btn(n, 1), n); await T(hold); await p.evaluate((n) => __btn(n, 0), n); await T(160); };
  await p.goto('http://localhost/', { waitUntil: 'load' });
  await T(2500);
  await p.evaluate(() => { try { TUT.on = 0; TUT.start = () => {}; } catch (e) {} UI.show('title'); });
  await p.evaluate(() => { window.__padOn = true; dispatchEvent(new Event('gamepadconnected')); });
  await tap(13);
  return { ctx, p, tap };
}
async function match(p, tap) {
  await p.evaluate(() => { try { COOP.setWant(0); } catch (e) {} $('hud').classList.add('hidden'); roulette(); });
  await p.waitForFunction(() => S.mode === 'play', null, { timeout: 20000 });
  await T(1500);
  await p.evaluate(() => { for (const s of document.querySelectorAll('.screen')) s.classList.add('hidden'); });
  await T(300);
}
const names = (p) => p.evaluate(() => GPAD.rumbleLog.map((r) => r.name));
(async () => {
  const b = await chromium.launch();
  for (const vp of ['pc', 'celular']) {
    const { ctx, p, tap } = await open(b, vp, 'ps');
    await match(p, tap);
    // fase de compra: △ LOJA aceso e dica do OPTIONS
    const h0 = await p.evaluate(() => ({ vis: !$('gpHud').classList.contains('hidden'), n: document.querySelectorAll('#gpHud .gk').length, hint: getComputedStyle($('gpHint')).display, buy: !!(S.buyPhase && S.buyPhase.active), tri: $('gpHud').querySelector('[data-k=TRI]').textContent, tip: $('gpHud').querySelector('.tip').textContent }));
    ok(h0.vis && h0.n === 10, vp + ' HUD de botões na tela com 10 botões');
    ok(h0.hint === 'none', vp + ' legenda grande de baixo some (não cobre mais a vida e as armas)');
    if (h0.buy) ok(/LOJA/.test(h0.tri) && /COMEÇA A ONDA/.test(h0.tip), vp + ' na compra: △ LOJA e OPTIONS COMEÇA A ONDA');
    await p.screenshot({ path: `${OUT}/${vp}-1-hud-compra.png` });
    await tap(9); await T(200);
    await p.evaluate(() => { if (S.mode === 'pause') $('bResume').click(); });
    await T(300);
    // tiro com R2
    await p.evaluate(() => { GPAD.rumbleLog.length = 0; __fx.length = 0; __pad.axes[2] = 1; __btn(7, 1); });
    await T(500);
    await p.evaluate(() => { __btn(7, 0); __pad.axes[2] = 0; });
    let n = await names(p);
    ok(n.some((x) => /^tiro:/.test(x)), vp + ' R2 atira e treme: ' + n.filter((x) => /^tiro/.test(x))[0]);
    ok(await p.evaluate(() => __fx.some(([t, q]) => t === 'dual-rumble' && q.duration > 0 && q.strongMagnitude >= 0)), vp + ' pediu dual-rumble ao controle');
    // dano
    await p.evaluate(() => { GPAD.rumbleLog.length = 0; S.player.iT = 0; hurtPlayer(30); });
    await T(120);
    n = await names(p);
    ok(n.includes('dano'), vp + ' levar dano treme');
    // explosão perto e longe
    await p.evaluate(() => { GPAD.rumbleLog.length = 0; const q = S.player; q.iT = 9; explode(q.x + 40, q.y - 10, 60, 0); });
    await T(150);
    const ex = await p.evaluate(() => GPAD.rumbleLog.find((r) => r.name === 'explosao'));
    ok(!!ex && ex.strong > 0.5, vp + ' explosão perto treme forte: ' + JSON.stringify(ex));
    await T(800);
    await p.evaluate(() => { GPAD.rumbleLog.length = 0; const q = S.player; explode(q.x + 3000, q.y, 60, 0); });
    await T(150);
    ok(!(await names(p)).includes('explosao'), vp + ' explosão longe não treme');
    // pouca bala: R1 acende
    await p.evaluate(() => { const w = curW(); w.mag = 1; w.res = Math.max(w.res, 10); });
    await T(200);
    ok(await p.evaluate(() => $('gpHud').querySelector('[data-k=R1]').classList.contains('hot')), vp + ' pouca bala: R1 RECARGA acende');
    // pouca vida: coração batendo e seringa acesa
    await p.evaluate(() => { GPAD.rumbleLog.length = 0; S.player.iT = 9; S.player.hp = Math.round(S.player.maxHp * 0.12); S.player.syr = 1; S.player.syrCd = 0; });
    await T(1700);
    n = await names(p);
    ok(n.filter((x) => x === 'coracao').length >= 3, vp + ' pouca vida: coração batendo no controle (' + n.filter((x) => x === 'coracao').length + ' batidas)');
    const sy = await p.evaluate(() => $('gpHud').querySelector('[data-k=UP]').className);
    ok(/hot/.test(sy), vp + ' pouca vida com seringa: ↑ SERINGA acende');
    // apertar mostra o botão afundando
    await p.evaluate(() => __btn(0, 1)); await T(120);
    ok(await p.evaluate(() => $('gpHud').querySelector('[data-k=X]').classList.contains('press')), vp + ' apertar ✕ afunda o botão no HUD');
    await p.screenshot({ path: `${OUT}/${vp}-2-hud-partida.png` });
    await p.evaluate(() => __btn(0, 0));
    await p.evaluate(() => { S.player.hp = S.player.maxHp; });
    // quando precisa: depois do começo fica apagadinho
    await p.evaluate(() => { GPAD.hudUntil = 0; const w = curW(); w.mag = 99; });
    await T(200);
    ok(await p.evaluate(() => $('gpHud').classList.contains('gpDim')), vp + ' "quando precisa": depois do começo o HUD fica apagadinho');
    const ov = await p.evaluate(() => { const a = $('gpHud').getBoundingClientRect(), s = [...document.querySelectorAll('#strip .slots, #hp, #pauseBtn')].map((e) => e.getBoundingClientRect().top); return { b: Math.round(a.bottom), s: Math.round(Math.min(...s)), cls: document.body.className }; });
    ok(ov.b <= ov.s + 2, vp + ' HUD de botões fica acima da barra de vida/armas (' + JSON.stringify(ov) + ')');
    await p.screenshot({ path: `${OUT}/${vp}-3-hud-apagadinho.png` });
    // □ segurado levanta parceiro (S.revNear imitado)
    const rv = await p.evaluate(async () => {
      const fake = { name: 'Parceiro', down: 20, rev: 0, revNeed: 3, x: S.player.x + 10, y: S.player.y, hp: 0, maxHp: 150 };
      const d0 = Object.getOwnPropertyDescriptor(S, 'revNear');
      Object.defineProperty(S, 'revNear', { configurable: true, get: () => fake, set() {} });
      const oRev = COOP.revStep; let calls = 0; COOP.revStep = () => { calls++; };
      __btn(2, 1);
      await new Promise((r) => setTimeout(r, 300));
      const out = { rev: S.input.rev, calls, lab: $('gpHud').querySelector('[data-k=SQ]').textContent };
      __btn(2, 0);
      await new Promise((r) => setTimeout(r, 100));
      COOP.revStep = oRev;
      delete S.revNear; if (d0) Object.defineProperty(S, 'revNear', d0); else S.revNear = null;
      return out;
    });
    ok(rv.rev && /LEVANTA/.test(rv.lab), vp + ' segurar □ perto do parceiro caído levanta (rev=' + rv.rev + ', ' + rv.calls + ' passos, "' + rv.lab + '")');
    // AJUSTES > Controle: desligar a vibração
    await p.evaluate(() => { S.mode = 'pause'; UI.show('pause'); });
    await T(200);
    await p.evaluate(() => { UI.show('settings'); });
    await T(500);
    const se = await p.evaluate(() => !!document.querySelector('#settings #gpSet .seg[data-o=vib] button.on'));
    ok(se, vp + ' AJUSTES tem a parte Controle (vibração, botões na tela, ícones)');
    await p.evaluate(() => { const e = $('gpSet'); e.scrollIntoView({ block: 'center' }); });
    await T(200);
    await p.screenshot({ path: `${OUT}/${vp}-4-ajustes-controle.png` });
    await p.evaluate(() => document.querySelector('#gpSet .seg[data-o=vib] button[data-v=off]').click());
    ok(await p.evaluate(() => JSON.parse(localStorage.getItem('qz_gp')).vib === 'off'), vp + ' escolha da vibração fica salva');
    await p.evaluate(() => { GPAD.rumbleLog.length = 0; GPAD.rumble('x', 100, 1, 1); });
    ok((await names(p)).length === 0, vp + ' vibração desligada: não treme');
    await p.evaluate(() => document.querySelector('#gpSet .seg[data-o=hud] button[data-v=off]').click());
    await p.evaluate(() => { UI.show('pause'); $('bResume').click(); });
    await T(400);
    ok(await p.evaluate(() => $('gpHud').classList.contains('hidden') && !document.body.classList.contains('gpHudOn')), vp + ' "Esconder": HUD de botões some e volta a legenda antiga');
    await ctx.close();
  }
  // Xbox: ícones A B X Y / LB RB, gatilho R2 treme
  {
    const { ctx, p, tap } = await open(b, 'pc', 'xb');
    await match(p, tap);
    await tap(9); await T(200);
    await p.evaluate(() => { if (S.mode === 'pause') $('bResume').click(); });
    await T(400);
    const x = await p.evaluate(() => ({ xb: document.body.classList.contains('gpXb'), t: [...document.querySelectorAll('#gpHud .gpB')].map((e) => e.textContent).join(' ') }));
    ok(x.xb && /\bA\b/.test(x.t) && /\bRT\b/.test(x.t) && /\bLB\b/.test(x.t) && !/✕/.test(x.t), 'xbox: ícones viram A B X Y / LB RB LT RT: ' + x.t);
    await p.evaluate(() => { __fx.length = 0; __pad.axes[2] = 1; __btn(7, 1); });
    await T(400);
    await p.evaluate(() => { __btn(7, 0); __pad.axes[2] = 0; });
    ok(await p.evaluate(() => __fx.some(([t, q]) => t === 'trigger-rumble' && q.rightTrigger > 0)), 'xbox: tiro treme o gatilho RT');
    await p.screenshot({ path: `${OUT}/pc-5-xbox.png` });
    // segurar VIEW abre o Okia
    await p.evaluate(() => __btn(8, 1)); await T(900); await p.evaluate(() => __btn(8, 0)); await T(200);
    ok(await p.evaluate(() => !$('phone').classList.contains('hidden')), 'xbox: segurar VIEW abre o Okia');
    await p.evaluate(() => { try { UI.phoneClose(); } catch (e) {} S.mode = 'pause'; UI.show('pause'); });
    await T(400);
    await p.screenshot({ path: `${OUT}/pc-6-xbox-pausa.png` });
    await ctx.close();
  }
  await b.close();
  console.log(bad ? 'FALHAS: ' + bad : 'TUDO OK');
  process.exit(bad ? 1 : 0);
})();

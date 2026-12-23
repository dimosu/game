// QA v29.66: granadas novas (loja da partida, HUD, física, dano, skins no ARMÁRIO), em PC e celular.
// Uso: node tools/qa/granadas.js <pasta-saida> [index.html] [--so=pc|celular]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'out', HTML = process.argv[3] || 'index.html', SO = (process.argv.find((a) => a.startsWith('--so=')) || '').slice(5);
fs.mkdirSync(OUT, { recursive: true });
const VPS = { pc: { width: 1366, height: 768 }, celular: { width: 844, height: 390 } };
const html = fs.readFileSync(HTML);
let bad = 0;
const ok = (c, m) => { console.log((c ? 'ok  ' : 'FALHA ') + m); if (!c) bad++; };
const T = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch();
  for (const vp of SO ? [SO] : ['pc', 'celular']) {
    const ctx = await b.newContext({ viewport: VPS[vp], deviceScaleFactor: 2, hasTouch: vp !== 'pc', isMobile: vp !== 'pc' });
    await ctx.addInitScript(() => { try { if (localStorage.getItem('qz_save')) return; localStorage.setItem('qz_save', JSON.stringify({ created: 1, matches: 3, level: 8, tut: 1, coins: 5000, won: { adega: 1 } })); } catch (e) {} });
    await ctx.route('http://localhost/**', (r) => { const u = new URL(r.request().url()); if (u.pathname === '/' || u.pathname === '/index.html') return r.fulfill({ body: html, contentType: 'text/html' }); const f = path.join(path.dirname(path.resolve(HTML)), decodeURIComponent(u.pathname)); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' }); });
    const p = await ctx.newPage(), foto = (n) => p.screenshot({ path: `${OUT}/${vp}-${n}.png` });
    p.on('pageerror', (e) => { bad++; console.log(vp, 'ERR', e.message, (e.stack || '').split('\n')[1]); });
    await p.goto('http://localhost/', { waitUntil: 'load' });
    await T(3000);
    // ---------- ARMÁRIO ----------
    await p.evaluate(() => { try { TUT.on = 0; TUT.start = () => {}; } catch (e) {} try { COOP.setWant(0); } catch (e) {} UI.show('title'); ARM.abrir('title'); });
    await T(400);
    ok(await p.evaluate(() => { const t = [...document.querySelectorAll('.arTab')].find((x) => x.textContent === 'GRANADAS'); if (t) t.click(); return !!t; }), vp + ' aba GRANADAS no armário');
    await T(300);
    const ar = await p.evaluate(() => ({ armas: document.querySelectorAll('.arW').length, skins: document.querySelectorAll('.arS').length }));
    ok(ar.armas === 5 && ar.skins === 7, vp + ' 5 granadas, 7 visuais cada (' + JSON.stringify(ar) + ')');
    await foto('1-armario');
    const compra = await p.evaluate(() => { document.querySelectorAll('.arS')[1].click(); const c0 = SAVE.d.coins; document.querySelector('.arGo').click(); return { gasto: c0 - SAVE.d.coins, eq: ARM.eq('frag') }; });
    ok(compra.gasto === 1200 && compra.eq === 'de-feira', vp + ' compra e equipa skin ' + JSON.stringify(compra));
    await p.evaluate(() => document.querySelectorAll('.arW')[2].click());
    await p.evaluate(() => document.querySelectorAll('.arS')[1].click());
    await T(300);
    await foto('2-armario-skin');
    await p.evaluate(() => document.querySelectorAll('.arSeg')[1].click());
    await T(300);
    await foto('3-armario-kit');
    const kit = await p.evaluate(() => { const c0 = SAVE.d.coins; document.querySelector('.arKB').click(); const r = { gasto: c0 - SAVE.d.coins, eq: GRAN.IDS.map(ARM.eq) }; SAVE.d.weq.frag = 'de-feira'; ARM.aplicar(); return r; });
    ok(kit.gasto === 1000 && kit.eq.every((e) => e === 'kit-sao-joao'), vp + ' kit compra e equipa nas 5 ' + JSON.stringify(kit));
    // ---------- partida ----------
    await p.evaluate(() => { ARM.fechar(); $('hud').classList.add('hidden'); roulette(); });
    await p.waitForFunction(() => S.mode === 'play', null, { timeout: 20000 });
    await T(1500);
    await p.evaluate(() => { for (const s of document.querySelectorAll('.screen')) s.classList.add('hidden'); S.input.fire = false; S.buyPhase.active = true; S.buyPhase.t = 0; S.buyPhase.duration = 300; S.player.cash = 30000; S.shopOpen = true; UI.shopOpen(); });
    await T(2000);
    await p.evaluate(() => { UI.shopTab = 'throw'; UI.shopSel = null; UI.shopRender(); });
    const loja = await p.evaluate(() => { const l = shopItems('throw'); for (const it of l) for (let i = 0; i < 9; i++) shopBuy(it); UI.shopSel = l[4]; UI.shopRender(); return { n: l.map((i) => i.name), tem: Object.assign({}, S.player.nades) }; });
    ok(loja.n.length === 5 && Object.values(loja.tem).join() === '3,2,3,2,2', vp + ' loja vende as 5 e para no limite ' + JSON.stringify(loja));
    await T(400);
    await foto('4-loja');
    await p.evaluate(() => { S.shopOpen = false; UI.shopClose(() => {}); });
    await T(1800);
    await p.evaluate(() => { for (const s of document.querySelectorAll('.screen')) s.classList.add('hidden'); });
    await foto('5-hud');
    const troca = await p.evaluate(() => { const l = []; for (let i = 0; i < 5; i++) { GRAN.prox(); l.push(S.player.nadeSel); } return l; });
    ok(new Set(troca).size === 5, vp + ' troca passa pelas 5 ' + troca);
    // zumbi parado na frente para medir cada uma
    await p.evaluate(() => {
      window.__alvo = (dx, hp, cola) => { for (const z of S.zs) z.state = 'dead'; S.zs.length = 0; S.nades.length = 0; S.fires.length = 0; spawnZombie({ x: S.player.x + dx, y: S.player.y, kind: 'hole' }, 'in', 'ze'); const z = S.zs[S.zs.length - 1]; const pl = S.player; Object.assign(z, { emerge: 0, state: 'in', hp, maxHp: hp, armor: 0, boss: 0 }); window.__z = z; window.__hp = hp; clearInterval(window.__pin); window.__pin = setInterval(() => { if (z.state !== 'dead') { z.state = 'in'; const q = cola && S.nades.find((o) => o.k !== 'filha'); if (q) z.qx = q.x + 10; z.x = z.qx || pl.x + dx; z.y = z.gy = pl.y; z.vx = 0; } pl.hp = pl.maxHp; }, 5); return !!z; };
      window.__joga = (k, a) => { const pl = S.player; pl.nades[k] = 1; pl.nadeSel = k; pl.melT = 0; pl.aim = a; pl.face = 1; GRAN.joga(); window.__b0 = S.booms.length; };
    });
    const ini = await p.evaluate(() => { const pl = S.player; pl.face = 1; return [pl.x, pl.y]; });
    for (const [k, dx, a, tempo, min, max] of [['frag', 130, -0.1, 2300, 150, 520], ['molotov', 140, 0, 3000, 120, 600], ['quica', 110, 0, 1200, 200, 460], ['termica', 90, 0, 7600, 1800, 2100], ['cacho', 130, -0.1, 3400, 200, 1400]]) {
      await p.evaluate(([dx, c]) => __alvo(dx, 1e6, c), [dx, /frag|molotov|cacho/.test(k)]) // as que não procuram zumbi: ele fica onde ela cai
     ;
      await T(150);
      await p.evaluate(([k, a]) => __joga(k, a), [k, a]);
      await T(180);
      await foto('6-' + k + '-voando');
      await T(k === 'frag' ? 1520 : k === 'cacho' ? 1300 : k === 'termica' ? 900 : 420);
      await foto('7-' + k + '-efeito');
      if (k === 'cacho') { await T(650); await foto('7-cacho-bombinhas'); }
      await T(tempo);
      const r = await p.evaluate(() => ({ dano: Math.round(__hp - __z.hp), resta: S.nades.length }));
      ok(r.dano >= min && r.dano <= max && r.resta === 0, vp + ' ' + k + ' tira ' + r.dano + ' de um zumbi parado (esperado ' + min + ' a ' + max + '), sobra no chão ' + r.resta);
    }
    // térmica: o zumbi morre e ela cai e segue queimando
    await p.evaluate(() => { __alvo(90, 200); }); await T(100);
    await p.evaluate(() => __joga('termica', 0)); await T(1800);
    const cai = await p.evaluate(() => { const q = S.nades[0]; return q && { arde: q.arde, z: !!q.z, y: Math.round(q.y - S.player.y), morto: __z.state }; });
    ok(cai && cai.morto === 'dead' && !cai.z && Math.abs(cai.y) < 3, vp + ' térmica cai quando o zumbi morre ' + JSON.stringify(cai));
    await p.evaluate(() => { clearInterval(__pin); S.nades.length = 0; S.player.nades = { frag: 0, molotov: 0, quica: 0, termica: 0, cacho: 0 }; takePow({ k: 'max' }); });
    ok(await p.evaluate(() => S.player.nades.frag === 1), vp + ' MUNIÇÃO CHEIA dá 1 abacaxi');
    if (vp === 'celular') { // toque: JOGAR e trocar
      await p.evaluate(() => { S.input.touch = true; S.player.nades = { frag: 1, molotov: 0, quica: 1, termica: 0, cacho: 0 }; S.player.nadeSel = 'frag'; });
      await T(300);
      await p.tap('#nadeChip'); await T(200);
      ok(await p.evaluate(() => S.player.nadeSel === 'quica'), 'celular toque na fileira troca');
      await p.tap('#bNade'); await T(200);
      ok(await p.evaluate(() => S.player.nades.quica === 0 && S.player.nadeSel === 'frag'), 'celular botão joga e passa para a que sobrou');
    } else {
      await p.evaluate(() => { S.player.nades = { frag: 1, molotov: 0, quica: 1, termica: 0, cacho: 0 }; S.player.nadeSel = 'frag'; });
      await p.keyboard.press('h'); await T(100);
      ok(await p.evaluate(() => S.player.nadeSel === 'quica'), 'pc tecla H troca');
      await p.keyboard.press('g'); await T(150);
      ok(await p.evaluate(() => S.player.nades.quica === 0), 'pc tecla G joga');
      // controle: toque no L1 joga, segurar troca sem jogar
      await p.evaluate(() => { const bt = Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })); window.__pad = { index: 0, connected: true, id: 'DualSense (Vendor: 054c)', mapping: 'standard', axes: [0, 0, 0, 0], buttons: bt }; navigator.getGamepads = () => [__pad]; dispatchEvent(new Event('gamepadconnected')); S.player.nades = { frag: 2, molotov: 0, quica: 2, termica: 0, cacho: 0 }; S.player.nadeSel = 'frag'; });
      const l1 = (v) => p.evaluate((v) => { __pad.buttons[4] = { pressed: !!v, value: v }; }, v);
      await l1(1); await T(700); await l1(0); await T(200);
      const g1 = await p.evaluate(() => [S.player.nadeSel, S.player.nades.frag + S.player.nades.quica]);
      await l1(1); await T(100); await l1(0); await T(200);
      const g2 = await p.evaluate(() => S.player.nades.frag + S.player.nades.quica);
      ok(g1[0] === 'quica' && g1[1] === 4 && g2 === 3, 'controle: segurar L1 troca, toque joga ' + g1 + ' / ' + g2);
    }
    await ctx.close();
  }
  await b.close();
  console.log(bad ? bad + ' FALHAS' : 'TUDO OK');
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });

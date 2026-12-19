// Prints e conferência do estúdio de pixel v2 (v29.31) e da LOJA DO DIA, no PC e no celular deitado.
// O servidor é imitado com as regras de v29_29_estudio.sql + v29_31_loja_dia.sql (admin, rascunho, publicar, sorteio do dia);
// nada sai da máquina. Uso: node tools/qa/estudio.js <pasta-saida> [index.html]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'out', HTML = process.argv[3] || 'index.html';
fs.mkdirSync(OUT, { recursive: true });
const VPS = { pc: { width: 1366, height: 768 }, celular: { width: 844, height: 390 } };
const html = fs.readFileSync(HTML);
let bad = 0;
const ok = (c, m) => { console.log((c ? 'ok  ' : 'FALHA ') + m); if (!c) bad++; };
(async () => {
  const b = await chromium.launch();
  for (const [vp, size] of Object.entries(VPS)) {
    const ctx = await b.newContext({ viewport: size, deviceScaleFactor: vp === 'pc' ? 1 : 2, hasTouch: vp !== 'pc', isMobile: vp !== 'pc', acceptDownloads: true });
    await ctx.addInitScript(() => { try { if (!sessionStorage.getItem('qa1')) { sessionStorage.setItem('qa1', 1); localStorage.removeItem('qz_shop_day'); } const d = JSON.parse(localStorage.getItem('qz_save') || '{}'); d.created = 1; d.matches = 3; d.level = 8; d.coins = 5000; localStorage.setItem('qz_save', JSON.stringify(d)); } catch (e) {} });
    await ctx.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.hostname !== 'localhost') return r.abort(); if (u.pathname === '/' || u.pathname === '/index.html') return r.fulfill({ body: html, contentType: 'text/html' }); const f = path.join(path.dirname(HTML), decodeURIComponent(u.pathname)); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404 }); });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => { bad++; console.log(vp, 'ERR', e.message); });
    p.on('dialog', (d) => d.accept());
    await p.goto('http://localhost/', { waitUntil: 'load' });
    await p.waitForTimeout(2500);
    const setup = (admin) => p.evaluate((admin) => {
      Object.defineProperty(NET, 'logged', { get: () => true, configurable: true });
      NET.st.profile = { id: 'x', name: 'Teste' }; NET.st.name = 'Teste';
      try { ECO.refresh = () => Promise.resolve(null); } catch (e) {}
      const S = window.__srv = window.__srv || { items: {}, calls: [], cfg: { active: true, per_type: 10, salt: 0 }, pin: {}, sale: null };
      const DIM = { hat: [28, 28], face: [28, 28], back: [56, 56], front: [56, 56], chest: [24, 24], legs: [8, 26], feet: [12, 9] };
      const J = (o) => JSON.parse(JSON.stringify(o));
      // à venda por moedas = itens com preço no cliente (o banco tem o mesmo em coin_prices)
      if (!S.sale) { S.sale = {}; for (const k in LOOK.ITEMS) if (LOOK.ITEMS[k].price > 0 && !LOOK.ITEMS[k].unlock) S.sale[k] = LOOK.ITEMS[k].price; }
      const hsh = (s) => { let x = 2166136261; for (let i = 0; i < s.length; i++) x = Math.imul(x ^ s.charCodeAt(i), 16777619); return x >>> 0; };
      const all = () => Object.keys(LOOK.ITEMS).filter((k) => !/^st__/.test(k)).map((k) => ({ id: k, slot: LOOK.ITEMS[k].slot, price: S.sale[k] || 0, sale: !!S.sale[k], pin: S.pin[k] || null }));
      const today = () => { const out = []; ['head', 'chest', 'legs', 'feet', 'acc'].forEach((t) => { const l = all().filter((o) => o.slot === t && o.sale && o.pin !== 'fora'); l.sort((a, b) => (b.pin === 'fixo') - (a.pin === 'fixo') || hsh('d:' + S.cfg.salt + ':' + a.id) - hsh('d:' + S.cfg.salt + ':' + b.id)); out.push(...l.slice(0, S.cfg.per_type)); }); return out; };
      const next = new Date(Date.now() + 5 * 3600e3 + 12 * 60e3).toISOString();
      const shopToday = () => ({ active: S.cfg.active, per_type: S.cfg.per_type, day: '2026-12-13', next_at: next, now: new Date().toISOString(), items: S.cfg.active ? today().map((o) => ({ id: o.id, slot: o.slot, price: o.price, pin: o.pin })) : [] });
      const adminList = () => { const td = {}; if (S.cfg.active) today().forEach((o) => { td[o.id] = 1; }); return { cfg: J(S.cfg), today: '2026-12-13', items: all().map((o) => Object.assign(o, { day: !!td[o.id] })) }; };
      NET.rpc = (fn, a) => {
        S.calls.push([fn, a]);
        if (fn === 'studio_catalog') return Promise.resolve(Object.values(S.items).filter((o) => o.status !== 'rascunho').map(J));
        if (fn === 'shop_today') return Promise.resolve(shopToday());
        if (fn === 'studio_is_admin') return Promise.resolve(admin);
        if (!admin) return Promise.reject(new Error('SEM_ACESSO'));
        if (fn === 'studio_list') return Promise.resolve(Object.values(S.items).map(J));
        if (fn === 'studio_save') {
          const q = a.p, d = DIM[q.slot], fr = q.px.frames || [q.px.rows];
          if (!/^st_[a-z0-9_]{2,40}$/.test(q.id)) return Promise.reject(new Error('ID_INVALIDO'));
          if (fr.length > 8 || fr.some((rows) => rows.length !== d[1] || rows.some((r) => r.length !== d[0] || !/^[.hHldDwkvVrR]+$/.test(r)))) return Promise.reject(new Error('DESENHO_INVALIDO'));
          if (q.px.edit && (q.px.edit.layers.length > 8 || q.px.edit.layers.some((L) => L.cels.length !== fr.length))) return Promise.reject(new Error('CAMADA_INVALIDA'));
          if (q.status === 'publicado' && q.origin !== 'caixa' && !(q.price > 0)) return Promise.reject(new Error('PRECO_INVALIDO'));
          S.items[q.id] = { id: q.id, name: q.name, slot: q.slot, rar: q.rar, origin: q.origin, price: q.price, status: q.status, c: q.c, px: q.px, at: new Date().toISOString() };
          if (q.status === 'publicado' && q.origin === 'moedas') S.sale[q.id] = q.price;
          return Promise.resolve(J(S.items[q.id]));
        }
        if (fn === 'studio_give_me') return Promise.resolve({ items: [a.p_id] });
        if (fn === 'studio_delete') { delete S.items[a.p_id]; return Promise.resolve({ ok: true }); }
        if (fn === 'shop_admin_list') return Promise.resolve(adminList());
        if (fn === 'shop_admin_item') {
          if (!LOOK.ITEMS[a.p_item]) return Promise.reject(new Error('ITEM_INVALIDO'));
          if (a.p_price != null) { if (a.p_price > 0) S.sale[a.p_item] = a.p_price; else delete S.sale[a.p_item]; }
          if (a.p_pin != null) { if (a.p_pin) S.pin[a.p_item] = a.p_pin; else delete S.pin[a.p_item]; }
          return Promise.resolve(adminList());
        }
        if (fn === 'shop_admin_cfg') {
          if (a.p_active != null) S.cfg.active = a.p_active;
          if (a.p_per_type != null) { if (a.p_per_type < 1 || a.p_per_type > 40) return Promise.reject(new Error('QUANTIDADE_INVALIDA')); S.cfg.per_type = a.p_per_type; }
          if (a.p_reroll) S.cfg.salt++;
          return Promise.resolve(adminList());
        }
        if (fn === 'buy_look') return S.cfg.active && !today().some((o) => o.id === a.p_item) ? Promise.reject(new Error('FORA_DO_DIA')) : Promise.resolve({ coins: SAVE.d.coins - (S.sale[a.p_item] || 0) });
        return Promise.reject(new Error('rpc ' + fn));
      };
      try { TUT.on = 0; TUT.start = () => {}; } catch (e) {}
      UI.show('title');
      return Promise.all([STUDIO.fetchCatalog(), SHOPDAY.sync(true)]);
    }, admin);
    const ed = () => p.$eval('#stuEd', (e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, z: r.width / STUDIO.SL[STUDIO.st.slot].w }; });
    const at = async (cx, cy) => { const B = await ed(); return [B.x + (cx + 0.5) * B.z, B.y + (cy + 0.5) * B.z]; };
    const stroke = async (pts) => { let q = await at(...pts[0]); await p.mouse.move(...q); await p.mouse.down(); for (const pt of pts.slice(1)) { q = await at(...pt); await p.mouse.move(...q, { steps: 4 }); } await p.mouse.up(); };
    const cel = (li, f) => p.evaluate(([li, f]) => STUDIO.st.layers[li].cels[f == null ? STUDIO.st.F : f], [li, f]);
    const tool = (k) => p.evaluate((k) => { STUDIO.st.tool = k; }, k);

    // jogador comum: sem botão
    await setup(false);
    await p.evaluate(() => STUDIO.st.admin = null);
    await p.waitForTimeout(3000);
    ok(await p.evaluate(() => !document.getElementById('stuOpen')), vp + ' jogador comum não vê o botão ESTÚDIO');
    // admin
    await setup(true);
    await p.evaluate(() => NET.rpc('studio_is_admin').then((v) => { STUDIO.st.admin = v; }));
    await p.evaluate(() => { STUDIO.open(); STUDIO.close(); });
    await p.waitForTimeout(600);
    ok(await p.evaluate(() => !!document.getElementById('stuOpen')), vp + ' admin vê o botão ESTÚDIO no menu');
    await p.click('#stuOpen');
    await p.waitForTimeout(900);

    // 1) lápis na camada 1
    await p.evaluate(() => { STUDIO.st.role = 'h'; STUDIO.st.size = 1; });
    await tool('pen');
    for (let y = 6; y <= 13; y++) await stroke([[8, y], [20, y]]);
    let c = await cel(0);
    ok(c[9].slice(8, 21) === 'h'.repeat(13), vp + ' lápis pinta a copa do boné na camada 1');
    // 2) nova camada + pincel 2px + transparência
    await p.click('#stuLAdd');
    await p.evaluate(() => { STUDIO.st.role = 'd'; STUDIO.st.size = 2; });
    await stroke([[6, 14], [22, 14]]);
    const L2 = await p.evaluate(() => ({ n: STUDIO.st.layers.length, L: STUDIO.st.L, r: STUDIO.st.layers[1].cels[0][14], r0: STUDIO.st.layers[0].cels[0][14] }));
    ok(L2.n === 2 && L2.L === 1 && /d{10}/.test(L2.r) && L2.r0.indexOf('d') < 0, vp + ' aba do boné ficou só na camada 2 (pincel 2px)');
    await p.evaluate(() => { const s = document.querySelectorAll('.stuOp')[0]; s.value = 40; s.dispatchEvent(new Event('input')); });
    ok(await p.evaluate(() => STUDIO.st.layers[1].op === 0.4), vp + ' transparência da camada 40%');
    // olho: esconder camada 1 tira ela do desenho final
    await p.evaluate(() => document.querySelectorAll('.stuEye')[1].click());
    ok(await p.evaluate(() => STUDIO.flat(0)[9].indexOf('h') < 0 && STUDIO.flat(0)[14].indexOf('d') >= 0), vp + ' olho fechado esconde a camada 1 no desenho final');
    await p.evaluate(() => document.querySelectorAll('.stuEye')[1].click());
    // 3) desfazer / refazer pelo teclado
    await p.mouse.click(5, size.height - 5);
    await p.keyboard.press('Control+z');
    ok(await p.evaluate(() => STUDIO.st.layers[1].cels[0][14].indexOf('d') < 0), vp + ' Ctrl+Z desfaz o risco');
    await p.keyboard.press('Control+y');
    ok(await p.evaluate(() => STUDIO.st.layers[1].cels[0][14].indexOf('d') >= 0), vp + ' Ctrl+Y refaz');
    // 4) luz e sombra só mudam o que já tem cor
    await p.evaluate(() => { STUDIO.st.L = 0; STUDIO.st.size = 1; });
    await p.keyboard.press('l');
    await stroke([[10, 7], [12, 7]]);
    await p.keyboard.press('s');
    await stroke([[10, 12], [12, 12]]);
    await stroke([[2, 2], [4, 2]]);
    c = await cel(0);
    ok(c[7].slice(10, 13) === 'lll' && c[12].slice(10, 13) === 'HHH' && c[2].slice(2, 5) === '...', vp + ' luz vira realce, sombra vira sombra, vazio fica vazio');
    // 5) degradê na copa (seleção + arrastar de baixo pra cima)
    await p.keyboard.press('m');
    await stroke([[8, 6], [20, 13]]);
    await p.keyboard.press('d');
    await stroke([[14, 13], [14, 6]]);
    c = await cel(0);
    const g = c.slice(6, 14).join('');
    ok(/H/.test(g) && /h/.test(g) && /l/.test(g) && c[13].indexOf('l') < 0, vp + ' degradê com pontilhado vai da sombra (baixo) ao realce (cima)');
    await p.screenshot({ path: `${OUT}/${vp}-1-camadas-degrade.png` });
    // 6) copiar e colar: Ctrl+C na seleção, Ctrl+V, setas, Enter
    await p.keyboard.press('Control+d');
    await p.keyboard.press('m');
    await stroke([[8, 6], [11, 8]]);
    await p.keyboard.press('Control+c');
    await p.keyboard.press('Control+v');
    for (let i = 0; i < 12; i++) await p.keyboard.press('ArrowRight');
    for (let i = 0; i < 12; i++) await p.keyboard.press('ArrowDown');
    await p.screenshot({ path: `${OUT}/${vp}-2-colar-flutuando.png` });
    await p.keyboard.press('Enter');
    c = await cel(0);
    const src = await p.evaluate(() => STUDIO.st.layers[0].cels[0].slice(6, 9).map((r) => r.slice(8, 12)));
    ok(c.slice(18, 21).map((r) => r.slice(20, 24)).join() === src.join(), vp + ' Ctrl+C / Ctrl+V / setas / Enter cola o pedaço 12px pro lado e pra baixo');
    await p.keyboard.press('Control+z');
    ok(await p.evaluate(() => STUDIO.st.layers[0].cels[0][19].slice(20, 24) === '....'), vp + ' Ctrl+Z desfaz a colagem');
    await p.keyboard.press('Control+d');
    // 7) zoom
    const z0 = await p.evaluate(() => STUDIO.st.z);
    await p.keyboard.press('+'); await p.keyboard.press('+');
    const z1 = await p.evaluate(() => [STUDIO.st.z, document.getElementById('stuZl').textContent]);
    ok(z1[0] > z0, vp + ' zoom + aumenta (' + z0 + ' → ' + z1[0] + ', ' + z1[1] + ')');
    await p.mouse.move(...(await at(14, 10)));
    await p.mouse.wheel(0, 300);
    ok(await p.evaluate((z) => STUDIO.st.z < z, z1[0]), vp + ' roda do mouse tira zoom');
    await p.keyboard.press('+'); await p.keyboard.press('+'); await p.keyboard.press('+');
    await p.screenshot({ path: `${OUT}/${vp}-3-zoom.png` });
    await p.keyboard.press('0');
    ok(await p.evaluate(() => STUDIO.st.z === STUDIO.st.zfit), vp + ' tecla 0 volta a caber na tela');
    // 8) fantasma de uma peça do jogo
    const gh = await p.evaluate(() => { const s = document.querySelector('.stuGhost'), o = [...s.options].find((o) => o.value === 'cap_red') || s.options[1]; s.value = o.value; s.dispatchEvent(new Event('change')); const g = STUDIO.st.ghost; return { g, n: s.options.length }; });
    await p.waitForTimeout(200);
    ok(gh.n > 3 && !!gh.g, vp + ' fantasma lista ' + (gh.n - 1) + ' peças do mesmo ponto e liga ' + gh.g);
    await p.screenshot({ path: `${OUT}/${vp}-4-fantasma.png` });
    await p.evaluate(() => { const s = document.querySelector('.stuGhost'); s.value = ''; s.dispatchEvent(new Event('change')); });
    // 9) roda de cores
    await p.click('#stuCols .stuCol');
    await p.waitForTimeout(200);
    const wb = await p.$eval('.stuWheel canvas', (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width]; });
    const c0 = await p.evaluate(() => STUDIO.st.c.slice());
    await p.mouse.click(wb[0] + wb[2] * 0.9, wb[1] + wb[2] * 0.5);
    await p.mouse.click(wb[0] + wb[2] * 0.6, wb[1] + wb[2] * 0.4);
    const c1 = await p.evaluate(() => STUDIO.st.c.slice());
    ok(c1[0] !== c0[0] && c1[1] !== c0[1] && c1[2] !== c0[2], vp + ' roda de cores troca a base ' + c0[0] + ' → ' + c1[0] + ' e gera sombra ' + c1[1] + ' e realce ' + c1[2]);
    await p.screenshot({ path: `${OUT}/${vp}-5-roda-cores.png` });
    await p.click('.stuWheel .stuMini');
    // 10) gerador de paletas
    await p.click('.stuGen');
    await p.waitForTimeout(200);
    const np = await p.$$eval('.stuPalCard', (l) => l.length);
    ok(np >= 8, vp + ' gerador mostra ' + np + ' paletas');
    await p.screenshot({ path: `${OUT}/${vp}-6-paletas.png` });
    await p.click('.stuPalCard >> nth=2');
    ok(await p.evaluate((c) => STUDIO.st.c[0] !== c && !document.querySelector('.stuPals'), c1[0]), vp + ' tocar numa paleta aplica e fecha');
    // 11) linha do tempo: 2 quadros, o segundo com a aba azul
    await p.click('#stuTime button:has-text("QUADRO")');
    ok(await p.evaluate(() => STUDIO.st.nF === 2 && STUDIO.st.F === 1), vp + ' + QUADRO duplica o quadro');
    await p.evaluate(() => { STUDIO.st.L = 1; STUDIO.st.role = 'r'; STUDIO.st.size = 2; STUDIO.st.tool = 'pen'; });
    await stroke([[6, 14], [22, 14]]);
    await p.waitForTimeout(400);
    ok(await p.evaluate(() => STUDIO.flat(0)[14] !== STUDIO.flat(1)[14] && document.querySelectorAll('.stuFrame').length === 2), vp + ' quadro 2 diferente do 1, linha do tempo com 2 miniaturas');
    await p.fill('.stuF input', 'Boné pisca');
    await p.evaluate(() => { STUDIO.st.anim = 'Walk'; });
    await p.click('#stuTime button:has-text("TOCAR")');
    await p.waitForTimeout(700);
    await p.screenshot({ path: `${OUT}/${vp}-7-editor-animacao.png` });
    await p.click('#stuTime button:has-text("PARAR")');
    // 12) exportar
    const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#stuTools button:has-text("EXPORTAR")')]);
    ok(/chapeu-bone-pisca-2quadros\.png$/.test(dl.suggestedFilename()), vp + ' exportar baixa ' + dl.suggestedFilename());
    // 13) publicar: vai com quadros e camadas
    await p.click('.stuBtn.go');
    await p.waitForTimeout(700);
    const pub = await p.evaluate(() => { const o = __srv.items.st_bone_pisca, it = LOOK.ITEMS.st_bone_pisca; return { fr: o && o.px.frames && o.px.frames.length, L: o && o.px.edit && o.px.edit.layers.length, it: !!it && it.px.frames.length, msg: document.getElementById('stuMsg').textContent }; });
    ok(pub.fr === 2 && pub.L === 2 && pub.it === 2, vp + ' publicou com 2 quadros e 2 camadas (' + pub.msg + ')');
    // a peça anima no rig: no quadro 0 do personagem sai igual à versão parada; no quadro 2 (velocidade normal) já é o 2º desenho
    const anim = await p.evaluate(() => {
      const o = JSON.parse(JSON.stringify(__srv.items.st_bone_pisca)); o.id = 'st_qa_parado'; o.px.rows = o.px.frames[0]; delete o.px.frames; STUDIO.register(o);
      const cv = document.createElement('canvas'); cv.width = cv.height = RIG_F; const x = cv.getContext('2d');
      const shot = (id, f) => { const E = Object.assign({}, LOOK.eqItems(SAVE.d.eq, SAVE.d.look)); E.hat = id; x.clearRect(0, 0, RIG_F, RIG_F); rigDrawFrame(x, RIG_AX, RIG_F, LOOK.rigLook(SAVE.d.look), E, 'Idle', f, 1, { aura: false }); return x.getImageData(0, 0, RIG_F, RIG_F).data; };
      const diff = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++; return n; };
      const r = [diff(shot('st_bone_pisca', 0), shot('st_qa_parado', 0)), diff(shot('st_bone_pisca', 2), shot('st_qa_parado', 2))];
      delete LOOK.ITEMS.st_qa_parado;
      return r;
    });
    ok(anim[0] === 0 && anim[1] > 10, vp + ' peça anima no personagem (diferença da versão parada: quadro 0 = ' + anim[0] + ', quadro 2 = ' + anim[1] + ')');
    // recarregar do servidor volta com as camadas
    await p.evaluate(() => { STUDIO.st.dirty = 0; document.querySelector('#stuNew').click(); });
    await p.evaluate(() => document.querySelector('.stuItem').click());
    ok(await p.evaluate(() => STUDIO.st.layers.length === 2 && STUDIO.st.nF === 2 && STUDIO.st.layers[1].op === 0.4), vp + ' abrir a peça salva traz camadas, quadros e transparência');
    // 14) atalhos
    await p.click('#stuHelp');
    await p.waitForTimeout(150);
    await p.screenshot({ path: `${OUT}/${vp}-8-atalhos.png` });
    await p.click('.stuHelp');

    // 15) LOJA DO DIA no estúdio
    await p.click('.stuTabs button[data-t="shop"]');
    await p.waitForTimeout(900);
    const sd = await p.evaluate(() => ({ cols: [...document.querySelectorAll('.sdCol')].map((c) => c.querySelectorAll('.sdCard').length), grid: document.querySelectorAll('.sdGrid .sdCard').length }));
    ok(sd.cols.length === 5 && sd.cols.every((n) => n > 0 && n <= 10) && sd.grid > 20, vp + ' painel LOJA DO DIA: hoje por tipo ' + sd.cols.join('/') + ', ' + sd.grid + ' itens na grade');
    await p.screenshot({ path: `${OUT}/${vp}-9-loja-do-dia-painel.png` });
    // fixar um item que não está no dia
    const pin = await p.evaluate(async () => {
      const cards = [...document.querySelectorAll('.sdGrid .sdCard')].filter((c) => !c.classList.contains('day') && c.querySelector('.sdInfo small').textContent.indexOf('moedas') > 0);
      const nm = cards[0].querySelector('b').textContent;
      cards[0].querySelector('button').click();
      await new Promise((r) => setTimeout(r, 400));
      return { nm, inDay: [...document.querySelectorAll('.sdToday .sdCard.fixo b')].some((b) => b.textContent === nm) };
    });
    ok(pin.inDay, vp + ' FIXAR põe "' + pin.nm + '" na loja de hoje');
    // pôr à venda um item que não estava
    const sale = await p.evaluate(async () => {
      const c = [...document.querySelectorAll('.sdGrid .sdCard')].find((c) => c.querySelector('.sdInfo small').textContent.indexOf('fora da venda') === 0);
      const id = Object.keys(LOOK.ITEMS).find((k) => LOOK.ITEMS[k].name === c.querySelector('b').textContent);
      c.querySelector('.sdPrice').value = 777; c.querySelectorAll('button')[2].click();
      await new Promise((r) => setTimeout(r, 400));
      return __srv.sale[id] === 777;
    });
    ok(sale, vp + ' PÔR À VENDA com preço 777 grava no servidor');
    // quantidade por tipo e sortear de novo
    const day0 = await p.evaluate(() => SHOPDAY.d.items.map((o) => o.id).join());
    await p.evaluate(async () => { const n = document.querySelector('.sdN'); n.value = 4; document.querySelector('.sdTop .stuMini').click(); await new Promise((r) => setTimeout(r, 400)); });
    ok(await p.evaluate(() => [...document.querySelectorAll('.sdCol')].every((c) => c.querySelectorAll('.sdCard').length <= 4)), vp + ' 4 peças de cada tipo');
    await p.click('.sdTop .stuBtn.go');
    await p.waitForTimeout(500);
    ok(await p.evaluate((d0) => SHOPDAY.d.items.map((o) => o.id).join() !== d0 && __srv.cfg.salt === 1, day0), vp + ' SORTEAR DE NOVO troca a loja de hoje');
    await p.evaluate(async () => { const n = document.querySelector('.sdN'); n.value = 10; document.querySelector('.sdTop .stuMini').click(); await new Promise((r) => setTimeout(r, 400)); });
    await p.evaluate(() => { document.querySelector('.sdQ').value = 'bon'; document.querySelector('.sdQ').dispatchEvent(new Event('input')); });
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${OUT}/${vp}-10-loja-busca.png` });
    await p.evaluate(() => { STUDIO.st.dirty = 0; STUDIO.close(); });

    // 16) LOJA do jogo: só os itens do dia, com a faixa e o relógio
    const nDay = await p.evaluate(() => SHOPDAY.d.items.filter((o) => LOOK.ITEMS[o.id]).length);
    await p.evaluate(() => { showMShop(); const t = document.querySelector('#msTabs button[data-t="skin"]'); if (t) t.click(); });
    await p.waitForTimeout(400);
    await p.evaluate(() => { const b = [...document.querySelectorAll('.msSub button')].find((b) => b.textContent === 'TUDO'); b.click(); });
    await p.waitForTimeout(600);
    const gs = await p.evaluate(() => ({ n: document.querySelectorAll('.lkShopItem').length, ban: !!document.querySelector('.sdBanner'), clk: (document.querySelector('.sdClk') || {}).textContent }));
    ok(gs.ban && gs.n === nDay && gs.n <= 50, vp + ' LOJA do jogo mostra só os ' + gs.n + ' itens do dia, faixa com relógio ' + gs.clk);
    await p.screenshot({ path: `${OUT}/${vp}-11-loja-jogo-dia.png` });
    const sp = await p.evaluate(() => { const o = SHOPDAY.d.items.find((o) => __srv.sale[o.id] === 777); return o ? o.price : null; });
    if (sp != null) ok(sp === 777, vp + ' preço do servidor vale na loja do jogo');
    // desligada: volta a lista completa
    await p.evaluate(() => { __srv.cfg.active = false; return SHOPDAY.sync(true); });
    await p.evaluate(() => { const b = [...document.querySelectorAll('.msSub button')].find((b) => b.textContent === 'TUDO'); b.click(); });
    await p.waitForTimeout(400);
    const off = await p.evaluate(() => ({ n: document.querySelectorAll('.lkShopItem').length, ban: !!document.querySelector('.sdBanner') }));
    ok(!off.ban && off.n > gs.n, vp + ' loja do dia desligada: lista completa (' + off.n + ') sem faixa');
    await p.evaluate(() => { __srv.cfg.active = true; return SHOPDAY.sync(true); });
    // comprar item fora do dia dá a mensagem certa
    ok(await p.evaluate(() => ecoErr(new Error('FORA_DO_DIA')) === 'Esse item saiu da loja de hoje'), vp + ' erro FORA_DO_DIA tem mensagem');
    // catálogo guardado: recarrega e o item e a loja do dia continuam antes do servidor responder
    await p.reload({ waitUntil: 'load' });
    await p.waitForTimeout(400);
    ok(await p.evaluate(() => !!(LOOK.ITEMS.st_bone_pisca && RIG_ITEMS.st_bone_pisca) && SHOPDAY.ready()), vp + ' item e loja do dia voltam do cache local ao recarregar');
    await ctx.close();
  }
  await b.close();
  console.log(bad ? bad + ' FALHA(S)' : 'tudo ok');
  process.exit(bad ? 1 : 0);
})();

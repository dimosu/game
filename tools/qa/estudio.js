// Prints e conferência do estúdio de pixel (v29.29) no PC e no celular deitado.
// O servidor é imitado com as mesmas regras de v29_29_estudio.sql (admin, rascunho, publicar); nada sai da máquina.
// Uso: node tools/qa/estudio.js <pasta-saida> [index.html] [png-de-teste]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'out', HTML = process.argv[3] || 'index.html', PNG = process.argv[4];
fs.mkdirSync(OUT, { recursive: true });
const VPS = { pc: { width: 1366, height: 768 }, celular: { width: 844, height: 390 } };
const html = fs.readFileSync(HTML);
let bad = 0;
const ok = (c, m) => { console.log((c ? 'ok  ' : 'FALHA ') + m); if (!c) bad++; };
(async () => {
  const b = await chromium.launch();
  for (const [vp, size] of Object.entries(VPS)) {
    const ctx = await b.newContext({ viewport: size, deviceScaleFactor: vp === 'pc' ? 1 : 2, hasTouch: vp !== 'pc', isMobile: vp !== 'pc' });
    await ctx.addInitScript(() => { try { const d = JSON.parse(localStorage.getItem('qz_save') || '{}'); d.created = 1; d.matches = 3; d.level = 8; localStorage.setItem('qz_save', JSON.stringify(d)); } catch (e) {} });
    await ctx.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.hostname !== 'localhost') return r.abort(); if (u.pathname === '/' || u.pathname === '/index.html') return r.fulfill({ body: html, contentType: 'text/html' }); const f = path.join(path.dirname(HTML), decodeURIComponent(u.pathname)); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404 }); });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => { bad++; console.log(vp, 'ERR', e.message); });
    await p.goto('http://localhost/', { waitUntil: 'load' });
    await p.waitForTimeout(2500);
    const setup = (admin) => p.evaluate((admin) => {
      Object.defineProperty(NET, 'logged', { get: () => true, configurable: true });
      NET.st.profile = { id: 'x', name: 'Teste' }; NET.st.name = 'Teste';
      try { ECO.refresh = () => Promise.resolve(null); } catch (e) {}
      const S = window.__srv = window.__srv || { items: {}, calls: [] };
      const DIM = { hat: [28, 28], face: [28, 28], back: [56, 56], front: [56, 56], chest: [24, 24], legs: [8, 26], feet: [12, 9] };
      const J = (o) => JSON.parse(JSON.stringify(o));
      NET.rpc = (fn, a) => {
        S.calls.push(fn);
        if (fn === 'studio_catalog') return Promise.resolve(Object.values(S.items).filter((o) => o.status !== 'rascunho').map(J));
        if (fn === 'studio_is_admin') return Promise.resolve(admin);
        if (!admin) return Promise.reject(new Error('SEM_ACESSO'));
        if (fn === 'studio_list') return Promise.resolve(Object.values(S.items).map(J));
        if (fn === 'studio_save') {
          const q = a.p, d = DIM[q.slot];
          if (!/^st_[a-z0-9_]{2,40}$/.test(q.id)) return Promise.reject(new Error('ID_INVALIDO'));
          if (q.px.w !== d[0] || q.px.h !== d[1] || q.px.rows.length !== d[1] || q.px.rows.some((r) => r.length !== d[0] || !/^[.hHldDwkvVrR]+$/.test(r))) return Promise.reject(new Error('DESENHO_INVALIDO'));
          if (q.status === 'publicado' && q.origin !== 'caixa' && !(q.price > 0)) return Promise.reject(new Error('PRECO_INVALIDO'));
          S.items[q.id] = { id: q.id, name: q.name, slot: q.slot, rar: q.rar, origin: q.origin, price: q.price, status: q.status, c: q.c, px: q.px, at: new Date().toISOString() };
          return Promise.resolve(J(S.items[q.id]));
        }
        if (fn === 'studio_give_me') return Promise.resolve({ items: [a.p_id] });
        if (fn === 'studio_delete') { delete S.items[a.p_id]; return Promise.resolve({ ok: true }); }
        return Promise.reject(new Error('rpc ' + fn));
      };
      try { TUT.on = 0; TUT.start = () => {}; } catch (e) {}
      UI.show('title');
      return STUDIO.fetchCatalog();
    }, admin);
    // jogador comum: sem botão
    await setup(false);
    await p.evaluate(() => STUDIO.st.admin = null);
    await p.waitForTimeout(3000);
    ok(await p.evaluate(() => !document.getElementById('stuOpen')), vp + ' jogador comum não vê o botão ESTÚDIO');
    // admin
    await setup(true);
    await p.evaluate(() => fetch && (STUDIO.st.admin = null));
    await p.evaluate(() => { const st = STUDIO.st; return NET.rpc('studio_is_admin').then((v) => { st.admin = v; }); });
    await p.evaluate(() => { STUDIO.open(); STUDIO.close(); });
    await p.waitForTimeout(600);
    ok(await p.evaluate(() => !!document.getElementById('stuOpen')), vp + ' admin vê o botão ESTÚDIO no menu');
    await p.screenshot({ path: `${OUT}/${vp}-1-menu-botao.png` });
    await p.click('#stuOpen');
    await p.waitForTimeout(800);
    // importa o PNG ampliado 10x
    if (PNG) {
      await p.setInputFiles('#stuFile', PNG);
      await p.waitForTimeout(500);
      const r = await p.evaluate(() => ({ n: STUDIO.st.rows.join('').replace(/\./g, '').length, c: STUDIO.st.c, msg: document.getElementById('stuMsg').textContent }));
      ok(r.n > 50 && r.c[0] === '#2a5aaa', vp + ' importou PNG 280x280 -> 28x28 com a cor base ' + r.c[0] + ' (' + r.msg + ')');
    }
    // desenha com o ponteiro (dois riscos)
    const box = await p.$eval('#stuEd', (e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, z: r.width / 28 }; });
    await p.evaluate(() => { STUDIO.st.role = 'w'; });
    await p.mouse.move(box.x + 15.5 * box.z, box.y + 9.5 * box.z); await p.mouse.down(); await p.mouse.move(box.x + 17.5 * box.z, box.y + 9.5 * box.z, { steps: 4 }); await p.mouse.up();
    ok(await p.evaluate(() => STUDIO.st.rows[9].slice(15, 18) === 'www'), vp + ' lápis pinta 3 pixels num risco');
    await p.fill('.stuF input', 'Boné da firma');
    await p.evaluate(() => { STUDIO.st.anim = 'Walk'; });
    await p.waitForTimeout(900);
    await p.screenshot({ path: `${OUT}/${vp}-2-editor-bone.png` });
    // publica
    p.on('dialog', (d) => d.accept());
    await p.click('.stuBtn.go');
    await p.waitForTimeout(700);
    const pub = await p.evaluate(() => ({ it: LOOK.ITEMS.st_bone_da_firma, list: STUDIO.st.list.length, msg: document.getElementById('stuMsg').textContent }));
    ok(pub.it && pub.it.kind === 'px' && pub.it.studio === 1 && pub.it.price === 300 && pub.list === 1, vp + ' publicou e virou item do jogo (' + pub.msg + ')');
    await p.screenshot({ path: `${OUT}/${vp}-3-publicado.png` });
    // cada ponto do corpo desenha no rig (quadro com item != quadro sem)
    const draw = await p.evaluate(() => {
      const res = {}, L = LOOK.rigLook(SAVE.d.look);
      const shapes = { hat: [28, 28, (x, y) => y >= 6 && y <= 13 && x >= 8 && x <= 21], face: [28, 28, (x, y) => y >= 14 && y <= 16 && x >= 13 && x <= 20], back: [56, 56, (x, y) => x >= 16 && x <= 24 && y >= 14 && y <= 34],
        front: [56, 56, (x, y) => x >= 36 && x <= 40 && y >= 12 && y <= 20], chest: [24, 24, (x, y) => (x + y) % 3 === 0], legs: [8, 26, (x, y) => y % 4 < 2], feet: [12, 9, (x, y) => y >= 2 && x <= 10] };
      const cv = document.createElement('canvas'); cv.width = cv.height = RIG_F; const x = cv.getContext('2d');
      const shot = (eq) => { x.clearRect(0, 0, RIG_F, RIG_F); rigDrawFrame(x, RIG_AX, RIG_F, L, eq, 'Walk', 3, 1, { aura: false }); return x.getImageData(0, 0, RIG_F, RIG_F).data; };
      for (const k in shapes) {
        const [w, hh, f] = shapes[k], rows = []; for (let y = 0; y < hh; y++) { let r = ''; for (let i = 0; i < w; i++) r += f(i, y) ? (k === 'chest' || k === 'legs' ? 'd' : 'h') : '.'; rows.push(r); }
        const it = STUDIO.register({ id: 'st_t_' + k, slot: k, name: k, rar: 0, origin: 'moedas', price: 1, status: 'publicado', c: ['#ff2ad4', '#a01a88', '#ff8aea', '#14d8ff'], px: { w, h: hh, rows } });
        const E = Object.assign({}, LOOK.eqItems(SAVE.d.eq, SAVE.d.look)); const a = shot(E); E[k] = 'st_t_' + k; const bb = shot(E);
        let n = 0; for (let i = 0; i < a.length; i += 4) if (a[i] !== bb[i] || a[i + 1] !== bb[i + 1] || a[i + 2] !== bb[i + 2] || a[i + 3] !== bb[i + 3]) n++;
        res[k] = n; delete LOOK.ITEMS['st_t_' + k];
      }
      return res;
    });
    for (const k in draw) ok(draw[k] > 3, vp + ' ponto ' + k + ' muda ' + draw[k] + ' pixels no quadro Walk 3');
    if (vp === 'pc') {
      // costas: mochila de teste desenhada no molde 56x56 e os 59 quadros
      await p.evaluate(() => { const st = STUDIO.st; document.querySelectorAll('.stuSlot')[3].click(); });
      await p.waitForTimeout(300);
      await p.evaluate(() => { const st = STUDIO.st, rows = []; for (let y = 0; y < 56; y++) { let r = ''; for (let x = 0; x < 56; x++) { const inb = x >= 14 && x <= 24 && y >= 12 && y <= 33; r += !inb ? '.' : x === 14 || y === 12 ? 'l' : x === 24 || y === 33 ? 'H' : y === 20 || y === 21 ? 'd' : y === 26 && x > 16 && x < 22 ? 'w' : 'h'; } rows.push(r); } st.rows = rows; st.form.name = 'Mochila térmica'; st.c = ['#3a7a3a', '#1f4a22', '#5aa05a', '#f2c230']; STUDIO.open(); });
      await p.waitForTimeout(800);
      await p.screenshot({ path: `${OUT}/${vp}-4-editor-costas.png` });
      await p.click('#stuAll');
      await p.waitForTimeout(800);
      await p.screenshot({ path: `${OUT}/${vp}-5-59-quadros.png`, fullPage: false });
      await p.click('.stuSheet');
      // estampa da camiseta
      await p.evaluate(() => { const st = STUDIO.st; st.dirty = 0; document.querySelectorAll('.stuSlot')[4].click(); });
      await p.waitForTimeout(300);
      await p.evaluate(() => { const st = STUDIO.st, rows = []; for (let y = 0; y < 24; y++) { let r = ''; for (let x = 0; x < 24; x++) r += (y > 4 && y < 16 && x > 5 && x < 18 && ((x - 11.5) ** 2 + (y - 10) ** 2) < 26) ? ((x + y) % 4 ? 'd' : 'w') : '.'; rows.push(r); } st.rows = rows; st.form.name = 'Estampa sol'; st.c = ['#e8e4d8', '#a8a498', '#ffffff', '#e0283a']; STUDIO.open(); STUDIO.st.zoom = 1; });
      await p.waitForTimeout(800);
      await p.screenshot({ path: `${OUT}/${vp}-6-editor-camiseta.png` });
    }
    // ganhar pra testar e a loja de moedas lista o item
    await p.evaluate(() => { STUDIO.st.dirty = 0; STUDIO.close(); });
    const shop = await p.evaluate(() => Object.keys(LOOK.ITEMS).filter((k) => LOOK.ITEMS[k].studio && LOOK.ITEMS[k].price > 0));
    ok(shop.indexOf('st_bone_da_firma') >= 0, vp + ' boné aparece entre os itens à venda por moedas');
    // catálogo guardado: recarrega a página e o item continua lá antes do servidor responder
    await p.reload({ waitUntil: 'load' });
    await p.waitForTimeout(400);
    ok(await p.evaluate(() => !!(LOOK.ITEMS.st_bone_da_firma && RIG_ITEMS.st_bone_da_firma)), vp + ' item volta do cache local ao recarregar');
    await ctx.close();
  }
  await b.close();
  console.log(bad ? bad + ' FALHA(S)' : 'tudo ok');
  process.exit(bad ? 1 : 0);
})();

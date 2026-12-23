// QA da v30.01: todo cômodo pronto abre no criador com tudo solto, com a mesma cara, e muda de tamanho.
// Uso: node tools/qa/tudo-editavel.js <pasta-saida> [--celular] [--so=dados|tela|jogo]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const A = process.argv.slice(2), CEL = A.includes('--celular'), SO = (A.find((a) => a.startsWith('--so=')) || '').slice(5), OUT = A.find((a) => !a.startsWith('--')) || 'out';
const ROOT = path.join(__dirname, '..', '..'), pre = CEL ? 'celular-' : 'pc-';
fs.mkdirSync(OUT, { recursive: true });
let bad = 0;
const ok = (c, m) => { console.log((c ? 'ok  ' : 'FALHOU ') + m); if (!c) bad++; }, faz = (n) => !SO || SO === n;
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext(CEL ? { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { viewport: { width: 1366, height: 768 }, deviceScaleFactor: 2 });
  await ctx.addInitScript(() => {
    try { if (!localStorage.getItem('qz_save')) localStorage.setItem('qz_save', JSON.stringify({ created: 1, matches: 5, level: 10, tut: 1, tutDone: 1, name: 'TESTE', coins: 123 })); } catch (e) {}
    try { navigator.serviceWorker.register = () => Promise.reject(); } catch (e) {}
  });
  await ctx.route('**/*', (r) => {
    const u = new URL(r.request().url()), f = path.join(ROOT, u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname));
    if (u.hostname !== 'localhost' || !fs.existsSync(f) || !fs.statSync(f).isFile()) return r.fulfill({ status: 404, body: '' });
    return r.fulfill({ body: fs.readFileSync(f), contentType: f.endsWith('.html') ? 'text/html' : undefined });
  });
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', (e) => { errs.push(e.message); console.log('ERR', e.message, (e.stack || '').split('\n')[1]); });
  p.on('console', (m) => { if (/^mapa/.test(m.text())) { errs.push(m.text()); console.log('console:', m.text().slice(0, 300)); } });
  const foto = (n) => p.screenshot({ path: path.join(OUT, pre + n + '.png') });
  await p.goto('http://localhost/?mapas');
  await p.waitForFunction(() => window.MAPA && MAPA.editor.E.on && INK.ok, null, { timeout: 40000 });
  await p.waitForTimeout(800);

  if (faz('dados')) {
    const L = await p.evaluate(() => Object.keys(MAPA.PRONTOS).map((z) => {
      const j = MAPA.solta(MAPA.limpa({ qzmapa: 2, visual: MAPA.PRONTOS[z].mapa, salas: [{ base: z, itens: MAPA.itensDe(z) }] })), s = j.salas[0], r = { z, w: s.w };
      r.solto = !s.base && s.parede.z === z && s.itens.filter((o) => MAPA.O[o.t] && MAPA.O[o.t].zona).length === SOLTA.Z[z].g.length;
      r.volta = JSON.stringify(MAPA.limpa(JSON.parse(JSON.stringify(j)))) === JSON.stringify(j);
      const F = SOLTA.figuras(z);
      r.vazias = SOLTA.Z[z].g.filter((g) => { const f = F[g[0]], d = f.getContext('2d').getImageData(0, 0, f.width, f.height).data; for (let i = 3; i < d.length; i += 4) if (d[i]) return false; return !g[7].vao; }).map((g) => g[0]);
      r.fora = [0.5, 0.75, 1.6].map((k) => {
        const w = Math.max(300, Math.round(s.w * k)), q = MAPA.comLargura(s, w), m = MAPA.compila(MAPA.limpa(Object.assign({}, j, { salas: [q] })), 1);
        return q.w === w && q.itens.length === s.itens.length && q.itens.every((o) => o.x >= 0 && o.x <= w) && m.rooms[0].w === w ? '' : [w, q.w, q.itens.length, s.itens.length, m.rooms[0].w].join('/');
      }).filter(Boolean);
      const v = MAPA.comLargura(s, s.w * 2); r.quieto = v.itens.filter((o, i) => o.k === 'obj' && o.x !== s.itens[i].x && MAPA.figObj(s.itens[i]).w < s.w * 0.85).length;
      return r;
    }));
    ok(L.length === 43 && L.every((r) => r.solto), 'os 43 cômodos prontos viram cômodo livre com todas as peças');
    ok(L.every((r) => r.volta), 'exportar e abrir de novo dá o mesmo arquivo ' + L.filter((r) => !r.volta).map((r) => r.z));
    ok(L.every((r) => !r.vazias.length), 'nenhuma peça sem desenho ' + L.flatMap((r) => r.vazias));
    ok(L.every((r) => !r.fora.length), 'todos ficam com metade, 75% e 160% da largura, sem perder peça ' + JSON.stringify(L.filter((r) => r.fora.length).map((r) => [r.z, r.w, r.fora])));
    ok(L.every((r) => !r.quieto), 'aumentar não tira as peças do lugar ' + L.filter((r) => r.quieto).map((r) => r.z + ':' + r.quieto));
    // o mapa da campanha continua com o desenho de antes; só o criador converte
    ok(await p.evaluate(() => MAPA.daCampanha('copa').salas.every((s) => s.base) && MAPA.solta(MAPA.daCampanha('copa')).salas.every((s) => !s.base)), 'a campanha segue pela rota de antes');
  }

  // ---- com o mouse (ou o dedo), no lava-rápido antigo que o dono usou ----
  const abre = (zs) => p.evaluate((zs) => {
    const j = MAPA.limpa({ qzmapa: 2, nome: 'QA', visual: MAPA.PRONTOS[zs[0]].mapa, inicio: 0, periodo: 'noite', salas: zs.map((z) => ({ base: z, itens: MAPA.itensDe(z) })) });
    MAPA.editor.importa(JSON.stringify(j));
  }, zs);
  const tela = (x, y) => p.evaluate(([x, y]) => { const E = MAPA.editor.E, c = document.getElementById('mzCv'), b = c.getBoundingClientRect(), k = c.width / b.width, t = Math.round((c.height - VH * E.cam.z) / 2); return [b.left + (x - E.cam.x) * E.cam.z / k, b.top + (t + y * E.cam.z) / k]; }, [x, y]);
  const cdp = CEL ? await ctx.newCDPSession(p) : null, T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const arrasta = async (a, c, n = 10) => {
    if (CEL) { await T('touchStart', ...a); for (let i = 1; i <= n; i++) { await T('touchMove', a[0] + (c[0] - a[0]) * i / n, a[1] + (c[1] - a[1]) * i / n); await p.waitForTimeout(30); } await T('touchEnd'); }
    else { await p.mouse.move(...a); await p.mouse.down(); for (let i = 1; i <= n; i++) { await p.mouse.move(a[0] + (c[0] - a[0]) * i / n, a[1] + (c[1] - a[1]) * i / n); await p.waitForTimeout(20); } await p.mouse.up(); }
    await p.waitForTimeout(250);
  };
  const toca = async (q) => { if (CEL) await p.touchscreen.tap(...q); else await p.mouse.click(...q); await p.waitForTimeout(250); };
  const E = (f, a) => p.evaluate(f, a);
  if (faz('tela')) {
    await abre(['patio', 'box', 'recepcao']);
    await p.waitForTimeout(600);
    await E(() => { MAPA.editor.ver(1, 1); }); await p.waitForTimeout(900); await foto('01-box-aberto');
    const acha = (t) => E((t) => { const E = MAPA.editor.E, s = E.j.salas[1], i = s.itens.findIndex((o) => MAPA.O[o.t] && MAPA.O[o.t].nome === t), o = s.itens[i], f = MAPA.figObj(o), r = E.mm.rooms[1]; return { i, x: r.x0 + o.x, y: (MAPA.O[o.t].parede ? o.y : o.y + f.oy) + f.h * 0.6, ox: o.x, px: -Math.round(f.w * 0.3), n: s.itens.length, x0: r.x0, x1: r.x1, w: s.w }; }, t);
    for (const [nome, dx] of [['Carro na ducha', -60], ['Placa LAVAGEM COMPLETA', 50]]) {
      const a = await acha(nome);
      await toca(await tela(a.x + a.px, a.y));
      const s1 = await E(() => { const E = MAPA.editor.E; const o = E.sel && E.sel.k === 'item' && E.j.salas[E.sel.s].itens[E.sel.i]; return !o ? '' : MAPA.O[o.t] ? MAPA.O[o.t].nome : o.k + ' ' + o.t; });
      ok(s1 === nome, 'tocar em ' + nome + ' escolhe a peça: ' + s1);
      await arrasta(await tela(a.x + a.px, a.y), await tela(a.x + a.px + dx, a.y));
      const d = await acha(nome); ok(Math.abs(d.ox - a.ox - dx) <= 10, nome + ' anda ' + (d.ox - a.ox) + ' (pedido ' + dx + ')');
    }
    await foto('02-carro-e-placa-movidos');
    for (const nome of ['Carro na ducha', 'Placa LAVAGEM COMPLETA']) {
      const a = await acha(nome); await toca(await tela(a.x + a.px, a.y));
      const del = p.locator('#mzPainel button:visible', { hasText: /APAGAR/ }).first();
      if (await del.count()) await del.evaluate((q) => q.click()); else await p.keyboard.press('Delete');
      await p.waitForTimeout(200); ok((await acha(nome).catch(() => ({ i: -1 }))).i < 0, nome + ' apagado');
    }
    await foto('03-carro-e-placa-apagados');
    for (const [k, n] of [[1.25, 'aumentado'], [0.6, 'diminuido']]) {
      const a = await E(() => { const E = MAPA.editor.E, r = E.mm.rooms[1]; E.sel = null; E.cam.x = r.x1 - document.getElementById('mzCv').width / E.cam.z * 0.5; MAPA.editor.pinta(1); return { x1: r.x1, w: E.j.salas[1].w, n: E.j.salas[1].itens.length }; });
      await p.waitForTimeout(150);
      await arrasta(await tela(a.x1, 180), await tela(a.x1 + a.w * (k - 1), 180), 14);
      const d = await E(() => { const s = MAPA.editor.E.j.salas[1]; return { w: s.w, n: s.itens.length, m: Math.max(...s.itens.map((o) => o.x)) }; });
      ok((k > 1 ? d.w > a.w + 40 : d.w < a.w - 40) && d.n === a.n && d.m <= d.w, 'puxar a beira: ' + a.w + ' → ' + d.w + ', ' + d.n + ' peças');
      await E(() => { MAPA.editor.ver(1, 1); }); await p.waitForTimeout(700); await foto('04-box-' + n);
    }
    const w = await E(() => { const E = MAPA.editor.E; return E.hist.length; }); ok(w >= 5, 'tudo entra no desfazer: ' + w);
  }
  if (faz('jogo')) {
    await abre(['rualava', 'box', 'casafundos', 'casalaje']);
    await E(() => { const E = MAPA.editor.E; E.j.salas[1] = MAPA.comLargura(E.j.salas[1], 1100); E.j.salas[0] = MAPA.comLargura(E.j.salas[0], 420); E.j.salas[1].itens = E.j.salas[1].itens.filter((o) => !(MAPA.O[o.t] && /Carro/.test(MAPA.O[o.t].nome))); E.j = MAPA.limpa(E.j); MAPA.editor.refaz(); });
    await p.waitForTimeout(500);
    await E(() => MAPA.editor.ver(1, 1)); await p.waitForTimeout(700); await foto('05-editor-antes-do-teste');
    await p.locator('button:visible', { hasText: /TESTAR/ }).first().evaluate((q) => q.click());
    await p.waitForFunction(() => S.mode === 'play' && S.player && MAPS[S.mi].criador, null, { timeout: 20000 });
    await p.waitForTimeout(1500);
    const g = await E(() => { const m = MAPS[S.mi]; return m.rooms.map((r) => r.w); }); ok(g[1] === 1100 && g[0] === 420, 'a partida usa a largura nova: ' + g);
    await E(() => { document.querySelector('#mzTeste .mzAj').click(); for (const t of ['IMORTAL', 'ABRIR TUDO']) [...document.querySelectorAll('#mzTeste button')].find((q) => q.textContent.includes(t)).click(); document.querySelector('#mzTeste .mzAj').click(); });
    for (const [i, x, y, n] of [[1, 700, 322, 'box'], [1, 700, 196, 'box-em-cima'], [3, 560, 196, 'laje']]) {
      await E(([i, x, y]) => { const M = MAPS[S.mi], r = M.rooms[i]; S.player.x = r.x0 + x; S.player.y = y - 14; S.player.vy = 0; S.player.onG = 0; S.zs && (S.zs.length = 0); }, [i, x, y]);
      await p.waitForTimeout(1300); const py = await E(() => Math.round(S.player.y)); ok(Math.abs(py - y) < 6, n + ': fica de pé em ' + py + ' (piso em ' + y + ')'); await foto('06-jogo-' + n);
    }
  }
  ok(!errs.length, 'sem erro de página: ' + errs.slice(0, 3).join(' | '));
  await b.close();
  console.log(bad ? bad + ' FALHA(S)' : 'TUDO OK'); process.exit(bad ? 1 : 0);
})();

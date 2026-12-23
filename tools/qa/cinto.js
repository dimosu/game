// v29.96: o corpo não vem com cinto e os acessórios de CINTURA continuam iguais.
// Uso: node tools/qa/cinto.js <pasta-saida> [index.html] [index-antigo.html]
// Com o arquivo antigo: compara pixel a pixel os acessórios de cintura e monta a folha antes/depois.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'out', HTML = process.argv[3] || 'index.html', OLD = process.argv[4], ROOT = path.dirname(path.resolve(HTML));
fs.mkdirSync(OUT, { recursive: true });
let bad = 0;
const ok = (c, m) => { console.log((c ? 'ok  ' : 'FALHOU ') + m); if (!c) bad++; };

async function abre(b, file, size, mob) {
  const html = fs.readFileSync(file), ctx = await b.newContext({ viewport: size, deviceScaleFactor: 2, hasTouch: mob, isMobile: mob });
  await ctx.addInitScript(() => {
    const d = JSON.parse(localStorage.getItem('qz_save') || '{}');
    Object.assign(d, { created: true, level: 12, matches: 5, tut: 1, tutDone: 1, name: 'CRIA', inv: ['camiseta_branca', 'jeans_claro', 'tenis_branco', 'cinto_utilidades', 'pochete', 'coldre_perna'] });
    d.eq = { head: null, chest: 'camiseta_branca', legs: 'jeans_claro', feet: 'tenis_branco', acc1: null, acc2: null, acc3: null, acc4: null };
    localStorage.setItem('qz_save', JSON.stringify(d));
  });
  await ctx.route('http://localhost/**', (r) => {
    const u = new URL(r.request().url());
    if (u.pathname === '/' || u.pathname === '/index.html') return r.fulfill({ body: html, contentType: 'text/html' });
    const f = path.join(ROOT, decodeURIComponent(u.pathname));
    return fs.existsSync(f) && fs.statSync(f).isFile() ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' });
  });
  await ctx.route(/supabase\.co/, (r) => r.abort());
  const p = await ctx.newPage();
  p.on('pageerror', (e) => { bad++; console.log('ERR', e.message); });
  await p.goto('http://localhost/', { waitUntil: 'load' });
  await p.waitForFunction(() => !document.getElementById('qzLoad'), null, { timeout: 30000 });
  await p.evaluate(() => { for (const id of ['login', 'nameScr']) { const e = document.getElementById(id); if (e) e.classList.add('hidden'); } UI.show('title'); });
  await p.waitForTimeout(800);
  return p;
}

// resumo de cada quadro de um conjunto de roupas, em todas as animações
const quadros = (p, eqs) => p.evaluate((eqs) => {
  const x = document.createElement('canvas').getContext('2d'), out = {};
  for (const nome in eqs) for (const body of [0, 1]) {
    const look = Object.assign({}, SAVE.d.look, { body }), E = LOOK.eqItems(eqs[nome], look);
    for (const an in RIG_ANIMS) for (let f = 0; f < (RIG_ANIMS[an].n || 6); f++) {
      rigDrawFrame(x, 0, 0, LOOK.rigLook(look), E, an, f, 1, { aura: false });
      let h = 5381; for (const c of new Uint32Array(RZ.col)) h = (h * 33 ^ c) >>> 0;
      out[nome + '|' + body + '|' + an + '|' + f] = h;
    }
  }
  return out;
}, eqs);

(async () => {
  const b = await chromium.launch(), PC = { width: 1366, height: 768 };
  const p = await abre(b, HTML, PC, false);

  const r = await p.evaluate(() => {
    const peitos = Object.keys(LOOK.ITEMS).filter((k) => LOOK.ITEMS[k].slot === 'chest');
    return { peitos: peitos.length, com: peitos.filter((k) => LOOK.eqItems({ chest: k }, SAVE.d.look).belt).length, padrao: RIG_DEFAULT_EQ.belt,
      cintura: Object.keys(LOOK.ITEMS).filter((k) => LOOK.ITEMS[k].spot === 'waist') };
  });
  ok(r.peitos > 0 && !r.com && !r.padrao, 'nenhuma das ' + r.peitos + ' roupas de tronco vem com cinto, nem o visual padrão');
  ok(r.cintura.length > 0, 'acessórios de cintura no jogo: ' + r.cintura.join(', '));
  const veste = await p.evaluate((ks) => ks.filter((k) => { const b = LOOK.eqItems({ acc1: k }, SAVE.d.look).belt; return b === k; }).length, r.cintura);
  ok(veste === r.cintura.length, 'todos os acessórios de cintura continuam vestindo (' + veste + ')');

  const base = { chest: 'camiseta_branca', legs: 'jeans_claro', feet: 'tenis_branco' }, eqs = { sem: base };
  r.cintura.forEach((k) => { eqs[k] = Object.assign({ acc1: k }, base); });
  if (OLD) {
    const o = await abre(b, OLD, PC, false), q0 = await quadros(o, eqs), q1 = await quadros(p, eqs), ks = Object.keys(q1);
    const ac = ks.filter((k) => !k.startsWith('sem|')), sem = ks.filter((k) => k.startsWith('sem|'));
    ok(ac.length > 0 && ac.every((k) => q0[k] === q1[k]), 'acessórios de cintura idênticos à versão antiga em ' + ac.length + ' quadros');
    ok(sem.some((k) => q0[k] !== q1[k]), 'sem acessório o corpo mudou em ' + sem.filter((k) => q0[k] !== q1[k]).length + ' de ' + sem.length + ' quadros');
    // folha antes (cima) e depois (baixo)
    const tira = (pg) => pg.evaluate(() => {
      const c = document.createElement('canvas'); c.width = 1680; c.height = 300; const x = c.getContext('2d'); x.fillStyle = '#6a6670'; x.fillRect(0, 0, 1680, 300);
      ['camiseta_branca', 'jaqueta_preta', 'regata_branca', 'moletom_capuz', 'camisa_tatica', null].forEach((k, i) => [0, 1].forEach((body) => {
        const look = Object.assign({}, SAVE.d.look, { body });
        rigDrawFrame(x, 70 + i * 280 + body * 140, 290, LOOK.rigLook(look), LOOK.eqItems({ chest: k, legs: 'jeans_claro', feet: 'tenis_branco' }, look), 'Idle', 0, 4, { face: 1, aura: false });
      }));
      return c.toDataURL();
    });
    const t = [await tira(o), await tira(p)], f = await b.newPage({ viewport: { width: 1680, height: 610 } });
    await f.setContent('<body style="margin:0;background:#111"><img src="' + t[0] + '" style="display:block;margin-bottom:10px"><img src="' + t[1] + '" style="display:block">');
    await f.screenshot({ path: path.join(OUT, 'antes-depois.png') });
    await o.evaluate(() => document.getElementById('bChar').click()); await o.waitForTimeout(1800);
    await o.screenshot({ path: path.join(OUT, 'pc-vestiario-antes.png') });
  }

  const telas = async (q, n) => {
    await q.screenshot({ path: path.join(OUT, n + '-menu.png') });
    await q.evaluate(() => document.getElementById('bChar').click()); await q.waitForTimeout(1800);
    await q.screenshot({ path: path.join(OUT, n + '-vestiario.png') });
  };
  await telas(p, 'pc');
  const m = await abre(b, HTML, { width: 844, height: 390 }, true);
  await telas(m, 'celular');
  await b.close();
  console.log(bad ? bad + ' FALHAS' : 'TUDO OK');
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });

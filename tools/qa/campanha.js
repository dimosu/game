// QA da campanha noir (v30.02): um robô joga cada capítulo do começo ao fim (falas, chefes, missões, cena final) e confere que ele vence sem erro de página.
// O desenho em WebGL fica desligado: sem placa de vídeo a partida anda a 2 quadros por segundo. As fotos são só do HUD.
// Uso: node tools/qa/campanha.js <pasta-saida> [--celular] [--so=adega,lava] [--vel=6]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const V = process.argv.slice(2), OUT = V.find((a) => !a.startsWith('--')) || 'out', CEL = V.includes('--celular'), op = (k) => (V.find((a) => a.startsWith('--' + k + '=')) || '').split('=')[1];
const IDS = ['adega', 'lava', 'quadra', 'laje', 'cristo', 'copa', 'lapa'], SO = (op('so') || IDS.join(',')).split(','), VEL = +(op('vel') || 6), ROOT = path.join(__dirname, '../..');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.woff2': 'font/woff2', '.ttf': 'font/ttf' };
fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FALHOU ') + m); if (!c) bad++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const id of SO) {
    const ctx = await b.newContext(CEL ? { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 720 } }), falta = new Set(), erros = new Set();
    await ctx.addInitScript(() => {
      try { localStorage.setItem('qz_save', JSON.stringify({ created: 1, matches: 5, level: 10, tut: 1, tutDone: 1, best: {} })); navigator.serviceWorker.register = () => Promise.reject(); } catch (e) {}
      for (const k of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'clear', 'blitFramebuffer', 'generateMipmap']) WebGL2RenderingContext.prototype[k] = () => {};
    });
    await ctx.route('**/*', (r) => {
      const u = new URL(r.request().url()), f = path.join(ROOT, u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname));
      if (u.hostname !== 'localhost') return r.fulfill({ status: 404, body: '' });
      if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { falta.add(u.pathname); return r.fulfill({ status: 404, body: '' }); }
      r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' });
    });
    const p = await ctx.newPage(); p.setDefaultTimeout(90000);
    p.on('pageerror', (e) => erros.add(e.message + ' ' + (e.stack || '').split('\n')[1]));
    await p.goto('http://localhost/', { waitUntil: 'load' });
    await p.waitForFunction(() => window.PONTE && (PONTE.pronto || PONTE.erro) && window.HIST && window.CINE);
    await p.addScriptTag({ path: path.join(ROOT, 'noir/testes/teste.js') });
    const i = await p.evaluate((id) => PONTE.F.ids.indexOf(id), id);
    await p.evaluate(([i, v]) => {
      window.__run = []; TT.vel = v; TT.max = 13e5; try { acctHome(); } catch (e) {}
      NET.endRun = function (a) { __run.push(a); return Promise.resolve(null); };
      try { HIST.escolhe('camp'); } catch (e) {}
      TT.campanha(i).catch((e) => { TT.fim = ['ERRO ' + e.stack]; });
    }, [i, VEL]);
    const t0 = Date.now(); let n = 0, ult = '', quando = Date.now(), parado = '';
    while (Date.now() - t0 < 14e5) {
      await p.waitForTimeout(2000);
      const e = await p.evaluate(() => ({ fim: !!TT.fim, l: (TT.log || []).length, onda: S.round, k: S.mode + S.round + (window.CINE && CINE.on) + (S.kills || 0) + Math.round(S.t || 0) }));
      if (e.k !== ult) { ult = e.k; quando = Date.now(); }
      if (++n % 15 === 0) { fs.writeFileSync(path.join(OUT, id + '.log'), (await p.evaluate(() => TT.log || [])).join('\n')); await p.screenshot({ path: path.join(OUT, (CEL ? 'cel-' : 'pc-') + id + '-onda' + e.onda + '.jpg'), type: 'jpeg', quality: 75 }); }
      if (e.fim) break;
      if (Date.now() - quando > 60000) { parado = ult; break; }
    }
    const r = await p.evaluate(() => ({ fim: !!TT.fim, log: TT.log, err: TT.err, erro: PONTE.erro, modo: S.mode, venceu: S.won || S.victory, cap: HIST.h && HIST.h.fim, onda: S.round, run: __run, t: (document.getElementById('overT') || {}).textContent }));
    await p.screenshot({ path: path.join(OUT, (CEL ? 'cel-' : 'pc-') + id + '-fim.jpg'), type: 'jpeg', quality: 75 });
    console.log('--- ' + id, Math.round((Date.now() - t0) / 1000) + ' s', JSON.stringify({ ...r, log: undefined })); fs.writeFileSync(path.join(OUT, id + '.log'), (r.log || []).join('\n'));
    ok(r.fim && !parado, id + ': chegou ao fim' + (parado ? ' (parou em ' + parado + ')' : ''));
    ok(r.cap, id + ': capítulo vencido na onda ' + r.onda);
    ok(!r.erro && !erros.size && !(r.err || []).length && !(r.log || []).some((l) => /ERRO|PAROU/.test(l)), id + ': sem erro ' + JSON.stringify([...erros, ...(r.err || []).slice(0, 3), ...(r.log || []).filter((l) => /ERRO|PAROU/.test(l)).slice(0, 3)]));
    if (falta.size) console.log('404', [...falta]);
    await ctx.close();
  }
  console.log(bad ? bad + ' FALHAS' : 'TUDO OK'); await b.close(); process.exit(bad ? 1 : 0);
})();

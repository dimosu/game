// QA v29.66: granadas no online, com dois jogadores (Supabase falso e WebRTC de verdade, a mesma base de tools/qa/multi-efeitos.js:
// este arquivo reaproveita o começo daquele, até os dois estarem dentro da partida).
// Uso: node tools/qa/granadas-multi.js <pasta-saida> [index.html] [--relay]
const fs = require('fs'), path = require('path');
const base = fs.readFileSync(path.join(__dirname, 'multi-efeitos.js'), 'utf8'), corte = base.indexOf('  // ------------------------------------------------ aura do parceiro');
if (corte < 0) throw new Error('multi-efeitos.js mudou');
const testes = async ({ A, B, all, ok, wait, OUT }) => {
  await wait(2500);
  for (const p of all) await p.evaluate(() => {
    window.__god = 1;
    window.__ex = []; const e0 = explode; explode = function (x, y, r) { __ex.push([Math.round(x), Math.round(y), r, S.fxOnly ? 1 : 0]); return e0.apply(this, arguments); };
    window.__dz = 0; const h0 = hurtZ; hurtZ = function (z, d, hd, src) { if ((src === 'boom' || src === 'fire') && z === window.__alvo) __dz += d; return h0.apply(this, arguments); };
    S.player.nades = { frag: 9, molotov: 9, quica: 9, termica: 9, cacho: 9 };
  });
  // um zumbi do anfitrião vira alvo, com muita vida, parado
  const nid = await A.evaluate(() => { for (const z of S.zs) if (z.state !== 'dead') killZ(z, false, 'nuke'); const p = S.player; spawnZombie({ x: p.x + 90, y: p.y, b: null }, 'in', 'ze'); const z = S.zs[S.zs.length - 1]; Object.assign(z, { emerge: 0, hp: 1e6, maxHp: 1e6, armor: 0 }); window.__alvo = z; window.__zx = z.x; setInterval(() => { if (z.state !== 'dead') { z.state = 'in'; z.x = __zx; z.y = z.gy = p.y; z.vx = 0; z.maxHp = z.hp; } for (const o of S.zs) if (o !== z) o.x = -9999; }, 5); return z.nid; });
  await wait(900);
  await B.evaluate((n) => { window.__alvo = S.zs.find((z) => z.nid === n); }, nid);
  ok(await B.evaluate(() => !!__alvo), 'alvo existe no convidado');
  const zx = await A.evaluate(() => __zx);
  // cada um joga as cinco; o outro tem de ver voando, com a skin, e o efeito no mesmo lugar
  for (const [nome, de, para] of [['convidado', B, A], ['anfitrião', A, B]]) for (const k of ['frag', 'molotov', 'quica', 'termica', 'cacho']) {
    const sk = await de.evaluate((k) => ARM.skins(k)[1].id, k);
    await de.evaluate(([zx]) => { const p = S.player; p.x = zx - 90; p.face = 1; }, [zx]);
    for (const p of all) await p.evaluate(() => { __ex.length = 0; __dz = 0; S.fires.length = 0; S.nades.length = 0; });
    const hp0 = await A.evaluate(() => __alvo.hp);
    await de.evaluate(([k, sk]) => { SAVE.d.weq[k] = sk; if (!ARM.tem(k, sk)) SAVE.d.wsk.push(ARM.item(k, sk)); ARM.aplicar(); const p = S.player; p.nadeSel = k; p.melT = 0; p.aim = k === 'molotov' ? 0.42 : k === 'frag' || k === 'cacho' ? 0.75 : 0; p.vx = 0; GRAN.joga(); }, [k, sk]);
    const viu = await para.waitForFunction((k) => { const q = S.nades.find((o) => o.k === k); return q && [q.net, q.sk]; }, k, { timeout: 1500, polling: 10 }).then((h) => h.jsonValue(), () => null);
    ok(viu && viu[0] === 1 && viu[1] === sk, nome + ' joga ' + k + ': o outro vê voando com a skin ' + JSON.stringify(viu));
    if (k === 'termica') {
      const g = await Promise.all(all.map((p) => p.waitForFunction(() => { const q = S.nades.find((o) => o.k === 'termica'); return q && q.arde > 0 && q.z && Math.round(q.x); }, null, { timeout: 3000, polling: 10 }).then((h) => h.jsonValue(), () => null)));
      ok(g[0] && g[1] && Math.abs(g[0] - g[1]) < 12, '  térmica grudada no mesmo zumbi nos dois ' + JSON.stringify(g));
      await wait(2200);
      const f = await Promise.all(all.map((p) => p.evaluate(() => ({ ex: __ex.map((e) => e[0]), poc: S.fires.map((f) => Math.round(f.x)).sort((a, b) => a - b), fx: S.fires.every((f) => f.fx), z: __alvo.fxFogo > S.t }))));
      ok(f[0].ex.length === 1 && f[1].ex.length === 1 && f[0].poc.length === 9 && f[1].poc.length === 9 && f[0].poc.every((x, i) => Math.abs(x - f[1].poc[i]) < 14) && f[0].z && f[1].z, '  explode e espalha as mesmas 9 poças nos dois, com o zumbi em chamas ' + JSON.stringify(f));
      await para.screenshot({ path: `${OUT}/${nome === 'convidado' ? 'pc' : 'celular'}-termica-do-parceiro.png` });
    } else if (k === 'molotov') {
      await wait(1300);
      const f = await Promise.all(all.map((p) => p.evaluate(() => S.fires.map((f) => [Math.round(f.x), f.fx]))));
      ok(f[0].length === 1 && f[1].length === 1 && Math.abs(f[0][0][0] - f[1][0][0]) < 4, '  fogo no mesmo lugar nos dois ' + JSON.stringify(f));
      await para.screenshot({ path: `${OUT}/${nome === 'convidado' ? 'pc' : 'celular'}-molotov-do-parceiro.png` });
    } else {
      await wait(k === 'cacho' ? 3300 : k === 'frag' ? 2100 : 1500);
      const e = await Promise.all(all.map((p) => p.evaluate(() => __ex.slice())));
      const n = k === 'cacho' ? 7 : 1;
      ok(e[0].length === n && e[1].length === n && Math.abs(e[0][0][0] - e[1][0][0]) < 4 && Math.abs(e[0][0][1] - e[1][0][1]) < 6, '  ' + n + ' explosão(ões) nos dois, no mesmo lugar ' + JSON.stringify([e[0][0], e[1][0], e[0].length, e[1].length]));
    }
    await wait(300);
    // dano uma vez só: o que o zumbi perdeu no anfitrião = o que quem jogou causou
    const hp1 = await A.evaluate(() => __alvo.hp), meu = await de.evaluate(() => __dz), seu = await para.evaluate(() => __dz), perdeu = hp0 - hp1;
    const certo = de === A ? perdeu > 0 && seu === 0 && Math.abs(perdeu - meu) < 2 : perdeu > 0 && Math.abs(perdeu - meu) <= (k === 'termica' || k === 'molotov' ? 200 : 3);
    ok(certo, '  dano conta uma vez só: zumbi perdeu ' + Math.round(perdeu) + ', quem jogou causou ' + Math.round(meu));
  }
  // lixo pela rede não quebra
  ok(await A.evaluate(() => { const n = S.nades.length; for (const d of [null, 1, [], ['t'], ['t', 1, 'constructor', 1, 2, 3, 4], ['x', 1, 'frag', NaN, 2], ['t', 1, 'frag', 1e9, 0, 0, 0], ['x', 9, 'cacho', 10, 10, [[1e9, 0, 0], 'x', null], '<b>']]) GRAN.rede(d, 1); return S.nades.length === n; }), 'mensagem inválida é ignorada');
  for (const p of all) ok(p.errs === 0, 'sem erro de página');
};
const src = base.slice(0, corte) + `
  await __testes({ A, B, all, ok, wait, OUT });
  await b.close();
  console.log(bad ? bad + ' FALHAS' : 'TUDO OK');
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });`;
new Function('require', 'process', '__dirname', '__testes', src)(require, process, __dirname, testes);

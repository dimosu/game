// Testes do login pelo navegador: node test/login.test.js
const assert = require('assert');
const http = require('http');
const { start, parseCallback, browserUrl } = require('../login');

const S = 'a'.repeat(32);
let n = 0;
const t = (name, f) => Promise.resolve().then(f).then(() => { n++; console.log('ok', name); });
const get = (url) => new Promise((res, rej) => http.get(url, (r) => { let b = ''; r.on('data', (d) => b += d); r.on('end', () => res({ status: r.statusCode, body: b })); }).on('error', rej));

(async () => {
  await t('url do navegador leva a chave', () => {
    assert.strictEqual(browserUrl('https://quebradaz.github.io/game/', 54321, S), 'https://quebradaz.github.io/game/?qzapp=54321.' + S);
  });
  await t('chave errada é ignorada', () => {
    assert.strictEqual(parseCallback('/volta?s=' + 'b'.repeat(32) + '&access_token=x&refresh_token=y', S), null);
    assert.strictEqual(parseCallback('/volta?access_token=x&refresh_token=y', S), null);
    assert.strictEqual(parseCallback('/outra?s=' + S, S), null);
  });
  await t('tokens viram o #hash que o jogo entende', () => {
    const r = parseCallback('/volta?s=' + S + '&access_token=eyJ.a-b_c.d&refresh_token=r1&expires_in=3600&token_type=bearer', S);
    assert.deepStrictEqual(r, { hash: 'access_token=eyJ.a-b_c.d&refresh_token=r1&expires_in=3600&token_type=bearer' });
  });
  await t('token com caractere estranho é recusado', () => {
    const r = parseCallback('/volta?s=' + S + '&access_token=' + encodeURIComponent('a"><script>') + '&refresh_token=r', S);
    assert.ok(r.error);
    assert.ok(parseCallback('/volta?s=' + S + '&access_token=a&refresh_token=r&expires_in=1e9', S).error);
  });
  await t('erro do Google passa adiante', () => {
    assert.deepStrictEqual(parseCallback('/volta?s=' + S + '&error=access_denied&error_description=Negado', S), { error: 'Negado' });
  });
  await t('servidor local: só 127.0.0.1, uma resposta e fecha', async () => {
    const l = await start('https://quebradaz.github.io/game/');
    assert.match(l.url, /^https:\/\/quebradaz\.github\.io\/game\/\?qzapp=\d{4,5}\.[a-f0-9]{32}$/);
    const base = 'http://127.0.0.1:' + l.port;
    assert.strictEqual((await get(base + '/volta?s=' + 'c'.repeat(32) + '&access_token=a&refresh_token=b')).status, 404);
    const ok = await get(base + '/volta?s=' + l.state + '&access_token=a.b.c&refresh_token=rt&expires_in=3600');
    assert.strictEqual(ok.status, 200);
    assert.match(ok.body, /Pronto/);
    assert.deepStrictEqual(await l.done, { hash: 'access_token=a.b.c&refresh_token=rt&expires_in=3600&token_type=bearer' });
    await assert.rejects(get(base + '/volta'));
  });
  await t('login some sozinho depois do tempo', async () => {
    const l = await start('https://quebradaz.github.io/game/', { timeout: 50 });
    assert.ok((await l.done).error);
  });
  console.log(n, 'testes ok');
})().catch((e) => { console.error(e); process.exit(1); });

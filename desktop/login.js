// Login do Google pelo navegador do computador (o Google não deixa entrar dentro de janelas de app).
// O app abre um servidor só em 127.0.0.1, com uma chave de uso único, e abre no navegador
//   https://quebradaz.github.io/game/?qzapp=PORTA.CHAVE
// O site manda para o Google e, na volta, entrega os tokens em http://127.0.0.1:PORTA/volta?s=CHAVE&access_token=...
// (ver tools/patches/v29.30-desktop.js). Aqui só tem lógica pura, sem Electron, para dar para testar.
const http = require('http');
const crypto = require('crypto');

const TOKEN = /^[A-Za-z0-9._~+/=-]{1,4096}$/;

/** Lê a volta do login. Devolve {hash} com o #fragmento que o jogo entende, {error} ou null se não é desta chave. */
function parseCallback(url, state) {
  let u;
  try { u = new URL(url, 'http://127.0.0.1'); } catch (e) { return null; }
  if (u.pathname !== '/volta') return null;
  const q = u.searchParams;
  const s = q.get('s') || '';
  if (s.length !== state.length || !crypto.timingSafeEqual(Buffer.from(s), Buffer.from(state))) return null;
  if (q.get('error') || q.get('error_description')) {
    return { error: String(q.get('error_description') || q.get('error')).slice(0, 200) };
  }
  const at = q.get('access_token') || '', rt = q.get('refresh_token') || '', ex = q.get('expires_in') || '3600';
  if (!TOKEN.test(at) || !TOKEN.test(rt) || !/^\d{1,7}$/.test(ex)) return { error: 'Resposta do login inválida' };
  const p = new URLSearchParams({ access_token: at, refresh_token: rt, expires_in: ex, token_type: 'bearer' });
  return { hash: p.toString() };
}

/** Endereço que o navegador abre para começar o login. */
function browserUrl(gameUrl, port, state) {
  const u = new URL(gameUrl);
  u.search = '?qzapp=' + port + '.' + state;
  u.hash = '';
  return u.toString();
}

const PAGE = (t) => '<!doctype html><meta charset="utf-8"><title>Quebrada Z</title>' +
  '<body style="margin:0;height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:#0d0b14;color:#fff;font:18px system-ui,sans-serif;text-align:center">' +
  '<b style="font-size:28px;color:#ffd84a">QUEBRADA Z</b><p>' + t + '</p></body>';

/**
 * Começa um login. Devolve {url, done, cancel}: url para abrir no navegador; done é uma Promise
 * que resolve com {hash} ou {error}. O servidor fecha sozinho depois de 10 minutos ou na primeira resposta válida.
 */
function start(gameUrl, opts) {
  opts = opts || {};
  const state = crypto.randomBytes(16).toString('hex');
  let finish, timer;
  const done = new Promise((r) => { finish = r; });
  const srv = http.createServer((req, res) => {
    const r = req.method === 'GET' ? parseCallback(req.url, state) : null;
    if (!r) { res.writeHead(404, { 'Content-Type': 'text/plain', Connection: 'close' }); return res.end('404'); }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', Connection: 'close' });
    res.end(PAGE(r.error ? 'Não deu para entrar. Volte para o app e tente de novo.' : 'Pronto! Pode fechar esta aba e voltar para o app do Quebrada Z.'));
    end(r);
  });
  function end(r) {
    clearTimeout(timer);
    srv.close();
    if (srv.closeIdleConnections) srv.closeIdleConnections();
    finish(r);
  }
  return new Promise((resolve, reject) => {
    srv.once('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const port = srv.address().port;
      timer = setTimeout(() => end({ error: 'O login demorou demais' }), opts.timeout || 6e5);
      resolve({ url: browserUrl(gameUrl, port, state), port, state, done, cancel: () => end({ error: 'cancelado' }) });
    });
  });
}

module.exports = { start, parseCallback, browserUrl };

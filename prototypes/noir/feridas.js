// FERIDAS: todo chefe se machuca aos olhos de quem joga. Cada perda de vida abre rasgo, furo ou queimadura no lugar que levou o golpe,
// suja a roupa, faz sangrar no chão, mancar e curvar o corpo. Armadura não sangra: racha, solta faísca e fumaça.
// Vale para os chefes de esqueleto (zumbi) e para os atores (Agente 000). Só a aparência muda: a vida continua nas regras do jogo.
"use strict";
window.FERIDAS = (() => {
  const E = 3, R = Math.random, cl = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, NIVEL = [.88, .72, .55, .38, .2];
  const METAL = /^(cp-)?(dono|observador|robo)/, dado = (a, b, c = 0) => { let h = a * 374761393 + b * 668265263 + c * 1274126177; h = (h ^ h >>> 13) * 1274126177; return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const POOL = {}, C = new WeakMap(); // o espaço no atlas é reservado uma vez por espécie e parte, e reaproveitado na próxima luta
  function abre(z, chave, partes) {
    const B = PONTE.G.B, c = { z, chave, n: 0, l: [], sub: [], q: [], metal: METAL.test(chave) ? 1 : 0, mini: /^cp-/.test(chave) ? 1 : 0, sujo: 0, pinga: 0 }; partes.forEach((s, i) => { if (!s) return; const k = chave + i, r = POOL[k] || (POOL[k] = [...B.reserva(s[2], s[3]), s[2], s[3]]); c.q[i] = { im: B.ctx.getImageData(s[0], s[1], s[2], s[3]), r }; c.sub[i] = s; }); C.set(z, c); return c;
  }
  function pinta(c, i) {
    const B = PONTE.G.B, q = c.q[i]; if (!q) return; const w = q.im.width, h = q.im.height, s = new ImageData(new Uint8ClampedArray(q.im.data), w, h), d = s.data, W = w / E | 0, H = h / E | 0;
    const px = (x, y, k, a = 1) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W + 1 || y >= H + 1) return; for (let v = 0; v < E; v++) for (let u = 0; u < E; u++) { const X = x * E + u, Y = y * E + v; if (X >= w || Y >= h) continue; const j = (Y * w + X) * 4; if (d[j + 3] < 90) continue; d[j] = mix(d[j], k[0], a); d[j + 1] = mix(d[j + 1], k[1], a); d[j + 2] = mix(d[j + 2], k[2], a); } };
    const suja = c.metal ? [16, 14, 14] : [66, 10, 12]; for (let y = 0; y <= H; y++) for (let x = 0; x <= W; x++) { const n = dado(x >> 2, y >> 2, i * 7) * .82 + dado(x >> 1, y >> 1, i + 3) * .18; if (n < c.sujo) px(x, y, suja, .34 + c.sujo * .3); }
    for (const f of c.l) if (f.i === i) (c.mini ? miudo : c.metal ? racha : corte)(px, f, H, c.metal); B.ctx.putImageData(s, q.r[0], q.r[1]); B.sobe(...q.r); c.sub[i] = q.r;
  }
  const S1 = [158, 16, 18], S2 = [98, 7, 10], S3 = [46, 4, 6], CARNE = [186, 74, 62];
  function corte(px, f, H) {
    const { x, y, n, g } = f;
    if (f.t === "fogo") { for (let v = -5; v <= 5; v++) for (let u = -5; u <= 5; u++) { const r = Math.hypot(u, v) + dado(u + 9, v + 9, n) * 1.8; if (r < 5.4) px(x + u, y + v, r < 2.2 ? [132, 48, 30] : r < 3.6 ? [62, 26, 18] : [15, 12, 11], .92); } return; }
    if (f.t === "bala") { const r0 = 1.5 + g * .4; for (let v = -4; v <= 4; v++) for (let u = -4; u <= 4; u++) { const r = Math.hypot(u, v) + dado(u + 9, v + 9, n) * .9; if (r < r0) px(x + u, y + v, S3); else if (r < r0 + 1.1) px(x + u, y + v, CARNE, .85); else if (r < r0 + 2.4) px(x + u, y + v, S2, .8); } }
    else for (let r = 0; r < 2 + (g > 2 ? 1 : 0); r++) { const l = 6 + dado(r, n) * 5 | 0; for (let i = 0; i < l; i++) { const X = x - l / 2 + i, Y = y - 3 + r * 3 + i * .5; px(X, Y, i === 0 || i === l - 1 ? S2 : S1); px(X, Y + 1, i % 3 ? S3 : S2, .9); if (i > 0 && i < l - 1) px(X, Y - 1, CARNE, .55); } }
    for (let i = 0; i < 3 + g; i++) { const X = x - 3 + dado(i, n) * 7, l = 3 + dado(i, n, 4) * (5 + g * 3); for (let v = 0; v < l && y + v < H; v++) px(X, y + 2 + v, v > l - 2 ? S3 : S2, .88); } // escorre
    for (let i = 0; i < 12; i++) px(x - 6 + dado(i, n, 7) * 13, y - 5 + dado(i, n, 8) * 13, S2, .6);
  }
  /** corpo de peça pequena: poucos pontos, forma clara. Um borrão cheio lê melhor que muitos pontos soltos */
  function miudo(px, f, H, metal) {
    const { x, y, n, g, t } = f, e = g > 1 ? 1 : 0;
    if (metal) { for (let v = -1; v <= 1; v++) for (let u = -1 - e; u <= 1 + e; u++) px(x + u, y + v, [12, 11, 12]); px(x, y, g > 1 ? [255, 132, 40] : [60, 56, 56]); for (let i = 1; i < 4 + g; i++) { px(x + 1 + e + i * .7, y - i, [12, 11, 12]); if (i < 3 + e) px(x - 1 - i, y + i * .8, [12, 11, 12]); } return; }
    if (t === "fogo") { for (let v = -3; v <= 3; v++) for (let u = -2; u <= 2; u++) { const r = Math.hypot(u, v * .8); if (r < 2.7) px(x + u, y + v, r < 1.1 ? [132, 48, 30] : [22, 14, 13], .95); } return; }
    if (t === "bala") { for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) px(x + u, y + v, u || v ? S1 : S3); if (e) px(x + 2, y, S1); }
    else for (let i = 0; i < 5 + e; i++) { px(x - 2 + i, y - 1 + i * .5, S3); px(x - 2 + i, y + i * .5, S1); }
    for (let c = 0; c < 2; c++) for (let v = 0, l = 3 + g * 2 + dado(c, n) * 3; v < l && y + v < H; v++) px(x + c, y + 2 + v, S2, .95);
  }
  function racha(px, f) {
    const { x, y, n, g } = f; for (let k = 0; k < 3 + g; k++) { let a = k / (3 + g) * 6.3 + dado(k, n), X = x, Y = y; const l = 4 + dado(k, n, 2) * (4 + g * 2); for (let i = 0; i < l; i++) { X += Math.cos(a); Y += Math.sin(a); a += (dado(i, k, n) - .5) * 1.2; px(X, Y, [8, 8, 9]); if (i % 2) px(X, Y - 1, [150, 150, 156], .5); } }
    for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) { const r = Math.hypot(u, v) + dado(u + 9, v + 9, n); if (r < 1.5 + g * .3) px(x + u, y + v, g > 1 ? [255, 132, 40] : [40, 38, 40]); else if (r < 3) px(x + u, y + v, [10, 9, 10], .95); }
  }
  /** ponto sorteado que cai mesmo em cima do corpo, não no vazio em volta */
  function ponto(q) { const w = q.im.width, h = q.im.height, d = q.im.data; for (let i = 0; i < 40; i++) { const x = (.15 + R() * .7) * w / E | 0, y = (.12 + R() * .62) * h / E | 0; if (d[((y * E + 1) * w + x * E + 1) * 4 + 3] > 90) return [x, y]; } return null; }
  function abreFerida(c, os, b, fonte) {
    const pesos = os.map((o, i) => c.q[i] ? (b && b.falta && b.falta.has(i) ? 0 : (o.t === "peito" ? 3 : o.t === "bacia" || o.t === "braco" || o.t === "coxa" ? 1.6 : o.t === "cabeca" ? 1.3 : .8) + (b && b.pm && b.pm[i] ? 5 * b.pm[i] / Math.max(1, ...Object.values(b.pm)) : 0)) / (1 + 1.3 * c.l.filter((f) => f.i === i).length) : 0);
    let s = R() * pesos.reduce((a, v) => a + v, 0), i = 0; while (i < pesos.length - 1 && (s -= pesos[i]) > 0) i++; const p = c.q[i] && ponto(c.q[i]); if (!p) return -1; c.l.push({ i, x: p[0], y: p[1], n: R() * 99 | 0, g: Math.min(3, c.n - 1), t: fonte }); return i;
  }
  const grau = (z) => { const f = z.hp / (z.maxHp || 1); let n = 0; for (const v of NIVEL) if (f <= v) n++; return z.hp <= 0 ? 5 : n; };
  /** confere a vida; quando cai um degrau, abre feridas novas e repinta só o que mudou */
  function confere(z, chave, partes, os, b) {
    const n = grau(z); let c = C.get(z); if (c && c.chave !== chave) { C.delete(z); c = null; } if (!n && !c) return null; if (!c) c = abre(z, chave, partes); let novo = 0; if (n < c.n) return c; // chefe que se cura não fecha ferida
    if (n > c.n) { const u = b && b.ult || z._ultF || {}, t = u.src === "fire" || u.src === "boom" ? "fogo" : u.src === "melee" ? "corte" : "bala"; while (c.n < n) { c.n++; for (let k = 0; k < (c.mini ? 1 + (c.n > 1 ? 1 : 0) : 2 + (c.n > 2 ? 1 : 0)); k++) abreFerida(c, os, b, k ? R() < .5 ? "corte" : t : t); } c.sujo = [0, .06, .12, .18, .24, .3][c.n]; novo = 1; }
    if (novo) { for (let i = 0; i < c.q.length; i++) if (c.q[i]) pinta(c, i); c.abriu = 1; } return c;
  }
  const chefe = (z) => z && (z.boss || z.vil && z.vil !== "antena" && z.vil !== "drone" || z.nome === "O MAQUINISTA" || z.lider);
  /** chefe de esqueleto: chamado logo antes de desenhar. Devolve as peças machucadas e ajusta postura */
  function zumbi(b) {
    const z = b.o; if (!chefe(z) || z.capa) return null; const cp = window.CORPOS && CORPOS.de(b); if (b.cpN && !cp) return null; const c = confere(z, cp ? "cp-" + cp.n : b.esp, cp ? cp.sub : b.e3.os.map((o) => o.c), b.e3.os, b); if (!c) return null; if (c.n >= 3 && b.e3.id.coxaP != null) b.manca.P = Math.max(b.manca.P, [0, 0, 0, .35, .6, .85][c.n]); b.ferido = c.n; return c.sub;
  }
  /** Agente 000 e outros atores: as peças vestidas são a base */
  function ator(p, v) { const z = p.dono; if (!z) return null; const M = PONTE.G.B.E.marcos, c = confere(z, "ator-" + p.ator, v.sub, M.os, null); p.ferido = c ? c.n : 0; return c ? c.sub : null; }
  const faisca = (x, y, n) => { for (let i = 0; i < n; i++) PONTE.G.part.push({ x, y, z: 14, s: .6 + R() * .7, c: [8, 4.4, 1], a: 1, vx: (R() - .5) * 260, vy: 30 + R() * 150, g: 420, vida: .25 + R() * .4 }); };
  /** sangue, faísca e fumaça de quem está ferido, no tempo do mundo */
  function passo(dt) {
    const G = PONTE.G; if (!G || !G.CB || !(dt > 0)) return; for (const z of S.zs) { if (!chefe(z) || z.state === "dead") continue; const c = C.get(z); if (!c) continue; const b = z._nr, X = b ? b.x : z.x * 90 / 62, y0 = b ? b.y : 0, d = z.face || 1;
      if (c.abriu) { c.abriu = 0; S.cam.shake = Math.max(S.cam.shake, 5); if (c.metal) for (let i = 0; i < 3; i++) faisca(X + (R() - .5) * 26, y0 + 40 + R() * 40, 9); else G.CB.sangue(X, y0 + 62, (b ? b.z : 0) + 4, -d, 34, 1.2); if (b && b.e3.id.peito != null) { b.vel[b.e3.id.peito] -= 9; b.vel[b.e3.id.cabeca] += 11; } }
      if (c.n < 2 || (c.pinga -= dt) > 0) continue; c.pinga = [9, 9, 1.5, .9, .5, .28][c.n] * (.7 + R() * .6); if (c.metal) { faisca(X + (R() - .5) * 22, y0 + 30 + R() * 50, 3 + c.n); if (c.n > 2) G.part.push({ x: X, y: y0 + 66, z: 12, s: 5, c: [.12, .12, .13], a: .5, vx: 8, vy: 30, g: -8, vida: 1.2 }); } else G.CB.sangue(X + (R() - .5) * 12, y0 + 30 + R() * 34, (b ? b.z : 0) + 4, R() < .5 ? -1 : 1, 2 + c.n, .22); }
  }
  return { zumbi, ator, passo, grau, NIVEL, de: (z) => C.get(z) };
})();

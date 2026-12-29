// A GÓTICA DO POSTO: a mesma pessoa em dois lugares.
// 1. No mapa da van sem fim ela fica encostada ao lado do caixa da conveniência, fumando. Entrou infectado na loja, ela pega a 12, atira, bombeia, recarrega e volta para o posto dela.
// 2. No balcão da loja ela aparece da cintura para cima, atrás do tampo. A loja inteira é pintada numa tela só, para produto, prateleira e gente receberem a mesma luz.
"use strict";
window.GOTICA = (() => {
  const K = 90 / 62, CH = 322, R = Math.random, rnd = (a, b) => a + R() * (b - a), cl = (v, a, b) => v < a ? a : v > b ? b : v, suave = (u) => { u = cl(u, 0, 1); return u * u * (3 - 2 * u); };
  // =================================================================== NO MAPA
  const TX = {}, IM = { f: 8, g: 8, d: 8, r: 8, a: 8 }; let G = null, pediu = 0;
  const carrega = () => { if (pediu || typeof MOTOR === "undefined" || !MOTOR.textura) return; pediu = 1; for (const k in IM) for (let i = 0; i < IM[k]; i++) { const m = new Image(); m.onload = () => { TX[k + i] = MOTOR.textura(m); }; m.src = "noir/pecas/etapas/got-" + k + i + ".png"; } };
  /** ponta da brasa em cada quadro: [x a partir do pé, altura], em pixels da arte */
  const BR = { f0: [17, 98], f1: [16, 88], f2: [12, 94], f3: [15, 105], f4: [15, 104], f5: [-14, 104], f6: [-24, 100], f7: [10, 59], g0: [18, 98], g1: [17, 96], g2: [18, 91], g3: [20, 88], g4: [8, 93], g5: [-11, 45], g6: [20, 48], g7: [17, 95], d0: [11, 105], d2: [10, 98], d4: [1, 112], d5: [6, 105], d6: [6, 105], d7: [10, 107], r0: [9, 104], r1: [8, 103], r2: [7, 102], r3: [10, 110], r4: [9, 111], a0: [13, 103], a1: [14, 101], a2: [12, 103], a3: [10, 106], a4: [13, 103], a5: [13, 101], a6: [13, 103], a7: [13, 104] };
  // o ciclo de quem não tem pressa: traga, olha a porta, mexe no cabelo, bate a cinza, boceja. Uns 40 segundos até repetir
  const TRAGA = [["f2", .16], ["f3", .9, 1], ["f4", .8, 1], ["f2", .16], ["f5", .5], ["f6", 1.3, 2], ["f0", .3]], VIDA = [["f0", 1.8], ["f1", 1.1], ["f0", .9], ...TRAGA, ["f0", 1.2], ["g1", 1.7], ["f0", .6], ["f7", .3], ["f1", .16], ["f7", .5], ["f0", 1.3], ["g2", 1.9], ...TRAGA, ["g3", 1.4], ["f0", 1.6], ["g7", 2.2], ["f1", .8], ["g4", 1.5], ["f1", .5], ["f0", 1.1], ...TRAGA, ["g6", 2], ["g5", .5], ["g6", .3], ["g5", .5], ["g6", 1], ["f0", 1.2], ["g1", 1.2], ["g2", 1]];
  const E_ = 88 / 124, EP = 88 / 90, TIROS = 6, ALC = 205, som = (n, v = .8) => { try { FXP.som(n, G.x, v, { rev: 0 }); } catch (e) {} }, muda = (st) => { G.st = st; G.t = 0; G.n = 0; };
  /** x0 e x1 = paredes da loja; casa = o lugar dela, em unidades do jogo */
  function entra(x0, x1, casa) { carrega(); G = { x: casa, y: CH, lar: casa /* não usar "casa": no resto do jogo esse campo diz em que casa a pessoa entrou, e o tiro não atravessa parede */, x0, x1, face: 1, vf: 1, st: "fuma", t: 0, n: 0, i: 0, mun: TIROS, q: "f0", pz: 0, ex: 1, fum: 0, solta: 0, cash: 0, vis: 0 }; }
  function sai() { G = null; }
  const vira = (l) => { if (l && l !== G.face) { G.face = l; G.vf = 0; } };
  function passo(dt, forca = 1) {
    if (!G) return; const g = G; g.t += dt; g.vf += dt; g.visto = S.player && S.player.x > g.x0 - 40;
    let b = null, d = 1e9; for (const z of S.zs) { if (z.state === "dead" || z.fora || z.etapa /* dormindo: ela deixa quieto até alguém acordar */ || z.x < g.x0 + 3 || z.x > g.x1) continue; const q = Math.abs(z.x - g.x); if (q < d) { d = q; b = z; } }
    const T = g.t;
    if (g.st === "fuma") { const p = VIDA[g.i % VIDA.length]; g.q = p[0]; g.ar = p[2] || 0; if (T > p[1]) { g.i++; g.t = 0; } if (b) { muda("pega"); som("arma_bomba", .8); vira(Math.sign(b.x - g.x)); } }
    else if (g.st === "pega") { g.q = T < .16 ? "d0" : "d1"; if (T > .34) muda("mira"); }
    else if (g.st === "mira") { if (!b) { if (g.q !== "d2" || T > .9) muda("descansa"); return; } vira(Math.sign(b.x - g.x)); if (g.mun < 1) return muda("recarrega"); if (d > ALC) return muda("anda"); g.q = "d2"; if (T > .24) tiro(b, forca); }
    else if (g.st === "tiro") { g.q = T < .07 ? "d3" : T < .24 ? "d4" : T < .42 ? "d5" : T < .58 ? "d6" : "d2"; if (T > .24 && !g.n) { g.n = 1; som("arma_bomba", .9); capsula(); } if (T > .66) muda("mira"); }
    else if (g.st === "anda") { if (!b || d < ALC * .8) return muda("mira"); vira(Math.sign(b.x - g.x)); anda(g.face, 58, dt); }
    else if (g.st === "recarrega") { const k = T / .46 | 0, u = T % .46; g.q = u < .16 ? "r0" : u < .32 ? "r1" : "r2"; if (k > g.n) { g.n = k; g.mun++; som("arma_pente_entra", .55); } if (g.mun >= TIROS || b && d < 60 && g.mun > 1) { som("arma_bomba", .9); muda("mira"); } }
    else if (g.st === "descansa") { g.q = T < .5 ? "d7" : T < 1.7 ? "r3" : "r4"; if (b) return muda("mira"); if (g.mun < TIROS && T > .5) return muda("recarrega"); if (T > 3) muda("volta"); }
    else if (g.st === "volta") { if (b) return muda("mira"); const q = g.lar - g.x; if (Math.abs(q) > 3) { vira(Math.sign(q)); anda(g.face, 40, dt); } else { g.x = g.lar; vira(S.player && S.player.x < g.x ? -1 : 1); g.q = "d0"; if (g.n++ > 14) { g.i = 0; muda("fuma"); } } }
  }
  function anda(l, v, dt) { G.x = cl(G.x + l * v * dt, G.x0 + 26, G.lar + 4); G.pz += v * dt / 6.2; const n = G.pz | 0; G.q = "a" + n % 8; if (n !== G.pn) { G.pn = n; if (n % 4 === 0) try { CINE.som.toca("passo"); } catch (e) {} } }
  const boca = () => [G.x * K + G.face * 41 * E_, 102 * E_];
  function tiro(b, forca) {
    const g = G, [x, y] = boca(); g.mun--; muda("tiro"); g.q = "d3"; som("tiro_shotgun", 1); S.cam.shake = Math.max(S.cam.shake || 0, 3); g.luz = .12;
    for (let i = 0; i < 9; i++) PONTE.G.part.push({ x, y, z: -6, s: rnd(.7, 1.5), c: [8, 4, 1], a: 1, vx: g.face * rnd(60, 300), vy: rnd(-55, 55), vida: rnd(.05, .15), dx: 3 * g.face, dy: 0 }); fumo(x, y, 5, g.face * 34); try { PONTE.G.CB.fx("clarM", x, y, { dir: g.face, z: -6, em: .3, fps: 60 }); } catch (e) {}
    // o chumbo abre: pega quem está na frente, mais forte de perto e mais fraco em quem está atrás
    const L = S.zs.filter((z) => z.state !== "dead" && !z.fora && (z.x - g.x) * g.face > -8 && Math.abs(z.x - g.x) < ALC + 30).sort((p, q) => Math.abs(p.x - g.x) - Math.abs(q.x - g.x)).slice(0, 3);
    S.byBot = g; try { L.forEach((z, i) => { const d = Math.abs(z.x - g.x); PONTE.G.linha.push({ x: (x + z.x * K) / 2, y: y + 1, z: -4, s: .7, c: [7, 4.6, 1.6], a: .8, dx: z.x * K - x, dy: rnd(-6, 6) }); hurtZ(z, (d < 70 ? 150 : 105) * forca * [1, .55, .3][i], false, "gun", g.face, z.x, z.y - rnd(28, 40)); if (z.state !== "dead" && !z.boss && z.v !== "bruta") z.x += g.face * 7; }); } finally { S.byBot = 0; }
  }
  function capsula() { const x = G.x * K + G.face * 9, y = 86 * E_; PONTE.G.part.push({ x, y, z: -5, s: 2, c: [.85, .1, .07], a: 1, vx: -G.face * rnd(26, 60), vy: rnd(80, 125), g: 380, vida: 3.2, luz: 1, ch: 1, caps: 1, dx: 1.6, dy: .8, gira: rnd(12, 26) }); }
  function fumo(x, y, n, vx = 0) { for (let i = 0; i < n; i++) PONTE.G.part.push({ x: x + rnd(-1, 1), y: y + rnd(-1, 1), z: -7 + rnd(-2, 2), s: rnd(1.1, 2), c: [.62, .64, .66], a: .3, vx: vx + rnd(-3, 3), vy: rnd(7, 15), vida: rnd(1.1, 2.1), cres: 3.4, luz: 1, nuv: .34 }); }
  function desenha(PL, LZ, dt, tempo) {
    if (!G) return; const g = G, t = TX[g.q] || TX.f0; if (!t) return; const x = g.x * K, z = -10, h = t.h * EP, ex = (.3 + .7 * suave(g.vf / .15)), Q = ATOR.quad, parado = /^[fg]|^r[34]|^d[07]/.test(g.q), sob = parado ? (Math.sin(tempo * 1.7) * .5 + .5) * .9 : 0;
    const faixa = (a, b, y0, y1) => PL.push(Q(t, x, y0, z, 0, { ay: 0, e: EP, d: g.face, ex, ey: (y1 - y0) / h, rug: .82, cor: [1.02, 1, 1, 0], uv: [0, 1 - b, 1, 1 - a] })); if (parado) { faixa(0, .55, 0, h * .55); faixa(.55, 1, h * .55, h + sob); } else faixa(0, 1, 0, h);
    const q = BR[g.q]; if (q) { const bx = x + g.face * q[0] * E_, by = q[1] * E_ + sob, puxa = g.st === "fuma" && g.ar === 1; PONTE.G.linha.push({ x: bx, y: by, z: z + 1, s: puxa ? 1.1 : .75, c: puxa ? [8, 2.6, .5] : [4, 1.1, .2], a: 1, dx: .6, dy: 0 }); if (puxa) LZ.push({ x: bx, y: by, z: z + 10, r: 34, c: [1, .42, .14], i: 1.5 }); if ((g.fum -= dt) < 0) { g.fum = puxa ? .5 : .16; fumo(bx, by + 1, 1); } if (g.st === "fuma" && g.ar === 2 && g.t > .15 && g.t < 1 && (g.solta -= dt) < 0) { g.solta = .05; fumo(x + g.face * 9 * E_, 109 * E_, 1, g.face * 24); } }
    if ((g.luz = (g.luz || 0) - dt) > 0) { const [bx, by] = boca(); LZ.push({ x: bx + g.face * 8, y: by, z: 4, r: 250, c: [1, .62, .26], i: 2.6 }); }
  }
  // =================================================================== NO BALCÃO
  const W = 1672, H = 941, B = 4, CEL = 292, img = (u) => { const i = new Image(); i.decoding = "async"; i.src = u; return i; }; let FD = null, FO = null, cv = null, x = null, LUZM = null, FEIXE = null, FRIO = null, POEIRA = null, ligado = 0, quadro = 0, itens = [], pres = -1, base = null, sujo = 1, fila = [], ti = 0, tq = 0, fm = [], t0 = 0, ult = 0, sopro = 0;
  const PO = [[34, 88], [34, 88], [34, 88], [38, 88], [42, 102], [98, 130], [148, 150], [142, 156], [146, 148], [59, 112], [35, 86], [35, 86], [33, 87], [34, 88], [114, 283], [35, 88], [38, 88], [40, 89], [29, 88], [40, 88], [158, 256], [152, 277], [151, 277], [73, 55], [47, 117], [141, 278], null, null, null, [136, 163], [141, 140], [39, 88]];
  const olha = [[0, 1100], [1, 60], [2, 90], [1, 60], [0, 1500]], traga = [[4, 120], [5, 120], [6, 240], [7, 950], [8, 800], [6, 130], [5, 120], [9, 140], [10, 650], [11, 700], [12, 950], [10, 160], [13, 700], [15, 300]], cinza = [[9, 130], [14, 260], [14, 120], [25, 160], [14, 420], [9, 130], [15, 500]], janela = [[17, 170], [18, 2100], [17, 160], [19, 700]], cabelo = [[9, 120], [24, 1000], [16, 700]], bocejo = [[20, 260], [21, 1350], [22, 480], [20, 200], [9, 120]], testa = [[9, 120], [23, 1500], [9, 120]], novo = [[25, 420], [26, 900], [27, 650], [28, 520], [29, 1050], [30, 1150], [31, 500]];
  const CICLO = [olha, traga, olha, janela, cinza, olha, traga, cabelo, olha, bocejo, olha, traga, testa, olha, cinza, [[3, 1100]], novo].flat();
  const GX = 735, GY = 629, lamp = (px, py) => { const dx = Math.max(0, Math.abs(px - 878) - 252), dy = Math.max(0, py - 80); return 1 / (1 + (dx * dx + dy * dy * .55) / 105e3); };
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], tela = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  /** a luz da loja, em blocos do tamanho do pixel do cenário: um mapa que escurece e colore tudo, e três feixes que ficam no ar */
  function luzes() {
    const w = W / B | 0, h = Math.ceil(H / B), faz = (f) => { const c = tela(w, h), q = c.getContext("2d"), d = q.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = f(i * B + 2, j * B + 2, (bayer[j % 4 * 4 + i % 4] + .5) / 16), k = (j * w + i) * 4; d.data[k] = v[0]; d.data[k + 1] = v[1]; d.data[k + 2] = v[2]; d.data[k + 3] = v[3] == null ? 255 : v[3]; } q.putImageData(d, 0, 0); return c; }, deg = (v, n, b) => Math.floor(v * n + b) / n;
    LUZM = faz((px, py, b) => { const l = lamp(px, py), gd = px > 1285 && px < 1592 && py > 226 && py < 692 && !(px < 1408 && py > 598), dx = Math.max(0, 1300 - px, px - 1585), dy = Math.max(0, 240 - py, py - 690), fr = gd ? 0 : 1 / (1 + (dx * dx + dy * dy) / 9e3), lua = 1 / (1 + ((px - 110) ** 2 + (py - 260) ** 2) / 3e4) * .22, q = (v) => 255 * cl(deg(v, 48, .5), 0, 1); if (gd) return [215, 240, 250]; return [q(.3 + l * .8 + fr * .08), q(.32 + l * .77 + fr * .22 + lua * .5), q(.4 + l * .6 + fr * .3 + lua)]; });
    FEIXE = faz((px, py, b) => { const u = (py - 92) / 800; if (u < 0 || u > 1) return [0, 0, 0, 0]; const meio = 878, larg = 246 + u * 330, d = Math.abs(px - meio) / larg; if (d > 1) return [0, 0, 0, 0]; const raia = .78 + .22 * Math.sin((px - meio) / larg * 19 + 1.3) * Math.sin((px - meio) / larg * 7), a = Math.pow(1 - u, 1.25) * Math.min(1, (1 - d) * 3.2) * raia; return [222, 240, 226, 255 * deg(a * .4, 60, b * .5)]; });
    FRIO = faz((px, py, b) => { let a = 0; if (py > 215 && py < 941) { const e = px < 1290 ? (1290 - px) / 330 : px > 1590 ? (px - 1590) / 130 : 0, f = py > 700 ? (py - 700) / 300 : py < 240 ? (240 - py) / 90 : 0; if (e < 1 && f < 1) a = (1 - e) * (1 - e) * (1 - f) * (e ? .2 : .17); } return [120, 205, 235, 255 * deg(a, 60, b * .5)]; });
    POEIRA = Array.from({ length: 46 }, () => ({ x: rnd(560, 1210), y: rnd(120, 800), v: rnd(3, 10), f: R() * 6, s: R() < .8 ? 3 : 4 }));
  }
  const pronto = (i) => i && i.complete && i.naturalWidth, IMG = {}, foto = (u) => IMG[u] || (IMG[u] = img(u));
  function silhueta(im, w, h) { const c = tela(w, h), q = c.getContext("2d"); q.imageSmoothingEnabled = false; q.drawImage(im, 0, 0, w, h); q.globalCompositeOperation = "source-in"; q.fillStyle = "#04050a"; q.fillRect(0, 0, w, h); return c; }
  /** fundo com os produtos: só refaz quando algo muda. Produto que já é seu some da prateleira? Não: fica apagado, para o preço não perder o dono */
  function montaBase() {
    base = base || tela(W, H); const q = base.getContext("2d"); q.imageSmoothingEnabled = false; q.globalAlpha = 1; q.drawImage(FD, 0, 0, W, H); let falta = 0;
    for (const o of itens) { const im = o.im || foto(o.src); if (!(o.im || pronto(im))) { falta = 1; continue; } const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, w = Math.round(iw * o.e), h = Math.round(ih * o.e), X = Math.round(o.cx - w / 2), Y = Math.round(o.pe - h); o.cx0 = X; o.cy0 = Y; o.w = w; o.h = h; o.fig = im; if (o.onde === "balcao") continue;
      const s = silhueta(im, w, h); q.globalAlpha = o.onde === "parede" ? .5 : .34; if (o.onde === "parede") { q.drawImage(s, X + 6, Y + 10); q.globalAlpha = .25; q.drawImage(s, X + 10, Y + 15); } else q.drawImage(s, X + 7, Y - 3, w, h + 3);
      if (o.onde !== "parede") { q.globalAlpha = .6; q.fillStyle = "#040507"; q.fillRect(X + 3, o.pe - 4, w - 6, 4); q.globalAlpha = .35; q.fillRect(X - 3, o.pe - 3, w + 10, 3); }
      q.globalAlpha = o.tem ? .72 : 1; q.drawImage(im, X, Y, w, h); q.globalAlpha = 1;
      if (o.onde === "prateleira") { const g = q.createLinearGradient(0, o.topo, 0, o.topo + 60); g.addColorStop(0, "rgba(3,4,8,.62)"); g.addColorStop(1, "rgba(3,4,8,0)"); q.fillStyle = g; q.fillRect(X - 4, o.topo, w + 12, 60); }
      if (o.onde === "geladeira") { q.globalAlpha = .5; q.fillStyle = "#e4fbff"; q.fillRect(X + 2, Y + 3, 2, h - 8); q.globalAlpha = .16; q.globalCompositeOperation = "lighter"; q.drawImage(im, X, Y, w, h); q.globalCompositeOperation = "source-over"; q.globalAlpha = 1; }
      // os ganchos do painel passam por cima da arma: é neles que ela está pendurada
      if (o.onde === "parede") for (const gx of o.ganchos) q.drawImage(FD, (gx - 14) * FD.naturalWidth / W, (o.gy + 1) * FD.naturalHeight / H, 30 * FD.naturalWidth / W, 17 * FD.naturalHeight / H, gx - 14, o.gy + 1, 30, 17); }
    // vidro da geladeira: reflexo parado por cima das garrafas
    q.save(); q.beginPath(); q.rect(1292, 230, 132, 368); q.rect(1447, 230, 134, 460); q.clip(); q.globalCompositeOperation = "screen"; q.fillStyle = "rgba(150,215,235,.10)"; for (const [a, l] of [[1330, 26], [1372, 9], [1500, 34], [1552, 10]]) for (let j = 0; j < 460; j += B) q.fillRect(Math.round((a - j * .32) / B) * B, 230 + j, l, B); q.restore(); sujo = falta;
  }
  function prox(now) { if (fila.length) { const [n, t] = fila.shift(); tq = n; ti = now + t; return; } const c = CICLO[quadro++ % CICLO.length]; tq = c[0]; ti = now + c[1]; if (tq === 11) sopro = now + 1500; }
  function pinta(now) {
    if (!ligado) return; requestAnimationFrame(pinta); if (now - ult < 48) return; const dt = Math.min(.1, (now - ult) / 1000 || .05); ult = now; if (!pronto(FD)) return; if (!LUZM) luzes(); if (sujo) montaBase(); if (now > ti) prox(now);
    const s = (now - t0) / 1000; x.imageSmoothingEnabled = false; x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; x.drawImage(base, 0, 0);
    // ela: sombra na parede, corpo, sombra do braço no tampo. O peito sobe um pixel da arte quando respira
    const gx = GX - CEL / 2, gy = GY - CEL, ar = Math.sin(s * 1.5) > .15 ? -3 : 0, corte = 212; if (pronto(FO)) { const sx = tq % 8 * CEL, sy = (tq / 8 | 0) * CEL, poe = (im, a, b, dx, dy) => { x.drawImage(im, a, b, CEL, corte, dx, dy + ar, CEL, corte); x.drawImage(im, a, b + corte, CEL, CEL - corte, dx, dy + corte, CEL, CEL - corte); if (ar) x.drawImage(im, a, b + corte - 3, CEL, 3, dx, dy + corte - 3, CEL, 3); };
      if (!FO.sil) { FO.sil = silhueta(FO, FO.naturalWidth, FO.naturalHeight); } x.save(); x.beginPath(); x.rect(0, 0, W, 601); x.clip(); x.globalAlpha = .3; poe(FO.sil, sx, sy, gx + 20, gy + 16); x.globalAlpha = .2; poe(FO.sil, sx, sy, gx + 30, gy + 24); x.restore(); x.globalAlpha = .55; x.fillStyle = "#050406"; x.fillRect(gx + 2, GY - 6, CEL - 8, 10); x.globalAlpha = .28; x.fillRect(gx - 8, GY - 2, CEL + 18, 11); x.globalAlpha = 1; poe(FO, sx, sy, gx, gy); }
    for (const o of itens) if (o.onde === "balcao" && o.fig) { x.globalAlpha = .55; x.fillStyle = "#050406"; x.fillRect(o.cx0 + 2, o.pe - 5, o.w - 2, 7); x.globalAlpha = .28; x.fillRect(o.cx0 - 5, o.pe - 2, o.w + 16, 8); x.globalAlpha = o.tem ? .72 : 1; x.drawImage(o.fig, o.cx0, o.cy0, o.w, o.h); x.globalAlpha = 1; }
    // a mesma luz para tudo, e a lâmpada velha que falha
    const fal = Math.sin(s * 2.1) > .985 || Math.sin(s * 13.7) * Math.sin(s * .73) > .93 ? .55 : 1; x.globalCompositeOperation = "multiply"; x.drawImage(LUZM, 0, 0, LUZM.width * B, LUZM.height * B); if (fal < 1) { x.fillStyle = "rgb(178,184,200)"; x.fillRect(0, 0, W, H); }
    const o = itens[pres]; if (o && o.fig) { x.globalCompositeOperation = "lighter"; x.globalAlpha = .45; x.drawImage(o.fig, o.cx0, o.cy0, o.w, o.h); }
    x.globalCompositeOperation = "screen"; x.globalAlpha = fal * (.94 + .06 * Math.sin(s * 1.1)); x.drawImage(noAr(gx, gy, ar), 0, 0); x.globalAlpha = .92 + .08 * Math.sin(s * 3.3); x.drawImage(FRIO, 0, 0, FRIO.width * B, FRIO.height * B); x.globalAlpha = 1;
    for (const p of POEIRA) { p.y += p.v * dt; p.x += Math.sin(s * .6 + p.f) * 5 * dt; if (p.y > 840) { p.y = 110; p.x = rnd(620, 1140); } const u = (p.y - 92) / 800, d = Math.abs(p.x - 878) / (246 + u * 330); if (d > 1) continue; x.globalAlpha = fal * (1 - d) * (1 - u) * (.35 + .3 * Math.sin(s * 1.7 + p.f)); x.fillStyle = "#eaf6e6"; x.fillRect(Math.round(p.x / 2) * 2, Math.round(p.y / 2) * 2, p.s, p.s); }
    fumaca(s, dt, now, gx, gy, ar); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
  }
  /** o feixe da lâmpada desce atrás dela: na frente do corpo passa só um terço, senão o preto da jaqueta vira cinza */
  let arC = null; function noAr(gx, gy, ar) { arC = arC || tela(W, H); const q = arC.getContext("2d"); q.imageSmoothingEnabled = false; q.globalCompositeOperation = "copy"; q.globalAlpha = 1; q.drawImage(FEIXE, 0, 0, FEIXE.width * B, FEIXE.height * B); if (FO.sil) { q.globalCompositeOperation = "destination-out"; q.globalAlpha = .7; q.drawImage(FO.sil, tq % 8 * CEL, (tq / 8 | 0) * CEL, CEL, CEL, gx, gy + ar, CEL, CEL - ar); } return arC; }
  /** fumaça em blocos: fio que sobe da brasa e a nuvem que ela solta depois da tragada */
  function fumaca(s, dt, now, gx, gy, ar) {
    const b = PO[tq]; if (b) { const bx = gx + b[0], by = gy + b[1] + (b[1] < 212 ? ar : 0), puxa = tq === 7 || tq === 8 || tq === 30 || tq === 29; if (puxa) for (const [r, a] of [[52, .10], [30, .16], [14, .3]]) { x.globalAlpha = a * (.8 + .2 * Math.sin(s * 9)); x.fillStyle = "#ff7a2a"; for (let j = -r; j < r; j += B) { const l = Math.floor(Math.sqrt(r * r - j * j) / B) * B; x.fillRect(Math.round(bx / B) * B - l, Math.round(by / B) * B + j, l * 2, B); } } x.globalAlpha = 1; x.fillStyle = puxa ? "#ffc060" : "#ff6a28"; x.fillRect(bx - 2, by - 2, 4, 4); if (!puxa && R() < dt * 15) fm.push({ x: bx, y: by - 4, t: 0, v: rnd(34, 48), d: rnd(2.6, 3.8), f: s * 2.2, r: 2, k: .34, w: 0 }); }
    if (now < sopro && (tq === 11 || tq === 12)) for (let i = 0; i < 2; i++) fm.push({ x: gx + (tq === 11 ? 152 : 160), y: gy + 118 + ar, t: 0, v: rnd(4, 22), d: rnd(1.6, 2.8), f: R() * 6, r: rnd(3, 6), k: .3, w: rnd(60, 130) });
    for (const p of fm) { p.t += dt; const u = p.t / p.d; p.y -= p.v * dt; p.x += (Math.sin(p.f + p.t * 2.4 + p.y * .02) * 13 * u + p.w * Math.pow(1 - u, 3)) * dt; const r = p.r + u * (p.w ? 26 : 9); x.globalAlpha = Math.max(0, p.k * (1 - u) * Math.min(1, p.t * 8)); x.fillStyle = "#c9d2d2"; const X = Math.round(p.x / B) * B, Y = Math.round(p.y / B) * B; for (let j = -Math.ceil(r / B); j <= r / B; j++) { const l = Math.round(Math.sqrt(Math.max(0, r * r - j * j * B * B)) / B) * B; if (l) x.fillRect(X - l, Y + j * B, l * 2, B); else if (!j) x.fillRect(X, Y, B, B); } } fm = fm.filter((p) => p.t < p.d);
  }
  /** abre a cena da loja dentro de "pai". itens = [{ cx, pe, e, onde, src|im, tem }] nas medidas do cenário (1672 x 941) */
  function balcao(pai) { if (!cv) { cv = tela(W, H); cv.className = "cena"; x = cv.getContext("2d"); FD = img("noir/cenas/conveniencia.webp"); FO = img("noir/pecas/loja/gotica.webp"); } pai.append(cv); if (ligado) return; ligado = 1; quadro = 0; fila = []; ti = 0; fm = []; ult = 0; sujo = 1; t0 = performance.now(); requestAnimationFrame(pinta); }
  const poe = (L) => { itens = L; pres = -1; sujo = 1; }, aponta = (i) => { pres = i; };
  /** reação curta, no meio do ciclo: comprou, ela dá meio sorriso; faltou dinheiro, levanta a sobrancelha */
  const reage = (k) => { fila = k === "compra" ? [[13, 1300], [0, 400]] : k === "sem" ? [[19, 1300], [2, 220], [0, 400]] : [[3, 700], [0, 900]]; ti = 0; if (quadro % CICLO.length) quadro = 0; };
  return { entra, sai, passo, desenha, balcao, fecha() { ligado = 0; }, poe, aponta, reage, W, H, get g() { return G; }, get q() { return tq; }, set q(n) { fila = [[n, 1e6]]; ti = 0; }, prepara() { carrega(); } };
})();

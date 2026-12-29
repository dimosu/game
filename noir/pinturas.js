// PINTURAS: a skin de arma e de granada que a pessoa tem na conta aparece na arte noir.
// A skin guarda o desenho antigo pintado. Aqui cada ponto da arma noir procura o mesmo lugar no desenho antigo: onde a
// skin mudou a cor, o ponto ganha a cor nova e fica com a luz e o volume da arte noir; onde não mudou, continua igual.
// Cada pessoa aparece com as skins dela: as minhas saem do ARMÁRIO, as do parceiro chegam pela rede (ARM.net).
// Skin feita no ESTÚDIO DE ARMAS em cima da arma noir (im.__noir) aparece ponto por ponto como foi desenhada.
// Arma feita no estúdio não tem arte noir: entra com o próprio desenho e a pose da arma que serviu de modelo.
// Skin ou arma animada (im.__an): cada quadro é uma pintura; quem segura decide qual aparece.
"use strict";
window.PINTURA = (() => {
  const G = () => PONTE.G, MAX = 4, ALTO = 372; // no máximo 4 pinturas da mesma arma no atlas, uma por jogador da sala
  const luma = (d, i) => (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255;
  const pontos = (c) => c.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, c.width, c.height);
  function caixa(im) { let a = 1e9, b = 1e9, c = -1, e = -1; for (let y = 0; y < im.height; y++) for (let x = 0; x < im.width; x++) if (im.data[(y * im.width + x) * 4 + 3] > 40) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); e = Math.max(e, y); } return c < 0 ? null : [a, b, c - a + 1, e - b + 1]; }

  /** devolve a função que pinta um desenho noir com a troca de cor entre dois desenhos antigos (padrão e skin) */
  function tinta(padrao, skin, molde) {
    const A = pontos(padrao), S = pontos(skin), ca = caixa(A), cs = caixa(S), cm = caixa(pontos(molde)); if (!ca || !cs || !cm) return null;
    let soma = 0, n = 0; for (let i = 0; i < S.data.length; i += 4) if (S.data[i + 3] > 40) { soma += luma(S.data, i); n++; } const media = Math.max(.08, soma / n);
    // o ponto pintado mais perto do lugar pedido, para a borda da arma noir não ficar sem cor
    const perto = (im, x, y) => { for (let r = 0; r < 6; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= im.width || Y >= im.height) continue; const i = (Y * im.width + X) * 4; if (im.data[i + 3] > 40) return i; } return -1; };
    return (c) => {
      const [o, x] = G().novo(c.width, c.height); x.drawImage(c, 0, 0); const D = x.getImageData(0, 0, o.width, o.height), d = D.data;
      let sm = 0, k = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 40) { sm += luma(d, i); k++; } const meio = Math.max(.06, sm / Math.max(1, k));
      // claridade do material em volta (madeira clara, aço escuro): a tinta cobre o material, só o volume fica
      const W1 = o.width + 1, I = new Float64Array(W1 * (o.height + 1)), Q = new Uint32Array(I.length); for (let y = 0; y < o.height; y++) for (let x1 = 0, a = 0, b = 0; x1 < o.width; x1++) { const i = (y * o.width + x1) * 4, t = d[i + 3] > 40; if (t) { a += luma(d, i); b++; } const j = (y + 1) * W1 + x1 + 1; I[j] = I[j - W1] + a; Q[j] = Q[j - W1] + b; }
      const volta = (x1, y1) => { const a = Math.max(0, x1 - 4), b = Math.min(o.width, x1 + 5), c1 = Math.max(0, y1 - 2) * W1, e = Math.min(o.height, y1 + 3) * W1; return (I[e + b] - I[e + a] - I[c1 + b] + I[c1 + a]) / Math.max(1, Q[e + b] - Q[e + a] - Q[c1 + b] + Q[c1 + a]); };
      for (let py = 0; py < o.height; py++) for (let px = 0; px < o.width; px++) {
        const i = (py * o.width + px) * 4; if (d[i + 3] < 40) continue; const u = (px + .5 - cm[0]) / cm[2], v = (py + .5 - cm[1]) / cm[3];
        const s = perto(S, Math.floor(cs[0] + u * cs[2]), Math.floor(cs[1] + v * cs[3])), a = perto(A, Math.floor(ca[0] + u * ca[2]), Math.floor(ca[1] + v * ca[3])); if (s < 0) continue;
        const dif = a < 0 ? 1 : Math.min(1, (Math.abs(S.data[s] - A.data[a]) + Math.abs(S.data[s + 1] - A.data[a + 1]) + Math.abs(S.data[s + 2] - A.data[a + 2])) / 60); if (dif <= .05) continue;
        const luz = Math.min(1.7, Math.max(.35, .45 + .55 * luma(d, i) / Math.max(meio, volta(px, py)))), piso = Math.max(1, .3 / media) ** .35;
        for (let q = 0; q < 3; q++) d[i + q] = Math.min(255, d[i + q] * (1 - dif) + S.data[s + q] * luz * piso * dif);
      }
      x.putImageData(D, 0, 0); return o;
    };
  }

  /** pinta a arma com o desenho exato do estúdio: pt.grip do desenho cai na mão da arma. O que se mexe (ferrolho, bomba) e o pente continuam soltos */
  function exata(o, im, pt) {
    const dx = Math.round(o.grip[0]) - pt.grip[0], dy = Math.round(o.grip[1]) - pt.grip[1], L = Math.max(0, -dx), T = Math.max(0, -dy), W = Math.max(o.w, dx + im.width) + L, H = Math.max(o.h, dy + im.height) + T;
    const le = (c, x, y) => { if (!c) return null; const [n, k] = G().novo(W, H); k.drawImage(c, x, y); return k.getImageData(0, 0, W, H); }, N = le(im, dx + L, dy + T), B = o.quadros.map((c) => le(c, L, T)), M = le(o.movel, L, T), P = le(o.pente, L, T), op = (d, i) => d && d.data[i + 3] > 40;
    const cor = (d, i) => d.data[i] << 16 | d.data[i + 1] << 8 | d.data[i + 2], troca = new Map(); let havia = 0, ficou = 0;
    for (let i = 0; i < N.data.length; i += 4) { const a = op(M, i) ? M : op(B[0], i) ? B[0] : op(P, i) ? P : null; if (!a) continue; havia++; if (!op(N, i)) continue; ficou++; const k = cor(a, i), q = troca.get(k) || new Map(), n = cor(N, i); q.set(n, (q.get(n) || 0) + 1); troca.set(k, q); }
    const nova = new Map(); for (const [k, q] of troca) nova.set(k, [...q].reduce((a, b) => b[1] > a[1] ? b : a)[0]);
    const poe = (d, i, n) => { d.data[i] = n >> 16; d.data[i + 1] = n >> 8 & 255; d.data[i + 2] = n & 255; d.data[i + 3] = 255; }, velha = (d, i) => { const n = nova.get(cor(d, i)); if (n != null) poe(d, i, n); }, inteira = ficou < havia * .6; // desenho de outra forma: a arma vira uma peça só
    const B0 = new Uint8ClampedArray(B[0].data);
    for (let i = 0; i < N.data.length; i += 4) {
      const n = op(N, i), m = op(M, i), b = B0[i + 3] > 40, p = op(P, i);
      B.forEach((d) => { if (inteira) { if (n) poe(d, i, cor(N, i)); else d.data[i + 3] = 0; return; } const tem = op(d, i); if (!m && n && (b || !p) && (!b || tem)) poe(d, i, cor(N, i)); else if (!m && !n && b) d.data[i + 3] = 0; else if (tem) velha(d, i); });
      if (inteira) continue; if (m) { if (n) poe(M, i, cor(N, i)); else M.data[i + 3] = 0; } if (p) { if (!m && !b) { if (n) poe(P, i, cor(N, i)); else P.data[i + 3] = 0; } else velha(P, i); }
    }
    const tela = (d) => { const [c, x] = G().novo(W, H); x.putImageData(d, 0, 0); return c; }, anda = (v) => v && [v[0] + L, v[1] + T, ...v.slice(2)], base = B.map(tela), mv = M && !inteira ? tela(M) : null, pe = P && !inteira ? tela(P) : null;
    const r = Object.assign({}, o, { w: W, h: H, w0: o.w, h0: o.h, dx: L, dy: T, base: base[0], quadros: base, movel: mv, pente: pe, q: base.map((c) => { const [t, x] = G().novo(W, H); for (const k of [pe, c, mv]) if (k) x.drawImage(k, 0, 0); return t; }) });
    for (const c of PONTOS) if (Array.isArray(o[c])) r[c] = anda(o[c]); return r;
  }
  const PONTOS = ["grip", "fore", "muz", "jan", "tubo", "pt", "pb", "pm"];

  const FEITA = {}; // "arma.skin.quadro" -> arma noir pintada (mesmos campos de G.ARMA)
  function antiga(id, skin) { return ARM.cut[id + "." + skin] || (ARM.q && ARM.q[id + "." + skin] ? ARM.img(id, skin) : null); }
  /** desenho antigo que manda na pintura e a animação dele, se tiver */
  function fonte(id, skin) { if (typeof ARM === "undefined" || !ARM.ok) return null; if (skin && skin !== "padrao") return antiga(id, skin); const W = WEAP[id]; return W && W.estudio ? deFab(id) : null; }
  const deFab = (id) => ARM.cut && ARM.cut[id + ".padrao"] || GUNS[id] && GUNS[id].img; // a arma do estúdio sem skin e sem acessório
  const daPele = (skin) => !!skin && typeof ARM !== "undefined" && ARM.ok && !!ARM.pele && ARM.pele.tem(skin); // uma das que servem em todas as armas
  /** f: quadro da animação (0 = parada) */
  function pintada(id, skin, f = 0) {
    const o = G().ARMA[id]; if (o && daPele(skin)) return geral(o, id + "." + skin, skin); const im = o && fonte(id, skin); if (!im) return o; const an = im.__an, propria = !skin || skin === "padrao"; if (propria && !an) return o; const c = an ? an.q[f] || an.q[0] : im, k = id + "." + skin + (an ? "." + f : ""), F0 = FEITA[k]; if (F0 && F0.de === c) return F0;
    if (propria) return FEITA[k] = Object.assign({}, o, { de: c, k, tx: null, base: c, quadros: [c], q: [c] });
    if (im.__noir) return FEITA[k] = Object.assign(exata(o, c, im.__noir), { de: c, k, tx: null });
    const pd = antiga(id, "padrao"), t = pd && tinta(pd, c, o.q[0]); if (!t) return o;
    return FEITA[k] = Object.assign({}, o, { de: c, k, tx: null, base: t(o.base), movel: o.movel && t(o.movel), pente: o.pente && t(o.pente), quadros: o.quadros.map(t), q: o.q.map(t) });
  }
  const DONO = new WeakMap(); /** quadro da animação para quem está segurando: sozinha, a cada tiro ou junto da recarga */
  function quadroDe(p, id, skin) {
    if (daPele(skin)) return 0; const im = fonte(id, skin), A = im && im.__an; if (!A) return 0; const t = performance.now(), em = ARM.NOVA.quadroEm; if (A.modo === "sempre" || A.modo === "vaivem") return em(A, t); if (!p || curW(p) && curW(p).id !== id) return 0;
    if (A.modo === "recarga") return p.relT > 0 ? em(A, Math.min(.999, Math.max(0, 1 - p.relT / (p.relMax || 1))) * A.total) : 0;
    let e = DONO.get(p); if (!e) DONO.set(p, e = { f: 0, t0: -1e9 }); if (p.flashT > e.f + 1e-4 && t - e.t0 >= A.total) e.t0 = t; e.f = p.flashT || 0; return t - e.t0 < A.total ? em(A, t - e.t0) : 0;
  }
  const veste = (o, de, k, t) => Object.assign({}, o, { de, k, tx: null, base: t(o.base), movel: o.movel && t(o.movel), pente: o.pente && t(o.pente), quadros: o.quadros.map(t), q: o.q.map(t) });
  /** skin que serve em todas as armas (ARM.pele): o motivo é pintado direto na arte noir. Guarda as últimas 60 armas pintadas */
  const GERAL = new Map();
  function geral(o, k, skin) { if (daViva(skin)) return naCache(GERAL, k, 60, o, () => veste(o, o, k, (c) => ARM.pele.peca(c, o.q[0], skin, null, solta(o, c)))); let r = GERAL.get(k); if (r && r.de === o) { GERAL.delete(k); GERAL.set(k, r); return r; } r = veste(o, o, k, ARM.pele.noir(o.q[0], skin)); GERAL.set(k, r); if (GERAL.size > 60) GERAL.delete(GERAL.keys().next().value); return r; }
  /** skin viva (ARM.pele.viva): fora da mão é o quadro parado, do tamanho da arma; na mão usa a versão com folga em volta, que se mexe */
  const daViva = (skin) => daPele(skin) && ARM.pele.viva(skin), solta = (o, c) => c === o.movel || c === o.pente;
  function naCache(C, k, max, de, faz) { let r = C.get(k); C.delete(k); if (!r || r.de !== de) r = faz(); C.set(k, r); if (C.size > max) C.delete(C.keys().next().value); return r; }
  const CHEIA = new Map(); function cheia(id, skin) {
    const o = G().ARMA[id], k = id + "." + skin; return naCache(CHEIA, k, 16, o, () => { const [L, T, D, B] = ARM.pele.FO, r = veste(o, o, k, (c) => ARM.pele.peca(c, o.q[0], skin, null, solta(o, c), 1)); for (const c of PONTOS) if (Array.isArray(o[c])) r[c] = [o[c][0] + L, o[c][1] + T, ...o[c].slice(2)];
      return Object.assign(r, { viva: 1, w0: o.w, h0: o.h, dx: L, dy: T, w: o.w + L + D, h: o.h + T + B, todo: geral(o, k, skin).q[0] }); });
  }
  /** todos os quadros já pintados da arma viva numa folha só (colunas = quadros, linhas = peças). Cada quadro é pintado na primeira vez que aparece */
  const FOLHA = new Map(); function folhaViva(id, skin) {
    const o = G().ARMA[id]; return naCache(FOLHA, id + "." + skin + CONFIG.gore, 4, o, () => { const [L, T, D, B] = ARM.pele.FO, P = [...o.quadros, o.movel, o.pente].filter(Boolean), w = o.w + L + D, h = o.h + T + B, [c, x] = G().novo(w * ARM.pele.quadros(), h * P.length); return { de: o, P, w, h, c, x, tem: new Set() }; });
  }
  /** cor viva ou clara acende sozinha: alfa 250 é "pintura de luz" no boneco.js (cor pura, sem a sombra da rua). O escuro da arma continua recebendo a luz do lugar */
  function acesa(d) { for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 251) continue; const a = Math.max(d[i], d[i + 1], d[i + 2]), b = Math.min(d[i], d[i + 1], d[i + 2]); if (a > 120 && (a - b > a * .4 || a > 195)) { const k = .56 + .2 * (a - b) / a; d[i] *= k; d[i + 1] *= k; d[i + 2] *= k; d[i + 3] = 250; } } } // a luz pura ainda passa pela exposição e pelo brilho da câmera: sem baixar aqui, olho, osso e fogo viravam borrão branco
  let RAS = null; /** troca no atlas o quadro da arma que está na mão */
  function anima(v, id, skin) {
    const f = ARM.pele.quadro(), o = v.o; if (v.f === f && v.fo === o) return; v.f = f; v.fo = o; const A = folhaViva(id, skin), O = A.de, a = v.a, B = G().B, ex = (o.dx - ARM.pele.FO[0]) * 3, ey = (o.dy - ARM.pele.FO[1]) * 3, W = o.w * 3, H = o.h * 3;
    if (!A.tem.has(f)) { A.tem.add(f); A.P.forEach((c, i) => A.x.drawImage(ARM.pele.peca(c, O.q[0], skin, f / ARM.pele.quadros(), solta(O, c), 1), f * A.w, i * A.h)); }
    if (!RAS || RAS.width < W || RAS.height < H) { RAS = document.createElement("canvas"); RAS.width = W; RAS.height = H; RAS.x = RAS.getContext("2d", { willReadFrequently: true }); } const x = RAS.x; x.imageSmoothingEnabled = false;
    A.P.forEach((c, i) => { const n = O.quadros.length, D = i < n ? [a.q[i]] : c === O.movel ? [a.mov] : [a.pente, a.pmao]; x.clearRect(0, 0, W, H); x.drawImage(A.c, f * A.w, i * A.h, A.w, A.h, ex, ey, A.w * 3, A.h * 3); if (o.so && i < n) x.drawImage(o.so, 0, 0, o.w, o.h, 0, 0, W, H); const d = x.getImageData(0, 0, W, H); acesa(d.data); for (const q of D) if (q) B.sobeDado(q.c[0], q.c[1], d); });
  }
  /** para telas: canvas com a arma viva se mexendo (ARM.espelha toca). Devolve null se a skin não é viva */
  const TOCA = new Map(); function tocando(id, skin) {
    nova(id); if (!daViva(skin) || !G().ARMA[id]) return null; const o = G().ARMA[id], a = comAc(cheia(id, skin), id), n = ARM.pele.quadros(), [L, T] = ARM.pele.FO; return naCache(TOCA, id + "." + skin + CONFIG.gore, 2, a, () => { const l = []; for (let f = 0; f < n; f++) { const c = ARM.pele.peca(o.q[0], o.q[0], skin, f / n, 0, 1); if (!a.so) { l.push(c); continue; } const [t, x] = G().novo(a.w, a.h); x.drawImage(c, a.dx - L, a.dy - T); x.drawImage(a.so, 0, 0); l.push(t); } return { de: a, c: ARM.vivo(l, { ms: ARM.pele.VOLTA / n, modo: "sempre" }) }; }).c;
  }
  /** miniatura do ARMÁRIO: sem acessório basta o desenho inteiro, sem separar pente e ferrolho */
  function miniatura(id, skin) { const o = G().ARMA[id]; if (!o || !ARM.pele || !ARM.pele.tem(skin)) return null; try { if (Object.keys(ARM.accEq(id)).length) return null; } catch (e) {} return ARM.pele.mini(id, skin, o.q[0]); }

  /** acessórios do armário (luneta, silenciador, coronha...) por cima da arma já pintada. A tela cresce para caber o que passa da ponta */
  const COMAC = {}, FOLGA = [10, 9, 18, 8];
  function comAc(o, id) {
    let ts = []; try { ts = Object.values(ARM.accEq(id)).sort(); } catch (e) {} if (!o || !ts.length) return o; const pd = antiga(id, "padrao"), A = ARM.accDe(id); if (!pd) return o; const k = id + (o.k || "") + ts.join(), f = COMAC[k], ex = o.dx || 0, ey = o.dy || 0; if (f && f.mae === o) return f;
    const [L, T, D, B] = FOLGA, kx = (o.w0 || o.w) / pd.width, ky = (o.h0 || o.h) / pd.height, W = o.w + L + D, H = o.h + T + B, P = ts.map((t) => A[t] && { m: A[t], c: ARM.corta(id + ".acc-" + t) }).filter((q) => q && q.c);
    const cresce = (c, ac) => { if (!c) return c; const [n, x] = G().novo(W, H); x.drawImage(c, L, T); if (ac) for (const q of P) x.drawImage(q.c, Math.round(L + ex + q.m.o[0] * kx), Math.round(T + ey + q.m.o[1] * ky), Math.max(1, Math.round(q.c.width * kx)), Math.max(1, Math.round(q.c.height * Math.max(ky, kx * .9)))); return n; }, anda = (v) => v && [v[0] + L, v[1] + T, ...v.slice(2)];
    const r = Object.assign({}, o, { mae: o, k, tx: null, w: W, h: H, base: cresce(o.base, 1), movel: cresce(o.movel), pente: cresce(o.pente), quadros: o.quadros.map((c) => cresce(c, 1)), q: o.q.map((c) => cresce(c, 1)) }); for (const c of PONTOS) if (Array.isArray(o[c])) r[c] = anda(o[c]); if (o.viva) { r.so = cresce(G().novo(1, 1)[0], 1); r.dx = ex + L; r.dy = ey + T; } return COMAC[k] = r;
  }

  // ---------- peças no atlas do personagem ----------
  const VAGA = {}; let vez = 0;
  /** dono: quem está com a arma na mão ("" = arma guardada). Só a arma viva na mão usa a versão com folga */
  function noAtlas(id, skin, ac, f, dono) { return dono && daViva(skin) ? naMao(dono, id, skin, ac) : vaga(id, pintada(id, skin, f), ac).a; }
  /** cada jogador tem um lugar só no atlas para a arma viva que está na mão, reaproveitado a cada troca: a folga em volta é grande e, com um lugar por arma, o atlas enchia */
  const MAOS = {}, LARG = 2040, cabe = (l) => { let x = 0, y = 0, a = 0; const r = l.map((c) => { const w = c.width * 3, h = c.height * 3; if (x + w > LARG) { x = 0; y += a + 3; a = 0; } const q = [x, y, w, h]; x += w + 3; a = Math.max(a, h); return q; }); return { r, alto: y + a }; };
  function naMao(dono, id, skin, ac) {
    const B = G().B, p0 = cheia(id, skin), o = ac ? comAc(p0, id) : p0; let v = MAOS[dono];
    if (!v || v.o !== o) {
      const l = [...o.quadros, ...[o.movel, o.pente, o.pente, o.todo].filter(Boolean)], m = cabe(l); if (!v || v.alto < m.alto) { const alto = Math.max(m.alto, ALTO); v = MAOS[dono] = { r: B.reserva(LARG, alto), alto }; }
      let i = 0; const p = (c, g = o.grip) => { const q = m.r[i++], z = [q[0] + v.r[0], q[1] + v.r[1], q[2], q[3]]; B.ctx.clearRect(...z); B.ctx.drawImage(c, 0, 0, c.width, c.height, ...z); B.sobe(...z); return { c: z, o: [g[0] * 3, g[1] * 3] }; };
      v.a = { q: o.quadros.map((c) => p(c)), mov: o.movel && p(o.movel), pente: o.pente && p(o.pente), pmao: o.pente && p(o.pente, o.pm), todo: p(o.todo) }; v.o = o; v.f = -1;
    }
    anima(v, id, skin); return v.a;
  }
  function vaga(id, p0, ac) {
    const P = G().PO, o = ac ? comAc(p0, id) : p0; if (o === G().ARMA[id]) return { a: P.AR[id] }; const L = VAGA[id] || (VAGA[id] = []); let v = L.find((q) => q.o === o); if (v) { v.t = ++vez; return v; }
    const B = G().B, IG = L.filter((q) => q.o.w === o.w && q.o.h === o.h && !q.o.movel === !o.movel && !q.o.pente === !o.pente); if (L.length < MAX || !IG.length) { const p = (c) => B.poe3(c, o.grip[0], o.grip[1]); v = { a: { q: o.quadros.map(p), mov: o.movel && p(o.movel), pente: o.pente && p(o.pente), pmao: o.pente && B.poe3(o.pente, o.pm[0], o.pm[1]), todo: p(o.todo || o.q[0]) } }; L.push(v); }
    else { v = IG.reduce((a, b) => a.t < b.t ? a : b); const p = (c, q) => { B.ctx.clearRect(...q.c); B.ctx.drawImage(c, 0, 0, c.width, c.height, ...q.c); }; o.quadros.forEach((c, i) => p(c, v.a.q[i])); if (o.movel) p(o.movel, v.a.mov); if (o.pente) { p(o.pente, v.a.pente); p(o.pente, v.a.pmao); } p(o.todo || o.q[0], v.a.todo); }
    v.o = o; v.t = ++vez; const l = [...v.a.q, v.a.mov, v.a.pente, v.a.pmao, v.a.todo].filter(Boolean); for (const q of l) B.sobe(...q.c); return v;
  }
  const minha = (id) => { try { return ARM.eq(id); } catch (e) { return "padrao"; } };
  const skinDe = (p, id) => !p || p.ator ? "padrao" : p === S.player ? minha(id) : p.remote ? (ARM.net[p.slot] || {})[id] || "padrao" : "padrao";
  /** quanto a arma viva cresce na mão. É só desenho: a bala continua saindo do lugar de sempre (ponte.js) */
  function aumento(p, id) { const o = G().ARMA[id]; return !o || !daViva(skinDe(p, id)) ? 1 : o.kind === "pistol" ? 1.5 : o.kind === "lmg" || id === "deus" ? 1.2 : 1.3; }
  function liga() {
    const P = G().PO, d0 = P.desenhaJogador;
    P.desenhaJogador = function (Q, r) {
      const p = G().quem, volta = []; try { for (const w of Q.ws || []) { if (!w || !P.AR[w.id]) continue; const s = skinDe(p, w.id), ac = p === S.player; const an = s === "padrao" && !(WEAP[w.id] && WEAP[w.id].estudio) ? 0 : quadroDe(p, w.id, s); if (s === "padrao" && !ac && !(fonte(w.id, s) || 0).__an || volta.some((v) => v[0] === w.id)) continue; const a = noAtlas(w.id, s, ac, an, w !== Q.ws[Q.slot] ? "" : ac ? "eu" : "p" + p.slot); if (a !== P.AR[w.id]) { volta.push([w.id, P.AR[w.id]]); P.AR[w.id] = a; } } return d0.call(P, Q, r); }
      finally { for (const [id, a] of volta) P.AR[id] = a; }
    };
  }

  // ---------- armas do estúdio ----------
  const NEGA = {};
  /** põe a arma do estúdio na lista noir; devolve falso se ela não existe neste aparelho */
  function nova(id) {
    const W = WEAP[id], g = GUNS[id], im = W && W.estudio && g ? deFab(id) : null; if (G().ARMA[id] && (!im || G().ARMA[id].im === im)) return true; const P = G().PO; if (!W || !g || !W.modelo || NEGA[id]) return false; const M = G().ARMA[W.modelo]; if (!M) { NEGA[id] = 1; return false; }
    const [c, x] = G().novo(im.width, im.height); x.drawImage(im.__an ? im.__an.q[0] : im, 0, 0); const gr = g.grip, k = W.kind, eixo = gr[1] - g.muz[1], h = P.PEGA[W.modelo], B = G().B, p = (q) => B.poe3(q, gr[0], gr[1]);
    G().ARMA[id] = { im, w: c.width, h: c.height, grip: gr, fore: g.fore || M.fore, muz: g.muz, jan: [Math.round((gr[0] + g.muz[0]) / 2), g.muz[1]], tubo: M.tubo && gr, comp: M.comp, kind: k, base: c, quadros: [c], q: [c], tipo: "" };
    const D = G().D.WEAP; D[id] = Object.assign({}, D[W.modelo], { name: W.name, kind: k, mag: W.mag });
    P.PEGA[id] = { t: h.t, v: h.t === "pistola" ? [h.v[0], 6 - eixo] : h.t === "fuzil" ? [gr[0] + 4.5, 4 - eixo] : h.v }; P.AR[id] = { q: [p(c)], todo: p(c) }; for (const q of [P.AR[id].q[0], P.AR[id].todo]) B.sobe(...q.c); return true;
  }
  /** gira sem borrar: cada ponto da folha nova pega o ponto de origem mais perto */
  function gira(im, p, g, x, n) { const S = pontos(im), D = x.createImageData(n, n), c = Math.cos(g), s = Math.sin(g), m = n / 2; for (let Y = 0; Y < n; Y++) for (let X = 0; X < n; X++) { const u = X - m, v = Y - m, a = Math.round(p[0] + u * c - v * s), b = Math.round(p[1] + u * s + v * c); if (a < 0 || b < 0 || a >= im.width || b >= im.height) continue; const i = (b * im.width + a) * 4, k = (Y * n + X) * 4; if (S.data[i + 3] > 40) { for (let e = 0; e < 3; e++) D.data[k + e] = S.data[i + e]; D.data[k + 3] = 255; } } x.putImageData(D, 0, 0); }
  function branca(id) {
    const m = MELEE[id], a = m && m.mao; if (G().BRANCA[id] && (!a || G().BRANCA[id].im === a.im)) return true; if (!a || !a.im) return false;
    // as lâminas noir são deitadas, com o cabo à esquerda: desenho na diagonal é girado para ficar igual
    const g = Math.abs(a.ang) > .12 ? a.ang : 0, F = a.im.__an ? a.im.__an.q[0] : a.im, n = Math.ceil(Math.hypot(F.width, F.height)) + 2, [c, x] = g ? G().novo(n * 2, n * 2) : G().novo(F.width, F.height); let pg = a.pega; if (g) { pg = [n, n]; gira(F, a.pega, g, x, n * 2); } else x.drawImage(F, 0, 0); const B = G().B, d = G().BRANCA[id] = { im: a.im, w: c.width, h: c.height, grip: pg, c };
    G().PO.MEL[id] = B.poe3(c, pg[0], pg[1]); B.sobe(...G().PO.MEL[id].c); return !!d;
  }

  // ---------- granadas ----------
  const GR = {};
  function granada(k, sk) {
    const g = G().GRANADA[k]; if (!g || !sk || sk === "padrao" || !ARM.ok) return null; const n = k + "." + sk, im = antiga(k, sk), pd = antiga(k, "padrao"); if (!im || !pd) return null; if (GR[n] && GR[n].de === im) return GR[n];
    const t = tinta(pd, im, g.c); if (!t) return null; const c = t(g.c), x = MOTOR.textura(c); x.fonte = c; x.de = im; return GR[n] = x;
  }
  /** para telas: o desenho da arma com a skin; animada vira um canvas que ARM.espelha sabe tocar */
  const VISTA = new Map();
  function vista(id, skin) { nova(id); const m = miniatura(id, skin); if (m) return m; const im = fonte(id, skin), A = im && im.__an, o = comAc(pintada(id, skin), id); if (!A || !o) return o && o.q[0]; const v = VISTA.get(id + skin); if (v && v.de === im && v.o === o) return v.c; const c = ARM.vivo(A.q.map((_, f) => comAc(pintada(id, skin, f), id).q[0]), A); VISTA.set(id + skin, { de: im, o, c }); return c; }
  /** para o estúdio: a arma sem acessório { quadros, an, grip, muz, fore } */
  function crua(id, skin) { if (!nova(id)) return null; const im = fonte(id, skin), A = im && im.__an, L = (A ? A.q : [0]).map((_, f) => pintada(id, skin, f)); return { quadros: L.map((o) => o.q[0]), an: A, grip: L[0].grip, muz: L[0].muz, fore: L[0].fore }; }
  const doChao = (id) => { const o = comAc(pintada(id, minha(id)), id); return o && (o.tx || (o.tx = MOTOR.textura(o.q[0]))); };
  return { liga, aumento, nova, branca, granada, pintada, minha: (id) => comAc(pintada(id, minha(id)), id), vista, tocando, crua, quadroDe, texArma: doChao, skinDe, sig: () => { try { return JSON.stringify([SAVE.d.weq || 0, SAVE.d.wacc || 0]) + GRAN.IDS.map((k) => GUNS[k].skin || ""); } catch (e) { return ""; } } };
})();

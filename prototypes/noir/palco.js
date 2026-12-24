// PALCO: conversa e reflexão dentro do jogo, sem corte. Quem tem corpo chega andando de fora do quadro, para perto, conversa com gesto e vai embora.
// Quem não está ali fala pelo walkie-talkie (cinema.js). Aqui não há regra de jogo: o mundo já está parado pela conversa.
var PALCO = window.PALCO = (() => {
  const K = 90 / 62, cl = (v, a, b) => v < a ? a : v > b ? b : v, LOOK = { DUDA: "duda", "DONA NENÉM": "nenem", "SEU TIÃO": "tiao", "SEU JORGE": "jorge", "DEDÉ": "dede", "SEU ADEMIR": "ademir", WAGNER: "wagner", JUNINHO: "juninho", LUANA: "luana" };
  const P = { g: [], on: 0, t: 0, f: null, tf: 0, mh: 78 }; let ouvinte = 0;
  const corpo = (n) => { const l = LOOK[n], t = PONTE.G && PONTE.G.tex; return l === "duda" || l && t && t["e_g-" + l + "-0"] ? l : ""; };
  const acha = (n) => P.g.find((q) => q.quem === n && !q.sai);
  /** está em cena, em corpo? Então não aparece na telinha do rádio */
  const tem = (n) => !!(P.on && acha(n) || window.ETAPA && ETAPA.on && ETAPA.gente.some((q) => q.nome === n && !q.some && Math.abs(q.x - S.player.x) < VW / 2));
  /** de que lado a pessoa pode chegar sem brotar na tela nem atravessar parede */
  function lado(p, n) { const m = M(), r = m.rooms.find((s) => p.x >= s.x0 && p.x < s.x1) || m.rooms[0], meia = VW / 2 + 40, ok = (s) => { const x = p.x + s * meia; return x > r.x0 + 6 && x < r.x1 - 6; }, a = p.face || 1; return ok(a) ? a : ok(-a) ? -a : 0; }
  /** conversa em jogo. Devolve false quando ninguém consegue chegar: aí vira só voz no rádio */
  function conversa(falas, fim) {
    const p = S.player, nomes = [...new Set(falas.map((f) => f[0]).filter((n) => n && n !== "MARCOS" && corpo(n)))].slice(0, 3), s = nomes.length ? lado(p, nomes.length) : 0; P.g = P.g.filter((q) => q.sai); P.on = 1; P.t = 0; P.f = null; P.mh = 84; P.s = s || p.face || 1;
    if (s) nomes.forEach((n, i) => { const l = corpo(n), q = ETAPA.pessoa(l, p.x + s * (VW / 2 + 40 + i * 26), { nome: n, quem: n, face: -s, z: -12 - i * 7 }), idoso = /nenem|tiao|jorge/.test(l); ETAPA.vai(q, p.x + s * (38 + i * 31), idoso ? 62 : 88, (r) => { r.ali = 1; r.olha = p.x; }); P.g.push(q); });
    CINE.trava(falas, { x: p.x, mh: 96, palco: 1, fim: () => { solta(); fim && fim(); } });
  }
  function solta() { P.on = 0; const p = S.player; p.ges = null; for (const q of P.g) { if (q.sai) continue; q.sai = 1; q.fala = q.mao = 0; q.olha = null; const s = Math.sign(q.x - p.x) || 1; q.some = 0; ETAPA.vai(q, q.x + s * (VW / 2 + 90), 84, (r) => { r.fora = 1; }); } }
  /** todos chegaram? Enquanto não, a conversa espera (no máximo 5 s) */
  const espera = () => P.on && P.t < 5 && P.g.some((q) => !q.sai && !q.ali);
  // ---------- atuação: a frase escolhe o gesto ----------
  const GES = { pesar: ["chao", "nuca"], medo: ["cruza"], susto: ["abre"], sorriso: ["leve"], raiva: ["aponta"], olhos: ["pensa"], engole: ["chao"], foco: ["pensa"] };
  function gesto(f, i) { const g = f[2] && GES[f[2]]; if (g) return g[i % g.length]; if (/^\.\.\.|^Nada/.test(f[1])) return "chao"; if (/\?\s*$/.test(f[1])) return "abre"; if (/!\s*$/.test(f[1])) return "aponta"; return i % 3 === 2 ? "pensa" : "fala"; }
  /** chamado pela conversa a cada passo. Devolve para onde a câmera vai */
  function passo(dt, f, i, falando) {
    const p = S.player; P.t += dt; if (!P.on) return null; if (f !== P.f) { P.f = f; P.tf = 0; ouvinte++; } P.tf += dt; const q = f && f[0] && acha(f[0]), eu = f && f[0] === "MARCOS";
    for (const r of P.g) if (!r.sai) { r.fala = r === q && falando && r.ali ? 1 : 0; r.ex = r === q ? f[2] || "" : ""; if (r.ali) r.olha = q && r !== q ? q.x : p.x; }
    const alvo = q || !eu && P.g.find((r) => !r.sai); if (alvo && Math.abs(alvo.x - p.x) > 8) p.face = Math.sign(alvo.x - p.x); p.ges = { k: eu ? gesto(f, i) : !f || !f[0] ? "chao" : ["ouve", "cruza", "ouve", "pensa"][ouvinte % 4], fala: eu && falando ? 1 : 0 };
    // "Me dá a mão. Conta comigo.": ele estende, ela pega, e os dois só soltam no fim da conversa
    const du = acha("DUDA"), dao = du && du.ali && window.MOMENTO && MOMENTO.X.on && MOMENTO.X.id === "adega" && i >= 2; if (du) du.mao = dao && (i > 2 || P.tf > 1.1) ? 1 : 0; if (dao) { p.ges = { k: "mao", fala: 0 }; if (!du.passoMao) { du.passoMao = 1; ETAPA.vai(du, p.x + P.s * 27, 26); } }
    if (espera()) { const g = P.g.find((r) => !r.sai); return { x: p.x + P.s * 22, mh: 96, v: 1.6 }; }
    if (window.MOMENTO && MOMENTO.X.on && f && !f[0]) return { x: p.x + P.s * 14, mh: 124, v: 1.5 }; // o acontecimento é maior que as pessoas: abre
    const perto = f && f[2] && /pesar|medo|engole|olhos/.test(f[2]) ? 8 : 0, so = !P.g.some((r) => !r.sai), a = P.g.filter((r) => !r.sai).map((r) => r.x).concat(p.x), meio = (Math.min(...a) + Math.max(...a)) / 2, fx = q ? q.x : eu ? p.x : meio; // aproxima devagar enquanto a frase dura
    return { x: so ? p.x + (p.face || 1) * 9 : meio + (fx - meio) * .5, mh: Math.max(so ? 72 : 66, (so ? 82 : 78) - perto - Math.min(9, P.tf * 1.5)), v: 1.5 };
  }
  function desenha(PL, LZ, CO, dt, tempo, ve) {
    if (!P.g.length) return; for (const q of P.g) { ETAPA.desenhaUm(q, PL, CO, dt, tempo); }
    if (P.on) { const p = S.player, x = P.g.reduce((s, q) => s + q.x, p.x) / (P.g.length + 1) * K; LZ.unshift({ x: x - 60, y: 130, z: 74, r: 240, c: [1, .86, .66], i: .9, limpo: 1 }, { x: x + 90, y: 120, z: -40, r: 230, c: [.5, .66, 1], i: 1.5, limpo: 1 }); }
    P.g = P.g.filter((q) => !q.fora);
  }
  return { conversa, tem, espera, passo, desenha, solta, P, limpa: () => { P.g = []; P.on = 0; if (S.player) S.player.ges = null; } };
})();

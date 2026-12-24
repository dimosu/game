// AJUDA: na história ninguém aparece do nada para lutar do seu lado. Ajudante é vizinho da festa do prólogo que sobrou vivo, trancado dentro de uma casa, esperando alguém abrir a porta.
// Cada casa que abre tem OU zumbi (e as coisas da casa) OU ajudante (e nada para pegar: o que havia ali já está com ele).
// Vai com você até o fim do capítulo. Batalha, defesa, hordas e van avulsa continuam com os parceiros escolhidos na tela.
"use strict";
window.AJUDA = (() => {
  const K = 90 / 62, R = Math.random, MAX = 2, cl = (v, a, b) => Math.max(a, Math.min(b, v));
  // ve = quando você entra. sai = quando fica solto (a segunda frase conta que as coisas da casa estão com a pessoa)
  const GENTE = {
    caique: { nome: "CAIQUE", ve: "Não atira! Sou gente! Tô trancado aqui desde ontem!", sai: ["Me trancaram achando que era mordida. Era pernilongo, porra.", "O que prestava aqui já tá comigo. Bora."] },
    jessica: { nome: "JÉSSICA", ve: "Fala baixo. Os cachorros pararam de latir de novo.", sai: ["Dois anos, e tu aparece agora. Tá bom. Eu aceito.", "Nem procura. Tudo dessa casa tá na minha mochila."] },
    teteu: { nome: "TETEU", ve: "Moço? Eu juro que não tô infectado. Só tô com fome.", sai: ["Eu ia começar no emprego novo naquela segunda. Conta como falta?", "Achei munição no armário. É minha. Mas eu atiro do teu lado."] },
    taina: { nome: "TAINÁ", ve: "Tira essa luz da minha cara!", sai: ["A gente nunca tirou aquela foto, né?", "A gaveta tá vazia porque eu cheguei antes. Vamos."] },
    romildo: { nome: "ROMILDO", ve: "Aqui! Aqui dentro! Passaram corrente na porta e foram embora.", sai: ["Vinte anos limpando essa rua. Não vou parar agora.", "Já recolhi o que tinha aqui. Costume."] },
    neguinho: { nome: "NEGUINHO DO SOM", ve: "Se tu veio cobrar o som, eu tô trancado. Literalmente.", sai: ["Três dias gritando. Eu trabalho com som, caralho, e ninguém me ouviu.", "O que era bom nessa casa tá comigo. Me mostra em quem atira."] }
  };
  let D = null, dono = null, pend = null, B = {}; // D = { m: mapa, casas: { casa: id ou "" }, soltos: [id] }
  const camp = () => { try { return !(typeof ONL !== "undefined" && ONL.live()) && !(window.MISSOES && MISSOES.q) && !!window.HIST && HIST.modo() === "camp"; } catch (e) { return false; } };
  const mistura = (l) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };
  function sorteia() {
    const m = M().id, L = mistura(CASAS.ABRE[m] || []), n = L.length < 2 ? (L.length && R() < .5 ? 1 : 0) : L.length < 4 ? 1 : MAX, g = mistura(Object.keys(GENTE)); D = { m, casas: {}, soltos: [] }; L.forEach((h, i) => { D.casas[h] = i < n ? g[i] : ""; });
  }
  /** partida nova: sorteia as casas, ou recoloca as do checkpoint */
  function novo() { const p = S.player; if (!p || dono === p) return; dono = p; B = {}; if (!camp()) { D = null; pend = null; return; } if (pend && pend.m === M().id) { D = pend; pend = null; D.soltos.forEach((id) => entra(id, p.x - 30)); } else { pend = null; sorteia(); } }
  const foto = () => { novo(); return D ? JSON.parse(JSON.stringify(D)) : null; }, poe = (d) => { pend = d ? JSON.parse(JSON.stringify(d)) : null; dono = null; };
  /** quem está trancado nesta casa (nulo = casa de zumbi) */
  const preso = (h) => { const id = D && h && D.casas[h.n]; return id && !D.soltos.includes(id) ? id : null; }, deGente = (h) => !!(D && h && D.casas[h.n]);
  const lugar = (h) => { const m = (h.x0 + h.x1) / 2; return cl(h.porta > m ? m - 34 : m + 34, h.x0 + 40, h.x1 - 40); };
  const boneco = (h, id) => B[h.n] || (ETAPA.preparaGente(), B[h.n] = ETAPA.pessoa(id, lugar(h) / K, { look: id, osso: 1, agacha: 1, olha: "p", z: PONTE.F.ZF - 46 }));
  const diz = (n, t) => { try { HIST.X.diz(n, t); } catch (e) {} };
  function entra(id, x, z) { const b = COOP.recruta({ id: "aj-" + id, look: id, name: GENTE[id].nome }, x); if (b && z != null) b.zc = z; return b; }
  function passo(dt) {
    novo(); const h = CASAS.at, p = S.player; if (!D || !p) return; const id = preso(h); if (!id) return;
    const q = boneco(h, id); if (!q.viu && !CASAS.tr) { q.viu = 1; q.levanta = .7; diz(GENTE[id].nome, GENTE[id].ve); }
    if (q.levanta > 0 && (q.levanta -= dt) <= 0) q.agacha = 0; // estava encolhido no canto; vê que é gente e levanta
  }
  const perto = (h, px) => { const id = preso(h); if (!id) return null; const d = Math.abs(lugar(h) - px); return d < 48 && boneco(h, id).viu ? { d, id } : null; };
  function usa(h) { const id = preso(h), q = id && boneco(h, id); if (!q) return; D.soltos.push(id); const b = entra(id, q.x, q.z); if (b) { b.casa = h; b.ck = 1; } delete B[h.n]; try { SFX.perk("arma"); } catch (e) {} for (const t of GENTE[id].sai) diz(GENTE[id].nome, t); }
  // lampião no chão: sinal de que tem gente viva ali. Continua aceso depois que a pessoa vai com você
  function lampiao(h, PL, LZ, tempo) {
    const l = ATOR.obj("lampiao", 14, 24, (r) => { r(5, 0, 4, 2, "#4a4e54"); r(3, 3, 8, 3, "#5a3a22"); r(3, 6, 8, 11, "#ffdf9a"); r(5, 8, 4, 8, "#fff6dc"); r(2, 17, 10, 6, "#7a2a20"); }), m = (h.x0 + h.x1) / 2, lx = lugar(h) + (h.porta > m ? -30 : 30), z = PONTE.F.ZF - 46; PL.push(ATOR.quad(l, lx, 0, z + 2, 0, { ay: 0, e: 17 / l.h, cor: [1.5, 1.35, 1.1, .5] })); LZ.push({ x: lx, y: 16, z: z + 20, r: 150, c: [1, .74, .4], i: 1.9 + Math.sin(tempo * 2.3) * .1, casa: 1 });
  }
  function desenha(PL, LZ, CO, dt, tempo) {
    const h = CASAS.at, id = preso(h); if (!deGente(h)) return; lampiao(h, PL, LZ, tempo); if (!id) return; ETAPA.desenhaUm(boneco(h, id), PL, CO, dt, tempo);
  }
  return { GENTE, camp, novo, foto, poe, preso, deGente, passo, perto, usa, desenha, lugar, get D() { return D; }, set D(v) { D = v; } };
})();

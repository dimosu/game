// ===== TEMPO (v29.32): clima mudando devagar e raios de sol.
// - a chuva chega e vai embora devagar (~30 s em vez de 10): garoa, chuva, e o contrário
// - antes de uma rodada de chuva o céu vai fechando (nuvens pesadas juntando, luz caindo); depois da chuva as nuvens
//   demoram a abrir e o sol volta com raios fortes atravessando as nuvens por um tempo
// - nuvens passando na frente do sol: os raios, o sol que entra pelas janelas (LUZ) e as sombras de nuvem no chão
//   aumentam e diminuem sozinhos
// - leque de raios saindo do sol quando ele está meio coberto
// Só visual. Só nos mapas já revisados (PROF.ON); nos outros tudo fica como era.
const TEMPO = (() => {
  const CFG = {
    chega: 30, // segundos para a chuva chegar/ir embora (era 10)
    nuvemVel: 45, // segundos para o céu fechar/abrir
    junta: 0.55, // quanto o céu fecha na rodada antes da chuva
    depois: 60, // segundos de raios fortes depois que a chuva passa
    leque: { dia: 0.085, tarde: 0.12, noite: 0 } // força do leque de raios saindo do sol
  };
  const on = () => MAPS[S.mi] && PROF.ON[MAPS[S.mi].id];
  let cov = 0, fim = -99, eraChuva = false, de = null, sv = 1, pass = 0;
  const molhado = (w) => w === "rain" || w === "storm";
  function upd(dt, st) {
    if (de !== S) {
      de = S;
      cov = molhado(st.wx) ? 1 : 0.1;
      fim = -99;
      eraChuva = molhado(st.wx);
    }
    const prox = st.plan ? st.plan[Math.min(st.rd + 1, st.plan.length - 1)] : null;
    let alvo = molhado(st.wx) || molhado(st.next) ? 1 : st.wx === "sand" ? 0.7 : 0.12;
    if (!molhado(st.wx) && molhado(prox) && !st.next) alvo = Math.max(alvo, CFG.junta);
    // céu fecha um pouco mais rápido do que abre
    cov += clamp(alvo - cov, -dt / (CFG.nuvemVel * 1.3), dt / CFG.nuvemVel);
    const chove = molhado(st.wx) && st.k > 0.15;
    if (eraChuva && !chove) fim = S.t;
    eraChuva = chove;
    // nuvem passando na frente do sol (0 = sol livre, 1 = coberto), ciclo de ~30-60 s
    const n = Math.sin(S.t * 0.11) * 0.6 + Math.sin(S.t * 0.047 + 2) * 0.5 + Math.sin(S.t * 0.29 + 1) * 0.15;
    pass = clamp(n * 1.2, 0, 1);
    pass = pass * pass * (3 - 2 * pass);
    sv = clamp(1 - Math.max(0, cov - 0.2) * 1.15 - pass * (0.2 + 0.35 * cov), 0, 1);
  }
  // segundos para a chuva chegar/ir (FXV.update)
  const vel = () => (on() ? CFG.chega : 10);
  // sol visível 0..1 (chuva, céu fechado e nuvem passando)
  const sol = () => (on() ? sv : 1);
  // depois da chuva: raios mais fortes por um tempo
  function depois() {
    const t = S.t - fim;
    return t >= 0 && t < CFG.depois ? Math.sin(Math.PI * t / CFG.depois) : 0;
  }
  // multiplica os raios de luz a céu aberto do FXV (que já descontam a chuva)
  const raio = () => (on() ? (0.35 + 0.65 * clamp(1 - pass * (0.3 + 0.7 * cov), 0, 1)) * (1 + 1.4 * depois()) : 1);
  // céu: nuvens pesadas juntando antes da chuva e abrindo depois; leque de raios do sol
  const C = {};
  function lequeSpr(p) {
    if (C[p]) return C[p];
    const s = FXV.SKY[p], W = 560, H = 300, t = mkCanvas(W, H), x = t[1], R0 = RNG(5150 + p.length);
    x.globalCompositeOperation = "lighter";
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (0.18 + 0.64 * (i + R0() * 0.6) / 9), w = 0.02 + R0() * 0.05, L = 220 + R0() * 80;
      const gr = x.createRadialGradient(W / 2, 0, 4, W / 2, 0, L);
      gr.addColorStop(0, `rgba(${s.ray},0.9)`);
      gr.addColorStop(0.5, `rgba(${s.ray},0.35)`);
      gr.addColorStop(1, `rgba(${s.ray},0)`);
      x.fillStyle = gr;
      x.beginPath();
      x.moveTo(W / 2, 0);
      x.lineTo(W / 2 + Math.cos(a - w) * L, Math.sin(a - w) * L);
      x.lineTo(W / 2 + Math.cos(a + w) * L, Math.sin(a + w) * L);
      x.fill();
    }
    // degraus de pixel: alfa em 4 níveis
    const d = x.getImageData(0, 0, W, H);
    for (let i = 3; i < d.data.length; i += 4) d.data[i] = Math.round(d.data[i] / 64) * 64;
    x.putImageData(d, 0, 0);
    return C[p] = t[0];
  }
  function ceu(g2, camX) {
    if (!on() || !QFX.parallax()) return;
    const st = FXV.st, p = S.period || "noite", heavy = molhado(st.wx) || st.wx === "sand";
    // nuvens pesadas a mais quando o céu está fechando sem chover (ou abrindo depois)
    const extra = heavy ? Math.max(0, cov - st.k) : cov - 0.12;
    if (extra > 0.02) {
      const cl = FXV.cloudSpr(p, 1), w = AMB.wind || 1;
      g2.globalAlpha = clamp(extra, 0, 0.9) * 0.7;
      g2.fillStyle = p === "noite" ? "rgb(10,8,24)" : "rgb(70,80,100)";
      g2.fillRect(0, 0, VW, G0);
      g2.globalAlpha = clamp(extra * 1.3, 0, 1);
      FXV.tile(g2, cl, S.t * 4 * w + camX * 0.05 + 140, 18, 640);
      FXV.tile(g2, cl, S.t * 6 * w + camX * 0.07 + 470, 44, 640);
      g2.globalAlpha = 1;
    }
    // leque de raios saindo do sol meio coberto (nuvem passando ou céu abrindo)
    const L = CFG.leque[p] || 0;
    if (L && QFX.heavyLight()) {
      const meio = 1 - Math.abs(sv - 0.55) / 0.55, a = L * clamp(meio * 1.2, 0, 1) * (1 + 0.8 * depois()) * (1 - st.k * 0.8);
      if (a > 0.01) {
        const s = FXV.SKY[p], sp = lequeSpr(p), sx = Math.round(VW * s.x - camX * 0.015);
        g2.globalCompositeOperation = "lighter";
        g2.globalAlpha = a;
        g2.drawImage(sp, sx - sp.width / 2, s.y - 4);
        g2.globalAlpha = 1;
        g2.globalCompositeOperation = "source-over";
      }
    }
  }
  // sombras de nuvem passando no chão a céu aberto (de dia e à tarde)
  function somSpr() {
    if (C.som) return C.som;
    const W = 420, t = mkCanvas(W, 1), x = t[1], R0 = RNG(818);
    for (let i = 0; i < W; i++) {
      const v = 0.5 + 0.5 * Math.sin(i / W * Math.PI * 2) * 0.7 + 0.15 * Math.sin(i / W * Math.PI * 6 + 1);
      x.fillStyle = `rgba(14,16,34,${(Math.round(clamp(v, 0, 1) * 4) / 4).toFixed(2)})`;
      x.fillRect(i, 0, 1, 1);
    }
    return C.som = t[0];
  }
  function sombras(g2, m, camX) {
    if (!on() || !QFX.heavyLight()) return; // só na qualidade alta
    const p = S.period || "noite";
    if (p === "noite") return;
    const st = FXV.st, a = clamp(cov * 1.4, 0, 1) * clamp((1 - cov) * 2.5, 0, 1) * (1 - st.k) * 0.16;
    if (a < 0.01) return;
    const Z = m._rz || (m._rz = m.rooms.filter((r) => r.T && r.T.out).map((r) => ({ x0: r.x0, x1: r.x1, y1: G0 })));
    const sp = somSpr(), W = sp.width, off = ((S.t * 9 * (AMB.wind || 1) - camX) % W + W) % W;
    g2.globalAlpha = a;
    for (const z of Z) {
      const x0 = Math.max(0, z.x0 - camX), x1 = Math.min(VW, z.x1 - camX);
      if (x1 <= x0) continue;
      for (let x = -W + off; x < VW; x += W) {
        const a0 = Math.max(x0, x), a1 = Math.min(x1, x + W);
        if (a1 > a0) g2.drawImage(sp, a0 - x, 0, a1 - a0, 1, a0, 100, a1 - a0, VH - 100);
      }
    }
    g2.globalAlpha = 1;
  }
  return { CFG, upd, vel, sol, raio, ceu, sombras, depois, get cov() { return cov; }, get pass() { return pass; } };
})();

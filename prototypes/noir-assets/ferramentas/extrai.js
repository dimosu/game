/* Separa cada cômodo pronto do jogo em CASCA (parede, piso, laje, escada) e PEÇAS SOLTAS.
   Rodar no console da página do protótipo: NOIR_extrai(manda) — manda(nome, canvas ou texto) guarda cada resultado.
   Como funciona: cada peça do criador chama uma função de desenho do jogo; quando o cômodo chama a mesma função,
   ela é anotada (peça, posição, tamanho, cor) e deixa de ser pintada na casca. */
window.NOIR_extrai = async (manda) => {
  const C2 = CanvasRenderingContext2D, fonte = (f) => Function.prototype.toString.call(f), estava = NOIR.on; NOIR.liga(false);
  const FN = Object.getOwnPropertyNames(window).filter((k) => { try { const f = window[k]; return typeof f === "function" && /^[a-z]/.test(k) && !/^(box3|mkCanvas|cached|outline)$/.test(k) && !/\[native code\]|^class/.test(fonte(f)); } catch (e) { return false; } });
  const real = {}; FN.forEach((k) => real[k] = window[k]); const [, dx] = mkCanvas(500, 400); let fundo = 0;
  /** aviso(nome, args, contexto): 1 = não pinta (desenha numa folha à parte, para o sorteio seguir igual), 2 = pinta e continua olhando dentro, nada = pinta e não olha dentro */
  const liga = (aviso) => FN.forEach((k) => { window[k] = function (c, ...a) {
    if (!(c instanceof C2)) return real[k].apply(this, arguments);
    const r = fundo ? 0 : aviso(k, a, c); if (r === 2) return real[k].call(this, c, ...a);
    fundo++; try { return real[k].call(this, r === 1 ? dx : c, ...a); } finally { fundo--; } }; });
  const desliga = () => { FN.forEach((k) => window[k] = real[k]); fundo = 0; };
  const itens = {}, avisos = [], envios = [];
  try {
    const PECA = {}; let rec = null; liga((k, a) => { if (rec) rec.push([k, a]); });
    for (const D of Object.values(MAPA.O)) {
      if (/^n[rz]-/.test(D.id) || D.linha) continue;
      const roda = (x, y, q) => { rec = []; try { D.fn(dx, RNG(3), x, y, Object.assign({ t: D.id, w: D.w, h: D.h, cor: D.cor, cor2: D.cor2, txt: D.txt, s: 1 }, q)); } catch (e) {} const r = rec; rec = null; return r; };
      const a = roda(100, 200), b = roda(131, 247); if (a.length !== 1 || b.length !== 1) continue;
      const [k, A] = a[0], B = b[0][1], e = { D, x: -1, y: -1, w: -1, h: -1, cor: -1 };
      A.forEach((v, i) => { if (typeof v !== "number") return; if (B[i] - v === 31 && e.x < 0) { e.x = i; e.dx = v - 100; } else if (B[i] - v === 47 && e.y < 0) { e.y = i; e.dy = v - 200; } });
      if (D.w) (roda(100, 200, { w: D.w + 20 })[0] || [0, []])[1].forEach((v, i) => { if (typeof v === "number" && v - A[i] === 20) { e.w = i; e.fim = A[i] >= 100 + D.w; } });
      if (D.h) (roda(100, 200, { h: D.h + 20 })[0] || [0, []])[1].forEach((v, i) => { if (typeof v !== "number") return; if (v - A[i] === 20) e.h = i; if (v - A[i] === -20) e.topo = 1; });
      if (D.cor) A.forEach((v, i) => { if (v === D.cor) e.cor = i; });
      if (e.x >= 0 && e.y >= 0 && !PECA[k]) PECA[k] = e;
    }
    desliga();
    const DEPOIS = /^(entry|passage|perkMachine|chalkGun|stallBase|stallTop|drawDynp0)$/; // já são itens do criador
    for (const m of MAPS) for (const [i, r] of m.rooms.entries()) {
      const s = MAPA.daCampanha(m.id).salas[i]; if (!s.base) continue;
      const [cv, c] = mkCanvas(m.w, VH), L = [], foi = [DRAW_PERIOD, FOOT, PROF.cur]; DRAW_PERIOD = "dia"; FOOT = []; INK.monta = m; PROF.cur = m.id;
      liga((k, a, ctx) => {
        if (DEPOIS.test(k)) return 1; const e = PECA[k]; if (!e || ctx !== c || typeof a[e.x] !== "number") return 2;
        const D = e.D, o = { k: "obj", t: D.id }, tr = c.getTransform(); if (e.w >= 0 && typeof a[e.w] === "number") o.w = Math.round(e.fim ? a[e.w] - a[e.x] : a[e.w]);
        let y = a[e.y] - e.dy; if (e.h >= 0 && typeof a[e.h] === "number") { o.h = Math.round(a[e.h]); if (e.topo) y = a[e.y] + o.h; } else if (k === "houseBox") { y = (a[6] && a[6].yb) || WB; o.h = Math.round(y - a[e.y]); }
        if (e.cor >= 0 && typeof a[e.cor] === "string") o.cor = a[e.cor]; if (D.txt != null) { const t = a.flat().find((v) => typeof v === "string" && !/^#/.test(v)); if (t) o.txt = t; }
        const f = MAPA.figObj(Object.assign({ s: 1, w: D.w, h: D.h, cor: D.cor, cor2: D.cor2, txt: D.txt }, o)); let x = a[e.x] - e.dx + f.ox + f.w / 2; if (tr.a < 0) o.vira = 1;
        o.x = Math.round(tr.a * x + tr.e - r.x0); o.y = Math.round(y + tr.f); L.push(o); return 1;
      });
      try { ZONES[s.base].draw(c, RNG(m.seed * 7 + i * 131), r, m); } catch (e) { avisos.push(m.id + i + ": " + e); } finally { desliga(); INK.monta = null; DRAW_PERIOD = foi[0]; FOOT = foi[1]; PROF.cur = foi[2]; }
      const [q, qx] = mkCanvas(r.w, VH); qx.drawImage(cv, -r.x0, 0); envios.push(manda("casca_" + m.id + "_" + i + ".png", q)); itens[m.id + "_" + i] = L;
    }
  } finally { desliga(); NOIR.liga(estava); }
  envios.push(manda("itens.json", JSON.stringify(itens))); await Promise.all(envios); return { avisos, total: Object.fromEntries(Object.entries(itens).map(([k, v]) => [k, v.length])) };
};

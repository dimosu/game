/* ==== HUB DE ARMAS v29.44: XP por arma, acessórios no ARMÁRIO e evolução na mesa ====
   - Cada arma ganha XP quando mata com ela (10 por zumbi, +5 se for na cabeça) e sobe de nível (até 10).
   - Acessórios saem da folha do dono (silenciador, luneta, laser, coronha, bipé: tools/armas/gerar.py, meta.acc).
     Liberam pelo nível da arma e só são equipados no ARMÁRIO, antes da partida: valem a partida inteira.
     Mudam a arma de verdade (espalhamento, coice, dano, atravessar) e aparecem na mão, na loja e no armário.
   - A arma começa AZUL (loja, geladeira) e evolui na MESA DE UPGRADE: azul -> roxa -> dourada -> diamante. */
(function () {
  "use strict";
  const ARM = window.ARM;
  if (!ARM || typeof WEAP === "undefined") return;
  const h = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const sfx = (n) => { try { SFX[n] && SFX[n](); } catch (e) {} };
  const D = () => {
    const d = SAVE.d;
    if (!d.wxp || typeof d.wxp !== "object") d.wxp = {};
    if (!d.wacc || typeof d.wacc !== "object") d.wacc = {};
    return d;
  };

  // ---------- XP e nível ----------
  const NV_MAX = 10, XP_KILL = 10, XP_HEAD = 5;
  const xpPara = (n) => 75 * (n - 1) * n; // XP total para chegar no nível n (2: 150, 3: 450, 4: 900, 5: 1500 ... 10: 6750)
  ARM.xp = (a) => D().wxp[a] | 0;
  ARM.nivel = (a) => { const x = ARM.xp(a); let n = 1; while (n < NV_MAX && x >= xpPara(n + 1)) n++; return n; };
  ARM.faixa = (a) => { const n = ARM.nivel(a), x = ARM.xp(a); if (n >= NV_MAX) return { n, p: 1, falta: 0 }; const lo = xpPara(n), hi = xpPara(n + 1); return { n, p: (x - lo) / (hi - lo), falta: hi - x }; };
  let ganho = {};
  try {
    const k0 = killZ;
    killZ = function (z, head, src) {
      const vivo = z && z.state !== "dead";
      const r = k0.apply(this, arguments);
      try {
        if (vivo && S.player && !S.attract && !S.byBot && (src === "gun" || src === "ray" || src === "boom" || src === "rocket")) {
          const w = curW();
          if (w && WEAP[w.id]) {
            const a = w.id, n0 = ARM.nivel(a);
            D().wxp[a] = ARM.xp(a) + XP_KILL + (head ? XP_HEAD : 0);
            ganho[a] = (ganho[a] || 0) + XP_KILL + (head ? XP_HEAD : 0);
            const n1 = ARM.nivel(a);
            if (n1 > n0) {
              const lib = libera(a, n1);
              try { UI.toast(WEAP[a].name + " N\xCDVEL " + n1 + (lib.length ? " \xB7 LIBEROU " + lib.join(", ") : ""), "#ffcf3a"); } catch (e) {}
              sfx("perk");
            }
          }
        }
      } catch (e) {}
      return r;
    };
  } catch (e) {}
  // guarda o XP no save de vez em quando (o save do jogo já sobe para a conta)
  setInterval(() => { if (Object.keys(ganho).length) { ganho = {}; try { SAVE.save(); } catch (e) {} } }, 15000);
  const libera = (a, n) => Object.keys(accDe(a)).filter((t) => tipo(t).nv === n).map((t) => tipo(t).n);

  // ---------- acessórios ----------
  const tipo = (t) => (ARM.meta && ARM.meta.acc_tipos || {})[t] || { n: t, slot: t, nv: 99, fx: {} };
  const accDe = (a) => (ARM.meta && ARM.meta.acc && ARM.meta.acc[a]) || {};
  ARM.accDe = accDe;
  ARM.accEq = (a) => {
    const e = D().wacc[a] || {}, ok = {}, A = accDe(a);
    for (const s in e) if (A[e[s]] && ARM.nivel(a) >= tipo(e[s]).nv && tipo(e[s]).slot === s) ok[s] = e[s];
    return ok;
  };
  const temAcc = (a, t) => Object.values(ARM.accEq(a)).indexOf(t) >= 0;
  ARM.silenciada = (a) => temAcc(a, "silenciador");

  // arte: skin + acessórios por cima (mesma posição em 1x e @2)
  const CMP = {};
  function compoe(im, a, esc) {
    const eq = ARM.accEq(a), ts = Object.values(eq);
    if (!im || !ts.length) return { im, off: [0, 0], muz: null };
    const key = a + "|" + esc + "|" + ts.sort().join(",") + "|" + (im.__k || (im.__k = Math.random().toString(36).slice(2)));
    if (CMP[key]) return CMP[key];
    const A = accDe(a);
    let x0 = 0, y0 = 0, x1 = im.width, y1 = im.height, muz = null;
    const pecas = ts.map((t) => ({ t, m: A[t], c: ARM.corta(a + ".acc-" + t) })).filter((p) => p.c);
    for (const p of pecas) {
      const o = p.m.o;
      x0 = Math.min(x0, o[0] * esc); y0 = Math.min(y0, o[1] * esc);
      x1 = Math.max(x1, (o[0] + p.c.width) * esc); y1 = Math.max(y1, (o[1] + p.c.height) * esc);
      if (p.m.muz) muz = p.m.muz;
    }
    const c = document.createElement("canvas");
    c.width = x1 - x0; c.height = y1 - y0;
    const x = c.getContext("2d");
    x.imageSmoothingEnabled = false;
    x.drawImage(im, -x0, -y0);
    for (const p of pecas) x.drawImage(p.c, p.m.o[0] * esc - x0, p.m.o[1] * esc - y0, p.c.width * esc, p.c.height * esc);
    return CMP[key] = { im: c, off: [-x0 / esc, -y0 / esc], muz };
  }
  const img0 = ARM.img;
  ARM.img = (a, s, g) => compoe(img0(a, s, g), a, g ? 2 : 1).im;
  const apl0 = ARM.aplicar;
  ARM.aplicar = function () {
    apl0.apply(this, arguments);
    if (!ARM.ok) return;
    for (const a in GUNS) {
      const G = GUNS[a];
      if (!G || !ARM.q[a + ".padrao"]) continue;
      const r1 = compoe(G.img, a, 1);
      if (r1.im === G.img) continue;
      const r2 = compoe(G.hd, a, 2), o = r1.off, sh = (p) => p && [p[0] + o[0], p[1] + o[1]];
      G.img = r1.im; G.hd = r2.im; G.w = r1.im.width; G.h = r1.im.height;
      G.grip = sh(G.grip); G.fore = sh(G.fore); G.muz = sh(r1.muz || G.muz);
      const d = r1.im.getContext("2d").getImageData(0, 0, G.w, G.h).data, set = new Set();
      for (let j = 0; j < G.h; j++) for (let i = 0; i < G.w; i++) if (d[(j * G.w + i) * 4 + 3] > 40) set.add(i + "," + j);
      G.set = set;
    }
    efeitos();
  };

  // efeito na arma: mexe na tabela WEAP a partir dos valores de fábrica (o armário só abre fora da partida)
  const BASE = {};
  function efeitos() {
    for (const a in WEAP) {
      const W = WEAP[a];
      if (!BASE[a]) BASE[a] = { spread: W.spread, dmg: W.dmg, shake: W.shake, pierce: W.pierce || 0 };
      const B = BASE[a];
      let sp = 1, dm = 1, shk = 1, pi = 0;
      for (const t of Object.values(ARM.accEq(a))) {
        const f = tipo(t).fx || {};
        sp *= f.spread || 1; dm *= f.dmg || 1; shk *= f.shake || 1; pi += f.pierce || 0;
      }
      W.spread = B.spread * sp; W.dmg = B.dmg * dm; W.shake = B.shake * shk; W.pierce = B.pierce + pi;
    }
  }
  ARM.efeitos = efeitos;
  // silenciador: som e clarão de arma silenciada
  try {
    const s0 = SFX.shot.bind(SFX);
    SFX.shot = (id, pan) => s0(ARM.silenciada(id) ? "usp" : id, pan);
  } catch (e) {}
  try {
    const m0 = muzzleFlash;
    muzzleFlash = function (id, kind, mx, my, a) { return m0.call(this, ARM.silenciada(id) ? "usp" : id, kind, mx, my, a); };
  } catch (e) {}

  // ---------- ARMÁRIO: aba ACESSÓRIOS e barra de nível ----------
  ARM.accUI = function (SL, a) {
    SL.innerHTML = "";
    const A = accDe(a), f = ARM.faixa(a), eq = ARM.accEq(a);
    const top = h("div", "arNv");
    top.innerHTML = "<b>N\xCDVEL " + f.n + "</b><i><u style='width:" + Math.round(f.p * 100) + "%'></u></i><small>" + (f.falta ? "faltam " + f.falta + " XP \xB7 10 por zumbi, +5 na cabe\xE7a" : "n\xEDvel m\xE1ximo") + "</small>";
    SL.append(top);
    const ts = Object.keys(A);
    if (!ts.length) { SL.append(h("p", "arVazio", "Esta arma ainda n\xE3o tem acess\xF3rio.")); return; }
    ts.sort((x, y) => tipo(x).nv - tipo(y).nv);
    for (const t of ts) {
      const T = tipo(t), livre = f.n >= T.nv, on = eq[T.slot] === t;
      const b = h("button", "arA" + (on ? " on" : "") + (livre ? "" : " lock"));
      const c = h("canvas"), im = ARM.corta(a + ".acc-" + t);
      if (im) { c.width = im.width; c.height = im.height; c.getContext("2d").drawImage(im, 0, 0); c.style.width = im.width * 3 + "px"; c.style.height = im.height * 3 + "px"; }
      const tx = h("div", "arST");
      tx.append(h("b", "", T.n), h("small", "", T.desc || ""));
      b.append(c, tx, h("span", "arP" + (on ? " eq" : livre ? " ok" : ""), on ? "EQUIPADO" : livre ? "EQUIPAR" : "N\xCDVEL " + T.nv));
      b.onclick = () => {
        if (!livre) { sfx("deny"); try { UI.toast("CHEGUE NO N\xCDVEL " + T.nv + " COM ESTA ARMA", "#ff5a5a"); } catch (e) {} return; }
        const d = D(), m = d.wacc[a] || (d.wacc[a] = {});
        if (on) delete m[T.slot]; else m[T.slot] = t;
        SAVE.save();
        sfx("buy");
        ARM.aplicar();
        ARM.repinta && ARM.repinta();
      };
      SL.append(b);
    }
    SL.append(h("p", "arVazio", "Acess\xF3rio s\xF3 vale se for equipado aqui antes da partida. Um por encaixe (cano, mira, coronha, baixo)."));
  };
  ARM.infoExtra = (a) => "<span>N\xCDVEL <b>" + ARM.nivel(a) + "</b></span>";

  // ---------- mesa de upgrade: azul -> roxa -> dourada -> diamante ----------
  const PROX = { blue: "purple", purple: "gold", gold: "diamond" };
  const PRECO = { blue: 5e3, purple: 12e3 };
  ARM.mesaPreco = (rk) => rk === "gold" ? CONFIG.pap.price : PRECO[rk] || 0;
  ARM.mesaProx = (rk) => PROX[rk || "blue"];
  try {
    papOk = function () {
      const p = S.player;
      if (!p || melEq(p)) return false;
      const w = curW();
      return !!w && !!PROX[w.rk || "blue"];
    };
    papMsg = function () {
      const p = S.player;
      if (!p || melEq(p)) return "Empunhe uma arma";
      const w = curW();
      return w && w.rk === "diamond" ? "J\xE1 \xE9 diamante" : "Empunhe uma arma";
    };
  } catch (e) {}
})();

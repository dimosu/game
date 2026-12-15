// ===== FIS (v29.32): galão chutável e zumbi ragdoll.
// - zumbi que morre leva o impulso do que matou (tiro, escopeta de perto, taco, chute, explosão): voa/desliza com peso,
//   inclina no ar e a animação de queda continua (mais lenta no ar), assenta deitado e arrasta sangue no chão
// - corpos e pedaços do desmembramento (GIB) também são empurrados por explosão e chute
// - galão (e tambor) com física: chute arremessa o galão girando, que cai deitado e rola; tiro dá um tranco;
//   explosão joga longe (e o que pegou fogo explode no ar). Galão rolando rápido derruba zumbi (boliche).
// Só nos mapas já revisados (PROF.ON). No online os galões ficam parados (cada aparelho tem os seus).
const FIS = (() => {
  const on = () => MAPS[S.mi] && PROF.ON[MAPS[S.mi].id];
  const rr = (a, b) => a + Math.random() * (b - a);
  // impulso por arma ao matar: [empurra, sobe]
  const ARMA = { pistol: [55, 20], smg: [50, 20], rifle: [85, 45], lmg: [95, 45], shotgun: [210, 170], sniper: [160, 110], ray: [120, 80] };
  const MELEE = { taco: [175, 110], facao: [115, 60], faca: [60, 25] };
  let ultBoom = null;
  function peso(z) { return (z.ab === "brute" || z.v === "bruta" ? 0.45 : 1) / (z.sc || 1); }
  function joga(z, vx, vy) {
    z.vx = vx;
    z.vy = Math.min(z.vy || 0, vy);
    z.onGround = false;
    z.rag = z.rag || { a: 0, va: 0 };
    z.rag.va = Math.sign(vx) * Math.min(9, 2 + Math.abs(vx) / 40);
    z.rag.ar = 1;
  }
  // chamado logo depois do killZ (que zera vx)
  function morte(z, head, src, dirx, dmg) {
    if (!on() || z.boss || z.lab || z.gib) return;
    const p = S.player, dir = Math.sign(dirx) || (p && z.x < p.x ? -1 : 1);
    let f = null;
    if (src === "boom" && ultBoom && S.t - ultBoom.t < 0.1) {
      const d = Math.hypot(z.x - ultBoom.x, z.y - z.h / 2 - ultBoom.y), k = clamp(1 - d / ultBoom.r, 0, 1), dd = Math.sign(z.x - ultBoom.x) || dir;
      f = [dd * (140 + 260 * k), 160 + 260 * k];
      f[0] *= peso(z);
      joga(z, f[0] * rr(0.85, 1.15), -f[1] * peso(z) * rr(0.85, 1.15));
      return;
    }
    const q = forca(z, head, src, dir);
    if (q) joga(z, q[0], q[1]);
  }
  // impulso do golpe que matou (tiro por arma, escopeta pela distância, arma branca, chute): [vx, vy] com sinal.
  // Também usado pelo desmembramento (GIB), pra que as metades cortadas voem com o mesmo peso do ragdoll.
  function forca(z, head, src, dir) {
    const p = S.player;
    let f = null;
    if (src === "gun") {
      f = ARMA[S.hitW] || [70, 30];
      if (S.hitW === "shotgun" && p) f = [f[0] * clamp(1.3 - Math.abs(z.x - p.x) / 200, 0.35, 1.2), f[1] * clamp(1.3 - Math.abs(z.x - p.x) / 200, 0.3, 1.2)];
      if (head) f = [f[0] * 1.2, f[1] * 1.2];
    } else if (src === "melee") f = S.chuteNow ? [230, 150] : MELEE[p && p.melee] || [120, 60];
    if (!f) return null;
    return [dir * f[0] * peso(z) * rr(0.85, 1.15), -f[1] * peso(z) * rr(0.85, 1.15)];
  }
  // morto: true = já cuidou da física
  function morto(z, dt) {
    const R = z.rag;
    if (!R || z.gib) return false;
    const ar0 = !z.onGround, vy0 = z.vy;
    if (ar0) {
      // no ar a queda continua, mais devagar (o corpo voa e só termina de cair no chão)
      z.at -= dt * zAnimFps(z) * 0.65;
      R.a = clamp(R.a + R.va * dt, -0.75, 0.75);
    } else {
      z.vx *= Math.exp(-7 * dt);
      R.a *= Math.exp(-14 * dt);
      if (Math.abs(R.a) < 0.01) R.a = 0;
      // arrasta sangue no chão
      if (Math.abs(z.vx) > 35 && CONFIG.gore !== "off" && typeof decal === "function" && Math.random() < dt * 30) decal(z.x - 1, (z.gy || z.y) - 1, 3, 1, DROPCOL[2], 0.8);
    }
    const x0 = z.x;
    phys(z, dt);
    if (Math.abs(z.x - x0) < Math.abs(z.vx * dt) * 0.5 && Math.abs(z.vx) > 30) z.vx *= -0.3; // bateu na parede
    if (ar0 && z.onGround) {
      R.ar = 0;
      if (vy0 > 220) {
        // quique do corpo
        z.vy = -vy0 * 0.22;
        z.onGround = false;
        R.va *= -0.4;
      }
      for (let i = 0; i < 4; i++) S.parts.push({ x: z.x + rr(-8, 8), y: z.y - 1, vx: rr(-40, 40), vy: rr(-30, -5), life: 0.4, max: 0.4, col: "#8a8378", sz: 1, g: 120, smoke: 1 });
      if (CONFIG.gore !== "off" && typeof decal === "function" && vy0 > 150) decal(z.x - 5, z.y - 1, 10, 1, DROPCOL[2], 0.9);
    }
    return true;
  }
  // corpo inclinado no ar
  function drawZ(c, z, fn) {
    const R = z.rag;
    if (!R || !R.a || z.gib) return fn();
    const cy = z.y - 18 * (z.sc || 1);
    c.save();
    c.translate(Math.round(z.x), Math.round(cy));
    c.rotate(R.a);
    c.translate(-Math.round(z.x), -Math.round(cy));
    try { fn(); } finally { c.restore(); }
  }
  // ---------- galão e tambor ----------
  const pode = () => on() && !(typeof ONL !== "undefined" && ONL.live && ONL.live());
  function fx(o) {
    return o.fx || (o.fx = { vx: 0, vy: 0, a: 0, va: 0, chao: 1, ar: 0, e: null, cd: 0 });
  }
  function acorda(o, vx, vy, va) {
    const F = fx(o);
    F.vx += vx;
    F.vy = Math.min(F.vy, vy);
    F.va += va;
    F.chao = 0;
    if (vy < -20) F.ar = 1;
  }
  function tiro(o, hx, dmg) {
    if (!pode() || dmg >= 999 || !o.alive) return;
    const dir = Math.sign(o.x + o.w / 2 - hx) || (S.player && S.player.x < o.x ? 1 : -1);
    if (o.k === "gas") acorda(o, dir * rr(40, 70), -rr(60, 110), dir * rr(3, 7));
    else acorda(o, dir * rr(10, 20), 0, dir * rr(0.8, 1.4));
  }
  function updDyn(o, dt) {
    if (!pode() || !o.alive || (o.k !== "gas" && o.k !== "barrel")) return;
    const F = o.fx;
    if (!F || F.chao) return;
    if (F.cd > 0) F.cd -= dt;
    if (F.armado > 0) F.armado -= dt;
    const hw = o.w / 2, e = F.e || (F.e = { x: 0, y: 0, vx: 0, vy: 0, w: o.w, h: o.h, onGround: false, plat: null, gy: o.y });
    e.x = o.x + hw; e.y = o.y; e.vx = F.vx; e.vy = F.vy; e.onGround = !F.ar; if (!e.plat) e.plat = platOf(e.x, e.y, 4);
    const vy0 = F.vy + GRAV * dt, x0 = e.x;
    phys(e, dt);
    if (Math.abs(e.x - x0) < Math.abs(F.vx * dt) * 0.5 && Math.abs(F.vx) > 20) { F.vx *= -0.35; F.va *= -0.5; SFX.clang(); }
    else F.vx = e.vx;
    F.vy = e.vy;
    if (!e.onGround) {
      F.ar = 1;
      F.a += F.va * dt;
    } else {
      if (F.ar && vy0 > 140) {
        // quica
        F.vy = -vy0 * (o.k === "gas" ? 0.32 : 0.2);
        F.va *= 0.6;
        F.vx *= 0.8;
        e.onGround = false;
        if (vy0 > 220) SFX.clang();
        for (let i = 0; i < 3; i++) S.parts.push({ x: e.x + rr(-6, 6), y: e.y - 1, vx: rr(-30, 30), vy: rr(-25, -5), life: 0.35, max: 0.35, col: "#8a8378", sz: 1, g: 120, smoke: 1 });
      } else {
        F.ar = 0;
        F.vy = 0;
        const Q = Math.PI / 2;
        if (o.k === "gas") {
          // galão tomba e rola de quina em quina; parando, assenta na face mais próxima
          F.vx *= Math.exp(-3.6 * dt);
          if (Math.abs(F.vx) > 28) F.a += F.vx * dt / (o.h * 0.45);
          else { const alvo = Math.round(F.a / Q) * Q; F.a += (alvo - F.a) * Math.min(1, 12 * dt); }
          F.va = 0;
        } else {
          // tambor pesado: desliza pouco e balança até parar em pé
          F.vx *= Math.exp(-8 * dt);
          F.va += (-70 * F.a - 7 * F.va) * dt;
          F.a += F.va * dt;
        }
        if (Math.abs(F.vx) < 4 && Math.abs(F.va) < 0.2 && Math.abs(F.a - Math.round(F.a / Q) * Q) < 0.02) {
          F.vx = 0; F.va = 0; F.a = o.k === "gas" ? Math.round(F.a / Q) * Q : 0; F.chao = 1;
          F.a = ((F.a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
          if (Math.abs(F.a - 2 * Math.PI) < 0.01) F.a = 0;
        }
      }
    }
    o.x = e.x - hw;
    o.y = e.y;
    if (o.k === "gas" && bateZ(o, F, e)) return;
    // boliche: galão rolando rápido derruba zumbi
    if (Math.abs(F.vx) > 110 && F.cd <= 0) {
      for (const z of S.zs) {
        if (z.state !== "in" || z.boss || Math.abs(z.x - e.x) > hw + 8 || Math.abs(z.y - e.y) > 22) continue;
        z.kbv = Math.sign(F.vx) * Math.min(220, Math.abs(F.vx));
        z.hurtT = 0.3;
        z.anim = "Hurt";
        z.at = 0;
        z.atkT = Math.max(z.atkT || 0, 0.5);
        F.vx *= -0.3;
        F.cd = 0.3;
        SFX.punch();
        break;
      }
    }
    if (Math.abs(F.vx) > 60 && typeof GIB !== "undefined") GIB.empurra(e.x, e.y - 4, hw + 4, Math.abs(F.vx) * 0.6, Math.sign(F.vx));
  }
  // ---------- explosão e chute ----------
  function boom(x, y, r) {
    if (!on()) return;
    ultBoom = { x, y, r, t: S.t };
    // corpos já caídos voam de novo
    for (const z of S.zs) {
      if (z.state !== "dead" || z.gib || z.boss || z.deadT > 3.8) continue;
      const d = Math.hypot(z.x - x, z.y - 10 - y);
      if (d > r * 1.4) continue;
      const k = 1 - d / (r * 1.4), dd = Math.sign(z.x - x) || 1;
      joga(z, dd * (120 + 220 * k) * peso(z), -(140 + 220 * k) * peso(z));
    }
    if (typeof GIB !== "undefined") GIB.empurra(x, y, r * 1.6, 320, 0);
    if (!pode()) return;
    for (const o of S.dynp) {
      if (!o.alive || (o.k !== "gas" && o.k !== "barrel")) continue;
      const cx = o.x + o.w / 2, d = Math.hypot(cx - x, o.y - o.h / 2 - y);
      if (d > r * 2.2) continue;
      const k = 1 - d / (r * 2.2), dd = Math.sign(cx - x) || 1, m = o.k === "gas" ? 1 : 0.55;
      acorda(o, dd * (60 + 170 * k) * m, -(120 + 200 * k) * m, dd * (5 + 9 * k) * m);
    }
  }
  // galão chutado (pedido do dono 15/12): voa de verdade na direção do zumbi mais perto à frente (arco calculado
  // pra cair nele) e explode quando acerta um zumbi. Sem zumbi à frente, vai longe reto.
  const CHUTE = { alcance: 420, voo: [0.28, 0.75], vxMax: 620, semAlvo: [430, 230], armado: 2.6 };
  function lanca(o, f) {
    const cx = o.x + o.w / 2, cy = o.y - o.h / 2;
    let alvo = null, bd = 1e9;
    for (const z of S.zs) {
      if (z.state !== "in" || (z.x - cx) * f < 10 || Math.abs(z.x - cx) > CHUTE.alcance || Math.abs(z.y - o.y) > 90) continue;
      const d = Math.abs(z.x - cx);
      if (d < bd) { bd = d; alvo = z; }
    }
    const F = fx(o);
    F.vx = 0; F.vy = 0; F.va = 0;
    if (alvo) {
      const dx = alvo.x + (alvo.vx || 0) * 0.2 - cx, dy = alvo.y - 30 * (alvo.sc || 1) - cy, t = clamp(Math.abs(dx) / 520, CHUTE.voo[0], CHUTE.voo[1]);
      const vx = clamp(dx / t, -CHUTE.vxMax, CHUTE.vxMax), vy = (dy - 0.5 * GRAV * t * t) / t;
      acorda(o, vx, Math.min(-90, vy), f * rr(12, 18));
    } else acorda(o, f * rr(CHUTE.semAlvo[0] * 0.9, CHUTE.semAlvo[0] * 1.1), -rr(CHUTE.semAlvo[1] * 0.85, CHUTE.semAlvo[1] * 1.1), f * rr(12, 18));
    F.armado = CHUTE.armado;
    S.cam.shake = Math.max(S.cam.shake, 1.5);
  }
  // galão armado encostou num zumbi: explode na hora
  function bateZ(o, F, e) {
    if (!(F.armado > 0) || o.fuse > 0) return;
    const hw = o.w / 2;
    for (const z of S.zs) {
      if (z.state !== "in" || Math.abs(z.x - e.x) > hw + 10 * (z.sc || 1) || e.y < z.y - 62 * (z.sc || 1) || e.y - o.h > z.y + 4) continue;
      F.armado = 0;
      o.hp = 0;
      o.fuse = 0.001;
      F.vx *= 0.2;
      return true;
    }
  }
  // chute: galão, corpo e pedaço no alcance; true = acertou algo
  function chute(p) {
    if (!on() || !p) return false;
    const K2 = CONFIG.kick, f = p.face, na = (x, y, extra) => Math.abs(y - p.y) < 26 && (x - p.x) * f > -6 && (x - p.x) * f < K2.reach + (extra || 0);
    let hit = false;
    if (pode()) for (const o of S.dynp) {
      if (!o.alive || (o.k !== "gas" && o.k !== "barrel") || !na(o.x + o.w / 2, o.y, o.w / 2)) continue;
      if (o.k === "gas") lanca(o, f);
      else acorda(o, f * rr(95, 125), -10, f * rr(2.5, 3.5));
      SFX.clang();
      hit = true;
    }
    for (const z of S.zs) {
      if (z.state !== "dead" || z.gib || z.boss || z.deadT > 3.8 || !na(z.x, z.y)) continue;
      joga(z, f * 170 * peso(z), -100 * peso(z));
      hit = true;
    }
    if (typeof GIB !== "undefined" && GIB.empurra(p.x + f * K2.reach * 0.6, p.y - 6, K2.reach * 0.6, 200, f)) hit = true;
    return hit;
  }
  return { CHUTE, lanca, forca, morte, morto, drawZ, tiro, updDyn, boom, chute, get ultBoom() { return ultBoom; } };
})();

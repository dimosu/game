// DUAS MIRAS: com uma arma em cada mão, segurar o botão direito deixa a segunda arma no alvo clicado enquanto a primeira segue o cursor.
// Soltou, as duas voltam para o cursor. Toque curto no botão direito continua sendo o golpe corpo a corpo.
window.DUASMIRAS = (() => {
  const TOQUE = 180, ALCANCE = 430; // ms de um toque curto | até onde procura o próximo alvo, em medidas do jogo
  let dono = null, trava = null, t0 = 0, tiros = 0, avisou = null;
  const jogando = () => typeof S !== "undefined" && S.mode === "play" && !S.shopOpen && !(window.CINE && CINE.on);
  const livre = (p) => p && !p.dead && !(p.down > 0) && !p.umaMao && !p.alca && !p.pend && !p.pendMira && !p.senta && !(window.MECHA && MECHA.A) && !(window.PARKOUR && PARKOUR.on);
  const pode = (p) => livre(p) && akimbo(p);
  const cursor = () => { const I = S.input; return window.PONTE && PONTE.on && I.rx != null ? PONTE.mouse(I.rx, I.ry) : [I.mx + S.cam.x, I.my]; };
  const vale = (z) => z && z.state !== "dead" && S.zs.includes(z) && !(window.CASAS && !CASAS.junto(z, S.player));
  const meio = (z) => { const b = zBox(z); return [(b[0] + b[2]) / 2, b[1] + (b[3] - b[1]) * .35]; };
  const angulo = (p, a) => { const [x, y] = shoulder(p); return Math.atan2(a[1] - y, a[0] - x); };
  const larga = () => { dono = trava = null; };
  /** botão direito desceu. Devolve true se virou mira; senão o botão segue sendo golpe */
  function prende() {
    const p = S.player; if (!jogando() || !pode(p)) return false;
    const m = cursor(); let z = null, d = 1e9;
    for (const q of S.zs) if (vale(q)) { const b = zBox(q); if (m[0] < b[0] - 8 || m[0] > b[2] + 8 || m[1] < b[1] - 10 || m[1] > b[3] + 8) continue; const k = Math.abs(q.x - m[0]); if (k < d) { d = k; z = q; } }
    dono = p; trava = z ? { z } : { ang: angulo(p, m) }; t0 = performance.now(); tiros = S.shotN; try { localStorage.setItem("qzDuasMiras", "1"); } catch (e) {}
    return true;
  }
  function solta() { if (!dono) return; const p = dono; larga(); if (p === S.player && jogando() && performance.now() - t0 < TOQUE && S.shotN === tiros) S.input.melee = true; }
  /** o marcado caiu: passa para o zumbi mais perto do mesmo lado, ou continua apontada para lá */
  function proximo(p, lado) {
    const [x, y] = shoulder(p); let z = null, d = ALCANCE;
    for (const q of S.zs) if (vale(q)) { const k = Math.abs(q.x - p.x); if ((q.x - p.x) * lado <= 0 || k >= d) continue; const m = meio(q), dx = m[0] - x, dy = m[1] - y, l = Math.hypot(dx, dy) || 1; if (wallT(x, y, dx / l, dy / l) < l - 6) continue; d = k; z = q; }
    return z ? { z } : { ang: lado > 0 ? 0 : Math.PI };
  }
  /** a cada quadro: p.mira2 = ângulo da segunda arma, ou null */
  function passo(p) {
    if (window.PARKOUR && PARKOUR.on) return; p.mira2 = null;
    if (!dono) { avisa(p); return; }
    if (dono !== p || !jogando() || p.dead || p.down > 0) return larga();
    if (!pode(p)) return; // trocou para arma de duas mãos ou faca: a mira volta se trocar de novo sem soltar o botão
    if (trava.z) { if (vale(trava.z)) trava.lado = trava.z.x < p.x ? -1 : 1; else trava = proximo(p, trava.lado || p.face); }
    p.mira2 = trava.z ? angulo(p, meio(trava.z)) : trava.ang;
  }
  /** conta o truque uma vez por partida, até a pessoa usar */
  function avisa(p) { if (avisou === p || S.input.touch || !jogando() || !pode(p) || window.GPAD && GPAD.on) return; avisou = p; try { if (localStorage.getItem("qzDuasMiras")) return; } catch (e) {} UI.toast("SEGURE O BOTÃO DIREITO: UMA ARMA FICA NAQUELE ALVO", "#ffd84a"); }
  addEventListener("mouseup", (e) => { if (e.button === 2) solta(); }, true);
  addEventListener("mousemove", (e) => { if (dono && e.isTrusted && !(e.buttons & 2)) larga(); }, true); // soltou fora da janela
  addEventListener("blur", larga);
  return { prende, solta, passo, segunda: (p) => p.mira2 == null ? null : p.mira2, get ativa() { return !!dono; } };
})();

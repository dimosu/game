// ===== HORDA (v29.35): colisão entre zumbis que não empurra ninguém escada acima.
// Antes: todo par perto demais era afastado na hora, metade pra cada lado. No pé da escada o bolo empurrava quem
// estava na frente degrau acima, e numa pilha de 4-5 o da frente levava vários empurrões por quadro (subia voando).
// Agora (pedido do dono 15/12):
// - no máximo 2 no mesmo espaço: um par pode se sobrepor (um passa na frente do outro) só se nenhum dos dois
//   já está colado em um terceiro; de 3 pra cima sempre afasta
// - quando o par anda pro mesmo lado, quem está ATRÁS segura (anda em bando); o da frente nunca é empurrado pra frente
// - a correção tem limite de velocidade (desliza, não teleporta) e quem está na escada não é empurrado
// - às vezes o par passa um na frente do outro (sorteio por par que muda a cada poucos segundos)
// v29.38 (dono 15/12): zumbi rápido/feral não fica preso atrás de lento. Se um anda bem mais rápido que o
// outro, ele atravessa: o par não colide e nem conta pro limite de 2 (é só passagem, não pilha).
const HORDA = (() => {
  const CFG = {
    vel: 70, // px/s máximos de correção por zumbi
    passa: 0.45, // chance de um par (que pode) passar um na frente do outro em vez de seguir em bando
    troca: 3.5, // segundos até o par sortear de novo
    junto: 0.55, // quanto do espaço mínimo o par em bando mantém (seguir colado, sem empilhar)
    rapido: 1.25 // quem anda esta vezes mais rápido que o outro atravessa ele
  };
  const ID = new WeakMap();
  let nId = 1;
  const id = (z) => ID.get(z) || (ID.set(z, nId++), ID.get(z));
  const naEscada = (z) => !!(z.plat && z.plat.st);
  const hash = (a, b, t) => {
    const h = ((a * 73856093) ^ (b * 19349663) ^ (t * 83492791)) >>> 0;
    return (h % 1000) / 1000;
  };
  // mesma pista: mesmo andar (altura do pé) ou mesma escada
  // (um na escada e outro no chão perto do pé/topo dela conta pela altura do pé)
  const pista = (a, b) => (naEscada(a) && naEscada(b) ? a.plat === b.plat : Math.abs(a.gy - b.gy) <= 6);
  // velocidade de verdade (grito do berrador dá +45%)
  const vel = (z) => (z.spd || 0) * (z.buff > 0 ? 1.45 : 1);
  // o mais rápido do par está andando e é bem mais rápido: atravessa (não colide)
  const atravessa = (a, b) => {
    const va = vel(a), vb = vel(b), f = va >= vb ? a : b, lv = Math.min(va, vb), fv = Math.max(va, vb);
    return !!f.vx && fv > lv * CFG.rapido;
  };
  function passo(L, dt, i0, space) {
    const n = L.length;
    if (n < 2) return;
    const lim = CFG.vel * Math.min(dt, 0.05), viz = new Uint8Array(n), mov = new Float32Array(n), pares = [];
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const a = L[i], b = L[j];
      if (!pista(a, b)) continue;
      const d = b.x - a.x, min = (a.w + b.w) * space;
      if (Math.abs(d) >= min) continue;
      if (atravessa(a, b)) continue;
      viz[i]++;
      viz[j]++;
      pares.push([i, j, d, min]);
    }
    const slot = (S.t / CFG.troca) | 0;
    for (const [i, j, d, min] of pares) {
      const a = L[i], b = L[j], so2 = viz[i] <= 1 && viz[j] <= 1;
      const sa = Math.sign(a.vx || 0), sb = Math.sign(b.vx || 0), juntos = sa !== 0 && sa === sb;
      let alvo = min;
      if (so2) {
        // só os dois: passam um na frente do outro, ou seguem em bando com um pouco de folga
        const ia = id(a), ib = id(b);
        if (hash(Math.min(ia, ib), Math.max(ia, ib), slot) < CFG.passa) continue;
        alvo = min * CFG.junto;
        if (Math.abs(d) >= alvo) continue;
      }
      const falta = alvo - Math.abs(d), s = d > 0 ? 1 : d < 0 ? -1 : id(a) < id(b) ? 1 : -1;
      // a = esquerda quando s > 0. Correção: a vai pra -s, b vai pra +s
      let wa = 0.5, wb = 0.5;
      if (juntos) {
        // anda pro mesmo lado: só quem está atrás segura
        const aAtras = (a.x - b.x) * sa < 0 || (a.x === b.x && id(a) > id(b));
        wa = aAtras ? 1 : 0;
        wb = aAtras ? 0 : 1;
      }
      // ninguém é empurrado na escada; se os dois estão nela, só quem está atrás segura (já resolvido acima) ou nada
      if (naEscada(a) && !juntos) { wb += wa; wa = 0; }
      if (naEscada(b) && !juntos) { wa += wb; wb = 0; }
      // quem está atrás e segura não pode ser jogado pra frente: a correção de a é -s, de b é +s
      mov[i] -= s * falta * wa;
      mov[j] += s * falta * wb;
    }
    for (let i = 0; i < n; i++) {
      if (!mov[i]) continue;
      const z = L[i], dx = Math.max(-lim, Math.min(lim, mov[i]));
      // na escada só pode descer/segurar (nunca subir por empurrão): anda contra o próprio passo, nunca a favor
      if (naEscada(z) && z.vx && Math.sign(dx) === Math.sign(z.vx)) continue;
      z.x = Math.max(i0[0], Math.min(i0[1], z.x + dx));
    }
  }
  return { CFG, passo, atravessa };
})();

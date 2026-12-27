// v30.38: ping menor e conexão que não cai no online. O transporte inteiro (Realtime, WebRTC, escolha do caminho) está em v30.38-conexao/rede.js
// e a foto da partida em v30.38-conexao/foto.js; aqui, os encaixes no módulo ONL.
// Uso, na raiz: node tools/patches/v30.38-conexao.js index.html [versão-nova]   e depois: node tools/noir/monta.js
"use strict";
const fs = require("fs"), path = require("path"), alvo = process.argv[2] || "index.html", V = process.argv[3] || "30.38";
let s = fs.readFileSync(alvo, "utf8");
const le = (f) => fs.readFileSync(path.join(__dirname, "v30.38-conexao", f), "utf8");
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error("esperava 1, achei " + n + ": " + a.slice(0, 90)); s = s.replace(a, () => b); };
const bloco = (ini, fim, novo) => { const i = s.indexOf(ini), f = s.indexOf(fim, i); if (i < 0 || f < 0 || s.indexOf(ini, i + 1) >= 0) throw new Error("bloco: " + ini); s = s.slice(0, i) + novo + s.slice(f); };
s = s.replace(/const QZ_VERSION='[^']+';\nconst QZ_NOTE="[^"]*";/, () => `const QZ_VERSION='${V}';\nconst QZ_NOTE="Online: resposta mais rápida, e a partida continua quando a internet de alguém falha ou troca de rede.";`);
if (!s.includes(`QZ_VERSION='${V}'`)) throw new Error("não achei QZ_VERSION com QZ_NOTE");

// ---------- números
rep(`    snapHz: 15, snapHzRelay: 8, stateHz: 15, stateHzRelay: 8,
    dcWait: 9000, lostWarn: 5, lostEnd: 25,`, `    snapHz: 20, stateHz: 30, solta: 16, // por segundo, direto; solta = ms entre dois envios de acertos e eventos
    // pelo servidor, por tamanho da sala: fotos por segundo, ms entre envios de eventos e teto de mensagens por segundo de cada aparelho
    rt: { 2: { hz: 10, solta: 100, max: 22 }, 3: { hz: 5, solta: 250, max: 10 } },
    dcWait: 9000, volta: [9000, 9000, 15000, 30000, 60000], // espera entre uma tentativa de conexão direta e a outra
    lostWarn: 5, lostEnd: 35,`);

// ---------- transporte
bloco("  // ---------- Realtime (reserva + avisos", "  // ================================================================ mensagens\n", le("rede.js"));
rep("  function recv(m, from) {", "  function recv(m, from, solta) {");
rep(`st.links[k].send(Object.assign({}, m, { src: from }), m.k === "P"); }`, `st.links[k].send(Object.assign({}, m, { src: from }), solta); }`);
rep(`st.links[fw].send(Object.assign({}, m, { src: from }), m.k === "P");`, `st.links[fw].send(Object.assign({}, m, { src: from }), solta);`);
rep(`      case "ping": send(from, { k: "pong", d: m.d }); break;
      case "pong": { const l = st.links[from]; if (l) l.rtt = Math.round(now() - m.d); paint(); break; }
`, "");
rep(`l.ok() ? "DIRETO" + (l.rtt ? " · " + l.rtt + " ms" : "") : l.via === "servidor" ? "PELO SERVIDOR" : "CONECTANDO";`,
  `(l.ok() ? "DIRETO" : l.via === "servidor" ? "PELO SERVIDOR" : "CONECTANDO") + (l.via !== "..." && l.rtt ? " · " + l.rtt + " ms" : "");`);

// ---------- sala
rep(`    if (!st.id || st.busy) return Promise.resolve();
    st.busy = 1;
    return NET.rpc("lobby_state", { p_lobby: st.id }).then((L) => {
      st.busy = 0;
      if (!L || L.state === "closed") {`, `    // pedido que ficou pendurado numa troca de rede não trava mais a sala para sempre
    if (!st.id || (st.busy && now() - st.busy < 8000)) return Promise.resolve();
    const vez = st.busy = now(), id = st.id;
    return NET.rpc("lobby_state", { p_lobby: st.id }).then((L) => {
      if (st.busy !== vez || st.id !== id) { if (st.busy === vez) st.busy = 0; return; }
      st.busy = 0;
      if (!L || L.state === "closed") {
        // no meio da partida quem manda é a conexão entre os aparelhos: o servidor esquece quem ficou 40 s sem internet, mas a partida segue
        if (st.match && !st.over) {
          if (guest() && now() - st.lastSnapAt > 6000) { UI.toast("O ANFITRIÃO SAIU DA PARTIDA", "#ff9a3c"); finish(false); }
          return;
        }`);
rep(`    }, (e) => {
      st.busy = 0;
      st.err = err(e);`, `    }, (e) => {
      if (st.busy === vez) st.busy = 0;
      st.err = err(e);`);
rep(`    for (const k in st.links) st.links[k].close();
    st.links = {};
    if (st.rt) st.rt.close();
    st.rt = null;`, `    // fecha um instante depois: o "saí" que acabou de ser mandado ainda precisa viajar
    { const L = Object.values(st.links), rt = st.rt; setTimeout(() => { for (const l of L) l.close(); if (rt) rt.close(); }, 400); }
    st.links = {};
    st.rt = null;`);
rep(`st.lastSnapAt = now(); st.lostT = 0;`, `st.lastSnapAt = now(); st.lostT = 0; st.ultS = 0; st.rS = {}; st.fo = null; st.falta = {}; st.atras = 0; st.hostRound = 0;`);

// ---------- fotos: ordem, perda e suavidade
rep(`  // [nid, máscara, ...valores que mudaram].`, `  // O que mudou vai também na foto seguinte: se uma se perde, a outra corrige (antes o erro ficava até a foto completa, 1 s depois).
  // [nid, máscara, ...valores que mudaram].`);
rep(`  function zRow(z, key) {
    const last = z._ns || (z._ns = []), r = [z.nid, 0], ac = z.anim !== last[ZI.anim];
    let m = 0;`, `  function zRow(z, key, c) {
    const nk = c ? "_fotoR" : "_ns", last = z[nk] || (z[nk] = []), r = [z.nid, 0], rp = last.rp || 0, ac = z.anim !== last[ZI.anim];
    let m = 0, novo = 0;`);
rep(`      const go = key || (k === "at" ? ac : ZUP[k] ? v > (last[i] || 0) + 0.02 : v !== last[i]);
      last[i] = v;`, `      const mud = k === "at" ? ac : ZUP[k] ? v > (last[i] || 0) + 0.02 : v !== last[i], go = key || mud || rp & (1 << i);
      if (mud) novo |= 1 << i;
      last[i] = v;`);
rep(`    r[1] = m;
    return r;`, `    r[1] = m;
    last.rp = novo;
    return r;`);
rep(`    const t = now();
    if (st.lastSnapAt && t - st.lastSnapAt < 400) st.gap = clamp((st.gap || 70) * 0.8 + (t - st.lastSnapAt) * 0.2, 45, 160);
    st.lastSnapAt = t;`, `    const t = now();
    if (d.tm) { if (d.tm <= st.ultS) return; st.ultS = d.tm; relogio(st.rS, t, d.tm); } // foto que chegou atrasada, depois de uma mais nova, não volta o mundo
    else if (st.lastSnapAt && t - st.lastSnapAt < 400) st.gap = clamp((st.gap || 70) * 0.8 + (t - st.lastSnapAt) * 0.2, 45, 160);
    st.lastSnapAt = t;`);
rep(`      const z = st.zmap[r[0]];
      if (!z) continue;
      seen[r[0]] = 1;`, `      const z = st.zmap[r[0]];
      if (!z) { if (d.tm && !(r[0] in st.falta)) st.falta[r[0]] = t; continue; }
      seen[r[0]] = 1;`);
rep(`  function actorIn(b, a) {
    if (!b) return;
    const t = now(), at = a[7];`, `  function actorIn(b, a, tm) {
    if (!b) return;
    const t = now(), at = a[7];`);
rep(`    if (b.nxT && t - b.nxT < 400) b.gap =`, `    // do anfitrião para cá vem tudo na mesma foto: um relógio só (st.rS); no anfitrião, um por convidado
    if (tm) { if (guest()) b.rS = st.rS; else relogio(b.rS = b.rS || {}, t, tm); amostra(b, tm, a[1], a[2]); }
    else if (b.nxT && t - b.nxT < 400) b.gap =`);
rep(`if (a[0] !== st.me) actorIn(pup(a[0]), a);`, `if (a[0] !== st.me) actorIn(pup(a[0]), a, d.tm);`);
rep(`    if (d.a) actorIn(b, d.a);`, `    if (d.tm) { if (d.tm <= (b.ultP || 0)) return; b.ultP = d.tm; }
    // ficou um tempo sem internet e voltou: continua na partida
    if (b.gone && !b.saiu) { b.gone = 0; b.warnLag = 0; UI.toast(b.name + " VOLTOU", "#7dff6a"); }
    if (d.a) actorIn(b, d.a, d.tm);`);
rep(`if (b) { b.out = 1; b.gone = 1; UI.toast(b.name + " SAIU DA PARTIDA", "#c9a0ff"); }`, `if (b) { b.out = 1; b.gone = 1; b.saiu = 1; UI.toast(b.name + " SAIU DA PARTIDA", "#c9a0ff"); }`);
rep(`    if (Math.abs(n.x - b.x) > 140`, `    if (b._am && b.rS) [b.x, b.y] = onde(b._am, b.rS);
    else if (Math.abs(n.x - b.x) > 140`);
rep(`    if (Math.abs(z.tx - z.x) > 120`, `    if (z._am) [z.x, z.y] = onde(z._am, st.rS);
    else if (Math.abs(z.tx - z.x) > 120`);
rep(`      if (gotX || gotY) { z.lx0`, `      if (d.tm) amostra(z, d.tm, z.tx, z.ty);
      if (gotX || gotY) { z.lx0`);
rep(`    z.tx += face * 10;`, `    z.tx += face * 10;
    for (const q of z._am || []) q[1] += face * 10;`);
// convidado que ficou sem saber de um zumbi pede de novo
rep(`      if (k === "kk") { const z = S.zs.find(`, `      if (k === "zf") { const L = (Array.isArray(e[1]) ? e[1] : []).slice(0, 60).map((n) => S.zs.find((q) => q.nid === n)).filter((z) => z && z.state !== "dead"); if (L.length) ev(who, ["z", L.map(zFull)]); return; }
      if (k === "kk") { const z = S.zs.find(`);

// ---------- por quadro
rep("  function flush(soon) {", le("foto.js") + "  function flush(soon) {");
rep(`gap = viaRelay() ? 83 : 33;`, `gap = viaRelay() ? rtT().solta : T.solta;`);
rep(`    const t = now();
    // menu: presença e convites`, `    const t = now();
    if (st.id || st.match) passos();
    // menu: presença e convites`);
rep(`      if (st.id && t > (st.pingRtt || 0)) { st.pingRtt = t + 3000; for (const k in st.links) if (st.links[k].ok()) st.links[k].send({ k: "ping", d: now() }); }
`, "");
rep(`    if (st.id && t > st.pollT) { st.pollT = t + T.pollPlay; refresh(); }
    if (t > (st.pingRtt || 0)) { st.pingRtt = t + 2000; for (const k in st.links) st.links[k].send({ k: "ping", d: now() }); }`,
`    if (st.id && t > st.pollT) { st.pollT = t + (viaRelay() && !(st.rt && st.rt.ok) ? T.poll : T.pollPlay); refresh(); }`);
bloco("      st.snapT -= rdt;\n", "      try { dynSync(); } catch (e) {}", "      fotos(rdt);\n");
rep(`      st.stateT -= rdt;
      if (st.stateT <= 0) {
        st.stateT = 1 / (relay ? T.stateHzRelay : T.stateHz);
        send(0, { k: "P", d: { a:`, `      st.stateT -= rdt;
      if (st.stateT <= 0) {
        st.stateT = Math.max(0, st.stateT + 1 / (relay ? rtT().hz : T.stateHz));
        send(0, { k: "P", d: { tm: Math.round(t), a:`);
rep(`      // porta aberta aqui vai pro anfitrião`, `      // zumbi ou onda que este aparelho perdeu numa queda comprida
      { const F = []; for (const n in st.falta) { if (st.zmap[n] || t - st.falta[n] > 9000) delete st.falta[n]; else if (t - st.falta[n] > 1200) F.push(+n); } if (F.length && t > (st.faltaT || 0)) { st.faltaT = t + 1500; ev(0, ["zf", F.slice(0, 60)]); } }
      if (st.hostRound > S.round && !st.over) { if (!st.atras) st.atras = t; else if (t - st.atras > 3000) { st.atras = 0; pulaOnda(st.hostRound); } } else st.atras = 0;
      // porta aberta aqui vai pro anfitrião`);
// onda perdida numa queda: entra nela sem esquecer o chefe que já está vivo na tela (startRound zera S.boss)
rep("  function guestRound(n) {", `  function pulaOnda(n) {
    const b = S.boss, volta = () => { if (b && !S.boss && b.state !== "dead" && S.zs.includes(b)) { S.boss = b; S.bossSpawned = 1; } };
    const loja = S.shopOpen;
    guestRound(n);
    if (loja) setTimeout(volta, 1500); else volta();
  }
  function guestRound(n) {`);
fs.writeFileSync(alvo, s); console.log("ok", V);

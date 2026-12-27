// v30.33: a porta de entrada aberta.
//   1) dá para jogar sem conta, e o que foi jogado vai para a conta nova quando a pessoa entrar;
//   2) convite de sala por link (?sala=CÓDIGO), com botão de convidar pelo WhatsApp;
//   3) o link do jogo mostra imagem e texto no WhatsApp e nas redes;
//   4) dentro do Instagram, TikTok e parecidos, onde o Google recusa o login, o jogo diz o que fazer;
//   5) os pacotes de Z-Coin da tela vêm do servidor: mudar preço não precisa mais de versão nova.
// Uso, na raiz: node tools/patches/v30.33-porta-aberta.js index.html [versão-nova]   e depois: node tools/noir/monta.js
"use strict";
const fs = require("fs"), path = require("path"), alvo = process.argv[2] || "index.html", V = process.argv[3] || "30.33";
let s = fs.readFileSync(alvo, "utf8");
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error("esperava 1, achei " + n + ": " + a.slice(0, 90)); s = s.replace(a, () => b); };
s = s.replace(/const QZ_VERSION='[^']+';\nconst QZ_NOTE="[^"]*";/, () => `const QZ_VERSION='${V}';\nconst QZ_NOTE="Dá para jogar sem conta, e chamar os amigos para a sala por link.";`);
if (!s.includes(`const QZ_VERSION='${V}'`)) throw new Error("QZ_VERSION não trocou");

// ---------- o cartão do link
rep(`<title>Quebrada Z</title>
`, `<title>Quebrada Z</title>
<meta name="description" content="Segure a quebrada contra os zumbis no Rio, sozinho ou com os amigos. De graça, no celular e no computador, sem instalar nada.">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Quebrada Z">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="Quebrada Z: jogue agora, de graça">
<meta property="og:description" content="Segure a quebrada contra os zumbis no Rio, sozinho ou com os amigos. Abre no navegador, sem instalar nada.">
<meta property="og:url" content="https://quebradaz.github.io/game/">
<meta property="og:image" content="https://quebradaz.github.io/img/cartao.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Quebrada Z">
<meta name="twitter:card" content="summary_large_image">
`);

// ---------- telas
rep(`<p>Entre com sua conta Google. Seu personagem, seu progresso e seu lugar no ranking ficam salvos nela, no PC, no Android e no iOS.</p>
    <button class="btn yo" id="bLogin">ENTRAR COM GOOGLE</button>
    <p class="segNote" id="loginMsg"></p>
    <button class="btn alt hidden" id="bOffline">JOGAR OFFLINE</button>`, `<p id="loginTx">Com a conta Google você joga online com os amigos, entra no ranking e leva o progresso para qualquer aparelho.</p>
    <p class="segNote" id="loginMsg" role="status"></p>
    <div class="ptBts"><div id="loginFora" class="hidden"></div><button class="btn yo" id="bLogin">ENTRAR COM GOOGLE</button><button class="btn alt yo hidden" id="bOffline">JOGAR SEM CONTA</button></div>`);
rep(`<button class="btn alt yo" id="lbCopy">COPIAR CÓDIGO</button>`, `<button class="btn yo" id="lbConv">CONVIDAR</button><button class="btn alt yo" id="lbCopy">COPIAR LINK</button>`);
rep(`Qualquer jogador com conta entra pelo código. Convite pelo nome é só para amigos.`, `Qualquer jogador com conta entra pelo link ou pelo código. Convite pelo nome é só para amigos.`);
rep(`<button class="btn alt yo" id="bProfile">PERFIL</button>`, `<button class="btn alt yo hidden" id="bEntrar">ENTRAR NA CONTA</button><button class="btn alt yo" id="bProfile">PERFIL</button>`);
rep(`#nameScr .panel>h3,#login .panel>h3{position:static}`, `#nameScr .panel>h3,#login .panel>h3{position:static}
.ptBts,#loginFora{display:flex;flex-direction:column;gap:10px;align-items:stretch}#loginFora.hidden{display:none}.ptBts{max-width:320px;margin:12px auto 0}.ptBts .btn{min-height:46px;margin:0}#login .ptBts.sem #bOffline{order:-1}#loginMsg:empty{display:none}`);

// ---------- conta
rep(`function acctUI() {
`, fs.readFileSync(path.join(__dirname, "v30.33-porta-aberta/porta.js"), "utf8") + `function acctUI() {
`);
rep(`  $("bOnline").classList.toggle("hidden", !NET.logged);
`, `  $("bOnline").classList.remove("hidden"); // sem conta ele aparece e pede para entrar
  $("bEntrar").classList.toggle("hidden", NET.logged);
`);
rep(`  $("bLogin").classList.remove("hidden");
  $("bOffline").classList.toggle("hidden", !offline);
  UI.show("login");`, `  // quem nunca teve conta neste aparelho vê primeiro o botão de jogar; quem já teve, ou foi chamado para uma sala, o de entrar
  const O = $("bOffline"), sem = !offline && !VISITA.visita && !SAVE.d.owner && !VISITA.sala();
  $("bLogin").classList.remove("hidden");
  $("bLogin").classList.toggle("alt", sem);
  $("loginFora").classList.add("hidden");
  $("loginTx").classList.toggle("hidden", !!msg); // com recado, só o recado: cabe em tela baixa
  O.classList.remove("hidden");
  O.classList.toggle("alt", !sem);
  O.textContent = offline ? "JOGAR OFFLINE" : VISITA.visita ? "CONTINUAR SEM CONTA" : "JOGAR SEM CONTA";
  O.parentNode.classList.toggle("sem", sem);
  UI.show("login");`);
rep(`      imported = window.confirm(`, `      // quem jogou sem conta já leu, na tela de entrar, que o progresso vai junto
      imported = VISITA.visita && !d.owner || window.confirm(`);
rep(`    else if (remote) {
      SAVE.backup();`, `    else if (remote) {
      if (VISITA.visita && !d.owner && (d.matches | 0) > 0) setTimeout(() => ONL.toastMenu("Sua conta já tinha progresso, então vale o dela."), 1500);
      SAVE.backup();`);
rep(`    SAVE.d.owner = uid;
    SAVE.link();`, `    SAVE.d.owner = uid;
    VISITA.visita = 0;
    SAVE.link();`);
rep(`  UI.show("title");
  if (!SAVE.d.created) {`, `  UI.show("title");
  VISITA.entra();
  if (!SAVE.d.created) {`);
rep(`PROVADOR.cria(() => UI.show("title")); else`, `PROVADOR.cria(() => { UI.show("title"); VISITA.entra(); }); else`);
rep(`  if (!NET.logged) return acctLoginScreen("");
  acctLoginScreen("Conectando...");
  $("bLogin").classList.add("hidden");`, `  if (!NET.logged) {
    const c = VISITA.sala();
    if (c) return acctLoginScreen("Chamaram você para a sala " + c + ". Entre com o Google e você cai direto nela.");
    return VISITA.visita ? acctHome() : acctLoginScreen("");
  }
  acctLoginScreen("Conectando...");
  $("bLogin").classList.add("hidden");
  $("bOffline").classList.add("hidden");`);
rep(`$("bOffline").onclick = () => {
  SAVE.unlink();`, `$("bEntrar").onclick = () => { try { SFX.swap(); } catch (e) {} VISITA.pede("Com a conta você joga online, entra no ranking e não perde o progresso se trocar de aparelho."); };
$("bOffline").onclick = () => {
  if (!NET.logged) VISITA.visita = 1;
  SAVE.unlink();`);
rep(`  SAVE.save();
  SAVE.unlink();
  NET.logout();`, `  SAVE.save();
  SAVE.unlink();
  VISITA.visita = 0;
  NET.logout();`);
rep(`    login() {
      location.href`, `    login() {
      if (VISITA.preso()) return;
      location.href`);

// a dica de pôr na tela de início cobria o botão de jogar sem conta; dentro de outro aplicativo ela não funciona
rep(`  if (ios && !isStandalone() && seen < 2) {
    setTimeout(() => {
      if (S.mode === "play" || document.getElementById("a2hs")) return;`, `  if (ios && !isStandalone() && seen < 2 && !VISITA.embutido()) {
    setTimeout(function dica() {
      if (S.mode === "play" || document.getElementById("a2hs")) return;
      if (!$("login").classList.contains("hidden")) return void setTimeout(dica, 2500);`);

// ---------- sala
rep(`  function leave() {
    if (st.id) NET.rpc("lobby_leave"`, `  // convite por link: se a sala não existe mais, volta para o menu e diz o motivo
  function joinLink(code) {
    UI.show("lobbyScr");
    lobbyMsg("Entrando na sala " + code + "...");
    return NET.rpc("lobby_join", { p_code: code }).then((r) => { lobbyMsg(""); SFX.swap && SFX.swap(); enter(r); }, (e) => {
      UI.show("title");
      toastMenu(e && e.message === "SALA_NAO_ENCONTRADA" ? "Essa sala já fechou. Peça um link novo para o seu amigo." : err(e));
    });
  }
  function leave() {
    if (st.id) NET.rpc("lobby_leave"`);
rep(`drawSays, lobbyMsg,`, `drawSays, lobbyMsg, joinLink, toastMenu,`);
rep(`$("bOnline").onclick = () => { SFX.swap && SFX.swap(); UI.show`, `$("bOnline").onclick = () => { SFX.swap && SFX.swap(); if (!NET.logged) return VISITA.pede("Para jogar online com os amigos, entre com a sua conta Google."); UI.show`);
rep(`$("lbCopy").onclick = () => {
  const c = $("lbCode").textContent;
  try { navigator.clipboard.writeText(c).then(() => ONL.lobbyMsg("Código " + c + " copiado. Manda pro parceiro!"), () => ONL.lobbyMsg("Código da sala: " + c)); } catch (e) { ONL.lobbyMsg("Código da sala: " + c); }
};`, `$("lbCopy").onclick = () => {
  const c = ONL.st.code;
  if (c) VISITA.copia(VISITA.link(c), () => ONL.lobbyMsg("Link copiado. Quem abrir cai direto nesta sala."), () => ONL.lobbyMsg("Mande este link: " + VISITA.link(c)));
};
$("lbConv").onclick = () => VISITA.convida(ONL.st.code);`);

// ---------- pacotes de Z-Coin: a tela mostra o que o servidor cobra
rep(`  // O preço que vale é o da tabela zc_packs; o daqui é só o que aparece na tela.
`, `  // O preço que vale é o da tabela zc_packs, e a tela mostra ele (puxaPacotes). A lista daqui só aparece se o servidor não responder.
  puxaPacotes() {
    return NET.rpc("zc_packs_list", {}).then((a) => {
      if (!Array.isArray(a) || !a.length || !a.every((p) => p && p.id && p.zcoin > 0 && p.price_cents > 0)) return;
      this.packs = a.map((p) => ({ id: p.id, n: p.name, z: p.zcoin, b: p.bonus | 0, p: "R$ " + (p.price_cents / 100).toFixed(2).replace(".", ",") }));
    }).catch(() => {});
  },
`);
rep(`    return first.then(() => Promise.all([NET.rpc("get_economy", {}), NET.rpc("get_chest_shop", {}).catch(() => null)]))`, `    return first.then(() => Promise.all([NET.rpc("get_economy", {}), NET.rpc("get_chest_shop", {}).catch(() => null), this.puxaPacotes()]))`);
fs.writeFileSync(alvo, s); console.log("ok", V);

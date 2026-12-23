/* Quebrada Z. Todos os direitos reservados.
   Launcher do app de computador. Roda em https://quebradaz.github.io/game/launcher/ dentro do app (desktop/),
   no mesmo endereço do jogo: a conta (localStorage "qz_auth") e o cache do service worker são os mesmos do jogo.

   - Conta: login do Google pelo navegador do computador (o app faz a ida e volta) e a sessão fica salva aqui.
   - Jogo: compara a versão no ar (sw.js) com a guardada no aparelho; se mudou, mostra as novidades da versão
     nova e BAIXA ANTES de deixar jogar (index.html, sons e mídia vão para o cache do jogo).
   - Launcher: o app avisa quando tem versão nova do launcher, baixa e oferece reiniciar.
   - JOGAR abre o jogo numa janela própria; ao fechar o jogo, o launcher volta. */
(() => {
  "use strict";
  const D = window.qzDesktop;
  if (!D || !D.play) { location.replace("../"); return; }

  const SB = "https://wjjuuqvdttjuzsgqueuj.supabase.co", KEY = "sb_publishable_4qQQ9BLb8BsTwPv9kHa1RQ_diKNRwvY", LS = "qz_auth";
  const GAME = new URL("../", location.href).href;
  const $ = (id) => document.getElementById(id);
  const S = { busy: 0, appUpd: null, gameOk: 0 };

  // ---------------------------------------------------------------- escala (referência 1280x720)
  const fit = () => document.documentElement.style.setProperty("--u", Math.min(innerWidth / 1280, innerHeight / 720) + "px");
  addEventListener("resize", fit); fit();

  function toast(t) {
    const e = $("toast"); e.textContent = t; e.style.display = "block";
    clearTimeout(toast.t); toast.t = setTimeout(() => e.style.display = "none", 3500);
  }
  function stat(id, cls, txt) {
    const e = $(id); e.className = cls; e.innerHTML = '<i class="dot"></i>'; e.append(txt);
  }

  // ---------------------------------------------------------------- conta (mesmo formato do NET do jogo)
  let ses = null;
  try { ses = JSON.parse(localStorage.getItem(LS) || "null"); } catch (e) {}
  function store(v) { ses = v; try { v ? localStorage.setItem(LS, JSON.stringify(v)) : localStorage.removeItem(LS); } catch (e) {} }
  function fromHash() {
    const h = location.hash || "";
    if (!h) return;
    const q = new URLSearchParams(h.slice(1));
    if (q.get("access_token")) store({ at: q.get("access_token"), rt: q.get("refresh_token"), exp: Date.now() + (+q.get("expires_in") || 3600) * 1e3 });
    else if (q.get("error")) toast(q.get("error_description") || "Não deu para entrar");
    try { history.replaceState(null, "", location.pathname); } catch (e) {}
  }
  async function fresh() {
    if (!ses) return null;
    if (ses.exp - Date.now() > 6e4) return ses;
    const r = await fetch(SB + "/auth/v1/token?grant_type=refresh_token", { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ refresh_token: ses.rt }) });
    if (r.status === 400 || r.status === 401) { store(null); return null; }
    if (!r.ok) throw new Error("REDE");
    const j = await r.json();
    store({ at: j.access_token, rt: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1e3 });
    return ses;
  }
  function claims(at) {
    try { return JSON.parse(decodeURIComponent(escape(atob(at.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))))); } catch (e) { return {}; }
  }
  async function showAccount() {
    const nm = $("aNm"), sub = $("aSub"), ph = $("aPh");
    $("bLogin").hidden = $("bLogout").hidden = true;
    ph.removeAttribute("src");
    if (!ses) {
      nm.textContent = "VISITANTE"; sub.textContent = "Entre para salvar seu progresso";
      $("bLogin").hidden = false; return;
    }
    const md = claims(ses.at).user_metadata || {};
    nm.textContent = md.full_name || md.name || "CONECTADO"; sub.textContent = "Carregando a conta...";
    $("bLogout").hidden = false;
    try {
      const s = await fresh();
      if (!s) return showAccount();
      const r = await fetch(SB + "/rest/v1/profiles?select=name,show_photo&limit=1", { headers: { apikey: KEY, Authorization: "Bearer " + s.at } });
      const p = r.ok ? (await r.json())[0] : null;
      nm.textContent = (p && p.name) || md.full_name || md.name || "SOBREVIVENTE";
      sub.textContent = p && p.name ? "Conta Google conectada" : "Escolha seu nome dentro do jogo";
      const pic = md.avatar_url || md.picture;
      if (pic && (!p || p.show_photo !== false) && /^https:\/\//.test(pic)) ph.src = pic;
    } catch (e) {
      sub.textContent = "Sem internet: entra com a conta salva";
    }
  }
  $("bLogin").onclick = () => { D.login(); toast("Abrimos o login no seu navegador. Depois volte aqui."); };
  $("bLogout").onclick = () => {
    const at = ses && ses.at; store(null);
    if (at) fetch(SB + "/auth/v1/logout", { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + at } }).catch(() => {});
    showAccount(); checkAdmin();
  };

  // ---------------------------------------------------------------- novidades
  const MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  function card(n, i) {
    const c = document.createElement("article"); c.className = "card" + (i ? "" : " big");
    const im = document.createElement("div"); im.className = "im";
    if (n.imagem) im.style.backgroundImage = 'url("' + new URL(n.imagem, location.href).href.replace(/"/g, "") + '")';
    if (n.tag) { const t = document.createElement("span"); t.className = "tg"; t.textContent = n.tag; im.append(t); }
    const bd = document.createElement("div"); bd.className = "bd";
    const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(n.data || "");
    const dt = document.createElement("div"); dt.className = "dt"; dt.textContent = m ? +m[3] + " " + MES[+m[2] - 1] + " " + m[1] : "";
    const tt = document.createElement("div"); tt.className = "tt"; tt.textContent = n.titulo || "";
    const tx = document.createElement("div"); tx.className = "tx"; tx.textContent = n.texto || "";
    bd.append(dt, tt, tx); c.append(im, bd);
    if (n.link && /^https:\/\//.test(n.link)) { c.dataset.link = n.link; c.onclick = () => window.open(n.link); }
    return c;
  }
  async function news() {
    let j = null;
    try {
      const r = await fetch("news.json", { cache: "no-cache" });
      if (r.ok) { j = await r.json(); localStorage.setItem("qz_launcher_news", JSON.stringify(j)); }
    } catch (e) {}
    if (!j) try { j = JSON.parse(localStorage.getItem("qz_launcher_news") || "null"); } catch (e) {}
    const rail = $("rail"); rail.textContent = "";
    ((j && j.noticias) || []).slice(0, 12).forEach((n, i) => rail.append(card(n, i)));
    if (!rail.children.length) rail.append(card({ titulo: "Sem novidades por enquanto", texto: "Conecte na internet para ver o que mudou na quebrada." }, 1));
  }
  // roda do mouse anda na fileira de novidades
  $("rail").addEventListener("wheel", (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { $("rail").scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });

  // ---------------------------------------------------------------- atualização do jogo (baixa antes de jogar)
  const verOf = (k) => (/^qz-v(.+)$/.exec(k) || [])[1] || null;
  function banner(t, x, btn, fn) {
    $("upd").style.display = t ? "flex" : "none";
    $("uT").textContent = t || ""; $("uX").textContent = x || "";
    $("uB").hidden = !btn; $("uB").textContent = btn || ""; $("uB").onclick = fn || null;
  }
  function playState() {
    const p = $("play"), sub = $("playSub");
    p.disabled = !!S.busy;
    if (S.busy) { sub.textContent = "BAIXANDO ATUALIZAÇÃO " + Math.round(S.pct || 0) + "%"; $("bar").style.display = "block"; $("bar").firstChild.style.width = (S.pct || 0) + "%"; }
    else { sub.textContent = S.gameVer ? "versão " + S.gameVer : ""; $("bar").style.display = "none"; }
  }
  async function getBytes(url, onBytes) {
    const r = await fetch(url, { cache: "reload" });
    if (!r.ok) throw new Error(url + " " + r.status);
    const parts = [], rd = r.body.getReader();
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); onBytes(value.length); }
    return { blob: new Blob(parts, { type: r.headers.get("content-type") || "" }), type: r.headers.get("content-type") || "" };
  }
  async function checkGame() {
    if (S.busy) return;
    let remote, swTxt;
    try {
      swTxt = await (await fetch("../sw.js", { cache: "no-store" })).text();
      remote = (/const CACHE = "qz-v([^"]+)"/.exec(swTxt) || [])[1];
    } catch (e) {}
    const keys = (await caches.keys().catch(() => [])).filter((k) => /^qz-v/.test(k));
    const local = keys.map(verOf).pop() || null;
    if (!remote) {
      S.gameVer = local; playState();
      return stat("sGame", local ? "ok" : "err", local ? "v" + local + " · sem internet, joga a versão salva" : "sem internet (precisa baixar na primeira vez)");
    }
    const done = localStorage.getItem("qz_launcher_ver");
    if (local === remote && done === remote) {
      S.gameVer = remote; playState();
      return stat("sGame", "ok", "v" + remote + " · pronto");
    }
    // versão nova (ou primeira vez): baixa tudo antes de liberar o JOGAR
    S.busy = 1; S.pct = 0; playState();
    stat("sGame", "wait", (local ? "atualizando v" + local + " → v" : "baixando v") + remote);
    banner(local ? "ATUALIZAÇÃO DO JOGO v" + remote : "BAIXANDO O JOGO v" + remote, "Baixando antes de você entrar...");
    try {
      const cache = await caches.open("qz-v" + remote);
      const base = (/const BASE = (\[[^\]]*\])/.exec(swTxt) || [])[1];
      let list = [];
      try { list = JSON.parse(base); } catch (e) {}
      let got = 0, total = 2.2e6; // o index.html tem uns 2 MB; o total certo chega com os tamanhos
      const tick = (n) => { got += n; S.pct = Math.min(99, got / total * 100); playState(); };
      // 1) o jogo
      const idx = await getBytes(GAME, tick);
      const html = await idx.blob.text();
      await cache.put(GAME, new Response(idx.blob, { headers: { "Content-Type": idx.type || "text/html" } }));
      const note = (/QZ_NOTE='([^']*)'/.exec(html) || [])[1];
      if (note) banner(local ? "ATUALIZAÇÃO DO JOGO v" + remote : "BAIXANDO O JOGO v" + remote, note);
      // 2) sons e mídia que o jogo usa
      const media = new Set(list.filter((u) => u !== "./").map((u) => new URL(u, GAME).href));
      html.replace(/["'(](media\/[^"')\s?#*]+\.(?:png|webp|jpg|mp3|ttf|woff2?|mp4|webm))/g, (m, u) => media.add(new URL(u, GAME).href));
      const urls = [...media];
      const sizes = await Promise.all(urls.map((u) => fetch(u, { method: "HEAD" }).then((r) => +r.headers.get("content-length") || 0, () => 0)));
      total = got + sizes.reduce((a, b) => a + b, 0) || got + 1;
      for (let i = 0; i < urls.length; i += 4) {
        await Promise.all(urls.slice(i, i + 4).map(async (u) => {
          // arquivo que falhou (ou nome montado que não existe) não trava: o jogo baixa na hora se precisar
          try {
            const b = await getBytes(u, tick);
            await cache.put(u, new Response(b.blob, { headers: { "Content-Type": b.type } }));
          } catch (e) { S.miss = (S.miss || 0) + 1; }
        }));
      }
      // 3) service worker novo assume (ele apaga os caches de versões velhas)
      try { const reg = await navigator.serviceWorker.register("../sw.js", { scope: "../" }); await reg.update(); } catch (e) {}
      for (const k of keys) if (k !== "qz-v" + remote) await caches.delete(k);
      localStorage.setItem("qz_launcher_ver", remote);
      S.busy = 0; S.gameVer = remote; playState();
      stat("sGame", "ok", "v" + remote + " · pronto");
      banner(local ? "JOGO ATUALIZADO · v" + remote : "JOGO BAIXADO · v" + remote, note || "Tudo pronto. Bora pra quebrada!");
      setTimeout(() => { if (!S.appUpd) banner(); }, 9000);
      if (S.appUpd) appBanner();
    } catch (e) {
      S.busy = 0; S.gameVer = local; playState();
      stat("sGame", "err", "não deu para baixar a v" + remote + (local ? " · joga a v" + local : ""));
      banner("A ATUALIZAÇÃO DO JOGO NÃO BAIXOU", "Confira a internet.", "TENTAR DE NOVO", () => { banner(); checkGame(); });
    }
  }

  // ---------------------------------------------------------------- atualização do launcher (app)
  function appBanner() {
    const u = S.appUpd;
    if (!u || S.busy) return;
    if (u.state === "downloaded") banner("LAUNCHER NOVO · v" + u.version, "Já baixou. Reinicie para usar (ou ele entra sozinho quando você fechar).", "REINICIAR AGORA", () => D.installUpdate());
    else if (u.state === "progress" || u.state === "available") banner("LAUNCHER NOVO · v" + u.version, "Baixando " + Math.round(u.percent || 0) + "%...");
  }
  D.onUpdate((u) => {
    if (!u) return;
    if (u.state === "checking") stat("sApp", "wait", "v" + (S.appVer || "") + " · procurando atualização");
    else if (u.state === "none" || u.state === "dev") stat("sApp", "ok", "v" + (S.appVer || "") + " · atualizado");
    else if (u.state === "error") stat("sApp", "ok", "v" + (S.appVer || "") + " · não deu para procurar atualização");
    else if (u.state === "available" || u.state === "progress") { S.appUpd = u; stat("sApp", "wait", "baixando v" + u.version + " " + Math.round(u.percent || 0) + "%"); appBanner(); }
    else if (u.state === "downloaded") { S.appUpd = u; stat("sApp", "wait", "v" + u.version + " pronta · reinicie"); appBanner(); }
  });

  // ---------------------------------------------------------------- AJUSTES e PAINEL ADMIN (gaveta à direita)
  // Ajustes = o jogador cuida da própria instalação (pastas, atalhos, reparar).
  // Admin = só para contas do crm_admins (ou do map_creators, que vê só o criador de mapas).
  //   O servidor confere tudo de novo: esconder aqui é só para não mostrar botão que não serve.
  async function rpc(fn, args) {
    const s = await fresh();
    if (!s) throw new Error("SEM_LOGIN");
    const r = await fetch(SB + "/rest/v1/rpc/" + fn, { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + s.at, "Content-Type": "application/json" }, body: JSON.stringify(args || {}) });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const t = await r.text();
    return t ? JSON.parse(t) : null;
  }
  const ADM = { admin: false, mapas: false };
  async function checkAdmin() {
    ADM.admin = ADM.mapas = false;
    if (ses) {
      try { ADM.admin = (await rpc("studio_is_admin")) === true; } catch (e) {}
      try { ADM.mapas = ADM.admin || (await rpc("map_can_create")) === true; } catch (e) {}
    }
    $("bAdmin").hidden = !ADM.mapas;
    $("bAdmin").textContent = ADM.admin ? "PAINEL ADMIN" : "CRIADOR DE MAPAS";
    if (DR.tab === "admin" && !ADM.mapas) closeDrawer();
  }

  const DR = { tab: null };
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  function sec(title) { const d = el("div", "sec"); d.append(el("h3", "", title)); $("dBody").append(d); return d; }
  function row(parent, label, small, right) {
    const r = el("div", "row"), l = el("div", "l", label);
    if (small) l.append(el("small", "", small));
    r.append(l); [].concat(right || []).forEach((x) => x && r.append(x)); parent.append(r); return r;
  }
  function btn(txt, fn, cls) { const b = el("button", "btn" + (cls ? " " + cls : ""), txt); b.onclick = fn; return b; }
  function sw(on, fn, dis) {
    const i = el("input", "sw"); i.type = "checkbox"; i.checked = !!on; i.disabled = !!dis;
    i.onchange = async () => { i.disabled = true; try { await fn(i.checked); } finally { i.disabled = !!dis; } };
    return i;
  }
  function tabsFor() {
    const t = [["conta", "CONTA"], ["instalacao", "INSTALAÇÃO"], ["jogo", "JOGO"]];
    if (ADM.mapas) t.push(["admin", ADM.admin ? "ADMIN" : "MAPAS"]);
    return t;
  }
  function openDrawer(tab) {
    DR.tab = tab; $("drawer").classList.add("on"); $("veil").classList.add("on"); $("drawer").setAttribute("aria-hidden", "false");
    render();
  }
  function closeDrawer() { DR.tab = null; $("drawer").classList.remove("on"); $("veil").classList.remove("on"); $("drawer").setAttribute("aria-hidden", "true"); }
  $("bSet").onclick = () => openDrawer("conta");
  $("bAdmin").onclick = () => openDrawer("admin");
  $("dClose").onclick = $("veil").onclick = closeDrawer;
  addEventListener("keydown", (e) => { if (e.key === "Escape" && DR.tab) closeDrawer(); });

  async function render() {
    const tabs = tabsFor(), tb = $("dTabs"); tb.textContent = "";
    if (!tabs.some((t) => t[0] === DR.tab)) DR.tab = "conta";
    tabs.forEach(([k, n]) => { const b = el("button", k === DR.tab ? "on" : "", n); b.onclick = () => { DR.tab = k; render(); }; tb.append(b); });
    $("dTitle").textContent = DR.tab === "admin" ? (ADM.admin ? "PAINEL ADMIN" : "CRIADOR DE MAPAS") : "AJUSTES";
    $("dBody").textContent = "";
    const tab = DR.tab;
    if (tab === "conta") return paneConta();
    if (tab === "instalacao") return paneInstalacao();
    if (tab === "jogo") return paneJogo();
    if (tab === "admin") return paneAdmin();
  }
  const still = (t) => DR.tab === t; // a aba mudou enquanto esperava?

  function paneConta() {
    const s = sec("CONTA GOOGLE");
    if (!ses) {
      row(s, "Você está como visitante", "O progresso fica só neste computador até você entrar.", btn("ENTRAR COM GOOGLE", () => { D.login(); toast("Abrimos o login no seu navegador. Depois volte aqui."); }, "red"));
    } else {
      const md = claims(ses.at), um = md.user_metadata || {};
      row(s, $("aNm").textContent, (um.email || md.email || "conta Google") + (ADM.admin ? " · admin" : ADM.mapas ? " · criador de mapas" : ""), btn("SAIR", () => { $("bLogout").click(); checkAdmin(); render(); }));
      row(s, "Trocar de conta", "Sai desta conta e abre o login do Google de novo.", btn("TROCAR", () => { $("bLogout").click(); D.login(); toast("Abrimos o login no seu navegador."); }));
    }
    const p = sec("PRIVACIDADE");
    row(p, "Termos de uso", "", btn("ABRIR", () => window.open("https://quebradaz.github.io/game/termos.html")));
    row(p, "Privacidade (LGPD)", "", btn("ABRIR", () => window.open("https://quebradaz.github.io/game/privacidade.html")));
  }

  async function paneInstalacao() {
    const st = await D.settings();
    if (!still("instalacao") || !st) return;
    const show = (r) => { if (r && r.error) toast("Não deu: " + r.error); render(); };
    const pa = sec("PASTAS");
    row(pa, "Pasta do jogo", st.installDir, btn("ABRIR", () => D.openDir("install")));
    row(pa, "Pasta dos dados", st.dataDir + " (conta, ajustes e cache)", btn("ABRIR", () => D.openDir("data")));
    row(pa, "Pasta das imagens", st.imagesDir + " (prints e imagens de compartilhar)", [btn("ABRIR", () => D.openDir("images")), btn("MUDAR", async () => show(await D.pickImages()))]);
    pa.append(el("p", "note", st.platform === "win32"
      ? "Para instalar em outra pasta: desinstale e rode o instalador de novo, escolhendo a pasta. A conta e o progresso ficam salvos."
      : "No Linux o jogo é um arquivo .AppImage: a pasta do jogo é onde esse arquivo está. Mova o arquivo para mudar."));
    const at = sec("ATALHOS");
    if (st.shortcuts) {
      row(at, "Atalho na Área de Trabalho", "", sw(st.shortcuts.desktop, async (v) => show(await D.set("desktop", v))));
      row(at, st.platform === "win32" ? "Atalho no Menu Iniciar" : "Atalho no menu de aplicativos", "", sw(st.shortcuts.startMenu, async (v) => show(await D.set("startMenu", v))));
    } else at.append(el("p", "note", "Atalhos não disponíveis neste sistema."));
    if (st.autostart != null) row(at, "Abrir o launcher quando o computador ligar", "", sw(st.autostart, async (v) => show(await D.set("autostart", v))));
    const rp = sec("MANUTENÇÃO");
    row(rp, "Reparar o jogo", "Apaga os arquivos do jogo guardados e baixa tudo de novo. Conta e progresso não são apagados.", btn("REPARAR", repair));
    row(rp, "Desinstalar", st.platform === "win32" ? "Abre Aplicativos instalados do Windows (procure Quebrada Z)." : "Apague o arquivo .AppImage.", btn("DESINSTALAR", () => D.uninstall()));
    rp.append(el("p", "note", "Launcher v" + st.version + (st.packaged ? "" : " (modo de teste)") + (S.gameVer ? " · jogo v" + S.gameVer : "")));
  }
  async function repair() {
    if (S.busy) return toast("Espere terminar o download.");
    for (const k of await caches.keys().catch(() => [])) if (/^qz-v/.test(k)) await caches.delete(k);
    localStorage.removeItem("qz_launcher_ver");
    await D.clearHttpCache();
    closeDrawer(); toast("Baixando o jogo de novo...");
    checkGame();
  }

  function paneJogo() {
    const s = sec("AO JOGAR");
    row(s, "Abrir o jogo em tela cheia", "F11 liga e desliga durante o jogo.", sw($("fs").checked, (v) => { $("fs").checked = v; $("fs").onchange(); }));
    D.settings().then((st) => {
      if (!still("jogo") || !st) return;
      row(s, "Fechar tudo quando sair do jogo", "Desligado: o launcher volta quando você fecha o jogo.", sw(st.closeOnPlay, async (v) => { await D.set("closeOnPlay", v); }));
    });
    const n = sec("NOVIDADES E VERSÕES");
    row(n, "Procurar atualização agora", "Do jogo e do launcher.", btn("PROCURAR", () => { closeDrawer(); D.checkUpdate(); checkGame(); news(); toast("Procurando..."); }));
    row(n, "Ajustes do jogo (som, gráfico, controles)", "Ficam dentro do jogo, em AJUSTES no menu.", btn("JOGAR", () => $("play").click()));
  }

  const BRL = (c) => "R$ " + ((+c || 0) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  async function paneAdmin() {
    if (ADM.admin) {
      const r = sec("AGORA NA QUEBRADA");
      const k = el("div", "kpis"); r.append(k);
      k.append(el("p", "note", "Carregando..."));
      rpc("crm_resumo").then((x) => {
        if (!still("admin")) return;
        k.textContent = "";
        [["jogadores", "jogadores"], ["ativos_hoje", "ativos hoje"], ["novos_7d", "novos em 7 dias"], ["partidas_7d", "partidas em 7 dias"], ["pendentes", "pedidos pendentes"], ["receita_mes", "Z-Coin no mês", BRL]].forEach(([f, t, fmt]) => {
          const d = el("div", "kpi"); d.append(el("b", "", fmt ? fmt(x[f]) : String(x[f] ?? 0)), el("span", "", t)); k.append(d);
        });
      }, () => { if (still("admin")) k.textContent = "Não deu para ler o resumo (sem internet ou sem acesso)."; });
    }
    const t = sec("FERRAMENTAS");
    const g = el("div", "tools"); t.append(g);
    const tool = (n, d, fn, cls) => { const b = btn(n, fn, cls); b.append(el("small", "", d)); g.append(b); };
    tool("CRIADOR DE MAPAS", "abre o jogo direto no criador", () => { closeDrawer(); D.play({ fullscreen: $("fs").checked, open: "mapas" }); }, "red");
    if (ADM.admin) {
      tool("ESTÚDIO", "roupas, acessórios e armas", () => { closeDrawer(); D.play({ fullscreen: $("fs").checked, open: "estudio" }); }, "red");
      tool("CRM DOS JOGADORES", "abre no navegador", () => window.open("https://quebradaz.github.io/game/crm/"));
      tool("PAINEL DE UPDATES", "versões e PRs, no navegador", () => window.open("https://quebradaz.github.io/game/painel/"));
      tool("EDITAR NOVIDADES", "news.json do launcher no GitHub", () => window.open("https://github.com/quebradaz/game/edit/main/launcher/news.json"));
      tool("REGISTRO DE UPDATES", "o que entrou em cada versão", () => window.open("https://github.com/quebradaz/game/blob/main/docs/REGISTRO-DE-UPDATES.md"));
      t.append(el("p", "note", "O CRM pede login de novo no navegador (ele guarda a sessão dele separada). Dar e tirar admin ou criador de mapas continua sendo pelo banco."));
    }
  }

  // ---------------------------------------------------------------- jogar
  $("fs").checked = localStorage.getItem("qz_launcher_fs") !== "0"; // tela cheia no jogo vem ligada
  $("fs").onchange = () => localStorage.setItem("qz_launcher_fs", $("fs").checked ? "1" : "0");
  $("play").onclick = () => { if (!S.busy) D.play({ fullscreen: $("fs").checked }); };
  addEventListener("keydown", (e) => { if (e.key === "Enter" && document.activeElement === document.body) $("play").click(); });

  // o jogo fechou: confere tudo de novo (conta pode ter mudado lá dentro)
  D.onRefresh(() => {
    try { ses = JSON.parse(localStorage.getItem(LS) || "null"); } catch (e) {}
    fromHash(); showAccount().then(checkAdmin); news(); checkGame();
  });

  D.info().then((i) => { S.appVer = i.version; if (!S.appUpd) stat("sApp", "ok", "v" + i.version); D.checkUpdate(); });
  fromHash();
  showAccount().then(checkAdmin);
  news();
  checkGame();
})();

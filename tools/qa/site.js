// Confere a página de apresentação (site/): abertura, bestiário inteiro, trilho, trailer e largura, em 4 telas.
// A página é servida como no ar: site/ na raiz do endereço e o repositório em /game/. Conta e ranking usam um servidor de mentira.
// Uso: node tools/qa/site.js <pasta das fotos> [--so=celular | --so=conta | --so=musica | --so=jogar]
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const RAIZ = path.resolve(__dirname, "../.."), SAIDA = process.argv[2] || "/tmp/site";
fs.mkdirSync(SAIDA, { recursive: true });
const TIPO = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".mp4": "video/mp4", ".m4a": "audio/mp4" };
const TELAS = [["pc", 1440, 810], ["celular", 390, 844, 1], ["celular-deitado", 844, 390, 1], ["ultrawide", 2560, 1080]];
const FALSO = (u) => u.endsWith("get_leaderboard") ? Array.from({ length: 9 }, (_, i) => ({ pos: i + 1, name: i === 4 ? "<b>Nome muito comprido de jogador" : "Jogador " + (i + 1), best_wave: 30 - i * 2, best_kills: 1900 - i * 150, best_seconds: 2400 - i * 71, me: i === 2 }))
  : u.endsWith("/profiles") ? [{ name: "Jogador 3", created_at: "2026-11-20T12:00:00Z", show_photo: true }] : u.endsWith("/player_stats") ? [{ matches: 42, wins: 3, kills: 5120, deaths: 39, bosses: 11, best_wave: 26, shots: 9000, hits: 6100, play_seconds: 40000 }]
  : u.endsWith("/map_stats") ? [{ map_id: "adega", best_wave: 26, best_kills: 1600, matches: 30, wins: 2 }, { map_id: "lapa", best_wave: 9, best_kills: 300, matches: 12, wins: 1 }] : u.endsWith("get_economy") ? { wallet: { chips: 4, zcoin: 150 }, pass: { levels: 40, xp: 900, xp_per: 100 } } : null;
let falhas = 0;
const diz = (ok, t) => { if (!ok) falhas++; console.log((ok ? "ok    " : "FALHA ") + t); };

async function abre(b, [nome, width, height, toque], extra) {
  const c = await b.newContext({ viewport: { width, height }, isMobile: !!toque, hasTouch: !!toque, deviceScaleFactor: 1, ...extra }), erros = [], pedidos = [];
  let bytes = 0;
  await c.route("**/*", (r) => {
    const u = new URL(r.request().url()); let f = path.join(RAIZ, u.pathname.startsWith("/game/") ? "" : "site", decodeURIComponent(u.pathname).replace(/^\/game\//, "/")); if (f.endsWith("/")) f += "index.html";
    if (u.hostname.endsWith("supabase.co")) { pedidos.push(u.pathname + " " + (r.request().postData() || "")); return r.fulfill({ status: 200, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" }, contentType: "application/json", body: JSON.stringify(FALSO(u.pathname)) }); }
    if (u.hostname !== "localhost" || !fs.existsSync(f)) { erros.push("não achou " + u.href); return r.fulfill({ status: 404, body: "" }); }
    const d = fs.readFileSync(f), contentType = TIPO[path.extname(f)] || "application/octet-stream", m = /bytes=(\d+)-(\d*)/.exec(r.request().headers().range || "");
    if (![".mp4", ".m4a"].includes(path.extname(f))) bytes += d.length;
    if (!m) return r.fulfill({ body: d, contentType });
    const a = +m[1], z = m[2] ? +m[2] : d.length - 1;
    r.fulfill({ status: 206, headers: { "content-type": contentType, "accept-ranges": "bytes", "content-range": `bytes ${a}-${z}/${d.length}` }, body: d.subarray(a, z + 1) });
  });
  const p = await c.newPage(); p.setDefaultTimeout(12000); p.on("pageerror", (e) => erros.push(e.message)); p.on("console", (m) => { if (m.type() === "error") erros.push(m.text()); });
  return { c, p, erros, pedidos, foto: (n) => p.screenshot({ path: path.join(SAIDA, `${nome}-${n}.jpg`), type: "jpeg", quality: 82 }), peso: () => bytes / 1e6 };
}
const ate = (p, s) => p.evaluate((q) => document.querySelector(q).scrollIntoView({ behavior: "instant" }), s);

async function tela(b, T) {
  const n = T[0], { c, p, erros, foto, peso } = await abre(b, T);
  await p.goto("http://localhost/"); await p.waitForTimeout(2200);
  diz(await p.evaluate(() => document.documentElement.classList.contains("abrindo") && document.querySelector("#abre-video").currentTime > 0.3), n + ": a abertura toca sozinha"); await foto("1-abertura");
  await p.click("#abre-som"); diz(!(await p.evaluate(() => document.querySelector("#abre-video").muted)), n + ": o botão liga o som");
  await p.click("#abre-pula"); await p.waitForTimeout(1300); diz(await p.evaluate(() => getComputedStyle(document.querySelector("#abertura")).display === "none"), n + ": dá para pular"); await foto("2-topo");
  diz(peso() < 3, `${n}: abre leve (${peso().toFixed(1)} MB fora os vídeos)`);
  for (const [k, i] of [["a", 1], ["b", 3], ["c", 4]]) { await p.evaluate((i) => document.querySelectorAll(".passos article")[i].scrollIntoView({ behavior: "instant" }), i); await p.waitForTimeout(700); await foto("3-historia-" + k); }
  diz(await p.evaluate(() => document.querySelector("#cena").classList.contains("on")), n + ": a história usa a cena com volume");
  await ate(p, ".conta"); await p.waitForTimeout(3600); await foto("4-contar");
  await ate(p, "#trailer"); await p.waitForTimeout(300); await foto("5-trailer"); await p.click("#trailer-toca"); await p.waitForTimeout(1500);
  diz(await p.evaluate(() => { const v = document.querySelector("#trailer-video"); const ok = v.currentTime > 0.2 && !v.muted; v.pause(); return ok; }), n + ": o trailer toca com som");
  await ate(p, "#gente"); await p.waitForTimeout(500); await foto("6-gente");
  await ate(p, "#bestiario"); await p.waitForTimeout(700);
  for (const aba of ["z", "c"]) {
    await p.click(`[data-aba=${aba}]`);
    const r = await p.evaluate(async () => { const L = [...document.querySelectorAll("#fila button")], ruim = []; for (const x of L) { x.click(); const f = document.querySelector(".palco .foto"), u = f.hidden ? getComputedStyle(document.querySelector(".bicho .corpo")).backgroundImage.slice(5, -2) : f.querySelector("img").src; const i = new Image(); i.src = u; try { await i.decode(); } catch (e) { ruim.push(u); } if (!document.querySelector("#ficha .dica").textContent) ruim.push("sem dica"); } return [L.length, ruim]; });
    diz(r[1].length === 0, `${n}: ${r[0]} fichas de ${aba === "z" ? "infectados" : "chefes"} ${r[1].join(" ")}`);
    if (aba === "z") { await p.evaluate(() => document.querySelectorAll("#fila button")[4].click()); await p.waitForTimeout(700); await foto("7-bestiario"); }
  }
  await p.waitForTimeout(600); await foto("7-dono");
  await ate(p, "#rio"); await p.waitForTimeout(600); await p.focus("#trilho"); for (let i = 0; i < 3; i++) { await p.keyboard.press("ArrowRight"); await p.waitForTimeout(650); }
  const acesas = await p.evaluate(() => document.querySelectorAll("#fio button.on").length); diz(acesas === 4, `${n}: o fio acende conforme anda (${acesas} de 4)`); await foto("8-rio");
  await ate(p, "#modos"); await p.waitForTimeout(500); await foto("9-modos");
  await ate(p, "#pc"); await p.waitForTimeout(500); await foto("15-pc"); await p.click("#pc summary"); await p.waitForTimeout(200);
  diz(await p.evaluate(() => { const a = document.querySelector("#pc .baixar"), r = a.getBoundingClientRect(), i = document.querySelector("#pc img"); return a.href === "https://github.com/quebradaz/game/releases/latest/download/Quebrada-Z-Setup.exe" && r.height >= 44 && r.right <= innerWidth && i.naturalWidth > 0; }), n + ": a área do PC baixa o launcher");
  diz(await p.evaluate(() => { const L = [...document.querySelectorAll("#barra nav a,#barra>button,#barra>a.botao")].map((e) => e.getBoundingClientRect()).filter((r) => r.width); return L.every((r, i) => r.right <= innerWidth && r.height < 60 && (!i || r.left >= L[i - 1].right - 1)); }), n + ": a barra cabe sem encavalar");
  diz(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), n + ": nada passa da largura");
  await p.evaluate(() => { const x = document.querySelectorAll('a.botao:not(.baixar)'); if ([...x].some((a) => new URL(a.href).pathname !== "/jogar.html")) throw new Error("botão JOGAR não leva ao menu"); });
  await p.reload(); await p.waitForTimeout(300); diz(!(await p.evaluate(() => document.documentElement.classList.contains("abrindo"))), n + ": a abertura não repete na mesma visita");
  diz(erros.length === 0, n + ": sem erro de página " + erros.join(" | ")); await c.close();
}
async function conta(b, T) {
  const n = T[0], { c, p, erros, pedidos, foto } = await abre(b, T), onde = () => p.evaluate(() => location.pathname + location.hash);
  await p.goto("http://localhost/game/site/#bestiario"); await p.waitForTimeout(500); diz(await onde() === "/#bestiario", n + ": /game/site/ leva para o endereço principal");
  await p.goto("about:blank"); await p.goto("http://localhost/#conta"); await p.waitForTimeout(600); diz(await onde() === "/conta.html#conta", n + ": o endereço antigo da conta (#conta) continua valendo");
  let ida = ""; await p.route("**/auth/v1/authorize**", (r) => { ida = r.request().url(); r.fulfill({ status: 204 }); }); await foto("10-entrar"); await p.click("#entra"); await p.waitForTimeout(300);
  diz(new URL(ida || "http://x").searchParams.get("redirect_to") === "http://localhost/", n + ": o login do Google volta para a raiz");
  await p.goto("about:blank"); await p.goto("http://localhost/#access_token=abc&refresh_token=def&expires_in=3600"); await p.waitForSelector("#apaga", { timeout: 5000 });
  diz(await onde() === "/conta.html#conta" && await p.evaluate(() => JSON.parse(localStorage.qz_auth).at === "abc"), n + ": a volta do login cai na conta, sem a chave no endereço"); await p.waitForTimeout(300); await foto("11-conta");
  let perguntas = 0;
  const apagou = () => pedidos.some((x) => x.includes("delete-account"));
  p.once("dialog", (d) => d.dismiss()); await p.click("#apaga"); await p.waitForTimeout(150); diz(!apagou(), n + ": dizer não mantém a conta");
  p.on("dialog", (d) => { perguntas++; d.accept(); }); await p.click("#apaga"); await p.waitForTimeout(300); diz(apagou() && perguntas === 2 && !(await p.evaluate(() => localStorage.qz_auth)), n + ": excluir a conta pergunta duas vezes e funciona");
  await ate(p, "#ranking"); await p.click("#mapas button:nth-child(4)"); await p.waitForTimeout(700); diz(await p.evaluate(() => document.querySelectorAll("#placar li").length === 9 && !document.querySelector("#placar .nome b")), n + ": o ranking troca de mapa e não aceita código no nome"); await foto("12-ranking");
  diz(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), n + ": conta e ranking cabem na largura"); diz(!erros.length, n + ": conta sem erro de página " + erros.join(" | ")); await c.close();
}
// a música: só depois de um toque, cede para a abertura e o trailer, e lembra a escolha de quem desligou
async function musica(b, T) {
  const n = T[0], { c, p, erros, foto } = await abre(b, T), toca = () => p.evaluate(() => { const m = document.querySelector("#musica"); return !m.paused && m.currentTime > 0; });
  const passou = async (quer) => { for (let i = 0; i < 25; i++) { if (await toca() === quer) return true; await p.waitForTimeout(120); } return false; };
  await p.goto("http://localhost/"); await p.waitForTimeout(1200); diz(!(await toca()), n + ": a música não toca antes de um toque");
  await p.click("#abre-som"); await p.waitForTimeout(500); diz(!(await toca()), n + ": não toca por cima da abertura");
  await p.click("#abre-pula"); diz(await passou(true), n + ": toca quando a abertura sai"); await p.waitForTimeout(1200); await foto("13-musica");
  diz(await p.evaluate(() => { const r = document.querySelector("#musica-botao").getBoundingClientRect(); return r.height >= 44 && r.width >= 44 && r.right <= innerWidth; }), n + ": o botão cabe e tem tamanho de dedo");
  await ate(p, "#trailer"); await p.click("#trailer-toca"); diz(await passou(false), n + ": para enquanto o trailer toca");
  await p.evaluate(() => document.querySelector("#trailer-video").pause()); diz(await passou(true), n + ": volta depois do trailer");
  await ate(p, "footer"); await p.waitForTimeout(300); await foto("14-credito"); diz(/Beip, Claudinho Brasil e Triz/.test(await p.textContent("footer")), n + ": o crédito aparece no rodapé");
  await p.click("#rever"); diz(await passou(false), n + ": para ao rever a abertura"); await p.click("#abre-pula"); diz(await passou(true), n + ": e volta depois dela"); await p.waitForTimeout(1000);
  await p.click("#musica-botao"); diz(await passou(false), n + ": o botão desliga");
  await p.reload(); await p.waitForTimeout(400); await p.click(".chamada"); await p.waitForTimeout(500); diz(!(await toca()), n + ": quem desligou não ouve na volta");
  await p.click("#musica-botao"); diz(await passou(true), n + ": o botão liga de novo");
  await p.evaluate(() => { document.querySelector("#musica").currentTime = 175.5; }); await p.waitForTimeout(2500); diz(await p.evaluate(() => document.querySelector("#musica").currentTime < 60) && await toca(), n + ": a música recomeça no fim");
  diz(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), n + ": nada passa da largura com o botão"); diz(!erros.length, n + ": música sem erro de página " + erros.join(" | ")); await c.close();
}
// o menu de jogar: chega pelo botão, tem a web e os três aparelhos, e o de quem abriu vem marcado (em tela estreita, em primeiro)
const UA = { windows: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/143 Safari/537.36", ios: "Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 Version/26.1 Mobile/15E148 Safari/604.1", android: "Mozilla/5.0 (Linux; Android 16; SM-A546E) AppleWebKit/537.36 Chrome/143 Mobile Safari/537.36" };
async function jogar(b, T) {
  for (const ap of T[3] ? ["ios", "android"] : ["windows"]) {
    const n = T[0] + " " + ap, { c, p, erros, foto } = await abre(b, T, { userAgent: UA[ap] });
    await p.goto("http://localhost/conta.html"); await p.click("#barra a.botao"); await p.waitForURL("**/jogar.html"); await p.waitForTimeout(400); await foto("16-jogar-" + ap);
    const r = await p.evaluate((ap) => { const y = (s) => document.querySelector(s).getBoundingClientRect(), w = document.querySelector("#web a.botao"), L = ["windows", "ios", "android"].map((x) => [x, y("#" + x).top]).sort((a, z) => a[1] - z[1]);
      return { web: new URL(w.href).pathname === "/game/" && y("#web a.botao").bottom <= innerHeight, primeiro: innerWidth > 980 ? y("#windows").top === y("#android").top : L[0][0] === ap, marca: [...document.querySelectorAll(".seu")].filter((e) => e.offsetWidth).map((e) => e.parentNode.id).join() === ap, baixa: document.querySelector("#windows .baixar").href.endsWith("/latest/download/Quebrada-Z-Setup.exe"), logos: [...document.querySelectorAll(".logo")].every((e) => e.getBBox().width > 15), passos: document.querySelectorAll("#ios li").length === 4 && document.querySelectorAll("#android li").length === 4, largura: document.documentElement.scrollWidth <= innerWidth }; }, ap);
    for (const k in r) diz(r[k], `${n}: menu de jogar, ${k}`);
    await p.evaluate((s) => window.scrollTo({ top: document.querySelector(s).getBoundingClientRect().top + scrollY - 76, behavior: "instant" }), "#" + ap); await p.waitForTimeout(200); await foto("17-passos-" + ap);
    diz(!erros.length, n + ": menu sem erro de página " + erros.join(" | ")); await c.close();
  }
}
(async () => {
  const b = await chromium.launch();
  const so = (process.argv.find((a) => a.startsWith("--so=")) || "").slice(5);
  if (so === "conta" || so === "musica" || so === "jogar") { for (const T of so === "conta" ? TELAS.slice(0, 3) : TELAS) await ({ conta, musica, jogar })[so](b, T).catch((e) => diz(false, T[0] + ": " + e.message.slice(0, 200))); await b.close(); console.log(falhas ? falhas + " falhas" : "tudo certo"); process.exit(falhas ? 1 : 0); }
  await Promise.all(TELAS.filter((T) => !so || T[0] === so).map((T) => tela(b, T).then(() => conta(b, T)).then(() => musica(b, T)).then(() => jogar(b, T)).catch((e) => diz(false, T[0] + ": " + e.message.slice(0, 200)))));
  const { c, p } = await abre(b, TELAS[0], { reducedMotion: "reduce" }); await p.goto("http://localhost/"); await p.waitForTimeout(500);
  diz(await p.evaluate(() => !document.documentElement.classList.contains("abrindo") && !document.querySelector("#topo-video").src), "menos movimento: sem abertura e sem vídeo de fundo"); await c.close();
  await b.close(); console.log(falhas ? falhas + " falhas" : "tudo certo"); process.exit(falhas ? 1 : 0);
})();

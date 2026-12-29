/* Quebrada Z. Todos os direitos reservados.
   Guarda o jogo no aparelho e joga sem internet. A lista (self.QZ_OFF, em offline-lista.js) diz o resumo de cada arquivo:
   arquivo guardado com o mesmo resumo sai do aparelho na hora, sem perguntar à rede; mudou o resumo, baixa de novo.
   A página do jogo tenta a rede primeiro (para pegar versão nova) e, sem internet ou com ela lenta demais, abre a guardada.
   Cada página recebe os arquivos da versão DELA: a página nova que abre com o service worker de antes (é o que acontece ao atualizar) pega a lista nova
   na hora, e a guardada abre com a lista guardada junto. Arquivo que vem com o conteúdo de outra versão não é entregue nem guardado.
   O resto do site (launcher, CRM, painel) vai sempre na rede e só usa o guardado em CACHE quando não há internet.
   O sw.js da raiz é este arquivo com CACHE, BASE e a lista na frente: não editar o sw.js, rodar node tools/noir/monta.js. */
const ARQ = "qz-noir-arq", PAC = "qz-noir", L = self.QZ_OFF, RAIZ = new URL(L.raiz, self.location).href, LISTAS = new Map(), DE = new Map(); let ULTIMA = null;
const abre = (l) => { const m = new Map(); for (const g of ["base", "historia"]) for (const [p, h] of l[g]) m.set(p, h); const o = { l, m, pac: l.pac || { a: {}, p: [] } }; LISTAS.set(l.v, Promise.resolve(o)); return o; }, MINHA = abre(L);
const chave = (p, h) => RAIZ + p + (p.includes("?") ? "&" : "?") + "h=" + h, chLista = (v) => RAIZ + "noir/lista-guardada?v=" + v, espera = (ms) => new Promise((f) => setTimeout(f, ms));
const resumo = async (b) => [...new Uint8Array(await crypto.subtle.digest("SHA-1", b))].map((x) => x.toString(16).padStart(2, "0")).join("").slice(0, 7);
const versao = (t) => (/noir\/offline-lista\.js\?v=([0-9a-f]+)"/.exec(t) || [])[1];
/** a lista de arquivos de uma versão: a deste service worker, a guardada no aparelho ou (rede) a que está no ar. null = não dá para saber */
function lista(v, rede) {
  if (!v) return Promise.resolve(null); if (LISTAS.has(v)) return LISTAS.get(v);
  const p = (async () => {
    const c = await caches.open(ARQ), m = await c.match(chLista(v)); if (m) return abre(await m.json()); if (!rede) return null;
    const q = await fetch(RAIZ + "noir/offline-lista.js?v=" + v, { cache: "no-cache" }), t = q.ok ? await q.text() : "", l = JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1)); return l.v === v ? abre(l) : null;
  })().catch(() => null).then((o) => { if (!o) LISTAS.delete(v); return o; }); LISTAS.set(v, p); return p;
}
/** a versão de cada página aberta fica também no aparelho: o navegador desliga e troca o service worker com a página aberta, e o que está na memória some */
const PAG = "qz-paginas", chPag = (id) => RAIZ + "noir/pagina-aberta?id=" + id;
async function anota(id, o) { if (!o) return; const c = await caches.open(PAG); await c.put(chPag(id), new Response(o.l.v)); const k = await c.keys(); for (const q of k.slice(0, Math.max(0, k.length - 20))) await c.delete(q); }
function dona(id) {
  if (!id) return ULTIMA; if (DE.has(id)) return DE.get(id);
  const p = caches.open(PAG).then((c) => c.match(chPag(id))).then(async (m) => m ? lista(await m.text(), 1) : null).catch(() => null); DE.set(id, p); return p;
}
self.addEventListener("install", (e) => e.waitUntil(Promise.all([caches.open(CACHE).then((c) => c.addAll(BASE.map((u) => new Request(u, { cache: "no-cache" })))), caches.open(ARQ).then((c) => c.put(chLista(L.v), new Response(JSON.stringify(L), { headers: { "Content-Type": "application/json" } })))]).catch(() => {}).then(troca)));
/** o service worker de antes da v30.26 não sabe entregar cada versão inteira: este toma o lugar na hora. Daí em diante o novo espera o jogo fechar,
    porque o de agora já entrega a versão nova, e trocar com o jogo aberto deixava a página parada quando ela abria no mesmo instante da troca */
async function troca() { if (!self.registration.active || !await caches.has(PAG)) await self.skipWaiting(); }
// só apaga o guardado das versões de antes (qz-v...); a arte do jogo (qz-noir...) continua
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((L) => Promise.all(L.filter((k) => /^qz-v/.test(k) && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
/** áudio e vídeo pedem pedaços (Range); o Safari só toca se receber 206 */
async function pedaco(r, res) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(r.headers.get("range") || ""); if (!m) return res;
  const b = await res.blob(), n = b.size, a = m[1] ? +m[1] : Math.max(0, n - +m[2]), z = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1; if (a > z) return new Response("", { status: 416, headers: { "Content-Range": "bytes */" + n } });
  return new Response(b.slice(a, z + 1), { status: 206, headers: { "Content-Type": res.headers.get("Content-Type") || "", "Content-Range": `bytes ${a}-${z}/${n}`, "Content-Length": String(z - a + 1), "Accept-Ranges": "bytes" } });
}
/** a página guardada, com a lista dela. Sem a lista não serve: abriria misturada com os arquivos de agora */
async function guardada() {
  for (const m of [await (await caches.open(ARQ)).match(RAIZ + L.pagina), await (await caches.open(CACHE)).match(RAIZ)]) { if (!m) continue; const t = await m.text(), o = await lista(versao(t)); if (o) return { o, r: () => new Response(t, { headers: { "Content-Type": "text/html; charset=utf-8" } }) }; }
  return null;
}
/** a versão está escrita na página: lê até achar e segue lendo até o fim, para guardar */
function daRede(q, diz) {
  (async () => { const l = q.body.getReader(), d = new TextDecoder(); let t = "", v = ""; for (;;) { const { done, value } = await l.read(), de = Math.max(0, t.length - 80); t += value ? d.decode(value, { stream: true }) : ""; if (!v && (v = versao(t.slice(de)) || "")) diz(lista(v, 1)); if (done) break; } if (!v) diz(null);
    // primeira vez, ou a mesma versão: guarda. Versão nova só toma o lugar da guardada quando todos os arquivos dela chegaram (noir/offline.js)
    const c = await caches.open(ARQ), k = RAIZ + L.pagina, m = await c.match(k); if (!m || versao(await m.text()) === v) await c.put(k, new Response(t, { headers: { "Content-Type": "text/html; charset=utf-8" } })); })().catch(() => diz(null));
}
async function pagina(r, id) {
  let diz; const qual = new Promise((f) => diz = f); if (id) { DE.set(id, qual); if (DE.size > 40) DE.delete(DE.keys().next().value); qual.then((o) => anota(id, o)).catch(() => {}); } else ULTIMA = qual;
  // quem mandou atualizar (endereço com t=) espera mais pela rede: devolver a versão velha aqui era atualizar e não mudar nada
  const rede = fetch(r.url, { cache: "no-cache", credentials: "same-origin" }), g = await guardada(), velha = () => { diz(g.o); return g.r(); }, nova = (q) => { if (q.ok && q.body) daRede(q.clone(), diz); else diz(null); return q; }, prazo = /[?&]t=\d/.test(r.url) ? 30000 : 6000;
  if (!g) return rede.then(nova, () => { diz(null); return caches.match(RAIZ).then((m) => m || Response.error()); }); let t;
  try { const q = await Promise.race([rede, new Promise((f) => t = setTimeout(f, prazo))]); return q && (q.ok || q.status === 404) ? nova(q) : velha(); } catch (e) { return velha(); } finally { clearTimeout(t); rede.catch(() => {}); }
}
async function arquivo(r, p, h) {
  const c = await caches.open(ARQ), k = chave(p, h), m = await c.match(k); if (m) return pedaco(r, m); const cod = /\.(js|css)(\?|$)/.test(p);
  const guarda = async (q) => { const b = await q.arrayBuffer(); if (await resumo(b) === h) await c.put(k, new Response(b, { headers: { "Content-Type": q.headers.get("Content-Type") || "application/octet-stream" } })); };
  if (r.headers.has("range")) { fetch(RAIZ + p).then((q) => q.status === 200 && guarda(q)).catch(() => {}); return fetch(r); }
  // desenho: se o navegador ainda tem o anterior guardado por conta dele, pede de novo; som e vídeo passam direto, para tocar enquanto baixam
  if (!cod) { let q = await fetch(r); if (q.status !== 200) return q; if (/\.(png|webp|jpg|gif|json)(\?|$)/.test(p) && await resumo(await q.clone().arrayBuffer()) !== h) { const n = await fetch(RAIZ + p, { cache: "reload" }).catch(() => null); if (n && n.status === 200) q = n; } guarda(q.clone()).catch(() => {}); return q; }
  // script e estilo: só entrega se for exatamente o desta versão. Logo depois de publicar, a rede ainda pode devolver o anterior
  for (let i = 0; ; i++) { const q = await fetch(RAIZ + p, { cache: i ? "reload" : "default" }); if (q.status !== 200) return q; const b = await q.arrayBuffer(); if (await resumo(b) === h) { const o = { headers: { "Content-Type": q.headers.get("Content-Type") || "" } }; c.put(k, new Response(b.slice(0), o)).catch(() => {}); return new Response(b, o); } if (i > 2) return Response.error(); await espera(500 << i); }
}
/** rede primeiro, guardando o que o launcher e as páginas do site precisam para abrir sem internet */
async function resto(r, p) {
  try { const q = await fetch(r); if (q.status === 200 && (r.mode === "navigate" || /^launcher\/|\.(png|webp|jpg|gif|mp3|ttf|woff2?|webmanifest)$/.test(p))) { const k = q.clone(); caches.open(CACHE).then((c) => c.put(r, k)).catch(() => {}); } return q; }
  catch (e) { return await (await caches.open(CACHE)).match(r, { ignoreSearch: true }) || Response.error(); }
}
self.addEventListener("fetch", (e) => {
  const r = e.request, u = r.url; if (r.method !== "GET" || !u.startsWith(RAIZ)) return;
  const p = decodeURIComponent(u.slice(RAIZ.length).split("#")[0]), limpo = p.split("?")[0];
  if (r.mode === "navigate") return e.respondWith(limpo === "" || limpo === L.pagina ? pagina(r, e.resultingClientId) : /^noir\/cine\//.test(limpo) ? serve(r, p, limpo, MINHA) : resto(r, limpo));
  const d = dona(e.clientId); e.respondWith(d ? Promise.resolve(d).then((o) => serve(r, p, limpo, o || MINHA)) : serve(r, p, limpo, MINHA));
});
/** um arquivo do jogo, pela lista da versão da página que pediu */
async function serve(r, p, limpo, { l, m, pac }) {
  if (p === "noir/offline-lista.js?v=" + l.v) return new Response("self.QZ_OFF=" + JSON.stringify({ ...l, pac: undefined }) + ";", { headers: { "Content-Type": "text/javascript" } });
  const h = m.get(p) || m.get(limpo); if (h && !/\.bin$/.test(p)) return arquivo(r, m.has(p) ? p : limpo, h);
  if (/^noir\/pacote\/.+\.bin$/.test(p)) return await (await caches.open(PAC)).match(RAIZ + p) || fetch(r);
  // imagem do pacote pedida pelo CSS ou por um <img> comum
  const q = pac.a[p], b = q && await (await caches.open(PAC)).match(RAIZ + "noir/pacote/" + pac.p[q[0]].n); if (!q) return resto(r, p); if (!b) return fetch(r);
  return new Response((await b.blob()).slice(q[1], q[1] + q[2]), { headers: { "Content-Type": /webp$/.test(p) ? "image/webp" : /json$/.test(p) ? "application/json" : "image/png" } });
}

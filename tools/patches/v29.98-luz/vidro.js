/* v29.98 VIDRO: máscara de vidro, espelho e lataria para o reflexo da luz nova (LUZ3), do protótipo do Diego (PR #121).
   Quem desenha vidro avisa aqui; a marca acompanha a figura quando ela é copiada para outro canvas e some onde algo opaco
   é pintado por cima. Vermelho = força do reflexo; verde = pintura de carro. Com a luz nova desligada não faz nada e não custa nada.
   Peça nova de vidro: VIDRO.ret(c, x, y, w, h, força) logo depois de pintar. */
window.VIDRO = (() => {
  const pr = CanvasRenderingContext2D.prototype, fr = pr.fillRect, di = pr.drawImage, nada = () => {};
  const folha = (cv) => { const c = document.createElement("canvas"); c.width = cv.width; c.height = cv.height; const k = c.getContext("2d"); k.imageSmoothingEnabled = false; return cv.__vid = k; };
  const abre = (c) => { const k = c.canvas.__vid || folha(c.canvas); k.setTransform(c.getTransform()); k.globalCompositeOperation = "source-over"; k.fillStyle = "#000"; return k; };
  const tinta = (f) => `rgb(${Math.round(f * 255)},0,0)`;
  const V = { on: 0, di, ret: nada, poli: nada, lata: nada, pinta: nada };
  V.liga = () => {
    if (V.on) return; V.on = 1; document.getElementById("game").__semvid = 1; // a tela do jogo não guarda marca
    pr.fillRect = function (x, y, w, h) {
      fr.call(this, x, y, w, h);
      const k = this.canvas.__vid; if (!k || k.vivo || this.globalAlpha < 1 || this.globalCompositeOperation !== "source-over") return;
      const f = this.fillStyle; if (typeof f === "string" && f[0] === "#") { k.setTransform(this.getTransform()); k.clearRect(x, y, w, h); }
    };
    pr.drawImage = function (s, ...a) {
      di.call(this, s, ...a); if (!s) return;
      LUZ3.olhaFigura(this, s, a);
      const sv = s.__vid; let k = this.canvas.__vid; if ((!sv && !k) || (k && k.vivo && !sv)) return;
      if (this.canvas.__semvid || this.globalCompositeOperation !== "source-over") return;
      k = k || folha(this.canvas); k.setTransform(this.getTransform());
      if (!k.vivo) { k.globalCompositeOperation = "destination-out"; di.call(k, s, ...a); }
      k.globalCompositeOperation = "source-over"; if (sv) di.call(k, sv.canvas, ...a);
    };
    V.ret = (c, x, y, w, h, f) => { if (w <= 0 || h <= 0) return; const k = abre(c); k.clearRect(x, y, w, h); k.fillStyle = tinta(f); fr.call(k, x, y, w, h); };
    V.poli = (c, pts, f) => { const k = abre(c); k.fillStyle = tinta(f); k.beginPath(); pts.forEach(([x, y], i) => i ? k.lineTo(x, y) : k.moveTo(x, y)); k.fill(); };
    /** pintura do carro: reflexo largo e torto. Pneu, roda, para-choque, maçaneta e borracha são foscos: ficam sem marca. */
    V.lata = (c, pts, rodas, raio, yRoda, yBarra) => {
      const k = abre(c); k.fillStyle = "rgb(82,255,0)"; k.beginPath(); pts.forEach(([x, y], i) => i ? k.lineTo(x, y) : k.moveTo(x, y)); k.fill();
      k.globalCompositeOperation = "destination-out"; fr.call(k, 0, yBarra, c.canvas.width, 40); for (const x of rodas) { k.beginPath(); k.arc(x, yRoda, raio + 3, 0, 7); k.fill(); } k.globalCompositeOperation = "source-over";
    };
    V.pinta = (c, x, y, w, h) => { const k = abre(c); k.fillStyle = "rgb(82,255,0)"; k.clearRect(x, y, w, h); fr.call(k, x, y, w, h); };
  };
  return V;
})();

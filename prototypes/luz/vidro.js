/* Máscara de vidro (protótipo). O jogo avisa quando desenha vidro, espelho ou lataria; a marca acompanha a figura
   quando ela é copiada para outro canvas e some onde algo opaco é pintado por cima. Vermelho = força do reflexo; verde = pintura. */
window.VIDRO = (() => {
  const pr = CanvasRenderingContext2D.prototype, fr = pr.fillRect, di = pr.drawImage;
  const folha = (cv) => { const c = document.createElement("canvas"); c.width = cv.width; c.height = cv.height; const k = c.getContext("2d"); k.imageSmoothingEnabled = false; return cv.__vid = k; };
  const abre = (c) => { const k = c.canvas.__vid || folha(c.canvas); k.setTransform(c.getTransform()); k.globalCompositeOperation = "source-over"; k.fillStyle = "#000"; return k; };
  const tinta = (f) => `rgb(${Math.round(f * 255)},0,0)`;
  pr.fillRect = function (x, y, w, h) {
    fr.call(this, x, y, w, h);
    const k = this.canvas.__vid; if (!k || k.vivo || this.globalAlpha < 1 || this.globalCompositeOperation !== "source-over") return;
    const f = this.fillStyle; if (typeof f === "string" && f[0] === "#") { k.setTransform(this.getTransform()); k.clearRect(x, y, w, h); }
  };
  pr.drawImage = function (s, ...a) {
    di.call(this, s, ...a);
    const sv = s && s.__vid; let k = this.canvas.__vid; if ((!sv && !k) || (k && k.vivo && !sv)) return;
    if (this.canvas.__semvid || this.globalCompositeOperation !== "source-over") return;
    k = k || folha(this.canvas); k.setTransform(this.getTransform());
    if (!k.vivo) { k.globalCompositeOperation = "destination-out"; di.call(k, s, ...a); }
    k.globalCompositeOperation = "source-over"; if (sv) di.call(k, sv.canvas, ...a);
  };
  return {
    ret(c, x, y, w, h, f) { if (w <= 0 || h <= 0) return; const k = abre(c); k.clearRect(x, y, w, h); k.fillStyle = tinta(f); fr.call(k, x, y, w, h); },
    poli(c, pts, f) { const k = abre(c); k.fillStyle = tinta(f); k.beginPath(); pts.forEach(([x, y], i) => i ? k.lineTo(x, y) : k.moveTo(x, y)); k.fill(); },
    /** pintura do carro: reflexo largo e torto (verde marca pintura). Pneu, roda, para-choque, maçaneta e borracha são foscos: ficam sem marca. */
    lata(c, pts, rodas, raio, yRoda, yBarra) {
      const k = abre(c); k.fillStyle = "rgb(82,255,0)"; k.beginPath(); pts.forEach(([x, y], i) => i ? k.lineTo(x, y) : k.moveTo(x, y)); k.fill();
      k.globalCompositeOperation = "destination-out"; fr.call(k, 0, yBarra, c.canvas.width, 40); for (const x of rodas) { k.beginPath(); k.arc(x, yRoda, raio + 3, 0, 7); k.fill(); } k.globalCompositeOperation = "source-over";
    },
    pinta(c, x, y, w, h) { const k = abre(c); k.fillStyle = "rgb(82,255,0)"; k.clearRect(x, y, w, h); fr.call(k, x, y, w, h); }
  };
})();

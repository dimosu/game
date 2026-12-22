  // ---------- sprite (v29.69) ----------
  // Mesmo traço da folha de armas do dono: tons de aço arroxeado, sem contorno preto, 2 cores de detalhe e o
  // comprimento das outras pesadas (M249 68 px, M60 66 px). O feixe de canos (x BX0..BX1) é repintado com o giro e o calor.
  const W = 66, H = 20, BX0 = 31, BX1 = 61, BY0 = 5, BY1 = 12;
  const cv = document.createElement("canvas"), cv2 = document.createElement("canvas");
  cv.width = W; cv.height = H; cv2.width = W * 2; cv2.height = H * 2;
  const g1 = cv.getContext("2d"), g2 = cv2.getContext("2d");
  g2.imageSmoothingEnabled = false;
  const set = new Set();
  function px(x, y, w, h, col) { g1.fillStyle = col; g1.fillRect(x, y, w, h); }
  // cores da folha: preto, escuro, médio, claro; tijolo, mata e latão
  const K = "#1e1823", D = "#2e2634", M = "#47404d", L = "#5f5765";
  const RD = "#9e4539", RL = "#c45f51", GD = "#676633", GL = "#7e7d42", YL = "#ffa631", YD = "#f79617";
  // cano quente, do vermelho que começa até a ponta
  const HOT = [["#4b1f24", "#813126"], ["#813126", "#9e4539"], ["#9e4539", "#e83b3b"], ["#c4402f", "#ffa631"]];
  function corpo() {
    // alça de carregar
    px(10, 0, 12, 1, M); px(9, 1, 14, 1, D); px(9, 2, 2, 2, D); px(21, 2, 2, 2, D); px(10, 0, 3, 1, L);
    // tampa de trás e motor
    px(0, 6, 1, 7, M); px(1, 5, 2, 9, D); px(3, 4, 1, 11, M);
    px(4, 4, 22, 10, D); px(5, 4, 19, 1, L); px(5, 5, 20, 2, M); px(5, 13, 18, 1, K);
    px(6, 8, 7, 1, K); px(6, 10, 7, 1, K); px(6, 9, 7, 1, M); px(6, 11, 7, 1, M); // respiros do motor
    px(14, 8, 1, 5, K); px(16, 6, 1, 1, L); px(8, 6, 1, 1, D); px(11, 6, 1, 1, D);
    px(23, 4, 1, 9, K); px(5, 12, 2, 1, D);
    // punho e gatilho
    px(10, 14, 5, 1, K); px(10, 15, 4, 1, D); px(9, 16, 4, 2, D); px(9, 18, 3, 1, D); px(9, 16, 1, 3, M); px(8, 19, 4, 1, K);
    px(15, 15, 1, 1, M); px(16, 14, 1, 2, D);
    // caixa de munição e a cinta que sobe para o motor
    px(17, 14, 9, 6, GD); px(17, 14, 9, 1, GL); px(17, 15, 1, 4, GL); px(20, 16, 4, 1, GL); px(17, 19, 9, 1, "#545326");
    px(17, 8, 5, 6, K);
    for (let i = 0; i < 3; i++) { px(18, 8 + i * 2, 2, 1, YL); px(20, 8 + i * 2, 1, 1, YD); }
    // colar da frente e punho da mão da frente
    px(26, 3, 1, 12, L); px(27, 3, 2, 12, M); px(29, 4, 2, 10, D); px(27, 14, 2, 1, D); px(27, 6, 1, 1, K); px(27, 11, 1, 1, K);
    px(28, 15, 4, 1, RL); px(28, 16, 4, 2, RD); px(29, 18, 3, 1, RD); px(29, 16, 1, 1, RL); px(31, 16, 1, 1, RL);
  }
  function paint(phase, heat) {
    g1.clearRect(0, 0, W, H);
    corpo();
    const N = BX1 - BX0 + 1, len = Math.round(heat * N), x0 = BX1 + 1 - len;
    const quente = (x) => x < x0 ? -1 : Math.min(3, ((x - x0) / Math.max(1, len) * 3 + (heat > 0.95 ? 1 : 0)) | 0);
    for (let x = BX0; x <= BX1; x++) {
      const q = quente(x);
      for (let y = BY0; y <= BY1; y++) {
        const t = (y - BY0 + phase) % 3; // os tubos "rolam" conforme gira: claro, médio, fresta
        px(x, y, 1, 1, q < 0 ? (t === 0 ? (y < 9 ? L : M) : t === 1 ? (y < 9 ? M : D) : K) : t === 2 ? "#3a1a20" : HOT[q][t === 0 ? 1 : 0]);
      }
    }
    // anéis que prendem os canos, com o parafuso que roda, e a boca
    for (const rx of [39, 50]) {
      const q = quente(rx);
      px(rx, BY0 - 1, 2, 10, q < 0 ? M : HOT[q][0]); px(rx, BY0 - 1, 1, 10, q < 0 ? L : HOT[q][1]);
      px(rx + 1, BY0 + (phase * 2) % 8, 1, 1, K);
    }
    const q = quente(BX1);
    px(BX1, BY0 - 1, 4, 10, q < 0 ? D : HOT[q][0]); px(BX1, BY0 - 1, 3, 1, q < 0 ? M : HOT[q][1]); px(BX1, BY0 - 1, 1, 10, q < 0 ? L : HOT[q][1]);
    px(BX1 + 4, BY0, 1, 8, q < 0 ? M : HOT[q][1]);
    for (let y = BY0 + phase % 3; y <= BY1; y += 3) px(BX1 + 4, y, 1, 1, K);
    g2.clearRect(0, 0, W * 2, H * 2);
    g2.drawImage(cv, 0, 0, W * 2, H * 2);
  }
  paint(0, 0);
  {
    const d = g1.getImageData(0, 0, W, H).data;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (d[(j * W + i) * 4 + 3] > 40) set.add(i + "," + j);
  }
  GUNS[ID] = { img: cv, hd: cv2, w: W, h: H, grip: [11, 15], fore: [30, 16], muz: [65, 8], set, name: WEAP[ID].name };

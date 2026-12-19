// Armas do Quebrada Z (remake v29.43): cada arma é esculpida de lado (cano para +x, de pé em y) com peças
// em "slots" de material. A skin troca a rampa de cada slot (ver tools/ink/armas.json).
//
// v29.43 (pedido do dono, 19/12 01:42): "estão gigantes na mão", "pistolas gordas", "mais parecidas com as
// reais, mais finas". Por isso as armas agora são desenhadas EM PIXEL DO JOGO: 1 unidade = 1 pixel da arma
// na mão (1x). O tamanho final (px) é o da arte antiga, e as peças seguem a proporção da arma real:
// ferrolho de pistola com 2-3 px, cano de 1 px, coronha e pente finos. tools/ink/armas.py esculpe em 4x e
// reduz no bloco, sem contorno preto por fora, para nada engordar.
//
// A(slot) desenha e guarda os limites (para achar os pontos de mão e cano em pixel depois):
//   box([x,y,z], [meia-larg, meia-alt, meia-prof], slot, canto, giro°)   giro + = anti-horário
//   cut(...) fura;  tube(pontos, r0, r1, slot);  ball(c, r, slot);  ring(c, R, r, slot)
//   pt('grip'|'fore'|'muz', x, y) marca a mão de trás, a mão da frente e a boca do cano.
// slots: corpo (receptor/ferrolho), cano (aço), acento (coronha/guarda-mão), cabo (empunhadura),
//        fita (fita isolante), mira (vidro/luz), detalhe (adesivo, ponto colorido), bala (munição).

const U = 0.01; // 1 pixel do jogo em metros do Ink
const m = (v) => v.map((x) => x * U);
const px = (A) => ({
  box: (c, h, s, rd, g) => A.box(m(c), m(h), s, (rd || 0) * U, g),
  cut: (c, h, g) => A.cut(m(c), m(h), g),
  tube: (ps, r0, r1, s) => A.tube(ps.map(m), r0 * U, r1 * U, s),
  ball: (c, r, s) => A.ball(m(c), Array.isArray(r) ? m(r) : r * U, s),
  ring: (c, R, r, s) => A.ring(m(c), R * U, r * U, s),
  pt: (n, x, y) => A.pt(n, x * U, y * U)
});
const arma = (px_, n, acento, g) => ({ px: px_, n, acento, f(A) { g(px(A)); } });

const ARMAS = {
  // ---------------- pistolas ----------------
  pistol: arma(21, 'OITÃO .38', 'tijolo', (A) => {
    A.box([14.5, 6.6], [5.5, 0.95, 0.8], 'cano', 0.2);                   // cano
    A.box([14.5, 7.75], [5.3, 0.3, 0.5], 'corpo', 0.1);                  // costela
    A.box([19.6, 8.2], [0.4, 0.5, 0.3], 'detalhe');                      // massa de mira
    A.box([13.2, 4.95], [3.6, 0.45, 0.4], 'corpo', 0.1);                 // vareta
    A.box([7.0, 5.6], [2.4, 1.9, 1.6], 'cano', 0.5);                     // tambor
    for (const x of [5.6, 7.0, 8.4]) A.cut([x, 5.6, 1.6], [0.3, 1.3, 0.4]);
    A.box([5.2, 7.9], [4.2, 0.6, 1.0], 'corpo', 0.2);                    // armação de cima
    A.box([3.2, 5.2], [1.4, 2.0, 1.0], 'corpo', 0.3);                    // armação de trás
    A.box([1.4, 8.4], [0.9, 0.7, 0.5], 'corpo', 0.2, 25);                // cão
    A.box([1.6, 2.2], [1.5, 3.1, 1.1], 'acento', 0.6, -22);              // cabo de madeira
    A.box([1.2, 1.1], [1.6, 0.5, 1.15], 'fita', 0.1, -22);               // fita
    A.ring([5.4, 2.9], 1.3, 0.35, 'corpo');                              // guarda-mato
    A.pt('grip', 2.4, 3.8); A.pt('muz', 20.0, 6.6);
  }),
  glock: arma(16, 'GLOCK-18', 'polimero', (A) => {
    A.box([9.0, 7.1], [7.0, 1.35, 1.0], 'corpo', 0.25);                  // ferrolho
    for (const x of [3.0, 3.8, 4.6]) A.cut([x, 7.1, 1.0], [0.18, 1.0, 0.3]);
    A.box([15.4, 8.7], [0.35, 0.35, 0.3], 'mira');                        // massa
    A.box([3.0, 8.7], [0.5, 0.35, 0.3], 'corpo');                         // alça
    A.box([9.0, 5.0], [6.0, 0.75, 0.9], 'acento', 0.2);                  // armação
    A.box([3.2, 1.6], [1.6, 3.4, 1.0], 'cabo', 0.5, -16);                // cabo
    A.box([2.3, -1.6], [1.6, 0.45, 1.05], 'detalhe', 0.15, -16);         // base do pente
    A.ring([7.4, 3.3], 1.2, 0.32, 'acento');
    A.pt('grip', 3.6, 4.2); A.pt('muz', 16.0, 7.1);
  }),
  usp: arma(22, 'USP-S', 'polimero', (A) => {
    A.box([7.6, 7.1], [5.6, 1.3, 1.0], 'corpo', 0.25);                   // ferrolho
    A.box([7.2, 5.0], [5.0, 0.75, 0.9], 'acento', 0.2);                  // armação
    A.tube([[13.0, 6.9], [21.6, 6.9]], 1.35, 1.35, 'cano');              // silenciador
    for (const x of [15.4, 18.6]) A.tube([[x, 6.9], [x + 0.7, 6.9]], 1.5, 1.5, 'detalhe');
    A.box([2.9, 1.7], [1.6, 3.3, 1.0], 'cabo', 0.5, -15);
    A.ring([6.6, 3.3], 1.2, 0.32, 'acento');
    A.pt('grip', 3.3, 4.2); A.pt('muz', 21.6, 6.9);
  }),
  fiveseven: arma(16, 'FIVE-SEVEN', 'areia', (A) => {
    A.box([8.8, 7.1], [6.8, 1.25, 1.0], 'corpo', 0.2);
    A.box([11.0, 8.45], [2.4, 0.15, 0.6], 'detalhe');                    // faixa
    A.box([8.6, 5.05], [6.2, 0.8, 0.9], 'acento', 0.2);
    A.box([13.2, 3.75], [1.6, 0.55, 0.7], 'mira', 0.2);                  // lanterna
    A.box([3.0, 1.7], [1.6, 3.4, 1.0], 'acento', 0.5, -14);
    A.box([2.6, 0.9], [1.65, 0.55, 1.05], 'fita', 0.1, -14);
    A.ring([6.8, 3.3], 1.2, 0.32, 'acento');
    A.pt('grip', 3.4, 4.2); A.pt('muz', 15.6, 7.1);
  }),
  deagle: arma(17, 'DESERT EAGLE', 'polimero', (A) => {
    A.box([9.6, 7.3], [7.4, 1.6, 1.2], 'corpo', 0.3);                    // ferrolho largo
    A.box([10.5, 9.15], [5.5, 0.25, 0.6], 'cano');                       // trilho
    A.cut([13.5, 7.0, 1.2], [1.8, 0.35, 0.3]);                           // janela
    A.box([9.4, 5.0], [6.6, 0.8, 1.1], 'cano', 0.2);                     // armação
    A.box([3.3, 1.5], [1.85, 3.5, 1.2], 'acento', 0.5, -14);
    A.box([14.0, 6.6, 1.25], [0.8, 0.3, 0.05], 'detalhe');               // adesivo
    A.ring([7.6, 3.2], 1.3, 0.35, 'corpo');
    A.pt('grip', 3.6, 4.0); A.pt('muz', 17.0, 7.3);
  }),
  // ---------------- submetralhadoras ----------------
  smg: arma(19, 'MAC-10', 'tijolo', (A) => {
    A.box([8.0, 7.0], [6.0, 2.1, 1.3], 'corpo', 0.3);                    // caixa
    A.box([10.2, 9.45], [0.6, 0.4, 0.4], 'cano');                        // alavanca
    A.tube([[14.0, 7.6], [18.8, 7.6]], 0.75, 0.75, 'cano');              // cano roscado
    for (const x of [15.0, 16.4, 17.8]) A.tube([[x, 7.6], [x + 0.4, 7.6]], 0.95, 0.95, 'corpo');
    A.tube([[3.4, 9.55], [12.4, 9.55]], 0.3, 0.3, 'cano');               // coronha de arame dobrada
    A.box([4.8, 1.3], [1.3, 3.6, 1.0], 'cabo', 0.3, -4);                 // cabo = pente
    A.box([4.65, -2.3], [1.5, 0.45, 1.05], 'acento', 0.1, -4);
    A.ring([8.4, 3.6], 1.2, 0.32, 'corpo');
    A.pt('grip', 5.2, 4.2); A.pt('muz', 18.8, 7.6);
  }),
  uzi: arma(18, 'UZI', 'tijolo', (A) => {
    A.box([8.0, 7.4], [7.0, 1.8, 1.2], 'corpo', 0.3);
    A.box([7.6, 9.5], [5.6, 0.35, 0.8], 'cano', 0.1);                    // tampa
    A.box([3.2, 10.0], [0.5, 0.4, 0.4], 'detalhe');
    A.tube([[15.0, 7.0], [17.8, 7.0]], 0.8, 0.75, 'cano');
    A.box([7.0, 1.7], [1.45, 3.8, 1.0], 'acento', 0.3, -3);              // cabo/pente
    A.box([6.9, 2.4], [1.5, 0.6, 1.05], 'fita', 0.1, -3);
    A.box([12.6, 4.9], [2.0, 0.9, 1.0], 'acento', 0.3);                  // guarda-mão
    A.ring([9.6, 4.0], 1.2, 0.32, 'corpo');
    A.pt('grip', 7.2, 4.6); A.pt('fore', 12.6, 4.9); A.pt('muz', 17.8, 7.0);
  }),
  p90: arma(25, 'P90', 'lima', (A) => {
    A.box([12.0, 5.5], [10.5, 2.4, 1.6], 'corpo', 1.0);                  // casco
    A.cut([6.2, 3.8], [1.9, 1.1, 2.0]);                                  // buraco do polegar
    A.box([13.0, 8.6], [7.5, 0.75, 1.2], 'mira', 0.4);                   // pente translúcido em cima
    A.box([13.0, 9.75], [2.0, 0.45, 0.6], 'corpo', 0.2);                 // mira
    A.box([18.4, 2.6], [3.0, 1.0, 1.4], 'corpo', 0.6);                   // ponta de baixo
    A.box([2.2, 4.8], [1.6, 2.9, 1.4], 'acento', 0.6);                   // soleira
    A.tube([[22.5, 6.2], [25.0, 6.2]], 0.7, 0.6, 'cano');
    A.pt('grip', 7.0, 3.6); A.pt('fore', 17.0, 2.8); A.pt('muz', 25.0, 6.2);
  }),
  // ---------------- escopetas ----------------
  shotgun: arma(27, 'DOZE', 'tijolo', (A) => {
    A.box([8.2, 5.5], [3.0, 1.75, 1.0], 'corpo', 0.3);                   // caixa
    A.tube([[11.0, 6.6], [27.4, 6.6]], 0.7, 0.65, 'cano');               // cano
    A.tube([[11.0, 4.8], [23.0, 4.8]], 0.65, 0.65, 'corpo');             // tubo do depósito
    A.box([18.0, 4.8], [3.4, 0.95, 1.1], 'acento', 0.3);                 // telha
    for (const x of [16.0, 17.4, 18.8, 20.2]) A.cut([x, 4.3, 1.1], [0.2, 0.4, 0.3]);
    A.box([1.4, 4.2], [4.6, 1.35, 1.0], 'acento', 0.3, 12);               // coronha
    A.box([-2.4, 3.1], [1.2, 2.2, 1.0], 'acento', 0.3, 12);
    A.box([-3.5, 2.8], [0.4, 2.3, 1.05], 'fita', 0.1, 12);               // soleira de borracha
    A.ring([7.6, 3.3], 1.1, 0.3, 'corpo');
    A.box([26.9, 7.45], [0.3, 0.3, 0.3], 'detalhe');                      // massa
    A.pt('grip', 5.4, 3.6); A.pt('fore', 18.0, 4.6); A.pt('muz', 27.4, 6.6);
  }),
  spas: arma(30, 'SPAS-12', 'polimero', (A) => {
    A.box([9.0, 5.8], [4.0, 1.9, 1.1], 'corpo', 0.3);
    A.tube([[13.0, 7.0], [30.0, 7.0]], 0.7, 0.7, 'cano');
    A.box([19.0, 7.15], [6.0, 0.95, 1.0], 'corpo', 0.3);                 // capa furada
    for (let x = 14.6; x < 24.5; x += 1.6) A.cut([x, 7.2, 1.0], [0.4, 0.4, 0.3]);
    A.tube([[13.0, 4.9], [26.0, 4.9]], 0.75, 0.75, 'corpo');
    A.box([22.0, 4.8], [3.0, 1.05, 1.1], 'acento', 0.3);
    A.box([5.6, 2.3], [1.2, 2.4, 1.0], 'cabo', 0.3, -18);                // cabo
    A.box([1.0, 5.2], [4.4, 1.2, 0.9], 'acento', 0.3, 7);                // coronha fixa
    A.box([-3.0, 4.2], [0.9, 2.0, 0.95], 'acento', 0.3, 7);
    A.cut([1.4, 5.2], [2.6, 0.4, 1.2], 7);                               // vazado da coronha
    A.box([8.6, 6.2, 1.15], [1.6, 0.35, 0.05], 'detalhe');
    A.ring([8.0, 3.4], 1.1, 0.3, 'corpo');
    A.pt('grip', 5.8, 3.6); A.pt('fore', 22.0, 4.8); A.pt('muz', 30.0, 7.0);
  }),
  // ---------------- fuzis ----------------
  rifle: arma(40, 'AK-47', 'tijolo', (A) => {
    A.box([14.0, 5.6], [6.0, 1.5, 1.0], 'corpo', 0.2);                   // caixa
    A.box([13.6, 7.45], [5.6, 0.45, 0.8], 'corpo', 0.2);                 // tampa
    A.box([20.6, 7.6], [0.8, 0.6, 0.6], 'corpo', 0.1);                   // alça de mira
    A.box([24.6, 5.3], [4.0, 1.15, 1.1], 'acento', 0.3);                 // guarda-mão de baixo
    A.box([23.4, 7.2], [2.8, 0.55, 0.9], 'acento', 0.2);                 // de cima
    A.tube([[28.5, 6.0], [38.2, 6.0]], 0.5, 0.5, 'cano');                // cano
    A.box([29.4, 7.05], [0.7, 0.95, 0.6], 'cano', 0.1);                  // bloco de gás
    A.tube([[29.4, 7.6], [34.0, 7.6]], 0.35, 0.35, 'cano');              // tubo de gás
    A.box([36.6, 7.2], [0.3, 0.9, 0.3], 'corpo');                        // massa
    A.box([38.9, 6.0], [1.2, 0.65, 0.6], 'corpo', 0.1);                  // freio
    A.box([3.6, 4.5], [4.8, 1.25, 1.0], 'acento', 0.3, 10);              // coronha
    A.box([-1.0, 3.6], [0.5, 1.9, 1.05], 'corpo', 0.1, 10);              // soleira
    A.box([3.6, 4.5, 1.05], [1.0, 0.35, 0.05], 'detalhe', 0, 10);        // adesivo
    A.box([8.9, 2.3], [0.95, 2.0, 0.9], 'cabo', 0.3, -18);               // cabo
    A.box([11.2, 3.75], [1.5, 0.22, 0.6], 'corpo');                       // guarda-mato
    A.box([14.8, 2.4], [1.15, 1.9, 0.7], 'cano', 0.2, 9);                // pente curvo
    A.box([15.9, -0.5], [1.1, 1.4, 0.7], 'cano', 0.2, 24);
    A.box([15.2, 1.2], [1.25, 0.35, 0.75], 'fita', 0.05, 14);            // fita do pente
    A.pt('grip', 9.2, 3.6); A.pt('fore', 24.6, 5.0); A.pt('muz', 40.1, 6.0);
  }),
  m4: arma(46, 'M4A1', 'areia', (A) => {
    A.box([19.0, 5.0], [4.5, 1.35, 1.0], 'corpo', 0.2);                  // receptor de baixo
    A.box([20.0, 7.05], [5.0, 0.85, 0.9], 'corpo', 0.2);                 // de cima
    A.box([25.5, 8.25], [10.5, 0.3, 0.6], 'cano');                       // trilho
    for (let x = 16.0; x < 36.0; x += 1.3) A.cut([x, 8.45], [0.2, 0.15, 1.0]);
    A.box([30.0, 6.4], [5.6, 1.35, 1.1], 'acento', 0.3);                 // guarda-mão
    for (let x = 26.0; x < 34.5; x += 1.8) A.cut([x, 6.0, 1.1], [0.45, 0.3, 0.3]);
    A.tube([[35.6, 6.4], [43.6, 6.4]], 0.45, 0.45, 'cano');
    A.box([38.6, 7.6], [0.3, 1.0, 0.3], 'corpo');                        // massa
    A.box([44.6, 6.4], [1.0, 0.6, 0.5], 'corpo', 0.1);                   // quebra-chama
    A.box([19.8, 9.35], [1.4, 0.8, 0.7], 'corpo', 0.2);                  // mira holográfica
    A.box([21.3, 9.35], [0.15, 0.55, 0.6], 'mira');
    A.tube([[14.6, 6.3], [7.0, 6.3]], 0.6, 0.6, 'cano');                 // tubo da coronha
    A.box([7.4, 5.5], [2.9, 1.55, 1.0], 'acento', 0.3);                  // coronha vazada
    A.cut([7.6, 5.3], [1.6, 0.45, 1.2]);
    A.box([4.3, 5.3], [0.4, 1.9, 1.05], 'corpo', 0.1);                   // soleira
    A.box([15.9, 2.6], [0.95, 2.0, 0.9], 'cabo', 0.3, -20);              // cabo
    A.box([21.0, 1.9], [1.1, 2.7, 0.7], 'cano', 0.2, 7);                 // pente
    A.box([21.1, 1.0], [1.2, 0.35, 0.75], 'fita', 0.05, 7);
    A.box([18.4, 3.5], [1.4, 0.22, 0.6], 'corpo');                        // guarda-mato
    A.box([30.0, 5.6, 1.15], [1.2, 0.3, 0.05], 'detalhe');               // adesivo
    A.pt('grip', 16.4, 3.9); A.pt('fore', 30.0, 5.4); A.pt('muz', 45.6, 6.4);
  }),
  aug: arma(48, 'AUG', 'mata', (A) => {
    A.box([20.0, 6.2], [13.0, 2.1, 1.5], 'acento', 1.0);                 // casco
    A.box([5.6, 5.4], [2.6, 2.5, 1.4], 'acento', 0.9);                   // soleira
    A.tube([[15.0, 9.8], [29.0, 9.8]], 0.95, 0.95, 'corpo');             // luneta integrada
    A.tube([[29.0, 9.8], [29.8, 9.8]], 0.9, 0.9, 'mira');
    A.box([22.0, 8.6], [1.0, 0.6, 0.6], 'corpo', 0.2);
    A.tube([[33.0, 6.4], [44.0, 6.4]], 0.6, 0.6, 'cano');
    A.tube([[44.0, 6.4], [47.0, 6.4]], 0.85, 0.85, 'corpo');
    A.tube([[22.2, 3.6], [21.2, -1.4]], 0.95, 1.0, 'cabo');              // cabo
    A.tube([[30.0, 3.6], [30.6, -1.4]], 0.85, 0.9, 'cabo');              // empunhadura da frente
    A.box([26.2, -1.9], [4.6, 0.35, 0.8], 'acento', 0.2);                // guarda-mato grande
    A.box([12.5, 1.6], [1.3, 2.4, 0.8], 'mira', 0.3, 6);                 // pente translúcido atrás
    A.pt('grip', 21.6, 2.0); A.pt('fore', 30.3, 1.0); A.pt('muz', 47.0, 6.4);
  }),
  scar: arma(48, 'SCAR-H', 'areia', (A) => {
    A.box([22.0, 7.2], [9.0, 1.25, 1.0], 'acento', 0.3);                 // receptor de cima
    A.box([19.0, 4.85], [5.0, 1.2, 0.9], 'acento', 0.3);                 // de baixo
    A.box([24.0, 8.75], [12.0, 0.3, 0.6], 'corpo');                      // trilho
    for (let x = 13.0; x < 36.0; x += 1.3) A.cut([x, 8.95], [0.2, 0.15, 1.0]);
    A.box([34.0, 6.8], [4.5, 1.35, 1.0], 'acento', 0.3);                 // guarda-mão
    A.tube([[38.5, 6.6], [45.0, 6.6]], 0.5, 0.5, 'cano');
    A.box([46.0, 6.6], [1.1, 0.75, 0.6], 'corpo', 0.1);                  // freio quadrado
    A.box([20.0, 10.0], [1.5, 0.9, 0.7], 'corpo', 0.2);                  // mira
    A.box([21.6, 10.0], [0.15, 0.6, 0.6], 'mira');
    A.box([12.2, 6.8], [1.2, 0.8, 0.8], 'corpo', 0.1);                   // dobradiça
    A.box([7.8, 6.2], [3.5, 1.5, 0.9], 'corpo', 0.3);                    // coronha
    A.box([4.4, 5.3], [0.8, 2.4, 1.0], 'acento', 0.2);
    A.box([15.8, 2.4], [0.95, 2.0, 0.9], 'cabo', 0.3, -18);
    A.box([21.0, 2.0], [1.2, 2.3, 0.75], 'corpo', 0.2, 3);               // pente reto
    A.box([21.0, 1.3], [1.25, 0.35, 0.8], 'fita', 0.05, 3);
    A.box([18.2, 3.45], [1.4, 0.22, 0.6], 'acento');
    A.box([26.0, 7.0, 1.05], [1.3, 0.35, 0.05], 'detalhe');
    A.pt('grip', 16.4, 3.8); A.pt('fore', 34.0, 5.6); A.pt('muz', 47.1, 6.6);
  }),
  // ---------------- precisão ----------------
  awp: arma(74, 'AWP', 'mata', (A) => {
    A.box([27.0, 5.6], [9.0, 1.6, 1.2], 'acento', 0.4);                  // chassi
    A.box([10.0, 5.0], [8.0, 2.2, 1.2], 'acento', 0.8);                  // coronha
    A.cut([12.5, 4.6], [3.0, 0.75, 1.6]);                                // buraco do polegar
    A.box([1.6, 4.8], [0.6, 2.5, 1.25], 'corpo', 0.2);                   // soleira
    A.box([17.6, 2.6], [1.1, 1.5, 1.0], 'acento', 0.4, -12);             // empunhadura
    A.tube([[36.0, 6.3], [71.0, 6.3]], 0.7, 0.55, 'cano');
    A.box([72.4, 6.3], [1.4, 0.85, 0.7], 'corpo', 0.2);                  // freio
    A.tube([[22.0, 10.0], [36.0, 10.0]], 0.95, 0.95, 'corpo');           // luneta
    A.tube([[19.6, 10.0], [22.0, 10.0]], 1.3, 1.0, 'corpo');
    A.tube([[36.0, 10.0], [40.0, 10.0]], 1.0, 1.45, 'corpo');
    A.tube([[40.0, 10.0], [40.6, 10.0]], 1.35, 1.35, 'mira');
    for (const x of [25.0, 34.0]) A.box([x, 8.15], [0.6, 0.9, 0.6], 'cano');
    A.tube([[21.4, 7.2], [21.4, 7.9], [19.9, 8.4]], 0.32, 0.32, 'cano'); // ferrolho
    A.ball([19.7, 8.5, 0], 0.6, 'detalhe');
    A.box([28.0, 3.4], [1.3, 0.9, 0.9], 'corpo', 0.2);                   // carregador
    A.ring([21.4, 3.3], 1.15, 0.3, 'acento');
    A.tube([[36.5, 4.7], [47.0, 4.5]], 0.32, 0.32, 'cano');              // bipé dobrado
    A.pt('grip', 18.2, 3.8); A.pt('fore', 32.0, 4.6); A.pt('muz', 73.8, 6.3);
  }),
  barrett: arma(74, 'BARRETT .50', 'areia', (A) => {
    A.box([28.0, 6.2], [12.0, 2.1, 1.3], 'acento', 0.4);                 // receptor grandão
    A.box([28.0, 8.65], [12.0, 0.35, 0.7], 'corpo');
    A.tube([[40.0, 6.6], [68.0, 6.6]], 0.95, 0.8, 'cano');
    A.box([70.5, 6.6], [2.5, 1.35, 1.0], 'corpo', 0.3);                  // freio de boca
    for (const x of [69.4, 71.4]) A.cut([x, 6.6, 1.0], [0.35, 0.9, 0.3]);
    A.tube([[22.0, 11.2], [36.0, 11.2]], 1.05, 1.05, 'corpo');           // luneta
    A.tube([[36.0, 11.2], [39.0, 11.2]], 1.1, 1.5, 'corpo');
    A.tube([[39.0, 11.2], [39.6, 11.2]], 1.4, 1.4, 'mira');
    for (const x of [24.0, 34.0]) A.box([x, 9.6], [0.7, 0.9, 0.6], 'cano');
    A.box([9.4, 5.6], [6.0, 1.5, 1.1], 'corpo', 0.3);                    // coronha
    A.box([2.8, 4.8], [0.9, 2.6, 1.2], 'acento', 0.3);
    A.tube([[6.0, 4.0], [6.0, 1.0]], 0.4, 0.4, 'cano');                  // monopé
    A.box([15.4, 2.6], [1.05, 2.1, 1.0], 'cabo', 0.3, -18);
    A.box([24.0, 2.8], [2.0, 1.8, 1.0], 'corpo', 0.3);                   // carregador
    A.ring([18.2, 3.3], 1.15, 0.3, 'acento');
    A.box([32.0, 5.6, 1.35], [2.2, 0.4, 0.05], 'detalhe');
    A.tube([[40.5, 4.7], [52.0, 4.5]], 0.35, 0.35, 'cano');              // bipé dobrado
    A.pt('grip', 15.8, 3.9); A.pt('fore', 36.0, 4.6); A.pt('muz', 73.0, 6.6);
  }),
  // ---------------- pesadas e especiais ----------------
  m249: arma(68, 'M249', 'polimero', (A) => {
    A.box([24.0, 7.0], [9.0, 2.3, 1.4], 'corpo', 0.4);                   // caixa
    A.box([23.0, 9.95], [6.5, 0.65, 1.2], 'corpo', 0.3);                 // tampa
    A.tube([[18.6, 10.6], [23.0, 12.2], [27.4, 10.6]], 0.35, 0.35, 'cano'); // alça
    A.box([38.0, 7.2], [5.5, 1.75, 1.3], 'acento', 0.4);                 // guarda-mão
    for (let x = 34.0; x < 42.5; x += 1.9) A.cut([x, 7.6, 1.3], [0.45, 0.35, 0.3]);
    A.tube([[43.5, 7.4], [61.0, 7.4]], 0.7, 0.65, 'cano');
    A.tube([[61.0, 7.4], [64.4, 7.4]], 0.95, 0.95, 'corpo');
    A.tube([[46.0, 6.0], [45.0, -1.0]], 0.32, 0.32, 'cano');             // bipé aberto
    A.tube([[46.0, 6.0], [50.0, -1.0]], 0.32, 0.32, 'cano');
    A.box([24.0, 2.4], [3.5, 2.4, 1.8], 'acento', 0.4);                  // caixa de munição
    A.box([24.0, 2.4, 1.85], [1.8, 0.5, 0.05], 'detalhe');
    for (let i = 0; i < 4; i++) A.ball([28.4 + i * 0.7, 4.4 - i * 0.7, 0], 0.5, 'bala');
    A.box([9.0, 6.0], [6.0, 1.45, 1.1], 'corpo', 0.3, 4);                // coronha
    A.box([3.0, 5.5], [0.8, 2.4, 1.2], 'corpo', 0.2, 4);
    A.box([16.6, 3.2], [1.0, 2.2, 1.0], 'cabo', 0.3, -18);
    A.ring([19.2, 3.8], 1.15, 0.3, 'corpo');
    A.pt('grip', 17.0, 4.4); A.pt('fore', 38.0, 6.0); A.pt('muz', 64.4, 7.4);
  }),
  m60: arma(66, 'M60', 'tijolo', (A) => {
    A.box([23.0, 7.0], [9.0, 2.0, 1.3], 'corpo', 0.4);
    A.box([37.0, 7.2], [5.0, 1.6, 1.3], 'acento', 0.4);
    A.tube([[42.0, 7.4], [60.0, 7.4]], 0.7, 0.65, 'cano');
    A.tube([[60.0, 7.4], [63.4, 7.4]], 0.95, 0.95, 'corpo');
    A.box([58.0, 8.6], [0.3, 0.9, 0.3], 'corpo');
    A.tube([[29.5, 9.0], [31.5, 10.6], [35.5, 10.6], [36.6, 9.0]], 0.35, 0.35, 'cano'); // alça
    A.tube([[44.0, 6.0], [43.0, -1.0]], 0.32, 0.32, 'cano');
    A.tube([[44.0, 6.0], [48.0, -1.0]], 0.32, 0.32, 'cano');
    A.box([8.2, 6.2], [6.4, 1.65, 1.1], 'acento', 0.4, 3);               // coronha
    A.box([1.9, 5.6], [0.7, 2.3, 1.2], 'corpo', 0.2, 3);
    A.box([8.2, 6.2, 1.15], [1.4, 0.35, 0.05], 'detalhe', 0, 3);
    A.box([16.0, 3.2], [1.0, 2.2, 1.0], 'cabo', 0.3, -18);
    // cinta de balas pendurada (dourada)
    for (let i = 0; i < 6; i++) {
      const t = i / 5, x = 25.5 - t * 2.4 + Math.sin(t * 3) * 1.0, y = 4.4 - t * 5.4;
      A.box([x, y, 0], [0.95, 0.35, 0.6], 'bala', 0.1, -10);
    }
    A.ring([18.6, 3.7], 1.15, 0.3, 'corpo');
    A.pt('grip', 16.4, 4.4); A.pt('fore', 37.0, 6.0); A.pt('muz', 63.4, 7.4);
  }),
  rocket: arma(51, 'RPG-7', 'tijolo', (A) => {
    A.tube([[6.0, 6.0], [36.0, 6.0]], 1.25, 1.25, 'corpo');              // tubo
    A.tube([[1.0, 6.0], [6.0, 6.0]], 2.0, 1.3, 'corpo');                 // boca de trás
    A.tube([[15.0, 6.0], [25.0, 6.0]], 1.65, 1.65, 'acento');            // proteção de madeira
    A.tube([[16.0, 6.0], [16.9, 6.0]], 1.72, 1.72, 'fita');
    A.tube([[36.0, 6.0], [38.0, 6.0]], 1.1, 2.0, 'mata');                // ogiva
    A.tube([[38.0, 6.0], [43.0, 6.0]], 2.1, 2.1, 'mata');
    A.tube([[43.0, 6.0], [48.0, 6.0]], 2.1, 0.6, 'mata');
    A.tube([[48.0, 6.0], [50.0, 6.0]], 0.5, 0.3, 'cano');
    A.box([19.0, 8.5], [1.8, 0.7, 0.7], 'corpo', 0.2);                   // mira ótica
    A.box([20.9, 8.5], [0.15, 0.5, 0.6], 'mira');
    A.tube([[17.0, 4.6], [16.6, 1.0]], 0.75, 0.8, 'cabo');
    A.tube([[26.0, 4.6], [25.7, 1.8]], 0.65, 0.7, 'cabo');
    A.box([44.0, 6.0, 1.9], [1.4, 0.45, 0.05], 'detalhe');
    A.pt('grip', 16.8, 2.6); A.pt('fore', 25.8, 3.0); A.pt('muz', 50.0, 6.0);
  }),
  ray: arma(24, 'GAMBIARRA', 'ouro', (A) => {
    A.box([9.0, 6.4], [6.0, 2.0, 1.4], 'corpo', 0.5);                    // carcaça
    for (let x = 5.0; x < 14.0; x += 2.0) A.ring([x, 6.4], 2.25, 0.4, 'acento'); // bobinas de cobre
    A.tube([[15.0, 6.4], [21.8, 6.4]], 1.0, 0.7, 'cano');
    A.tube([[21.8, 6.4], [23.6, 6.4]], 1.3, 1.3, 'mira');                // ponta de luz
    A.box([6.0, 9.7], [1.5, 1.2, 1.0], 'mira', 0.3);                     // pote de energia
    A.box([6.0, 11.1], [1.7, 0.3, 1.1], 'acento', 0.1);
    A.tube([[7.5, 9.6], [12.0, 8.6]], 0.25, 0.25, 'detalhe');            // fio
    A.box([6.6, 2.2], [1.1, 2.4, 1.0], 'cabo', 0.3, -14);
    A.box([6.4, 1.6], [1.15, 0.5, 1.05], 'fita', 0.1, -14);
    A.box([2.2, 6.0], [1.4, 1.5, 1.1], 'corpo', 0.4);
    A.pt('grip', 7.0, 3.8); A.pt('fore', 12.0, 3.8); A.pt('muz', 23.6, 6.4);
  }),
  frag: arma(10, 'GRANADA', 'mata', (A) => {
    A.ball([5.0, 5.0, 0], [3.2, 3.8, 3.0], 'acento');
    for (const y of [3.6, 5.0, 6.4]) A.box([5.0, y, 2.6], [3.0, 0.15, 0.6], 'corpo');
    A.box([5.0, 9.2], [1.2, 0.9, 1.0], 'cano', 0.2);
    A.tube([[5.8, 9.8], [8.0, 8.8], [8.5, 5.2]], 0.4, 0.4, 'cano');      // colher
    A.ring([3.0, 10.6], 1.0, 0.28, 'detalhe');                           // pino
    A.pt('grip', 5.0, 5.0); A.pt('muz', 8.0, 5.0);
  })
};
module.exports = ARMAS;

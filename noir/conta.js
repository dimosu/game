// CONTA: o que o visual noir guarda no aparelho (personagem, recordes das missões, escolhas da história) vai junto com o progresso da conta.
// Quem entra em outro aparelho encontra tudo igual; quem troca de conta não leva o de outra pessoa. A nuvem é a de sempre (SAVE.d), num campo só: noir.
"use strict";
window.CONTA_NOIR = (() => {
  const K = ["noirAparencia", "noirRoupaConta", "noirRecordes", "noirRalph", "noirArsenal", "noir_jurema", "noirAlicate", "noirMecha", "noirSheila", "noirMascote", "noirPrologo"], TS = "noirConta", MAX = 60000;
  const le = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, poe = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
  const junta = () => { const o = {}; for (const k of K) { const v = le(k); if (v != null && v.length <= MAX) o[k] = v; } return o; };
  /** recorde nunca anda para trás: fica o maior de cada missão */
  function recordes(a, b) { try { const x = JSON.parse(a || "{}"), y = JSON.parse(b || "{}"); for (const k in y) if (!(x[k] >= y[k])) x[k] = y[k]; return JSON.stringify(x); } catch (e) { return a || b || null; } }
  let ult = JSON.stringify(junta());
  function aplica(v, ts, misto) {
    for (const k of K) poe(k, k === "noirRecordes" && misto ? recordes(v[k], le(k)) : v[k] == null ? null : v[k]); poe(TS, ts || null); ult = JSON.stringify(junta());
    try { if (window.ATELIE) { const g = ATELIE.guardado(); ATELIE.AP = g.ap || {}; ATELIE.usa = !!g.ap && g.usa !== 0; } } catch (e) { console.warn("conta noir", e); }
  }
  function confere() {
    if (typeof SAVE === "undefined" || !SAVE.d || S.mode === "play" || DEV.on || MAPA_ON) return; const n = SAVE.d.noir, meu = +le(TS) || 0;
    if (n && n.v && n.ts !== meu) return aplica(n.v, n.ts, !meu);   // chegou da nuvem (outro aparelho ou outra conta)
    if (!n && meu) return aplica({}, 0);                            // conta que ainda não tem nada guardado
    const j = JSON.stringify(junta()); if (n ? j === ult : j === "{}") return; ult = j; const ts = Date.now(); poe(TS, ts); SAVE.d.noir = { ts, v: JSON.parse(j) }; SAVE.save();
  }
  setInterval(confere, 2000); addEventListener("pagehide", confere);
  return { confere, junta };
})();

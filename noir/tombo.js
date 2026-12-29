// TOMBO: queda de corpo com a biblioteca Jolt Physics (noir/jolt/, MIT, de Jorrit Rouwe). window.TOMBO.
// Cada osso é um corpo rígido de verdade: o morto escorrega na escada, fica no andar de cima, para na parede. Corpo não bate em corpo: zumbi morre amontoado e um escorava o outro sentado.
// Usa a mesma interface da Queda de boneco.js (dePose, impulso, passo, junta, solta...), então quem chama não sabe qual das duas está valendo.
// Sem a biblioteca, em celular de entrada ou se algo falhar, vale a Queda de sempre. É só desenho: cada aparelho faz a sua, nada vai pela rede e nenhuma regra muda.
"use strict";
window.TOMBO = (() => {
  const E = 20, PI = Math.PI, GR = PI / 180, cl = (v, a, b) => v < a ? a : v > b ? b : v, volta = (a) => { a = (a + PI) % (PI * 2); return a < 0 ? a + PI : a - PI; };
  // camadas: 0 chão, 1 andar e escada, 2 parede, 3 tronco e 4 membro de quem caiu no chão, 5 tronco e 6 membro de quem caiu num andar
  const CH = 0, AN = 1, PA = 2, NC = 7;
  const X = { pronto: false, on: true, erro: "", base: 0, z: 0, n: 0, hz: 118, max: 46 };
  let J = null, mundo = null, FX = null, bi = null, filtro = null, seq = 0, grupo = 1, vivos = new Set(), v1, v2, v3, p1, q1, formas = new WeakMap(), Classe = null, estat = [], chaveE = "", ativo = 0;
  /** baixa e liga a biblioteca. Chamado depois que o jogo já abriu, para não atrasar a entrada */
  X.carrega = async (Queda, dir = "noir/jolt/") => {
    if (J || X.erro) return X.pronto; try {
      const mod = await import(X.url ? X.url("jolt.mjs") : new URL(dir + "jolt.mjs", document.baseURI).href);
      const m = await mod.default({ locateFile: () => X.url ? X.url("jolt.wasm") : new URL(dir + "jolt.wasm", document.baseURI).href }); liga(m, Queda); X.pronto = true;
    } catch (e) { X.erro = String(e && e.message || e); console.warn("tombo: fica a queda de sempre.", X.erro); } return X.pronto;
  };
  function liga(m, Queda) {
    J = m; const s = new J.JoltSettings(), par = new J.ObjectLayerPairFilterTable(NC), bp = new J.BroadPhaseLayerInterfaceTable(NC, 2), b0 = new J.BroadPhaseLayer(0), b1 = new J.BroadPhaseLayer(1);
    for (let i = 0; i < NC; i++) bp.MapObjectToBroadPhaseLayer(i, i < 3 ? b0 : b1); for (const [a, b] of [[3, CH], [4, CH], [5, CH], [6, CH], [5, AN], [6, AN], [3, PA], [5, PA]]) par.EnableCollision(a, b);
    s.mMaxBodies = 900; s.mMaxBodyPairs = 4096; s.mMaxContactConstraints = 2048; s.mMaxWorkerThreads = 0; s.mObjectLayerPairFilter = par; s.mBroadPhaseLayerInterface = bp; s.mObjectVsBroadPhaseLayerFilter = new J.ObjectVsBroadPhaseLayerFilterTable(bp, 2, par, NC);
    mundo = new J.JoltInterface(s); J.destroy(s); FX = mundo.GetPhysicsSystem(); bi = FX.GetBodyInterface(); v1 = new J.Vec3(0, -505 / E, 0); v2 = new J.Vec3(0, 0, 1); v3 = new J.Vec3(0, 0, 0); p1 = new J.RVec3(0, 0, 0); q1 = new J.Quat(0, 0, 0, 1); FX.SetGravity(v1);
    const ps = FX.GetPhysicsSettings(); ps.mTimeBeforeSleep = .4; ps.mNumVelocitySteps = X.passosV || 6; ps.mNumPositionSteps = 1; ps.mPointVelocitySleepThreshold = .22; ps.mSpeculativeContactDistance = .04; ps.mPenetrationSlop = .015; ps.mLinearCastThreshold = .6; FX.SetPhysicsSettings(ps);
    filtro = new J.GroupFilterTable(32); for (let a = 0; a < 32; a++) for (let b = 0; b < a; b++) filtro.DisableCollision(a, b); filtro.AddRef(); Classe = faz(Queda);
  }
  // ---------- cenário parado ----------
  /** tira de chão de (x1,y1) a (x2,y2), com a face de cima na linha */
  function tira(x1, y1, x2, y2, g, cam) { const dx = (x2 - x1) / E, dy = (y2 - y1) / E, l = Math.hypot(dx, dy), a = Math.atan2(dy, dx), h = g / E / 2; caixa((x1 + x2) / 2 / E + Math.sin(a) * h, (y1 + y2) / 2 / E - Math.cos(a) * h, l / 2, h, a, cam); }
  function caixa(x, y, mx, my, a, cam) { v3.Set(mx, my, 6); const f = new J.BoxShape(v3, Math.min(.02, mx * .5, my * .5)); p1.Set(x, y, 0); q1.Set(0, 0, Math.sin(a / 2), Math.cos(a / 2)); const c = new J.BodyCreationSettings(f, p1, q1, J.EMotionType_Static, cam); c.mFriction = .8; const b = bi.CreateBody(c); J.destroy(c); bi.AddBody(b.GetID(), J.EActivation_DontActivate); estat.push(b); }
  /** pisos, escadas e paredes fechadas do mapa de agora. l = { k: chave, plats: [[x1, y1, x2, y2]], walls: [[x, y1, y2]] }, em pontos do desenho, y para cima */
  function cenario(l) {
    if (l.k === chaveE) return; chaveE = l.k; for (const b of estat) { bi.RemoveBody(b.GetID()); bi.DestroyBody(b.GetID()); } estat = []; X.pisos = l.plats; caixa(0, -2, 5000, 2, 0, CH);
    for (const p of l.plats) tira(p[0], p[1], p[2], p[3], 7, AN); for (const w of l.walls) caixa(w[0] / E, (w[1] + w[2]) / 2 / E, .2, Math.abs(w[2] - w[1]) / 2 / E, 0, PA);
    for (const q of vivos) for (const i of q.inds) q.c[i] && bi.ActivateBody(q.c[i].GetID());
  }
  /** tem piso do mapa nessa altura? Quem morre num lugar que o mapa não conhece (casa, caçamba) usa a queda de sempre */
  const temPiso = (x, y) => Math.abs(y) < 5 || (X.pisos || []).some((p) => x > p[0] - 6 && x < p[2] + 6 && Math.abs(p[1] + (p[3] - p[1]) * cl((x - p[0]) / (p[2] - p[0] || 1), 0, 1) - y) < 9);
  /** forma do osso (casco convexo com espessura), feita uma vez para cada osso e lado */
  function forma(o, d) {
    let f = formas.get(o); if (!f) formas.set(o, f = {}); if (f[d]) return f[d]; const s = new J.ConvexHullShapeSettings(), z = 4 / E; for (const q of o.casco) for (const k of [-z, z]) { v3.Set(q[0] / E, d * q[1] / E, k); s.mPoints.push_back(v3); }
    s.mMaxConvexRadius = .01; let r = s.Create(); if (r.HasError()) { v3.Set(o.L / 2 / E, o.r / E, z); f[d] = new J.BoxShape(v3, .01); } else f[d] = r.Get(); f[d].AddRef(); J.destroy(s); return f[d];
  }
  const FORCA_ = 140;
  const POE = (e) => { e.velho = 1; };
  function faz(Queda) {
    /** b[i] continua sendo a posição de cada osso no espaço da Queda; aqui ela é lida da Jolt depois de cada passo */
    return class extends Queda {
      /** põe os ossos no mundo da Jolt, na pose em que a pessoa estava. Falhou: segue como a Queda de sempre */
      nasce() {
        this.base = X.base; this.zj = X.z; this.xj = this.x0; this.seq = seq; this.c = {}; this.jun = {}; const os = this.e.os, d = this.dir, alto = this.base > 8;
        if (vivos.size >= X.max || !temPiso(this.x0, this.base)) { POE(this); return this; }
        let mMax = 0; for (const i of this.inds) mMax = Math.max(mMax, os[i].m); const g = grupo++;
        for (const i of this.inds) {
          const o = os[i], b = this.b[i], a = d > 0 ? b.a : PI - b.a, tr = /^(peito|bacia|coxa|cabeca)$/.test(o.t); p1.Set((this.x0 + d * b.x) / E, (this.base + b.y) / E, this.zj / E); q1.Set(0, 0, Math.sin(a / 2), Math.cos(a / 2));
          const s = new J.BodyCreationSettings(forma(o, d), p1, q1, J.EMotionType_Dynamic, (tr ? 3 : 4) + (alto ? 2 : 0)); s.mAllowedDOFs = J.EAllowedDOFs_Plane2D; s.mOverrideMassProperties = J.EOverrideMassProperties_CalculateInertia; s.mMassPropertiesOverride.mMass = Math.max(o.m, mMax * .14) / 10;
          s.mFriction = tr ? .7 : .55; s.mRestitution = .08; s.mLinearDamping = .12; s.mAngularDamping = .6; s.mMaxAngularVelocity = 24; s.mMaxLinearVelocity = 60; s.mInertiaMultiplier = 1.6; const cg = s.mCollisionGroup; cg.SetGroupFilter(filtro); cg.SetGroupID(g); cg.SetSubGroupID(i & 31);
          v3.Set(d * b.vx / E, b.vy / E, 0); s.mLinearVelocity = v3; v3.Set(0, 0, d * b.w); s.mAngularVelocity = v3; const c = bi.CreateBody(s); J.destroy(s); if (!c || !J.getPointer(c)) { this.sai(); return this; } bi.AddBody(c.GetID(), J.EActivation_Activate); this.c[i] = c;
        }
        for (const i of this.inds) if (this.c[os[i].ip]) this.liga(i); vivos.add(this); X.n = vivos.size; return this;
      }
      /** junta do osso i com o pai: dobradiça com limite de gente e um pouco de músculo, que some logo depois da queda */
      liga(i) {
        const o = this.e.os[i], p = this.b[o.ip], b = this.b[i], d = this.dir, L = o.lim, j = this.junta(i), h = new J.HingeConstraintSettings(), ap = d > 0 ? p.a + L[0] : PI - p.a - L[0], ab = d > 0 ? b.a : PI - b.a, lo = L[1] * GR, hi = L[2] * GR;
        h.mSpace = J.EConstraintSpace_WorldSpace; p1.Set((this.x0 + d * j[0]) / E, (this.base + j[1]) / E, this.zj / E); h.mPoint1 = p1; h.mPoint2 = p1; h.mHingeAxis1 = v2; h.mHingeAxis2 = v2; v3.Set(Math.cos(ap), Math.sin(ap), 0); h.mNormalAxis1 = v3; v3.Set(Math.cos(ab), Math.sin(ab), 0); h.mNormalAxis2 = v3;
        h.mLimitsMin = cl(d > 0 ? lo : -hi, -PI, 0); h.mLimitsMax = cl(d > 0 ? hi : -lo, 0, PI); h.mLimitsSpringSettings.mFrequency = 14; h.mLimitsSpringSettings.mDamping = 1; const I = o.m / 10 * (o.L * o.L + 60) / E / E; h.mMaxFrictionTorque = I * 3; h.mMotorSettings.mSpringSettings.mFrequency = 5; h.mMotorSettings.mSpringSettings.mDamping = 1;
        const c = J.castObject(h.Create(this.c[o.ip], this.c[i]), J.HingeConstraint); J.destroy(h); c.AddRef(); FX.AddConstraint(c); this.jun[i] = c; c.__I = I;
      }
      /** ângulo que a junta i precisa ter para o osso ficar na pose A */
      alvo(i, A) { const o = this.e.os[i], L = o.lim, r = cl(volta(A[i] - A[o.ip] - L[0]), L[1] * GR, L[2] * GR); return this.dir > 0 ? r : -r; }
      musculo(A, f, hz) { for (const i in this.jun) { const c = this.jun[i]; if (!(f > 0) || A[i] == null || A[this.e.os[i].ip] == null) { c.SetMotorState(J.EMotorState_Off); continue; } const m = c.GetMotorSettings(), t = c.__I * f; m.mMinTorqueLimit = -t; m.mMaxTorqueLimit = t; m.mSpringSettings.mFrequency = hz; c.SetTargetAngle(this.alvo(i, A)); c.SetMotorState(J.EMotorState_Position); } }
      impulso(i, x, y, jx, jy) {
        if (this.velho) return super.impulso(i, x, y, jx, jy); if (Math.abs(jx) > 25) this.lado = Math.sign(jx * this.dir); if (!this.c[i]) i = this.inds[0]; let M = 0; for (const k of this.inds) M += this.e.os[k].m; const k = M * .55 / this.e.os[i].m, dx = cl(jx * k, -420, 420), dy = cl(jy * k, -320, 380);
        for (const n of this.inds) { const id = this.c[n].GetID(); v1.Set((jx * .45 + (n === i ? dx * .8 : 0)) / E, (jy * .45 + (n === i ? dy * .8 : 0)) / E, 0); bi.ActivateBody(id); bi.AddLinearVelocity(id, v1); }
        const b = this.b[i], lx = x - (this.x0 + this.dir * b.x), ly = y - b.y; v1.Set(0, 0, cl((lx * dy - ly * dx) / (this.e.os[i].L * this.e.os[i].L / 4 + 40), -14, 14)); bi.SetAngularVelocity(this.c[i].GetID(), v1); this.dorme = 0; this.deita = 0; this.t = Math.min(this.t, this.t > .6 ? .6 : 9);
      }
      passo(dt) {
        if (this.velho) return super.passo(dt); if (!(dt > 0)) return; if (this.seq === seq) anda(dt); this.seq = seq; if (this.velho) return; this.t += dt; this.imp = 0; let on = false; for (const i of this.inds) if (this.c[i].IsActive()) { on = true; break; }
        if (!on) { if (!this.lido) this.le(0); this.dorme = 1; this.lido = 1; return; } this.dorme = 0; this.lido = 0; this.le(dt); if (this.velho) return;
        if (this.t > 3.8 && this.ener < 700 && this.chaoT > .3) { for (const i of this.inds) bi.DeactivateBody(this.c[i].GetID()); }
        // músculo: segura a pose um instante e solta. Depois, corpo que parou encolhido termina de deitar
        const bip = this.e.bip && !this.vivo && this.inds.length > 5 && this.b[this.e.raiz]; this.tom = Math.max(0, this.tom - dt * (this.cai || 2.6));
        if (this.t < .5) { if (bip) this.empurra(dt); this.musculo(this.pose, this.vivo ? this.tom * 30 : Math.max(this.tom * 60, (.5 - this.t) * 50), 5); this.solta_ = 0; }
        else if (!this.solta_) { this.solta_ = 1; this.musculo(this.pose, 0); }
        if (this.deita && this.t >= 3.6) { this.deita = 0; this.musculo(this.pose, 0); }
        if (bip && this.t > .75 && this.t < 3.6 && (this.deita || this.parada())) this.acomoda(dt);
      }
      /** o corpo tomba para o lado do golpe: tronco vai, pé fica */
      empurra(dt) { const r = this.b[this.e.raiz], id = this.e.id; if (!this.lado) this.lado = r.vx + Math.cos(r.a) * 70 >= 0 ? 1 : -1; const f = this.lado * this.dir * 460 * dt * cl(r.y / (this.e.h * .5) - .25, 0, 1) / E; for (const [k, m] of [["peito", 1], ["cabeca", 1], ["bacia", .5]]) { const c = this.c[id[k]]; if (!c) continue; v1.Set(f * m, 0, 0); bi.AddLinearVelocity(c.GetID(), v1); } }
      parada() { return this.chaoT > .12; }
      /** ainda de joelhos ou sentado: estica as juntas e tira o apoio, até o tronco encostar no chão */
      acomoda(dt) {
        const e = this.e, r = this.b[e.raiz], b = this.b[e.id.bacia], ref = b ? Math.min(b.y, r.y) : 0, up = Math.sin(r.a), em = Math.abs(up) > .3 || r.y > e.h * .2 + ref; if (!em && this.alto() < e.h * .33) { if (this.deita) { this.deita = 0; this.musculo(this.pose, 0); } return; }
        if (!this.deita) { this.deita = Math.cos(r.a) + (this.lado || 1) * .3 >= 0 ? 1 : -1; const A = [], s = this.deita; for (const i of this.inds) { const k = e.os[i].t, w = Math.sin(i * 2.3 + this.x0) * .16; A[i] = s > 0 ? 0 : PI; if (k === "bacia") A[i] += PI; if (k === "coxa" || k === "canela") A[i] += PI + w; if (k === "pe") A[i] = s > 0 ? -PI + .5 : 1.1; if (k === "braco" || k === "ante" || k === "mao") A[i] += w * 2 + (i & 1 ? PI : 0); } this.A1 = A; this.musculo(A, FORCA_, 2.6); }
        if (!em) return; const w = cl(volta((this.deita > 0 ? 0 : PI) - r.a) * 5, -4.5, 4.5) * this.dir; for (const k of ["peito", "cabeca"]) { const c = this.c[e.id[k]]; if (!c) continue; const id = c.GetID(); bi.ActivateBody(id); v1.Set(0, 0, w); bi.SetAngularVelocity(id, v1); v1.Set(this.deita * this.dir * 260 * dt / E, 0, 0); bi.AddLinearVelocity(id, v1); }
      }
      le(dt) {
        const d = this.dir, os = this.e.os; let toca = 0, ener = 0; for (const i of this.inds) {
          const c = this.c[i], b = this.b[i], id = c.GetID(), p = c.GetPosition(), x = p.GetX() * E, y = p.GetY() * E, q = c.GetRotation(), th = 2 * Math.atan2(q.GetZ(), q.GetW()); if (!(Math.abs(x) < 1e6) || y < -200) { this.sai(); return; }
          const v = c.GetLinearVelocity(), vy = v.GetY() * E, vx = v.GetX() * E * d, i0 = b.vy; b.x = (x - this.xj) * d; b.y = y - this.base; b.a = d > 0 ? th : PI - th; b.vx = vx; b.vy = vy; ener += vx * vx + vy * vy; if (dt && i0 < -60 && vy - i0 > 40) { toca = 1; if (os[i].m > 20) this.imp = Math.max(this.imp, Math.min(400, vy - i0)); } else if (Math.abs(vy) < 40 && i0 <= vy + 12) toca = toca || 1;
          const l = this.lar; if (l) { const W = this.x0 + d * b.x; if (W < l[0] || W > l[1]) { b.x = (cl(W, l[0], l[1]) - this.x0) * d; p1.Set((cl(W, l[0], l[1]) - this.x0 + this.xj) / E, y / E, this.zj / E); bi.SetPosition(id, p1, J.EActivation_Activate); v1.Set(0, vy / E, 0); bi.SetLinearVelocity(id, v1); } }
        } this.chaoT = toca ? (this.chaoT || 0) + dt : 0; this.ener = ener / this.inds.length;
      }
      solta(i) {
        if (this.velho) return super.solta(i); const f = this.e.filhos[i].filter((k) => this.b[k]); if (!f.length || f.length === this.inds.length) return null; if (this.jun[i]) { this.corta(i); } const n = new Classe(this.e, f, this.x0, this.dir); Object.assign(n, { lar: this.lar, base: this.base, zj: this.zj, xj: this.xj, seq: this.seq, pose: this.pose, c: {}, jun: {}, t: .5, solta_: 1 });
        for (const k of f) { n.b[k] = this.b[k]; delete this.b[k]; n.c[k] = this.c[k]; delete this.c[k]; if (this.jun[k]) { n.jun[k] = this.jun[k]; delete this.jun[k]; } } this.inds = this.inds.filter((k) => !f.includes(k)); this.dorme = 0; vivos.add(n); X.n = vivos.size; return n;
      }
      corta(i) { const c = this.jun[i]; FX.RemoveConstraint(c); c.Release(); delete this.jun[i]; }
      /** tira do mundo da Jolt e congela onde está. Se for mexido de novo, a Queda de sempre continua daqui */
      sai() { for (const i in this.jun) this.corta(i); for (const i in this.c) { const id = this.c[i].GetID(); if (bi.IsAdded(id)) bi.RemoveBody(id); bi.DestroyBody(id); } this.c = {}; vivos.delete(this); X.n = vivos.size; this.velho = 1; this.fim = 1; this.dorme = 1; this.tom = 0; for (const i of this.inds) { const b = this.b[i]; b.vx = b.vy = b.w = 0; } }
    };
  }
  /** um passo do mundo por quadro, puxado pelo primeiro corpo que pedir */
  function anda(dt) {
    if (X.cena) cenario(X.cena()); else cenario({ k: "nada", plats: [], walls: [] }); seq++; if (!FX.GetNumActiveBodies(J.EBodyType_RigidBody)) return faxina(); const t0 = performance.now(); mundo.Step(Math.min(dt, .05), cl(Math.ceil(dt * X.hz - .1), 1, 5)); X.ms = (X.ms || 0) * .95 + (performance.now() - t0) * .05; if (seq % 30 === 0) faxina();
  }
  /** corpo que ninguém desenha mais sai da conta */
  const faxina = () => { for (const q of vivos) if (seq - q.seq > 40) q.sai(); };
  X.limpa = () => { for (const q of [...vivos]) q.sai(); };
  X.vale = () => X.on && X.pronto && !!Classe;
  X.nova = (e, inds, x0, dir) => new Classe(e, inds, x0, dir);
  X.livre = () => mundo.sGetFreeMemory();
  X.lista = () => vivos; X.liga_ = liga;
  return X;
})();

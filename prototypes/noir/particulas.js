// PARTÍCULAS DOS FILMES: cada grão tem posição no quadro e profundidade própria (0 = fundo, 1 = colado na lente).
// O mapa de profundidade da ilustração decide o que passa atrás, ao lado ou na frente das pessoas; a cor vem da luz da própria cena.
var PARTICULAS = window.PARTICULAS = (() => {
  // tipo: número usado no shader
  const TIPO = { chuva: 0, poeira: 1, brasa: 2, faisca: 3, confete: 4, vela: 5, fumaca: 6, nevoa: 7, folha: 8, gota: 9, respingo: 10, cinza: 11 };
  /** o: a = [x0, y0, x1, y1] parte do quadro (0 a 1, y para baixo); z = [fundo, frente]; k = força; s = tamanho; de = [x, y, z] de onde a faísca sai */
  const p = (t, n, o) => Object.assign({ t, n, k: 1, s: 1, z: [0, 1], a: null, de: [.5, .5, .6] }, o);
  const CHUVA = [p("nevoa", 7, { z: [.05, .5], k: .8 }), p("chuva", 520), p("respingo", 120)], GAROA = [p("nevoa", 8, { z: [.05, .55] }), p("chuva", 190, { k: .6 })], PO = (n = 90, k = 1) => p("poeira", n, { k });
  /** chove só do lado de fora: a janela ou a porta aberta, sempre atrás de quem está dentro */
  const FORA = (a, z = .36, n = 130) => p("chuva", n, { a, z: [0, z], k: .9 });
  const CARNAVAL = [p("nevoa", 6, { z: [.05, .5], k: .7 }), p("confete", 80)];
  // cada ilustração tem a sua receita. Ambiente fechado nunca chove dentro.
  const CENA = {
    z1b_irmaos: [PO(70), p("folha", 12)], z2_protege: [PO(90)], z3_adega_festa: [p("fumaca", 9, { a: [0, .2, .5, .9], z: [.1, .4], k: .7 }), PO(50)], z4a_rodoviaria: [PO(80)], z4b_porta: [p("fumaca", 9), p("brasa", 60), p("cinza", 40)], z4c_isca: [p("fumaca", 10, { z: [0, .5] }), p("brasa", 80), p("cinza", 30)], z5b_manha: [p("nevoa", 7, { z: [0, .5] }), p("cinza", 60), PO(40)],
    p01_morro: CHUVA, p02b_beco: CHUVA, p03_caderno: [p("vela", 26, { a: [0, 0, .5, .9] }), PO(40, .8)], p04_adega: [FORA([.85, 0, 1, .82], .34, 90), PO(80)], p05b_solda: [p("faisca", 70, { de: [.255, .70, .82] }), p("fumaca", 7, { a: [.12, .1, .42, .72], z: [.55, .85], k: .7, s: .6 }), PO(40, .8)], p06_foto: [PO(80), FORA([.74, 0, 1, .5], .3, 70)], p07_marcos_vira: [PO(80), FORA([.64, 0, 1, .5], .32, 80)], p08b_duda: [FORA([.56, 0, .94, .9], .42, 240), PO(46)], p10_marcos_fala: [p("fumaca", 7, { a: [.35, .1, .9, .8], z: [.2, .9], k: .7 }), PO(80)],
    b1_otavio: [PO(80), FORA([.8, 0, 1, .85], .34, 90)], b2_explosao: [p("fumaca", 12, { a: [.2, .0, .9, .7], z: [0, .45] }), p("brasa", 150), p("cinza", 70), p("chuva", 160, { k: .6 })],
    l1_ruas: CHUVA, l2_fresta: [p("gota", 9, { z: [.6, 1] }), PO(50)], l3_jurema: [p("gota", 5, { z: [.1, .6] }), PO(110)], l4_volante: [FORA([.3, 0, 1, .52], .34, 150), PO(30, .7)], l5_partida: [p("fumaca", 7, { a: [.1, .5, .6, 1], z: [.2, .6], k: .8 }), p("chuva", 260, { z: [.55, 1] }), p("respingo", 70, { a: [0, .72, 1, 1] })],
    q1_torcida: GAROA, q2_luana: GAROA, q3_placar: [p("nevoa", 6, { z: [0, .4] }), PO(60), p("folha", 9)], j1_paredao: [p("nevoa", 6, { z: [0, .4] }), p("chuva", 220, { z: [0, .45] }), p("respingo", 60), PO(40)], j2_nenem: [p("vela", 22), PO(40)], j3_porta: [PO(100)], j4_caderno: [p("vela", 24, { a: [0, .1, .45, 1] }), PO(50)],
    j5_van: [FORA([.5, 0, 1, .5], .3, 110), PO(24, .6)], v1_van_dentro: [p("chuva", 170, { z: [.86, 1] }), PO(20, .6)], v2_avenida: [FORA([0, 0, 1, .62], .38, 260), PO(18, .6)], v3_posto: [p("nevoa", 7, { z: [0, .45] }), p("chuva", 300, { a: [.38, 0, 1, 1], z: [0, .5] }), p("respingo", 80, { a: [.4, .6, 1, 1] })],
    c1_trem: [p("nevoa", 9, { z: [0, .6] }), p("folha", 26)], c2_base: [p("nevoa", 7, { z: [0, .4] }), p("vela", 60, { a: [0, .5, 1, 1] })], c3_microfone: [PO(80)], c4_escuro: [p("nevoa", 9, { z: [0, .6] }), PO(30)], c5_luzes: [p("nevoa", 9, { z: [0, .6] }), p("vela", 30)],
    o1_helicoptero: [p("nevoa", 7), PO(140)], o2_pegadas: [p("nevoa", 6), PO(150)], o3b_ficha: [p("vela", 24), PO(40)], o4b_calcadao: [p("nevoa", 7, { z: [0, .5] }), PO(70)],
    t1_escada: [PO(150), p("gota", 5, { z: [.1, .6] })], t2_plataforma: [PO(150), p("gota", 6), p("nevoa", 5, { a: [0, .5, 1, 1], z: [0, .5], k: .7 })], t5_torre: [PO(80), FORA([.36, 0, 1, .42], .3, 110)],
    a1_carnaval: CARNAVAL, a2_bonde: CARNAVAL, a3b_escadaria: CARNAVAL, a6_descanso: [PO(60), p("confete", 26)], a8_radio: [PO(90)], a9_caderno37: [PO(110)], a10_estrada: [p("folha", 26), PO(50)], s4_estrada_ralph: [p("folha", 34), PO(50)], s5_ralph_chao: [p("chuva", 260), p("respingo", 90), p("confete", 26)],
    f1_joelhos: CARNAVAL, f2_arma: CARNAVAL, f3_foto: [PO(70), p("confete", 14)], f4_rosto: [p("confete", 34), p("nevoa", 5)], f6_rafa_desaba: [p("confete", 30), p("nevoa", 5)], g6_rafa_desaba: [PO(120)], g7_abraco: [PO(120)], f5_choro: [p("confete", 30), p("nevoa", 5)], g1_caido: CARNAVAL, g2_mascara: [p("confete", 34), p("nevoa", 5)], g3_cadeira: [PO(120)], g4_fala: [PO(110)], g5_foto: [PO(90)]
  };
  const PADRAO = { chuva: CHUVA, poeira: [PO()], brasa: [p("brasa", 80), p("fumaca", 7)], faisca: [p("faisca", 70)], vela: [p("vela", 30)], confete: CARNAVAL, estatica: [PO(60)] };
  const RAIO = new Set("p01_morro p02b_beco p08b_duda l1_ruas s5_ralph_chao".split(" "));
  const MAPA = `
vec2 paraTela(vec2 w,float z){ vec2 u=w+(M.xy+(w-C.xy)*M.w)*(z-.45), q=(u-C.xy)*C.z; float asp=T.x/T.y, rz=asp/(1672./941.); if(rz>1.){ float c1=min(rz,1.16); q.y*=c1; q.x*=c1/rz; } else { float c1=max(rz,.66); q.x/=c1; q.y*=rz/c1; } return q; }
vec2 espelha(vec2 w){ return clamp(1.-abs(1.-mod(w,2.)),vec2(.001),vec2(.999)); }`;
  const VS = `#version 300 es
precision highp float;uniform sampler2D A,D;uniform vec4 C,M,R,Z,S,O;uniform vec2 T;out vec2 q_;out vec2 w_;out vec4 c_;flat out vec3 z_;
float h(float a,float b){ return fract(sin(a*127.1+b*311.7+S.w*17.3)*43758.5453); }${MAPA}
void main(){
  float i=float(gl_InstanceID), t=S.x, tp=S.y; vec2 k=vec2(gl_VertexID==1||gl_VertexID==2||gl_VertexID==4?1.:-1., gl_VertexID==2||gl_VertexID==4||gl_VertexID==5?1.:-1.);
  float a=h(i,1.), b=h(i,2.), e=h(i,3.), z=mix(Z.x,Z.y,h(i,4.)), g=mix(.4,1.75,z*z), al=1., self=0.; vec2 w, s; float ang=0.; vec3 cor=vec3(1.); vec2 area=R.zw-R.xy;
  if(tp<.5){ float v=(1.15+z*1.5)/max(.2,area.y), f=t*v+a*7., n=floor(f); w=vec2(h(i,n+9.),1.-fract(f)*1.15); s=vec2(.00075,.02+.016*z)*vec2(.7+g*.6,.5+g); ang=-.07; w=R.xy+w*area; w.x+=(w.y-R.y)*.04; cor=vec3(.62,.74,.92); al=.34+.2*z; self=.22; }
  else if(tp<1.5){ w=vec2(fract(a+t*(.004+.008*e)*(b>.5?1.:-1.)), fract(b+t*(.003+.006*e))); w=R.xy+w*area; w+=vec2(sin(t*.5+i),cos(t*.37+i*2.))*.012; s=vec2(.0013)*(.7+g)*Z.w; cor=vec3(1.,.93,.8); al=(.35+.65*e)*(.55+.45*sin(t*(.6+e)+i)); self=.03; }
  else if(tp<2.5){ float v=.07+.13*e, f=t*v+a, n=floor(f), y=fract(f); w=R.xy+vec2(h(i,n+5.)+sin(t*(1.+e*2.)+i)*.02+y*.05,y)*area; s=vec2(.0016)*(.6+g)*Z.w; cor=vec3(1.,.42+.25*e,.12); al=(1.-y)*(.55+.45*sin(t*(7.+9.*e)+i)); self=1.5; }
  else if(tp<3.5){ float per=1.7, c=floor(t/per+h(floor(i/14.),8.)), f=fract(t/per+h(floor(i/14.),8.))*per-b*.08, vi=.34+.2*a; float l=f/vi; vec2 v=vec2((h(i,c+2.)-.35)*.55,h(i,c+3.)*.55+.05); w=O.xy+v*f-vec2(0.,.95*f*f); vec2 vv=v-vec2(0.,1.9*f); ang=atan(vv.y,vv.x)-1.5708; s=vec2(.0011,.005+.012*length(vv)); z=clamp(O.z+(h(i,6.)-.4)*.4,0.,1.); cor=mix(vec3(1.,.95,.7),vec3(1.,.4,.1),clamp(l,0.,1.)); al=l>0.&&l<1.?1.-l*l:0.; self=2.2; }
  else if(tp<4.5){ float v=.035+.05*e, f=t*v+a, n=floor(f), y=1.-fract(f)*1.1; w=R.xy+vec2(h(i,n+5.)+sin(t*(.9+e)+i)*.025,y)*area; float vi=cos(t*(2.+3.*e)+i); s=vec2(.0032*abs(vi)+.0006,.0024)*(.6+g)*Z.w; ang=sin(t*1.3+i)*.9; cor=b<.33?vec3(1.,.36,.42):b<.66?vec3(1.,.82,.32):vec3(.4,.75,1.); cor*=.65+.35*vi; al=.9; self=.12; }
  else if(tp<5.5){ float v=.02+.04*e, f=t*v+a, y=fract(f); w=R.xy+vec2(b+sin(t*.6+i)*.03,y)*area; s=vec2(.0014)*(.6+g)*Z.w; cor=vec3(1.,.72,.38); al=sin(y*3.14)*(.5+.5*sin(t*(1.5+e)+i)); self=.55; }
  else if(tp<6.5){ float v=.025+.03*e, f=t*v+a, y=fract(f); w=R.xy+vec2(b+y*.12+sin(t*.2+i)*.03,y)*area; s=vec2(.07+.13*y)*(.6+g*.5)*Z.w; ang=t*.05*(e-.5)+i; al=.17*sin(y*3.14); self=.012; cor=vec3(1.,.95,.9); }
  else if(tp<7.5){ float f=fract(a+t*(.006+.008*e)); w=R.xy+vec2(f*1.5-.25,.08+b*.5)*area; s=vec2(.34,.085+.05*e)*(.7+.5*z); al=.13*sin(f*3.14); self=.01; cor=vec3(.92,.97,1.05); }
  else if(tp<8.5){ float v=.05+.06*e, f=t*v+a, n=floor(f), x=fract(f); w=R.xy+vec2(x*1.2-.1,h(i,n+5.)-x*.25+sin(t*1.6+i)*.02)*area; float vi=cos(t*(3.+3.*e)+i); s=vec2(.0052*abs(vi)+.0008,.0026)*(.6+g); ang=t*(1.+e)+i; cor=mix(vec3(.5,.62,.25),vec3(.75,.42,.18),b); al=.95; self=.04; }
  else if(tp<9.5){ float per=1.1+2.2*e, f=fract(t/per+a)*per, y=1.-1.1*f*f; w=R.xy+vec2(b,y)*area; s=vec2(.0009,.004+.012*f)*(.6+g); cor=vec3(.7,.82,1.); al=f<1.?.7:0.; self=.12; }
  else if(tp<10.5){ float f=t*(4.+2.*e)+a*9., n=floor(f), l=fract(f); w=R.xy+vec2(h(i,n+5.),h(i,n+6.)*.3)*area; z=textureLod(D,espelha(w),0.).r+.02; float gg=mix(.4,1.75,z*z); s=vec2(.0016+.0032*l,.0011+.0022*l*(1.-l)*4.)*(.4+gg); w.y+=.004*gg*l; cor=vec3(.7,.82,1.); al=(1.-l)*.55; self=.1; }
  else { float v=.02+.03*e, f=t*v+a, n=floor(f), y=1.-fract(f); w=R.xy+vec2(h(i,n+5.)+sin(t*.7+i)*.03,y)*area; s=vec2(.0014)*(.6+g); cor=vec3(.75,.73,.7); al=.7; self=.02; }
  if(O.w>0.) w.x=mix(-O.w,1.+O.w,w.x); // tela larga: a cena continua para os lados, os grãos também
  float ca=cos(ang), sa=sin(ang); vec2 of=k*s; of=vec2(of.x*ca-of.y*sa,of.x*sa+of.y*ca); of.x/=1.777; vec2 wp=w+of; vec3 luz=textureLod(A,espelha(w),5.).rgb; float L=dot(luz,vec3(.3,.59,.11));
  float foco=tp>5.5&&tp<7.5?0.:smoothstep(.8,1.,z); al*=1.-foco*.45; // colado na lente fica maior, macio e mais transparente
  float br=tp>.5&&tp<1.5?smoothstep(.05,.42,L):1.; c_=vec4(cor*(luz*1.7+self),al*br*Z.z); q_=k; w_=wp; z_=vec3(z,foco,tp); gl_Position=vec4(paraTela(wp,z)*2.,0.,1.); }`;
  const FS = `#version 300 es
precision highp float;uniform sampler2D A,D;uniform vec4 C,M,S,F;uniform vec2 T;in vec2 q_;in vec2 w_;in vec4 c_;flat in vec3 z_;out vec4 o;${MAPA}
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); 
#define H(q) fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453)
return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+1.),f.x),f.y); }
void main(){ float d=texture(D,espelha(w_)).r, vol=step(5.5,z_.z)*step(z_.z,7.5), vis=mix(1.-smoothstep(z_.x-.015,z_.x+.03,d),1.-smoothstep(z_.x-.16,z_.x+.1,d),vol); float a=c_.a*vis; if(a<.003)discard;
  if(vol>.5){ float r=length(q_); float m=n2(w_*vec2(16.,11.)+S.x*.09+z_.x*20.)*.65+n2(w_*vec2(38.,26.)-S.x*.13)*.35; a*=smoothstep(1.,.1,r)*smoothstep(.25,.85,m)*1.5; }
  else if(z_.y>.02) a*=mix(1.,smoothstep(1.,.35,max(abs(q_.x),abs(q_.y))),z_.y);
  else if(z_.z<.5) a*=smoothstep(-1.,.6,-q_.y)*.6+.4;
  float add=z_.z>1.5&&z_.z<3.5||z_.z>4.5&&z_.z<5.5?0.:1.; vec3 c=mix(vec3(dot(c_.rgb,vec3(.3,.59,.11))),c_.rgb,F.x); o=vec4(c*a*F.y,a*add*F.y); }`;
  let gl = null, P = null, U = {}, V0 = null;
  function liga(g) { if (gl === g) return; gl = g; const s = (t, c) => { const q = gl.createShader(t); gl.shaderSource(q, c); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) console.error("particulas", gl.getShaderInfoLog(q)); return q; }; P = gl.createProgram(); gl.attachShader(P, s(gl.VERTEX_SHADER, VS)); gl.attachShader(P, s(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); for (const n of ["A", "D", "C", "M", "R", "Z", "S", "O", "T", "F"]) U[n] = gl.getUniformLocation(P, n); gl.useProgram(P); gl.uniform1i(U.A, 0); gl.uniform1i(U.D, 1); V0 = gl.createVertexArray(); }
  const receita = (q) => q.part || CENA[q.img] || PADRAO[q.fx] || [];
  /** e = { C, M, T, F }: a mesma câmera do quadro. Textura 0 = cor, 1 = profundidade */
  function desenha(g, q, t, e) {
    const L = receita(q); if (!L.length) return; liga(g); gl.useProgram(P); gl.bindVertexArray(V0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform4f(U.C, ...e.C); gl.uniform4f(U.M, ...e.M); gl.uniform2f(U.T, ...e.T); gl.uniform4f(U.F, ...e.F); const rz = e.T[0] / e.T[1] / (1672 / 941), sobra = Math.max(0, (rz / Math.min(rz, 1.16) / e.C[2] - 1) / 2);
    L.forEach((p, i) => { const a = p.a || [0, 0, 1, 1]; gl.uniform4f(U.R, a[0], 1 - a[3], a[2], 1 - a[1]); gl.uniform4f(U.Z, p.z[0], p.z[1], p.k, p.s); gl.uniform4f(U.S, t + 20, TIPO[p.t], p.n, i + 1); gl.uniform4f(U.O, p.de[0], 1 - p.de[1], p.de[2], p.a || p.t === "faisca" ? 0 : sobra); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, p.n); });
    gl.disable(gl.BLEND); gl.bindVertexArray(null);
  }
  return { desenha, CENA, RAIO, receita, TIPO };
})();

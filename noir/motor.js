// Motor "noir" do teste: planos em pixel dentro de uma cena 3D, luz dinâmica, névoa, chuva, reflexo e bloom (WebGL2 puro).
// Unidade do mundo = 1 pixel de arte (~2 cm). x para a direita, y para cima (chão = 0), z para a câmera.
"use strict";
const MOTOR = (() => {
  const abreGL = (c) => { const g = c.getContext("webgl2", { antialias: false, alpha: false, depth: false, powerPreference: "high-performance" }); if (g) for (const n of ["EXT_color_buffer_float", "EXT_color_buffer_half_float", "OES_texture_float_linear"]) g.getExtension(n); return g; };
  // cv e gl podem ser trocados no meio da partida: quando o aparelho tira a placa de vídeo do jogo, tudo é refeito (ver "volta da imagem")
  let cv = document.getElementById("tela"), gl = abreGL(cv);
  if (!gl) return null;
  const NL = 24, NS = 10; // luzes por quadro, corpos que fazem sombra
  /** A placa pinta em cor de ponto flutuante? Android antigo muitas vezes não: ali a conta da luz é guardada em cor comum, comprimida, e só existe o desenho leve.
      GU guarda e UL lê luz e ar (raiz, até 8); BG e BL, o brilho, que precisa somar direto (até 4). Com ponto flutuante as quatro não fazem nada. */
  let fl = true, V = "";
  function olhaPlaca() {
    const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, 4, 4); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    fl = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); gl.deleteTexture(t);
    V = `#version 300 es
precision highp float; precision highp int;
` + (fl ? `#define GU(v) (v)
#define UL(v) (v)
#define BG(v) (v)
#define BL(v) (v)
` : `vec4 GU(vec4 v){ return vec4(sqrt(clamp(v.rgb*.125,0.,1.)),v.a); } vec4 UL(vec4 v){ return vec4(v.rgb*v.rgb*8.,v.a); } vec4 BG(vec4 v){ return vec4(v.rgb*.25,v.a); } vec3 BL(vec3 v){ return v*4.; }
`);
  }
  olhaPlaca();
  // projeção: câmera longe e lente fechada; a janela é deslocada na vertical (sem inclinar), então parede continua reta
  const PROJ = `
uniform vec4 uCam;   // x, y, distância, meia altura visível em z=0
uniform vec2 uAsp;   // aspecto, deslocamento vertical da janela
vec4 proj(vec3 p){ float w=uCam.z-p.z; float k=uCam.z/uCam.w;
  float zn=60., zf=9000.;
  return vec4((p.x-uCam.x)*k/uAsp.x, (p.y-uCam.y)*k+uAsp.y*w, (zf+zn)/(zf-zn)*w-2.*zf*zn/(zf-zn), w); }
`;
  const RUIDO = `
float h12(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.15; }
`;
  const PROGS = [];
  /** Programa de vídeo, montado só quando alguém usa: o celular não gasta tempo nem memória com os programas do desenho completo.
      comeca() manda montar sem esperar (o navegador monta vários ao mesmo tempo); ler p, u ou c espera ficar pronto. Quando a placa volta, volta() faz tudo ser montado de novo.
      c = último valor mandado de cada uniform. O registro é sempre o mesmo objeto.
      No iPhone cada pergunta à placa de vídeo para o jogo até ela responder: nunca chamar getAttribLocation, getUniformLocation, getParameter ou getError por quadro. */
  function prog(v, f) {
    let p = null, q = null; const mk = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, V + s); gl.compileShader(o); return o; };
    const comeca = () => { if (p) return; const a = mk(gl.VERTEX_SHADER, v), b = mk(gl.FRAGMENT_SHADER, f); p = gl.createProgram(); gl.attachShader(p, a); gl.attachShader(p, b); FIXO.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); p.partes = [a, b]; };
    const pega = () => {
      if (q) return q; comeca();
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { const e = p.partes.map((o, i) => gl.getShaderParameter(o, gl.COMPILE_STATUS) ? "" : gl.getShaderInfoLog(o) + "\n" + [v, f][i].split("\n").map((l, k) => (k + 2) + ": " + l).join("\n")).join("") || gl.getProgramInfoLog(p); p = null; throw new Error("programa de vídeo: " + e); }
      p.partes.forEach((o) => gl.deleteShader(o)); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i), k = a.name.replace("[0]", ""); u[k] = gl.getUniformLocation(p, a.name); }
      return q = { p, u, c: {} };
    };
    const r = { v, f, comeca, volta: () => { p = q = null; }, get p() { return pega().p; }, get u() { return pega().u; }, get c() { return pega().c; } }; PROGS.push(r); return r;
  }
  const FIXO = ["a", "b", "c", "e"]; // lugar de cada atributo, igual em todos os programas
  // ---------- 1. geometria: cor + normal + rugosidade + profundidade ----------
  const pGeo = prog(`in vec2 a; uniform vec3 uO,uU,uW; uniform vec4 uUV; out vec2 uv; out vec3 wp;${PROJ}
void main(){ wp=uO+uU*a.x+uW*a.y; uv=vec2(mix(uUV.x,uUV.z,a.x),mix(uUV.w,uUV.y,a.y)); gl_Position=proj(wp); }`,
  `in vec2 uv; in vec3 wp; uniform sampler2D uT,uN; uniform vec2 uTS; uniform vec3 uNb,uTg; uniform vec4 uMat; uniform vec4 uTin; uniform float uTime; uniform vec4 uPis; uniform int uCorta; uniform float uPx,uAch; uniform int uEsp;
layout(location=0) out vec4 oC; layout(location=1) out vec4 oN;${RUIDO}
// pixel nítido em qualquer escala: suaviza só a divisa entre dois pixels de arte
vec2 nit(vec2 u){ vec2 p=u*uTS,f=fwidth(p),e=floor(p+.5); return (e+clamp((p-e)/max(f,1e-4),-.5,.5))/uTS; }
void main(){
  vec2 q=nit(uv); vec4 c=textureLod(uT,q,0.);
  if(uMat.w<.5){ if(c.a<.5) discard; c.rgb/=c.a; } // sem isto a borda mistura com o preto do vazio e vira contorno
  if(uCorta>0){ int k=int(floor(texelFetch(uN,ivec2(q*uTS),0).a*5.1+.5)); if(k<1||(uCorta&(1<<(k-1)))!=0) discard; }
  float em=0., rug=uMat.x; vec3 n=uNb;
  if(uMat.y>1.5){ // chão: textura repetida e poça
    vec2 t=floor(wp.xz)+.5; float po=smoothstep(uPis.x,uPis.x+.16,fbm(t*vec2(.012,.03)+uPis.y));
    vec3 g=texture(uT,uv).rgb; float jy=dot(g,vec3(.3,.6,.1));
    float pf=abs(uPis.w); rug=mix(uPis.z,.03,po*pf); c.rgb=g*mix(1.,.5,po*pf); // w negativo: poça parada, sem pingo de chuva
    vec2 r=vec2(0.); if(uPis.w>0.){ vec2 ce=floor(wp.xz/vec2(26.,40.)); for(int i=0;i<2;i++){ float s=h12(ce+float(i)*17.), t0=fract(uTime*1.1+s); vec2 o=(ce+vec2(h12(ce+3.+float(i)),h12(ce+9.+float(i))))*vec2(26.,40.); vec2 d=(wp.xz-o)*vec2(1.,.8); float L=length(d); r+=d/max(L,1.)*sin((L-t0*16.)*1.4)*exp(-abs(L-t0*16.)*.55)*(1.-t0); } }
    n=normalize(vec3((jy-texture(uT,uv+vec2(1.,0.)/uTS).r)*.9*(1.-po)+r.x*.22*(.3+po),1.,(jy-texture(uT,uv+vec2(0.,1.)/uTS).r)*.9*(1.-po)+r.y*.22*(.3+po)));
  } else if(uMat.y>.5){ vec3 m=textureLod(uN,q,0.).xyz*2.-1.; m.x*=uMat.z; n=normalize(uTg*m.x+vec3(0,1,0)*m.y+uNb*max(m.z,.15)); }
  else { // parede e móvel: relevo tirado da própria pintura, pixel a pixel
    vec2 e=1./uTS; float l=dot(textureLod(uT,q-vec2(e.x,0.),0.).rgb-textureLod(uT,q+vec2(e.x,0.),0.).rgb,vec3(.33)), v=dot(textureLod(uT,q+vec2(0.,e.y),0.).rgb-textureLod(uT,q-vec2(0.,e.y),0.).rgb,vec3(.33));
    float al=textureLod(uT,q-vec2(e.x,0.),0.).a-textureLod(uT,q+vec2(e.x,0.),0.).a, av=textureLod(uT,q+vec2(0.,e.y),0.).a-textureLod(uT,q-vec2(0.,e.y),0.).a;
    n=normalize(uNb+uTg*(l*1.6-al*.9)*uMat.z*-1.+vec3(0,1,0)*(-v*-1.6+av*.9)); }
  em=uTin.w; if(uEsp>0){ float g=texelFetch(uN,ivec2(clamp(uv,vec2(0.),vec2(.9999))*uTS),0).r; if(g>.75) em=4./255.; else if(g>.25) em=3./255.; } /* 4 = vidro, 3 = metal liso */ if(uMat.y>.5&&uMat.y<1.5&&uCorta==0&&abs(texelFetch(uN,ivec2(clamp(uv,vec2(0.),vec2(.9999))*uTS),0).a-.5)<.02) em=.22; /* pintura de luz na roupa */ oC=vec4(c.rgb*uTin.rgb,em); oN=vec4(n*.5+.5,rug);
  if(uPx!=0.&&em<.004){ /* personagem: guarda em que ponto do pixel de arte estamos, para a luz valer por pixel inteiro */
    vec3 m=texelFetch(uN,ivec2(uv*uTS),0).xyz*2.-1.; m.x*=uMat.z; m.xy*=uAch; /* 1 = volume cheio, perto de 0 = desenho chapado */ n=normalize(uTg*m.x+vec3(0,1,0)*m.y+uNb*max(m.z,.15));
    vec4 ct=texelFetch(uT,ivec2(uv*uTS),0); if(ct.a>.5) oC.rgb=ct.rgb/ct.a*uTin.rgb; vec2 f=fract(uv*uTS); if(uPx<0.) f.x=1.-f.x; f.y=1.-f.y; vec2 k=floor(f*15.99); oC.a=1./255.; oN=vec4(n.xy*.5+.5,(k.x*16.+k.y)/255.,rug); }
}`);
  // ---------- 2. luz: queda macia, luz que envolve a borda, sombra real do recorte de cada corpo ----------
  const POS = `
uniform sampler2D uC,uNn,uD;
uniform vec4 uCam; uniform vec2 uAsp;
vec3 mundo(vec2 s,float d){ float zn=60.,zf=9000.; float w=2.*zf*zn/((zf+zn)-(d*2.-1.)*(zf-zn)); float k=uCam.z/uCam.w; vec2 nd=s*2.-1.;
  return vec3(uCam.x+nd.x*w*uAsp.x/k, uCam.y+(nd.y-uAsp.y)*w/k, uCam.z-w); }
vec3 ray(vec2 s){ return normalize(mundo(s,.9)-vec3(uCam.xy,uCam.z)); }
`;
  const LUZ = `
uniform int uNL; uniform vec4 uLp[${NL}]; uniform vec4 uLc[${NL}]; uniform vec4 uLd[${NL}];
float cone(int i,vec3 L){ vec4 d=uLd[i]; if(d.w>1.) return 1.; return smoothstep(d.w-.02,mix(d.w,1.,.45),dot(-L,d.xyz)); }
`;
  const SOM = `
uniform sampler2D uAt; uniform int uNS; uniform vec4 uSr[${NS}]; uniform vec4 uSu[${NS}]; uniform float uSz[${NS}];
float sombra(vec3 p,vec3 l){ float s=1.;
  for(int i=0;i<uNS;i++){ float z=uSz[i]; float dz=l.z-p.z; if(abs(dz)<1.) continue; float t=(z-p.z)/dz; if(t<=.012||t>=.97) continue;
    vec3 h=mix(p,l,t); vec4 r=uSr[i]; vec2 q=(h.xy-r.xy)/r.zw; if(q.x<0.||q.x>1.||q.y<0.||q.y>1.) continue;
    float bl=clamp(t*distance(p,l)*.022,0.,3.2); vec2 u=vec2(mix(uSu[i].x,uSu[i].z,q.x),mix(uSu[i].w,uSu[i].y,q.y));
    s*=1.-textureLod(uAt,u,bl).a*.92; } return s; }
`;
  // sol: direção até ele, cor, altura média dos prédios do outro lado da rua (recortam a luz) e os cômodos onde ele não entra
  const SOL = `
uniform vec4 uSol; uniform vec3 uSolC; uniform vec2 uInt[4]; uniform int uNI;
uniform vec4 uCasa[4]; uniform vec3 uJan; uniform int uNC; /* prédio aberto: o sol entra pelas janelas da fachada que some. uCasa = x0,x1,y0,y1; uJan = direção até o sol de dentro */
int casaEm(vec3 p){ if(p.z>74.5||p.z<-92.) return -1; for(int i=0;i<uNC;i++) if(p.x>uCasa[i].x&&p.x<uCasa[i].y&&p.y>uCasa[i].z-3.&&p.y<uCasa[i].w) return i; return -1; }
float janela(vec3 p,int i){ vec4 c=uCasa[i]; float k=(75.-p.z)/uJan.z; vec2 h=p.xy+uJan.xy*k-c.xz; if(h.x<0.||h.x>c.y-c.x||floor(h.y/170.)!=floor(max(p.y-c.z,0.)/170.)) return 0.; float vao=floor(h.x/190.); if(h12(vec2(vao,floor(h.y/170.)+c.x*.01))<.18) return 0.; vec2 g=vec2(mod(h.x,190.),mod(h.y,170.)); if(g.x<30.||g.x>160.||g.y<40.||g.y>136.) return 0.; vec2 q=vec2(mod(g.x-30.,32.5),g.y); if((q.x<2.5||q.x>30.)||abs(q.y-104.)<2.5) return 0.; return 1.; }
bool dentro(vec3 p){ if(p.z<-91.) return false; for(int i=0;i<uNI;i++) if(p.x>uInt[i].x&&p.x<uInt[i].y) return true; return false; }
float recorte(vec3 p){ if(uSol.w<=0.) return 1.; float k=(330.-p.z)/max(uSol.z,.05); float y=p.y+uSol.y*k, x=p.x+uSol.x*k; float b=floor(x/150.), h=uSol.w+(h12(vec2(b,3.))-.5)*uSol.w*.45; h+=(h12(vec2(floor(x/37.),9.))>.72?26.:0.); return mix(.16,1.,smoothstep(-5.,7.,y-h)); }
`;
  const TELA = `in vec2 a; out vec2 s; void main(){ s=a; gl_Position=vec4(a*2.-1.,0.,1.); }`;
  const pLuz = prog(TELA, `in vec2 s; out vec4 o; ${POS}${LUZ}${SOM}${RUIDO}${SOL}
uniform vec3 uInC,uInB,uInH; uniform vec3 uAmbC,uAmbB,uHaz; uniform vec4 uNev; uniform float uTime; uniform int uSomL; uniform float uDeg,uTons,uForca;
void main(){
  vec4 c=texture(uC,s); vec4 nn=texture(uNn,s); float d=texture(uD,s).r; vec3 p=mundo(s,d), n, v; bool px=c.a>.5/255.&&c.a<1.5/255.;
  if(px){ float k=floor(nn.z*255.+.5); vec2 f=(vec2(floor(k/16.),mod(k,16.))+.5)/16.; p.xy+=.5-f; vec2 m=nn.xy*2.-1.; n=normalize(vec3(m,sqrt(max(1.-dot(m,m),.02)))); } else n=normalize(nn.xyz*2.-1.);
  v=normalize(vec3(uCam.xy,uCam.z)-p); vec3 alb=pow(c.rgb,vec3(2.2)); if(px) alb=alb*1.18+.011; /* pano preto de verdade ainda devolve um pouco de luz: sem isso a roupa escura vira um buraco recortado */ float em=c.a;
  bool dn=dentro(p); vec3 L=dn?mix(uInB,uInC,n.y*.5+.5):mix(uAmbB,uAmbC,n.y*.5+.5); vec3 esp=vec3(0.), borda=vec3(0.);
  if(!dn && uSolC.r+uSolC.g>.01 && em<1.5/255.){ int ca=casaEm(p); vec3 sd=ca>=0?uJan:uSol.xyz; vec3 pp=vec3(floor(p.xy)+.5,p.z); float sh=ca>=0?janela(pp,ca):recorte(pp); if(sh>.2) sh*=sombra(p+n*1.5,p+sd*900.); float nd=clamp((dot(n,sd)+.2)/1.2,0.,1.); if(ca>=0) nd=max(nd,.5); L+=uSolC*nd*sh;
    if(px) borda+=uSolC*sh*pow(clamp(dot(n.xy,normalize(uSol.xy)),0.,1.),2.)*.55; vec3 h=normalize(uSol.xyz+v); esp+=uSolC*sh*pow(max(dot(n,h),0.),mix(180.,6.,nn.w))*(1.-nn.w)*mix(.2,1.6,1.-nn.w); }
  for(int i=0;i<uNL;i++){ vec3 dl=uLp[i].xyz-p; float D=length(dl), r=uLp[i].w; if(D>r) continue; dl/=D;
    float f=1.-D/r; f*=f; float w=px?.62:.35, nd=clamp((dot(n,dl)+w)/(1.+w),0.,1.); float k=f*cone(i,dl); if(k<.002) continue;
    float sh=(i<uSomL && uLc[i].w>.5)?sombra(p+n*1.5,uLp[i].xyz):1.;
    L+=uLc[i].rgb*k*nd*sh;
    if(px && uLc[i].w<=1.5){ vec2 q=dl.xy/max(length(dl.xy),.01); borda+=uLc[i].rgb*k*sh*pow(clamp(dot(n.xy,q),0.,1.),1.5)*.9; } /* poste e lâmpada também desenham a beirada do corpo: cabeça e ombros pegam a cor da luz de cima */
    if(uLc[i].w>1.5 && p.y>1. && p.z>-60.){ vec2 q=dl.xy/max(length(dl.xy),.01); borda+=uLc[i].rgb*f*sh*pow(clamp(dot(n.xy,q),0.,1.),1.5)*1.5; }
    vec3 h=normalize(dl+v); float ex=mix(180.,6.,nn.w); esp+=uLc[i].rgb*k*sh*pow(max(dot(n,h),0.),ex)*(1.-nn.w)*mix(.2,2.4,1.-nn.w); }
  if(p.y<4.){ float ao=1.; for(int i=0;i<uNS;i++){ vec2 q=(p.xz-vec2(uSr[i].x+uSr[i].z*.5,uSz[i]))/vec2(17.,9.); ao*=1.-.72*exp(-dot(q,q)); } L*=ao; esp*=ao; }
  float lm=max(L.r,max(L.g,L.b)); if(lm>1.1) L*=(1.1+(lm-1.1)/(1.+(lm-1.1)*.9))/lm; // luz forte não estoura a cor do pixel
  if(px){ float h=max(L.r,max(L.g,L.b)); if(h>.9) L*=(.9+(h-.9)*.7)/h; /* clarao mais contido no corpo */ /* luz de pixel art: poucos tons chapados, sem degrade nem brilho liso */
    float y=max(dot(L,vec3(.3,.59,.11)),.004), q=exp2((floor(log2(y)*uDeg+.5))/uDeg); L*=mix(1.,q/y,uForca); esp*=1.-uForca;
    float b=max(borda.r,max(borda.g,borda.b)); borda*=mix(1.,b>.55?min(1.,1.6/b):0.,uForca)*.8; }
  vec3 col=alb*L+esp*.35+(alb*.8+.035)*borda/(1.+.25*max(borda.r,max(borda.g,borda.b)));
  if(px){ float y=pow(max(dot(col,vec3(.3,.59,.11)),1e-5),.4545), q=max(floor(y*uTons+.5),.6)/uTons; col*=mix(1.,pow(q/y,2.2),uForca); } /* a cor final cai numa escala curta de tons, como paleta */
  if(em>1.5/255.) col=mix(col,alb*(em*9.),step(.02,em));
  // vidro e metal liso: clona o recorte de cada corpo, espelhado atras da superficie, em pixel inteiro e linha sim, linha nao
  if(em>2.5/255.&&em<4.5/255.&&n.z>.3){ vec2 g=floor(p.xy)+.5; float vd=em>3.5/255.?1.:0., wz=uCam.z-p.z; vec4 m=vec4(0.); float mz=-9e9;
    for(int i=0;i<uNS;i++){ float dz=uSz[i]-p.z; if(dz<2.||uSz[i]<mz) continue; vec2 h=g+(g-uCam.xy)/wz*dz-vec2(dz*.27,0.); vec4 r=uSr[i]; vec2 q=(h-r.xy)/r.zw; if(q.x<=0.||q.x>=1.||q.y<=0.||q.y>=1.) continue;
      vec4 a=texelFetch(uAt,ivec2(vec2(mix(uSu[i].x,uSu[i].z,q.x),mix(uSu[i].w,uSu[i].y,q.y))*vec2(textureSize(uAt,0))),0); if(a.a>.5){ m=vec4(a.rgb/a.a,1.); mz=uSz[i]; } }
    float li=mod(floor(p.y),3.)<1.?.45:1.; if(m.a>0.) col=mix(col,pow(m.rgb,vec3(2.2))*(L*.9+uAmbC*3.+.05)*mix(alb*3.+.25,vec3(.8,.95,1.1),vd),mix(.34,.62,vd)*li); }
  // névoa de profundidade: quanto mais fundo, mais some na cor do ar
  float z=clamp((-p.z-uNev.x)/uNev.y,0.,1.); float ar=1.-exp(-z*uNev.z); ar*=mix(1.,.75+.5*fbm(vec2(p.x*.004+uTime*.02,p.y*.008)),.6);
  if(d<.99999) col=mix(col,dn?uInH:uHaz,clamp(dn?ar*.4:ar,0.,1.));
  if(any(isnan(col))||any(isinf(col))) col=vec3(0.); o=vec4(min(col,vec3(60.)),1.); }`);
  // ---------- 3. ar iluminado: soma exata da luz ao longo do raio da câmera + névoa rasteira ----------
  const pAr = prog(TELA, `in vec2 s; out vec4 o; ${POS}${LUZ}${SOM}${RUIDO}${SOL}
uniform vec4 uNev; uniform float uTime; uniform vec3 uHaz; uniform int uPas; uniform float uRaio,uCasaAr;
void main(){ float d=texture(uD,s).r; vec3 p=mundo(s,d), c=vec3(uCam.xy,uCam.z), r=p-c; float T=length(r); r/=T; vec3 S=vec3(0.);
  ivec2 bj=ivec2(gl_FragCoord.xy)&3; int bi=bj.x^bj.y; float j=(float(((bi&1)<<3)|((bj.y&1)<<2)|((bi&2))|((bj.y&2)>>1))+.5)/16.;
  for(int i=0;i<uNL;i++){ float m=uLd[i].w>1.?1.:0.; vec3 q=uLp[i].xyz-c; float b=dot(q,r); vec3 x=q-r*b; float h=max(length(x),14.), R=uLp[i].w; if(h>R) continue; float hw=sqrt(R*R-h*h); float a0=max(b-hw,0.), a1=min(b+hw,T); if(a1<=a0) continue;
    if(m<.5){ /* só o trecho do raio que passa dentro do facho: todas as amostras caem na luz, e quem não cruza o facho sai daqui */ vec3 dd=uLd[i].xyz; float cc=max(uLd[i].w-.02,0.); cc*=cc; float rd=dot(r,dd), od=-dot(q,dd), A2=rd*rd-cc, B2=od*rd+cc*b, C2=od*od-cc*dot(q,q); if(A2<-1e-4){ float De=B2*B2-A2*C2; if(De<=0.) continue; De=sqrt(De); float t0=(-B2+De)/A2, t1=(-B2-De)/A2; if(od+rd*(t0+t1)*.5<0.) continue; a0=max(a0,t0); a1=min(a1,t1); if(a1<=a0) continue; } }
    if(m>.5){ float g=(atan((a1-b)/h)-atan((a0-b)/h))/h*smoothstep(0.,1.,1.-h/R); vec3 w=c+r*b; float nz=.55+.9*fbm(w.xy*.011+vec2(uTime*.05,-uTime*.03)+float(i)); S+=uLc[i].rgb*g*nz*.55*uNev.w*(fract(uLc[i].w)>.4?.25:fract(uLc[i].w)>.2?.5:1.); }
    else { vec3 A=vec3(0.); float st=(a1-a0)/float(uPas); for(int k=0;k<uPas;k++){ vec3 w=c+r*(a0+st*(float(k)+j)); vec3 l=uLp[i].xyz-w; float D=length(l); l/=D; float f=max(1.-D/R,0.); float e=f*f*cone(i,l); if(e>.004&&k%2==0&&uLc[i].w>.5) e*=sombra(w,uLp[i].xyz); A+=e*(.5+fbm(w.xy*.014+vec2(uTime*.07,0.))); } S+=uLc[i].rgb*A*st*.0011*uNev.w*(fract(uLc[i].w)>.4?.25:fract(uLc[i].w)>.2?.5:1.); } }
  // raios de sol no ar, recortados pelos mesmos prédios
  if(uSolC.r+uSolC.g>.01){ float ta=max(c.z-140.,0.), tb=min(T,c.z+520.); if(tb>ta){ float st=(tb-ta)/float(uPas), A=0.; for(int k=0;k<uPas;k++){ vec3 w=c+r*(ta+st*(float(k)+j)); int cw=casaEm(w); if(cw>=0||!dentro(w)) A+=(cw>=0?janela(w,cw)*uCasaAr:recorte(w))*(.45+.8*fbm(w.xy*.009+vec2(uTime*.03,-uTime*.015))); } S+=uSolC*A*st*uRaio; } }
  // névoa que rasteja no chão
  float g=exp(-max(p.y,0.)*.03)*fbm(vec2(p.x*.008+uTime*.035,p.z*.01-uTime*.02));
  if(any(isnan(S))||any(isinf(S))) S=vec3(0.); o=vec4(min(S,vec3(20.)),clamp(g*.5*uNev.w,0.,.6)); o=GU(o); }`);
  // ---------- 4. reflexo no molhado (marcha na profundidade) + soma do ar ----------
  const pRef = prog(TELA, `in vec2 s; out vec4 o; ${POS}${RUIDO}
uniform sampler2D uH,uAr; uniform vec3 uHaz; uniform float uTime; uniform int uPasR;
vec3 tela(vec3 p){ float w=uCam.z-p.z,k=uCam.z/uCam.w; return vec3(vec2((p.x-uCam.x)*k/uAsp.x/w,(p.y-uCam.y)*k/w+uAsp.y)*.5+.5,w); }
void main(){ vec3 c=texture(uH,s).rgb; vec4 nn=texture(uNn,s); float d=texture(uD,s).r; vec3 p=mundo(s,d); if(nn.y>.9){ p.xz=floor(p.xz/vec2(1.,5.))*vec2(1.,5.)+vec2(.5,2.5); } // chao molhado: reflexo em blocos de pixel
  if(nn.w<.5 && uPasR>0 && d<.9999){ vec3 n=normalize(nn.xyz*2.-1.), v=normalize(p-vec3(uCam.xy,uCam.z)), r=reflect(v,normalize(mix(vec3(0,1,0),n,.55)));
    float fr=mix(.12,1.,pow(clamp(1.-dot(-v,n),0.,1.),2.)); float t=3.+4.*h12(floor(p.xz)), st=9.; vec3 a=vec3(0.); float ok=0.;
    for(int i=0;i<uPasR;i++){ vec3 q=p+r*t; vec3 e=tela(q); if(e.x<0.||e.x>1.||e.y>1.||e.y<0.) break; float w=uCam.z-mundo(e.xy,texture(uD,e.xy).r).z; if(e.z>w+1. && e.z<w+80.+st){ float b=clamp(t*.012*(.4+nn.w*3.),0.,4.); a=textureLod(uH,e.xy,b).rgb; ok=smoothstep(1.,.86,e.y)*smoothstep(0.,.05,e.x)*smoothstep(1.,.95,e.x); break; } t+=st; st*=1.09; }
    c+=min(a,vec3(6.))*ok*fr*(1.-nn.w*1.6)*1.25; }
  vec2 ez=vec2(textureSize(uAr,0)), eu=s*ez-1., ei=floor(eu), ef=eu-ei; vec3 px3=vec3(ei.x-.5+1./(2.-ef.x),ei.x+2.,ei.x+3.5)/ez.x, py3=vec3(ei.y-.5+1./(2.-ef.y),ei.y+2.,ei.y+3.5)/ez.y, wx=vec3(2.-ef.x,2.,ef.x)*.25, wy=vec3(2.-ef.y,2.,ef.y)*.25; vec4 ar=vec4(0.); for(int a=0;a<3;a++) for(int b=0;b<3;b++) ar+=textureLod(uAr,vec2(px3[a],py3[b]),0.)*wx[a]*wy[b]; /* média de 4x4 pontos, passando macio de um bloco ao vizinho: 4x4 inteiro apaga o pontilhado, a passagem macia apaga o degrau */ vec3 pw=mundo(s,texture(uD,s).r); ar*=mix(1.,.4,smoothstep(-30.,2.,pw.z)*smoothstep(1.,6.,pw.y)); /* o ar na frente do personagem não lava a cor dele */ c=mix(c,uHaz*1.6+ar.rgb*.5,ar.a*.5)+ar.rgb; if(any(isnan(c))||any(isinf(c))) c=vec3(0.); o=vec4(min(c,vec3(60.)),1.); }`);
  // ---------- 5. partículas: chuva, brasa, poeira, sangue, faísca ----------
  const pPar = prog(`in vec2 a; in vec4 b; in vec4 c; in vec4 e; out vec4 co; out vec2 q; ${PROJ}${LUZ}
void main(){ q=a*2.-1.; vec3 p=b.xyz; vec2 d=e.xy; float L=length(d); vec2 t=L>.01?d/L:vec2(0,1), n=vec2(t.y,-t.x); p.xy+=n*(a.x-.5)*b.w+t*(a.y-.5)*(b.w+L);
  vec3 l=vec3(1.); if(e.w>.5){ l=vec3(.05,.07,.1); for(int i=0;i<uNL;i++){ vec3 dl=uLp[i].xyz-b.xyz; float D=length(dl); float f=max(1.-D/uLp[i].w,0.); l+=uLc[i].rgb*f*f*cone(i,dl/D); } }
  co=vec4(c.rgb*l,c.a); gl_Position=proj(p); }`,
  `in vec4 co; in vec2 q; out vec4 o; void main(){ o=vec4(co.rgb*co.a,co.a); }`);
  // 5b. fumaça, vapor e spray: nuvem em pixel, com a borda comida por ruído e a luz calculada ponto a ponto (o farol desenha dentro dela)
  const pFum = prog(`in vec2 a; in vec4 b; in vec4 c; in vec4 e; out vec4 co; out vec3 w; out vec3 q; ${PROJ}
void main(){ vec2 k=a*2.-1.; vec3 p=b.xyz; p.xy+=k*b.w; w=p; q=vec3(k*b.w,e.z); co=vec4(c.rgb,c.a); gl_Position=proj(p); q.z+=step(.5,e.w)*1000.; }`,
  `in vec4 co; in vec3 w; in vec3 q; out vec4 o; uniform float uTime; ${POS}${RUIDO}${LUZ}
void main(){ float so=step(900.,q.z), sm=q.z-so*1000.; vec2 g=floor(q.xy/1.35)*1.35; vec2 u=g/max(sm,1.);
  float n=fbm(u*1.5+vec2(sm*.01+floor(w.z)*3.7,uTime*.16)), d=length(u)+(n-.5)*1.15; float al=smoothstep(.95,.05,d); vec2 st=gl_FragCoord.xy/vec2(textureSize(uD,0)); float dd=texture(uD,st).r; if(dd<gl_FragCoord.z) discard; if(dd<.99999) al*=smoothstep(0.,110.,w.z-mundo(st,dd).z); /* a névoa some aos poucos onde encosta no chão e na parede, sem linha */ al=floor(al*7.+.5+(h12(g+3.)-.5)*.35)/7.*co.a; if(al<.01) discard;
  vec3 l=vec3(.045,.06,.085); vec3 P=vec3(w.xy-q.xy+g,w.z); for(int i=0;i<uNL;i++){ vec3 dl=uLp[i].xyz-P; float D=length(dl); float f=1.-D/uLp[i].w; if(f<=0.) continue; l+=uLc[i].rgb*f*f*cone(i,dl/D)*(.55+n*.7); }
  o=vec4(co.rgb*mix(vec3(1.),l,so)*al,al); }`);
  // ---------- 6. brilho ----------
  const pDes = prog(TELA, `in vec2 s; out vec4 o; uniform sampler2D uH; uniform vec4 uP; void main(){ vec2 e=uP.xy; vec3 c=texture(uH,s+e*vec2(-1,-1)).rgb+texture(uH,s+e*vec2(1,-1)).rgb+texture(uH,s+e*vec2(-1,1)).rgb+texture(uH,s+e*vec2(1,1)).rgb; c*=.25; if(uP.z>0.){ float l=max(c.r,max(c.g,c.b)); c*=max(l-uP.z,0.)/max(l,1e-3); c=min(c,vec3(14.)); } o=vec4(c,1.); }`);
  const pSob = prog(TELA, `in vec2 s; out vec4 o; uniform sampler2D uH; uniform vec4 uP; void main(){ vec2 e=uP.xy; vec3 c=texture(uH,s).rgb*4.; c+=(texture(uH,s+vec2(e.x,0)).rgb+texture(uH,s-vec2(e.x,0)).rgb+texture(uH,s+vec2(0,e.y)).rgb+texture(uH,s-vec2(0,e.y)).rgb)*2.; c+=texture(uH,s+e).rgb+texture(uH,s-e).rgb+texture(uH,s+vec2(e.x,-e.y)).rgb+texture(uH,s+vec2(-e.x,e.y)).rgb; o=vec4(c/16.*uP.z,1.); }`);
  // ---------- 7. final: foco, curva de filme, cor, vinheta, grão ----------
  const pFim = prog(TELA, `in vec2 s; out vec4 o; ${POS}${RUIDO}
uniform sampler2D uH,uB; uniform float uTime; uniform vec4 uF; uniform vec3 uTom; uniform vec3 uFoco; uniform float uSat; uniform int uFo;
vec3 filme(vec3 x){ x*=uF.x; return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
// a passagem do foco para o desfoque é longa e curva: começa em zero e não desenha linha no chão nem na parede
float perto(float z){ return smoothstep(0.,1.,(z-uFoco.x)/280.); }
void main(){ float d=texture(uD,s).r; float z=mundo(s,d).z; float ne=perto(z), co=smoothstep(0.,1.,(-z-uFoco.y)/uFoco.z)*2.6; if(uFo==0) co=max(co,ne*4.2);
  vec3 c=textureLod(uH,s,co).rgb; if(co>.4){ vec2 e=exp2(co)*.7/vec2(textureSize(uH,0)); 
    if(ne>.01) c=(c+textureLod(uH,s+e,co).rgb+textureLod(uH,s-e,co).rgb+textureLod(uH,s+vec2(e.x,-e.y),co).rgb+textureLod(uH,s+vec2(-e.x,e.y),co).rgb)/5.;
    else { /* fundo distante: só junta amostra que também é fundo. Antes a lanterna e o corpo da frente vazavam para o céu num quadrado claro */
      e=exp2(co)*1.15/vec2(textureSize(uH,0)); float lm=max(co-1.4,0.), wt=.001; vec3 so=vec3(0.); for(int i=0;i<9;i++){ float an=float(i)*2.4, ra=sqrt((float(i)+.1)/9.); vec2 q=s+vec2(cos(an),sin(an))*ra*e; vec3 a=textureLod(uH,q,lm).rgb; float w=1.-smoothstep(40.,120.,mundo(q,texture(uD,q).r).z-z); w/=1.+2.*dot(a,vec3(.3,.59,.11)); so+=a*w; wt+=w; } c=mix(textureLod(uH,s,0.).rgb,so/wt,smoothstep(.02,.3,wt)); } }
  if(uFo==0&&ne>.01){ float lp=dot(c,vec3(.3,.59,.11)); c*=mix(1.,min(1.,.022/max(lp,.001)),ne); } /* sem o disco, o poste da frente pegava a lâmpada de trás na média */
  // desfoque de lente do que está perto demais: soma num disco a cor do que está perto, separada da cor do fundo. A borda abre aos poucos até sumir, sem degrau
  if(uFo>0){ float per=ne; for(int i=0;i<8;i++){ float an=float(i)*.785, ra=i%2==0?.034:.017; vec2 q=s+vec2(cos(an)/uAsp.x,sin(an))*ra; per=max(per,perto(mundo(q,texture(uD,q).r).z)); }
    if(per>.02){ int n=uFo*5; vec3 cp=vec3(0.), cf=vec3(0.); float wp=0., wf=0., to=0.; for(int i=0;i<n;i++){ float k=(float(i)+.5)/float(n), ra=.036*sqrt(k), an=float(i)*2.39996, w=1.-k*.5; vec2 q=s+vec2(cos(an)/uAsp.x,sin(an))*ra; float p=perto(mundo(q,texture(uD,q).r).z); vec3 a=textureLod(uH,q,2.6).rgb; w/=1.+4.*max(0.,dot(a,vec3(.3,.59,.11))-.35); /* lâmpada estourada atrás não pinta de branco o poste da frente */ cp+=a*w*p; wp+=w*p; cf+=a*w*(1.-p); wf+=w*(1.-p); to+=w; }
      float al=smoothstep(0.,1.,wp/to); vec3 tr=ne>.01&&wf>.01?mix(c,cf/wf,ne):c; if(wp>.001) c=mix(tr,cp/wp,al); } }
  { float ca=texture(uC,s).a; if(ca>.5/255.&&ca<1.5/255.){ // corpo: recebe a cor do ar e do fundo onde está. A luz de trás dobra na borda, o preto da roupa pega o tom do lugar
    vec3 en=textureLod(uH,s,5.).rgb*.6+textureLod(uH,s+vec2(0.,.03),6.).rgb*.4; float fo=0.; vec3 tr=vec3(0.); vec2 e=vec2(1.)/uAsp.x*.0035; e.y=.0035; for(int i=0;i<8;i++){ float an=float(i)*.785; vec2 q=s+vec2(cos(an),sin(an))*e*(i%2==0?1.:1.9); float k=texture(uC,q).a; if(k<.5/255.||k>1.5/255.){ fo+=1.; tr+=min(textureLod(uH,q,2.).rgb,vec3(1.4)); } }
    float le=max(dot(en,vec3(.3,.59,.11)),.003); vec3 tom=clamp(en/le,vec3(.45),vec3(1.8)); float lc=dot(c,vec3(.3,.59,.11)); c=mix(c,lc*tom,.34)+min(en,vec3(.5))*.085; if(fo>0.) c=mix(c,tr/fo,min(.2,fo*.03)); } }
  c+=texture(uB,s).rgb*uF.y*(1.-.85*ne); c=filme(c); float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,1.06*uSat); c=mix(c*mix(vec3(.93,1.,1.06),vec3(1.05,1.,.93),smoothstep(.05,.6,l)),c,.35)*uTom;
  c=pow(c,vec3(1./2.2)); vec2 q=s-.5; c*=1.-smoothstep(.28,.95,length(q*vec2(1.,.92)))*uF.z; c+=(h12(gl_FragCoord.xy+fract(uTime*7.)*91.)-.5)*.028; o=vec4(c*uF.w,1.); }`);
  // ---------- desenho leve: todo celular no automático (níveis 2 a 5 de leve.js, fora do computador) e placa que não pinta em ponto flutuante ----------
  // O mesmo cenário em menos trabalho: as peças vão agrupadas por imagem, da frente para o fundo (o que fica tapado não é pintado), a luz é calculada
  // em um quarto dos pontos e a conta final cai direto na tela, sem as passadas de reflexo, foco, grão e as cópias da imagem inteira.
  // Os programas só são montados no primeiro uso. Entra e sai por Q.simples; quem chama MOTOR.desenha não percebe diferença.
  const NPL = 1024, CP = 7, pi = new Float32Array(NPL * CP * 4); let LV = null, tPl = null;
  const TOM = `uniform vec4 uF; uniform vec3 uTom; vec3 filme(vec3 x){ x*=uF.x; return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }`;
  const levePr = () => LV || (LV = {
    geo: prog(`in vec2 a; uniform int uB; uniform highp sampler2D uI; out vec2 uv; out vec3 wp; flat out vec4 fC,fM,fP; flat out vec3 fN;${PROJ}
void main(){ int r=uB+gl_InstanceID; vec4 o=texelFetch(uI,ivec2(0,r),0),u=texelFetch(uI,ivec2(1,r),0),w=texelFetch(uI,ivec2(2,r),0),v=texelFetch(uI,ivec2(3,r),0),n=texelFetch(uI,ivec2(5,r),0);
  fC=texelFetch(uI,ivec2(4,r),0); fP=texelFetch(uI,ivec2(6,r),0); fN=n.xyz; fM=vec4(o.w,u.w,w.w,n.w); wp=o.xyz+u.xyz*a.x+w.xyz*a.y; uv=vec2(mix(v.x,v.z,a.x),mix(v.w,v.y,a.y)); gl_Position=proj(wp); }`,
    `in vec2 uv; in vec3 wp; flat in vec4 fC,fM,fP; flat in vec3 fN; uniform sampler2D uT,uN; layout(location=0) out vec4 oC; layout(location=1) out vec4 oN;${RUIDO}
void main(){ vec2 gx=dFdx(uv),gy=dFdy(uv),ts=vec2(textureSize(uT,0)),p=uv*ts,f=(abs(gx)+abs(gy))*ts,e=floor(p+.5); vec3 n=fN; vec4 c; float em=fC.w,q=1.;
  if(fM.x>1.5){ float po=smoothstep(fP.x,fP.x+.16,vn(floor(wp.xz)*vec2(.018,.045)+fP.y)*.8+.1)*abs(fP.w); c=vec4(textureGrad(uT,uv,gx,gy).rgb*mix(1.,.6,po),1.); n=vec3(0.,1.,0.); }
  else { c=textureLod(uT,(e+clamp((p-e)/max(f,1e-4),-.5,.5))/ts,0.); if(fM.y<.5){ if(c.a<.5) discard; c.rgb/=c.a; }
    if(fM.x>.5){ vec4 m=texelFetch(uN,ivec2(p),0); int co=int(fM.z+.5); if(co>0){ int k=int(floor(m.a*5.1+.5)); if(k<1||(co&(1<<(k-1)))!=0) discard; } else if(abs(m.a-.5)<.02) em=.22; m.xyz=m.xyz*2.-1.; n=normalize(vec3(m.xy*vec2(fM.w,abs(fM.w)),max(m.z,.15))); q=0.; } }
  oC=vec4(c.rgb*fC.rgb,em); oN=vec4(n*.5+.5,q); }`),
    luz: prog(TELA, `in vec2 s; out vec4 o; ${POS}${LUZ}${RUIDO}${SOL}
uniform int uNS; uniform vec4 uSr[${NS}]; uniform float uSz[${NS}]; uniform vec3 uInC,uInB,uAmbC,uAmbB; uniform vec4 uNev;
void main(){ float d=texture(uD,s).r; vec4 nn=texture(uNn,s); vec3 p=mundo(s,d),n=normalize(nn.xyz*2.-1.); bool px=nn.a<.5,dn=dentro(p); vec3 L=dn?mix(uInB,uInC,n.y*.5+.5):mix(uAmbB,uAmbC,n.y*.5+.5),B=vec3(0.);
  if(!dn&&uSolC.r+uSolC.g>.01){ float sh=recorte(p); L+=uSolC*clamp((dot(n,uSol.xyz)+.2)/1.2,0.,1.)*sh; if(px) B+=uSolC*sh*pow(clamp(dot(n.xy,normalize(uSol.xy)),0.,1.),2.)*.4; }
  for(int i=0;i<uNL;i++){ vec3 dl=uLp[i].xyz-p; float D=length(dl),r=uLp[i].w; if(D>r) continue; dl/=D; float f=1.-D/r; f*=f; float k=f*cone(i,dl); L+=uLc[i].rgb*k*clamp((dot(n,dl)+.35)/1.35,0.,1.); if(px&&uLc[i].w>1.5) B+=uLc[i].rgb*f*clamp(dot(n.xy,dl.xy),0.,1.); }
  if(p.y<4.){ float ao=1.; for(int i=0;i<uNS;i++){ vec2 q=(p.xz-vec2(uSr[i].x+uSr[i].z*.5,uSz[i]))/vec2(17.,9.); ao*=1.-.72*exp(-dot(q,q)); } L*=ao; }
  float m=max(L.r,max(L.g,L.b)); if(m>1.1) L*=(1.1+(m-1.1)/(1.+(m-1.1)*.9))/m; if(px){ m=max(L.r,max(L.g,L.b)); if(m>.7) L*=(.7+(m-.7)*.55)/m; } L+=min(B,vec3(1.));
  float z=clamp((-p.z-uNev.x)/uNev.y,0.,1.),ar=d<.99999?(1.-exp(-z*uNev.z))*.93:0.; o=vec4(min(L,vec3(20.)),clamp(dn?ar*.4:ar,0.,1.)); o=GU(o); }`),
    bri: prog(TELA, `in vec2 s; out vec4 o; uniform sampler2D uC,uL; uniform vec4 uP; vec3 le(vec2 q){ vec4 c=texture(uC,q); c.rgb*=c.rgb; vec3 x=c.a>.02?c.rgb*c.a*9.:c.rgb*UL(texture(uL,q)).rgb; float l=max(x.r,max(x.g,x.b)); return min(x*max(l-.8,0.)/max(l,1e-3),vec3(14.)); }
void main(){ vec2 e=uP.xy; o=vec4((le(s-e)+le(s+e)+le(s+vec2(e.x,-e.y))+le(s+vec2(-e.x,e.y)))*.25,1.); o=BG(o); }`),
    fim: prog(TELA, `in vec2 s; out vec4 o; ${POS} uniform sampler2D uL,uAr,uB; uniform vec3 uHaz; uniform float uSat; ${TOM}
void main(){ vec4 c=texture(uC,s),l=UL(texture(uL,s)),a=UL(texture(uAr,s)); vec3 k=c.rgb*c.rgb; k=c.a>.02?k*c.a*9.:k*l.rgb; k=mix(k,uHaz,l.a); vec3 p=mundo(s,texture(uD,s).r); a*=mix(1.,.4,smoothstep(-30.,2.,p.z)*smoothstep(1.,6.,p.y)); k=mix(k,uHaz*1.6+a.rgb*.5,a.a*.5)+a.rgb;
  k=filme(k+BL(texture(uB,s).rgb)*uF.y); float y=dot(k,vec3(.3,.59,.11)); k=mix(vec3(y),k,1.06*uSat); k=mix(k*mix(vec3(.93,1.,1.06),vec3(1.05,1.,.93),smoothstep(.05,.6,y)),k,.35)*uTom; k=sqrt(max(k,vec3(0.))); vec2 q=s-.5; k*=1.-smoothstep(.28,.95,length(q*vec2(1.,.92)))*uF.z; o=vec4(k*uF.w,1.); }`),
    // tira o pontilhado do ar ainda na folha pequena: na tela basta uma leitura
    lisa: prog(TELA, `in vec2 s; out vec4 o; uniform sampler2D uH; void main(){ vec2 z=vec2(textureSize(uH,0)),e=floor(s*z); o=(textureLod(uH,e/z,0.)+textureLod(uH,(e+vec2(2.,0.))/z,0.)+textureLod(uH,(e+vec2(0.,2.))/z,0.)+textureLod(uH,(e+2.)/z,0.))*.25; }`),
    par: prog(pPar.v, `in vec4 co; in vec2 q; out vec4 o; uniform highp sampler2D uD; ${TOM} void main(){ if(texelFetch(uD,ivec2(gl_FragCoord.xy),0).r<gl_FragCoord.z) discard; o=vec4(sqrt(filme(co.rgb*co.a)*uTom)*uF.w,co.a); }`),
    fum: prog(`in vec2 a; in vec4 b; in vec4 c; in vec4 e; out vec4 co; out vec3 q; ${PROJ}${LUZ}
void main(){ vec2 k=a*2.-1.; vec3 p=b.xyz; p.xy+=k*b.w; q=vec3(k*b.w,b.w); vec3 l=vec3(1.); if(e.w>.5){ l=vec3(.045,.06,.085); for(int i=0;i<uNL;i++){ vec3 dl=uLp[i].xyz-p; float D=length(dl),f=max(1.-D/uLp[i].w,0.); l+=uLc[i].rgb*f*f*cone(i,dl/D)*.9; } } co=vec4(c.rgb*l,c.a); gl_Position=proj(p); }`,
    `in vec4 co; in vec3 q; out vec4 o; uniform highp sampler2D uD; uniform float uTime; ${RUIDO}${TOM}
void main(){ if(texelFetch(uD,ivec2(gl_FragCoord.xy),0).r<gl_FragCoord.z) discard; vec2 u=floor(q.xy/1.35)*1.35/max(q.z,1.); float d=length(u)+(vn(u*2.2+vec2(q.z*.01,uTime*.16))-.5)*.9,al=floor(smoothstep(.95,.05,d)*7.+.5)/7.*co.a; if(al<.01) discard; o=vec4(sqrt(filme(co.rgb*al)*uTom)*uF.w,al); }`)
  });
  /** agrupa as peças por imagem e escreve uma linha por peça na textura de dados. Devolve [[imagem, relevo, primeira, quantas]] */
  const chaveZ = (o) => o.o[2] + (o.u[2] + o.w[2]) * .5;
  function agrupa(L) {
    const n = L.length, zs = new Float32Array(n), ord = new Array(n); for (let i = 0; i < n; i++) { zs[i] = chaveZ(L[i]); ord[i] = i; } ord.sort((a, b) => zs[b] - zs[a] || a - b);
    const gs = new Map(); let za = NaN, r = 0;
    for (const i of ord) { const o = L[i]; r = zs[i] === za ? r + 1 : 0; za = zs[i]; o._r = r; /* na mesma profundidade vale quem foi pedido primeiro, como no desenho completo */ const k = o.nor || o.tex; let g = gs.get(k); if (!g) gs.set(k, g = [o.tex, o.nor, []]); g[2].push(o); }
    let k = 0; const R = [];
    for (const [t, nor, l] of gs.values()) { const i0 = k, kv = t.kv || 1; for (const o of l) { if (k >= NPL) break; const j = k++ * CP * 4, a = o.o, u = o.u, w = o.w, v = o.uv, c = o.cor, m = o.n, p = o.piso;
      pi[j] = a[0]; pi[j + 1] = a[1]; pi[j + 2] = a[2] - o._r * .003; pi[j + 3] = p ? 2 : nor ? 1 : 0; pi[j + 4] = u[0]; pi[j + 5] = u[1]; pi[j + 6] = u[2]; pi[j + 7] = o.cheio ? 1 : 0; pi[j + 8] = w[0]; pi[j + 9] = w[1]; pi[j + 10] = w[2]; pi[j + 11] = o.corta || 0;
      if (v) { pi[j + 12] = v[0]; pi[j + 13] = v[1] * kv; pi[j + 14] = v[2]; pi[j + 15] = v[3] * kv; } else { pi[j + 12] = pi[j + 13] = 0; pi[j + 14] = 1; pi[j + 15] = kv; }
      if (c) { pi[j + 16] = c[0]; pi[j + 17] = c[1]; pi[j + 18] = c[2]; pi[j + 19] = c[3] || 0; } else { pi[j + 16] = pi[j + 17] = pi[j + 18] = 1; pi[j + 19] = 0; }
      if (m) { pi[j + 20] = m[0]; pi[j + 21] = m[1]; pi[j + 22] = m[2]; } else { pi[j + 20] = pi[j + 21] = 0; pi[j + 22] = 1; } pi[j + 23] = (o.vira ? -1 : 1) * (o.achata == null ? 1 : Math.max(.001, o.achata)); if (p) { pi[j + 24] = p[0]; pi[j + 25] = p[1]; pi[j + 26] = p[2]; pi[j + 27] = p[3]; } else pi[j + 24] = pi[j + 25] = pi[j + 26] = pi[j + 27] = 0; }
      if (k > i0) R.push([t, nor, i0, k - i0]); }
    if (!tPl) { tPl = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tPl); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, CP, NPL); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); }
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tPl); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); if (k) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, CP, k, gl.RGBA, gl.FLOAT, pi, 0); return R;
  }
  /** x = o que desenha() já preparou: câmera, luzes, sol */
  function desenhaLeve(c, { cam, asp, q, base, solar, luz, cs }) {
    const l = levePr(), cor0 = [gl.COLOR_ATTACHMENT0], vai = (a) => { gl.bindFramebuffer(gl.FRAMEBUFFER, a.f); gl.viewport(0, 0, a.w, a.h); gl.invalidateFramebuffer(gl.FRAMEBUFFER, cor0); /* vai ser pintado inteiro: a placa não precisa trazer o que havia */ }, nev = [c.ar.z0, c.ar.z1, c.ar.k, c.ar.d];
    // peças
    const R = agrupa(c.planos); gl.useProgram(l.geo.p); v4(l.geo, "uCam", cam); v2(l.geo, "uAsp", asp); liga(l.geo, "uI", tPl, 2); let un = null;
    gl.bindFramebuffer(gl.FRAMEBUFFER, F.g.f); gl.viewport(0, 0, W, H); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    for (const [t, nor, i, n] of R) { liga(l.geo, "uT", t.t, 0); const k = nor ? nor.t : un || t.t; if (nor || !un) { liga(l.geo, "uN", k, 1); un = k; } i1(l.geo, "uB", i); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); }
    gl.disable(gl.DEPTH_TEST);
    // luz em um quarto dos pontos, ar em um dezesseis avos
    vai(F.l); base(l.luz); luz(l.luz); solar(l.luz); i1(l.luz, "uNS", cs.length); v3(l.luz, "uAmbC", c.ar.ceu); v3(l.luz, "uAmbB", c.ar.chao); v4(l.luz, "uNev", nev); q();
    vai(F.a); base(pAr); luz(pAr); solar(pAr); v4(pAr, "uNev", nev); v3(pAr, "uHaz", c.ar.cor); i1(pAr, "uPas", Q.pasAr); q();
    vai(F.a2); gl.useProgram(l.lisa.p); liga(l.lisa, "uH", F.a.t[0], 0); q();
    // brilho em três tamanhos
    const B = F.b; vai(B[0]); gl.useProgram(l.bri.p); liga(l.bri, "uC", F.g.t[0], 0); liga(l.bri, "uL", F.l.t[0], 3); v4(l.bri, "uP", [1 / W, 1 / H, 0, 0]); q();
    gl.useProgram(pDes.p); for (let i = 1; i < B.length; i++) { vai(B[i]); liga(pDes, "uH", B[i - 1].t[0], 0); v4(pDes, "uP", [.5 / B[i - 1].w, .5 / B[i - 1].h, 0, 0]); q(); }
    gl.useProgram(pSob.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); for (let i = B.length - 1; i > 0; i--) { const b = B[i - 1], e = B[i]; gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, b.w, b.h); liga(pSob, "uH", e.t[0], 0); v4(pSob, "uP", [1 / e.w, 1 / e.h, 1.1, 0]); q(); } gl.disable(gl.BLEND);
    // conta final, já na tela
    const uF = [c.exp || 1, (c.bri || .16) * 1.5, c.vin == null ? .85 : c.vin, 1 - (c.preto || 0)], tom = c.tom || [1, 1, 1]; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H);
    base(l.fim); liga(l.fim, "uL", F.l.t[0], 3); liga(l.fim, "uAr", F.a2.t[0], 4); liga(l.fim, "uB", B[0].t[0], 5); v3(l.fim, "uHaz", (c.dentro || []).some((d) => cam[0] > d[0] && cam[0] < d[1]) ? (c.arDentro || c.ar).cor : c.ar.cor); f1(l.fim, "uSat", c.sat == null ? 1 : c.sat); v4(l.fim, "uF", uF); v3(l.fim, "uTom", tom); q();
    // fumaça e partículas por cima, conferindo a profundidade na mão
    const [n, nf] = graos(c); if (n) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const pr = (p) => { gl.useProgram(p.p); v4(p, "uCam", cam); v2(p, "uAsp", asp); f1(p, "uTime", (c.t || 0) % 1000); luz(p); liga(p, "uD", F.g.t[2], 2); v4(p, "uF", uF); v3(p, "uTom", tom); }; if (nf) { pr(l.fum); pontosDe(vf, 0, nf); } if (n > nf) { pr(l.par); pontosDe(vp, nf, n - nf); } gl.disable(gl.BLEND); gl.bindVertexArray(vq); }
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, null);
  }
  // ---------- buffers ----------
  const NP = 2200, pd = new Float32Array(NP * 12); let vq, bq, vp, bp, vf;
  function monta() {
  vq = gl.createVertexArray(); gl.bindVertexArray(vq); bq = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bq); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  vp = gl.createVertexArray(); gl.bindVertexArray(vp); gl.bindBuffer(gl.ARRAY_BUFFER, bq); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  bp = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bp); gl.bufferData(gl.ARRAY_BUFFER, pd.byteLength, gl.DYNAMIC_DRAW);
  const grao = () => { gl.bindBuffer(gl.ARRAY_BUFFER, bp); for (let l = 1; l < 4; l++) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 48, (l - 1) * 16); gl.vertexAttribDivisor(l, 1); } }; grao();
  vf = gl.createVertexArray(); gl.bindVertexArray(vf); gl.bindBuffer(gl.ARRAY_BUFFER, bq); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); grao();
  gl.bindVertexArray(vq);
  }
  monta();
  let W = 0, H = 0, F = {}, Q = { esc: 1, som: 6, pasAr: 10, pasR: 26, ar: 2, nl: NL, nuv: 260, fo: 8, fino: 1 }, f11 = !!gl.getExtension("EXT_color_buffer_float");
  function alvo(w, h, fmt, mip, prof) {
    const t = fmt.map((f) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texStorage2D(gl.TEXTURE_2D, mip ? 5 : 1, f, w, h); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f === gl.DEPTH_COMPONENT24 || prof && !mip ? gl.NEAREST : mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f === gl.DEPTH_COMPONENT24 || prof && !mip ? gl.NEAREST : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return x; });
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); const at = [];
    t.forEach((x, i) => { if (fmt[i] === gl.DEPTH_COMPONENT24) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, x, 0); else { gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + at.length, gl.TEXTURE_2D, x, 0); at.push(gl.COLOR_ATTACHMENT0 + at.length); } });
    gl.drawBuffers(at); const st = gl.checkFramebufferStatus(gl.FRAMEBUFFER); if (st !== gl.FRAMEBUFFER_COMPLETE) throw new Error("buffer " + st);
    return { f, t, w, h };
  }
  function some(o) { if (o) { gl.deleteFramebuffer(o.f); o.t.forEach((t) => gl.deleteTexture(t)); } }
  let cw = 0, ch = 0, cAte = 0; const olhaTela = new ResizeObserver(() => { cAte = 0; }); olhaTela.observe(cv); addEventListener("resize", () => { cAte = 0; }); // medir a tela só quando ela muda
  function tamanho(fixo) {
    const dpr = Math.min(devicePixelRatio || 1, 2), ag = performance.now(); if (ag > cAte) { cw = cv.clientWidth || innerWidth; ch = cv.clientHeight || innerHeight; cAte = ag + 2000; }
    const a = fixo ? fixo[0] : cw * dpr, b = fixo ? fixo[1] : ch * dpr, k = fixo ? 1 : Math.min(1, 1080 / b) * Q.esc, w = Math.max(320, Math.round(a * k)), h = Math.max(180, Math.round(b * k));
    if (w === W && h === H) return; W = w; H = h; cv.width = w; cv.height = h;
    for (const k2 in F) Array.isArray(F[k2]) ? F[k2].forEach(some) : some(F[k2]);
    const M = fl ? gl.RGBA16F : gl.RGBA8, X = !fl ? gl.RGBA8 : Q.fino || !f11 ? gl.RGBA16F : gl.R11F_G11F_B10F; const g = alvo(w, h, [gl.RGBA8, gl.RGBA8, gl.DEPTH_COMPONENT24], 0, 1), ar = alvo(Math.ceil(w / Q.ar), Math.ceil(h / Q.ar), [M]);
    if (Q.simples) { F = { g, a: ar, a2: alvo(ar.w, ar.h, [M]), l: alvo(w + 1 >> 1, h + 1 >> 1, [M]), b: [4, 8, 16].map((d) => alvo(Math.ceil(w / d), Math.ceil(h / d), [X])) }; return; }
    F = { g, h: alvo(w, h, [X], 1), r: alvo(w, h, [X], 1), a: ar, b: [] };
    // partículas usam a profundidade da cena
    gl.bindFramebuffer(gl.FRAMEBUFFER, F.r.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, F.g.t[2], 0);
    let x = w, y = h; for (let i = 0; i < 6; i++) { x = Math.max(2, x >> 1); y = Math.max(2, y >> 1); F.b.push(alvo(x, y, [X])); }
  }
  // toda textura fica anotada com a origem (endereço da imagem ou o canvas), para subir de novo se a placa de vídeo cair
  let TEX = [], limpaEm = 1500; const REF = window.WeakRef ? (T) => new WeakRef(T) : (T) => ({ deref: () => T });
  function textura(img, o = {}) {
    const u = img._de, T = { t: null, w: img.width, h: img.height, de: typeof u === "string" && !/^(blob|data):/.test(u) ? u : img, o }; envia(T, img);
    TEX.push(REF(T)); if (TEX.length > limpaEm) { TEX = TEX.filter((r) => r.deref()); limpaEm = TEX.length + 1500; } return T;
  }
  function envia(T, img) {
    const o = T.o, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); if (o.mip) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, o.mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const an = gl.getExtension("EXT_texture_filter_anisotropic"); if (o.rep && an) gl.texParameteri(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    const r = o.rep ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, r); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, r);
    T.t = t;
  }
  function atualiza(T, fonte) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, fonte); }
  // valor igual ao do desenho anterior não é mandado de novo: num quadro cheio isso corta mais da metade das chamadas à placa de vídeo
  const mudou = (p, n, v) => { if (p.u[n] === undefined) return false; if (typeof v === "number") { if (p.c[n] === v) return false; p.c[n] = v; return true; } const N = v.length; if (N > 4) return true; const c = p.c[n]; if (!c) { p.c[n] = Array.from(v); return true; } let d = false; for (let i = 0; i < N; i++) if (c[i] !== v[i]) { c[i] = v[i]; d = true; } return d; };
  const liga = (p, n, t, i) => { if (p.u[n] === undefined) return; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); if (mudou(p, n, i)) gl.uniform1i(p.u[n], i); };
  const f1 = (p, n, v) => mudou(p, n, v) && gl.uniform1f(p.u[n], v), i1 = (p, n, v) => mudou(p, n, v) && gl.uniform1i(p.u[n], v), v2 = (p, n, v) => mudou(p, n, v) && gl.uniform2fv(p.u[n], v), v3 = (p, n, v) => mudou(p, n, v) && gl.uniform3fv(p.u[n], v), v4 = (p, n, v) => mudou(p, n, v) && gl.uniform4fv(p.u[n], v);
  const Lp = new Float32Array(NL * 4), Lc = new Float32Array(NL * 4), Ld = new Float32Array(NL * 4), Sr = new Float32Array(NS * 4), Su = new Float32Array(NS * 4), Sz = new Float32Array(NS);
  /** manda fumaça e partículas para a placa, fumaça primeiro. Devolve [quantas, quantas são fumaça] */
  function graos(c) {
    const P = c.part.some((p) => p.nuv) ? c.part.filter((p) => p.nuv).sort((a, b) => a.z - b.z).slice(-Q.nuv).concat(c.part.filter((p) => !p.nuv)) : c.part, n = Math.min(P.length, NP); let nf = 0; while (nf < n && P[nf].nuv) nf++; if (!n) return [0, 0];
    for (let i = 0; i < n; i++) { const p = P[i], k = i * 12; pd[k] = p.x; pd[k + 1] = p.y; pd[k + 2] = p.z; pd[k + 3] = p.s; pd[k + 4] = p.c[0]; pd[k + 5] = p.c[1]; pd[k + 6] = p.c[2]; pd[k + 7] = p.a; pd[k + 8] = p.dx || 0; pd[k + 9] = p.dy || 0; pd[k + 10] = p.nuv ? p.s : 0; pd[k + 11] = p.luz ? 1 : 0; }
    gl.bindVertexArray(vp); gl.bindBuffer(gl.ARRAY_BUFFER, bp); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pd, 0, n * 12); return [n, nf];
  }
  const pontosDe = (vao, i0, k) => { gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, bp); for (let l = 1; l < 4; l++) gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 48, i0 * 48 + (l - 1) * 16); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, k); };
  // c = { cam:{x,y,d,mh,sh}, planos:[], luzes:[], corpos:[], part:[], ar:{}, atlas, t, preto }
  function desenha(c) {
    if (fora || gl.isContextLost()) { if (!fora) caiu(); return; }
    tamanho(c.tam); const cam = [c.cam.x, c.cam.y, c.cam.d, c.cam.mh], asp = [W / H, c.cam.sh], q = () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    const base = (p) => { gl.useProgram(p.p); v4(p, "uCam", cam); v2(p, "uAsp", asp); f1(p, "uTime", c.t % 1000); liga(p, "uC", F.g.t[0], 0); liga(p, "uNn", F.g.t[1], 1); liga(p, "uD", F.g.t[2], 2); };
    gl.bindVertexArray(vq); gl.disable(gl.BLEND);
    // luzes: as que fazem sombra primeiro
    const ls = c.luzes.filter((l) => l.i > .01 && l.x + l.r > c.cam.x - c.cam.mh * W / H * 1.4 && l.x - l.r < c.cam.x + c.cam.mh * W / H * 1.4).sort((a, b) => (b.flash || 0) - (a.flash || 0) || (b.som ? 1 : 0) - (a.som ? 1 : 0) || b.i * b.r - a.i * a.r).slice(0, Q.nl);
    ls.forEach((l, i) => { Lp.set([l.x, l.y, l.z, l.r], i * 4); Lc.set([l.c[0] * l.i, l.c[1] * l.i, l.c[2] * l.i, (l.flash ? 2 : l.som ? 1 : 0) + (l.limpo ? .5 : l.meio ? .25 : 0)], i * 4); Ld.set(l.dir ? [...l.dir, l.cone] : [0, 0, 0, 2], i * 4); });
    const cs = c.corpos.slice(0, NS); cs.forEach((s, i) => { Sr.set(s.r, i * 4); Su.set(s.uv, i * 4); Sz[i] = s.z; });
    const sl = c.sol, dn = (c.dentro || []).slice(0, 4), In = new Float32Array(8); dn.forEach((d, i) => In.set(d, i * 2)); const din = c.arDentro || c.ar;
    const solar = (p) => { v4(p, "uSol", sl ? [...sl.dir, sl.h] : [0, 1, 0, 0]); const Cs = sl && window.ETAPA && ETAPA.on && ETAPA.casas; v3(p, "uSolC", sl ? Cs && Cs.k < 1 ? sl.c.map((v) => v * Cs.k) : sl.c : [0, 0, 0]); /* k: no escuro da fase o sol some junto */ i1(p, "uNI", dn.length); v2(p, "uInt", In); v3(p, "uInC", din.ceu); v3(p, "uInB", din.chao); v3(p, "uInH", din.cor); f1(p, "uRaio", sl ? sl.raio : 0); const Cz = sl && window.ETAPA && ETAPA.on && ETAPA.casas || []; i1(p, "uNC", Math.min(4, Cz.length)); if (Cz.length) { const q = new Float32Array(16); Cz.slice(0, 4).forEach((d, i) => q.set(d, i * 4)); v4(p, "uCasa", q); v3(p, "uJan", ETAPA.jan); f1(p, "uCasaAr", ETAPA.janAr || 6); } };
    const luz = (p) => { i1(p, "uNL", ls.length); v4(p, "uLp", Lp); v4(p, "uLc", Lc); v4(p, "uLd", Ld); if (p.u.uNS !== undefined) { i1(p, "uNS", Q.som ? cs.length : 0); v4(p, "uSr", Sr); v4(p, "uSu", Su); gl.uniform1fv(p.u.uSz, Sz); liga(p, "uAt", c.atlas.t, 5); } };
    if (Q.simples) return desenhaLeve(c, { cam, asp, q, base, solar, luz, cs });
    // 1
    gl.bindFramebuffer(gl.FRAMEBUFFER, F.g.f); gl.viewport(0, 0, W, H); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(pGeo.p); v4(pGeo, "uCam", cam); v2(pGeo, "uAsp", asp); f1(pGeo, "uTime", c.t % 1000);
    for (const o of c.planos) {
      const T = o.tex; v3(pGeo, "uO", o.o); v3(pGeo, "uU", o.u); v3(pGeo, "uW", o.w); v4(pGeo, "uUV", o.uv || [0, 0, 1, 1]); v2(pGeo, "uTS", [T.w, T.h]); v3(pGeo, "uNb", o.n || [0, 0, 1]); v3(pGeo, "uTg", o.tg || [1, 0, 0]);
      v4(pGeo, "uMat", [o.rug == null ? .85 : o.rug, o.piso ? 2 : o.nor ? 1 : 0, o.vira ? -1 : 1, o.cheio ? 1 : 0]); v4(pGeo, "uTin", o.cor || [1, 1, 1, 0]); v4(pGeo, "uPis", o.piso || [0, 0, 0, 0]);
      liga(pGeo, "uT", T.t, 0); if (o.nor) liga(pGeo, "uN", o.nor.t, 1); else i1(pGeo, "uN", 0); i1(pGeo, "uEsp", !o.nor && T.esp ? 1 : 0); if (!o.nor && T.esp) liga(pGeo, "uN", T.esp.t, 1); i1(pGeo, "uCorta", o.corta || 0); f1(pGeo, "uAch", o.achata == null ? 1 : o.achata); f1(pGeo, "uPx", o.nor && window.LUZPX !== 0 ? (o.u[0] < 0 ? -1 : 1) : 0); q();
    }
    gl.disable(gl.DEPTH_TEST);
    // 2
    gl.bindFramebuffer(gl.FRAMEBUFFER, F.h.f); base(pLuz); luz(pLuz); solar(pLuz); v3(pLuz, "uAmbC", c.ar.ceu); v3(pLuz, "uAmbB", c.ar.chao); v3(pLuz, "uHaz", c.ar.cor); v4(pLuz, "uNev", [c.ar.z0, c.ar.z1, c.ar.k, c.ar.d]); i1(pLuz, "uSomL", Q.som); f1(pLuz, "uDeg", window.DEG || 2); f1(pLuz, "uTons", window.TONS || 13); f1(pLuz, "uForca", window.FORCA ?? .55); q();
    // 3
    gl.bindFramebuffer(gl.FRAMEBUFFER, F.a.f); gl.viewport(0, 0, F.a.w, F.a.h); base(pAr); luz(pAr); solar(pAr); v4(pAr, "uNev", [c.ar.z0, c.ar.z1, c.ar.k, c.ar.d]); v3(pAr, "uHaz", c.ar.cor); i1(pAr, "uPas", Q.pasAr); q();
    // 4
    if (Q.pasR) { gl.bindTexture(gl.TEXTURE_2D, F.h.t[0]); gl.generateMipmap(gl.TEXTURE_2D); } // só o reflexo lê as versões menores
    gl.bindFramebuffer(gl.FRAMEBUFFER, F.r.f); gl.viewport(0, 0, W, H);
    // a profundidade está presa neste buffer: solta para ler no reflexo e prende de novo para as partículas
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, null, 0);
    base(pRef); liga(pRef, "uH", F.h.t[0], 3); liga(pRef, "uAr", F.a.t[0], 4); v3(pRef, "uHaz", c.ar.cor); i1(pRef, "uPasR", Q.pasR); q();
    // 5
    const [n, nf] = graos(c);
    if (n) {
      if (nf) { gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); base(pFum); f1(pFum, "uTime", c.t || 0); luz(pFum); pontosDe(vf, 0, nf); }
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, F.g.t[2], 0);
      gl.useProgram(pPar.p); v4(pPar, "uCam", cam); v2(pPar, "uAsp", asp); luz(pPar); for (let i = 0; i < 6; i++) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, null); }
      gl.enable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); 
      
      if (n > nf) pontosDe(vp, nf, n - nf); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(vq);
    }
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, F.r.t[0]); gl.generateMipmap(gl.TEXTURE_2D);
    // 6
    gl.useProgram(pDes.p); let ant = F.r;
    F.b.forEach((b, i) => { gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, b.w, b.h); liga(pDes, "uH", ant.t[0], 0); v4(pDes, "uP", [.5 / ant.w * 1.0, .5 / ant.h * 1.0, i ? 0 : .85, 0]); q(); ant = b; });
    gl.useProgram(pSob.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    for (let i = F.b.length - 1; i > 0; i--) { const b = F.b[i - 1], e = F.b[i]; gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, b.w, b.h); liga(pSob, "uH", e.t[0], 0); v4(pSob, "uP", [1 / e.w, 1 / e.h, .85, 0]); q(); }
    gl.disable(gl.BLEND);
    // 7
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); base(pFim); liga(pFim, "uH", F.r.t[0], 3); liga(pFim, "uB", F.b[0].t[0], 4); v4(pFim, "uF", [c.exp || 1, c.bri || .16, c.vin == null ? .85 : c.vin, 1 - (c.preto || 0)]); v3(pFim, "uTom", c.tom || [1, 1, 1]); i1(pFim, "uFo", Q.fo); f1(pFim, "uSat", c.sat == null ? 1 : c.sat); v3(pFim, "uFoco", c.foco || [90, 260, 1100]); q();
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, null);
  }
  // mundo -> tela (0..1), para rótulos do HUD
  const naTela = (c, x, y, z) => { const w = c.d - z, k = c.d / c.mh; return [((x - c.x) * k / (innerWidth / innerHeight) / w) * .5 + .5, 1 - (((y - c.y) * k / w + c.sh) * .5 + .5)]; };
  const qualidade = (q) => { Object.assign(Q, q); if (!fl) Q.simples = 1; W = 0; prepara(Q.simples); };
  /** manda montar os programas de um dos dois caminhos sem parar o jogo para esperar */
  function prepara(leve) { for (const r of leve ? [pAr, pDes, pSob, ...Object.values(levePr())] : [pGeo, pLuz, pAr, pRef, pPar, pFum, pDes, pSob, pFim]) r.comeca(); }
  // ---------- volta da imagem: o iPhone tira a placa de vídeo do jogo quando falta memória ou o app fica guardado. A partida espera e a cena é refeita ----------
  let fora = 0, vez = 0, relogio = 0; const VOLTA = [], sinal = (v) => { fora = window.IMAGEM_FORA = v; aviso(); };
  let el = null; const aviso = (t) => {
    if (!fora) { if (el) el.remove(); el = null; return; }
    if (!el) { el = document.createElement("div"); el.id = "nmCarga"; el.setAttribute("role", "status"); document.body.append(el); }
    el.innerHTML = t ? "<b>A imagem não voltou</b>" : "<b>Recuperando a imagem</b><i></i>"; if (!t) return;
    const b = document.createElement("button"); b.type = "button"; b.textContent = "ABRIR DE NOVO"; b.onclick = () => location.reload(); el.append(b);
  };
  function caiu() { if (fora) return; sinal(1); vez++; espera(2500, 0); }
  /** o navegador costuma devolver a placa sozinho. Se não devolver, a tela é trocada por uma nova */
  function espera(ms, n) { clearTimeout(relogio); relogio = setTimeout(() => { if (!fora) return; if (document.hidden) return espera(700, n); if (!gl.isContextLost()) return refaz(); if (n > 7) return aviso(1); troca(); espera(1500, n + 1); }, ms); }
  function troca() {
    const c = cv.cloneNode(false), g = abreGL(c); if (!g || g.isContextLost()) return; olhaTela.unobserve(cv); cv.replaceWith(c); cv = c; gl = g; cAte = 0; olhaTela.observe(cv); vigia(cv); refaz();
  }
  async function refaz() {
    if (gl.isContextLost()) return; clearTimeout(relogio); if (!fora) sinal(1); const v = ++vez;
    try {
      f11 = !!abreExt(); olhaPlaca(); for (const r of PROGS) r.volta(); prepara(Q.simples); monta(); F = {}; tPl = null; W = H = 0; for (const f of VOLTA) f();
      const L = TEX.map((r) => r.deref()).filter(Boolean), I = []; for (const T of L) if (typeof T.de === "string") { T.t = null; I.push(T); } else envia(T, T.de);
      const leva = async () => { for (let T; T = I.shift();) { const i = await deNovo(T.de); if (v !== vez) return; if (i) envia(T, i); } }; await Promise.all(Array.from({ length: 12 }, leva));
    } catch (e) { console.error("volta da imagem", e); if (v === vez) espera(1500, 4); return; }
    if (v === vez) { sinal(0); MOTOR.voltas++; }
  }
  const abreExt = () => { gl.getExtension("EXT_color_buffer_half_float"); gl.getExtension("OES_texture_float_linear"); return gl.getExtension("EXT_color_buffer_float"); };
  const deNovo = (u, n = 0) => new Promise((ok) => { const i = new Image(), t = setTimeout(() => fim(null), 8000), fim = (r) => { clearTimeout(t); i.onload = i.onerror = null; if (r || n > 1) ok(r); else deNovo(u, n + 1).then(ok); }; i.onload = () => fim(i); i.onerror = () => fim(null); i.src = u; });
  function vigia(c) { c.addEventListener("webglcontextlost", (e) => { if (c !== cv) return; e.preventDefault(); vez++; if (fora) espera(2500, 0); else caiu(); }); c.addEventListener("webglcontextrestored", () => { if (c === cv) refaz(); }); }
  vigia(cv); for (const n of ["visibilitychange", "pageshow"]) (n === "pageshow" ? window : document).addEventListener(n, () => { if (!document.hidden && !fora && gl.isContextLost()) caiu(); });
  /** aoVoltar(fn): quem cria coisa própria no gl refaz ali, com MOTOR.gl novo. fora = 1 enquanto a imagem não voltou */
  return { get gl() { return gl; }, get cv() { return cv; }, get fora() { return !!fora; }, voltas: 0, aoVoltar: (f) => { VOLTA.push(f); }, refaz, troca, prog, desenha, textura, atualiza, naTela, qualidade, prepara, Q, tam: () => [W, H], fim: () => { const b = new Uint8Array(4); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); } };
})();

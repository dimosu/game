/* Quebrada Z · luz nova (protótipo). Desenha o jogo original em camadas e compõe em WebGL2:
   luz dinâmica com sombra, ar volumétrico, névoa, reflexo no chão, foco de lente e brilho.
   Nenhum desenho do jogo é alterado: as camadas saem das mesmas funções de sempre. L liga e desliga. */
(() => {
  const Q = new URLSearchParams(location.search), N = 7, NL = 24;
  const VS = `#version 300 es
  out vec2 u; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); u=p; gl_Position=vec4(p*2.-1.,0,1); }`;
  const CAB = `#version 300 es
  precision highp float; in vec2 u; uniform vec2 uV; uniform float uT,uCam,uOy,uG0;
  float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y); }
  float fbm(vec2 p){ return vn(p)*.5+vn(p*2.03+7.)*.25+vn(p*4.1+3.)*.15+vn(p*8.3)*.1; }
  vec3 freio(vec3 c,float k){ float m=max(c.r,max(c.g,c.b)); return m>k?c*(k+(m-k)/(1.+(m-k)*1.25))/m:c; }
  float lum(vec3 c){ return dot(c,vec3(.3,.59,.11)); }
  `;
  const LUZES = `
  uniform int uN; uniform vec4 uL[${NL}],uC[${NL}],uR[${NL}]; // xy raio força | cor tipo | recorte
  float recorte(vec4 r,vec2 p){ vec2 a=smoothstep(r.xz-3.,r.xz+3.,p),b=1.-smoothstep(r.yw-3.,r.yw+3.,p); return a.x*a.y*b.x*b.y; }
  `;
  const F = {
    // máscaras em meia resolução: r gente, g parede, b brilho do céu
    masc: `uniform sampler2D a,b,c,d; out vec4 o; void main(){ vec4 A=texture(a,u),B=texture(b,u),C=texture(c,u),D=texture(d,u);
      vec3 s=A.rgb*(1.-B.a)+B.rgb; o=vec4(D.a,C.a,lum(s)*(1.-C.a)*(1.-B.a*.7),1); }`,
    borra: `uniform sampler2D a; uniform vec2 dir; out vec4 o; void main(){ vec4 s=texture(a,u)*.2; float w=.2;
      for(int i=1;i<=6;i++){ float k=exp(-float(i*i)/14.)*.2; s+=(texture(a,u+dir*float(i))+texture(a,u-dir*float(i)))*k; w+=2.*k; } o=s/w; }`,
    // lente: disco, para o ponto de luz virar bolinha
    lente: `uniform sampler2D a; uniform vec2 dir; out vec4 o; void main(){ vec4 s=vec4(0); float w=0.;
      for(int i=0;i<28;i++){ float r=sqrt((float(i)+.5)/28.),t=float(i)*2.39996; vec4 c=texture(a,u+dir*r*vec2(cos(t),sin(t))); float k=1.+2.5*pow(lum(c.rgb),3.); s+=c*k; w+=k; } o=s/w; }`,
    // luz na resolução do pixel do jogo: o0 cenário, o1 gente
    luz: LUZES + `uniform sampler2D c,d,m,mb,lc,fb; uniform vec4 uSol; uniform vec3 uSolC; uniform float uAmb; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec4 o2;
      void main(){ vec2 p=u*uV,px=1./uV; vec4 K=texture(lc,u); vec3 base=vec3(1.-K.a)+K.rgb;
        vec4 D=texture(d,u);
        float h0=lum(texture(c,u).rgb); vec2 nc=vec2(lum(texture(c,u-vec2(px.x,0)).rgb)-lum(texture(c,u+vec2(px.x,0)).rgb),lum(texture(c,u-vec2(0,px.y)).rgb)-lum(texture(c,u+vec2(0,px.y)).rgb));
        vec2 nd=vec2(texture(m,u+vec2(px.x*3.,0)).r-texture(m,u-vec2(px.x*3.,0)).r,texture(m,u+vec2(0,px.y*3.)).r-texture(m,u-vec2(0,px.y*3.)).r);
        float dentro=texture(m,u).r, borda=D.a*(1.-smoothstep(.45,.98,dentro));
        vec3 A=base*uAmb, C=A, G=A*1.12+.07;
        vec3 cont=vec3(0); float piso=smoothstep(uG0-1.,uG0+3.,p.y);
        // sombra de contato na parede atrás de quem está na frente
        float ao=1.-.42*smoothstep(.05,.9,texture(mb,u+vec2(0,-2.)*px).r)*(1.-piso*.5); C*=ao;
        for(int i=0;i<uN;i++){ vec4 l=uL[i]; vec2 v=l.xy-p; if(piso>.5) v.y*=1.9; float d2=length(v), R=l.z; if(d2>R*1.5) continue;
          float at=recorte(uR[i],p)*l.w; if(at<.002) continue; float q=d2/R; at*=pow(max(0.,1.-q*q/2.25),2.)/(1.+3.2*q*q); vec3 cor=uC[i].rgb*at; float viva=max(0.,uC[i].w);
          vec3 dir=normalize(vec3(v,R*.33));
          float rel=clamp(dot(normalize(vec3(-nc*2.6,1.)),dir)*1.25,0.,2.);
          // sombra: a parede está um pouco atrás, então a silhueta cai para o lado oposto da luz
          float som=1.; { float j=fract(52.9829189*fract(dot(floor(p),vec2(.06711056,.00583715)))),z=0.; vec2 vc=v*min(1.,70./max(d2,1.)); for(int k=0;k<5;k++) z+=smoothstep(.12,.85,texture(mb,(p+vc*(.07+.05*(float(k)+j)))/uV).r); som=1.-.6*smoothstep(0.,4.2,z); } 
          C+=cor*rel*som*.95;
          float vol=clamp(dot(normalize(vec3(-nd*1.6,.75)),dir),0.,1.);
          G+=cor*(vol*.95+.12); float b=max(0.,dot(normalize(-nd+1e-4),normalize(v+1e-4))); G+=cor*borda*b*b*(2.2+1.6*viva);
          // tiro, explosão e skin acesa desenham o contorno de quem está perto; some com a distância
          if(viva>0.&&D.a>.4){ vec2 vn_=normalize(l.xy-p+1e-3)*px; float fio=max(1.-texture(d,u+vn_*1.1).a,.5*(1.-texture(d,u+vn_*2.2).a)); cont+=normalize(uC[i].rgb+.001)*fio*viva*min(l.w,1.3)*recorte(uR[i],p)*exp(-d2*d2/(R*R*.32)); }
        }
        // contraluz: o que brilha atrás desenha a borda da silhueta
        vec3 tras=texture(fb,u).rgb; G+=(tras*1.5+uSolC*uSol.z*(1.-K.a)*max(0.,dot(normalize(-nd+1e-4),normalize(uSol.xy-p))))*borda;
        o0=vec4(freio(C,.8),1); o1=vec4(freio(G,.98),1); o2=vec4(freio(cont*1.7,1.05),1); }`,
    // rastro: o clarão fica preso na fumaça, sobe e se desfaz. Foco maior ou mais forte = mancha maior e que dura mais
    rastro: LUZES + `uniform sampler2D hz,m; uniform float uDt,uDx,uDens; out vec4 o; void main(){ vec2 p=u*uV; vec2 w=vec2(p.x+uCam,p.y);
      float n=fbm(w*vec2(.022,.034)+vec2(uT*.1,uT*.22)); vec2 sobe=vec2((vn(w*.03+uT*.5)-.5)*16.,13.)*uDt; vec2 q=(p+vec2(uDx,0)+sobe)/uV;
      vec3 a=q.x<0.||q.x>1.?vec3(0):texture(hz,q).rgb; float forca=max(a.r,max(a.g,a.b)); a*=exp(-uDt*mix(5.2,1.9,smoothstep(.05,.8,forca)));
      vec3 b=vec3(0); for(int i=0;i<uN;i++){ float viva=uC[i].w; if(viva<=0.) continue; vec4 l=uL[i]; float R=l.z*.8,d=length((l.xy-p)*vec2(1.,1.12)); if(d>R) continue; float k=1.-d/R; b+=uC[i].rgb*k*k*l.w*viva*recorte(uR[i],p)*clamp(l.z/130.,.35,1.5); }
      o=vec4(max(a,b*(.3+1.1*n)*.42*(.6+.4*uDens)),1); }`,
    ar: LUZES + `uniform sampler2D m,mb,lc,hz; uniform vec4 uSol,uTo; uniform vec3 uSolC,uNev; uniform float uDens; uniform vec3 uSala[8]; out vec4 o;
      void main(){ vec2 p=u*uV; float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        vec2 w=vec2(p.x+uCam,p.y); float n=fbm(w*vec2(.011,.02)+vec2(uT*.05,uT*.012)), n2=fbm(w*vec2(.02,.045)-vec2(uT*.09,-uT*.01));
        float alt=smoothstep(uG0-120.,uG0+6.,p.y), dens=(.35+1.1*n)*(.65+.8*alt)*uDens; vec3 s=vec3(0);
        for(int i=0;i<uN;i++){ vec4 l=uL[i]; vec2 v=l.xy-p; float R=l.z*1.25,d=length(v); if(d>R) continue; float at=recorte(uR[i],p)*l.w; if(at<.002) continue;
          float som=0.; for(int k=0;k<6;k++){ som+=1.-smoothstep(.3,.8,texture(m,(p+v*(float(k)+j)/6.)/uV).r); }
          float q=d/R, bx=-v.y/max(d,1.), w=uC[i].w; float facho=w<0.?.32+1.5*smoothstep(.5,.93,bx)*(.75+.5*n2):1.; s+=uC[i].rgb*at*pow(1.-q,w<0.?1.5:2.2)*(som/6.)*mix(.42,.1,max(0.,w))*clamp(l.z/115.,.65,1.35)*facho; }
        s=freio(s*1.5,.4)+freio(texture(hz,u).rgb*(.55+.8*n2),.42)*.7;
        // lanterna: facho no ar, cortado por quem passa na frente
        if(uTo.w>0.){ vec2 v=p-uTo.xy; float d=length(v),a=abs(atan(sin(atan(v.y,v.x)-uTo.z),cos(atan(v.y,v.x)-uTo.z))); float c=(1.-smoothstep(.16,.42,a))*exp(-d/uTo.w)*smoothstep(4.,16.,d); if(c>.003){ float som=1.; for(int k=1;k<7;k++){ vec2 q=uTo.xy+v*(float(k)+j)/7.; if(length(q-uTo.xy)>18.) som*=1.-.45*smoothstep(.4,.9,texture(m,q/uV).r); } s+=vec3(1.,.93,.78)*c*som*.62; } }
        // raios do sol ou da lua: o céu visível escorre em volta das silhuetas
        vec2 v=(uSol.xy-p)/uV; float g=0.; for(int k=0;k<22;k++){ float t=(float(k)+j)/22.; vec4 q=texture(mb,u+v*t*.85); g+=smoothstep(.05,.5,q.b)*(1.-t); } s+=uSolC*g/22.*uSol.w;
        float esc=texture(lc,u).a; vec3 nev=uNev*(.35+.65*(1.-esc));
        float fora=0.; for(int i=0;i<8;i++) fora=max(fora,uSala[i].z*smoothstep(uSala[i].x-14.,uSala[i].x+14.,p.x)*(1.-smoothstep(uSala[i].y-14.,uSala[i].y+14.,p.x)));
        nev*=.3+.7*fora; float baixa=(.18+.82*fora)*smoothstep(uG0-46.,uG0+10.,p.y+(n2-.5)*46.)*smoothstep(.28,.72,n2);
        o=vec4(s*dens+nev*(n*.16*uDens+baixa*.42)*(.5+lum(s)*1.5+.5*alt), clamp((n*.1+baixa*.26)*uDens,0.,.6)); }`,
    junta: `uniform sampler2D a,b,c,d,e,f,ab,bb,cb,eb,l0,l1,l2,ar,mb,lc,arb,vd; uniform float uMol,uFoco; uniform vec3 uSala[8],uMat[8]; bool comVidro=false; uniform vec2 uFx; uniform vec3 uTom; out vec4 o;
      vec4 nit(sampler2D t,vec2 q){ vec2 p=q*uV,f=fwidth(p),e=floor(p+.5); return texture(t,(e+clamp((p-e)/max(f,1e-4),-.5,.5))/uV); }
      vec2 cel(vec2 q){ return (floor(q*uV)+.5)/uV; }
      vec3 fundo(vec2 q){ vec3 L=texture(lc,q).a*vec3(-1)+1.; vec4 A=texture(ab,q),B=texture(bb,q); vec4 V=texture(arb,q);
        vec3 s=A.rgb*mix(vec3(1),L,.35)*1.08; vec3 M=mix(L*.75+.1,texture(l0,q).rgb,.55); s=s*(1.-B.a)+B.rgb*M; return s*(1.-V.a*.7)+V.rgb*.55; }
      vec3 cena(vec2 q,float des){ vec3 s=fundo(q); vec4 C=mix(nit(c,q),texture(cb,q),des); vec2 k=cel(q); s=s*(1.-C.a)+C.rgb*mix(texture(l0,k).rgb,texture(l0,q).rgb,.5); 
        if(comVidro){ vec2 vv=texture(vd,k).rg; float f_=vv.r, tinta=step(.5,vv.g); if(f_>.03){ // o que está na frente aparece no vidro, menor e deslocado, como num espelho ao fundo
          vec2 P=k*uV, vp=vec2(uV.x*.5,uG0-64.), z=vp+(P-vp)/.86; z.x+=(P.x<vp.x?-1.:1.)*9.+sin(P.y*.35)*mix(.6,2.6,tinta); z.y=mix(z.y,uG0-62.+(P.y-uG0+44.)*2.2,tinta); z/=uV; // chapa curva achata e entorta
          vec4 R=texture(d,z); vec3 r=R.rgb*texture(l1,z).rgb; float fx=P.x+P.y*.8+uCam*.45, lu=smoothstep(.62,.7,fract(fx/58.))*(1.-smoothstep(.8,.84,fract(fx/58.)));
          vec3 amb=(texture(ab,vec2(1.-q.x,.3)).rgb*.3+texture(bb,vec2(1.-q.x,.55)).rgb*.2+.03)*(.7+1.1*lu); amb*=mix(1.,1.5*(1.-smoothstep(uG0-44.,uG0-26.,P.y))+.25,tinta);
          s=s*(1.-f_*.62*R.a)+(r*.9+amb*(1.-R.a)+texture(f,z).rgb*.9)*f_; } }
        vec4 D=nit(d,q); float pisca=step(.985,min(D.r,min(D.g,D.b))); s=s*(1.-D.a)+D.rgb*texture(l1,k).rgb*(1.-.42*pisca)+D.a*texture(l2,k).rgb; return s; }
      void main(){ vec2 p=u*uV; float r=length((p-uFx)/vec2(uV.x*.62,uV.y*.8)); float des=smoothstep(.55,1.25,r)*uFoco;
        comVidro=true; vec3 s=cena(u,des); comVidro=false; vec4 V=texture(ar,u);
        float y=p.y-uG0-uOy-1.; if(y>0.){ vec2 w=floor(vec2(p.x+uCam,y)); float H=uV.y-uG0, fz=pow(w.y/H,.62);
          // material do piso de cada cômodo: x polido, y poças de sempre, z poças com chuva
          vec3 mt=vec3(0); float sw=0.; for(int i=0;i<8;i++){ float k=smoothstep(uSala[i].x-9.,uSala[i].x+3.,p.x)*(1.-smoothstep(uSala[i].y-3.,uSala[i].y+9.,p.x)); mt+=uMat[i]*k; sw+=k; } mt/=max(sw,1.);
          float qt=mix(mt.y,mt.z,uMol), n=fbm(vec2(w.x*.0125,fz*2.1)+11.)+.05*(vn(vec2(w.x*.16,w.y*.5))-.5), lim=.8-.42*qt;
          float po=qt>.01?smoothstep(lim,lim+.018,n):0., umi=qt>.01?smoothstep(lim-.07,lim,n):0.;
          float pol=mt.x*(1.-po)*(.8+.2*vn(vec2(w.x*.05,w.y*.2)));
          float gl=max(po*.82,pol*.5)*(1.-.35*y/H);
          s*=1.-.34*umi*(1.-nit(d,u).a); // molhado em volta da poça: mais escuro, sem brilho
          if(gl>.01){ float on=(vn(vec2(w.x*.16+uT*.7,y*.9-uT*1.6))-.5)*mix(.5,1.1,po)*(1.+y*.03);
            if(uMol>.05&&po>.5) for(int k=0;k<3;k++){ float t=uT*1.3+float(k)*.37, id=floor(t); vec2 cl=vec2(floor(w.x/38.),floor(fz*3.)), g=vec2(h21(cl+id+float(k)*7.),h21(cl.yx+id*1.7)); vec2 dv=vec2(mod(w.x,38.)-38.*g.x,(fract(fz*3.)-g.y)*26.); float an=length(dv)-fract(t)*15.; on+=sin(an*1.4)*exp(-an*an*.16)*(1.-fract(t))*4.*uMol; }
            vec3 R=vec3(0); float bo=mix(.7+y*.06,.25,po); for(int k=0;k<4;k++){ float yy=uG0+uOy-1.-(y*1.75+float(k)*bo*1.6); vec2 q=vec2(p.x+on+(float(k)-1.5)*bo,yy)/uV; R+=cena(q,mix(.55,.1,po))+texture(f,q).rgb*1.2; } R*=.25;
            float D=nit(d,u).a; s=mix(s,s*(1.-gl*.72)+R*gl*mix(.85,1.05,po),1.-D); } }
        float gente=nit(d,u).a; s=s*(1.-V.a*.55*(1.-gente*.75))+V.rgb*.85*(1.-gente*.86);
        vec4 f_=nit(f,u); s=s*(1.-f_.a)+f_.rgb*1.25;
        vec4 E=texture(eb,u); s=s*(1.-E.a)+E.rgb*(texture(l0,u).rgb*.55+.06)+V.rgb*E.a*.35;
        o=vec4(s*uTom,gente); }`, // alfa leva quem é gente, para o clarão não lavar o personagem
    claro: `uniform sampler2D a; uniform float uCl; out vec4 o; void main(){ vec3 c=min(texture(a,u).rgb,vec3(2.2)); float l=max(c.r,max(c.g,c.b)); o=vec4(c*smoothstep(uCl,uCl+.55,l),1); }`,
    desce: `uniform sampler2D a; uniform vec2 dir; out vec4 o; void main(){ o=(texture(a,u+dir)+texture(a,u-dir)+texture(a,u+dir*vec2(1,-1))+texture(a,u+dir*vec2(-1,1)))*.25; }`,
    fim: `uniform sampler2D a,h,b1,b2,b3; uniform vec3 uS,uH; uniform float uVg,uFl; out vec4 o;
      void main(){ vec2 q=vec2(u.x,1.-u.y); vec2 c=q-.5; vec4 S_=texture(a,q); vec3 s=S_.rgb; float k=dot(c,c); s.r=mix(s.r,texture(a,q+c*k*.004).r,.7); s.b=mix(s.b,texture(a,q-c*k*.004).b,.7);
        s+=(texture(b1,q).rgb*.26+texture(b2,q).rgb*.24+texture(b3,q).rgb*.2)*(1.-.68*S_.a); s+=uFl*vec3(.24,.27,.33);
        s=freio(max(s,0.),.72); s=min(s,1.6)*(1.+s*.1)/(1.+s*.22); // ombro suave: o claro não estoura
        float l=lum(s); s=mix(vec3(l),s,1.1); s+=mix(uS,uH,smoothstep(0.,.7,l))*(1.-l)*.5; s=clamp(s,0.,1.); s=mix(s,s*s*(3.-2.*s),.3);
        s*=1.-uVg*smoothstep(.12,.62,k*1.35); s+=(h21(gl_FragCoord.xy+fract(uT)*91.)-.5)*.018;
        vec2 p=q*uV,f=fwidth(p),e=floor(p+.5); vec4 H=texture(h,(e+clamp((p-e)/max(f,1e-4),-.5,.5))/uV); s=s*(1.-H.a)+H.rgb; o=vec4(s,1); }`
  };

  const tela = document.createElement("canvas"); tela.id = "luz3";
  const gl = tela.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: Q.has("foto") });
  if (!gl || !gl.getExtension("EXT_color_buffer_float")) { console.warn("sem WebGL2: fica o visual de sempre"); return; }
  gl.getExtension("OES_texture_float_linear");
  const P = {};
  for (const k in F) {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, CAB + F[k]]]) {
      const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h);
      if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(k + ": " + gl.getShaderInfoLog(h));
      gl.attachShader(p, h);
    }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(k + ": " + gl.getProgramInfoLog(p));
    const us = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const a = gl.getActiveUniform(p, i), n = a.name.replace("[0]", ""); us[n] = [gl.getUniformLocation(p, a.name), a.type]; }
    P[k] = { p, us };
  }
  gl.bindVertexArray(gl.createVertexArray());
  const tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  function alvo(w, h, n = 1, f = gl.RGBA16F) {
    const fb = gl.createFramebuffer(), t = []; gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    for (let i = 0; i < n; i++) { t.push(tex()); gl.texStorage2D(gl.TEXTURE_2D, 1, f, w, h); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t[i], 0); }
    gl.drawBuffers(t.map((_, i) => gl.COLOR_ATTACHMENT0 + i)); return { fb, t, w, h, x: t[0] };
  }
  const solta = (o) => { if (o) { o.t.forEach((t) => gl.deleteTexture(t)); gl.deleteFramebuffer(o.fb); } };
  const val0 = {}; // valores do quadro, comuns a todos os passos
  function passo(k, dst, U) {
    const { p, us } = P[k]; gl.useProgram(p); gl.bindFramebuffer(gl.FRAMEBUFFER, dst ? dst.fb : null); gl.viewport(0, 0, dst ? dst.w : tela.width, dst ? dst.h : tela.height);
    let n = 0;
    for (const nm in us) {
      const v = U[nm] !== undefined ? U[nm] : val0[nm], [l, t] = us[nm]; if (v === undefined) throw Error(k + " sem " + nm);
      if (t === gl.SAMPLER_2D) { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, v); gl.uniform1i(l, n++); }
      else if (t === gl.INT) gl.uniform1i(l, v); else if (t === gl.FLOAT) gl.uniform1f(l, v); else if (t === gl.FLOAT_VEC2) gl.uniform2fv(l, v); else if (t === gl.FLOAT_VEC3) gl.uniform3fv(l, v); else gl.uniform4fv(l, v);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // ---------- camadas: 0 céu, 1 fundo, 2 cenário, 3 gente e coisas, 4 frente, 5 o que brilha, 6 mira e texto
  let CM = [], T = [], TL = null, TV = null, B = null, vw = 0, tw = 0, th = 0;
  function prepara() {
    const r = parseFloat(cv.style.width) || innerWidth, h = parseFloat(cv.style.height) || innerHeight, k = Math.min(devicePixelRatio || 1, 1920 / r), w = Math.round(r * k), hh = Math.round(h * k);
    if (tela.style.cssText !== cv.style.cssText || !tela.isConnected) { tela.style.cssText = cv.style.cssText; tela.style.position = "absolute"; tela.style.left = tela.style.top = "0"; tela.style.pointerEvents = "none"; }
    if (!tela.isConnected) cv.after(tela);
    if (vw === VW && tw === w && th === hh) return;
    if (vw !== VW) { CM = []; T.forEach((t) => gl.deleteTexture(t)); T = []; for (let i = 0; i < N; i++) { CM.push(mkCanvas(VW, VH)); CM[i][1].imageSmoothingEnabled = false; T.push(tex()); } TL = TL || tex(); TV = TV || tex(); CM[3][0].__semvid = CM[4][0].__semvid = CM[5][0].__semvid = cv.__semvid = 1; const q = mkCanvas(VW, VH); q[1].vivo = 1; q[1].imageSmoothingEnabled = false; CM[2][0].__vid = q[1]; }
    vw = VW; tw = w; th = hh; tela.width = w; tela.height = hh;
    if (B) for (const k in B) solta(B[k]);
    const a = VW >> 1, b = VH >> 1, L8 = gl.RGBA8;
    B = { m0: alvo(VW, VH, 1, L8), m1: alvo(VW, VH, 1, L8), n0: alvo(a, b, 1, L8), n1: alvo(a, b, 1, L8), ab: alvo(VW, VH, 1, L8), bb: alvo(VW, VH, 1, L8), cb: alvo(VW, VH, 1, L8), eb: alvo(VW, VH, 1, L8), t0: alvo(a, b, 1, L8), fb: alvo(a, b, 1, L8), luz: alvo(VW, VH, 3), ar: alvo(a, b), ar1: alvo(a, b), h0: alvo(a, b), h1: alvo(a, b), hdr: alvo(w, hh) };
    for (let i = 0; i < 6; i++) B["b" + i] = alvo(Math.max(2, w >> i + 1), Math.max(2, hh >> i + 1));
  }

  // ---------- skins acesas: a arma (na mão, no chão ou do parceiro) e a roupa rara viram luz de verdade
  const ACESA = /neon|arco-iris|brasa|diamante|sambodromo|baile|sao-joao/, armas = new WeakMap(), media = new WeakMap(); let nCut = -1, vistas = [], olha = 0;
  const cataloga = () => { const K = Object.keys(ARM.cut || {}); if (K.length === nCut) return; nCut = K.length; for (const k of K) if (ARM.cut[k]) armas.set(ARM.cut[k], k); };
  const di0 = CanvasRenderingContext2D.prototype.drawImage;
  /** cor média do que é vivo no desenho, em 4 fatias de trás para a frente: [4 cores, quanto do desenho é vivo] */
  function cores(im) {
    const q = im.__an ? im.__an.i : 0, M = media.get(im) || {}; if (M[q]) return M[q];
    const [k, x] = mkCanvas(im.width, im.height); di0.call(x, im, 0, 0); const d = x.getImageData(0, 0, k.width, k.height).data, a = [0, 1, 2, 3].map(() => [0, 0, 0, 0]); let n = 0, v = 0;
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 128) continue; n++; const mx = Math.max(d[i], d[i + 1], d[i + 2]), mn = Math.min(d[i], d[i + 1], d[i + 2]), s = mx ? (mx - mn) / mx : 0; if (mx < 140 || s < .45) continue; v++; const p = s * mx, t = a[Math.min(3, (i >> 2) % k.width * 4 / k.width | 0)]; for (let j = 0; j < 3; j++) t[j] += d[i + j] * p; t[3] += p; }
    const c = a.map((t) => { if (!t[3]) return null; const u = t.slice(0, 3).map((e) => e / t[3]), m = Math.min(...u) * .6, w = Math.max(...u) - m; return u.map((e) => (e - m) / w); });
    const tem = c.filter(Boolean); M[q] = [c.map((e, j) => e || tem[j % tem.length]), v / Math.max(1, n), tem.length]; media.set(im, M); return M[q];
  }
  CanvasRenderingContext2D.prototype.drawImage = function (im, ...a) {
    di0.call(this, im, ...a); if (!olha || !im) return; const k = armas.get(im); if (!k) return;
    const [id, sk = ""] = k.split("."), feita = im.__an || (ARM.est || []).some((e) => e.arma === id && e.skin === sk);
    if (!feita && !ACESA.test(sk) && id !== "ray") return; const c = cores(im); if (!c[2] || (feita && !im.__an && c[1] < .25)) return;
    vistas.push([im, a, this.getTransform(), c[0]]);
  };
  function acende(v, camX) {
    const T0 = S.t, corre = (c, j) => { const t = T0 * .9 + j, i = Math.floor(t), f = t - i, a = c[i % 4], b = c[(i + 1) % 4]; return a.map((e, q) => e + (b[q] - e) * f); }, puls = (k) => .86 + .14 * Math.sin(T0 * 3.1 + k);
    vistas.forEach(([im, a, t, c], n) => { const w = a.length > 3 ? a[2] : im.width, h = a.length > 3 ? a[3] : im.height; for (const [j, f] of [[0, .28], [1, .78]]) { const px = a[0] + w * f, py = a[1] + h * .4; v.push([t.a * px + t.c * py + t.e, t.b * px + t.d * py + t.f, 92, .74 * puls(n + j), corre(c, j * 2), .5, null, 6]); } });
    for (const p of S.players || [S.player]) { if (!p || p.dead) continue; const eq = p === S.player ? SAVE.d.eq : (p.lk && (p.lk.E || p.lk.eq)) || {}; let r = 0; for (const k in eq) if (typeof eq[k] === "string") r = Math.max(r, AURA.tier(eq[k])); if (r) v.push([p.x - camX, p.y - 40, 74, (r > 1 ? .5 : .4) * puls(p.x * .01), r > 1 ? [1, .6, .12] : [.66, .3, 1], .25, null, 4]); }
  }

  // ---------- luzes: as mesmas que o jogo já usa, anotadas enquanto ele monta o mapa de escuridão dele
  let anota = null; const nada = mkCanvas(1, 1)[1], glow0 = LUZ.glow, forma0 = window.MAPA && MAPA.LUZES.forma, sol0 = LUZ.sol;
  LUZ.glow = function (c, img, l, x, y, r, camX) { if (anota && img === GLOW) anota.push([l, x, y, r, l.i, LUZ.lim(l)]); return glow0.apply(this, arguments); };
  if (forma0) MAPA.LUZES.forma = function (c, l, x, i, t, cor, lim) { if (anota && !cor) anota.push([l, x, l.y, l.r, i, LUZ.lim(l)]); return forma0.apply(this, arguments); };
  const cor = (h) => { h = String(h || "#fff"); if (h.length === 4) h = "#" + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; const n = parseInt(h.slice(1, 7), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255].map((v) => Math.pow(v / 255, 1.25)); };
  const uL = new Float32Array(NL * 4), uC = new Float32Array(NL * 4), uR = new Float32Array(NL * 4);
  const dentro = (m, x) => { const r = m.rooms.find((r) => x >= r.x0 && x < r.x1); return r && !(r.T && r.T.out); };
  function luzes(m, L, camX) {
    anota = []; try { lights(nada, m, L, camX); } finally { var A = anota; anota = null; }
    const p = S.player, dyn = new Set(S.dyn), v = [];
    for (const [l, x, y, r, i, q] of A) {
      if (p && !p.dead && l.c === "#fff" && Math.abs(l.x - p.x) < 1) continue; // a claridade de apoio do jogador já está na base
      if (x < -r || x > VW + r || i < .03) continue;
      const viva = dyn.has(l) ? 1 : l.neon || (l.lz && l.lz.t !== 'pendente') || y > G0 - 60 ? 0 : -1, dx = Math.max(0, Math.abs(x - VW / 2) - VW / 2);
      v.push([x, y, viva > 0 ? r * 1.35 : r * 1.15, Math.min(1.2, i) * (viva > 0 ? dentro(m, l.x) ? .4 : 1 : l.neon ? .85 : dentro(m, l.x) ? .5 : 1.2), cor(l.c), viva, q, (viva > 0 ? 9 : 0) + i * r / (60 + dx)]);
    }
    for (const f of S.fires || []) if (f.x > camX - 80 && f.x < camX + VW + 80) v.push([f.x - camX, f.y - 14, 120, .9 + .3 * Math.sin(S.t * 17 + f.x) * Math.sin(S.t * 9.7), [1, .42, .1], .5, null, 5]);
    acende(v, camX); v.sort((a, b) => b[7] - a[7]); const n = Math.min(NL, v.length);
    for (let i = 0; i < n; i++) { const [x, y, r, f, c, d, q] = v[i]; uL.set([x, y, r, f], i * 4); uC.set([...c, d], i * 4); uR.set(q ? [Math.max(-999, q[0] - camX), Math.min(9999, q[1] - camX), Math.max(-999, q[2]), Math.min(9999, q[3])] : [-999, 9999, -999, 9999], i * 4); }
    return n;
  }
  // piso de cada cômodo: [polido, poças com tempo seco, poças com chuva]. Rua é opaca com poças; dentro, porcelanato e taco refletem.
  const PISO = (r) => {
    const T = r.T || {}, n = T.name || "", g = T.ground || "";
    if (T.out) return /sand/.test(g) ? [0, 0, .12] : /dirt|trilha/.test(g) ? [0, .12, .75] : g === "court" ? [.12, .2, .7] : [0, .52, .95];
    if (/LAVAGEM/.test(n)) return [.25, .8, .9]; // lava-rápido: chão sempre molhado
    if (/DEPOSITO|OFICINA/.test(n)) return [.08, .3, .3];
    if (/CASA|SEDE|CAPELA|SOBRADO/.test(n)) return [.5, 0, 0]; // madeira encerada
    return [1, 0, 0];
  };
  const uSala = new Float32Array(24), uMat = new Float32Array(24);
  const salas = (m, camX) => { uSala.fill(0); uMat.fill(0); m.rooms.filter((r) => r.x1 > camX - 20 && r.x0 < camX + VW + 20).slice(0, 8).forEach((r, i, a) => { uMat.set(PISO(r), i * 3); uSala.set([r === m.rooms[0] ? -999 : r.x0 - camX, r === m.rooms[m.rooms.length - 1] ? 9999 : r.x1 - camX, r.T && r.T.out ? 1 : 0], i * 3); }); return uSala; };
  const HORA = {
    noite: { cl: .72, amb: .95, sol: .34, raio: 1.5, solC: [.95, .36, .42], nev: [.26, .22, .42], dens: .95, tom: [1.2, 1.17, 1.25], S: [.012, .006, .05], H: [.03, .012, 0], vg: .5 },
    tarde: { cl: .92, amb: .97, sol: .7, raio: .95, solC: [1, .55, .24], nev: [.62, .36, .26], dens: .6, tom: [1.03, .99, .95], S: [.04, .008, .05], H: [.05, .02, -.01], vg: .5 },
    dia: { cl: 1.08, amb: 1, sol: .4, raio: .38, solC: [1, .92, .7], nev: [.6, .64, .68], dens: .34, tom: [1, 1, .99], S: [0, .012, .035], H: [.025, .015, -.01], vg: .36 }
  };

  let hT = 0, hX = 0, tomD = 0;
  const render0 = render; let lig = Q.get("luz") !== "0", erro = 0;
  function render3() {
    const m = M(), L = LAYERS[S.mi]; if (!L) return;
    prepara();
    const sh = fxReduced() ? 0 : S.cam.shake, camX = Math.round(S.cam.x + sh * .5 * Math.sin(S.t * 67.3) * Math.cos(S.t * 23.9)), oy = Math.round(sh * .4 * Math.sin(S.t * 53.1 + 1.7));
    S.camX = camX; const g0 = g; let c;
    const usa = (i, limpa = 1) => { c = g = CM[i][1]; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; if (limpa) c.clearRect(0, 0, VW, VH); };
    const mundo = () => c.setTransform(1, 0, 0, 1, -camX, oy), fixo = (y = 0) => c.setTransform(1, 0, 0, 1, 0, y);
    let n;
    try {
      usa(0); c.fillStyle = "#000"; c.fillRect(0, 0, VW, VH);
      { const sk = L.sky, f = (sk.width - VW) / Math.max(1, m.w - VW); c.drawImage(sk, Math.round(clamp(camX * f, 0, sk.width - VW)), 40, VW, VH, 0, 0, VW, VH); }
      FXV.sky(c, camX); TEMPO.ceu(c, camX);
      usa(1); if (m.fds) FUNDO.draw(c, L, m, camX); else SCN.draw(c, L, m, camX); EVT.draw(c, L, m, camX);
      if (!drawRoomBackdrops(c, L, camX)) c.drawImage(L.near, Math.round(camX * NEARP), 0, VW, VH, 0, 0, VW, VH);
      usa(2); { const k = CM[2][0].__vid; k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, VW, VH); } mundo(); SAI.antes(c); drawTiles(c, L.mainT, camX);
      if (L.prof) { PROF.floor(c, L, camX, oy); mundo(); PROF.walls(c, L, camX); }
      decalPump(S.mode !== "play"); if (S.decalN > 0) { decalFlush(L); drawTiles(c, L.decT, camX); }
      drawSplats(c);
      for (const d of m.doors) m.door(c, d, !!S.opened[d.id]);
      for (const r of m.rooms) if (r.T.fx && r.x1 > camX - 60 && r.x0 < camX + VW + 60) r.T.fx(c, r, S.t);
      if (m.criador) { MAPA.drawSoltos(c); CEN.anda(c); MAPA.drawAcima(c); }
      drawWallGuns(c); drawStallWorld(c); drawPap(c); drawBox(c); if (window.HIST) HIST.draw(c);
      fixo(); TEMPO.sombras(c, m, camX); mundo(); PROF.shadows(c);
      cataloga(); vistas = []; olha = 1; usa(3); mundo(); drawDynp(c); if (m.criador) MAPA.drawMeios(c); if (CONFIG.npcs) drawNPCs(c); drawObstacles(c); drawSprays2(c, true);
      for (const z of S.zs) if (z.state === "dead") drawZ(c, z);
      GIB.draw(c);
      for (const z of S.zs) if (z.state === "out") drawZ(c, z);
      for (const b of S.bars) drawBarricade(c, b);
      for (const z of S.zs) if (z.state !== "dead" && z.state !== "out") drawZ(c, z);
      drawBossFx(c); if (typeof PET !== "undefined") PET.draw(c); COOP.draw(c); if (S.player) drawPlayer(c, S.player);
      drawNades(c); drawItems(c); drawCash(c); drawParts(c, camX); drawPuffs(c); fixo(oy); drawAmb(c, camX, false); mundo(); drawTiles(c, L.fgT, camX);
      fixo(oy); if (m.criador) MAPA.drawFrentes(c, camX);
      olha = 0; usa(4); fixo(oy); INK.frente(c, camX); fixo(); if (QFX.parallax()) drawFront(c, L, camX); if (m.criador) MAPA.VIDA.nevoa(c, camX);
      usa(5); for (const [im, a, t] of vistas) { c.setTransform(t); c.globalAlpha = .4; di0.call(c, im, ...a); } c.globalAlpha = 1; mundo(); if (window.ROJAO) ROJAO.draw(c);
      for (const q of S.projs) {
        if (q.k === "fogo") continue;
        if (q.k === "rocket") { c.save(); c.translate(q.x, q.y); c.rotate(Math.atan2(q.vy, q.vx)); window.P0 = 0; c.fillStyle = "#c0392b"; c.fillRect(-5, -1, 8, 3); c.fillStyle = "#f4d03f"; c.fillRect(3, -1, 2, 3); c.restore(); }
        else { c.fillStyle = "#7dff6a"; c.fillRect(q.x - 3, q.y - 1, 6, 3); c.fillStyle = "#fff"; c.fillRect(q.x - 1, q.y, 3, 1); }
      }
      drawEproj(c); drawTracers(c); FXP.draw(c, true);
      for (const pw of S.pows) { const left = pw.life - pw.t; if (left < 5 && (S.t * (left < 2 ? 14 : 8) | 0) % 2) continue; drawPowIcon(c, pw.k, pw.x, pw.y, pw.t); }
      fixo(); drawCandles(c, camX); SCN.fx(c, m, camX); if (m.criador) MAPA.LUZES.fachosNoAr(c, m, camX);
      mundo(); LUZ.raios(c, camX); drawSprays2(c, false); drawDrops(c); drawBooms(c); drawSlashes(c); FXP.draw(c); fixo(); drawAmb(c, camX, true); drawMuzzle(c, camX, oy);
      if (FXV.st.sand.length) { const d = AMB.wind > 0 ? 1 : -1; for (const q of FXV.st.sand) { c.globalAlpha = .2 + q.s * .4; c.fillStyle = q.s > .6 ? "#f2d9a0" : "#b08a4a"; c.fillRect(Math.round(q.x), Math.round(q.y), q.l * d, 1); } c.globalAlpha = 1; }
      usa(6); mundo(); COOP.drawTags(c); ONL.drawSays(c); drawDtx(c); if (S.debugBars) drawSlotDebug(c); if (DEV.on && DEV.hit) devDrawHit(c);
      fixo(); if (CUT.on) cutDraw(c); drawPtsPops(c, camX); drawReticle(c, camX);
      const p = S.player; if (p && p.relT > 0) { const x = p.x - camX, y = p.y - 74; c.fillStyle = "#000"; c.fillRect(x - 12, y, 24, 3); c.fillStyle = "#ffd84a"; c.fillRect(x - 11, y + 1, 22 * (1 - p.relT / p.relMax), 1); }
      n = luzes(m, L, camX);
    } finally { g = g0; olha = 0; }
    // ---------- composição
    gl.activeTexture(gl.TEXTURE0); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    CM.forEach(([k], i) => { gl.bindTexture(gl.TEXTURE_2D, T[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, k); });
    gl.bindTexture(gl.TEXTURE_2D, TV); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, CM[2][0].__vid.canvas);
    gl.bindTexture(gl.TEXTURE_2D, TL); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, lc);
    const per = S.period || "noite", H = HORA[per], K = FXV.SKY[per], st = FXV.st, mol = FXV.wet() ? st.k : 0, sv = per === "noite" ? 1 - .5 * mol : TEMPO.sol(), pl = S.player;
    tomD += ((pl && dentro(m, pl.x) ? 1 : 0) - tomD) * .06; // o olho se ajusta ao entrar e sair
    Object.assign(val0, { uV: [VW, VH], uT: S.t, uCam: camX, uOy: oy, uG0: G0, uN: n, uL, uC, uR, uSol: [VW * K.x - camX * .015, K.y, H.sol * sv, H.raio * (.35 + .65 * sv)], uSolC: H.solC, uAmb: H.amb, uNev: H.nev, uDens: H.dens * (1 + .5 * mol + (st.wx === "sand" ? 1.4 * st.k : 0)), uTom: H.tom.map((v) => v + (Math.min(1, v) - v) * tomD), uMol: mol, uMat, vd: TV, uFoco: 1, uCl: H.cl, uSala: salas(m, camX), uFx: pl ? [pl.x - camX, pl.y - 40] : [VW / 2, 260], uS: H.S, uH: H.H, uVg: H.vg, uFl: fxReduced() ? 0 : Math.min(1, Math.max(0, st.flash)), a: T[0], b: T[1], c: T[2], d: T[3], e: T[4], f: T[5], h: T[6], lc: TL });
    let to = [0, 0, 0, 0]; if (torchOn()) { const [x, y] = shoulder(pl); to = [x - camX, y + 2, pl.torchA != null ? pl.torchA : pl.aim, CONFIG.torch.reach * .62]; } val0.uTo = to;
    const px = 1 / VW, py = 1 / VH, bor = (s, t, d, k) => { passo("borra", t, { a: s, dir: [px * k, 0] }); passo("borra", d, { a: t.x, dir: [0, py * k] }); };
    passo("masc", B.m1, {}); bor(B.m1.x, B.n0, B.m0, .5); bor(B.m0.x, B.n0, B.n1, 1.6);
    const len = (t, d, r) => passo("lente", d, { a: t, dir: [px * r, py * r] });
    len(T[0], B.ab, 2.6); len(T[1], B.bb, 1.9); len(T[2], B.cb, 1.5); len(T[4], B.eb, 4.2); bor(B.bb.x, B.t0, B.fb, 2.4);
    passo("luz", B.luz, { m: B.m0.x, mb: B.n1.x, fb: B.fb.x });
    { const dt = clamp(S.t - hT, 0, .1), dx = camX - hX; hT = S.t; hX = camX; if (Math.abs(dx) > VW / 2) { gl.bindFramebuffer(gl.FRAMEBUFFER, B.h0.fb); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); }
      passo("rastro", B.h1, { hz: B.h0.x, m: B.m0.x, uDt: dt, uDx: dx }); [B.h0, B.h1] = [B.h1, B.h0]; }
    passo("ar", B.ar, { hz: B.h0.x, m: B.m0.x, mb: B.n1.x }); bor(B.ar.x, B.ar1, B.ar, 1.1);
    passo("junta", B.hdr, { ab: B.ab.x, bb: B.bb.x, cb: B.cb.x, eb: B.eb.x, l0: B.luz.t[0], l1: B.luz.t[1], l2: B.luz.t[2], ar: B.ar.x, arb: B.ar.x, mb: B.n1.x });
    passo("claro", B.b0, { a: B.hdr.x });
    for (let i = 1; i < 6; i++) passo("desce", B["b" + i], { a: B["b" + (i - 1)].x, dir: [1.2 / B["b" + (i - 1)].w, 1.2 / B["b" + (i - 1)].h] });
    passo("fim", null, { a: B.hdr.x, b1: B.b2.x, b2: B.b4.x, b3: B.b5.x });
  }
  render = function () {
    if (lig && erro < 3) try { render3(); tela.style.display = "block"; return; } catch (e) { erro++; console.error("luz", e); }
    tela.style.display = "none"; render0();
  };
  setInterval(() => { if (S.mode !== "play" && S.mode !== "over" && S.mode !== "pause") tela.style.display = "none"; }, 200);
  addEventListener("keydown", (e) => { if (e.code === "KeyL" && !e.repeat && !/INPUT|TEXTAREA/.test(e.target.tagName)) { lig = !lig; S.pauseDrawn = false; } });
  const TQ = gl.getExtension("EXT_disjoint_timer_query_webgl2");
  /** tempo que a placa leva num quadro, em ms (mediana), sem contar espera de tela */
  const mede = async (n = 30) => {
    if (!TQ) return null; const v = [];
    for (let i = 0; i < n; i++) { const q = gl.createQuery(); gl.beginQuery(TQ.TIME_ELAPSED_EXT, q); render3(); gl.endQuery(TQ.TIME_ELAPSED_EXT); gl.flush(); for (let k = 0; k < 40 && !gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE); k++) await new Promise((r) => setTimeout(r, 5)); v.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6); gl.deleteQuery(q); }
    return v.sort((a, b) => a - b)[n >> 1];
  };
  window.LUZ3 = { mede, liga: (v) => { lig = v; S.pauseDrawn = false; }, HORA, tela, gl, get erro() { return erro; }, CM, fim: () => gl.finish(), r3: render3, r0: render0 };

  // Protótipo: joga sem gravar nada na conta nem no aparelho. ?mapa=lapa&hora=tarde&clima=rain começa direto.
  try { SAVE.save = () => {}; SAVE.push = () => {}; NET.startRun = () => {}; } catch (e) {}
  const comeca = (id, hora, clima) => {
    try { TUT.on = 0; TUT.start = () => {}; } catch (e) {}
    if (S.mode === "play") { try { endGame(false); } catch (e) {} }
    S.mi = Math.max(0, MAPS.findIndex((m) => m.id === id)); S.period = hora || "noite"; startGame(); FXV.set(clima || "clear");
  };
  LUZ3.comeca = comeca;
  // a tela de abertura espera um clique (o som do navegador precisa dele): a partida começa logo depois
  if (Q.get("mapa")) addEventListener("click", () => setTimeout(() => comeca(Q.get("mapa"), Q.get("hora"), Q.get("clima")), 900), { once: true });
})();

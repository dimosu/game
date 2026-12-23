# Fecha a arte na grade do teste: 90 px de altura por pessoa (medido no Backbone: 89), manchas chapadas, poucos tons.
import numpy as np
from PIL import Image
def lab(c):
    c=np.asarray(c,float)/255; c=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
    m=np.array([[.4122214708,.5363325363,.0514459929],[.2119034982,.6806995451,.1073969566],[.0883024619,.2817188376,.6299787005]]); l=np.cbrt(c@m.T)
    return l@np.array([[.2104542553,1.9779984951,.0259040371],[.7936177850,-2.4285922050,.7827717662],[-.0040720468,.4505937099,-.8086757660]])
def chave(a):  # alfa pela cor de fundo do canto; tira o respingo da cor
    a=a.astype(float); k=np.median(a[2:12,2:12].reshape(-1,3),0); verde=k[1]>180
    if verde: e=a[...,1]-np.maximum(a[...,0],a[...,2])
    else: e=np.minimum(a[...,0],a[...,2])-a[...,1]
    al=1-np.clip((e-28)/90,0,1); b=a.copy()
    if verde: b[...,1]=np.minimum(b[...,1],np.maximum(b[...,0],b[...,2])*1.02+4)
    else: t=np.minimum(b[...,0],b[...,2]); ex=np.clip(t-b[...,1]-14,0,None); b[...,0]-=ex; b[...,2]-=ex
    return np.clip(b,0,255),al
def reduz(b,al,w,h):  # media por area, com peso do alfa
    def r(x): return np.asarray(Image.fromarray(x.astype(np.float32),"F").resize((w,h),Image.BOX))
    A=r(al); return np.stack([r(b[...,i]*al)/np.maximum(A,1e-4) for i in range(3)],2),A
def paleta(px,n,semente=3):  # k-means em OKLab
    P=lab(px); g=np.random.default_rng(semente); 
    if len(P)>20000: s=g.choice(len(P),20000,replace=False); P=P[s]; px=px[s]
    C=[P[g.integers(len(P))]]
    for _ in range(n-1): d=np.min([((P-c)**2).sum(1) for c in C],0); C.append(P[g.choice(len(P),p=d/d.sum())])
    C=np.array(C)
    for _ in range(18):
        i=((P[:,None]-C[None])**2).sum(2).argmin(1); C=np.array([P[i==k].mean(0) if (i==k).any() else C[k] for k in range(n)])
    return np.array([np.median(px[i==k],0) if (i==k).any() else [0,0,0] for k in range(n)])
def fecha(rgb,A,pal,mancha=1):  # cor da paleta + limpeza de pixel solto (vizinhanca vota)
    L=lab(pal); h,w=A.shape; i=((lab(rgb.reshape(-1,3))[:,None]-L[None])**2).sum(2).argmin(1).reshape(h,w); m=A>.5
    for _ in range(mancha):
        P=np.pad(np.where(m,i,-1),1,constant_values=-1); V=np.stack([P[1+y:1+y+h,1+x:1+x+w] for y in(-1,0,1) for x in(-1,0,1) if x or y])
        ig=(V==i).sum(0); cont=np.stack([(V==k).sum(0) for k in range(len(pal))]); mm=cont.argmax(0); i=np.where((ig<=1)&(cont.max(0)>=4),mm,i)
    o=np.zeros((h,w,4),np.uint8); o[...,:3]=pal[i]; o[...,3]=m*255; o[~m]=0; return o
def volume(o,forca=1.0):  # normal: corpo arredondado pela distancia ate a borda + um pouco do claro/escuro
    m=o[...,3]>0; d=np.zeros(m.shape); e=m.copy()
    for _ in range(9):
        d+=e; p=np.pad(e,1); e=p[1:-1,1:-1]&p[:-2,1:-1]&p[2:,1:-1]&p[1:-1,:-2]&p[1:-1,2:]
    z=np.sqrt(np.clip(d/9,0,1))*7+o[...,:3].mean(2)/255*2.2*m
    for _ in range(2): p=np.pad(z,1,mode="edge"); z=(p[1:-1,1:-1]*2+p[:-2,1:-1]+p[2:,1:-1]+p[1:-1,:-2]+p[1:-1,2:])/6
    gy,gx=np.gradient(z); n=np.stack([-gx*forca,gy*forca,np.ones_like(z)],2); n/=np.linalg.norm(n,axis=2,keepdims=True)
    r=np.zeros(o.shape,np.uint8); r[...,:3]=(n*.5+.5)*255; r[...,3]=255; return r

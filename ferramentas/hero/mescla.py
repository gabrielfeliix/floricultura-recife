import numpy as np, cv2, sys
from PIL import Image
X0,Y0,CW,CH=-70,-100,1220,1300
I=cv2.imread('fotos/limpa.png').astype(np.float32)/255; M=cv2.imread('fotos/matte.png',0).astype(np.float32)/255; H,W=M.shape
pad=dict(top=-Y0,bottom=CH+Y0-H,left=-X0,right=CW+X0-W)
fundo=cv2.copyMakeBorder(I,*pad.values(),cv2.BORDER_REPLICATE); rep=cv2.GaussianBlur(fundo,(0,0),25); fora=np.ones((CH,CW),np.float32); fora[-Y0+6:-Y0+H-6,-X0+6:-X0+W-6]=0; fora=cv2.GaussianBlur(fora,(0,0),4)[...,None]; fundo=fundo*(1-fora)+rep*fora; M=cv2.copyMakeBorder(M,*pad.values(),cv2.BORDER_CONSTANT,value=0)
yy,xx=np.mgrid[:CH,:CW].astype(np.float32); X=xx+X0; Y=yy+Y0
ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
cx,cy,mw,mh=570,600,420,525                 # moldura 4:5
def ret(k=0,r=0):                          # distancia ate o retangulo da moldura aumentado em k; negativa por dentro
    qx,qy=np.abs(X-cx)-(mw+k-r),np.abs(Y-cy)-(mh+k-r)
    return np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-r
raio=((np.abs(X-572)/560)**2.8+(np.abs(Y-575)/np.where(Y<575,622,680))**2.8)**(1/2.8)
luz=1-ss(raio,.34,1.08)
# a cor do fundo passa de champanhe a dourado queimado e a vinho conforme a luz cai
E=fundo.copy(); t=luz[...,None]
pt=[0,.18,.42,.72,1]                        # quanto de luz -> cor que multiplica o fundo (B,G,R)
cor=np.array([[.085,.075,.13],[.125,.115,.235],[.265,.285,.45],[.60,.63,.76],[.86,.92,.98]],np.float32)
tom=np.dstack([np.interp(luz,pt,cor[:,c]) for c in range(3)]).astype(np.float32); E=E*tom
# ela e o buque: mesma foto, so um tom mais quente e a barra entrando na sombra
P=np.clip(fundo,0,1)**1.07*np.array([.95,.975,1.],np.float32); P=P*(1-.38*ss(Y,900,1140))[...,None]; E=E*(1-.22*ss(Y,860,1120))[...,None]
a_f=ss(luz,.0,.34)*(1-ss(Y,1085,1190))*ss(Y,44,125); a_p=M*(1-ss(Y,960,1090))
m=(M*(1-.86*ss(Y,860,1075)))[...,None]; C=E*(1-m)+P*m; A=np.maximum(a_f,a_p)
# fio de ouro reto, por tras dela e das flores
def fio(k,e,forca):
    d=np.abs(ret(k)); return np.clip(1.2-(d-e/2),0,1)*(d<e/2+1.2)*forca
L=np.maximum(fio(0,2.4,.95),fio(-13,1.1,.5))*(1-M*(1-ss(Y,1060,1120)))
g=np.array([.42,.74,.93],np.float32)*(.86+.14*np.sin(X/90+Y/130))[...,None]
C=C*(1-L[...,None])+g*L[...,None]; A=np.maximum(A,L)
o=np.dstack([np.clip(C,0,1)[...,::-1],np.clip(A,0,1)])
Image.fromarray((o*255+.5).astype(np.uint8),'RGBA').save('fotos/mescla.png')
B=np.full((CH,CW,3),(21,17,15),np.float32)/255; r=np.exp(-(((X-560)/620)**2+((Y-520)/600)**2))[...,None]; B+=r*np.array([.17,.02,.04])
Image.fromarray(((o[...,:3]*o[...,3:]+B*(1-o[...,3:]))*255).clip(0,255).astype(np.uint8)).save('fotos/mescla_ver.jpg',quality=90)

x0,y0,x1,y1=(150-X0)-110,(75-Y0)-110,(990-X0)+110,(1125-Y0)+70
x0=max(x0,0);x1=min(x1,CW);y1=min(y1,CH)
def beira(n,a,b,s): t=np.arange(n,dtype=np.float32); return np.clip((t-a)/s,0,1)*np.clip((b-t)/s,0,1)
q=o[y0:y1,x0:x1].copy(); h,w=q.shape[:2]; q[...,3]*=beira(w,0,w-1,70)[None]*beira(h,0,h-1,40)[:,None]
im2=Image.fromarray((q*255+.5).astype(np.uint8),'RGBA'); D='C:/dev/floriculturas/floricultura-recife/images/hero_buque_gigante.webp'
im2.save(D,quality=86,alpha_quality=90,method=6); import os
print((w,h),os.path.getsize(D))
# versao sem transparencia, para a previa do link no WhatsApp e nas buscas
b=np.full((h,w,3),(21,17,15),np.float32)/255; yy2,xx2=np.mgrid[:h,:w]; b+=np.exp(-(((xx2-w/2)/(w*.55))**2+((yy2-h/2)/(h*.5))**2))[...,None]*np.array([.15,.02,.04])
f=q[...,:3]*q[...,3:]+b*(1-q[...,3:]); Image.fromarray((f.clip(0,1)*255+.5).astype(np.uint8)).save('C:/dev/floriculturas/floricultura-recife/images/og/destaque.jpg',quality=86,optimize=True)

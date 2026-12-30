import numpy as np, cv2
im=cv2.imread('fotos/limpa.png'); H,W=im.shape[:2]; I=im.astype(np.float32)
lab=cv2.cvtColor(I/255,cv2.COLOR_BGR2Lab)
def nblur(x,m,s):
    m=m.astype(np.float32); k=cv2.GaussianBlur(m,(0,0),s)+1e-6
    return cv2.GaussianBlur(x*m[...,None],(0,0),s)/k[...,None], k
# fundo conhecido: longe da menina e do buque
longe=np.ones((H,W),np.uint8)
pol=np.array([[190,250],[230,225],[290,195],[330,140],[420,110],[480,100],[575,100],[640,150],[640,60],[700,35],[790,35],[815,90],[815,270],[870,410],[850,470],[800,520],[850,800],[960,1040],[960,1100],[900,1170],[700,1170],[420,1110],[380,1040],[325,1000],[300,820],[180,620],[185,530],[230,480],[230,400],[185,330]])
cv2.fillPoly(longe,[pol],0)
B=lab.copy(); m=longe.astype(np.float32)
# preenche o fundo por baixo dela, do perto para o longe
acc=np.zeros_like(lab); w=np.zeros((H,W),np.float32)
for s in (6,14,32,70,140):
    b,k=nblur(lab,m,s); novo=(w<.5)&(k>.12); acc[novo]=b[novo]; w[novo]=1
rest=w<.5; b,_=nblur(lab,m,200); acc[rest]=b[rest]
Bl=cv2.GaussianBlur(acc,(0,0),12); Bl[longe>0]=cv2.GaussianBlur(lab,(0,0),3)[longe>0]; Bl=cv2.GaussianBlur(Bl,(0,0),5)
dL=lab[...,0]-Bl[...,0]; dc=np.hypot(lab[...,1]-Bl[...,1],lab[...,2]-Bl[...,2])
yy,xx=np.mgrid[:H,:W]; piso=np.clip((yy-840)/60,0,1)
d=np.sqrt(dc**2*1.6+(dL*(1-.85*piso))**2)
cv2.imwrite('fotos/d.png',np.clip(d*6,0,255).astype(np.uint8))
g=np.full((H,W),cv2.GC_PR_BGD,np.uint8); g[longe>0]=cv2.GC_BGD; g[(longe==0)&(d>9)]=cv2.GC_PR_FGD; g[(longe==0)&(d>30)]=cv2.GC_FGD
bg=np.zeros((1,65));fg=np.zeros((1,65)); cv2.grabCut(im,g,None,bg,fg,4,cv2.GC_INIT_WITH_MASK)
core=((g==1)|(g==3)).astype(np.uint8)
n,l,st,_=cv2.connectedComponentsWithStats(core); core=(l==1+st[1:,4].argmax()).astype(np.uint8)
# buracos internos pequenos fazem parte dela
inv,_l,s2,_=cv2.connectedComponentsWithStats(1-core)
for i in range(1,inv):
    if s2[i,4]<2500 and longe[_l==i].max()==0: core[_l==i]=1
cv2.imwrite('fotos/core.png',core*255)
np.savez('fotos/rec.npz',core=core,Bl=Bl,d=d)
v=im.copy(); v[core==0]=(v[core==0]*.25+np.array([60,20,60])*.75).astype(np.uint8)
cv2.imwrite('fotos/core_ver.jpg',np.hstack([v,cv2.cvtColor(np.clip(d*6,0,255).astype(np.uint8),cv2.COLOR_GRAY2BGR)]))

import numpy as np
from PIL import Image, ImageFilter
im=Image.open('C:/dev/floriculturas/_versoes/foto-destaque-original-2026-12-30.jpeg').convert('RGB')
a=np.asarray(im).astype(float)
x0,y0,x1,y1=8,20,470,300; r=a[y0:y1,x0:x1]
yy,xx=np.mgrid[y0:y1,x0:x1]; u=(xx-x0)/(x1-x0)*2-1; v=(yy-y0)/(y1-y0)*2-1
B=np.stack([u**i*v**j for i in range(6) for j in range(6-i)],-1)
ok=np.ones(r.shape[:2],bool)
for _ in range(14):                       # superficie do fundo, descartando o que foge dela (letras e folhas)
    c,*_=np.linalg.lstsq(B[ok],r[ok],rcond=None); f=B@c; d=np.abs(r-f).max(-1); ok=d<max(5,np.percentile(d[ok],93))
letra=(d>5)&(((yy<186)&(xx<376)&(yy>45))|((yy>=186)&(yy<232)&(xx>125)&(xx<283)))
m=Image.fromarray((letra*255).astype('uint8')).filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(2.5))
m=np.asarray(m).astype(float)[...,None]/255
# grao do fundo de um trecho limpo, para nao ficar liso demais
g=a[330:330+(y1-y0)//2, 8:190]; g=g-np.asarray(Image.fromarray(g.astype('uint8')).filter(ImageFilter.GaussianBlur(4))).astype(float)
g=np.tile(np.concatenate([g,g[::-1]],0),(2,4,1))[:y1-y0,:x1-x0]
a[y0:y1,x0:x1]=r*(1-m)+(f+g)*m
o=Image.fromarray(a.clip(0,255).astype('uint8')); o.save('fotos/limpa.png')
h=o.crop((102,0,1039,1171)); h.save('C:/dev/floriculturas/floricultura-recife/images/hero_buque_gigante.webp',quality=84,method=6)
import os;print(h.size,os.path.getsize('C:/dev/floriculturas/floricultura-recife/images/hero_buque_gigante.webp'))
o.crop((0,0,560,330)).resize((1120,660)).save('fotos/limpa_zoom.png')

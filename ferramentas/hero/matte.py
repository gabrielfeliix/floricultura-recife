import numpy as np, cv2
im=cv2.imread('fotos/limpa.png'); H,W=im.shape[:2]; I=im.astype(np.float32)/255
z=np.load('fotos/rec.npz'); d=z['d'].astype(np.float32); B=cv2.cvtColor(z['Bl'].astype(np.float32),cv2.COLOR_Lab2BGR)
def pol(*p):
    m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.array(p)],1); return m.astype(np.float32)
ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
d1=cv2.bilateralFilter(d,5,6,2)
viz=cv2.GaussianBlur(cv2.dilate(d1,cv2.getStructuringElement(2,(15,15))),(0,0),4)
folha=np.clip((d1-3.5)/np.clip(.62*viz-3.5,7,45),0,1); pano=ss(cv2.GaussianBlur(d,(0,0),1.2),2.6,7.5)
# tule: manga e saia usam o limiar suave
tule=np.maximum(pol([705,285],[760,275],[870,340],[870,470],[790,470],[700,470]),pol([600,640],[745,555],[800,555],[980,1060],[980,1171],[380,1171],[400,1020],[600,1030]))
tule=cv2.GaussianBlur(tule,(0,0),6); a=folha*(1-tule)+pano*tule
# por dentro do que e opaco, fecha tudo (petala clara, papel bege, pele, vestido)
opaco=np.maximum.reduce([pol([650,110],[690,70],[770,80],[785,150],[752,205],[715,222],[712,262],[690,285],[660,240],[652,180]),
 pol([650,300],[700,285],[775,300],[762,400],[722,440],[712,470],[600,640],[540,650],[520,630],[700,480],[660,440]),
 pol([530,625],[640,520],[712,484],[716,535],[600,640]),pol([380,360],[640,360],[640,440],[600,600],[400,600],[360,440]),
 pol([385,640],[520,640],[600,660],[680,850],[600,890],[660,930],[655,1015],[400,1010],[350,960],[370,920],[340,830],[400,720]),
 pol([620,650],[735,562],[766,566],[792,645],[813,735],[832,825],[847,915],[880,985],[900,1040],[800,1120],[700,1130],[600,1100],[480,1060],[480,1035],[665,1025],[690,940],[690,850])])
fech=(cv2.morphologyEx((d>6).astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(9,9))))
op=cv2.GaussianBlur(cv2.erode(np.minimum(opaco,1),np.ones((5,5))),(0,0),2.5)
a=np.maximum(a,op)
fora=1-cv2.GaussianBlur(cv2.dilate(pol([185,240],[230,215],[290,190],[335,140],[430,110],[500,95],[580,95],[640,140],[640,60],[700,35],[800,35],[820,90],[820,270],[880,410],[850,475],[800,520],[850,800],[965,1030],[965,1110],[900,1171],[600,1171],[420,1120],[380,1040],[320,1000],[300,820],[180,630],[185,530],[230,480],[190,400],[180,320]),np.ones((5,5))),(0,0),3)
a*=1-fora; a=np.clip(a,0,1)
cv2.imwrite('fotos/matte.png',(cv2.GaussianBlur(a,(0,0),1.2)*255).astype(np.uint8))

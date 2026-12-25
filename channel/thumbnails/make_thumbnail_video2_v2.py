import math, engine as E
from lib import Ink, INK, RED, K, WHITE
from PIL import Image, ImageDraw
w,h=1280,720
E.W,E.H=w,h; E.SPEC={"bg":"plain"}
FB="/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf"
def T(d,x,y,t,sz,c,stroke=7,anchor="mm"):
    d.text((x*K,y*K),t,font=E.font(sz),fill=c,anchor=anchor,stroke_width=int(stroke*K),stroke_fill=WHITE)
def rays(d,cx,cy,n,c1,c2,off=0):
    R=2200
    for i in range(n):
        a0=(i/n)*2*math.pi+off; a1=((i+1)/n)*2*math.pi+off
        d.polygon([(cx*K,cy*K),((cx+R*math.cos(a0))*K,(cy+R*math.sin(a0))*K),((cx+R*math.cos(a1))*K,(cy+R*math.sin(a1))*K)],fill=c1 if i%2 else c2)
def stopwatch(g,d,cx,cy,r):
    g.circ(cx,cy-r-18,r*0.13,WHITE,INK,6,3,0.5,20); g.line([(cx,cy-r-8),(cx,cy-r+12)],10,INK,4)
    g.circ(cx,cy,r,WHITE,INK,10,5,1.0,60)
    g.circ(cx,cy,r*0.86,(255,243,246),RED,5,6,0.8,60)
    for k in range(12):
        a=k*math.pi/6; g.line([(cx+math.cos(a)*r*0.72,cy+math.sin(a)*r*0.72),(cx+math.cos(a)*r*0.82,cy+math.sin(a)*r*0.82)],6,INK,k)
def base(kind):
    img=Image.new("RGB",(w*K,h*K),(255,250,246)); d=ImageDraw.Draw(img); g=Ink(d,3); g.img=img
    return img,d,g
# ---------- Version A: shocked character + stopwatch
img,d,g=base("A")
rays(d,330,420,28,(253,226,233),(255,250,246))
g.ell(300,684,150,14,(232,214,218))
spr=E.sprite("sheet2_15",600); img.paste(spr,(int(300*K-spr.width/2),int(678*K-spr.height)),spr)
T(d,860,62,"HOW A WEBPAGE LOADS",50,INK,6)
stopwatch(g,d,880,380,200)
T(d,880,372,"0.3",190,RED,9); T(d,880,500,"SECONDS",52,INK,6)
for k,yy in enumerate((300,380,460)): g.line([(610,yy),(610+90+k*10,yy)],8,INK,20+k)
T(d,880,665,"WAIT... THAT FAST?!",58,INK,7)
img.resize((w,h),Image.LANCZOS).save("/home/user/es-splunk/channel/thumbnails/video2_webpage_thumbnail_A_1280x720.jpg",quality=92)
# ---------- Version B: huge number + shocked character
img,d,g=base("B")
rays(d,960,380,30,(253,226,233),(255,250,246),0.1)
T(d,370,95,"HOW A WEBPAGE LOADS IN",46,INK,6)
T(d,365,290,"0.3",340,RED,14)
T(d,355,520,"SECONDS?!",120,INK,10)
g.line([(80,590),(300,580),(520,592),(640,584)],12,RED,9,1.8)
g.ell(960,688,160,14,(232,214,218))
spr=E.sprite("sheet2_15",640); img.paste(spr,(int(960*K-spr.width/2),int(682*K-spr.height)),spr)
E.icon(g,"laptop",150,660,0.55,0.5); g.line([(240,650),(380,650)],5,INK,5); g.poly([(380,636),(404,650),(380,664)],INK,INK,2,6,0.2); E.icon(g,"globe",450,650,0.5,0.5)
img.resize((w,h),Image.LANCZOS).save("/home/user/es-splunk/channel/thumbnails/video2_webpage_thumbnail_B_1280x720.jpg",quality=92)

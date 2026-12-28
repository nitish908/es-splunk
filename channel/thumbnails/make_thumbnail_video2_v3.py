import math, engine as E
from lib import Ink, INK, RED, K, WHITE
from PIL import Image, ImageDraw
w,h=1280,720
E.W,E.H=w,h; E.SPEC={"bg":"plain"}
def T(d,x,y,t,sz,c,stroke=7,anchor="mm"):
    d.text((x*K,y*K),t,font=E.font(sz),fill=c,anchor=anchor,stroke_width=int(stroke*K),stroke_fill=WHITE)
def rays(d,cx,cy,n,c1,c2,off=0):
    R=2200
    for i in range(n):
        a0=(i/n)*2*math.pi+off; a1=((i+1)/n)*2*math.pi+off
        d.polygon([(cx*K,cy*K),((cx+R*math.cos(a0))*K,(cy+R*math.sin(a0))*K),((cx+R*math.cos(a1))*K,(cy+R*math.sin(a1))*K)],fill=c1 if i%2 else c2)
def make(pose,h_,cx,flip,out,speed=False):
    img=Image.new("RGB",(w*K,h*K),(255,250,246)); d=ImageDraw.Draw(img); g=Ink(d,3); g.img=img
    rays(d,cx,380,30,(253,226,233),(255,250,246),0.1)
    T(d,370,95,"HOW A WEBPAGE LOADS IN",46,INK,6); T(d,365,290,"0.3",340,RED,14); T(d,355,520,"SECONDS?!",120,INK,10)
    g.line([(80,590),(300,580),(520,592),(640,584)],12,RED,9,1.8)
    E.icon(g,"laptop",150,660,0.55,0.5); g.line([(240,650),(380,650)],5,INK,5); g.poly([(380,636),(404,650),(380,664)],INK,INK,2,6,0.2); E.icon(g,"globe",450,650,0.5,0.5)
    g.ell(cx,688,170,14,(232,214,218))
    spr=E.sprite(pose,h_)
    if flip: spr=spr.transpose(Image.FLIP_LEFT_RIGHT)
    img.paste(spr,(int(cx*K-spr.width/2),int(682*K-spr.height)),spr)
    if speed:
        for k,yy in enumerate((330,400,470)): g.line([(cx+250,yy),(cx+350+k*18,yy)],9,INK,30+k)
    img.resize((w,h),Image.LANCZOS).save(out,quality=92)
P="/home/user/es-splunk/channel/thumbnails/"
make("sheet2_05",540,1010,True,P+"video2_webpage_thumbnail_C_running_1280x720.jpg",speed=False)
make("sheet2_06",640,960,False,P+"video2_webpage_thumbnail_D_excited_1280x720.jpg")
make("sheet2_29",500,985,False,P+"video2_webpage_thumbnail_E_selfie_1280x720.jpg")

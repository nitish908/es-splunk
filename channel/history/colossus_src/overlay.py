"""captions, labels and buttons drawn with Pillow. overlay(t) -> RGBA 1080x1920. No browser, so nothing can drop out."""
import json,os,re; from PIL import Image,ImageDraw,ImageFont
HERE=os.path.dirname(os.path.abspath(__file__)); TM=json.load(open(HERE+"/timing.json")); L=TM["lines"]; F="/usr/share/fonts/opentype/inter/Inter-Black.otf"
from functools import lru_cache
@lru_cache(None)
def font(s): return ImageFont.truetype(F,s)
def w(i,word,n=0): return [x["s"] for x in L[i]["words"] if x["w"].lower().replace("'","").strip(".,")==word][n]
CH=[]
for l in L[:-1]:
    tk=l["text"].split(); assert len(tk)==len(l["words"]),l["text"]; cur=[];out=[]
    for i,x in enumerate(l["words"]):
        cur.append((tk[i],x["s"])); end=re.search(r"[.?!,]$",tk[i]); nx=i+1<len(tk) and re.search(r"[.?!,]$",tk[i+1]); ln=len(" ".join(c[0] for c in cur)); nl=ln+1+(len(tk[i+1]) if i+1<len(tk) else 0)
        if i==len(tk)-1 or (end and ln>=4) or nl>18 or (len(cur)>=3 and not nx): out.append([cur,cur[0][1]-.04,0]); cur=[]
    for i,o in enumerate(out): o[2]=out[i+1][1] if i+1<len(out) else l["speechEnd"]+.2
    CH+=out
s=lambda i:L[i]["start"]-.1
# text, on, off, size, fill, ink
LAB=[("2,300 YEARS AGO",w(1,"years"),w(1,"forty")-.08,76,"#fff3d6","#1b120c"),("40,000 MEN",w(1,"forty"),s(2),92,"#d8261c","#fff"),
 ("130 FEET TALL",w(2,"hundred"),w(2,"rhodes")-.15,84,"#fff3d6","#1b120c"),("RHODES HELD OUT!",w(2,"rhodes"),s(3),76,"#ffd21f","#1b120c"),
 ("SOLD!",w(4,"sold"),w(4,"build")-.4,104,"#ffd21f","#1b120c"),("OVER 100 FEET",w(4,"hundred"),s(5),82,"#fff3d6","#1b120c"),
 ("MYTH",w(5,"myth"),s(6),124,"#d8261c","#fff"),("54 YEARS LATER",w(6,"fifty"),w(6,"earthquake")-.1,80,"#fff3d6","#1b120c"),("EARTHQUAKE!",w(6,"earthquake"),s(7),88,"#d8261c","#fff"),
 ("JUST ONE THUMB",w(7,"thumb"),s(8),80,"#ffd21f","#1b120c"),("800 YEARS",w(8,"eight"),w(8,"then")-.12,96,"#fff3d6","#1b120c"),("900 CAMELS",w(8,"nine"),s(9),92,"#ffd21f","#1b120c"),("SOLD AS SCRAP",w(9,"sold"),s(10),84,"#d8261c","#fff")]
@lru_cache(None)
def plaque(t,size,bg,ink):
    f=font(size); b=f.getbbox(t); W,H=b[2]-b[0]+76,size+52; im=Image.new("RGBA",(W+8,H+8)); d=ImageDraw.Draw(im); d.rounded_rectangle((4,4,W+3,H+3),28,fill=bg,outline="#1b120c",width=9); d.text((W/2+4,H/2+4),t,font=f,fill=ink,anchor="mm"); return im
def put(im,p,cx,cy,k,a):
    q=p.resize((max(1,round(p.width*k)),max(1,round(p.height*k))),Image.LANCZOS) if abs(k-1)>.004 else p
    if a<.995: q=q.copy(); q.putalpha(q.getchannel("A").point(lambda v:int(v*a)))
    im.alpha_composite(q,(round(cx-q.width/2),round(cy-q.height/2)))
@lru_cache(64)
def cap(words,on):
    size=96
    while True:
        f=font(size); sp=30; ws=[f.getlength(x) for x in words]; W=sum(ws)+sp*(len(words)-1)
        if W<950: break
        size-=4
    im=Image.new("RGBA",(int(W)+60,170)); d=ImageDraw.Draw(im); x=30
    for i,t in enumerate(words): d.text((x,85),t,font=f,fill="#ffe14d" if i==on else "#fff",anchor="lm",stroke_width=11,stroke_fill="#000"); x+=ws[i]+sp
    return im
@lru_cache(None)
def btn(t,bg,ink,icon):
    im=Image.new("RGBA",(648,138)); d=ImageDraw.Draw(im); d.rounded_rectangle((4,4,643,133),64,fill=bg,outline="#000",width=9); f=font(64); W=f.getlength(t)+(86 if icon else 0); x=324-W/2
    if icon=="like":
        e=ImageFont.truetype("/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf",109); g=Image.new("RGBA",(136,128)); ImageDraw.Draw(g).text((0,0),"\U0001F44D",font=e,embedded_color=True); im.alpha_composite(g.resize((72,68),Image.LANCZOS),(int(x),34)); x+=86
    if icon=="share": d.line([(x+8,92),(x+56,46)],fill=ink,width=11); d.polygon([(x+66,36),(x+30,42),(x+60,72)],fill=ink); x+=86
    d.text((x,69),t,font=f,fill=ink,anchor="lm"); return im
cl=lambda x:max(0,min(1,x))
def overlay(t):
    im=Image.new("RGBA",(1080,1920))
    for tx,a,b,sz,bg,ink in LAB:
        a-=.06
        if a<=t<b: k=cl((t-a)/.16); put(im,plaque(tx,sz,bg,ink),540,225,1.28-.28*k*(2-k),k)
    for ws,a,b in CH:
        if a<=t<b: on=max(i for i,x in enumerate(ws) if i==0 or t>=x[1]-.03); k=cl((t-a)/.09); put(im,cap(tuple(x[0] for x in ws),on),540,1552,.9+.1*k,1); break
    for i,(wd,tx,bg,ink,ic) in enumerate((("like","LIKE","#fff","#000","like"),("share","SHARE","#fff","#000","share"),("subscribe","SUBSCRIBE","#e5342b","#fff",None))):
        k=cl((t-w(10,wd)+.05)/.22)
        if k>0: put(im,btn(tx,bg,ink,ic),540,250+i*155+50*(1-k)**2,1,k)
    return im

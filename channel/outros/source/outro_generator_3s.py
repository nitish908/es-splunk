import sys, os, json, math, subprocess
sys.path.insert(0,"ink")
from lib import Ink, INK, RED, GREY, GREY2, WHITE, K, clamp, ease, font
from PIL import Image, ImageDraw
from multiprocessing import Pool
FPS=24
ORI=sys.argv[1] if len(sys.argv)>1 else "p"
if ORI=="p": W,H,OW,OH=720,1280,1080,1920
else: W,H,OW,OH=1280,720,1920,1080
A="/home/user/es-splunk/stickman-assets/sheet2_actions/"
tb=json.load(open("outro2/tb.json")); V0=0.3
T={w["w"].lower():V0+w["t"] for w in tb}
tLike=max(T["like"]+0.15,0.5); tShare=max(T["share"]+0.15,tLike+0.35); tSub=max(T["subscribe"]+0.2,tShare+0.4)
VEND=V0+tb[-1]["t"]+tb[-1]["d"]
TOTAL=2.8
SP={}
def spr(name,h):
    k=(name,h)
    if k not in SP:
        im=Image.open(A+name+".png"); s=h*K/im.height; SP[k]=im.resize((max(1,int(im.width*s)),max(1,int(im.height*s))),Image.LANCZOS)
    return SP[k]
def pop(t,s,d=0.3):
    u=clamp((t-s)/d)
    if u<=0: return 0
    return 1+2.70158*(u-1)**3+1.70158*(u-1)**2 if u<1 else 1
if ORI=="p":
    POS={"like":(360,260),"share":(360,400),"sub":(360,545)}; CH=(190,1010,340); CHH=340; TITLE=(360,150); CAP=960
else:
    POS={"like":(470,250),"share":(790,250),"sub":(640,440)}; CH=(215,640,400); CHH=400; TITLE=(640,100); CAP=630
BW,BH=250,104
def rot(p,c,a): 
    x,y=p[0]-c[0],p[1]-c[1]; return (c[0]+x*math.cos(a)-y*math.sin(a),c[1]+x*math.sin(a)+y*math.cos(a))
def button(g,x,y,s,fill,out,label,tc,pressed):
    sc=s*(0.92 if pressed else 1); w,h=BW*sc,BH*sc; c=12
    pts=[(x-w/2+c,y-h/2),(x+w/2-c,y-h/2),(x+w/2,y-h/2+c),(x+w/2,y+h/2-c),(x+w/2-c,y+h/2),(x-w/2+c,y+h/2),(x-w/2,y+h/2-c),(x-w/2,y-h/2+c)]
    g.poly(pts,fill,out,4.5,3)
    return sc
def thumb(g,x,y,sc,col):
    g.poly([(x-28*sc,y-2*sc),(x-14*sc,y-2*sc),(x-14*sc,y+22*sc),(x-28*sc,y+22*sc)],col,INK,3,1)
    g.poly([(x-14*sc,y-2*sc),(x-8*sc,y-20*sc),(x,y-26*sc),(x+6*sc,y-14*sc),(x+4*sc,y-2*sc),(x+26*sc,y-2*sc),(x+28*sc,y+20*sc),(x-14*sc,y+22*sc)],col,INK,3,2)
def shareicon(g,x,y,sc,col):
    g.line([(x-22*sc,y+14*sc),(x-22*sc,y-2*sc),(x+4*sc,y-2*sc)],6*sc,col,5)
    g.poly([(x+2*sc,y-16*sc),(x+26*sc,y-2*sc),(x+2*sc,y+12*sc)],col,INK,3,6)
def bell(g,x,y,sc,ang,col):
    c=(x,y-20*sc)
    pts=[(x-18*sc,y+12*sc),(x-14*sc,y-10*sc),(x-6*sc,y-22*sc),(x+6*sc,y-22*sc),(x+14*sc,y-10*sc),(x+18*sc,y+12*sc)]
    g.poly([rot(p,c,ang) for p in pts],col,INK,3,7); 
    g.line([rot((x-22*sc,y+12*sc),c,ang),rot((x+22*sc,y+12*sc),c,ang)],5*sc,INK,8)
    q=rot((x,y+20*sc),c,ang); g.circ(q[0],q[1],5*sc,INK,INK,2,9)
def cursor(g,x,y):
    pts=[(x,y),(x,y+30),(x+8,y+23),(x+14,y+36),(x+20,y+33),(x+14,y+21),(x+25,y+20)]
    g.poly(pts,INK,WHITE,2.5,11,0.2)
def frame(fi):
    t=fi/FPS; boil=int(t*8)
    img=Image.new("RGB",(W*K,H*K),WHITE); d=ImageDraw.Draw(img); g=Ink(d,boil)
    g.blob(W/2,H/2,W*0.46,H*0.43,GREY,seed=21)
    u=pop(t,0.0,0.4)
    if u>0: g.txt(TITLE[0],TITLE[1],"Enjoyed the video?",max(6,int(52*u)),INK)
    ck={"like":tLike,"share":tShare,"sub":tSub}; appear={"like":0.0,"share":0.08,"sub":0.16}
    sub_done=t>=tSub
    for key in ("like","share","sub"):
        p=pop(t,appear[key],0.35)
        if p<=0: continue
        x,y=POS[key]; pressed=0<=t-ck[key]<0.18
        done=t>=ck[key]
        if key=="sub":
            fill=GREY2 if sub_done else RED; tc=INK if sub_done else WHITE
            sc=button(g,x,y,p*1.1,fill,INK,"",tc,pressed)
            label="SUBSCRIBED" if sub_done else "SUBSCRIBE"
            g.txt(x+(18 if sub_done else 0),y,label,max(6,int((26 if sub_done else 30)*p)),tc)
            if sub_done:
                ang=math.sin((t-tSub)*22)*0.45*max(0,1-(t-tSub)/1.3)
                bell(g,x+BW*0.5*1.1+44,y+4,1.0*p,ang,(255,206,40))
        else:
            fill=RED if done else WHITE; tc=WHITE if done else INK
            sc=button(g,x,y,p,fill,INK,"",tc,pressed)
            g.txt(x+26,y,"LIKE" if key=="like" else "SHARE",max(6,int(34*p*sc/p)),tc)
            ix=x-BW*0.5*p+52
            (thumb if key=="like" else shareicon)(g,ix,y,0.9*p,WHITE if done else (255,255,255))
        if 0<=t-ck[key]<0.5:
            r=(t-ck[key])/0.5
            for a in range(8):
                ang=a*math.pi/4; g.line([(x+math.cos(ang)*(BW*0.55+r*30),y+math.sin(ang)*(BH*0.8+r*30)),(x+math.cos(ang)*(BW*0.55+r*30+14),y+math.sin(ang)*(BH*0.8+r*30+14))],4,RED,a)
    # cursor path
    if t>0.0:
        pts=[(W+40,H-60),POS["like"],POS["share"],POS["sub"]]; tm=[0.0,tLike-0.12,tShare-0.12,tSub-0.12]
        for i in range(1,4):
            if t<=tm[i] or i==3:
                u=ease((t-tm[i-1])/(tm[i]-tm[i-1])); a,b=pts[i-1],pts[i]
                cx,cy=a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u; break
        if t>tSub-0.12: cx,cy=pts[3]
        cursor(g,cx+40,cy+8)
    # character
    name="sheet2_20_waving" if not sub_done else "sheet2_02_jump_joy"
    cp=pop(t,0.0,0.35)
    if cp>0:
        im=spr(name,CH[2]); bob=math.sin(t*6)*0.015 if sub_done else math.sin(t*4)*0.01
        im=im.resize((max(1,int(im.width*cp*(1-bob))),max(1,int(im.height*cp*(1+bob)))),Image.BILINEAR)
        g.ell(CH[0],CH[1]+4,100*cp,12*cp,GREY2)
        hop=abs(math.sin((t-tSub)*7))*18 if sub_done and t<tSub+1.5 else 0
        img.paste(im,(int(CH[0]*K-im.width/2),int((CH[1]-hop)*K-im.height+8*K)),im)
    # caption
    txt="Like, share and subscribe!"
    if V0<=t<=VEND+0.4:
        sz=46; f=font(sz); bb=d.textbbox((0,0),txt,font=f); tw=(bb[2]-bb[0])/K; pw=tw+56
        d.rounded_rectangle([(W/2-pw/2)*K,CAP*K,(W/2+pw/2)*K,(CAP+78)*K],39*K,fill=INK)
        d.text((W/2*K,(CAP+39)*K),txt,font=f,fill=WHITE,anchor="mm")
    img.resize((OW,OH),Image.LANCZOS).save(f"outro2/{ORI}/f{fi:04d}.png"); return fi
if __name__=="__main__":
    os.makedirs(f"outro2/{ORI}",exist_ok=True)
    n=int(TOTAL*FPS); print("frames",n,"total",TOTAL,"clicks",round(tLike,2),round(tShare,2),round(tSub,2))
    only=[int(x) for x in sys.argv[2:]]
    if only:
        for fi in only: frame(fi)
    else:
        with Pool(4) as p: list(p.imap_unordered(frame,range(n),chunksize=6))

import sys, os, json, math, glob, subprocess, time, importlib.util
sys.path.insert(0,"/tmp/claude-0/s/751393510594/scratchpad/ink")
import lib
from lib import Ink, INK, CHAR, RED, GREY, GREY2, WHITE, K, clamp, ease, font
from PIL import Image, ImageDraw
import numpy as np
from scipy import ndimage as ndi
from multiprocessing import Pool
FPS=24
ASSETS="/home/user/es-splunk/stickman-assets/"
OUTRO={"p":"/home/user/es-splunk/channel/outros/outro_3s_9x16.mp4","l":"/home/user/es-splunk/channel/outros/outro_3s_16x9.mp4"}
SCRATCH="/tmp/claude-0/s/751393510594/scratchpad/"
def load_spec(path):
    sp=importlib.util.spec_from_file_location("spec",path); m=importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m.SPEC
SPEC=None; ORI=None; W=H=OW=OH=0; D=[]; STARTS=[]; TOTAL=0; CAPS=[]; WORK=""
def mix(a,b,u): return tuple(int(a[i]+(b[i]-a[i])*u) for i in range(3))
COL={"ink":INK,"red":RED,"grey":(110,112,120),"white":WHITE,"char":CHAR}
SPR={}
def sprite(name,h):
    k=(name,h)
    if k not in SPR:
        f=glob.glob(ASSETS+f"*/{name}_*.png")+glob.glob(ASSETS+f"*/{name}.png")
        im=Image.open(f[0]); s=h*K/im.height; SPR[k]=im.resize((max(1,int(im.width*s)),max(1,int(im.height*s))),Image.LANCZOS)
    return SPR[k]
def pop(t,s,d=0.4):
    u=clamp((t-s)/d)
    if u<=0: return 0
    return 1+2.70158*(u-1)**3+1.70158*(u-1)**2 if u<1 else 1
def pathpos(pts,u):
    L=[0]
    for i in range(1,len(pts)): L.append(L[-1]+math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]))
    d=clamp(u)*L[-1]
    for i in range(1,len(pts)):
        if d<=L[i]:
            f=(d-L[i-1])/max(1e-6,(L[i]-L[i-1])); return (pts[i-1][0]+(pts[i][0]-pts[i-1][0])*f,pts[i-1][1]+(pts[i][1]-pts[i-1][1])*f)
    return pts[-1]

# ---------- character motion
ALT={"sheet2_01":["sheet2_18"],"sheet2_18":["sheet2_19"],"sheet2_19":["sheet2_20"],"sheet2_20":["sheet2_00"],"sheet2_00":["sheet2_19"],
     "sheet2_15":["sheet2_16"],"sheet2_16":["sheet2_18"],"sheet1_09":["sheet2_01"],"sheet2_02":["sheet1_11"],"sheet1_11":["sheet2_02"]}
HOP={"sheet2_02","sheet1_11","sheet2_06","sheet2_33"}
PARTS={}
def parts(name,h):
    key=(name,h)
    if key in PARTS: return PARTS[key]
    spr=sprite(name,h); a=np.array(spr); w0,h0=spr.size
    white=(a[...,0]>235)&(a[...,1]>235)&(a[...,2]>235)&(a[...,3]>200)
    white=ndi.binary_closing(white,iterations=max(2,int(h0*0.012))); lab,n=ndi.label(white); best=None
    for i,sl in enumerate(ndi.find_objects(lab),1):
        bh=sl[0].stop-sl[0].start; bw=sl[1].stop-sl[1].start; ar=int(ndi.binary_fill_holes(lab[sl]==i).sum())
        if ar<0.01*w0*h0: continue
        asp=min(bw,bh)/max(bw,bh); fill=ar/(bw*bh)
        if asp>=0.8 and 0.65<=fill<=0.88 and (best is None or ar>best[0]): best=(ar,sl,i)
    pad=int(0.3*max(w0,h0)); W2,H2=w0+2*pad,h0+2*pad
    body=Image.new("RGBA",(W2,H2),(0,0,0,0)); body.paste(spr,(pad,pad))
    if best is None:
        PARTS[key]=(body,None,None,pad); return PARTS[key]
    sl=best[1]; cy=(sl[0].start+sl[0].stop)/2; cx=(sl[1].start+sl[1].stop)/2; r0=max(sl[0].stop-sl[0].start,sl[1].stop-sl[1].start)/2
    comp=np.zeros((h0,w0),bool); comp[sl]=ndi.binary_fill_holes(lab[sl]==best[2])
    hm=ndi.binary_dilation(comp,iterations=int(r0*0.13)+2)&(a[...,3]>0)       # head interior + its ink outline
    bm=ndi.binary_dilation(hm,iterations=2)
    r=r0
    ha=a.copy(); ha[~hm]=0; ba=a.copy(); ba[bm]=0
    ha[...,3]=np.where(ha[...,3]<120,0,ha[...,3])
    ba[...,3]=np.where(ba[...,3]<120,0,ba[...,3])
    head=Image.new("RGBA",(W2,H2),(0,0,0,0)); head.paste(Image.fromarray(ha),(pad,pad))
    body=Image.new("RGBA",(W2,H2),(0,0,0,0)); body.paste(Image.fromarray(ba),(pad,pad))
    PARTS[key]=(body,head,(pad+cx,pad+cy+r0*0.95),pad); return PARTS[key]
def char_frame(g,e,lt,t,Dd):
    """Draw an animated character. t = time since the element appeared."""
    x,base,h=e["x"],e["base"],e["h"]; sw=e.get("sway",1.0)
    names=e.get("poses") or [e["pose"]]
    if e.get("gesture",True) and len(names)==1 and names[0] in ALT: names=names+ALT[names[0]]
    rate=e.get("rate",None)
    ENT=0.75 if e.get("enter","run")=="run" else 0.0
    side=-1 if x<W/2 else 1
    entering=t<ENT
    if entering:
        u=clamp(t/ENT); nm="sheet2_05"; ex=(-120 if side<0 else W+120); px=ex+(x-ex)*ease(u)
        hop=abs(math.sin(u*math.pi*5))*16; flip=side>0; dxo=0; sq=0; lean=-6*(1-u)*(-side)*0
    else:
        tt=t-ENT
        if rate: idx=int(tt*rate)%len(names); since=(tt*rate)%1.0/rate
        else:
            per=e.get("period",2.0); idx=int(tt/per)%len(names); since=tt-int(tt/per)*per
        nm=names[idx]; px=x; flip=e.get("flip",False)
        sq=math.sin(math.pi*clamp(since/0.2))*0.14 if (len(names)>1 and since<0.2 and tt>0.1) or (tt<0.12) else 0
        hop=(abs(math.sin(2*math.pi*1.15*tt))*(h*0.045) if (nm in HOP or e.get("hop")) else 0)
        if nm in HOP and since<0.2: sq*=0.4
    hh=h
    body,head,piv,pad=parts(nm,hh)
    boil=int(lt*8); rr=__import__("random").Random(hash((nm,boil,int(x)))&0xffff)
    ang_head=(2.0*math.sin(1.3*t+x*0.01))*sw*e.get('head',1.0) if not entering else 0.0
    canvas=body.copy()
    if head is not None:
        hl=head.rotate(ang_head,center=piv,resample=Image.BICUBIC)
        canvas.alpha_composite(hl)
    else:
        canvas=body
    # body: breathing / squash & stretch, lean, boil jitter
    br=0.018*math.sin(t*5.2)*sw
    sy=1+br+sq*0.8-(0.0); sx=1-br*0.6-sq*0.5
    if flip: canvas=canvas.transpose(Image.FLIP_LEFT_RIGHT)
    cw,ch=canvas.size
    canvas=canvas.resize((max(1,int(cw*sx)),max(1,int(ch*sy))),Image.BILINEAR)
    lean=(math.sin(t*2.0+x*0.02)*1.6*sw if not entering else (-7 if side<0 else 7)*(1-clamp(t/ENT)))+rr.uniform(-0.2,0.2)
    # rotate about the feet: bottom centre of the sprite content (canvas bottom minus pad)
    fx=canvas.width/2; fy=canvas.height-pad*sy
    canvas=canvas.rotate(-lean if not flip else lean,center=(fx,fy),resample=Image.BICUBIC)
    jx,jy=rr.uniform(-0.5,0.5),rr.uniform(-0.5,0.5)
    p=pop(t,0,0.3) if e.get("enter","run")!="run" else 1.0
    if p<=0: return
    if p!=1.0: canvas=canvas.resize((max(1,int(canvas.width*p)),max(1,int(canvas.height*p))),Image.BILINEAR); fy*=p; fx*=p
    # shadow
    sh=0.9-0.4*(hop/(h*0.1+1)) if hop else 0.9
    wshadow=min(parts(nm,hh)[0].size[0]/K*0.3,140)*p*sh
    g.ell(px,base+4,wshadow,11*p,GREY2)
    g.img.paste(canvas,(int(px*K-fx+jx),int((base-hop)*K-fy+8*K+jy)),canvas)

# ---------- drawing helpers
def chamfer(x,y,w,h,c=10): return [(x-w/2+c,y-h/2),(x+w/2-c,y-h/2),(x+w/2,y-h/2+c),(x+w/2,y+h/2-c),(x+w/2-c,y+h/2),(x-w/2+c,y+h/2),(x-w/2,y+h/2-c),(x-w/2,y-h/2+c)]
def chip(g,x,y,t,kind="d",sz=34,sc=1.0,seed=2):
    w=max(64,len(t)*sz*0.6+46)*sc; h=60*sc
    fill,tc={"d":(CHAR,WHITE),"r":(RED,WHITE),"w":(WHITE,INK),"g":(GREY2,INK)}[kind]
    g.poly(chamfer(x,y,w,h,9*sc),fill,INK,4,seed); g.txt(x,y,t,max(6,int(sz*sc)),tc); return w
def cloud(g,x,y,s):
    cs=[(-44,8,34),(-8,-12,42),(34,4,36),(0,16,34)]
    for dx,dy,r in cs: g.circ(x+dx*s,y+dy*s,r*s+3,INK,None,0,1,0,26)
    for dx,dy,r in cs: g.circ(x+dx*s,y+dy*s,r*s,WHITE,None,0,1,0,26)
def icon(g,kind,x,y,s,lt,label=None,seed=3):
    if kind=="router":
        g.line([(x-34*s,y-20*s),(x-44*s,y-62*s)],5,INK,seed); g.line([(x+34*s,y-20*s),(x+44*s,y-62*s)],5,INK,seed+1)
        g.poly(chamfer(x,y,130*s,44*s,8),WHITE,INK,4.5,seed)
        for k,c in enumerate((RED,INK,INK)): g.circ(x-38*s+k*26*s,y,5*s,c,INK,2,seed+k,0.3,16)
    elif kind=="laptop":
        g.poly(chamfer(x,y-34*s,116*s,76*s,6),WHITE,INK,4.5,seed); g.poly([(x-48*s,y-26*s),(x+48*s,y-26*s),(x+48*s,y+2*s),(x-48*s,y+2*s)],GREY,None,2,seed)
        g.poly([(x-72*s,y+14*s),(x+72*s,y+14*s),(x+58*s,y+2*s),(x-58*s,y+2*s)],GREY2,INK,4,seed+1)
    elif kind=="phone":
        g.poly(chamfer(x,y,64*s,112*s,10),WHITE,INK,4.5,seed); g.poly([(x-24*s,y-40*s),(x+24*s,y-40*s),(x+24*s,y+34*s),(x-24*s,y+34*s)],GREY,None,2,seed); g.circ(x,y+46*s,4*s,INK,INK,2,seed,0.2,12)
    elif kind=="server":
        for k in range(3):
            yy=y-52*s+k*40*s; g.poly(chamfer(x,yy,110*s,34*s,6),CHAR,INK,4,seed+k)
            g.circ(x-38*s,yy,5*s,RED if int(lt*3+k)%2 else (240,240,240),None,0,1,0,14); g.line([(x-20*s,yy),(x+40*s,yy)],4,(200,200,205),seed)
    elif kind=="cloud": cloud(g,x,y,s)
    elif kind=="globe":
        g.circ(x,y,52*s,WHITE,INK,4.5,seed); g.ell(x,y,22*s,52*s,None,INK,3,seed); g.line([(x-52*s,y),(x+52*s,y)],3,INK,seed); g.line([(x-44*s,y-26*s),(x+44*s,y-26*s)],3,INK,seed+1); g.line([(x-44*s,y+26*s),(x+44*s,y+26*s)],3,INK,seed+2)
    elif kind=="lock":
        g.d.arc([(x-22*s)*K,(y-62*s)*K,(x+22*s)*K,(y-8*s)*K],180,360,fill=INK,width=int(7*K)); g.poly(chamfer(x,y+10*s,76*s,62*s,8),RED,INK,4.5,seed); g.circ(x,y+10*s,7*s,WHITE,INK,2.5,seed,0.2,14)
    elif kind=="dns":
        g.poly(chamfer(x,y,96*s,120*s,8),WHITE,INK,4.5,seed); g.poly(chamfer(x,y-46*s,96*s,28*s,8),RED,INK,4,seed); g.txt(x,y-46*s,"DNS",max(6,int(20*s)),WHITE)
        for k in range(4): g.line([(x-34*s,y-12*s+k*22*s),(x+34*s-(k%2)*18*s,y-12*s+k*22*s)],4,(190,190,198),seed+k)
    elif kind=="robot":
        b=math.sin(lt*4)*3*s
        g.line([(x,y-70*s+b),(x,y-96*s+b)],5,INK,5); g.circ(x,y-102*s+b,8*s,RED,INK,3,6)
        g.poly(chamfer(x,y-34*s+b,128*s,100*s,12),WHITE,INK,4.5,7)
        for dx in(-24,24): g.ell(x+dx*s,y-40*s+b,8*s,10*s*(0.2 if (lt*1.4)%1<0.08 else 1),INK)
        g.d.arc([(x-16*s)*K,(y-34*s+b)*K,(x+16*s)*K,(y-8*s+b)*K],20,160,fill=INK,width=int(4*K))
        g.poly(chamfer(x,y+62*s+b,92*s,70*s,10),CHAR,INK,4.5,8); g.circ(x,y+62*s+b,9*s,RED,INK,2.5,9,0.2,16)
    elif kind=="book":
        g.poly([(x-64*s,y-44*s),(x,y-34*s),(x,y+44*s),(x-64*s,y+52*s)],WHITE,INK,4.5,seed); g.poly([(x+64*s,y-44*s),(x,y-34*s),(x,y+44*s),(x+64*s,y+52*s)],WHITE,INK,4.5,seed+1)
        for k in range(3): g.line([(x-52*s,y-18*s+k*22*s),(x-12*s,y-12*s+k*22*s)],3,(190,190,198),seed+k)
    elif kind=="kitchen":
        g.poly(chamfer(x,y,120*s,96*s,10),WHITE,INK,4.5,seed); g.poly([(x-60*s,y-48*s),(x+60*s,y-48*s),(x+46*s,y-76*s),(x-46*s,y-76*s)],RED,INK,4.5,seed+1)
        g.circ(x-22*s,y+4*s,14*s,GREY2,INK,3,seed,0.3,16); g.circ(x+22*s,y+4*s,14*s,GREY2,INK,3,seed+1,0.3,16)
    elif kind=="signal":
        pass
    if label: g.txt(x,y+(74 if kind in("server","kitchen") else 60)*s+10,label,max(6,int(26*s)),INK)
def draw_elem(g,e,lt,Dd):
    t0=e["at"] if "at" in e else (e["f"]*Dd if "f" in e else 0.1)
    t=lt-t0
    if t<0: return
    k=e["t"]
    if k=="char":
        char_frame(g,e,lt,t,Dd)
    elif k=="text":
        p=pop(t,0,0.3); 
        if p>0: g.txt(e["x"],e["y"],e["s"],max(6,int(e.get("sz",40)*p)),COL[e.get("c","ink")],e.get("anchor","mm"))
    elif k=="bubble":
        p=pop(t,0,0.35)
        if p<=0: return
        x,y,w,h=e["x"],e["y"],e["w"],e["h"]; tx=x+e.get("tail",40) if e.get("side","l")=="l" else x+w-e.get("tail",40)
        pts=[(x+8,y),(x+w-8,y),(x+w,y+8),(x+w,y+h-8),(x+w-8,y+h),(tx+30,y+h),(tx-6,y+h+38),(tx-4,y+h),(x+8,y+h),(x,y+h-8),(x,y+8)]
        cx,cy=x+w/2,y+h/2; pts=[(cx+(px-cx)*p,cy+(py-cy)*p) for px,py in pts]
        g.poly(pts,e.get("fill",WHITE),INK,4,e.get("seed",4))
        ls=e["s"].split("\n"); sz=e.get("sz",30)
        for i,l in enumerate(ls): g.txt(cx,cy+(i-(len(ls)-1)/2)*sz*1.25,l,max(6,int(sz*p)),COL[e.get("c","ink")])
    elif k=="icon":
        p=pop(t,0,0.4)
        if p>0: icon(g,e["kind"],e["x"],e["y"],e.get("s",1.0)*p,lt,e.get("label"),e.get("seed",3))
    elif k=="box":
        p=pop(t,0,0.35)
        if p>0:
            g.poly(chamfer(e["x"],e["y"],e["w"]*p,e["h"]*p,10),{"w":WHITE,"r":RED,"d":CHAR,"g":GREY2}[e.get("fill","w")],INK,4.5,e.get("seed",5))
            tc=WHITE if e.get("fill") in("r","d") else INK
            ls=e["s"].split("\n")
            for i,l in enumerate(ls): g.txt(e["x"],e["y"]+(i-(len(ls)-1)/2)*e.get("sz",30)*1.2,l,max(6,int(e.get("sz",30)*p)),tc)
    elif k=="arrow":
        u=ease(t/e.get("dur",0.6)); a,b=e["a"],e["b"]; c=COL[e.get("c","ink")]
        x1,y1=a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u
        g.line([a,(x1,y1)],e.get("w",5),c,e.get("seed",6))
        if u>0.95:
            ang=math.atan2(b[1]-a[1],b[0]-a[0])
            g.poly([b,(b[0]-22*math.cos(ang-0.45),b[1]-22*math.sin(ang-0.45)),(b[0]-22*math.cos(ang+0.45),b[1]-22*math.sin(ang+0.45))],c,c,2,7,0.2)
    elif k=="chip":
        p=pop(t,0,0.3)
        if p>0: chip(g,e["x"],e["y"],e["s"],e.get("kind","d"),e.get("sz",34),p,e.get("seed",2))
    elif k=="packet":
        dur=e.get("dur",e.get("df",0.3)*Dd if "df" in e else 2.0)
        u=t/dur
        loop=e.get("loop")
        if loop: u=u%1.0
        if 0<=u<=1 or (e.get("stay") and u>1):
            uu=ease(min(u,1)); p=pathpos(e["path"],uu)
            chip(g,p[0],p[1],e.get("s",""),e.get("kind","r"),e.get("sz",26),e.get("sc",1.0),9)
    elif k=="bar":
        u=ease(t/0.8); x,y,w=e["x"],e["y"],e["w"]; p=e["pct"]
        g.txt(x,y-42,e["label"],e.get("lsz",30),INK,"lm")
        g.poly([(x,y-18),(x+w,y-18),(x+w,y+18),(x,y+18)],WHITE,INK,4,e.get("seed",10))
        bw=max(12,(w-4)*p*u); g.poly([(x+2,y-16),(x+2+bw,y-16),(x+2+bw,y+16),(x+2,y+16)],{"red":RED,"ink":CHAR,"grey":GREY2}[e.get("col","ink")],None,2,1)
        g.txt(x+w+14,y,(e["txt"] if "txt" in e else f"{int(round(p*100*u))}%"),e.get("lsz",30),INK,"lm")
    elif k=="waves":
        n=e.get("n",3); x,y=e["x"],e["y"]; ang=e.get("ang",0)
        for i in range(n):
            ph=((t*0.9+i/n)%1.0); r=28+ph*e.get("r",130); col=mix(INK,WHITE,ph*0.85) if not e.get("red") else mix(RED,WHITE,ph*0.85)
            a0=math.degrees(ang)-42; a1=math.degrees(ang)+42
            g.d.arc([(x-r)*K,(y-r)*K,(x+r)*K,(y+r)*K],a0,a1,fill=col,width=int(6*K))
    elif k=="card":
        p=pop(t,0,0.35)
        if p<=0: return
        x,y,w,h=e["x"],e["y"],e["w"],e["h"]
        g.poly(chamfer(x+w/2,y+h/2,w*p,h*p,8),WHITE,INK,4.5,e.get("seed",20))
        words=" ".join(e["lines"]).split(); n=len(words)
        if "typed" in e: n=int(clamp((t-0.3)/e["typed"])*n)
        shown=words[:n]; idx=0
        for i,l in enumerate(e["lines"]):
            lw=l.split(); part=shown[idx:idx+len(lw)]; idx+=len(lw)
            g.txt(x+24,y+e.get("pad",46)+i*e.get("lh",70)," ".join(part),e.get("sz",40),RED if i in e.get("red",[]) else INK,"lm")
    elif k=="url":
        p=pop(t,0,0.35)
        if p<=0: return
        x,y,w=e["x"],e["y"],e["w"]; sz=e.get("sz",34)
        g.poly(chamfer(x+w/2,y,w*p,64,30),WHITE,INK,4.5,22)
        f=font(sz); tx=x+30; segs=[]
        for s,c in e["parts"]:
            L=f.getlength(s)/K; segs.append((s,c,tx,L)); tx+=L
        for s,c,sx,L in segs: g.txt(sx,y,s,sz,COL[c],"lm")
        hl=e.get("hl",[])
        for i,(s,c,sx,L) in enumerate(segs):
            if i<len(hl) and t>hl[i]:
                u=ease((t-hl[i])/0.4); g.line([(sx,y+26),(sx+L*u,y+26)],6,RED,30+i)
                if u>0.9 and i<len(e.get("names",[])): g.txt(sx+L/2,y+66+(i%2)*38,e["names"][i],e.get("nsz",26),RED)
    elif k=="lockscramble":
        pass

# ---------- backgrounds
BGSTYLES={
 "plain":   dict(base=(255,255,255),blob=(236,236,238),pat=None),
 "cream":   dict(base=(252,247,238),blob=(241,232,216),pat=None),
 "graph":   dict(base=(255,255,255),blob=(244,244,246),pat="grid",line=(226,229,235),step=40),
 "bluegrid":dict(base=(236,244,252),blob=(250,252,255),pat="grid",line=(214,227,242),step=40),
 "dots":    dict(base=(250,250,251),blob=(238,239,242),pat="dots",line=(205,208,216),step=36),
 "gradient":dict(base=(255,255,255),blob=(255,255,255),pat="vgrad",line=(222,228,240),step=0),
 "mint":    dict(base=(238,247,243),blob=(252,254,253),pat=None),
 "dark":    dict(base=(255,255,255),blob=(236,236,238),pat=None),
 "room":    dict(base=(246,243,238),blob=None,pat=None),
 "livingroom":dict(base=(238,243,249),blob=None,pat=None),
 "restaurant":dict(base=(251,243,233),blob=None,pat=None),
 "library": dict(base=(241,244,240),blob=None,pat=None),
 "netroom": dict(base=(234,241,248),blob=None,pat=None),
}
CURBG=BGSTYLES["plain"]
def paint_bg(img,d,style):
    st=BGSTYLES[style]; d.rectangle([0,0,W*K,H*K],fill=st["base"])
    if st["pat"]=="grid":
        for x in range(0,W+1,st["step"]): d.line([(x*K,0),(x*K,H*K)],fill=st["line"],width=K)
        for y in range(0,H+1,st["step"]): d.line([(0,y*K),(W*K,y*K)],fill=st["line"],width=K)
    elif st["pat"]=="dots":
        for x in range(st["step"]//2,W,st["step"]):
            for y in range(st["step"]//2,H,st["step"]): d.ellipse([(x-2)*K,(y-2)*K,(x+2)*K,(y+2)*K],fill=st["line"])
    elif st["pat"]=="vgrad":
        for y in range(0,H*K,6): d.rectangle([0,y,W*K,y+6],fill=mix((255,255,255),st["line"],y/(H*K)))


def room_bg(g):
    """Study room in pale ink: wall, wood floor, window, shelf with books, clock, plant."""
    PG=(150,152,160); d=g.d; FL=640
    d.rectangle([0,FL*K,W*K,H*K],fill=(233,226,216))
    for y,off in ((700,0),(775,90),(855,30),(945,120),(1045,60),(1160,150)):
        g.line([(0,y),(W,y)],2,(219,211,199),y)
        for x in range(off%200,W,200): g.line([(x,y),(x+ (14 if y%2 else -14),y+ (75 if y<1000 else 100))],2,(219,211,199),x+y)
    g.line([(0,FL),(W,FL)],5,(176,169,158),11)
    g.poly([(0,FL-22),(W,FL-22),(W,FL),(0,FL)],(224,217,207),None,2,3)
    # window
    g.poly([(515,190),(690,190),(690,410),(515,410)],(226,238,248),PG,4,21)
    g.line([(602,190),(602,410)],4,PG,22); g.line([(515,300),(690,300)],4,PG,23)
    g.poly([(503,410),(702,410),(702,426),(503,426)],(236,232,226),PG,4,24)
    # shelf and books
    g.line([(18,318),(262,318)],7,PG,25)
    x=34
    for k,(w,hh,col) in enumerate([(26,70,RED),(22,58,(205,207,214)),(30,76,WHITE),(24,62,RED),(28,68,(205,207,214)),(22,54,WHITE),(30,72,RED)]):
        g.poly([(x,318-hh),(x+w,318-hh),(x+w,316),(x,316)],col,PG,3,40+k); x+=w+6
    # clock
    g.circ(668,76,32,WHITE,PG,4,26,0.8,32)
    g.line([(668,76),(668,54)],4,INK,27); g.line([(668,76),(683,83)],4,INK,28); g.line([(668,76),(655,64)],2.5,RED,29)
    # plant
    g.poly([(628,675),(692,675),(682,728),(638,728)],(236,232,226),PG,4,30)
    for ang,l in ((-0.55,80),(-0.2,105),(0.15,98),(0.5,78)):
        g.line([(660,676),(660+math.sin(ang)*l,676-math.cos(ang)*l)],5,PG,int(ang*10)+60)

PGC=(150,152,160)
def planks(g,FL,col,step=80):
    for n,y in enumerate(range(FL+60,H,step)):
        g.line([(0,y),(W,y)],2,col,y)
        for x in range((n*70)%200,W,200): g.line([(x,y),(x+(10 if n%2 else -10),min(H,y+step))],2,col,x+y)
def floor(g,FL,fill,line,tile=None):
    d=g.d; d.rectangle([0,FL*K,W*K,H*K],fill=fill)
    if tile:
        n=0
        for yy in range(FL,H,tile):
            for xx in range(0,W,tile):
                if (xx//tile+yy//tile)%2==0: d.rectangle([xx*K,yy*K,(xx+tile)*K,(yy+tile)*K],fill=line)
    else: planks(g,FL,line)
    g.line([(0,FL),(W,FL)],5,(176,169,158),11)
    d.rectangle([0,(FL-20)*K,W*K,FL*K],fill=tuple(max(0,c-12) for c in BGSTYLES[SPEC.get("bg","plain")]["base"]))
def bookrows(g,x0,x1,y0,y1,rows,seed):
    import random as R_
    r=R_.Random(seed); pal=[(232,196,205),(205,207,214),(250,250,250),(226,214,196),(222,52,88)]
    rh=(y1-y0)/rows
    for k in range(rows):
        yb=y0+(k+1)*rh-4; x=x0+8
        g.line([(x0,yb+2),(x1,yb+2)],4,PGC,seed+k)
        while x<x1-26:
            w=r.randint(14,24); hh=r.randint(int(rh*0.55),int(rh*0.85)); c=pal[r.randint(0,3)] if r.random()>0.12 else (232,150,168)
            g.poly([(x,yb-hh),(x+w,yb-hh),(x+w,yb),(x,yb)],c,PGC,2.5,seed+k*50+x); x+=w+3
def living_bg(g):
    d=g.d; FL=640; floor(g,FL,(230,226,218),(220,215,205))
    d.ellipse([60*K,(880)*K,660*K,1040*K],fill=(237,233,225))
    g.line([(52,330),(52,640)],5,PGC,31); g.ell(52,642,28,8,(214,210,202),PGC,3,32)
    g.poly([(18,296),(86,296),(72,232),(32,232)],(250,246,226),PGC,4,33)
    g.poly([(592,170),(694,170),(694,272),(592,272)],WHITE,PGC,4,34)
    for k,rr in enumerate((14,28,42)):
        d.arc([(643-rr)*K,(250-rr)*K,(643+rr)*K,(250+rr)*K],225,315,fill=(222,52,88),width=int(4.5*K))
    g.circ(643,250,4,(222,52,88),(222,52,88),1,35,0.2,14)
    g.poly([(628,675),(692,675),(682,728),(638,728)],(236,232,226),PGC,4,36)
    for ang,l in ((-0.55,80),(-0.2,105),(0.15,98),(0.5,78)): g.line([(660,676),(660+math.sin(ang)*l,676-math.cos(ang)*l)],5,PGC,int(ang*10)+70)
def restaurant_bg(g):
    d=g.d; FL=640; floor(g,FL,(247,243,237),(234,229,222),tile=64)
    d.rectangle([0,520*K,W*K,FL*K],fill=(240,228,212)); g.line([(0,520),(W,520)],4,PGC,41)
    for x in (140,360,580):
        g.line([(x,0),(x,52)],3,PGC,x); g.poly([(x-38,86),(x+38,86),(x+22,52),(x-22,52)],WHITE,PGC,4,x+1); g.line([(x-34,80),(x+34,80)],4,(222,52,88),x+2)
    g.poly([(590,186),(700,186),(700,336),(590,336)],(247,245,238),PGC,5,42); g.txt(645,214,"MENU",24,(120,122,130))
    for k,w in enumerate((70,55,75,50)): g.line([(606,252+k*26),(606+w,252+k*26)],4,(190,192,200),43+k)
    g.poly([(18,240),(196,240),(196,430),(18,430)],(240,236,228),PGC,4,44)
    g.poly([(8,240),(206,240),(186,196),(28,196)],(232,170,184),PGC,4,45)
    for x in (60,100,140): g.line([(x,196),(x-4,240)],3,WHITE,x)
def library_bg(g):
    d=g.d; FL=640; floor(g,FL,(231,224,214),(221,213,201))
    for x0,x1,sd in ((4,94,50),(626,716,90)):
        g.poly([(x0,160),(x1,160),(x1,FL),(x0,FL)],(236,230,220),PGC,5,sd); bookrows(g,x0+4,x1-4,164,FL-4,5,sd+3)
    g.circ(360,70,0,WHITE,None,0,1,0,8)
def net_bg(g):
    d=g.d; FL=470; floor(g,FL,(222,229,238),(212,220,231))
    d.rectangle([0,24*K,W*K,52*K],fill=(214,220,230)); g.line([(0,52),(W,52)],4,PGC,60)
    for x in (300,640,980): g.line([(x,52),(x+6,96)],4,PGC,x); g.line([(x+6,96),(x-30,130)],4,PGC,x+1)
    for x0,sd in ((14,70),(1180,110)):
        g.poly([(x0,110),(x0+86,110),(x0+86,FL),(x0,FL)],(214,220,230),PGC,5,sd)
        for k in range(8):
            yy=122+k*42; g.poly([(x0+8,yy),(x0+78,yy),(x0+78,yy+30),(x0+8,yy+30)],(234,238,244),PGC,3,sd+k)
            for j in range(3): g.circ(x0+20+j*12,yy+15,3.2,(222,52,88) if (k+j)%4==0 else (170,175,185),None,0,1,0,10)
    for sx,sd in ((100,200),(1180,210)): g.line([(sx,FL-6),(sx+90,FL+40),(sx+260,FL+34)] if sx<640 else [(sx,FL-6),(sx-90,FL+40),(sx-260,FL+34)],4,PGC,sd)

def bg(g,sc):
    b=sc.get("blob")
    bl=BGSTYLES[SPEC.get("bg","plain")]["blob"]
    if b and bl: g.blob(b[0],b[1],b[2],b[3],bl,seed=sc.get("seed",3))
def scene(g,i,lt):
    sc=SPEC["scenes"][i]; Dd=D[i]
    bg(g,sc)
    if sc.get("title"):
        u=pop(lt,0.05,0.35)
        if u>0: g.txt(SPEC["title_xy"][0],SPEC["title_xy"][1],sc["title"],max(6,int(SPEC.get("title_sz",54)*u)),RED if sc.get("title_red") else INK)
    for e in sc.get("els",[]): draw_elem(g,e,lt,Dd)
def frame(fi):
    t=fi/FPS; boil=int(t*8)
    i=max(j for j in range(len(STARTS)) if STARTS[j]<=t)
    img=Image.new("RGB",(W*K,H*K),WHITE); d=ImageDraw.Draw(img); paint_bg(img,d,SPEC.get("bg","plain")); g=Ink(d,boil); g.img=img
    {"room":room_bg,"livingroom":living_bg,"restaurant":restaurant_bg,"library":library_bg,"netroom":net_bg}.get(SPEC.get("bg"),lambda g:None)(g)
    scene(g,i,t-STARTS[i])
    live=[c for c in CAPS if c[0]==i and c[1]<=t<=c[2]]
    for ci,a,b,txt in live[-1:]:
        if True:
            sz=SPEC.get("cap_sz",50); f=font(sz); bb=d.textbbox((0,0),txt,font=f); tw=(bb[2]-bb[0])/K
            while tw>W-90: sz-=2; f=font(sz); bb=d.textbbox((0,0),txt,font=f); tw=(bb[2]-bb[0])/K
            ph=int(sz*1.65); pw=tw+56; py=SPEC["cap_y"]
            d.rounded_rectangle([(W/2-pw/2)*K,py*K,(W/2+pw/2)*K,(py+ph)*K],ph/2*K,fill=INK)
            d.text((W/2*K,(py+ph/2)*K),txt,font=f,fill=WHITE,anchor="mm")
    d.rectangle([0,0,int(W*K*t/TOTAL),8*K],fill=RED)
    img.resize((OW,OH),Image.LANCZOS).save(f"{WORK}/frames/f{fi:04d}.png"); return fi
def tts(text,out,tbf):
    if os.path.exists(out) and os.path.exists(tbf): return
    for k in range(5):
        r=subprocess.run(["python3",SCRATCH+"tts.py",text,SPEC.get("voice","en-US-AndrewMultilingualNeural"),out,tbf],capture_output=True,text=True)
        if r.returncode==0: return
        time.sleep(3)
    raise RuntimeError("tts failed: "+text)
def dur_of(f): return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f]))
def prepare():
    global D,STARTS,TOTAL,CAPS
    sc=SPEC["scenes"]; os.makedirs(WORK+"/frames",exist_ok=True); os.makedirs(WORK+"/audio",exist_ok=True)
    sdur=[];tbs=[]
    for i,s in enumerate(sc):
        tts(s["say"],f"{WORK}/audio/n{i}.mp3",f"{WORK}/audio/tb{i}.json"); sdur.append(dur_of(f"{WORK}/audio/n{i}.mp3")); tbs.append(json.load(open(f"{WORK}/audio/tb{i}.json")))
    LEAD=SPEC.get("lead",0.15); TAIL=SPEC.get("tail",0.45); minD=SPEC.get("min_scene",0)
    D=[max(LEAD+sdur[i]+TAIL,minD) for i in range(len(sc))]; STARTS=[];t=0
    for x in D: STARTS.append(t); t+=x
    TOTAL=t+0.4; CAPS=[]
    cw=SPEC.get("cap_words",4)
    for i,s in enumerate(sc):
        bw=tbs[i]; n=len(bw); toks=s["say"].split(); words=toks if len(toks)==n else [b["w"] for b in bw]
        a=0
        while a<n:
            b=min(n,a+cw)
            if n-b==1: b=n
            CAPS.append((i,STARTS[i]+LEAD+bw[a]["t"]-0.05,STARTS[i]+LEAD+bw[b-1]["t"]+bw[b-1]["d"]+(0.4 if b==n else 0.1)," ".join(words[a:b]))); a=b
    return sdur
def make_music(total,out):
    chords=[(130.81,164.81,196.0),(110.0,130.81,164.81),(87.31,110.0,130.81),(98.0,123.47,146.83)]
    def sh(*a): subprocess.run(["ffmpeg","-y","-loglevel","error",*a],check=True)
    for i,c in enumerate(chords):
        ins=[]
        for f in (*c,c[0]*2): ins+=["-f","lavfi","-t","3.2","-i",f"sine=frequency={f}:sample_rate=44100"]
        sh(*ins,"-filter_complex","[0][1][2][3]amix=inputs=4:normalize=0,afade=t=in:d=0.4,afade=t=out:st=2.8:d=0.4,lowpass=f=900",f"{WORK}/ch{i}.wav")
    open(f"{WORK}/list.txt","w").write("".join(f"file 'ch{i}.wav'\n" for _ in range(int(total/12.8)+2) for i in range(4)))
    sh("-f","concat","-safe","0","-i",f"{WORK}/list.txt","-t",str(total),"-af",f"volume=0.05,afade=t=in:d=1.5,afade=t=out:st={total-2}:d=2",out)
def audio_mix(out):
    n=len(SPEC["scenes"]); LEAD=SPEC.get("lead",0.15)
    make_music(TOTAL,f"{WORK}/music.wav"); inp=[];fl=[]
    for i in range(n):
        inp+=["-i",f"{WORK}/audio/n{i}.mp3"]; ms=int((STARTS[i]+LEAD)*1000); fl.append(f"[{i}:a]adelay={ms}|{ms}[v{i}]")
    inp+=["-i",f"{WORK}/music.wav"]
    for i in range(n):
        inp+=["-f","lavfi","-t","0.12","-i","sine=frequency=700:sample_rate=44100"]; ms=int(STARTS[i]*1000)
        fl.append(f"[{n+1+i}:a]afade=t=out:st=0:d=0.12,volume=0.09,adelay={ms}|{ms}[p{i}]")
    labs="".join(f"[v{i}]" for i in range(n))+f"[{n}:a]"+"".join(f"[p{i}]" for i in range(n))
    fl.append(f"{labs}amix=inputs={2*n+1}:normalize=0,apad=whole_dur={TOTAL}[a]")
    subprocess.run(["ffmpeg","-y","-loglevel","error",*inp,"-filter_complex",";".join(fl),"-map","[a]","-t",str(TOTAL),out],check=True)
def main(specpath,only=None,skip_render=False):
    global SPEC,ORI,W,H,OW,OH,WORK
    SPEC=load_spec(specpath); ORI=SPEC["ori"]; WORK=f"{SCRATCH}vid/out/{SPEC['id']}"
    if ORI=="p": W,H,OW,OH=720,1280,1080,1920
    else: W,H,OW,OH=1280,720,1920,1080
    os.makedirs(WORK,exist_ok=True); prepare()
    print(SPEC["id"],"scenes",len(SPEC["scenes"]),"total",round(TOTAL,1),"s",flush=True)
    if only is not None:
        for fi in only: frame(fi)
        return
    if not skip_render:
        n=int(TOTAL*FPS)
        with Pool(4) as p:
            for k,_ in enumerate(p.imap_unordered(frame,range(n),chunksize=8)):
                if k%500==0: print(" frames",k,"/",n,flush=True)
    audio_mix(f"{WORK}/mix.m4a")
    main_mp4=f"{WORK}/main.mp4"
    subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate",str(FPS),"-i",f"{WORK}/frames/f%04d.png","-i",f"{WORK}/mix.m4a","-c:v","libx264","-crf","18","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-shortest",main_mp4],check=True)
    final=f"{SCRATCH}vid/out/{SPEC['id']}_final.mp4"
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i",main_mp4,"-i",OUTRO[ORI],"-filter_complex","[0:v][0:a][1:v][1:a]concat=n=2:v=1:a=1[v][a]","-map","[v]","-map","[a]","-c:v","libx264","-crf","18","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-movflags","+faststart",final],check=True)
    print("FINAL",final,round(dur_of(final),1),"s")
if __name__=="__main__":
    a=sys.argv[1:]; pre=[]
    if "--frames" in a:
        i=a.index("--frames"); pre=[int(x) for x in a[i+1:]]; a=a[:i]
    main(a[0],only=pre or None,skip_render="--skip-render" in a)

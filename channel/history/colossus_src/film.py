import sys,json,os,time; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
import kit; from kit import *
TM=json.load(open(HERE+"/timing.json")); L=TM["lines"]; TOTAL=TM["total"]; FPS=24
def w(i,word,n=0): return [x["s"] for x in L[i]["words"] if x["w"].lower().replace("'","").strip(".,")==word][n]
S0=[0]+[l["start"]-.1 for l in L[1:]]
CUTS=[0,S0[1],S0[2],S0[3],S0[4],w(4,"build")-.35,S0[5],S0[6],S0[7],w(7,"one")-.1,S0[8],w(8,"then")-.1,S0[9],S0[10],TOTAL]   # shot starts
K=6.
def heap(n,seed,cx,cy,rad,z=1.):
    """n weapons lying in a mound; fall(i) = time it lands"""
    out=[]
    for i in range(n):
        q=rnd(seed,i); p=(shield(["red","blue","teal"][i%3]) if q<.36 else sword() if q<.78 else spear()); a=rnd(seed,i,2)*2*pi; r=rad*math.sqrt(rnd(seed,i,3)); h=max(0,(1-r/rad))*rad*.62+.06+rnd(seed,i,4)*.12
        kd=0 if q<.36 else 1; M=T(cx+cos(a)*r,cy+sin(a)*r*.8,h)@R(rnd(seed,i,5)*360,"Z")@(R(22+rnd(seed,i,6)*30,"X") if kd==0 else R(68+rnd(seed,i,6)*24,"X")@T(0,0,-.5 if q>=.78 else -.25))@S(z)
        p.M=M; p.i=i; p.at(M); out.append(p)
    return out
def drop(hp,t,t0,gap,h=7.):
    for p in hp: k=prog(t,t0+p.i*gap-.3,.3); show(p.root,k>0); p.at(T(0,0,(1-k*k)*h)@p.M@R((1-k)*200,"Z"))
class Dust:
    def __init__(s,n,cx,cy,sp,seed=1,m="sand",size=.7): s.o=[(obj(ball(.03),m),rnd(seed,i,1)*2*pi,.35+rnd(seed,i,2)*.65,rnd(seed,i,3)) for i in range(n)]; s.c=(cx,cy,sp,size)
    def upd(s,t,t0,d=1.1):
        cx,cy,sp,size=s.c
        for o,a,r,q in s.o:
            k=(t-t0)/(d*(.7+.5*q)); o.hide_render=not(0<k<1)
            if 0<k<1: e=1-(1-k)**2; z=size*(sin(min(1,k*1.15)*pi)**.7 if k<.87 else 0)*(.5+.6*q); o.matrix_basis=T(cx+cos(a)*r*sp*e,cy+sin(a)*r*sp*.6*e,.2+e*.9*q)@S(max(z,.001))
def coast(st=None,far=True):
    plane("sandp",-70,70,-40,9,0,"sand",60,.12); plane("seap",-150,150,9,300,-.12,"sea",2)
def isle():
    for i,(x,y,z,s) in enumerate(((-14,60,17,2.4),(12,70,24,3),(-4,90,33,2.6))): cloud(x,y,z,s)
def plinth(x,y): p=Prop(); p.add(box(6.4,5.,.7,.08),"stone"); p.add(box(5.5,4.2,1.0,.08),"white",T(0,0,.68)); return p.at(T(x,y,0))
PZ=1.66
def giant(k=K): return Man(bronze=True,crown=True,scale=k)
class Shot:
    def go(s,t): pass
class Hook(Shot):                                                   # the giant, and the weapons that paid for him
    def __init__(s):
        s.st=Stage(); coast(); isle(); plinth(0,3); s.g=giant().place(0,3,PZ); s.h=heap(26,3,-2.1,-1.4,1.7,2.2); s.h2=heap(24,8,2.2,-1.5,1.6,2.2)
    def go(s,t):
        wp=w(0,"weapons"); drop(s.h,t,.35,.062,11); drop(s.h2,t,.5,.066,11)
        d=ease(prog(t,.5,.5)); y=ease(prog(t,wp-.1,.4))
        s.g.pose(hr=vmix((.27,-.25,1.52),(.36,-.05,.72),d),hl=(-.36,-.05,.72),pitch=16*d,yaw=mix(-14,18,ease(prog(t,.9,.9)))*d,look=(0,-.7*d),brow=-.7*(1-d),open=0,twist=3*sin(t*1.4))
        s.st.look((0,0,mix(6.0,5.5,ease(t/2.8))),44,mix(-9,5,ease(t/2.9)),3.5,mix(30,28,ease(t/2.9)))
class Army(Shot):
    def __init__(s):
        s.st=Stage(sky=("#d6eefa","#3b97dc"),az=-24,el=38,suncol="#ffe2b0"); coast(); isle(); s.m=[]
        for r in range(5):
            for c in range(3): m=Man("red",skin=["skin","skin2"][(r+c)%2],helmet="iron",hair="hair"); sh=shield("red",m.root); sp=spear(m.root); s.m.append((m,sh,sp,(c-1)*1.12+(r%2)*.36-.18,r*1.45,rnd(r,c)))
        s.sh=[ship("sail","red") for _ in range(2)]
    def go(s,t):
        a=t-S0[1]; at=w(1,"attacked"); run=ease(prog(t,at-.1,.4))
        for m,sh,sp,x,y,q in s.m:
            ph=a*8.4+q*.5+run*(t-at)*5; m.place(x,y+3.2-a*.62-run*(t-at)*1.0); r=(.34,-.1,mix(.78,1.02,run)); l=(-.17,-.33,.86)
            m.walk(ph,.15,hr=r,hl=l,brow=1,open=.75*run*(.6+.4*sin(t*14+q*6)),blink=1 if (t+q*3)%2.7<.09 else 0)
            sh.at(T(l[0],l[1]-.08,l[2])@R(90,"X")); sp.at(T(r[0]+.02,r[1]-.03,r[2]-.75)@R(mix(0,38,run),"X"))
        for i,p in enumerate(s.sh): p.at(T((i-.5)*5.6,mix(46,40,ease(a/3))+i%2*4,-.05+.08*sin(t*2+i))@R(-90+sin(t*1.5+i)*2,"Z")@S(1.3))
        sea_time(t); s.st.look((0,2.2,mix(1.65,1.2,ease(a/4.5))),17,mix(3,-2,a/4.6),mix(9,8,ease(a/4.5)),mix(27,26,ease(a/4.5)))
class Siege(Shot):
    def __init__(s):
        s.st=Stage(sky=("#d3effc","#3b97dc"),az=-22,el=44); plane("sandp",-70,70,-40,60,0,"sand",60,.12); isle()
        s.w=wall(1.15,12,0,4.4); s.tw=tower(); s.d=[Man(["blue","teal","green"][i],beard=i==1,hair=["hair","grey","hair"][i]) for i in range(3)]
        s.p=[Man("red",helmet="iron",skin=["skin","skin2"][i%2]) for i in range(2)]; s.mud=obj(ball(.05),"mud",T(-1.1,-.5,-.05)@S(1.7,1.2,.1)); s.du=Dust(12,-1.,-1.2,2.4,3,"mud",.45)
    def go(s,t):
        a=t-S0[2]; ho=w(2,"rhodes")-.12; k=ease(prog(t,S0[2]-.6,ho-S0[2]+.6)); x=mix(-3.3,-1.45,k); st=back(prog(t,ho,.4)) if t>ho else 0
        s.tw.roll(math.degrees((x+7)/.42)%360); jit=0 if t>ho else .03*abs(sin(t*17)); s.tw.at(T(x,.2,jit-.26*st)@R(9*st,"Y")@R(62,"Z")@S(.86))
        cheer=ease(prog(t,ho+.1,.25))
        for i,m in enumerate(s.d):
            h=abs(sin(t*9+i*1.3))*.16*cheer; m.place(1.72+i*.88,-.1,4.36+h,-18); m.pose(hl=vmix((-.3,-.12,.7),(-.5,-.06,1.55),cheer),hr=vmix((.2,-.3,1.),(.5,-.06,1.55),cheer),open=.75*cheer+.35*(1-cheer),sad=1-cheer if cheer<.5 else 0,brow=-.8*cheer,yaw=-34*(1-cheer),look=(-.8*(1-cheer),0),blink=1 if (t+i)%2.3<.09 else 0)
        for i,m in enumerate(s.p):
            px=x-1.75-i*.28; stop=t>ho; m.place(px,-1.3+i*.75,0,90)
            if stop: m.pose(hl=(-.42,-.12,1.5),hr=(.42,-.12,1.5),open=.6,sad=1,yaw=-60)
            else: m.walk(t*9+i,.16,lean=20,hl=(-.16,-.5,1.0),hr=(.16,-.5,1.0),brow=1)
        s.du.upd(t,ho+.05); sh=.05*bell(t,ho,.45)*sin(t*70)
        s.st.look((mix(-.55,-.35,k),0,mix(4.15,4.15,k)),36,mix(-8,4,k),6,mix(27.5,26.8,k),0,(sh,sh*.6))
class Left(Shot):
    def __init__(s):
        s.st=Stage(sky=("#d3effc","#3b97dc"),az=-24,el=46); plane("sandp",-70,70,-40,9,0,"sand",60,.12); plane("seap",-150,150,9,300,-.12,"sea",2); isle()
        s.h=heap(40,21,-.72,1.5,1.05); s.t=tower(); s.t.at(T(40,7.4,-.25)@R(8,"Y")@R(-24,"Z")@S(.8)); s.s=[ship() for _ in range(3)]; s.m=Man("blue"); s.sp=sword(s.m.root)
    def go(s,t):
        a=t-S0[3]; lf=w(3,"left"); p=ease(prog(t,lf-.55,.65)); j=ease(prog(t,w(3,"weapons")-.15,.25))
        for i,o in enumerate(s.s): o.at(T(-2.75+i*2.4,18+i*3+a*2.6,.0+.07*sin(t*2+i))@R(96+sin(t*1.6+i)*2,"Z")@S(1.15))
        x=mix(3.4,.92,p); s.m.place(x,-.2,abs(sin(t*9))*.14*j,-90+90*ease(prog(t,lf-.05,.25)))
        if p<1: s.m.walk(t*13,.2)
        else: s.m.pose(hl=vmix((-.3,-.05,.65),(-.52,-.12,1.18),j),hr=vmix((.3,-.05,.65),(.5,-.1,1.42),j),open=.8*j,brow=-1,yaw=-22*(1-j),look=(-.8*(1-j),0))
        show(s.sp.root,j>.5); s.sp.at(T(.5,-.12,1.42)@R(12,"Y")); sea_time(t); s.st.look((0,.6,mix(1.6,1.42,ease(a/2.8))),13.5,mix(6,-5,a/3.1),8,mix(30,29,ease(a/2.8)))
class Sell(Shot):
    def __init__(s):
        s.st=Stage(az=-36,el=50); plane("sandp",-70,70,-40,60,0,"sand",60,.12)
        house(3.2,2.4,2.5,"blue",None,T(-2.7,6,0)); house(3,2.4,3.3,"teal",None,T(1.1,7.5,0)); house(2.6,2.4,2.2,"blue",None,T(4.2,6,0))
        s.a=Man("blue"); s.b=Man("purple",beard=True,skin="skin2",trim="gold"); s.sw=[sword() for _ in range(3)]; s.sh=shield("red")
        s.c=[obj(cyl(.13,.13,.05,18,.012),"gold") for _ in range(46)]; tb=Prop(); tb.add(box(1.5,.8,.1,.03),"wood",T(0,0,.62)); [tb.add(box(.1,.1,.62,.02),"wood2",T(x,y,0)) for x in(-.62,.62) for y in(-.28,.28)]
    def go(s,t):
        a=t-S0[4]; so=w(4,"sold"); k=ease(prog(t,so-.3,.5)); g=ease(prog(t,so+.15,.3))
        s.a.place(-.98,.05,0,34).pose(hl=vmix((-.2,-.42,.95),(-.52,-.1,1.45),g),hr=vmix((.2,-.42,.95),(.52,-.1,1.45),g),open=.75*g,brow=-1,yaw=-14)
        s.b.place(.98,.05,0,-34).pose(hl=vmix((-.3,-.1,.7),(-.17,-.42,.95),k),hr=vmix((.2,-.42,1.0),(.2,-.42,.92),k),yaw=16,pitch=6*bell(t,so+.5,.4),brow=-.3)
        A=(-.72,-.3,1.0);B=(.72,-.3,1.0); c=vmix(A,B,k); h=.35*sin(k*pi)
        for i,p in enumerate(s.sw): p.at(T(c[0]-.25,c[1]-.05+i*.08,c[2]+h+i*.05)@R(90,"Y")@R(i*14-14,"X"))
        s.sh.at(T(c[0],c[1]-.12,c[2]+h+.1)@R(70,"X"))
        for i,o in enumerate(s.c):
            q=prog(t,so+.1+i*.022,.32); o.hide_render=q<=0; r=.52*math.sqrt(rnd(5,i)); an=i*2.4; lv=(i//12)*.052
            o.matrix_basis=T(cos(an)*r*(1-.13*(i//12)),sin(an)*r*.5,.745+lv+(1-q*q)*1.8)@R((1-q)*300+(rnd(i,2)-.5)*14,"X")
        s.st.look((0,.4,1.18),11,mix(-6,5,a/2.2),9,mix(31,29.5,ease(a/2)))
class Build(Shot):
    def __init__(s):
        s.st=Stage(); coast(); isle(); plinth(0,3); s.g=giant().place(0,3,PZ); s.sc=Prop()
        for x in(-3.9,3.9):
            for y in(1.2,4.6): s.sc.add(cyl(.11,.11,9.4,10,.01),"wood",T(x,y,0))
            for z in(2.4,4.7,7.,9.2): s.sc.add(box(1.5,3.9,.13,.03),"wood",T(x*1.0,2.9,z))
        s.wk=[Man(["blue","green","teal","yellow"][i],skin=["skin","skin2"][i%2]) for i in range(4)]; s.du=[Dust(12,0,1.2,3.6,i+4,"cloud",.6) for i in range(3)]
        s.rul=Prop(); s.rul.add(box(.16,.12,11.2,.02),"red",T(0,0,PZ)); [s.rul.add(box(.7,.12,.16,.02),"red",T(0,0,z)) for z in(PZ,PZ+11.1)]
    def go(s,t):
        t0=CUTS[5]; t1=w(4,"build"); t2=w(4,"bronze"); t3=w(4,"god"); g=s.g; hd=w(4,"hundred")
        g.pose(hl=(-.36,-.05,.72),hr=(.36,-.05,.72),blink=1 if t<t3+.35 else 0,brow=-.6)
        for ts,grp in((t1,[o for leg in g.leg for o in leg]),(t2,[g.tor])):
            q=prog(t,ts-.32,.32); [show(o,q>0) for o in grp]
            for o in grp: o.matrix_basis=T(0,0,(1-q*q)*2.2)@o.matrix_basis
        q=prog(t,t3-.32,.32); show(g.head,q>0); g.head.matrix_basis=T(0,0,(1-q*q)*1.6)@g.head.matrix_basis
        if q>0:
            bl=t<t3+.3
            for i in(0,1): g.lid[i].hide_render=not bl
            g.open.hide_render=True
        for d,ts in zip(s.du,(t1,t2,t3)): d.upd(t,ts,.9)
        ch=ease(prog(t,t3+.1,.25)); fl=(((-3.9,1.6,4.83,-20),(3.9,1.6,7.13,20),(-2.3,-1.6,0,10),(2.4,-1.8,0,-14)))
        for i,m in enumerate(s.wk): x,y,z,yw=fl[i]; h=abs(sin(t*9+i))*.13*ch; m.place(x,y,z+h,yw); m.pose(hl=vmix((-.3,-.1,.7),(-.5,-.06,1.55),ch),hr=vmix((.34,-.25,1.0+.35*abs(sin(t*8+i))),(.5,-.06,1.55),ch),open=.7*ch,brow=-.8,yaw=(150 if False else 0))
        r=ease(prog(t,hd-.1,.45)); show(s.rul.root,r>0.01); s.rul.at(T(4.95,1.,0)@T(0,0,PZ)@S(1,1,max(r,.01))@T(0,0,-PZ)); sh=sum(.07*bell(t,q,.3) for q in(t1,t2,t3))*sin(t*75)
        a=(t-t0)/(S0[5]-t0); s.st.look((.35,0,mix(5.6,6.1,ease(a))),44,mix(10,-6,a),4,mix(30.5,31.4,a),0,(0,sh))
class Myth(Shot):
    def __init__(s):
        s.st=Stage(sky=("#cdeefd","#2f97e0"),az=-20,el=42,suncol="#ffe7c2"); plane("seap",-150,150,-60,300,-.12,"sea",2); isle(); s.p=Prop()
        for x in(-3.3,3.3): s.p.add(box(3.1,3.4,1.1,.1),"stone",T(x,3,-.4)); s.p.add(box(3.5,3.8,.3,.06),"white",T(x,3,.68))
        s.g=giant(); s.s=ship("sail","blue"); s.c=Man("blue",parent=None)
    def go(s,t):
        a=t-S0[5]; nv=w(5,"never"); no=ease(prog(t,w(5,"no")-.1,.2)); sh=sin(t*8.5)*20*no*(1-ease(prog(t,w(5,"myth")+.3,.3)))
        s.g.place(0,3,.98+.0); s.g.pose(hz=-.135,fl=(-.5,0,0),fr=(.5,0,0),yaw=sh,hr=vmix((.42,-.08,.62),(.37+.05*sin(t*8.5),-.27,1.36),no),hl=(-.31,-.1,.62),brow=.25,blink=1 if 0<(t-S0[5]-.25)<.1 else 0)
        y=mix(13,-2.6,a/3.3); s.s.at(T(0,y,.05+.06*sin(t*2.4))@R(-90,"Z")@R(sin(t*2)*2,"X")@S(.92)); s.c.place(0,y-1.9,.42,0).pose(hr=(.32,-.1,1.4+.1*sin(t*10)),open=.4,brow=-1)
        sea_time(t); s.st.look((0,0,mix(5.5,5.4,a/3.4)),44,mix(-9,6,a/3.4),6,mix(30,29.4,ease(a/3.4)))
GX=-3.0
class Broken:
    """giant in two parts: shins on the plinth, the rest hinged at the knee"""
    def __init__(s): s.lo=giant().place(GX,3,PZ); s.up=giant()
    def go(s,ang,**p):
        s.lo.pose(); [show(o,False) for o in (s.lo.tor,)]
        for g in s.lo.leg: g[0].hide_render=True
        s.up.pose(**p); s.up.place(M=T(GX+.9,3,PZ+.30*K)@R(ang,"Y")@T(-.9,0,-.30*K))
        for g in s.up.leg: g[1].hide_render=True; g[2].hide_render=True
class Quake(Shot):
    def __init__(s):
        s.st=Stage(sky=("#dfe9ee","#7fa9c4"),az=-22,el=44); coast(); isle(); plinth(GX,3); s.b=Broken(); s.d=Dust(26,4.6,1.2,4.2,5,"sand",1.5); s.d2=Dust(14,GX,1.,2.6,6,"sand",.7)
        s.m=[Man(["blue","green","yellow"][i],skin=["skin","skin2"][i%2]) for i in range(3)]
        s.r=[(obj(ball(.12),"bronze" if i<8 else "stone"),rnd(i,31),rnd(i,32),rnd(i,33)) for i in range(14)]
    def go(s,t):
        q0=w(6,"earthquake")-.05; sn=w(6,"snapped")-.02; hit=sn+.95; a=t-S0[6]
        sk=(prog(t,q0,.15)*(1-.5*prog(t,sn,.3))*(1-prog(t,hit+.35,.5)))+1.6*bell(t,hit,.35); wob=sin(t*31)*2.2*prog(t,q0,.3) if t<sn else 0
        f=prog(t,sn,.95); ang=wob+113*f*f-5*bell(t,hit,.3); sc=ease(prog(t,q0,.25))
        fl=sin(t*16)*.12*(t<hit)
        s.b.go(ang,hl=vmix((-.36,-.05,.72),(-.52,-.1,1.22+fl),sc),hr=vmix((.27,-.25,1.52),(.5,-.1,1.22-fl),sc),open=.95*sc if t<hit+.1 else 0,sad=sc,brow=0,look=(.7*f,-.3*f),blink=1 if hit<t<hit+.35 else 0)
        s.d.upd(t,hit-.02,1.5); s.d2.upd(t,sn,.9)
        run=ease(prog(t,q0+.12,.2))
        for i,m in enumerate(s.m):
            x=[-3.6,-1.2,1.1][i]; dx=-(t-q0-.12)*3.1*run if t>q0+.12 else 0; m.place(x+dx,-3.2-i*.35,0,[0,0,0][i]-90*run)
            if run>.1: m.walk(t*17+i,.24,hl=(-.42,-.1,1.45),hr=(.42,-.1,1.45),open=.9,sad=1)
            else: m.pose(hr=(.33,-.2,1.3) if i==1 else (.3,-.03,.62),open=.2)
        for o,p,qq,z in s.r:
            u=t-sn; o.hide_render=u<0
            if u>=0: zz=PZ+1.8+4.5*z*u-6*u*u; o.matrix_basis=T(GX+(p-.35)*5.5*min(u,1.),1.2-qq*3.5*min(u,1.),max(.12,zz))@R(u*400 if zz>.12 else 60*p,"X")@S(.13+.2*z)
        s.st.look((mix(-1.3,1.6,ease(prog(t,sn-.05,.9))),0,6.1),44,mix(-6,2,ease(a/3.6)),4,mix(31.4,32.5,ease(prog(t,sn-.2,.8))),0,(sin(t*83)*.11*sk,sin(t*71+1)*.13*sk))
def fallen(st):
    plinth(GX,3); b=Broken(); b.go(113,hl=(-.52,-.1,1.12),hr=(.42,-.2,.95),sad=1,look=(.0,-.4)); return b
class Visit(Shot):
    def __init__(s):
        s.st=Stage(az=-36,el=50); coast(); isle(); s.b=fallen(s.st); s.m=[Man(["yellow","teal","purple","green"][i],skin=["skin2","skin"][i%2],beard=i==2,hair=["hair","hair","grey","hair"][i]) for i in range(4)]
    def go(s,t):
        a=t-S0[7]; s.b.go(113,hl=(-.52,-.1,1.12),hr=(.42,-.2,.95),sad=1,look=(-.5+.0*a,-.5),blink=1 if a%1.5<.1 and a>.3 else 0)
        for i,m in enumerate(s.m):
            k=ease(prog(t,S0[7]-.4+i*.12,1.0)); x=mix(-3.5-i*1.3,[.55,1.65,6.3,2.75][i],k); m.place(x,-2.1-[.0,.25,.1,.3][i],0,mix(90,180-[-28,-20,14,-14][i],ease(prog(t,S0[7]+.6+i*.15,.3))))
            if k<.97: m.walk(t*11+i,.19)
            else: m.pose(hr=(.3,-.42,1.36) if i%2==0 else (.27,-.2,1.45),hl=(-.3,-.05,.65),pitch=-14,lean=0)
        s.st.look((2.75,0,3.1),36,mix(-6,4,a/2.3),8,mix(29.5,27.5,ease(a/2.3)))
class Thumb(Shot):
    def __init__(s):
        s.st=Stage(az=-34,el=48); coast(); isle(); h=Prop(); h.add(ball(.02),"bronze",T(.75,1.25,.5)@S(1.75,1.15,.78))
        for i in range(4): x=.35+i*.62; h.add(tube(("fg",i),[(x,.75,.95),(x+.03,.15,1.12),(x+.05,-.35,.85),(x+.05,-.42,.42),(x+.03,-.1,.3)],lambda u:.33-.05*u,16),"bronze"); h.add(ball(),"bronze",T(x+.03,-.1,.3)@S(.28))
        h.add(capsule(.56,.5,1.15),"bronze",T(-1.05,.35,.35)@R(-3,"Y")); h.add(capsule(.5,.43,.72),"bronze",T(-1.11,.35,1.5)@R(4,"Y")); h.add(ball(),"bronzeD",T(-1.05,-.06,2.12)@S(.24,.07,.33)); s.h=h
        s.m=Man("blue"); s.n=Man("yellow",beard=True,skin="skin2",hair="grey")
    def go(s,t):
        a=t-CUTS[9]; hug=ease(prog(t,w(7,"few")-.5,.3)); tr=w(7,"wrap"); st=ease(prog(t,tr-.1,.25)); sl=ease(prog(t,w(7,"around")+.1,.5)); wr=sin(t*24)*.02*st*(1-sl)
        walk=1-ease(prog(t,CUTS[9]+.1,.8)); x=mix(-3.6,-1.88+.03*hug,1-walk)
        s.m.place(x,.16+wr,.0,92)
        if walk>.02: s.m.walk(t*11,.17)
        else: s.m.pose(hl=vmix((-.3,-.05,.65),(-.62,-.6,1.12+wr*2),hug),hr=vmix((.3,-.05,.65),(.62,-.6,1.16-wr*2),hug),lean=mix(0,6,hug),yaw=mix(-20,-66,hug),pitch=-4*st,open=.55*st*(1-sl*.6),brow=1*st*(1-sl),sad=sl if sl>.5 else 0,blink=1 if .15<(t-tr)<.55 else 0,look=(-.4,0))
        lg=ease(prog(t,w(7,"around")+.05,.2)); s.n.place(1.62,-1.5,0,-20).pose(hl=vmix((-.3,-.05,.65),(-.17,-.24,.95),lg),hr=vmix((.27,-.2,1.36),(.17,-.24,.95),lg),open=.7*lg*(.6+.4*sin(t*20)),brow=-.8,yaw=-16,lean=8*lg*abs(sin(t*10)))
        s.st.look((-.12,0,mix(1.75,1.7,a/3)),17,mix(-5,4,a/3.2),8,mix(34,31.5,ease(a/3)))
class Years(Shot):
    def __init__(s):
        s.st=Stage(az=-36,el=50); coast(); isle(); s.b=fallen(s.st); s.g=[]
        for i in range(60):
            x=-6+rnd(i,41)*14; y=-2.6+rnd(i,42)*4.2; p=Prop(); [p.add(tube(("gr",j%3),[(0,0,0),(.05*(j%3-1),0,.3),(.17*(j%3-1),0,.55)],lambda u:.05*(1-u)+.006,6),"green",R(j*51,"Z")) for j in range(5)]; f=p.add(ball(),"yellow" if i%3 else "red",T(0,0,.6)@S(.09)) if i%4==0 else None; s.g.append((p,x,y,rnd(i,43)))
    def go(s,t):
        a=t-S0[8]; e=w(8,"years")+.1; k=ease(prog(t,S0[8]+.1,e-S0[8])); n=4.0; cyc=k*n; day=.5+.5*cos(2*pi*cyc); 
        s.b.go(113,hl=(-.52,-.1,1.12),hr=(.42,-.2,.95),sad=1,look=(-.2,-.5),blink=1 if day<.45 else 0)
        s.st.light(mix(1.1,3.9,day),-36+((cyc+.5)%1-.5)*110,mix(28,50,day),"#%02x%02x%02x"%tuple(int(mix(p,q,day)) for p,q in zip((150,175,255),(255,241,216)))); s.st.sky("#%02x%02x%02x"%tuple(int(mix(p,q,day)) for p,q in zip((74,92,160),(191,230,245))),"#%02x%02x%02x"%tuple(int(mix(p,q,day)) for p,q in zip((28,36,92),(63,159,216)))); s.st.bg.inputs[1].default_value=mix(1.0,1.0,day)
        for p,x,y,q in s.g: h=back(prog(k,q*.7,.3)); p.at(T(x,y,0)@S(max(.001,h*(1.0+.7*q))))
        s.st.look((2.0,0,3.3),40,mix(4,-4,a/2.3),6,mix(31.5,30.5,a/2.3))
class Camels(Shot):
    def __init__(s):
        s.st=Stage(sky=("#ffdca0","#5fa9d8"),az=-30,el=40,suncol="#ffe3b4"); plane("dune",-90,90,-40,160,0,"sand",90,1.0,.09); s.c=[]
        for i in range(7):
            c=camel(); b=c.body; k=i%4
            if k==0: obj(capsule(.34,.26,.5),"bronze",T(0,-.3,1.72)@R(-90,"X"),b); [obj(capsule(.1,.09,.3),"bronze",T(x,-.2,1.8)@R(x*220,"Y"),b) for x in(-.3,.3)]
            elif k==1: [obj(capsule(.17,.13,.75),"bronze",T(x,-.32,1.55+z)@R(-90,"X"),b) for x,z in((-.2,0),(.2,0),(0,.28))]
            elif k==2: obj(ball(.02),"bronze",T(0,.05,1.72)@S(.42,.5,.26),b); [obj(capsule(.09,.08,.3),"bronze",T(-.27+j*.18,-.32,1.78)@R(70,"X"),b) for j in range(4)]
            else: obj(ball(),"bronze",T(0,-.1,1.62)@S(.26,.5,.2),b); obj(capsule(.17,.2,.55),"bronze",T(0,.2,1.65),b)
            s.c.append(c)
        s.m=Man("purple",beard=True,skin="skin2")
        lathe
    def go(s,t):
        a=t-CUTS[11]
        for i,c in enumerate(s.c):
            u=a*.62-i*2.35+1.2; x=1.25*sin(u*.32+.5); c.at(T(x,8.9-u,0)@R(-18*cos(u*.32+.5),"Z")); c.walk(a*4.6+i*1.1)
        u=a*.62+2.75; s.m.place(1.25*sin(u*.32+.5),8.9-u,0,-15*cos(u*.32+.5)).walk(a*6.6,.14,hr=(.3,-.3,.95),brow=-.3)
        s.st.look((mix(1.7,.55,a/3.7),mix(7.0,6.6,a/3.7),mix(1.7,1.32,ease(a/3.6))),17,mix(12,8,a/3.7),mix(9,14,ease(a/3.6)),mix(25.5,27.5,ease(a/3.6)))
class Punch(Shot):
    def __init__(s):
        s.st=Stage(sky=("#ffcf9a","#5d9fd0"),az=-34,el=36,suncol="#ffdca8"); plane("dune",-90,90,-40,160,0,"sand",90,1.0,.09); s.c=camel(); s.g=Man(bronze=True,crown=True,scale=2.5); 
        for o in [s.g.body,s.g.skirt,s.g.belt]+[p for l in s.g.arm+s.g.leg for p in l]: bpy.data.objects.remove(o)
        s.g.arm=s.g.leg=None; s.m=Man("purple",beard=True,skin="skin2"); s.r=tube("rope",[(0,0,0),(.4,0,-.16),(.9,0,-.1),(1.25,0,.05)],.022,6)
        s.ro=obj(s.r,"wood2"); s.cs=[cloud(-6,30,12,1.6),cloud(7,36,9.5,1.8)]
    def go(s,t):
        a=t-S0[9]; ph=a*6.2; sold=w(9,"sold"); k=ease(prog(t,sold-.1,.3)); x=-.35+a*.12
        s.c.at(T(x,0,0)@R(90,"Z")); s.c.walk(ph); h=s.g; bob=.035*sin(ph*2)
        h.root.matrix_basis=T(x-.12,.0,1.38+bob)@R(12,"Z")@R(2.5*sin(ph),"Y")@S(2.5); h.tor.matrix_basis=I4; h.head.matrix_basis=T(0,0,.24)@R(4*sin(ph*.5),"Z")@R(-3,"X")
        bl=1 if (sold-.45<t<sold-.32) or (t>sold+.62 and t<sold+.8) else 0; look=(mix(.8,-.0,k),mix(.1,0,k)+.8*ease(prog(t,w(9,"scrap",1)+.15,.2)))
        for i in(0,1):
            xx=-1 if i==0 else 1; h.pup[i].matrix_basis=T(xx*.092+look[0]*.026,-.25+abs(look[0])*.006,.045+look[1]*.026)@S(.033,.018,.037); h.lid[i].matrix_basis=T(xx*.092,-.212,.052)@S(.068,.054,.074); h.lid[i].hide_render=not bl
            tl=xx*-20; c=V((xx*.095,-.236,.162)); d=V((cos(math.radians(tl)),0,sin(math.radians(tl))))*.045; h.brow[i].matrix_basis=aim(c-d,c+d,.085)
        h.open.hide_render=True; h.smile.hide_render=False; h.smile.matrix_basis=T(0,0,-.21)@S(1,1,-1)
        s.m.place(x+1.82,-.1,0,90).walk(ph*1.5,.15,hl=(-.28,.12,.92),brow=-.6,yaw=-20); s.ro.matrix_basis=T(x+.98,-.12,1.12)@S(.55,1,1)
        s.st.look((x+.55,0,2.0),14,mix(-5,3,a/2.6),5,mix(32,30.5,ease(a/2.4)))
class End(Shot):
    def __init__(s):
        s.st=Stage(); coast(); isle(); s.g=Man(bronze=True,crown=True,scale=2.35); s.m=[Man(["blue","yellow","teal","green"][i],skin=["skin","skin2"][i%2],beard=i==2,hair=["hair","hair","grey","hair"][i]) for i in range(4)]; p=Prop(); p.add(box(2.2,1.7,.4,.06),"white"); p.at(T(0,1.2,0))
    def go(s,t):
        a=t-S0[10]; k=ease(prog(t,S0[10]+.1,.3)); s.g.place(0,1.2,.38).pose(hr=(.36+.13*sin(t*9)*k,-.12,mix(.7,1.5,k)),hl=(-.34,-.05,.72),brow=-.8,yaw=6*sin(t*2.3),open=.5*k*(a<1.6),blink=1 if 1.9<a<2.02 else 0)
        for i,m in enumerate(s.m): x=[-1.75,-.95,.98,1.78][i]; m.place(x,-.25-.25*(i in(1,2)),abs(sin(t*7.5+i*1.1))*.16*k,[14,6,-6,-14][i]).pose(hl=vmix((-.3,-.05,.65),(-.5,-.06,1.55),k),hr=vmix((.3,-.05,.65),(.5,-.06,1.55),k),open=.7*k,brow=-.9)
        s.st.look((0,0,mix(3.35,3.3,a/3)),26,mix(-6,5,a/3),5,mix(29,28,a/3))
SHOTS=[Hook,Army,Siege,Left,Sell,Build,Myth,Quake,Visit,Thumb,Years,Camels,Punch,End]
def shot_at(t): return max(i for i in range(len(SHOTS)) if t>=CUTS[i]-1e-6)
if __name__=="__main__":
    """film.py outdir scale samples f1 f2 ... | a-b[:step]"""
    out,sc,sm=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]); fr=[]
    for x in sys.argv[4:]:
        if "-" in x: r,_,st=x.partition(":"); a,b=map(int,r.split("-")); fr+=range(a,b+1,int(st or 1))
        else: fr.append(int(x))
    os.makedirs(out,exist_ok=True); cur=None; SH=None
    for f in fr:
        fn=f"{out}/f_{f:04d}.png"
        if os.path.exists(fn): continue
        t=f/FPS; i=shot_at(t)
        if i!=cur: reset(); setup(sc,sm); SH=SHOTS[i](); cur=i
        SH.go(t); t0=time.time(); kit.SC.render.filepath=fn+".tmp.png"; bpy.ops.render.render(write_still=True); os.rename(fn+".tmp.png",fn); print("F",f,SHOTS[i].__name__,round(time.time()-t0,1),flush=True)

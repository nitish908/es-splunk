"""Clay kit for Blender (bpy). Everything is a function of time: no keyframes, no simulation, seeded random only."""
import bpy, math, random, numpy as np
from mathutils import Matrix, Vector, Quaternion, noise
from math import sin, cos, pi
V=Vector; I4=Matrix.Identity(4)
def T(x=0,y=0,z=0): return Matrix.Translation((x,y,z))
def R(a,ax): return Matrix.Rotation(math.radians(a),4,ax)
def S(x,y=None,z=None): y=x if y is None else y; z=x if z is None else z; return Matrix.Diagonal((x,y,z,1))
def mix(a,b,k): return a+(b-a)*k
def vmix(a,b,k): return tuple(mix(p,q,k) for p,q in zip(a,b))
def clamp(x,a=0.,b=1.): return max(a,min(b,x))
def prog(t,a,d): return clamp((t-a)/d)
def ease(k): k=clamp(k); return k*k*(3-2*k)
def back(k): k=clamp(k); s=1.7; k-=1; return k*k*((s+1)*k+s)+1          # overshoot pop
def bell(t,a,d): k=(t-a)/d; return sin(k*pi) if 0<k<1 else 0.
def rnd(*k): return random.Random(hash(tuple(int(x*1000) for x in k))).random()
SC=bpy.context.scene
_mesh={}; _mat={}
def reset():
    global SC
    bpy.ops.wm.read_factory_settings(use_empty=True); SC=bpy.context.scene; _mesh.clear(); _mat.clear(); return SC
# ---------- materials ----------
COL=dict(skin="#c98a5e",skin2="#a8683f",white="#f3ecdc",red="#c8321f",blue="#2468b4",teal="#1f8f8a",green="#5b9a3c",yellow="#f0b323",purple="#6b3fa0",
 wood="#9a6233",wood2="#7a4a26",dark="#1a1310",iron="#6f7680",sand="#e9cd94",stone="#d9cdb4",roof="#c9572f",hair="#2c1c14",grey="#b9b4ab",sail="#f7efdc",camel="#cf9a55",gold="#f2b61c",mouth="#5a1512",grass="#7fae48",cloud="#ffffff",mud="#8a5f3c")
def lin(h): return tuple(((int(h[i:i+2],16)/255+0.055)/1.055)**2.4 if int(h[i:i+2],16)>10 else int(h[i:i+2],16)/255/12.92 for i in (1,3,5))+(1,)
def mat(name):
    if name in _mat: return _mat[name]
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=nt.nodes["Principled BSDF"]
    def bump(scale,dist,strength,prev=None):
        n=nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value=scale; n.inputs["Detail"].default_value=2
        c=nt.nodes.new("ShaderNodeTexCoord"); nt.links.new(c.outputs["Object"],n.inputs["Vector"])
        u=nt.nodes.new("ShaderNodeBump"); u.inputs["Strength"].default_value=strength; u.inputs["Distance"].default_value=dist; nt.links.new(n.outputs["Fac"],u.inputs["Height"])
        if prev: nt.links.new(prev.outputs["Normal"],u.inputs["Normal"])
        nt.links.new(u.outputs["Normal"],b.inputs["Normal"]); return u,n
    if name in("bronze","bronzeD"):
        b.inputs["Base Color"].default_value=lin("#d98a2b" if name=="bronze" else "#7a4312"); b.inputs["Metallic"].default_value=.72; b.inputs["Roughness"].default_value=.36; bump(5,.05,.25)
    elif name=="sea":
        b.inputs["Base Color"].default_value=lin("#1d86b8"); b.inputs["Roughness"].default_value=.22; u,n=bump(.9,.35,.55); n.noise_dimensions="4D"; m["n"]=n.name
    elif name=="pupil": b.inputs["Base Color"].default_value=(.004,.004,.005,1); b.inputs["Roughness"].default_value=.12
    elif name=="eye": b.inputs["Base Color"].default_value=(.9,.9,.88,1); b.inputs["Roughness"].default_value=.2
    else:
        b.inputs["Base Color"].default_value=lin(COL[name]); b.inputs["Roughness"].default_value=.42 if name in("iron","gold") else .62
        if name in("gold","iron"): b.inputs["Metallic"].default_value=.55
        bump(7 if name not in("sand","grass") else 1.6,.03 if name not in("sand","grass") else .25,.3)
    _mat[name]=m; return m
def sea_time(t):
    if "sea" in _mat: _mat["sea"].node_tree.nodes[_mat["sea"]["n"]].inputs["W"].default_value=t*.55
# ---------- meshes ----------
def mk(key,verts,faces,smooth=True,lump=0.,lf=3.):
    me=bpy.data.meshes.new(str(key)); vs=[V(v) for v in verts]
    if lump: vs=[v+noise.noise_vector(v*lf+V((3.1,7.7,1.3)))*lump for v in vs]
    me.from_pydata(vs,[],faces); me.update()
    if smooth: me.polygons.foreach_set("use_smooth",[True]*len(me.polygons))
    _mesh[key]=me; return me
def lathe(key,prof,seg=28,lump=.008,lf=4.):
    if key in _mesh: return _mesh[key]
    vs=[];fs=[];n=len(prof)
    for r,z in prof:
        for j in range(seg): a=2*pi*j/seg; vs.append((max(r,1e-4)*cos(a),max(r,1e-4)*sin(a),z))
    for i in range(n-1):
        for j in range(seg): k=(j+1)%seg; fs.append((i*seg+j,i*seg+k,(i+1)*seg+k,(i+1)*seg+j))
    return mk(key,vs,fs,True,lump,lf)
def ball(lump=.0):
    k=("ball",lump)
    return _mesh.get(k) or lathe(k,[(sin(pi*i/18),-cos(pi*i/18)) for i in range(19)],32,lump,2.2)
def capsule(r0,r1,L):
    k=("cap",round(r0,3),round(r1,3),round(L,3))
    if k in _mesh: return _mesh[k]
    p=[(r0*sin(a),-r0*cos(a)) for a in [pi/2*i/6 for i in range(7)]]+[(r1*cos(a),L+r1*sin(a)) for a in [pi/2*i/6 for i in range(7)]]
    return lathe(k,p,20,min(r0,r1)*.06,6)
def cyl(r0,r1,h,seg=24,b=.02): return _mesh.get(("cy",r0,r1,h,seg)) or lathe(("cy",r0,r1,h,seg),[(0,0),(r0-b,0),(r0,b),(r1,h-b),(r1-b,h),(0,h)],seg,.0)
def box(x,y,z,b=.03,lump=0.):
    """rounded box, sitting on z=0, centred in x and y"""
    k=("bx",round(x,3),round(y,3),round(z,3),b)
    if k in _mesh: return _mesh[k]
    import bmesh
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=(x,y,z),verts=bm.verts); bmesh.ops.translate(bm,vec=(0,0,z/2),verts=bm.verts)
    b=min(b,x*.45,y*.45,z*.45); bmesh.ops.bevel(bm,geom=bm.edges[:],offset=b,segments=2,profile=.5,affect="EDGES")
    me=bpy.data.meshes.new(str(k)); bm.to_mesh(me); bm.free(); me.polygons.foreach_set("use_smooth",[False]*len(me.polygons)); _mesh[k]=me; return me
def tube(key,pts,rad,seg=12):
    if key in _mesh: return _mesh[key]
    pts=[V(p) for p in pts]; vs=[];fs=[];n=len(pts)
    for i,p in enumerate(pts):
        d=(pts[min(i+1,n-1)]-pts[max(i-1,0)]).normalized(); u=d.orthogonal() if i==0 else (u-d*u.dot(d)); u=u.normalized(); w=d.cross(u); r=rad(i/(n-1)) if callable(rad) else rad
        for j in range(seg): a=2*pi*j/seg; vs.append(p+(u*cos(a)+w*sin(a))*r)
    for i in range(n-1):
        for j in range(seg): k=(j+1)%seg; fs.append((i*seg+j,i*seg+k,(i+1)*seg+k,(i+1)*seg+j))
    fs+= [tuple(range(seg))[::-1],tuple((n-1)*seg+j for j in range(seg))]
    return mk(key,vs,fs)
def hull(key="hull",L=3.,W=.75,D=.8):
    if key in _mesh: return _mesh[key]
    vs=[];fs=[];N=28;M=14
    for i in range(N+1):
        u=-1+2*i/N; w=W*max(0.03,(1-abs(u)**2.6))**.75; lift=.75*abs(u)**3.2; d=D*(1-.45*abs(u)**3)
        for j in range(M+1): a=pi*j/M; vs.append((L*u,w*cos(a),lift-d*sin(a)**.8+.15))
    for i in range(N):
        for j in range(M): a=i*(M+1)+j; fs.append((a,a+M+1,a+M+2,a+1))
    for i in range(N): a=i*(M+1); fs.append((a,a+M,a+M+M+1,a+M+1))
    fs+= [tuple(range(M+1)),tuple(N*(M+1)+j for j in range(M+1))[::-1]]
    return mk(key,vs,fs,True)
def obj(me,m,M=I4,parent=None):
    o=bpy.data.objects.new("o",me); SC.collection.objects.link(o)
    if len(me.materials)==0: me.materials.append(None)
    o.material_slots[0].link="OBJECT"; o.material_slots[0].material=mat(m); o.parent=parent; o.matrix_basis=M; return o
def empty(M=I4,parent=None): o=bpy.data.objects.new("e",None); SC.collection.objects.link(o); o.parent=parent; o.matrix_basis=M; return o
def show(o,on):
    o.hide_render=not on
    for c in o.children: show(c,on)
def aim(a,b,L=None):
    """matrix taking the z axis (length L) onto a->b"""
    a=V(a);b=V(b);d=b-a; q=V((0,0,1)).rotation_difference(d) if d.length>1e-6 else Quaternion(); M=T(*a)@q.to_matrix().to_4x4()
    return M@S(1,1,d.length/L) if L else M
def ik(a,b,l1,l2,pole):
    a=V(a);b=V(b);d=b-a;D=min(max(d.length,1e-4),(l1+l2)*.999); n=d.normalized(); b=a+n*D; x=(l1*l1-l2*l2+D*D)/(2*D); h=math.sqrt(max(0,l1*l1-x*x)); p=V(pole); p=(p-n*p.dot(n)); p=p.normalized() if p.length>1e-5 else n.orthogonal(); return a+n*x+p*h,b
# ---------- people ----------
class Man:
    """clay person, 1.75 tall, faces -y. root moves him; pose() sets everything else."""
    HIP=.56; LA=.27; LL=.27
    def __init__(s,tunic="blue",skin="skin",hair="hair",beard=False,helmet=None,cape=None,bronze=False,crown=False,trim="gold",scale=1.,parent=None):
        s.root=empty(I4,parent); s.k=scale; s.b=bronze; r=s.root
        if bronze: tunic=skin=hair="bronze"; trim="bronzeD"
        s.tor=empty(I4,r); s.head=empty(I4,s.tor)
        s.body=obj(lathe("torB" if bronze else "tor",[(0,.0),(.17,.0),(.19,.03),(.175,.14),(.165,.24),(.215,.42),(.235,.54),(.2,.63),(.1,.69),(0,.7)] if bronze else [(0,0),(.27,0),(.285,.03),(.245,.16),(.205,.3),(.2,.42),(.19,.54),(.14,.62),(.07,.67),(0,.68)],32,.006),tunic,S(1.08,.86,1),s.tor)
        s.skirt=obj(lathe("skB",[(0,.1),(.19,.1),(.22,.02),(.27,-.2),(.255,-.21),(0,-.1)],32,.01),"bronzeD",S(1.05,.9,1),s.tor) if bronze else None
        s.belt=obj(lathe("belt",[(.17,.2),(.232,.2),(.242,.225),(.232,.25),(.17,.25)],32,0),trim,S(1.08,.88,1) if not bronze else S(.8,.76,1)@T(0,0,-.12),s.tor)
        s.sk=obj(ball(.02),skin,S(.27,.255,.275),s.head); s.nose=obj(ball(),skin,T(0,-.262,-.02)@S(.05,.055,.045),s.head)
        s.ears=[obj(ball(),skin,T(x*.262,.0,-.01)@S(.035,.055,.065),s.head) for x in(-1,1)]
        s.eyes=[obj(ball(),"eye" if not bronze else "gold",T(x*.092,-.215,.045)@S(.062,.045,.07),s.head) for x in(-1,1)]
        s.pup=[obj(ball(),"pupil",I4,s.head) for _ in(0,1)]; s.lid=[obj(ball(),skin,I4,s.head) for _ in(0,1)]
        s.brow=[obj(capsule(.017,.017,.085),"hair" if not bronze else "bronzeD",I4,s.head) for _ in(0,1)]
        s.smile=obj(tube("smile",[(.085*x,-.252+.05*x*x,-.115+.035*x*x) for x in[i/6-1 for i in range(13)]],.012,8),"mouth",I4,s.head)
        s.open=obj(ball(),"mouth",I4,s.head)
        if helmet:
            obj(lathe("helm",[(.285,-.02),(.3,0),(.295,.09),(.255,.2),(.16,.29),(0,.325)],32,0),helmet,T(0,.02,.115)@R(-12,'X'),s.head); obj(tube("crest",[(0,.3*cos(a)-.0*1,.3*sin(a)+.03) for a in [pi*(.12+.8*i/14) for i in range(15)]],lambda u:.05*(1-.5*abs(2*u-1)),10),trim,T(0,.02,.115)@R(-12,'X')@S(.8,1,1.08),s.head)
        elif not crown:
            s.hr=obj(lathe("hairc",[(.282,0),(.29,.03),(.27,.14),(.2,.235),(.1,.283),(0,.297)],32,.014,9),hair,T(0,.04,.06)@R(-24,"X"),s.head)
        else:
            obj(lathe("hairb",[(.28,-.06),(.292,.03),(.27,.14),(.2,.235),(.1,.283),(0,.297)],32,.02,12),"bronzeD",T(0,.045,.065)@R(-22,"X"),s.head)
            obj(tube("band",[(.292*cos(a),.28*sin(a),0) for a in[2*pi*i/32 for i in range(33)]],.024,8),"gold",T(0,0,.115)@R(-10,"X"),s.head)
            for i in range(9): a=-70+i*17.5; obj(cyl(.03,.004,.24,10,.002),"gold",T(0,.02,.1)@R(a,"Y")@T(0,0,.27),s.head)
        if beard: obj(ball(.03),hair,T(0,-.10,-.165)@S(.185,.165,.15),s.head); s.smile.matrix_basis=T(0,-.02,.02)
        s.bd=beard
        s.cape=obj(lathe("cape",[(.1,.66),(.2,.62),(.25,.4),(.3,0),(.33,-.3),(.31,-.3),(.23,.4),(.1,.6)],28,.02),cape,T(0,.05,0)@S(1,.8,1),s.tor) if cape else None
        ar,lr=(.075,.095) if bronze else(.058,.075)
        s.arm=[[obj(capsule(ar*1.08,ar*.95,s.LA),tunic if not bronze else skin,I4,s.tor),obj(capsule(ar*.93,ar*.82,s.LA),skin,I4,s.tor),obj(ball(),skin,I4,s.tor)] for _ in(0,1)]
        s.leg=[[obj(capsule(lr*1.1,lr*.92,s.LL),skin,I4,r),obj(capsule(lr*.95,lr*.75,s.LL),skin,I4,r),obj(ball(),skin if bronze else "wood2",I4,r)] for _ in(0,1)]
        s.shoulder=.24 if bronze else .2
        s.pose()
    def place(s,x=0,y=0,z=0,yaw=0,M=None): s.root.matrix_basis=(M or T(x,y,z)@R(yaw,"Z"))@S(s.k); return s
    def pose(s,lean=0,side=0,twist=0,hz=0,hl=(-.3,-.03,.62),hr=(.3,-.03,.62),fl=(-.12,0,0),fr=(.12,0,0),yaw=0,pitch=0,roll=0,open=0,brow=0,look=(0,0),blink=0,sad=0,stretch=1):
        """hands are in root space before leaning (z up from the ground), feet in root space"""
        B=T(0,0,s.HIP+hz)@R(twist,"Z")@R(lean,"X")@R(side,"Y"); s.tor.matrix_basis=B@S(1,1,stretch)
        s.head.matrix_basis=T(0,-.01,.68+.235)@R(yaw,"Z")@R(pitch,"X")@R(roll,"Y")
        for i,h in enumerate((hl,hr)):
            x=-1 if i==0 else 1; a=V((x*s.shoulder,0,.56)); t=V(h)-V((0,0,s.HIP)); m,e=ik(a,t,s.LA,s.LA,(x*.8,.35,-.5)); A=s.arm[i]
            A[0].matrix_basis=aim(a,m,s.LA); A[1].matrix_basis=aim(m,e,s.LA); A[2].matrix_basis=T(*e)@S(.078 if s.b else .066)
        for i,f in enumerate((fl,fr)):
            x=-1 if i==0 else 1; a=V((x*.105,0,s.HIP+hz)); t=V(f)+V((0,0,.055)); m,e=ik(a,t,s.LL,s.LL,(x*.12,-1,0)); g=s.leg[i]
            g[0].matrix_basis=aim(a,m,s.LL); g[1].matrix_basis=aim(m,e,s.LL); g[2].matrix_basis=T(e.x,e.y-.05,e.z-.0)@S(.082,.14,.06)
        for i in(0,1):
            x=-1 if i==0 else 1
            s.pup[i].matrix_basis=T(x*.092+look[0]*.026,-.25+abs(look[0])*.006,.045+look[1]*.026)@S(.033,.018,.037)
            s.lid[i].matrix_basis=T(x*.092,-.212,.052)@S(.068,.054,.074); s.lid[i].hide_render=blink<.5
            tilt=x*(17*brow if not sad else -20*sad); c=V((x*.095,-.236,.142+.03*max(0,-brow)+.02*sad)); d=V((cos(math.radians(tilt)),.12*x*0,sin(math.radians(tilt))))*.045; s.brow[i].matrix_basis=aim(c-d,c+d,.085)
        o=open>.06; s.smile.hide_render=o; s.open.hide_render=not o
        s.smile.matrix_basis=(T(0,-.045 if s.bd else 0,.02 if s.bd else 0)@(T(0,0,-.21)@S(1,1,-1) if sad>.4 else I4))
        s.open.matrix_basis=T(0,-.262 if s.bd else -.225,-.115)@S(.06+.015*open,.035,.018+.055*open)
        return s
    def walk(s,ph,step=.17,**k):
        """walk cycle, ph in radians"""
        def ft(p,x): return (x,-cos(p)*step,max(0,sin(p))*.11)
        d=dict(fl=ft(ph,-.12),fr=ft(ph+pi,.12),hz=-.012+.022*abs(sin(ph)),hl=(-.3,-.02+cos(ph)*step*1.1,.66),hr=(.3,-.02-cos(ph)*step*1.1,.66),twist=cos(ph)*5); d.update(k); return s.pose(**d)
    def hand(s,i): bpy.context.view_layer.update(); return s.arm[i][2].matrix_world.translation.copy()
class Prop:
    """group of parts under one empty"""
    def __init__(s,parent=None): s.root=empty(I4,parent); s.p=[]
    def add(s,me,m,M=I4): o=obj(me,m,M,s.root); s.p.append(o); return o
    def at(s,M): s.root.matrix_basis=M; return s
def shield(col="red",parent=None):
    p=Prop(parent); p.add(lathe("shd",[(0,.0),(.24,.0),(.265,.02),(.25,.045),(.12,.085),(0,.095)],32,0),"gold"); p.add(lathe("shi",[(0,.1),(.12,.09),(.2,.066),(.205,.05)],32,0),col); p.add(ball(),"gold",T(0,0,.1)@S(.045,.045,.03)); return p
def spear(parent=None): p=Prop(parent); p.add(cyl(.018,.018,1.7,10,.004),"wood"); p.add(cyl(.05,.004,.2,8,.004),"iron",T(0,0,1.68)); return p
def sword(parent=None): p=Prop(parent); p.add(box(.07,.022,.55,.012),"iron",T(0,0,.14)); p.add(box(.22,.05,.045,.015),"gold",T(0,0,.1)); p.add(capsule(.026,.026,.1),"wood2",T(0,0,-.01)); return p
def ship(sail="sail",stripe="red",parent=None,wind=1.):
    p=Prop(parent); p.add(hull(),"wood"); p.add(tube("rail",[(3*u,.75*max(.0,(1-abs(u)**2.6))**.75*1.0,.75*abs(u)**3.2+.17) for u in[-1+i/14 for i in range(29)]],.05,8),stripe); p.add(tube("rail2",[(3*u,-.75*max(.0,(1-abs(u)**2.6))**.75*1.0,.75*abs(u)**3.2+.17) for u in[-1+i/14 for i in range(29)]],.05,8),stripe)
    p.add(cyl(.06,.045,3.1,12),"wood2",T(0,0,-.2)); p.add(cyl(.04,.04,2.5,10),"wood2",T(0,-1.25,2.75)@R(-90,"X"))
    k="sailm"
    if k not in _mesh:
        vs=[];fs=[];n=12
        for i in range(n+1):
            for j in range(n+1): y=-1.15+2.3*i/n; z=2.72-2.*j/n; b=.55*sin(pi*i/n)**.7*sin(pi*(.12+.8*j/n)); vs.append((b,y*(1-.05*sin(pi*j/n)),z))
        for i in range(n):
            for j in range(n): a=i*(n+1)+j; fs.append((a,a+1,a+n+2,a+n+1))
        mk(k,vs,fs)
    p.add(_mesh[k],sail)
    for y in(-.55,0,.55): p.add(tube(("str",y),[(.03+.55*sin(pi*(y+1.15)/2.3)**.7*sin(pi*(.12+.8*j/12)),y*(1-.05*sin(pi*j/12)),2.72-2.*j/12) for j in range(13)],.05,6),stripe)
    for x in(-1.9,-1.1,1.1,1.9):
        for y in(-1,1): p.add(cyl(.028,.028,1.25,8,.004),"wood2",T(x,y*.55,.12)@R(-y*118,"X"))
    return p
def camel(parent=None):
    p=Prop(parent); p.body=empty(I4,p.root); b=lambda me,m,M:obj(me,m,M,p.body)
    b(ball(.03),"camel",T(0,0,1.05)@S(.32,.6,.31)); b(ball(.03),"camel",T(0,.06,1.36)@S(.2,.27,.24))
    b(tube("cneck",[(0,-.45,1.08),(0,-.68,1.05),(0,-.84,1.2),(0,-.9,1.42),(0,-.92,1.62)],lambda u:mix(.17,.105,u),14),"camel",I4)
    p.head=empty(T(0,-.93,1.66),p.body); h=lambda me,m,M:obj(me,m,M,p.head)
    h(ball(.02),"camel",S(.15,.17,.14)); h(ball(),"camel",T(0,-.2,-.05)@S(.105,.15,.09)); h(ball(),"mouth",T(0,-.31,-.085)@S(.06,.04,.012))
    for x in(-1,1): h(ball(),"camel",T(x*.12,.08,.12)@S(.04,.03,.07)); h(ball(),"eye",T(x*.1,-.09,.06)@S(.045)); h(ball(),"pupil",T(x*.122,-.12,.062)@S(.024)); h(ball(),"pupil",T(x*.035,-.34,-.03)@S(.013))
    b(box(.52,.5,.05,.02),"red",T(0,.04,1.33)@S(1,1,1)); 
    p.legs=[[obj(capsule(.1,.07,.48),"camel",I4,p.root),obj(capsule(.068,.055,.46),"camel",I4,p.root),obj(ball(),"wood",I4,p.root)] for _ in range(4)]
    b(tube("ctail",[(0,.56,1.12),(0,.66,1.0),(0,.68,.8)],.03,8),"camel",I4)
    def walk(ph):
        for i,(x,y,o) in enumerate(((-.17,-.36,0),(.17,-.36,pi),(-.17,.4,pi*1.5),(.17,.4,pi*.5))):
            q=ph+o; a=(x,y,.96); f=(x,y-cos(q)*.24,.05+max(0,sin(q))*.13); m,e=ik(a,f,.48,.46,(0,-1 if i<2 else 1,0)); g=p.legs[i]; g[0].matrix_basis=aim(a,m,.48); g[1].matrix_basis=aim(m,e,.46); g[2].matrix_basis=T(*e)@S(.085,.1,.05)
        p.body.matrix_basis=T(0,0,.02*sin(2*ph))@R(1.6*sin(ph),"Y"); p.head.matrix_basis=T(0,-.93+.03*sin(ph*2),1.66)@R(4*sin(ph*2),"X")
    p.walk=walk; walk(0); return p
def house(w,d,h,door="blue",parent=None,M=I4):
    p=Prop(parent); p.add(box(w,d,h,.05),"white"); p.add(box(w+.16,d+.16,.12,.03),"white",T(0,0,h-.02)); p.add(box(.42,.06,.75,.02),door,T(-w*.18,-d/2-.01,0)); p.add(box(.3,.06,.32,.02),door,T(w*.24,-d/2-.01,h*.52)); return p.at(M)
def tower(parent=None):
    """siege tower: tapered, planked, iron front, eight wheels. 6.4 tall"""
    p=Prop(parent); H=[(2.5,0,1.35),(2.25,1.35,1.3),(2.,2.65,1.25),(1.78,3.9,1.2),(1.58,5.1,1.1)]
    for i,(w,z,h) in enumerate(H):
        p.add(box(w,w,h,.03),"wood",T(0,0,z+.75)); p.add(box(w+.16,w+.16,.13,.03),"wood2",T(0,0,z+h+.72))
        for x in(-.33,.0,.33): p.add(box(w*.27,.05,h*.8,.02),"iron",T(x*w*.92,-w/2-.02,z+.8))
        p.add(box(w*.3,.09,h*.36,.03),"dark",T(0,-w/2-.04,z+.98))
    for x in(-.55,.55): p.add(box(.34,.2,.42,.03),"wood2",T(x,-.6,6.95))
    p.wheels=[]
    for x in(-1.34,1.34):
        for y in(-.8,.0,.8): w=p.add(cyl(.42,.42,.2,26,.03),"wood2"); w2=[p.add(box(.09,.05,.7,.02),"wood")for _ in(0,1)]; p.wheels.append((w,w2,x,y))
    def roll(a):
        for w,s2,x,y in p.wheels:
            sx=1 if x>0 else -1; M=T(x-sx*.1,y,.42)@R(a,"X"); w.matrix_basis=M@R(90*sx,"Y"); 
            for k,o in enumerate(s2): o.matrix_basis=M@R(90*k,"X")@T(sx*.21,0,-.35)@S(1)
    p.roll=roll; roll(0); return p
def wall(x0,x1,y,h,parent=None):
    p=Prop(parent); L=x1-x0; p.add(box(L,1.1,h,.05),"stone",T((x0+x1)/2,y,0)); n=int(L/.9)
    for i in range(n): p.add(box(.5,.35,.42,.05),"stone",T(x0+(i+.5)*L/n,y-.36,h-.02))
    for r in range(int(h/.5)):
        for i in range(int(L/1.1)):
            if rnd(i,r,1)<.45: p.add(box(.8,.06,.32,.03),"sand",T(x0+(i+.5+.5*(r%2))*1.1,y-.55,.12+r*.5))
    return p
def cloud(x,y,z,s=1.):
    p=Prop()
    for i in range(5): p.add(ball(.03),"cloud",T((i-2)*.62,rnd(i,2)*.3,.25*sin(i*2.1))@S(.62+.25*sin(i*1.3+1),.5,.45+.12*sin(i*2.2)))
    return p.at(T(x,y,z)@S(s))
def plane(me_key,x0,x1,y0,y1,z,m,n=2,lump=0.,lf=.5):
    if me_key not in _mesh:
        vs=[(mix(x0,x1,i/n),mix(y0,y1,j/n),0) for i in range(n+1) for j in range(n+1)]; vs=[(x,y,noise.noise(V((x,y,0))*lf)*lump) for x,y,_ in vs]
        mk(me_key,vs,[(i*(n+1)+j,(i+1)*(n+1)+j,(i+1)*(n+1)+j+1,i*(n+1)+j+1) for i in range(n) for j in range(n)])
    return obj(_mesh[me_key],m,T(0,0,z))
# ---------- light, sky, camera ----------
class Stage:
    def __init__(s,sky=("#c9eefc","#2f97e0"),sun=3.9,az=-38,el=48,suncol="#fff1d8",amb=1.):
        w=bpy.data.worlds.new("w"); SC.world=w; w.use_nodes=True; nt=w.node_tree; bg=nt.nodes["Background"]; tc=nt.nodes.new("ShaderNodeTexCoord"); sp=nt.nodes.new("ShaderNodeSeparateXYZ"); s.ramp=nt.nodes.new("ShaderNodeValToRGB")
        nt.links.new(tc.outputs["Generated"],sp.inputs[0]); nt.links.new(sp.outputs[2],s.ramp.inputs[0]); nt.links.new(s.ramp.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=amb; s.bg=bg
        s.ramp.color_ramp.elements[1].position=.45; s.sky(*sky)
        l=bpy.data.lights.new("sun","SUN"); s.sun=bpy.data.objects.new("sun",l); SC.collection.objects.link(s.sun); l.angle=math.radians(7); s.light(sun,az,el,suncol)
        c=bpy.data.cameras.new("c"); s.cam=bpy.data.objects.new("c",c); SC.collection.objects.link(s.cam); SC.camera=s.cam; c.sensor_fit="VERTICAL"; c.clip_end=600
    def sky(s,a,b): s.ramp.color_ramp.elements[0].color=lin(a); s.ramp.color_ramp.elements[1].color=lin(b)
    def light(s,e,az,el,col="#fff1d8"): s.sun.data.energy=e; s.sun.data.color=lin(col)[:3]; s.sun.matrix_basis=R(az,"Z")@R(90-el,"X")
    def look(s,target,dist,yaw=0,elev=8,fov=30,roll=0,shake=(0,0)):
        """yaw 0 = camera on the -y side looking +y. target sits at the picture centre."""
        t=V(target); a=math.radians(yaw); e=math.radians(elev); p=t+V((sin(a)*cos(e),-cos(a)*cos(e),sin(e)))*dist
        q=(t-p).to_track_quat("-Z","Y").to_matrix().to_4x4(); s.cam.matrix_basis=T(*p)@q@R(roll,"Z")@T(shake[0],shake[1],0); s.cam.data.angle=math.radians(fov)
def setup(scale=1.,samples=8):
    r=SC.render; r.engine="CYCLES"; r.resolution_x=1080; r.resolution_y=1920; r.resolution_percentage=int(scale*100); r.use_persistent_data=True; r.image_settings.file_format="PNG"; r.image_settings.color_mode="RGB"; r.image_settings.compression=20
    c=SC.cycles; c.samples=samples; c.max_bounces=2; c.diffuse_bounces=1; c.glossy_bounces=1; c.use_adaptive_sampling=False; c.caustics_reflective=c.caustics_refractive=False; c.seed=7
    c.use_denoising=True; c.denoiser="OPENIMAGEDENOISE"; c.denoising_quality="FAST"; c.denoising_prefilter="FAST"; SC.view_settings.view_transform="Standard"; SC.view_settings.look="None"

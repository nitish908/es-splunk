import bpy, sys, math, random, time
from mathutils import Vector, noise
pct=int(sys.argv[1]); spp=int(sys.argv[2]); out=sys.argv[3]
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; col=sc.collection; random.seed(4)
def clay(name,rgb,sss=.18,rough=.52,pr=1.0,bump=1.0):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links; b=next(n for n in N if n.type=="BSDF_PRINCIPLED")
    b.inputs["Roughness"].default_value=rough; b.inputs["Subsurface Weight"].default_value=sss; b.inputs["Subsurface Radius"].default_value=(1,.45,.25); b.inputs["Subsurface Scale"].default_value=.05
    tc=N.new("ShaderNodeTexCoord"); co=tc.outputs["Object"]
    def mth(op,a,bv=None,c=None):
        n=N.new("ShaderNodeMath"); n.operation=op
        for i,v in enumerate((a,bv,c)):
            if v is None: continue
            if isinstance(v,(int,float)): n.inputs[i].default_value=v
            else: L.new(v,n.inputs[i])
        return n.outputs[0]
    def nz(s,d=4):
        n=N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value=s; n.inputs["Detail"].default_value=d; L.new(co,n.inputs["Vector"]); return n.outputs[0]
    v=N.new("ShaderNodeTexVoronoi"); v.inputs["Scale"].default_value=3.2; L.new(co,v.inputs["Vector"]); d=v.outputs["Distance"]; sep=N.new("ShaderNodeSeparateColor"); L.new(v.outputs["Color"],sep.inputs[0])
    wob=mth("MULTIPLY_ADD",nz(5,2),.10,d); ring=mth("SINE",mth("MULTIPLY",wob,190)); mask=mth("MULTIPLY",mth("SMOOTH_MIN",mth("MAXIMUM",mth("SUBTRACT",.42,d),0),.2,.05),mth("GREATER_THAN",sep.outputs[0],.45))
    h=mth("ADD",mth("ADD",mth("MULTIPLY",nz(2.2,3),.55),mth("MULTIPLY",nz(14,5),.10)),mth("MULTIPLY",mth("MULTIPLY",ring,mask),.20*pr))
    bp=N.new("ShaderNodeBump"); bp.inputs["Strength"].default_value=.55*bump; bp.inputs["Distance"].default_value=.06; L.new(h,bp.inputs["Height"]); L.new(bp.outputs[0],b.inputs["Normal"])
    mx=N.new("ShaderNodeMix"); mx.data_type="RGBA"; mx.inputs[6].default_value=(*[c*.72 for c in rgb],1); mx.inputs[7].default_value=(*[min(1,c*1.18) for c in rgb],1); L.new(nz(3.5,4),mx.inputs[0]); L.new(mx.outputs[2],b.inputs["Base Color"]); return m
def emit(name,rgb,s):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=next(n for n in m.node_tree.nodes if n.type=="BSDF_PRINCIPLED"); b.inputs["Emission Color"].default_value=(*rgb,1); b.inputs["Emission Strength"].default_value=s; b.inputs["Base Color"].default_value=(0,0,0,1); return m
SKIN=clay("skin",(.50,.23,.11),.3,.45,.7); KH=clay("khaki",(.62,.50,.27)); SH=clay("short",(.30,.22,.12)); BOOT=clay("boot",(.13,.06,.03),.05,.4); HAT=clay("hat",(.72,.60,.36)); BAND=clay("band",(.55,.07,.04)); HAIR=clay("hair",(.03,.018,.012),.02,.5)
WHITE=clay("white",(.85,.84,.80),.1,.25,0,.25); BLACK=clay("black",(.008,.008,.01),0,.12,0,0); LIP=clay("lip",(.36,.07,.05)); ROCK=clay("rock",(.55,.33,.15),.06,.75,.8,1.5); SAND=clay("sand",(.68,.46,.22),.04,.85,.3,1.2); WOOD=clay("wood",(.16,.075,.03),0,.7); BAG=clay("bag",(.27,.11,.045))
def fin(o,m,sub=2,lump=.0,sd=0):
    o.data.materials.append(m)
    if lump:
        for v in o.data.vertices: v.co+=v.normal*noise.fractal(v.co*2.2+Vector((sd,sd*.7,0)),1,2,3)*lump
    if hasattr(o.data,"polygons"):
        for p in o.data.polygons: p.use_smooth=True
    if sub: s=o.modifiers.new("s","SUBSURF"); s.levels=s.render_levels=sub
    return o
def ball(p,r,m,s=(1,1,1),rot=(0,0,0),lump=.012,seg=24):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2,radius=r,location=p,rotation=rot); o=bpy.context.object; o.scale=s; return fin(o,m,1,lump*r*4,p[0]*9+p[2]*5)
def tube(pts,rs,m):
    cu=bpy.data.curves.new("t","CURVE"); cu.dimensions="3D"; cu.bevel_depth=1; cu.bevel_resolution=8; cu.use_fill_caps=True; sp=cu.splines.new("NURBS"); sp.points.add(len(pts)-1); sp.use_endpoint_u=True; sp.order_u=3
    for q,p,r in zip(sp.points,pts,rs): q.co=(*p,1); q.radius=r
    o=bpy.data.objects.new("t",cu); col.objects.link(o); cu.materials.append(m); return o
def lathe(prof,m,loc,rot=(0,0,0),seg=48,lump=.01):
    vs=[(r*math.cos(a*2*math.pi/seg),r*math.sin(a*2*math.pi/seg),z) for r,z in prof for a in range(seg)]; n=len(prof)
    fs=[(i*seg+a,i*seg+(a+1)%seg,(i+1)*seg+(a+1)%seg,(i+1)*seg+a) for i in range(n-1) for a in range(seg)]
    me=bpy.data.meshes.new("l"); me.from_pydata(vs,[],fs); me.update(); o=bpy.data.objects.new("l",me); o.location=loc; o.rotation_euler=rot; col.objects.link(o); return fin(o,m,1,lump,loc[2])
# ---- explorer: camera looks along +y, he faces the camera (-y)
tw=.12
tube([(-.17,.02,.98),(-.20,-.10,.58),(-.23,.10,.12)],[.135,.115,.10],SKIN); tube([(.17,.02,.98),(.21,-.20,.60),(.20,-.16,.12)],[.135,.115,.10],SKIN)
for x,y in ((-.24,.03),(.21,-.24)): ball((x,y,.09),.15,BOOT,(.92,1.5,.68)); tube([(x-.12,y+.05,.24),(x,y-.06,.25),(x+.12,y+.05,.24)],[.05,.055,.05],BOOT)
for s in (-1,1): lathe([(.001,.0),(.17,.0),(.19,.03),(.175,.30),(.15,.34),(.001,.34)],SH,(s*.155,-.03,.70),(.1*s,.06*s,0),32,.012)
lathe([(.001,.92),(.30,.94),(.335,1.02),(.325,1.18),(.31,1.36),(.27,1.52),(.17,1.60),(.001,1.62)],KH,(0,0,0),(0,0,.2),48,.022)
lathe([(.32,1.0),(.355,1.0),(.355,1.07),(.32,1.07)],BOOT,(0,0,0),lump=.004); ball((0,-.355,1.035),.05,HAT,(1.1,.4,.9))
for z in (1.18,1.30,1.42): ball((.0,-.325+.02*(z-1.18)*5,z),.022,BOOT,(1,.5,1))
ST=[]
for i in range(11):
    k=i/10; x=-.17+.49*k; z=1.555-.50*k; r=.335 if z<1.2 else .335-(z-1.2)*.20 if z<1.4 else .295-(z-1.4)*.42; ST.append((x,-math.sqrt(max(.0004,r*r-x*x))-.012,z))
tube(ST,[.030]*11,BAG); ball((.36,.02,.93),.17,BAG,(.62,1,.85))
for s in (-1,1): tube([(s*.05,-.16,1.60),(s*.13,-.25,1.54),(s*.10,-.31,1.44)],[.03,.055,.012],KH)
tube([(0,0,1.56),(0,-.01,1.72)],[.10,.095],SKIN)
hd=(0,-.03,1.93); ball(hd,.265,SKIN,(.94,.93,1.08),lump=.006,seg=36)
for s in (-1,1):
    ball((s*.255,0,1.90),.062,SKIN,(.5,.8,1.1)); ex=s*.098; ball((ex,-.232,1.965),.074,WHITE,(1,.62,1.12),lump=0,seg=32); ball((ex-.012,-.276,1.968),.036,BLACK,(1,.42,1.05),lump=0,seg=24); ball((ex-.022,-.294,1.985),.010,WHITE,lump=0,seg=12)
    tube([(ex-s*.075,-.270,2.055+.02),(ex,-.292,2.082),(ex+s*.08,-.245,2.062)],[.016,.026,.014],HAIR)
ball((0,-.315,1.885),.055,SKIN,(.95,1.05,.95),lump=.01); ball((.0,-.262,1.783),.05,BLACK,(1.05,.4,.72),lump=0); ball((0,-.268,1.760),.028,LIP,(1.2,.5,.5),lump=0)
tube([(-.062,-.262,1.80),(0,-.292,1.822),(.062,-.262,1.80)],[.010,.017,.010],SKIN); tube([(-.055,-.262,1.765),(0,-.288,1.732),(.055,-.262,1.765)],[.010,.018,.010],SKIN)
ball((0,.05,1.96),.262,HAIR,(1.0,.92,1.0),lump=.02)
lathe([(.245,.0),(.50,-.045),(.53,-.03),(.51,-.005),(.27,.045),(.262,.14),(.225,.225),(.12,.262),(.001,.262)],HAT,(0,.0,2.09),(-.14,.05,0),64,.012); lathe([(.268,.035),(.284,.04),(.280,.09),(.264,.092)],BAND,(0,.0,2.09),(-.14,.05,0),64,.003)
def hand(p,d,fist=False):
    ball(p,.085,SKIN,(1,.8,1.1))
    for i in range(4):
        a=(i-1.5)*.043
        if fist: tube([(p[0]-.05,p[1]-.05,p[2]+a),(p[0]+.015,p[1]-.105,p[2]+a),(p[0]+.07,p[1]-.05,p[2]+a)],[.024,.027,.022],SKIN)
        else: tube([(p[0]+a*.9,p[1]-.02,p[2]+.04),(p[0]+a*1.35,p[1]-.05,p[2]+.13),(p[0]+a*1.55,p[1]-.035,p[2]+.20-abs(i-1.5)*.022)],[.027,.026,.018],SKIN)
H=(.52,-.30,1.80)
tube([(.27,0,1.48),(.42,.0,1.38)],[.105,.115],KH); tube([(.36,.0,1.42),(.60,-.08,1.36),(.56,-.24,1.60),(.53,-.29,1.76)],[.078,.074,.066,.058],SKIN); hand(H,1,True)
G=(-.60,-.22,1.62)
tube([(-.27,0,1.48),(-.42,.0,1.40)],[.105,.115],KH); tube([(-.36,.0,1.42),(-.62,-.06,1.24),(-.63,-.18,1.42),(-.60,-.21,1.55)],[.078,.074,.066,.058],SKIN); hand(G,-1)
tube([(.52,-.30,1.50),(.53,-.32,2.10)],[.028,.042],WOOD); ball((.53,-.32,2.13),.075,BAG,(1,1,.9),lump=.05)
def flame(p,s,m,k):
    o=lathe([(.001,0),(.055*s,.02*s),(.085*s,.10*s),(.07*s,.20*s),(.035*s,.31*s),(.001,.42*s)],m,p,(.06,.1,k),24,.012); o.visible_shadow=False
flame((.53,-.32,2.14),1.0,emit("f1",(1,.20,.02),9),0); flame((.535,-.375,2.15),.62,emit("f2",(1,.62,.14),26),1)
# ---- tunnel of hand-pressed rocks
def rock(p,r,sd):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5,radius=r,location=p); o=bpy.context.object; o.scale=(random.uniform(.85,1.1),random.uniform(.9,1.2),random.uniform(.8,1.05)); o.data.materials.append(ROCK)
    for v in o.data.vertices:
        q=v.co/r; v.co+=v.normal*r*(.26*noise.fractal(q*1.1+Vector((sd,0,sd)),1,2,3)+.10*noise.fractal(q*3.2+Vector((0,sd,0)),1,2,4))
    for f in o.data.polygons: f.use_smooth=True
sd=0
for k in range(7):
    y=-1.5+k*1.0
    for s in (-1,1):
        for j in range(5): sd+=1.7; r=random.uniform(.62,.80); rock((s*(1.02+r*.55+random.uniform(-.05,.1)-(.10 if j>2 else 0)),y+random.uniform(-.25,.25),.25+j*.74),r,sd)
    for x in (-.55,.45): sd+=2.1; rock((x,y+.3,3.5+random.uniform(-.08,.12)),.72,sd)
bpy.ops.mesh.primitive_grid_add(x_subdivisions=220,y_subdivisions=220,size=14,location=(0,2,0)); g=bpy.context.object; g.data.materials.append(SAND)
for v in g.data.vertices: v.co.z+=.10*noise.fractal(v.co*.9,1,2,4)*(0.35+min(1,abs(v.co.x)))-.02
for f in g.data.polygons: f.use_smooth=True
for i in range(34): ball((random.uniform(-.95,.95),random.uniform(-1.6,2.5),.02),random.uniform(.025,.075),ROCK,(1,1.1,.7),lump=.06,seg=12)
# ---- light: torch, daylight behind, soft fill
def light(kind,p,e,c,size=.1,rot=None):
    d=bpy.data.lights.new("l",kind); d.energy=e; d.color=c; o=bpy.data.objects.new("l",d); o.location=p; col.objects.link(o)
    if kind=="AREA": d.size=size; o.rotation_euler=rot
    else: d.shadow_soft_size=size
light("POINT",(.50,-.66,2.40),50,(1,.50,.18),.13); light("AREA",(0,7.5,2.4),700,(.50,.78,1),3.2,(math.radians(-90),0,0)); light("AREA",(-1.5,-4.4,3.0),30,(.72,.82,1),2.4,(math.radians(66),0,math.radians(-17)))
w=bpy.data.worlds.new("w"); sc.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=="BACKGROUND"); bg.inputs[0].default_value=(.30,.62,1,1); bg.inputs[1].default_value=.16
cd=bpy.data.cameras.new("c"); cam=bpy.data.objects.new("c",cd); col.objects.link(cam); sc.camera=cam; cam.location=(-.22,-5.2,1.62); t=Vector((.0,0,1.32)); cam.rotation_euler=(t-cam.location).to_track_quat("-Z","Y").to_euler(); cd.lens=50; cd.sensor_fit="VERTICAL"; cd.sensor_height=36; cd.dof.use_dof=True; cd.dof.focus_distance=4.92; cd.dof.aperture_fstop=.75
sc.render.engine="CYCLES"; c=sc.cycles; c.device="CPU"; c.samples=spp; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.use_denoising=True; c.max_bounces=6; c.sample_clamp_indirect=6
sc.render.resolution_x=1080; sc.render.resolution_y=1920; sc.render.resolution_percentage=pct; sc.view_settings.view_transform="AgX"
try: sc.view_settings.look="AgX - Medium High Contrast"
except Exception as e: print(e)
sc.view_settings.exposure=.25; sc.render.image_settings.file_format="PNG"; sc.render.filepath=out; a=time.time(); bpy.ops.render.render(write_still=True); print("RENDER SECONDS",round(time.time()-a,1))

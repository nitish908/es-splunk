import sys, json, shutil, subprocess, os
sys.path.insert(0,"/tmp/claude-0/s/751393510594/scratchpad/vid")
import engine as E
E.SPEC=E.load_spec("/tmp/claude-0/s/751393510594/scratchpad/vid/specs/wifi.py"); E.ORI="p"; E.WORK=E.SCRATCH+"vid/out/short_wifi"; E.W,E.H,E.OW,E.OH=720,1280,1080,1920
E.prepare(); ST,DD,TOT=E.STARTS,E.D,E.TOTAL
P="/tmp/claude-0/s/751393510594/scratchpad/hf/wifi-hf/"; A=P+"assets/"; os.makedirs(A,exist_ok=True)
SP="/home/user/es-splunk/stickman-assets/"
poses={"think":"sheet2_actions/sheet2_01_thinking_question.png","idea":"sheet2_actions/sheet2_18_idea_lightbulb.png","point":"sheet2_actions/sheet2_19_pointing.png","wave":"sheet2_actions/sheet2_20_waving.png","thumb":"sheet2_actions/sheet2_00_thumbs_up.png","jump":"sheet2_actions/sheet2_02_jump_joy.png","shrug":"sheet1_basic/sheet1_09_confused_shrug.png","laptop":"sheet2_actions/sheet2_07_laptop_desk.png"}
for k,v in poses.items(): shutil.copy(SP+v,A+k+".png")
# voice track: concatenate the per-scene voice at their start times (no music)
def sh(*a): subprocess.run(["ffmpeg","-y","-loglevel","error",*a],check=True)
inp=[];fl=[]
for i in range(len(ST)):
    inp+=["-i",f"{E.WORK}/audio/n{i}.mp3"]; ms=int((ST[i]+0.15)*1000); fl.append(f"[{i}:a]adelay={ms}|{ms}[v{i}]")
fl.append("".join(f"[v{i}]" for i in range(len(ST)))+f"amix=inputs={len(ST)}:normalize=0,apad=whole_dur={TOT}[a]")
sh(*inp,"-filter_complex",";".join(fl),"-map","[a]","-t",str(TOT),A+"voice.mp3")
sh("-i",E.WORK+"/music.wav","-t",str(TOT),A+"music.mp3")
SVG={
"phone":'<svg viewBox="0 0 60 110"><rect x="4" y="4" width="52" height="102" rx="10" fill="#fff" stroke="#1e1f24" stroke-width="5"/><rect x="12" y="16" width="36" height="70" rx="3" fill="#dfe6ee"/><circle cx="30" cy="96" r="4" fill="#1e1f24"/></svg>',
"router":'<svg viewBox="0 0 220 120"><line x1="50" y1="60" x2="30" y2="8" stroke="#1e1f24" stroke-width="6" stroke-linecap="round"/><line x1="170" y1="60" x2="190" y2="8" stroke="#1e1f24" stroke-width="6" stroke-linecap="round"/><rect x="8" y="58" width="204" height="52" rx="12" fill="#fff" stroke="#1e1f24" stroke-width="6"/><circle cx="50" cy="84" r="7" fill="#de3458"/><circle cx="80" cy="84" r="7" fill="#1e1f24"/><circle cx="110" cy="84" r="7" fill="#1e1f24"/></svg>',
"globe":'<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="#fff" stroke="#1e1f24" stroke-width="6"/><ellipse cx="60" cy="60" rx="22" ry="52" fill="none" stroke="#1e1f24" stroke-width="5"/><line x1="8" y1="60" x2="112" y2="60" stroke="#1e1f24" stroke-width="5"/><line x1="16" y1="34" x2="104" y2="34" stroke="#1e1f24" stroke-width="4"/><line x1="16" y1="86" x2="104" y2="86" stroke="#1e1f24" stroke-width="4"/></svg>',
"waves":'<svg viewBox="0 0 160 200" fill="none" stroke="#de3458" stroke-width="10" stroke-linecap="round"><path class="w1" d="M40 70 Q60 100 40 130"/><path class="w2" d="M70 50 Q105 100 70 150"/><path class="w3" d="M100 30 Q150 100 100 170"/></svg>',
}
scenes=[
 dict(title="How does WiFi work?",items=[("phone",160,760,120,220,0.3),("router",560,720,360,200,0.5),("q",470,520,0,0,1.2)],ch=("think",120,1470,760),mid=None),
 dict(title="It's just radio",items=[("phone",90,720,120,220,0.2),("waves",250,690,150,190,0.8),("router",640,760,330,180,0.4)],ch=("idea",380,1470,560),lab=("radio waves",540,560)),
 dict(title="The router listens",items=[("router",90,760,330,180,0.2),("waves",610,690,150,190,0.8),("phone",860,720,120,220,0.2)],ch=("thumb",380,1470,560),lab=("back into data",540,560)),
 dict(title="Next: the cable",items=[("router",90,720,330,180,0.2),("globe",800,690,200,200,0.4)],ch=("laptop",300,1470,430),lab=("cable",540,610),cable=True),
 dict(title="And back again",items=[("globe",90,690,200,200,0.2),("router",640,720,330,180,0.4)],ch=("wave",380,1470,560),lab=("0.3 s",540,540),big=True),
 dict(title="Distance matters",items=[],ch=("shrug",380,1470,430),bars=True),
 dict(title="",items=[],ch=("jump",380,1470,620),end=True),
]
html=[]; tw=[]
def add(s): html.append(s)
for i,sc in enumerate(scenes):
    t0=ST[i]; d=DD[i]; sid=f"s{i}"
    add(f'<div id="{sid}" class="clip scene" data-start="{t0:.3f}" data-duration="{d:.3f}" data-track-index="1">')
    if sc["title"]: add(f'<h1 id="{sid}-title">{sc["title"]}</h1>'); tw.append(f'tl.fromTo("#{sid}-title",{{y:-60,opacity:0}},{{y:0,opacity:1,duration:0.5,ease:"back.out(1.8)"}},{t0+0.05:.3f});')
    for k,(kind,x,y,w,h,delay) in enumerate(sc["items"]):
        iid=f"{sid}-i{k}"
        if kind=="q": add(f'<div id="{iid}" class="q" style="left:{x}px;top:{y}px">?</div>'); tw.append(f'tl.fromTo("#{iid}",{{scale:0,opacity:0}},{{scale:1,opacity:1,duration:0.5,ease:"back.out(2.5)"}},{t0+delay:.3f});'); continue
        add(f'<div id="{iid}" class="ic" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px">{SVG[kind]}</div>')
        tw.append(f'tl.fromTo("#{iid}",{{y:80,opacity:0}},{{y:0,opacity:1,duration:0.55,ease:"power3.out"}},{t0+delay:.3f});')
        if kind=="waves":
            for n in (1,2,3): tw.append(f'tl.fromTo("#{iid} .w{n}",{{opacity:0.15}},{{opacity:1,duration:0.35,repeat:{int(d/0.7)},yoyo:true,ease:"sine.inOut"}},{t0+delay+0.12*n:.3f});')
    if sc.get("cable"):
        add(f'<div id="{sid}-cable" class="cable"></div><div id="{sid}-pkt" class="pkt">GET</div>')
        tw.append(f'tl.fromTo("#{sid}-pkt",{{x:0,opacity:1}},{{x:420,duration:{max(1.2,d*0.6):.2f},ease:"power1.inOut"}},{t0+0.5:.3f});')
    if sc.get("lab"):
        add(f'<div id="{sid}-lab" class="lab{" big" if sc.get("big") else ""}" style="top:{sc["lab"][2]}px">{sc["lab"][0]}</div>')
        tw.append(f'tl.fromTo("#{sid}-lab",{{opacity:0,scale:0.6}},{{opacity:1,scale:1,duration:0.45,ease:"back.out(2)"}},{t0+0.9:.3f});')
    if sc.get("bars"):
        for k,(lab,p,col) in enumerate((("Next to the router",1.0,"#de3458"),("Two rooms away",0.5,"#34363c"),("Far away",0.15,"#9a9ca6"))):
            yy=420+k*170
            add(f'<div class="bl" style="top:{yy-62}px">{lab}</div><div class="bar" style="top:{yy}px"><div id="{sid}-b{k}" class="fill" style="background:{col};width:{int(740*p)}px"></div></div>')
            tw.append(f'tl.fromTo("#{sid}-b{k}",{{scaleX:0,transformOrigin:"left center"}},{{scaleX:1,duration:0.8,ease:"power2.out"}},{t0+0.3+k*0.3:.3f});')
    if sc.get("end"):
        add(f'<div id="{sid}-e1" class="big1">WiFi =</div><div id="{sid}-e2" class="big2">invisible radio</div>')
        tw.append(f'tl.fromTo("#{sid}-e1",{{opacity:0,y:60}},{{opacity:1,y:0,duration:0.5,ease:"power3.out"}},{t0+0.2:.3f});tl.fromTo("#{sid}-e2",{{opacity:0,y:60}},{{opacity:1,y:0,duration:0.5,ease:"power3.out"}},{t0+0.5:.3f});')
    pose,cx,base,hh=sc["ch"]
    add(f'<img id="{sid}-ch" class="ch" src="assets/{pose}.png" style="height:{hh}px;left:{cx}px;top:{base-hh}px"/>')
    side=-900 if cx<540 else 900
    tw.append(f'tl.fromTo("#{sid}-ch",{{x:{side},rotation:{-10 if side<0 else 10}}},{{x:0,rotation:0,duration:0.7,ease:"power3.out"}},{t0+0.1:.3f});tl.to("#{sid}-ch",{{y:-14,duration:0.5,repeat:{int(d/1.0)},yoyo:true,ease:"sine.inOut"}},{t0+0.9:.3f});')
    add('</div>')
# captions with word-by-word highlight
for ci,(si,a,b,txt) in enumerate(E.CAPS):
    wl=txt.split(); tb=json.load(open(f"{E.WORK}/audio/tb{si}.json"))
    # map words to boundary times by order within the scene chunk
    first=[c for c in E.CAPS if c[0]==si].index((si,a,b,txt)); skip=sum(len(c[3].split()) for c in E.CAPS if c[0]==si)  # not used
    prior=sum(len(c[3].split()) for c in E.CAPS[:ci] if c[0]==si)
    spans="".join(f'<span id="c{ci}w{k}">{w}</span> ' for k,w in enumerate(wl))
    nxt=[c[1] for c in E.CAPS[ci+1:ci+2] if c[0]==si]; end=min(b,nxt[0]-0.02) if nxt else b
    add(f'<div id="c{ci}" class="clip cap" data-start="{a:.3f}" data-duration="{max(0.2,end-a):.3f}" data-track-index="3">{spans}</div>')
    tw.append(f'tl.fromTo("#c{ci}",{{y:30,opacity:0}},{{y:0,opacity:1,duration:0.18,ease:"power2.out"}},{a:.3f});')
    for k,w in enumerate(wl):
        idx=prior+k
        if idx<len(tb):
            tt=ST[si]+0.15+tb[idx]["t"]
            tw.append(f'tl.to("#c{ci}w{k}",{{color:"#de3458",scale:1.12,duration:0.08}},{tt:.3f});')
css="""
:root{--ink:#1e1f24;--red:#de3458}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;overflow:hidden;background:#f6f1e8;font-family:Inter,sans-serif}
#root{position:relative;width:1080px;height:1920px;background:#f6f1e8}
.scene{position:absolute;inset:0}
h1{position:absolute;top:150px;left:0;width:1080px;text-align:center;font-size:92px;font-weight:900;color:var(--ink);letter-spacing:-2px}
.ic{position:absolute}.ic svg{width:100%;height:100%}
.q{position:absolute;font-size:260px;font-weight:900;color:var(--red)}
.ch{position:absolute;transform-origin:50% 100%}
.lab{position:absolute;left:0;width:1080px;text-align:center;font-size:70px;font-weight:700;color:var(--red)}
.lab.big{font-size:240px;font-weight:900}
.cable{position:absolute;left:420px;top:780px;width:420px;height:10px;background:#34363c;border-radius:5px}
.pkt{position:absolute;left:410px;top:745px;padding:10px 24px;background:var(--red);color:#fff;font-weight:900;font-size:44px;border-radius:14px}
.bl{position:absolute;left:170px;font-size:48px;font-weight:700;color:var(--ink)}
.bar{position:absolute;left:170px;width:740px;height:64px;border:6px solid var(--ink);border-radius:14px;background:#fff;overflow:hidden}.fill{height:100%}
.big1{position:absolute;left:0;width:1080px;top:520px;text-align:center;font-size:150px;font-weight:900;color:var(--ink)}
.big2{position:absolute;left:0;width:1080px;top:700px;text-align:center;font-size:130px;font-weight:900;color:var(--red)}
.cap{position:absolute;left:90px;width:900px;top:1590px;text-align:center;font-size:62px;font-weight:900;color:#fff;background:#1e1f24;border-radius:60px;padding:30px 40px;line-height:1.2}
.cap span{display:inline-block;color:#fff;margin:0 10px}
"""
doc=f'''<!doctype html><html lang="en"><head><meta charset="UTF-8"/><meta name="viewport" content="width=1080, height=1920"/>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script><style>{css}</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{TOT:.3f}" data-width="1080" data-height="1920">
<audio id="voice" src="assets/voice.mp3" data-start="0" data-duration="{TOT:.3f}" data-track-index="5" data-volume="1"></audio>
<audio id="music" src="assets/music.mp3" data-start="0" data-duration="{TOT:.3f}" data-track-index="6" data-volume="0.5"></audio>
{chr(10).join(html)}
</div><script>const tl=gsap.timeline({{paused:true}});
{chr(10).join(tw)}
window.__timelines["main"]=tl;tl.seek(0);</script></body></html>'''
open(P+"index.html","w").write(doc); print("wrote",len(doc),"bytes; total",round(TOT,1))

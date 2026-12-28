import engine as E, json, os, re
E.SPEC=E.load_spec("specs/trojan.py"); E.ORI="p"; E.W,E.H,E.OW,E.OH=720,1280,1080,1920
E.WORK=f"{E.SCRATCH}vid/out/trojan_clay"; os.makedirs(E.WORK,exist_ok=True)
E.prepare()
LEAD=E.SPEC.get("lead",0.15); words=[]
for i,_ in enumerate(E.SPEC["scenes"]):
    tb=json.load(open(f"{E.WORK}/audio/tb{i}.json"))
    words.append([dict(w=re.sub(r"[^a-z0-9']","",b["w"].lower()),a=round(E.STARTS[i]+LEAD+b["t"],3),b=round(E.STARTS[i]+LEAD+b["t"]+b["d"],3)) for b in tb])
tl=dict(starts=E.STARTS,d=E.D,total=E.TOTAL,caps=[dict(i=c[0],a=c[1],b=c[2],t=c[3]) for c in E.CAPS],words=words)
open("/tmp/claude-0/s/751393510594/scratchpad/clay/proj/src/timeline_trojan.ts","w").write("export const TL = "+json.dumps(tl)+" as const;\n")
print([round(x,1) for x in tl["starts"]],round(tl["total"],1)); print(words[1][:6])

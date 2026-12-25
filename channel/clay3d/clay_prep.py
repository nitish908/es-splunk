import engine as E, json, os, sys
E.SPEC=E.load_spec("specs/cleopatra.py"); E.ORI="p"; E.W,E.H,E.OW,E.OH=720,1280,1080,1920
E.WORK=f"{E.SCRATCH}vid/out/cleo_clay"; os.makedirs(E.WORK,exist_ok=True)
E.prepare()
tl=dict(starts=E.STARTS,d=E.D,total=E.TOTAL,caps=[dict(i=c[0],a=c[1],b=c[2],t=c[3]) for c in E.CAPS])
open("/tmp/claude-0/s/751393510594/scratchpad/clay/proj/src/timeline.ts","w").write("export const TL = "+json.dumps(tl)+" as const;\n")
print(tl["starts"],tl["total"])

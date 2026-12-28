"""Reads probe.json from shoot.mjs and reports sudden one-frame speed changes that are not listed in `hits`."""
import json,sys,math
d=json.load(open(sys.argv[1])); F=d["frames"]; fps=d["fps"]; bad=0
for k in [k for k in F[0] if k!="t"]:
    P=[f[k] for f in F]; v=[math.dist(P[i+1],P[i])*fps for i in range(len(P)-1)]; m=max(v) or 1
    j=[(round(F[i+1]["t"],2),round(v[i+1]-v[i],3)) for i in range(len(v)-1) if abs(v[i+1]-v[i])>.25*m and abs(v[i+1]-v[i])>.05]
    j=[x for x in j if not any(-.1<=x[0]-h<=.7 for h in d["hits"])]; bad+=len(j)
    print(k,"top speed",round(m,3),"units/s; unplanned jumps:",j[:8] or "none")
sys.exit(bad>0)

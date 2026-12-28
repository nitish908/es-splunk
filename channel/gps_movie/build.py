import json
s=open("scene.html").read()
for k,f in(("__TIMING__","timing.json"),("__GEO__","geo.json"),("__RIG__","rig_plain.js")): s=s.replace(k,open(f).read())
open("techstick_gps.html","w").write(s)

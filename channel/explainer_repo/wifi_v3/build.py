import json, sys, subprocess
P="/home/user/doorlessai/explainer-video/projects/techstick-wifi2"
t=open("scene_template.html").read()
open(P+"/index.html","w").write(t.replace("__TIMING__",json.dumps(json.load(open("timing.json")))))

import json
P="/home/user/doorlessai/explainer-video/projects/stick-wifi-movie"
open(P+"/index.html","w").write(open("scene_template.html").read().replace("__TIMING__",json.dumps(json.load(open("timing.json")))))

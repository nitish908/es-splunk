import json, shutil
P="/home/user/doorlessai/explainer-video/projects/stick-ai-movie"
import os; os.makedirs(P,exist_ok=True)
shutil.copy("/home/user/es-splunk/channel/movie_style/rig.js",P+"/rig.js")
open(P+"/index.html","w").write(open("scene_template.html").read().replace("__TIMING__",json.dumps(json.load(open("timing.json")))))

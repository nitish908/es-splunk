import json,shutil,os
P="/home/user/doorlessai/explainer-video/projects/stick-hack"; os.makedirs(P,exist_ok=True)
shutil.copy("/home/user/es-splunk/channel/movie_style/rig.js",P+"/rig.js"); shutil.copy("lib.js",P); shutil.copy("shots.js",P)
open(P+"/index.html","w").write(open("scene_template.html").read().replace("__TIMING__",json.dumps(json.load(open("timing.json")))))

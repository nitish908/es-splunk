cd /tmp/claude-0/s/751393510594/scratchpad/hack; T=$(python3 -c "import json;print(round(json.load(open('timing.json'))['total']*30))"); N=4; S=$(( (T+N-1)/N )); export CHROME_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
for i in 0 1 2 3; do A=$((i*S)); B=$(( A+S>T ? T-A : S )); node --input-type=module -e "
import {renderExplainer} from '/home/user/doorlessai/explainer-video/core/render/render-video.mjs';
await renderExplainer({target:'/home/user/doorlessai/explainer-video/projects/stick-hack/index.html',aspect:'16:9',fps:30,startTime:$A/30,duration:$B/30,outMp4:'$PWD/part$i.mp4'}); process.exit(0)" > part$i.log 2>&1 & done; wait
F=1; for i in 0 1 2 3; do [ -s part$i.mp4 ] || F=0; done; [ $F = 1 ] || { echo FAILED; tail -n 5 part*.log; exit 1; }
for i in 0 1 2 3; do echo part$i $(ffprobe -v error -show_entries stream=nb_frames -of csv=p=0 part$i.mp4) $(tail -c 200 part$i.log); done; echo expected $T

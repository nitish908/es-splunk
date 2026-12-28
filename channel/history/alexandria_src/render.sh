cd /tmp/claude-0/s/751393510594/scratchpad/clay/proj; export DO_NOT_TRACK=1
python3 ../../alex/make.py && rm -rf out/alr && npx remotion bundle src/RootAlex.tsx --out-dir=out/alr --log=error
npx remotion render out/alr alex ../../alex/video.mp4 --concurrency=4 --browser-executable=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome --timeout=60000 --crf=14 > ../../alex/render.log 2>&1; tail -c 200 ../../alex/render.log; ffprobe -v error -show_entries stream=nb_frames -of csv=p=0 ../../alex/video.mp4

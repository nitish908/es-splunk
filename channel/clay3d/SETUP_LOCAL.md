# Clay video studio: local setup (Windows, macOS or Linux)

The renderer draws every frame with JavaScript math on a canvas (a software renderer, from
https://github.com/deenukhan/animation-styles, MIT licence) inside headless Chrome driven by Remotion.
**It runs on the CPU. An RTX 3050 will not speed it up**; more CPU cores and more RAM will.
Measured here on 4 cores: about 5 minutes for a 55 second video. Expect similar on a modern 6 to 8 core PC.
Disk: about 1 GB of temporary PNG frames per video (in `work/<video>/seq`, safe to delete afterwards).
RAM: 16 GB recommended; if the PC runs out of memory, add `--concurrency 3` to the build command.

## 1. Install the tools (once)
| Tool | Link | Windows one-liner (PowerShell) |
|---|---|---|
| Git | https://git-scm.com/downloads | `winget install Git.Git` |
| Python 3.10+ | https://www.python.org/downloads/ (tick "Add python.exe to PATH") | `winget install Python.Python.3.12` |
| Node.js 20+ (LTS) | https://nodejs.org/en/download | `winget install OpenJS.NodeJS.LTS` |
| ffmpeg (with ffprobe) | https://www.gyan.dev/ffmpeg/builds/ (or https://ffmpeg.org/download.html) | `winget install Gyan.FFmpeg` |
| Claude Code (optional, to make new scenes) | https://code.claude.com/docs | see the docs |

Close and reopen the terminal after installing, then check: `git --version`, `python --version`, `node -v`, `ffmpeg -version`, `ffprobe -version`.

## 2. Get the project
```
git clone https://github.com/nitish908/es-splunk
cd es-splunk
git checkout ccr-83d15da6-tugfbb      # skip this once the branch is merged into main
cd channel/clay3d/pipeline
pip install -r requirements.txt       # edge-tts (Microsoft online voices, needs internet) and numpy
```

## 3. One-time bootstrap
```
python clay_pipeline.py bootstrap
```
This clones the renderer into `~/clay-studio/animation-styles`, creates the Remotion project in `~/clay-studio/proj`,
copies our films into it and runs `npm install`. To use another folder, set `CLAY_STUDIO` first
(PowerShell: `$env:CLAY_STUDIO="D:\clay-studio"`, bash: `export CLAY_STUDIO=/data/clay-studio`).
The first render downloads headless Chrome (about 100 MB) by itself.

## 4. Make a video
```
python clay_pipeline.py list                       # cleopatra, antikythera, trojan
python clay_pipeline.py build trojan --prep-only   # voiceover + timeline + audio only (about 1 minute)
python clay_pipeline.py build trojan --frames 0-30 # render 30 frames as a test
python clay_pipeline.py build trojan               # full video -> ~/clay-studio/out/03_short_trojan_horse_clay.mp4
```
Steps inside `build`: text-to-speech for each scene (cached by text, so edits re-voice only what changed) → timeline with the
time of every word → music + voice + sound effects, normalised to about -16 LUFS → render frames at 10 per second →
encode at 30 fps and add the clay Like/Share/Subscribe screen (`channel/outros/outro_clay_2_8s_9x16.mp4`).

## 5. Make a new video (new topic)
1. Add a spec `channel/clay3d/specs/<topic>.py`: a list of scenes, each `dict(say="narration sentence(s)", els=[])`.
2. Copy `channel/clay3d/film/trojan-short.tsx` and `RootTroy.tsx` to new names, then rewrite the `stage(...)` function: each scene
   is an `if (scene === n)` block that adds 3D parts (the `human(...)` rig, `horseParts`, boxes, spheres, tubes, lathes) and a camera.
   Start motions on spoken words with `cue(sceneNumber, "word")`; overlay text is in the `Overlay` component.
3. Register the video in the `VIDEOS` table at the top of `pipeline/clay_pipeline.py`.
4. Preview single frames: `cd ~/clay-studio/proj && npx remotion still src/RootTroy.tsx troy-short out.png --frame=40`
   (docs: https://www.remotion.dev/docs/cli/still), then run the full build.
Claude Code can do steps 1 to 3 for you; see the prompt in the chat instructions.

## 6. Troubleshooting
- `ffmpeg not found`: reopen the terminal, or add the ffmpeg `bin` folder to PATH.
- Text-to-speech fails: edge-tts needs internet access to Microsoft's speech service. Run `pip install -U edge-tts`.
- Render runs out of memory or the PC freezes: use `--concurrency 2` or `3`.
- Remotion cannot download Chrome behind a proxy or firewall: install Chrome and set `REMOTION_BROWSER_EXECUTABLE` to its path.
- Frames look different from the samples: make sure `bootstrap` used the repo above and you did not edit `animation-styles/src/styles/3d/mesh.ts`.

## Licences and rules
- Renderer: `deenukhan/animation-styles`, MIT licence (credit the author in your repo; keep its LICENSE file, which the bootstrap copies).
- Voices: Microsoft Edge online text-to-speech through the `edge-tts` package. Check Microsoft's terms and YouTube's synthetic-content disclosure rules before monetising.
- Do not put real brands, logos or real people's likenesses in scenes.

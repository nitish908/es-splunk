# Colossus of Rhodes: Blender (Python) clay kit
New look for Clay Antiquity: real 3D with soft shadows, made in Blender through its Python library.

    uv venv -p 3.13 v && uv pip install -p v/bin/python bpy==5.3.1 pillow
    v/bin/python film.py frames 1 4 0-1084        # outdir, scale, samples, frame range (stopped renders continue)
    v/bin/python film.py preview .22 3 0-1084:2   # fast small preview

- `kit.py`: clay people, bronze giant, ships, siege tower, camels, sky, camera. No keyframes: every frame is a function of time.
- `film.py`: 14 shots, timed to the words in `timing.json`.
- `overlay.py`: captions, labels, buttons (Pillow). `tts.py`, `mkev.py`, `mix.py`: voice, sound cues, mix.
- Blender is GPL; the video made with it belongs to the channel.

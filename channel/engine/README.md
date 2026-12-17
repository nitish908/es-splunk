# Video engine

`video_engine.py` turns a scene script in `specs/` into a finished video: voiceover (`tts.py`, Microsoft Edge
neural voice), hand-drawn animation using the stickman poses in `../../stickman-assets`, captions, music, sound
effects, and the subscribe outro from `../outros`.

Run: `python3 video_engine.py specs/api.py` (needs Python with Pillow, ffmpeg, and the `edge-tts` package).
Paths at the top of the file point to this session's folders; edit `ASSETS`, `OUTRO` and `SCRATCH` when you move it.
`tts.py` needs the proxy certificate workaround only inside the Claude cloud sandbox.

A spec has `ori` ("p" = 9:16 Short, "l" = 16:9 long) and a list of scenes. Each scene has the words to say (`say`),
an optional `title`, and `els`, the elements to draw (character poses, icons, boxes, packets, bars, text).

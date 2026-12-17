# Video engine

`video_engine.py` turns a scene script in `specs/` into a finished video: voiceover (`tts.py`, Microsoft Edge
neural voice), hand-drawn animation using the stickman poses in `../../stickman-assets`, captions, music, sound
effects, and the subscribe outro from `../outros`.

Run: `python3 video_engine.py specs/api.py` (needs Python with Pillow, ffmpeg, and the `edge-tts` package).
Paths at the top of the file point to this session's folders; edit `ASSETS`, `OUTRO` and `SCRATCH` when you move it.
`tts.py` needs the proxy certificate workaround only inside the Claude cloud sandbox.

A spec has `ori` ("p" = 9:16 Short, "l" = 16:9 long) and a list of scenes. Each scene has the words to say (`say`),
an optional `title`, and `els`, the elements to draw (character poses, icons, boxes, packets, bars, text).

## Character motion (v2)
Characters are single poses cut from the asset sheets, animated like this:
- **Run-in:** each character runs in from the nearest side using the running pose, then switches to its scene pose.
- **Head and body:** the head is separated from the body automatically and nods and tilts, while the body breathes, sways and squashes.
- **Gestures:** poses change during a scene (for example thinking, then lightbulb, then pointing; see `ALT` in `video_engine.py`). Set `gesture=False` on a character to keep one pose, e.g. when it holds a sign with text on it.
- **Hop:** cheering poses hop (see `HOP`), and any character can hop with `hop=True`.
- **Hand-drawn wobble:** a small jitter is redrawn 8 times a second.
- Options per character element: `enter="pop"` (no run-in), `poses=[...]` with `rate=` (frames per second) for fast loops, `period=` (seconds per pose), `sway=` (motion strength), `head=` (head tilt strength, default 1.0; the tilt is about 2 degrees).

## Backgrounds
Set `bg="..."` in a spec to change the whole video's background: `plain` (default), `cream`, `graph`, `bluegrid`, `dots`, `gradient`, `mint`, `room`, `livingroom`, `restaurant`, `library`, or `netroom`
(an ink-style study room with window, shelf, clock and plant; the floor starts at y=640, so keep character feet below that line).
Week 1 uses `room` (ChatGPT), `netroom` (webpage, 16:9), `livingroom` (WiFi), `restaurant` (API) and `library` (hallucinations). Backgrounds are set per video.

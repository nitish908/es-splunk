# TechStick house style: movie (use for all new TechStick videos)
Chosen by the channel owner on 22 Dec 2026. Reference video: `../wifi_movie/wifi_movie_short.mp4`, source: `../wifi_movie/scene_template.html`.

## Look
- Character: `rig.js` only (big white head, thick black body, jointed limbs). Never redraw or swap the character.
- Set: warm room, night windows, lamps, film-style vignette. Background can change with the topic.
- Black film bars during story action; "TECHSTICK" chip on top.
- Headline on a dark rounded panel; phrase captions at the bottom, gold key words, synced word by word.

## Story shape (35-40 s, 9:16, 1080x1920)
1. Hook: a problem the character has, in the first second ("VIDEO FROZE?").
2. Explanation drawn inside the room, with labels (e.g. wireless vs cable).
3. Physical comedy with full-body motion (run, jump, climb, fall).
4. Payoff: the problem is solved on screen.
5. Like / Share / Subscribe card inside the scene.

## Rules from the owner's feedback
- Script: open with a true, surprising story and end on a punchline. A plain explanation was rejected as "not good" (23 Dec 2026). Check the facts against a source first.
- Everything important stays fully inside the frame; no text overlapping pictures or other text.
- Keep head movement small; move the whole body.
- Keep technical claims accurate and beginner friendly.
- Voice: `en-US-AndrewMultilingualNeural` at normal speed, then `atempo=1.12` (the pyramid videos' voice). Chosen by the owner on 23 Dec 2026; they found `en-US-GuyNeural` robotic. Do not set a speed in the voice service: it often refuses. Write lines the way people talk. Music low under the voice, about -14 LUFS.
- Every video ships with a thumbnail, title, description, tags and pinned comment.

## Build
`tts.py` (voice and timing) -> `build.py` (writes the page into a clone of github.com/doorlessai/explainer-video) ->
`core/audio/mix_master.py` -> `core/render/render-video.mjs`. Check sample frames before delivering.

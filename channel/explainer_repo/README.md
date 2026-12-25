# Videos built with doorlessai/explainer-video (MIT)
Engine: https://github.com/doorlessai/explainer-video (clone it, `npm install`).
`wifi/scene_template.html` is the scene (replace `__TIMING__` with `timing.json`, put it under `<engine>/projects/techstick-wifi/index.html`),
`tts.py` makes the voice (edge-tts), `events.json` are the sound cues. Audio: `core/audio/mix_master.py`; render: `core/render/render-video.mjs`; then append `outros/outro_3s_9x16.mp4`.

Character: always use the sprites from stickman-assets (same TechStick character in every video). Copy them to <engine>/projects/techstick-wifi/assets/.

## wifi_v3 (current WiFi video)
`wifi_v3/` replaces `wifi/`: run `tts.py` (voice placed at storyboard times), `build.py` (writes `<engine>/projects/techstick-wifi2/index.html`; copy `assets/` there),
mix with `core/audio/mix_master.py --bgm minimal_pad --bgm-gain 0.15 --events-json events.json`, render with `core/render/render-video.mjs`. The subscribe screen is part of the scene.

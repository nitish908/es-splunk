# Human-sounding narrator (runs on a normal CPU, free)
Model: Chatterbox Turbo (Resemble AI, MIT licence). The male tone comes from `ref_puck.wav`, a synthetic voice made with Kokoro (`am_puck`, Apache 2.0). No real person is copied.
1. `lines.json`: one line per scene, written the way people talk. `[chuckle]` and similar tags work.
2. `cb2.py puck`: makes the recordings (Python 3.11, `chatterbox-tts`), about 3 seconds of work per second of speech.
3. `align.py t_puck`: finds word times with faster-whisper and writes `voice.wav` and `timing.json` for the video.
Always transcribe the result: check that no word is missing or changed.

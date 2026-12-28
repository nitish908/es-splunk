# Short 8 sources (paper pop-up style)
`geese/` is the three.js world (cast.js = puppets, scene.js = sets, shots, word-timed action; harness.js from the papercraft skill, MIT).
To run: serve a folder that holds `geese/`, the skill's `assets/lib` as `lib/`, and three.js 0.187 as `three/`. Then `grab.cjs` renders frames, `mkfx.py` + `mix.py` make the sound, `comp.py` adds captions and encodes. Paths in the scripts point at the session's scratch folder.

# Claymation 3D look (pilot)
Built on `deenukhan/animation-styles` (MIT, Remotion, style 62 Claymation renderer). `cleo-clay.tsx` is a custom film:
clay Cleopatra (sun-disc and horns crown, gold collar, ankh, linen sheath), pyramid workers in kilts, pyramids, moon, palm.
To render: copy into a project made with that repo's `new-project.mjs`, register `RootMini.tsx`, run
`npx remotion render src/RootMini.tsx cleo-clay out.mp4`. Only needs Chromium; Google Fonts are not required.

## Rig v2 (Trojan Horse Short, `trojan/`)
Humanoids with walking legs, elbows, eyes that look, blinks, brows and mouths; props: horse, Troy walls and gates, ships, fire.
Actions are tied to spoken words: `timeline_trojan.ts` holds each word's start time (made by `clay_prep_trojan.py`) and the scene code calls
`cue(scene, "word")` to start motions on that word (the horse rises on "giant", the gates swing open on "opened").

# Stickman asset library

One consistent character (round white head, black ink body) in **140 separate poses**, cut from three
generated sheets. Every pose is a transparent PNG, tightly cropped.

| Folder | Poses | Contents |
|---|---|---|
| `sheet1_basic/` | 21 | Named poses: thumbs up, thinking, jumping, reading, laptop, holding a sign, selfie, running… |
| `sheet2_actions/` | 35 | Named poses: angry, crying, shocked, idea, pointing, waving, guitar, chef, trophy, sleeping… |
| `sheet3_poses/` | 84 | Numbered everyday and expressive poses, many with small props (hearts, music notes, gift, ball) |
| `originals/` | 3 + 3 | The three source sheets, and numbered copies showing which index is which |
| `contact_*.png` | 3 | Browse these first: every pose with its file name underneath |
| `manifest.json` | – | Machine-readable list: file, sheet, index, name, width, height |
| `tools/cut_sheets.py` | – | The script used to cut the sheets (re-run it if you add a new sheet) |

## File naming
`sheetN_<index>_<name>.png`, for example `sheet2_20_waving.png`. Sheet 3 has no names, only `sheet3_<index>.png`;
use `contact_sheet3_poses.png` to find a pose.

## Important notes
- **The bodies are black on a transparent background.** Use them on light backgrounds (white, grey, pastel).
  They are invisible on black or very dark backgrounds. For dark mode you would need a white-outlined version.
- Heads are filled white, so they stay readable on any light colour.
- Each pose is a single image. Movement comes from swapping poses and from bounce, squash or rotation when
  compositing, not from a rigged skeleton.
- Poses have different pixel sizes (the character is larger in sheet 1 and 2 than in sheet 3). Scale each one
  to your target height when placing it.
- Props and effect marks (hearts, question marks, sparkles) are part of the same image as the pose.

## Quick use (Python / Pillow)
```python
from PIL import Image
pose = Image.open("sheet2_actions/sheet2_20_waving.png")        # RGBA
h = 400                                                         # target height in pixels
pose = pose.resize((int(pose.width * h / pose.height), h), Image.LANCZOS)
canvas = Image.new("RGB", (1080, 1920), (255, 255, 255))
canvas.paste(pose, (300, 1200), pose)                           # use the pose as its own mask
canvas.save("frame.png")
```

## Licence / usage
These images were generated with an AI image tool and supplied by the channel owner. Check that tool's terms
before using them commercially (for example on a monetized YouTube channel), and keep a copy of the terms with
this folder.

## Suggested pose picks for explainer videos
| Moment | Poses |
|---|---|
| Hook / question | `sheet2_01_thinking_question`, `sheet2_16_thinking_questions`, `sheet1_09_confused_shrug` |
| Explaining / pointing | `sheet2_19_pointing`, `sheet2_09_holding_sign` (write text on the sign), `sheet2_18_idea_lightbulb` |
| Working / tech | `sheet2_07_laptop_desk`, `sheet2_30_computer_desk`, `sheet2_29_selfie_phone` |
| Reaction | `sheet2_15_shocked`, `sheet2_13_angry`, `sheet2_14_crying` |
| Success / ending | `sheet2_33_trophy_winner`, `sheet2_02_jump_joy`, `sheet2_20_waving`, `sheet1_11_cheering` |

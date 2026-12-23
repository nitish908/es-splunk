# Blender (Cycles) clay quality test
One still, built entirely in code with `shot.py` (Python 3.13: `pip install bpy numpy`).
Run: `python shot.py <resolution %> <samples> <output.png>`.
Measured on the 4-core cloud machine, no GPU: 45% / 24 samples = 59 s; 75% / 40 samples = 335 s per frame.

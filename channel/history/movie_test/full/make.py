# Builds src/films/pyramid-movie.tsx: clay rig + renderer from trojan-v3.tsx, plus the new scenes in scenes.tsx
src = open("src/films/trojan-v3.tsx").read().split("\n")
def find(prefix):
    return next(i for i, l in enumerate(src) if l.startswith(prefix))
head = "\n".join(src[:find("const horseParts")]).replace('import { TL } from "../timeline_trojan3";', 'import { PT } from "../timeline_pyr";\nconst TL = { words: [] as unknown[][] };')
flame = "\n".join(src[find("const flame3"):find("const EXT_WALL_Z")])
draw = "\n".join(src[find("export const drawFrame"):find("  let S: Stage;\n" if False else "  let S: Stage;")])
draw = draw.replace("""export const drawFrame: Draw = (f10, t, ctx) => {
  const f = f10 * 3;
  const sec = f / 30;
  let scene = 0;
  for (let i = 0; i < TL.starts.length; i++) if (sec >= TL.starts[i]) scene = i;
  const lt = sec - TL.starts[scene];""", """export const drawFrame: Draw = (fr, t, ctx) => {
  const f = fr * 2;                       // 15 pictures a second on a 30 fps clock
  const sec = f / 30;""")
a = draw.index("  const cam = OUTRO_MODE"); b = draw.index("\n", a)
draw = draw[:a] + "  const cam = lookCam(w, h, ss, S.cam.target, S.cam.elev, S.cam.yaw, S.cam.dist, S.cam.zoom ?? 1);" + draw[b:]
tail = """  const S = stageFor(sec, f);
  shade(S);
  present(ctx, t, { tint: S.tint, exposure: S.exposure, tone: "aces", sat: 1.08, vignette: 0.34 });
};
"""
types = "type Cam = { target: V3; elev: number; yaw: number; dist: number; zoom?: number; focus?: number };\ntype Stage = { items: Item[]; cam: Cam; floor: V3; wall: V3; exposure: number; tint?: V3 };\nconst ACTORS: unknown[] = []; const AUDIT = false; void ACTORS; void AUDIT;\n"
scenes = open("../../pyr2/scenes.tsx").read()
open("src/films/pyramid-movie.tsx", "w").write("\n".join([head, types, flame, scenes, draw, tail, open("../../pyr2/overlay.tsx").read()]))
open("src/RootPyr.tsx", "w").write('''import React from "react";
import { Composition, registerRoot } from "remotion";
import { PyramidMovie } from "./films/pyramid-movie";
import { PT } from "./timeline_pyr";
const R: React.FC = () => <Composition id="pyr" component={PyramidMovie} durationInFrames={Math.round(PT.total * 15)} fps={15} width={1080} height={1920} />;
registerRoot(R);
''')

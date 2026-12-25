import { stage, guardedCam } from "./src/films/trojan-v3";
import { TL } from "./src/timeline_trojan3";
import { project } from "./src/styles/3d/mesh";
const W = 1080, H = 1920, MARGIN = Number(process.env.MARGIN ?? 20);
const N = Math.ceil(TL.total * 10);
const rows: Record<string, any[]> = {};
for (let f10 = 0; f10 < N; f10++) {
  const sec = f10 / 10, f = f10 * 3;
  let scene = 0; for (let i = 0; i < TL.starts.length; i++) if (sec >= TL.starts[i]) scene = i;
  const S = stage(scene, sec - TL.starts[scene], f, TL.d[scene]);
  const cam = guardedCam(S, W, H, 1);
  if (f10 > 0 && Math.abs((S.cam.zoom ?? 1) - ((globalThis as any).__pz ?? 1)) > 0) {}
  (globalThis as any).__pz = S.cam.zoom ?? 1;
  for (const a of S.actors ?? []) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, any = false;
    for (const it of a.items) {
      const p = it.mesh.p, m = it.m;
      const step = Math.max(1, Math.floor(p.length / 3 / 600));
      for (let v = 0; v < p.length / 3; v += step) {
        const x = p[v * 3], y = p[v * 3 + 1], z = p[v * 3 + 2];
        const X = m ? m[0] * x + m[1] * y + m[2] * z + m[3] : x, Y = m ? m[4] * x + m[5] * y + m[6] * z + m[7] : y, Z = m ? m[8] * x + m[9] * y + m[10] * z + m[11] : z;
        const s = project(cam, X, Y, Z); if (s.z <= 0) continue;
        any = true; x0 = Math.min(x0, s.x); x1 = Math.max(x1, s.x); y0 = Math.min(y0, s.y); y1 = Math.max(y1, s.y);
      }
    }
    if (!any) continue;
    const vis = x1 > 0 && x0 < W && y1 > 0 && y0 < H; if (!vis) continue;   // completely off screen: not part of the shot
    const out: string[] = [];
    if (x0 < MARGIN) out.push("left"); if (x1 > W - MARGIN) out.push("right"); if (y0 < MARGIN) out.push("top"); if (y1 > H - MARGIN) out.push("bottom");
    if (out.length) (rows[scene] ??= []).push({ t: +sec.toFixed(1), a: a.name, side: out.join("+"), bbox: [x0, y0, x1, y1].map(Math.round) });
  }
}
for (const [sc, r] of Object.entries(rows)) {
  const g: Record<string, number[]> = {};
  for (const x of r) { const k = `${x.a} ${x.side}`; (g[k] ??= []).push(x.t); }
  console.log(`scene ${sc}:`);
  for (const [k, ts] of Object.entries(g)) console.log(`   ${k}: ${ts.length} frames, ${ts[0]}s..${ts[ts.length - 1]}s`);
}
if (!Object.keys(rows).length) console.log("no actor crosses the frame edge");


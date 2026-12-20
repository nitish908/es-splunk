import React, { useLayoutEffect } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { TL } from "../timeline_anti";
import {
  FloorTex, Item, M34, MB, Mesh, RY, RZ, S as Sc, Shadow, T, V3,
  box, clamp01, cyl, fbm3, hex, ign, lathe, lookCam, makeTarget, merge, mix, mul, norm, once, plane, present, rasterize, rnd, sphere, sstep, tube,
} from "../styles/3d/mesh";
import type { Draw } from "../styles/3d/view";
const L62 = norm([-0.5, 0.68, 0.55]);
void ign; void fbm3; void sstep;
/* ---------- 62 Claymation: lumps, fingerprints, wrap-lit wax, boiling on threes ---------- */
const boil = (m: Mesh, seed: number, amp: number, freq: number): Mesh => {
  const n = m.p.length / 3;
  const p = new Float32Array(m.p.length);
  for (let v = 0; v < n; v++) {
    const q = v * 3, x = m.p[q], y = m.p[q + 1], z = m.p[q + 2];
    const d = (fbm3(x * freq + seed * 0.13, y * freq, z * freq + seed * 0.07, 2) - 0.5) * amp;
    p[q] = x + m.n[q] * d; p[q + 1] = y + m.n[q + 1] * d; p[q + 2] = z + m.n[q + 2] * d;
  }
  const out = new Mesh(p, m.n, m.uv, m.i);
  out.col = m.col;
  return out;
};
type Print = { u: number; v: number; r: number; ang: number; d: number };
const prints = (seed: number, n: number, uMax: number, vMax: number): Print[] =>
  Array.from({ length: n }, (_, i) => ({
    u: rnd(i, seed) * uMax, v: rnd(i, seed + 1) * vMax, r: 24 + rnd(i, seed + 2) * 26, ang: rnd(i, seed + 3) * 6.28, d: 0.7 + rnd(i, seed + 4) * 0.6,
  }));
class PGrid {
  cells = new Map<number, Print[]>();
  constructor(list: Print[]) {
    for (const p of list) {
      const R = p.r * 1.4;
      for (let a = Math.floor((p.u - R) / 90); a <= Math.floor((p.u + R) / 90); a++)
        for (let b = Math.floor((p.v - R) / 90); b <= Math.floor((p.v + R) / 90); b++) {
          const k = a * 65536 + b;
          const c = this.cells.get(k);
          if (c) c.push(p); else this.cells.set(k, [p]);
        }
    }
  }
  at(u: number, v: number) { return this.cells.get(Math.floor(u / 90) * 65536 + Math.floor(v / 90)) || EMPTY; }
}
const EMPTY: Print[] = [];
const printHeight = (u: number, v: number, list: Print[], freq: number) => {
  let h = 0;
  for (let i = 0; i < list.length; i++) {
    const p = list[i];
    const du = u - p.u, dv = v - p.v;
    if (du > p.r || du < -p.r || dv > p.r * 1.35 || dv < -p.r * 1.35) continue;
    const ca = Math.cos(p.ang), sa = Math.sin(p.ang);
    const ax = (du * ca + dv * sa) / p.r, ay = (-du * sa + dv * ca) / (p.r * 1.35);
    const dd = ax * ax + ay * ay;
    if (dd > 1) continue;
    const f = (1 - dd) * (1 - dd);
    const swirl = Math.sqrt(ax * ax + ay * ay * 1.7) * 8 + 0.6 * Math.sin(ax * 3 + ay * 5);
    h += p.d * f * (-4.5 + 1.6 * Math.sin(swirl * freq));
  }
  return h;
};
const sh62 = () => once("sh62", () => new Shadow(1200, L62, [0, 300, 0], 1300));

/* ---------- Cleopatra clay diorama ---------- */
export const COL: Record<number, V3> = {
  0: hex("#d9b46a"), 1: hex("#8fb6cf"), 2: hex("#f1ead8"), 3: hex("#b8794a"), 4: hex("#1c1a1f"), 5: hex("#e0a526"), 6: hex("#2a9d8f"),
  7: hex("#e6cf9a"), 8: hex("#b9b6b0"), 9: hex("#f6f1e4"), 10: hex("#3c8a3f"), 11: hex("#6b4423"), 12: hex("#101010"), 13: hex("#fbfbf4"),
  14: hex("#c8372d"), 15: hex("#8d8a84"), 16: hex("#a7683f"), 17: hex("#0d0f1a"), 18: hex("#8f8c86"), 19: hex("#c9c6bf"),
};
type Part = [Mesh, M34 | undefined, number];
const sph = (r: number, mat: number, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1): Part => [once(`sp${r}`, () => sphere(r, 20, 10)), mul(T(x, y, z), Sc(sx, sy, sz)), mat];
const limb = (a: V3, b: V3, c: V3, r0: number, r1: number, mat: number, key: string): Part => {
  const path: V3[] = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10, u = 1 - t;
    path.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1], u * u * a[2] + 2 * u * t * b[2] + t * t * c[2]]);
  }
  return [once(key, () => tube(path, (t) => mix(r0, r1, t), 10)), undefined, mat];
};
const place = (parts: Part[], M: M34): Item[] => parts.map(([mesh, m, mat]) => ({ mesh, m: m ? mul(M, m) : M, mat }));


/* ---------- Antikythera: new cast, gears, wreck, lab ---------- */
COL[20] = hex("#b87333"); COL[21] = hex("#5f8f6b"); COL[22] = hex("#7d7a6a"); COL[23] = hex("#3b3a4a"); COL[24] = hex("#e8c15a"); COL[25] = hex("#6a5a4a");
COL[26] = hex("#cfa88a"); COL[27] = hex("#8a6a4a"); COL[28] = hex("#4a6a8a"); COL[29] = hex("#2a2a30"); COL[30] = hex("#e9e2cf");

const gearMesh = (r: number, teeth: number, th: number): Mesh =>
  once(`gear${r}_${teeth}_${th}`, () => {
    const m = new MB();
    const pts: [number, number][] = [];
    const rr = r * 0.82;
    for (let i = 0; i < teeth; i++) {
      const a0 = (i / teeth) * Math.PI * 2, dA = (Math.PI * 2) / teeth;
      for (const [k, rad] of [[0, rr], [0.2, r], [0.45, r], [0.65, rr]] as [number, number][]) pts.push([Math.cos(a0 + k * dA) * rad, Math.sin(a0 + k * dA) * rad]);
    }
    const n = pts.length, hz = th / 2;
    for (let i = 0; i < n; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % n];
      const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l;
      const a = m.v(x0, y0, -hz, nx, ny, 0, x0, y0), b = m.v(x1, y1, -hz, nx, ny, 0, x1, y1), c = m.v(x1, y1, hz, nx, ny, 0, x1, y1), d = m.v(x0, y0, hz, nx, ny, 0, x0, y0);
      m.quad(a, b, c, d);
    }
    for (const s of [1, -1]) {
      const c0 = m.v(0, 0, s * hz, 0, 0, s, 0, 0);
      const idx = pts.map(([x, y]) => m.v(x, y, s * hz, 0, 0, s, x, y));
      for (let i = 0; i < n; i++) (s > 0 ? m.tri(c0, idx[i], idx[(i + 1) % n]) : m.tri(c0, idx[(i + 1) % n], idx[i]));
    }
    return m.build();
  });
const gearItem = (items: Item[], seed: number, x: number, y: number, z: number, r: number, teeth: number, deg: number, mat = 20, th = 26, sc = 1) => {
  const M: M34 = mul(T(x, y, z), mul(Sc(sc), RZ(deg)));
  items.push({ mesh: boil(gearMesh(r, teeth, th), seed, 3, 0.05), m: M, mat, twoSide: true });
  items.push({ mesh: once(`hub${r}`, () => sphere(r * 0.2, 14, 8)), m: mul(T(x, y, z + th * 0.5 * sc), Sc(sc, sc, 0.7 * sc)), mat: 5 });
};
const limbD = (a: V3, b: V3, c: V3, r0: number, r1: number, mat: number): Part => {
  const path: V3[] = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8, u = 1 - t;
    path.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1], u * u * a[2] + 2 * u * t * b[2] + t * t * c[2]]);
  }
  return [tube(path, (t) => mix(r0, r1, t), 8), undefined, mat];
};
type PersonOpt = { robe: number; hair: number; skin?: number; beard?: boolean; glasses?: boolean; bald?: boolean; coat?: boolean; hl: V3; hr: V3; nod?: number };
const person = (o: PersonOpt): Part[] => {
  const skin = o.skin ?? 3;
  const body = once(`p_body${o.coat}`, () => lathe(o.coat
    ? [[0, 0], [66, 0], [64, 40], [56, 150], [50, 215], [58, 245], [46, 272], [0, 276]]
    : [[0, 0], [74, 0], [70, 30], [56, 150], [44, 210], [52, 245], [44, 270], [0, 276]], 36, 50));
  const nod = o.nod ?? 0;
  const parts: Part[] = [
    [body, undefined, o.robe],
    [once("p_neck", () => cyl(19, 16, 40, 14)), T(0, 270, 0), skin],
    sph(21, o.robe, -48, 256, 0), sph(21, o.robe, 48, 256, 0),
    sph(38, skin, 0, 318 + nod, 14, 0.94, 1.1, 0.94),
    sph(7, skin, 0, 306 + nod, 56, 0.9, 1.1, 0.9),
    sph(7, 13, -14, 326 + nod, 50, 1.2, 0.8, 0.5), sph(7, 13, 14, 326 + nod, 50, 1.2, 0.8, 0.5),
    sph(3.5, 12, -14, 326 + nod, 55), sph(3.5, 12, 14, 326 + nod, 55),
    sph(11, o.hair, -15, 342 + nod, 52, 1.5, 0.3, 0.5), sph(11, o.hair, 15, 342 + nod, 52, 1.5, 0.3, 0.5),
    limbD([-48, 256, 0], [-60, 215, 16], o.hl, 13, 11, o.coat ? o.robe : skin), sph(12.5, skin, o.hl[0], o.hl[1], o.hl[2]),
    limbD([48, 256, 0], [60, 215, 16], o.hr, 13, 11, o.coat ? o.robe : skin), sph(12.5, skin, o.hr[0], o.hr[1], o.hr[2]),
  ];
  if (!o.bald) parts.push(sph(42, o.hair, 0, 332 + nod, -10, 1, 1.0, 1));
  if (o.beard) parts.push(sph(30, o.hair, 0, 292 + nod, 26, 1, 1.0, 0.75), sph(9, o.hair, 0, 306 + nod, 52, 2.2, 0.5, 0.6));
  if (o.glasses) {
    const loop = (cx: number) => { const p: V3[] = []; for (let i = 0; i <= 14; i++) { const a = (i / 14) * 6.2832; p.push([cx + Math.cos(a) * 12, 326 + nod + Math.sin(a) * 12, 58]); } return p; };
    parts.push([once("gL", () => tube(loop(-14), () => 1.8, 6, false)), T(0, 0, 0), 29], [once("gR", () => tube(loop(14), () => 1.8, 6, false)), T(0, 0, 0), 29]);
  }
  return parts;
};
const amphora = (items: Item[], seed: number, x: number, z: number, tilt: number, sc = 1) =>
  items.push({ mesh: boil(once("amph", () => lathe([[0, 0], [24, 8], [50, 60], [56, 100], [34, 150], [18, 175], [22, 190], [30, 196], [0, 196]], 20, 60)), seed, 4, 0.04), m: mul(T(x, 0, z), mul(RZ(tilt), Sc(sc))), mat: 16 });
const orrery = (items: Item[], seed: number, cx: number, cy: number, cz: number, s: number, f: number) => {
  items.push({ mesh: once("sunO", () => sphere(60, 20, 10)), m: mul(T(cx, cy, cz), Sc(s)), mat: 24, noCast: true });
  [[150, 22, 0.05, 20], [240, 30, 0.035, 6], [330, 26, 0.022, 28], [420, 20, 0.014, 21]].forEach(([r, pr, sp, mat], i) => {
    const ang = f * sp * 3 + i * 1.7;
    items.push({ mesh: once(`pl${pr}`, () => sphere(pr, 16, 8)), m: T(cx + Math.cos(ang) * r * s, cy + Math.sin(ang) * r * s * 0.35, cz + Math.sin(ang) * r * s * 0.2), mat, noCast: true });
    const ring: V3[] = []; for (let k = 0; k <= 36; k++) { const a = (k / 36) * 6.2832; ring.push([Math.cos(a) * r, Math.sin(a) * r * 0.35, Math.sin(a) * r * 0.2]); }
    items.push({ mesh: once(`ring${r}`, () => tube(ring, () => 1.6, 4, false)), m: mul(T(cx, cy, cz), Sc(s)), mat: 5, noCast: true });
  });
};
const stars = (items: Item[], n = 60) => {
  for (let k = 0; k < n; k++) items.push({ mesh: once("star", () => sphere(5, 8, 4)), m: T(-1500 + rnd(k, 1) * 3000, 100 + rnd(k, 2) * 1800, -1750), mat: 13, noCast: true });
};
const bubbles = (items: Item[], x: number, y0: number, z: number, f: number) => {
  for (let k = 0; k < 10; k++) {
    const t = ((f * 3.2 + k * 97) % 900) / 900;
    items.push({ mesh: once("bub", () => sphere(9, 10, 6)), m: mul(T(x + Math.sin(f * 0.1 + k * 2) * 26 + (rnd(k, 4) - 0.5) * 50, y0 + t * 800, z + (rnd(k, 5) - 0.5) * 60), Sc(0.5 + rnd(k, 6))), mat: 13, noCast: true });
  }
};
const ease = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
const COLs = { sand: hex("#d9b46a"), sky: hex("#8fb6cf") };
type Cam = { target: V3; elev: number; yaw: number; dist: number };
type Stage = { items: Item[]; cam: Cam; floor: V3; wall: V3; exposure: number; flash?: number };

const stage = (scene: number, lt: number, f: number, dur: number): Stage => {
  const seed = Math.floor(f / 3);
  const p = clamp01(lt / dur);
  const items: Item[] = [
    { mesh: once("flC", () => plane(-3000, -1800, 3000, 2000)), mat: 0, noCast: true },
    { mesh: once("wlC", () => plane(-3000, -1900, 3000, 1900)), m: mul(T(0, 1700, -1800), [1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0]), mat: 1, noCast: true },
  ];
  let cam: Cam = { target: [0, 520, 0], elev: 9, yaw: 0, dist: 2500 };
  let floor = hex("#8a7a62"), wall = hex("#3a2418"), exposure = 0.95, flash = 0;
  if (scene === 0) {
    // Greek workshop: craftsman turns a crank, an orrery of planets turns overhead
    wall = hex("#4a2e1c"); floor = hex("#a08a68");
    orrery(items, seed, 150, 1020, -700, 1.15, f);
    items.push({ mesh: once("bench", () => box(-360, 0, -90, 120, 150, 90)), m: T(-120, 0, 120), mat: 27 });
    gearItem(items, seed, -120, 250, 235, 90, 20, f * 4, 20, 22);
    gearItem(items, seed, 50, 250, 235, 64, 14, -f * 5.7 + 12, 20, 22);
    gearItem(items, seed, -260, 235, 235, 52, 12, -f * 6.7 + 10, 20, 22);
    const crank = Math.sin(f * 0.15);
    items.push(...place(person({ robe: 30, hair: 4, beard: true, hl: [-60, 215, 50], hr: [-20 + crank * 40, 290 + crank * 16, 120], nod: Math.sin(f * 0.1) * 3 }), mul(T(-390, 0, 300), RY(32))).map((it, i) => ({ ...it, mesh: [3, 30, 4].includes(it.mat) ? boil(it.mesh, seed + 200 + i, 4, 0.03) : it.mesh })));
    cam = { target: [-120 + p * 60, 400 + p * 30, 0], elev: 10 - p * 3, yaw: mix(-18, 6, ease(p)), dist: mix(2700, 1850, ease(p)) };
    exposure = 0.9;
  } else if (scene === 1) {
    // Night storm, a ship goes under
    wall = hex("#101c33"); floor = hex("#1b3a5a"); exposure = 0.85;
    flash = (lt > 0.4 && lt < 0.55) || (lt > 1.4 && lt < 1.5) ? 1 : 0;
    const sink = ease((lt - 0.5) / 1.8);
    const rock = Math.sin(f * 0.18) * (6 + sink * 20);
    const hull = once("hull", () => lathe([[0, 0], [70, 10], [130, 60], [170, 130], [175, 150], [160, 150], [120, 90], [0, 40]], 24, 40));
    const M: M34 = mul(T(0, 40 - sink * 200, 80), mul(RZ(rock + sink * 25), Sc(2.3, 1, 1)));
    items.push({ mesh: boil(hull, seed, 6, 0.02), m: M, mat: 11 });
    items.push({ mesh: once("mast", () => cyl(10, 8, 560, 8)), m: mul(M, T(0, 120, 0)), mat: 25 });
    items.push({ mesh: boil(once("sail", () => box(-6, 220, -170, 6, 640, 170)), seed + 1, 4, 0.03), m: mul(M, T(10, -90, 0)), mat: 30 });
    for (let k = 0; k < 9; k++) items.push({ mesh: once("wave", () => sphere(90, 14, 8)), m: mul(T(-700 + k * 180, Math.sin(f * 0.2 + k) * 14 + 10, 260 + (k % 3) * 120), Sc(1.4, 0.35, 1)), mat: 28 });
    cam = { target: [0, 380, 0], elev: 7, yaw: mix(10, -10, p), dist: mix(2700, 2300, p) };
  } else if (scene === 2 || scene === 3) {
    // Underwater wreck, the diver walks in
    wall = hex("#0c3547"); floor = hex("#3c666e"); exposure = 0.9;
    for (let r = 0; r < 6; r++) {
      const rib: V3[] = []; for (let k = 0; k <= 10; k++) { const a = (k / 10) * 2.6 - 0.2; rib.push([Math.cos(a) * 200, Math.sin(a) * 250, 0]); }
      items.push({ mesh: boil(once(`rib${r}`, () => tube(rib, () => 13, 8, false)), seed + r, 3, 0.05), m: T(-360 + r * 120, 0, -280 + (r % 2) * 30), mat: 11 });
    }
    items.push({ mesh: once("keel", () => box(-380, 0, -45, 480, 30, 45)), m: T(60, 0, -300), mat: 25 });
    amphora(items, seed, 300, -120, 70, 1.1); amphora(items, seed + 1, 380, -60, -25, 0.9); amphora(items, seed + 2, -420, -60, 80, 1.0);
    bubbles(items, 0, 80, 100, f);
    if (scene === 2) {
      const dx = mix(-680, -80, ease(lt / 4)), walkp = f * 0.22;
      const sw = Math.sin(walkp) * 12;
      const D: M34 = mul(T(dx, 0, 160), RY(26));
      const suit = [
        [once("d_suit", () => lathe([[0, 40], [70, 40], [64, 150], [52, 230], [60, 262], [0, 270]], 28, 50)), undefined, 22] as Part,
        sph(54, 5, 0, 330, 0), sph(15, 6, 0, 332, 52, 1, 1, 0.6), sph(15, 6, -40, 332, 34, 0.6, 1, 1), sph(15, 6, 40, 332, 34, 0.6, 1, 1),
        [once("d_collar", () => lathe([[48, 262], [64, 268], [64, 282], [48, 276]], 24, 60)), undefined, 5] as Part,
        limbD([-62, 232, 0], [-76, 190, 20 + sw], [-70, 150, 50 + sw * 2], 15, 13, 22), sph(15, 11, -70, 148, 50 + sw * 2),
        limbD([62, 232, 0], [76, 190, 20 - sw], [70, 150, 50 - sw * 2], 15, 13, 22), sph(15, 11, 70, 148, 50 - sw * 2),
        limbD([-24, 50, 0], [-26, 30, sw * 2], [-28, 10, sw * 4], 20, 18, 22), sph(26, 11, -28, 12, 10 + sw * 4, 1, 0.7, 1.6),
        limbD([24, 50, 0], [26, 30, -sw * 2], [28, 10, -sw * 4], 20, 18, 22), sph(26, 11, 28, 12, 10 - sw * 4, 1, 0.7, 1.6),
        [tube([[0, 360, -30], [0, 440, -90], [60, 560, -80], [40, 760, -40]], () => 6, 8, false), undefined, 29] as Part,
      ];
      items.push(...place(suit, D).map((it, i) => ({ ...it, mesh: [22, 5].includes(it.mat) ? boil(it.mesh, seed + 300 + i, 4, 0.03) : it.mesh })));
      bubbles(items, dx + 30, 380, 160, f + 40);
      cam = { target: [mix(-100, -20, p), 330, 0], elev: 6, yaw: mix(-14, 12, ease(p)), dist: mix(2500, 2100, p) };
    } else {
      // The lump: close-up
      const lump = boil(once("lump", () => sphere(100, 28, 14)), 7, 36, 0.02);
      items.push({ mesh: lump, m: mul(T(0, 70, 120), mul(RY(f * 2.2), Sc(1.5, 0.8, 1))), mat: 21 });
      for (let k = 0; k < 8; k++) items.push({ mesh: once("fleck", () => sphere(9, 8, 5)), m: T(-130 + rnd(k, 1) * 260, 40 + rnd(k, 2) * 80, 190 + rnd(k, 3) * 60), mat: 5 });
      const sh = Math.sin(f * 1.7) * 1.8 * clamp01(1 - p * 2);
      cam = { target: [sh, 100, 120], elev: 14, yaw: mix(-28, 20, ease(p)), dist: mix(1500, 900, ease(p)) };
    }
  } else if (scene === 4) {
    // Lab, 1901: bearded scientist leans over the find
    wall = hex("#2c2018"); floor = hex("#6d4f34"); exposure = 0.95;
    items.push({ mesh: once("table", () => box(-380, 0, -150, 380, 190, 150)), m: T(0, 0, 100), mat: 27 });
    items.push({ mesh: boil(once("lump2", () => sphere(70, 24, 12)), 7, 28, 0.02), m: mul(T(0, 258, 120), Sc(1.4, 0.8, 1)), mat: 21 });
    items.push({ mesh: once("lamp", () => cyl(8, 8, 300, 8)), m: T(-280, 190, 40), mat: 29 });
    items.push({ mesh: once("lampH", () => sphere(60, 16, 8)), m: mul(T(-200, 520, 60), Sc(1, 0.7, 1)), mat: 24 });
    const lean = ease(p);
    const sci = person({ robe: 23, hair: 15, glasses: true, beard: true, coat: true, hl: [-60, 300 - lean * 20, 110], hr: [40 + Math.sin(f * 0.1) * 10, 250, 190], nod: -lean * 18 });
    items.push(...place(sci, mul(T(-40 + lean * 40, 190, -120), RY(6))).map((it, i) => ({ ...it, mesh: [23, 3, 15].includes(it.mat) ? boil(it.mesh, seed + 400 + i, 4, 0.03) : it.mesh })));
    items.push({ mesh: once("glass", () => lathe([[22, 0], [26, 4], [26, 8], [22, 12], [20, 8], [20, 4]], 20, 60)), m: T(40 + Math.sin(f * 0.1) * 10, 440, 200), mat: 29 });
    cam = { target: [0, 380, 80], elev: 14, yaw: mix(-18, 14, ease(p)), dist: mix(2200, 1500, ease(p)) };
  } else if (scene === 5) {
    // Gears burst out: dark stage, bright bronze, camera push with shake
    wall = hex("#0b0b10"); floor = hex("#26221f"); exposure = 1.05;
    const pop = (d: number) => { const t = clamp01((lt - d) / 0.35); return t < 1 ? 1 + Math.sin(t * Math.PI) * 0.35 + (t - 1) * 0 : 1; };
    const grow = (d: number) => ease((lt - d) / 0.35) * pop(d);
    const spin = f * 3;
    gearItem(items, seed, -190, 520, 100, 150, 24, spin, 20, 40, grow(0.2));
    gearItem(items, seed, 120, 520, 100, 100, 16, -spin * 1.5 + 11, 20, 40, grow(0.9));
    gearItem(items, seed, -20, 760, 100, 90, 14, -spin * 1.7 + 4, 24, 40, grow(1.6));
    gearItem(items, seed, 250, 760, 80, 56, 9, spin * 3.4, 20, 40, grow(2.2));
    gearItem(items, seed, -330, 800, 60, 70, 12, spin * 2.6, 20, 40, grow(2.7));
    gearItem(items, seed, 40, 300, 100, 120, 20, spin * 1.2 + 6, 24, 40, grow(3.2));
    const sh = (1 - clamp01((lt - 0.2) / 0.6)) * 14;
    cam = { target: [Math.sin(f) * sh, 560 + Math.cos(f * 1.3) * sh, 0], elev: 4, yaw: mix(-12, 12, p), dist: mix(2700, 1700, ease(p)) };
  } else if (scene === 6) {
    // The mechanism: bronze case, dial, turning gears, orbiting sky behind
    wall = hex("#0c1030"); floor = hex("#2a2530"); exposure = 0.95;
    stars(items); orrery(items, seed, 350, 1250, -900, 0.9, f);
    items.push({ mesh: boil(once("case", () => box(-330, 40, -50, 330, 700, 50)), seed, 3, 0.02), m: T(0, 0, 40), mat: 20 });
    items.push({ mesh: boil(once("dial", () => lathe([[0, 0], [250, 0], [262, 14], [0, 14]], 48, 50)), seed, 2, 0.03), m: mul(T(0, 380, 100), mul(RZ(0), [1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0])), mat: 24 });
    gearItem(items, seed, -140, 380, 150, 110, 22, f * 2.4, 5, 24);
    gearItem(items, seed, 90, 440, 150, 75, 15, -f * 3.5 + 12, 20, 24);
    gearItem(items, seed, 120, 270, 150, 60, 12, f * 4.4 + 5, 20, 24);
    const hand = f * 3;
    items.push({ mesh: once("hand1", () => box(-6, 0, -4, 6, 210, 4)), m: mul(T(0, 380, 170), RZ(-hand)), mat: 14 });
    items.push({ mesh: once("hand2", () => box(-6, 0, -4, 6, 150, 4)), m: mul(T(0, 380, 172), RZ(-hand * 0.083)), mat: 29 });
    cam = { target: [0, 560, 0], elev: 7, yaw: mix(-26, 22, ease(p)), dist: mix(2800, 2000, ease(p)) };
  } else if (scene === 7) {
    // Craftsman proudly holds the machine; "2,000+ years"
    wall = hex("#4a2e1c"); floor = hex("#a08a68"); exposure = 0.95;
    orrery(items, seed, 0, 1100, -800, 1.0, f);
    const up = ease(lt / 1.2);
    const hy = 330 + up * 90;
    items.push({ mesh: boil(once("case2", () => box(-90, 0, -30, 90, 140, 30)), seed, 3, 0.02), m: T(-20, hy - 10 + Math.sin(f * 0.1) * 3, 175), mat: 20 });
    gearItem(items, seed, -20, hy + 60, 208, 52, 14, f * 4, 5, 14);
    items.push(...place(person({ robe: 30, hair: 4, beard: true, hl: [-80, 330 + up * 90, 150], hr: [80, 330 + up * 90, 150], nod: Math.sin(f * 0.1) * 3 }), mul(T(-20, 0, 190), RY(Math.sin(f * 0.06) * 6))).map((it, i) => ({ ...it, mesh: [3, 30, 4].includes(it.mat) ? boil(it.mesh, seed + 500 + i, 4, 0.03) : it.mesh })));
    cam = { target: [0, 470, 0], elev: 6, yaw: mix(14, -10, p), dist: mix(1800, 2300, ease(p)) };
  } else if (scene === 8) {
    // Mystery: a dark silhouette in a spotlight, gears drifting
    wall = hex("#050507"); floor = hex("#17141a"); exposure = 0.9;
    const body = once("sil", () => lathe([[0, 0], [90, 0], [72, 60], [50, 200], [56, 280], [34, 330], [0, 340]], 28, 50));
    items.push({ mesh: boil(body, seed, 5, 0.03), m: T(0, 0, 150), mat: 29 });
    items.push({ mesh: boil(once("silhd", () => sphere(60, 20, 10)), seed, 4, 0.03), m: T(0, 385 + Math.sin(f * 0.09) * 4, 150), mat: 29 });
    for (let k = 0; k < 5; k++) gearItem(items, seed, Math.cos(f * 0.02 + k * 1.26) * 380, 800 + Math.sin(f * 0.025 + k * 1.26) * 200, -200, 50 + k * 8, 10 + k * 2, f * (2 + k) * (k % 2 ? -1 : 1), 20, 22);
    cam = { target: [0, 420, 0], elev: 6, yaw: mix(-8, 8, p), dist: mix(2500, 1500, ease(p)) };
  } else if (scene === 9) {
    // Lost technology: ruined columns, buried gears, dusk
    wall = hex("#6a3a2a"); floor = hex("#a8845a"); exposure = 0.95;
    [[-380, -300, 0.9], [-120, -500, 1.1], [260, -380, 0.8], [440, -700, 1.0]].forEach(([x, z, s], i) => {
      items.push({ mesh: boil(once("col", () => lathe([[0, 0], [70, 0], [60, 20], [52, 40], [46, 500], [58, 520], [0, 530]], 20, 50)), seed + i, 6, 0.02), m: mul(T(x, 0, z), mul(RZ(i === 1 ? 8 : i === 3 ? -14 : 0), Sc(s))), mat: 30 });
    });
    [[-200, 60, 200, 80], [150, 40, 260, 56], [420, 70, 120, 100]].forEach(([x, y, z, r], i) => gearItem(items, seed, x, y, z, r, 14 + i * 3, 30 + i * 40, 20, 20));
    amphora(items, seed, 40, 80, 78, 1.0);
    for (let k = 0; k < 8; k++) items.push({ mesh: once("dust", () => sphere(14, 8, 5)), m: T(((f * 2.5 + k * 190) % 1400) - 700, 120 + k * 50 + Math.sin(f * 0.1 + k) * 20, 100 + k * 20), mat: 7, noCast: true });
    cam = { target: [0, 360, 0], elev: 9, yaw: mix(-12, 14, ease(p)), dist: mix(2000, 2900, ease(p)) };
  } else {
    // Ending: stars, planets, a golden gear turning
    wall = hex("#0b1030"); floor = hex("#1a1a2a"); exposure = 1.0;
    stars(items, 90); orrery(items, seed, 0, 1000, -800, 1.1, f);
    gearItem(items, seed, 0, 560, 150, 190, 26, f * 1.8, 24, 36);
    gearItem(items, seed, 270, 760, 150, 100, 14, -f * 3.3 + 12, 20, 36);
    gearItem(items, seed, -250, 330, 150, 110, 16, -f * 2.9 + 8, 20, 36);
    cam = { target: [0, 620, 0], elev: 5, yaw: mix(-10, 10, p), dist: mix(2800, 2100, ease(p)) };
  }
  return { items, cam, floor, wall, exposure, flash };
};

export const drawFrame: Draw = (f10, t, ctx) => {
  const f = f10 * 3;
  const sec = f / 30;
  let scene = 0;
  for (let i = 0; i < TL.starts.length; i++) if (sec >= TL.starts[i]) scene = i;
  const lt = sec - TL.starts[scene];
  const { w, h, ss, fb, g } = t;
  const S = stage(scene, lt, f, TL.d[scene]);
  const { items } = S;
  COL[0] = S.floor; COL[1] = S.flash ? hex("#e8f0ff") : S.wall;
  const cam = lookCam(w, h, ss, S.cam.target, S.cam.elev, S.cam.yaw, S.cam.dist, 1);
  const seed = Math.floor(f / 3);
  rasterize(g, cam, items);
  const sm = once("shC", () => new Shadow(1900, L62, [0, 300, -200], 2200));
  sm.render(items);
  const domes = once("dC", () => [[0, 1, 0.1], [0.7, 0.7, 0.2], [-0.7, 0.7, 0.2], [0.1, 0.65, 0.75], [0, 0.72, -0.7]].map((d) => new Shadow(300, norm(d as V3), [0, 300, -200], 2200)));
  domes.forEach((d) => d.render(items));
  const ft = once("ftC", () => new FloorTex(320, -2000, -1800, 2000, 2000));
  ft.bake([{ s: sm, w: 1.4 }, ...domes.map((s) => ({ s, w: 0.5 }))], 0, 5, 4);

  const { id, nx, ny, nz, px, py, pz, u, v } = g;
  const prSeedA = Math.floor(f / 12);
  const P_CUP = once(`p62c${prSeedA}`, () => new PGrid(prints(11 + prSeedA, 26, 830, 620)));
  const P_K = once(`p62k${prSeedA}`, () => new PGrid(prints(23 + prSeedA, 40, 640, 430)));
  const P_WALL = once("p62w", () => new PGrid(prints(5, 26, 3200, 2400)));
  const P_FL = once("p62f", () => new PGrid(prints(9, 24, 3200, 2000)));
  const P_TUBE = once("p62t", () => new PGrid(prints(15, 18, 240, 800)));
  for (let yy = 0; yy < h; yy++)
    for (let xx = 0; xx < w; xx++) {
      const i = yy * w + xx, q = i * 3, idv = id[i];
      if (!idv) { fb[q] = 0.3; fb[q + 1] = 0.4; fb[q + 2] = 0.55; continue; }
      const it = items[idv - 1];
      let Nx = nx[i], Ny = ny[i], Nz = nz[i];
      const il = 1 / (Math.hypot(Nx, Ny, Nz) || 1);
      Nx *= il; Ny *= il; Nz *= il;
      const X = px[i], Y = py[i], Z = pz[i];
      const mat = it.mat;
      // Texture coordinates in world units, wrapping on the surface
      let U = u[i], W = v[i];
      if (mat === 0) { U = X + 1600; W = Z + 400; }
      else if (mat === 1) { U = X + 1600; W = Y; }
      const list = (mat === 0 ? P_FL : mat === 1 ? P_WALL : P_K).at(U, W);
      const fr = mat <= 1 ? 3.4 : 6.5;
      const e = 1;
      const h0 = printHeight(U, W, list, fr);
      const hu = printHeight(U + e, W, list, fr) - h0, hv = printHeight(U, W + e, list, fr) - h0;
      const nS = mat > 1 ? 0.018 : 0.009;
      const n0 = fbm3(U * nS, W * nS, seed * 0.03 + idv, 2);
      const n1 = fbm3((U + 4) * nS, W * nS, seed * 0.03 + idv, 2) - n0, n2 = fbm3(U * nS, (W + 4) * nS, seed * 0.03 + idv, 2) - n0;
      // Tangent frame
      let Tx = Ny * 0 - Nz * 1, Tz = Nx * 1 - Ny * 0;
      const Ty0 = Nz * 0 - Nx * 0;
      let tl = Math.hypot(Tx, Ty0, Tz);
      if (tl < 0.2) { Tx = 1; Tz = 0; tl = 1; }
      Tx /= tl; Tz /= tl;
      const Bx = Ny * Tz, By = Nz * Tx - Nx * Tz, Bz = -Ny * Tx;
      const bump = mat > 1 ? 7 : 5;
      const dU = (hu / e) * 0.55 + n1 * bump, dV = (hv / e) * 0.55 + n2 * bump;
      Nx -= Tx * dU + Bx * dV; Ny -= By * dV; Nz -= Tz * dU + Bz * dV;
      const ln = 1 / Math.hypot(Nx, Ny, Nz);
      Nx *= ln; Ny *= ln; Nz *= ln;
      const c0 = COL[mat];
      const tint = 0.95 + (n0 - 0.5) * 0.25 + h0 * 0.02;
      const jit = ign(xx, yy);
      const lit = mat <= 1 && Y < 1 ? ft.at(X, Z) : sm.soft(X + Nx * 4, Y + Ny * 4, Z + Nz * 4, 8, 6, jit);
      let occ = 0;
      if (mat === 0 && Y < 1) occ = 0.5 + 0.5 * lit;
      else {
        for (const d of domes) occ += d.hard(X + Nx * 10, Y + Ny * 10, Z + Nz * 10, 8);
        occ /= domes.length;
      }
      const dotL = Nx * L62[0] + Ny * L62[1] + Nz * L62[2];
      const NL = Math.max(0, dotL);
      const wrap = Math.max(0, (dotL + 0.5) / 1.5);
      let Vx = cam.ex - X, Vy = cam.ey - Y, Vz = cam.ez - Z;
      const vl = 1 / Math.hypot(Vx, Vy, Vz);
      Vx *= vl; Vy *= vl; Vz *= vl;
      const Hx = L62[0] + Vx, Hy = L62[1] + Vy, Hz = L62[2] + Vz;
      const hl = 1 / Math.hypot(Hx, Hy, Hz);
      const NH = clamp01((Nx * Hx + Ny * Hy + Nz * Hz) * hl);
      const NV = clamp01(Nx * Vx + Ny * Vy + Nz * Vz);
      const sheen = Math.pow(NH, 16) * 0.26 * lit + Math.pow(1 - NV, 3.5) * 0.14;
      const dep = 1;
      const key = 1.15 * NL * lit + 0.42 * (wrap - NL * 0.9) * mix(0.5, 1, lit);
      const amb = (0.32 + 0.22 * Ny) * mix(0.35, 1, occ);
      const a = (key + amb) * dep * tint;
      // Warm bleed through the terminator, the look of light entering soft clay
      const bleed = Math.max(0, wrap - NL) * 0.32 * mix(0.6, 1, lit);
      fb[q] = c0[0] * a + c0[0] * bleed * 1.1 + sheen;
      fb[q + 1] = c0[1] * a + c0[1] * bleed * 0.35 + sheen;
      fb[q + 2] = c0[2] * a + c0[2] * bleed * 0.1 + sheen * 0.9;
    }
  present(ctx, t, { exposure: S.exposure, tone: "aces", sat: 1.06, vignette: 0.22 });
};

const FONT = "'DejaVu Sans', Arial, sans-serif";
const Pill: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", left: 0, right: 0, bottom: 330, display: "flex", justifyContent: "center" }}>
    <div style={{ background: "rgba(20,18,24,0.88)", color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 60, padding: "16px 36px", borderRadius: 40 }}>{text}</div>
  </div>
);
const Label: React.FC<{ big: string; small?: string; top?: number; color?: string; size?: number }> = ({ big, small, top = 150, color = "#fff", size = 120 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", fontFamily: FONT, fontWeight: 900, color, textShadow: "0 4px 0 rgba(0,0,0,0.35)" }}>
    <div style={{ fontSize: size, padding: "0 50px", lineHeight: 1.05 }}>{big}</div>
    {small ? <div style={{ fontSize: 56, marginTop: 6 }}>{small}</div> : null}
  </div>
);
const Bar: React.FC<{ label: string; val: number; frac: number; color: string; top: number }> = ({ label, val, frac, color, top }) => (
  <div style={{ position: "absolute", left: 90, right: 90, top, fontFamily: FONT, fontWeight: 800, color: "#fff", textShadow: "0 3px 0 rgba(0,0,0,0.4)" }}>
    <div style={{ fontSize: 40 }}>{label}</div>
    <div style={{ height: 54, background: "rgba(0,0,0,0.35)", borderRadius: 27, overflow: "hidden", marginTop: 6 }}>
      <div style={{ height: "100%", width: `${frac * val * 100}%`, background: color, borderRadius: 27 }} />
    </div>
    <div style={{ fontSize: 40, textAlign: "right" }}>{Math.round(frac * val * 2500).toLocaleString()} years</div>
  </div>
);


const Overlay: React.FC = () => {
  const f10 = useCurrentFrame();
  const sec = (f10 * 3) / 30;
  let scene = 0;
  for (let i = 0; i < TL.starts.length; i++) if (sec >= TL.starts[i]) scene = i;
  const lt = sec - TL.starts[scene];
  const cap = TL.caps.filter((c) => c.a <= sec && sec <= c.b).slice(-1)[0];
  const fade = (a: number, b: number) => Math.max(0, Math.min(1, (lt - a) / 0.4)) * (1 - Math.max(0, Math.min(1, (lt - b) / 0.4)));
  return (
    <AbsoluteFill>
      {scene === 0 ? <div style={{ opacity: fade(0.1, 3.6) }}><Label big="The Machine That Could Predict the Future" size={68} top={90} /></div> : null}
      {scene === 0 ? <div style={{ opacity: fade(4.6, 99) }}><Label big="2,000+ years ago" size={90} top={150} /></div> : null}
      {scene === 1 ? <div style={{ opacity: fade(0.8, 99) }}><Label big="Nobody knew it existed" size={84} top={150} /></div> : null}
      {scene === 2 ? <div style={{ opacity: fade(0.2, 99) }}><Label big="1901" small="Near the island of Antikythera, Greece" size={140} top={150} /></div> : null}
      {scene === 3 ? <div style={{ opacity: fade(0.2, 99) }}><Label big="Just a lump of metal?" size={84} top={150} /></div> : null}
      {scene === 4 ? <div style={{ opacity: fade(1.2, 99) }}><Label big="Something incredible..." size={84} top={150} /></div> : null}
      {scene === 5 ? <div style={{ opacity: fade(0.4, 99) }}><Label big="Dozens of bronze gears" size={84} top={150} /></div> : null}
      {scene === 6 ? <div style={{ opacity: fade(0.2, 99) }}><Label big="Antikythera Mechanism" size={84} top={150} /></div> : null}
      {scene === 7 ? <div style={{ opacity: fade(2.5, 99) }}><Label big="A mechanical computer, 2,000+ years ago" size={72} top={150} /></div> : null}
      {scene === 8 ? <div style={{ opacity: fade(1.6, 99) }}><Label big="Who created it?" size={120} top={150} color="#ffd36b" /></div> : null}
      {scene === 9 ? <div style={{ opacity: fade(0.6, 99) }}><Label big="Lost forever?" size={110} top={150} /></div> : null}
      {scene === 10 ? <div style={{ opacity: fade(0.5, 99) }}><Label big="We might not be the first to invent the future." size={84} top={150} color="#ffd36b" /></div> : null}
      {cap ? <Pill text={cap.t} /> : null}
    </AbsoluteFill>
  );
};

const Host: React.FC = () => {
  const f = useCurrentFrame();
  const ref = React.useRef<HTMLCanvasElement>(null);
  const ss = 1.0, w = 1080, h = 1920;
  useLayoutEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d"); if (!ctx) return;
    drawFrame(f, makeTarget(Math.round(w * ss), Math.round(h * ss), ss), ctx);
  }, [f]);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <canvas ref={ref} width={w * ss} height={h * ss} style={{ width: w, height: h, position: "absolute", left: 0, top: 0 }} />
      <Overlay />
    </AbsoluteFill>
  );
};
export const AntiShort = Host;

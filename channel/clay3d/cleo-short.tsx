import React, { useLayoutEffect } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { TL } from "../timeline";
import {
  FloorTex, Item, M34, Mesh, RY, S as Sc, Shadow, T, V3,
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

const cleo = (wave: number): Part[] => {
  const dress = once("c_dress", () => lathe([[0, 0], [78, 0], [74, 30], [60, 140], [46, 205], [54, 245], [46, 275], [0, 280]], 40, 50));
  const collar = once("c_collar", () => lathe([[30, 272], [92, 262], [98, 252], [88, 246], [30, 258], [30, 272]], 40, 60));
  const collar2 = once("c_collar2", () => lathe([[46, 268], [74, 262], [78, 258], [46, 262]], 40, 60));
  const neck = once("c_neck", () => cyl(20, 17, 44, 16));
  const sh: V3 = [-54, 262, 0];
  const raise = Math.sin(wave) * 8;
  const ankh = (): Part[] => {
    const loop: V3[] = [];
    for (let i = 0; i <= 18; i++) { const a = (i / 18) * Math.PI * 2; loop.push([Math.cos(a) * 15, 36 + Math.sin(a) * 20, 0]); }
    return [
      [once("a_loop", () => tube(loop, () => 5, 8, false)), undefined, 5],
      [once("a_bar", () => box(-5, -40, -5, 5, 20, 5)), undefined, 5],
      [once("a_arm", () => box(-24, -2, -5, 24, 8, 5)), undefined, 5],
    ];
  };
  const horn = (s: number): V3[] => [[s * 18, 392, -8], [s * 42, 402, -8], [s * 52, 428, -8], [s * 34, 446, -8]];
  const handPos: V3 = [-98 + raise, 300 + raise, 44];
  const ank = ankh().map(([m, , mat]) => [m, mul(T(handPos[0] - 6, handPos[1] - 34, handPos[2] + 4), RY(0)), mat] as Part);
  return [
    [dress, undefined, 2], [collar, undefined, 5], [collar2, undefined, 6], [neck, T(0, 270, 0), 3],
    sph(40, 3, 0, 336, 16, 0.92, 1.08, 0.92),
    sph(50, 4, 0, 348, -8, 1, 1.04, 1),
    sph(50, 4, 0, 318, -16, 1.02, 1.5, 0.85),
    [once("c_band", () => lathe([[43, -4], [49, -4], [49, 4], [43, 4]], 32, 60)), T(0, 366, -8), 5],
    sph(21, 14, 0, 404, -8), [once("c_disc", () => sphere(21, 20, 10)), T(0, 404, -8), 14],
    [once("c_hornL", () => tube(horn(-1), (t) => mix(8, 3, t), 10)), undefined, 5],
    [once("c_hornR", () => tube(horn(1), (t) => mix(8, 3, t), 10)), undefined, 5],
    sph(12, 5, 0, 388, 36, 0.6, 1.4, 0.6),
    sph(8, 13, -14, 338, 52, 1.3, 0.8, 0.5), sph(8, 13, 14, 338, 52, 1.3, 0.8, 0.5),
    sph(4.5, 12, -14, 338, 57), sph(4.5, 12, 14, 338, 57),
    sph(8, 12, -16, 346, 54, 1.9, 0.38, 0.5), sph(8, 12, 16, 346, 54, 1.9, 0.38, 0.5),
    sph(7, 3, 0, 324, 58, 0.9, 1.1, 0.9), sph(6, 14, 0, 308, 56, 1.4, 0.45, 0.6),
    limb([54, 262, 0], [74, 215, 8], [66, 160, 22], 14, 11, 3, "c_armR"), sph(12, 3, 66, 156, 24),
    limb(sh, [-92, 232 + raise, 26], handPos, 14, 11, 3, `c_armL${Math.round(raise)}`), sph(12, 3, handPos[0], handPos[1], handPos[2]),
    ...ank,
    [once("c_feet", () => merge([[sphere(18, 14, 8), T(-26, 12, 40)], [sphere(18, 14, 8), T(26, 12, 40)]])), undefined, 3],
  ];
};

const worker = (ph: number, seed: number): Part[] => {
  const sw = Math.sin(ph) * 10;
  return [
    [once("w_torso", () => lathe([[0, 105], [34, 105], [30, 160], [36, 200], [26, 214], [0, 216]], 20, 50)), undefined, 3],
    [once("w_kilt", () => lathe([[0, 70], [40, 70], [44, 60], [34, 112], [0, 112]], 20, 40)), undefined, 9],
    [once("w_neck", () => cyl(10, 9, 18, 10)), T(0, 214, 0), 3],
    sph(22, 3, 0, 244, 4), sph(23, 4, 0, 252, -4, 1, 0.9, 1),
    sph(2.5, 12, -7, 246, 24), sph(2.5, 12, 7, 246, 24),
    limb([30, 205, 0], [36 + sw, 160, 12], [34 + sw * 1.6, 130, 28], 9, 7, 3, `w_aR${Math.round(sw)}`),
    limb([-30, 205, 0], [-36 - sw, 160, 12], [-34 - sw * 1.6, 130, 28], 9, 7, 3, `w_aL${Math.round(sw)}`),
    [once("w_legs", () => merge([[cyl(11, 9, 70, 10), T(-14, 0, 0)], [cyl(11, 9, 70, 10), T(14, 0, 0)]])), T(0, 0, sw * 0.8), 3],
  ];
};

const pyramid = () => once("pyr", () => lathe([[0, 0], [470, 0], [0, 540]], 4, 10));
const COLm = (m: number) => m;
void COLm; 


const astro = (ph: number, wave: number): Part[] => {
  const sw = Math.sin(ph) * 8;
  const raise = wave * 70;
  return [
    [once("a_body", () => lathe([[0, 60], [40, 60], [46, 150], [42, 225], [0, 230]], 24, 50)), undefined, 13],
    [once("a_legs", () => merge([[cyl(17, 15, 70, 12), T(-20, 0, 0)], [cyl(17, 15, 70, 12), T(20, 0, 0)]])), T(0, 0, sw * 0.5), 13],
    sph(19, 15, -20, 12, 14, 1, 0.8, 1.5), sph(19, 15, 20, 12, 14, 1, 0.8, 1.5),
    sph(36, 13, 0, 268, 2), sph(31, 5, 0, 268, 16, 1, 0.8, 0.7),
    [once("a_pack", () => box(-32, 100, -58, 32, 215, -26)), undefined, 19],
    limb([44, 205, 0], [64 + raise * 0.3, 190 + raise * 0.7, 10], [62 + raise * 0.5, 150 + raise * 1.6, 26], 14, 12, 13, `a_aR${Math.round(raise)}`), sph(13, 19, 62 + raise * 0.5, 148 + raise * 1.6, 26),
    limb([-44, 205, 0], [-62 - sw, 160, 12], [-58 - sw, 125, 26], 14, 12, 13, `a_aL${Math.round(sw)}`), sph(13, 19, -58 - sw, 122, 26),
  ];
};
const COL0 = hex("#d9b46a"), COL1 = hex("#8fb6cf"), COL17 = hex("#0d0f1a"), COL18 = hex("#8f8c86");
const cleoItems = (items: Item[], seed: number, x: number, z: number, yaw: number, sc: number, wave: number, jump: number, lean = 0) => {
  const M0: M34 = mul(T(x, jump, z), mul(RY(yaw), mul(Sc(sc), [Math.cos(lean), -Math.sin(lean), 0, 0, Math.sin(lean), Math.cos(lean), 0, 0, 0, 0, 1, 0])));
  items.push(...place(cleo(wave), M0).map((it, i) => ({ ...it, mesh: [2, 3, 4, 5].includes(it.mat) ? boil(it.mesh, seed + 40 + i, 5, 0.03) : it.mesh })));
};
const pyr = (items: Item[], seed: number, x: number, z: number, sc: number, rot = 45, k = 0) =>
  items.push({ mesh: boil(pyramid(), seed + k, 8, 0.012), m: mul(T(x, 0, z), mul(RY(rot), Sc(sc))), mat: 7 });
const moonAt = (items: Item[], seed: number, x: number, y: number, z: number, s: number) => {
  items.push({ mesh: boil(once("moonC", () => sphere(130, 40, 20)), seed + 2, 6, 0.02), m: mul(T(x, y, z), Sc(s)), mat: 8, noCast: true });
  [[-60, 40, 118, 38], [50, -40, 124, 26], [-20, -70, 124, 20], [70, 60, 112, 18]].forEach(([ox, oy, oz, rr], i) =>
    items.push({ mesh: boil(once(`cr${i}`, () => sphere(rr, 16, 8)), seed + 20 + i, 3, 0.05), m: mul(T(x + ox * s, y + oy * s, z + (oz - rr * 0.5) * s), Sc(s, s, 0.45 * s)), mat: 15, noCast: true }));
};
const palm = (items: Item[], seed: number, x: number, z: number, f: number) => {
  const trunk: V3[] = [[0, 0, 0], [14, 120, 0], [20, 260, 0], [12, 380, 0]];
  items.push({ mesh: boil(once("palmT", () => tube(trunk, (u) => mix(24, 14, u), 10)), seed + 30, 5, 0.03), m: T(x, 0, z), mat: 11 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2, sw = Math.sin(f * 0.08 + i) * 6;
    const leaf: V3[] = [[0, 0, 0], [Math.cos(a) * 60, 40 + sw, Math.sin(a) * 60], [Math.cos(a) * 120, 20 + sw, Math.sin(a) * 120], [Math.cos(a) * 170, -40 + sw, Math.sin(a) * 170]];
    items.push({ mesh: boil(tube(leaf, (u) => mix(14, 3, u), 8), seed + 31 + i, 3, 0.05), m: T(x + 12, 380, z), mat: 10 });
  }
};
const workerLine = (items: Item[], seed: number, x0: number, z: number, n: number, f: number, dir: number) => {
  const wp = f * 0.28;
  for (let k = 0; k < n; k++) {
    const wx = x0 + dir * k * 95, wz = z - (k % 2) * 30;
    items.push(...place(worker(wp + k * 1.3, k), mul(T(wx, Math.abs(Math.sin(wp + k * 1.3)) * 4, wz), RY(dir > 0 ? 90 : -90))).map((it, i) => ({ ...it, mesh: boil(it.mesh, seed + 60 + k * 10 + i, 4, 0.04) })));
  }
};
type Stage = { items: Item[]; cam: { target: V3; elev: number; dist: number }; floor: V3; wall: V3 };
const stage = (scene: number, lt: number, f: number): Stage => {
  const seed = Math.floor(f / 3);
  const items: Item[] = [
    { mesh: once("flC", () => plane(-3000, -1800, 3000, 2000)), mat: 0, noCast: true },
    { mesh: once("wlC", () => plane(-3000, -1900, 3000, 1900)), m: mul(T(0, 1700, -1800), [1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0]), mat: 1, noCast: true },
  ];
  let cam = { target: [0, 520, 0] as V3, elev: 10, dist: 2600 }, floor = COL0, wall = COL1;
  const enter = clamp01(lt / 1.2), ee = 1 - Math.pow(1 - enter, 3);
  const idle = Math.sin(f * 0.12) * 2.5;
  if (scene === 0) {
    pyr(items, seed, -330, -700, 1.0); pyr(items, seed, 480, -1100, 0.8, 40, 1);
    moonAt(items, seed, 330, 1180 + Math.sin(f * 0.04) * 8, -900, 1.0);
    palm(items, seed, 430, -200, f);
    cleoItems(items, seed, mix(-600, 40, ee), 250, -8 + Math.sin(f * 0.07) * 6, 1.35, clamp01((lt - 1.3) / 0.4) * Math.sin(f * 0.22), enter < 1 ? Math.abs(Math.sin(f * 0.55)) * 9 : idle);
    cam = { target: [0, 520, 0], elev: 9, dist: 2500 };
  } else if (scene === 1) {
    pyr(items, seed, 0, -620, 1.25);
    const dx = mix(-60, 190, clamp01(lt / 5));
    workerLine(items, seed, dx - 360, 120, 4, f, 1);
    const rope: V3[] = [[dx - 360 + 3 * 95 + 40, 100, 120], [dx - 200, 60, 80], [dx + 40, 40, 20]];
    items.push({ mesh: boil(tube(rope, () => 4, 6), seed + 80, 3, 0.05), mat: 11 });
    items.push({ mesh: boil(once("sled", () => box(-80, 0, -60, 80, 18, 60)), seed + 81, 3, 0.03), m: T(dx + 90, 0, 10), mat: 11 });
    items.push({ mesh: boil(once("blk", () => box(-60, 0, -45, 60, 80, 45)), seed + 90, 5, 0.02), m: T(dx + 90, 18, 10), mat: 7 });
    palm(items, seed, -520, -200, f);
    cam = { target: [0, 400, 0], elev: 12, dist: 2150 };
  } else if (scene === 2) {
    pyr(items, seed, -420, -1400, 0.9); palm(items, seed, 430, -150, f);
    cleoItems(items, seed, 0, 180, -6 + Math.sin(f * 0.07) * 8, 1.6, clamp01((lt - 0.8) / 0.4) * Math.sin(f * 0.22), idle);
    cam = { target: [0, 560, 0], elev: 8, dist: 2500 };
  } else if (scene === 3) {
    floor = COL18; wall = COL17;
    for (let k = 0; k < 40; k++) items.push({ mesh: once("star", () => sphere(5, 8, 4)), m: T(-1400 + rnd(k, 1) * 2800, 200 + rnd(k, 2) * 1500, -1750), mat: 13, noCast: true });
    moonAt(items, seed, 520, 1180, -1500, 0.8);
    items.push(...place(astro(f * 0.18, clamp01((lt - 1) / 0.5) * (0.6 + 0.4 * Math.sin(f * 0.25))), mul(T(0, 0, 180), mul(RY(-8 + Math.sin(f * 0.07) * 6), Sc(1.9)))).map((it, i) => ({ ...it, mesh: it.mat === 13 ? boil(it.mesh, seed + 100 + i, 4, 0.03) : it.mesh })));
    cam = { target: [0, 520, 0], elev: 8, dist: 2500 };
  } else if (scene === 4) {
    pyr(items, seed, -380, -500, 0.6); palm(items, seed, 520, -300, f);
    cleoItems(items, seed, 0, 220, 0, 1.15, Math.sin(f * 0.2) * 0.5, idle);
    items.push(...place(astro(f * 0.1, 0.3), mul(T(400, 0, 60), mul(RY(-25), Sc(1.0)))));
    cam = { target: [0, 380, 0], elev: 12, dist: 2600 };
  } else if (scene === 5) {
    pyr(items, seed, 120, -330, 1.55); pyr(items, seed, -700, -900, 0.9, 40, 1);
    cleoItems(items, seed, -190, 250, 28 + Math.sin(f * 0.06) * 4, 1.3, 0, idle, -0.05);
    cam = { target: [0, 620, 0], elev: 3, dist: 2400 };
  } else {
    pyr(items, seed, -380, -800, 1.0); pyr(items, seed, 460, -1100, 0.8, 40, 1); palm(items, seed, 440, -200, f);
    const hop = Math.abs(Math.sin(f * 0.28)) * 45 * clamp01((lt - 0.6) / 0.3);
    cleoItems(items, seed, 0, 220, Math.sin(f * 0.1) * 10, 1.45, 1, hop);
    cam = { target: [0, 560, 0], elev: 9, dist: 2500 };
  }
  return { items, cam, floor, wall };
};

export const drawFrame: Draw = (f10, t, ctx) => {
  const f = f10 * 3;
  const sec = f / 30;
  let scene = 0;
  for (let i = 0; i < TL.starts.length; i++) if (sec >= TL.starts[i]) scene = i;
  const lt = sec - TL.starts[scene];
  const { w, h, ss, fb, g } = t;
  const S = stage(scene, lt, f);
  const { items } = S;
  COL[0] = S.floor; COL[1] = S.wall;
  const cam = lookCam(w, h, ss, S.cam.target, S.cam.elev, 0, S.cam.dist, 1);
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
  present(ctx, t, { exposure: 0.95, tone: "aces", sat: 1.06, vignette: 0.22 });
};

const FONT = "'DejaVu Sans', Arial, sans-serif";
const Pill: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", left: 0, right: 0, bottom: 190, display: "flex", justifyContent: "center" }}>
    <div style={{ background: "rgba(20,18,24,0.88)", color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 60, padding: "16px 36px", borderRadius: 40, textAlign: "center", maxWidth: 940 }}>{text}</div>
  </div>
);
const Label: React.FC<{ big: string; small?: string; top?: number; color?: string; size?: number }> = ({ big, small, top = 150, color = "#fff", size = 120 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", fontFamily: FONT, fontWeight: 900, color, textShadow: "0 4px 0 rgba(0,0,0,0.35)" }}>
    <div style={{ fontSize: size }}>{big}</div>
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
  const p = Math.min(1, lt / 1.2);
  return (
    <AbsoluteFill>
      {scene === 0 ? <Label big="Which is closer?" small="Pyramid or Moon landing" top={140} size={100} /> : null}
      {scene === 1 ? <Label big="about 2560 BC" small="The Great Pyramid is built" /> : null}
      {scene === 2 ? <><Label big="30 BC" small="Cleopatra dies" /><Bar label="Pyramid to Cleopatra" val={1} frac={p} color="#c8372d" top={420} /></> : null}
      {scene === 3 ? <><Label big="AD 1969" small="The Moon landing" /><Bar label="Cleopatra to Moon landing" val={0.8} frac={p} color="#4aa3df" top={420} /></> : null}
      {scene === 4 ? <><Bar label="Pyramid to Cleopatra" val={1} frac={p} color="#c8372d" top={170} /><Bar label="Cleopatra to Moon landing" val={0.8} frac={p} color="#4aa3df" top={360} /></> : null}
      {scene === 6 ? <Label big="History is longer than it feels" top={150} color="#fff" /> : null}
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
export const CleoShort = Host;

import React, { useLayoutEffect } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { TL } from "../timeline_trojan";
import {
  FloorTex, I, Item, bloom, boxBlur1, M34, MB, Mesh, RY, RZ, S as Sc, Shadow, T, V3,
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



/* ---------- Rig v2: humanoids with legs, elbows, eyes, blinks; word cues ---------- */
COL[20] = hex("#c58b3a"); COL[21] = hex("#5f8f6b"); COL[22] = hex("#7d7a6a"); COL[23] = hex("#3b3a4a"); COL[24] = hex("#e8c15a");
COL[25] = hex("#6a5a4a"); COL[28] = hex("#4a6a8a"); COL[29] = hex("#2a2a30"); COL[30] = hex("#efe8d6");
COL[31] = hex("#7a4a9a"); COL[32] = hex("#b8a46a"); COL[33] = hex("#c9955a"); COL[34] = hex("#e8742a"); COL[35] = hex("#6e6a66"); COL[36] = hex("#a9c46a"); COL[37] = hex("#7f9a46"); COL[38] = hex("#e9c9a0");
const RX = (deg: number): M34 => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0]; };
const wordsOf = (scene: number) => TL.words[scene + 1] as unknown as { w: string; a: number; b: number }[];
const cue = (scene: number, w: string, occ = 0): number => {
  const hits = (scene < 0 ? (TL.words[0] as unknown as { w: string; a: number; b: number }[]) : wordsOf(scene)).filter((x) => x.w === w);
  return hits.length > occ ? hits[occ].a : 1e9;
};
const prog = (sec: number, t0: number, d: number) => clamp01((sec - t0) / d);
const ease = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
const limbD = (a: V3, k: V3, c: V3, r0: number, r1: number, mat: number): Part => {
  const b: V3 = [2 * k[0] - (a[0] + c[0]) / 2, 2 * k[1] - (a[1] + c[1]) / 2, 2 * k[2] - (a[2] + c[2]) / 2];
  const path: V3[] = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8, u = 1 - t;
    path.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1], u * u * a[2] + 2 * u * t * b[2] + t * t * c[2]]);
  }
  return [tube(path, (t) => mix(r0, r1, t), 8), undefined, mat];
};
type Outfit = "soldier" | "trojan" | "priest" | "archaeo" | "host";
type HOpt = { outfit: Outfit; ph?: number; walk?: number; hl: V3; hr: V3; yaw?: number; pitch?: number; mouth?: number; blink?: number; brow?: number; hop?: number; look?: [number, number]; shield?: boolean; spear?: boolean };
const human = (o: HOpt): Part[] => {
  const ph = o.ph ?? 0, w = o.walk ?? 0, hop = o.hop ?? 0;
  const bob = Math.abs(Math.sin(ph)) * 7 * w + hop;
  const outfit = o.outfit;
  const tunicMat = outfit === "soldier" ? 14 : outfit === "trojan" || outfit === "host" ? 28 : outfit === "priest" ? 30 : 32;
  const long = outfit === "priest";
  const P: Part[] = [];
  // legs
  if (!long) for (const s of [-1, 1]) {
    const sw = Math.sin(ph + (s > 0 ? 0 : Math.PI));
    const hip: V3 = [s * 26, 205 + bob, 0], foot: V3 = [s * 28, Math.max(0, Math.cos(ph + (s > 0 ? 0 : Math.PI))) * 26 * w + 8, sw * 60 * w];
    const knee: V3 = [s * 30, (hip[1] + foot[1]) / 2, (hip[2] + foot[2]) / 2 + 30 + 28 * Math.max(0, Math.cos(ph + (s > 0 ? 0 : Math.PI))) * w];
    P.push(limbD(hip, knee, foot, 19, 14, 3), sph(18, outfit === "soldier" ? 25 : 3, foot[0], foot[1] + 6, foot[2] + 20, 1, 0.55, 1.9));
  }
  const tunic = once(`tun${outfit}`, () => lathe(long
    ? [[0, 8], [78, 8], [72, 40], [58, 160], [50, 240], [60, 290], [58, 318], [0, 326]]
    : [[0, 150], [70, 150], [76, 175], [58, 235], [52, 290], [60, 312], [0, 326]], 32, 50));
  P.push([tunic, T(0, bob, 0), tunicMat]);
  if (outfit === "soldier") P.push([once("cuirass", () => lathe([[0, 215], [60, 215], [64, 260], [66, 310], [42, 332], [0, 334]], 28, 50)), T(0, bob, 0), 20]);
  if (outfit === "priest") P.push([once("stole", () => lathe([[0, 300], [64, 296], [66, 316], [0, 330]], 28, 60)), T(0, bob, 0), 31]);
  P.push([once("neckH", () => cyl(18, 15, 30, 12)), T(0, 322 + bob, 0), 3]);
  // arms with elbows
  for (const s of [-1, 1]) {
    const hand = s < 0 ? o.hl : o.hr, sh: V3 = [s * 66, 312 + bob, 0];
    const el: V3 = [(sh[0] + hand[0]) / 2 + s * 18, (sh[1] + hand[1]) / 2 - 32, (sh[2] + hand[2]) / 2 - 14];
    P.push(limbD(sh, el, hand, 14, 11, outfit === "priest" ? 30 : 3), sph(13, 3, hand[0], hand[1], hand[2]), sph(22, tunicMat === 14 ? 20 : tunicMat, sh[0], sh[1], 0));
  }
  if (o.shield) P.push([once("shield", () => sphere(78, 20, 10)), mul(T(o.hl[0] + 6, o.hl[1] + 10, o.hl[2] + 36), Sc(1, 1, 0.26)), 20]);
  if (o.spear) { const h = o.hr; P.push([once("spear", () => cyl(5, 5, 420, 8)), T(h[0], h[1] - 150, h[2]), 25], [once("spearT", () => cyl(11, 0, 50, 8)), T(h[0], h[1] + 268, h[2]), 22]); }
  // head group
  const yaw = o.yaw ?? 0, pitch = o.pitch ?? 0, blink = o.blink ?? 0, mouth = o.mouth ?? 0, brow = o.brow ?? 0;
  const H: M34 = mul(T(0, 380 + bob, 0), mul(RY(yaw), RX(pitch)));
  const hp = (r: number, mat: number, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1): Part => [once(`sp${r}`, () => sphere(r, 20, 10)), mul(H, mul(T(x, y, z), Sc(sx, sy, sz))), mat];
  const lk = o.look ?? [0, 0];
  P.push(hp(40, 3, 0, 0, 0, 0.94, 1.1, 0.94));
  for (const s of [-1, 1]) {
    P.push(hp(7.5, 13, s * 15, 8, 35, 1.25, 0.85 * (1 - blink * 0.9), 0.5), hp(3.8, 12, s * 15 + lk[0] * 3, 8 + lk[1] * 2, 39, 1, 1 - blink * 0.9, 1), hp(1.6, 13, s * 15 + lk[0] * 3 + 1.5, 8 + lk[1] * 2 + 1.8, 42, 1, 1 - blink * 0.9, 1),
      hp(10, outfit === "priest" ? 15 : 4, s * 15, 21 + brow * 5, 34, 1.5, 0.28, 0.5));
  }
  P.push(hp(7, 3, 0, -6, 43, 0.9, 1.1, 0.9));
  P.push(hp(8, 12, 0, -20, 36, 1.5, 0.12 + 0.9 * mouth, 0.4), hp(5, 14, 0, -18 + mouth * 5, 40, 1.9, 0.25, 0.45), hp(5, 14, 0, -22 - mouth * 7, 40, 1.7, 0.25, 0.45));
  if (outfit === "soldier") {
    P.push([once("helm", () => lathe([[44, -4], [48, 14], [42, 36], [22, 52], [0, 56]], 24, 50)), mul(H, T(0, 6, -2)), 20],
      [once("crest", () => tube([[0, 52, -42], [0, 80, -12], [0, 82, 22], [0, 62, 46]], () => 8, 8, false)), H, 14]);
  } else if (outfit === "host") {
    P.push(hp(42, 4, 0, 10, -8, 1, 0.95, 1));
  } else if (outfit === "trojan") {
    P.push([once("cap", () => lathe([[42, 6], [42, 26], [24, 52], [0, 66]], 24, 50)), mul(H, mul(T(0, 8, 0), RX(18))), 14]);
  } else if (outfit === "priest") {
    P.push(hp(44, 15, 0, 8, -14, 1, 0.9, 0.9), hp(30, 15, 0, -30, 26, 1, 1.1, 0.7), hp(9, 15, 0, -16, 41, 2.4, 0.5, 0.6));
  } else {
    P.push([once("hat", () => lathe([[0, 42], [44, 40], [92, 30], [96, 36], [48, 46], [30, 60], [0, 62]], 28, 40)), mul(H, T(0, 4, 0)), 32]);
  }
  return P;
};
const horseParts = (items: Item[], seed: number, x: number, z: number, yaw: number, sc: number, hatch: number, f: number, wheel = 0) => {
  const M: M34 = mul(T(x, 0, z), mul(RY(yaw), Sc(sc)));
  const add = (mesh: Mesh, m: M34, mat: number, b = 6) => items.push({ mesh: boil(mesh, seed + mat, b, 0.015), m: mul(M, m), mat });
  const breathe = 1 + Math.sin(f * 0.12) * 0.01;
  add(once("hBody", () => sphere(150, 36, 18)), mul(T(0, 400, 0), Sc(1.55, 0.95 * breathe, 0.78)), 33);
  add(once("hNeck", () => tube([[170, 420, 0], [230, 520, 0], [270, 640, 0]], (t) => mix(86, 52, t), 14)), I, 33);
  add(once("hHead", () => tube([[260, 650, 0], [330, 640, 0], [410, 600, 0]], (t) => mix(56, 30, t), 14)), I, 33);
  add(once("hEar", () => cyl(14, 2, 55, 8)), T(268, 690, 24), 33, 3); add(once("hEar", () => cyl(14, 2, 55, 8)), T(268, 690, -24), 33, 3);
  items.push({ mesh: once("hEye", () => sphere(9, 10, 6)), m: mul(M, T(345, 650, 36)), mat: 12 }, { mesh: once("hEye", () => sphere(9, 10, 6)), m: mul(M, T(345, 650, -36)), mat: 12 });
  add(once("hMane", () => tube([[170, 520, 0], [215, 600, 0], [250, 690, 0]], () => 24, 8)), T(0, 40, 0), 25, 3);
  add(once("hTail", () => tube([[-220, 440, 0], [-290, 400, 0], [-300, 280, 0]], (t) => mix(28, 12, t), 8)), I, 25, 3);
  for (const [lx, lz] of [[110, 70], [110, -70], [-110, 70], [-110, -70]] as [number, number][]) add(once("hLeg", () => cyl(34, 22, 330, 12)), T(lx, 40, lz), 33, 4);
  add(once("hBase", () => box(-210, 0, -130, 210, 40, 130)), I, 25, 2);
  for (const [wx, wz] of [[-140, 140], [140, 140], [-140, -140], [140, -140]] as [number, number][]) add(once("wheel", () => lathe([[0, 0], [62, 0], [62, 26], [0, 26]], 20, 60)), mul(T(wx, 40, wz > 0 ? wz : wz - 26), mul([1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0], RZ(wheel))), 25, 2);
  // hatch in the flank
  add(once("hatchHole", () => box(-70, 280, 112, 70, 430, 124)), I, 29, 1);
  add(once("hatchDoor", () => box(-70, -150, 0, 70, 0, 12)), T(0, 430 - hatch * 150, 124 + 2 + hatch * 6), 25, 3);
  void RZ;
};
const troy = (items: Item[], seed: number, gate: number, glow = 0) => {
  const W = (x0: number, x1: number, h = 330) => items.push({ mesh: boil(box(x0, 0, -60, x1, h, 60), seed, 6, 0.012), m: T(0, 0, -620), mat: 7 });
  W(-1400, -530); W(-270, 1400); W(-530, -270, 0);
  items.push({ mesh: boil(box(-530, 260, -60, -270, 330, 60), seed, 5, 0.012), m: T(0, 0, -620), mat: 7 });
  for (let k = 0; k < 14; k++) { const x = -1300 + k * 200; if (x > -560 && x < -240) continue; items.push({ mesh: once("merl", () => box(-34, 330, -50, 34, 390, 50)), m: T(x, 0, -620), mat: 7 }); }
  for (const tx of [-640, -160 + 1000]) items.push({ mesh: boil(once("tower", () => lathe([[0, 0], [120, 0], [112, 460], [140, 470], [140, 520], [0, 520]], 24, 40)), seed + 1, 6, 0.012), m: T(tx, 0, -620), mat: 7 });
  for (const sgn of [-1, 1]) items.push({ mesh: boil(once("door", () => box(0, 0, -14, 130, 262, 14)), seed + 2, 3, 0.02), m: mul(T(-400 + sgn * 130, 0, -620), RY(-sgn * gate * 100 * (sgn < 0 ? -1 : 1) + (sgn < 0 ? 0 : 180))), mat: 25 });
  // city behind
  [[-300, 480, 160], [0, 700, 210], [400, 560, 180], [-700, 760, 200], [700, 800, 220]].forEach(([x, z, h], i) => {
    items.push({ mesh: boil(box(-110, 0, -90, 110, h, 90), seed + 3 + i, 5, 0.012), m: T(x, 0, -620 - z), mat: 7 });
    items.push({ mesh: once("roof", () => lathe([[0, 0], [150, 0], [0, 70]], 4, 10)), m: mul(T(x, h, -620 - z), RY(45)), mat: 16 });
  });
  void glow;
};
const flame = (items: Item[], x: number, y: number, z: number, f: number, k: number, sc = 1) => {
  const fl = Math.sin(f * 0.7 + k * 2.3) * 0.25 + 1;
  items.push({ mesh: once("flm", () => sphere(40, 12, 6)), m: mul(T(x + Math.sin(f * 0.5 + k) * 6, y + 40 * fl * sc, z), Sc(0.8 * sc, 1.7 * fl * sc, 0.8 * sc)), mat: k % 2 ? 34 : 24, noCast: true });
  items.push({ mesh: once("flm2", () => sphere(24, 10, 6)), m: mul(T(x, y + 30 * sc, z + 10), Sc(0.7 * sc, 1.4 * sc * fl, 0.7 * sc)), mat: 14, noCast: true });
};
const smoke = (items: Item[], x: number, y0: number, z: number, f: number, k: number) => {
  const t = ((f * 2.2 + k * 130) % 700) / 700;
  for (let j = 0; j < 2; j++) { const u = (t + j / 2) % 1; items.push({ mesh: once("smk", () => sphere(40, 10, 6)), m: mul(T(x + Math.sin(f * 0.05 + k + j) * 30 + u * 50, y0 + u * 480, z), Sc(0.45 + u * 0.9, 0.45 + u * 0.7, 0.45 + u * 0.9)), mat: 35, noCast: true }); }
};
const ship = (items: Item[], seed: number, x: number, z: number, sc: number) => {
  const M: M34 = mul(T(x, 6, z), Sc(sc));
  items.push({ mesh: boil(once("hullT", () => lathe([[0, 0], [70, 10], [130, 60], [170, 130], [175, 150], [160, 150], [120, 90], [0, 40]], 24, 40)), seed, 5, 0.02), m: mul(M, Sc(2.3, 1, 1)), mat: 25 });
  items.push({ mesh: once("mastT", () => cyl(10, 8, 520, 8)), m: mul(M, T(0, 130, 0)), mat: 25 });
  items.push({ mesh: once("sailT", () => box(-6, 250, -160, 6, 620, 160)), m: mul(M, T(8, -100, 0)), mat: 30 });
};


const paperSet = (items: Item[]) => {
  [[-900, -1500, 3.4, 0.55, 36], [350, -1680, 4.0, 0.72, 37], [1150, -1480, 3.0, 0.52, 36]].forEach(([x, z, sx, sy, m], i) =>
    items.push({ mesh: once("hillP", () => sphere(200, 24, 12)), m: mul(T(x, -40, z), Sc(sx, sy, 0.1)), mat: m, noCast: true }));
  for (let k = 0; k < 9; k++) {
    const x = -1500 + k * 380 + (k % 2) * 90, z = -1180 - (k % 3) * 160, h = 300 + (k % 4) * 60;
    items.push({ mesh: once("trunkP", () => box(-14, 0, -6, 14, 1, 6)), m: mul(T(x, 0, z), Sc(1, h, 1)), mat: 11, noCast: true });
    items.push({ mesh: once("canopyP", () => sphere(120, 20, 10)), m: mul(T(x, h + 70, z), Sc(1.0 + (k % 3) * 0.2, 1.1, 0.12)), mat: [10, 36, 37][k % 3], noCast: true });
  }
};
type Cam = { target: V3; elev: number; yaw: number; dist: number; zoom?: number };
type Stage = { items: Item[]; cam: Cam; floor: V3; wall: V3; exposure: number };
const GATE = -400;
const stage = (scene: number, lt: number, f: number, dur: number): Stage => {
  const sceneIdx = scene;
  const seed = Math.floor(f / 3);
  const sec = f / 30;
  const p = clamp01(lt / dur);
  const items: Item[] = [
    { mesh: once("flC", () => plane(-3000, -1800, 3000, 2000, 0, 20, 20)), mat: 0, noCast: true },
    { mesh: once("wlC", () => plane(-3000, -1900, 3000, 1900, 0, 12, 12)), m: mul(T(0, 1700, -1800), [1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0]), mat: 1, noCast: true },
  ];
  const SKY = hex("#8fb6cf"), SAND = hex("#d2b274"), DUSK = hex("#2a3358"), NIGHTF = hex("#4a4a5e");
  let cam: Cam = { target: [0, 420, 0], elev: 9, yaw: 0, dist: 2500 };
  let floor = SAND, wall = SKY, exposure = 0.95;
  const blink = (k: number) => (((sec * 1.0 + k * 0.37) % 3.1) < 0.14 ? 1 : 0);
  const hookScene = scene === 0;
  scene = scene - 1;
  const dress = (parts: Part[], M: M34, k: number) => items.push(...place(parts, M).map((it, i) => ({ ...it, mesh: [3, 14, 28, 30, 32, 15, 20].includes(it.mat) && i % 2 === 0 ? boil(it.mesh, seed + 100 + k * 7 + i, 4, 0.03) : it.mesh })));
  if (hookScene) {
    // Cold open: eyes glowing in the dark hatch, then a violent pull-back to the horse at the gates
    const pull = ease(prog(sec, 0.35, 3.3));
    wall = hex("#05060e"); floor = hex("#14182a"); exposure = 0.85;
    troy(items, seed, 0);
    horseParts(items, seed, 0, 0, 0, 1.0, 1, f);
    const eyes = [[-40, 340], [10, 340], [-12, 390], [42, 392]] as [number, number][];
    eyes.forEach(([ex, ey], k) => {
      const bl = ((sec * 1 + k * 0.7) % 2.4) < 0.12 ? 0.1 : 1;
      for (const dx of [-10, 10]) {
        items.push({ mesh: once("eyeW", () => sphere(9, 10, 6)), m: mul(T(ex + dx, ey, 122), Sc(1.3, bl, 0.5)), mat: 13 });
        items.push({ mesh: once("eyeP", () => sphere(4.5, 8, 5)), m: T(ex + dx + Math.sin(sec * 1.2 + k) * 3, ey, 126), mat: 12 });
      }
    });
    items.push({ mesh: once("moonN", () => sphere(120, 30, 14)), m: T(560, 1300, -1500), mat: 8, noCast: true });
    const shake = Math.max(0, 1 - (sec - cue(-1, "exist")) * 2) * (sec >= cue(-1, "exist") ? 1 : 0) * 18;
    cam = { target: [Math.sin(f * 1.1) * shake + mix(8, 0, pull), mix(372, 430, pull), 0], elev: mix(1, 8, pull), yaw: mix(-3, 12, pull), dist: 2700, zoom: mix(3.6, 1, pull * pull * (3 - 2 * pull)) };
    return { items, cam, floor, wall, exposure };
  }
  if (scene === 0 || scene === 1 || scene === 2 || scene === 3 || scene === 8) paperSet(items);
  if (scene === 0) {
    troy(items, seed, 0);
    const charge = prog(sec, TL.starts[1] + 0.3, 2.4), stop = cue(0, "break") - 0.1;
    const halt = sec > stop ? ease((sec - stop) / 0.5) : 0;
    [0, 1, 2].forEach((k) => {
      const x = mix(-980 + k * 250, -330 + k * 250, charge) - halt * 160;
      const ph = sec * 7 + k;
      const yawv = mix(90, -90, halt);
      const walk = sec > stop + 0.4 ? 0.8 : 1;
      dress(human({ outfit: "soldier", ph, walk, yaw: 0, hl: [-70, 280, 40], hr: [74, 330 + Math.sin(ph) * 14, 40], mouth: sec < stop ? Math.abs(Math.sin(sec * 11 + k)) : 0, brow: halt, blink: blink(k), shield: true, spear: true }), mul(T(x, 0, 250 - k * 50), mul(RY(yawv), Sc(0.95))), k);
    });
    if (sec > stop - 0.4) for (let k = 0; k < 7; k++) {
      const t0 = stop - 0.3 + k * 0.1, tt = clamp01((sec - t0) / 0.9);
      if (tt > 0 && tt < 1) items.push({ mesh: boil(once("rock", () => sphere(34, 12, 6)), seed + k, 5, 0.04), m: T(-300 + k * 50, 520 - tt * tt * 470, -560 + tt * 700), mat: 35 });
    }
    cam = { target: [-120, 420, 0], elev: 9, yaw: mix(-14, 8, ease(p)), dist: mix(2900, 2150, ease(p)) };
  } else if (scene === 1) {
    troy(items, seed, 0);
    items.push({ mesh: once("sea", () => plane(-3000, -1700, 3000, -1000, 3)), mat: 28, noCast: true });
    const rise = ease(prog(sec, cue(1, "giant") - 0.1, 0.9));
    if (rise > 0.01) horseParts(items, seed, 120, 0, 0, 0.1 + 0.9 * rise, 0, f);
    [-1, 1].forEach((s, k) => {
      const hit = Math.sin(sec * 9 + k * 1.5);
      const x = 120 + s * 380 * (0.85);
      dress(human({ outfit: "soldier", walk: 0, yaw: s < 0 ? 40 : -40, hl: [-60, 270, 60], hr: [66, 340 + hit * 90, 70 + Math.max(0, hit) * 30], pitch: 4, blink: blink(k) }), mul(T(x, 0, 220), RY(s < 0 ? 62 : -62)), k + 3);
      if (sec > cue(1, "built") - 0.2) items.push({ mesh: once("hammer", () => box(-26, -10, -10, 26, 10, 10)), m: mul(T(x + s * -10, 0, 220), mul(RY(s < 0 ? 62 : -62), T(66, 340 + hit * 90 + 10, 80 + Math.max(0, hit) * 30))), mat: 25 });
    });
    const sail = prog(sec, cue(1, "sail") - 0.2, 2.8);
    [0, 1, 2].forEach((k) => ship(items, seed + k, mix(-900, 1300, ease(sail)) + k * 360 - 500, -1250 - k * 40, 0.65));
    cam = { target: [60, 380, 0], elev: 9, yaw: mix(10, -12, ease(p)), dist: mix(2600, 2200, ease(p)) };
  } else if (scene === 2) {
    troy(items, seed, 1);
    items.push({ mesh: once("sea", () => plane(-3000, -1700, 3000, -1000, 3)), mat: 28, noCast: true });
    horseParts(items, seed, 520, 60, 0, 0.9, 0, f);
    const arrive = prog(sec, TL.starts[3] + 0.1, 3.0), gift = ease(prog(sec, cue(2, "gift") - 0.1, 0.5)), vic = prog(sec, cue(2, "victory") - 0.15, 0.4);
    [0, 1, 2].forEach((k) => {
      const x = mix(GATE + 40 - k * 90, -240 + k * 230, ease(arrive));
      const walking = arrive < 1 ? 1 : 0;
      const hopv = vic > 0 ? Math.abs(Math.sin(sec * 9 + k)) * 34 : 0;
      const armsUp = vic > 0 ? 1 : gift;
      dress(human({ outfit: "trojan", ph: sec * 6 + k, walk: walking, hop: hopv, yaw: 70 * (1 - vic * 0.6), pitch: -14 * (1 - vic), hl: [-70 - armsUp * 30, 270 + armsUp * 140 * (vic > 0 ? 1 : 0.2), 40], hr: [70 + armsUp * 30, 270 + armsUp * 140 * (vic > 0 ? 1 : 0.2), 40], mouth: vic > 0 ? Math.abs(Math.sin(sec * 12 + k)) : gift * 0.7, brow: gift, blink: blink(k) }), mul(T(x, 0, 200 + (k % 2) * 60), mul(RY(90 - vic * 70), Sc(1.0))), k + 6);
    });
    cam = { target: [180, 420, 0], elev: 8, yaw: mix(-12, 10, ease(p)), dist: mix(2500, 2000, ease(p)) };
  } else if (scene === 3) {
    troy(items, seed, 1);
    horseParts(items, seed, 480, -20, 0, 0.85, 0, f);
    const run = ease(prog(sec, TL.starts[4] + 0.1, 1.4)), beg = sec > cue(3, "begged") - 0.1 ? 1 : 0;
    const shake = sec > cue(3, "not") - 0.1 ? Math.sin(sec * 10) * 38 : 0;
    const x = mix(-760, 0, run);
    dress(human({ outfit: "priest", ph: sec * 7, walk: run < 1 ? 1 : 0, yaw: shake, pitch: -4, hl: [-84, 330 + beg * 60 + Math.sin(sec * 8) * 10 * beg, 90 + beg * 20], hr: [84, 330 + beg * 60 + Math.cos(sec * 8) * 10 * beg, 90 + beg * 20], mouth: beg * Math.abs(Math.sin(sec * 11)), brow: beg, blink: blink(1) }), mul(T(x, 0, 260), mul(RY(mix(90, 0, run)), Sc(1.15))), 20);
    const ignore = ease(prog(sec, cue(3, "listened") - 0.7, 0.6));
    [0, 1].forEach((k) => dress(human({ outfit: "trojan", ph: sec * 5, walk: ignore * 0.6, yaw: mix(40, 20, ignore), hl: [-62, 245, 40], hr: [62, 245, 40], blink: blink(k + 4) }), mul(T(-300 + k * 760, 0, 60), RY(mix(-60 + k * 120, 160 * (k ? -1 : 1), ignore))), 30 + k));
    cam = { target: [0, 460, 0], elev: 8, yaw: mix(10, -8, ease(p)), dist: mix(2100, 1650, ease(p)) };
    void beg;
  } else if (scene === 4) {
    const dusk = ease(prog(sec, TL.starts[5] + 2, 3.5));
    wall = mix3(SKY, DUSK, dusk); floor = mix3(SAND, NIGHTF, dusk); exposure = mix(0.95, 0.8, dusk);
    troy(items, seed, 1);
    const pull = ease(prog(sec, TL.starts[5] + 0.2, 2.9));
    const hx = mix(560, GATE + 20, pull);
    horseParts(items, seed, hx, -40, 180, 0.85, 0, f, -pull * 700);
    [0, 1, 2].forEach((k) => {
      const x = hx - 380 - k * 90, walking = pull < 1 ? 1 : 0;
      dress(human({ outfit: "trojan", ph: sec * 6 + k, walk: walking, yaw: 0, hl: [-60, 250, 60], hr: [60, 250, 60], blink: blink(k) }), mul(T(x + 60, 0, 130 + (k % 2) * 40), RY(-90)), 40 + k);
    });
    const rope: V3[] = [[hx - 200, 90, -40], [hx - 300, 200, 90], [hx - 400, 250, 140]];
    items.push({ mesh: once("rp", () => tube(rope, () => 5, 6)), mat: 25 });
    const party = prog(sec, cue(4, "celebrated") - 0.1, 3);
    if (party > 0) [0, 1, 2, 3].forEach((k) => dress(human({ outfit: "trojan", ph: sec * 8, hop: Math.abs(Math.sin(sec * 7 + k)) * 40, yaw: Math.sin(sec * 3 + k) * 30, hl: [-80, 380 + Math.sin(sec * 9 + k) * 30, 40], hr: [80, 380 + Math.cos(sec * 9 + k) * 30, 40], mouth: Math.abs(Math.sin(sec * 10 + k)), brow: 1 }), mul(T(-720 + k * 220, 0, 380 - (k % 2) * 80), Sc(1)), 50 + k));
    cam = { target: [-170, 420, 0], elev: 8, yaw: mix(-8, 12, ease(p)), dist: mix(3000, 2500, ease(p)) };
  } else if (scene === 5) {
    wall = DUSK; floor = NIGHTF; exposure = 0.8;
    const open = ease(prog(sec, cue(5, "hollow") - 0.1, 0.5));
    horseParts(items, seed, 0, 0, 0, 1.0, open, f);
    const eyes = [[-40, 340], [10, 340], [-12, 390], [42, 392]] as [number, number][];
    if (open > 0.2) eyes.forEach(([ex, ey], k) => {
      const bl = ((sec * 1 + k * 0.7) % 2.4) < 0.12 ? 0.1 : 1;
      items.push({ mesh: once("eyeW", () => sphere(9, 10, 6)), m: mul(T(ex - 10, ey, 122), Sc(1.2, bl, 0.5)), mat: 13 }, { mesh: once("eyeW", () => sphere(9, 10, 6)), m: mul(T(ex + 10, ey, 122), Sc(1.2, bl, 0.5)), mat: 13 });
      items.push({ mesh: once("eyeP", () => sphere(4.5, 8, 5)), m: T(ex - 10 + Math.sin(sec * 1.2 + k) * 3, ey, 126), mat: 12 }, { mesh: once("eyeP", () => sphere(4.5, 8, 5)), m: T(ex + 10 + Math.sin(sec * 1.2 + k) * 3, ey, 126), mat: 12 });
    });
    items.push({ mesh: once("moonN", () => sphere(120, 30, 14)), m: T(-560, 1300, -1500), mat: 8, noCast: true });
    cam = { target: [20, 370, 0], elev: 6, yaw: mix(-22, 18, ease(p)), dist: mix(2500, 1300, ease(p)) };
  } else if (scene === 6) {
    wall = DUSK; floor = NIGHTF; exposure = 0.82;
    troy(items, seed, ease(prog(sec, cue(6, "opened"), 1.0)));
    horseParts(items, seed, GATE + 20, -40, 180, 0.85, 1, f);
    // soldiers slide down a rope from the hatch
    const hx = GATE + 20;
    const rope: V3[] = [[hx + 20, 280, 40], [hx + 24, 150, 90], [hx + 30, 0, 120]];
    items.push({ mesh: once("rp2", () => tube(rope, () => 5, 6)), mat: 25 });
    [0, 1, 2].forEach((k) => {
      const t0 = cue(6, "climbed") - 0.1 + k * 0.45, d = prog(sec, t0, 1.0), onRope = d < 1 ? 1 : 0;
      if (sec < t0 - 0.01) return;
      const y = mix(300, 0, d), x = mix(hx + 20, hx + 120 + k * 120, ease(prog(sec, t0 + 1.0, 1.6)));
      const run = ease(prog(sec, t0 + 1.0, 1.6)) > 0 && ease(prog(sec, t0 + 1.0, 1.6)) < 1 ? 1 : 0;
      dress(human({ outfit: "soldier", ph: sec * 9 + k, walk: run, yaw: 0, hl: onRope ? [-26, 420, 70] : [-70, 280, 40], hr: onRope ? [26, 470, 70] : [74, 330, 40], brow: 1, mouth: 0.1, shield: !onRope, spear: !onRope, blink: 0 }), mul(T(x, y, 120 + k * 10), mul(RY(onRope ? 20 : -90), Sc(0.9))), 60 + k);
    });
    const army = prog(sec, cue(6, "opened") + 0.3, 2.8);
    if (army > 0) [0, 1, 2, 3, 4].forEach((k) => dress(human({ outfit: "soldier", ph: sec * 9 + k, walk: 1, yaw: 0, hl: [-70, 280, 40], hr: [74, 330 + Math.sin(sec * 9 + k) * 14, 40], mouth: Math.abs(Math.sin(sec * 12 + k)), shield: true, spear: true }), mul(T(mix(1300 + k * 130, GATE - 60 - k * 40, ease(army)), 0, -300 + k * 30), mul(RY(-90), Sc(0.9))), 70 + k));
    items.push({ mesh: once("moonN", () => sphere(120, 30, 14)), m: T(560, 1300, -1500), mat: 8, noCast: true });
    cam = { target: [-200, 400, 0], elev: 7, yaw: mix(16, -12, ease(p)), dist: mix(2300, 2800, ease(p)) };
  } else if (scene === 7) {
    const dawn = ease(prog(sec, TL.starts[8] + 1.4, 2.0));
    wall = mix3(hex("#40201c"), hex("#e8883a"), dawn); floor = mix3(hex("#3a2a2a"), hex("#c08a58"), dawn); exposure = 1.0;
    troy(items, seed, 1);
    [[-300, 160], [0, 210], [400, 180], [-700, 200], [700, 220]].forEach(([x, h], i) => { const z = [-1100, -1330, -1180, -1240, -1260][i]; [0, 1].forEach((k) => flame(items, x + k * 60 - 30, h + 60, z + 120, f, i + k, 1.7)); smoke(items, x, h + 200, z, f, i); });
    [-1000, 200, 900].forEach((x, i) => { flame(items, x, 330, -620, f, 9 + i, 1.5); smoke(items, x, 380, -600, f, 5 + i); });
    items.push({ mesh: once("sunR", () => sphere(150, 28, 14)), m: T(0, 260 + dawn * 340, -1700), mat: 24, noCast: true });
    cam = { target: [0, 400 + p * 120, 0], elev: 6, yaw: mix(-12, 12, ease(p)), dist: mix(1900, 3100, ease(p)) };
  } else if (scene === 8) {
    // archaeologist at the real site; the horse is not there
    troy(items, seed, 0);
    [[-200, -120, 0.4], [150, -40, 0.7], [330, -150, 0.3]].forEach(([x, z, r], i) => items.push({ mesh: boil(box(-70, 0, -50, 70, 90, 50), seed + i, 6, 0.03), m: mul(T(x, 0, z), RY(r * 100)), mat: 7 }));
    const brush = Math.sin(sec * 7);
    dress(human({ outfit: "archaeo", walk: 0, yaw: -25, pitch: 14, hl: [-60, 250, 80], hr: [70 + brush * 30, 180, 120], blink: blink(2), brow: 0.4 }), mul(T(-150, 0, 280), RY(25)), 80);
    const rev = ease(prog(sec, cue(8, "no") - 0.2, 0.5));
    if (rev > 0) {
      items.push({ mesh: once("ghostBox", () => box(-130, 0, -90, 130, 24, 90)), m: T(380, 0, 130), mat: 25 });
      horseParts(items, seed, 380, 130, 0, 0.18 * rev, 0, f);
    }
    cam = { target: [60, 400, 0], elev: 9, yaw: mix(-10, 10, ease(p)), dist: mix(2600, 2000, ease(p)) };
  } else {
    wall = hex("#2a3358"); floor = hex("#3a4060"); exposure = 0.95;
    for (let k = 0; k < 50; k++) items.push({ mesh: once("star", () => sphere(5, 8, 4)), m: T(-1500 + rnd(k, 1) * 3000, 300 + rnd(k, 2) * 1500, -1750), mat: 13, noCast: true });
    items.push({ mesh: once("moonN", () => sphere(120, 30, 14)), m: T(-480, 980, -1500), mat: 8, noCast: true });
    horseParts(items, seed, 0, 0, mix(-35, 35, ease(p)), 0.95, 0, f);
    cam = { target: [0, 400, 0], elev: 8, yaw: mix(-14, 14, ease(p)), dist: mix(2700, 2100, ease(p)) };
  }
  return { items, cam, floor, wall, exposure };
};
function mix3(a: V3, b: V3, t: number): V3 { return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]; }

export let OUTRO_MODE = false;
export const setOutro = (v: boolean) => { OUTRO_MODE = v; };
export const drawFrame: Draw = (f10, t, ctx) => {
  const f = f10 * 3;
  const sec = f / 30;
  let scene = 0;
  for (let i = 0; i < TL.starts.length; i++) if (sec >= TL.starts[i]) scene = i;
  const lt = sec - TL.starts[scene];
  const { w, h, ss, fb, g } = t;
  const S = OUTRO_MODE ? outroStage(f10 / 10) : stage(scene, lt, f, TL.d[scene]);
  const { items } = S;
  COL[0] = S.floor; COL[1] = S.wall;
  const cam = lookCam(w, h, ss, S.cam.target, S.cam.elev, S.cam.yaw, S.cam.dist, S.cam.zoom ?? 1);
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
  {
    const n = w * h, zf = S.cam.dist, zz = g.z;
    const coc = new Float32Array(n), R = new Float32Array(n), G = new Float32Array(n), B = new Float32Array(n), D = new Float32Array(n), tmp = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const dz = Math.abs(zz[i] - zf) / zf;
      const c = Math.min(1, Math.max(0, (dz - 0.07) * 2.6));
      coc[i] = c;
      R[i] = fb[i * 3] * c; G[i] = fb[i * 3 + 1] * c; B[i] = fb[i * 3 + 2] * c; D[i] = c;
    }
    const rad = Math.round(9 * ss);
    boxBlur1(R, tmp, w, h, rad, 2); boxBlur1(G, tmp, w, h, rad, 2); boxBlur1(B, tmp, w, h, rad, 2); boxBlur1(D, tmp, w, h, rad, 2);
    for (let i = 0; i < n; i++) {
      const c = coc[i]; if (c <= 0 || D[i] < 1e-5) continue;
      const k = c * Math.min(1, D[i] * 6);
      fb[i * 3] += (R[i] / D[i] - fb[i * 3]) * k; fb[i * 3 + 1] += (G[i] / D[i] - fb[i * 3 + 1]) * k; fb[i * 3 + 2] += (B[i] / D[i] - fb[i * 3 + 2]) * k;
    }
    bloom(t, 0.85, 0.12, 6);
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



const HookText: React.FC<{ sec: number }> = ({ sec }) => {
  const hw = TL.words[0] as unknown as { w: string; a: number }[];
  const t1 = hw.find((x) => x.w === "ended")?.a ?? 1.4, t2 = hw.find((x) => x.w === "exist")?.a ?? 3;
  const slam = (t0: number) => { const k = Math.max(0, Math.min(1, (sec - t0) / 0.18)); return { opacity: k, transform: `scale(${1.5 - 0.5 * k})` }; };
  return (
    <AbsoluteFill style={{ fontFamily: "'DejaVu Sans', Arial, sans-serif", fontWeight: 900, textAlign: "center", color: "#fff", textShadow: "0 6px 0 rgba(0,0,0,0.6)" }}>
      <div style={{ position: "absolute", top: 150, width: "100%", fontSize: 76, whiteSpace: "nowrap", ...slam(0.05) }}>ONE WOODEN HORSE</div>
      <div style={{ position: "absolute", top: 275, width: "100%", fontSize: 66, whiteSpace: "nowrap", color: "#ffd36b", ...slam(t1 - 0.1) }}>ENDED A 10-YEAR WAR</div>
      <div style={{ position: "absolute", top: 380, width: "100%", fontSize: 86, whiteSpace: "nowrap", color: "#ff5a4a", ...slam(t2 - 0.15) }}>BUT DID IT EXIST?</div>
    </AbsoluteFill>
  );
};
const Overlay: React.FC = () => {
  const f10 = useCurrentFrame();
  const sec = (f10 * 3) / 30;
  let scene = 0;
  for (let i = 0; i < TL.starts.length; i++) if (sec >= TL.starts[i]) scene = i;
  const hook = scene === 0;
  scene = scene - 1;
  const cap = TL.caps.filter((c) => c.a <= sec && sec <= c.b).slice(-1)[0];
  const at = (s: number, w: string, occ = 0) => { const h = (TL.words[s + 1] as unknown as { w: string; a: number }[]).filter((x) => x.w === w); return h.length > occ ? h[occ].a : 1e9; };
  const show = (t0: number, t1 = 1e9) => Math.max(0, Math.min(1, (sec - t0) / 0.3)) * (1 - Math.max(0, Math.min(1, (sec - t1) / 0.3)));
  return (
    <AbsoluteFill>
      {hook ? <HookText sec={sec} /> : null}
      {scene === 0 ? <div style={{ opacity: show(0.2, 4.0) }}><Label big="10 years of war" size={96} top={150} /></div> : null}
      {scene === 1 ? <div style={{ opacity: show(at(1, "giant") - 0.2) }}><Label big="A giant wooden horse" size={84} top={150} /></div> : null}
      {scene === 2 ? <div style={{ opacity: show(at(2, "gift") - 0.2) }}><Label big="A gift?" size={120} top={150} /></div> : null}
      {scene === 3 ? <div style={{ opacity: show(at(3, "begged") - 0.2) }}><Label big="Do not trust it!" size={90} top={150} color="#ffd36b" /></div> : null}
      {scene === 4 ? <div style={{ opacity: show(at(4, "celebrated") - 0.2) }}><Label big="Celebrating all night" size={84} top={150} /></div> : null}
      {scene === 5 ? <div style={{ opacity: show(at(5, "hollow") - 0.2) }}><Label big="Hollow!" size={130} top={150} color="#ff6b5a" /></div> : null}
      {scene === 6 ? <div style={{ opacity: show(at(6, "opened") - 0.3) }}><Label big="The gates open" size={96} top={150} color="#ffd36b" /></div> : null}
      {scene === 7 ? <div style={{ opacity: show(0.3) }}><Label big="Troy burns" size={110} top={150} /></div> : null}
      {scene === 8 ? <><div style={{ opacity: show(at(8, "archaeologists") - 0.2, at(8, "but") - 0.1) }}><Label big="The real Troy" small="Turkey" size={96} top={150} /></div><div style={{ opacity: show(at(8, "but") - 0.1) }}><Label big="No wooden horse found" size={84} top={150} color="#ff6b5a" /></div></> : null}
      {scene === 9 ? <div style={{ opacity: show(at(9, "trojan") - 0.4) }}><Label big="Trojan horse" small="still a word today" size={110} top={150} color="#ffd36b" /></div> : null}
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
export const TroyShort = Host;

/* ---------- clay outro: host waves, clay Like / Share / Subscribe buttons ---------- */
const back = (x: number) => { const k = clamp01(x), c1 = 1.9, c3 = c1 + 1; return k === 0 ? 0 : 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
const OT = { like: 0.4, share: 0.6, sub: 1.08, done: 1.75 };   // button times, matched to the spoken words
const BTN = { like: { x: -230, y: 1050, w: 250, h: 120 }, share: { x: 230, y: 1050, w: 250, h: 120 }, sub: { x: 0, y: 840, w: 520, h: 140 } };
const outroStage = (sec: number): Stage => {
  const f = Math.round(sec * 30), seed = Math.floor(f / 3);
  const items: Item[] = [
    { mesh: once("flC", () => plane(-3000, -1800, 3000, 2000, 0, 20, 20)), mat: 0, noCast: true },
    { mesh: once("wlC", () => plane(-3000, -1900, 3000, 1900, 0, 12, 12)), m: mul(T(0, 1700, -1800), [1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0]), mat: 1, noCast: true },
  ];
  const btn = (b: { x: number; y: number; w: number; h: number }, t0: number, mat: number, press = 0, key: string) => {
    const s = back((sec - t0) / 0.35);
    if (s <= 0.01) return;
    const sy = s * (1 - 0.25 * press);
    items.push({ mesh: boil(once(`btn${key}`, () => box(-b.w / 2, -b.h / 2, -30, b.w / 2, b.h / 2, 30)), seed + key.length, 4, 0.02), m: mul(T(b.x, b.y - (1 - sy) * b.h * 0.5, 0), Sc(s, sy, s)), mat });
  };
  const pressLike = sec > OT.like + 0.1 && sec < OT.like + 0.45 ? Math.sin((sec - OT.like - 0.1) / 0.35 * Math.PI) : 0;
  const subbed = sec > OT.done;
  btn(BTN.like, OT.like, 14, pressLike, "like"); btn(BTN.share, OT.share, 28, 0, "share"); btn(BTN.sub, OT.sub, subbed ? 35 : 14, sec > OT.done - 0.05 && sec < OT.done + 0.15 ? 1 : 0, "sub");
  if (subbed) {
    const s = back((sec - OT.done - 0.05) / 0.3);
    items.push({ mesh: once("bellB", () => sphere(40, 14, 8)), m: mul(T(BTN.sub.x + 340, BTN.sub.y + 10 + Math.sin(sec * 20) * 6, 20), Sc(s * 0.9, s * 1.1, s * 0.9)), mat: 24 });
  }
  // confetti burst from the subscribe button
  if (sec > OT.done) for (let k = 0; k < 26; k++) {
    const tt = sec - OT.done, a = (k / 26) * 6.2832 + k, sp = 260 + (k % 5) * 90;
    items.push({ mesh: once("conf", () => sphere(14, 8, 5)), m: T(BTN.sub.x + Math.cos(a) * sp * tt, BTN.sub.y + Math.sin(a) * sp * tt * 0.9 + 320 * tt - 520 * tt * tt, 60), mat: [14, 24, 28, 10, 20][k % 5], noCast: true });
  }
  const hop = sec > OT.done - 0.1 ? Math.abs(Math.sin((sec - OT.done + 0.1) * 11)) * 40 : 0;
  const waveY = 360 + Math.sin(sec * 14) * 40;
  const enter = clamp01(sec / 0.4);
  const parts = human({ outfit: "host", ph: sec * 8, walk: enter < 1 ? 1 : 0, hop, yaw: Math.sin(sec * 3) * 10, hl: [-70, 250, 40], hr: [100, waveY + 30 + (sec > OT.done - 0.1 ? 100 : 0), 40], mouth: sec > 0.35 && sec < 2.25 ? Math.abs(Math.sin(sec * 13)) * 0.8 : 0.1, brow: 1, blink: 0 });
  items.push(...place(parts, mul(T(mix(-700, 0, 1 - Math.pow(1 - enter, 3)), 0, 200), Sc(1.5))).map((it, i) => ({ ...it, mesh: [3, 28, 4].includes(it.mat) && i % 2 === 0 ? boil(it.mesh, seed + 900 + i, 4, 0.03) : it.mesh })));
  return { items, cam: { target: [0, 590, 0], elev: 0, yaw: 0, dist: 2500 }, floor: hex("#e3c78a"), wall: hex("#4fa3a5"), exposure: 1.0 };
};
const OutroOverlay: React.FC = () => {
  const f10 = useCurrentFrame();
  const sec = f10 / 10;
  const subbed = sec > OT.done;
  const at = (b: { x: number; y: number }) => ({ left: 540 + b.x - 300, top: 960 - (b.y - 590) - 40, width: 600, textAlign: "center" as const });
  const pop = (t0: number) => ({ opacity: clamp01((sec - t0) / 0.15), transform: `scale(${back((sec - t0) / 0.35)})` });
  const style = { position: "absolute" as const, fontFamily: FONT, fontWeight: 900, color: "#fff", textShadow: "0 4px 0 rgba(0,0,0,0.35)", fontSize: 52 };
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 84, color: "#fff", textShadow: "0 5px 0 rgba(0,0,0,0.35)", ...pop(0.05) }}>Enjoyed the video?</div>
      <div style={{ ...style, ...at(BTN.like), width: 500, left: 540 + BTN.like.x - 250, ...pop(OT.like) }}>LIKE</div>
      <div style={{ ...style, ...at(BTN.share), width: 500, left: 540 + BTN.share.x - 250, ...pop(OT.share) }}>SHARE</div>
      <div style={{ ...style, ...at(BTN.sub), fontSize: 56, ...pop(OT.sub) }}>{subbed ? "SUBSCRIBED" : "SUBSCRIBE"}</div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 190, display: "flex", justifyContent: "center" }}>
        <div style={{ background: "rgba(20,18,24,0.88)", color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 58, padding: "16px 36px", borderRadius: 40 }}>Like, share and subscribe!</div>
      </div>
    </AbsoluteFill>
  );
};
const OutroHost: React.FC = () => {
  const f = useCurrentFrame();
  const ref = React.useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    setOutro(true);
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d"); if (!ctx) return;
    drawFrame(f, makeTarget(1080, 1920, 1), ctx);
  }, [f]);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <canvas ref={ref} width={1080} height={1920} style={{ width: 1080, height: 1920, position: "absolute", left: 0, top: 0 }} />
      <OutroOverlay />
    </AbsoluteFill>
  );
};
export const ClayOutro = OutroHost;

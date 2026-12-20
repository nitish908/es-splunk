import React, { useLayoutEffect } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { TL } from "../timeline_trojan3";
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
type Outfit = "soldier" | "trojan" | "priest" | "archaeo" | "host" | "cleo" | "worker" | "astro" | "greek" | "scientist" | "diver" | "sailor";
type HOpt = { outfit: Outfit; ph?: number; walk?: number; hl: V3; hr: V3; yaw?: number; pitch?: number; mouth?: number; blink?: number; brow?: number; hop?: number; look?: [number, number]; shield?: boolean; spear?: boolean; prop?: "ankh" | "staff" | "hammer" | "lens" | "none"; propHand?: "l" | "r" };
const TUNIC: Record<Outfit, number> = { soldier: 14, trojan: 28, priest: 30, archaeo: 32, host: 28, cleo: 30, worker: 30, astro: 13, greek: 30, scientist: 23, diver: 22, sailor: 28 };
const LONGROBE: Outfit[] = ["priest", "cleo", "scientist"];
const human = (o: HOpt): Part[] => {
  const ph = o.ph ?? 0, w = o.walk ?? 0, hop = o.hop ?? 0;
  const bob = Math.abs(Math.sin(ph)) * 7 * w + hop;
  const outfit = o.outfit;
  const tunicMat = TUNIC[outfit];
  const long = LONGROBE.includes(outfit);
  const sealed = outfit === "astro" || outfit === "diver";
  const legMat = outfit === "astro" ? 13 : outfit === "diver" ? 22 : 3;
  const footMat = outfit === "soldier" ? 25 : outfit === "astro" ? 19 : outfit === "diver" ? 11 : 3;
  const P: Part[] = [];
  if (!long) for (const s of [-1, 1]) {
    const sw = Math.sin(ph + (s > 0 ? 0 : Math.PI));
    const hip: V3 = [s * 26, 205 + bob, 0], foot: V3 = [s * 28, Math.max(0, Math.cos(ph + (s > 0 ? 0 : Math.PI))) * 26 * w + 8, sw * 60 * w];
    const knee: V3 = [s * 30, (hip[1] + foot[1]) / 2, (hip[2] + foot[2]) / 2 + 30 + 28 * Math.max(0, Math.cos(ph + (s > 0 ? 0 : Math.PI))) * w];
    P.push(limbD(hip, knee, foot, outfit === "astro" ? 23 : 19, outfit === "astro" ? 19 : 14, legMat), sph(outfit === "astro" ? 22 : 18, footMat, foot[0], foot[1] + 6, foot[2] + 20, 1, 0.55, 1.9));
  }
  const prof: [number, number][] =
    outfit === "cleo" ? [[0, 8], [66, 8], [60, 70], [50, 200], [46, 240], [52, 285], [56, 318], [0, 326]]
    : outfit === "scientist" ? [[0, 14], [74, 14], [66, 100], [56, 200], [52, 250], [60, 290], [60, 316], [0, 326]]
    : outfit === "priest" ? [[0, 8], [78, 8], [72, 40], [58, 160], [50, 240], [60, 290], [58, 318], [0, 326]]
    : outfit === "worker" ? [[0, 150], [68, 150], [74, 172], [60, 236], [0, 242]]
    : outfit === "astro" ? [[0, 150], [74, 150], [70, 200], [66, 260], [68, 310], [40, 336], [0, 340]]
    : outfit === "diver" ? [[0, 130], [80, 130], [74, 220], [66, 290], [60, 318], [0, 326]]
    : [[0, 150], [70, 150], [76, 175], [58, 235], [52, 290], [60, 312], [0, 326]];
  P.push([once(`tun${outfit}`, () => lathe(prof, 32, 50)), T(0, bob, 0), tunicMat]);
  if (outfit === "worker") P.push([once("wTorso", () => lathe([[0, 228], [54, 230], [58, 270], [62, 312], [40, 334], [0, 336]], 28, 50)), T(0, bob, 0), 3]);
  if (outfit === "soldier") P.push([once("cuirass", () => lathe([[0, 215], [60, 215], [64, 260], [66, 310], [42, 332], [0, 334]], 28, 50)), T(0, bob, 0), 20]);
  if (outfit === "priest") P.push([once("stole", () => lathe([[0, 300], [64, 296], [66, 316], [0, 330]], 28, 60)), T(0, bob, 0), 31]);
  if (outfit === "cleo") P.push([once("cCollar", () => lathe([[24, 316], [74, 304], [82, 292], [72, 284], [24, 296], [24, 316]], 32, 60)), T(0, bob, 0), 5], [once("cCollar2", () => lathe([[40, 310], [64, 303], [68, 297], [40, 302]], 32, 60)), T(0, bob, 0), 6],
    [once("cBelt", () => lathe([[50, 196], [56, 196], [56, 212], [50, 212]], 28, 60)), T(0, bob, 0), 5]);
  if (outfit === "astro") P.push([once("aPack", () => box(-44, 200, -86, 44, 330, -40)), T(0, bob, 0), 19], [once("aChest", () => box(-22, 250, 52, 22, 290, 62)), T(0, bob, 0), 24]);
  if (outfit === "diver") P.push([once("dCol", () => lathe([[46, 312], [74, 318], [74, 336], [46, 330]], 28, 60)), T(0, bob, 0), 5]);
  P.push([once("neckH", () => cyl(18, 15, 30, 12)), T(0, 322 + bob, 0), 3]);
  const handProp = (h: V3, mat: number) => h;
  void handProp;
  for (const s of [-1, 1]) {
    const hand = s < 0 ? o.hl : o.hr, sh: V3 = [s * 66, 312 + bob, 0];
    const el: V3 = [(sh[0] + hand[0]) / 2 + s * 18, (sh[1] + hand[1]) / 2 - 32, (sh[2] + hand[2]) / 2 - 14];
    const armMat = outfit === "worker" || outfit === "greek" || outfit === "cleo" || outfit === "sailor" || outfit === "archaeo" ? 3 : outfit === "priest" ? 30 : tunicMat === 14 ? 3 : tunicMat;
    P.push(limbD(sh, el, hand, outfit === "astro" ? 18 : 14, 11, armMat), sph(outfit === "astro" ? 16 : 13, outfit === "astro" ? 19 : 3, hand[0], hand[1], hand[2]), sph(22, outfit === "worker" || outfit === "cleo" ? 3 : tunicMat === 14 ? 20 : tunicMat, sh[0], sh[1], 0));
  }
  if (o.shield) P.push([once("shield", () => sphere(78, 20, 10)), mul(T(o.hl[0] + 6, o.hl[1] + 10, o.hl[2] + 36), Sc(1, 1, 0.26)), 20]);
  if (o.spear) { const h = o.hr; P.push([once("spear", () => cyl(5, 5, 420, 8)), T(h[0], h[1] - 150, h[2]), 25], [once("spearT", () => cyl(11, 0, 50, 8)), T(h[0], h[1] + 268, h[2]), 22]); }
  const ph2 = o.propHand === "l" ? o.hl : o.hr;
  if (o.prop === "ankh") {
    const loop: V3[] = []; for (let i = 0; i <= 16; i++) { const a = (i / 16) * 6.2832; loop.push([Math.cos(a) * 16, 52 + Math.sin(a) * 20, 0]); }
    P.push([once("ankhL", () => tube(loop, () => 5, 8, false)), T(ph2[0], ph2[1], ph2[2]), 5], [once("ankhB", () => box(-5, -34, -5, 5, 34, 5)), T(ph2[0], ph2[1], ph2[2]), 5], [once("ankhA", () => box(-26, 28, -5, 26, 38, 5)), T(ph2[0], ph2[1], ph2[2]), 5]);
  } else if (o.prop === "staff") P.push([once("staffP", () => cyl(6, 6, 520, 8)), T(ph2[0], ph2[1] - 220, ph2[2]), 25]);
  else if (o.prop === "hammer") P.push([once("hamP", () => box(-26, -10, -10, 26, 10, 10)), T(ph2[0], ph2[1] + 10, ph2[2] + 6), 25]);
  else if (o.prop === "lens") P.push([once("lensP", () => lathe([[26, 0], [30, 5], [30, 11], [26, 16], [22, 11], [22, 5]], 20, 60)), mul(T(ph2[0], ph2[1] + 30, ph2[2] + 20), RX(90)), 29], [once("lensH", () => cyl(4, 4, 50, 6)), T(ph2[0], ph2[1] - 30, ph2[2]), 25]);
  const yaw = o.yaw ?? 0, pitch = o.pitch ?? 0, blink = o.blink ?? 0, mouth = o.mouth ?? 0, brow = o.brow ?? 0;
  const H: M34 = mul(T(0, 380 + bob, 0), mul(RY(yaw), RX(pitch)));
  const hp = (r: number, mat: number, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1): Part => [once(`sp${r}`, () => sphere(r, 20, 10)), mul(H, mul(T(x, y, z), Sc(sx, sy, sz))), mat];
  const lk = o.look ?? [0, 0];
  P.push(hp(40, 3, 0, 0, 0, 0.94, 1.1, 0.94));
  if (!sealed) {
    const kohl = outfit === "cleo";
    for (const s of [-1, 1]) {
      if (kohl) P.push(hp(8.2, 12, s * 15.3, 8, 34.2, 1.48, 0.7 * (1 - blink * 0.9), 0.5));
      P.push(hp(7.5, 13, s * 15, 8, 35, 1.25, 0.85 * (1 - blink * 0.9), 0.5), hp(3.8, 12, s * 15 + lk[0] * 3, 8 + lk[1] * 2, 39, 1, 1 - blink * 0.9, 1), hp(1.6, 13, s * 15 + lk[0] * 3 + 1.5, 8 + lk[1] * 2 + 1.8, 42, 1, 1 - blink * 0.9, 1),
        hp(10, outfit === "priest" || outfit === "scientist" ? 15 : 4, s * 15, 21 + brow * 5, 34, 1.5, kohl ? 0.4 : 0.28, 0.5));
    }
    P.push(hp(7, 3, 0, -6, 43, 0.9, 1.1, 0.9));
    P.push(hp(8, 12, 0, -20, 36, 1.5, 0.12 + 0.9 * mouth, 0.4), hp(5, 14, 0, -18 + mouth * 5, 40, 1.9, 0.25, 0.45), hp(5, 14, 0, -22 - mouth * 7, 40, 1.7, 0.25, 0.45));
  }
  if (outfit === "soldier") {
    P.push([once("helm", () => lathe([[44, -4], [48, 14], [42, 36], [22, 52], [0, 56]], 24, 50)), mul(H, T(0, 6, -2)), 20], [once("crest", () => tube([[0, 52, -42], [0, 80, -12], [0, 82, 22], [0, 62, 46]], () => 8, 8, false)), H, 14]);
  } else if (outfit === "host") P.push(hp(42, 4, 0, 10, -8, 1, 0.95, 1));
  else if (outfit === "trojan") P.push([once("cap", () => lathe([[42, 6], [42, 26], [24, 52], [0, 66]], 24, 50)), mul(H, mul(T(0, 8, 0), RX(18))), 14]);
  else if (outfit === "priest") P.push(hp(44, 15, 0, 8, -14, 1, 0.9, 0.9), hp(30, 15, 0, -30, 26, 1, 1.1, 0.7), hp(9, 15, 0, -16, 41, 2.4, 0.5, 0.6));
  else if (outfit === "archaeo") P.push([once("hat", () => lathe([[0, 42], [44, 40], [92, 30], [96, 36], [48, 46], [30, 60], [0, 62]], 28, 40)), mul(H, T(0, 4, 0)), 32]);
  else if (outfit === "cleo") {
    P.push(hp(45, 4, 0, 6, -12, 1, 1.04, 1), hp(46, 4, 0, -22, -24, 1.02, 1.5, 0.85),
      [once("cBand", () => lathe([[42, -4], [47, -4], [47, 6], [42, 6]], 32, 60)), mul(H, T(0, 28, -8)), 5],
      hp(21, 14, 0, 66, -10), [once("hornL", () => tube([[-18, 56, 0], [-42, 66, 0], [-52, 92, 0], [-34, 110, 0]], (t) => mix(8, 3, t), 10)), mul(H, T(0, 0, -10)), 5],
      [once("hornR", () => tube([[18, 56, 0], [42, 66, 0], [52, 92, 0], [34, 110, 0]], (t) => mix(8, 3, t), 10)), mul(H, T(0, 0, -10)), 5], hp(10, 5, 0, 42, 38, 0.6, 1.4, 0.6));
  } else if (outfit === "worker") P.push(hp(41, 4, 0, 10, -8, 1, 0.88, 1));
  else if (outfit === "greek") P.push(hp(43, 4, 0, 10, -8, 1, 0.95, 1), hp(31, 4, 0, -26, 24, 1, 1.1, 0.75), hp(9, 4, 0, -12, 40, 2.4, 0.5, 0.6));
  else if (outfit === "scientist") {
    const loop = (cx: number) => { const p: V3[] = []; for (let i = 0; i <= 14; i++) { const a = (i / 14) * 6.2832; p.push([cx + Math.cos(a) * 12, 8 + Math.sin(a) * 12, 49]); } return p; };
    P.push(hp(43, 15, 0, 12, -10, 1, 0.9, 0.95), hp(9, 15, 0, -13, 41, 2.6, 0.5, 0.6), [once("gL2", () => tube(loop(-15), () => 1.9, 6, false)), H, 29], [once("gR2", () => tube(loop(15), () => 1.9, 6, false)), H, 29]);
  } else if (outfit === "sailor") P.push(hp(43, 14, 0, 14, -6, 1, 0.7, 1));
  else if (outfit === "astro") P.push(hp(58, 13, 0, 4, -2), hp(40, 24, 0, 2, 26, 1.05, 0.8, 0.55));
  else if (outfit === "diver") P.push(hp(60, 5, 0, 4, 0), hp(16, 6, 0, 4, 54, 1, 1, 0.5), hp(14, 6, -44, 4, 36, 0.5, 1, 1), hp(14, 6, 44, 4, 36, 0.5, 1, 1),
    [once("hose", () => tube([[0, 20, -50], [0, 80, -110], [60, 190, -100], [50, 380, -60]], () => 7, 8, false)), H, 29]);
  return P;
};
const horseParts = (items: Item[], seed: number, x: number, z: number, yaw: number, sc: number, hatch: number, f: number, wheel = 0, side = true, belly = -1) => {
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
  if (side) {
    add(once("hatchHole", () => box(-70, 280, 112, 70, 430, 124)), I, 29, 1);
    add(once("hatchDoor", () => box(-70, -150, 0, 70, 0, 12)), T(0, 430 - hatch * 150, 124 + 2 + hatch * 6), 25, 3);
  }
  if (belly >= 0) {   // trapdoor in the belly: the panel slides sideways to open
    add(once("bellyHole", () => box(-70, 244, -70, 70, 262, 70)), I, 12, 1);
    add(once("bellyDoor", () => box(-72, -6, -72, 72, 6, 72)), T(belly * 170, 249, 0), 25, 3);
  }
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


/* ---------- v3: bigger walls, torches, interior square, sleepers, belly hatch ---------- */
COL[43] = hex("#fff3c8"); COL[45] = hex("#6f6a6c"); COL[40] = hex("#ff8a2a"); COL[41] = hex("#ffd34a"); COL[42] = hex("#4d4640");
const flame3 = (items: Item[], x: number, y: number, z: number, f: number, k: number, sc = 1) => {
  const fl = Math.sin(f * 0.7 + k * 2.3) * 0.25 + 1;
  items.push({ mesh: once("flm3", () => sphere(30, 12, 6)), m: mul(T(x + Math.sin(f * 0.5 + k) * 4, y + 34 * fl * sc, z), Sc(0.8 * sc, 1.7 * fl * sc, 0.8 * sc)), mat: 40, noCast: true });
  items.push({ mesh: once("flm3b", () => sphere(18, 10, 6)), m: mul(T(x, y + 24 * sc, z + 6), Sc(0.7 * sc, 1.4 * sc * fl, 0.7 * sc)), mat: 41, noCast: true });
};
const torch = (items: Item[], x: number, z: number, f: number, k: number, h = 190) => {
  items.push({ mesh: once("torchPole", () => cyl(6, 5, 1, 8)), m: mul(T(x, 0, z), Sc(1, h, 1)), mat: 25 });
  items.push({ mesh: once("torchCup", () => cyl(16, 10, 22, 10)), m: T(x, h, z), mat: 29 });
  flame3(items, x, h + 20, z, f, k, 1.1);
};
const EXT_WALL_Z = -620;
const troy3 = (items: Item[], seed: number, gate: number, zw = EXT_WALL_Z, city = true) => {
  const H = 700, GX0 = -600, GX1 = -200, GH = 620;
  const W = (x0: number, x1: number, y0: number, y1: number, k: number) => items.push({ mesh: boil(box(x0, y0, -60, x1, y1, 60), seed + k, 6, 0.012), m: T(0, 0, zw), mat: 7 });
  W(-2000, GX0, 0, H, 0); W(GX1, 2000, 0, H, 1); W(GX0, GX1, GH, H, 2);
  for (let x = -1900; x <= 1900; x += 200) { if (x > GX0 - 60 && x < GX1 + 60) continue; items.push({ mesh: once("merl3", () => box(-34, H, -50, 34, H + 70, 50)), m: T(x, 0, zw), mat: 7 }); }
  for (const tx of [-820, 700]) items.push({ mesh: boil(once("tower3", () => lathe([[0, 0], [130, 0], [120, 800], [150, 812], [150, 880], [0, 880]], 24, 40)), seed + 3, 6, 0.012), m: T(tx, 0, zw), mat: 7 });
  items.push({ mesh: once("gateArch", () => box(GX0 - 30, 0, -70, GX0 + 6, GH, 70)), m: T(0, 0, zw), mat: 7 }, { mesh: once("gateArch2", () => box(GX1 - 6, 0, -70, GX1 + 30, GH, 70)), m: T(0, 0, zw), mat: 7 });
  const ang = gate * 100;
  items.push({ mesh: boil(once("doorL", () => box(0, 0, -16, 200, GH - 4, 16)), seed + 4, 3, 0.02), m: mul(T(GX0, 0, zw), RY(ang)), mat: 25 });
  items.push({ mesh: boil(once("doorR", () => box(-200, 0, -16, 0, GH - 4, 16)), seed + 5, 3, 0.02), m: mul(T(GX1, 0, zw), RY(-ang)), mat: 25 });
  if (city) [[-300, 500, 260], [150, 760, 300], [560, 560, 240], [-800, 800, 280], [900, 760, 300]].forEach(([x, z, h], i) => {
    items.push({ mesh: boil(box(-130, 0, -100, 130, h, 100), seed + 6 + i, 5, 0.012), m: T(x, 0, zw - z), mat: 7 });
    items.push({ mesh: once("roof3", () => lathe([[0, 0], [180, 0], [0, 90]], 4, 10)), m: mul(T(x, h, zw - z), RY(45)), mat: 16 });
  });
};
const square = (items: Item[], seed: number, gate: number, f: number, torches = true) => {
  const ZW = -1500;
  troy3(items, seed, gate, ZW, false);
  items.push({ mesh: once("street", () => box(-760, 0, -1500, 260, 5, 600)), m: T(0, 0, 0), mat: 42, noCast: true });
  for (const sx of [-1, 1]) [[-300, 300], [-700, 330], [-1100, 280], [100, 260]].forEach(([z, h], i) => {
    const x = sx < 0 ? -980 : 880;
    items.push({ mesh: boil(box(-160, 0, -150, 160, h, 150), seed + 11 + i + (sx > 0 ? 7 : 0), 5, 0.012), m: T(x, 0, z), mat: 45 });
    items.push({ mesh: once("roof3b", () => lathe([[0, 0], [230, 0], [0, 100]], 4, 10)), m: mul(T(x, h, z), RY(45)), mat: 16 });
  });
  if (torches) { torch(items, -740, -100, f, 1); torch(items, 240, -100, f, 2); torch(items, -740, -900, f, 3); torch(items, 240, -900, f, 4); }
};
const sleeper = (parts: Part[], x: number, z: number, ry: number) => place(parts, mul(T(x, 26, z), mul(RY(ry), RX(-90))));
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

type Cam = { target: V3; elev: number; yaw: number; dist: number; zoom?: number; focus?: number };
type Stage = { items: Item[]; cam: Cam; floor: V3; wall: V3; exposure: number; tint?: V3 };
function mix3(a: V3, b: V3, t: number): V3 { return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]; }
const cw = (i: number, w: string, occ = 0): number => cue(i - 1, w, occ);   // cue by absolute scene index
const GX = -400;                                                              // gate centre
const stage = (scene: number, lt: number, f: number, dur: number): Stage => {
  const seed = Math.floor(f / 3);
  const sec = f / 30;
  const i = scene;
  const p = clamp01(lt / dur);
  const items: Item[] = [
    { mesh: once("flC", () => plane(-4200, -2400, 4200, 2200, 0, 28, 24)), mat: 0, noCast: true },
    { mesh: once("wlC", () => plane(-4600, -1900, 4600, 1900, 0, 16, 12)), m: mul(T(0, 1700, -2300), [1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0]), mat: 1, noCast: true },
  ];
  let cam: Cam = { target: [0, 420, 0], elev: 8, yaw: 0, dist: 2500 };
  let floor = hex("#d2b274"), wall = hex("#8fb6cf"), exposure = 0.97; let nightTint: V3 | undefined;
  const blink = (k: number) => (((sec * 1.0 + k * 0.37) % 3.1) < 0.14 ? 1 : 0);
  const dress = (parts: Part[], M: M34, k: number) => items.push(...place(parts, M).map((it, j) => ({ ...it, mesh: [3, 14, 28, 30, 4, 13, 22, 15].includes(it.mat) && j % 2 === 0 ? boil(it.mesh, seed + 100 + k * 7 + j, 4, 0.03) : it.mesh })));
  const soldier = (x: number, z: number, o: Partial<HOpt>, ry: number, k: number, sc = 1.0) =>
    dress(human({ outfit: "soldier", hl: [-62, 250, 40], hr: [62, 250, 40], blink: blink(k), ...o }), mul(T(x, 0, z), mul(RY(ry), Sc(sc))), 10 + k);
  const soldierIn = (x: number, y: number, z: number, o: Partial<HOpt>, ry: number, k: number, sc: number, clipY: number) =>
    items.push(...place(human({ outfit: "soldier", hl: [-62, 250, 40], hr: [62, 250, 40], blink: 0, ...o }), mul(T(x, y, z), mul(RY(ry), Sc(sc)))).map((it) => ({ ...it, clipY })));
  const trojan = (x: number, z: number, o: Partial<HOpt>, ry: number, k: number, sc = 1.0) =>
    dress(human({ outfit: "trojan", hl: [-62, 250, 40], hr: [62, 250, 40], blink: blink(k + 5), ...o }), mul(T(x, 0, z), mul(RY(ry), Sc(sc))), 30 + k);
  const night = (a: number) => { wall = mix3(wall, hex("#0d1230"), a); floor = mix3(floor, hex("#3b3f58"), a); exposure = mix(exposure, 0.8, a); };
  void night;
  // -------------------------------------------------------------- 0 hook
  if (i === 0) {
    wall = hex("#7e6aa0"); floor = hex("#b99a64"); exposure = 0.95;
    const pull = ease(prog(sec, 0.0, TL.starts[1] - 0.2));
    troy3(items, seed, 0);
    torch(items, -700, -520, f, 1); torch(items, -100, -520, f, 2);
    horseParts(items, seed, 130, -20, 0, 1.0, 0, f, 0, false);
    items.push({ mesh: once("moonN", () => sphere(120, 30, 14)), m: T(900, 1500, -2000), mat: 8, noCast: true });
    cam = { target: [mix(0, 150, pull), mix(360, 470, pull), 0], elev: mix(6, 2, pull), yaw: mix(-12, 5, pull), dist: mix(3600, 2300, pull), zoom: mix(1.0, 1.9, pull * pull), focus: mix(3600, 2300, pull) };
    return { items, cam, floor, wall, exposure, tint: nightTint };
  }
  // -------------------------------------------------------------- 1 soldiers at the walls (tracking shot)
  if (i === 1) {
    troy3(items, seed, 0); torch(items, -1000, -520, f, 3); torch(items, 300, -520, f, 4);
    const charge = ease(prog(sec, TL.starts[1] + 0.05, 2.6)), b = cw(1, "break") - 0.05;
    const hit = sec > b ? ease((sec - b) / 0.5) : 0;
    [0, 1, 2].forEach((k) => {
      const x = mix(-1250 + k * 260, -380 + k * 260, charge) - hit * 150;
      soldier(x, 260 - k * 60, { ph: sec * 7 + k, walk: hit > 0.9 ? 0.2 : 1, hl: [-70, 280, 40], hr: [74, 330 + Math.sin(sec * 7 + k) * 14, 40], mouth: hit < 0.2 ? Math.abs(Math.sin(sec * 11 + k)) : 0, brow: hit, shield: true, spear: true, pitch: -10 * hit }, mix(90, -90, hit), k);
    });
    if (sec > b - 0.4) for (let k = 0; k < 7; k++) {
      const t0 = b - 0.3 + k * 0.1, tt = clamp01((sec - t0) / 0.8);
      if (tt > 0 && tt < 1) items.push({ mesh: boil(once("rock", () => sphere(34, 12, 6)), seed + k, 5, 0.04), m: T(-700 + k * 70, 760 - tt * tt * 720, -560 + tt * 700), mat: 35 });
    }
    const track = mix(-900, -250, charge);
    cam = { target: [track, 360, 0], elev: 5, yaw: mix(-14, 10, p), dist: 2400, zoom: mix(1.1, 2.1, ease(prog(sec, b - 0.2, dur - (b - TL.starts[1])))), focus: 2400 - 200 };
    return { items, cam, floor, wall, exposure, tint: nightTint };
  }
  // -------------------------------------------------------------- 2 the horse is built; it was a trick
  if (i === 2) {
    wall = hex("#9ec0d6"); troy3(items, seed, 0);
    items.push({ mesh: once("sea", () => plane(-4200, 500, 4200, 1300, 3, 8, 6)), mat: 28, noCast: true });
    const rise = ease(prog(sec, cw(2, "giant") - 0.2, 0.9));
    if (rise > 0.01) horseParts(items, seed, 150, -20, 0, 0.1 + 0.9 * rise, 0, f, 0, false);
    [-1, 1].forEach((s, k) => {
      const hit = Math.sin(sec * 9 + k * 1.5), x = 150 + s * 400;
      soldier(x, 220, { walk: 0, yaw: s < 0 ? 40 : -40, hl: [-60, 270, 60], hr: [66, 340 + hit * 90, 70 + Math.max(0, hit) * 30], pitch: 4, prop: "hammer", propHand: "r" }, s < 0 ? 62 : -62, k + 3);
    });
    const trick = ease(prog(sec, cw(2, "trick") - 0.35, 0.35));
    const ship = ease(prog(sec, cw(2, "sail") - 0.3, 2.6));
    for (const [dx, sc, z] of [[0, 1.1, 760], [-700, 0.8, 560]] as [number, number, number][]) {
      const M: M34 = mul(T(mix(-1500, 1700, ship) + dx, 8 + Math.sin(f * 0.15) * 6, z), Sc(sc));
      items.push({ mesh: boil(once("hullT", () => lathe([[0, 0], [70, 10], [130, 60], [170, 130], [175, 150], [160, 150], [120, 90], [0, 40]], 24, 40)), seed, 5, 0.02), m: mul(M, Sc(2.3, 1, 1)), mat: 25 });
      items.push({ mesh: once("mastT", () => cyl(10, 8, 520, 8)), m: mul(M, T(0, 130, 0)), mat: 25 }, { mesh: once("sailT", () => box(-6, 250, -160, 6, 620, 160)), m: mul(M, T(8, -100, 0)), mat: 30 });
    }
    // the sly soldier in the foreground turns to the camera on "trick"
    soldier(mix(-260, -120, trick), 520, { walk: 0, yaw: mix(0, -35, trick), pitch: 0, brow: trick, mouth: 0.1 * trick, hl: [-62, 250, 40], hr: [62, 250, 40] }, mix(35, 8, trick), 9, 1.15);
    const tr = prog(sec, cw(2, "trick") - 0.4, 1.4);
    cam = tr > 0 ? { target: [-140, mix(380, 520, trick), 0], elev: 4, yaw: -4, dist: 2100, zoom: mix(1.2, 2.9, trick), focus: 2100 - 480 }
                 : { target: [mix(-100, 120, p), mix(300, 420, ease(prog(sec, cw(2, "giant"), 1.5))), 0], elev: mix(2, 7, ease(prog(sec, cw(2, "giant") - 0.3, 1.8))), yaw: mix(10, -4, p), dist: 2300, zoom: mix(2.1, 1.0, ease(prog(sec, TL.starts[2] + 0.4, 1.4))), focus: 2300 };
    return { items, cam, floor, wall, exposure, tint: nightTint };
  }
  // -------------------------------------------------------------- 3 discovery (low angle, then a close-up on "gift")
  if (i === 3) {
    troy3(items, seed, 0);
    horseParts(items, seed, 330, 0, 0, 1.05, 0, f, 0, false);
    const arrive = ease(prog(sec, TL.starts[3] + 0.0, 2.2)), gift = ease(prog(sec, cw(3, "gift") - 0.1, 0.4));
    [0, 1, 2].forEach((k) => trojan(mix(-700 + k * 110, -80 + k * 150, arrive), 240 + (k % 2) * 60, { ph: sec * 6 + k, walk: arrive < 0.98 ? 1 : 0, yaw: 62 * (1 - gift * 0.2), pitch: -26, look: [1, 1], mouth: 0.5 * gift, brow: gift, hl: [-62 - gift * 40, 250 + gift * 80, 40], hr: [62 + gift * 40, 250 + gift * 80, 40] }, 90 - gift * 40, k, 1.0));
    cam = { target: [mix(-100, 120, arrive), 430, 0], elev: mix(-1, 3, p), yaw: mix(18, -6, p), dist: 1900, zoom: mix(1.0, 1.0 + 1.9 * gift, 1), focus: 1900 - 150 };
    if (gift > 0.01) cam = { ...cam, target: [mix(120, -20, gift), mix(430, 400, gift), 0], zoom: 1.0 + 1.9 * gift, focus: 1900 - 380 };
    return { items, cam, floor, wall, exposure, tint: nightTint };
  }
  // -------------------------------------------------------------- 4 they circle it and touch it (orbit)
  if (i === 4) {
    troy3(items, seed, 0);
    horseParts(items, seed, 0, 0, 0, 1.05, 0, f, 0, false);
    const ang = mix(-0.5, 2.4, ease(p));
    [0, 1, 2].forEach((k) => {
      const a = ang + k * 2.0, rr = 520;
      const x = Math.cos(a) * rr, z = Math.sin(a) * rr * 0.8 + 60;
      const touch = k === 0 ? ease(prog(sec, cw(4, "touched") - 0.3, 0.4)) : 0;
      trojan(x, z, { ph: sec * 5 + k, walk: touch > 0.5 ? 0 : 0.8, pitch: -15, look: [-1, 0.5], hr: [70, 250 + 60 * touch, 40 + 70 * touch], mouth: 0.15 }, -(a * 57.3) + 180, k + 4, 1.0);
    });
    for (let k = 0; k < 5; k++) items.push({ mesh: once("dust", () => sphere(7, 8, 5)), m: T(-30 + k * 12 + Math.sin(f * 0.2 + k) * 4, 260 - ((f * 2.4 + k * 40) % 200), 90), mat: 7, noCast: true });
    cam = { target: [0, 380, 0], elev: 6, yaw: mix(-70, 70, ease(p)), dist: 2000, zoom: mix(1.2, 1.7, ease(p)), focus: 2000 };
    return { items, cam, floor, wall, exposure, tint: nightTint };
  }
  // -------------------------------------------------------------- 5 the priest
  if (i === 5) {
    troy3(items, seed, 0);
    horseParts(items, seed, 520, -20, 0, 1.0, 0, f, 0, false);
    const run = ease(prog(sec, TL.starts[5] + 0.0, 1.0)), beg = sec > cw(5, "begged") - 0.15 ? 1 : 0;
    const shake = sec > cw(5, "not") - 0.1 ? Math.sin(sec * 10) * 38 : 0;
    dress(human({ outfit: "priest", ph: sec * 7, walk: run < 1 ? 1 : 0, yaw: shake, pitch: -4, hl: [-84, 330 + beg * 60 + Math.sin(sec * 8) * 10 * beg, 90 + beg * 20], hr: [84, 330 + beg * 60 + Math.cos(sec * 8) * 10 * beg, 90 + beg * 20], mouth: beg * Math.abs(Math.sin(sec * 11)), brow: beg, blink: blink(1) }), mul(T(mix(-900, 80, run), 0, 250), mul(RY(mix(90, 0, run)), Sc(1.15))), 20);
    const ignore = ease(prog(sec, cw(5, "listened") - 0.6, 0.6));
    [0, 1].forEach((k) => trojan(-380 + k * 760, 40, { ph: sec * 5, walk: ignore * 0.6, yaw: mix(40, 20, ignore), blink: blink(k + 4) }, mix(-60 + k * 120, 160 * (k ? -1 : 1), ignore), k + 8));
    const close = ease(prog(sec, cw(5, "begged") - 0.2, 0.5));
    cam = { target: [mix(-100, 80, close), mix(440, 470, close), 0], elev: 6, yaw: mix(10, -8, p), dist: 1900, zoom: mix(1.0, 2.2, close) * mix(1, 0.8, ease(prog(sec, cw(5, "listened") - 0.3, 0.8))), focus: 1900 - 250 };
    return { items, cam, floor, wall, exposure, tint: nightTint };
  }
  // -------------------------------------------------------------- 6 the horse is dragged in; the city celebrates
  if (i === 6) {
    const split = cw(6, "celebrated") - 0.15;
    if (sec < split) {
      // tracking shot: through the gate
      wall = hex("#c28a6a"); floor = hex("#a8845a"); exposure = 0.92;
      const q = ease(prog(sec, TL.starts[6], split - TL.starts[6]));
      troy3(items, seed, 1);
      const hz = mix(330, -980, q);
      horseParts(items, seed, GX, hz, 90, 0.82, 0, f, -q * 900, false);
      items.push({ mesh: once("rope6", () => tube([[0, 0, 0], [0, 0, 150], [0, 0, 380]], () => 5, 6, false)), m: T(GX, 120, hz + 340), mat: 25 });
      [-1, 1].forEach((s, k) => trojan(GX + s * 90, hz + 560 + k * 80, { ph: sec * 6.5 + k, walk: 1, hl: [-60, 270, 80], hr: [60, 270, 80], pitch: 6 }, 180, k + 6, 0.95));
      torch(items, -700, -520, f, 1); torch(items, -100, -520, f, 2);
      cam = { target: [GX + mix(150, 0, q), 330, mix(250, -500, q)], elev: mix(8, 4, q), yaw: mix(-22, 4, q), dist: 1800, zoom: mix(1.0, 1.3, q), focus: 1800 };
    } else {
      // inside: party
      const dusk = ease(prog(sec, split, 2.0));
      wall = mix3(hex("#c28a6a"), hex("#1a1f45"), dusk); floor = mix3(hex("#a8845a"), hex("#4a4a62"), dusk); exposure = mix(0.92, 0.82, dusk);
      square(items, seed, 0, f);
      horseParts(items, seed, -140, -600, 0, 0.9, 0, f, 0, false);
      [0, 1, 2, 3, 4].forEach((k) => trojan(-620 + k * 150, -330 - (k % 2) * 160, { ph: sec * 8, hop: Math.abs(Math.sin(sec * 7 + k)) * 40, yaw: Math.sin(sec * 3 + k) * 30, hl: [-80, 380 + Math.sin(sec * 9 + k) * 30, 40], hr: [80, 380 + Math.cos(sec * 9 + k) * 30, 40], mouth: Math.abs(Math.sin(sec * 10 + k)), brow: 1 }, 20 * (k % 2 ? 1 : -1), k + 10, 1.0));
      const rack = ease(prog(sec, split + 1.0, 1.4));
      cam = { target: [-280, 380, mix(-300, -400, rack)], elev: 5, yaw: mix(-18, 10, p), dist: 1900, zoom: mix(1.15, 1.55, rack), focus: mix(1900 - 330, 1900 + 250, rack) };
    }
    return { items, cam, floor, wall, exposure, tint: nightTint };
  }
  // -------------------------------------------------------------- 7 night: the city sleeps, only the horse is awake
  if (i === 7) {
    wall = hex("#0b1030"); floor = hex("#3b3f58"); exposure = 0.62; nightTint = [0.78, 0.9, 1.2];
    square(items, seed, 0, f);
    horseParts(items, seed, -170, -620, 0, 0.9, 0, f, 0, false);
    items.push({ mesh: once("moonN", () => sphere(120, 30, 14)), m: T(500, 1450, -2100), mat: 8, noCast: true });
    const lie = (parts: Part[], x: number, z: number, ry: number) => items.push(...sleeper(parts, x, z, ry));
    [[-640, -240, 80], [-460, -380, 100], [60, -300, -70], [-90, -120, 120]].forEach(([x, z, ry], k) => lie(human({ outfit: "trojan", walk: 0, blink: 1, hl: [-60, 230, 30], hr: [60, 230, 30] }), x, z, ry + k * 20));
    dress(human({ outfit: "soldier", walk: 0, pitch: 28, blink: 1, hl: [-60, 250, 40], hr: [30, 250, 60], spear: true }), mul(T(-250, 0, -1180), mul(RY(0), Sc(0.95))), 40);
    const rock = Math.sin(f * 0.09) * 0.8;
    void rock;
    cam = { target: [mix(-780, -240, ease(p)), mix(180, 340, ease(p)), -300], elev: mix(2, 3, p), yaw: mix(-22, 14, ease(p)), dist: mix(1500, 1900, ease(p)), zoom: mix(1.6, 1.15, ease(p)), focus: mix(1500 - 120, 1900 + 260, ease(p)) };
    return { items, cam, floor, wall, exposure, tint: nightTint };
  }
  // -------------------------------------------------------------- 8 hollow: under the belly, eyes glowing in the dark
  if (i === 8) {
    wall = hex("#0b1030"); floor = hex("#3b3f58"); exposure = 0.5; nightTint = [0.74, 0.9, 1.26];
    square(items, seed, 0, f);
    const HX = -170, HZ = -620;
    const creakOpen = ease(prog(sec, cw(8, "hollow") + 0.05, 1.3)) * 0.7;
    horseParts(items, seed, HX, HZ, 0, 0.9, 0, f, 0, false, creakOpen);
    items.push({ mesh: once("moonN", () => sphere(120, 30, 14)), m: T(500, 1450, -2100), mat: 8, noCast: true });
    const hid = ease(prog(sec, cw(8, "hidden") - 0.35, 0.45));
    if (hid > 0.03) [[-34, 6], [30, 4], [-6, -30], [26, -22], [-30, -26]].forEach(([ex, ez], k) => {
      const bl = ((sec + k * 0.7) % 2.6) < 0.12 ? 0.15 : 1, sh = Math.sin(sec * 1.3 + k) * 2;
      for (const dx of [-9, 9]) {
        items.push({ mesh: once("eyeW3", () => sphere(6.5, 10, 6)), m: mul(T(HX + (ex + dx) * 0.9 + sh, 214, HZ + ez * 0.9), Sc(1.2, 0.5, 1.2 * bl * hid)), mat: 43, noCast: true });
        items.push({ mesh: once("eyeP3", () => sphere(3, 8, 5)), m: T(HX + (ex + dx) * 0.9 + sh, 211, HZ + ez * 0.9), mat: 12, noCast: true });
      }
    });
    for (let k = 0; k < 4; k++) items.push({ mesh: once("dustB", () => sphere(4, 6, 4)), m: T(HX - 40 + k * 28, 210 - ((f * 2.2 + k * 50) % 160), HZ + 20), mat: 7, noCast: true });
    cam = { target: [HX, 228, HZ + 4], elev: mix(-14, -24, ease(p)), yaw: mix(-14, 10, ease(p)), dist: mix(900, 470, ease(p)), zoom: mix(1.4, 2.6, ease(p)), focus: mix(900, 470, ease(p)) };
    return { items, cam, floor, wall, exposure, tint: nightTint };
  }
  // -------------------------------------------------------------- 9 the hatch opens; soldiers climb out of the belly (strongest moment)
  if (i === 9) {
    wall = hex("#0b1030"); floor = hex("#3b3f58"); exposure = 0.52; nightTint = [0.74, 0.9, 1.26];
    square(items, seed, 0, f);
    const HX = -170, HZ = -620, HY = 232;
    const open = ease(prog(sec, cw(9, "hatch") - 0.1, 0.9));
    horseParts(items, seed, HX, HZ, 0, 0.9, 0, f, 0, false, 0.7 + 0.3 * open);
    items.push({ mesh: once("moonN", () => sphere(120, 30, 14)), m: T(500, 1450, -2100), mat: 8, noCast: true });
    const t0 = cw(9, "one") - 0.1, outT = cw(9, "out") - 0.02;
    const ts = [t0, t0 + 0.3, t0 + 0.6];
    const partB = sec >= outT;
    // ropes hang from the open trapdoor in both parts
    [0, 1, 2].forEach((k) => {
      const dd = prog(sec, ts[k] - 0.25, 0.3);
      if (dd > 0) items.push({ mesh: once("ropeS", () => tube([[0, 0, 0], [3, -110, 4], [-3, -232, 2]], () => 4, 6, false)), m: mul(T(HX + (k - 1) * 44 + 18, HY, HZ + (k - 1) * 26 + 8), Sc(1, clamp01(dd), 1)), mat: 25 });
    });
    if (!partB) {
      [0, 1, 2].forEach((k) => {
        const d = prog(sec, ts[k], 0.8);
        if (d <= 0) return;
        const by = mix(HY + 3, 0, ease(d));
        soldierIn(HX + (k - 1) * 44, by, HZ + (k - 1) * 26, { ph: sec * 5 + k, walk: 0, hl: [-24, 440, 40], hr: [24, 470, 40], pitch: -4, brow: 1, mouth: 0.05 }, 0, k + 15, 0.9, 226);
      });
      const push = ease(prog(sec, TL.starts[9], outT - TL.starts[9]));
      for (let k = 0; k < 5; k++) items.push({ mesh: once("dustB", () => sphere(4, 6, 4)), m: T(HX - 60 + k * 30 + Math.sin(f * 0.2 + k) * 4, 224 - ((f * 3 + k * 37) % 190), HZ + (k % 3) * 20), mat: 7, noCast: true });
      cam = { target: [HX, mix(205, 150, push), HZ + 6], elev: mix(-24, -17, push), yaw: mix(-18, 16, push), dist: mix(470, 520, push), zoom: mix(2.6, 2.2, push), focus: mix(470, 520, push) };
    } else {
      const u = clamp01((sec - outT) / (TL.starts[10] - outT));
      [0, 1, 2].forEach((k) => {
        const lx = HX - 200 - k * 230 + u * -300, lz = HZ + 330 + (k % 2) * 140 + u * 110;
        soldier(lx, lz, { ph: sec * 5 + k * 1.3, walk: 0.65, pitch: 24, brow: 1, mouth: 0, look: [-1, 0], hr: [62, 250, 40], hl: [-62, 250, 40] }, -95 + k * 6, k + 25, 0.9);
      });
      cam = { target: [HX - 430 - u * 160, 300, HZ + 340], elev: 3, yaw: mix(14, -4, u), dist: 2000, zoom: mix(1.35, 1.15, u), focus: 2000 - 260 };
      // the horse, hatch open, in the background
    }
    return { items, cam, floor, wall, exposure, tint: nightTint };
  }
  // -------------------------------------------------------------- 10 the gates open
  if (i === 10) {
    wall = hex("#0b1030"); floor = hex("#3b3f58"); exposure = 0.66; nightTint = [0.8, 0.9, 1.18];
    const op = ease(prog(sec, cw(10, "let") - 0.4, 1.2));
    square(items, seed, op, f);
    items.push({ mesh: once("moonN", () => sphere(120, 30, 14)), m: T(500, 1450, -2100), mat: 8, noCast: true });
    const lift = ease(prog(sec, cw(10, "gates") + 0.1, 0.6));
    items.push({ mesh: once("beam", () => box(-210, 300, 18, 210, 330, 38)), m: mul(T(GX, 0, -1500 + 30), T(0, lift * 160, lift * 90)), mat: 11 });
    soldier(GX - 120, -1280, { ph: sec * 6, walk: lift < 0.9 ? 0.8 : 0, hl: [-30, 300 + 100 * lift, 100], hr: [30, 300 + 100 * lift, 100], pitch: 10, brow: 1 }, 0, 20, 0.95);
    soldier(GX + 120, -1280, { ph: sec * 6 + 1, walk: lift < 0.9 ? 0.8 : 0, hl: [-30, 300 + 100 * lift, 100], hr: [30, 300 + 100 * lift, 100], pitch: 10, brow: 1 }, 0, 21, 0.95);
    dress(human({ outfit: "soldier", walk: 0, pitch: 30, blink: 1, hl: [-60, 250, 40], hr: [30, 250, 60], spear: true }), mul(T(GX + 330, 0, -1330), mul(RY(-20), Sc(0.95))), 41);
    const army = prog(sec, cw(10, "army") - 0.6, 2.2);
    if (army > 0) [0, 1, 2, 3, 4, 5].forEach((k) => soldier(GX + (k % 3 - 1) * 150, mix(-1950 - k * 150, -700, ease(army)) , { ph: sec * 9 + k, walk: 1, hl: [-70, 280, 40], hr: [74, 330 + Math.sin(sec * 9 + k) * 14, 40], mouth: Math.abs(Math.sin(sec * 12 + k)), shield: true, spear: true, brow: 1 }, 180, 22 + k, 0.95));
    for (let k = 0; k < 6; k++) flame3(items, GX - 380 + k * 150, 420, -1900 - (k % 2) * 140, f, k + 3, 1.2);
    cam = { target: [GX, 330, mix(-1100, -900, p)], elev: mix(3, 6, p), yaw: mix(-8, 8, ease(p)), dist: mix(1500, 2200, ease(p)), zoom: 1.0, focus: mix(1500, 2200, ease(p)) };
    return { items, cam, floor, wall, exposure, tint: nightTint };
  }
  // -------------------------------------------------------------- 11 Troy burns (final)
  {
    const dawn = ease(prog(sec, TL.starts[11] + 0.8, 2.5));
    wall = mix3(hex("#3a1a24"), hex("#e8883a"), dawn); floor = mix3(hex("#3b2a3a"), hex("#b8825a"), dawn); exposure = mix(0.85, 1.0, dawn);
    square(items, seed, 1, f, false);
    horseParts(items, seed, -140, -520, 0, 0.9, 0, f, 0, false, 1.0);
    [[-980, -300], [-980, -700], [880, -300], [880, -1100], [-300, -1500], [-500, -1500]].forEach(([x, z], k) => { [0, 1].forEach((j) => flame3(items, x + j * 70 - 35, 380 + (k % 2) * 60, z, f, k + j, 2.0)) });
    for (let k = 0; k < 9; k++) flame3(items, -1500 + k * 330, 740, -1500, f, k + 7, 2.4);
    [0, 1, 2, 3].forEach((k) => soldier(GX - 300 + k * 170, -1000 + (k % 2) * 200, { ph: sec * 8 + k, walk: 0.5, hl: [-62, 250, 40], hr: [62, 330 + Math.sin(sec * 6 + k) * 20, 40], mouth: 0.6, shield: true, spear: true, brow: 1 }, 180 + (k - 1.5) * 25, 30 + k, 0.95));
    items.push({ mesh: once("sunR", () => sphere(150, 28, 14)), m: T(300, 200 + dawn * 520, -2000), mat: 24, noCast: true });
    cam = { target: [-140, mix(300, 560, p), -520], elev: mix(0, 16, ease(p)), yaw: mix(-20, 18, ease(p)), dist: mix(1700, 3200, ease(p)), zoom: mix(1.4, 1.0, ease(p)), focus: mix(1700, 3200, ease(p)) };
    return { items, cam, floor, wall, exposure, tint: nightTint };
  }
};
const smokeP = (items: Item[], x: number, y0: number, z: number, f: number, k: number) => {
  for (let j = 0; j < 2; j++) { const u = (((f * 1.6 + k * 130) / 600) + j / 2) % 1; items.push({ mesh: once("smk3", () => sphere(40, 10, 6)), m: mul(T(x + Math.sin(f * 0.05 + k + j) * 30 + u * 70, y0 + u * 520, z), Sc(0.5 + u * 1.2, 0.5 + u * 0.9, 0.5 + u * 1.2)), mat: 35, noCast: true }); }
};


const pyrB = (items: Item[], seed: number, x: number, z: number, sc: number, rot = 45) =>
  items.push({ mesh: boil(once("pyrB", () => lathe([[0, 0], [470, 0], [0, 540]], 4, 10)), seed, 8, 0.012), m: mul(T(x, 0, z), mul(RY(rot), Sc(sc, sc, sc))), mat: 7 });
export let BRAND: string | null = null;
export const setBrand = (k: string | null) => { BRAND = k; };
const brandStage = (kind: string): Stage => {
  const seed = 5, f = 36;
  const items: Item[] = [
    { mesh: once("flC", () => plane(-4600, -2400, 4600, 2200, 0, 28, 24)), mat: 0, noCast: true },
    { mesh: once("wlC", () => plane(-5200, -1900, 5200, 1900, 0, 16, 12)), m: mul(T(0, 1700, -2300), [1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0]), mat: 1, noCast: true },
  ];
  const wall = hex("#2a8794"), floor = hex("#d3b074");
  const dress = (parts: Part[], M: M34, k: number) => items.push(...place(parts, M).map((it, j) => ({ ...it, mesh: [3, 14, 28, 30, 4, 13, 22, 15, 23].includes(it.mat) && j % 2 === 0 ? boil(it.mesh, seed + 100 + k * 7 + j, 4, 0.03) : it.mesh })));
  if (kind === "profile") {
    items.push({ mesh: once("sunP", () => sphere(300, 40, 20)), m: mul(T(0, 575, -900), Sc(1, 1, 0.3)), mat: 24, noCast: true });
    dress(human({ outfit: "cleo", prop: "none", hl: [-70, 250, 40], hr: [78, 270, 60], yaw: -7, mouth: 0.1, brow: 0.5, look: [0.3, 0.1] }), mul(T(0, 0, 200), Sc(1.3)), 1);
    return { items, cam: { target: [0, 520, 0], elev: 0, yaw: 0, dist: 2600, zoom: 3.1, focus: 2400 }, floor, wall, exposure: 1.0 };
  }
  if (kind.startsWith("profile-")) {
    const sunD = () => { items.push({ mesh: once("sunP", () => sphere(300, 40, 20)), m: mul(T(40, 500, -330), Sc(1.05, 1.05, 0.2)), mat: 41, noCast: true }); };
    if (kind === "profile-horse") {
      sunD();
      horseParts(items, seed, 20, 0, -8, 1.0, 0, f, 0, false);
      return { items, cam: { target: [60, 355, 0], elev: 3, yaw: 8, dist: 2600, zoom: 1.16, focus: 2600 }, floor, wall, exposure: 1.0 };
    }
    if (kind === "profile-pyramid") {
      items.push({ mesh: once("sunP", () => sphere(300, 40, 20)), m: mul(T(0, 640, -560), Sc(0.95, 0.95, 0.2)), mat: 41, noCast: true });
      pyrB(items, seed, 0, -200, 0.95);
      pyrB(items, seed + 1, -560, -500, 0.6, 40); pyrB(items, seed + 2, 560, -520, 0.55, 50);
      gearItem(items, seed, -250, 120, 420, 120, 22, 14, 20, 44); gearItem(items, seed, 180, 90, 470, 90, 16, 3, 24, 44);
      return { items, cam: { target: [0, 330, 0], elev: 4, yaw: 0, dist: 2600, zoom: 1.4, focus: 2450 }, floor, wall, exposure: 1.0 };
    }
    if (kind === "profile-greek") {
      sunD();
      dress(human({ outfit: "greek", hl: [-70, 250, 40], hr: [78, 270, 60], yaw: -6, mouth: 0.12, brow: 0.6, look: [0.2, 0.1] }), mul(T(0, 0, 200), Sc(1.3)), 1);
      return { items, cam: { target: [0, 505, 0], elev: 0, yaw: 0, dist: 2600, zoom: 3.3, focus: 2400 }, floor, wall, exposure: 1.0 };
    }
    if (kind === "profile-mascot") {
      const wreath: V3[] = []; for (let k = 0; k <= 40; k++) { const t = (k / 40) * 6.2832; wreath.push([Math.cos(t) * 47, 22 + Math.sin(t) * 6, Math.sin(t) * 47 - 3]); }
      dress(human({ outfit: "host", hl: [-70, 250, 40], hr: [78, 270, 60], yaw: -4, mouth: 0.16, brow: 0.8, look: [0.2, 0.1] }), mul(T(0, 0, 200), Sc(1.3)), 1);
      items.push({ mesh: once("wreathT", () => tube(wreath, () => 5, 8, false)), m: mul(T(0, 380 * 1.3 + 0, 200), mul(Sc(1.3), T(0, 0, 0))), mat: 10, noCast: true });
      for (let k = 0; k < 18; k++) { const t = (k / 18) * 6.2832; items.push({ mesh: once("leafT", () => sphere(9, 8, 5)), m: mul(T(Math.cos(t) * 47 * 1.3, 380 * 1.3 + 28 + Math.sin(t) * 6 * 1.3, 200 + (Math.sin(t) * 47 - 3) * 1.3), Sc(1.6 * 1.3, 0.7 * 1.3, 0.9 * 1.3)), mat: k % 2 ? 36 : 10, noCast: true }); }
      return { items, cam: { target: [0, 505, 0], elev: 0, yaw: 0, dist: 2600, zoom: 3.5, focus: 2400 }, floor, wall, exposure: 1.0 };
    }
    if (kind === "profile-coin") {
      items.push({ mesh: boil(once("coinB", () => lathe([[0, 0], [380, 0], [398, 16], [398, 44], [380, 60], [0, 60]], 64, 40)), seed, 3, 0.02), m: mul(T(0, 470, 120), [1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0]), mat: 20 });
      items.push({ mesh: boil(once("coinI", () => lathe([[0, 0], [322, 0], [334, 14], [334, 22], [322, 30], [0, 30]], 64, 40)), seed + 1, 2, 0.02), m: mul(T(0, 470, 190), [1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0]), mat: 24 });
      return { items, cam: { target: [0, 470, 0], elev: 0, yaw: 0, dist: 2600, zoom: 1.28, focus: 2480 }, floor, wall, exposure: 1.0 };
    }
    if (kind === "profile-temple") {
      sunD();
      const col = (x: number) => items.push({ mesh: boil(once("colT", () => lathe([[0, 0], [60, 0], [52, 30], [46, 60], [42, 420], [54, 440], [62, 460], [0, 466]], 24, 50)), seed, 5, 0.02), m: T(x, 40, 60), mat: 30 });
      [-330, -110, 110, 330].forEach(col);
      items.push({ mesh: boil(once("stepsT", () => box(-460, 0, -130, 460, 40, 190)), seed, 4, 0.02), m: T(0, 0, 0), mat: 30 });
      items.push({ mesh: boil(once("archT", () => box(-440, 0, -90, 440, 70, 130)), seed + 1, 4, 0.02), m: T(0, 506, 0), mat: 30 });
      items.push({ mesh: boil(once("pedT", () => lathe([[0, 0], [470, 0], [0, 190]], 4, 10)), seed + 2, 4, 0.02), m: mul(T(0, 576, 20), Sc(0.9, 1, 0.25)), mat: 7 });
      return { items, cam: { target: [0, 360, 0], elev: 2, yaw: 0, dist: 2600, zoom: 1.2, focus: 2540 }, floor, wall, exposure: 1.0 };
    }
    // profile-gear: a big bronze gear with a smaller one, in front of the sun
    sunD();
    gearItem(items, seed, -60, 360, 150, 260, 26, 6, 20, 70); gearItem(items, seed, 300, 120, 200, 140, 15, 12, 24, 70); gearItem(items, seed, -330, 640, 100, 110, 12, 5, 20, 60);
    return { items, cam: { target: [0, 380, 0], elev: 0, yaw: 0, dist: 2600, zoom: 1.5, focus: 2500 }, floor, wall, exposure: 1.0 };
  }
  // banner: pyramid in the middle, Cleopatra on the left, the horse on the right; the title sits over the middle
  items.push({ mesh: once("sunB", () => sphere(260, 40, 20)), m: T(0, 760, -1900), mat: 24, noCast: true });
  pyrB(items, seed, 0, -1100, 1.7);
  pyrB(items, seed + 1, -1150, -1400, 1.1, 40); pyrB(items, seed + 2, 1250, -1500, 1.0, 50);
  for (const [x, z, sc] of [[-1800, -300, 0.9], [1900, -500, 0.9]] as [number, number, number][]) palmB(items, seed, x, z);
  dress(human({ outfit: "cleo", prop: "ankh", propHand: "r", hl: [-70, 250, 40], hr: [90, 330, 80], yaw: 18, mouth: 0.1, brow: 0.5 }), mul(T(-1010, 0, 250), mul(RY(24), Sc(1.7))), 1);
  horseParts(items, seed, 1130, 80, 196, 1.05, 0, f, 0, false);
  dress(human({ outfit: "soldier", hl: [-62, 250, 40], hr: [62, 330, 40], shield: true, spear: true, yaw: -15, brow: 0.5, mouth: 0.1 }), mul(T(905, 0, 420), mul(RY(-24), Sc(1.15))), 2);
  gearItem(items, seed, -190, 120, 520, 110, 22, 14, 20, 40); gearItem(items, seed, 120, 90, 560, 80, 16, 3, 24, 40);
  amphora(items, seed, 380, 460, 70, 1.3);
  return { items, cam: { target: [0, 360, 0], elev: 4, yaw: 0, dist: 2600, zoom: 1.0, focus: 2500 }, floor, wall, exposure: 1.0 };
};
const palmB = (items: Item[], seed: number, x: number, z: number) => {
  items.push({ mesh: boil(once("palmTB", () => tube([[0, 0, 0], [14, 120, 0], [20, 260, 0], [12, 380, 0]], (u) => mix(24, 14, u), 10)), seed + 30, 5, 0.03), m: mul(T(x, 0, z), Sc(1.6)), mat: 11 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const leaf: V3[] = [[0, 0, 0], [Math.cos(a) * 60, 40, Math.sin(a) * 60], [Math.cos(a) * 120, 20, Math.sin(a) * 120], [Math.cos(a) * 170, -40, Math.sin(a) * 170]];
    items.push({ mesh: boil(tube(leaf, (u) => mix(14, 3, u), 8), seed + 31 + i, 3, 0.05), m: mul(T(x + 19, 608, z), Sc(1.6)), mat: 10 });
  }
};

export let OUTRO_MODE = false;
export const setOutro = (v: boolean) => { OUTRO_MODE = v; };
export const drawFrame: Draw = (f10, t, ctx) => {
  const f = f10 * 3;
  const sec = f / 30;
  let scene = 0;
  for (let i = 0; i < TL.starts.length; i++) if (sec >= TL.starts[i]) scene = i;
  const lt = sec - TL.starts[scene];
  const { w, h, ss, fb, g } = t;
  const S = BRAND ? brandStage(BRAND) : OUTRO_MODE ? outroStage(f10 / 10) : stage(scene, lt, f, TL.d[scene]);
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
      if (mat >= 40 && mat <= 43 && mat !== 42) { fb[q] = c0[0] * 1.6; fb[q + 1] = c0[1] * 1.6; fb[q + 2] = c0[2] * 1.6; continue; }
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
    const n = w * h, zf = S.cam.focus ?? S.cam.dist, zz = g.z;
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
  present(ctx, t, { tint: S.tint, exposure: S.exposure, tone: "aces", sat: 1.06, vignette: 0.22 });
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



const SLAMFONT = "'DejaVu Sans', Arial, sans-serif";
const slamStyle = (sec: number, t0: number) => { const k = Math.max(0, Math.min(1, (sec - t0) / 0.18)); return { opacity: k, transform: `scale(${1.5 - 0.5 * k})` }; };
const SlamLine: React.FC<{ sec: number; t0: number; t1?: number; top: number; size: number; color?: string; children: React.ReactNode }> = ({ sec, t0, t1 = 1e9, top, size, color = "#fff", children }) => {
  const out = 1 - Math.max(0, Math.min(1, (sec - t1) / 0.25));
  return <div style={{ position: "absolute", top, width: "100%", textAlign: "center", fontFamily: SLAMFONT, fontWeight: 900, fontSize: size, color, whiteSpace: "nowrap", WebkitTextStroke: "8px #1b1410", paintOrder: "stroke fill", ...slamStyle(sec, t0), opacity: slamStyle(sec, t0).opacity * out }}>{children}</div>;
};
const GOLD = new Set(["horse", "trojan", "gift", "hollow", "hidden", "army", "creak", "dark", "wooden", "troy", "wrong"]);
const RED = new Set(["destruction", "trick", "burned", "weak"]);
const Caption: React.FC<{ text: string; age: number }> = ({ text, age }) => {
  const k = Math.max(0, Math.min(1, age / 0.14));
  const words = text.split(" ");
  return (
    <div style={{ position: "absolute", left: 60, right: 60, bottom: 450, display: "flex", justifyContent: "center", transform: `scale(${1.1 - 0.1 * k})`, opacity: Math.min(1, age / 0.06) }}>
      <div style={{ textAlign: "center", fontFamily: SLAMFONT, fontWeight: 900, fontSize: 74, lineHeight: 1.12, textTransform: "uppercase", letterSpacing: 1, WebkitTextStroke: "12px #15100c", paintOrder: "stroke fill" }}>
        {words.map((w, j) => {
          const c = w.toLowerCase().replace(/[^a-z']/g, "");
          const color = RED.has(c) ? "#ff6a4d" : GOLD.has(c) ? "#ffd36b" : "#ffffff";
          return <span key={j} style={{ color, marginRight: color !== "#ffffff" ? 38 : 30, marginLeft: color !== "#ffffff" ? 8 : 0, display: "inline-block", transform: color !== "#ffffff" ? "scale(1.08)" : undefined }}>{w}</span>;
        })}
      </div>
    </div>
  );
};
const wordT = (s: number, w: string, occ = 0): number => { const h = (TL.words[s] as unknown as { w: string; a: number }[]).filter((x) => x.w === w); return h.length > occ ? h[occ].a : 1e9; };
const Overlay: React.FC = () => {
  const f10 = useCurrentFrame();
  const sec = (f10 * 3) / 30;
  let scene = 0;
  for (let i = 0; i < TL.starts.length; i++) if (sec >= TL.starts[i]) scene = i;
  const cap = TL.caps.filter((c) => c.a <= sec && sec <= c.b).slice(-1)[0];
  const fade = (a: number, b: number) => Math.max(0, Math.min(1, (sec - a) / 0.4)) * (1 - Math.max(0, Math.min(1, (sec - b) / 0.4)));
  return (
    <AbsoluteFill>
      {scene === 0 ? <><div style={{ position: "absolute", top: 150, width: "100%", textAlign: "center", fontFamily: SLAMFONT, fontWeight: 900, fontSize: 40, letterSpacing: 10, color: "#fff", opacity: fade(0.3, 3.8), WebkitTextStroke: "6px #1b1410", paintOrder: "stroke fill" }}>AN ANCIENT LEGEND</div>
        <SlamLine sec={sec} t0={0.5} t1={4.2} top={215} size={70} color="#ffd36b">THE TROJAN HORSE</SlamLine></> : null}
      {scene === 2 ? <SlamLine sec={sec} t0={wordT(2, "trick") - 0.15} top={170} size={130} color="#ff6a4d">A TRICK!</SlamLine> : null}
      {scene === 8 ? <SlamLine sec={sec} t0={wordT(8, "hidden") - 0.2} top={170} size={120} color="#ffd36b">HIDDEN</SlamLine> : null}
      {scene === 10 ? <SlamLine sec={sec} t0={wordT(10, "army") - 0.5} top={170} size={96} color="#ffd36b">THE GATES OPEN</SlamLine> : null}
      {scene === 11 ? <><SlamLine sec={sec} t0={wordT(11, "burned") - 0.2} t1={wordT(11, "didn't") + 0.3} top={170} size={120} color="#ff6a4d">TROY BURNS</SlamLine>
        <SlamLine sec={sec} t0={wordT(11, "wrong") - 0.35} top={170} size={78} color="#ffd36b">THE WRONG GIFT</SlamLine></> : null}
      {cap ? <Caption text={cap.t} age={sec - cap.a} /> : null}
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
export const TroyV3 = Host;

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

const BrandHost: React.FC = () => {
  const cfg = useVideoConfig();
  const ref = React.useRef<HTMLCanvasElement>(null);
  const kind = cfg.id === "brand-banner" ? "banner" : cfg.id.replace("brand-", "");
  useLayoutEffect(() => {
    setBrand(kind);
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d"); if (!ctx) return;
    drawFrame(0, makeTarget(cfg.width, cfg.height, 1), ctx);
  }, [kind, cfg.width, cfg.height]);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <canvas ref={ref} width={cfg.width} height={cfg.height} style={{ width: cfg.width, height: cfg.height, position: "absolute", left: 0, top: 0 }} />
      {kind === "profile-coin" ? (<AbsoluteFill style={{ alignItems: "center", justifyContent: "center", fontFamily: "'DejaVu Sans', Arial, sans-serif", fontWeight: 900 }}><div style={{ fontSize: 330, lineHeight: 1, color: "#7a4a14", WebkitTextStroke: "0px", textShadow: "0 8px 0 #ffe9a8, 0 -4px 0 #5a3408", marginTop: -20 }}>CA</div></AbsoluteFill>) : null}
      {kind === "banner" ? (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: "'DejaVu Sans', Arial, sans-serif", fontWeight: 900 }}>
          <div style={{ marginTop: -40, fontSize: 150, lineHeight: 1, color: "#fff", letterSpacing: 4, WebkitTextStroke: "22px #17110c", paintOrder: "stroke fill" }}>CLAY <span style={{ color: "#ffd36b" }}>ANTIQUITY</span></div>
          <div style={{ marginTop: 22, fontSize: 56, color: "#fff", WebkitTextStroke: "12px #17110c", paintOrder: "stroke fill", letterSpacing: 1 }}>Ancient history and legends, told in clay.</div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
export const BrandComp = BrandHost;

import React, { useLayoutEffect } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { TL } from "../timeline_anti2";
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
COL[26] = hex("#cfa88a"); COL[27] = hex("#8a6a4a"); COL[31] = hex("#7a4a9a"); COL[32] = hex("#b8a46a"); COL[33] = hex("#c9955a"); COL[34] = hex("#e8742a"); COL[35] = hex("#6e6a66"); COL[36] = hex("#a9c46a"); COL[37] = hex("#7f9a46"); COL[38] = hex("#e9c9a0");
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
      if (kohl) P.push(hp(8.6, 12, s * 15.5, 8, 34.2, 1.75, 0.82 * (1 - blink * 0.9), 0.5));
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

const paperSet = (items: Item[]) => {
  [[-900, -1500, 3.4, 0.55, 36]].forEach(([x, z, sx, sy, m], i) =>
    items.push({ mesh: once("hillP", () => sphere(200, 24, 12)), m: mul(T(x, -40, z), Sc(sx, sy, 0.1)), mat: m, noCast: true }));
  for (let k = 0; k < 9; k++) {
    const x = -1500 + k * 380 + (k % 2) * 90, z = -1180 - (k % 3) * 160, h = 300 + (k % 4) * 60;
    items.push({ mesh: once("trunkP", () => box(-14, 0, -6, 14, 1, 6)), m: mul(T(x, 0, z), Sc(1, h, 1)), mat: 11, noCast: true });
    items.push({ mesh: once("canopyP", () => sphere(120, 20, 10)), m: mul(T(x, h + 70, z), Sc(1.0 + (k % 3) * 0.2, 1.1, 0.12)), mat: [10, 36, 37][k % 3], noCast: true });
  }
};
type Cam = { target: V3; elev: number; yaw: number; dist: number; zoom?: number };
type Stage = { items: Item[]; cam: Cam; floor: V3; wall: V3; exposure: number };
function mix3(a: V3, b: V3, t: number): V3 { return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]; }
const GZ = 220;
const stage = (scene: number, lt: number, f: number, dur: number): Stage => {
  const seed = Math.floor(f / 3);
  const sec = f / 30;
  const p = clamp01(lt / dur);
  const items: Item[] = [
    { mesh: once("flC", () => plane(-4200, -1800, 4200, 2000, 0, 24, 20)), mat: 0, noCast: true },
    { mesh: once("wlC", () => plane(-4200, -1900, 4200, 1900, 0, 16, 12)), m: mul(T(0, 1700, -1800), [1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0]), mat: 1, noCast: true },
  ];
  const hookScene = scene === 0;
  scene = scene - 1;
  let cam: Cam = { target: [0, 420, 0], elev: 9, yaw: 0, dist: 2500 };
  let floor = hex("#a08a68"), wall = hex("#4a2e1c"), exposure = 0.95;
  const blink = (k: number) => (((sec * 1.0 + k * 0.37) % 3.1) < 0.14 ? 1 : 0);
  const dress = (parts: Part[], M: M34, k: number, ghost = false) => items.push(...place(parts, M).map((it, i) => ({ ...it, mat: ghost ? 29 : it.mat, mesh: [3, 14, 28, 30, 4, 13, 22, 23, 15].includes(it.mat) && i % 2 === 0 ? boil(it.mesh, seed + 100 + k * 7 + i, 4, 0.03) : it.mesh })));
  const greek = (x: number, z: number, o: Partial<HOpt>, ry: number, k = 0, sc = 1.2, ghost = false) => dress(human({ outfit: "greek", hl: [-62, 250, 40], hr: [62, 250, 40], blink: blink(k), ...o }), mul(T(x, 0, z), mul(RY(ry), Sc(sc))), 10 + k, ghost);
  const sci = (x: number, z: number, o: Partial<HOpt>, ry: number, k = 0, sc = 1.2) => dress(human({ outfit: "scientist", hl: [-62, 250, 40], hr: [62, 250, 40], blink: blink(k + 4), ...o }), mul(T(x, 0, z), mul(RY(ry), Sc(sc))), 20 + k);
  if (hookScene) {
    // cold open: giant spinning gears fill the screen, pull back to the whole workshop
    const pull = ease(prog(sec, 0.3, 2.0));
    wall = hex("#120c08"); floor = hex("#2a2018"); exposure = 0.9;
    gearItem(items, seed, -60, 380, 100, 190, 24, sec * 160, 20, 44);
    gearItem(items, seed, 190, 470, 100, 120, 15, -sec * 160 * 1.6 + 12, 20, 44);
    gearItem(items, seed, -250, 620, 90, 100, 13, -sec * 160 * 1.85 + 5, 24, 44);
    gearItem(items, seed, 40, 640, 80, 80, 10, sec * 160 * 2.3, 20, 44);
    orrery(items, seed, 200, 1000, -700, 1.0, f);
    cam = { target: [mix(40, 0, pull), mix(440, 480, pull), 0], elev: mix(2, 8, pull), yaw: mix(-6, 8, pull), dist: 2700, zoom: mix(3.3, 1, pull * pull * (3 - 2 * pull)) };
    return { items, cam, floor, wall, exposure };
  }
  if (scene === 0) {
    // Greek workshop; planets pop in on the word "planets"
    wall = hex("#4a2e1c"); floor = hex("#a08a68");
    const pl = ease(prog(sec, cue(0, "planets") - 0.2, 0.5));
    items.push({ mesh: once("sunO", () => sphere(60, 20, 10)), m: mul(T(150, 1020, -700), Sc(1.15)), mat: 24, noCast: true });
    if (pl > 0.02) orrery(items, seed, 150, 1020, -700, 1.15 * pl, f);
    items.push({ mesh: once("bench", () => box(-360, 0, -90, 120, 150, 90)), m: T(-120, 0, 120), mat: 27 });
    gearItem(items, seed, -120, 250, 235, 90, 20, f * 4, 20, 22);
    gearItem(items, seed, 50, 250, 235, 64, 14, -f * 5.7 + 12, 20, 22);
    gearItem(items, seed, -260, 235, 235, 52, 12, -f * 6.7 + 10, 20, 22);
    const crank = Math.sin(f * 0.15), built = ease(prog(sec, cue(0, "built") - 0.2, 0.4));
    greek(-390, 300, { hl: [-60, 215, 50], hr: [-20 + crank * 40, 290 + crank * 16, 120], pitch: 8, mouth: 0.15, brow: built }, 32, 0);
    cam = { target: [-120 + p * 60, 400 + p * 30, 0], elev: 10 - p * 3, yaw: mix(-18, 6, ease(p)), dist: mix(2700, 1850, ease(p)) };
  } else if (scene === 1) {
    // storm: the ship goes under
    wall = hex("#101c33"); floor = hex("#1b3a5a"); exposure = 0.85;
    const t1 = cue(1, "nobody") || TL.starts[2] + 0.4, t2 = cue(1, "existed") || TL.starts[2] + 1.5;
    if (wall && ((sec > t1 && sec < t1 + 0.12) || (sec > t2 - 0.5 && sec < t2 - 0.4))) wall = hex("#e8f0ff");
    const sink = ease(prog(sec, t1 + 0.2, 1.8));
    const rock = Math.sin(f * 0.18) * (6 + sink * 20);
    const M: M34 = mul(T(0, 40 - sink * 200, 80), mul(RZ(rock + sink * 25), Sc(2.3, 1, 1)));
    items.push({ mesh: boil(once("hull", () => lathe([[0, 0], [70, 10], [130, 60], [170, 130], [175, 150], [160, 150], [120, 90], [0, 40]], 24, 40)), seed, 6, 0.02), m: M, mat: 11 });
    items.push({ mesh: once("mast", () => cyl(10, 8, 560, 8)), m: mul(M, T(0, 120, 0)), mat: 25 });
    items.push({ mesh: boil(once("sail", () => box(-6, 220, -170, 6, 640, 170)), seed + 1, 4, 0.03), m: mul(M, T(10, -90, 0)), mat: 30 });
    [-1, 1].forEach((s, k) => dress(human({ outfit: "sailor", walk: 0, yaw: s * 30, hl: [-70, 330 + Math.sin(f * 0.4 + k) * 40, 40], hr: [70, 330 + Math.cos(f * 0.4 + k) * 40, 40], mouth: 0.8, brow: 1 }), mul(M, mul(T(s * 190, 80, 60), Sc(0.5))), 60 + k));
    for (let k = 0; k < 9; k++) items.push({ mesh: once("wave", () => sphere(90, 14, 8)), m: mul(T(-700 + k * 180, Math.sin(f * 0.2 + k) * 14 + 10, 260 + (k % 3) * 120), Sc(1.4, 0.35, 1)), mat: 28 });
    cam = { target: [0, 380, 0], elev: 7, yaw: mix(10, -10, p), dist: mix(2700, 2300, p) };
  } else if (scene === 2 || scene === 3) {
    // underwater wreck: the diver walks in, points, then reaches for the lump
    wall = hex("#0c3547"); floor = hex("#3c666e"); exposure = 0.9;
    for (let r = 0; r < 6; r++) {
      const rib: V3[] = []; for (let k = 0; k <= 10; k++) { const a = (k / 10) * 2.6 - 0.2; rib.push([Math.cos(a) * 200, Math.sin(a) * 250, 0]); }
      items.push({ mesh: boil(once(`rib${r}`, () => tube(rib, () => 13, 8, false)), seed + r, 3, 0.05), m: T(-360 + r * 120, 0, -280 + (r % 2) * 30), mat: 11 });
    }
    items.push({ mesh: once("keel", () => box(-380, 0, -45, 480, 30, 45)), m: T(60, 0, -300), mat: 25 });
    amphora(items, seed, 300, -120, 70, 1.1); amphora(items, seed + 1, 380, -60, -25, 0.9); amphora(items, seed + 2, -420, -60, 80, 1.0);
    bubbles(items, 0, 80, 100, f);
    if (scene === 2) {
      const dx = mix(-700, -150, ease(prog(sec, TL.starts[3] + 0.1, 3.2))), moving = dx < -160 ? 1 : 0;
      const pt = ease(prog(sec, cue(2, "discovered") - 0.1, 0.5));
      dress(human({ outfit: "diver", ph: sec * 4.2, walk: moving, yaw: -10, hl: [-70, 250, 40], hr: [90 + pt * 20, 260 + pt * 160, 80], hop: 0 }), mul(T(dx, 0, 170), mul(RY(40 - pt * 25), Sc(1.15))), 30);
      bubbles(items, dx + 30, 380, 160, f + 40);
      cam = { target: [mix(-100, -20, p), 330, 0], elev: 6, yaw: mix(-14, 12, ease(p)), dist: mix(2500, 2100, p) };
    } else {
      const reach = ease(prog(sec, cue(3, "metal") - 0.8, 0.8));
      items.push({ mesh: boil(once("lump", () => sphere(100, 28, 14)), 7, 36, 0.02), m: mul(T(150, 70, 140), mul(RY(f * 1.6), Sc(1.3, 0.8, 1))), mat: 21 });
      for (let k = 0; k < 7; k++) items.push({ mesh: once("fleck", () => sphere(9, 8, 5)), m: T(20 + rnd(k, 1) * 260, 40 + rnd(k, 2) * 80, 220 + rnd(k, 3) * 60), mat: 24 });
      dress(human({ outfit: "diver", yaw: 24, pitch: 12, hl: [-70, 250, 40], hr: [mix(70, 210, reach), mix(250, 140, reach), mix(40, 150, reach)] }), mul(T(-200, 0, 160), mul(RY(55), Sc(1.15))), 31);
      cam = { target: [10, 200, 120], elev: 12, yaw: mix(-22, 18, ease(p)), dist: mix(1900, 1300, ease(p)) };
    }
  } else if (scene === 4) {
    // lab, 1901
    wall = hex("#2c2018"); floor = hex("#6d4f34"); exposure = 0.95;
    items.push({ mesh: once("table", () => box(-380, 0, -150, 380, 190, 150)), m: T(0, 0, 100), mat: 27 });
    items.push({ mesh: boil(once("lump2", () => sphere(70, 24, 12)), 7, 28, 0.02), m: mul(T(0, 258, 120), Sc(1.4, 0.8, 1)), mat: 21 });
    items.push({ mesh: once("lamp", () => cyl(8, 8, 300, 8)), m: T(-300, 190, 40), mat: 29 }, { mesh: once("lampH", () => sphere(60, 16, 8)), m: mul(T(-215, 520, 60), Sc(1, 0.7, 1)), mat: 24 });
    const lean = ease(prog(sec, TL.starts[5] + 0.4, 2.2)), gasp = ease(prog(sec, cue(4, "incredible") - 0.1, 0.3));
    sci(-190, -120, { pitch: 10 * lean, hl: [-60, 250, 40], hr: [40, 330 - lean * 40 + gasp * 90, 150 + lean * 20 - gasp * 90], prop: "lens", propHand: "r", mouth: gasp * 0.8, brow: gasp, look: [0.6, -0.6] }, 8, 0);
    sci(210, -120, { pitch: 8 * lean, hl: [-62, 250 + gasp * 140, 40], hr: [62, 250 + gasp * 140, 40], mouth: gasp * 0.9, brow: gasp, look: [-0.6, -0.6] }, -10, 1);
    cam = { target: [0, 420, 80], elev: 14, yaw: mix(-18, 14, ease(p)), dist: mix(2300, 1500, ease(p)) };
  } else if (scene === 5) {
    // gears burst out word by word
    wall = hex("#0b0b10"); floor = hex("#26221f"); exposure = 1.05;
    const pop = (t0: number) => { const t = clamp01((sec - t0) / 0.35); return t <= 0 ? 0 : ease(t) * (t < 1 ? 1 + Math.sin(t * Math.PI) * 0.35 : 1); };
    const c = [cue(5, "dozens"), cue(5, "tiny"), cue(5, "bronze"), cue(5, "gears")];
    const spin = f * 3, ts = c[0] + 0.0;
    items.push({ mesh: boil(once("lumpL", () => sphere(90, 24, 12)), 5, 30, 0.02), m: mul(T(-30, 150 - 40 * pop(cue(5, "hidden")) , 100), Sc(1.5, 0.7, 1)), mat: 21 });
    gearItem(items, seed, -190, 520, 100, 150, 24, spin, 20, 40, pop(ts));
    gearItem(items, seed, 120, 520, 100, 100, 16, -spin * 1.5 + 11, 20, 40, pop(c[1]));
    gearItem(items, seed, -20, 760, 100, 90, 14, -spin * 1.7 + 4, 24, 40, pop(c[2]));
    gearItem(items, seed, 250, 760, 80, 56, 9, spin * 3.4, 20, 40, pop(c[3]));
    gearItem(items, seed, -330, 800, 60, 70, 12, spin * 2.6, 20, 40, pop(c[3] + 0.3));
    gearItem(items, seed, 40, 300, 100, 120, 20, spin * 1.2 + 6, 24, 40, pop(c[3] + 0.6));
    const g = ease(prog(sec, c[0] - 0.1, 0.3));
    sci(-420, 160, { yaw: 25, pitch: -12 * g, hl: [-62, 250 + 130 * g, 40], hr: [62, 250 + 130 * g, 40], mouth: g * 0.8, brow: g, look: [0.8, 0.8] }, 40, 0, 1.0);
    sci(430, 160, { yaw: -25, pitch: -12 * g, hl: [-62, 250 + 130 * g, 40], hr: [62, 250 + 130 * g, 40], mouth: g * 0.8, brow: g, look: [-0.8, 0.8] }, -40, 1, 1.0);
    const sh = (1 - clamp01((sec - c[0]) / 0.6)) * 12 * (sec > c[0] - 0.1 ? 1 : 0);
    cam = { target: [Math.sin(f) * sh, 560 + Math.cos(f * 1.3) * sh, 0], elev: 4, yaw: mix(-12, 12, p), dist: mix(2700, 1900, ease(p)) };
  } else if (scene === 6) {
    // the mechanism, an orrery above, and an eclipse on "events"
    wall = hex("#0c1030"); floor = hex("#2a2530"); exposure = 0.95;
    const ev = cue(6, "events"), calc = ease(prog(sec, cue(6, "calculate") - 0.1, 0.6));
    stars(items); 
    const ecl = ease(prog(sec, ev - 0.2, 1.8));
    items.push({ mesh: once("sunO", () => sphere(70, 20, 10)), m: T(300, 1250, -900), mat: 24, noCast: true });
    items.push({ mesh: once("moonE", () => sphere(66, 20, 10)), m: T(mix(120, 300, ecl), mix(1180, 1250, ecl), -870), mat: 8, noCast: true });
    items.push({ mesh: boil(once("case", () => box(-330, 40, -50, 330, 700, 50)), seed, 3, 0.02), m: T(0, 0, 40), mat: 20 });
    items.push({ mesh: boil(once("dial", () => lathe([[0, 0], [250, 0], [262, 14], [0, 14]], 48, 50)), seed, 2, 0.03), m: mul(T(0, 380, 100), [1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0]), mat: 24 });
    const sp = 2.4 + calc * 4;
    gearItem(items, seed, -140, 380, 150, 110, 22, f * sp, 5, 24); gearItem(items, seed, 90, 440, 150, 75, 15, -f * sp * 1.45 + 12, 20, 24); gearItem(items, seed, 120, 270, 150, 60, 12, f * sp * 1.8 + 5, 20, 24);
    const hand = f * (3 + calc * 6);
    items.push({ mesh: once("hand1", () => box(-6, 0, -4, 6, 210, 4)), m: mul(T(0, 380, 170), RZ(-hand)), mat: 14 }, { mesh: once("hand2", () => box(-6, 0, -4, 6, 150, 4)), m: mul(T(0, 380, 172), RZ(-hand * 0.083)), mat: 29 });
    const pt = ease(prog(sec, cue(6, "mechanism") - 0.1, 0.5));
    sci(-520, 330, { pitch: 4, yaw: 12, hl: [-62, 250, 40], hr: [90, 280 + 120 * pt, 100], mouth: 0.4 * Math.abs(Math.sin(sec * 8)) * pt, brow: pt }, 30, 0, 1.15);
    cam = { target: [-60, 560, 0], elev: 7, yaw: mix(-26, 22, ease(p)), dist: mix(2900, 2100, ease(p)) };
    exposure = 0.95 - 0.25 * Math.sin(ecl * Math.PI);
  } else if (scene === 7) {
    // craftsman and scientist: "mechanical computers 2,000 years ago"
    wall = hex("#4a2e1c"); floor = hex("#a08a68");
    orrery(items, seed, 0, 1150, -800, 1.0, f);
    const up = ease(prog(sec, TL.starts[8] + 1.2, 1.2)), think = ease(prog(sec, cue(7, "think") - 0.1, 0.4)) * (sec < cue(7, "people") ? 1 : 0);
    const hy = 330 + up * 90;
    items.push({ mesh: boil(once("case2", () => box(-90, 0, -30, 90, 140, 30)), seed, 3, 0.02), m: T(-170, hy - 10 + Math.sin(f * 0.1) * 3, 180), mat: 20 });
    gearItem(items, seed, -170, hy + 60, 213, 52, 14, f * 4, 5, 14);
    greek(-170, 190, { hl: [-80, hy, 150], hr: [80, hy, 150], mouth: 0.3, brow: up, pitch: -6 * up }, 0, 0, 1.15);
    sci(330, 200, { hl: [-62, 250, 40], hr: [30, 360 + think * 20, 40 + think * 20], pitch: 6, mouth: 0.2, brow: 1, look: [-1, 0] }, -25, 0, 1.15);
    cam = { target: [60, 460, 0], elev: 6, yaw: mix(14, -10, p), dist: mix(1900, 2400, ease(p)) };
  } else if (scene === 8) {
    // mystery: a dark silhouette in a spotlight, gears drifting
    wall = hex("#050507"); floor = hex("#17141a"); exposure = 0.9;
    greek(0, 220, { hl: [-62, 250, 40], hr: [62, 250 + 20 * Math.sin(sec * 2), 40], pitch: -4, yaw: Math.sin(sec * 0.8) * 25 }, 0, 0, 1.25, true);
    for (let k = 0; k < 5; k++) gearItem(items, seed, Math.cos(f * 0.02 + k * 1.26) * 380, 800 + Math.sin(f * 0.025 + k * 1.26) * 200, -200, 50 + k * 8, 10 + k * 2, f * (2 + k) * (k % 2 ? -1 : 1), 20, 22);
    cam = { target: [0, 430, 0], elev: 6, yaw: mix(-8, 8, p), dist: mix(2500, 1600, ease(p)) };
  } else if (scene === 9) {
    // lost: ruined columns, gears sink into the sand on "lost"
    wall = hex("#6a3a2a"); floor = hex("#a8845a"); exposure = 0.95;
    [[-380, -300, 0.9], [-120, -500, 1.1], [260, -380, 0.8], [440, -700, 1.0]].forEach(([x, z, sc], i) => items.push({ mesh: boil(once("col", () => lathe([[0, 0], [70, 0], [60, 20], [52, 40], [46, 500], [58, 520], [0, 530]], 20, 50)), seed + i, 6, 0.02), m: mul(T(x, 0, z), mul(RZ(i === 1 ? 8 : i === 3 ? -14 : 0), Sc(sc))), mat: 30 }));
    const sink = ease(prog(sec, cue(9, "lost") - 0.2, 1.4));
    [[-200, 200, 80], [150, 260, 56], [420, 120, 100]].forEach(([x, z, r], i) => gearItem(items, seed, x, 70 - sink * 70 * (0.6 + 0.2 * i), z, r, 14 + i * 3, 30 + i * 40, 20, 20));
    amphora(items, seed, 40, 80, 78, 1.0);
    for (let k = 0; k < 8; k++) items.push({ mesh: once("dust", () => sphere(14, 8, 5)), m: T(((f * 2.5 + k * 190) % 1400) - 700, 120 + k * 50 + Math.sin(f * 0.1 + k) * 20, 100 + k * 20), mat: 7, noCast: true });
    sci(-60, 400, { hl: [-90, 300, 60], hr: [90, 300, 60], pitch: -8, mouth: 0.3, brow: 1, look: [0, 1] }, 0, 0, 0.9);
    cam = { target: [0, 340, 0], elev: 9, yaw: mix(-12, 14, ease(p)), dist: mix(2000, 2900, ease(p)) };
  } else {
    // ending: craftsman and scientist shake hands across 2,000 years
    wall = hex("#0b1030"); floor = hex("#1a1a2a"); exposure = 1.0;
    stars(items, 90); orrery(items, seed, 0, 1050, -800, 1.1, f);
    gearItem(items, seed, 0, 760, 150, 150, 26, f * 1.8, 24, 36);
    const sh = ease(prog(sec, cue(10, "first") - 0.6, 0.8));
    greek(mix(-420, -150, sh), 260, { hr: [mix(62, 120, sh), 250 + 40 * sh, 90], mouth: 0.4, brow: 1, yaw: 20 * sh }, 90, 0, 1.15);
    sci(mix(420, 150, sh), 260, { hl: [mix(-62, -120, sh), 250 + 40 * sh, 90], mouth: 0.4, brow: 1, yaw: -20 * sh }, -90, 0, 1.15);
    cam = { target: [0, 520, 0], elev: 5, yaw: mix(-10, 10, p), dist: mix(2800, 2200, ease(p)) };
  }
  return { items, cam, floor, wall, exposure };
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



const SLAMFONT = "'DejaVu Sans', Arial, sans-serif";
const slamStyle = (sec: number, t0: number) => { const k = Math.max(0, Math.min(1, (sec - t0) / 0.18)); return { opacity: k, transform: `scale(${1.5 - 0.5 * k})` }; };
const SlamLine: React.FC<{ sec: number; t0: number; t1?: number; top: number; size: number; color?: string; children: React.ReactNode }> = ({ sec, t0, t1 = 1e9, top, size, color = "#fff", children }) => {
  const out = 1 - Math.max(0, Math.min(1, (sec - t1) / 0.25));
  return <div style={{ position: "absolute", top, width: "100%", textAlign: "center", fontFamily: SLAMFONT, fontWeight: 900, fontSize: size, color, whiteSpace: "nowrap", textShadow: "0 6px 0 rgba(0,0,0,0.5)", ...slamStyle(sec, t0), opacity: slamStyle(sec, t0).opacity * out }}>{children}</div>;
};
const wordT = (s: number, w: string, occ = 0): number => { const h = (TL.words[s + 1] as unknown as { w: string; a: number }[]).filter((x) => x.w === w); return h.length > occ ? h[occ].a : 1e9; };
const Overlay: React.FC = () => {
  const f10 = useCurrentFrame();
  const sec = (f10 * 3) / 30;
  let scene = 0;
  for (let i = 0; i < TL.starts.length; i++) if (sec >= TL.starts[i]) scene = i;
  const hook = scene === 0;
  scene = scene - 1;
  const cap = TL.caps.filter((c) => c.a <= sec && sec <= c.b).slice(-1)[0];
  const hw = TL.words[0] as unknown as { w: string; a: number }[];
  const hc = (w: string) => hw.find((x) => x.w === w)?.a ?? 1e9;
  return (
    <AbsoluteFill>
      {hook ? <>
        <SlamLine sec={sec} t0={hc("machine") - 0.1} top={150} size={92}>THE MACHINE</SlamLine>
        <SlamLine sec={sec} t0={hc("could") - 0.1} top={270} size={72} color="#ffd36b">THAT COULD PREDICT</SlamLine>
        <SlamLine sec={sec} t0={hc("future") - 0.15} top={380} size={96} color="#ff5a4a">THE FUTURE</SlamLine></> : null}
      {scene === 0 ? <><SlamLine sec={sec} t0={wordT(0, "more") - 0.1} t1={wordT(0, "someone")} top={150} size={92}>2,000+ YEARS AGO</SlamLine>
        <SlamLine sec={sec} t0={wordT(0, "planets") - 0.2} top={150} size={84} color="#ffd36b">PREDICTING PLANETS</SlamLine></> : null}
      {scene === 1 ? <SlamLine sec={sec} t0={wordT(1, "nobody") - 0.1} top={150} size={88} color="#ffd36b">NOBODY KNEW</SlamLine> : null}
      {scene === 2 ? <><SlamLine sec={sec} t0={wordT(2, "1901") - 0.15} top={150} size={140}>1901</SlamLine>
        <SlamLine sec={sec} t0={wordT(2, "shipwreck") - 0.1} top={310} size={50} color="#ffd36b">near Antikythera, Greece</SlamLine></> : null}
      {scene === 3 ? <SlamLine sec={sec} t0={wordT(3, "broken") - 0.1} top={150} size={60}>JUST A LUMP OF METAL?</SlamLine> : null}
      {scene === 4 ? <SlamLine sec={sec} t0={wordT(4, "incredible") - 0.15} top={150} size={96} color="#ffd36b">INCREDIBLE!</SlamLine> : null}
      {scene === 5 ? <SlamLine sec={sec} t0={wordT(5, "dozens") - 0.1} top={150} size={56}>DOZENS OF BRONZE GEARS</SlamLine> : null}
      {scene === 6 ? <><SlamLine sec={sec} t0={wordT(6, "antikythera") - 0.1} t1={wordT(6, "it")} top={150} size={60}>ANTIKYTHERA MECHANISM</SlamLine>
        <SlamLine sec={sec} t0={wordT(6, "predict") - 0.1} top={150} size={76} color="#ffd36b">PREDICTS ECLIPSES</SlamLine></> : null}
      {scene === 7 ? <><SlamLine sec={sec} t0={wordT(7, "think") - 0.1} t1={wordT(7, "people")} top={150} size={96}>THINK ABOUT THAT</SlamLine>
        <SlamLine sec={sec} t0={wordT(7, "computers") - 0.15} top={150} size={50} color="#ffd36b">A COMPUTER, 2,000+ YEARS AGO</SlamLine></> : null}
      {scene === 8 ? <><SlamLine sec={sec} t0={wordT(8, "mystery") - 0.1} t1={wordT(8, "who")} top={150} size={100} color="#ff5a4a">THE MYSTERY</SlamLine>
        <SlamLine sec={sec} t0={wordT(8, "who") - 0.1} top={150} size={96} color="#ffd36b">WHO CREATED IT?</SlamLine></> : null}
      {scene === 9 ? <SlamLine sec={sec} t0={wordT(9, "lost") - 0.15} top={150} size={110}>LOST FOREVER?</SlamLine> : null}
      {scene === 10 ? <><SlamLine sec={sec} t0={wordT(10, "might") - 0.1} top={150} size={54} color="#ffd36b">WE MIGHT NOT BE THE FIRST</SlamLine>
        <SlamLine sec={sec} t0={wordT(10, "invent") - 0.1} top={250} size={74}>TO INVENT THE FUTURE</SlamLine></> : null}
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
export const AntiV2 = Host;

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

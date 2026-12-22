import React, { useLayoutEffect } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { TL } from "../timeline_trojan3";
import {
  FloorTex, I, Item, bloom, boxBlur1, project, M34, MB, Mesh, RY, RZ, S as Sc, Shadow, T, V3,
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
      if (kohl) P.push(hp(10.5, 12, s * 16, 8, 33.5, 1.5, 0.7 * (1 - blink * 0.9), 0.5));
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
  const gh0 = items.length;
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
  if (AUDIT) ACTORS.push({ name: "horse", items: items.slice(gh0) });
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
COL[43] = hex("#fff3c8"); COL[46] = hex("#d6c49b"); COL[45] = hex("#6f6a6c"); COL[40] = hex("#ff8a2a"); COL[41] = hex("#ffd34a"); COL[42] = hex("#4d4640");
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
  const W = (x0: number, x1: number, y0: number, y1: number, k: number) => items.push({ mesh: boil(box(x0, y0, -60, x1, y1, 60), seed + k, 6, 0.012), m: T(0, 0, zw), mat: 46 });
  W(-2000, GX0, 0, H, 0); W(GX1, 2000, 0, H, 1); W(GX0, GX1, GH, H, 2);
  for (let x = -1900; x <= 1900; x += 200) { if (x > GX0 - 60 && x < GX1 + 60) continue; items.push({ mesh: once("merl3", () => box(-34, H, -50, 34, H + 70, 50)), m: T(x, 0, zw), mat: 46 }); }
  for (const tx of [-820, 700]) items.push({ mesh: boil(once("tower3", () => lathe([[0, 0], [130, 0], [120, 800], [150, 812], [150, 880], [0, 880]], 24, 40)), seed + 3, 6, 0.012), m: T(tx, 0, zw), mat: 46 });
  items.push({ mesh: once("gateArch", () => box(GX0 - 30, 0, -70, GX0 + 6, GH, 70)), m: T(0, 0, zw), mat: 46 }, { mesh: once("gateArch2", () => box(GX1 - 6, 0, -70, GX1 + 30, GH, 70)), m: T(0, 0, zw), mat: 46 });
  const ang = gate * 100;
  items.push({ mesh: boil(once("doorL", () => box(0, 0, -16, 200, GH - 4, 16)), seed + 4, 3, 0.02), m: mul(T(GX0, 0, zw), RY(ang)), mat: 25 });
  items.push({ mesh: boil(once("doorR", () => box(-200, 0, -16, 0, GH - 4, 16)), seed + 5, 3, 0.02), m: mul(T(GX1, 0, zw), RY(-ang)), mat: 25 });
  if (city) [[-300, 500, 260], [150, 760, 300], [560, 560, 240], [-800, 800, 280], [900, 760, 300]].forEach(([x, z, h], i) => {
    items.push({ mesh: boil(box(-130, 0, -100, 130, h, 100), seed + 6 + i, 5, 0.012), m: T(x, 0, zw - z), mat: 46 });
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
type Cam = { target: V3; elev: number; yaw: number; dist: number; zoom?: number; focus?: number };
type Stage = { items: Item[]; cam: Cam; floor: V3; wall: V3; exposure: number; tint?: V3; actors?: { name: string; items: Item[] }[] };
function mix3(a: V3, b: V3, t: number): V3 { return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]; }
const cw = (i: number, w: string, occ = 0): number => cue(i - 1, w, occ);   // cue by absolute scene index
const GX = -400;                                                              // gate centre
export const ACTORS: { name: string; items: Item[] }[] = [];
export let AUDIT = true;
export const setAudit = (v: boolean) => { AUDIT = v; };
const stageRaw = (scene: number, lt: number, f: number, dur: number): Stage => {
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
  const dress = (parts: Part[], M: M34, k: number) => { const g0 = items.length; items.push(...place(parts, M).map((it, j) => ({ ...it, mesh: [3, 14, 28, 30, 4, 13, 22, 15].includes(it.mat) && j % 2 === 0 ? boil(it.mesh, seed + 100 + k * 7 + j, 4, 0.03) : it.mesh }))); if (AUDIT) ACTORS.push({ name: `human${k}`, items: items.slice(g0) }); };
  const soldier = (x: number, z: number, o: Partial<HOpt>, ry: number, k: number, sc = 1.0) =>
    dress(human({ outfit: "soldier", hl: [-62, 250, 40], hr: [62, 250, 40], blink: blink(k), ...o }), mul(T(x, 0, z), mul(RY(ry), Sc(sc))), 10 + k);
  const soldierIn = (x: number, y: number, z: number, o: Partial<HOpt>, ry: number, k: number, sc: number, clipY: number) => {
    const g0 = items.length;
    items.push(...place(human({ outfit: "soldier", hl: [-62, 250, 40], hr: [62, 250, 40], blink: 0, ...o }), mul(T(x, y, z), mul(RY(ry), Sc(sc)))).map((it) => ({ ...it, clipY })));
    if (AUDIT) ACTORS.push({ name: `soldierIn${k}`, items: items.slice(g0) });
  };
  const trojan = (x: number, z: number, o: Partial<HOpt>, ry: number, k: number, sc = 1.0) =>
    dress(human({ outfit: "trojan", hl: [-62, 250, 40], hr: [62, 250, 40], blink: blink(k + 5), ...o }), mul(T(x, 0, z), mul(RY(ry), Sc(sc))), 30 + k);
  const night = (a: number) => { wall = mix3(wall, hex("#0d1230"), a); floor = mix3(floor, hex("#3b3f58"), a); exposure = mix(exposure, 0.8, a); };
  void night;
  // -------------------------------------------------------------- 0 hook
  if (i === 0) {
    wall = hex("#8fb6cf"); floor = hex("#d2b274"); exposure = 0.97;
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
      const x = mix(-760 + k * 190, -330 + k * 190, charge) - hit * 90;
      soldier(x, 260 - k * 60, { ph: sec * 7 + k, walk: hit > 0.9 ? 0.2 : 1, hl: [-70, 280, 40], hr: [74, 330 + Math.sin(sec * 7 + k) * 14, 40], mouth: hit < 0.2 ? Math.abs(Math.sin(sec * 11 + k)) : 0, brow: hit, shield: true, spear: true, pitch: -10 * hit }, mix(90, -90, hit), k);
    });
    if (sec > b - 0.4) for (let k = 0; k < 7; k++) {
      const t0 = b - 0.3 + k * 0.1, tt = clamp01((sec - t0) / 0.8);
      if (tt > 0 && tt < 1) items.push({ mesh: boil(once("rock", () => sphere(34, 12, 6)), seed + k, 5, 0.04), m: T(-700 + k * 70, 760 - tt * tt * 720, -560 + tt * 700), mat: 35 });
    }
    const track = mix(-570, -140, charge);
    cam = { target: [track, 360, 0], elev: 5, yaw: mix(-14, 10, p), dist: 2400, zoom: 1.25, focus: 2400 - 120 };
    return { items, cam, floor, wall, exposure, tint: nightTint };
  }
  // -------------------------------------------------------------- 2 the horse is built; it was a trick
  if (i === 2) {
    wall = hex("#9ec0d6"); troy3(items, seed, 0);
    items.push({ mesh: once("sea", () => plane(-4200, 500, 4200, 1300, 3, 8, 6)), mat: 28, noCast: true });
    const rise = ease(prog(sec, cw(2, "giant") - 0.2, 0.9));
    if (rise > 0.01) horseParts(items, seed, 150, -20, 0, 0.1 + 0.9 * rise, 0, f, 0, false);
    [-1, 1].forEach((s, k) => {
      const hit = Math.sin(sec * 9 + k * 1.5), x = 150 + s * 300;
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
    soldier(mix(-130, -30, trick), 520, { walk: 0, yaw: mix(0, -35, trick), pitch: 0, brow: trick, mouth: 0.1 * trick, hl: [-62, 250, 40], hr: [62, 250, 40] }, mix(35, 8, trick), 9, 1.15);
    cam = { target: [150, mix(330, 380, trick), 0], elev: mix(2, 5, p), yaw: mix(8, -4, p), dist: 2300, zoom: mix(1.0, 1.22, trick), focus: 2300 - 100 };
    return { items, cam, floor, wall, exposure, tint: nightTint };
  }
  // -------------------------------------------------------------- 3 discovery (low angle, then a close-up on "gift")
  if (i === 3) {
    troy3(items, seed, 0);
    horseParts(items, seed, 270, 0, 0, 0.95, 0, f, 0, false);
    const arrive = ease(prog(sec, TL.starts[3] + 0.0, 2.2)), gift = ease(prog(sec, cw(3, "gift") - 0.1, 0.4));
    [0, 1, 2].forEach((k) => trojan(mix(-480 + k * 100, -260 + k * 120, arrive), 240 + (k % 2) * 60, { ph: sec * 6 + k, walk: arrive < 0.98 ? 1 : 0, yaw: 62 * (1 - gift * 0.2), pitch: -26, look: [1, 1], mouth: 0.5 * gift, brow: gift, hl: [-62 - gift * 40, 250 + gift * 80, 40], hr: [62 + gift * 40, 250 + gift * 80, 40] }, 90 - gift * 40, k, 1.0));
    cam = { target: [mix(0, 20, arrive), 400, 0], elev: mix(0, 3, p), yaw: mix(14, -6, p), dist: 1900, zoom: mix(0.98, 1.15, gift), focus: 1900 - 100 };
    return { items, cam, floor, wall, exposure, tint: nightTint };
  }
  // -------------------------------------------------------------- 4 they circle it and touch it (orbit)
  if (i === 4) {
    troy3(items, seed, 0);
    horseParts(items, seed, 0, 0, 0, 0.9, 0, f, 0, false);
    const ang = mix(-0.5, 2.4, ease(p));
    [0, 1, 2].forEach((k) => {
      const a = ang + k * 2.0, rr = 340;
      const x = Math.cos(a) * rr, z = Math.sin(a) * rr * 0.8 + 60;
      const touch = k === 0 ? ease(prog(sec, cw(4, "touched") - 0.3, 0.4)) : 0;
      trojan(x, z, { ph: sec * 5 + k, walk: touch > 0.5 ? 0 : 0.8, pitch: -15, look: [-1, 0.5], hr: [70, 250 + 60 * touch, 40 + 70 * touch], mouth: 0.15 }, -(a * 57.3) + 180, k + 4, 1.0);
    });
    for (let k = 0; k < 5; k++) items.push({ mesh: once("dust", () => sphere(7, 8, 5)), m: T(-30 + k * 12 + Math.sin(f * 0.2 + k) * 4, 260 - ((f * 2.4 + k * 40) % 200), 90), mat: 7, noCast: true });
    cam = { target: [0, 380, 0], elev: 6, yaw: mix(-42, 42, ease(p)), dist: 2000, zoom: mix(1.0, 1.2, ease(p)), focus: 2000 };
    return { items, cam, floor, wall, exposure, tint: nightTint };
  }
  // -------------------------------------------------------------- 5 the priest
  if (i === 5) {
    troy3(items, seed, 0);
    horseParts(items, seed, 300, -20, 0, 0.8, 0, f, 0, false);
    const run = ease(prog(sec, TL.starts[5] + 0.0, 1.0)), beg = sec > cw(5, "begged") - 0.15 ? 1 : 0;
    const shake = sec > cw(5, "not") - 0.1 ? Math.sin(sec * 10) * 38 : 0;
    dress(human({ outfit: "priest", ph: sec * 7, walk: run < 1 ? 1 : 0, yaw: shake, pitch: -4, hl: [-84, 330 + beg * 60 + Math.sin(sec * 8) * 10 * beg, 90 + beg * 20], hr: [84, 330 + beg * 60 + Math.cos(sec * 8) * 10 * beg, 90 + beg * 20], mouth: beg * Math.abs(Math.sin(sec * 11)), brow: beg, blink: blink(1) }), mul(T(mix(-520, -60, run), 0, 250), mul(RY(mix(90, 0, run)), Sc(1.15))), 20);
    const ignore = ease(prog(sec, cw(5, "listened") - 0.6, 0.6));
    [0, 1].forEach((k) => trojan(-420 + k * 560, 40, { ph: sec * 5, walk: ignore * 0.6, yaw: mix(40, 20, ignore), blink: blink(k + 4) }, mix(-60 + k * 120, 160 * (k ? -1 : 1), ignore), k + 8));
    const close = ease(prog(sec, cw(5, "begged") - 0.2, 0.5));
    cam = { target: [-60, 440, 0], elev: 6, yaw: mix(8, -6, p), dist: 1900, zoom: mix(0.95, 1.1, close), focus: 1900 - 180 };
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
    const lie = (parts: Part[], x: number, z: number, ry: number) => { const g0 = items.length; items.push(...sleeper(parts, x, z, ry)); if (AUDIT) ACTORS.push({ name: "sleeper", items: items.slice(g0) }); };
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
      const path = (k: number): [number, number, number] => {                    // x, z, facing
        const v = clamp01(u * 1.1 - k * 0.07);
        if (v < 0.4) { const q = v / 0.4; return [mix(HX - 70 + k * 30, GX - 90, q), HZ + 190 + k * 20, mix(-90, -90, q)]; }
        const q = (v - 0.4) / 0.6; return [mix(GX - 90 + k * 40, GX + (k - 1) * 70, q), mix(HZ + 190 + k * 20, -1330, q), mix(-90, 180, Math.min(1, q * 3))];
      };
      [0, 1, 2].forEach((k) => {
        const [lx, lz, fy] = path(k);
        soldier(lx, lz, { ph: sec * 8 + k * 1.3, walk: 0.75, pitch: 22, brow: 1, mouth: 0, look: [0, 0], hr: [62, 250, 40], hl: [-62, 250, 40], spear: k !== 1 }, fy, k + 25, 0.9);
      });
      const [cx0, cz0] = path(1);
      cam = { target: [cx0 + (u < 0.4 ? -60 : 0), 300, cz0 + 40], elev: mix(3, 7, u), yaw: mix(10, 4, u), dist: mix(1500, 1700, u), zoom: mix(1.35, 1.1, u), focus: mix(1500, 1700, u) - 40 };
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


// ---- framing guard: keep every character and the horse fully inside the frame ----
const actorBox = (a: { items: Item[] }, cam: ReturnType<typeof lookCam>) => {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, any = false;
  for (const it of a.items) {
    const p = it.mesh.p, m = it.m, step = Math.max(1, Math.floor(p.length / 3 / 220));
    for (let v = 0; v < p.length / 3; v += step) {
      const x = p[v * 3], y = p[v * 3 + 1], z = p[v * 3 + 2];
      const X = m ? m[0] * x + m[1] * y + m[2] * z + m[3] : x, Y = m ? m[4] * x + m[5] * y + m[6] * z + m[7] : y, Z = m ? m[8] * x + m[9] * y + m[10] * z + m[11] : z;
      const s = project(cam, X, Y, Z); if (s.z <= 0) continue;
      any = true; if (s.x < x0) x0 = s.x; if (s.x > x1) x1 = s.x; if (s.y < y0) y0 = s.y; if (s.y > y1) y1 = s.y;
    }
  }
  return any ? { x0, y0, x1, y1 } : null;
};
export const guardedCam = (S: Stage, w: number, h: number, ss: number) => {
  let zoom = S.cam.zoom ?? 1, sx = 0, sy = 0;
  const mk = () => lookCam(w, h, ss, S.cam.target, S.cam.elev, S.cam.yaw, S.cam.dist, zoom, false, sx, sy);
  const acts = S.actors ?? [];
  const mX = 40 * ss, mTop = 70 * ss, mBot = 40 * ss;
  for (let iter = 0; iter < 14; iter++) {
    const cam = mk();
    let u: { x0: number; y0: number; x1: number; y1: number } | null = null;
    const fx0 = mX, fx1 = w - mX, fy0 = mTop, fy1 = h - mBot, cl = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
    for (const a of acts) {
      const B = actorBox(a, cam); if (!B) continue;
      const cx = (B.x0 + B.x1) / 2, cy = (B.y0 + B.y1) / 2;
      const d = Math.max(0, -cx, cx - w) / w, dv = Math.max(0, -cy, cy - h) / h, dd = Math.max(d, dv);
      const k = dd <= 0.45 ? 1 : Math.max(0, 1 - (dd - 0.45) / 0.5), wgt = k * k * (3 - 2 * k);   // 1 when the actor is in the shot, fading to 0 as it moves far away
      if (wgt <= 0.001) continue;
      const V = { x0: cl(B.x0, fx0, fx1), y0: cl(B.y0, fy0, fy1), x1: cl(B.x1, fx0, fx1), y1: cl(B.y1, fy0, fy1) };
      const C = { x0: V.x0 + (B.x0 - V.x0) * wgt, y0: V.y0 + (B.y0 - V.y0) * wgt, x1: V.x1 + (B.x1 - V.x1) * wgt, y1: V.y1 + (B.y1 - V.y1) * wgt };
      u = u ? { x0: Math.min(u.x0, C.x0), y0: Math.min(u.y0, C.y0), x1: Math.max(u.x1, C.x1), y1: Math.max(u.y1, C.y1) } : C;
    }
    if (!u) break;
    const uw = u.x1 - u.x0, uh = u.y1 - u.y0;
    const s = Math.min(1, (w - 2 * mX) / Math.max(1, uw), (h - mTop - mBot) / Math.max(1, uh));
    const ccx = w / 2 + sx * ss, ccy = h / 2 + sy * ss;                               // zoom scales the picture about the (shifted) centre
    const x0 = ccx + (u.x0 - ccx) * s, x1 = ccx + (u.x1 - ccx) * s, y0 = ccy + (u.y0 - ccy) * s, y1 = ccy + (u.y1 - ccy) * s;
    let dx = 0, dy = 0;
    if (x0 < mX) dx = mX - x0; else if (x1 > w - mX) dx = w - mX - x1;
    if (y0 < mTop) dy = mTop - y0; else if (y1 > h - mBot) dy = h - mBot - y1;

    if (s >= 0.999 && Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) break;
    zoom *= s; sx += dx / ss; sy += dy / ss;
  }
  return mk();
};
export const stage = (scene: number, lt: number, f: number, dur: number): Stage => {
  ACTORS.length = 0;
  const S = stageRaw(scene, lt, f, dur);
  return { ...S, actors: ACTORS.map((a) => ({ name: a.name, items: a.items })) };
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
  const shade = (S: Stage) => {
  const { items } = S;
  COL[0] = S.floor; COL[1] = S.wall;
  const cam = OUTRO_MODE ? lookCam(w, h, ss, S.cam.target, S.cam.elev, S.cam.yaw, S.cam.dist, S.cam.zoom ?? 1) : guardedCam(S, w, h, ss);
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
      if (!idv) { fb[q] = COL[1][0] * 0.8; fb[q + 1] = COL[1][1] * 0.8; fb[q + 2] = COL[1][2] * 0.8; continue; }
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
      let tint = 0.95 + (n0 - 0.5) * 0.25 + h0 * 0.02;
      if (mat === 46) {                                   // brick courses with mortar lines, like a built miniature wall
        const row = Math.floor(Y / 34), crd = Math.abs(Nx) > 0.7 ? Z : X, bx = crd + (row & 1) * 46, bi = Math.floor(bx / 92);
        const my = Y / 34 - row, mx = bx / 92 - bi;
        const hs = Math.sin(row * 12.9898 + bi * 78.233) * 43758.5453, fr = hs - Math.floor(hs);
        tint *= (my < 0.1 || mx < 0.045) ? 0.6 : 0.93 + 0.14 * fr;
      } else if (mat === 33) {                            // horizontal planks on the horse
        const gy = Y / 30 - Math.floor(Y / 30); if (gy < 0.07) tint *= 0.66;
      }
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
  };
  let S: Stage;
  if (OUTRO_MODE) { S = outroStage(f10 / 10); shade(S); }
  else {
    S = stage(scene, lt, f, TL.d[scene]);
    const DIS = 0.3;                                         // soft dissolve into each new scene (not inside the continuous night sequence)
    if (scene >= 1 && scene !== 8 && scene !== 9 && lt < DIS) {
      const So = stage(scene - 1, sec - TL.starts[scene - 1], f, TL.d[scene - 1]);
      shade(So); const keep = fb.slice();
      shade(S);
      const a = ease(lt / DIS);
      for (let k = 0; k < fb.length; k++) fb[k] = keep[k] * (1 - a) + fb[k] * a;
      const A = So.tint ?? [1, 1, 1], B2 = S.tint ?? [1, 1, 1];
      S = { ...S, exposure: mix(So.exposure, S.exposure, a), tint: (So.tint || S.tint) ? [mix(A[0], B2[0], a), mix(A[1], B2[1], a), mix(A[2], B2[2], a)] as V3 : undefined };
    } else shade(S);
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
const GOLD = new Set(["subscribe", "like", "share", "horse", "trojan", "gift", "hollow", "hidden", "army", "creak", "dark", "wooden", "troy", "wrong"]);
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
const HookHeadline: React.FC<{ sec: number }> = ({ sec }) => {
  const ws = TL.words[0] as unknown as { w: string; a: number }[];
  const lines = [["WHAT", "IF", "THE", "GREATEST", "GIFT"], ["TROY", "EVER", "RECEIVED", "WAS"], ["ACTUALLY", "ITS", "DESTRUCTION?"]];
  const out = 1 - Math.max(0, Math.min(1, (sec - (TL.starts[1] - 0.35)) / 0.3));
  let idx = 0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 150, opacity: out, textAlign: "center", fontFamily: SLAMFONT, fontWeight: 900 }}>
      <div style={{ fontSize: 32, letterSpacing: 9, color: "#fff", marginBottom: 18, WebkitTextStroke: "6px #1b1410", paintOrder: "stroke fill" }}>AN ANCIENT LEGEND</div>
      {lines.map((ln, li) => (
        <div key={li} style={{ fontSize: 56, lineHeight: 1.16, whiteSpace: "nowrap" }}>
          {ln.map((w, wi) => {
            const a = ws[idx]?.a ?? 0; idx++;
            const spoken = sec >= a - 0.02, key = w.replace(/[^A-Z]/g, "");
            const color = key === "DESTRUCTION" ? "#ff6a4d" : key === "GIFT" ? "#ffd36b" : "#ffffff";
            return <span key={wi} style={{ display: "inline-block", marginRight: 18, color, opacity: spoken ? 1 : 0.4, transform: spoken ? "scale(1)" : "scale(0.96)", WebkitTextStroke: "10px #1b1410", paintOrder: "stroke fill" }}>{w}</span>;
          })}
        </div>
      ))}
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
      {scene === 0 ? <HookHeadline sec={sec} /> : null}
      {scene === 2 ? <SlamLine sec={sec} t0={wordT(2, "giant") - 0.1} t1={wordT(2, "sail")} top={170} size={92} color="#ffd36b">THE TROJAN HORSE</SlamLine> : null}
      {scene === 2 ? <SlamLine sec={sec} t0={wordT(2, "trick") - 0.15} top={300} size={130} color="#ff6a4d">A TRICK!</SlamLine> : null}
      {scene === 8 ? <SlamLine sec={sec} t0={wordT(8, "hidden") - 0.2} top={170} size={120} color="#ffd36b">HIDDEN</SlamLine> : null}
      {scene === 10 ? <SlamLine sec={sec} t0={wordT(10, "army") - 0.5} top={170} size={96} color="#ffd36b">THE GATES OPEN</SlamLine> : null}
      {scene === 11 ? <><SlamLine sec={sec} t0={wordT(11, "burned") - 0.2} t1={wordT(11, "didn't") + 0.3} top={170} size={120} color="#ff6a4d">TROY BURNS</SlamLine>
        <SlamLine sec={sec} t0={wordT(11, "wrong") - 0.35} top={170} size={78} color="#ffd36b">THE WRONG GIFT</SlamLine></> : null}
      {cap && scene !== 0 ? <Caption text={cap.t} age={sec - cap.a} /> : null}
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
const BTN = { like: { x: -230, y: 1130, w: 300, h: 150 }, share: { x: 230, y: 1130, w: 300, h: 150 }, sub: { x: 0, y: 900, w: 560, h: 160 } };
const outroStage = (sec: number): Stage => {
  // same miniature as the story: Troy's gate, torches, the horse, a Trojan and a Greek soldier; the buttons are wooden plaques
  const f = Math.round(sec * 30), seed = Math.floor(f / 3);
  const items: Item[] = [
    { mesh: once("flC", () => plane(-4200, -2400, 4200, 2200, 0, 28, 24)), mat: 0, noCast: true },
    { mesh: once("wlC", () => plane(-4600, -1900, 4600, 1900, 0, 16, 12)), m: mul(T(0, 1700, -2300), [1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0]), mat: 1, noCast: true },
  ];
  troy3(items, seed, 0);
  torch(items, -560, 120, f, 1); torch(items, 560, 120, f, 2);
  horseParts(items, seed, -560, -260, 8, 0.8, 0, f, 0, false);
  const plaque = (b: { x: number; y: number; w: number; h: number }, t0: number, mat: number, press: number, key: string) => {
    const s = back((sec - t0) / 0.35);
    if (s <= 0.01) return;
    const sy = s * (1 - 0.22 * press);
    const M2: M34 = mul(T(b.x, b.y - (1 - sy) * b.h * 0.5, 0), Sc(s, sy, s));
    items.push({ mesh: boil(once(`plk${key}`, () => box(-b.w / 2, -b.h / 2, -26, b.w / 2, b.h / 2, 26)), seed + key.length, 4, 0.02), m: M2, mat: 25 });
    items.push({ mesh: boil(once(`pfc${key}`, () => box(-b.w / 2 + 16, -b.h / 2 + 16, 26, b.w / 2 - 16, b.h / 2 - 16, 40)), seed + key.length + 3, 3, 0.02), m: M2, mat });
  };
  const pressLike = sec > OT.like + 0.1 && sec < OT.like + 0.45 ? Math.sin((sec - OT.like - 0.1) / 0.35 * Math.PI) : 0;
  const subbed = sec > OT.done;
  plaque(BTN.like, OT.like, 14, pressLike, "like"); plaque(BTN.share, OT.share, 28, 0, "share"); plaque(BTN.sub, OT.sub, subbed ? 10 : 20, sec > OT.done - 0.05 && sec < OT.done + 0.15 ? 1 : 0, "sub");
  if (subbed) {
    const s = back((sec - OT.done - 0.05) / 0.3);
    items.push({ mesh: once("bellB", () => sphere(40, 14, 8)), m: mul(T(BTN.sub.x + 340, BTN.sub.y + 10 + Math.sin(sec * 20) * 6, 20), Sc(s * 0.9, s * 1.1, s * 0.9)), mat: 24 });
  }
  if (sec > OT.done) for (let k = 0; k < 26; k++) {
    const tt = sec - OT.done, a = (k / 26) * 6.2832 + k, sp = 260 + (k % 5) * 90;
    items.push({ mesh: once("conf", () => sphere(14, 8, 5)), m: T(BTN.sub.x + Math.cos(a) * sp * tt, BTN.sub.y + Math.sin(a) * sp * tt * 0.9 + 320 * tt - 520 * tt * tt, 60), mat: [14, 24, 28, 10, 20][k % 5], noCast: true });
  }
  const cheer = sec > OT.done - 0.1 ? Math.abs(Math.sin((sec - OT.done + 0.1) * 11)) * 38 : 0;
  const enter = clamp01(sec / 0.4), ex = 1 - Math.pow(1 - enter, 3);
  const waveY = 360 + Math.sin(sec * 14) * 40;
  const trojan = human({ outfit: "trojan", ph: sec * 8, walk: enter < 1 ? 1 : 0, hop: cheer, yaw: Math.sin(sec * 3) * 10, hl: [-70, 250, 40], hr: [100, waveY + 30 + (sec > OT.done - 0.1 ? 100 : 0), 40], mouth: sec > 0.35 && sec < 2.25 ? Math.abs(Math.sin(sec * 13)) * 0.8 : 0.1, brow: 1, blink: 0 });
  const greek = human({ outfit: "soldier", ph: sec * 8, walk: enter < 1 ? 1 : 0, hop: cheer * 0.8, yaw: -12, hl: [-62, 250, 40], hr: [62, 330, 40], mouth: sec > 0.35 && sec < 2.25 ? Math.abs(Math.sin(sec * 12 + 1)) * 0.6 : 0.1, brow: 1, shield: true, spear: true, blink: 0 });
  const dress = (parts: Part[], M: M34, k: number) => items.push(...place(parts, M).map((it, i) => ({ ...it, mesh: [3, 28, 14, 4].includes(it.mat) && i % 2 === 0 ? boil(it.mesh, seed + 900 + k * 5 + i, 4, 0.03) : it.mesh })));
  dress(trojan, mul(T(mix(-760, -170, ex), 0, 250), Sc(1.45)), 1);
  dress(greek, mul(T(mix(760, 260, ex), 0, 290), mul(RY(-14), Sc(1.35))), 2);
  return { items, cam: { target: [0, 470, 0], elev: 0, yaw: 0, dist: 2500, focus: 2480 }, floor: hex("#d2b274"), wall: hex("#8fb6cf"), exposure: 0.98 };
};
const OutroOverlay: React.FC = () => {
  const f10 = useCurrentFrame();
  const sec = f10 / 10;
  const subbed = sec > OT.done;
  const at = (b: { x: number; y: number }) => ({ left: 540 + b.x - 250, top: 960 - (b.y - 470) - 40, width: 500, textAlign: "center" as const });
  const pop = (t0: number) => ({ opacity: Math.max(0, Math.min(1, (sec - t0) / 0.15)), transform: `scale(${back((sec - t0) / 0.35)})` });
  const style = { position: "absolute" as const, fontFamily: SLAMFONT, fontWeight: 900, color: "#fff", WebkitTextStroke: "9px #1b1410", paintOrder: "stroke fill" as const, fontSize: 52 };
  return (
    <AbsoluteFill>
      <div style={{ ...style, left: 0, right: 0, top: 160, textAlign: "center", fontSize: 76, ...pop(0.05) }}>ENJOYED THE VIDEO?</div>
      <div style={{ ...style, ...at(BTN.like), ...pop(OT.like) }}>LIKE</div>
      <div style={{ ...style, ...at(BTN.share), ...pop(OT.share) }}>SHARE</div>
      <div style={{ ...style, ...at(BTN.sub), fontSize: 50, left: 540 - 300, width: 600, ...pop(OT.sub) }}>{subbed ? "SUBSCRIBED" : "SUBSCRIBE"}</div>
      <Caption text="Like, share and subscribe!" age={Math.max(0, sec - 0.35)} />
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

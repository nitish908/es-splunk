import React from "react";
import { FPS } from "../story";
import {
  FloorTex, Item, M34, Mesh, RY, S as Sc, Shadow, T, V3,
  box, clamp01, cyl, fbm3, hex, ign, lathe, lookCam, merge, mix, mul, norm, once, plane, present, rasterize, rnd, sphere, sstep, tube,
} from "../styles/3d/mesh";
import { glView } from "../styles/3d/view";
import type { Draw } from "../styles/3d/view";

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
const L62 = norm([-0.5, 0.68, 0.55]);
const sh62 = () => once("sh62", () => new Shadow(1200, L62, [0, 300, 0], 1300));
/* ---------- Cleopatra clay diorama ---------- */
const COL: Record<number, V3> = {
  0: hex("#d9b46a"), 1: hex("#8fb6cf"), 2: hex("#f1ead8"), 3: hex("#b8794a"), 4: hex("#1c1a1f"), 5: hex("#e0a526"), 6: hex("#2a9d8f"),
  7: hex("#e6cf9a"), 8: hex("#b9b6b0"), 9: hex("#f6f1e4"), 10: hex("#3c8a3f"), 11: hex("#6b4423"), 12: hex("#101010"), 13: hex("#fbfbf4"),
  14: hex("#c8372d"), 15: hex("#8d8a84"), 16: hex("#a7683f"),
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
  const collar = once("c_collar", () => lathe([[30, 270], [66, 264], [72, 254], [64, 247], [30, 256], [30, 270]], 40, 60));
  const collar2 = once("c_collar2", () => lathe([[44, 266], [60, 262], [63, 258], [44, 261]], 40, 60));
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
    sph(40, 3, 0, 336, 16, 0.92, 1.08, 0.92), sph(21, 2, -47, 256, 0), sph(21, 2, 47, 256, 0),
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
    sph(7, 3, 0, 324, 58, 0.9, 1.1, 0.9), sph(5, 14, 0, 309, 57, 1.5, 0.32, 0.5),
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
void COLm; void rnd; void clamp01; void sstep; void box; void FPS; void fbm3; void ign; void norm;

export const drawCleo: Draw = (f0, t, ctx) => {
  const f = Math.floor(f0 / 3) * 3;
  const { w, h, ss, fb, g } = t;
  const cam = lookCam(w, h, ss, [0, 380, 0], 12, 0, 2350, 1);
  const seed = Math.floor(f / 3);
  const walk = clamp01(f / 36);
  const e = 1 - Math.pow(1 - walk, 3);
  const cx = mix(-700, -150, e);
  const bob = walk < 1 ? Math.abs(Math.sin(f * 0.55)) * 9 : Math.sin(f * 0.12) * 2.5;
  const sway = walk < 1 ? Math.sin(f * 0.55) * 2.5 : Math.sin(f * 0.1) * 1.8;
  const waving = clamp01((f - 40) / 10);
  const M: M34 = mul(T(cx, bob, 150), mul(RY(-10 + Math.sin(f * 0.07) * 6), [Math.cos(sway * 0.0175), -Math.sin(sway * 0.0175), 0, 0, Math.sin(sway * 0.0175), Math.cos(sway * 0.0175), 0, 0, 0, 0, 1, 0]));
  const items: Item[] = [
    { mesh: once("flC", () => plane(-2600, -1400, 2600, 1700)), mat: 0, noCast: true },
    { mesh: once("wlC", () => plane(-2600, -1900, 2600, 1900)), m: mul(T(0, 1500, -1400), [1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0]), mat: 1, noCast: true },
    { mesh: boil(pyramid(), seed, 8, 0.012), m: mul(T(-230, 0, -520), RY(45)), mat: 7 },
    { mesh: boil(pyramid(), seed + 1, 8, 0.012), m: mul(T(560, 0, -1000), mul(RY(40), Sc(0.7))), mat: 7 },
    { mesh: boil(once("moonC", () => sphere(130, 40, 20)), seed + 2, 6, 0.02), m: T(300, 900 + Math.sin(f * 0.04) * 8, -700), mat: 8 },
    ...[[-60, 40, 118, 38], [50, -40, 124, 26], [-20, -70, 124, 20], [70, 60, 112, 18]].map(([ox, oy, oz, r], i): Item => ({ mesh: boil(once(`cr${i}`, () => sphere(r, 16, 8)), seed + 20 + i, 3, 0.05), m: mul(T(300 + ox, 900 + oy + Math.sin(f * 0.04) * 8, -700 + oz - r * 0.5), Sc(1, 1, 0.45)), mat: 15 })),
  ];
  // palm tree
  const trunk: V3[] = [[0, 0, 0], [14, 120, 0], [20, 260, 0], [12, 380, 0]];
  items.push({ mesh: boil(once("palmT", () => tube(trunk, (u) => mix(24, 14, u), 10)), seed + 30, 5, 0.03), m: T(600, 0, -80), mat: 11 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2, sway2 = Math.sin(f * 0.08 + i) * 6;
    const leaf: V3[] = [[0, 0, 0], [Math.cos(a) * 60, 40 + sway2, Math.sin(a) * 60], [Math.cos(a) * 120, 20 + sway2, Math.sin(a) * 120], [Math.cos(a) * 170, -40 + sway2, Math.sin(a) * 170]];
    items.push({ mesh: boil(tube(leaf, (u) => mix(14, 3, u), 8), seed + 31 + i, 3, 0.05), m: T(612, 380, -80), mat: 10 });
  }
  items.push(...place(cleo(waving * Math.sin(f * 0.22) + waving * 0.2), M).map((it, i) => ({ ...it, mesh: it.mat === 2 || it.mat === 3 || it.mat === 4 || it.mat === 5 ? boil(it.mesh, seed + 40 + i, 5, 0.03) : it.mesh })));
  // workers hauling a block
  const wp = f * 0.28;
  [0, 1, 2].forEach((k) => {
    const wx = 150 + k * 95 - ((f * 1.4) % 20), wz = 40 - k * 20;
    items.push(...place(worker(wp + k * 1.3, k), mul(T(wx, Math.abs(Math.sin(wp + k * 1.3)) * 4, wz), RY(-70))).map((it, i) => ({ ...it, mesh: boil(it.mesh, seed + 60 + k * 10 + i, 4, 0.04) })));
  });
  items.push({ mesh: boil(once("blk", () => box(-60, 0, -45, 60, 70, 45)), seed + 90, 5, 0.02), m: T(450 - ((f * 1.4) % 20), 8, -10), mat: 7 });
  rasterize(g, cam, items);
  const sm = once("shC", () => new Shadow(1400, L62, [0, 300, -200], 1700));
  sm.render(items);
  const domes = once("dC", () => [[0, 1, 0.1], [0.7, 0.7, 0.2], [-0.7, 0.7, 0.2], [0.1, 0.65, 0.75], [0, 0.72, -0.7]].map((d) => new Shadow(300, norm(d as V3), [0, 300, -200], 1700)));
  domes.forEach((d) => d.render(items));
  const ft = once("ftC", () => new FloorTex(320, -1500, -1400, 1500, 1500));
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

export const CleoClay: React.FC = glView(drawCleo, 1.5);

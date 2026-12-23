/* ---------- Inside the Great Pyramid ---------- */
const L = PT.lines;
const wt = (li: number, w: string) => { const x = L[li].words.find((v) => v.w.toLowerCase().replace(/[^a-z0-9]/g, "") === w); if (!x) throw new Error("word " + w); return x.a; };
export const S = L.map((l, i) => (i ? l.start - 0.1 : 0));
const OPENS = wt(0, "inside") - 0.15, DROP = wt(2, "drops"), BEAMS = wt(4, "some") - 0.12, VACANT = wt(5, "empty"), RAYS = wt(6, "cosmic") - 0.1, VOID = wt(6, "huge") - 0.1, NOB = wt(6, "nobody");
export type Lab = { text: string; p: V3; a: number; size?: number; color?: string };
export let LABELS: Lab[] = [];
export let CAMNOW: Cam | null = null;
const app = (m: M34, v: V3): V3 => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2] + m[3], m[4] * v[0] + m[5] * v[1] + m[6] * v[2] + m[7], m[8] * v[0] + m[9] * v[1] + m[10] * v[2] + m[11]];
const bell = (t: number, a: number, d: number) => { const k = (t - a) / d; return k <= 0 || k >= 1 ? 0 : Math.sin(k * Math.PI); };
/** the explorer ("you"): waist can bend, optional torch */
const you = (items: Item[], G: M34, x: number, z: number, yaw: number, o: Partial<HOpt>, e: { lean?: number; bend?: number; sc?: number; y?: number; torch?: number } = {}, f = 0) => {
  const M = mul(G, mul(T(x, e.y ?? 0, z), mul(RY(yaw), mul(RX(e.lean ?? 0), Sc(e.sc ?? 1)))));
  const B: M34 = mul(T(0, 205, 0), mul(RX(e.bend ?? 0), T(0, -205, 0)));
  const h: HOpt = { outfit: "archaeo", hl: [-78, 175, 10], hr: [78, 175, 10], ...o };
  human(h).forEach(([mesh, m, mat], i) => items.push({ mesh, m: mul(M, i < 4 ? m ?? I : mul(B, m ?? I)), mat }));
  if (e.torch) { const p = app(M, app(B, h.hr)); const s = e.sc ?? 1; items.push({ mesh: once("tstick", () => cyl(7, 9, 90, 8)), m: mul(T(p[0], p[1] - 30 * s, p[2]), Sc(s)), mat: 25 }); flame3(items, p[0], p[1] + 58 * s, p[2], f, 1, 0.95 * s); }
};
const slab = (items: Item[], G: M34, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: number, cast = false) =>
  items.push({ mesh: once(`sl${[x0, y0, z0, x1, y1, z1].map(Math.round)}`, () => box(x0, y0, z0, x1, y1, z1)), m: G, mat, noCast: !cast });
/** pyramid cut in half, 10 units to the metre; the north face is on the left */
const seg2 = (items: Item[], x0: number, y0: number, x1: number, y1: number, th: number, mat: number, z = 9) => {
  const len = Math.hypot(x1 - x0, y1 - y0); if (len < 2) return;
  if (mat === 44) items.push({ mesh: once(`so${Math.round(len)}_${th}`, () => box(-9, -th / 2 - 9, -5, len + 9, th / 2 + 9, 5)), m: mul(T(x0, y0, z - 5), RZ(Math.atan2(y1 - y0, x1 - x0) * 57.2958)), mat: 41, noCast: true });
  items.push({ mesh: once(`sg${Math.round(len)}_${th}`, () => box(0, -th / 2, -6, len, th / 2, 6)), m: mul(T(x0, y0, z), RZ(Math.atan2(y1 - y0, x1 - x0) * 57.2958)), mat, noCast: true });
};
const ROUTE: [number, number][] = [[-1120, 62], [-800, 62], [-430, 232], [-20, 440], [60, 446], [150, 446]];
const along = (k: number): [number, number] => { const d = ROUTE.slice(1).map((p, i) => Math.hypot(p[0] - ROUTE[i][0], p[1] - ROUTE[i][1])); let r = clamp01(k) * d.reduce((a, b) => a + b, 0); for (let i = 0; i < d.length; i++) { if (r <= d[i] || i === d.length - 1) { const u = r / d[i]; return [mix(ROUTE[i][0], ROUTE[i + 1][0], u), mix(ROUTE[i][1], ROUTE[i + 1][1], u)]; } r -= d[i]; } return ROUTE[0]; };
const cutaway = (items: Item[], open: number, walk: number, sec: number, glow: number) => {
  for (let k = 0; k < 14; k++) {
    const hw = 1150 - k * 82;
    items.push({ mesh: once(`cb${k}`, () => box(-hw, k * 105, -hw, hw, (k + 1) * 105, 0)), mat: 46 });
    if (open < 1) items.push({ mesh: once(`cf${k}`, () => box(-hw, k * 105, 0, hw, (k + 1) * 105, hw)), m: T(open * 3600, open * 120, open * 300), mat: 46 });
  }
  if (open <= 0) return;
  seg2(items, -1120, 72, -790, 72, 40, 44); seg2(items, -805, 60, -420, 248, 36, 44);
  seg2(items, -432, 262, -14, 474, 92, 44); seg2(items, -40, 452, 80, 452, 34, 44);
  slab(items, I, 61, 423, 0, 181, 529, 9, 41); slab(items, I, 70, 432, 3, 172, 520, 14, 44);
  for (let i = 0; i < 5; i++) slab(items, I, 82, 538 + i * 27, 3, 160, 552 + i * 27, 14, 44);
  if (walk >= 0) { const [x, y] = along(walk); you(items, I, x, 40, 80, { ph: sec * 9, walk: walk > 0 && walk < 1 ? 1 : 0 }, { sc: 0.2, y: y - 12 }); }
  if (glow > 0) { seg2(items, -330, 505, -60, 642, 84, 43, 14); const g = 0.5 + 0.5 * Math.sin(sec * 6); seg2(items, -342, 499, -48, 648, 104 + Math.round(g * 3) * 6, 41, 8); }
};
const elephant = (items: Item[], M: M34, sec: number, k: number) => {
  const add = (mesh: Mesh, m: M34, mat: number) => items.push({ mesh, m: mul(M, m), mat });
  const s = once("eS", () => sphere(60, 18, 10)), flap = 18 * Math.sin(sec * 5 + k);
  add(s, mul(T(0, 98, 0), Sc(1.35, 0.95, 0.95)), 48); add(s, mul(T(88, 128, 0), Sc(0.72, 0.76, 0.72)), 48);
  for (const z of [-1, 1]) { add(s, mul(T(74, 134, z * 46), mul(RY(z * (24 + flap)), Sc(0.6, 0.78, 0.14))), 48); add(once("eE", () => sphere(6, 8, 6)), T(126, 142, z * 22), 12); add(once("eT", () => cyl(5, 2, 38, 6)), mul(T(118, 104, z * 18), RZ(-75)), 9); }
  add(once("eTr", () => tube([[120, 126, 0], [156, 100, 0], [158, 58, 0], [176, 40, 0]], (t) => mix(17, 8, t), 8)), I, 48);
  for (const x of [-48, 46]) for (const z of [-30, 30]) add(once("eL", () => cyl(20, 19, 62, 10)), T(x, 0, z), 48);
};
const man = (items: Item[], x: number, z: number, yaw: number, o: Partial<HOpt>, lean = 0, sc = 1, y = 0) => {
  const M: M34 = mul(T(x, y, z), mul(RY(yaw), mul(RX(lean), Sc(sc))));
  items.push(...place(human({ outfit: "worker", hl: [-78, 175, 10], hr: [78, 175, 10], ...o }), M));
};
const blink = (k: number, sec: number) => ((sec * 0.9 + k * 0.37) % 2.6 < 0.1 ? 1 : 0);
const ground = (items: Item[]) => items.push({ mesh: once("sand", () => plane(-7000, -7000, 7000, 4900, 0, 80, 80)), mat: 0, noCast: true });
const sun = (items: Item[], x: number, y: number, z: number, r: number) => items.push({ mesh: once(`sun${r}`, () => sphere(r, 24, 12)), m: T(x, y, z), mat: 40, noCast: true });
const pyramid = (items: Item[], x: number, z: number, built: number, sc = 1) => {
  const H = 105, N = 12;
  for (let k = 0; k < built; k++) {
    const hw = 920 - k * 72;
    items.push({ mesh: once(`py${k}`, () => box(-hw, k * H, -hw, hw, (k + 1) * H, hw)), m: mul(T(x, 0, z), Sc(sc)), mat: 46 });
  }
  const top = built * H, hw = 920 - built * 72;                      // loose blocks waiting on the unfinished top
  for (let i = 0; i < 4 && built < N; i++) items.push({ mesh: once("loose", () => box(-42, 0, -42, 42, 74, 42)), m: mul(T(x, 0, z), mul(Sc(sc), T(-hw + 90 + i * ((2 * hw - 180) / 3), top, hw - 70))), mat: 46 });
};
const stoneOnSledge = (items: Item[], x: number, z: number) => {
  items.push({ mesh: once("blk", () => box(-160, 52, -105, 160, 275, 105)), m: T(x, 0, z), mat: 46 });
  for (const s of [-1, 1]) {
    items.push({ mesh: once("runner", () => box(-200, 8, -20, 200, 46, 20)), m: T(x, 0, z + s * 86), mat: 25 });
    items.push({ mesh: once("runnerTip", () => tube([[190, 26, 0], [235, 34, 0], [258, 78, 0]], () => 18, 10)), m: T(x, 0, z + s * 86), mat: 25 });
  }
};
const rope = (items: Item[], a: V3, b: V3) => items.push({ mesh: tube([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 22, (a[2] + b[2]) / 2], b], () => 6, 6, false), mat: 25 });
const jar = (items: Item[], x: number, y: number, z: number, tilt = 0) =>
  items.push({ mesh: once("jar", () => lathe([[0, 0], [34, 4], [46, 40], [36, 74], [18, 86], [24, 100], [0, 100]], 24, 40)), m: mul(T(x, y, z), mul(RZ(tilt * 57.2958), T(0, -50, 0))), mat: 16 });
const loaf = (items: Item[], x: number, y: number, z: number) => items.push({ mesh: once("loaf", () => sphere(24, 14, 8)), m: mul(T(x, y, z), Sc(1.2, 0.7, 1)), mat: 33 });

const room = (items: Item[]) => {
  slab(items, I, -1500, -900, -760, 1500, 0, 620, 47); for (let r = 0; r < 5; r++) for (let k = 0; k < 5; k++) { const o = (r % 2) * -150; slab(items, I, -850 + k * 425 + o, r * 220, -790, -850 + (k + 1) * 425 + o - 6, (r + 1) * 220 - 6, -730, 47); }
  for (const s of [-1, 1]) for (let r = 0; r < 5; r++) slab(items, I, s < 0 ? -1700 : 850, r * 220, -760, s < 0 ? -850 : 1700, (r + 1) * 220 - 6, 300, 47);
  for (let k = 0; k < 6; k++) slab(items, I, -880 + k * 294, 1100, -780, -880 + (k + 1) * 294 - 9, 2300, 300, 47);
};
const coffin = (items: Item[], x: number, z: number) => { const M = T(x, 0, z), b = (a: number[]) => slab(items, M, a[0], a[1], a[2], a[3], a[4], a[5], 29, true); b([-285, 0, -125, 285, 40, 125]); b([-285, 40, -125, 285, 250, -92]); b([-285, 40, 92, 285, 250, 125]); b([-285, 40, -92, -250, 250, 92]); b([250, 40, -92, 285, 250, 92]); };

const stageFor = (sec: number, f: number): Stage => {
  const items: Item[] = []; const labs: Lab[] = [];
  COL[46] = hex("#d0a062"); COL[40] = hex("#ff9a3a"); COL[41] = hex("#ffd95a"); COL[43] = hex("#59d8ff"); COL[44] = hex("#2b1c14"); COL[47] = hex("#8f625b"); COL[48] = hex("#8f97a3");
  COL[11] = hex("#9a7441"); COL[16] = hex("#b8673c"); COL[25] = hex("#6a4a30"); COL[9] = hex("#f4eee0"); COL[29] = hex("#2a2a30"); COL[45] = hex("#b98a56");
  const floor = hex("#ecbf70"); let wall = hex("#5fb7ea"), exposure = 1.04, tint: V3 | undefined, cam: Cam;
  let n = 0; while (n < S.length - 1 && sec >= S[n + 1]) n++;
  const lt = sec - S[n], dur = (n < S.length - 1 ? S[n + 1] : PT.total) - S[n], p = ease(lt / dur);
  if (n === 0) {                                            // the pyramid splits open
    ground(items); const op = ease(prog(sec, OPENS, 0.6));
    cutaway(items, op, op > 0.9 ? ease(prog(sec, OPENS + 0.6, dur - OPENS - 0.4)) * 0.24 : -1, sec, 0);
    const j = bell(sec, OPENS, 0.45);
    you(items, I, mix(-760, -560, ease(prog(sec, 0, OPENS))), 1500, sec < OPENS ? 150 : 165, { ph: sec * 9, walk: sec < OPENS ? 1 : 0, hop: j * 120, hl: [-mix(70, 110, j), mix(180, 420, j), 10], hr: [mix(70, 110, j), mix(180, 420, j), 10] }, { sc: 1.05 });
    cam = { target: [0, mix(560, 640, p), 0], elev: mix(3, 9, p), yaw: mix(-26, -4, ease(prog(sec, 0, OPENS + 0.5))), dist: 5200, zoom: mix(0.345, 0.43, ease(prog(sec, 0.2, OPENS + 0.3))), focus: 4350 };
  } else if (n === 1) {                                     // squeezing through the rough tunnel, straight at the camera
    wall = hex("#120c08"); exposure = 1.12; tint = [1.1, 0.96, 0.82];
    slab(items, I, -900, -70, -1500, 900, 0, 900, 45);
    for (let k = 0; k < 9; k++) for (const s of [-1, 1]) for (let y = 0; y < 5; y++) {
      const r = 150 + rnd(k * 5 + y, s + 3) * 50, z = 420 - k * 210, gap = 118 + rnd(k, y + 9) * 34 + (y > 2 ? -8 : 0);
      items.push({ mesh: once(`rk${(k + y) % 4}`, () => boil(sphere(170, 14, 9), 40 + ((k + y) % 4) * 9, 90, 0.011)), m: mul(T(s * (gap + r), 70 + y * 165, z), Sc(r / 170)), mat: 45, noCast: true });
    }
    for (let k = 0; k < 8; k++) items.push({ mesh: once(`rk${k % 4}`, () => boil(sphere(170, 14, 9), 40 + (k % 4) * 9, 90, 0.011)), m: T((k % 2) * 60 - 30, 690, 400 - k * 220), mat: 45, noCast: true });
    items.push({ mesh: once("day", () => box(-200, 0, -8, 200, 620, 8)), m: T(0, 0, -1450), mat: 43, noCast: true });
    const z = mix(-620, 60, lt / dur), wig = Math.sin(sec * 7);
    you(items, I, wig * 9, z, 62 + wig * 9, { ph: sec * 6, walk: 0.5, hl: [-62, 300, 74], hr: [40, 366, 72], brow: -0.6, mouth: 0.25 + 0.2 * wig, yaw: -46, blink: blink(1, sec) }, { lean: wig * 3, torch: 1 }, f);
    cam = { target: [0, 285, z + 20], elev: 4, yaw: wig * 1.2, dist: 1700, zoom: mix(1.5, 1.95, p), focus: 1700 };
  } else if (n === 2) {                                     // low, steep ascending passage in cutaway
    wall = hex("#3a2718"); exposure = 1.08; tint = [1.06, 0.98, 0.9];
    const G: M34 = RZ(26);
    slab(items, G, -1900, -1400, -230, 1900, 0, 110, 46); slab(items, G, -40, 305, -230, 1900, 1500, 110, 46); slab(items, G, -1900, 640, -230, -40, 1500, 110, 46); slab(items, G, -1900, -20, -260, 1900, 700, -230, 45);
    const x0 = mix(-430, -150, ease(prog(sec, S[2], DROP - S[2] + 0.12))), go = prog(sec, DROP + 0.75, S[3] - DROP - 0.75), x = x0 - 20 * ease(prog(sec, DROP + 0.12, 0.3)) + go * 560, hit = bell(sec, DROP + 0.1, 0.4), low = ease(prog(sec, DROP + 0.32, 0.4)), step = Math.sin(sec * 8);
    you(items, G, x - hit * 34, -40, 90, { ph: sec * (low > 0.5 ? 7 : 6), walk: hit > 0.05 ? 0 : low > 0.5 ? (go > 0 ? 0.75 : 0) : 0.8, hl: [-mix(78, 40, low), mix(180, 190, low), mix(20, 110 + 24 * step, low)], hr: [mix(66, 40, low), mix(330, 176, low), mix(60, 120 - 24 * step, low)], mouth: hit * 0.8 + 0.15, brow: -low, pitch: -46 * low, blink: hit > 0.1 ? 1 : 0 }, { lean: mix(20, 12, low), bend: 66 * low, torch: low < 0.5 ? 1 : 0 }, f);
    const c = app(G, [x + 60, 190, 0]);
    cam = { target: [c[0], c[1], 0], elev: 3, yaw: mix(-16, 10, p), dist: 2200, zoom: mix(1.0, 1.32, ease(prog(sec, DROP, 1.4))), focus: 2200 };
    const A = app(G, [x + 330, 0, 110]), Bq = app(G, [x + 330, 305, 110]); const la = ease(prog(sec, wt(2, "four") - 0.1, 0.25)); void A;
    if (la > 0) { items.push({ mesh: once("ruler", () => box(-7, 4, -4, 7, 301, 4)), m: mul(G, T(x + 330, 0, 112)), mat: 41, noCast: true }); labs.push({ text: "4 FT", p: [Bq[0] - 10, Bq[1] + 80, 112], a: la, size: 84 }); }
  } else if (n === 3) {                                     // the Grand Gallery: tilt up and up
    wall = hex("#1a110b"); exposure = 1.12; tint = [1.08, 0.98, 0.88];
    const G: M34 = RX(-9); slab(items, G, -1200, -1500, -3600, 1200, 0, 260, 45);
    for (let k = 0; k < 8; k++) { const y0 = k ? 560 + (k - 1) * 227 : 0, y1 = 560 + k * 227, hw = 300 - k * 25; for (const s of [-1, 1]) slab(items, G, s < 0 ? -1000 : hw, y0, -3600, s < 0 ? -hw : 1000, y1 - 7, 240, 46); }
    slab(items, G, -1000, 2149, -3600, 1000, 2500, 240, 46);
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) flame3(items, ...app(G, [s * 262, 430, -260 - i * 560]), f, i + s, 1.3);
    const up = ease(prog(sec, wt(3, "opens"), 1.5));
    you(items, G, 0, mix(120, -140, lt / dur), 180, { ph: sec * 5.5, walk: 0.8, pitch: -34 * up, hl: [-mix(70, 120, up), mix(180, 330, up), 30], hr: [mix(70, 90, up), mix(300, 420, up), 40] }, { torch: 1, lean: 6 }, f);
    cam = { target: [0, mix(300, 640, up), 0], elev: mix(5, 1, up), yaw: mix(5, -3, p), dist: 2700, zoom: mix(1.5, 0.67, up), focus: 2700 };
    const la = ease(prog(sec, wt(3, "thirty") - 0.15, 0.25)); if (la > 0) { items.push({ mesh: once("ruler2", () => box(-9, 6, -4, 9, 2143, 4)), m: mul(G, T(-236, 0, 200)), mat: 41, noCast: true }); labs.push({ text: "28 FT", p: app(G, [0, 1290, 200]), a: la, size: 120 }); }
  } else if (n === 4 && sec < BEAMS) {                      // king's chamber
    wall = hex("#1c0f0c"); exposure = 1.1; tint = [1.08, 0.96, 0.9];
    room(items); coffin(items, 330, -330); flame3(items, -560, 330, -560, f, 1, 1.5); flame3(items, 90, 330, -640, f, 2, 1.5);
    you(items, I, mix(-420, -120, ease(prog(sec, S[4], 1.3))), -120, 60, { ph: sec * 6, walk: sec < S[4] + 1.3 ? 0.9 : 0, pitch: -22, hr: [70, 330, 60], hl: [-80, 190, 20] }, { torch: 1 }, f);
    cam = { target: [0, mix(420, 560, p), -200], elev: mix(9, 2, p), yaw: mix(-20, 8, ease(lt / (BEAMS - S[4]))), dist: 2600, zoom: mix(0.86, 0.72, ease(lt / (BEAMS - S[4]))), focus: 2700 };
  } else if (n === 4) {                                     // one beam against ten elephants
    ground(items); const u = sec - BEAMS, T0 = wt(4, "weigh") - 0.25, gapE = Math.max(0.1, (S[5] - 0.75 - T0) / 10); let landed = 0;
    for (let i = 0; i < 10; i++) landed += ease(prog(sec, T0 + i * gapE + 0.22, 0.12));
    const tilt = mix(0.2, 0, landed / 10) + 0.015 * bell(sec, T0 + Math.floor((sec - T0) / gapE) * gapE + 0.22, 0.2), P: M34 = mul(T(0, 300, 0), RZ(tilt));
    items.push({ mesh: once("piv", () => lathe([[0, 0], [150, 0], [26, 285], [0, 290]], 4, 10)), m: RY(45), mat: 16 }); slab(items, P, -760, 0, -120, 760, 34, 120, 25, true);
    slab(items, P, -725, 34, -105, -235, 250, 105, 47, true); 
    const pos: [number, number][] = [[0, 0], [1, 0], [2, 0], [3, 0], [0.5, 1], [1.5, 1], [2.5, 1], [1, 2], [2, 2], [1.5, 3]];
    pos.forEach(([cx, r], i) => { const k = prog(sec, T0 + i * gapE, 0.24); if (k <= 0) return; const y = 34 + r * 116 + (1 - k * k) * 1100, sq = 1 - 0.22 * bell(sec, T0 + i * gapE + 0.22, 0.2); elephant(items, mul(P, mul(T(262 + cx * 142 - 14, y, 0), mul(RY(-14), Sc(0.62, 0.72 * sq, 0.62)))), sec, i); });
    cam = { target: [0, mix(470, 520, ease(u / 2)), 0], elev: 7, yaw: mix(-14, 10, ease(u / (S[5] - BEAMS))), dist: 2600, zoom: 0.62, focus: 2600 };
    labs.push({ text: "1 BEAM", p: app(P, [-480, 345, 0]), a: ease(prog(sec, BEAMS + 0.15, 0.2)), size: 62 }); if (landed > 9.5) labs.push({ text: "10 ELEPHANTS", p: app(P, [440, 640, 0]), a: ease(prog(sec, T0 + 10 * gapE, 0.15)), size: 62 });
  } else if (n === 5) {                                     // the empty coffin
    wall = hex("#1c0f0c"); exposure = 1.14; tint = [1.08, 0.96, 0.9];
    room(items); coffin(items, 0, 0); flame3(items, -430, 330, -560, f, 1, 1.5); flame3(items, 430, 330, -560, f, 2, 1.5);
    const top = ease(prog(sec, VACANT - 0.75, 0.8)), shrug = ease(prog(sec, wt(5, "mummy") - 0.1, 0.3)) , look = 1 - shrug;
    you(items, I, 0, -205, 0, { pitch: 16 * look, hl: [-mix(70, 128, shrug), mix(250, 262, shrug), mix(80, 30, shrug)], hr: [mix(70, 128, shrug), mix(250, 262, shrug), mix(80, 30, shrug)], brow: 1, mouth: 0.5 * bell(sec, VACANT, 0.6) + 0.12 * shrug, yaw: shrug * 16 * Math.sin(sec * 5), blink: blink(4, sec) }, { bend: 15 * look, lean: 0 });
    cam = { target: [0, mix(300, 230, top), -40], elev: mix(8, 42, top) - 14 * shrug, yaw: mix(-14, 8, p), dist: 2200, zoom: mix(1.0, 1.32, top) - 0.12 * shrug, focus: 2200 };
  } else if (n === 6) {                                     // cosmic rays reveal the void
    ground(items); wall = hex("#1b2a55"); exposure = 0.96; tint = [0.94, 0.97, 1.08];
    const g = sec >= VOID ? 1 : 0; cutaway(items, 1, -1, sec, g);
    if (sec > RAYS) for (let i = 0; i < 26; i++) { const u = (sec * 1.5 + rnd(i, 4)) % 1, a = -0.32 + rnd(i, 5) * 0.64, x = -760 + rnd(i, 6) * 1300, y = 1900 - u * 2000; items.push({ mesh: once("ray", () => box(-4, -95, -4, 4, 95, 4)), m: mul(T(x + (1900 - y) * a * 0.5, y, 60 + rnd(i, 8) * 60), RZ(a * 28)), mat: 43, noCast: true }); }
    const z = ease(prog(sec, VOID - 0.1, 1.0));
    cam = { target: [mix(0, -190, z), mix(640, 560, z), 0], elev: mix(8, 3, z), yaw: mix(6, -5, p), dist: 5200, zoom: mix(0.43, 0.98, z) + 0.06 * ease(prog(sec, NOB, 1.6)), focus: 5200 };
    if (g) labs.push({ text: "?", p: [-195, 574, 40], a: ease(prog(sec, NOB - 0.1, 0.25)), size: 150 + 10 * Math.sin(sec * 7) }, { text: "HIDDEN VOID", p: [-190, 770, 40], a: ease(prog(sec, VOID + 0.4, 0.25)) * (1 - ease(prog(sec, S[7] - 0.2, 0.2))), size: 74, color: "#7fe3ff" });
  } else {                                                  // ending
    ground(items); wall = hex("#f39a55"); cutaway(items, 0, -1, sec, 0); items.forEach((it) => { if (it.mat === 46) it.m = mul(T(0, 0, -2600), mul(Sc(1), it.m ?? I)); });
    const up = ease(prog(sec, S[7] + 0.15, 0.3));
    you(items, I, 0, 0, 0, { hl: [-mix(78, 118, up), mix(175, 450, up), 20], hr: [mix(78, 118, up), mix(175, 450, up), 20], mouth: 0.75 * up, brow: up, hop: up * Math.abs(Math.sin(lt * 6)) * 40, blink: blink(4, sec) });
    for (const s of [-1, 1]) elephant(items, mul(T(s * 325, up * Math.abs(Math.sin(lt * 6 + s)) * 26, -40), mul(RY(s > 0 ? 205 : -25), Sc(1.35))), sec, s);
    cam = { target: [0, 560, 0], elev: 4, yaw: mix(6, -4, p), dist: 2600, zoom: mix(0.98, 0.93, p), focus: 2600 };
  }
  LABELS = labs; CAMNOW = cam;
  return { items, cam, floor, wall, exposure, tint };
};

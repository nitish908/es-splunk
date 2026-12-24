/* ---------- The Library of Alexandria ---------- */
const L = PT.lines;
const wt = (li: number, w: string, occ = 0) => { const x = L[li].words.filter((v) => v.w.toLowerCase().replace(/[^a-z0-9]/g, "") === w)[occ]; if (!x) throw new Error("word " + w); return x.a; };
export const S = L.map((l, i) => (i ? l.start - 0.1 : 0));
export type Lab = { text: string; a: number; size?: number; color?: string; bg?: string; x?: number; top?: number; rot?: number };
export let LABELS: Lab[] = [];
export let PROBE: Record<string, V3> = {};
const app = (m: M34, v: V3): V3 => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2] + m[3], m[4] * v[0] + m[5] * v[1] + m[6] * v[2] + m[7], m[8] * v[0] + m[9] * v[1] + m[10] * v[2] + m[11]];
const bell = (t: number, a: number, d: number) => { const k = (t - a) / d; return k <= 0 || k >= 1 ? 0 : Math.sin(k * Math.PI); };
const v3 = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const blink = (k: number, sec: number) => ((sec * 0.9 + k * 0.37) % 2.6 < 0.1 ? 1 : 0);
const pop = (sec: number, a: number, off = 1e9) => ease(prog(sec, a - 0.08, 0.22)) * (1 - ease(prog(sec, off - 0.15, 0.15)));
const slab = (items: Item[], G: M34, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: number, cast = false) =>
  items.push({ mesh: once(`sl${[x0, y0, z0, x1, y1, z1].map(Math.round)}`, () => box(x0, y0, z0, x1, y1, z1)), m: G, mat, noCast: !cast });
/** one scroll lying along its own x axis; ribbon colour tells original (gold) from copy (blue) */
const scroll = (items: Item[], M: M34, ribbon = 14, len = 1, r = 1) => {
  const X = mul(M, mul(RZ(90), Sc(r, len, r)));
  items.push({ mesh: once("scB", () => merge([[cyl(19, 19, 130, 14), T(0, -65, 0)]])), m: X, mat: 9 });
  items.push({ mesh: once("scR", () => merge([[cyl(8, 8, 24, 8), T(0, 64, 0)], [cyl(12, 12, 9, 10), T(0, 86, 0)], [cyl(8, 8, 24, 8), T(0, -88, 0)], [cyl(12, 12, 9, 10), T(0, -95, 0)]])), m: X, mat: 11 });
  items.push({ mesh: once("scT", () => merge([[cyl(21.5, 21.5, 17, 14), T(0, -8.5, 0)]])), m: X, mat: ribbon });
};
type Ex = { lean?: number; bend?: number; sc?: number; y?: number; map?: Record<number, number>; crown?: number; cape?: number; hold?: number; holdLen?: number; holdR?: number };
/** a person; hold = scroll between the hands. Returns body matrix so props can be attached. */
const who = (items: Item[], x: number, z: number, yaw: number, o: Partial<HOpt> & { outfit: Outfit }, e: Ex = {}): M34 => {
  const M = mul(T(x, e.y ?? 0, z), mul(RY(yaw), mul(RX(e.lean ?? 0), Sc(e.sc ?? 1))));
  const B = mul(M, mul(T(0, 205, 0), mul(RX(e.bend ?? 0), T(0, -205, 0))));
  const h: HOpt = { hl: [-78, 175, 10], hr: [78, 175, 10], ...o };
  const bob = Math.abs(Math.sin(h.ph ?? 0)) * 7 * (h.walk ?? 0) + (h.hop ?? 0);
  const legs = LONGROBE.includes(h.outfit) ? 0 : 4;
  human(h).forEach(([mesh, m, mat], i) => items.push({ mesh, m: mul(i < legs ? M : B, m ?? I), mat: e.map?.[mat] ?? mat }));
  const H = mul(B, mul(T(0, 380 + bob, 0), mul(RY(h.yaw ?? 0), RX(h.pitch ?? 0))));
  if (e.crown) items.push({ mesh: once("crn", () => lathe([[40, 20], [48, 20], [50, 36], [42, 36], [40, 20]], 28, 60)), m: mul(H, T(0, 0, -5)), mat: e.crown });
  if (e.cape) items.push({ mesh: once("cape", () => lathe([[0, 44], [94, 44], [86, 130], [70, 240], [66, 306], [40, 330], [0, 332]], 28, 50)), m: mul(B, mul(T(0, bob, -26), Sc(1, 1, 0.62))), mat: e.cape });
  if (e.hold) { const c = v3(h.hl, h.hr, 0.5); scroll(items, mul(B, T(c[0], c[1] + 8, c[2] + 20)), e.hold, e.holdLen ?? 1, e.holdR ?? 1); }
  return B;
};
const KING = { map: { 4: 11 }, crown: 5, cape: 31 };
const king = (items: Item[], x: number, z: number, yaw: number, o: Partial<HOpt>, e: Ex = {}) => who(items, x, z, yaw, { outfit: "greek", ...o }, { ...KING, ...e });
/** Athenian and scholars: grey hair, no crown */
const elder = (items: Item[], x: number, z: number, yaw: number, o: Partial<HOpt>, tunic: number, e: Ex = {}) => who(items, x, z, yaw, { outfit: "greek", ...o }, { map: { 4: 15, 30: tunic }, ...e });
const sit = { hl: [-46, 250, 66] as V3, hr: [46, 250, 66] as V3 };
/** clay flame: a leaning teardrop with a paler heart, flickering on its own clock */
const tear = () => once("tear", () => lathe([[0, -6], [17, 2], [27, 20], [26, 40], [17, 68], [8, 96], [0, 122]], 14, 80));
const blaze = (items: Item[], x: number, y: number, z: number, f: number, k: number, sc = 1) => {
  const a = Math.sin(f * 0.62 + k * 2.3), b = Math.sin(f * 0.41 + k * 1.1);
  items.push({ mesh: tear(), m: mul(T(x, y + 4 * sc, z), mul(RZ(a * 8), Sc(0.86 * sc, (1 + 0.16 * b) * 0.86 * sc, 0.86 * sc))), mat: 40, noCast: true });
  items.push({ mesh: tear(), m: mul(T(x, y + 6 * sc, z + 13 * sc), mul(RZ(a * 11), Sc(0.5 * sc, (1 - 0.12 * a) * 0.52 * sc, 0.5 * sc))), mat: 41, noCast: true });
};
const ground = (items: Item[]) => items.push({ mesh: once("sand", () => plane(-7000, -7000, 7000, 4900, 0, 80, 80)), mat: 0, noCast: true });

/* the scroll wall: 8 by 6 pigeonholes. gone(k) = seconds since this hole's scrolls fell out, below 0 = still there */
const CW = 150, COLS = 8, ROWS = 5, SZ = -330;
const cellEnds = (v: number) => once(`ce${v}`, () => merge([[-47, 24], [0, 24], [47, 24], [-24, 65], [24, 65], [0, 105]].slice(0, 6 - v).map(([x, y], i) => [cyl(22, 22, 70 + rnd(i, v + 2) * 26, 12), mul(T(x, y, 0), RX(90))] as [Mesh, M34])));
const cellDots = (v: number) => once(`cd${v}`, () => merge([[-47, 24], [0, 24], [47, 24], [-24, 65], [24, 65], [0, 105]].slice(0, 6 - v).map(([x, y], i) => [cyl(8, 8, 77 + rnd(i, v + 2) * 26, 8), mul(T(x, y, 0), RX(90))] as [Mesh, M34])));
const hall = (items: Item[], gone: (k: number) => number) => {
  ground(items);
  slab(items, I, -1500, 0, SZ - 60, 1500, 2300, SZ - 20, 47);
  slab(items, I, -COLS * CW / 2 - 26, 0, SZ - 20, COLS * CW / 2 + 26, 34, SZ + 110, 11, true);
  for (let r = 1; r <= ROWS; r++) slab(items, I, -COLS * CW / 2 - 14, 34 + r * CW - 13, SZ - 20, COLS * CW / 2 + 14, 34 + r * CW, SZ + 92, 11, true);
  for (let c = 0; c <= COLS; c++) slab(items, I, (c - COLS / 2) * CW - 7, 34, SZ - 20, (c - COLS / 2) * CW + 7, 34 + ROWS * CW, SZ + 90, 11, true);
  slab(items, I, -COLS * CW / 2 - 34, 34 + ROWS * CW, SZ - 20, COLS * CW / 2 + 34, 34 + ROWS * CW + 40, SZ + 118, 5, true);
  for (const s of [-1, 1]) items.push({ mesh: once("col", () => lathe([[0, 0], [86, 0], [86, 34], [62, 52], [56, 860], [84, 890], [84, 924], [0, 924]], 24, 40)), m: T(s * 720, 0, SZ + 90), mat: 2 });
  for (let k = 0; k < COLS * ROWS; k++) {
    const c = k % COLS, r = Math.floor(k / COLS), v = Math.floor(rnd(k, 3) * 3), g = gone(k), x = (c - COLS / 2 + 0.5) * CW, y = 34 + r * CW;
    if (g <= 0) { items.push({ mesh: cellEnds(v), m: T(x, y, SZ), mat: 9 }, { mesh: cellDots(v), m: T(x, y, SZ), mat: 25 }); continue; }
    for (let i = 0; i < 2; i++) { const land = Math.sqrt((y + 20) / 900), u = Math.min(1, g / land), rx = (rnd(k, 20 + i) - 0.5) * 90, up = 18 + Math.floor(rnd(k, 30 + i) * 2) * 30; scroll(items, mul(T(x + rx * u, mix(y + 40, up, u * u), SZ + 60 + (130 + rnd(k, 40 + i) * 190) * u), mul(RY((rnd(k, 50 + i) - 0.5) * 150 * u + 90 * (1 - u)), RZ((1 - u) * u * 200))), [14, 5, 28][(k + i) % 3], 0.85, 0.85); }
  }
};
const lamp = (items: Item[], x: number, z: number, h: number, f: number, k: number, on = 1) => {
  items.push({ mesh: once(`lpP${h}`, () => lathe([[0, 0], [46, 0], [40, 14], [9, 26], [8, h - 30], [38, h - 8], [42, h + 6], [0, h + 6]], 20, 40)), m: T(x, 0, z), mat: 5 });
  if (on > 0.02) blaze(items, x, h, z, f, k, 1.15 * on);
};
const table = (items: Item[], x: number, z: number, w: number) => { slab(items, T(x, 0, z), -w / 2, 150, -50, w / 2, 172, 50, 25, true); for (const s of [-1, 1]) slab(items, T(x, 0, z), s * (w / 2 - 24) - 14, 0, -40, s * (w / 2 - 24) + 14, 150, 40, 25, true); };
const coin = (items: Item[], M: M34, mat = 8) => items.push({ mesh: once("coin", () => cyl(19, 19, 8, 14)), m: M, mat });
const pile = (items: Item[], x: number, z: number, n: number, sec: number, t0: number, gap: number, mat = 8) => {
  for (let i = 0; i < n; i++) { const tt = t0 + i * gap, k = prog(sec, tt, 0.26); if (k <= 0) continue; const ring = Math.sqrt(i / n), a = i * 2.4, R = 104 * (1 - Math.floor(i / 11) * 0.2) * (0.35 + 0.65 * ((i * 7 % 11) / 11)), yy = 8 + Math.floor(i / 11) * 13; void ring;
    coin(items, mul(T(x + Math.cos(a) * R, yy + (1 - k * k) * 700, z + Math.sin(a) * R * 0.7), mul(RZ((1 - k) * 300 + (rnd(i, 6) - 0.5) * 24), RX((1 - k) * 200))), mat); }
};
const boat = (items: Item[], x: number, y: number, z: number, roll: number, sc = 1, sail = 9, fire = 0, f = 0) => {
  const M = mul(T(x, y, z), mul(RZ(roll), Sc(sc)));
  items.push({ mesh: once("hull", () => lathe([[0, -78], [70, -66], [112, -30], [128, 20], [116, 24], [100, 0], [0, -10]], 30, 60)), m: mul(M, Sc(2.5, 1, 0.8)), mat: 33 });
  items.push({ mesh: once("rail", () => lathe([[116, 14], [136, 14], [136, 34], [116, 34], [116, 14]], 30, 60)), m: mul(M, Sc(2.5, 1, 0.8)), mat: 14 });
  for (const s of [-1, 1]) items.push({ mesh: once(`prow${s}`, () => tube([[s * 296, 10, 0], [s * 352, 60, 0], [s * 360, 140, 0], [s * 318, 168, 0]], (t) => mix(24, 11, t), 10)), m: M, mat: 14 });
  items.push({ mesh: once("mast", () => cyl(11, 8, 470, 10)), m: M, mat: 25 }, { mesh: once("yard", () => cyl(8, 8, 420, 8)), m: mul(M, mul(T(210, 430, 0), RZ(90))), mat: 25 });
  if (sail) items.push({ mesh: once("sail", () => sphere(100, 24, 14)), m: mul(M, mul(T(0, 262, 26), Sc(1.92, 1.6, 0.26))), mat: sail });
  if (sail === 9) items.push({ mesh: once("sail2", () => sphere(100, 24, 14)), m: mul(M, mul(T(0, 262, 30), Sc(0.5, 1.5, 0.265))), mat: 14 });
  if (fire) for (let i = 0; i < 9; i++) blaze(items, x + (-240 + i * 60) * sc, y + (6 + rnd(i, 7) * 14) * sc, z + (i % 2 ? 62 : 6) * sc, f + i * 3, i * 1.7, fire * (1.15 + 1.5 * Math.sin((i + 1) * 0.314) + (i % 3) * 0.35) * sc);
  return M;
};
const pharos = (items: Item[], x: number, z: number, sc: number, f: number) => {
  const M = mul(T(x, 0, z), Sc(sc));
  items.push({ mesh: once("ph1", () => box(-120, 0, -120, 120, 420, 120)), m: M, mat: 46 }, { mesh: once("ph0", () => box(-190, 0, -190, 190, 50, 190)), m: M, mat: 46 }, { mesh: once("ph2", () => lathe([[0, 420], [88, 420], [74, 680], [92, 690], [92, 712], [0, 712]], 8, 20)), m: M, mat: 2 }, { mesh: once("ph3", () => lathe([[0, 712], [46, 712], [42, 830], [60, 838], [0, 850]], 20, 40)), m: M, mat: 2 });
  blaze(items, x, 850 * sc, z, f, 3, 1.9 * sc);
};
const temple = (items: Item[], x: number, z: number, sc: number, roof = 16) => {
  const M = mul(T(x, 0, z), Sc(sc));
  slab(items, M, -520, 0, -160, 520, 36, 200, 2, true); slab(items, M, -480, 36, -150, 480, 72, 170, 2, true);
  slab(items, M, -430, 72, -140, 430, 470, -40, 16);
  for (let i = 0; i < 6; i++) items.push({ mesh: once("tcol", () => lathe([[0, 72], [44, 72], [44, 90], [34, 102], [28, 440], [46, 458], [46, 474], [0, 474]], 18, 40)), m: mul(M, T(-410 + i * 164, 0, 110)), mat: 2 });
  slab(items, M, -480, 474, -150, 480, 530, 170, 2, true);
  items.push({ mesh: once("ped", () => { const b = new MB(); const p = (a: V3, c: V3, d: V3, n: V3) => { const i0 = b.v(...a, ...n, a[0], a[1]), i1 = b.v(...c, ...n, c[0], c[1]), i2 = b.v(...d, ...n, d[0], d[1]); b.i.push(i0, i1, i2); }; p([-510, 530, 180], [510, 530, 180], [0, 690, 180], [0, 0, 1]); return new Mesh(new Float32Array(b.p), new Float32Array(b.n), new Float32Array(b.uv), new Uint32Array(b.i)); }), m: M, mat: roof });
};
const chest = (items: Item[], x: number, y: number, z: number, open: number) => {
  slab(items, T(x, y, z), -105, 0, -58, 105, 96, -44, 25, true); slab(items, T(x, y, z), -105, 0, 44, 105, 96, 58, 25, true); for (const s of [-1, 1]) slab(items, T(x, y, z), s * 98 - 8, 0, -58, s * 98 + 8, 96, 58, 25, true); slab(items, T(x, y, z), -98, 0, -50, 98, 14, 50, 25);
  slab(items, T(x, y, z), -20, 40, 56, 20, 82, 66, 5, true);
  slab(items, mul(T(mix(x, x + 172, open), y + mix(96, 4, open), z + mix(-52, -40, open)), RZ(-72 * open)), mix(-108, -108, open), 0, 0, 108, 26, 114, 25, true);
  for (let i = 0; i < 9; i++) coin(items, mul(T(x - 72 + (i % 5) * 36, y + 70 + (i % 2) * 8, z - 14 + Math.floor(i / 5) * 34), RX(24)), 5); for (let i = 0; i < 2; i++) scroll(items, mul(T(x - 30 + i * 62, y + 84, z - 26), RY(76)), 14, 0.55, 0.9);
};
const BOOKS1 = wt(1, "books"), GOLD = wt(1, "gold"), SHIP = wt(1, "when") - 0.08, SEARCH = wt(1, "guards") - 0.1, FIREAT = wt(5, "most") - 0.1, STOP = wt(7, "stopped"), LEFT = wt(7, "scholars", 0), SHELF = wt(7, "shelves"), BILL = wt(8, "bill"), SOMEB = wt(8, "somebody") - 0.12;

const stageFor = (sec: number, f: number): Stage => {
  const items: Item[] = []; const labs: Lab[] = []; PROBE = {};
  COL[40] = hex("#ff8a2a"); COL[41] = hex("#ffd95a"); COL[43] = hex("#ffffff"); COL[46] = hex("#e2cfa4"); COL[47] = hex("#3d7f86"); COL[2] = hex("#f0e6d0");
  COL[11] = hex("#7a4a26"); COL[25] = hex("#8a5a34"); COL[9] = hex("#f4e6c2"); COL[5] = hex("#e8ae2c"); COL[16] = hex("#a8643e"); COL[8] = hex("#cfd6dc"); COL[33] = hex("#a86c3c"); COL[28] = hex("#3f74b0"); COL[21] = hex("#4f9a74"); COL[31] = hex("#6d3fa0"); COL[20] = hex("#c99238"); COL[30] = hex("#f0e6d2");
  let floor = hex("#a98a68"), wall = hex("#3d7f86"), exposure = 1.08, tint: V3 | undefined = [1.05, 0.99, 0.92], cam: Cam;
  let n = 0; while (n < S.length - 1 && sec >= S[n + 1]) n++;
  const lt = sec - S[n], dur = (n < S.length - 1 ? S[n + 1] : PT.total) - S[n], p = ease(lt / dur);
  const full = () => -1, sm = Math.sin;
  if (n === 0) {                                                  // the king hugs a stolen scroll in front of the wall
    hall(items, full); lamp(items, -330, -40, 330, f, 1); lamp(items, 330, -40, 330, f, 2);
    const st = wt(0, "stolen"), grab = ease(prog(sec, st - 0.22, 0.25)), sneak = 1 - grab;
    const h: V3 = v3([0, 492, 26], [0, 250, 84], grab);
    king(items, 0, 60, sm(sec * 3.2) * 12 * sneak, { hl: [h[0] - 78, h[1], h[2]], hr: [h[0] + 78, h[1], h[2]], ph: sec * 8, walk: sneak * 0.5, look: [sm(sec * 6) * 2 * grab, 0], yaw: sm(sec * 5) * 20 * grab, mouth: 0.55 * sneak + 0.1, brow: mix(0.8, -0.8, grab) }, { hold: 5, holdLen: 1.75, holdR: 1.7 });
    for (let i = 0; i < 7; i++) { const u = prog(sec, 0.25 + i * 0.3, 0.75); if (u <= 0 || u >= 1) continue; const s = i % 2 ? 1 : -1; scroll(items, mul(T(mix(s * 620, s * (120 + (i % 3) * 130), u), mix(240, 330 + (i % 4) * 150, u) + sm(u * 3.14) * 210, mix(420, SZ + 80, u)), mul(RY(u * 500 * s), RZ(u * 260))), [14, 28, 5][i % 3]); }
    cam = { target: [0, mix(420, 372, ease(prog(sec, 0, 2.2))), 0], elev: mix(9, 4, p), yaw: mix(-11, 5, p), dist: 2500, zoom: mix(1.1, 1.32, ease(prog(sec, 0.1, 2.1))) + 0.05 * bell(sec, st, 0.35), focus: 2450 };
    labs.push({ text: "STOLEN", a: pop(sec, st), size: 104, color: "#fff", bg: "#d8261c", rot: -4, top: 210 });
  } else if (n === 1 && sec < SHIP) {                             // Galen writes
    slab(items, I, -1500, 0, -420, 1500, 2300, -380, 47); ground(items); wall = hex("#5d7f8c"); COL[47] = wall; floor = hex("#8a5a3a");
    table(items, 0, 90, 430); scroll(items, mul(T(-150, 194, 70), RY(24)), 28); lamp(items, -330, -120, 420, f, 1);
    slab(items, mul(T(20, 173, 100), RX(0)), -78, 0, -42, 78, 5, 46, 9);
    const w = sm(sec * 17), wr: V3 = [24 + ((sec * 90) % 60), 190 + w * 5, 78 + w * 7];
    who(items, 0, -10, 6, { outfit: "greek", hl: [-60, 190, 74], hr: wr, pitch: 18, yaw: 4, brow: 0.3 + 0.3 * sm(sec * 5), blink: blink(2, sec), mouth: 0.08 }, { map: { 4: 35, 30: 21 }, bend: 8 });
    items.push({ mesh: once("reed", () => cyl(3.5, 5, 74, 6)), m: mul(T(wr[0] + 6, wr[1] + 2, wr[2] + 8), RZ(-24)), mat: 11 });
    cam = { target: [0, mix(262, 276, p), 0], elev: 10, yaw: mix(16, 6, lt / (SHIP - S[1])), dist: 2300, zoom: mix(1.42, 1.62, lt / (SHIP - S[1])), focus: 2280 };
    labs.push({ text: "GALEN, DOCTOR", a: pop(sec, wt(1, "ancient")), size: 76 });
  } else if (n === 1 && sec < SEARCH) {                           // the ship docks
    floor = hex("#2f8fb4"); wall = hex("#8fd0ea"); tint = [1, 1, 1]; exposure = 1.06; ground(items);
    const dk = wt(1, "docked") + 0.1, k = ease(prog(sec, SHIP - 0.7, dk - SHIP + 0.7)), hit = bell(sec, dk, 0.5);
    pharos(items, 300, -1500, 1.05, f);
    slab(items, I, 160, 0, -200, 1500, 70, 330, 46, true); for (let i = 0; i < 4; i++) slab(items, I, 178 + i * 150, 0, 330, 214 + i * 150, 108, 372, 25, true);
    boat(items, mix(-760, -190, k) - hit * 14, 72 + sm(sec * 3) * 7, 60, sm(sec * 2.4) * 2 - hit * 5, 0.9);
    who(items, mix(-690, -120, k) - hit * 14, 50, 80, { outfit: "sailor", hl: [-80, 190, 20], hr: [70, 380 + 30 * sm(sec * 11), 30], mouth: 0.5, brow: 0.6 }, { y: 62 + sm(sec * 3) * 7, sc: 0.72 });
    for (let i = 0; i < 2; i++) who(items, 285 + i * 150, 120 + i * 30, -80, { outfit: "soldier", spear: true, hl: [-78, 175, 10], hr: [78, 210, 30], brow: -0.7, ph: sec * 8, walk: 0 }, { y: 70, sc: 0.8 });
    cam = { target: [20, 400, 0], elev: 7, yaw: mix(-10, 4, prog(sec, SHIP, SEARCH - SHIP)), dist: 2900, zoom: mix(0.84, 0.92, prog(sec, SHIP, SEARCH - SHIP)), focus: 2850 };
    labs.push({ text: "ALEXANDRIA, EGYPT", a: pop(sec, wt(1, "alexandria")), size: 72 });
  } else if (n === 1) {                                           // the search: not gold, books
    floor = hex("#2f8fb4"); wall = hex("#8fd0ea"); tint = [1, 1, 1]; exposure = 1.06; ground(items); items[items.length - 1].m = T(0, -90, 0); items.push({ mesh: once("deck", () => plane(-1500, -300, 1500, 4900, 0, 24, 60)), mat: 33, noCast: true });
    slab(items, I, -1500, 0, -330, 1500, 120, -290, 33); items.push({ mesh: once("rail2", () => box(-1500, 120, -345, 1500, 150, -275)), mat: 14 }); items.push({ mesh: once("mast2", () => cyl(26, 24, 1600, 12)), m: T(-300, 0, -240), mat: 25 });
    chest(items, 0, 0, 90, ease(prog(sec, SEARCH + 0.1, 0.3)));
    const dig = sec < GOLD - 0.25, toss = ease(prog(sec, GOLD - 0.12, 0.3)), lift = ease(prog(sec, BOOKS1 - 0.2, 0.28)), s = sm(sec * 19);
    const hl: V3 = dig ? [-46 + s * 14, 150 + s * 18, 118] : v3(v3([-46, 170, 118], [-80, 190, 60], toss), [-76, 452, 40], lift), hr: V3 = dig ? [46 + s * 14, 150 - s * 18, 118] : v3(v3([46, 200, 110], [150, 380, -20], toss), [76, 452, 40], lift);
    who(items, 0, -60, 0, { outfit: "soldier", hl, hr, pitch: dig ? 24 : mix(6, -6, lift), brow: mix(-0.6, 0.9, lift), mouth: lift * 0.8, blink: blink(1, sec), hop: bell(sec, BOOKS1, 0.4) * 46 }, { bend: (dig ? 26 : 26 * (1 - toss)), hold: lift > 0.02 ? 5 : 0, holdLen: 1.5, holdR: 1.4 });
    for (let i = 0; i < 8; i++) { const u = (sec - GOLD + 0.05 - i * 0.035) / 0.95; if (u <= 0) { if (u > -0.5 && !dig) coin(items, mul(T(46 + (i % 3) * 12, 205 + i * 8, 112), RX(60)), 5); continue; } const y = 260 + 620 * u - 1000 * u * u; coin(items, mul(T(100 + u * (120 + i * 26), Math.max(8, y), 20 - u * 40 + i * 12), y > 8 ? mul(RZ(u * 700), RX(u * 500)) : I), 5); }
    who(items, -235, -100, 40, { outfit: "sailor", hl: [-60, 330 + 20 * sm(sec * 9), 40], hr: [60, 330 - 20 * sm(sec * 9), 40], mouth: 0.6, brow: 1, blink: blink(3, sec) }, { sc: 0.96 });
    cam = { target: [mix(-40, 0, lift), mix(330, 352, lift), 0], elev: mix(13, 5, lift), yaw: mix(10, -5, prog(sec, SEARCH, S[2] - SEARCH)), dist: 2300, zoom: mix(1.3, 1.36, lift), focus: 2300 };
    labs.push({ text: "NOT GOLD", a: pop(sec, GOLD, BOOKS1 - 0.1), size: 92 }, { text: "BOOKS!", a: pop(sec, BOOKS1), size: 108, bg: "#ffd21f" });
  } else if (n === 2) {                                           // original kept, copy given
    floor = hex("#d9c08c"); wall = hex("#8fd0ea"); tint = [1, 1, 1]; exposure = 1.04; ground(items);
    slab(items, I, -1500, 0, -520, 1500, 330, -470, 46); 
    const keep = ease(prog(sec, wt(2, "kept") - 0.1, 0.35)), give = ease(prog(sec, wt(2, "gave") - 0.05, 0.45)), cp = wt(2, "copy");
    const o1: V3 = v3([20, 280, 96], [-62, 262, 78], keep), M = who(items, -190, 0, mix(20, 48, give), { outfit: "soldier", hl: [o1[0] - 52, o1[1], o1[2] - 10], hr: v3([o1[0] + 52, o1[1], o1[2]], [64, 268, 150], give), brow: mix(-0.4, 0.5, give), mouth: 0.15 + 0.3 * give, yaw: mix(-20, 0, give), blink: blink(1, sec) });
    scroll(items, mul(M, mul(T(o1[0], o1[1], o1[2] + 16), RZ(28 * keep))), 5, 1.25, 1.35);
    if (give > 0.02) { const pass = ease(prog(sec, wt(2, "owner") - 0.05, 0.3)); const a = app(M, [64, 276, 168]), bq: V3 = [165, 262, 84]; const q = v3(a, bq, pass); scroll(items, mul(T(...q), RY(10)), 28, 1, 1); }
    const sad = ease(prog(sec, cp, 0.3)), pass = ease(prog(sec, wt(2, "owner") - 0.05, 0.3));
    who(items, 205, 10, -28, { outfit: "sailor", hl: v3([-70, 200, 60], [-58, 252, 78], pass), hr: v3([80, 180, 40], [40, 252, 92], pass), pitch: 14 * sad, brow: 1, mouth: 0.35 * (1 - sad), look: [0, -sad], blink: blink(4, sec) });
    cam = { target: [0, mix(338, 330, p), 0], elev: 5, yaw: mix(-8, 7, p), dist: 2300, zoom: mix(1.24, 1.34, p), focus: 2300 };
    labs.push({ text: "ORIGINAL", a: pop(sec, wt(2, "original")), size: 66, x: 0.27, bg: "#ffd21f", top: 330 }, { text: "COPY", a: pop(sec, cp), size: 66, x: 0.75, bg: "#8cc2ff", top: 330 });
  } else if (n === 3) {                                           // borrowing from Athens
    floor = hex("#c9b083"); wall = hex("#f3b56c"); tint = [1.04, 1, 0.94]; exposure = 1.06; ground(items); temple(items, 0, -900, 1.1);
    const bor = wt(3, "borrowed"), take = ease(prog(sec, bor - 0.05, 0.45)), arrive = ease(prog(sec, S[3] - 0.35, 0.95)), left = wt(3, "left"), pr = wt(3, "promise"), oath = ease(prog(sec, pr - 0.55, 0.35)), kx = mix(330, 175, arrive);
    const A: V3 = [-90, 262, 96], hold = v3([-60, 268, 84], [0, 262, 86], take);
    elder(items, -200, 0, 40, { hl: [-60, 250, 74 + (1 - take) * 14], hr: v3([60, 250, 88], [70, 330 + 12 * sm(sec * 10), 50], take), brow: take > 0.5 ? 0.9 : 0, mouth: 0.35 * take, pitch: 10 * ease(prog(sec, left, 0.4)), blink: blink(2, sec) }, 28);
    const K = king(items, kx, 0, -38, { ph: sec * 9, walk: arrive < 1 ? 0.8 : 0, hl: v3([-120, 262, 100], [-52, 256, 86], take), hr: v3(v3([60, 250, 90], [52, 256, 86], take), [96, 440, 20], oath), brow: 0.6, mouth: 0.3 + 0.2 * sm(sec * 13) * (1 - oath), blink: blink(1, sec) });
    for (let i = 0; i < 3; i++) { const off: V3 = [0, (i === 2 ? 34 : 0), (i === 1 ? 36 : i === 2 ? 18 : 0)]; const from: V3 = [-150 + off[0], 262 + off[1], 86 + off[2]], to = app(K, [0, 268 + off[1], 96 + off[2]]); const q = v3(from, to, take); scroll(items, mul(T(q[0], q[1] + sm(take * 3.14) * 46, q[2]), RY(mix(40, -38, take))), 5, 0.95, 1); } void A; void hold;
    pile(items, 20, 130, 44, sec, wt(3, "fortune") - 0.25, 0.028);
    cam = { target: [0, mix(352, 318, ease(prog(sec, left - 0.2, 0.7))), 0], elev: mix(5, 9, ease(prog(sec, left - 0.2, 0.7))), yaw: mix(-10, 6, p), dist: 2400, zoom: mix(1.18, 1.36, p), focus: 2380 };
    labs.push({ text: "KING PTOLEMY III", a: pop(sec, wt(3, "king"), wt(3, "precious")), size: 74 }, { text: "ATHENS", a: pop(sec, wt(3, "athens"), left), size: 84 }, { text: "15 TALENTS OF SILVER", a: pop(sec, wt(3, "silver")), size: 68 });
  } else if (n === 4) {                                           // copies come back
    floor = hex("#c9b083"); wall = hex("#f3b56c"); tint = [1.04, 1, 0.94]; exposure = 1.06; ground(items); temple(items, 0, -900, 1.1);
    const cp = wt(4, "copies"), kp = wt(4, "keep"), sh = ease(prog(sec, cp - 0.05, 0.3)), sr = ease(prog(sec, kp - 0.1, 0.25)), away = ease(prog(sec, wt(4, "money") + 0.05, 0.9)), drop = prog(sec, S[4] + 0.12, 0.34);
    for (let i = 0; i < 3; i++) scroll(items, mul(T(-108 + (i === 2 ? 0 : (i - 0.5) * 6), (i === 2 ? 58 : 20) + (1 - drop * drop) * 560, 150 + (i === 1 ? 42 : i === 2 ? 20 : 0)), RY(8)), 28, 1.2, 1.05);
    pile(items, 60, 130, 44, 1e3, 0, 0.01);
    elder(items, -210, 0, 34, { hl: v3([-78, 180, 30], [-52, 392, 44], sh), hr: v3([78, 180, 30], [52, 392, 44], sh), mouth: 0.9 * sh, brow: sh, pitch: 12 * (1 - sr), blink: blink(2, sec), hop: bell(sec, cp, 0.35) * 30 }, 28);
    const laugh = sr * Math.abs(sm(sec * 12)) * 10, kx = 195 + away * 90, K = king(items, kx, 0, mix(-34, 70, away), { hop: laugh, ph: sec * 9, walk: away > 0 && away < 1 ? 0.8 : 0, hl: v3([-46, 250, 80], [-60, 262, 66], sr), hr: v3([52, 250, 80], [128, 330, 40], sr), mouth: 0.2 + 0.7 * sr, brow: 0.8, yaw: -40 * away, blink: blink(1, sec) });
    for (let i = 0; i < 2; i++) scroll(items, mul(K, T(-28, 262 + laugh, 92 + i * 34)), 5, 0.95, 1);
    cam = { target: [10, mix(328, 340, p), 0], elev: mix(8, 5, p), yaw: mix(6, -7, p), dist: 2400, zoom: mix(1.26, 1.2, p), focus: 2380 };
    labs.push({ text: "COPIES", a: pop(sec, cp, kp - 0.1), size: 92, bg: "#8cc2ff" }, { text: "“KEEP THE MONEY!”", a: pop(sec, kp), size: 78 });
  } else if (n === 5 && sec < FIREAT) {                           // who destroyed it?
    floor = hex("#6d6a86"); wall = hex("#39305e"); tint = [0.98, 0.96, 1.06]; exposure = 1.04; ground(items); temple(items, 0, -300, 0.92, 5);
    const lk = sm((sec - S[5]) * 5);
    king(items, 0, 330, 180 + 0 * lk, { hl: [-120, 300, 30], hr: [120, 300, 30], yaw: lk * 26 }, { sc: 0.8 });
    for (const s of [-1, 1]) lamp(items, s * 330, 120, 260, f, s);
    cam = { target: [0, 420, 0], elev: 4, yaw: mix(-12, -2, prog(sec, S[5], FIREAT - S[5])), dist: 2900, zoom: mix(0.86, 1.0, prog(sec, S[5], FIREAT - S[5])), focus: 2800 };
    labs.push({ text: "WHO DID IT?", a: pop(sec, wt(5, "who")), size: 92 });
  } else if (n === 5) {                                           // Caesar's fire
    floor = hex("#243f66"); wall = hex("#3a1d35"); tint = [1.12, 0.96, 0.86]; exposure = 1.06; ground(items);
    const cz = wt(5, "julius"), fr = wt(5, "fire"), arm = ease(prog(sec, cz - 0.1, 0.3)), u = prog(sec, FIREAT, S[6] - FIREAT);
    boat(items, -330, 60, -560, 5 + sm(sec * 2) * 2, 0.95, 0, mix(0.7, 1.25, ease(prog(sec, FIREAT, fr - FIREAT))), f); boat(items, 340, 60, -760, -6 + sm(sec * 2.3) * 2, 0.95, 0, mix(0.6, 1.3, ease(prog(sec, FIREAT + 0.3, fr - FIREAT))), f + 7);
    slab(items, I, -1200, 0, -90, 1200, 60, 2200, 46, true);
    const M = who(items, 0, 130, mix(-14, 6, u), { outfit: "host", hl: [-96, 215, 24], hr: v3([90, 200, 30], [124, 420, 40], arm), brow: -0.8, mouth: 0.5 * bell(sec, cz, 1.2), blink: blink(1, sec) }, { y: 60, map: { 28: 9, 4: 11 }, crown: 10, cape: 14 });
    items.push({ mesh: once("cuir2", () => lathe([[0, 215], [62, 215], [66, 260], [68, 306], [42, 326], [0, 328]], 28, 50)), m: M, mat: 20 });
    const t0 = app(M, v3([90, 200, 30], [124, 420, 40], arm)); items.push({ mesh: once("tstick", () => cyl(7, 9, 90, 8)), m: T(t0[0], t0[1] - 34, t0[2] + 8), mat: 25 }); blaze(items, t0[0], t0[1] + 54, t0[2] + 8, f, 1, 1.15);
    for (let i = 0; i < 26; i++) { const k = (sec * 0.55 + rnd(i, 4)) % 1; items.push({ mesh: once("emb", () => sphere(6, 8, 5)), m: T(-620 + rnd(i, 6) * 1240 + sm(sec * 3 + i) * 26, 90 + k * 980, -420 + rnd(i, 8) * 240), mat: i % 2 ? 40 : 41, noCast: true }); }
    cam = { target: [0, mix(400, 415, u), 0], elev: 4, yaw: mix(9, -8, u), dist: 2500, zoom: mix(1.12, 1.24, u), focus: 2380 };
    labs.push({ text: "JULIUS CAESAR", a: pop(sec, cz), size: 82, color: "#fff", bg: "#a81f1a" });
  } else if (n === 6) {                                           // still working
    hall(items, (k) => (k % 11 === 4 ? 99 : -1)); exposure = 1.12;
    table(items, 0, 90, 640); for (let i = 0; i < 3; i++) scroll(items, mul(T(-10 + (i === 2 ? 0 : (i - 0.5) * 8), i === 2 ? 224 : 192, 60 + (i === 1 ? 40 : i === 2 ? 20 : 0)), RY(90)), [14, 5, 28][i], 0.8, 0.9);
    [-1, 1].forEach((s, i) => { const w = sm(sec * 18 + i * 2); slab(items, T(s * 190, 173, 104), -60, 0, -36, 60, 5, 36, 9); const hr: V3 = [20 + ((sec * 80 + i * 30) % 52), 192 + w * 5, 82 + w * 6];
      elder(items, s * 190, -6, -s * 8, { hl: [-56, 190, 74], hr, pitch: 17, yaw: -s * 10 * bell(sec, wt(6, "still"), 0.7), brow: 0.3, mouth: 0.1 + 0.25 * bell(sec, wt(6, "working"), 0.5), blink: blink(i, sec) }, i ? 21 : 28, { bend: 7 });
      items.push({ mesh: once("reed", () => cyl(3.5, 5, 74, 6)), m: mul(T(s * 190 + hr[0] + 6, hr[1] + 2, hr[2] + 8), RZ(-24)), mat: 11 }); });
    lamp(items, -390, -60, 380, f, 1); lamp(items, 390, -60, 380, f, 2);
    cam = { target: [0, mix(330, 345, p), 0], elev: mix(12, 7, p), yaw: mix(-12, 6, p), dist: 2400, zoom: mix(1.05, 1.2, p), focus: 2350 };
    labs.push({ text: "DECADES LATER", a: pop(sec, wt(6, "decades")), size: 84 });
  } else if (n === 7) {                                           // money stops, scholars leave, shelves empty
    const sad = ease(prog(sec, STOP + 0.1, 0.5)), go = prog(sec, LEFT - 0.05, 1.15), dark = ease(prog(sec, LEFT, S[8] - LEFT));
    hall(items, (k) => (k % 11 === 4 ? 99 : sec - (SHELF - 0.25 + rnd(k, 71) * 0.85)));
    exposure = mix(1.12, 0.66, dark); tint = [mix(1.05, 0.86, dark), mix(0.99, 0.95, dark), mix(0.92, 1.12, dark)];
    items.push({ mesh: once("bowl", () => lathe([[0, 0], [60, 0], [50, 18], [16, 34], [16, 120], [40, 140], [92, 186], [84, 190], [30, 150], [0, 146]], 26, 40)), m: T(0, 0, 150), mat: 5 });
    for (let i = 0; i < 12; i++) { const tt = S[7] - 0.4 + i * 0.17 + (i > 8 ? (i - 8) * 0.1 : 0); if (tt > STOP) continue; const u = (sec - tt) / 0.5; if (u <= 0) continue; const y = Math.max(166 + (i % 4) * 7, 1150 - u * u * 985); coin(items, mul(T(sm(i * 2.1) * 26 * Math.min(1, u), y, 150 + Math.cos(i * 1.7) * 22), y > 200 ? mul(RZ(u * 500), RX(u * 260)) : RX(12 * sm(i))), 5); }
    [-1, 1].forEach((s, i) => { const x = s * (185 + go * go * 620); if (go < 1) elder(items, x, 20, mix(-s * 30, s * 82, ease(go * 3)), { ph: sec * 8.5, walk: go > 0 ? 0.85 : 0, hl: go > 0 ? [-44, 236, 74] : [-78, 180, 20], hr: go > 0 ? [44, 236, 74] : [78, 180, 20], pitch: mix(-14, 14, sad), brow: mix(0.4, 0.9, sad), mouth: 0.1, blink: blink(i, sec) }, i ? 21 : 28, { hold: go > 0 ? [14, 28][i] : 0 }); });
    lamp(items, -390, -60, 380, f, 1, 1 - ease(prog(sec, SHELF + 0.2, 0.2))); lamp(items, 390, -60, 380, f, 2);
    cam = { target: [0, mix(360, 420, ease(prog(sec, LEFT, 1.4))), 0], elev: mix(7, 5, p), yaw: mix(5, -5, p), dist: 2500, zoom: mix(1.3, 1.04, ease(prog(sec, LEFT - 0.2, 1.6))), focus: 2400 };
    labs.push({ text: "NO MORE MONEY", a: pop(sec, STOP, LEFT + 0.3), size: 82, color: "#fff", bg: "#d8261c" });
  } else if (n === 8) {                                           // the unpaid bill, lights out
    const out = BILL + 0.42, dead = sec > out, uf = ease(prog(sec, SOMEB, 0.45)), oops = ease(prog(sec, wt(8, "stopped"), 0.3)), burn = bell(sec, wt(8, "burn") - 0.25, 0.8);
    hall(items, (k) => (k % 11 === 4 ? 99 : 99)); wall = hex("#4a3550"); exposure = dead ? 0.05 : 0.86 + 0.16 * uf; tint = [0.98, 0.96, 1.04];
    lamp(items, 250, 20, 400, f, 2, dead ? 0 : 1 + burn * 0.7 - 0.35 * prog(sec, BILL, 0.4) * Math.abs(sm(sec * 31)));
    const by = 402;
    king(items, -50, 60, 0, { hl: v3([-78, 180, 20], [-82, by, 62], uf), hr: v3([78, 180, 20], [82, by, 62], uf), pitch: uf * 4 * (1 - oops), yaw: uf < 0.1 ? sm(sec * 2.2) * 32 : 10 * sm(sec * 3) * oops, brow: mix(0.2, 1, oops), mouth: 0.1 + 0.3 * oops, blink: dead ? 1 : blink(1, sec) }, {});
    if (uf > 0.02) { const len = 330 * uf; items.push({ mesh: once("billtop", () => cyl(13, 13, 200, 12)), m: mul(T(50, by - 60, 142), RZ(90)), mat: 11 }); items.push({ mesh: once("bill", () => box(-84, -1, -3, 84, 0, 3)), m: mul(T(-50, by - 60, 142), Sc(1, len * 0.62, 1)), mat: 9 }); items.push({ mesh: once("billbot", () => cyl(17, 17, 184, 12)), m: mul(T(42, by - 60 - len * 0.62, 146), RZ(90)), mat: 9 });
      for (let i = 0; i < 4; i++) if (len * 0.62 > 40 + i * 34) slab(items, T(-50, by - 60 - 34 - i * 34, 146), i === 3 ? -4 : -62, 0, 0, 62, i === 3 ? 18 : 9, 3, i === 3 ? 14 : 25); }
    if (dead) for (const s of [-1, 1]) { const b = (sec - out) % 0.42 > 0.33 ? 0.12 : 1; items.push({ mesh: once("glow", () => sphere(9, 12, 8)), m: mul(T(-50 + s * 15, 388, 104), Sc(1.6, 1.5 * b, 0.5)), mat: 43, noCast: true }); }
    cam = { target: [mix(0, -20, uf), mix(395, 345, uf), 0], elev: 5, yaw: mix(-8, 3, p), dist: 2400, zoom: mix(1.08, 1.36, ease(prog(sec, SOMEB - 0.1, 0.9))), focus: 2330 };
    if (!dead) labs.push({ text: "UNPAID", a: pop(sec, wt(8, "paying")), size: 104, color: "#fff", bg: "#d8261c", rot: -4 });
  } else {                                                        // ending
    hall(items, full); lamp(items, -330, -40, 330, f, 1); lamp(items, 330, -40, 330, f, 2);
    const up = ease(prog(sec, S[9] + 0.12, 0.3)), h = up * Math.abs(sm(lt * 6)) * 34;
    king(items, 0, 60, 0, { hop: h, hl: v3([-78, 200, 60], [-80, 484, 26], up), hr: v3([78, 200, 60], [80, 484, 26], up), mouth: 0.7 * up, brow: up, blink: blink(4, sec) }, { hold: 5, holdLen: 1.5, holdR: 1.4 });
    cam = { target: [0, 545, 0], elev: 4, yaw: mix(6, -4, p), dist: 2600, zoom: mix(1.0, 0.95, p), focus: 2550 };
  }
  LABELS = labs;
  return { items, cam, floor, wall, exposure, tint };
};

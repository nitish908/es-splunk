/* ---------- Pyramid movie test ---------- */
const L = PT.lines;
const wt = (li: number, w: string) => L[li].words.find((x) => x.w.toLowerCase().replace(/[^a-z]/g, "") === w)?.a ?? L[li].start;
const S = L.map((l, i) => (i ? l.start - (i === 7 ? 0.35 : 0.12) : 0));      // shot changes follow the narration
const WET = wt(3, "wetting") - 0.2;
const man = (items: Item[], x: number, z: number, yaw: number, o: Partial<HOpt>, lean = 0, sc = 1, y = 0) => {
  const M: M34 = mul(T(x, y, z), mul(RY(yaw), mul(RX(lean), Sc(sc))));
  items.push(...place(human({ outfit: "worker", hl: [-78, 175, 10], hr: [78, 175, 10], ...o }), M));
};
const blink = (k: number, sec: number) => ((sec * 0.9 + k * 0.37) % 2.6 < 0.1 ? 1 : 0);
const ground = (items: Item[]) => items.push({ mesh: once("sand", () => plane(-7000, -7000, 7000, 3200, 0, 70, 70)), mat: 0, noCast: true });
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
  items.push({ mesh: once("jar", () => lathe([[0, 0], [34, 4], [46, 40], [36, 74], [18, 86], [24, 100], [0, 100]], 24, 40)), m: mul(T(x, y, z), mul(RZ(tilt), T(0, -50, 0))), mat: 16 });
const loaf = (items: Item[], x: number, y: number, z: number) => items.push({ mesh: once("loaf", () => sphere(24, 14, 8)), m: mul(T(x, y, z), Sc(1.2, 0.7, 1)), mat: 33 });

/** the hauling gang: sledge at sx, four pullers ahead of it, a water carrier in front */
const haul = (items: Item[], sec: number, sx: number, water = true, gang = true) => {
  stoneOnSledge(items, sx, 0);
  (gang ? [0, 1, 2, 3] : []).forEach((k) => {
    const z = k % 2 ? 95 : -95, x = sx + 390 + k * 135, ph = sec * 4.6 + k * 1.7;
    man(items, x, z, 90, { ph, walk: 0.85, hl: [-42, 255, -52], hr: [42, 250, -50], brow: -1, mouth: 0.18 + 0.14 * Math.max(0, Math.sin(ph)), blink: blink(k, sec) }, 17);
    rope(items, [sx + 165, 130, z * 0.7], [x - 30, 232, z]);
  });
  if (water) {
    const x = sx + 300, pour = 0.5 + 0.5 * Math.sin(sec * 3);
    man(items, x, 175, -55, { ph: sec * 3, walk: 0.25, hl: [-26, 228, 92], hr: [26, 228, 92], pitch: 16, blink: blink(7, sec) }, 14);
    jar(items, x - 66, 205, 225, 1.1 + pour * 0.35);
    for (let i = 0; i < 9; i++) { const u = (sec * 2.2 + i / 9) % 1; items.push({ mesh: once("drop", () => sphere(9, 8, 4)), m: mul(T(x - 122 - u * 34, 200 - u * u * 190, 230), Sc(0.8, 1.6, 0.8)), mat: 6, noCast: true }); }
    items.push({ mesh: once("wet", () => sphere(60, 18, 8)), m: mul(T(x - 160, 2, 225), Sc(2.2, 0.06, 0.9)), mat: 11, noCast: true });
  }
};

const bone = (items: Item[], x: number, y: number, z: number, ry: number) => {
  const M = mul(T(x, y, z), RY(ry));
  items.push({ mesh: once("boneS", () => box(-44, -8, -8, 44, 8, 8)), m: M, mat: 9 });
  for (const e of [-44, 44]) for (const s of [-9, 9]) items.push({ mesh: once("boneK", () => sphere(14, 10, 6)), m: mul(M, T(e, 0, s)), mat: 9 });
};
const oven = (items: Item[], x: number, z: number, f: number, k: number) => {
  items.push({ mesh: once("oven", () => lathe([[0, 0], [130, 0], [118, 80], [80, 140], [30, 164], [0, 168]], 28, 50)), m: T(x, 0, z), mat: 16 });
  items.push({ mesh: once("mouth", () => sphere(44, 14, 8)), m: mul(T(x, 36, z + 112), Sc(1, 1, 0.35)), mat: 29 });
  flame3(items, x, 6, z + 122, f, k, 0.8);
};
const mudwall = (items: Item[], x: number, z: number, w: number, h: number) => items.push({ mesh: once(`mw${w}_${h}`, () => box(-w / 2, 0, -40, w / 2, h, 40)), m: T(x, 0, z), mat: 46 });
const stageFor = (sec: number, f: number): Stage => {
  const items: Item[] = [];
  COL[46] = hex("#c4935a"); COL[40] = hex("#ffd27a"); COL[6] = hex("#5fb4d8"); COL[11] = hex("#9a7441"); COL[16] = hex("#b8673c"); COL[33] = hex("#cf9a55"); COL[25] = hex("#6a4a30"); COL[30] = hex("#efe6cc"); COL[9] = hex("#f4eee0"); COL[41] = hex("#ffd34a"); COL[29] = hex("#2a2a30");
  const floor = hex("#e2b86e");
  ground(items);
  let n = 0; while (n < S.length - 1 && sec >= S[n + 1]) n++;
  const lt = sec - S[n], dur = (n < S.length - 1 ? S[n + 1] : PT.total) - S[n], p = ease(lt / dur);
  let cam: Cam, wall = hex("#86bfe0"), exposure = 1.0, tint: V3 | undefined;
  if (n === 0) {                                            // dawn: crane up past the carriers
    wall = hex("#ee9c66");
    pyramid(items, 120, -2300, 9, 1.35); sun(items, -1150, 1250, -3600, 190);
    [0, 1, 2].forEach((k) => { const x = mix(-430, -250, p) + k * 250, z = -620 - k * 60; man(items, x, z, 90, { ph: sec * 4.5 + k * 2, walk: 0.9, hl: [-30, 330, 20], hr: [30, 330, 20] }, 4); loaf(items, x, 455, z); });
    cam = { target: [0, mix(330, 680, p), mix(-300, -900, p)], elev: mix(1, 7, p), yaw: mix(-9, 4, p), dist: 2600, zoom: mix(0.92, 0.7, p), focus: 2900 };
    exposure = mix(0.82, 1.05, ease(prog(sec, 0, 1.6)));
  } else if (n === 1) {                                     // the popular picture: an overseer with a stick (shown as the myth)
    wall = hex("#6d5a78"); exposure = 0.86; tint = [0.9, 0.88, 1.08];
    pyramid(items, -700, -2600, 8, 1.2);
    const crack = Math.sin(sec * 3.4);
    man(items, 230, -40, -62, { prop: "staff", propHand: "r", hl: [-70, 230, 30], hr: [70, 300 + 70 * Math.max(0, crack), 50], brow: -1.4, mouth: 0.35 + 0.35 * Math.max(0, crack), blink: blink(1, sec) }, 3 + 6 * Math.max(0, crack), 1.14);
    [0, 1].forEach((k) => { const x = -250 + k * 80 + lt * 14, z = 120 - k * 250; man(items, x, z, 70, { ph: sec * 2.6 + k * 2, walk: 0.55, hl: [-40, 300, -44], hr: [40, 300, -44], brow: 1, pitch: 16, blink: blink(k + 2, sec) }, 25);
      items.push({ mesh: once("load", () => box(-52, -40, -40, 52, 40, 40)), m: mul(T(x - 10, 368, z), RZ(-0.2)), mat: 46 }); });
    cam = { target: [-10, 270, 0], elev: mix(-3, 2, p), yaw: mix(16, -6, p), dist: 2300, zoom: mix(1.12, 1.26, p), focus: 2300 };
  } else if (n === 2) {                                     // the workers' town: ovens, bread, animal bones, an archaeologist
    wall = hex("#9fcbe0");
    pyramid(items, 1100, -2900, 10, 1.2);
    for (let i = 0; i < 5; i++) mudwall(items, -900 + i * 440, -620 - (i % 2) * 140, 340, 220 + (i % 3) * 50);
    oven(items, -340, -220, f, 1); oven(items, -40, -300, f, 2);
    man(items, -250, 40, 22, { hl: [-40, 235, 80], hr: [40, 235, 80], pitch: 10, blink: blink(5, sec) }, 8);
    loaf(items, -215 + Math.sin(sec * 3) * 14, 236, 135);
    for (let i = 0; i < 9; i++) bone(items, 120 + (i % 3) * 92 + rnd(i, 7) * 30, 14 + Math.floor(i / 3) * 6, 150 + Math.floor(i / 3) * 62, rnd(i, 3) * 3);
    const look = 0.5 + 0.5 * Math.sin(sec * 1.6);
    const M: M34 = mul(T(410, 0, 0), mul(RY(-42), RX(10)));
    items.push(...place(human({ outfit: "archaeo", prop: "lens", propHand: "r", hl: [-70, 200, 30], hr: [mix(56, 34, look), mix(210, 268, look), 96], pitch: 14, look: [-1, -0.6], blink: blink(6, sec) }), M));
    cam = { target: [mix(20, 80, ease(prog(sec, S[2] + 1.6, 3.2))), 230, 0], elev: mix(16, 9, p), yaw: mix(-14, 12, p), dist: 2300, zoom: mix(0.88, 1.12, ease(prog(sec, S[2] + 1.6, 3.2))), focus: 2300 };
  } else if (n === 3) {                                     // hauling: tracking shot, water insert, gang on the move
    pyramid(items, 1100, -2700, 8, 1.2);
    const sx = -520 + lt * 100, close = sec >= WET && sec < WET + 1.3;
    haul(items, sec, sx, true, !close);
    cam = sec < WET ? { target: [sx + 320, 250, 0], elev: 6, yaw: mix(-56, -40, ease(lt / (WET - S[3]))), dist: 2400, zoom: mix(0.86, 0.96, p), focus: 2400 }
      : close ? { target: [sx + 190, 165, 180], elev: 12, yaw: mix(-22, -10, (sec - WET) / 1.3), dist: 2000, zoom: mix(1.55, 1.75, (sec - WET) / 1.3), focus: 2000 }
      : { target: [sx + 310, 250, 0], elev: 3, yaw: mix(52, 36, ease(prog(sec, WET + 1.3, 1.6))), dist: 2300, zoom: 0.84, focus: 2300 };
  } else if (n === 4) {                                     // gang names: the crew beside their stone
    wall = hex("#8fc6e4");
    pyramid(items, -900, -2600, 9, 1.2);
    stoneOnSledge(items, 0, -240);
    const up = ease(prog(sec, wt(4, "friends") - 0.3, 0.35));
    [-2, -1, 1, 2].forEach((k) => man(items, k * 150 + (k < 0 ? -40 : 40), 40 - Math.abs(k) * 20, -k * 8, { hl: [-mix(76, 118, up), mix(190, 440, up), 24], hr: [mix(76, 118, up), mix(190, 440, up), 24], mouth: 0.6 * up, hop: up * Math.abs(Math.sin(sec * 7 + k)) * 30, blink: blink(k + 4, sec) }));
    man(items, 0, 60, Math.sin(sec * 2) * 10, { hl: [-70, 200, 30], hr: [mix(70, 40, up), mix(200, 330, up), 70], mouth: 0.3 + 0.25 * Math.sin(sec * 9), blink: blink(9, sec) });
    cam = { target: [0, 270, -60], elev: mix(7, 3, p), yaw: mix(-12, 10, p), dist: 2300, zoom: mix(1.02, 1.14, p), focus: 2350 };
  } else if (n === 5) {                                     // meal, then the tombs beside the pyramids
    const q = ease(prog(sec, wt(5, "buried") - 0.45, 1.2));
    wall = hex("#e9a877"); exposure = 0.98; tint = [1.04, 0.98, 0.92];
    pyramid(items, -900, -2600, 10, 1.2); pyramid(items, 2100, -2900, 12, 1.15); sun(items, 1300, 900, -3600, 150);
    const bite = (o: number) => Math.max(0, Math.sin(sec * 3.2 + o));
    man(items, -300, 0, 28, { hl: [-70, 190, 30], hr: [mix(70, 14, bite(0)), mix(215, 352, bite(0)), mix(70, 56, bite(0))], mouth: 0.6 * bite(0.5), blink: blink(1, sec), look: [1, 0] });
    loaf(items, -260, mix(232, 362, bite(0)), 72);
    man(items, -20, -90, 0, { hl: [-60, 250, 60], hr: [60, 250, 60], mouth: 0.25 + 0.2 * Math.sin(sec * 7), yaw: -14 * Math.sin(sec * 1.5), blink: blink(2, sec) });
    jar(items, -20, 300, 82);
    man(items, 260, 30, -32, { hl: [-62, 205, 40], hr: [mix(62, 16, bite(2)), mix(215, 352, bite(2)), mix(62, 56, bite(2))], mouth: 0.6 * bite(2.5), blink: blink(3, sec), look: [-1, 0] });
    loaf(items, 228, mix(232, 362, bite(2)), 90);
    items.push({ mesh: once("tbl", () => box(-190, 0, -60, 190, 70, 60)), m: T(-20, 0, 120), mat: 25 });
    [0, 1, 2, 3].forEach((k) => loaf(items, -150 + k * 90, 88, 120));
    jar(items, 190, 118, 118);
    for (let i = 0; i < 3; i++) {
      const x = 950 + i * 330, z = -420 - i * 130;
      items.push({ mesh: once("tomb", () => merge([[box(-120, 0, -90, 120, 170, 90)], [box(-105, 170, -75, 105, 200, 75)]])), m: T(x, 0, z), mat: 46 });
      items.push({ mesh: once("tdoor", () => box(-34, 0, -4, 34, 108, 8)), m: T(x, 0, z + 92), mat: 29 });
    }
    cam = { target: [mix(-20, 1280, q), mix(250, 260, q), mix(0, -550, q)], elev: mix(7, 12, q), yaw: mix(-10, -20, q) + lt * 2, dist: 2300, zoom: mix(1.2, 1.3, q), focus: mix(2300, 2250, q) };
  } else if (n === 6) {                                     // sunset haul: work as a duty
    const down = sec >= wt(6, "duty") - 2.2;
    wall = hex("#d9764a"); exposure = 0.94; tint = [1.06, 0.95, 0.88];
    pyramid(items, 800, -2700, 11, 1.25); sun(items, -900, 420, -3600, 170);
    const sx = -470 + lt * 62;
    if (!down) { haul(items, sec, sx, false); cam = { target: [sx + 300, 250, 0], elev: 4, yaw: mix(-44, -30, p), dist: 2400, zoom: 0.94, focus: 2400 }; }
    else {
      [-1, 0, 1].forEach((k) => man(items, k * 190, -Math.abs(k) * 60, -k * 7, { hl: [-78, 180, 20], hr: [78, 180, 20], pitch: 4 - 8 * Math.sin(sec * 1.3 + k), blink: blink(k + 8, sec), brow: -0.4 }));
      cam = { target: [0, 290, -100], elev: 0, yaw: mix(-10, 6, ease(prog(sec, wt(6, "duty") - 2.2, 3))), dist: 2300, zoom: mix(1.1, 1.24, ease(prog(sec, wt(6, "duty") - 2.2, 3))), focus: 2350 };
    }
  } else {                                                  // ending: the builders cheer
    const up = ease(prog(sec, S[7] + 0.25, 0.35));
    wall = hex("#ef9550"); exposure = 1.02;
    pyramid(items, 0, -2400, 12, 1.3); sun(items, -950, 1350, -3700, 210);
    [-2, -1, 0, 1, 2].forEach((k) => man(items, k * 185, -Math.abs(k) * 70, -k * 6, { hl: [-mix(78, 120, up), mix(175, 455, up), 20], hr: [mix(78, 120, up), mix(175, 455, up), 20], mouth: 0.75 * up, hop: up * Math.abs(Math.sin(lt * 6 + k)) * 36, blink: blink(k + 4, sec), brow: up }, -3 * up));
    cam = { target: [0, 500, -200], elev: 2, yaw: mix(6, -4, p), dist: 2300, zoom: mix(0.9, 0.84, p), focus: 2400 };
  }
  return { items, cam, floor, wall, exposure, tint };
};

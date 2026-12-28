// "The geese that saved Rome": two paper theatres (1 = the hill by night, 2 = the parade), driven by the voice's word times.
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { boxFold } from 'papercraft/lib/paperkit-3d.js';
import { createHarness, MOODS } from './harness.js';
import { castKit } from './cast.js';
const Q = new URLSearchParams(location.search), WORLD = +(Q.get('world') || 1);
const TM = await (await fetch('./timing.json')).json(), L = TM.lines;
const w = (i, word, n = 0) => { const f = L[i].words.filter((x) => x.w.toLowerCase().replace(/[^a-z]/g, '') === word); if (!f[n]) throw new Error(`no word ${word} in line ${i}`); return f[n].s; };
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = (a, b, t) => { const k = cl((t - a) / (b - a)); return k * k * (3 - 2 * k); }, mixn = (a, b, k) => a + (b - a) * k;
const spring = (s, f = 8, d = 4.2) => (s <= 0 ? 0 : 1 - Math.exp(-d * s) * Math.cos(f * s));       // 0 -> 1 with one overshoot
const out = (a, b, t) => 1 - (1 - cl((t - a) / (b - a))) ** 3;
const S = Math.sin, TAU = Math.PI * 2;

const night = { ...MOODS.night, ki: 2.1, dir: [-0.7, 0.62, 0.75], fi: 0.95, si: 0.95, lamp: 7, post: { ...MOODS.night.post, exposure: 1.12, haze: '#1d2a5e', hazeStart: 26, hazeEnd: 90, hazeAmount: 0.35, vignette: 0.1 } };
const fire = { ...MOODS.dusk, ki: 3.1, dir: [-0.8, 0.5, 0.7], lamp: 5, post: { ...MOODS.dusk.post, hazeStart: 40, hazeAmount: 0.25 } };
const day = { ...MOODS.golden, key: '#ffecd0', sky: '#e8f0ff', ki: 3.5, dir: [-0.65, 0.75, 0.7], fi: 0.9, post: { ...MOODS.golden.post, exposure: 0.92, saturation: 1.08, haze: '#cfe3ea', hazeStart: 50, hazeAmount: 0.12 } };
const H = createHarness({ ground: WORLD === 1 ? '#5d5a3c' : '#d9c39a', stock: '#f6efe0', view: { pitch: 14, dist: 34, target: [0, 8, 0], fov: 30, closer: 1.78 }, bounds: { x0: -34, x1: 40, z0: -30, z1: 24 },
  roam: true, autoOpen: false, moods: { night, fire, day, golden: MOODS.golden, dusk: MOODS.dusk }, mood: WORLD === 1 ? 'fire' : 'day', lens: { focusBand: 0.5, ramp: 0.5, maxBlur: 9, taps: 24, depthWeight: 1, sharpen: 0.35 } });
const K = castKit(H, { ppu: 90 }), { G, piece, outline, D } = K, sc = H.scene, rnd = P2.rng(5);
const mount = (o, x, y, z, s = 1) => { o.position.set(x, y, z); o.scale.setScalar(s); sc.add(o); return o; };
const flip = (o, s = 1, left = true) => o.scale.set(left ? -s : s, s, s);
const sheet = (cols, seed = 3) => (P) => { P.gradient(cols[0], cols[1], 0.2); P.felt(0.9); P.innerShade('#2a1608', { alpha: 0.25, blurPx: 10 }); };
const blob = (cx, cy, rx, ry, n = 40, wob = 0.05, k = 5) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, r = 1 + wob * S(a * k + cx); return [cx + Math.cos(a) * rx * r, cy + S(a) * ry * r]; });
const tall = (x0, x1, f, step = 0.8) => { const p = [[x0, 0]]; for (let x = x0; x <= x1 + 1e-6; x += step) p.push([x, f(x)]); p.push([x1, 0]); return p; };

// ---- shared scenery -------------------------------------------------------------------------------------------------
const stone = (c) => (P) => { const b = P.box; P.gradient(P2.shade(c, 0.08), P2.shade(c, -0.1), 0.3); P.felt(0.8);
  const rows = Math.max(2, Math.round(b.h / 0.55)); P.draw((g) => { g.strokeStyle = P2.rgba(P2.shade(c, -0.5), 0.35); g.lineWidth = 0.035; for (let r = 0; r <= rows; r++) { const y = b.y0 + b.h * r / rows; g.beginPath(); g.moveTo(b.x0, y); g.lineTo(b.x1, y); g.stroke(); for (let x = b.x0 + (r % 2) * 0.5; x < b.x1; x += 1) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + b.h / rows); g.stroke(); } } }); P.innerShade('#2a1608', { alpha: 0.25, blurPx: 9 }); };
const roofP = (c) => (P) => { P.fill(c); P2.scallopTiles?.(P, null, { color: c, rows: 5 }); };
const tiles = (c) => (P) => { const b = P.box; P.gradient(P2.shade(c, 0.06), P2.shade(c, -0.1)); const n = Math.max(3, Math.round(b.h / 0.4)); for (let r = n - 1; r >= 0; r--) P.layer((g) => { const y = b.y0 + b.h * r / n; g.fillStyle = P2.shade(c, (r % 2 ? 0.05 : -0.05)); g.beginPath(); for (let x = b.x0 - 0.2; x < b.x1 + 0.4; x += 0.42) { g.moveTo(x, y + b.h / n); g.arc(x, y + 0.16, 0.2, 0, 7); } g.rect(b.x0 - 0.1, y + 0.16, b.w + 0.2, b.h / n); g.fill(); }, c, { depth: 0.5 }); };
const front = (c, lit, wd) => (P) => { stone(c)(P); const b = P.box; P.layer((g) => { g.fillStyle = '#5a3420'; g.beginPath(); g.roundRect(-0.38, 0, 0.76, 1.35, 0.1); g.fill(); }, '#5a3420'); const wins = [-b.w * 0.33, b.w * 0.33]; for (const x of wins) { P.layer((g) => { g.fillStyle = '#6b4128'; g.fillRect(x - 0.32, 1.1, 0.64, 0.72); }, '#6b4128'); P.layer((g) => { g.fillStyle = lit ? '#ffc860' : '#40302a'; g.fillRect(x - 0.22, 1.2, 0.44, 0.52); }, lit ? '#ffc860' : '#40302a', { depth: 0.5 }); } if (lit) P.glow((g) => { for (const x of wins) { g.fillStyle = '#ffc45a'; g.fillRect(x - 0.22, 1.2, 0.44, 0.52); } }); };
const house = (x, z, { ww = 3.2, dd = 2.4, h = 2.3, rh = 1.2, c = '#e2c79c', r = '#b9553a', yaw = 0, lit = false } = {}) => {
  const b = boxFold({ w: ww, d: dd, wallH: h, roofH: rh, overhang: 0.25, paper: H.paper, seed: Math.round(x * 13 + z * 7 + 300), thickness: 0.1, edgeWidth: 0.06, paints: { front: front(c, lit), gable: stone(P2.shade(c, -0.06)), roof: tiles(r) }, print: { pxPerUnit: 45 } });
  const pv = G(0, 0, 0, b), g = G(x, 0.02, z, pv); g.rotation.y = yaw; g.userData.fold = (p) => { pv.rotation.x = -Math.PI / 2 * (1 - p); b.userData.follow(cl(p)); }; if (lit) H.glowing(b); sc.add(g); return g; };
const flame = (s = 1) => { const g = G(); const a = piece((c, i) => { c.fillStyle = i('#e4572a'); D.poly(c, [[-0.5, 0], [-0.62, 0.6], [-0.3, 1.1], [-0.2, 0.8], [0.02, 1.7], [0.26, 0.9], [0.4, 1.15], [0.62, 0.55], [0.46, 0]]); }, 1.6, 1.9, { z: 0, p: 70 }), b = piece((c, i) => { c.fillStyle = i('#f7a531'); D.poly(c, [[-0.34, 0], [-0.4, 0.5], [-0.08, 0.95], [0.02, 1.2], [0.2, 0.7], [0.4, 0.45], [0.3, 0]]); }, 1.2, 1.4, { z: 0.12, p: 70 }), d = piece((c, i) => { c.fillStyle = i('#ffe08a'); D.poly(c, [[-0.18, 0], [-0.2, 0.32], [0, 0.72], [0.2, 0.3], [0.16, 0]]); }, 0.8, 0.9, { z: 0.24, p: 70 });
  for (const m of [a, b, d]) m.traverse((o) => { const ms = [].concat(o.material || []); ms.forEach((q) => { if (q.emissive) { q.emissive.set(m === a ? '#c8401a' : m === b ? '#e8861e' : '#ffcf60'); q.emissiveIntensity = 0.75; } }); });
  g.add(a, b, d); g.scale.setScalar(s); g.userData.tick = (t, k = 0) => { a.rotation.z = 0.09 * S(t * 7 + k); b.rotation.z = -0.12 * S(t * 9 + k * 2); d.rotation.z = 0.14 * S(t * 11 + k); g.scale.y = s * (1 + 0.08 * S(t * 8.3 + k)); }; return g; };
const temple = ({ c = '#ead9b8', r = '#b5503a', n = 6, W = 9, h = 5, glow = true } = {}) => { const g = G();
  for (let k = 0; k < 3; k++) { const s = outline(P2.shape.rect(W + 1.8 - k * 0.6, 0.36), stone('#d8c4a0'), { th: 4.4 - k * 0.5, z: 0 }); s.position.y = k * 0.36; g.add(s); }
  const back = outline(P2.shape.rect(W - 0.6, h), (P) => { stone('#a5835f')(P); P.layer((q) => { q.fillStyle = '#4a2a1e'; q.fillRect(-1.1, 0, 2.2, 3.7); }, '#4a2a1e'); P.layer((q) => { q.fillStyle = '#ffbd55'; q.fillRect(-0.8, 0, 1.6, 3.3); }, '#ffbd55'); P.glow((q) => { q.fillStyle = '#ffb448'; q.fillRect(-0.8, 0, 1.6, 3.3); }); }, { z: -1.2 }); back.position.y = 1.08; g.add(back); if (glow) H.glowing(back);
  for (let k = 0; k < n; k++) { const x = -W / 2 + 0.6 + k * (W - 1.2) / (n - 1); const col = piece((q, i) => { q.fillStyle = i(c); D.rect(q, -0.34, 0.2, 0.68, h - 0.4); q.fillStyle = i(P2.shade(c, 0.1)); D.rect(q, -0.5, 0, 1, 0.26, 0.05); D.rect(q, -0.5, h - 0.36, 1, 0.36, 0.05); q.fillStyle = i(P2.shade(c, -0.22), 'print'); for (let j = 0; j < 3; j++) D.rect(q, -0.2 + j * 0.17, 0.4, 0.05, h - 0.95); }, 1.2, h + 0.1, { p: 60, th: 0.34, z: 1.2 }); col.position.x = x; col.position.y = 1.08; g.add(col); }
  const en = outline(P2.shape.rect(W + 0.5, 0.7), (P) => { stone(c)(P); P.layer((q) => { q.fillStyle = '#b5412e'; q.fillRect(P.box.x0, 0.2, P.box.w, 0.24); }, '#b5412e', { depth: 0.5 }); }, { th: 2.9, z: 0.1 }); en.position.y = 1.08 + h; g.add(en);
  const pd = outline([[-W / 2 - 0.5, 0], [W / 2 + 0.5, 0], [0, 2.1]], (P) => { P.gradient(P2.shade(c, 0.05), P2.shade(c, -0.1)); P.layer((q) => { q.fillStyle = '#c0573f'; q.beginPath(); q.moveTo(-W / 2 + 1, 0.3); q.lineTo(W / 2 - 1, 0.3); q.lineTo(0, 1.65); q.fill(); }, '#c0573f'); P.layer((q) => { q.fillStyle = '#e8bd58'; q.beginPath(); q.arc(0, 0.78, 0.4, 0, 7); q.fill(); }, '#e8bd58'); }, { th: 2.9, z: 0.1 }); pd.position.y = 1.78 + h; g.add(pd); return g; };
const cloudC = (c, s = 1) => piece((g, i) => { g.fillStyle = i(P2.shade(c, -0.08)); D.ell(g, -1.2, 0.7, 1.1, 0.6); D.ell(g, 1.3, 0.65, 1.2, 0.55); g.fillStyle = i(c); D.ell(g, 0, 0.95, 1.3, 0.85); D.rect(g, -2.2, 0.15, 4.6, 0.6, 0.3); }, 5.4, 2, { p: 40, name: 'cloud' });
const cypress = (c, h = 4) => piece((g, i) => { g.fillStyle = i('#6a4328'); D.rect(g, -0.12, 0, 0.24, 0.6); for (let k = 0; k < 4; k++) { g.fillStyle = i(P2.shade(c, k * 0.06 - 0.08)); D.ell(g, 0, 0.5 + h * (0.24 + k * 0.17), 0.72 - k * 0.14, h * 0.24); } }, 1.8, h + 0.7, { p: 45, name: 'cypress' });
let shots, act, moodAt; const HT0 = 14;

// =====================================================================================================================
if (WORLD === 1) {
  const HT = 14, edge = (y) => -2.3 * (1 - y / HT) + 0.28 * S(y * 2.1) + 0.16 * S(y * 4.7 + 1);
  H.printGround(({ washes, torn, line, drifts, g, ppu }) => { washes(['#4c5236', '#6b6240', '#77683f', '#5b5a3c']); torn([[-34, 5], [-20, 3.4], [-8, 4.6], [2, 6.6], [10, 9], [10, 11.5], [0, 9.4], [-10, 7.4], [-22, 6.4], [-34, 8]], '#a58a5c'); drifts((x, y) => { g.fillStyle = 'rgba(38,40,22,.5)'; g.fillRect(x, y, 0.12 * ppu, 0.4 * ppu); }); }, { ppu: 16 });
  // sky, stars, moon, far hills
  const sky = outline([[-46, -4], [50, -4], [50, 46], [-46, 46]], (P) => { P.gradient('#22386f', '#4a5c94', 0); for (let k = 0; k < 7; k++) P.layer((g) => { g.fillStyle = P2.mix('#4a5c94', '#22386f', k / 7); const y = 6 + k * 5; g.beginPath(); g.moveTo(-50, 60); g.lineTo(-50, y); for (let x = -50; x < 54; x += 2) g.lineTo(x, y + 1.4 * S(x * 0.22 + k * 2) + 0.6 * S(x * 0.5 + k)); g.lineTo(54, 60); g.fill(); }, '#22386f', { depth: 2.5 });
    P.draw((g) => { const r = P2.rng(8); for (let k = 0; k < 150; k++) { const x = -45 + r() * 92, y = 8 + r() * 38, s = 0.07 + r() * 0.13; g.fillStyle = '#fff2c8'; g.beginPath(); for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4, q = j % 2 ? s * 0.4 : s * 1.7; g.lineTo(x + Math.cos(a) * q, y + S(a) * q); } g.fill(); } }); }, { p: 20, z: -26, contact: 0 }); sc.add(sky);
  const moon = outline(blob(0, 0, 3, 3, 48, 0), (P) => { P.gradient('#fff3cf', '#f0d999'); P.layer((g) => { g.fillStyle = '#e7cd8d'; for (const [x, y, r] of [[-1, 0.8, 0.6], [0.9, -0.6, 0.8], [0.6, 1.4, 0.35], [-0.9, -1.2, 0.45]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }, '#e7cd8d'); }, { p: 40, contact: 0 }); mount(moon, -6.2, 22, -23); [].concat(moon.material).forEach((m) => { if (m.emissive) { m.emissive.set('#c9b377'); m.emissiveIntensity = 0.55; } });
  const clouds = [[-9, 17, -20, 1.3], [3, 24, -21, 1.5], [12, 28, -20, 1.6], [-12, 26, -21, 1.2]].map(([x, y, z, s]) => mount(cloudC('#6f80b4'), x, y, z, s));
  [['#3a4a72', 5, -17, 1.4, 0.23], ['#35506a', 3.6, -14, 1.1, 0.31], ['#3a5650', 2.4, -11.5, 0.8, 0.4]].forEach(([c, h, z, a, f], j) => sc.add(outline(tall(-34, 38, (x) => h + a * S(x * f + j * 2) + 0.3 * S(x * 1.3)), (P) => { P.gradient(P2.shade(c, 0.12), P2.shade(c, -0.15)); P.felt(0.8); }, { z, p: 22 })));
  // the hill: a thick stone block with nested cliff cards on its face
  const hill = G(); sc.add(hill);
  const prof = (dx, top, seed) => { const p = [[14, 0], [14, top], [edge(top) + dx + 0.1, top]]; for (let y = top - 0.35; y > 0.2; y -= 0.35) p.push([edge(y) + dx + 0.18 * S(y * 5 + seed), y]); p.push([edge(0) + dx - 0.2, 0]); return p.reverse(); };
  const rock = (c, seed) => (P) => { P.gradient(P2.shade(c, 0.1), P2.shade(c, -0.18), 0.1); const r = P2.rng(seed); for (let k = 0; k < 9; k++) P.layer((g) => { const y = 1 + k * 1.45 + r() * 0.5; g.fillStyle = P2.shade(c, (r() - 0.5) * 0.26); g.beginPath(); g.moveTo(-4, y); for (let x = -4; x < 15; x += 0.7) g.lineTo(x, y + 0.5 + 0.35 * S(x * 0.9 + k * 2.3) + r() * 0.25); for (let x = 15; x > -4; x -= 0.7) g.lineTo(x, y - 0.25 + 0.3 * S(x * 0.7 + k) - r() * 0.2); g.fill(); }, c, { depth: 1.3 });
    P.draw((g) => { g.strokeStyle = 'rgba(50,28,16,.45)'; g.lineWidth = 0.07; for (let k = 0; k < 40; k++) { let x = -2 + r() * 15, y = r() * 14; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (r() - 0.5) * 0.8; y -= r() * 0.6; g.lineTo(x, y); } g.stroke(); } }); P.innerShade('#2a1608', { alpha: 0.35, blurPx: 14 }); };
  const main = outline(prof(0, HT, 1), rock('#b98a5c', 4), { th: 9, p: 48 }); main.position.z = -3.6; hill.add(main);
  const f1 = outline(prof(3.2, 8.6, 5), rock('#a87849', 9), { th: 0.5, p: 44 }); f1.position.z = 1.35; hill.add(f1);
  const f2 = outline(prof(5.6, 4.6, 9), rock('#8f6641', 12), { th: 0.5, p: 44 }); f2.position.z = 2.3; hill.add(f2);
  const turf = outline([[edge(HT) + 0.1, 0], [14, 0], [14, 8.8], [0.4, 8.8]], (P) => { P.gradient('#7d8a4c', '#66753f', 0.4); P.marks('dot', { color: '#4b5a2c', alpha: 0.5, size: 0.02, density: 2 }); }, { th: 0.12, p: 30, contact: 0 }); turf.rotation.x = -Math.PI / 2; turf.position.set(0, HT + 0.07, 0.9); hill.add(turf);
  const lip = piece((g, i) => { for (let k = 0; k < 34; k++) { g.fillStyle = i(k % 2 ? '#7f8d4a' : '#68783d'); D.poly(g, [[-7 + k * 0.42, 0.7], [-6.6 + k * 0.42, 0.7], [-6.75 + k * 0.42 + S(k * 3) * 0.12, 0.1 + 0.15 * S(k * 2.3)]]); } g.fillStyle = i('#78874a'); D.rect(g, -7, 0.5, 14.2, 0.3, 0.08); }, 14.6, 0.9, { p: 45 }); lip.position.set(7, HT - 0.62, 1.02); hill.add(lip);
  const tp = temple(); tp.position.set(8.6, HT, -4.4); tp.scale.setScalar(0.98); hill.add(tp);
  [[1.6, -6.2, 4.6], [2.9, -6.8, 5.4], [3.7, -6, 4]].forEach(([x, z, h]) => { const c = cypress('#3f5f45', h); c.position.x += x; c.position.y = HT; c.position.z = z; hill.add(c); });
  const altar = G(7.6, HT, -2.6); hill.add(altar); { const a = outline(P2.shape.rect(1.5, 1.3), stone('#d9c6a2'), { th: 1.2 }), b = outline(P2.shape.rect(1.9, 0.26), stone('#ead9b8'), { th: 1.5 }); b.position.y = 1.3; altar.add(a, b); }
  const af = flame(0.75); af.position.y = 1.55; altar.add(af); H.lamp(7.4, HT + 3, -0.6, 1.4, 14); H.lamp(2.2, HT + 2.6, 3.2, 0.9, 11); H.lamp(-9, 3, 4, 1.3, 14);
  // the burning city at the foot
  const houses = [[-14.4, -5, { ww: 3.6, lit: true }], [-10.4, -6, { ww: 3, h: 2.8, c: '#d3a97c', lit: true }], [-6.6, -5.2, { ww: 3.2, lit: true, r: '#a8492f' }], [-12.8, -1.6, { ww: 3.4, c: '#d9b689', r: '#a8492f', lit: true }], [-7.4, -1.4, { ww: 3, c: '#e6cfa6', lit: true, h: 2 }], [-17.5, -2, { lit: true }]].map(([x, z, o]) => house(x, z, { yaw: (rnd() - 0.5) * 0.3, ...o }));
  const fires = [[-10.6, 4.1, -5.8, 1.3], [-14.6, 3.7, -4.8, 1.1], [-7.4, 3.2, -1.2, 1], [-12.9, 3.6, -1.5, 1.2]].map(([x, y, z, s]) => { const f = flame(s); return mount(f, x, y, z, s); });
  const smokes = Array.from({ length: 6 }, (_, k) => { const c = cloudC('#5b5470'); return mount(c, 0, 0, -7, 0.5); });
  // people
  const plaidA = { tunic: '#3f6b57', trim: '#d9a441', hair: '#c98a3a', beard: '#c98a3a', legs: '#6a7fa0', plaid: true, hat: 'gaul', sleeve: '#3f6b57', cape: '#7a4a35' };
  const gauls = [plaidA, { ...plaidA, tunic: '#7d4a33', sleeve: '#7d4a33', legs: '#4f7566', hair: '#a8552c', beard: '#a8552c', cape: null }, { ...plaidA, tunic: '#4a5f8a', sleeve: '#4a5f8a', legs: '#8a6a45', cape: null, hat: null, hair: '#dba94c', beard: '#dba94c' }, { ...plaidA, tunic: '#8a7036', sleeve: '#8a7036', cape: null }].map((o) => { const m = K.man(o); sc.add(m.root); return m; });
  const gspears = gauls.map((g) => { const s = K.spear(4.6); g.aA.hand.add(s); return s; });
  const guard = K.man({ hat: 'roman', cape: '#8a2f2a' }); sc.add(guard.root); const gsp = K.spear(5.2); sc.add(gsp);
  const manl = K.man({ hat: null, hair: '#33221a', cape: null, tunic: '#c04a34' }); sc.add(manl.root);
  const hungry = K.man({ tunic: '#d8c79f', trim: '#8a5a34', hair: '#6b4a30', skin: '#dba27a' }); sc.add(hungry.root);
  const sh = K.shield(); sc.add(sh);
  const bowl = piece((g, i) => { g.fillStyle = i('#8a5230'); D.ell(g, 0, 0.35, 0.42, 0.32); g.fillStyle = i('#c98a55'); D.rect(g, -0.46, 0.4, 0.92, 0.16, 0.06); g.fillStyle = i('#c98a55'); D.rect(g, -0.2, 0, 0.4, 0.1); }, 1, 0.7, { py: 0.3 }); hungry.aB.hand.add(bowl);
  const geese = [K.goose(), K.goose(), K.goose()]; geese.forEach((g) => sc.add(g.root));
  const dogs = [K.dog(), K.dog({ c: '#6f655c', c2: '#453d38' })]; dogs.forEach((g) => sc.add(g.root));
  const mat = piece((g, i) => { g.fillStyle = i('#6b4a8a'); D.rect(g, -2.2, 0, 4.4, 0.24, 0.1); g.fillStyle = i('#e0b04a'); D.rect(g, -2.2, 0.02, 0.4, 0.2); D.rect(g, 1.8, 0.02, 0.4, 0.2); }, 4.8, 0.3, { th: 1.4 }); sc.add(mat);
  const zs = [0, 1, 2, 3].map(() => { const m = piece((g, i) => { g.fillStyle = i('#f4e6bd'); D.poly(g, [[-0.4, 0.95], [0.4, 0.95], [0.4, 0.76], [-0.08, 0.2], [0.42, 0.2], [0.42, 0], [-0.42, 0], [-0.42, 0.2], [0.06, 0.76], [-0.4, 0.76]]); }, 1, 1, { py: 0.5 }); const g = G(0, 0, 0, m); sc.add(g); return g; });
  const feathers = Array.from({ length: 22 }, (_, k) => { const g = G(0, 0, 0, K.feather(k % 3 ? '#f7f0e0' : '#ded3bd')); sc.add(g); return g; });
  const dust = Array.from({ length: 7 }, () => { const m = cloudC('#cbb084'); const g = G(0, 0, 0, m); sc.add(g); return g; });
  const show = (o, v) => { (o.root || o).visible = v; };
  const all = [...gauls, guard, manl, hungry, ...geese, ...dogs, gsp, sh, mat, ...zs, ...feathers, ...dust];

  const T = { s2: L[1].start - 0.12, s2b: w(1, 'the', 1) - 0.12, s3: L[2].start - 0.12, s4: L[3].start - 0.12, s5: L[4].start - 0.12, s6: L[5].start - 0.15, s7: L[6].start - 0.12, s7b: w(6, 'and') - 0.25, s8: L[7].start - 0.05, end: L[8].start - 0.15 };
  const hit = w(6, 'knocked') + 0.12, hit2 = w(7, 'next') + 0.02, hit3 = w(7, 'down') + 0.02;
  // shot: [t0, t1, from {x,y,z,d,p,yaw}, to]
  shots = [
    [0, T.s2, { x: 3.7, y: HT + 1.7, d: 30, p: 7, yaw: -4 }, { x: 3.7, y: HT + 1.6, d: 27, p: 6, yaw: 4 }],
    [T.s2, T.s2b, { x: -11.0, y: 3.4, d: 41, p: 17, yaw: -7 }, { x: -9.9, y: 3.2, d: 36, p: 11, yaw: 2 }],
    [T.s2b, T.s3, { x: 0.8, y: 5.5, d: 44, p: 11, yaw: 5 }, { x: 2.6, y: 13.2, d: 38, p: 7, yaw: -3 }],
    [T.s3, T.s4, { x: -1.0, y: 4.6, d: 38, p: 5, yaw: -7 }, { x: -0.9, y: 8.4, d: 36.5, p: 2, yaw: 2 }],
    [T.s4, T.s5, { x: 2.6, y: HT + 0.2, d: 36, p: 9, yaw: 4 }, { x: 2.3, y: HT - 0.2, d: 34, p: 7, yaw: -3 }],
    [T.s5, T.s6, { x: 4.6, y: HT + 1.7, d: 31, p: 8, yaw: -5 }, { x: 4.6, y: HT + 1.6, d: 27.5, p: 6, yaw: 5 }],
    [T.s6, T.s7, { x: 1.9, y: HT + 0.3, d: 29, p: 7, yaw: 3 }, { x: 1.6, y: HT + 0.2, d: 31, p: 6, yaw: -3 }],
    [T.s7, T.s7b, { x: 4.9, y: HT + 1.6, d: 31, p: 8, yaw: -4 }, { x: 4.8, y: HT + 1.7, d: 28.5, p: 6, yaw: 3 }],
    [T.s7b, T.s8, { x: 0.9, y: HT + 0.7, d: 35, p: 5, yaw: 3 }, { x: -1.3, y: HT + 0.1, d: 34, p: 3, yaw: -3 }],
    [T.s8, T.end, { x: -3.8, y: 9.4, d: 37, p: 3, yaw: -3 }, { x: -4.9, y: 3.2, d: 34.5, p: 9, yaw: 3 }, w(7, 'and') - 0.2],
  ];
  moodAt = (t) => (!window.__THUMB && t >= T.s2 && t < T.s2b ? ['fire', 'fire', 0] : ['night', 'night', 0]);
  const place = (m, x, y, z, s = 1, left = false) => { show(m, true); const r = m.root || m; r.position.set(x, y, z); r.rotation.set(0, 0, 0); r.scale.set(left ? -s : s, s, s); };
  const route = (m, y, z = 1.45) => place(m, edge(cl(y + 2.4, 0, HT)) - 0.95, y, z);
  const flyers = (t, t0, x, y, n = 22, sp = 1) => feathers.forEach((f, k) => { if (k >= n) return; const r = P2.rng(k * 17 + 3), a = r() * TAU, v = (1.5 + r() * 3) * sp, d = r() * 0.9, s = t - t0 - d; if (s <= 0 || s > 2.6) return; show(f, true); const e = 1 - Math.exp(-2.2 * s); f.position.set(x + Math.cos(a) * v * e * 1.2, y + (1.2 + r() * 2.6) * e - 0.55 * s * s * 0.9 + 0.3 * S(s * 4 + k), 0.6 + r() * 2.6); f.rotation.set(0.4 * S(s * 3 + k), 0.8 * S(s * 2.2 + k), a + 1.6 * S(s * 2.6 + k)); });
  act = (t) => {
    all.forEach((o) => show(o, false)); fires.forEach((f, k) => f.userData.tick(t, k)); af.userData.tick(t, 5);
    clouds.forEach((c, k) => { c.position.x = [-9, 3, 12, -12][k] + 0.25 * t; }); gspears.forEach((s) => (s.visible = false)); if (sh.parent !== sc) sc.attach(sh); show(sh, false);
    hill.rotation.x = 0; hill.visible = true; houses.forEach((h) => h.userData.fold(1)); smokes.forEach((s) => (s.visible = false)); fires.forEach((f) => (f.visible = true));
    if (window.__THUMB) {                                         // ---- the thumbnail pose
      place(geese[0], 1.75, HT + 0.1, 0.9, 1.5, true); geese[0].pose({ honk: 1, flap: 1.25, flapB: 1.0, neckA: -0.32, step: 1, stride: 0.4 });
      route(gauls[0], HT - 3.3); gauls[0].climb(2.2, 0.3, { nod: -0.3, a: [2.25, 0.35], b: [2.0, 0.6] }); flyers(1.1, 0, -2.6, HT + 1.6, 7, 0.8); moon.visible = false; clouds.forEach((c) => (c.visible = false)); return;
    }
    if (t < T.s2) {                                               // ---- the hook: angry geese, from frame 0
      const v = w(0, 'very') - 0.1, k = spring(t - v, 9, 4), h1 = (o) => Math.max(0, S((t + o) * 13)) * (0.35 + 0.65 * k);
      place(geese[1], 6.1 - 0.3 * k, HT + 0.1, 0.0, 0.92, true); geese[1].pose({ honk: h1(0.2), flap: 0.2 + 0.5 * k + 0.25 * S(t * 12), neckA: -0.1 - 0.2 * k + 0.08 * S(t * 7), bob: 0.05 * Math.abs(S(t * 6)) });
      place(geese[2], 1.2 + 0.1 * k, HT + 0.1, -0.9, 0.92); geese[2].pose({ honk: h1(0.35), flap: 0.3 + 0.7 * k + 0.3 * S(t * 11 + 1), neckA: -0.05 + 0.08 * S(t * 6 + 1), bob: 0.06 * Math.abs(S(t * 5 + 1)) });
      place(geese[0], 3.8, HT + 0.1, 0.9, 1.12 + 0.1 * k); geese[0].root.rotation.y = -0.15 - 0.45 * k; geese[0].pose({ honk: Math.max(0.15, h1(0.12)), flap: 0.7 + 0.45 * k + (0.3 + 0.1 * k) * S(t * 14 + 0.6), neckA: -0.22 * S(t * 4) * (1 - k) - 0.42 * k + 0.06 * S(t * 15) * k, bob: 0.08 * Math.abs(S(t * 7)), step: t * 9, stride: 0.35 });
      flyers(t, v - 0.2, 4, HT + 1.6, 14);
    } else if (t < T.s2b) {                                       // ---- the Gauls take the city: it springs up, burning
      hill.visible = true; houses.forEach((h, k) => h.userData.fold(0.35 + 0.65 * spring(t - T.s2 - 0.05 - k * 0.09, 9, 4.4)));
      const g0 = w(1, 'gauls') - 0.35; fires.forEach((f, k) => { const p = spring(t - g0 + 0.3 - k * 0.12, 9, 5); f.visible = p > 0.02; f.scale.multiplyScalar(1); f.scale.y *= cl(p, 0.02, 1.2); });
      smokes.forEach((s, k) => { const q = ((t * 0.35 + k / 6) % 1); s.visible = t > g0; s.position.set([-10.6, -14.6, -7.4][k % 3] + q * 1.6, 5 + q * 7, -7.5); s.scale.setScalar(0.35 + 0.75 * q); });
      gauls.forEach((g, k) => { const x = -15.7 + k * 2.15 + ((t - T.s2) / (T.s2b - T.s2)) * 2.4; place(g, x, 0.05, 2.0 + (k % 2) * 1.5); g.walk(t * 7.5 + k * 1.7, 1, { a: [1.9 + 0.25 * S(t * 7.5 + k), 0.5] }); gspears[k].visible = true; gspears[k].rotation.z = -1.9 - 0.5 + 0.0; });
    } else if (t < T.s3) {                                        // ---- the last Romans on one steep hill: it swings up
      const p = spring(t - T.s2b + 0.18, 6.5, 3.6); hill.rotation.x = -1.35 * (1 - p); fires.forEach((f) => (f.visible = true));
      const up = spring(t - w(1, 'romans') + 0.1, 9, 4.6);
      [[guard, 3.1, 0.4], [manl, 4.9, 0.2], [hungry, 1.4, 0.3]].forEach(([m, x, z], k) => { const q = spring(t - w(1, 'romans') + 0.1 - k * 0.12, 9, 4.6); if (q <= 0.01) return; place(m, x, HT + 0.1, z, 1, k !== 1); m.root.rotation.x = -1.5 * (1 - q); m.pose({ a: [0.7 + 0.25 * S(t * 6 + k), 1.0], b: [0.2, 0.7], nod: 0.35 * S(t * 3 + k) * 0.4 + 0.2, l: [0.1, 0.1], m: [-0.15, 0.1] }); bowl.visible = false; });
      gauls.slice(0, 0).forEach((g, k) => { place(g, -6.6 + k * 1.5 - 0.6, 0.05, 2.4 + (k % 2) * 1.4); g.pose({ a: [2.3 + 0.2 * S(t * 7 + k), 0.4], nod: -0.4, b: [0.3, 0.5], l: [0.15, 0.1], m: [-0.2, 0.1] }); gspears[k].visible = true; gspears[k].rotation.z = -2.7; });
    } else if (t < T.s4) {                                        // ---- the silent climb
      gauls.slice(0, 3).forEach((g, k) => { const ph = t * 5.2 + k * 1.9, y = -0.4 + k * 4.0 + (t - T.s3) * 1.3 + 0.18 * S(ph * 2 - 0.6); const i = [2, 1, 0][k]; const m = gauls[i]; route(m, Math.max(0.05, y)); m.climb(ph, 1, { shut: false }); });
    } else if (t < T.s5) {                                        // ---- guards and dogs asleep; a helmet rises at the edge
      const br = S((t - T.s4) * 2.6); place(guard, 3.9, HT + 0.1, -2.2, 1); guard.pose({ shut: true, lean: 0.12 + 0.05 * br, nod: 0.42 + 0.08 * br, a: [0.95, 0.75], b: [0.2, 0.3], l: [0.12, 0.05], m: [-0.12, 0.05] }); place(gsp, 5.15, HT + 1.9, -1.85); gsp.rotation.z = 0.03 * br - 0.04;
      place(dogs[0], 6.0, HT + 0.1, 0.7, 0.78, true); dogs[0].pose({ breath: 0.045 * S(t * 2.6 + 1), nod: 0.04 * S(t * 2.6) }); place(dogs[1], 1.75, HT + 0.1, 0.7, 0.78, false); dogs[1].pose({ breath: 0.05 * S(t * 2.9 + 2), nod: 0.05 * S(t * 2.4) });
      zs.forEach((z, k) => { const q = ((t * 0.42 + k * 0.5 + (k > 1 ? 0.25 : 0)) % 1), sx = k > 1 ? 5.6 : 1.5, sy = k > 1 ? HT + 1.7 : HT + 1.7; show(z, true); z.position.set(sx + q * 0.9 + 0.2 * S(q * 7), sy + q * 2.3, 1.8); z.rotation.z = 0.25 * S(q * 6); z.scale.setScalar(cl(S(q * Math.PI) * 1.6) * (k % 2 ? 0.8 : 1.05) + 0.001); });
      const r = out(w(3, 'hear') - 0.3, w(3, 'dogs') + 0.2, t); route(gauls[0], HT - 5.2 + 2.0 * r); gauls[0].climb(2.2 + r * 2, 0.35, { nod: -0.05 + 0.15 * S(t * 3), a: [2.3, 0.2], b: [2.05, 0.5] });
    } else if (t < T.s6) {                                        // ---- sacred geese: hungry, but nobody dares
      place(geese[0], 3.35, HT + 0.1, 0.9, 1.12); const look = sm(w(4, 'nobody') - 0.2, w(4, 'nobody') + 0.15, t) - sm(w(4, 'eat') + 0.1, w(4, 'eat') + 0.5, t) * 0.4;
      geese[0].pose({ anger: look > 0.3 ? 1 : 0, honk: look > 0.8 ? 0.5 + 0.4 * S(t * 16) : 0, neckA: 0.12 * S(t * 2.2) * (1 - look) - 0.3 * look, flap: 0.05 + 0.75 * look, bob: 0.03 * Math.abs(S(t * 3)), step: t * 5, stride: 0.12 });
      place(geese[1], 1.95, HT + 0.1, -1.3, 0.82); geese[1].pose({ anger: 0, neckA: -0.9 * Math.max(0, S(t * 1.7)), step: t * 5, stride: 0.1 });
      const st = w(4, 'starving') - 0.35, k = spring(t - st, 8, 4.5), reach = sm(st, w(4, 'starving') + 0.5, t), back = spring(t - w(4, 'nobody') + 0.05, 9, 4);
      place(hungry, 7.6 - 0.95 * sm(w(4, 'the', 1) - 0.1, st + 0.4, t) + 0.75 * cl(back, 0, 1.2), HT + 0.1, 0.9, 1, true); bowl.visible = true;
      hungry.walk(t * 6, cl(sm(w(4, 'the', 1) - 0.1, w(4, 'the', 1) + 0.1, t) - reach + (back > 0.05 && back < 0.9 ? 0.8 : 0)), { a: [mixn(0.5 + 0.9 * reach, 1.75, cl(back)), mixn(0.7 - 0.5 * reach, 0.35, cl(back))], b: [0.15 + 0.05 * S(t * 4), 1.25], lean: 0.05 + 0.2 * reach * (1 - cl(back)) - 0.18 * cl(back), nod: 0.2 * reach * (1 - cl(back)) - 0.1 * cl(back), y: -0.05 });
    } else if (t < T.s7) {                                        // ---- the geese go crazy
      const h0 = w(5, 'geese') - 0.1, k = spring(t - h0, 8, 4);
      geese.forEach((g, i) => { const x0 = [5.2, 4.0, 2.9][i], x1 = [2.7, 1.6, 4.3][i], x = mixn(x0, x1, out(T.s6, w(5, 'crazy') + 0.3, t)) + 0.15 * S(t * 9 + i * 2), hop = Math.abs(S(t * 8 + i * 1.3)) * (0.2 + 0.75 * cl(k)); place(g, x, HT + 0.1 + hop * [0.7, 1.5, 1.1][i], [2.3, 0.7, -0.5][i], [1.12, 1, 0.95][i], i !== 2 || t < h0 + 0.2); g.pose({ honk: Math.max(0, S(t * 15 + i * 2)), flap: 0.7 + 0.75 * S(t * 17 + i), neckA: -0.35 + 0.25 * S(t * 9 + i), step: t * 16, stride: 0.55, lean: 0.08 * S(t * 8 + i) }); });
      flyers(t, h0 - 0.35, 2.4, HT + 1.8, 22, 1.1);
      const sc1 = spring(t - w(5, 'crazy') + 0.1, 9, 4); route(gauls[0], HT - 3.15 - 0.45 * cl(sc1)); gauls[0].climb(2.2, 0.3, { nod: -0.3 * cl(sc1) + 0.05 * S(t * 20), a: [2.25, 0.35], b: [2.0, 0.6] });
    } else if (t < T.s7b) {                                       // ---- Manlius wakes and grabs his shield
      const wk = w(6, 'woke') - 0.12, up = w(6, 'manlius') - 0.5, gr = w(6, 'grabbed') - 0.15, a = spring(t - wk, 8, 5), s = spring(t - up, 6.5, 4.4), g = sm(gr, gr + 0.3, t);
      place(mat, 6.1, HT + 0.12, 0.6); geese.slice(0, 2).forEach((q, i) => { place(q, [2.3, 3.0][i] + 0.12 * S(t * 8 + i), HT + 0.1 + 0.25 * Math.abs(S(t * 8 + i)), [1.9, -0.7][i], [1.05, 0.95][i]); q.pose({ honk: Math.max(0, S(t * 14 + i * 2)), flap: 0.6 + 0.5 * S(t * 16 + i), neckA: -0.3 + 0.12 * S(t * 9), step: t * 14, stride: 0.4 }); }); flyers(t, T.s7 - 0.8, 2.2, HT + 1.6, 12, 0.8);
      const ang = mixn(mixn(1.42, 0.55, cl(a, 0, 1.15)), 0, s); place(manl, mixn(8.0, 5.9, cl(s)), HT + mixn(0.55, 0.1, cl(s)), 0.8); manl.root.rotation.z = ang;
      const wake = t > wk + 0.05; manl.pose({ shut: !wake, a: [mixn(0.3, 1.25, g) , mixn(0.3, 0.7, g)], b: [0.2 + 0.7 * cl(a) * (1 - cl(s)), 0.5], l: [mixn(0.1, 0.15, s), 0.1], m: [mixn(0.0, -0.2, s) + 0.7 * cl(a) * (1 - cl(s)), 0.2 + 0.9 * cl(a) * (1 - cl(s))], nod: wake ? -0.1 + 0.05 * S(t * 7) : 0.1 });
      show(sh, true); if (g < 1) { place(sh, mixn(8.35, 7.25, g), HT + mixn(1.35, 2.75, g), mixn(-0.3, 1.5, g)); sh.rotation.z = mixn(-0.16, 0, g); } else { const lift = spring(t - gr - 0.3, 9, 4); place(sh, 7.25 + 0.05 * lift, HT + 2.75 + 0.1 * lift, 1.5); sh.rotation.z = 0.12 * (1 - lift); }
    } else if (t < T.s8) {                                        // ---- the shield knocks him off the cliff
      const run = out(T.s7b, hit, t), wind = sm(hit - 0.55, hit - 0.2, t) - sm(hit - 0.14, hit + 0.02, t) * 2.1 + spring(t - hit - 0.25, 7, 4) * 1.1, x = mixn(4.4, 1.55, run);
      place(manl, x, HT + 0.1, 1.2, 1, true); manl.walk(t * 11, 1 - sm(hit - 0.4, hit - 0.1, t), { a: [1.35 - 0.55 * wind, 0.35 + 0.5 * wind], b: [-0.6, 0.9], lean: 0.1 - 0.16 * wind, ...(t > hit - 0.25 ? { l: [0.55, 0.45], m: [-0.55, 0.15] } : {}) });
      place(sh, x - 1.15 + 0.45 * wind, HT + 2.65, 1.75); sh.scale.set(0.62, 1, 1); sh.rotation.z = 0.12 - 0.08 * wind;
      const u = t - hit, g = gauls[0]; if (u < 0) { const r = out(T.s7b - 0.1, hit - 0.1, t); route(g, HT - 3.0 + 0.9 * r); g.climb(2.2 + r * 3, 0.5, { nod: 0.05, a: [2.0, 0.4], b: [1.75, 0.7] }); }
      else { const x0 = edge(HT) - 0.95, y0 = HT - 2.1; place(g, x0 - 1.15 * (1 - Math.exp(-2.6 * u)) - 0.15 * u, y0 + 3.0 * u - 4.4 * u * u, 1.5); g.root.rotation.z = 1.5 * u; g.pose({ a: [2.6 + 0.5 * S(t * 18), 0.3], b: [2.0 - 0.5 * S(t * 18), 0.3], l: [0.8 + 0.4 * S(t * 15), 0.5], m: [0.1 - 0.4 * S(t * 15), 0.6], nod: -0.3 }); }
      geese.slice(0, 1).forEach((q) => { place(q, 3.6, HT + 0.1 + 0.2 * Math.abs(S(t * 8)), -0.9, 0.95, true); q.pose({ honk: Math.max(0, S(t * 14)), flap: 0.6 + 0.5 * S(t * 16), neckA: -0.3, step: t * 14, stride: 0.4 }); });
      if (u > 0) flyers(t, hit - 0.25, -1.6, HT + 2.2, 9, 0.8);
    } else {                                                      // ---- one falls on the next, and down they all go
      const Y = [16, 8.8, 4.5, 0.2], c2 = hit2 + 0.32, c3 = hit3 - 0.02, land = c3 + 0.42; const TT = [-1, hit2, c2, c3];
      gauls.forEach((g, k) => { if (k === 3) return; const x0 = edge(cl(Y[k] + 2.4, 0, HT)) - 0.95; const rest = [[-4.9, 0.7, 1.5], [-3.6, 1.0, 1.45], [-6.2, 1.9, -1.5], [-3.0, 0.3, 0.5]][k];
        if (k > 0 && t < TT[k]) { const seen = t > TT[k] - 0.35; route(g, Y[k] + 0.12 * S(t * 5 + k)); g.climb(t * (seen ? 0 : 4) + k, 0.6, { nod: seen ? -0.55 : -0.25 }); return; }
        let x, y, a; const E = land + [0.18, 0.05, 0.3, 0][k];
        if (k === 0 && t < hit2) { const u = cl((t - T.s8) / (hit2 - T.s8)); x = mixn(-3.9, edge(10.6) - 1.7, u); y = mixn(15.6, 11.4, u * u); a = 1.2 + 1.2 * u; }
        else { const t0 = k === 0 ? hit2 : TT[k], u = cl((t - t0) / (E - t0)), xs = k === 0 ? edge(10.6) - 1.7 : x0, ys = k === 0 ? 11.4 : Y[k]; x = mixn(xs, rest[0], Math.sqrt(u)) - 0.8 * S(u * Math.PI); y = ys + (rest[1] - ys) * u * u + (k ? 0.5 : 1.0) * S(u * Math.PI) * (1 - u); const a0 = k === 0 ? 2.4 : 0; a = mixn(a0, rest[2] + (k === 0 ? TAU : 0), u); if (u >= 1) { const b = t - E; y += Math.abs(S(b * 11)) * 0.7 * Math.exp(-5 * b); a += 0.2 * S(b * 11) * Math.exp(-4 * b); } }
        place(g, x, y, 2.0 + [0.9, 0.2, 1.7, -0.5][k]); g.root.rotation.z = a; const lv = 1 - sm(E, E + 0.5, t); g.pose({ a: [2.2 + 0.6 * S(t * 17 + k) * lv, 0.4], b: [1.4 - 0.6 * S(t * 17 + k) * lv, 0.4], l: [0.7 + 0.4 * S(t * 15 + k) * lv, 0.5], m: [0.1 - 0.4 * S(t * 15) * lv, 0.7], nod: -0.2 }); });
      dust.forEach((d, k) => { const s = t - land - 0.03 * k; if (s <= 0) return; show(d, true); const e = 1 - Math.exp(-3 * s), a = Math.PI * (k + 0.5) / 7; d.position.set(-4.6 + Math.cos(a) * (1.2 + 3.0 * e), 0.1 + S(a) * 1.8 * e, k % 2 ? 4.6 : 1); d.scale.setScalar(0.16 + 0.55 * S(cl(0.15 + s * 0.5) * Math.PI)); });
    }
  };
} else {
// =====================================================================================================================
  H.printGround(({ washes, torn, g, X, Z, ppu, rnd: r }) => { washes(['#cdb795', '#ddcdb0', '#c4ae8c']); torn([[-34, -2.6], [40, -2.6], [40, 7.5], [-34, 7.5]], '#e6d8bd'); for (let z = -2; z < 7.4; z += 1.05) for (let x = -34 + (Math.round(z) % 2) * 0.7; x < 40; x += 1.5) { g.fillStyle = P2.shade('#dcc79c', (r() - 0.5) * 0.18); g.strokeStyle = 'rgba(110,76,44,.35)'; g.lineWidth = 0.06 * ppu; g.beginPath(); g.roundRect(X(x), Z(z), 1.36 * ppu, 0.92 * ppu, 0.2 * ppu); g.fill(); g.stroke(); } }, { ppu: 16 });
  sc.add(outline([[-46, -4], [50, -4], [50, 40], [-46, 40]], (P) => { P.gradient('#3f93b8', '#8fc7d3', 0); for (let k = 0; k < 6; k++) P.layer((g) => { g.fillStyle = P2.mix('#a9d6da', '#4a9cc0', k / 5); const y = 8 + k * 4; g.beginPath(); g.moveTo(-50, 60); for (let x = -50; x < 54; x += 2) g.lineTo(x, y + 1.3 * S(x * 0.2 + k * 2)); g.lineTo(54, 60); g.fill(); }, '#74b2c6', { depth: 2.5 }); }, { p: 20, z: -22, contact: 0 }));
  const sun = outline(blob(0, 0, 2.4, 2.4, 40, 0.0), (P) => { P.gradient('#fff0b8', '#f6c95a'); }, { contact: 0 }); mount(sun, -7, 19, -20);
  const clouds = [[-10, 15, -18, 1.2], [2, 19, -19, 1.4], [9, 14.5, -18, 1.2]].map(([x, y, z, s]) => mount(cloudC('#fff6e2'), x, y, z, s));
  const hillC = outline(tall(-34, 38, (x) => 5 + 5.6 * Math.exp(-(((x - 3) / 7) ** 2)) + 0.3 * S(x)), (P) => { P.gradient('#a9b27a', '#7f9160'); P.felt(0.9); }, { z: -15, p: 22 }); sc.add(hillC);
  const tp = temple({ glow: false }); mount(tp, 3, 9.6, -15.6, 0.7);
  const cols = ['#e8cfa0', '#dcae7c', '#efd9b4', '#d99a72', '#e5c18e'], rf = ['#b9553a', '#a8492f', '#c4683f'];
  for (let k = 0; k < 9; k++) house(-19 + k * 4.7, -6.8 - (k % 2) * 1.4, { ww: 4.2, h: 3.4 + (k % 3) * 0.9, rh: 1.5, c: cols[k % 5], r: rf[k % 3], yaw: (k % 2 ? 1 : -1) * 0.05 });
  for (let k = 0; k < 6; k++) { const c = cypress('#5d7d4a', 5 + (k % 2)); c.position.x += -17 + k * 7; c.position.z = -4.9; sc.add(c); }
  // garlands across the street front: little flags on a thread
  const flags = []; for (let k = 0; k < 46; k++) { const u = k / 45, m = piece((g, i) => { g.fillStyle = i(['#6f3a86', '#e3ab35', '#c04a34'][k % 3]); D.poly(g, [[-0.26, 0.6], [0.26, 0.6], [0, 0]]); }, 0.6, 0.65, { py: 0.6, p: 50 }), g = G(-20 + u * 42, 7.4 - 1.1 * Math.abs(S(u * Math.PI * 6)), -3.6, m); sc.add(g); flags.push(g); }
  // the crowd behind the street
  const looks = [['#c04a34', '#4a2c1c'], ['#5d7fa3', '#7a4a2a'], ['#e8d9b4', '#33221a'], ['#7d8f3a', '#5a3a22'], ['#d98a3a', '#8a8078'], ['#8a5a86', '#3a2418']], crowd = [];
  for (let k = 0; k < 9; k++) { const [c, h] = looks[k % 6], m = K.man({ tunic: c, hair: h, trim: '#f0dcae', robe: k % 2 === 0, skin: ['#e2a878', '#c98a5c', '#efc096'][k % 3] }); mount(m.root, -13 + k * 2.75, 0.05, -2.6 - (k % 2) * 0.8, 0.95); if (k % 2) flip(m.root, 0.95); crowd.push(m); }
  // the litter
  const lit = G(); sc.add(lit);
  { const pole = (z) => { const p = piece((g, i) => { g.fillStyle = i('#9a6234'); D.rect(g, -4.6, 0, 9.2, 0.24, 0.1); g.fillStyle = i('#e3ab35'); D.ell(g, -4.6, 0.12, 0.2, 0.2); D.ell(g, 4.6, 0.12, 0.2, 0.2); }, 10.4, 0.7, { z }); return p; }; lit.add(pole(1.15), pole(-1.05));
    const deck = outline(P2.shape.rect(4.2, 0.5), (P) => { P.gradient('#efc25a', '#d69a2e'); for (let k = 0; k < 7; k++) P.layer((g) => { g.fillStyle = '#a34436'; g.beginPath(); g.arc(-1.8 + k * 0.6, 0.25, 0.13, 0, 7); g.fill(); }, '#a34436', { depth: 0.5 }); }, { th: 2.2 }); deck.position.set(0, 0.2, 0.05); lit.add(deck);
    const drape = piece((g, i) => { g.fillStyle = i('#6f3a86'); D.rect(g, -2.1, 0.3, 4.2, 0.7); for (let k = 0; k < 7; k++) D.ell(g, -1.8 + k * 0.6, 0.32, 0.3, 0.3); g.fillStyle = i('#e3ab35'); D.rect(g, -2.1, 0.82, 4.2, 0.16); }, 4.5, 1.1, { z: 1.3 }); drape.position.y = -0.62; lit.add(drape);
    const cush = piece((g, i) => { g.fillStyle = i('#8a4aa3'); D.rect(g, -1.45, 0, 2.9, 0.6, 0.28); g.fillStyle = i('#e3ab35'); D.ell(g, -1.45, 0.3, 0.16, 0.16); D.ell(g, 1.45, 0.3, 0.16, 0.16); }, 3.4, 0.7, { th: 1.3 }); cush.position.y = 0.7; lit.add(cush);
    for (const [x, z] of [[-1.95, 0.95], [1.95, 0.95], [-1.95, -0.85], [1.95, -0.85]]) { const p = piece((g, i) => { g.fillStyle = i('#e3ab35'); D.rect(g, -0.09, 0, 0.18, 4.6, 0.04); }, 0.4, 4.7, { z }); p.position.x = x; p.position.y = 0.6; lit.add(p); }
    const can = piece((g, i) => { g.fillStyle = i('#6f3a86'); D.poly(g, [[-2.5, 0.5], [2.5, 0.5], [1.5, 1.5], [0, 1.9], [-1.5, 1.5]]); g.fillStyle = i('#8a4aa3'); D.poly(g, [[-0.7, 0.5], [0.7, 0.5], [0.35, 1.7], [0, 1.85], [-0.35, 1.7]]); g.fillStyle = i('#e3ab35'); D.rect(g, -2.55, 0.42, 5.1, 0.24); for (let k = 0; k < 9; k++) D.poly(g, [[-2.5 + k * 0.56, 0.46], [-1.98 + k * 0.56, 0.46], [-2.24 + k * 0.56, 0.08]]); D.ell(g, 0, 1.95, 0.24, 0.24); }, 5.4, 2.3, { th: 2.1, z: 0.05, name: 'canopy' }); can.position.y = 4.95; lit.add(can); }
  const star = K.goose({ gold: true }); star.root.position.set(-0.15, 1.24, 0.25); star.root.scale.setScalar(1.0); lit.add(star.root);
  const br = [[-3.9, 1.7], [-2.95, -1.55], [3.0, 1.7], [3.95, -1.55]].map(([x, z], k) => { const m = K.man({ tunic: '#f1e4c6', trim: '#6f3a86', hat: 'wreath', hair: ['#4a2c1c', '#2f1f18', '#7a4a2a', '#4a2c1c'][k], skin: k % 2 ? '#c98a5c' : '#e2a878' }); sc.add(m.root); return { m, x, z }; });
  const dogs = [K.dog(), K.dog({ c: '#6f655c', c2: '#453d38' })]; dogs.forEach((d) => sc.add(d.root));
  const petals = Array.from({ length: 46 }, (_, k) => { const g = G(0, 0, 0, piece((q, i) => { q.fillStyle = i(['#c04a34', '#e3ab35', '#f3e2bd', '#8a4aa3'][k % 4]); D.ell(q, 0, 0.24, 0.3, 0.2, 0.4); }, 0.8, 0.5, { py: 0.16, p: 50, th: 0.03 })); sc.add(g); return g; });
  const T = { a: L[8].start - 0.15, b: L[9].start - 0.12, c: L[10].start - 0.1, end: TM.total }, gd = w(8, 'gold');
  const X = (t) => -5.6 + 1.42 * (t - T.a);
  shots = [
    [T.a, w(8, 'every') - 0.1, { x: X(T.a) + 1.2, y: 4.2, d: 40, p: 13, yaw: -7 }, { x: X(w(8, 'every')) + 0.2, y: 4.1, d: 35, p: 10, yaw: 2 }],
    [w(8, 'every') - 0.1, T.b, { x: X(w(8, 'every')) + 0.2, y: 4.8, d: 28, p: 7, yaw: 7 }, { x: X(T.b) + 0.1, y: 4.7, d: 25, p: 5, yaw: -5 }],
    [T.b, T.c, { x: 4.5, y: 4.3, d: 36, p: 11, yaw: 4 }, { x: 4.5, y: 3.8, d: 33, p: 8, yaw: -3 }],
    [T.c, T.end, { x: -5, y: 8.2, d: 33, p: 5, yaw: -5 }, { x: -5, y: 8.3, d: 31, p: 4, yaw: 3 }],
  ];
  moodAt = () => ['day', 'day', 0];
  act = (t) => {
    const lx = t < T.b ? X(t) : t < T.c ? 1.2 + 1.7 * (t - T.b) : -5, ph = t * 6, stop = t >= T.c, bob = stop ? 0.04 * S(t * 3) : 0.09 * Math.abs(S(ph));
    lit.position.set(lx, 2.9 + bob, stop ? 0.6 : t >= T.b ? -0.3 : 0.6); lit.rotation.z = stop ? 0 : 0.012 * S(ph);
    br.forEach(({ m, x, z }, k) => { m.root.position.set(lx + x, 0.05, lit.position.z + z * 0.9); m.root.scale.setScalar(0.92); if (stop) m.pose({ a: [2.3, 0.6], b: [0.1, 0.2], l: [0.08, 0.05], m: [-0.08, 0.05] }); else m.walk(ph + (k % 2) * Math.PI, 0.9, { a: [2.3, 0.55], b: [0.3 * S(ph), 0.3] }); });
    const proud = 0.16 * S(t * 2.4); star.pose({ anger: 0, neckA: 0.1 + proud, flap: t > gd - 0.15 && t < gd + 1 ? 1.1 * S(cl((t - gd + 0.15) / 1.0) * Math.PI) + 0.1 : stop ? 0.25 + 0.55 * Math.max(0, S((t - T.c) * 7)) : 0.06, honk: stop ? Math.max(0, S(t * 11)) * 0.8 : t > gd - 0.1 && t < gd + 0.5 ? 0.8 : 0, bob: 0.03 * Math.abs(S(t * 4)) });
    crowd.forEach((m, k) => m.pose({ a: [2.2 + 0.4 * S(t * 7 + k * 1.3), 0.35], b: [k % 3 ? 2.0 + 0.4 * S(t * 6.4 + k) : 0.3, 0.4], y: 0.05 + 0.1 * Math.abs(S(t * 6 + k)), nod: -0.08 }));
    flags.forEach((f, k) => (f.rotation.x = 0.25 * S(t * 3 + k * 0.5))); clouds.forEach((c, k) => (c.position.x = [-10, 2, 9][k] + 0.12 * (t - 30)));
    petals.forEach((p, k) => { const r = P2.rng(k * 31 + 7), v = 1.3 + r() * 0.9, y = 12 - ((t * v + r() * 12) % 12); p.position.set(lx - 7 + r() * 14 + 0.5 * S(t * 1.6 + k), y + 0.1, -2.3 + r() * 0.9); p.rotation.set(t * 2 + k, t * 1.3 + k, S(t * 2 + k)); p.visible = t < T.b || stop; });
    dogs.forEach((d) => (d.root.visible = t >= T.b && t < T.c));
    if (t >= T.b) { const sad = w(9, 'they') - 0.1, k = spring(t - sad, 7, 4); dogs[0].root.position.set(2.9, 0.05, 3.4); dogs[0].root.scale.set(1.25, 1.25, 1.25); dogs[0].pose({ open: true, nod: mixn(-0.32, 0.22, cl(k, 0, 1.2)), breath: 0.03 * S(t * 3) }); dogs[1].root.position.set(7.4, 0.05, 1.6); flip(dogs[1].root, 1.1); dogs[1].pose({ open: true, nod: mixn(-0.2, 0.2, cl(spring(t - w(9, 'all'), 7, 4), 0, 1.2)), breath: 0.03 * S(t * 3 + 1) }); }
  };
}

// ---- the clock: window.__T is the film time; every frame is a pure function of it ----------------------------------
const cam = new THREE.Vector3(), rad = THREE.MathUtils.degToRad;
let last = null;
const pose = (t) => { act(t); const m = moodAt(t).join(); if (m !== last) { H.mixMood(...moodAt(t)); last = m; } };
H.onStep(() => pose(window.__T ?? 0));
H.setCameraController((_, dt, { camera, target, fitShadow, lights, setFocus }) => {
  const t = window.__T ?? 0, s = shots.find((q) => t < q[1]) || shots.at(-1), k0 = sm(s[4] ?? s[0] - (s[1] - s[0]) * 0.12, s[4] ? s[4] + 1.1 : s[1] + (s[1] - s[0]) * 0.12, t), A = s[2], B = s[3], m = (q, d = 0) => mixn(A[q] ?? d, B[q] ?? d, k0);
  let d = m('d'), y = rad(m('yaw')), p = rad(m('p')); target.set(m('x'), m('y'), m('z', 0.6));
  if (window.__THUMB) { target.set(0.25, HT0 + 2.3, 0.6); d = 29; y = 0.03; p = 0.1; }
  camera.fov = 30; camera.near = 5; camera.far = 200; camera.position.set(target.x + S(y) * Math.cos(p) * d, target.y + S(p) * d, target.z + Math.cos(y) * Math.cos(p) * d); camera.lookAt(target); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  setFocus(target.x, target.y, target.z); fitShadow(lights, target);
});
H.start();
window.__seek = (t) => { window.__T = t; window.__papercraft.step(1 / 60); };
window.__shots = shots.map((s) => [s[0], s[1]]);

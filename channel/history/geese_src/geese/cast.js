// The paper cast for "The geese that saved Rome": every figure is a jointed puppet of 8-14 printed cards.
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
const D = P2.draw2;
export function castKit(H, { ppu = 90 } = {}) {
  let seed = 100;
  const G = (x = 0, y = 0, z = 0, ...kids) => { const g = new THREE.Group(); g.position.set(x, y, z); kids.forEach((k) => k && g.add(k)); return g; };
  // a card from a drawing; (px, py) = the joint in drawing units, put at the group's origin
  function piece(draw, w, h, { px = 0, py = 0, z = 0, p = ppu, th = 0.09, res = 80, contact = 0, name = '', holes = null } = {}) {
    const [pts, paint] = P2.drawnPiece(draw, { w, h, res, name });
    const m = makeCard(pts, { paint, paper: H.paper, thickness: th, edgeWidth: 0.05, pxPerUnit: p, seed: seed++, contact: { amount: contact, height: 0.4 }, folds: [], back: 'mirror', holes });
    m.position.set(-px, -py, z); return m;
  }
  const outline = (pts, paint, { th = 0.12, p = 40, contact = 0.12, z = 0, edge = 0.09, back = 'kraft', glow = false, holes = null } = {}) => {
    const m = makeCard(pts, { paint, paper: H.paper, thickness: th, edgeWidth: edge, pxPerUnit: p, seed: seed++, contact: { amount: contact, height: 1 }, back, holes }); m.position.z = z; return m; };

  // ---- the goose, facing +x -------------------------------------------------------------------------------------
  function goose({ gold = false } = {}) {
    const W = '#f7f0e0', W2 = '#ded3bd', W3 = '#c3b69d', OR = '#e8862a', OD = '#c4641c';
    const root = G(), body = G(0, 0.62, 0); root.add(body);
    const leg = () => piece((g, i) => { g.fillStyle = i(OR); D.rect(g, -0.07, 0.1, 0.15, 0.6, 0.06); D.poly(g, [[-0.14, 0], [0.42, 0], [0.34, 0.14], [0.02, 0.24], [-0.1, 0.16]]); }, 1, 0.8, { py: 0.66, p: 70 });
    const L1 = G(0.02, 0.62, 0.02, leg()), L2 = G(0.12, 0.62, -0.13, leg()); root.add(L1, L2);
    body.add(piece((g, i) => {
      g.fillStyle = i(W3); D.poly(g, [[-0.85, 0.5], [-1.55, 1.12], [-1.38, 0.72], [-1.62, 0.78], [-1.3, 0.42], [-0.7, 0.2]]);
      g.fillStyle = i(W); D.ell(g, 0, 0.56, 1.06, 0.55, 0.08); D.ell(g, 0.62, 0.72, 0.5, 0.48);
      g.fillStyle = i(W2); D.ell(g, -0.1, 0.27, 0.8, 0.2, 0.05);
      for (let k = 0; k < 6; k++) { g.fillStyle = i(W3, 'print'); D.ell(g, 0.35 - k * 0.2, 0.32 + (k % 2) * 0.09, 0.09, 0.03, 0.3); }
    }, 3.6, 1.4, { py: 0.02, z: 0.06, name: 'goose body' }));
    // neck and head: one card, hinged at the breast; the lower beak on its own rivet
    const neck = G(0.72, 0.8, 0), nk = G(0, 0, 0.0); neck.add(nk); body.add(neck);
    nk.add(piece((g, i) => {
      g.fillStyle = i(W); P2.fillLimb(g, 0, 0.28, 0.42, 0.8, 0.2, 1.45, 0.5, 0.34); D.ell(g, 0.3, 1.58, 0.34, 0.28, 0.1);
      g.fillStyle = i(OR); D.poly(g, [[0.5, 1.76], [0.68, 1.72], [1.12, 1.55], [1.1, 1.48], [0.54, 1.45]]);
      g.fillStyle = i(OD, 'print'); D.ell(g, 0.82, 1.61, 0.05, 0.02, -0.3);
      if (gold) { g.fillStyle = i('#e3ab35'); D.poly(g, [[-0.16, 0.5], [0.52, 0.36], [0.56, 0.54], [-0.1, 0.7]]); g.fillStyle = i('#6f3a86'); D.ell(g, 0.42, 0.38, 0.12, 0.12); }
      g.fillStyle = i('#fffdf6', 'print'); D.ell(g, 0.4, 1.64, 0.115, 0.115); g.fillStyle = i('#1d1410', 'print'); D.ell(g, 0.44, 1.635, 0.066, 0.075);
    }, 2.9, 2.1, { z: 0, py: 0, name: 'goose neck' }));
    const brow = G(0.4, 1.8, 0.09, piece((g, i) => { g.fillStyle = i('#2a1a12'); D.poly(g, [[-0.2, 0.1], [0.2, 0], [0.2, 0.09], [-0.18, 0.2]]); }, 0.6, 0.3, { p: 120, py: 0.08 })); nk.add(brow);
    const jaw = G(0.54, 1.48, -0.05, piece((g, i) => { g.fillStyle = i(OD); D.poly(g, [[0, 0.02], [0.5, 0.14], [0.06, 0.2], [-0.12, 0.2], [-0.12, 0.05]]); }, 1.2, 0.3, { py: 0.17, p: 120 })); nk.add(jaw);
    const wing = (c1, c2) => piece((g, i) => {
      g.fillStyle = i(c2); for (let k = 0; k < 5; k++) D.ell(g, -0.95 - k * 0.1, 0.24 + k * 0.13, 0.72 - k * 0.04, 0.13, -0.1 - k * 0.06 + 0.12);
      g.fillStyle = i(c1); for (let k = 0; k < 4; k++) D.ell(g, -0.6 - k * 0.05, 0.34 + k * 0.13, 0.5, 0.13, 0.02 - k * 0.04);
      g.fillStyle = i(c1); D.ell(g, -0.22, 0.56, 0.44, 0.3, 0.1);
    }, 4, 1.2, { px: 0, py: 0.62, p: 80, name: 'wing' });
    const wA = G(0.42, 0.78, 0.2, wing(W, W2)), wB = G(0.42, 0.8, -0.16, wing(W2, W3)); body.add(wA, wB);
    const o = { root, body, neck, nk, jaw, brow, wA, wB, L1, L2,
      // honk 0..1 opens the beak, flap: wing angle, neckA: neck angle, step: leg phase, anger 0..1
      pose({ honk = 0, flap = 0, flapB = flap * 0.9, neckA = 0, step = 0, stride = 0, bob = 0, lean = 0, anger = 1, asleep = 0 } = {}) {
        jaw.rotation.z = -0.75 * honk; nk.rotation.z = neckA + 0.12 * honk; wA.rotation.z = -flap; wB.rotation.z = -flapB;
        wA.rotation.x = Math.min(0.5, flap * 0.35); wB.rotation.x = -Math.min(0.5, flapB * 0.35);
        L1.rotation.z = Math.sin(step) * stride; L2.rotation.z = -Math.sin(step) * stride; body.position.y = 0.62 + bob; body.rotation.z = lean;
        brow.visible = anger > 0; brow.rotation.z = -0.25 * anger; return o; } };
    return o.pose();
  }

  // ---- people, facing +x: 4.2 units tall ------------------------------------------------------------------------
  function man({ tunic = '#b5412e', trim = '#e3ab35', skin = '#e2a878', hair = '#4a2c1c', sleeve = null, legs = null, boot = '#5a3522', hat = null, hatC = '#c08a3e', beard = null, cape = null, plaid = false, belt = '#4a2a18', robe = false } = {}) {
    const sk2 = P2.shade(skin, -0.16), sl = sleeve || tunic, lg = legs || skin;
    const root = G(), hip = G(0, 1.55, 0); root.add(hip);
    const seg = (c, L, w0, w1, extra) => piece((g, i) => { g.fillStyle = i(c); P2.fillLimb(g, 0, L + 0.12, 0, L * 0.6, 0, 0.2, w0, w1); extra?.(g, i, L); }, 1.4, L + 0.4, { py: L + 0.12, p: 80 });
    const check = (g, i, L) => { if (!plaid) return; g.fillStyle = i('rgba(240,205,120,0.55)', 'print'); for (let k = 0; k < 4; k++) D.rect(g, -0.2, 0.25 + k * 0.2, 0.4, 0.05); D.rect(g, -0.03, 0.2, 0.05, L - 0.1); };
    const legF = () => { const th = G(), kn = G(0, -0.76, 0.0); th.add(seg(lg, 0.78, 0.46, 0.38, check)); kn.add(piece((g, i) => { g.fillStyle = i(lg); P2.fillLimb(g, 0, 0.9, 0, 0.6, 0, 0.24, 0.38, 0.28); if (plaid) check(g, i, 0.7);
      g.fillStyle = i(boot); D.rect(g, -0.18, 0.06, 0.36, 0.36, 0.08); D.poly(g, [[-0.18, 0], [0.42, 0], [0.42, 0.12], [0.16, 0.26], [-0.18, 0.26]]); }, 1.2, 1.1, { py: 0.86, p: 80, z: 0.05 })); th.add(kn); return { th, kn }; };
    const lA = legF(), lB = legF(); lA.th.position.set(0.05, 0.05, 0.04); lB.th.position.set(-0.05, 0.05, -0.14); hip.add(lA.th, lB.th);
    const chest = G(0, 0, 0.14); hip.add(chest);
    if (cape) chest.add(piece((g, i) => { g.fillStyle = i(cape); D.poly(g, [[-0.1, 2.05], [-0.5, 1.9], [-0.95, 0.2], [-0.5, 0], [0.1, 0.25], [0.3, 1.9]]); g.fillStyle = i(P2.shade(cape, -0.18), 'print'); D.poly(g, [[-0.4, 1.7], [-0.72, 0.2], [-0.62, 0.15], [-0.3, 1.7]]); }, 2.4, 2.2, { py: 0.55, z: -0.36, p: 60 }));
    chest.add(piece((g, i) => {
      g.fillStyle = i(tunic); if (robe) D.poly(g, [[-0.72, -0.0], [0.74, 0], [0.5, 1.6], [0.3, 2.2], [-0.32, 2.2], [-0.5, 1.6]]); else D.poly(g, [[-0.66, 0], [0.68, 0], [0.5, 1.1], [0.46, 1.9], [0.26, 2.12], [-0.28, 2.12], [-0.46, 1.9], [-0.46, 1.1]]);
      g.fillStyle = i(trim); D.poly(g, [[-0.66, 0], [0.68, 0], [0.655, 0.14], [-0.645, 0.14]]);
      if (plaid) { g.fillStyle = i('rgba(236,200,120,0.4)', 'print'); for (let k = 0; k < 4; k++) D.rect(g, -0.44 + k * 0.26, 0.16, 0.06, 1.8); for (let k = 0; k < 4; k++) D.rect(g, -0.55, 0.45 + k * 0.42, 1.12, 0.05); }
      else { g.fillStyle = i(P2.shade(tunic, -0.2), 'print'); for (let k = 0; k < 4; k++) D.poly(g, [[-0.4 + k * 0.27, 0.16], [-0.35 + k * 0.27, 0.16], [-0.24 + k * 0.17, 0.75], [-0.27 + k * 0.17, 0.75]]); }
      g.fillStyle = i(belt); D.rect(g, -0.52, 0.8, 1.05, 0.2, 0.04); g.fillStyle = i(trim); D.rect(g, 0.12, 0.79, 0.24, 0.22, 0.04);
    }, 2, 2.3, { py: 0.5, name: 'tunic' }));
    const head = G(0.02, 1.58, 0.02); chest.add(head);
    const face = (shut) => piece((g, i) => {
      g.fillStyle = i(sk2); D.rect(g, -0.17, 0, 0.36, 0.5, 0.05);
      g.fillStyle = i(hair); D.ell(g, -0.12, 0.92, 0.56, 0.6);
      g.fillStyle = i(skin); D.ell(g, 0.08, 0.8, 0.5, 0.55); D.poly(g, [[0.5, 0.98], [0.76, 0.72], [0.52, 0.66]]);
      g.fillStyle = i(hair); D.poly(g, [[-0.6, 1.0], [-0.5, 1.4], [0, 1.56], [0.44, 1.4], [0.56, 1.14], [0.1, 1.24], [-0.2, 1.06], [-0.26, 0.7], [-0.52, 0.66]]);
      g.fillStyle = i(sk2); D.ell(g, -0.2, 0.8, 0.1, 0.14);
      if (beard) { g.fillStyle = i(beard); if (beard === hair) D.poly(g, [[-0.24, 0.74], [-0.02, 0.56], [0.3, 0.58], [0.58, 0.6], [0.5, 0.26], [0.2, 0.1], [-0.12, 0.3]]); D.poly(g, [[0.2, 0.6], [0.66, 0.66], [0.74, 0.32], [0.6, 0.28], [0.5, 0.5], [0.3, 0.46], [0.2, 0.2], [0.06, 0.26]]); }
      else { g.fillStyle = i('#7a3324', 'print'); D.ell(g, 0.36, 0.48, 0.13, shut ? 0.05 : 0.035, 0.08); }
      if (shut) { g.fillStyle = i('#3a2016', 'print'); D.rect(g, 0.2, 0.82, 0.24, 0.045, 0.02); }
      else { g.fillStyle = i('#fffdf6', 'print'); D.ell(g, 0.32, 0.88, 0.115, 0.13); g.fillStyle = i('#1d1410', 'print'); D.ell(g, 0.36, 0.87, 0.062, 0.078); }
      g.fillStyle = i(P2.shade(hair, -0.2), 'print'); D.poly(g, shut ? [[0.16, 1.04], [0.48, 1.04], [0.48, 1.1], [0.16, 1.1]] : [[0.16, 1.1], [0.5, 1.03], [0.5, 1.1], [0.16, 1.18]]);
      if (hat === 'gaul') { g.fillStyle = i(hatC); D.poly(g, [[-0.64, 1.12], [-0.46, 1.56], [-0.06, 1.84], [0.34, 1.6], [0.58, 1.18]]); D.ell(g, -0.05, 1.9, 0.1, 0.13); g.fillStyle = i(P2.shade(hatC, -0.2)); D.poly(g, [[-0.68, 1.02], [0.62, 1.12], [0.62, 1.26], [-0.68, 1.18]]); }
      if (hat === 'roman') { g.fillStyle = i('#b5342a'); D.poly(g, [[-0.86, 1.3], [-0.7, 1.95], [-0.1, 2.24], [0.44, 2.06], [0.3, 1.8], [-0.1, 1.86], [-0.5, 1.5], [-0.62, 1.1]]); g.fillStyle = i(hatC); D.poly(g, [[-0.64, 0.8], [-0.62, 1.3], [-0.3, 1.72], [0.12, 1.78], [0.46, 1.56], [0.6, 1.14], [0.1, 1.18], [-0.14, 1.04], [-0.18, 0.6], [-0.42, 0.56]]); g.fillStyle = i(P2.shade(hatC, 0.25), 'print'); D.poly(g, [[-0.5, 1.2], [0.56, 1.26], [0.54, 1.34], [-0.48, 1.28]]); }
      if (hat === 'wreath') { g.fillStyle = i('#7d8f3a'); for (let k = 0; k < 7; k++) D.ell(g, -0.5 + k * 0.17, 1.2 + Math.sin(k / 6 * 3.1) * 0.12, 0.15, 0.07, 0.6 - k * 0.1); }
    }, 2.4, 2.4, { p: 105, name: 'head' });
    const awake = face(false), shut = face(true); shut.visible = false; head.add(awake, shut);
    const arm = (z) => { const up = G(0.02, 1.36, z), el = G(0, -0.66, 0.05); up.add(seg(sl, 0.66, 0.42, 0.34)); el.add(piece((g, i) => { g.fillStyle = i(skin); P2.fillLimb(g, 0, 0.86, 0, 0.5, 0, 0.22, 0.3, 0.24); D.ell(g, 0.02, 0.17, 0.17, 0.17); g.fillStyle = i(trim); D.rect(g, -0.15, 0.3, 0.3, 0.12, 0.03); }, 0.8, 1, { py: 0.82, p: 80 })); up.add(el); const hand = G(0.02, -0.66, 0.08); el.add(hand); chest.add(up); return { up, el, hand }; };
    const aA = arm(0.24), aB = arm(-0.3); aB.up.position.x = 0.08;
    const o = { root, hip, chest, head, aA, aB, lA, lB,
      pose({ a = [0.15, 0.25], b = [-0.1, 0.25], l = [0, 0], m = [0, 0], lean = 0, nod = 0, y = 0, shut: s = false } = {}) {
        aA.up.rotation.z = a[0]; aA.el.rotation.z = a[1]; aB.up.rotation.z = b[0]; aB.el.rotation.z = b[1];
        lA.th.rotation.z = l[0]; lA.kn.rotation.z = -l[1]; lB.th.rotation.z = m[0]; lB.kn.rotation.z = -m[1];
        chest.rotation.z = -lean; head.rotation.z = -nod; hip.position.y = 1.55 + y; awake.visible = !s; shut.visible = s; return o; },
      walk(ph, k = 1, more = {}) { const s = Math.sin(ph); return o.pose({ l: [0.5 * s * k, 0.55 * k * Math.max(0, Math.cos(ph))], m: [-0.5 * s * k, 0.55 * k * Math.max(0, -Math.cos(ph))], a: [-0.45 * s * k, 0.35], b: [0.45 * s * k, 0.35], y: Math.abs(Math.cos(ph)) * 0.07 * k - 0.05, lean: 0.06, ...more }); },
      climb(ph, k = 1, more = {}) { const s = Math.sin(ph); return o.pose({ a: [2.35 + 0.45 * s * k, 0.35 - 0.3 * s * k], b: [2.35 - 0.45 * s * k, 0.35 + 0.3 * s * k], l: [0.75 - 0.4 * s * k, 1.15 - 0.4 * s * k], m: [0.75 + 0.4 * s * k, 1.15 + 0.4 * s * k], lean: 0.12, nod: -0.25, ...more }); } };
    return o.pose();
  }
  const spear = (L = 5) => piece((g, i) => { g.fillStyle = i('#8a5a34'); D.rect(g, -0.06, 0, 0.12, L - 0.5, 0.03); g.fillStyle = i('#b9c0c4'); D.poly(g, [[-0.17, L - 0.62], [0, L], [0.17, L - 0.62], [0, L - 0.8]]); }, 0.6, L + 0.1, { py: 1.7, p: 60, name: 'spear' });
  const shield = () => piece((g, i) => { g.fillStyle = i('#d9a23a'); D.ell(g, 0, 1.3, 0.86, 1.28); g.fillStyle = i('#b5342a'); D.ell(g, 0, 1.3, 0.74, 1.15); g.fillStyle = i('#e9bd55'); for (let k = 0; k < 4; k++) D.poly(g, [[-0.07, 1.3], [0.07, 1.3], [0.16 * (k < 2 ? 1 : 0.6), k % 2 ? 2.28 : 0.32], [-0.16 * (k < 2 ? 1 : 0.6), k % 2 ? 2.28 : 0.32]]);
    D.poly(g, [[-0.62, 1.22], [0.62, 1.22], [0.62, 1.38], [-0.62, 1.38]]); g.fillStyle = i('#f2d27a'); D.ell(g, 0, 1.3, 0.3, 0.3); g.fillStyle = i('#c98f2c', 'print'); D.ell(g, 0, 1.3, 0.13, 0.13); }, 2, 2.7, { py: 1.3, p: 90, th: 0.14, name: 'shield' });

  // ---- the dog, lying down, facing +x ---------------------------------------------------------------------------
  function dog({ c = '#a8693a', c2 = '#7c4726' } = {}) {
    const root = G(), body = G(); root.add(body);
    body.add(piece((g, i) => { g.fillStyle = i(c2); P2.fillLimb(g, -1.1, 0.35, -1.9, 0.12, -2.05, 0.62, 0.26, 0.12); g.fillStyle = i(c); D.ell(g, 0, 0.55, 1.35, 0.55); D.ell(g, -0.75, 0.6, 0.68, 0.6); g.fillStyle = i(c2); D.ell(g, -0.6, 0.28, 0.6, 0.27); g.fillStyle = i('#e9cfa4'); D.ell(g, 0.5, 0.25, 0.7, 0.2); }, 4.6, 1.4, { name: 'dog body', contact: 0.1 }));
    const paws = piece((g, i) => { g.fillStyle = i(c); D.rect(g, 0.6, 0, 1.5, 0.28, 0.13); }, 4.4, 0.4, { z: 0.14 }); body.add(paws);
    const head = G(1.05, 0.62, 0.22); root.add(head);
    const mk = (open) => piece((g, i) => { g.fillStyle = i(c); D.ell(g, 0.1, 0.5, 0.52, 0.45); D.rect(g, 0.3, 0.16, 0.86, 0.42, 0.18); g.fillStyle = i('#e9cfa4'); D.rect(g, 0.44, 0.14, 0.7, 0.2, 0.09); g.fillStyle = i('#1d1410', 'print'); D.ell(g, 1.1, 0.5, 0.11, 0.09); D.rect(g, 0.62, 0.27, 0.46, 0.035);
      if (open) { g.fillStyle = i('#fffdf6', 'print'); D.ell(g, 0.36, 0.64, 0.12, 0.12); g.fillStyle = i('#1d1410', 'print'); D.ell(g, 0.39, 0.61, 0.075, 0.08); g.fillStyle = i(c2, 'print'); D.poly(g, [[0.2, 0.74], [0.5, 0.84], [0.5, 0.92], [0.2, 0.83]]); } else { g.fillStyle = i('#2a170e', 'print'); D.rect(g, 0.24, 0.6, 0.26, 0.045); }
      g.fillStyle = i(c2); D.ell(g, -0.16, 0.42, 0.2, 0.42, -0.15); }, 2.6, 1.1, { px: 0, py: 0.3, p: 100, name: 'dog head' });
    const A = mk(true), B = mk(false); head.add(A, B);
    const o = { root, body, head, pose({ open = false, nod = 0, breath = 0 } = {}) { A.visible = open; B.visible = !open; head.rotation.z = -nod; body.scale.y = 1 + breath; head.position.y = 0.36 + breath * 0.4; return o; } };
    return o.pose();
  }
  const feather = (c = '#f7f0e0') => piece((g, i) => { g.fillStyle = i(c); D.ell(g, 0, 0.42, 0.13, 0.4); g.fillStyle = i('#b9ab90', 'print'); D.rect(g, -0.015, 0.02, 0.03, 0.75); }, 0.4, 0.9, { py: 0.4, p: 60, th: 0.03 });
  return { G, piece, outline, goose, man, spear, shield, dog, feather, D };
}

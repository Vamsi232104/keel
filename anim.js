'use strict';
/* Keel - moving figures, drawn in code so they work offline.
   Each entry in ANIM takes the time in seconds and returns { svg, say }.
   Drawing space is 200 x 200, floor at y = 178. Aqua marks the muscles or parts that work. */

const C = { near: '#EAF2F8', far: '#62799A', aqua: '#4FD8C4', aquaFar: '#2A7F78', line: '#263A55', metal: '#9DB0C2' };
const LEN = { thigh: 36, shin: 36, torso: 45, arm: 23, fore: 21 };

const seg = (a, b, w, c) => `<path d="M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}" stroke="${c}" stroke-width="${w}"/>`;
const dot = (p, r, c) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r}" fill="${c}" stroke="none"/>`;
const at = (p, len, deg) => ({ x: p.x + len * Math.sin(deg * Math.PI / 180), y: p.y + len * Math.cos(deg * Math.PI / 180) }); /* 0 = down, + = forward */
const mix = (a, b, k) => a + (b - a) * k;
const ease = k => k * k * (3 - 2 * k);

/* Middle joint of a two-part limb; side +1 bends it forward (knee), -1 backward (elbow). */
function joint(a, b, l1, l2, side) {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.min(Math.hypot(dx, dy), l1 + l2 - .01) || .01;
  const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d), out = Math.sqrt(Math.max(0, l1 * l1 - along * along));
  const ux = dx / d, uy = dy / d;
  return { x: a.x + ux * along + uy * out * side, y: a.y + uy * along - ux * out * side };
}
function legSide(hip, ankle, footDeg, thighC, shinC) {
  const knee = joint(hip, ankle, LEN.thigh, LEN.shin, 1);
  const toe = at(ankle, 14, 90 + footDeg);
  return seg(knee, ankle, 9.5, shinC) + seg(ankle, toe, 7, shinC) + seg(hip, knee, 13, thighC);
}
function bodySide(hip, lean) {
  const neck = at(hip, LEN.torso, 180 - lean), head = at(neck, 18, 180 - lean * .6);
  return { neck, shoulder: at(neck, 5, -lean), svg: seg(hip, at(neck, 6, -lean), 17, C.near) + seg(neck, head, 7, C.near) + dot(head, 11, C.near) };
}
const floor = `<path d="M34 182H166" stroke="${C.line}" stroke-width="4"/>`;

/* Slow down, short pause, up, short pause. Returns depth 0..1 and what is happening. */
function lift(t, down = 2.4, hold = .5, up = 1.3, rest = .6) {
  const T = t % (down + hold + up + rest);
  if (T < down) return { k: ease(T / down), say: 'Down slowly' };
  if (T < down + hold) return { k: 1, say: 'Hold' };
  if (T < down + hold + up) return { k: 1 - ease((T - down - hold) / up), say: 'Push up' };
  return { k: 0, say: 'Stand tall' };
}
function squat(t, goblet) {
  const m = lift(t), ankle = { x: 94, y: 174 };
  const hip = { x: mix(94, 76, m.k), y: mix(102.5, 141, m.k) }, b = bodySide(hip, mix(3, goblet ? 22 : 33, m.k));
  const far = { x: ankle.x + 5, y: ankle.y - 2 };
  let arms;
  if (goblet) {
    const lean = mix(3, 22, m.k), hand = at(at(b.shoulder, 11, -lean), 17, 90 - lean), el = joint(b.shoulder, hand, LEN.arm, LEN.fore, -1);
    const top = { x: hand.x + 1, y: hand.y - 7 }, low = { x: hand.x + 1, y: hand.y + 17 };
    arms = seg(top, low, 5, C.metal) + seg({ x: top.x - 6, y: top.y }, { x: top.x + 6, y: top.y }, 9, C.metal) + seg({ x: low.x - 6, y: low.y }, { x: low.x + 6, y: low.y }, 9, C.metal)
      + seg(b.shoulder, el, 11.5, '#0B1420') + seg(b.shoulder, el, 8, C.near) + seg(el, hand, 7, C.near);
  } else {
    const hand = at(b.shoulder, LEN.arm + LEN.fore - 1, mix(8, 88, m.k)), el = joint(b.shoulder, hand, LEN.arm, LEN.fore, -1);
    arms = seg(b.shoulder, el, 11.5, '#0B1420') + seg(b.shoulder, el, 8, C.near) + seg(el, hand, 7, C.near);
  }
  return { say: m.say, svg: floor + legSide({ x: hip.x + 4, y: hip.y - 1 }, far, 0, C.aquaFar, C.far) + b.svg + legSide(hip, ankle, 0, C.aqua, C.near) + arms };
}

const ANIM = {
  walk(t) {
    const cycle = 1.15, p = (t / cycle) % 1, reach = 21, ground = 163;
    const foot = q => {
      q = (q + 1) % 1;
      if (q < .6) { const k = q / .6; return { x: 98 + mix(reach, -reach, k), y: ground, deg: k < .12 ? mix(14, 0, k / .12) : k > .8 ? mix(0, -24, (k - .8) / .2) : 0 }; }
      const k = (q - .6) / .4;
      return { x: 98 + mix(-reach, reach, ease(k)), y: ground - 11 * Math.sin(Math.PI * k), deg: mix(-24, 14, k) };
    };
    const hip = { x: 98, y: 94.5 - 1.6 * Math.cos(p * 4 * Math.PI + .6) }, b = bodySide(hip, 4);
    const arm = (dir, c) => {
      const s = dir * 26 * Math.cos(p * 2 * Math.PI), el = at(b.shoulder, LEN.arm, s - 4), hand = at(el, LEN.fore, s + 34);
      return (c === C.near ? seg(b.shoulder, el, 11.5, '#0B1420') : '') + seg(b.shoulder, el, 8, c) + seg(el, hand, 7, c);
    };
    const f1 = foot(p), f2 = foot(p + .5), speed = 2 * reach / (.6 * cycle), off = (t * speed) % 18;
    const mill = `<path d="M150 172L160 92M146 92H164" stroke="${C.metal}" stroke-width="6"/><rect x="36" y="168" width="124" height="13" rx="6.5" fill="${C.line}" stroke="none"/>
      <path d="M44 171.500H152" stroke="${C.aqua}" stroke-width="2.500" stroke-dasharray="9 9" stroke-dashoffset="${off.toFixed(1)}" stroke-linecap="butt"/>`;
    return { say: 'Brisk and relaxed', svg: mill + arm(1, C.far) + legSide(hip, f2, f2.deg, C.aquaFar, C.far) + b.svg + legSide(hip, f1, f1.deg, C.aqua, C.near) + arm(-1, C.near) };
  },
  arms(t) {
    /* Seen slightly from the side and above, so the circles read as circles. */
    const turn = 1.5, each = 4, n = t / turn, forward = Math.floor(n / each) % 2 === 0, a = (forward ? 1 : -1) * n * 2 * Math.PI;
    const yaw = 30 * Math.PI / 180, R = 19, L = 47;
    const put = (x, y, z) => ({ x: 100 + x * Math.cos(yaw) + z * Math.sin(yaw), y: y + z * .18 });
    const hand = (side, ang) => put(side * (17 + L), 68 - R * Math.cos(ang), R * Math.sin(ang));
    const ring = side => {
      let d = '';
      for (let i = 0; i <= 24; i++) { const p = hand(side, i / 24 * 2 * Math.PI); d += (i ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1); }
      let trail = '';
      for (let i = 0; i < 9; i++) { const u = a - (forward ? 1 : -1) * i * .16; trail += `<g opacity="${(1 - i / 9).toFixed(2)}">${seg(hand(side, u), hand(side, u - (forward ? 1 : -1) * .16), 4, C.aqua)}</g>`; }
      return `<path d="${d}Z" stroke="${C.line}" stroke-width="3"/>` + trail;
    };
    const arm = side => { const s = put(side * 15, 68, 0), h = hand(side, a); return seg(s, h, 8, C.near) + dot(h, 5.500, C.aqua); };
    const leg = side => seg(put(side * 8, 116, 0), put(side * 12, 174, 0), 11, C.near) + seg(put(side * 12, 175, 0), put(side * 13, 177, 9), 7, C.near);
    const trunk = `<path d="M${put(-14, 69, 0).x} 69L${put(14, 69, 0).x} 69L${put(8, 112, 0).x} 112L${put(-8, 112, 0).x} 112Z" fill="${C.near}" stroke="${C.near}" stroke-width="10"/>`;
    return { say: forward ? 'Circles forward' : 'Circles backward', svg: floor + ring(-1) + ring(1) + leg(-1) + leg(1) + trunk + seg({ x: 100, y: 66 }, { x: 100, y: 46 }, 7, C.near) + dot({ x: 101, y: 42 }, 11.500, C.near) + arm(-1) + arm(1) };
  },
  squat: t => squat(t, false),
  goblet: t => squat(t, true)
};

/* ---------- exercise helpers ---------- */
/* Steps through [words, seconds, from, to]; gives position k (0..1) and the words to show. */
function tempo(t, steps) {
  let T = t % steps.reduce((n, s) => n + s[1], 0);
  for (const [say, secs, a, b] of steps) { if (T < secs) return { say, k: mix(a, b, ease(T / secs)) }; T -= secs; }
  return { say: steps[0][0], k: steps[0][2] };
}
const BG = '#0B1420';
const armNear = (s, e, h, upper = C.near) => seg(s, e, 11.5, BG) + seg(e, h, 10, BG) + seg(s, e, 8, upper) + seg(e, h, 7, C.near);
const armFar = (s, e, h, upper = C.far) => seg(s, e, 8, upper) + seg(e, h, 7, C.far);
const move = (p, x, y) => ({ x: p.x + x, y: p.y + y });
/* A dumbbell seen from its end, and one seen from the side at an angle. */
const disc = (p, far) => dot(p, 8.5, far ? C.far : C.metal) + dot(p, 3, BG);
function bell(p, deg, far) {
  const c = far ? C.far : C.metal, a = at(p, 10, deg), b = at(p, -10, deg);
  const plate = q => seg(at(q, 5, deg + 90), at(q, -5, deg + 90), 7, c);
  return seg(a, b, 4, c) + plate(a) + plate(b);
}
const pad = (x1, y1, x2, y2) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${C.metal}" stroke-width="7"/>`;
const post = d => `<path d="${d}" stroke="${C.line}" stroke-width="5"/>`;
const ground = (a, b) => `<path d="M${a} 182H${b}" stroke="${C.line}" stroke-width="4"/>`;
const cable = (a, b) => seg(a, b, 1.8, C.metal);
const DOWN = (a, b, c, d) => [[a, 2.4, 0, 1], [b, .5, 1, 1], [c, 1.3, 1, 0], [d, .6, 0, 0]];
const PULL = (a, b, c, d) => [[a, 1.3, 0, 1], [b, .6, 1, 1], [c, 2.4, 1, 0], [d, .5, 0, 0]];

/* Pressing arm: the elbow swings from below the hand to straight; the forearm stays upright. */
function pressArms(s, k, low, out) {
  const deg = k * low * Math.PI / 180, e = { x: s.x + out * Math.sin(deg), y: s.y - LEN.arm * Math.cos(deg) }, h = move(e, 0, -LEN.fore);
  const f = p => move(p, 5, -2);
  return { far: disc(f(h), true) + armFar(f(s), f(e), f(h), C.aquaFar), near: armNear(s, e, h, C.aqua) + disc(h) };
}

Object.assign(ANIM, {
  bench(t) {
    const m = tempo(t, DOWN('Lower slowly', 'Hold', 'Press up', 'Arms straight')), hip = { x: 114, y: 116 }, s = { x: 72, y: 114 }, a = pressArms(s, m.k, 102, 17);
    return { say: m.say, box: '28 50 138 138', svg: ground(34, 156) + post('M56 134V180M112 134V180') + pad(38, 129, 122, 129) + legSide(move(hip, 3, -1), { x: 146, y: 174 }, 0, C.far, C.far) + a.far
      + dot({ x: 50, y: 113 }, 11, C.near) + seg({ x: 58, y: 115 }, s, 7, C.near) + seg(s, hip, 17, C.near) + seg(move(s, 2, -1), move(s, 14, 0), 16, C.aqua) + legSide(hip, { x: 141, y: 175 }, 0, C.near, C.near) + a.near };
  },
  incline(t) {
    const m = tempo(t, DOWN('Lower slowly', 'Hold', 'Press up', 'Arms straight')), hip = { x: 100, y: 130 }, s = { x: 68, y: 102 }, a = pressArms(s, m.k, 112, 16);
    return { say: m.say, box: '28 40 134 148', svg: ground(34, 156) + post('M66 122L84 180M108 146V180') + pad(94, 142, 120, 142) + pad(88, 136, 48, 101) + legSide(move(hip, 3, -1), { x: 139, y: 174 }, 0, C.far, C.far) + a.far
      + dot({ x: 51, y: 87 }, 11, C.near) + seg({ x: 57, y: 92 }, s, 7, C.near) + seg(s, hip, 17, C.near) + seg(move(s, 2, 1), move(s, 11, 9), 16, C.aqua) + legSide(hip, { x: 134, y: 175 }, 0, C.near, C.near) + a.near };
  },
  seated(t) {
    const m = tempo(t, [['Press up', 1.4, 1, 0], ['Arms straight', .5, 0, 0], ['Lower slowly', 2.4, 0, 1], ['Ear height', .5, 1, 1]]), hip = { x: 88, y: 132 }, b = bodySide(hip, -2), a = pressArms(move(b.shoulder, 1, 0), m.k, 118, 17);
    return { say: m.say, box: '34 30 124 158', svg: ground(48, 146) + post('M76 146V180M104 146V180') + pad(74, 145, 112, 145) + pad(74, 140, 71, 84) + legSide(move(hip, 4, -1), { x: 126, y: 174 }, 0, C.far, C.far) + a.far + b.svg + legSide(hip, { x: 121, y: 175 }, 0, C.near, C.near)
      + dot(b.shoulder, 7.5, C.aqua) + a.near };
  },
  row(t) {
    const m = tempo(t, PULL('Pull to your hip', 'Squeeze', 'Lower slowly', 'Full stretch')), hip = { x: 72, y: 105 }, s = { x: 117, y: 97 };
    const e = at(s, LEN.arm, m.k * -114), h = at(e, LEN.fore, m.k * 6);
    return { say: m.say, box: '28 72 134 116', svg: ground(34, 156) + post('M52 140V180M130 140V180') + pad(42, 137, 142, 137) + seg(move(s, 2, 3), { x: 128, y: 130 }, 8, C.far) + seg(move(hip, 5, 0), { x: 82, y: 128 }, 12, C.far) + seg({ x: 82, y: 128 }, { x: 48, y: 129 }, 9, C.far)
      + seg(s, { x: 136, y: 91 }, 7, C.near) + dot({ x: 139, y: 90 }, 11, C.near) + seg(hip, s, 17, C.near) + seg(move(s, -26, 5), move(s, -8, 2), 16, C.aqua) + legSide(hip, { x: 66, y: 174 }, 0, C.near, C.near) + armNear(s, e, h) + bell(h, 90) };
  },
  lateral(t) {
    const m = tempo(t, [['Raise to the sides', 1.4, 0, 1], ['Shoulder height', .5, 1, 1], ['Lower slowly', 3, 1, 0], ['Arms down', .4, 0, 0]]);
    const arm = d => { const s = { x: 100 + d * 16, y: 69 }, e = at(s, LEN.arm, d * mix(8, 87, m.k)), h = at(e, LEN.fore, d * mix(4, 94, m.k)); return armNear(s, e, h) + dot(s, 8, C.aqua) + seg(s, at(s, 9, d * mix(8, 87, m.k)), 9, C.aqua) + disc(h); };
    const leg = d => seg({ x: 100 + d * 7, y: 116 }, { x: 100 + d * 10, y: 174 }, 11, C.near) + seg({ x: 100 + d * 10, y: 176 }, { x: 100 + d * 13, y: 177 }, 8, C.near);
    return { say: m.say, box: '26 24 148 164', svg: ground(52, 148) + leg(-1) + leg(1) + `<path d="M87 69H113L107 112H93Z" fill="${C.near}" stroke="${C.near}" stroke-width="10"/>` + seg({ x: 100, y: 66 }, { x: 100, y: 46 }, 7, C.near) + dot({ x: 100, y: 42 }, 11.5, C.near) + arm(-1) + arm(1) };
  },
  pushdown(t) {
    const m = tempo(t, PULL('Push down', 'Squeeze', 'Let it rise slowly', 'Elbows still')), hip = { x: 84, y: 102.5 }, b = bodySide(hip, 7), s = b.shoulder;
    const e = at(s, LEN.arm, 0), h = at(e, LEN.fore, mix(118, 8, m.k)), p = { x: 122, y: 34 }, d = Math.hypot(p.x - h.x, p.y - h.y), knot = { x: h.x + (p.x - h.x) * 13 / d, y: h.y + (p.y - h.y) * 13 / d };
    return { say: m.say, box: '40 20 122 168', svg: ground(52, 156) + post('M146 180V28H122') + dot(p, 6, C.metal) + dot(p, 2, BG) + legSide(move(hip, 4, -1), { x: 90, y: 172 }, 0, C.far, C.far) + b.svg + legSide(hip, { x: 84, y: 174 }, 0, C.near, C.near) + cable(p, knot) + armNear(s, e, h, C.aqua) + seg(knot, h, 4, C.metal) + dot(h, 4.5, C.near) };
  },
  rdl(t) {
    const m = tempo(t, DOWN('Hips back slowly', 'Feel the stretch', 'Stand up', 'Squeeze glutes')), hip = { x: mix(94, 70, m.k), y: mix(102.5, 109, m.k) }, b = bodySide(hip, mix(3, 72, m.k)), s = b.shoulder;
    const h = { x: mix(102, 105, m.k), y: mix(106, 141, m.k) }, e = joint(s, h, LEN.arm, LEN.fore, -1), f = p => move(p, 5, -2);
    return { say: m.say, box: '34 24 124 164', svg: ground(48, 146) + legSide(move(hip, 4, -1), { x: 99, y: 172 }, 0, C.aquaFar, C.far) + disc(f(h), true) + b.svg + legSide(hip, { x: 94, y: 174 }, 0, C.aqua, C.near) + armNear(s, e, h) + disc(h) };
  },
  pulldown(t) {
    const m = tempo(t, PULL('Elbows down', 'Squeeze', 'Rise slowly', 'Full stretch')), hip = { x: 86, y: 140 }, b = bodySide(hip, mix(4, -5, m.k)), s = b.shoulder;
    const h = { x: mix(105, 103, m.k), y: mix(59, 101, m.k) }, e = joint(s, h, LEN.arm, LEN.fore, -1), p = { x: 124, y: 24 }, f = q => move(q, 5, -1);
    const leg = (q, c) => seg(q, { x: q.x + 2, y: 173 }, 13, c) + seg({ x: q.x + 2, y: 174 }, { x: q.x - 33, y: 176 }, 9, c);
    return { say: m.say, box: '34 10 128 178', svg: ground(44, 156) + post('M148 180V18H124') + dot(p, 6, C.metal) + dot(p, 2, BG) + cable(p, h) + leg(move(hip, 4, -1), C.far) + armFar(f(s), f(e), f(h)) + b.svg + seg(at(hip, 14, 180), at(hip, 32, 180), 16, C.aqua) + leg(hip, C.near) + armNear(s, e, h) + seg(move(h, -3, 0), move(h, 7, -1), 5, C.metal) };
  },
  lunges(t) {
    const steps = [['Step and lower', 1.5, 0, 1], ['Hold', .4, 1, 1], ['Push through', 1.2, 1, 2], ['Stand tall', .4, 2, 2]], one = 3.5, n = Math.floor(t / one), m = tempo(t, steps);
    const low = m.k <= 1, k = low ? m.k : 2 - m.k, hip = { x: 96, y: mix(102.5, 138, k) }, b = bodySide(hip, 4);
    const lead = { p: { x: mix(94, 128, k), y: 174 - (low ? 12 * Math.sin(Math.PI * k) : 0) }, deg: 0 };
    const back = { p: { x: mix(94, 58, k), y: mix(174, 163, k) - (low ? 0 : 14 * Math.sin(Math.PI * k)) }, deg: mix(0, -55, k) };
    const nearLeads = n % 2 === 0, near = nearLeads ? lead : back, far = nearLeads ? back : lead, travel = n * 70 + (low ? 36 * k : 36 + 34 * (1 - k));
    const s = b.shoulder, e = at(s, LEN.arm, -6), h = at(e, LEN.fore, 8);
    return { say: m.say, box: '28 24 134 164', svg: ground(34, 156) + `<path d="M36 182H154" stroke="${C.metal}" stroke-width="4" stroke-dasharray="3 32" stroke-dashoffset="${(travel % 35).toFixed(1)}" stroke-linecap="butt"/>`
      + legSide(move(hip, 3, -1), move(far.p, 2, -1), far.deg, C.aquaFar, C.far) + b.svg + legSide(hip, near.p, near.deg, C.aqua, C.near) + armNear(s, e, h) };
  },
  curl(t) {
    const m = tempo(t, PULL('Curl up', 'Squeeze', 'Lower slowly', 'Arms straight')), hip = { x: 92, y: 102.5 }, b = bodySide(hip, 1), s = b.shoulder, deg = mix(6, 138, m.k), e = at(s, LEN.arm, -2), h = at(e, LEN.fore, deg);
    return { say: m.say, box: '40 24 112 164', svg: ground(52, 140) + legSide(move(hip, 4, -1), { x: 98, y: 172 }, 0, C.far, C.far) + b.svg + legSide(hip, { x: 92, y: 174 }, 0, C.near, C.near) + armNear(s, e, h, C.aqua) + bell(h, deg + 90) };
  },
  stepup(t) {
    const m = tempo(t, [['Push through your heel', 1.6, 0, 1], ['Stand tall', .5, 1, 1], ['Step down slowly', 2.2, 1, 0], ['Same leg again', .6, 0, 0]]), k = m.k;
    const hip = { x: mix(82, 122, Math.min(1, k * 1.15)), y: mix(103, 65, k) }, b = bodySide(hip, 4 + 16 * Math.sin(Math.PI * Math.min(1, k * 1.1 + .12))), s = b.shoulder;
    const lead = { x: 124, y: 135 }, rear = { x: mix(82, 117, Math.max(0, (k - .3) / .7)), y: mix(174, 134, Math.min(1, k * 1.45)) };
    const h = at(s, LEN.arm + LEN.fore - 1, 2), e = joint(s, h, LEN.arm, LEN.fore, -1);
    return { say: m.say, box: '34 -14 134 202', svg: ground(42, 164) + post('M112 148V180M152 148V180') + pad(106, 145, 160, 145) + legSide(move(hip, 3, -1), rear, k > .02 && k < .98 ? -18 : 0, C.far, C.far) + b.svg + legSide(hip, lead, 0, C.aqua, C.near) + armNear(s, e, h) + bell(h, 90) };
  },
  split(t) {
    const m = tempo(t, DOWN('Down slowly', 'Hold', 'Push up', 'Stand tall')), hip = { x: mix(94, 91, m.k), y: mix(106, 137, m.k) }, b = bodySide(hip, mix(7, 16, m.k)), s = b.shoulder;
    const back = { x: 54, y: 135 }, bh = move(hip, 3, -1), knee = joint(bh, back, LEN.thigh, LEN.shin, 1), e = at(s, LEN.arm, -8), h = at(e, LEN.fore, 12);
    return { say: m.say, box: '20 26 134 162', svg: ground(28, 146) + post('M34 148V180M60 148V180') + pad(28, 145, 66, 145) + seg(back, { x: 41, y: 138 }, 7, C.far) + seg(knee, back, 9.5, C.far) + seg(bh, knee, 13, C.aquaFar) + b.svg + legSide(hip, { x: 112, y: 174 }, 0, C.aqua, C.near) + armNear(s, e, h) };
  },
  calf(t) {
    const m = tempo(t, [['Up on your toes', 1.2, 0, 1], ['Pause at the top', .9, 1, 1], ['Lower slowly', 2.2, 1, 0], ['Full stretch', .9, 0, 0]]), ball = { x: 104, y: 160 }, up = mix(-20, 58, m.k) * Math.PI / 180;
    const ankle = { x: ball.x - 14 * Math.cos(up), y: ball.y - 14 * Math.sin(up) }, hip = { x: ankle.x + 3, y: ankle.y - 71.5 }, b = bodySide(hip, 2), s = b.shoulder, h = at(s, LEN.arm + LEN.fore - 1, 1), e = joint(s, h, LEN.arm, LEN.fore, -1);
    const leg = (o, sc, tc) => { const H = move(hip, o, -o / 4), A = move(ankle, o, -o / 4), K = joint(H, A, LEN.thigh, LEN.shin, 1); return seg(A, move(ball, o, -o / 4), 7, sc === C.aqua ? C.near : C.far) + seg(H, K, 13, tc) + seg(K, A, 10.5, sc); };
    return { say: m.say, box: '34 -4 130 192', svg: ground(44, 156) + `<rect x="98" y="165" width="48" height="16" rx="3" fill="${C.line}" stroke="none"/>` + leg(4, C.aquaFar, C.far) + b.svg + leg(0, C.aqua, C.near) + armNear(s, e, h) + bell(h, 90) };
  }
});
ANIM.rdlLight = ANIM.rdl;

/* ---------- playing ---------- */
const still = matchMedia('(prefers-reduced-motion: reduce)');
const BOX = { walk: '32 14 136 172', arms: '26 24 150 164', squat: '34 24 124 164', goblet: '34 24 124 164' };
const reel = { t: 0, last: 0, paused: still.matches };
function animStage(name) {
  return `<button class="stage" data-act="anim" data-anim="${name}" aria-label="Moving example. Tap to pause or play."><svg viewBox="0 0 200 200" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"></svg><span class="say" aria-hidden="true"></span></button>`;
}
function drawStages() {
  document.querySelectorAll('.stage').forEach(el => {
    const f = ANIM[el.dataset.anim](reel.t);
    const box = f.box || BOX[el.dataset.anim];
    if (el.firstChild.getAttribute('viewBox') !== box) el.firstChild.setAttribute('viewBox', box);
    el.firstChild.innerHTML = f.svg;
    const say = reel.paused ? 'Tap to play' : f.say;
    if (el.lastChild.textContent !== say) el.lastChild.textContent = say;
  });
}
function playStages(now) {
  if (!reel.paused) reel.t += Math.min(.1, (now - reel.last) / 1000);
  reel.last = now;
  if (!reel.paused) drawStages();
  requestAnimationFrame(playStages);
}
requestAnimationFrame(playStages);

'use strict';
/* Keel - the peacock. One feather for each workout; the full tail is 78 feathers, 26 weeks of 3.
   Also here: kilos lifted and badges. */
const TAIL = 78;
/* Feathers in each row, inside to outside. Odd and even rows alternate so the eyes sit between each other. */
const ROWS = [11, 12, 11, 10, 11, 12, 11];

/* Feathers in this tail. A full tail stays until the next workout starts a new one. */
const feathersAt = n => n ? (n - 1) % TAIL + 1 : 0;
/* The row being filled, and how many are left in it. */
function rowAt(k) { let end = 0; for (let i = 0; i < ROWS.length; i++) { end += ROWS[i]; if (k < end) return { row: i + 1, left: end - k }; } return null; }
/* The row finished exactly now, or 0. */
function rowDone(n) { let end = 0; return ROWS.findIndex(r => (end += r) === feathersAt(n)) + 1; }

/* About how heavy, in kg. Used only for the total lifted. */
const HEAVY = [
  { id: 'dodo', name: 'a dodo', kg: 12 }, { id: 'motorbike', name: 'a motorbike', kg: 200 }, { id: 'car', name: 'a small car', kg: 1000 },
  { id: 'elephant', name: 'an elephant', kg: 5000 }, { id: 'bus', name: 'a bus', kg: 12000 }, { id: 'humpback', name: 'a humpback whale', kg: 30000 },
  { id: 'bluewhale', name: 'a blue whale', kg: 130000 }, { id: 'tugboat', name: 'a tugboat', kg: 300000 }
];
const whole = n => Math.round(n).toLocaleString('en-GB');

/* ---------- badges ---------- */
function badgeList() {
  const n = S.sessions.length, g = goodWeeks(S), days = weighDays();
  const gain = days.length ? MORE.weights[days[days.length - 1]] - MORE.weights[startWeighIn(days, START_DATE)] : 0;
  const up = Object.values(S.ex).some(p => p.first && rank(p) > rank(p.first)) ? 1 : 0, nights = Object.values(S.sleep).filter(Boolean).length;
  const back = S.sessions.some((s, i) => i && dayGap(S.sessions[i - 1].date, s.date) >= 14) ? 1 : 0;
  return [
    { id: 'w1', mark: '1', name: 'First workout', have: n, need: 1 }, { id: 'g1', mark: '✓', name: 'First good week', have: g, need: 1 }, { id: 'up', mark: '↑', name: 'First weight increase', have: up, need: 1 },
    { id: 'g5', mark: '5', name: '5 good weeks', have: g, need: 5 }, { id: 'g10', mark: '10', name: '10 good weeks', have: g, need: 10 }, { id: 'g20', mark: '20', name: '20 good weeks', have: g, need: 20 },
    { id: 'w25', mark: '25', name: '25 workouts', have: n, need: 25 }, { id: 'w50', mark: '50', name: '50 workouts', have: n, need: 50 }, { id: 'trip', mark: '78', name: 'Full tail', have: n, need: TAIL },
    { id: 'kg1', mark: '+1', name: '1 kg gained', have: Math.max(0, Math.floor(gain * 10 + .01) / 10), need: 1 }, { id: 'kg3', mark: '+3', name: '3 kg gained', have: Math.max(0, Math.floor(gain * 10 + .01) / 10), need: 3 },
    { id: 'n30', mark: '30', name: '30 good nights', have: nights, need: 30 },
    { id: 'back', mark: '↻', name: 'Came back strong', have: back, need: 1, secret: true }
  ];
}
/* A badge stays once earned. Returns the ones earned just now. */
function newBadges() {
  const got = badgeList().filter(b => b.have >= b.need && !MORE.badges[b.id]);
  got.forEach(b => { MORE.badges[b.id] = today(); });
  if (got.length) saveMore();
  return got;
}
function shield(mark, on, size) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 96 96" aria-hidden="true">${on ? '<path d="M48 8L82 30C82 58 68 78 48 90Z" fill="#2FA596"/><path d="M48 8L14 30C14 58 28 78 48 90Z" fill="#4FD8C4"/>' : '<path d="M48 9L81 31C81 58 67 77 48 89 29 77 15 58 15 31Z" fill="#15233A" stroke="#4A5D77" stroke-width="3" stroke-linejoin="round"/>'}<text x="48" y="59" text-anchor="middle" font-size="${mark.length > 1 ? 30 : 36}" font-weight="600" fill="${on ? '#04302A' : '#9DB0C2'}">${mark}</text></svg>`;
}

/* ---------- screen ---------- */
/* Every place in the tail, in the order it fills: each row starts at the top and opens to both sides. */
const PLACES = ROWS.flatMap((count, row) => Array.from({ length: count }, (_, i) => i - (count - 1) / 2)
  .sort((p, q) => Math.abs(p) - Math.abs(q) || p - q).map(p => ({ row, turn: p * 17.5, r: 82 + row * 12, w: 8 + row * .9 })));
const PLUME = ['#2FA596', '#279286', '#238577', '#1F786F', '#1B6C68', '#185F60', '#155257'];
function feather(p, delay) {
  const { r, w } = p, tip = r + w * 1.9;
  return `<g transform="rotate(${p.turn})"><g${delay === null ? '' : ` class="grow" style="animation-delay:${delay}ms"`}>
    <path d="M0 0C${-w * .3} ${-r * .55} ${-w * 1.45} ${-r + w * 1.6} ${-w * 1.35} ${-r}C${-w * 1.25} ${-r - w * 1.1} ${-w * .5} ${-tip + w * .2} 0 ${-tip}C${w * .5} ${-tip + w * .2} ${w * 1.25} ${-r - w * 1.1} ${w * 1.35} ${-r}C${w * 1.45} ${-r + w * 1.6} ${w * .3} ${-r * .55} 0 0Z" fill="${PLUME[p.row]}" stroke="#0E2B38" stroke-width=".8"/>
    <path d="M0 -20V${-r + w}" stroke="#8FE3D0" stroke-opacity=".55" stroke-width="1"/>
    <ellipse cy="${-r}" rx="${w * .92}" ry="${w * 1.15}" fill="#E8C27A"/><ellipse cy="${-r + w * .1}" rx="${w * .7}" ry="${w * .88}" fill="#4FD8C4"/>
    <path d="M0 ${-r + w * .8}C${-w * .75} ${-r + w * .35} ${-w * .55} ${-r - w * .45} ${-w * .2} ${-r - w * .45}Q0 ${-r - w * .4} 0 ${-r - w * .15}Q0 ${-r - w * .4} ${w * .2} ${-r - w * .45}C${w * .55} ${-r - w * .45} ${w * .75} ${-r + w * .35} 0 ${-r + w * .8}Z" fill="#1B3F94"/></g></g>`.replace(/-?\d+\.\d{2,}/g, v => (+v).toFixed(1));
}
/* Feathers from "seen" on open one after another. */
function peacock(k, seen) {
  const gap = Math.min(160, 2600 / Math.max(1, k - seen));
  const have = PLACES.slice(0, k).map((p, i) => ({ p, i })).sort((a, b) => b.p.row - a.p.row || Math.abs(b.p.turn) - Math.abs(a.p.turn));
  const dots = PLACES.slice(k).map((p, i) => `<circle transform="rotate(${p.turn})" cy="${-p.r}" r="${i ? 2 : 4}" ${i ? 'fill="#3A5475"' : 'class="nextdot" fill="#4FD8C4"'}/>`).join('');
  return `<svg class="bird" viewBox="-14 34 368 304" role="img" aria-label="A peacock with ${k} of ${TAIL} feathers.">
    <defs><radialGradient id="glow" cx=".5" cy=".62" r=".62"><stop stop-color="#24507A"/><stop offset="1" stop-color="#132138"/></radialGradient></defs>
    <path d="M-14 34H354V338H-14Z" fill="url(#glow)"/>
    <ellipse cx="170" cy="318" rx="74" ry="7" fill="#0B1420" opacity=".45"/>
    <g transform="translate(170 238)">${dots}<g class="fan">${have.map(({ p, i }) => feather(p, i < seen ? null : Math.round((i - seen) * gap))).join('')}</g></g>
    <path d="M160 300v15m-7 3l7-4 7 4M180 300v15m-7 3l7-4 7 4" fill="none" stroke="#E8C27A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M170 194C160 194 158 204 158 214C158 232 138 242 138 270C138 292 152 304 170 306Z" fill="#3F7FE0"/><path d="M170 194C180 194 182 204 182 214C182 232 202 242 202 270C202 292 188 304 170 306Z" fill="#2A5FBE"/>
    <path d="M170 236C158 246 152 258 153 272C160 268 166 262 170 254Z" fill="#6FA6F2"/><path d="M170 236C182 246 188 258 187 272C180 268 174 262 170 254Z" fill="#4A86DE"/>
    <path d="M170 264C162 272 158 281 160 291C165 288 168 284 170 279Z" fill="#6FA6F2"/><path d="M170 264C178 272 182 281 180 291C175 288 172 284 170 279Z" fill="#4A86DE"/>
    <g stroke="#4FD8C4" stroke-width="1.600" stroke-linecap="round"><path d="M170 186V175M167 187L161 177M173 187L179 177M165 189L154 182M175 189L186 182"/></g>
    <g fill="#E8C27A"><circle cx="170" cy="173" r="2.600"/><circle cx="160" cy="175" r="2.400"/><circle cx="180" cy="175" r="2.400"/><circle cx="152.500" cy="181" r="2.200"/><circle cx="187.500" cy="181" r="2.200"/></g>
    <path d="M170 183A13 13 0 0 0 170 209Z" fill="#3F7FE0"/><path d="M170 183A13 13 0 0 1 170 209Z" fill="#2A5FBE"/>
    <ellipse cx="164" cy="195" rx="3.600" ry="4" fill="#F3F8FB"/><ellipse cx="176" cy="195" rx="3.600" ry="4" fill="#F3F8FB"/><circle cx="164.600" cy="195.400" r="1.900" fill="#0B1420"/><circle cx="175.400" cy="195.400" r="1.900" fill="#0B1420"/>
    <path d="M166 200H174L170 208Z" fill="#E8C27A"/></svg>`;
}
function liftedBlock() {
  const total = S.sessions.reduce((a, s) => a + (s.kg || 0), 0), past = HEAVY.filter(h => h.kg <= total).pop(), next = HEAVY.find(h => h.kg > total);
  if (!past) return '<section class="block"><h2>Kilos lifted</h2><p class="quiet">Every set adds up. After your first workout you will already have lifted more than a motorbike weighs.</p></section>';
  return `<section class="block"><h2>Kilos lifted</h2><div class="lifted">${pic(past.id, 92)}<div><b class="num">${whole(total)}</b><p>kg in total, about. More than ${past.name} weighs.</p></div></div>
    ${next ? `<div class="track" role="img" aria-label="${Math.floor(total / next.kg * 100)} percent of the way to ${next.name}"><i style="transform:scaleX(${total / next.kg})"></i></div><p class="quiet" style="margin-top:-4px">Next: ${next.name}, ${whole(next.kg)} kg</p>` : ''}<p class="small quiet">Dumbbells only. Cable and bodyweight exercises are not counted.</p></section>`;
}
function badgeBlock() {
  const all = badgeList().filter(b => !b.secret || MORE.badges[b.id]), n = all.filter(b => MORE.badges[b.id]).length;
  return `<section class="block"><h2>Badges</h2><p class="quiet">${n} of ${all.length} earned</p><ul class="badges">${all.map(b => { const on = MORE.badges[b.id]; return `<li class="${on ? '' : 'locked'}">${shield(b.mark, on, 68)}<b>${b.name}</b><small>${on ? shortDay(on) : b.need > 1 ? `${b.have} of ${b.need}${b.id.startsWith('kg') ? ' kg' : ''}` : 'Not yet'}</small></li>`; }).join('')}</ul></section>`;
}
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
function featherView() {
  const n = S.sessions.length, k = feathersAt(n), mins = Math.round(S.sessions.reduce((a, s) => a + s.secs, 0) / 60), g = goodWeeks(S), lap = Math.ceil(n / TAIL), at = rowAt(k);
  const seen = MORE.feathers <= n ? Math.max(0, k - (n - MORE.feathers)) : 0;
  if (!practice()) { newBadges(); if (MORE.feathers !== n) { MORE.feathers = n; saveMore(); } }
  const head = practice() ? 'Your first feather comes on 4 January' : k === TAIL ? 'The tail is fully open' : plural(k, 'feather');
  const sub = practice() ? 'Every workout adds one feather.' : k === TAIL ? 'All 78 feathers. The next workout starts a new tail.' : `${plural(at.left, 'more workout')} to finish row ${at.row} of ${ROWS.length}${lap > 1 ? `, tail ${lap}` : ''}`;
  return `<section class="block feathers"><div class="birdbox">${peacock(k, seen)}</div><div><h2>${head}</h2><p class="quiet">${sub}</p></div></section>
    <div class="stats"><div><b class="num">${g}</b><span class="quiet small">good ${g === 1 ? 'week' : 'weeks'}</span></div><div><b class="num">${n}</b><span class="quiet small">${n === 1 ? 'workout' : 'workouts'}</span></div><div><b class="num">${mins < 120 ? mins : Math.round(mins / 60)}</b><span class="quiet small">${mins < 120 ? 'minutes' : 'hours'} trained</span></div></div>
    ${liftedBlock()}${badgeBlock()}`;
}
/* On the finish screen: the new feather, a finished row, and any new badge. */
function finishNews(s) {
  if (s.practice) return '';
  return `<div class="news">${s.feathers === TAIL ? '<p><b>Your peacock has its full tail!</b></p>' : s.row ? `<p><b>Row ${s.row} of feathers is complete!</b></p>` : `<p class="quiet">New feather. You have ${s.feathers} of ${TAIL}.</p>`}
    ${s.badges.length ? `<ul class="badges">${s.badges.map(b => `<li class="fresh">${shield(b.mark, true, 84)}<b>${b.name}</b><small>New badge</small></li>`).join('')}</ul>` : ''}<button class="link" data-act="seeBird">See your peacock</button></div>`;
}

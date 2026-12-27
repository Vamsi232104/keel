'use strict';
/* Keel - Today and Workout screens. Rules are in logic.js, text and videos in data.js. */

const KEY = 'keel_v1';
const today = () => ymd(new Date());
const practice = () => today() < START_DATE;

function load() {
  if (practice()) return freshState();
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.v === 1 && s.ex) {
      const f = freshState();
      Object.keys(f.ex).forEach(k => { if (!s.ex[k]) s.ex[k] = f.ex[k]; });
      Object.keys(f).forEach(k => { if (s[k] === undefined) s[k] = f[k]; });
      return s;
    }
  } catch (e) { /* unreadable data: start fresh below */ }
  return freshState();
}
function save() { if (!practice()) localStorage.setItem(KEY, JSON.stringify(S)); syncSoon(); }

let S = load();
/* A workout left open on an earlier day is closed, and kept only if it counts. */
if (S.cur && S.cur.date !== today()) {
  if (countsAsWorkout(S.cur)) finishSession(S, S.cur, S.cur.secs || 0); else S.cur = null;
  save();
}
let view = S.cur ? 'run' : 'home';
let tab = 'Today';
let picked = S.next;
let summary = null;

const $app = document.getElementById('app'), $sheet = document.getElementById('sheet');
const IC = {
  x: '<path d="M6 6l12 12M18 6L6 18"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', up: '<path d="M12 19V6M6 12l6-6 6 6"/>', down: '<path d="M6 9l6 6 6-6"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>', out: '<path d="M9 6h9v9M18 6L7 17"/>',
  home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', bar: '<path d="M3 12h18M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5"/>',
  food: '<path d="M3.5 11h17a8.5 8.5 0 01-17 0zM8 7.5V5M12 7.5V4M16 7.5V5"/>',
  shop: '<path d="M4 5h2l2.2 10h9.6L20 8H7"/><circle cx="9.5" cy="19" r="1.2"/><circle cx="16.5" cy="19" r="1.2"/>',
  left: '<path d="M15 6l-6 6 6 6"/>', right: '<path d="M9 6l6 6-6 6"/>', gear: '<path d="M4 8h8M18 8h2M4 16h2M12 16h8"/><circle cx="15" cy="8" r="2.500"/><circle cx="9" cy="16" r="2.500"/>',
  prog: '<path d="M4 18l5-6 4 3 7-9"/>'
};
const icon = (n, s = 24) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
const clock = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const week = () => trainingWeek(S, today());

/* ---------- shared pieces ---------- */
function videoCard(key) {
  const e = EX[key], v = videoOf(key);
  return `<a class="video ${e.anim ? 'slim' : ''}" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener">
    <img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="" onerror="this.remove()">
    <span class="cap"><span class="play">${icon('play', 22)}</span><span style="flex:1;min-width:0"><b style="font-weight:500">Watch how to do it</b><br><span class="small quiet">${[v.by, v.len].filter(Boolean).join(', ')}</span></span>${icon('out', 20)}</span></a>`;
}
function guide(key, open) {
  const e = EX[key];
  return `<div><details ${open ? 'open' : ''}><summary><span>How to do it</span>${icon('down', 20)}</summary><ol class="how">${e.how.map(h => `<li><span>${h}</span></li>`).join('')}</ol></details>
    <div class="guide"><div><p class="lab">What it builds</p><p>${e.builds}</p></div><div><p class="lab">Common mistake</p><p>${e.mistake}</p></div></div></div>`;
}

/* ---------- Today ---------- */
const dayName = (d, o) => toDate(d).toLocaleDateString('en-GB', o);
const LONG = { weekday: 'long', day: 'numeric', month: 'long' };
const tired = () => S.sleep[today()] === false;

function weekCard() {
  const done = doneThisWeek(S, today()), n = done.length, mon = mondayOf(today()), good = goodWeeks(S);
  const arcs = [0, 1, 2].map(i => `<circle cx="60" cy="60" r="50" fill="none" stroke="${i < n ? '#4FD8C4' : '#263A55'}" stroke-width="11" stroke-linecap="round" stroke-dasharray="80 234.2" transform="rotate(${-90 + 11.500 + i * 120} 60 60)"/>`).join('');
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((l, i) => {
    const d = addDays(mon, i), did = done.some(s => s.date === d);
    return `<li class="${did ? 'did' : ''} ${d === today() ? 'now' : ''}" aria-label="${dayName(d, { weekday: 'long' })}${did ? ', workout done' : ''}">${l}<i>${did ? icon('check', 16) : ''}</i></li>`;
  }).join('');
  return `<section class="week"><div class="wring"><svg viewBox="0 0 120 120" aria-hidden="true">${arcs}</svg><b>${n}<span> of 3</span></b></div>
    <div><h2>${n >= 3 ? 'Good week' : 'This week'}</h2><p class="quiet">${good ? good + (good === 1 ? ' good week' : ' good weeks') + ' so far' : 'Training week ' + week()}</p></div><ul class="days">${days}</ul></section>`;
}
function sleepCard() {
  const a = S.sleep[today()];
  if (a === undefined) return `<section class="line"><span>Did you sleep 7 hours last night?<small>If not, Keel suggests a lighter day.</small></span><button data-act="sleep" data-v="1">Yes</button><button data-act="sleep" data-v="0">No</button></section>`;
  return `<section class="line"><span class="quiet">${a ? 'You slept 7 hours. Good.' : 'You slept less than 7 hours.'}</span><button class="link" data-act="sleepAgain">Change</button></section>`;
}
function nextCard() {
  const can = canStart(S, today()), w = S.next, info = WORKOUTS[w], then = nextPlanned(S, today());
  const when = then ? (dayGap(today(), then) === 1 ? 'tomorrow' : 'on ' + dayName(then, { weekday: 'long' })) : 'soon';
  if (can.ok && can.due && S.moved !== today()) {
    const list = exercisesFor(S, w, today(), false), low = tired(), easy = needsEasyReturn(S, today());
    const note = low ? 'You slept little, so 10 minutes is enough today.' : easy ? 'Welcome back. Weights are one step lighter today.' : `Workout ${w}, about ${week() <= 2 ? 35 : 45} minutes`;
    const full = `<button class="btn ${low ? 'alt' : ''}" data-act="go" data-v="0">${low ? 'Full workout' : 'Start workout'}</button>`, short = `<button class="btn ${low ? '' : 'alt'}" data-act="go" data-v="1">10-minute version</button>`;
    const later = toDate(today()).getDay() === 6 ? 'Not today' : 'Move to tomorrow';
    return `<section class="nextcard"><div class="top"><div><h2>${info.focus}</h2><p class="quiet">${note}</p></div>${animStage(EX[list[0].key].anim)}</div>${low ? short : full}<div class="two">${low ? full : short}<button class="btn alt" data-act="move">${later}</button></div></section>`;
  }
  let head, text, undo = '';
  if (can.ok && can.due) { head = `You moved workout ${w}`; text = `You will do it ${when}. Nothing to do today.`; undo = '<p class="small" style="margin-top:8px">Changed your mind?</p><button class="btn alt" data-act="unmove">Do it today</button>'; }
  else if (S.sessions.some(s => s.date === today())) { head = 'Done for today'; text = `Eat well and sleep well. Workout ${w} is ${when}.`; }
  else { head = 'Rest day'; text = `Muscle grows while you rest. Workout ${w} is ${when}.`; }
  return `<section class="nextcard"><h2>${head}</h2><p class="quiet">${text}</p>${undo}</section>`;
}
function countdown() {
  const n = dayGap(today(), START_DATE);
  return `<section class="count0"><b class="num">${n}</b><h2>${n === 1 ? 'day' : 'days'} to go</h2><p class="quiet">Workout 1 is on Monday 4 January at 6:15.</p></section>
    <section class="nextcard"><div class="top"><div><h2>Practise first</h2><p class="quiet">Learn the moves now, so day 1 feels easy. Nothing is saved.</p></div>${animStage('goblet')}</div><button class="btn" data-act="go" data-v="0">Try workout 1</button></section>
    <p class="note">Shop for the first week on Sunday 3 January.</p>`;
}
function todayTab() {
  const v = VERSES[((dayGap(START_DATE, today()) % VERSES.length) + VERSES.length) % VERSES.length];
  return `<main><div class="headrow"><h1>${dayName(today(), LONG)}</h1>${gear()}</div>
    <blockquote><p>${v.text}</p><cite>${v.ref}</cite></blockquote>
    ${reminders()}${practice() ? countdown() : sleepCard() + nextCard() + weekCard()}</main><div class="dock">${tabs()}</div>`;
}
/* Development only: walk through days with separate test data. */

/* ---------- Workout overview ---------- */
function workoutTab() {
  const list = exercisesFor(S, picked, today(), false), easy = !practice() && needsEasyReturn(S, today());
  const can = practice() ? { ok: true } : canStart(S, today());
  const mine = practice() || picked === S.next;
  const mins = week() <= 2 ? 35 : 45;
  let foot;
  if (!mine) foot = `<p class="quiet" style="text-align:center;padding:12px 0">Workout ${S.next} comes first. You can still look at this one.</p>`;
  else if (!can.ok) foot = `<p style="text-align:center;padding:12px 0;font-weight:500">${can.why}</p>`;
  else foot = `${!practice() && !can.due ? '<p class="quiet small" style="text-align:center">Today is a rest day in your plan.</p>' : ''}<div class="go"><button class="btn" data-act="start">${practice() ? 'Try' : 'Start'} workout ${picked}</button><button class="btn alt" data-act="short" aria-label="10-minute version">10 min</button></div>`;
  return `<main>
    <div><h1>Workout</h1><p class="quiet">${practice() ? 'Starts Monday 4 January' : 'Training week ' + week()}</p></div>
    <div class="pick" role="group" aria-label="Choose a workout">${[1, 2, 3].map(w => `<button data-act="pick" data-w="${w}" aria-pressed="${w === picked}">${w}<span>${practice() ? ['Mon', 'Wed', 'Fri'][w - 1] : w === S.next ? 'Next' : 'Later'}</span></button>`).join('')}</div>
    ${practice() ? '<p class="note small">Try everything now. Nothing is saved until 4 January.</p>' : ''}
    ${easy ? '<p class="note small">Welcome back. Weights are one step lighter for this workout.</p>' : ''}
    <div><h2>${WORKOUTS[picked].focus}</h2><p class="quiet">About ${mins} minutes, with a 6-minute warm-up</p></div>
    <ul class="rows">${list.map((it, i) => {
      const p = loadOf(S, it.key, easy), l = loadText(it.key, p);
      return `<li><button data-act="info" data-key="${it.key}"><span class="n">${i + 1}</span><span class="t"><b>${EX[it.key].name}</b><span class="small quiet">${it.sets} sets, ${repsText(it.key, p)}</span></span><span class="w">${l.big}</span></button></li>`;
    }).join('')}</ul>
  </main><div class="dock"><div class="foot">${foot}</div>${tabs()}</div>`;
}
function tabs() {
  return `<nav aria-label="Main">${[['home', 'Today'], ['bar', 'Workout'], ['food', 'Food'], ['shop', 'Shop'], ['prog', 'Progress']].map(([i, n]) =>
    `<button data-act="tab" data-n="${n}" ${n === tab ? 'aria-current="page"' : ''}>${icon(i)}${n}</button>`).join('')}</nav>`;
}

/* ---------- running a workout ---------- */
function startWorkout(short) {
  const easy = !practice() && needsEasyReturn(S, today());
  S.cur = {
    date: today(), w: picked, short, easy, tired: tired(), week: week(), t0: Date.now(), phase: 'warm', i: 0, warm: 0, walk: null, rest: null,
    items: exercisesFor(S, picked, today(), short).map(it => ({ key: it.key, sets: it.sets, done: 0, all: null }))
  };
  view = 'run'; keepAwake(); save(); render(true);
}
function topBar(label) {
  const c = S.cur, n = c.items.length;
  return `<div class="bar"><button class="icon" data-act="quit" aria-label="Leave workout">${icon('x')}</button><span class="mid quiet">${label}</span><span class="time quiet num" id="elapsed"></span></div>
    <div class="segs" aria-hidden="true"><i class="${c.phase === 'warm' ? 'now' : 'on'}"></i>${c.items.map((it, i) => `<i class="${it.done >= it.sets ? 'on' : c.phase === 'ex' && i === c.i ? 'now' : ''}"></i>`).join('')}</div>`;
}
function warmScreen() {
  const c = S.cur, steps = warmupFor(c.short), s = steps[c.warm], last = c.warm === steps.length - 1;
  const name = s.name || EX[c.items[0].key].name;
  const anim = s.anim || EX[c.items[0].key].anim;
  const body = s.secs
    ? `<div class="ring"><svg viewBox="0 0 120 120" width="264" height="264" aria-hidden="true"><circle cx="60" cy="60" r="52" fill="none" stroke="#263A55" stroke-width="7"/><circle id="arc" cx="60" cy="60" r="52" fill="none" stroke="#4FD8C4" stroke-width="7" stroke-linecap="round" stroke-dasharray="326.7" transform="rotate(-90 60 60)"/></svg>${animStage(s.anim)}</div><div class="huge num" id="walk"></div>`
    : `${anim ? animStage(anim) : ''}<p class="count"><b>${s.big}</b> ${s.sub}</p>`;
  const running = c.walk && c.walk.end;
  const foot = s.secs
    ? `<button class="btn" data-act="walk">${running ? 'Pause' : c.walk ? 'Continue' : 'Start walking'}</button><button class="btn plain" data-act="warmNext">Next step</button>`
    : `<button class="btn" data-act="warmNext">${last ? 'Start exercise 1' : 'Done'}</button><button class="btn plain" data-act="warmBack">Back</button>`;
  return `<main>${topBar(`Warm-up ${c.warm + 1} of ${steps.length}`)}<div class="center"><h1>${name}</h1>${body}<p class="quiet" style="font-size:18px">${s.how}</p></div></main><div class="foot">${foot}</div>`;
}
/* What to fetch while resting before the next exercise. */
function nextUp() {
  const c = S.cur, key = c.items[c.i + 1].key, e = EX[key], own = S.ex[key], l = loadText(key, loadOf(S, key, c.easy));
  const up = own && !c.easy && !c.tired && checkIncrease(S, key, c.week) ? loadText(key, stepUp(key, own)).big : '';
  const load = l.big === 'Set pin' ? 'Choose your pin' : l.big === 'Bodyweight' ? 'No dumbbells' : l.big + ' ' + l.sub;
  return `<div class="nextup"><span class="lab">Get ready</span><b>${e.name}</b><span class="quiet">${[load + (up && up !== l.big ? `, or ${up} if you are ready` : ''), e.gear].filter(Boolean).join('. ')}</span></div>`;
}
function exScreen() {
  const c = S.cur, it = c.items[c.i], e = EX[it.key], own = S.ex[it.key];
  const p = loadOf(S, it.key, c.easy), l = loadText(it.key, p);
  const allDone = it.done >= it.sets, lastEx = c.i === c.items.length - 1;
  const up = !c.easy && !c.tired && it.done === 0 && !it.later && own && checkIncrease(S, it.key, c.week);
  const needPin = e.load === 'cable' && (!p.pin || it.editPin);
  let card = '';
  if (up) {
    const n = loadText(it.key, stepUp(it.key, own)), reps = repsText(it.key, stepUp(it.key, own));
    const line = n.big === l.big ? `Time to go up to ${reps}` : `Time to go from ${l.big} to ${n.big}`;
    card = `<div class="ask hot"><h2>${line}</h2><p class="quiet">You completed every rep twice in a row. Nice work.</p><button class="btn" data-act="up">Done, I increased it</button><button class="btn plain" data-act="later">Not yet</button></div>`;
  } else if (own && !allDone && it.done === 0 && isStuck(S, it.key, c.week)) {
    card = `<p class="note small">${own.kg === KG_MAX ? 'This is the heaviest dumbbell. Lower more slowly, or add reps.' : 'Same weight for 6 weeks. Try resting longer, check your food and sleep, or tap "Too heavy" and build back up.'}</p>`;
  }
  const ask = allDone && it.all === null && !e.follows && !c.easy && !c.short;
  let foot;
  if (up || needPin) foot = '';
  else if (!allDone) foot = `<button class="btn" data-act="set">Set ${it.done + 1} done</button>`;
  else if (ask) foot = `<p style="text-align:center;font-weight:500;font-size:18px">Did you complete all the reps?</p><p class="quiet small" style="text-align:center;margin-bottom:8px">${topRep(it.key, p)}${e.unit ? ' ' + e.unit : ''} on every set</p><div class="two"><button class="btn alt" data-act="reps" data-v="0">No</button><button class="btn" data-act="reps" data-v="1">Yes</button></div>`;
  else foot = `<button class="btn" data-act="next">${lastEx ? 'Finish workout' : 'Next: ' + EX[c.items[c.i + 1].key].name}</button>`;
  const pin = e.load === 'cable' && !up && !allDone ? (needPin
    ? `<div class="ask"><h2>Which pin are you using?</h2><p class="quiet">${e.tip}. Keel remembers it.</p><div class="stepper"><button data-act="pin" data-v="-1" aria-label="One pin lower">−</button><span class="huge num" id="pinv">${it.pin || 1}</span><button data-act="pin" data-v="1" aria-label="One pin higher">+</button></div><button class="btn" data-act="pinSave">Use this pin</button></div>` : '') : '';
  const change = needPin || up || allDone ? '' : e.load === 'cable' ? `<button class="link" data-act="pinEdit">Change pin</button>`
    : !e.follows && !c.easy && !sameLoad(own, stepDown(it.key, own)) ? `<button class="link" data-act="heavy">Too heavy</button>` : '';
  return `<main>${topBar(`Exercise ${c.i + 1} of ${c.items.length}`)}
    <div id="rest" aria-live="off"></div>
    ${allDone && !lastEx ? nextUp() : ''}
    ${e.anim && !up ? `<div class="${allDone ? 'less' : ''}">${animStage(e.anim)}</div>` : ''}
    <div class="hero"><h2>${e.name}</h2>${needPin ? '' : `<div class="huge ${l.big.length > 7 ? 'word' : ''}">${l.big}</div><p class="quiet">${l.sub}</p><p class="target">${it.sets} sets of ${repsText(it.key, p)}</p>`}</div>
    ${card}${pin}
    ${up || needPin ? '' : `<div class="sets">${Array.from({ length: it.sets }, (_, i) => `<button class="set ${i < it.done ? 'done' : i === it.done ? 'next' : ''}" data-act="dot" data-i="${i}" aria-label="Set ${i + 1}${i < it.done ? ', done' : ''}">${i < it.done ? icon('check', 28) : i + 1}</button>`).join('')}</div>${change ? `<div class="change">${change}</div>` : ''}`}
    ${videoCard(it.key)}${guide(it.key, !own || own.times < 3)}
  </main>${foot ? `<div class="foot">${foot}</div>` : ''}`;
}
/* Own quotes take every second workout, the ones in Keel the rest. */
function finishQuote() {
  const n = S.sessions.length, own = MORE.quotes;
  return own.length && n % 2 === 0 ? own[(n / 2) % own.length] : QUOTES[n % QUOTES.length];
}
function doneScreen() {
  const s = summary;
  return `<main><div class="center"><svg width="104" height="104" viewBox="0 0 96 96" style="margin:0 auto" aria-hidden="true"><path d="M45 14 L20 34 C20 56 31 70 45 82 Z" fill="#4FD8C4"/><path d="M51 14 L76 34 C76 56 65 70 51 82 Z" fill="#2FA596"/></svg>
    <div><h1>${s.practice ? 'Practice done' : 'Workout done'}</h1><p class="quiet" style="font-size:18px">${s.practice ? 'Nothing was saved. The real one starts on 4 January.' : s.week === 3 ? 'All 3 this week. That is a good week.' : esc(finishQuote())}</p></div>
    <div class="stats"><div><b class="num">${s.ex}</b><span class="quiet small">${s.ex === 1 ? 'exercise' : 'exercises'}</span></div><div><b class="num">${s.mins}</b><span class="quiet small">${s.mins === 1 ? 'minute' : 'minutes'}</span></div><div><b class="num">${s.week} of 3</b><span class="quiet small">this week</span></div></div>${finishNews(s)}</div></main>
    <div class="foot"><button class="btn" data-act="home">Done</button></div>`;
}

/* ---------- sheets ---------- */
let lastFocus = null;
function openSheet(html, label) {
  lastFocus = document.activeElement;
  $sheet.innerHTML = `<div class="panel" role="dialog" aria-modal="true" aria-label="${label}" tabindex="-1">${html}</div>`;
  $sheet.hidden = false; drawStages(); $app.inert = true; document.body.style.overflow = 'hidden';
  $sheet.firstChild.focus({ preventScroll: true });
}
function closeSheet() {
  $sheet.hidden = true; $sheet.innerHTML = ''; $app.inert = false; document.body.style.overflow = '';
  if (lastFocus && lastFocus.isConnected) lastFocus.focus({ preventScroll: true });
}

/* ---------- timers ---------- */
let audio = null;
function buzz() {
  if (navigator.vibrate) navigator.vibrate([350, 150, 350]);
  try {
    if (!audio) return;
    [0, .25].forEach(t => {
      const o = audio.createOscillator(), g = audio.createGain();
      o.frequency.value = 740; g.gain.value = .12; o.connect(g); g.connect(audio.destination);
      o.start(audio.currentTime + t); o.stop(audio.currentTime + t + .14);
    });
  } catch (e) { /* sound is a bonus */ }
}
let lock = null;
async function keepAwake() {
  try { if (view === 'run' && navigator.wakeLock) lock = await navigator.wakeLock.request('screen'); } catch (e) { /* not supported */ }
}
function letSleep() { if (lock) { lock.release().catch(() => {}); lock = null; } }
document.addEventListener('visibilitychange', () => { if (!document.hidden) { keepAwake(); tick(); } });

function startRest(secs) { S.cur.rest = { end: Date.now() + secs * 1000, total: secs, rang: false }; }
function tick() {
  const c = S.cur;
  if (view !== 'run' || !c) return;
  const now = Date.now(), el = document.getElementById('elapsed');
  if (el) el.textContent = clock((now - c.t0) / 1000);
  const wk = document.getElementById('walk');
  if (wk) {
    const total = warmupFor(c.short)[0].secs, w = c.walk;
    const left = !w ? total : w.end ? Math.max(0, (w.end - now) / 1000) : w.left;
    wk.textContent = clock(Math.ceil(left));
    document.getElementById('arc').style.strokeDashoffset = 326.7 * (1 - left / total);
    if (w && w.end && left <= 0) { buzz(); c.walk = null; c.warm++; save(); render(true); return; }
  }
  const box = document.getElementById('rest');
  if (!box) return;
  const r = c.rest;
  if (!r) { if (box.innerHTML) box.innerHTML = ''; return; }
  const left = (r.end - now) / 1000;
  if (left > 0) {
    if (!box.querySelector('.left')) box.innerHTML = `<div class="rest"><span class="fill"></span><span class="quiet">Rest</span><span class="left num"></span><button data-act="more">+30 s</button><button data-act="skip">Skip</button></div>`;
    const s = Math.ceil(left);
    box.querySelector('.left').textContent = clock(s);
    box.firstChild.classList.toggle('soon', s <= 3);
    if (s <= 3 && r.beat !== s) { r.beat = s; if (navigator.vibrate) navigator.vibrate(60); }
    box.querySelector('.fill').style.transform = `scaleX(${Math.min(1, left / r.total)})`;
  } else {
    if (!r.rang) { r.rang = true; save(); if (left > -5) buzz(); }
    if (left < -20) { c.rest = null; box.innerHTML = ''; }
    else if (!box.querySelector('.over')) box.innerHTML = '<div class="rest over" role="status">Rest is over. Go.</div>';
  }
}
setInterval(tick, 250);

/* ---------- actions ---------- */
function finish() {
  const c = S.cur, secs = Math.round((Date.now() - c.t0) / 1000), p = practice();
  const n = completed(c).length;
  if (p) S = freshState(); else { finishSession(S, c, secs); save(); }
  const wk = p ? 0 : S.sessions.filter(s => mondayOf(s.date) === mondayOf(today())).length;
  const total = S.sessions.length;
  summary = { feathers: feathersAt(total), row: rowDone(total), badges: p ? [] : newBadges(), ex: n, mins: Math.max(1, Math.round(secs / 60)), week: wk, practice: p };
  view = 'done'; letSleep(); render(true); syncNow();
}
function setDone() {
  const c = S.cur, it = c.items[c.i];
  if (it.done >= it.sets) return;
  it.done++;
  const veryLast = it.done >= it.sets && c.i === c.items.length - 1;
  if (veryLast) c.rest = null; else startRest(EX[it.key].rest);
  if (navigator.vibrate) navigator.vibrate(30);
}
const ACT = {
  pick(d) { picked = +d.w; render(); },
  tab(d) {
    tab = d.n; picked = practice() ? picked : S.next; render(true);
  },
  go(d) { picked = practice() ? 1 : S.next; startWorkout(d.v === '1'); },
  sleep(d) { S.sleep[today()] = d.v === '1'; save(); render(); },
  sleepAgain() { delete S.sleep[today()]; save(); render(); },
  move() { S.moved = today(); save(); render(true); },
  unmove() { S.moved = null; save(); render(); },
  info(d) {
    const p = loadOf(S, d.key, false), l = loadText(d.key, p);
    openSheet(`<div class="bar"><h2 style="flex:1">${EX[d.key].name}</h2><button class="icon" data-act="close" aria-label="Close">${icon('x')}</button></div><p class="quiet">${l.big === 'Set pin' ? 'Choose the pin when you start' : l.big + ', ' + l.sub}. ${repsText(d.key, p)}, rest ${EX[d.key].rest < 120 ? EX[d.key].rest + ' seconds' : '2 minutes'}.</p>${EX[d.key].anim ? animStage(EX[d.key].anim) : ''}${videoCard(d.key)}${guide(d.key, true)}`, EX[d.key].name);
  },
  close() { closeSheet(); },
  anim() { reel.paused = !reel.paused; drawStages(); },
  start() { startWorkout(false); },
  short() { startWorkout(true); },
  walk() {
    const c = S.cur, w = c.walk, now = Date.now();
    if (w && w.end) c.walk = { left: Math.max(0, (w.end - now) / 1000) };
    else c.walk = { end: now + (w ? w.left : warmupFor(c.short)[0].secs) * 1000 };
    save(); render();
  },
  warmNext() { const c = S.cur; c.walk = null; if (c.warm < warmupFor(c.short).length - 1) c.warm++; else c.phase = 'ex'; save(); render(true); },
  warmBack() { S.cur.warm--; save(); render(true); },
  set() { setDone(); save(); render(); },
  dot(d) {
    const it = S.cur.items[S.cur.i], i = +d.i;
    if (i === it.done) setDone();
    else if (i === it.done - 1) { it.done--; it.all = null; S.cur.rest = null; }
    save(); render();
  },
  reps(d) { const it = S.cur.items[S.cur.i]; it.all = d.v === '1'; save(); render(); },
  next() { const c = S.cur; if (c.i < c.items.length - 1) { c.i++; save(); render(true); } else finish(); },
  more() { const r = S.cur.rest; r.end += 30000; r.total += 30; r.beat = 0; save(); tick(); },
  skip() { S.cur.rest = null; save(); tick(); },
  up() { const k = S.cur.items[S.cur.i].key; applyLoad(S, k, stepUp(k, S.ex[k]), S.cur.week); save(); render(); },
  later() { S.cur.items[S.cur.i].later = true; save(); render(); },
  heavy() { const k = S.cur.items[S.cur.i].key; applyLoad(S, k, stepDown(k, S.ex[k]), S.cur.week); save(); render(); },
  pin(d) { const it = S.cur.items[S.cur.i]; it.pin = Math.min(30, Math.max(1, (it.pin || 1) + +d.v)); document.getElementById('pinv').textContent = it.pin; },
  pinSave() {
    const it = S.cur.items[S.cur.i], pin = it.pin || 1;
    if (S.ex[it.key].pin !== pin) applyLoad(S, it.key, { kg: null, pin, bonus: 0 }, S.cur.week);
    it.editPin = false; save(); render();
  },
  pinEdit() { const it = S.cur.items[S.cur.i]; it.pin = S.ex[it.key].pin; it.editPin = true; render(); },
  quit() {
    const ok = countsAsWorkout(S.cur);
    openSheet(`<h2>Leave this workout?</h2><p class="quiet">${practice() ? 'This is practice, so nothing is saved.' : ok ? 'You finished enough for it to count.' : 'Finish at least 2 exercises for it to count.'}</p><button class="btn" data-act="close">Keep going</button>${ok ? '<button class="btn alt" data-act="finishNow">Finish now</button>' : ''}<button class="btn plain" data-act="drop">Leave without saving</button>`, 'Leave this workout');
  },
  finishNow() { closeSheet(); finish(); },
  drop() { closeSheet(); S.cur = null; if (practice()) S = freshState(); save(); view = 'home'; letSleep(); render(true); },
  seeBird() { ACT.home(); progView = 'bird'; tab = 'Progress'; render(true); },
  home() { view = 'home'; tab = 'Today'; if (!practice()) picked = S.next; render(true); }
};
document.addEventListener('click', ev => {
  if (ev.target === $sheet) return closeSheet();
  const b = ev.target.closest('[data-act]');
  if (!b) return;
  if (!audio && window.AudioContext) { try { audio = new AudioContext(); } catch (e) { audio = null; } }
  ACT[b.dataset.act](b.dataset);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$sheet.hidden) closeSheet(); });

function render(top) {
  const c = S.cur;
  $app.innerHTML = view === 'run' ? (c.phase === 'warm' ? warmScreen() : exScreen()) : view === 'done' ? doneScreen() : { Today: todayTab, Workout: workoutTab, Food: foodTab, Shop: shopTab, Progress: progressTab, Settings: settingsTab }[tab]();
  if (view === 'home' && tab === 'Shop') showAisle(aisle);
  if (top) { scrollTo(0, 0); reel.t = 0; }
  drawStages();
  tick();
}
/* Forms by their data-form name; filled in by the other files. */
const FORM = {};
document.addEventListener('submit', ev => { const f = FORM[ev.target.dataset.form]; if (f) { ev.preventDefault(); f(ev.target); } });
/* The calendar shows which days Keel was opened. */
function markSeen() { if (!practice() && !S.seen[today()]) { S.seen[today()] = 1; save(); } }
function boot() {
  markSeen();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  render(); if (view === 'run') keepAwake();
  if (SYNC.bad !== 'other') SYNC.bad = '';
  syncNow();
}

/* Opening screen: about a second, or tap to skip. Not shown when returning to a workout. */
const $splash = document.getElementById('splash');
const hideSplash = () => { $splash.classList.add('gone'); setTimeout(() => $splash.remove(), 350); };
if (view === 'run') $splash.remove(); else { setTimeout(hideSplash, 1300); $splash.addEventListener('click', hideSplash); }

/* A new day while the app stayed open. */
let shownDay = today();
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && today() !== shownDay) { shownDay = today(); if (view === 'home') { S = load(); markSeen(); picked = S.next; render(true); } }
});

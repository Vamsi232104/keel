'use strict';
/* Keel - rules only, no screen code. See SPEC.md sections 3 to 5. */

const DAY = 86400000;
const KG_MAX = 20, KG_MIN = 2, KG_STEP = 2;

function ymd(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
/* noon avoids any clock-change problem when counting days */
function toDate(s) { const p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2], 12); }
function dayGap(a, b) { return Math.round((toDate(b) - toDate(a)) / DAY); }
function addDays(s, n) { const d = toDate(s); d.setDate(d.getDate() + n); return ymd(d); }
function mondayOf(s) { return addDays(s, -((toDate(s).getDay() + 6) % 7)); }

function freshState() {
  const ex = {};
  Object.keys(EX).forEach(k => {
    if (EX[k].follows) return;
    ex[k] = { kg: EX[k].kg || null, pin: null, bonus: 0, since: 1, streak: 0, up: false, times: 0 };
  });
  return { v: 1, next: 1, sessions: [], ex, cur: null, sleep: {}, moved: null, food: {}, seen: {} };
}

/* Training weeks: only weeks with a workout count, plus the one we are in. */
function trainingWeek(st, today) {
  const now = mondayOf(today);
  const past = new Set(st.sessions.map(s => mondayOf(s.date)).filter(m => m < now));
  return past.size + 1;
}

function setsFor(week, index) {
  if (week <= 2) return 2;
  if (week <= 8) return 3;
  return index < 2 ? 4 : 3;
}

/* Which exercises a workout has today. */
function exercisesFor(st, w, today, short) {
  const week = trainingWeek(st, today);
  const last = st.sessions[st.sessions.length - 1];
  const w2Yesterday = !!last && last.w === 2 && dayGap(last.date, today) === 1;
  let keys = WORKOUTS[w].ex.map(k => (k === 'stepup' && week >= 9) ? 'split' : k);
  if (w === 3 && w2Yesterday) keys = keys.filter(k => k !== 'rdlLight');
  if (short) keys = keys.slice(0, 2);
  return keys.map((key, i) => ({ key, sets: short ? 2 : setsFor(week, i) }));
}

/* The 10-minute version keeps a 1-minute walk and the light first set. */
function warmupFor(short) {
  return short ? WARMUP.filter(s => s.short).map(s => s.secs ? Object.assign({}, s, { secs: s.short }) : s) : WARMUP;
}

/* Can a workout be started today? */
function canStart(st, today) {
  const dow = toDate(today).getDay();
  const days = st.sessions.map(s => s.date);
  if (days.includes(today)) return { ok: false, why: 'Done for today. Rest well.' };
  if (dow === 0) return { ok: false, why: 'Sunday is always rest.' };
  const done = days.filter(d => mondayOf(d) === mondayOf(today)).length;
  if (done >= 3) return { ok: false, why: '3 of 3 done this week. Rest until Monday.' };
  if (days.includes(addDays(today, -1)) && days.includes(addDays(today, -2)))
    return { ok: false, why: 'Two days in a row done. Rest today.' };
  const due = done < [0, 1, 1, 2, 2, 3, 3][dow];
  return { ok: true, due, done };
}

/* The next day a workout is planned, looking ahead from tomorrow. */
function nextPlanned(st, today) {
  for (let i = 1; i <= 9; i++) { const d = addDays(today, i), c = canStart(st, d); if (c.ok && c.due) return d; }
  return null;
}
function doneThisWeek(st, today) { return st.sessions.filter(s => mondayOf(s.date) === mondayOf(today)); }
function goodWeeks(st) {
  const n = {};
  st.sessions.forEach(s => { const m = mondayOf(s.date); n[m] = (n[m] || 0) + 1; });
  return Object.values(n).filter(c => c >= 3).length;
}

/* Calendar colour of a day. A missed day is never marked as missed. */
function dayState(st, d, today) {
  if (d < START_DATE || d > today) return '';
  if (st.sessions.some(s => s.date === d)) return 'did';
  const here = d === today || toDate(d).getDay() === 0 || st.seen[d] || st.sleep[d] !== undefined || st.food[d];
  return here ? 'off' : 'away';
}
/* Starting weight: the last weigh-in up to the start day, or else the first one. */
function startWeighIn(days, start) { const b = days.filter(d => d <= start); return b.length ? b[b.length - 1] : days[0]; }
/* Not going up: the last two weigh-ins against the two from two weeks or more earlier. Pairs, because one day can be off by a kilo. */
function weightFlat(w) {
  const days = Object.keys(w).sort(), last = days[days.length - 1], old = days.filter(d => dayGap(d, last) >= 14).slice(-2);
  const now = days.slice(-2), mean = a => a.reduce((s, d) => s + w[d], 0) / a.length;
  return old.length === 2 && !now.includes(old[1]) && mean(now) - mean(old) < .2;
}
function backupDue(st, last, today) { const from = last || (st.sessions[0] && st.sessions[0].date); return !!from && dayGap(from, today) >= 30; }

/* Two weeks or more away: first workout back is one step lighter. */
function needsEasyReturn(st, today) {
  const last = st.sessions[st.sessions.length - 1];
  return !!last && dayGap(last.date, today) >= 14;
}

function stepDown(key, p) {
  const n = Object.assign({}, p), t = EX[key].load;
  if (t === 'cable') { if (n.pin) n.pin = Math.max(1, n.pin - 1); }
  else if (t === 'body') {
    if (n.kg === null) n.bonus = Math.max(0, n.bonus - 2);
    else if (n.kg > 4) n.kg -= KG_STEP;
    else { n.kg = null; n.bonus = 6; }
  } else n.kg = Math.max(KG_MIN, n.kg - KG_STEP);
  return n;
}
function stepUp(key, p) {
  const n = Object.assign({}, p), t = EX[key].load;
  if (t === 'cable') { if (n.pin) n.pin += 1; }
  else if (t === 'body' && n.kg === null) {
    if (n.bonus < 6) n.bonus += 2; else { n.kg = 4; n.bonus = 0; }
  } else n.kg = Math.min(KG_MAX, n.kg + KG_STEP);
  return n;
}
function sameLoad(a, b) { return a.kg === b.kg && a.pin === b.pin && a.bonus === b.bonus; }

/* The load to use now; the light deadlift follows the main one. */
function loadOf(st, key, easy) {
  const e = EX[key];
  if (e.follows) {
    const base = loadOf(st, e.follows, easy);
    return Object.assign({}, base, { kg: Math.max(KG_MIN, base.kg - KG_STEP) });
  }
  return easy ? stepDown(key, st.ex[key]) : st.ex[key];
}

function loadText(key, p) {
  const t = EX[key].load;
  if (t === 'cable') return p.pin ? { big: 'Pin ' + p.pin, sub: 'on the cable tower' } : { big: 'Set pin', sub: EX[key].tip };
  if (p.kg === null) return { big: 'Bodyweight', sub: 'no dumbbells' };
  return { big: p.kg + ' kg', sub: t === 'single' ? 'one dumbbell' : 'in each hand' };
}
function repsText(key, p) {
  const e = EX[key], b = p.bonus || 0;
  const r = e.lo === e.hi ? String(e.hi + b) : (e.lo + b) + '-' + (e.hi + b);
  return r + (e.unit ? ' ' + e.unit : ' reps');
}
function topRep(key, p) { return EX[key].hi + (p.bonus || 0); }

/* Weight goes up only after 3 training weeks (weeks 1-2 excluded) AND two good sessions running. */
function weeksAtLoad(p, week) { return week - Math.max(p.since, 3); }
function checkIncrease(st, key, week) {
  const p = st.ex[key];
  if (!p || p.up) return !!(p && p.up);
  if (weeksAtLoad(p, week) >= 3 && p.streak >= 2 && !sameLoad(p, stepUp(key, p))) p.up = true;
  return p.up;
}
function isStuck(st, key, week) {
  const p = st.ex[key];
  return !!p && !p.up && weeksAtLoad(p, week) >= 6;
}
function applyLoad(st, key, next, week) {
  const p = st.ex[key];
  p.kg = next.kg; p.pin = next.pin; p.bonus = next.bonus;
  p.since = week; p.streak = 0; p.up = false;
}

/* Finishing early still counts when at least two exercises are complete. */
function completed(cur) { return cur.items.filter(it => it.done >= it.sets); }
function countsAsWorkout(cur) { return completed(cur).length >= 2; }

/* About how many kg this exercise moved: dumbbells only, both hands and both sides. */
function liftedIn(st, cur, it) {
  const e = EX[it.key], p = loadOf(st, it.key, cur.easy);
  if (e.load === 'cable' || p.kg === null) return 0;
  const reps = (it.all === false ? e.lo : e.hi) + (p.bonus || 0);
  return p.kg * (e.load === 'single' ? 1 : 2) * reps * (/^per /.test(e.unit || '') ? 2 : 1) * it.sets;
}
function finishSession(st, cur, secs) {
  const kg = completed(cur).reduce((n, it) => n + liftedIn(st, cur, it), 0);
  completed(cur).forEach(it => {
    const p = st.ex[it.key];
    if (!p) return;
    if (!p.first) p.first = { kg: p.kg, pin: p.pin, bonus: p.bonus };
    const h = p.hist || (p.hist = []);
    if (!h.length || !sameLoad(h[h.length - 1], p)) h.push({ d: cur.date, kg: p.kg, pin: p.pin, bonus: p.bonus });
    p.times += 1;
    if (!cur.easy && it.all !== null) p.streak = it.all ? p.streak + 1 : 0;
  });
  st.sessions.push({ date: cur.date, w: cur.w, short: cur.short, done: completed(cur).map(i => i.key), secs, kg });
  st.next = cur.w % 3 + 1;
  st.cur = null;
}

'use strict';
/* Keel - Progress tab. Weight and notes are kept apart from the workouts, so they save from the first day. */

const MOREKEY = KEY + '_more';
const freshMore = () => ({ weights: {}, notes: {}, quotes: [], videos: {}, backup: null, badges: {}, feathers: 0 });
let MORE = (() => {
  try { const m = JSON.parse(localStorage.getItem(MOREKEY)); if (m && m.weights) return Object.assign(freshMore(), m); } catch (e) { /* start empty */ }
  return freshMore();
})();
function saveMore() { localStorage.setItem(MOREKEY, JSON.stringify(MORE)); syncSoon(); }

const kg = n => n.toFixed(1) + ' kg';
const shortDay = d => dayName(d, { day: 'numeric', month: 'short' });

/* ---------- calendar ---------- */
let month = null;
const monthNow = () => (practice() ? START_DATE : today()).slice(0, 7);
function calendar() {
  const m = month || monthNow(), first = m + '-01', lead = (toDate(first).getDay() + 6) % 7;
  const cells = [];
  for (let i = 0, d = first; d.slice(0, 7) === m; d = addDays(first, ++i)) {
    const st = dayState(S, d, today()), word = { did: 'workout done', off: 'rest', away: 'not logged in' }[st];
    cells.push(`<button class="day ${st} ${d === today() ? 'now' : ''} ${MORE.notes[d] ? 'noted' : ''}" data-act="day" data-d="${d}" ${i ? '' : `style="grid-column:${lead + 1}"`} ${d > today() ? 'disabled' : ''} aria-label="${dayName(d, LONG)}${word ? ', ' + word : ''}">${i + 1}</button>`);
  }
  return `<section class="block"><div class="monthbar"><h2>${dayName(first, { month: 'long', year: 'numeric' })}</h2><button class="icon" data-act="month" data-v="-1" aria-label="Month before" ${m <= START_DATE.slice(0, 7) ? 'disabled' : ''}>${icon('left')}</button><button class="icon" data-act="month" data-v="1" aria-label="Next month" ${m >= monthNow() ? 'disabled' : ''}>${icon('right')}</button></div>
    <div class="cal"><div class="dows" aria-hidden="true">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(l => `<span>${l}</span>`).join('')}</div>${cells.join('')}</div>
    <div class="key"><span><i class="did"></i>Workout</span><span><i class="off"></i>Rest</span><span><i class="away"></i>Not logged in</span></div></section>`;
}

/* ---------- weight ---------- */
let pointed = null;
const weighDays = () => Object.keys(MORE.weights).sort();
function chart(days) {
  const W = 340, H = 176, L = 30, R = 330, T = 12, B = 146, v = days.map(d => MORE.weights[d]);
  let lo = Math.floor(Math.min(...v) - .3), hi = Math.ceil(Math.max(...v) + .3);
  while (hi - lo < 3) { if (hi - Math.max(...v) <= Math.min(...v) - lo) hi++; else lo--; }
  const step = Math.ceil((hi - lo) / 4), span = dayGap(days[0], days[days.length - 1]);
  const x = d => L + 8 + (R - L - 16) * dayGap(days[0], d) / span, y = n => B - (B - T) * (n - lo) / (hi - lo);
  const grid = [];
  for (let n = lo; n <= hi; n += step) grid.push(`<path d="M${L} ${y(n)}H${R}" stroke="#263A55"/><text x="${L - 7}" y="${y(n) + 4}" text-anchor="end">${n}</text>`);
  const on = days.includes(pointed) ? pointed : days[days.length - 1];
  const dots = days.map(d => `<circle class="${d === on ? 'on' : ''}" data-d="${d}" data-x="${x(d).toFixed(1)}" cx="${x(d).toFixed(1)}" cy="${y(MORE.weights[d]).toFixed(1)}" r="${d === on ? 6.500 : days.length > 14 ? 0 : 4}"/>`).join('');
  return `<svg class="wchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Weight from ${kg(v[0])} on ${shortDay(days[0])} to ${kg(v[v.length - 1])} on ${shortDay(days[days.length - 1])}">${grid.join('')}<path class="wline" d="${days.map((d, i) => (i ? 'L' : 'M') + x(d).toFixed(1) + ' ' + y(MORE.weights[d]).toFixed(1)).join('')}"/>${dots}<text x="${x(days[0])}" y="${H - 8}">${shortDay(days[0])}</text><text x="${x(days[days.length - 1])}" y="${H - 8}" text-anchor="end">${shortDay(days[days.length - 1])}</text></svg>`;
}
function weightRead(days) {
  const d = days.includes(pointed) ? pointed : days[days.length - 1];
  return `<b class="num">${MORE.weights[d].toFixed(1)}</b><span>kg<small>${d === today() ? 'today' : shortDay(d)}</small></span>`;
}
function weightBlock() {
  const days = weighDays(), has = MORE.weights[today()] !== undefined;
  const button = `<button class="btn ${days.length ? 'alt' : ''}" data-act="weigh">${has ? "Change today's weight" : 'Add your weight'}</button>`;
  if (!days.length) return `<section class="block"><h2>Your weight</h2><p class="quiet">Weigh yourself once a week, on Sunday morning before food. Your first Sunday is 3 January.</p>${button}</section>`;
  const from = startWeighIn(days, START_DATE), last = days[days.length - 1], diff = Math.round((MORE.weights[last] - MORE.weights[from]) * 10) / 10;
  const line = last === from ? 'This is your starting weight.' : diff === 0 ? 'The same as when you started.' : `${diff > 0 ? 'Up' : 'Down'} ${kg(Math.abs(diff))} since you started`;
  return `<section class="block"><h2>Your weight</h2><div class="wread" id="wread">${weightRead(days)}</div><p class="quiet">${line}</p>
    ${days.length > 1 ? chart(days) : ''}${weightFlat(MORE.weights) ? '<p class="note">Your weight has not gone up for about 2 weeks. Eat more rice at lunch, or add a second shake.</p>' : ''}
    ${button}<button class="link" data-act="weighs" style="justify-self:center">All weigh-ins</button></section>`;
}

/* ---------- weights lifted, sleep, note ---------- */
function shortLoad(k, p) { return (p.kg === null && EX[k].load === 'body' ? 'Bodyweight' : loadText(k, p).big) + (p.bonus ? ` +${p.bonus} reps` : ''); }
const rank = p => (p.kg || 0) * 100 + (p.pin || 0) * 100 + (p.bonus || 0);
function liftBlock() {
  const keys = Object.keys(S.ex).filter(k => S.ex[k].first), up = keys.filter(k => rank(S.ex[k]) > rank(S.ex[k].first));
  if (!keys.length) return `<section class="block"><h2>Getting stronger</h2><p class="quiet">After your first workout, you will see your starting weight next to your weight now.</p></section>`;
  const list = up.concat(keys.filter(k => !up.includes(k)));
  return `<section class="block"><h2>Getting stronger</h2><p class="quiet">${up.length ? `${up.length} of ${keys.length} exercises went up` : 'Your first increase comes after about 5 weeks, and this is normal'}. Tap one to see its graph.</p>
    <table class="lifts"><thead><tr><th scope="col">Exercise</th><th scope="col">Start</th><th scope="col">Now</th></tr></thead><tbody>${list.map(k => `<tr><th scope="row"><button data-act="lift" data-key="${k}">${EX[k].name}</button></th><td>${shortLoad(k, S.ex[k].first)}</td><td class="${up.includes(k) ? 'up' : ''}">${shortLoad(k, S.ex[k])}</td></tr>`).join('')}</tbody></table></section>`;
}
function sleepBlock() {
  const days = Array.from({ length: 14 }, (_, i) => addDays(today(), i - 13)).filter(d => d >= START_DATE), said = days.filter(d => S.sleep[d] !== undefined), good = said.filter(d => S.sleep[d]);
  if (!said.length) return `<section class="block"><h2>Sleep</h2><p class="quiet">Answer the sleep question on Today each morning, and your nights show here.</p></section>`;
  return `<section class="block"><h2>Sleep</h2><p class="quiet">7 hours or more on ${good.length} of ${said.length} nights${days.length === 14 ? ', last 2 weeks' : ''}</p>
    <div class="nights" role="img" aria-label="${good.length} good nights of ${said.length}">${days.map(d => `<i class="${S.sleep[d] === undefined ? '' : S.sleep[d] ? 'good' : 'low'}"></i>`).join('')}</div><div class="key"><span><i class="did"></i>7 hours</span><span><i class="low"></i>Less</span><span><i class="away"></i>No answer</span></div></section>`;
}
const noteBox = (d, label) => `<textarea data-note="${d}" maxlength="500" rows="3" placeholder="How did it feel? Anything to remember?" aria-label="${label}">${esc(MORE.notes[d] || '')}</textarea>`;

/* Each column is a week, each block a workout. */
function weeksBlock() {
  const now = mondayOf(today()), cols = Array.from({ length: 10 }, (_, i) => addDays(now, (i - 9) * 7)).filter(m => m >= START_DATE);
  while (cols.length < 10) cols.push(addDays(cols[cols.length - 1] || START_DATE, cols.length ? 7 : 0));
  const count = m => S.sessions.filter(s => mondayOf(s.date) === m).length;
  return `<section class="block"><h2>Workouts each week</h2><div class="weeks" role="img" aria-label="${cols.filter(m => m <= now).map(m => `Week of ${shortDay(m)}: ${count(m)}`).join(', ')}">${cols.map((m, i) => `<div class="${m > now ? 'later' : ''}">${[2, 1, 0].map(b => `<i class="${b < count(m) ? 'on' : ''}"></i>`).join('')}<span>${i % 3 === 0 ? shortDay(m) : ''}</span></div>`).join('')}</div><p class="small quiet">3 blocks make a good week.</p></section>`;
}
/* Every change of weight for one exercise, as steps. */
function liftChart(k) {
  const h = S.ex[k].hist || [], W = 340, L = 12, R = 328, T = 34, B = 136, a = h[0].d, span = Math.max(1, dayGap(a, today()));
  const v = h.map(rankSteps), lo = Math.min(...v), hi = Math.max(...v), x = d => L + (R - L) * dayGap(a, d) / span, y = n => hi === lo ? 90 : B - (B - T) * (n - lo) / (hi - lo);
  let p = `M${L} ${y(v[0])}`;
  h.forEach((c, i) => { if (i) p += `H${x(c.d).toFixed(1)}V${y(v[i]).toFixed(1)}`; });
  p += `H${R}`;
  /* Label the first and the last, and the ones between when there is room. */
  let used = -99;
  const marks = h.map((c, i) => {
    const cx = x(c.d), last = i === h.length - 1, room = i === 0 || (cx - used > 58 && (last || x(h[h.length - 1].d) - cx > 58)) || last;
    if (room) used = cx;
    const end = cx > R - 80;
    return `<circle cx="${cx.toFixed(1)}" cy="${y(v[i]).toFixed(1)}" r="5"/>${room ? `<text class="load" x="${(end ? Math.min(cx + 4, R) : Math.max(L - 4, cx - 4)).toFixed(1)}" y="${(y(v[i]) - 12).toFixed(1)}" text-anchor="${end ? 'end' : 'start'}">${shortLoad(k, c)}</text>` : ''}`;
  }).join('');
  return `<svg class="wchart2" viewBox="0 0 ${W} 170" role="img" aria-label="${h.map(c => `${shortDay(c.d)}: ${shortLoad(k, c)}`).join(', ')}"><path d="${p}V${B + 14}H${L}Z" fill="#4FD8C4" opacity=".13"/><path class="wline" d="${p}"/>${marks}<text x="${L}" y="166">${shortDay(a)}</text><text x="${R}" y="166" text-anchor="end">Today</text></svg>`;
}
const rankSteps = p => p.pin || (p.kg === null ? (p.bonus || 0) / 2 : p.kg / 2 + 4 + (p.bonus || 0) / 8);

let progView = 'bird';
function progressTab() {
  const good = practice() ? 0 : goodWeeks(S), n = S.sessions.length;
  const body = progView === 'bird' ? featherView() : progView === 'body' ? weightBlock() + liftBlock()
    : `<section class="goodweeks"><b class="num">${good}</b><div><h2>${good === 1 ? 'Good week' : 'Good weeks'}</h2><p class="quiet">${practice() ? 'Do 3 workouts in a week to earn one. Starts Monday 4 January.' : `Training week ${week()}, ${n} ${n === 1 ? 'workout' : 'workouts'} done`}</p></div></section>
    ${calendar()}
    <section class="block"><h2>Today's note</h2>${noteBox(today(), "Today's note")}<p class="small quiet">Saves by itself. Tap a day in the calendar to read old notes.</p></section>
    ${weeksBlock()}${sleepBlock()}`;
  return `<main class="prog"><div class="headrow"><h1>Progress</h1>${gear()}</div>
    <div class="switch wide" role="group" aria-label="Show">${[['bird', 'Peacock'], ['days', 'Calendar'], ['body', 'Body']].map(([v, t]) => `<button data-act="progView" data-v="${v}" aria-pressed="${progView === v}">${t}</button>`).join('')}</div>
    ${body}</main><div class="dock">${tabs()}</div>`;
}

/* ---------- Today: weigh-in on Sundays, backup once a month ---------- */
function reminders() {
  let h = installLine();
  if (toDate(today()).getDay() === 0 && today() >= addDays(START_DATE, -1) && MORE.weights[today()] === undefined)
    h += '<section class="line"><span>Sunday weigh-in<small>In the morning, before food.</small></span><button data-act="weigh">Add</button></section>';
  if (!practice() && backupDue(S, lastCopy(), today()))
    h += `<section class="line"><span>Save a backup<small>${lastCopy() ? 'The last one was ' + shortDay(lastCopy()) + '.' : 'It keeps your progress safe.'}</small></span><button data-act="backup">Save</button></section>`;
  return h + syncReminder();
}

/* ---------- actions ---------- */
const sheetTop = t => `<div class="bar"><h2 style="flex:1">${t}</h2><button class="icon" data-act="close" aria-label="Close">${icon('x')}</button></div>`;
Object.assign(ACT, {
  progView(d) { progView = d.v; render(true); },
  lift(d) {
    const p = S.ex[d.key], up = rank(p) > rank(p.first);
    openSheet(`${sheetTop(EX[d.key].name)}<p class="quiet">${up ? `From ${shortLoad(d.key, p.first)} to ${shortLoad(d.key, p)}` : `${shortLoad(d.key, p)} since you started`}, done ${p.times} ${p.times === 1 ? 'time' : 'times'}</p>${p.hist ? liftChart(d.key) : ''}`, EX[d.key].name);
  },
  month(d) { const [y, m] = (month || monthNow()).split('-').map(Number); month = ymd(new Date(y, m - 1 + +d.v, 1, 12)).slice(0, 7); render(); },
  day(d) {
    const s = S.sessions.find(x => x.date === d.d), sl = S.sleep[d.d], ate = Object.keys((S.food[d.d] || { done: {} }).done).length, w = MORE.weights[d.d];
    const rows = [];
    if (s) rows.push(['Workout', `${s.w}${s.short ? ', 10-minute version' : ''}, ${Math.max(1, Math.round(s.secs / 60))} min`], ['Exercises', s.done.map(k => EX[k].name).join(', ')]);
    if (sl !== undefined) rows.push(['Sleep', sl ? '7 hours or more' : 'Less than 7 hours']);
    if (ate) rows.push(['Food', `${ate} ${ate === 1 ? 'meal' : 'meals'} eaten`]);
    if (w !== undefined) rows.push(['Weight', kg(w)]);
    openSheet(`${sheetTop(dayName(d.d, LONG))}${rows.length ? `<dl class="sizes">${rows.map(r => `<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')}</dl>` : `<p class="quiet">${dayState(S, d.d, today()) === 'away' ? 'Not logged in. That is fine.' : 'Nothing to show for this day.'}</p>`}<h2 style="font-size:19px">Note</h2>${noteBox(d.d, 'Note')}`, dayName(d.d, LONG));
  },
  weigh() {
    const days = weighDays(), now = MORE.weights[today()] !== undefined ? MORE.weights[today()] : days.length ? MORE.weights[days[days.length - 1]] : '';
    openSheet(`${sheetTop('Your weight today')}<p class="quiet">In the morning, before food, with light clothes.</p><form class="weigh" data-form="weigh"><button type="button" data-act="nudge" data-v="-0.1" aria-label="Less">−</button><label><input name="kg" inputmode="decimal" autocomplete="off" maxlength="5" value="${now === '' ? '' : now.toFixed(1)}" placeholder="0.0" aria-label="Weight in kg" aria-describedby="kgerr"><span>kg</span></label><button type="button" data-act="nudge" data-v="0.1" aria-label="More">+</button><p id="kgerr" class="aqua small" aria-live="polite"></p><button class="btn">Save</button></form>`, 'Your weight today');
    if (now === '') document.querySelector('.weigh input').focus();
  },
  nudge(d) { const i = document.querySelector('.weigh input'), n = parseFloat(i.value.replace(',', '.')); if (n) i.value = (n + +d.v).toFixed(1); else i.focus(); },
  weighs() {
    openSheet(`${sheetTop('All weigh-ins')}<ul class="meals shop">${weighDays().reverse().map(d => `<li><span class="wrow"><b class="num">${kg(MORE.weights[d])}</b><span class="quiet">${dayName(d, { weekday: 'short', day: 'numeric', month: 'long' })}</span></span><button class="side" data-act="dropWeigh" data-d="${d}" aria-label="Remove ${shortDay(d)}">${icon('x', 18)}</button></li>`).join('')}</ul>`, 'All weigh-ins');
  },
  dropWeigh(d) { delete MORE.weights[d.d]; pointed = null; saveMore(); render(); if (weighDays().length) ACT.weighs(); else closeSheet(); }
});
FORM.weigh = f => {
  const n = Math.round(parseFloat(f.kg.value.replace(',', '.')) * 10) / 10;
  if (!(n >= 30 && n <= 200)) { document.getElementById('kgerr').textContent = 'Type your weight in kg, for example 60.5'; f.kg.focus(); return; }
  MORE.weights[today()] = n; pointed = null; saveMore(); closeSheet(); render();
};
/* Notes save while typing. The same day can be open in two places. */
document.addEventListener('input', ev => {
  const d = ev.target.dataset && ev.target.dataset.note;
  if (!d) return;
  const t = ev.target.value;
  if (t.trim()) MORE.notes[d] = t; else delete MORE.notes[d];
  saveMore();
  document.querySelectorAll(`[data-note="${d}"]`).forEach(b => { if (b !== ev.target) b.value = t; });
  const cell = document.querySelector(`.day[data-d="${d}"]`);
  if (cell) cell.classList.toggle('noted', !!t.trim());
});
/* Touch or slide on the graph to read each weigh-in. */
function pointAt(ev) {
  const svg = ev.target.closest && ev.target.closest('.wchart');
  if (!svg || (ev.type === 'pointermove' && ev.pointerType === 'touch' && !ev.pressure)) return;
  const b = svg.getBoundingClientRect(), x = (ev.clientX - b.left) * 340 / b.width;
  const near = [...svg.querySelectorAll('circle')].reduce((a, c) => Math.abs(c.dataset.x - x) < Math.abs(a.dataset.x - x) ? c : a);
  if (near.dataset.d === pointed) return;
  pointed = near.dataset.d;
  const many = weighDays().length > 14;
  svg.querySelectorAll('circle').forEach(c => { const on = c === near; c.classList.toggle('on', on); c.setAttribute('r', on ? 6.5 : many ? 0 : 4); });
  document.getElementById('wread').innerHTML = weightRead(weighDays());
}
document.addEventListener('pointerdown', pointAt);
document.addEventListener('pointermove', pointAt);

'use strict';
/* Keel - Food and Shop tabs. Meals and list items are in data.js. */

const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

/* ---------- Food rules ---------- */
function mealsFor(st, day) {
  const plan = WEEKFOOD[toDate(day).getDay()], log = st.food[day] || {}, swap = log.swap || {}, b = BREAKFAST[plan.b];
  const l = swap.lunch || plan.lunch, d = swap.dinner || plan.dinner, list = [];
  if (trainsOn(st, day)) list.push({ id: 'pre', slot: 'Before the workout', name: 'Banana and coffee', how: 'Then train at 6:15' });
  list.push({ id: 'breakfast', slot: 'Breakfast', name: b.name, how: b.how });
  list.push({ id: 'lunch', slot: 'Lunch', name: PROTEIN[l].lunch, how: `${SIZE[l]}, big bowl of rice, salad`, kind: l, swapped: l !== plan.lunch });
  list.push({ id: 'shake', slot: 'Snack', name: 'Shake', how: '1 big glass' });
  list.push({ id: 'dinner', slot: 'Dinner', name: PROTEIN[d].dinner + ' with rice and dal', how: `${SIZE[d]}, small bowl of rice, bowl of dal`, kind: d, swapped: d !== plan.dinner });
  if (log.extra) list.push({ id: 'extra', slot: 'Extra', name: 'Second shake', how: 'For a meal you missed' });
  return list;
}
/* The pre-workout shows only on a day you train: due and not moved, or already trained. */
function trainsOn(st, day) {
  if (st.sessions.some(s => s.date === day) || (st.cur && st.cur.date === day)) return true;
  if (day < START_DATE) return [1, 3, 5].includes(toDate(day).getDay());
  const c = canStart(st, day);
  return !!(c.ok && c.due && st.moved !== day);
}
/* Meat or fish to move from the freezer tonight. */
function thawFor(st, day) {
  const plan = WEEKFOOD[toDate(day).getDay()], swap = (st.food[day] || {}).swap || {};
  return [...new Set([swap.lunch || plan.lunch, swap.dinner || plan.dinner].map(k => PROTEIN[k].meat).filter(Boolean))];
}
function foodLog() { const d = today(); if (!S.food[d]) S.food[d] = { done: {} }; return S.food[d]; }

/* ---------- Food screens ---------- */
let foodView = 'day';
function foodTab() {
  const body = foodView === 'day' ? foodDay() : foodWeek();
  return `<main><div class="headrow"><h1>Food</h1><div class="switch" role="group" aria-label="Show">${[['day', 'Today'], ['week', 'Full week']].map(([v, n]) => `<button data-act="foodView" data-v="${v}" aria-pressed="${foodView === v}">${n}</button>`).join('')}</div></div>${body}</main><div class="dock">${tabs()}</div>`;
}
function foodDay() {
  const list = mealsFor(S, today()), done = (S.food[today()] || { done: {} }).done, n = list.filter(m => done[m.id]).length;
  const next = list.find(m => !done[m.id]), thaw = thawFor(S, addDays(today(), 1)), extra = list.some(m => m.id === 'extra');
  return `<div><div class="meter" role="img" aria-label="${n} of ${list.length} meals eaten">${list.map(m => `<i class="${done[m.id] ? 'on' : ''}"></i>`).join('')}</div>
      <p class="quiet" style="margin-top:10px">${dayName(today(), { weekday: 'long' })}, ${n === list.length ? 'all meals done. Well eaten.' : `${n} of ${list.length} meals eaten`}</p></div>
    <ul class="meals plan">${list.map(m => `<li class="${done[m.id] ? 'eaten' : ''} ${m === next ? 'next' : ''}"><time>${MEALTIME[m.id].replace(' ', '<small>')}</small></time><div class="meal">
      <button class="eat" data-act="eat" data-id="${m.id}" aria-pressed="${!!done[m.id]}"><span class="tick">${done[m.id] ? icon('check', 20) : ''}</span><span class="what"><small>${m.slot}</small><b>${m.name}</b><small>${m.how}</small></span></button>
      ${m.kind && !done[m.id] ? `<button class="side" data-act="swap" data-id="${m.id}" aria-label="Swap ${m.slot.toLowerCase()}">Swap</button>` : m.id === 'shake' ? '<button class="side" data-act="shakeHow">How</button>' : ''}</div></li>`).join('')}</ul>
    <button class="link" data-act="extra" style="align-self:center">${extra ? 'Remove the second shake' : 'Missed a meal? Add a second shake'}</button>
    ${thaw.length ? `<div class="nextup"><span class="lab">Tonight</span><b>Take out ${thaw.join(' and ')}</b><span class="quiet">Move it from the freezer to the fridge for tomorrow.</span></div>` : ''}
    <button class="btn alt" data-act="portions">How much, and why these times</button>
    ${practice() ? '<p class="note small">Try the ticks now. They are not saved until 4 January.</p>' : ''}`;
}
function foodWeek() {
  const mon = mondayOf(today());
  return `<p class="quiet">Lunch comes with rice and salad, dinner with rice and dal. Shake every day at ${MEALTIME.shake}.</p><div class="weekfood">${[0, 1, 2, 3, 4, 5, 6].map(i => {
    const d = addDays(mon, i), m = mealsFor(S, d), get = id => m.find(x => x.id === id);
    return `<section class="${d === today() ? 'now' : ''}"><h2>${dayName(d, { weekday: 'long' })}${d === today() ? '<span>Today</span>' : ''}</h2><dl><dt>${MEALTIME.breakfast}</dt><dd>${get('breakfast').name}</dd><dt>${MEALTIME.lunch}</dt><dd>${get('lunch').name}</dd><dt>${MEALTIME.dinner}</dt><dd>${PROTEIN[get('dinner').kind].dinner}</dd></dl></section>`;
  }).join('')}</div>`;
}

/* ---------- Shop: kept apart from workouts, and saved from today so you can shop before the start ---------- */
const SHOPKEY = KEY + '_shop';
let SHOP = (() => {
  try { const s = JSON.parse(localStorage.getItem(SHOPKEY)); if (s && s.ticks && Array.isArray(s.mine)) return s; } catch (e) { /* start with an empty list */ }
  return { ticks: {}, mine: [] };
})();
function saveShop() { localStorage.setItem(SHOPKEY, JSON.stringify(SHOP)); syncSoon(); }

/* One page per part of the shop, plus a last page for your own items. "Only if finished" items do not count as left to get. */
let aisle = 0;
const aisles = () => SHOPLIST.concat({ name: 'Mine', pic: 'mine', items: SHOP.mine, mine: true });
const needed = a => a.items.filter(i => !i.home);
const gotIn = a => needed(a).filter(i => SHOP.ticks[i.id]).length;
const cleared = a => needed(a).length > 0 && gotIn(a) === needed(a).length;

function tile(it) {
  const on = !!SHOP.ticks[it.id], sub = it.home ? 'Only if finished' : it.or ? 'or ' + it.or : '';
  return `<button class="tile" data-act="got" data-id="${it.id}" aria-pressed="${on}"><span class="tick">${icon('check', 18)}</span>${pic(it.id, 52)}<b>${it.name}</b>${it.qty ? `<span class="qty">${it.qty}</span>` : ''}${sub ? `<small>${sub}</small>` : ''}</button>`;
}
function extra(it) {
  return `<button class="tile mini" data-act="got" data-id="${it.id}" aria-pressed="${!!SHOP.ticks[it.id]}"><span class="tick">${icon('check', 15)}</span>${pic(it.id, 44)}<b>${it.name}</b><small>${it.why}</small></button>`;
}
function mineRow(it) {
  return `<li><button class="eat" data-act="got" data-id="${it.id}" aria-pressed="${!!SHOP.ticks[it.id]}"><span class="tick">${icon('check', 20)}</span><span class="what"><b>${esc(it.name)}</b></span></button><button class="side" data-act="dropItem" data-id="${it.id}" aria-label="Remove ${esc(it.name)}">${icon('x', 18)}</button></li>`;
}
function minePage() {
  return `${SHOP.mine.length ? `<ul class="meals shop">${SHOP.mine.map(mineRow).join('')}</ul>` : '<p class="quiet">Soap, tissue, anything else you need. Add it here.</p>'}
    <form class="add" data-form="add"><input name="item" maxlength="40" autocomplete="off" enterkeyhint="done" placeholder="Add your own item" aria-label="Add your own item" aria-describedby="adderr"><button class="btn alt">Add</button></form><p id="adderr" class="small aqua" aria-live="polite"></p>
    <div class="nextup"><span class="lab">When you get home</span><b>Freeze in small bags</b><span class="quiet">One palm-size portion of meat or fish in each bag.</span></div>`;
}
function shopHead() {
  const left = aisles().reduce((n, a) => n + needed(a).length - gotIn(a), 0);
  return left ? `${left} ${left === 1 ? 'thing' : 'things'} left to get` : 'You have everything.';
}
function aisleNav() {
  return aisles().map((a, i) => { const n = needed(a).length; return `<button data-act="aisle" data-i="${i}" ${i === aisle ? 'aria-current="true"' : ''} aria-label="${a.name}, ${gotIn(a)} of ${n}">${pic(a.pic, 30)}<span>${a.name}</span><i><u style="transform:scaleX(${n ? gotIn(a) / n : 0})"></u></i></button>`; }).join('');
}
function shopFoot() {
  const all = aisles(), next = all[aisle + 1];
  return next ? `<button class="btn ${cleared(all[aisle]) ? '' : 'alt'}" data-act="aisle" data-i="${aisle + 1}">Next: ${next.name}</button>` : '<button class="btn alt" data-act="newWeek">Start a new week</button>';
}
const countText = a => a.items.length ? `${gotIn(a)} of ${needed(a).length}` : '';
function shopTab() {
  return `<main class="shopmain"><div><h1>Shop</h1><p class="quiet" id="shophead">${shopHead()}</p></div>
    <div class="aisles" id="aisles" role="group" aria-label="Parts of the shop">${aisleNav()}</div>
    <div class="slides">${aisles().map(a => `<section class="slide" aria-label="${a.name}"><h2>${a.mine ? 'My items' : a.name}${a.tip ? `<small>${a.tip}</small>` : ''}<span>${countText(a)}</span></h2>${a.mine ? minePage() : `<div class="tiles">${a.items.map(tile).join('')}</div><h3>Good extras <small>only if you like</small></h3><div class="tiles three">${a.more.map(extra).join('')}</div>`}</section>`).join('')}</div></main>
    <div class="dock"><div class="go" id="shopfoot">${shopFoot()}</div>${tabs()}</div>`;
}
/* Refresh the counts without redrawing the pages, so the swipe position stays. */
function shopCounts() {
  document.getElementById('shophead').textContent = shopHead();
  document.getElementById('aisles').innerHTML = aisleNav();
  document.getElementById('shopfoot').innerHTML = shopFoot();
  document.querySelectorAll('.slide h2 span').forEach((el, i) => { el.textContent = countText(aisles()[i]); });
}
/* Pages differ in length, so the strip takes the height of the open one. */
function fitAisle() {
  const box = document.querySelector('.slides');
  if (box) box.style.height = box.children[aisle].offsetHeight + 'px';
}
function showAisle(i, smooth) {
  const box = document.querySelector('.slides');
  fitAisle();
  box.scrollTo({ left: i * box.clientWidth, behavior: smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant' });
}
document.addEventListener('scroll', ev => {
  const box = ev.target;
  if (!box.classList || !box.classList.contains('slides') || !box.clientWidth) return;
  const i = Math.round(box.scrollLeft / box.clientWidth);
  if (i !== aisle) { aisle = i; shopCounts(); fitAisle(); turned = true; }
}, true);
/* After a swipe, start the new page at its top. */
let turned = false;
document.addEventListener('scrollend', ev => { if (turned && ev.target.classList && ev.target.classList.contains('slides')) { turned = false; scrollTo(0, 0); } }, true);
addEventListener('resize', () => { if (view === 'home' && tab === 'Shop') showAisle(aisle); });

/* ---------- actions ---------- */
Object.assign(ACT, {
  foodView(d) { foodView = d.v; render(true); },
  eat(d) { const l = foodLog(); if (l.done[d.id]) delete l.done[d.id]; else { l.done[d.id] = true; if (navigator.vibrate) navigator.vibrate(30); } save(); render(); },
  extra() { const l = foodLog(); if (l.extra) { delete l.extra; delete l.done.extra; } else l.extra = true; save(); render(); },
  swap(d) {
    const m = mealsFor(S, today()).find(x => x.id === d.id), plan = WEEKFOOD[toDate(today()).getDay()][d.id];
    openSheet(`<div class="bar"><h2 style="flex:1">Swap ${m.slot.toLowerCase()}</h2><button class="icon" data-act="close" aria-label="Close">${icon('x')}</button></div><p class="quiet">Only for today. Pick what you have.</p><div class="choices">${Object.keys(PROTEIN).filter(k => PROTEIN[k][d.id]).map(k => `<button data-act="swapTo" data-id="${d.id}" data-k="${k}" aria-pressed="${k === m.kind}">${PROTEIN[k][d.id]}${k === plan ? '<small>In your plan</small>' : ''}</button>`).join('')}</div>`, 'Swap ' + m.slot);
  },
  swapTo(d) {
    const l = foodLog(), plan = WEEKFOOD[toDate(today()).getDay()][d.id];
    l.swap = l.swap || {};
    if (d.k === plan) delete l.swap[d.id]; else l.swap[d.id] = d.k;
    save(); closeSheet(); render();
  },
  shakeHow() {
    const v = videoOf('shake');
    openSheet(`<div class="bar"><h2 style="flex:1">Your shake</h2><button class="icon" data-act="close" aria-label="Close">${icon('x')}</button></div>
      <a class="video slim" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener"><img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="" onerror="this.remove()"><span class="cap"><span style="flex:1;min-width:0"><b style="font-weight:500">Watch how to make it</b><br><span class="small quiet">${[v.by, v.len].filter(Boolean).join(', ')}</span></span>${icon('out', 20)}</span></a>
      <ol class="how"><li><span>Grind 4 tablespoons of plain quick oats to a powder.</span></li><li><span>Add a big glass of cold whole milk, a banana and 2 tablespoons of peanut butter.</span></li><li><span>Blend for about a minute.</span></li><li><span>For work, keep it cold in your flask, shake it first, and drink it the same day.</span></li></ol>
      <p class="quiet">Bored of it? Add a spoon of cocoa.</p><a class="link" style="text-align:center;line-height:44px" href="https://www.youtube.com/results?search_query=high+protein+shake+without+protein+powder" target="_blank" rel="noopener">More shake videos</a>`, 'Your shake');
  },
  portions() {
    openSheet(`<div class="bar"><h2 style="flex:1">How much to eat</h2><button class="icon" data-act="close" aria-label="Close">${icon('x')}</button></div><dl class="sizes"><dt>Eggs</dt><dd>3 at breakfast, 2 at dinner</dd><dt>Meat or fish</dt><dd>The size of your palm</dd><dt>Rice</dt><dd>Big bowl at lunch, small at dinner</dd><dt>Dal</dt><dd>One full, thick bowl</dd><dt>Yogurt</dt><dd>One bowl</dd><dt>Salad</dt><dd>As much as you like</dd></dl><p class="note">Eat the protein and rice first, because you fill up quickly.</p><h2 style="font-size:20px">Why these times</h2><p class="quiet">Muscle grows best when protein comes in parts through the day, so you eat every 3 to 5 hours. Breakfast comes soon after the workout. Dinner is almost 3 hours before bed, so you sleep better.</p><p class="quiet">An hour early or late is fine.</p>`, 'How much to eat');
  },
  got(d) {
    const on = !SHOP.ticks[d.id];
    if (on) { SHOP.ticks[d.id] = true; if (navigator.vibrate) navigator.vibrate(30); } else delete SHOP.ticks[d.id];
    saveShop();
    document.querySelectorAll('[data-act=got]').forEach(b => { if (b.dataset.id === d.id) { b.setAttribute('aria-pressed', on); b.classList.toggle('pop', on); } });
    shopCounts();
  },
  aisle(d) { showAisle(+d.i, true); scrollTo(0, 0); },
  dropItem(d) { SHOP.mine = SHOP.mine.filter(i => i.id !== d.id); delete SHOP.ticks[d.id]; saveShop(); render(); },
  newWeek() { openSheet(`<h2>Start a new week?</h2><p class="quiet">This clears all the ticks. Your own items stay on the list.</p><button class="btn" data-act="newWeekYes">Clear the ticks</button><button class="btn plain" data-act="close">Keep them</button>`, 'Start a new week'); },
  newWeekYes() { SHOP.ticks = {}; aisle = 0; saveShop(); closeSheet(); render(true); }
});
FORM.add = f => {
  const name = f.item.value.trim();
  if (!name) { document.getElementById('adderr').textContent = 'Type an item first.'; f.item.focus(); return; }
  SHOP.mine.push({ id: 'm' + Date.now().toString(36), name });
  saveShop(); render();
  document.querySelector('.add input').focus({ preventScroll: true });
};
document.addEventListener('input', ev => { if (ev.target.name === 'item') document.getElementById('adderr').textContent = ''; });

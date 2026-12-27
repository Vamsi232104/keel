'use strict';
/* Keel - Settings: backup, own quotes, video links. */

const gear = () => `<button class="icon" data-act="settings" aria-label="Settings">${icon('gear')}</button>`;
let backTo = 'Today';

/* ---------- videos ---------- */
function videoOf(key) {
  const own = MORE.videos[key];
  if (own) return { id: own, by: 'Your video', len: '' };
  return key === 'shake' ? SHAKE_VIDEO : { id: EX[key].video, by: EX[key].by, len: EX[key].len };
}
/* Accepts any normal YouTube link, or nothing. */
function videoId(text) {
  const m = text.trim().match(/^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^#\s]*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})(?![\w-])/);
  return m ? m[1] : null;
}
const videoKeys = () => Object.keys(EX).filter(k => !EX[k].follows).concat('shake');
const videoName = k => k === 'shake' ? 'Shake' : EX[k].name;

/* ---------- backup ---------- */
function backupText() { return JSON.stringify({ app: 'keel', v: 1, saved: today(), state: Object.assign({}, S, { cur: null }), shop: SHOP, more: MORE }); }

/* Rebuild a clean copy from a file: only known fields with the right kind of value are kept. */
function readBackup(text) {
  let b;
  try { b = JSON.parse(text); } catch (e) { return null; }
  if (!b || b.app !== 'keel' || b.v !== 1 || !b.state || !Array.isArray(b.state.sessions)) return null;
  const isDay = d => /^\d{4}-\d\d-\d\d$/.test(d) && ymd(toDate(d)) === d, num = (n, lo, hi) => typeof n === 'number' && n >= lo && n <= hi;
  const map = (o, ok) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, v]) => ok(k, v)));
  const text1 = (t, n) => typeof t === 'string' && t.trim() !== '' && t.length <= n;
  const s = freshState(), f = b.state, shop = b.shop || {}, more = b.more || {};
  const load1 = p => ({ kg: num(p.kg, KG_MIN, KG_MAX) ? p.kg : null, pin: num(p.pin, 1, 30) ? Math.round(p.pin) : null, bonus: num(p.bonus, 0, 6) ? p.bonus : 0 });
  s.next = [1, 2, 3].includes(f.next) ? f.next : 1;
  const used = new Set();
  s.sessions = f.sessions.filter(x => x && isDay(x.date) && [1, 2, 3].includes(x.w) && !used.has(x.date) && used.add(x.date))
    .map(x => ({ date: x.date, w: x.w, short: x.short === true, done: (Array.isArray(x.done) ? x.done : []).filter(k => Object.hasOwn(EX, k)), secs: num(x.secs, 0, 86400) ? x.secs : 0, kg: num(x.kg, 0, 50000) ? x.kg : 0 }))
    .sort((a, c) => a.date < c.date ? -1 : 1);
  Object.keys(s.ex).forEach(k => {
    const p = f.ex && f.ex[k];
    if (!p) return;
    const l = load1(p);
    if (l.kg === null && s.ex[k].kg !== null && EX[k].load !== 'body') l.kg = s.ex[k].kg;
    Object.assign(s.ex[k], l, { since: num(p.since, 1, 2000) ? p.since : 1, streak: num(p.streak, 0, 2000) ? p.streak : 0, up: p.up === true, times: num(p.times, 0, 5000) ? p.times : 0 });
    if (p.first) s.ex[k].first = load1(p.first);
    if (Array.isArray(p.hist)) s.ex[k].hist = p.hist.filter(h => h && isDay(h.d)).map(h => Object.assign({ d: h.d }, load1(h)));
  });
  s.sleep = map(f.sleep, (k, v) => isDay(k) && typeof v === 'boolean');
  s.seen = map(f.seen, (k, v) => isDay(k) && v === 1);
  s.moved = isDay(f.moved || '') ? f.moved : null;
  Object.entries(map(f.food, k => isDay(k))).forEach(([d, x]) => {
    s.food[d] = { done: map(x.done, (k, v) => Object.hasOwn(MEALTIME, k) && v === true), swap: map(x.swap, (k, v) => (k === 'lunch' || k === 'dinner') && Object.hasOwn(PROTEIN, v) && !!PROTEIN[v][k]) };
    if (x.extra === true) s.food[d].extra = true;
  });
  const okId = k => /^[a-z0-9]{1,24}$/i.test(k);
  return {
    saved: isDay(b.saved || '') ? b.saved : null, state: s,
    shop: { ticks: map(shop.ticks, (k, v) => okId(k) && v === true), mine: (Array.isArray(shop.mine) ? shop.mine : []).filter(i => i && okId(String(i.id)) && text1(i.name, 40)).map(i => ({ id: String(i.id), name: i.name })) },
    more: {
      weights: map(more.weights, (k, v) => isDay(k) && num(v, 30, 200)), notes: map(more.notes, (k, v) => isDay(k) && text1(v, 500)),
      quotes: (Array.isArray(more.quotes) ? more.quotes : []).filter(q => text1(q, 160)), videos: map(more.videos, (k, v) => videoKeys().includes(k) && /^[\w-]{11}$/.test(v)),
      backup: isDay(b.saved || '') ? b.saved : null, badges: map(more.badges, (k, v) => badgeList().some(x => x.id === k) && isDay(v)), feathers: num(more.feathers, 0, 5000) ? Math.floor(more.feathers) : 0
    }
  };
}
let pending = null;

/* ---------- screen ---------- */
function settingsTab() {
  const own = Object.keys(MORE.videos).length;
  return `<main class="prog"><div class="headrow"><h1>Settings</h1><button class="icon" data-act="settingsBack" aria-label="Close settings">${icon('x')}</button></div>
    <section class="block"><h2>Backup</h2><div id="syncbox">${syncBlock()}</div></section>
    <section class="block"><h2>Backup file</h2><p class="quiet">A spare copy that you save yourself. ${MORE.backup ? `Last one: ${dayName(MORE.backup, { day: 'numeric', month: 'long' })}.` : 'It goes to your Downloads.'}</p>
      <div class="two"><button class="btn alt" data-act="backup">Save file</button><label class="btn alt filebtn">Open file<input type="file" accept=".json,application/json" data-file="restore"></label></div></section>
    <section class="block"><h2>My quotes</h2><p class="quiet">They show when you finish a workout, mixed with the ones already in Keel.</p>
      ${MORE.quotes.length ? `<ul class="meals shop">${MORE.quotes.map((q, i) => `<li><span class="wrow">${esc(q)}</span><button class="side" data-act="dropQuote" data-i="${i}" aria-label="Remove this quote">${icon('x', 18)}</button></li>`).join('')}</ul>` : ''}
      <form class="add" data-form="quote"><input name="quote" maxlength="160" autocomplete="off" enterkeyhint="done" placeholder="Write a quote" aria-label="Write a quote" aria-describedby="quoteerr"><button class="btn alt">Add</button></form><p id="quoteerr" class="small aqua" aria-live="polite"></p></section>
    <section class="block"><h2>Videos</h2><p class="quiet">Found a better video on YouTube? Put its link here${own ? `. You changed ${own}` : ''}.</p>
      <details class="vids" ${vidsOpen ? 'open' : ''}><summary><span>Choose an exercise</span>${icon('down', 20)}</summary><ul class="rows">${videoKeys().map(k => `<li><button data-act="video" data-key="${k}"><span class="t"><b>${videoName(k)}</b><span class="small quiet">${videoOf(k).by}</span></span>${icon('right', 20)}</button></li>`).join('')}</ul></details></section>
    <section class="about"><svg width="56" height="56" viewBox="0 0 96 96" aria-hidden="true"><path d="M45 14 L20 34 C20 56 31 70 45 82 Z" fill="#4FD8C4"/><path d="M51 14 L76 34 C76 56 65 70 51 82 Z" fill="#2FA596"/></svg><b>Keel</b><p class="quiet">Slowly but surely</p><p>Designed by Vamsi L</p><p class="small quiet">Bible text: World English Bible, British Edition. Font: Outfit.</p></section></main><div class="dock">${tabs()}</div>`;
}
let vidsOpen = false;
document.addEventListener('toggle', ev => { if (ev.target.classList && ev.target.classList.contains('vids')) vidsOpen = ev.target.open; }, true);

Object.assign(ACT, {
  settings() { if (tab !== 'Settings') backTo = tab; tab = 'Settings'; render(true); },
  settingsBack() { tab = backTo; render(true); },
  backup() {
    const a = document.createElement('a'), url = URL.createObjectURL(new Blob([backupText()], { type: 'application/json' }));
    a.href = url; a.download = `keel-backup-${today()}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    MORE.backup = today(); saveMore(); render();
  },
  restoreYes() {
    S = practice() ? freshState() : pending.state; SHOP = pending.shop; MORE = pending.more; pending = null;
    /* Before the start date only the list, weight, notes and settings come back. */
    save(); saveShop(); saveMore(); picked = S.next; pointed = month = null; closeSheet(); render(true);
  },
  dropQuote(d) { MORE.quotes.splice(+d.i, 1); saveMore(); render(); },
  video(d) {
    const v = videoOf(d.key), own = MORE.videos[d.key];
    openSheet(`${sheetTop(videoName(d.key))}<a class="video slim" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener"><img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="" onerror="this.remove()"><span class="cap"><span style="flex:1;min-width:0"><b style="font-weight:500">Video now</b><br><span class="small quiet">${v.by}</span></span>${icon('out', 20)}</span></a>
      <form class="onecol" data-form="video" data-key="${d.key}"><input name="link" autocomplete="off" inputmode="url" placeholder="Paste a YouTube link" aria-label="Paste a YouTube link" aria-describedby="linkerr"><p id="linkerr" class="small aqua" aria-live="polite"></p><button class="btn">Use this video</button></form>${own ? `<button class="btn plain" data-act="videoBack" data-key="${d.key}">Go back to the first video</button>` : ''}`, videoName(d.key));
  },
  videoBack(d) { delete MORE.videos[d.key]; saveMore(); closeSheet(); render(); }
});
FORM.quote = f => {
  const q = f.quote.value.trim();
  if (!q) { document.getElementById('quoteerr').textContent = 'Write a quote first.'; f.quote.focus(); return; }
  MORE.quotes.push(q); saveMore(); render();
};
FORM.video = f => {
  const id = videoId(f.link.value);
  if (!id) { document.getElementById('linkerr').textContent = 'That is not a YouTube video link. In YouTube, tap Share, then Copy link.'; f.link.focus(); return; }
  MORE.videos[f.dataset.key] = id; saveMore(); closeSheet(); render();
};
document.addEventListener('change', async ev => {
  if (!ev.target.dataset || ev.target.dataset.file !== 'restore' || !ev.target.files[0]) return;
  const file = ev.target.files[0];
  pending = file.size < 5e6 ? readBackup(await file.text()) : null;
  ev.target.value = '';
  if (!pending) return openSheet(`${sheetTop('This file does not work')}<p class="quiet">Choose a file that Keel made. Its name starts with keel-backup. Nothing was changed.</p><button class="btn" data-act="close">OK</button>`, 'This file does not work');
  const n = pending.state.sessions.length, w = Object.keys(pending.more.weights).length;
  openSheet(`${sheetTop('Restore this backup?')}<p>${pending.saved ? 'Saved on ' + dayName(pending.saved, { day: 'numeric', month: 'long', year: 'numeric' }) + '. ' : ''}It has ${n} ${n === 1 ? 'workout' : 'workouts'} and ${w} ${w === 1 ? 'weigh-in' : 'weigh-ins'}.</p><p class="quiet">It replaces what is in Keel now${practice() ? '. Workouts can only be restored from 4 January' : ''}.</p><button class="btn" data-act="restoreYes">Restore</button><button class="btn plain" data-act="close">Cancel</button>`, 'Restore this backup');
});

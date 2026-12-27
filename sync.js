'use strict';
/* Keel - automatic backup to a private GitHub repository called keel-data.
   The phone is always the master copy. After a change, Keel sends one file, keel.json.
   The key stays in this phone's storage and goes only to api.github.com. It is never put in a backup. */
const REPO = 'keel-data', FILE = 'keel.json', SYNCKEY = KEY + '_sync';
const NEWREPO = `https://github.com/new?name=${REPO}&visibility=private&description=My+Keel+backup`;
const newKeyLink = () => `https://github.com/settings/personal-access-tokens/new?name=Keel+${today()}&description=Keel+backup&contents=write&expires_in=365`;

/* key, login: the connection. phone: which phone sent the last copy. sha: the version on GitHub that we know.
   sent: mark of what was last sent. at: when. n: workouts in it. bad: '', 'key', 'write', 'repo', 'public' or 'other'. */
const noSync = () => ({ key: '', login: '', phone: '', sha: '', sent: '', at: 0, n: 0, bad: '' });
function loadSync() { try { return Object.assign(noSync(), JSON.parse(localStorage.getItem(SYNCKEY))); } catch (e) { return noSync(); } }
let SYNC = loadSync(), sending = false, syncTimer = 0, found = null;
function saveSync() { localStorage.setItem(SYNCKEY, JSON.stringify(SYNC)); }

/* ---------- talking to GitHub ---------- */
async function github(key, path, options) {
  const res = await fetch('https://api.github.com' + path, Object.assign({ cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(25000) }, options,
    { headers: { Authorization: 'Bearer ' + key, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' } }));
  let body = null;
  try { body = await res.json(); } catch (e) { /* no body */ }
  return { status: res.status, ok: res.ok, body: body || {} };
}
const filePath = login => `/repos/${encodeURIComponent(login)}/${REPO}/contents/${FILE}`;
function to64(text) { let s = ''; new TextEncoder().encode(text).forEach(b => { s += String.fromCharCode(b); }); return btoa(s); }
const from64 = text => new TextDecoder().decode(Uint8Array.from(atob(text.replace(/\s/g, '')), c => c.charCodeAt(0)));

/* What would be sent now, and a short mark to see if it changed. */
function parcel() {
  const state = practice() ? freshState() : Object.assign({}, S, { cur: null }), data = JSON.stringify([state, SHOP, MORE]);
  let h = 5381;
  for (let i = 0; i < data.length; i++) h = Math.imul(h, 33) ^ data.charCodeAt(i);
  return { mark: data.length + ':' + (h >>> 0), n: state.sessions.length, text: JSON.stringify({ app: 'keel', v: 1, saved: today(), phone: SYNC.phone, state, shop: SHOP, more: MORE }) };
}
/* The copy on GitHub: null when there is none. */
async function readCopy(key, login) {
  const r = await github(key, filePath(login));
  if (r.status === 404) return null;
  if (!r.ok || typeof r.body.sha !== 'string') throw r;
  let copy = null, phone = '';
  try { const text = from64(r.body.content || ''); copy = readBackup(text); phone = JSON.parse(text).phone || ''; } catch (e) { /* damaged copy */ }
  return { sha: r.body.sha, copy, phone };
}
const problem = status => status === 401 ? 'key' : status === 403 ? 'write' : status === 404 ? 'repo' : '';

/* Sends the data when something changed. Safe to call often. "last": the app is closing. */
async function syncNow(last) {
  if (sending || !SYNC.key || SYNC.bad) return;
  clearTimeout(syncTimer);
  const p = parcel();
  if (p.mark === SYNC.sent || (practice() && SYNC.n) || !navigator.onLine) return syncShow();
  sending = true; syncShow();
  const using = SYNC.key;
  const put = sha => { const body = JSON.stringify(Object.assign({ message: `Keel ${today()}: ${p.n} ${p.n === 1 ? 'workout' : 'workouts'}`, content: to64(p.text) }, sha ? { sha } : {})); return github(SYNC.key, filePath(SYNC.login), { method: 'PUT', body, keepalive: last === true && body.length < 60000 }); };
  try {
    let r = await put(SYNC.sha);
    if (r.status === 409 || r.status === 422) {
      /* The copy changed. If this phone wrote it and only missed the answer, carry on. If another phone wrote it, stop. */
      const there = await readCopy(SYNC.key, SYNC.login);
      if (there && there.phone !== SYNC.phone) { if (SYNC.key === using) { SYNC.bad = 'other'; saveSync(); } return; }
      r = await put(there ? there.sha : '');
    }
    if (SYNC.key !== using) return;
    if (r.ok && r.body.content) { SYNC.sha = r.body.content.sha; SYNC.sent = p.mark; SYNC.at = Date.now(); SYNC.n = p.n; saveSync(); }
    else if (!/rate limit/i.test(r.body.message || '')) { SYNC.bad = problem(r.status); saveSync(); }
  } catch (e) { /* no internet: it stays waiting and goes next time */ }
  finally { sending = false; syncShow(); if (SYNC.sent && parcel().mark !== SYNC.sent) syncSoon(); }
}
/* A little after the last change, so ticking a list sends one copy and not ten. */
function syncSoon() { if (!SYNC.key || SYNC.bad) return; clearTimeout(syncTimer); syncTimer = setTimeout(syncNow, 20000); }
window.addEventListener('online', () => syncNow());
document.addEventListener('visibilitychange', () => syncNow(document.hidden));

/* ---------- screen ---------- */
const BAD = {
  key: ['The key stopped working', 'It may be past its end date, or it was deleted on GitHub. Make a new one.'],
  write: ['GitHub refused to save', 'The key is not allowed to write. Make a new one with the steps here.'],
  repo: [`Keel cannot find ${REPO}`, 'It was deleted or renamed on GitHub, or the key cannot open it.'],
  other: ['Another phone is saving here', 'Keel stopped saving from this phone, so nothing gets replaced. Choose which one to keep.']
};
function whenSent() {
  const d = new Date(SYNC.at), day = ymd(d), t = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  return `${day === ymd(new Date()) ? 'Today' : dayName(day, { day: 'numeric', month: 'long' })} at ${t}`;
}
function syncBlock() {
  if (!SYNC.key) return `<p class="quiet">Keel keeps everything on this phone. Connect GitHub, and a private copy saves by itself after every workout.</p><button class="btn" data-act="connect">Connect GitHub</button>`;
  if (SYNC.bad) return `<div class="synced bad">${icon('x', 22)}<div><b>${BAD[SYNC.bad][0]}</b><p class="quiet">${BAD[SYNC.bad][1]}</p></div></div>${SYNC.bad === 'other' ? '<button class="btn" data-act="otherCopy">Choose</button>' : '<button class="btn" data-act="connect">Connect again</button><button class="btn alt" data-act="syncRetry">Try again</button>'}`;
  const wait = parcel().mark !== SYNC.sent;
  return `<div class="synced">${icon(wait ? 'up' : 'check', 22)}<div><b>${sending ? 'Saving to GitHub' : wait ? navigator.onLine ? 'Not saved yet' : 'Waiting for internet' : 'Saved to GitHub'}</b><p class="quiet">${SYNC.at ? `Last copy: ${whenSent()}` : 'No copy yet'}</p></div></div>
    <button class="btn alt" data-act="syncRetry" ${sending || !wait ? 'disabled' : ''}>Save now</button><button class="btn plain" data-act="disconnect">Disconnect GitHub</button>`;
}
function syncShow() { const box = document.getElementById('syncbox'); if (box) box.innerHTML = syncBlock(); }
/* Today: only when saving has stopped and needs you. */
function syncReminder() { return SYNC.key && SYNC.bad ? `<section class="line"><span>GitHub backup stopped<small>${BAD[SYNC.bad][0]}.</small></span><button data-act="settings">Fix</button></section>` : ''; }
const lastCopy = () => { const day = SYNC.at ? ymd(new Date(SYNC.at)) : ''; return day > (MORE.backup || '') ? day : MORE.backup; };

/* Connected, but both sides have something: ask, never guess. */
function askCopy() {
  const c = found.there.copy, n = S.sessions.length, count = (x, w) => `${x} ${w}${x === 1 ? '' : 's'}`;
  const empty = !n && !Object.keys(MORE.weights).length && !Object.keys(MORE.notes).length;
  if (!c) return openSheet(`${sheetTop('The GitHub copy is damaged')}<p class="quiet">Keel cannot read it. You can replace it with what is on this phone.</p><button class="btn" data-act="keepPhone">Use this phone's data</button><button class="btn plain" data-act="close">Cancel</button>`, 'The GitHub copy is damaged');
  openSheet(`${sheetTop(empty ? 'Continue where you were?' : 'Which one do you want to keep?')}<ul class="copies"><li><b>On GitHub</b><span>${count(c.state.sessions.length, 'workout')}${c.saved ? `, saved ${dayName(c.saved, { day: 'numeric', month: 'long' })}` : ''}</span></li><li><b>On this phone</b><span>${empty ? 'Nothing yet' : count(n, 'workout')}</span></li></ul>
    <p class="quiet">The one you do not choose is replaced.</p><button class="btn" data-act="takeCopy">${empty ? 'Continue from GitHub' : 'Keep the GitHub copy'}</button><button class="btn ${empty ? 'plain' : 'alt'}" data-act="keepPhone">${empty ? 'Start fresh on this phone' : "Keep this phone's data"}</button>`, 'Choose which data to keep');
}
/* Start saving from this phone, replacing the version we just looked at. */
function link(sha, n) {
  SYNC = Object.assign(noSync(), { key: found.key, login: found.login, sha, n, phone: Array.from(crypto.getRandomValues(new Uint8Array(8)), b => b.toString(16).padStart(2, '0')).join('') });
  saveSync(); found = null;
}
Object.assign(ACT, {
  connect() {
    openSheet(`${sheetTop('Connect GitHub')}<ol class="steps">
      <li><b>Make a private place</b><p class="quiet">The name is already filled in. Check that it says <b>Private</b>, then tap <b>Create repository</b>. Already have ${REPO}? Skip this step.</p><a class="btn alt" href="${NEWREPO}" target="_blank" rel="noopener noreferrer">Open GitHub ${icon('out', 18)}</a></li>
      <li><b>Make a key</b><p class="quiet">Under <b>Repository access</b>, choose <b>Only select repositories</b> and pick <b>${REPO}</b>. Tap <b>Generate token</b>, then copy it.</p><a class="btn alt" href="${newKeyLink()}" target="_blank" rel="noopener noreferrer">Make the key ${icon('out', 18)}</a><p class="quiet">Did the GitHub app open? It cannot make keys. Copy the link and paste it at the top of Chrome.</p><button class="btn alt" data-act="copyKeyLink">Copy link</button></li>
      <li><b>Paste the key here</b><p class="quiet">It stays on this phone. Do not send it to anyone.</p><form class="onecol" data-form="connect"><input type="password" name="token" autocomplete="off" spellcheck="false" autocapitalize="off" placeholder="github_pat_..." aria-label="Paste the key" aria-describedby="keyerr"><p id="keyerr" class="small aqua" aria-live="polite"></p><button class="btn">Connect</button></form></li></ol>`, 'Connect GitHub');
  },
  async copyKeyLink() {
    const b = document.querySelector('[data-act="copyKeyLink"]');
    try { await navigator.clipboard.writeText(newKeyLink()); b.textContent = 'Copied. Now open Chrome'; } catch (e) { b.textContent = 'Copy did not work. Try again'; }
  },
  takeCopy() { const f = found; pending = f.there.copy; link(f.there.sha, pending.state.sessions.length); ACT.restoreYes(); SYNC.sent = ''; saveSync(); syncNow(); },
  keepPhone() { link(found.there.sha, 0); closeSheet(); render(); syncNow(); },
  async otherCopy() {
    try {
      const there = await readCopy(SYNC.key, SYNC.login), key = SYNC.key, login = SYNC.login;
      found = { key, login, there };
      if (there) askCopy(); else { link('', 0); render(); syncNow(); }
    } catch (e) { SYNC.bad = problem(e.status) || SYNC.bad; saveSync(); syncShow(); if (!e.status) openSheet(`${sheetTop('No internet')}<p class="quiet">Try again when you are connected.</p><button class="btn" data-act="close">OK</button>`, 'No internet'); }
  },
  syncRetry() { if (SYNC.bad !== 'other') SYNC.bad = ''; saveSync(); syncNow(); syncShow(); },
  disconnect() { openSheet(`${sheetTop('Disconnect GitHub?')}<p class="quiet">Keel stops saving there. Your data stays on this phone, and the last copy stays on GitHub.</p><button class="btn" data-act="disconnectYes">Disconnect</button><button class="btn plain" data-act="close">Cancel</button>`, 'Disconnect GitHub'); },
  disconnectYes() { clearTimeout(syncTimer); SYNC = noSync(); localStorage.removeItem(SYNCKEY); closeSheet(); render(); }
});
FORM.connect = async f => {
  const key = f.token.value.trim(), btn = f.querySelector('button'), say = t => { const e = document.getElementById('keyerr'); if (e) e.textContent = t; };
  if (btn.disabled) return;
  if (/^gh[pous]_/.test(key)) return say('This key can open too much of your GitHub. Use "Make the key" in step 2.');
  if (!/^github_pat_\w{20,}$/.test(key)) return say('This is not a GitHub key. It starts with github_pat_');
  btn.disabled = true; btn.textContent = 'Checking'; say('');
  try {
    const me = await github(key, '/user');
    if (!me.ok || !me.body.login) return say(me.status === 401 ? 'GitHub does not accept this key. Copy it again, or make a new one.' : 'GitHub did not answer well. Try again in a few minutes.');
    const login = me.body.login, repo = await github(key, `/repos/${encodeURIComponent(login)}/${REPO}`);
    if (repo.status === 404) return say(`The key cannot open ${REPO}. Check step 1, and that you picked ${REPO} in step 2.`);
    if (!repo.ok) return say('GitHub did not answer well. Try again in a few minutes.');
    if (repo.body.private !== true) return say(`${REPO} is public, so everyone could read your data. Make it private on GitHub, then try again.`);
    const there = await readCopy(key, login);
    if (!f.isConnected) return;
    found = { key, login, there };
    if (there) return askCopy();
    link('', 0); await syncNow();
    if (SYNC.bad) { const why = SYNC.bad; SYNC = noSync(); localStorage.removeItem(SYNCKEY); return say(why === 'key' ? 'GitHub does not accept this key.' : 'This key cannot save. Make a new one with the button in step 2.'); }
    closeSheet(); render();
  } catch (e) { say(e && e.status ? 'GitHub did not answer well. Try again in a few minutes.' : 'No internet. Try again when you are connected.'); }
  finally { btn.disabled = false; btn.textContent = 'Connect'; }
};

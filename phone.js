'use strict';
/* Keel - what makes it work as a phone app: offline, install, and the Android back button. */

if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});

/* Chrome says when Keel can be installed. Today then shows an Install line. */
let installer = null;
window.addEventListener('beforeinstallprompt', ev => { ev.preventDefault(); installer = ev; if (view === 'home' && tab === 'Today' && $sheet.hidden) render(); });
window.addEventListener('appinstalled', () => { installer = null; if (view === 'home' && tab === 'Today' && $sheet.hidden) render(); });
const installLine = () => installer ? '<section class="line"><span>Put Keel on your home screen<small>It opens like an app, also without internet.</small></span><button data-act="install">Install</button></section>' : '';
ACT.install = () => { const i = installer; installer = null; if (i) i.prompt(); render(); };

/* Back button: close the sheet, then go to the page before, then Today, and only then leave the app.
   Each step deeper adds one entry to the browser history. */
let depth = 0;
const level = () => (view !== 'home' ? 1 : tab === 'Today' ? 0 : tab === 'Settings' && backTo !== 'Today' ? 2 : 1) + ($sheet.hidden ? 0 : 1);
function trackBack() { while (depth < level()) history.pushState({ d: ++depth }, ''); }
history.replaceState({ d: 0 }, '');
document.addEventListener('click', () => trackBack());
window.addEventListener('popstate', ev => {
  depth = (ev.state && ev.state.d) || 0;
  if (level() <= depth) { if (level() < depth) history.back(); return; }
  if (!$sheet.hidden) closeSheet();
  else if (view === 'run') { ACT.quit(); trackBack(); }
  else if (view === 'done') ACT.home();
  else if (tab === 'Settings') ACT.settingsBack();
  else ACT.tab({ n: 'Today' });
});

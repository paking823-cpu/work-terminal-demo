/* Starts the demo: fills in the company names, then runs the app. */
(function(){
  const C = window.DEMO_COMPANY, A = window.DEMO_DATA.assistant, $ = id => document.getElementById(id);
  // A new browser tab always starts clean. A reload keeps what you did.
  try { if (!sessionStorage.getItem('demo:on')){ Object.keys(localStorage).filter(k => /^hud/.test(k)).forEach(k => localStorage.removeItem(k)); sessionStorage.setItem('demo:on', '1'); } } catch(e){}
  const fill = (t, f) => t.replace(/%%([A-Z0-9_]+)%%/g, (m, k) => C[k] === undefined ? m : f ? f(String(C[k])) : C[k]);
  document.title = C.APP; document.documentElement.style.setProperty('--demo-org', JSON.stringify(C.ORG.toUpperCase()));
  const walk = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()){ if (n.nodeType === 3){ if (n.parentNode.nodeName !== 'SCRIPT' && n.data.includes('%%')) n.data = fill(n.data); } else for (const a of n.attributes) if (a.value.includes('%%')) a.value = fill(a.value); }
  if (!window.DEMO.docs['docgen/signatures']) window.DEMO.docs['docgen/signatures'] = {items: [{id: 's_boss', name: C.BOSS_FULL, img: window.DEMO.signature('boss')}, {id: 's_user', name: C.USER_FULL, img: window.DEMO.signature('me')}]};
  let src = window.WORK_TERMINAL_APP.toString(); src = src.slice(src.indexOf('{') + 1, src.lastIndexOf('}'));
  const s = document.createElement('script');
  s.textContent = fill(src, v => v.replace(/\\(?![.*+?^${}()|[\]\\\/s])/g, '').replace(/'/g, '\u2019').replace(/`/g, '')) + '\n//# sourceURL=work-terminal-app.js';
  document.body.append(s);

  // "Try a sample" buttons, so every tool can be shown without files of your own
  const give = (input, files) => { const d = new DataTransfer(); files.forEach(f => d.items.add(f)); input.files = d.files; input.dispatchEvent(new Event('change', {bubbles: true})); };
  const add = (near, text, fn, where) => { if (!near) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'small'; b.textContent = text; b.addEventListener('click', async () => { b.disabled = true; try { await fn(); } finally { b.disabled = false; } }); (where === 'after' ? near.after(b) : near.append(b)); return b; };
  let next = 0;
  add($('lqPhotos').closest('.pbtns'), 'Try 3 sample receipts', async () => { const R = A.receipts.slice(next, next + 3); next = next + 3 >= A.receipts.length ? 0 : next + 3; give($('lqPhotos'), await Promise.all(R.map(window.DEMO_DOCS.receipt))); });
  add($('atUp').closest('.pbtns') || $('atUp').parentNode.parentNode, 'Try a sample signed sheet', async () => (window.__demoSampleSheet = true, give($('atUp'), [await window.DEMO_DOCS.sheetPhoto(A.attendees)])));
  add($('mnNotes').closest('label') || $('mnNotes'), 'Use sample notes', async () => { const n = $('mnNotes'); n.value = A.minutesNotes; n.dispatchEvent(new Event('input', {bubbles: true})); if (!$('mnVenue').value){ $('mnVenue').value = C.VENUE1; $('mnVenue').dispatchEvent(new Event('input', {bubbles: true})); } }, 'after');
  // Settings: put the demo back to the start
  const set = document.querySelector('[data-pane="settings"]');
  if (set){ const p = document.createElement('section'); p.className = 'panel stp'; p.innerHTML = '<h3>Demo</h3><p class="sub">This is a demo with made-up data. It runs only in this browser tab: no email is really sent and nothing is saved online.</p><div class="pbtns"></div>'; set.append(p); add(p.querySelector('.pbtns'), 'Reset the demo', async () => window.DEMO.reset()); }
})();

/* Small helpers for the sample data: dates that move with today, and steady ids. */
(function(){
  const C = window.DEMO_COMPANY, DAY = 864e5;
  let now = Date.now();
  try { const s = Number(sessionStorage.getItem('demo:now')); if (s && Date.now() - s < 12 * 36e5) now = s; else sessionStorage.setItem('demo:now', String(now)); } catch(e){}
  const base = new Date(now);
  // n days from today, moved off the weekend
  const day = n => { const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + n, 9); const w = d.getDay(); if (w === 6) d.setDate(d.getDate() + (n > 0 ? 2 : -1)); if (w === 0) d.setDate(d.getDate() + (n > 0 ? 1 : -2)); return d; };
  const fmt = (n, o) => day(n).toLocaleDateString('en-US', o);
  const hash = s => { let a = 0x811c9dc5, b = 0x1b873593; for (const c of String(s)){ a = Math.imul(a ^ c.charCodeAt(0), 16777619); b = Math.imul(b ^ c.charCodeAt(0), 2654435761) + 13; } return (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0'); };
  window.DT = {
    now,
    D: n => fmt(n, {month: 'long', day: 'numeric', year: 'numeric'}),          // March 9, 2030
    S: n => fmt(n, {month: 'long', day: 'numeric'}),                           // March 9
    W: n => fmt(n, {weekday: 'long', month: 'long', day: 'numeric'}),          // Monday, March 9
    ISO: n => { const d = day(n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); },
    AT: (n, h, m) => { const d = day(n); d.setHours(h || 9, m || 0, 0, 0); return d.toISOString(); },
    // hours ago, kept inside the working day (nights are squeezed into the last hour before 7 PM)
    AGO: h => { const d = new Date(now - h * 36e5), H = d.getHours() + d.getMinutes() / 60; if (H >= 19 || H < 8){ const into = H >= 19 ? H - 19 : H + 5; if (H < 8) d.setDate(d.getDate() - 1); d.setHours(18, Math.floor(into / 13 * 59), 0, 0); } return d.toISOString(); },
    MONTH: n => fmt(n, {month: 'long', year: 'numeric'}),
    TH: k => 'd' + hash('thread ' + k).slice(1),                               // id of a sample email conversation
    FILE: k => 'file-' + hash('file ' + k),                                    // id of a sample stored file
    LINK: k => 'https://files.example.com/file/d/file-' + hash('file ' + k) + '/view',
    FOLDER: k => 'https://files.example.com/drive/folders/fold-' + hash('folder ' + k),
    hash
  };
  const up = s => String(s).toUpperCase(), esc = s => String(s).replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&').toLowerCase();
  Object.assign(C, {
    ORG_CAPS: up(C.ORG), SHORT_CAPS: up(C.SHORT), APP_CAPS: up(C.APP), USER_CAPS: up(C.USER_FULL), USER_ROLE_CAPS: up(C.USER_ROLE), BOSS_CAPS: up(C.BOSS_FULL),
    BOSS_LOWER: esc(C.BOSS_LAST.toLowerCase()), USER_LOWER: esc(C.USER_FULL.split(' ').pop().toLowerCase()), USER_FIRST_LOWER: esc(C.USER_FIRST.toLowerCase()), BOSS_RE: '(?:ms\\.?\\s+|mr\\.?\\s+)?(?:' + esc(C.BOSS_FULL.split(' ')[0]) + '\\s+)?' + esc(C.BOSS_LAST), USER_RE: esc(C.USER_FIRST) + '(?:\\s+' + esc(C.USER_FULL.split(' ').slice(1).join(' ')) + ')?',
    ADDRESS: C.ADDRESS1.replace(/,$/, '') + ', ' + C.ADDRESS2, SITE: C.DOMAIN, MAIL: C.USER_EMAIL, BOSS_MAIL: C.BOSS_EMAIL,
    EVENT: C.EVENT_SHORT + ' ' + day(17).getFullYear(), EVENT_DATE: window.DT.D(17)
  });
})();

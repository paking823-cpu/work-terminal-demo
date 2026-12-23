/* The demo engine: a pretend mailbox, file store, calendar and database that live in this browser tab.
   Nothing here talks to the internet. Closing the tab puts everything back to the start. */
(function(){
  const C = window.DEMO_COMPANY, P = window.DEMO_PEOPLE, DT = window.DT, DATA = window.DEMO_DATA;
  const clone = x => JSON.parse(JSON.stringify(x)), wait = ms => new Promise(r => setTimeout(r, ms));
  const store = {get(k){ try { return JSON.parse(sessionStorage.getItem('demo:' + k)); } catch(e){ return null; } }, set(k, v){ try { sessionStorage.setItem('demo:' + k, JSON.stringify(v)); } catch(e){} }};
  const fail = (code, message) => Object.assign(new Error(message || code), {code});
  const ME = C.USER_EMAIL.toLowerCase();
  const names = {}; Object.keys(P).forEach(k => { names[P[k][1].toLowerCase()] = P[k][0]; });

  // ---------- database ----------
  const docs = store.get('db') || clone(DATA.saved), subs = {};
  const saveDb = () => store.set('db', docs);
  const snap = p => ({exists: docs[p] !== undefined, id: p, data: () => docs[p] === undefined ? undefined : clone(docs[p]), metadata: {fromCache: false, hasPendingWrites: false}});
  const tell = p => (subs[p] || []).slice().forEach(f => setTimeout(() => f(snap(p)), 0));
  const db = {doc: p => ({
    get: async () => snap(p),
    set: async (v, o) => { docs[p] = o && o.merge ? Object.assign({}, docs[p], clone(v)) : clone(v); saveDb(); tell(p); },
    update: async v => { docs[p] = Object.assign({}, docs[p], clone(v)); saveDb(); tell(p); },
    delete: async () => { delete docs[p]; saveDb(); tell(p); },
    onSnapshot: f => { (subs[p] = subs[p] || []).push(f); setTimeout(() => f(snap(p)), 0); return () => { subs[p] = subs[p].filter(x => x !== f); }; }
  })};

  // ---------- mailbox ----------
  const blobs = new Map();   // files added in this session: "message id|name" -> Blob
  const mimeOf = n => /\.pdf$/i.test(n) ? 'application/pdf' : /\.docx$/i.test(n) ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' : /\.xlsx$/i.test(n) ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' : /\.png$/i.test(n) ? 'image/png' : /\.jpe?g$/i.test(n) ? 'image/jpeg' : /\.ics$/i.test(n) ? 'text/calendar' : 'application/octet-stream';
  const person = e => ({emailAddress: e, displayName: names[e.toLowerCase()] || ''});
  function message(id, o){ const all = [o.from].concat(o.to, o.cc || []);
    return {id, sender: o.from, subject: o.subject, snippet: o.body.replace(/\s+/g, ' ').slice(0, 180), date: o.date, toRecipients: o.to, ccRecipients: o.cc || [], plaintextBody: o.body, attachments: (o.files || []).map(f => ({filename: f, mimeType: mimeOf(f), attachmentId: id + '-' + f})), labelIds: o.labels, addressDisplayNames: all.map(person)}; }
  function seedMail(){
    const out = window.DEMO_MAIL.map(t => { const id = DT.TH(t.key), others = [...new Set(t.msgs.map(x => x[0]).filter(x => x !== 'me'))];
      return {id, key: t.key, messages: t.msgs.map((x, i) => { const [who, h, body, files, o] = x, opt = o || {}, mine = who === 'me';
        const to = (opt.to || (mine ? (others.length ? others : ['boss']) : ['me'])).map(k => P[k][1]);
        return message(id.slice(0, 14) + (16 + i).toString(16), {from: P[who][1], to, cc: (opt.cc || []).map(k => P[k][1]), subject: i && !/^re:/i.test(t.subject) ? 'Re: ' + t.subject : t.subject, body, files, date: DT.AGO(h), labels: [].concat(mine ? ['SENT'] : t.held ? [] : ['INBOX'], opt.unread ? ['UNREAD'] : [])}); })}; });
    // older letters and forms used by Templates
    out.push({id: DT.TH('tpl-letters'), key: 'tpl-letters', messages: [message(DT.TH('tpl-letters').slice(0, 14) + '10', {from: P.priya[1], to: [ME], subject: 'Our best letters and forms, for reuse', body: 'Hi ' + C.USER_FIRST + ',\n\nHere are the letters and forms we reuse most often.\n\nPriya', files: ['Request_Letter_City.pdf', 'Thank_You_Letter_Harborview.pdf', 'Expense_Report_Sample.pdf', 'Certificate_of_Appreciation_Sample.pdf'], date: DT.AGO(24 * 38), labels: []})]});
    const held = {id: 'L-held', name: 'Held for review'};
    out.filter(t => (window.DEMO_MAIL.find(x => x.key === t.key) || {}).held).forEach(t => t.messages.forEach(m => m.labelIds.push(held.id)));
    const draft = d => ({id: 'dr-' + DT.hash(d.key), message: message(DT.TH(d.key), {from: ME, to: d.to.map(k => P[k][1]), subject: d.subject, body: d.body, date: DT.AGO(30), labels: ['DRAFT']})});
    return {threads: out, labels: [held, {id: 'L-summit', name: 'Summit'}, {id: 'L-invoices', name: 'Invoices'}], drafts: window.DEMO_DRAFTS.map(draft), n: 1};
  }
  const BOX = store.get('mail') || seedMail();
  const watchers = new Set();
  const changed = () => { store.set('mail', BOX); watchers.forEach(w => w()); };
  const threadOf = id => BOX.threads.find(t => t.id === id);
  const findMsg = id => { for (const t of BOX.threads){ const m = t.messages.find(x => x.id === id); if (m) return [t, m]; } throw fail('not_found', 'That email is no longer here'); };
  const labelName = id => String((BOX.labels.find(l => l.id === id) || {}).name || id || '');

  // Search words, the way mail programs do: from: to: subject: in: is: has: label: newer_than: older_than: OR, -, ( ), " "
  function parseQuery(q){
    const tk = []; const re = /\s*(-?)(?:([a-z_]+):)?(\(|\{|"([^"]*)"?|[^\s()"{}]+)|\s*([)}])/gi; let x;
    while ((x = re.exec(q))){ if (x[5]){ tk.push({c: ')'}); continue; } if (!x[3]) break; if (/^[({]$/.test(x[3])) tk.push({c: '(', neg: !!x[1], op: (x[2] || '').toLowerCase()}); else if (!x[1] && !x[2] && x[3] === 'OR') tk.push({c: 'or'}); else if (!x[2] && x[3] === 'AND') continue; else tk.push({c: 'w', neg: !!x[1], op: (x[2] || '').toLowerCase(), v: x[4] !== undefined ? x[4] : x[3]}); }
    let i = 0;
    const seq = op => { const groups = []; let join = false;
      while (i < tk.length && tk[i].c !== ')'){ const t = tk[i++]; if (t.c === 'or'){ join = true; continue; }
        let n; if (t.c === '('){ const inner = seq(t.op || op); if (tk[i] && tk[i].c === ')') i++; n = inner; } else { const o = t.op || op, v = t.v; n = m => leaf(m, o, v); }
        const f = t.neg ? (g => m => !g(m))(n) : n; if (join && groups.length) groups[groups.length - 1].push(f); else groups.push([f]); join = false; }
      return m => groups.every(g => g.some(f => f(m))); };
    return seq('');
  }
  const SPAN = {h: 36e5, d: 864e5, w: 6048e5, m: 2592e6, y: 31536e6};
  function leaf(m, op, v){
    const t = String(v).toLowerCase(), L = m.labelIds, when = new Date(m.date).getTime();
    const addr = a => a.some(e => (e + ' ' + (names[e.toLowerCase()] || '')).toLowerCase().includes(t === 'me' ? ME : t));
    const span = () => { const x = /^(\d+)([hdwmy])$/.exec(t); return x ? x[1] * SPAN[x[2]] : 0; }, day = () => /^\d{9,}$/.test(t) ? t * 1000 : new Date(t.replace(/\//g, '-') + 'T00:00:00').getTime();
    switch (op){
      case 'in': case 'is': return t === 'anywhere' ? true : t === 'chats' ? false : t === 'draft' || t === 'drafts' ? L.includes('DRAFT') : t === 'read' ? !L.includes('UNREAD') : L.includes(t.toUpperCase());
      case 'from': return addr([m.sender]); case 'to': return addr(m.toRecipients.concat(m.ccRecipients)); case 'cc': return addr(m.ccRecipients); case 'bcc': case 'list': case 'category': case 'larger': return false;
      case 'subject': return m.subject.toLowerCase().includes(t);
      case 'has': return t === 'attachment' ? m.attachments.length > 0 : false;
      case 'filename': return m.attachments.some(a => a.filename.toLowerCase().includes(t));
      case 'label': return L.some(x => labelName(x).toLowerCase().replace(/[\s/]+/g, '-') === t.replace(/[\s/]+/g, '-'));
      case 'newer_than': return Date.now() - when <= span(); case 'older_than': return Date.now() - when >= span();
      case 'after': return when >= day(); case 'before': return when < day();
      case 'rfc822msgid': return false;
      default: { const hay = (m.subject + ' ' + m.plaintextBody + ' ' + m.sender + ' ' + (names[m.sender.toLowerCase()] || '') + ' ' + m.toRecipients.concat(m.ccRecipients).map(e => e + ' ' + (names[e.toLowerCase()] || '')).join(' ') + ' ' + m.attachments.map(a => a.filename.replace(/[_.]/g, ' ') + ' ' + a.filename).join(' ')).toLowerCase(); return hay.includes((op ? op + ':' : '') + t); }
    }
  }
  function search(q){
    q = String(q || ''); const f = parseQuery(q), any = /\b(in|is):(trash|spam|anywhere)\b/i.test(q);
    return BOX.threads.map(t => ({t, hit: t.messages.filter(m => (any || !(m.labelIds.includes('TRASH') || m.labelIds.includes('SPAM'))) && f(m))})).filter(x => x.hit.length)
      .sort((a, b) => new Date(b.hit[b.hit.length - 1].date) - new Date(a.hit[a.hit.length - 1].date)).map(x => x.t);
  }
  const view = t => ({id: t.id, messages: clone(t.messages), messageCount: t.messages.length, viewUrl: 'https://mail.example.com/mail/#all/' + t.id});
  const needThread = id => { const t = threadOf(id); if (!t) throw fail('not_found', 'That email is no longer here'); return t; };
  const eachLabel = (id, add, del) => { add = (add || []).filter(Boolean); del = (del || []).filter(Boolean); const t = needThread(id); t.messages.forEach(m => { m.labelIds = m.labelIds.filter(x => !(del || []).includes(x)); (add || []).forEach(x => { if (!m.labelIds.includes(x) && !(x === 'INBOX' && m.labelIds.includes('SENT'))) m.labelIds.push(x); }); }); changed(); return {id}; };
  const list = x => [].concat(x || []).map(e => ((/<([^>]+)>/.exec(e) || [])[1] || e).trim()).filter(Boolean);
  const b64blob = (b, type) => { const s = atob(String(b).replace(/-/g, '+').replace(/_/g, '/')); const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new Blob([u], {type}); };
  let practice = 0;
  function put(t, o){ const id = 'e' + DT.hash('new ' + BOX.n++ + Date.now()).slice(1);
    const files = (o.attachments || []).map(a => a.filename || 'file'); const m = message(id, Object.assign({files}, o, {date: new Date().toISOString()}));
    (o.attachments || []).forEach(a => { const c = a.content && a.content.$file ? a.content.$file.data : a.content; if (c) blobs.set(id + '|' + a.filename, c instanceof Blob ? c : b64blob(c, a.mimeType || mimeOf(a.filename || ''))); });
    t.messages.push(m); return m; }
  const newThread = () => { const t = {id: 'f' + DT.hash('thread ' + BOX.n + Date.now()).slice(1), messages: []}; BOX.threads.push(t); return t; };
  // The president answers letters sent for approval, so the approval step can be shown
  function maybeAnswer(t, subject, to){ if (!/approval/i.test(subject) || !to.some(e => e.toLowerCase() === C.BOSS_EMAIL.toLowerCase())) return;
    setTimeout(() => { put(t, {from: C.BOSS_EMAIL, to: [ME], cc: [], subject: 'Re: ' + subject, body: 'Approved. Please go ahead and add my e-signature.\n\n' + C.BOSS_FULL.split(' ')[0], labels: ['INBOX', 'UNREAD']}); changed(); }, 4000); }

  const mail = {
    search_threads: async i => { await wait(120); const all = search(i.query), n = i.pageSize || 20, from = Number(i.pageToken) || 0; return {threads: all.slice(from, from + n).map(view), nextPageToken: from + n < all.length ? String(from + n) : undefined}; },
    get_thread: async i => { await wait(90); return view(needThread(i.threadId)); },
    get_message: async i => clone(findMsg(i.messageId)[1]),
    list_labels: async () => ({labels: clone(BOX.labels).map(l => ({id: l.id, labelId: l.id, name: l.name, displayName: l.name, type: 'user', labelType: 'USER'}))}),
    create_label: async i => { const name = i.displayName || i.name; let l = BOX.labels.find(x => x.name === name); if (!l){ l = {id: 'L' + DT.hash(name), name}; BOX.labels.push(l); store.set('mail', BOX); } return {id: l.id, labelId: l.id, name, displayName: name, labelType: 'USER'}; },
    label_thread: async i => eachLabel(i.threadId, i.labelIds), unlabel_thread: async i => eachLabel(i.threadId, [], i.labelIds),
    trash_thread: async i => { const t = needThread(i.threadId); t.was = t.was || t.messages.map(m => m.labelIds.slice()); return eachLabel(i.threadId, ['TRASH'], ['INBOX']); },
    untrash_thread: async i => { const t = needThread(i.threadId); if (t.was) t.messages.forEach((m, k) => { if (t.was[k]) m.labelIds = t.was[k]; }); delete t.was; return eachLabel(i.threadId, [], ['TRASH']); },
    mark_thread_spam: async i => eachLabel(i.threadId, ['SPAM'], ['INBOX']), unmark_thread_spam: async i => eachLabel(i.threadId, ['INBOX'], ['SPAM']),
    list_drafts: async i => { const d = clone(BOX.drafts).map(x => Object.assign(x, x.message, {id: x.id, messageId: x.message.id})); return {drafts: /has:attachment/.test((i && i.query) || '') ? d.filter(x => x.message.attachments.length) : d}; },
    create_draft: async i => { const id = 'dr-' + DT.hash('draft' + BOX.n++ + Date.now()); BOX.drafts.unshift({id, message: message(id, {from: ME, to: list(i.to), cc: list(i.cc), subject: i.subject || '', body: i.body || '', date: new Date().toISOString(), labels: ['DRAFT']})}); store.set('mail', BOX); return {id, draftId: id}; },
    update_draft: async i => { const d = BOX.drafts.find(x => x.id === i.draftId); if (!d) return mail.create_draft(i); d.message = message(d.message.id, {from: ME, to: list(i.to), cc: list(i.cc), subject: i.subject || '', body: i.body || '', date: new Date().toISOString(), labels: ['DRAFT']}); store.set('mail', BOX); return {id: d.id, draftId: d.id}; },
    delete_draft: async i => { BOX.drafts = BOX.drafts.filter(x => x.id !== i.draftId); store.set('mail', BOX); return {}; },
    send_message: async i => { await wait(500); const to = list(i.to), t = newThread(), self = to.length && to.every(e => e.toLowerCase() === ME), copy = /^\[Terminal record\]/.test(i.subject || ''), drill = /\[TERMINAL TEST\]/.test(i.subject || '');
      const senders = window.DEMO_PRACTICE_SENDERS; const m = put(t, {from: drill ? senders[practice++ % senders.length] : ME, to, cc: list(i.cc), subject: i.subject || '', body: i.body || '', attachments: i.attachments, labels: drill ? ['INBOX', 'UNREAD'] : self && !copy ? ['SENT', 'INBOX'] : ['SENT']}); changed(); maybeAnswer(t, i.subject || '', to); return {id: m.id, threadId: t.id}; },
    reply: async i => { await wait(500); const [t, o] = findMsg(i.messageId); const m = put(t, {from: ME, to: list(i.to).length ? list(i.to) : [o.sender], cc: list(i.cc), subject: /^re:/i.test(o.subject) ? o.subject : 'Re: ' + o.subject, body: i.body || '', attachments: i.attachments, labels: ['SENT']}); changed(); return {id: m.id, threadId: t.id}; },
    forward: async i => { await wait(500); const [, o] = findMsg(i.messageId), t = newThread(); const m = put(t, {from: ME, to: list(i.to), cc: list(i.cc), subject: 'Fwd: ' + o.subject, body: (i.forwardText || '') + '\n\n---------- Forwarded message ----------\nFrom: ' + o.sender + '\nSubject: ' + o.subject + '\n\n' + o.plaintextBody, files: o.attachments.map(a => a.filename), labels: ['SENT']}); o.attachments.forEach(a => { const b = blobs.get(o.id + '|' + a.filename); if (b) blobs.set(m.id + '|' + a.filename, b); }); changed(); return {id: m.id, threadId: t.id}; }
  };

  // ---------- file store ----------
  const uploads = new Map(), gone = new Set(store.get('gone') || []);
  const FMIME = 'application/vnd.demo-files.folder';
  const meta = f => ({id: DT.FILE(f.name), title: f.name, name: f.name, mimeType: mimeOf(f.name), size: 48000, modifiedTime: DT.AT(f.at), viewUrl: DT.LINK(f.name)});
  const fileBy = id => Object.values(window.DEMO_FILES).find(f => DT.FILE(f.name) === id);
  const folderId = k => DT.FOLDER(k).split('/').pop();
  const files = {
    search_files: async i => { await wait(100); const q = String(i.query || ''), par = (/parentId = '([^']+)'/.exec(q) || /'([^']+)' in ancestors/.exec(q) || [])[1], w = (/(?:fullText|title|name) contains '((?:\\'|[^'])*)'/.exec(q) || [])[1], after = (/modifiedTime > '([^']+)'/.exec(q) || [])[1];
      const words = String(w || '').toLowerCase().split(/[^a-z0-9]+/).filter(x => x.length > 1); let L = Object.values(window.DEMO_FILES).filter(f => f.folder && !gone.has(f.name));
      if (par) L = L.filter(f => folderId(f.folder) === par); if (after) L = L.filter(f => new Date(DT.AT(f.at)) > new Date(after));
      if (words.length) L = L.filter(f => { const hay = JSON.stringify([f.name.replace(/[_.]/g, ' '), f.title, f.blocks]).toLowerCase(); return words.every(x => hay.includes(x)); });
      return {files: L.sort((a, b) => b.at - a.at).slice(0, i.pageSize || 20).map(meta)}; },
    get_file_metadata: async i => { const f = fileBy(i.fileId); if (f) return meta(f); if (uploads.has(i.fileId)){ const u = uploads.get(i.fileId); return {id: i.fileId, title: u.name, mimeType: u.type, size: u.size}; } const k = Object.keys(window.DEMO_FOLDERS).find(x => folderId(x) === i.fileId); if (k) return {id: i.fileId, title: window.DEMO_FOLDERS[k], mimeType: FMIME, viewUrl: DT.FOLDER(k)}; throw fail('not_found', 'That file is not in the demo'); },
    read_file_content: async i => { const f = fileBy(i.fileId); if (!f) throw fail('not_found', 'That file is not in the demo'); return {fileContent: window.DEMO_DOCS.text(f)}; },
    get_file_permissions: async () => ({permissions: [{type: 'user', role: 'owner', emailAddress: ME}]}),
    trash_file: async i => { const f = fileBy(i.fileId); if (f){ gone.add(f.name); store.set('gone', [...gone]); } return {}; }
  };
  const events = clone(window.DEMO_CALENDAR).map(e => ({id: e.id, summary: e.title, title: e.title, start: {dateTime: e.start}, end: {dateTime: e.end}, location: e.location, attendees: [{email: ME, self: true, responseStatus: 'needsAction'}]}));
  const calendar = {list_events: async () => ({events}), respond_to_event: async i => { const e = events.find(x => x.id === i.eventId); if (e) e.attendees[0].responseStatus = i.responseStatus; return {}; }};

  // "then" must not look like a method, or await would hang
  const serve = api => new Proxy(api, {get: (t, k) => k === 'then' ? undefined : t[k] || (async () => { throw fail('not_available', 'Not part of this demo'); })});
  const servers = {mail: serve(mail), files: serve(files), calendar: serve(calendar)};
  const svc = {
    server: async n => servers[n], callTool: async (n, tool, input) => ({payload: await servers[n][tool](input || {})}), listTools: async () => ({}),
    watchTool: (n, tool, input, cb) => { let on = true, t = 0; const run = () => { clearTimeout(t); t = setTimeout(async () => { if (on) cb({type: 'data', result: {payload: await servers[n][tool](input)}}); }, 80); }; watchers.add(run); run(); return {unsubscribe(){ on = false; watchers.delete(run); }}; }
  };

  // ---------- saving and uploading ----------
  const downloads = {save: async o => { const b = o.data instanceof Blob ? o.data : new Blob([o.data]); try { const real = window.claude && window.claude.use ? await Promise.race([window.claude.use('downloads'), new Promise(r => setTimeout(() => r(null), 1500))]) : null; if (real) return void await real.save({filename: o.filename, data: b}); } catch(e){ if (window.claude && window.claude.use) throw e; } const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = o.filename; a.dataset.demoOk = '1'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); }};
  const assets = {upload: async f => { const id = 'up-' + DT.hash((f.name || 'file') + Date.now()) + '-file'; uploads.set(id, f); return {url: 'https://files.example.com/file/d/' + id + '/view'}; }};

  // ---------- links: nothing leaves this page ----------
  function toast(t){ let x = document.getElementById('demoToast'); if (!x){ x = document.createElement('div'); x.id = 'demoToast'; x.setAttribute('role', 'status'); document.body.append(x); } x.textContent = t; x.classList.add('on'); clearTimeout(x._t); x._t = setTimeout(() => x.classList.remove('on'), 4200); }
  async function openLink(url){
    const u = String(url || ''), id = (/\/(?:file|document)\/d\/([\w-]+)/.exec(u) || /[?&]id=([\w-]+)/.exec(u) || [])[1];
    if (/^blob:|^data:/.test(u)) return;
    if (id){ const f = fileBy(id), up = uploads.get(id); try { if (f && f.kind === 'sheet') return sheetBox(f); const b = await DEMO.file(id); if (b && window.__docPreview) return void await window.__docPreview({blob: b, mime: b.type, name: f ? f.name : up.name, key: 'lnk|' + id, title: f ? f.name : up.name, acts: [{t: 'Save file', fn: () => downloads.save({filename: f ? f.name : up.name, data: b})}]}); } catch(e){} return toast('This file was added in another session of the demo, so it is no longer here.'); }
    const fo = (/folders\/([\w-]+)/.exec(u) || [])[1]; if (fo){ location.hash = '#events'; return toast('Folders open inside Events. Open the event, then tap “All summit files”.'); }
    toast(/accounts\.example/.test(u) ? 'In the real product this opens your email account’s security page.' : 'Outside links are turned off in this demo.');
  }
  function sheetBox(f){ const b = document.createElement('div'); b.className = 'demosheet'; const t = f.blocks[0]; b.innerHTML = '<div role="dialog" aria-modal="true"><h3></h3><table><thead><tr></tr></thead><tbody></tbody></table><button type="button">Close</button></div>'; b.querySelector('h3').textContent = f.title;
    t[1].forEach(x => { const c = document.createElement('th'); c.textContent = x; b.querySelector('tr').append(c); }); t[2].forEach(r => { const tr = document.createElement('tr'); r.forEach(x => { const c = document.createElement('td'); c.textContent = x; tr.append(c); }); b.querySelector('tbody').append(tr); }); b.querySelector('button').onclick = () => b.remove(); document.body.append(b); b.querySelector('button').focus(); }
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href]'); if (!a || a.dataset.demoOk || a.download) return; const h = a.getAttribute('href'); if (/^https?:/i.test(h)){ const went = e.defaultPrevented; e.preventDefault(); if (!went && !/^https:\/\/mail\.example\.com/.test(h)) openLink(h); } }, false);
  window.open = u => { openLink(u); return null; };

  window.DEMO = {
    tz: (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch(e){ return 'UTC'; } })(), locale: 'en-US', offset: () => -new Date().getTimezoneOffset() * 60000, blank: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
    use: async n => n === 'db' ? db : n === 'svc' ? svc : n === 'downloads' ? downloads : n === 'assets' ? assets : n === 'sample' ? window.DEMO_ASSISTANT : null,
    attachment: async (mid, name) => blobs.get(mid + '|' + name) || (window.DEMO_FILES[name] ? window.DEMO_DOCS.blob(window.DEMO_FILES[name]) : null),
    file: async id => { const f = fileBy(id); return f ? window.DEMO_DOCS.blob(f) : uploads.get(id) || null; },
    signature: who => window.DEMO_DOCS.signature(who === 'boss' ? C.BOSS_FULL : C.USER_FULL),
    openLink, toast, box: BOX, search, docs,
    // a new email comes in from outside. o: {from, subject, body, files, held}
    deliver(o){ const t = newThread(), m = put(t, {from: o.from, to: [ME], cc: [], subject: o.subject, body: o.body, files: o.files || [], labels: o.held ? ['L-held', 'UNREAD'] : ['INBOX', 'UNREAD']}); changed(); return {id: m.id, threadId: t.id}; },
    onMail(f){ watchers.add(f); return () => watchers.delete(f); },
    reset(){ try { Object.keys(sessionStorage).filter(k => /^demo:/.test(k)).forEach(k => sessionStorage.removeItem(k)); Object.keys(localStorage).filter(k => /^hud/.test(k)).forEach(k => localStorage.removeItem(k)); } catch(e){} location.hash = ''; location.reload(); }
  };
})();

/* Simple home: one box to ask in, and what matters today in plain words, for the person using it.
   app.js calls paint() when the chat is empty, and answer() before anything goes to the assistant. */
(function(){
  const C = window.DEMO_COMPANY, P = window.DEMO_PEOPLE, money = n => C.CUR + Number(n || 0).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2}), whole = n => C.CUR + Math.round(n || 0).toLocaleString('en-US');
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const join = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1];
  const many = (n, one, more) => n === 1 ? one : more;

  const PEOPLE = {
    staff: {full: C.USER_FULL, first: C.USER_FIRST, role: C.USER_ROLE, lines: ['reply', 'in', 'out', 'watch'], eg: [['Write a letter', '', 'Write a letter to '], ['Set a reminder', '', 'Remind me to '], ['Find a file', '', 'Find '], ['Show our finances', 'Show our finances']]},
    finance: {full: P.grace[0], first: P.grace[0].split(' ')[0], role: P.grace[2], lines: ['bills', 'in', 'cash', 'watch'], eg: [['Profit and loss', 'Show the profit and loss for this year'], ['Balance sheet', 'Show the balance sheet for this year'], ['Remind who owes us', 'Draft a payment reminder'], ['Expense report', '', 'Make an expense report for ']]},
    boss: {full: C.BOSS_FULL, first: C.BOSS_FULL.split(' ')[0], role: 'President', lines: ['profit', 'cash', 'decide', 'watch'], eg: [['Brief me', 'Brief me'], ['Show our finances', 'Show our finances'], ['Biggest customers', 'Who are our biggest customers?'], ['Can we afford it?', '', 'Can we afford ']]}
  };
  const key = () => { try { const k = localStorage.getItem('hudWho'); return PEOPLE[k] ? k : 'staff'; } catch(e){ return 'staff'; } }, who = () => PEOPLE[key()];

  // the numbers everything here is made from
  function data(){
    const rec = (((window.DEMO.docs || {})['money/receivables'] || {}).items || []).filter(x => x.status !== 'paid'), left = x => x.amount - (x.status === 'partial' ? Number(x.paid_amount) || 0 : 0);
    const held = window.DEMO.box.threads.filter(t => t.messages.some(m => m.labelIds.includes('L-held')) && !t.messages.some(m => m.labelIds.includes('TRASH'))).length;
    const due = (window.COMPANY_RENEWALS ? window.COMPANY_RENEWALS() : []).slice().sort((a, b) => a.days - b.days);
    const cards = window.ACCOUNTS && window.ACCOUNTS.cards ? window.ACCOUNTS.cards() : [];
    return {R: window.__replyReady ? window.__replyTop : null, rec, owed: rec.reduce((s, x) => s + left(x), 0), held, due, cards, T: window.ACCOUNTS && window.ACCOUNTS.totals ? window.ACCOUNTS.totals() : {sum: 0, count: 0, stopped: 0}, F: window.FINANCE.now()};
  }
  const runs = d => d.name.replace(/ \(.*\)$/, '') + (d.days < 0 ? ' has run out' : d.days === 0 ? ' runs out today' : ' runs out in ' + d.days + many(d.days, ' day', ' days'));

  // each line: a number, plain words, and the question it asks when tapped
  const LINE = {
    reply: d => !d.R ? {n: '…', t: 'emails to answer', s: 'Reading your email', q: ''} : d.R.n ? {n: String(d.R.n), t: many(d.R.n, 'email to answer', 'emails to answer'), s: 'Start with: ' + d.R.subject, q: 'What needs my reply today?'} : {n: '0', t: 'emails to answer', s: 'You are all caught up.', q: ''},
    in: d => ({m: 1, n: money(d.owed), t: 'owed to us', s: d.rec.length ? 'From ' + join(d.rec.map(x => x.who)) : 'Everyone has paid.', q: d.rec.length ? 'Who still owes us money?' : ''}),
    out: d => ({m: 1, n: money(d.T.sum), t: 'to pay', s: (d.T.count ? d.T.count + many(d.T.count, ' bill', ' bills') + (d.T.next ? '. The next is due ' + d.T.next : '') : 'No bills to pay.') + (d.T.stopped ? '. ' + d.T.stopped + ' more stopped' : ''), q: d.T.count || d.T.stopped ? 'What bills do we need to pay?' : ''}),
    bills: d => { const w = d.cards.filter(b => b.state !== 'approved').length; return {n: String(w), t: many(w, 'bill to check', 'bills to check'), s: d.T.count ? money(d.T.sum) + ' to pay' + (d.T.next ? '. The next is due ' + d.T.next : '') : 'Nothing to pay.', q: d.cards.length ? 'What bills do we need to pay?' : ''}; },
    decide: d => { const w = d.cards.filter(b => b.state === 'check'), st = d.cards.filter(b => b.state === 'stop').length; return {n: String(w.length), t: many(w.length, 'bill needs your approval', 'bills need your approval'), s: w.length ? 'From ' + join(w.map(b => b.who)) + (st ? '. ' + st + ' more stopped by the checks' : '') : 'Nothing is waiting for you.', q: d.cards.length ? 'What bills do we need to pay?' : ''}; },
    cash: d => ({m: 1, n: whole(d.F.cash), t: 'in the bank', s: d.T.sum ? 'Bills to pay: ' + money(d.T.sum) : 'No bills waiting.', q: 'Show our cash flow this year'}),
    profit: d => ({m: 1, n: whole(Math.abs(d.F.profit)), t: (d.F.profit < 0 ? 'loss' : 'profit') + ' so far this year', s: 'All of last year: ' + whole(d.F.last), q: 'How are we doing this year?'}),
    // one warning at a time: an expiry within a week, then a held email, then a later expiry
    watch: d => { const e = d.due[0], exp = e && {k: 'watch', t: runs(e), s: 'Tap to see what to renew.', q: 'What do we need to renew?'}; return e && e.days <= 7 ? exp : d.held ? {k: 'watch', t: d.held + many(d.held, ' email looks', ' emails look') + ' like a scam', s: 'Kept out of the inbox. Do not pay or click anything in ' + many(d.held, 'it', 'them') + '.', q: 'Show the held emails'} : exp || null; }
  };
  const facts = () => { const d = data(); return who().lines.map(k => { const f = LINE[k](d); return f && Object.assign({k}, f); }).filter(Boolean); };

  function paint(w, send, fill){
    const hr = Number(new Date().toLocaleString('en-US', {hour: 'numeric', hour12: false, timeZone: window.DEMO.tz})) % 24, hello = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
    const eg = el('div', 'hm-eg'), hd = el('div', 'hm-hd'), h = el('h2', 'hm-h'), lab = el('label', 'hm-who'), se = el('select'), list = el('div', 'hm-list');
    Object.entries(PEOPLE).forEach(([k, p]) => { const o = el('option', '', p.first + ', ' + p.role); o.value = k; se.append(o); });
    lab.append(el('span', '', 'Using it as '), se); hd.append(h, lab); w.append(eg, hd, list);
    let was = '';
    const draw = () => { let F; try { F = facts(); } catch(e){ return; } const now = JSON.stringify(F); if (now === was) return; was = now;
      list.replaceChildren(...F.map(f => { const b = el(f.q ? 'button' : 'div', 'hm-row ' + f.k); if (f.q){ b.type = 'button'; b.addEventListener('click', () => send(f.q)); }
        const a = el('span', 'hm-a'); if (f.n) a.append(el('b', 'hm-n' + (f.m ? ' hm-money' : ''), f.n), ' '); a.append(el('span', 'hm-t', f.t)); b.append(a, el('span', 'hm-s', f.s)); return b; })); };
    const person = () => { const p = who(); se.value = key(); h.textContent = hello + ', ' + p.first + '.'; eg.replaceChildren(...p.eg.map(([t, ask, start]) => { const b = el('button', '', t); b.type = 'button'; b.addEventListener('click', () => ask ? send(ask) : fill(start)); return b; })); was = ''; draw(); };
    se.addEventListener('change', () => { try { localStorage.setItem('hudWho', se.value); } catch(e){} person(); });
    person(); const iv = setInterval(() => { if (!w.isConnected) return clearInterval(iv); if (!document.hidden) draw(); }, 1500);
  }

  // ---------- answers the terminal gives by itself ----------
  const replies = q => /^(show |list )?(me )?(what|which|who|any|the|my)?\b.*\b(needs?|need|waiting for|to) (my |an |a )?(reply|answer)\b[^:]{0,24}$/i.test(q) && !/\b(draft|write|send|reply to|letter)\b/i.test(q);
  const asksHelp = q => /^(help|what can (you|this|i) (do|ask)|how do(es)? (this|i) (work|use)|what is this)\b/i.test(q);
  const asksLate = q => /\b(overdue|past due|late (payments?|bills?|invoices?))\b/i.test(q) && !/\b(letter|email|draft|write|remind)\b/i.test(q);
  const asksMeet = q => /\b(meetings?|calendar|schedule|appointments?|agenda|coming up)\b/i.test(q) && /\b(what|what's|when|any|my|our|show|do (i|we)|today|tomorrow|week|next)\b/i.test(q) && !/\b(minutes|prep|prepare|write|draft|send|letter|email|invite|invitation|attendance|make|report|add|create|remind|traffic)\b/i.test(q);
  const asksBills = q => /^(please )?approve\b/i.test(q) && !/letter/i.test(q) || /\b(what|how much) do we owe\b/i.test(q) || /\b(bills?|invoices?)\b/i.test(q) && /\b(pay|due|approve|approval|check|waiting|stopped|what|which|any|show|list|need)\b/i.test(q) && !/\b(make|write|draft|letter|email|find|from|owes? us|unpaid by|section|bill for|create|send)\b/i.test(q) || /\bwhat do we owe\b|\b(needs?|waiting for) my (approval|decision|signature|ok)\b/i.test(q);
  const asksBrief = q => /^(please )?(brief me|give me (a|the|my) (brief|briefing|overview|summary)|(daily|morning) (brief|briefing|report)|what('s| is) (going on|happening|new|important)|what do i need to know|what should i (know|do)( first)?|status report|overview|(what|anything|is there anything).{0,20}\b(worry|worried|wrong|urgent|problems?|risks?)|any (problems?|risks?|issues?))/i.test(q) && !/email|letter|weekly|monthly|meeting|port|planning/i.test(q);

  function billCards(w, api, note, only, some){
    const all = window.ACCOUNTS.cards(), L = some ? all.filter(b => some.some(x => x.id === b.id)) : only ? all.filter(b => b.who === only) : all, clean = L.filter(b => b.state === 'check' && b.clean), T = window.ACCOUNTS.totals(), wait = L.filter(b => b.state === 'check').length; w.replaceChildren();
    w.append(el('p', 'fn-s', note || (only ? (L.length ? `We have ${L.length} open ${many(L.length, 'bill', 'bills')} from ${only}.` : `We owe ${only} nothing right now.`) : !L.length ? 'There are no bills to pay right now.' : (wait ? wait + many(wait, ' bill is', ' bills are') + ' waiting for approval. ' : 'Nothing is waiting for approval. ') + money(T.sum) + ' to pay in all.' + (T.stopped ? ' ' + T.stopped + many(T.stopped, ' is', ' are') + ' stopped. Do not pay ' + many(T.stopped, 'it', 'them') + ' yet.' : ''))));
    if (clean.length > 1) w.append(api.btn('Approve the ' + clean.length + ' with no problems', () => { const n = clean.filter(b => window.ACCOUNTS.approve(b.id)).length; billCards(w, api, n + ' bills are approved. Nothing is paid until someone pays them from your bank.', only, some); }, 'small nextact big1'));
    L.forEach(b => { const c = el('div', 'rcard bill' + (b.state === 'stop' ? ' stop' : '')), a = el('div', 'cacts'), top = el('div', 'rc-top'); top.append(el('b', 'rc-w', b.who), el('b', 'rc-sum', b.sum));
      c.append(top, el('div', 'rc-s', b.no + (b.due ? ', due ' + b.due : ', no due date')), el('p', 'rc-g', b.state === 'approved' ? 'Approved by ' + b.by + '. Pay it from your bank.' : (b.state === 'stop' ? 'Stopped. ' : '') + b.note));
      if (b.state === 'check') a.append(api.btn('Approve', () => { if (window.ACCOUNTS.approve(b.id)) billCards(w, api, b.who + ', ' + b.sum + ', is approved. Nothing is paid until someone pays it from your bank.', only, some); }, 'small nextact'));
      if (b.state === 'approved') a.append(api.btn('Mark as paid', () => { window.ACCOUNTS.paid(b.id); billCards(w, api, b.who + ', ' + b.sum + ', is marked as paid.', only, some); }, 'small'));
      a.append(api.btn('See the bill', () => { api.open('#accountant'); window.ACCOUNTS.show(b.id); }, 'small')); c.append(a); w.append(c); });
    return w;
  }
  // the whole day on one page. Each person gets their own work first.
  function brief(w, api){
    const d = data(), F = d.F, st = d.cards.filter(b => b.state === 'stop').length, wait = d.cards.filter(b => b.state === 'check').length, p = (h, t, q, label) => { const s = el('section', 'br'); s.append(el('h3', '', h), el('p', 'fn-s', t)); if (q) s.append(api.btn(label, () => api.send(q), 'small')); w.append(s); };
    const late = d.rec.slice().sort((a, b) => a.billed < b.billed ? -1 : 1)[0], days = late ? Math.round((Date.now() - Date.parse(late.billed)) / 864e5) : 0, S = {
      money: () => p('Money', `We made ${whole(F.profit)} so far this year. There is ${whole(F.cash)} in the bank. ${F.month} so far: ${whole(F.mIn)} in, ${whole(F.mOut)} out.`, 'How are we doing this year?', 'See the graphs'),
      bills: () => { if (d.cards.length) p(who() === PEOPLE.boss ? 'Waiting for a decision' : 'Bills', (wait ? `${wait} ${many(wait, 'bill needs', 'bills need')} approval, ${money(d.T.sum)} to pay in all.` : `No bill is waiting. ${money(d.T.sum)} is approved and still to pay.`) + (st ? ` ${st} more ${many(st, 'is', 'are')} stopped by the checks.` : ''), 'What bills do we need to pay?', 'See the bills'); },
      owed: () => { if (late) p('Owed to us', `${money(d.owed)} from ${join(d.rec.map(x => x.who))}. ${late.who} has waited longest, ${days} ${many(days, 'day', 'days')}.`, 'Who still owes us money?', 'See who owes'); },
      care: () => { const care = d.due.slice(0, 2).map(x => runs(x) + '.'); if (d.held) care.push(d.held + many(d.held, ' email looks', ' emails look') + ' like a scam and ' + many(d.held, 'was', 'were') + ' kept out of the inbox.'); if (care.length) p('Be careful', care.join(' '), 'What do we need to renew?', 'See what to renew'); },
      mail: () => { if (d.R && d.R.n) p('Email', `${d.R.n} ${many(d.R.n, 'email needs', 'emails need')} an answer. First: ${d.R.subject}.`, 'What needs my reply today?', 'See the emails'); },
      tasks: () => { const T = window.TASKS && window.TASKS.ready() ? window.TASKS.list().filter(t => !t.done) : []; if (T.length) p('Your tasks', `${T.length} ${many(T.length, 'task is', 'tasks are')} open. First: ${T[0].text}.`, 'Show my tasks', 'See the list'); },
      meet: () => { const c = (window.DEMO_DATA.calendar || [])[0]; if (c) p('Next meeting', `${c[2]}, ${c[0]} at ${c[1]}. ${c[3]}.`, 'What meetings do I have?', 'See all meetings'); }
    };
    (who() === PEOPLE.boss ? ['money', 'bills', 'owed', 'care', 'meet', 'mail'] : who() === PEOPLE.finance ? ['bills', 'owed', 'care', 'money', 'meet'] : ['mail', 'tasks', 'meet', 'care', 'owed']).forEach(k => S[k]());
    return w;
  }
  const HELP = [['Money', ['How are we doing this year?', 'Show the financial statements for ' + (new Date().getFullYear() - 1), 'Can we afford a truck for ' + C.CUR + '60,000?', 'Forecast the next three months', 'Where can we save money?']], ['Bills and customers', ['What bills do we need to pay?', 'Who still owes us money?', 'Who are our biggest customers?']], ['Email and letters', ['What needs my reply today?', 'Write a thank-you letter to Dana Whitlock', 'Show the held emails']], ['Everything else', ['Find the venue contract', 'What do we need to renew?', 'What meetings do I have?', 'Show my tasks', 'Make the text bigger']]];
  function help(w, api){ w.append(el('p', 'fn-s', 'Ask in your own words. Here are some things to try. Tap one.')); HELP.forEach(([h, L]) => { w.append(el('h3', '', h)); const b = el('div', 'hm-eg'); L.forEach(t => b.append(api.btn(t, () => api.send(t)))); w.append(b); }); return w; }
  function late(api){ const d = data(), now = new Date(); now.setHours(0, 0, 0, 0); const B = d.cards.filter(b => b.state !== 'stop' && b.due && Date.parse(b.due) < now), old = d.rec.map(x => [x, Math.round((Date.now() - Date.parse(x.billed)) / 864e5)]).filter(x => x[1] > 14).sort((a, b) => b[1] - a[1]), w = el('div', 'fn');
    w.append(el('h3', '', 'Bills we should have paid'), el('p', 'fn-s', B.length ? B.map(b => b.who + ' ' + b.no + ', ' + b.sum + ', was due ' + b.due).join('. ') + '.' : 'None. Nothing we owe is late.'), el('h3', '', 'Customers who have not paid us'), el('p', 'fn-s', old.length ? old.map(([x, n]) => x.who + ': billed ' + n + ' days ago, ' + x.what).join('. ') + '.' : 'Nobody has waited more than two weeks.')); if (old.length) w.append(api.btn('Write a reminder to ' + old[0][0].who, () => api.send('Draft a payment reminder to ' + old[0][0].who), 'small')); return {node: w, text: w.textContent}; }
  function meet(api){ const w = el('div', 'fn'); window.DEMO_DATA.calendar.forEach(([day, at, what, where, note, ask]) => { const s = el('section', 'br'); s.append(el('h3', '', day + ', ' + at), el('p', 'fn-s', what + '. ' + where + '. ' + note)); if (ask) s.append(api.btn('Answer them', () => api.send(ask), 'small')); w.append(s); }); return {node: w, text: 'Coming up: ' + window.DEMO_DATA.calendar.map(x => x.slice(0, 5).join(', ')).join('; ')}; }
  // emails are signed by the person using it
  function sign(t){ const p = who(); if (p === PEOPLE.staff) return t; const L = String(t).split('\n'); for (let i = L.length - 1, n = 0; i >= 0 && n < 8; i--, n++) if (L[i].trim() === C.USER_FULL){ L[i] = p.full; if ((L[i + 1] || '').trim() === C.USER_ROLE) L[i + 1] = p.role; break; } return L.join('\n'); }
  // gives back what to show and what the assistant should remember, or nothing
  function answer(q, api){
    q = window.FINANCE.tidy(q);
    const day = window.DAILY.answer(q, api, {el, many, money, join, data, who, C, P, facts, late, meet, billCards}); if (day && !day.brief) return day;
    if (replies(q) && window.__replyTop) return {replies: true};
    if (day || asksBrief(q)){ const n = brief(el('div', 'fn'), api); return {node: n, text: [...n.querySelectorAll('h3,p')].map(x => x.textContent).join(' ')}; }
    if (asksHelp(q)) return {text: 'Showed what can be asked.', node: help(el('div', 'fn'), api)};
    if (asksLate(q)) return late(api);
    if (asksMeet(q) && window.DEMO_DATA.calendar) return meet(api);
    const sp = window.FINANCE.match(q); if (sp) return {node: window.FINANCE.card(sp), text: window.FINANCE.text(sp)};
    if (asksBills(q) && window.ACCOUNTS) { const low = ' ' + q.toLowerCase() + ' ', names = [...new Set(Object.values(window.DEMO_INVOICES.vendors).map(v => v.name).concat(window.ACCOUNTS.cards().map(b => b.who)))], only = names.find(n => low.includes(n.toLowerCase().split(' ')[0])); return {node: billCards(el('div', 'fn'), api, '', only), text: window.ACCOUNTS.summary()}; }
    return null;
  }
  window.SIMPLE = {examples: () => who().eg.filter(x => x[1]).map(x => x[1]), paint, facts, answer, who, sign};
})();

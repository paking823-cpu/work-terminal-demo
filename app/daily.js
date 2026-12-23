/* Everyday questions the app answers by itself, the same way every time: tasks, payments, bills, sums, dates and "how do I".
   simple.js asks answer() first. Anything it does not know goes on to the assistant. */
(function(){
  const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch(e){ return null; } };
  const n2 = s => Number(String(s).replace(/[^\d.-]/g, '')), ago = d => Math.max(0, Math.round((Date.now() - Date.parse(d)) / 864e5));
  let last = null; // the last change made from the chat, so "undo that" works

  function big(on){ LS('hudBigText', on ? '1' : null); document.body.classList.toggle('bigtext', !!on); }
  window.BIGTEXT = {get: () => LS('hudBigText') === '1', set: big}; if (LS('hudBigText') === '1') document.body.classList.add('bigtext');

  // plain sums, worked out without running any typed code
  function sum(q){
    const l = ' ' + q.toLowerCase().replace(/[$€£₱,?=]/g, m => m === ',' || m === '?' || m === '=' ? '' : '').replace(/^\s*(please )?(what'?s|what is|how much is|calculate|compute|work out)\s+/, '').trim();
    const show = v => (Math.round(v * 100) / 100).toLocaleString('en-US', {maximumFractionDigits: 2});
    let m = /^\s*([\d.]+)\s*(?:%|percent)\s*(?:of|off)\s*([\d.]+)\s*$/.exec(l); if (m) return show(/off/.test(l) ? m[2] * (1 - m[1] / 100) : m[1] / 100 * m[2]);
    m = /^\s*([\d.]+)\s*(\+|plus|-|minus|less)\s*([\d.]+)\s*(?:%|percent)\s*$/.exec(l); if (m) return show(m[1] * (1 + (/\+|plus/.test(m[2]) ? 1 : -1) * m[3] / 100));
    const t = l.replace(/plus/g, '+').replace(/minus/g, '-').replace(/divided by|÷/g, '/').replace(/multiplied by|times|×|(?<=\d)\s*x\s*(?=\d)/g, '*').replace(/\s+/g, ''); if (!/^\d+(\.\d+)?([-+*/]\d+(\.\d+)?)+$/.test(t)) return null;
    const N = t.split(/[-+*/]/).map(Number), O = t.match(/[-+*/]/g); for (let i = 0; i < O.length;) if (/[*/]/.test(O[i])){ N.splice(i, 2, O[i] === '*' ? N[i] * N[i + 1] : N[i] / N[i + 1]); O.splice(i, 1); } else i++;
    const v = O.reduce((a, o, i) => o === '+' ? a + N[i + 1] : a - N[i + 1], N[0]); return isFinite(v) ? show(v) : 'You cannot divide by zero.';
  }

  const HOW = [
    [/attach|upload|add a (file|photo|picture)/, 'Tap the paper clip next to the box where you type, and pick the file. Then say what to do with it, for example “Email this to Grace”.'],
    [/(reply|answer|respond).*e?mail|(reply|answer|respond) to|send an? e?mail|write an? e?mail/, 'Just say who and what. For example “Email Marcus Bell that the delivery is late”. You see the email first. It goes out only when you tap Send now.', 'What needs my reply today?'],
    [/letter/, 'Say who it is for and what it is about. For example “Write a thank-you letter to Dana Whitlock”. You see it as a page before you save or send it.', 'Write a thank-you letter to Dana Whitlock'],
    [/(add|enter|scan|process).*(bill|invoice)/, 'Bills that come by email are read by themselves. To add one from paper, open All tools, then Accountant, then “Add a PDF or photo”.', 'What bills do we need to pay?'],
    [/(make|create|send).*(bill|invoice)/, 'Say who it is for, how much, and what for. For example “Make an invoice for Tideline Freight, 5000 for storage”.'],
    [/approve|pay/, 'Ask “What bills do we need to pay?” and tap Approve on the ones that are right. Pay them from your bank, then tap Mark as paid here.', 'What bills do we need to pay?'],
    [/save|pdf|print|download|excel|spreadsheet/, 'Open the page or statement first. The save buttons are under it. For the books, ask “Save the ' + (new Date().getFullYear() - 1) + ' statements as PDF”.'],
    [/(find|search|look for)/, 'Type “Find” and a few words from it. For example “Find the venue contract”.', 'Find the venue contract'],
    [/remind|task|to.?do/, 'Type “Remind me to” and what it is. It goes on this week’s list. Ask “Show my tasks” to see the list.', 'Show my tasks'],
    [/hide|privacy|blur/, 'Open All tools, then Settings, and turn on Privacy mode. Amounts and addresses are blurred until you turn it off.'],
    [/start over|reset|begin again/, 'Open All tools, then Settings, and tap Reset the demo. Everything goes back to how it was.'],
    [/(switch|change).*(person|user|name|president|finance)/, 'On the home screen, use the list next to “Using it as”.']
  ];

  function answer(q, api, X){
    const {el, many, money, join, data, who, C, P} = X, l = q.toLowerCase().replace(/[’']/g, "'").trim(), box = () => el('div', 'fn'), say = (t, L) => { const w = box(); w.append(el('p', 'fn-s', t)); (L || []).forEach(([a, b]) => w.append(api.btn(a, () => typeof b === 'function' ? b(w) : api.send(b), 'small'), ' ')); return {node: w, text: t}; };
    // a change made here: say it, and offer to take it back
    const did = (t, undo, more) => { last = {t, undo}; const r = say(t, [['Undo', w => { if (last && last.undo === undo){ undo(); last = null; w.replaceChildren(el('p', 'fn-s', 'Undone. It is back as it was.')); } else w.replaceChildren(el('p', 'fn-s', 'This was already undone, or something else changed after it.')); }]]); if (more) r.node.append(more); return r; };
    const RX = window.RECEIVABLES ? window.RECEIVABLES() : [], hit = name => new RegExp('\\b' + name.toLowerCase().split(' ')[0].replace(/[^a-z]/g, '') + '\\b').test(l), cust = RX.find(x => hit(x.who)), cards = window.ACCOUNTS ? window.ACCOUNTS.cards() : [], left = x => Number(x.amount) - (x.status === 'partial' ? Number(x.paid_amount) || 0 : 0);
    let m;

    if (/^(please )?undo( (that|it|this|the last (one|change|thing)))?[.!]?$/.test(l)){ if (!last) return say('I have nothing to undo here. To take a task off the list, ask “Show my tasks” and tap the × next to it. Emails that were sent cannot be taken back.'); const x = last; last = null; x.undo(); return say('Undone. It is back as it was.'); }

    if (/^(hi|hello|hey|good (morning|afternoon|evening))( there| again)?[.! ]*$/.test(l)){ const F = X.facts().filter(f => f.q).slice(0, 3); return say('Hello, ' + who().first + '. ' + F.map(f => ((f.n ? f.n + ' ' : '') + f.t)).join(', ') + '. Where shall we start?', F.map(f => [f.q, f.q])); }

    if (/^(what('s| is) the time|what time is it|time now)\b/.test(l) || /^(what('s| is) (the |today's )?(date|day)( is it)?( today)?|what (day|date) is (it|today)( today)?)\??$/.test(l)) return say('It is ' + new Date().toLocaleString('en-US', {weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: window.DEMO.tz}) + '.');

    if ((m = sum(q)) !== null) return say(m);

    if (/\b(text|letters|words|font|writing|screen)\b.{0,24}\b(bigger|larger|smaller|normal|small)\b|\b(bigger|larger|smaller|normal) (text|font|letters|writing|words)\b|\b(can'?t|cannot|hard to) (read|see) (this|it|the (text|screen|words|letters))\b/.test(l)){ const on = !/smaller|normal/.test(l); big(on); return say(on ? 'The text is bigger now.' : 'The text is back to normal.', [on ? ['Back to normal', w => { big(false); w.replaceChildren(el('p', 'fn-s', 'The text is back to normal.')); }] : ['Make it bigger', w => { big(true); w.replaceChildren(el('p', 'fn-s', 'The text is bigger now.')); }]]); }

    if (/\bhow (do|can|would|should) (i|we|you)\b|\bforgot how\b|\bshow me how\b|^how to\b/.test(l) && !/\bowe\b|how (do|can) (we|i) (save money|make more|earn)/.test(l)){ const h = HOW.find(x => x[0].test(l)); if (h) return say(h[1], h[2] ? [[h[2], h[2]]] : []); }

    if (/\b(our|the company'?s?|office) (phone|telephone|number|address|office address)\b|\bwhere (are we|is (our|the) office)\b/.test(l) && !/e?mail|account|tax/.test(l)) return say(C.ORG + ', ' + C.ADDRESS1 + ' ' + C.ADDRESS2 + '. Phone ' + C.PHONE + '.');
    if (/\b(cancel|move|reschedule|postpone)\b.*\bmeeting\b/.test(l) && !/letter|e?mail|write|tell|ask/.test(l)){ const r = X.meet(api); r.node.prepend(el('p', 'fn-s', 'I cannot move a meeting by myself. Tell me who to write to, for example “Tell Dana that we need to move the meeting”. These are coming up:')); return r; }

    // ---------- email ----------
    if (/^(please )?(read|check|show|open|see|any|do i have( any)?)( me)? ?((my|the|new|all|unread|today's) )*(e?mails?|inbox|mail|messages)( today)?\??$/.test(l) && window.__replyTop) return {replies: true};
    if (/^how many (new |unread )?(e?mails?|messages)\b/.test(l)){ const day = /today/.test(l), from = day ? new Date().setHours(0, 0, 0, 0) : Date.now() - 7 * 864e5, n = window.DEMO.box.threads.reduce((s, t) => s + t.messages.filter(x => x.sender.toLowerCase() !== C.USER_EMAIL.toLowerCase() && !x.labelIds.some(b => /TRASH|SPAM|DRAFT/.test(b)) && Date.parse(x.date) >= from).length, 0), R = data().R; return say(`You got ${n} ${many(n, 'email', 'emails')} ${day ? 'today' : 'in the last 7 days'}.` + (R && R.n ? ` ${R.n} ${many(R.n, 'needs', 'need')} an answer.` : ''), R && R.n ? [['Show them', 'What needs my reply today?']] : []); }

    // ---------- tasks ----------
    if (window.TASKS && window.TASKS.ready() && ((m = /^(?:please )?(?:mark|tick|check|cross|set)(?: off)?\s+(?:the |my |task )*(.+?)(?: task)?\s+(?:as )?(?:done|finished|complete|completed|off)[.!]?$/.exec(l)) || (m = /^(?:i |i've |i have )?(?:just )?(?:finished|completed|done with)\s+(?:the |my |task )*(.+?)(?: task)?[.!]?$/.exec(l))) && !/\bpaid\b/.test(l)){
      const T = window.TASKS.list(), open = T.filter(t => !t.done), NTH = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'], w = m[1], nth = /^last\b/.test(w) ? open.length - 1 : NTH.findIndex(x => w.startsWith(x)) >= 0 ? NTH.findIndex(x => w.startsWith(x)) : /^#?\d+$/.test(w) ? n2(w) - 1 : -1, W = w.split(/[^a-z0-9]+/).filter(x => x.length > 2 && !/^(the|and|for|with|task)$/.test(x));
      const best = open.map(t => [t, W.filter(x => t.text.toLowerCase().includes(x)).length]).sort((a, b) => b[1] - a[1])[0], t = nth >= 0 ? open[nth] : best && best[1] && best[1] >= W.length / 2 ? best[0] : null;
      if (!t){ const r = say('Which task do you mean? You can tick it here.'); r.node.append(window.TASKS.card()); return r; }
      window.TASKS.edit(t.id, {done: true}); return did('Done. “' + t.text + '” is ticked off.', () => window.TASKS.edit(t.id, {done: false})); }

    // ---------- money customers owe us ----------
    const paidWord = /\b(paid|settled)\b/.test(l), command = /^(please )?(mark|set|record|note)\b/.test(l), ask = /^(did|has|have|is|was)\b/.test(l), bill = cards.find(b => hit(b.who));
    if (cust && (ask && /\b(pay|paid|settled)\b/.test(l) || paidWord && !command && /\?$/.test(l))){ const x = RX.filter(y => y.who === cust.who).sort((a, b) => (a.status === 'paid') - (b.status === 'paid'))[0]; return x.status === 'paid' ? say(`Yes. ${x.who} paid ${money(x.amount)} for ${x.what}.`) : say(`${x.status === 'partial' ? 'Partly. ' + x.who + ' paid ' + money(x.paid_amount) + ' and still owes ' + money(left(x)) : 'Not yet. ' + x.who + ' owes ' + money(left(x))} for ${x.what}.`, [['Write a reminder', 'Draft a payment reminder to ' + x.who]]); }
    if (paidWord && !ask && (command || new RegExp('^(the )?(' + (cust || bill || {who: '#'}).who.toLowerCase().split(' ')[0] + ')\\b').test(l)) && (cust || bill)){
      if (cust && window.RECEIVE){ const x = RX.find(y => y.who === cust.who && y.status !== 'paid'); if (!x) return say(cust.who + ' has already paid in full.'); const a = (/(?:\$|paid (?:us )?)\s*([\d][\d,]*(?:\.\d+)?)/.exec(l) || [])[1], part = a && n2(a) > 0 && n2(a) < left(x) ? n2(a) : 0, undo = window.RECEIVE(x.n - 1, part); return did(part ? `Done. ${x.who} paid ${money(part)}. They still owe ${money(left(x) - part)}.` : `Done. ${x.who} is marked as paid, ${money(left(x))}.`, undo); }
      if (bill){ if (bill.state !== 'approved') return say(`The ${bill.who} bill is not approved yet, so it is not marked as paid.`, [['See the bill', 'Show the bill from ' + bill.who]]); window.ACCOUNTS.paid(bill.id); return did(`Done. ${bill.who} ${bill.no}, ${bill.sum}, is marked as paid.`, () => window.ACCOUNTS.unpaid(bill.id)); } }
    if (command && paidWord && window.ACCOUNTS){ const b = window.ACCOUNTS.bills().find(x => x.state === 'paid' && hit(x.vendor)); return b ? say(`${b.vendor} ${b.number} is already marked as paid.`) : say('Who paid, or which bill did you pay? Use the name of the customer or supplier.', [['Who owes us?', 'Who still owes us money?'], ['Our bills', 'What bills do we need to pay?']]); }
    if (/\bag(e)?ing\b|\baccounts? receivables?\b|how long.*(owed|waiting for|not paid)/.test(l)){ const R = RX.filter(x => x.status !== 'paid'), B = [[0, 30, '0 to 30 days'], [31, 60, '31 to 60 days'], [61, 90, '61 to 90 days'], [91, 1e9, 'More than 90 days']], w = box(), t = el('table', 'fn-tab'), row = (L, k, h) => { const r = el('tr', k || ''); L.forEach((x, i) => r.append(el(i && !h ? 'td' : 'th', '', x))); t.append(r); };
      const all = R.reduce((s, x) => s + left(x), 0); w.append(el('div', 'fn-t', 'Owed to us, by how long it has waited'), el('div', 'fn-big', money(all))); if (!R.length) return say('Nobody owes us anything right now.'); row(['Customer', 'Days', 'Owed'], '', true); R.slice().sort((a, b) => ago(b.billed) - ago(a.billed)).forEach(x => row([x.who, String(ago(x.billed)), money(left(x))])); B.forEach(([a, b, n]) => { const s = R.filter(x => ago(x.billed) >= a && ago(x.billed) <= b).reduce((s, x) => s + left(x), 0); if (s) row([n, '', money(s)], 'tot'); }); const sc = el('div', 'fn-scroll'); sc.append(t); w.append(sc, el('p', 'fn-foot', 'Days are counted from the day we sent the bill.')); return {node: w, text: 'Owed to us: ' + R.map(x => x.who + ' ' + money(left(x)) + ', ' + ago(x.billed) + ' days').join('; ')}; }
    if (/\b(customers?|clients?|who)\b.*\b(late|behind|slow)\b/.test(l) && !/deliver|meeting/.test(l)) return X.late(api);

    // ---------- bills we have to pay ----------
    if (window.ACCOUNTS && !/\b(make|create|write|draft|send|prepare|generate|email)\b/.test(l)){
      const show = (L, t) => ({node: X.billCards(box(), api, t, null, L), text: t + ' ' + L.map(b => b.who + ' ' + b.no + ' ' + b.sum + (b.due ? ' due ' + b.due : '')).join('; ')});
      if (/^(our )?accounts? payables?\??$|^payables?$/.test(l)) return show(cards, '');
      if (/\b(duplicates?|billed twice|sent twice|same (bill|invoice))\b/.test(l)){ const D = cards.filter(b => b.dup); return D.length ? show(D, many(D.length, 'Yes, one bill looks like a copy. Do not pay it twice.', 'Yes, these bills look like copies. Do not pay them twice.')) : say(`No. I compared the ${cards.length} open ${many(cards.length, 'bill', 'bills')} with each other and with the ones already paid, and none is a copy.`); }
      if (/\b(bill|invoice)s?\b/.test(l) && /\bfrom\b/.test(l) && bill) return show(cards.filter(b => b.who === bill.who), `The open ${many(cards.filter(b => b.who === bill.who).length, 'bill', 'bills')} from ${bill.who}:`);
      if (/\b(bills?|payments?)\b/.test(l) && /\bnext\b.*\bdue\b|\bdue next\b|\bnext bill\b/.test(l)){ const b = cards.filter(b => b.due && b.state !== 'stop').sort((a, b) => Date.parse(a.due) - Date.parse(b.due))[0]; return b ? show([b], `The next bill is due ${b.due}.`) : say('No bill has a due date right now.'); }
      if (/\bbills?\b/.test(l) && /\b(this|next) (week|month)\b/.test(l)){ const now = new Date(), end = /week/.test(l) ? Date.now() + (/next/.test(l) ? 14 : 7) * 864e5 : +new Date(now.getFullYear(), now.getMonth() + (/next/.test(l) ? 2 : 1), 1), L = cards.filter(b => b.due && b.state !== 'stop' && Date.parse(b.due) < end), nx = cards.filter(b => b.due && b.state !== 'stop').sort((a, b) => Date.parse(a.due) - Date.parse(b.due))[0], when = /week/.test(l) ? (/next/.test(l) ? 'in the next 14 days' : 'in the next 7 days') : 'by the end of ' + (/next/.test(l) ? 'next' : 'this') + ' month'; return L.length ? show(L, `${L.length} ${many(L.length, 'bill is', 'bills are')} due ${when}, ${money(L.reduce((s, b) => s + n2(b.sum), 0))} in all.`) : say(`No bills are due ${when}.` + (nx ? ` The next one is ${nx.who}, ${nx.sum}, due ${nx.due}.` : ''), [['See all bills', 'What bills do we need to pay?']]); }
    }

    // ---------- the day ----------
    if (/\b(urgent|emergency)\b/.test(l) && /^(is|are|what|anything|show|any)\b/.test(l) && !/e?mail about|letter/.test(l) || /^what('s| is| has)? ?(happened|happening|new|going on)( today| this week| here)?\??$/.test(l) || /\b(worry|worried|concerned?)\b/.test(l) && /^(should|do|is|are|what|anything)\b/.test(l) || /^what (should|do|must|can) (i|we) (need to |have to )?(do|work on|finish)( first| next)?( today| now| this (morning|afternoon|week))?\??$/.test(l)) return {brief: true};
    return null;
  }
  window.DAILY = {answer};
})();

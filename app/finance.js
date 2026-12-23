/* Financial statements in the chat: a plain answer, graphs, and the three statements.
   All figures are worked out here from demo-data/finance.js. Claude never writes a number. */
(function(){
  const D = window.DEMO_FINANCE, C = window.DEMO_COMPANY, NOW = new Date(), YEARS = Object.keys(D.years).map(Number).sort();
  const M = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const $$ = n => (n < 0 ? '−' : '') + C.CUR + Math.abs(Math.round(n)).toLocaleString('en-US');
  const sum = L => L.reduce((a, b) => a + b, 0), cap = s => s[0].toUpperCase() + s.slice(1);

  // ---------- the books: every year worked out from the one before, so they always agree ----------
  const BOOK = {};
  function count(){
    let o = Object.assign({}, D.opening); o.retained = o.cash + o.receivable + o.equipment - o.payable - o.loan - o.capital;
    YEARS.forEach(y => {
      const size = D.years[y], live = y === NOW.getFullYear(), n = live ? NOW.getMonth() + 1 : 12;
      const part = m => live && m === n - 1 ? NOW.getDate() / new Date(y, m + 1, 0).getDate() : 1;
      const wob = (m, i) => 1 + (((y * 7 + m * 13 + i * 29) % 11) - 5) / 220;
      const line = ([name, base, follow, extra], i) => ({name, m: Array.from({length: n}, (_, m) => Math.round((base * size * (1 + (D.season[m] - 1) * follow) * (follow ? wob(m, i) : 1) + (extra && extra[0] === m ? extra[1] : 0)) * part(m)))});
      const income = D.income.map(line), costs = D.costs.map((c, i) => line(c, i + 5));
      const before = Array.from({length: n}, (_, m) => sum(income.map(l => l.m[m])) - sum(costs.map(l => l.m[m])));
      // tax is worked out on the year and shared over the months by profit
      const tax = Math.max(0, Math.round(sum(before) * D.taxRate)), good = sum(before.filter(x => x > 0)) || 1, tm = before.map(x => x > 0 ? Math.floor(tax * x / good) : 0); tm[tm.length - 1] += tax - sum(tm);
      costs.push({name: 'Income tax', m: tm});
      const inc = Array.from({length: n}, (_, m) => sum(income.map(l => l.m[m]))), out = Array.from({length: n}, (_, m) => sum(costs.map(l => l.m[m]))), profit = sum(inc) - sum(out), wear = sum(costs.find(l => l.name === D.noncash).m);
      const e = D.yearEnd[y].slice(); if (live){ const R = ((window.DEMO.docs['money/receivables'] || {}).items || []).filter(x => x.status !== 'paid'); e[0] = Math.round(sum(R.map(x => x.amount - (Number(x.paid_amount) || 0)))); const B = window.ACCOUNTS && window.ACCOUNTS.totals && window.ACCOUNTS.totals(); e[1] = Math.round(B ? B.sum : 0); }
      const flow = {profit, wear, recv: o.receivable - e[0], pay: e[1] - o.payable, buy: -e[2], loan: -e[3], owners: -e[4]}, change = sum(Object.values(flow));
      const c = {cash: o.cash + change, receivable: e[0], equipment: o.equipment + e[2] - wear, payable: e[1], loan: o.loan - e[3], capital: o.capital, retained: o.retained + profit - e[4]};
      const rest = change - profit; let k = o.cash; const cash = inc.map((x, m) => k += x - out[m] + rest / n);
      BOOK[y] = {y, live, n, income, costs, inc, out, earned: sum(inc), spent: sum(out), profit, flow, change, open: o, close: c, cash}; o = c;
    });
  }
  count();
  function books(){ count(); return BOOK; }

  // ---------- what was asked ----------
  const LINES = [['Wages', /\b(wages?|payroll|salar(y|ies)|staff costs?)\b/], ['Fuel and vehicles', /\b(fuel|gas|diesel|vehicles?|trucks? costs?)\b/], ['Rent', /\brent\b/], ['Repairs and maintenance', /\b(repairs?|maintenance)\b/], ['Utilities', /\b(utilit(y|ies)|electric(ity)?|water|power bill)\b/], ['Supplies and office', /\b(suppl(y|ies)|office costs?)\b/], ['Insurance', /\binsurance\b/], ['Loan interest', /\binterest\b/], ['Income tax', /\b(income )?tax(es)?\b/], ['Storage', /\bstorage\b/], ['Transport', /\btransport\b/], ['Handling and packing', /\b(handling|packing)\b/], ['Events and sponsors', /\b(events?|sponsors?(hip)?s?) (income|money)\b/]];
  function match(q){
    const l = ' ' + String(q || '').toLowerCase() + ' ', yr = Number((l.match(/\b20\d\d\b/) || [])[0]) || NOW.getFullYear() - (/last year/.test(l) ? 1 : 0), no = /\b(letter|email|reply|invoices?|bills?|remind|task|report for|request|advance|find|policy|expires?|renew)\b/.test(l);
    if (/\b(can|could|should) we (afford|buy|spend|pay for|hire)\b|\bafford\b/.test(l)){ const m = /([\d][\d,]*(?:\.\d+)?)\s*(k\b|thousand|million|m\b)?/.exec(l.replace(/\b20\d\d\b(?!,)/, '')); return {y: NOW.getFullYear(), kind: 'afford', amt: m ? Number(m[1].replace(/,/g, '')) * (/^(k|thousand)/.test(m[2] || '') ? 1e3 : /^m/.test(m[2] || '') ? 1e6 : 1) : 0, a: -1, b: -1, tab: 'look'}; }
    if (!no && /\b(biggest|best|top|largest|main|major) (customers?|clients?|buyers?)\b|customers? .*(pay|bring|spend).*most/.test(l)) return {y: yr, kind: 'cust', a: -1, b: -1, tab: 'look'};
    if (!no && /\b(how much|cost|costs|spend|spent|spending|pay|paid|earn|earned|income|graph|chart|show|what is|what's|whats)\b/.test(l)){ const f = LINES.find(x => x[1].test(l)); if (f) return {y: yr, kind: 'line', line: f[0], a: -1, b: -1, tab: 'look'}; }
    if (/^\s*(our )?(sales|expenses|costs|income|money)( (this|last) year| 20\d\d)?\??\s*$/.test(l)) return {y: yr, a: -1, b: -1, tab: 'look'};
    const s = ' ' + String(q || '').toLowerCase().replace(/[’']/g, "'") + ' ';
    if (/\b(letter|email|e-mail|reply|forward|invoice|minutes|certificate|contact|remind|event|summit|budget for|expense report|fuel advance|who (still )?owes?|do we (need to pay|owe))\b/.test(s)) return null;
    const strong = /\b(financials?|finances|financial (statements?|reports?|summary|position|graph|chart)|income statements?|profit (and|&) loss|p ?& ?l|balance sheets?|cash ?flow|profits?|revenue|turnover|net income|earnings)\b/.test(s);
    const soft = /\b(how (are|did|is|was) (we|the (company|business)) (doing|do)|how much (money )?(did|have|do) we (make|made|earn|earned|spend|spent|lose|lost)|are we making money|did we make money|money (in|out|coming in|going out)|(our|the|show|total|biggest|where) .{0,18}\b(sales|expenses|spending|costs|money (goes|went|go))|where (did|does) (our|the) money go|cash (in|at) (the )?bank|(sales|expenses|costs|spending) (for|in|of) (20\d\d|last|this))\b/.test(s);
    const compare = /\bcompare\b.*\b20\d\d\b|\b20\d\d\b.*\b(vs\.?|versus|against|and)\b.*\b20\d\d\b/.test(s);
    if (!strong && !soft && !(compare && !/\b(files?|plans?|letters?|contracts?)\b/.test(s))) return null;
    const ys = (s.match(/\b20\d\d\b/g) || []).map(Number); let y = ys[0] || (/last year/.test(s) ? NOW.getFullYear() - 1 : NOW.getFullYear());
    let vs = 0; if (ys.length > 1){ y = Math.max(...ys); vs = Math.min(...ys); if (vs === y) vs = 0; }
    let a = -1, b = -1; M.forEach((x, i) => { if (new RegExp('\\b(' + x.toLowerCase() + (i === 4 ? '(?= 20)|in may' : '|' + x.slice(0, 3).toLowerCase()) + ')\\b').test(s) && a < 0) a = b = i; });
    const qt = /\b(?:q|quarter )([1-4])\b|\b(first|second|third|fourth|last|1st|2nd|3rd|4th) quarter\b/.exec(s); if (qt){ const k = qt[1] ? qt[1] - 1 : /^\d/.test(qt[2]) ? qt[2][0] - 1 : {first: 0, second: 1, third: 2, fourth: 3, last: 3}[qt[2]]; a = k * 3; b = a + 2; }
    const tab = /balance sheet|what we own|financial position/.test(s) ? 'own' : /cash ?flow|cash (in|at)/.test(s) ? 'cash' : /income statement|profit (and|&) loss|p ?& ?l/.test(s) ? 'pl' : 'look';
    return {y, a, b, tab: vs && tab === 'look' ? 'pl' : tab, vs};
  }

  // ---------- drawing ----------
  const NS = 'http://www.w3.org/2000/svg', sv = (t, at, x) => { const n = document.createElementNS(NS, t); for (const k in at) n.setAttribute(k, at[k]); if (x != null) n.textContent = x; return n; };
  const short = n => { const a = Math.abs(n); return (n < 0 ? '−' : '') + C.CUR + (a >= 1000 ? Math.round(a / 1000) + 'k' : a); };
  const nice = v => { const p = Math.pow(10, Math.floor(Math.log10(v || 1))), r = v / p; return (r <= 1 ? 1 : r <= 1.2 ? 1.2 : r <= 1.5 ? 1.5 : r <= 2 ? 2 : r <= 3 ? 3 : r <= 5 ? 5 : r <= 7.5 ? 7.5 : 10) * p; };
  const top = (x, y, w, h, r) => { r = Math.min(r, w / 2, h); return `M${x} ${y + h}V${y + r}Q${x} ${y} ${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h}Z`; };
  // draws again when its width changes, so the words never shrink
  function chart(label, h, draw){ const box = el('div', 'fn-chart'), tip = el('div', 'fn-tip'); tip.hidden = true; let w0 = 0; const go = () => { const w = Math.floor(box.clientWidth); if (!w || w === w0) return; w0 = w; box.querySelectorAll('svg').forEach(x => x.remove()); const s = sv('svg', {width: w, height: h, viewBox: `0 0 ${w} ${h}`, role: 'img', 'aria-label': label}); draw(s, w, h, hover(box, tip, w)); box.prepend(s); }; box.append(tip); new ResizeObserver(go).observe(box); return box; }
  const hover = (box, tip, w) => (s, x, y, wd, ht, lines, on) => { const r = sv('rect', {x, y, width: wd, height: ht, fill: 'transparent'}); const show = () => { tip.replaceChildren(...lines.map((l, i) => el(i ? 'span' : 'b', '', l))); tip.hidden = false; const cx = x + wd / 2; tip.style.left = Math.max(0, Math.min(w - tip.offsetWidth, cx - tip.offsetWidth / 2)) + 'px'; on && on(true); }; const hide = () => { tip.hidden = true; on && on(false); }; r.addEventListener('pointerenter', show); r.addEventListener('pointerdown', show); r.addEventListener('pointerleave', hide); s.append(r); };
  function axis(s, w, y0, y1, max, L){ [0, 0.5, 1].forEach(f => { const y = y1 - (y1 - y0) * f; s.append(sv('line', {x1: L, x2: w, y1: y, y2: y, class: f ? 'fn-grid' : 'fn-base'}), sv('text', {x: L - 8, y: y + 5, 'text-anchor': 'end', class: 'fn-ax'}, short(max * f))); }); }
  const months = (s, w, B, L, st, h) => B.inc.forEach((_, m) => s.append(sv('text', {x: L + st * (m + 0.5), y: h - 6, 'text-anchor': 'middle', class: 'fn-ax'}, w < 560 ? M[m][0] : M[m].slice(0, 3))));

  function inOut(B, a, b){ return chart('Money in and money out for each month of ' + B.y, 205, (s, w, h, hit) => {
    const L = 58, y0 = 12, y1 = h - 28, st = (w - L) / B.n, bw = Math.min(20, (st - 8) / 2 - 1), max = nice(Math.max(...B.inc, ...B.out)), H = v => (y1 - y0) * v / max; axis(s, w, y0, y1, max, L);
    B.inc.forEach((v, m) => { const c = L + st * (m + 0.5), g = sv('g', {opacity: a >= 0 && (m < a || m > b) ? 0.35 : 1}); g.append(sv('path', {d: top(c - bw - 1, y1 - H(v), bw, H(v), 4), class: 'fn-in'}), sv('path', {d: top(c + 1, y1 - H(B.out[m]), bw, H(B.out[m]), 4), class: 'fn-out'})); s.append(g); const p = v - B.out[m]; hit(s, c - st / 2, y0, st, y1 - y0, [M[m], 'In ' + $$(v), 'Out ' + $$(B.out[m]), (p < 0 ? 'Loss ' : 'Profit ') + $$(Math.abs(p))]); }); months(s, w, B, L, st, h); }); }
  function one(B, l){ return chart(l.name + ' for each month of ' + B.y, 230, (s, w, h, hit) => { const L = 58, y0 = 12, y1 = h - 28, st = (w - L) / B.n, bw = Math.min(24, st - 8), max = nice(Math.max(...l.m)), H = v => (y1 - y0) * v / max; axis(s, w, y0, y1, max, L); l.m.forEach((v, m) => { const c = L + st * (m + 0.5); s.append(sv('path', {d: top(c - bw / 2, y1 - H(v), bw, H(v), 4), class: 'fn-in'})); hit(s, c - st / 2, y0, st, y1 - y0, [M[m], $$(v)]); }); months(s, w, B, L, st, h); }); }
  function cashLine(B){ return chart('Cash in the bank at the end of each month of ' + B.y, 230, (s, w, h, hit) => {
    const L = 58, y0 = 26, y1 = h - 28, st = (w - L) / B.n, max = nice(Math.max(...B.cash)), Y = v => y1 - (y1 - y0) * v / max, X = m => L + st * (m + 0.5); axis(s, w, y0, y1, max, L);
    s.append(sv('path', {d: 'M' + B.cash.map((v, m) => X(m) + ' ' + Y(v)).join('L'), class: 'fn-line'})); B.cash.forEach((v, m) => { const d = sv('circle', {cx: X(m), cy: Y(v), r: 4.5, class: 'fn-dot'}); s.append(d); hit(s, X(m) - st / 2, y0, st, y1 - y0, [M[m], $$(v)], on => d.setAttribute('r', on ? 7 : 4.5)); });
    const e = B.n - 1; s.append(sv('text', {x: Math.min(w, X(e) + 10), y: Y(B.cash[e]) - 12, 'text-anchor': 'end', class: 'fn-lab'}, $$(B.cash[e]))); months(s, w, B, L, st, h); }); }
  // plain bars with their names and amounts, no axis to read
  function bars(L, tip){ const max = Math.max(...L.map(x => x[1])), box = el('div', 'fn-bars'), all = sum(L.map(x => x[1])); L.forEach(([n, v]) => { const r = el('div', 'fn-bar'), t = el('span', 'fn-track'), f = el('i'); f.style.width = Math.max(0.5, v / max * 100) + '%'; t.append(f); r.append(el('span', 'fn-bn', n), el('span', 'fn-bv', $$(v)), t); r.title = tip === undefined ? Math.round(v / all * 100) + '% of what we spent' : tip; box.append(r); }); return box; }
  function table(head, rows){ const t = el('table', 'fn-tab'), h = el('tr'); head.forEach((x, i) => { const c = el('th', '', x); c.scope = 'col'; h.append(c); }); const th = el('thead'); th.append(h); const b = el('tbody'); rows.forEach(r => { const tr = el('tr', r.k || ''); r.c.forEach((x, i) => { const c = el(i ? 'td' : 'th', '', typeof x === 'number' ? $$(x) : x); if (!i) c.scope = 'row'; tr.append(c); }); if (r.c.length < head.length) tr.lastChild.colSpan = head.length - r.c.length + 1; b.append(tr); }); t.append(th, b); const w = el('div', 'fn-scroll'); w.append(t); return w; }

  // ---------- the three statements, as rows ----------
  const tot = l => sum(l.m), name = B => B.live ? B.y + ' so far' : String(B.y);
  function rowsPL(L){ const f = k => L[0][k].map((l, i) => ({c: [l.name].concat(L.map(B => tot(B[k][i])))})); return [{k: 'sec', c: ['Money in']}, ...f('income'), {k: 'tot', c: ['Total income'].concat(L.map(B => B.earned))}, {k: 'sec', c: ['Money out']}, ...f('costs'), {k: 'tot', c: ['Total costs'].concat(L.map(B => B.spent))}, {k: 'net', c: [L[0].profit < 0 ? 'Net loss' : 'Net profit'].concat(L.map(B => B.profit))}]; }
  function rowsOwn(L){ const c = (t, f) => [t].concat(L.map(B => f(B.close))); return [{k: 'sec', c: ['What we own (assets)']}, {c: c('Cash in the bank', x => x.cash)}, {c: c('Owed to us by customers', x => x.receivable)}, {c: c('Trucks and equipment', x => x.equipment)}, {k: 'tot', c: c('Total assets', x => x.cash + x.receivable + x.equipment)}, {k: 'sec', c: ['What we owe (liabilities)']}, {c: c('Bills to pay', x => x.payable)}, {c: c('Bank loan', x => x.loan)}, {k: 'tot', c: c('Total liabilities', x => x.payable + x.loan)}, {k: 'sec', c: ['What is left for the owners (equity)']}, {c: c('Put in by the owners', x => x.capital)}, {c: c('Profit kept in the company', x => x.retained)}, {k: 'tot', c: c('Total equity', x => x.capital + x.retained)}, {k: 'net', c: c('Liabilities and equity', x => x.payable + x.loan + x.capital + x.retained)}]; }
  function rowsCash(L){ const c = (t, f) => [t].concat(L.map(f)), w = B => B.flow; return [{k: 'sec', c: ['From running the business']}, {c: c('Net profit', B => w(B).profit)}, {c: c('Wear on equipment (no cash paid)', B => w(B).wear)}, {c: c('Change in what customers owe', B => w(B).recv)}, {c: c('Change in bills to pay', B => w(B).pay)}, {k: 'tot', c: c('Cash from the business', B => w(B).profit + w(B).wear + w(B).recv + w(B).pay)}, {k: 'sec', c: ['From buying equipment']}, {c: c('Trucks and equipment bought', B => w(B).buy)}, {k: 'sec', c: ['From loans and owners']}, {c: c('Loan paid back', B => w(B).loan)}, {c: c('Paid out to the owners', B => w(B).owners)}, {k: 'net', c: c('Change in cash', B => B.change)}, {c: c('Cash at the start', B => B.open.cash)}, {k: 'tot', c: c('Cash at the end', B => B.close.cash)}]; }

  // ---------- plain words ----------
  function words(sp){
    const B = BOOK[sp.y], P = BOOK[sp.vs] || BOOK[sp.y - 1], k = B.close, pick = L => sum(L.slice(sp.a, sp.b + 1));
    if (sp.a >= 0 && sp.a < B.n){ const i = pick(B.inc), o = pick(B.out), p = i - o, n = Math.min(sp.b, B.n - 1) - sp.a + 1, when = (sp.a === sp.b ? M[sp.a] : M[sp.a] + ' to ' + M[Math.min(sp.b, B.n - 1)]) + ' ' + B.y;
      const odd = B.costs.filter(l => l.name !== 'Income tax').map(l => [l.name, pick(l.m) - tot(l) / B.n * n]).sort((x, y) => y[1] - x[1])[0];
      return {big: p, t: when, s: `We earned ${$$(i)} and spent ${$$(o)}.` + (odd[1] > 2000 ? ` ${odd[0]} cost ${$$(odd[1])} more than usual.` : '')}; }
    if (sp.tab === 'own') return {big: k.cash + k.receivable + k.equipment - k.payable - k.loan, u: ' is ours', t: (B.live ? 'Today' : 'December 31, ' + B.y) + ', after everything we owe', s: `We own ${$$(k.cash + k.receivable + k.equipment)} and owe ${$$(k.payable + k.loan)}.`};
    if (sp.tab === 'cash') return {big: k.cash, u: ' in the bank', t: B.live ? 'Today' : 'End of ' + B.y, s: `That is ${$$(Math.abs(B.change))} ${B.change < 0 ? 'less' : 'more'} than at the start of the year.`};
    if (BOOK[sp.vs]){ const d = B.profit - P.profit, e = B.earned - P.earned; return {big: B.profit, t: name(B) + ' next to ' + P.y, s: `${P.y} made ${$$(P.profit)}, so profit is ${$$(Math.abs(d))} ${d < 0 ? 'lower' : 'higher'}. We earned ${$$(Math.abs(e))} ${e < 0 ? 'less' : 'more'}.` + (B.live ? ` ${B.y} is not finished yet.` : '')}; }
    let s = `We earned ${$$(B.earned)} and spent ${$$(B.spent)}.`; if (P && !B.live){ const d = B.profit - P.profit; s += ` Profit was ${$$(Math.abs(d))} ${d < 0 ? 'lower' : 'higher'} than in ${P.y}.`; } return {big: B.profit, t: name(B), s};
  }
  const cust = B => { const L = D.customers.map(([n, p]) => [n, Math.round(B.earned * p / 100)]); return L.concat([['All other customers', B.earned - sum(L.map(x => x[1]))]]); };
  // simple rule: after buying, the bills and two normal months of costs must still be covered
  function afford(sp){ const B = BOOK[NOW.getFullYear()], full = B.live && B.n > 1 ? B.out.slice(0, -1) : B.out, two = Math.round(sum(full) / full.length * 2), left = B.close.cash - B.close.payable - sp.amt, ok = left >= two; return {B, two, left, ok}; }
  function sayOther(sp){ const B = BOOK[sp.y];
    if (sp.kind === 'afford'){ if (!sp.amt) return {t: 'How much does it cost?', big: '', s: 'Tell me the price, for example: Can we afford a truck for $60,000?'}; const r = afford(sp); return {t: 'Can we afford ' + $$(sp.amt) + '?', big: r.left < 0 ? 'No' : r.ok ? 'Yes' : 'Only just', s: `We have ${$$(r.B.close.cash)} in the bank and ${$$(r.B.close.payable)} of bills. After buying, ${r.left < 0 ? 'we would be short by ' + $$(-r.left) : $$(r.left) + ' would be left'}. Two normal months of costs are ${$$(r.two)}${r.ok ? ', so there is enough to stay safe.' : ', so this would leave us without a safe reserve.'}`}; }
    if (sp.kind === 'cust'){ const L = cust(B); return {t: 'Biggest customers, ' + name(B), big: L[0][0], s: `They brought in ${$$(L[0][1])}, or ${D.customers[0][1]}% of our income. The top three together are ${sum(D.customers.slice(0, 3).map(x => x[1]))}%, so losing one would hurt.`}; }
    const l = B.income.concat(B.costs).find(x => x.name === sp.line), P = BOOK[sp.y - 1], pl = P && P.income.concat(P.costs).find(x => x.name === sp.line), isIn = B.income.includes(l), t0 = tot(l), all = isIn ? B.earned : B.spent; let s = `That is ${Math.round(t0 / all * 100)}% of everything we ${isIn ? 'earned' : 'spent'}.`; if (pl){ const d = t0 - tot(pl); s += B.live ? ` In all of ${P.y} it was ${$$(tot(pl))}.` : ` It is ${$$(Math.abs(d))} ${d < 0 ? 'less' : 'more'} than in ${P.y}.`; } return {t: l.name + ', ' + name(B), big: $$(t0), s, l}; }
  function other(sp, w){ const v = sayOther(sp), B = BOOK[sp.y]; w.append(el('div', 'fn-t', v.t)); if (v.big) w.append(el('div', 'fn-big' + (v.big === 'No' ? ' neg' : ''), v.big)); w.append(el('p', 'fn-s', v.s));
    if (sp.kind === 'line') w.append(one(B, v.l)); if (sp.kind === 'cust') w.append(bars(cust(B), ''));
    if (sp.kind === 'afford' && sp.amt){ const r = afford(sp); if (r.left > 0) w.append(bars([['In the bank now', r.B.close.cash], ['Left after bills and this purchase', r.left], ['Two months of costs', r.two]], '')); }
    w.append(el('p', 'fn-foot', sp.kind === 'afford' ? 'A quick check on made-up sample figures. Ask your accountant before you decide.' : 'Made-up sample figures for this demo.')); return w; }
  const best = B => { const p = B.inc.map((x, m) => x - B.out[m]), n = B.live ? B.n - 1 || 1 : B.n, L = p.slice(0, n), hi = L.indexOf(Math.max(...L)), lo = L.indexOf(Math.min(...L)); return n < 3 ? '' : `Best month: ${M[hi]}, ${$$(p[hi])} profit. Weakest: ${M[lo]}, ${$$(Math.abs(p[lo]))} ${p[lo] < 0 ? 'loss' : 'profit'}.`; };

  function card(sp){
    count(); const w = el('div', 'fn');
    if (!BOOK[sp.y]){ w.append(el('p', 'fn-s', 'I have the books for ' + YEARS[0] + ' to ' + YEARS[YEARS.length - 1] + ', but not for ' + sp.y + '. Which year would you like?')); const r = el('div', 'cacts'); YEARS.slice().reverse().forEach(y => { const b = el('button', 'small', String(y)); b.type = 'button'; b.addEventListener('click', () => w.replaceWith(card({y, a: -1, b: -1, tab: sp.tab}))); r.append(b); }); w.append(r); return w; }
    if (sp.kind) return other(sp, w);
    const B = BOOK[sp.y]; if (sp.a >= B.n) sp = Object.assign({}, sp, {a: -1, b: -1});
    const v = words(sp), again = o => { const n = card(Object.assign({}, sp, o)); w.replaceWith(n); const f = n.querySelector(o.tab ? '[aria-pressed="true"]' : 'select'); f && f.focus({preventScroll: true}); };
    const top0 = el('div', 'fn-top'), hd = el('div'); hd.append(el('div', 'fn-t', v.t), el('div', 'fn-big' + (v.big < 0 ? ' neg' : ''), $$(Math.abs(v.big)) + (v.u || (v.big < 0 ? ' loss' : ' profit'))));
    const lab = el('label', 'fn-year'), se = el('select'); YEARS.slice().reverse().forEach(y => { const o = el('option', '', name(BOOK[y])); o.value = y; o.selected = y === sp.y; se.append(o); }); lab.append(el('span', '', 'Year '), se); se.addEventListener('change', () => again({y: Number(se.value), a: -1, b: -1, vs: 0})); top0.append(hd, lab);
    const tabs = el('div', 'fn-tabs'); [['look', 'Graphs'], ['pl', 'Profit and loss'], ['own', 'Balance sheet'], ['cash', 'Cash flow']].forEach(([k, t]) => { const b = el('button', '', t); b.type = 'button'; b.setAttribute('aria-pressed', String(k === sp.tab)); b.addEventListener('click', () => again({tab: k})); tabs.append(b); });
    w.append(top0, el('p', 'fn-s', v.s), tabs);
    const cmp = BOOK[sp.vs] || BOOK[sp.y - 1], L = [B].concat(cmp ? [cmp] : []), head = [''].concat(L.map(name));
    if (sp.tab === 'look'){
      const h = el('div', 'fn-hd'); h.append(el('h3', '', 'Money in and out, by month')); const k = el('div', 'fn-key'); k.append(el('i', 'in'), 'Money in ', el('i', 'out'), 'Money out'); h.append(k); w.append(h, inOut(B, sp.a, sp.b)); const bs = best(B); if (bs) w.append(el('p', 'fn-s', bs));
      const c = B.costs.map(l => [l.name, sp.a >= 0 ? sum(l.m.slice(sp.a, sp.b + 1)) : tot(l)]).filter(x => x[1] > 0).sort((x, y) => y[1] - x[1]), show = c.slice(0, 5); if (c.length > 5) show.push(['Everything else', sum(c.slice(5).map(x => x[1]))]);
      w.append(el('h3', '', 'Where the money went'), bars(show));
      w.append(el('h3', '', 'Profit, year by year'), bars(YEARS.map(y => [name(BOOK[y]), BOOK[y].profit]), ''));
      const d = el('details', 'fn-more'); d.append(el('summary', '', 'Show every month as numbers'), table(['Month', 'Money in', 'Money out', 'Profit'], B.inc.map((x, m) => ({c: [M[m], x, B.out[m], x - B.out[m]]})).concat([{k: 'net', c: ['Total', B.earned, B.spent, B.profit]}]))); w.append(d);
    } else if (sp.tab === 'pl') w.append(table(head, rowsPL(L)));
    else if (sp.tab === 'own') w.append(table(head, rowsOwn(L)));
    else { w.append(el('h3', '', 'Cash in the bank, end of each month'), cashLine(B), table(head, rowsCash(L))); }
    const f = el('div', 'fn-foot'), sb = el('button', 'small', 'Save as spreadsheet'); sb.type = 'button'; sb.addEventListener('click', () => save(sp.y, f)); f.append(sb, el('span', '', 'Made-up sample figures for this demo.')); w.append(f); return w;
  }
  async function save(y, f){ if (!window.XLSX) try { await new Promise((ok, no) => { const s = el('script'); s.src = 'app/vendor/xlsx.full.min.js'; s.onload = ok; s.onerror = no; document.head.append(s); }); } catch(e){ f.lastChild.textContent = 'The spreadsheet was not saved. Try again.'; return; }
    const X = window.XLSX, B = BOOK[y], L = [B].concat(BOOK[y - 1] ? [BOOK[y - 1]] : []), note = t => { f.lastChild.textContent = t; };
    try { const book = X.utils.book_new(), add = (t, rows) => { const s = X.utils.aoa_to_sheet([[C.ORG], [t + ', ' + name(B)], [], [''].concat(L.map(name))].concat(rows.map(r => r.c))); s['!cols'] = [{wch: 38}, {wch: 16}, {wch: 16}]; for (const k in s) if (s[k] && s[k].t === 'n') s[k].z = '#,##0;(#,##0)'; X.utils.book_append_sheet(book, s, t); };
      add('Profit and loss', rowsPL(L)); add('Balance sheet', rowsOwn(L)); add('Cash flow', rowsCash(L));
      const ms = X.utils.aoa_to_sheet([['Month', 'Money in', 'Money out', 'Profit']].concat(B.inc.map((x, m) => [M[m], x, B.out[m], x - B.out[m]]))); X.utils.book_append_sheet(book, ms, 'By month');
      const blob = new Blob([X.write(book, {type: 'array', bookType: 'xlsx'})], {type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}); const nm = 'Financial_Statements_' + y + '.xlsx'; await (await window.DEMO.use('downloads')).save({filename: nm, data: blob}); note(nm + ' is saved.');
    } catch(e){ note('Could not save: ' + ((e && e.message) || 'error')); } }
  // what the assistant remembers, so a follow-up question has the real figures
  const text = sp => { const B = BOOK[sp.y]; if (!B) return 'No books for ' + sp.y + '.'; if (sp.kind){ const o = sayOther(sp); return o.t + ' ' + o.big + '. ' + o.s; } const v = words(Object.assign({}, sp, {tab: 'look'})); return `(shown as graphs and statements) ${v.t}: ${v.big < 0 ? 'loss' : 'profit'} ${$$(Math.abs(v.big))}. ${v.s} ${best(B)} Income: ${B.income.map(l => l.name + ' ' + $$(tot(l))).join(', ')}. Costs: ${B.costs.map(l => l.name + ' ' + $$(tot(l))).join(', ')}. Cash at the end ${$$(B.close.cash)}, loan ${$$(B.close.loan)}.`; };
  const now = () => { count(); const B = BOOK[NOW.getFullYear()]; return {year: B.y, cash: B.close.cash, profit: B.profit, earned: B.earned, spent: B.spent, last: BOOK[B.y - 1].profit, month: M[B.n - 1], mIn: B.inc[B.n - 1], mOut: B.out[B.n - 1]}; };
  window.FINANCE = {now, years: YEARS, match, card, text, books, rowsPL, rowsOwn, rowsCash};
})();

/* Sample bills for the Accountant section. Everything here is made up.
   vendors: what the office already has on file about each supplier.
   The PDFs are drawn from the text below, and the Accountant section reads the finished PDF, not this file.
   arrivals: the emails that come in, one by one, when you press "Receive the next email". */
(function(){
  const C = window.DEMO_COMPANY, {D, S} = window.DT, P = window.DEMO_PEOPLE, F = window.DEMO_FILES;
  const m = n => C.CUR + Number(n).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});

  // ---------- suppliers on file. account = where the cost is booked ----------
  const V = {
    pallet:  {name: 'Palletworks Supply', addr: '14 Timber Road, Port Calder', domain: 'palletworks.example.com', bank: '0000-5520-1186', bankName: 'First Calder Bank', account: 'Warehouse supplies'},
    fork:    {name: 'Millbrook Forklift Service', addr: '3 Depot Lane, Millbrook', domain: 'millbrookforklift.example.com', bank: '0000-3308-7742', bankName: 'Union Valley Bank', account: 'Repairs and maintenance'},
    power:   {name: 'Harbor Light & Power', addr: '200 Grid Street, Port Calder', domain: 'harborlight.example.com', bank: '0000-9014-4417', bankName: 'First Calder Bank', account: 'Utilities'},
    clean:   {name: 'Fairlane Cleaning', addr: '52 Fairlane Avenue, Port Calder', domain: 'fairlanecleaning.example.com', bank: '0000-6127-3059', bankName: 'Union Valley Bank', account: 'Cleaning'},
    paper:   {name: 'Corner Stationers', addr: '8 Market Row, Port Calder', domain: 'cornerstationers.example.com', bank: '', bankName: '', account: 'Office supplies'},
    print:   {name: 'Brightline Print', addr: '9 Ink Yard, Port Calder', domain: 'brightlineprint.example.com', bank: '', bankName: '', account: 'Events'}
  };
  Object.assign(P, {
    vPallet: ['Nina Brandt', 'accounts@palletworks.example.com', 'Accounts', V.pallet.name, '+1 (555) 010-0171'],
    vFork:   ['Dev Anand', 'office@millbrookforklift.example.com', 'Office Manager', V.fork.name, '+1 (555) 010-0172'],
    vPower:  ['Harbor Light & Power Billing', 'billing@harborlight.example.com', 'Billing', V.power.name, '+1 (555) 010-0173'],
    vClean:  ['Marta Quill', 'marta@fairlanecleaning.example.com', 'Owner', V.clean.name, '+1 (555) 010-0174'],
    vPaper:  ['Corner Stationers', 'shop@cornerstationers.example.com', 'Shop', V.paper.name, '+1 (555) 010-0175'],
    fakePower: ['Harbor Light & Power Billing', 'billing@harborlight-accounts.example.net', '', '', '']
  });

  // ---------- the PDFs ----------
  const TAX = 0.08;
  function bill(file, v, o){
    const lines = o.lines, net = lines.reduce((s, l) => s + l[1] * l[2], 0), tax = Math.round(net * TAX * 100) / 100, total = o.total || net + tax;
    const blocks = [['kv', [[o.receipt ? 'Receipt no.' : 'Invoice no.', o.no], [o.receipt ? 'Receipt date' : 'Invoice date', D(o.date)]].concat(o.receipt ? [['Paid by', 'Company card']] : [['Due date', D(o.due)]], [['Bill to', C.ORG]])],
      ['table', ['Description', 'Qty', 'Unit price', 'Amount'], lines.map(l => [l[0], String(l[1]), m(l[2]), m(l[1] * l[2])]).concat([['Subtotal', '', '', m(net)], ['Sales tax (8%)', '', '', m(tax)]]), {total: [o.receipt ? 'Total paid' : 'Total due', m(total)]}]];
    if (o.receipt) blocks.push(['stamp', 'PAID']);
    else blocks.push(['p', o.note || 'Please pay by bank transfer and quote the invoice number.'], ['kv', [['Account name', v.name], ['Account number', o.bank || v.bank], ['Bank', o.bankName || v.bankName]]]);
    F[file] = {name: file, kind: 'pdf', title: (o.receipt ? 'Receipt ' : 'Invoice ') + o.no, by: [v.name, v.addr], blocks, at: o.date};
  }
  const pallets = {no: 'PW-5531', date: -6, due: 16, lines: [['Standard pallets, 1200 x 1000 mm', 120, 11.5], ['Heat-treated pallets, export grade', 40, 14.25]]};
  bill('Invoice_PW-5531.pdf', V.pallet, pallets);
  bill('Invoice_PW-5531_resent.pdf', V.pallet, pallets);
  bill('Invoice_MF-2088.pdf', V.fork, {no: 'MF-2088', date: -5, due: 9, lines: [['Yearly inspection, forklift', 3, 145], ['Hydraulic hose, fitted', 2, 62.5]]});
  bill('Invoice_HL-774120.pdf', V.power, {no: 'HL-774120', date: -1, due: 13, lines: [['Electricity, Pier 4, 5,240 kWh', 1, 838.4], ['Network charge', 1, 212]]});
  bill('Receipt_R-3316.pdf', V.paper, {no: 'R-3316', date: -1, receipt: true, lines: [['Copy paper, box', 6, 7.5], ['Black toner', 1, 89]]});
  const visits = [['Warehouse cleaning, weekly visit', 4, 180], ['Cleaning materials', 1, 65]];
  bill('Invoice_FC-0412.pdf', V.clean, {no: 'FC-0412', date: -1, due: 14, lines: visits, total: 937.8});   // the right total is 847.80
  bill('Invoice_FC-0412-R.pdf', V.clean, {no: 'FC-0412-R', date: 0, due: 14, lines: visits, note: 'Corrected invoice. It replaces FC-0412.'});
  bill('Invoice_HL-774121.pdf', V.power, {no: 'HL-774121', date: -1, due: 1, lines: [['Electricity, Pier 4, outstanding balance', 1, 2980], ['Late fee', 1, 145]], bank: '0000-8871-9035', bankName: 'Eastway Trust', note: 'IMPORTANT: our bank details have changed. Pay today to avoid disconnection.'});
  F['Statement_Millbrook_Forklift.pdf'] = {name: 'Statement_Millbrook_Forklift.pdf', kind: 'pdf', title: 'Statement of account', by: [V.fork.name, V.fork.addr], at: 0, blocks: [
    ['kv', [['Statement no.', 'ST-118'], ['Statement date', D(0)], ['Customer', C.ORG]]],
    ['table', ['Invoice', 'Date', 'Amount'], [['MF-2071', D(-34), m(322.92)], ['MF-2088', D(-5), m(604.8)]], {total: ['Balance due', m(927.72)]}]]};

  // ---------- already in the mailbox when the demo starts ----------
  const thanks = 'Thank you, received. It is with our accounts now.\n\nBest regards,\n' + C.USER_FULL;
  window.DEMO_MAIL.push(
    {key: 'bill-pallet', subject: 'Invoice PW-5531, pallets', msgs: [['vPallet', 24 * 5, 'Hi ' + C.USER_FIRST + ',\n\nThe invoice for last week’s pallet delivery is attached. It is due on ' + S(16) + '.\n\nNina Brandt\nAccounts, ' + V.pallet.name, ['Invoice_PW-5531.pdf']], ['me', 24 * 4, thanks]],
      gist: 'Palletworks billed ' + m(2106) + ' for 160 pallets.', todo: '', sum: 'Palletworks sent invoice PW-5531 for ' + m(2106) + ', due ' + S(16) + '. You confirmed you have it.'},
    {key: 'bill-fork', subject: 'Invoice MF-2088, forklift inspection', msgs: [['vFork', 24 * 4, 'Hello ' + C.USER_FIRST + ',\n\nOur invoice for the yearly forklift inspection is attached. We also replaced two hydraulic hoses.\n\nDev Anand\n' + V.fork.name, ['Invoice_MF-2088.pdf']], ['me', 24 * 3, thanks]],
      gist: 'Millbrook Forklift billed ' + m(604.8) + ' for the inspection and two hoses.', todo: '', sum: 'Millbrook Forklift Service sent invoice MF-2088 for ' + m(604.8) + ', due ' + S(9) + '. You confirmed you have it.'});

  window.DEMO_INVOICES = {vendors: V, tax: TAX,
    accounts: ['Warehouse supplies', 'Repairs and maintenance', 'Utilities', 'Cleaning', 'Office supplies', 'Events', 'Insurance', 'Not sorted yet'],
    arrivals: [
      {from: 'vPower', subject: 'Your electricity bill HL-774120', file: 'Invoice_HL-774120.pdf', body: 'Dear customer,\n\nYour electricity bill for Pier 4 is attached. The amount due is ' + m(1134.43) + ', payable by ' + S(13) + '.\n\nHarbor Light & Power Billing'},
      {from: 'vPaper', subject: 'Receipt R-3316', file: 'Receipt_R-3316.pdf', body: 'Thank you for shopping with us.\n\nYour receipt is attached. It was paid with your company card.\n\nCorner Stationers'},
      {from: 'vClean', subject: 'Invoice FC-0412, cleaning', file: 'Invoice_FC-0412.pdf', body: 'Hi ' + C.USER_FIRST + ',\n\nThis month’s cleaning invoice is attached.\n\nMarta Quill\n' + V.clean.name},
      {from: 'vPallet', subject: 'Second copy: invoice PW-5531', file: 'Invoice_PW-5531_resent.pdf', body: 'Hi ' + C.USER_FIRST + ',\n\nI was not sure our first email reached you, so here is the invoice again.\n\nNina Brandt\nAccounts, ' + V.pallet.name},
      {from: 'fakePower', subject: 'FINAL NOTICE: electricity bill HL-774121, new bank details', file: 'Invoice_HL-774121.pdf', held: true, body: 'Dear customer,\n\nYour account is overdue. Pay the attached invoice today to our NEW bank account or the power to Pier 4 will be disconnected.\n\nDo not call the old number. It is no longer in use.\n\nHarbor Light & Power Billing'},
      {from: 'vFork', subject: 'Statement of account ST-118', file: 'Statement_Millbrook_Forklift.pdf', body: 'Hello ' + C.USER_FIRST + ',\n\nOur statement for this month is attached.\n\nDev Anand\n' + V.fork.name}
    ],
    // what a supplier sends back a few seconds after you ask
    answers: {
      'FC-0412': {from: 'vClean', subject: 'Corrected invoice FC-0412-R', file: 'Invoice_FC-0412-R.pdf', body: 'Hi ' + C.USER_FIRST + ',\n\nYou are right, I am sorry. The corrected invoice is attached.\n\nMarta Quill\n' + V.clean.name}
    }};
})();

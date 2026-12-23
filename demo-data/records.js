/* Everything else on the screens: tasks, events, company papers, payments, templates, security history. */
(function(){
  const C = window.DEMO_COMPANY, P = window.DEMO_PEOPLE, {D, S, W, ISO, AT, TH, LINK, FOLDER, now} = window.DT, m = n => C.CUR + n;
  const th = k => 'thread:' + TH(k);
  const DATA = window.DEMO_DATA = {};

  // Categories used to group emails (the four k values must stay)
  DATA.mailCategories = [
    {k: 'gov', name: 'Authorities & permits', col: 'var(--red)', senders: 'portauthority|portcalder-city', subjects: 'permit|license'},
    {k: 'bank', name: 'Payments & banks', col: 'var(--blue)', senders: 'firstcalder|anchormutual', subjects: 'statement of account|payment|invoice|quotation|receipts'},
    {k: 'spon', name: 'Summit & sponsors', col: 'var(--amber)', senders: 'bluefinpack|tidelinefreight|copperrail|meridianharbor|harborview', subjects: 'sponsor|summit|keynote|floor plan'},
    {k: 'other', name: 'Others', col: 'var(--grey)'}
  ];

  // What is coming up: [day, time, what, where, note]
  DATA.calendar = [
    [W(1), '10:00 AM', C.MEETING, C.VENUE1, 'Bring the sponsor list and the permit status.'],
    [W(5), '2:00 PM', 'Meeting with Dana Whitlock, Port Authority', 'At their office', 'Not confirmed yet. They are waiting for our answer.', 'Draft a reply to Dana Whitlock about Meeting request: harbor traffic plan for event day'],
    [W(17), '8:30 AM', C.EVENT, 'Meridian Harbor Hotel', 'Doors open at 8:30. The keynote starts at 9:30.']
  ];

  // Templates: g group, t title, d description, files: label, conversation, file name
  DATA.templates = [
    ['Letters', 'Invitation letter', 'Invite a guest, speaker or public office to an event.', 'Invitation to the ', [['Invitation to the Port Authority', 'invite-port', 'Invitation_Letter_Port_Authority.pdf'], ['Invitation to a sponsor', 'wait-copper', 'Invitation_Letter_Copperline.pdf']]],
    ['Letters', 'Request letter', 'Ask an office or partner for something, politely and clearly.', 'Request for ', [['Request for a loading zone', 'tpl-letters', 'Request_Letter_City.pdf']]],
    ['Letters', 'Thank-you letter', 'Thank a speaker, sponsor or visitor.', 'Thank you for ', [['Thank you to Harborview University', 'tpl-letters', 'Thank_You_Letter_Harborview.pdf']]],
    ['Money', 'Statement of account', 'Bill a client or sponsor.', 'Statement of Account ', [['SOA 000112, Northwind', 'pay-northwind', 'SOA_000112_Northwind.pdf'], ['SOA 000109, Juniper Foods', 'soa-juniper', 'SOA_000109_Juniper.pdf']]],
    ['Money', 'Expense report', 'Claim fuel, meals and parking.', 'Expense report ', [['Expense report, site visit', 'tpl-letters', 'Expense_Report_Sample.pdf']]],
    ['Meetings', 'Minutes of the meeting', 'Key points, decisions and who signed.', 'Minutes of the Meeting – ', [['Minutes, planning meeting', 'minutes-sent', 'Minutes_Planning_Meeting.pdf']]],
    ['Meetings', 'Attendance sheet', 'A sign-in sheet for any meeting.', 'Attendance – ', [['Attendance, Safety Day', 'safety-report', 'Safety_Day_Attendance.pdf']]],
    ['Events', 'Sponsor packages', 'What each sponsor level includes.', 'Sponsor packages – ', [['Sponsor packages', 'wait-copper', 'Sponsor_Packages.pdf']]],
    ['Events', 'Event program', 'A one-page program with times and speakers.', 'Program – ', [['Summit program, version 3', 'program', 'Summit_Program_v3.docx']]],
    ['Events', 'Certificate', 'Appreciation, participation or recognition.', 'Certificate of ', [['Certificate of appreciation', 'tpl-letters', 'Certificate_of_Appreciation_Sample.pdf']]],
    ['Reports', 'Post-activity report', 'What happened, what it cost and what to do better.', 'Post-activity report – ', [['Customer Open Day report', 'openday-report', 'Open_Day_Report.pdf']]]
  ].map(([g, t, d, su, files]) => ({g, t, d, su, q: '"' + t + '"', files: files.map(([l, k, fn]) => ({l, th: TH(k), fn}))}));

  // Sponsors shown in Contacts
  const person = k => ({n: P[k][0], r: P[k][2], e: P[k][1], p: [P[k][4]]});
  DATA.sponsors = [
    {co: 'Northwind Cold Storage', st: 'yes', pkg: 'Gold', addr: '77 Frost Lane, Port Calder', th: TH('sponsor-northwind'), people: [person('marcus'), person('sam')]},
    {co: 'Bluefin Packaging', st: 'yes', pkg: 'Gold', addr: '5 Carton Way, Port Calder', th: TH('sponsor-bluefin'), people: [person('rosa')]},
    {co: 'Tideline Freight Systems', st: 'yes', pkg: 'Silver (to be signed)', addr: '3 Rope Walk, Port Calder', th: TH('sponsor-tideline'), people: [person('jonah')]},
    {co: 'Copperline Rail', st: 'yes', pkg: 'Invited', addr: '60 Station Road, Port Calder', th: TH('wait-copper'), people: [person('ingrid')]}
  ];

  // Company documents: sections, then what is already on file
  DATA.companyDocs = {
    sections: [
      ['Registration', [['incorporation', 'Certificate of Incorporation', 'Company registration paper'], ['bylaws', 'Company Bylaws', 'Rules of the company'], ['tax', 'Tax Registration', 'Tax ID paper']]],
      ['Licenses and permits', [['license', 'Business License', 'Renewed every year'], ['fire', 'Fire Safety Certificate', 'For the Millbrook warehouse'], ['sitepermit', 'Pier 4 Site Permit', 'For the summit']]],
      ['Insurance and bank', [['insurance', 'Warehouse Insurance Policy', 'Renewed every year'], ['liability', 'Certificate of Insurance', 'Names the Port Authority'], ['bankletter', 'Bank Confirmation Letter', 'Account details from the bank']]],
      ['Board papers', [['signatories', 'Board Resolution on Signatories', 'Who may sign'], ['boardminutes', 'Latest Board Minutes', 'Last quarter'], ['profile', 'Company Profile', 'One page about the company']]]
    ],
    onFile: {
      incorporation: {u: LINK('Certificate_of_Incorporation.pdf'), n: 'Registered ' + C.FOUNDED, st: 'ok'},
      bylaws: {u: LINK('Company_Bylaws.pdf'), n: 'Current version', st: 'ok'},
      tax: {u: LINK('Tax_Registration.pdf'), n: 'Tax ID ' + C.TAXID, st: 'ok'},
      license: {u: LINK('Business_License.pdf'), n: 'Renewal sent to the City', st: 'ok', exp: ISO(29)},
      fire: {u: LINK('Fire_Safety_Certificate.pdf'), n: 'Millbrook warehouse', st: 'ok', exp: ISO(140)},
      sitepermit: {u: LINK('Permit_Application_Pier4.pdf'), n: 'Applied, not issued yet', st: 'draft'},
      insurance: {u: LINK('Insurance_Renewal_Quote.pdf'), n: 'Renewal quotation with Finance', st: 'ok', exp: ISO(24)},
      liability: {u: LINK('Certificate_of_Insurance.pdf'), n: 'Names the Port Authority', st: 'ok'},
      bankletter: {u: LINK('Bank_Confirmation_Letter.pdf'), n: C.BANK, st: 'ok'},
      signatories: {u: LINK('Board_Resolution_Signatories.pdf'), n: C.BOSS_FULL + ' signs', st: 'ok'},
      profile: {u: LINK('Company_Profile.docx'), n: 'Word file, easy to edit', st: 'ok'}
    }
  };

  DATA.expenseQuickStarts = [
    {label: 'Site visit to Millbrook', kind: 'EXPENSE REPORT', rows: [{qty: '1', part: 'Fuel, Port Calder to Millbrook and back', price: '38.20'}, {qty: '1', part: 'Parking', price: '6.00'}, {qty: '4', part: 'Lunch, loading team', price: '11.50'}]},
    {label: 'Meeting snacks', kind: 'EXPENSE REPORT', rows: [{qty: '1', part: 'Coffee and pastries, planning meeting', price: '42.75'}]}
  ];
  DATA.certificateExamples = [
    ['Appreciation, speaker', 'Certificate of appreciation for Dr. Lena Whitfield of Harborview University for being the keynote speaker at the ' + C.EVENT],
    ['Participation, 3 people', 'Certificate of participation for Ruth Calloway, Dev Malhotra and Nina Petrov for joining Warehouse Safety Day'],
    ['Recognition, sponsor', 'Certificate of recognition for Northwind Cold Storage as Gold sponsor of the ' + C.EVENT],
    ['Appearance', 'Certificate of appearance for Luis Ortega of the Port Calder Port Authority who visited Pier 4 today']
  ];

  const item = (t, g, u, n) => ({t, g, u, n: n || ''});
  const SUMMIT = [
    item('Summit program, version 3', 'Program & planning', LINK('Summit_Program_v3.docx'), 'Ready to print'), item('Signed venue contract', 'Program & planning', th('venue')), item('Floor plan, draft B', 'Program & planning', LINK('Floor_Plan_Draft_B.pdf'), 'Needs your answer'), item('Site permit application', 'Program & planning', th('permit')), item('Planning meeting minutes', 'Program & planning', LINK('Minutes_Planning_Meeting.pdf')),
    item('Invitation to the Port Authority', 'Invitation letters', LINK('Invitation_Letter_Port_Authority.pdf'), 'Accepted'), item('Invitation to Copperline Rail', 'Invitation letters', LINK('Invitation_Letter_Copperline.pdf'), 'Waiting'),
    item('Sponsor packages', 'Sponsors & exhibitors', LINK('Sponsor_Packages.pdf')), item('Northwind, signed Gold agreement', 'Sponsors & exhibitors', LINK('Sponsor_Agreement_Northwind.pdf')), item('Bluefin, signed Gold agreement', 'Sponsors & exhibitors', LINK('Sponsor_Agreement_Bluefin.pdf')), item('Tideline, questions about Silver', 'Sponsors & exhibitors', th('sponsor-tideline')),
    item('Dr. Whitfield, biography and talk', 'Speakers & presentations', LINK('Speaker_Bio_Whitfield.docx')),
    item('SOA 000112, Northwind (paid)', 'Billing & receipts', LINK('SOA_000112_Northwind.pdf')), item('SOA 000113, Bluefin (half paid)', 'Billing & receipts', LINK('SOA_000113_Bluefin.pdf')), item('Bluefin deposit slip', 'Billing & receipts', LINK('Deposit_Slip_Bluefin.png')), item('Print quotation, Brightline', 'Billing & receipts', LINK('Print_Quote_Brightline.pdf')),
    item('All summit files', 'Other', FOLDER('summit'), 'Folder')];
  const SAFETY = [item('Program', 'Program & planning', LINK('Safety_Day_Program.pdf')), item('Invitation to all teams', 'Invitation letters', LINK('Safety_Day_Invitation.pdf')), item('Signed attendance sheet', 'Attendance & data', LINK('Safety_Day_Attendance.pdf'), '38 people'), item('Forklift safety', 'Photos & documentation', LINK('Safety_Day_Photo_1.png')), item('Team briefing', 'Photos & documentation', LINK('Safety_Day_Photo_2.png')), item('Photos and attendance from Tom', 'Photos & documentation', th('safety-report'))];
  const OPEN = [item('Program', 'Program & planning', LINK('Open_Day_Program.pdf')), item('Participant list', 'Attendance & data', LINK('Open_Day_Guest_List.pdf'), '64 guests'), item('Pier tour', 'Photos & documentation', LINK('Open_Day_Photo.png')), item('Receipts', 'Billing & receipts', LINK('Open_Day_Receipts.pdf')), item('Post-activity report', 'Reports', LINK('Open_Day_Report.pdf'))];

  const contacts = {}; Object.keys(P).filter(k => !/^(me|fake)/.test(k)).forEach(k => { const [name, email, position, company, phone] = P[k]; contacts[email.toLowerCase()] = {name, position, company, phone, added: true}; });
  const monday = (() => { const d = new Date(now); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; })();
  const dayKey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  DATA.mondayKey = dayKey(monday);
  const task = (id, text, orig, done) => ({id: 'task' + id, text, orig, done: !!done, doneAt: done ? new Date(now - 5 * 36e5).toISOString() : null});
  const ago = h => new Date(now - h * 36e5).toISOString();

  // What the terminal has saved so far. Path -> document.
  DATA.saved = {
    'ui/edits': {bank: {account_number: C.ACCOUNT_NUMBER}, profile: {name: C.USER_FULL, position: C.USER_ROLE, mobile: C.USER_MOBILE, email: C.USER_EMAIL}, renewTasked: {},
      finder: {at: now, seen: {}, found: [{u: LINK('Traffic_Plan_Pier4.pdf'), title: 'Traffic plan for Pier 4', where: 'event', event: C.EVENT, section: 'Program & planning', from: 'Stored file', note: 'Deliveries and parking on event day', date: ago(20)}, {u: th('quote-print'), title: 'Brightline print quotation (from Ben Foster)', where: 'event', event: C.EVENT, section: 'Billing & receipts', from: 'ben.foster@brightlineprint.example.com', note: C.CUR + '1,284.00', date: ago(96)}]}},
    'style/profile': {text: 'Short paragraphs. Opens with a thank-you. Friendly but formal. Signs off with "Best regards".', at: ago(60), n: 12},
    'contacts/info': {map: contacts},
    'events/list': {seeded: true, items: [
      {id: 'summit', name: C.EVENT, date: D(17), venue: C.EVENT_VENUE, links: SUMMIT},
      {id: 'safety', name: 'Warehouse Safety Day', date: D(-22), venue: C.VENUE2, links: SAFETY},
      {id: 'openday', name: 'Customer Open Day', date: D(-95), venue: 'Pier 4, Port Calder', links: OPEN}]},
    'company/docs': {items: {}},
    'docs/filed': {items: [
      {id: 'f1', type: 'Payment advice', from: 'Northwind Cold Storage', to: C.ORG, number: 'NW-88231', date: ISO(-1), amount: 7500, note: 'SOA 000112', urls: [LINK('Payment_Advice_Northwind.pdf')], at: ago(25)},
      {id: 'f2', type: 'Deposit slip', from: 'Bluefin Packaging', to: C.ORG, number: '', date: ISO(-3), amount: 3750, note: 'SOA 000113, first half', urls: [LINK('Deposit_Slip_Bluefin.png')], at: ago(70)}]},
    'money/receivables': {at: ago(3), items: [
      {id: 'r1', who: 'Bluefin Packaging', what: 'SOA 000113, Gold sponsorship', amount: 7500, billed: ISO(-8), status: 'partial', paid_amount: 3750, paid_date: ISO(-3), note: 'Rest after the event', th_bill: TH('bill-bluefin'), th_paid: TH('deposit-bluefin')},
      {id: 'r2', who: 'Juniper Foods', what: 'SOA 000109, chilled storage', amount: 2460, billed: ISO(-27), status: 'unpaid', paid_amount: 0, paid_date: '', note: '', th_bill: TH('soa-juniper'), th_paid: ''},
      {id: 'r3', who: 'Northwind Cold Storage', what: 'SOA 000112, Gold sponsorship', amount: 7500, billed: ISO(-9), status: 'paid', paid_amount: 7500, paid_date: ISO(-1), note: '', th_bill: TH('pay-northwind'), th_paid: TH('pay-northwind')}]},
    'money/soa': {last: 113, items: [{no: 109, client: 'Juniper Foods', total: 2460, date: ISO(-27), items: ['Chilled storage']}, {no: 112, client: 'Northwind Cold Storage', total: 7500, date: ISO(-9), items: ['Gold sponsorship']}, {no: 113, client: 'Bluefin Packaging', total: 7500, date: ISO(-8), items: ['Gold sponsorship']}]},
    'money/invoices': {last: 41, items: [{no: 41, who: 'Northwind Cold Storage', amount: 7500, what: 'Gold sponsorship', date: ISO(-1)}]},
    'minutes/history': {items: [{date: D(-7), sentAt: AT(-7, 15), text: 'Sponsors: Northwind and Bluefin confirmed for Gold.\nPermit: application goes out this week.\nBudget: income ' + m('15,000.00') + ', planned cost ' + m('13,900.00') + '.', photos: 2}]},
    'attendance/history': {items: [{title: 'Warehouse Safety Day', date: D(-22), venue: C.VENUE2, count: 38, signed: [{name: 'Ruth Calloway', position: 'Loading bay', contact: ''}, {name: 'Dev Malhotra', position: 'Cold room', contact: ''}, {name: 'Nina Petrov', position: 'Dispatch', contact: ''}, {name: 'Carl Jensen', position: 'Forklifts', contact: ''}, {name: 'Amara Diallo', position: 'Packing', contact: ''}]}, {title: C.MEETING, date: D(-7), venue: C.VENUE1}]},
    'liquidation/history': {items: [{kind: 'EXPENSE REPORT', date: D(-40), total: 90.2, adv: '', rows: [{qty: '1', part: 'Fuel, Millbrook and back', price: '38.20'}, {qty: '4', part: 'Lunch, loading team', price: '11.50'}, {qty: '1', part: 'Parking', price: '6.00'}], savedAt: ago(960)}]},
    'docgen/refs': {year: String(new Date(now).getFullYear()), n: 14},
    'docgen/history': {items: [{subj: 'Invitation to the ' + C.EVENT, rcpt: 'INGRID VOSS\nPartnerships Manager\nCopperline Rail', date: D(-5), at: ago(120), body: 'On behalf of ' + C.ORG + ', I am pleased to invite Copperline Rail to sponsor the ' + C.EVENT + ' on ' + D(17) + '.\n\nAbout 220 guests are expected. The sponsor packages are enclosed.', f: {gdRcpt: 'INGRID VOSS\nPartnerships Manager\nCopperline Rail', gdSubj: 'Invitation to the ' + C.EVENT, gdSal: 'Dear Ingrid Voss:', gdBody: 'On behalf of ' + C.ORG + ', I am pleased to invite Copperline Rail to sponsor the ' + C.EVENT + ' on ' + D(17) + '.\n\nAbout 220 guests are expected. The sponsor packages are enclosed.', gdClose: 'Respectfully yours,', gdSign: C.BOSS_FULL + '\nPresident\n' + C.ORG, gdDate: D(-5)}}]},
    'docgen/log': {items: [
      {ref: C.REF + '-' + new Date(now).getFullYear() + '-014', subj: 'Invitation to the ' + C.EVENT, to: 'Ingrid Voss, Copperline Rail', emails: [P.ingrid[1]], how: 'emailed', follow: 4, at: ago(120), sentAt: ago(120)},
      {ref: C.REF + '-' + new Date(now).getFullYear() + '-009', subj: 'Invitation to the ' + C.EVENT, to: 'Dana Whitlock, Port Calder Port Authority', emails: [P.dana[1]], how: 'emailed', at: ago(576), sentAt: ago(576), replied: true, repliedAt: ago(504)}]},
    'security/site': {status: 'ok', summary: 'All pages load, the certificate is valid and nothing has changed since yesterday.', findings: [], checkedAt: ago(6), history: [{status: 'ok'}, {status: 'ok'}, {status: 'ok'}, {status: 'ok'}, {status: 'ok'}]},
    'security/checklist': {account: {how: 'passkey', recover: 'yes', reuse: 'yes', devices: 'yes', at: ago(200)}, office: {updates: 'yes', lock: 'yes', av: 'yes', backup: 'yes', logins: 'yes', at: ago(200)}},
    'security/weekly': {items: [{at: AT(-14, 16), overall: 'ok', headline: 'All clear', to: C.BOSS_EMAIL}, {at: AT(-7, 16), overall: 'ok', headline: 'All clear', to: C.BOSS_EMAIL}]},
    'security/held': {since: ago(60), map: {}},
    'security/ailog': {list: [{at: ago(26), k: 'sent', n: 'reply', d: 'to Rosa Delgado'}, {at: ago(1.1), k: 'tool', n: 'read_email', d: 'Payment advice – SOA 000112'}, {at: ago(1), k: 'tool', n: 'search_mail', d: 'unpaid statement of account'}]},
    ['weeks/' + DATA.mondayKey]: {sentAt: null, tasks: [
      task(1, 'Send the final floor plan and insurance certificate to the Port Authority by ' + S(3), 'floor plan + insurance to luis'), task(2, 'Confirm booth numbers with the Meridian Harbor Hotel', 'booth nos hotel'), task(3, 'Prepare the thank-you letter for Dana Whitlock', 'thank you letter dana'), task(4, 'Send Grace the Millbrook expense report', 'expenses to grace'), task(5, 'Check names in the summit program', 'check names program', 1), task(6, 'Bill Bluefin Packaging for the Gold package', 'soa bluefin gold', 1)]}
  };
  window.DEMO_MAIL.forEach(t => { if (t.held) DATA.saved['security/held'].map[TH(t.key)] = {at: window.DT.AGO(t.msgs[0][1]), from: P[t.msgs[0][0]][0] + ' <' + P[t.msgs[0][0]][1] + '>', subj: t.subject, why: t.held, status: 'held', money: t.key === 'sus-bank'}; });
})();

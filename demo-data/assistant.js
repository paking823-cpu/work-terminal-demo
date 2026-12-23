/* What the assistant knows in this demo.
   The assistant is scripted: it picks from these answers and from the sample emails. It is not a live AI. */
(function(){
  const C = window.DEMO_COMPANY, P = window.DEMO_PEOPLE, {D, S, W} = window.DT, m = n => C.CUR + n;
  window.DEMO_DATA.assistant = {
    placeholders: ['What needs my reply today?', 'Who still owes ' + C.SHORT + ' money?', 'Write a thank-you letter to Dana Whitlock', 'Find the venue contract', 'Prep me for the planning meeting', 'Add a task: order name badges', 'When does the business license expire?', 'Find Ben Foster’s contact details', 'Give me a security report'],
    suggestions: ['What needs my reply today?', 'Who still owes ' + C.SHORT + ' money?', 'Write a thank-you letter to Dana Whitlock', 'Add a task: order name badges', 'Find the venue contract'],

    // Simple questions: [words to match, answer, follow-up buttons [label, what it says]]
    answers: [
      [/license|renew|expir/i, 'The Business License expires on ' + S(29) + '. You sent the renewal form to the City of Port Calder; they have not answered yet.\n\nThe warehouse insurance runs out first, on ' + S(24) + '. Finance has the quotation (' + m('9,860.00') + ').', [['Follow up with the City', 'Draft a follow-up email to Helen Marsh about the license renewal'], ['Add a reminder', 'Add a task: follow up on the business license']]],
      [/bank account|account number|bank details/i, 'Payments go to ' + C.ORG + ', ' + C.BANK + ', account ' + C.ACCOUNT_NUMBER + '.\n\nYou will find a Copy button in Company.', []],
      [/budget|how much.*(summit|event)|summit.*cost/i, 'Summit budget so far:\n\n• Income: ' + m('15,000.00') + ' from two Gold sponsors (' + m('11,250.00') + ' received)\n• If Tideline signs: ' + m('4,000.00') + ' more\n• Planned cost: ' + m('13,900.00') + ', most of it the venue', [['Who still owes us?', 'Who still owes ' + C.SHORT + ' money?']]],
      [/how many (people|staff|employees|workers).*(work|have|employ)|(staff|employee) (list|count)|headcount/i, 'I do not have a staff list, so I cannot give you a true number. Grace Lin in Finance runs the payroll and will know.', [['Ask Grace', 'Write an email to Grace Lin asking for the staff list'], ['See what we pay in wages', 'How much did we spend on wages this year?']]],
      [/how many (guests|people)|guest/i, 'We expect about 220 guests. The Harbor Ballroom holds up to 260.', []],
      [/when.*(summit|event)|where.*(summit|event)|summit date/i, C.EVENT + ' is on ' + W(17) + ' at the ' + C.EVENT_VENUE + '. Doors open at 8:30 AM and the keynote starts at 9:30 AM.', [['Open the event', 'Open the Events section'], ['Show the program', 'Show me the summit program']]],
      [/what can you do|^help|how do(es)? (this|you) work/i, 'Here are things to try:\n\n• “What needs my reply today?”\n• “Write a thank-you letter to Dana Whitlock”\n• “Who still owes ' + C.SHORT + ' money?”\n• “Find the venue contract”\n• “Prep me for the planning meeting”\n• “Give me a security report”\n\nIn this demo my answers are scripted and use sample data.', [['What needs my reply?', 'What needs my reply today?'], ['Security report', 'Give me a security report']]],
      [/thank(s| you)\b/i, 'You’re welcome.', []],
      [/^(hi|hello|hey|good (morning|afternoon|evening))\b/i, 'Hello, ' + C.USER_FIRST + '. Five emails need a reply and four tasks are open this week. Where shall we start?', [['Show my replies', 'What needs my reply today?'], ['Show my tasks', 'Show my tasks']]]
    ],
    fallback: 'That one is outside this demo’s script, so I won’t guess. I can show you the parts below with the sample data.',

    // Expense reports: each receipt picture added gets the next one of these
    receipts: [
      {store: 'Harbor Fuel Stop', date: D(-1), receipt_no: 'HF-20418', items: [{qty: 1, particulars: 'Fuel, Port Calder to Millbrook and back', price: 38.2}], total: 38.2, missing: [], unsure: false},
      {store: 'Millbrook Parking', date: D(-1), receipt_no: 'MP-0773', items: [{qty: 1, particulars: 'Parking, Millbrook', price: 6}], total: 6, missing: [], unsure: false},
      {store: 'Dockside Cafe', date: D(-1), receipt_no: 'DC-1192', items: [{qty: 4, particulars: 'Lunch, loading team', price: 11.5}, {qty: 4, particulars: 'Coffee', price: 3.25}], total: 59, missing: [], unsure: false},
      {store: 'Corner Stationery', date: D(-2), receipt_no: 'CS-5540', items: [{qty: 2, particulars: 'Clipboards', price: 4.4}, {qty: 1, particulars: 'Marker pens, box', price: 7.9}], total: 16.7, missing: [], unsure: false}
    ],
    receiptDetails: {type: 'receipt', from: 'Dockside Cafe', number: 'DC-1192', date: D(-1), amount: 59},

    // Attendance: names read from a signed sheet
    attendees: [
      {name: C.BOSS_FULL, position: 'President', contact: '', unsure: false}, {name: 'Priya Nair', position: 'Events Manager', contact: '', unsure: false}, {name: 'Tom Becker', position: 'Warehouse Manager', contact: '', unsure: false},
      {name: 'Grace Lin', position: 'Finance Manager', contact: '', unsure: false}, {name: 'Omar Haddad', position: 'IT and Safety Lead', contact: '', unsure: false}, {name: 'Chloe Adams', position: 'Events Coordinator, Meridian Harbor Hotel', contact: '', unsure: true}
    ],

    // Minutes: sample notes for the “Use sample notes” button
    // the finished minutes for the sample notes
    minutesItems: [
      {title: 'Site Permit', points: ['The Port Authority needs the final floor plan and the insurance certificate by ' + S(3) + '.', 'Both papers are ready. ' + C.USER_FULL + ' will send them today.']},
      {title: 'Sponsors', points: ['Northwind Cold Storage has paid in full. Bluefin Packaging has paid half.', 'Tideline Freight Systems asked for the Silver package.', 'Copperline Rail has not answered. Priya Nair will call them this week.']},
      {title: 'Summit Program', points: ['Version 3 of the program is approved.', 'Brightline Print will print 240 copies for ' + m('1,284.00') + '. Grace Lin approved the cost.']},
      {title: 'Venue and Deliveries', points: ['All deliveries must arrive before 7:30 AM, as arranged by Tom Becker.', 'Guests will park in Lot C.']}
    ],
    minutesNotes: 'permit - port authority needs floor plan + insurance cert by ' + S(3) + '\nboth ready, alex to send today\nsponsors: northwind paid, bluefin half paid, tideline wants silver, copperline no answer, priya to call\nprogram v3 ok, print 240 copies w/ brightline $1284 approved by grace\ntom: deliveries before 7:30 only, guests park lot C',

    // Promises found in sent emails
    promises: [['quote-print', 'Confirm the print order with Ben Foster at Brightline', 2, 'I will check with Grace and confirm.', 'Ben Foster'], ['minutes-sent', '', 0, '', '']]
  };
})();

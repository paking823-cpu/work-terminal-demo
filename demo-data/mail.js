/* Sample mailbox. One entry per conversation, oldest message first.
   msgs: [who, hours ago, text, [file names], {cc:[who], to:[who], unread:true}]
   gist / todo / sum / brief / reply are what the scripted assistant says about the email. */
(function(){
  const C = window.DEMO_COMPANY, {D, S, W} = window.DT;
  const sig = '\n\nBest regards,\n' + C.USER_FULL + '\n' + C.USER_ROLE + '\n' + C.ORG + '\n' + C.USER_MOBILE;
  const h = d => d * 24;

  window.DEMO_MAIL = [
  // ---------- waiting for a reply from the user ----------
  {key: 'permit', subject: 'Site permit for the ' + C.EVENT + ' – two items needed', msgs: [
    ['me', h(6), 'Dear Mr. Ortega,\n\nPlease find attached our application for the outdoor exhibit area at Pier 4 on ' + S(17) + '. We expect about 220 guests.' + sig, ['Permit_Application_Pier4.pdf']],
    ['luis', 3, 'Dear ' + C.USER_FIRST + ',\n\nThank you for the application. Before we can issue the site permit we need two more items:\n\n1. The final floor plan showing the two emergency exits\n2. A certificate of insurance that names the Port Authority\n\nPlease send both by ' + W(3) + '. The permit fee of ' + C.CUR + '350.00 can be paid when you collect it.\n\nRegards,\nLuis Ortega\nPermits Officer, Port Calder Port Authority\n+1 (555) 010-0154', [], {unread: true, star: true}]],
    gist: 'The Port Authority needs the final floor plan and an insurance certificate before it issues the Pier 4 permit.', todo: 'Send both by ' + S(3),
    sum: 'Luis Ortega at the Port Authority has your permit application for Pier 4.\n\n• Still needed: the final floor plan with both emergency exits, and a certificate of insurance naming the Port Authority.\n• Deadline: ' + W(3) + '.\n• Fee: ' + C.CUR + '350.00, paid when you collect the permit.',
    reply: 'Thank you for checking our application so quickly.\n\nBoth items are ready. I am sending the final floor plan, with the two emergency exits marked, and our certificate of insurance naming the Port Authority.\n\nWe will pay the ' + C.CUR + '350.00 fee when we collect the permit. Please tell me if anything else is missing.',
    replies: [['Send both items', 'Say we are sending the floor plan and the insurance certificate today, and we will pay the fee at pickup'], ['Ask for two more days', 'Ask politely if we can send the insurance certificate two days later', 'Thank you for checking our application.\n\nThe floor plan is ready and I am sending it today. May we send the insurance certificate two days later, on ' + W(5) + '? Our insurer is adding the Port Authority to it now.'], ['Ask about collection', 'Ask when and where we can collect the permit']]},

  {key: 'sponsor-tideline', subject: 'Re: ' + C.EVENT_SHORT + ' sponsorship – Silver or Gold?', msgs: [
    ['me', h(5), 'Dear Jonah,\n\nThank you for your interest in sponsoring the ' + C.EVENT + '. The sponsor packages are attached.' + sig, ['Sponsor_Packages.pdf']],
    ['jonah', 7, 'Hi ' + C.USER_FIRST + ',\n\nWe like the Silver package (' + C.CUR + '4,000). Before we sign, can you tell me whether Silver includes a booth near the entrance, and how many guest passes we get?\n\nIf you can confirm this week I can have the agreement signed by ' + W(4) + '.\n\nJonah Price\nSales Director\nTideline Freight Systems\n+1 (555) 010-0158', [], {unread: true, star: true}]],
    gist: 'Tideline wants the Silver package and asks about booth position and guest passes.', todo: 'Confirm booth and passes this week',
    sum: 'Jonah Price at Tideline Freight Systems is ready to take the Silver package (' + C.CUR + '4,000).\n\n• He asks if Silver includes a booth near the entrance.\n• He asks how many guest passes come with it.\n• He can sign by ' + W(4) + ' if you confirm this week.',
    reply: 'Thank you, we would be glad to have Tideline as a Silver sponsor.\n\nSilver includes one booth in the main hall, and booth 6 beside the entrance is still open. I can hold it for you. The package also comes with four guest passes.\n\nIf that works for you, I will send the agreement today.',
    replies: [['Confirm booth 6 and 4 passes', 'Confirm Silver includes booth 6 beside the entrance and four guest passes, and offer to send the agreement today'], ['Offer an upgrade', 'Explain what Gold adds and offer to upgrade for the difference', 'Silver includes one booth in the main hall and four guest passes.\n\nGold adds your logo on stage, a five minute talk and four more passes. If you decide to upgrade later, you would only pay the difference of ' + C.CUR + '3,500.'], ['Suggest a call', 'Suggest a 10 minute call tomorrow morning', 'Thank you for your questions. A short call may be the quickest way to settle them.\n\nAre you free for 10 minutes tomorrow at 9:30 AM?']]},

  {key: 'speaker-lena', subject: 'Keynote slides and travel', msgs: [
    ['lena', 22, 'Dear ' + C.USER_FIRST + ',\n\nI am looking forward to the ' + C.EVENT_SHORT + '. My short biography is attached for the program.\n\nTwo quick questions: how long is my slot, and will there be a clicker for the slides? I plan to arrive on ' + W(16) + ' by train at 4:40 PM.\n\nWarm regards,\nDr. Lena Whitfield\nProfessor of Supply Chain Studies\nHarborview University\n+1 (555) 010-0156', ['Speaker_Bio_Whitfield.docx'], {unread: true}]],
    gist: 'Dr. Whitfield sent a biography and asks how long the keynote is and if there is a slide clicker.', todo: 'Answer and arrange pickup for ' + S(16),
    sum: 'Dr. Lena Whitfield confirmed the keynote and sent a biography for the program.\n\n• Question 1: how long is the slot?\n• Question 2: will there be a clicker?\n• Arrival: ' + W(16) + ', by train, 4:40 PM.',
    reply: 'Thank you for the biography. It is already in the program.\n\nYour keynote is 40 minutes, followed by 10 minutes of questions. There will be a clicker and a technician on stage.\n\nWe will pick you up at the station on ' + W(16) + ' at 4:40 PM. Please send your slides any time before then.',
    replies: [['Answer both questions', 'Say the keynote is 40 minutes plus 10 minutes of questions, there is a clicker, and we will pick them up at the station'], ['Ask for the slides', 'Thank them for the biography and ask for the slides three days before the event', 'Thank you for the biography. It reads very well.\n\nCould you send your slides by ' + W(14) + '? That gives our technician time to test them.']]},

  {key: 'floorplan', subject: 'Floor plan, draft B – please confirm booth numbers', msgs: [
    ['chloe', h(2), 'Hello ' + C.USER_FIRST + ',\n\nAttached is draft B of the floor plan. I moved booths 5 to 8 so both emergency exits stay clear.\n\nCould you confirm the booth numbers by ' + W(2) + '? After that we order the panels and changes cost extra.\n\nChloe Adams\nEvents Coordinator\nMeridian Harbor Hotel\n+1 (555) 010-0160', ['Floor_Plan_Draft_B.pdf'], {unread: true}]],
    gist: 'The hotel sent floor plan draft B and needs the booth numbers confirmed.', todo: 'Confirm by ' + S(2),
    sum: 'Chloe Adams at the Meridian Harbor Hotel sent draft B of the floor plan.\n\n• Booths 5 to 8 moved so both emergency exits stay clear.\n• You need to confirm the booth numbers by ' + W(2) + '. Later changes cost extra.',
    reply: 'Thank you, draft B looks good.\n\nPlease go ahead with the booth numbers as shown. Booth 1 is Northwind Cold Storage, booth 2 is Bluefin Packaging and booth 6 is held for Tideline Freight Systems.',
    replies: [['Confirm draft B', 'Confirm the booth numbers as shown in draft B'], ['Ask for one change', 'Ask to swap booths 6 and 7']]},

  {key: 'juniper', subject: 'Can you store 40 more pallets from next month?', msgs: [
    ['hannah', h(1) + 5, 'Hi ' + C.USER_FIRST + ',\n\nOur spring order is larger than planned. Can Millbrook take 40 more chilled pallets from ' + S(20) + ' for about six weeks? If yes, please send me a price.\n\nHannah Cole\nLogistics Buyer\nJuniper Foods\n+1 (555) 010-0163']],
    gist: 'Juniper Foods wants space for 40 more chilled pallets at Millbrook for six weeks.', todo: 'Check with Tom and send a price',
    sum: 'Hannah Cole at Juniper Foods asks for space for 40 more chilled pallets at Millbrook.\n\n• From ' + S(20) + ', for about six weeks.\n• A price is needed. Tom Becker can confirm the space.',
    reply: 'Thank you for thinking of us.\n\nI am checking the chilled space with our Millbrook team today and will send you a price by tomorrow afternoon.',
    replies: [['Say I am checking', 'Say I am checking the space with Millbrook and will send a price tomorrow'], ['Ask for details', 'Ask for pallet height, weight and the temperature they need']]},

  // ---------- meetings ----------
  {key: 'meet-planning', subject: 'Invitation: ' + C.MEETING + ' – ' + W(1) + ', 10:00 AM', msgs: [
    ['priya', 9, 'Hi all,\n\nPlease join the ' + C.MEETING.toLowerCase() + '.\n\nWhen: ' + W(1) + ', 10:00 AM to 11:00 AM\nWhere: ' + C.VENUE1 + '\n\nAgenda:\n1. Permit and floor plan\n2. Sponsors still to confirm\n3. Final program\n4. Who does what on the day\n\n' + C.USER_FIRST + ', please bring the sponsor list and the permit status.\n\nPriya', ['invite.ics'], {cc: ['tom', 'grace'], unread: true}]],
    gist: 'Planning meeting ' + W(1) + ' at 10:00 AM in the ' + C.VENUE1 + '.', todo: 'Bring the sponsor list and permit status',
    brief: 'WHEN  ' + W(1) + ', 10:00 to 11:00 AM\nWHERE  ' + C.VENUE1 + '\nWHO  Priya Nair (Events), Tom Becker (Millbrook), Grace Lin (Finance)\n\nBRING\n• Sponsor list: Northwind and Bluefin confirmed, Tideline close, Copperline Rail waiting\n• Permit status: the Port Authority still needs the floor plan and the insurance certificate\n\nDECIDE\n• Booth numbers on floor plan draft B (hotel needs an answer by ' + S(2) + ')',
    sum: 'Priya invites you, Tom and Grace to the planning meeting.\n\n• ' + W(1) + ', 10:00 to 11:00 AM, ' + C.VENUE1 + '.\n• You are asked to bring the sponsor list and the permit status.',
    reply: 'I will be there, with the sponsor list and the permit status.',
    replies: [['I will be there', 'Say I will join and bring the sponsor list and permit status']]},

  {key: 'meet-port', subject: 'Meeting request: harbor traffic plan for event day', msgs: [
    ['dana', 30, 'Dear ' + C.USER_FULL + ',\n\nI would like to schedule a short meeting with ' + C.BOSS + ' about truck traffic at Pier 4 on the day of the summit. Would ' + W(5) + ' at 2:00 PM at our office suit you?\n\nDana Whitlock\nDirector\nPort Calder Port Authority\n+1 (555) 010-0153', [], {unread: true, star: true}]],
    gist: 'The Port Authority director asks to meet ' + C.BOSS + ' about event day traffic.', todo: 'Confirm ' + W(5) + ', 2:00 PM',
    brief: 'WHEN  ' + W(5) + ', 2:00 PM (to be confirmed)\nWHERE  Port Authority office, Port Calder\nWHO  Dana Whitlock, Director\n\nABOUT\n• Truck traffic at Pier 4 on event day\n\nPREPARE\n• Delivery times from Tom Becker\n• A copy of floor plan draft B\n• The site permit application sent last week',
    sum: 'Dana Whitlock, Director of the Port Authority, asks for a short meeting with ' + C.BOSS + '.\n\n• Topic: truck traffic at Pier 4 on event day.\n• Proposed time: ' + W(5) + ', 2:00 PM, at their office.',
    reply: 'Thank you for your message.\n\n' + C.BOSS + ' is available on ' + W(5) + ' at 2:00 PM and will come to your office. We will bring the delivery schedule and the floor plan.',
    replies: [['Accept the time', 'Accept the proposed time and say we will bring the delivery schedule'], ['Offer another time', 'Say that time does not work and offer the following morning at 10:00 AM', 'Thank you for your message. ' + C.BOSS + ' has another meeting at that time.\n\nWould the following morning at 10:00 AM suit you instead?']]},

  // ---------- money ----------
  {key: 'pay-northwind', subject: 'Payment advice – SOA 000112', msgs: [
    ['me', h(9), 'Dear Sam,\n\nAttached is Statement of Account No. 000112 for the Gold sponsorship of the ' + C.EVENT + ' (' + C.CUR + '7,500.00).\n\nPlease pay to our ' + C.BANK + ' account shown on the statement.' + sig, ['SOA_000112_Northwind.pdf']],
    ['sam', 26, 'Hello ' + C.USER_FIRST + ',\n\nSOA 000112 was paid in full this morning. The payment advice is attached. Please send an official receipt when you can.\n\nSam Okafor\nAccounts Payable\nNorthwind Cold Storage\n+1 (555) 010-0152', ['Payment_Advice_Northwind.pdf'], {unread: true}]],
    gist: 'Northwind paid SOA 000112 in full (' + C.CUR + '7,500.00) and asks for a receipt.', todo: 'Send the official receipt',
    sum: 'Sam Okafor confirms Northwind Cold Storage paid SOA 000112 in full: ' + C.CUR + '7,500.00.\n\n• The payment advice is attached.\n• They ask for an official receipt.',
    reply: 'Thank you for the payment. We have received ' + C.CUR + '7,500.00 for SOA 000112.\n\nThe official receipt will reach you by tomorrow.',
    replies: [['Confirm the payment', 'Confirm we received the full payment and the official receipt follows tomorrow']]},

  {key: 'bill-bluefin', subject: 'Statement of Account 000113 – Bluefin Packaging', msgs: [
    ['me', h(8), 'Dear Rosa,\n\nAttached is Statement of Account No. 000113 for the Gold sponsorship (' + C.CUR + '7,500.00), due on ' + S(6) + '. Please pay to our ' + C.BANK + ' account shown on the statement.' + sig, ['SOA_000113_Bluefin.pdf']],
    ['rosa', h(6), 'Hi ' + C.USER_FIRST + ', thanks. We will pay half this week and the rest after the event, as agreed with Grace.\n\nRosa', []],
    ['me', h(6) - 3, 'Thank you, Rosa. Noted.' + sig]],
    gist: 'Bluefin will pay half now and half after the event.', todo: '',
    sum: 'You billed Bluefin Packaging ' + C.CUR + '7,500.00 for the Gold sponsorship (SOA 000113). Rosa agreed to pay half now and the rest after the event.'},

  {key: 'deposit-bluefin', subject: 'Proof of payment – first half', msgs: [
    ['rosa', h(3), 'Hi ' + C.USER_FIRST + ',\n\nThe first half is paid: ' + C.CUR + '3,750.00. The deposit slip is attached.\n\nRosa Delgado\nMarketing Lead\nBluefin Packaging\n+1 (555) 010-0157', ['Deposit_Slip_Bluefin.png']],
    ['me', h(3) - 2, 'Received, thank you Rosa.' + sig]],
    gist: 'Bluefin paid the first half, ' + C.CUR + '3,750.00.', todo: '',
    sum: 'Rosa Delgado sent the deposit slip for the first half of SOA 000113: ' + C.CUR + '3,750.00. You confirmed it.'},

  {key: 'quote-print', subject: 'Quotation: banners, badges and programs', msgs: [
    ['ben', h(4), 'Hi ' + C.USER_FIRST + ',\n\nOur quotation and invoice for the summit print order are attached. The total is ' + C.CUR + '1,284.00. To deliver on ' + S(14) + ' we need your approval by ' + W(3) + '.\n\nBen Foster\nAccount Manager\nBrightline Print\n+1 (555) 010-0162', ['Print_Quote_Brightline.pdf']],
    ['me', h(4) - 4, 'Thank you, Ben. I will check with Grace and confirm.' + sig]],
    gist: 'Brightline quoted ' + C.CUR + '1,284.00 for banners, badges and programs.', todo: 'Approve by ' + S(3),
    sum: 'Ben Foster quoted ' + C.CUR + '1,284.00 for banners, badges and programs.\n\n• Approval is needed by ' + W(3) + ' for delivery on ' + S(14) + '.\n• You said you would check with Grace.'},

  {key: 'insurance', subject: 'Warehouse insurance renewal – quotation', msgs: [
    ['peter', h(7), 'Dear ' + C.USER_FIRST + ',\n\nYour warehouse policy expires on ' + D(24) + '. The renewal quotation is attached (' + C.CUR + '9,860.00 for 12 months). I have also added the certificate naming the Port Authority that you asked for.\n\nPeter Lang\nPolicy Advisor\nAnchor Mutual Insurance\n+1 (555) 010-0164', ['Insurance_Renewal_Quote.pdf', 'Certificate_of_Insurance.pdf']],
    ['me', h(7) - 5, 'Thank you, Peter. I passed the quotation to Grace Lin in Finance.' + sig]],
    gist: 'The warehouse policy ends ' + S(24) + '; the renewal is ' + C.CUR + '9,860.00.', todo: 'Finance to approve',
    sum: 'The warehouse policy expires on ' + D(24) + '. Peter Lang quoted ' + C.CUR + '9,860.00 for 12 months and attached the certificate that names the Port Authority.'},

  // ---------- sent, still waiting for an answer ----------
  {key: 'wait-copper', subject: 'Sponsorship invitation – ' + C.EVENT, msgs: [
    ['me', h(5), 'Dear Ingrid,\n\nWe would be honored to have Copperline Rail as a sponsor of the ' + C.EVENT + ' on ' + S(17) + '. The packages are attached.\n\nMay we have your answer by ' + W(4) + '?' + sig, ['Sponsor_Packages.pdf', 'Invitation_Letter_Copperline.pdf'], {to: ['ingrid']}]],
    gist: 'You invited Copperline Rail to sponsor the summit. No answer yet.', todo: 'Follow up',
    sum: 'You invited Copperline Rail to sponsor the summit and asked for an answer by ' + W(4) + '. They have not replied yet.'},
  {key: 'wait-city', subject: 'Business license renewal – application', msgs: [
    ['me', h(4), 'Dear Ms. Marsh,\n\nAttached is our application to renew the business license that expires on ' + D(31) + '. Please tell us the fee and when we can collect it.' + sig, ['Business_License_Renewal_Form.pdf'], {to: ['helen']}]],
    gist: 'You sent the business license renewal to the City. No answer yet.', todo: 'Follow up on the fee',
    sum: 'You applied to renew the business license, which expires on ' + D(31) + '. The City has not answered yet.'},
  {key: 'wait-tom', subject: 'Delivery times for event day', msgs: [
    ['me', h(6), 'Hi Tom,\n\nCan you send me the truck delivery times for ' + S(17) + '? The Port Authority wants to see them.' + sig, [], {to: ['tom']}]],
    gist: 'You asked Tom for the event day delivery times.', todo: 'Remind Tom',
    sum: 'You asked Tom Becker for the truck delivery times on event day. He has not replied yet.'},

  // ---------- inside the company ----------
  {key: 'boss-letter', subject: 'Thank-you letter for the Port Authority', msgs: [
    ['boss', 28, C.USER_FIRST + ',\n\nPlease prepare a short letter to Dana Whitlock thanking the Port Authority for supporting the summit. I will sign it.\n\nEvelyn', [], {unread: true, star: true}]],
    gist: C.BOSS + ' asks for a thank-you letter to Dana Whitlock.', todo: 'Prepare it for signature',
    sum: C.BOSS + ' asks you to prepare a short thank-you letter to Dana Whitlock at the Port Authority. ' + C.BOSS + ' will sign it.',
    reply: 'I will prepare the letter today and send it to you for approval.',
    replies: [['On it today', 'Say I will prepare the letter today and send it for approval']], letterTo: 'dana'},
  {key: 'minutes-sent', subject: 'Minutes of the Meeting – ' + D(-7), msgs: [
    ['me', h(7), 'Good morning ' + C.BOSS + ',\n\nAttached are the minutes of last week’s planning meeting.' + sig, ['Minutes_Planning_Meeting.pdf'], {to: ['boss']}],
    ['boss', h(7) - 4, 'Thank you, ' + C.USER_FIRST + '. Clear and complete.\n\nEvelyn']],
    gist: C.BOSS + ' received last week’s minutes.', todo: '', sum: 'You sent the minutes of the planning meeting and ' + C.BOSS + ' confirmed them.'},
  {key: 'program', subject: 'Summit program, version 3', msgs: [
    ['priya', h(2) + 6, 'Hi ' + C.USER_FIRST + ',\n\nVersion 3 of the program is attached. Dr. Whitfield opens at 9:30. Please check the names before we print.\n\nPriya', ['Summit_Program_v3.docx']],
    ['me', h(2) + 3, 'Names checked, all correct. Ready to print.' + sig]],
    gist: 'Program version 3 is checked and ready to print.', todo: '', sum: 'Priya sent version 3 of the program. You checked the names and said it is ready to print.'},
  {key: 'safety-report', subject: 'Warehouse Safety Day – photos and attendance', msgs: [
    ['tom', h(22), 'Hi ' + C.USER_FIRST + ',\n\nPhotos and the signed attendance sheet from Safety Day are attached. 38 people came. Great morning.\n\nTom', ['Safety_Day_Attendance.pdf', 'Safety_Day_Photo_1.png', 'Safety_Day_Photo_2.png']],
    ['me', h(22) - 3, 'These are great, thank you Tom.' + sig]],
    gist: 'Tom sent the Safety Day photos and attendance sheet.', todo: '', sum: 'Tom sent the photos and signed attendance sheet from Warehouse Safety Day. 38 people attended.'},
  {key: 'it-notice', subject: 'Laptop updates this Friday', msgs: [
    ['omar', h(3) + 2, 'Hi everyone,\n\nPlease leave your laptop on and plugged in this Friday evening. Updates take about 20 minutes.\n\nOmar Haddad\nIT and Safety Lead']],
    gist: 'Leave laptops on Friday evening for updates.', todo: '', sum: 'Omar asks everyone to leave laptops on and plugged in on Friday evening for updates.',
    reply: 'Thank you Omar, will do.', replies: [['Will do', 'Say thank you, will do']]},
  {key: 'grace-receipts', subject: 'Receipts from the Millbrook site visit', msgs: [
    ['grace', 50, 'Hi ' + C.USER_FIRST + ',\n\nCan you send me the expense report for the Millbrook site visit? Fuel, parking and lunch. I close the month on ' + W(6) + '.\n\nGrace Lin\nFinance Manager', [], {unread: true, star: true}]],
    gist: 'Finance needs the Millbrook expense report.', todo: 'Send it before ' + S(6), sum: 'Grace Lin needs the expense report for the Millbrook site visit (fuel, parking, lunch) before ' + W(6) + '.',
    reply: 'The expense report will be with you this afternoon, with the receipts attached.', replies: [['This afternoon', 'Say the expense report will be sent this afternoon with the receipts']]},

  // ---------- older mail behind events, templates and company documents ----------
  {key: 'venue', subject: 'Signed venue contract – Meridian Harbor Hotel', msgs: [
    ['chloe', h(34), 'Dear ' + C.USER_FIRST + ',\n\nThe signed contract for the Harbor Ballroom is attached.\n\nChloe Adams\nMeridian Harbor Hotel', ['Venue_Contract_Meridian_Harbor.pdf']],
    ['me', h(34) - 4, 'Received with thanks.' + sig]], gist: 'The signed venue contract is on file.', todo: '', sum: 'The Meridian Harbor Hotel sent the signed contract for the Harbor Ballroom.'},
  {key: 'invite-port', subject: 'Invitation to the ' + C.EVENT, msgs: [
    ['me', h(24), 'Dear Director Whitlock,\n\nPlease find attached our invitation to the ' + C.EVENT + '.' + sig, ['Invitation_Letter_Port_Authority.pdf'], {to: ['dana']}],
    ['dana', h(21), 'Thank you. I will be glad to attend and give the welcome remarks.\n\nDana Whitlock']], gist: 'The Port Authority director will attend and speak.', todo: '', sum: 'Dana Whitlock accepted the invitation and will give the welcome remarks.'},
  {key: 'sponsor-northwind', subject: 'Gold sponsorship confirmed', msgs: [
    ['marcus', h(16), 'Hi ' + C.USER_FIRST + ',\n\nNorthwind is in for Gold. The signed agreement is attached. We would like booth 1.\n\nMarcus Bell\nOperations Manager\nNorthwind Cold Storage\n+1 (555) 010-0151', ['Sponsor_Agreement_Northwind.pdf']],
    ['me', h(16) - 2, 'Wonderful, thank you Marcus. Booth 1 is yours.' + sig]], gist: 'Northwind signed for Gold and gets booth 1.', todo: '', sum: 'Marcus Bell confirmed the Gold sponsorship and asked for booth 1. You confirmed it.'},
  {key: 'sponsor-bluefin', subject: 'Bluefin sponsorship agreement', msgs: [
    ['rosa', h(13), 'Hi ' + C.USER_FIRST + ', our signed Gold agreement is attached. Looking forward to it!\n\nRosa Delgado\nMarketing Lead\nBluefin Packaging', ['Sponsor_Agreement_Bluefin.pdf']],
    ['me', h(13) - 5, 'Thank you Rosa, all received.' + sig]], gist: 'Bluefin signed for Gold.', todo: '', sum: 'Rosa Delgado sent the signed Gold agreement.'},
  {key: 'bank-letter', subject: 'Your account details letter', msgs: [
    ['nadia', h(40), 'Dear ' + C.USER_FIRST + ',\n\nThe letter confirming your company account is attached, as requested.\n\nNadia Kerr\nRelationship Manager\n' + C.BANK, ['Bank_Confirmation_Letter.pdf']],
    ['me', h(40) - 6, 'Thank you, Nadia.' + sig]], gist: 'The bank confirmed the company account details.', todo: '', sum: 'Nadia Kerr sent the bank’s letter confirming the company account.'},
  {key: 'soa-juniper', subject: 'Statement of Account 000109 – Juniper Foods', msgs: [
    ['me', h(27), 'Dear Hannah,\n\nAttached is Statement of Account No. 000109 for last month’s storage (' + C.CUR + '2,460.00). Please pay to our ' + C.BANK + ' account shown on the statement.' + sig, ['SOA_000109_Juniper.pdf']],
    ['hannah', h(20), 'Thanks, this is with our accounts team.\n\nHannah']], gist: 'Juniper’s accounts team has SOA 000109.', todo: '', sum: 'You billed Juniper Foods ' + C.CUR + '2,460.00 for storage. Hannah says it is with their accounts team.'},
  {key: 'openday-report', subject: 'Customer Open Day – final report', msgs: [
    ['me', h(88), 'Good afternoon ' + C.BOSS + ',\n\nAttached is the final report for Customer Open Day.' + sig, ['Open_Day_Report.pdf'], {to: ['boss']}],
    ['boss', h(87), 'Excellent work, everyone.\n\nEvelyn']], gist: 'The Open Day report was delivered.', todo: '', sum: 'You sent the final Open Day report and ' + C.BOSS + ' thanked the team.'},

  // ---------- suspicious, for the security section ----------
  {key: 'sus-bank', subject: 'URGENT: updated bank details for your next payment', held: 'address looks like northwind.example.com. Asks you to pay to a new or changed bank account', msgs: [
    ['fakeNorth', 20, 'Dear Customer,\n\nOur bank account has changed. Please update our bank details and send all payments to the new account number today.\n\nNorthwind Accounts', ['New_Bank_Details.pdf'], {unread: true}]],
    gist: 'Claims Northwind changed its bank account. The address is fake.', todo: 'Do not pay. Call Northwind', sum: 'This email pretends to be Northwind Cold Storage. The address uses a zero instead of the letter o. Do not pay. Call Marcus Bell on the number you already have.'},
  {key: 'sus-parcel', subject: 'Your parcel is on hold', held: 'has links and the sender is not in your contacts', msgs: [
    ['fakeShip', 44, 'Your parcel could not be delivered. Confirm your address within 12 hours:\nhttps://parcel-desk-update.example.net/confirm', [], {unread: true, star: true}]],
    gist: 'A stranger asks you to open a link about a parcel.', todo: 'Do not open the link', sum: 'An unknown sender asks you to open a link about a parcel. This is a common trick. Do not open it.'}
  ];

  // Unfinished drafts
  window.DEMO_DRAFTS = [
    {key: 'draft-ben', to: ['ben'], subject: 'Re: Quotation: banners, badges and programs', body: 'Hi Ben,\n\nGrace approved the quotation. Please go ahead with the order and deliver to the ' + C.VENUE1 + ' on ' + S(14) + '.' + sig},
    {key: 'draft-team', to: ['priya', 'tom'], subject: 'Who does what on event day', body: 'Hi both,\n\nHere is a first list for event day:\n- Priya: registration desk and speakers\n- Tom: deliveries and parking\n- Me: sponsors and booths' + sig}
  ];

  // Calendar (meeting invites)
  window.DEMO_CALENDAR = [{id: 'cal-planning', title: C.MEETING, start: window.DT.AT(1, 10), end: window.DT.AT(1, 11), location: C.VENUE1}];

  // Who the security section’s practice emails seem to come from
  window.DEMO_PRACTICE_SENDERS = ['help@mailbox-verify.example.net', 'orders@quick-forms.example.net', 'office@harbor-letters.example.net', 'sales@papertrail-docs.example.net', 'billing@northwind-pay.example.net', 'note@assistant-orders.example.net', 'visitor@freemail.example.com'];
})();

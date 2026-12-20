/* People in the sample world. key: [name, email, job title, company, phone] */
(function(){
  const C = window.DEMO_COMPANY, at = n => n + '@' + C.DOMAIN;
  window.DEMO_PEOPLE = {
    me:     [C.USER_FULL, C.USER_EMAIL, C.USER_ROLE, C.ORG, C.USER_MOBILE],
    boss:   [C.BOSS_FULL, C.BOSS_EMAIL, 'President', C.ORG, '+1 (555) 010-0141'],
    priya:  ['Priya Nair', at('priya.nair'), 'Events Manager', C.ORG, '+1 (555) 010-0143'],
    tom:    ['Tom Becker', at('tom.becker'), 'Warehouse Manager, Millbrook', C.ORG, '+1 (555) 010-0144'],
    grace:  ['Grace Lin', at('grace.lin'), 'Finance Manager', C.ORG, '+1 (555) 010-0145'],
    omar:   ['Omar Haddad', at('omar.haddad'), 'IT and Safety Lead', C.ORG, '+1 (555) 010-0146'],
    marcus: ['Marcus Bell', 'marcus.bell@northwind.example.com', 'Operations Manager', 'Northwind Cold Storage', '+1 (555) 010-0151'],
    sam:    ['Sam Okafor', 'sam.okafor@northwind.example.com', 'Accounts Payable', 'Northwind Cold Storage', '+1 (555) 010-0152'],
    dana:   ['Dana Whitlock', 'dana.whitlock@portauthority.example.com', 'Director', 'Port Calder Port Authority', '+1 (555) 010-0153'],
    luis:   ['Luis Ortega', 'luis.ortega@portauthority.example.com', 'Permits Officer', 'Port Calder Port Authority', '+1 (555) 010-0154'],
    helen:  ['Helen Marsh', 'licensing@portcalder-city.example.com', 'Business Licensing Officer', 'City of Port Calder', '+1 (555) 010-0155'],
    lena:   ['Dr. Lena Whitfield', 'l.whitfield@harborview.example.com', 'Professor of Supply Chain Studies', 'Harborview University', '+1 (555) 010-0156'],
    rosa:   ['Rosa Delgado', 'rosa.delgado@bluefinpack.example.com', 'Marketing Lead', 'Bluefin Packaging', '+1 (555) 010-0157'],
    jonah:  ['Jonah Price', 'jonah.price@tidelinefreight.example.com', 'Sales Director', 'Tideline Freight Systems', '+1 (555) 010-0158'],
    ingrid: ['Ingrid Voss', 'ingrid.voss@copperrail.example.com', 'Partnerships Manager', 'Copperline Rail', '+1 (555) 010-0159'],
    chloe:  ['Chloe Adams', 'chloe.adams@meridianharbor.example.com', 'Events Coordinator', 'Meridian Harbor Hotel', '+1 (555) 010-0160'],
    nadia:  ['Nadia Kerr', 'nadia.kerr@firstcalder.example.com', 'Relationship Manager', C.BANK, '+1 (555) 010-0161'],
    ben:    ['Ben Foster', 'ben.foster@brightlineprint.example.com', 'Account Manager', 'Brightline Print', '+1 (555) 010-0162'],
    hannah: ['Hannah Cole', 'hannah.cole@juniperfoods.example.com', 'Logistics Buyer', 'Juniper Foods', '+1 (555) 010-0163'],
    peter:  ['Peter Lang', 'peter.lang@anchormutual.example.com', 'Policy Advisor', 'Anchor Mutual Insurance', '+1 (555) 010-0164'],
    // strangers, for the security section
    fakeNorth: ['Northwind Accounts', 'accounts@n0rthwind.example.com', '', '', ''],
    fakeShip:  ['Parcel Desk', 'notice@parcel-desk-update.example.net', '', '', '']
  };
})();

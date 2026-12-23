/* Made-up yearly figures for the financial statements.
   Amounts are for one normal month last year. Change them here; every statement, graph and total follows. */
(function(){
  const Y = new Date().getFullYear();
  window.DEMO_FINANCE = {
    // size of each year next to last year (1 = the same)
    years: {[Y - 3]: 0.87, [Y - 2]: 0.93, [Y - 1]: 1, [Y]: 1.08},
    // busy and quiet months, January to December
    season: [0.9, 0.84, 0.95, 0.98, 1, 1.03, 1, 0.97, 1.05, 1.1, 1.16, 1.02],
    income: [['Storage', 41800, 0.5], ['Transport', 37200, 1], ['Handling and packing', 13900, 1.1], ['Events and sponsors', 3100, 0]],
    // name, normal month, how much it follows the busy months, [month, extra cost] once a year
    costs: [['Wages', 44200, 0.25], ['Fuel and vehicles', 13400, 1], ['Rent', 11500, 0], ['Repairs and maintenance', 3300, 0.2, [1, 9800]], ['Utilities', 3900, 0.3], ['Supplies and office', 2600, 0.6], ['Wear on equipment', 2400, 0], ['Insurance', 1650, 0], ['Loan interest', 520, 0]],
    // share of the year's income from each customer, in percent; the rest is smaller customers
    customers: [['Northwind Cold Storage', 24], ['Juniper Foods', 17], ['Bluefin Packaging', 13], ['Tideline Freight Systems', 9], ['Sunridge Bakery', 6]],
    noncash: 'Wear on equipment', taxRate: 0.21,
    // at the start of the first year
    opening: {cash: 61000, receivable: 14200, equipment: 176000, payable: 9100, loan: 118000, capital: 80000},
    // each year: owed to us at year end, bills not yet paid at year end, equipment bought, loan paid back, paid out to owners
    yearEnd: {[Y - 3]: [15900, 9800, 24000, 16000, 20000], [Y - 2]: [17300, 10400, 31000, 16000, 25000], [Y - 1]: [18650, 11200, 28500, 16000, 30000], [Y]: [0, 0, 34000, 16000, 35000]}
  };
})();

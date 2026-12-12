/* Everyday Calculators definitions */

var H = window.H;
window.CALC_DEFS = (window.CALC_DEFS || []).concat([
{
  slug: 'age-in-days-calculator', name: 'Age in Days Calculator', cat: 'J',
  short: 'How many days old you are, plus weeks, hours and minutes lived.',
  keywords: 'age in days calculator, how many days old am i, days since birth',
  inputs: [
    { id: 'dob', label: 'Date of birth', type: 'date', default: '2000-01-01' },
    { id: 'endDate', label: 'Count up to (optional)', type: 'date', default: '2026-12-12', required: false, help: 'Leave as shown, or pick another date. Clear it to count up to today.' }
  ],
  compute: function (v) {
    var dob = H.parseDate(v.dob);
    if (!dob) return H.err('Please enter a valid date of birth.');
    var end;
    if (v.endDate) {
      end = H.parseDate(v.endDate);
      if (!end) return H.err('Please enter a valid end date, or clear it to use today.');
    } else {
      var now = new Date();
      end = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
    }
    var days = H.daysBetween(dob, end);
    if (days < 0) return H.err('The end date is before the date of birth. Please check both dates.');
    return H.ok('Age in days', H.fmt(days, 0) + (days === 1 ? ' day' : ' days'), [
      ['Weeks', H.fmt(days / 7)],
      ['Hours lived', H.fmt(days * 24, 0)],
      ['Minutes lived', H.fmt(days * 24 * 60, 0)],
      ['Years (approx.)', H.fmt(days / 365.25)],
      ['Born on', H.fmtDate(dob)],
      ['Counted up to', H.fmtDate(end)]
    ], 'Leap years are included automatically because real calendar dates are used.');
  },
  formula: 'Age in days = end date − date of birth, counted on the calendar so leap days are included. Weeks = days ÷ 7, hours = days × 24.',
  explanation: 'Most people know their age in years, but the number of days is a fun milestone: you pass 10,000 days at about 27 years old. Pick a birth date and an end date to see the total in days, weeks, hours and minutes.',
  example: { inputs: { dob: '2000-01-01', endDate: '2000-01-11' }, text: 'From 1 January to 11 January 2000 is 10 days.', result: '10 days' },
  faqs: [
    ['Does the count include leap days?', 'Yes. The calculation uses real calendar dates, so every 29 February in the period is counted.'],
    ['When do I reach 10,000 days old?', 'At about 27 years and 5 months. Many people celebrate it as a round-number milestone.'],
    ['Can I count days between any two dates?', 'Yes. Put the earlier date in the birth-date field and the later date in the end-date field.']
  ],
  related: ['hours-calculator', 'minutes-calculator', 'random-number-generator'],
  tests: [
    { inputs: { dob: '2000-01-01', endDate: '2000-01-11' }, expect: '10 days' },
    { inputs: { dob: '2024-02-28', endDate: '2024-03-01' }, expect: '2 days' },
    { inputs: { dob: '1990-06-15', endDate: '1990-06-16' }, expect: '1 day' },
    { inputs: { dob: '2000-01-01', endDate: '2000-01-01' }, expect: '0 days' },
    { inputs: { dob: '2000-01-01', endDate: '2001-01-01' }, expect: '366 days' },
    { inputs: { dob: '2000-01-11', endDate: '2000-01-01' }, error: true }
  ]
},
{
  slug: 'percentage-increase-calculator', name: 'Percentage Increase Calculator', cat: 'J',
  short: 'Work out the percentage increase from an original to a new value.',
  keywords: 'percentage increase calculator, percent increase, growth rate calculator',
  inputs: [
    { id: 'original', label: 'Original value', type: 'number', default: 100, step: 'any' },
    { id: 'newValue', label: 'New value', type: 'number', default: 125, step: 'any' }
  ],
  compute: function (v) {
    if (!H.isNum(v.original) || !H.isNum(v.newValue)) return H.err('Please enter both the original and new values.');
    if (v.original === 0) return H.err('The original value cannot be zero, because a percentage increase from zero is undefined.');
    if (v.original < 0) return H.err('Please enter a positive original value so the percentage increase is meaningful.');
    var diff = v.newValue - v.original;
    var pctInc = diff / v.original * 100;
    return H.ok('Percentage increase', H.pct(pctInc), [
      ['Increase amount', H.fmt(diff)],
      ['New value as % of original', H.pct(v.newValue / v.original * 100)],
      ['Multiplier', H.fmt(v.newValue / v.original, 4) + '×'],
      ['Direction', diff > 0 ? 'Increase' : diff < 0 ? 'Decrease (shown as a negative increase)' : 'No change']
    ], diff < 0 ? 'The new value is smaller, so this is really a decrease.' : '');
  },
  formula: 'Percentage increase = ((new value − original value) ÷ original value) × 100.',
  explanation: 'Percentage increase shows growth relative to where you started, which is why a rise of 25 matters more from 100 than from 1,000. Use it for prices, salaries, sales, followers and any other quantity that grows over time.',
  example: { inputs: { original: 100, newValue: 125 }, text: '(125 − 100) ÷ 100 × 100 = 25% increase.', result: '25%' },
  faqs: [
    ['How do I increase a number by a percentage?', 'Multiply by 1 plus the percentage as a decimal. Increasing 200 by 15% gives 200 × 1.15 = 230.'],
    ['Why is a 50% increase then a 50% decrease not back to the start?', 'The percentages apply to different bases: 100 rises to 150, then 50% of 150 is 75, leaving 75.'],
    ['What if the new value is smaller?', 'The result is negative, which means it is a percentage decrease rather than an increase.']
  ],
  related: ['percentage-decrease-calculator', 'percentage-calculator', 'sale-price-calculator'],
  tests: [
    { inputs: { original: 100, newValue: 125 }, expect: '25%' },
    { inputs: { original: 80, newValue: 90 }, expect: '12.5%' },
    { inputs: { original: 100, newValue: 100 }, expect: '0%' },
    { inputs: { original: 200, newValue: 150 }, expect: '-25%' },
    { inputs: { original: 50, newValue: 200 }, expect: '300%' },
    { inputs: { original: 0, newValue: 50 }, error: true }
  ]
},
{
  slug: 'percentage-decrease-calculator', name: 'Percentage Decrease Calculator', cat: 'J',
  short: 'Work out the percentage decrease from an original to a new value.',
  keywords: 'percentage decrease calculator, percent decrease, percent drop calculator',
  inputs: [
    { id: 'original', label: 'Original value', type: 'number', default: 200, step: 'any' },
    { id: 'newValue', label: 'New value', type: 'number', default: 150, step: 'any' }
  ],
  compute: function (v) {
    if (!H.isNum(v.original) || !H.isNum(v.newValue)) return H.err('Please enter both the original and new values.');
    if (v.original === 0) return H.err('The original value cannot be zero, because a percentage decrease from zero is undefined.');
    if (v.original < 0) return H.err('Please enter a positive original value so the percentage decrease is meaningful.');
    var diff = v.original - v.newValue;
    var pctDec = diff / v.original * 100;
    return H.ok('Percentage decrease', H.pct(pctDec), [
      ['Decrease amount', H.fmt(diff)],
      ['Remaining % of original', H.pct(v.newValue / v.original * 100)],
      ['Multiplier', H.fmt(v.newValue / v.original, 4) + '×'],
      ['Direction', diff > 0 ? 'Decrease' : diff < 0 ? 'Increase (shown as a negative decrease)' : 'No change']
    ], diff < 0 ? 'The new value is larger, so this is really an increase.' : '');
  },
  formula: 'Percentage decrease = ((original value − new value) ÷ original value) × 100.',
  explanation: 'Percentage decrease measures a drop relative to the starting value, which is how discounts, weight loss and falling prices are usually described. Enter the before and after values to see both the percentage and the amount of the drop.',
  example: { inputs: { original: 200, newValue: 150 }, text: '(200 − 150) ÷ 200 × 100 = 25% decrease.', result: '25%' },
  faqs: [
    ['How do I decrease a number by a percentage?', 'Multiply by 1 minus the percentage as a decimal. Decreasing 200 by 15% gives 200 × 0.85 = 170.'],
    ['Can a percentage decrease be more than 100%?', 'Only if the value goes negative. Dropping to exactly zero is a 100% decrease.'],
    ['A price falls 20% then rises 20%. Am I back to the start?', 'No. 100 falls to 80, then 20% of 80 is 16, so it recovers only to 96.']
  ],
  related: ['percentage-increase-calculator', 'percentage-calculator', 'sale-price-calculator'],
  tests: [
    { inputs: { original: 200, newValue: 150 }, expect: '25%' },
    { inputs: { original: 80, newValue: 60 }, expect: '25%' },
    { inputs: { original: 100, newValue: 100 }, expect: '0%' },
    { inputs: { original: 100, newValue: 0 }, expect: '100%' },
    { inputs: { original: 100, newValue: 125 }, expect: '-25%' },
    { inputs: { original: 0, newValue: 50 }, error: true }
  ]
},
{
  slug: 'sale-price-calculator', name: 'Sale Price Calculator', cat: 'J',
  short: 'Final price after a percentage discount, with optional sales tax.',
  keywords: 'sale price calculator, discount calculator, price after discount and tax',
  inputs: [
    { id: 'price', label: 'Original price', type: 'number', default: 100, step: 'any', min: 0, unit: '$' },
    { id: 'discount', label: 'Discount', type: 'number', default: 20, step: 'any', min: 0, max: 100, unit: '%' },
    { id: 'tax', label: 'Sales tax (optional)', type: 'number', default: 8, step: 'any', min: 0, unit: '%', required: false }
  ],
  compute: function (v) {
    var tax = H.isNum(v.tax) ? v.tax : 0;
    if (!H.isNum(v.price) || !H.isNum(v.discount)) return H.err('Please enter the original price and discount.');
    if (v.price < 0) return H.err('The original price cannot be negative.');
    if (v.discount < 0 || v.discount > 100) return H.err('The discount must be between 0% and 100%.');
    if (tax < 0) return H.err('The tax rate cannot be negative.');
    var discountAmt = v.price * v.discount / 100;
    var afterDiscount = v.price - discountAmt;
    var taxAmt = afterDiscount * tax / 100;
    var finalPrice = afterDiscount + taxAmt;
    return H.ok('Final price', H.money(finalPrice), [
      ['Discount amount', H.money(discountAmt)],
      ['Price after discount', H.money(afterDiscount)],
      ['Tax amount', H.money(taxAmt)],
      ['You save (before tax)', H.money(discountAmt)]
    ], tax > 0 ? 'Tax is calculated on the discounted price.' : '');
  },
  formula: 'Price after discount = original × (1 − discount ÷ 100). Final price = discounted price × (1 + tax ÷ 100).',
  explanation: 'Shops advertise the discount, but the amount you actually pay also depends on sales tax, which is charged on the reduced price in most places. Enter the ticket price, discount and tax rate to see the final amount and exactly how much you save.',
  example: { inputs: { price: 100, discount: 20, tax: 8 }, text: '20% off $100 is $80, then 8% tax adds $6.40, giving a final price of $86.40.', result: '$86.40' },
  faqs: [
    ['Is tax charged before or after the discount?', 'In most regions sales tax is calculated on the discounted price, which is how this calculator works.'],
    ['How do I work out the discount percentage from two prices?', 'Divide the saving by the original price and multiply by 100. Saving $20 on $100 is a 20% discount.'],
    ['Do two discounts add up?', 'No. 20% off followed by 10% off is 28% off in total, not 30%, because the second discount applies to the reduced price.']
  ],
  related: ['percentage-decrease-calculator', 'percentage-calculator', 'split-bill-calculator'],
  tests: [
    { inputs: { price: 100, discount: 20, tax: 8 }, expect: '$86.40' },
    { inputs: { price: 100, discount: 20, tax: 0 }, expect: '$80.00' },
    { inputs: { price: 50, discount: 10, tax: 10 }, expect: '$49.50' },
    { inputs: { price: 19.99, discount: 15, tax: 0 }, expect: '$16.99' },
    { inputs: { price: 0, discount: 20, tax: 8 }, expect: '$0.00' },
    { inputs: { price: 100, discount: 101, tax: 0 }, error: true }
  ]
},
{
  slug: 'split-bill-calculator', name: 'Split Bill Calculator', cat: 'J',
  short: 'Split a restaurant bill and tip evenly between everyone at the table.',
  keywords: 'split bill calculator, bill splitter, split the check, tip and split',
  inputs: [
    { id: 'bill', label: 'Bill amount', type: 'number', default: 120, step: 'any', min: 0, unit: '$' },
    { id: 'tip', label: 'Tip', type: 'number', default: 15, step: 'any', min: 0, unit: '%' },
    { id: 'people', label: 'Number of people', type: 'number', default: 4, step: '1', min: 1 }
  ],
  compute: function (v) {
    if (!H.isNum(v.bill) || !H.isNum(v.tip) || !H.isNum(v.people)) return H.err('Please enter the bill, tip percentage and number of people.');
    if (v.bill < 0) return H.err('The bill amount cannot be negative.');
    if (v.tip < 0) return H.err('The tip percentage cannot be negative.');
    if (!Number.isInteger(v.people) || v.people < 1) return H.err('Please enter at least 1 person.');
    var tipAmt = v.bill * v.tip / 100;
    var total = v.bill + tipAmt;
    return H.ok('Each person pays', H.money(total / v.people), [
      ['Tip amount', H.money(tipAmt)],
      ['Total with tip', H.money(total)],
      ['Bill per person (before tip)', H.money(v.bill / v.people)],
      ['Tip per person', H.money(tipAmt / v.people)]
    ], '');
  },
  formula: 'Tip = bill × tip% ÷ 100. Total = bill + tip. Each person pays total ÷ number of people.',
  explanation: 'Splitting the check is easy to get wrong at the table, especially once a tip is added. Enter the bill, your tip percentage and how many people are sharing, and everyone pays exactly the same fair amount.',
  example: { inputs: { bill: 120, tip: 15, people: 4 }, text: '15% of $120 is $18, so the total is $138 and each of the 4 people pays $34.50.', result: '$34.50' },
  faqs: [
    ['How much tip is customary?', 'In the United States 15–20% is typical for table service; customs vary a lot by country, so check local practice.'],
    ['Should the tip be calculated before or after tax?', 'Both approaches are used. This calculator applies the tip to the bill amount you enter, so enter the pre-tax subtotal if you prefer.'],
    ['What if people ordered very different amounts?', 'An even split is simplest for similar orders. For very different orders, each person can pay for their own items plus a share of the tip.']
  ],
  related: ['tip-split-calculator', 'sale-price-calculator', 'percentage-calculator'],
  tests: [
    { inputs: { bill: 120, tip: 15, people: 4 }, expect: '$34.50' },
    { inputs: { bill: 100, tip: 0, people: 2 }, expect: '$50.00' },
    { inputs: { bill: 60, tip: 10, people: 3 }, expect: '$22.00' },
    { inputs: { bill: 0, tip: 15, people: 3 }, expect: '$0.00' },
    { inputs: { bill: 45.5, tip: 20, people: 2 }, expect: '$27.30' },
    { inputs: { bill: 120, tip: 15, people: 0 }, error: true }
  ]
},
{
  slug: 'tip-split-calculator', name: 'Tip Split Calculator', cat: 'J',
  short: 'Work out each person share of the tip on a shared bill.',
  keywords: 'tip split calculator, tip per person, share the tip, group tip',
  inputs: [
    { id: 'bill', label: 'Bill amount', type: 'number', default: 120, step: 'any', min: 0, unit: '$' },
    { id: 'tip', label: 'Tip', type: 'number', default: 15, step: 'any', min: 0, unit: '%' },
    { id: 'people', label: 'Number of people', type: 'number', default: 4, step: '1', min: 1 }
  ],
  compute: function (v) {
    if (!H.isNum(v.bill) || !H.isNum(v.tip) || !H.isNum(v.people)) return H.err('Please enter the bill, tip percentage and number of people.');
    if (v.bill < 0) return H.err('The bill amount cannot be negative.');
    if (v.tip < 0) return H.err('The tip percentage cannot be negative.');
    if (!Number.isInteger(v.people) || v.people < 1) return H.err('Please enter at least 1 person.');
    var tipAmt = v.bill * v.tip / 100;
    var total = v.bill + tipAmt;
    return H.ok('Tip per person', H.money(tipAmt / v.people), [
      ['Total tip', H.money(tipAmt)],
      ['Bill per person', H.money(v.bill / v.people)],
      ['Total per person (bill + tip share)', H.money(total / v.people)],
      ['Grand total', H.money(total)]
    ], '');
  },
  formula: 'Total tip = bill × tip% ÷ 100. Tip per person = total tip ÷ number of people.',
  explanation: 'When a group agrees a tip percentage, the next question is how much of that tip each person owes. This calculator focuses on the tip itself, showing the total tip, each person share of it, and the full amount each person hands over.',
  example: { inputs: { bill: 120, tip: 15, people: 4 }, text: '15% of $120 is an $18 tip, so each of the 4 people contributes $4.50 towards it.', result: '$4.50' },
  faqs: [
    ['How is this different from splitting the whole bill?', 'The focus here is the tip share itself, which is useful when everyone pays for their own food but the tip is shared evenly.'],
    ['What tip percentage should a large group leave?', 'Many restaurants add a service charge for large groups, so check the bill before adding an extra tip.'],
    ['How do I round the tip per person?', 'Rounding each share up to the nearest dollar is common and leaves a slightly more generous tip.']
  ],
  related: ['split-bill-calculator', 'percentage-calculator', 'sale-price-calculator'],
  tests: [
    { inputs: { bill: 120, tip: 15, people: 4 }, expect: '$4.50' },
    { inputs: { bill: 80, tip: 20, people: 4 }, expect: '$4.00' },
    { inputs: { bill: 100, tip: 10, people: 2 }, expect: '$5.00' },
    { inputs: { bill: 50, tip: 0, people: 5 }, expect: '$0.00' },
    { inputs: { bill: 90, tip: 15, people: 3 }, expect: '$4.50' },
    { inputs: { bill: 120, tip: 15, people: 0 }, error: true }
  ]
},
{
  slug: 'ratio-simplifier', name: 'Ratio Simplifier', cat: 'J',
  short: 'Reduce a ratio to simplest form, with 1:n and percentage versions.',
  keywords: 'ratio simplifier, simplify ratio, ratio to percentage, 1 to n ratio',
  inputs: [
    { id: 'a', label: 'First part (A)', type: 'number', default: 12, step: 'any' },
    { id: 'b', label: 'Second part (B)', type: 'number', default: 18, step: 'any' }
  ],
  compute: function (v) {
    if (!H.isNum(v.a) || !H.isNum(v.b)) return H.err('Please enter both parts of the ratio.');
    if (v.a < 0 || v.b < 0) return H.err('Ratio parts cannot be negative.');
    if (v.a === 0 && v.b === 0) return H.err('Both parts of the ratio cannot be zero.');
    var scale = 10000;
    var ai = Math.round(v.a * scale), bi = Math.round(v.b * scale);
    var g = H.gcd(ai, bi) || 1;
    var sa = ai / g, sb = bi / g;
    var total = v.a + v.b;
    return H.ok('Simplified ratio', H.fmt(sa, 0) + ':' + H.fmt(sb, 0), [
      ['As 1 : n', v.a === 0 ? '—' : '1 : ' + H.fmt(v.b / v.a, 4)],
      ['As n : 1', v.b === 0 ? '—' : H.fmt(v.a / v.b, 4) + ' : 1'],
      ['First part as a percentage', H.pct(v.a / total * 100)],
      ['Second part as a percentage', H.pct(v.b / total * 100)],
      ['Decimal value (A ÷ B)', v.b === 0 ? '—' : H.fmt(v.a / v.b, 4)]
    ], '');
  },
  formula: 'Divide both parts by their greatest common divisor. The 1:n form divides both parts by A, and each percentage is the part divided by the total, times 100.',
  explanation: 'Simplifying a ratio makes proportions easy to compare at a glance: 12:18 and 2:3 describe the same mixture, but the second is far clearer. This tool also converts the ratio to the 1:n form used for scales and mixtures, and to percentages.',
  example: { inputs: { a: 12, b: 18 }, text: 'The GCD of 12 and 18 is 6, so 12:18 simplifies to 2:3.', result: '2:3' },
  faqs: [
    ['How do I simplify a ratio with decimals?', 'Multiply both sides to clear the decimals, then divide by the GCD. For example, 2.5:7.5 becomes 25:75, then 1:3.'],
    ['What does the 1:n form mean?', 'It shows how many units of the second part go with one unit of the first, which is handy for recipes, maps and mixing ratios.'],
    ['Is a ratio the same as a fraction?', 'A ratio A:B can be written as the fraction A/B, but a ratio compares two parts while a fraction usually compares a part with the whole.']
  ],
  related: ['ratio-calculator', 'fraction-calculator', 'gcd-calculator'],
  tests: [
    { inputs: { a: 12, b: 18 }, expect: '2:3' },
    { inputs: { a: 5, b: 5 }, expect: '1:1' },
    { inputs: { a: 2.5, b: 7.5 }, expect: '1:3' },
    { inputs: { a: 0, b: 4 }, expect: '0:1' },
    { inputs: { a: 20, b: 30 }, expect: '40%' },
    { inputs: { a: 0, b: 0 }, error: true }
  ]
},
{
  slug: 'random-percentage-calculator', name: 'Random Percentage Calculator', cat: 'J',
  short: 'Generate a random percentage between a minimum and maximum value.',
  keywords: 'random percentage generator, random percent, pick a percentage',
  inputs: [
    { id: 'min', label: 'Minimum', type: 'number', default: 0, step: 'any', min: 0, max: 100, unit: '%' },
    { id: 'max', label: 'Maximum', type: 'number', default: 100, step: 'any', min: 0, max: 100, unit: '%' }
  ],
  compute: function (v) {
    if (!H.isNum(v.min) || !H.isNum(v.max)) return H.err('Please enter a minimum and maximum percentage.');
    if (v.min < 0 || v.max > 100) return H.err('Percentages here run from 0% to 100%. Please keep both values in that range.');
    if (v.max < v.min) return H.err('The maximum must be greater than or equal to the minimum.');
    var r = H.round(v.min + Math.random() * (v.max - v.min), 2);
    return H.ok('Random percentage', H.pct(r), [
      ['Range', H.pct(v.min) + ' to ' + H.pct(v.max)],
      ['As a decimal', H.fmt(r / 100, 4)],
      ['As a fraction of 100', H.fmt(r) + '/100'],
      ['Rounded to a whole percent', H.pct(H.round(r, 0), 0)]
    ], 'Press calculate again for a new random percentage.');
  },
  formula: 'A value is drawn evenly between the minimum and maximum percentages and rounded to two decimal places.',
  explanation: 'Generate a fair random percentage for games, classroom probability work, mock discounts or testing. Set the lowest and highest values you want, and each calculation draws a fresh percentage from that range.',
  example: { inputs: { min: 42, max: 42 }, text: 'With the minimum and maximum both set to 42%, the only possible result is 42%.', result: '42%' },
  faqs: [
    ['Can I generate percentages above 100%?', 'This tool covers the usual 0% to 100% range. For larger values, use the random number generator and treat the result as a percentage.'],
    ['Are all values in the range equally likely?', 'Yes, the draw is uniform, so every percentage in the range has the same chance of appearing.'],
    ['How do I get a whole-number percentage?', 'The breakdown shows the result rounded to a whole percent, which you can use directly.']
  ],
  related: ['random-number-generator', 'percentage-calculator', 'basic-calculator'],
  tests: [
    { inputs: { min: 42, max: 42 }, expect: '42%' },
    { inputs: { min: 0, max: 0 }, expect: '0%' },
    { inputs: { min: 12.5, max: 12.5 }, expect: '12.5%' },
    { inputs: { min: 100, max: 100 }, expect: '100%' },
    { inputs: { min: 50, max: 10 }, error: true },
    { inputs: { min: -1, max: 50 }, error: true }
  ]
},
{
  slug: 'hours-calculator', name: 'Hours Calculator', cat: 'J',
  short: 'Hours worked between a start and end time, minus break minutes.',
  keywords: 'hours calculator, work hours calculator, time worked, shift hours',
  inputs: [
    { id: 'start', label: 'Start time', type: 'text', default: '09:00', placeholder: 'HH:MM', help: '24-hour format, for example 09:00 or 22:30.' },
    { id: 'end', label: 'End time', type: 'text', default: '17:30', placeholder: 'HH:MM', help: 'An end time earlier than the start is treated as the next day.' },
    { id: 'breakMinutes', label: 'Break (minutes)', type: 'number', default: 30, step: 'any', min: 0, unit: 'min' }
  ],
  compute: function (v) {
    var parse = function (s) {
      if (typeof s !== 'string') return null;
      var m = s.trim().match(/^(\d{1,2}):([0-5]\d)$/);
      if (!m) return null;
      var h = +m[1];
      if (h > 23) return null;
      return h * 60 + (+m[2]);
    };
    var s = parse(v.start), e = parse(v.end);
    if (s === null || e === null) return H.err('Please enter times in 24-hour HH:MM format, for example 09:00 and 17:30.');
    var brk = H.isNum(v.breakMinutes) ? v.breakMinutes : 0;
    if (brk < 0) return H.err('Break minutes cannot be negative.');
    var gross = e - s;
    var overnight = false;
    if (gross < 0) { gross += 24 * 60; overnight = true; }
    var net = gross - brk;
    if (net < 0) return H.err('The break is longer than the time between start and end. Please check the values.');
    var hours = net / 60;
    var hh = Math.floor(net / 60), mm = Math.round(net % 60);
    return H.ok('Total hours', H.fmt(hours) + (hours === 1 ? ' hour' : ' hours'), [
      ['Time between start and end', H.fmt(gross / 60) + ' hours (' + H.fmt(gross, 0) + ' minutes)'],
      ['Break deducted', H.fmt(brk, 0) + ' minutes'],
      ['Total minutes worked', H.fmt(net, 0)],
      ['As hours and minutes', H.fmt(hh, 0) + ':' + (mm < 10 ? '0' : '') + mm],
      ['Overnight shift?', overnight ? 'Yes (end time is next day)' : 'No']
    ], '');
  },
  formula: 'Minutes worked = (end time − start time) − break minutes, adding 24 hours if the end is earlier than the start. Hours = minutes ÷ 60.',
  explanation: 'Work out exactly how long a shift lasted, including overnight shifts where the end time falls on the next day. Break minutes are deducted, and the result is shown both as decimal hours for payroll and in hours-and-minutes form.',
  example: { inputs: { start: '09:00', end: '17:30', breakMinutes: 30 }, text: '09:00 to 17:30 is 8.5 hours; minus a 30-minute break gives 8 hours.', result: '8 hours' },
  faqs: [
    ['How are overnight shifts handled?', 'If the end time is earlier than the start time, it is treated as the next day, so 22:00 to 06:00 is 8 hours.'],
    ['Why are decimal hours useful?', 'Payroll systems multiply decimal hours by an hourly rate, so 8.5 hours is easier to pay than 8 hours 30 minutes.'],
    ['What time format should I use?', 'Use 24-hour HH:MM format: 09:00 for 9am and 17:30 for 5:30pm.']
  ],
  related: ['minutes-calculator', 'age-in-days-calculator', 'split-bill-calculator'],
  tests: [
    { inputs: { start: '09:00', end: '17:30', breakMinutes: 30 }, expect: '8 hours' },
    { inputs: { start: '22:00', end: '06:00', breakMinutes: 0 }, expect: '8 hours' },
    { inputs: { start: '09:15', end: '10:45', breakMinutes: 0 }, expect: '1.5 hours' },
    { inputs: { start: '09:00', end: '09:00', breakMinutes: 0 }, expect: '0 hours' },
    { inputs: { start: '9am', end: '17:00', breakMinutes: 0 }, error: true },
    { inputs: { start: '09:00', end: '10:00', breakMinutes: 90 }, error: true }
  ]
},
{
  slug: 'minutes-calculator', name: 'Minutes Calculator', cat: 'J',
  short: 'Convert minutes to hours and days, or find minutes between two times.',
  keywords: 'minutes calculator, minutes to hours, minutes between times, convert minutes',
  inputs: [
    { id: 'mode', label: 'Calculation type', type: 'select', default: 'convert', options: [['convert', 'Convert minutes'], ['between', 'Minutes between two times']] },
    { id: 'minutes', label: 'Minutes', type: 'number', default: 150, step: 'any', min: 0, unit: 'min' },
    { id: 'start', label: 'Start time', type: 'text', default: '09:00', placeholder: 'HH:MM', help: '24-hour format. Used in the between-times mode.' },
    { id: 'end', label: 'End time', type: 'text', default: '10:30', placeholder: 'HH:MM', help: 'An end time earlier than the start is treated as the next day.' }
  ],
  compute: function (v) {
    if (v.mode === 'between') {
      var parse = function (s) {
        if (typeof s !== 'string') return null;
        var m = s.trim().match(/^(\d{1,2}):([0-5]\d)$/);
        if (!m) return null;
        var h = +m[1];
        if (h > 23) return null;
        return h * 60 + (+m[2]);
      };
      var s = parse(v.start), e = parse(v.end);
      if (s === null || e === null) return H.err('Please enter times in 24-hour HH:MM format, for example 09:00 and 10:30.');
      var diff = e - s;
      var overnight = false;
      if (diff < 0) { diff += 24 * 60; overnight = true; }
      return H.ok('Minutes between times', H.fmt(diff, 0) + (diff === 1 ? ' minute' : ' minutes'), [
        ['In hours', H.fmt(diff / 60, 4)],
        ['As hours and minutes', H.fmt(Math.floor(diff / 60), 0) + ':' + ((diff % 60) < 10 ? '0' : '') + (diff % 60)],
        ['In seconds', H.fmt(diff * 60, 0)],
        ['Overnight?', overnight ? 'Yes (end time is next day)' : 'No']
      ], '');
    }
    if (!H.isNum(v.minutes)) return H.err('Please enter a number of minutes.');
    if (v.minutes < 0) return H.err('Minutes cannot be negative.');
    var mins = v.minutes;
    var hh = Math.floor(mins / 60), mm = Math.round(mins % 60);
    return H.ok(H.fmt(mins) + ' minutes in hours', H.fmt(mins / 60, 4) + ' hours', [
      ['As hours and minutes', H.fmt(hh, 0) + ':' + (mm < 10 ? '0' : '') + mm],
      ['In days', H.fmt(mins / 1440, 4)],
      ['In weeks', H.fmt(mins / 10080, 4)],
      ['In seconds', H.fmt(mins * 60, 0)]
    ], '');
  },
  formula: 'Hours = minutes ÷ 60. Days = minutes ÷ 1,440. Weeks = minutes ÷ 10,080. Minutes between times is the difference of the two clock times in minutes.',
  explanation: 'Convert a number of minutes into hours, days and weeks, or measure the gap between two clock times in minutes. It is handy for cooking timers, exercise sessions, travel times and timesheets.',
  example: { inputs: { mode: 'convert', minutes: 150, start: '09:00', end: '10:30' }, text: '150 minutes ÷ 60 = 2.5 hours.', result: '2.5 hours' },
  faqs: [
    ['How many minutes are in a day?', 'There are 1,440 minutes in a day: 24 hours × 60 minutes.'],
    ['How do I convert 90 minutes to hours?', 'Divide by 60 to get 1.5 hours, which is 1 hour 30 minutes.'],
    ['What if the end time is earlier than the start?', 'It is treated as the next day, so 23:30 to 00:30 is 60 minutes.']
  ],
  related: ['hours-calculator', 'age-in-days-calculator', 'basic-calculator'],
  tests: [
    { inputs: { mode: 'convert', minutes: 150, start: '09:00', end: '10:30' }, expect: '2.5 hours' },
    { inputs: { mode: 'convert', minutes: 90, start: '09:00', end: '10:30' }, expect: '1.5 hours' },
    { inputs: { mode: 'convert', minutes: 0, start: '09:00', end: '10:30' }, expect: '0 hours' },
    { inputs: { mode: 'between', minutes: 150, start: '09:00', end: '10:30' }, expect: '90 minutes' },
    { inputs: { mode: 'between', minutes: 150, start: '23:30', end: '00:30' }, expect: '60 minutes' },
    { inputs: { mode: 'between', minutes: 150, start: 'nine', end: '10:30' }, error: true }
  ]
}
]);

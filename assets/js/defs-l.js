/* More Useful Tools definitions */

var H = window.H;

// UTC offset options from -12 to +14 in half-hour steps.
const offsetOptions = [];
for (let o = -12; o <= 14; o += 0.5) {
  const sign = o < 0 ? '−' : '+';
  const abs = Math.abs(o);
  const hours = Math.floor(abs);
  const mins = (abs - hours) * 60;
  const label = 'UTC' + sign + hours + (mins ? ':30' : ':00');
  offsetOptions.push([String(o), label]);
}

function pad2(n) { return (n < 10 ? '0' : '') + n; }

window.CALC_DEFS = (window.CALC_DEFS || []).concat([
  {
    slug: 'time-zone-difference-calculator',
    name: 'Time Zone Difference Calculator',
    cat: 'L',
    short: 'Convert a time between two UTC offsets and see the hour difference between the zones.',
    keywords: 'time zone difference calculator, UTC offset converter, time zone converter',
    inputs: [
      { id: 'offset1', label: 'Time zone 1 (UTC offset)', type: 'select', default: '0', options: offsetOptions },
      { id: 'offset2', label: 'Time zone 2 (UTC offset)', type: 'select', default: '5.5', options: offsetOptions },
      { id: 'time', label: 'Time in zone 1 (HH:MM, 24-hour)', type: 'text', default: '12:00', placeholder: '12:00' }
    ],
    compute: function (v) {
      const o1 = Number(v.offset1);
      const o2 = Number(v.offset2);
      if (!H.isNum(o1) || !H.isNum(o2)) return H.err('Please choose both UTC offsets.');
      const m = typeof v.time === 'string' ? v.time.trim().match(/^(\d{1,2}):([0-5]\d)$/) : null;
      if (!m || Number(m[1]) > 23) return H.err('Please enter the time as HH:MM in 24-hour format, for example 09:30 or 17:45.');
      const startMins = Number(m[1]) * 60 + Number(m[2]);
      const diffMins = Math.round((o2 - o1) * 60);
      const total = startMins + diffMins;
      const wrapped = ((total % 1440) + 1440) % 1440;
      const dayShift = total >= 1440 ? 'Next day' : (total < 0 ? 'Previous day' : 'Same day');
      const resultTime = pad2(Math.floor(wrapped / 60)) + ':' + pad2(wrapped % 60);
      const diffHours = o2 - o1;
      return H.ok('Time in zone 2', resultTime, [
        ['Time in zone 1', pad2(Number(m[1])) + ':' + m[2]],
        ['Difference (zone 2 − zone 1)', (diffHours > 0 ? '+' : '') + H.fmt(diffHours) + ' hours'],
        ['Day in zone 2', dayShift]
      ], 'Offsets are entered manually; daylight saving time (DST) changes are not included, so check whether either place is currently observing DST.');
    },
    formula: 'Time in zone 2 = time in zone 1 + (offset 2 − offset 1) hours, wrapping around midnight when needed.',
    explanation: 'Pick the UTC offset of each place and enter a 24-hour time for the first zone to see what the clock shows in the second. Half-hour offsets such as UTC+5:30 are included, and the result tells you if the converted time falls on the previous or next day.',
    example: { inputs: { offset1: '0', offset2: '5.5', time: '12:00' }, text: '12:00 at UTC+0:00 is 5.5 hours behind UTC+5:30, so it is 17:30 there.', result: '17:30' },
    faqs: [
      ['Does this handle daylight saving time?', 'No. You choose the offsets yourself, so pick the offset each place is using on the date you care about.'],
      ['Why do some zones have :30 offsets?', 'Several regions, including India at UTC+5:30, use half-hour offsets rather than whole hours.'],
      ['What does "next day" mean in the result?', 'The converted time crossed midnight, so in zone 2 it is already the following calendar day.']
    ],
    related: ['electricity-cost-calculator', 'rent-affordability-calculator'],
    tests: [
      { inputs: { offset1: '0', offset2: '5.5', time: '12:00' }, expect: '17:30' },
      { inputs: { offset1: '-5', offset2: '0', time: '09:00' }, expect: '14:00' },
      { inputs: { offset1: '0', offset2: '2', time: '23:00' }, expect: '01:00' },
      { inputs: { offset1: '3', offset2: '3', time: '12:00' }, expect: '12:00' },
      { inputs: { offset1: '0', offset2: '2', time: '25:00' }, error: true }
    ]
  },
  {
    slug: 'electricity-cost-calculator',
    name: 'Electricity Cost Calculator',
    cat: 'L',
    short: 'Work out what an appliance costs to run per day, month and year from its wattage.',
    keywords: 'electricity cost calculator, appliance running cost, kWh calculator, watts to cost',
    inputs: [
      { id: 'watts', label: 'Appliance power', type: 'number', default: 1000, step: 'any', min: 0, unit: 'W' },
      { id: 'hoursPerDay', label: 'Hours used per day', type: 'number', default: 2, step: 'any', min: 0, max: 24, unit: 'h' },
      { id: 'daysPerMonth', label: 'Days used per month', type: 'number', default: 30, step: 'any', min: 0, max: 31 },
      { id: 'pricePerKwh', label: 'Electricity price per kWh', type: 'number', default: 0.2, step: 'any', min: 0, unit: '$' }
    ],
    compute: function (v) {
      if (![v.watts, v.hoursPerDay, v.daysPerMonth, v.pricePerKwh].every(H.isNum)) return H.err('Please enter numbers in every field.');
      if (v.watts < 0 || v.pricePerKwh < 0) return H.err('Wattage and price cannot be negative.');
      if (v.hoursPerDay < 0 || v.hoursPerDay > 24) return H.err('Hours per day must be between 0 and 24.');
      if (v.daysPerMonth < 0 || v.daysPerMonth > 31) return H.err('Days per month must be between 0 and 31.');
      const kwhDay = v.watts * v.hoursPerDay / 1000;
      const costDay = kwhDay * v.pricePerKwh;
      const costMonth = costDay * v.daysPerMonth;
      return H.ok('Cost per month', H.money(costMonth), [
        ['Energy per day', H.fmt(kwhDay, 4) + ' kWh'],
        ['Cost per day', H.money(costDay)],
        ['Energy per month', H.fmt(kwhDay * v.daysPerMonth, 4) + ' kWh'],
        ['Cost per year (12 months)', H.money(costMonth * 12)]
      ], 'Estimate based on the wattage and price you enter; actual use varies with appliance settings and tariff changes.');
    },
    formula: 'kWh per day = watts × hours per day ÷ 1000. Cost = kWh × price per kWh.',
    explanation: 'Electricity is billed by the kilowatt-hour, so a 1,000 W heater running for 2 hours uses 2 kWh. Enter the wattage from the appliance label, how long you run it, and your price per kWh from your bill to see daily, monthly and yearly running costs.',
    example: { inputs: { watts: 1000, hoursPerDay: 2, daysPerMonth: 30, pricePerKwh: 0.2 }, text: '1,000 W × 2 h = 2 kWh per day; at $0.20 per kWh that is $0.40 a day and $12.00 over 30 days.', result: '$12.00' },
    faqs: [
      ['Where do I find the wattage?', 'On the appliance rating label or in its manual. If only amps and volts are shown, watts = volts × amps.'],
      ['Where do I find my price per kWh?', 'On your electricity bill, usually listed as a unit rate. Use the rate that applies when the appliance runs.'],
      ['Why is my bill higher than this estimate?', 'Bills also include standing charges, taxes and every other appliance in the home, and some devices draw more than their label rating at times.']
    ],
    related: ['solar-savings-calculator', 'shipping-cost-calculator'],
    tests: [
      { inputs: { watts: 1000, hoursPerDay: 2, daysPerMonth: 30, pricePerKwh: 0.2 }, expect: '$12.00' },
      { inputs: { watts: 60, hoursPerDay: 5, daysPerMonth: 30, pricePerKwh: 0.15 }, expect: '$1.35' },
      { inputs: { watts: 2000, hoursPerDay: 1, daysPerMonth: 30, pricePerKwh: 0.3 }, expect: '$216.00' },
      { inputs: { watts: 0, hoursPerDay: 5, daysPerMonth: 30, pricePerKwh: 0.2 }, expect: '$0.00' },
      { inputs: { watts: 1000, hoursPerDay: 25, daysPerMonth: 30, pricePerKwh: 0.2 }, error: true }
    ]
  },
  {
    slug: 'solar-savings-calculator',
    name: 'Solar Savings Calculator',
    cat: 'L',
    short: 'Estimate yearly solar generation, bill savings and payback time for a rooftop system.',
    keywords: 'solar savings calculator, solar payback calculator, solar panel savings estimate',
    inputs: [
      { id: 'systemKw', label: 'System size', type: 'number', default: 5, step: 'any', min: 0, unit: 'kW' },
      { id: 'sunHours', label: 'Average sun hours per day', type: 'number', default: 5, step: 'any', min: 0, max: 24, unit: 'h' },
      { id: 'pricePerKwh', label: 'Electricity price per kWh', type: 'number', default: 0.2, step: 'any', min: 0, unit: '$' },
      { id: 'systemCost', label: 'Total system cost', type: 'number', default: 10000, step: 'any', min: 0, unit: '$' }
    ],
    compute: function (v) {
      if (![v.systemKw, v.sunHours, v.pricePerKwh, v.systemCost].every(H.isNum)) return H.err('Please enter numbers in every field.');
      if (v.systemKw <= 0) return H.err('System size must be greater than 0 kW.');
      if (v.sunHours < 0 || v.sunHours > 24) return H.err('Sun hours per day must be between 0 and 24.');
      if (v.pricePerKwh < 0 || v.systemCost < 0) return H.err('Price and system cost cannot be negative.');
      const kwhYear = v.systemKw * v.sunHours * 365;
      const savingsYear = kwhYear * v.pricePerKwh;
      const payback = savingsYear > 0 ? v.systemCost / savingsYear : null;
      return H.ok('Estimated savings per year', H.money(savingsYear), [
        ['Estimated generation per year', H.fmt(kwhYear) + ' kWh'],
        ['Estimated savings per month', H.money(savingsYear / 12)],
        ['Estimated payback time', payback === null ? 'No payback at these values' : H.fmt(payback) + ' years']
      ], 'This is a rough estimate only. It assumes every generated kWh offsets electricity at the price entered and ignores shading, panel degradation, export rates, maintenance and financing costs.');
    },
    formula: 'kWh per year = system kW × sun hours per day × 365. Savings per year = kWh per year × price per kWh. Payback years = system cost ÷ savings per year.',
    explanation: 'A solar system rated in kilowatts produces roughly that many kilowatt-hours for each full-sun hour it receives. Multiplying by your average daily sun hours and electricity price gives a first estimate of yearly savings, and dividing the installation cost by those savings gives a simple payback period.',
    example: { inputs: { systemKw: 5, sunHours: 5, pricePerKwh: 0.2, systemCost: 10000 }, text: '5 kW × 5 h × 365 = 9,125 kWh a year; at $0.20 per kWh that saves $1,825.00 a year, paying back $10,000 in about 5.48 years.', result: '$1,825.00' },
    faqs: [
      ['What are "sun hours"?', 'Peak sun hours: the equivalent number of hours of full-strength sunshine per day, not total daylight. Many regions average 3 to 6.'],
      ['Does this include selling power back to the grid?', 'No. It values all generation at your purchase price, so treat the savings as an upper estimate if export rates are lower.'],
      ['Why might real payback be longer?', 'Cloudy seasons, roof angle, shading, inverter replacement and lower self-consumption can all reduce savings.']
    ],
    related: ['electricity-cost-calculator', 'depreciation-calculator'],
    tests: [
      { inputs: { systemKw: 5, sunHours: 5, pricePerKwh: 0.2, systemCost: 10000 }, expect: '$1,825.00' },
      { inputs: { systemKw: 5, sunHours: 5, pricePerKwh: 0.2, systemCost: 10000 }, expect: '5.48 years' },
      { inputs: { systemKw: 3.5, sunHours: 4.5, pricePerKwh: 0.15, systemCost: 8000 }, expect: '$862.31' },
      { inputs: { systemKw: 5, sunHours: 5, pricePerKwh: 0.2, systemCost: 0 }, expect: '0 years' },
      { inputs: { systemKw: -5, sunHours: 5, pricePerKwh: 0.2, systemCost: 10000 }, error: true }
    ]
  },
  {
    slug: 'shipping-cost-calculator',
    name: 'Shipping Cost Calculator',
    cat: 'L',
    short: 'Estimate parcel shipping from weight, base fee, per-kg and per-km rates and box size.',
    keywords: 'shipping cost calculator, parcel postage estimate, dimensional weight calculator',
    inputs: [
      { id: 'weight', label: 'Parcel weight', type: 'number', default: 2, step: 'any', min: 0, unit: 'kg' },
      { id: 'baseFee', label: 'Base fee', type: 'number', default: 5, step: 'any', min: 0, unit: '$' },
      { id: 'perKg', label: 'Rate per kg', type: 'number', default: 3, step: 'any', min: 0, unit: '$' },
      { id: 'distance', label: 'Distance (optional)', type: 'number', default: 100, step: 'any', min: 0, unit: 'km', required: false },
      { id: 'perKm', label: 'Rate per km (optional)', type: 'number', default: 0.05, step: 'any', min: 0, unit: '$', required: false },
      { id: 'length', label: 'Box length (optional)', type: 'number', default: 0, step: 'any', min: 0, unit: 'cm', required: false },
      { id: 'width', label: 'Box width (optional)', type: 'number', default: 0, step: 'any', min: 0, unit: 'cm', required: false },
      { id: 'height', label: 'Box height (optional)', type: 'number', default: 0, step: 'any', min: 0, unit: 'cm', required: false }
    ],
    compute: function (v) {
      const req = [v.weight, v.baseFee, v.perKg];
      if (!req.every(H.isNum)) return H.err('Please enter the weight, base fee and per-kg rate.');
      if (v.weight <= 0) return H.err('Parcel weight must be greater than 0 kg.');
      if (v.baseFee < 0 || v.perKg < 0) return H.err('Fees and rates cannot be negative.');
      const distance = H.isNum(v.distance) ? v.distance : 0;
      const perKm = H.isNum(v.perKm) ? v.perKm : 0;
      if (distance < 0 || perKm < 0) return H.err('Distance and per-km rate cannot be negative.');
      const dims = [v.length, v.width, v.height].map(function (x) { return H.isNum(x) ? x : 0; });
      if (dims.some(function (x) { return x < 0; })) return H.err('Box dimensions cannot be negative.');
      const dimsGiven = dims.filter(function (x) { return x > 0; }).length;
      if (dimsGiven > 0 && dimsGiven < 3) return H.err('Please enter all three box dimensions, or leave them all at 0.');
      const dimWeight = dimsGiven === 3 ? dims[0] * dims[1] * dims[2] / 5000 : null;
      const billable = dimWeight === null ? v.weight : Math.max(v.weight, dimWeight);
      const weightCharge = billable * v.perKg;
      const distanceCharge = distance * perKm;
      const total = v.baseFee + weightCharge + distanceCharge;
      return H.ok('Estimated shipping cost', H.money(total), [
        ['Dimensional weight (L × W × H ÷ 5000)', dimWeight === null ? 'Not provided' : H.fmt(dimWeight) + ' kg'],
        ['Billable weight', H.fmt(billable) + ' kg'],
        ['Weight charge', H.money(weightCharge)],
        ['Distance charge', H.money(distanceCharge)],
        ['Base fee', H.money(v.baseFee)]
      ], 'Estimate using the rates you enter. Carriers may round weight up, add fuel surcharges or use a different dimensional-weight divisor.');
    },
    formula: 'Total = base fee + billable weight × rate per kg + distance × rate per km. Dimensional weight (kg) = length × width × height (cm) ÷ 5000; billable weight is the larger of actual and dimensional weight.',
    explanation: 'Many carriers charge by whichever is greater: the parcel scale weight or its dimensional weight, which penalises large light boxes. Enter your carrier rates, and optionally the distance and box dimensions, to estimate the total before you book.',
    example: { inputs: { weight: 2, baseFee: 5, perKg: 3, distance: 100, perKm: 0.05 }, text: '$5.00 base + 2 kg × $3.00 + 100 km × $0.05 = $5.00 + $6.00 + $5.00 = $16.00.', result: '$16.00' },
    faqs: [
      ['What is dimensional weight?', 'A weight calculated from box size (L × W × H ÷ 5000 in cm and kg). Carriers bill the larger of actual and dimensional weight.'],
      ['What if my carrier has no distance charge?', 'Leave the distance or the per-km rate at 0 and only the base fee and weight charge are counted.'],
      ['Why might the carrier quote differ?', 'Weight rounding, remote-area fees, insurance and fuel surcharges are not included in this estimate.']
    ],
    related: ['electricity-cost-calculator', 'rent-affordability-calculator'],
    tests: [
      { inputs: { weight: 2, baseFee: 5, perKg: 3, distance: 100, perKm: 0.05 }, expect: '$16.00' },
      { inputs: { weight: 2, baseFee: 5, perKg: 2, distance: 0, perKm: 0, length: 50, width: 40, height: 30 }, expect: '$29.00' },
      { inputs: { weight: 1.5, baseFee: 4.5, perKg: 2, distance: 100, perKm: 0.05 }, expect: '$12.50' },
      { inputs: { weight: 1, baseFee: 0, perKg: 0 }, expect: '$0.00' },
      { inputs: { weight: 0, baseFee: 5, perKg: 3 }, error: true }
    ]
  },
  {
    slug: 'rent-affordability-calculator',
    name: 'Rent Affordability Calculator',
    cat: 'L',
    short: 'See how much rent fits your income using the 30%, 25% or 40% rule of thumb.',
    keywords: 'rent affordability calculator, how much rent can I afford, 30 percent rule',
    inputs: [
      { id: 'monthlyIncome', label: 'Monthly income (before tax)', type: 'number', default: 4000, step: 'any', min: 0, unit: '$' },
      { id: 'rule', label: 'Income rule', type: 'select', default: '30', options: [['30', '30% of income (common guideline)'], ['25', '25% of income (conservative)'], ['40', '40% of income (upper limit)']] },
      { id: 'givenRent', label: 'Rent you are considering', type: 'number', default: 1200, step: 'any', min: 0, unit: '$', help: 'Used to show the income needed for this rent.' }
    ],
    compute: function (v) {
      const rule = Number(v.rule);
      if (!H.isNum(v.monthlyIncome) || !H.isNum(rule)) return H.err('Please enter your monthly income and choose a rule.');
      if (v.monthlyIncome <= 0) return H.err('Monthly income must be greater than 0.');
      if (H.isNum(v.givenRent) && v.givenRent < 0) return H.err('Rent cannot be negative.');
      const maxRent = v.monthlyIncome * rule / 100;
      const givenRent = H.isNum(v.givenRent) ? v.givenRent : 0;
      const incomeNeeded = givenRent > 0 ? givenRent / (rule / 100) : 0;
      return H.ok('Maximum rent (' + rule + '% rule)', H.money(maxRent) + ' / month', [
        ['Annual rent at this maximum', H.money(maxRent * 12)],
        ['Income left after rent', H.money(v.monthlyIncome - maxRent) + ' / month'],
        ['Income needed for ' + H.money(givenRent) + ' rent', givenRent > 0 ? H.money(incomeNeeded) + ' / month' : 'Enter a rent to see this']
      ], 'The percentage rules are guidelines only. Landlords may use different criteria, and your other expenses matter too.');
    },
    formula: 'Maximum rent = monthly income × rule percentage. Income needed for a given rent = rent ÷ rule percentage.',
    explanation: 'A common budgeting guideline is to spend no more than 30% of gross monthly income on rent, with 25% being more conservative and 40% an upper stretch. Enter your income to see the rent ceiling for each rule, plus the income a landlord using that rule would want for a rent you have in mind.',
    example: { inputs: { monthlyIncome: 4000, rule: '30', givenRent: 1200 }, text: '30% of $4,000 is $1,200.00 a month, and $1,200 rent needs exactly $4,000 of monthly income under this rule.', result: '$1,200.00' },
    faqs: [
      ['Should I use income before or after tax?', 'The 30% guideline usually uses gross (before-tax) income. Using take-home pay gives a more cautious budget.'],
      ['Do landlords really check this?', 'Many ask for income of at least 3 times the rent, which is close to the 30% rule.'],
      ['Should utilities count toward the percentage?', 'Ideally yes — adding utilities to rent gives a truer picture of housing cost.']
    ],
    related: ['debt-payoff-calculator', 'net-worth-calculator'],
    tests: [
      { inputs: { monthlyIncome: 4000, rule: '30', givenRent: 1200 }, expect: '$1,200.00' },
      { inputs: { monthlyIncome: 5000, rule: '25', givenRent: 1250 }, expect: '$1,250.00' },
      { inputs: { monthlyIncome: 3333, rule: '30', givenRent: 1000 }, expect: '$999.90' },
      { inputs: { monthlyIncome: 3000, rule: '40', givenRent: 1200 }, expect: '$1,200.00' },
      { inputs: { monthlyIncome: 0, rule: '30', givenRent: 1200 }, error: true }
    ]
  },
  {
    slug: 'debt-payoff-calculator',
    name: 'Debt Payoff Calculator',
    cat: 'L',
    short: 'See how many months a fixed monthly payment needs to clear a balance, and the interest.',
    keywords: 'debt payoff calculator, credit card payoff, loan payoff time, total interest',
    inputs: [
      { id: 'balance', label: 'Current balance', type: 'number', default: 10000, step: 'any', min: 0, unit: '$' },
      { id: 'apr', label: 'APR (annual interest rate)', type: 'number', default: 12, step: 'any', min: 0, unit: '%' },
      { id: 'monthlyPayment', label: 'Monthly payment', type: 'number', default: 500, step: 'any', min: 0, unit: '$' }
    ],
    compute: function (v) {
      if (![v.balance, v.apr, v.monthlyPayment].every(H.isNum)) return H.err('Please enter numbers in every field.');
      if (v.balance <= 0) return H.err('Balance must be greater than 0.');
      if (v.apr < 0) return H.err('APR cannot be negative.');
      if (v.monthlyPayment <= 0) return H.err('Monthly payment must be greater than 0.');
      const r = v.apr / 100 / 12;
      const monthlyInterest = v.balance * r;
      if (r > 0 && v.monthlyPayment <= monthlyInterest) {
        return H.err('This payment does not cover the monthly interest of ' + H.money(monthlyInterest) + ', so the balance would never fall. Increase the payment.');
      }
      let monthsExact;
      if (r === 0) monthsExact = v.balance / v.monthlyPayment;
      else monthsExact = -Math.log(1 - r * v.balance / v.monthlyPayment) / Math.log(1 + r);
      const months = Math.ceil(monthsExact - 1e-9);
      const totalPaid = v.monthlyPayment * monthsExact;
      const totalInterest = totalPaid - v.balance;
      return H.ok('Time to pay off', months + ' months', [
        ['In years', H.fmt(monthsExact / 12) + ' years'],
        ['Total interest paid', H.money(totalInterest)],
        ['Total paid (balance + interest)', H.money(totalPaid)],
        ['First month interest', H.money(monthlyInterest)]
      ], 'Assumes a fixed payment and APR with no new charges or fees; the final payment is usually smaller than the regular one.');
    },
    formula: 'Monthly rate r = APR ÷ 12. Months = −ln(1 − r × balance ÷ payment) ÷ ln(1 + r). Total interest = payment × months − balance.',
    explanation: 'With a fixed monthly payment, part of each payment covers interest and the rest reduces the balance, so the debt clears faster as the balance falls. If the payment does not even cover one month of interest, the balance grows forever — the calculator flags that case instead of inventing a payoff date.',
    example: { inputs: { balance: 10000, apr: 12, monthlyPayment: 500 }, text: 'At 12% APR the first month interest is $100.00. Paying $500 a month clears $10,000 in 23 months with about $1,212.86 of interest.', result: '23 months' },
    faqs: [
      ['Why does a bigger payment save so much interest?', 'Extra money reduces the balance sooner, so every later month charges interest on a smaller amount.'],
      ['What if my APR changes?', 'Recalculate with the new rate. This tool assumes one fixed APR for the whole payoff period.'],
      ['Does this include fees or new spending?', 'No. Late fees, annual fees and new purchases would extend the payoff time.']
    ],
    related: ['rent-affordability-calculator', 'inflation-calculator'],
    tests: [
      { inputs: { balance: 10000, apr: 12, monthlyPayment: 500 }, expect: '23 months' },
      { inputs: { balance: 1000, apr: 0, monthlyPayment: 100 }, expect: '10 months' },
      { inputs: { balance: 1000, apr: 0, monthlyPayment: 100 }, expect: '$0.00' },
      { inputs: { balance: 2500.5, apr: 0, monthlyPayment: 250.05 }, expect: '10 months' },
      { inputs: { balance: 10000, apr: 12, monthlyPayment: 100 }, error: true }
    ]
  },
  {
    slug: 'inflation-calculator',
    name: 'Inflation Calculator',
    cat: 'L',
    short: 'See what an amount will cost in future at a given inflation rate, and its buying power.',
    keywords: 'inflation calculator, future cost calculator, purchasing power calculator',
    inputs: [
      { id: 'amount', label: 'Amount today', type: 'number', default: 100, step: 'any', min: 0, unit: '$' },
      { id: 'rate', label: 'Annual inflation rate', type: 'number', default: 3, step: 'any', unit: '%' },
      { id: 'years', label: 'Years', type: 'number', default: 10, step: 'any', min: 0 }
    ],
    compute: function (v) {
      if (![v.amount, v.rate, v.years].every(H.isNum)) return H.err('Please enter numbers in every field.');
      if (v.amount < 0) return H.err('Amount cannot be negative.');
      if (v.years < 0) return H.err('Years cannot be negative.');
      if (v.rate <= -100) return H.err('Inflation rate must be greater than −100%.');
      const factor = Math.pow(1 + v.rate / 100, v.years);
      const future = v.amount * factor;
      const purchasingPower = v.amount / factor;
      return H.ok('Future cost', H.money(future), [
        ['Increase over ' + H.fmt(v.years) + ' years', H.money(future - v.amount)],
        ['Total inflation over the period', H.pct((factor - 1) * 100)],
        ['Purchasing power of ' + H.money(v.amount) + ' held as cash', H.money(purchasingPower) + ' in today terms']
      ], 'Assumes the same inflation rate every year; real inflation varies year to year.');
    },
    formula: 'Future cost = amount × (1 + inflation rate)^years. Purchasing power of cash = amount ÷ (1 + inflation rate)^years.',
    explanation: 'Inflation compounds: at 3% a year prices do not rise 30% in a decade, they rise about 34%, because each year increase applies to the already higher price. The purchasing-power line shows the flip side — what cash kept under the mattress would effectively be worth in today terms.',
    example: { inputs: { amount: 100, rate: 10, years: 2 }, text: '$100 at 10% inflation becomes $110 after one year and $121.00 after two years.', result: '$121.00' },
    faqs: [
      ['What inflation rate should I use?', 'Long-run averages in many countries are around 2–3% a year, but check recent official figures for your country.'],
      ['What does purchasing power mean here?', 'If prices rise, the same cash buys less. The row converts your amount into what it would feel like in today money.'],
      ['Can inflation be negative?', 'Yes, that is deflation. Enter a small negative rate (above −100%) and future costs fall.']
    ],
    related: ['debt-payoff-calculator', 'net-worth-calculator'],
    tests: [
      { inputs: { amount: 100, rate: 10, years: 2 }, expect: '$121.00' },
      { inputs: { amount: 1000, rate: 3, years: 10 }, expect: '$1,343.92' },
      { inputs: { amount: 50, rate: 2.5, years: 4 }, expect: '$55.19' },
      { inputs: { amount: 100, rate: 0, years: 5 }, expect: '$100.00' },
      { inputs: { amount: 100, rate: 3, years: -1 }, error: true }
    ]
  },
  {
    slug: 'net-worth-calculator',
    name: 'Net Worth Calculator',
    cat: 'L',
    short: 'Add up your assets, subtract your liabilities, and see your total net worth.',
    keywords: 'net worth calculator, assets minus liabilities, personal balance sheet',
    inputs: [
      { id: 'cash', label: 'Cash and bank accounts', type: 'number', default: 5000, step: 'any', min: 0, unit: '$' },
      { id: 'investments', label: 'Investments and retirement accounts', type: 'number', default: 20000, step: 'any', min: 0, unit: '$' },
      { id: 'property', label: 'Property value', type: 'number', default: 200000, step: 'any', min: 0, unit: '$' },
      { id: 'otherAssets', label: 'Other assets (car, valuables)', type: 'number', default: 5000, step: 'any', min: 0, unit: '$' },
      { id: 'mortgage', label: 'Mortgage balance', type: 'number', default: 150000, step: 'any', min: 0, unit: '$' },
      { id: 'loans', label: 'Loans (car, student, personal)', type: 'number', default: 10000, step: 'any', min: 0, unit: '$' },
      { id: 'creditCards', label: 'Credit card balances', type: 'number', default: 2000, step: 'any', min: 0, unit: '$' },
      { id: 'otherLiabilities', label: 'Other debts', type: 'number', default: 0, step: 'any', min: 0, unit: '$' }
    ],
    compute: function (v) {
      const assets = [v.cash, v.investments, v.property, v.otherAssets];
      const liabilities = [v.mortgage, v.loans, v.creditCards, v.otherLiabilities];
      if (!assets.concat(liabilities).every(H.isNum)) return H.err('Please enter a number in every field (0 if none).');
      if (assets.concat(liabilities).some(function (x) { return x < 0; })) return H.err('Assets and debts are entered as positive amounts — please remove any minus signs.');
      const totalAssets = assets.reduce(function (s, x) { return s + x; }, 0);
      const totalLiabilities = liabilities.reduce(function (s, x) { return s + x; }, 0);
      const net = totalAssets - totalLiabilities;
      return H.ok('Net worth', H.money(net), [
        ['Total assets', H.money(totalAssets)],
        ['Total liabilities', H.money(totalLiabilities)],
        ['Debt-to-asset ratio', totalAssets > 0 ? H.pct(totalLiabilities / totalAssets * 100) : 'No assets entered']
      ], 'Use current market values for property and investments for the most meaningful result.');
    },
    formula: 'Net worth = total assets − total liabilities.',
    explanation: 'Net worth is the simplest snapshot of financial health: everything you own minus everything you owe. Track it every few months with the same categories and the trend matters more than any single number — a rising net worth means your assets are growing faster than your debts.',
    example: { inputs: { cash: 5000, investments: 20000, property: 200000, otherAssets: 5000, mortgage: 150000, loans: 10000, creditCards: 2000, otherLiabilities: 0 }, text: 'Assets total $230,000 and liabilities total $162,000, so net worth is $68,000.00.', result: '$68,000.00' },
    faqs: [
      ['Should I include my home?', 'Yes, at its estimated market value, with the remaining mortgage in liabilities. The difference is your home equity.'],
      ['Can net worth be negative?', 'Yes, if debts exceed assets — common early in a mortgage or after student loans. The goal is to move it upward over time.'],
      ['How often should I calculate it?', 'Every 3 to 6 months is enough to see the trend without reacting to daily market swings.']
    ],
    related: ['debt-payoff-calculator', 'rent-affordability-calculator'],
    tests: [
      { inputs: { cash: 5000, investments: 20000, property: 200000, otherAssets: 5000, mortgage: 150000, loans: 10000, creditCards: 2000, otherLiabilities: 0 }, expect: '$68,000.00' },
      { inputs: { cash: 1000.5, investments: 0, property: 0, otherAssets: 0, mortgage: 0, loans: 0, creditCards: 500.25, otherLiabilities: 0 }, expect: '$500.25' },
      { inputs: { cash: 1000, investments: 0, property: 0, otherAssets: 0, mortgage: 5000, loans: 0, creditCards: 0, otherLiabilities: 0 }, expect: '-$4,000.00' },
      { inputs: { cash: 0, investments: 0, property: 0, otherAssets: 0, mortgage: 0, loans: 0, creditCards: 0, otherLiabilities: 0 }, expect: '$0.00' },
      { inputs: { cash: -100, investments: 0, property: 0, otherAssets: 0, mortgage: 0, loans: 0, creditCards: 0, otherLiabilities: 0 }, error: true }
    ]
  },
  {
    slug: 'depreciation-calculator',
    name: 'Depreciation Calculator',
    cat: 'L',
    short: 'Calculate annual depreciation and book value by straight-line or declining-balance method.',
    keywords: 'depreciation calculator, straight line depreciation, declining balance, book value',
    inputs: [
      { id: 'cost', label: 'Asset cost', type: 'number', default: 10000, step: 'any', min: 0, unit: '$' },
      { id: 'salvage', label: 'Salvage (residual) value', type: 'number', default: 1000, step: 'any', min: 0, unit: '$' },
      { id: 'life', label: 'Useful life', type: 'number', default: 9, step: 'any', min: 0, unit: 'years' },
      { id: 'method', label: 'Method', type: 'select', default: 'straight', options: [['straight', 'Straight-line'], ['declining', 'Declining-balance (200%)']] },
      { id: 'year', label: 'Book value after year', type: 'number', default: 3, step: '1', min: 0 }
    ],
    compute: function (v) {
      if (![v.cost, v.salvage, v.life, v.year].every(H.isNum)) return H.err('Please enter numbers in every field.');
      if (v.cost < 0 || v.salvage < 0) return H.err('Cost and salvage value cannot be negative.');
      if (v.salvage > v.cost) return H.err('Salvage value cannot be more than the asset cost.');
      if (v.life <= 0) return H.err('Useful life must be greater than 0 years.');
      if (!Number.isInteger(v.year) || v.year < 0) return H.err('Year must be a whole number, 0 or more.');
      let annual, book, rateText;
      if (v.method === 'declining') {
        const rate = 2 / v.life;
        book = v.cost;
        annual = 0;
        for (let y = 1; y <= v.year; y++) {
          annual = Math.min(book * rate, book - v.salvage);
          if (annual < 0) annual = 0;
          book -= annual;
        }
        if (v.year === 0) annual = Math.min(v.cost * rate, v.cost - v.salvage);
        rateText = H.pct(rate * 100) + ' of book value per year';
      } else {
        annual = (v.cost - v.salvage) / v.life;
        book = Math.max(v.salvage, v.cost - annual * v.year);
        rateText = H.pct(100 / v.life) + ' of depreciable amount per year';
      }
      return H.ok(v.method === 'declining' && v.year > 0 ? 'Depreciation in year ' + v.year : 'Annual depreciation', H.money(annual), [
        ['Book value after year ' + v.year, H.money(book)],
        ['Depreciable amount (cost − salvage)', H.money(v.cost - v.salvage)],
        ['Depreciation rate', rateText],
        ['Total depreciation by year ' + v.year, H.money(v.cost - book)]
      ], 'Book value never falls below the salvage value. Tax rules in your country may prescribe specific methods and lives.');
    },
    formula: 'Straight-line: annual depreciation = (cost − salvage) ÷ life. Declining-balance (200%): each year depreciate 2 ÷ life of the current book value, never below salvage.',
    explanation: 'Depreciation spreads the cost of a long-lived asset over its useful life. Straight-line charges the same amount every year, while 200% declining-balance charges more in early years when the asset loses value fastest. Enter the year you care about to see the remaining book value then.',
    example: { inputs: { cost: 10000, salvage: 1000, life: 9, method: 'straight', year: 3 }, text: '($10,000 − $1,000) ÷ 9 = $1,000.00 a year, so after 3 years the book value is $7,000.', result: '$1,000.00' },
    faqs: [
      ['What is salvage value?', 'The amount you expect the asset to be worth at the end of its useful life, when you sell or scrap it.'],
      ['Which method should I use?', 'Straight-line suits assets that wear evenly; declining-balance suits vehicles and tech that lose value quickly at first.'],
      ['Can book value go below salvage value?', 'No. Depreciation stops once the book value reaches the salvage value.']
    ],
    related: ['net-worth-calculator', 'solar-savings-calculator'],
    tests: [
      { inputs: { cost: 10000, salvage: 1000, life: 9, method: 'straight', year: 3 }, expect: '$1,000.00' },
      { inputs: { cost: 10000, salvage: 1000, life: 9, method: 'straight', year: 3 }, expect: '$7,000.00' },
      { inputs: { cost: 10000, salvage: 0, life: 5, method: 'declining', year: 1 }, expect: '$4,000.00' },
      { inputs: { cost: 5500, salvage: 500, life: 10, method: 'straight', year: 2 }, expect: '$4,500.00' },
      { inputs: { cost: 1000, salvage: 2000, life: 5, method: 'straight', year: 1 }, error: true }
    ]
  },
  {
    slug: 'stock-average-price-calculator',
    name: 'Stock Average Price Calculator',
    cat: 'L',
    short: 'Find your average cost per share after buying the same stock at two different prices.',
    keywords: 'stock average price calculator, average cost per share, average down calculator',
    inputs: [
      { id: 'shares1', label: 'Shares bought first', type: 'number', default: 10, step: 'any', min: 0 },
      { id: 'price1', label: 'First price per share', type: 'number', default: 100, step: 'any', min: 0, unit: '$' },
      { id: 'shares2', label: 'Shares bought second', type: 'number', default: 10, step: 'any', min: 0 },
      { id: 'price2', label: 'Second price per share', type: 'number', default: 120, step: 'any', min: 0, unit: '$' }
    ],
    compute: function (v) {
      if (![v.shares1, v.price1, v.shares2, v.price2].every(H.isNum)) return H.err('Please enter numbers in every field.');
      if (v.shares1 < 0 || v.shares2 < 0) return H.err('Share counts cannot be negative.');
      if (v.price1 < 0 || v.price2 < 0) return H.err('Prices cannot be negative.');
      const totalShares = v.shares1 + v.shares2;
      if (totalShares <= 0) return H.err('Total shares must be greater than 0.');
      const invested = v.shares1 * v.price1 + v.shares2 * v.price2;
      const average = invested / totalShares;
      return H.ok('Average price per share', H.money(average), [
        ['Average price (more decimals)', '$' + H.fmt(average, 4)],
        ['Total shares', H.fmt(totalShares, 4)],
        ['Total invested', H.money(invested)]
      ], 'Excludes broker fees and taxes, which would raise your true average cost slightly.');
    },
    formula: 'Average price = (shares₁ × price₁ + shares₂ × price₂) ÷ (shares₁ + shares₂).',
    explanation: 'When you buy the same stock twice at different prices, your break-even price is the weighted average, weighted by how many shares you bought each time — not simply the midpoint of the two prices unless the quantities are equal. This is the number to compare against the current price to see if you are in profit.',
    example: { inputs: { shares1: 10, price1: 100, shares2: 10, price2: 120 }, text: '(10 × $100 + 10 × $120) ÷ 20 = $2,200 ÷ 20 = $110.00 per share.', result: '$110.00' },
    faqs: [
      ['Why is the average not halfway between the prices?', 'Because quantities differ. Buying more shares at one price pulls the average toward that price.'],
      ['Does this include trading fees?', 'No. Add fees to the total invested for a true break-even price.'],
      ['Can I average more than two purchases?', 'Combine earlier purchases into one lot using their average price and total shares, then add the new purchase as the second lot.']
    ],
    related: ['net-worth-calculator', 'inflation-calculator'],
    tests: [
      { inputs: { shares1: 10, price1: 100, shares2: 10, price2: 120 }, expect: '$110.00' },
      { inputs: { shares1: 100, price1: 10, shares2: 50, price2: 16 }, expect: '$12.00' },
      { inputs: { shares1: 3, price1: 10.5, shares2: 2, price2: 12 }, expect: '$11.10' },
      { inputs: { shares1: 10, price1: 100, shares2: 0, price2: 120 }, expect: '$100.00' },
      { inputs: { shares1: 0, price1: 100, shares2: 0, price2: 120 }, error: true }
    ]
  }
]);

/* Additional Calculators definitions */

var H = window.H;

window.CALC_DEFS = (window.CALC_DEFS || []).concat([
  {
    slug: 'pay-raise-calculator',
    name: 'Pay Raise Calculator',
    cat: 'M',
    short: 'See your new salary after a raise given as a percentage or a fixed amount.',
    keywords: 'pay raise calculator, salary increase calculator, raise percentage',
    inputs: [
      { id: 'salary', label: 'Current annual salary', type: 'number', default: 50000, step: 'any', min: 0, unit: '$' },
      { id: 'mode', label: 'Raise given as', type: 'select', default: 'percent', options: [['percent', 'Percentage'], ['amount', 'Fixed amount']] },
      { id: 'raisePercent', label: 'Raise percentage', type: 'number', default: 10, step: 'any', unit: '%' },
      { id: 'raiseAmount', label: 'Raise amount per year', type: 'number', default: 3000, step: 'any', unit: '$' }
    ],
    compute: function (v) {
      if (!H.isNum(v.salary)) return H.err('Please enter your current salary.');
      if (v.salary <= 0) return H.err('Current salary must be greater than 0.');
      let increase;
      if (v.mode === 'amount') {
        if (!H.isNum(v.raiseAmount)) return H.err('Please enter the raise amount.');
        increase = v.raiseAmount;
      } else {
        if (!H.isNum(v.raisePercent)) return H.err('Please enter the raise percentage.');
        increase = v.salary * v.raisePercent / 100;
      }
      const newSalary = v.salary + increase;
      if (newSalary < 0) return H.err('That decrease is larger than the salary itself.');
      return H.ok('New annual salary', H.money(newSalary), [
        ['Increase per year', H.money(increase)],
        ['Increase per month', H.money(increase / 12)],
        ['Raise as a percentage', H.pct(increase / v.salary * 100)],
        ['New monthly salary', H.money(newSalary / 12)]
      ], 'Before tax. Take-home pay will rise by less once tax and deductions apply.');
    },
    formula: 'New salary = current salary + raise. For a percentage raise, raise amount = salary × percentage ÷ 100.',
    explanation: 'Enter your current salary and the raise either as a percentage or as a fixed yearly amount. The calculator shows the new annual salary, what the raise is worth each month, and converts between the two ways of describing the same raise so you can compare offers.',
    example: { inputs: { salary: 50000, mode: 'percent', raisePercent: 10 }, text: '10% of $50,000 is $5,000, so the new salary is $55,000.00 a year.', result: '$55,000.00' },
    faqs: [
      ['What is a typical annual raise?', 'It varies by country, industry and performance; many employers budget around 3–5% for standard increases.'],
      ['How do I compare a percentage offer with a fixed amount?', 'Enter each in turn — the percentage row shows what a fixed amount equals on your salary.'],
      ['Does the monthly increase show take-home pay?', 'No, it is the gross increase divided by 12. Tax and pension deductions reduce the amount you actually receive.']
    ],
    related: ['salary-to-hourly-calculator', 'hourly-to-annual-salary-calculator'],
    tests: [
      { inputs: { salary: 50000, mode: 'percent', raisePercent: 10 }, expect: '$55,000.00' },
      { inputs: { salary: 60000, mode: 'amount', raiseAmount: 3000 }, expect: '$63,000.00' },
      { inputs: { salary: 45000, mode: 'percent', raisePercent: 2.5 }, expect: '$46,125.00' },
      { inputs: { salary: 50000, mode: 'percent', raisePercent: 0 }, expect: '$50,000.00' },
      { inputs: { salary: 60000, mode: 'amount', raiseAmount: -70000 }, error: true }
    ]
  },
  {
    slug: 'salary-to-hourly-calculator',
    name: 'Salary to Hourly Calculator',
    cat: 'M',
    short: 'Convert an annual salary into hourly, daily, weekly and monthly pay rates.',
    keywords: 'salary to hourly calculator, annual salary to hourly rate, convert salary',
    inputs: [
      { id: 'annualSalary', label: 'Annual salary', type: 'number', default: 52000, step: 'any', min: 0, unit: '$' },
      { id: 'hoursPerWeek', label: 'Hours per week', type: 'number', default: 40, step: 'any', min: 0 },
      { id: 'weeksPerYear', label: 'Weeks worked per year', type: 'number', default: 52, step: 'any', min: 0 }
    ],
    compute: function (v) {
      if (![v.annualSalary, v.hoursPerWeek, v.weeksPerYear].every(H.isNum)) return H.err('Please enter numbers in every field.');
      if (v.annualSalary < 0) return H.err('Annual salary cannot be negative.');
      if (v.hoursPerWeek <= 0 || v.hoursPerWeek > 168) return H.err('Hours per week must be between 1 and 168.');
      if (v.weeksPerYear <= 0 || v.weeksPerYear > 53) return H.err('Weeks per year must be between 1 and 53.');
      const hourly = v.annualSalary / (v.hoursPerWeek * v.weeksPerYear);
      const weekly = v.annualSalary / v.weeksPerYear;
      return H.ok('Hourly rate', H.money(hourly) + ' / hour', [
        ['Daily rate (5-day week)', H.money(weekly / 5)],
        ['Weekly pay', H.money(weekly)],
        ['Monthly pay (annual ÷ 12)', H.money(v.annualSalary / 12)],
        ['Total hours per year', H.fmt(v.hoursPerWeek * v.weeksPerYear)]
      ], 'Daily rate assumes a 5-day working week. If you take unpaid leave, reduce the weeks per year.');
    },
    formula: 'Hourly rate = annual salary ÷ (hours per week × weeks per year). Weekly = annual ÷ weeks; monthly = annual ÷ 12.',
    explanation: 'Dividing a salary by the hours actually worked turns it into an hourly rate you can compare with hourly-paid jobs or freelance rates. Adjust the weeks per year if you take unpaid time off, because fewer working weeks make each hour worth more.',
    example: { inputs: { annualSalary: 52000, hoursPerWeek: 40, weeksPerYear: 52 }, text: '$52,000 ÷ (40 × 52) = $52,000 ÷ 2,080 hours = $25.00 per hour.', result: '$25.00' },
    faqs: [
      ['Should I use 52 weeks or fewer?', 'Use 52 if your salary covers paid holidays. Use fewer weeks to see your rate per week actually worked.'],
      ['Why is monthly pay not weekly × 4?', 'Months average about 4.33 weeks, so monthly pay is annual salary divided by 12.'],
      ['Does this include overtime or bonuses?', 'No. Add expected overtime and bonuses to the salary first for a fuller picture.']
    ],
    related: ['hourly-to-annual-salary-calculator', 'pay-raise-calculator'],
    tests: [
      { inputs: { annualSalary: 52000, hoursPerWeek: 40, weeksPerYear: 52 }, expect: '$25.00' },
      { inputs: { annualSalary: 60000, hoursPerWeek: 40, weeksPerYear: 50 }, expect: '$30.00' },
      { inputs: { annualSalary: 45000, hoursPerWeek: 37.5, weeksPerYear: 52 }, expect: '$23.08' },
      { inputs: { annualSalary: 0, hoursPerWeek: 40, weeksPerYear: 52 }, expect: '$0.00' },
      { inputs: { annualSalary: 52000, hoursPerWeek: 0, weeksPerYear: 52 }, error: true }
    ]
  },
  {
    slug: 'hourly-to-annual-salary-calculator',
    name: 'Hourly to Annual Salary Calculator',
    cat: 'M',
    short: 'Convert an hourly wage into weekly, monthly and annual salary equivalents.',
    keywords: 'hourly to salary calculator, hourly wage to annual, convert hourly pay',
    inputs: [
      { id: 'hourlyRate', label: 'Hourly rate', type: 'number', default: 25, step: 'any', min: 0, unit: '$' },
      { id: 'hoursPerWeek', label: 'Hours per week', type: 'number', default: 40, step: 'any', min: 0 },
      { id: 'weeksPerYear', label: 'Weeks worked per year', type: 'number', default: 52, step: 'any', min: 0 }
    ],
    compute: function (v) {
      if (![v.hourlyRate, v.hoursPerWeek, v.weeksPerYear].every(H.isNum)) return H.err('Please enter numbers in every field.');
      if (v.hourlyRate < 0) return H.err('Hourly rate cannot be negative.');
      if (v.hoursPerWeek <= 0 || v.hoursPerWeek > 168) return H.err('Hours per week must be between 1 and 168.');
      if (v.weeksPerYear <= 0 || v.weeksPerYear > 53) return H.err('Weeks per year must be between 1 and 53.');
      const weekly = v.hourlyRate * v.hoursPerWeek;
      const annual = weekly * v.weeksPerYear;
      return H.ok('Annual salary equivalent', H.money(annual), [
        ['Weekly pay', H.money(weekly)],
        ['Monthly pay (annual ÷ 12)', H.money(annual / 12)],
        ['Total hours per year', H.fmt(v.hoursPerWeek * v.weeksPerYear)]
      ], 'Before tax, and assumes the same hours every working week with no overtime premium.');
    },
    formula: 'Annual salary = hourly rate × hours per week × weeks per year. Monthly = annual ÷ 12.',
    explanation: 'Multiplying an hourly wage by weekly hours and working weeks gives the equivalent annual salary, which makes it easy to compare an hourly job offer with a salaried one. Remember that salaried roles often include paid holidays and benefits that hourly work may not.',
    example: { inputs: { hourlyRate: 25, hoursPerWeek: 40, weeksPerYear: 52 }, text: '$25 × 40 hours × 52 weeks = $52,000.00 a year.', result: '$52,000.00' },
    faqs: [
      ['What weeks-per-year value should I use?', '52 for year-round work with paid holidays; subtract unpaid weeks off for a realistic annual total.'],
      ['Is monthly pay just weekly pay times 4?', 'No — there are about 4.33 weeks in an average month, so monthly pay is the annual figure divided by 12.'],
      ['How does overtime change this?', 'Overtime at a higher rate adds extra; this calculator assumes all hours pay the same rate.']
    ],
    related: ['salary-to-hourly-calculator', 'pay-raise-calculator'],
    tests: [
      { inputs: { hourlyRate: 25, hoursPerWeek: 40, weeksPerYear: 52 }, expect: '$52,000.00' },
      { inputs: { hourlyRate: 15.5, hoursPerWeek: 20, weeksPerYear: 50 }, expect: '$15,500.00' },
      { inputs: { hourlyRate: 30, hoursPerWeek: 37.5, weeksPerYear: 52 }, expect: '$58,500.00' },
      { inputs: { hourlyRate: 0, hoursPerWeek: 40, weeksPerYear: 52 }, expect: '$0.00' },
      { inputs: { hourlyRate: -25, hoursPerWeek: 40, weeksPerYear: 52 }, error: true }
    ]
  },
  {
    slug: 'cagr-calculator',
    name: 'CAGR Calculator',
    cat: 'M',
    short: 'Find the compound annual growth rate between a starting and ending value over years.',
    keywords: 'CAGR calculator, compound annual growth rate, investment growth rate',
    inputs: [
      { id: 'beginning', label: 'Beginning value', type: 'number', default: 100, step: 'any', min: 0, unit: '$' },
      { id: 'ending', label: 'Ending value', type: 'number', default: 200, step: 'any', min: 0, unit: '$' },
      { id: 'years', label: 'Years', type: 'number', default: 5, step: 'any', min: 0 }
    ],
    compute: function (v) {
      if (![v.beginning, v.ending, v.years].every(H.isNum)) return H.err('Please enter numbers in every field.');
      if (v.beginning <= 0) return H.err('Beginning value must be greater than 0.');
      if (v.ending < 0) return H.err('Ending value cannot be negative.');
      if (v.years <= 0) return H.err('Years must be greater than 0.');
      const ratio = v.ending / v.beginning;
      const cagr = (Math.pow(ratio, 1 / v.years) - 1) * 100;
      return H.ok('CAGR', H.pct(cagr), [
        ['Total growth over the period', H.pct((ratio - 1) * 100)],
        ['Growth multiple (ending ÷ beginning)', H.fmt(ratio, 4) + '×'],
        ['Change in value', H.money(v.ending - v.beginning)]
      ], 'CAGR smooths growth into one steady yearly rate; actual year-by-year growth usually varies.');
    },
    formula: 'CAGR = (ending value ÷ beginning value)^(1 ÷ years) − 1, shown as a percentage.',
    explanation: 'CAGR answers the question: what steady yearly growth rate would take the beginning value to the ending value in the given time? It is the fairest way to compare investments or revenue growth over different periods, because it accounts for compounding instead of simply dividing total growth by years.',
    example: { inputs: { beginning: 100, ending: 200, years: 5 }, text: 'Doubling in 5 years needs (200 ÷ 100)^(1÷5) − 1 ≈ 14.87% growth per year.', result: '14.87%' },
    faqs: [
      ['Why is CAGR lower than total growth divided by years?', 'Because growth compounds. Doubling in 5 years is 100% total, but a steady 14.87% a year already compounds to a double.'],
      ['Can CAGR be negative?', 'Yes, if the ending value is below the beginning value, CAGR is a negative yearly rate.'],
      ['Does CAGR show volatility?', 'No. Two investments can share a CAGR while one swings wildly and the other grows smoothly.']
    ],
    related: ['dividend-yield-calculator', 'percentage-points-calculator'],
    tests: [
      { inputs: { beginning: 100, ending: 200, years: 5 }, expect: '14.87%' },
      { inputs: { beginning: 250, ending: 375, years: 3 }, expect: '14.47%' },
      { inputs: { beginning: 1000, ending: 1000, years: 10 }, expect: '0%' },
      { inputs: { beginning: 100, ending: 50, years: 2 }, expect: '-29.29%' },
      { inputs: { beginning: 0, ending: 200, years: 5 }, error: true }
    ]
  },
  {
    slug: 'dividend-yield-calculator',
    name: 'Dividend Yield Calculator',
    cat: 'M',
    short: 'Calculate dividend yield from annual dividend and share price, plus your yearly income.',
    keywords: 'dividend yield calculator, dividend income calculator, yield percent',
    inputs: [
      { id: 'dividendPerShare', label: 'Annual dividend per share', type: 'number', default: 2, step: 'any', min: 0, unit: '$' },
      { id: 'sharePrice', label: 'Share price', type: 'number', default: 50, step: 'any', min: 0, unit: '$' },
      { id: 'shares', label: 'Shares owned (optional)', type: 'number', default: 100, step: 'any', min: 0, required: false }
    ],
    compute: function (v) {
      if (!H.isNum(v.dividendPerShare) || !H.isNum(v.sharePrice)) return H.err('Please enter the dividend per share and the share price.');
      if (v.dividendPerShare < 0) return H.err('Dividend per share cannot be negative.');
      if (v.sharePrice <= 0) return H.err('Share price must be greater than 0.');
      const shares = H.isNum(v.shares) ? v.shares : 0;
      if (shares < 0) return H.err('Shares owned cannot be negative.');
      const yieldPct = v.dividendPerShare / v.sharePrice * 100;
      const annualIncome = v.dividendPerShare * shares;
      return H.ok('Dividend yield', H.pct(yieldPct), [
        ['Annual dividend income', shares > 0 ? H.money(annualIncome) : 'Enter shares owned to see this'],
        ['Quarterly dividend income', shares > 0 ? H.money(annualIncome / 4) : '—'],
        ['Value of holding', shares > 0 ? H.money(shares * v.sharePrice) : '—']
      ], 'Yield uses the current price and the stated annual dividend; dividends can be raised, cut or suspended.');
    },
    formula: 'Dividend yield = annual dividend per share ÷ share price × 100. Annual income = dividend per share × shares owned.',
    explanation: 'Dividend yield expresses the yearly dividend as a percentage of the price you pay for the share, letting you compare income stocks with each other and with savings rates. Add your share count to see the actual yearly and quarterly income that yield produces for you.',
    example: { inputs: { dividendPerShare: 2, sharePrice: 50, shares: 100 }, text: '$2 ÷ $50 = 4% yield, and 100 shares pay $200.00 a year in dividends.', result: '4%' },
    faqs: [
      ['Why does yield rise when the price falls?', 'The dividend stays the same while the price drops, so the same income is a larger percentage of a smaller price.'],
      ['Is a very high yield always good?', 'Not necessarily. An unusually high yield can signal the market expects a dividend cut.'],
      ['Are dividends guaranteed?', 'No. Companies can reduce or stop dividends, so past payments do not promise future ones.']
    ],
    related: ['cagr-calculator', 'percentage-points-calculator'],
    tests: [
      { inputs: { dividendPerShare: 2, sharePrice: 50, shares: 100 }, expect: '4%' },
      { inputs: { dividendPerShare: 2, sharePrice: 50, shares: 100 }, expect: '$200.00' },
      { inputs: { dividendPerShare: 0.84, sharePrice: 28, shares: 250 }, expect: '3%' },
      { inputs: { dividendPerShare: 0, sharePrice: 50, shares: 100 }, expect: '0%' },
      { inputs: { dividendPerShare: 2, sharePrice: 0, shares: 100 }, error: true }
    ]
  },
  {
    slug: 'percentage-points-calculator',
    name: 'Percentage Points Calculator',
    cat: 'M',
    short: 'Measure a change in percentage points and see how it differs from percent change.',
    keywords: 'percentage points calculator, percentage point change, pp vs percent',
    inputs: [
      { id: 'from', label: 'From', type: 'number', default: 20, step: 'any', unit: '%' },
      { id: 'to', label: 'To', type: 'number', default: 25, step: 'any', unit: '%' }
    ],
    compute: function (v) {
      if (!H.isNum(v.from) || !H.isNum(v.to)) return H.err('Please enter both percentages.');
      const change = v.to - v.from;
      const relative = v.from === 0 ? 'undefined (starting from 0%)' : H.pct(change / v.from * 100);
      const sign = change > 0 ? '+' : '';
      return H.ok('Change', sign + H.fmt(change) + ' percentage points', [
        ['From', H.pct(v.from)],
        ['To', H.pct(v.to)],
        ['Relative change', relative]
      ], '');
    },
    formula: 'Percentage-point change = new percentage − old percentage. Relative change = (new − old) ÷ old × 100.',
    explanation: 'A move from 20% to 25% is a rise of 5 percentage points, but a 25% relative increase — the two numbers describe the same change in different ways. Percentage points are the simple arithmetic difference between two percentages, which is why interest-rate and polling changes are usually reported this way to avoid confusion.',
    example: { inputs: { from: 20, to: 25 }, text: '25% − 20% = +5 percentage points, which is a 25% relative increase on the starting 20%.', result: '+5 percentage points' },
    faqs: [
      ['What is the difference between percent and percentage points?', 'Percent is relative to a starting value; percentage points are the plain difference between two percentages. Going from 20% to 25% is +5 points but +25 percent.'],
      ['Why do news reports use percentage points for interest rates?', 'A rate rising from 4% to 5% is 1 percentage point, which is clearer than saying it rose 25%.'],
      ['Can the relative change be undefined?', 'Yes, when the starting percentage is 0, because relative change divides by the starting value.']
    ],
    related: ['ratio-to-percentage-calculator', 'cagr-calculator'],
    tests: [
      { inputs: { from: 20, to: 25 }, expect: '+5 percentage points' },
      { inputs: { from: 12.5, to: 15 }, expect: '+2.5 percentage points' },
      { inputs: { from: 50, to: 40 }, expect: '-10 percentage points' },
      { inputs: { from: 10, to: 10 }, expect: '0 percentage points' },
      { inputs: { from: 0, to: 5 }, expect: 'undefined' }
    ]
  },
  {
    slug: 'ratio-to-percentage-calculator',
    name: 'Ratio to Percentage Calculator',
    cat: 'M',
    short: 'Convert a ratio a:b into the percentage and decimal share of each part of the total.',
    keywords: 'ratio to percentage calculator, ratio percent, a:b percentage',
    inputs: [
      { id: 'a', label: 'First part (a)', type: 'number', default: 1, step: 'any', min: 0 },
      { id: 'b', label: 'Second part (b)', type: 'number', default: 3, step: 'any', min: 0 }
    ],
    compute: function (v) {
      if (!H.isNum(v.a) || !H.isNum(v.b)) return H.err('Please enter both parts of the ratio.');
      if (v.a < 0 || v.b < 0) return H.err('Ratio parts cannot be negative.');
      const total = v.a + v.b;
      if (total <= 0) return H.err('At least one part of the ratio must be greater than 0.');
      const aPct = v.a / total * 100;
      const bPct = v.b / total * 100;
      let simplified = H.fmt(v.a, 4) + ' : ' + H.fmt(v.b, 4);
      if (Number.isInteger(v.a) && Number.isInteger(v.b) && v.a > 0 && v.b > 0) {
        const g = H.gcd(v.a, v.b) || 1;
        simplified = (v.a / g) + ' : ' + (v.b / g);
      }
      return H.ok('First part share', H.pct(aPct), [
        ['Second part share', H.pct(bPct)],
        ['First part as a decimal', H.fmt(v.a / total, 4)],
        ['Second part as a decimal', H.fmt(v.b / total, 4)],
        ['Simplified ratio', simplified]
      ], '');
    },
    formula: 'First part percentage = a ÷ (a + b) × 100. Second part percentage = b ÷ (a + b) × 100.',
    explanation: 'A ratio like 1:3 splits a whole into 4 equal parts, so the first side is 1 of 4, or 25%, and the second is 75%. This conversion is handy for recipes, mixtures and splitting costs or profits in a given proportion.',
    example: { inputs: { a: 1, b: 3 }, text: '1 : 3 has 4 parts in total, so the first part is 1 ÷ 4 = 25% and the second is 75%.', result: '25%' },
    faqs: [
      ['Why do the two percentages add to 100%?', 'Together the two parts make the whole, so their shares of the total must sum to 100%.'],
      ['Can I use decimals in the ratio?', 'Yes, values like 1.5 : 2.5 work and give 37.5% and 62.5%.'],
      ['How do I split an amount by this ratio?', 'Multiply the amount by each decimal share shown in the results.']
    ],
    related: ['percentage-points-calculator', 'fence-calculator'],
    tests: [
      { inputs: { a: 1, b: 3 }, expect: '25%' },
      { inputs: { a: 3, b: 2 }, expect: '60%' },
      { inputs: { a: 1.5, b: 2.5 }, expect: '37.5%' },
      { inputs: { a: 0, b: 5 }, expect: '0%' },
      { inputs: { a: 0, b: 0 }, error: true }
    ]
  },
  {
    slug: 'fence-calculator',
    name: 'Fence Calculator',
    cat: 'M',
    short: 'Work out how many fence posts and panels you need for a run, and the panel cost.',
    keywords: 'fence calculator, fence posts needed, fence panels calculator, fencing cost',
    inputs: [
      { id: 'length', label: 'Fence length', type: 'number', default: 20, step: 'any', min: 0, unit: 'm' },
      { id: 'postSpacing', label: 'Post spacing', type: 'number', default: 2.5, step: 'any', min: 0, unit: 'm' },
      { id: 'panelLength', label: 'Panel length', type: 'number', default: 2.5, step: 'any', min: 0, unit: 'm' },
      { id: 'pricePerPanel', label: 'Price per panel (optional)', type: 'number', default: 50, step: 'any', min: 0, unit: '$', required: false }
    ],
    compute: function (v) {
      if (![v.length, v.postSpacing, v.panelLength].every(H.isNum)) return H.err('Please enter the fence length, post spacing and panel length.');
      if (v.length <= 0) return H.err('Fence length must be greater than 0.');
      if (v.postSpacing <= 0) return H.err('Post spacing must be greater than 0.');
      if (v.panelLength <= 0) return H.err('Panel length must be greater than 0.');
      const price = H.isNum(v.pricePerPanel) ? v.pricePerPanel : 0;
      if (price < 0) return H.err('Price per panel cannot be negative.');
      const sections = Math.ceil(v.length / v.postSpacing - 1e-9);
      const posts = sections + 1;
      const panels = Math.ceil(v.length / v.panelLength - 1e-9);
      return H.ok('Panels needed', H.fmt(panels, 0) + ' panels', [
        ['Posts needed', H.fmt(posts, 0) + ' posts'],
        ['Sections between posts', H.fmt(sections, 0)],
        ['Actual post spacing', H.fmt(v.length / sections) + ' m'],
        ['Panel cost', price > 0 ? H.money(panels * price) : 'Enter a panel price to see this']
      ], 'Estimate for a straight run with a post at each end. Corners, gates, slopes and spare panels need extra materials.');
    },
    formula: 'Sections = length ÷ post spacing, rounded up. Posts = sections + 1. Panels = length ÷ panel length, rounded up.',
    explanation: 'A straight fence needs one more post than the number of sections between them, because both ends need a post. Panels are rounded up since you cannot buy part of a panel, and the actual spacing row shows the even spacing that results from fitting whole sections into your run.',
    example: { inputs: { length: 20, postSpacing: 2.5, panelLength: 2.5, pricePerPanel: 50 }, text: '20 m ÷ 2.5 m = 8 sections, so 9 posts and 8 panels; at $50 each the panels cost $400.00.', result: '8 panels' },
    faqs: [
      ['Why one more post than sections?', 'Each section sits between two posts and neighbouring sections share a post, so a run of 8 sections needs 9 posts.'],
      ['What about corners and gates?', 'Corners need a post at the turn and gates need their own posts, so add those on top of this straight-run estimate.'],
      ['Should I buy spare panels?', 'One spare is wise in case a panel is damaged or a cut goes wrong.']
    ],
    related: ['gravel-calculator', 'mulch-calculator'],
    tests: [
      { inputs: { length: 20, postSpacing: 2.5, panelLength: 2.5, pricePerPanel: 50 }, expect: '8 panels' },
      { inputs: { length: 20, postSpacing: 2.5, panelLength: 2.5, pricePerPanel: 50 }, expect: '9 posts' },
      { inputs: { length: 10, postSpacing: 3, panelLength: 2 }, expect: '5 posts' },
      { inputs: { length: 12.5, postSpacing: 2.5, panelLength: 2.5 }, expect: '5 panels' },
      { inputs: { length: 20, postSpacing: 0, panelLength: 2.5 }, error: true }
    ]
  },
  {
    slug: 'gravel-calculator',
    name: 'Gravel Calculator',
    cat: 'M',
    short: 'Estimate gravel volume and weight in tonnes for an area and depth, plus bag count.',
    keywords: 'gravel calculator, gravel tonnes calculator, gravel volume, aggregate calculator',
    inputs: [
      { id: 'length', label: 'Length', type: 'number', default: 5, step: 'any', min: 0, unit: 'm' },
      { id: 'width', label: 'Width', type: 'number', default: 4, step: 'any', min: 0, unit: 'm' },
      { id: 'depth', label: 'Depth', type: 'number', default: 10, step: 'any', min: 0, unit: 'cm' },
      { id: 'density', label: 'Gravel density', type: 'number', default: 1.6, step: 'any', min: 0, unit: 't/m³', help: 'Typical gravel is about 1.5–1.7 t/m³.' }
    ],
    compute: function (v) {
      if (![v.length, v.width, v.depth, v.density].every(H.isNum)) return H.err('Please enter numbers in every field.');
      if (v.length <= 0 || v.width <= 0) return H.err('Length and width must be greater than 0.');
      if (v.depth <= 0) return H.err('Depth must be greater than 0 cm.');
      if (v.density <= 0) return H.err('Density must be greater than 0.');
      const volume = v.length * v.width * (v.depth / 100);
      const weight = volume * v.density;
      const bags = Math.ceil(weight * 1000 / 25 - 1e-9);
      return H.ok('Gravel needed', H.fmt(weight) + ' tonnes', [
        ['Volume', H.fmt(volume, 4) + ' m³'],
        ['Weight in kilograms', H.fmt(weight * 1000, 0) + ' kg'],
        ['Approximate 25 kg bags', H.fmt(bags, 0) + ' bags (approximate)']
      ], 'Estimate only: actual density varies by stone type and moisture, and gravel compacts after laying, so ordering a little extra is common.');
    },
    formula: 'Volume (m³) = length × width × depth in metres. Weight (tonnes) = volume × density (t/m³). Bags assume 25 kg per bag.',
    explanation: 'Gravel is usually sold by weight, so first work out the volume of the layer you want, then convert with the density of the stone. A 10 cm layer over 20 square metres is 2 cubic metres, which at a typical density of 1.6 tonnes per cubic metre weighs about 3.2 tonnes.',
    example: { inputs: { length: 5, width: 4, depth: 10, density: 1.6 }, text: '5 × 4 × 0.10 m = 2 m³; 2 × 1.6 t/m³ = 3.2 tonnes of gravel.', result: '3.2 tonnes' },
    faqs: [
      ['What density should I use?', 'Most decorative gravels are around 1.5–1.7 t/m³. Your supplier product page usually lists the exact figure.'],
      ['How deep should gravel be?', 'About 5 cm for paths and 10 cm or more for driveways, over a compacted base.'],
      ['Why order extra?', 'Compaction, uneven ground and spillage mean the laid layer often needs 5–10% more than the neat calculation.']
    ],
    related: ['mulch-calculator', 'fence-calculator'],
    tests: [
      { inputs: { length: 5, width: 4, depth: 10, density: 1.6 }, expect: '3.2 tonnes' },
      { inputs: { length: 2, width: 2, depth: 5, density: 1.6 }, expect: '0.32 tonnes' },
      { inputs: { length: 3.5, width: 2, depth: 7.5, density: 1.6 }, expect: '0.84 tonnes' },
      { inputs: { length: 5, width: 4, depth: 10, density: 1.6 }, expect: '128 bags' },
      { inputs: { length: 5, width: 4, depth: 0, density: 1.6 }, error: true }
    ]
  },
  {
    slug: 'mulch-calculator',
    name: 'Mulch Calculator',
    cat: 'M',
    short: 'Work out mulch volume and how many bags you need for a bed at a chosen depth.',
    keywords: 'mulch calculator, mulch bags needed, mulch volume calculator',
    inputs: [
      { id: 'length', label: 'Bed length', type: 'number', default: 5, step: 'any', min: 0, unit: 'm' },
      { id: 'width', label: 'Bed width', type: 'number', default: 4, step: 'any', min: 0, unit: 'm' },
      { id: 'depth', label: 'Mulch depth', type: 'number', default: 10, step: 'any', min: 0, unit: 'cm' },
      { id: 'bagVolume', label: 'Bag volume', type: 'number', default: 50, step: 'any', min: 0, unit: 'L', help: 'Common mulch bags are 50 litres.' }
    ],
    compute: function (v) {
      if (![v.length, v.width, v.depth, v.bagVolume].every(H.isNum)) return H.err('Please enter numbers in every field.');
      if (v.length <= 0 || v.width <= 0) return H.err('Length and width must be greater than 0.');
      if (v.depth <= 0) return H.err('Depth must be greater than 0 cm.');
      if (v.bagVolume <= 0) return H.err('Bag volume must be greater than 0 litres.');
      const volumeM3 = v.length * v.width * (v.depth / 100);
      const volumeL = volumeM3 * 1000;
      const bags = Math.ceil(volumeL / v.bagVolume - 1e-9);
      return H.ok('Bags needed', H.fmt(bags, 0) + ' bags', [
        ['Mulch volume', H.fmt(volumeM3, 4) + ' m³'],
        ['Mulch volume in litres', H.fmt(volumeL, 0) + ' L'],
        ['Bed area', H.fmt(v.length * v.width) + ' m²']
      ], 'Estimate only: mulch settles and compresses, so a slightly deeper layer or a spare bag is often worthwhile.');
    },
    formula: 'Volume (m³) = length × width × depth in metres. Litres = m³ × 1000. Bags = litres ÷ bag volume, rounded up.',
    explanation: 'Mulch is sold by volume, so the key figure is area times depth. A 5 m by 4 m bed at 10 cm deep needs 2 cubic metres — that is 2,000 litres, or forty standard 50-litre bags, which is why bulk delivery often beats bags for large beds.',
    example: { inputs: { length: 5, width: 4, depth: 10, bagVolume: 50 }, text: '5 × 4 × 0.10 m = 2 m³ = 2,000 L; 2,000 ÷ 50 = 40 bags.', result: '40 bags' },
    faqs: [
      ['How deep should mulch be?', 'Typically 5–10 cm: enough to suppress weeds and hold moisture, but keep it away from plant stems.'],
      ['Bags or bulk delivery?', 'Bags suit small beds; beyond about 1 m³, bulk bags or loose delivery are usually cheaper per litre.'],
      ['Why round bags up?', 'You cannot buy part of a bag, and mulch compresses after spreading, so rounding up avoids running short.']
    ],
    related: ['gravel-calculator', 'fence-calculator'],
    tests: [
      { inputs: { length: 5, width: 4, depth: 10, bagVolume: 50 }, expect: '40 bags' },
      { inputs: { length: 3, width: 2, depth: 5, bagVolume: 50 }, expect: '6 bags' },
      { inputs: { length: 2.5, width: 2, depth: 7.5, bagVolume: 50 }, expect: '8 bags' },
      { inputs: { length: 5, width: 4, depth: 10, bagVolume: 50 }, expect: '2,000 L' },
      { inputs: { length: 5, width: 4, depth: 10, bagVolume: 0 }, error: true }
    ]
  }
]);

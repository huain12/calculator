/* Finance Calculators definitions */

var H = window.H;
function opt(v) { return H.isNum(v) ? v : 0; }
function monthlyPayment(principal, annualRatePct, months) {
  var i = annualRatePct / 100 / 12;
  if (i === 0) return principal / months;
  return principal * i / (1 - Math.pow(1 + i, -months));
}
window.CALC_DEFS = (window.CALC_DEFS || []).concat([
{
  slug: 'compound-interest-calculator', name: 'Compound Interest Calculator', cat: 'B',
  short: 'See how savings grow with compound interest and monthly contributions.',
  keywords: 'compound interest calculator, compound growth, interest on interest',
  inputs: [
    { id:'principal', label:'Starting amount', type:'number', default:1000, min:0, step:'any', unit:'$' },
    { id:'rate', label:'Annual interest rate', type:'number', default:10, min:0, step:'any', unit:'%' },
    { id:'years', label:'Years', type:'number', default:2, min:0, step:'any' },
    { id:'freq', label:'Compounding frequency', type:'select', default:'1', options:[['1','Annually'],['2','Semi-annually'],['4','Quarterly'],['12','Monthly'],['365','Daily']] },
    { id:'monthly', label:'Monthly contribution (optional)', type:'number', default:0, min:0, step:'any', unit:'$', required:false }
  ],
  compute: function (v) {
    var monthly = opt(v.monthly);
    if (!H.isNum(v.principal) || !H.isNum(v.rate) || !H.isNum(v.years)) return H.err('Please enter the starting amount, rate and years.');
    if (v.principal < 0 || v.rate < 0 || v.years < 0 || monthly < 0) return H.err('Amounts, rate and years cannot be negative.');
    var n = Number(v.freq) || 1;
    var r = v.rate / 100;
    var months = Math.round(v.years * 12);
    var em = Math.pow(1 + r / n, n / 12) - 1;
    var fv = v.principal * Math.pow(1 + em, months);
    if (monthly > 0) fv += em === 0 ? monthly * months : monthly * (Math.pow(1 + em, months) - 1) / em;
    var contributed = v.principal + monthly * months;
    var ear = (Math.pow(1 + r / n, n) - 1) * 100;
    return H.ok('Future value', H.money(fv), [
      ['Total you put in', H.money(contributed)],
      ['Interest earned', H.money(fv - contributed)],
      ['Effective annual rate', H.pct(ear)]
    ], 'Estimate only. Actual returns vary and are not guaranteed.');
  },
  formula: 'Future value = P × (1 + r/n)^(n×t), plus monthly contributions grown at the equivalent monthly rate. P is the starting amount, r the annual rate as a decimal, n the number of compounding periods per year and t the years.',
  explanation: 'Compound interest pays interest on your interest as well as on your original money, so growth speeds up over time. More frequent compounding and regular monthly contributions both raise the final amount. Starting earlier usually matters more than contributing a little extra later.',
  example: { inputs:{principal:1000,rate:10,years:2,freq:'1',monthly:0}, text:'$1,000 at 10% compounded annually for 2 years: 1000 × 1.10² = $1,210.00.', result:'$1,210.00' },
  faqs: [
    ['What does compounding frequency change?','Compounding more often credits interest sooner, so the effective annual rate is slightly higher than the stated rate. The difference is small at low rates but grows with the rate.'],
    ['Does this include taxes or fees?','No. It shows growth before any tax, account fees or inflation, so your real spending power will be lower.']
  ],
  related: ['simple-interest-calculator','investment-calculator','savings-calculator'],
  tests: [
    { inputs:{principal:1000,rate:10,years:2,freq:'1',monthly:0}, expect:'$1,210.00' },
    { inputs:{principal:500,rate:4.5,years:1,freq:'1',monthly:0}, expect:'$522.50' },
    { inputs:{principal:1000,rate:0,years:5,freq:'12',monthly:100}, expect:'$7,000.00' },
    { inputs:{principal:-100,rate:5,years:2,freq:'1',monthly:0}, error:true }
  ]
},
{
  slug: 'simple-interest-calculator', name: 'Simple Interest Calculator', cat: 'B',
  short: 'Calculate simple interest on a principal over time at a fixed rate.',
  keywords: 'simple interest calculator, interest formula, principal rate time',
  inputs: [
    { id:'principal', label:'Principal', type:'number', default:1000, min:0, step:'any', unit:'$' },
    { id:'rate', label:'Annual interest rate', type:'number', default:5, min:0, step:'any', unit:'%' },
    { id:'years', label:'Time', type:'number', default:2, min:0, step:'any', unit:'years' }
  ],
  compute: function (v) {
    if (!H.isNum(v.principal) || !H.isNum(v.rate) || !H.isNum(v.years)) return H.err('Please enter principal, rate and time.');
    if (v.principal < 0 || v.rate < 0 || v.years < 0) return H.err('Principal, rate and time cannot be negative.');
    var interest = v.principal * v.rate / 100 * v.years;
    return H.ok('Interest earned', H.money(interest), [
      ['Principal', H.money(v.principal)],
      ['Total amount', H.money(v.principal + interest)],
      ['Interest per year', H.money(v.principal * v.rate / 100)]
    ], '');
  },
  formula: 'Simple interest = Principal × Rate × Time, with the rate as a decimal and time in years.',
  explanation: 'Simple interest is worked out only on the original principal, never on interest already earned. It is common for short-term loans and some savings products. Because interest does not build on itself, growth is a straight line rather than a curve.',
  example: { inputs:{principal:1000,rate:5,years:2}, text:'$1,000 at 5% for 2 years: 1000 × 0.05 × 2 = $100.00 interest.', result:'$100.00' },
  faqs: [
    ['How is simple interest different from compound interest?','Simple interest ignores past interest, while compound interest earns interest on the growing balance. Over long periods compounding produces noticeably more.'],
    ['Can I enter months instead of years?','Yes — enter a fraction of a year, so 6 months is 0.5 and 18 months is 1.5.']
  ],
  related: ['compound-interest-calculator','loan-calculator','savings-calculator'],
  tests: [
    { inputs:{principal:1000,rate:5,years:2}, expect:'$100.00' },
    { inputs:{principal:2500,rate:3.5,years:1.5}, expect:'$131.25' },
    { inputs:{principal:1000,rate:0,years:5}, expect:'$0.00' },
    { inputs:{principal:1000,rate:-5,years:2}, error:true }
  ]
},
{
  slug: 'loan-calculator', name: 'Loan Calculator', cat: 'B',
  short: 'Work out monthly loan payments, total interest and total cost.',
  keywords: 'loan calculator, monthly payment, loan repayment, amortization',
  inputs: [
    { id:'amount', label:'Loan amount', type:'number', default:10000, min:0, step:'any', unit:'$' },
    { id:'rate', label:'Annual interest rate', type:'number', default:5, min:0, step:'any', unit:'%' },
    { id:'years', label:'Loan term', type:'number', default:5, min:0, step:'any', unit:'years' }
  ],
  compute: function (v) {
    if (!H.isNum(v.amount) || !H.isNum(v.rate) || !H.isNum(v.years)) return H.err('Please enter the loan amount, rate and term.');
    if (v.amount < 0 || v.rate < 0) return H.err('Loan amount and rate cannot be negative.');
    var months = Math.round(v.years * 12);
    if (months <= 0) return H.err('Loan term must be at least one month.');
    var pay = monthlyPayment(v.amount, v.rate, months);
    var total = pay * months;
    return H.ok('Monthly payment', H.money(pay), [
      ['Number of payments', H.fmt(months, 0)],
      ['Total interest', H.money(total - v.amount)],
      ['Total cost of loan', H.money(total)]
    ], 'Estimate only. Fees, insurance and lender charges are not included.');
  },
  formula: 'Monthly payment = P × i ÷ (1 − (1 + i)^−n), where i is the monthly rate (annual rate ÷ 12) and n is the number of monthly payments. At 0% the payment is simply P ÷ n.',
  explanation: 'This uses the standard amortisation formula, where each fixed monthly payment covers that month\'s interest first and reduces the balance with the rest. A longer term lowers the monthly payment but increases the total interest paid. A lower rate reduces both.',
  example: { inputs:{amount:10000,rate:5,years:5}, text:'$10,000 at 5% over 5 years (60 payments) costs $188.71 per month.', result:'$188.71' },
  faqs: [
    ['Why is most early interest, not principal?','Interest is charged on the outstanding balance, which is largest at the start, so early payments are mostly interest and later ones mostly principal.'],
    ['What happens at 0% interest?','The payment is just the amount divided by the number of months, with no interest added.']
  ],
  related: ['emi-calculator','mortgage-calculator','compound-interest-calculator'],
  tests: [
    { inputs:{amount:10000,rate:5,years:5}, expect:'$188.71' },
    { inputs:{amount:5000,rate:4.5,years:3}, expect:'$148.73' },
    { inputs:{amount:1200,rate:0,years:1}, expect:'$100.00' },
    { inputs:{amount:10000,rate:5,years:0}, error:true }
  ]
},
{
  slug: 'emi-calculator', name: 'EMI Calculator', cat: 'B',
  short: 'Calculate your Equated Monthly Instalment for any loan tenure.',
  keywords: 'emi calculator, equated monthly instalment, loan emi',
  inputs: [
    { id:'principal', label:'Principal amount', type:'number', default:100000, min:0, step:'any', unit:'$' },
    { id:'rate', label:'Annual interest rate', type:'number', default:10, min:0, step:'any', unit:'%' },
    { id:'months', label:'Tenure', type:'number', default:12, min:1, step:'any', unit:'months' }
  ],
  compute: function (v) {
    if (!H.isNum(v.principal) || !H.isNum(v.rate) || !H.isNum(v.months)) return H.err('Please enter principal, rate and tenure.');
    if (v.principal < 0 || v.rate < 0) return H.err('Principal and rate cannot be negative.');
    var months = Math.round(v.months);
    if (months <= 0) return H.err('Tenure must be at least 1 month.');
    var emi = monthlyPayment(v.principal, v.rate, months);
    var total = emi * months;
    return H.ok('Monthly EMI', H.money(emi), [
      ['Total interest', H.money(total - v.principal)],
      ['Total payable', H.money(total)],
      ['Tenure', H.fmt(months, 0) + ' months']
    ], 'Estimate only. Processing fees and other lender charges are not included.');
  },
  formula: 'EMI = P × i × (1 + i)^n ÷ ((1 + i)^n − 1), where i is the monthly rate and n the tenure in months.',
  explanation: 'An EMI is a fixed monthly payment that repays both interest and principal over the chosen tenure. Shortening the tenure raises the EMI but cuts total interest sharply. Even a small rate reduction can save a meaningful amount on a large principal.',
  example: { inputs:{principal:100000,rate:10,months:12}, text:'$100,000 at 10% over 12 months gives an EMI of $8,791.59.', result:'$8,791.59' },
  faqs: [
    ['Is EMI the same as a loan monthly payment?','Yes. EMI is the term commonly used in South Asia for the same fixed monthly repayment calculated here.'],
    ['How can I lower my EMI?','Borrow less, negotiate a lower rate, or extend the tenure — but a longer tenure means more total interest.']
  ],
  related: ['loan-calculator','mortgage-calculator','simple-interest-calculator'],
  tests: [
    { inputs:{principal:100000,rate:10,months:12}, expect:'$8,791.59' },
    { inputs:{principal:50000,rate:12,months:24}, expect:'$2,353.67' },
    { inputs:{principal:10000,rate:0,months:10}, expect:'$1,000.00' },
    { inputs:{principal:10000,rate:10,months:0}, error:true }
  ]
},
{
  slug: 'mortgage-calculator', name: 'Mortgage Calculator', cat: 'B',
  short: 'Estimate monthly mortgage payments including tax and insurance.',
  keywords: 'mortgage calculator, home loan payment, monthly mortgage',
  inputs: [
    { id:'price', label:'Home price', type:'number', default:300000, min:0, step:'any', unit:'$' },
    { id:'down', label:'Down payment', type:'number', default:60000, min:0, step:'any', unit:'$' },
    { id:'rate', label:'Annual interest rate', type:'number', default:6, min:0, step:'any', unit:'%' },
    { id:'years', label:'Loan term', type:'number', default:30, min:0, step:'any', unit:'years' },
    { id:'tax', label:'Property tax per year (optional)', type:'number', default:0, min:0, step:'any', unit:'$', required:false },
    { id:'insurance', label:'Home insurance per year (optional)', type:'number', default:0, min:0, step:'any', unit:'$', required:false }
  ],
  compute: function (v) {
    var tax = opt(v.tax), ins = opt(v.insurance);
    if (!H.isNum(v.price) || !H.isNum(v.down) || !H.isNum(v.rate) || !H.isNum(v.years)) return H.err('Please enter price, down payment, rate and term.');
    if (v.price < 0 || v.down < 0 || v.rate < 0 || tax < 0 || ins < 0) return H.err('Amounts and rate cannot be negative.');
    if (v.down > v.price) return H.err('Down payment cannot be more than the home price.');
    var months = Math.round(v.years * 12);
    if (months <= 0) return H.err('Loan term must be at least one month.');
    var loanAmt = v.price - v.down;
    var pi = monthlyPayment(loanAmt, v.rate, months);
    var totalMonthly = pi + tax / 12 + ins / 12;
    return H.ok('Total monthly payment', H.money(totalMonthly), [
      ['Loan amount', H.money(loanAmt)],
      ['Principal & interest', H.money(pi)],
      ['Tax + insurance per month', H.money(tax / 12 + ins / 12)],
      ['Total interest over term', H.money(pi * months - loanAmt)]
    ], 'Estimate only. HOA fees, PMI and closing costs are not included.');
  },
  formula: 'Loan amount = price − down payment. Monthly principal & interest uses the amortisation formula; tax and insurance are divided by 12 and added.',
  explanation: 'Your monthly mortgage cost is more than principal and interest — property tax and insurance are usually collected monthly too. A larger down payment shrinks the loan and every payment. This estimate excludes HOA dues and private mortgage insurance.',
  example: { inputs:{price:300000,down:60000,rate:6,years:30,tax:0,insurance:0}, text:'A $300,000 home with $60,000 down at 6% for 30 years: $240,000 loan, $1,438.92 per month principal & interest.', result:'$1,438.92' },
  faqs: [
    ['What down payment avoids PMI?','On many conventional loans, 20% down avoids private mortgage insurance, but rules vary by lender and loan type.'],
    ['Does a 15-year term save money?','Usually yes — payments are higher, but total interest is far lower than on a 30-year term at a similar rate.']
  ],
  related: ['loan-calculator','emi-calculator','budget-calculator'],
  tests: [
    { inputs:{price:300000,down:60000,rate:6,years:30,tax:0,insurance:0}, expect:'$1,438.92' },
    { inputs:{price:200000,down:40000,rate:5,years:30,tax:2400,insurance:1200}, expect:'$1,158.91' },
    { inputs:{price:120000,down:0,rate:0,years:10,tax:0,insurance:0}, expect:'$1,000.00' },
    { inputs:{price:100000,down:150000,rate:5,years:30,tax:0,insurance:0}, error:true }
  ]
},
{
  slug: 'investment-calculator', name: 'Investment Calculator', cat: 'B',
  short: 'Project investment growth from a starting sum and monthly deposits.',
  keywords: 'investment calculator, future value, investment growth projection',
  inputs: [
    { id:'initial', label:'Initial investment', type:'number', default:10000, min:0, step:'any', unit:'$' },
    { id:'monthly', label:'Monthly contribution', type:'number', default:500, min:0, step:'any', unit:'$' },
    { id:'rate', label:'Expected annual return', type:'number', default:7, step:'any', unit:'%' },
    { id:'years', label:'Years', type:'number', default:20, min:0, step:'any' }
  ],
  compute: function (v) {
    if (!H.isNum(v.initial) || !H.isNum(v.monthly) || !H.isNum(v.rate) || !H.isNum(v.years)) return H.err('Please fill in all fields.');
    if (v.initial < 0 || v.monthly < 0 || v.years < 0) return H.err('Amounts and years cannot be negative.');
    if (v.rate <= -100) return H.err('Annual return must be greater than -100%.');
    var months = Math.round(v.years * 12);
    var i = v.rate / 100 / 12;
    var fv = v.initial * Math.pow(1 + i, months) + (i === 0 ? v.monthly * months : v.monthly * (Math.pow(1 + i, months) - 1) / i);
    var contributed = v.initial + v.monthly * months;
    return H.ok('Projected value', H.money(fv), [
      ['Total contributed', H.money(contributed)],
      ['Estimated growth', H.money(fv - contributed)],
      ['Time period', H.fmt(v.years) + ' years']
    ], 'Estimate only, assuming a steady return. Real markets rise and fall; this is not financial advice.');
  },
  formula: 'Future value = initial × (1 + i)^n + monthly × ((1 + i)^n − 1) ÷ i, where i is the monthly return and n the number of months.',
  explanation: 'Regular monthly investing plus compound growth can build a large sum even from modest deposits. The projection assumes the same return every month, which real investments never deliver exactly. Use it to compare scenarios, not as a promise.',
  example: { inputs:{initial:10000,monthly:500,rate:7,years:20}, text:'$10,000 plus $500 a month at 7% for 20 years grows to about $300,850.72.', result:'$300,850.72' },
  faqs: [
    ['Is a 7% return realistic?','It is a common long-term assumption for diversified stock portfolios before inflation, but returns vary widely year to year and nothing is guaranteed.'],
    ['Are taxes and fees included?','No. Taxes, fund fees and inflation would all reduce the real value of the projected amount.']
  ],
  related: ['compound-interest-calculator','retirement-calculator','roi-calculator'],
  tests: [
    { inputs:{initial:10000,monthly:500,rate:7,years:20}, expect:'$300,850.72' },
    { inputs:{initial:1000,monthly:0,rate:10,years:1}, expect:'$1,104.71' },
    { inputs:{initial:0,monthly:100,rate:0,years:10}, expect:'$12,000.00' },
    { inputs:{initial:-100,monthly:100,rate:7,years:10}, error:true }
  ]
},
{
  slug: 'savings-calculator', name: 'Savings Calculator', cat: 'B',
  short: 'Find how long to reach a savings goal, or what savings will grow to.',
  keywords: 'savings calculator, savings goal, how long to save',
  inputs: [
    { id:'mode', label:'Calculation type', type:'select', default:'time', options:[['time','Time to reach my goal'],['value','Future value of my savings']] },
    { id:'goal', label:'Goal amount', type:'number', default:20000, min:0, step:'any', unit:'$' },
    { id:'current', label:'Current savings', type:'number', default:5000, min:0, step:'any', unit:'$' },
    { id:'monthly', label:'Monthly deposit', type:'number', default:200, min:0, step:'any', unit:'$' },
    { id:'rate', label:'Annual interest rate', type:'number', default:4, min:0, step:'any', unit:'%' },
    { id:'years', label:'Years (future value mode)', type:'number', default:5, min:0, step:'any' }
  ],
  compute: function (v) {
    if (!H.isNum(v.goal) || !H.isNum(v.current) || !H.isNum(v.monthly) || !H.isNum(v.rate) || !H.isNum(v.years)) return H.err('Please fill in all fields.');
    if (v.goal < 0 || v.current < 0 || v.monthly < 0 || v.rate < 0 || v.years < 0) return H.err('Amounts, rate and years cannot be negative.');
    var i = v.rate / 100 / 12;
    if (v.mode === 'value') {
      var months = Math.round(v.years * 12);
      var fv = v.current * Math.pow(1 + i, months) + (i === 0 ? v.monthly * months : v.monthly * (Math.pow(1 + i, months) - 1) / i);
      return H.ok('Future value', H.money(fv), [
        ['Total deposited', H.money(v.current + v.monthly * months)],
        ['Interest earned', H.money(fv - v.current - v.monthly * months)],
        ['Goal reached?', fv >= v.goal ? 'Yes' : 'Not yet']
      ], 'Estimate only; savings rates can change.');
    }
    if (v.current >= v.goal) return H.ok('Time to goal', '0 months', [['Current savings', H.money(v.current)], ['Goal', H.money(v.goal)]], 'You have already reached this goal.');
    if (v.monthly <= 0 && i === 0) return H.err('With no monthly deposit and 0% interest, the goal will never be reached.');
    var n;
    if (i === 0) n = (v.goal - v.current) / v.monthly;
    else {
      var a = v.current + v.monthly / i;
      if (a <= 0) return H.err('Please enter a monthly deposit or current savings above zero.');
      n = Math.log((v.goal + v.monthly / i) / a) / Math.log(1 + i);
    }
    var whole = Math.ceil(n);
    return H.ok('Time to goal', H.fmt(whole, 0) + ' months', [
      ['That is about', H.fmt(whole / 12) + ' years'],
      ['Total deposits by then', H.money(v.current + v.monthly * whole)],
      ['Goal amount', H.money(v.goal)]
    ], 'Estimate only; savings rates can change.');
  },
  formula: 'Future value uses monthly compounding. Time to goal solves that formula for the number of months n: n = ln((goal + deposit/i) ÷ (current + deposit/i)) ÷ ln(1 + i).',
  explanation: 'Pick a goal and this tells you how many monthly deposits it takes, including interest along the way. Switch modes to see what your current savings plan will grow to over a set number of years. Raising the monthly deposit usually shortens the wait more than chasing a slightly higher rate.',
  example: { inputs:{mode:'time',goal:10000,current:0,monthly:250,rate:0,years:5}, text:'Saving $250 a month at 0% interest: $10,000 ÷ $250 = 40 months to reach the goal.', result:'40 months' },
  faqs: [
    ['What if my savings rate changes?','Re-run the calculation with the new rate; the result is an estimate based on the rate staying constant.'],
    ['Should I include my current savings?','Yes. Money already saved earns interest too and brings the goal closer.']
  ],
  related: ['compound-interest-calculator','investment-calculator','budget-calculator'],
  tests: [
    { inputs:{mode:'time',goal:10000,current:0,monthly:250,rate:0,years:5}, expect:'40 months' },
    { inputs:{mode:'value',goal:20000,current:5000,monthly:200,rate:4,years:5}, expect:'$19,364.78' },
    { inputs:{mode:'time',goal:5000,current:5000,monthly:100,rate:3,years:5}, expect:'0 months' },
    { inputs:{mode:'time',goal:10000,current:0,monthly:0,rate:0,years:5}, error:true }
  ]
},
{
  slug: 'retirement-calculator', name: 'Retirement Calculator', cat: 'B',
  short: 'Project how much you could have saved by retirement age.',
  keywords: 'retirement calculator, retirement savings projection, pension estimate',
  inputs: [
    { id:'age', label:'Current age', type:'number', default:30, min:0, step:'any', unit:'years' },
    { id:'retireAge', label:'Retirement age', type:'number', default:65, min:0, step:'any', unit:'years' },
    { id:'current', label:'Current savings', type:'number', default:20000, min:0, step:'any', unit:'$' },
    { id:'monthly', label:'Monthly contribution', type:'number', default:500, min:0, step:'any', unit:'$' },
    { id:'rate', label:'Expected annual return', type:'number', default:7, step:'any', unit:'%' }
  ],
  compute: function (v) {
    if (!H.isNum(v.age) || !H.isNum(v.retireAge) || !H.isNum(v.current) || !H.isNum(v.monthly) || !H.isNum(v.rate)) return H.err('Please fill in all fields.');
    if (v.current < 0 || v.monthly < 0) return H.err('Savings and contributions cannot be negative.');
    if (v.retireAge <= v.age) return H.err('Retirement age must be greater than your current age.');
    if (v.rate <= -100) return H.err('Annual return must be greater than -100%.');
    var months = Math.round((v.retireAge - v.age) * 12);
    var i = v.rate / 100 / 12;
    var fv = v.current * Math.pow(1 + i, months) + (i === 0 ? v.monthly * months : v.monthly * (Math.pow(1 + i, months) - 1) / i);
    return H.ok('Projected savings at retirement', H.money(fv), [
      ['Years of saving', H.fmt(v.retireAge - v.age) + ' years'],
      ['Total contributed', H.money(v.current + v.monthly * months)],
      ['Estimated growth', H.money(fv - v.current - v.monthly * months)]
    ], 'Estimate only. This assumes a steady return and ignores inflation, taxes and fees. It is not financial advice.');
  },
  formula: 'Projected savings = current × (1 + i)^n + monthly × ((1 + i)^n − 1) ÷ i, where n is the months until retirement and i the monthly return.',
  explanation: 'Time is the biggest lever in retirement saving: starting ten years earlier can matter more than doubling contributions later. This projection assumes steady growth, which real markets do not provide. Treat the figure as a planning guide and review it as your situation changes.',
  example: { inputs:{age:40,retireAge:60,current:0,monthly:100,rate:0}, text:'Saving $100 a month for 20 years at 0% return: 100 × 240 = $24,000.00.', result:'$24,000.00' },
  faqs: [
    ['Does this account for inflation?','No. The result is in future dollars; inflation means it will buy less than the same amount today.'],
    ['What return should I assume?','Many planners use a cautious long-term figure and test lower ones too, since returns are never guaranteed.']
  ],
  related: ['investment-calculator','savings-calculator','compound-interest-calculator'],
  tests: [
    { inputs:{age:40,retireAge:60,current:0,monthly:100,rate:0}, expect:'$24,000.00' },
    { inputs:{age:30,retireAge:65,current:20000,monthly:500,rate:7}, expect:'$1,130,650.34' },
    { inputs:{age:64,retireAge:65,current:1000,monthly:0,rate:0}, expect:'$1,000.00' },
    { inputs:{age:65,retireAge:60,current:1000,monthly:100,rate:5}, error:true }
  ]
},
{
  slug: 'roi-calculator', name: 'ROI Calculator', cat: 'B',
  short: 'Measure return on investment as a percentage and cash gain.',
  keywords: 'roi calculator, return on investment, investment return percent',
  inputs: [
    { id:'initial', label:'Initial investment', type:'number', default:1000, min:0, step:'any', unit:'$' },
    { id:'finalValue', label:'Final value', type:'number', default:1500, step:'any', unit:'$' }
  ],
  compute: function (v) {
    if (!H.isNum(v.initial) || !H.isNum(v.finalValue)) return H.err('Please enter the initial investment and final value.');
    if (v.initial <= 0) return H.err('Initial investment must be greater than zero.');
    var gain = v.finalValue - v.initial;
    var roi = gain / v.initial * 100;
    return H.ok('Return on investment', H.pct(roi), [
      ['Net gain / loss', H.money(gain)],
      ['Initial investment', H.money(v.initial)],
      ['Final value', H.money(v.finalValue)]
    ], 'ROI does not account for how long the investment was held.');
  },
  formula: 'ROI = (Final value − Initial investment) ÷ Initial investment × 100%.',
  explanation: 'ROI compares what you gained with what you put in, expressed as a percentage. A negative ROI means you lost money. Because it ignores time, a 50% ROI over ten years is far less impressive than 50% in one year.',
  example: { inputs:{initial:1000,finalValue:1500}, text:'Investing $1,000 and ending with $1,500: (1500 − 1000) ÷ 1000 × 100 = 50% ROI.', result:'50%' },
  faqs: [
    ['Can ROI be negative?','Yes. If the final value is below what you invested, ROI is negative and shows the percentage lost.'],
    ['Does ROI include fees?','Only if you subtract them from the final value yourself; include all costs for a fair comparison.']
  ],
  related: ['investment-calculator','profit-calculator','business-growth-calculator'],
  tests: [
    { inputs:{initial:1000,finalValue:1500}, expect:'50%' },
    { inputs:{initial:2500,finalValue:2750}, expect:'10%' },
    { inputs:{initial:1000,finalValue:1000}, expect:'0%' },
    { inputs:{initial:0,finalValue:1000}, error:true }
  ]
},
{
  slug: 'profit-calculator', name: 'Profit Calculator', cat: 'B',
  short: 'Find profit, margin and markup from cost and selling price.',
  keywords: 'profit calculator, profit margin, markup percent',
  inputs: [
    { id:'cost', label:'Cost price', type:'number', default:80, min:0, step:'any', unit:'$' },
    { id:'price', label:'Selling price', type:'number', default:100, min:0, step:'any', unit:'$' }
  ],
  compute: function (v) {
    if (!H.isNum(v.cost) || !H.isNum(v.price)) return H.err('Please enter cost price and selling price.');
    if (v.cost < 0 || v.price < 0) return H.err('Prices cannot be negative.');
    var profit = v.price - v.cost;
    return H.ok('Profit', H.money(profit), [
      ['Profit margin', v.price === 0 ? '—' : H.pct(profit / v.price * 100)],
      ['Markup on cost', v.cost === 0 ? '—' : H.pct(profit / v.cost * 100)],
      ['Cost price', H.money(v.cost)]
    ], profit < 0 ? 'This is a loss, not a profit.' : '');
  },
  formula: 'Profit = Selling price − Cost price. Margin = Profit ÷ Selling price × 100%. Markup = Profit ÷ Cost price × 100%.',
  explanation: 'Margin and markup describe the same profit from different angles: margin is the share of the selling price you keep, markup is the percentage added on top of cost. A 25% markup gives a 20% margin, which often surprises people. Knowing both helps you price consistently.',
  example: { inputs:{cost:80,price:100}, text:'Buying at $80 and selling at $100 gives $20.00 profit, a 20% margin and 25% markup.', result:'$20.00' },
  faqs: [
    ['Why are margin and markup different?','They divide the same profit by different bases — selling price for margin, cost for markup — so markup is always the larger percentage.'],
    ['What if I sell below cost?','Profit becomes negative, showing the loss; try the Loss Calculator for the loss percentage.']
  ],
  related: ['loss-calculator','margin-calculator','markup-calculator'],
  tests: [
    { inputs:{cost:80,price:100}, expect:'$20.00' },
    { inputs:{cost:49.99,price:79.99}, expect:'$30.00' },
    { inputs:{cost:100,price:100}, expect:'$0.00' },
    { inputs:{cost:-10,price:100}, error:true }
  ]
},
{
  slug: 'loss-calculator', name: 'Loss Calculator', cat: 'B',
  short: 'Calculate how much you lost and the loss percentage on a sale.',
  keywords: 'loss calculator, loss percentage, selling below cost',
  inputs: [
    { id:'cost', label:'Cost price', type:'number', default:100, min:0, step:'any', unit:'$' },
    { id:'price', label:'Selling price', type:'number', default:80, min:0, step:'any', unit:'$' }
  ],
  compute: function (v) {
    if (!H.isNum(v.cost) || !H.isNum(v.price)) return H.err('Please enter cost price and selling price.');
    if (v.cost <= 0) return H.err('Cost price must be greater than zero.');
    if (v.price < 0) return H.err('Selling price cannot be negative.');
    var loss = v.cost - v.price;
    return H.ok('Loss amount', H.money(loss), [
      ['Loss percentage', H.pct(loss / v.cost * 100)],
      ['Cost price', H.money(v.cost)],
      ['Selling price', H.money(v.price)]
    ], loss < 0 ? 'The selling price is above cost, so this is actually a profit.' : '');
  },
  formula: 'Loss = Cost price − Selling price. Loss % = Loss ÷ Cost price × 100%.',
  explanation: 'When you sell for less than you paid, the difference is your loss. The loss percentage is measured against the cost price, showing what fraction of your money was not recovered. Recovering from a loss needs a larger percentage gain, because the base is now smaller.',
  example: { inputs:{cost:100,price:80}, text:'Buying at $100 and selling at $80 loses $20.00, which is 20% of the cost.', result:'$20.00' },
  faqs: [
    ['How much gain recovers a 20% loss?','You need a 25% gain on the reduced amount: $80 growing by 25% returns to $100.'],
    ['What if selling price equals cost?','Loss is zero — you break even before any fees or expenses.']
  ],
  related: ['profit-calculator','margin-calculator','discount-calculator'],
  tests: [
    { inputs:{cost:100,price:80}, expect:'$20.00' },
    { inputs:{cost:250,price:187.5}, expect:'25%' },
    { inputs:{cost:100,price:100}, expect:'$0.00' },
    { inputs:{cost:0,price:50}, error:true }
  ]
},
{
  slug: 'discount-calculator', name: 'Discount Calculator', cat: 'B',
  short: 'Find the sale price and how much you save with a discount.',
  keywords: 'discount calculator, percent off, sale price calculator',
  inputs: [
    { id:'price', label:'Original price', type:'number', default:100, min:0, step:'any', unit:'$' },
    { id:'discount', label:'Discount', type:'number', default:20, min:0, max:100, step:'any', unit:'%' }
  ],
  compute: function (v) {
    if (!H.isNum(v.price) || !H.isNum(v.discount)) return H.err('Please enter the original price and discount.');
    if (v.price < 0) return H.err('Original price cannot be negative.');
    if (v.discount < 0 || v.discount > 100) return H.err('Discount must be between 0% and 100%.');
    var save = v.price * v.discount / 100;
    return H.ok('Sale price', H.money(v.price - save), [
      ['You save', H.money(save)],
      ['Original price', H.money(v.price)],
      ['Discount', H.pct(v.discount)]
    ], 'Tax, if any, is usually added after the discount.');
  },
  formula: 'Sale price = Original price × (1 − Discount ÷ 100). You save = Original price × Discount ÷ 100.',
  explanation: 'A percentage discount removes that fraction of the original price. Stacked discounts do not simply add up: 20% off then 10% off equals 28% off in total, not 30%. Checking the actual saving helps you judge whether a sale is worthwhile.',
  example: { inputs:{price:100,discount:20}, text:'20% off $100: you save $20 and pay $80.00.', result:'$80.00' },
  faqs: [
    ['Do two discounts add together?','No. Each applies to the already-reduced price, so 20% then 10% off is 28% off overall.'],
    ['Is tax included?','No. Sales tax is normally calculated on the discounted price at checkout.']
  ],
  related: ['sales-tax-calculator','profit-calculator','tip-calculator'],
  tests: [
    { inputs:{price:100,discount:20}, expect:'$80.00' },
    { inputs:{price:59.99,discount:15}, expect:'$50.99' },
    { inputs:{price:100,discount:0}, expect:'$100.00' },
    { inputs:{price:100,discount:150}, error:true }
  ]
},
{
  slug: 'sales-tax-calculator', name: 'Sales Tax Calculator', cat: 'B',
  short: 'Add sales tax to a price, or extract tax from a total.',
  keywords: 'sales tax calculator, add tax, reverse sales tax',
  inputs: [
    { id:'mode', label:'Calculation type', type:'select', default:'add', options:[['add','Add tax to price'],['remove','Remove tax from total']] },
    { id:'amount', label:'Amount', type:'number', default:100, min:0, step:'any', unit:'$' },
    { id:'rate', label:'Sales tax rate', type:'number', default:8, min:0, step:'any', unit:'%' }
  ],
  compute: function (v) {
    if (!H.isNum(v.amount) || !H.isNum(v.rate)) return H.err('Please enter the amount and tax rate.');
    if (v.amount < 0 || v.rate < 0) return H.err('Amount and tax rate cannot be negative.');
    if (v.mode === 'remove') {
      var pre = v.amount / (1 + v.rate / 100);
      return H.ok('Price before tax', H.money(pre), [
        ['Tax included', H.money(v.amount - pre)],
        ['Total with tax', H.money(v.amount)],
        ['Tax rate', H.pct(v.rate)]
      ], '');
    }
    var tax = v.amount * v.rate / 100;
    return H.ok('Total with tax', H.money(v.amount + tax), [
      ['Price before tax', H.money(v.amount)],
      ['Sales tax', H.money(tax)],
      ['Tax rate', H.pct(v.rate)]
    ], '');
  },
  formula: 'Adding tax: Total = Price × (1 + rate ÷ 100). Removing tax: Price = Total ÷ (1 + rate ÷ 100).',
  explanation: 'Sales tax rates vary by state, city and product type, so enter the combined rate that applies to your purchase. The reverse mode is handy for receipts: it splits a tax-inclusive total back into price and tax. Simply subtracting the percentage would give the wrong answer.',
  example: { inputs:{mode:'add',amount:100,rate:8}, text:'8% tax on $100 is $8, so the total is $108.00.', result:'$108.00' },
  faqs: [
    ['Why not just subtract 8% to remove tax?','The tax was added to the smaller pre-tax price, so removing it requires dividing by 1.08, not subtracting 8% of the total.'],
    ['Which rate should I use?','Use the combined state and local rate for where the purchase is taxed; rates differ by location and item.']
  ],
  related: ['vat-calculator','discount-calculator','invoice-calculator'],
  tests: [
    { inputs:{mode:'add',amount:100,rate:8}, expect:'$108.00' },
    { inputs:{mode:'remove',amount:108,rate:8}, expect:'$100.00' },
    { inputs:{mode:'add',amount:49.99,rate:0}, expect:'$49.99' },
    { inputs:{mode:'add',amount:-100,rate:8}, error:true }
  ]
},
{
  slug: 'vat-calculator', name: 'VAT Calculator', cat: 'B',
  short: 'Add VAT to a net amount or extract VAT from a gross total.',
  keywords: 'vat calculator, add vat, remove vat, vat inclusive',
  inputs: [
    { id:'mode', label:'Calculation type', type:'select', default:'add', options:[['add','Add VAT (net to gross)'],['remove','Remove VAT (gross to net)']] },
    { id:'amount', label:'Amount', type:'number', default:100, min:0, step:'any', unit:'$' },
    { id:'rate', label:'VAT rate', type:'number', default:20, min:0, step:'any', unit:'%' }
  ],
  compute: function (v) {
    if (!H.isNum(v.amount) || !H.isNum(v.rate)) return H.err('Please enter the amount and VAT rate.');
    if (v.amount < 0 || v.rate < 0) return H.err('Amount and VAT rate cannot be negative.');
    if (v.mode === 'remove') {
      var net = v.amount / (1 + v.rate / 100);
      return H.ok('Net amount (excl. VAT)', H.money(net), [
        ['VAT included', H.money(v.amount - net)],
        ['Gross amount (incl. VAT)', H.money(v.amount)],
        ['VAT rate', H.pct(v.rate)]
      ], '');
    }
    var vat = v.amount * v.rate / 100;
    return H.ok('Gross amount (incl. VAT)', H.money(v.amount + vat), [
      ['Net amount (excl. VAT)', H.money(v.amount)],
      ['VAT amount', H.money(vat)],
      ['VAT rate', H.pct(v.rate)]
    ], '');
  },
  formula: 'Gross = Net × (1 + VAT rate ÷ 100). Net = Gross ÷ (1 + VAT rate ÷ 100).',
  explanation: 'VAT is charged at each stage of supply, with businesses reclaiming VAT on purchases and remitting the difference. Prices shown to consumers usually include VAT, while business invoices show it separately. Use remove mode to find the VAT hidden inside a gross price.',
  example: { inputs:{mode:'add',amount:100,rate:20}, text:'Adding 20% VAT to $100 gives $20 VAT and a $120.00 gross total.', result:'$120.00' },
  faqs: [
    ['What VAT rate should I enter?','Use the rate for your country and product type — standard, reduced and zero rates all exist.'],
    ['Why is VAT inside $120 not $24?','Because 20% was added to the $100 net price; $20 is one sixth of the $120 gross total.']
  ],
  related: ['sales-tax-calculator','invoice-calculator','discount-calculator'],
  tests: [
    { inputs:{mode:'add',amount:100,rate:20}, expect:'$120.00' },
    { inputs:{mode:'remove',amount:120,rate:20}, expect:'$100.00' },
    { inputs:{mode:'add',amount:250,rate:0}, expect:'$250.00' },
    { inputs:{mode:'add',amount:100,rate:-20}, error:true }
  ]
},
{
  slug: 'markup-calculator', name: 'Markup Calculator', cat: 'B',
  short: 'Set a selling price from cost plus your chosen markup percentage.',
  keywords: 'markup calculator, markup percent, pricing calculator',
  inputs: [
    { id:'cost', label:'Cost', type:'number', default:50, min:0, step:'any', unit:'$' },
    { id:'markup', label:'Markup', type:'number', default:40, min:0, step:'any', unit:'%' }
  ],
  compute: function (v) {
    if (!H.isNum(v.cost) || !H.isNum(v.markup)) return H.err('Please enter cost and markup.');
    if (v.cost < 0 || v.markup < 0) return H.err('Cost and markup cannot be negative.');
    var price = v.cost * (1 + v.markup / 100);
    var profit = price - v.cost;
    return H.ok('Selling price', H.money(price), [
      ['Profit per item', H.money(profit)],
      ['Gross margin', price === 0 ? '—' : H.pct(profit / price * 100)],
      ['Cost', H.money(v.cost)]
    ], '');
  },
  formula: 'Selling price = Cost × (1 + Markup ÷ 100). Margin = Profit ÷ Selling price × 100%.',
  explanation: 'Markup pricing starts from your cost and adds a percentage on top. The resulting margin is always smaller than the markup, so check both numbers before setting prices. A 100% markup doubles the price and gives a 50% margin.',
  example: { inputs:{cost:50,markup:40}, text:'A 40% markup on a $50 cost: 50 × 1.40 = $70.00 selling price.', result:'$70.00' },
  faqs: [
    ['What markup gives a 50% margin?','A 100% markup: cost $50, price $100, profit $50, which is half the selling price.'],
    ['Should markup cover overheads?','Yes. Your markup needs to cover rent, wages and other costs as well as leaving profit.']
  ],
  related: ['margin-calculator','profit-calculator','break-even-calculator'],
  tests: [
    { inputs:{cost:50,markup:40}, expect:'$70.00' },
    { inputs:{cost:40,markup:25.5}, expect:'$50.20' },
    { inputs:{cost:50,markup:0}, expect:'$50.00' },
    { inputs:{cost:-50,markup:40}, error:true }
  ]
},
{
  slug: 'margin-calculator', name: 'Margin Calculator', cat: 'B',
  short: 'Calculate gross margin and markup from cost and revenue.',
  keywords: 'margin calculator, gross margin, profit margin percent',
  inputs: [
    { id:'cost', label:'Cost', type:'number', default:60, min:0, step:'any', unit:'$' },
    { id:'revenue', label:'Revenue (selling price)', type:'number', default:100, min:0, step:'any', unit:'$' }
  ],
  compute: function (v) {
    if (!H.isNum(v.cost) || !H.isNum(v.revenue)) return H.err('Please enter cost and revenue.');
    if (v.cost < 0 || v.revenue <= 0) return H.err('Revenue must be greater than zero and cost cannot be negative.');
    var profit = v.revenue - v.cost;
    return H.ok('Gross margin', H.pct(profit / v.revenue * 100), [
      ['Gross profit', H.money(profit)],
      ['Markup on cost', v.cost === 0 ? '—' : H.pct(profit / v.cost * 100)],
      ['Cost as % of revenue', H.pct(v.cost / v.revenue * 100)]
    ], '');
  },
  formula: 'Gross margin = (Revenue − Cost) ÷ Revenue × 100%. Markup = (Revenue − Cost) ÷ Cost × 100%.',
  explanation: 'Gross margin shows what share of each sales dollar remains after the direct cost of what you sold. It is a key health check for pricing and supplier costs. Net margin goes further by also deducting operating expenses, tax and interest.',
  example: { inputs:{cost:60,revenue:100}, text:'Cost $60 and revenue $100: profit $40, so gross margin is 40%.', result:'40%' },
  faqs: [
    ['What is a good gross margin?','It depends heavily on the industry — software margins are high, grocery margins are thin. Compare with similar businesses.'],
    ['Margin or markup — which should I quote?','Investors and accounts usually use margin; markup is handy when setting prices from cost.']
  ],
  related: ['markup-calculator','profit-calculator','business-profit-calculator'],
  tests: [
    { inputs:{cost:60,revenue:100}, expect:'40%' },
    { inputs:{cost:75,revenue:100}, expect:'25%' },
    { inputs:{cost:100,revenue:100}, expect:'0%' },
    { inputs:{cost:60,revenue:0}, error:true }
  ]
},
{
  slug: 'break-even-calculator', name: 'Break-Even Calculator', cat: 'B',
  short: 'Find how many units you must sell to cover all your costs.',
  keywords: 'break even calculator, break even point, units to break even',
  inputs: [
    { id:'fixed', label:'Fixed costs', type:'number', default:10000, min:0, step:'any', unit:'$' },
    { id:'price', label:'Price per unit', type:'number', default:50, min:0, step:'any', unit:'$' },
    { id:'variable', label:'Variable cost per unit', type:'number', default:30, min:0, step:'any', unit:'$' }
  ],
  compute: function (v) {
    if (!H.isNum(v.fixed) || !H.isNum(v.price) || !H.isNum(v.variable)) return H.err('Please fill in all fields.');
    if (v.fixed < 0 || v.price < 0 || v.variable < 0) return H.err('Costs and price cannot be negative.');
    if (v.price <= v.variable) return H.err('Price per unit must be higher than variable cost per unit, otherwise you can never break even.');
    var units = v.fixed / (v.price - v.variable);
    var whole = Math.ceil(units);
    return H.ok('Break-even units', H.fmt(whole, 0) + ' units', [
      ['Exact break-even', H.fmt(units) + ' units'],
      ['Revenue at break-even', H.money(whole * v.price)],
      ['Contribution per unit', H.money(v.price - v.variable)]
    ], 'Units are rounded up, since you cannot sell part of a unit.');
  },
  formula: 'Break-even units = Fixed costs ÷ (Price per unit − Variable cost per unit). The denominator is the contribution margin per unit.',
  explanation: 'Each sale contributes the price minus its variable cost toward covering fixed costs like rent and salaries. Once those are covered, further contribution becomes profit. If price does not exceed variable cost, every sale loses money and break-even is impossible.',
  example: { inputs:{fixed:10000,price:50,variable:30}, text:'Fixed costs $10,000 and $20 contribution per unit: 10000 ÷ 20 = 500 units to break even.', result:'500 units' },
  faqs: [
    ['What counts as a fixed cost?','Costs that stay the same regardless of sales volume, such as rent, insurance and salaried wages.'],
    ['What happens after break-even?','Each extra unit adds its full contribution margin to profit, assuming prices and costs stay the same.']
  ],
  related: ['business-profit-calculator','margin-calculator','markup-calculator'],
  tests: [
    { inputs:{fixed:10000,price:50,variable:30}, expect:'500 units' },
    { inputs:{fixed:5000,price:25.5,variable:15.5}, expect:'500 units' },
    { inputs:{fixed:0,price:50,variable:30}, expect:'0 units' },
    { inputs:{fixed:10000,price:30,variable:30}, error:true }
  ]
},
{
  slug: 'currency-converter', name: 'Currency Converter', cat: 'B',
  short: 'Convert an amount using an exchange rate you enter yourself.',
  keywords: 'currency converter, exchange rate converter, convert money',
  inputs: [
    { id:'amount', label:'Amount', type:'number', default:100, min:0, step:'any' },
    { id:'from', label:'From currency', type:'text', default:'USD', placeholder:'e.g. USD' },
    { id:'to', label:'To currency', type:'text', default:'EUR', placeholder:'e.g. EUR' },
    { id:'rate', label:'Exchange rate (1 unit of From = ? To)', type:'number', default:0.92, min:0, step:'any', help:'Enter a current rate from your bank or a rates site.' },
    { id:'rateDate', label:'Rate date / time', type:'text', default:'', placeholder:'e.g. 2026-12-12 10:00', required:false }
  ],
  compute: function (v) {
    if (!H.isNum(v.amount) || !H.isNum(v.rate)) return H.err('Please enter the amount and an exchange rate.');
    if (v.amount < 0) return H.err('Amount cannot be negative.');
    if (v.rate <= 0) return H.err('Exchange rate must be greater than zero.');
    var from = (typeof v.from === 'string' && v.from.trim()) ? v.from.trim().toUpperCase() : 'FROM';
    var to = (typeof v.to === 'string' && v.to.trim()) ? v.to.trim().toUpperCase() : 'TO';
    var converted = v.amount * v.rate;
    var rows = [
      ['Rate used', '1 ' + from + ' = ' + H.fmt(v.rate, 6) + ' ' + to],
      ['Inverse rate', '1 ' + to + ' = ' + H.fmt(1 / v.rate, 6) + ' ' + from]
    ];
    if (typeof v.rateDate === 'string' && v.rateDate.trim()) rows.push(['Rate date', v.rateDate.trim()]);
    return H.ok('Converted amount', H.fmtFixed(converted, 2) + ' ' + to, rows,
      'The exchange rate is entered by you and is not live. Check the current rate with your bank or provider before transacting; fees and spreads will change what you receive.');
  },
  formula: 'Converted amount = Amount × Exchange rate, where the rate is how many units of the target currency one unit of the source currency buys.',
  explanation: 'This converter uses a rate you type in, so it works for any currency pair and for the exact rate your bank or transfer service quotes you. Market rates move constantly, and providers add a spread and fees on top. Note the date and time of your rate so you know how fresh it is.',
  example: { inputs:{amount:100,from:'USD',to:'EUR',rate:0.92,rateDate:'2026-12-12'}, text:'At a rate of 0.92, 100 USD × 0.92 = 92.00 EUR.', result:'92.00 EUR' },
  faqs: [
    ['Why do I have to enter the rate myself?','So the result matches the rate you will actually get, including your provider\'s spread, rather than a mid-market rate you cannot transact at.'],
    ['Where can I find a current rate?','Your bank, card provider or money transfer service will quote one; compare it with the mid-market rate to see their margin.']
  ],
  related: ['tip-calculator','discount-calculator','budget-calculator'],
  tests: [
    { inputs:{amount:100,from:'USD',to:'EUR',rate:0.92,rateDate:''}, expect:'92.00 EUR' },
    { inputs:{amount:123.45,from:'GBP',to:'USD',rate:1.2,rateDate:''}, expect:'148.14 USD' },
    { inputs:{amount:0,from:'USD',to:'EUR',rate:0.92,rateDate:''}, expect:'0.00 EUR' },
    { inputs:{amount:100,from:'USD',to:'EUR',rate:0,rateDate:''}, error:true }
  ]
},
{
  slug: 'tip-calculator', name: 'Tip Calculator', cat: 'B',
  short: 'Work out the tip, total bill and each person\'s share.',
  keywords: 'tip calculator, split bill, gratuity calculator',
  inputs: [
    { id:'bill', label:'Bill amount', type:'number', default:80, min:0, step:'any', unit:'$' },
    { id:'tip', label:'Tip', type:'number', default:15, min:0, step:'any', unit:'%' },
    { id:'people', label:'Split between', type:'number', default:4, min:1, step:'any', unit:'people' }
  ],
  compute: function (v) {
    if (!H.isNum(v.bill) || !H.isNum(v.tip) || !H.isNum(v.people)) return H.err('Please fill in all fields.');
    if (v.bill < 0 || v.tip < 0) return H.err('Bill and tip cannot be negative.');
    var people = Math.round(v.people);
    if (people < 1) return H.err('Split must be at least 1 person.');
    var tipAmt = v.bill * v.tip / 100;
    var total = v.bill + tipAmt;
    return H.ok('Total with tip', H.money(total), [
      ['Tip amount', H.money(tipAmt)],
      ['Each person pays', H.money(total / people)],
      ['Tip per person', H.money(tipAmt / people)]
    ], '');
  },
  formula: 'Tip = Bill × Tip % ÷ 100. Total = Bill + Tip. Each person pays Total ÷ number of people.',
  explanation: 'Enter the bill, your chosen tip percentage and how many people are sharing. Tipping customs vary by country and service, and some bills already include a service charge — check before tipping twice. Rounding each share up slightly avoids awkward small change.',
  example: { inputs:{bill:80,tip:15,people:4}, text:'15% of $80 is $12, so the total is $92.00, or $23 each for four people.', result:'$92.00' },
  faqs: [
    ['Should I tip on the pre-tax or post-tax amount?','Both are common; tipping on the pre-tax subtotal is widely accepted, while many people simply tip on the total for convenience.'],
    ['What if service charge is already added?','Then an extra tip is optional and usually only for exceptional service.']
  ],
  related: ['discount-calculator','sales-tax-calculator','budget-calculator'],
  tests: [
    { inputs:{bill:80,tip:15,people:4}, expect:'$92.00' },
    { inputs:{bill:63.40,tip:20,people:2}, expect:'$76.08' },
    { inputs:{bill:50,tip:0,people:1}, expect:'$50.00' },
    { inputs:{bill:80,tip:15,people:0}, error:true }
  ]
},
{
  slug: 'budget-calculator', name: 'Budget Calculator', cat: 'B',
  short: 'Compare monthly income and spending, with 50/30/20 guidelines.',
  keywords: 'budget calculator, monthly budget, 50 30 20 rule',
  inputs: [
    { id:'income', label:'Monthly take-home income', type:'number', default:4000, min:0, step:'any', unit:'$' },
    { id:'housing', label:'Housing (rent/mortgage)', type:'number', default:1200, min:0, step:'any', unit:'$' },
    { id:'food', label:'Food & groceries', type:'number', default:600, min:0, step:'any', unit:'$' },
    { id:'transport', label:'Transport', type:'number', default:300, min:0, step:'any', unit:'$' },
    { id:'utilities', label:'Utilities & bills', type:'number', default:250, min:0, step:'any', unit:'$' },
    { id:'other', label:'Other spending', type:'number', default:450, min:0, step:'any', unit:'$' }
  ],
  compute: function (v) {
    var fields = [v.income, v.housing, v.food, v.transport, v.utilities, v.other];
    for (var k = 0; k < fields.length; k++) {
      if (!H.isNum(fields[k])) return H.err('Please fill in income and all expense fields (use 0 if none).');
      if (fields[k] < 0) return H.err('Income and expenses cannot be negative.');
    }
    var expenses = v.housing + v.food + v.transport + v.utilities + v.other;
    var remaining = v.income - expenses;
    return H.ok('Money remaining', H.money(remaining), [
      ['Total expenses', H.money(expenses)],
      ['Savings rate', v.income === 0 ? '—' : H.pct(remaining / v.income * 100)],
      ['50/30/20 guide: needs (50%)', H.money(v.income * 0.5)],
      ['50/30/20 guide: wants (30%)', H.money(v.income * 0.3)],
      ['50/30/20 guide: savings (20%)', H.money(v.income * 0.2)]
    ], remaining < 0 ? 'You are spending more than your income this month.' : 'The 50/30/20 split is a guideline, not a rule — adjust it to your situation.');
  },
  formula: 'Remaining = Income − (housing + food + transport + utilities + other). Savings rate = Remaining ÷ Income × 100%. The 50/30/20 guide splits income into needs, wants and savings.',
  explanation: 'Listing your main monthly costs against take-home pay shows whether you are living within your means and how much is left to save. The popular 50/30/20 guideline suggests half for needs, 30% for wants and 20% for savings and debt repayment. High housing costs may make that split unrealistic, and that is fine — the value is in seeing the numbers.',
  example: { inputs:{income:4000,housing:1200,food:600,transport:300,utilities:250,other:450}, text:'Expenses total $2,800 on $4,000 income, leaving $1,200.00 remaining.', result:'$1,200.00' },
  faqs: [
    ['What counts as needs versus wants?','Needs are essentials like housing, basic food, utilities and transport to work; wants are dining out, entertainment and upgrades.'],
    ['What savings rate should I aim for?','Around 20% of take-home pay is a common target, but any consistent saving beats none — start where you can.']
  ],
  related: ['savings-calculator','expense-calculator','salary-calculator'],
  tests: [
    { inputs:{income:4000,housing:1200,food:600,transport:300,utilities:250,other:450}, expect:'$1,200.00' },
    { inputs:{income:3250.50,housing:1000,food:500,transport:200,utilities:150,other:400.50}, expect:'$1,000.00' },
    { inputs:{income:3000,housing:3000,food:0,transport:0,utilities:0,other:0}, expect:'$0.00' },
    { inputs:{income:-4000,housing:0,food:0,transport:0,utilities:0,other:0}, error:true }
  ]
}
]);

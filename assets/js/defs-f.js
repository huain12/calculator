/* Business definitions */

var H = window.H;
function opt(v) { return H.isNum(v) ? v : 0; }
window.CALC_DEFS = (window.CALC_DEFS || []).concat([
{
  slug: 'business-profit-calculator', name: 'Business Profit Calculator', cat: 'F',
  short: 'Work out gross and net profit plus margins from revenue and costs.',
  keywords: 'business profit calculator, net profit, gross profit margin',
  inputs: [
    { id:'revenue', label:'Revenue', type:'number', default:100000, min:0, step:'any', unit:'$' },
    { id:'cogs', label:'Cost of goods sold (COGS)', type:'number', default:60000, min:0, step:'any', unit:'$' },
    { id:'expenses', label:'Operating expenses', type:'number', default:25000, min:0, step:'any', unit:'$' }
  ],
  compute: function (v) {
    if (!H.isNum(v.revenue) || !H.isNum(v.cogs) || !H.isNum(v.expenses)) return H.err('Please fill in revenue, COGS and operating expenses.');
    if (v.revenue < 0 || v.cogs < 0 || v.expenses < 0) return H.err('Amounts cannot be negative.');
    var gross = v.revenue - v.cogs;
    var net = gross - v.expenses;
    return H.ok('Net profit', H.money(net), [
      ['Gross profit', H.money(gross)],
      ['Gross margin', v.revenue === 0 ? '—' : H.pct(gross / v.revenue * 100)],
      ['Net margin', v.revenue === 0 ? '—' : H.pct(net / v.revenue * 100)],
      ['Total costs', H.money(v.cogs + v.expenses)]
    ], 'Before tax and interest unless you include them in operating expenses.');
  },
  formula: 'Gross profit = Revenue − COGS. Net profit = Gross profit − Operating expenses. Margins divide profit by revenue.',
  explanation: 'Gross profit shows what is left after the direct cost of what you sold; net profit also deducts running costs like rent, wages and marketing. Comparing the two margins shows whether problems sit in pricing and product costs or in overheads. Use figures from the same period for a fair picture.',
  example: { inputs:{revenue:100000,cogs:60000,expenses:25000}, text:'Revenue $100,000 minus $60,000 COGS and $25,000 expenses leaves $15,000.00 net profit.', result:'$15,000.00' },
  faqs: [
    ['What belongs in COGS?','Direct costs of producing or buying what you sell — materials, stock and direct labour — but not rent or office salaries.'],
    ['Can net profit be negative while gross is positive?','Yes. If operating expenses exceed gross profit, the business loses money despite healthy product margins.']
  ],
  related: ['margin-calculator','revenue-calculator','break-even-calculator'],
  tests: [
    { inputs:{revenue:100000,cogs:60000,expenses:25000}, expect:'$15,000.00' },
    { inputs:{revenue:12500.50,cogs:5000.25,expenses:2500.25}, expect:'$5,000.00' },
    { inputs:{revenue:50000,cogs:30000,expenses:20000}, expect:'$0.00' },
    { inputs:{revenue:-1000,cogs:500,expenses:100}, error:true }
  ]
},
{
  slug: 'revenue-calculator', name: 'Revenue Calculator', cat: 'F',
  short: 'Calculate revenue from units sold, price and optional discount.',
  keywords: 'revenue calculator, sales revenue, units sold price',
  inputs: [
    { id:'units', label:'Units sold', type:'number', default:500, min:0, step:'any' },
    { id:'price', label:'Price per unit', type:'number', default:40, min:0, step:'any', unit:'$' },
    { id:'discount', label:'Average discount (optional)', type:'number', default:0, min:0, max:100, step:'any', unit:'%', required:false }
  ],
  compute: function (v) {
    var discount = opt(v.discount);
    if (!H.isNum(v.units) || !H.isNum(v.price)) return H.err('Please enter units sold and price per unit.');
    if (v.units < 0 || v.price < 0) return H.err('Units and price cannot be negative.');
    if (discount < 0 || discount > 100) return H.err('Discount must be between 0% and 100%.');
    var gross = v.units * v.price;
    var net = gross * (1 - discount / 100);
    return H.ok('Revenue', H.money(net), [
      ['Revenue before discount', H.money(gross)],
      ['Discount given', H.money(gross - net)],
      ['Effective price per unit', H.money(v.units === 0 ? 0 : net / v.units)]
    ], 'Revenue is before costs and tax; it is not profit.');
  },
  formula: 'Revenue = Units sold × Price per unit × (1 − Discount ÷ 100).',
  explanation: 'Revenue is simply what customers paid for what you sold, before subtracting any costs. Discounts reduce the effective price, so heavy promotion needs a big jump in units to pay off. Track revenue alongside margins to see whether growth is actually profitable.',
  example: { inputs:{units:500,price:40,discount:0}, text:'500 units at $40 each: 500 × 40 = $20,000.00 revenue.', result:'$20,000.00' },
  faqs: [
    ['Is revenue the same as profit?','No. Profit is revenue minus all costs; a business can grow revenue while losing money.'],
    ['Should I include refunds?','For net revenue, subtract refunds and returns from the gross figure.']
  ],
  related: ['business-profit-calculator','invoice-calculator','business-growth-calculator'],
  tests: [
    { inputs:{units:500,price:40,discount:0}, expect:'$20,000.00' },
    { inputs:{units:120,price:24.99,discount:10}, expect:'$2,698.92' },
    { inputs:{units:0,price:40,discount:0}, expect:'$0.00' },
    { inputs:{units:500,price:40,discount:150}, error:true }
  ]
},
{
  slug: 'expense-calculator', name: 'Expense Calculator', cat: 'F',
  short: 'Total your monthly expenses and see the yearly cost breakdown.',
  keywords: 'expense calculator, monthly expenses total, spending breakdown',
  inputs: [
    { id:'housing', label:'Housing', type:'number', default:1200, min:0, step:'any', unit:'$' },
    { id:'food', label:'Food', type:'number', default:600, min:0, step:'any', unit:'$' },
    { id:'transport', label:'Transport', type:'number', default:300, min:0, step:'any', unit:'$' },
    { id:'utilities', label:'Utilities & bills', type:'number', default:250, min:0, step:'any', unit:'$' },
    { id:'entertainment', label:'Entertainment', type:'number', default:200, min:0, step:'any', unit:'$' },
    { id:'other', label:'Other', type:'number', default:150, min:0, step:'any', unit:'$' }
  ],
  compute: function (v) {
    var cats = [['Housing', v.housing], ['Food', v.food], ['Transport', v.transport], ['Utilities & bills', v.utilities], ['Entertainment', v.entertainment], ['Other', v.other]];
    var total = 0, biggest = cats[0];
    for (var k = 0; k < cats.length; k++) {
      if (!H.isNum(cats[k][1])) return H.err('Please fill in every expense field (use 0 if none).');
      if (cats[k][1] < 0) return H.err('Expenses cannot be negative.');
      total += cats[k][1];
      if (cats[k][1] > biggest[1]) biggest = cats[k];
    }
    return H.ok('Total monthly expenses', H.money(total), [
      ['Total yearly expenses', H.money(total * 12)],
      ['Biggest category', biggest[0] + ' (' + H.money(biggest[1]) + ')'],
      ['Biggest category share', total === 0 ? '—' : H.pct(biggest[1] / total * 100)],
      ['Average per day', H.money(total * 12 / 365)]
    ], '');
  },
  formula: 'Monthly total = sum of all categories. Yearly total = monthly total × 12.',
  explanation: 'Adding up regular spending by category reveals where money actually goes, which is often different from where we think it goes. The yearly figure makes small monthly amounts feel real — $200 a month is $2,400 a year. Start cuts with the biggest category for the fastest effect.',
  example: { inputs:{housing:1200,food:600,transport:300,utilities:250,entertainment:200,other:150}, text:'1200 + 600 + 300 + 250 + 200 + 150 = $2,700.00 per month.', result:'$2,700.00' },
  faqs: [
    ['Should I include irregular costs?','Yes — divide annual costs like insurance or holidays by 12 and add them to the matching category.'],
    ['What if a category does not apply?','Enter 0 for it and the totals will still be correct.']
  ],
  related: ['budget-calculator','business-profit-calculator','salary-calculator'],
  tests: [
    { inputs:{housing:1200,food:600,transport:300,utilities:250,entertainment:200,other:150}, expect:'$2,700.00' },
    { inputs:{housing:999.99,food:450.50,transport:0,utilities:120.25,entertainment:0,other:29.26}, expect:'$1,600.00' },
    { inputs:{housing:0,food:0,transport:0,utilities:0,entertainment:0,other:0}, expect:'$0.00' },
    { inputs:{housing:-100,food:0,transport:0,utilities:0,entertainment:0,other:0}, error:true }
  ]
},
{
  slug: 'commission-calculator', name: 'Commission Calculator', cat: 'F',
  short: 'Calculate sales commission, with optional base salary added.',
  keywords: 'commission calculator, sales commission, commission rate',
  inputs: [
    { id:'sale', label:'Sale amount', type:'number', default:50000, min:0, step:'any', unit:'$' },
    { id:'rate', label:'Commission rate', type:'number', default:5, min:0, step:'any', unit:'%' },
    { id:'base', label:'Base salary for the period (optional)', type:'number', default:0, min:0, step:'any', unit:'$', required:false }
  ],
  compute: function (v) {
    var base = opt(v.base);
    if (!H.isNum(v.sale) || !H.isNum(v.rate)) return H.err('Please enter the sale amount and commission rate.');
    if (v.sale < 0 || v.rate < 0 || base < 0) return H.err('Amounts and rate cannot be negative.');
    var commission = v.sale * v.rate / 100;
    return H.ok('Commission earned', H.money(commission), [
      ['Base salary', H.money(base)],
      ['Total pay', H.money(base + commission)],
      ['Sale amount', H.money(v.sale)]
    ], 'Before tax and any commission caps or clawbacks.');
  },
  formula: 'Commission = Sale amount × Commission rate ÷ 100. Total pay = Base salary + Commission.',
  explanation: 'Commission pays a percentage of each sale, aligning earnings with results. Plans vary — some pay on revenue, others on profit, and many have thresholds or caps. Enter the rate that applies to your sale and add base salary to see total pay for the period.',
  example: { inputs:{sale:50000,rate:5,base:0}, text:'5% commission on a $50,000 sale: 50000 × 0.05 = $2,500.00.', result:'$2,500.00' },
  faqs: [
    ['Is commission taxed differently?','Usually it is taxed as regular income, though withholding on a large commission cheque can look higher.'],
    ['What about tiered commission?','Calculate each tier separately at its rate and add the results together.']
  ],
  related: ['salary-calculator','hourly-pay-calculator','revenue-calculator'],
  tests: [
    { inputs:{sale:50000,rate:5,base:0}, expect:'$2,500.00' },
    { inputs:{sale:12750,rate:7.5,base:2000}, expect:'$956.25' },
    { inputs:{sale:50000,rate:0,base:3000}, expect:'$0.00' },
    { inputs:{sale:-5000,rate:5,base:0}, error:true }
  ]
},
{
  slug: 'salary-calculator', name: 'Salary Calculator', cat: 'F',
  short: 'Convert annual salary to monthly, weekly, daily and hourly pay.',
  keywords: 'salary calculator, annual to hourly, monthly pay converter',
  inputs: [
    { id:'annual', label:'Annual salary', type:'number', default:52000, min:0, step:'any', unit:'$' },
    { id:'hours', label:'Hours per week', type:'number', default:40, min:0, step:'any' }
  ],
  compute: function (v) {
    if (!H.isNum(v.annual) || !H.isNum(v.hours)) return H.err('Please enter annual salary and hours per week.');
    if (v.annual < 0) return H.err('Salary cannot be negative.');
    if (v.hours <= 0) return H.err('Hours per week must be greater than zero.');
    return H.ok('Monthly pay', H.money(v.annual / 12), [
      ['Biweekly pay (26 periods)', H.money(v.annual / 26)],
      ['Weekly pay', H.money(v.annual / 52)],
      ['Daily pay (5-day week)', H.money(v.annual / 52 / 5)],
      ['Hourly rate', H.money(v.annual / 52 / v.hours)]
    ], 'Gross pay before tax and deductions, based on 52 weeks a year.');
  },
  formula: 'Monthly = Annual ÷ 12. Weekly = Annual ÷ 52. Hourly = Annual ÷ 52 ÷ hours per week.',
  explanation: 'Breaking an annual salary into monthly, weekly and hourly figures makes job offers easier to compare with hourly-paid roles. The hourly rate depends on your actual working hours, so unpaid overtime quietly lowers it. Figures are gross, before tax and other deductions.',
  example: { inputs:{annual:52000,hours:40}, text:'$52,000 a year is $1,000 a week, and at 40 hours a week that is $25.00 an hour; monthly pay is $4,333.33.', result:'$4,333.33' },
  faqs: [
    ['Why is biweekly pay not half of monthly?','There are 26 biweekly periods but only 12 months, so two months a year contain three paycheques.'],
    ['Does this include bonuses?','No. Add expected annual bonuses to the salary first if you want them included.']
  ],
  related: ['hourly-pay-calculator','overtime-calculator','commission-calculator'],
  tests: [
    { inputs:{annual:52000,hours:40}, expect:'$4,333.33' },
    { inputs:{annual:78000,hours:37.5}, expect:'$6,500.00' },
    { inputs:{annual:0,hours:40}, expect:'$0.00' },
    { inputs:{annual:52000,hours:0}, error:true }
  ]
},
{
  slug: 'hourly-pay-calculator', name: 'Hourly Pay Calculator', cat: 'F',
  short: 'Turn an hourly rate into weekly, monthly and annual earnings.',
  keywords: 'hourly pay calculator, hourly to salary, wage calculator',
  inputs: [
    { id:'rate', label:'Hourly rate', type:'number', default:25, min:0, step:'any', unit:'$' },
    { id:'hours', label:'Hours per week', type:'number', default:40, min:0, step:'any' }
  ],
  compute: function (v) {
    if (!H.isNum(v.rate) || !H.isNum(v.hours)) return H.err('Please enter hourly rate and hours per week.');
    if (v.rate < 0 || v.hours < 0) return H.err('Rate and hours cannot be negative.');
    var weekly = v.rate * v.hours;
    var annual = weekly * 52;
    return H.ok('Annual pay', H.money(annual), [
      ['Weekly pay', H.money(weekly)],
      ['Monthly pay', H.money(annual / 12)],
      ['Biweekly pay', H.money(weekly * 2)]
    ], 'Gross pay before tax, assuming 52 paid weeks. Unpaid time off reduces the annual figure.');
  },
  formula: 'Weekly = Hourly rate × Hours per week. Annual = Weekly × 52. Monthly = Annual ÷ 12.',
  explanation: 'Converting an hourly wage to an annual salary helps compare it with salaried job offers. The annual figure assumes you work every week, so subtract unpaid holidays or sick days for a realistic total. Overtime at premium rates would add to these figures.',
  example: { inputs:{rate:25,hours:40}, text:'$25 an hour for 40 hours a week: $1,000 weekly, $52,000.00 a year.', result:'$52,000.00' },
  faqs: [
    ['How do unpaid weeks change the total?','Each unpaid week removes one weekly amount — two unpaid weeks at $1,000 a week means $50,000 a year.'],
    ['Is this before or after tax?','Before tax and deductions. Your take-home pay will be lower.']
  ],
  related: ['salary-calculator','overtime-calculator','freelance-rate-calculator'],
  tests: [
    { inputs:{rate:25,hours:40}, expect:'$52,000.00' },
    { inputs:{rate:18.50,hours:35}, expect:'$33,670.00' },
    { inputs:{rate:25,hours:0}, expect:'$0.00' },
    { inputs:{rate:-25,hours:40}, error:true }
  ]
},
{
  slug: 'overtime-calculator', name: 'Overtime Calculator', cat: 'F',
  short: 'Calculate pay with overtime hours at time-and-a-half or double.',
  keywords: 'overtime calculator, time and a half, overtime pay',
  inputs: [
    { id:'rate', label:'Hourly rate', type:'number', default:20, min:0, step:'any', unit:'$' },
    { id:'regular', label:'Regular hours', type:'number', default:40, min:0, step:'any' },
    { id:'overtime', label:'Overtime hours', type:'number', default:5, min:0, step:'any' },
    { id:'multiplier', label:'Overtime multiplier', type:'select', default:'1.5', options:[['1.5','Time and a half (1.5×)'],['2','Double time (2×)']] }
  ],
  compute: function (v) {
    if (!H.isNum(v.rate) || !H.isNum(v.regular) || !H.isNum(v.overtime)) return H.err('Please fill in rate and hours.');
    if (v.rate < 0 || v.regular < 0 || v.overtime < 0) return H.err('Rate and hours cannot be negative.');
    var mult = Number(v.multiplier) || 1.5;
    var regPay = v.rate * v.regular;
    var otRate = v.rate * mult;
    var otPay = otRate * v.overtime;
    return H.ok('Total pay', H.money(regPay + otPay), [
      ['Regular pay', H.money(regPay)],
      ['Overtime rate', H.money(otRate) + ' / hour'],
      ['Overtime pay', H.money(otPay)]
    ], 'Gross pay before tax and deductions.');
  },
  formula: 'Total = (Hourly rate × Regular hours) + (Hourly rate × Multiplier × Overtime hours).',
  explanation: 'Overtime premium rates reward hours beyond the standard week — commonly time-and-a-half, sometimes double time for weekends or holidays. Rules on when overtime applies vary by country, state and contract. Check your employment terms for the threshold and multiplier that apply to you.',
  example: { inputs:{rate:20,regular:40,overtime:5,multiplier:'1.5'}, text:'40 hours at $20 is $800, plus 5 overtime hours at $30 is $150, totalling $950.00.', result:'$950.00' },
  faqs: [
    ['What is time-and-a-half?','Your normal hourly rate plus half again — a $20 rate becomes $30 for overtime hours.'],
    ['Are salaried staff entitled to overtime?','It depends on local law and your contract; some salaried roles are exempt from overtime rules.']
  ],
  related: ['hourly-pay-calculator','salary-calculator','commission-calculator'],
  tests: [
    { inputs:{rate:20,regular:40,overtime:5,multiplier:'1.5'}, expect:'$950.00' },
    { inputs:{rate:22.50,regular:40,overtime:4,multiplier:'2'}, expect:'$1,080.00' },
    { inputs:{rate:20,regular:40,overtime:0,multiplier:'1.5'}, expect:'$800.00' },
    { inputs:{rate:20,regular:-40,overtime:5,multiplier:'1.5'}, error:true }
  ]
},
{
  slug: 'freelance-rate-calculator', name: 'Freelance Rate Calculator', cat: 'F',
  short: 'Find the hourly rate you need to hit a target freelance income.',
  keywords: 'freelance rate calculator, hourly rate freelance, day rate',
  inputs: [
    { id:'income', label:'Desired annual income (take-home)', type:'number', default:60000, min:0, step:'any', unit:'$' },
    { id:'hours', label:'Billable hours per week', type:'number', default:30, min:0, step:'any' },
    { id:'weeks', label:'Working weeks per year', type:'number', default:48, min:0, step:'any' },
    { id:'expenses', label:'Business expenses', type:'number', default:10, min:0, step:'any', unit:'%' },
    { id:'tax', label:'Tax to set aside', type:'number', default:20, min:0, step:'any', unit:'%' }
  ],
  compute: function (v) {
    if (!H.isNum(v.income) || !H.isNum(v.hours) || !H.isNum(v.weeks) || !H.isNum(v.expenses) || !H.isNum(v.tax)) return H.err('Please fill in all fields.');
    if (v.income < 0 || v.expenses < 0 || v.tax < 0) return H.err('Income, expenses and tax cannot be negative.');
    if (v.hours <= 0 || v.weeks <= 0) return H.err('Billable hours and weeks must be greater than zero.');
    if (v.expenses + v.tax >= 100) return H.err('Expenses plus tax must be less than 100%.');
    var grossNeeded = v.income / (1 - (v.expenses + v.tax) / 100);
    var billable = v.hours * v.weeks;
    var rate = grossNeeded / billable;
    return H.ok('Hourly rate needed', H.money(rate), [
      ['Day rate (8 hours)', H.money(rate * 8)],
      ['Gross income to bill', H.money(grossNeeded)],
      ['Billable hours per year', H.fmt(billable, 0)]
    ], 'Estimate only. Tax rules vary; consider professional advice for your situation.');
  },
  formula: 'Gross to bill = Desired income ÷ (1 − (expenses % + tax %) ÷ 100). Hourly rate = Gross ÷ (billable hours per week × weeks per year).',
  explanation: 'Freelancers must cover tax, expenses, holidays and non-billable admin time from the hours they can actually charge for. That is why a freelance hourly rate looks much higher than an equivalent salary rate. Be honest about billable hours — most people cannot bill a full 40-hour week.',
  example: { inputs:{income:60000,hours:30,weeks:48,expenses:10,tax:20}, text:'To take home $60,000 with 30% for expenses and tax, bill $85,714 over 1,440 hours: $59.52 per hour.', result:'$59.52' },
  faqs: [
    ['Why is my rate higher than a salary equivalent?','Because it must fund tax, expenses, unpaid leave, sick days and time spent finding work.'],
    ['How many billable hours is realistic?','Many freelancers bill 20–30 hours a week once admin, marketing and meetings are counted.']
  ],
  related: ['hourly-pay-calculator','salary-calculator','invoice-calculator'],
  tests: [
    { inputs:{income:60000,hours:30,weeks:48,expenses:10,tax:20}, expect:'$59.52' },
    { inputs:{income:50000,hours:25,weeks:50,expenses:0,tax:0}, expect:'$40.00' },
    { inputs:{income:0,hours:30,weeks:48,expenses:10,tax:20}, expect:'$0.00' },
    { inputs:{income:60000,hours:30,weeks:48,expenses:60,tax:50}, error:true }
  ]
},
{
  slug: 'invoice-calculator', name: 'Invoice Calculator', cat: 'F',
  short: 'Build an invoice total with quantity, discount and tax included.',
  keywords: 'invoice calculator, invoice total, bill calculator tax discount',
  inputs: [
    { id:'quantity', label:'Quantity', type:'number', default:10, min:0, step:'any' },
    { id:'unitPrice', label:'Unit price', type:'number', default:20, min:0, step:'any', unit:'$' },
    { id:'discount', label:'Discount', type:'number', default:10, min:0, max:100, step:'any', unit:'%' },
    { id:'tax', label:'Tax rate', type:'number', default:5, min:0, step:'any', unit:'%' }
  ],
  compute: function (v) {
    if (!H.isNum(v.quantity) || !H.isNum(v.unitPrice) || !H.isNum(v.discount) || !H.isNum(v.tax)) return H.err('Please fill in all fields.');
    if (v.quantity < 0 || v.unitPrice < 0 || v.tax < 0) return H.err('Quantity, price and tax cannot be negative.');
    if (v.discount < 0 || v.discount > 100) return H.err('Discount must be between 0% and 100%.');
    var subtotal = v.quantity * v.unitPrice;
    var discountAmt = subtotal * v.discount / 100;
    var taxable = subtotal - discountAmt;
    var taxAmt = taxable * v.tax / 100;
    return H.ok('Invoice total', H.money(taxable + taxAmt), [
      ['Subtotal', H.money(subtotal)],
      ['Discount', '-' + H.money(discountAmt)],
      ['Tax', H.money(taxAmt)]
    ], 'Tax is calculated on the discounted amount.');
  },
  formula: 'Subtotal = Quantity × Unit price. Total = Subtotal × (1 − Discount ÷ 100) × (1 + Tax ÷ 100).',
  explanation: 'A clear invoice shows the subtotal, any discount, the tax charged and the final total, so clients can see exactly what they are paying for. Tax is normally applied after discounts. Keep invoice numbers, dates and payment terms on the document itself for your records.',
  example: { inputs:{quantity:10,unitPrice:20,discount:10,tax:5}, text:'10 × $20 = $200, less 10% discount is $180, plus 5% tax ($9) gives $189.00.', result:'$189.00' },
  faqs: [
    ['Is tax charged before or after discount?','In most places tax applies to the discounted price the customer actually pays.'],
    ['Can I invoice several items?','Calculate each line separately and add the totals, applying the same tax rate where it applies.']
  ],
  related: ['revenue-calculator','vat-calculator','sales-tax-calculator'],
  tests: [
    { inputs:{quantity:10,unitPrice:20,discount:10,tax:5}, expect:'$189.00' },
    { inputs:{quantity:3,unitPrice:49.99,discount:0,tax:20}, expect:'$179.96' },
    { inputs:{quantity:0,unitPrice:20,discount:10,tax:5}, expect:'$0.00' },
    { inputs:{quantity:10,unitPrice:20,discount:150,tax:5}, error:true }
  ]
},
{
  slug: 'business-growth-calculator', name: 'Business Growth Calculator', cat: 'F',
  short: 'Measure total growth and compound annual growth rate (CAGR).',
  keywords: 'business growth calculator, growth rate, cagr calculator',
  inputs: [
    { id:'start', label:'Starting value', type:'number', default:1000, min:0, step:'any', unit:'$' },
    { id:'end', label:'Ending value', type:'number', default:2000, min:0, step:'any', unit:'$' },
    { id:'periods', label:'Number of periods (e.g. years)', type:'number', default:5, min:0, step:'any' }
  ],
  compute: function (v) {
    if (!H.isNum(v.start) || !H.isNum(v.end) || !H.isNum(v.periods)) return H.err('Please fill in all fields.');
    if (v.start <= 0) return H.err('Starting value must be greater than zero.');
    if (v.end < 0) return H.err('Ending value cannot be negative.');
    if (v.periods <= 0) return H.err('Number of periods must be greater than zero.');
    var growth = (v.end - v.start) / v.start * 100;
    var cagr = (Math.pow(v.end / v.start, 1 / v.periods) - 1) * 100;
    return H.ok('Total growth', H.pct(growth), [
      ['Change in value', H.money(v.end - v.start)],
      ['CAGR per period', H.pct(cagr)],
      ['Periods', H.fmt(v.periods)]
    ], 'CAGR smooths growth into a steady rate; actual growth may have varied each period.');
  },
  formula: 'Growth % = (Ending − Starting) ÷ Starting × 100%. CAGR = (Ending ÷ Starting)^(1 ÷ periods) − 1.',
  explanation: 'Total growth tells you how far a value moved; CAGR turns that into an average per-period rate so different time spans can be compared fairly. Doubling in five years is about 14.87% a year compounded, not 20%. CAGR hides ups and downs along the way, so look at yearly figures too.',
  example: { inputs:{start:1000,end:2000,periods:5}, text:'Growing from $1,000 to $2,000 is 100% total growth, a CAGR of about 14.87% per period.', result:'100%' },
  faqs: [
    ['Why use CAGR instead of a simple average?','CAGR accounts for compounding, so it is the steady rate that would produce the same start-to-end result.'],
    ['Can growth be negative?','Yes. If the ending value is lower, both total growth and CAGR come out negative.']
  ],
  related: ['roi-calculator','revenue-calculator','business-profit-calculator'],
  tests: [
    { inputs:{start:1000,end:2000,periods:5}, expect:'100%' },
    { inputs:{start:500,end:750,periods:2}, expect:'50%' },
    { inputs:{start:1000,end:1000,periods:3}, expect:'0%' },
    { inputs:{start:0,end:2000,periods:5}, error:true }
  ]
}
]);

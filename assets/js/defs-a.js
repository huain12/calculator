/* Math Calculators definitions */

var H = window.H;
window.CALC_DEFS = (window.CALC_DEFS || []).concat([
{
  slug: 'basic-calculator', name: 'Basic Calculator', cat: 'A', keypad: 'basic',
  short: 'Add, subtract, multiply and divide with a simple on-screen keypad.',
  keywords: 'basic calculator, simple calculator, add subtract multiply divide, online calculator',
  inputs: [],
  compute: function (v) { return H.ok('Result', '0', [], ''); },
  formula: 'Addition: a + b. Subtraction: a − b. Multiplication: a × b. Division: a ÷ b (b must not be zero).',
  explanation: 'This basic calculator handles the four everyday arithmetic operations with a familiar keypad layout. Tap the numbers and operator keys, then press equals to see the result, just like a pocket calculator.',
  example: { inputs: {}, text: 'Pressing 7, +, 5, then = gives 7 + 5 = 12.', result: '0' },
  faqs: [
    ['Can I use my keyboard with this calculator?', 'Yes, on most devices you can type numbers and the +, -, * and / keys, then press Enter for equals.'],
    ['What happens if I divide by zero?', 'Division by zero is undefined, so the calculator shows an error instead of a number. Clear it and try a different divisor.'],
    ['Does it follow the order of operations?', 'A basic keypad works left to right as you press keys. For brackets and powers, use the scientific calculator instead.']
  ],
  related: ['scientific-calculator', 'percentage-calculator', 'decimal-calculator'],
  tests: []
},
{
  slug: 'scientific-calculator', name: 'Scientific Calculator', cat: 'A', keypad: 'scientific',
  short: 'Powers, roots, logarithms, trigonometry and constants on one keypad.',
  keywords: 'scientific calculator, trig calculator, log calculator, square root, powers',
  inputs: [],
  compute: function (v) { return H.ok('Result', '0', [], ''); },
  formula: 'Includes x², √x, x^y, log (base 10), ln (base e), sin, cos, tan, π ≈ 3.14159 and e ≈ 2.71828.',
  explanation: 'This scientific calculator adds powers, roots, logarithms and trigonometry to the basic operations, which makes it suitable for school, college and engineering work. It respects the standard order of operations, so brackets and powers are worked out before multiplication and addition.',
  example: { inputs: {}, text: 'Pressing 9, then the √ key gives √9 = 3.', result: '0' },
  faqs: [
    ['Are angles in degrees or radians?', 'Check the DEG/RAD indicator on the keypad before using sin, cos or tan, and switch it to match your problem.'],
    ['What is the difference between log and ln?', 'Log usually means base 10, while ln is the natural logarithm with base e (about 2.71828).'],
    ['Why does the square root of a negative number error?', 'No real number squares to a negative value, so the square root of a negative number is not a real result.']
  ],
  related: ['basic-calculator', 'exponent-calculator', 'logarithm-calculator', 'square-root-calculator'],
  tests: []
},
{
  slug: 'percentage-calculator', name: 'Percentage Calculator', cat: 'A',
  short: 'Find percentages, percentage change and part-of-whole values instantly.',
  keywords: 'percentage calculator, percent change, what percent of, percent of a number',
  inputs: [
    { id: 'mode', label: 'Calculation type', type: 'select', default: 'of', options: [['of', 'What is X% of Y?'], ['is', 'X is what % of Y?'], ['change', 'Percentage change from X to Y']] },
    { id: 'x', label: 'X', type: 'number', default: 20, step: 'any' },
    { id: 'y', label: 'Y', type: 'number', default: 150, step: 'any' }
  ],
  compute: function (v) {
    if (!H.isNum(v.x) || !H.isNum(v.y)) return H.err('Please enter both X and Y as numbers.');
    if (v.mode === 'of') {
      var r = v.x / 100 * v.y;
      return H.ok(H.fmt(v.x) + '% of ' + H.fmt(v.y), H.fmt(r), [
        ['Decimal multiplier', H.fmt(v.x / 100, 4)],
        ['Remaining ' + H.fmt(100 - v.x) + '% of ' + H.fmt(v.y), H.fmt(v.y - r)],
        ['Calculation', H.fmt(v.x / 100, 4) + ' × ' + H.fmt(v.y)]
      ], '');
    }
    if (v.mode === 'is') {
      if (v.y === 0) return H.err('Y cannot be zero when working out what percentage X is of Y.');
      var p = v.x / v.y * 100;
      return H.ok(H.fmt(v.x) + ' as a percentage of ' + H.fmt(v.y), H.pct(p), [
        ['Fraction', H.fmt(v.x) + ' / ' + H.fmt(v.y)],
        ['Decimal value', H.fmt(v.x / v.y, 4)],
        ['Difference (Y − X)', H.fmt(v.y - v.x)]
      ], '');
    }
    if (v.x === 0) return H.err('The starting value X cannot be zero for a percentage change.');
    var c = (v.y - v.x) / Math.abs(v.x) * 100;
    return H.ok('Percentage change', H.pct(c), [
      ['Change amount', H.fmt(v.y - v.x)],
      ['Direction', v.y > v.x ? 'Increase' : (v.y < v.x ? 'Decrease' : 'No change')],
      ['New value as % of original', H.pct(v.y / v.x * 100)]
    ], '');
  },
  formula: 'X% of Y = (X / 100) × Y. X as a percentage of Y = (X / Y) × 100. Percentage change = ((Y − X) / |X|) × 100.',
  explanation: 'Percentages compare a part with a whole out of one hundred, which makes discounts, marks and growth rates easy to compare. Choose the calculation type, enter the two values, and the result updates with a short breakdown.',
  example: { inputs: { mode: 'of', x: 20, y: 150 }, text: '20% of 150 = 0.20 × 150 = 30.', result: '30' },
  faqs: [
    ['How do I calculate a percentage increase?', 'Subtract the original value from the new value, divide by the original, then multiply by 100. A rise from 100 to 125 is a 25% increase.'],
    ['Can a percentage be more than 100%?', 'Yes. If the part is larger than the whole, the percentage is over 100%; for example, 150 is 150% of 100.'],
    ['What is 15% as a decimal?', 'Divide by 100, so 15% is 0.15. Multiplying a number by 0.15 gives 15% of it.']
  ],
  related: ['percentage-increase-calculator', 'percentage-decrease-calculator', 'sale-price-calculator'],
  tests: [
    { inputs: { mode: 'of', x: 20, y: 150 }, expect: '30' },
    { inputs: { mode: 'is', x: 30, y: 150 }, expect: '20%' },
    { inputs: { mode: 'change', x: 100, y: 125 }, expect: '25%' },
    { inputs: { mode: 'of', x: 12.5, y: 80 }, expect: '10' },
    { inputs: { mode: 'of', x: 0, y: 150 }, expect: '0' },
    { inputs: { mode: 'is', x: 10, y: 0 }, error: true }
  ]
},
{
  slug: 'fraction-calculator', name: 'Fraction Calculator', cat: 'A',
  short: 'Add, subtract, multiply and divide fractions with simplified answers.',
  keywords: 'fraction calculator, add fractions, simplify fractions, fraction to decimal',
  inputs: [
    { id: 'n1', label: 'First numerator', type: 'number', default: 1, step: 'any' },
    { id: 'd1', label: 'First denominator', type: 'number', default: 2, step: 'any' },
    { id: 'op', label: 'Operation', type: 'select', default: 'add', options: [['add', 'Add (+)'], ['sub', 'Subtract (−)'], ['mul', 'Multiply (×)'], ['div', 'Divide (÷)']] },
    { id: 'n2', label: 'Second numerator', type: 'number', default: 1, step: 'any' },
    { id: 'd2', label: 'Second denominator', type: 'number', default: 3, step: 'any' }
  ],
  compute: function (v) {
    if (!H.isNum(v.n1) || !H.isNum(v.d1) || !H.isNum(v.n2) || !H.isNum(v.d2)) return H.err('Please enter all four parts of the fractions.');
    if (v.d1 === 0 || v.d2 === 0) return H.err('A denominator cannot be zero.');
    if (v.op === 'div' && v.n2 === 0) return H.err('You cannot divide by a fraction that equals zero.');
    var n, d;
    if (v.op === 'add') { n = v.n1 * v.d2 + v.n2 * v.d1; d = v.d1 * v.d2; }
    else if (v.op === 'sub') { n = v.n1 * v.d2 - v.n2 * v.d1; d = v.d1 * v.d2; }
    else if (v.op === 'mul') { n = v.n1 * v.n2; d = v.d1 * v.d2; }
    else { n = v.n1 * v.d2; d = v.d1 * v.n2; }
    if (d < 0) { n = -n; d = -d; }
    var dec = n / d;
    var sn = n, sd = d;
    if (Number.isInteger(n) && Number.isInteger(d)) {
      var g = H.gcd(n, d) || 1; sn = n / g; sd = d / g;
    }
    var fracText = sd === 1 ? H.fmt(sn, 0) : H.fmt(sn, 0) + '/' + H.fmt(sd, 0);
    var mixed = '—';
    if (sd !== 1 && Math.abs(sn) > sd) {
      var whole = Math.trunc(sn / sd), rem = Math.abs(sn % sd);
      mixed = H.fmt(whole, 0) + ' ' + H.fmt(rem, 0) + '/' + H.fmt(sd, 0);
    }
    return H.ok('Simplified result', fracText, [
      ['Decimal value', H.fmt(dec, 4)],
      ['As a percentage', H.pct(dec * 100)],
      ['Mixed number', mixed],
      ['First fraction as decimal', H.fmt(v.n1 / v.d1, 4)],
      ['Second fraction as decimal', H.fmt(v.n2 / v.d2, 4)]
    ], '');
  },
  formula: 'a/b + c/d = (ad + bc) / bd. a/b − c/d = (ad − bc) / bd. a/b × c/d = ac / bd. a/b ÷ c/d = ad / bc. Results are divided by their greatest common divisor to simplify.',
  explanation: 'Enter two fractions and pick an operation to get the answer in its simplest form, along with its decimal and percentage equivalents. Simplifying matters because 2/4 and 1/2 are the same value, and the smaller numbers are easier to use in the next step.',
  example: { inputs: { n1: 1, d1: 2, op: 'add', n2: 1, d2: 3 }, text: '1/2 + 1/3 = 3/6 + 2/6 = 5/6, which is about 0.8333.', result: '5/6' },
  faqs: [
    ['How do I simplify a fraction?', 'Divide the numerator and denominator by their greatest common divisor. For 6/8 the GCD is 2, giving 3/4.'],
    ['Why do fractions need a common denominator to add?', 'The pieces must be the same size before they can be counted together, so both fractions are rewritten over a shared denominator first.'],
    ['How do I turn a fraction into a decimal?', 'Divide the numerator by the denominator. For example, 3/4 = 3 ÷ 4 = 0.75.']
  ],
  related: ['decimal-calculator', 'ratio-calculator', 'percentage-calculator', 'gcd-calculator'],
  tests: [
    { inputs: { n1: 1, d1: 2, op: 'add', n2: 1, d2: 3 }, expect: '5/6' },
    { inputs: { n1: 3, d1: 4, op: 'sub', n2: 1, d2: 4 }, expect: '1/2' },
    { inputs: { n1: 2, d1: 3, op: 'mul', n2: 3, d2: 4 }, expect: '1/2' },
    { inputs: { n1: 1, d1: 2, op: 'div', n2: 1, d2: 4 }, expect: '2' },
    { inputs: { n1: 0, d1: 5, op: 'add', n2: 0, d2: 7 }, expect: '0' },
    { inputs: { n1: 1, d1: 0, op: 'add', n2: 1, d2: 3 }, error: true }
  ]
},
{
  slug: 'decimal-calculator', name: 'Decimal Calculator', cat: 'A',
  short: 'Work with decimal numbers and see results rounded to different places.',
  keywords: 'decimal calculator, add decimals, multiply decimals, rounding decimals',
  inputs: [
    { id: 'a', label: 'First number', type: 'number', default: 12.5, step: 'any' },
    { id: 'op', label: 'Operation', type: 'select', default: 'add', options: [['add', 'Add (+)'], ['sub', 'Subtract (−)'], ['mul', 'Multiply (×)'], ['div', 'Divide (÷)']] },
    { id: 'b', label: 'Second number', type: 'number', default: 3.25, step: 'any' }
  ],
  compute: function (v) {
    if (!H.isNum(v.a) || !H.isNum(v.b)) return H.err('Please enter both numbers.');
    if (v.op === 'div' && v.b === 0) return H.err('You cannot divide by zero.');
    var r = v.op === 'add' ? v.a + v.b : v.op === 'sub' ? v.a - v.b : v.op === 'mul' ? v.a * v.b : v.a / v.b;
    if (!H.isNum(r)) return H.err('That calculation does not produce a finite number.');
    var sym = v.op === 'add' ? '+' : v.op === 'sub' ? '−' : v.op === 'mul' ? '×' : '÷';
    return H.ok(H.fmt(v.a, 4) + ' ' + sym + ' ' + H.fmt(v.b, 4), H.fmt(r, 6), [
      ['Rounded to 2 decimal places', H.fmtFixed(r, 2)],
      ['Rounded to 4 decimal places', H.fmtFixed(r, 4)],
      ['Rounded to a whole number', H.fmt(r, 0)],
      ['Whole-number part', H.fmt(Math.trunc(r), 0)]
    ], '');
  },
  formula: 'Decimals are added and subtracted with the decimal points lined up. For multiplication, count the total decimal places in both numbers. Division continues until the required accuracy is reached.',
  explanation: 'This calculator performs the four operations on decimal numbers and shows the answer rounded to two and four decimal places as well as to a whole number. That makes it handy for money, measurements and school work where the required precision matters.',
  example: { inputs: { a: 12.5, op: 'add', b: 3.25 }, text: '12.5 + 3.25 = 15.75.', result: '15.75' },
  faqs: [
    ['How do I round to two decimal places?', 'Look at the third decimal digit. If it is 5 or more, round the second digit up; otherwise leave it as it is.'],
    ['Why is 0.1 + 0.2 not exactly 0.3 on a computer?', 'Computers store decimals in binary, so some values are held as very close approximations. The display here rounds away that tiny error.'],
    ['How many decimal places should money have?', 'Two decimal places, representing cents or pence, is standard for prices and payments.']
  ],
  related: ['fraction-calculator', 'basic-calculator', 'percentage-calculator'],
  tests: [
    { inputs: { a: 12.5, op: 'add', b: 3.25 }, expect: '15.75' },
    { inputs: { a: 7.5, op: 'mul', b: 2 }, expect: '15' },
    { inputs: { a: 10, op: 'div', b: 4 }, expect: '2.5' },
    { inputs: { a: 0.1, op: 'add', b: 0.2 }, expect: '0.3' },
    { inputs: { a: 0, op: 'sub', b: 0 }, expect: '0' },
    { inputs: { a: 5, op: 'div', b: 0 }, error: true }
  ]
},
{
  slug: 'ratio-calculator', name: 'Ratio Calculator', cat: 'A',
  short: 'Simplify a ratio and split a total amount in that proportion.',
  keywords: 'ratio calculator, simplify ratio, ratio sharing, proportion calculator',
  inputs: [
    { id: 'a', label: 'Ratio part A', type: 'number', default: 6, step: 'any' },
    { id: 'b', label: 'Ratio part B', type: 'number', default: 9, step: 'any' },
    { id: 'total', label: 'Total amount to split', type: 'number', default: 100, step: 'any', help: 'The total is shared in the ratio A:B.' }
  ],
  compute: function (v) {
    if (!H.isNum(v.a) || !H.isNum(v.b) || !H.isNum(v.total)) return H.err('Please enter both ratio parts and a total.');
    if (v.a < 0 || v.b < 0) return H.err('Ratio parts cannot be negative.');
    if (v.a === 0 && v.b === 0) return H.err('Both ratio parts cannot be zero.');
    var scale = 10000;
    var ai = Math.round(v.a * scale), bi = Math.round(v.b * scale);
    var g = H.gcd(ai, bi) || 1;
    var sa = ai / g, sb = bi / g;
    var parts = v.a + v.b;
    var shareA = v.total * v.a / parts, shareB = v.total * v.b / parts;
    return H.ok('Simplified ratio', H.fmt(sa, 0) + ':' + H.fmt(sb, 0), [
      ['Share for A', H.fmt(shareA)],
      ['Share for B', H.fmt(shareB)],
      ['A as a percentage of the total', H.pct(v.a / parts * 100)],
      ['B as a percentage of the total', H.pct(v.b / parts * 100)],
      ['Total parts', H.fmt(parts)]
    ], '');
  },
  formula: 'Simplify A:B by dividing both parts by their greatest common divisor. To split a total T, A receives T × A/(A+B) and B receives T × B/(A+B).',
  explanation: 'A ratio compares two quantities in proportion, such as ingredients in a recipe or money shared between two people. This calculator reduces the ratio to its simplest form and also splits any total amount between the two parts.',
  example: { inputs: { a: 6, b: 9, total: 100 }, text: '6:9 simplifies to 2:3, so 100 splits into 40 and 60.', result: '2:3' },
  faqs: [
    ['How do I simplify a ratio?', 'Divide both sides by their greatest common divisor. For 6:9 the GCD is 3, giving 2:3.'],
    ['What does a ratio of 2:3 mean?', 'For every 2 units of the first quantity there are 3 units of the second, so the total is split into 5 equal parts.'],
    ['Can a ratio contain decimals?', 'Yes. Multiply both sides to clear the decimals first, for example 2.5:5 becomes 25:50, which simplifies to 1:2.']
  ],
  related: ['ratio-simplifier', 'fraction-calculator', 'percentage-calculator'],
  tests: [
    { inputs: { a: 6, b: 9, total: 100 }, expect: '2:3' },
    { inputs: { a: 4, b: 6, total: 50 }, expect: '20' },
    { inputs: { a: 2.5, b: 5, total: 90 }, expect: '1:2' },
    { inputs: { a: 1, b: 3, total: 100 }, expect: '1:3' },
    { inputs: { a: 0, b: 5, total: 50 }, expect: '0:1' },
    { inputs: { a: 0, b: 0, total: 50 }, error: true }
  ]
},
{
  slug: 'average-calculator', name: 'Average Calculator', cat: 'A',
  short: 'Find the average, sum, count, minimum and maximum of a list of numbers.',
  keywords: 'average calculator, mean of numbers, average of a list',
  inputs: [
    { id: 'list', label: 'Numbers', type: 'text', default: '10, 20, 30, 40', placeholder: 'e.g. 10, 20, 30, 40', help: 'Separate numbers with commas or spaces.' }
  ],
  compute: function (v) {
    var nums = H.parseList(v.list);
    if (!nums) return H.err('Please enter a list of numbers separated by commas, for example 10, 20, 30.');
    var sum = 0, min = nums[0], max = nums[0];
    for (var i = 0; i < nums.length; i++) { sum += nums[i]; if (nums[i] < min) min = nums[i]; if (nums[i] > max) max = nums[i]; }
    return H.ok('Average', H.fmt(sum / nums.length, 4), [
      ['Sum', H.fmt(sum, 4)],
      ['Count', H.fmt(nums.length, 0)],
      ['Minimum', H.fmt(min, 4)],
      ['Maximum', H.fmt(max, 4)],
      ['Range (max − min)', H.fmt(max - min, 4)]
    ], '');
  },
  formula: 'Average = sum of all values ÷ number of values.',
  explanation: 'The average, also called the arithmetic mean, spreads the total of a set of numbers evenly across every value. It is the quickest way to summarise test scores, temperatures, prices or any other list of measurements.',
  example: { inputs: { list: '10, 20, 30, 40' }, text: '(10 + 20 + 30 + 40) ÷ 4 = 100 ÷ 4 = 25.', result: '25' },
  faqs: [
    ['What is the difference between average and mean?', 'In everyday use they mean the same thing: add the values and divide by how many there are.'],
    ['Can one very large value skew the average?', 'Yes, outliers pull the average towards them. The median is often a better summary when extreme values are present.'],
    ['How do I average percentages?', 'Add the percentages and divide by the count only if each is based on the same total; otherwise weight them by their group sizes.']
  ],
  related: ['mean-calculator', 'median-calculator', 'mode-calculator', 'standard-deviation-calculator'],
  tests: [
    { inputs: { list: '10, 20, 30, 40' }, expect: '25' },
    { inputs: { list: '1.5, 2.5' }, expect: '2' },
    { inputs: { list: '7' }, expect: '7' },
    { inputs: { list: '0, 0, 0' }, expect: '0' },
    { inputs: { list: '2, 4, 9' }, expect: '5' },
    { inputs: { list: 'abc' }, error: true }
  ]
},
{
  slug: 'mean-calculator', name: 'Mean Calculator', cat: 'A',
  short: 'Arithmetic mean of a list, with sum, count and geometric mean.',
  keywords: 'mean calculator, arithmetic mean, geometric mean calculator',
  inputs: [
    { id: 'list', label: 'Numbers', type: 'text', default: '4, 8, 15, 16, 23, 42', placeholder: 'e.g. 4, 8, 15, 16', help: 'Separate numbers with commas or spaces.' }
  ],
  compute: function (v) {
    var nums = H.parseList(v.list);
    if (!nums) return H.err('Please enter a list of numbers separated by commas, for example 4, 8, 15.');
    var sum = 0, logSum = 0, allPos = true;
    for (var i = 0; i < nums.length; i++) {
      sum += nums[i];
      if (nums[i] > 0) logSum += Math.log(nums[i]); else allPos = false;
    }
    var geo = allPos ? Math.exp(logSum / nums.length) : null;
    return H.ok('Arithmetic mean', H.fmt(sum / nums.length, 4), [
      ['Sum', H.fmt(sum, 4)],
      ['Count', H.fmt(nums.length, 0)],
      ['Geometric mean', geo === null ? '— (needs all values above zero)' : H.fmt(geo, 4)],
      ['Minimum', H.fmt(Math.min.apply(null, nums), 4)],
      ['Maximum', H.fmt(Math.max.apply(null, nums), 4)]
    ], '');
  },
  formula: 'Arithmetic mean = (x₁ + x₂ + … + xₙ) ÷ n. Geometric mean = the n-th root of (x₁ × x₂ × … × xₙ), for positive values.',
  explanation: 'The arithmetic mean is the familiar average: add every value and divide by the count. The geometric mean, shown when all values are positive, is better for growth rates and ratios because it averages by multiplication instead of addition.',
  example: { inputs: { list: '4, 8, 15, 16, 23, 42' }, text: 'The sum is 108 and there are 6 values, so the mean is 108 ÷ 6 = 18.', result: '18' },
  faqs: [
    ['When should I use the geometric mean?', 'Use it for average growth rates, investment returns and ratios, where values multiply rather than add.'],
    ['Why is there no geometric mean for zero or negative values?', 'The geometric mean uses roots and logarithms, which are not defined for zero or negative numbers in real arithmetic.'],
    ['Is the mean always one of the numbers in the list?', 'No. The mean of 2 and 4 is 3, which is not in the list, although it always lies between the minimum and maximum.']
  ],
  related: ['average-calculator', 'median-calculator', 'standard-deviation-calculator'],
  tests: [
    { inputs: { list: '4, 8, 15, 16, 23, 42' }, expect: '18' },
    { inputs: { list: '2, 4, 8' }, expect: '4.6667' },
    { inputs: { list: '10, 20, 30' }, expect: '20' },
    { inputs: { list: '0, 10' }, expect: '5' },
    { inputs: { list: '5' }, expect: '5' },
    { inputs: { list: '' }, error: true }
  ]
},
{
  slug: 'median-calculator', name: 'Median Calculator', cat: 'A',
  short: 'Find the middle value of a list, with the sorted list shown.',
  keywords: 'median calculator, middle value, median of numbers',
  inputs: [
    { id: 'list', label: 'Numbers', type: 'text', default: '3, 7, 9, 12, 15', placeholder: 'e.g. 3, 7, 9, 12, 15', help: 'Separate numbers with commas or spaces. Order does not matter.' }
  ],
  compute: function (v) {
    var nums = H.parseList(v.list);
    if (!nums) return H.err('Please enter a list of numbers separated by commas, for example 3, 7, 9.');
    var sorted = nums.slice().sort(function (a, b) { return a - b; });
    var n = sorted.length, mid = Math.floor(n / 2);
    var median = n % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
    var sum = 0;
    for (var i = 0; i < n; i++) sum += sorted[i];
    var shown = sorted.map(function (x) { return H.fmt(x, 4); }).join(', ');
    return H.ok('Median', H.fmt(median, 4), [
      ['Sorted list', shown],
      ['Count', H.fmt(n, 0)],
      ['Mean (for comparison)', H.fmt(sum / n, 4)],
      ['Minimum', H.fmt(sorted[0], 4)],
      ['Maximum', H.fmt(sorted[n - 1], 4)]
    ], '');
  },
  formula: 'Sort the values. With an odd count the median is the middle value; with an even count it is the average of the two middle values.',
  explanation: 'The median is the middle value once the numbers are placed in order, so half the values lie below it and half above. Because it ignores extremes, it often describes incomes and house prices better than the mean.',
  example: { inputs: { list: '3, 7, 9, 12, 15' }, text: 'The list is already sorted and the middle of the five values is 9.', result: '9' },
  faqs: [
    ['How do I find the median with an even number of values?', 'Average the two middle values. For 1, 2, 3, 10 the middle pair is 2 and 3, so the median is 2.5.'],
    ['Median or mean: which should I use?', 'Use the median when outliers would distort the picture, and the mean when every value should count equally.'],
    ['Does the order I type the numbers in matter?', 'No. The calculator sorts the list before finding the middle value.']
  ],
  related: ['mean-calculator', 'mode-calculator', 'average-calculator'],
  tests: [
    { inputs: { list: '3, 7, 9, 12, 15' }, expect: '9' },
    { inputs: { list: '1, 2, 3, 10' }, expect: '2.5' },
    { inputs: { list: '5, 1, 3' }, expect: '3' },
    { inputs: { list: '0, 0, 10' }, expect: '0' },
    { inputs: { list: '1.5, 2.5, 3.5, 4.5' }, expect: '3' },
    { inputs: { list: 'one, two' }, error: true }
  ]
},
{
  slug: 'mode-calculator', name: 'Mode Calculator', cat: 'A',
  short: 'Find the most frequent value in a list, including multiple modes.',
  keywords: 'mode calculator, most frequent value, bimodal, multimodal',
  inputs: [
    { id: 'list', label: 'Numbers', type: 'text', default: '2, 3, 3, 5, 7, 7, 7, 9', placeholder: 'e.g. 2, 3, 3, 5, 7', help: 'Separate numbers with commas or spaces.' }
  ],
  compute: function (v) {
    var nums = H.parseList(v.list);
    if (!nums) return H.err('Please enter a list of numbers separated by commas, for example 2, 3, 3, 5.');
    var counts = {}, order = [];
    for (var i = 0; i < nums.length; i++) {
      var key = String(nums[i]);
      if (!(key in counts)) { counts[key] = 0; order.push(nums[i]); }
      counts[key]++;
    }
    var maxFreq = 0;
    order.forEach(function (x) { if (counts[String(x)] > maxFreq) maxFreq = counts[String(x)]; });
    var modes = order.filter(function (x) { return counts[String(x)] === maxFreq; })
      .sort(function (a, b) { return a - b; });
    var noMode = maxFreq === 1 && nums.length > 1;
    var headline = noMode ? 'No mode' : modes.map(function (x) { return H.fmt(x, 4); }).join(', ');
    return H.ok(noMode ? 'Mode' : (modes.length > 1 ? 'Modes' : 'Mode'), headline, [
      ['Highest frequency', H.fmt(maxFreq, 0) + (maxFreq === 1 ? ' time' : ' times')],
      ['Count of values', H.fmt(nums.length, 0)],
      ['Different values', H.fmt(order.length, 0)],
      ['Type', noMode ? 'No mode (all values appear once)' : modes.length === 1 ? 'Unimodal' : modes.length === 2 ? 'Bimodal' : 'Multimodal']
    ], '');
  },
  formula: 'Count how often each value appears. The mode is the value (or values) with the highest frequency.',
  explanation: 'The mode is the value that occurs most often in a set of data, which makes it the natural average for categories and sizes as well as numbers. A list can have one mode, several modes, or no mode at all when every value appears only once.',
  example: { inputs: { list: '2, 3, 3, 5, 7, 7, 7, 9' }, text: '7 appears three times, more than any other value, so the mode is 7.', result: '7' },
  faqs: [
    ['Can a list have more than one mode?', 'Yes. If two values tie for the highest frequency the data is bimodal, and with more tied values it is multimodal.'],
    ['What if every number appears once?', 'Then there is no mode, because no value is more frequent than the others.'],
    ['Is the mode useful for non-numeric data?', 'Very much so. The most common shoe size or favourite colour is a mode, even though a mean would make no sense.']
  ],
  related: ['median-calculator', 'mean-calculator', 'average-calculator'],
  tests: [
    { inputs: { list: '2, 3, 3, 5, 7, 7, 7, 9' }, expect: '7' },
    { inputs: { list: '1, 1, 2, 2, 3' }, expect: '1, 2' },
    { inputs: { list: '1, 2, 3, 4' }, expect: 'No mode' },
    { inputs: { list: '1.5, 1.5, 2' }, expect: '1.5' },
    { inputs: { list: '0, 0, 1' }, expect: '0' },
    { inputs: { list: 'x, y' }, error: true }
  ]
},
{
  slug: 'standard-deviation-calculator', name: 'Standard Deviation Calculator', cat: 'A',
  short: 'Population and sample standard deviation, variance and mean of a list.',
  keywords: 'standard deviation calculator, variance calculator, sample standard deviation',
  inputs: [
    { id: 'list', label: 'Numbers', type: 'text', default: '2, 4, 4, 4, 5, 5, 7, 9', placeholder: 'e.g. 2, 4, 4, 4, 5', help: 'Separate numbers with commas or spaces.' }
  ],
  compute: function (v) {
    var nums = H.parseList(v.list);
    if (!nums) return H.err('Please enter a list of numbers separated by commas, for example 2, 4, 4, 5.');
    var n = nums.length, sum = 0, i;
    for (i = 0; i < n; i++) sum += nums[i];
    var mean = sum / n, sq = 0;
    for (i = 0; i < n; i++) sq += (nums[i] - mean) * (nums[i] - mean);
    var popVar = sq / n;
    var sampleVar = n > 1 ? sq / (n - 1) : null;
    return H.ok('Population standard deviation', H.fmt(Math.sqrt(popVar), 4), [
      ['Mean', H.fmt(mean, 4)],
      ['Count', H.fmt(n, 0)],
      ['Population variance', H.fmt(popVar, 4)],
      ['Sample standard deviation', sampleVar === null ? '— (needs at least 2 values)' : H.fmt(Math.sqrt(sampleVar), 4)],
      ['Sample variance', sampleVar === null ? '—' : H.fmt(sampleVar, 4)],
      ['Sum of squared differences', H.fmt(sq, 4)]
    ], 'Use the sample figures when your list is a sample from a larger group.');
  },
  formula: 'Population SD = √( Σ(x − mean)² ÷ n ). Sample SD = √( Σ(x − mean)² ÷ (n − 1) ). Variance is the square of the standard deviation.',
  explanation: 'Standard deviation measures how spread out values are around their mean: a small value means the data clusters tightly, a large one means it is widely scattered. This calculator shows both the population version for complete data and the sample version for a subset.',
  example: { inputs: { list: '2, 4, 4, 4, 5, 5, 7, 9' }, text: 'The mean is 5 and the squared differences total 32, so the population SD is √(32 ÷ 8) = √4 = 2.', result: '2' },
  faqs: [
    ['Population or sample standard deviation?', 'Use population when you have every value in the group, and sample when your data is only part of a larger group.'],
    ['What does a standard deviation of zero mean?', 'All the values are identical, so there is no spread around the mean at all.'],
    ['How is variance related to standard deviation?', 'Variance is the standard deviation squared. Taking the square root brings the units back to those of the original data.']
  ],
  related: ['mean-calculator', 'average-calculator', 'median-calculator'],
  tests: [
    { inputs: { list: '2, 4, 4, 4, 5, 5, 7, 9' }, expect: '2.1381' },
    { inputs: { list: '1.5, 2.5, 3.5' }, expect: '0.8165' },
    { inputs: { list: '10, 10, 10' }, expect: '0' },
    { inputs: { list: '1, 3' }, expect: '1.4142' },
    { inputs: { list: '5' }, expect: '0' },
    { inputs: { list: 'a, b, c' }, error: true }
  ]
}
,
{
  slug: 'square-root-calculator', name: 'Square Root Calculator', cat: 'A',
  short: 'Find the square root of any non-negative number, with a perfect-square check.',
  keywords: 'square root calculator, sqrt calculator, perfect square',
  inputs: [
    { id: 'x', label: 'Number', type: 'number', default: 144, step: 'any' }
  ],
  compute: function (v) {
    if (!H.isNum(v.x)) return H.err('Please enter a number.');
    if (v.x < 0) return H.err('The square root of a negative number is not a real number. Please enter zero or a positive number.');
    var r = Math.sqrt(v.x);
    var perfect = Number.isInteger(r);
    return H.ok('√' + H.fmt(v.x, 4), H.fmt(r, 6), [
      ['Perfect square?', perfect ? 'Yes' : 'No'],
      ['Result squared (check)', H.fmt(r * r, 4)],
      ['Rounded to 2 decimal places', H.fmtFixed(r, 2)],
      ['The number squared', H.fmt(v.x * v.x, 4)]
    ], '');
  },
  formula: '√x is the non-negative number r such that r × r = x. For example, √144 = 12 because 12 × 12 = 144.',
  explanation: 'The square root reverses squaring: it tells you the side length of a square with a given area. Whole-number answers come from perfect squares such as 144, while other numbers give decimals that continue without repeating.',
  example: { inputs: { x: 144 }, text: '√144 = 12 because 12 × 12 = 144.', result: '12' },
  faqs: [
    ['What is the square root of 2?', 'About 1.414214. It is irrational, meaning its decimal digits continue forever without a repeating pattern.'],
    ['Why is the square root of a negative number impossible?', 'Squaring any real number gives a positive result or zero, so no real number squares to a negative value.'],
    ['What is a perfect square?', 'A number whose square root is a whole number, such as 1, 4, 9, 16, 25 and 144.']
  ],
  related: ['cube-root-calculator', 'exponent-calculator', 'scientific-calculator'],
  tests: [
    { inputs: { x: 144 }, expect: '12' },
    { inputs: { x: 2 }, expect: '1.414214' },
    { inputs: { x: 0.25 }, expect: '0.5' },
    { inputs: { x: 0 }, expect: '0' },
    { inputs: { x: 1000000 }, expect: '1,000' },
    { inputs: { x: -4 }, error: true }
  ]
},
{
  slug: 'cube-root-calculator', name: 'Cube Root Calculator', cat: 'A',
  short: 'Find the cube root of any number, including negatives.',
  keywords: 'cube root calculator, cube root of negative number, perfect cube',
  inputs: [
    { id: 'x', label: 'Number', type: 'number', default: 27, step: 'any' }
  ],
  compute: function (v) {
    if (!H.isNum(v.x)) return H.err('Please enter a number.');
    var r = Math.cbrt(v.x);
    var perfect = Number.isInteger(H.round(r, 10));
    return H.ok('Cube root of ' + H.fmt(v.x, 4), H.fmt(r, 6), [
      ['Perfect cube?', perfect ? 'Yes' : 'No'],
      ['Result cubed (check)', H.fmt(r * r * r, 4)],
      ['Rounded to 2 decimal places', H.fmtFixed(r, 2)],
      ['The number cubed', H.fmt(v.x * v.x * v.x, 4)]
    ], '');
  },
  formula: 'The cube root of x is the number r such that r × r × r = x. For example, the cube root of 27 is 3 because 3³ = 27.',
  explanation: 'The cube root reverses cubing and gives the side length of a cube with a known volume. Unlike square roots, cube roots of negative numbers are real: the cube root of −8 is −2 because (−2)³ = −8.',
  example: { inputs: { x: 27 }, text: 'The cube root of 27 is 3 because 3 × 3 × 3 = 27.', result: '3' },
  faqs: [
    ['Can you take the cube root of a negative number?', 'Yes. Cubing keeps the sign, so the cube root of −27 is −3.'],
    ['What is a perfect cube?', 'A number whose cube root is a whole number, such as 8, 27, 64 and 125.'],
    ['How is a cube root written as a power?', 'As x raised to the power 1/3. The cube root of 27 is 27^(1/3) = 3.']
  ],
  related: ['square-root-calculator', 'exponent-calculator', 'scientific-calculator'],
  tests: [
    { inputs: { x: 27 }, expect: '3' },
    { inputs: { x: -8 }, expect: '-2' },
    { inputs: { x: 2 }, expect: '1.259921' },
    { inputs: { x: 0.125 }, expect: '0.5' },
    { inputs: { x: 0 }, expect: '0' },
    { inputs: { x: 1000 }, expect: '10' }
  ]
},
{
  slug: 'exponent-calculator', name: 'Exponent Calculator', cat: 'A',
  short: 'Raise a base to any power, including negative and fractional exponents.',
  keywords: 'exponent calculator, power calculator, base to a power, fractional exponents',
  inputs: [
    { id: 'base', label: 'Base', type: 'number', default: 2, step: 'any' },
    { id: 'exp', label: 'Exponent', type: 'number', default: 10, step: 'any' }
  ],
  compute: function (v) {
    if (!H.isNum(v.base) || !H.isNum(v.exp)) return H.err('Please enter both a base and an exponent.');
    if (v.base === 0 && v.exp < 0) return H.err('Zero cannot be raised to a negative power, because that would mean dividing by zero.');
    if (v.base === 0 && v.exp === 0) return H.err('0^0 is undefined. Please change the base or the exponent.');
    var r = Math.pow(v.base, v.exp);
    if (!H.isNum(r)) return H.err('That power has no real-number result. A negative base needs a whole-number exponent.');
    return H.ok(H.fmt(v.base, 4) + '^' + H.fmt(v.exp, 4), H.fmt(r, 6), [
      ['Base squared', H.fmt(v.base * v.base, 4)],
      ['Base cubed', H.fmt(v.base * v.base * v.base, 4)],
      ['Reciprocal of result', r === 0 ? '—' : H.fmt(1 / r, 6)],
      ['Result rounded to 2 decimal places', H.fmtFixed(r, 2)]
    ], '');
  },
  formula: 'a^n means a multiplied by itself n times. Also, a^0 = 1, a^(−n) = 1 ÷ a^n, and a^(1/2) = √a.',
  explanation: 'Exponents are a shorthand for repeated multiplication, so 2^10 means 2 multiplied by itself ten times. Fractional exponents connect powers to roots, and negative exponents produce reciprocals, which this calculator handles for any base and exponent.',
  example: { inputs: { base: 2, exp: 10 }, text: '2^10 = 2 × 2 × … × 2 (ten times) = 1,024.', result: '1,024' },
  faqs: [
    ['What does a negative exponent mean?', 'It means take the reciprocal: 2^(−3) = 1 ÷ 2³ = 1/8 = 0.125.'],
    ['What is any number to the power zero?', 'It equals 1, for every base except zero itself, where 0^0 is undefined.'],
    ['What does a fractional exponent mean?', 'The denominator is a root: 9^(1/2) is the square root of 9, which is 3, and 8^(1/3) is the cube root of 8, which is 2.']
  ],
  related: ['square-root-calculator', 'logarithm-calculator', 'factorial-calculator'],
  tests: [
    { inputs: { base: 2, exp: 10 }, expect: '1,024' },
    { inputs: { base: 9, exp: 0.5 }, expect: '3' },
    { inputs: { base: 5, exp: 0 }, expect: '1' },
    { inputs: { base: -2, exp: 3 }, expect: '-8' },
    { inputs: { base: 2, exp: -3 }, expect: '0.125' },
    { inputs: { base: 0, exp: -1 }, error: true }
  ]
},
{
  slug: 'logarithm-calculator', name: 'Logarithm Calculator', cat: 'A',
  short: 'Logarithm of a number in any base, with natural and base-10 values.',
  keywords: 'logarithm calculator, log base calculator, natural log, ln calculator',
  inputs: [
    { id: 'x', label: 'Number (x)', type: 'number', default: 1000, step: 'any' },
    { id: 'base', label: 'Base (b)', type: 'number', default: 10, step: 'any' }
  ],
  compute: function (v) {
    if (!H.isNum(v.x) || !H.isNum(v.base)) return H.err('Please enter both the number and the base.');
    if (v.x <= 0) return H.err('A logarithm is only defined for numbers greater than zero.');
    if (v.base <= 0 || v.base === 1) return H.err('The base must be greater than zero and cannot equal 1.');
    var r = Math.log(v.x) / Math.log(v.base);
    return H.ok('log base ' + H.fmt(v.base, 4) + ' of ' + H.fmt(v.x, 4), H.fmt(r, 6), [
      ['Natural log, ln(' + H.fmt(v.x, 4) + ')', H.fmt(Math.log(v.x), 6)],
      ['Base-10 log, log10(' + H.fmt(v.x, 4) + ')', H.fmt(Math.log(v.x) / Math.LN10, 6)],
      ['Check: base ^ result', H.fmt(Math.pow(v.base, r), 4)],
      ['Rounded to 2 decimal places', H.fmtFixed(r, 2)]
    ], '');
  },
  formula: 'log_b(x) is the power y such that b^y = x. Change of base: log_b(x) = ln(x) ÷ ln(b).',
  explanation: 'A logarithm answers the question: to what power must the base be raised to get this number? Logarithms turn multiplication into addition and are used for sound levels, earthquake scales, pH and compound growth.',
  example: { inputs: { x: 1000, base: 10 }, text: 'log base 10 of 1,000 is 3 because 10³ = 1,000.', result: '3' },
  faqs: [
    ['What is the difference between log and ln?', 'Log usually means base 10, while ln is the natural logarithm with base e, about 2.71828.'],
    ['Why can the number not be zero or negative?', 'A positive base raised to any real power is always positive, so it can never equal zero or a negative number.'],
    ['What is log base 2 of 8?', 'It is 3, because 2³ = 8. Base-2 logarithms count how many times a number can be halved.']
  ],
  related: ['exponent-calculator', 'scientific-calculator', 'square-root-calculator'],
  tests: [
    { inputs: { x: 1000, base: 10 }, expect: '3' },
    { inputs: { x: 8, base: 2 }, expect: '3' },
    { inputs: { x: 0.01, base: 10 }, expect: '-2' },
    { inputs: { x: 1, base: 10 }, expect: '0' },
    { inputs: { x: 0, base: 10 }, error: true },
    { inputs: { x: 100, base: 1 }, error: true }
  ]
},
{
  slug: 'prime-number-calculator', name: 'Prime Number Calculator', cat: 'A',
  short: 'Check whether a number is prime and see its factors and neighbours.',
  keywords: 'prime number calculator, is it prime, prime factors, next prime',
  inputs: [
    { id: 'n', label: 'Number', type: 'number', default: 29, step: '1' }
  ],
  compute: function (v) {
    if (!H.isNum(v.n) || !Number.isInteger(v.n)) return H.err('Please enter a whole number.');
    if (v.n < 0) return H.err('Please enter zero or a positive whole number.');
    if (v.n > 1000000000000) return H.err('Please enter a number up to 1,000,000,000,000.');
    var n = v.n;
    var prime = H.isPrime(n);
    var factors = [], rest = n, p;
    for (p = 2; p * p <= rest; p += (p === 2 ? 1 : 2)) {
      while (rest % p === 0) { factors.push(p); rest = rest / p; }
    }
    if (rest > 1) factors.push(rest);
    var next = n + 1;
    while (!H.isPrime(next)) next++;
    var prev = n - 1;
    while (prev >= 2 && !H.isPrime(prev)) prev--;
    return H.ok('Result', H.fmt(n, 0) + (prime ? ' is prime' : ' is not prime'), [
      ['Prime factors', n < 2 ? '—' : factors.map(function (f) { return H.fmt(f, 0); }).join(' × ')],
      ['Next prime', H.fmt(next, 0)],
      ['Previous prime', prev >= 2 ? H.fmt(prev, 0) : '—'],
      ['Even or odd', n % 2 === 0 ? 'Even' : 'Odd']
    ], '');
  },
  formula: 'A prime number is a whole number greater than 1 whose only divisors are 1 and itself. Testing divisors up to √n is enough to decide.',
  explanation: 'Prime numbers are the building blocks of whole numbers, because every integer can be written as a product of primes in exactly one way. Enter a number to check whether it is prime and to see its prime factorisation and the nearest primes around it.',
  example: { inputs: { n: 29 }, text: '29 has no divisors other than 1 and 29, so it is prime. The next prime is 31.', result: '29 is prime' },
  faqs: [
    ['Is 1 a prime number?', 'No. A prime must have exactly two divisors, and 1 has only one, so it is neither prime nor composite.'],
    ['What is the only even prime?', '2 is the only even prime, because every other even number is divisible by 2.'],
    ['How are prime numbers used in real life?', 'Large primes are central to modern encryption, which protects online banking and secure messaging.']
  ],
  related: ['factorial-calculator', 'gcd-calculator', 'lcm-calculator'],
  tests: [
    { inputs: { n: 29 }, expect: '29 is prime' },
    { inputs: { n: 15 }, expect: '15 is not prime' },
    { inputs: { n: 2 }, expect: '2 is prime' },
    { inputs: { n: 1 }, expect: '1 is not prime' },
    { inputs: { n: 360 }, expect: '2 × 2 × 2 × 3 × 3 × 5' },
    { inputs: { n: 7.5 }, error: true }
  ]
},
{
  slug: 'lcm-calculator', name: 'LCM Calculator', cat: 'A',
  short: 'Lowest common multiple of a list of whole numbers.',
  keywords: 'lcm calculator, lowest common multiple, least common multiple',
  inputs: [
    { id: 'list', label: 'Whole numbers', type: 'text', default: '4, 6, 8', placeholder: 'e.g. 4, 6, 8', help: 'Separate positive whole numbers with commas or spaces.' }
  ],
  compute: function (v) {
    var nums = H.parseList(v.list);
    if (!nums) return H.err('Please enter a list of whole numbers separated by commas, for example 4, 6, 8.');
    for (var i = 0; i < nums.length; i++) {
      if (!Number.isInteger(nums[i]) || nums[i] <= 0) return H.err('LCM needs positive whole numbers. Please remove zero, negatives and decimals.');
    }
    var result = nums[0], g = nums[0];
    for (var j = 1; j < nums.length; j++) { result = H.lcm(result, nums[j]); g = H.gcd(g, nums[j]); }
    if (!H.isNum(result)) return H.err('The lowest common multiple is too large to display.');
    return H.ok('Lowest common multiple', H.fmt(result, 0), [
      ['Numbers entered', nums.map(function (x) { return H.fmt(x, 0); }).join(', ')],
      ['Count', H.fmt(nums.length, 0)],
      ['Greatest common divisor of the list', H.fmt(g, 0)],
      ['Check', nums.map(function (x) { return H.fmt(result, 0) + ' ÷ ' + H.fmt(x, 0) + ' = ' + H.fmt(result / x, 0); }).join('; ')]
    ], '');
  },
  formula: 'LCM(a, b) = |a × b| ÷ GCD(a, b). For a longer list, combine the numbers two at a time.',
  explanation: 'The lowest common multiple is the smallest number that every value in the list divides into exactly. It is the key step when adding fractions with different denominators or working out when repeating events will next coincide.',
  example: { inputs: { list: '4, 6, 8' }, text: 'Multiples of 8 are 8, 16, 24… and 24 is the first that 4 and 6 also divide into, so the LCM is 24.', result: '24' },
  faqs: [
    ['How is the LCM used with fractions?', 'It gives the lowest common denominator, so fractions can be rewritten with matching denominators and added.'],
    ['What is the LCM of numbers with no common factors?', 'It is simply their product. For example, the LCM of 5 and 7 is 35.'],
    ['How are LCM and GCD related?', 'For two numbers, LCM × GCD equals the product of the numbers.']
  ],
  related: ['gcd-calculator', 'fraction-calculator', 'prime-number-calculator'],
  tests: [
    { inputs: { list: '4, 6, 8' }, expect: '24' },
    { inputs: { list: '5, 10' }, expect: '10' },
    { inputs: { list: '5, 7' }, expect: '35' },
    { inputs: { list: '7' }, expect: '7' },
    { inputs: { list: '0, 5' }, error: true },
    { inputs: { list: '2.5, 5' }, error: true }
  ]
},
{
  slug: 'gcd-calculator', name: 'GCD Calculator', cat: 'A',
  short: 'Greatest common divisor of a list of whole numbers.',
  keywords: 'gcd calculator, greatest common divisor, highest common factor, hcf',
  inputs: [
    { id: 'list', label: 'Whole numbers', type: 'text', default: '24, 36, 48', placeholder: 'e.g. 24, 36, 48', help: 'Separate whole numbers with commas or spaces.' }
  ],
  compute: function (v) {
    var nums = H.parseList(v.list);
    if (!nums) return H.err('Please enter a list of whole numbers separated by commas, for example 24, 36, 48.');
    var allZero = true, i;
    for (i = 0; i < nums.length; i++) {
      if (!Number.isInteger(nums[i])) return H.err('GCD needs whole numbers. Please remove any decimals.');
      if (nums[i] !== 0) allZero = false;
    }
    if (allZero) return H.err('The GCD of only zeros is undefined. Please include at least one non-zero number.');
    var result = Math.abs(nums[0]);
    for (var j = 1; j < nums.length; j++) result = H.gcd(result, nums[j]);
    var lcmVal = null;
    if (nums.length === 2 && nums[0] !== 0 && nums[1] !== 0) lcmVal = H.lcm(nums[0], nums[1]);
    return H.ok('Greatest common divisor', H.fmt(result, 0), [
      ['Numbers entered', nums.map(function (x) { return H.fmt(x, 0); }).join(', ')],
      ['Count', H.fmt(nums.length, 0)],
      ['Each number divided by the GCD', nums.map(function (x) { return H.fmt(x / result, 0); }).join(', ')],
      ['LCM (for two numbers)', lcmVal === null ? '—' : H.fmt(lcmVal, 0)]
    ], '');
  },
  formula: 'The GCD is the largest whole number that divides every value in the list exactly. It is found efficiently with the Euclidean algorithm using remainders.',
  explanation: 'The greatest common divisor, also called the highest common factor, is the biggest number that fits exactly into every value in your list. It is the tool for simplifying fractions and ratios down to their smallest terms.',
  example: { inputs: { list: '24, 36, 48' }, text: '12 divides 24, 36 and 48 exactly, and no larger number does, so the GCD is 12.', result: '12' },
  faqs: [
    ['What does it mean if the GCD is 1?', 'The numbers are coprime: they share no common factor other than 1, like 8 and 15.'],
    ['How does the GCD simplify a fraction?', 'Divide the numerator and denominator by their GCD. For 24/36 the GCD is 12, giving 2/3.'],
    ['Can the GCD include zero?', 'Yes. GCD(0, 12) is 12, because every divisor of 12 also divides 0.']
  ],
  related: ['lcm-calculator', 'fraction-calculator', 'ratio-simplifier'],
  tests: [
    { inputs: { list: '24, 36, 48' }, expect: '12' },
    { inputs: { list: '8, 15' }, expect: '1' },
    { inputs: { list: '0, 12' }, expect: '12' },
    { inputs: { list: '7' }, expect: '7' },
    { inputs: { list: '0, 0' }, error: true },
    { inputs: { list: '2.5, 5' }, error: true }
  ]
},
{
  slug: 'factorial-calculator', name: 'Factorial Calculator', cat: 'A',
  short: 'Factorial of a whole number from 0 to 170, with neighbouring values.',
  keywords: 'factorial calculator, n factorial, permutations, combinations',
  inputs: [
    { id: 'n', label: 'Whole number (n)', type: 'number', default: 5, step: '1', min: 0, max: 170 }
  ],
  compute: function (v) {
    if (!H.isNum(v.n) || !Number.isInteger(v.n)) return H.err('Factorial needs a whole number. Please enter an integer from 0 to 170.');
    if (v.n < 0) return H.err('Factorial is not defined for negative numbers.');
    if (v.n > 170) return H.err('Please enter 170 or less; larger factorials overflow standard number ranges.');
    var r = H.factorial(v.n);
    var display = r < 1e15 ? H.fmt(r, 0) : r.toExponential(6);
    var digits = r < 1e15 ? String(Math.round(r)).length : Math.floor(Math.log10(r)) + 1;
    return H.ok(H.fmt(v.n, 0) + '!', display, [
      ['Number of digits', H.fmt(digits, 0)],
      ['(n − 1)!', v.n === 0 ? '—' : (H.factorial(v.n - 1) < 1e15 ? H.fmt(H.factorial(v.n - 1), 0) : H.factorial(v.n - 1).toExponential(6))],
      ['(n + 1)!', v.n >= 170 ? '— (above the 170 limit)' : (H.factorial(v.n + 1) < 1e15 ? H.fmt(H.factorial(v.n + 1), 0) : H.factorial(v.n + 1).toExponential(6))],
      ['Written out', v.n === 0 ? '0! = 1 by definition' : H.fmt(v.n, 0) + ' × ' + H.fmt(v.n - 1, 0) + ' × … × 1']
    ], '');
  },
  formula: 'n! = n × (n − 1) × (n − 2) × … × 2 × 1, with 0! defined as 1.',
  explanation: 'A factorial counts the ways to arrange a set of distinct items: five books can be ordered in 5! = 120 ways. Factorials grow extremely fast, so results above about 15 digits are shown in scientific notation.',
  example: { inputs: { n: 5 }, text: '5! = 5 × 4 × 3 × 2 × 1 = 120.', result: '120' },
  faqs: [
    ['Why is 0! equal to 1?', 'There is exactly one way to arrange zero items, and the definition keeps formulas such as n! = n × (n − 1)! working.'],
    ['How fast do factorials grow?', 'Very fast: 10! is 3,628,800 and 20! is about 2.43 × 10^18, far beyond everyday counting.'],
    ['Where are factorials used?', 'In permutations and combinations, probability, and series expansions such as the one for e^x.']
  ],
  related: ['prime-number-calculator', 'exponent-calculator', 'random-number-generator'],
  tests: [
    { inputs: { n: 5 }, expect: '120' },
    { inputs: { n: 0 }, expect: '1' },
    { inputs: { n: 10 }, expect: '3,628,800' },
    { inputs: { n: 1 }, expect: '1' },
    { inputs: { n: -1 }, error: true },
    { inputs: { n: 171 }, error: true }
  ]
},
{
  slug: 'random-number-generator', name: 'Random Number Generator', cat: 'A',
  short: 'Generate random whole or decimal numbers between any minimum and maximum.',
  keywords: 'random number generator, random integer, pick a number, rng',
  inputs: [
    { id: 'min', label: 'Minimum', type: 'number', default: 1, step: 'any' },
    { id: 'max', label: 'Maximum', type: 'number', default: 100, step: 'any' },
    { id: 'count', label: 'How many numbers', type: 'number', default: 5, step: '1', min: 1, max: 100 },
    { id: 'kind', label: 'Number type', type: 'select', default: 'integer', options: [['integer', 'Whole numbers'], ['decimal', 'Decimal numbers (2 dp)']] }
  ],
  compute: function (v) {
    if (!H.isNum(v.min) || !H.isNum(v.max) || !H.isNum(v.count)) return H.err('Please enter a minimum, maximum and count.');
    if (v.max < v.min) return H.err('The maximum must be greater than or equal to the minimum.');
    if (!Number.isInteger(v.count) || v.count < 1 || v.count > 100) return H.err('Please generate between 1 and 100 numbers at a time.');
    var lo = Math.ceil(v.min), hi = Math.floor(v.max);
    if (v.kind === 'integer' && hi < lo) return H.err('There is no whole number between that minimum and maximum. Widen the range or choose decimal numbers.');
    var out = [], i, val;
    for (i = 0; i < v.count; i++) {
      if (v.kind === 'integer') val = lo + Math.floor(Math.random() * (hi - lo + 1));
      else val = H.round(v.min + Math.random() * (v.max - v.min), 2);
      out.push(val);
    }
    var shown = out.map(function (x) { return H.fmt(x, 2); }).join(', ');
    return H.ok(v.count === 1 ? 'Random number' : 'Random numbers', shown, [
      ['Count generated', H.fmt(v.count, 0)],
      ['Range', H.fmt(v.min, 2) + ' to ' + H.fmt(v.max, 2)],
      ['Number type', v.kind === 'integer' ? 'Whole numbers (inclusive)' : 'Decimal numbers (2 dp)'],
      ['Smallest generated', H.fmt(Math.min.apply(null, out), 2)],
      ['Largest generated', H.fmt(Math.max.apply(null, out), 2)]
    ], 'Press calculate again for a fresh set of random numbers.');
  },
  formula: 'Whole numbers are drawn evenly from every integer between the minimum and maximum inclusive. Decimals are drawn evenly across the range and rounded to two decimal places.',
  explanation: 'Use this generator to pick lottery-style numbers, choose a winner, set quiz questions or simulate dice and coin tosses. Set the range, decide how many numbers you need, and generate a fresh set each time.',
  example: { inputs: { min: 5, max: 5, count: 3, kind: 'integer' }, text: 'With the minimum and maximum both set to 5, every generated number must be 5, giving 5, 5, 5.', result: '5, 5, 5' },
  faqs: [
    ['Are the minimum and maximum included?', 'Yes. For whole numbers, both end values can be generated, just like rolling a die from 1 to 6.'],
    ['Can the same number appear twice?', 'Yes, each draw is independent, so repeats are possible. Generate more numbers than you need if you want unique picks.'],
    ['How random are these numbers?', 'They use the browser random function, which is fine for games and picks but not for cryptography or security keys.']
  ],
  related: ['random-percentage-calculator', 'factorial-calculator', 'basic-calculator'],
  tests: [
    { inputs: { min: 5, max: 5, count: 3, kind: 'integer' }, expect: '5, 5, 5' },
    { inputs: { min: 2.5, max: 2.5, count: 2, kind: 'decimal' }, expect: '2.5, 2.5' },
    { inputs: { min: 0, max: 0, count: 1, kind: 'integer' }, expect: '0' },
    { inputs: { min: -3, max: -3, count: 2, kind: 'integer' }, expect: '-3, -3' },
    { inputs: { min: 10, max: 5, count: 1, kind: 'integer' }, error: true },
    { inputs: { min: 1, max: 10, count: 0, kind: 'integer' }, error: true }
  ]
}
]);

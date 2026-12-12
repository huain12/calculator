/* Advanced Math definitions */

var H = window.H;

function fmtBig(n) {
  if (!H.isNum(n)) return '—';
  if (Math.abs(n) >= 1e15) return n.toExponential(4).replace('e+', ' × 10^');
  return H.fmt(n, 0);
}

window.CALC_DEFS = (window.CALC_DEFS || []).concat([
  {
    slug: 'quadratic-equation-calculator',
    name: 'Quadratic Equation Calculator',
    cat: 'K',
    short: 'Solve ax² + bx + c = 0 and see the discriminant and both roots, including complex roots.',
    keywords: 'quadratic equation calculator, quadratic formula, discriminant, roots calculator',
    inputs: [
      { id: 'a', label: 'a (coefficient of x²)', type: 'number', default: 1, step: 'any' },
      { id: 'b', label: 'b (coefficient of x)', type: 'number', default: -5, step: 'any' },
      { id: 'c', label: 'c (constant)', type: 'number', default: 6, step: 'any' }
    ],
    compute: function (v) {
      if (!H.isNum(v.a) || !H.isNum(v.b) || !H.isNum(v.c)) return H.err('Please enter numbers for a, b and c.');
      if (v.a === 0) return H.err('a cannot be 0 — with a = 0 the equation is linear, not quadratic.');
      const disc = v.b * v.b - 4 * v.a * v.c;
      const rows = [['Discriminant (b² − 4ac)', H.fmt(disc, 4)]];
      let headline;
      if (disc > 0) {
        const s = Math.sqrt(disc);
        const r1 = (-v.b + s) / (2 * v.a);
        const r2 = (-v.b - s) / (2 * v.a);
        headline = 'x = ' + H.fmt(r1, 4) + ' or x = ' + H.fmt(r2, 4);
        rows.push(['Root 1', H.fmt(r1, 4)], ['Root 2', H.fmt(r2, 4)], ['Root type', 'Two different real roots']);
      } else if (disc === 0) {
        const r = -v.b / (2 * v.a);
        headline = 'x = ' + H.fmt(r, 4);
        rows.push(['Repeated root', H.fmt(r, 4)], ['Root type', 'One repeated real root']);
      } else {
        const real = -v.b / (2 * v.a);
        const imag = Math.sqrt(-disc) / Math.abs(2 * v.a);
        headline = 'x = ' + H.fmt(real, 4) + ' ± ' + H.fmt(imag, 4) + 'i';
        rows.push(['Complex roots', H.fmt(real, 4) + ' + ' + H.fmt(imag, 4) + 'i and ' + H.fmt(real, 4) + ' − ' + H.fmt(imag, 4) + 'i'], ['Root type', 'Two complex roots (no real roots)']);
      }
      rows.push(['Vertex x-coordinate (−b ÷ 2a)', H.fmt(-v.b / (2 * v.a), 4)]);
      return H.ok('Solution', headline, rows, '');
    },
    formula: 'x = (−b ± √(b² − 4ac)) ÷ (2a). The discriminant b² − 4ac decides the root type: positive means two real roots, zero means one repeated root, negative means complex roots.',
    explanation: 'A quadratic equation has the form ax² + bx + c = 0. Enter the three coefficients and the calculator applies the quadratic formula, showing the discriminant first because its sign tells you whether the roots are real, repeated or complex. Complex roots are shown in a ± bi form, where i is the imaginary unit.',
    example: { inputs: { a: 1, b: -5, c: 6 }, text: 'For x² − 5x + 6 = 0, the discriminant is 25 − 24 = 1, so x = (5 ± 1) ÷ 2, giving x = 3 or x = 2.', result: 'x = 3' },
    faqs: [
      ['What does a negative discriminant mean?', 'It means the equation has no real-number solutions. The roots are a complex pair, written as a ± bi.'],
      ['Why can a not be zero?', 'If a is 0 the x² term disappears and the equation becomes a straight-line (linear) equation, which needs a different method.'],
      ['How can I check the roots?', 'Substitute each root back into ax² + bx + c. A correct root makes the expression equal exactly 0.']
    ],
    related: ['equation-solver', 'pythagorean-theorem-calculator'],
    tests: [
      { inputs: { a: 1, b: -5, c: 6 }, expect: 'x = 3 or x = 2' },
      { inputs: { a: 1, b: -2.5, c: 1 }, expect: '0.5' },
      { inputs: { a: 1, b: 2, c: 1 }, expect: 'x = -1' },
      { inputs: { a: 1, b: 0, c: 1 }, expect: '0 ± 1i' },
      { inputs: { a: 0, b: 2, c: 1 }, error: true }
    ]
  },
  {
    slug: 'equation-solver',
    name: 'Equation Solver',
    cat: 'K',
    short: 'Solve a linear equation ax + b = c or a pair of two-variable equations step by step.',
    keywords: 'equation solver, linear equation solver, simultaneous equations, solve for x and y',
    inputs: [
      { id: 'mode', label: 'Equation type', type: 'select', default: 'linear', options: [['linear', 'Linear: ax + b = c'], ['system', 'Two variables: a₁x + b₁y = c₁ and a₂x + b₂y = c₂']] },
      { id: 'a', label: 'a (linear)', type: 'number', default: 2, step: 'any' },
      { id: 'b', label: 'b (linear)', type: 'number', default: 4, step: 'any' },
      { id: 'c', label: 'c (linear)', type: 'number', default: 10, step: 'any' },
      { id: 'a1', label: 'a₁ (first equation)', type: 'number', default: 1, step: 'any' },
      { id: 'b1', label: 'b₁ (first equation)', type: 'number', default: 1, step: 'any' },
      { id: 'c1', label: 'c₁ (first equation)', type: 'number', default: 5, step: 'any' },
      { id: 'a2', label: 'a₂ (second equation)', type: 'number', default: 1, step: 'any' },
      { id: 'b2', label: 'b₂ (second equation)', type: 'number', default: -1, step: 'any' },
      { id: 'c2', label: 'c₂ (second equation)', type: 'number', default: 1, step: 'any' }
    ],
    compute: function (v) {
      if (v.mode === 'system') {
        const vals = [v.a1, v.b1, v.c1, v.a2, v.b2, v.c2];
        if (!vals.every(H.isNum)) return H.err('Please enter numbers for all six coefficients.');
        const det = v.a1 * v.b2 - v.a2 * v.b1;
        if (det === 0) return H.err('These equations have no unique solution — the lines are parallel or identical (determinant is 0).');
        const x = (v.c1 * v.b2 - v.c2 * v.b1) / det;
        const y = (v.a1 * v.c2 - v.a2 * v.c1) / det;
        return H.ok('Solution', 'x = ' + H.fmt(x, 4) + ', y = ' + H.fmt(y, 4), [
          ['x', H.fmt(x, 4)],
          ['y', H.fmt(y, 4)],
          ['Determinant (a₁b₂ − a₂b₁)', H.fmt(det, 4)]
        ], '');
      }
      if (!H.isNum(v.a) || !H.isNum(v.b) || !H.isNum(v.c)) return H.err('Please enter numbers for a, b and c.');
      if (v.a === 0) return H.err(v.b === v.c ? 'Every x satisfies this equation — there is no unique solution.' : 'No solution: with a = 0 the left side can never equal c.');
      const x = (v.c - v.b) / v.a;
      return H.ok('Solution', 'x = ' + H.fmt(x, 4), [
        ['c − b', H.fmt(v.c - v.b, 4)],
        ['x = (c − b) ÷ a', H.fmt(x, 4)],
        ['Check: a × x + b', H.fmt(v.a * x + v.b, 4)]
      ], '');
    },
    formula: 'Linear: x = (c − b) ÷ a. Two variables: with determinant D = a₁b₂ − a₂b₁, x = (c₁b₂ − c₂b₁) ÷ D and y = (a₁c₂ − a₂c₁) ÷ D.',
    explanation: 'Choose the linear form to solve ax + b = c for x in one step, or the two-variable form to solve a pair of simultaneous equations. The two-variable method uses the determinant: if it is zero the two lines are parallel or identical, so there is no single (x, y) answer and the calculator says so clearly.',
    example: { inputs: { mode: 'linear', a: 2, b: 4, c: 10 }, text: '2x + 4 = 10 gives 2x = 6, so x = 3.', result: 'x = 3' },
    faqs: [
      ['What does "no unique solution" mean?', 'The two equations describe parallel lines that never meet, or the same line twice, so there is either no answer or infinitely many.'],
      ['Can I solve x² equations here?', 'No — this solver is for linear equations only. Use the Quadratic Equation Calculator for x² terms.'],
      ['How do I enter an equation like 3x = 12?', 'Use the linear form with a = 3, b = 0 and c = 12.']
    ],
    related: ['quadratic-equation-calculator', 'matrix-calculator'],
    tests: [
      { inputs: { mode: 'linear', a: 2, b: 4, c: 10 }, expect: 'x = 3' },
      { inputs: { mode: 'system', a1: 1, b1: 1, c1: 5, a2: 1, b2: -1, c2: 1 }, expect: 'x = 3, y = 2' },
      { inputs: { mode: 'linear', a: 0.5, b: 1, c: 3 }, expect: 'x = 4' },
      { inputs: { mode: 'system', a1: 1, b1: 1, c1: 5, a2: 2, b2: 2, c2: 10 }, error: true },
      { inputs: { mode: 'linear', a: 0, b: 4, c: 10 }, error: true }
    ]
  },
  {
    slug: 'matrix-calculator',
    name: 'Matrix Calculator',
    cat: 'K',
    short: 'Find the determinant, inverse, transpose or trace of a 2×2 matrix instantly.',
    keywords: 'matrix calculator, 2x2 matrix inverse, determinant calculator, transpose, trace',
    inputs: [
      { id: 'a', label: 'a (top left)', type: 'number', default: 1, step: 'any' },
      { id: 'b', label: 'b (top right)', type: 'number', default: 2, step: 'any' },
      { id: 'c', label: 'c (bottom left)', type: 'number', default: 3, step: 'any' },
      { id: 'd', label: 'd (bottom right)', type: 'number', default: 4, step: 'any' },
      { id: 'operation', label: 'Operation', type: 'select', default: 'determinant', options: [['determinant', 'Determinant'], ['inverse', 'Inverse'], ['transpose', 'Transpose'], ['trace', 'Trace']] }
    ],
    compute: function (v) {
      if (![v.a, v.b, v.c, v.d].every(H.isNum)) return H.err('Please enter numbers for all four matrix entries.');
      const det = v.a * v.d - v.b * v.c;
      const trace = v.a + v.d;
      const transpose = '[' + H.fmt(v.a, 4) + ', ' + H.fmt(v.c, 4) + '; ' + H.fmt(v.b, 4) + ', ' + H.fmt(v.d, 4) + ']';
      let inverse = 'Does not exist (singular matrix)';
      if (det !== 0) {
        inverse = '[' + H.fmt(v.d / det, 4) + ', ' + H.fmt(-v.b / det, 4) + '; ' + H.fmt(-v.c / det, 4) + ', ' + H.fmt(v.a / det, 4) + ']';
      }
      if (v.operation === 'inverse' && det === 0) return H.err('This matrix is singular (determinant is 0), so it has no inverse.');
      const rows = [
        ['Determinant (ad − bc)', H.fmt(det, 4)],
        ['Trace (a + d)', H.fmt(trace, 4)],
        ['Transpose', transpose],
        ['Inverse', inverse]
      ];
      if (v.operation === 'inverse') return H.ok('Inverse matrix', inverse, rows, '');
      if (v.operation === 'transpose') return H.ok('Transpose matrix', transpose, rows, '');
      if (v.operation === 'trace') return H.ok('Trace', H.fmt(trace, 4), rows, '');
      return H.ok('Determinant', H.fmt(det, 4), rows, '');
    },
    formula: 'For the matrix [a, b; c, d]: determinant = ad − bc, trace = a + d, transpose = [a, c; b, d], inverse = (1 ÷ determinant) × [d, −b; −c, a].',
    explanation: 'Enter the four entries of a 2×2 matrix and pick an operation. The determinant tells you whether an inverse exists: when it equals zero the matrix is singular and cannot be inverted, and the calculator explains that instead of showing a wrong answer.',
    example: { inputs: { a: 1, b: 2, c: 3, d: 4, operation: 'determinant' }, text: 'Determinant = 1 × 4 − 2 × 3 = 4 − 6 = -2.', result: '-2' },
    faqs: [
      ['What is a singular matrix?', 'A matrix whose determinant is 0. It has no inverse, much like the number 0 has no reciprocal.'],
      ['What does the transpose do?', 'It flips the matrix over its diagonal, swapping rows and columns, so b and c change places.'],
      ['What is the trace used for?', 'The trace is the sum of the diagonal entries. It equals the sum of the eigenvalues and appears in many areas of linear algebra.']
    ],
    related: ['equation-solver', 'coordinate-distance-calculator'],
    tests: [
      { inputs: { a: 1, b: 2, c: 3, d: 4, operation: 'determinant' }, expect: '-2' },
      { inputs: { a: 1.5, b: 0, c: 0, d: 2, operation: 'determinant' }, expect: '3' },
      { inputs: { a: 2, b: 0, c: 0, d: 2, operation: 'inverse' }, expect: '[0.5, 0; 0, 0.5]' },
      { inputs: { a: 1, b: 2, c: 3, d: 4, operation: 'transpose' }, expect: '[1, 3; 2, 4]' },
      { inputs: { a: 1, b: 2, c: 2, d: 4, operation: 'inverse' }, error: true }
    ]
  },
  {
    slug: 'permutation-calculator',
    name: 'Permutation Calculator',
    cat: 'K',
    short: 'Calculate nPr — the number of ordered arrangements of r items chosen from n.',
    keywords: 'permutation calculator, nPr calculator, permutations, arrangements',
    inputs: [
      { id: 'n', label: 'n (total items)', type: 'number', default: 5, step: '1', min: 0, max: 170 },
      { id: 'r', label: 'r (items chosen)', type: 'number', default: 2, step: '1', min: 0 }
    ],
    compute: function (v) {
      if (!H.isNum(v.n) || !H.isNum(v.r)) return H.err('Please enter whole numbers for n and r.');
      if (!Number.isInteger(v.n) || !Number.isInteger(v.r)) return H.err('n and r must be whole numbers.');
      if (v.n < 0 || v.r < 0) return H.err('n and r cannot be negative.');
      if (v.r > v.n) return H.err('r cannot be larger than n — you cannot choose more items than you have.');
      if (v.n > 170) return H.err('n is too large (maximum 170) — the result would overflow.');
      let result = 1;
      for (let i = 0; i < v.r; i++) result *= (v.n - i);
      return H.ok(v.n + 'P' + v.r, fmtBig(result), [
        ['n! (n factorial)', fmtBig(H.factorial(v.n))],
        ['(n − r)!', fmtBig(H.factorial(v.n - v.r))],
        ['Formula', v.n + '! ÷ (' + v.n + ' − ' + v.r + ')!']
      ], 'Order matters in a permutation: AB and BA count as different arrangements.');
    },
    formula: 'nPr = n! ÷ (n − r)! = n × (n − 1) × … × (n − r + 1).',
    explanation: 'A permutation counts ordered arrangements: choosing a president and then a vice-president from 5 people gives 5 × 4 = 20 outcomes because swapping the two people makes a different result. Enter the total items n and how many you arrange r, and the calculator multiplies the falling sequence for you.',
    example: { inputs: { n: 5, r: 2 }, text: '5P2 = 5 × 4 = 20 ordered arrangements.', result: '20' },
    faqs: [
      ['What is the difference between permutations and combinations?', 'Permutations count order (AB differs from BA); combinations ignore order. Use the Combination Calculator when order does not matter.'],
      ['What is nP0?', 'It is always 1: there is exactly one way to arrange zero items — choose nothing.'],
      ['Why is n limited to 170?', 'Beyond 170 the factorial grows past the largest number a browser can represent accurately.']
    ],
    related: ['combination-calculator', 'probability-calculator'],
    tests: [
      { inputs: { n: 5, r: 2 }, expect: '20' },
      { inputs: { n: 10, r: 3 }, expect: '720' },
      { inputs: { n: 5, r: 0 }, expect: '1' },
      { inputs: { n: 5, r: 6 }, error: true },
      { inputs: { n: 5.5, r: 2 }, error: true }
    ]
  },
  {
    slug: 'combination-calculator',
    name: 'Combination Calculator',
    cat: 'K',
    short: 'Calculate nCr — the number of ways to choose r items from n when order does not matter.',
    keywords: 'combination calculator, nCr calculator, combinations, choose calculator',
    inputs: [
      { id: 'n', label: 'n (total items)', type: 'number', default: 5, step: '1', min: 0, max: 170 },
      { id: 'r', label: 'r (items chosen)', type: 'number', default: 2, step: '1', min: 0 }
    ],
    compute: function (v) {
      if (!H.isNum(v.n) || !H.isNum(v.r)) return H.err('Please enter whole numbers for n and r.');
      if (!Number.isInteger(v.n) || !Number.isInteger(v.r)) return H.err('n and r must be whole numbers.');
      if (v.n < 0 || v.r < 0) return H.err('n and r cannot be negative.');
      if (v.r > v.n) return H.err('r cannot be larger than n — you cannot choose more items than you have.');
      if (v.n > 170) return H.err('n is too large (maximum 170) — the result would overflow.');
      const k = Math.min(v.r, v.n - v.r);
      let result = 1;
      for (let i = 1; i <= k; i++) result = result * (v.n - k + i) / i;
      result = Math.round(result);
      return H.ok(v.n + 'C' + v.r, fmtBig(result), [
        ['Equivalent choice', v.n + 'C' + (v.n - v.r) + ' gives the same answer'],
        ['Formula', v.n + '! ÷ (' + v.r + '! × (' + v.n + ' − ' + v.r + ')!)']
      ], 'Order does not matter in a combination: AB and BA count as one choice.');
    },
    formula: 'nCr = n! ÷ (r! × (n − r)!).',
    explanation: 'A combination counts groups where order is irrelevant: picking 2 people from 5 for a committee gives 10 possible committees, because choosing Ana then Ben is the same committee as Ben then Ana. This is the maths behind lottery odds and team selection.',
    example: { inputs: { n: 5, r: 2 }, text: '5C2 = 5! ÷ (2! × 3!) = 120 ÷ 12 = 10.', result: '10' },
    faqs: [
      ['Why does 52C5 equal 2,598,960?', 'That is the number of possible 5-card poker hands from a 52-card deck, where the order of the cards does not matter.'],
      ['Why is nCr equal to nC(n−r)?', 'Choosing which r items to take is the same decision as choosing which n−r items to leave behind.'],
      ['When should I use permutations instead?', 'When the order of the chosen items matters, such as race finishing positions or PIN codes.']
    ],
    related: ['permutation-calculator', 'probability-calculator'],
    tests: [
      { inputs: { n: 5, r: 2 }, expect: '10' },
      { inputs: { n: 10, r: 3 }, expect: '120' },
      { inputs: { n: 52, r: 5 }, expect: '2,598,960' },
      { inputs: { n: 6, r: 0 }, expect: '1' },
      { inputs: { n: 5, r: 6 }, error: true }
    ]
  },
  {
    slug: 'probability-calculator',
    name: 'Probability Calculator',
    cat: 'K',
    short: 'Turn favorable and total outcomes into a probability percentage, odds and complement.',
    keywords: 'probability calculator, odds calculator, favorable outcomes, probability percent',
    inputs: [
      { id: 'favorable', label: 'Favorable outcomes', type: 'number', default: 1, step: 'any', min: 0 },
      { id: 'total', label: 'Total possible outcomes', type: 'number', default: 4, step: 'any', min: 0 }
    ],
    compute: function (v) {
      if (!H.isNum(v.favorable) || !H.isNum(v.total)) return H.err('Please enter numbers for both outcome counts.');
      if (v.total <= 0) return H.err('Total outcomes must be greater than 0.');
      if (v.favorable < 0) return H.err('Favorable outcomes cannot be negative.');
      if (v.favorable > v.total) return H.err('Favorable outcomes cannot exceed the total possible outcomes.');
      const p = v.favorable / v.total;
      const unfavorable = v.total - v.favorable;
      let odds;
      if (unfavorable === 0) odds = 'Certain (no unfavorable outcomes)';
      else if (v.favorable === 0) odds = 'Impossible (0 favorable outcomes)';
      else if (Number.isInteger(v.favorable) && Number.isInteger(unfavorable)) {
        const g = H.gcd(v.favorable, unfavorable) || 1;
        odds = (v.favorable / g) + ' : ' + (unfavorable / g) + ' in favor';
      } else {
        odds = H.fmt(v.favorable / unfavorable, 4) + ' : 1 in favor';
      }
      return H.ok('Probability', H.pct(p * 100), [
        ['As a fraction', H.fmt(v.favorable) + ' / ' + H.fmt(v.total)],
        ['As a decimal', H.fmt(p, 4)],
        ['Odds', odds],
        ['Complement (probability it does not happen)', H.pct((1 - p) * 100)]
      ], '');
    },
    formula: 'Probability = favorable outcomes ÷ total outcomes. Multiply by 100 for a percentage. The complement is 1 minus the probability.',
    explanation: 'If an event can happen in some of the equally likely outcomes, its probability is the favorable count divided by the total count. The calculator also shows the odds in favor and the complement — the probability the event does not happen — which always add up with the main probability to 100%.',
    example: { inputs: { favorable: 1, total: 4 }, text: '1 favorable outcome out of 4 total gives 1 ÷ 4 = 0.25, which is 25%.', result: '25%' },
    faqs: [
      ['What is the complement of an event?', 'The probability that the event does not happen. An event with 25% probability has a 75% complement.'],
      ['How are odds different from probability?', 'Odds compare favorable to unfavorable outcomes (1 : 3), while probability compares favorable to the total (1 out of 4, or 25%).'],
      ['Can probability be more than 100%?', 'No. A probability is always between 0% (impossible) and 100% (certain).']
    ],
    related: ['combination-calculator', 'permutation-calculator'],
    tests: [
      { inputs: { favorable: 1, total: 4 }, expect: '25%' },
      { inputs: { favorable: 1, total: 3 }, expect: '33.33%' },
      { inputs: { favorable: 3, total: 10 }, expect: '30%' },
      { inputs: { favorable: 0, total: 10 }, expect: '0%' },
      { inputs: { favorable: 5, total: 4 }, error: true }
    ]
  },
  {
    slug: 'pythagorean-theorem-calculator',
    name: 'Pythagorean Theorem Calculator',
    cat: 'K',
    short: 'Find the hypotenuse or a missing leg of a right triangle, plus its area and perimeter.',
    keywords: 'pythagorean theorem calculator, hypotenuse calculator, right triangle, a2 b2 c2',
    inputs: [
      { id: 'mode', label: 'Find', type: 'select', default: 'hypotenuse', options: [['hypotenuse', 'Hypotenuse from legs a and b'], ['leg', 'Missing leg from hypotenuse and leg a']] },
      { id: 'a', label: 'Leg a', type: 'number', default: 3, step: 'any', min: 0 },
      { id: 'b', label: 'Leg b (hypotenuse mode)', type: 'number', default: 4, step: 'any', min: 0 },
      { id: 'hypotenuse', label: 'Hypotenuse c (leg mode)', type: 'number', default: 5, step: 'any', min: 0 }
    ],
    compute: function (v) {
      if (!H.isNum(v.a) || v.a <= 0) return H.err('Leg a must be greater than 0.');
      let a = v.a, b, c;
      if (v.mode === 'leg') {
        if (!H.isNum(v.hypotenuse) || v.hypotenuse <= 0) return H.err('The hypotenuse must be greater than 0.');
        if (v.hypotenuse <= a) return H.err('The hypotenuse must be longer than leg a — it is always the longest side.');
        c = v.hypotenuse;
        b = Math.sqrt(c * c - a * a);
      } else {
        if (!H.isNum(v.b) || v.b <= 0) return H.err('Leg b must be greater than 0.');
        b = v.b;
        c = Math.sqrt(a * a + b * b);
      }
      const rows = [
        ['Leg a', H.fmt(a, 4)],
        ['Leg b', H.fmt(b, 4)],
        ['Hypotenuse c', H.fmt(c, 4)],
        ['Area (a × b ÷ 2)', H.fmt(a * b / 2, 4)],
        ['Perimeter (a + b + c)', H.fmt(a + b + c, 4)]
      ];
      if (v.mode === 'leg') return H.ok('Missing leg b', H.fmt(b, 4), rows, '');
      return H.ok('Hypotenuse c', H.fmt(c, 4), rows, '');
    },
    formula: 'a² + b² = c², so c = √(a² + b²) and a missing leg is √(c² − a²). Area = a × b ÷ 2.',
    explanation: 'In a right-angled triangle the square of the hypotenuse equals the sum of the squares of the two legs. Use hypotenuse mode when you know both legs, or leg mode when you know the hypotenuse and one leg — for example to find how far a ladder foot sits from a wall.',
    example: { inputs: { mode: 'hypotenuse', a: 3, b: 4 }, text: 'c = √(3² + 4²) = √(9 + 16) = √25 = 5, the classic 3-4-5 triangle.', result: '5' },
    faqs: [
      ['Does this work for any triangle?', 'Only right-angled triangles. For other triangles you need the law of cosines instead.'],
      ['Why must the hypotenuse be the longest side?', 'Because c² = a² + b² is larger than either a² or b² alone, so c is longer than each leg.'],
      ['What are Pythagorean triples?', 'Whole-number side sets like 3-4-5 or 5-12-13 that satisfy a² + b² = c² exactly.']
    ],
    related: ['trigonometry-calculator', 'coordinate-distance-calculator'],
    tests: [
      { inputs: { mode: 'hypotenuse', a: 3, b: 4 }, expect: '5' },
      { inputs: { mode: 'leg', a: 3, hypotenuse: 5 }, expect: '4' },
      { inputs: { mode: 'hypotenuse', a: 1.5, b: 2 }, expect: '2.5' },
      { inputs: { mode: 'hypotenuse', a: 5, b: 12 }, expect: '13' },
      { inputs: { mode: 'leg', a: 5, hypotenuse: 5 }, error: true }
    ]
  },
  {
    slug: 'trigonometry-calculator',
    name: 'Trigonometry Calculator',
    cat: 'K',
    short: 'Enter an angle in degrees to get sin, cos, tan, csc, sec and cot values instantly.',
    keywords: 'trigonometry calculator, sin cos tan calculator, csc sec cot, trig functions',
    inputs: [
      { id: 'angle', label: 'Angle', type: 'number', default: 30, step: 'any', unit: '°' }
    ],
    compute: function (v) {
      if (!H.isNum(v.angle)) return H.err('Please enter an angle in degrees.');
      const rad = v.angle * Math.PI / 180;
      const s = Math.sin(rad);
      const c = Math.cos(rad);
      const norm = ((v.angle % 360) + 360) % 360;
      const sinZero = norm === 0 || norm === 180;
      const cosZero = norm === 90 || norm === 270;
      const rows = [
        ['sin(' + H.fmt(v.angle) + '°)', sinZero ? '0' : H.fmt(s, 4)],
        ['cos(' + H.fmt(v.angle) + '°)', cosZero ? '0' : H.fmt(c, 4)],
        ['tan(' + H.fmt(v.angle) + '°)', cosZero ? 'undefined' : H.fmt(s / c, 4)],
        ['csc(' + H.fmt(v.angle) + '°)', sinZero ? 'undefined' : H.fmt(1 / s, 4)],
        ['sec(' + H.fmt(v.angle) + '°)', cosZero ? 'undefined' : H.fmt(1 / c, 4)],
        ['cot(' + H.fmt(v.angle) + '°)', sinZero ? 'undefined' : H.fmt(c / s, 4)]
      ];
      return H.ok('sin(' + H.fmt(v.angle) + '°)', sinZero ? '0' : H.fmt(s, 4), rows,
        'Functions shown as undefined involve division by zero at this angle.');
    },
    formula: 'tan = sin ÷ cos, csc = 1 ÷ sin, sec = 1 ÷ cos, cot = cos ÷ sin. Angles are converted from degrees to radians internally.',
    explanation: 'Enter any angle in degrees — negative angles and angles over 360° work too — and see all six trigonometric functions at once. Where a function would divide by zero, such as tan(90°), the result is honestly shown as undefined rather than a misleading huge number.',
    example: { inputs: { angle: 30 }, text: 'sin(30°) = 0.5 exactly, cos(30°) ≈ 0.866 and tan(30°) ≈ 0.5774.', result: '0.5' },
    faqs: [
      ['Why is tan(90°) undefined?', 'tan = sin ÷ cos and cos(90°) = 0, and division by zero has no defined value.'],
      ['Are the angles in degrees or radians?', 'Degrees. Enter 180 for a half turn, not 3.14159.'],
      ['What are csc, sec and cot?', 'They are the reciprocals: cosecant is 1 ÷ sin, secant is 1 ÷ cos and cotangent is 1 ÷ tan.']
    ],
    related: ['pythagorean-theorem-calculator', 'coordinate-distance-calculator'],
    tests: [
      { inputs: { angle: 30 }, expect: '0.5' },
      { inputs: { angle: 45 }, expect: '0.7071' },
      { inputs: { angle: 90 }, expect: 'undefined' },
      { inputs: { angle: 0 }, expect: 'undefined' },
      { inputs: { angle: NaN }, error: true }
    ]
  },
  {
    slug: 'coordinate-distance-calculator',
    name: 'Coordinate Distance Calculator',
    cat: 'K',
    short: 'Find the distance, midpoint and slope between two points on a coordinate plane.',
    keywords: 'distance calculator points, midpoint calculator, slope calculator, coordinate geometry',
    inputs: [
      { id: 'x1', label: 'x₁ (first point)', type: 'number', default: 0, step: 'any' },
      { id: 'y1', label: 'y₁ (first point)', type: 'number', default: 0, step: 'any' },
      { id: 'x2', label: 'x₂ (second point)', type: 'number', default: 3, step: 'any' },
      { id: 'y2', label: 'y₂ (second point)', type: 'number', default: 4, step: 'any' }
    ],
    compute: function (v) {
      if (![v.x1, v.y1, v.x2, v.y2].every(H.isNum)) return H.err('Please enter numbers for both points.');
      const dx = v.x2 - v.x1;
      const dy = v.y2 - v.y1;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const mx = (v.x1 + v.x2) / 2;
      const my = (v.y1 + v.y2) / 2;
      const slope = dx === 0 ? 'undefined (vertical line)' : H.fmt(dy / dx, 4);
      return H.ok('Distance', H.fmt(dist, 4), [
        ['Midpoint', '(' + H.fmt(mx, 4) + ', ' + H.fmt(my, 4) + ')'],
        ['Slope (Δy ÷ Δx)', slope],
        ['Δx (x₂ − x₁)', H.fmt(dx, 4)],
        ['Δy (y₂ − y₁)', H.fmt(dy, 4)]
      ], '');
    },
    formula: 'Distance = √((x₂ − x₁)² + (y₂ − y₁)²). Midpoint = ((x₁ + x₂) ÷ 2, (y₁ + y₂) ÷ 2). Slope = (y₂ − y₁) ÷ (x₂ − x₁).',
    explanation: 'The distance between two points comes straight from the Pythagorean theorem, treating the horizontal and vertical gaps as the legs of a right triangle. You also get the midpoint halfway between them and the slope of the line joining them, which is undefined for a vertical line.',
    example: { inputs: { x1: 0, y1: 0, x2: 3, y2: 4 }, text: 'Distance = √(3² + 4²) = √25 = 5, with midpoint (1.5, 2).', result: '5' },
    faqs: [
      ['Why is the slope of a vertical line undefined?', 'Slope divides the vertical change by the horizontal change, and the horizontal change is 0 for a vertical line.'],
      ['Does the order of the points matter?', 'No. Swapping the two points gives the same distance and midpoint, and the same slope.'],
      ['What units is the distance in?', 'The same units as your coordinates — if the points are in metres, the distance is in metres.']
    ],
    related: ['pythagorean-theorem-calculator', 'trigonometry-calculator'],
    tests: [
      { inputs: { x1: 0, y1: 0, x2: 3, y2: 4 }, expect: '5' },
      { inputs: { x1: 1, y1: 1, x2: 4, y2: 5 }, expect: '(2.5, 3)' },
      { inputs: { x1: 0, y1: 0, x2: 1.5, y2: 2 }, expect: '2.5' },
      { inputs: { x1: 2, y1: 1, x2: 2, y2: 5 }, expect: 'undefined' },
      { inputs: { x1: 1, y1: 1, x2: 1, y2: 1 }, expect: '0' }
    ]
  },
  {
    slug: 'sequence-calculator',
    name: 'Sequence Calculator',
    cat: 'K',
    short: 'Find the nth term and sum of an arithmetic or geometric sequence, with the first terms.',
    keywords: 'sequence calculator, arithmetic sequence, geometric sequence, nth term, series sum',
    inputs: [
      { id: 'type', label: 'Sequence type', type: 'select', default: 'arithmetic', options: [['arithmetic', 'Arithmetic (add a difference)'], ['geometric', 'Geometric (multiply by a ratio)']] },
      { id: 'first', label: 'First term', type: 'number', default: 2, step: 'any' },
      { id: 'step', label: 'Difference / ratio', type: 'number', default: 3, step: 'any', help: 'Common difference for arithmetic, common ratio for geometric.' },
      { id: 'n', label: 'n (which term / how many terms)', type: 'number', default: 5, step: '1', min: 1 }
    ],
    compute: function (v) {
      if (!H.isNum(v.first) || !H.isNum(v.step) || !H.isNum(v.n)) return H.err('Please enter numbers for the first term, difference/ratio and n.');
      if (!Number.isInteger(v.n) || v.n < 1) return H.err('n must be a positive whole number (1, 2, 3, …).');
      if (v.n > 10000) return H.err('n is too large (maximum 10,000).');
      const a = v.first, s = v.step, n = v.n;
      let nth, sum;
      const terms = [];
      if (v.type === 'geometric') {
        nth = a * Math.pow(s, n - 1);
        sum = s === 1 ? a * n : a * (Math.pow(s, n) - 1) / (s - 1);
        for (let i = 0; i < 5; i++) terms.push(H.fmt(a * Math.pow(s, i), 4));
      } else {
        nth = a + (n - 1) * s;
        sum = n / 2 * (2 * a + (n - 1) * s);
        for (let i = 0; i < 5; i++) terms.push(H.fmt(a + i * s, 4));
      }
      if (!H.isNum(nth) || !H.isNum(sum)) return H.err('The result is too large to represent — try a smaller n or ratio.');
      return H.ok('Term ' + n, H.fmt(nth, 4), [
        ['Sum of first ' + n + ' terms', H.fmt(sum, 4)],
        ['First 5 terms', terms.join(', ')],
        ['Sequence type', v.type === 'geometric' ? 'Geometric, ratio ' + H.fmt(s, 4) : 'Arithmetic, difference ' + H.fmt(s, 4)]
      ], '');
    },
    formula: 'Arithmetic: term n = a + (n − 1)d, sum = n ÷ 2 × (2a + (n − 1)d). Geometric: term n = a × r^(n − 1), sum = a × (r^n − 1) ÷ (r − 1).',
    explanation: 'An arithmetic sequence adds the same difference each step, like 2, 5, 8, 11, while a geometric sequence multiplies by the same ratio, like 3, 6, 12, 24. Enter the first term, the difference or ratio, and n to get the nth term plus the sum of the first n terms without writing them all out.',
    example: { inputs: { type: 'arithmetic', first: 2, step: 3, n: 5 }, text: 'Terms are 2, 5, 8, 11, 14, so term 5 is 14 and the sum is 40.', result: '14' },
    faqs: [
      ['What if the geometric ratio is 1?', 'Every term equals the first term, so the sum of n terms is simply n times the first term.'],
      ['Can the difference or ratio be negative?', 'Yes. A negative difference makes terms decrease, and a negative ratio makes them alternate in sign.'],
      ['What is the difference between a sequence and a series?', 'A sequence is the list of terms; a series is their sum. This calculator gives you both.']
    ],
    related: ['quadratic-equation-calculator', 'probability-calculator'],
    tests: [
      { inputs: { type: 'arithmetic', first: 2, step: 3, n: 5 }, expect: '14' },
      { inputs: { type: 'geometric', first: 3, step: 2, n: 4 }, expect: '24' },
      { inputs: { type: 'arithmetic', first: 1.5, step: 0.5, n: 4 }, expect: '3' },
      { inputs: { type: 'geometric', first: 5, step: 1, n: 10 }, expect: '50' },
      { inputs: { type: 'arithmetic', first: 2, step: 3, n: 0 }, error: true }
    ]
  }
]);

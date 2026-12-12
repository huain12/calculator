/* Education definitions */

var H = window.H;
window.CALC_DEFS = (window.CALC_DEFS || []).concat([
{
  slug: 'gpa-calculator', name: 'GPA Calculator', cat: 'E',
  short: 'Calculate grade point average from letter grades and course credits.',
  keywords: 'gpa calculator, grade point average, college gpa, credits',
  inputs: [
    { id:'grades', label:'Letter grades (comma separated)', type:'text', default:'A, B+, A-', placeholder:'A, B+, A-' },
    { id:'credits', label:'Credits per course (same order)', type:'text', default:'3, 3, 3', placeholder:'3, 3, 3' }
  ],
  compute: function (v) {
    var points = { 'A':4.0, 'A-':3.7, 'B+':3.3, 'B':3.0, 'B-':2.7, 'C+':2.3, 'C':2.0, 'C-':1.7, 'D+':1.3, 'D':1.0, 'F':0 };
    if (typeof v.grades !== 'string' || !v.grades.trim()) return H.err('Enter letter grades separated by commas, for example A, B+, A-.');
    var grades = v.grades.split(/[\s,;]+/).filter(function (t) { return t.length > 0; }).map(function (t) { return t.toUpperCase(); });
    var credits = H.parseList(v.credits);
    if (!grades.length) return H.err('Enter at least one letter grade.');
    if (!credits) return H.err('Enter credits as numbers separated by commas, for example 3, 3, 3.');
    if (grades.length !== credits.length) return H.err('Grades and credits must have the same number of entries. You entered ' + grades.length + ' grades and ' + credits.length + ' credit values.');
    var quality = 0, totalCredits = 0;
    for (var i = 0; i < grades.length; i++) {
      if (!(grades[i] in points)) return H.err('Unknown grade "' + grades[i] + '". Use A, A-, B+, B, B-, C+, C, C-, D+, D, or F.');
      if (credits[i] <= 0) return H.err('Credits must be greater than zero.');
      quality += points[grades[i]] * credits[i];
      totalCredits += credits[i];
    }
    var gpa = quality / totalCredits;
    return H.ok('Your GPA', H.fmt(gpa) + ' / 4.0', [
      ['Total credits', H.fmt(totalCredits) + ' credits'],
      ['Quality points', H.fmt(quality)],
      ['Courses counted', H.fmt(grades.length, 0)]
    ], 'Uses the common 4.0 scale. Your school may weight grades slightly differently.');
  },
  formula: 'GPA = total quality points ÷ total credits, where quality points = grade points × credits. A = 4.0, A- = 3.7, B+ = 3.3, B = 3.0, B- = 2.7, C+ = 2.3, C = 2.0, C- = 1.7, D+ = 1.3, D = 1.0, F = 0.',
  explanation: 'Each course contributes in proportion to its credits, so a 4-credit course moves your GPA more than a 1-credit course. Enter grades and credits in the same order and the calculator weights them correctly.',
  example: { inputs:{grades:'A, B+, A-',credits:'3, 3, 3'}, text:'Points are 4.0, 3.3, and 3.7. Quality points = 3 × (4.0 + 3.3 + 3.7) = 33, over 9 credits, giving a GPA of 3.67.', result:'3.67' },
  faqs: [
    ['What is a good GPA?','On a 4.0 scale, 3.5 or above is generally strong, and 3.0 is a common minimum for many programmes and employers.'],
    ['Does an F count in GPA?','Yes. An F adds zero quality points but its credits still count, which pulls the average down.'],
    ['Can I include plus and minus grades?','Yes. A-, B+, and the other plus/minus grades listed in the formula are all supported.']
  ],
  related: ['cgpa-calculator','grade-calculator','final-grade-calculator'],
  tests: [
    { inputs:{grades:'A, B+, A-',credits:'3, 3, 3'}, expect:'3.67' },
    { inputs:{grades:'B, C',credits:'3, 1'}, expect:'2.75' },
    { inputs:{grades:'A, A',credits:'3, 3'}, expect:'4 / 4.0' },
    { inputs:{grades:'A, B',credits:'3'}, error:true }
  ]
},
{
  slug: 'cgpa-calculator', name: 'CGPA Calculator', cat: 'E',
  short: 'Calculate cumulative GPA across semesters from semester GPAs and credits.',
  keywords: 'cgpa calculator, cumulative gpa, cgpa to percentage, semester gpa',
  inputs: [
    { id:'gpas', label:'Semester GPAs (comma separated, 10-point scale)', type:'text', default:'8.5, 8.8, 8.6', placeholder:'8.5, 8.8, 8.6' },
    { id:'credits', label:'Credits per semester (same order)', type:'text', default:'20, 20, 20', placeholder:'20, 20, 20' }
  ],
  compute: function (v) {
    var gpas = H.parseList(v.gpas);
    var credits = H.parseList(v.credits);
    if (!gpas) return H.err('Enter semester GPAs as numbers separated by commas, for example 8.5, 8.8, 8.6.');
    if (!credits) return H.err('Enter credits as numbers separated by commas, for example 20, 20, 20.');
    if (gpas.length !== credits.length) return H.err('GPAs and credits must have the same number of entries. You entered ' + gpas.length + ' GPAs and ' + credits.length + ' credit values.');
    var sum = 0, totalCredits = 0;
    for (var i = 0; i < gpas.length; i++) {
      if (gpas[i] < 0 || gpas[i] > 10) return H.err('Semester GPAs must be between 0 and 10 on the 10-point scale.');
      if (credits[i] <= 0) return H.err('Credits must be greater than zero.');
      sum += gpas[i] * credits[i];
      totalCredits += credits[i];
    }
    var cgpa = sum / totalCredits;
    return H.ok('Your CGPA', H.fmt(cgpa) + ' / 10', [
      ['Approximate percentage (CGPA × 9.5)', H.fmt(cgpa * 9.5) + '% approx.'],
      ['Total credits', H.fmt(totalCredits) + ' credits'],
      ['Semesters counted', H.fmt(gpas.length, 0)]
    ], 'The percentage uses the common CGPA × 9.5 approximation and may differ from your institution conversion.');
  },
  formula: 'CGPA = sum of (semester GPA × semester credits) ÷ total credits. Approximate percentage = CGPA × 9.5.',
  explanation: 'CGPA averages your semester results weighted by credits, so a heavy semester counts more than a light one. This version uses the 10-point scale common in India, and the percentage row uses the widely used multiply-by-9.5 approximation.',
  example: { inputs:{gpas:'8.5, 8.8, 8.6',credits:'20, 20, 20'}, text:'(8.5 × 20 + 8.8 × 20 + 8.6 × 20) ÷ 60 = 518 ÷ 60 = 8.63, about 82.02% by the × 9.5 approximation.', result:'8.63' },
  faqs: [
    ['Is CGPA just the average of semester GPAs?','Only if every semester has equal credits. Weighting by credits is the correct general method.'],
    ['How accurate is CGPA × 9.5?','It is an approximation used by many boards. Universities often publish their own conversion, which takes priority.'],
    ['Can I use a 4.0 scale here?','The weighted average still works mathematically, but the percentage row assumes a 10-point CGPA, so ignore that row for 4.0 scales.']
  ],
  related: ['gpa-calculator','grade-calculator','marks-calculator'],
  tests: [
    { inputs:{gpas:'8.5, 8.8, 8.6',credits:'20, 20, 20'}, expect:'8.63' },
    { inputs:{gpas:'8, 9',credits:'10, 30'}, expect:'8.75' },
    { inputs:{gpas:'10',credits:'1'}, expect:'10 / 10' },
    { inputs:{gpas:'8.5, 8.8',credits:'20'}, error:true }
  ]
},
{
  slug: 'grade-calculator', name: 'Grade Calculator', cat: 'E',
  short: 'Turn points earned and points possible into a percentage and letter grade.',
  keywords: 'grade calculator, points to percentage, letter grade, test grade',
  inputs: [
    { id:'earned', label:'Points earned', type:'number', default:85, step:'any' },
    { id:'possible', label:'Points possible', type:'number', default:100, step:'any' }
  ],
  compute: function (v) {
    if (!H.isNum(v.earned) || !H.isNum(v.possible) || v.earned < 0 || v.possible <= 0) return H.err('Enter points earned of zero or more and points possible greater than zero.');
    var pct = v.earned / v.possible * 100;
    var letter = pct >= 93 ? 'A' : pct >= 90 ? 'A-' : pct >= 87 ? 'B+' : pct >= 83 ? 'B' : pct >= 80 ? 'B-' : pct >= 77 ? 'C+' : pct >= 73 ? 'C' : pct >= 70 ? 'C-' : pct >= 67 ? 'D+' : pct >= 63 ? 'D' : pct >= 60 ? 'D-' : 'F';
    return H.ok('Your grade', H.fmt(pct) + '%', [
      ['Letter grade', letter],
      ['Points missed', H.fmt(Math.max(0, v.possible - v.earned)) + ' of ' + H.fmt(v.possible)]
    ], pct > 100 ? 'Over 100% — this includes extra credit.' : 'Letter bands use a common plus/minus scale; your school may differ.');
  },
  formula: 'Percentage = points earned ÷ points possible × 100. Letter bands: A 93+, A- 90+, B+ 87+, B 83+, B- 80+, C+ 77+, C 73+, C- 70+, D+ 67+, D 63+, D- 60+, below 60 F.',
  explanation: 'Teachers often mark in points rather than percentages, especially on tests with uneven question values. This converts your score to the familiar percentage and letter grade in one step.',
  example: { inputs:{earned:85,possible:100}, text:'85 ÷ 100 × 100 = 85%, which falls in the B band (83 to 86.9).', result:'85%' },
  faqs: [
    ['Can my grade be over 100%?','Yes, if extra credit pushes earned points above points possible. The calculator shows it and notes the extra credit.'],
    ['Do all schools use these letter bands?','No. Some use straight 90/80/70/60 cutoffs without plus and minus grades. The percentage is exact either way.'],
    ['How many points do I need for an A?','At least 93% of the points possible under this scale. Multiply points possible by 0.93.']
  ],
  related: ['exam-percentage-calculator','final-grade-calculator','gpa-calculator'],
  tests: [
    { inputs:{earned:85,possible:100}, expect:'85%' },
    { inputs:{earned:45,possible:50}, expect:'90%' },
    { inputs:{earned:100,possible:100}, expect:'100%' },
    { inputs:{earned:85,possible:0}, error:true }
  ]
},
{
  slug: 'exam-percentage-calculator', name: 'Exam Percentage Calculator', cat: 'E',
  short: 'Calculate your exam percentage from marks obtained and total marks.',
  keywords: 'exam percentage calculator, marks percentage, percentage of marks',
  inputs: [
    { id:'obtained', label:'Marks obtained', type:'number', default:432, step:'any' },
    { id:'total', label:'Total marks', type:'number', default:500, step:'any' }
  ],
  compute: function (v) {
    if (!H.isNum(v.obtained) || !H.isNum(v.total) || v.obtained < 0 || v.total <= 0) return H.err('Enter marks obtained of zero or more and total marks greater than zero.');
    if (v.obtained > v.total) return H.err('Marks obtained cannot be more than total marks. Please check both values.');
    var pct = v.obtained / v.total * 100;
    return H.ok('Exam percentage', H.fmt(pct) + '%', [
      ['Marks lost', H.fmt(v.total - v.obtained) + ' of ' + H.fmt(v.total)],
      ['Fraction', H.fmt(v.obtained) + ' / ' + H.fmt(v.total)]
    ], '');
  },
  formula: 'Percentage = marks obtained ÷ total marks × 100.',
  explanation: 'Result sheets often report raw marks out of totals like 500 or 600, which are hard to compare at a glance. Converting to a percentage puts any exam on the same 0 to 100 scale.',
  example: { inputs:{obtained:432,total:500}, text:'432 ÷ 500 × 100 = 86.4%.', result:'86.4%' },
  faqs: [
    ['How do I combine several exams?','Add all marks obtained and all total marks, then divide. Use the marks calculator to do this for a list of subjects.'],
    ['What percentage is a pass?','It varies by board and level; many systems use 33% or 40%. Check your institution rules.'],
    ['Can marks obtained exceed total marks?','Not normally, so the calculator flags it as an input error rather than showing over 100%.']
  ],
  related: ['marks-calculator','grade-calculator','cgpa-calculator'],
  tests: [
    { inputs:{obtained:432,total:500}, expect:'86.4%' },
    { inputs:{obtained:75,total:100}, expect:'75%' },
    { inputs:{obtained:0,total:100}, expect:'0%' },
    { inputs:{obtained:110,total:100}, error:true }
  ]
},
{
  slug: 'marks-calculator', name: 'Marks Calculator', cat: 'E',
  short: 'Total subject marks and find overall percentage, average, highest, and lowest.',
  keywords: 'marks calculator, total marks, subject marks percentage, average marks',
  inputs: [
    { id:'marks', label:'Subject marks (comma separated)', type:'text', default:'85, 92, 78, 88', placeholder:'85, 92, 78, 88' },
    { id:'maxPer', label:'Maximum marks per subject', type:'number', default:100, step:'any' }
  ],
  compute: function (v) {
    var marks = H.parseList(v.marks);
    if (!marks) return H.err('Enter subject marks as numbers separated by commas, for example 85, 92, 78, 88.');
    if (!H.isNum(v.maxPer) || v.maxPer <= 0) return H.err('Enter maximum marks per subject greater than zero.');
    var total = 0, hi = marks[0], lo = marks[0];
    for (var i = 0; i < marks.length; i++) {
      if (marks[i] < 0) return H.err('Marks cannot be negative.');
      if (marks[i] > v.maxPer) return H.err('A subject mark of ' + H.fmt(marks[i]) + ' is above the maximum of ' + H.fmt(v.maxPer) + '. Please check your inputs.');
      total += marks[i];
      if (marks[i] > hi) hi = marks[i];
      if (marks[i] < lo) lo = marks[i];
    }
    var maxTotal = v.maxPer * marks.length;
    return H.ok('Overall percentage', H.fmt(total / maxTotal * 100) + '%', [
      ['Total marks', H.fmt(total) + ' / ' + H.fmt(maxTotal)],
      ['Average per subject', H.fmt(total / marks.length)],
      ['Highest subject', H.fmt(hi)],
      ['Lowest subject', H.fmt(lo)]
    ], '');
  },
  formula: 'Total = sum of subject marks. Percentage = total ÷ (maximum per subject × number of subjects) × 100. Average = total ÷ number of subjects.',
  explanation: 'Enter every subject mark and the maximum each subject was marked out of, and this totals them into an overall percentage. The highest and lowest rows help you spot strengths and subjects that need work.',
  example: { inputs:{marks:'85, 92, 78, 88',maxPer:100}, text:'Total = 85 + 92 + 78 + 88 = 343 out of 400, which is 85.75%.', result:'85.75%' },
  faqs: [
    ['What if subjects have different maximums?','This calculator assumes one shared maximum. For mixed maximums, convert each subject to a percentage first or total obtained and total maximum separately.'],
    ['Can I enter decimal marks?','Yes, marks like 85.5 are accepted.'],
    ['How is average different from percentage?','Average is marks per subject; percentage scales that against the maximum, so they match only when the maximum is 100.']
  ],
  related: ['exam-percentage-calculator','cgpa-calculator','weighted-average-calculator'],
  tests: [
    { inputs:{marks:'85, 92, 78, 88',maxPer:100}, expect:'85.75%' },
    { inputs:{marks:'50, 50',maxPer:50}, expect:'100%' },
    { inputs:{marks:'0',maxPer:100}, expect:'0%' },
    { inputs:{marks:'85, 120',maxPer:100}, error:true }
  ]
},
{
  slug: 'final-grade-calculator', name: 'Final Grade Calculator', cat: 'E',
  short: 'Work out the final exam score you need to reach your desired course grade.',
  keywords: 'final grade calculator, grade needed on final, exam score needed',
  inputs: [
    { id:'current', label:'Current grade', type:'number', default:88, step:'any', unit:'%' },
    { id:'desired', label:'Desired final grade', type:'number', default:90, step:'any', unit:'%' },
    { id:'weight', label:'Final exam weight', type:'number', default:40, step:'any', unit:'%', help:'How much of the course grade the final exam counts for.' }
  ],
  compute: function (v) {
    if (!H.isNum(v.current) || !H.isNum(v.desired) || !H.isNum(v.weight) || v.current < 0 || v.current > 100 || v.desired < 0 || v.desired > 100) return H.err('Enter current and desired grades between 0% and 100%.');
    if (v.weight <= 0 || v.weight > 100) return H.err('Final exam weight must be greater than 0% and at most 100%.');
    var w = v.weight / 100;
    var required = (v.desired - v.current * (1 - w)) / w;
    var status, headline;
    if (required <= 0) { status = 'Already secured — you reach the desired grade even with 0% on the final.'; headline = '0% needed'; }
    else if (required > 100) { status = 'Not possible — even 100% on the final cannot reach the desired grade.'; headline = H.fmt(required) + '% needed'; }
    else { status = 'Achievable — score at least this on the final exam.'; headline = H.fmt(required) + '% needed'; }
    var maxFinal = v.current * (1 - w) + 100 * w;
    return H.ok('Required final exam score', headline, [
      ['Status', status],
      ['Best possible course grade', H.fmt(maxFinal) + '%'],
      ['Course grade if you score 0% on the final', H.fmt(v.current * (1 - w)) + '%']
    ], '');
  },
  formula: 'Required final score = (desired grade − current grade × (1 − weight)) ÷ weight, with weight as a decimal. Above 100% means the goal is not reachable.',
  explanation: 'Your current grade covers the part of the course already marked, and the final exam fills the rest. This solves for the exam score that lands exactly on your target, and tells you plainly if the target is already secured or out of reach.',
  example: { inputs:{current:88,desired:90,weight:40}, text:'(90 − 88 × 0.6) ÷ 0.4 = (90 − 52.8) ÷ 0.4 = 93% needed on the final.', result:'93% needed' },
  faqs: [
    ['What if the required score is over 100%?','The desired grade cannot be reached, even with a perfect final. The best possible course grade row shows your ceiling.'],
    ['What does already secured mean?','Your current marks alone reach the target, so the required score is zero or below.'],
    ['Where do I find the final exam weight?','It is in the course syllabus or grading breakdown, often stated as a percentage of the total grade.']
  ],
  related: ['grade-calculator','gpa-calculator','weighted-average-calculator'],
  tests: [
    { inputs:{current:88,desired:90,weight:40}, expect:'93% needed' },
    { inputs:{current:80,desired:85,weight:50}, expect:'90% needed' },
    { inputs:{current:85,desired:90,weight:30}, expect:'Not possible' },
    { inputs:{current:88,desired:90,weight:0}, error:true }
  ]
},
{
  slug: 'weighted-average-calculator', name: 'Weighted Average Calculator', cat: 'E',
  short: 'Calculate a weighted average from a list of values and their weights.',
  keywords: 'weighted average calculator, weighted mean, values and weights',
  inputs: [
    { id:'values', label:'Values (comma separated)', type:'text', default:'80, 90, 70', placeholder:'80, 90, 70' },
    { id:'weights', label:'Weights (same order)', type:'text', default:'40, 40, 20', placeholder:'40, 40, 20' }
  ],
  compute: function (v) {
    var values = H.parseList(v.values);
    var weights = H.parseList(v.weights);
    if (!values) return H.err('Enter values as numbers separated by commas, for example 80, 90, 70.');
    if (!weights) return H.err('Enter weights as numbers separated by commas, for example 40, 40, 20.');
    if (values.length !== weights.length) return H.err('Values and weights must have the same number of entries. You entered ' + values.length + ' values and ' + weights.length + ' weights.');
    var sum = 0, wSum = 0, plain = 0;
    for (var i = 0; i < values.length; i++) {
      if (weights[i] < 0) return H.err('Weights cannot be negative.');
      sum += values[i] * weights[i];
      wSum += weights[i];
      plain += values[i];
    }
    if (wSum === 0) return H.err('At least one weight must be greater than zero.');
    return H.ok('Weighted average', H.fmt(sum / wSum), [
      ['Total weight', H.fmt(wSum)],
      ['Simple average (for comparison)', H.fmt(plain / values.length)],
      ['Entries counted', H.fmt(values.length, 0)]
    ], '');
  },
  formula: 'Weighted average = sum of (value × weight) ÷ sum of weights.',
  explanation: 'A weighted average lets important entries count more, which is how course grades, GPA, and price indexes work. Weights can be percentages, credits, or counts — only their relative sizes matter.',
  example: { inputs:{values:'80, 90, 70',weights:'40, 40, 20'}, text:'(80 × 40 + 90 × 40 + 70 × 20) ÷ 100 = 8,200 ÷ 100 = 82.', result:'82' },
  faqs: [
    ['Do weights need to add up to 100?','No. The calculator divides by the total weight, so credits, counts, or percentages all work.'],
    ['When is weighted better than simple average?','Whenever entries represent different amounts, such as courses with different credits or tests worth different points.'],
    ['Can a weight be zero?','Yes, a zero weight excludes that value. At least one weight must be positive.']
  ],
  related: ['gpa-calculator','final-grade-calculator','marks-calculator'],
  tests: [
    { inputs:{values:'80, 90, 70',weights:'40, 40, 20'}, expect:'82' },
    { inputs:{values:'10, 20, 30',weights:'1, 2, 3'}, expect:'23.33' },
    { inputs:{values:'5',weights:'2'}, expect:'5' },
    { inputs:{values:'10, 20',weights:'0, 0'}, error:true }
  ]
},
{
  slug: 'study-time-calculator', name: 'Study Time Calculator', cat: 'E',
  short: 'Plan total study hours from subjects, weekly hours per subject, and weeks.',
  keywords: 'study time calculator, study hours planner, study schedule hours',
  inputs: [
    { id:'subjects', label:'Number of subjects', type:'number', default:5, step:'any' },
    { id:'hoursPerWeek', label:'Hours per subject per week', type:'number', default:4, step:'any', unit:'hours' },
    { id:'weeks', label:'Number of weeks', type:'number', default:12, step:'any', unit:'weeks' }
  ],
  compute: function (v) {
    if (!H.isNum(v.subjects) || !H.isNum(v.hoursPerWeek) || !H.isNum(v.weeks) || v.subjects <= 0 || Math.floor(v.subjects) !== v.subjects || v.hoursPerWeek < 0 || v.weeks < 0) return H.err('Enter a whole number of subjects above zero, and hours and weeks of zero or more.');
    var perWeek = v.subjects * v.hoursPerWeek;
    var total = perWeek * v.weeks;
    return H.ok('Total study time', H.fmt(total) + ' hours', [
      ['Study time per week', H.fmt(perWeek) + ' hours/week'],
      ['Average per day (7-day week)', H.fmt(perWeek / 7) + ' hours/day'],
      ['Total per subject', H.fmt(v.hoursPerWeek * v.weeks) + ' hours']
    ], '');
  },
  formula: 'Total hours = subjects × hours per subject per week × weeks. Daily average = weekly hours ÷ 7.',
  explanation: 'A realistic study plan starts from the hours you can actually give each subject each week. This turns that weekly commitment into a term total and a daily average, so you can check the plan fits your life before exams approach.',
  example: { inputs:{subjects:5,hoursPerWeek:4,weeks:12}, text:'5 subjects × 4 hours × 12 weeks = 240 hours in total, which is 20 hours a week.', result:'240 hours' },
  faqs: [
    ['How many hours should I study per subject?','It depends on difficulty and deadlines. Many students plan 2 to 5 hours per subject weekly during term, rising before exams.'],
    ['Is the daily average over 5 or 7 days?','It uses 7 days. If you study only on weekdays, divide the weekly hours by 5 instead.'],
    ['Can subjects have different hours?','This assumes equal time. For uneven plans, run it per subject group or use the weighted average calculator.']
  ],
  related: ['attendance-calculator','final-grade-calculator','grade-calculator'],
  tests: [
    { inputs:{subjects:5,hoursPerWeek:4,weeks:12}, expect:'240 hours' },
    { inputs:{subjects:3,hoursPerWeek:2.5,weeks:8}, expect:'60 hours' },
    { inputs:{subjects:4,hoursPerWeek:3,weeks:0}, expect:'0 hours' },
    { inputs:{subjects:0,hoursPerWeek:4,weeks:12}, error:true }
  ]
},
{
  slug: 'attendance-calculator', name: 'Attendance Calculator', cat: 'E',
  short: 'Check attendance percentage and how many classes you need or can miss.',
  keywords: 'attendance calculator, attendance percentage, classes needed, bunk calculator',
  inputs: [
    { id:'attended', label:'Classes attended', type:'number', default:45, step:'any' },
    { id:'total', label:'Total classes held', type:'number', default:50, step:'any' },
    { id:'required', label:'Required attendance', type:'number', default:75, step:'any', unit:'%' }
  ],
  compute: function (v) {
    if (!H.isNum(v.attended) || !H.isNum(v.total) || !H.isNum(v.required) || v.attended < 0 || v.total <= 0 || v.required <= 0 || v.required > 100) return H.err('Enter valid class counts and a required percentage between 1% and 100%.');
    if (v.attended > v.total) return H.err('Classes attended cannot be more than total classes held.');
    var pct = v.attended / v.total * 100;
    var r = v.required / 100;
    var row;
    if (pct >= v.required) {
      var canMiss = r >= 1 ? 0 : Math.floor(v.attended / r - v.total);
      row = ['Classes you can miss and stay at or above ' + H.fmt(v.required) + '%', H.fmt(canMiss, 0) + ' classes'];
    } else if (r >= 1) {
      row = ['Classes needed to reach ' + H.fmt(v.required) + '%', 'Not reachable — 100% is no longer possible'];
    } else {
      var needed = Math.ceil((r * v.total - v.attended) / (1 - r));
      row = ['Classes you must attend in a row to reach ' + H.fmt(v.required) + '%', H.fmt(needed, 0) + ' classes'];
    }
    return H.ok('Current attendance', H.fmt(pct) + '%', [
      row,
      ['Classes missed so far', H.fmt(v.total - v.attended, 0) + ' classes']
    ], 'Assumes future classes are all attended when calculating classes needed, and all missed when calculating classes you can skip.');
  },
  formula: 'Attendance % = attended ÷ total × 100. Classes needed x solves (attended + x) ÷ (total + x) = required. Classes you can miss x solves attended ÷ (total + x) = required.',
  explanation: 'Many institutions require 75% attendance to sit exams, so knowing your margin matters. This shows your current percentage plus either how many classes you can safely miss or how many you must attend in a row to recover.',
  example: { inputs:{attended:45,total:50,required:75}, text:'45 ÷ 50 = 90%. Missing 10 more gives 45 ÷ 60 = 75%, so 10 classes can be missed.', result:'90%' },
  faqs: [
    ['How is classes needed calculated?','Each class you attend also adds to the total, so the formula solves (attended + x) ÷ (total + x) for the required percentage.'],
    ['What if I am exactly at the requirement?','You are meeting it, and the classes-you-can-miss figure will be zero until you attend more.'],
    ['Does this count future scheduled classes?','It works from classes held so far and assumes the pattern in the note. Re-run it as totals change.']
  ],
  related: ['study-time-calculator','grade-calculator','exam-percentage-calculator'],
  tests: [
    { inputs:{attended:45,total:50,required:75}, expect:'90%' },
    { inputs:{attended:30,total:50,required:75}, expect:'30 classes' },
    { inputs:{attended:50,total:50,required:100}, expect:'100%' },
    { inputs:{attended:55,total:50,required:75}, error:true }
  ]
},
{
  slug: 'scientific-notation-calculator', name: 'Scientific Notation Calculator', cat: 'E',
  short: 'Convert numbers to and from scientific notation, a × 10^n form.',
  keywords: 'scientific notation calculator, standard form, a x 10^n, exponent notation',
  inputs: [
    { id:'mode', label:'Conversion', type:'select', default:'to', options:[['to','Number to scientific notation'],['from','Scientific notation to number']] },
    { id:'number', label:'Number (for first mode)', type:'number', default:12345, step:'any' },
    { id:'coefficient', label:'Coefficient a (for second mode)', type:'number', default:1.2345, step:'any' },
    { id:'exponent', label:'Exponent n (for second mode)', type:'number', default:4, step:'any' }
  ],
  compute: function (v) {
    if (v.mode === 'from') {
      if (!H.isNum(v.coefficient) || !H.isNum(v.exponent) || Math.floor(v.exponent) !== v.exponent) return H.err('Enter a coefficient and a whole-number exponent.');
      var value = v.coefficient * Math.pow(10, v.exponent);
      if (!H.isNum(value)) return H.err('That result is too large or too small to display.');
      return H.ok('Number', H.fmt(value, 10), [
        ['Scientific notation', H.fmt(v.coefficient, 10) + ' × 10^' + v.exponent],
        ['Coefficient', H.fmt(v.coefficient, 10)],
        ['Exponent', String(v.exponent)]
      ], '');
    }
    if (!H.isNum(v.number)) return H.err('Enter a number to convert.');
    if (v.number === 0) {
      return H.ok('Scientific notation', '0 × 10^0', [
        ['Coefficient', '0'],
        ['Exponent', '0']
      ], 'Zero has no standard scientific notation exponent, so 0 × 10^0 is shown.');
    }
    var exp = Math.floor(Math.log10(Math.abs(v.number)));
    var coeff = v.number / Math.pow(10, exp);
    coeff = parseFloat(coeff.toPrecision(10));
    if (Math.abs(coeff) >= 10) { coeff = coeff / 10; exp++; }
    return H.ok('Scientific notation', H.fmt(coeff, 10) + ' × 10^' + exp, [
      ['Coefficient', H.fmt(coeff, 10)],
      ['Exponent', String(exp)]
    ], '');
  },
  formula: 'Scientific notation writes a number as a × 10^n, where the coefficient a is at least 1 and less than 10 (or negative), and n is a whole number. Converting back: value = a × 10^n.',
  explanation: 'Scientific notation compresses very large and very small numbers, such as distances in astronomy or sizes in chemistry, into a short coefficient and power of ten. This converts in both directions and shows the coefficient and exponent separately.',
  example: { inputs:{mode:'to',number:12345,coefficient:1.2345,exponent:4}, text:'12,345 = 1.2345 × 10,000 = 1.2345 × 10^4.', result:'1.2345 × 10^4' },
  faqs: [
    ['What does a negative exponent mean?','The number is smaller than 1. For example, 5.6 × 10^-3 equals 0.0056.'],
    ['Is this the same as standard form?','Yes. In the UK, scientific notation is often called standard form or standard index form.'],
    ['Why must the coefficient be under 10?','That convention makes every number have exactly one correct scientific notation form.']
  ],
  related: ['weighted-average-calculator','grade-calculator','marks-calculator'],
  tests: [
    { inputs:{mode:'to',number:12345,coefficient:1.2345,exponent:4}, expect:'1.2345 × 10^4' },
    { inputs:{mode:'to',number:0.0056,coefficient:1,exponent:0}, expect:'5.6 × 10^-3' },
    { inputs:{mode:'to',number:0,coefficient:1,exponent:0}, expect:'0 × 10^0' },
    { inputs:{mode:'from',number:0,coefficient:2.5,exponent:3}, expect:'2,500' },
    { inputs:{mode:'from',number:0,coefficient:2.5,exponent:2.5}, error:true }
  ]
}
]);

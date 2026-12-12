/* Age & Date definitions */

var H = window.H;
window.CALC_DEFS = (window.CALC_DEFS || []).concat([
{
  slug: 'age-calculator', name: 'Age Calculator', cat: 'D',
  short: 'Calculate exact age in years, months, and days from a date of birth to any date.',
  keywords: 'age calculator, exact age, how old am i, age in days',
  inputs: [
    { id:'dob', label:'Date of birth', type:'date', default:'1990-06-15' },
    { id:'at', label:'Age at date', type:'date', default:'2026-12-12' }
  ],
  compute: function (v) {
    var dob = H.parseDate(v.dob), at = H.parseDate(v.at);
    if (!dob || !at) return H.err('Enter both dates in YYYY-MM-DD format.');
    if (at < dob) return H.err('The age-at date must be on or after the date of birth.');
    var y = at.getUTCFullYear() - dob.getUTCFullYear();
    var m = at.getUTCMonth() - dob.getUTCMonth();
    var d = at.getUTCDate() - dob.getUTCDate();
    if (d < 0) { m--; d += new Date(Date.UTC(at.getUTCFullYear(), at.getUTCMonth(), 0)).getUTCDate(); }
    if (m < 0) { y--; m += 12; }
    var totalDays = H.daysBetween(dob, at);
    var next = new Date(Date.UTC(at.getUTCFullYear(), dob.getUTCMonth(), dob.getUTCDate()));
    if (dob.getUTCMonth() === 1 && dob.getUTCDate() === 29 && next.getUTCMonth() !== 1) next = new Date(Date.UTC(at.getUTCFullYear(), 2, 1));
    if (next < at) {
      next = new Date(Date.UTC(at.getUTCFullYear() + 1, dob.getUTCMonth(), dob.getUTCDate()));
      if (dob.getUTCMonth() === 1 && dob.getUTCDate() === 29 && next.getUTCMonth() !== 1) next = new Date(Date.UTC(at.getUTCFullYear() + 1, 2, 1));
    }
    return H.ok('Exact age', y + ' years, ' + m + ' months, ' + d + ' days', [
      ['Total days lived', H.fmt(totalDays, 0) + ' days'],
      ['Total weeks', H.fmt(Math.floor(totalDays / 7), 0) + ' weeks and ' + (totalDays % 7) + ' days'],
      ['Next birthday', H.fmtDate(next) + ' (in ' + H.daysBetween(at, next) + ' days, turning ' + (next.getUTCFullYear() - dob.getUTCFullYear()) + ')']
    ], '');
  },
  formula: 'Age is counted in whole years from the birthday, then whole months, then remaining days. Total days is the exact day count between the two dates, including leap days.',
  explanation: 'This calculator gives an exact age rather than a rounded number of years, which is handy for forms, eligibility checks, and milestones. February 29 birthdays are treated as March 1 in non-leap years for the next-birthday date.',
  example: { inputs:{dob:'1990-06-15',at:'2026-12-12'}, text:'From 15 June 1990 to 12 December 2026 is 36 whole years, then 5 months to 15 November, then 27 days.', result:'36 years, 5 months, 27 days' },
  faqs: [
    ['How are leap years handled?','Total days counts every real calendar day, so each February 29 between the dates adds one day.'],
    ['What if the age-at date is my birthday?','The months and days both show zero and the next birthday is that same day.'],
    ['Can I calculate age at a past date?','Yes. Set the age-at date to any date on or after the date of birth, such as a photo date or an event date.']
  ],
  related: ['birthday-calculator','date-difference-calculator','countdown-calculator'],
  tests: [
    { inputs:{dob:'1990-06-15',at:'2026-12-12'}, expect:'36 years, 5 months, 27 days' },
    { inputs:{dob:'2000-01-01',at:'2026-01-01'}, expect:'9,497 days' },
    { inputs:{dob:'2026-12-12',at:'2026-12-12'}, expect:'0 years, 0 months, 0 days' },
    { inputs:{dob:'2026-12-12',at:'2026-12-11'}, error:true }
  ]
},
{
  slug: 'date-difference-calculator', name: 'Date Difference Calculator', cat: 'D',
  short: 'Find the difference between two dates in years, months, days, weeks, and total days.',
  keywords: 'date difference calculator, time between dates, years months days between',
  inputs: [
    { id:'start', label:'Start date', type:'date', default:'2026-01-01' },
    { id:'end', label:'End date', type:'date', default:'2026-12-12' }
  ],
  compute: function (v) {
    var a = H.parseDate(v.start), b = H.parseDate(v.end);
    if (!a || !b) return H.err('Enter both dates in YYYY-MM-DD format.');
    if (b < a) return H.err('The end date must be on or after the start date. Swap the dates to measure the gap.');
    var y = b.getUTCFullYear() - a.getUTCFullYear();
    var m = b.getUTCMonth() - a.getUTCMonth();
    var d = b.getUTCDate() - a.getUTCDate();
    if (d < 0) { m--; d += new Date(Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), 0)).getUTCDate(); }
    if (m < 0) { y--; m += 12; }
    var total = H.daysBetween(a, b);
    return H.ok('Difference', y + ' years, ' + m + ' months, ' + d + ' days', [
      ['Total days', H.fmt(total, 0) + ' days'],
      ['Total weeks', H.fmt(Math.floor(total / 7), 0) + ' weeks and ' + (total % 7) + ' days'],
      ['Total months (approx.)', H.fmt(total / 30.4375) + ' months']
    ], '');
  },
  formula: 'Whole years and months are counted from the start date anniversary, then remaining days. Total days is the exact calendar day count, including leap days.',
  explanation: 'Use this to measure how long a project, contract, or relationship has lasted in calendar terms. The years-months-days figure follows anniversaries, while total days and weeks give the same gap in fixed units.',
  example: { inputs:{start:'2026-01-01',end:'2026-12-12'}, text:'1 January to 1 December 2026 is 11 months, plus 11 days to 12 December — 345 days in total.', result:'0 years, 11 months, 11 days' },
  faqs: [
    ['Does the count include both end dates?','No, it measures elapsed time. The same start and end date gives zero days; add one if you need an inclusive count.'],
    ['Why can months look uneven?','Calendar months have 28 to 31 days, so the months figure follows real month lengths rather than 30-day blocks.'],
    ['What happens if the end date is earlier?','The calculator asks you to swap the dates, so the result is always a positive duration.']
  ],
  related: ['days-between-dates-calculator','age-calculator','working-days-calculator'],
  tests: [
    { inputs:{start:'2026-01-01',end:'2026-12-12'}, expect:'345 days' },
    { inputs:{start:'2000-01-01',end:'2026-01-01'}, expect:'26 years, 0 months, 0 days' },
    { inputs:{start:'2026-12-12',end:'2026-12-12'}, expect:'0 years, 0 months, 0 days' },
    { inputs:{start:'2026-12-12',end:'2026-01-01'}, error:true }
  ]
},
{
  slug: 'days-between-dates-calculator', name: 'Days Between Dates Calculator', cat: 'D',
  short: 'Count the exact number of days between two dates, with an inclusive option.',
  keywords: 'days between dates, how many days until, day counter',
  inputs: [
    { id:'start', label:'Start date', type:'date', default:'2026-12-01' },
    { id:'end', label:'End date', type:'date', default:'2026-12-12' },
    { id:'includeEnd', label:'Count the end date too?', type:'select', default:'no', options:[['no','No — elapsed days only'],['yes','Yes — include both start and end']] }
  ],
  compute: function (v) {
    var a = H.parseDate(v.start), b = H.parseDate(v.end);
    if (!a || !b) return H.err('Enter both dates in YYYY-MM-DD format.');
    if (b < a) return H.err('The end date must be on or after the start date.');
    var days = H.daysBetween(a, b) + (v.includeEnd === 'yes' ? 1 : 0);
    return H.ok('Days between', H.fmt(days, 0) + ' days', [
      ['Weeks and days', H.fmt(Math.floor(days / 7), 0) + ' weeks and ' + (days % 7) + ' days'],
      ['Counting method', v.includeEnd === 'yes' ? 'Inclusive of both dates' : 'Elapsed days (end date not counted)']
    ], '');
  },
  formula: 'Days = end date − start date in calendar days. The inclusive option adds 1 so both the first and last day are counted.',
  explanation: 'Hotel nights and deadlines usually count elapsed days, while event schedules and ticket validity often count both the first and last day. The toggle lets you match the convention you need without mental arithmetic.',
  example: { inputs:{start:'2026-12-01',end:'2026-12-12',includeEnd:'no'}, text:'From 1 December to 12 December 2026 is 11 elapsed days, or 12 days counting both ends.', result:'11 days' },
  faqs: [
    ['How many nights is a hotel stay?','Nights equal elapsed days: check in on the 1st and out on the 12th is 11 nights.'],
    ['When should I include the end date?','When counting days of an event, a pass validity period, or any span where both the first and last day count.'],
    ['Are leap days counted?','Yes. February 29 is a real calendar day and is included automatically.']
  ],
  related: ['date-difference-calculator','countdown-calculator','working-days-calculator'],
  tests: [
    { inputs:{start:'2026-12-01',end:'2026-12-12',includeEnd:'no'}, expect:'11 days' },
    { inputs:{start:'2026-12-01',end:'2026-12-12',includeEnd:'yes'}, expect:'12 days' },
    { inputs:{start:'2026-01-01',end:'2027-01-01',includeEnd:'no'}, expect:'365 days' },
    { inputs:{start:'2026-12-12',end:'2026-12-01',includeEnd:'no'}, error:true }
  ]
},
{
  slug: 'date-add-subtract-calculator', name: 'Date Add/Subtract Calculator', cat: 'D',
  short: 'Add or subtract a number of days from any date and see the resulting day.',
  keywords: 'date calculator add days, subtract days from date, date plus 30 days',
  inputs: [
    { id:'start', label:'Start date', type:'date', default:'2026-12-12' },
    { id:'mode', label:'Operation', type:'select', default:'add', options:[['add','Add days'],['subtract','Subtract days']] },
    { id:'amount', label:'Number of days', type:'number', default:30, step:'any', unit:'days' }
  ],
  compute: function (v) {
    var a = H.parseDate(v.start);
    if (!a) return H.err('Enter the start date in YYYY-MM-DD format.');
    if (!H.isNum(v.amount) || v.amount < 0 || Math.floor(v.amount) !== v.amount) return H.err('Enter a whole number of days, zero or more.');
    var signed = v.mode === 'subtract' ? -v.amount : v.amount;
    var r = new Date(a.getTime() + signed * 86400000);
    var iso = r.getUTCFullYear() + '-' + String(r.getUTCMonth() + 1).padStart(2, '0') + '-' + String(r.getUTCDate()).padStart(2, '0');
    return H.ok('Resulting date', H.fmtDate(r), [
      ['ISO format', iso],
      ['Change applied', (signed >= 0 ? '+' : '') + signed + ' days from ' + H.fmtDate(a)]
    ], '');
  },
  formula: 'Result = start date ± number of days, stepping through real calendar months and leap years.',
  explanation: 'Deadlines like 30 days from invoice date or 90 days before an event are easy to get wrong by hand because months vary in length. This calculator steps through the actual calendar, including February 29 in leap years.',
  example: { inputs:{start:'2026-12-12',mode:'add',amount:30}, text:'12 December 2026 plus 30 days crosses into January, landing on 11 January 2027.', result:'January 11, 2027' },
  faqs: [
    ['Can I add weeks or months?','Convert weeks to days by multiplying by 7. Months vary in length, so count exact days for precise deadlines.'],
    ['Does it handle leap years?','Yes. Adding days across the end of February in a leap year includes February 29 automatically.'],
    ['What does adding zero days do?','It returns the start date unchanged, which is a quick way to see its day of the week.']
  ],
  related: ['days-between-dates-calculator','countdown-calculator','week-number-calculator'],
  tests: [
    { inputs:{start:'2026-12-12',mode:'add',amount:30}, expect:'January 11, 2027' },
    { inputs:{start:'2026-12-12',mode:'subtract',amount:12}, expect:'November 30, 2026' },
    { inputs:{start:'2026-12-12',mode:'add',amount:0}, expect:'December 12, 2026' },
    { inputs:{start:'2026-12-12',mode:'add',amount:-5}, error:true }
  ]
},
{
  slug: 'birthday-calculator', name: 'Birthday Calculator', cat: 'D',
  short: 'Find the day you were born, days until your next birthday, and your zodiac sign.',
  keywords: 'birthday calculator, day of week born, days until birthday, zodiac sign',
  inputs: [
    { id:'dob', label:'Date of birth', type:'date', default:'1990-06-15' },
    { id:'ref', label:'Reference date', type:'date', default:'2026-12-12', help:'Days until the next birthday are counted from this date.' }
  ],
  compute: function (v) {
    var dob = H.parseDate(v.dob), ref = H.parseDate(v.ref);
    if (!dob || !ref) return H.err('Enter both dates in YYYY-MM-DD format.');
    if (ref < dob) return H.err('The reference date must be on or after the date of birth.');
    var days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    var next = new Date(Date.UTC(ref.getUTCFullYear(), dob.getUTCMonth(), dob.getUTCDate()));
    if (dob.getUTCMonth() === 1 && dob.getUTCDate() === 29 && next.getUTCMonth() !== 1) next = new Date(Date.UTC(ref.getUTCFullYear(), 2, 1));
    if (next < ref) {
      next = new Date(Date.UTC(ref.getUTCFullYear() + 1, dob.getUTCMonth(), dob.getUTCDate()));
      if (dob.getUTCMonth() === 1 && dob.getUTCDate() === 29 && next.getUTCMonth() !== 1) next = new Date(Date.UTC(ref.getUTCFullYear() + 1, 2, 1));
    }
    var md = (dob.getUTCMonth() + 1) * 100 + dob.getUTCDate();
    var sign = md >= 1222 || md <= 119 ? 'Capricorn' : md <= 218 ? 'Aquarius' : md <= 320 ? 'Pisces' : md <= 419 ? 'Aries' : md <= 520 ? 'Taurus' : md <= 620 ? 'Gemini' : md <= 722 ? 'Cancer' : md <= 822 ? 'Leo' : md <= 922 ? 'Virgo' : md <= 1022 ? 'Libra' : md <= 1121 ? 'Scorpio' : 'Sagittarius';
    var until = H.daysBetween(ref, next);
    return H.ok('Next birthday', H.fmtDate(next), [
      ['Day of week born', days[dob.getUTCDay()] + ' (' + H.fmtDate(dob) + ')'],
      ['Days until next birthday', until === 0 ? '0 days — today' : H.fmt(until, 0) + ' days'],
      ['Age turning', H.fmt(next.getUTCFullYear() - dob.getUTCFullYear(), 0) + ' years old'],
      ['Zodiac sign', sign]
    ], 'February 29 birthdays are shown on March 1 in non-leap years.');
  },
  formula: 'The next birthday is the next occurrence of your birth month and day on or after the reference date. Zodiac sign follows the standard tropical date ranges.',
  explanation: 'Beyond the countdown, this calculator tells you which weekday you were born on and the age you will turn. It is a quick way to plan celebrations and check milestone birthdays in advance.',
  example: { inputs:{dob:'1990-06-15',ref:'2026-12-12'}, text:'Born on Friday 15 June 1990 (Gemini). From 12 December 2026, the next birthday is 15 June 2027, 185 days away, turning 37.', result:'June 15, 2027' },
  faqs: [
    ['What if my birthday is today?','Days until shows zero and the age turning is the age you reach today.'],
    ['How are February 29 birthdays handled?','In non-leap years the birthday is shown on March 1, a common convention, and the note on the result says so.'],
    ['Are zodiac cusp dates exact?','Sign boundaries can shift by a day depending on the year and time zone. This uses the most common date ranges.']
  ],
  related: ['age-calculator','countdown-calculator','leap-year-calculator'],
  tests: [
    { inputs:{dob:'1990-06-15',ref:'2026-12-12'}, expect:'185 days' },
    { inputs:{dob:'1990-06-15',ref:'2026-12-12'}, expect:'Gemini' },
    { inputs:{dob:'1990-12-12',ref:'2026-12-12'}, expect:'0 days — today' },
    { inputs:{dob:'2000-02-29',ref:'2026-12-12'}, expect:'March 1, 2027' },
    { inputs:{dob:'2026-12-12',ref:'2026-12-11'}, error:true }
  ]
},
{
  slug: 'time-duration-calculator', name: 'Time Duration Calculator', cat: 'D',
  short: 'Calculate the duration between two times, including shifts that cross midnight.',
  keywords: 'time duration calculator, hours between times, time calculator, shift hours',
  inputs: [
    { id:'start', label:'Start time (HH:MM, 24-hour)', type:'text', default:'09:15', placeholder:'09:15' },
    { id:'end', label:'End time (HH:MM, 24-hour)', type:'text', default:'17:45', placeholder:'17:45' }
  ],
  compute: function (v) {
    function parse(t) {
      if (typeof t !== 'string') return null;
      var m = t.trim().match(/^(\d{1,2}):(\d{2})$/);
      if (!m) return null;
      var h = +m[1], min = +m[2];
      if (h > 23 || min > 59) return null;
      return h * 60 + min;
    }
    var s = parse(v.start), e = parse(v.end);
    if (s === null || e === null) return H.err('Enter times in 24-hour HH:MM format, for example 09:15 and 17:45.');
    var diff = e - s;
    var crossed = false;
    if (diff < 0) { diff += 1440; crossed = true; }
    var h = Math.floor(diff / 60), min = diff % 60;
    return H.ok('Duration', h + 'h ' + min + 'm', [
      ['Decimal hours', H.fmt(diff / 60) + ' hours'],
      ['Total minutes', H.fmt(diff, 0) + ' minutes'],
      ['Crosses midnight', crossed ? 'Yes — end time is treated as the next day' : 'No']
    ], 'Identical start and end times give zero. For a full 24-hour span, add a day mentally.');
  },
  formula: 'Duration = end time − start time in minutes. If the end is earlier than the start, 24 hours (1,440 minutes) are added because the span crosses midnight.',
  explanation: 'This is built for work shifts, travel legs, and cooking times. Night shifts that end after midnight are handled automatically: an end time earlier than the start is read as the following day.',
  example: { inputs:{start:'09:15',end:'17:45'}, text:'From 09:15 to 17:45 is 8 hours 30 minutes, which is 8.5 decimal hours or 510 minutes.', result:'8h 30m' },
  faqs: [
    ['How do I enter 9 PM?','Use 24-hour format: 9 PM is 21:00, and midnight is 00:00.'],
    ['What about a night shift ending at 6 AM?','Enter 22:30 to 06:15 and the calculator treats the end as the next morning, giving 7h 45m.'],
    ['Why decimal hours?','Payroll and timesheets often use decimal hours, so 8h 30m is shown as 8.5 hours as well.']
  ],
  related: ['date-difference-calculator','countdown-calculator','working-days-calculator'],
  tests: [
    { inputs:{start:'09:15',end:'17:45'}, expect:'8h 30m' },
    { inputs:{start:'22:30',end:'06:15'}, expect:'7h 45m' },
    { inputs:{start:'12:00',end:'12:00'}, expect:'0h 0m' },
    { inputs:{start:'25:00',end:'17:45'}, error:true }
  ]
},
{
  slug: 'working-days-calculator', name: 'Working Days Calculator', cat: 'D',
  short: 'Count Monday-to-Friday working days between two dates, weekends shown separately.',
  keywords: 'working days calculator, business days between dates, weekdays calculator',
  inputs: [
    { id:'start', label:'Start date', type:'date', default:'2026-12-07' },
    { id:'end', label:'End date', type:'date', default:'2026-12-13' }
  ],
  compute: function (v) {
    var a = H.parseDate(v.start), b = H.parseDate(v.end);
    if (!a || !b) return H.err('Enter both dates in YYYY-MM-DD format.');
    if (b < a) return H.err('The end date must be on or after the start date.');
    var total = H.daysBetween(a, b) + 1;
    if (total > 36600) return H.err('Please choose a range of 100 years or less.');
    var working = 0;
    for (var i = 0; i < total; i++) {
      var day = new Date(a.getTime() + i * 86400000).getUTCDay();
      if (day >= 1 && day <= 5) working++;
    }
    return H.ok('Working days', H.fmt(working, 0) + ' working days', [
      ['Weekend days', H.fmt(total - working, 0) + ' days'],
      ['Total days (inclusive)', H.fmt(total, 0) + ' days']
    ], 'Public holidays are not included, as they differ by country and region. Both the start and end dates are counted.');
  },
  formula: 'Every date from start to end inclusive is checked: Monday to Friday counts as a working day, Saturday and Sunday as weekend days.',
  explanation: 'Project deadlines, delivery estimates, and leave balances are usually counted in working days. This count includes both endpoints and treats Monday to Friday as working days, but it does not subtract public holidays.',
  example: { inputs:{start:'2026-12-07',end:'2026-12-13'}, text:'Monday 7 December to Sunday 13 December 2026 contains 5 weekdays and 2 weekend days.', result:'5 working days' },
  faqs: [
    ['Are public holidays subtracted?','No. Holidays vary by place, so subtract any that fall in your range from the working-day total.'],
    ['Are both end dates counted?','Yes, the range is inclusive. A single Monday gives 1 working day; a single Saturday gives 0.'],
    ['What if my work week is different?','This uses the standard Monday-to-Friday week. For other patterns, use the total and weekend rows to adjust.']
  ],
  related: ['days-between-dates-calculator','date-difference-calculator','date-add-subtract-calculator'],
  tests: [
    { inputs:{start:'2026-12-07',end:'2026-12-13'}, expect:'5 working days' },
    { inputs:{start:'2026-12-07',end:'2026-12-11'}, expect:'5 working days' },
    { inputs:{start:'2026-12-12',end:'2026-12-12'}, expect:'0 working days' },
    { inputs:{start:'2026-12-13',end:'2026-12-07'}, error:true }
  ]
},
{
  slug: 'countdown-calculator', name: 'Countdown Calculator', cat: 'D',
  short: 'Count down the days and hours until a target date, or see how long ago it was.',
  keywords: 'countdown calculator, days until, how many days left, time until date',
  inputs: [
    { id:'target', label:'Target date', type:'date', default:'2027-01-01' },
    { id:'from', label:'Count from date', type:'date', default:'2026-12-12' }
  ],
  compute: function (v) {
    var t = H.parseDate(v.target), f = H.parseDate(v.from);
    if (!t || !f) return H.err('Enter both dates in YYYY-MM-DD format.');
    var days = H.daysBetween(f, t);
    var abs = Math.abs(days);
    var headline = days > 0 ? H.fmt(days, 0) + ' days to go' : days < 0 ? H.fmt(abs, 0) + ' days ago' : '0 days — that is today';
    return H.ok('Countdown', headline, [
      ['Target date', H.fmtDate(t)],
      ['Hours', H.fmt(abs * 24, 0) + ' hours'],
      ['Weeks and days', H.fmt(Math.floor(abs / 7), 0) + ' weeks and ' + (abs % 7) + ' days']
    ], '');
  },
  formula: 'Days remaining = target date − count-from date. Hours = days × 24. Past targets are shown as days ago.',
  explanation: 'Use this for holidays, exams, product launches, or any fixed date you are counting toward. Setting the count-from date lets you also plan from a future start point, and past dates report how long ago they were.',
  example: { inputs:{target:'2027-01-01',from:'2026-12-12'}, text:'From 12 December 2026 to 1 January 2027 is 20 days, or 480 hours.', result:'20 days to go' },
  faqs: [
    ['Does it count today?','It measures whole days between the two dates, so a target tomorrow shows 1 day to go.'],
    ['Can I count down to a past date?','Yes, it then reports how many days ago the date was instead.'],
    ['Why are hours a multiple of 24?','Dates have no time of day here, so hours are simply days × 24.']
  ],
  related: ['days-between-dates-calculator','birthday-calculator','date-add-subtract-calculator'],
  tests: [
    { inputs:{target:'2027-01-01',from:'2026-12-12'}, expect:'20 days to go' },
    { inputs:{target:'2026-12-01',from:'2026-12-12'}, expect:'11 days ago' },
    { inputs:{target:'2026-12-12',from:'2026-12-12'}, expect:'0 days — that is today' },
    { inputs:{target:'not-a-date',from:'2026-12-12'}, error:true }
  ]
},
{
  slug: 'week-number-calculator', name: 'Week Number Calculator', cat: 'D',
  short: 'Find the ISO 8601 week number and week-year for any date.',
  keywords: 'week number calculator, iso week, what week is it, week of year',
  inputs: [
    { id:'date', label:'Date', type:'date', default:'2026-12-12' }
  ],
  compute: function (v) {
    var d = H.parseDate(v.date);
    if (!d) return H.err('Enter the date in YYYY-MM-DD format.');
    var days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    var t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
    var dayNum = (t.getUTCDay() + 6) % 7;
    t.setUTCDate(t.getUTCDate() - dayNum + 3);
    var weekYear = t.getUTCFullYear();
    var firstThu = new Date(Date.UTC(weekYear, 0, 4));
    var fDayNum = (firstThu.getUTCDay() + 6) % 7;
    firstThu.setUTCDate(firstThu.getUTCDate() - fDayNum + 3);
    var week = 1 + Math.round((t - firstThu) / (7 * 86400000));
    var monday = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - dayNum));
    var sunday = new Date(monday.getTime() + 6 * 86400000);
    return H.ok('ISO week number', 'Week ' + week + ' of ' + weekYear, [
      ['Day of week', days[d.getUTCDay()]],
      ['Week runs', H.fmtDate(monday) + ' to ' + H.fmtDate(sunday)]
    ], 'ISO 8601 weeks start on Monday, and week 1 contains the first Thursday of the year, so early January dates can belong to the previous week-year.');
  },
  formula: 'ISO 8601: weeks run Monday to Sunday. A date belongs to the week-year of the Thursday of its week; week 1 is the week containing January 4.',
  explanation: 'Businesses, schools, and logistics teams across Europe and beyond plan by ISO week numbers. Because week 1 must contain the first Thursday, January 1 sometimes falls in week 52 or 53 of the previous week-year.',
  example: { inputs:{date:'2026-12-12'}, text:'Saturday 12 December 2026 falls in the week starting Monday 7 December, which is ISO week 50 of 2026.', result:'Week 50 of 2026' },
  faqs: [
    ['Why can January 1 be in last year week 52?','If January 1 is a Friday, Saturday, or Sunday, its week belongs to the previous week-year under ISO rules.'],
    ['Do all countries use ISO weeks?','ISO weeks are standard in most of Europe and in international business. The US often numbers weeks from January 1 instead.'],
    ['How many weeks are in a year?','A week-year has 52 or 53 weeks, depending on which weekday January 1 falls on and whether it is a leap year.']
  ],
  related: ['date-add-subtract-calculator','working-days-calculator','leap-year-calculator'],
  tests: [
    { inputs:{date:'2026-12-12'}, expect:'Week 50 of 2026' },
    { inputs:{date:'2023-01-01'}, expect:'Week 52 of 2022' },
    { inputs:{date:'2020-02-29'}, expect:'Week 9 of 2020' },
    { inputs:{date:'2026-13-01'}, error:true }
  ]
},
{
  slug: 'leap-year-calculator', name: 'Leap Year Calculator', cat: 'D',
  short: 'Check whether a year is a leap year and find the next leap year.',
  keywords: 'leap year calculator, is it a leap year, next leap year, february 29',
  inputs: [
    { id:'year', label:'Year', type:'number', default:2026, step:'any' }
  ],
  compute: function (v) {
    if (!H.isNum(v.year) || Math.floor(v.year) !== v.year || v.year < 1 || v.year > 9999) return H.err('Enter a whole year between 1 and 9999.');
    function isLeap(y) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; }
    var leap = isLeap(v.year);
    var next = v.year + 1;
    while (!isLeap(next)) next++;
    return H.ok('Leap year?', leap ? v.year + ' is a leap year' : v.year + ' is not a leap year', [
      ['Days in the year', leap ? '366 days' : '365 days'],
      ['Days in February', leap ? '29 days' : '28 days'],
      ['Next leap year after ' + v.year, String(next)]
    ], '');
  },
  formula: 'A year is a leap year if it is divisible by 4, except century years, which must be divisible by 400. So 2000 was a leap year but 1900 and 2100 are not.',
  explanation: 'Leap years keep the calendar aligned with Earth orbit by adding February 29 roughly every four years. The century exceptions correct the small over-adjustment, which is why 2100 will not be a leap year even though it divides by 4.',
  example: { inputs:{year:2026}, text:'2026 is not divisible by 4, so it has 365 days and the next leap year is 2028.', result:'2026 is not a leap year' },
  faqs: [
    ['Why is 2100 not a leap year?','Century years are only leap years when divisible by 400. 2100 divides by 100 but not by 400, so February 2100 has 28 days.'],
    ['How often do leap years happen?','97 times every 400 years, which averages one every 4.12 years.'],
    ['When is the next leap day?','February 29 of the next leap year shown in the results.']
  ],
  related: ['week-number-calculator','birthday-calculator','date-add-subtract-calculator'],
  tests: [
    { inputs:{year:2024}, expect:'2024 is a leap year' },
    { inputs:{year:2100}, expect:'2100 is not a leap year' },
    { inputs:{year:2000}, expect:'366 days' },
    { inputs:{year:2026.5}, error:true }
  ]
}
]);

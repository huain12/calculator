/* Health & Fitness definitions */

var H = window.H;
window.CALC_DEFS = (window.CALC_DEFS || []).concat([
{
  slug: 'bmi-calculator', name: 'BMI Calculator', cat: 'C',
  short: 'Calculate your body mass index from weight and height, with category and healthy range.',
  keywords: 'bmi calculator, body mass index, bmi chart, healthy weight range',
  inputs: [
    { id:'weight', label:'Weight', type:'number', default:70, step:'any', unit:'kg' },
    { id:'height', label:'Height', type:'number', default:175, step:'any', unit:'cm' }
  ],
  compute: function (v) {
    if (!H.isNum(v.weight) || !H.isNum(v.height) || v.weight <= 0 || v.height <= 0) return H.err('Enter a weight and height greater than zero.');
    var m = v.height / 100;
    var bmi = v.weight / (m * m);
    var cat = bmi < 18.5 ? 'Underweight (below 18.5)' : bmi < 25 ? 'Normal range (18.5 to 24.9)' : bmi < 30 ? 'Overweight range (25 to 29.9)' : 'Obese range (30 or above)';
    return H.ok('Your BMI', H.fmt(bmi) + ' kg/m²', [
      ['General category', cat],
      ['Healthy weight range for your height', H.fmt(18.5 * m * m) + ' kg to ' + H.fmt(24.9 * m * m) + ' kg'],
      ['Height used', H.fmt(m) + ' m']
    ], 'Estimate for general information only — not medical advice. BMI does not measure body fat directly and may not suit athletes, children, or pregnant people.');
  },
  formula: 'BMI = weight in kg ÷ (height in metres)². General adult ranges: below 18.5 underweight, 18.5–24.9 normal, 25–29.9 overweight, 30 or above obese.',
  explanation: 'Body mass index compares your weight with your height to give a quick general screening number. It is widely used because it only needs two measurements, but it cannot tell muscle from fat, so treat the category as a rough guide rather than a health verdict.',
  example: { inputs:{weight:70,height:175}, text:'70 kg at 1.75 m: 70 ÷ (1.75 × 1.75) = 70 ÷ 3.0625 = 22.86.', result:'22.86' },
  faqs: [
    ['What is a normal BMI range?','For most adults, a BMI between 18.5 and 24.9 is classed as the normal range. Individual health depends on many other factors.'],
    ['Does BMI work for athletes?','Muscular people can have a high BMI without excess body fat, because BMI only uses total weight. Waist measurements or body composition tests give more detail.'],
    ['Can I use pounds and inches here?','This calculator uses kilograms and centimetres. Convert pounds to kg by dividing by 2.205, and inches to cm by multiplying by 2.54.']
  ],
  related: ['ideal-weight-calculator','body-fat-calculator','waist-to-height-ratio-calculator'],
  tests: [
    { inputs:{weight:70,height:175}, expect:'22.86' },
    { inputs:{weight:50,height:160}, expect:'19.53' },
    { inputs:{weight:100,height:200}, expect:'25' },
    { inputs:{weight:70,height:0}, error:true }
  ]
},
{
  slug: 'bmr-calculator', name: 'BMR Calculator', cat: 'C',
  short: 'Estimate your basal metabolic rate — calories your body burns at complete rest.',
  keywords: 'bmr calculator, basal metabolic rate, mifflin st jeor, resting calories',
  inputs: [
    { id:'sex', label:'Sex', type:'select', default:'male', options:[['male','Male'],['female','Female']] },
    { id:'age', label:'Age', type:'number', default:30, step:'any', unit:'years' },
    { id:'weight', label:'Weight', type:'number', default:70, step:'any', unit:'kg' },
    { id:'height', label:'Height', type:'number', default:175, step:'any', unit:'cm' }
  ],
  compute: function (v) {
    if (!H.isNum(v.age) || !H.isNum(v.weight) || !H.isNum(v.height) || v.age <= 0 || v.age > 120 || v.weight <= 0 || v.height <= 0) return H.err('Enter a valid age, weight, and height.');
    var bmr = 10 * v.weight + 6.25 * v.height - 5 * v.age + (v.sex === 'male' ? 5 : -161);
    if (bmr <= 0) return H.err('These values give an unrealistic result. Please check your inputs.');
    return H.ok('Your BMR', H.fmt(bmr) + ' kcal/day', [
      ['Per hour at rest', H.fmt(bmr / 24) + ' kcal/hour'],
      ['Equation used', 'Mifflin-St Jeor']
    ], 'Estimate for general information only — not medical advice.');
  },
  formula: 'Mifflin-St Jeor: men BMR = 10 × weight(kg) + 6.25 × height(cm) − 5 × age + 5. Women: same, but − 161 instead of + 5.',
  explanation: 'Your basal metabolic rate is the energy your body uses for basic functions like breathing and circulation while completely at rest. It is the starting point for estimating total daily calorie needs once activity is added.',
  example: { inputs:{sex:'male',age:30,weight:70,height:175}, text:'10 × 70 + 6.25 × 175 − 5 × 30 + 5 = 700 + 1,093.75 − 150 + 5 = 1,648.75 kcal/day.', result:'1,648.75' },
  faqs: [
    ['Why does BMR fall with age?','Muscle mass and organ activity generally decline over time, so the equation subtracts 5 kcal for each year of age.'],
    ['Is BMR the same as calories I should eat?','No. BMR covers rest only. Your total daily needs are higher once movement and exercise are included — see the TDEE calculator.'],
    ['Which BMR formula is this?','The Mifflin-St Jeor equation, which research generally finds more accurate for modern adults than the older Harris-Benedict formula.']
  ],
  related: ['tdee-calculator','calorie-calculator','bmi-calculator'],
  tests: [
    { inputs:{sex:'male',age:30,weight:70,height:175}, expect:'1,648.75' },
    { inputs:{sex:'female',age:30,weight:70,height:175}, expect:'1,482.75' },
    { inputs:{sex:'male',age:25,weight:65.5,height:172}, expect:'1,610' },
    { inputs:{sex:'male',age:30,weight:0,height:175}, error:true }
  ]
},
{
  slug: 'tdee-calculator', name: 'TDEE Calculator', cat: 'C',
  short: 'Estimate total daily energy expenditure from your BMR and activity level.',
  keywords: 'tdee calculator, total daily energy expenditure, maintenance calories, activity multiplier',
  inputs: [
    { id:'sex', label:'Sex', type:'select', default:'male', options:[['male','Male'],['female','Female']] },
    { id:'age', label:'Age', type:'number', default:30, step:'any', unit:'years' },
    { id:'weight', label:'Weight', type:'number', default:70, step:'any', unit:'kg' },
    { id:'height', label:'Height', type:'number', default:175, step:'any', unit:'cm' },
    { id:'activity', label:'Activity level', type:'select', default:'1.55', options:[['1.2','Sedentary (desk job, little exercise)'],['1.375','Light (exercise 1–3 days/week)'],['1.55','Moderate (exercise 3–5 days/week)'],['1.725','Active (exercise 6–7 days/week)'],['1.9','Very active (physical job or twice-daily training)']] }
  ],
  compute: function (v) {
    if (!H.isNum(v.age) || !H.isNum(v.weight) || !H.isNum(v.height) || v.age <= 0 || v.age > 120 || v.weight <= 0 || v.height <= 0) return H.err('Enter a valid age, weight, and height.');
    var mult = Number(v.activity);
    if (!H.isNum(mult) || mult <= 0) return H.err('Choose an activity level.');
    var bmr = 10 * v.weight + 6.25 * v.height - 5 * v.age + (v.sex === 'male' ? 5 : -161);
    if (bmr <= 0) return H.err('These values give an unrealistic result. Please check your inputs.');
    var tdee = bmr * mult;
    return H.ok('Your TDEE (maintenance calories)', H.fmt(tdee) + ' kcal/day', [
      ['BMR (at rest)', H.fmt(bmr) + ' kcal/day'],
      ['Activity multiplier', H.fmt(mult, 3)],
      ['Weekly maintenance total', H.fmt(tdee * 7) + ' kcal/week']
    ], 'Estimate for general information only — not medical advice.');
  },
  formula: 'TDEE = BMR × activity multiplier. Multipliers: sedentary 1.2, light 1.375, moderate 1.55, active 1.725, very active 1.9. BMR uses Mifflin-St Jeor.',
  explanation: 'Total daily energy expenditure estimates all the calories you burn in a day, including work, walking, and exercise. Eating around your TDEE generally maintains weight, while a consistent gap below or above it slowly changes weight.',
  example: { inputs:{sex:'male',age:30,weight:70,height:175,activity:'1.55'}, text:'BMR is 1,648.75 kcal. Moderate activity: 1,648.75 × 1.55 = 2,555.56 kcal/day.', result:'2,555.56' },
  faqs: [
    ['How accurate is TDEE?','It is an estimate. Real expenditure varies with body composition, job, and daily movement, so adjust based on your weight trend over a few weeks.'],
    ['Which activity level should I pick?','Most people overestimate. If you train three times a week but sit all day, light or moderate is usually closer than active.'],
    ['How do I use TDEE for weight loss?','A common approach is eating roughly 300–500 kcal below TDEE. Very large deficits are hard to sustain and may not be appropriate for everyone.']
  ],
  related: ['bmr-calculator','calorie-calculator','protein-intake-calculator'],
  tests: [
    { inputs:{sex:'male',age:30,weight:70,height:175,activity:'1.2'}, expect:'1,978.5' },
    { inputs:{sex:'male',age:30,weight:70,height:175,activity:'1.55'}, expect:'2,555.56' },
    { inputs:{sex:'female',age:30,weight:70,height:175,activity:'1.375'}, expect:'2,038.78' },
    { inputs:{sex:'male',age:30,weight:70,height:0,activity:'1.55'}, error:true }
  ]
},
{
  slug: 'ideal-weight-calculator', name: 'Ideal Weight Calculator', cat: 'C',
  short: 'Estimate ideal body weight from height using the Devine formula, plus healthy range.',
  keywords: 'ideal weight calculator, devine formula, ideal body weight, healthy weight for height',
  inputs: [
    { id:'sex', label:'Sex', type:'select', default:'male', options:[['male','Male'],['female','Female']] },
    { id:'height', label:'Height', type:'number', default:175, step:'any', unit:'cm' }
  ],
  compute: function (v) {
    if (!H.isNum(v.height) || v.height <= 0) return H.err('Enter a height greater than zero.');
    var inches = v.height / 2.54;
    var ideal = (v.sex === 'male' ? 50 : 45.5) + 2.3 * (inches - 60);
    if (ideal <= 0) return H.err('This height is too small for the Devine formula to give a sensible result.');
    var m = v.height / 100;
    return H.ok('Ideal weight (Devine estimate)', H.fmt(ideal) + ' kg', [
      ['Healthy BMI weight range', H.fmt(18.5 * m * m) + ' kg to ' + H.fmt(24.9 * m * m) + ' kg'],
      ['Height in inches', H.fmt(inches) + ' in']
    ], 'Estimate for general information only — not medical advice. The Devine formula was designed for medication dosing, not as a personal target.');
  },
  formula: 'Devine: men 50 kg + 2.3 kg for each inch over 5 feet (60 inches); women 45.5 kg + 2.3 kg per inch over 5 feet. Height in cm ÷ 2.54 = inches.',
  explanation: 'The Devine formula gives a single reference weight for a given height and was originally created to help calculate medication doses. The healthy BMI range beside it is usually a more practical guide, since healthy weights span a broad band.',
  example: { inputs:{sex:'male',height:175}, text:'175 cm = 68.9 inches. 50 + 2.3 × (68.9 − 60) = 50 + 20.46 = 70.46 kg.', result:'70.46' },
  faqs: [
    ['Is there one perfect weight for my height?','No. Frame size, muscle, and body composition all matter, which is why the healthy range is shown as well as the single estimate.'],
    ['Why do men and women differ in the formula?','The Devine formula starts from 50 kg for men and 45.5 kg for women at 5 feet, reflecting average differences in body composition.'],
    ['What if I am under 5 feet tall?','The formula subtracts 2.3 kg per inch below 60 inches. Results become less reliable at very short heights.']
  ],
  related: ['bmi-calculator','body-fat-calculator','calorie-calculator'],
  tests: [
    { inputs:{sex:'male',height:175}, expect:'70.46' },
    { inputs:{sex:'female',height:165}, expect:'56.91' },
    { inputs:{sex:'male',height:152.4}, expect:'50 kg' },
    { inputs:{sex:'male',height:0}, error:true }
  ]
},
{
  slug: 'body-fat-calculator', name: 'Body Fat Calculator', cat: 'C',
  short: 'Estimate body fat percentage from BMI, age, and sex using the Deurenberg formula.',
  keywords: 'body fat calculator, body fat percentage estimate, deurenberg formula',
  inputs: [
    { id:'sex', label:'Sex', type:'select', default:'male', options:[['male','Male'],['female','Female']] },
    { id:'age', label:'Age', type:'number', default:30, step:'any', unit:'years' },
    { id:'weight', label:'Weight', type:'number', default:70, step:'any', unit:'kg' },
    { id:'height', label:'Height', type:'number', default:175, step:'any', unit:'cm' }
  ],
  compute: function (v) {
    if (!H.isNum(v.age) || !H.isNum(v.weight) || !H.isNum(v.height) || v.age <= 0 || v.age > 120 || v.weight <= 0 || v.height <= 0) return H.err('Enter a valid age, weight, and height.');
    var m = v.height / 100;
    var bmi = v.weight / (m * m);
    var bf = 1.20 * bmi + 0.23 * v.age - 10.8 * (v.sex === 'male' ? 1 : 0) - 5.4;
    if (bf < 0 || bf > 75) return H.err('These values give an unrealistic estimate. Please check your inputs.');
    return H.ok('Estimated body fat', H.fmt(bf) + '%', [
      ['BMI used', H.fmt(bmi) + ' kg/m²'],
      ['Fat mass estimate', H.fmt(v.weight * bf / 100) + ' kg'],
      ['Lean mass estimate', H.fmt(v.weight * (1 - bf / 100)) + ' kg']
    ], 'Estimate for general information only — not medical advice. This formula-based estimate can differ from measured body fat by several percentage points.');
  },
  formula: 'Deurenberg estimate: body fat % = 1.20 × BMI + 0.23 × age − 10.8 × sex (male = 1, female = 0) − 5.4.',
  explanation: 'This calculator estimates body fat percentage from your BMI, age, and sex using the Deurenberg equation, which was developed from population studies. It needs no calipers or scales, but it is only a statistical estimate and cannot see where fat is stored or how much muscle you carry.',
  example: { inputs:{sex:'male',age:30,weight:70,height:175}, text:'BMI is 22.86. 1.20 × 22.86 + 0.23 × 30 − 10.8 − 5.4 = 27.43 + 6.9 − 16.2 = 18.13%.', result:'18.13%' },
  faqs: [
    ['How accurate is this estimate?','Studies show errors of several percentage points for individuals. Calipers, bioimpedance scales, or DEXA scans measure body composition more directly.'],
    ['Why does age increase the estimate?','On average, people carry a higher share of fat and less muscle as they age at the same BMI, so the formula adds 0.23 points per year.'],
    ['Why is the female estimate higher?','At the same BMI and age, women on average carry more essential body fat than men, which the 10.8-point sex term reflects.']
  ],
  related: ['bmi-calculator','ideal-weight-calculator','waist-to-height-ratio-calculator'],
  tests: [
    { inputs:{sex:'male',age:30,weight:70,height:175}, expect:'18.13%' },
    { inputs:{sex:'female',age:30,weight:70,height:175}, expect:'28.93%' },
    { inputs:{sex:'male',age:40,weight:80,height:180}, expect:'22.63%' },
    { inputs:{sex:'male',age:30,weight:70,height:0}, error:true }
  ]
},
{
  slug: 'calorie-calculator', name: 'Calorie Calculator', cat: 'C',
  short: 'Find daily calories to lose, maintain, or gain weight based on your TDEE.',
  keywords: 'calorie calculator, daily calories, calorie deficit, weight loss calories',
  inputs: [
    { id:'sex', label:'Sex', type:'select', default:'male', options:[['male','Male'],['female','Female']] },
    { id:'age', label:'Age', type:'number', default:30, step:'any', unit:'years' },
    { id:'weight', label:'Weight', type:'number', default:70, step:'any', unit:'kg' },
    { id:'height', label:'Height', type:'number', default:175, step:'any', unit:'cm' },
    { id:'activity', label:'Activity level', type:'select', default:'1.55', options:[['1.2','Sedentary (desk job, little exercise)'],['1.375','Light (exercise 1–3 days/week)'],['1.55','Moderate (exercise 3–5 days/week)'],['1.725','Active (exercise 6–7 days/week)'],['1.9','Very active (physical job or twice-daily training)']] },
    { id:'goal', label:'Goal', type:'select', default:'lose', options:[['lose','Lose weight (500 kcal deficit)'],['maintain','Maintain weight'],['gain','Gain weight (300 kcal surplus)']] }
  ],
  compute: function (v) {
    if (!H.isNum(v.age) || !H.isNum(v.weight) || !H.isNum(v.height) || v.age <= 0 || v.age > 120 || v.weight <= 0 || v.height <= 0) return H.err('Enter a valid age, weight, and height.');
    var mult = Number(v.activity);
    if (!H.isNum(mult) || mult <= 0) return H.err('Choose an activity level.');
    var bmr = 10 * v.weight + 6.25 * v.height - 5 * v.age + (v.sex === 'male' ? 5 : -161);
    if (bmr <= 0) return H.err('These values give an unrealistic result. Please check your inputs.');
    var tdee = bmr * mult;
    var adj = v.goal === 'lose' ? -500 : v.goal === 'gain' ? 300 : 0;
    var target = tdee + adj;
    if (target <= 0) return H.err('The deficit is larger than your estimated daily burn. Please check your inputs.');
    var weekly = adj * 7 / 7700;
    return H.ok('Daily calorie target', H.fmt(target) + ' kcal/day', [
      ['Maintenance calories (TDEE)', H.fmt(tdee) + ' kcal/day'],
      ['Daily adjustment', (adj > 0 ? '+' : '') + H.fmt(adj) + ' kcal'],
      ['Rough expected change', (weekly > 0 ? '+' : '') + H.fmt(weekly) + ' kg/week']
    ], 'Estimate for general information only — not medical advice. Very low calorie targets may not be appropriate; consider professional guidance.');
  },
  formula: 'Target = TDEE + adjustment. Lose: TDEE − 500 kcal. Maintain: TDEE. Gain: TDEE + 300 kcal. Weekly change ≈ adjustment × 7 ÷ 7,700 kcal per kg.',
  explanation: 'This calculator first estimates your maintenance calories from your body stats and activity, then applies a standard deficit or surplus for your goal. A 500 kcal daily deficit is a common moderate pace, while a smaller 300 kcal surplus supports gradual gain.',
  example: { inputs:{sex:'male',age:30,weight:70,height:175,activity:'1.55',goal:'lose'}, text:'TDEE is 2,555.56 kcal. Losing: 2,555.56 − 500 = 2,055.56 kcal/day.', result:'2,055.56' },
  faqs: [
    ['How fast will I lose weight on a 500 kcal deficit?','Roughly 0.45 kg per week on paper, though real loss slows and fluctuates with water weight and adaptation.'],
    ['Why is the gain surplus smaller than the loss deficit?','A modest surplus supports muscle gain with less extra fat gain, so 300 kcal is a common starting point.'],
    ['Should I eat back exercise calories?','Your activity level already includes exercise in the TDEE estimate, so adding workout calories again usually double-counts them.']
  ],
  related: ['tdee-calculator','bmr-calculator','protein-intake-calculator'],
  tests: [
    { inputs:{sex:'male',age:30,weight:70,height:175,activity:'1.55',goal:'lose'}, expect:'2,055.56' },
    { inputs:{sex:'male',age:30,weight:70,height:175,activity:'1.2',goal:'maintain'}, expect:'1,978.5' },
    { inputs:{sex:'male',age:30,weight:70,height:175,activity:'1.2',goal:'gain'}, expect:'2,278.5' },
    { inputs:{sex:'male',age:30,weight:-70,height:175,activity:'1.55',goal:'lose'}, error:true }
  ]
},
{
  slug: 'protein-intake-calculator', name: 'Protein Intake Calculator', cat: 'C',
  short: 'Estimate daily protein needs in grams from your weight and activity or goal.',
  keywords: 'protein intake calculator, grams of protein per day, protein per kg',
  inputs: [
    { id:'weight', label:'Body weight', type:'number', default:70, step:'any', unit:'kg' },
    { id:'goal', label:'Activity / goal', type:'select', default:'active', options:[['general','General health (light activity)'],['active','Active / regular exercise'],['muscle','Building muscle (strength training)'],['weightloss','Losing weight while training']] }
  ],
  compute: function (v) {
    if (!H.isNum(v.weight) || v.weight <= 0) return H.err('Enter a body weight greater than zero.');
    var ranges = { general:[0.8, 1.0], active:[1.2, 1.6], muscle:[1.6, 2.2], weightloss:[1.6, 2.4] };
    var r = ranges[v.goal] || ranges.general;
    var lo = v.weight * r[0], hi = v.weight * r[1];
    return H.ok('Daily protein target', H.fmt(lo) + ' to ' + H.fmt(hi) + ' g/day', [
      ['Per kilogram of body weight', H.fmt(r[0]) + ' to ' + H.fmt(r[1]) + ' g/kg'],
      ['Middle of the range', H.fmt((lo + hi) / 2) + ' g/day'],
      ['Per meal (3 meals)', H.fmt(lo / 3) + ' to ' + H.fmt(hi / 3) + ' g']
    ], 'Estimate for general information only — not medical advice. People with kidney conditions should ask a clinician about protein intake.');
  },
  formula: 'Protein (g/day) = body weight (kg) × factor. General health 0.8–1.0 g/kg, active 1.2–1.6, muscle building 1.6–2.2, weight loss with training 1.6–2.4.',
  explanation: 'Protein needs scale with body weight and how hard you train. The general-health figure starts at the widely cited 0.8 g per kilogram, while strength athletes and people dieting typically aim higher to support muscle repair and fullness.',
  example: { inputs:{weight:70,goal:'muscle'}, text:'70 kg × 1.6 = 112 g and 70 × 2.2 = 154 g, so the muscle-building range is 112 to 154 g/day.', result:'112 to 154' },
  faqs: [
    ['Is more protein always better?','Beyond roughly 2.2 g/kg, extra protein shows little added benefit for most people and simply adds calories.'],
    ['Should I use total or lean body weight?','These factors use total body weight. If body fat is high, using a goal weight can give a more realistic target.'],
    ['Does timing matter?','Total daily intake matters most. Spreading protein across meals is a practical way to reach the target.']
  ],
  related: ['calorie-calculator','tdee-calculator','water-intake-calculator'],
  tests: [
    { inputs:{weight:70,goal:'muscle'}, expect:'112 to 154' },
    { inputs:{weight:60,goal:'general'}, expect:'48 to 60' },
    { inputs:{weight:80,goal:'active'}, expect:'96 to 128' },
    { inputs:{weight:0,goal:'active'}, error:true }
  ]
},
{
  slug: 'water-intake-calculator', name: 'Water Intake Calculator', cat: 'C',
  short: 'Estimate daily water intake in litres from your body weight and exercise time.',
  keywords: 'water intake calculator, how much water per day, daily hydration litres',
  inputs: [
    { id:'weight', label:'Body weight', type:'number', default:70, step:'any', unit:'kg' },
    { id:'exercise', label:'Exercise per day', type:'number', default:30, step:'any', unit:'minutes', help:'Extra water is added for exercise time.' }
  ],
  compute: function (v) {
    if (!H.isNum(v.weight) || !H.isNum(v.exercise) || v.weight <= 0 || v.exercise < 0) return H.err('Enter a weight greater than zero and exercise minutes of zero or more.');
    var base = v.weight * 0.035;
    var extra = v.exercise * 0.012;
    var total = base + extra;
    return H.ok('Estimated daily water', H.fmt(total) + ' litres/day', [
      ['Base amount (35 ml per kg)', H.fmt(base) + ' litres'],
      ['Extra for exercise', H.fmt(extra) + ' litres'],
      ['In 250 ml glasses', H.fmt(total / 0.25) + ' glasses']
    ], 'Estimate for general information only — not medical advice. Thirst, weather, food, and health conditions all change real needs.');
  },
  formula: 'Water (litres) = weight (kg) × 0.035 + exercise minutes × 0.012. That is 35 ml per kg of body weight plus about 360 ml per 30 minutes of exercise.',
  explanation: 'A common hydration guideline is about 35 ml of water per kilogram of body weight per day, with extra to replace sweat lost during exercise. Food also provides water, so this total is a guide for all fluids rather than a strict drinking quota.',
  example: { inputs:{weight:70,exercise:30}, text:'70 × 0.035 = 2.45 litres, plus 30 × 0.012 = 0.36 litres, giving 2.81 litres/day.', result:'2.81' },
  faqs: [
    ['Does tea or coffee count?','Yes, most drinks contribute to fluid intake, although water remains the simplest choice.'],
    ['Should I drink more in hot weather?','Heat and humidity increase sweat losses, so needs rise above this baseline estimate on hot days.'],
    ['Can you drink too much water?','Yes, drinking far beyond thirst over a short time can be dangerous. Spread intake through the day.']
  ],
  related: ['protein-intake-calculator','calorie-calculator','pace-calculator'],
  tests: [
    { inputs:{weight:70,exercise:30}, expect:'2.81' },
    { inputs:{weight:70,exercise:0}, expect:'2.45' },
    { inputs:{weight:50,exercise:60}, expect:'2.47' },
    { inputs:{weight:0,exercise:30}, error:true }
  ]
},
{
  slug: 'waist-to-height-ratio-calculator', name: 'Waist-to-Height Ratio Calculator', cat: 'C',
  short: 'Calculate your waist-to-height ratio and compare it with the general 0.5 guideline.',
  keywords: 'waist to height ratio calculator, whtr, waist half height guideline',
  inputs: [
    { id:'waist', label:'Waist circumference', type:'number', default:80, step:'any', unit:'cm', help:'Measure midway between your lowest rib and hip bone.' },
    { id:'height', label:'Height', type:'number', default:175, step:'any', unit:'cm' }
  ],
  compute: function (v) {
    if (!H.isNum(v.waist) || !H.isNum(v.height) || v.waist <= 0 || v.height <= 0) return H.err('Enter a waist and height greater than zero.');
    var ratio = v.waist / v.height;
    var guide = ratio < 0.5 ? 'Below 0.5 — within the commonly cited general guideline' : ratio < 0.6 ? '0.5 to 0.59 — above the commonly cited general guideline' : '0.6 or above — well above the commonly cited general guideline';
    return H.ok('Waist-to-height ratio', H.fmt(ratio, 3), [
      ['General guideline comparison', guide],
      ['Waist at exactly half your height', H.fmt(v.height / 2) + ' cm']
    ], 'Estimate for general information only — not medical advice. This ratio is a general screening guide, not a diagnosis.');
  },
  formula: 'Waist-to-height ratio = waist circumference ÷ height, using the same units. A commonly cited general guideline is to keep your waist below half your height (ratio under 0.5).',
  explanation: 'Waist-to-height ratio compares your waist size with your height, which reflects abdominal fat distribution better than weight alone. The simple public-health message behind it is to keep your waist to less than half your height.',
  example: { inputs:{waist:80,height:175}, text:'80 ÷ 175 = 0.457, which is below the 0.5 general guideline.', result:'0.457' },
  faqs: [
    ['Where exactly do I measure my waist?','Midway between the bottom of your ribs and the top of your hip bones, breathing out normally, with the tape snug but not tight.'],
    ['Is 0.5 a hard cutoff?','No, it is a general guideline. Ratios near 0.5 are borderline, and overall health depends on many other factors.'],
    ['How is this different from BMI?','BMI uses weight and height, while this ratio focuses on waist size, which relates more closely to abdominal fat.']
  ],
  related: ['bmi-calculator','body-fat-calculator','ideal-weight-calculator'],
  tests: [
    { inputs:{waist:80,height:175}, expect:'0.457' },
    { inputs:{waist:90,height:180}, expect:'0.5' },
    { inputs:{waist:70,height:175}, expect:'0.4' },
    { inputs:{waist:80,height:0}, error:true }
  ]
},
{
  slug: 'pace-calculator', name: 'Pace Calculator', cat: 'C',
  short: 'Work out running pace and speed from distance and time, with race finish estimates.',
  keywords: 'pace calculator, running pace, min per km, race finish time predictor',
  inputs: [
    { id:'distance', label:'Distance', type:'number', default:10, step:'any', unit:'km' },
    { id:'hours', label:'Time — hours', type:'number', default:0, step:'any', unit:'h' },
    { id:'minutes', label:'Time — minutes', type:'number', default:50, step:'any', unit:'min' },
    { id:'seconds', label:'Time — seconds', type:'number', default:0, step:'any', unit:'sec' }
  ],
  compute: function (v) {
    if (!H.isNum(v.distance) || !H.isNum(v.hours) || !H.isNum(v.minutes) || !H.isNum(v.seconds) || v.distance <= 0 || v.hours < 0 || v.minutes < 0 || v.seconds < 0) return H.err('Enter a distance greater than zero and a valid time.');
    var totalSec = v.hours * 3600 + v.minutes * 60 + v.seconds;
    if (totalSec <= 0) return H.err('Enter a total time greater than zero.');
    var paceSec = totalSec / v.distance;
    function fmtPace(s) { var m = Math.floor(s / 60); var sec = Math.round(s - m * 60); if (sec === 60) { m++; sec = 0; } return m + ':' + (sec < 10 ? '0' : '') + sec; }
    function fmtDur(s) { s = Math.round(s); var h = Math.floor(s / 3600); var m = Math.floor((s - h * 3600) / 60); var sec = s - h * 3600 - m * 60; return h + ':' + (m < 10 ? '0' : '') + m + ':' + (sec < 10 ? '0' : '') + sec; }
    var speed = v.distance / (totalSec / 3600);
    return H.ok('Your pace', fmtPace(paceSec) + ' min/km', [
      ['Speed', H.fmt(speed) + ' km/h'],
      ['5K finish at this pace', fmtDur(paceSec * 5)],
      ['10K finish at this pace', fmtDur(paceSec * 10)],
      ['Half marathon finish at this pace', fmtDur(paceSec * 21.0975)],
      ['Marathon finish at this pace', fmtDur(paceSec * 42.195)]
    ], 'Estimate for general information only — not medical advice. Holding the same pace over longer races is an optimistic estimate.');
  },
  formula: 'Pace = total time ÷ distance. Speed = distance ÷ time in hours. Race estimates multiply your pace per km by 5, 10, 21.0975 (half marathon), or 42.195 km (marathon).',
  explanation: 'Pace tells you how many minutes each kilometre takes, which runners use to plan training and race splits. The finish-time rows simply extend your current pace to common race distances, so longer predictions assume you can hold the same speed.',
  example: { inputs:{distance:10,hours:0,minutes:50,seconds:0}, text:'50 minutes over 10 km is 5 minutes per km, a speed of 12 km/h.', result:'5:00 min/km' },
  faqs: [
    ['What is a good running pace?','It depends on fitness and distance. Many recreational runners train between 5:30 and 7:00 min/km, while elite marathoners run under 3:00 min/km.'],
    ['Why is my marathon prediction optimistic?','Most runners slow down over longer distances, so extending a 10K pace to a marathon usually underestimates the real finish time.'],
    ['How do I convert pace to speed?','Divide 60 by your pace in minutes per km. A 5:00 min/km pace equals 60 ÷ 5 = 12 km/h.']
  ],
  related: ['water-intake-calculator','calorie-calculator','tdee-calculator'],
  tests: [
    { inputs:{distance:10,hours:0,minutes:50,seconds:0}, expect:'5:00 min/km' },
    { inputs:{distance:5,hours:0,minutes:27,seconds:30}, expect:'5:30 min/km' },
    { inputs:{distance:1,hours:0,minutes:6,seconds:0}, expect:'10 km/h' },
    { inputs:{distance:0,hours:0,minutes:50,seconds:0}, error:true }
  ]
}
]);

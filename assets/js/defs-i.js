/* Automotive definitions */

var H = window.H;
window.CALC_DEFS = (window.CALC_DEFS || []).concat([
{
  slug:'fuel-cost-calculator', name:'Fuel Cost Calculator', cat:'I',
  short:'Work out litres of fuel and total cost for a trip from distance and consumption.',
  keywords:'fuel cost calculator, trip fuel cost, petrol cost per trip, litres needed',
  inputs:[
    {id:'distance',label:'Distance',type:'number',default:500,step:'any',unit:'km'},
    {id:'consumption',label:'Fuel consumption',type:'number',default:7,step:'any',unit:'L/100km'},
    {id:'price',label:'Fuel price per litre',type:'number',default:1.8,step:'any',unit:'$'}
  ],
  compute:function(v){
    if(!H.isNum(v.distance)||!H.isNum(v.consumption)||!H.isNum(v.price))return H.err('Please enter numbers for distance, consumption and fuel price.');
    if(v.distance<0)return H.err('Distance cannot be negative.');
    if(v.consumption<=0)return H.err('Fuel consumption must be greater than zero.');
    if(v.price<0)return H.err('Fuel price cannot be negative.');
    var litres=v.distance*v.consumption/100, cost=litres*v.price;
    return H.ok('Fuel cost',H.money(cost),[
      ['Fuel needed',H.fmt(litres)+' litres'],
      ['Fuel needed in US gallons',H.fmt(litres/3.785411784)+' US gal'],
      ['Cost per 100 km',H.money(v.consumption*v.price)],
      ['Cost per km',H.money(v.distance>0?cost/v.distance:0)]
    ],'Real consumption rises with speed, load, hills and cold weather, so allow a margin on long trips.');
  },
  formula:'Litres needed = distance (km) × consumption (L/100km) ÷ 100. Cost = litres × price per litre.',
  explanation:'Knowing a car uses, say, 7 litres per 100 km makes trip budgeting simple: scale that rate by your distance, then multiply by the pump price. This calculator also breaks the cost down per kilometre and per 100 km for comparing cars or routes.',
  example:{inputs:{distance:500,consumption:7,price:1.8},text:'A 500 km trip at 7 L/100km uses 500 × 7 ÷ 100 = 35 litres. At $1.80 per litre that costs $63.00.',result:'$63.00'},
  faqs:[
    ['Where do I find my consumption figure?','Your car display usually shows L/100km, or divide litres used by kilometres driven and multiply by 100.'],
    ['Why is my real fuel use higher than the brochure?','Official figures come from controlled tests. Speed, traffic, air conditioning and short cold trips all push real use up.'],
    ['Can I use this for a return trip?','Yes, enter the full round-trip distance, or double the one-way result.']
  ],
  related:['fuel-efficiency-calculator','trip-cost-calculator','running-cost-calculator'],
  tests:[
    {inputs:{distance:500,consumption:7,price:1.8},expect:'$63.00'},
    {inputs:{distance:100,consumption:10,price:2},expect:'$20.00'},
    {inputs:{distance:250,consumption:6.4,price:1.5},expect:'$24.00'},
    {inputs:{distance:0,consumption:7,price:1.8},expect:'$0.00'},
    {inputs:{distance:500,consumption:0,price:1.8},error:true}
  ]
},
{
  slug:'fuel-efficiency-calculator', name:'Fuel Efficiency Calculator', cat:'I',
  short:'Convert distance and fuel used into L/100km, km per litre and mpg (US).',
  keywords:'fuel efficiency calculator, L/100km calculator, km per litre, mpg calculator',
  inputs:[
    {id:'distance',label:'Distance driven',type:'number',default:500,step:'any',unit:'km'},
    {id:'fuel',label:'Fuel used',type:'number',default:35,step:'any',unit:'litres'}
  ],
  compute:function(v){
    if(!H.isNum(v.distance)||!H.isNum(v.fuel))return H.err('Please enter numbers for distance and fuel used.');
    if(v.distance<=0)return H.err('Distance must be greater than zero.');
    if(v.fuel<=0)return H.err('Fuel used must be greater than zero.');
    var per100=v.fuel/v.distance*100, kmPerL=v.distance/v.fuel;
    var mpgUS=kmPerL*3.785411784/1.609344, mpgUK=kmPerL*4.54609/1.609344;
    return H.ok('Fuel efficiency',H.fmt(per100)+' L/100km',[
      ['Kilometres per litre',H.fmt(kmPerL)+' km/L'],
      ['Miles per US gallon',H.fmt(mpgUS)+' mpg (US)'],
      ['Miles per UK gallon',H.fmt(mpgUK)+' mpg (UK)'],
      ['Litres per 1,000 km',H.fmt(per100*10)+' litres']
    ],'Measure over a full tank or several fills for a reliable figure; short trips give noisy results.');
  },
  formula:'L/100km = fuel (litres) ÷ distance (km) × 100. km/L = distance ÷ fuel. mpg (US) = km/L × 3.785411784 ÷ 1.609344.',
  explanation:'Different countries quote efficiency differently: litres per 100 km in most of the world, miles per gallon in the US and UK. Enter how far you drove and how much fuel you used to see all three figures, which makes comparing cars across markets straightforward.',
  example:{inputs:{distance:500,fuel:35},text:'Driving 500 km on 35 litres gives 35 ÷ 500 × 100 = 7 L/100km, which is 14.29 km/L or about 33.6 mpg (US).',result:'7 L/100km'},
  faqs:[
    ['Is lower L/100km better?','Yes. It measures fuel burned per distance, so lower is more efficient. With mpg and km/L, higher is better.'],
    ['Why are US and UK mpg different?','The UK gallon is larger (4.54609 L) than the US gallon (3.78541 L), so the same car scores higher mpg in UK units.'],
    ['How can I measure fuel used accurately?','Fill the tank, reset the trip meter, drive, then refill to full. The litres added equal the litres used.']
  ],
  related:['mileage-calculator','fuel-cost-calculator','running-cost-calculator'],
  tests:[
    {inputs:{distance:500,fuel:35},expect:'7 L/100km'},
    {inputs:{distance:100,fuel:10},expect:'10 L/100km'},
    {inputs:{distance:500,fuel:35},expect:'14.29 km/L'},
    {inputs:{distance:320,fuel:25.6},expect:'8 L/100km'},
    {inputs:{distance:500,fuel:0},error:true}
  ]
},
{
  slug:'mileage-calculator', name:'Mileage Calculator', cat:'I',
  short:'Calculate km per litre and L/100km from odometer readings and fuel filled.',
  keywords:'mileage calculator, km per litre, odometer fuel economy, car mileage',
  inputs:[
    {id:'start',label:'Odometer at start',type:'number',default:10000,step:'any',unit:'km'},
    {id:'end',label:'Odometer at end',type:'number',default:10500,step:'any',unit:'km'},
    {id:'fuel',label:'Fuel filled',type:'number',default:35,step:'any',unit:'litres'}
  ],
  compute:function(v){
    if(!H.isNum(v.start)||!H.isNum(v.end)||!H.isNum(v.fuel))return H.err('Please enter odometer readings and fuel filled.');
    if(v.start<0||v.end<0)return H.err('Odometer readings cannot be negative.');
    if(v.end<=v.start)return H.err('The end reading must be higher than the start reading.');
    if(v.fuel<=0)return H.err('Fuel filled must be greater than zero.');
    var dist=v.end-v.start, kmPerL=dist/v.fuel, per100=v.fuel/dist*100;
    var mpgUS=kmPerL*3.785411784/1.609344;
    return H.ok('Mileage',H.fmt(kmPerL)+' km/L',[
      ['Distance driven',H.fmt(dist)+' km'],
      ['Consumption',H.fmt(per100)+' L/100km'],
      ['Miles per US gallon',H.fmt(mpgUS)+' mpg (US)']
    ],'For accuracy, fill to the same level at both readings, ideally brim-full each time.');
  },
  formula:'Distance = end odometer − start odometer. Mileage (km/L) = distance ÷ fuel filled. L/100km = fuel ÷ distance × 100.',
  explanation:'The classic tank-to-tank method needs only two odometer readings and the fuel you put in between them. This calculator turns those into kilometres per litre, litres per 100 km and US mpg, so you can track whether your car is getting thirstier over time.',
  example:{inputs:{start:10000,end:10500,fuel:35},text:'From 10,000 km to 10,500 km is 500 km. On 35 litres that is 500 ÷ 35 = 14.29 km/L, or 7 L/100km.',result:'14.29 km/L'},
  faqs:[
    ['How often should I check mileage?','Every fill is fine, but averaging over several tanks smooths out differences in fill level and driving conditions.'],
    ['What if my odometer is in miles?','Convert the readings to kilometres first (multiply by 1.609344), or the result will be miles per litre instead of km/L.'],
    ['Why did my mileage suddenly drop?','Common causes are under-inflated tyres, a dragging brake, roof loads, winter fuel and more short trips. A persistent drop is worth a mechanic visit.']
  ],
  related:['fuel-efficiency-calculator','fuel-cost-calculator','running-cost-calculator'],
  tests:[
    {inputs:{start:10000,end:10500,fuel:35},expect:'14.29 km/L'},
    {inputs:{start:0,end:100,fuel:10},expect:'10 km/L'},
    {inputs:{start:25000,end:25400,fuel:32},expect:'12.5 km/L'},
    {inputs:{start:10500,end:10000,fuel:35},error:true},
    {inputs:{start:10000,end:10500,fuel:0},error:true}
  ]
},
{
  slug:'trip-cost-calculator', name:'Trip Cost Calculator', cat:'I',
  short:'Add fuel, tolls and other costs for a road trip and split the total per person.',
  keywords:'trip cost calculator, road trip cost, split fuel cost, travel cost per person',
  inputs:[
    {id:'distance',label:'Distance',type:'number',default:600,step:'any',unit:'km'},
    {id:'consumption',label:'Fuel consumption',type:'number',default:7,step:'any',unit:'L/100km'},
    {id:'price',label:'Fuel price per litre',type:'number',default:1.8,step:'any',unit:'$'},
    {id:'tolls',label:'Tolls and parking',type:'number',default:20,step:'any',unit:'$'},
    {id:'other',label:'Other costs (food, etc.)',type:'number',default:30,step:'any',unit:'$'},
    {id:'passengers',label:'People sharing the cost',type:'number',default:4,step:'1'}
  ],
  compute:function(v){
    if(!H.isNum(v.distance)||!H.isNum(v.consumption)||!H.isNum(v.price)||!H.isNum(v.tolls)||!H.isNum(v.other)||!H.isNum(v.passengers))return H.err('Please enter numbers for all trip costs.');
    if(v.distance<0)return H.err('Distance cannot be negative.');
    if(v.consumption<=0)return H.err('Fuel consumption must be greater than zero.');
    if(v.price<0||v.tolls<0||v.other<0)return H.err('Costs cannot be negative.');
    if(v.passengers<1||Math.round(v.passengers)!==v.passengers)return H.err('People sharing must be a whole number of 1 or more.');
    var litres=v.distance*v.consumption/100, fuelCost=litres*v.price;
    var total=fuelCost+v.tolls+v.other;
    return H.ok('Total trip cost',H.money(total),[
      ['Fuel needed',H.fmt(litres)+' litres'],
      ['Fuel cost',H.money(fuelCost)],
      ['Tolls and other costs',H.money(v.tolls+v.other)],
      ['Cost per person',H.money(total/v.passengers)]
    ],'Remember to include the return journey in the distance if costs apply both ways.');
  },
  formula:'Fuel litres = distance × consumption ÷ 100. Total = fuel cost + tolls + other costs. Per person = total ÷ people sharing.',
  explanation:'Fuel is only part of a road trip budget. This calculator adds tolls, parking and other spending to the fuel bill, then splits the total evenly between everyone travelling, which avoids awkward guesswork when settling up.',
  example:{inputs:{distance:600,consumption:7,price:1.8,tolls:20,other:30,passengers:4},text:'600 km at 7 L/100km uses 42 litres costing $75.60. Adding $20 tolls and $30 other costs gives $125.60 total, or $31.40 each for four people.',result:'$125.60'},
  faqs:[
    ['Should the driver pay a share?','That is up to your group. Many groups split fuel and tolls evenly including the driver, since the driver provides the car.'],
    ['What other costs should I include?','Food stops, parking, ferry tickets and any per-trip charges. Leave accommodation out if people pay that separately.'],
    ['Can I compare driving with flying?','Yes. Compare the per-person total with flight plus transfers per person; driving usually wins with three or more people.']
  ],
  related:['fuel-cost-calculator','distance-calculator','running-cost-calculator'],
  tests:[
    {inputs:{distance:600,consumption:7,price:1.8,tolls:20,other:30,passengers:4},expect:'$125.60'},
    {inputs:{distance:600,consumption:7,price:1.8,tolls:20,other:30,passengers:4},expect:'$31.40'},
    {inputs:{distance:100,consumption:10,price:2,tolls:0,other:0,passengers:1},expect:'$20.00'},
    {inputs:{distance:0,consumption:7,price:1.8,tolls:10,other:5,passengers:3},expect:'$15.00'},
    {inputs:{distance:600,consumption:7,price:1.8,tolls:20,other:30,passengers:0},error:true}
  ]
},
{
  slug:'speed-calculator', name:'Speed Calculator', cat:'I',
  short:'Calculate average speed in km/h, mph and m/s from distance and time taken.',
  keywords:'speed calculator, average speed, km/h calculator, distance time speed',
  inputs:[
    {id:'distance',label:'Distance',type:'number',default:120,step:'any',unit:'km'},
    {id:'hours',label:'Time: hours',type:'number',default:1,step:'any',unit:'h'},
    {id:'minutes',label:'Time: minutes',type:'number',default:30,step:'any',unit:'min'}
  ],
  compute:function(v){
    if(!H.isNum(v.distance)||!H.isNum(v.hours)||!H.isNum(v.minutes))return H.err('Please enter distance and time.');
    if(v.distance<0)return H.err('Distance cannot be negative.');
    if(v.hours<0||v.minutes<0)return H.err('Time cannot be negative.');
    var t=v.hours+v.minutes/60;
    if(t<=0)return H.err('Total time must be greater than zero.');
    var kmh=v.distance/t;
    return H.ok('Average speed',H.fmt(kmh)+' km/h',[
      ['Miles per hour',H.fmt(kmh/1.609344)+' mph'],
      ['Metres per second',H.fmt(kmh/3.6)+' m/s'],
      ['Total time',H.fmt(t)+' hours'],
      ['Pace',v.distance>0?H.fmt(t*60/v.distance)+' min/km':'—']
    ],'Average speed includes stops. Moving average will be higher if you paused along the way.');
  },
  formula:'Speed = distance ÷ time. Hours and minutes combine as hours + minutes ÷ 60. mph = km/h ÷ 1.609344; m/s = km/h ÷ 3.6.',
  explanation:'Average speed links the distance you covered with the time it took, including traffic and stops. Enter hours and minutes separately and get the speed in km/h, mph and metres per second, plus your pace per kilometre.',
  example:{inputs:{distance:120,hours:1,minutes:30},text:'Covering 120 km in 1 hour 30 minutes (1.5 hours) gives 120 ÷ 1.5 = 80 km/h average speed.',result:'80 km/h'},
  faqs:[
    ['Why is my average speed lower than my cruising speed?','Junctions, traffic, fuel stops and slower sections all pull the average down. On long trips the average is often well below the speed limit.'],
    ['Can I enter time only in minutes?','Yes, leave hours at 0 and enter the full minutes, for example 90 minutes for an hour and a half.'],
    ['What pace is 80 km/h?','0.75 minutes per kilometre, or 45 seconds per kilometre.']
  ],
  related:['distance-calculator','fuel-cost-calculator','trip-cost-calculator'],
  tests:[
    {inputs:{distance:120,hours:1,minutes:30},expect:'80 km/h'},
    {inputs:{distance:100,hours:1,minutes:0},expect:'100 km/h'},
    {inputs:{distance:42,hours:0,minutes:30},expect:'84 km/h'},
    {inputs:{distance:0,hours:1,minutes:0},expect:'0 km/h'},
    {inputs:{distance:120,hours:0,minutes:0},error:true}
  ]
},
{
  slug:'distance-calculator', name:'Distance Calculator', cat:'I',
  short:'Calculate distance travelled from speed and time, in kilometres and miles.',
  keywords:'distance calculator, speed time distance, how far, km calculator',
  inputs:[
    {id:'speed',label:'Speed',type:'number',default:80,step:'any',unit:'km/h'},
    {id:'hours',label:'Time: hours',type:'number',default:1,step:'any',unit:'h'},
    {id:'minutes',label:'Time: minutes',type:'number',default:30,step:'any',unit:'min'}
  ],
  compute:function(v){
    if(!H.isNum(v.speed)||!H.isNum(v.hours)||!H.isNum(v.minutes))return H.err('Please enter speed and time.');
    if(v.speed<0)return H.err('Speed cannot be negative.');
    if(v.hours<0||v.minutes<0)return H.err('Time cannot be negative.');
    var t=v.hours+v.minutes/60, dist=v.speed*t;
    return H.ok('Distance travelled',H.fmt(dist)+' km',[
      ['Distance in miles',H.fmt(dist/1.609344)+' miles'],
      ['Distance in metres',H.fmt(dist*1000)+' m'],
      ['Total time',H.fmt(t)+' hours']
    ],'This assumes a constant average speed for the whole period.');
  },
  formula:'Distance = speed × time, with time in hours (hours + minutes ÷ 60). Miles = km ÷ 1.609344.',
  explanation:'If you know your average speed and how long you will drive, distance is a simple multiplication. This is handy for judging how far you can get before a break, or checking whether a planned leg fits the time available.',
  example:{inputs:{speed:80,hours:1,minutes:30},text:'At an average of 80 km/h for 1.5 hours you cover 80 × 1.5 = 120 km, about 74.56 miles.',result:'120 km'},
  faqs:[
    ['Should I use top speed or average speed?','Use a realistic average including traffic and stops. Planning with top speed almost always underestimates journey time.'],
    ['How far is 2 hours at motorway speed?','At an average 100 km/h, about 200 km. Many drivers plan a break every 2 hours or so.'],
    ['Can I work backwards to time?','Time = distance ÷ speed. The speed calculator covers the other combinations of the same formula.']
  ],
  related:['speed-calculator','fuel-cost-calculator','trip-cost-calculator'],
  tests:[
    {inputs:{speed:80,hours:1,minutes:30},expect:'120 km'},
    {inputs:{speed:60,hours:0,minutes:30},expect:'30 km'},
    {inputs:{speed:100,hours:2,minutes:15},expect:'225 km'},
    {inputs:{speed:0,hours:2,minutes:0},expect:'0 km'},
    {inputs:{speed:-80,hours:1,minutes:0},error:true}
  ]
},
{
  slug:'ev-charging-cost-calculator', name:'EV Charging Cost Calculator', cat:'I',
  short:'Estimate EV charging cost from battery size, charge range and electricity price.',
  keywords:'ev charging cost calculator, electric car charging cost, kwh cost, home charging',
  inputs:[
    {id:'battery',label:'Battery capacity',type:'number',default:60,step:'any',unit:'kWh'},
    {id:'fromPct',label:'Charge from',type:'number',default:20,step:'any',unit:'%'},
    {id:'toPct',label:'Charge to',type:'number',default:80,step:'any',unit:'%'},
    {id:'price',label:'Electricity price per kWh',type:'number',default:0.3,step:'any',unit:'$'},
    {id:'efficiency',label:'Charging efficiency',type:'number',default:90,step:'any',unit:'%'}
  ],
  compute:function(v){
    if(!H.isNum(v.battery)||!H.isNum(v.fromPct)||!H.isNum(v.toPct)||!H.isNum(v.price)||!H.isNum(v.efficiency))return H.err('Please enter numbers for battery, charge levels, price and efficiency.');
    if(v.battery<=0)return H.err('Battery capacity must be greater than zero.');
    if(v.fromPct<0||v.fromPct>100||v.toPct<0||v.toPct>100)return H.err('Charge levels must be between 0% and 100%.');
    if(v.toPct<=v.fromPct)return H.err('The target charge must be higher than the starting charge.');
    if(v.price<0)return H.err('Electricity price cannot be negative.');
    if(v.efficiency<=0||v.efficiency>100)return H.err('Charging efficiency must be between 1% and 100%.');
    var added=v.battery*(v.toPct-v.fromPct)/100;
    var drawn=added/(v.efficiency/100), cost=drawn*v.price;
    return H.ok('Charging cost',H.money(cost),[
      ['Energy added to battery',H.fmt(added)+' kWh'],
      ['Energy drawn from supply',H.fmt(drawn)+' kWh'],
      ['Charge added',H.fmt(v.toPct-v.fromPct)+'%'],
      ['Cost for a full 0-100% charge',H.money(v.battery/(v.efficiency/100)*v.price)]
    ],'Charging losses mean you draw more energy than the battery stores. Home AC charging is often around 85-92% efficient.');
  },
  formula:'Energy added = battery kWh × (to % − from %) ÷ 100. Energy drawn = added ÷ efficiency. Cost = drawn × price per kWh.',
  explanation:'EV charging cost depends on how much of the battery you fill, your electricity tariff and charging losses. This calculator accounts for all three, so a 20% to 80% home charge can be priced accurately against public rapid chargers.',
  example:{inputs:{battery:60,fromPct:20,toPct:80,price:0.3,efficiency:90},text:'Charging a 60 kWh battery from 20% to 80% adds 36 kWh. At 90% efficiency you draw 40 kWh, costing 40 × $0.30 = $12.00.',result:'$12.00'},
  faqs:[
    ['Why charge only to 80%?','Many makers recommend 80% for daily use to slow battery wear, and charging slows sharply above 80% on rapid chargers.'],
    ['What efficiency should I use?','Around 90% is typical for home AC charging. Cold weather and very slow charging can lower it.'],
    ['Is home charging cheaper than public charging?','Usually much cheaper, especially on off-peak tariffs. Public rapid chargers can cost several times the home rate per kWh.']
  ],
  related:['fuel-cost-calculator','running-cost-calculator','car-loan-calculator'],
  tests:[
    {inputs:{battery:60,fromPct:20,toPct:80,price:0.3,efficiency:90},expect:'$12.00'},
    {inputs:{battery:50,fromPct:0,toPct:100,price:0.2,efficiency:100},expect:'$10.00'},
    {inputs:{battery:75,fromPct:10,toPct:90,price:0.25,efficiency:100},expect:'$15.00'},
    {inputs:{battery:60,fromPct:80,toPct:20,price:0.3,efficiency:90},error:true},
    {inputs:{battery:60,fromPct:20,toPct:80,price:0.3,efficiency:0},error:true}
  ]
},
{
  slug:'car-loan-calculator', name:'Car Loan Calculator', cat:'I',
  short:'Calculate monthly car loan payments, total interest and amount financed.',
  keywords:'car loan calculator, auto loan payment, car finance, monthly payment',
  inputs:[
    {id:'price',label:'Car price',type:'number',default:30000,step:'any',unit:'$'},
    {id:'down',label:'Down payment',type:'number',default:5000,step:'any',unit:'$'},
    {id:'tradeIn',label:'Trade-in value',type:'number',default:2000,step:'any',unit:'$'},
    {id:'rate',label:'Annual interest rate (APR)',type:'number',default:6,step:'any',unit:'%'},
    {id:'term',label:'Loan term',type:'number',default:60,step:'1',unit:'months'}
  ],
  compute:function(v){
    if(!H.isNum(v.price)||!H.isNum(v.down)||!H.isNum(v.tradeIn)||!H.isNum(v.rate)||!H.isNum(v.term))return H.err('Please enter numbers for price, down payment, trade-in, rate and term.');
    if(v.price<=0)return H.err('Car price must be greater than zero.');
    if(v.down<0||v.tradeIn<0)return H.err('Down payment and trade-in cannot be negative.');
    if(v.rate<0)return H.err('Interest rate cannot be negative.');
    if(v.term<1||Math.round(v.term)!==v.term)return H.err('Loan term must be a whole number of months, 1 or more.');
    var principal=v.price-v.down-v.tradeIn;
    if(principal<0)return H.err('Down payment plus trade-in is more than the car price.');
    var r=v.rate/100/12, monthly;
    if(principal===0)monthly=0;
    else if(r===0)monthly=principal/v.term;
    else monthly=principal*r/(1-Math.pow(1+r,-v.term));
    var totalPaid=monthly*v.term, interest=totalPaid-principal;
    return H.ok('Monthly payment',H.money(monthly),[
      ['Amount financed',H.money(principal)],
      ['Total of loan payments',H.money(totalPaid)],
      ['Total interest',H.money(interest)],
      ['Total cost incl. down payment and trade-in',H.money(totalPaid+v.down+v.tradeIn)]
    ],'Estimate only. Fees, taxes and insurance are not included, and your actual APR depends on credit and lender terms.');
  },
  formula:'Amount financed = price − down payment − trade-in. Monthly payment = P × r ÷ (1 − (1 + r)^−n), where r is the monthly rate and n the number of months.',
  explanation:'A car loan payment depends on how much you borrow after down payment and trade-in, the APR and the term. Longer terms lower the monthly payment but increase total interest, and this calculator shows both so you can compare offers fairly.',
  example:{inputs:{price:30000,down:5000,tradeIn:2000,rate:6,term:60},text:'Financing $30,000 − $5,000 − $2,000 = $23,000 at 6% APR over 60 months gives a monthly payment of $444.65 and about $3,679.27 in total interest.',result:'$444.65'},
  faqs:[
    ['Does a bigger down payment help?','Yes. It reduces the amount borrowed, which lowers both the monthly payment and total interest, and may unlock a better rate.'],
    ['Is a longer loan term a good idea?','It cuts the monthly payment but you pay more interest overall and may owe more than the car is worth for longer.'],
    ['What is APR versus interest rate?','APR includes most loan fees as well as interest, so it is the fairer figure for comparing lenders.']
  ],
  related:['running-cost-calculator','fuel-cost-calculator','ev-charging-cost-calculator'],
  tests:[
    {inputs:{price:30000,down:5000,tradeIn:2000,rate:6,term:60},expect:'$444.65'},
    {inputs:{price:10000,down:0,tradeIn:0,rate:0,term:10},expect:'$1,000.00'},
    {inputs:{price:10000,down:0,tradeIn:0,rate:12,term:12},expect:'$888.49'},
    {inputs:{price:20000,down:20000,tradeIn:0,rate:6,term:60},expect:'$0.00'},
    {inputs:{price:30000,down:5000,tradeIn:2000,rate:6,term:0},error:true}
  ]
},
{
  slug:'tire-size-calculator', name:'Tire Size Calculator', cat:'I',
  short:'Work out tire sidewall, overall diameter and circumference, and compare sizes.',
  keywords:'tire size calculator, tyre diameter, sidewall height, tire comparison',
  inputs:[
    {id:'width',label:'Tire width',type:'number',default:205,step:'any',unit:'mm'},
    {id:'aspect',label:'Aspect ratio',type:'number',default:55,step:'any',unit:'%'},
    {id:'rim',label:'Rim diameter',type:'number',default:16,step:'any',unit:'inches'},
    {id:'width2',label:'Compare width (optional)',type:'number',default:225,step:'any',unit:'mm',required:false},
    {id:'aspect2',label:'Compare aspect ratio (optional)',type:'number',default:45,step:'any',unit:'%',required:false},
    {id:'rim2',label:'Compare rim diameter (optional)',type:'number',default:17,step:'any',unit:'inches',required:false}
  ],
  compute:function(v){
    if(!H.isNum(v.width)||!H.isNum(v.aspect)||!H.isNum(v.rim))return H.err('Please enter tire width, aspect ratio and rim diameter.');
    if(v.width<=0||v.aspect<=0||v.rim<=0)return H.err('Width, aspect ratio and rim diameter must all be greater than zero.');
    var sidewall=v.width*v.aspect/100;
    var diameter=v.rim*25.4+2*sidewall;
    var rows=[
      ['Sidewall height',H.fmt(sidewall)+' mm'],
      ['Overall diameter in inches',H.fmt(diameter/25.4)+' inches'],
      ['Circumference',H.fmt(Math.PI*diameter)+' mm']
    ];
    var has2=H.isNum(v.width2)&&v.width2>0, hasA=H.isNum(v.aspect2)&&v.aspect2>0, hasR=H.isNum(v.rim2)&&v.rim2>0;
    if(has2||hasA||hasR){
      if(!(has2&&hasA&&hasR))return H.err('To compare sizes, fill in all three compare fields, or set them all to 0.');
      var side2=v.width2*v.aspect2/100, dia2=v.rim2*25.4+2*side2;
      var diff=(dia2-diameter)/diameter*100;
      rows.push(['Compare tire diameter',H.fmt(dia2)+' mm']);
      rows.push(['Diameter difference',(diff>=0?'+':'')+H.fmt(diff)+'%']);
    }
    return H.ok('Overall tire diameter',H.fmt(diameter)+' mm',rows,'Keep overall diameter close to the original size (often within about 3%) so the speedometer and gearing stay accurate. Check your vehicle handbook.');
  },
  formula:'Sidewall = width × aspect ratio ÷ 100. Diameter = rim (inches × 25.4) + 2 × sidewall. Circumference = π × diameter. A 205/55 R16 tire is 205 mm wide, 55% aspect, on a 16 inch rim.',
  explanation:'Tire codes hide the real diameter: a wider tire with a lower profile on a bigger rim can end up the same overall size. This calculator decodes width, aspect ratio and rim into sidewall height, diameter and circumference, and compares a second size so speedometer error stays small.',
  example:{inputs:{width:205,aspect:55,rim:16,width2:225,aspect2:45,rim2:17},text:'A 205/55 R16 has a sidewall of 205 × 55% = 112.75 mm. Diameter = 16 × 25.4 + 2 × 112.75 = 631.9 mm. A 225/45 R17 is 634.3 mm, only +0.38% different.',result:'631.9 mm'},
  faqs:[
    ['What do the numbers on a tire mean?','205/55 R16 means 205 mm wide, sidewall height 55% of the width, radial construction, fitting a 16 inch rim.'],
    ['How much diameter change is acceptable?','Many fitters keep within about 3% of the original diameter. Bigger changes affect speedometer reading, gearing and clearance.'],
    ['Does a bigger rim always mean a bigger tire?','No. Larger rims usually pair with lower-profile tires, keeping overall diameter nearly the same.']
  ],
  related:['speed-calculator','distance-calculator','running-cost-calculator'],
  tests:[
    {inputs:{width:205,aspect:55,rim:16,width2:225,aspect2:45,rim2:17},expect:'631.9 mm'},
    {inputs:{width:205,aspect:55,rim:16,width2:225,aspect2:45,rim2:17},expect:'+0.38%'},
    {inputs:{width:200,aspect:50,rim:15,width2:0,aspect2:0,rim2:0},expect:'581 mm'},
    {inputs:{width:195,aspect:65,rim:15,width2:0,aspect2:0,rim2:0},expect:'634.5 mm'},
    {inputs:{width:0,aspect:55,rim:16,width2:0,aspect2:0,rim2:0},error:true}
  ]
},
{
  slug:'running-cost-calculator', name:'Running Cost Calculator', cat:'I',
  short:'Add fuel, insurance, maintenance and tax into annual, monthly and per-km car costs.',
  keywords:'car running costs, cost per km, annual car cost, cost of owning a car',
  inputs:[
    {id:'annualKm',label:'Distance per year',type:'number',default:15000,step:'any',unit:'km'},
    {id:'consumption',label:'Fuel consumption',type:'number',default:7,step:'any',unit:'L/100km'},
    {id:'price',label:'Fuel price per litre',type:'number',default:1.8,step:'any',unit:'$'},
    {id:'insurance',label:'Insurance per year',type:'number',default:800,step:'any',unit:'$'},
    {id:'maintenance',label:'Maintenance and tires per year',type:'number',default:600,step:'any',unit:'$'},
    {id:'tax',label:'Tax and fees per year',type:'number',default:200,step:'any',unit:'$'}
  ],
  compute:function(v){
    if(!H.isNum(v.annualKm)||!H.isNum(v.consumption)||!H.isNum(v.price)||!H.isNum(v.insurance)||!H.isNum(v.maintenance)||!H.isNum(v.tax))return H.err('Please enter numbers for distance, consumption and yearly costs.');
    if(v.annualKm<=0)return H.err('Annual distance must be greater than zero.');
    if(v.consumption<=0)return H.err('Fuel consumption must be greater than zero.');
    if(v.price<0||v.insurance<0||v.maintenance<0||v.tax<0)return H.err('Costs cannot be negative.');
    var litres=v.annualKm*v.consumption/100, fuelCost=litres*v.price;
    var fixed=v.insurance+v.maintenance+v.tax, total=fuelCost+fixed;
    return H.ok('Annual running cost',H.money(total),[
      ['Fuel used per year',H.fmt(litres)+' litres'],
      ['Fuel cost per year',H.money(fuelCost)],
      ['Insurance, maintenance and tax',H.money(fixed)],
      ['Monthly cost',H.money(total/12)],
      ['Cost per km','$'+H.fmt(total/v.annualKm,4)]
    ],'Excludes purchase price, finance and depreciation, which are often the largest ownership costs.');
  },
  formula:'Fuel cost = annual km × consumption ÷ 100 × price per litre. Annual total = fuel + insurance + maintenance + tax. Cost per km = total ÷ annual km.',
  explanation:'Fuel is only one slice of car ownership. Adding insurance, maintenance and tax shows the true yearly, monthly and per-kilometre cost, which is the fairest way to compare keeping a car against alternatives like transit or ride-hailing.',
  example:{inputs:{annualKm:15000,consumption:7,price:1.8,insurance:800,maintenance:600,tax:200},text:'Driving 15,000 km at 7 L/100km uses 1,050 litres costing $1,890. Adding $800 insurance, $600 maintenance and $200 tax gives $3,490 per year, about $290.83 a month.',result:'$3,490.00'},
  faqs:[
    ['What costs are not included?','Purchase price, loan interest and depreciation. Depreciation is often the single biggest cost of a newer car.'],
    ['How much should I budget for maintenance?','It varies with age and mileage. Setting aside a fixed monthly amount for servicing, tires and repairs avoids surprises.'],
    ['Why does cost per km fall as I drive more?','Fixed costs like insurance and tax are spread over more kilometres, even though fuel cost per km stays the same.']
  ],
  related:['fuel-cost-calculator','car-loan-calculator','ev-charging-cost-calculator'],
  tests:[
    {inputs:{annualKm:15000,consumption:7,price:1.8,insurance:800,maintenance:600,tax:200},expect:'$3,490.00'},
    {inputs:{annualKm:10000,consumption:10,price:2,insurance:0,maintenance:0,tax:0},expect:'$2,000.00'},
    {inputs:{annualKm:15000,consumption:7,price:1.8,insurance:800,maintenance:600,tax:200},expect:'$290.83'},
    {inputs:{annualKm:20000,consumption:5,price:1.5,insurance:500,maintenance:0,tax:0},expect:'$2,000.00'},
    {inputs:{annualKm:0,consumption:7,price:1.8,insurance:800,maintenance:600,tax:200},error:true}
  ]
}
]);

/* Unit Converters definitions */

var H = window.H;
window.CALC_DEFS = (window.CALC_DEFS || []).concat([
{
  "slug": "length-converter",
  "name": "Length Converter",
  "cat": "H",
  "short": "Convert between mm, cm, metres, km, inches, feet, yards and miles instantly.",
  "keywords": "length converter, km to miles, inches to cm, feet to metres",
  "inputs": [
    {
      "id": "value",
      "label": "Value",
      "type": "number",
      "default": 1,
      "step": "any"
    },
    {
      "id": "from",
      "label": "From",
      "type": "select",
      "default": "mile",
      "options": [
        [
          "mm",
          "Millimetre (mm)"
        ],
        [
          "cm",
          "Centimetre (cm)"
        ],
        [
          "m",
          "Metre (m)"
        ],
        [
          "km",
          "Kilometre (km)"
        ],
        [
          "inch",
          "Inch (in)"
        ],
        [
          "foot",
          "Foot (ft)"
        ],
        [
          "yard",
          "Yard (yd)"
        ],
        [
          "mile",
          "Mile (mi)"
        ]
      ]
    },
    {
      "id": "to",
      "label": "To",
      "type": "select",
      "default": "km",
      "options": [
        [
          "mm",
          "Millimetre (mm)"
        ],
        [
          "cm",
          "Centimetre (cm)"
        ],
        [
          "m",
          "Metre (m)"
        ],
        [
          "km",
          "Kilometre (km)"
        ],
        [
          "inch",
          "Inch (in)"
        ],
        [
          "foot",
          "Foot (ft)"
        ],
        [
          "yard",
          "Yard (yd)"
        ],
        [
          "mile",
          "Mile (mi)"
        ]
      ]
    }
  ],
  "compute": function(v){
    function sf(n){var a=Math.abs(n);if(a===0)return '0';if(a>=1000)return H.fmt(n,2);if(a>=0.1)return H.fmt(n,5);if(a>=0.01)return H.fmt(n,6);var d=Math.min(12,Math.ceil(-Math.log10(a))+4);return H.fmt(n,d);}
    if(!H.isNum(v.value))return H.err('Please enter a value to convert.');
    if(v.value<0)return H.err('Length cannot be negative.');
    var units=[["mm", "Millimetre", "mm", 0.001], ["cm", "Centimetre", "cm", 0.01], ["m", "Metre", "m", 1], ["km", "Kilometre", "km", 1000], ["inch", "Inch", "in", 0.0254], ["foot", "Foot", "ft", 0.3048], ["yard", "Yard", "yd", 0.9144], ["mile", "Mile", "mi", 1609.344]];
    var from=null,to=null,i;
    for(i=0;i<units.length;i++){if(units[i][0]===v.from)from=units[i];if(units[i][0]===v.to)to=units[i];}
    if(!from||!to)return H.err('Please choose units to convert between.');
    var base=v.value*from[3], converted=base/to[3];
    var rows=units.map(function(u){return [u[1]+' ('+u[2]+')',sf(base/u[3])+' '+u[2]];});
    return H.ok('Converted value',sf(converted)+' '+to[2],rows,'');
  },
  "formula": "All units convert through metres using exact definitions: 1 inch = 25.4 mm, 1 foot = 0.3048 m, 1 mile = 1,609.344 m.",
  "explanation": "Metric and imperial lengths meet in everything from room measurements to road distances. Enter a value, pick the units, and see the result in every common length unit at once, using exact conversion definitions rather than rounded shortcuts.",
  "example": {
    "inputs": {
      "value": 1,
      "from": "mile",
      "to": "km"
    },
    "text": "One mile is exactly 1,609.344 metres, which is 1.60934 km.",
    "result": "1.60934 km"
  },
  "faqs": [
    [
      "How many kilometres are in a mile?",
      "Exactly 1.609344 km, because a mile is defined as 1,609.344 metres."
    ],
    [
      "How many inches are in a centimetre?",
      "About 0.3937 inches, since 1 inch is exactly 25.4 mm."
    ],
    [
      "Is a yard exactly 0.9144 metres?",
      "Yes. The international yard is defined as exactly 0.9144 m, which makes the foot exactly 0.3048 m."
    ]
  ],
  "related": [
    "area-converter",
    "speed-converter",
    "volume-converter"
  ],
  "tests": [
    {
      "inputs": {
        "value": 1,
        "from": "mile",
        "to": "km"
      },
      "expect": "1.60934 km"
    },
    {
      "inputs": {
        "value": 1,
        "from": "inch",
        "to": "mm"
      },
      "expect": "25.4 mm"
    },
    {
      "inputs": {
        "value": 2.5,
        "from": "km",
        "to": "m"
      },
      "expect": "2,500 m"
    },
    {
      "inputs": {
        "value": 0,
        "from": "m",
        "to": "foot"
      },
      "expect": "0 ft"
    },
    {
      "inputs": {
        "value": -1,
        "from": "m",
        "to": "cm"
      },
      "error": true
    }
  ]
},
{
  "slug": "weight-converter",
  "name": "Weight Converter",
  "cat": "H",
  "short": "Convert between mg, grams, kg, tonnes, ounces, pounds and stone accurately.",
  "keywords": "weight converter, kg to pounds, pounds to kg, stone to kg, ounces to grams",
  "inputs": [
    {
      "id": "value",
      "label": "Value",
      "type": "number",
      "default": 1,
      "step": "any"
    },
    {
      "id": "from",
      "label": "From",
      "type": "select",
      "default": "pound",
      "options": [
        [
          "mg",
          "Milligram (mg)"
        ],
        [
          "g",
          "Gram (g)"
        ],
        [
          "kg",
          "Kilogram (kg)"
        ],
        [
          "tonne",
          "Tonne (t)"
        ],
        [
          "ounce",
          "Ounce (oz)"
        ],
        [
          "pound",
          "Pound (lb)"
        ],
        [
          "stone",
          "Stone (st)"
        ]
      ]
    },
    {
      "id": "to",
      "label": "To",
      "type": "select",
      "default": "kg",
      "options": [
        [
          "mg",
          "Milligram (mg)"
        ],
        [
          "g",
          "Gram (g)"
        ],
        [
          "kg",
          "Kilogram (kg)"
        ],
        [
          "tonne",
          "Tonne (t)"
        ],
        [
          "ounce",
          "Ounce (oz)"
        ],
        [
          "pound",
          "Pound (lb)"
        ],
        [
          "stone",
          "Stone (st)"
        ]
      ]
    }
  ],
  "compute": function(v){
    function sf(n){var a=Math.abs(n);if(a===0)return '0';if(a>=1000)return H.fmt(n,2);if(a>=0.1)return H.fmt(n,5);if(a>=0.01)return H.fmt(n,6);var d=Math.min(12,Math.ceil(-Math.log10(a))+4);return H.fmt(n,d);}
    if(!H.isNum(v.value))return H.err('Please enter a value to convert.');
    if(v.value<0)return H.err('Weight cannot be negative.');
    var units=[["mg", "Milligram", "mg", 1e-06], ["g", "Gram", "g", 0.001], ["kg", "Kilogram", "kg", 1], ["tonne", "Tonne", "t", 1000], ["ounce", "Ounce", "oz", 0.028349523125], ["pound", "Pound", "lb", 0.45359237], ["stone", "Stone", "st", 6.35029318]];
    var from=null,to=null,i;
    for(i=0;i<units.length;i++){if(units[i][0]===v.from)from=units[i];if(units[i][0]===v.to)to=units[i];}
    if(!from||!to)return H.err('Please choose units to convert between.');
    var base=v.value*from[3], converted=base/to[3];
    var rows=units.map(function(u){return [u[1]+' ('+u[2]+')',sf(base/u[3])+' '+u[2]];});
    return H.ok('Converted value',sf(converted)+' '+to[2],rows,'');
  },
  "formula": "All units convert through kilograms: 1 pound = 0.45359237 kg exactly, 1 ounce = 1/16 pound, 1 stone = 14 pounds, 1 tonne = 1,000 kg.",
  "explanation": "Recipes, luggage limits and body weight all use different units depending on where you live. This converter uses the exact international pound definition and shows your value in every common weight unit, from milligrams to tonnes.",
  "example": {
    "inputs": {
      "value": 1,
      "from": "pound",
      "to": "kg"
    },
    "text": "One pound is defined as exactly 0.45359237 kg, shown rounded as 0.45359 kg.",
    "result": "0.45359 kg"
  },
  "faqs": [
    [
      "How many pounds are in a kilogram?",
      "About 2.20462 lb, the reciprocal of the exact 0.45359237 kg per pound."
    ],
    [
      "What is a stone in kilograms?",
      "One stone is 14 pounds, which is about 6.35029 kg. It is still used for body weight in the UK and Ireland."
    ],
    [
      "Is a tonne the same as a ton?",
      "A tonne is 1,000 kg. A US short ton is 2,000 lb (about 907 kg), so they are not the same."
    ]
  ],
  "related": [
    "length-converter",
    "pressure-converter",
    "energy-converter"
  ],
  "tests": [
    {
      "inputs": {
        "value": 1,
        "from": "pound",
        "to": "kg"
      },
      "expect": "0.45359 kg"
    },
    {
      "inputs": {
        "value": 1,
        "from": "kg",
        "to": "pound"
      },
      "expect": "2.20462 lb"
    },
    {
      "inputs": {
        "value": 1,
        "from": "tonne",
        "to": "kg"
      },
      "expect": "1,000 kg"
    },
    {
      "inputs": {
        "value": 0,
        "from": "g",
        "to": "ounce"
      },
      "expect": "0 oz"
    },
    {
      "inputs": {
        "value": -5,
        "from": "kg",
        "to": "g"
      },
      "error": true
    }
  ]
},
{
  "slug": "temperature-converter",
  "name": "Temperature Converter",
  "cat": "H",
  "short": "Convert temperatures between Celsius, Fahrenheit and Kelvin correctly.",
  "keywords": "temperature converter, celsius to fahrenheit, fahrenheit to celsius, kelvin",
  "inputs": [
    {
      "id": "value",
      "label": "Value",
      "type": "number",
      "default": 100,
      "step": "any"
    },
    {
      "id": "from",
      "label": "From",
      "type": "select",
      "default": "c",
      "options": [
        [
          "c",
          "Celsius (°C)"
        ],
        [
          "f",
          "Fahrenheit (°F)"
        ],
        [
          "k",
          "Kelvin (K)"
        ]
      ]
    },
    {
      "id": "to",
      "label": "To",
      "type": "select",
      "default": "f",
      "options": [
        [
          "c",
          "Celsius (°C)"
        ],
        [
          "f",
          "Fahrenheit (°F)"
        ],
        [
          "k",
          "Kelvin (K)"
        ]
      ]
    }
  ],
  "compute": function(v){
    function sf(n){var a=Math.abs(n);if(a===0)return '0';if(a>=1000)return H.fmt(n,2);if(a>=0.1)return H.fmt(n,5);if(a>=0.01)return H.fmt(n,6);var d=Math.min(12,Math.ceil(-Math.log10(a))+4);return H.fmt(n,d);}
    if(!H.isNum(v.value))return H.err('Please enter a temperature to convert.');
    var c;
    if(v.from==='c')c=v.value;
    else if(v.from==='f')c=(v.value-32)*5/9;
    else if(v.from==='k')c=v.value-273.15;
    else return H.err('Please choose units to convert between.');
    if(c<-273.15-0.0000001)return H.err('That temperature is below absolute zero (-273.15 °C), which is not physically possible.');
    var vals={c:c,f:c*9/5+32,k:c+273.15};
    var labels={c:['Celsius','°C'],f:['Fahrenheit','°F'],k:['Kelvin','K']};
    if(!labels[v.to])return H.err('Please choose units to convert between.');
    var rows=['c','f','k'].map(function(u){return [labels[u][0]+' ('+labels[u][1]+')',sf(vals[u])+' '+labels[u][1]];});
    return H.ok('Converted value',sf(vals[v.to])+' '+labels[v.to][1],rows,'Kelvin has no degree symbol and starts at absolute zero, 0 K = -273.15 °C.');
  },
  "formula": "°F = °C × 9/5 + 32. °C = (°F − 32) × 5/9. K = °C + 273.15. These are offset formulas, not simple multiplications.",
  "explanation": "Temperature scales do not share the same zero point, so converting needs an offset as well as a scale factor. This converter applies the exact formulas between Celsius, Fahrenheit and Kelvin and rejects temperatures below absolute zero.",
  "example": {
    "inputs": {
      "value": 100,
      "from": "c",
      "to": "f"
    },
    "text": "Water boils at 100 °C. Converting: 100 × 9/5 + 32 = 212 °F.",
    "result": "212 °F"
  },
  "faqs": [
    [
      "At what temperature are Celsius and Fahrenheit equal?",
      "At -40, where -40 °C and -40 °F are the same temperature."
    ],
    [
      "Why does Kelvin start at -273.15 °C?",
      "Kelvin zero is absolute zero, the coldest possible temperature, which sits 273.15 degrees below the freezing point of water."
    ],
    [
      "Can I convert a temperature difference the same way?",
      "No. A difference of 10 °C equals a difference of 18 °F, with no 32 offset. The offset only applies to absolute temperatures."
    ]
  ],
  "related": [
    "length-converter",
    "pressure-converter",
    "energy-converter"
  ],
  "tests": [
    {
      "inputs": {
        "value": 100,
        "from": "c",
        "to": "f"
      },
      "expect": "212 °F"
    },
    {
      "inputs": {
        "value": 0,
        "from": "c",
        "to": "f"
      },
      "expect": "32 °F"
    },
    {
      "inputs": {
        "value": -40,
        "from": "c",
        "to": "f"
      },
      "expect": "-40 °F"
    },
    {
      "inputs": {
        "value": 273.15,
        "from": "k",
        "to": "c"
      },
      "expect": "0 °C"
    },
    {
      "inputs": {
        "value": -300,
        "from": "c",
        "to": "f"
      },
      "error": true
    }
  ]
},
{
  "slug": "area-converter",
  "name": "Area Converter",
  "cat": "H",
  "short": "Convert between cm², m², hectares, km², ft², yd², acres and square miles.",
  "keywords": "area converter, acres to square metres, hectares to acres, square feet to square metres",
  "inputs": [
    {
      "id": "value",
      "label": "Value",
      "type": "number",
      "default": 1,
      "step": "any"
    },
    {
      "id": "from",
      "label": "From",
      "type": "select",
      "default": "acre",
      "options": [
        [
          "cm2",
          "Square centimetre (cm²)"
        ],
        [
          "m2",
          "Square metre (m²)"
        ],
        [
          "hectare",
          "Hectare (ha)"
        ],
        [
          "km2",
          "Square kilometre (km²)"
        ],
        [
          "ft2",
          "Square foot (ft²)"
        ],
        [
          "yd2",
          "Square yard (yd²)"
        ],
        [
          "acre",
          "Acre (acre)"
        ],
        [
          "mile2",
          "Square mile (mi²)"
        ]
      ]
    },
    {
      "id": "to",
      "label": "To",
      "type": "select",
      "default": "m2",
      "options": [
        [
          "cm2",
          "Square centimetre (cm²)"
        ],
        [
          "m2",
          "Square metre (m²)"
        ],
        [
          "hectare",
          "Hectare (ha)"
        ],
        [
          "km2",
          "Square kilometre (km²)"
        ],
        [
          "ft2",
          "Square foot (ft²)"
        ],
        [
          "yd2",
          "Square yard (yd²)"
        ],
        [
          "acre",
          "Acre (acre)"
        ],
        [
          "mile2",
          "Square mile (mi²)"
        ]
      ]
    }
  ],
  "compute": function(v){
    function sf(n){var a=Math.abs(n);if(a===0)return '0';if(a>=1000)return H.fmt(n,2);if(a>=0.1)return H.fmt(n,5);if(a>=0.01)return H.fmt(n,6);var d=Math.min(12,Math.ceil(-Math.log10(a))+4);return H.fmt(n,d);}
    if(!H.isNum(v.value))return H.err('Please enter a value to convert.');
    if(v.value<0)return H.err('Area cannot be negative.');
    var units=[["cm2", "Square centimetre", "cm\u00b2", 0.0001], ["m2", "Square metre", "m\u00b2", 1], ["hectare", "Hectare", "ha", 10000], ["km2", "Square kilometre", "km\u00b2", 1000000], ["ft2", "Square foot", "ft\u00b2", 0.09290304], ["yd2", "Square yard", "yd\u00b2", 0.83612736], ["acre", "Acre", "acre", 4046.8564224], ["mile2", "Square mile", "mi\u00b2", 2589988.110336]];
    var from=null,to=null,i;
    for(i=0;i<units.length;i++){if(units[i][0]===v.from)from=units[i];if(units[i][0]===v.to)to=units[i];}
    if(!from||!to)return H.err('Please choose units to convert between.');
    var base=v.value*from[3], converted=base/to[3];
    var rows=units.map(function(u){return [u[1]+' ('+u[2]+')',sf(base/u[3])+' '+u[2]];});
    return H.ok('Converted value',sf(converted)+' '+to[2],rows,'');
  },
  "formula": "All units convert through square metres: 1 ft² = 0.09290304 m² exactly, 1 acre = 43,560 ft², 1 hectare = 10,000 m².",
  "explanation": "Land, floor space and farm sizes are quoted in a mix of metric and imperial area units. This converter moves between them with exact factors and lists the value in every unit so you can compare listings quoted different ways.",
  "example": {
    "inputs": {
      "value": 1,
      "from": "acre",
      "to": "m2"
    },
    "text": "One acre is 43,560 square feet, which equals about 4,046.86 m².",
    "result": "4,046.86 m²"
  },
  "faqs": [
    [
      "How many square metres are in an acre?",
      "About 4,046.86 m². An acre is exactly 43,560 square feet."
    ],
    [
      "Is a hectare bigger than an acre?",
      "Yes. A hectare is 10,000 m², roughly 2.47 acres."
    ],
    [
      "How many square feet are in a square metre?",
      "About 10.7639 ft², from the exact foot definition of 0.3048 m."
    ]
  ],
  "related": [
    "length-converter",
    "volume-converter",
    "weight-converter"
  ],
  "tests": [
    {
      "inputs": {
        "value": 1,
        "from": "acre",
        "to": "ft2"
      },
      "expect": "43,560 ft²"
    },
    {
      "inputs": {
        "value": 1,
        "from": "hectare",
        "to": "m2"
      },
      "expect": "10,000 m²"
    },
    {
      "inputs": {
        "value": 2.5,
        "from": "m2",
        "to": "cm2"
      },
      "expect": "25,000 cm²"
    },
    {
      "inputs": {
        "value": 0,
        "from": "m2",
        "to": "acre"
      },
      "expect": "0 acre"
    },
    {
      "inputs": {
        "value": -1,
        "from": "m2",
        "to": "ft2"
      },
      "error": true
    }
  ]
},
{
  "slug": "volume-converter",
  "name": "Volume Converter",
  "cat": "H",
  "short": "Convert between ml, litres, m³, US and UK gallons, US cups and cubic feet.",
  "keywords": "volume converter, gallons to litres, litres to gallons, cups to ml, cubic metres to litres",
  "inputs": [
    {
      "id": "value",
      "label": "Value",
      "type": "number",
      "default": 1,
      "step": "any"
    },
    {
      "id": "from",
      "label": "From",
      "type": "select",
      "default": "usgal",
      "options": [
        [
          "ml",
          "Millilitre (ml)"
        ],
        [
          "l",
          "Litre (L)"
        ],
        [
          "m3",
          "Cubic metre (m³)"
        ],
        [
          "usgal",
          "US gallon (US gal)"
        ],
        [
          "ukgal",
          "UK (imperial) gallon (UK gal)"
        ],
        [
          "uscup",
          "US cup (US cup)"
        ],
        [
          "ft3",
          "Cubic foot (ft³)"
        ]
      ]
    },
    {
      "id": "to",
      "label": "To",
      "type": "select",
      "default": "l",
      "options": [
        [
          "ml",
          "Millilitre (ml)"
        ],
        [
          "l",
          "Litre (L)"
        ],
        [
          "m3",
          "Cubic metre (m³)"
        ],
        [
          "usgal",
          "US gallon (US gal)"
        ],
        [
          "ukgal",
          "UK (imperial) gallon (UK gal)"
        ],
        [
          "uscup",
          "US cup (US cup)"
        ],
        [
          "ft3",
          "Cubic foot (ft³)"
        ]
      ]
    }
  ],
  "compute": function(v){
    function sf(n){var a=Math.abs(n);if(a===0)return '0';if(a>=1000)return H.fmt(n,2);if(a>=0.1)return H.fmt(n,5);if(a>=0.01)return H.fmt(n,6);var d=Math.min(12,Math.ceil(-Math.log10(a))+4);return H.fmt(n,d);}
    if(!H.isNum(v.value))return H.err('Please enter a value to convert.');
    if(v.value<0)return H.err('Volume cannot be negative.');
    var units=[["ml", "Millilitre", "ml", 0.001], ["l", "Litre", "L", 1], ["m3", "Cubic metre", "m\u00b3", 1000], ["usgal", "US gallon", "US gal", 3.785411784], ["ukgal", "UK (imperial) gallon", "UK gal", 4.54609], ["uscup", "US cup", "US cup", 0.2365882365], ["ft3", "Cubic foot", "ft\u00b3", 28.316846592]];
    var from=null,to=null,i;
    for(i=0;i<units.length;i++){if(units[i][0]===v.from)from=units[i];if(units[i][0]===v.to)to=units[i];}
    if(!from||!to)return H.err('Please choose units to convert between.');
    var base=v.value*from[3], converted=base/to[3];
    var rows=units.map(function(u){return [u[1]+' ('+u[2]+')',sf(base/u[3])+' '+u[2]];});
    return H.ok('Converted value',sf(converted)+' '+to[2],rows,'');
  },
  "formula": "All units convert through litres: 1 US gallon = 3.785411784 L exactly, 1 UK gallon = 4.54609 L, 1 m³ = 1,000 L.",
  "explanation": "Fuel, recipes and tank capacities use very different volume units, and the US and UK gallons are not the same size. This converter keeps them separate and shows your value in every common unit using exact definitions.",
  "example": {
    "inputs": {
      "value": 1,
      "from": "usgal",
      "to": "l"
    },
    "text": "One US gallon is exactly 3.785411784 litres, shown rounded as 3.78541 L.",
    "result": "3.78541 L"
  },
  "faqs": [
    [
      "Why are US and UK gallons different?",
      "They were standardised separately. A US gallon is about 3.785 L while a UK imperial gallon is 4.54609 L, roughly 20% larger."
    ],
    [
      "How many millilitres are in a US cup?",
      "About 236.59 ml. A metric cup of 250 ml is slightly larger, which matters in baking."
    ],
    [
      "How many litres are in a cubic metre?",
      "Exactly 1,000 litres."
    ]
  ],
  "related": [
    "length-converter",
    "area-converter",
    "weight-converter"
  ],
  "tests": [
    {
      "inputs": {
        "value": 1,
        "from": "usgal",
        "to": "l"
      },
      "expect": "3.78541 L"
    },
    {
      "inputs": {
        "value": 1,
        "from": "l",
        "to": "ml"
      },
      "expect": "1,000 ml"
    },
    {
      "inputs": {
        "value": 2.5,
        "from": "m3",
        "to": "l"
      },
      "expect": "2,500 L"
    },
    {
      "inputs": {
        "value": 0,
        "from": "l",
        "to": "usgal"
      },
      "expect": "0 US gal"
    },
    {
      "inputs": {
        "value": -1,
        "from": "l",
        "to": "ml"
      },
      "error": true
    }
  ]
},
{
  "slug": "speed-converter",
  "name": "Speed Converter",
  "cat": "H",
  "short": "Convert between m/s, km/h, mph, knots and feet per second instantly.",
  "keywords": "speed converter, kmh to mph, mph to kmh, knots to kmh, m/s to km/h",
  "inputs": [
    {
      "id": "value",
      "label": "Value",
      "type": "number",
      "default": 100,
      "step": "any"
    },
    {
      "id": "from",
      "label": "From",
      "type": "select",
      "default": "kmh",
      "options": [
        [
          "ms",
          "Metres per second (m/s)"
        ],
        [
          "kmh",
          "Kilometres per hour (km/h)"
        ],
        [
          "mph",
          "Miles per hour (mph)"
        ],
        [
          "knot",
          "Knot (nautical miles per hour) (kn)"
        ],
        [
          "fts",
          "Feet per second (ft/s)"
        ]
      ]
    },
    {
      "id": "to",
      "label": "To",
      "type": "select",
      "default": "mph",
      "options": [
        [
          "ms",
          "Metres per second (m/s)"
        ],
        [
          "kmh",
          "Kilometres per hour (km/h)"
        ],
        [
          "mph",
          "Miles per hour (mph)"
        ],
        [
          "knot",
          "Knot (nautical miles per hour) (kn)"
        ],
        [
          "fts",
          "Feet per second (ft/s)"
        ]
      ]
    }
  ],
  "compute": function(v){
    function sf(n){var a=Math.abs(n);if(a===0)return '0';if(a>=1000)return H.fmt(n,2);if(a>=0.1)return H.fmt(n,5);if(a>=0.01)return H.fmt(n,6);var d=Math.min(12,Math.ceil(-Math.log10(a))+4);return H.fmt(n,d);}
    if(!H.isNum(v.value))return H.err('Please enter a value to convert.');
    if(v.value<0)return H.err('Speed cannot be negative.');
    var units=[["ms", "Metres per second", "m/s", 1], ["kmh", "Kilometres per hour", "km/h", 0.2777777777777778], ["mph", "Miles per hour", "mph", 0.44704], ["knot", "Knot (nautical miles per hour)", "kn", 0.5144444444444445], ["fts", "Feet per second", "ft/s", 0.3048]];
    var from=null,to=null,i;
    for(i=0;i<units.length;i++){if(units[i][0]===v.from)from=units[i];if(units[i][0]===v.to)to=units[i];}
    if(!from||!to)return H.err('Please choose units to convert between.');
    var base=v.value*from[3], converted=base/to[3];
    var rows=units.map(function(u){return [u[1]+' ('+u[2]+')',sf(base/u[3])+' '+u[2]];});
    return H.ok('Converted value',sf(converted)+' '+to[2],rows,'');
  },
  "formula": "All units convert through metres per second: 1 mph = 0.44704 m/s exactly, 1 knot = 1,852 m per hour, km/h ÷ 3.6 = m/s.",
  "explanation": "Road speeds, wind reports and boat speeds each favour different units. This converter switches between km/h, mph, knots, metres per second and feet per second with exact factors, showing all of them side by side.",
  "example": {
    "inputs": {
      "value": 100,
      "from": "kmh",
      "to": "mph"
    },
    "text": "100 km/h divided by 1.609344 km per mile gives about 62.13712 mph.",
    "result": "62.13712 mph"
  },
  "faqs": [
    [
      "How do I convert km/h to m/s quickly?",
      "Divide by 3.6. For example, 36 km/h is exactly 10 m/s."
    ],
    [
      "What is a knot?",
      "One nautical mile per hour. A nautical mile is exactly 1,852 m, so 1 knot is about 1.852 km/h."
    ],
    [
      "Is 60 mph close to 100 km/h?",
      "60 mph is 96.56064 km/h, so it is a little under 100 km/h."
    ]
  ],
  "related": [
    "length-converter",
    "time-converter",
    "pressure-converter"
  ],
  "tests": [
    {
      "inputs": {
        "value": 100,
        "from": "kmh",
        "to": "mph"
      },
      "expect": "62.13712 mph"
    },
    {
      "inputs": {
        "value": 60,
        "from": "mph",
        "to": "kmh"
      },
      "expect": "96.56064 km/h"
    },
    {
      "inputs": {
        "value": 10,
        "from": "ms",
        "to": "kmh"
      },
      "expect": "36 km/h"
    },
    {
      "inputs": {
        "value": 0,
        "from": "kmh",
        "to": "mph"
      },
      "expect": "0 mph"
    },
    {
      "inputs": {
        "value": -10,
        "from": "kmh",
        "to": "mph"
      },
      "error": true
    }
  ]
},
{
  "slug": "time-converter",
  "name": "Time Converter",
  "cat": "H",
  "short": "Convert between seconds, minutes, hours, days, weeks and years (365.25 days).",
  "keywords": "time converter, hours to minutes, days to hours, weeks to days, seconds to hours",
  "inputs": [
    {
      "id": "value",
      "label": "Value",
      "type": "number",
      "default": 1,
      "step": "any"
    },
    {
      "id": "from",
      "label": "From",
      "type": "select",
      "default": "day",
      "options": [
        [
          "second",
          "Second (s)"
        ],
        [
          "minute",
          "Minute (min)"
        ],
        [
          "hour",
          "Hour (h)"
        ],
        [
          "day",
          "Day (days)"
        ],
        [
          "week",
          "Week (weeks)"
        ],
        [
          "year",
          "Year (365.25 days) (years)"
        ]
      ]
    },
    {
      "id": "to",
      "label": "To",
      "type": "select",
      "default": "hour",
      "options": [
        [
          "second",
          "Second (s)"
        ],
        [
          "minute",
          "Minute (min)"
        ],
        [
          "hour",
          "Hour (h)"
        ],
        [
          "day",
          "Day (days)"
        ],
        [
          "week",
          "Week (weeks)"
        ],
        [
          "year",
          "Year (365.25 days) (years)"
        ]
      ]
    }
  ],
  "compute": function(v){
    function sf(n){var a=Math.abs(n);if(a===0)return '0';if(a>=1000)return H.fmt(n,2);if(a>=0.1)return H.fmt(n,5);if(a>=0.01)return H.fmt(n,6);var d=Math.min(12,Math.ceil(-Math.log10(a))+4);return H.fmt(n,d);}
    if(!H.isNum(v.value))return H.err('Please enter a value to convert.');
    if(v.value<0)return H.err('Time cannot be negative.');
    var units=[["second", "Second", "s", 1], ["minute", "Minute", "min", 60], ["hour", "Hour", "h", 3600], ["day", "Day", "days", 86400], ["week", "Week", "weeks", 604800], ["year", "Year (365.25 days)", "years", 31557600]];
    var from=null,to=null,i;
    for(i=0;i<units.length;i++){if(units[i][0]===v.from)from=units[i];if(units[i][0]===v.to)to=units[i];}
    if(!from||!to)return H.err('Please choose units to convert between.');
    var base=v.value*from[3], converted=base/to[3];
    var rows=units.map(function(u){return [u[1]+' ('+u[2]+')',sf(base/u[3])+' '+u[2]];});
    return H.ok('Converted value',sf(converted)+' '+to[2],rows,"A year is taken as 365.25 days to average in leap years.");
  },
  "formula": "Seconds are the base unit: 1 minute = 60 s, 1 hour = 3,600 s, 1 day = 86,400 s, 1 year is taken as 365.25 days.",
  "explanation": "Durations are easy to misjudge when units change, especially across days, weeks and years. This converter shows a duration in every common unit, using a 365.25-day year so leap years are averaged in.",
  "example": {
    "inputs": {
      "value": 1,
      "from": "day",
      "to": "hour"
    },
    "text": "One day contains 24 hours, or 1,440 minutes, or 86,400 seconds.",
    "result": "24 h"
  },
  "faqs": [
    [
      "Why is a year 365.25 days here?",
      "It averages in leap years, which add a day roughly every four years. Calendar years are 365 or 366 days."
    ],
    [
      "How many seconds are in a week?",
      "604,800 seconds: 7 days × 24 hours × 3,600 seconds."
    ],
    [
      "How many hours are in a year?",
      "Using 365.25 days, about 8,766 hours."
    ]
  ],
  "related": [
    "speed-converter",
    "length-converter",
    "data-storage-converter"
  ],
  "tests": [
    {
      "inputs": {
        "value": 1,
        "from": "day",
        "to": "hour"
      },
      "expect": "24 h"
    },
    {
      "inputs": {
        "value": 1,
        "from": "week",
        "to": "day"
      },
      "expect": "7 days"
    },
    {
      "inputs": {
        "value": 90,
        "from": "minute",
        "to": "hour"
      },
      "expect": "1.5 h"
    },
    {
      "inputs": {
        "value": 1,
        "from": "year",
        "to": "day"
      },
      "expect": "365.25 days"
    },
    {
      "inputs": {
        "value": -1,
        "from": "hour",
        "to": "minute"
      },
      "error": true
    }
  ]
},
{
  "slug": "data-storage-converter",
  "name": "Data Storage Converter",
  "cat": "H",
  "short": "Convert bits, bytes, KB and KiB, MB, GB and TB, decimal and binary units.",
  "keywords": "data storage converter, GB to MB, KB vs KiB, bytes to bits, TB to GB",
  "inputs": [
    {
      "id": "value",
      "label": "Value",
      "type": "number",
      "default": 1,
      "step": "any"
    },
    {
      "id": "from",
      "label": "From",
      "type": "select",
      "default": "gb",
      "options": [
        [
          "bit",
          "Bit (bit)"
        ],
        [
          "byte",
          "Byte (B)"
        ],
        [
          "kb",
          "Kilobyte, decimal (1,000 B) (KB)"
        ],
        [
          "kib",
          "Kibibyte, binary (1,024 B) (KiB)"
        ],
        [
          "mb",
          "Megabyte, decimal (1,000 KB) (MB)"
        ],
        [
          "mib",
          "Mebibyte, binary (1,024 KiB) (MiB)"
        ],
        [
          "gb",
          "Gigabyte, decimal (1,000 MB) (GB)"
        ],
        [
          "gib",
          "Gibibyte, binary (1,024 MiB) (GiB)"
        ],
        [
          "tb",
          "Terabyte, decimal (1,000 GB) (TB)"
        ],
        [
          "tib",
          "Tebibyte, binary (1,024 GiB) (TiB)"
        ]
      ]
    },
    {
      "id": "to",
      "label": "To",
      "type": "select",
      "default": "mb",
      "options": [
        [
          "bit",
          "Bit (bit)"
        ],
        [
          "byte",
          "Byte (B)"
        ],
        [
          "kb",
          "Kilobyte, decimal (1,000 B) (KB)"
        ],
        [
          "kib",
          "Kibibyte, binary (1,024 B) (KiB)"
        ],
        [
          "mb",
          "Megabyte, decimal (1,000 KB) (MB)"
        ],
        [
          "mib",
          "Mebibyte, binary (1,024 KiB) (MiB)"
        ],
        [
          "gb",
          "Gigabyte, decimal (1,000 MB) (GB)"
        ],
        [
          "gib",
          "Gibibyte, binary (1,024 MiB) (GiB)"
        ],
        [
          "tb",
          "Terabyte, decimal (1,000 GB) (TB)"
        ],
        [
          "tib",
          "Tebibyte, binary (1,024 GiB) (TiB)"
        ]
      ]
    }
  ],
  "compute": function(v){
    function sf(n){var a=Math.abs(n);if(a===0)return '0';if(a>=1000)return H.fmt(n,2);if(a>=0.1)return H.fmt(n,5);if(a>=0.01)return H.fmt(n,6);var d=Math.min(12,Math.ceil(-Math.log10(a))+4);return H.fmt(n,d);}
    if(!H.isNum(v.value))return H.err('Please enter a value to convert.');
    if(v.value<0)return H.err('Data size cannot be negative.');
    var units=[["bit", "Bit", "bit", 0.125], ["byte", "Byte", "B", 1], ["kb", "Kilobyte, decimal (1,000 B)", "KB", 1000], ["kib", "Kibibyte, binary (1,024 B)", "KiB", 1024], ["mb", "Megabyte, decimal (1,000 KB)", "MB", 1000000], ["mib", "Mebibyte, binary (1,024 KiB)", "MiB", 1048576], ["gb", "Gigabyte, decimal (1,000 MB)", "GB", 1000000000], ["gib", "Gibibyte, binary (1,024 MiB)", "GiB", 1073741824], ["tb", "Terabyte, decimal (1,000 GB)", "TB", 1000000000000], ["tib", "Tebibyte, binary (1,024 GiB)", "TiB", 1099511627776]];
    var from=null,to=null,i;
    for(i=0;i<units.length;i++){if(units[i][0]===v.from)from=units[i];if(units[i][0]===v.to)to=units[i];}
    if(!from||!to)return H.err('Please choose units to convert between.');
    var base=v.value*from[3], converted=base/to[3];
    var rows=units.map(function(u){return [u[1]+' ('+u[2]+')',sf(base/u[3])+' '+u[2]];});
    return H.ok('Converted value',sf(converted)+' '+to[2],rows,"KB/MB/GB/TB are decimal (steps of 1,000). KiB/MiB/GiB/TiB are binary (steps of 1,024).");
  },
  "formula": "Decimal units step by 1,000 (KB, MB, GB, TB) and binary units step by 1,024 (KiB, MiB, GiB, TiB). 1 byte = 8 bits.",
  "explanation": "Storage sizes are confusing because manufacturers use decimal units while many operating systems report binary ones, so a 1 TB drive shows as about 931 GiB. This converter keeps KB (1,000 bytes) and KiB (1,024 bytes) clearly separate at every size.",
  "example": {
    "inputs": {
      "value": 1,
      "from": "gb",
      "to": "mb"
    },
    "text": "One decimal gigabyte is 1,000 decimal megabytes, and about 953.67 MiB in binary units.",
    "result": "1,000 MB"
  },
  "faqs": [
    [
      "What is the difference between KB and KiB?",
      "A KB is 1,000 bytes (decimal, used by drive makers). A KiB is 1,024 bytes (binary, used by many operating systems)."
    ],
    [
      "Why does my 1 TB drive show less space?",
      "The drive holds 1,000 GB in decimal units, which is about 931 GiB in the binary units your computer may display. Nothing is missing."
    ],
    [
      "How many bits are in a byte?",
      "Eight. Network speeds are often quoted in bits per second, while file sizes use bytes, so divide by 8 to compare."
    ]
  ],
  "related": [
    "time-converter",
    "speed-converter",
    "energy-converter"
  ],
  "tests": [
    {
      "inputs": {
        "value": 1,
        "from": "kib",
        "to": "byte"
      },
      "expect": "1,024 B"
    },
    {
      "inputs": {
        "value": 1,
        "from": "kb",
        "to": "byte"
      },
      "expect": "1,000 B"
    },
    {
      "inputs": {
        "value": 1,
        "from": "byte",
        "to": "bit"
      },
      "expect": "8 bit"
    },
    {
      "inputs": {
        "value": 2.5,
        "from": "gb",
        "to": "mb"
      },
      "expect": "2,500 MB"
    },
    {
      "inputs": {
        "value": -1,
        "from": "mb",
        "to": "kb"
      },
      "error": true
    }
  ]
},
{
  "slug": "pressure-converter",
  "name": "Pressure Converter",
  "cat": "H",
  "short": "Convert between Pa, kPa, bar, atmospheres, psi and mmHg accurately.",
  "keywords": "pressure converter, psi to bar, bar to psi, kpa to psi, atm to kpa",
  "inputs": [
    {
      "id": "value",
      "label": "Value",
      "type": "number",
      "default": 1,
      "step": "any"
    },
    {
      "id": "from",
      "label": "From",
      "type": "select",
      "default": "atm",
      "options": [
        [
          "pa",
          "Pascal (Pa)"
        ],
        [
          "kpa",
          "Kilopascal (kPa)"
        ],
        [
          "bar",
          "Bar (bar)"
        ],
        [
          "atm",
          "Standard atmosphere (atm)"
        ],
        [
          "psi",
          "Pounds per square inch (psi)"
        ],
        [
          "mmhg",
          "Millimetre of mercury (mmHg)"
        ]
      ]
    },
    {
      "id": "to",
      "label": "To",
      "type": "select",
      "default": "kpa",
      "options": [
        [
          "pa",
          "Pascal (Pa)"
        ],
        [
          "kpa",
          "Kilopascal (kPa)"
        ],
        [
          "bar",
          "Bar (bar)"
        ],
        [
          "atm",
          "Standard atmosphere (atm)"
        ],
        [
          "psi",
          "Pounds per square inch (psi)"
        ],
        [
          "mmhg",
          "Millimetre of mercury (mmHg)"
        ]
      ]
    }
  ],
  "compute": function(v){
    function sf(n){var a=Math.abs(n);if(a===0)return '0';if(a>=1000)return H.fmt(n,2);if(a>=0.1)return H.fmt(n,5);if(a>=0.01)return H.fmt(n,6);var d=Math.min(12,Math.ceil(-Math.log10(a))+4);return H.fmt(n,d);}
    if(!H.isNum(v.value))return H.err('Please enter a value to convert.');
    if(v.value<0)return H.err('Pressure cannot be negative.');
    var units=[["pa", "Pascal", "Pa", 1], ["kpa", "Kilopascal", "kPa", 1000], ["bar", "Bar", "bar", 100000], ["atm", "Standard atmosphere", "atm", 101325], ["psi", "Pounds per square inch", "psi", 6894.757293168361], ["mmhg", "Millimetre of mercury", "mmHg", 133.322387415]];
    var from=null,to=null,i;
    for(i=0;i<units.length;i++){if(units[i][0]===v.from)from=units[i];if(units[i][0]===v.to)to=units[i];}
    if(!from||!to)return H.err('Please choose units to convert between.');
    var base=v.value*from[3], converted=base/to[3];
    var rows=units.map(function(u){return [u[1]+' ('+u[2]+')',sf(base/u[3])+' '+u[2]];});
    return H.ok('Converted value',sf(converted)+' '+to[2],rows,'');
  },
  "formula": "All units convert through pascals: 1 bar = 100,000 Pa, 1 atm = 101,325 Pa exactly, 1 psi ≈ 6,894.757 Pa.",
  "explanation": "Tyre pressures, weather maps and engineering specs mix bar, psi, kilopascals and atmospheres. This converter uses the exact standard atmosphere definition and shows your pressure in every common unit at once.",
  "example": {
    "inputs": {
      "value": 1,
      "from": "atm",
      "to": "kpa"
    },
    "text": "One standard atmosphere is exactly 101,325 Pa, which is 101.325 kPa.",
    "result": "101.325 kPa"
  },
  "faqs": [
    [
      "How many psi are in 1 bar?",
      "About 14.5038 psi. Car tyres around 2.2 bar are therefore about 32 psi."
    ],
    [
      "Is a bar the same as an atmosphere?",
      "Close but not equal. One atmosphere is 1.01325 bar."
    ],
    [
      "Where is mmHg still used?",
      "Mainly in medicine for blood pressure, where 120/80 mmHg is a familiar reading."
    ]
  ],
  "related": [
    "temperature-converter",
    "energy-converter",
    "weight-converter"
  ],
  "tests": [
    {
      "inputs": {
        "value": 1,
        "from": "atm",
        "to": "pa"
      },
      "expect": "101,325 Pa"
    },
    {
      "inputs": {
        "value": 1,
        "from": "bar",
        "to": "kpa"
      },
      "expect": "100 kPa"
    },
    {
      "inputs": {
        "value": 1,
        "from": "psi",
        "to": "kpa"
      },
      "expect": "6.89476 kPa"
    },
    {
      "inputs": {
        "value": 0,
        "from": "bar",
        "to": "psi"
      },
      "expect": "0 psi"
    },
    {
      "inputs": {
        "value": -1,
        "from": "bar",
        "to": "kpa"
      },
      "error": true
    }
  ]
},
{
  "slug": "energy-converter",
  "name": "Energy Converter",
  "cat": "H",
  "short": "Convert between joules, kJ, calories, kcal, Wh, kWh and BTU instantly.",
  "keywords": "energy converter, kwh to joules, calories to kilojoules, btu to kwh, wh to joules",
  "inputs": [
    {
      "id": "value",
      "label": "Value",
      "type": "number",
      "default": 1,
      "step": "any"
    },
    {
      "id": "from",
      "label": "From",
      "type": "select",
      "default": "kwh",
      "options": [
        [
          "j",
          "Joule (J)"
        ],
        [
          "kj",
          "Kilojoule (kJ)"
        ],
        [
          "cal",
          "Calorie (cal)"
        ],
        [
          "kcal",
          "Kilocalorie (food Calorie) (kcal)"
        ],
        [
          "wh",
          "Watt-hour (Wh)"
        ],
        [
          "kwh",
          "Kilowatt-hour (kWh)"
        ],
        [
          "btu",
          "British thermal unit (BTU)"
        ]
      ]
    },
    {
      "id": "to",
      "label": "To",
      "type": "select",
      "default": "j",
      "options": [
        [
          "j",
          "Joule (J)"
        ],
        [
          "kj",
          "Kilojoule (kJ)"
        ],
        [
          "cal",
          "Calorie (cal)"
        ],
        [
          "kcal",
          "Kilocalorie (food Calorie) (kcal)"
        ],
        [
          "wh",
          "Watt-hour (Wh)"
        ],
        [
          "kwh",
          "Kilowatt-hour (kWh)"
        ],
        [
          "btu",
          "British thermal unit (BTU)"
        ]
      ]
    }
  ],
  "compute": function(v){
    function sf(n){var a=Math.abs(n);if(a===0)return '0';if(a>=1000)return H.fmt(n,2);if(a>=0.1)return H.fmt(n,5);if(a>=0.01)return H.fmt(n,6);var d=Math.min(12,Math.ceil(-Math.log10(a))+4);return H.fmt(n,d);}
    if(!H.isNum(v.value))return H.err('Please enter a value to convert.');
    if(v.value<0)return H.err('Energy cannot be negative.');
    var units=[["j", "Joule", "J", 1], ["kj", "Kilojoule", "kJ", 1000], ["cal", "Calorie", "cal", 4.184], ["kcal", "Kilocalorie (food Calorie)", "kcal", 4184], ["wh", "Watt-hour", "Wh", 3600], ["kwh", "Kilowatt-hour", "kWh", 3600000], ["btu", "British thermal unit", "BTU", 1055.05585262]];
    var from=null,to=null,i;
    for(i=0;i<units.length;i++){if(units[i][0]===v.from)from=units[i];if(units[i][0]===v.to)to=units[i];}
    if(!from||!to)return H.err('Please choose units to convert between.');
    var base=v.value*from[3], converted=base/to[3];
    var rows=units.map(function(u){return [u[1]+' ('+u[2]+')',sf(base/u[3])+' '+u[2]];});
    return H.ok('Converted value',sf(converted)+' '+to[2],rows,'');
  },
  "formula": "All units convert through joules: 1 cal = 4.184 J exactly, 1 Wh = 3,600 J, 1 kWh = 3,600,000 J, 1 BTU ≈ 1,055.06 J.",
  "explanation": "Energy appears as food calories, electricity kilowatt-hours and heating BTU, which makes comparisons hard. This converter translates between them all with standard definitions, so you can see what a kWh means in joules or calories.",
  "example": {
    "inputs": {
      "value": 1,
      "from": "kwh",
      "to": "j"
    },
    "text": "One kilowatt-hour is 1,000 watts for 3,600 seconds, which is 3,600,000 joules.",
    "result": "3,600,000 J"
  },
  "faqs": [
    [
      "Is a food Calorie the same as a calorie?",
      "A food Calorie (capital C) is a kilocalorie, 1,000 small calories. Nutrition labels use kcal."
    ],
    [
      "How many BTU are in a kilowatt-hour?",
      "About 3,412 BTU, which is why heaters are often rated in both units."
    ],
    [
      "How much energy is 1 Wh?",
      "3,600 joules: one watt sustained for one hour."
    ]
  ],
  "related": [
    "pressure-converter",
    "temperature-converter",
    "data-storage-converter"
  ],
  "tests": [
    {
      "inputs": {
        "value": 1,
        "from": "kwh",
        "to": "j"
      },
      "expect": "3,600,000 J"
    },
    {
      "inputs": {
        "value": 1,
        "from": "kcal",
        "to": "cal"
      },
      "expect": "1,000 cal"
    },
    {
      "inputs": {
        "value": 1,
        "from": "kwh",
        "to": "wh"
      },
      "expect": "1,000 Wh"
    },
    {
      "inputs": {
        "value": 100,
        "from": "cal",
        "to": "j"
      },
      "expect": "418.4 J"
    },
    {
      "inputs": {
        "value": -1,
        "from": "j",
        "to": "kj"
      },
      "error": true
    }
  ]
}
]);

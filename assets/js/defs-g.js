/* Construction & Home definitions */

var H = window.H;
window.CALC_DEFS = (window.CALC_DEFS || []).concat([
{
  slug:'concrete-calculator', name:'Concrete Calculator', cat:'G',
  short:'Work out concrete volume for slabs and footings, plus approximate 25 kg bags needed.',
  keywords:'concrete calculator, concrete volume, slab calculator, bags of concrete',
  inputs:[
    {id:'length',label:'Length',type:'number',default:5,step:'any',unit:'m'},
    {id:'width',label:'Width',type:'number',default:4,step:'any',unit:'m'},
    {id:'thickness',label:'Thickness',type:'number',default:10,step:'any',unit:'cm'},
    {id:'quantity',label:'Quantity (identical slabs)',type:'number',default:1,step:'1'}
  ],
  compute:function(v){
    if(!H.isNum(v.length)||!H.isNum(v.width)||!H.isNum(v.thickness)||!H.isNum(v.quantity))return H.err('Please enter numbers for length, width, thickness and quantity.');
    if(v.length<=0||v.width<=0||v.thickness<=0)return H.err('Length, width and thickness must all be greater than zero.');
    if(v.quantity<1||Math.round(v.quantity)!==v.quantity)return H.err('Quantity must be a whole number of 1 or more.');
    var area=v.length*v.width, volEach=area*(v.thickness/100), vol=volEach*v.quantity;
    var bags=Math.ceil(vol/0.011);
    return H.ok('Concrete volume needed',H.fmt(vol)+' m³',[
      ['Area of each slab',H.fmt(area)+' m²'],
      ['Volume per slab',H.fmt(volEach)+' m³'],
      ['Total volume in cubic feet',H.fmt(vol*35.3146667)+' ft³'],
      ['Approx. 25 kg bags (at ~0.011 m³ per bag)',H.fmt(bags,0)+' bags']
    ],'Bag count is approximate: yield varies by mix and brand. Add extra for spillage and uneven ground.');
  },
  formula:'Volume (m³) = length (m) × width (m) × thickness (m). Thickness in cm is divided by 100. Bags ≈ volume ÷ 0.011 m³ per 25 kg bag.',
  explanation:'Use this for patios, paths, shed bases and other flat slabs. Measure the finished length, width and depth, then multiply by the number of identical slabs. Ordering a little extra is wise because sub-bases are rarely perfectly level.',
  example:{inputs:{length:5,width:4,thickness:10,quantity:1},text:'A 5 m × 4 m slab, 10 cm (0.1 m) thick: 5 × 4 × 0.1 = 2 m³ of concrete.',result:'2 m³'},
  faqs:[
    ['How many 25 kg bags make 1 m³ of concrete?','At roughly 0.011 m³ per bag, about 91 bags. Actual yield depends on the product, so check the bag label.'],
    ['Should I order extra concrete?','Yes, most people add 5-10% for spillage, over-digging and uneven ground, especially on larger pours.'],
    ['Can I use this for footings?','Yes, if the footing is roughly rectangular. For L-shaped or stepped footings, split them into rectangles and add the volumes together.']
  ],
  related:['cement-calculator','volume-calculator','wall-area-calculator'],
  tests:[
    {inputs:{length:5,width:4,thickness:10,quantity:1},expect:'2 m³'},
    {inputs:{length:2.5,width:2,thickness:8,quantity:1},expect:'0.4 m³'},
    {inputs:{length:5,width:4,thickness:10,quantity:3},expect:'6 m³'},
    {inputs:{length:1,width:1,thickness:10,quantity:1},expect:'0.1 m³'},
    {inputs:{length:0,width:4,thickness:10,quantity:1},error:true}
  ]
},
{
  slug:'cement-calculator', name:'Cement Calculator', cat:'G',
  short:'Estimate cement bags, sand and aggregate for a concrete volume and mix ratio.',
  keywords:'cement calculator, cement bags, concrete mix ratio, sand aggregate quantity',
  inputs:[
    {id:'volume',label:'Concrete volume',type:'number',default:1,step:'any',unit:'m³'},
    {id:'mix',label:'Mix ratio (cement : sand : aggregate)',type:'select',default:'1:2:4',
      options:[['1:2:4','1 : 2 : 4 (general purpose)'],['1:1.5:3','1 : 1.5 : 3 (stronger)'],['1:3:6','1 : 3 : 6 (leaner)']]}
  ],
  compute:function(v){
    if(!H.isNum(v.volume))return H.err('Please enter the concrete volume in cubic metres.');
    if(v.volume<=0)return H.err('Concrete volume must be greater than zero.');
    var parts=String(v.mix).split(':').map(Number);
    if(parts.length!==3||parts.some(function(p){return !H.isNum(p)||p<=0;}))return H.err('Please choose a valid mix ratio.');
    var sum=parts[0]+parts[1]+parts[2], dry=v.volume*1.54;
    var cementVol=dry*parts[0]/sum, sandVol=dry*parts[1]/sum, aggVol=dry*parts[2]/sum;
    var cementKg=cementVol*1440, bags=cementKg/50;
    return H.ok('Cement needed',H.fmt(bags)+' bags (50 kg)',[
      ['Cement weight',H.fmt(cementKg)+' kg'],
      ['Bags to buy (rounded up)',H.fmt(Math.ceil(bags),0)+' bags'],
      ['Sand needed',H.fmt(sandVol)+' m³'],
      ['Aggregate needed',H.fmt(aggVol)+' m³'],
      ['Dry volume (wet × 1.54)',H.fmt(dry)+' m³']
    ],'This is an estimate using a 1.54 dry-volume factor and 1,440 kg/m³ cement density. Site conditions and wastage vary.');
  },
  formula:'Dry volume = wet volume × 1.54. Cement volume = dry volume × cement part ÷ total parts. Cement kg = cement volume × 1,440. Bags = kg ÷ 50.',
  explanation:'Concrete shrinks as water and air leave the mix, so dry materials take up about 54% more space than the finished concrete. This calculator splits that dry volume by your chosen ratio to estimate cement, sand and aggregate for ordering.',
  example:{inputs:{volume:1,mix:'1:2:4'},text:'For 1 m³ at 1:2:4, dry volume is 1.54 m³. Cement is 1.54 × 1/7 = 0.22 m³ × 1,440 = 316.8 kg, which is 6.34 bags of 50 kg.',result:'6.34 bags'},
  faqs:[
    ['Why multiply by 1.54?','Loose dry ingredients contain air gaps. When mixed with water they compact, so you need roughly 1.54 m³ of dry material for 1 m³ of finished concrete.'],
    ['Which mix ratio should I choose?','1:2:4 is a common general-purpose mix. 1:1.5:3 is stronger for structural work, while 1:3:6 suits lean blinding or mass fill. Follow local building guidance for structural concrete.'],
    ['Does this include wastage?','No. Add 5-10% extra material for spillage, especially for cement which is awkward to run short of mid-pour.']
  ],
  related:['concrete-calculator','brick-calculator','volume-calculator'],
  tests:[
    {inputs:{volume:1,mix:'1:2:4'},expect:'6.34 bags'},
    {inputs:{volume:1,mix:'1:1.5:3'},expect:'8.06 bags'},
    {inputs:{volume:2,mix:'1:2:4'},expect:'12.67 bags'},
    {inputs:{volume:1,mix:'1:3:6'},expect:'4.44 bags'},
    {inputs:{volume:0,mix:'1:2:4'},error:true}
  ]
},
{
  slug:'brick-calculator', name:'Brick Calculator', cat:'G',
  short:'Calculate how many bricks a wall needs, including mortar joints and waste allowance.',
  keywords:'brick calculator, bricks per wall, how many bricks, brick wall quantity',
  inputs:[
    {id:'length',label:'Wall length',type:'number',default:5,step:'any',unit:'m'},
    {id:'height',label:'Wall height',type:'number',default:2.5,step:'any',unit:'m'},
    {id:'brickSize',label:'Brick size (length × height)',type:'select',default:'215x65',
      options:[['215x65','Standard 215 × 65 mm'],['190x90','190 × 90 mm'],['230x75','230 × 75 mm']]},
    {id:'mortar',label:'Mortar joint thickness',type:'number',default:10,step:'any',unit:'mm'},
    {id:'waste',label:'Waste allowance',type:'number',default:10,step:'any',unit:'%'}
  ],
  compute:function(v){
    if(!H.isNum(v.length)||!H.isNum(v.height)||!H.isNum(v.mortar)||!H.isNum(v.waste))return H.err('Please enter numbers for wall size, mortar and waste.');
    if(v.length<=0||v.height<=0)return H.err('Wall length and height must be greater than zero.');
    if(v.mortar<0)return H.err('Mortar joint thickness cannot be negative.');
    if(v.waste<0||v.waste>100)return H.err('Waste allowance must be between 0% and 100%.');
    var dims=String(v.brickSize).split('x').map(Number);
    if(dims.length!==2||dims.some(function(d){return !H.isNum(d)||d<=0;}))return H.err('Please choose a valid brick size.');
    var wallArea=v.length*v.height;
    var brickFace=((dims[0]+v.mortar)/1000)*((dims[1]+v.mortar)/1000);
    var exact=wallArea/brickFace, withWaste=exact*(1+v.waste/100);
    return H.ok('Bricks needed (incl. waste)',H.fmt(Math.ceil(withWaste),0)+' bricks',[
      ['Wall area',H.fmt(wallArea)+' m²'],
      ['Bricks before waste',H.fmt(Math.ceil(exact),0)+' bricks'],
      ['Bricks per m²',H.fmt(1/brickFace)+' bricks'],
      ['Waste allowance added',H.fmt(Math.ceil(withWaste)-Math.ceil(exact),0)+' bricks']
    ],'For a single-skin wall. Double the result for a double-skin (two-leaf) wall, and subtract large door or window openings.');
  },
  formula:'Bricks = wall area ÷ ((brick length + mortar) × (brick height + mortar)), then add waste %. Standard brick: (0.225 m × 0.075 m) per brick including a 10 mm joint.',
  explanation:'Each brick effectively occupies its face size plus one mortar joint, which is why a standard 215 × 65 mm brick covers about 60 bricks per square metre. Adding a waste allowance covers cuts, breakages and the odd damaged brick in a pack.',
  example:{inputs:{length:5,height:2.5,brickSize:'215x65',mortar:10,waste:10},text:'A 5 m × 2.5 m wall is 12.5 m². At 0.225 × 0.075 m per brick that is about 741 bricks, plus 10% waste gives 815 bricks.',result:'815 bricks'},
  faqs:[
    ['How many standard bricks are in 1 m² of wall?','About 60 bricks per square metre for a single skin with 10 mm mortar joints.'],
    ['How much waste should I allow?','Around 5-10% is typical, more for walls with many cuts, corners or openings.'],
    ['Does this work for blockwork?','Only if you pick a size close to your block. Blocks are much larger, so the count would be far lower than with bricks.']
  ],
  related:['cement-calculator','wall-area-calculator','concrete-calculator'],
  tests:[
    {inputs:{length:5,height:2.5,brickSize:'215x65',mortar:10,waste:10},expect:'815 bricks'},
    {inputs:{length:5,height:2.5,brickSize:'215x65',mortar:10,waste:0},expect:'741 bricks'},
    {inputs:{length:1,height:1,brickSize:'215x65',mortar:10,waste:0},expect:'60 bricks'},
    {inputs:{length:2.5,height:2,brickSize:'215x65',mortar:10,waste:0},expect:'297 bricks'},
    {inputs:{length:0,height:2.5,brickSize:'215x65',mortar:10,waste:10},error:true}
  ]
},
{
  slug:'tile-calculator', name:'Tile Calculator', cat:'G',
  short:'Find how many floor or wall tiles and boxes you need, including cutting waste.',
  keywords:'tile calculator, tiles needed, tile boxes, floor tiles quantity',
  inputs:[
    {id:'floorLength',label:'Area length',type:'number',default:4,step:'any',unit:'m'},
    {id:'floorWidth',label:'Area width',type:'number',default:3,step:'any',unit:'m'},
    {id:'tileLength',label:'Tile length',type:'number',default:60,step:'any',unit:'cm'},
    {id:'tileWidth',label:'Tile width',type:'number',default:60,step:'any',unit:'cm'},
    {id:'waste',label:'Waste allowance',type:'number',default:10,step:'any',unit:'%'},
    {id:'tilesPerBox',label:'Tiles per box',type:'number',default:10,step:'1'}
  ],
  compute:function(v){
    if(!H.isNum(v.floorLength)||!H.isNum(v.floorWidth)||!H.isNum(v.tileLength)||!H.isNum(v.tileWidth)||!H.isNum(v.waste)||!H.isNum(v.tilesPerBox))return H.err('Please enter numbers for the area, tile size, waste and tiles per box.');
    if(v.floorLength<=0||v.floorWidth<=0||v.tileLength<=0||v.tileWidth<=0)return H.err('Area and tile dimensions must all be greater than zero.');
    if(v.waste<0||v.waste>100)return H.err('Waste allowance must be between 0% and 100%.');
    if(v.tilesPerBox<1||Math.round(v.tilesPerBox)!==v.tilesPerBox)return H.err('Tiles per box must be a whole number of 1 or more.');
    var area=v.floorLength*v.floorWidth, tileArea=(v.tileLength/100)*(v.tileWidth/100);
    var exact=area/tileArea, needed=Math.ceil(exact*(1+v.waste/100));
    var boxes=Math.ceil(needed/v.tilesPerBox);
    return H.ok('Tiles needed (incl. waste)',H.fmt(needed,0)+' tiles',[
      ['Area to tile',H.fmt(area)+' m²'],
      ['Area per tile',H.fmt(tileArea)+' m²'],
      ['Tiles before waste',H.fmt(Math.ceil(exact),0)+' tiles'],
      ['Boxes to buy',H.fmt(boxes,0)+' boxes'],
      ['Coverage of boxes bought',H.fmt(boxes*v.tilesPerBox*tileArea)+' m²']
    ],'Diagonal layouts and rooms with many corners usually need 15% waste instead of 10%.');
  },
  formula:'Tiles = (floor length × floor width) ÷ (tile length × tile width), increased by the waste %, then rounded up. Boxes = tiles ÷ tiles per box, rounded up.',
  explanation:'Tiling always involves cuts at edges and around obstacles, so the raw area division is never quite enough. This calculator adds your waste percentage before rounding up to whole tiles and whole boxes, which is how tiles are actually sold.',
  example:{inputs:{floorLength:4,floorWidth:3,tileLength:60,tileWidth:60,waste:10,tilesPerBox:10},text:'A 4 m × 3 m floor is 12 m². Each 60 × 60 cm tile covers 0.36 m², so 33.3 tiles plus 10% waste rounds up to 37 tiles, or 4 boxes of 10.',result:'37 tiles'},
  faqs:[
    ['How much tile waste should I allow?','10% for a straight layout in a rectangular room, around 15% for diagonal patterns or awkward shapes.'],
    ['Should I keep spare tiles?','Yes. Keeping a few spares from the same batch helps if a tile cracks later, since colours vary between batches.'],
    ['Does grout gap size matter?','Only slightly. Wide grout joints reduce the tile count a little, which the waste allowance normally covers.']
  ],
  related:['flooring-calculator','room-area-calculator','paint-calculator'],
  tests:[
    {inputs:{floorLength:4,floorWidth:3,tileLength:60,tileWidth:60,waste:10,tilesPerBox:10},expect:'37 tiles'},
    {inputs:{floorLength:4,floorWidth:3,tileLength:60,tileWidth:60,waste:0,tilesPerBox:10},expect:'34 tiles'},
    {inputs:{floorLength:1,floorWidth:1,tileLength:50,tileWidth:50,waste:0,tilesPerBox:10},expect:'4 tiles'},
    {inputs:{floorLength:2.5,floorWidth:2,tileLength:50,tileWidth:50,waste:10,tilesPerBox:5},expect:'22 tiles'},
    {inputs:{floorLength:4,floorWidth:3,tileLength:0,tileWidth:60,waste:10,tilesPerBox:10},error:true}
  ]
},
{
  slug:'flooring-calculator', name:'Flooring Calculator', cat:'G',
  short:'Calculate flooring area, packs needed and estimated cost for a room.',
  keywords:'flooring calculator, laminate packs, flooring area, cost of flooring',
  inputs:[
    {id:'length',label:'Room length',type:'number',default:5,step:'any',unit:'m'},
    {id:'width',label:'Room width',type:'number',default:4,step:'any',unit:'m'},
    {id:'packCoverage',label:'Coverage per pack',type:'number',default:2.5,step:'any',unit:'m²'},
    {id:'waste',label:'Waste allowance',type:'number',default:10,step:'any',unit:'%'},
    {id:'pricePerPack',label:'Price per pack (optional)',type:'number',default:45,step:'any',unit:'$',required:false}
  ],
  compute:function(v){
    if(!H.isNum(v.length)||!H.isNum(v.width)||!H.isNum(v.packCoverage)||!H.isNum(v.waste))return H.err('Please enter numbers for room size, pack coverage and waste.');
    if(v.length<=0||v.width<=0)return H.err('Room length and width must be greater than zero.');
    if(v.packCoverage<=0)return H.err('Pack coverage must be greater than zero.');
    if(v.waste<0||v.waste>100)return H.err('Waste allowance must be between 0% and 100%.');
    var price=H.isNum(v.pricePerPack)?v.pricePerPack:0;
    if(price<0)return H.err('Price per pack cannot be negative.');
    var area=v.length*v.width, areaWaste=area*(1+v.waste/100);
    var packsExact=areaWaste/v.packCoverage, packs=Math.ceil(packsExact);
    return H.ok('Packs needed',H.fmt(packs,0)+' packs',[
      ['Room area',H.fmt(area)+' m²'],
      ['Area including waste',H.fmt(areaWaste)+' m²'],
      ['Exact packs before rounding',H.fmt(packsExact)+' packs'],
      ['Total coverage bought',H.fmt(packs*v.packCoverage)+' m²'],
      ['Estimated flooring cost',price>0?H.money(packs*price):'—']
    ],'Cost covers flooring packs only, not underlay, trim or fitting. Leave price at 0 to skip the cost.');
  },
  formula:'Area = length × width. Packs = area × (1 + waste %) ÷ coverage per pack, rounded up. Cost = packs × price per pack.',
  explanation:'Laminate, vinyl plank and engineered wood are sold by the pack, each covering a stated area. This calculator adds cutting waste to your room area, then rounds up to whole packs so you do not run short part-way across the room.',
  example:{inputs:{length:5,width:4,packCoverage:2.5,waste:10,pricePerPack:45},text:'A 5 m × 4 m room is 20 m². With 10% waste that is 22 m², divided by 2.5 m² per pack gives 8.8, so 9 packs at $45 cost $405.',result:'9 packs'},
  faqs:[
    ['How much flooring waste should I allow?','Around 10% for rectangular rooms, and 15% for diagonal layouts or rooms with alcoves and doorways.'],
    ['What about underlay?','Underlay is usually sold by the roll. Order the same area as the room plus a small overlap allowance.'],
    ['Can I return unopened packs?','Many retailers accept returns of unopened packs, so buying one extra pack is low risk. Check the store policy first.']
  ],
  related:['tile-calculator','room-area-calculator','paint-calculator'],
  tests:[
    {inputs:{length:5,width:4,packCoverage:2.5,waste:10,pricePerPack:45},expect:'9 packs'},
    {inputs:{length:5,width:4,packCoverage:2.5,waste:0,pricePerPack:45},expect:'8 packs'},
    {inputs:{length:3.5,width:3,packCoverage:2,waste:0,pricePerPack:0},expect:'6 packs'},
    {inputs:{length:5,width:4,packCoverage:2.5,waste:10,pricePerPack:45},expect:'$405.00'},
    {inputs:{length:5,width:4,packCoverage:0,waste:10,pricePerPack:45},error:true}
  ]
},
{
  slug:'paint-calculator', name:'Paint Calculator', cat:'G',
  short:'Estimate litres of paint for walls, allowing for coats and doors or windows.',
  keywords:'paint calculator, litres of paint, paint coverage, how much paint',
  inputs:[
    {id:'length',label:'Total wall length',type:'number',default:5,step:'any',unit:'m',help:'Add up the lengths of all walls to paint'},
    {id:'height',label:'Wall height',type:'number',default:2.5,step:'any',unit:'m'},
    {id:'coats',label:'Number of coats',type:'number',default:2,step:'1'},
    {id:'coverage',label:'Coverage per litre',type:'number',default:10,step:'any',unit:'m²/L'},
    {id:'deduction',label:'Doors/windows area to deduct',type:'number',default:2,step:'any',unit:'m²'}
  ],
  compute:function(v){
    if(!H.isNum(v.length)||!H.isNum(v.height)||!H.isNum(v.coats)||!H.isNum(v.coverage)||!H.isNum(v.deduction))return H.err('Please enter numbers for wall size, coats, coverage and deduction.');
    if(v.length<=0||v.height<=0)return H.err('Wall length and height must be greater than zero.');
    if(v.coats<1||Math.round(v.coats)!==v.coats)return H.err('Number of coats must be a whole number of 1 or more.');
    if(v.coverage<=0)return H.err('Coverage per litre must be greater than zero.');
    if(v.deduction<0)return H.err('Deduction area cannot be negative.');
    var gross=v.length*v.height, net=gross-v.deduction;
    if(net<=0)return H.err('The deduction is as large as the wall area. Check your measurements.');
    var litres=net*v.coats/v.coverage;
    return H.ok('Paint needed',H.fmt(litres)+' litres',[
      ['Gross wall area',H.fmt(gross)+' m²'],
      ['Net area after doors/windows',H.fmt(net)+' m²'],
      ['Total area over all coats',H.fmt(net*v.coats)+' m²'],
      ['Paint per coat',H.fmt(net/v.coverage)+' litres']
    ],'Coverage varies with surface texture and colour change. Bare plaster or a dark-to-light change may need a primer or extra coat.');
  },
  formula:'Litres = (wall length × height − doors/windows area) × coats ÷ coverage (m² per litre).',
  explanation:'Paint tins state a coverage rate, often around 10 m² per litre for emulsion on smooth walls. This calculator works out your net wall area after openings, multiplies by the number of coats, and divides by that coverage rate.',
  example:{inputs:{length:5,height:2.5,coats:2,coverage:10,deduction:2},text:'A 5 m × 2.5 m wall is 12.5 m², minus 2 m² of openings gives 10.5 m². Two coats at 10 m²/L needs 10.5 × 2 ÷ 10 = 2.1 litres.',result:'2.1 litres'},
  faqs:[
    ['How many coats do I need?','Two coats is standard for most emulsion paints. One may do for a same-colour refresh, while strong colour changes can need three.'],
    ['What coverage rate should I use?','Check the tin. Many wall paints cover 10-14 m² per litre on smooth, previously painted walls, and less on rough or absorbent surfaces.'],
    ['Should I deduct skirting boards and sockets?','They are small enough to ignore. Deducting doors and large windows is enough for a sensible estimate.']
  ],
  related:['wall-area-calculator','room-area-calculator','flooring-calculator'],
  tests:[
    {inputs:{length:5,height:2.5,coats:2,coverage:10,deduction:2},expect:'2.1 litres'},
    {inputs:{length:5,height:2.5,coats:1,coverage:10,deduction:0},expect:'1.25 litres'},
    {inputs:{length:10,height:2.5,coats:2,coverage:12.5,deduction:5},expect:'3.2 litres'},
    {inputs:{length:4,height:2.5,coats:2,coverage:10,deduction:10},error:true},
    {inputs:{length:5,height:2.5,coats:2,coverage:0,deduction:2},error:true}
  ]
},
{
  slug:'wall-area-calculator', name:'Wall Area Calculator', cat:'G',
  short:'Work out gross and net wall area after subtracting doors and windows.',
  keywords:'wall area calculator, net wall area, wall square metres, openings deduction',
  inputs:[
    {id:'length',label:'Wall length',type:'number',default:5,step:'any',unit:'m'},
    {id:'height',label:'Wall height',type:'number',default:2.5,step:'any',unit:'m'},
    {id:'openings',label:'Number of openings',type:'number',default:2,step:'1'},
    {id:'openingArea',label:'Area of each opening',type:'number',default:1.5,step:'any',unit:'m²'}
  ],
  compute:function(v){
    if(!H.isNum(v.length)||!H.isNum(v.height)||!H.isNum(v.openings)||!H.isNum(v.openingArea))return H.err('Please enter numbers for wall size and openings.');
    if(v.length<=0||v.height<=0)return H.err('Wall length and height must be greater than zero.');
    if(v.openings<0||Math.round(v.openings)!==v.openings)return H.err('Number of openings must be a whole number of 0 or more.');
    if(v.openingArea<0)return H.err('Opening area cannot be negative.');
    var gross=v.length*v.height, deduction=v.openings*v.openingArea, net=gross-deduction;
    if(net<0)return H.err('The openings are larger than the wall. Check your measurements.');
    return H.ok('Net wall area',H.fmt(net)+' m²',[
      ['Gross wall area',H.fmt(gross)+' m²'],
      ['Total openings deducted',H.fmt(deduction)+' m²'],
      ['Net area in square feet',H.fmt(net*10.7639104)+' ft²']
    ],'If openings differ in size, add their areas together and enter that total as one opening.');
  },
  formula:'Gross area = length × height. Net area = gross area − (number of openings × area of each opening).',
  explanation:'Paint, wallpaper, plaster and cladding are all ordered by area, but doors and windows should not be counted. This calculator gives both the gross wall area and the net area after openings, in square metres and square feet.',
  example:{inputs:{length:5,height:2.5,openings:2,openingArea:1.5},text:'A 5 m × 2.5 m wall is 12.5 m². Two openings of 1.5 m² each remove 3 m², leaving a net area of 9.5 m².',result:'9.5 m²'},
  faqs:[
    ['What is a typical door area?','A standard internal door is about 0.8 m × 2 m, roughly 1.6 m². A typical window might be 1-2 m².'],
    ['Should I deduct openings for wallpaper?','Yes for large openings, but keep a waste allowance for pattern matching and trimming.'],
    ['Can I add several walls together?','Yes. Add the wall lengths together if they share the same height, or calculate each wall and add the net areas.']
  ],
  related:['paint-calculator','room-area-calculator','brick-calculator'],
  tests:[
    {inputs:{length:5,height:2.5,openings:2,openingArea:1.5},expect:'9.5 m²'},
    {inputs:{length:5,height:2.5,openings:0,openingArea:1.5},expect:'12.5 m²'},
    {inputs:{length:3.5,height:2.4,openings:1,openingArea:1.4},expect:'7 m²'},
    {inputs:{length:4,height:2.5,openings:2,openingArea:6},error:true},
    {inputs:{length:-5,height:2.5,openings:2,openingArea:1.5},error:true}
  ]
},
{
  slug:'room-area-calculator', name:'Room Area Calculator', cat:'G',
  short:'Calculate room floor area and perimeter in metres or feet, with conversions.',
  keywords:'room area calculator, floor area, square metres room, room perimeter',
  inputs:[
    {id:'length',label:'Room length',type:'number',default:5,step:'any'},
    {id:'width',label:'Room width',type:'number',default:4,step:'any'},
    {id:'unit',label:'Unit',type:'select',default:'m',options:[['m','Metres (m)'],['ft','Feet (ft)']]}
  ],
  compute:function(v){
    if(!H.isNum(v.length)||!H.isNum(v.width))return H.err('Please enter numbers for room length and width.');
    if(v.length<=0||v.width<=0)return H.err('Room length and width must be greater than zero.');
    var area=v.length*v.width, perim=2*(v.length+v.width);
    var areaM2=v.unit==='ft'?area*0.09290304:area;
    var areaFt2=v.unit==='ft'?area:area/0.09290304;
    var perimM=v.unit==='ft'?perim*0.3048:perim;
    return H.ok('Room area',H.fmt(area)+' '+(v.unit==='ft'?'ft²':'m²'),[
      ['Perimeter',H.fmt(perim)+' '+v.unit],
      ['Area in square metres',H.fmt(areaM2)+' m²'],
      ['Area in square feet',H.fmt(areaFt2)+' ft²'],
      ['Perimeter in metres',H.fmt(perimM)+' m']
    ],'For L-shaped rooms, split the floor into rectangles, calculate each, and add the areas together.');
  },
  formula:'Area = length × width. Perimeter = 2 × (length + width). 1 ft² = 0.09290304 m² exactly.',
  explanation:'Floor area decides how much flooring, carpet or underfloor heating a room needs, while perimeter helps with skirting boards and edging strips. Enter measurements in metres or feet and get both area and perimeter with conversions.',
  example:{inputs:{length:5,width:4,unit:'m'},text:'A 5 m × 4 m room has an area of 20 m² and a perimeter of 2 × (5 + 4) = 18 m.',result:'20 m²'},
  faqs:[
    ['How do I measure an L-shaped room?','Divide it into two rectangles, work out each area, and add them. The perimeter is best measured by walking a tape around the walls.'],
    ['Does area include built-in cupboards?','For flooring, measure only the floor you will cover. For room size listings, conventions vary, so check what is expected.'],
    ['How many square feet are in a square metre?','About 10.76 ft². This calculator uses the exact factor from 1 ft = 0.3048 m.']
  ],
  related:['flooring-calculator','tile-calculator','wall-area-calculator'],
  tests:[
    {inputs:{length:5,width:4,unit:'m'},expect:'20 m²'},
    {inputs:{length:10,width:12,unit:'ft'},expect:'120 ft²'},
    {inputs:{length:2.5,width:2,unit:'m'},expect:'5 m²'},
    {inputs:{length:5,width:4,unit:'m'},expect:'18 m'},
    {inputs:{length:0,width:4,unit:'m'},error:true}
  ]
},
{
  slug:'volume-calculator', name:'Volume Calculator', cat:'G',
  short:'Find the volume of a box, cylinder, sphere or cone in m³, litres and gallons.',
  keywords:'volume calculator, cylinder volume, sphere volume, cone volume, litres',
  inputs:[
    {id:'shape',label:'Shape',type:'select',default:'box',
      options:[['box','Box / rectangular tank'],['cylinder','Cylinder'],['sphere','Sphere'],['cone','Cone']]},
    {id:'dim1',label:'Length (box) or radius (others)',type:'number',default:2,step:'any',unit:'m'},
    {id:'dim2',label:'Width (box) or height (cylinder/cone)',type:'number',default:1,step:'any',unit:'m'},
    {id:'dim3',label:'Height (box only)',type:'number',default:0.5,step:'any',unit:'m',required:false}
  ],
  compute:function(v){
    if(!H.isNum(v.dim1)||!H.isNum(v.dim2))return H.err('Please enter the dimensions in metres.');
    if(v.dim1<=0)return H.err('The first dimension must be greater than zero.');
    var vol, desc;
    if(v.shape==='box'){
      if(!H.isNum(v.dim3)||v.dim3<=0||v.dim2<=0)return H.err('A box needs length, width and height all greater than zero.');
      vol=v.dim1*v.dim2*v.dim3; desc='length × width × height';
    }else if(v.shape==='cylinder'){
      if(v.dim2<=0)return H.err('Cylinder height must be greater than zero.');
      vol=Math.PI*v.dim1*v.dim1*v.dim2; desc='π × radius² × height';
    }else if(v.shape==='sphere'){
      vol=(4/3)*Math.PI*Math.pow(v.dim1,3); desc='4/3 × π × radius³';
    }else if(v.shape==='cone'){
      if(v.dim2<=0)return H.err('Cone height must be greater than zero.');
      vol=(1/3)*Math.PI*v.dim1*v.dim1*v.dim2; desc='1/3 × π × radius² × height';
    }else return H.err('Please choose a shape.');
    return H.ok('Volume',H.fmt(vol)+' m³',[
      ['Volume in litres',H.fmt(vol*1000)+' L'],
      ['Volume in US gallons',H.fmt(vol*264.172052)+' US gal'],
      ['Volume in cubic feet',H.fmt(vol*35.3146667)+' ft³'],
      ['Formula used',desc]
    ],'Use inside measurements for tanks and containers. For a sphere, only the radius is used.');
  },
  formula:'Box: length × width × height. Cylinder: π × radius² × height. Sphere: 4/3 × π × radius³. Cone: 1/3 × π × radius² × height. 1 m³ = 1,000 litres.',
  explanation:'Whether it is a water tank, a planter or a pile of aggregate shaped like a cone, volume tells you capacity and material quantity. Pick the closest shape, enter dimensions in metres, and read the result in cubic metres, litres, gallons or cubic feet.',
  example:{inputs:{shape:'box',dim1:2,dim2:1,dim3:0.5},text:'A box 2 m long, 1 m wide and 0.5 m high holds 2 × 1 × 0.5 = 1 m³, which is 1,000 litres.',result:'1 m³'},
  faqs:[
    ['Radius or diameter?','This calculator asks for radius, which is half the diameter. Measure across the widest point and divide by two.'],
    ['How many litres are in a cubic metre?','Exactly 1,000 litres, since 1 litre is defined as 0.001 m³.'],
    ['Can I work out a horizontal cylinder tank?','Only when full, using the cylinder formula. Part-full horizontal tanks need a more complex segment calculation.']
  ],
  related:['concrete-calculator','cement-calculator','room-area-calculator'],
  tests:[
    {inputs:{shape:'box',dim1:2,dim2:1,dim3:0.5},expect:'1 m³'},
    {inputs:{shape:'cylinder',dim1:1,dim2:1,dim3:0.5},expect:'3.14 m³'},
    {inputs:{shape:'sphere',dim1:1,dim2:1,dim3:0.5},expect:'4.19 m³'},
    {inputs:{shape:'cone',dim1:1,dim2:3,dim3:0.5},expect:'3.14 m³'},
    {inputs:{shape:'sphere',dim1:0,dim2:1,dim3:0.5},error:true}
  ]
},
{
  slug:'roof-pitch-calculator', name:'Roof Pitch Calculator', cat:'G',
  short:'Convert roof rise and run into pitch ratio x:12, angle in degrees and slope %.',
  keywords:'roof pitch calculator, roof angle, pitch ratio, roof slope percent',
  inputs:[
    {id:'rise',label:'Rise (vertical)',type:'number',default:3,step:'any',help:'Use the same unit as run, e.g. metres or feet'},
    {id:'run',label:'Run (horizontal)',type:'number',default:12,step:'any'}
  ],
  compute:function(v){
    if(!H.isNum(v.rise)||!H.isNum(v.run))return H.err('Please enter numbers for rise and run.');
    if(v.run<=0)return H.err('Run must be greater than zero.');
    if(v.rise<0)return H.err('Rise cannot be negative.');
    var ratio=v.rise/v.run, x=ratio*12, angle=Math.atan(ratio)*180/Math.PI;
    var rafter=Math.sqrt(v.rise*v.rise+v.run*v.run);
    return H.ok('Roof pitch',H.fmt(x)+' : 12',[
      ['Angle',H.fmt(angle)+'°'],
      ['Slope',H.fmt(ratio*100)+'%'],
      ['Rise over run',H.fmt(ratio,4)],
      ['Sloped length for this run',H.fmt(rafter)+' (same unit as inputs)']
    ],'Pitch x:12 means the roof rises x units for every 12 units of horizontal run.');
  },
  formula:'Pitch x = (rise ÷ run) × 12, written as x:12. Angle = arctan(rise ÷ run). Slope % = (rise ÷ run) × 100.',
  explanation:'Roofers describe pitch as rise over a 12-unit run, so a 3:12 roof climbs 3 units for every 12 across. This calculator converts measured rise and run into that ratio, plus the angle in degrees and slope percentage used for materials and drainage checks.',
  example:{inputs:{rise:3,run:12},text:'A rise of 3 over a run of 12 is a 3:12 pitch. The angle is arctan(3 ÷ 12) = about 14.04°, a 25% slope.',result:'3 : 12'},
  faqs:[
    ['What pitch counts as low slope?','Pitches under about 2:12 (roughly 9.5°) are generally treated as low slope and need special roofing materials.'],
    ['How do I measure rise and run?','Hold a level horizontally from the roof surface, mark 12 units along it for the run, then measure straight down to the roof for the rise.'],
    ['Does pitch affect material quantity?','Yes. Steeper roofs have more surface area than their footprint, so multiply plan area by the sloped-length factor for ordering.']
  ],
  related:['wall-area-calculator','room-area-calculator','volume-calculator'],
  tests:[
    {inputs:{rise:3,run:12},expect:'3 : 12'},
    {inputs:{rise:3,run:12},expect:'14.04°'},
    {inputs:{rise:12,run:12},expect:'45°'},
    {inputs:{rise:0,run:12},expect:'0 : 12'},
    {inputs:{rise:3,run:0},error:true}
  ]
}
]);

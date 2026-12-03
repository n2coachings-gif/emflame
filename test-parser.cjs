/* Repeatable regression tests; run: node test-parser.cjs */
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');const ctx={window:{},console};vm.createContext(ctx);
for(const f of ['foods.js','catalog-extra.js','parser.js'])vm.runInContext(fs.readFileSync(__dirname+'/'+f,'utf8'),ctx);
const builtin=ctx.window.ENFLAME_FOODS,extra=ctx.window.ENFLAME_EXTRA_FOODS;
// App catalog prioritizes extra products and then builtins.
const foods=[...extra,...builtin];const parse=ctx.window.ENFLAME_PARSER.parse;
function check(name,text,expected,unknown=0){const r=parse(text,foods);const found=r.items.filter(i=>i.foodId).map(i=>[i.foodId,i.quantity,i.unit]);for(const x of expected){assert(found.some(a=>a[0]===x[0]&&Math.abs(a[1]-x[1])<1e-8&&a[2]===x[2]),`${name}: Missing ${JSON.stringify(x)}; got ${JSON.stringify(found)} notes ${r.notes.join('; ')}`)}assert.equal(r.items.filter(x=>!x.foodId).length,unknown,`${name} has extra unknown items: ${JSON.stringify(r.items)}`);console.log('PASS',name)}
check('User usual breakfast','Heute habe ich 100 Gramm Haferflocken, 200 Gramm Skyr und fünf Milliliter Omega-3-Öl Möllers gegessen', [['oats',100,'g'],['skyr',200,'g'],['custom-moellers-omega3-oel',5,'ml']]);
check('Pasta with pesto and fish','125 Gramm ungekochte Farfalle, 20 Gramm Pesto Rosso von Barilla und 150 Gramm Pangasiusfilet', [['built-farfalle',125,'g'],['built-barilla-rosso',20,'g'],['pangasius',150,'g']]);
check('New foods','150 Gramm Kartoffeln, 40 Gramm Löffelbiskuits, 20 Gramm Lotus Kekse, 100 Gramm Eiersalat mit Schinken', [['custom-potatoes-raw',150,'g'],['custom-loeffelbiskuits',40,'g'],['custom-lotus-biscoff',20,'g'],['custom-eiersalat-schinken-homemade',100,'g']]);
check('Pieces and grams','3 Maultaschen von Bürger und zwei Eier mit 50 Gramm Gemüse und 30 Gramm Maiswaffeln', [['maultaschen',3,'piece'],['egg',2,'piece'],['veg',50,'g'],['corncakes',30,'g']]);
check('Packaging not a meal','1 Laugen-Brioche Roll von Netto aus der 402 Gramm Packung, da sind 6 Stück drin, mit 20 Gramm Putenbrust', [['custom-laugen-brioche-67',1,'piece'],['turkey',20,'g']]);
check('Reported total weight','2 Bananen das sind circa 150 Gramm und 8 Maiswaffeln', [['banana',150,'g'],['corncakes',8,'piece']]);
check('No punctuation between foods','60g Haferflocken 300g Skyr 15g Chiasamen 30g Granola 1 Sesamring von Lidl', [['oats',60,'g'],['skyr',300,'g'],['chia',15,'g'],['granola',30,'g'],['sesamring',1,'piece']]);
check('Unknown stays unresolved','150 Gramm unbekannte Wundersüßigkeit und 200 Gramm Reis', [['rice-dry',200,'g']],1);
check('Named omega','5 ml Möllers Omega 3 Öl und 100 Gramm Reis', [['custom-moellers-omega3-oel',5,'ml'],['rice-dry',100,'g']]);
check('Lentil cakes and Christmas cookies','4 linsenwaffeln von dm und 1 weihnachtsplätzchen',[['custom-red-lentil-waffles',4,'piece'],['built-xmas',1,'piece']]);
check('Transcription correction','acht Maisdöpfchen und 200 Gramm Gemüse',[['corncakes',8,'piece'],['veg',200,'g']]);
check('Decimal quantity','30,8 g VitaRice Käse',[['vitarice-cheese',30.8,'g']]);
check('Missing quantity requires review','Skyr', [['skyr',0,'g']]);
check('Three ml oil','drei Milliliter Olivenöl',[['oliveoil',3,'ml']]);
console.log('All 14 ENFLAME parser tests passed.');
check('Self-correction same food','100 Gramm Skyr, äh 300 Gramm Skyr, 100 Gramm Haferflocken und drei Milliliter Omega-3-Öl', [['skyr',300,'g'],['oats',100,'g'],['custom-moellers-omega3-oel',3,'ml']]);
check('Self-correction nein','60 Gramm Skyr nein 200 Gramm Skyr', [['skyr',200,'g']]);
check('Separate servings','100 Gramm Skyr und nochmal 300 Gramm Skyr', [['skyr',100,'g'],['skyr',300,'g']]);
check('One branded generic roll','ein Laugenbrötchen von DM', [['custom-pretzel-roll',1,'piece']]);
const spoken=parse('100 Gramm Skyr, äh 300 Gramm Skyr, 100 Gramm Haferflocken und drei Milliliter Omega-3-Öl',foods);assert.equal(spoken.items.filter(x=>x.foodId==='skyr').length,1,'Must replace prior Skyr, not double count');
const genuinelySeparate=parse('100 Gramm Skyr und nochmal 300 Gramm Skyr',foods);assert.equal(genuinelySeparate.items.filter(x=>x.foodId==='skyr').length,2,'Separate servings must remain separate');
const branded=parse('ein Laugenbrötchen von DM',foods);assert(branded.items.some(x=>x.review?.includes('DM')),'Unverified brand should have visible review');
console.log('All 18 ENFLAME parser tests passed.');
check('Spoken hundreds','dreihundert Gramm Skyr und hundert Gramm Haferflocken', [['skyr',300,'g'],['oats',100,'g']]);
check('Mixed spoken quantities','zweihundert Gramm Reis und drei Eier mit fuenf Milliliter Omega 3 Öl', [['rice-dry',200,'g'],['egg',3,'piece'],['custom-moellers-omega3-oel',5,'ml']]);
console.log('All 20 ENFLAME parser tests passed.');

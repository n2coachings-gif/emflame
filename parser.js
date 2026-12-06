/* ENFLAME Smart Parser V2. Entirely local; not a generative AI.
   Never invent nutrition values for unresolved text. */
(function(){
'use strict';
const WORDNUM={ein:1,eine:1,einen:1,einem:1,einer:1,einmal:1,halb:.5,halbe:.5,halben:.5,halbes:.5,zwei:2,drei:3,vier:4,fuenf:5,funf:5,sechs:6,sieben:7,acht:8,neun:9,zehn:10,elf:11,zwoelf:12,zwanzig:20,dreissig:30,vierzig:40,fuenfzig:50,sechzig:60,siebzig:70,achtzig:80,neunzig:90,hundert:100,einhundert:100,zweihundert:200,dreihundert:300,vierhundert:400,fuenfhundert:500,sechshundert:600,siebenhundert:700,achthundert:800,neunhundert:900};
function norm(x){return String(x||'').toLocaleLowerCase('de-DE').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/,(?![0-9])/g,' ').replace(/(?<![0-9]),/g,' ').replace(/\.(?![0-9])/g,' ').replace(/[^a-z0-9.,\s]/g,' ').replace(/\s+/g,' ').trim()}
const filler=/\b(?:aehm|ahm|ah|ae?hm+|ähm|hm+|aeh|quasi|sozusagen|halt|irgendwie|heute|morgen|frueh|ich|habe|hatte|gegessen|gehabt|nochmal|noch|dann|dazu|zusaetzlich|und|mit|zum|zur|dem|den|die|das|der|bitte|ca|circa|etwa|ungefaehr)\b/gi;
function clean(x){return norm(x).replace(filler,' ').replace(/\s+/g,' ').trim()}
function escapeRE(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}

function isNumberToken(token){return Number.isFinite(germanNumber(norm(token)))}
function normalizeSpeechArtifacts(input){
 let s=String(input||'');
 s=s.replace(/[“”„"']/g,' ');
 s=s.replace(/\u00a0/g,' ');
 s=s.replace(/(?<!\d),(?!\d)/g,' ');
 s=s.replace(/\b(\d+(?:[.,]\d+)?|[a-zäöüß]+)\s*(gramm|g|ml|milliliter|stk|stueck|stuck)\b\s*,?\s*(?:nee|nein|doch|sorry|korrektur|ich meine|ich meinte)\s+\b(\d+(?:[.,]\d+)?|[a-zäöüß]+)\s*(?=gramm|g|ml|milliliter|stk|stueck|stuck)\b/giu,(m,a,u,b)=>isNumberToken(a)&&isNumberToken(b)?`${b} ${u}`:m);
 s=s.replace(/\b(\d+(?:[.,]\d+)?|[a-zäöüß]+)\b\s*,?\s*(?:nee|nein|doch|sorry|korrektur|ich meine|ich meinte|besser gesagt)\s+\b(\d+(?:[.,]\d+)?|[a-zäöüß]+)\b(?=\s+[a-zäöüß])/giu,(m,a,b)=>isNumberToken(a)&&isNumberToken(b)?`${b}`:m);
 s=s.replace(/\s+/g,' ').trim();
 return s;
}
// Apple Dictation may output numerals or German words; normalize both before nutrient lookup.
// This parser is deliberately strict: an unknown word never becomes an invented number.
const UNITS={null:0,ein:1,eins:1,eine:1,einen:1,einem:1,einer:1,zwei:2,drei:3,vier:4,funf:5,fuenf:5,sechs:6,sieben:7,acht:8,neun:9};
const TEENS={zehn:10,elf:11,zwolf:12,zwoelf:12,dreizehn:13,vierzehn:14,funfzehn:15,fuenfzehn:15,sechzehn:16,siebzehn:17,achtzehn:18,neunzehn:19};
const TENS={zwanzig:20,dreissig:30,dreissig:30,vierzig:40,funfzig:50,fuenfzig:50,sechzig:60,siebzig:70,achtzig:80,neunzig:90};
function germanNumber(word){
 if(/^\d{1,3}(?:\.\d{3})+$/.test(word))return Number(word.replace(/\./g,''));
 if(/^\d+(?:[.,]\d+)?$/.test(word))return Number(word.replace(',','.'));
 if(WORDNUM[word]!==undefined)return WORDNUM[word];
 if(word==='anderthalb'||word==='eineinhalb'||word==='eineinhalbe')return 1.5;
 if(UNITS[word]!==undefined)return UNITS[word];
 if(TEENS[word]!==undefined)return TEENS[word];
 if(TENS[word]!==undefined)return TENS[word];
 // e.g. einundzwanzig, fuenfunddreissig
 const compound=word.match(/^(ein|eins|zwei|drei|vier|funf|fuenf|sechs|sieben|acht|neun)und(zwanzig|dreissig|vierzig|funfzig|fuenfzig|sechzig|siebzig|achtzig|neunzig)$/);
 if(compound)return UNITS[compound[1]]+TENS[compound[2]];
 // e.g. hundertfuenfzig, einhundertfuenfundzwanzig, zweihundertdreissig
 const hundreds=word.match(/^(ein|eins|zwei|drei|vier|funf|fuenf|sechs|sieben|acht|neun)?hundert(.*)$/);
 if(hundreds){const factor=hundreds[1]?UNITS[hundreds[1]]:1,rest=hundreds[2];const tail=rest?germanNumber(rest):0;return Number.isFinite(tail)&&tail>=0&&tail<100?factor*100+tail:NaN;}
 return NaN;
}
const quantityRE=/\b(\d+(?:[.,]\d+)?|[a-z]+)\s*(kilogramm|kilo|kg|gramm|gr|g|milliliter|ml|liter|l|stueck|stuck|stk|portionen|portion|packungen|packung|riegel|scheiben|waffeln|kekse)?\b/g;
function qtyList(s){const out=[];quantityRE.lastIndex=0;let m;while((m=quantityRE.exec(s))){let q=germanNumber(m[1]);if(!Number.isFinite(q)||q<=0)continue;const t=m[2]||'';const unit=/^(kg|kilo)/.test(t)?'kg':/^(milliliter|ml)/.test(t)?'ml':/^(liter|l)$/.test(t)?'l':/^(gramm|gr|g)$/.test(t)?'g':/^(stueck|stuck|stk|portion|pack|riegel|scheiben|waffeln|kekse)/.test(t)?'piece':'';out.push({q,unit,start:m.index,end:quantityRE.lastIndex,raw:m[0]});}return out}
function foodCalc(food,quantity,unit){if(!food||!Number.isFinite(Number(quantity))||quantity<=0)return null;let grams=+quantity;
 if(unit==='kg'||unit==='l')grams*=1000;
 else if(unit==='piece'||unit==='pack')grams*=Number(food.pieceWeight)||100;
 if(food.id==='egg'&&unit==='piece')return{kcal:food.pieceKcal*quantity,p:food.pieceP*quantity,c:food.pieceC*quantity,f:food.pieceF*quantity,grams};
 const m=grams/100;return{kcal:(food.kcal||0)*m,p:(food.p||0)*m,c:(food.c||0)*m,f:(food.f||0)*m,grams};
}
function aliasList(foods){let out=[];for(let i=0;i<foods.length;i++){const f=foods[i];for(const raw of [...(f.aliases||[]),f.name]){const a=norm(raw);if(a.length>=3&&!out.some(x=>x.alias===a&&x.food.id===f.id))out.push({food:f,alias:a,index:i});}}return out}
function identify(text,foods){const all=[];const aliases=aliasList(foods);for(const a of aliases){const regex=new RegExp('(?:^|\\s)('+escapeRE(a.alias)+')(?=$|\\s)','g');let m;while((m=regex.exec(text))){const start=m.index+(m[0].length-m[1].length);all.push({...a,start,end:start+m[1].length,score:a.alias.length});}
 }all.sort((a,b)=>a.start-b.start||b.score-a.score||a.index-b.index);const picked=[];for(const a of all){if(picked.some(p=>a.start<p.end&&a.end>p.start))continue;picked.push(a)}return picked.sort((a,b)=>a.start-b.start)}
function findFood(segment,foods){const s=norm(segment);let best=identify(s,foods);return best.length?best.sort((a,b)=>b.alias.length-a.alias.length)[0].food:null}

// Correct a spoken replacement before amounts are paired to foods.
// Example: "100 Gramm Skyr, äh 300 Gramm Skyr" -> "300 Gramm Skyr".
// Without a correction cue, repeat foods remain TWO separate entries.
const CORRECTION=/(?:^|\s)(?:ahm|aehm|ehm|ah|hm|nein|nee|sorry|korrektur|ich meine|ich meinte|doch|statt|nur|es waren|lieber|ach|ups|falsch|entschuldigung)(?=\s|$)/;
function repairCorrections(input,foods){
 let text=input,notes=[];
 for(let pass=0;pass<6;pass++){
  const matches=identify(text,foods);let changed=false;
  for(let i=0;i<matches.length-1;i++){
   const a=matches[i],b=matches[i+1];
   if(a.food.id!==b.food.id)continue;
   const left=matches[i-1]?.end||0;
   const before=text.slice(left,a.start),between=text.slice(a.end,b.start);
   const previous=qtyList(before).at(-1),replacement=qtyList(between).at(-1);
   if(!previous||!replacement||!CORRECTION.test(between.slice(0,replacement.start)))continue;
   const newStart=a.end+replacement.start;
   // Reuse the latter amount and same food, not the amount already corrected.
   text=(text.slice(0,left+previous.start)+' '+text.slice(newStart)).replace(/\s+/g,' ').trim();
   notes.push('Gesprochene Mengenkorrektur übernommen; nur die zuletzt genannte Menge zählt.');
   changed=true;break;
  }
  if(!changed)break;
 }
 return{text,notes};
}
// Handle a spoken revision when iOS Dictation transcribes a different food.
// Only replace the immediately preceding quantified clause when an explicit correction cue exists.
function repairCrossFood(input,foods){
 let text=input,notes=[];
 for(let pass=0;pass<5;pass++){
  const marker=/\b(?:nein|nee|sorry|korrektur|ich meine|ich meinte|stattdessen|sondern|das waren|das war|falsch|ups)\b/g;
  let found,changed=false;
  while((found=marker.exec(text))){
   const before=text.slice(0,found.index),after=text.slice(found.index+found[0].length);
   const left=qtyList(before).at(-1),right=qtyList(after)[0];
   if(!left)continue;
   const leftSegment=before.slice(left.end).trim().replace(/\b(?:und|mit|dazu|also|ahm|aehm)\b/g,' ').trim();
   if(!leftSegment||leftSegment.split(' ').length>8)continue;
   if(right){
    const between=after.slice(0,right.start);
    if(between.length>60||/\b(?:nochmal|zusaetzlich|extra|ausserdem)\b/.test(between))continue;
    const rightText=after.slice(right.end,Math.min(after.length,right.end+80));
    if(!rightText.trim()||/^(?:\s*und\s*\d)/.test(rightText))continue;
    text=(before.slice(0,left.start)+' '+after.slice(right.start)).replace(/\s+/g,' ').trim();
    notes.push('Sprachkorrektur: Die unmittelbar vorherige Mengen-/Lebensmittelangabe wurde ersetzt.');changed=true;break;
   }
   // "300 Gramm Bier, nein Skyr" - maintain the amount, replace just the name.
   const replacement=after.replace(/^\s*(?:das\s+(?:waren|war)|ich\s+(?:meinte|meine)|eigentlich|doch|nur)\s*/,'').trim();
   if(replacement&&replacement.split(' ').length<=7&&identify(replacement,foods).length){
     text=(before.slice(0,left.start)+' '+left.raw+' '+replacement).replace(/\s+/g,' ').trim();
     notes.push('Sprachkorrektur: Menge übernommen, Lebensmittel ersetzt.');changed=true;break;
   }
  }
  if(!changed)break;
 }
 // E.g. "300 Gramm Skyr, nicht Bier": a negated food must never become another entry.
 text=text.replace(/\b(?:nicht|anstatt)\s+[a-z][a-z\s-]{0,40}(?=$)/,'').trim();
 return{text,notes};
}
function isCorrection(text){return /^\s*(?:nein|nee|sorry|korrektur|ich\s+meinte|ich\s+meine|das\s+(?:waren|war)|falsch|stattdessen|doch)\b/i.test(norm(text))}
// Safely apply a follow-up correction to a preview or to a COPY of the last saved meal.
function applyCorrection(previous,text,foods){
 const cleanText=norm(text), parsed=parse(text,foods), notes=[...parsed.notes];
 const newItems=parsed.items.filter(x=>x.foodId&&x.quantity>0);
 if(!isCorrection(text)||newItems.length!==1)return{applied:false,items:previous,notes:['Korrektur bitte mit einem eindeutigen Produkt und einer Menge diktieren (z. B. „Nein, 300 Gramm Skyr statt Bier“).'],candidates:[]};
 const incoming=newItems[0];
 const neg=cleanText.match(/\b(?:nicht|statt|anstatt)\s+([a-z][a-z\s-]{1,34})(?=$|\s+sondern)/);
 const negative=neg?neg[1].trim():'';
 let candidates=[];
 if(negative){candidates=previous.map((it,i)=>({it,i})).filter(({it})=>{
   const f=foods.find(f=>f.id===it.foodId);
   return norm(it.label||'').includes(negative)||negative.includes(norm(it.label||''))||(f?[f.name,...(f.aliases||[])].some(a=>norm(a)===negative):false)
 }).map(x=>x.i)}
 if(candidates.length!==1)candidates=previous.map((x,i)=>({x,i})).filter(o=>o.x.foodId===incoming.foodId).map(o=>o.i);
 if(candidates.length!==1&&previous.length===1)candidates=[0];
 if(candidates.length!==1)return{applied:false,items:previous,notes:['Nicht eindeutig: Bitte das zu ersetzende Lebensmittel in der Liste auswählen.'],candidates:previous.map((_,i)=>i),replacement:incoming};
 const ix=candidates[0],old=previous[ix];
 const items=previous.map((it,i)=>i===ix?{...incoming,sourceAlias:old.sourceAlias||old.label||'',correctedFrom:old.label||'',review:incoming.review||''}:({...it}));
 notes.push(`Korrektur übernommen: „${old.label||'unbekannt'}“ wurde durch „${incoming.label}“ ersetzt; nichts wurde doppelt addiert.`);
 return{applied:true,items,notes,oldLabel:old.label||'',newFoodId:incoming.foodId};
}
function identifyBrandReview(text,match,next){
 const after=text.slice(match.end,next?next.start:Math.min(text.length,match.end+60));
 const found=after.match(/\bvon\s+(dm|netto|lidl|aldi|kaufland|rewe|edeka|penny|rossmann)\b/);
 if(!found)return'';
 const brand=found[1], product=norm([match.food.name,...(match.food.aliases||[])].join(' '));
 if(product.includes(brand))return'';
 return `Marke ${brand.toUpperCase()} genannt, aber für dieses Produkt sind keine verifizierten Markenwerte hinterlegt. Allgemeiner Katalogwert – bitte Packung prüfen.`;
}
function parse(input,foods){const raw=normalizeSpeechArtifacts(String(input||'').trim());if(!raw)return{items:[],notes:[],cleaned:''};const cross=repairCrossFood(norm(raw),foods),fix=repairCorrections(cross.text,foods),text=fix.text,matches=identify(text,foods),notes=[...cross.notes,...fix.notes],items=[];
 if(!matches.length){const q=qtyList(text);if(q.length){notes.push('Keine passenden Lebensmittel gefunden. Bitte manuell auswählen.');for(let i=0;i<q.length;i++){const next=q[i+1];items.push({foodId:'',quantity:q[i].q,unit:q[i].unit||'g',label:text.slice(q[i].end,next?next.start:undefined).trim()||'Unbekannt',unknown:true});}}else notes.push('Keine Lebensmittel erkannt. Beispiel: „100 Gramm Reis, 3 Eier“.');return{items,notes,cleaned:clean(raw)}}
 const consumed=[];
 for(let i=0;i<matches.length;i++){
  const a=matches[i],p=matches[i-1],next=matches[i+1],before=text.slice(p?p.end:0,a.start),after=text.slice(a.end,next?next.start:text.length);
  let opts=qtyList(before);let selected=opts.at(-1),origin='before';
  // Recognize a stated total weight after a piece count, e.g. "2 Bananen, zusammen 150 g".
  const overall=/\b(?:insgesamt|zusammen|das sind|entspricht|wiegen)\b/.test(after);
  const afterQs=qtyList(after);if(overall&&afterQs.length){const g=afterQs.find(x=>x.unit==='g'||x.unit==='ml');if(g){selected=g;origin='after';}}
  const f=a.food;let quantity=selected?.q||0;
  let unit=selected?.unit||((f.unit==='piece')?'piece':f.baseUnit==='ml'?'ml':'g');
  if(unit==='l')unit='ml',quantity*=1000;
  if(unit==='kg')unit='g',quantity*=1000;
  if(selected&&selected.unit===''&&f.unit!=='piece'){unit=f.baseUnit==='ml'?'ml':'g';notes.push(`Einheit für „${f.name}“ nicht ausdrücklich genannt – bitte prüfen.`)}
  if(!selected){notes.push(`Menge für „${f.name}“ fehlt.`)}
  if(origin==='after')notes.push(`Gewichtsangabe nach „${f.name}“ als Gesamtgewicht interpretiert.`);
  if(selected&&origin==='before')consumed.push({start:(p?p.end:0)+selected.start,end:(p?p.end:0)+selected.end});
  if(selected&&origin==='after'){consumed.push({start:a.end+selected.start,end:a.end+selected.end});const original=qtyList(before).at(-1);if(original)consumed.push({start:(p?p.end:0)+original.start,end:(p?p.end:0)+original.end});}
  const review=identifyBrandReview(text,a,next);if(review)notes.push(review);
  const calc=quantity?foodCalc(f,quantity,unit):null;
  items.push({foodId:f.id,quantity,unit,label:f.name,spoken:text.slice(Math.max(0,a.start-24),Math.min(text.length,a.end+12)),sourceAlias:a.alias,unknown:false,confidence:review?'brand-unverified':'matched',review,...(calc||{})});
 }
 // Detect amount-bearing clauses with unknown food, but avoid packaging information.
 const allq=qtyList(text);for(const q of allq){if(consumed.some(s=>q.start>=s.start-1&&q.end<=s.end+1))continue;if(matches.some(m=>q.start>=m.start&&q.end<=m.end))continue;
 const following=text.slice(q.end,q.end+30);if(/^(?:\s*packung|\s*pack|\s*drin|\s*in der packung)/.test(following))continue;
 // A preceding noun may contain a postposed quantity that was already intentionally used.
 if(matches.some(m=>q.start>=m.end&&q.start<m.end+28&&/\b(?:insgesamt|zusammen|das sind|entspricht|wiegen)\b/.test(text.slice(m.end,q.start))))continue;
 const next=matches.find(m=>m.start>q.end);if(next&&next.start-q.end<30)continue;
 const rest=text.slice(q.end,Math.min(text.length,q.end+60)).split(/\b(?:und|dann|dazu|aus der|wo|mit)\b|[,;.]/)[0].trim();
 if(!rest||/^(?:kalorien|kcal|protein|kohlenhydrate|fett|prozent|packung|pack|stueck drin|tagen|wochen)/.test(rest))continue;
 notes.push(`Eventuell nicht erkannt: „${q.raw} ${rest}“`);items.push({foodId:'',quantity:q.q,unit:q.unit||'g',label:rest,unknown:true});
 }
 // No invisible guesses: unmatched names are shown for user confirmation, and unrecognized products remain unsaved.
 return{items,notes,cleaned:clean(raw)};
}
window.ENFLAME_PARSER={parse,norm,clean,foodCalc,findFood,applyCorrection,isCorrection};
})();

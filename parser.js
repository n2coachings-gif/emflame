/* Kostenlose, deterministische Erkennung. Keine KI, keine Netzwerkverbindung.
   Bewusst konservativ: unerkannte Lebensmittel werden NICHT geschätzt. */
(function(){
'use strict';
const WORDNUM={ein:1,eine:1,einen:1,einem:1,einer:1,zwei:2,drei:3,vier:4,fuenf:5,fünf:5,sechs:6,sieben:7,acht:8,neun:9,zehn:10};
const QRE=/(\d+(?:[.,]\d+)?|\b(?:ein(?:e|en|em|er)?|zwei|drei|vier|fünf|fuenf|sechs|sieben|acht|neun|zehn)\b)\s*(kilogramm|gramm|milliliter|packungen|packung|portionen|portion|stück|stueck|stk\.?|kg|gr\.?|g|ml|l)?(?=\s|[a-zäöüß])/gi;
const filler=/\b(?:ähm+|aehm+|hm+|äh|aeh|quasi|sozusagen|halt|also|irgendwie|heute|morgen|früh|frueh|ich|habe|hatte|gegessen|gehabt|nochmal|noch|dann|dazu|zusätzlich|zusaetzlich|und|mit|zum|zur|dem|den|die|das|der|einfach|bitte|ca|circa|etwa|ungefähr|ungefaehr)\b/gi;
function norm(x){return String(x||'').toLocaleLowerCase('de-DE').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/[^a-z0-9.,\s-]/g,' ').replace(/\s+/g,' ').trim()}
function clean(x){return String(x||'').replace(filler,' ').replace(/\s+/g,' ').trim()}
function findFood(segment,foods){const s=norm(segment);let best=null,score=0;for(const f of foods){for(const alias of [...(f.aliases||[]),f.name]){const n=norm(alias);const ix=s.indexOf(n);if(ix>=0){const left=ix===0||!/[a-z0-9]/.test(s[ix-1]);const right=ix+n.length>=s.length||!/[a-z0-9]/.test(s[ix+n.length]);if(left&&right&&n.length>score){best=f;score=n.length}}}}return best}
function foodCalc(food,quantity,unit){if(!food||!Number.isFinite(quantity)||quantity<=0)return null;let grams=quantity;
  if(unit==='kg')grams=quantity*1000;
  else if(unit==='l')grams=quantity*1000;
  else if(unit==='piece')grams=quantity*(food.pieceWeight||100);
  else if(unit==='pack')grams=quantity*(food.pieceWeight||100);
  if(food.id==='egg'&&unit==='piece')return {kcal:food.pieceKcal*quantity,p:food.pieceP*quantity,c:food.pieceC*quantity,f:food.pieceF*quantity,grams};
  const mul=grams/100;return {kcal:food.kcal*mul,p:food.p*mul,c:food.c*mul,f:food.f*mul,grams};
}
function parse(text,foods){const raw=String(text||'').trim();if(!raw)return {items:[],notes:[],cleaned:''};
 const matches=[];QRE.lastIndex=0;let m;
 while((m=QRE.exec(raw))!==null){
   // Prevent accidental matching of numbers embedded in words or times.
   if(m.index>0&&/[\w]/.test(raw[m.index-1]))continue;
   const q=WORDNUM[norm(m[1])]||Number(m[1].replace(',','.'));if(!Number.isFinite(q)||q<=0)continue;
   const unitText=norm(m[2]||'');let unit=unitText.startsWith('kilo')||unitText==='kg'?'kg':unitText.startsWith('milli')||unitText==='ml'?'ml':unitText==='l'?'l':unitText.startsWith('pack')?'pack':unitText.startsWith('st')?'piece':unitText==='gramm'||unitText==='gr'||unitText==='g'?'g':'';
   matches.push({start:m.index,end:QRE.lastIndex,quantity:q,unit});
 }
 const items=[];const notes=[];
 for(let i=0;i<matches.length;i++){
   const thisM=matches[i],next=matches[i+1];let piece=raw.slice(thisM.end,next?next.start:raw.length).replace(/^[\s,;:.!?-]+|[\s,;:.!?-]+$/g,'').trim();
   const food=findFood(piece,foods);
   if(!food){notes.push(`Nicht erkannt: „${piece||thisM.quantity}“`);items.push({foodId:'',quantity:thisM.quantity,unit:thisM.unit||'g',label:piece||'Unbekannt',unknown:true});continue}
   let unit=thisM.unit||((food.unit==='piece')?'piece':food.baseUnit==='ml'?'ml':'g');
   if(unit==='pack'&&food.unit!=='piece'){unit='g';notes.push(`Packungsgröße für „${food.name}“ unbekannt. Bitte Menge prüfen.`)}
   const calc=foodCalc(food,thisM.quantity,unit);
   items.push({foodId:food.id,quantity:thisM.quantity,unit,label:food.name,unknown:false,...calc});
 }
 if(!matches.length){const one=findFood(raw,foods);if(one){notes.push('Menge fehlt – bitte ergänzen.');items.push({foodId:one.id,quantity:0,unit:one.unit==='piece'?'piece':one.baseUnit==='ml'?'ml':'g',label:one.name,unknown:false})}else notes.push('Keine Mengen erkannt. Beispiel: „100 g Reis, 3 Eier“.')}
 return {items,notes,cleaned:clean(raw)};
}
window.ENFLAME_PARSER={parse,norm,clean,foodCalc,findFood};
})();

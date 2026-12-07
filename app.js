/* ENFLAME Nutrition V2 – gratis, lokal. Optionaler Open-Food-Facts-Abruf nur auf Nutzertipp. */
(function(){
'use strict';
const KEY='enflame_personal_v1',view=document.getElementById('view'),modalRoot=document.getElementById('modal-root');
const fmt=new Intl.NumberFormat('de-DE',{maximumFractionDigits:0}),fmt1=new Intl.NumberFormat('de-DE',{maximumFractionDigits:1});
const parser=window.ENFLAME_PARSER,BUILTIN=window.ENFLAME_FOODS,EXTRA=window.ENFLAME_EXTRA_FOODS||[];
const ICON={grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',message:'<path d="M20 11a8 8 0 0 1-8 8H5l-3 3v-8a8 8 0 0 1 8-8h3a8 8 0 0 1 8 8Z"/>',chart:'<path d="M4 20V10m5 10V4m5 16v-7m5 7V8"/>',settings:'<circle cx="12" cy="8" r="4"/><path d="M4 22a8 8 0 0 1 16 0"/>',chevronleft:'<path d="m15 18-6-6 6-6"/>',chevronright:'<path d="m9 18 6-6-6-6"/>',mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5m-4 0h8"/>',plus:'<path d="M12 5v14M5 12h14"/>',pencil:'<path d="M12 19h9M16 5l3 3M5 19l11-11 3 3L8 22H5v-3Z"/>',trash:'<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',check:'<path d="m5 12 4 4L19 6"/>',flame:'<path d="M12 2c1 4-2 6-3 9-1-2-1-4-1-5C4 10 3 14 5 18c1 3 4 4 7 4 5 0 9-3 9-8 0-3-3-6-3-9 0 2-1 3-3 4 0-3-1-5-3-7Z"/>',scale:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M8 8h8m-4 0v3"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',upload:'<path d="M12 21V9m-5 5 5-5 5 5M4 7V3h16v4"/>',info:'<circle cx="12" cy="12" r="10"/><path d="M12 11v6m0-10h.01"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',book:'<path d="M4 19V5a2 2 0 0 1 2-2h14v18H6a2 2 0 0 1-2-2Zm0 0a2 2 0 0 1 2-2h14"/>'};
function ico(name,size=20){return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]||ICON.grid}</svg>`}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toNum(v){if(typeof v==='number')return v;return Number(String(v||'').trim().replace(/\s/g,'').replace(',','.'))}
function n(v){return fmt.format(Math.round(Number(v)||0))}function n1(v){return fmt1.format(Math.round((Number(v)||0)*10)/10)}
function dateToday(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
function dateFrom(s){const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12)}
function plusDays(date,days){const d=dateFrom(date);d.setDate(d.getDate()+days);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
function displayDate(s,long=false){return dateFrom(s).toLocaleDateString('de-DE',long?{weekday:'long',day:'numeric',month:'long'}:{day:'2-digit',month:'2-digit',year:'numeric'})}
function makeDefault(){return {schema:'enflame-nutrition',version:1,days:{},meals:[],weights:[],tanita:[],customFoods:[],learnedAliases:{},settings:{training:2850,rest:2550,protein:140,fat:60,defaultType:'',weightRange:'30'}}}
function load(){try{const raw=localStorage.getItem(KEY);if(raw){const j=JSON.parse(raw);if(j.schema==='enflame-nutrition'&&j.version===1)return {...makeDefault(),...j,settings:{...makeDefault().settings,...j.settings}}}}catch(e){console.warn('ENFLAME: lokale Daten konnten nicht gelesen werden.',e)}return makeDefault()}
let db=load(),activeDate=dateToday(),tab='today',historyMode='food',preview=null,previewText='',previewEditId=null,editMealId=null,toastTimer=null,weightDate=null,onlineResults=[],onlineIndex=-1;
let pendingChatFoods=[]; // Private temporary foods until user confirms ChatGPT import.
const WEIGHT_RANGES=[{days:7,label:'1 Woche'},{days:14,label:'2 Wochen'},{days:30,label:'1 Monat'},{days:90,label:'3 Monate'},{days:180,label:'6 Monate'},{days:365,label:'12 Monate'}];
let weightRange=String(db.settings.weightRange||'30'),weightChartPoints=[],weightChartPointer=-1;
function rangeLabel(){return WEIGHT_RANGES.find(x=>String(x.days)===weightRange)?.label||'1 Monat'}
function filteredWeightRange(weights){
 const count=Number(weightRange)||30,begin=plusDays(activeDate,-count+1);
 return weights.filter(w=>w.date>=begin&&w.date<=activeDate);
}
function changeWeightRange(days){
 if(!WEIGHT_RANGES.some(x=>x.days===Number(days)))return;
 weightRange=String(days);db.settings.weightRange=weightRange;save();closeModal();render();
}


function save(){try{localStorage.setItem(KEY,JSON.stringify(db));return true}catch(e){toast('Speicher voll oder blockiert. Bitte Daten exportieren.');return false}}
function toast(msg){const el=document.getElementById('toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2900)}
function getFoods(){
  // User's own foods take precedence. Bundled catalog expands V1 without erasing any old entries.
  const map=new Map();for(const f of [...BUILTIN,...EXTRA,...db.customFoods.filter(f=>f&&f.id&&typeof f.name==='string'),...pendingChatFoods]){
   const old=map.get(f.id);map.set(f.id,old?{...old,...f,aliases:[...new Set([...(old.aliases||[]),...(f.aliases||[])])],pieceWeight:f.pieceWeight||old.pieceWeight,unit:f.unit||old.unit,baseUnit:f.baseUnit||old.baseUnit}:({...f}));}
  const foods=[...map.values()].reverse();
  // Learn the phrase when a person explicitly corrects a matching suggestion.
  for(const [phrase,id] of Object.entries(db.learnedAliases||{})){const item=foods.find(f=>f.id===id);if(item){for(const other of foods){if(other.id!==id)other.aliases=(other.aliases||[]).filter(x=>parser.norm(x)!==phrase)}item.aliases=[phrase,...(item.aliases||[]).filter(x=>parser.norm(x)!==phrase)];}}
  return foods;
}
function food(id){return getFoods().find(f=>f.id===id)}
function day(date=activeDate){return db.days[date]||{}}
function dayType(date=activeDate){return day(date).type||db.settings.defaultType||'Training'}
function goal(date=activeDate){const t=dayType(date);return t==='Restday'?db.settings.rest:db.settings.training}
function macrosTarget(date=activeDate){const kcal=goal(date),p=db.settings.protein,f=db.settings.fat;return {kcal,p,c:Math.max(0,(kcal-p*4-f*9)/4),f}}
function mealTotals(items){return items.reduce((t,x)=>{for(const k of ['kcal','p','c','f'])t[k]+=(Number(x[k])||0);return t},{kcal:0,p:0,c:0,f:0})}
function dateMeals(date=activeDate){return db.meals.filter(m=>m.date===date).sort((a,b)=>a.createdAt.localeCompare(b.createdAt))}
function total(date=activeDate){const legacy=day(date).legacy||{};const t={kcal:Number(legacy.kcal)||0,p:Number(legacy.p)||0,c:Number(legacy.c)||0,f:Number(legacy.f)||0};for(const m of dateMeals(date)){const z=mealTotals(m.items);for(const k of Object.keys(t))t[k]+=z[k]}return t}
function weightOn(date){return db.weights.find(w=>w.date===date)}
function weightsValid(){return db.weights.filter(x=>x.confirmed!==false).sort((a,b)=>a.date.localeCompare(b.date))}
function currentWeight(date=activeDate){const x=weightsValid().filter(x=>x.date<=date);return x.length?x[x.length-1]:null}
function roundVal(v){return Math.round(v*10)/10}
function chartWeeks(){const ww={};for(const item of weightsValid()){const d=dateFrom(item.date),dow=(d.getDay()+6)%7;d.setDate(d.getDate()-dow);const key=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;(ww[key]??=[]).push(item.value)}return Object.entries(ww).sort((a,b)=>a[0].localeCompare(b[0])).map(([date,x])=>({date,mean:x.reduce((a,b)=>a+b,0)/x.length,count:x.length}))}
function ring(kcal,target){const fraction=target>0?Math.min(kcal/target,1):0;return `<div class="cal-ring" style="--angle:${Math.round(fraction*360)}deg"><div class="ring-inside"><strong class="ring-number num">${n(kcal)}</strong><span class="ring-label">kcal gegessen</span></div></div><div class="remaining">${kcal<=target?`Noch <strong>${n(target-kcal)} kcal</strong> bis zum Ziel`:`<strong>${n(kcal-target)} kcal</strong> über deinem Ziel`}</div>`}
function macroCard(label,value,max,color){return `<div class="macro"><div class="macro-name">${label}</div><div class="macro-num num">${n(value)}<small> g</small></div><div class="macro-goal">von ${n(max)} g</div><div class="progress-track"><span style="width:${Math.min(100,max?value/max*100:0)}%;background:${color}"></span></div></div>`}
function datePicker(){return `<div class="date-row"><button type="button" class="date-step" data-action="date-prev" aria-label="Vortag">${ico('chevronleft',17)}</button><input id="date-picker" class="date-input" type="date" value="${activeDate}" aria-label="Trackingdatum"><button type="button" class="date-step" data-action="date-next" aria-label="Folgetag">${ico('chevronright',17)}</button></div>`}
function empty(icon,title,desc){return `<div class="empty">${ico(icon,25)}<strong>${title}</strong>${desc}</div>`}
function mealCard(m){const t=mealTotals(m.items),desc=m.items.map(x=>x.label).slice(0,3).join(', ');return `<div class="meal-card"><span class="meal-circle">${ico('book',19)}</span><div class="meal-info"><div class="meal-title">${esc(m.title)}</div><div class="meal-sub">${esc(desc)}</div></div><div class="meal-kcal num">${n(t.kcal)} <small>kcal</small></div><button class="icon-btn" type="button" data-action="edit-meal" data-id="${esc(m.id)}" aria-label="Mahlzeit bearbeiten">${ico('pencil',15)}</button></div>`}
function renderToday(){const t=total(),targets=macrosTarget(),type=dayType(),meals=dateMeals(),w=currentWeight();const legacy=day().legacy;
 return `<div class="eyebrow">${esc(displayDate(activeDate,true))}</div><div class="row between" style="align-items:flex-start"><h1 class="page-heading">Deine Übersicht</h1><button class="pill" data-action="day-type">${type==='Restday'?'☾ Ruhetag':type==='Training'?'↗ Training':'Tag wählen'} ▾</button></div>${datePicker()}<section class="card cal-card"><div class="cal-top"><strong>Kalorienbilanz</strong><span class="pill">Ziel ${n(targets.kcal)} kcal</span></div>${ring(t.kcal,targets.kcal)}</section><div class="section-top"><h2>Makronährstoffe</h2><button class="link-btn" data-action="settings">Ziele ↗</button></div><div class="macro-grid">${macroCard('Protein',t.p,targets.p,'#02b9c9')}${macroCard('Kohlenhydr.',t.c,targets.c,'#5595e5')}${macroCard('Fett',t.f,targets.f,'#8c82dc')}</div><div class="section-top"><h2>Mahlzeiten</h2><button class="link-btn" data-action="chat">Hinzufügen ↗</button></div>${legacy?`<div class="meal-card"><span class="meal-circle">${ico('calendar',19)}</span><div class="meal-info"><div class="meal-title">Importierter Tageswert</div><div class="meal-sub">${esc(legacy.status||'Übernommen')} · ${esc(legacy.note||'Keine Einzelzutaten vorhanden')}</div></div><div class="meal-kcal">${n(legacy.kcal)} kcal</div><button class="icon-btn" data-action="edit-legacy" aria-label="Importierten Tageswert bearbeiten">${ico('pencil',15)}</button></div>`:''}${meals.length?meals.map(mealCard).join(''):!legacy?empty('book','Noch keine Mahlzeiten','Schreibe oder diktiere deine Lebensmittel und bestätige die erkannte Mahlzeit.'):'<p class="footnote">Weitere Mahlzeiten werden zum importierten Tagesstand addiert.</p>'}
 <div class="weight-highlight"><div><strong>Körpergewicht</strong><small>${w?`Letzte Messung · ${displayDate(w.date)}`:'Noch kein Gewicht erfasst'}</small></div><div class="row"><div class="weight-number num">${w?n1(w.value):'—'} <small>kg</small></div><button class="icon-btn" data-action="weight" aria-label="Gewicht eintragen">${ico('plus',17)}</button></div></div>
 <button class="quick-add" data-action="chat"><span class="plus">＋</span><span class="quick-label">Essen schreiben oder diktieren ...</span><span class="mic-tile">${ico('mic',19)}</span></button>`}
function renderChat(){const meals=dateMeals();return `<div class="eyebrow">ENFLAME Smart Tracking · ${displayDate(activeDate)}</div><h1 class="page-heading">Ernährung erfassen</h1>${datePicker()}
<div class="chat-composer"><label for="chat-input" class="input-label">Deine Mahlzeit oder Korrektur</label><textarea id="chat-input" placeholder="z. B. 100g ungekochter Reis, 200g TK-Gemüse, 3 Eier ..." autocomplete="off" autocorrect="on" spellcheck="true"></textarea><div class="composer-foot"><span class="hint">Einfach diktieren und auswerten.</span><button type="button" class="primary" data-action="parse">Auswerten ${ico('chevronright',14)}</button></div></div>
${preview?renderPreview():''}
<details class="chatgpt-import" id="chatgpt-bridge"><summary>Mit ChatGPT prüfen / übernehmen</summary><div class="chatgpt-actions"><button type="button" class="secondary" data-action="ask-chatgpt">${ico('message',18)} ChatGPT-App vorbereiten</button><button type="button" class="secondary" data-action="bridge-show-import">${ico('download',17)} Antwort einfügen</button></div><div id="bridge-import-panel" class="bridge-import-panel" hidden><textarea id="chatgpt-import-input" placeholder="ENFLAME-JSON aus ChatGPT hier einfügen …" spellcheck="false" autocorrect="off" aria-label="ENFLAME-JSON aus ChatGPT einfügen"></textarea><div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="secondary" data-action="paste-chatgpt">Aus Zwischenablage</button><button type="button" class="primary" data-action="import-chatgpt">Mahlzeit prüfen</button></div></div></details>
<div class="chat-list">${!meals.length&&!preview?`<div class="bubble bot">Du kannst deine Mahlzeit schreiben oder diktieren.</div>`:''}${meals.slice(-4).map(m=>{const t=mealTotals(m.items);return `<div class="bubble user">${esc(m.raw||m.title)}</div><div class="bubble bot">${ico('check',16)} Gespeichert: <strong>${n(t.kcal)} kcal</strong> · ${n(t.p)} g Protein · ${n(t.c)} g KH · ${n(t.f)} g Fett <button class="anchorbtn" data-action="edit-meal" data-id="${esc(m.id)}">Bearbeiten</button></div>`}).join('')}${preview?`<div class="bubble user">${esc(previewText)}</div>`:''}</div>`}
// Instant searchable catalog. Never render a several-hundred-item native dropdown.
function searchFoods(query,limit=8){
 const q=parser.norm(query||'').trim();
 const counts=new Map();
 for(const m of db.meals)for(const it of m.items||[])if(it.foodId)counts.set(it.foodId,(counts.get(it.foodId)||0)+1);
 const words=q.split(/\s+/).filter(Boolean);
 return getFoods().map(f=>{
  const name=parser.norm(f.name),aliases=(f.aliases||[]).map(a=>parser.norm(a));
  const candidates=[name,...aliases];
  if(q&&!candidates.some(v=>v.includes(q)||words.every(w=>v.includes(w))))return null;
  let relevance=0;
  if(q){if(name===q)relevance+=400;else if(aliases.includes(q))relevance+=350;else if(name.startsWith(q))relevance+=250;else if(aliases.some(a=>a.startsWith(q)))relevance+=220;else if(name.includes(q))relevance+=130;else relevance+=100;}
  relevance+=Math.min(60,(counts.get(f.id)||0)*10);
  if(f.id in (db.settings?.favoriteFoods||{}))relevance+=20;
  return {f,relevance};
 }).filter(Boolean).sort((a,b)=>b.relevance-a.relevance||a.f.name.localeCompare(b.f.name,'de')).slice(0,limit).map(r=>r.f);
}
function foodSuggestions(query,index,editing){
 const choices=searchFoods(query,8),attr=editing?'edit':'preview';
 return `<div class="food-suggestions" data-${attr}-suggestions="${index}" role="listbox" aria-label="Passende Lebensmittel">${choices.length?choices.map(f=>`<button type="button" class="food-suggestion" role="option" data-food-choice="${esc(f.id)}" data-food-index="${index}" data-food-context="${attr}"><span class="food-suggestion-name">${esc(f.name)}</span><small>${n(f.kcal)} kcal/100 ${f.baseUnit==='ml'?'ml':'g'}${f.quality?' · Schätzung':''}</small></button>`).join(''):'<div class="food-no-results">Kein Treffer. Suchbegriff ändern oder eigenes Produkt im Profil anlegen.</div>'}</div>`;
}
function parseLine(item,index,editing=false){
 const f=food(item.foodId),t=f?parser.foodCalc(f,item.quantity,item.unit):null;
 const kind=editing?'edit':'preview';
 return `<div class="parse-item"><div class="row between"><strong class="micro">${f?esc(f.name):`Nicht erkannt: ${esc(item.label||'Lebensmittel')}`}</strong><button class="icon-btn" data-action="${editing?'remove-edit-item':'remove-item'}" data-index="${index}" aria-label="Lebensmittel entfernen">${ico('trash',15)}</button></div><div class="food-picker"><label class="input-label" for="food-search-${kind}-${index}">Lebensmittel suchen</label><input id="food-search-${kind}-${index}" class="field food-search" type="search" data-${kind}-search="${index}" placeholder="z. B. Skyr, Reis, Pangasius" enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Lebensmittel suchen und auswählen" aria-controls="food-results-${kind}-${index}" aria-expanded="false"><div id="food-results-${kind}-${index}" class="food-result-container" hidden>${foodSuggestions('',index,editing)}</div></div><div class="parse-item-grid parse-item-grid-search"><div class="chosen-product">${f?`✓ ${esc(f.name)}`:'Produkt auswählen'}</div><input class="field" type="text" inputmode="decimal" value="${esc(item.quantity)}" data-${kind}-qty="${index}" aria-label="Menge"><select class="field" data-${kind}-unit="${index}" aria-label="Einheit">${['g','ml','piece'].map(u=>`<option value="${u}"${item.unit===u?' selected':''}>${u==='piece'?'Stk':u}</option>`).join('')}</select></div><div class="mini-macros">${t?`${n(t.kcal)} kcal · ${n(t.p)} P · ${n(t.c)} KH · ${n(t.f)} F`:'Bitte ein passendes Lebensmittel auswählen.'}</div>${item.review?`<div class="quality-label">⚠ ${esc(item.review)}</div>`:''}${f?.quality?`<div class="quality-label">⚠ ${esc(f.quality)}</div>`:''}</div>`;
}
function updateFoodSearch(el){
 const kind=el.hasAttribute('data-preview-search')?'preview':'edit';
 const ix=el.getAttribute(`data-${kind}-search`);
 const results=el.closest('.food-picker')?.querySelector('.food-result-container');
 if(!results)return;
 results.innerHTML=foodSuggestions(el.value,ix,kind==='edit');
 results.hidden=false;
 el.setAttribute('aria-expanded','true');
}
function hideFoodSearch(){document.querySelectorAll('.food-result-container').forEach(x=>x.hidden=true);document.querySelectorAll('[data-preview-search],[data-edit-search]').forEach(x=>x.setAttribute('aria-expanded','false'))}
function pickFood(btn){
 const kind=btn.dataset.foodContext,ix=Number(btn.dataset.foodIndex),id=btn.dataset.foodChoice;
 if(!Number.isInteger(ix)||!food(id))return;
 if(kind==='preview'&&preview?.items[ix]){updateItem(preview.items[ix],'food',id);preview.items=recalcItems(preview.items);rerenderPreview()}
 if(kind==='edit'&&editDraft?.items[ix]){updateItem(editDraft.items[ix],'food',id);editDraft.items=recalcItems(editDraft.items);const title=document.getElementById('edit-meal-title')?.value;if(title)editDraft.title=title;drawEditMeal()}
}
function focusLastFoodSearch(kind){const root=kind==='edit'?modalRoot:view;const arr=root.querySelectorAll(`[data-${kind}-search]`);const input=arr[arr.length-1];if(input){input.focus();updateFoodSearch(input)}}
function renderPreview(){const items=preview.items;const valid=items.length>0&&items.every(x=>x.foodId&&x.quantity>0);const totals=mealTotals(items.map(x=>{const f=food(x.foodId);return f?parser.foodCalc(f,x.quantity,x.unit):{}}));return `<section class="parse-card" id="preview-card"><div class="parse-head"><h3>${ico('check',17)} ${previewEditId?'Mahlzeit korrigieren':'Mahlzeit prüfen'}</h3><span class="pill-soft ${valid?'green':'amber'}">${valid?'Bereit':'Prüfen'}</span></div>${items.map((it,i)=>parseLine(it,i)).join('')}${preview.notes.length?`<div class="warning-box">${preview.notes.map(esc).join(' ')}</div>`:''}${preview.correctionPending?`<div class="hint-box"><strong>Welches Lebensmittel ersetzen?</strong><select class="field" id="correction-target" style="margin-top:7px">${preview.items.map((it,i)=>`<option value="${i}">${esc(it.label||'Unbekannt')} · ${n1(it.quantity)} ${esc(it.unit)}</option>`).join('')}</select><button class="secondary" style="margin-top:8px" data-action="apply-correction-target">Korrektur anwenden</button></div>`:''}<button class="link-btn" data-action="add-item">＋ Lebensmittel manuell hinzufügen</button>
 <section class="online-box"><strong>Produkt fehlt?</strong><button class="secondary" type="button" data-action="ask-chatgpt">${ico('message',16)} Mit ChatGPT prüfen</button><div class="online-row"><input id="online-query" class="field" placeholder="z. B. Netto Proteinriegel" aria-label="Online nach Produkt suchen"><button class="secondary" data-action="online-search" type="button">Suchen</button></div><div id="online-results"></div></section><div class="subtotal">${['kcal','p','c','f'].map((k,i)=>`<div><strong>${n(totals[k])}</strong><small>${['kcal','Protein','KH','Fett'][i]}</small></div>`).join('')}</div><div class="form-item" style="margin-top:13px"><label class="input-label" for="meal-name">Name der Mahlzeit</label><input id="meal-name" class="field" value="${esc(preview.title||'Mahlzeit')}" maxlength="90"></div><div class="row between"><button class="secondary" data-action="cancel-parse">Abbrechen</button><button class="primary" data-action="save-meal" ${!valid?'disabled':''}>${ico('check',16)} ${previewEditId?'Korrektur speichern':'Speichern'}</button></div></section>`}
function renderHistory(){const ts=Object.keys(db.days),mealdates=db.meals.map(m=>m.date),weightdates=db.weights.map(w=>w.date);const dates=[...new Set([...ts,...mealdates])].sort().reverse();const weeks=chartWeeks().filter(w=>w.date<=activeDate).slice(-8).reverse();let contents='';
 if(historyMode==='food'){contents=`<section class="card" style="padding:16px"><div class="section-top" style="margin:0 0 10px"><h2>Tagesübersicht</h2><span class="micro muted">${dates.length} Tage</span></div>${dates.length?dates.map(date=>{const t=total(date),type=dayType(date),legacy=day(date).legacy;return `<div class="history-card"><div><strong>${displayDate(date)}</strong><small>${type==='Training'?'Training':type==='Restday'?'Ruhetag':'Tagtyp offen'} · ${n(t.p)} g Protein${legacy?' · Import':''}</small></div><div class="row"><div class="cal num">${n(t.kcal)}</div><button class="icon-btn" data-action="view-date" data-date="${date}">${ico('chevronright',17)}</button></div></div>`}).join(''):empty('calendar','Noch kein Verlauf','Trage deine erste Mahlzeit ein.')}</section>`}
 else if(historyMode==='weight'){
 const weights=weightsValid().filter(w=>w.date<=activeDate),shown=filteredWeightRange(weights),last=shown.at(-1),first=shown[0];
 const change=shown.length>1?last.value-first.value:null;
 contents=`<div class="stats-grid"><div class="stat"><div class="value num">${weights.at(-1)?n1(weights.at(-1).value)+' kg':'—'}</div><div class="label">Letztes Gewicht</div></div><button type="button" class="stat stat-select" data-action="weight-range" aria-label="Zeitraum ändern, derzeit ${rangeLabel()}"><div class="stat-change"><span class="value num">${change===null?'—':(change>=0?'+':'')+n1(change)+' kg'}</span>${ico('chevronright',17)}</div><div class="label">${rangeLabel()} · Zeitraum wählen</div></button></div>
 <section class="card weight-card"><div class="section-top" style="margin:0 0 12px"><h2>Gewichtsverlauf</h2><button class="link-btn" type="button" data-action="weight">Eintragen +</button></div>${drawChart(shown)}</section>
 <section class="card weight-card"><h2 style="font-size:14px;margin:0 0 8px">Wochendurchschnitte</h2>${weeks.length?weeks.map(w=>`<div class="week-row"><span>ab ${displayDate(w.date).slice(0,5)}</span><span>${n1(w.mean)} kg</span><span>${w.count} / 7</span></div>`).join(''):empty('scale','Noch keine Messungen','')}</section>
 <section class="card weight-card"><div class="section-top" style="margin:0 0 10px"><h2>Einzelmessungen</h2></div>${[...db.weights].filter(w=>w.date<=activeDate).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,70).map(w=>`<div class="week-row" style="grid-template-columns:1fr 90px 45px"><span>${displayDate(w.date)}${w.confirmed===false?' ⚠':''}</span><span>${n1(w.value)} kg</span><button class="anchorbtn" data-action="weight-date" data-date="${esc(w.date)}">Ändern</button></div>`).join('')||empty('scale','Keine Werte','')}</section>`;
 }
 else{contents=`<section class="card" style="padding:16px"><div class="section-top" style="margin:0 0 10px"><h2>Tanita-Messungen</h2><span class="micro muted">${db.tanita.length} Einträge</span></div>${db.tanita.length?db.tanita.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(x=>`<div class="history-card"><div><strong>${displayDate(x.date)}</strong><small>${n1(x.kfa)} % KFA · ${n1(x.smm)} kg SMM</small></div><div class="cal num">${n1(x.weight)} kg</div></div>`).join(''):empty('scale','Noch keine Tanita-Daten','')}</section>`}
 return `<div class="eyebrow">Deine Entwicklung</div><h1 class="page-heading">Verlauf & Analysen</h1><div class="segmented" style="margin-bottom:15px"><button data-action="history-tab" data-mode="food" class="${historyMode==='food'?'selected':''}">Ernährung</button><button data-action="history-tab" data-mode="weight" class="${historyMode==='weight'?'selected':''}">Gewicht</button><button data-action="history-tab" data-mode="tanita" class="${historyMode==='tanita'?'selected':''}">Tanita</button></div>${contents}`}
function drawChart(weights){
 weightChartPoints=[];weightChartPointer=-1;
 if(!weights.length)return empty('chart','Keine Gewichte im Zeitraum','');
 const W=360,H=194,padX=18,top=31,bottom=H-22;
 let min=Math.min(...weights.map(x=>x.value)),max=Math.max(...weights.map(x=>x.value));
 if(max-min<.8){min-=.4;max+=.4}else{min-=.25;max+=.25}
 const start=Date.parse(plusDays(activeDate,-Number(weightRange)+1)+'T12:00:00Z');
 const finish=Date.parse(activeDate+'T12:00:00Z');const span=Math.max(1,finish-start);
 const points=weights.map(w=>({date:w.date,value:w.value,x:padX+(Date.parse(w.date+'T12:00:00Z')-start)/span*(W-padX*2),y:top+(max-w.value)/(max-min)*(bottom-top)}));
 weightChartPoints=points;
 const path=points.map((p,i)=>`${i?'L':'M'}${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ');
 const area=`${path} L${points.at(-1).x.toFixed(2)},${bottom} L${points[0].x.toFixed(2)},${bottom} Z`;
 const line=points.length>1?`<path d="${area}" fill="url(#enflame-weight-area)"/><path d="${path}" fill="none" stroke="#06b5c9" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>`:'';
 return `<div class="weight-chart-wrap" id="weight-chart-wrap"><div id="weight-tooltip" class="weight-chart-tooltip" role="status" aria-live="polite" hidden></div><svg id="weight-chart-svg" class="spark weight-chart" data-weight-chart="true" viewBox="0 0 ${W} ${H+16}" role="img" tabindex="0" aria-label="Gewichtsverlauf für ${rangeLabel()}, Messpunkt berühren oder mit Pfeiltasten auswählen"><defs><linearGradient id="enflame-weight-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#00b8cb" stop-opacity=".19"/><stop offset="1" stop-color="#00b8cb" stop-opacity="0"/></linearGradient></defs>${line}<line id="weight-cursor" x1="0" x2="0" y1="${top}" y2="${bottom}" stroke="#0b9ab2" stroke-width="1" stroke-dasharray="3 4" visibility="hidden"/><circle id="weight-focus-dot" cx="0" cy="0" r="6" fill="#06b5c9" stroke="white" stroke-width="2" visibility="hidden"/>${points.length===1?`<circle cx="${points[0].x}" cy="${points[0].y}" r="5" fill="#06b5c9"/>`:`<circle cx="${points.at(-1).x}" cy="${points.at(-1).y}" r="4.3" fill="#06b5c9" stroke="white" stroke-width="2"/>`}<text x="3" y="17" fill="#8ba4af" font-size="10">${n1(max)}</text><text x="3" y="${bottom+6}" fill="#8ba4af" font-size="10">${n1(min)}</text><text x="${padX}" y="${H+10}" fill="#8ba4af" font-size="10">${displayDate(plusDays(activeDate,-Number(weightRange)+1)).slice(0,5)}</text><text x="${W-padX}" y="${H+10}" text-anchor="end" fill="#8ba4af" font-size="10">${displayDate(activeDate).slice(0,5)}</text><rect x="0" y="0" width="${W}" height="${H}" fill="transparent"/></svg></div>`;
}
function showWeightPoint(index){
 const point=weightChartPoints[index],svg=document.getElementById('weight-chart-svg'),tip=document.getElementById('weight-tooltip');
 if(!point||!svg||!tip)return;
 weightChartPointer=index;
 tip.hidden=false;tip.textContent=`${displayDate(point.date)} · ${n1(point.value)} kg`;
 const bounds=svg.getBoundingClientRect(),wrap=svg.parentElement.getBoundingClientRect();
 const left=bounds.left-wrap.left+(point.x/360)*bounds.width;
 tip.style.left=`${Math.max(64,Math.min(wrap.width-64,left))}px`;
 const cursor=svg.querySelector('#weight-cursor'),dot=svg.querySelector('#weight-focus-dot');
 cursor.setAttribute('x1',point.x);cursor.setAttribute('x2',point.x);cursor.setAttribute('visibility','visible');
 dot.setAttribute('cx',point.x);dot.setAttribute('cy',point.y);dot.setAttribute('visibility','visible');
}
function hideWeightPoint(){
 weightChartPointer=-1;
 const tip=document.getElementById('weight-tooltip');if(tip)tip.hidden=true;
 const svg=document.getElementById('weight-chart-svg');
 svg?.querySelector('#weight-cursor')?.setAttribute('visibility','hidden');svg?.querySelector('#weight-focus-dot')?.setAttribute('visibility','hidden');
}
function nearestWeightPoint(clientX){
 const svg=document.getElementById('weight-chart-svg');if(!svg||!weightChartPoints.length)return;
 const rect=svg.getBoundingClientRect();const x=(clientX-rect.left)/rect.width*360;
 let best=0;for(let i=1;i<weightChartPoints.length;i++)if(Math.abs(weightChartPoints[i].x-x)<Math.abs(weightChartPoints[best].x-x))best=i;
 showWeightPoint(best);
}
function showWeightRange(){
 openModal('Zeitraum auswählen',`<div class="range-options">${WEIGHT_RANGES.map(r=>`<button type="button" class="range-option ${String(r.days)===weightRange?'selected':''}" data-modal="set-weight-range" data-range="${r.days}" aria-pressed="${String(r.days)===weightRange}">${r.label}${String(r.days)===weightRange?ico('check',18):''}</button>`).join('')}</div>`);
}
function renderSettings(){const s=db.settings;return `<div class="eyebrow">Dein persönlicher Bereich</div><h1 class="page-heading">Profil & Einstellungen</h1><div class="card settings-card"><h3>Deine Ziele</h3><div class="form-grid"><div class="form-item"><label class="input-label" for="goal-training">Training · kcal</label><input id="goal-training" class="field" type="number" min="500" max="10000" step="10" value="${s.training}"></div><div class="form-item"><label class="input-label" for="goal-rest">Ruhetag · kcal</label><input id="goal-rest" class="field" type="number" min="500" max="10000" step="10" value="${s.rest}"></div><div class="form-item"><label class="input-label" for="goal-p">Protein · g</label><input id="goal-p" class="field" type="number" min="0" max="500" value="${s.protein}"></div><div class="form-item"><label class="input-label" for="goal-f">Fett · g</label><input id="goal-f" class="field" type="number" min="0" max="500" value="${s.fat}"></div></div><button class="primary" data-action="save-goals">Ziele speichern</button></div><div class="card settings-card"><h3>Persönlicher Lebensmittelkatalog</h3><p>Bereits integriert: ${getFoods().length} Produkte und deine Favoriten.</p><h3>Eigenes Lebensmittel anlegen</h3><div class="form-item"><label class="input-label" for="custom-name">Produktname</label><input id="custom-name" class="field" placeholder="z. B. Mein Granola"></div><div class="form-grid"><div class="form-item"><label class="input-label" for="custom-kcal">kcal / 100 g</label><input id="custom-kcal" class="field" inputmode="decimal"></div><div class="form-item"><label class="input-label" for="custom-p">Protein / 100 g</label><input id="custom-p" class="field" inputmode="decimal"></div><div class="form-item"><label class="input-label" for="custom-c">KH / 100 g</label><input id="custom-c" class="field" inputmode="decimal"></div><div class="form-item"><label class="input-label" for="custom-f">Fett / 100 g</label><input id="custom-f" class="field" inputmode="decimal"></div></div><button class="secondary" data-action="save-custom">＋ Produkt speichern</button>${db.customFoods.length?`<div class="divider"></div>${db.customFoods.map(f=>`<div class="week-row" style="grid-template-columns:1fr 55px 62px"><span>${esc(f.name)}</span><span>${n(f.kcal)} kcal</span><button class="anchorbtn" data-action="delete-custom" data-id="${esc(f.id)}">Löschen</button></div>`).join('')}`:''}</div><div class="card settings-card"><h3>Gelernte Standardprodukte</h3><p>Wenn du eine falsche Erkennung manuell korrigierst, bevorzugt ENFLAME künftig diese Zuordnung.</p>${Object.entries(db.learnedAliases||{}).length?Object.entries(db.learnedAliases).map(([term,id])=>`<div class="week-row" style="grid-template-columns:1fr 1fr 45px"><span>${esc(term)}</span><span>${esc(food(id)?.name||'Gelöscht')}</span><button class="anchorbtn" data-action="delete-alias" data-term="${esc(term)}">X</button></div>`).join(''):'<p>Noch keine Korrekturen gespeichert.</p>'}</div><div class="card settings-card"><h3>Deine Daten sichern</h3><div class="scroll-actions" style="margin-top:13px"><button class="primary" data-action="export">${ico('download',16)} Daten exportieren</button><button class="secondary" data-action="import">${ico('upload',16)} JSON importieren</button></div><div class="divider"></div><h3>Google Sheets</h3><div class="scroll-actions"><button class="secondary" data-action="export-sheets-weight">Gewicht als CSV</button><button class="secondary" data-action="export-sheets-food">Ernährung als CSV</button><button class="secondary" data-action="open-sheets">Google Sheets öffnen</button></div><div class="divider"></div><button class="danger-btn" data-action="reset">Alle lokalen Daten löschen</button></div><div class="footnote edition-footer">ENFLAME Nutrition Personal Edition</div>`}
function render(){view.innerHTML=tab==='today'?renderToday():tab==='chat'?renderChat():tab==='history'?renderHistory():renderSettings();document.querySelectorAll('.nav-btn').forEach(el=>{el.classList.toggle('active',el.dataset.nav===tab)})}
function nav(t){tab=t;render();view.scrollTop=0}
function openModal(title,body){modalRoot.innerHTML=`<div class="modal-backdrop" data-dismiss="true"><section class="modal-panel" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="modal-head"><h2>${esc(title)}</h2><button class="modal-close" data-modal="close" aria-label="Schließen">✕</button></div>${body}</section></div>`;document.body.style.overflow='hidden'}
function closeModal(){modalRoot.innerHTML='';document.body.style.overflow=''}
function showDayType(){const t=dayType();openModal('Tagtyp wählen',`<div class="stack"><button class="${t==='Training'?'primary':'secondary'}" data-modal="set-type" data-type="Training">↗ Trainingstag · ${n(db.settings.training)} kcal</button><button class="${t==='Restday'?'primary':'secondary'}" data-modal="set-type" data-type="Restday">☾ Ruhetag · ${n(db.settings.rest)} kcal</button><div class="footnote">Die Auswahl gilt nur für den aktuell angezeigten Tag.</div></div>`)}
function showWeight(date=activeDate){weightDate=date;const w=weightOn(date);openModal('Morgengewicht',`<div class="eyebrow">${displayDate(date,true)}</div><div class="form-item" style="margin-top:15px"><label class="input-label" for="weight-input">Gewicht in kg</label><input id="weight-input" class="field" type="text" inputmode="decimal" placeholder="z. B. 65,6" value="${w?n1(w.value):''}"></div><div class="form-item"><label class="input-label" for="weight-note">Notiz (optional)</label><input id="weight-note" class="field" maxlength="120" value="${esc(w?.note||'')}"></div><div class="row between"><button class="secondary" data-modal="close">Abbrechen</button><button class="primary" data-modal="save-weight">${ico('check',16)} Speichern</button></div>${w?`<button class="danger-btn" style="margin-top:12px" data-modal="delete-weight">Messung löschen</button>`:''}`)}
function updateItem(item,field,value){if(field==='qty')item.quantity=toNum(value);else if(field==='unit')item.unit=value;else if(field==='food'){const priorId=item.foodId;const original=item.unknown?item.label:(item.sourceAlias||'');item.foodId=value;if(value&&value!==priorId&&original&&original.length<45&&!/\d/.test(original)){const phrase=parser.norm(original);if(phrase.length>=3){const parent=(preview?.items.includes(item)?preview:editDraft);if(parent){parent.pendingLearn??=[];parent.pendingLearn.push({term:phrase,foodId:value});}}}const f=food(value);item.label=f?f.name:item.label;if(f&&item.unit==='piece'&&f.unit!=='piece')item.unit=f.baseUnit==='ml'?'ml':'g';if(f&&f.unit==='piece'&&!item.quantity)item.quantity=1}return item}
function recalcItems(items){return items.map(x=>{const f=food(x.foodId);return {...x,...(f?parser.foodCalc(f,toNum(x.quantity),x.unit):{}),label:f?f.name:x.label}})}
async function onlineSearch(){
 const query=document.getElementById('online-query')?.value.trim();const root=document.getElementById('online-results');
 if(!root||!query||query.length<3){toast('Bitte mindestens drei Zeichen eingeben.');return}
 root.textContent='Suche läuft ...';onlineResults=[];
 try{
  const url='https://world.openfoodfacts.org/cgi/search.pl?search_terms='+encodeURIComponent(query)+'&search_simple=1&action=process&json=1&page_size=12&fields=code,product_name,brands,nutriments';
  const ctrl=new AbortController();const timeout=setTimeout(()=>ctrl.abort(),10000);
  let response;try{response=await fetch(url,{signal:ctrl.signal})}finally{clearTimeout(timeout)}
  if(!response.ok)throw Error('HTTP '+response.status);
  const data=await response.json();
  onlineResults=(data.products||[]).map((x,i)=>{const t=x.nutriments||{},k=Number(t['energy-kcal_100g']),p=Number(t.proteins_100g),c=Number(t.carbohydrates_100g),f=Number(t.fat_100g);
   if(!x.product_name||![k,p,c,f].every(Number.isFinite)||k<0||k>1000||Math.max(p,c,f)>100)return null;
   return{id:'off-'+String(x.code||i).replace(/[^0-9]/g,''),name:[x.product_name,x.brands].filter(Boolean).join(' · ').slice(0,100),aliases:[x.product_name],kcal:k,p,c,f,quality:'Open Food Facts – Angaben der Community, bitte Etikett prüfen',source:'Open Food Facts, ODbL, Code '+(x.code||'')};
  }).filter(Boolean).slice(0,8);
  if(!onlineResults.length){root.textContent='Keine ausreichend vollständigen Nährwerte gefunden. Du kannst das Lebensmittel unter Profil selbst anlegen.';return}
  root.innerHTML=onlineResults.map((x,i)=>`<button type="button" class="online-result" data-action="online-add" data-index="${i}"><span><strong>${esc(x.name)}</strong><small>${n(x.kcal)} kcal · ${n(x.p)} P · ${n(x.c)} KH · ${n(x.f)} F / 100 g</small></span><span>＋</span></button>`).join('');
 }catch(e){root.textContent='Online-Suche derzeit nicht erreichbar. Deine offline gespeicherten Lebensmittel funktionieren weiter.'}
}
function addOnlineFood(index){const f=onlineResults[index];if(!f)return;
 if(!confirm('Produkt „'+f.name+'“ in deinen persönlichen Katalog übernehmen? Verpackungswerte bitte prüfen.'))return;
 const existing=db.customFoods.find(x=>x.id===f.id);if(existing)Object.assign(existing,f);else db.customFoods.push(f);
 if(preview){let ix=preview.items.findIndex(x=>!x.foodId);if(ix<0)preview.items.push({foodId:f.id,label:f.name,quantity:100,unit:'g'});else{const item=preview.items[ix];item.foodId=f.id;item.label=f.name;item.unknown=false;}}
 save();rerenderPreview();toast('Produkt übernommen. Menge prüfen und Mahlzeit bestätigen.');
}
// Import a ChatGPT-verified per-ingredient JSON into a review preview, never directly into the log.
// This is an explicit clipboard transfer, not account/session synchronization and no API call is made.
let lastChatGptPrompt='';
function makeChatGptRequest(){
 const typed=document.getElementById('chat-input')?.value?.trim()||'';
 const spoken=(typed||previewText||'').trim();
 const unresolved=(preview?.items||[]).filter(x=>!x.foodId).map(x=>`${x.quantity} ${x.unit} ${x.label}`).join('; ');
 return `ENFLAME NUTRITION – IMPORT FÜR MEIN PRIVATES ERNÄHRUNGSTRACKING.
Bitte werte NUR meine unten angegebene Mahlzeit aus. Ich diktiere in der ChatGPT-App unmittelbar nach diesem Text (oder die Mahlzeit steht bereits unten).

WICHTIG:
1. Entferne Füllwörter und korrigiere eindeutige Diktatfehler. Bei Selbstkorrekturen (z. B. „100 Gramm, nein 300 Gramm Skyr“) zählt nur die endgültige Angabe; bei „nochmal“ sind es zwei Portionen.
2. Grammangaben zu Reis, Nudeln, Getreide, Fleisch und Fisch beziehen sich standardmäßig auf ROH/UNGEKOCHT, sofern ich nichts anderes sage. Mengen niemals doppelt erfassen.
3. Verwende die tatsächlich gegessene Menge und rechne kcal, Protein, Kohlenhydrate und Fett für JEDE Position. Packungsgewichte sind nicht automatisch Verzehrmengen.
4. Nutze exakte Herstellerwerte, wenn Produkt und Werte zuverlässig feststehen. Andernfalls verwende nachvollziehbare durchschnittliche Referenzwerte und ergänze „(geschätzt)“ am Produktnamen. Erfinde keine konkreten Markenwerte.
5. Gib als Antwort AUSSCHLIESSLICH ein einziges gültiges JSON-Objekt aus, ohne Markdown, ohne Codeblock, ohne Erklärung und ohne Gesamtsummen außerhalb des JSON. Alle Nährwertfelder sind Zahlen, keine Strings. Jedes Lebensmittel ist ein eigenes items-Element.
6. Erlaube als unit ausschließlich „g“ oder „ml“. Stückportionen in geschätzte/angegebene Gramm umrechnen und gegebenenfalls im Namen kennzeichnen.
7. Wenn Produkt oder Gewicht ungeklärt sind, schätze konservativ und kennzeichne „(geschätzt)“, statt exakte Sicherheit vorzutäuschen.

EXAKTES IMPORTSCHEMA:
{"schema":"enflame-meal-v1","date":"${activeDate}","title":"Mahlzeit","items":[{"name":"Produktname","quantity":100,"unit":"g","kcal":100,"protein":10,"carbs":10,"fat":2}]}
Datum unbedingt ${activeDate} beibehalten, außer ich gebe ausdrücklich ein anderes Datum an. Nährwerte pro tatsächlich erfasster Menge (NICHT pro 100 g). Keine Nullwerte als Platzhalter.

MEINE LEBENSMITTEL UND MENGEN: ${spoken}${unresolved?' / Unklare Wörter aus ENFLAME: '+unresolved:''}`;
}
function showChatPromptModal(prompt){
 openModal('ChatGPT-App vorbereiten',`<div class="bridge-steps"><strong>1.</strong> Auftrag in ChatGPT einfügen.<br><strong>2.</strong> Deine Lebensmittel am Ende diktieren und senden.<br><strong>3.</strong> Die JSON-Antwort kopieren und in ENFLAME bei „Antwort einfügen“ übernehmen.</div><div class="bridge-launch-actions"><a class="primary bridge-native-link" href="chatgpt://" aria-label="Installierte ChatGPT-App öffnen">ChatGPT-App öffnen ${ico('chevronright',16)}</a><button type="button" class="secondary" data-modal="bridge-copy">Auftrag kopieren</button></div><textarea class="field bridge-prompt-preview" id="bridge-fallback-text" readonly rows="4" aria-label="Kopierfertiger ENFLAME-Auftrag">${esc(prompt)}</textarea><p class="bridge-fallback-note">Falls iOS den App-Link nicht öffnet, starte ChatGPT über dein App-Icon. Der Auftrag ist zum Einfügen vorbereitet.</p>`);
}
function askChatGpt(){
 const prompt=makeChatGptRequest();
 lastChatGptPrompt=prompt;
 // Clipboard write begins inside the real user click. The native deep link is
 // a SECOND, explicit user tap, not a popup or an unsupported web URL.
 const copying=navigator.clipboard?.writeText?navigator.clipboard.writeText(prompt):Promise.reject(new Error('clipboard unavailable'));
 showChatPromptModal(prompt);
 copying.then(()=>toast('ENFLAME-Auftrag kopiert. Jetzt ChatGPT-App öffnen.'),()=>toast('Auftrag bereit. Bitte „Auftrag kopieren“ antippen.'));
}
function showChatGptResult(){
 const details=document.getElementById('chatgpt-bridge');
 if(details)details.open=true;
 const panel=document.getElementById('bridge-import-panel');
 if(panel)panel.hidden=false;
 const ta=document.getElementById('chatgpt-import-input');
 const result=navigator.clipboard?.readText?navigator.clipboard.readText():Promise.reject(new Error('no clipboard access'));
 result.then(value=>{if(ta&&value&&(/^\s*\{|^\s*```/.test(value)))ta.value=value;},()=>{});
}
function parseChatGptPayload(text){
 let raw=String(text||'').trim();
 raw=raw.replace(/^```(?:json)?\s*/i,'').replace(/\s*```\s*$/,'').trim();
 if(raw.length>16000)throw Error('Import ist zu groß.');
 let data;try{data=JSON.parse(raw)}catch{throw Error('Bitte die vollständige ENFLAME-JSON aus ChatGPT einfügen.');}
 if(data?.schema!=='enflame-meal-v1'||!Array.isArray(data.items)||!data.items.length||data.items.length>25)throw Error('Falsches Format oder zu viele Lebensmittel.');
 if(data.date){
   const dt=new Date(data.date+'T12:00:00Z');
   if(!/^\d{4}-\d{2}-\d{2}$/.test(data.date)||Number.isNaN(dt.getTime())||dt.toISOString().slice(0,10)!==data.date)throw Error('Ungültiges Datum.');
 }
 const clean=[];
 for(const row of data.items){
   if(!row||typeof row.name!=='string'||row.name.trim().length<2||row.name.length>90)throw Error('Ungültiger Lebensmittelname.');
   const quantity=Number(row.quantity),unit=row.unit;
   if(!Number.isFinite(quantity)||quantity<=0||quantity>2000||!['g','ml'].includes(unit))throw Error('Menge muss in Gramm oder Milliliter vorliegen.');
   const macro=[row.kcal,row.protein,row.carbs,row.fat].map(Number);
   if(macro.some(x=>!Number.isFinite(x)||x<0))throw Error('Nährwerte fehlen oder sind ungültig.');
   const [kcal,p,c,f]=macro;
   if(kcal/quantity*100>1000||Math.max(p,c,f)/quantity*100>100||kcal>12000)throw Error('Unplausible Nährwerte.');
   clean.push({name:row.name.trim(),quantity,unit,kcal,p,c,f});
 }
 return{date:data.date||activeDate,title:typeof data.title==='string'?data.title.slice(0,90):'Mahlzeit aus ChatGPT',items:clean};
}
function importChatGptMeal(){
 const input=document.getElementById('chatgpt-import-input');
 if(!input?.value.trim()){toast('Bitte zuerst die ENFLAME-JSON einfügen.');return}
 let data;try{data=parseChatGptPayload(input.value)}catch(e){toast(e.message||'Ungültiges Format.');return}
 if(preview&& !confirm('Die bisherige ungespeicherte Vorschau durch den ChatGPT-Import ersetzen?'))return;
 if(db.meals.some(m=>m.date===data.date&&m.title===data.title&&m.items.length===data.items.length)){
   if(!confirm('Am selben Tag gibt es bereits eine ähnliche Mahlzeit. Trotzdem importieren?'))return;
 }
 pendingChatFoods=[];
 const prefix='chat-'+Date.now()+'-'+Math.random().toString(36).slice(2,7);
 const items=[];
 data.items.forEach((v,i)=>{
   // Store per-100 g or ml nutrition and use the exact spoken/raw quantity. The app reviews all macros before saving.
   const ratio=100/v.quantity, id=prefix+'-'+i;
   const values={kcal:v.kcal*ratio,p:v.p*ratio,c:v.c*ratio,f:v.f*ratio};
   // Reuse a previously confirmed identical ChatGPT product instead of adding duplicate catalog rows.
   const matched=[...db.customFoods,...pendingChatFoods].find(x=>x.source==='ChatGPT Übertragung'&&parser.norm(x.name)===parser.norm(v.name)&&x.baseUnit===v.unit&&
     ['kcal','p','c','f'].every(k=>Math.abs(Number(x[k])-values[k])<0.015));
   const f=matched||{id,name:v.name,aliases:[v.name],...values,
     baseUnit:v.unit,quality:'Übertragung aus ChatGPT: Produkt und Nährwerte vor dem Speichern kontrollieren.',source:'ChatGPT Übertragung'};
   if(!matched)pendingChatFoods.push(f);
   items.push({...parser.foodCalc(f,v.quantity,v.unit),foodId:f.id,label:v.name,quantity:v.quantity,unit:v.unit,review:'ChatGPT-Übertragung – Nährwerte prüfen'});
 });
 activeDate=data.date;previewEditId=null;previewText='ChatGPT-Import · '+data.title;
 preview={title:data.title,items,notes:['Aus ChatGPT übernommen. Bitte die Nährwerte mit Verpackung bzw. zuverlässigen Referenzwerten abgleichen.'],pendingLearn:[]};
 nav('chat');document.getElementById('preview-card')?.scrollIntoView({block:'nearest'});
 toast('Import übernommen. Alle Positionen vor dem Speichern prüfen.');
}
function doParse(){
 const input=document.getElementById('chat-input'),text=input?.value.trim();
 hideFoodSearch();
 if(document.activeElement&&typeof document.activeElement.blur==='function')document.activeElement.blur();
 if(!text){toast('Bitte zuerst Lebensmittel eingeben.');input?.focus();return}
 const correction=parser.isCorrection(text);
 if(correction){
   let base=preview?.items,baseTitle=preview?.title||'Mahlzeit';
   if(!base){
     const last=dateMeals().at(-1);
     if(!last){toast('Noch keine Mahlzeit zum Korrigieren. Bitte eine vollständige Mahlzeit diktieren.');return}
     base=structuredClone(last.items);baseTitle=last.title;previewEditId=last.id;
   }
   const fix=parser.applyCorrection(base,text,getFoods());
   if(fix.applied){
     preview={items:fix.items,notes:fix.notes,title:baseTitle,pendingLearn:[...(preview?.pendingLearn||[])],correctionPending:null};
     if(fix.oldLabel&&fix.newFoodId)preview.pendingLearn.push({term:fix.oldLabel,foodId:fix.newFoodId});
     previewText=(previewEditId?db.meals.find(x=>x.id===previewEditId)?.raw||'':previewText)+' | Korrektur: '+text;
     toast('Sprachkorrektur erkannt. Bitte prüfen und speichern.');
   }else{
     preview={items:base,notes:fix.notes,title:baseTitle,pendingLearn:preview?.pendingLearn||[],correctionPending:fix.replacement?fix:null};
     toast('Bitte angeben, welche Position ersetzt werden soll.');
   }
 }else{
   pendingChatFoods=[];previewEditId=null;previewText=text;preview=parser.parse(text,getFoods());preview.title='Mahlzeit';preview.pendingLearn=[];
 }
 render();document.getElementById('preview-card')?.scrollIntoView({block:'nearest',behavior:'auto'});
}
function rerenderPreview(){const card=document.getElementById('preview-card');if(!card||!preview)return;const title=document.getElementById('meal-name')?.value;preview.title=title||preview.title;card.outerHTML=renderPreview()}
function refreshMacroPreview(scope,items){const holder=scope?.querySelector('.subtotal');if(!holder)return;const totals=mealTotals(recalcItems(items));holder.innerHTML=['kcal','p','c','f'].map((k,i)=>`<div><strong>${n(totals[k])}</strong><small>${['kcal','Protein','KH','Fett'][i]}</small></div>`).join('');scope.querySelectorAll('.parse-item').forEach((el,i)=>{const t=food(items[i]?.foodId)?parser.foodCalc(food(items[i].foodId),items[i].quantity,items[i].unit):null;const label=el.querySelector('.mini-macros');if(label)label.textContent=t?`${n(t.kcal)} kcal · ${n(t.p)} P · ${n(t.c)} KH · ${n(t.f)} F`:'Bitte ein passendes Lebensmittel auswählen.'});const btn=scope.querySelector('[data-action=save-meal]');if(btn)btn.disabled=!items.length||items.some(x=>!x.foodId||!Number.isFinite(x.quantity)||x.quantity<=0)}
function saveMeal(){
 if(!preview?.items.length||preview.items.some(it=>!it.foodId||!Number.isFinite(it.quantity)||it.quantity<=0)){toast('Bitte alle Lebensmittel und Mengen prüfen.');return}
 const items=recalcItems(preview.items),title=(document.getElementById('meal-name')?.value||preview.title||'Mahlzeit').trim().slice(0,90);
 const warnings=items.filter(it=>it.review||food(it.foodId)?.quality).length;
 if(warnings&&!confirm(`${warnings} Lebensmittel haben unbestätigte bzw. geschätzte Produktwerte. Hast du die Angaben geprüft und möchtest du sie so speichern?`))return;
 for(const f of pendingChatFoods){if(preview.items.some(i=>i.foodId===f.id)&&!db.customFoods.some(existing=>existing.id===f.id))db.customFoods.push(f)}
 pendingChatFoods=[];
 if(previewEditId){const ix=db.meals.findIndex(m=>m.id===previewEditId);if(ix<0){toast('Originalmahlzeit fehlt – nichts geändert.');return}db.meals[ix]={...db.meals[ix],title,items,raw:previewText,updatedAt:new Date().toISOString()}}
 else db.meals.push({id:`m-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,date:activeDate,createdAt:new Date().toISOString(),title,raw:previewText,items});
 // Learning requires the user's explicit consent: e.g. "Bier" can be a real beverage.
 for(const learned of preview.pendingLearn||[]){
   const term=parser.norm(learned.term),target=food(learned.foodId);
   if(!target||term.length<3||term.length>55||/\d/.test(term)||term===parser.norm(target.name))continue;
   if(confirm(`Diktierfehler „${term}“ künftig als „${target.name}“ erkennen? Dies gilt nur auf diesem Gerät und kann unter Profil zurückgesetzt werden.`)){
     db.learnedAliases[term]=target.id;
   }
 }
 if(!save())return;
 preview=null;previewText='';previewEditId=null;nav('today');toast('Mahlzeit gespeichert – Tagesbilanz aktualisiert.');
}
let editDraft=null;
function showEditMeal(id){const meal=db.meals.find(x=>x.id===id);if(!meal)return;editMealId=id;editDraft=structuredClone(meal);drawEditMeal()}
function drawEditMeal(){if(!editDraft)return;const items=editDraft.items,tot=mealTotals(recalcItems(items));openModal('Mahlzeit bearbeiten',`<div class="form-item"><label class="input-label" for="edit-meal-title">Name</label><input id="edit-meal-title" class="field" maxlength="90" value="${esc(editDraft.title)}"></div>${items.map((it,i)=>parseLine(it,i,true)).join('')}<button class="link-btn" data-modal="add-edit-item">＋ Lebensmittel hinzufügen</button><div class="subtotal">${['kcal','p','c','f'].map((k,i)=>`<div><strong>${n(tot[k])}</strong><small>${['kcal','Protein','KH','Fett'][i]}</small></div>`).join('')}</div><div class="row between" style="margin-top:15px"><button class="danger-btn" data-modal="delete-meal">Löschen</button><button class="primary" data-modal="save-edit">Änderungen speichern</button></div>`)}
function showLegacy(){const z=day().legacy;if(!z)return;openModal('Importierten Tageswert',`<div class="warning-box">Das ist ein historischer Tagesgesamtwert aus Google Sheets. Einzelne Zutaten fehlen. Änderungen bitte nicht mit neuen Mahlzeiten doppelt erfassen.</div><div class="form-grid" style="margin-top:14px">${[['kcal','Kalorien'],['p','Protein'],['c','Kohlenhydrate'],['f','Fett']].map(([key,title])=>`<div class="form-item"><label class="input-label" for="legacy-${key}">${title}</label><input class="field" id="legacy-${key}" inputmode="decimal" value="${n1(z[key])}"></div>`).join('')}</div><div class="row between"><button class="danger-btn" data-modal="delete-legacy">Entfernen</button><button class="primary" data-modal="save-legacy">Speichern</button></div>`)}
function exportData(){const j={...db,exportedAt:new Date().toISOString()};const blob=new Blob([JSON.stringify(j,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`ENFLAME_Backup_${dateToday()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);toast('Backup wird heruntergeladen. Bitte sicher aufbewahren.');}
const GOOGLE_SHEET_URL='https://docs.google.com/spreadsheets/d/1m6H6JizZe9R3nGQi1dtaA4NA1SerkV1GZz-p7v7PIfI/edit';
function downloadCsv(filename,rows){const quote=x=>'"'+String(x??'').replace(/"/g,'""')+'"';const csv='\ufeff'+rows.map(row=>row.map(quote).join(';')).join('\r\n');const blob=new Blob([csv],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
function exportSheets(kind){
 if(kind==='weight'){
   downloadCsv('ENFLAME_GoogleSheets_Gewicht_'+dateToday()+'.csv',[['Datum','Morgengewicht (kg)','Status / Notiz'],...db.weights.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(x=>[x.date,x.value,x.confirmed===false?'Vorläufig':x.note||'Bestätigt'])]);
 }else{
   const dates=[...new Set([...Object.keys(db.days),...db.meals.map(m=>m.date)])].sort();
   downloadCsv('ENFLAME_GoogleSheets_Ernaehrung_'+dateToday()+'.csv',[['Datum','Tagtyp','Kalorien (kcal)','Protein (g)','Kohlenhydrate (g)','Fett (g)','Status','Unsicherheit'],...dates.map(d=>{const t=total(d),legacy=db.days[d]?.legacy;return[d,dayType(d),Math.round(t.kcal*10)/10,Math.round(t.p*10)/10,Math.round(t.c*10)/10,Math.round(t.f*10)/10,legacy?.status||'Erfasst',legacy?.note||'Lokale ENFLAME-Daten; Produktangaben ggf. geschätzt']})]);
 }
 toast('CSV exportiert. In Google Sheets über Datei → Importieren übernehmen.');
}
function mergeData(old,imp){const merged=structuredClone(old);for(const [date,dd] of Object.entries(imp.days||{})){if(!/^\d{4}-\d{2}-\d{2}$/.test(date))continue;const ours=merged.days[date]||{};merged.days[date]={...dd,...ours,legacy:ours.legacy||dd.legacy,type:ours.type||dd.type||''}}
 const existingMeal=new Set(merged.meals.map(x=>x.id));for(const m of imp.meals||[]){if(m?.id&&/^\d{4}-\d{2}-\d{2}$/.test(m.date||'')&&!existingMeal.has(m.id)&&Array.isArray(m.items)){merged.meals.push(m);existingMeal.add(m.id)}}
 const ww=new Map((imp.weights||[]).filter(w=>/^\d{4}-\d{2}-\d{2}$/.test(w.date||'')&&Number.isFinite(w.value)).map(w=>[w.date,w]));for(const w of merged.weights)ww.set(w.date,w);merged.weights=[...ww.values()].sort((a,b)=>a.date.localeCompare(b.date));
 const tt=new Map((imp.tanita||[]).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x.date||'')).map(x=>[x.date,x]));for(const x of merged.tanita)tt.set(x.date,x);merged.tanita=[...tt.values()].sort((a,b)=>a.date.localeCompare(b.date));
 const ff=new Map((imp.customFoods||[]).filter(x=>x.id&&x.name).map(x=>[x.id,x]));for(const x of merged.customFoods)ff.set(x.id,x);merged.customFoods=[...ff.values()];merged.learnedAliases={...(imp.learnedAliases||{}),...(old.learnedAliases||{})};return merged}
function setType(type){db.days[activeDate]={...day(),type};save();closeModal();render();toast(type==='Training'?'Trainingstag gespeichert.':'Ruhetag gespeichert.')}
function modalEvent(a,btn){if(a==='close'){closeModal();return}if(a==='set-weight-range'){changeWeightRange(btn.dataset.range);return}if(a==='bridge-copy'){const field=document.getElementById('bridge-fallback-text');if(!field)return;const value=lastChatGptPrompt||field.value;const task=navigator.clipboard?.writeText?navigator.clipboard.writeText(value):Promise.reject(Error('clipboard'));task.then(()=>toast('Auftrag kopiert.'),()=>{field.focus();field.select();toast('Text markiert – bitte Kopieren wählen.')});return}if(a==='set-type'){setType(btn.dataset.type);return}if(a==='save-weight'){const val=toNum(document.getElementById('weight-input').value);if(!Number.isFinite(val)||val<30||val>400){toast('Bitte ein realistisches Gewicht (30–400 kg) eingeben.');return}const note=document.getElementById('weight-note').value.slice(0,120),idx=db.weights.findIndex(w=>w.date===weightDate);const w={date:weightDate,value:val,confirmed:true,note};if(idx>=0)db.weights[idx]=w;else db.weights.push(w);save();closeModal();render();toast('Morgengewicht gespeichert.');return}
 if(a==='delete-weight'){if(!confirm('Diese Gewichtsmessung wirklich löschen?'))return;db.weights=db.weights.filter(w=>w.date!==weightDate);save();closeModal();render();return}
 if(a==='save-edit'){const title=document.getElementById('edit-meal-title').value.trim().slice(0,90);if(!editDraft.items.length||editDraft.items.some(x=>!x.foodId||!x.quantity||x.quantity<=0)){toast('Mindestens ein gültiges Lebensmittel erforderlich.');return}const idx=db.meals.findIndex(m=>m.id===editMealId);if(idx>=0){db.meals[idx]={...editDraft,title:title||'Mahlzeit',items:recalcItems(editDraft.items)};for(const x of editDraft.pendingLearn||[]){const f=food(x.foodId);if(f&&confirm(`„${x.term}“ künftig als „${f.name}“ merken?`))db.learnedAliases[parser.norm(x.term)]=x.foodId}save()}closeModal();render();toast('Mahlzeit aktualisiert.');return}
 if(a==='delete-meal'){if(!confirm('Diese Mahlzeit wirklich löschen?'))return;db.meals=db.meals.filter(m=>m.id!==editMealId);save();closeModal();render();toast('Mahlzeit gelöscht.');return}
 if(a==='add-edit-item'){editDraft.items.push({foodId:'',quantity:100,unit:'g',label:'Neues Lebensmittel',unknown:true});drawEditMeal();focusLastFoodSearch('edit');return}
 if(a==='save-legacy'){const o={};for(const k of ['kcal','p','c','f']){o[k]=toNum(document.getElementById('legacy-'+k)?.value);if(!Number.isFinite(o[k])||o[k]<0){toast('Bitte gültige Nährwerte eingeben.');return}}db.days[activeDate]={...day(),legacy:{...day().legacy,...o}};save();closeModal();render();toast('Tageswert aktualisiert.');return}
 if(a==='delete-legacy'){if(!confirm('Importierten Tageswert entfernen?'))return;const d={...day()};delete d.legacy;db.days[activeDate]=d;save();closeModal();render();return}}
view.addEventListener('click',event=>{const choice=event.target.closest('[data-food-choice]');if(choice){pickFood(choice);return}const btn=event.target.closest('[data-action]');if(!btn)return;const a=btn.dataset.action;
 if(a==='date-prev'||a==='date-next'){activeDate=plusDays(activeDate,a==='date-prev'?-1:1);preview=null;render();return}
 if(a==='day-type'){showDayType();return}if(a==='chat'){nav('chat');return}if(a==='settings'){nav('settings');return}if(a==='weight'){showWeight();return}if(a==='weight-date'){showWeight(btn.dataset.date);return}
 if(a==='weight-range'){showWeightRange();return}if(a==='ask-chatgpt'){askChatGpt();return}if(a==='bridge-show-import'){showChatGptResult();return}if(a==='paste-chatgpt'){(async()=>{try{const content=await navigator.clipboard.readText();const ta=document.getElementById('chatgpt-import-input');if(ta){ta.value=content;toast('Eingefügt. Jetzt „Mahlzeit prüfen“ antippen.')}}catch(e){toast('Zwischenablage-Zugriff nicht erlaubt. Bitte Textfeld antippen und manuell einfügen.')}})();return}if(a==='import-chatgpt'){importChatGptMeal();return}if(a==='online-search'){onlineSearch();return}if(a==='online-add'){addOnlineFood(Number(btn.dataset.index));return}if(a==='parse'){doParse();return}if(a==='apply-correction-target'){const ix=Number(document.getElementById('correction-target')?.value),replacement=preview?.correctionPending?.replacement;if(preview&&replacement&&Number.isInteger(ix)&&preview.items[ix]){const old=preview.items[ix];preview.pendingLearn??=[];preview.pendingLearn.push({term:old.label,foodId:replacement.foodId});preview.items[ix]={...replacement,correctedFrom:old.label};preview.notes=['Manuelle Zuordnung der Sprachkorrektur – bitte prüfen.'];preview.correctionPending=null;rerenderPreview();}return}if(a==='cancel-parse'){preview=null;previewText='';previewEditId=null;pendingChatFoods=[];render();return}if(a==='save-meal'){saveMeal();return}if(a==='edit-meal'){showEditMeal(btn.dataset.id);return}if(a==='edit-legacy'){showLegacy();return}
 if(a==='remove-item'){preview.items.splice(+btn.dataset.index,1);rerenderPreview();return}if(a==='add-item'){preview.items.push({foodId:'',quantity:100,unit:'g',label:'Neues Lebensmittel',unknown:true});rerenderPreview();focusLastFoodSearch('preview');return}
 if(a==='history-tab'){historyMode=btn.dataset.mode;render();return}if(a==='view-date'){activeDate=btn.dataset.date;nav('today');return}
 if(a==='save-goals'){const vals={training:Number(document.getElementById('goal-training').value),rest:Number(document.getElementById('goal-rest').value),protein:Number(document.getElementById('goal-p').value),fat:Number(document.getElementById('goal-f').value)};if(!Object.values(vals).every(Number.isFinite)||vals.training<500||vals.training>10000||vals.rest<500||vals.rest>10000||vals.protein<0||vals.fat<0||Math.min(vals.training,vals.rest)<vals.protein*4+vals.fat*9){toast('Bitte Ziele und Makros prüfen.');return}Object.assign(db.settings,vals);save();render();toast('Ziele gespeichert.');return}
 if(a==='save-custom'){const name=document.getElementById('custom-name').value.trim();const vals={kcal:toNum(document.getElementById('custom-kcal').value),p:toNum(document.getElementById('custom-p').value),c:toNum(document.getElementById('custom-c').value),f:toNum(document.getElementById('custom-f').value)};if(!name||name.length>90||Object.values(vals).some(v=>!Number.isFinite(v)||v<0||v>1000)){toast('Bitte Produktnamen und gültige Nährwerte eingeben.');return}db.customFoods.push({id:'custom-'+Date.now(),name,aliases:[name],...vals});save();render();toast('Lebensmittel im Katalog gespeichert.');return}
 if(a==='delete-alias'){delete db.learnedAliases[btn.dataset.term];save();render();toast('Standardzuordnung gelöscht.');return}
 if(a==='delete-custom'){if(db.meals.some(m=>m.items.some(x=>x.foodId===btn.dataset.id))){toast('Produkt wird bereits verwendet. Bitte nicht löschen.');return}if(!confirm('Dieses Lebensmittel aus dem Katalog löschen?'))return;db.customFoods=db.customFoods.filter(x=>x.id!==btn.dataset.id);save();render();return}
 if(a==='export-sheets-weight'){exportSheets('weight');return}if(a==='export-sheets-food'){exportSheets('food');return}if(a==='open-sheets'){window.open(GOOGLE_SHEET_URL,'_blank','noopener,noreferrer');return}if(a==='export'){exportData();return}if(a==='import'){document.getElementById('import-file').click();return}
 if(a==='reset'){if(!confirm('Alle Daten unwiderruflich löschen? Bitte vorher Backup exportieren.'))return;if(!confirm('Wirklich ALLE lokalen Trackingdaten löschen?'))return;db=makeDefault();save();activeDate=dateToday();nav('today');toast('Alle lokalen Daten wurden gelöscht.');return}
});
view.addEventListener('input',event=>{const el=event.target;
 if(preview&&el.hasAttribute('data-preview-search')){updateFoodSearch(el);return;}
 if(preview&&el.hasAttribute('data-preview-qty')){const i=Number(el.getAttribute('data-preview-qty'));updateItem(preview.items[i],'qty',el.value);refreshMacroPreview(document.getElementById('preview-card'),preview.items)}});
view.addEventListener('change',event=>{const el=event.target;
 if(el.id==='date-picker'){if(/^\d{4}-\d{2}-\d{2}$/.test(el.value)){activeDate=el.value;preview=null;render()}return}
 if(!preview)return;const itemKey=['preview-food','preview-unit'].find(k=>el.hasAttribute('data-'+k));if(itemKey){const index=Number(el.getAttribute('data-'+itemKey)),field=itemKey.split('-')[1];updateItem(preview.items[index],field,el.value);preview.items=recalcItems(preview.items);rerenderPreview()}
});
modalRoot.addEventListener('click',event=>{if(event.target.closest('.bridge-native-link')){setTimeout(()=>{if(modalRoot.firstElementChild)closeModal()},350);return}const choice=event.target.closest('[data-food-choice]');if(choice){pickFood(choice);return}if(event.target?.dataset?.dismiss){closeModal();return}const btn=event.target.closest('[data-modal]');if(btn)modalEvent(btn.dataset.modal,btn)});
modalRoot.addEventListener('input',event=>{if(!editDraft)return;const el=event.target;
 if(el.hasAttribute('data-edit-search')){updateFoodSearch(el);return;}
if(el.id==='edit-meal-title'){editDraft.title=el.value;return}if(el.hasAttribute('data-edit-qty')){const i=Number(el.getAttribute('data-edit-qty'));updateItem(editDraft.items[i],'qty',el.value);refreshMacroPreview(document.querySelector('.modal-panel'),editDraft.items)}});
modalRoot.addEventListener('change',event=>{if(!editDraft)return;const el=event.target;const k=['edit-food','edit-unit'].find(k=>el.hasAttribute('data-'+k));if(!k)return;updateItem(editDraft.items[Number(el.getAttribute('data-'+k))],k.split('-')[1],el.value);editDraft.items=recalcItems(editDraft.items);const title=document.getElementById('edit-meal-title')?.value;if(title)editDraft.title=title;drawEditMeal()});
modalRoot.addEventListener('click',event=>{const btn=event.target.closest('[data-action="remove-edit-item"]');if(btn){editDraft.items.splice(+btn.dataset.index,1);drawEditMeal()}});

// iPhone/Safari can swallow the first tap while the keyboard is open.
// Trigger buttons on touch pointer-down so actions like "Auswerten" always respond immediately.
let fastTapAt=0,fastTapRecord=null;
// A synthetic click on pointerdown must suppress the later native touch click.
// Otherwise one tap can unintentionally save a meal twice.
document.addEventListener('click',event=>{
 if(!event.isTrusted||!fastTapRecord)return;
 const elapsed=Date.now()-fastTapRecord.time;
 if(elapsed>0&&elapsed<380&&(!('pointerId' in event)||event.pointerId===fastTapRecord.pointerId)){
  event.preventDefault();event.stopImmediatePropagation();fastTapRecord=null;
 }
},true);
function enableFastTap(root){
 if(!root)return;
 root.addEventListener('pointerdown',event=>{
  if(event.pointerType!=='touch')return;
  const target=event.target.closest('[data-action],[data-food-choice],[data-modal],[data-nav]');
  if(!target||event.target.closest('input,textarea,select'))return;
  const now=Date.now();
  if(now-fastTapAt<320)return;
  fastTapAt=now;
  fastTapRecord={time:now,pointerId:event.pointerId};
  event.preventDefault();
  target.click();
 },{passive:false});
}
enableFastTap(view);
enableFastTap(modalRoot);
enableFastTap(document.querySelector('.bottom-nav'));

document.querySelectorAll('[data-nav]').forEach(x=>x.addEventListener('click',()=>{preview=null;previewEditId=null;pendingChatFoods=[];nav(x.dataset.nav)}));
// Main-tab swipe navigation: no interference with vertical scrolling, forms or modal interactions.
const NAV_ORDER=['today','chat','history','settings'];
let gestureStart=null;
view.addEventListener('touchstart',e=>{
 if(e.touches.length!==1||modalRoot.firstElementChild||e.target.closest('input,textarea,select,button,a,[contenteditable],.food-picker,.food-suggestions,.segmented,.spark')){gestureStart=null;return}
 const t=e.touches[0];gestureStart={x:t.clientX,y:t.clientY,time:Date.now()};
},{passive:true});
view.addEventListener('touchmove',e=>{if(gestureStart&&e.touches.length!==1)gestureStart=null},{passive:true});
view.addEventListener('touchcancel',()=>{gestureStart=null},{passive:true});
view.addEventListener('touchend',e=>{
 if(!gestureStart||e.changedTouches.length!==1){gestureStart=null;return}
 const g=gestureStart;gestureStart=null;
 if(modalRoot.firstElementChild||Date.now()-g.time>1100)return;
 const t=e.changedTouches[0],dx=t.clientX-g.x,dy=t.clientY-g.y;
 if(Math.abs(dx)<75||Math.abs(dx)<Math.abs(dy)*1.6||Math.abs(dy)>85)return;
 const next=NAV_ORDER.indexOf(tab)+(dx<0?1:-1);
 if(next<0||next>=NAV_ORDER.length)return;
 preview=null;previewEditId=null;nav(NAV_ORDER[next]);
},{passive:true});
// The weight graph is a read-only pointer surface; touches never edit measurements.
view.addEventListener('pointerdown',e=>{
 const svg=e.target.closest('[data-weight-chart]');if(!svg)return;
 nearestWeightPoint(e.clientX);
 if(e.pointerType==='mouse')return;
 try{svg.setPointerCapture(e.pointerId)}catch(err){}
});
view.addEventListener('pointermove',e=>{
 if(!e.target.closest('[data-weight-chart]')||e.buttons===0&&e.pointerType!=='touch')return;
 if(e.pointerType==='touch'&&weightChartPointer<0)return;
 nearestWeightPoint(e.clientX);
});
view.addEventListener('pointerup',e=>{if(e.target.closest('[data-weight-chart]')){nearestWeightPoint(e.clientX);setTimeout(hideWeightPoint,1800)}});
view.addEventListener('pointercancel',e=>{if(e.target.closest('[data-weight-chart]'))hideWeightPoint()});
view.addEventListener('keydown',e=>{
 if(!e.target.matches('[data-weight-chart]')||!['ArrowLeft','ArrowRight','Escape'].includes(e.key))return;
 e.preventDefault();if(e.key==='Escape'){hideWeightPoint();return}
 showWeightPoint(Math.max(0,Math.min(weightChartPoints.length-1,weightChartPointer+(e.key==='ArrowRight'?1:-1))));
});
document.getElementById('profile-shortcut').addEventListener('click',()=>nav('settings'));
document.getElementById('import-file').addEventListener('change',async function(){const file=this.files?.[0];this.value='';if(!file)return;if(file.size>5*1024*1024){toast('Importdatei ist zu groß.');return}try{const imp=JSON.parse(await file.text());if(imp.schema!=='enflame-nutrition'||imp.version!==1||!imp.days||!Array.isArray(imp.weights)||!Array.isArray(imp.meals)){toast('Ungültige ENFLAME-Importdatei.');return}const merged=mergeData(db,imp);if(!confirm('Die importierten Daten werden mit den bestehenden lokalen Einträgen zusammengeführt. Fortfahren?'))return;db=merged;save();nav('today');toast(`Import erfolgreich: ${db.weights.length} Gewichte, ${Object.keys(db.days).length} Tagesprotokolle.`)}catch(err){console.error(err);toast('Die JSON-Datei konnte nicht gelesen werden.')}});
document.addEventListener('focusin',e=>{if(e.target.matches('[data-preview-search],[data-edit-search]'))updateFoodSearch(e.target)});
document.addEventListener('click',e=>{if(!e.target.closest('.food-picker'))hideFoodSearch()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){hideFoodSearch();closeModal()}if((e.metaKey||e.ctrlKey)&&e.key==='Enter'&&document.activeElement?.id==='chat-input'){e.preventDefault();doParse()}});
// iOS Safari: NEVER change the shell height in response to VisualViewport.
// That caused the repeating jump/flicker recorded by the user. The recording
// shows WebKit pans the document to a lower textarea when dictation starts.
// The composer is now deliberately the FIRST interactive block near the top.
function isTextControl(el){return Boolean(el?.matches?.('input:not([type=checkbox]):not([type=radio]),textarea,select,[contenteditable="true"]'))}
let focusSettling=null;
document.addEventListener('focusin',event=>{
 if(!isTextControl(event.target))return;
 clearTimeout(focusSettling);
 document.body.classList.add('keyboard-open');
});
document.addEventListener('focusout',()=>{
 clearTimeout(focusSettling);
 // The iOS dictation keyboard can transiently steal focus. Debounce only
 // the class change, not the layout dimensions, to prevent flickering.
 focusSettling=setTimeout(()=>{
  if(!isTextControl(document.activeElement))document.body.classList.remove('keyboard-open');
 },350);
});
// Do not mutate viewport CSS variables, force scrollIntoView or call scrollTo
// while a text input is focused. Let the OS move the visual viewport once.
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js?v=3.6.0').catch(e=>console.warn('Offline-Serviceworker nicht aktiviert',e)));
render();
window.ENFLAME_DEV={getState:()=>structuredClone(db),setDate:(x)=>{activeDate=x;render()},parse:(x)=>parser.parse(x,getFoods()),catalog:()=>getFoods(),parseChatGptPayload};
})();

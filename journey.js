(()=>{
'use strict';
const $=id=>document.getElementById(id);
const panel=$('journey'),preview=$('journey-preview'),message=$('journey-message');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let current=[],prefs,draft;
const chosen=new Set();
let rebuild=false;
function clear(){
 draft=null;preview.replaceChildren();message.textContent='';
}
function selected(){
 return [...document.querySelectorAll('[data-journey]:checked')].map(b=>current.find(r=>r.f.id===b.dataset.journey));
}
function update(){
 clear();
 const picks=selected();
 $('journey-count').textContent=picks.length+' of 3 selected'+(picks.length?' · '+picks.map(r=>r.f.name).join(' · '):'');
 $('journey-build').disabled=!picks.length;
 document.querySelectorAll('[data-journey]').forEach(b=>b.disabled=!b.checked&&picks.length>=3);
}
window.journeyResults=(results,p)=>{
 current=results;prefs=p;panel.hidden=!p.start||!results.length;
 document.querySelectorAll('[data-journey]').forEach(b=>b.checked=chosen.has(b.dataset.journey));
 update();
 if(panel.hidden)return;
 const missing=[...chosen].filter(id=>!results.some(r=>r.f.id===id));
 if(missing.length){
   message.textContent='Some selections no longer match your filters. Adjust your preferences to restore them or select a new route.';
 }else if(rebuild&&chosen.size)build(false);
};
$('finder-form').addEventListener('reset',()=>{chosen.clear();rebuild=false;});
$('finder-form').addEventListener('input',()=>{clear();panel.hidden=true;});
$('finder-results').addEventListener('change',e=>{if(!e.target.matches('[data-journey]'))return;
 chosen.clear();
 selected().forEach(r=>chosen.add(r.f.id));
 rebuild=false;
 update();});
$('journey-build').onclick=()=>build(true);
function build(focus){
 rebuild=true;
 clear();
 try{
   draft=window.AtlasJourney(window.ATLAS,selected(),prefs);
   const {plan,trip,priced,total}=draft;
   const money=n=>new Intl.NumberFormat('en-GB',{style:'currency',currency:prefs.currency}).format(n);
   const partial=priced<trip.entries.length;
   const amount=priced?(partial?'Partial estimate: ':'Local estimate: ')+money(total)+' for '+trip.budget.travellers+' travellers, including '+trip.budget.buffer+'% contingency.':'No cost estimates available.';
   const limit=prefs.budget===null?'':' Your budget: '+money(prefs.budget)+'. '+(total>prefs.budget?'Estimated costs already exceed your budget.':partial?'Some stops are unpriced.':'Allow extra for transfers and exclusions.');
   preview.innerHTML=`<h3>${trip.entries.map(e=>esc(e.place)).join(' → ')}</h3>
   <p>${esc(amount+limit)} ${priced} of ${trip.entries.length} stops priced. Unpriced categories remain blank or zero in My Trip. Intercity journeys, flights, permits and insurance are excluded.</p>
   <p class="note">Suggested order uses the first best-status listing for each festival and favours shorter known distances. Distances are straight lines, not road lengths. A transfer day is reserved between different places; check actual travel times. Seasonal and provisional ideas are saved as notes, without festival visit dates. Stay dates are personal plans.</p>
   <ol class="journey-days">${plan.map((day,i)=>`<li><strong>Day ${i+1} · ${day.date} · ${esc(day.place)}</strong><br>${esc(day.task)}</li>`).join('')}</ol>
   <div class="actions"><button type="button" id="journey-save">Save as a new trip</button><a href="trip.html">Open My Trip →</a></div>`;
   $('journey-save').onclick=()=>{
     try{
       window.saveGeneratedTrip(draft.trip);
       $('journey-save').disabled=true;
       message.textContent='Saved as a separate trip. Open My Trip to edit dates, budget and notes.';
     }catch(error){message.textContent=error.message;}
     message.focus();
   };
 }catch(error){message.textContent=error.message;}
 if(focus)panel.focus();
};
})();

(()=>{
'use strict';
const $=id=>document.getElementById(id);
const panel=$('journey'),preview=$('journey-preview'),message=$('journey-message');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let current=[],prefs,draft;
const chosen=new Set();
if(matchMedia('(max-width:680px)').matches){
 $('cost-options').open=false;
 $('interest-options').open=false;
}
function countInterests(){
 const n=$('finder-interests').querySelectorAll(':checked').length;
 $('interest-count').textContent=n?' · '+n+' selected':'';
}
$('finder-interests').addEventListener('change',countInterests);
$('plan-fields').addEventListener('invalid',e=>{
 const group=e.target.closest('details');
 if(group)group.open=true;
},true);
const warning=$('plan-warning');
const steps=[...document.querySelectorAll('.plan-progress li')];
window.planStep=step=>{
 steps.forEach((item,i)=>{
   if(i+1===step)item.setAttribute('aria-current','step');
   else item.removeAttribute('aria-current');
   item.classList.toggle('complete',i+1<step);
 });
 $('plan-fields').hidden=step>2;
 $('plan-dates').hidden=$('plan-dates').disabled=step!==1;
 $('plan-preferences').hidden=$('plan-preferences').disabled=step!==2;
 $('plan-matches').hidden=step!==3;
 $('plan-route').hidden=step!==4;
 const heading=$('plan-title');
 heading.textContent='Step '+step+' of 4 · '+['Travel dates','Preferences','Choose festivals','Your itinerary'][step-1];
 heading.focus({preventScroll:true});
 $('finder-form').scrollIntoView({block:'start'});
};
document.querySelectorAll('#finder-form [data-step]').forEach(button=>{
 button.onclick=()=>window.planStep(Number(button.dataset.step));
});
function clear(){
 warning.textContent='';draft=null;preview.replaceChildren();message.textContent='';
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
 if(p.start){
   const date=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric'}).format(new Date(p.start+'T12:00:00'));
   const group=p.adults+p.children;
   document.querySelectorAll('.pocket-summary').forEach(el=>{
     el.textContent=date+' · '+p.days+(p.days===1?' day':' days')+' · '+group+(group===1?' traveller':' travellers');
   });
 }
 $('browse-note').hidden=!!p.start;current=results;prefs=p;panel.hidden=!p.start||!results.length;
 document.querySelectorAll('[data-journey]').forEach(b=>b.checked=chosen.has(b.dataset.journey));
 update();
 if(panel.hidden)return;
 const missing=[...chosen].filter(id=>!results.some(r=>r.f.id===id));
 if(missing.length){
   warning.textContent='Some selections no longer match your filters. Adjust your preferences to restore them or select a new route.';
 }
};
$('plan-fields').addEventListener('reset',()=>{chosen.clear();clear();queueMicrotask(countInterests);});
$('plan-fields').addEventListener('input',()=>{clear();panel.hidden=true;});
$('finder-results').addEventListener('change',e=>{if(!e.target.matches('[data-journey]'))return;
 chosen.clear();
 selected().forEach(r=>chosen.add(r.f.id));

 update();});
$('journey-build').onclick=()=>{
 clear();
 try{
   draft=window.AtlasJourney(window.ATLAS,selected(),prefs);
   const {plan,trip,priced,total}=draft;
   const money=n=>new Intl.NumberFormat('en-GB',{style:'currency',currency:prefs.currency}).format(n);
   const totals=window.AtlasTrip.budgetTotals(trip.budget);
   const gap=prefs.budget===null?null:prefs.budget-total;
   const advice=gap===null?'':gap>=0?'Within budget by '+money(gap)+' before exclusions.':'Over budget by '+money(-gap)+'. '+(prefs.style==='budget'?'Try a shorter stay.':'Try a lower travel style under Edit preferences.');
   const costs=[['Rooms',trip.budget.accommodation],['Food',trip.budget.food],['Local travel',trip.budget.transport],['Activities',trip.budget.tickets],['Contingency ('+trip.budget.buffer+'%)',totals.buffer]];
   preview.innerHTML=`<h3>${trip.entries.map(e=>esc(e.place)).join(' → ')}</h3>
   <section class="info-box"><h3>${money(total)} · ${esc(prefs.style)} estimate</h3>
   <p>${money(total/prefs.days)} per day for the group · ${money(totals.perPerson)} per person on average</p>
   <strong>${esc(advice)}</strong>
   <dl class="allowances">${costs.map(([key,value])=>`<dt>${key}</dt><dd>${money(value)}</dd>`).join('')}</dl>
   <p class="note">Stops using route samples: ${priced} · General allowances: ${trip.entries.length-priced}. Excludes intercity travel, flights, permits and insurance. ${prefs.currency==='INR'?'':esc('INR '+prefs.rate+' per '+prefs.currency+'. '+$('fx-status').textContent)}</p></section>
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
   $('route-map').open=trip.entries.length>1;
   window.renderJourneyMap(trip);
   window.showTripShare(trip);
   window.planStep(4);
 }catch(error){warning.textContent=error.message;warning.focus();}
};
})();

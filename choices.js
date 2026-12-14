(()=>{'use strict';const D=window.ATLAS,C=window.AtlasChoice,U=window.AtlasUI;if(!D||!C||!U)return;const $=id=>document.getElementById(id),base=new URL('.',document.currentScript.src),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),key='festival-atlas:compare:v1';let ids=[],persistent=true;try{ids=C.clean(JSON.parse(localStorage.getItem(key)||'[]'),D.festivals);}catch{persistent=false;}
const params=new URLSearchParams(location.search);if($('finder-results')&&params.has('compare'))ids=C.clean(params.get('compare').split(','),D.festivals);
function sync(){document.querySelectorAll('[data-compare]').forEach(b=>{const on=ids.includes(b.dataset.compare);b.textContent=on?'✓ Selected to compare':'+ Compare';b.setAttribute('aria-pressed',String(on));});document.querySelectorAll('[data-compare-count]').forEach(n=>n.textContent=ids.length);}
function persist(){try{localStorage.setItem(key,JSON.stringify(ids));}catch{persistent=false;}sync();renderCompare();}
function toggle(id){if(!D.festivals.some(f=>f.id===id))return;if(ids.includes(id))ids=ids.filter(x=>x!==id);else if(ids.length<3)ids.push(id);else return U.toast('Compare up to three festivals. Remove one from your selection first.');persist();U.toast(persistent?'Comparison updated. Open Finder & compare to view it.':'Comparison updated for this page only; copy its link to keep it.');}
document.addEventListener('click',e=>{const b=e.target.closest('[data-compare]');if(b)toggle(b.dataset.compare);});
window.addEventListener('storage',e=>{if(e.key!==key&&e.key!==null)return;try{ids=C.clean(JSON.parse(localStorage.getItem(key)||'[]'),D.festivals);}catch{ids=[];}sync();renderCompare();});
function dates(f){const events=D.events.filter(e=>e.festival===f.id&&e.end>=window.AtlasCore.todayIndia());return events.length?events.map(e=>`<p><strong>${esc(e.title||f.name)}</strong><br>${esc(e.start)}${e.end!==e.start?' – '+esc(e.end):''}<br>${esc(e.place)} · ${esc(e.status)}<br>${esc(e.note)}<br>Checked ${esc(e.checked)} · <a href="${esc(e.source)}" target="_blank" rel="noopener noreferrer">Official source ↗</a>${U.reviewNote(e)}</p>`).join(''):'No upcoming sourced dates in the atlas. Check guide sources; typical season is not a confirmed date.';}
function renderCompare(){if(!$('compare-content'))return;$('compare-status').textContent=ids.length+' of 3 selected'+(persistent?'':'. Browser storage is unavailable; copy the comparison link to keep this selection.');$('copy-comparison').disabled=!ids.length;$('clear-comparison').disabled=!ids.length;const fs=ids.map(id=>D.festivals.find(f=>f.id===id));$('comparison').hidden=$('compare-link').hidden=!fs.length;
if(!fs.length){$('compare-content').replaceChildren();return;}
const rows=[['Typical season',f=>esc(f.season)+'<p class="note">Annual dates vary.</p>'],['Locations',f=>esc(f.states.map(c=>D.states.find(s=>s.code===c)?.name||c).join(', '))+'<p>'+esc(f.places?.map(p=>p[0]).join(' · ')||f.place)+'</p>'],['Getting there',f=>(f.destinationIds||[]).length?f.destinationIds.map(id=>{const d=D.destinations.find(d=>d.id===id);return `<p><strong>${esc(d.name)}</strong><br>${esc(d.air)}<br>${esc(d.rail)}<br><a href="destinations.html#destination-${d.id}">Planning details &amp; sources →</a></p>`;}).join(''):'Destination transport details have not yet been reviewed.'],['Suggested stay',f=>(f.destinationIds||[]).length?f.destinationIds.map(id=>{const d=D.destinations.find(d=>d.id===id);return `<p>${esc(d.name)}: ${esc(d.stay)}</p>`;}).join('')+'<p class="note">Editorial suggestions, excluding long-distance travel.</p>':'Not yet reviewed.'],['Experiences',f=>'<ul>'+(f.rituals||[f.description]).map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>'],['Food traditions',f=>esc(f.food||'Not yet documented.')],['Practical considerations',f=>'<ul>'+(f.tips||[]).map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>'],['Upcoming dates & confidence',dates],['Accessibility',()=> 'Access, quiet spaces, seating and step-free routes have not been audited. Ask the venue about your needs.']];$('compare-content').innerHTML='<div class="comparison-scroll" tabindex="0" role="region" aria-label="Festival comparison; scroll horizontally on small screens"><table class="comparison-table"><caption>Side-by-side festival comparison</caption><thead><tr><th scope="col">Explore</th>'+fs.map(f=>`<th scope="col"><a href="festivals/${f.id}.html">${esc(f.name)}</a><div class="actions"><button data-compare="${f.id}" aria-pressed="true">Remove</button><button data-save="${f.id}">♡ Save festival</button></div></th>`).join('')+'</tr></thead><tbody>'+rows.map(([label,render])=>'<tr><th scope="row">'+label+'</th>'+fs.map(f=>'<td>'+render(f)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';U.refresh();}
new MutationObserver(records=>{if(records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches?.('[data-compare]')||n.querySelector?.('[data-compare]')))))sync();}).observe(document.body,{childList:true,subtree:true});
if($('finder-results')){for(let m=1;m<=12;m++)$('finder-month').insertAdjacentHTML('beforeend',`<option value="${m}">${new Intl.DateTimeFormat('en',{month:'long'}).format(new Date(2026,m-1,1))}</option>`);[...new Set(D.states.map(s=>s.region))].sort().forEach(r=>$('finder-region').insertAdjacentHTML('beforeend',`<option>${esc(r)}</option>`));const interests=[...new Set(D.festivals.flatMap(f=>f.categories))].sort().concat('Food traditions','Photography guidance');$('finder-interests').innerHTML=interests.map((i,n)=>`<label class="check"><input type="checkbox" value="${esc(i)}" id="interest-${n}"> ${esc(i)}</label>`).join('');
const form=$('plan-fields'),status=$('finder-status'),grid=$('finder-results');
const field=name=>$('find-'+name);
function controls(){
 const foreign=field('currency').value!=='INR';
 $('rate-label').hidden=!foreign;
 field('rate').disabled=!foreign;
 $('rate-text').textContent='INR per 1 '+field('currency').value;
 $('finder-month').disabled=!!field('start').value;
 if(field('start').value)$('finder-month').value='';
}
function render(){
 controls();
 if(!form.checkValidity()){window.planStep(3);status.textContent='Complete the highlighted fields to see matches.';grid.replaceChildren();return;}
 const currency=field('currency').value;
 const money=n=>new Intl.NumberFormat('en-GB',{currency,style:'currency'}).format(n);
 const p={currency,style:field('style').value,childPercent:+field('child').value,start:field('start').value,days:+field('days').value,month:$('finder-month').value,
   region:$('finder-region').value,adults:+field('adults').value,children:+field('children').value,
   budget:field('budget').value?+field('budget').value:null,rate:currency==='INR'?1:+field('rate').value,
   interests:[...$('finder-interests').querySelectorAll('input:checked')].map(n=>n.value)};
 let data;
 try{data=window.AtlasRecommend(D,window.ATLAS_ITINERARIES,p);}
 catch(error){window.planStep(3);status.textContent=error.message;grid.replaceChildren();return;}
 const {results,end}=data;
 const dated=results.filter(r=>r.tier).length;
 status.textContent=(p.start?p.start+' to '+end+' · '+'Overlapping listings: '+dated+' · Seasonal ideas: '+(results.length-dated):results.length+' festivals · typical seasons only')+
   ' · '+(p.adults+p.children)+' traveller'+(p.adults+p.children===1?'':'s')+' · '+p.days+' day'+(p.days===1?'':'s')+(p.budget!==null?' · '+money(p.budget/p.days)+' group budget per day':'');
 grid.innerHTML=results.length?results.map(({f,tier,events,matches,route,cost,fits,score,parts})=>{
   const timing=tier===2?'Published listing':tier===1?'Provisional or holiday reference':p.start?'Season only · no matching listing':'Typical season';
   const dates=events.map(e=>`<p><strong>${esc(e.status)}</strong> · ${esc(e.start)}${e.end===e.start?'':' to '+esc(e.end)}<br>${esc(e.place)}<br>${esc(e.note||'')} <a href="${esc(e.source)}">Source ↗</a> · checked ${esc(e.checked)}</p>${U.reviewNote(e)}`).join('');
   const basis=route?`<a href="itinerary-${route.id}.html">${esc(route.place)} sample</a>`:'General India allowance';
   const estimate=`<p><strong>${money(cost)} for the group</strong> · ${money(cost/p.days)}/day ${fits===null?'':fits?' · within budget':' · over budget'}<br>${basis} · ${esc(p.style)} · excludes intercity travel.</p>`;
   return `<div class="finder-match">${p.start?`<div class="journey-pick"><label class="check"><input type="checkbox" data-journey="${esc(f.id)}"> Include ${esc(f.name)}</label></div>`:''}<div class="match-reason"><strong>${timing}</strong>
   ${score===null?'':`<details><summary>${score}% fit · why?</summary>${parts.map(([k,v,max])=>k+' '+v+'/'+max).join(' · ')}</details>`}
   ${matches.length?'<p>'+esc(matches.join(' · '))+'</p>':''}
   ${p.region?'<p>Region: '+esc(p.region)+'</p>':''}${dates}${estimate}</div>${U.card(f)}</div>`;
 }).join(''):'<div class="empty"><h2>No matches yet</h2><p>Try another travel window, a wider region or fewer interests.</p></div>';
 window.journeyResults(results,p);
 window.planStep(3);
 U.refresh();sync();
}
let lookup;
function cancelRate(){
 lookup?.abort();
 lookup=null;
 $('fx-status').textContent='';
}
field('rate').addEventListener('input',()=>{
 cancelRate();
 $('fx-status').textContent='Manual exchange rate.';
});
form.addEventListener('reset',cancelRate);
field('currency').onchange=async()=>{
 cancelRate();
 const currency=field('currency').value;
 const input=field('rate'),label=$('fx-status');
 input.value='';
 controls();
 if(currency==='INR')return;
 const request=lookup=new AbortController();
 label.textContent='Checking Frankfurter for the latest reference rate…';
 const timer=setTimeout(()=>request.abort(),6500);
 try{
   const res=await fetch('https://api.frankfurter.dev/v2/rates?base='+currency+'&quotes=INR',{signal:request.signal,referrerPolicy:'no-referrer'});
   if(!res.ok)throw Error();
   const [row]=await res.json();
   if(lookup!==request)return;
   if(row.base!==currency||row.quote!=='INR'||!Number.isFinite(row.rate)||row.rate<=0||row.rate>100000||!window.AtlasTrip.validDate(row.date))throw Error();
   input.value=row.rate;
   label.textContent='Frankfurter reference rate · '+row.date+'.';
 }catch{
   if(lookup===request)label.textContent='Rate unavailable. Enter INR per '+currency+' or choose INR.';
 }finally{clearTimeout(timer);}
};
form.addEventListener('input',controls);
form.addEventListener('change',controls);
document.getElementById('dates-next').onclick=()=>{if(form.reportValidity())window.planStep(2);};
form.addEventListener('submit',e=>{
 e.preventDefault();
 if(!$('plan-dates').hidden)window.planStep(2);
 else render();
});
$('reset-finder').onclick=()=>{form.reset();controls();window.planStep(1);};
$('clear-comparison').onclick=()=>{ids=[];persist();};$('copy-comparison').onclick=()=>U.copy(new URL('finder.html?compare='+encodeURIComponent(ids.join(','))+'#comparison',base).href);controls();renderCompare();}sync();
})();

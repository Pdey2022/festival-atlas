(()=>{'use strict';const C=window.AtlasTrip,DB=window.ATLAS,list=document.getElementById('trip-map-list');if(!list||!C||!DB)return;
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const point=s=>({x:(s.lon-67)*18.4+10,y:(37.6-s.lat)*18.9+12});
const preview=!!document.getElementById('route-map');
function render(trip){
const stops=C.mapStops(trip,DB.festivals),mapped=stops.filter(s=>s.mapped),groups=new Map();let total=0,legs=0,lines='';
for(let i=0;i<stops.length;i++){const s=stops[i];if(!s.mapped)continue;const p=point(s),key=s.lon+','+s.lat;if(!groups.has(key))groups.set(key,{...p,stops:[]});groups.get(key).stops.push(s);const prev=stops[i-1];if(prev?.mapped){const a=point(prev);total+=C.distanceKm(prev,s);legs++;lines+=`<line x1="${a.x}" y1="${a.y}" x2="${p.x}" y2="${p.y}"/>`;}}
document.getElementById('trip-map-lines').innerHTML=lines;
document.getElementById('trip-map-pins').innerHTML=[...groups.values()].map(g=>`<g data-pin="${g.stops[0].number}"><circle cx="${g.x}" cy="${g.y}" r="12"/><text x="${g.x}" y="${g.y+4}">${g.stops[0].number}${g.stops.length>1?'+':''}</text><title>${esc(g.stops.map(s=>`${s.number}. ${s.name}: ${s.place}`).join('; '))}</title></g>`).join('');
document.getElementById('trip-map-summary').textContent=stops.length?`${mapped.length} of ${stops.length} stops mapped · ${Math.round(total).toLocaleString('en-GB')} km across ${legs} consecutive mapped leg${legs===1?'':'s'} (straight-line estimate).`:'Add festivals to your trip to see their locations here.';
function focusStop(number){
 const stop=stops[number-1];
 const pin=groups.get(stop.lon+','+stop.lat);
 document.querySelectorAll('[data-pin]').forEach(g=>g.classList.toggle('active-pin',Number(g.dataset.pin)===pin?.stops[0].number));
 list.querySelectorAll('[data-locate]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.locate)===number)));
}
const hours=n=>Math.max(.5,Math.ceil(n*2)/2)+' h';
list.innerHTML=stops.map((s,i)=>{
 const prev=stops[i-1],km=s.mapped&&prev?.mapped?C.distanceKm(prev,s):null;
 const title=esc(s.name)+' · '+esc(s.place||'Destination not chosen');
 const button=s.mapped?`<button type="button" data-locate="${i+1}" aria-pressed="false">${title}</button>`:`${title} · Not mapped`;
 const editor=preview?'':` <a href="#trip-stop-${esc(s.id)}">Edit stop</a>`;
 let leg=i?'<p>Distance unavailable for this leg.</p>':'';
 if(km===0)leg='<p>Same location · check local transfers.</p>';
 if(km>0){
   const url='https://www.google.com/maps/dir/?api=1&origin='+prev.lat+','+prev.lon+'&destination='+s.lat+','+s.lon;
   leg=`<p>From ${esc(prev.place)} · ${Math.round(km)} km straight line</p>
   <details open><summary>Illustrative travel times</summary>
   <p>Road ${hours(km*1.3/45)} · Rail ${hours(km*1.25/60)}${km>=400?' · Air '+hours(km/700+3):''}</p>
   <a href="${url}&travelmode=driving" target="_blank" rel="noopener noreferrer">Check roads ↗</a> · <a href="${url}&travelmode=transit" target="_blank" rel="noopener noreferrer">Check transit ↗</a></details>`;
 }
 return `<li id="route-stop-${i+1}">${button}${editor}${leg}</li>`;
}).join('');
const pins=document.getElementById('trip-map-pins');
pins.onclick=e=>{
 const g=e.target.closest('[data-pin]');
 if(!g)return;
 const b=list.querySelector('[data-locate="'+g.dataset.pin+'"]');
 focusStop(Number(g.dataset.pin));b.focus();
};
list.onclick=e=>{
 const b=e.target.closest('[data-locate]');
 if(!b)return;
 focusStop(Number(b.dataset.locate));
 pins.closest('.trip-map-picture').scrollIntoView({block:'center'});
};
if(mapped.length)focusStop(mapped[0].number);
}
if(preview)window.renderJourneyMap=render;
else document.addEventListener('atlas:trip-updated',({detail})=>render(detail.trip));
})();

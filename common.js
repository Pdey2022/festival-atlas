(()=>{'use strict';
const DB=window.ATLAS,C=window.AtlasCore;if(!DB||!C)return;
const base=new URL('.',document.currentScript.src),$=id=>document.getElementById(id),escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='festival-atlas:saved:v1';let saved=[],persistent=true;
try{saved=C.cleanIds(JSON.parse(localStorage.getItem(KEY)||'[]'),DB.festivals);localStorage.setItem(KEY,JSON.stringify(saved));}catch{persistent=false;}
const names=ids=>ids.map(id=>DB.states.find(s=>s.code===id)?.name||id).join(', ');
let timer;function toast(message){let node=$('toast');if(!node){node=document.createElement('div');node.id='toast';node.className='toast';node.setAttribute('role','status');document.body.append(node);}node.textContent=message;node.hidden=false;clearTimeout(timer);timer=setTimeout(()=>node.hidden=true,4500);}
function refresh(){document.querySelectorAll('[data-saved-count]').forEach(n=>n.textContent=saved.length);document.querySelectorAll('[data-save]').forEach(b=>{const on=saved.includes(b.dataset.save);b.textContent=on?'♥ Saved':'♡ Save festival';b.setAttribute('aria-pressed',String(on));});if($('storage-note')){$('storage-note').hidden=persistent;$('storage-note').textContent='Browser storage is unavailable. Changes last for this page only; download a backup before leaving.';}}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(saved));}catch{persistent=false;}refresh();}
function save(id){if(!DB.festivals.some(f=>f.id===id))return;const on=saved.includes(id);saved=on?saved.filter(v=>v!==id):[...saved,id];persist();if($('saved-results'))renderSaved();toast(on?'Removed from your wish list.':persistent?'Saved in this browser.':'Saved for this page only. Browser storage is unavailable.');}
async function copy(text){try{await navigator.clipboard.writeText(text);toast('Link copied.');}catch{const dialog=document.createElement('dialog');dialog.className='copy-dialog';const label=document.createElement('label');label.textContent='Copy this link';const field=document.createElement('input');field.value=text;field.readOnly=true;label.append(field);const close=document.createElement('button');close.textContent='Done';close.onclick=()=>{dialog.close();dialog.remove();};dialog.append(label,close);document.body.append(dialog);dialog.showModal();field.select();}}
function download(name,text,type){const url=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function formatDate(s){return new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(s+'T00:00:00Z'));}
function reviewNote(e){const r=C.eventFreshness(e);return `<span class="date-review ${r.needsReview?'review-needed':''}"><strong>${escape(r.label)}</strong> · ${escape(r.reason)}</span>`;}
function eventCard(e){const f=DB.festivals.find(f=>f.id===e.festival);return `<article class="event-card"><div><span class="badge ${e.status==='Provisional'?'provisional':''}">${escape(e.status)}</span><h3><a href="${base}festivals/${f.id}.html">${escape(e.title||f.name)}</a></h3><p class="event-date">${formatDate(e.start)}${e.end!==e.start?' – '+formatDate(e.end):''}</p><p>${escape(e.place)}</p><p>${escape(e.note)}</p>${e.kind?`<p class="note">${escape(e.kind)}</p>`:''}<p class="note"><a href="${escape(e.source)}" target="_blank" rel="noopener noreferrer">Official source ↗</a> · Checked ${formatDate(e.checked)}</p><p>${reviewNote(e)}</p></div><div class="actions"><button data-plan="${f.id}">+ Add to trip</button><button data-ics="${e.id}">Add to calendar ↓</button></div></article>`;}
function card(f){return `<article class="collection-card">${f.photo?`<img src="${f.photo.url}" loading="lazy" referrerpolicy="no-referrer" alt="${escape(f.photo.alt)}"><p class="mini-credit">Photo: <a href="${f.photo.source}">${escape(f.photo.author)}</a> · <a href="${f.photo.licenseUrl}">${f.photo.license}</a> · display crop</p>`:''}<p class="eyebrow">${escape(f.categories.join(' · '))}</p><h3><a href="${base}festivals/${f.id}.html">${escape(f.name)}</a></h3><p>${escape(f.season)} · ${escape(names(f.states.slice(0,2)))}${f.states.length>2?' + more':''}</p><p>${escape(f.description)}</p><div class="actions"><a href="${base}festivals/${f.id}.html">Read ${f.story?'full guide':'overview'} →</a><button data-compare="${f.id}" aria-pressed="false">+ Compare</button><button data-save="${f.id}" aria-pressed="false">♡ Save festival</button></div></article>`;}
document.addEventListener('click',e=>{const b=e.target.closest('[data-save],[data-share],[data-ics]');if(!b)return;if(b.hasAttribute('data-save'))save(b.dataset.save);else if(b.hasAttribute('data-share'))copy(location.href);else{const event=DB.events.find(v=>v.id===b.dataset.ics);if(event)download(event.id+'.ics',C.makeICS(event,DB.festivals.find(f=>f.id===event.festival)),'text/calendar;charset=utf-8');}});
window.addEventListener('storage',e=>{if(e.key!==KEY&&e.key!==null)return;try{saved=C.cleanIds(JSON.parse(localStorage.getItem(KEY)||'[]'),DB.festivals);}catch{saved=[];}refresh();if($('saved-results'))renderSaved();});
if(document.querySelector('[data-festival]')){const id=document.querySelector('[data-festival]').dataset.festival;const ev=DB.events.filter(e=>e.festival===id);$('guide-events').innerHTML=ev.length?ev.map(eventCard).join(''):'<p>Exact annual dates have not been verified in this atlas. Use the typical season as a starting point and check the source before booking.</p>';}
let shared=[];if($('saved-results')){const params=new URLSearchParams(location.search);shared=C.cleanIds((params.get('collection')||'').split(','),DB.festivals);if(shared.length){$('shared-preview').hidden=false;$('shared-preview').innerHTML=`<h2>A collection shared with you</h2><p>These ${shared.length} festivals are not added to your favourites until you choose to save them.</p><div class="festival-grid">${shared.map(id=>card(DB.festivals.find(f=>f.id===id))).join('')}</div><button id="import-shared">Save this collection</button>`;$('import-shared').onclick=()=>{saved=[...new Set([...saved,...shared])];persist();renderSaved();toast('Shared collection added.');};}
$('share-collection').onclick=()=>saved.length?copy(new URL('saved.html?collection='+encodeURIComponent(saved.join(',')),base).href):toast('Save a festival first.');$('download-collection').onclick=()=>download('festival-atlas-favourites.json',JSON.stringify({version:1,festivals:saved},null,2),'application/json');$('import-collection').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>100000)throw Error();const payload=JSON.parse(await file.text());if(payload.version!==1||!Array.isArray(payload.festivals)||payload.festivals.some(id=>typeof id!=='string'))throw Error();const ids=C.cleanIds(payload.festivals,DB.festivals);if(!ids.length&&payload.festivals.length)throw Error();saved=[...new Set([...saved,...ids])];persist();renderSaved();toast('Backup restored; existing favourites kept.');}catch{toast('Could not restore: choose a Festival Atlas JSON backup.');}e.target.value='';};renderSaved();}
function renderSaved(){$('saved-summary').textContent=saved.length+` saved festival${saved.length===1?'':'s'}`;$('saved-results').innerHTML=saved.length?saved.map(id=>card(DB.festivals.find(f=>f.id===id))).join(''):'<div class="empty"><h2>Your next adventure starts here</h2><p>Use “Save festival” on any guide to build your collection.</p><a href="index.html">Explore the map →</a></div>';refresh();}
if($('calendar-results')){const params=new URLSearchParams(location.search);let filterFestival=params.get('festival')||'';for(let i=1;i<=12;i++){const o=document.createElement('option');o.value=i;o.textContent=new Date(2026,i-1,1).toLocaleString('en-GB',{month:'long'});$('cal-month').append(o);}DB.states.slice().sort((a,b)=>a.name.localeCompare(b.name)).forEach(s=>{const o=document.createElement('option');o.value=s.code;o.textContent=s.name;$('cal-state').append(o);});
const year=Number(params.get('year'))||new Date().getFullYear();if([2026,2027].includes(year))$('year').value=year;
function renderCalendar(){const today=C.todayIndia();const filters={year:$('year').value,month:$('cal-month').value,state:$('cal-state').value,status:$('date-status').value,festival:filterFestival,upcoming:$('upcoming').checked,review:$('review-only').checked,today};const result=C.filterEvents(DB.events,DB.festivals,filters);$('calendar-context').textContent=`${result.length} sourced listing${result.length===1?'':'s'} for ${filters.year}. ${filterFestival?'Filtered to '+(DB.festivals.find(f=>f.id===filterFestival)?.name||'an unknown festival')+'. ':''}This is a starter calendar, not a complete national schedule.`;$('calendar-results').innerHTML=result.length?result.map(eventCard).join(''):'<div class="empty">No verified annual listings match these filters. This does not mean no festivals take place. See seasonal inspiration below, or reset the filters.</div>';let seasonal=C.filterFestivals(DB.festivals,{state:filters.state,month:filters.month});if(filterFestival)seasonal=seasonal.filter(f=>f.id===filterFestival);if($('date-review-results')){const ids=new Set(seasonal.map(f=>f.id));const reviews=(DB.dateReviews||[]).filter(r=>String(r.year)===String(filters.year)&&ids.has(r.festival)&&(!filters.status||r.status===filters.status));$('date-review-results').innerHTML=reviews.length?reviews.map(r=>{const f=DB.festivals.find(f=>f.id===r.festival);return `<article class="collection-card"><span class="badge provisional">${escape(r.status)}</span><h3><a href="${base}festivals/${f.id}.html">${escape(f.name)}</a></h3><p>${escape(r.note)}</p><p class="note">Checked ${escape(r.checked)} · Review status, not a confirmed local schedule. Month and state filters use the festival’s seasonal associations.</p>${r.sources.map(s=>`<p><a href="${escape(s.url)}" target="_blank" rel="noopener noreferrer">${escape(s.label)} ↗</a></p>`).join('')}<button data-plan="${f.id}">+ Add to trip</button><p class="note">Adds a festival idea; choose your own visit dates in My Trip.</p></article>`;}).join(''):'<p>No planning reviews match this selection. Clear the filters or choose 2027.</p>';}$('season-results').innerHTML=seasonal.length?seasonal.map(card).join(''):'<p>No seasonal entries match this selection.</p>';refresh();}
['year','cal-month','cal-state','date-status','upcoming','review-only'].forEach(id=>$(id).addEventListener('change',renderCalendar));$('clear-calendar').onclick=()=>{filterFestival='';$('cal-month').value='';$('cal-state').value='';$('date-status').value='';$('upcoming').checked=false;$('review-only').checked=false;history.replaceState(null,'',location.pathname);renderCalendar();};renderCalendar();}
let discovered=[];
document.querySelectorAll('[data-discover]').forEach(button=>{button.onclick=async()=>{const box=button.closest('.discovery-box'),status=box.querySelector('.discovery-status'),result=box.querySelector('.discovery-result');button.disabled=true;try{let candidates=DB.festivals;if(navigator.onLine===false){try{const prefix='festival-atlas:'+encodeURIComponent(base.pathname)+':',cache=await caches.open(prefix+'control'),response=await cache.match(new URL('_offline-pack',base).href),meta=response?await response.json():null;candidates=meta&&await caches.has(meta.cache)?DB.festivals.filter(f=>meta.ids.includes(f.id)):[];}catch{candidates=[];}}const current=document.querySelector('[data-festival]')?.dataset.festival||'';const festival=C.discover(candidates,current,discovered);if(!festival){status.textContent='No other downloaded guides are available. Reconnect or download more guides to keep discovering.';result.replaceChildren();return;}discovered.push(festival.id);result.innerHTML=card(festival);refresh();status.textContent='Discover '+festival.name+(navigator.onLine===false?' · available in your offline pack.':'.');button.textContent='Discover another festival ✺';}catch{status.textContent='Discovery is unavailable right now. Please try again.';}finally{button.disabled=false;}};});
window.AtlasUI={refresh,toast,copy,card,reviewNote};refresh();
})();

// Progressive mobile navigation: links remain visible when JavaScript is unavailable.
(()=>{
 const header=document.querySelector('body>header'),nav=header?.querySelector('nav');if(!nav)return;
 const mobile=matchMedia('(max-width:680px)'),button=document.createElement('button');
 nav.id='main-navigation';button.type='button';button.className='nav-toggle';button.setAttribute('aria-controls',nav.id);button.setAttribute('aria-expanded','false');button.textContent='Menu';
 header.insertBefore(button,nav);header.classList.add('nav-ready');
 const current=location.pathname.split('/').pop()||'index.html';
 nav.querySelectorAll('a').forEach(a=>{const page=new URL(a.href).pathname.split('/').pop();if(page===current)a.setAttribute('aria-current','page');if(['index.html','visit.html','trip.html'].includes(page))a.classList.add('nav-primary');});
 function setOpen(open){header.classList.toggle('nav-open',open);button.setAttribute('aria-expanded',String(open));button.textContent=open?'Close menu':'Menu';}
 button.addEventListener('click',()=>setOpen(button.getAttribute('aria-expanded')!=='true'));
 header.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('nav-open')){setOpen(false);button.focus();}});
 nav.addEventListener('click',e=>{if(e.target.closest('a'))setOpen(false);});
 document.addEventListener('click',e=>{if(!header.contains(e.target))setOpen(false);});
 header.addEventListener('focusout',()=>{setTimeout(()=>{if(!header.contains(document.activeElement))setOpen(false);},0);});
 mobile.addEventListener('change',()=>{const focused=document.activeElement;if(mobile.matches&&nav.contains(focused))button.focus();setOpen(false);});
})();

// Country navigation uses explicit links; it never changes an active itinerary.
(()=>{const header=document.querySelector('body>header');if(!header||header.querySelector('.country-switcher'))return;const base=new URL('.',document.currentScript.src),current=location.pathname.split('/').pop()||'index.html';const bar=document.createElement('nav');bar.className='country-switcher';bar.setAttribute('aria-label','Country selection');bar.innerHTML='<a href="'+new URL('countries.html',base)+'">Countries</a><a href="'+new URL('index.html',base)+'" '+(current!=='china.html'&&current!=='countries.html'?'aria-current="page"':'')+'>India</a><a href="'+new URL('china.html',base)+'" '+(current==='china.html'?'aria-current="page"':'')+'>China <span>Preview</span></a>';header.after(bar);})();

// Keep the original navigation for desktop and pages with a different menu.
(()=>{
 const header=document.querySelector('body > header');
 const nav=header?.querySelector('nav[aria-label="Main navigation"]');
 if(!nav)return;
 const tabs=[
  ['index','Explore','M3 10L12 3L21 10V21H15V14H9V21H3Z'],
  ['calendar','Calendar','M3 5H21V21H3ZM3 10H21M8 3V7M16 3V7'],
  ['finder','Plan','M10 3A7 7 0 1 0 10 17A7 7 0 1 0 10 3M15 15L21 21'],
  ['trip','My trip','M3 7H21V21H3ZM8 7V3H16V7M8 11V17M16 11V17'],
  ['saved','Saved','M5 3H19V21L12 16L5 21Z']
 ];
 const links=tabs.map(([page])=>nav.querySelector('a[href$="'+page+'.html"]'));
 if(links.some(link=>!link))return;
 const dock=document.createElement('nav');
 dock.className='atlas-dock';
 dock.setAttribute('aria-label','Quick navigation');
 tabs.forEach(([page,label,path],i)=>{
   const a=document.createElement('a');
   a.href=links[i].href;
   const active=(location.pathname.split('/').pop()||'index.html')===page+'.html';
   if(active){
     a.setAttribute('aria-current','page');
     if(page==='finder')a.href='#finder-form';
   }
   if(page==='finder')a.setAttribute('aria-label','Plan a trip and compare festivals');
   a.innerHTML='<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+path+'"/></svg>'+label;
   dock.append(a);
 });
 document.body.append(dock);
 document.body.classList.add('has-atlas-dock');
})();

// Planning notes use the festival's usual months, never a predicted event date.
(()=>{
 const id=document.querySelector('main[data-festival]')?.dataset.festival;
 const f=window.ATLAS?.festivals.find(x=>x.id===id);
 const intro=document.querySelector('.festival-lede');
 if(!f||!intro)return;
 const panel=document.createElement('details');
 panel.className='info-box visit-brief';
 const months=f.months;
 const season=months.some(m=>m>=6&&m<=9)?'Southwest monsoon season: check rain and road conditions and keep a covered alternative.':
 months.some(m=>m>=10)?'Post-monsoon season: check for showers, especially on the southern peninsula.':
 months.some(m=>m>=3)?'Pre-monsoon season: check afternoon heat and plan a shaded break.':
 months.length?'Winter season: check early morning temperatures and visibility before travelling.':'The month varies. Check local conditions once your dates are set.';
 const large=['durga-puja','rath-yatra','chhath-puja','ganesh-chaturthi','kumbh-mela','holi','dev-deepawali','diwali','pushkar-fair','hornbill-festival'].includes(id);
 const advice={
  'durga-puja':['Expect queues at popular pandals in the evening. Visit one neighbourhood at a time.','Choose a refundable stay near a Metro station and check night service before leaving.'],
  'rath-yatra':['Plan for dense crowds along the chariot route. Agree a meeting point away from the procession.','Check Puri traffic restrictions before choosing your drop-off point.'],
  'chhath-puja':['Allow extra time near ghats at sunset and sunrise. Keep worship areas clear.','Confirm which ghats admit visitors and arrange a return journey before dawn.'],
  'hornbill-festival':['Leave time for queues around performance sessions.','Check festival passes, entry requirements and return transport from Kisama before booking.']
 }[id]||[large?'Allow for queues at peak celebrations. Try an earlier visit and agree a meeting point.':'Attendance varies by venue. Ask hosts about busy sessions and quieter visiting times.',large?'Shortlist refundable rooms early. Check access and return transport before paying.':'Check public access and ticket requirements with the host before committing to travel.'];
 panel.innerHTML='<summary>Weather, crowds &amp; booking tips</summary><p><b>Seasonal outlook</b> · '+season+' This is a broad India-wide guide, not a forecast. <a href="https://mausam.imd.gov.in/">Check local weather at IMD ↗</a></p><p><b>Crowds</b> · '+advice[0]+'</p><p><b>Before booking</b> · '+advice[1]+'</p><a href="../calendar.html?year=2027&festival='+id+'">Check 2027 listings →</a>';
 intro.after(panel);
})();

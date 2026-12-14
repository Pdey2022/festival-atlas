(function(root){
'use strict';
const estimate=typeof module==='object'?require('./allowance'):root.AtlasAllowance;
const T=typeof module==='object'?require('./trip-core.js'):root.AtlasTrip;
const orders=xs=>xs.length?xs.flatMap(x=>orders(xs.filter(y=>y!==x)).map(rest=>[x,...rest])):[[]];
function generate(db,selected,p){
 if(!p.start||!T.validDate(p.start)||!Number.isInteger(p.days)||p.days<1||p.days>60)throw Error('Choose an arrival date and 1–60 days first.');
 if(!selected.length||selected.length>3||new Set(selected.map(x=>x.f.id)).size!==selected.length)throw Error('Choose one to three different festivals.');
 const dates=Array.from({length:p.days},(_,i)=>new Date(Date.parse(p.start+'T00:00:00Z')+86400000*i).toISOString().slice(0,10));
 const stops=selected.map(({f,events,route})=>{
   const inRegion=code=>!p.region||db.states.some(s=>s.code===code&&s.region===p.region);
   const places=f.places.filter(a=>inRegion(a[1]));
   const event=[...events].sort((a,b)=>Number(b.status==='Published listing')-Number(a.status==='Published listing')||a.start.localeCompare(b.start))[0];
   const reference=event&&(event.nationwide||event.kind==='Holiday reference');
   const local=event&&!reference;
   const point=local?places.find(a=>event.place.toLowerCase().includes(a[0].toLowerCase())):
      places.find(a=>a[0]===route?.place)||places.find(a=>!event||event.nationwide||event.states.includes(a[1]));
   const place=point?.[0]||(local?event.place:db.states.find(s=>f.states.includes(s.code)&&inRegion(s.code))?.name);
   if(!place)throw Error('No destination matches this region. Try a different region.');
   const options=dates.flatMap((d,i)=>event?d>=event.start&&d<=event.end?[i]:[]:f.months.includes(+d.slice(5,7))?[i]:[]);
   return {f,event,route,point,place,options,reference};
 });
 // Minimise unknown legs first, then straight-line distance and uneven pacing.
 let best;
 for(const seq of orders(stops)){
   const legs=seq.slice(1).map((s,i)=>{
     const a=seq[i].point,b=s.point;
     return a&&b?T.distanceKm({lon:a[2],lat:a[3]},{lon:b[2],lat:b[3]}):null;
   });
   const distance=legs.reduce((sum,n)=>sum+(n??0),0),unknown=legs.filter(n=>n===null).length;
   function placeDays(indices,penalty){
     const i=indices.length;
     if(i===seq.length){
       if(!best||unknown<best.unknown||unknown===best.unknown&&(distance<best.distance||distance===best.distance&&penalty<best.penalty))
         best={seq,indices,legs,distance,unknown,penalty};
       return;
     }
     for(const d of seq[i].options){
       if(i&&d-indices[i-1]<(legs[i-1]===0?1:2))continue;
       placeDays([...indices,d],penalty+Math.abs(d-((i+.5)*dates.length/seq.length-.5)));
     }
   }
   placeDays([],0);
 }
 if(!best)throw Error('These stops cannot fit the selected dates with a transfer day between different places. Extend the trip or remove a festival.');
 const {seq,indices,legs}=best;
 const starts=indices.map((d,i)=>i?Math.ceil((indices[i-1]+d)/2):0);
 const plan=[],entries=[],people=p.adults+p.children;
 const budget=T.budget({currency:p.currency,travellers:people});
 let priced=0;
 seq.forEach((s,i)=>{
   const from=starts[i],until=starts[i+1]??dates.length,anchor=indices[i];
   const status=s.event?(s.event.status+(s.reference?' · holiday reference only':'')+(s.event.place?' · '+s.event.place:'')):'Seasonal idea · no matching listing';
   const notes=[status];
   const transfer=i>0&&legs[i-1]!==0;
   const first=from+Number(transfer),nights=Math.min(until,dates.length-1)-from;
   const local=s.route?.place===s.place?s.route:null;
   if(local)priced++;
   const allowance=estimate(local,p,until-from,nights).budget;
   for(const k of ['food','tickets','transport','accommodation']){
     budget[k]+=allowance[k];
     if(budget[k]>1e8)throw Error('Check the exchange rate and group size.');
   }
   budget.buffer=Math.max(budget.buffer,allowance.buffer);
   notes.push((local?'Route sample':'General allowance')+' · '+(p.style||'standard')+' · '+p.adults+' adults, '+p.children+' children · child food & activities '+(p.childPercent??100)+'%'+(p.currency==='INR'?'':' · INR '+p.rate+' per '+p.currency));
   for(let j=from;j<until;j++){
     let task;
     if(j===from&&transfer)task='Transfer from '+seq[i-1].place+' · '+(legs[i-1]===null?'distance unavailable':Math.round(legs[i-1])+' km straight line')+'. Check connections and overnight needs.';
     else if(j===anchor)task='Explore '+s.f.name+' if locally confirmed. Look for: '+(s.f.rituals?.[0]||s.f.theme)+'. '+status;
     else if(j===dates.length-1)task='Allow time for your onward journey. Check departure arrangements.';
     else if(j===first)task='Settle in and check local access. '+(s.point?.[4]||'Confirm the venue and return transport.');
     else if(j-first<=2)task=s.route?.days[j-first]?.alternative||s.f.tips?.[j-first-1]||'Plan a neighbourhood walk and a rest break.';
     else task='Flexible day · rest or explore locally.';
     plan.push({date:dates[j],place:s.place,task,festival:s.f.name});
     if(task.startsWith('Flexible day')){if(j===first+3||j===anchor+1)notes.push('From '+dates[j]+': flexible time between planned activities.');}
     else notes.push(dates[j]+': '+task);
   }
   const text=notes.join('\n');
   if(text.length>2000)throw Error('This plan is too long for trip notes. Try a shorter stay.');
   entries.push({id:s.f.id,place:s.place,date:s.event?.status==='Published listing'&&!s.reference?dates[anchor]:'',
     arrival:dates[from],departure:dates[Math.min(until,dates.length-1)],notes:text});
 });
 const trip=T.normalize({...T.empty(),title:seq.map(s=>s.f.name).join(' · '),start:p.start,end:dates.at(-1),entries,budget},db.festivals);
 return {trip,plan,legs,priced,total:T.budgetTotals(trip.budget).total};
}
if(typeof module==='object')module.exports=generate;else root.AtlasJourney=generate;
})(typeof window==='undefined'?globalThis:window);

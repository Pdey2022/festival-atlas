(function(root){
'use strict';
const estimate=typeof module==='object'?require('./allowance'):root.AtlasAllowance;

function recommend(db,routes,p){
 const {start='',month='',region='',interests=[],days,adults,children,budget,rate}=p;
 if(![days,adults,children].every(Number.isInteger)||days<1||days>60||adults<1||adults>20||children<0||children>20||
    !Number.isFinite(rate)||rate<=0||rate>100000||(budget!==null&&(!Number.isFinite(budget)||budget<=0||budget>1e9)))
   throw Error('Check trip length, group size, budget and exchange rate.');
 const months=new Set();
 let end='';
 if(start){
   const date=new Date(start+'T00:00:00Z');
   if(!/^20\d\d-\d\d-\d\d$/.test(start)||!Number.isFinite(+date)||date.toISOString().slice(0,10)!==start)throw Error('Choose a valid arrival date between 2000 and 2099.');
   for(let i=0;i<days;i++){months.add(date.getUTCMonth()+1);end=date.toISOString().slice(0,10);date.setUTCDate(date.getUTCDate()+1);}
 }else if(month)months.add(+month);
 const inRegion=code=>db.states.some(s=>s.code===code&&s.region===region);
 const results=[];
 for(const f of db.festivals){
   const regional=!region||f.regions.includes(region);
   const events=start?db.events.filter(e=>e.festival===f.id&&e.start<=end&&e.end>=start&&
     (!region||(e.nationwide?regional:e.states.some(inRegion)))):[];
   const seasonal=regional&&(!months.size||f.months.some(m=>months.has(m)));
   if(!events.length&&!seasonal)continue;
   const matches=interests.filter(i=>i==='Photography guidance'?f.tips?.some(t=>/photograph/i.test(t)):i==='Food traditions'?!!f.food:f.categories.includes(i));
   if(interests.length&&!matches.length)continue;
   const published=events.some(e=>e.status==='Published listing'&&!e.nationwide&&e.kind!=='Holiday reference');
   const tier=published?2:events.length?1:0;
   const route=routes.find(r=>r.festival===f.id&&f.places?.some(place=>place[0]===r.place&&(!region||inRegion(place[1]))));
   const cost=estimate(route,p,days,days-1).total;
   const fits=cost!==null&&budget!==null?cost<=budget:null;
   const parts=[];
   if(start)parts.push(['Dates',tier===2?50:tier===1?30:10,50]);
   if(interests.length)parts.push(['Interests',Math.round(30*matches.length/interests.length),30]);
   if(region)parts.push(['Region',10,10]);
   if(budget!==null)parts.push(['Budget',fits===null?10:fits?20:0,20]);
   const score=parts.length?Math.round(100*parts.reduce((s,x)=>s+x[1],0)/parts.reduce((s,x)=>s+x[2],0)):null;
   results.push({f,events,tier,matches,route,cost,fits,score,parts});
 }
 results.sort((a,b)=>b.tier-a.tier||b.score-a.score||a.f.name.localeCompare(b.f.name));
 return {results,end};
}
if(typeof module==='object'&&module.exports)module.exports=recommend;
else root.AtlasRecommend=recommend;
})(typeof window==='undefined'?globalThis:window);

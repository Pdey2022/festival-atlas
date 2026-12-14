(function(root){
'use strict';
const T=typeof module==='object'?require('./trip-core'):root.AtlasTrip;
function estimate(route,p,days,nights){
 const b=route?.budget;
 const scale={budget:.65,standard:1,luxury:2.5}[p.style||'standard'];
 const factor=p.rate>0?scale/p.rate:NaN;
 const people=p.adults+p.children;
 const weighted=p.adults+p.children*(p.childPercent??100)/100;
 const rates=b?{accommodation:b.accommodation/route.nights}: {accommodation:3000,food:800,transport:500,tickets:250};
 if(b)for(const k of ['food','transport','tickets'])rates[k]=b[k]/b.travellers/route.days.length;
 const budget={currency:p.currency,travellers:people,buffer:b?.buffer??15};
 for(const [k,rate] of Object.entries(rates)){
   const units=k==='accommodation'?Math.ceil(people/2)*nights:days*(k==='transport'?people:weighted);
   const value=Math.round(rate*units*factor*100)/100;
   if(!Number.isFinite(value)||value<0||value>1e8)throw Error('Check the exchange rate and group size.');
   budget[k]=value;
 }
 return {...T.budgetTotals(budget),budget};
}
if(typeof module==='object')module.exports=estimate;
else root.AtlasAllowance=estimate;
})(typeof window==='undefined'?globalThis:window);

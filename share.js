(function(root){
'use strict';
const T=typeof module==='object'?require('./trip-core'):root.AtlasTrip;
const day=d=>T.validDate(d)?d:'';
function snapshot(trip,db){
 return {v:1,start:day(trip.start),end:day(trip.end),stops:trip.entries.map(e=>{
   const f=db.festivals.find(f=>f.id===e.id);
   return [f.id,f.places?.find(p=>p[0]===e.place)?.[0]||'',day(e.arrival),day(e.departure),day(e.date)];
 })};
}
function decode(hash,db){
 if(hash.length>24000)throw Error();
 const s=JSON.parse(decodeURIComponent(hash.slice(1)));
 if(s.v!==1||!Array.isArray(s.stops)||!s.stops.length||s.stops.length>db.festivals.length)throw Error();
 const entries=s.stops.map(([id,place,arrival,departure,date])=>({id,place,arrival,departure,date}));
 const clean=snapshot({...s,entries},db);
 if(JSON.stringify(clean)!==JSON.stringify(s))throw Error();
 return clean;
}
if(typeof module==='object'){module.exports={snapshot,decode};return;}
const db=root.ATLAS,$=id=>document.getElementById(id);
const range=(a,b)=>a&&b&&a===b?a:[a,b].filter(Boolean).join(' to ');
const rows=s=>s.stops.map(([id,place,a,b,date],i)=>{
 const f=db.festivals.find(x=>x.id===id);
 return {id,title:(i+1)+'. '+f.name+(place?' · '+place:''),when:[range(a,b),date?'Visit: '+date:''].filter(Boolean).join(' · ')||'Dates flexible'};
});
const note='These are travel plans. Confirm festival dates and local access before booking.';
function summary(box,s){
 box.replaceChildren();
 function add(tag,text){const n=document.createElement(tag);n.textContent=text;box.append(n);return n;}
 add('h2',range(s.start,s.end)||'Flexible dates');
 for(const r of rows(s)){
   add('a',r.title).href='festivals/'+r.id+'.html';
   add('p',r.when);
 }
 add('p',note).className='note';
}
// Rasterise text so destination names and diacritics use the browser's fonts.
function download(s){
 const canvas=document.createElement('canvas');canvas.width=1190;canvas.height=1684;
 const ctx=canvas.getContext('2d'),pages=[];
 const items=rows(s);
 for(let offset=0;offset<items.length;offset+=11){
   ctx.fillStyle='#fffaf0';ctx.fillRect(0,0,1190,1684);
   function line(t,y,size,color='#193b32'){
     ctx.fillStyle=color;ctx.font=size+'px sans-serif';ctx.fillText(t,76,y,1038);
   }
   line('FESTIVAL ATLAS   /   INDIA',100,30,'#984422');
   line(range(s.start,s.end)||'Flexible dates',180,46);
   items.slice(offset,offset+11).forEach((r,i)=>{
     line(r.title,290+i*115,36);line(r.when,334+i*115,28,'#565449');
   });
   line(note,1570,25);line('Festival Atlas   /   '+(pages.length+1),1620,22);
   pages.push(atob(canvas.toDataURL('image/jpeg',.93).split(',')[1]));
 }
 const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>'];
 pages.forEach((jpg,i)=>{
   const n=3+i*3,draw='q 595 0 0 842 0 0 cm /Img Do Q';
   objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Img ${n+1} 0 R >> >> /Contents ${n+2} 0 R >>`,
   `<< /Type /XObject /Subtype /Image /Width 1190 /Height 1684 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n${jpg}\nendstream`,
   `<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`);
 });
 let pdf='%PDF-1.4\n',xref='xref\n0 '+(objects.length+1)+'\n0000000000 65535 f \n';
 objects.forEach((obj,i)=>{xref+=String(pdf.length).padStart(10,'0')+' 00000 n \n';pdf+=(i+1)+' 0 obj\n'+obj+'\nendobj\n';});
 pdf+=xref+'trailer\n<< /Size '+(objects.length+1)+' /Root 1 0 R >>\nstartxref\n'+pdf.length+'\n%%EOF';
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([Uint8Array.from(pdf,c=>c.charCodeAt(0))],{type:'application/pdf'}));
 a.download='festival-atlas-itinerary.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
if($('shared-plan')){
 function read(){
  const box=$('shared-plan');
  try{
    const s=decode(location.hash,db);summary(box,s);
    const b=document.createElement('button');b.textContent='Download PDF';b.onclick=()=>download(s);box.append(b);
  }catch{box.textContent='This itinerary link is incomplete or invalid. Ask for a new copy.';}
 }
 read();window.addEventListener('hashchange',read);return;
}
function show(trip){
 const box=$('share-trip');
 box.hidden=!trip.entries.length;
 if(box.hidden){box.open=false;return;}
 const s=snapshot(trip,db);
 const url=new URL('shared.html',location.href);
 url.hash=encodeURIComponent(JSON.stringify(s));
 summary($('share-preview'),s);
 $('share-url').value=url.href;
 $('share-copy').onclick=()=>root.AtlasUI.copy(url.href);
 $('share-whatsapp').href='https://wa.me/?text='+encodeURIComponent('My Festival Atlas itinerary: '+url.href);
 $('share-whatsapp').hidden=url.href.length>1500;
 $('share-pdf').onclick=()=>download(s);
}
if($('plan-route'))root.showTripShare=show;
else document.addEventListener('atlas:trip-updated',e=>show(e.detail.trip));
})(typeof window==='undefined'?globalThis:window);

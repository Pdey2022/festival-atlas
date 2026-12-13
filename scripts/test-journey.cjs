const assert=require('node:assert/strict'),generate=require('../journey-core'),find=require('../smart-finder'),T=require('../trip-core'),db=require('../content/catalog.json'),routes=require('../content/itineraries.json');
function build(ids,prefs={}){
 const p={days:7,start:'2027-10-04',currency:'INR',adults:2,children:0,rate:1,budget:null,...prefs};
 const {results}=find(db,routes,p);
 return generate(db,ids.map(id=>{const r=results.find(x=>x.f.id===id);assert(r,id);return r;}),p);
}
const a=build(['durga-puja'],{start:'2027-10-06',days:3});
assert.equal(a.total,16330);assert.equal(a.trip.entries[0].date,'');assert.equal(a.plan.length,3);
assert.equal(a.trip.entries[0].departure,'2027-10-08');assert.deepEqual(T.normalize(JSON.parse(JSON.stringify(a.trip)),db.festivals),a.trip);
const b=build(['holi'],{start:'2027-03-22',days:1,region:'West'});
assert.equal(b.trip.entries[0].date,'2027-03-22');assert.match(b.trip.entries[0].place,/Jaipur/);assert.equal(b.priced,0);
const c=build(['diwali','durga-puja'],{days:28});
assert.equal(c.trip.entries[0].id,'durga-puja');assert(c.legs[0]>1000);assert.equal(c.priced,1);
assert(c.plan.some(day=>day.task.includes('Transfer from')));assert.equal(c.plan.length,28);
assert.equal(c.trip.entries[0].departure,c.trip.entries[1].arrival);
assert.throws(()=>build(['durga-puja','diwali'],{days:1,start:'2027-10-06'}),/cannot fit/);
const d=build(['hornbill-festival'],{start:'2027-12-29',days:5});
assert.equal(d.trip.end,'2028-01-02');assert.equal(d.trip.entries[0].date,'');assert.equal(d.total,43200);
assert.equal(build(['onam'],{start:'2027-09-10',days:4,children:2,rate:100,currency:'GBP'}).total,487.6);
assert.equal(build(['holi','gangaur'],{start:'2027-03-22',region:'West',days:25}).legs[0],null);
assert.equal(build(['durga-puja','kali-puja'],{days:2,start:'2027-10-06'}).legs[0],0);
console.log('Journey tests passed');

const assert=require('node:assert/strict'),db=require('../content/catalog.json');
const {snapshot,decode}=require('../share');
const secret='private booking reference';
const trip={title:secret,budget:{other:413},start:'2027-10-04',entries:[
 {id:'durga-puja',place:'Kolkata',notes:secret,bookings:{hotel:secret},arrival:'2027-10-05'},
 {id:'diwali',place:secret,date:'not a date'}]};
const s=snapshot(trip,db),hash='#'+encodeURIComponent(JSON.stringify(s));
assert.deepEqual(decode(hash,db),s);
assert.equal(s.stops[0][1],'Kolkata');
assert.equal(s.stops[1][1],'');
assert(!JSON.stringify(s).includes(secret));
assert(!('budget' in s));
for(const h of ['#%',hash.slice(0,-5),hash.replace('Kolkata','custom'),hash.replace('diwali','unknown'),hash.replace('2027-10-05','2027-02-30')])assert.throws(()=>decode(h,db));
assert(!require('fs').readFileSync('sitemap.xml','utf8').includes('shared.html'));

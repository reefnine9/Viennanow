import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const data=JSON.parse(fs.readFileSync(new URL('../public/data/vienna-christmas-markets-2026.json',import.meta.url),'utf8'));
const city=data.markets.filter(m=>m.category==='city_permitted');
const extra=data.markets.filter(m=>m.category==='additional_winter_event');
test('2026 Christmas catalogue has 15 city-permitted markets and 7 separately identified events',()=>{
 assert.equal(data.season,'2026-2027');
 assert.equal(data.timeZone,'Europe/Vienna');
 assert.equal(city.length,15);
 assert.equal(extra.length,7);
 assert.equal(new Set(data.markets.map(m=>m.id)).size,22);
 assert.equal(city.reduce((n,m)=>n+m.stalls.total,0),814);
});
test('Every market is traceable, with usable display name and groundable venue address',()=>{
 for(const m of data.markets){
  assert.ok(m.name.ko&&m.name.de&&m.name.en,m.id+' names');
  assert.match(m.address,/Wien, Austria$/,m.id+' address');
  assert.ok(m.sources.some(s=>s.url.startsWith('https://')),m.id+' source');
  assert.ok(m.location.verification,m.id+' coordinate verification');
  assert.ok(m.schedule.timezone==='Europe/Vienna',m.id+' timezone');
  if(m.schedule.start||m.schedule.end){
   assert.match(m.schedule.start,/^2026-\d\d-\d\d$/);
   assert.match(m.schedule.end,/^202[67]-\d\d-\d\d$/);
   assert.ok(m.schedule.start<=m.schedule.end,m.id+' date ordering');
  }
  for(const time of Object.values(m.schedule.weekly||{})){
   assert.match(time.open,/^\d\d:\d\d$/);
   assert.match(time.close,/^\d\d:\d\d$/);
  }
 }
});
test('Uncertain dates and coordinate precision are never presented as verified',()=>{
 const conflicts=['stephansplatz','belvedere','karlsplatz','schoenbrunn','tuerkenschanzpark'];
 for(const id of conflicts)assert.ok(data.markets.find(m=>m.id===id)?.scheduleConflicts?.length,id+' should retain conflicts');
 for(const m of data.markets)if(m.location.verification==='pending_exact_entrance_geocoding'){
  assert.equal(m.location.lat,null);
  assert.equal(m.location.lon,null);
 }
 for(const m of extra.filter(x=>!x.schedule.start)){
  assert.equal(m.status,'listed_dates_not_verified');
  assert.equal(m.schedule.weekly,null);
 }
});

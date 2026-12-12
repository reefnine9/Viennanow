import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const dir=new URL('../public/',import.meta.url);
const html=fs.readFileSync(new URL('christmas.html',dir),'utf8');
const css=fs.readFileSync(new URL('christmas.css',dir),'utf8');
const js=fs.readFileSync(new URL('christmas.js',dir),'utf8');
const data=JSON.parse(fs.readFileSync(new URL('data/vienna-christmas-markets-2026.json',dir),'utf8'));
const media=JSON.parse(fs.readFileSync(new URL('photo_manifest.json',dir),'utf8'));

test('Christmas market standalone page loads seasonal data, map, photos and detail UI',()=>{
 assert.doesNotThrow(()=>new vm.Script(js,{filename:'christmas.js'}));
 for(const item of ['xmas-map','xmas-list','xmas-date','xmas-query','xmas-fit','xmas-locate','xmas-detail-root','christmas.js','christmas.css'])assert.ok(html.includes(item),item);
 for(const item of ['L.map','L.tileLayer','L.marker','bindPopup','daySchedule','data-market','data-show','photo_manifest.json','vienna-christmas-markets-2026.json','window.addEventListener'])assert.ok(js.includes(item),item);
 assert.match(css,/#xmas-map\s*\{/);
 assert.match(css,/\.xmas-list\s*\{/);
 assert.match(css,/prefers-reduced-motion/);
});

test('All 15 city licensed Christmas markets have source-grounded approximate geographic centers',()=>{
 const city=data.markets.filter(m=>m.category==='city_permitted');
 assert.equal(city.length,15);
 assert.ok(city.every(m=>Number.isFinite(m.location.lat)&&Number.isFinite(m.location.lon)));
 assert.ok(city.every(m=>m.location.verification==='approximate_market_area_center'));
 assert.ok(city.every(m=>m.location.sourceUrl==='https://viennalivingmap.com/data/christkindlmaerkte.json'));
 for(const m of city){
  assert.ok(m.location.lat>48.1&&m.location.lat<48.35,m.id+' latitude');
  assert.ok(m.location.lon>16.2&&m.location.lon<16.6,m.id+' longitude');
 }
});

test('Additional events remain listed even if venue coordinates or dates are unverified',()=>{
 const extra=data.markets.filter(m=>m.category==='additional_winter_event');
 assert.equal(extra.length,7);
 assert.equal(extra.filter(m=>m.location.lat===null).length,5);
 assert.match(js,/if\(!s.start\|\|!s.end\)return \{status:'uncertain'/);
 assert.match(js,/if\(ui.filter==='uncertain'/);
 assert.match(js,/if\(ui.filter==='open'&&daySchedule\(m,ui.date\).status!=='expected'\)/);
});

test('Every embedded venue photo is already included in the documented Wikimedia licensing manifest',()=>{
 const ids=new Set(media.filter(p=>p.creator&&p.license&&p.source&&p.licenseUrl).map(p=>p.placeId));
 const pictured=data.markets.filter(m=>m.photoPlaceId);
 assert.ok(pictured.length>=8);
 assert.ok(pictured.every(m=>ids.has(m.photoPlaceId)&&m.photoIsVenueContext));
 assert.match(js,/p\.licenseUrl/);
 assert.match(js,/w\('venue'\)/);
});

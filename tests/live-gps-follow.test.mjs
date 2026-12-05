import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html=fs.readFileSync(new URL('../public/index.html',import.meta.url),'utf8');

test('live GPS follows a moving user without zoom resets',()=>{
 const follow=html.slice(html.indexOf('function vnGpsFocus('),html.indexOf('function initMap(){'));
 const gps=html.slice(html.indexOf('function vnStartGps(){'),html.indexOf('function useGps(){'));
 assert.match(follow,/map\.panTo\(point/);
 assert.doesNotMatch(follow,/setView|setZoom|flyTo/);
 assert.match(gps,/navigator\.geolocation\.watchPosition/);
 assert.match(gps,/enableHighAccuracy:true/);
 assert.match(gps,/maximumAge:0/);
 assert.match(gps,/vnGpsOverlay\(\)/);
 assert.match(gps,/vnGpsFocus\(vnMapLocation\)/);
});

test('filter stale and low-quality GPS fixes, do not disable follow on pinch zoom',()=>{
 assert.match(html,/Date\.now\(\)-time>20000/);
 assert.match(html,/accuracy>previous\.accuracy\*2/);
 assert.match(html,/map\.on\('dragstart boxzoomstart',vnBrowseMap\)/);
 assert.doesNotMatch(html,/map\.on\('dragstart zoomstart/);
 assert.match(html,/vnGpsDot\.on\('click',\(\)=>useGps\(\)\)/);
});

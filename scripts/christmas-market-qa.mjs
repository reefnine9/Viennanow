import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import fs from 'node:fs/promises';
const base=process.env.VIENNANOW_TEST_URL||'http://127.0.0.1:8765';
const browser=await chromium.launch({headless:true});
const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
const page=await context.newPage();
const errors=[];
page.on('pageerror',e=>errors.push(String(e.message)));
await page.route('https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',async route=>{
 const content=await fs.readFile('node_modules/leaflet/dist/leaflet.js','utf8');
 await route.fulfill({status:200,contentType:'application/javascript',body:content});
});
await page.route('https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',async route=>{
 const content=await fs.readFile('node_modules/leaflet/dist/leaflet.css','utf8');
 await route.fulfill({status:200,contentType:'text/css',body:content});
});
// Simulate failure of Vienna's primary map service and verify the OSM fallback loads a real image.
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4//8/AwAI/AL+XWMZ4QAAAABJRU5ErkJggg==','base64');
let viennaRequests=0,osmRequests=0;
await page.route(/^https:\/\/mapsneu\.wien\.gv\.at\/basemap\//,route=>{viennaRequests++;return route.abort()});
await page.route(/^https:\/\/tile\.openstreetmap\.org\//,route=>{osmRequests++;return route.fulfill({status:200,contentType:'image/png',body:png})});
await page.route(/^https:\/\/(?:commons\.wikimedia\.org|upload\.wikimedia\.org)\//,route=>route.abort());
try{
 await page.goto(base+'/christmas.html',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelectorAll('.xmas-pin').length===17,{timeout:15000});
 assert.equal(await page.locator('.xmas-pin').count(),17,'17 grounded market pins');
 await page.waitForFunction(()=>document.querySelectorAll('.leaflet-tile-loaded').length>0,{timeout:15000});
 assert.ok(viennaRequests>0,'primary Vienna basemap attempted');
 assert.ok(osmRequests>0,'OSM fallback attempted after primary map unavailable');
 assert.equal(await page.locator('#xmas-map-status:not([hidden])').count(),0,'no failed map status while tiles loaded');
 const mapMetrics=await page.locator('#xmas-map').evaluate(el=>({width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height}));
 assert.ok(mapMetrics.width>300&&mapMetrics.height>300,'usable map viewport');
 assert.match(await page.locator('#xmas-result-count').innerText(),/22곳/);
 await page.locator('#xmas-view-list').click();
 assert.equal(await page.locator('.xmas-tile').count(),22,'all 22 listed');
 await page.locator('[data-type="city"]').click();
 assert.equal(await page.locator('.xmas-tile').count(),15,'official 15');
 await page.locator('[data-type="extra"]').click();
 assert.equal(await page.locator('.xmas-tile').count(),7,'extra 7');
 await page.locator('[data-type="all"]').click();
 await page.locator('.xmas-tile[data-market="rathaus"]').click();
 assert.equal(await page.locator('#xmas-detail-root[hidden]').count(),0,'detail opens');
 assert.ok((await page.locator('.xmas-detail').innerText()).includes('라이선스')||
   (await page.locator('.xmas-detail a[href*="creativecommons.org"]').count())>0,'credits linked');
 await page.locator('.xmas-detail [data-show="rathaus"]').click();
 assert.equal(await page.locator('#xmas-map-wrap[hidden]').count(),0,'detail show on map');
 await page.locator('#xmas-language').click();
 assert.match(await page.locator('#xmas-title').innerText(),/Vienna Christmas Markets/);
 // Seasonal home banner must appear at the top of the original ViennaNow home screen.
 await page.goto(base+'/index.html',{waitUntil:'domcontentloaded'});
 await page.waitForSelector('.home21',{timeout:15000});
 const isSeason=await page.evaluate(()=>{
  const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Vienna',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  return day>='2026-11-01'&&day<='2027-01-06';
 });
 if(isSeason){
  const promo=page.locator('.home21 > a.vn66-xmas-promo');
  assert.equal(await promo.count(),1,'Christmas banner displayed as first home item');
  assert.equal(await promo.getAttribute('href'),'/christmas-guide.html');
  await promo.click();
  await page.waitForURL(/\/christmas-guide\.html/);
  await page.waitForSelector('.wg-rank',{timeout:15000});
  assert.equal(await page.locator('.wg-rank').count(),12);
  await page.getByRole('link',{name:/전체 지도 보기|Explore all on the map/}).first().click();
  await page.waitForURL(/\/christmas\.html/);
  await page.waitForFunction(()=>document.querySelectorAll('.xmas-pin').length===17);
 }
 // Simulate unavailable primary CDN scripts/styles. Local CSS and the alternative CDN
 // must still render the interactive Christmas market pins and visible map tiles.
 const fallbackPage=await context.newPage();
 const fallbackErrors=[];
 fallbackPage.on('pageerror',err=>fallbackErrors.push(err.message));
 await fallbackPage.route('https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',route=>route.abort());
 await fallbackPage.route('https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',route=>route.abort());
 await fallbackPage.route('https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js',async route=>{
  const content=await fs.readFile('node_modules/leaflet/dist/leaflet.js','utf8');
  await route.fulfill({status:200,contentType:'application/javascript',body:content});
 });
 await fallbackPage.route(/^https:\/\/mapsneu\.wien\.gv\.at\/basemap\//,route=>route.abort());
 await fallbackPage.route(/^https:\/\/tile\.openstreetmap\.org\//,route=>route.fulfill({status:200,contentType:'image/png',body:png}));
 await fallbackPage.route(/^https:\/\/(?:commons\.wikimedia\.org|upload\.wikimedia\.org)\//,route=>route.abort());
 await fallbackPage.goto(base+'/christmas.html',{waitUntil:'domcontentloaded'});
 await fallbackPage.waitForFunction(()=>document.querySelectorAll('.xmas-pin').length===17,{timeout:15000});
 await fallbackPage.waitForFunction(()=>document.querySelectorAll('.leaflet-tile-loaded').length>0,{timeout:15000});
 const tilePos=await fallbackPage.locator('.leaflet-tile-loaded').first().evaluate(el=>getComputedStyle(el).position);
 assert.equal(tilePos,'absolute','locally bundled Leaflet positioning works without CDN CSS');
 assert.deepEqual(fallbackErrors,[],'no JS exceptions when primary Leaflet CDN is blocked');
 await fallbackPage.close();
 assert.equal(errors.length,0,'no uncaught page JS errors: '+errors.join('; '));
 console.log('Christmas market QA PASSED: 17 map pins, viable fallback tiles, filters, details, credits, English and home shortcut');
}catch(e){
 console.error('Christmas market QA failed:',e);
 if(errors.length)console.error('Page errors:',errors);
 process.exitCode=1;
}finally{await browser.close();}

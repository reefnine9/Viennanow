import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.env.VIENNANOW_TEST_URL || 'http://127.0.0.1:8765';
const out = 'artifacts/play-store-v10';
await fs.mkdir(out,{recursive:true});
const browser = await chromium.launch({headless:true});
const context = await browser.newContext({
 viewport:{width:360,height:640},deviceScaleFactor:3,isMobile:true,hasTouch:true,
 locale:'ko-KR',timezoneId:'Europe/Vienna',reducedMotion:'reduce'
});
const page = await context.newPage();
const exceptions=[];
page.on('pageerror',err=>exceptions.push(String(err.message)));
page.on('console',message=>{if(message.type()==='error')console.log('BROWSER_WARNING '+message.text().slice(0,200))});
await page.route('https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',async route=>{
 const content=await fs.readFile('node_modules/leaflet/dist/leaflet.js','utf8');
 await route.fulfill({status:200,contentType:'application/javascript',body:content});
});
await page.route('https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',async route=>{
 const content=await fs.readFile('node_modules/leaflet/dist/leaflet.css','utf8');
 await route.fulfill({status:200,contentType:'text/css',body:content});
});
const filename=(n,slug)=>out+'/'+String(n).padStart(2,'0')+'-'+slug+'.jpg';
const stats=[];
async function capture(n,slug){
 await page.waitForTimeout(600);
 const file=filename(n,slug);
 const bytes=await page.screenshot({path:file,type:'jpeg',quality:92,animations:'disabled',timeout:20000});
 const dims=await page.evaluate(()=>({w:innerWidth,h:innerHeight,documentWidth:document.documentElement.scrollWidth}));
 assert.equal(dims.w,360,'Viewport width should be 360 CSS px');
 assert.equal(dims.documentWidth,360,'Horizontal overflow in screenshot '+slug);
 stats.push({file,bytes:bytes.length,pixels:'1080x1920'});
 console.log('SCREENSHOT_OK '+file+' '+bytes.length+' bytes');
}
async function jump(selector,offset=75){
 await page.locator(selector).first().waitFor({state:'visible',timeout:16000});
 await page.evaluate(({selector,offset})=>{
  const e=document.querySelector(selector);
  window.scrollTo({top:window.scrollY+e.getBoundingClientRect().top-offset,behavior:'instant'});
 },{selector,offset});
 await page.waitForTimeout(600);
}
async function readyPhoto(selector){
 await page.waitForFunction(selector=>{
  const img=document.querySelector(selector);return img&&img.complete&&img.naturalWidth>100;
 },selector,{timeout:17000});
}
try{
 // Screen 1 — homepage with the real in-app seasonal banner.
 await page.goto(base+'/index.html',{waitUntil:'domcontentloaded'});
 await page.locator('#bottom button.tab').first().waitFor({timeout:18000});
 await page.locator('.home21 > a.vn66-xmas-promo').waitFor({timeout:16000});
 await capture(1,'viennanow-home-christmas');

 // Screen 2 — Christmas guide opening, actual seasonal image, genuine title and navigation.
 await page.goto(base+'/christmas-guide.html',{waitUntil:'domcontentloaded'});
 await page.locator('.wg-rank').first().waitFor({timeout:17000});
 await readyPhoto('#wg-hero-photo img');
 await capture(2,'christmas-guide-cover');

 // Screen 3 — editorial first-ranked market with source-attributed photo.
 await jump('#wg-rank-rathaus',110);
 await readyPhoto('#wg-rank-rathaus .wg-rank-photo img');
 await capture(3,'christmas-top12');

 // Screen 4 — market map with actual basemap tiles; never take a fake/blank map screenshot.
 await page.goto(base+'/christmas.html',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelectorAll('.xmas-pin').length===17,{timeout:20000});
 await jump('.xmas-results',85);
 let realTile=false;
 try{
  await page.waitForFunction(()=>Array.from(document.querySelectorAll('#xmas-map .leaflet-tile-loaded')).some(img=>img.complete&&img.naturalWidth>=200),null,{timeout:17000});
  realTile=true;
 }catch(e){console.log('STORE_SCREENSHOT_MAP_UNAVAILABLE: '+e.message.slice(0,150))}
 if(realTile)await capture(4,'christmas-markets-map');
 else console.log('STORE_SCREENSHOT_MAP_SKIPPED: No true tile imagery, not creating misleading image');

 // Screen 5 — photo journal grid on actual guide page.
 await page.goto(base+'/christmas-guide.html',{waitUntil:'domcontentloaded'});
 await page.locator('.wg-gallery-card').first().waitFor({timeout:17000});
 await jump('#wg-gallery',105);
 await readyPhoto('.wg-gallery-card img');
 await capture(5,'christmas-photo-gallery');

 // Screen 6 — detailed market information & walking directions.
 await page.goto(base+'/christmas.html?market=rathaus',{waitUntil:'domcontentloaded'});
 await page.locator('#xmas-detail-root:not([hidden]) .xmas-detail').waitFor({timeout:20000});
 const details=await page.locator('.xmas-detail').innerText();
 assert.match(details,/Rathaus|라트하우스/);
 await capture(6,'christmas-market-details');

 assert.equal(exceptions.length,0,'Unexpected app JavaScript errors: '+exceptions.join(' | '));
 assert.ok(stats.length>=5,'Need at least five genuine screenshots');
 const files=stats.map(x=>'- '+x.file.split('/').pop()+' ('+x.pixels+')').join('\n');
 await fs.writeFile(out+'/README.txt',[
  'ViennaNow v10 · Google Play Store Screenshot Set',
  'Captured using Chromium in a 360×640 CSS mobile viewport with 3× device scale.',
  'Result: 1080×1920 JPEG, genuine app interface rendered from the current repository.',
  'These are web-runtime preview images. For highest fidelity to Android, capture the installed',
  'release from an Android device before final public store publication.',
  'Suggested order: Home → Christmas Guide → Top 12 → Map (if included) → Gallery → Details.',
  'No additional marketing claims or phone frames were composited.',
  'Screenshots show app features that must be in the uploaded v10 AAB before publication.',
  '',
  files,''
 ].join('\n'),'utf8');
 console.log('PLAY_STORE_SCREENSHOTS_SUMMARY='+JSON.stringify(stats));
}finally{await browser.close()}

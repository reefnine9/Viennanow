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
await page.route(/^https:\/\/(?:tile\.openstreetmap\.org|commons\.wikimedia\.org|upload\.wikimedia\.org)\//,route=>route.abort());
try{
 await page.goto(base+'/christmas.html',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelectorAll('.xmas-pin').length===17,{timeout:15000});
 assert.equal(await page.locator('.xmas-pin').count(),17,'17 grounded market pins');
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
 assert.equal(errors.length,0,'no uncaught page JS errors: '+errors.join('; '));
 console.log('Christmas market QA PASSED: 17 map pins, 22 listings, filters, details, credits, map focus, English');
}catch(e){
 console.error('Christmas market QA failed:',e);
 if(errors.length)console.error('Page errors:',errors);
 process.exitCode=1;
}finally{await browser.close();}

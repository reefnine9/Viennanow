import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import fs from 'node:fs/promises';

const base=process.env.VIENNANOW_TEST_URL||'http://127.0.0.1:8765';
const browser=await chromium.launch({headless:true});
const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
const page=await context.newPage();
const exceptions=[];
page.on('pageerror',error=>exceptions.push(String(error.message)));
const photoRequests=[];
await page.route(/^https:\/\/(?:commons\.wikimedia\.org|upload\.wikimedia\.org)\//,route=>{photoRequests.push(route.request().url());return route.abort()});
await page.route('https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',async route=>{
 const content=await fs.readFile('node_modules/leaflet/dist/leaflet.js','utf8');
 await route.fulfill({status:200,contentType:'application/javascript',body:content});
});
await page.route('https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',async route=>{
 const content=await fs.readFile('node_modules/leaflet/dist/leaflet.css','utf8');
 await route.fulfill({status:200,contentType:'text/css',body:content});
});
await page.route(/^https:\/\/mapsneu\.wien\.gv\.at\/basemap\//,route=>route.abort());
const tile=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4//8/AwAI/AL+XWMZ4QAAAABJRU5ErkJggg==','base64');
await page.route(/^https:\/\/tile\.openstreetmap\.org\//,route=>route.fulfill({status:200,contentType:'image/png',body:tile}));
try{
 await page.goto(base+'/christmas-guide.html',{waitUntil:'domcontentloaded'});
 await page.waitForSelector('.wg-rank',{timeout:15000});
 assert.equal(await page.locator('.wg-rank').count(),12,'top twelve ranked cards');
 assert.match(await page.locator('#wg-ranking-method').innerText(),/편집 추천 순위/,'ranking must not claim official authority');
 assert.equal(await page.locator('.wg-gallery-card').count(),28,'20 market and 8 licensed venue photographs');
 assert.equal(await page.locator('.wg-gallery-card').filter({hasText:'주변 명소 참고 사진'}).count(),8,'context images explicitly distinguished');
 assert.equal(await page.locator('a[href^="/christmas.html?market="]').count(),12,'each ranking links to matching map detail');
 assert.equal(await page.locator('.wg-rank').first().locator('.wg-rank-name').innerText(),'라트하우스 광장');
 assert.ok((await page.locator('.wg-gallery-card').nth(0).locator('img').getAttribute('src')).includes('commons.wikimedia.org'));
 assert.equal(await page.locator('.wg-gallery-card img').count(),28);
 await page.locator('.wg-gallery-card button').first().click();
 assert.ok(await page.locator('#wg-photo-dialog').evaluate(el=>el.open),'photo lightbox opens');
 assert.match(await page.locator('#wg-dialog-credit').innerText(),/CC BY-SA/);
 assert.equal(await page.locator('#wg-dialog-credit').getAttribute('target'),'_blank');
 await page.locator('.wg-dialog-close').click();
 assert.equal(await page.locator('#wg-photo-dialog').evaluate(el=>el.open),false,'lightbox closes');
 await page.locator('#wg-language').click();
 assert.match(await page.locator('#wg-intro-title').innerText(),/One city/);
 assert.match(await page.locator('#wg-ranking-method').innerText(),/editorial ranking/);
 assert.equal(await page.locator('.wg-rank').count(),12,'English translation keeps all rankings');
 const link=page.locator('.wg-rank').first().locator('a[href^="/christmas.html?market="]');
 assert.equal(await link.getAttribute('href'),'/christmas.html?market=rathaus');
 await link.click();
 await page.waitForURL(/\/christmas\.html\?market=rathaus/);
 await page.waitForSelector('#xmas-detail-root:not([hidden])',{timeout:15000});
 assert.match(await page.locator('.xmas-detail h2').innerText(),/Rathausplatz|라트하우스/);
 assert.equal(await page.locator('#xmas-guide').getAttribute('href'),'/christmas-guide.html');
 assert.deepEqual(exceptions,[],'no uncaught page JS exceptions');
 console.log('Christmas guide QA PASSED: top 12, 28 attributed photos, image modal, bilingual copy, direct market details, map back link.');
}catch(e){console.error('Christmas guide QA failed',e);console.error('Page errors',exceptions);process.exitCode=1}
finally{await browser.close()}

import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import fs from 'node:fs/promises';
const base='http://127.0.0.1:8765';
const widths=[360,390,430];
const browser=await chromium.launch({headless:true});
const all=[];
for(const width of widths){
 const context=await browser.newContext({viewport:{width,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const page=await context.newPage();
 const errors=[];
 page.on('pageerror',err=>errors.push(err.message));
 await page.goto(base+'/christmas-guide.html',{waitUntil:'domcontentloaded'});
 await page.waitForSelector('.wg-rank',{timeout:14000});
 await page.waitForTimeout(1400);
 const diag=await page.evaluate(()=>{
  const by=selector=>{const el=document.querySelector(selector);if(!el)return null;const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,scrollWidth:el.scrollWidth,clientWidth:el.clientWidth}};
  const images=Array.from(document.querySelectorAll('img'));
  const horizontal=Array.from(document.querySelectorAll('body *')).filter(el=>{
   const style=getComputedStyle(el);if(style.position==='fixed')return false;
   const r=el.getBoundingClientRect();return r.width>0&&r.left<-3||r.right>innerWidth+3;
  }).slice(0,12).map(el=>({tag:el.tagName,className:String(el.className).slice(0,65),left:Math.round(el.getBoundingClientRect().left),right:Math.round(el.getBoundingClientRect().right)}));
  return {viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,
    shell:by('.wg-shell'),header:by('.wg-header'),hero:by('.wg-hero'),heroTitle:by('.wg-hero h1'),heroActions:by('.wg-hero-actions'),
    sectionNav:by('.wg-section-nav'),rank:by('.wg-rank'),rankImage:by('.wg-rank-photo'),rankingMethod:by('#wg-ranking-method'),
    gallery:by('.wg-gallery'),galleryCard:by('.wg-gallery-card'),footer:by('.wg-footer'),
    rankCount:document.querySelectorAll('.wg-rank').length,photoCount:document.querySelectorAll('.wg-gallery-card').length,
    imageLoaded:images.filter(img=>img.complete&&img.naturalWidth>0).length,
    imageFailed:images.filter(img=>img.complete&&img.naturalWidth===0).length,
    imagePending:images.filter(img=>!img.complete).length,
    horizontal};
 });
 diag.width=width;diag.errors=errors;all.push(diag);
 // Force-load the complete licensed gallery to detect unavailable image URLs,
 // rather than mistaking off-screen lazy-loaded images for failures.
 if(width===390){
  await page.evaluate(()=>document.querySelectorAll('img').forEach(img=>{img.loading='eager';img.decoding='async'}));
  await page.waitForTimeout(8500);
  const photoAudit=await page.evaluate(()=>Array.from(document.querySelectorAll('.wg-gallery-card')).map((card,i)=>{
   const img=card.querySelector('img');
   return {i,caption:card.querySelector('figcaption')?.innerText,url:img?.getAttribute('src'),loaded:!!img?.naturalWidth,complete:!!img?.complete};
  }));
  console.log('VIENNA_PHOTO_AUDIT='+JSON.stringify(photoAudit));
 }
 await fs.mkdir('artifacts/christmas-guide-visual',{recursive:true});
 // Use screenshots as downloadable proof and log JPEG bytes in short chunks so the reviewer can inspect pixels.
 const shot=async(label,selector)=>{
  if(selector)await page.locator(selector).first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  const bytes=await page.screenshot({type:'jpeg',quality:62,fullPage:false});
  await fs.writeFile('artifacts/christmas-guide-visual/'+label+'.jpg',bytes);
  const b64=bytes.toString('base64');
  for(let i=0;i<b64.length;i+=3200)console.log('VN_SCREENSHOT|'+label+'|'+(i/3200)+'|'+b64.slice(i,i+3200));
 };
 await shot('home-'+width,null);
 if(width===390){await shot('ranking-390','#wg-rank-rathaus');await shot('gallery-390','#wg-gallery');}
 await context.close();
}
console.log('MOBILE_DIAGNOSTICS_JSON='+JSON.stringify(all));
for(const d of all){
 assert.equal(d.documentWidth,d.viewport,'Horizontal overflow at width '+d.width+': '+JSON.stringify(d.horizontal));
 assert.equal(d.rankCount,12,'Rank cards');
 assert.equal(d.photoCount,28,'Photo thumbnails');
 assert.equal(d.errors.length,0,'Browser errors at '+d.width+': '+d.errors.join(','));
 assert.ok(d.rank.w>290&&d.rank.w<=d.viewport,'Rank card sizing');
 assert.ok(d.heroActions.right<=d.viewport+1,'Hero buttons clipped');
}
await browser.close();
console.log('VIENNANOW GUIDE VISUAL PASS: 360,390,430 mobile layouts checked.');
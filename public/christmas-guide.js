/* ViennaNow Christmas editorial guide, 2026/27.
   Curated ranking ≠ official ranking. All market photos independently attributed. */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[c]));
const safeUrl=url=>{try{const u=new URL(String(url));return u.protocol==='https:'?u.href:'#'}catch{return '#'}};
const portrait=(photo,alt,idx,className='')=>`<img class="${className}" data-guide-photo="${idx}" loading="lazy" decoding="async" referrerpolicy="no-referrer" src="${esc(safeUrl(photo.url))}" alt="${esc(alt)}">`;
const site={lang:'ko',guide:null,markets:new Map(),photos:[],landmarks:[]};
try{site.lang=JSON.parse(localStorage.getItem('viennanow_p9')||localStorage.getItem('viennanow_p8')||'{}').contentLang==='en'?'en':'ko'}catch{}
const texts={
ko:{
 title:'비엔나의 겨울은<br>크리스마스 마켓에서',
 hero:'궁전 앞 광장, 중세 골목, 시청 앞까지. 비엔나의 크리스마스 마켓을 취향에 맞게 골라보세요.',
 map:'📍 전체 지도 보기',top:'★ 추천 순위',introNav:'소개',rankNav:'추천 TOP 12',photoNav:'사진',tipsNav:'여행 팁',
 introTitle:'같은 크리스마스 마켓, 다른 매력',
 intro:'비엔나의 크리스마스 마켓은 한곳에 모여 있지 않습니다. 시청 앞의 화려한 조명, 쇤브룬의 황실 분위기, 슈피텔베르크의 아늑한 골목길까지, 동네마다 전혀 다른 겨울 풍경을 만날 수 있습니다.',
 nCity:'시 공식 허가 마켓',nOther:'추가 겨울 행사',nTop:'추천 마켓 TOP',
 note:'2026년 시청 공식 허가 마켓 15곳과 별도 겨울 행사 7곳을 구분했습니다. 방문 전 실제 운영기간과 영업시간을 확인하세요.',
 mosaic:'사진으로 먼저 만나는 비엔나',rankTitle:'놓치기 아쉬운 마켓 TOP 12',mapInline:'지도에서 보기 ↗',
 galleryTitle:'사진으로 떠나는 마켓 산책',galleryDesc:'사진은 실제 마켓 현장 사진과 주변 명소 참고 사진을 구분합니다. 사진별 촬영 연도·저작자·라이선스가 제공되며, 과거 사진이 올해 모습과 같다는 의미는 아닙니다.',
 tipsTitle:'처음 가기 전에 알아둘 것',ctaTitle:'이제 어디로 갈지 정해 볼까요?',ctaText:'22개 마켓과 겨울 행사를 실제 지도 위에서 비교하고 길찾기로 연결하세요.',mapBottom:'📍 전체 마켓 지도 열기',
 photoYear:year=>`${year}년 촬영`,venue:'주변 명소 참고 사진 · 마켓 현장 아님',lic:'저작권',guide:'마켓 상세·길찾기',dates:'운영기간',sources:'공식 자료',
 footerHome:'ViennaNow 홈',footerMap:'마켓 지도',footerPhotos:'사진 저작권',loadError:'가이드 자료를 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.',
 tips:[
 ['언제 방문하면 좋을까요?','해가 지기 시작하는 오후 늦게 방문하면 조명이 켜진 풍경을 즐길 수 있습니다. 혼잡한 유명 마켓은 비교적 한산한 낮 시간도 고려하세요.'],
 ['날짜를 먼저 확인하세요','12월 23~26일, 연말과 새해에는 마켓마다 운영기간이 다르고 특별 영업시간이 적용될 수 있습니다. 목록의 날짜는 참고하고 운영처를 다시 확인하세요.'],
 ['따뜻한 음료와 간식','Glühwein(따뜻한 와인), Kinderpunsch(무알코올 펀치), 구운 밤, 각종 제과류 등 마켓별 먹거리를 비교해 보세요. 품목과 가격은 부스마다 다릅니다.'],
 ['가까운 마켓을 묶어보세요','프라이융·암 호프·슈테판 광장은 구시가지 산책으로, 카를스플라츠·벨베데레는 사진 중심 코스로 묶기 좋습니다. 이동시간은 지도에서 확인하세요.']
 ]},
en:{
 title:'Discover Vienna through<br>its Christmas markets',
 hero:'Palace courtyards, winding lanes and City Hall lights. Find the Christmas markets that fit your winter in Vienna.',
 map:'📍 Explore all on the map',top:'★ Editor’s top picks',introNav:'Introduction',rankNav:'Top 12',photoNav:'Photos',tipsNav:'Travel tips',
 introTitle:'One city, many Christmas moods',
 intro:'Vienna’s Advent markets are scattered across the city. Dramatic lights at City Hall, imperial architecture at Schönbrunn and intimate lanes at Spittelberg create very different winter experiences.',
 nCity:'City-permitted markets',nOther:'Other winter events',nTop:'Editor’s top picks',
 note:'The city permitted 15 Christmas markets in 2026; another 7 seasonal events are listed separately. Check dates and hours before you visit.',
 mosaic:'A first look at Christmas in Vienna',rankTitle:'12 markets worth exploring',mapInline:'Explore map ↗',
 galleryTitle:'A Christmas market photo walk',galleryDesc:'Actual market photos and nearby landmark photographs are labeled separately. Years, authors and licenses are provided. Older photos do not represent the exact 2026 appearance.',
 tipsTitle:'Before you go',ctaTitle:'Ready to choose your markets?',ctaText:'Compare all 22 locations on one map, then get directions to the market of your choice.',mapBottom:'📍 Open all-market map',
 photoYear:year=>`Taken in ${year}`,venue:'Nearby landmark · not a market scene',lic:'License',guide:'Details & directions',dates:'Dates',sources:'Official sources',
 footerHome:'ViennaNow home',footerMap:'Market map',footerPhotos:'Photo credits',loadError:'Could not load guide data. Please check your connection.',
 tips:[
 ['When should you visit?','Go around dusk for the lights, or earlier in the day to avoid some of the crowds at larger markets.'],
 ['Check special dates','Opening hours and closing dates may change around December 23–26, New Year’s Eve and New Year’s Day. Confirm with the market organizer.'],
 ['Warm drinks and treats','Look out for Glühwein, alcohol-free Kinderpunsch, roasted chestnuts and seasonal sweets. Prices and stalls vary.'],
 ['Pair neighboring markets','Freyung, Am Hof and Stephansplatz make a convenient old-town walk; Karlsplatz and Belvedere form a photogenic pair. Check travel times on the map.']
 ]}
};
const t=()=>texts[site.lang];
const label=m=>site.lang==='en'?(m?.name?.en||m?.name?.de||m?.name?.ko):(m?.name?.ko||m?.name?.de);
const marketLink=id=>'/christmas.html?market='+encodeURIComponent(id);
const picsFor=id=>site.photos.map((p,i)=>({...p,index:i})).filter(p=>p.marketId===id);
const labelPhoto=p=>site.lang==='en'?p.marketLabelEn||label(site.markets.get(p.marketId)):label(site.markets.get(p.marketId));
function imageFor(marketId){return picsFor(marketId)[0]||null;}
function photoCredit(p){
 const type=p.kind==='venue_reference'?t().venue:t().photoYear(p.year);
 return `${type} · ${p.creator} · ${p.license}`;
}
function photoButton(p,alt,photoClass=''){
 return `<button type="button" class="wg-photo-open" data-open-photo="${p.index}" aria-label="${esc(alt+', '+photoCredit(p))}">${portrait(p,alt,p.index,photoClass)}</button>`;
}
function rankCard(item){
 const m=site.markets.get(item.marketId);if(!m)return '';
 const img=imageFor(item.marketId),images=picsFor(item.marketId);
 const name=label(m),headline=item.hook[site.lang]||item.hook.ko,desc=item.description[site.lang]||item.description.ko;
 const period=m.schedule?.start&&m.schedule?.end?m.schedule.start.slice(5).replace('-','/')+' – '+m.schedule.end.slice(5).replace('-','/'):t().dates+': —';
 const hero=img?`<button type="button" class="wg-rank-photo" data-open-photo="${img.index}" aria-label="${esc(photoCredit(img))}">${portrait(img,name,img.index)}<span class="wg-rank-number">#${item.rank}</span><span class="wg-photo-caption">${esc(photoCredit(img))}</span></button>`:`<div class="wg-rank-photo"><span class="wg-photo-fallback">🎄</span><span class="wg-rank-number">#${item.rank}</span></div>`;
 const thumbs=images.length>1?`<div class="wg-rank-thumbs">${images.slice(1,4).map(p=>photoButton(p,name+' — '+t().photoYear(p.year))).join('')}</div>`:'';
 return `<article class="wg-rank" id="wg-rank-${esc(item.marketId)}">${hero}<div class="wg-rank-copy">
 <h3 class="wg-rank-name">${esc(name)}</h3><div class="wg-rank-hook">${esc(headline)}</div>
 <p>${esc(desc)}</p><div class="wg-rank-tags">${item.tags.map(x=>`<span>${esc(x)}</span>`).join('')}</div>
 <div class="wg-rank-bottom"><small>${esc(period)}</small><a href="${marketLink(item.marketId)}">${esc(t().guide)} ↗</a></div>${thumbs}
 </div></article>`;
}
function mosaic(){
 const picks=['rathaus','schoenbrunn','spittelberg','belvedere','karlsplatz'];
 const photos=picks.map(id=>imageFor(id)).filter(Boolean);
 $('wg-mosaic').innerHTML=photos.map(p=>`<figure>${portrait(p,label(site.markets.get(p.marketId)),p.index)}<figcaption>${esc(label(site.markets.get(p.marketId)))} · ${esc(t().photoYear(p.year))}</figcaption><button type="button" data-open-photo="${p.index}" aria-label="${esc(label(site.markets.get(p.marketId)))}">${esc(t().lic)}</button></figure>`).join('');
}
function journal(){
 $('wg-gallery-list').innerHTML=site.photos.map((p,i)=>{
 const title=p.kind==='venue_reference'?(site.lang==='en'?p.landmarkEn:p.landmarkKo):label(site.markets.get(p.marketId));
 return `<figure class="wg-gallery-card"><button type="button" data-open-photo="${i}" aria-label="${esc(title+', '+photoCredit(p))}">${portrait(p,title,i)}</button>
 <figcaption><strong>${esc(title)}</strong><small>${esc(photoCredit(p))}</small></figcaption></figure>`;
 }).join('');
}
function hero(){
 const p=imageFor('rathaus')||site.photos[0];
 $('wg-hero-photo').innerHTML=p?portrait(p,'Vienna Christmas market',p.index):'<div class="wg-photo-fallback">🎄</div>';
}
function textUpdates(){
 const tr=t();
 document.documentElement.lang=site.lang;
 $('wg-language').textContent=site.lang==='en'?'한국어':'EN';
 $('wg-title').innerHTML=tr.title;
 const updates={
 'wg-hero-desc':tr.hero,'wg-map-hero':tr.map,'wg-top-hero':tr.top,'wg-nav-intro':tr.introNav,
 'wg-nav-rank':tr.rankNav,'wg-nav-photo':tr.photoNav,'wg-nav-tips':tr.tipsNav,
 'wg-intro-title':tr.introTitle,'wg-intro-body':tr.intro,'wg-n-city':tr.nCity,
 'wg-n-other':tr.nOther,'wg-n-top':tr.nTop,'wg-intro-note':tr.note,
 'wg-photo-tease':tr.mosaic,'wg-rank-title':tr.rankTitle,'wg-map-inline':tr.mapInline,
 'wg-ranking-method':site.guide.rankingMethod[site.lang],'wg-gallery-title':tr.galleryTitle,
 'wg-gallery-desc':tr.galleryDesc,'wg-tips-title':tr.tipsTitle,'wg-cta-title':tr.ctaTitle,
 'wg-cta-text':tr.ctaText,'wg-map-bottom':tr.mapBottom,'wg-sources-title':site.lang==='en'?'Official information sources':'운영정보 공식 출처',
 'wg-sources-note':site.lang==='en'?'Dates, opening hours and activities may change. Check with the organizer before visiting. Rankings are ViennaNow editorial opinions.':'운영기간·영업시간·행사 내용은 변경될 수 있으므로 방문 전 운영처에서 확인해 주세요. 추천 순위는 ViennaNow의 편집 의견입니다.',
 'wg-footer-home':tr.footerHome,
 'wg-footer-map':tr.footerMap,'wg-footer-photos':tr.footerPhotos
 };
 for(const [id,value] of Object.entries(updates))$(id).textContent=value;
 $('wg-tip-list').innerHTML=tr.tips.map(([heading,body])=>`<div class="wg-tip"><strong>${esc(heading)}</strong><p>${esc(body)}</p></div>`).join('');
 $('wg-rank-list').innerHTML=site.guide.ranking.map(rankCard).join('');
 mosaic();journal();hero();
}
function showPhoto(index){
 const p=site.photos[index];if(!p)return;
 const dialog=$('wg-photo-dialog');
 $('wg-dialog-img').src=safeUrl(p.url);
 $('wg-dialog-img').alt=p.kind==='venue_reference'?(site.lang==='en'?p.landmarkEn:p.landmarkKo):label(site.markets.get(p.marketId));
 $('wg-dialog-caption').textContent=photoCredit(p)+(site.lang==='en'?' · Image may be displayed cropped in the guide.':' · 가이드에서는 사진이 잘려 표시될 수 있습니다.');
 $('wg-dialog-credit').href=safeUrl(p.source);$('wg-dialog-credit').textContent=p.creator+' · '+p.license+' · Wikimedia Commons ↗';
 dialog.showModal();
}
function enhancePhotos(oldManifest){
 const reference={rathaus:'A10',schoenbrunn:'A03',spittelberg:'C09',karlsplatz:'A09',belvedere:'A04',
 'maria-theresien':'C06',stephansplatz:'A01',riesenrad:'A12'};
 const names={A10:['비엔나 시청사','Vienna City Hall'],A03:['쇤브룬 궁전','Schönbrunn Palace'],C09:['슈피텔베르크 거리','Spittelberg lanes'],A09:['카를 성당','Karlskirche'],A04:['벨베데레 궁전','Belvedere Palace'],C06:['마리아 테레지아 광장','Maria-Theresien-Platz'],A01:['슈테판 대성당','St Stephen’s Cathedral'],A12:['대관람차','Giant Ferris Wheel']};
 const byId=new Map(oldManifest.map(p=>[p.placeId,p]));
 const used=new Set(site.guide.photos.map(p=>p.source));
 const extra=[];
 for(const [marketId,id] of Object.entries(reference)){
  const p=byId.get(id);if(!p||!p.creator||!p.license||!p.licenseUrl||!p.source||used.has(p.source))continue;
  const [ko,en]=names[id];
  extra.push({marketId,file:p.file,creator:p.creator,license:p.license,licenseUrl:p.licenseUrl,source:p.source,url:p.url,kind:'venue_reference',year:null,landmarkKo:ko,landmarkEn:en,cropNote:'Venue context image, not seasonal market activity'});
 }
 site.photos=[...site.guide.photos,...extra];
}
async function initialize(){
 try{
  const [guide,markets,manifest]=await Promise.all([
   fetch('/data/christmas-guide-2026.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('guide');return r.json()}),
   fetch('/data/vienna-christmas-markets-2026.json').then(r=>{if(!r.ok)throw Error('market');return r.json()}),
   fetch('/photo_manifest.json').then(r=>r.ok?r.json():[]).catch(()=>[])
  ]);
  if(!Array.isArray(guide.ranking)||guide.ranking.length!==12||!Array.isArray(guide.photos))throw Error('Guide structure invalid');
  site.guide=guide;site.markets=new Map(markets.markets.map(m=>[m.id,m]));
  enhancePhotos(manifest);
  textUpdates();
 }catch(e){$('wg-rank-list').innerHTML='<p class="wg-loading">'+esc(t().loadError)+'</p>';}
}
$('wg-language').addEventListener('click',()=>{site.lang=site.lang==='en'?'ko':'en';if(site.guide)textUpdates()});
document.addEventListener('click',e=>{const x=e.target.closest('[data-open-photo]');if(x)showPhoto(Number(x.dataset.openPhoto))});
document.addEventListener('error',e=>{if(e.target instanceof HTMLImageElement&&e.target.closest('.wg-shell')){e.target.style.visibility='hidden';e.target.parentElement?.classList.add('wg-image-missing')}},true);
initialize();
})();

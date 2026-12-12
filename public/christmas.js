/* ViennaNow 2026/27 Christmas markets — independent seasonal screen.
   Does not mutate itinerary or Nearby map state. Unknown schedules never become "open". */
(() => {
'use strict';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const https=url=>{try{const u=new URL(String(url));return u.protocol==='https:'?u.href:null}catch{return null}};
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Vienna',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const localeDate=date=>date?date.replace(/^\d{4}-/,'').replace('-','/'):null;
let markets=[],photoManifest=new Map(),map=null,pins=null,blueDot=null,gpsWatch=null,lastFocus=null,gpsFollowing=false;
const ui={lang:'ko',type:'all',filter:'all',view:'map',date:today(),query:'',matching:[],selected:null};
try{ui.lang=JSON.parse(localStorage.getItem('viennanow_p9')||localStorage.getItem('viennanow_p8')||'{}').contentLang==='en'?'en':'ko'}catch{}
const words={
 ko:{title:'🎄 비엔나 크리스마스 마켓',subtitle:'흩어져 있는 마켓을 한 지도에서 찾아보세요.',stats:n=>`시 공식 15곳 · 추가 겨울 행사 7곳 · 전체 ${n}곳`,search:'마켓·지역 검색',date:'방문일',all:'전체',city:'시 공식 마켓',extra:'추가 행사',open:'선택일 운영 예상',central:'중심가',late:'연말까지',uncertain:'확인 필요',map:'지도',list:'사진 목록',allMap:'전체 마켓',locate:'내 위치',mapNote:'대표 위치입니다. 실제 마켓 입구나 부스 위치와 다를 수 있습니다.',count:(n,p)=>`${n}곳 · 지도 핀 ${p}개`,more:'자세히 보기',venue:'주변 장소 사진 · 올해 마켓 모습은 아님',pending:'일정·위치 확인 중',expected:'해당 날짜 운영 예상',closed:'운영 기간 외',unconfirmed:'운영시간 재확인 필요',withoutCoords:'마켓 위치 확인 중',time:'운영기간',hours:'요일별 시간',address:'장소',category:'구분',official:'시 공식 마켓',extraName:'추가 겨울 행사',source:'자료 출처',back:'목록으로',walk:'Google Maps 길찾기',show:'지도에서 보기',web:'운영처 홈페이지',photo:'사진: ',alert:'해당 마켓의 운영기간·시간은 자료 간 차이가 있거나 예외 일정이 확인되지 않았습니다. 방문 전 운영처 홈페이지를 확인하세요.',loading:'마켓 정보를 불러오는 중…',error:'데이터를 불러오지 못했습니다. 인터넷 연결을 확인하고 다시 접속해 주세요.',foot:'운영정보는 실시간 확정 정보가 아닙니다. 마켓별 2026/27 공식자료를 참고하며, 특별 운영일은 반드시 운영처에서 확인해 주세요.',gpsDenied:'위치 권한을 허용하면 현재 위치를 표시할 수 있습니다.',gpsNo:'위치를 확인할 수 없습니다.',center:'구시가지 중심'},
 en:{title:'🎄 Vienna Christmas Markets',subtitle:'Find Vienna’s scattered Christmas markets on one map.',stats:n=>`15 city-permitted markets · 7 additional events · ${n} locations`,search:'Search markets or districts',date:'Visit date',all:'All',city:'City-permitted',extra:'Additional events',open:'Expected on date',central:'City centre',late:'Open into late December',uncertain:'Needs checking',map:'Map',list:'Photo list',allMap:'Show all',locate:'My location',mapNote:'Approximate market area, not verified entrance or stall locations.',count:(n,p)=>`${n} places · ${p} map pins`,more:'View details',venue:'Nearby landmark photo · not a current market photo',pending:'Schedule or location pending',expected:'Expected to operate on selected date',closed:'Outside listed dates',unconfirmed:'Confirm opening information',withoutCoords:'Map position being verified',time:'Season dates',hours:'Regular hours',address:'Venue',category:'Category',official:'City-permitted market',extraName:'Additional winter event',source:'Sources',back:'Back',walk:'Google Maps directions',show:'Show on map',web:'Organizer website',photo:'Photo: ',alert:'Published sources disagree or special hours have not been verified. Check with the operator before visiting.',loading:'Loading Christmas markets…',error:'Could not load market data. Check your connection and try again.',foot:'Not a live availability feed. Seasonal dates and special hours should always be checked with the operator.',gpsDenied:'Allow location permission to show your position.',gpsNo:'Location currently unavailable.',center:'Historic centre'}
};
const w=key=>words[ui.lang][key];
function localWeekday(date){
 const weekday=new Date(date+'T12:00:00Z').getUTCDay();
 return ['sun','mon','tue','wed','thu','fri','sat'][weekday];
}
function daySchedule(m,date){
 const s=m.schedule;
 if(!s.start||!s.end)return {status:'uncertain',hours:null};
 const endingDispute=(m.scheduleConflicts||[]).some(c=>c.field==='end'&&c.value>=date&&date>s.end);
 if(date<s.start||date>s.end&&!endingDispute)return {status:'closed',hours:null};
 if(endingDispute)return {status:'uncertain',hours:null};
 const special=(s.exceptions||{})[date];
 const regular=s.weekly?.[localWeekday(date)]||s.weekly?.daily||null;
 const hours=special||regular;
 if(!hours)return {status:'uncertain',hours:null};
 if(m.scheduleConflicts?.length)return {status:'uncertain',hours};
 // Do not infer holiday opening from an ordinary weekday schedule.
 const holidays=['2026-12-24','2026-12-25','2026-12-26','2026-12-31','2027-01-01','2027-01-06'];
 if(holidays.includes(date)&&!special)return {status:'uncertain',hours};
 return {status:'expected',hours};
}
function labelOf(m){return ui.lang==='en'?(m.name.en||m.name.de):(m.name.ko||m.name.de)}
function tagsOf(m){
 const ko={central:'도심',large:'대표',families:'가족',traditional:'전통',crafts:'수공예',museums:'박물관',cathedral:'대성당',palace:'궁전',photo:'야경',new2026:'2026 신규',lights:'조명',organic:'유기농',lanes:'골목',campus:'캠퍼스',local:'동네',park:'공원',newyear:'연말 이후',prater:'프라터',music:'공연',winter:'겨울 행사',garden:'정원',museum:'박물관',station:'역 근처'};
 const en={central:'City centre',large:'Flagship',families:'Families',traditional:'Traditional',crafts:'Crafts',museums:'Museums',cathedral:'Cathedral',palace:'Palace',photo:'Evening views',new2026:'New 2026',lights:'Lights',organic:'Organic',lanes:'Historic lanes',campus:'Campus',local:'Local',park:'Park',newyear:'Into January',prater:'Prater',music:'Music',winter:'Winter event',garden:'Gardens',museum:'Museum',station:'Station'};
 return m.tags.slice(0,4).map(x=>(ui.lang==='en'?en:ko)[x]||x).join(' · ');
}
function statusLabel(m){
 const status=daySchedule(m,ui.date).status;
 return status==='expected'?w('expected'):status==='closed'?w('closed'):w('unconfirmed');
}
function isUncertain(m){return daySchedule(m,ui.date).status==='uncertain'||m.location.lat===null}
function filtered(){
 const q=ui.query.toLowerCase().trim();
 return markets.filter(m=>{
  if(ui.type==='city'&&m.category!=='city_permitted')return false;
  if(ui.type==='extra'&&m.category!=='additional_winter_event')return false;
  if(q&&!([m.name.ko,m.name.de,m.name.en,m.address,String(m.district)].join(' ').toLowerCase().includes(q)))return false;
  if(ui.filter==='open'&&daySchedule(m,ui.date).status!=='expected')return false;
  if(ui.filter==='central'&&![1,2,3,4,6,7,8,9].includes(m.district))return false;
  if(ui.filter==='late'&&(!m.schedule.end||m.schedule.end<'2026-12-27'))return false;
  if(ui.filter==='uncertain'&&!isUncertain(m))return false;
  return true;
 }).sort((a,b)=>(a.location.lat===null?1:0)-(b.location.lat===null?1:0)||a.district-b.district||labelOf(a).localeCompare(labelOf(b)));
}
function imgFor(m){return photoManifest.get(m.photoPlaceId)||null}
function imgHtml(m,detail=false){
 const p=imgFor(m);
 if(!p||!https(p.url))return '<span class="xmas-emoji" aria-hidden="true">🎄</span>';
 return `<img src="${esc(p.url)}" loading="lazy" alt="${esc(ui.lang==='en'?'Nearby venue landmark, not market stalls':'해당 마켓 주변의 장소 사진(마켓 사진 아님)')}" onerror="this.remove()"><span class="xmas-venue">${esc(w('venue'))}</span>`;
}
function renderList(){
 const root=$('xmas-list');
 root.innerHTML=ui.matching.length?ui.matching.map(m=>{
  const st=daySchedule(m,ui.date).status;
  const cls=st==='expected'?'open':st==='closed'?'closed':'pending';
  return `<button class="xmas-tile" type="button" data-market="${esc(m.id)}"><span class="xmas-tile-image">${imgHtml(m)}</span><span class="xmas-tile-copy"><strong>${esc(labelOf(m))}</strong><small>${esc(m.district+'. '+(m.address.split(',')[0]||''))}</small><span class="xmas-chip ${cls}">${esc(statusLabel(m))}</span></span></button>`;
 }).join(''):'<p class="xmas-error">'+esc(ui.lang==='en'?'No matching markets. Try another filter.':'조건에 맞는 마켓이 없습니다. 필터를 변경해 주세요.')+'</p>';
}
function setButtons(){
 document.querySelectorAll('[data-type]').forEach(x=>{const on=x.dataset.type===ui.type;x.classList.toggle('active',on);x.setAttribute('aria-pressed',String(on))});
 document.querySelectorAll('[data-filter]').forEach(x=>{const on=x.dataset.filter===ui.filter;x.classList.toggle('active',on);x.setAttribute('aria-pressed',String(on))});
 $('xmas-view-map').classList.toggle('active',ui.view==='map');
 $('xmas-view-list').classList.toggle('active',ui.view==='list');
 $('xmas-view-map').setAttribute('aria-pressed',String(ui.view==='map'));
 $('xmas-view-list').setAttribute('aria-pressed',String(ui.view==='list'));
 $('xmas-list').hidden=ui.view!=='list';
 $('xmas-map-wrap').hidden=ui.view!=='map';
}
function icon(selected=false){
 return L.divIcon({className:'xmas-leaflet-icon',html:`<div class="xmas-pin${selected?' selected':''}" aria-label="Christmas market">🎄</div>`,iconSize:[30,30],iconAnchor:[15,15],popupAnchor:[0,-15]});
}
const co=m=>m.location.lat!==null&&Number.isFinite(m.location.lat)&&Number.isFinite(m.location.lon);
/* Vienna city basemap first; fall back per tile if the service fails or stalls.
   No tile prefetch, no hidden map requests, and keep both data providers attributed. */
function christmasBasemap(){
 const osm='https://tile.openstreetmap.org/{z}/{x}/{y}.png';
 const layer=L.tileLayer(osm,{
  maxZoom:19,keepBuffer:2,updateWhenIdle:true,
  referrerPolicy:'strict-origin-when-cross-origin',
  attribution:'<a href="https://basemap.at/" target="_blank" rel="noopener noreferrer">basemap.at</a> · © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>'
 });
 const pending=new WeakMap();
 layer.on('tileunload',({tile})=>{
  const timer=pending.get(tile);
  if(timer)clearTimeout(timer);
  pending.delete(tile);
  tile.onload=null;tile.onerror=null;
 });
 layer.on('tileerror',()=>{
  const status=$('xmas-map-status');
  if(status){status.hidden=false;status.textContent=ui.lang==='en'?'The map background could not be loaded. Check your connection or use Photo list.':'지도 배경을 불러오지 못했습니다. 연결을 확인하거나 사진 목록을 이용해 주세요.';}
 });
 layer.on('tileload',()=>{const status=$('xmas-map-status');if(status)status.hidden=true;});
 layer.createTile=function(coords,done){
  const tile=document.createElement('img');
  const vienna='https://mapsneu.wien.gv.at/basemap/bmaphidpi/normal/google3857/'+coords.z+'/'+coords.y+'/'+coords.x+'.jpeg';
  const fallback=this.getTileUrl(coords);
  let index=0,finished=false;
  const urls=[vienna,fallback];
  const complete=error=>{
   if(finished)return;
   finished=true;
   const pendingTimer=pending.get(tile);
   if(pendingTimer)clearTimeout(pendingTimer);
   pending.delete(tile);
   done(error,tile);
  };
  const loadNext=()=>{
   if(finished)return;
   const old=pending.get(tile);
   if(old)clearTimeout(old);
   pending.delete(tile);
   if(index>=urls.length){complete(new Error('Both basemap providers unavailable'));return;}
   tile.onload=()=>complete(null);
   tile.onerror=()=>loadNext();
   tile.src=urls[index++];
   if(index<urls.length)pending.set(tile,setTimeout(loadNext,1800));
  };
  tile.alt='';
  tile.referrerPolicy=this.options.referrerPolicy;
  loadNext();
  return tile;
 };
 return layer.addTo(map);
}
async function ensureChristmasLeaflet(){
 if(window.L)return true;
 return new Promise(resolve=>{
  let finished=false;
  const script=document.createElement('script');
  const end=ok=>{if(finished)return;finished=true;clearTimeout(timer);resolve(ok)};
  const timer=setTimeout(()=>end(!!window.L),6500);
  script.src='https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js';
  script.integrity='sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';
  script.crossOrigin='anonymous';
  script.async=true;
  script.onload=()=>end(!!window.L);
  script.onerror=()=>end(false);
  document.head.appendChild(script);
 });
}
function initMap(){
 const target=$('xmas-map');
 if(!window.L){target.innerHTML='<div class="xmas-error">'+esc(ui.lang==='en'?'Map library unavailable. Use photo list or retry.':'지도 라이브러리를 불러오지 못했습니다. 사진 목록을 이용해 주세요.')+'</div>';return;}
 map=L.map(target,{zoomControl:true,scrollWheelZoom:true,zoomSnap:.5,zoomDelta:1}).setView([48.209,16.364],13);
 map.on('dragstart',()=>{gpsFollowing=false});
 christmasBasemap();
 pins=L.layerGroup().addTo(map);
 requestAnimationFrame(()=>map?.invalidateSize());
}
function displayOnMap(){
 if(!map)return;
 pins.clearLayers();
 for(const m of ui.matching.filter(co)){
  const marker=L.marker([m.location.lat,m.location.lon],{icon:icon(m.id===ui.selected),title:labelOf(m)});
  const status=esc(statusLabel(m));
  marker.bindPopup(`<b>${esc(labelOf(m))}</b><div>${esc(m.address.split(',')[0])}</div><small>${status}</small><button type="button" class="xmas-popup-button" data-market="${esc(m.id)}">${esc(w('more'))}</button>`,{maxWidth:230});
  marker.addTo(pins);
 }
 $('xmas-result-count').textContent=w('count')(ui.matching.length,ui.matching.filter(co).length);
}
function fitAll(){
 if(!map)return;
 gpsFollowing=false;
 const places=ui.matching.filter(co);
 if(!places.length){map.setView([48.208,16.365],12);return;}
 const bounds=L.latLngBounds(places.map(m=>[m.location.lat,m.location.lon]));
 map.fitBounds(bounds.pad(.15),{maxZoom:15,animate:false});
}
function update(){
 ui.matching=filtered();
 setButtons();renderList();displayOnMap();
}
function updateText(){
 document.documentElement.lang=ui.lang;
 $('xmas-title').textContent=w('title');$('xmas-subtitle').textContent=w('subtitle');
 $('xmas-stats').textContent=w('stats')(markets.length);
 $('xmas-query').placeholder=w('search');$('xmas-date-label').textContent=w('date');
 const mapping={'type-all':'all','type-city':'city','type-extra':'extra','filter-all':'all','filter-open':'open','filter-central':'central','filter-late':'late','filter-uncertain':'uncertain'};
 for(const [id,key] of Object.entries(mapping))$('xmas-'+id).textContent=w(key);
 $('xmas-view-map').textContent=w('map');$('xmas-view-list').textContent=w('list');
 $('xmas-fit-label').textContent=w('allMap');$('xmas-locate-label').textContent=w('locate');
 $('xmas-map-note').textContent=w('mapNote');$('xmas-notice').textContent=w('foot')+' · '+(ui.lang==='en'?'Map locations: City of Vienna Open Data (CC BY 4.0) / OpenStreetMap contributors (ODbL).':'지도 좌표: 비엔나 시 공개데이터(CC BY 4.0) / OpenStreetMap 기여자(ODbL).');
 $('xmas-back-home').textContent=ui.lang==='en'?'‹ ViennaNow home':'‹ ViennaNow 홈으로';
 $('xmas-privacy').textContent=ui.lang==='en'?'Privacy policy':'개인정보처리방침';
 $('xmas-language').textContent=ui.lang==='en'?'한국어':'EN';
 const guide=$('xmas-guide');if(guide)guide.textContent=ui.lang==='en'?'★ Top 12 guide':'★ 추천 TOP 12';
}
function detail(m){
 ui.selected=m.id;displayOnMap();
 const st=daySchedule(m,ui.date);const p=imgFor(m);
 const organizer=m.sources.find(s=>['organizer','organizer_or_city'].includes(s.kind));
 const website=https(organizer?.url);
 const citySource=m.sources.find(s=>s.kind.includes('city_'))||m.sources[0];
 const source=https(citySource?.url);
 const period=m.schedule.start&&m.schedule.end?m.schedule.start+' — '+m.schedule.end:w('pending');
 const hours=st.hours?st.hours.open+'–'+st.hours.close:(ui.lang==='en'?'Not verified':'확인되지 않음');
 const dd=(label,value)=>`<dt>${esc(label)}</dt><dd>${esc(value)}</dd>`;
 const photoHtml=p&&https(p.url)?`<img class="xmas-detail-photo" src="${esc(p.url)}" alt="${esc(w('venue'))}" onerror="this.remove()"><div class="xmas-photo-credit">${esc(w('venue'))} · ${esc(w('photo'))}${esc(p.creator||'')} · <a target="_blank" rel="noopener noreferrer" href="${esc(https(p.licenseUrl)||'#')}">${esc(p.license||'')}</a> · <a target="_blank" rel="noopener noreferrer" href="${esc(https(p.source)||'#')}">${esc(ui.lang==='en'?'Original photo and credits':'원본 사진·출처')}</a></div>`:'';
 const root=$('xmas-detail-root');root.innerHTML=`<article class="xmas-detail" role="dialog" aria-modal="true" aria-label="${esc(labelOf(m))}">
  <button type="button" class="xmas-detail-close" data-close="1">${esc(w('back'))} ✕</button>
  <h2>${esc(labelOf(m))}</h2><div class="xmas-detail-sub">${esc(m.name.de)} · ${esc(m.district)}. Bezirk</div>
  ${photoHtml}
  <p>${esc(m.description?.[ui.lang]||m.name.de)}</p>
  <div class="xmas-chip ${st.status==='expected'?'open':st.status==='closed'?'closed':'pending'}">${esc(statusLabel(m))}</div>
  <dl>${dd(w('time'),period)}${dd(w('hours'),hours)}${dd(w('address'),m.address)}${dd(w('category'),m.category==='city_permitted'?w('official'):w('extraName'))}</dl>
  ${tagsOf(m)?'<div class="xmas-detail-sub">'+esc(tagsOf(m))+'</div>':''}
  ${st.status==='uncertain'||m.scheduleConflicts?.length?'<div class="xmas-alert">'+esc(w('alert'))+'</div>':''}
  ${!co(m)?'<div class="xmas-alert">'+esc(w('withoutCoords'))+'</div>':''}
  <div class="xmas-detail-actions">
    ${co(m)?`<button type="button" class="secondary" data-show="${esc(m.id)}">${esc(w('show'))}</button>`:''}
    <a target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/dir/?api=1&amp;destination=${encodeURIComponent(m.address)}&amp;travelmode=walking">${esc(w('walk'))}</a>
    ${website?`<a target="_blank" rel="noopener noreferrer" class="secondary" href="${esc(website)}">${esc(w('web'))}</a>`:''}
    ${source?`<a target="_blank" rel="noopener noreferrer" class="secondary" href="${esc(source)}">${esc(w('source'))}</a>`:''}
  </div></article>`;
 root.hidden=false;root.querySelector('button').focus();
 document.body.style.overflow='hidden';
}
function closeDetail(){
 const root=$('xmas-detail-root');root.hidden=true;root.innerHTML='';
 document.body.style.overflow='';ui.selected=null;displayOnMap();
}
function showOnMap(id){
 const m=markets.find(x=>x.id===id);if(!m||!co(m))return;
 closeDetail();ui.view='map';update();
 requestAnimationFrame(()=>{map?.invalidateSize();map?.setView([m.location.lat,m.location.lon],15);});
}
function gps(){
 gpsFollowing=true;
 if(!navigator.geolocation){alert(w('gpsNo'));return;}
 if(gpsWatch!==null){navigator.geolocation.clearWatch(gpsWatch);gpsWatch=null;}
 gpsWatch=navigator.geolocation.watchPosition(pos=>{
  if(!map)return;
  const p=[pos.coords.latitude,pos.coords.longitude];
  if(!blueDot){
   blueDot=L.circleMarker(p,{radius:8,color:'white',weight:3,fillColor:'#147fdf',fillOpacity:1,interactive:false}).addTo(map);
   map.setView(p,Math.max(map.getZoom(),14));
  } else blueDot.setLatLng(p);
  if(gpsFollowing)map.panTo(p,{animate:false});
  lastFocus=p;
 },err=>{if(err.code===1)alert(w('gpsDenied'));else alert(w('gpsNo'));},{enableHighAccuracy:true,maximumAge:0,timeout:14000});
}
function setup(){
 $('xmas-query').addEventListener('input',e=>{ui.query=e.target.value;update()});
 $('xmas-date').addEventListener('change',e=>{ui.date=e.target.value||today();update()});
 document.querySelectorAll('[data-type]').forEach(b=>b.addEventListener('click',()=>{ui.type=b.dataset.type;update()}));
 document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{ui.filter=b.dataset.filter;update()}));
 $('xmas-view-map').addEventListener('click',()=>{ui.view='map';update();requestAnimationFrame(()=>map?.invalidateSize())});
 $('xmas-view-list').addEventListener('click',()=>{ui.view='list';update()});
 $('xmas-language').addEventListener('click',()=>{ui.lang=ui.lang==='en'?'ko':'en';updateText();update()});
 $('xmas-fit').addEventListener('click',fitAll);
 $('xmas-locate').addEventListener('click',()=>{gpsFollowing=true;if(lastFocus&&map)map.panTo(lastFocus);else gps()});
 document.addEventListener('click',e=>{
  const market=e.target.closest('[data-market]');
  if(market){const m=markets.find(x=>x.id===market.dataset.market);if(m)detail(m);return;}
  if(e.target.closest('[data-close]')){closeDetail();return;}
  const show=e.target.closest('[data-show]');if(show){showOnMap(show.dataset.show);return;}
  if(e.target.id==='xmas-detail-root')closeDetail();
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('xmas-detail-root').hidden)closeDetail()});
 window.addEventListener('pagehide',()=>{if(gpsWatch!==null)navigator.geolocation.clearWatch(gpsWatch)});
}
async function initialize(){
 setup();$('xmas-date').value=ui.date;
 try{
  const [catalog,photos]=await Promise.all([
   fetch('/data/vienna-christmas-markets-2026.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('catalog');return r.json()}),
   fetch('/photo_manifest.json').then(r=>r.ok?r.json():[]).catch(()=>[])
  ]);
  if(!catalog||!Array.isArray(catalog.markets)||catalog.markets.length<15)throw Error('catalog structure');
  markets=catalog.markets;
  photoManifest=new Map(photos.map(p=>[p.placeId,p]));
  updateText();update();
  await ensureChristmasLeaflet();
  initMap();update();
  // The initial map opens on walkable inner-city markets; 'Show all' includes the outer districts.
  requestAnimationFrame(()=>map?.invalidateSize());
  const requested=new URLSearchParams(location.search).get('market');
  const focus=markets.find(m=>m.id===requested);
  if(focus)detail(focus);
 }catch(e){$('xmas-map-wrap').hidden=true;$('xmas-list').hidden=false;$('xmas-list').innerHTML='<div class="xmas-error">'+esc(w('error'))+'</div>';$('xmas-notice').textContent=w('error');}
}
initialize();
})();

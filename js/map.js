(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const PJ=[39.858183,32.747637];
const PL=[
  {n:'Bilkent Üniversitesi',km:'~1',dk:'2',ll:[39.8704690,32.7539193]},
  {n:'Hacettepe Üniversitesi',km:'~1',dk:'3',ll:[39.8674482,32.7353845]},
  {n:'Bilkent Center AVM',km:'~3',dk:'5',ll:[39.8839986,32.7585341]},
  {n:'Bilkent Şehir Hastanesi',km:'~5',dk:'4',ll:[39.9009836,32.7570404]},
  {n:'TED Koleji',km:'~4',dk:'6',ll:[39.8274808,32.7757612]},
  {n:'ODTÜ',km:'~4',dk:'6',ll:[39.8755074,32.7855305]}
];
const DIR=[['right',[12,0]],['left',[-12,0]],['top',[0,-10]],['top',[0,-10]],['bottom',[0,10]],['right',[12,0]]];
const lm=$('#lmap');
if(!lm)return;
const pl=$('#plist');
PL.forEach((d,i)=>{const li=document.createElement('li');li.innerHTML=d.n+'<span>'+d.dk+' dk · '+d.km+' km</span>';li.onclick=()=>sel(i);pl.appendChild(li)});
let map=null,line=null,mk=[],started=false;
function fail(){lm.innerHTML='<div class="mapfb"><p>Harita şu an yüklenemedi</p><a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=39.858183,32.747637">Google Haritalar\'da aç</a></div>'}
function sel(i){
  const d=PL[i];$$('#plist li').forEach((l,k)=>l.classList.toggle('on',k===i));
  $('#rkm').textContent=d.km.replace('~','');$('#rdk').textContent=d.dk;$('#rname').textContent=d.n;
  if(!map)return;
  mk.forEach((m,k)=>{const e=m.getElement();if(e&&e.firstChild)e.firstChild.classList.toggle('on',k===i)});
  map.panTo(d.ll,{animate:true});
}
function init(){
  if(map)return;if(!window.L){fail();return}
  try{
    map=L.map('lmap',{scrollWheelZoom:false,zoomControl:true}).setView(PJ,14);
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',{maxZoom:16,attribution:'Tiles © Esri'}).addTo(map);
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}',{maxZoom:16}).addTo(map);
    L.marker(PJ,{icon:L.divIcon({className:'',html:'<div class="pin-h"></div>',iconSize:[34,34],iconAnchor:[17,17]})}).addTo(map).bindTooltip('VIOLETTA LORIEN',{permanent:true,direction:'bottom',offset:[0,18],className:'dlabel dhome'});
    PL.forEach((d,i)=>{const m=L.marker(d.ll,{icon:L.divIcon({className:'',html:'<div class="pin-p"></div>',iconSize:[14,14],iconAnchor:[7,7]})}).addTo(map);m.bindTooltip(d.n,{permanent:true,direction:DIR[i][0],offset:DIR[i][1],className:'dlabel dsm'});m.on('click',()=>sel(i));mk.push(m)});
    sel(0);
    setTimeout(()=>{if(line){map.removeLayer(line);line=null}map.fitBounds(L.latLngBounds([PJ].concat(PL.map(d=>d.ll))),{padding:[70,110]})},900);
  }catch(e){fail()}
}
const ro=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&!started){started=true;ro.disconnect();init();setTimeout(()=>map&&map.invalidateSize(),300)}}),{threshold:.1});
ro.observe(lm);
})();

(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const NS='http://www.w3.org/2000/svg';
const fmt=(v,d=2)=>v==null?'':v.toLocaleString('tr-TR',{minimumFractionDigits:d,maximumFractionDigits:d});
const BLOCK_NAME={A:'A Blok',B:'B Blok',C:'C Blok',D:'D Blok'};
const BLOCKS=['A','B','C','D'];
const IMG_H=1013.6; // render height in the 1800-wide coordinate space

/* Floor rows measured from the slab lines of the render, in the 1800-wide space. Positions stay schematic. */
/* Vantage technique: each block is a chain of facade faces. Floor k lies between boundary lines k and k+1,
   evenly spaced per face (slab lines measured on the render). Bands are drawn only on hover, never as permanent lines. */
const T={
  A:{top:21,faces:[{x0:305,x1:669,xr:305,base:174.17,sp:21.859,sl:0.0032}]},
  B:{top:7, faces:[{x0:702,x1:1041,xr:720,base:506.31,sp:24.572,sl:-0.1174},{x0:1041,x1:1088,xr:1041,base:468.65,sp:24.572,sl:-0.1578}]},
  C:{top:15,faces:[{x0:1297,x1:1495,xr:1310,base:276.05,sp:25.068,sl:0.0042},{x0:1495,x1:1618,xr:1495,base:276.83,sp:25.068,sl:-0.0244}]}
};
const FY=(f,k,x)=>f.base+f.sp*k+f.sl*(x-f.xr);
const edgePts=(b,k)=>T[b].faces.flatMap(f=>[[f.x0,FY(f,k,f.x0)],[f.x1,FY(f,k,f.x1)]]);
/* traced roof outline of every tower: floor bands are clipped to the building, so nothing glows in the sky */
const ROOF={A:[[305,176],[669,176]],B:[[702,507],[990,476],[1047,486],[1088,489]],C:[[1297,287],[1360,281],[1362,300],[1487,312],[1492,305],[1616,345],[1618,350]]};
const clipPts=b=>{const r=ROOF[b],x0=r[0][0],x1=r[r.length-1][0];return r.concat([[x1,900],[x0,900]]).map(q=>q.join(',')).join(' ')};

/* D block: the three lowest terraces of the podium (1.B, 2.B, 3.B kat), level slabs */
const D_BANDS={'-1':[723,764,480,1290],'-2':[766,800,520,1250],'-3':[802,832,700,1180]};
const PODS={A:[215,668,745,735],B:[745,690,1100,742],C:[1240,704,1585,748]};
/* camera per scene: centre, height and a minimum width in 1800-space */
const SCENES=[
  {id:'all',name:'Lorien',cx:900,cy:506,h:IMG_H,minW:1800},
  {id:'A',name:'A',cx:487,cy:430,h:620,minW:480},
  {id:'B',name:'B',cx:895,cy:600,h:470,minW:560},
  {id:'C',name:'C',cx:1458,cy:480,h:620,minW:470},
  {id:'D',name:'D',cx:960,cy:770,h:520,minW:1000}
];

let UNITS=[],PLANS=[],byBF={},view=null,scene=0,vb={x:0,y:0,w:1800,h:IMG_H},tween=null;
const AR=u=>(u.kbr&&(u.teras||u.bahce))?u.kbr:u.brut;
const lab=f=>f===0?'Z':f>0?String(f):(-f)+'.B';
const floorName=(b,f)=>f===0?'Zemin kat':f>0?f+'. Kat':(-f)+'. Bodrum kat (bahçe katı)';
const unitsOn=(b,f)=>(byBF[b+'|'+f]||[]).slice().sort((x,y)=>x.code.localeCompare(y.code,'tr',{numeric:true}));
const floorsOf=b=>[...new Set(UNITS.filter(u=>u.block===b).map(u=>u.floor))].sort((a,c)=>c-a);

Promise.all([fetch('data/units.json').then(r=>r.json()),fetch('data/catalog_plans.json').then(r=>r.json())]).then(([u,p])=>{
  UNITS=u;PLANS=p;
  UNITS.forEach(x=>{(byBF[x.block+'|'+x.floor]=byBF[x.block+'|'+x.floor]||[]).push(x)});
  buildHero();buildCats();buildTypes();buildGallery();route();
});

/* ---------- hero: one render, one camera ---------- */
function el(name,attrs,parent){const e=document.createElementNS(NS,name);for(const k in attrs)e.setAttribute(k,attrs[k]);parent&&parent.appendChild(e);return e}
const f1=v=>v.toFixed(1);
const fmtP=a=>a.map(p=>f1(p[0])+','+f1(p[1])).join(' ');
function bandPoints(b,k){return fmtP(edgePts(b,k).concat(edgePts(b,k+1).reverse()))}
const f0=b=>T[b].faces[0];
function labelPos(b,k){const f=f0(b);return [f.x0-10,(FY(f,k,f.x0)+FY(f,k+1,f.x0))/2]}

let GROUPS={};
function addClips(){const st=$('#stage');const d=el('defs',{},st);['A','B','C'].forEach(b=>{const c=el('clipPath',{id:'clip'+b,clipPathUnits:'userSpaceOnUse'},d);el('polygon',{points:clipPts(b)},c)})}
function buildHero(){
  addClips();
  const lines=$('#lines'),bands=$('#bands'),pods=$('#pods'),ov=$('#ov');
  ['A','B','C'].forEach(b=>{
    const g1=el('g',{'data-b':b},lines),g2=el('g',{'data-b':b},bands),g3=el('g',{'data-b':b},pods);GROUPS[b]=[g1,g2,g3];g2.setAttribute('clip-path','url(#clip'+b+')');g1.setAttribute('clip-path','url(#clip'+b+')');
    const n=T[b].top+1;
    for(let f=T[b].top;f>=0;f--){
      const k=T[b].top-f,[lx,ly]=labelPos(b,k);
      const tx=el('text',{x:lx,y:ly+4,class:'fl-num'},g1);tx.textContent=lab(f);tx.style.fontSize='calc(var(--u,1)*11.5px)';
      const p=el('polygon',{points:bandPoints(b,k),class:'band','data-b':b,'data-f':f,tabindex:0,role:'button','aria-label':BLOCK_NAME[b]+' '+floorName(b,f)},g2);
      p.style.setProperty('--d',((n-1-k)*34+({A:0,B:150,C:300}[b]))+'ms');wire(p,b,f);
    }
    const [x0,y0,x1,y1]=PODS[b];
    const pr=el('rect',{x:x0,y:y0,width:x1-x0,height:y1-y0,class:'pod',tabindex:0,role:'button','aria-label':BLOCK_NAME[b]+' bahçe katları'},g3);wire(pr,b,null);
    const pl=el('text',{x:(x0+x1)/2,y:y0+(y1-y0)/2+5,class:'ovt'},g3);pl.textContent='BAHÇE KATLARI';pl.setAttribute('class','ovt plab');pl.style.fontSize='calc(var(--u,1)*11px)';pl.style.strokeWidth='calc(var(--u,1)*3px)';
  });
  { const g1=el('g',{'data-b':'D'},lines),g2=el('g',{'data-b':'D'},bands);GROUPS.D=[g1,g2,el('g',{'data-b':'D'},pods)];
    Object.entries(D_BANDS).forEach(([f,[ya,yb,xa,xb]],i)=>{
      const p=el('polygon',{points:`${xa},${ya} ${xb},${ya} ${xb},${yb} ${xa},${yb}`,class:'band perm','data-b':'D','data-f':f,tabindex:0,role:'button','aria-label':'D Blok '+floorName('D',+f)},g2);wire(p,'D',+f);
      const tx=el('text',{x:xa+300,y:(ya+yb)/2+5,class:'dlab'},g2);tx.textContent=(-f)+'. BODRUM KAT';tx.style.fontSize='calc(var(--u,1)*13px)';tx.style.strokeWidth='calc(var(--u,1)*3.5px)';
    }); }
  // overview: one silhouette per block, click to fly there
  const sil=b=>edgePts(b,0).concat(edgePts(b,T[b].top+1).reverse());
  const SIL={A:sil('A'),B:sil('B'),C:sil('C'),D:[[450,722],[1460,722],[1460,825],[450,825]]};
  const TAGPOS={A:[232,236],B:[895,448],C:[1458,258],D:[955,862]};
  BLOCKS.forEach((b,i)=>{
    const poly=el('polygon',{points:SIL[b].map(p=>p.join(',')).join(' '),class:'ovh',tabindex:0,role:'button','aria-label':BLOCK_NAME[b]+' bloğuna git'},ov);
    const n=floorsOf(b).filter(f=>f>=0).length;
    const t=el('text',{x:TAGPOS[b][0],y:TAGPOS[b][1],class:'ovt'},ov);t.textContent=b==='D'?'D BLOK':`${b} BLOK`;t.style.fontSize='calc(var(--u,1)*15px)';t.style.strokeWidth='calc(var(--u,1)*4px)';
    const go=()=>goTo(i+1);poly.addEventListener('click',go);poly.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}});
    poly.addEventListener('mouseenter',e=>{tipShow(`${BLOCK_NAME[b]}`,b==='D'?'3 bodrum kat · 15 daire':`${n} kat · ${UNITS.filter(u=>u.block===b).length} daire`);tipMove(e)});
    poly.addEventListener('mousemove',tipMove);poly.addEventListener('mouseleave',tipHide);
  });
  // dots, arrows, keys, swipe
  const dots=$('#dots');SCENES.forEach((s,i)=>{const b=document.createElement('button');b.textContent=s.id==='all'?'Lorien':s.name;b.addEventListener('click',()=>goTo(i));dots.appendChild(b)});
  $('#prev').onclick=()=>goTo(scene-1);$('#next').onclick=()=>goTo(scene+1);
  document.addEventListener('keydown',e=>{if(view||$('#lb').classList.contains('open')||scrollY>innerHeight*.6)return;if(e.key==='ArrowRight')goTo(scene+1);if(e.key==='ArrowLeft')goTo(scene-1)});
  let sx=null;const hero=$('#hero');
  hero.addEventListener('pointerdown',e=>{sx=e.clientX});
  hero.addEventListener('pointerup',e=>{if(sx==null)return;const dx=e.clientX-sx;sx=null;if(Math.abs(dx)>70)goTo(scene+(dx<0?1:-1))});
  addEventListener('resize',()=>applyCam(true));
  // sharper render once it has loaded
  const hi=new Image();hi.onload=()=>$('#stage image').setAttribute('href',hi.src);hi.src='img/photo/lorien-3800.webp';
  const q=+(new URLSearchParams(location.search).get('scene')||0);
  if(q>0&&q<SCENES.length){scene=q;applyCam(true);setScene(q,true)}else{applyCam(true);setScene(0,true)}
  buildTod();
  const lo=new Image();const done=()=>setTimeout(()=>document.body.classList.add('ready'),500);lo.onload=done;lo.onerror=done;lo.src='img/photo/lorien-2000.webp';setTimeout(done,3500);
}
function camTarget(i){
  const S=SCENES[i],st=$('#stage'),a=(st.clientWidth||innerWidth)/(st.clientHeight||innerHeight);
  let h=Math.max(S.h,S.minW/a),w=h*a;if(w>1800){w=1800;h=w/a}
  if(h>IMG_H){h=IMG_H;w=h*a}
  const x=Math.max(0,Math.min(1800-w,S.cx-w/2)),y=Math.max(0,Math.min(IMG_H-h,S.cy-h/2));
  return {x,y,w,h};
}
function setVB(v){vb=v;const st=$('#stage');st.setAttribute('viewBox',`${f1(v.x)} ${f1(v.y)} ${f1(v.w)} ${f1(v.h)}`);
  const sc=Math.max(st.clientWidth/v.w,st.clientHeight/v.h);st.style.setProperty('--u',(1/sc).toFixed(4))}
function applyCam(instant){const t=camTarget(scene);if(instant){cancelAnimationFrame(tween);setVB(t);return}
  const a=vb,t0=performance.now(),D=1250;cancelAnimationFrame(tween);
  const ease=p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
  const step=now=>{const p=Math.min(1,(now-t0)/D),e=ease(p);setVB({x:a.x+(t.x-a.x)*e,y:a.y+(t.y-a.y)*e,w:a.w+(t.w-a.w)*e,h:a.h+(t.h-a.h)*e});if(p<1)tween=requestAnimationFrame(step)};
  tween=requestAnimationFrame(step)}
function goTo(i){if(i<0||i>=SCENES.length||i===scene)return;setScene(i,false)}
function buildTod(){
  const bs=$$('#tod button');
  const set=i=>{$('#tod0').setAttribute('opacity',1);$('#tod1').setAttribute('opacity',i===1?1:0);$('#tod2').setAttribute('opacity',i===2?1:0);
    $('#hero').dataset.tod=i;bs.forEach((b,k)=>b.classList.toggle('on',k===i))};
  bs.forEach((b,k)=>b.addEventListener('click',()=>set(k)));
  const q=+(new URLSearchParams(location.search).get('tod')||0);if(q)set(q);
  ['sunset-3800','night-3800'].forEach((n,k)=>{const im=new Image();im.onload=()=>$('#tod'+(k+1)).setAttribute('href',im.src);im.src='img/photo/'+n+'.webp'});
}
function setScene(i,instant){
  scene=i;tipHide();
  if(instant){$$('.cap').forEach(c=>c.style.transition='none');requestAnimationFrame(()=>requestAnimationFrame(()=>$$('.cap').forEach(c=>c.style.transition='')))}
  $$('.cap').forEach(c=>c.classList.toggle('on',+c.dataset.s===i));
  $$('#dots button').forEach((b,k)=>b.classList.toggle('on',k===i));
  $('#prev').disabled=i===0;$('#next').disabled=i===SCENES.length-1;
  const id=SCENES[i].id;
  $('#ov').style.display=id==='all'?'':'none';
  $('#ov').style.opacity=id==='all'?1:0;
  Object.entries(GROUPS).forEach(([b,gs])=>gs.forEach(g=>g.style.display=(id==='all'||b===id)?'':'none'));
  $('#hero').classList.toggle('show-lines',id!=='all');$('#hero').classList.toggle('faint',id==='all');
  $$('#lines .fl-line,#lines .fl-num').forEach(x=>x.style.opacity='');
  applyCam(instant);
  if(id!=='all'&&!instant){const bs=$$(`#bands [data-b="${id}"] .band`);setTimeout(()=>bs.forEach(x=>{const d=parseFloat(x.style.getPropertyValue('--d'))||0;setTimeout(()=>{x.classList.add('flash');setTimeout(()=>x.classList.remove('flash'),380)},d)}),1100)}
}
function wire(p,b,f){
  p.addEventListener('mouseenter',e=>{p.classList.add('on');const n=f===null?UNITS.filter(u=>u.block===b&&u.floor<0).length:unitsOn(b,f).length;
    tipShow(f===null?BLOCK_NAME[b]+' · Bahçe katları':BLOCK_NAME[b]+' · '+floorName(b,f),n+' daire · hepsi müsait');tipMove(e)});
  p.addEventListener('mousemove',tipMove);
  p.addEventListener('mouseleave',()=>{p.classList.remove('on');tipHide()});
  p.addEventListener('focus',()=>{p.classList.add('on')});p.addEventListener('blur',()=>p.classList.remove('on'));
  const go=()=>{if(f===null){const fl=floorsOf(b).filter(x=>x<0);open(b,fl[0])}else open(b,f)};
  p.addEventListener('click',go);
  p.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}});
}
function tipShow(a,b){const t=$('#tip');t.firstElementChild.textContent=a;t.lastElementChild.textContent=b;t.classList.add('show')}
function tipHide(){$('#tip').classList.remove('show')}
function tipMove(e){const h=$('#hero').getBoundingClientRect(),t=$('#tip');t.style.left=(e.clientX-h.left)+'px';t.style.top=(e.clientY-h.top-10)+'px'}

/* ---------- house categories ---------- */
const CATS=[
  {id:'garden',eyebrow:'Zemin ve bahçe katları',name:'Bahçeli ve teraslı',img:'ext-c29',text:'Salon ve yaşam alanları deck üzerinden kata özel bahçeye ya da geniş terasa açılır.',f:u=>!!(u.bahce||u.teras)},
  {id:'balcony',eyebrow:'Ara ve üst katlar',name:'Balkonlu',img:'in-balcony',text:'Şehre ve vadiye bakan, yerden ısıtmalı ve cam korkuluklu geniş balkonlar.',f:u=>!(u.bahce||u.teras)&&!!(u.bbr||u.balkon||u.balcony||true)},
  {id:'high',eyebrow:'Yüksek tavan',name:'Yüksek tavanlı',img:'in-living',text:'Zemin ve bahçe katlarında standart tavanın üzerinde yükseklik sunan daireler.',f:u=>u.tags.includes('Yüksek tavan')},
  {id:'vip',eyebrow:'Büyük daireler',name:'Çok geniş daireler',img:'in-dress',text:'Yardımcı odalı, çok odalı ve giyinme odalı en geniş daireler.',f:u=>u.tags.includes('VİP')||u.rooms==='6+1'||AR(u)>=330},
  {id:'corner',eyebrow:'Işığın üç yönü',name:'Köşe ve üç cepheli',img:'ext-c26',text:'Üç cepheden ışık alan, panoramik manzaralı köşe daireler.',f:u=>u.tags.includes('Köşe')||u.cephe_say===3}
];
function buildCats(){
  const g=$('#cats');
  g.innerHTML=CATS.map(c=>{const n=UNITS.filter(c.f).length;
    return `<button class="cat" data-id="${c.id}"><img loading="lazy" src="img/p/${c.img}-l.webp" alt="${c.name} daireler"><div class="in"><div class="eyebrow">${c.eyebrow}</div><h3>${c.name}</h3><p>${c.text}</p><span class="go">${n} daire · katlarını görün</span></div></button>`}).join('');
  $$('.cat',g).forEach(b=>b.onclick=()=>catOpen(CATS.find(c=>c.id===b.dataset.id)));
}
function catOpen(c){
  const us=UNITS.filter(c.f);let html=`<div><h3>${c.name}</h3><p>${us.length} daire. Bir daireye tıklayın, katını ve planını görün.</p>`;
  BLOCKS.forEach(b=>{const bu=us.filter(u=>u.block===b);if(!bu.length)return;
    html+=`<div class="ugrp"><b>${BLOCK_NAME[b]}</b><div class="units-in">${bu.sort((x,y)=>y.floor-x.floor||x.code.localeCompare(y.code,'tr',{numeric:true})).map(u=>`<button data-b="${u.block}" data-f="${u.floor}" data-c="${u.code}" title="${floorName(u.block,u.floor)}">${u.code}</button>`).join('')}</div></div>`});
  html+='</div>';
  $('#lbcard').innerHTML=`<img style="max-height:60vh" src="img/p/${c.img}-l.webp" alt="${c.name}">`+html;
  $$('#lbcard .units-in button').forEach(x=>x.onclick=()=>{lbClose();open(x.dataset.b,+x.dataset.f,x.dataset.c)});
  $('#lb').classList.add('open');
}

/* ---------- floor view ---------- */
const fv=$('#fv');
function open(b,f,code){
  view={b,f,code};render();fv.classList.add('open');document.body.style.overflow='hidden';
  history.replaceState(null,'',`#kat/${b}/${f}${code?'/'+code:''}`);fv.scrollTop=0;$('.back',fv)?.focus({preventScroll:true});
}
function close(){fv.classList.remove('open');document.body.style.overflow='';history.replaceState(null,'',location.pathname+location.search);view=null}
function aspect(u){return u.aspect.length?u.aspect.join(', '):u.cephe_say?(u.cephe_say===1?'Tek cephe':u.cephe_say+' cepheli'):'Bilgi için sorun'}
function extras(u){const o=[];
  if(u.bbr)o.push(['Balkon',u.bbr]);else if(u.balkon)o.push(['Balkon',u.balkon]);
  if(u.teras)o.push(['Teras',u.teras]);if(u.bahce)o.push(['Bahçe',u.bahce]);if(u.deck)o.push(['Deck',u.deck]);return o}
const ROOMIMG={'2+1':['oturma','mutfak','banyo'],'3+1':['salon','yatak','mutfak'],'4+1':['salon','yatak','giyinme'],'5+1':['salon','yatak','ebanyo'],'6+1':['salon','giyinme','ebanyo']};
const maxRH=()=>Math.max(...PLANS.map(p=>p.rh||1));
function banner(b,f){
  /* clean vector section of the block: every floor is a bar, the chosen one glows */
  const fl=floorsOf(b),n=fl.length,H=300,top=14,bot=H-14;
  const h=Math.min(15,(bot-top)/n-3),step=(bot-top)/n,W=330,x0=70;
  let g='';
  fl.forEach((x,i)=>{
    const y=top+i*step,on=x===f,cnt=unitsOn(b,x).length;
    const tp=b==='D'?0.0:0;
    g+=`<rect x="${x0}" y="${y.toFixed(1)}" width="${W}" height="${h.toFixed(1)}" rx="1.5" class="${on?'fb on':'fb'}"/>`;
    if(on||x===0||x===fl[0]||x===fl[n-1])g+=`<text x="${x0-12}" y="${(y+h/2+4).toFixed(1)}" text-anchor="end" class="fbl${on?' on':''}">${lab(x)}</text>`;
    if(on)g+=`<line x1="${x0+W+14}" y1="${(y+h/2).toFixed(1)}" x2="${x0+W+60}" y2="${(y+h/2).toFixed(1)}" class="fbk"/><text x="${x0+W+68}" y="${(y+h/2+4).toFixed(1)}" class="fbt">${cnt} daire</text>`;
  });
  const zi=fl.findIndex(x=>x<0);
  if(zi>0){const y=top+zi*step-1.5;g+=`<line x1="20" y1="${y.toFixed(1)}" x2="${x0+W+40}" y2="${y.toFixed(1)}" class="fbg"/><text x="20" y="${(y-5).toFixed(1)}" class="fbz">ZEMİN</text>`}
  return `<svg class="fvBan" viewBox="0 0 520 ${H}" preserveAspectRatio="xMaxYMid meet">${g}</svg>`;
}
function render(){
  const {b,f}=view,us=unitsOn(b,f);
  if(!view.code||!us.find(u=>u.code===view.code))view.code=us[0].code;
  const u=us.find(x=>x.code===view.code),fl=floorsOf(b),i=fl.indexOf(f);
  const plan=u.plan&&PLANS.find(p=>p.page===u.plan);
  const spec=[['Brüt alan',fmt(u.brut)+' m²','kapalı alan + balkon'],['Net alan',fmt(u.net)+' m²',''],['Oda',u.rooms,u.type||''],['Cephe',aspect(u),'']];
  extras(u).forEach(([k,v])=>spec.push([k,fmt(v)+' m²','']));
  if(u.kbr&&(u.teras||u.bahce))spec[0]=['Kapalı alan',fmt(u.kbr)+' m²','brüt'];
  const mrh=Math.max(...us.map(x=>{const q=x.plan&&PLANS.find(p=>p.page===x.plan);return q?q.rh:1}));
  const garden=!!(u.bahce||u.teras);
  const photos=(garden?['teras']:[]).concat(ROOMIMG[u.rooms]||ROOMIMG['3+1']).slice(0,3);
  const wa='https://wa.me/905425333942?text='+encodeURIComponent(`Merhaba, Violetta Lorien ${u.code} numaralı daire (${BLOCK_NAME[b]}, ${floorName(b,f)}) hakkında bilgi almak istiyorum.`);
  fv.innerHTML=`
  <div class="fvTop"><button class="back" id="fvBack">← Binaya dön</button><a class="logo" href="#hero"><img src="img/logo.png" alt="Violetta Lorien"></a>
    <div class="fvNav"><button id="fvUp" aria-label="Üst kat" ${i<=0?'disabled style="opacity:.3"':''}>↑</button><button id="fvDn" aria-label="Alt kat" ${i>=fl.length-1?'disabled style="opacity:.3"':''}>↓</button></div></div>
  <header class="fvHero">${banner(b,f)}<div class="fvShade"></div>
    <div class="fvHeroIn"><div class="eyebrow">${BLOCK_NAME[b]}</div><h2>${floorName(b,f).replace(' (bahçe katı)','')}</h2>
      <div class="fvStats"><div><b>${us.length}</b><span>daire</span></div><div><b>${Math.round(Math.min(...us.map(AR)))}–${Math.round(Math.max(...us.map(AR)))}</b><span>m² brüt</span></div><div><b>${[...new Set(us.map(x=>x.rooms))].join(' · ')}</b><span>daire tipleri</span></div></div></div>
    <div class="fvPick"><div class="fvSwitch" id="fvBlocks">${BLOCKS.map(x=>`<button class="chip${x===b?' on':''}" data-b="${x}">${x} Blok</button>`).join('')}</div>
      <div class="fvSwitch" id="fvFloors">${fl.map(x=>`<button class="chip${x===f?' on':''}" data-f="${x}">${lab(x)}</button>`).join('')}</div></div>
  </header>
  <div class="fvBody">
    <div class="fvSec"><div class="eyebrow">Bu kattaki daireler</div><p class="fvHint">Bir daire seçin, planını ve detaylarını görün. Planlar birbirine göre ölçeklidir.</p></div>
    <div class="ucards" id="ucards">${us.map(x=>{const pl=x.plan&&PLANS.find(p=>p.page===x.plan);const gd=!!(x.bahce||x.teras);
      return `<button class="ucard${x.code===u.code?' on':''}" data-c="${x.code}"><div class="uth">${pl?`<img src="${pl.img}" alt="${x.code} planı" style="height:${(pl.rh/mrh*100).toFixed(1)}%">`:`<span class="uph">${x.rooms}<small>plan hazırlanıyor</small></span>`}</div>
        <div class="uin"><div class="ucode">${x.code}</div><div class="uty">${x.rooms}${x.type?' · '+x.type:''}</div>
        <div class="urow"><span>${fmt(AR(x),0)} m²</span><span>${aspect(x)}</span></div>
        ${gd?`<div class="utag">${x.bahce?'Bahçeli':'Teraslı'}</div>`:''}<div class="ust">Müsait</div></div></button>`}).join('')}</div>
    <div class="fvDetail" id="fvDetail">
      <div class="dview"><div class="viewer">${plan?`<span class="tag">${u.code} · ${plan.rooms} ${plan.tip}</span><img src="${plan.img}" alt="${u.code} daire planı">`:
        `<div class="noplan"><h3>${u.code}</h3><p>${u.rooms} ${u.type||''}. Bu dairenin kat planı hazırlanıyor, bilgi için satış ofisimizle iletişime geçin.</p></div>`}</div></div>
      <div class="dinfo"><div class="seltitle"><b>${u.code}</b><span>${u.rooms}${u.type?' · '+u.type:''}</span></div>
        <div class="specs">${spec.map(s=>`<div><small>${s[0]}</small><strong>${s[1]}</strong>${s[2]?`<em>${s[2]}</em>`:''}</div>`).join('')}</div>
        ${u.tags.length?`<div class="chips" style="margin-top:14px">${u.tags.map(t=>`<span class="tg">${t}</span>`).join('')}</div>`:''}
        <div class="dph"><div class="eyebrow">Örnek iç mekan</div><div class="dphs">${photos.map(n=>`<button data-n="${n}"><img src="img/c/${n}-t.webp" alt="${n}" loading="lazy"></button>`).join('')}</div></div>
        <div class="cta"><a class="btn gold" href="${wa}" target="_blank" rel="noopener">WhatsApp'tan bilgi alın</a><a class="btn" href="#iletisim" id="fvCta">Randevu talep edin</a></div>
        <p class="note">Alanlar katalog ve proje metrekare listesine göredir; ölçüler ve özellikler proje sürecinde değişebilir. Fiyat ve ödeme bilgisi için satış ofisiyle iletişime geçiniz. Kat görseli şematiktir.</p></div>
    </div>
  </div>`;
  const vw=$('.viewer',fv),vi=vw&&$('img',vw);
  if(vi&&!matchMedia('(prefers-reduced-motion: reduce)').matches){vw.addEventListener('mousemove',e=>{const r=vw.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;vi.style.transform=`rotateX(${6-y*10}deg) rotateY(${x*12}deg) rotateZ(${-1+x*2}deg) scale(1)`});vw.addEventListener('mouseleave',()=>{vi.style.transform=''})}
  $('#fvBack').onclick=close;
  $('#fvUp').onclick=()=>i>0&&open(b,fl[i-1]);
  $('#fvDn').onclick=()=>i<fl.length-1&&open(b,fl[i+1]);
  $$('#fvBlocks .chip').forEach(c=>c.onclick=()=>{const nb=c.dataset.b;open(nb,floorsOf(nb)[0])});
  $$('#fvFloors .chip').forEach(c=>c.onclick=()=>open(b,+c.dataset.f));
  $$('.ucard').forEach(c=>c.onclick=()=>{view.code=c.dataset.c;const st=fv.scrollTop;history.replaceState(null,'',`#kat/${b}/${f}/${view.code}`);render();fv.scrollTop=st;$('#fvDetail').scrollIntoView({behavior:'smooth',block:'start'})});
  $$('.dphs button').forEach(bt=>bt.onclick=()=>{const list=$$('.dphs button').map(x=>x.dataset.n);const idx=list.indexOf(bt.dataset.n);
    const sh=k=>{$('#lbcard').innerHTML=`<img class="gimg" src="img/c/${list[k]}.webp" alt=""><div class="gnav"><p>Örnek iç mekan · ${k+1} / ${list.length}</p><div class="cta"><button class="btn" id="gp">← Önceki</button><button class="btn gold" id="gn">Sonraki →</button></div></div>`;
      $('#gp').onclick=()=>sh((k-1+list.length)%list.length);$('#gn').onclick=()=>sh((k+1)%list.length);$('#lb').classList.add('open','gal')};sh(idx)});
  $('#fvCta').onclick=e=>{e.preventDefault();close();const t=$('textarea[name=mesaj]');if(t)t.value=`${u.code} numaralı daire (${BLOCK_NAME[b]}, ${floorName(b,f)}) hakkında bilgi almak istiyorum.`;document.getElementById('iletisim').scrollIntoView({behavior:'smooth'})};
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){ if($('#lb').classList.contains('open'))lbClose(); else if(view)close(); }
  if(view&&fv.classList.contains('open')){const fl=floorsOf(view.b),i=fl.indexOf(view.f);
    if(e.key==='ArrowUp'&&i>0)open(view.b,fl[i-1]);if(e.key==='ArrowDown'&&i<fl.length-1)open(view.b,fl[i+1])}
});
function route(){const m=location.hash.match(/^#kat\/([ABCD])\/(-?\d+)(?:\/([A-Z0-9-]+))?/);if(m&&unitsOn(m[1],+m[2]).length)open(m[1],+m[2],m[3])}
window.addEventListener('hashchange',()=>{if(/^#kat\//.test(location.hash)){if(!view)route()}else if(view)close()});

/* ---------- rooms explorer ---------- */
const ROOMS=[
  {name:'Salon',imgs:['in-living','in-living2','in-dining'],lead:'Geniş, ışık alan yaşam alanı. Yemek köşesi ve oturma grubu aynı akışta.',feats:['3,15 m net tavan yüksekliği','Lamine parke (Dendro) zemin, duvarlarda ithal tekstil tabanlı duvar kâğıdı','Tavan tipi VRF klima altyapısı','Yerden ısıtma, oda bazlı dijital termostat']},
  {name:'Mutfak',imgs:['in-kitchen','in-kitchen2'],lead:'Ada tipi tezgâhla salona açılan ya da kapalı, projeye özel üretim mutfak.',feats:['Miele ankastre set: ocak, fırın, davlumbaz, bulaşık makinesi','Kale T-ONE sinter tezgâh, 120×280 cm seramik zemin','İpek mat lake dolaplar, Häfele, Blum, Hettich aksesuar, yavaşlatıcılı','Geberit ve Hansgrohe eviye ve batarya, elektrikli ocak']},
  {name:'Yatak odası',imgs:['in-bed1','in-bed2','in-kids'],lead:'Ebeveyn yatak odası, giyinme odası ve banyosuyla bir bütün.',feats:['Ebeveyn banyolu ve giyinme odalı planlar','Lamine parke zemin, özel üretim 240 cm iç kapılar','Yatak odasında VRF klima altyapısı','Oda bazlı sıcaklık kontrolü']},
  {name:'Banyo',imgs:['in-bath2','in-bath1'],lead:'Tavana kadar büyük format seramik, asma vitrifiye ve camlı duş.',feats:['Duravit, Geberit, Hansgrohe vitrifiye ve armatür','Asma klozet, gömme rezervuar','Tavana kadar 120×280 cm Kale seramik','Temperli cam duş, merkezi egzoz havalandırma']},
  {name:'Giyinme odası',imgs:['in-dress','in-wardrobe'],lead:'Vestiyer ve giyinme odası dolapları projeye özel üretilir.',feats:['Projeye özel üretim dolaplar','Häfele, Blum, Hettich aksesuarlar','Aydınlatmalı raf ve askı sistemleri']},
  {name:'Balkon',imgs:['in-balcony'],lead:'Şehre açılan, dört mevsim kullanılabilen balkon.',feats:['Ayrı kollektörlü yerden ısıtma','110 cm lamine temperli cam korkuluk','Elektrik prizi ve CCTV altyapısı','10 m² ile 35 m² arası balkonlar']},
  {name:'Giriş',imgs:['in-entry'],lead:'İç mimar tasarımlı çelik kapıyla başlayan karşılama.',feats:['Akıllı kilit sistemli çelik daire kapısı','Geniş açılı dürbün','Rektifiyeli seramik zemin','Görüntülü interkom']}
];
function buildRooms(){
  const v=$('#rview'),tabs=$('#rtabs'),info=$('#rinfo');let cur=0,sub=0,timer;
  v.innerHTML=ROOMS.flatMap((r,ri)=>r.imgs.map((n,si)=>`<img data-r="${ri}" data-s="${si}" src="img/p/${n}-l.webp" alt="${r.name}" loading="${ri?'lazy':'eager'}">`)).join('')+'<div class="rcap"><b id="rname"></b></div>';
  tabs.innerHTML=ROOMS.map((r,i)=>`<button class="rtab" data-i="${i}">${r.name}<i class="dot"></i></button>`).join('');
  const show=(i,s=0)=>{cur=i;sub=s;const r=ROOMS[i];
    $$('img',v).forEach(im=>im.classList.toggle('on',+im.dataset.r===i&&+im.dataset.s===s));
    $$('.rtab',tabs).forEach((t,k)=>t.classList.toggle('on',k===i));
    $('#rname').textContent=r.name;
    info.innerHTML=`<p>${r.lead}</p><ul>${r.feats.map(f=>`<li>${f}</li>`).join('')}</ul>`;
    clearInterval(timer);if(r.imgs.length>1)timer=setInterval(()=>show(cur,(sub+1)%r.imgs.length),4200)};
  $$('.rtab',tabs).forEach(t=>t.addEventListener('click',()=>show(+t.dataset.i)));
  v.addEventListener('click',()=>{const r=ROOMS[cur];if(r.imgs.length>1)show(cur,(sub+1)%r.imgs.length)});
  show(0);
}
/* ---------- types: one card per room count, a few plans only ---------- */
function buildTypes(){
  const g=$('#tgrid'),rep={'2+1':19,'3+1':21,'4+1':25,'5+1':27};
  g.innerHTML=['2+1','3+1','4+1','5+1','6+1'].map(r=>{
    const us=UNITS.filter(u=>u.rooms===r),br=us.map(AR).filter(Boolean),p=rep[r]&&PLANS.find(x=>x.page===rep[r]);
    return `<button class="tcard" data-r="${r}"><div class="im${p?'':' ph'}">${p?`<img loading="lazy" src="${p.img}" alt="${r} örnek plan">`:r}</div><div class="t"><h4>${r}</h4><p>${us.length} daire · ${Math.round(Math.min(...br))}–${Math.round(Math.max(...br))} m² brüt</p><span class="go">${p?'Planı gör':'Dairesini gör'}</span></div></button>`}).join('');
  $$('.tcard',g).forEach(c=>c.onclick=()=>{const r=c.dataset.r,p=rep[r]&&PLANS.find(x=>x.page===rep[r]);
    if(p)lbOpen(p);else{const u=UNITS.find(x=>x.rooms===r);open(u.block,u.floor,u.code)}});
}
function lbOpen(p){
  const us=UNITS.filter(u=>u.plan===p.page).sort((a,b)=>a.code.localeCompare(b.code,'tr',{numeric:true}));
  $('#lbcard').innerHTML=`<img src="${p.img}" alt="${p.rooms} ${p.tip} planı"><div><h3>${p.rooms} ${p.tip}</h3><p>${fmt(p.brut)} m² brüt alan. Bu tipteki daireler:</p><div class="units-in">${us.map(u=>`<button data-b="${u.block}" data-f="${u.floor}" data-c="${u.code}">${u.code}</button>`).join('')}</div></div>`;
  $$('#lbcard .units-in button').forEach(x=>x.onclick=()=>{lbClose();open(x.dataset.b,+x.dataset.f,x.dataset.c)});
  $('#lb').classList.add('open');
}
function lbClose(){$('#lb').classList.remove('open','gal')}
$('#lbx').onclick=lbClose;$('#lb').addEventListener('click',e=>{if(e.target.id==='lb')lbClose()});

/* ---------- gallery (renders from the client's Menekşe set) ---------- */
function buildGallery(){
  const ext=Array.from({length:12},(_,i)=>i+1),inn=Array.from({length:25},(_,i)=>i+13);
  const sets={'Dış görünüm':ext,'İç mekan':inn};let cur='Dış görünüm',idx=0,list=ext;
  const tabs=$('#gtabs'),grid=$('#ggrid'),pad=n=>String(n).padStart(2,'0');
  const draw=()=>{list=sets[cur];grid.innerHTML=list.map((n,i)=>`<button class="gt" data-i="${i}"><img loading="lazy" src="img/gal/t${pad(n)}.webp" alt="${cur} ${i+1}"></button>`).join('');
    $$('.gt',grid).forEach(b=>b.onclick=()=>show(+b.dataset.i))};
  Object.keys(sets).forEach(k=>{const c=document.createElement('button');c.className='chip'+(k===cur?' on':'');c.textContent=`${k} ${sets[k].length}`;
    c.onclick=()=>{cur=k;$$('.chip',tabs).forEach(x=>x.classList.toggle('on',x===c));draw()};tabs.appendChild(c)});
  const show=i=>{idx=(i+list.length)%list.length;
    $('#lbcard').innerHTML=`<img class="gimg" src="img/gal/${pad(list[idx])}.webp" alt="${cur} ${idx+1}"><div class="gnav"><p>${cur} · ${idx+1} / ${list.length}</p><div class="cta"><button class="btn" id="gp">← Önceki</button><button class="btn gold" id="gn">Sonraki →</button></div></div>`;
    $('#gp').onclick=()=>show(idx-1);$('#gn').onclick=()=>show(idx+1);$('#lb').classList.add('open','gal')};
  document.addEventListener('keydown',e=>{const lb=$('#lb');if(lb.classList.contains('gal')&&lb.classList.contains('open')){if(e.key==='ArrowRight')show(idx+1);if(e.key==='ArrowLeft')show(idx-1)}});
  draw();
}
/* ---------- misc ---------- */
function buildDist(){
  const d=[['Hacettepe Üniversitesi','~1 km'],['Bilkent Üniversitesi','~1 km'],['BLIS-IDV Okulları','~2,8 km'],['Bilkent Center AVM','~3 km'],['Bilkent Konser Salonu','3,8 km'],['ODTÜ','~4 km'],['TED Koleji','~4 km'],['Bilkent Şehir Hastanesi','~5 km'],['Ahlatlıbel','~6 km'],['Kentpark AVM','~8 km'],['Esenboğa Havalimanı','50 km']];
  $('#dist').innerHTML=d.map(x=>`<li>${x[0]}<span>${x[1]}</span></li>`).join('');
}
const top_=$('#top');addEventListener('scroll',()=>top_.classList.toggle('solid',scrollY>innerHeight*.7),{passive:true});
$('#burger').onclick=()=>$('#nav').classList.toggle('open');
$$('#nav a').forEach(a=>a.onclick=()=>$('#nav').classList.remove('open'));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
$$('.reveal').forEach(x=>io.observe(x));
$('#cform').addEventListener('submit',e=>{e.preventDefault();const f=e.target,t=`Merhaba, ben ${f.ad.value}. Telefon: ${f.tel.value}. ${f.mesaj.value||'Violetta Lorien hakkında bilgi almak istiyorum.'}`;window.open('https://wa.me/905425333942?text='+encodeURIComponent(t),'_blank','noopener');$('#fmsg').textContent='WhatsApp açıldı. Mesajınız satış danışmanımıza iletilecek; yanıt gelmezse 444 99 18 numarasını arayabilirsiniz.'});
// preview helpers for screenshots: ?scene=N, ?tall=1
const P=new URLSearchParams(location.search);
if(P.get('tall')){const st=document.createElement('style');st.textContent='#hero{height:860px!important}.reveal{opacity:1!important;transform:none!important}#loader{display:none}';document.head.appendChild(st)}
})();

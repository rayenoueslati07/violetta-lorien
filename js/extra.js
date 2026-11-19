(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const NS='http://www.w3.org/2000/svg';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- scroll-lit statement (words light up as you scroll) ---- */
const lit=$('#lit');
if(lit){
  const KEY=['zamana','zaman','satın','alırsınız'];
  lit.innerHTML=lit.textContent.split(' ').map(w=>`<span class="${KEY.some(k=>w.toLowerCase().startsWith(k))?'k':''}">${w}</span>`).join(' ');
  const sp=$$('span',lit);
  const upd=()=>{const r=lit.getBoundingClientRect(),vh=innerHeight;let p=(vh*.85-r.top)/(r.height+vh*.35);p=Math.max(0,Math.min(1,p));const n=Math.round(p*sp.length*1.15);sp.forEach((s,i)=>s.classList.toggle('on',i<n))};
  addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);upd();
  if(reduce)sp.forEach(s=>s.classList.add('on'));
}

/* ---- counters ---- */
const cnt=$$('[data-count]');
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const el=e.target,t=+el.dataset.count,sep=el.hasAttribute('data-sep');
  if(reduce)return;const t0=performance.now(),D=1500;const f=v=>{let s=String(Math.round(v));return sep?s.replace(/\B(?=(\d{3})+(?!\d))/g,'.'):s};
  const step=n=>{const p=Math.min(1,(n-t0)/D),e2=1-Math.pow(1-p,3);el.textContent=f(t*e2);if(p<1)requestAnimationFrame(step)};requestAnimationFrame(step)}),{threshold:.4});
cnt.forEach(c=>io.observe(c));

/* ---- pinned rooms: scroll position chooses the room ---- */
const ROOMS=[
  {name:'Salon',imgs:['salon','oturma'],lead:'Salon ve yemek alanı, iki cepheden gün ışığı alan tek bir hacimde. Mermer, doğal taş ve ahşap paneller.',feats:['Net 3,20–3,80 m tavan yüksekliği','Kat başına ışıklı raflar, mermer TV duvarı','Tavan tipi VRF klima altyapısı','Yerden ısıtma, oda bazlı dijital termostat']},
  {name:'Mutfak',imgs:['mutfak'],lead:'Mutfak, yaşam alanıyla aynı hacmi paylaşıyor. Taş kaplı ada, yemek masasıyla aynı hat üzerinde birleşiyor.',feats:['Miele ankastre set: ocak, fırın, davlumbaz, bulaşık makinesi','Sinter tezgâh, 120×280 cm seramik zemin','Füme meşe lake dolaplar, yavaşlatıcılı aksesuar','Geberit ve Hansgrohe eviye ve batarya']},
  {name:'Giriş & Hol',imgs:['giris','hol'],lead:'Giriş nişi füme meşe paneller ve ince pirinç detaylarla çevreleniyor.',feats:['İç mimar tasarımlı çelik daire kapısı','Akıllı kilit ve akıllı ev paneli','Taş kaplı zemin','Görüntülü interkom']},
  {name:'Ebeveyn süiti',imgs:['yatak','giyinme','ebanyo'],lead:'Büyük penceresiyle manzarayı içeri alan yatak odası; ahşap dolaplı giyinme odası ve taş tezgâhlı çift lavabolu banyo.',feats:['Yatak başı duvarında dikey kumaş paneller','Işıklı cam kapaklı giyinme odası','Çift lavabo, pencereli ebeveyn banyosu','Projeye özel üretim dolaplar']},
  {name:'Çocuk & genç',imgs:['genc','cocuk'],lead:'Uyku, oyun ve çalışma alanları ayrı ayrı düşünüldü. Büyüyen ihtiyaçlara uyum sağlayan odalar.',feats:['Çalışma masası ve cam kapaklı kitaplık','Arkadan aydınlatmalı duvar detayları','Geniş boy pencere, gün boyu ışık','Oda bazlı sıcaklık kontrolü']},
  {name:'Banyo',imgs:['banyo'],lead:'Büyük ebatlı açık tonlu mermer yüzeyler, koyu ahşap dolaplar ve mat siyah armatürler.',feats:['Duravit, Geberit, Hansgrohe vitrifiye ve armatür','Asma klozet, gömme rezervuar','Tavana kadar büyük format seramik','Temperli cam duş, merkezi havalandırma']},
  {name:'Teras',imgs:['teras'],lead:'Teras, sürme cam kapılarla iç mekâna açılıyor. Saçak altındaki oturma alanı gün içinde gölge sağlıyor.',feats:['Ayrı kollektörlü yerden ısıtma','110 cm temperli cam korkuluk','Elektrik prizi ve kamera altyapısı','10 m² ile 35 m² arası balkonlar, bahçeli dairelerde geniş teraslar']}
];
const pin=$('#odalar');
if(pin){
  const v=$('#rview'),tabs=$('#rtabs'),info=$('#rinfo'),title=$('#rtitle'),lead=$('#rlead');let cur=-1,sub=0,timer;
  v.innerHTML=ROOMS.flatMap((r,ri)=>r.imgs.map((n,si)=>`<img data-r="${ri}" data-s="${si}" src="img/c/${n}.webp" alt="${r.name}" loading="${ri?'lazy':'eager'}">`)).join('')+'<div class="rprog" id="rprog"></div>';
  tabs.innerHTML=ROOMS.map((r,i)=>`<button class="rtab" data-i="${i}">${r.name}</button>`).join('');
  const show=(i,s=0)=>{const r=ROOMS[i];
    if(i!==cur){title.textContent=r.name;lead.textContent=r.lead;info.innerHTML=r.feats.map(f=>`<li>${f}</li>`).join('');$$('.rtab',tabs).forEach((t,k)=>t.classList.toggle('on',k===i))}
    cur=i;sub=s;$$('img',v).forEach(im=>im.classList.toggle('on',+im.dataset.r===i&&+im.dataset.s===s));
    clearInterval(timer);if(r.imgs.length>1&&!reduce)timer=setInterval(()=>show(cur,(sub+1)%r.imgs.length),3600)};
  const wide=()=>innerWidth>980;
  const onS=()=>{if(!wide())return;const r=pin.getBoundingClientRect(),tot=r.height-innerHeight;let p=Math.max(0,Math.min(.9999,-r.top/tot));
    $('#rprog').style.width=(p*100)+'%';const i=Math.floor(p*ROOMS.length);if(i!==cur)show(i)};
  addEventListener('scroll',onS,{passive:true});addEventListener('resize',onS);
  $$('.rtab',tabs).forEach(t=>t.addEventListener('click',()=>{const i=+t.dataset.i;
    if(wide()){const tot=pin.offsetHeight-innerHeight;scrollTo({top:pin.offsetTop+tot*(i+.5)/ROOMS.length,behavior:'smooth'})}else show(i)}));
  show(0);onS();
}

/* ---- radar map: real coordinates, drawn to scale ---- */
const PJ=[39.858183,32.747637];
const PL=[
  {n:'Hacettepe Üniversitesi',km:'~1',ll:[39.8674482,32.7353845]},
  {n:'Bilkent Üniversitesi',km:'~1',ll:[39.8704690,32.7539193]},
  {n:'Bilkent Center AVM',km:'~3',ll:[39.8839986,32.7585341]},
  {n:'TED Koleji',km:'~4',ll:[39.8274808,32.7757612]},
  {n:'ODTÜ',km:'~4',ll:[39.8755074,32.7855305]},
  {n:'Bilkent Şehir Hastanesi',km:'~5',ll:[39.9009836,32.7570404]}
];
const rd=$('#radar');
if(rd){
  const el=(n,a,p)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);p&&p.appendChild(e);return e};
  const kx=111.32*Math.cos(PJ[0]*Math.PI/180),ky=110.57;
  const pts=PL.map(d=>({d,x:(d.ll[1]-PJ[1])*kx,y:-(d.ll[0]-PJ[0])*ky}));
  const maxd=Math.max(...pts.map(p=>Math.hypot(p.x,p.y)));const sc=240/maxd;
  [1,2,3,4].forEach(k=>{el('circle',{r:k*sc*(maxd/4.2)*1,class:'ring'},rd);});
  // rings in true km: 1,2,3,4 km
  rd.innerHTML='';
  [1,2,3,4].forEach(k=>{if(k*sc>285)return;el('circle',{r:k*sc,class:'ring'},rd);const t=el('text',{x:4,y:-k*sc-3,class:'rl'},rd);t.textContent=k+' km'});
  const gl=el('g',{},rd),pl=$('#plist');
  const ptEls=[],rtEls=[];
  pts.forEach((p,i)=>{
    const X=p.x*sc,Y=p.y*sc,len=Math.hypot(X,Y);
    const route=el('line',{x1:0,y1:0,x2:X,y2:Y,class:'route'},gl);route.style.setProperty('--len',len);rtEls.push(route);
    const g=el('g',{class:'pt',tabindex:0,role:'button','aria-label':p.d.n,transform:`translate(${X} ${Y})`},gl);
    el('circle',{r:6},g);const left=X>60;const t=el('text',{x:left?-14:14,y:4,'text-anchor':left?'end':'start'},g);t.textContent=p.d.n;
    g.addEventListener('click',()=>sel(i));g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();sel(i)}});ptEls.push(g);
    const li=document.createElement('li');li.innerHTML=`${p.d.n}<span>${p.d.km} km</span>`;li.onclick=()=>sel(i);pl.appendChild(li);
  });
  const home=el('g',{class:'home'},rd);el('circle',{r:9,class:'halo'},home);el('circle',{r:7},home);
  const ht=el('text',{y:26,'text-anchor':'middle',fill:'#e3c896','font-size':11,'font-family':'Jost,sans-serif','letter-spacing':'.18em'},home);ht.textContent='LORIEN';
  function sel(i){ptEls.forEach((g,k)=>g.classList.toggle('on',k===i));rtEls.forEach((r,k)=>r.classList.toggle('on',k<=i&&false||k===i));
    $$('#plist li').forEach((l,k)=>l.classList.toggle('on',k===i));$('#rkm').textContent=PL[i].km.replace('~','');$('#rname').textContent=PL[i].n;}
  let started=false;const ro=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&!started){started=true;ro.disconnect();rtEls.forEach((r,k)=>setTimeout(()=>r.classList.add('on'),k*220));sel(1)}}),{threshold:.3});ro.observe(rd);
  // keep all routes drawn, highlight only the chosen one
  const _sel=sel;
}

/* ---- horizontal strip: drag to scroll ---- */
const hs=$('#hstrip');
if(hs){let d=false,sx=0,sl=0;
  hs.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;d=true;sx=e.clientX;sl=hs.scrollLeft;hs.style.cursor='grabbing';hs.style.scrollSnapType='none'});
  addEventListener('pointerup',()=>{if(!d)return;d=false;hs.style.cursor='';hs.style.scrollSnapType=''});
  addEventListener('pointermove',e=>{if(d)hs.scrollLeft=sl-(e.clientX-sx)});
}
})();
(function(){const P=new URLSearchParams(location.search);const g=P.get('go'),o=+(P.get('off')||0);
if(g)setTimeout(()=>{document.querySelectorAll('.reveal').forEach(x=>x.classList.add('in'));const e=document.getElementById(g);if(e)scrollTo(0,e.offsetTop+o*innerHeight)},900)})();

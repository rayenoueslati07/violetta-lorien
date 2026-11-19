/* Violetta Lorien asistan. Noesis ve Pupilla Çocuk asistanları gibi çalışır: yalnızca sitede yayımlanan doğrulanmış
   bilgilerle ve daire listesiyle yanıt verir; fiyat, ödeme ve kampanya gibi yayımlanmayan konularda tahmin yürütmez,
   satış ekibine yönlendirir. Model yok, sunucu yok, maliyet yok: her yanıt aşağıdaki metinlerden ya da veriden gelir. */
(function(){
'use strict';
const WA='https://wa.me/905425333942?text='+encodeURIComponent('Merhaba, Violetta Lorien hakkında bilgi almak istiyorum.');
const ACT={
  wa:{label:'WhatsApp · 0542 533 39 42',href:WA,solid:1},
  tel:{label:'Ara · 444 99 18',href:'tel:+904449918'},
  map:{label:'Haritada aç',href:'https://www.google.com/maps/search/?api=1&query=39.858183,32.747637'},
  kat:{label:'Katları keşfet',go:'#hero',solid:1},
  tip:{label:'Daire tipleri',go:'#tipler'},
  oda:{label:'Odalar',go:'#odalar'},
  konum:{label:'Konum',go:'#konum'},
  yasam:{label:'Sosyal alanlar',go:'#sosyal'},
  ozel:{label:'Özellikler',go:'#ozellikler'},
  gal:{label:'Galeri',go:'#galeri'},
  rand:{label:'Randevu talep et',go:'#iletisim',solid:1}
};
const GREETING='Merhaba, ben Spektif AI. Violetta Lorien projesi hakkında sizi bilgilendirmekle görevliyim: bloklar, daire tipleri, sosyal alanlar, teknik donanım ve konum. Yanıtlarım yalnızca sitedeki bilgilere dayanır. Fiyat, ödeme ve ziyaret için satış ekibimiz yardımcı olur.';
const FALLBACK='Bu konuda sitede doğrulanmış bir bilgi bulunmuyor, tahmin yürütmek istemem. Satış ekibimiz size yardımcı olur.';
const CHIPS=['Proje hakkında','Kaç daire var?','Bahçeli daireler','Sosyal alanlar','Konum ve mesafeler','Teknik özellikler'];
let U=[];
fetch('data/units.json').then(r=>r.json()).then(d=>{U=d}).catch(()=>{});
const fmt=v=>Math.round(v).toLocaleString('tr-TR');
const norm=s=>s.toLowerCase().replace(/ı/g,'i').replace(/ğ/g,'g').replace(/ü/g,'u').replace(/ş/g,'s').replace(/ö/g,'o').replace(/ç/g,'c').replace(/â/g,'a').replace(/î/g,'i').replace(/[^a-z0-9+ ]/g,' ').replace(/\s+/g,' ').trim();
const rooms=q=>{const m=q.match(/([2-6])\s*\+\s*1/);return m?m[1]+'+1':null};
const blk=q=>{const m=q.match(/\b([abcd])\s*blok/)||q.match(/\bblok\s*([abcd])\b/);return m?m[1].toUpperCase():null};
const stat=()=>'';

const TOPICS=[
 {id:'about',k:['violetta lorien nedir','proje nedir','proje hakkinda','hakkinda','tanit','anlat','konsept','nasil bir proje','lorien nedir','proje'],
  a:'Violetta Lorien, Bilkent Üniversitesi ile Hacettepe Üniversitesi arasında, Beytepe\'de konumlanan, Menekşe Yapı imzalı bir konut projesidir. Düşük yoğunluklu mimarisi, yüksek mahremiyeti ve geniş yaşam alanlarıyla öne çıkar. Dört blokta 247 konut ve ayrı bir sosyal tesis bloğu içerir.',s:['kat','ozel']},
 {id:'builder',k:['menekse','insaat','muteahhit','yapimci','kim yapiyor','firma','kim yapti'],
  a:'Proje Menekşe Yapı imzasını taşır. Menekşe Yapı, Violetta serisinin (Lorien, Vadi, Oran, Cavalli, Cresto, Meridian) yapımcısıdır. Mimari: Gökhan Aksoy Mimarlık, iç mimari: Akyol Mimarlık, peyzaj: Çevre Peyzaj, statik: Alp-El Mühendislik.',s:['wa']},
 {id:'count',k:['kac daire','kac konut','kac rezidans','daire sayisi','konut sayisi','toplam daire','kac adet','247'],dyn:q=>{
    const b=blk(q);if(b){const l=U.filter(u=>u.block===b);if(l.length)return `${b} Blok'ta ${l.length} daire vardır.`}
    const r=rooms(q);if(r){const l=U.filter(u=>u.rooms===r);if(l.length)return `${r} tipinde ${l.length} daire vardır. Daireler 100–315 m² brüt aralığındadır; tip tip alanlar için kat sayfalarına bakabilirsiniz.`}
    return null},
  a:'Projede toplam 247 konut vardır: A Blok 101, B Blok 45, C Blok 86 ve D Blok 15 daire. Daireler 2+1\'den 6+1\'e uzanır; 100 m² ile 315 m² arasında değişir.',s:['kat','tip']},
 {id:'blocks',k:['blok','bloklar','a blok','b blok','c blok','d blok','kac kat','kat sayisi','kat yuksekligi','yukseklik','kule'],dyn:q=>{
    const b=blk(q);if(!b)return null;const l=U.filter(u=>u.block===b);if(!l.length)return null;
    const info={A:'Zemin + 21 kat, projenin en yüksek bloğu',B:'Zemin + 7 kat, alçak katlı ve peyzaja yakın',C:'Zemin + 16 kat, dengeli yükseklikte',D:'Bahçeli özel daireler, 3 bodrum kat'}[b];
    return `${b} Blok: ${info}. Toplam ${l.length} daire.`},
  a:'A Blok zemin + 21 kat (101 daire), B Blok zemin + 7 kat (45 daire), C Blok zemin + 16 kat (86 daire), D Blok ise bahçeli özel dairelerden oluşur (15 daire). Ana sayfadaki oklarla blokları gezip bir kata tıklayabilirsiniz.',s:['kat']},
 {id:'types',k:['daire tipi','tipleri','oda sayisi','kac oda','2+1','3+1','4+1','5+1','6+1','metrekare','kac m2','m2','buyuklu','genis','brut','net alan'],dyn:q=>{
    const r=rooms(q);if(!r)return null;const l=U.filter(u=>u.rooms===r);if(!l.length)return null;
    return `${r} tipinde ${l.length} daire vardır. Tüm daireler 100–315 m² brüt aralığındadır; tipe göre alanlar için kat sayfalarına bakabilirsiniz.`},
  a:'Daireler 2+1\'den yardımcı odalı 5+1 ve 6+1\'e kadar uzanır; 100 m² ile 315 m² arasında değişir. Bahçeli dairelerde tahsisli bahçeler 30 m² ile 340 m² arasındadır. Tip tip planlar için "Daire tipleri" bölümüne bakabilirsiniz.',s:['tip','kat']},
 {id:'garden',k:['bahce','bahceli','teras','terasli','toprak','deck','zemin kat'],dyn:null,
  a:'Projede 54 bahçeli daire vardır. Bahçe katlarında 50 cm düşük döşeme üzerine toprak dolgu uygulanır; tahsisli bahçe ve teraslar vardır, bahçe alanları 30 m² ile 340 m² arasında değişir. Bahçeler tapuda ayrı mülkiyet olarak görünmez, yönetim planında daireye tahsisli kullanım alanıdır.',s:['kat','tip']},
 {id:'balcony',k:['balkon','balkonlu','manzara','cephe'],
  a:'Ara ve üst kat dairelerinde yerden ısıtmalı, 110 cm temperli cam korkuluklu balkonlar bulunur; balkon alanları yaklaşık 10 m² ile 35 m² arasındadır. Manzara ve cephe bilgisi daire bazında kat sayfasında yer alır.',s:['kat','oda']},
 {id:'vip',k:['vip','hizmetli','yardimci oda','yuksek tavan','tavan'],
  a:'Yardımcı (hizmetli) odalı VIP daireler ve kata özel geniş bahçeli flat seçenekleri vardır. Net tavan yüksekliği 3,20 ile 3,80 m arasındadır; yüksek tavanlı daireler zemin ve bahçe katlarında yer alır.',s:['tip']},
 {id:'social',k:['sosyal','tesis','havuz','yuzme','spor','fitness','hamam','sauna','buhar','spa','wellness','kres','market','kuafor','veteriner','cafe','kafe','amfi','masaj','pet'],
  a:'Sosyal alanlar yaklaşık 1.500 m²\'dir: 25 × 7,5 m yarı olimpik kapalı havuz, çocuk havuzu, hamam, sauna, buhar odası, fitness, masaj odası, market, kafe ve vitamin bar, kuaför, oto yıkama, kreş (250 m² ve 100 m² bahçe), veteriner ve hayvan oteli, çalışma odaları, amfi, seyir terası ve çocuk oyun alanı. Bazı alanlar yönetim planında özel işletmeye verilebilir.',s:['yasam','gal']},
 {id:'tech',k:['teknik','ozellik','donanim','malzeme','marka','miele','kale','seramik','isitma','yerden isit','klima','vrf','akilli','kilit','mutfak','banyo','ankastre','yalitim','asansor','jenerator','sprinkler','yangin','guvenlik','guvenli','interkom','plaka','guneş','gunes','enerji','sarj'],
  a:'Öne çıkan teknik özellikler: net 3,20–3,80 m tavan, Kale 120×280 seramik, Miele ankastre set, yerden ısıtma ve oda bazlı dijital termostat, VRF klima altyapısı, akıllı kilit, projenin tamamında sprinkler, deprem sensörlü acil durum asansörü, tam beslemeli jeneratör, 7/24 güvenlik ve plaka tanıma, çatı güneş panelleri ve elektrikli araç şarj istasyonları. Markalar teknik şartnameye göre "veya muadili" kapsamındadır.',s:['ozel','oda']},
 {id:'parking',k:['otopark','arac','park','garaj'],
  a:'Her daireye numaralı iki kapalı otopark tahsis edilir; tüm blokların asansörleri kapalı otoparka iner. Otopark girişlerinde plaka tanıma ve kontrollü bariyer bulunur. Açık otoparkta elektrikli araç şarj istasyonları vardır.',s:['ozel']},
 {id:'location',k:['konum','nerede','adres','yer','ulasim','uzak','yakin','mesafe','okul','universite','hastane','avm','bilkent','hacettepe','odtu','metro','havalimani','esenboga','ted','yol tarifi','harita'],
  a:'Violetta Lorien, Bilkent 3 – Beytepe yolu üzerinde, İhsan Doğramacı Bulvarı\'nın hemen yukarısındadır. Araçla yaklaşık: Bilkent Üniversitesi 2 dk, Hacettepe Beytepe Kampüsü 3 dk, hastaneler 4 dk, Eskişehir Yolu ve alışveriş noktaları 5 dk. Güncel süreler için harita uygulamasına bakınız.',s:['konum','map']},
 {id:'delivery',k:['teslim','ne zaman','tarih','ruhsat','insaat basla','bitis','hazir','sure'],
  a:'Ruhsatla birlikte inşaata başlanması ve 30 ayda teslim planlanıyor. Güncel takvim için satış ekibimizle görüşebilirsiniz.',s:['wa','tel']},
 {id:'structure',k:['deprem','betonarme','temel','radye','yapi sistemi','statik'],
  a:'Yapı betonarme karkas sistemdir; temel radye temeldir ve statik proje Afet Bölgeleri Yönetmeliği\'ne uygundur. Her blokta deprem sensörlü acil durum asansörü bulunur.',s:['ozel']},
 {id:'sustain',k:['surdurulebilir','gunes paneli','yagmur','kar suyu','aidat','enerji tasarruf','cevre'],
  a:'Çatılarda güneş panelleri ortak alan ve asansör enerjisine katkı sağlar; yağmur ve kar suyu toplanarak peyzaj sulamasında kullanılır. Dış cephede 10 cm taşyünü ısı yalıtımı vardır. Düşük aidat hedeflenmektedir.',s:['ozel']},
 {id:'interior',k:['ic mekan','ic tasarim','oda','salon','yatak odasi','giyinme','cocuk odasi','genc odasi','gorsel','foto','render','ornek daire'],
  a:'Örnek daire iç mimari görselleri sitedeki "Odalar" bölümünde: salon, mutfak, giriş ve hol, ebeveyn süiti, giyinme odası, çocuk ve genç odaları, banyo ve teras. Mobilya yerleşimi ve görseller temsilidir.',s:['oda','gal']},
 {id:'price',k:['fiyat','kac para','ucret','tl','kampanya','indirim','odeme','taksit','pesinat','vade','kredi','kapora','borsa','yatirim','deger','kira','kiralik','satilik'],
  a:'Fiyat, ödeme planı ve kampanya koşulları sitede yayımlanmıyor. Güncel ve size özel bilgi için satış danışmanlarımız yardımcı olur.',s:['wa','tel']},
 {id:'avail',k:['musait','mevcut','satista','dolu','kalan','bos','uygunluk','rezerve','hangi daire'],
  a:'Kat sayfalarında dairelerin tamamı "Müsait" görünür; güncel uygunluk ve rezervasyon için satış ofisimizi arayın veya WhatsApp\'tan yazın.',s:['wa','tel']},
 {id:'visit',k:['ziyaret','gorusme','randevu','gelmek','gormek','ornek daire','satis ofisi','ofis','iletisim','telefon','whatsapp','mail','eposta','ulas'],
  a:'Satış ofisi: Menekşe Yapı, Yukarı Öveçler Mah. 1235. Cad. 17/A Çankaya. Telefon 444 99 18, WhatsApp 0542 533 39 42, e-posta iletisim@menekseyapi.com.tr. Aşağıdaki düğmelerle hemen ulaşabilirsiniz.',s:['wa','tel','rand']}
];
const GREET=['merhaba','selam','iyi gunler','gunaydin','iyi aksamlar','hey','hello'];
function answer(raw){
  const q=norm(raw);
  if(!q)return null;
  if(GREET.some(g=>q===g||q.startsWith(g+' ')))return {a:GREETING,s:['kat','wa']};
  let best=null,score=0;
  for(const t of TOPICS){
    let sc=0;
    for(const k of t.k){const nk=norm(k);if(!nk)continue;
      const hit=nk.includes(' ')?q.includes(nk):q.split(' ').some(w=>w===nk||(nk.length>=4&&w.startsWith(nk)));
      if(hit)sc+=nk.length>=6?2:1;}
    if(sc>score){score=sc;best=t}
  }
  if(!best)return {a:FALLBACK,s:['wa','tel']};
  const d=best.dyn&&U.length?best.dyn(q):null;
  return {a:d?d+(best.id==='count'||best.id==='blocks'||best.id==='types'?'':''):best.a,s:best.s||[]};
}

/* ---------- UI ---------- */
const root=document.createElement('div');root.className='lsa';
root.innerHTML=`<button class="lsa-fab" aria-label="Spektif AI asistanını aç" aria-expanded="false"><img src="img/lorien-mark.png" alt="" width="30" height="30"><i class="lsa-dot"></i></button>
<section class="lsa-panel" hidden role="dialog" aria-label="Spektif AI, Violetta Lorien asistanı"><header class="lsa-head"><img class="lsa-logo" src="img/spektif-mark.svg" alt="Spektif" width="34" height="34"><div><b>Spektif AI</b><span>Violetta Lorien asistanı</span></div><button class="lsa-x" aria-label="Kapat">&times;</button></header>
<div class="lsa-list" aria-live="polite"></div><div class="lsa-chips"></div>
<form class="lsa-form"><input type="text" placeholder="Bir soru yazın…" aria-label="Sorunuz" autocomplete="off" maxlength="200"><button type="submit">Gönder</button></form>
<p class="lsa-fine">Spektif AI tarafından geliştirilmiştir. Yanıtlar yalnızca sitedeki bilgilerden gelir; fiyat ve güncel uygunluk için satış ekibimizle görüşün.</p></section>`;
document.body.appendChild(root);
const $=s=>root.querySelector(s),fab=$('.lsa-fab'),panel=$('.lsa-panel'),list=$('.lsa-list'),form=$('.lsa-form'),input=form.querySelector('input'),chips=$('.lsa-chips');
function actions(keys){
  const w=document.createElement('div');w.className='lsa-acts';
  keys.forEach(k=>{const a=ACT[k];if(!a)return;
    const el=document.createElement(a.href?'a':'button');el.className='lsa-act'+(a.solid?' solid':'');el.textContent=a.label;
    if(a.href){el.href=a.href;if(a.href.startsWith('http'))el.target='_blank',el.rel='noopener'}
    else el.addEventListener('click',()=>{panel.hidden=true;root.classList.remove('open');fab.setAttribute('aria-expanded','false');const t=document.querySelector(a.go);if(t)t.scrollIntoView({behavior:'smooth'})});
    w.appendChild(el)});return w}
function add(text,who,acts){
  const m=document.createElement('div');m.className='lsa-m '+who;
  const b=document.createElement('div');b.className='lsa-b';b.textContent=text;m.appendChild(b);
  if(acts&&acts.length)m.appendChild(actions(acts));
  list.appendChild(m);list.scrollTop=list.scrollHeight;return m}
function ask(text){
  add(text,'user');const r=answer(text);
  const typing=add('…','bot');
  setTimeout(()=>{typing.remove();add(r.a,'bot',r.s)},380);
}
let started=false;
function open(){panel.hidden=false;root.classList.add('open');fab.setAttribute('aria-expanded','true');
  if(!started){started=true;add(GREETING,'bot',['kat','wa']);}
  setTimeout(()=>input.focus({preventScroll:true}),50)}
function close(){panel.hidden=true;root.classList.remove('open');fab.setAttribute('aria-expanded','false')}
fab.addEventListener('click',()=>panel.hidden?open():close());
$('.lsa-x').addEventListener('click',close);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)close()});
form.addEventListener('submit',e=>{e.preventDefault();const v=input.value.trim();if(!v)return;input.value='';ask(v)});
CHIPS.forEach(c=>{const b=document.createElement('button');b.type='button';b.className='lsa-chip';b.textContent=c;b.addEventListener('click',()=>ask(c));chips.appendChild(b)});
})();

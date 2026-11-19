
(function(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const I={
 shield:'<path d="M12 3 5 6v5c0 4.4 2.9 8.2 7 10 4.1-1.8 7-5.6 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>',
 fire:'<path d="M12 3c1 3.5 5 5.2 5 10a5 5 0 0 1-10 0c0-2 1-3.2 2-4.2.2 1.4.9 2.2 1.7 2.7C10.2 9 10.5 5.5 12 3Z"/>',
 plate:'<rect x="3" y="7" width="18" height="10" rx="1.5"/><path d="M7 11h3M14 11h3"/>',
 heat:'<path d="M5 18c2-2 2-4 0-6s-2-4 0-6M12 18c2-2 2-4 0-6s-2-4 0-6M19 18c2-2 2-4 0-6s-2-4 0-6"/>',
 wind:'<path d="M3 9h11a3 3 0 1 0-3-3M3 15h15a3 3 0 1 1-3 3M3 12h8"/>',
 key:'<circle cx="8" cy="12" r="4"/><path d="M12 12h9M18 12v3M15 12v2"/>',
 door:'<path d="M6 21V4h12v17M3 21h18"/><circle cx="15" cy="13" r="1"/>',
 lift:'<rect x="5" y="3" width="14" height="18" rx="1"/><path d="m9 10 3-3 3 3M9 14l3 3 3-3"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
 drop:'<path d="M12 3c3.5 4.5 6 7.2 6 10.5a6 6 0 0 1-12 0C6 10.2 8.5 7.5 12 3Z"/>',
 bolt:'<path d="m13 2-8 12h6l-1 8 8-12h-6l1-8Z"/>',
 wall:'<path d="M3 6h18M3 12h18M3 18h18M8 6v6M16 12v6"/>',
 tile:'<rect x="3" y="3" width="18" height="18"/><path d="M12 3v18M3 12h18"/>',
 bath:'<path d="M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-3ZM7 12V6a2 2 0 0 1 4 0"/>',
 chef:'<path d="M7 20v-6a4 4 0 0 1-1-7.7A4 4 0 0 1 12 4a4 4 0 0 1 6 2.3 4 4 0 0 1-1 7.7V20H7Z"/>',
 ceil:'<path d="M12 4v16M8 8l4-4 4 4M8 16l4 4 4-4"/>',
 car:'<path d="M4 16v-3l2-5h12l2 5v3M4 16h16M7 19v-3M17 19v-3"/>'
};
const ic=n=>'<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">'+I[n]+'</svg>';
const G=[
 {t:'Mutfak & banyo',i:[['chef','Miele ankastre','Ocak, fırın, davlumbaz ve bulaşık makinesi'],['tile','Kale seramik 120×280','Zeminde ve banyo duvarlarında tavana kadar'],['plate','Sinter tezgâh','Mutfakta taş dokulu, dayanıklı yüzey'],['bath','Duravit · Geberit · Hansgrohe','Asma klozet, temperli cam duş'],['wall','Özel üretim dolaplar','Yavaşlatıcılı Häfele, Blum, Hettich aksesuar']]},
 {t:'Konfor',i:[['ceil','3,20–3,80 m tavan','Kata göre ferah net yükseklik'],['heat','Yerden ısıtma','Her odada dijital termostat, bireysel ısı sayacı'],['wind','VRF klima altyapısı','Salon ve yatak odasında tavan tipi'],['key','Akıllı kilit','İç mimar tasarımlı çelik daire kapısı'],['wall','Sessiz konfor','Daireler arası ses yalıtımı, sessiz borular']]},
 {t:'Güvenlik',i:[['shield','7/24 güvenlik','Kamera sistemi, kontrollü giriş'],['car','Plaka tanıma','Otopark girişlerinde kontrollü bariyer'],['door','Görüntülü interkom','Daireden sosyal tesis ve asansörlerle iletişim'],['fire','Sprinkler','Projenin tamamında; duman tahliyesi, acil anons'],['lift','Deprem sensörlü asansör','Her blokta acil durum asansörü, tam beslemeli jeneratör']]},
 {t:'Doğa & enerji',i:[['sun','Güneş enerjisi','Çatı panelleri ortak alan ve asansör enerjisine katkı'],['drop','Yağmur ve kar suyu','Toplanır, peyzaj sulamasında kullanılır'],['wall','10 cm taşyünü cephe','Üst düzey ısı yalıtımı'],['bolt','Elektrikli araç şarjı','Kapalı ve açık otoparkta şarj istasyonları'],['car','2 kapalı otopark','Her daireye numaralı iki yer']]}
];
const tabs=$('#atabs'),grid=$('#agrid');
if(tabs){
 const show=k=>{$$('.chip',tabs).forEach((c,j)=>c.classList.toggle('on',j===k));
  grid.innerHTML=G[k].i.map((r,j)=>'<div class="ai" style="animation-delay:'+(j*80)+'ms"><span class="aic">'+ic(r[0])+'</span><div><b>'+r[1]+'</b><p>'+r[2]+'</p></div></div>').join('')};
 G.forEach((g,k)=>{const c=document.createElement('button');c.className='chip';c.textContent=g.t;c.onclick=()=>show(k);tabs.appendChild(c)});
 show(0);
}
})();

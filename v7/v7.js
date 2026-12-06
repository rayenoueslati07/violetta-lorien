/* Violetta Lorien v7: catalogue cover, then the real render of the blocks.
   Floor bands come from bands.json (measured on the photo's own floor slabs, tools/floor_bands.py):
   every edge is one straight segment sitting on a real floor. */
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var $ = function (id) { return document.getElementById(id); };
  var el = function (n, a, t) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (t != null) e.textContent = t; return e; };
  var nf = function (v) { return v.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); };
  var WA = 'https://wa.me/905425333942?text=';

  document.body.classList.add('open');   // no cover: the site opens straight on the building

  /* a scripted invitation in a chat bubble, ten seconds after opening. Closed with the cross, it comes back a minute later
     wherever the visitor is on the page (owner, 2026-12-06); once a button in it is used it stays away. */
  (function () {
    var c = $('chat'); if (!c) return;
    var done = false; try { done = sessionStorage.getItem('v7chat') === 'done'; } catch (e) {}
    if (done) return;
    $('chatWa').href = WA + encodeURIComponent('Merhaba, Violetta Lorien hakkında bilgi almak istiyorum.');
    function open() {
      c.hidden = false; c.classList.add('typing');
      requestAnimationFrame(function () { requestAnimationFrame(function () { c.classList.add('in'); }); });
      setTimeout(function () { c.classList.remove('typing'); }, 1500);
    }
    function close(again) {
      c.classList.remove('in'); setTimeout(function () { c.hidden = true; if (again) document.body.appendChild(c); }, 350);   // out of the picture: from now on it sits at the corner of the window
      if (again) setTimeout(open, 60000); else try { sessionStorage.setItem('v7chat', 'done'); } catch (e) {}
    }
    c.addEventListener('click', function (e) { if (e.target.closest('.chat-x')) close(true); else if (e.target.closest('a')) close(false); });
    setTimeout(open, 10000);
  })();

  var FULL = '330 150 3250 1800';                       // the part of the 3800 x 2140 render that is shown
  var LABEL = { A: [1028, 330], B: [1785, 985], C: [3075, 585], D: [2190, 1880] };
  var svg = $('elev'), tip = $('tip'), stage = svg.parentNode;
  var floors = {}, order = {}, plans = {}, bands = {}, cur = null;
  var DOLL = { 19: 'img/doll19.webp', 10: 'img/doll10.webp?2', 12: 'img/doll12.webp?2', 11: 'img/doll11.webp?2' };     // photo-real showcase renders (representative), where one exists

  function floorName(f) { return f === 0 ? 'Zemin Kat' : f < 0 ? (-f) + '. Bahçe Katı' : f + '. Kat'; }
  var get = function (u) { return fetch(u).then(function (r) { return r.json(); }); };

  Promise.all([get('../data/units.json'), get('../data/catalog_plans.json'), get('bands.json?v=7')]).then(function (res) {
    res[1].forEach(function (p) { plans[p.page] = p; });
    bands = res[2].bands;
    res[0].forEach(function (u) { var k = u.block + '|' + u.floor; (floors[k] = floors[k] || []).push(u); });
    Object.keys(floors).forEach(function (k) {
      var b = k.split('|')[0], f = +k.split('|')[1];
      (order[b] = order[b] || []).push(f);
      floors[k].sort(function (a, c) { return a.code.localeCompare(c.code, 'tr', { numeric: true }); });
    });
    Object.keys(order).forEach(function (b) { order[b].sort(function (a, c) { return a - c; }); });
    draw();
  });

  function draw() {
    var big = window.innerWidth * (window.devicePixelRatio || 1) > 2100;
    svg.appendChild(el('image', { href: '../img/photo/lorien-' + (big ? '3800' : '2000') + '.webp', x: 0, y: 0, width: 3800, height: 2140, preserveAspectRatio: 'none' }));
    /* the same view at sunset and at night, laid over the day picture and faded in from the light switch */
    var sfx = (big ? '3800' : '2000') + '.webp', lay = {};
    ['sunset', 'night'].forEach(function (n) { lay[n] = el('image', { x: 0, y: 0, width: 3800, height: 2140, preserveAspectRatio: 'none', 'class': 'sky' }); svg.appendChild(lay[n]); });
    var lsw = $('light');
    if (lsw) lsw.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var m = b.getAttribute('data-l');
      if (lay[m] && !lay[m].getAttribute('href')) lay[m].setAttribute('href', '../img/photo/' + m + '-' + sfx + '?v=2');
      for (var k in lay) lay[k].classList.toggle('on', k === m);
      [].forEach.call(lsw.children, function (c) { c.setAttribute('aria-pressed', c === b); });
    });
    if (lsw) { var d0 = lsw.querySelector('[data-l="sunset"]'); if (d0) d0.click(); }   // the dusk picture is the default: it suits the bordeaux
    ['A', 'B', 'C', 'D'].forEach(function (b) {
      var g = el('g', { 'class': 'blk', 'data-b': b }), box = [1e9, 1e9, -1e9, -1e9];
      order[b].forEach(function (f) {
        var k = b + '|' + f, polys = bands[k]; if (!polys) return;
        var d = polys.map(function (p) {
          p.forEach(function (q) { box = [Math.min(box[0], q[0]), Math.min(box[1], q[1]), Math.max(box[2], q[0]), Math.max(box[3], q[1])]; });
          return 'M' + p.map(function (q) { return q.join(' '); }).join('L') + 'Z';
        }).join('');
        g.appendChild(el('path', { 'class': 'fl', d: d, tabindex: 0, role: 'button', 'data-k': k,
          'aria-label': b + ' Blok, ' + floorName(f) + ', ' + floors[k].length + ' konut' }));
      });
      g.box = box;
      var t = el('text', { 'class': 'bl', x: LABEL[b][0], y: LABEL[b][1] }, b); g.appendChild(t);
      svg.appendChild(g);
    });

    /* phone: one block at a time, zoomed so a single floor is easy to tap */
    var mq = window.matchMedia('(max-width:760px)'), tabs = $('tabs'), sel = null;   // phone opens on the whole picture; a block is zoomed once chosen
    function focusBlock(b) {
      sel = b;
      stage.parentNode.classList.toggle('all', !b);
      [].forEach.call(tabs.children, function (t) { t.setAttribute('aria-pressed', t.getAttribute('data-b') === b); });
      if (!mq.matches) {   // desktop: full width; trim only sky above the A label and the lowest trees, never a building
        var st = stage.getBoundingClientRect(), h = Math.min(2140, 3800 * st.height / st.width), y0 = Math.max(0, Math.min(250, 2140 - h));
        svg.setAttribute('preserveAspectRatio', 'xMidYMid slice'); svg.setAttribute('viewBox', '0 ' + y0.toFixed(0) + ' 3800 ' + h.toFixed(0)); return;
      }
      svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
      if (!b) { svg.setAttribute('viewBox', '0 0 3800 2140'); return; }
      var x = svg.querySelector('.blk[data-b="' + b + '"]').box, px = 90, top = 150, bot = 110;
      svg.setAttribute('viewBox', [x[0] - px, x[1] - top, x[2] - x[0] + px * 2, x[3] - x[1] + top + bot].join(' '));
    }
    tabs.addEventListener('click', function (e) { var b = e.target.getAttribute('data-b'); if (b) focusBlock(b === sel ? null : b); });
    window.addEventListener('resize', function () { focusBlock(sel); });
    focusBlock(sel);

    svg.addEventListener('pointermove', function (e) { var k = e.target.getAttribute && e.target.getAttribute('data-k'); k && e.pointerType !== 'touch' ? showTip(e.target, k) : hideTip(); });
    svg.addEventListener('pointerleave', hideTip);
    svg.addEventListener('focusin', function (e) { var k = e.target.getAttribute('data-k'); if (k) showTip(e.target, k); });
    svg.addEventListener('focusout', hideTip);
    svg.addEventListener('click', function (e) {
      if (mq.matches && !sel) { var g = e.target.closest && e.target.closest('.blk'); if (g) focusBlock(g.getAttribute('data-b')); return; }   // whole picture: a tap picks the block first
      var k = e.target.getAttribute('data-k'); if (k) show(k);
    });
    svg.addEventListener('keydown', function (e) { var k = e.target.getAttribute('data-k'); if (k && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); show(k); } });
  }

  function mix(us) {
    var c = {}; us.forEach(function (u) { c[u.rooms] = (c[u.rooms] || 0) + 1; });
    return Object.keys(c).sort().map(function (r) { return c[r] + ' × ' + r; }).join(', ');
  }
  function showTip(t, k) {
    var p = k.split('|'), r = t.getBoundingClientRect(), s = stage.getBoundingClientRect(), left = r.right - s.left > s.width - 240;
    tip.innerHTML = '<b>' + p[0] + ' Blok · ' + floorName(+p[1]) + '</b>' + mix(floors[k]);
    tip.className = 'tip' + (left ? ' left' : '');
    tip.style.left = ((left ? r.left : r.right) - s.left) + 'px'; tip.style.top = (r.top + r.height / 2 - s.top) + 'px';
    tip.hidden = false;
  }
  function hideTip() { tip.hidden = true; }

  /* residence view: the floor you touch pulls you into the building, then into the flat (zoom, flat, rooms) */
  var res = $('res'), selU = null, still = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  function dollOf(u) { return (u && u.plan && DOLL[u.plan]) || (u && u.rooms === '3+1' && DOLL[10]) || (u && u.rooms === '4+1' && DOLL[12]) || (u && u.rooms === '5+1' && DOLL[11]) || DOLL[19]; }
  function pickHome(u) {
    selU = u;
    [].forEach.call($('homes').children, function (c) { c.setAttribute('aria-pressed', c.u === u); });
    $('rType').textContent = u.rooms;
    var st = $('rStats'); st.textContent = '';
    [['Net', nf(u.net) + ' m²'], ['Brüt', nf(u.brut) + ' m²'], ['Cephe', u.aspect && u.aspect.length ? u.aspect.join(', ') : '']].forEach(function (r) {
      if (!r[1]) return; var d = document.createElement('div'), t = document.createElement('dt'), v = document.createElement('dd'); t.textContent = r[0]; v.textContent = r[1]; d.appendChild(t); d.appendChild(v); st.appendChild(d);
    });
    $('rTags').textContent = u.tags && u.tags.length ? u.tags.join(' · ') : '';
    $('rPlan').hidden = !(u.plan && plans[u.plan]);
    var im = $('resImg'), src = dollOf(u); if (im.getAttribute('src') !== src) im.src = src;
    var p = cur.split('|');
    $('pcta').href = WA + encodeURIComponent('Merhaba, Violetta Lorien ' + p[0] + ' Blok ' + floorName(+p[1]) + ' ' + u.rooms + ' (net ' + nf(u.net) + ' m²) için randevu almak istiyorum.');
  }
  function fill(k) {
    cur = k; var p = k.split('|'), b = p[0], f = +p[1], us = floors[k], fs = order[b], i = fs.indexOf(f);
    [].forEach.call(svg.querySelectorAll('.fl.on'), function (n) { n.classList.remove('on'); });
    svg.querySelector('[data-k="' + k + '"]').classList.add('on');
    $('pBlock').textContent = b + ' Blok · ' + us.length + ' konut';
    $('pFloor').textContent = floorName(f);
    $('up').disabled = i === fs.length - 1; $('down').disabled = i === 0;
    var h = $('homes'); h.textContent = '';
    us.forEach(function (u) {
      var c = document.createElement('button'); c.type = 'button'; c.u = u; c.textContent = u.rooms + ' · ' + Math.round(u.net) + ' m²';
      c.addEventListener('click', function () { pickHome(u); }); h.appendChild(c);
    });
    pickHome(us[0]);
  }
  function show(k) {
    hideTip();
    if (!res.hidden) return fill(k);
    var band = svg.querySelector('[data-k="' + k + '"]'), r = band.getBoundingClientRect(), s = stage.getBoundingClientRect();
    cur = k; band.classList.add('on');
    var enter = function () {
      fill(k); res.hidden = false; document.documentElement.classList.add('lock2');
      requestAnimationFrame(function () { requestAnimationFrame(function () { res.classList.add('in'); }); });
      setTimeout(function () { stage.classList.remove('dive'); }, 500);
    };
    if (still) return enter();
    svg.style.transformOrigin = ((r.left + r.width / 2 - s.left) / s.width * 100) + '% ' + ((r.top + r.height / 2 - s.top) / s.height * 100) + '%';
    stage.classList.add('dive'); setTimeout(enter, 720);
  }
  function hide() {
    res.classList.remove('in'); document.documentElement.classList.remove('lock2');
    setTimeout(function () { res.hidden = true; }, still ? 0 : 420);
    [].forEach.call(svg.querySelectorAll('.fl.on'), function (n) { n.classList.remove('on'); });
    var t = cur && svg.querySelector('[data-k="' + cur + '"]'); cur = null; if (t) t.focus({ preventScroll: true });
  }
  function move(d) { if (!cur) return; var p = cur.split('|'), fs = order[p[0]], i = fs.indexOf(+p[1]) + d; if (i >= 0 && i < fs.length) fill(p[0] + '|' + fs[i]); }
  function tour() {
    var fig = $('resDoll'); if (still) return window.v7room(0);
    fig.classList.add('into'); setTimeout(function () { window.v7room(0); setTimeout(function () { fig.classList.remove('into'); }, 400); }, 620);
  }
  $('close').addEventListener('click', hide); $('resBrand').addEventListener('click', hide);
  $('up').addEventListener('click', function () { move(1); }); $('down').addEventListener('click', function () { move(-1); });
  $('rTour').addEventListener('click', tour); $('resDoll').addEventListener('click', tour);
  $('rPlan').addEventListener('click', function () { if (selU) openPlan(selU); });

  /* plan */
  var plan = $('plan');
  function openPlan(u) { var p = plans[u.plan]; openPage(p.page, '../' + p.img, u.rooms + ' · Net ' + nf(u.net) + ' m²', u.rooms + ' daire planı'); }
  var plan3, plan2, is3, pg, live = null;
  var NAME = { doll: '3B görünüm', live: 'Döndürerek inceleyin', flat: '2B plan' }, modes, mode;
  function openPage(page, flat, title, alt) {
    pg = page; plan3 = 'img/plan3d/p' + page + '.webp'; plan2 = flat; $('planT').textContent = title; $('planImg').alt = alt;
    modes = DOLL[page] ? ['doll', 'live', 'flat'] : ['live', 'flat'];
    plan.hidden = false; setPlan(modes[0]);
  }
  window.v7plan = openPage;
  function stop() { if (live) { live.destroy(); live = null; } $('planLive').hidden = true; $('planHint').hidden = true; }
  function setPlan(m) {
    mode = m; is3 = m === 'live'; stop(); plan.classList.toggle('flat', m === 'flat'); plan.classList.toggle('doll', m === 'doll');
    $('planSw').textContent = NAME[modes[(modes.indexOf(m) + 1) % modes.length]];
    var im = $('planImg'); im.hidden = false; im.src = m === 'doll' ? DOLL[pg] : m === 'flat' ? plan2 : plan3;
    if (m !== 'live') return;
    var mine = pg;                                  // the picture stays until the live model is ready; it also stays if 3D cannot start
    import('./v7-3d.js?v=5').then(function (md) {
      if (plan.hidden || mode !== 'live' || mine !== pg) return;
      $('planLive').hidden = false; var v = live = md.mount($('planLive'), pg);
      return v.ready.then(function () { if (live === v) { im.hidden = true; $('planHint').hidden = false; } });
    }).catch(function () { stop(); im.hidden = false; });
  }
  function closePlan() { stop(); plan.hidden = true; }
  $('planSw').addEventListener('click', function () { setPlan(modes[(modes.indexOf(mode) + 1) % modes.length]); });
  $('planClose').addEventListener('click', closePlan);
  window.addEventListener('keydown', function (e) {
    if (!$('roomv').hidden) return;
    if (e.key === 'Escape') { if (!plan.hidden) closePlan(); else if (cur) hide(); }
    else if (cur && plan.hidden && e.key === 'ArrowUp') { e.preventDefault(); move(1); }
    else if (cur && plan.hidden && e.key === 'ArrowDown') { e.preventDefault(); move(-1); }
  });
})();

/* catalogue pages: distances, turning pages, daire tipleri, reveal, form */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var h = function (tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

  /* nearby places: name, road km from the catalogue, lat, lon (OpenStreetMap), label side */
  var HOME = [39.858183, 32.747637];
  var DIST = [
    ['Eğitim', [['Hacettepe Üniversitesi · Beytepe', '1,9', 39.8674482, 32.7353845, 'l'], ['Bilkent Üniversitesi', '2,0', 39.8704690, 32.7539193, 'l'], ['İDV Özel Bilkent Lisesi', '3,2', 39.870940, 32.764476, 'r']]],
    ['Alışveriş ve Yaşam', [['Ankuva AVM', '4,9', 39.883697, 32.756066, 'l'], ['Bilkent Center', '5,1', 39.883998, 32.758534, 'r'], ['Tepe Prime', '8,4', 39.909158, 32.755160, 't'], ['Kentpark AVM', '9,1', 39.909939, 32.776320, 'tl'], ['CEPA AVM', '9,5', 39.910546, 32.778342, 'r']]],
    ['Ulaşım', [['Tarım Bakanlığı Danıştay Metro', '9,7', 39.9057, 32.7480, 'b'], ['Bilkent Metro', '10,4', 39.906826, 32.763994, 'r'], ['Beytepe Metro', '10,9', 39.904485, 32.733058, 't']]],   // Tarım Bakanlığı station: placed between its two neighbours on the line
    ['Sağlık', [['Bilkent Şehir Hastanesi', '7,9', 39.897836, 32.760977, 'r']]],
    ['Kültür', [['Bilkent Konser Salonu', '4,0', 39.868924, 32.754968, 'br']]],
    ['Ana Bağlantılar', [['Şehit Mustafa Tayyarcan Cd.', '1,3'], ['İhsan Doğramacı Blv.', '1,7'], ['Bilkent Kavşağı Bağlantısı', '8,9']]]
  ];
  /* real street map (Leaflet + Esri dark tiles, tinted to the catalogue's bordo); loaded only when the page gets near it */
  var box = $('map'), pts = [], map = null, cur = -1;
  DIST.forEach(function (g) {
    var d = h('div'), ul = h('ul'); d.appendChild(h('h3', '', g[0]));
    g[1].forEach(function (r) {
      var li = h('li', '', r[0]), b = h('b', '', r[1]); b.appendChild(h('small', '', 'km')); li.appendChild(b); ul.appendChild(li);
      if (r.length < 4) return;
      var i = pts.length; pts.push({ li: li, name: r[0], km: r[1], ll: [r[2], r[3]] });
      li.classList.add('lk'); li.tabIndex = 0;
      li.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') act(i); }); li.addEventListener('focus', function () { act(i); });
      li.addEventListener('click', function () { act(i); box.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
    });
    d.appendChild(ul); $('dist').appendChild(d);
  });
  /* phone: pictures between the distance lists, so the page is not one long column of text */
  [[2, '../img/gal/03.webp', 'Violetta Lorien ve çevresi'], [5, '../img/gal/02.webp', 'Violetta Lorien, gece görünümü']].forEach(function (p) {
    var f = h('figure', 'mpic'), im = document.createElement('img'), at = $('dist').children[p[0]];
    im.src = p[1]; im.alt = p[2]; im.loading = 'lazy'; f.appendChild(im); if (at) $('dist').insertBefore(f, at);
  });
  function act(i) {
    cur = i;
    pts.forEach(function (p, k) {
      p.li.classList.toggle('on', k === i);
      if (!p.mk) return;
      var e = p.mk.getElement(); if (e) e.classList.toggle('on', k === i);
      p.line.setStyle(k === i ? { color: '#ffffff', weight: 2, opacity: .95 } : { color: '#d6b49e', weight: 1, opacity: .4 });
      if (k === i) { p.line.bringToFront(); p.mk.openTooltip(); } else p.mk.closeTooltip();
    });
  }
  function fail() {
    box.textContent = ''; var a = h('a', 'btn', 'Haritayı Google Haritalar\'da açın'); a.target = '_blank'; a.rel = 'noopener';
    a.href = 'https://www.google.com/maps/search/?api=1&query=' + HOME.join(','); box.appendChild(a); box.classList.add('failed');
  }
  function init() {
    var L = window.L; if (!L || map) return;
    try {
      map = L.map(box, { scrollWheelZoom: false, dragging: !L.Browser.mobile, zoomSnap: .25, attributionControl: true });
      var T = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/';
      L.tileLayer(T + 'World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', { maxZoom: 16, attribution: 'Harita © Esri' }).addTo(map);
      L.tileLayer(T + 'World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}', { maxZoom: 16 }).addTo(map);
      [2000, 4000, 6000].forEach(function (r) { L.circle(HOME, { radius: r, color: '#c9a892', weight: 1, opacity: .45, dashArray: '3 7', fill: false, interactive: false }).addTo(map); });
      pts.forEach(function (p, i) {
        p.line = L.polyline([HOME, p.ll], { color: '#d6b49e', weight: 1, opacity: .4, interactive: false }).addTo(map);
        p.mk = L.marker(p.ll, { icon: L.divIcon({ className: 'mk', iconSize: [14, 14], iconAnchor: [7, 7] }), title: p.name, keyboard: false }).addTo(map);
        p.mk.bindTooltip('<b>' + p.km + ' km</b>' + p.name, { direction: 'top', offset: [0, -10], className: 'mlab' });
        p.mk.on('mouseover click', function () { act(i); });
      });
      L.marker(HOME, { icon: L.divIcon({ className: 'mk-home', iconSize: [22, 22], iconAnchor: [11, 11] }), interactive: false, zIndexOffset: 500 }).addTo(map)
        .bindTooltip('VIOLETTA LORIEN', { permanent: true, direction: 'bottom', offset: [0, 14], className: 'mlab home' });
      var fit = function () { map.fitBounds(L.latLngBounds([HOME].concat(pts.map(function (p) { return p.ll; }))), { padding: [46, 46] }); };
      map.attributionControl.setPrefix(false); fit(); setTimeout(function () { map.invalidateSize(); fit(); }, 400);
    } catch (e) { fail(); }
  }
  function load() {
    var c = document.createElement('link'); c.rel = 'stylesheet'; c.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'; document.head.appendChild(c);
    var j = document.createElement('script'); j.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'; j.onload = init; j.onerror = fail; document.head.appendChild(j);
  }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { o.disconnect(); load(); } }, { rootMargin: '600px 0px' }).observe(box); else load();

  var NIGHT = [['giris-gece', 'Karşılama'], ['valet', 'Vale'], ['bahce-gece', 'Bahçe'], ['lounge', 'Lounge'], ['havuz', 'Yarı Olimpik Havuz'], ['sauna', 'Sauna'], ['fitness', 'Fitness'], ['peyzaj', 'Peyzaj']];
  var ROOMS = [
    ['giris', 'Giriş', 'Giriş nişi füme meşe paneller ve ince pirinç detaylarla çevreleniyor. Dijital kilit ve akıllı ev paneli kapının yanında yer alıyor. Taş konsol ise anahtar ve günlük eşyalar için bir yer sunuyor.'],
    ['mutfak', 'Mutfak', 'Mutfak, yaşam alanıyla aynı hacmi paylaşıyor. Taş kaplı ada yemek masasıyla aynı hat üzerinde birleşiyor; ocak ve aspiratör adaya entegre edildi. Füme meşe kulpsuz dolaplar ve aydınlatmalı cam vitrin, saklama alanını düzenli tutuyor.'],
    ['salon', 'Salon', 'Salon ve yemek alanı, iki cepheden gün ışığı alan tek bir hacimde yer alıyor. Mermer, doğal taş ve ahşap panellerden oluşan TV duvarı alanın odağını oluşturuyor. Tavandaki gizli aydınlatma, akşam saatlerinde dolaylı ve yumuşak bir ışık sağlıyor.'],
    ['hol', 'Hol', ''],
    ['banyo', 'Banyo', 'Banyoda büyük ebatlı açık tonlu mermer yüzeyler, koyu ahşap dolaplar ve mat siyah armatürler kullanıldı. Asma lavabo ünitesi, altındaki gizli aydınlatmayla zeminden ayrılıyor. Cam duş kabini ve gömme rezervuarlı asma klozet sade bir düzen oluşturuyor.'],
    ['oturma', 'Oturma Odası', 'Oturma odası, geniş boy penceresiyle gün boyu doğal ışık alıyor. Taş kaplı yükseltilmiş platformun üzerindeki L koltuk pencereye dönük konumlanıyor. TV duvarı ve asma ünite, depolamayı sade bir çizgide çözüyor.'],
    ['yatak', 'Yatak Odası', 'Ebeveyn yatak odası, büyük penceresiyle manzarayı içeri alıyor. Yatak başı duvarında dikey kumaş paneller, ayna şeritler ve gizli aydınlatma birlikte kullanıldı. Okuma lambaları ve prizler yatak başlığına entegre edildi.'],
    ['giyinme', 'Giyinme Odası', 'Yatak odasına bağlanan giyinme odası, ahşap kaplama dolaplar ve ışıklı cam kapaklı bölümlerden oluşuyor. Raflar, askı alanları ve çekmeceler farklı saklama ihtiyaçlarına göre ayrıldı. Ortadaki puf, alanın günlük kullanımını kolaylaştırıyor.'],
    ['ebanyo', 'Ebeveyn Banyosu', 'Ebeveyn banyosu, penceresi sayesinde gün ışığı alıyor. Taş tezgâhlı çift lavabo ünitesi ve iki yanından aydınlatılan aynalı dolap günlük kullanımı rahatlatıyor. Cam kapılı duş alanı, tepe duşu ve el duşuyla tamamlanıyor.'],
    ['genc', 'Genç Odası', 'Genç odasında dinlenme ve çalışma alanları pencerenin iki yanına yerleşiyor. Çalışma masası, cam kapaklı üst dolap ve açık raflar tek bir duvarda toplanıyor. Ahşap paneller ve kiremit tonlu yüzeyler odaya sıcak bir karakter katıyor.'],
    ['cocuk', 'Çocuk Odası', 'Çocuk odasında uyku, oyun ve çalışma alanları ayrı ayrı düşünüldü. Yatak duvarındaki arkadan aydınlatmalı dalga formu ve bulut dekoru odaya kendi karakterini veriyor. Karşı duvardaki kemerli nişler ve çalışma masası, saklama ve ders alanını bir arada topluyor.'],
    ['teras', 'Teras', 'Teras, sürme cam kapılarla iç mekâna açılıyor. Saçak altındaki oturma alanı gün içinde gölge sağlıyor, cam korkuluklar ise manzarayı kesintisiz bırakıyor. Boydan boya uzanan bambu saksılar alana yeşil bir sınır çiziyor.']
  ];
  function img(name, alt) { var i = new Image(); i.loading = 'lazy'; i.decoding = 'async'; i.src = '../img/c/' + name + '.webp'; i.alt = alt; return i; }
  function flip(sec, pages) {
    var track = h('div', 'track'), ctl = h('div', 'ctl'), prev = h('button', '', '‹'), next = h('button', '', '›'), n = h('span');
    prev.type = next.type = 'button'; prev.setAttribute('aria-label', 'Önceki sayfa'); next.setAttribute('aria-label', 'Sonraki sayfa');
    pages.forEach(function (p) { track.appendChild(p); });
    ctl.appendChild(prev); ctl.appendChild(n); ctl.appendChild(next); sec.appendChild(track); sec.appendChild(ctl);
    track.tabIndex = 0;
    function at() { return Math.round(track.scrollLeft / track.clientWidth); }
    function sync() { var i = at(); n.textContent = (i + 1) + ' / ' + pages.length; prev.disabled = i === 0; next.disabled = i === pages.length - 1; }
    function go(d) { track.scrollTo({ left: (at() + d) * track.clientWidth, behavior: 'smooth' }); }
    prev.addEventListener('click', function () { go(-1); }); next.addEventListener('click', function () { go(1); });
    track.addEventListener('scroll', sync, { passive: true });
    track.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } });
    sync();
  }
  flip($('gece'), NIGHT.map(function (p) { var f = h('figure', 'shot'); f.appendChild(img(p[0], p[1])); f.appendChild(h('figcaption', '', p[1])); return f; }));
  flip($('icmekan'), ROOMS.map(function (r) {
    var a = h('article', 'room'), d = h('div'); a.appendChild(img(r[0], 'Örnek daire: ' + r[1]));
    d.appendChild(h('h3', '', r[1])); if (r[2]) d.appendChild(h('p', '', r[2])); a.appendChild(d); return a;
  }));

  /* daire tipleri, counted from the unit list */
  Promise.all([fetch('../data/units.json').then(function (r) { return r.json(); }), fetch('../data/catalog_plans.json').then(function (r) { return r.json(); })]).then(function (res) {
    var us = res[0], pic = {}, t = {};
    res[1].forEach(function (p) { if (!pic[p.rooms] && !/Bah/.test(p.tip)) pic[p.rooms] = 'img/plan3d/p' + p.page + '.webp'; });
    us.forEach(function (u) { var x = t[u.rooms] = t[u.rooms] || { n: 0, lo: 1e9, hi: 0 }; var v = u.kn || u.net; x.n++; x.lo = Math.min(x.lo, v); x.hi = Math.max(x.hi, v); });   // closed net area, terraces and gardens left out
    var f = function (v) { return Math.round(v).toLocaleString('tr-TR'); }, pg2 = {}, flat = {};
    res[1].forEach(function (p) { if (!pg2[p.rooms] && !/Bah/.test(p.tip)) { pg2[p.rooms] = p.page; flat[p.rooms] = '../' + p.img; } });
    res[1].forEach(function (p) { if (p.page === 19) { pg2[p.rooms] = p.page; flat[p.rooms] = '../' + p.img; } });   // the 2+1 that has the showcase render
    /* arrows on the model: the showcase flat first, then every catalogue plan; a plan opens large when touched */
    (function () {
      var fig = document.querySelector('.p3d'), doll = $('doll'); if (!fig || !doll) return;
      var cap = fig.querySelector('figcaption'), cap0 = cap.textContent, i = 0;
      var list = res[1].slice().sort(function (x, y) { return x.rooms < y.rooms ? -1 : x.rooms > y.rooms ? 1 : x.page - y.page; });
      var sl = h('button', 'pslide'), im = document.createElement('img'), nav = h('div', 'pnav'), pv = h('button', '', '‹'), nx = h('button', '', '›'), n = h('span');
      sl.type = pv.type = nx.type = 'button'; sl.hidden = true; sl.appendChild(im);
      pv.setAttribute('aria-label', 'Önceki plan'); nx.setAttribute('aria-label', 'Sonraki plan');
      nav.appendChild(pv); nav.appendChild(n); nav.appendChild(nx);
      fig.insertBefore(sl, cap); fig.insertBefore(nav, cap);
      function name(p) { return p.rooms + ' · ' + p.tip; }
      function show(k) {
        i = (k + list.length + 1) % (list.length + 1); n.textContent = (i + 1) + ' / ' + (list.length + 1);
        doll.hidden = i > 0; sl.hidden = i === 0;
        if (!i) { cap.textContent = cap0; return; }
        var p = list[i - 1]; im.src = 'img/plan3d/p' + p.page + '.webp'; im.alt = name(p) + ' kat planı';
        cap.textContent = name(p) + ' · Brüt ' + f(p.brut) + ' m² · Büyütmek için dokunun';
      }
      pv.addEventListener('click', function () { show(i - 1); }); nx.addEventListener('click', function () { show(i + 1); });
      sl.addEventListener('click', function () { var p = list[i - 1]; if (p) window.v7plan(p.page, '../' + p.img, name(p), name(p) + ' kat planı'); });
      show(0);
    })();
    Object.keys(t).sort().forEach(function (k) {
      var d = h('button'); d.type = 'button';
      d.appendChild(h('b', '', k)); d.appendChild(h('span', '', t[k].n + ' konut'));
      d.appendChild(h('span', '', t[k].n > 1 ? f(t[k].lo) + ' / ' + f(t[k].hi) + ' m²' : f(t[k].lo) + ' m²'));
      if (pg2[k]) d.addEventListener('click', function () { window.v7plan(pg2[k], flat[k], k + ' örnek plan', k + ' örnek plan'); });
      else d.disabled = true;
      $('types').appendChild(d);
    });
  });

  /* the showcase flat: every room on the picture can be pointed at and opened (areas are the catalogue's, page 19) */
  var DR = [
    ['Salon', '31,60', 'salon', '936,179 1272,157 1372,687 1032,705'],
    ['Mutfak', '14,46', 'mutfak', '700,420 955,400 1008,838 720,845'],
    ['Ebeveyn Yatak Odası', '19,76', 'yatak', '113,205 280,200 284,360 412,357 422,722 408,787 195,800 180,740 108,738'],
    ['Yatak Odası', '11,15', 'genc', '452,440 678,437 692,705 682,778 460,792'],
    ['Ebeveyn Banyosu', '4,19', 'ebanyo', '287,172 512,165 514,282 287,290'],
    ['Banyo', '3,68', 'banyo', '518,165 745,158 747,265 520,270'],
    ['Giriş Holü', '5,65', 'giris', '812,185 933,180 952,398 700,402 700,425 455,430 425,355 690,350 752,340 812,335'],
    ['Balkon', '10,27', 'teras', '720,845 1010,838 1032,712 1372,694 1418,880 1412,912 716,952']
  ];
  (function () {
    var svg = $('dollsvg'), tip = $('dtip'), box = $('doll'), rv = $('roomv'), ns = 'http://www.w3.org/2000/svg', cur = 0, txt = {};
    ROOMS.forEach(function (r) { txt[r[0]] = r[2]; });
    function show(i) {
      cur = (i + DR.length) % DR.length; var r = DR[cur];
      $('rvImg').src = '../img/c/' + r[2] + '.webp'; $('rvImg').alt = 'Örnek daire: ' + r[0];
      $('rvK').textContent = '2+1 örnek daire · ' + r[1] + ' m²'; $('rvN').textContent = r[0]; $('rvP').textContent = txt[r[2]] || '';
      [].forEach.call($('rvNav').children, function (b, k) { b.classList.toggle('on', k === cur); });
      rv.hidden = false; document.documentElement.classList.add('lock');
      var im = $('rvImg'), bar = $('rvBar'); im.classList.remove('kb'); bar.classList.remove('run'); void im.offsetWidth; im.classList.add('kb');
      clearTimeout(timer); if (auto) { bar.classList.add('run'); timer = setTimeout(function () { show(cur + 1); }, 3000); }
    }
    var auto = false, timer = 0;
    window.v7room = function (i) { auto = true; show(i); };
    rv.addEventListener('pointerdown', function () { auto = false; clearTimeout(timer); $('rvBar').classList.remove('run'); });
    function close() { auto = false; clearTimeout(timer); rv.hidden = true; document.documentElement.classList.remove('lock'); }
    DR.forEach(function (r, i) {
      var p = document.createElementNS(ns, 'polygon'); p.setAttribute('points', r[3]); p.setAttribute('tabindex', '0'); p.setAttribute('role', 'button'); p.setAttribute('aria-label', r[0] + ', ' + r[1] + ' m²');
      var xs = r[3].split(/[ ,]/).map(Number), cx = 0, cy = 0, n = xs.length / 2; for (var k = 0; k < xs.length; k += 2) { cx += xs[k] / n; cy += xs[k + 1] / n; }
      var d = document.createElementNS(ns, 'circle'); d.setAttribute('cx', cx); d.setAttribute('cy', cy); d.setAttribute('r', 9); d.setAttribute('class', 'dot');
      function over(e) { tip.textContent = ''; tip.appendChild(h('b', '', r[0])); tip.appendChild(document.createTextNode(r[1] + ' m²')); tip.hidden = false; move(e); }
      function move(e) { var b = box.getBoundingClientRect(), x = (e.clientX || b.left + cx / 1500 * b.width) - b.left, y = (e.clientY || b.top + cy / 1006 * b.height) - b.top; tip.style.left = Math.max(70, Math.min(b.width - 70, x)) + 'px'; tip.style.top = (y - 16) + 'px'; }
      p.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') over(e); }); p.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') move(e); });
      p.addEventListener('pointerleave', function () { tip.hidden = true; }); p.addEventListener('focus', function () { over({}); }); p.addEventListener('blur', function () { tip.hidden = true; });
      p.addEventListener('click', function () { tip.hidden = true; show(i); }); p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(i); } });
      svg.appendChild(p); svg.appendChild(d);
      var b = h('button', '', r[0]); b.type = 'button'; b.addEventListener('click', function () { show(i); }); $('rvNav').appendChild(b);
    });
    $('rvClose').addEventListener('click', close); $('rvCta').addEventListener('click', close);
    window.addEventListener('keydown', function (e) { if (rv.hidden) return; auto = false; if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') show(cur + 1); else if (e.key === 'ArrowLeft') show(cur - 1); });
    var sx = null; rv.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    rv.addEventListener('touchend', function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1)); });
  })();

  /* reveal */
  var rv = document.querySelectorAll('.rv');
  if (!('IntersectionObserver' in window)) document.documentElement.classList.add('no-io');
  else { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' }); [].forEach.call(rv, function (n) { io.observe(n); }); }

  /* form: no server yet, the request opens WhatsApp with the text ready */
  $('form').addEventListener('submit', function (e) {
    e.preventDefault(); var f = e.target, v = function (n) { return f.elements[n].value.trim(); };
    var t = 'Merhaba, Violetta Lorien için randevu almak istiyorum.\nAd Soyad: ' + v('ad') + '\nTelefon: ' + v('tel') + (v('tip') ? '\nDaire tipi: ' + v('tip') : '') + (v('mesaj') ? '\nMesaj: ' + v('mesaj') : '');
    window.open('https://wa.me/905425333942?text=' + encodeURIComponent(t), '_blank', 'noopener');
  });
})();

/* the flat models move: they sway on their own, lean toward the mouse, and turn further when dragged with mouse or finger */
(function () {
  if (!window.requestAnimationFrame) return;
  function tilt(area, el, kx, ky) {
    if (!area || !el) return;
    var rx = 0, ry = 0, sc = 1, tx = 0, ty = 0, raf = 0, live = false, seen = false, moved = 0, sx = 0, sy = 0, down = false, bx = 0, by = 0;
    el.classList.add('tilt'); area.classList.add('tiltarea');
    function frame(now) {
      raf = 0; if (!seen) return;
      if (!live) { var t = now / 1000; tx = Math.sin(t * .8) * kx * .5; ty = Math.cos(t * .6) * ky * .45; }
      ry += (tx - ry) * .1; rx += (ty - rx) * .1; sc += ((live ? 1.06 : 1) - sc) * .1;
      el.style.transform = 'perspective(1100px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')';
      raf = requestAnimationFrame(frame);
    }
    function go() { if (!raf && seen) raf = requestAnimationFrame(frame); }
    function at(e) { var r = area.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - .5) * kx; ty = -((e.clientY - r.top) / r.height - .5) * ky; }
    function drag(e) { tx = Math.max(-38, Math.min(38, bx + (e.clientX - sx) * .22)); ty = Math.max(-24, Math.min(24, by - (e.clientY - sy) * .16)); }
    area.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { live = true; at(e); } });
    area.addEventListener('pointerdown', function (e) { down = true; moved = 0; sx = e.clientX; sy = e.clientY; bx = ry; by = rx; live = true; });
    area.addEventListener('pointermove', function (e) {
      if (down) { moved = Math.max(moved, Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy)); if (moved > 6) drag(e); return; }
      if (e.pointerType === 'mouse') { live = true; at(e); }
    });
    ['pointerleave', 'pointerup', 'pointercancel'].forEach(function (n) { area.addEventListener(n, function (e) { down = false; if (n === 'pointerleave' || e.pointerType !== 'mouse') live = false; }); });
    area.addEventListener('dragstart', function (e) { e.preventDefault(); });
    area.addEventListener('click', function (e) { if (moved > 12) { e.stopPropagation(); e.preventDefault(); } moved = 0; }, true);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { seen = en[0].isIntersecting; go(); }).observe(area); else { seen = true; go(); }
    setInterval(function () { var r = area.getBoundingClientRect(); var v = r.width > 0 && r.bottom > 0 && r.top < innerHeight; if (v !== seen) { seen = v; go(); } }, 600);
  }
  var $ = function (i) { return document.getElementById(i); };
  /* the flat view: real depth when WebGL is there, the leaning picture otherwise */
  var box = $('resDoll'), pic = $('resImg');
  function depthOf(src) { var m = /doll(\d+)\.webp/.exec(src || ''); return m ? 'depth/d' + m[1] + '.png?v=1' : ''; }
  import('./v7-depth.js?v=2').then(function (M) {
    var V = M.mount(box); window.v7depth = V;
    function sync() { var s = pic.getAttribute('src'); if (s && depthOf(s)) V.set(s, depthOf(s)).then(function () { box.classList.add('has3d'); }); }
    new MutationObserver(sync).observe(pic, { attributes: true, attributeFilter: ['src'] }); sync();
  }).catch(function () { tilt(box, pic, 30, 18); });
  tilt($('doll'), $('doll'), 18, 12);
})();

/* gallery: a picture opens large; arrows, keys and a tap outside the picture work */
(function () {
  var g = document.getElementById('galeri'), b = document.getElementById('lbox'), im = document.getElementById('lbImg'); if (!g || !b) return;
  var as = [], i = 0;
  function show(n) { i = (n + as.length) % as.length; im.src = as[i].getAttribute('href'); im.alt = as[i].querySelector('img').alt; }
  function close() { b.hidden = true; im.removeAttribute('src'); document.documentElement.style.overflow = ''; }
  g.addEventListener('click', function (e) { var a = e.target.closest('.gal a'); if (!a) return; e.preventDefault(); as = [].slice.call(a.parentNode.querySelectorAll('a')); show(as.indexOf(a)); b.hidden = false; document.documentElement.style.overflow = 'hidden'; });
  b.addEventListener('click', function (e) {
    if (e.target.closest('.lb-p')) show(i - 1); else if (e.target.closest('.lb-n')) show(i + 1); else if (e.target !== im) close();
  });
  document.addEventListener('keydown', function (e) { if (b.hidden) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); });
})();

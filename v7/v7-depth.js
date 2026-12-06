/* The luxury flat pictures in real depth: each picture is laid on a fine mesh that is pushed out by its depth map
   (depth/dN.png, R = depth, G = model mask; tools/depth_map.py). The model sways on its own, follows the mouse,
   and turns further when dragged with mouse or finger. A plain tap is left to the caller. */
import * as THREE from 'three';

var VS = [
  'uniform sampler2D dep; uniform float k; varying vec2 vUv;',
  'void main(){ vUv = uv; float d = texture2D(dep, uv).r; vec3 p = position; p.z += (d - .45) * k;',
  '  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }'
].join('\n');
var FS = [
  'uniform sampler2D map; uniform sampler2D dep; uniform float fade; varying vec2 vUv;',
  'void main(){ float m = texture2D(dep, vUv).g; if (m < .5) discard; vec4 c = texture2D(map, vUv);',
  '  gl_FragColor = vec4(c.rgb, smoothstep(.5, .85, m) * fade); }'
].join('\n');

export function mount(host, onTap) {
  var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, premultipliedAlpha: false });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;            // textures are shown as stored, no conversion
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  var cv = renderer.domElement; cv.className = 'depthcv'; host.appendChild(cv);
  var scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1.5, .1, 20), grp = new THREE.Group(); scene.add(grp);
  var uni = { map: { value: null }, dep: { value: null }, k: { value: .24 }, fade: { value: 0 } };
  var mat = new THREE.ShaderMaterial({ uniforms: uni, vertexShader: VS, fragmentShader: FS, transparent: true, side: THREE.DoubleSide });
  var mesh = null, asp = 1.5, loader = new THREE.TextureLoader(), cur = '';

  function tex(u) { return new Promise(function (ok, no) { loader.load(u, function (t) { t.colorSpace = THREE.NoColorSpace; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; ok(t); }, undefined, no); }); }
  function size() {
    var w = host.clientWidth, h = Math.round(w / asp), mh = innerHeight * (innerWidth <= 760 ? .46 : .76);
    if (h > mh) { h = Math.round(mh); }
    cv.style.height = h + 'px'; renderer.setSize(w, h, false); cv.style.width = '100%';
    cam.aspect = w / h; var fit = Math.max(1 / cam.aspect, 1 / asp) * 1.1;       // room for the turn
    cam.position.set(0, 0, fit / (2 * Math.tan(cam.fov * Math.PI / 360))); cam.updateProjectionMatrix();
  }
  function set(img, dep) {
    if (cur === img) return Promise.resolve(); cur = img;
    return Promise.all([tex(img), tex(dep)]).then(function (t) {
      if (cur !== img) return;
      asp = t[0].image.width / t[0].image.height;
      if (mesh) { grp.remove(mesh); mesh.geometry.dispose(); }
      if (uni.map.value) uni.map.value.dispose(); if (uni.dep.value) uni.dep.value.dispose();
      uni.map.value = t[0]; uni.dep.value = t[1]; uni.fade.value = 0;
      mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1 / asp, 360, Math.round(360 / asp)), mat); grp.add(mesh);
      size(); go();
    });
  }

  /* motion */
  var rx = 0, ry = 0, tx = 0, ty = 0, zoom = 1, tz = 1, live = false, down = false, moved = 0, sx = 0, sy = 0, bx = 0, by = 0, raf = 0, seen = false, dead = false;
  function frame(now) {
    raf = 0; if (dead || !seen || !mesh) return;
    if (!live) { var t = now / 1000; tx = Math.sin(t * .5) * .16; ty = .03 + Math.cos(t * .37) * .06; }
    ry += (tx - ry) * .07; rx += (ty - rx) * .07; zoom += (tz - zoom) * .08;
    grp.rotation.set(rx, ry, 0); grp.scale.setScalar(zoom);
    if (uni.fade.value < 1) uni.fade.value = Math.min(1, uni.fade.value + .04);
    renderer.render(scene, cam); raf = requestAnimationFrame(frame);
  }
  function go() { if (!raf && seen && !dead) raf = requestAnimationFrame(frame); }
  function at(e) { var r = cv.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - .5) * .42; ty = .03 + ((e.clientY - r.top) / r.height - .5) * .22; }
  function clamp(v, a) { return Math.max(-a, Math.min(a, v)); }
  cv.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { live = true; tz = 1.05; at(e); } });
  cv.addEventListener('pointerdown', function (e) { down = true; moved = 0; sx = e.clientX; sy = e.clientY; bx = ry; by = rx; live = true; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
  cv.addEventListener('pointermove', function (e) {
    if (down) {
      moved = Math.max(moved, Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy));
      if (moved > 6) { tx = clamp(bx + (e.clientX - sx) * .005, .36); ty = clamp(by + (e.clientY - sy) * .0035, .2); }
      return;
    }
    if (e.pointerType === 'mouse') { live = true; at(e); }
  });
  function up(e) { down = false; if (e.type !== 'pointerup' || e.pointerType !== 'mouse') { live = false; tz = 1; } }
  cv.addEventListener('click', function (e) { if (moved > 10) { e.stopPropagation(); e.preventDefault(); } moved = 0; }, true);
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', function (e) { if (!down) { live = false; tz = 1; } });
  var poll = setInterval(function () { var r = cv.getBoundingClientRect(); var v = r.width > 0 && r.bottom > 0 && r.top < innerHeight; if (v !== seen) { seen = v; if (v) size(); go(); } }, 400);
  addEventListener('resize', size);
  return {
    set: set,
    render: function () { if (mesh) { grp.rotation.set(rx, ry, 0); renderer.render(scene, cam); } },
    pose: function (x, y) { rx = ty = x; ry = tx = y; live = true; uni.fade.value = 1; },
    destroy: function () { dead = true; clearInterval(poll); removeEventListener('resize', size); renderer.dispose(); cv.remove(); }
  };
}

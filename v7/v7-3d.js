/* Live 3D plan: the catalogue plan as the floor, walls and furniture raised from it. Drag to turn, pinch or wheel to zoom. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

function boxes(list, W, H, k) {            // list of [x0,y0,x1,y1,h] in px -> sides geometry + tops geometry (tops carry plan uvs)
  var sp = [], sn = [], tp = [], tn = [], tu = [];
  function quad(P, N, a, b, c, d, n) { [a, b, c, a, c, d].forEach(function (v) { P.push(v[0], v[1], v[2]); N.push(n[0], n[1], n[2]); }); }
  list.forEach(function (r) {
    var x0 = r[0] * k, z0 = r[1] * k, x1 = r[2] * k, z1 = r[3] * k, h = r[4];
    quad(sp, sn, [x0, 0, z1], [x1, 0, z1], [x1, h, z1], [x0, h, z1], [0, 0, 1]);
    quad(sp, sn, [x1, 0, z0], [x0, 0, z0], [x0, h, z0], [x1, h, z0], [0, 0, -1]);
    quad(sp, sn, [x1, 0, z1], [x1, 0, z0], [x1, h, z0], [x1, h, z1], [1, 0, 0]);
    quad(sp, sn, [x0, 0, z0], [x0, 0, z1], [x0, h, z1], [x0, h, z0], [-1, 0, 0]);
    quad(tp, tn, [x0, h, z1], [x1, h, z1], [x1, h, z0], [x0, h, z0], [0, 1, 0]);
    [[r[0], r[3]], [r[2], r[3]], [r[2], r[1]], [r[0], r[3]], [r[2], r[1]], [r[0], r[1]]].forEach(function (p) { tu.push(p[0] / W, 1 - p[1] / H); });
  });
  var s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); s.setAttribute('normal', new THREE.Float32BufferAttribute(sn, 3));
  var t = new THREE.BufferGeometry(); t.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3)); t.setAttribute('normal', new THREE.Float32BufferAttribute(tn, 3)); t.setAttribute('uv', new THREE.Float32BufferAttribute(tu, 2));
  return [s, t];
}

export function mount(el, page) {
  var alive = true, raf = 0, renderer, controls, ro, dirty = true;
  var ready = Promise.all([fetch('plan3d/p' + page + '.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }), new THREE.TextureLoader().loadAsync('plan3d/p' + page + '.webp')]).then(function (res) {
    if (!alive) return;
    var J = res[0], tex = res[1], k = 1 / J.ppm, W = J.w, H = J.h; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; el.appendChild(renderer.domElement);
    var scene = new THREE.Scene(), g = new THREE.Group(); scene.add(g);
    var cx = (J.box[0] + J.box[2]) / 2 * k, cz = (J.box[1] + J.box[3]) / 2 * k, sx = (J.box[2] - J.box[0]) * k, sz = (J.box[3] - J.box[1]) * k, size = Math.max(sx, sz);
    g.position.set(-cx, 0, -cz);
    var fg = new THREE.BufferGeometry();
    fg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, H * k, W * k, 0, H * k, W * k, 0, 0, 0, 0, H * k, W * k, 0, 0, 0, 0, 0], 3));
    fg.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
    fg.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2));
    var planMat = new THREE.MeshStandardMaterial({ map: tex, roughness: .85, metalness: 0, transparent: true, alphaTest: .5 });
    var floor = new THREE.Mesh(fg, planMat); floor.receiveShadow = true; g.add(floor);
    var wh = 1.15, wb = boxes(J.walls.map(function (r) { return r.concat(wh); }), W, H, k);
    var ws = new THREE.Mesh(wb[0], new THREE.MeshStandardMaterial({ color: 0xe6ded5, roughness: .9 })); ws.castShadow = ws.receiveShadow = true; g.add(ws);
    var wt = new THREE.Mesh(wb[1], new THREE.MeshStandardMaterial({ color: 0x3a1524, roughness: .6 })); wt.castShadow = true; g.add(wt);
    var fl = []; J.furn.forEach(function (f) { for (var i = 1; i < f.length; i += 4) fl.push([f[i], f[i + 1], f[i + 2], f[i + 3], f[0] * k * 1.35]); });
    var fb = boxes(fl, W, H, k);
    var fs = new THREE.Mesh(fb[0], new THREE.MeshStandardMaterial({ color: 0xc9b6a2, roughness: .9 })); fs.castShadow = fs.receiveShadow = true; g.add(fs);
    var ft = new THREE.Mesh(fb[1], new THREE.MeshStandardMaterial({ map: tex, roughness: .85 })); ft.castShadow = ft.receiveShadow = true; g.add(ft);
    scene.add(new THREE.HemisphereLight(0xfff4ea, 0x8a6f66, 1.5));
    var sun = new THREE.DirectionalLight(0xffffff, 2.1); sun.position.set(-size * .5, size * 1.1, size * .45); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); var c = sun.shadow.camera; c.left = c.bottom = -size * .75; c.right = c.top = size * .75; c.near = .1; c.far = size * 4; sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; scene.add(sun);
    var cam = new THREE.PerspectiveCamera(32, 1, .1, 500);
    controls = new OrbitControls(cam, renderer.domElement); controls.enableDamping = true; controls.dampingFactor = .08; controls.maxPolarAngle = Math.PI * .37; controls.screenSpacePanning = false;
    controls.target.set(0, 0, 0); controls.addEventListener('change', function () { dirty = true; });
    function fit() {
      var w = el.clientWidth || 1, h = el.clientHeight || 1; renderer.setSize(w, h); cam.aspect = w / h;
      var diag = Math.hypot(sx, sz), d = Math.max(diag * .82, diag * .95 / cam.aspect) / (2 * Math.tan(cam.fov * Math.PI / 360));
      controls.minDistance = d * .25; controls.maxDistance = d * 1.8;
      if (!fit.d) { var az = -.38, po = .7; cam.position.set(d * Math.sin(po) * Math.sin(az), d * Math.cos(po), d * Math.sin(po) * Math.cos(az)); }
      else cam.position.sub(controls.target).multiplyScalar(d / fit.d).add(controls.target);   // keep the visitor's angle, refit the distance
      fit.d = d;
      cam.updateProjectionMatrix(); dirty = true;
    }
    fit(); ro = new ResizeObserver(fit); ro.observe(el);
    (function loop() { if (!alive) return; raf = requestAnimationFrame(loop); controls.update(); if (dirty) { dirty = false; renderer.render(scene, cam); } })();
    el.__render = function () { controls.update(); renderer.render(scene, cam); };
  });
  return { ready: ready, destroy: function () { alive = false; cancelAnimationFrame(raf); if (ro) ro.disconnect(); if (controls) controls.dispose(); if (renderer) { renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); } } };
}

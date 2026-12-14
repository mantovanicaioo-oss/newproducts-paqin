(function () {
  'use strict';
  window.__np = 1;

  var doc = document, root = doc.documentElement;
  var TAU = Math.PI * 2;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function $(s) { return doc.querySelector(s); }
  function $$(s) { return Array.prototype.slice.call(doc.querySelectorAll(s)); }

  /* =====================================================
     CONFIGURAÇÃO DA LOJA: edite só este bloco
     ===================================================== */
  var CONFIG = {
    price: '',         // ex.: 'R$ 199,90'
    oldPrice: '',      // ex.: 'R$ 299,90' (opcional)
    installments: '',  // ex.: 'ou 12x de R$ 19,99' (opcional)
    checkoutUrl: '',   // link da página de pagamento (opcional)
    whatsapp: ''       // ex.: '5511999999999' (usado se não houver checkoutUrl)
  };

  /* ---------- preço e links de compra ---------- */
  $$('[data-price]').forEach(function (el) { el.textContent = CONFIG.price || 'Consulte o valor'; });
  $$('[data-old-price]').forEach(function (el) { if (CONFIG.oldPrice) el.textContent = CONFIG.oldPrice; else el.hidden = true; });
  $$('[data-installments]').forEach(function (el) { if (CONFIG.installments) el.textContent = CONFIG.installments; else el.hidden = true; });
  var href = '#comprar', external = false;
  if (CONFIG.checkoutUrl) { href = CONFIG.checkoutUrl; external = true; }
  else if (CONFIG.whatsapp) {
    href = 'https://wa.me/' + CONFIG.whatsapp.replace(/\D/g, '') + '?text=' + encodeURIComponent('Olá! Quero comprar o Massageador da NewProducts.');
    external = true;
  }
  $$('[data-checkout]').forEach(function (a) {
    a.setAttribute('href', href);
    if (external) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
  });
  var yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- entrada suave dos textos ---------- */
  $$('.copy').forEach(function (c) {
    Array.prototype.forEach.call(c.querySelectorAll('.reveal'), function (el, i) { el.style.setProperty('--i', i); });
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.2 });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- barra de progresso, topo e barra de compra ---------- */
  var header = $('.top'), bar = $('#progress'), buybar = $('#buybar'), buySection = $('#comprar');
  var lastHeader = null, lastBuy = null, uiQueued = false;
  function uiTick() {
    uiQueued = false;
    var sy = window.pageYOffset || 0, vh = window.innerHeight;
    var max = Math.max(1, root.scrollHeight - vh);
    if (bar) bar.style.transform = 'scaleX(' + clamp(sy / max, 0, 1).toFixed(4) + ')';
    var solid = sy > 24;
    if (solid !== lastHeader) { header.classList.toggle('top--solid', solid); lastHeader = solid; }
    if (buybar && buySection) {
      var show = sy > vh * 0.7 && buySection.getBoundingClientRect().top > vh * 0.6;
      if (show !== lastBuy) { buybar.classList.toggle('show', show); lastBuy = show; }
    }
  }
  function queueUi() { if (!uiQueued) { uiQueued = true; requestAnimationFrame(uiTick); } }
  window.addEventListener('scroll', queueUi, { passive: true });
  window.addEventListener('resize', queueUi);
  uiTick();

  /* =====================================================
     CENA 3D
     ===================================================== */
  var canvas = $('#scene');
  if (!window.THREE || !window.NPModel || !canvas) { root.classList.add('no3d'); return; }
  var THREE = window.THREE;

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch (e) { root.classList.add('no3d'); return; }
  renderer.setClearColor(0x000000, 0);

  var FOV = 35, CAM_Z = 7;
  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 50);
  camera.position.set(0, 0, CAM_Z);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x20232a, 0.95));
  var key = new THREE.DirectionalLight(0xffffff, 1.35); key.position.set(3, 4, 5); scene.add(key);
  var rim = new THREE.DirectionalLight(0xff8a3d, 1.2); rim.position.set(-4, 1.5, -3); scene.add(rim);
  var fill = new THREE.PointLight(0x8aa4ff, 0.55, 22); fill.position.set(-3, -2, 4); scene.add(fill);

  var model = window.NPModel.build(THREE);
  var pivot = new THREE.Group();
  pivot.rotation.order = 'YXZ';
  pivot.add(model.group);
  scene.add(pivot);

  /* poses: fx/fy = posição na tela (fração da meia largura/altura), rotações em radianos */
  var POSES = {
    wide: [
      { fx: .23, fy: .00, rx: .32, ry: -.55, rz: .06, s: 1.00, sep: 0 },   // início
      { fx: -.23, fy: .00, rx: 1.00, ry: .25, rz: -.04, s: 1.18, sep: 0 }, // nódulos
      { fx: .23, fy: .02, rx: .25, ry: -.25, rz: .02, s: 1.00, sep: 1 },   // conforto
      { fx: -.22, fy: .00, rx: .08, ry: 1.05, rz: 0, s: 1.25, sep: 0 },    // botões
      { fx: 0, fy: .10, rx: .30, ry: -.40, rz: 0, s: 1.10, sep: 0 },       // explorar
      { fx: .23, fy: .00, rx: .30, ry: -.60, rz: .05, s: .95, sep: 0 }     // comprar
    ],
    stacked: [
      { fx: 0, fy: .30, rx: .32, ry: -.55, rz: .05, s: 1.00, sep: 0 },
      { fx: 0, fy: .30, rx: 1.00, ry: .25, rz: -.04, s: .98, sep: 0 },
      { fx: 0, fy: .30, rx: .25, ry: -.25, rz: .02, s: .90, sep: 1 },
      { fx: 0, fy: .30, rx: .08, ry: 1.05, rz: 0, s: 1.15, sep: 0 },
      { fx: 0, fy: .22, rx: .30, ry: -.40, rz: 0, s: 1.00, sep: 0 },
      { fx: 0, fy: .34, rx: .30, ry: -.60, rz: .05, s: .85, sep: 0 }
    ]
  };
  var KEYS = ['fx', 'fy', 'rx', 'ry', 'rz', 's', 'sep'];
  var EXPLORE = 4;
  var cur = {}, tgt = {};
  KEYS.forEach(function (k) { cur[k] = POSES.wide[0][k]; tgt[k] = cur[k]; });

  var mq = window.matchMedia('(max-width: 820px), (max-aspect-ratio: 1/1)');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var dpr = window.devicePixelRatio || 1;
  var pr = Math.min(dpr, mq.matches ? 1.5 : 1.75);
  var W = 0, H = 0, visW = 1, visH = 1, fit = 1, stacked = mq.matches;
  var panels = [], anchors = [];

  function measure() {
    var sy = window.pageYOffset || 0;
    anchors = panels.map(function (p) { var r = p.getBoundingClientRect(); return r.top + sy + r.height / 2; });
  }
  function layout() {
    var w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
    var st = mq.matches;
    if (w === W && h === H && st === stacked && anchors.length) return;
    W = w; H = h; stacked = st;
    renderer.setPixelRatio(pr);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    visH = 2 * CAM_Z * Math.tan(FOV * Math.PI / 360);
    visW = visH * camera.aspect;
    fit = stacked ? clamp(visW * 0.25, 0.3, 1.1) : clamp(visW * 0.1, 0.5, 1.1);
    measure();
  }
  panels = $$('.panel');
  layout();
  var rzTimer;
  window.addEventListener('resize', function () { clearTimeout(rzTimer); rzTimer = setTimeout(layout, 120); });
  window.addEventListener('load', function () { measure(); });
  if ('ResizeObserver' in window) new ResizeObserver(function () { measure(); }).observe(doc.body);

  function poseAt(cy) {
    var P = stacked ? POSES.stacked : POSES.wide, n = Math.min(anchors.length, P.length), i, k;
    if (n < 1) return;
    if (cy <= anchors[0]) { for (k = 0; k < KEYS.length; k++) tgt[KEYS[k]] = P[0][KEYS[k]]; return; }
    if (cy >= anchors[n - 1]) { for (k = 0; k < KEYS.length; k++) tgt[KEYS[k]] = P[n - 1][KEYS[k]]; return; }
    for (i = 0; i < n - 1; i++) {
      if (cy < anchors[i + 1]) {
        var t = (cy - anchors[i]) / (anchors[i + 1] - anchors[i]), e = t * t * (3 - 2 * t);
        for (k = 0; k < KEYS.length; k++) { var key = KEYS[k]; tgt[key] = P[i][key] + (P[i + 1][key] - P[i][key]) * e; }
        return;
      }
    }
  }

  /* ---------- arrastar para girar ---------- */
  var spin = 0, dragging = false, lastX = 0;
  var stage = $('#stage');
  if (stage) {
    var endDrag = function () { dragging = false; stage.classList.remove('grabbing'); };
    stage.addEventListener('pointerdown', function (e) {
      dragging = true; lastX = e.clientX; stage.classList.add('grabbing');
      try { stage.setPointerCapture(e.pointerId); } catch (err) { }
    });
    stage.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      spin += (e.clientX - lastX) * 0.012; lastX = e.clientX;
    });
    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);
    stage.addEventListener('lostpointercapture', endDrag);
  }

  /* inclinação leve acompanhando o mouse (só computador) */
  var px = 0, py = 0, mx = 0, my = 0;
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    px = e.clientX / window.innerWidth * 2 - 1; py = e.clientY / window.innerHeight * 2 - 1;
  }, { passive: true });

  /* ---------- laço de animação ---------- */
  var glow = $('#glow'), raf = 0, last = 0, started = false, slow = 0, frames = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    var dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (dt <= 0) return;

    // qualidade adaptativa: se estiver pesado, reduz a resolução
    frames++; if (dt > 0.03) slow++;
    if (frames >= 90) {
      if (slow > 40 && pr > 1) { pr = Math.max(1, pr - 0.25); renderer.setPixelRatio(pr); renderer.setSize(W, H, false); }
      frames = 0; slow = 0;
    }

    var cy = (window.pageYOffset || 0) + window.innerHeight * 0.5;
    poseAt(cy);
    var k = reduce ? 1 : 1 - Math.exp(-dt * 5.5), i;
    for (i = 0; i < KEYS.length; i++) cur[KEYS[i]] += (tgt[KEYS[i]] - cur[KEYS[i]]) * k;

    var exploring = anchors[EXPLORE] !== undefined && Math.abs(cy - anchors[EXPLORE]) < window.innerHeight * 0.55;
    if (exploring) { if (!dragging && !reduce) spin += dt * 0.35; }
    else { spin -= Math.round(spin / TAU) * TAU; spin *= Math.exp(-dt * 3); }

    var km = 1 - Math.exp(-dt * 4);
    mx += (px - mx) * km; my += (py - my) * km;
    var t = now * 0.001;
    var float = reduce ? 0 : Math.sin(t * 1.1) * 0.04;
    var wob = reduce ? 0 : Math.sin(t * 0.6) * 0.08;
    var sx = cur.fx * visW / 2, sy = cur.fy * visH / 2;

    pivot.position.set(sx, sy + float * fit, 0);
    pivot.rotation.set(cur.rx + my * 0.12, cur.ry + spin + wob + mx * 0.22, cur.rz);
    pivot.scale.setScalar(cur.s * fit);
    model.cushion.position.set(model.cushionBase.x + 0.5 * cur.sep, model.cushionBase.y - 0.2 * cur.sep, model.cushionBase.z + 0.6 * cur.sep);
    model.cushion.rotation.y = cur.sep * 0.35;

    if (glow) {
      var gx = W / 2 + cur.fx * W / 2, gy = H / 2 - cur.fy * H / 2;
      glow.style.transform = 'translate3d(' + gx.toFixed(1) + 'px,' + gy.toFixed(1) + 'px,0) translate(-50%,-50%)';
    }

    renderer.render(scene, camera);
    if (!started) { started = true; root.classList.add('ready'); }
  }
  function start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }
  doc.addEventListener('visibilitychange', function () { if (doc.hidden) stop(); else start(); });
  start();
})();
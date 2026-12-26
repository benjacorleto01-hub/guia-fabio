(function () {
  'use strict';
  var SUBS = window.SUBS || {};
  var CLIPS = window.CLIPS || {};
  var VIDEOS = window.VIDEOS || {};
  var soundOn = false;
  try { soundOn = localStorage.getItem('guia-sound') === '1'; } catch (e) {}

  // Si el navegador bloquea el arranque con sonido, arranca en silencio en vez de quedarse quieto.
  function tryPlay(v) {
    var p = v.play();
    if (p && p.catch) p.catch(function () {
      if (v.muted) return;
      v.muted = true;
      var q = v.play(); if (q && q.catch) q.catch(function () {});
    });
  }
  window.tryPlay = tryPlay;

  function fmt(sec) {
    sec = Math.floor(sec);
    var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
    return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0');
  }

  /* ---------- shared header (same on every page) ---------- */
  // Dos apartados separados. Para sumar un video a "Variado": crear su página y agregarla aquí y en variado.html.
  var SECTIONS = {
    fabio: [
      ['fabio.html', 'Inicio'],
      ['fundamentos.html', 'Fundamentos'],
      ['modelos.html', 'Modelos'],
      ['ejecucion.html', 'Gestión y mente'],
      ['patrones.html', 'Patrones (PDF)'],
      ['biblioteca.html', 'Biblioteca de clips'],
      ['checklist.html', 'Checklist'],
      ['ideas.html', 'Ideas']
    ],
    info: [
      ['info.html', 'Biblioteca de order flow'],
      ['ideas.html', 'Ideas']
    ],
    ict: [
      ['ictcrt.html', 'Resumen'],
      ['ict.html', 'Modelo ICT + order flow'],
      ['orderblocks.html', 'Order blocks'],
      ['crt.html', 'CRT + order flow'],
      ['ideas.html', 'Ideas']
    ],
    variado: [
      ['variado.html', 'Todos los videos'],
      ['orb.html', 'Rango de apertura'],
      ['gatillos.html', 'Gatillos de entrada'],
      ['gatillos2.html', 'Ejecuciones'],
      ['amt.html', 'Teoría de subasta'],
      ['ideas.html', 'Ideas']
    ]
  };
  var here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  if (here.indexOf('.') < 0) here += '.html'; // hosts that hide the extension
  var section = here === 'ideas.html' ? '' : Object.keys(SECTIONS).filter(function (k) { return SECTIONS[k].some(function (p) { return p[0] === here; }); })[0] || '';
  var PAGES = SECTIONS[section] || (here === 'ideas.html' ? [['index.html', 'Inicio'], ['ideas.html', 'Ideas']] : []);
  if (section) document.body.dataset.section = section;
  var top = document.querySelector('header.topbar');
  if (top) {
    top.innerHTML =
      '<a href="index.html" class="brand"><span class="dot"></span><span class="brand-t">Guía Order Flow</span></a>' +
      '<div class="switch" role="navigation" aria-label="Apartados">' +
        '<a href="fabio.html"' + (section === 'fabio' ? ' class="on"' : '') + '>Fabio<span class="long"> Valentini</span></a>' +
        '<a href="ictcrt.html"' + (section === 'ict' ? ' class="on"' : '') + '>ICT · CRT</a>' +
        '<a href="variado.html"' + (section === 'variado' ? ' class="on"' : '') + '>Variado</a>' +
        '<a href="info.html"' + (section === 'info' ? ' class="on"' : '') + '><span class="long">Más información</span><span class="short">+ Info</span></a>' +
      '</div>' +
      '<button class="menu-btn" aria-label="Abrir menú" aria-expanded="false">☰</button>' +
      '<nav>' + PAGES.map(function (p) { return '<a href="' + p[0] + '"' + (p[0] === here ? ' class="on" aria-current="page"' : '') + '>' + p[1] + '</a>'; }).join('') + '</nav>' +
      '<button id="soundBtn" class="sound" aria-pressed="false" title="Activar o quitar el sonido de los clips">🔇 Sonido</button>';
    var mb = top.querySelector('.menu-btn');
    if (!PAGES.length) mb.hidden = true;
    mb.addEventListener('click', function () {
      var open = top.classList.toggle('open');
      mb.setAttribute('aria-expanded', open);
    });
  }
  // page footer navigation: previous / next section
  var foot = document.querySelector('.page-nav');
  if (foot) {
    var i = PAGES.findIndex(function (p) { return p[0] === here; });
    var prev = PAGES[i - 1], next = PAGES[i + 1];
    foot.innerHTML = (prev ? '<a class="pn prev" href="' + prev[0] + '"><span>← Anterior</span><b>' + prev[1] + '</b></a>' : '<span></span>') +
      (next ? '<a class="pn next" href="' + next[0] + '"><span>Siguiente →</span><b>' + next[1] + '</b></a>' : '<span></span>');
  }

  var cc = document.getElementById('clipCount');
  if (cc) cc.dataset.count = Object.keys(CLIPS).length;

  /* ---------- reveal + SVG draw + counters ---------- */
  var revealObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      if (e.target.querySelectorAll) e.target.querySelectorAll('[data-count]').forEach(countUp);
      revealObs.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal, .draw').forEach(function (el) { revealObs.observe(el); });

  function countUp(el) {
    var target = +el.dataset.count, t0 = null;
    function tick(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / 1200);
      el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ---------- subtitles: overlay + a hidden native track for iPhone fullscreen ---------- */
  var vttCache = {};
  function vttUrl(id) {
    if (vttCache[id]) return vttCache[id];
    var cues = SUBS[id] || [];
    function ts(t) { var ms = Math.round((t % 1) * 1000); t = Math.floor(t); return String(Math.floor(t / 3600)).padStart(2, '0') + ':' + String(Math.floor(t % 3600 / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0') + '.' + String(ms).padStart(3, '0'); }
    var txt = 'WEBVTT\n\n' + cues.map(function (c, i) { return (i + 1) + '\n' + ts(c[0]) + ' --> ' + ts(c[1]) + '\n' + c[2] + '\n'; }).join('\n');
    vttCache[id] = URL.createObjectURL(new Blob([txt], { type: 'text/vtt' }));
    return vttCache[id];
  }

  function makeVideo(id, subline, isCurrent) {
    var el = document.createElement('video');
    el.src = 'media/' + id + '.mp4';
    el.poster = 'media/' + id + '_poster.jpg';
    el.controls = true; el.playsInline = true; el.preload = 'metadata';
    el.setAttribute('controlslist', 'nofullscreen nodownload noremoteplayback');
    el.disablePictureInPicture = true;
    el.muted = !soundOn;
    el.dataset.clip = id;
    if (SUBS[id]) {
      var tr = document.createElement('track');
      tr.kind = 'subtitles'; tr.srclang = 'es'; tr.label = 'Español'; tr.src = vttUrl(id);
      el.appendChild(tr);
      el.addEventListener('loadedmetadata', function () { if (el.textTracks[0]) el.textTracks[0].mode = 'hidden'; });
      // iPhone only has native fullscreen: show the native subtitles there
      el.addEventListener('webkitbeginfullscreen', function () { if (el.textTracks[0]) el.textTracks[0].mode = 'showing'; });
      el.addEventListener('webkitendfullscreen', function () { if (el.textTracks[0]) el.textTracks[0].mode = 'hidden'; });
    }
    el.addEventListener('webkitbeginfullscreen', function () { enterFull(); full.on = true; });
    el.addEventListener('webkitendfullscreen', leftFull);
    var cues = SUBS[id] || [];
    el.addEventListener('timeupdate', function () {
      if (isCurrent && !isCurrent(el)) return;
      var t = el.currentTime, txt = '';
      for (var i = 0; i < cues.length; i++) { if (t >= cues[i][0] && t < cues[i][1]) { txt = cues[i][2]; break; } }
      subline.textContent = txt;
      subline.classList.toggle('on', !!txt);
    });
    el.addEventListener('ended', function () { subline.classList.remove('on'); });
    el.addEventListener('dblclick', function (e) { e.preventDefault(); toggleFull(el.closest('.frame')); });
    return el;
  }

  /* ---------- fullscreen that keeps the subtitles (the whole frame goes fullscreen) ---------- */
  // Al agrandar, la página de atrás cambia de tamaño y los pasos se mueven: sin este
  // bloqueo el video se cambiaba por uno anterior. Se guarda dónde estabas y se vuelve ahí.
  var full = { on: false, until: 0, y: 0 };
  function isFull() { return !!(document.fullscreenElement || document.webkitFullscreenElement || document.querySelector('.pseudo-fs')); }
  function fullBusy() { return full.on || isFull() || Date.now() < full.until; }
  function enterFull() { if (!fullBusy()) full.y = window.scrollY; }
  function leftFull() {
    full.on = false;
    full.until = Date.now() + 900;
    var back = function () { window.scrollTo({ top: full.y, behavior: 'instant' }); };
    [60, 300, 700].forEach(function (ms) { setTimeout(back, ms); });
  }
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (type) {
    document.addEventListener(type, function () {
      if (document.fullscreenElement || document.webkitFullscreenElement) full.on = true;
      else if (full.on) leftFull();
    });
  });
  function toggleFull(frame) {
    if (!frame) return;
    var fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    if (fsEl) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    if (frame.classList.contains('pseudo-fs')) { frame.classList.remove('pseudo-fs'); document.body.classList.remove('no-scroll'); return; }
    enterFull();
    var req = frame.requestFullscreen || frame.webkitRequestFullscreen;
    if (req) {
      var done = false;
      var p = req.call(frame);
      if (p && p.then) p.then(function () { done = true; }, function () { done = true; pseudo(frame); });
      // some embedded browsers never answer the request: fall back to an in-page fullscreen
      setTimeout(function () { if (!done && !(document.fullscreenElement || document.webkitFullscreenElement)) pseudo(frame); }, 700);
    } else {
      var v = frame.querySelector('video');
      if (v && v.webkitEnterFullscreen) v.webkitEnterFullscreen(); // iPhone: native player with native subtitles
      else pseudo(frame);
    }
  }
  function pseudo(frame) { frame.classList.add('pseudo-fs'); document.body.classList.add('no-scroll'); }
  document.addEventListener('fullscreenchange', function () {
    if (document.fullscreenElement) { document.querySelectorAll('.pseudo-fs').forEach(function (f) { f.classList.remove('pseudo-fs'); }); document.body.classList.remove('no-scroll'); }
  });
  function addFsButton(frame) {
    if (frame.querySelector('.fs-btn')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'fs-btn'; b.title = 'Pantalla completa (con subtítulos)'; b.setAttribute('aria-label', 'Pantalla completa');
    b.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>';
    b.addEventListener('click', function (e) { e.stopPropagation(); toggleFull(frame); });
    frame.appendChild(b);
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var any = document.querySelectorAll('.pseudo-fs');
      if (!any.length) return;
      any.forEach(function (f) { f.classList.remove('pseudo-fs'); });
      document.body.classList.remove('no-scroll');
      e.stopImmediatePropagation(); // leave the clip open, only exit fullscreen
    }
  });

  /* ---------- annotated pins on screenshots: [x%, y%, text] ---------- */
  var PINS = window.PINS || {};
  Object.assign(PINS, {
    'p1_010100.jpg': [[76.5, 15, 'Zona marcada que hay que defender'], [73.9, 27.1, '124 contratos en una sola orden (más de 100 M de nocional)'], [73.9, 72, 'Barra verde de speed of tape en la misma vela']],
    'p2_002130.jpg': [[80, 24.5, 'Zona de absorción: los compradores no logran romper'], [61.5, 24, '165 contratos vendedores agresivos (lock-in)'], [69.6, 20.2, 'Stop: 42 ticks (−1.499 $) arriba de la zona'], [69.6, 58.4, 'Objetivo: 205 ticks (+7.318 $), R:R 4,88']],
    'p1_012530.jpg': [[40, 32.7, 'Zona del VAL marcada: aquí se da la batalla'], [66, 36.5, '60 y 65 contratos peleando el nivel'], [73, 28.7, 'Compra, R:R 2,60'], [73, 40.5, 'Stop: 67 ticks (−1.500 $)']],
    'p2_003330.jpg': [[62.9, 68.7, '255: la agresión compradora más fuerte'], [64, 47.2, '97 vendedores absorbidos'], [67.9, 52.5, 'Stop: 11 ticks (−1.500 $) debajo del área'], [67.9, 6, 'Objetivo: +7.363 $ (1:4,9 al tercer toque)']],
    'p1_005700.jpg': [[20, 88, 'Actividad casi nula: una ruptura aquí terminaba en stop'], [45.4, 88, 'Pico de speed of tape comprador: la subasta terminó'], [68.8, 39.6, 'Zona de agresión: el inicio del movimiento']],
    'p2_021230.jpg': [[46, 36.8, 'Techo del rango'], [78.4, 46, 'Deep Effort: aquí a los vendedores les cuesta poco mover el precio'], [74.6, 90, 'Zona de control comprador']],
    'p1_010900.jpg': [[28.7, 17.3, 'Máximo de la sesión cash: línea de no retorno'], [22.7, 68, 'Speed of tape fuerte en la vela de control'], [56, 41.4, 'Punto de batalla 1'], [67, 26.5, 'Punto de batalla 2']],
    'p3_004740.jpg': [[22, 31, 'Paso 1: perfil del swing'], [20, 45, 'POC alto del swing'], [8, 64, 'Delta positivo grande: aquí está la demanda'], [38, 69, 'Low volume node'], [73, 31, 'Paso 2: esperar la absorción'], [77, 67, 'Vendedores absorbidos al volver'], [82, 86, 'Absorción = mucho esfuerzo, sin resultado']],
    'i01_poster.jpg': [[54, 32, 'Perfil de volumen de cada vela, con su value area (líneas punteadas)'], [65, 67, 'Flip anterior: la vela aceptó arriba de su VA'], [72, 52, 'Zona del flip actual: limit en el VA, stop debajo'], [65, 22, 'Zona vendedora arriba: el techo'], [94, 63, 'SL 1.000 $ y TP 1.000 $: riesgo/beneficio 1:1']],
    'p2_010530.jpg': [[52, 48.6, '255: agresión compradora, el origen del movimiento'], [70.4, 51, 'Vendedores absorbidos en la zona'], [74, 30, 'Entrada larga'], [74, 54.1, 'Stop: 66 ticks (−1.501 $)']]
  });

  function buildFigure(file, alt) {
    var fig = document.createElement('div');
    fig.className = 'figure';
    var img = document.createElement('img');
    img.src = 'media/' + file; img.alt = alt || '';
    img.addEventListener('click', function () { openLightbox(img.src); });
    fig.appendChild(img);
    var pins = PINS[file];
    if (pins) {
      var timers = [];
      pins.forEach(function (p, i) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'pin' + (p[0] > 50 ? ' left' : '') + (p[1] > 75 ? ' up' : '');
        b.style.left = p[0] + '%'; b.style.top = p[1] + '%';
        b.style.setProperty('--i', i);
        b.innerHTML = '<span class="dot">' + (i + 1) + '</span><span class="tip">' + p[2] + '</span>';
        b.addEventListener('click', function (e) { e.stopPropagation(); fig.querySelectorAll('.pin').forEach(function (x) { x.classList.toggle('open', x === b && !b.classList.contains('open')); }); });
        fig.appendChild(b);
      });
      fig.startTour = function () {
        var list = fig.querySelectorAll('.pin');
        list.forEach(function (x, i) {
          timers.push(setTimeout(function () { list.forEach(function (y) { y.classList.remove('open'); }); x.classList.add('open'); }, 900 + i * 2300));
        });
        timers.push(setTimeout(function () { list.forEach(function (y) { y.classList.remove('open'); }); }, 900 + list.length * 2300));
      };
      fig.stopTour = function () { timers.forEach(clearTimeout); timers = []; };
    }
    return fig;
  }

  /* ---------- scrollytelling stages ---------- */
  // Teléfono: nada de panel fijo. Cada paso lleva su propio video o captura debajo del texto.
  var PHONE = window.matchMedia('(max-width:900px)').matches;
  function inlineSteps(sc) {
    sc.classList.add('phone');
    sc.querySelectorAll('.step').forEach(function (step) {
      var spec = step.dataset.media || '';
      var kind = spec.slice(0, 1), id = spec.slice(2);
      if (!id) return;
      var frame = document.createElement('div');
      frame.className = 'frame';
      frame.innerHTML = '<div class="media"></div><div class="subline"></div>';
      var el;
      if (kind === 'v') {
        el = makeVideo(id, frame.lastElementChild);
        el.preload = 'none';
        el.addEventListener('play', function () { document.querySelectorAll('video').forEach(function (v) { if (v !== el) v.pause(); }); });
        new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting && !fullBusy()) el.pause(); }); }).observe(frame);
      } else el = buildFigure(id, step.dataset.cap);
      el.classList.add('show');
      frame.firstElementChild.appendChild(el);
      if (kind === 'v') addFsButton(frame);
      step.appendChild(frame);
    });
  }

  document.querySelectorAll('.scrolly').forEach(function (sc) {
    if (PHONE) { inlineSteps(sc); return; }
    var steps = Array.prototype.slice.call(sc.querySelectorAll('.step'));
    if (!steps.length) return;
    var media = sc.querySelector('.media');
    var subline = sc.querySelector('.subline');
    var cap = sc.querySelector('.cap');
    var frame = sc.querySelector('.frame');
    addFsButton(frame);
    var current = null;
    var stage = sc.querySelector('.stage');
    var meter = document.createElement('div');
    meter.className = 'meter';
    meter.innerHTML = '<span class="m-label"></span><div class="m-dots">' + steps.map(function () { return '<i></i>'; }).join('') + '</div>';
    stage.insertBefore(meter, stage.firstChild);
    var dots = meter.querySelectorAll('i');
    dots.forEach(function (d, i) { d.addEventListener('click', function () { steps[i].scrollIntoView({ behavior: 'smooth', block: 'center' }); }); });

    function show(step) {
      if (current === step || (current && fullBusy())) return;
      current = step;
      var idx = steps.indexOf(step);
      steps.forEach(function (s) { s.classList.toggle('active', s === step); });
      step.classList.add('seen');
      dots.forEach(function (d, i) { d.classList.toggle('on', i <= idx); d.classList.toggle('now', i === idx); });
      meter.querySelector('.m-label').textContent = (idx + 1) + ' / ' + steps.length;
      var spec = step.dataset.media || '';
      var kind = spec.slice(0, 1), id = spec.slice(2);
      var el;
      if (kind === 'v') el = makeVideo(id, subline, function (v) { return media.lastElementChild === v; });
      else el = buildFigure(id, step.dataset.cap);
      subline.classList.remove('on');
      subline.textContent = '';
      var dir = (media.dataset.idx && +media.dataset.idx > idx) ? 'from-up' : 'from-down';
      media.dataset.idx = idx;
      Array.prototype.forEach.call(media.children, function (old) {
        if (old.pause) old.pause();
        if (old.stopTour) old.stopTour();
        old.classList.remove('show');
        old.classList.add(dir === 'from-down' ? 'out-up' : 'out-down');
        setTimeout(function () { old.remove(); }, 700);
      });
      el.classList.add(dir);
      media.appendChild(el);
      setTimeout(function () { el.classList.add('show'); if (el.startTour) el.startTour(); }, 30);
      if (kind === 'v') { tryPlay(el); }
      var c = CLIPS[id];
      var badge = kind === 'v' ? '<span class="badge">Clip · subtítulos ES</span>' : '<span class="badge img">Captura</span>';
      cap.innerHTML = badge + (step.dataset.cap || (c ? (VIDEOS[c[0]] || '') + ' · ' + fmt(c[1]) + ' · ' + c[3] : ''));
    }

    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) show(e.target); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(function (s) { obs.observe(s); revealObs.observe(s); });
    show(steps[0]);

    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = media.querySelector('video.show') || media.querySelector('video');
        if (!v || fullBusy()) return;
        if (e.isIntersecting) { tryPlay(v); }
        else v.pause();
      });
    }, { threshold: 0.05 }).observe(sc);
  });

  /* ---------- sound toggle (remembered) ---------- */
  var soundBtn = document.getElementById('soundBtn');
  function paintSound() { if (!soundBtn) return; soundBtn.setAttribute('aria-pressed', soundOn); soundBtn.innerHTML = (soundOn ? '🔊' : '🔇') + '<span> Sonido</span>'; }
  paintSound();
  if (soundBtn) soundBtn.addEventListener('click', function () {
    soundOn = !soundOn;
    try { localStorage.setItem('guia-sound', soundOn ? '1' : '0'); } catch (e) {}
    paintSound();
    document.querySelectorAll('video').forEach(function (v) { v.muted = !soundOn; });
  });

  /* ---------- lightbox for images ---------- */
  var lb = document.createElement('div');
  lb.id = 'lightbox'; lb.hidden = true;
  lb.innerHTML = '<img alt=""><button aria-label="Cerrar">✕</button>';
  document.body.appendChild(lb);
  function openLightbox(src) { lb.querySelector('img').src = src; lb.hidden = false; }
  lb.addEventListener('click', function () { lb.hidden = true; });
  document.querySelectorAll('img.zoom, .ex img, .pat img').forEach(function (im) { im.addEventListener('click', function () { openLightbox(im.src); }); });

  /* ---------- clip player modal: only the cut clips, never the full video ---------- */
  var modal = document.createElement('div');
  modal.id = 'player'; modal.hidden = true;
  modal.innerHTML = '<div class="pl-box"><p class="pl-cap"></p><div class="frame"><div class="media"></div><div class="subline"></div></div><button class="pl-close" aria-label="Cerrar">✕</button></div>';
  document.body.appendChild(modal);
  var mFrame = modal.querySelector('.frame'), mMedia = modal.querySelector('.media'), mSub = modal.querySelector('.subline');
  addFsButton(mFrame);
  function closeModal() { var v = mMedia.querySelector('video'); if (v) v.pause(); mMedia.innerHTML = ''; modal.hidden = true; }
  modal.querySelector('.pl-close').addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !document.fullscreenElement) { closeModal(); lb.hidden = true; } });
  function openClip(id, offset) {
    var c = CLIPS[id];
    mMedia.innerHTML = '';
    var v = makeVideo(id, mSub);
    v.classList.add('show');
    mMedia.appendChild(v);
    modal.querySelector('.pl-cap').textContent = (c ? (VIDEOS[c[0]] || c[0]) + ' · ' + fmt(c[1]) + ' · ' + c[3] : id) + ' — clip con subtítulos en español';
    modal.hidden = false;
    document.querySelectorAll('video').forEach(function (x) { if (x !== v) x.pause(); });
    [].forEach(function (x) { x.pause(); });
    function go() { if (offset) v.currentTime = offset; tryPlay(v); }
    if (v.readyState >= 1) go(); else v.addEventListener('loadedmetadata', go, { once: true });
  }
  window.openClip = openClip;

  // Timestamps: if a clip covers that minute, it plays the clip; otherwise it is only a reference label.
  var LEGACY = { '1': 'p1', '2': 'p2' };
  document.querySelectorAll('.ts[data-t]').forEach(function (a) {
    var vid = LEGACY[a.dataset.v] || a.dataset.v, t = +a.dataset.t, hit = null;
    Object.keys(CLIPS).forEach(function (id) { var c = CLIPS[id]; if (!hit && c[0] === vid && t >= c[1] - 3 && t <= c[2]) hit = id; });
    var label = (VIDEOS[vid] || vid).split(' · ')[0];
    if (hit) {
      a.href = 'javascript:void(0)';
      a.title = 'Ver el clip de este momento (' + label + ')';
      a.classList.add('has-clip');
      a.addEventListener('click', function () { openClip(hit, Math.max(0, t - CLIPS[hit][1])); });
    } else {
      a.removeAttribute('href');
      a.classList.add('ref');
      a.title = 'Minuto de referencia en ' + label + ' (no hay clip de este momento)';
    }
  });
  document.querySelectorAll('[data-clip-open]').forEach(function (b) {
    b.addEventListener('click', function () { openClip(b.dataset.clipOpen, 0); });
  });

  /* ---------- library: build the clip grid from the registry ---------- */
  var lib = document.getElementById('clipLibrary');
  if (lib) {
    var groups = {};
    Object.keys(CLIPS).forEach(function (id) { var c = CLIPS[id]; (groups[c[0]] = groups[c[0]] || []).push(id); });
    var filter = document.getElementById('clipFilter');
    lib.innerHTML = Object.keys(VIDEOS).filter(function (v) { return groups[v]; }).map(function (v) {
      return '<section class="lib-group" data-v="' + v + '"><h3>' + VIDEOS[v] + ' <span>' + groups[v].length + ' clips</span></h3><div class="lib-grid">' +
        groups[v].sort(function (a, b) { return CLIPS[a][1] - CLIPS[b][1]; }).map(function (id) {
          var c = CLIPS[id];
          return '<button class="lib-card" data-clip-open="' + id + '" data-q="' + (c[3] + ' ' + VIDEOS[v]).toLowerCase() + '"><img src="media/' + id + '_poster.jpg" alt="" loading="lazy"><span class="lib-play">▶</span><span class="lib-meta"><b>' + c[3] + '</b><em>' + fmt(c[1]) + ' – ' + fmt(c[2]) + '</em></span></button>';
        }).join('') + '</div></section>';
    }).join('');
    lib.querySelectorAll('[data-clip-open]').forEach(function (b) { b.addEventListener('click', function () { openClip(b.dataset.clipOpen, 0); }); });
    if (filter) filter.addEventListener('input', function () {
      var q = filter.value.trim().toLowerCase();
      lib.querySelectorAll('.lib-card').forEach(function (c) { c.hidden = q && c.dataset.q.indexOf(q) < 0; });
      lib.querySelectorAll('.lib-group').forEach(function (g) { g.hidden = !g.querySelector('.lib-card:not([hidden])'); });
    });
  }

  /* ---------- headings: words rise one by one ---------- */
  document.querySelectorAll('.model-head h2, .wrap > h2, .page-hero h1').forEach(function (h) {
    if (h.dataset.split || h.querySelector('*')) return;
    h.dataset.split = 1;
    var words = h.textContent.trim().split(/\s+/);
    h.innerHTML = words.map(function (w, i) { return '<span class="w" style="--k:' + i + '"><span>' + w + '</span></span>'; }).join(' ');
    h.classList.add('split');
    revealObs.observe(h);
  });

  /* ---------- page progress + parallax on the big numbers ---------- */
  var bar = document.getElementById('progress');
  var bigs = Array.prototype.slice.call(document.querySelectorAll('.big-n'));
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var h = document.documentElement.scrollHeight - innerHeight;
      if (bar) bar.style.transform = 'scaleX(' + (h > 0 ? scrollY / h : 0) + ')';
      bigs.forEach(function (b) {
        var r = b.getBoundingClientRect();
        if (r.bottom < -200 || r.top > innerHeight + 200) return;
        var k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        b.style.transform = 'translateY(' + (k * -60).toFixed(1) + 'px) rotate(' + (k * -4).toFixed(2) + 'deg)';
      });
      // section sub-nav highlight
      if (subnavLinks.length) {
        var cur = null;
        subnavLinks.forEach(function (l) { var t = document.getElementById(l.hash.slice(1)); if (t && t.getBoundingClientRect().top < innerHeight * 0.35) cur = l; });
        subnavLinks.forEach(function (l) { l.classList.toggle('on', l === cur); });
      }
      ticking = false;
    });
  }
  var subnavLinks = Array.prototype.slice.call(document.querySelectorAll('.subnav a[href^="#"]'));
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- hero: order-flow bubbles floating up ---------- */
  var hero = document.querySelector('.hero, .page-hero');
  if (hero) {
    var field = document.createElement('div');
    field.className = 'bubbles';
    for (var k = 0; k < (hero.classList.contains('hero') ? 18 : 9); k++) {
      var s = document.createElement('span');
      var size = 14 + Math.random() * 46;
      s.className = Math.random() < 0.55 ? 'bg' : 'bp';
      s.style.cssText = 'left:' + (Math.random() * 100) + '%;width:' + size + 'px;height:' + size + 'px;animation-duration:' + (9 + Math.random() * 12) + 's;animation-delay:-' + (Math.random() * 20) + 's';
      s.textContent = Math.round(60 + Math.random() * 240);
      field.appendChild(s);
    }
    hero.insertBefore(field, hero.firstChild);
  }

  /* ---------- cards: tilt on hover ---------- */
  document.querySelectorAll('.ex, .card').forEach(function (c) {
    c.addEventListener('mousemove', function (e) {
      var r = c.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      c.style.transform = 'perspective(900px) rotateY(' + (x * 6) + 'deg) rotateX(' + (-y * 6) + 'deg) translateY(-4px)';
    });
    c.addEventListener('mouseleave', function () { c.style.transform = ''; });
  });

  /* ---------- checklist ---------- */
  var boxes = document.querySelectorAll('.check input[type=checkbox]');
  if (boxes.length) {
    var KEY = 'fabio-checklist-v2';
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
    var countEl = document.getElementById('checkCount');
    var update = function () {
      var n = 0, state = {};
      boxes.forEach(function (b, i) { if (b.checked) { n++; state[i] = 1; } });
      if (countEl) countEl.textContent = n + ' / ' + boxes.length;
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    };
    boxes.forEach(function (b, i) { b.checked = !!saved[i]; b.addEventListener('change', update); });
    var reset = document.getElementById('checkReset');
    if (reset) reset.addEventListener('click', function () { boxes.forEach(function (b) { b.checked = false; }); update(); });
    update();
  }
})();

/* ---------- botón grande de reproducir sobre cada video parado ---------- */
(function () {
  function mark(e) {
    var v = e.target, f = v.tagName === 'VIDEO' && v.closest('.frame');
    if (f && v.classList.contains('show')) f.classList.toggle('playing', e.type === 'playing');
  }
  ['playing', 'pause', 'ended'].forEach(function (t) { document.addEventListener(t, mark, true); });
  function add() {
    document.querySelectorAll('.frame').forEach(function (f) {
      if (f.querySelector('.big-play') || !f.querySelector('video')) return;
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'big-play'; b.setAttribute('aria-label', 'Reproducir video'); b.textContent = '▶';
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var v = f.querySelector('video.show') || f.querySelector('video');
        if (v) window.tryPlay(v);
      });
      f.appendChild(b);
    });
    // el botón solo se ve cuando lo que está en pantalla es un video
    document.querySelectorAll('.frame').forEach(function (f) {
      var v = f.querySelector('.media > .show') || f.querySelector('.media > :last-child');
      var b = f.querySelector('.big-play');
      if (b) b.hidden = !v || v.tagName !== 'VIDEO';
      if (v && v.tagName === 'VIDEO') f.classList.toggle('playing', !v.paused);
    });
  }
  add(); setInterval(add, 600);
})();

/* ---------- cambio de página en 3D con una frase ----------
   Va aquí (y no en fx.js) para tapar la página nueva desde el primer momento. */
(function () {
  var FRASES = [
    'No risk, no money.',
    'Protege tu capital primero.',
    'La paciencia también es una posición.',
    'Sin confirmación no hay trade.',
    'Planifica el trade. Opera el plan.',
    'Un stop pequeño hoy te deja operar mañana.',
    'No persigas el precio: espéralo.',
    'Disciplina antes que dinero.',
    'El mercado paga a quien sabe esperar.',
    'Perder poco también es ganar.',
    'Opera lo que ves, no lo que quieres.',
    'El volumen habla. Escúchalo.'
  ];
  var css = document.createElement('style');
  css.textContent = '#warp{position:fixed;inset:0;z-index:290;display:none;place-items:center;perspective:1100px;cursor:pointer}' +
    '#warp.in,#warp.hold,#warp.out{display:grid}' +
    '#warp i{position:absolute;top:0;bottom:0;width:20.2%;backface-visibility:hidden;background:linear-gradient(180deg,#1b0f3d,#07060d 55%,#08231f);border-left:1px solid rgba(255,255,255,.16)}' +
    '#warp i:nth-of-type(1){left:0}#warp i:nth-of-type(2){left:20%}#warp i:nth-of-type(3){left:40%}#warp i:nth-of-type(4){left:60%}#warp i:nth-of-type(5){left:80%}' +
    '#warp.in i{animation:flipIn .45s cubic-bezier(.3,.7,.2,1) both;animation-delay:calc(var(--n)*55ms)}' +
    '#warp.out i{animation:flipOut .5s cubic-bezier(.7,0,.3,1) both;animation-delay:calc(var(--n)*55ms)}' +
    '@keyframes flipIn{from{transform:rotateY(-92deg) translateZ(300px);opacity:0}to{transform:none;opacity:1}}' +
    '@keyframes flipOut{from{transform:none;opacity:1}to{transform:rotateY(92deg) translateZ(300px);opacity:0}}' +
    '#warp .mid{position:relative;text-align:center;padding:0 24px;transform-style:preserve-3d}' +
    '#warp.in .mid{animation:midIn .55s .12s cubic-bezier(.2,.8,.2,1) both}' +
    '#warp.out .mid{animation:midOut .4s ease-in both}' +
    '@keyframes midIn{from{opacity:0;transform:translateZ(-700px) rotateX(50deg)}to{opacity:1;transform:none}}' +
    '@keyframes midOut{to{opacity:0;transform:translateZ(500px)}}' +
    '#warp .cube{width:84px;height:84px;margin:0 auto 54px;position:relative;transform-style:preserve-3d;animation:spin 2.2s linear infinite}' +
    '#warp .cube b{backface-visibility:hidden;position:absolute;inset:0;border:2px solid rgba(255,255,255,.75);border-radius:12px;display:grid;place-items:center;font-size:34px;font-weight:900;color:#fff}' +
    '#warp .cube b:nth-child(1){transform:translateZ(42px);background:rgba(46,230,160,.55)}' +
    '#warp .cube b:nth-child(2){transform:rotateY(180deg) translateZ(42px);background:rgba(255,46,126,.55)}' +
    '#warp .cube b:nth-child(3){transform:rotateY(90deg) translateZ(42px);background:rgba(139,61,255,.55)}' +
    '#warp .cube b:nth-child(4){transform:rotateY(-90deg) translateZ(42px);background:rgba(41,182,255,.55)}' +
    '#warp .cube b:nth-child(5){transform:rotateX(90deg) translateZ(42px);background:rgba(255,212,59,.55)}' +
    '#warp .cube b:nth-child(6){transform:rotateX(-90deg) translateZ(42px);background:rgba(255,255,255,.2)}' +
    '@keyframes spin{from{transform:rotateX(-24deg) rotateY(0)}to{transform:rotateX(-24deg) rotateY(360deg)}}' +
    '#warp p{margin:0 auto;max-width:720px;font-size:clamp(24px,4.6vw,50px);line-height:1.15;font-weight:900;letter-spacing:-.02em;color:#fff;text-shadow:0 1px 0 #8b3dff,0 2px 0 #7a32e6,0 3px 0 #6a2bd0,0 4px 0 #5a24b8,0 14px 30px rgba(0,0,0,.8)}' +
    '#warp small{display:block;margin-top:18px;letter-spacing:.3em;font-size:11px;font-weight:800;color:#7ff0c5}';
  document.head.appendChild(css);
  var w = document.createElement('div');
  w.id = 'warp';
  w.innerHTML = [0, 1, 2, 3, 4].map(function (n) { return '<i style="--n:' + n + '"></i>'; }).join('') +
    '<div class="mid"><div class="cube"><b>▲</b><b>▼</b><b>$</b><b>Δ</b><b></b><b></b></div><p></p><small>TTS COMMUNITY</small></div>';
  document.body.appendChild(w);
  var say = w.querySelector('p'), leaving = null, timer = 0;
  function out() {
    clearTimeout(timer);
    w.className = 'out';
    timer = setTimeout(function () { w.className = ''; }, 800);
  }
  var phrase = null;
  try { phrase = sessionStorage.getItem('warp'); sessionStorage.removeItem('warp'); } catch (e) {}
  // si la página estrena su introducción, la frase sale dentro de ella
  var intro = document.getElementById('intro'), seen = false;
  try { seen = sessionStorage.getItem('intro:' + (location.pathname.split('/').pop() || 'index.html').toLowerCase()) === '1'; } catch (e) {}
  if (phrase && intro && !seen) {
    var q = document.createElement('div'); q.className = 'intro-say'; q.textContent = phrase; intro.appendChild(q);
  } else if (phrase) { say.textContent = phrase; w.className = 'hold'; timer = setTimeout(out, 900); }
  w.addEventListener('click', function () { if (leaving) location.href = leaving; else out(); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || a.target) return;
    var href = a.getAttribute('href');
    var now = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (now.indexOf('.') < 0) now += '.html';
    if (!/^[\w-]+\.html$/.test(href) || href === now) return;
    e.preventDefault();
    var n, last = -1;
    try { last = +localStorage.getItem('frase'); } catch (x) {}
    do { n = Math.floor(Math.random() * FRASES.length); } while (n === last);
    try { localStorage.setItem('frase', n); sessionStorage.setItem('warp', FRASES[n]); } catch (x) {}
    say.textContent = FRASES[n];
    leaving = href; clearTimeout(timer); w.className = 'in';
    timer = setTimeout(function () { location.href = href; }, 1100);
  });
  addEventListener('pageshow', function (e) { if (e.persisted) { w.className = ''; leaving = null; } });
})();

/* ---------- capa visual (fx.css + fx.js) ---------- */
(function () {
  var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'fx.css?v=6';
  l.onload = l.onerror = function () { var e = document.createElement('script'); e.src = 'explain.js?v=1';
    e.onload = e.onerror = function () { var x = document.createElement('script'); x.src = 'stories.js?v=1';
      x.onload = x.onerror = function () { var s = document.createElement('script'); s.src = 'fx.js?v=8'; document.body.appendChild(s); };
      document.body.appendChild(x); };
    document.body.appendChild(e); };
  document.head.appendChild(l);
})();

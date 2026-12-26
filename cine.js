/* Recorrido 3D del apartado de Fabio: partículas → estrella → pasillo de pantallas → nombres → frase.
   Se avanza bajando la página. Canvas 2D, sin librerías. */
(function () {
  'use strict';
  var root = document.getElementById('cine');
  if (!root) return;
  var cv = root.querySelector('canvas'), x = cv.getContext('2d');
  var tag = root.querySelector('.cine-tag'), list = root.querySelector('.cine-list'), bar = root.querySelector('.cine-bar i');
  var hint = root.querySelector('.cine-hint');

  var FONT = '"Segoe UI Black","Segoe UI",system-ui,sans-serif';
  /* salas del pasillo: palabra del suelo, clip, título y explicación */
  var ROOMS = [
    ['ABSORCIÓN', 'c02', 'Absorción', 'Alguien frena toda la agresión sin dejar avanzar el precio.'],
    ['AGRESIÓN', 'c09', 'Agresión', 'Órdenes a mercado que empujan con fuerza. Es la confirmación.'],
    ['BIG TRADES', 'c17', 'Big trades', 'Operaciones grandes que defienden un nivel.'],
    ['SPEED OF TAPE', 'c05', 'Speed of tape', 'Sin velocidad en la cinta no hay movimiento.'],
    ['PROFILE', 'c03', 'Profile framing', 'Mirar los perfiles para saber hacia dónde va el valor.'],
    ['SQUEEZE', 'c11', 'Squeeze', 'Los atrapados salen y le dan gasolina al movimiento.'],
    ['RIESGO CERO', 'c28', 'Riesgo cero', 'Proteger el capital antes que buscar la ganancia.']
  ];
  var NAMES = ['Valor', 'POC', 'VAH', 'VAL', 'Balance', 'Desbalance', 'Momentum', 'Reversión', 'Subasta fallida', 'Delta', 'COT', 'IB', 'Break-even'];
  var PHRASE = ['NO ADIVINAR.', 'ESPERAR EL', 'VOLUMEN.'];

  var W = 0, H = 0, F = 0, phone = false;
  var P = 0, target = 0, visible = true, mx = 0, my = 0, room = -1, wasTag = '';

  /* ---- clips y carátulas ---- */
  var media = ROOMS.map(function (r) {
    var img = new Image(); img.src = 'media/' + r[1] + '_poster.jpg';
    return { img: img, video: null, src: 'media/' + r[1] + '.mp4' };
  });
  function video(i) {
    var m = media[i];
    if (!m.video) {
      var v = document.createElement('video');
      v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
      v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
      v.src = m.src; m.video = v;
    }
    return m.video;
  }
  function playOnly(i) {
    media.forEach(function (m, k) {
      if (!m.video && k !== i) return;
      var v = video(k);
      if (k === i) { if (v.paused) { var pr = v.play(); if (pr) pr.catch(function () {}); } }
      else if (!v.paused) v.pause();
    });
  }

  /* ---- partículas: nube → estrella de cuatro puntas ---- */
  var parts = [];
  function makeParts(n) {
    parts = [];
    for (var i = 0; i < n; i++) {
      var a = Math.random() * 6.2832, b = Math.acos(2 * Math.random() - 1), r = 0.25 + Math.pow(Math.random(), 0.6) * 0.95;
      // destino sobre una astroide estirada (la estrella)
      var t = Math.random() * 6.2832, s = 1 - Math.pow(Math.random(), 3) * 0.9, c = Math.cos(t), k = Math.sin(t);
      var sx = c * c * c * 1.5 * s, sy = k * k * k * 0.95 * s;
      if (i % 6 === 0) { sx = (Math.random() * 2 - 1) * 2.4; sy = (Math.random() - 0.5) * 0.025; }
      parts.push({
        x: Math.sin(b) * Math.cos(a) * r * 1.6, y: Math.sin(b) * Math.sin(a) * r, z: Math.cos(b) * r,
        sx: sx + sy * 0.42, sy: sy, w: Math.random(), d: Math.random() * 6.28
      });
    }
  }
  var dot = document.createElement('canvas'); dot.width = dot.height = 16;
  (function () {
    var g = dot.getContext('2d'), gr = g.createRadialGradient(8, 8, 0, 8, 8, 8);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(150,190,255,.6)'); gr.addColorStop(1, 'rgba(90,120,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 16, 16);
  })();

  function ease(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
  function seg(a, b) { return ease((P - a) / (b - a)); }

  /* contorno de la estrella (con la inclinación de las partículas) */
  function starPath(cx, cy, R, fat) {
    x.beginPath();
    for (var i = 0; i <= 120; i++) {
      var t = i / 120 * 6.2832, c = Math.cos(t), s = Math.sin(t);
      var px = Math.sign(c) * Math.pow(Math.abs(c), fat) * 1.5, py = Math.sign(s) * Math.pow(Math.abs(s), fat) * 0.95;
      var X = cx + (px + py * 0.42) * R, Y = cy - py * R;
      if (i) x.lineTo(X, Y); else x.moveTo(X, Y);
    }
    x.closePath();
  }

  function drawParticles(T, form, alpha) {
    if (alpha <= 0) return;
    var cx = W / 2 + mx * 14, cy = H * 0.44 + my * 10, R = Math.min(W * 0.3, H * 0.34) * (phone ? 1.05 : 1);
    var yaw = T * 0.25 * (1 - form) + mx * 0.3 * (1 - form), c = Math.cos(yaw), s = Math.sin(yaw);
    x.globalCompositeOperation = 'lighter';
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var X = p.x * c - p.z * s, Z = p.x * s + p.z * c, Y = p.y + Math.sin(T * 0.8 + p.d) * 0.03;
      var k = ease(form * 1.5 - p.w * 0.5), per = 3 / (3 + Z * (1 - k));
      var px = X * (1 - k) + p.sx * k, py = Y * (1 - k) + p.sy * k;
      var size = (1.6 + p.w * 3.2) * per * (phone ? 0.85 : 1);
      x.globalAlpha = alpha * (0.35 + 0.65 * Math.abs(Math.sin(T * 1.3 + p.d)));
      x.drawImage(dot, cx + px * R * per - size, cy - py * R * per - size, size * 2, size * 2);
    }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  }

  function glowStar(T, a, scale) {
    if (a <= 0) return;
    var cx = W / 2 + mx * 14, cy = H * 0.44 + my * 10, R = Math.min(W * 0.3, H * 0.34) * scale * (1 + Math.sin(T * 1.6) * 0.015);
    x.save(); x.globalCompositeOperation = 'lighter';
    var g = x.createRadialGradient(cx, cy, 0, cx, cy, R * 1.9);
    g.addColorStop(0, 'rgba(120,170,255,' + 0.5 * a + ')'); g.addColorStop(1, 'rgba(20,30,80,0)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.shadowColor = 'rgba(140,185,255,1)'; x.shadowBlur = 45;
    x.fillStyle = 'rgba(170,205,255,' + 0.55 * a + ')'; starPath(cx, cy, R * 0.82, 3.4); x.fill();
    x.fillStyle = 'rgba(255,255,255,' + 0.9 * a + ')'; starPath(cx, cy, R * 0.55, 4.2); x.fill();
    // destello horizontal
    var l = x.createLinearGradient(cx - R * 3, 0, cx + R * 3, 0);
    l.addColorStop(0, 'rgba(120,170,255,0)'); l.addColorStop(0.5, 'rgba(255,255,255,' + 0.9 * a + ')'); l.addColorStop(1, 'rgba(120,170,255,0)');
    x.fillStyle = l; x.fillRect(cx - R * 3, cy - 1.5, R * 6, 3);
    x.restore();
  }

  /* portal: pared con hueco en forma de estrella que se abre y nos deja pasar */
  function portal(open) {
    if (open <= 0 || open >= 1) return;
    var cx = W / 2, cy = H * 0.46, R = Math.min(W * 0.3, H * 0.34) * (0.45 + Math.pow(open, 2.2) * 16);
    x.save();
    x.beginPath(); x.rect(0, 0, W, H);
    var i, t, c, s, px, py, fat = 3.6 - open * 1.8;
    for (i = 120; i >= 0; i--) {
      t = i / 120 * 6.2832; c = Math.cos(t); s = Math.sin(t);
      px = Math.sign(c) * Math.pow(Math.abs(c), fat) * 1.5; py = Math.sign(s) * Math.pow(Math.abs(s), fat) * 0.95;
      if (i === 120) x.moveTo(cx + (px + py * 0.42) * R, cy - py * R); else x.lineTo(cx + (px + py * 0.42) * R, cy - py * R);
    }
    x.closePath();
    var g = x.createRadialGradient(cx, cy, R * 0.15, cx, cy, Math.max(W, H));
    g.addColorStop(0, '#5d7bb8'); g.addColorStop(0.35, '#1c2849'); g.addColorStop(1, '#04060e');
    x.fillStyle = g; x.globalAlpha = Math.min(1, open * 7); x.fill('evenodd');
    x.globalCompositeOperation = 'lighter';
    x.shadowColor = '#8fb8ff'; x.shadowBlur = 36; x.strokeStyle = 'rgba(215,232,255,.95)'; x.lineWidth = 3;
    starPath(cx, cy, R, fat); x.stroke();
    x.restore();
  }

  /* ---- pasillo ---- */
  var GAP = 9, camZ = 0, camX = 0, camY = 0;
  function pr(X, Y, Z) { var d = Z - camZ; return d < 0.25 ? null : [W / 2 + (X - camX) * F / d, H * 0.46 - (Y - camY) * F / d, F / d, d]; }
  function quad(pts, fill) {
    for (var i = 0; i < pts.length; i++) if (!pts[i]) return;
    x.beginPath(); x.moveTo(pts[0][0], pts[0][1]);
    for (i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]);
    x.closePath(); x.fillStyle = fill; x.fill();
  }
  function fog(d) { return Math.max(0, Math.min(1, 1.25 - d / 34)); }
  function column(sx, z, half) {
    var a = Math.max(z, camZ + 0.6), b = z + 0.55;
    if (b <= a) return;
    var f = fog(a - camZ);
    if (f <= 0) return;
    var X = sx * half, X2 = sx * (half - 0.42);
    quad([pr(X2, -1.6, a), pr(X2, 2.6, a), pr(X2, 2.6, b), pr(X2, -1.6, b)], 'rgba(38,54,92,' + f + ')');
    quad([pr(X, -1.6, a), pr(X, 2.6, a), pr(X2, 2.6, a), pr(X2, -1.6, a)], 'rgba(22,32,58,' + f + ')');
    var p = pr(X2, 2.6, a), q = pr(X2, -1.6, a);
    if (p && q) { x.strokeStyle = 'rgba(150,185,255,' + 0.35 * f + ')'; x.lineWidth = 1; x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.stroke(); }
  }
  function beam(z, half) {
    var f = fog(z - camZ);
    if (f <= 0 || z - camZ < 0.6) return;
    quad([pr(-half, 2.6, z), pr(half, 2.6, z), pr(half, 2.2, z), pr(-half, 2.2, z)], 'rgba(20,29,54,' + f + ')');
    quad([pr(-half, 2.2, z), pr(half, 2.2, z), pr(half, 2.2, z + 0.5), pr(-half, 2.2, z + 0.5)], 'rgba(44,62,104,' + f + ')');
  }

  function screen(i, cx, cy, z, w, live) {
    var m = media[i], src = m.img, sw = m.img.naturalWidth, sh = m.img.naturalHeight;
    if (live && m.video && m.video.readyState >= 2) { src = m.video; sw = m.video.videoWidth; sh = m.video.videoHeight; }
    var h = w * 9 / 16, p = pr(cx - w / 2, cy + h / 2, z);
    if (!p || !sw) return;
    var f = fog(p[3]) * Math.min(1, (p[3] - 2.4) / 2.2);
    if (f <= 0) return;
    var W2 = w * p[2], H2 = h * p[2];
    // luz que sale de la pantalla
    x.save(); x.globalCompositeOperation = 'lighter';
    var mxx = p[0] + W2 / 2, myy = p[1] + H2 / 2, g = x.createRadialGradient(mxx, myy, W2 * 0.2, mxx, myy, W2);
    g.addColorStop(0, 'rgba(70,120,255,' + 0.22 * f + ')'); g.addColorStop(1, 'rgba(70,120,255,0)');
    x.fillStyle = g; x.fillRect(mxx - W2, myy - W2, W2 * 2, W2 * 2); x.restore();
    x.globalAlpha = f;
    x.drawImage(src, p[0], p[1], W2, H2);
    x.strokeStyle = 'rgba(200,220,255,.8)'; x.lineWidth = Math.max(1, p[2] * 0.012); x.strokeRect(p[0], p[1], W2, H2);
    // reflejo en el suelo mojado
    var base = pr(cx, -1.6, z);
    if (base) {
      x.save(); x.translate(0, 2 * base[1]); x.scale(1, -1);
      x.globalAlpha = f * 0.2; x.drawImage(src, p[0], p[1], W2, H2); x.restore();
    }
    x.globalAlpha = 1;
  }

  /* palabra gigante acostada en el suelo: se dibuja por franjas para que tenga perspectiva */
  var words = {};
  function wordCanvas(s) {
    if (words[s]) return words[s];
    var c = document.createElement('canvas'), g = c.getContext('2d');
    g.font = '900 150px ' + FONT;
    c.width = Math.ceil(g.measureText(s).width) + 20; c.height = 170;
    g.font = '900 150px ' + FONT; g.textBaseline = 'middle'; g.fillStyle = '#eaf2ff'; g.fillText(s, 10, 90);
    return (words[s] = c);
  }
  function floorWord(s, z, width, a) {
    var c = wordCanvas(s), depth = Math.min(1.7, width * c.height / c.width * 2.4), N = 42, i;
    for (i = 0; i < N; i++) {
      var z1 = z + depth * (1 - i / N), z0 = z + depth * (1 - (i + 1) / N);
      var a1 = pr(-width / 2, -1.6, z1), a0 = pr(-width / 2, -1.6, z0);
      if (!a0 || !a1 || a0[3] < 0.8) continue;
      x.globalAlpha = a * fog(a0[3]);
      x.drawImage(c, 0, i * c.height / N, c.width, c.height / N, a0[0], a1[1], width * a0[2], Math.max(1, a0[1] - a1[1] + 0.8));
    }
    x.globalAlpha = 1;
  }

  function corridor(t, alpha, T) {
    // t: 0..ROOMS.length (en qué sala va la cámara)
    var half = phone ? 3.1 : 4.6;
    camZ = t * GAP - 1.2; camX = mx * 0.45 + Math.sin(t * 1.9) * 0.25; camY = -my * 0.18 + Math.sin(T * 0.7) * 0.02;
    x.save(); x.globalAlpha = alpha;
    var sky = x.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#03050c'); sky.addColorStop(0.46, '#0c1530'); sky.addColorStop(0.62, '#070c1c'); sky.addColorStop(1, '#020308');
    x.fillStyle = sky; x.fillRect(0, 0, W, H);
    var vx = W / 2 - camX * F / 40, vy = H * 0.46, g = x.createRadialGradient(vx, vy, 0, vx, vy, Math.max(W, H) * 0.35);
    g.addColorStop(0, 'rgba(90,130,230,.45)'); g.addColorStop(1, 'rgba(90,130,230,0)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    // líneas del suelo y del techo
    x.strokeStyle = 'rgba(110,155,255,.2)'; x.lineWidth = 1;
    [-half, -half / 2, 0, half / 2, half].forEach(function (X) {
      var a = pr(X, -1.6, camZ + 0.7), b = pr(X, -1.6, camZ + 40);
      x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke();
    });
    var first = Math.floor(camZ / 4.5), k;
    for (k = first + 9; k >= first; k--) {
      var z = k * 4.5;
      var l = pr(-half, -1.6, z), r = pr(half, -1.6, z);
      if (l && r) { x.strokeStyle = 'rgba(110,155,255,' + 0.22 * fog(l[3]) + ')'; x.beginPath(); x.moveTo(l[0], l[1]); x.lineTo(r[0], r[1]); x.stroke(); }
      beam(z, half); column(-1, z, half); column(1, z, half);
    }
    x.globalAlpha = 1;
    // pantallas, de lejos a cerca
    var near = Math.round(t);
    for (var i = ROOMS.length - 1; i >= 0; i--) {
      var rz = i * GAP + 4.6;
      if (rz + 2 < camZ || rz - camZ > 34) continue;
      var side = i % 2 ? -1 : 1, live = i === near;
      x.save(); x.globalAlpha = alpha;
      screen(i, -side * (phone ? 1.35 : 3), phone ? 1.25 : 0.55, rz + 3.2, phone ? 1.8 : 2.4, false);
      screen(i, side * (phone ? 0 : 0.55), phone ? 0.2 : 0.15, rz, phone ? 3.5 : 4.6, live);
      var wd = Math.min(phone ? 3.6 : 5.6, ROOMS[i][0].length * 0.62);
      floorWord(ROOMS[i][0], rz - 2.3, wd, 0.92 * alpha);
      x.restore();
    }
    x.restore();
  }

  /* ---- rueda de nombres ---- */
  function wheel(t, alpha) {
    if (alpha <= 0) return;
    var cy = H * 0.46, R = H * 0.3, step = 0.42, size = Math.min(W * 0.1, 68);
    x.save(); x.textAlign = 'center'; x.textBaseline = 'middle';
    for (var i = 0; i < NAMES.length; i++) {
      var a = (i - t) * step;
      if (Math.abs(a) > 1.35) continue;
      var c = Math.cos(a), front = Math.max(0, 1 - Math.abs(i - t));
      x.save(); x.translate(W / 2, cy + Math.sin(a) * R); x.scale(0.75 + c * 0.25, Math.max(0.05, c));
      x.globalAlpha = alpha * Math.pow(c, 3) * (0.35 + 0.65 * front);
      x.shadowColor = '#7aa8ff'; x.shadowBlur = 28 * front;
      x.fillStyle = front > 0.5 ? '#fff' : '#86a8ea';
      x.font = '900 ' + size + 'px ' + FONT;
      x.fillText(NAMES[i], 0, 0); x.restore();
    }
    x.restore();
  }

  /* ---- frase final ---- */
  function phrase(k, T) {
    if (k <= 0) return;
    var size = Math.min(W * (phone ? 0.115 : 0.085), H * 0.13);
    x.save(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 ' + size + 'px ' + FONT;
    for (var i = 0; i < PHRASE.length; i++) {
      var a = ease(k * 1.8 - i * 0.22);
      if (a <= 0) continue;
      var y = H * 0.45 + (i - (PHRASE.length - 1) / 2) * size * 1.02 + (1 - a) * 60;
      x.globalAlpha = a; x.shadowColor = '#7aa8ff'; x.shadowBlur = 30;
      x.fillStyle = i % 2 ? '#fff' : '#a9c4ff';
      x.fillText(PHRASE[i], W / 2 + Math.sin(T + i) * 3, y);
    }
    x.restore();
  }

  /* ---- montaje ---- */
  function caption(key, html) {
    if (key === wasTag) return;
    wasTag = key; tag.innerHTML = html;
    tag.classList.remove('swap'); void tag.offsetWidth; tag.classList.add('swap');
  }

  function render(T) {
    x.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
    x.fillStyle = '#02030a'; x.fillRect(0, 0, W, H);

    var born = Math.min(1, T / 2.4);                       // al entrar, la nube se junta sola
    var form = Math.max(ease((T - 1.6) / 2.2), seg(0, 0.05));
    var open = (P - 0.13) / 0.08;
    var raw = -0.5 + Math.max(0, Math.min(1, (P - 0.13) / 0.57)) * (ROOMS.length - 0.3), base = Math.floor(raw);
    var tRoom = base + ease((raw - base - 0.2) / 0.6);   // se detiene un momento en cada sala

    if (P < 0.13) {
      drawParticles(T, form, born);
      glowStar(T, ease((form - 0.75) / 0.25), 1 + seg(0.08, 0.13) * 0.4);
    } else if (P < 0.72) {
      corridor(tRoom, 1 - seg(0.69, 0.72), T);
      portal(open < 0 ? 0 : open);
    }
    if (P >= 0.69) {
      glowStar(T, 0.22 * seg(0.69, 0.74) * (1 - seg(0.86, 0.9)), 0.9);
      wheel(-0.6 + seg(0.71, 0.85) * (NAMES.length + 0.2), seg(0.7, 0.73) * (1 - seg(0.85, 0.88)));
    }
    if (P >= 0.86) {
      drawParticles(T, 1 - seg(0.95, 1), seg(0.86, 0.9) * 0.45);
      phrase((P - 0.875) / 0.085, T);
    }

    /* textos */
    list.classList.toggle('on', P < 0.14 && form > 0.85);
    var lit = Math.floor(T / 1.4) % 3;
    for (var i = 0; i < 3; i++) list.children[i].classList.toggle('lit', i === lit);
    hint.classList.toggle('off', P > 0.03);
    var r = Math.max(0, Math.min(ROOMS.length - 1, Math.round(tRoom)));
    if (P > 0.2 && P < 0.69) {
      if (r !== room) { room = r; }
      playOnly(r);
      caption('r' + r, '<span>0' + (r + 1) + ' / 0' + ROOMS.length + '</span><h3>' + ROOMS[r][2] + '</h3><p>' + ROOMS[r][3] + '</p>');
    } else {
      playOnly(-1);
      if (P >= 0.72 && P < 0.86) caption('n', '<h3>El idioma de Fabio</h3><p>Las palabras que vas a aprender en esta guía.</p>');
      else if (P >= 0.93) caption('f', '<p>La idea central de su método.</p>');
      else caption('', '');
    }
    tag.classList.toggle('on', wasTag !== '');
    bar.style.height = (P * 100).toFixed(1) + '%';
  }

  function size() {
    W = root.querySelector('.cine-pin').clientWidth; H = root.querySelector('.cine-pin').clientHeight;
    phone = W < 700;
    var dpr = Math.min(devicePixelRatio || 1, phone ? 1.5 : 1.25);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    F = Math.min(W * (phone ? 0.95 : 0.62), H * 0.95);
    makeParts(phone ? 1100 : 2200);
    measure();
  }
  function measure() {
    var b = root.getBoundingClientRect(), span = b.height - H;
    target = span > 0 ? Math.max(0, Math.min(1, -b.top / span)) : 0;
    visible = b.bottom > 0 && b.top < innerHeight;
    var deep = b.top < 70 && b.bottom > H * 0.6;
    document.body.classList.toggle('cine-on', deep);
  }
  size();
  addEventListener('resize', size);
  addEventListener('scroll', measure, { passive: true });
  addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  root.querySelector('.cine-skip').addEventListener('click', function () {
    var next = root.nextElementSibling;
    if (next) next.scrollIntoView({ behavior: 'auto' });
  });

  var start = 0, last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible || document.hidden) { if (!visible) playOnly(-1); return; }
    var intro = document.getElementById('intro');
    if (intro && !intro.classList.contains('out')) return;   // la nube nace cuando termina la intro
    if (!start) start = now;
    var dt = Math.min(0.1, (now - last) / 1000); last = now;
    P += (target - P) * Math.min(1, dt * 7);
    if (Math.abs(target - P) < 0.0004) P = target;
    render((now - start) / 1000);
  }
  requestAnimationFrame(frame);

  /* para pruebas: dibuja un momento concreto */
  window.CINE = { show: function (p, T) { P = target = p; render(T == null ? 8 : T); } };
})();

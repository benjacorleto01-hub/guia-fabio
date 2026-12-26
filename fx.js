/* Capa visual: fondo animado, intro, prisma de cristal, carrusel 3D y escenas de color.
   Sin librerías externas. Lo carga app.js en todas las páginas. */
(function () {
  'use strict';
  var body = document.body;
  var here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  if (here.indexOf('.') < 0) here += '.html';
  var mouse = { x: 0.5, y: 0.5 };
  addEventListener('pointermove', function (e) { mouse.x = e.clientX / innerWidth; mouse.y = e.clientY / innerHeight; }, { passive: true });

  /* ---------- utilidades WebGL ---------- */
  var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  function program(canvas, fs) {
    var gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) return null;
    function sh(type, src) {
      var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
      return s;
    }
    var pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'p');
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    return { gl: gl, u: function (n) { return gl.getUniformLocation(pr, n); } };
  }

  var AURORA =
    'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}' +
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}' +
    'float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+7.1;a*=.5;}return v;}' +
    'vec3 aurora(vec2 uv,float t,vec3 a,vec3 b,vec3 c){' +
    ' vec2 q=vec2(fb(uv*1.6+t*.07),fb(uv*1.6-t*.05+4.));' +
    ' float f=fb(uv*2.2+q*2.4+t*.04);' +
    ' vec3 col=vec3(.025,.022,.045);' +
    ' col=mix(col,a,smoothstep(.42,.82,f));' +
    ' col=mix(col,b,smoothstep(.48,.9,q.x)*.85);' +
    ' col=mix(col,c,smoothstep(.55,.95,q.y)*.7);' +
    ' return col;}';

  function hex(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16) / 255; }); }
  var PALETTES = {
    fabio: ['#0fbf6a', '#4533d6', '#00a3c4'],
    ict: ['#e0a100', '#e8395f', '#6a2bd9'],
    variado: ['#8b3dff', '#ff2e7e', '#1f6fff'],
    info: ['#1f8bff', '#8b3dff', '#00c9a7'],
    home: ['#ff2e7e', '#5b2bff', '#00c9a7']
  };
  function palette() { return PALETTES[body.dataset.section] || PALETTES.home; }

  /* ---------- fondo animado en todas las páginas ---------- */
  (function background() {
    var c = document.createElement('canvas');
    c.id = 'fx-bg'; c.setAttribute('aria-hidden', 'true');
    body.insertBefore(c, body.firstChild);
    var P = program(c, 'precision mediump float;uniform vec2 r,m;uniform float t,s,k;uniform vec3 a,b,cc;' + AURORA +
      'void main(){vec2 uv=gl_FragCoord.xy/r.y;vec2 st=gl_FragCoord.xy/r;' +
      ' vec3 col=aurora(uv+vec2(0.,s*.35)+(m-.5)*.15,t,a,b,cc)*k;' +
      // rejilla en perspectiva
      ' float y=.42-st.y;if(y>0.){float z=.22/(y+.02);float x=(st.x-.5)*z*r.x/r.y;' +
      '  float gx=smoothstep(.05,.0,abs(fract(x*5.)-.5)-.46),gz=smoothstep(.06,.0,abs(fract(z*3.-t*.35+s*2.)-.5)-.45);' +
      '  col+=mix(a,b,st.x)*max(gx,gz)*y*.9*k;}' +
      ' float d=length(st-vec2(m.x,1.-m.y));col+=b*exp(-d*7.)*.12;' +
      ' col+=(h(gl_FragCoord.xy+t)-.5)*.035;' +
      ' gl_FragColor=vec4(col,1.);}');
    if (!P) { c.remove(); return; }
    var gl = P.gl, U = { r: P.u('r'), m: P.u('m'), t: P.u('t'), s: P.u('s'), k: P.u('k'), a: P.u('a'), b: P.u('b'), cc: P.u('cc') };
    function size() { c.width = Math.round(innerWidth * 0.45); c.height = Math.round(innerHeight * 0.45); gl.viewport(0, 0, c.width, c.height); }
    size(); addEventListener('resize', size);
    var last = 0;
    (function frame(now) {
      requestAnimationFrame(frame);
      if (document.hidden || now - last < 33) return;
      last = now;
      var p = palette().map(hex);
      gl.uniform2f(U.r, c.width, c.height); gl.uniform2f(U.m, mouse.x, mouse.y);
      gl.uniform1f(U.t, now / 1000); gl.uniform1f(U.s, scrollY / Math.max(1, innerHeight) * 0.25);
      gl.uniform1f(U.k, here === 'index.html' ? 0.75 : 0.42);
      gl.uniform3fv(U.a, p[0]); gl.uniform3fv(U.b, p[1]); gl.uniform3fv(U.cc, p[2]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    })(0);
  })();

  /* ---------- prisma de cristal sobre las letras gigantes (portada) ---------- */
  (function prism() {
    var c = document.getElementById('prism');
    if (!c) return;
    var P = program(c, 'precision highp float;uniform vec2 r,m;uniform float t,s;uniform sampler2D tx;' + AURORA +
      'mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1,0,0,0,c,s,0,-s,c);}' +
      'mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0,-s,0,1,0,s,0,c);}' +
      'vec3 scene(vec2 st){vec2 uv=st*vec2(r.x/r.y,1.);' +
      ' vec3 col=aurora(uv*.9,t*1.6,vec3(1.,.14,.48),vec3(.3,.12,1.),vec3(0.,.85,.68))*.7;' +
      ' vec3 k=texture2D(tx,vec2(st.x,1.-st.y)).rgb;' +
      ' return mix(col,vec3(1.),k.r)+k.g*.16;}' +
      'void main(){vec2 st=gl_FragCoord.xy/r;float mn=min(r.x,r.y);vec2 p=(gl_FragCoord.xy-r*vec2(.5,.57))/mn*2.;' +
      ' mat3 M=rx(.45+sin(t*.4)*.25+(m.y-.5)*1.2+s)*ry(t*.45+(m.x-.5)*2.4);' +
      ' float sz=.52;vec3 ro=M*vec3(p,-2.),rd=M*vec3(0.,0.,1.);float d=0.;bool hit=false;vec3 q=ro;' +
      ' for(int i=0;i<48;i++){q=ro+rd*d;float e=(abs(q.x)+abs(q.y)*.78+abs(q.z)-sz)*.57;if(e<.002){hit=true;break;}d+=e;if(d>4.)break;}' +
      ' vec3 col=scene(st);' +
      ' if(hit){vec3 nl=normalize(sign(q)*vec3(1.,.78,1.));vec3 N=nl*M;' + // vector*matriz = rotación inversa
      '  vec2 o=N.xy*.11;col=vec3(scene(st-o*.85).r,scene(st-o).g,scene(st-o*1.18).b);' +
      '  float fr=pow(1.-abs(N.z),2.);' +
      '  vec3 ir=.5+.5*cos(6.283*(N.x*.8+N.y*.6+t*.08)+vec3(0.,2.1,4.2));' +
      '  col=col*.9+ir*(fr*.45+.04);' +
      '  vec3 a=abs(q);float edge=min(min(a.x,a.y),a.z);col+=vec3(1.)*smoothstep(.014,0.,edge)*.6;' +
      '  col+=pow(max(dot(N,normalize(vec3(-.4,.7,-.6))),0.),18.)*.7;}' +
      ' col*=1.-.25*length(st-.5);' +
      ' gl_FragColor=vec4(col,1.);}');
    if (!P) { c.parentNode.classList.add('no-gl'); return; }
    var gl = P.gl, U = { r: P.u('r'), m: P.u('m'), t: P.u('t'), s: P.u('s') };
    var text = document.createElement('canvas'), tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); });
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    function draw() {
      var dpr = Math.min(devicePixelRatio || 1, 1.25), w = Math.max(2, Math.round(c.clientWidth * dpr)), h = Math.max(2, Math.round(c.clientHeight * dpr));
      c.width = w; c.height = h; gl.viewport(0, 0, w, h);
      text.width = w; text.height = h;
      var x = text.getContext('2d');
      x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
      x.strokeStyle = 'rgb(0,255,0)'; x.lineWidth = 1;
      var step = Math.max(40, w / 18);
      for (var i = step / 2; i < w; i += step) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); }
      for (var j = step / 2; j < h; j += step) { x.beginPath(); x.moveTo(0, j); x.lineTo(w, j); x.stroke(); }
      var words = (c.dataset.words || 'ORDER|FLOW').split('|');
      if (w / h > 2) words = [words.join(c.dataset.words ? ' ' : '')];
      x.fillStyle = 'rgb(255,0,0)'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.globalCompositeOperation = 'lighter';
      var fs = 100; x.font = '900 100px "Segoe UI Black","Segoe UI",system-ui,sans-serif';
      var wide = Math.max.apply(null, words.map(function (s) { return x.measureText(s).width; }));
      fs = Math.min(100 * w * 0.9 / wide, h * 0.6 / words.length);
      x.font = '900 ' + fs + 'px "Segoe UI Black","Segoe UI",system-ui,sans-serif';
      words.forEach(function (s, i) { x.fillText(s, w / 2, h * 0.41 + (i - (words.length - 1) / 2) * fs * 0.88); });
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, text);
    }
    draw(); addEventListener('resize', draw);
    var visible = true;
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(c);
    (function frame(now) {
      requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      gl.uniform2f(U.r, c.width, c.height); gl.uniform2f(U.m, mouse.x, mouse.y);
      gl.uniform1f(U.t, now / 1000); gl.uniform1f(U.s, scrollY / innerHeight * 1.6);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    })(0);
  })();

  /* ---------- intro de líneas (solo la primera vez en la portada) ---------- */
  (function intro() {
    var el = document.getElementById('intro');
    if (!el) return;
    var seen = false;
    try { var key = 'intro:' + here; seen = sessionStorage.getItem(key) === '1'; sessionStorage.setItem(key, '1'); } catch (e) {}
    if (seen) { el.remove(); return; }
    function done() { el.classList.add('out'); body.classList.remove('no-scroll'); setTimeout(function () { el.remove(); }, 900); }
    body.classList.add('no-scroll');
    el.addEventListener('click', done);
    setTimeout(done, 2400);
  })();

  /* ---------- carrusel 3D de pantallas ---------- */
  (function ring() {
    var root = document.getElementById('ring');
    if (!root) return;
    var stage = root.querySelector('.ring-stage'), cards = Array.prototype.slice.call(stage.children);
    var title = root.querySelector('.ring-title'), sub = root.querySelector('.ring-sub'), go = root.querySelector('.ring-go');
    var N = cards.length, step = 360 / N, angle = 0, target = 0, R = 0, front = -1, visible = false, idle = 0;
    function layout() {
      var w = cards[0].offsetWidth;
      R = Math.round(w / 2 / Math.tan(Math.PI / N)) + Math.round(w * 0.08);
      cards.forEach(function (c, i) { c.style.transform = 'rotateY(' + i * step + 'deg) translateZ(' + R + 'px)'; });
    }
    function setFront(i) {
      front = i;
      cards.forEach(function (c, k) {
        var v = c.querySelector('video'), on = k === i;
        c.classList.toggle('front', on);
        if (!v) return;
        if (on && visible) window.tryPlay(v); else v.pause();
      });
      title.textContent = cards[i].dataset.title;
      sub.textContent = cards[i].dataset.sub;
      go.href = cards[i].getAttribute('href');
      title.classList.remove('swap'); void title.offsetWidth; title.classList.add('swap');
    }
    function turn(d) { target = (Math.round(target / step) + d) * step; idle = performance.now(); }
    root.querySelector('.prev').addEventListener('click', function () { turn(-1); });
    root.querySelector('.next').addEventListener('click', function () { turn(1); });
    var down = null, moved = false;
    var view = root.querySelector('.ring-view');
    view.addEventListener('pointerdown', function (e) { down = { x: e.clientX, a: target }; moved = false; });
    addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - down.x;
      if (Math.abs(dx) > 8) moved = true;
      target = down.a - dx * 0.22; idle = performance.now();
    });
    function up() { if (!down) return; down = null; turn(0); }
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
    view.addEventListener('dragstart', function (e) { e.preventDefault(); });
    cards.forEach(function (c, i) {
      c.addEventListener('click', function (e) {
        if (moved) { e.preventDefault(); e.stopPropagation(); return; }
        if (i !== front) { // la primera pulsación la trae al frente
          e.preventDefault(); e.stopPropagation();
          var d = ((i - front) % N + N) % N; if (d > N / 2) d -= N; turn(d);
          return;
        }
        if (c.dataset.clip) { e.preventDefault(); window.openClip(c.dataset.clip, 0); } // abre el video con sonido y subtítulos
      });
    });
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (front >= 0) setFront(front); }, { threshold: 0.2 }).observe(root);
    layout(); addEventListener('resize', layout);
    idle = performance.now();
    (function frame(now) {
      requestAnimationFrame(frame);
      if (!visible && front >= 0) return;
      if (!down && now - idle > 5000) turn(1);
      angle += (target - angle) * 0.09;
      stage.style.transform = 'translateZ(' + -R + 'px) rotateY(' + -angle + 'deg)';
      var i = ((Math.round(angle / step) % N) + N) % N;
      if (i !== front) setFront(i);
    })(0);
  })();

  /* ---------- escenas de color que cambian al bajar ---------- */
  (function scenes() {
    var sec = document.getElementById('scenes');
    if (!sec) return;
    var slides = Array.prototype.slice.call(sec.querySelectorAll('.scene'));
    var dots = Array.prototype.slice.call(sec.querySelectorAll('.scene-dots i'));
    var device = sec.querySelector('.device'), vids = Array.prototype.slice.call(device.querySelectorAll('video'));
    var pin = sec.querySelector('.scene-pin'), word = sec.querySelector('.scene-word');
    var cur = -1, seen = false;
    device.addEventListener('click', function () { var v = device.querySelector('video.on'); if (v) window.openClip(v.dataset.clip, 0); });
    function update() {
      var r = sec.getBoundingClientRect(), total = r.height - innerHeight;
      var p = Math.min(0.999, Math.max(0, -r.top / total)) * slides.length;
      var i = Math.floor(p), f = p - i;
      var inView = r.top < innerHeight * 0.6 && r.bottom > innerHeight * 0.4;
      device.style.transform = 'perspective(1400px) rotateY(' + ((f - 0.5) * -34) + 'deg) rotateX(' + ((0.5 - f) * 8) + 'deg) rotateZ(' + ((f - 0.5) * 5) + 'deg) translateY(' + (Math.sin(f * Math.PI) * -14) + 'px)';
      word.style.transform = 'translateX(' + (20 - p * 22) + 'vw)';
      if (i !== cur || inView !== seen) {
        cur = i; seen = inView;
        slides.forEach(function (s, k) { s.classList.toggle('on', k === i); });
        dots.forEach(function (d, k) { d.classList.toggle('on', k === i); });
        vids.forEach(function (v, k) {
          v.classList.toggle('on', k === i);
          if (k === i && inView) window.tryPlay(v); else v.pause();
        });
        pin.style.setProperty('--c', slides[i].dataset.color);
        word.textContent = slides[i].dataset.word;
      }
    }
    addEventListener('scroll', update, { passive: true }); addEventListener('resize', update);
    update();
  })();

  /* ---------- brillo que sigue al puntero en tarjetas ---------- */
  document.addEventListener('pointermove', function (e) {
    var c = e.target.closest && e.target.closest('.card,.door,.ex,.pn,.howto,.rule,.lib-card');
    if (!c) return;
    var r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });

  /* ---------- explicación "con manzanitas" en cada ejemplo ---------- */
  /* ejemplo en 3D narrado: el dibujo y la narración están en stories.js, que se carga al pedirlo */
  function load(src, ready) {
    if (ready()) return Promise.resolve();
    return new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = src; s.onload = ok;
      s.onerror = function () { s.remove(); no(); };
      body.appendChild(s);
    });
  }
  function story(ref) {
    var all = window.STORIES;
    if (!all) return null;
    return ref && (ref[0] === 'img' ? all.img[ref[1]] : (all[ref[0]][ref[1]] || {})[ref[2]]);
  }
  function openStory(data) {
    var old = document.activeElement;
    var m = document.createElement('div'); m.id = 'story'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Ejemplo en 3D');
    m.innerHTML = '<div class="story-box"><button type="button" class="story-x" aria-label="Cerrar">✕</button><b class="story-title">Ejemplo en 3D</b>' +
      '<canvas class="c3d"></canvas><div class="story-dots"><i></i><i></i><i></i></div><p class="story-say" aria-live="polite"></p>' +
      '<div class="story-ctrl"><button type="button" data-a="prev" aria-label="Paso anterior">←</button><button type="button" data-a="play"></button><button type="button" data-a="next" aria-label="Paso siguiente">→</button><button type="button" data-a="voice">🔇 Voz</button></div>' +
      '<small>Dibujo de ejemplo para explicar la idea, no datos reales. Arrástralo para girarlo.</small></div>';
    body.appendChild(m); body.classList.add('no-scroll');
    var c = m.querySelector('canvas'), say = m.querySelector('.story-say'), dots = m.querySelectorAll('.story-dots i');
    var play = m.querySelector('[data-a=play]'), voiceBtn = m.querySelector('[data-a=voice]');
    var phase = 0, t = 0, last = null, paused = false, voice = false, talking = false, dur = 6, timer;
    var synth = window.speechSynthesis;
    if (!synth) voiceBtn.hidden = true;
    function speak() {
      if (!synth) return;
      synth.cancel(); talking = false;
      if (!voice || paused) return;
      var u = new SpeechSynthesisUtterance(data.say[phase]); u.lang = 'es-ES'; u.rate = 1;
      talking = true; u.onend = u.onerror = function () { talking = false; };
      synth.speak(u);
    }
    function label() { play.textContent = paused ? (phase === 2 && t >= dur ? '↻ Repetir' : '▶ Seguir') : '❚❚ Pausa'; }
    function go(i) {
      phase = i; t = 0; dur = Math.max(5.5, data.say[i].split(' ').length * 0.42);
      say.textContent = data.say[i];
      Array.prototype.forEach.call(dots, function (d, k) { d.classList.toggle('on', k <= i); });
      label(); speak();
    }
    c._scene = function () { window.STORIES.scene(data.t, phase, Math.min(1, t / Math.min(4, dur)), performance.now() / 1000); };
    timer = setInterval(function () {
      var now = performance.now(), d = last === null ? 0 : (now - last) / 1000; last = now;
      if (paused) return;
      t += Math.min(d, 0.25);
      if (t >= dur && !talking) {
        if (phase < 2) go(phase + 1); else { paused = true; t = dur; label(); }
      }
    }, 60);
    window.H3D.scan(m);
    function close() {
      clearInterval(timer); if (synth) synth.cancel();
      c._scene = function () {}; m.remove(); body.classList.remove('no-scroll');
      document.removeEventListener('keydown', key);
      if (old && old.focus) old.focus();
    }
    function key(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', key);
    m.addEventListener('click', function (e) {
      if (e.target === m || e.target.closest('.story-x')) return close();
      var b = e.target.closest('[data-a]'); if (!b) return;
      var a = b.dataset.a;
      if (a === 'prev') { paused = false; go(Math.max(0, phase - 1)); }
      if (a === 'next') { paused = false; go(Math.min(2, phase + 1)); }
      if (a === 'play') {
        if (paused && phase === 2 && t >= dur) { paused = false; go(0); }
        else { paused = !paused; label(); if (paused && synth) synth.cancel(); else speak(); }
      }
      if (a === 'voice') { voice = !voice; voiceBtn.textContent = voice ? '🔊 Voz' : '🔇 Voz'; voiceBtn.classList.toggle('on', voice); speak(); }
    });
    go(0); m.querySelector('.story-x').focus();
  }
  function storyButton(ref) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'story-btn'; b.textContent = '🧊 Dame un ejemplo en 3D';
    b.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      b.disabled = true;
      load('hub3d.js?v=2', function () { return window.H3D; })
        .then(function () { b.disabled = false; var d = story(ref); if (d) openStory(d); })
        .catch(function () { b.disabled = false; b.textContent = 'No cargó. Toca para reintentar'; });
    });
    return b;
  }

  function explainBox(data, ref) {
    var box = document.createElement('div');
    box.className = 'apple';
    var head = document.createElement('b'); head.textContent = '🍎 Con manzanitas'; box.appendChild(head);
    var p = document.createElement('p'); p.textContent = data[0]; box.appendChild(p);
    var extra = ref && story(ref) ? storyButton(ref) : null;
    if (!data[1]) { if (extra) box.appendChild(extra); return box; }
    var more = document.createElement('div'); more.className = 'apple-more';
    var inner = document.createElement('div'); more.appendChild(inner);
    data[1].split('|').forEach(function (t) { var q = document.createElement('p'); q.textContent = t; inner.appendChild(q); });
    var btn = document.createElement('button'); btn.type = 'button'; btn.textContent = 'Ver más ▾'; btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      var open = box.classList.toggle('open');
      btn.textContent = open ? 'Ver menos ▴' : 'Ver más ▾';
      btn.setAttribute('aria-expanded', String(open));
    });
    if (extra) inner.appendChild(extra);
    box.appendChild(more); box.appendChild(btn);
    return box;
  }
  (function explain() {
    var page = here.replace('.html', '');
    function add(nodes, list, kind) {
      if (!list) return;
      nodes.forEach(function (el, i) {
        if (!list[i]) return;
        var before = null;
        for (var k = 0; k < el.children.length; k++) {
          var ch = el.children[k];
          if (ch.matches('video,img,figure,.frame') || ch.querySelector('video,.frame')) { before = ch; break; }
        }
        el.insertBefore(explainBox(list[i], [kind, page, i]), before);
      });
    }
    add(document.querySelectorAll('.step'), (window.EXPL || {})[page], 'map');
    add(document.querySelectorAll('.ex'), (window.EXPL_EX || {})[page], 'ex');
    document.querySelectorAll('article.pat').forEach(function (a) {
      var img = a.querySelector('figure img'), col = a.querySelector('figure + div');
      var name = img && img.getAttribute('src').split('/').pop().replace(/\..*$/, ''), d = name && (window.EXPL_IMG || {})[name];
      if (d && col) col.insertBefore(explainBox(d, ['img', name]), col.querySelector('h3').nextSibling);
    });
  })();

  /* ---------- marca de agua de la comunidad ---------- */
  (function mark() {
    var m = document.createElement('img');
    m.id = 'tts-mark'; m.src = 'media/tts.png'; m.alt = 'TTS Community';
    body.appendChild(m);
    function onFrames() {
      document.querySelectorAll('.frame,.device').forEach(function (f) {
        if (f.querySelector('.tts-clip')) return;
        var i = document.createElement('img'); i.className = 'tts-clip'; i.src = 'media/tts.png'; i.alt = '';
        f.appendChild(i);
      });
    }
    onFrames(); setInterval(onFrames, 800);
  })();

  /* ---------- aparición en 3D al bajar ---------- */
  (function rise() {
    var els = document.querySelectorAll('.step,.ex,.pat,.card,.rule,.door');
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        if (e.target.animate) e.target.animate(
          [{ opacity: 0, translate: '0 60px', rotate: 'x 14deg', filter: 'blur(8px)' }, { opacity: 1, translate: '0 0', rotate: 'x 0deg', filter: 'blur(0)' }],
          { duration: 750, easing: 'cubic-bezier(.2,.8,.2,1)' });
      });
    }, { threshold: 0.08 });
    els.forEach(function (el) { if (el.getBoundingClientRect().top > innerHeight) io.observe(el); });
  })();

  /* ---------- la pelea en vivo: compradores contra vendedores ---------- */
  (function battle() {
    var root = document.getElementById('battle');
    if (!root) return;
    var c = root.querySelector('canvas'), x = c.getContext('2d'), say = root.querySelector('.battle-say');
    var tabs = Array.prototype.slice.call(root.querySelectorAll('.battle-tabs button'));
    var TEXT = {
      abs: 'Absorción: muchos compradores (verdes) empujan, pero hay una pared de vendedores que aguanta. Mucho esfuerzo y el precio no sube.',
      agr: 'Agresión: los compradores empujan y la pared se rompe. El precio sube: su esfuerzo sí tiene resultado.',
      ago: 'Agotamiento: cada vez llegan menos compradores y más pequeños. Se les acabaron las ganas y el precio empieza a caer.'
    };
    var mode = 'abs', balls = [], start = 0, wall = 0.3, price = 0.66, w = 0, h = 0, visible = false, last = 0;
    function size() { var d = Math.min(devicePixelRatio || 1, 2); w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); }
    function set(m) {
      mode = m; balls = []; start = performance.now(); wall = 0.3; price = 0.66;
      say.textContent = TEXT[m];
      tabs.forEach(function (t) { t.classList.toggle('on', t.dataset.m === m); });
    }
    tabs.forEach(function (t) { t.addEventListener('click', function () { set(t.dataset.m); }); });
    function frame(now) {
      requestAnimationFrame(frame);
      if (!visible || now - last < 16) return;
      last = now;
      var age = (now - start) / 1000;
      if (age > 9) { set(mode); age = 0; }
      var fade = mode === 'ago' ? Math.max(0, 1 - age / 6) : 1;
      if (Math.random() < 0.28 * fade + 0.01) balls.push({ x: 0.08 + Math.random() * 0.84, y: 1.05, v: (0.004 + Math.random() * 0.004) * (0.45 + 0.55 * fade), r: (4 + Math.random() * 11) * (0.4 + 0.6 * fade), a: 1 });
      var line = wall * h;
      x.clearRect(0, 0, w, h);
      balls.forEach(function (b) {
        if (!b.hit) {
          b.y -= b.v;
          if (b.y * h - b.r <= line) { b.hit = true; if (mode === 'agr') wall = Math.max(0.08, wall - 0.0035); }
        } else if (mode === 'agr') { b.y -= b.v * 0.6; b.a -= 0.03; }
        else { b.y += b.v * 0.35; b.a -= 0.025; }
        if (b.a <= 0) return;
        x.globalAlpha = b.a; x.shadowBlur = 14; x.shadowColor = x.fillStyle = '#2ee6a0';
        x.beginPath(); x.arc(b.x * w, b.y * h, b.r, 0, 6.283); x.fill();
      });
      balls = balls.filter(function (b) { return b.a > 0 && b.y > -0.1; });
      // pared de vendedores
      x.globalAlpha = mode === 'agr' ? Math.max(0.25, 1 - age / 7) : 1;
      x.shadowColor = x.fillStyle = '#ff2e7e'; x.shadowBlur = 24;
      for (var i = 0; i < 14; i++) x.fillRect(w * 0.06 + i * w * 0.063, line - 12 + Math.sin(now / 250 + i) * (mode === 'abs' ? 2 : 1), w * 0.055, 10);
      // línea del precio
      var goal = mode === 'agr' ? wall + 0.28 : mode === 'abs' ? 0.5 + Math.sin(age * 5) * 0.015 : 0.45 + Math.max(0, age - 3.5) * 0.07;
      price += (goal - price) * 0.04;
      x.globalAlpha = 1; x.shadowColor = x.strokeStyle = '#ffd43b'; x.setLineDash([10, 8]); x.lineWidth = 3;
      x.beginPath(); x.moveTo(0, price * h); x.lineTo(w, price * h); x.stroke(); x.setLineDash([]);
      x.shadowBlur = 0; x.font = '800 13px "Segoe UI",sans-serif';
      x.fillStyle = '#ffd43b'; x.fillText('PRECIO', 10, price * h - 8);
      x.fillStyle = '#ff8ab8'; x.fillText('VENDEDORES ESPERANDO', 10, line - 20);
      x.fillStyle = '#7ff0c5'; x.fillText('COMPRADORES APURADOS', 10, h - 10);
    }
    new IntersectionObserver(function (e) { var was = visible; visible = e[0].isIntersecting; if (visible && !was) { size(); set(mode); } }).observe(c);
    addEventListener('resize', size);
    set(mode); requestAnimationFrame(frame);
  })();

})();

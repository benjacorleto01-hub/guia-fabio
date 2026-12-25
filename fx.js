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
      var words = ['ORDER', 'FLOW'];
      if (w / h > 2) words = ['ORDERFLOW'];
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
    try { seen = sessionStorage.getItem('intro') === '1'; sessionStorage.setItem('intro', '1'); } catch (e) {}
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

  /* ---------- transición entre páginas ---------- */
  var wipe = document.createElement('div');
  wipe.id = 'wipe'; wipe.innerHTML = '<i></i><i></i><i></i><i></i><i></i>';
  body.appendChild(wipe);
  try { if (sessionStorage.getItem('wipe') === '1') { sessionStorage.removeItem('wipe'); wipe.className = 'out'; } } catch (e) {}
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || a.target) return;
    var href = a.getAttribute('href');
    if (!/^[\w-]+\.html$/.test(href) || href === here) return;
    e.preventDefault();
    try { sessionStorage.setItem('wipe', '1'); } catch (x) {}
    wipe.className = 'in';
    setTimeout(function () { location.href = href; }, 480);
  });
  addEventListener('pageshow', function (e) { if (e.persisted) wipe.className = ''; });
})();

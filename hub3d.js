/* Dibujos en 3D hechos a mano (canvas, sin librerías) y tarjetas que se inclinan.
   Uso: <canvas class="c3d" data-scene="vprofile"></canvas> */
(function () {
  'use strict';
  var G = '#2ee6a0', P = '#ff2e7e', Y = '#ffd43b', V = '#8b3dff', B = '#29b6ff', W = '#ffffff', D = '#5a5478';

  /* ---------- piezas ---------- */
  var list = [];
  function box(x, y, z, w, h, d, c, a) { list.push({ k: 'box', x: x, y: y, z: z, w: w, h: h, d: d, c: c, a: a == null ? 1 : a }); }
  function ball(x, y, z, r, c, a) { list.push({ k: 'ball', p: [x, y, z], r: r, c: c, a: a == null ? 1 : a }); }
  function line(pts, c, width, dash) { for (var i = 1; i < pts.length; i++) list.push({ k: 'line', p: pts[i - 1], q: pts[i], c: c, lw: width || 2, dash: dash }); }
  function text(x, y, z, s, c, size) { list.push({ k: 'text', p: [x, y, z], s: s, c: c || W, size: size || 12 }); }
  function slab(y, c, a, w, d) { box(0, y, 0, w || 9, 0.06, d || 3, c, a == null ? 0.28 : a); }
  function candle(x, o, c, hi, lo, z, w) {
    var col = c >= o ? G : P;
    line([[x, lo, z || 0], [x, hi, z || 0]], col, 2);
    box(x, Math.min(o, c), z || 0, w || 0.6, Math.max(0.12, Math.abs(c - o)), w || 0.6, col);
  }
  var loop = function (t, len) { return (t % len) / len; };
  function path(pts, k) { // punto a lo largo de una línea de puntos, k de 0 a 1
    var n = pts.length - 1, i = Math.min(n - 1, Math.floor(k * n)), f = k * n - i, a = pts[i], b = pts[i + 1];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  }
  function runner(pts, k, c, r) { // línea que se va dibujando con la bolita del precio al frente
    var head = path(pts, k), done = [pts[0]], n = pts.length - 1;
    for (var i = 1; i <= Math.floor(k * n); i++) done.push(pts[i]);
    done.push(head);
    line(done, c || Y, 3);
    ball(head[0], head[1], head[2], r || 0.28, c || Y);
  }

  /* ---------- escenas ---------- */
  var S = {
    flow: function (t) {
      slab(3, Y, 0.35);
      for (var i = 0; i < 14; i++) {
        var k = loop(t + i * 0.47, 3.2), x = ((i * 37) % 80) / 10 - 4, z = ((i * 53) % 30) / 10 - 1.5, up = i % 2 === 0;
        ball(x, up ? k * 2.8 : 6 - k * 2.8, z, 0.18 + (i % 4) * 0.07, up ? G : P, Math.min(1, (1 - k) * 4));
      }
      text(-4.6, 5.8, 0, 'VENDEDORES', '#ff8ab8'); text(-4.6, 0.3, 0, 'COMPRADORES', '#7ff0c5'); text(4.6, 3.35, 0, 'PRECIO', Y);
    },
    book: function (t) {
      var sizes = [2.2, 3.6, 1.6, 4.8];
      for (var i = 0; i < 4; i++) {
        var a = sizes[i] + Math.sin(t * 2 + i) * 0.25, b = sizes[3 - i] + Math.cos(t * 2.3 + i) * 0.25;
        box(-4 + a / 2, 3.4 + i * 0.65, 0, a, 0.45, 1.4, P, 0.92);
        box(-4 + b / 2, 2.6 - i * 0.65, 0, b, 0.45, 1.4, G, 0.92);
      }
      var k = loop(t, 2); ball(4.2, 1.8 + k * 1.6, 0, 0.32, G, 1 - k * 0.4);
      text(3.3, 5.2, 0, 'VENTAS ESPERANDO', '#ff8ab8'); text(3.3, 0.6, 0, 'COMPRAS ESPERANDO', '#7ff0c5'); text(4.2, 1.3, 0, 'orden a mercado', W, 11);
    },
    levels: function (t) {
      slab(5, P, 0.3); slab(1, G, 0.3);
      runner([[-4.5, 1, 0], [-3, 4.9, 0], [-1.7, 2, 0], [-0.4, 5, 0], [0.8, 1.1, 0], [2, 3.6, 0], [3, 1, 0], [4.5, 4.9, 0]], loop(t, 7));
      text(0, 5.5, 0, 'RESISTENCIA', '#ff8ab8'); text(0, 0.45, 0, 'SOPORTE', '#7ff0c5');
    },
    vprofile: function (t) {
      var v = [0.7, 1.2, 2.3, 3.4, 4.6, 6.4, 5.1, 3.8, 2.4, 1.5, 0.8];
      for (var i = 0; i < v.length; i++) {
        var w = v[i] * (0.96 + 0.04 * Math.sin(t * 2 + i));
        box(-3.6 + w / 2, i * 0.52 + 0.2, 0, w, 0.4, 1.2, i === 5 ? Y : i >= 3 && i <= 7 ? V : D);
      }
      text(4.1, 2.95, 0, 'POC', Y, 14); text(-4.6, 4.2, 0, 'VAH', '#c9a8ff'); text(-4.6, 1.95, 0, 'VAL', '#c9a8ff');
      text(0, 6.3, 0, 'más largo = más contratos', W, 11);
    },
    tpo: function (t) {
      var rows = ['A', 'AB', 'ABF', 'ABCEF', 'BCDEF', 'CDE', 'DE', 'D'], cols = { A: P, B: '#ff8a3d', C: Y, D: G, E: B, F: V };
      var shown = 1 + Math.floor(loop(t, 9) * 8), order = 'ABCDEF';
      rows.forEach(function (r, i) {
        var n = 0;
        r.split('').forEach(function (ch) {
          if (order.indexOf(ch) >= shown) return;
          var x = -2.8 + n++ * 0.85, y = 0.4 + i * 0.66;
          box(x, y, 0, 0.7, 0.55, 0.7, cols[ch]); text(x, y + 0.27, 0.6, ch, '#0a0612', 13);
        });
      });
      text(3.4, 2.6, 0, 'una letra =', W, 11); text(3.4, 2.1, 0, '30 minutos', W, 11);
    },
    bookmap: function (t) {
      var shift = t * 1.4;
      for (var i = 0; i < 14; i++) for (var j = 0; j < 7; j++) {
        var wall = j === 5 ? 1 : j === 1 ? 0.75 : 0.12 + 0.1 * Math.sin((i + Math.floor(shift)) * 1.7 + j * 2.1);
        box(-4.2 + i * 0.65, j * 0.8 + 0.2, -1, 0.6, 0.7, 0.2 + wall, wall > 0.6 ? Y : wall > 0.5 ? '#ff8a3d' : '#243a8c', 0.95);
      }
      var pts = [];
      for (var k = 0; k <= 24; k++) pts.push([-4.3 + k * 0.36, 2.9 + 1.5 * Math.sin((k + shift * 2) * 0.34) + 0.25 * Math.sin((k + shift * 2) * 1.3), 0.4]);
      line(pts, W, 2); var h = pts[pts.length - 1]; ball(h[0], h[1], h[2], 0.22, G);
      text(0, 6.2, 0, 'amarillo = muro de órdenes esperando', Y, 11);
    },
    gex: function (t) {
      var v = [-1.2, -2.6, -3.8, -1.9, -0.6, 0.5, 1.6, 2.4, 4.2, 2.1, 1];
      v.forEach(function (n, i) {
        var w = Math.abs(n) * (0.95 + 0.05 * Math.sin(t * 2 + i));
        box(n < 0 ? -w / 2 : w / 2, i * 0.52 + 0.2, 0, w, 0.4, 1, n < 0 ? P : G);
      });
      slab(2.45, Y, 0.45, 9, 2.2);
      text(3.6, 4.55, 0.8, 'CALL WALL', '#7ff0c5'); text(-3.9, 1.45, 0.8, 'PUT WALL', '#ff8ab8'); text(3.6, 2.6, 0.8, 'GAMMA FLIP', Y);
    },
    bigtrades: function (t) {
      var pts = [[-4.4, 2.2, 0], [-3, 3, 0], [-1.8, 2.1, 0], [-0.4, 2.3, 0], [1, 3.6, 0], [2.4, 3.2, 0], [4.4, 5.2, 0]];
      var k = loop(t, 7); runner(pts, Math.min(1, k * 1.25), W, 0.16);
      [[-1.8, 2.1, 0.75, G, '165', 0.26], [1, 3.6, 0.5, G, '90', 0.55], [-3, 3, 0.4, P, '62', 0.18], [2.4, 3.2, 0.62, G, '124', 0.7]].forEach(function (b) {
        if (Math.min(1, k * 1.25) < b[5]) return;
        ball(b[0], b[1], b[2] === 0.4 ? -0.3 : 0.3, b[2] * (1 + 0.06 * Math.sin(t * 4)), b[3], 0.85); text(b[0], b[1], 0.9, b[4], '#0a0612', 13);
      });
      text(0, 0.6, 0, 'bola grande = una orden grande', W, 11);
    },
    footprint: function (t) {
      var rows = [['8', '2'], ['22', '35'], ['18', '96'], ['40', '180'], ['55', '61'], ['140', '33'], ['12', '4']];
      var hot = Math.floor(loop(t, 7) * 7);
      rows.forEach(function (r, i) {
        var y = 0.3 + i * 0.74, a = +r[0], b = +r[1];
        box(-1.25, y, 0, 2.3, 0.64, 0.5, a > b * 2 ? P : '#2a2444', 0.95);
        box(1.25, y, 0, 2.3, 0.64, 0.5, b > a * 2 ? G : '#2a2444', 0.95);
        text(-1.25, y + 0.32, 0.6, r[0], W, 13); text(1.25, y + 0.32, 0.6, r[1], W, 13);
        if (i === hot) box(0, y - 0.03, 0, 5, 0.05, 0.9, Y);
      });
      text(-3.9, 3, 0, 'venden', '#ff8ab8'); text(3.9, 3, 0, 'compran', '#7ff0c5');
    },
    delta: function (t) {
      var d = [1.2, 2, 0.7, -0.9, 1.6, -1.8, -2.4, -0.6, 1.1, 2.6];
      var shown = 1 + Math.floor(loop(t, 8) * 12);
      slab(3, W, 0.18);
      d.forEach(function (n, i) { if (i < shown) box(-4.05 + i * 0.9, n > 0 ? 3.05 : 3 + n, 0, 0.65, Math.abs(n), 0.8, n > 0 ? G : P); });
      text(0, 6.2, 0, 'arriba: compraron más · abajo: vendieron más', W, 11);
    },
    cvd: function (t) {
      var k = Math.min(1, loop(t, 7) * 1.3);
      runner([[-4.4, 3.4, 0], [-2.6, 4.6, 0], [-1.2, 3.9, 0], [0.6, 5.1, 0], [2, 4.5, 0], [4.4, 5.8, 0]], k, Y, 0.22);
      runner([[-4.4, 2.6, 0], [-2.6, 2.9, 0], [-1.2, 1.9, 0], [0.6, 2.2, 0], [2, 1.1, 0], [4.4, 0.5, 0]], k, B, 0.22);
      text(-4, 5.2, 0, 'PRECIO sube', Y); text(-4, 1.2, 0, 'CVD baja', B);
    },
    absorb: function (t) {
      for (var i = 0; i < 9; i++) box(-3.6 + i * 0.9, 4 + 0.05 * Math.sin(t * 8 + i), 0, 0.8, 0.5, 1.8, P);
      for (var j = 0; j < 12; j++) {
        var k = loop(t + j * 0.31, 2.4), y = k < 0.7 ? k / 0.7 * 3.7 : 3.7 - (k - 0.7) * 5;
        ball(((j * 41) % 66) / 10 - 3.3, y, ((j * 17) % 14) / 10 - 0.7, 0.17 + (j % 3) * 0.09, G, k < 0.7 ? 1 : 1 - (k - 0.7) * 3);
      }
      text(0, 5.3, 0, 'PARED QUE NO SE ROMPE', '#ff8ab8');
    },
    tape: function (t) {
      var k = loop(t, 6), fast = k > 0.55, n = fast ? 18 : 5;
      for (var i = 0; i < n; i++) {
        var q = loop(t * (fast ? 2.6 : 0.8) + i * 0.173, 1);
        ball(-4.5 + q * 6, 1 + ((i * 29) % 40) / 10, ((i * 13) % 20) / 10 - 1, 0.17, fast ? G : D);
      }
      candle(3.2, 2, fast ? 2 + (k - 0.55) * 8 : 2.3, fast ? 2.3 + (k - 0.55) * 8 : 2.6, 1.6, 0, 1);
      text(-1.5, 5.6, 0, fast ? '¡SE ACELERA!' : 'va lento…', fast ? G : W, 14);
    },
    auction: function (t) {
      box(-1.6, 1.6, 0, 5, 2.4, 2, V, 0.2);
      runner([[-4, 2, 0], [-3, 3.8, 0], [-2, 1.8, 0], [-1, 3.7, 0], [0, 2, 0], [0.8, 3.6, 0], [2, 4.4, 0], [3, 5.3, 0], [4.4, 6, 0]], loop(t, 8));
      text(-2.4, 0.9, 0, 'BALANCE (rango)', '#c9a8ff'); text(3.2, 3.6, 0, 'DESBALANCE', G);
    },
    vwap: function (t) {
      var a = [], p = [];
      for (var i = 0; i <= 30; i++) {
        var x = -4.5 + i * 0.3, m = 2.4 + i * 0.07;
        a.push([x, m, 0]); p.push([x, m + 1.5 * Math.sin(i * 0.55) * (1 - i / 60), 0]);
      }
      line(a, B, 4); runner(p, loop(t, 7), Y, 0.22);
      text(3.6, 3.6, 0, 'VWAP', B, 14);
    },
    imbalance: function (t) {
      [[20, 25], [18, 90], [22, 140], [15, 75], [60, 40]].forEach(function (r, i) {
        var y = 0.6 + i * 0.95, hit = r[1] > r[0] * 3, pulse = hit ? 0.75 + 0.25 * Math.sin(t * 4 - i) : 1;
        box(-1.2, y, 0, 2.2, 0.75, 0.5, '#2a2444'); box(1.2, y, 0, 2.2, 0.75, 0.5, hit ? G : '#2a2444', pulse);
        text(-1.2, y + 0.37, 0.6, r[0], W, 13); text(1.2, y + 0.37, 0.6, r[1], hit ? '#0a0612' : W, 13);
      });
      text(3.9, 2.8, 0, '3 seguidos', G); text(3.9, 2.3, 0, '= apilado', G);
    },
    cot: function (t) {
      [[1.4, 2.2, 3.1, 3.8, 4.6], [4.2, 3.6, 2.7, 2.1, 1.3]].forEach(function (s, j) {
        s.forEach(function (n, i) { box(-3 + i * 1.4 + j * 0.55, 0.1, j ? -0.7 : 0.7, 0.5, n * (0.95 + 0.05 * Math.sin(t * 2 + i)), 0.7, j ? P : G); });
      });
      text(0, 5.8, 0, 'posiciones de los grandes, semana a semana', W, 11);
    },
    risk: function (t) {
      var k = 0.5 + 0.5 * Math.sin(t * 1.6);
      box(-1.6, 0.2, 0, 1.8, 1.2, 1.8, P); box(1.6, 0.2, 0, 1.8, 2.4 + k * 2.4, 1.8, G);
      text(-1.6, 1.9, 0, 'riesgo', '#ff8ab8'); text(1.6, 5.6, 0, 'premio', '#7ff0c5');
    },
    candles: function (t) {
      var c = [[1.5, 3], [3, 2.2], [2.2, 3.9], [3.9, 3.3], [3.3, 5.2]];
      var shown = 1 + Math.floor(loop(t, 6) * 7);
      c.forEach(function (v, i) { if (i < shown) candle(-3 + i * 1.5, v[0], v[1], Math.max(v[0], v[1]) + 0.6, Math.min(v[0], v[1]) - 0.6, 0, 0.8); });
    },
    block: function (t) {
      box(0, 1, 0, 9, 1.1, 1.8, Y, 0.22);
      candle(-3.2, 2.1, 1.2, 2.4, 1, 0, 0.8); candle(-2, 1.3, 3.6, 3.9, 1.1, 0, 0.8); candle(-0.8, 3.6, 5, 5.3, 3.3, 0, 0.8);
      runner([[-0.4, 5, 0], [0.8, 3.8, 0], [1.8, 1.8, 0], [3, 3.4, 0], [4.4, 5.6, 0]], loop(t, 6));
      text(2.6, 0.5, 0, 'ORDER BLOCK', Y);
    },
    crt: function (t) {
      var k = Math.floor(loop(t, 7) * 4);
      slab(4.6, W, 0.2, 9, 1.4); slab(2, W, 0.2, 9, 1.4);
      candle(-2.6, 2.4, 4.2, 4.6, 2, 0, 1);
      if (k > 0) candle(0, 3.2, 2.6, 3.6, 0.8, 0, 1);
      if (k > 1) candle(2.6, 2.6, 4.4, 4.8, 2.4, 0, 1);
      text(-2.6, 5.4, 0, '1 rango', W); if (k > 0) text(0, 0.3, 0, '2 barrida', P); if (k > 1) text(2.6, 5.4, 0, '3 giro', G);
    },
    cubes: function (t) {
      [V, P, G, Y, B].forEach(function (c, i) { box(-3 + i * 1.5, 1 + 1.6 * Math.abs(Math.sin(t * 1.3 + i * 0.7)), (i % 2) - 0.5, 1.1, 1.1, 1.1, c); });
    },
    check: function (t) {
      var shown = Math.floor(loop(t, 5) * 5);
      for (var i = 0; i < 4; i++) {
        box(-1.8, 0.5 + i * 1.3, 0, 0.9, 0.9, 0.9, i < shown ? G : D);
        if (i < shown) text(-1.8, 0.95 + i * 1.3, 0.8, '✓', '#06140b', 18);
        box(1, 0.8 + i * 1.3, 0, 3.6, 0.3, 0.4, D);
      }
    },
    /* los tres ejemplos de Fabio */
    fabreversion: function (t) {
      box(0, 2, 0, 9, 2.4, 2, V, 0.18); slab(3.2, Y, 0.45);
      var k = loop(t, 8);
      runner([[-4.5, 3.2, 0], [-3.2, 2.3, 0], [-2, 3.6, 0], [-0.8, 2.2, 0], [0.4, 0.9, 0], [1.2, 1.7, 0], [2, 2.3, 0], [4.4, 3.2, 0]], k);
      if (k > 0.55) ball(0.4, 0.9, 0.3, 0.45, P, 0.75);
      text(3.6, 3.65, 0, 'POC = objetivo', Y); text(3.9, 4.75, 0, 'VAH', '#c9a8ff'); text(3.9, 1.6, 0, 'VAL', '#c9a8ff');
      if (k > 0.7) text(1, 0.4, 0, 'vuelve adentro → entrada', G);
    },
    fabmomentum: function (t) {
      box(-2, 1.2, 0, 4.6, 2.2, 2, V, 0.2); slab(6, G, 0.3);
      var k = loop(t, 8);
      runner([[-4.3, 1.6, 0], [-3.2, 3.2, 0], [-2.2, 1.5, 0], [-1, 3.1, 0], [-0.2, 2.2, 0], [0.8, 4.2, 0], [1.6, 3.6, 0], [4, 6, 0]], k);
      if (k > 0.68) { ball(0.8, 4.2, 0.3, 0.55, G, 0.8); text(2.4, 4, 0, 'big trades', G); }
      text(-2.4, 0.6, 0, 'BALANCE', '#c9a8ff'); text(2, 6.45, 0, 'siguiente nivel = objetivo', '#7ff0c5');
    },
    fababsorb: function (t) {
      var k = loop(t, 8);
      slab(1.6, Y, 0.4);
      runner([[-4.5, 5.6, 0], [-3, 3.8, 0], [-2.2, 4.4, 0], [-0.8, 1.8, 0], [0.2, 2.4, 0], [1, 1.75, 0], [2.2, 3.4, 0], [4.4, 5.4, 0]], k);
      if (k > 0.4) for (var i = 0; i < 5; i++) ball(-1.4 + i * 0.6, 1.2 + 0.1 * Math.sin(t * 6 + i), (i % 2) - 0.5, 0.2, P, 0.85);
      if (k > 0.75) ball(1, 1.75, 0.4, 0.55, G, 0.85);
      text(-3, 1, 0, '1 · absorben a los que venden', '#ff8ab8', 11); if (k > 0.75) text(2.8, 1.9, 0, '2 · entra la agresión', G, 11);
    }
  };

  /* ---------- motor ---------- */
  function shade(hex, f) {
    var n = parseInt(hex.slice(1), 16);
    return 'rgb(' + [n >> 16, (n >> 8) & 255, n & 255].map(function (v) { return Math.min(255, Math.round(v * f)); }).join(',') + ')';
  }
  var FACES = [ // vértices, brillo, normal
    [[0, 1, 2, 3], 1.0, [0, 0, 1]], [[5, 4, 7, 6], 0.55, [0, 0, -1]], [[4, 0, 3, 7], 0.6, [-1, 0, 0]],
    [[1, 5, 6, 2], 0.75, [1, 0, 0]], [[3, 2, 6, 7], 1.3, [0, 1, 0]], [[4, 5, 1, 0], 0.45, [0, -1, 0]]];
  var views = [];
  function View(canvas) {
    this.c = canvas; this.x = canvas.getContext('2d'); this.visible = false; this.turn = 0; this.seed = views.length * 1.7;
    var self = this, down = null;
    canvas.addEventListener('pointerdown', function (e) { down = { x: e.clientX, a: self.turn }; });
    addEventListener('pointermove', function (e) { if (down) self.turn = Math.max(-1.1, Math.min(1.1, down.a + (e.clientX - down.x) * 0.008)); });
    addEventListener('pointerup', function () { down = null; });
    addEventListener('pointercancel', function () { down = null; });
    new IntersectionObserver(function (e) { self.visible = e[0].isIntersecting; }).observe(canvas);
  }
  View.prototype.draw = function (time) {
    var c = this.c, x = this.x, w = c.clientWidth, h = c.clientHeight;
    if (!w || !h) return;
    var dpr = Math.min(devicePixelRatio || 1, 2);
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
    var scene = c._scene || S[c.dataset.scene];
    if (!scene) return;
    list = []; scene(time + (c.dataset.fixed ? 0 : this.seed));
    var calm = !!c._scene;
    var yaw = (calm ? -0.16 + Math.sin(time * 0.4) * 0.08 : -0.32 + Math.sin(time * 0.5 + this.seed) * 0.22) + this.turn, pitch = calm ? 0.18 : 0.3;
    var cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    var k = Math.min(w / 11.4, h / 7.6), dist = 20;
    function pr(p) {
      var X = p[0] * cy + p[2] * sy, Z = -p[0] * sy + p[2] * cy, Y0 = p[1] - 3;
      var Y1 = Y0 * cp - Z * sp, Z1 = Y0 * sp + Z * cp, f = dist / (dist - Z1);
      return [w / 2 + X * f * k, h / 2 - Y1 * f * k, Z1, f * k];
    }
    // rejilla del piso
    x.strokeStyle = 'rgba(150,160,255,.18)'; x.lineWidth = 1; x.beginPath();
    for (var g = -5; g <= 5; g += 1.25) {
      var a = pr([g, -0.1, -2]), b = pr([g, -0.1, 2]); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]);
    }
    for (var z = -2; z <= 2; z += 1) {
      var e = pr([-5, -0.1, z]), f = pr([5, -0.1, z]); x.moveTo(e[0], e[1]); x.lineTo(f[0], f[1]);
    }
    x.stroke();
    var draw = [], labels = [];
    list.forEach(function (o) {
      if (o.k === 'text') { labels.push(o); return; }
      if (o.k === 'ball') { var q = pr(o.p); draw.push({ z: q[2] + o.r, o: o, q: q }); return; }
      if (o.k === 'line') { var s = pr(o.p), u = pr(o.q); draw.push({ z: (s[2] + u[2]) / 2 + 0.3, o: o, s: s, u: u }); return; }
      var x0 = o.x - o.w / 2, x1 = o.x + o.w / 2, y0 = o.y, y1 = o.y + o.h, z0 = o.z - o.d / 2, z1 = o.z + o.d / 2;
      var v = [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]].map(pr);
      FACES.forEach(function (face) {
        var n = face[2], nz = -n[0] * sy + n[2] * cy, facing = n[1] * sp + nz * cp;
        if (facing <= 0) return; // cara de atrás
        var pts = face[0].map(function (i) { return v[i]; });
        draw.push({ z: (pts[0][2] + pts[1][2] + pts[2][2] + pts[3][2]) / 4, o: o, pts: pts, f: face[1] });
      });
    });
    draw.sort(function (a, b) { return a.z - b.z; });
    draw.forEach(function (d) {
      var o = d.o;
      x.globalAlpha = Math.max(0, Math.min(1, o.a == null ? 1 : o.a));
      if (d.pts) {
        x.beginPath(); d.pts.forEach(function (p, i) { x[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); x.closePath();
        x.fillStyle = shade(o.c, d.f); x.fill();
        x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = 1; x.stroke();
      } else if (o.k === 'ball') {
        var r = o.r * d.q[3], grad = x.createRadialGradient(d.q[0] - r * 0.35, d.q[1] - r * 0.4, r * 0.1, d.q[0], d.q[1], r);
        grad.addColorStop(0, '#fff'); grad.addColorStop(0.35, o.c); grad.addColorStop(1, shade(o.c, 0.4));
        x.shadowColor = o.c; x.shadowBlur = 14; x.fillStyle = grad;
        x.beginPath(); x.arc(d.q[0], d.q[1], r, 0, 6.283); x.fill(); x.shadowBlur = 0;
      } else {
        x.strokeStyle = o.c; x.lineWidth = o.lw; x.lineCap = 'round'; x.shadowColor = o.c; x.shadowBlur = 8;
        x.beginPath(); x.moveTo(d.s[0], d.s[1]); x.lineTo(d.u[0], d.u[1]); x.stroke(); x.shadowBlur = 0;
      }
    });
    x.globalAlpha = 1; x.textAlign = 'center'; x.textBaseline = 'middle';
    if (c.dataset.labels !== 'off') labels.forEach(function (o) {
      var q = pr(o.p), size = Math.max(9, Math.min(o.size * 1.15, o.size * w / 420));
      x.font = '800 ' + size + 'px "Segoe UI",system-ui,sans-serif';
      var half = x.measureText(String(o.s)).width / 2 + 3, px = Math.max(half, Math.min(w - half, q[0]));
      if (o.c !== '#0a0612' && o.c !== '#06140b') { x.lineWidth = 3; x.strokeStyle = 'rgba(8,6,20,.85)'; x.strokeText(o.s, px, q[1]); }
      x.fillStyle = o.c; x.fillText(o.s, px, q[1]);
    });
  };

  function scan(root) {
    Array.prototype.forEach.call((root || document).querySelectorAll('canvas.c3d'), function (c) {
      if (!c._v) { c._v = new View(c); views.push(c._v); }
    });
  }
  var last = 0;
  (function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden || now - last < 30) return;
    last = now;
    views.forEach(function (v) { if (v.visible) v.draw(now / 1000); });
  })(0);
  window.scan3d = scan; window.H3D = { box: box, ball: ball, line: line, text: text, candle: candle, scan: scan }; window.SCENES3D = Object.keys(S);
  scan();

  /* ---------- tarjetas que se inclinan ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('.tilt'), function (el) {
    el.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = 'perspective(900px) rotateX(' + (-py * 14) + 'deg) rotateY(' + (px * 16) + 'deg) translateY(-8px) scale(1.02)';
    });
    el.addEventListener('pointerleave', function () { el.style.transform = ''; });
  });

  /* ---------- botones que cambian el dibujo ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('[data-show]'), function (btn) {
    btn.addEventListener('click', function () {
      var root = btn.closest('.stage3d'), c = root.querySelector('canvas');
      c.dataset.scene = btn.dataset.show;
      root.querySelector('.say3d').textContent = btn.dataset.say;
      Array.prototype.forEach.call(root.querySelectorAll('[data-show]'), function (b) { b.classList.toggle('on', b === btn); });
    });
  });
})();

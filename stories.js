/* "Dame un ejemplo en 3D": dibujos narrados en tres momentos.
   Cada ejemplo de la web apunta a un dibujo (T) y trae su propia narración (MAP).
   El número es la posición del ejemplo en la página. Los que solo son charla no tienen dibujo. */
(function () {
  'use strict';
  var H; // motor 3D (hub3d.js), presente cuando se dibuja
  var G = '#2ee6a0', R = '#ff2e7e', Y = '#ffd43b', V = '#8b3dff', B = '#29b6ff', W = '#ffffff', D = '#5a5478', O = '#ff8a3d', M = '#c9a8ff';

  /* ---------- piezas; el último número es el momento (0, 1 o 2) en que aparecen ---------- */
  function P() { return { k: 'path', s: [].slice.call(arguments).map(function (s) { return s ? s.split(' ').map(function (p) { p = p.split(','); return [+p[0], +p[1]]; }) : []; }) }; }
  function L(y, s, c, at) { return { k: 'level', y: y, s: s, c: c || Y, at: at || 0 }; }
  function Z(a, b, s, c, at) { return { k: 'zone', a: a, b: b, s: s, c: c || V, at: at || 0 }; }
  function O_(x, y, c, s, at, r) { return { k: 'ball', x: x, y: y, c: c, s: s, at: at || 0, r: r || 0.35 }; }
  function C(x, o, c, at, s) { return { k: 'candle', x: x, o: o, cl: c, at: at || 0, s: s }; }
  function VP(x, y, w, at, s, c) { return { k: 'profile', x: x, y: y, w: w, at: at || 0, s: s, c: c }; }
  function BAR(x, h, c, at, s, base) { return { k: 'bar', x: x, h: h, c: c, at: at || 0, s: s, base: base || 0.2 }; }
  function TX(x, y, s, c, at) { return { k: 'text', x: x, y: y, s: s, c: c || W, at: at || 0 }; }
  function SW(y, at, c, s) { return { k: 'swarm', y: y, at: at || 0, c: c, s: s }; }   // bolitas golpeando un nivel
  var bell = [0.3, 0.7, 1.3, 1.8, 1.2, 0.6, 0.3];

  var T = {
    /* perfiles */
    sessions: function () { return [VP(-4.4, 2.6, bell, 0, 'lunes'), VP(-1.4, 1.8, bell, 1, 'martes'), VP(1.6, 0.9, bell, 1, 'miércoles'), L(3.45, 'VAH', M, 2), L(1.95, 'POC', Y, 2)]; },
    overlap: function () { return [VP(-4.4, 1, bell, 0, 'ayer'), VP(-1.2, 2.4, bell, 0, 'hoy'), Z(2.3, 2.8, 'VAL sobre el VAH anterior', Y, 1), P('', '0,4.4 1.5,2.6', '1.5,2.6 2.8,3.5 4.4,4.6'), L(3.4, 'POC', Y, 2)]; },
    regime: function () { return [Z(1.6, 3.6, 'misma zona: balance', V, 0), P('-4.4,2 -3.4,3.5 -2.4,1.8 -1.4,3.4', '-1.4,3.4 -0.6,1.9 0.4,3.2 1.2,2.4', '1.2,2.4 2.2,4.4 3,4 4.4,5.8'), TX(3, 2, 'sale con continuidad', G, 2)]; },
    accept: function () { return [VP(-2, 1.4, [0.25, 0.4, 2, 2.8, 3.1, 2.4, 1.9, 0.4, 0.25], 0, null, O), TX(2.6, 3, 'valor aceptado', O, 1), TX(2.6, 1.5, 'cola: intento fallido', M, 2), TX(2.6, 4.7, 'cola: intento fallido', M, 2)]; },
    pocup: function () { return [VP(-4.4, 0.6, bell, 0, 'día 1'), VP(-1.4, 1.7, bell, 1, 'día 2'), VP(1.6, 2.8, bell, 2, 'día 3'), P('', '-3.5,1.6 -0.5,2.7', '-0.5,2.7 2.5,3.8'), TX(0, 6, 'el POC sube', Y, 2)]; },
    flipdown: function () { return [VP(-4.6, 1.2, bell, 0), VP(-2.2, 2.2, bell, 0), VP(0.2, 2.3, [0.5, 1, 1.4, 1, 0.5], 1, 'contracción', D), VP(2.6, 0.8, bell, 2, 'da la vuelta', R)]; },
    closebreak: function () { return [VP(-4.2, 1.8, bell, 0, 'perfil anterior'), L(1.8, 'mínimo del perfil', R, 0), P('-1.6,3 -0.6,2.3', '-0.6,2.3 0.2,1.1 1,2.5', '1,2.5 2,2.2 3,0.9 4.3,0.6'), TX(0.2, 0.5, 'vuelve adentro: no cuenta', M, 1), TX(3.6, 0.2, 'cierra debajo: sí', R, 2)]; },
    defend: function () { return [VP(-4.6, 1.5, bell, 0), L(1.5, 'mínimo', Y, 0), P('-2.4,3.4 -1.4,1.7 -0.5,3', '-0.5,3 0.5,1.6 1.5,2.8', '1.5,2.8 2.6,4.2 4.4,5.4'), SW(1.3, 1, G, 'compradores defienden')]; },
    plan: function () { return [Z(1.4, 3.6, 'zona de valor', V, 0), L(3.6, 'VAH', M, 0), L(1.4, 'VAL', M, 0), P('-4.4,2.8 -3,1.5', '-3,1.5 -1,3.6 0,3', '0,3 1.4,4.8 2.4,4.4 4.4,5.8'), O_(-3, 1.5, G, 'compra', 1)]; },
    confluence: function () { return [L(2.4, 'nivel apilado', Y, 0), TX(-3, 1.8, 'ineficiencia', M, 0), TX(0, 1.3, 'delta máximo', M, 0), TX(3, 1.8, 'perfil', M, 0), P('-4.4,5 -2,4 -0.4,2.5', '-0.4,2.5 0.8,3.8 2,4.4', '2,4.4 3,2.6 4.4,0.8'), TX(2.4, 5.2, 'si aguanta: sigue', G, 1), TX(2.4, 0.4, 'si cierra debajo: cambia', R, 2)]; },
    merge: function () { return [VP(-4.4, 1.2, bell, 0, 'día 1'), VP(-2.2, 1.5, bell, 0, 'día 2'), VP(0.6, 1.2, [0.6, 1.3, 2.3, 3, 2.4, 1.5, 0.7, 0.3], 1, 'unidos', Y), Z(4, 4.7, 'gap', R, 2)]; },
    deltapoc: function () { return [VP(-4.4, 1, [0.5, 0.8, 1, 2.9, 1.1, 0.8, 0.5, 0.4], 0, 'delta del movimiento', B), L(1.95, 'POC de delta', Y, 1), P('-1,5.4 0.4,4.4', '0.4,4.4 1.6,2', '1.6,2 2.4,3.4 3,3 4.4,5')]; },
    ib: function () { return [Z(2, 3.6, 'IB: primeros 30 min', V, 0), P('-4.4,2.6 -3.4,3.6 -2.4,2 -1.4,3.1', '-1.4,3.1 -0.4,3.6 0.4,3.2 1.4,4.4', '1.4,4.4 2.4,4 4.4,5.6'), O_(1.4, 4.4, G, 'volumen a favor', 1), L(5.6, 'objetivo', G, 2)]; },
    effort: function () { return [L(1.6, 'tu nivel', Y, 0), P('-4.4,5.6 -3,3.6 -1.8,1.6', '-1.8,1.6 -1,2 -0.2,1.5 0.8,1.9', '0.8,1.9 2,3.8 3,3.4 4.4,5.4'), SW(1.1, 1, R, 'venden y no avanzan'), O_(1.4, 2.8, G, 'compras', 2)]; },
    discount: function () { return [VP(-4.4, 0.6, bell, 0), VP(-2.4, 1.6, bell, 0), L(2.1, 'VAL', M, 0), P('-0.8,3.4 0.2,2.6', '0.2,2.6 1.2,1', '1.2,1 2.4,2.8 3.2,2.5 4.4,4.6'), TX(1.6, 0.4, 'en descuento', G, 1)]; },
    /* posicionamiento */
    cot: function () { return [BAR(-3.6, 3.6, G, 0, 'largos'), BAR(-2.4, 1.6, R, 0, 'cortos'), BAR(0, 1.4, G, 1, 'esta semana'), BAR(1.2, 0.4, R, 1), P('', '', '2,1.5 3,2.6 3.6,2.3 4.5,4.6'), TX(3.2, 5.4, 'el precio responde', Y, 2)]; },
    cotnow: function () { return [BAR(-3.8, 2.2, G, 0, 'total'), BAR(-2.6, 3.8, R, 0), BAR(0.6, 3.2, G, 1, 'última semana'), BAR(1.8, 0.8, R, 1), TX(-3.2, 4.6, 'largo plazo: mandan cortos', M, 0), TX(1.2, 4.2, 'ahora compran fuerte', G, 2)]; },
    brake: function () { return [P('-4.4,1.2 -3,3.6 -2.2,3', '-2.2,3 -1,4.6 0,4 1,5', '1,5 1.8,4.6 2.4,4.9 4.4,1.4'), O_(-3, 4, R, 'venden un poco', 1, 0.3), O_(-1, 5, R, null, 1, 0.3), O_(1, 5.4, R, 'y otro poco', 1, 0.3), TX(3, 5.6, 'ya no hay quien compre', R, 2)]; },
    exitliq: function () { return [P('-4.4,2 -2,2.6 -0.6,2.4', '-0.6,2.4 0.6,5', '0.6,5 1.6,4.4 4.4,1'), O_(-3, 4.6, R, 'cortos grandes', 0, 0.55), TX(0.4, 5.7, 'noticia buena', G, 1), O_(1, 5, R, 'venden aquí', 2, 0.6)]; },
    /* ejecución */
    inside: function () { return [L(4.4, 'VAH de ayer', M, 0), L(1.6, 'VAL de ayer', M, 0), Z(1.6, 4.4, '', V, 0), P('-4.4,3 -3,3.8 -2,2.6', '-2,2.6 -0.8,4.3 0.2,3.2', '0.2,3.2 1.4,1.7 2.6,2.9 4.4,3'), L(3, 'POC: a donde regresa', Y, 2)]; },
    curve: function () { return [Z(0.8, 5.2, '', V, 0), L(5.2, 'VAH: caro', R, 0), L(0.8, 'VAL: barato', G, 0), P('-4.4,4.6 -3,3 -1.6,3.4', '-1.6,3.4 0,1', '0,1 1,2 2,1.7 4.4,4.4'), SW(0.5, 2, G, 'compradores acumulan')]; },
    battle: function () { return [L(2.2, 'zona', Y, 0), P('-4.4,5 -3,3.4 -1.6,2.3', '-1.6,2.3 -0.8,2.6 0,2.1 0.8,2.5', '0.8,2.5 2,4 3,3.6 4.4,5.4'), O_(-0.8, 3.3, R, '60', 1, 0.6), O_(0.2, 1.4, G, '65', 1, 0.65), TX(2.6, 1.8, 'ganan los compradores', G, 2)]; },
    trade: function () { return [L(2.6, 'entrada', W, 0), Z(1.6, 2.6, 'riesgo (stop)', R, 1), Z(2.6, 5.4, 'premio (objetivo)', G, 1), P('-4.4,4 -3,2.6', '-3,2.6 -1.8,3 -0.8,2.4', '-0.8,2.4 0.6,3.8 1.6,3.4 4.4,5.4'), O_(-3, 2.6, G, null, 0, 0.3)]; },
    breakeven: function () { return [L(2.2, 'entrada', W, 0), L(1.2, 'stop', R, 0), L(3.4, 'nivel de confirmación', Y, 0), P('-4.4,4 -3,2.2', '-3,2.2 -1.6,3.8', '-1.6,3.8 -0.4,2.9 0.4,3.6 1.4,2.2 2.6,1.4 4.4,0.6'), TX(-0.6, 4.6, 'stop sube a la entrada', G, 1), O_(1.4, 2.2, G, 'sales en cero', 2, 0.3)]; },
    swingfix: function () { return [P('-4.4,1 -2.6,4.6', '-2.6,4.6 -1.8,3.4 -1,4.2 -0.2,3.2', '-0.2,3.2 0.8,5.4 1.8,3.2 3,4.6 4.4,3.4'), TX(-4, 0.4, 'A', Y, 0), TX(-2.2, 5.2, 'B', Y, 0), VP(1.4, 2.2, [0.4, 0.9, 1.7, 1.1, 0.6], 1, 'perfil A → B', B), Z(3.2, 3.7, 'zona', Y, 2)]; },
    bigspeed: function () { return [L(2.4, 'nivel', Y, 0), P('-4.4,5 -3,3.6 -1.4,2.5', '-1.4,2.5 -0.8,2.6 -0.2,2.4', '-0.2,2.4 0.8,3.8 1.6,3.5 4.4,5.6'), O_(-0.4, 2.4, G, 'orden grande', 1, 0.75), BAR(-2.6, 1.8, G, 1, 'velocidad', 0.1), TX(2.6, 2.4, 'sale disparado', G, 2)]; },
    nospeed: function () { return [L(4, 'nivel', Y, 0), P('-4.4,1.4 -3,2.6 -1.6,3.9', '-1.6,3.9 -0.8,4.2 0,3.8', '0,3.8 1.4,3 2.4,3.3 4.4,1.2'), BAR(-3.4, 0.4, D, 0), BAR(-2.4, 0.3, D, 0), BAR(-1.4, 0.35, D, 1, 'poca velocidad'), BAR(-0.4, 0.25, D, 1), TX(2, 4.8, 'sin velocidad: no entres', R, 2)]; },
    pins: function () { return [Z(3.6, 4.2, 'zona a defender', Y, 0), P('-4.4,1.4 -2.8,3 -1.6,2.6', '-1.6,2.6 -0.2,3.9', '-0.2,3.9 1,3.5 2,4.8 4.4,5.8'), O_(-0.2, 3.9, G, '124', 1, 0.8), BAR(1.8, 2, G, 2, 'vela rápida', 0.1)]; },
    squeeze: function () { return [L(3, 'nivel importante', W, 0), L(5.4, 'siguiente nivel', Y, 0), P('-4.4,1.4 -3,2.8 -2,1.8 -1,2.9', '-1,2.9 0,3.6', '0,3.6 1,5.4 2,5'), SW(3.5, 0, R, 'cortos atrapados'), TX(1.8, 4.2, 'cierran a la fuerza', G, 2), O_(1, 5.4, Y, null, 2, 0.4)]; },
    recharge: function () { return [L(3.6, 'máximo de la sesión', W, 0), Z(2.8, 3.2, 'recarga 1', Y, 0), Z(1.6, 2, 'recarga 2', Y, 0), P('-4.4,0.8 -3,3.4', '-3,3.4 -2,2.9 -0.6,4.2 0.4,3.7', '0.4,3.7 1,4.4 2,4.1 4.4,5.8'), O_(-2, 2.9, G, null, 1, 0.3), O_(0.4, 3.7, G, null, 2, 0.3)]; },
    compress: function () { return [Z(1.6, 4.2, 'compresión', V, 0), SW(4.4, 0, G, 'compradores atascados'), P('-4.4,2 -3.2,3.8 -2.2,2.2 -1.2,3.5 -0.6,2.8', '-0.6,2.8 0.6,5.2', '0.6,5.2 1.6,4.2 2.4,4.4 4.4,6'), C(0.4, 2.8, 5.2, 1, 'vela agresiva'), O_(1.6, 4.2, G, 'test', 2, 0.35)]; },
    gap: function () { return [C(-3, 0.8, 2.2, 0), C(-1.6, 2.2, 3.6, 0), C(0, 4, 5, 1, 'micro gap'), Z(3.6, 4, 'hueco', Y, 1), C(1.6, 5, 5.9, 2, 'la siguiente'), TX(2.8, 3, 'si sigue: hay presión real', G, 2)]; },
    absorbtop: function () { return [L(4.4, 'techo', R, 0), P('-4.4,1 -3,4.2 -2.2,3.2', '-2.2,3.2 -1,4.3 0,3.4 0.8,4.2', '0.8,4.2 1.8,3 2.6,3.4 4.4,1'), SW(3.9, 1, G, 'compran y no pasan'), O_(1.8, 4.9, R, 'pasivos arriba', 1, 0.5), TX(3, 4.4, 'subasta fallida', R, 2)]; },
    lockin: function () { return [L(4.6, 'techo', R, 0), P('-4.4,2 -2.8,4.5', '-2.8,4.5 -1.6,2.6', '-1.6,2.6 -0.6,3.2 0.6,1.8 1.6,2.2 4.4,0.6'), O_(-2.8, 5.2, G, 'atrapados', 0, 0.4), O_(-2, 3.6, R, '165', 1, 0.75), TX(2.6, 3, 'el precio sí se mueve', R, 2)]; },
    retest: function () { return [Z(4, 4.6, 'zona de absorción', R, 0), P('-4.4,2.4 -3,4.3 -2,2', '-2,2 -0.6,4.2', '-0.6,4.2 0.2,3.8 0.8,4.1 2,2 4.4,0.6'), SW(3.6, 1, G, 'compran otra vez'), TX(1.6, 5.2, 'absorbidos de nuevo', R, 2)]; },
    walls: function () { return [L(2, 'entrada', W, 0), L(3.6, 'primer muro', Y, 0), L(5.2, 'segundo muro', Y, 0), P('-4.4,1 -3.2,2', '-3.2,2 -1.6,3.5 -0.8,2.8 0,3.6', '0,3.6 1.4,5.1 2.2,4.2 3.2,4.8 4.4,3'), O_(0, 3.6, G, 'parcial', 1, 0.35), O_(1.4, 5.1, G, 'parcial', 2, 0.35), TX(3.6, 2.2, 'vendedores mandan: fuera', R, 2)]; },
    weaken: function () { return [L(4.2, 'nivel', Y, 0), P('-4.4,1.4 -3.2,4.1 -2.4,2', '-2.4,2 -1,4.1 -0.2,2.6 1,4.1', '1,4.1 1.6,3.4 2.6,5 3.2,4.6 4.4,6'), TX(-3.2, 4.8, '1', W, 0), TX(-1, 4.8, '2', W, 1), TX(1, 4.8, '3', W, 1), TX(3, 3.4, 'se rompe', G, 2)]; },
    decision: function () { return [Z(1.2, 2.2, 'bloque', V, 0), Z(3.6, 4.4, 'bloque', V, 0), O_(-3, 1.7, V, 'venden', 0, 0.5), P('-4.4,3 -2.8,1.8', '-2.8,1.8 -1.4,2.8 -0.6,2.3 0.8,4', '0.8,4 1.8,3.7 4.4,5.8'), O_(-1.4, 1.5, V, null, 1, 0.45), TX(-2, 0.6, 'sin resultado', M, 1), O_(0.8, 4, G, 'con resultado', 2, 0.55)]; },
    wallbuy: function () { return [Z(1.6, 2.2, 'muro de compradores', G, 0), P('-4.4,4.6 -3,2.4', '-3,2.4 -2,3 -1.2,2.3 -0.4,3 0.4,2.3', '0.4,2.3 1.6,3.8 2.6,3.4 4.4,5.8'), SW(2.7, 1, R, 'venden sin resultado'), TX(3, 1.2, 'vela cierra alcista', G, 2)]; },
    swingdelta: function () { return [P('-4.4,0.8 -1.6,5.2', '-1.6,5.2 -0.2,4.4 1,2.5', '1,2.5 2,3 2.6,2.4 4.4,5.6'), VP(-4.4, 1.2, [0.3, 0.5, 2.4, 0.4, 0.8, 1.9, 0.7, 0.4], 0, 'perfil del swing', B), Z(2, 2.7, 'delta fuerte', Y, 1), SW(2.9, 2, R, 'venden sin romper')]; },
    howenter: function () { return [Z(1.8, 2.8, 'área', Y, 0), P('-4.4,5.4 -2.6,3.6', '-2.6,3.6 -1.4,2.6', '-1.4,2.6 -0.6,2.2 0.2,2.6 1.6,4.2 4.4,5.6'), O_(-1.4, 2.6, W, 'limit: primer toque', 1, 0.3), O_(0.2, 2.6, G, 'o con confirmación', 2, 0.35)]; },
    stubborn: function () { return [L(1.6, 'entrada', W, 0), L(4.8, 'objetivo', G, 0), P('-4.4,1.4 -3,1.6 -1,4.4', '-1,4.4 -0.2,3.6 0.6,4.3', '0.6,4.3 1.8,2.6 2.6,3 4.4,1'), O_(0.6, 4.3, G, 'sal aquí', 1, 0.4), SW(5, 1, R, 'ya mandan vendedores'), TX(3, 3.8, 'te quedaste: lo devuelves', R, 2)]; },
    stretch: function () { return [P('-4.4,0.8 -2,5.4', '-2,5.4 -1,4.8 0,5.2 1,4.6', '1,4.6 2,3.4 3,3.8 4.4,3'), TX(-3.4, 4.6, '+2 % en un día', Y, 0), TX(0.2, 6, 'al otro día: mirar', M, 1), TX(3, 2.2, 'como una liga: regresa', W, 2)]; },
    ibbias: function () { return [Z(2, 3.4, 'IB', V, 0), P('-4.4,2.4 -3,3.3 -2,2.1 -1,3', '-1,3 0.2,4.8', '0.2,4.8 1.2,3.6 2,3.9 4.4,5.8'), TX(1, 5.6, 'IB rompe arriba: solo compras', G, 1), O_(1.2, 3.6, G, 'compra', 2, 0.35), TX(-2.8, 5.2, 'no vendas el techo', R, 1)]; },
    rotate: function () { return [L(4.4, 'VAH', M, 0), L(1.6, 'VAL', M, 0), Z(1.6, 4.4, '', V, 0), P('-4.4,3 -3,4.3 -1.8,3', '-1.8,3 -0.6,1.6', '-0.6,1.6 0.6,3 1.4,2.6 3,4.3'), O_(-0.6, 1.6, G, 'máxima compra', 1, 0.55), TX(3.2, 5, 'objetivo 1:3', G, 2)]; },
    outliers: function () { return [VP(-4.4, 0.8, [0.5, 0.6, 2.9, 0.7, 0.6, 0.8, 2.6, 0.6, 0.4], 0, 'delta por precio', B), L(1.55, 'outlier', Y, 1), L(3.15, 'outlier', Y, 1), P('-1,2.6 0,3 0.8,2.3', '0.8,2.3 1.6,2.9 2.2,1.6', '2.2,1.6 3,2.8 3.6,2.4 4.4,3.1')]; },
    deltaslow: function () { return [C(-3.6, 5.4, 4.2, 0, '−18 %'), C(-2.2, 4.2, 3, 0, '−15 %'), C(-0.6, 3, 2.4, 1, '−4 %'), C(1.2, 2.4, 3.6, 2, '+10 %'), C(2.8, 3.6, 5, 2, '+17 %'), TX(0, 1, 'se frenan', Y, 1)]; },
    deltagas: function () { return [C(-3, 1, 1.6, 0, '0 %'), C(-1, 1.6, 2.4, 1, '+4 %'), C(1, 2.4, 4.4, 1, '+17 %'), C(3, 4.4, 4.7, 2, '+4 %'), TX(1, 5.6, 'acelera', G, 1), TX(3, 5.8, 'se detiene', R, 2)]; },
    vastairs: function () { return [VP(-4.6, 3.6, [0.4, 1, 0.5], 0, null, R), VP(-3.2, 2.8, [0.4, 1.1, 0.5], 0, null, R), VP(-1.8, 2, [0.5, 1.2, 0.5], 0, null, R), SW(1.3, 1, R, 'vendedores absorbidos'), VP(1, 2.4, [0.6, 1.4, 0.8], 2, 'sube', G), VP(2.8, 3.3, [0.5, 1.2, 0.7], 2, null, G)]; },
    flip1to1: function () { return [C(-3.4, 4.6, 3.4, 0), C(-2, 3.4, 2.4, 0), C(-0.4, 2.2, 3.8, 1, 'flip'), L(2.6, 'entrada en el VAL', W, 1), Z(1.6, 2.6, 'stop', R, 2), Z(2.6, 3.6, 'objetivo 1:1', G, 2), P('', '0.4,3.8 1.4,2.6', '1.4,2.6 2.4,3.1 4.4,3.8')]; },
    deeptrade: function () { return [Z(1.6, 2.4, 'área', Y, 0), L(5, 'otro lado del rango', W, 0), P('-4.4,4.6 -2.6,2.2', '-2.6,2.2 -1.6,2.6 -0.6,1.9 0.4,2.5', '0.4,2.5 1.6,4 2.4,3.7 4.4,5'), O_(-2.6, 1.4, R, 'ventas', 1, 0.6), O_(-0.6, 1.2, R, null, 1, 0.55), TX(2.6, 2, 'absorbidas: a favor', G, 2)]; },
    brakerev: function () { return [C(-3.4, 5.6, 4, 0, 'agresión'), C(-1.8, 4, 2.6, 0), C(0, 2.6, 2.3, 1, 'frenado'), C(1.8, 2.3, 3.8, 2, 'reversa'), C(3.4, 3.8, 5, 2), SW(1.4, 1, R, 'venden y no bajan')]; },
    valuemove: function () { return [VP(-4.4, 2.8, [0.4, 1, 0.6], 0, null, R), VP(-2.8, 2, [0.4, 1, 0.6], 0, null, R), C(-0.6, 2, 3, 1, 'delta a favor, rechazada'), VP(1, 2.4, [0.5, 1.4, 0.8], 2, 'el valor cambia', G), VP(2.8, 3.3, [0.5, 1.2, 0.6], 2, null, G)]; },
    protect: function () { return [Z(2, 2.8, 'valor de la ruptura', G, 0), P('-4.4,0.8 -3,2.2 -2,4.6', '-2,4.6 -1,3.6 0,4.5 0.8,3.2', '0.8,3.2 1.6,2.6 2.6,4.2 4.4,5.8'), TX(-0.6, 5.4, 'absorben arriba', R, 1), TX(3, 1.4, 'sigue defendido: no vendas', G, 2)]; },
    prof3: function () { return [VP(-4.2, 1, [0.5, 1.2, 2, 2.9, 2.2, 1.3, 0.6], 0, 'perfil', V), L(3.45, 'VAH', M, 1), L(2.15, 'POC', Y, 1), L(1.45, 'VAL', M, 1), P('-0.6,5.4 0.6,4.6', '0.6,4.6 1.6,3.6', '1.6,3.6 2.4,4.2 3,3.5 4.4,5.6')]; },
    fade: function () { return [L(4.4, 'nivel', Y, 0), P('-4.4,1 -2.6,4.3', '-2.6,4.3 -1.6,3.8 -0.8,4.4', '-0.8,4.4 0.4,3.4 1.4,3.8 4.4,0.8'), O_(-2.6, 4.3, W, 'fade: a ciegas', 0, 0.3), SW(4, 1, G, 'absorción'), O_(0.4, 3.4, R, 'confirmado', 2, 0.4)]; },
    supply: function () { return [Z(4.6, 5.3, 'oferta', R, 0), Z(1.8, 2.5, 'demanda', G, 0), P('-4.4,3 -3,4.7 -1.8,2.2 -1,3', '-1,3 0,1', '0,1 0.8,2.2 1.4,1.9 2.2,4 3,3.4 4.4,0.6'), TX(0.6, 0.4, 'demanda rota', R, 1), TX(3.2, 5.8, 'manda la oferta', R, 2)]; },
    book: function () { return [BAR(-3.8, 0.8, D, 0), BAR(-3, 0.7, D, 0), BAR(-2.2, 2.8, G, 0, 'grosor'), Z(3.6, 4, 'poco libro arriba', Y, 1), P('-4.4,3 -2,2.8', '-2,2.8 0,3.2', '0,3.2 1.4,4.6 2.4,4.4 4.4,5.8')]; },
    /* rango de apertura */
    orbmark: function () { return [Z(1.6, 4.4, 'primera media hora', V, 0), L(4.4, 'alto', W, 0), L(1.6, 'bajo', W, 0), L(3, 'medio', Y, 1), P('-4.4,2 -3.4,1.7 -2.2,3.4 -1,4.1', '-1,4.1 0,3.8', '0,3.8 1.4,4.4 2.4,4.2 4.4,5.6')]; },
    orbfail: function () { return [Z(1.6, 4.4, 'rango', V, 0), P('-4.4,3 -3,1.8 -2,3', '-2,3 -0.6,5 0.4,4', '0.4,4 1.6,3 4.4,0.8'), TX(-0.6, 5.8, 'rompe', G, 1), TX(1, 5, 'falla y vuelve', R, 2)]; },
    fixedfail: function () { return [L(5, 'swing fallido', R, 0), P('-4.4,2 -3,5.2 -2,3.6', '-2,3.6 -1,2 0,3 1,2.2', '1,2.2 2,3.4 3,2.9 4.4,1'), VP(-4.4, 2, [0.6, 1.2, 1.9, 1.3, 0.8, 0.5], 1, 'perfil desde ahí', B), L(3.5, 'VAH', M, 2), L(2.3, 'VAL', M, 2)]; },
    migrate: function () { return [Z(1.2, 2, 'tu zona', Y, 0), VP(-3.8, 2.4, [0.4, 1, 0.5], 0, null, D), VP(-2, 1.2, [0.5, 1.1, 0.5], 0, null, D), VP(-0.2, 1.3, [0.9, 1.3, 0.5], 1, 'llega', D), VP(1.6, 2.2, [0.5, 1.3, 0.7], 2, 'valor sube', G), VP(3.2, 3.2, [0.4, 1.2, 0.7], 2, null, G)]; },
    cvddiv: function () { return [P('-4.4,3.6 -2.6,4.6 -1.6,4', '-1.6,4 0.2,5.2', '0.2,5.2 1.2,4.4 4.4,2.4'), BAR(-4, 2.2, B, 0, 'CVD'), BAR(-2.6, 1.8, B, 0), BAR(0.2, 1, B, 1, 'CVD menor'), TX(0.2, 6, 'precio más alto', Y, 1), TX(3, 4.6, 'divergencia', R, 2)]; },
    cvdabs: function () { return [BAR(-3.8, 1, B, 0, 'CVD'), BAR(-2.4, 2.2, B, 1), BAR(-1, 3.4, B, 1), L(4.6, 'precio frenado', R, 0), P('-4.4,3.6 -3,4.5', '-3,4.5 -2,3.9 -0.8,4.5 0.2,4', '0.2,4 1.2,4.3 2.6,2.6 4.4,1.2'), TX(2, 5.6, 'compras absorbidas', R, 2)]; },
    zeros: function () { return [L(5.2, 'zona fuerte', R, 0), C(-3.6, 0.8, 2.4, 0, '140'), C(-2, 2.4, 3.7, 0, '60'), C(-0.4, 3.7, 4.5, 1, '8'), C(1, 4.5, 4.9, 1, '1'), C(2.4, 4.9, 3.4, 2, 'giro'), C(3.8, 3.4, 2, 2)]; },
    virgin: function () { return [Z(1.2, 1.9, 'virgen', G, 0), Z(4, 4.7, 'muy tocada', R, 0), P('-4.4,3 -3,4 -2,3 -1,4.1 0,3 0.8,4', '0.8,4 1.8,1.8 2.6,3.4', '2.6,3.4 3.2,4.2 3.6,4 4.4,5.6'), TX(1.8, 0.5, 'primer toque: reacciona', G, 1), TX(2.8, 6, 'gastada: pide más', R, 2)]; },
    openin: function () { return [Z(1.6, 4.4, 'valor de ayer', V, 0), L(4.4, 'VAH', M, 0), L(1.6, 'VAL', M, 0), O_(-4.2, 3, W, 'abre', 0, 0.3), P('-4.2,3 -2.6,4.2', '-2.6,4.2 -0.8,1.8 0.8,4.2', '0.8,4.2 2,5.2 2.8,4.5 4.4,6'), TX(-1, 0.6, 'rota', M, 1), TX(3, 3.4, 'o rompe y retestea', G, 2)]; },
    openout: function () { return [Z(1.6, 4, 'valor de ayer', V, 0), O_(-4, 5.4, W, 'abre fuera', 0, 0.3), P('-4,5.4 -2.6,5', '-2.6,5 -1.4,3.6 -0.4,3.9', '-0.4,3.9 1,2.6 2,3 4.4,1.6'), TX(-1, 2.8, 'entra y se queda', Y, 1), TX(3, 0.8, 'recorre toda el área', G, 2)]; },
    pullback: function () { return [P('-4.4,1 -2.6,4.8', '-2.6,4.8 -1,2.8', '-1,2.8 0.2,4 1,3.6 4.4,6'), VP(-4.4, 1.4, [0.4, 0.7, 2, 0.8, 0.5, 0.3], 1, 'perfil de la pierna', B), L(2.55, 'POC', Y, 1), SW(2.2, 2, R, 'absorción')]; },
    /* ICT, order blocks y CRT */
    topdown: function () { return [L(4.6, 'máximo de Londres', R, 0), P('-4.4,1.4 -3,4.4 -2,3 -1,4.5 0,3.2', '0,3.2 1.2,5.4', '1.2,5.4 2,4.2 4.4,1'), TX(-2, 5.4, 'máximos iguales', W, 0), TX(1.2, 6, 'barrida', Y, 1), TX(3.4, 3.4, 'ahora sí', R, 2)]; },
    vwapreact: function () { return [L(3, 'VWAP', B, 0), L(4.4, 'POC de ayer', Y, 0), P('-4.4,1.6 -3,3.2 -2,2.6', '-2,2.6 -0.4,4.4', '-0.4,4.4 0.6,3.1 1.6,3.8 2.6,3.2 4.4,5'), TX(1.8, 5.2, 'mira cómo reacciona', W, 2)]; },
    smt: function () { return [L(4, 'máximos', R, 0), P('-4.4,1.6 -3,4 -2,2.6', '-2,2.6 -0.6,4.8', '-0.6,4.8 0.4,4 4.4,1'), TX(-2.8, 5.4, 'NQ y S&P', W, 0), TX(0.2, 5.8, 'NQ barre; S&P no', Y, 1), TX(3, 3.6, 'divergencia SMT', R, 2)]; },
    vwaps: function () { return [L(3.6, 'VWAP sesión', B, 0), L(2.4, 'VWAP diaria', M, 0), L(1.2, 'VWAP semanal', Y, 0), P('-4.4,5.6 -2.8,3.7', '-2.8,3.7 -2,4.2 -0.8,2', '-0.8,2 0,2.6 1.4,1.3 2.4,1.8 4.4,1'), TX(2.4, 3, 'rompe y no la defienden', R, 2)]; },
    ob: function () { return [C(-3.6, 3.4, 2.2, 0, 'última vela contraria'), C(-2.2, 2.2, 4, 0), C(-0.8, 4, 5.4, 0), Z(2.2, 3.4, 'order block', Y, 1), P('', '0,5.4 1,4.4 1.8,4.8', '1.8,4.8 2.8,3 3.4,3.4 4.4,5.6'), TX(2.4, 1.4, '¿hay volumen dentro?', W, 2)]; },
    obfail: function () { return [C(-3.6, 3.4, 2.6, 0), C(-2.4, 2.6, 3.6, 0), Z(2.6, 3.4, 'order block', Y, 0), BAR(-3.6, 0.5, D, 1, 'poco volumen'), BAR(-2.4, 0.4, D, 1), P('-1.6,3.6 -0.6,4.4', '-0.6,4.4 0.6,3.6', '0.6,3.6 1.6,3 4.4,0.6'), TX(3, 2.4, 'se rompe', R, 2)]; },
    obwork: function () { return [C(-3.6, 3.6, 2.2, 0), Z(2.2, 3.6, 'order block', Y, 0), BAR(-3.6, 1.7, R, 1, '−207 atrapado', 0.1), C(-2.2, 2.2, 4, 2), BAR(-2.2, 2, G, 2, '+274', 0.1), C(-0.8, 4, 5.4, 2), P('', '', '0,5.4 1.2,3.6 2,4 4.4,6')]; },
    obentry: function () { return [Z(2, 3.2, 'order block', Y, 0), VP(-4.4, 1.9, [0.6, 2.4, 1, 0.6], 0, 'volumen', B), P('-2,5.6 -0.4,4', '-0.4,4 0.6,2.5', '0.6,2.5 1.4,2.2 2.4,3.6 4.4,5.4'), O_(0.6, 2.5, W, '1) límite', 1, 0.3), C(2, 2.2, 3.8, 2, '2) envolvente')]; },
    obtwo: function () { return [Z(1.4, 2.2, 'bloque 1', D, 0), Z(2.5, 3.3, 'bloque 2', D, 0), VP(-4.4, 1.4, [0.4, 0.9, 1.3, 2.8, 2.1, 0.8, 0.5], 1, 'volumen de los dos', B), Z(2.2, 2.7, 'aquí', Y, 2), P('-1,5.6 0.4,4.2', '0.4,4.2 1.4,3.8', '1.4,3.8 2.2,2.4 3,3.2 4.4,5.4')]; },
    dom: function () { return [BAR(-4, 1.4, G, 0, 'compras esperando'), BAR(-3, 2.4, G, 0), BAR(1.6, 2.6, R, 0, 'ventas esperando'), BAR(2.6, 1.5, R, 0), P('-1.6,3 -0.8,3.4', '-0.8,3.4 -0.2,4.4 0.4,4', '0.4,4 1,5 1.8,4.6 3,5.8'), SW(4.6, 1, G, 'ejecutadas'), VP(3.4, 1, [0.4, 0.9, 1.2, 0.6], 2, 'perfil', V)]; },
    stops: function () { return [L(2.4, 'mínimo', Y, 0), P('-4.4,4.4 -3,2.6 -2,4 -1,2.8', '-1,2.8 0.2,1.4', '0.2,1.4 1.4,3 2.2,2.6 4.4,5.4'), SW(1.2, 0, R, 'stops de compradores'), TX(1, 0.3, 'se activan: ventas', R, 1), O_(0.2, 1.4, G, 'alguien las compra', 2, 0.5)]; },
    bear3: function () { return [Z(3.4, 5, 'valor de ayer', V, 0), L(4.2, 'POC', Y, 0), O_(-4, 2.6, W, 'abre debajo', 1, 0.3), P('-4.4,4.4 -4,2.6', '-4,2.6 -2.4,3 -1,4.15', '-1,4.15 0.4,3 1.2,3.4 4.4,0.6'), Z(0.6, 1.4, 'ineficiencia', R, 2), TX(0.6, 5.6, 'rechaza', R, 2)]; },
    fractal: function () { return [C(-3.4, 2, 4.6, 0, 'diaria'), C(-0.6, 2.4, 3.6, 1, 'H4'), C(0.4, 3.6, 3, 1), C(2.4, 2.8, 3.4, 2, 'M15'), C(3.2, 3.4, 3.1, 2), C(4, 3.1, 3.9, 2)]; },
    turtle: function () { return [L(4.4, 'alto del rango', W, 0), L(1.6, 'bajo del rango', W, 0), P('-4.4,3 -3,4.2 -2,2 -1,3', '-1,3 0,0.9', '0,0.9 1,2.4 2,2 4.4,4.4'), TX(0, 0.3, 'sale y falla', R, 1), O_(1, 2.4, G, 'entrada', 2, 0.35)]; },
    liqorders: function () { return [L(2, 'liquidez', Y, 0), P('-4.4,4.4 -3,1.6', '-3,1.6 -1.6,2.8 -0.4,1.6', '-0.4,1.6 1,3 2,2.6 4.4,4.8'), O_(-3, 0.9, R, 'ventas fuertes', 0, 0.65), O_(-0.4, 0.9, R, 'otra vez', 1, 0.6), TX(2.4, 1, 'y no baja', G, 2)]; },
    tohigh: function () { return [L(4.8, 'alto del rango', W, 0), L(1.6, 'liquidez', Y, 0), P('-4.4,3 -3,1.2 -2,2.4', '-2,2.4 -1,1.3 0.2,2.6', '0.2,2.6 1.4,3.6 2.2,3.2 4.4,4.8'), TX(-3, 0.5, 'toma 1', M, 0), TX(-1, 0.5, 'toma 2', M, 1), TX(3.4, 5.6, 'objetivo', G, 2)]; },
    fvg: function () { return [C(-3.6, 4.6, 2, 0), O_(-3, 1.4, R, 'ventas absorbidas', 0, 0.55), C(-1.6, 2, 3, 1), C(0, 3, 4.8, 1), Z(3, 3.8, 'FVG', Y, 1), BAR(2, 1, G, 2, null, 1), BAR(2.8, 1.6, G, 2, 'imbalances', 1), BAR(3.6, 2.2, G, 2, null, 1)]; },
    kiss: function () { return [C(-3.4, 2, 4.4, 0, '1 rango'), C(-1.2, 2.8, 2.6, 1, '2 toma'), O_(-1.2, 1.2, R, null, 1, 0.3), C(1, 2.6, 3, 2, '3 retroceso'), P('', '', '1.4,3 2.2,2.3 4.4,5.4')]; },
    breakout: function () { return [L(3.6, 'máximo', W, 0), P('-4.4,1.4 -3,3 -2,2.4', '-2,2.4 -0.4,5', '-0.4,5 0.8,3.8 1.6,4 4.4,6'), O_(-0.8, 4.4, G, 'big trades', 1, 0.6), Z(3.4, 4, 'zona protegida', G, 2), O_(0.8, 3.8, G, 'compra el retesteo', 2, 0.35)]; },
    failcrt: function () { return [L(4.4, 'extremo', Y, 0), P('-4.4,2 -3,5.2 -2,3.4', '-2,3.4 -1,2.4 -0.2,3', '-0.2,3 1,4.8 2,4.6 4.4,6'), TX(-3, 5.9, 'barre y regresa', G, 0), TX(2.6, 3.6, 'barre y se queda', R, 2)]; },
    fifty: function () { return [L(5, 'alto', W, 0), L(1, 'bajo', W, 0), L(3, '50 %', Y, 0), P('-4.4,1.2 -3,2.2 -1.6,3', '-1.6,3 -0.6,2.4 0.2,3.1', '0.2,3.1 1.6,4 2.4,3.6 4.4,5'), VP(-4.4, 2.6, [0.6, 1.8, 0.8], 1, '¿hay POC?', B), TX(2.4, 2, 'rompe o gira según el volumen', W, 2)]; }
  };

  /* ---------- qué dibujo y qué se narra en cada ejemplo ---------- */
  function n(t, a, b, c) { return { t: t, say: [a, b, c] }; }
  var MAP = { fundamentos: {
    0: n('sessions', 'Cada día de la sesión cash se dibuja con su propio perfil. Este es el del lunes: una campana con el volumen de cada precio.', 'Ahora martes y miércoles. Fíjate en dónde queda cada campana comparada con la anterior.', 'Aquí cada campana está más abajo: el valor se está construyendo hacia abajo.'),
    1: n('sessions', 'El lunes el mercado construye su zona de valor arriba.', 'Los días siguientes la zona de valor queda más baja que la anterior. Eso es un shift bajista.', 'Del día que hizo el cambio te quedan dos zonas sensibles: su VAH y, sobre todo, su POC.'),
    2: n('overlap', 'Tenemos el perfil de ayer y el de hoy, que se construyó más arriba.', 'El VAL de hoy cae justo sobre el VAH de ayer: dos niveles en el mismo sitio. Esa es la zona buena.', 'Si el precio vuelve ahí y aguanta, el primer objetivo es el POC y después el VAH.'),
    3: n('cot', 'El COT muestra cuántos contratos tienen los grandes especuladores: largos en verde, cortos en rosa.', 'Lo que se mira es el cambio de esta semana: aquí sumaron muchos más largos que cortos.', 'Con eso se arma la idea de la semana: sesgo alcista. El precio puede tardar en responder.'),
    4: n('cot', 'Primero se mira la última publicación del COT.', 'Si hay un movimiento agresivo de contratos, como esta barra verde grande, hay una historia que seguir.', 'El precio puede acompañar después. Si las barras fueran iguales, el COT no diría nada.'),
    5: n('cotnow', 'A la izquierda está la exposición total: a largo plazo dominan los cortos.', 'A la derecha, el cambio de la última semana: compras mucho más grandes que ventas.', 'El fondo dice una cosa y el acelerador de ahora dice otra. Las dos cuentan para tu plan.'),
    7: n('brake', 'Los grandes no construyen su posición en un minuto: les toma semanas.', 'Por eso el COT muestra lo que quieren hacer, no el segundo exacto en que el precio girará.', 'El giro llega más tarde, cuando su posición ya pesa más que quienes siguen empujando.'),
    8: n('brake', 'El precio viene subiendo y los grandes quieren salir.', 'No venden todo junto. Venden un poco en cada techo, y el precio todavía sigue un tramo.', 'Como un auto que frena: cuando ya no quedan compradores suficientes, se da la vuelta.'),
    9: n('regime', 'Se mira el perfil de largo plazo. Aquí el precio lleva tiempo encerrado en la misma zona.', 'Eso es balance o rotación: lo que funciona son las reversiones desde los extremos.', 'Cuando sale y sigue, cambia el régimen: ahora se opera a favor de la salida.'),
    10: n('accept', 'Este es un perfil visto por dentro.', 'La parte gruesa, en naranja, es donde el mercado aceptó negociar: ahí hay valor.', 'Las puntas delgadas son intentos que nadie aceptó, como un departamento caro que nadie compra.'),
    11: n('pocup', 'Primer día: el perfil y su POC, el precio con más volumen.', 'Segundo día: el valor se acepta más arriba y el POC sube.', 'Si sube día tras día, la acumulación está funcionando. No hay que adivinar nada.'),
    12: n('flipdown', 'Los perfiles vienen subiendo, uno encima del otro.', 'Luego aparece una contracción: un perfil pequeño, el mercado se aprieta.', 'Y por primera vez el siguiente perfil se construye hacia abajo. Eso es el flip.'),
    13: n('closebreak', 'Este es el perfil anterior. Su mínimo es la línea que importa.', 'El precio lo rompe, pero regresa adentro antes de cerrar. Eso todavía no cambia nada.', 'Solo cuando la sesión cash rompe y cierra por debajo de todo el perfil, cambia el profile framing.'),
    14: n('defend', 'El perfil viene alcista y el precio baja a probar el mínimo.', 'Lo intentan dos veces, y las dos veces los compradores lo defienden.', 'No hubo cierre abajo, así que el perfil sigue alcista. Vender ahí era ir en contra.'),
    15: n('plan', 'El perfil es alcista y marcas su zona de valor.', 'El plan es comprar en la parte baja, el VAL, y buscar la parte alta, el VAH.', 'Y si hay fuerza, una extensión más arriba. No se vende el techo hasta ver un cierre por debajo.'),
    16: n('confluence', 'Aquí coinciden tres cosas en el mismo precio: una ineficiencia, el delta máximo y el perfil.', 'El precio llega al nivel y aguanta: se espera continuación.', 'Pero si la sesión cash cierra debajo, la idea cambia. Por eso se pone una alerta ahí.'),
    17: n('confluence', 'Marcas el nivel antes de que el precio llegue.', 'Escenario uno: el nivel aguanta y el movimiento continúa.', 'Escenario dos: la sesión cierra por debajo y la semana pasa a ser corta. Los dos ya estaban pensados.'),
    18: n('merge', 'Dos días con su valor en la misma zona.', 'Si el segundo cierra dentro del anterior, se unen en un solo perfil: esa es la zona que van a proteger.', 'Un gap es un hueco sin negociar entre ese valor y la apertura. También se marca.'),
    19: n('deltapoc', 'Este perfil muestra la agresión, el delta, de todo el movimiento.', 'El precio con más delta es el POC de delta, y se marca como nivel.', 'Cuando el precio vuelve ahí es donde más a menudo hay rechazo.'),
    20: n('ib', 'Los primeros 30 minutos forman el IB: su máximo y su mínimo.', 'El precio sale por arriba con volumen a favor, y coincide con el COT y el perfil.', 'Con las tres cosas alineadas se usa el order flow para el momento de entrar.'),
    21: n('effort', 'El precio cae con fuerza hacia tu nivel. No compres mientras cae.', 'Abajo siguen vendiendo, pero el precio ya no avanza: mucho esfuerzo, poco resultado.', 'Luego los compradores mueven el precio con facilidad. Ahí tu lado tomó el control.'),
    22: n('discount', 'El perfil viene alcista: cada zona de valor más arriba.', 'La sesión cierra por debajo del VAL: el precio quedó barato dentro de la tendencia.', 'Desde ese descuento es probable el rebote.'),
    24: n('exitliq', 'Esa semana los grandes especuladores ya están sumando cortos.', 'Sale una noticia positiva y la gente corre a comprar.', 'Esas compras les sirven a los grandes para vender. El precio termina cayendo.')
  }, modelos: {
    0: n('inside', 'Estas líneas son el valor de ayer: VAH arriba y VAL abajo.', 'Hoy el precio se mueve y cierra dentro de esa zona: eso es balance.', 'En balance no se persigue la tendencia: se busca que el precio regrese al centro, al POC.'),
    1: n('regime', 'Primero miras el perfil: ¿en qué estado está el mercado?', 'Si está encerrado en la misma zona, juegas reversiones.', 'Si sale y sigue, juegas a favor de la ruptura.'),
    2: n('curve', 'La zona de valor es como una curva: arriba es caro, abajo es barato.', 'El precio baja hasta el VAL: estás abajo en la curva.', 'Ahí los compradores suelen ir acumulando, y por eso es mejor lugar para comprar.'),
    3: n('battle', 'El precio llega a la zona que marcaste.', 'Chocan vendedores y compradores agresivos: 60 contratos contra 65. Todavía no entres.', 'Cuando un lado gana claramente y el precio se mueve, ahí está tu entrada.'),
    4: n('trade', 'La entrada se hace en la zona, después de ver quién ganó.', 'El stop va debajo, en rojo, y el objetivo arriba, en verde. Se deciden antes de entrar.', 'Arriesgas poco para ganar varias veces eso.'),
    6: n('breakeven', 'Entras con tu stop debajo.', 'El precio avanza y deja atrás el nivel donde absorbieron a los contrarios: subes el stop a la entrada.', 'Si se regresa, sales en cero. No perdiste nada.'),
    8: n('swingfix', 'El precio hace un impulso del punto A al punto B.', 'Trazas un perfil solo sobre ese tramo: ahí ves su zona de valor.', 'Eso te da una zona nueva de balance donde buscar entradas.'),
    9: n('swingfix', 'Con la sesión sola tendrías una o dos oportunidades.', 'Si trazas un perfil fijo sobre cada impulso, aparecen nuevas zonas.', 'Así puedes tener varias oportunidades en el mismo día.'),
    10: n('bigspeed', 'El precio llega a tu nivel.', 'Aparece una orden grande y, a la vez, la velocidad de la cinta se dispara en la misma dirección.', 'Tamaño más velocidad: el precio sale con fuerza. Esa es la confirmación.'),
    11: n('nospeed', 'El precio sube a probar el nivel.', 'Mira las barras de velocidad: casi no hay actividad.', 'Sin velocidad la ruptura no tiene con qué seguir. No hay trade.'),
    12: n('bigspeed', 'Primero identifica el nivel en el gráfico.', 'Después busca la burbuja grande y la barra de velocidad en el mismo lugar.', 'Y confirma que el precio reaccionó a favor.'),
    13: n('pins', 'Hay una zona que los participantes deben defender.', 'De golpe entra una sola orden de 124 contratos.', 'Los que iban en contra quedan atrapados y el precio sale.'),
    14: n('pins', 'La zona está marcada y el precio se acerca.', 'Entra la burbuja de 124 contratos.', 'En esa misma vela la barra de velocidad se pone verde: tamaño y velocidad juntos.'),
    15: n('squeeze', 'Los vendedores apuestan a que el nivel aguanta.', 'El precio lo rompe con participación.', 'Sus stops se activan: tienen que comprar para salir, y eso empuja rápido hasta el siguiente nivel.'),
    16: n('recharge', 'La línea blanca es el máximo de la sesión, y abajo hay dos zonas de batalla.', 'Primer trade desde la primera zona, buscando romper el máximo.', 'Con la ganancia del primero puedes volver a intentar si el precio regresa a la zona.'),
    17: n('compress', 'El precio se aprieta: compradores atascados arriba y vendedores atascados abajo.', 'Sale una sola vela muy agresiva y rompe la compresión.', 'Después el precio vuelve a probar la salida, y ahí está la entrada.'),
    18: n('gap', 'El precio viene subiendo vela tras vela.', 'Hay tanta presión que queda un micro hueco entre dos velas.', 'Lo importante es la vela siguiente: si confirma la dirección, la presión es real.'),
    19: n('breakeven', 'Entraste con precisión cerca del nivel.', 'El precio lo limpia: mueves el stop a la entrada, riesgo cero.', 'Si después se regresa, el análisis quedó invalidado y sales sin perder.'),
    20: n('trade', 'La compra entra en la zona donde absorbieron a los vendedores.', 'El stop queda detrás de la zona y el objetivo en el siguiente nivel.', 'El precio respeta la zona y avanza hacia el objetivo.'),
    21: n('absorbtop', 'El precio llega al techo.', 'Muchos compradores agresivos empujan, pero órdenes pasivas reciben todo y no pasa.', 'La subasta falló: el precio se da la vuelta.'),
    22: n('lockin', 'Arriba quedaron compradores atrapados.', 'Entran vendedores agresivos, con una orden de 165 contratos.', 'Y esta vez el precio sí se mueve. Su esfuerzo tiene resultado: absorción confirmada.'),
    23: n('retest', 'Ya sabes que en esta zona absorbieron a los compradores.', 'El precio regresa y vuelven a comprar con ganas.', 'Otra vez los absorben. Ese re-test es el mejor momento para vender.'),
    24: n('trade', 'Marcas la entrada en el nivel.', 'El stop es corto, de 42 ticks, y el objetivo grande, de 205 ticks. El dibujo lo muestra como compra; en una venta es igual, pero al revés.', 'Arriesgas uno para buscar casi cinco.'),
    25: n('walls', 'Ya estás dentro del trade.', 'El primer objetivo es el primer nivel donde hubo órdenes esperando.', 'El siguiente es el muro de más arriba. Se marcan mirando dónde el mercado rechazó antes.'),
    26: n('weaken', 'Primer ataque al nivel: aguanta.', 'Segundo y tercer ataque: cada vez quedan menos órdenes defendiendo.', 'Al final el nivel cede.'),
    27: n('decision', 'Las cajas marcan donde el mercado tomó una decisión.', 'Burbujas moradas: vendedores que entraron y no movieron el precio.', 'Burbuja verde: compradores que sí lograron resultado. Ellos mandan.'),
    28: n('wallbuy', 'El precio baja a una zona con compradores esperando.', 'Los vendedores agresivos quedan absorbidos: venden y no baja.', 'Los compradores logran cerrar la vela al alza y rompen el nivel.'),
    29: n('wallbuy', 'El precio vuelve a testear la zona.', 'Entran 97 contratos vendedores, después 75 más, y ninguno consigue bajarlo.', 'La agresión no tiene resultado: el muro aguanta y el precio sube.'),
    30: n('trade', 'La entrada va sobre el área que aguantó.', 'El stop queda corto, debajo del área. El objetivo, en el siguiente nivel.', 'Con un stop tan corto, el mismo movimiento vale varias veces el riesgo.'),
    32: n('swingdelta', 'Primero un día con dirección: un impulso claro.', 'Sobre ese swing trazas el perfil y marcas donde estuvo el delta más fuerte.', 'Esa es la mejor zona de demanda para cuando el precio regrese.'),
    33: n('swingdelta', 'Paso uno: el perfil del swing, con su POC y sus deltas grandes.', 'Paso dos: el precio regresa a esa zona.', 'Y se espera la absorción: venden, no rompen, y el precio vuelve a subir.'),
    34: n('wallbuy', 'El precio regresa a la zona de compradores.', 'Los vendedores golpean el muro con muchos contratos y no lo mueven.', 'Ese golpe al muro es la señal: el precio se va a favor.'),
    35: n('howenter', 'Ya tienes el área calificada.', 'Forma uno: orden limit en el primer toque. Mejor precio, pero a veces no te llena.', 'Forma dos: esperar la confirmación y entrar cuando ya gira.'),
    36: n('breakeven', 'Entras y marcas un nivel cercano de confirmación.', 'El precio lo toca: subes el stop a la entrada.', 'Si la ruptura no continúa, sales en cero. El intento fue gratis.'),
    37: n('walls', 'El trade va a favor.', 'En cada muro sacas un poco de ganancia.', 'Cuando los vendedores empiezan a tener resultado, cierras el resto sin esperar más.'),
    38: n('stubborn', 'Vas ganando y el objetivo está cerca.', 'El mercado ya muestra lo contrario: ese era el momento de salir.', 'Quedarte por terquedad hace que devuelvas la ganancia.'),
    40: n('stretch', 'El Nasdaq se mueve más de un 2 % en una sola sesión.', 'La sesión siguiente Fabio observa y no opera.', 'Después de estirarse tanto, el mercado suele regresar o quedarse sin dirección.'),
    41: n('ibbias', 'El IB es el rango del inicio del día.', 'El precio lo rompe hacia arriba: ese es el lado del día.', 'Filtrando así, solo compras los retrocesos y no vas contra el mercado.'),
    42: n('ibbias', 'Se arma el IB.', 'Rompe arriba con el valor a favor: no se considera ningún corto, por bonita que se vea la absorción del techo.', 'Se espera el retroceso y se compra.'),
    43: n('ib', 'Para momentum, primero el precio tiene que salir del rango.', 'Con volumen y velocidad a favor, no solo una mecha.', 'Y con un objetivo claro por delante.'),
    44: n('rotate', 'Día rotacional: el precio va y viene dentro del rango.', 'No anticipes la ruptura. Espera el VAL, donde está la mayor agresión compradora.', 'Desde ahí se busca un trade más corto, de uno a tres.'),
    45: n('ibbias', 'La primera batalla del día es el IB.', 'La ganan los compradores: se priorizan las compras.', 'Las ventas en contra se permiten, con menos riesgo y máximo dos intentos.'),
    46: n('outliers', 'El mercado está comprimido y sin dirección.', 'Buscas los precios con la agresión más extrema: los delta outliers.', 'Solo en esos niveles se espera una reacción.'),
    47: n('rotate', 'Tomas el nivel con la mayor agresión, idealmente en el VAL.', 'El precio llega y hay rechazo.', 'Nivel, ubicación y rechazo: con eso el área califica como triple A.'),
    48: n('outliers', 'En todo el rango se mira dónde hubo más agresión.', 'Ese nivel no depende de tu opinión: está en los datos.', 'Y para salir, el otro nivel donde antes hubo mucha agresión.'),
    49: n('deltaslow', 'Velas rojas con delta de menos 18 y menos 15: los vendedores están fuertes. No compres.', 'Delta de solo menos 4: se están frenando, se agotan.', 'Ahora las velas pasan a positivo: cambió la mano.'),
    50: n('flip1to1', 'Vienen velas bajistas.', 'Aparece el flip: una vela alcista con delta positivo.', 'Puedes entrar al cierre o esperar el retroceso al VAL, con el stop debajo.'),
    51: n('deltagas', 'El delta es como el acelerador. En 0 % el auto cambia de sentido pero va frenado.', 'De más 4 a más 17: está acelerando. Es la mejor vela.', 'De 17 a 4: dejó de acelerar.'),
    52: n('vastairs', 'Cada vela tiene su propia zona de valor, y van bajando.', 'Abajo los vendedores quedan absorbidos.', 'La siguiente zona de valor ya queda más arriba: la subasta se dio vuelta.'),
    53: n('deeptrade', 'Tienes un área marcada.', 'Entran operaciones grandes: se mira quién consigue resultado.', 'Si las ventas no bajan el precio, el resultado es de los compradores.'),
    54: n('deeptrade', 'El precio llega a tu área triple A.', 'Entran big trades vendedores y los absorben.', 'Se compra y el objetivo es el otro lado del rango.'),
    55: n('brakerev', 'Vienen velas agresivas hacia abajo.', 'Aparece la vela de frenado: siguen vendiendo pero casi no baja.', 'Llega la vela de confianza a tu favor: puedes subir el stop y reducir riesgo.'),
    56: n('brakerev', 'Primer tiempo: agresión, velas que bajan con fuerza.', 'Segundo: frenado, el tren se va deteniendo.', 'Tercero: reversa, velas con fuerza hacia el otro lado.'),
    57: n('valuemove', 'El valor viene bajando.', 'Una vela con delta a favor es rechazada: primer aviso, pero no alcanza.', 'La confirmación llega cuando el POC y la zona de valor también se mueven.'),
    59: n('ibbias', 'El IB rompe hacia arriba y marca el sesgo.', 'Solo se miran áreas de control comprador en esa dirección.', 'El precio vuelve a una y se compra.'),
    60: n('flip1to1', 'La subasta viene bajando.', 'Se da la vuelta con una vela alcista.', 'Orden en el VAL, stop al otro lado y objetivo del mismo tamaño que el riesgo: uno a uno.'),
    61: n('flip1to1', 'Después de varios valores a la baja.', 'La vela que acepta por encima de su zona de valor es la señal.', 'Riesgo de mil y ganancia de mil: siempre igual.'),
    62: n('vastairs', 'Busca zonas de valor que van bajando.', 'Luego absorción de los vendedores.', 'Y una vela que cierra por encima de su zona de valor: la secuencia está completa.'),
    63: n('flip1to1', 'Esperas el cambio de subasta.', 'Pones la orden limit en el área donde se dio vuelta.', 'Al llenarse, el stop y la salida quedan puestos solos.'),
    64: n('deltagas', 'Un cambio con delta cero llega frenado.', 'Las velas donde el delta va creciendo son las que aceleran.', 'Esas son las mejores para el uno a uno. Si el delta cae, déjala pasar.'),
    65: n('lockin', 'Arriba se absorben las compras.', 'La zona de valor pasa de arriba a abajo y la vela cierra abajo.', 'Se vende con el stop sobre la vela del cambio.'),
    67: n('protect', 'La ruptura dejó una zona de valor.', 'Arriba absorben compradores y parece que va a caer.', 'Pero mientras esa zona siga defendida, no se vende: el precio continúa.'),
    68: n('prof3', 'Trazas el perfil de la zona.', 'Marcas sus tres niveles: VAH, POC y VAL.', 'Cuando el precio vuelve a uno de ellos, es una zona sensible donde mirar.'),
    69: n('fade', 'Fade es entrar contra el movimiento apenas toca el nivel.', 'Más prudente es esperar a ver la absorción.', 'Fade confirmado: se entra cuando ya empieza a girar. Gana pocas veces, pero paga mucho.'),
    70: n('outliers', 'Trazas un perfil de delta sobre el rango que te interesa.', 'Los picos muestran dónde se concentró la agresión.', 'Esos precios son las zonas a vigilar.'),
    71: n('supply', 'Arriba hay oferta y abajo demanda: cada una controla el precio mientras no se rompa.', 'La demanda se rompe.', 'La demanda deja de importar y manda la oferta.'),
    72: n('supply', 'El precio se mueve entre una oferta y una demanda.', 'Rompe la demanda: ese es el flip.', 'Desde ahí se siguen buscando cortos mientras la estructura lo confirme.'),
    73: n('book', 'Se mira cuánto libro de órdenes hay a cada lado.', 'Donde hay poco, al precio le cuesta menos avanzar.', 'Ese camino fácil es por donde suele irse.')
  }, ejecucion: {
    1: n('breakeven', 'Entras con el stop fijo.', 'En cuanto el precio limpia el nivel, subes el stop a tu entrada.', 'Si regresa, sales en cero.'),
    2: n('walls', 'El trade va a favor.', 'En el primer muro cierras una parte.', 'En el siguiente cierras otra. La ganancia se va acumulando.'),
    4: n('breakeven', 'Antes de entrar ya elegiste el nivel de break-even.', 'El precio lo toca y subes el stop.', 'Si la ruptura no continúa, sales en cero: un intento gratis.'),
    5: n('walls', 'Vas ganando.', 'Sacas ganancia en cada muro.', 'Cuando los contrarios empiezan a mandar, cierras, aunque no hayas llegado al objetivo.'),
    7: n('walls', 'El trade avanza y no quieres cerrar todo.', 'Vas subiendo el stop debajo de la zona de valor de la última vela a favor.', 'Cuando se rompe, el mercado te saca con lo ganado.'),
    11: n('pullback', 'Tu sesgo es alcista y está bien.', 'Pero antes de subir el precio retrocede: si entraste temprano, te saca.', 'Esperando la zona y la absorción, entras mejor.')
  }, orb: {
    0: n('orbmark', 'Se marca el alto y el bajo de la primera media hora.', 'Se traza el punto medio. La vela de las 10:00 cierra por encima.', 'Entonces lo más probable es que rompa primero el alto.'),
    1: n('orbfail', 'Este es el rango de apertura.', 'El precio rompe por arriba.', 'Si la ruptura falla y vuelve adentro, suele irse al otro lado.'),
    2: n('fixedfail', 'El precio intenta seguir y falla en un swing.', 'El perfil se empieza a dibujar desde ese punto, no desde el inicio del día.', 'Su VAH y su VAL son las zonas donde esperar.'),
    3: n('migrate', 'El precio va camino a tu zona.', 'Llega. Todavía no entres.', 'Cuando el área de valor de las velas empieza a moverse hacia donde quieres operar, entra.'),
    4: n('orbmark', 'Lunes: primero se formó el bajo.', 'El cierre queda en la mitad alta: se espera la ruptura del alto.', 'El valor va subiendo y marca desde dónde comprar.'),
    5: n('plan', 'La primera entrada se te fue.', 'El precio retrocede al VAH y absorben a los vendedores.', 'Ahí hay otra oportunidad, con el stop bajo el retroceso.'),
    6: n('migrate', 'Antes de romper, el precio retrocede.', 'En la zona, compradores grandes rechazan la caída.', 'La zona de valor empieza a subir: confirmado.'),
    7: n('openin', 'El valor de ayer se usa como filtro.', 'Si abre dentro, su VAL es el piso probable y su VAH el techo.', 'Una absorción en el VAL apunta a que ahí quedó el bajo del día.'),
    8: n('openin', 'El precio abre dentro del valor de ayer.', 'Lo más probable es que rote de un extremo al otro.', 'Por eso los objetivos son cortos, salvo que rompa de verdad.'),
    9: n('defend', 'El cierre quedó bajo el punto medio, lo que sugería caída.', 'Pero el precio está rechazando un soporte fuerte.', 'Aquí pesó más el contexto: se esperó que el valor subiera y se compró.')
  }, gatillos: {
    0: n('absorbtop', 'El precio llega a un nivel.', 'Llegan olas de órdenes agresivas y no lo mueven, porque hay órdenes límite esperando.', 'Eso es absorción: mucho empuje y cero avance.'),
    1: n('lockin', 'En una zona fuerte entra una compra de 100 contratos.', 'El precio no sigue.', 'Cae, y esos compradores quedan atrapados.'),
    2: n('confluence', 'No toda absorción vale: importa el lugar.', 'En un nivel grande, donde el precio ya reaccionó antes, sí tiene efecto.', 'En medio de la nada el precio la ignora.'),
    3: n('cvdabs', 'Ves una absorción pero no te convence.', 'Espera: ¿sigue la agresión del otro lado? ¿El CVD acompaña?', 'Si las dos respuestas son sí, entra en el retroceso.'),
    4: n('retest', 'En esta zona ya hubo una agresión fuerte.', 'El precio se aleja y regresa.', 'Es probable que esos mismos participantes la defiendan otra vez.'),
    5: n('retest', 'Mercado bajista, con el CVD cayendo.', 'El precio sube a una zona con vendedores, mucho volumen y VWAP.', 'Rechaza varias veces y sigue cayendo.'),
    6: n('zeros', 'El precio sube con velas llenas de contratos.', 'Al llegar a la zona los números se vuelven diminutos.', 'Se acabó el interés: aparece el giro.'),
    7: n('zeros', 'En el centro del rango hay mucha participación.', 'En el extremo aparecen cifras como 1, 0, 2: casi nadie.', 'Después entra agresión del otro lado.'),
    8: n('cvddiv', 'La línea amarilla es el precio y las barras azules el CVD.', 'El precio hace un máximo más alto, pero el CVD no.', 'El esfuerzo y el resultado no coinciden: cuidado, puede girar.'),
    9: n('cvdabs', 'Divergencia tipo uno: el CVD hace máximo más alto y el precio no.', 'Las compras crecen, pero el precio queda frenado.', 'Alguien las está absorbiendo.'),
    10: n('valuemove', 'Después de la divergencia miras la vela por dentro.', 'Hay mucho delta a un lado sin resultado: absorción.', 'Cuando la zona de valor se mueve, se confirma.'),
    11: n('cvdabs', 'El precio está en una zona clara y el CVD sube.', 'Delta de más 225 y una burbuja de 109 contratos que no avanzan.', 'Se vende buscando tres o cuatro veces el riesgo.')
  }, gatillos2: {
    1: n('migrate', 'Migración: el área de valor de la vela se mueve.', 'Absorción y agotamiento: en tu zona la otra parte se queda sin fuerza.', 'Y el valor se va a tu favor.'),
    2: n('virgin', 'Solo se opera en zonas marcadas antes.', 'Puede ser una reversión cuando llega al extremo.', 'O una ruptura con retesteo y continuación.'),
    3: n('absorbtop', 'El precio toca la zona varias veces.', 'Hay mucha absorción de compras arriba.', 'El valor migra hacia abajo y aparece la venta.'),
    4: n('wallbuy', 'Los vendedores llegan a la zona.', 'Quedan atrapados y el delta cambia.', 'La vela siguiente sube su zona de valor: entrada al cierre.'),
    5: n('virgin', 'Hay una zona sin tocar abajo y otra muy tocada arriba.', 'La virgen suele reaccionar en el primer toque.', 'La gastada necesita mucha más confirmación.')
  }, amt: {
    0: n('regime', 'El mercado busca un precio justo.', 'En balance se mueve de lado.', 'En desbalance va en una sola dirección.'),
    1: n('accept', 'Precio, tiempo y volumen.', 'Donde pasa mucho tiempo y hay volumen, el precio se acepta.', 'Donde pasa poco, se rechaza.'),
    2: n('prof3', 'El perfil reúne el volumen de cada precio.', 'La zona de en medio, del VAL al VAH, es el valor justo y el POC su centro.', 'Arriba del VAH es caro y abajo del VAL es barato.'),
    3: n('openin', 'El precio abre dentro del valor de ayer.', 'Puede rotar de un extremo al otro.', 'O romper, retestear y llevarse el valor.'),
    4: n('openout', 'El precio abre fuera del valor de ayer.', 'Vuelve a entrar y se queda.', 'Entonces es probable que recorra toda el área.'),
    6: n('merge', 'Dos días con el valor en la misma zona.', 'Se miden como un solo perfil.', 'Así los niveles salen más claros.'),
    7: n('wallbuy', 'El precio llega a un área importante.', 'Venden y no logran bajarlo: absorción.', 'Con la divergencia del CVD confirmas la compra.'),
    8: n('pullback', 'Mides con un perfil la última pierna del movimiento.', 'El precio retrocede hasta su POC.', 'Si ahí hay absorción, se entra a favor.')
  }, ict: {
    2: n('openin', 'Marcas el área de valor de ayer.', 'Miras si el precio acepta por encima o por debajo.', 'Y la reacción en la zona que marcaste con ICT.'),
    3: n('topdown', 'En H4 marcas el máximo de Londres y los máximos iguales.', 'El precio los barre, por encima.', 'Con la zona ya barrida, está más protegida para vender.'),
    4: n('vwapreact', 'En la apertura usas el perfil de ayer y el de la noche.', 'El precio va a tocar el POC.', 'Observa cómo reacciona en la VWAP.'),
    5: n('smt', 'Primero hay acumulación bajo unos máximos.', 'El Nasdaq los barre, pero el S&P no.', 'Esa diferencia, la divergencia SMT, confirma que la zona aguantará.'),
    6: n('absorbtop', 'El precio llega a la zona.', 'Entran muchas compras y no sube: absorción.', 'Aparece la venta agresiva: se vende con el stop sobre el máximo.'),
    7: n('vwaps', 'Debajo quedan las VWAP de sesión, diaria y semanal: son los objetivos.', 'El precio llega a la primera.', 'Si la rompe y nadie la defiende, hay otra venta.'),
    8: n('walls', 'El trade ya va a favor.', 'En el primer retroceso a la VWAP cierras una parte.', 'Y pones el resto en break-even.')
  }, orderblocks: {
    0: n('ob', 'Antes de un movimiento fuerte queda una última vela en contra.', 'Esa vela es el order block: la zona.', 'Sin mirar el volumen no sabes si de verdad hay órdenes dentro.'),
    1: n('ob', 'Primero el precio: un impulso desde una zona importante.', 'El movimiento deja marcado el bloque.', 'Se espera el regreso a la parte profunda para buscar la entrada.'),
    2: n('obfail', 'Este bloque cumplía las reglas de precio.', 'Pero tenía poco volumen y poco delta.', 'Cuando el precio volvió, lo atravesó.'),
    3: n('obwork', 'Este es el bloque bueno.', 'Dentro hay mucho delta negativo atrapado: 207.', 'Luego entran 274 de delta a favor y la zona funciona al regresar.'),
    4: n('obentry', 'El bloque tiene un área con más volumen.', 'Entrada uno: orden límite justo ahí.', 'Entrada dos: esperar una vela envolvente en temporalidad baja.'),
    5: n('obtwo', 'Dos order blocks muy juntos.', 'Se suma el volumen de los dos en un perfil.', 'La zona buena es donde se concentra, no una al azar.')
  }, crt: {
    1: n('dom', 'En el libro hay compras esperando abajo y ventas esperando arriba.', 'Las órdenes a mercado se las van comiendo y el precio avanza.', 'El perfil de volumen guarda lo que ya se ejecutó.'),
    2: n('stops', 'Bajo un mínimo, los que compraron ponen sus stops.', 'Si el precio llega, esos stops se vuelven ventas a mercado.', 'Esa liquidez le sirve a un comprador grande para entrar.'),
    3: n('bear3', 'El volumen ya venía bajando y este es el valor de ayer.', 'El precio abre por debajo y sube a probar el POC.', 'Lo rechaza: se busca llenar la ineficiencia de abajo.'),
    4: n('fractal', 'Mira una vela diaria.', 'El mismo patrón aparece en H4.', 'Y también en 15 minutos.'),
    5: n('turtle', 'Hay un rango con su alto y su bajo.', 'El precio sale por un extremo y falla.', 'Regresa adentro: se entra buscando el otro extremo.'),
    6: n('liqorders', 'Al tomar la liquidez aparecen ventas fuertes.', 'En la temporalidad baja vuelven a vender.', 'Y el precio no sigue cayendo: están absorbiendo.'),
    7: n('tohigh', 'Primera toma de liquidez.', 'Segunda toma, y aguanta.', 'El precio sube hasta el alto del rango.'),
    8: n('fvg', 'Abajo las ventas son absorbidas.', 'El precio sube rápido y deja un hueco, el FVG.', 'Dentro aparecen imbalances apilados: la zona está respaldada.'),
    9: n('obwork', 'Una vela baja antes del impulso.', 'Tiene mucho delta negativo: vendedores atrapados.', 'El precio sale y al volver, el bloque responde.'),
    10: n('kiss', 'Vela uno: marca el rango.', 'Vela dos: toma el extremo y vuelve.', 'Vela tres: un último retroceso corto. Ahí se entra y sale hacia el otro lado.'),
    11: n('breakout', 'El precio va hacia el máximo.', 'Llega con fuerza, big trades y delta positivo: no vendas.', 'Compra el retesteo de la zona protegida.'),
    12: n('failcrt', 'Un extremo se barre y el precio regresa: eso es CRT.', 'Antes de entrar mira cómo llega.', 'Si barre y se queda fuera, no es un giro, es una ruptura.'),
    13: n('fifty', 'El precio viene desde un extremo del rango.', 'En el 50 % pregunta: ¿qué hay ahí? ¿Un POC?', 'Según cómo se comporte el volumen, gira o rota completo.')
  } };

  var EX = { modelos: {
    0: n('curve', 'El precio está en el value area low del perfil fijo.', 'Baja hasta abajo de la curva.', 'Absorben a los vendedores dos veces y sube hasta el techo del rango.'),
    1: n('battle', 'El precio llega al VAL, abajo en la curva.', 'Chocan 60 contra 65 contratos.', 'Ganan los compradores: stop de 67 ticks y un premio de 2,6 veces el riesgo.'),
    2: n('breakeven', 'No todos salen: este es un día de consolidación.', 'Hubo un stop, varios break-even y una salida corta.', 'Aun así, cuidando el riesgo, el día cerró en positivo.'),
    3: n('pins', 'El precio llega a la zona de ruptura de la sesión cash.', 'Entra una orden de 124 contratos con velocidad.', 'El nivel se acepta, rompe el máximo y paga tres veces el riesgo.'),
    4: n('compress', 'Compradores atascados arriba y vendedores abajo.', 'Sale una vela agresiva.', 'En el test que cierra el hueco hay absorción: entrada, y riesgo cero en un minuto.'),
    5: n('retest', 'Arriba absorben a los compradores: subasta fallida.', 'Cae con 165 contratos vendedores y después vuelve a subir.', 'Los compradores fallan otra vez: venta con stop de 42 ticks y objetivo de 205.'),
    6: n('wallbuy', 'Un nivel donde el mercado ya había decidido.', 'Atacan varias veces y los vendedores quedan absorbidos.', 'La vela cierra alcista: stop de 11 ticks y premio de 3,9 a 5 veces.')
  } };

  var IMG = {
    aaa: n('absorbtop', 'El precio llega arriba, a una zona cara.', 'Los compradores empujan y ya no logran subirlo.', 'Ahí se vende.'),
    squeeze: n('weaken', 'Los compradores empujan contra el nivel.', 'Insisten varias veces.', 'Al romper, los vendedores quedan atrapados y el precio sale.'),
    failed_auction: n('protect', 'El precio viene en plena subida.', 'Alguien vende muy fuerte.', 'No consigue nada y la subida continúa.'),
    abs_aggr: n('wallbuy', 'Primero frenan a los vendedores.', 'Luego entran compras fuertes y los vuelven a frenar más arriba.', 'Ahí se entra.'),
    abs_frame: n('discount', 'El precio había salido hacia arriba desde una zona.', 'Regresa a ese punto de partida.', 'Lo defienden otra vez y vuelve a subir.'),
    sc1: n('compress', 'Abajo hay una pared que no dejan romper.', 'Arriba compran fuerte.', 'El precio sale.'),
    sc2: n('wallbuy', 'Primer golpe contra la pared.', 'Segundo golpe, y la pared no cae.', 'Entonces se compra.'),
    sc3: n('defend', 'Los vendedores intentan bajar.', 'Fallan dos veces, la segunda más arriba.', 'Ahí se compra.'),
    sc4: n('walls', 'Antes de comprar, mira qué hay arriba.', 'El primer muro puede ser tu límite.', 'Ahí conviene sacar ganancia.'),
    sc5: n('nospeed', 'La señal de abajo es buena.', 'Pero la pared de enfrente está demasiado cerca.', 'El premio es muy pequeño: no vale la pena.'),
    sc6: n('trade', 'Hay una buena pared abajo.', 'La salida queda muy cerca y el objetivo lejos.', 'Mucho premio para poco riesgo.'),
    sc7: n('retest', 'Aquí hubo una pelea enorme.', 'El precio se va y horas después regresa.', 'Vuelve a frenarse en el mismo sitio.'),
    sc8: n('absorbtop', 'El precio regresa a ese lugar.', 'No consigue pasarlo.', 'Terminó siendo el punto más alto del día.')
  };

  /* ---------- dibujar ---------- */
  var SEG = 'path';
  function ease(v) { v = Math.max(0, Math.min(1, v)); return 1 - Math.pow(1 - v, 3); }
  function scene(name, phase, f, t) {
    H = window.H3D;
    var els = T[name]();
    els.forEach(function (e, idx) {
      if (e.k === SEG) {
        var pts = [];
        for (var i = 0; i <= phase && i < e.s.length; i++) {
          var seg = e.s[i]; if (!seg.length) continue;
          var upto = i < phase ? 1 : Math.min(1, f * 1.25), n2 = seg.length - 1, full = upto * n2;
          for (var j = 0; j <= Math.floor(full); j++) pts.push([seg[j][0], seg[j][1], 0.35]);
          if (full < n2) { var a = seg[Math.floor(full)], b = seg[Math.floor(full) + 1], q = full - Math.floor(full); pts.push([a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, 0.35]); }
        }
        if (pts.length) { H.line(pts, Y, 3); var h = pts[pts.length - 1]; H.ball(h[0], h[1], h[2], 0.26, Y); }
        return;
      }
      if (e.at > phase) return;
      var g = e.at < phase ? 1 : ease(f * 2.2);
      if (e.k === 'level') { H.box(0, e.y, 0, 9.4 * g, 0.05, 2, e.c, 0.6); if (e.s) H.text(3.3, e.y + 0.3, 1, e.s, e.c, 12); }
      else if (e.k === 'zone') { H.box(0, e.a, -0.2, 9.2 * g, e.b - e.a, 1.4, e.c, 0.2); if (e.s) H.text(-3, (e.a + e.b) / 2, 0.8, e.s, e.c === V ? M : e.c, 12); }
      else if (e.k === 'ball') { H.ball(e.x, e.y, 0.6, e.r * g * (1 + 0.05 * Math.sin(t * 5 + idx)), e.c, 0.92); if (e.s) H.text(e.x, e.y + e.r + 0.3, 1, e.s, W, 12); }
      else if (e.k === 'candle') {
        var c = e.o + (e.cl - e.o) * g;
        H.candle(e.x, e.o, c, Math.max(e.o, c) + 0.3, Math.min(e.o, c) - 0.3, 0, 0.7);
        if (e.s) H.text(e.x, Math.max(e.o, e.cl) + 0.6, 0.6, e.s, W, 12);
      } else if (e.k === 'profile') {
        var max = Math.max.apply(null, e.w);
        e.w.forEach(function (v, i) { var w = v * 0.8 * g + 0.02; H.box(e.x + w / 2, e.y + i * 0.3, -0.4, w, 0.24, 0.6, e.c || (v === max ? Y : V), 0.95); });
        if (e.s) H.text(e.x + 0.9, e.y - 0.3, 0.6, e.s, e.c === D ? W : (e.c || M), 11);
      } else if (e.k === 'bar') {
        H.box(e.x, e.base, -0.4, 0.6, e.h * g + 0.02, 0.6, e.c, 0.92); if (e.s) H.text(e.x, e.base + e.h + 0.35, 0.6, e.s, W, 11);
      } else if (e.k === 'swarm') {
        var up = e.c === G; // las verdes suben a golpear desde abajo; las demás bajan
        var from = up ? -1.3 : 1.3;
        for (var k = 0; k < 7; k++) {
          var p = (t * 0.7 + k * 0.29) % 1;
          H.ball(-2 + k * 0.65, e.y + from * (1 - p), ((k * 7) % 5) / 5 - 0.3, 0.14 + (k % 3) * 0.05, e.c, g * Math.min(1, (1 - p) * 3 + 0.2));
        }
        if (e.s) H.text(0, e.y + from * 1.15, 1, e.s, e.c === R ? '#ff8ab8' : e.c, 12);
      } else H.text(e.x, e.y, 0.9, e.s, e.c, 12);
    });
  }

  window.STORIES = { templates: T, map: MAP, ex: EX, img: IMG, scene: scene };
})();

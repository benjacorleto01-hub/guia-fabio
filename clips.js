// Registro de clips: id -> [video, inicio_seg, fin_seg, título]. Los clips viven en media/<id>.mp4.
// Los segundos son del video original; sirven para que un minuto citado en el texto abra el clip que lo contiene.
window.VIDEOS = {
  p1: 'Pillar 1 · 20-ene-2026',
  p2: 'Pillar 2 · 22-ene-2026'
};
window.CLIPS = {
  c01: ['p1', 1062, 1122, 'Los modelos y el balance'],
  c02: ['p1', 1180, 1245, 'Absorción arriba y abajo del balance'],
  c03: ['p1', 1325, 1400, 'Profile framing en la plataforma'],
  c04: ['p1', 3005, 3070, 'El modelo de momentum'],
  c05: ['p1', 3300, 3380, 'El “truco”: speed of tape'],
  c06: ['p1', 5030, 5120, 'La batalla en el VAL'],
  c07: ['p1', 7900, 7960, 'Dónde va el break-even'],
  c08: ['p2', 710, 775, 'Las tres reglas mentales'],
  c09: ['p2', 1160, 1250, 'Absorción + agresión: el patrón'],
  c10: ['p2', 1250, 1305, 'Absorción + agresión: ejemplo real'],
  c11: ['p2', 1860, 1935, 'El patrón de squeeze'],
  c12: ['p2', 3805, 3890, 'Salida de la compresión'],
  c13: ['p2', 5550, 5650, 'Calificar un área: profile y Deep Trades'],
  c14: ['p2', 5650, 5730, 'Fade contra fade confirmado'],
  c15: ['p2', 5895, 5980, 'Área controlada (price action)'],
  c16: ['p1', 3420, 3490, 'Sin speed of tape no hay movimiento'],
  c17: ['p1', 3640, 3710, '124 contratos defienden el nivel'],
  c18: ['p1', 4130, 4180, 'Ruptura del máximo de la cash'],
  c19: ['p1', 4570, 4650, 'Último punto de agresión y VAL'],
  c20: ['p1', 6080, 6160, 'En balance hay que ser rápido'],
  c21: ['p2', 1380, 1450, 'Objetivos: última agresión y origen'],
  c22: ['p2', 1795, 1845, 'Cada toque debilita el nivel'],
  c23: ['p2', 1935, 2030, 'El test y el tercer toque'],
  c24: ['p2', 2150, 2220, 'Flexibilidad y home run'],
  c25: ['p2', 4224, 4270, 'Máximo 3 stop loss al día'],
  c26: ['p2', 8240, 8320, 'Riesgo fijo en dólares'],
  c27: ['p2', 6598, 6660, 'La regla del micro gap'],
  c28: ['p2', 3900, 3975, 'Riesgo cero en un minuto'],
  c29: ['p1', 1940, 2010, 'La matriz del COT'],
  c30: ['p2', 5980, 6070, 'El flip de control']
};

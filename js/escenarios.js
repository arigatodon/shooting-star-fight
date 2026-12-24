/* Escenarios: un fondo prerenderizado + una capa animada. Oscuros y poco saturados al centro, para que se lean las balas. */
'use strict';
const ESC_FONDO = 1.5;
function cielo(g, ...c) { const d = g.createLinearGradient(0, 0, 0, PISO); c.forEach((x, i) => d.addColorStop(i / (c.length - 1), x)); g.fillStyle = d; g.fillRect(0, 0, ANCHO, ALTO); }
function halo(g, x, y, r, c, a = .5) { const d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, alfa(c, a)); d.addColorStop(.4, alfa(c, a * .35)); d.addColorStop(1, alfa(c, 0)); g.fillStyle = d; g.fillRect(x - r, y - r, r * 2, r * 2); }
function estrellas(g, s, n, h = 420) { const z = semilla(s); for (let i = 0; i < n; i++) { g.fillStyle = `rgba(255,255,255,${.2 + z() * .7})`; g.fillRect(z() * ANCHO, z() * h, 1 + z() * 1.6, 1 + z() * 1.6); } }
function cerros(g, s, base, alto, col, col2, paso = 60) { const z = semilla(s), p = new Path2D(); p.moveTo(0, ALTO); let y = base - z() * alto; p.lineTo(0, y); for (let x = 0; x < ANCHO + paso; x += paso) { const ny = base - z() * alto; p.quadraticCurveTo(x + paso * .3, y, x + paso * .5, (y + ny) / 2); p.quadraticCurveTo(x + paso * .7, ny, x + paso, ny); y = ny; } p.lineTo(ANCHO, ALTO); const d = g.createLinearGradient(0, base - alto, 0, PISO); d.addColorStop(0, col); d.addColorStop(1, col2 || col); g.fillStyle = d; g.fill(p); }
function piso(g, c1, c2, linea1) { const d = g.createLinearGradient(0, PISO, 0, ALTO); d.addColorStop(0, c1); d.addColorStop(1, c2); g.fillStyle = d; g.fillRect(0, PISO, ANCHO, ALTO - PISO); g.fillStyle = linea1; g.fillRect(0, PISO - 1, ANCHO, 3); }
function caja(g, x, y, w, h, r, c) { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }
const PART = []; { const z = semilla(77); for (let i = 0; i < 70; i++) PART.push([z() * ANCHO, z() * PISO, z(), z()]); }
function flotan(g, t, n, f) { for (let i = 0; i < n; i++) f(...PART[i], i, t); }

const ESCENARIOS = {
  templo: {
    nombre: 'Templo del amanecer', borde: '#ffb45c', plats: [[250, 470, 200], [830, 470, 200]],
    pinta(g) {
      cielo(g, '#2a1650', '#7a2a6b', '#d9566a', '#ffae6b'); halo(g, 640, 380, 460, '#ffd98a', .8); g.fillStyle = '#ffe9b0'; circ(g, 640, 380, 104); g.fillStyle = alfa('#ff9a6b', .5); for (let i = 0; i < 5; i++) g.fillRect(520, 400 + i * 17, 240, 3 + i * 2);
      cerros(g, 5, 480, 190, '#8a3f7a', '#c25f78', 150); cerros(g, 12, 540, 150, '#5a2a6b', '#8a3f70', 120);
      const pagoda = (x, y, e, c) => { g.save(); g.translate(x, y); g.scale(e, e); g.fillStyle = c; for (let i = 0; i < 5; i++) { const w = 74 - i * 11, h = -i * 46; g.fillRect(-w * .55, h - 44, w * 1.1, 44); g.beginPath(); g.moveTo(-w - 14, h - 34); g.quadraticCurveTo(-w * .6, h - 42, -w * .45, h - 60); g.lineTo(w * .45, h - 60); g.quadraticCurveTo(w * .6, h - 42, w + 14, h - 34); g.closePath(); g.fill(); g.fillStyle = '#ffce6b'; for (let k = -1; k < 2; k++) g.fillRect(k * w * .32 - 4, h - 26, 8, 14); g.fillStyle = c; } g.fillRect(-3, -290, 6, 60); g.restore(); };
      pagoda(205, 590, 1.05, '#3a1a55'); pagoda(1100, 590, .85, '#432060'); cerros(g, 31, 600, 60, '#3a1a50', '#2a1240', 80);
      // torii al centro
      g.fillStyle = '#a3263f'; g.fillRect(470, 340, 26, 300); g.fillRect(784, 340, 26, 300); g.fillRect(440, 380, 400, 20); g.beginPath(); g.moveTo(400, 312); g.quadraticCurveTo(640, 344, 880, 312); g.lineTo(872, 346); g.quadraticCurveTo(640, 370, 408, 346); g.fill(); g.fillStyle = '#3a1030'; g.beginPath(); g.moveTo(396, 304); g.quadraticCurveTo(640, 336, 884, 304); g.lineTo(880, 316); g.quadraticCurveTo(640, 348, 400, 316); g.fill(); g.fillRect(466, 600, 34, 38); g.fillRect(780, 600, 34, 38); caja(g, 618, 340, 44, 54, 3, '#3a1030');
      piso(g, '#6a3550', '#2a1238', '#ffb98a'); g.strokeStyle = 'rgba(30,8,40,.45)'; g.lineWidth = 2; for (let i = -14; i < 15; i++) { g.beginPath(); g.moveTo(640 + i * 62, PISO); g.lineTo(640 + i * 130, ALTO); g.stroke(); } for (const y of [650, 672, 702]) { g.beginPath(); g.moveTo(0, y); g.lineTo(ANCHO, y); g.stroke(); }
    },
    anima(g, t) { for (const x of [470, 810]) { const s = Math.sin(t * 1.4 + x) * .08; g.save(); g.translate(x, 402); g.rotate(s); halo(g, 0, 34, 70, '#ff9a3d', .55); g.fillStyle = '#ff6b3d'; g.beginPath(); g.ellipse(0, 34, 17, 21, 0, 0, TAU); g.fill(); g.fillStyle = '#ffd98a'; g.beginPath(); g.ellipse(0, 34, 8, 16, 0, 0, TAU); g.fill(); g.fillStyle = '#3a1030'; g.fillRect(-9, 11, 18, 5); g.fillRect(-9, 52, 18, 5); g.restore(); } flotan(g, t, 34, (x, y, a, b) => { const px = (x - t * (22 + a * 30) % ANCHO + ANCHO * 2) % ANCHO, py = (y + t * (18 + b * 26)) % PISO; g.save(); g.translate(px, py); g.rotate(t * (1 + a) + b * 6); g.fillStyle = `rgba(255,${150 + a * 60 | 0},190,.75)`; g.beginPath(); g.ellipse(0, 0, 6, 3, 0, 0, TAU); g.fill(); g.restore(); }); },
  },
  azotea: {
    nombre: 'Azotea 404', borde: '#35f0ff', plats: [[160, 480, 180], [545, 390, 190], [940, 480, 180]],
    pinta(g) {
      cielo(g, '#0b0a2a', '#241052', '#6a1f7a', '#ff4f8f'); estrellas(g, 3, 90, 240); halo(g, 980, 150, 260, '#ff8ae0', .5); g.fillStyle = '#ffd6f4'; circ(g, 980, 150, 48);
      const z = semilla(9), torre = (c, v, h0, h1, w0, w1, p) => { for (let x = -20; x < ANCHO;) { const w = w0 + z() * w1, h = h0 + z() * h1, y = PISO + 20 - h; g.fillStyle = c; g.fillRect(x, y, w, h); if (z() < .4) g.fillRect(x + w * .45, y - 34, 4, 34); for (let i = x + 8; i < x + w - 10; i += 15) for (let q = y + 12; q < PISO; q += 20) if (z() < p) { g.fillStyle = v[z() * v.length | 0]; g.fillRect(i, q, 7, 10); } x += w + 4; } };
      torre('#3b1a63', ['#7a3d9a', '#a34f9f'], 220, 190, 60, 60, .35); torre('#22103f', ['#ffcf5c', '#35d0ff', '#ff5fa8', '#51307a'], 110, 230, 80, 90, .32);
      piso(g, '#2b2350', '#120c28', '#35f0ff'); g.fillStyle = '#3a3068'; for (let i = 0; i < 16; i++) g.fillRect(i * 84 + 6, PISO + 14, 72, 22); g.fillStyle = '#1b1438'; for (let i = 0; i < 16; i++) g.fillRect(i * 84 - 36, PISO + 42, 72, 30);
      g.fillStyle = '#1a1238'; g.fillRect(40, 520, 120, 116); g.fillRect(1120, 520, 120, 116); // parlantes
      for (const x of [100, 1180]) { g.fillStyle = '#0c0820'; circ(g, x, 594, 34); circ(g, x, 541, 14); }
    },
    anima(g, t) {
      const p = Math.pow(Math.max(0, Math.sin(t * 6.7)), 3); for (const x of [100, 1180]) { g.strokeStyle = '#ff3fa8'; g.lineWidth = 4; g.beginPath(); g.arc(x, 594, 24 + p * 6, 0, TAU); g.stroke(); g.fillStyle = '#35f0ff'; circ(g, x, 594, 9 + p * 4); circ(g, x, 541, 6 + p * 2); }
      const neon = (x, y, w, txt, c, on) => { g.save(); g.globalAlpha = on ? 1 : .25; g.fillStyle = 'rgba(10,4,30,.8)'; g.fillRect(x, y, w, 46); g.strokeStyle = c; g.lineWidth = 3; halo(g, x + w / 2, y + 23, w * .8, c, .35); g.strokeRect(x, y, w, 46); g.fillStyle = c; g.font = '30px Bangers,Impact,sans-serif'; g.textAlign = 'center'; g.fillText(txt, x + w / 2, y + 33); g.restore(); };
      neon(250, 250, 130, 'KARAOKE', '#ff5fd0', Math.sin(t * 23) + Math.sin(t * 7.1) > -1.5); neon(760, 300, 104, 'RAMEN', '#ffd21f', true); neon(1040, 330, 122, 'ABIERTO', '#35f0ff', t % 5 > .15);
      for (let i = 0; i < 26; i++) { const h = (Math.sin(t * 5 + i * .9) * .5 + .5) * 40 + 8; g.fillStyle = alfa(iris0(i), .55); g.fillRect(498 + i * 11, 634 - h, 8, h); }
      g.strokeStyle = 'rgba(160,210,255,.22)'; g.lineWidth = 1.4; g.beginPath(); flotan(g, t, 60, (x, y, a) => { const q = (y + t * (620 + a * 300)) % (PISO + 20); g.moveTo(x, q); g.lineTo(x - 5, q + 20); }); g.stroke();
    },
  },
  velas: {
    nombre: 'Panteón de las velas', borde: '#ff9a3d', plats: [[535, 440, 210]],
    pinta(g) {
      cielo(g, '#120726', '#38104f', '#7a1f5c', '#d9572f'); estrellas(g, 21, 120, 300); halo(g, 250, 170, 240, '#ffcf8a', .5); g.fillStyle = '#ffe6bd'; circ(g, 250, 170, 56); g.fillStyle = 'rgba(200,140,110,.35)'; circ(g, 236, 158, 12); circ(g, 270, 186, 8);
      cerros(g, 8, 520, 90, '#4a1553', '#6a1f50', 130); const z = semilla(44);
      g.fillStyle = '#2b0d3b'; g.fillRect(520, 330, 240, 306); g.beginPath(); g.moveTo(500, 334); g.lineTo(640, 220); g.lineTo(780, 334); g.fill(); g.fillRect(633, 160, 14, 70); g.fillRect(616, 178, 48, 13); halo(g, 640, 520, 150, '#ff9a3d', .9); g.fillStyle = '#ffb84d'; g.beginPath(); g.moveTo(590, 636); g.lineTo(590, 500); g.quadraticCurveTo(640, 430, 690, 500); g.lineTo(690, 636); g.fill(); g.fillStyle = '#8a2b2b'; g.fillRect(637, 462, 6, 174); g.fillRect(590, 545, 100, 5); halo(g, 640, 378, 60, '#ff5fa8', .8); g.fillStyle = '#ff8ac0'; for (let i = 0; i < 8; i++) circ(g, 640 + Math.cos(i * TAU / 8) * 17, 378 + Math.sin(i * TAU / 8) * 17, 7); g.fillStyle = '#ffd98a'; circ(g, 640, 378, 9);
      for (let i = 0; i < 17; i++) { const x = 20 + i * 78 + z() * 20; if (Math.abs(x - 630) < 120) continue; const h = 60 + z() * 60, w = 38 + z() * 16, c = ['#3a1a4d', '#46205a', '#30143f'][i % 3]; if (i % 3 === 1) { g.fillStyle = c; g.fillRect(x + w / 2 - 7, PISO - h - 20, 14, h + 20); g.fillRect(x + w / 2 - 24, PISO - h, 48, 13); } else caja(g, x, PISO - h, w, h + 4, [w / 2, w / 2, 0, 0], c); }
      piso(g, '#4a1c3f', '#1c0a24', '#ff9a3d'); for (let i = 0; i < 240; i++) { g.fillStyle = ['#ff8a1f', '#ffb52f', '#e0601a'][i % 3]; g.globalAlpha = .35 + z() * .5; circ(g, z() * ANCHO, PISO + 6 + Math.pow(z(), 1.3) * 74, 3 + z() * 4); } g.globalAlpha = 1;
    },
    anima(g, t) {
      for (let f = 0; f < 2; f++) { const y0 = 58 + f * 62; g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.5; g.beginPath(); for (let x = 0; x <= ANCHO; x += 40) g.lineTo(x, y0 + Math.sin(x / ANCHO * Math.PI * 3) * 20 * (f ? -1 : 1)); g.stroke(); for (let i = 0; i < 20; i++) { const x = i * 66 + f * 33, y = y0 + Math.sin(x / ANCHO * Math.PI * 3) * 20 * (f ? -1 : 1), s = Math.sin(t * 2.6 + i * .7 + f) * 5; g.fillStyle = alfa(iris0(i + f * 3), .62); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 46, y); g.lineTo(x + 46 + s, y + 36); for (let k = 3; k >= 0; k--) g.lineTo(x + s + k * 11.5 + 5, y + (k % 2 ? 36 : 29)); g.lineTo(x + s, y + 36); g.fill(); g.fillStyle = 'rgba(30,6,40,.55)'; circ(g, x + 23 + s * .4, y + 14, 6); g.fillRect(x + 19 + s * .4, y + 18, 8, 6); } }
      for (let i = 0; i < 15; i++) { const x = 34 + i * 88, h = 12 + (i * 7) % 16, y = PISO - h - 4; halo(g, x, y - 6, 40 + Math.sin(t * 9 + i) * 5, '#ffae4d', .5); g.fillStyle = '#ffe9cc'; g.fillRect(x - 4, y, 8, h + 4); g.fillStyle = '#ffd24d'; g.beginPath(); g.ellipse(x + Math.sin(t * 8 + i * 2) * 1.4, y - 7, 3, 7, 0, 0, TAU); g.fill(); }
      flotan(g, t, 24, (x, y, a, b) => { const q = (y - t * (16 + a * 22) % PISO + PISO) % PISO; g.fillStyle = `rgba(255,170,70,${.25 + b * .5})`; circ(g, x + Math.sin(t + b * 9) * 20, q, 1.6 + a * 1.5); });
    },
  },
  orbita: {
    nombre: 'Estación Órbita Cero', borde: '#26d9e8', plats: [[330, 510, 160], [560, 380, 160], [790, 510, 160]],
    pinta(g) {
      cielo(g, '#04061c', '#0a0f35', '#1a1a5c'); halo(g, 300, 160, 420, '#5a3dff', .35); halo(g, 900, 90, 380, '#ff3d9a', .22); estrellas(g, 99, 300, 640);
      const d = g.createRadialGradient(860, 380, 60, 960, 560, 460); d.addColorStop(0, '#6bf0ff'); d.addColorStop(.35, '#2b8be0'); d.addColorStop(.75, '#1a2f8a'); d.addColorStop(1, '#0a1040'); halo(g, 960, 560, 560, '#3dbbff', .4); g.fillStyle = d; circ(g, 960, 600, 370); g.save(); g.beginPath(); g.arc(960, 600, 370, 0, TAU); g.clip(); const z = semilla(5); for (let i = 0; i < 26; i++) { g.fillStyle = i % 3 ? 'rgba(255,255,255,.13)' : 'rgba(90,240,170,.2)'; g.beginPath(); g.ellipse(620 + z() * 640, 260 + z() * 370, 40 + z() * 110, 7 + z() * 16, -.25, 0, TAU); g.fill(); } g.restore();
      g.fillStyle = '#d9b8ff'; circ(g, 240, 200, 46); g.strokeStyle = '#ff9ad0'; g.lineWidth = 9; g.beginPath(); g.ellipse(240, 200, 84, 18, -.35, -.35, Math.PI + .35); g.stroke();
      g.fillStyle = '#141838'; g.fillRect(0, 0, ANCHO, 26); for (const x of [0, 416, 832, 1248]) { g.beginPath(); g.moveTo(x - 18, 0); g.lineTo(x + 50, 0); g.lineTo(x + 28, PISO); g.lineTo(x + 4, PISO); g.fill(); } g.fillStyle = '#232a5a'; for (const x of [6, 422, 838, 1254]) g.fillRect(x + 6, 26, 6, PISO - 26);
      piso(g, '#2a3568', '#0c1030', '#26d9e8'); g.strokeStyle = 'rgba(60,220,255,.25)'; g.lineWidth = 2; for (let i = -14; i < 15; i++) { g.beginPath(); g.moveTo(640 + i * 64, PISO); g.lineTo(640 + i * 128, ALTO); g.stroke(); } g.beginPath(); g.moveTo(0, 664); g.lineTo(ANCHO, 664); g.stroke();
    },
    anima(g, t) { for (let i = 0; i < 4; i++) { const x = 22 + i * 416, on = (t * 1.5 + i * .25) % 1; g.fillStyle = alfa('#ff5a2b', 1 - on); circ(g, x, 60, 6); halo(g, x, 60, 34, '#ff5a2b', (1 - on) * .6); } for (let i = 0; i < 16; i++) { g.fillStyle = alfa('#26d9e8', .25 + .6 * Math.max(0, Math.sin(t * 4 - i * .5))); g.fillRect(i * 80 + 20, PISO + 6, 40, 4); } const n = (t * 60) % 1800 - 200; g.fillStyle = '#c9d6ff'; g.beginPath(); g.moveTo(n + 34, 118); g.lineTo(n - 14, 106); g.lineTo(n - 6, 118); g.lineTo(n - 14, 130); g.fill(); halo(g, n - 16, 118, 26, '#ff9a3d', .8); },
  },
  luna: {
    nombre: 'Observatorio de medianoche', borde: '#b9a4ff', plats: [[120, 430, 170], [555, 500, 170], [990, 430, 170]],
    pinta(g) {
      cielo(g, '#0c0a30', '#1f1c66', '#4b3aa0', '#9a7ad9'); estrellas(g, 63, 260, 480); halo(g, 640, 270, 480, '#e9dcff', .5);
      g.fillStyle = '#f6efff'; g.beginPath(); g.arc(640, 270, 170, .35, TAU - .95); g.lineTo(708, 176); g.lineTo(752, 200); g.lineTo(722, 246); g.lineTo(774, 270); g.lineTo(756, 304); g.closePath(); g.fill(); g.fillStyle = 'rgba(160,140,220,.4)'; for (const [x, y, r] of [[560, 210, 26], [610, 330, 34], [540, 300, 14], [640, 180, 18], [590, 400, 12]]) circ(g, x, y, r); g.fillStyle = '#e6d9ff'; for (const [x, y, e] of [[806, 176, 22], [838, 232, 14], [822, 286, 11], [866, 180, 9], [868, 268, 7]]) { g.beginPath(); g.moveTo(x - e, y); g.lineTo(x, y - e * .8); g.lineTo(x + e, y - e * .1); g.lineTo(x + e * .3, y + e); g.fill(); }
      g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1.4; for (const L of [[90, 80, 170, 130, 240, 90, 320, 150, 290, 230], [980, 70, 1050, 120, 1130, 90, 1190, 170, 1110, 210, 1050, 120]]) { g.beginPath(); for (let i = 0; i < L.length; i += 2) g.lineTo(L[i], L[i + 1]); g.stroke(); g.fillStyle = '#fff'; for (let i = 0; i < L.length; i += 2) { astro(g, L[i], L[i + 1], 7, 2.4, 4); g.fill(); } }
      for (let i = 0; i < 40; i++) { const z = semilla(i * 91 + 3); g.fillStyle = i % 2 ? 'rgba(120,100,200,.5)' : 'rgba(90,72,170,.55)'; g.beginPath(); g.ellipse(z() * ANCHO, 560 + z() * 70, 90 + z() * 100, 20 + z() * 26, 0, 0, TAU); g.fill(); }
      const c = '#251a5c'; g.fillStyle = c; for (const [x, w, h] of [[40, 130, 250], [1110, 130, 250]]) { g.fillRect(x, PISO - h, w, h); g.beginPath(); g.arc(x + w / 2, PISO - h, w / 2 + 8, Math.PI, 0); g.fill(); g.fillStyle = '#ffe08a'; for (let i = 0; i < 3; i++) caja(g, x + 18 + i * 36, PISO - h + 40, 18, 44, [9, 9, 0, 0], '#ffe08a'); g.fillStyle = c; } g.save(); g.translate(1175, PISO - 270); g.rotate(-.6); g.fillStyle = '#7460cf'; g.fillRect(-26, -150, 52, 150); g.fillStyle = '#5a47b0'; g.fillRect(-26, -150, 16, 150); g.fillStyle = '#ffd76b'; g.fillRect(-31, -156, 62, 13); g.restore();
      piso(g, '#4a3a96', '#160f40', '#cdbcff'); g.strokeStyle = 'rgba(255,215,107,.45)'; g.lineWidth = 3; for (const r of [150, 260, 380, 520]) { g.beginPath(); g.ellipse(640, 684, r, r * .09, 0, 0, TAU); g.stroke(); }
    },
    anima(g, t) { flotan(g, t, 40, (x, y, a, b) => { const s = Math.max(0, Math.sin(t * (1 + a * 2) + b * 20)); g.fillStyle = `rgba(255,245,200,${s * .9})`; astro(g, x, y * .75, 3 + s * 5, 1, 4); g.fill(); }); const q = t % 7; if (q < .8) { g.strokeStyle = `rgba(255,255,255,${.8 - q})`; g.lineWidth = 2.6; const x = 200 + (t / 7 | 0) * 317 % 800 + q * 420, y = 60 + q * 190; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 110, y - 50); g.stroke(); } },
  },
  pantano: {
    nombre: 'Pantano de las luciérnagas', borde: '#c6ff3d', plats: [[210, 455, 170], [900, 455, 170]],
    pinta(g) {
      cielo(g, '#04171f', '#0a3a42', '#1f6b5a', '#8ac06b'); halo(g, 860, 210, 330, '#eaffc2', .6); g.fillStyle = '#f7ffe0'; circ(g, 860, 210, 78); g.fillStyle = 'rgba(150,190,130,.35)'; circ(g, 836, 190, 15); circ(g, 890, 236, 11); circ(g, 872, 170, 7);
      cerros(g, 71, 540, 170, '#12504e', '#2a7a5e', 110); const z = semilla(15), arbol = (x, e, c) => { g.save(); g.translate(x, PISO + 4); g.scale(e, e); g.fillStyle = c; g.beginPath(); g.moveTo(-60, 0); g.quadraticCurveTo(-18, -40, -22, -210); g.quadraticCurveTo(-30, -300, -90, -360); g.lineTo(-74, -368); g.quadraticCurveTo(-10, -320, 0, -260); g.quadraticCurveTo(20, -330, 80, -390); g.lineTo(92, -378); g.quadraticCurveTo(26, -290, 24, -200); g.quadraticCurveTo(20, -40, 66, 0); g.fill(); for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(-110 + i * 28, -390 + Math.abs(i - 4) * 12 - z() * 20, 58, 34, 0, 0, TAU); g.fill(); } g.lineWidth = 3; g.strokeStyle = c; for (let i = 0; i < 12; i++) { const q = -120 + i * 21, l = 40 + z() * 80; g.beginPath(); g.moveTo(q, -370); g.quadraticCurveTo(q + 6, -370 + l * .6, q - 3, -370 + l); g.stroke(); } g.restore(); };
      arbol(440, .8, '#0e4340'); arbol(720, .7, '#0e4340'); arbol(70, 1.35, '#07262c'); arbol(1210, 1.3, '#07262c');
      piso(g, '#1d5a4c', '#04181c', '#c6ff3d'); for (let i = 0; i < 22; i++) { const x = z() * ANCHO, y = PISO + 14 + z() * 62; g.fillStyle = i % 2 ? '#3f9a4b' : '#2b7a45'; g.beginPath(); g.ellipse(x, y, 34, 8, 0, .25, TAU - .1); g.lineTo(x, y); g.fill(); if (i % 5 === 0) { g.fillStyle = '#ff9ad0'; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + (k - 2) * 5, y - 7, 4, 9, (k - 2) * .4, 0, TAU); g.fill(); } } }
      g.strokeStyle = '#0a2f30'; g.lineWidth = 4; for (let i = 0; i < 40; i++) { const x = z() * ANCHO, h = 40 + z() * 60; g.beginPath(); g.moveTo(x, PISO); g.quadraticCurveTo(x + 4, PISO - h * .6, x + 10, PISO - h); g.stroke(); if (i % 3 === 0) { g.fillStyle = '#5a3a26'; g.beginPath(); g.ellipse(x + 10, PISO - h, 5, 14, .1, 0, TAU); g.fill(); } }
    },
    anima(g, t) { flotan(g, t, 34, (x, y, a, b) => { const s = .35 + .65 * Math.max(0, Math.sin(t * (1.5 + a) + b * 30)), px = x + Math.sin(t * .7 + b * 20) * 40, py = 160 + y * .7 + Math.cos(t * .9 + a * 20) * 26; halo(g, px, py, 20, '#d9ff5c', s * .7); g.fillStyle = `rgba(250,255,190,${s})`; circ(g, px, py, 2.4); }); g.fillStyle = 'rgba(190,255,220,.06)'; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse((i * 420 + t * 18) % (ANCHO + 600) - 300, 590 + i * 9, 330, 26, 0, 0, TAU); g.fill(); } },
  },
  prisma: {
    nombre: 'El otro lado del arcoíris', borde: '#ffffff', plats: [[180, 460, 160], [560, 350, 160], [940, 460, 160]],
    pinta(g) { cielo(g, '#0a0420', '#1e0a45', '#3a1266'); estrellas(g, 7, 260, 640); piso(g, '#3a1f6b', '#0a0420', '#ffffff'); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2; for (let i = -14; i < 15; i++) { g.beginPath(); g.moveTo(640 + i * 58, PISO); g.lineTo(640 + i * 135, ALTO); g.stroke(); } for (const y of [648, 668, 698]) { g.beginPath(); g.moveTo(0, y); g.lineTo(ANCHO, y); g.stroke(); } },
    anima(g, t) { g.save(); g.lineWidth = 15; for (let i = 0; i < 8; i++) { g.strokeStyle = alfa(iris0(i + (t * 1.2 | 0)), .3); g.beginPath(); g.arc(640, PISO + 30, 560 - i * 16 + Math.sin(t * 1.3 + i * .4) * 7, Math.PI, TAU); g.stroke(); } g.restore(); for (let i = 0; i < 12; i++) { const [x, y, a, b] = PART[i], py = 60 + y * .75 + Math.sin(t * (.4 + a) + b * 9) * 26, e = 14 + a * 26; g.save(); g.translate(x, py); g.rotate(Math.sin(t * .3 + b * 8) * .5); g.fillStyle = alfa(iris0(i), .3); g.beginPath(); g.moveTo(0, -e * 1.6); g.lineTo(e * .6, 0); g.lineTo(0, e * 1.6); g.lineTo(-e * .6, 0); g.fill(); g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.moveTo(0, -e * 1.6); g.lineTo(e * .6, 0); g.lineTo(0, 0); g.fill(); g.restore(); } },
  },
};
function iris0(i) { return IRIS[((i % 8) + 8) % 8]; }
const _fondos = new Map();
function fondoDe(id) { let c = _fondos.get(id); if (!c) { c = lienzo(ANCHO * ESC_FONDO, ALTO * ESC_FONDO); const g = c.getContext('2d'); g.scale(ESC_FONDO, ESC_FONDO); ESCENARIOS[id].pinta(g); _fondos.set(id, c); } return c; }
function dibujaEscenario(g, id, t) {
  const E = ESCENARIOS[id]; g.drawImage(fondoDe(id), 0, 0, ANCHO, ALTO); E.anima(g, t);
  for (const [x, y, w] of E.plats) { // plataformas
    halo(g, x + w / 2, y + 12, w * .62, E.borde, .22); g.fillStyle = '#150a2c'; g.beginPath(); g.roundRect(x - 3, y - 3, w + 6, 22, 9); g.fill(); const d = g.createLinearGradient(0, y, 0, y + 16); d.addColorStop(0, mezcla(E.borde, '#ffffff', .25)); d.addColorStop(.3, mezcla(E.borde, '#2a1650', .5)); d.addColorStop(1, '#22123f'); g.fillStyle = d; g.beginPath(); g.roundRect(x, y, w, 16, 7); g.fill();
  }
}

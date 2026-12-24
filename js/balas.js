/* Motor de proyectiles: dibujos prerenderizados, movimiento y choques.
 *
 * Una bala es un objeto con: x y vx vy r(adio de daño) t(ipo de dibujo) col d(año) vida lado(0|1) y,
 * según el caso: ac(eleración, 1/s) vmax grav rebote onda{a,f} giro(rad/s) busca(rad/s) buscaT espera
 * apunta(al terminar la espera) parte{t,fn} hp(cuántos choques aguanta; 1 si no se indica) esc(ala) orbita{r,v,t}.
 */
'use strict';
const ESC_SPR = 2; // los dibujos se guardan al doble para que no se vean borrosos
const _spr = new Map();
const COL_LADO = ['#35e6ff', '#ff4a6b'];

const DIB = {
  // [radio visual, función(g, color)]; el origen es el centro y "adelante" es +x
  orbe: [13, (g, c) => { const d = g.createRadialGradient(-2, -3, 1, 0, 0, 13); d.addColorStop(0, '#fff'); d.addColorStop(.42, '#fff'); d.addColorStop(.62, claro(c, .25)); d.addColorStop(1, c); g.fillStyle = d; circ(g, 0, 0, 12); }],
  ki: [22, (g, c) => {
    g.fillStyle = alfa(c, .55); g.beginPath(); g.moveTo(-34, 0); g.quadraticCurveTo(-14, -20, 4, -17); g.arc(0, 0, 18, -1.3, 1.3); g.quadraticCurveTo(-14, 20, -34, 0); g.fill();
    g.fillStyle = c; g.beginPath(); g.moveTo(-26, -5); g.quadraticCurveTo(-10, -15, 2, -14); g.arc(0, 0, 15, -1.3, 1.3); g.quadraticCurveTo(-8, 13, -22, 6); g.quadraticCurveTo(-12, 1, -26, -5); g.fill();
    g.fillStyle = claro(c, .55); circ(g, 2, 0, 10.5); g.fillStyle = '#fff'; circ(g, 4, 0, 7);
    g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.beginPath(); g.arc(1, 0, 13, -.9, .6); g.stroke();
  }],
  escama: [13, (g, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(13, 0); g.quadraticCurveTo(2, -10, -12, -7); g.quadraticCurveTo(-6, 0, -12, 7); g.quadraticCurveTo(2, 10, 13, 0); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(1, 0, 6, 3, 0, 0, TAU); g.fill(); }],
  petalo: [12, (g, c) => { const d = g.createLinearGradient(-11, 0, 12, 0); d.addColorStop(0, '#fff'); d.addColorStop(.5, claro(c, .35)); d.addColorStop(1, c); g.fillStyle = d; g.beginPath(); g.moveTo(-11, 0); g.bezierCurveTo(-4, -11, 8, -11, 13, 0); g.bezierCurveTo(8, 11, -4, 11, -11, 0); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-8, 0); g.lineTo(6, 0); g.stroke(); }],
  aguja: [15, (g, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, 17, 5, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(1, 0, 13, 2.6, 0, 0, TAU); g.fill(); }],
  estrella: [14, (g, c) => { g.fillStyle = c; astro(g, 0, 0, 14, 6.5, 5); g.fill(); g.fillStyle = '#fff'; astro(g, 0, 0, 8, 4, 5); g.fill(); }],
  luna: [15, (g, c) => { g.fillStyle = c; g.beginPath(); g.arc(0, 0, 14, -2.2, 2.2); g.arc(-7, 0, 11.5, 1.45, -1.45, true); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(1, 0, 10, -1.6, 1.6); g.arc(-4, 0, 11, 1.1, -1.1, true); g.fill(); }],
  nota: [14, (g, c) => { g.rotate(0); g.fillStyle = c; g.beginPath(); g.ellipse(-3, 7, 8, 6, -.4, 0, TAU); g.fill(); g.fillRect(2, -13, 4, 20); g.beginPath(); g.moveTo(2, -14); g.quadraticCurveTo(14, -10, 13, 1); g.quadraticCurveTo(9, -5, 2, -5); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-3, 7, 4.6, 3, -.4, 0, TAU); g.fill(); g.fillRect(3, -11, 1.8, 16); }],
  onda: [15, (g, c) => { g.lineCap = 'round'; g.strokeStyle = c; g.lineWidth = 9; g.beginPath(); g.arc(-10, 0, 17, -.75, .75); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 3.6; g.stroke(); }],
  vinilo: [19, (g, c) => { g.fillStyle = '#1b1030'; circ(g, 0, 0, 19); g.strokeStyle = '#6d5b99'; g.lineWidth = 1; for (const r of [16, 13.5, 11]) { g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); } g.fillStyle = alfa('#ffffff', .3); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 18, -.9, -.4); g.fill(); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 18, 2.2, 2.7); g.fill(); g.fillStyle = c; circ(g, 0, 0, 8.5); g.fillStyle = '#fff'; circ(g, 0, 0, 2.5); g.strokeStyle = c; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 18.5, 0, TAU); g.stroke(); }],
  craneo: [16, (g, c) => { g.fillStyle = c; circ(g, 0, -2, 15.5); g.fillRect(-8, 6, 16, 10); g.fillStyle = '#fff'; circ(g, 0, -2, 12.5); g.fillRect(-6, 6, 12, 7); g.fillStyle = '#2a0f3d'; circ(g, -5, -1, 4); circ(g, 5, -1, 4); g.beginPath(); g.moveTo(0, 3); g.lineTo(-2, 7); g.lineTo(2, 7); g.fill(); g.fillRect(-3, 10, 1.3, 4); g.fillRect(1.5, 10, 1.3, 4); g.fillStyle = c; circ(g, -5, -1, 1.8); circ(g, 5, -1, 1.8); }],
  hueso: [15, (g, c) => { g.fillStyle = c; g.beginPath(); for (const [x, y] of [[-12, -5], [-12, 5], [12, -5], [12, 5]]) { g.moveTo(x + 7, y); g.arc(x, y, 6.6, 0, TAU); } g.rect(-12, -5, 24, 10); g.fill(); g.fillStyle = '#fff'; g.beginPath(); for (const [x, y] of [[-12, -5], [-12, 5], [12, -5], [12, 5]]) { g.moveTo(x + 4, y); g.arc(x, y, 4, 0, TAU); } g.rect(-12, -2.6, 24, 5.2); g.fill(); }],
  flama: [15, (g, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(-20, 0); g.quadraticCurveTo(-6, -13, 6, -10); g.arc(4, 0, 10.5, -1.4, 1.4); g.quadraticCurveTo(-6, 13, -20, 0); g.fill(); g.fillStyle = claro('#ffe14b', .2); circ(g, 4, 0, 7); g.fillStyle = '#fff'; circ(g, 5, 0, 4.4); }],
  shuriken: [15, (g, c) => { g.fillStyle = c; astro(g, 0, 0, 16, 6, 4); g.fill(); g.fillStyle = '#fff'; astro(g, 0, 0, 11, 4.4, 4); g.fill(); g.fillStyle = '#23123a'; circ(g, 0, 0, 2.8); }],
  burbuja: [18, (g, c) => { const d = g.createRadialGradient(0, 0, 4, 0, 0, 18); d.addColorStop(0, alfa(c, .12)); d.addColorStop(.72, alfa(c, .4)); d.addColorStop(1, claro(c, .3)); g.fillStyle = d; circ(g, 0, 0, 18); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 17, 0, TAU); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-6, -8, 5, 2.8, -.6, 0, TAU); g.fill(); circ(g, 7, 8, 1.8); }],
  hoja: [17, (g, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 17, .3, TAU - .3); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.6; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(i * 1.05) * 13, Math.sin(i * 1.05) * 13); g.stroke(); } g.fillStyle = '#fff'; circ(g, 0, 0, 4.5); }],
  misil: [16, (g, c) => { g.fillStyle = '#ffd64b'; g.beginPath(); g.moveTo(-12, -4); g.lineTo(-23, 0); g.lineTo(-12, 4); g.fill(); g.fillStyle = c; g.beginPath(); g.moveTo(-13, -9); g.lineTo(-5, -5); g.lineTo(6, -5); g.quadraticCurveTo(14, -3, 17, 0); g.quadraticCurveTo(14, 3, 6, 5); g.lineTo(-5, 5); g.lineTo(-13, 9); g.fill(); g.fillStyle = '#fff'; g.fillRect(-8, -2.6, 15, 5.2); g.beginPath(); g.arc(7, 0, 2.6, -1.57, 1.57); g.fill(); }],
  mina: [16, (g, c) => { g.strokeStyle = c; g.lineWidth = 4; for (let i = 0; i < 4; i++) { const a = i * TAU / 8; g.beginPath(); g.moveTo(-Math.cos(a) * 17, -Math.sin(a) * 17); g.lineTo(Math.cos(a) * 17, Math.sin(a) * 17); g.stroke(); } g.fillStyle = '#f4f7ff'; circ(g, 0, 0, 11.5); g.fillStyle = c; circ(g, 0, 0, 6.5); g.fillStyle = '#fff'; circ(g, -1.5, -1.5, 2.6); }],
  cristal: [16, (g, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(18, 0); g.lineTo(2, -8); g.lineTo(-14, 0); g.lineTo(2, 8); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(13, 0); g.lineTo(2, -5); g.lineTo(-8, 0); g.fill(); g.fillStyle = claro(c, .6); g.beginPath(); g.moveTo(13, 0); g.lineTo(2, 5); g.lineTo(-8, 0); g.fill(); }],
};
const GIRAN = new Set(['estrella', 'vinilo', 'shuriken', 'hueso', 'mina', 'craneo', 'luna', 'hoja']);
const DERECHAS = new Set(['nota', 'burbuja', 'orbe']); // no se orientan con la velocidad
function circ(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
function astro(g, x, y, R, r, n) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, q = i % 2 ? r : R; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); }

// Dibujo + halo de color + borde del bando (celeste = jugador 1, rojo = jugador 2)
function spriteBala(t, col, lado) {
  const k = t + col + lado; let s = _spr.get(k);
  if (s) return s;
  const [R, f] = DIB[t], M = R + 24, base = lienzo(M * 2 * ESC_SPR, M * 2 * ESC_SPR), b = base.getContext('2d');
  b.scale(ESC_SPR, ESC_SPR); b.translate(M, M); f(b, col);
  s = lienzo(base.width, base.height); const g = s.getContext('2d');
  const h = g.createRadialGradient(s.width / 2, s.height / 2, 0, s.width / 2, s.height / 2, s.width / 2);
  h.addColorStop(0, alfa(col, .6)); h.addColorStop(.45, alfa(col, .26)); h.addColorStop(1, alfa(col, 0));
  g.fillStyle = h; g.fillRect(0, 0, s.width, s.height);
  const sil = lienzo(base.width, base.height), q = sil.getContext('2d');
  const borde = (c, w) => {
    q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, sil.width, sil.height);
    for (let i = 0; i < 16; i++) q.drawImage(base, Math.cos(i * TAU / 16) * w * ESC_SPR, Math.sin(i * TAU / 16) * w * ESC_SPR);
    q.globalCompositeOperation = 'source-in'; q.fillStyle = c; q.fillRect(0, 0, sil.width, sil.height); g.drawImage(sil, 0, 0);
  };
  borde(COL_LADO[lado], 3.4); borde('#180a2b', 1.7);
  g.drawImage(base, 0, 0);
  s.lado = M * 2; _spr.set(k, s); return s;
}

const TOPE_BALAS = 1100;
class Balas {
  constructor() { this.l = []; this.cola = []; this.potencia = [1, 1]; } // potencia: aguante mínimo de cada bando (sube con el súper)
  nueva(o) {
    if (this.l.length >= TOPE_BALAS) return null;
    const b = Object.assign({ x: 0, y: 0, vx: 0, vy: 0, r: 7, t: 'orbe', col: '#ffffff', d: 5, vida: 9, lado: 0, e: 0, hp: 0, esc: 1, giraV: 0, rot: 0, roce: false, muerta: false }, o);
    if (GIRAN.has(b.t)) b.giraV = o.giraV ?? 5;
    b.hp = Math.max(b.hp, this.potencia[b.lado]);
    b.x0 = b.x; b.y0 = b.y; b.px = b.x; b.py = b.y; b.vida0 = b.vida;
    this.l.push(b); return b;
  }
  // Encola una función para dentro de `t` segundos; se corta si `vivo()` deja de cumplirse
  luego(t, fn, vivo) { this.cola.push({ t, fn, vivo }); }
  paso(dt, juego) {
    for (let i = this.cola.length - 1; i >= 0; i--) {
      const c = this.cola[i]; c.t -= dt;
      if (c.t <= 0) { this.cola.splice(i, 1); if (!c.vivo || c.vivo()) c.fn(); }
    }
    const pj = juego.pj;
    for (const b of this.l) {
      b.e += dt; b.vida -= dt; b.px = b.x; b.py = b.y;
      if (b.vida <= 0) { b.muerta = true; continue; }
      const rival = pj[1 - b.lado];
      if (b.orbita) { // gira alrededor de su dueño hasta que la suelta
        const o = b.orbita, p = pj[b.lado]; o.a += o.v * dt; o.t -= dt; const rr = o.r * Math.min(1, b.e * 3);
        b.x = p.x + Math.cos(o.a) * rr; b.y = p.y - 78 + Math.sin(o.a) * rr; b.rot = o.a;
        if (o.t <= 0) { const a = Math.atan2(rival.cy - b.y, rival.x - b.x); b.vx = Math.cos(a) * o.sal; b.vy = Math.sin(a) * o.sal; b.orbita = null; AUDIO.fx('tiro'); }
        continue;
      }
      if (b.espera > 0) {
        b.espera -= dt; b.vx *= 1 - 3 * dt; b.vy *= 1 - 3 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.espera <= 0 && b.apunta) { const a = Math.atan2(rival.cy - b.y, rival.x - b.x) + (b.desv || 0); b.vx = Math.cos(a) * b.apunta; b.vy = Math.sin(a) * b.apunta; }
        if (b.espera <= 0 && b.sal) { b.vx = b.sal[0]; b.vy = b.sal[1]; }
        continue;
      }
      if (b.parte && b.e >= b.parte.t) { const f = b.parte.fn; b.parte = null; f(b); if (b.muerta) continue; }
      if (b.busca && b.buscaT > 0) {
        b.buscaT -= dt; const v = Math.hypot(b.vx, b.vy), a = Math.atan2(b.vy, b.vx), q = Math.atan2(rival.cy - b.y, rival.x - b.x), n = a + lim(difAng(a, q), -b.busca * dt, b.busca * dt);
        b.vx = Math.cos(n) * v; b.vy = Math.sin(n) * v;
      }
      if (b.giro) { const c = Math.cos(b.giro * dt), s = Math.sin(b.giro * dt), x = b.vx; b.vx = x * c - b.vy * s; b.vy = x * s + b.vy * c; if (b.giroFin && b.e > b.giroFin) b.giro = 0; }
      if (b.ac) { const v = Math.hypot(b.vx, b.vy), n = lim(v * (1 + b.ac * dt), 20, b.vmax || 420); if (v > 1) { b.vx *= n / v; b.vy *= n / v; } }
      if (b.grav) b.vy = Math.min(b.vy + b.grav * dt, 430);
      if (b.vuelve) b.vx += b.vuelve * dt;
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.onda) { const o = b.onda, v = Math.hypot(b.vx, b.vy) || 1, f = Math.sin(b.e * o.f + (o.p || 0)) - Math.sin((b.e - dt) * o.f + (o.p || 0)); b.x += -b.vy / v * f * o.a; b.y += b.vx / v * f * o.a; }
      b.rot += b.giraV * dt;
      if (b.rebote > 0) {
        if (b.y > PISO - 8 && b.vy > 0) { b.y = PISO - 8; b.vy *= -(b.elast || 1); b.rebote--; }
        else if (b.y < 14 && b.vy < 0) { b.vy *= -1; b.rebote--; }
        if ((b.x < 14 && b.vx < 0) || (b.x > ANCHO - 14 && b.vx > 0)) { b.vx *= -1; b.rebote--; }
      } else if (b.y > PISO + (b.grav ? 6 : 30) && b.vy > 0) { b.muerta = true; if (b.alPiso) b.alPiso(b); else juego.fx.chispa(b.x, PISO, b.col, 2); }
      if ((b.x < -60 && b.vx <= 0) || (b.x > ANCHO + 60 && b.vx >= 0) || b.x < -400 || b.x > ANCHO + 400 || (b.y < -60 && b.vy <= 0 && !b.grav && !b.giro)) b.muerta = true;
    }
    this.limpia();
  }
  // Los poderes de bandos contrarios se anulan al tocarse; los pesados (hp alto) aguantan varios choques.
  // Cuadrícula de 64 px para no comparar todas contra todas.
  choques(juego) {
    const C = 64, M = new Map(), k = (x, y) => (x + 50) * 1000 + y + 50; let n = 0;
    for (const b of this.l) if (b.lado) { const q = k(Math.floor(b.x / C), Math.floor(b.y / C)), c = M.get(q); if (c) c.push(b); else M.set(q, [b]); }
    if (!M.size) return;
    for (const p of this.l) {
      if (p.lado) continue; const cx = Math.floor(p.x / C), cy = Math.floor(p.y / C);
      for (let i = cx - 1; i <= cx + 1 && !p.muerta; i++) for (let j = cy - 1; j <= cy + 1 && !p.muerta; j++) {
        const c = M.get(k(i, j)); if (!c) continue;
        for (const b of c) {
          if (b.muerta) continue; const dx = b.x - p.x, dy = b.y - p.y, R = p.r * p.esc + b.r * b.esc + 1; if (dx * dx + dy * dy >= R * R) continue;
          const m = Math.min(p.hp, b.hp), x = (b.x + p.x) / 2, y = (b.y + p.y) / 2; p.hp -= m; b.hp -= m; n++;
          juego.fx.chispa(x, y, b.col, 3); juego.fx.chispa(x, y, p.col, 3); if (n < 8) juego.fx.aro(x, y, '#ffffff', 26);
          for (const q of [p, b]) if (q.hp <= 0) { q.muerta = true; if (q.esc >= 1.5) juego.fx.aro(q.x, q.y, q.col, 90); }
          if (p.muerta) break;
        }
      }
    }
    if (n) { AUDIO.fx('choque'); this.limpia(); }
  }
  limpia() { let n = 0; for (const b of this.l) if (!b.muerta) this.l[n++] = b; this.l.length = n; }
  dibuja(g, tenue, a) {
    for (const b of this.l) {
      const s = spriteBala(b.t, b.col, b.lado), nace = Math.min(1, .35 + b.e * 6), k = b.esc * nace * (b.t === 'burbuja' ? 1 + Math.sin(b.e * 6) * .05 : 1), w = s.lado * k;
      g.globalAlpha = (b.lado === tenue ? .5 : 1) * Math.min(1, b.vida * 4);
      const x = mez(b.px, b.x, a), y = mez(b.py, b.y, a);
      const r = b.giraV ? b.rot : DERECHAS.has(b.t) ? 0 : Math.atan2(b.vy, b.vx);
      if (r) { g.save(); g.translate(x, y); g.rotate(r); g.drawImage(s, -w / 2, -w / 2, w, w); g.restore(); }
      else g.drawImage(s, x - w / 2, y - w / 2, w, w);
    }
    g.globalAlpha = 1;
  }
}

/* Personajes: esqueleto articulado, poses, telas con física y dibujo vectorial (contorno + sombra de cómic).
 * Todo se dibuja mirando a la derecha con el origen en los pies; +y es hacia abajo. */
'use strict';
const TINTA = '#150821';
let PLANO = null;   // si tiene un color, todo se pinta plano (estelas, destello de golpe)
let LEJOS = 0;      // brazo y pierna del fondo: más oscuros

function pinta(g, p, col, o = {}) {
  const c = PLANO || (LEJOS ? oscuro(col, LEJOS) : col);
  if (o.borde !== 0) { g.lineWidth = o.borde || 4.2; g.strokeStyle = PLANO || TINTA; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(p); }
  if (PLANO || o.liso) { g.fillStyle = c; g.fill(p); return; }
  g.fillStyle = mezcla(c, o.som || '#2a0a55', .42); g.fill(p);
  g.save(); g.clip(p); g.translate(o.sx ?? 2.6, o.sy ?? -2.2); g.fillStyle = c; g.fill(p);
  if (o.brillo !== 0) { g.translate((o.sx ?? 2.6) * 1.7, (o.sy ?? -2.2) * 2.2); g.fillStyle = alfa(claro(c, .5), o.brillo || .28); g.fill(p); }
  g.restore();
}
const T2 = d => new Path2D(d);
function trazo(g, p, col, w = 2) { if (PLANO) return; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = LEJOS ? oscuro(col, LEJOS) : col; g.stroke(p); }
function mancha(g, p, col) { if (PLANO) return; g.fillStyle = LEJOS && col[0] === '#' ? oscuro(col, LEJOS) : col; g.fill(p); }
function miembro(x1, y1, r1, x2, y2, r2, b = 0) {
  const a = Math.atan2(y2 - y1, x2 - x1), n = a + Math.PI / 2, c = Math.cos(n), s = Math.sin(n), mx = (x1 + x2) / 2, my = (y1 + y2) / 2, rm = (r1 + r2) / 2 + b, p = new Path2D();
  p.moveTo(x1 + c * r1, y1 + s * r1); p.arc(x1, y1, r1, n, n + Math.PI);
  p.quadraticCurveTo(mx - c * rm, my - s * rm, x2 - c * r2, y2 - s * r2); p.arc(x2, y2, r2, n + Math.PI, n + TAU);
  p.quadraticCurveTo(mx + c * rm, my + s * rm, x1 + c * r1, y1 + s * r1); p.closePath(); return p;
}
const bola = (x, y, r, r2 = r, a = 0) => { const p = new Path2D(); p.ellipse(x, y, r, r2, a, 0, TAU); return p; };
const poli = (...v) => { const p = new Path2D(); for (let i = 0; i < v.length; i += 2) p.lineTo(v[i], v[i + 1]); p.closePath(); return p; };
const linea = (...v) => { const p = new Path2D(); p.moveTo(v[0], v[1]); for (let i = 2; i < v.length; i += 2) p.lineTo(v[i], v[i + 1]); return p; };
function cinta(pts, w) { // tela: polilínea con ancho variable w(0..1)
  const n = pts.length, I = [], D = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, q = w(i / (n - 1)), nx = -(b[1] - a[1]) / l * q, ny = (b[0] - a[0]) / l * q;
    I.push([pts[i][0] + nx, pts[i][1] + ny]); D.unshift([pts[i][0] - nx, pts[i][1] - ny]);
  }
  const p = new Path2D(), sigue = L => { for (let i = 1; i < L.length - 1; i++) p.quadraticCurveTo(L[i][0], L[i][1], (L[i][0] + L[i + 1][0]) / 2, (L[i][1] + L[i + 1][1]) / 2); const f = L[L.length - 1]; p.lineTo(f[0], f[1]); };
  p.moveTo(I[0][0], I[0][1]); sigue(I); p.lineTo(D[0][0], D[0][1]); sigue(D); p.closePath(); return p;
}
// Dibuja dentro de un sistema girado
function en(g, x, y, a, f, e = 1) { g.save(); g.translate(x, y); g.rotate(a); if (e !== 1) g.scale(e, e); f(); g.restore(); }

/* ---------- poses: ángulos desde "abajo", positivo = adelante; el segundo es relativo al primero ---------- */
const POSES = {
  quieto: { inc: .06, cab: 0, bF: [-.35, 1.95], bB: [.55, 1.55], pF: [-.5, -.18], pB: [.52, -.42] },
  salto: { inc: .12, cab: -.1, bF: [-.9, .9], bB: [1.7, .7], pF: [.35, -1.5], pB: [1.25, -1.5] },
  caida: { inc: -.04, cab: .15, bF: [-1.9, .4], bB: [2.0, .3], pF: [-.4, -.5], pB: [.7, -1.0] },
  agacha: { inc: .38, cab: -.25, bF: [-.1, 2.1], bB: [.7, 1.6], pF: [.55, -2.05], pB: [1.62, -1.75] },
  dash: { inc: .75, cab: -.5, bF: [-1.5, .2], bB: [-.9, .4], pF: [-1.0, -.35], pB: [.9, -1.7] },
  a1: { inc: .24, cab: -.1, bF: [1.5, .06], bB: [-.7, 1.5], pF: [-.85, -.05], pB: [.95, -.85] },
  a2: { inc: .16, cab: -.05, bF: [1.25, .35], bB: [1.75, -.05], pF: [-.7, -.1], pB: [.8, -.7] },
  a3: { inc: -.12, cab: -.25, bF: [3.5, -.1], bB: [.35, 1.9], pF: [-.3, -.1], pB: [.75, -1.0] },
  a4: { inc: -.1, cab: -.15, bF: [3.6, -.25], bB: [2.35, .25], pF: [-.62, -.1], pB: [.62, -.4] },
  super: { inc: -.16, cab: -.2, bF: [-1.75, -.35], bB: [1.85, .4], pF: [-.65, -.1], pB: [.65, -.25] },
  dolor: { inc: -.5, cab: -.35, bF: [.9, .5], bB: [1.5, .4], pF: [-.15, -.5], pB: [.75, -.35] },
  ko: { inc: -.1, cab: -.2, bF: [2.5, .4], bB: [1.7, .3], pF: [.1, -.25], pB: [.45, -.7] },
  gana: { inc: -.08, cab: -.16, bF: [3.5, -.15], bB: [.75, 2.0], pF: [-.32, -.02], pB: [.34, -.08] },
  presume: { inc: -.02, cab: .04, bF: [-.6, 1.75], bB: [.95, 1.75], pF: [-.34, -.02], pB: [.38, -.14] },
};
const CAMPOS = ['bF', 'bB', 'pF', 'pB'];
const copiaPose = p => ({ inc: p.inc, cab: p.cab, bF: [...p.bF], bB: [...p.bB], pF: [...p.pF], pB: [...p.pB] });

class Muneco {
  constructor(ch, pal = 0) {
    this.ch = ch; this.c = ch.pal[pal % ch.pal.length]; this.pose = copiaPose(POSES.quieto); this.t = azar(10); this.fase = 0;
    this.x = 0; this.y = 0; this.f = 1; this.e = 1; this.estado = 'quieto'; this.suelo = true; this.gesto = 'normal'; this.giro = 0; this.cad = {}; this.parp = 2; this.vx = 0; this.carga = 0;
    for (const k in ch.telas || {}) this.cad[k] = null;
    this.rig = this.calcula();
  }
  anima(dt) {
    this.t += dt; const P = this.pose; let o = POSES[this.estado] || (this.ch.poses && this.ch.poses[this.estado]) || POSES.quieto;
    if (this.ch.poses && this.ch.poses[this.estado]) o = this.ch.poses[this.estado];
    const v = this.estado === 'corre' ? 24 : /^a\d|super|dolor|dash/.test(this.estado) ? 26 : 13, k = 1 - Math.exp(-v * dt);
    const resp = Math.sin(this.t * 3.1) * .05;
    let q = o;
    if (this.estado === 'corre') {
      this.fase += dt * 11.5 * (this.vx * this.f >= 0 ? 1 : -1); const s = Math.sin(this.fase), c = Math.cos(this.fase), ad = this.vx * this.f >= 0;
      q = { inc: ad ? .24 : -.06, cab: ad ? -.12 : .05, bF: [-.35 - s * .5, 1.7], bB: [.45 + s * .4, 1.5], pF: [s * .78, -.35 - Math.max(0, c) * 1.0], pB: [-s * .78, -.35 - Math.max(0, -c) * 1.0] };
    }
    P.inc += (q.inc + (o === POSES.quieto ? resp * .4 : 0) - P.inc) * k; P.cab += (q.cab - resp * .5 - P.cab) * k;
    for (const m of CAMPOS) for (let i = 0; i < 2; i++) P[m][i] += (q[m][i] + (m[0] === 'b' && i === 0 ? resp : 0) + (m[0] === 'p' && o === POSES.quieto ? (i ? -1 : .5) * (resp + .05) : 0) - P[m][i]) * k;
    this.parp -= dt; if (this.parp < -.12) this.parp = azar(1.5, 4);
    this.rig = this.calcula(); this.telas(dt);
  }
  calcula() {
    const b = this.ch.cuerpo, P = this.pose, r = {}, pata = (ox, [a, q]) => { const k = [ox + Math.sin(a) * b.p1, Math.cos(a) * b.p1]; return [[ox, 0], k, [k[0] + Math.sin(a + q) * b.p2, k[1] + Math.cos(a + q) * b.p2], a + q]; };
    const F = pata(-b.cad, P.pF), B = pata(b.cad, P.pB), flota = b.flota ? 16 + Math.sin(this.t * 2.6) * 4 : 0;
    const hy = this.suelo ? -Math.max(F[2][1], B[2][1]) - b.pie - flota : -(b.p1 + b.p2) * .86 - b.pie;
    const baja = L => { for (let i = 0; i < 3; i++) L[i][1] += hy; return L; };
    r.pF = baja(F); r.pB = baja(B); r.cad = [0, hy];
    const s = Math.sin(P.inc), c = Math.cos(P.inc), loc = (x, y) => [x * c - y * s, hy + x * s + y * c]; r.loc = loc;
    const T = b.torso, brazo = (o, [a, q]) => { a -= P.inc * .5; const k = [o[0] + Math.sin(a) * b.b1, o[1] + Math.cos(a) * b.b1]; return [o, k, [k[0] + Math.sin(a + q) * b.b2, k[1] + Math.cos(a + q) * b.b2], a + q]; };
    r.bF = brazo(loc(-b.hom * .8, -T + 6), P.bF); r.bB = brazo(loc(b.hom * .72, -T + 6), P.bB);
    r.cuello = loc(1, -T); const ac = P.inc * .6 + P.cab; r.ac = ac; r.cab = [r.cuello[0] + Math.sin(ac) * b.cue + 1, r.cuello[1] - Math.cos(ac) * b.cue];
    const cc = Math.cos(ac), cs = Math.sin(ac); r.enCab = (x, y) => [r.cab[0] + (x * cc - y * cs) * b.ec, r.cab[1] + (x * cs + y * cc) * b.ec];
    return r;
  }
  telas(dt) {
    const D = this.ch.telas; if (!D) return;
    for (const k in D) {
      const d = D[k], [ax, ay] = d.de(this.rig), gx = this.x + ax * this.f * this.e, gy = this.y + ay * this.e, L = d.largo * this.e; let p = this.cad[k];
      if (!p || Math.hypot(p[0].x - gx, p[0].y - gy) > 160 * this.e) { p = this.cad[k] = []; for (let i = 0; i < d.n; i++) { const x = gx - this.f * i * L * .5, y = gy + i * L * .8; p.push({ x, y, ax: x, ay: y }); } }
      p[0].x = gx; p[0].y = gy;
      const vi = (d.viento ?? 120) * this.e;
      for (let i = 1; i < p.length; i++) {
        const q = p[i], vx = (q.x - q.ax) * .93, vy = (q.y - q.ay) * .93; q.ax = q.x; q.ay = q.y;
        q.x += vx + (-this.f * vi * (.8 + .6 * Math.sin(this.t * 3.4 + i * .8 + (d.des || 0)))) * dt * dt * 6;
        q.y += vy + ((d.grav ?? 500) * this.e + Math.sin(this.t * 5 + i + (d.des || 0)) * vi) * dt * dt * 2;
      }
      for (let it = 0; it < 4; it++) for (let i = 1; i < p.length; i++) {
        const a = p[i - 1], q = p[i], dx = q.x - a.x, dy = q.y - a.y, l = Math.hypot(dx, dy) || 1, m = (l - L) / l;
        if (i === 1) { q.x -= dx * m; q.y -= dy * m; } else { a.x += dx * m * .5; a.y += dy * m * .5; q.x -= dx * m * .5; q.y -= dy * m * .5; }
        if (this.giro === 0 && q.y > this.y - 2 && this.suelo) q.y = this.y - 2;
      }
    }
  }
  tela(k) { const p = this.cad[k]; return p ? p.map(q => [(q.x - this.x) * this.f / this.e, (q.y - this.y) / this.e]) : [[0, 0], [0, 1]]; }
  dibuja(g, x = this.x, y = this.y) {
    g.save(); g.translate(x, y); g.scale(this.f * this.e, this.e);
    if (this.giro) { g.translate(0, -18); g.rotate(this.giro); g.translate(0, 18 * Math.cos(this.giro)); }
    const c = this.ch, r = this.rig;
    if (c.fondo) c.fondo(g, this, r);
    LEJOS = .3; c.brazo(g, this, r.bB, 0, r); c.pierna(g, this, r.pB, 0, r); LEJOS = 0;
    c.pierna(g, this, r.pF, 1, r);
    en(g, r.cad[0], r.cad[1], this.pose.inc, () => c.torso(g, this, r));
    if (c.medio) c.medio(g, this, r);
    if (!c.cabezaAlFinal) en(g, r.cab[0], r.cab[1], r.ac, () => c.cabeza(g, this, r), c.cuerpo.ec);
    c.brazo(g, this, r.bF, 1, r);
    if (c.cabezaAlFinal) en(g, r.cab[0], r.cab[1], r.ac, () => c.cabeza(g, this, r), c.cuerpo.ec);
    if (c.frente) c.frente(g, this, r);
    g.restore();
  }
}

/* ---------- piezas comunes ---------- */
const CARA = T2('M-14,-5 C-15,-20 4,-24 13,-15 C17,-11 16,-5 15.5,-1 L16.5,4 L14.5,6 C14,12 11,17 6,17.5 C0,17.5 -7,12 -10,6 C-13,4 -14,0 -14,-5 Z');
function torsoBase(h, t, cin) { return T2(`M${-h},${-t + 7} Q${-h * .7},${-t - 2} 0,${-t - 2} Q${h * .75},${-t - 2} ${h},${-t + 7} C${h + 2},${-t * .5} ${cin},${-t * .4} ${cin},1 L${-cin},1 C${-cin},${-t * .4} ${-h - 2},${-t * .5} ${-h},${-t + 7} Z`); }
function ojo(g, m, x, y, w, h, iris, ang = 0, ceja = TINTA) {
  if (PLANO) return;
  en(g, x, y, ang, () => {
    if (m.gesto === 'dolor') { trazo(g, linea(-w, -h * .7, w * .5, 0, -w, h * .7), TINTA, 2); return; }
    if (m.gesto === 'feliz' || m.parp < 0) { trazo(g, T2(`M${-w},${h * .3} Q0,${m.parp < 0 ? h * .6 : -h * .9} ${w},${h * .3}`), TINTA, 2); }
    else {
      const p = T2(`M${-w},${-h * .5} Q0,${-h * 1.15} ${w},${-h * .3} Q${w * .8},${h} 0,${h} Q${-w * .8},${h * .9} ${-w},${-h * .5} Z`);
      mancha(g, p, '#ffffff'); g.save(); g.clip(p); mancha(g, bola(w * .2, 0, w * .62, h * 1.0), iris); mancha(g, bola(w * .25, 0, w * .3, h * .55), TINTA); mancha(g, bola(w * .02, -h * .4, w * .22), '#ffffff'); g.restore();
      trazo(g, T2(`M${-w - .6},${-h * .45} Q0,${-h * 1.25} ${w + .4},${-h * .3}`), TINTA, 2.2);
    }
    const e = m.gesto === 'ataque' ? 1.2 : 0; trazo(g, linea(-w - .5, -h * 1.75 - e * .3, w + .5, -h * 1.75 + (x > 8 ? -e : e)), ceja, 2.2);
  });
}
function boca(g, m, x, y, w = 4.5, labio = '#8a2b3d') {
  if (PLANO) return;
  if (m.gesto === 'ataque' || m.gesto === 'dolor') { const p = T2(`M${x - w},${y - 1} Q${x},${y - 2.5} ${x + w},${y - 1.6} Q${x + w * .6},${y + 5} ${x},${y + 5} Q${x - w * .8},${y + 4} ${x - w},${y - 1} Z`); trazo(g, p, TINTA, 2.2); mancha(g, p, '#5c1030'); mancha(g, T2(`M${x - w + 1},${y - .6} L${x + w - 1},${y - 1.2} L${x + w - 1.6},${y + 1} L${x - w + 1.5},${y + 1.2} Z`), '#ffffff'); }
  else if (m.gesto === 'feliz') { const p = T2(`M${x - w},${y - 1.5} Q${x},${y + .5} ${x + w},${y - 2.5} Q${x + 1},${y + 5} ${x - w},${y - 1.5} Z`); trazo(g, p, TINTA, 2); mancha(g, p, '#ffffff'); }
  else trazo(g, T2(`M${x - w * .8},${y} Q${x},${y + 1.6} ${x + w * .8},${y - 1.2}`), labio, 1.9);
}
// Mano: puño o palma abierta (al atacar)
function mano(g, m, [x, y], a, r, col, abierta) {
  en(g, x, y, -a, () => {
    if (abierta) {
      for (const [q, l] of [[-.6, .95], [-.2, 1.25], [.2, 1.3], [.62, 1.1]]) pinta(g, miembro(Math.sin(q) * r * .5, r * .3, r * .34, Math.sin(q) * r * l * 1.3, r * .4 + Math.cos(q) * r * l, r * .26), col, { borde: 3, brillo: 0 });
      pinta(g, bola(0, r * .3, r * .92, r), col, { borde: 3 });
      pinta(g, miembro(r * .5, 0, r * .36, r * 1.25, r * .5, r * .28), col, { borde: 2.4, brillo: 0 });
    } else {
      pinta(g, bola(0, r * .45, r, r * 1.05), col, { borde: 3.4 });
      trazo(g, linea(-r * .4, r * 1.1, -r * .1, r * .6), mezcla(col, TINTA, .55), 1.4); trazo(g, linea(r * .15, r * 1.2, r * .35, r * .65), mezcla(col, TINTA, .55), 1.4);
    }
  });
}
const ataca = m => /^a\d|super/.test(m.estado);
function zapato(g, m, pie, col, suela, e = 1, extra) {
  const [, , [x, y], a] = pie, b = m.ch.cuerpo, plano = m.suelo && y > -b.pie - 9;
  en(g, x, y, plano ? 0 : -a * .8 + .25, () => {
    const p = T2('M-7.5,-7 L6,-7 Q8,-1 15,1.5 Q19,4 18,8.5 L-9,8.5 Q-10.5,0 -7.5,-7 Z'); pinta(g, p, col);
    pinta(g, T2('M-9.5,6 L18.5,6 Q19,10 16,10 L-8,10 Q-10,10 -9.5,6 Z'), suela, { borde: 2.4, brillo: 0 }); if (extra) extra();
  }, e);
}

/* ==================== TAO ==================== */
const TAO = {
  id: 'tao', nombre: 'TAO', titulo: 'El monje ciego', pais: 'Templo del amanecer', escena: 'templo', col: '#ff8a1f', vida: 104, vel: 305, salto: 850,
  frase: 'No necesito verlas. Las escucho venir.',
  cuerpo: { p1: 35, p2: 36, pie: 9, torso: 45, b1: 25, b2: 25, hom: 17, cad: 7, cue: 17, ec: 1 },
  pal: [{ piel: '#e8a878', pelo: '#241a3d', tela: '#352a6b', oro: '#ffc23d', venda: '#e6273f', lino: '#fff1d6', luz: '#2ff3d0' }, { piel: '#a86a45', pelo: '#e9e6ff', tela: '#7a1f2b', oro: '#ffe28a', venda: '#2a6bff', lino: '#ffffff', luz: '#ffb02f' }],
  telas: {
    coleta: { de: r => r.enCab(-9, -16), n: 8, largo: 9, viento: 150 },
    v1: { de: r => r.enCab(-13, -5), n: 7, largo: 9, viento: 330, grav: 260 }, v2: { de: r => r.enCab(-13, -3), n: 6, largo: 8, viento: 260, grav: 330, des: 2 },
    faja: { de: r => r.loc(-9, -3), n: 6, largo: 9, viento: 150 }, faja2: { de: r => r.loc(-6, -2), n: 5, largo: 9, viento: 90, des: 1.4 },
  },
  fondo(g, m) {
    const c = m.c; pinta(g, cinta(m.tela('v2'), t => 4 - t), oscuro(c.venda, .2), { brillo: 0 }); pinta(g, cinta(m.tela('v1'), t => 4.4 - t), c.venda, { brillo: 0 });
    pinta(g, cinta(m.tela('coleta'), t => 6.5 * Math.sin(Math.PI * (.22 + t * .78)) + .6), c.pelo);
    pinta(g, cinta(m.tela('faja2'), t => 5 + t), oscuro(c.venda, .25), { brillo: 0 });
  },
  pierna(g, m, [h, k, p, a], cerca) {
    const c = m.c; zapato(g, m, [h, k, p, a], '#2a2142', '#ffffff');
    pinta(g, miembro(k[0], k[1], 12, p[0], p[1] - 3, 9, 4), c.tela); pinta(g, miembro(h[0], h[1], 14, k[0], k[1], 12.5, 2), c.tela);
    en(g, p[0], p[1] - 3, -a, () => pinta(g, T2('M-9,-3 L9,-3 L8,4 L-8,4 Z'), c.oro, { borde: 2.6 }));
    if (cerca) trazo(g, linea(h[0] - 6, h[1] + 9, mez(h[0], k[0], .7) - 5, mez(h[1], k[1], .7)), oscuro(c.tela, .5), 1.8);
  },
  torso(g, m) {
    const c = m.c, p = torsoBase(19, 45, 12); pinta(g, p, c.piel, { sx: 5, sy: -2 }); if (!PLANO) {
      const s = mezcla(c.piel, '#5a1030', .45);
      trazo(g, T2('M4,-41 Q5,-34 4,-30 M-13,-30 Q-5,-24 3,-29 Q10,-24 16,-31 M4,-27 L3,-10 M-4,-20 L10,-20 M-3,-14 L9,-14'), s, 1.7);
    }
    pinta(g, T2('M-19,-38 L-6,-46 L13,-3 L-3,-1 Z'), c.lino); trazo(g, T2('M-11,-42 L6,-4'), c.oro, 2.4);
    for (let i = 0; i < 8; i++) { const a = .25 + i * .37; pinta(g, bola(1 + Math.cos(a) * 14, -42 + Math.sin(a) * 14, 3.3), i === 4 ? c.luz : '#8a4b22', { borde: 2.2, brillo: 0 }); }
    pinta(g, T2('M-14,-8 Q0,-4 14,-8 L15,2 Q0,6 -15,2 Z'), c.venda); trazo(g, T2('M-12,-3 Q0,1 13,-3'), oscuro(c.venda, .4), 1.5);
  },
  medio(g, m) { pinta(g, cinta(m.tela('faja'), t => 5 + t * 1.5), m.c.venda, { brillo: 0 }); },
  brazo(g, m, [h, k, p, a], cerca) {
    const c = m.c; pinta(g, miembro(h[0], h[1], 9.5, k[0], k[1], 7, 1.5), c.piel); pinta(g, miembro(k[0], k[1], 7, p[0], p[1], 5.6, 1.2), cerca ? c.piel : c.lino);
    if (cerca && !PLANO) {
      const l = .6 + .4 * Math.sin(m.t * 5) + m.carga; g.save(); g.shadowColor = c.luz; g.shadowBlur = 10 + l * 8;
      const q = (A, B, t, o) => { const an = Math.atan2(B[1] - A[1], B[0] - A[0]) + 1.57; return [mez(A[0], B[0], t) + Math.cos(an) * o, mez(A[1], B[1], t) + Math.sin(an) * o]; };
      trazo(g, linea(...q(h, k, .0, 4), ...q(h, k, .25, -4), ...q(h, k, .5, 4), ...q(h, k, .75, -3), ...q(k, p, .05, 4), ...q(k, p, .3, -3.5), ...q(k, p, .55, 3.5), ...q(k, p, .85, -2)), c.luz, 2.6); g.restore();
    } else for (let i = 1; i < 4; i++) trazo(g, linea(mez(k[0], p[0], i / 4) - 4, mez(k[1], p[1], i / 4) - 3, mez(k[0], p[0], i / 4) + 4, mez(k[1], p[1], i / 4) + 3), '#c9a98a', 1.3);
    mano(g, m, p, a, 7, c.piel, ataca(m));
  },
  cabeza(g, m) {
    const c = m.c; pinta(g, bola(-9, -17, 7.5, 6.5), c.pelo);
    pinta(g, CARA, c.piel, { sx: 4 }); pinta(g, bola(-6, 2, 3.6, 5), c.piel, { borde: 2.4, brillo: 0 }); trazo(g, T2('M-6,8 L-6,13'), c.oro, 2.4);
    pinta(g, T2('M-15,-4 C-17,-24 6,-27 14,-16 C16,-13 16,-11 16,-10 Q8,-14 0,-12 Q-8,-10 -9,0 L-13,2 Z'), c.pelo);
    pinta(g, T2('M14,-15 Q21,-17 22,-9 Q18,-12 13,-11 Z'), c.pelo, { borde: 3, brillo: 0 });
    pinta(g, T2('M-14.5,-7 Q2,-10 16.5,-7 L17,1.5 Q2,.5 -13.5,2.5 Z'), c.venda); trazo(g, T2('M-12,-2 Q2,-5 16,-2.5'), oscuro(c.venda, .35), 1.4);
    if (!PLANO) { g.save(); g.shadowColor = c.luz; g.shadowBlur = 8; const s = m.gesto === 'ataque' || m.carga ? 1 : .55; g.globalAlpha *= s; trazo(g, T2('M4,-5 Q7,-7 9,-3 Q7,-1 4,-3'), c.luz, 1.7); g.restore(); }
    trazo(g, T2('M14,5 L12,7'), mezcla(c.piel, '#5a1030', .6), 1.6); boca(g, m, 9, 11);
  },
};

/* ==================== ZAIRA ==================== */
const ZAIRA = {
  id: 'zaira', nombre: 'ZAIRA', titulo: 'La DJ del trueno', pais: 'Azotea 404', escena: 'azotea', col: '#ffd91f', vida: 92, vel: 345, salto: 890,
  frase: '¡Si no puedes esquivar el ritmo, báilalo!',
  cuerpo: { p1: 36, p2: 35, pie: 13, torso: 40, b1: 23, b2: 23, hom: 14, cad: 7, cue: 17, ec: 1.02 },
  pal: [{ piel: '#8d5234', pelo: '#ff3fa8', pelo2: '#7b3bff', cha: '#ffd21f', top: '#231535', pant: '#1fb7b0', luz: '#35f0ff', zap: '#ffffff' }, { piel: '#5e3524', pelo: '#35e0ff', pelo2: '#2b5bff', cha: '#ff5a3d', top: '#1d2a4a', pant: '#6a3fd0', luz: '#ffe23d', zap: '#ffe9f4' }],
  telas: { cable: { de: r => r.loc(-10, -6), n: 6, largo: 7, viento: 60 } },
  poses: { gana: { inc: -.12, cab: .1, bF: [3.7, -.5], bB: [2.2, .5], pF: [-.55, -.1], pB: [.35, -.9] } },
  fondo(g, m, r) {
    const c = m.c, q = Math.sin(m.t * 6.2) * 1.2; en(g, r.cab[0], r.cab[1], r.ac, () => {
      const nube = (x, y, R, col) => { const p = new Path2D(); for (let i = 0; i < 9; i++) { const a = i * TAU / 9; p.moveTo(x + Math.cos(a) * R * .66 + R * .52, y + Math.sin(a) * R * .66); p.arc(x + Math.cos(a) * R * .66, y + Math.sin(a) * R * .66, R * .52, 0, TAU); } p.moveTo(x + R * .8, y); p.arc(x, y, R * .8, 0, TAU); return p; };
      const a = nube(-16, -21 + q, 17, c.pelo); pinta(g, a, c.pelo, { sx: 5, sy: -5 });
      const b = nube(13, -25 - q, 14, c.pelo); pinta(g, b, mezcla(c.pelo, c.pelo2, .3), { sx: 4, sy: -4 });
      if (!PLANO) { g.fillStyle = alfa(c.pelo2, .5); for (const [x, y] of [[-24, -14], [-14, -11], [-26, -24]]) circ(g, x, y + q, 4.5); }
    }, 1.02);
  },
  pierna(g, m, L, cerca) {
    const [h, k, p, a] = L, c = m.c, gira = m.x * .12;
    zapato(g, m, L, c.zap, c.luz, 1.08, () => { trazo(g, T2('M0,-3 L8,2 M3,-5 L10,0'), c.pelo, 2); for (const x of [-4, 12]) { pinta(g, bola(x, 11, 4.2), c.pelo, { borde: 2.4, brillo: 0 }); en(g, x, 11, gira, () => trazo(g, linea(-2, 0, 2, 0), '#ffffff', 1.4)); } });
    pinta(g, miembro(k[0], k[1], 10.5, p[0], p[1] - 5, 9, 4.5), c.pant); pinta(g, miembro(h[0], h[1], 12, k[0], k[1], 10, 2), c.pant);
    if (cerca) en(g, mez(h[0], k[0], .62), mez(h[1], k[1], .62), -L[3] * .2, () => { pinta(g, T2('M-9,-6 L3,-6 L3,7 L-9,7 Z'), oscuro(c.pant, .12), { borde: 2.4 }); trazo(g, linea(-9, -2, 3, -2), oscuro(c.pant, .5), 1.4); });
    trazo(g, linea(k[0] + 7, k[1], p[0] + 6, p[1] - 8), c.luz, 2.2);
  },
  torso(g, m) {
    const c = m.c; pinta(g, torsoBase(14, 40, 10), c.piel, { sx: 4 });
    pinta(g, T2('M-13,-34 Q0,-42 13,-34 Q16,-24 11,-17 L-11,-17 Q-15,-24 -13,-34 Z'), c.top);
    if (!PLANO) { g.save(); g.shadowColor = c.luz; g.shadowBlur = 6; for (let i = 0; i < 5; i++) { const q = 3 + Math.abs(Math.sin(m.t * 7 + i * 1.7)) * 8; trazo(g, linea(-4 + i * 3.4, -20, -4 + i * 3.4, -20 - q), c.luz, 2); } g.restore(); }
    trazo(g, T2('M3,-12 L2,-8'), mezcla(c.piel, TINTA, .5), 1.6);
    pinta(g, T2('M-16,-36 Q-10,-43 -4,-41 Q-9,-28 -6,-12 L-17,-11 Q-20,-24 -16,-36 Z'), c.cha); pinta(g, T2('M8,-41 Q15,-41 17,-34 Q19,-22 16,-12 L11,-13 Q14,-28 8,-41 Z'), c.cha);
    pinta(g, T2('M-11.5,-6 L11.5,-6 L12,2 L-12,2 Z'), c.top, { borde: 3 }); pinta(g, T2('M0,-6 L8,-6 L8,1 L0,1 Z'), c.luz, { borde: 2, brillo: 0 });
  },
  brazo(g, m, [h, k, p, a]) {
    const c = m.c; pinta(g, miembro(k[0], k[1], 7, p[0], p[1], 4.8), c.piel);
    pinta(g, miembro(h[0], h[1], 10.5, k[0], k[1], 10, 2), c.cha); const u = .55; pinta(g, miembro(k[0], k[1], 10, mez(k[0], p[0], u), mez(k[1], p[1], u), 9, 1), c.cha);
    trazo(g, linea(h[0] - 4, h[1] - 2, k[0] - 4, k[1]), '#ffffff', 2.4);
    en(g, mez(k[0], p[0], .82), mez(k[1], p[1], .82), -a, () => pinta(g, T2('M-6,-2 L6,-2 L6,2 L-6,2 Z'), c.luz, { borde: 2.2, brillo: 0 })); mano(g, m, p, a, 6.2, c.piel, ataca(m));
  },
  cabeza(g, m) {
    const c = m.c; pinta(g, CARA, c.piel, { sx: 4 });
    pinta(g, T2('M-15,-2 C-18,-22 2,-27 13,-18 Q17,-13 16,-8 Q8,-17 -2,-14 Q-9,-10 -10,-1 Z'), c.pelo);
    mancha(g, T2('M-11,-14 Q-2,-21 8,-19 Q-2,-18 -8,-11 Z'), alfa('#ffffff', .35));
    ojo(g, m, 4, -.5, 4, 4.6, '#ff9a1f'); ojo(g, m, 12.6, -1, 2.8, 4.4, '#ff9a1f');
    trazo(g, T2('M12,5.5 L10.5,6.5'), mezcla(c.piel, TINTA, .5), 1.6); boca(g, m, 9, 11.5, 4.6, '#ff6f9f'); mancha(g, bola(1, 6.5, 2.6, 1.4), alfa('#ff4f8f', .55));
    trazo(g, T2('M-9,2 C-14,-27 8,-33 14,-19'), TINTA, 7); trazo(g, T2('M-9,2 C-14,-27 8,-33 14,-19'), '#ffffff', 3.6);
    pinta(g, bola(-8, 2, 7.6, 9), '#ffffff'); pinta(g, bola(-7.4, 2, 4.8, 6), c.luz, { borde: 2.2 });
    if (!PLANO) trazo(g, T2('M-9,2 L-7,-1 L-7,3 L-5,0'), TINTA, 1.4);
  },
};

/* ==================== OSARIO ==================== */
const OSARIO = {
  id: 'osario', nombre: 'OSARIO', titulo: 'El luchador del más allá', pais: 'Panteón de las velas', escena: 'velas', col: '#b44bff', vida: 112, vel: 245, salto: 800,
  frase: 'Tres caídas… y una eternidad sin límite de tiempo.',
  cuerpo: { p1: 34, p2: 34, pie: 10, torso: 54, b1: 30, b2: 29, hom: 28, cad: 11, cue: 19, ec: 1.1 },
  pal: [{ piel: '#c98a5e', mas: '#ffffff', capa: '#7a22c9', forro: '#ff4f9a', malla: '#2b1650', oro: '#ffc83d', luz: '#ff3fa0', bota: '#ffffff' }, { piel: '#9b6a4a', mas: '#2b1b3f', capa: '#12806a', forro: '#ffb02f', malla: '#5c0f26', oro: '#e8f0ff', luz: '#5bff8a', bota: '#ffcf3d' }],
  telas: { c1: { de: r => r.loc(-24, -47), n: 9, largo: 13, viento: 150 }, c2: { de: r => r.loc(0, -52), n: 9, largo: 13, viento: 165, des: .7 }, c3: { de: r => r.loc(20, -48), n: 9, largo: 12, viento: 180, des: 1.4 } },
  poses: { quieto: { inc: .1, cab: -.02, bF: [-.45, 1.5], bB: [.75, 1.35], pF: [-.5, -.15], pB: [.52, -.36] }, gana: { inc: -.1, cab: -.2, bF: [-1.7, -1.5], bB: [1.75, 1.5], pF: [-.4, 0], pB: [.4, -.05] }, presume: { inc: -.03, cab: 0, bF: [-.75, 1.2], bB: [1.0, 1.25], pF: [-.4, 0], pB: [.42, -.1] } },
  fondo(g, m) {
    const a = m.tela('c1'), b = m.tela('c2'), d = m.tela('c3'), n = a.length, p = new Path2D(); p.moveTo(a[0][0], a[0][1]);
    for (let i = 1; i < n; i++) p.lineTo(a[i][0], a[i][1]); const u = n - 1; p.quadraticCurveTo((a[u][0] + b[u][0]) / 2, (a[u][1] + b[u][1]) / 2 - 9, b[u][0], b[u][1]); p.quadraticCurveTo((d[u][0] + b[u][0]) / 2, (d[u][1] + b[u][1]) / 2 - 9, d[u][0], d[u][1]);
    for (let i = u - 1; i >= 0; i--) p.lineTo(d[i][0], d[i][1]); p.closePath(); pinta(g, p, m.c.capa, { sx: 6, sy: -3 });
    trazo(g, linea(...b.slice(1).flat()), oscuro(m.c.capa, .45), 2.4); trazo(g, linea(...a.map((q, i) => [mez(q[0], b[i][0], .5), mez(q[1], b[i][1], .5)]).slice(2).flat()), oscuro(m.c.capa, .3), 2);
    trazo(g, linea(...a.slice(1).map(q => [q[0] + 2, q[1]]).flat()), m.c.oro, 2.6);
  },
  pierna(g, m, L, cerca) {
    const [h, k, p] = L, c = m.c; zapato(g, m, L, c.bota, c.luz, 1.18);
    pinta(g, miembro(h[0], h[1], 17, k[0], k[1], 12, 3), c.malla); pinta(g, miembro(k[0], k[1] + 2, 12, p[0], p[1] - 3, 9.5, 3), c.bota);
    pinta(g, bola(k[0] + 2, k[1], 9, 9.5), c.oro, { borde: 3 }); if (cerca) { for (let i = 1; i < 4; i++) { const t = .2 + i * .18; trazo(g, linea(mez(k[0], p[0], t) - 1, mez(k[1], p[1], t), mez(k[0], p[0], t) + 7, mez(k[1], p[1], t) + 1), c.luz, 2); } trazo(g, linea(h[0] - 10, h[1] + 6, mez(h[0], k[0], .8) - 9, mez(h[1], k[1], .8)), c.luz, 2.6); }
  },
  torso(g, m) {
    const c = m.c; pinta(g, T2('M-29,-46 Q-20,-58 0,-56 Q20,-58 28,-46 C32,-30 19,-20 17,1 L-17,1 C-18,-20 -33,-30 -29,-46 Z'), c.piel, { sx: 7, sy: -4 });
    const s = mezcla(c.piel, '#5a1030', .5); trazo(g, T2('M4,-52 L4,-36 M-22,-36 Q-9,-26 3,-35 Q15,-27 25,-38 M4,-31 L3,-14 M-8,-24 L14,-25 M-7,-16 L13,-17'), s, 2);
    // tatuaje de corazón en llamas
    if (!PLANO) { g.save(); g.shadowColor = c.luz; g.shadowBlur = 8; mancha(g, T2('M-10,-43 C-15,-49 -20,-42 -10,-35 C0,-42 -5,-49 -10,-43 Z'), c.luz); g.restore(); }
    pinta(g, T2('M-18,-9 L18,-9 L18,5 L-18,5 Z'), c.oro, { borde: 3.6 }); pinta(g, bola(2, -2, 9.5), c.oro, { borde: 3 }); mancha(g, bola(-1.4, -3.4, 2.2), TINTA); mancha(g, bola(5.2, -3.4, 2.2), TINTA); trazo(g, T2('M-1,2.5 L5,2.5 M1,1 L1,4 M3,1 L3,4'), TINTA, 1.2);
  },
  brazo(g, m, [h, k, p, a], cerca) {
    const c = m.c; pinta(g, miembro(h[0], h[1], 15, k[0], k[1], 11, 3.5), c.piel, { sx: 4 }); pinta(g, miembro(k[0], k[1], 11, p[0], p[1], 9, 4), c.malla);
    pinta(g, bola(h[0] - 1, h[1] - 4, 14, 11, -.3), c.capa); trazo(g, T2(`M${h[0] - 13},${h[1] + 2} Q${h[0]},${h[1] + 10} ${h[0] + 12},${h[1]}`), c.oro, 3);
    trazo(g, linea(mez(k[0], p[0], .25), mez(k[1], p[1], .25) - 4, mez(k[0], p[0], .8), mez(k[1], p[1], .8) - 3), c.luz, 2.6); mano(g, m, p, a, 10.5, cerca ? c.piel : c.piel, ataca(m));
  },
  cabeza(g, m) {
    const c = m.c, n = c.mas === '#ffffff' ? '#1c0d2e' : '#ffffff';
    pinta(g, T2('M-15,-4 C-16,-23 6,-25 14,-15 C19,-9 17,-3 17,3 L15,8 L14,16 Q8,20 0,17 L-5,11 Q-14,7 -15,-4 Z'), c.mas, { sx: 5 });
    if (PLANO) return;
    // cuencas en forma de flor
    for (const [x, y, R] of [[3, -2, 6.6], [13.4, -2.4, 4.6]]) { g.fillStyle = c.luz; for (let i = 0; i < 7; i++) circ(g, x + Math.cos(i * TAU / 7) * R * .85, y + Math.sin(i * TAU / 7) * R * .95, R * .36); g.fillStyle = n; g.beginPath(); g.ellipse(x, y, R * .82, R * .95, 0, 0, TAU); g.fill(); }
    g.save(); g.shadowColor = c.oro; g.shadowBlur = 9; if (m.gesto === 'dolor') { trazo(g, linea(0, -5, 5, 1), c.oro, 2.4); trazo(g, linea(5, -5, 0, 1), c.oro, 2.4); } else { mancha(g, bola(4.4, -1.6, 2.3, m.parp < 0 ? .5 : 2.6), c.oro); mancha(g, bola(14, -2, 1.7, m.parp < 0 ? .5 : 2.3), c.oro); } g.restore();
    mancha(g, T2('M10,4 L7.6,8.4 L10,7.6 L12,8.6 Z'), n);
    const ab = m.gesto === 'ataque' || m.gesto === 'feliz' ? 2 : 0; trazo(g, T2(`M-3,${11 + ab * .3} Q7,${13 + ab} 15.5,10.5`), n, 2 + ab); for (let i = 0; i < 6; i++) trazo(g, linea(-1 + i * 3, 9.4, -.6 + i * 3, 14.5 + ab * .6), n, 1.5);
    trazo(g, T2('M6,-19 Q2,-15 6,-12 Q10,-15 6,-19 M-9,-10 Q-6,-13 -5,-9 M-10,-3 Q-7,-3 -8,1'), c.oro, 2); mancha(g, bola(6, -15, 1.6), c.luz); mancha(g, bola(-4, 9, 1.6), c.luz);
    trazo(g, T2('M-14,-6 L-9,-3 M-14,0 L-9,1'), n, 1.6);
  },
};

/* ==================== NYX-7 ==================== */
const NYX = {
  id: 'nyx', nombre: 'NYX-7', titulo: 'La androide desertora', pais: 'Estación Órbita Cero', escena: 'orbita', col: '#26d9e8', vida: 102, vel: 315, salto: 860,
  frase: 'Probabilidad de que esquives esto: calculando… cero.',
  cuerpo: { p1: 38, p2: 38, pie: 9, torso: 42, b1: 25, b2: 25, hom: 16, cad: 7, cue: 18, ec: .98 },
  pal: [{ arm: '#f2f5ff', junta: '#262a4d', luz: '#22e6ff', acc: '#ff5a2b' }, { arm: '#33304f', junta: '#120f22', luz: '#ff3d7f', acc: '#ffd21f' }],
  telas: { a1: { de: r => r.enCab(-12, -6), n: 7, largo: 9, viento: 260, grav: 240 }, a2: { de: r => r.enCab(-10, 2), n: 7, largo: 8, viento: 220, grav: 300, des: 1.3 } },
  dron(m, i) { const a = m.t * 1.7 + i * Math.PI; return [-26 + i * 20 + Math.cos(a) * 9 - (i ? -26 : 12), -138 + Math.sin(a * 1.3) * 9 + i * 14]; },
  fondo(g, m) {
    const c = m.c; for (const k of ['a2', 'a1']) { const p = m.tela(k); pinta(g, cinta(p, t => 4.6 - t * 3), k === 'a1' ? c.acc : oscuro(c.acc, .25), { brillo: 0 }); }
    NYX.unDron(g, m, 1);
  },
  frente(g, m) { NYX.unDron(g, m, 0); },
  unDron(g, m, i) {
    const c = m.c, [x, y] = NYX.dron(m, i); en(g, x, y, Math.sin(m.t * 2 + i) * .15, () => {
      if (!PLANO) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = alfa(c.luz, .22); circ(g, 0, 11, 8 + Math.sin(m.t * 30) * 1.5); g.restore(); }
      pinta(g, T2('M-11,-3 L-15,-9 L-4,-7 Q0,-9 5,-7 L16,-2 L16,3 L5,7 Q-4,8 -11,3 Z'), c.arm); pinta(g, bola(4, 0, 5), c.junta, { borde: 2 }); mancha(g, bola(5, -.5, 3), c.luz); trazo(g, linea(-9, 0, -3, 0), c.acc, 2.4);
    });
  },
  pierna(g, m, L) {
    const [h, k, p, a] = L, c = m.c, an = Math.atan2(k[0] - h[0], k[1] - h[1]);
    pinta(g, miembro(h[0], h[1], 8, k[0], k[1], 6), c.junta); pinta(g, miembro(k[0], k[1], 6, p[0], p[1], 5), c.junta);
    en(g, h[0], h[1], -an, () => { pinta(g, T2('M-10,1 Q-12,16 -7,31 L7,31 Q12,16 10,1 Z'), c.arm); trazo(g, T2('M4,6 L4,22'), c.luz, 2.2); });
    en(g, k[0], k[1], -a, () => { pinta(g, T2('M-7,7 Q-12,18 -7,34 L9,34 L8,7 Z'), c.arm); trazo(g, T2('M-6,26 L8,26'), c.acc, 2.6); }); pinta(g, bola(k[0], k[1], 6.4), c.junta, { borde: 3 }); mancha(g, bola(k[0] + 1, k[1], 2.8), c.luz);
    const pl = m.suelo && p[1] > -18; en(g, p[0], p[1], pl ? 0 : -a * .8 + .3, () => { pinta(g, T2('M-6,-6 L6,-6 L16,4 L16,9 L-9,9 L-10,1 Z'), c.arm); trazo(g, T2('M-8,7 L15,7'), c.luz, 2); });
    if (!m.suelo && !PLANO) { g.save(); g.globalCompositeOperation = 'lighter'; en(g, p[0], p[1], -a * .8, () => { g.fillStyle = alfa(c.luz, .6); g.beginPath(); g.moveTo(-6, 9); g.lineTo(0, 24 + Math.random() * 10); g.lineTo(7, 9); g.fill(); }); g.restore(); }
  },
  torso(g, m) {
    const c = m.c; pinta(g, torsoBase(11, 38, 7), c.junta); trazo(g, T2('M-6,-13 L6,-13 M-6,-17 L6,-17'), '#5a60a0', 1.6);
    pinta(g, T2('M-17,-36 Q-10,-45 1,-44 Q12,-45 17,-36 L13,-22 L4,-17 L-9,-20 Z'), c.arm, { sx: 4 }); pinta(g, T2('M-10,-7 L10,-7 L12,2 L3,8 L-3,8 L-12,2 Z'), c.arm);
    if (!PLANO) { g.save(); g.shadowColor = c.luz; g.shadowBlur = 12 + m.carga * 14; mancha(g, bola(4, -31, 5.4), c.luz); mancha(g, bola(3, -32, 2.2), '#ffffff'); g.restore(); } trazo(g, T2('M-12,-34 L-5,-30 M-10,-26 L-4,-24'), c.acc, 2.4);
  },
  brazo(g, m, [h, k, p, a], cerca) {
    const c = m.c, an = Math.atan2(k[0] - h[0], k[1] - h[1]); pinta(g, miembro(h[0], h[1], 6, k[0], k[1], 5), c.junta); pinta(g, miembro(k[0], k[1], 5, p[0], p[1], 4), c.junta);
    en(g, h[0], h[1], -an, () => { pinta(g, T2('M-11,-5 Q0,-15 11,-4 L9,9 L-9,10 Z'), c.arm); trazo(g, T2('M-7,6 L7,5'), c.acc, 2.2); });
    en(g, k[0], k[1], -a, () => { pinta(g, T2('M-6,4 L-10,14 L-7,25 L7,25 L8,5 Z'), c.arm); trazo(g, T2('M3,9 L3,21'), c.luz, 2.2); });
    if (ataca(m) && cerca) { en(g, p[0], p[1], -a, () => { pinta(g, T2('M-6,-2 L6,-2 L5,9 L-5,9 Z'), c.junta); if (!PLANO) { g.save(); g.shadowColor = c.luz; g.shadowBlur = 16; mancha(g, bola(0, 9, 5), c.luz); mancha(g, bola(0, 9, 2.6), '#ffffff'); g.restore(); } }); } else mano(g, m, p, a, 5.8, c.junta, false);
  },
  cabeza(g, m) {
    const c = m.c; pinta(g, T2('M-12,2 C-20,-18 -4,-27 8,-22 C18,-19 18,-8 17,-2 L15,8 L8,15 L-2,13 L-8,7 Z'), c.arm, { sx: 5 });
    const v = T2('M0,-9 L17,-10 Q19,-3 16,4 L3,5 Q-2,-2 0,-9 Z'); pinta(g, v, '#16122e', { borde: 2.6, brillo: 0 });
    if (!PLANO) { g.save(); g.clip(v); const d = g.createLinearGradient(0, -10, 14, 6); d.addColorStop(0, alfa(c.luz, .75)); d.addColorStop(1, alfa(c.luz, .1)); g.fillStyle = d; g.fillRect(-4, -14, 26, 22); g.restore(); g.save(); g.shadowColor = c.luz; g.shadowBlur = 8; const y = -2; if (m.gesto === 'dolor') { trazo(g, linea(5, -5, 9, 0), '#ffffff', 1.8); trazo(g, linea(9, -5, 5, 0), '#ffffff', 1.8); trazo(g, linea(13, -5, 16, 0), '#ffffff', 1.8); trazo(g, linea(16, -5, 13, 0), '#ffffff', 1.8); } else if (m.gesto === 'feliz') { trazo(g, T2('M4,0 Q6.5,-6 9,0 M12.5,0 Q14.5,-6 16.5,0'), '#ffffff', 2); } else { const s = m.parp < 0 ? .4 : m.gesto === 'ataque' ? 1.8 : 3.2; mancha(g, bola(6.6, y, 2.2, s), '#ffffff'); mancha(g, bola(14, y, 1.7, s), '#ffffff'); } g.restore(); }
    pinta(g, bola(-7, -2, 6, 7), c.acc, { borde: 3 }); mancha(g, bola(-7, -2, 2.6), '#ffffff'); pinta(g, T2('M-10,-7 L-17,-26 L-5,-9 Z'), c.arm, { borde: 3 }); trazo(g, T2('M2,-19 L6,-13 M8,11 L13,8'), c.junta, 1.8);
  },
};

/* ==================== SELENE ==================== */
const SELENE = {
  id: 'selene', nombre: 'SELENE', titulo: 'La bruja de la luna rota', pais: 'Observatorio de medianoche', escena: 'luna', col: '#8b6bff', vida: 108, vel: 320, salto: 850,
  frase: 'Pide un deseo. Y después, corre.',
  cuerpo: { p1: 35, p2: 35, pie: 9, torso: 40, b1: 23, b2: 23, hom: 12, cad: 6, cue: 17, ec: 1.02 },
  pal: [{ piel: '#ffe0d2', pelo: '#e4e0ff', tela: '#3a2380', tela2: '#6d3fe0', oro: '#ffd76b', iris: '#a14bff', luz: '#ffe88a' }, { piel: '#c98d6b', pelo: '#ff9a4b', tela: '#134a4f', tela2: '#19a08a', oro: '#ffffff', iris: '#1fd67a', luz: '#aaffdc' }],
  telas: { p1: { de: r => r.enCab(-11, 0), n: 9, largo: 9, viento: 120 }, p2: { de: r => r.enCab(-7, 4), n: 8, largo: 9, viento: 100, des: 1 }, p3: { de: r => r.enCab(-13, -5), n: 9, largo: 9, viento: 150, des: 2 }, som: { de: r => r.enCab(-10, -40), n: 5, largo: 6.5, viento: 170, grav: 700 } },
  poses: { quieto: { inc: .02, cab: 0, bF: [-1.15, 1.0], bB: [.5, 1.7], pF: [-.28, -.1], pB: [.34, -.3] }, corre: null, presume: { inc: -.02, cab: .02, bF: [-1.2, 1.0], bB: [.9, 2.0], pF: [-.26, -.02], pB: [.3, -.12] }, gana: { inc: -.08, cab: -.12, bF: [-1.5, .5], bB: [2.3, .4], pF: [-.3, 0], pB: [.4, -.5] } },
  fondo(g, m) { const c = m.c; for (const [k, w, o] of [['p3', 7, .16], ['p2', 7, .1], ['p1', 8.5, 0]]) pinta(g, cinta(m.tela(k), t => w * Math.sin(Math.PI * (.3 + t * .7)) + .5), o ? mezcla(c.pelo, c.tela2, o * 2) : c.pelo); },
  pierna(g, m, L) { const [h, k, p, a] = L, c = m.c; zapato(g, m, L, c.tela, c.oro, .92); pinta(g, miembro(h[0], h[1], 9.5, k[0], k[1], 7.5), '#2a1a55'); pinta(g, miembro(k[0], k[1], 7.8, p[0], p[1] - 2, 6.2, 1.5), c.tela); en(g, k[0], k[1], -a, () => pinta(g, T2('M-9,2 L9,2 L7,9 L-8,9 Z'), c.tela2, { borde: 2.6 })); },
  medio(g, m, r) { // falda: sigue a las rodillas
    const c = m.c, [hx, hy] = r.cad, a = r.pF[1], b = r.pB[1], x1 = Math.min(a[0], b[0]) - 13, x2 = Math.max(a[0], b[0]) + 12, y = Math.max(a[1], b[1]) + 3, w = Math.sin(m.t * 4) * 2;
    const p = new Path2D(); p.moveTo(hx - 10, hy - 5); p.quadraticCurveTo(x1 + 2, hy + 14, x1 - 2 + w, y); const n = 5; for (let i = 0; i < n; i++) { const u = (i + 1) / n, xx = mez(x1 - 2 + w, x2 + 2 + w, u); p.quadraticCurveTo(xx - (x2 - x1) / n * .5, y + 8, xx, y - (i === n - 1 ? 2 : 0)); } p.quadraticCurveTo(x2, hy + 14, hx + 10, hy - 5); p.closePath();
    pinta(g, p, c.tela2, { sx: 4 }); for (let i = 1; i < 4; i++) trazo(g, linea(hx - 8 + i * 4, hy + 4, mez(x1, x2, i / 4) + w, y - 1), oscuro(c.tela2, .4), 1.8);
    if (!PLANO) { g.fillStyle = c.luz; g.save(); g.shadowColor = c.luz; g.shadowBlur = 6; for (const [u, v] of [[.2, .7], [.42, .5], [.62, .8], [.8, .6]]) { astro(g, mez(x1, x2, u), mez(hy, y, v), 3, 1.2, 4); g.fill(); } g.restore(); }
    pinta(g, T2(`M${hx - 11},${hy - 9} L${hx + 11},${hy - 9} L${hx + 12},${hy - 1} L${hx - 12},${hy - 1} Z`), c.oro, { borde: 3 });
  },
  torso(g, m) {
    const c = m.c; pinta(g, torsoBase(13, 40, 9), c.tela, { sx: 4 }); pinta(g, T2('M-4,-42 Q4,-39 11,-41 Q9,-32 4,-29 Q-1,-33 -4,-42 Z'), c.piel, { borde: 2.6, brillo: 0 });
    trazo(g, T2('M1,-24 L7,-20 L1,-16 L7,-12'), c.oro, 1.7); if (!PLANO) { g.save(); g.shadowColor = c.luz; g.shadowBlur = 8; mancha(g, bola(4, -29, 3.2), c.luz); g.restore(); }
  },
  brazo(g, m, [h, k, p, a], cerca) {
    const c = m.c;
    if (cerca) { const ang = ataca(m) ? -a + Math.PI + .5 : -.14 + Math.sin(m.t * 2) * .03; en(g, p[0], p[1], ang, () => { trazo(g, linea(0, -58, 0, 46), TINTA, 8); trazo(g, linea(0, -58, 0, 46), '#8a5a34', 4.2); trazo(g, linea(-.8, -54, -.8, 40), '#c08a58', 1.4); const q = T2('M8,-84 A17,17 0 1 0 13,-58 A13,13 0 1 1 8,-84 Z'); if (!PLANO) { g.save(); g.shadowColor = c.luz; g.shadowBlur = 16 + m.carga * 14; mancha(g, q, c.luz); g.restore(); } pinta(g, q, c.oro, { borde: 3 }); if (!PLANO) { g.save(); g.shadowColor = '#fff'; g.shadowBlur = 12; g.fillStyle = '#ffffff'; astro(g, 8, -71 + Math.sin(m.t * 3) * 1.6, 6, 2.4, 4); g.fill(); g.restore(); } }); }
    pinta(g, miembro(h[0], h[1], 7.5, k[0], k[1], 7), c.tela2); const u = [mez(k[0], p[0], .82), mez(k[1], p[1], .82)], q = Math.atan2(u[1] - k[1], u[0] - k[0]) + 1.57, C = Math.cos(q), S = Math.sin(q);
    pinta(g, poli(k[0] + C * 7, k[1] + S * 7, u[0] + C * 13, u[1] + S * 13, u[0] - C * 10, u[1] - S * 10, k[0] - C * 7, k[1] - S * 7), c.tela2); trazo(g, linea(u[0] + C * 12, u[1] + S * 12, u[0] - C * 9, u[1] - S * 9), c.oro, 2.6); mano(g, m, p, a, 5.6, c.piel, !cerca && ataca(m));
  },
  cabeza(g, m, r) {
    const c = m.c; pinta(g, CARA, c.piel, { sx: 4 }); pinta(g, T2('M-14,0 C-18,-20 4,-26 14,-17 L17,-8 Q13,-7 11,-12 Q9,-5 4,-6 Q3,-10 1,-12 Q-3,-2 -8,-3 L-9,12 Q-15,9 -14,0 Z'), c.pelo);
    ojo(g, m, 5, .5, 3.9, 4.8, c.iris); ojo(g, m, 13, 0, 2.6, 4.5, c.iris); mancha(g, bola(2, 7.6, 2.8, 1.4), alfa('#ff6f9f', .5)); trazo(g, T2('M13,6 L12,7'), '#c4816b', 1.5); boca(g, m, 10, 12, 3.6, '#c2385f');
    if (!PLANO) { g.fillStyle = c.luz; astro(g, 4.5, 9, 2.4, 1, 4); g.fill(); }
    // sombrero con la punta quebrada
    const s = m.tela('som'), inv = q => { const x = (q[0] - r.cab[0]) / 1.02, y = (q[1] - r.cab[1]) / 1.02, cc = Math.cos(-r.ac), ss = Math.sin(-r.ac); return [x * cc - y * ss, x * ss + y * cc]; }, P = s.map(inv);
    pinta(g, cinta(P, t => 8.5 - t * 7.5), c.tela); const f = P[P.length - 1]; pinta(g, bola(f[0], f[1], 3.6), c.oro, { borde: 2.2 });
    pinta(g, T2('M-17,-13 Q-14,-36 -17,-43 Q-8,-51 -2,-39 Q8,-28 15,-16 Z'), c.tela, { sx: 5 }); pinta(g, T2('M-33,-6 Q-20,-20 0,-19 Q22,-20 34,-12 Q20,-9 6,-10 Q-14,-9 -33,-6 Z'), c.tela, { sx: 2, sy: -4 });
    pinta(g, T2('M-17,-17 Q0,-24 14,-18 L12,-23 Q0,-29 -16,-23 Z'), c.oro, { borde: 2.4 }); pinta(g, T2('M4,-26 L10,-20 L4,-15 L-2,-20 Z'), c.luz, { borde: 2.4 });
  },
};

/* ==================== GAMA ==================== */
const GAMA = {
  id: 'gama', nombre: 'GAMA', titulo: 'El sapo sin sombra', pais: 'Pantano de las luciérnagas', escena: 'pantano', col: '#4be04b', vida: 94, vel: 335, salto: 960,
  frase: 'Croac. Eso significa «estás rodeado».',
  cuerpo: { p1: 25, p2: 26, pie: 9, torso: 38, b1: 22, b2: 22, hom: 18, cad: 9, cue: 15, ec: 1.12 },
  pal: [{ piel: '#58c93f', panza: '#e9f7a6', ropa: '#2b2f5e', buf: '#ff7a1f', paja: '#f0c05a', luz: '#c6ff3d', ojo: '#ffd21f' }, { piel: '#3fa8d9', panza: '#ffe9c2', ropa: '#5a1c3c', buf: '#ffe13d', paja: '#c94b4b', luz: '#8affff', ojo: '#ff7a5a' }],
  telas: { b1: { de: r => r.loc(-13, -37), n: 9, largo: 10, viento: 330, grav: 220 }, b2: { de: r => r.loc(-12, -33), n: 8, largo: 9, viento: 280, grav: 300, des: 1.5 } },
  poses: { quieto: { inc: .2, cab: -.12, bF: [-.2, 1.7], bB: [.7, 1.5], pF: [.35, -1.35], pB: [1.05, -1.3] }, salto: { inc: .1, cab: -.1, bF: [-1.6, .3], bB: [2.1, .2], pF: [-.7, -.2], pB: [-.3, -.4] }, presume: { inc: .05, cab: 0, bF: [-.5, 1.7], bB: [.9, 1.8], pF: [-.15, -.55], pB: [.7, -.8] }, gana: { inc: -.1, cab: -.1, bF: [-2.0, -.4], bB: [2.0, .3], pF: [-.2, -.4], pB: [.6, -.7] } },
  fondo(g, m) { const c = m.c; pinta(g, cinta(m.tela('b2'), t => 5.5 - t), oscuro(c.buf, .25), { brillo: 0 }); pinta(g, cinta(m.tela('b1'), t => 6 - t), c.buf, { brillo: 0 }); en(g, ...m.rig.loc(-14, -20), m.pose.inc - .75, () => { trazo(g, linea(0, 24, 0, -42), TINTA, 9); trazo(g, linea(0, 24, 0, -14), '#8a2b2b', 5); trazo(g, linea(0, -20, 0, -40), '#ffffff', 5); trazo(g, linea(-1, -24, 1, -28, -1, -32, 1, -36), TINTA, 1.4); pinta(g, bola(0, -17, 8, 3), c.paja, { borde: 2.6 }); }); },
  pierna(g, m, L) {
    const [h, k, p, a] = L, c = m.c, pl = m.suelo && p[1] > -18; en(g, p[0], p[1], pl ? 0 : -a * .7 + .5, () => { const q = T2('M-7,-6 L5,-6 Q9,0 21,1 Q26,4 21,6 L16,5 Q21,9 14,9 L9,7 Q9,10 2,9 L-8,9 Z'); pinta(g, q, c.piel); });
    pinta(g, miembro(k[0], k[1], 9.5, p[0], p[1] - 2, 7, 2), c.ropa); pinta(g, miembro(h[0], h[1], 13, k[0], k[1], 9.5, 3), c.ropa); for (let i = 1; i < 4; i++) trazo(g, linea(mez(k[0], p[0], i / 4) - 6, mez(k[1], p[1], i / 4), mez(k[0], p[0], i / 4) + 6, mez(k[1], p[1], i / 4) - 2), c.panza, 1.8);
  },
  torso(g, m) { const c = m.c; pinta(g, T2('M-19,-31 Q-10,-41 0,-40 Q12,-41 19,-31 Q24,-12 15,1 L-15,1 Q-24,-12 -19,-31 Z'), c.ropa, { sx: 5 }); pinta(g, T2('M1,-39 L15,-36 Q21,-14 13,-6 Q5,-14 1,-39 Z'), c.panza, { borde: 2.4 }); trazo(g, T2('M-15,-35 L12,-6'), '#8a4b22', 5); pinta(g, bola(-1, -20, 4.4), '#c9d2e8', { borde: 2.4 }); pinta(g, T2('M-16,-6 L16,-6 L16,3 L-16,3 Z'), c.buf, { borde: 3 }); },
  medio(g, m) { const [x, y] = m.rig.loc(1, -37); en(g, x, y, m.pose.inc, () => { pinta(g, bola(0, 0, 18, 8), m.c.buf); trazo(g, T2('M-13,1 Q0,7 14,1'), oscuro(m.c.buf, .4), 1.8); }); },
  brazo(g, m, [h, k, p, a]) { const c = m.c; pinta(g, miembro(h[0], h[1], 9.5, k[0], k[1], 7.5, 1.5), c.ropa); pinta(g, miembro(k[0], k[1], 7.5, p[0], p[1], 6, 1), c.piel); en(g, mez(k[0], p[0], .4), mez(k[1], p[1], .4), -a, () => pinta(g, T2('M-7,-8 L7,-8 L7,7 L-7,7 Z'), c.buf, { borde: 2.6 })); en(g, p[0], p[1], -a, () => { if (ataca(m)) for (const q of [-.7, 0, .7]) { pinta(g, miembro(0, 3, 3, Math.sin(q) * 13, 4 + Math.cos(q) * 12, 2.2), c.piel, { borde: 3, brillo: 0 }); pinta(g, bola(Math.sin(q) * 14, 4 + Math.cos(q) * 13, 3.8), c.piel, { borde: 2.4 }); } pinta(g, bola(0, 3, 7.4), c.piel, { borde: 3 }); }); },
  cabeza(g, m) {
    const c = m.c; pinta(g, T2('M-20,-2 C-20,-18 -6,-18 2,-17 C16,-19 25,-12 25,-1 Q25,12 6,13 Q-19,13 -20,-2 Z'), c.piel, { sx: 4 });
    mancha(g, T2('M-13,5 Q4,12 23,3 Q21,12 6,12.5 Q-9,12 -13,5 Z'), c.panza);
    for (const [x, R] of [[1, 9.4], [17, 7.8]]) {
      pinta(g, bola(x, -11, R), c.piel, { borde: 3.4 }); if (PLANO) continue;
      if (m.gesto === 'dolor') trazo(g, linea(x - 4, -15, x + 3, -11, x - 4, -7), TINTA, 2.6); else if (m.gesto === 'feliz' || m.parp < 0) trazo(g, T2(`M${x - 5},-9 Q${x},-16 ${x + 5},-9`), TINTA, 2.6);
      else { mancha(g, bola(x + .6, -10.5, R * .74), c.ojo); mancha(g, bola(x + 1.6, -10.5, R * .56, R * .24), TINTA); mancha(g, bola(x - 1, -13, 1.6), '#ffffff'); const p = new Path2D(); p.arc(x, -11, R - .4, Math.PI * 1.02 + .1, TAU - .1); p.closePath(); if (m.gesto === 'ataque') mancha(g, T2(`M${x - R},-14 L${x + R},${x > 8 ? -16 : -12} L${x + R},-22 L${x - R},-22 Z`), c.piel); }
    }
    if (m.gesto === 'ataque') { const p = T2('M-9,3 Q8,6 23,1 Q19,12 6,11 Q-6,10 -9,3 Z'); trazo(g, p, TINTA, 2.6); mancha(g, p, '#7a1838'); mancha(g, bola(8, 9, 7, 3), '#ff6f8f'); } else trazo(g, T2('M-12,3 Q6,9.5 23,1.5 L24.5,-1'), TINTA, 2.4);
    trazo(g, linea(22, -2.6, 22.6, -2.6), TINTA, 2); for (const [x, y] of [[-13, -4], [-10, 0], [-15, 1]]) mancha(g, bola(x, y, 1.6), oscuro(c.piel, .35));
    // sombrero de paja
    pinta(g, T2('M-34,-14 Q-6,-38 4,-41 Q14,-37 42,-17 Q22,-15.5 4,-17 Q-18,-17.5 -34,-14 Z'), c.paja, { sx: 5, sy: -3 }); for (const x of [-22, -11, 0, 11, 22, 31]) trazo(g, linea(4 + (x - 4) * .12, -38, x + 2, -18.5), oscuro(c.paja, .35), 1.5); trazo(g, T2('M-14,-29 Q4,-33 24,-29'), c.buf, 3.4);
  },
};

/* ==================== PRISMA (jefe) ==================== */
const tonoIris = (t) => { const n = IRIS.length, q = ((t % n) + n) % n, i = q | 0; return mezcla(IRIS[i], IRIS[(i + 1) % n], Math.round((q - i) * 8) / 8); };
const PRISMA = {
  id: 'prisma', nombre: 'PRISMA', titulo: 'La estrella que cayó', pais: 'El otro lado del arcoíris', escena: 'prisma', col: '#ff4bd0', vida: 122, vel: 285, salto: 860, jefe: true,
  frase: 'Yo soy cada color que no alcanzaste a esquivar.',
  cuerpo: { p1: 37, p2: 38, pie: 6, torso: 44, b1: 26, b2: 27, hom: 16, cad: 6, cue: 18, ec: 1, flota: 1 },
  pal: [{ cuerpo: '#f4eaff', osc: '#2a1457' }, { cuerpo: '#2a1b4d', osc: '#0f0722' }],
  telas: { m1: { de: r => r.loc(-9, -3), n: 8, largo: 10, viento: 190, grav: 330 }, m2: { de: r => r.loc(8, -3), n: 8, largo: 10, viento: 160, grav: 380, des: 1.6 } },
  poses: { quieto: { inc: -.03, cab: -.05, bF: [-.75, .5], bB: [.95, .45], pF: [-.12, -.35], pB: [.22, -.55] }, corre: null, presume: { inc: -.04, cab: -.06, bF: [-1.0, .4], bB: [1.2, .4], pF: [-.1, -.2], pB: [.2, -.5] }, gana: { inc: -.12, cab: -.2, bF: [-2.1, -.3], bB: [2.2, .3], pF: [-.1, -.3], pB: [.2, -.6] } },
  fondo(g, m, r) {
    const [x, y] = r.loc(-4, -34); g.save(); g.translate(x, y); g.scale(1, 1);
    for (const l of [1, -1]) for (let i = 0; i < 6; i++) { const a = -.95 + i * .36 + Math.sin(m.t * 2.4 + i * .5) * .07 + (ataca(m) ? -.12 : 0), L = 78 - Math.abs(i - 1.5) * 9, col = tonoIris(m.t * 1.2 + i * .9); en(g, l * 10, 0, 0, () => { g.scale(l, 1); g.rotate(a); const p = T2(`M14,0 L${L * .55},-9 L${L},0 L${L * .55},7 Z`); pinta(g, p, col, { borde: 3, sx: 2, sy: -4, brillo: .6 }); }); }
    g.restore(); if (!PLANO) { const [cx, cy] = r.enCab(0, -6); g.save(); g.shadowColor = '#fff'; g.shadowBlur = 14; g.lineWidth = 3.4; for (let i = 0; i < 24; i++) { g.strokeStyle = tonoIris(i / 3 + m.t * 3); g.beginPath(); g.arc(cx, cy, 31, i * TAU / 24 + m.t, (i + .7) * TAU / 24 + m.t); g.stroke(); } g.restore(); }
    pinta(g, cinta(m.tela('m1'), t => 7 - t * 5), tonoIris(m.t + 2)); pinta(g, cinta(m.tela('m2'), t => 7 - t * 5), tonoIris(m.t + 5));
  },
  pierna(g, m, [h, k, p, a]) { const c = m.c; pinta(g, miembro(k[0], k[1], 7, p[0], p[1], 3.4, 2.5), c.cuerpo); en(g, p[0], p[1], -a, () => pinta(g, T2('M-5,-3 L6,-3 L3,15 Z'), tonoIris(m.t + 1), { borde: 3 })); pinta(g, miembro(h[0], h[1], 10, k[0], k[1], 7, 2), c.cuerpo); pinta(g, poli(k[0] - 6, k[1], k[0], k[1] - 9, k[0] + 7, k[1], k[0], k[1] + 11), tonoIris(m.t + 3), { borde: 2.6 }); },
  torso(g, m) { const c = m.c; pinta(g, torsoBase(16, 44, 8), c.cuerpo, { sx: 5 }); const p = T2('M4,-40 L14,-30 L4,-8 L-7,-30 Z'); if (!PLANO) { g.save(); g.shadowColor = tonoIris(m.t * 3); g.shadowBlur = 20; mancha(g, p, tonoIris(m.t * 3)); g.restore(); } pinta(g, p, tonoIris(m.t * 3), { borde: 2.8, brillo: .8 }); trazo(g, T2('M-7,-30 L14,-30 M4,-40 L2,-30 L4,-8 L7,-30 Z'), '#ffffff', 1.3); pinta(g, T2('M-12,-5 L12,-5 L4,12 L-4,12 Z'), c.osc, { borde: 3 }); },
  brazo(g, m, [h, k, p, a]) { const c = m.c; pinta(g, miembro(h[0], h[1], 7.5, k[0], k[1], 5.4, 1), c.cuerpo); pinta(g, miembro(k[0], k[1], 5.6, p[0], p[1], 4, 1.4), c.cuerpo); pinta(g, poli(h[0] - 13, h[1] - 2, h[0] - 2, h[1] - 15, h[0] + 11, h[1] - 3, h[0], h[1] + 7), tonoIris(m.t + 4), { borde: 3 }); en(g, p[0], p[1], -a, () => { for (const q of [-.45, 0, .45]) en(g, 0, 0, q, () => pinta(g, T2('M-3,0 L3,0 L0,17 Z'), tonoIris(m.t + q * 3), { borde: 2.4 })); }); },
  cabeza(g, m) {
    const c = m.c; pinta(g, T2('M-13,-4 C-14,-20 4,-26 14,-16 L18,-4 L14,8 L6,18 L-4,11 Z'), c.cuerpo, { sx: 5 }); for (const [x, y, l, q] of [[-10, -14, 26, 2.5], [-5, -19, 27, 2.0], [3, -21, 22, 1.55]]) en(g, x, y, -q, () => pinta(g, T2(`M0,-5 L${l},0 L0,6 Z`), tonoIris(m.t + q * 2), { borde: 3 }));
    const p = T2('M-3,-5 L18,-8 L17,1 L1,4 Z'); pinta(g, p, c.osc, { borde: 2.4, brillo: 0 }); if (!PLANO) { g.save(); g.clip(p); for (let i = 0; i < 8; i++) { g.fillStyle = tonoIris(i + m.t * 5); g.fillRect(-3 + i * 2.8, -4 + (m.gesto === 'dolor' ? Math.random() * 5 : 0), 2.9, m.gesto === 'ataque' ? 6 : 3); } g.restore(); } trazo(g, T2('M9,10 L13,9'), c.osc, 1.8); trazo(g, T2('M-6,-12 L2,-8 M12,4 L10,8'), '#ffffff', 1.4);
  },
};
delete PRISMA.poses.corre; delete SELENE.poses.corre;

const PERSONAJES = [TAO, ZAIRA, OSARIO, NYX, SELENE, GAMA, PRISMA];
const porId = id => PERSONAJES.find(p => p.id === id);

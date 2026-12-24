/* La pelea: luchadores, CPU, efectos y reglas del round. */
'use strict';
const ESCALA = .92, GRAV = 2050, MURO = 34, COSTO_ESCUDO = 40;
const DENS = [.9, 1.35, 1.8, 2.3], NOM_DENS = ['Llovizna', 'Lluvia', 'Tormenta', 'Meteoros'], NOM_DIF = ['Fácil', 'Normal', 'Difícil', 'Pesadilla'];

class Luchador {
  constructor(ch, lado, pal) {
    this.ch = ch; this.lado = lado; this.m = new Muneco(ch, pal); this.m.e = ESCALA; this.ctl = controlVacio(); this.med = 40; this.gano = 0; this.stats = { roces: 0, golpes: 0, tiros: 0 }; this.reinicia();
  }
  reinicia() {
    this.x = this.lado ? ANCHO - 260 : 260; this.y = PISO; this.vx = this.vy = 0; this.f = this.lado ? -1 : 1; this.suelo = true; this.plat = null; this.saltos = 1; this.hp = this.ch.vida; this.hpV = this.hp; this.med = Math.max(this.med, 40);
    this.cds = [0, 0, 0, 0]; this.traba = 0; this.inv = 0; this.dashT = 0; this.dashCD = 0; this.dolorT = 0; this.vivo = true; this.accion = null; this.baja = 0; this.escudoT = 0; this.combo = 0; this.comboT = 0; this.superT = 0; this.estelas = []; this.rocesT = 0; this.rocesN = 0;
    const m = this.m; m.giro = 0; m.gesto = 'normal'; m.estado = 'quieto'; for (const k in m.cad) m.cad[k] = null; this.sinc(); m.anima(PASO); this.nucleo();
  }
  sinc() { const m = this.m; m.x = this.x; m.y = this.y; m.f = this.f; m.vx = this.vx; m.suelo = this.suelo; }
  nucleo() { const [a, b] = this.m.rig.loc(1, -this.ch.cuerpo.torso * .5); this.cx = this.x + a * this.f * ESCALA; this.cy = this.y + b * ESCALA; }
  boca() { return [this.x + this.f * 44, this.cy - 6]; }
  paso(dt, J) {
    const c = this.ctl, ch = this.ch, rival = J.pj[1 - this.lado], libre = J.fase === 'pelea' && this.vivo;
    for (let i = 0; i < 4; i++) this.cds[i] = Math.max(0, this.cds[i] - dt);
    for (const k of ['traba', 'inv', 'dashCD', 'dolorT', 'baja', 'escudoT', 'superT']) this[k] = Math.max(0, this[k] - dt);
    if ((this.comboT -= dt) < 0) this.combo = 0; if ((this.rocesT -= dt) < 0) this.rocesN = 0;
    if (this.accion && (this.accion.t -= dt) <= 0) this.accion = null;
    const dir = libre ? (c.der ? 1 : 0) - (c.izq ? 1 : 0) : 0, agacha = libre && c.aba && this.suelo && !this.dashT;
    if (libre && c.dash_ && this.dashCD <= 0 && !this.dolorT) {
      let dx = dir, dy = (c.aba && !this.suelo ? 1 : 0) - (c.arr ? 1 : 0); if (!dx && !dy) dx = -this.f; const l = Math.hypot(dx, dy); this.dashT = .19; this.dashCD = .62; this.inv = Math.max(this.inv, .22); this.vx = dx / l * 800; this.vy = dy / l * 640; this.suelo = this.suelo && dy >= 0; AUDIO.fx('dash'); J.fx.polvo(this.x, this.y, -dx);
    }
    if (this.dashT > 0) { this.dashT -= dt; if (J.n % 3 === 0) this.estelas.push({ x: this.x, y: this.y, t: .28 }); if (this.dashT <= 0) { this.dashT = 0; this.vx *= .4; this.vy *= .35; } }
    else {
      const v = ch.vel * (agacha ? 0 : 1) * (this.superT > 0 ? .55 : 1), k = 1 - Math.exp(-(this.suelo ? 17 : 9) * dt); if (this.dolorT <= 0) this.vx += (dir * v - this.vx) * k; else this.vx *= 1 - 4 * dt;
      this.vy += GRAV * dt * (this.vy > 0 && c.aba && libre ? 1.7 : 1); if (this.vy > 900) this.vy = 900; if (libre && !c.arr && this.vy < -330 && !this.dolorT) this.vy += 3200 * dt;
      if (libre && c.arr_ && !this.dolorT) {
        if (this.suelo && c.aba && this.plat) { this.baja = .2; this.suelo = false; this.plat = null; }
        else if (this.suelo) { this.vy = -ch.salto; this.suelo = false; AUDIO.fx('salto'); J.fx.polvo(this.x, this.y, 0); }
        else if (this.saltos > 0) { this.saltos--; this.vy = -ch.salto * .9; AUDIO.fx('salto'); J.fx.aro(this.x, this.y - 6, COL_LADO[this.lado], 46); }
      }
      if (libre && agacha && this.plat && c.aba_ && this.tApret > 0) { this.baja = .2; this.suelo = false; this.plat = null; }
      if (c.aba_) this.tApret = .28; else this.tApret = Math.max(0, (this.tApret || 0) - dt);
    }
    const y0 = this.y; this.x += this.vx * dt; this.y += this.vy * dt; this.suelo = false; this.plat = null;
    if (this.vy >= 0 && this.baja <= 0) for (const p of J.plats) if (y0 <= p[1] + 1 && this.y >= p[1] && this.x > p[0] - 14 && this.x < p[0] + p[2] + 14) { this.y = p[1]; this.vy = 0; this.suelo = true; this.plat = p; }
    if (this.y >= PISO) { this.y = PISO; if (this.vy > 0) this.vy = 0; this.suelo = true; }
    if (this.suelo) this.saltos = 1; if (this.y < 120) { this.y = 120; this.vy = Math.max(0, this.vy); }
    this.x = lim(this.x, MURO, ANCHO - MURO); if (!this.dashT && this.vivo) this.f = rival.x >= this.x ? 1 : -1;
    if (libre && this.dolorT < .12) {
      if (c.super_ && this.med >= 100) { this.med = 0; J.lanzaSuper(this); }
      else if (c.escudo_ && this.med >= COSTO_ESCUDO) this.escudo(J);
      else if (this.traba <= 0 && this.superT <= 0) for (let i = 0; i < 4; i++) if (c['a' + (i + 1)] && this.cds[i] <= 0) { this.dispara(i, J); break; }
    }
    if (libre) this.med = Math.min(100, this.med + dt * 1.6);
    this.hpV += (this.hp - this.hpV) * (1 - Math.exp(-3.4 * dt)); this.estelas = this.estelas.filter(e => (e.t -= dt) > 0);
    const m = this.m; m.carga = this.med >= 100 ? 1 : 0;
    if (!this.vivo) { m.estado = 'ko'; m.gesto = 'dolor'; const q = this.suelo ? -1.5 : -1; m.giro += (q - m.giro) * (1 - Math.exp(-7 * dt)); }
    else if (J.fase === 'fin' && J.ganador === this && this.suelo) { m.estado = 'gana'; m.gesto = 'feliz'; }
    else {
      m.gesto = this.dolorT > 0 ? 'dolor' : this.accion ? 'ataque' : 'normal';
      m.estado = this.dolorT > 0 ? 'dolor' : this.dashT > 0 ? 'dash' : this.accion ? this.accion.pose : agacha ? 'agacha' : !this.suelo ? (this.vy < 60 ? 'salto' : 'caida') : Math.abs(this.vx) > 45 && dir ? 'corre' : 'quieto';
    }
    this.sinc(); m.anima(dt); this.nucleo();
  }
  dispara(i, J) {
    const a = this.ch.ataques[i]; this.cds[i] = a.cd; this.traba = .2; this.accion = { pose: a.pose, t: .34 }; this.stats.tiros++; AUDIO.fx(a.fx); a.fn(this, J);
    const [x, y] = this.boca(); J.fx.fogonazo(x, y, this.ch.col);
  }
  escudo(J) {
    this.med -= COSTO_ESCUDO; this.escudoT = .55; this.inv = Math.max(this.inv, .7); AUDIO.fx('escudo'); J.fx.aro(this.cx, this.cy, '#ffffff', 270); J.fx.aro(this.cx, this.cy, COL_LADO[this.lado], 230); let n = 0;
    for (const b of J.balas.l) if (b.lado !== this.lado && Math.hypot(b.x - this.cx, b.y - this.cy) < 270) { b.muerta = true; if (n++ < 60) J.fx.chispa(b.x, b.y, b.col, 3); } J.balas.limpia();
  }
  recibe(b, J) {
    const d = Math.max(1, Math.round(b.d * J.fuerza)); this.hp = Math.max(0, this.hp - d); this.inv = .55; this.dolorT = .2; this.med = Math.min(100, this.med + 6); const s = Math.sign(b.vx) || -this.f; this.vx = s * 210; if (!this.suelo) this.vy = Math.min(this.vy, -160);
    const o = J.pj[1 - this.lado]; o.med = Math.min(100, o.med + 4); o.combo++; o.comboT = 1.5; o.stats.golpes++; AUDIO.fx('golpe'); J.sacude(3 + d * .7); J.pausa = .035 + d * .004; J.fx.golpe(this.cx, this.cy, b.col); J.fx.texto(this.cx, this.cy - 62, '-' + d, '#ffffff', 26);
    if (this.hp <= 0) { this.vivo = false; this.vy = -430; this.vx = s * 260; this.suelo = false; J.termina(o); }
  }
}

/* ---------- CPU: prueba movimientos imaginarios contra las balas cercanas y elige el menos peligroso ---------- */
class CPU {
  constructor(nivel) {
    const q = lim(nivel, 0, 4); this.q = q; this.cada = [.27, .17, .11, .075, .06][q | 0]; this.vista = [.35, .5, .62, .75, .85][q | 0]; this.torpe = [.6, .4, .22, .1, .04][q | 0]; this.ataca = [.95, .55, .32, .2, .12][q | 0];
    this.c = controlVacio(); this.t = 0; this.tA = azar(.3, .8); this.plan = { dx: 0 }; this.gusto = azar(330, 620); this.tG = 0;
  }
  decide(dt, yo, J) {
    const c = this.c, r = J.pj[1 - yo.lado]; for (const b of BOTONES) c[b + '_'] = false; for (const b of ['a1', 'a2', 'a3', 'a4', 'dash', 'super', 'escudo']) c[b] = false;
    this.t -= dt; this.tA -= dt; if ((this.tG -= dt) < 0) { this.tG = azar(1.5, 3.5); this.gusto = azar(300, 680); }
    if (this.t <= 0) {
      this.t = this.cada * azar(.8, 1.25); const P = this.piensa(yo, r, J); this.plan = P;
      c.izq = P.dx < 0; c.der = P.dx > 0; c.aba = !!P.ag;
      if (P.salta) { c.arr = c.arr_ = true; } else c.arr = yo.vy < -200; if (P.dash) { c.dash = c.dash_ = true; }
      if (P.riesgo > 2.2 && yo.med >= COSTO_ESCUDO && yo.inv <= 0 && Math.random() < [0, .12, .4, .75, .9][this.q | 0] && (yo.med < 95 || yo.hp < 30)) c.escudo = c.escudo_ = true;
    }
    if (this.tA <= 0 && !c.escudo) {
      this.tA = this.ataca * azar(.5, 1.6);
      if (yo.med >= 100 && Math.random() < .45) c.super = c.super_ = true;
      else { const L = yo.ch.ataques.map((a, i) => yo.cds[i] <= 0 ? a.ia : 0), s = L.reduce((a, b) => a + b, 0); if (s) { let z = Math.random() * s; for (let i = 0; i < 4; i++) if ((z -= L[i]) < 0) { c['a' + (i + 1)] = true; break; } } }
    }
    return c;
  }
  piensa(yo, r, J) {
    const cerca = [], tor = Math.random() < this.torpe; if (!tor) for (const b of J.balas.l) if (b.lado !== yo.lado && !(b.espera > .5) && Math.abs(b.x - yo.cx) < 380 && Math.abs(b.y - yo.cy) < 380) cerca.push(b);
    const op = [{ dx: 0 }, { dx: 1 }, { dx: -1 }]; if (yo.suelo) op.push({ dx: 0, ag: 1 }); if (yo.suelo || yo.saltos > 0) op.push({ dx: 0, salta: 1 }, { dx: 1, salta: 1 }, { dx: -1, salta: 1 }); if (yo.dashCD <= 0 && this.q >= 1) op.push({ dx: 1, dash: 1 }, { dx: -1, dash: 1 });
    let mejor = null; const alto = yo.y - yo.cy;
    for (const o of op) {
      let x = yo.cx, y = yo.y, vx = yo.vx, vy = o.salta ? -yo.ch.salto * (yo.suelo ? 1 : .9) : yo.vy, s = yo.suelo && !o.salta, R = 0; const h = o.ag ? alto * .68 : alto, dt = .05;
      for (let t = dt; t <= this.vista; t += dt) {
        const enDash = o.dash && t <= .2; if (enDash) { x += o.dx * 800 * dt; } else { vx += (o.dx * yo.ch.vel - vx) * .5; x += vx * dt; if (!s) { vy += GRAV * dt; const y0 = y; y += vy * dt; if (vy > 0) for (const p of J.plats) if (y0 <= p[1] && y >= p[1] && x > p[0] && x < p[0] + p[2]) { y = p[1]; s = true; } if (y >= PISO) { y = PISO; s = true; } } }
        x = lim(x, MURO, ANCHO - MURO); if (enDash || t < yo.inv) continue; const cy = y - h;
        for (const b of cerca) { const dx = b.x + b.vx * t - x, dy = b.y + b.vy * t + (b.grav ? b.grav * t * t / 2 : 0) - cy, m = b.r * b.esc + 15, d2 = dx * dx + dy * dy; if (d2 < m * m) R += 3 * (1.2 - t); else if (d2 < m * m * 4.5) R += .28 * (1 - t); }
      }
      let v = R + azar(.12); const D = Math.abs(x - r.x); v += Math.abs(D - this.gusto) / 900; if (x < 130 || x > ANCHO - 130) v += .3; if (o.salta) v += .16; if (o.dash) v += .3; if (o.ag) v += .1;
      if (!mejor || v < mejor.v) mejor = { ...o, v, riesgo: R };
    }
    return mejor;
  }
}

/* ---------- partículas y textos ---------- */
class Efectos {
  constructor() { this.p = []; this.a = []; this.tx = []; }
  chispa(x, y, col, n) { if (this.p.length > 500) return; for (let i = 0; i < n; i++) { const a = azar(TAU), v = azar(40, 230); this.p.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: azar(.2, .5), T: .5, col, r: azar(1.5, 3.6), g: 220 }); } }
  polvo(x, y, d) { for (let i = 0; i < 7; i++) this.p.push({ x: x + azar(-14, 14), y: y - 3, vx: d * azar(40, 160) + azar(-60, 60), vy: -azar(10, 80), t: azar(.2, .45), T: .45, col: '#d9ccff', r: azar(2, 5), g: 0 }); }
  golpe(x, y, col) { this.chispa(x, y, col, 14); this.chispa(x, y, '#ffffff', 8); this.aro(x, y, '#ffffff', 80); this.a.push({ x, y, col: '#ffffff', R: 74, t: 0, T: .16, pico: azar(TAU) }); }
  fogonazo(x, y, col) { this.a.push({ x, y, col, R: 40, t: 0, T: .14, pico: azar(TAU) }); }
  aro(x, y, col, R) { this.a.push({ x, y, col, R, t: 0, T: .38 }); }
  texto(x, y, s, col, tam) { this.tx.push({ x, y, s, col, tam, t: .8 }); }
  paso(dt) {
    this.p = this.p.filter(q => { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += q.g * dt; q.vx *= 1 - 2 * dt; return (q.t -= dt) > 0; }); this.a = this.a.filter(q => (q.t += dt) < q.T); this.tx = this.tx.filter(q => { q.y -= 46 * dt; return (q.t -= dt) > 0; });
  }
  dibuja(g) {
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const q of this.a) { const k = q.t / q.T; g.globalAlpha = 1 - k; if (q.pico !== undefined) { g.fillStyle = claro(q.col, .5); g.save(); g.translate(q.x, q.y); g.rotate(q.pico); astro(g, 0, 0, q.R * (.5 + k * .6), q.R * .16 * (1 - k), 6); g.fill(); g.restore(); } else { g.strokeStyle = q.col; g.lineWidth = 9 * (1 - k) + 1; g.beginPath(); g.arc(q.x, q.y, q.R * (1 - Math.pow(1 - k, 3)), 0, TAU); g.stroke(); } }
    for (const q of this.p) { g.globalAlpha = Math.min(1, q.t / q.T * 1.6); g.fillStyle = q.col; circ(g, q.x, q.y, q.r * Math.min(1, q.t * 5)); } g.restore();
    for (const q of this.tx) { g.globalAlpha = Math.min(1, q.t * 3); letra(g, q.s, q.x, q.y, q.tam, q.col, 'center'); } g.globalAlpha = 1;
  }
}

class Pelea {
  // jug: [{ch, pal, cpu: null|nivel}, ...]
  constructor(jug, esc, extra = {}) {
    this.pj = jug.map((q, i) => new Luchador(q.ch, i, q.pal || 0)); this.cpu = jug.map(q => q.cpu === null || q.cpu === undefined ? null : new CPU(q.cpu)); this.esc = esc; this.plats = ESCENARIOS[esc].plats; this.extra = extra;
    const hum = this.cpu.map(c => !c); this.tenue = hum[0] && !hum[1] ? 0 : hum[1] && !hum[0] ? 1 : -1; this.meta = extra.rounds || OPC.rounds; this.round = 0; this.t = 0; this.n = 0; this.temblor = 0; this.pausa = 0; this.fuerza = 2.7; this.zoom = 1; this.zx = ANCHO / 2; this.zy = ALTO / 2; this.acabo = false; this.nuevoRound();
  }
  nuevoRound() { this.round++; this.balas = new Balas(); this.fx = new Efectos(); this.pj.forEach(p => p.reinicia()); this.fase = 'intro'; this.tF = 0; this.reloj = 75; this.ganador = null; this.corte = null; this.lento = 0; this.dilu = false; this.cuenta = -1; }
  get dens() { return DENS[OPC.densidad] * (this.dilu ? 1.25 : 1); }
  den(n) { return Math.max(3, Math.round(n * this.dens)); }
  sacude(v) { this.temblor = Math.min(20, this.temblor + v); }
  lanzaSuper(j) { this.corte = { j, t: 0 }; AUDIO.fx('super'); j.inv = Math.max(j.inv, 1.1); }
  termina(gan) { if (this.fase !== 'pelea') return; this.fase = 'ko'; this.tF = 0; this.ganador = gan; this.lento = 1.1; this.sacude(16); AUDIO.fx('ko'); if (gan) gan.gano++; for (const b of this.balas.l) { b.muerta = true; if (Math.random() < .35) this.fx.chispa(b.x, b.y, b.col, 2); } this.balas.limpia(); this.balas.cola.length = 0; }
  paso(dt, controles) {
    this.t += dt; this.n++; this.temblor = Math.max(0, this.temblor - dt * 34); const kz = 1 - Math.exp(-6 * dt); let z = 1, zx = ANCHO / 2, zy = ALTO / 2;
    if (this.fase === 'ko' && this.tF < 1.3 && this.ganador) { const q = this.pj[1 - this.ganador.lado]; z = 1.28; zx = q.x; zy = q.cy; } this.zoom += (z - this.zoom) * kz; this.zx += (zx - this.zx) * kz; this.zy += (zy - this.zy) * kz;
    if (this.corte) { this.corte.t += dt; this.corte.j.m.estado = 'super'; this.corte.j.m.gesto = 'ataque'; this.corte.j.m.anima(dt); if (this.corte.t > .95) { const j = this.corte.j, s = j.ch.super; this.corte = null; j.accion = { pose: 'super', t: s.dur }; j.superT = s.dur; j.inv = Math.max(j.inv, .6); this.fx.aro(j.cx, j.cy, '#ffffff', 380); this.fx.aro(j.cx, j.cy, j.ch.col, 300); this.sacude(12); this.balas.potencia[j.lado] = 3; s.fn(j, this); } return; }
    if (this.pausa > 0) { this.pausa -= dt; return; }
    if (this.lento > 0) { this.lento -= dt; dt *= .28; }
    this.tF += dt;
    this.pj.forEach((p, i) => { p.ctl = this.cpu[i] ? (this.fase === 'pelea' ? this.cpu[i].decide(dt, p, this) : controlVacio()) : (controles[i] || controlVacio()); });
    if (this.fase === 'intro') { if (this.tF > .15 && this.cuenta < 0) { this.cuenta = 0; AUDIO.fx('gong'); } if (this.tF > 1.9) { this.fase = 'pelea'; this.tF = 0; AUDIO.fx('ok'); } }
    else if (this.fase === 'pelea') {
      const s = Math.ceil(this.reloj); this.reloj -= dt; if (Math.ceil(this.reloj) < s && s <= 11) AUDIO.fx('cuenta');
      if (!this.dilu && this.reloj < 35) { this.dilu = true; this.tDilu = 2; AUDIO.fx('super'); } if (this.tDilu > 0) this.tDilu -= dt;
      if (this.reloj <= 0) { this.reloj = 0; const [a, b] = this.pj, x = a.hp / a.ch.vida, y = b.hp / b.ch.vida; this.porTiempo = true; this.termina(Math.abs(x - y) < .001 ? null : x > y ? a : b); } else this.porTiempo = false;
    } else if (this.fase === 'ko' && this.tF > 1.5) { this.fase = 'fin'; this.tF = 0; }
    else if (this.fase === 'fin' && this.tF > 2.3 && !this.acabo) { if (this.ganador && this.ganador.gano >= this.meta) { this.acabo = true; this.campeon = this.ganador; } else this.nuevoRound(); return; }
    this.pj.forEach(p => { p.paso(dt, this); if (p.superT <= 0) this.balas.potencia[p.lado] = 1; }); this.balas.paso(dt, this); if (this.n % 2 === 0) this.balas.choques(this); if (this.fase === 'pelea') this.impactos(); this.fx.paso(dt);
  }
  impactos() {
    for (const p of this.pj) {
      const R = p.ch.id === 'osario' ? 11 : 9;
      for (const b of this.balas.l) {
        if (b.lado === p.lado || b.muerta) continue; const dx = b.x - p.cx, dy = b.y - p.cy, d2 = dx * dx + dy * dy, q = b.r * b.esc + R;
        if (d2 < q * q) { if (p.inv > 0) continue; b.muerta = true; p.recibe(b, this); if (!p.vivo) break; }
        else if (!b.roce && d2 < (q + 24) * (q + 24) && p.dolorT <= 0) { b.roce = true; p.med = Math.min(100, p.med + 1.5); p.stats.roces++; p.rocesN++; p.rocesT = 1.2; AUDIO.fx('roce'); this.fx.chispa((b.x + p.cx) / 2, (b.y + p.cy) / 2, '#ffffff', 2); }
      }
    }
    this.balas.limpia();
  }
  dibujaLuchador(g, p, a) {
    const m = p.m; for (const e of p.estelas) { PLANO = COL_LADO[p.lado]; g.globalAlpha = e.t * 1.3; m.dibuja(g, e.x, e.y); } g.globalAlpha = 1; PLANO = null;
    const s = lim(1 - (PISO - p.y) / 700, .3, 1); g.fillStyle = `rgba(8,2,22,${.45 * s})`; g.beginPath(); const suelo = p.plat ? p.plat[1] : PISO; g.ellipse(p.x, suelo + 4, 46 * s, 8 * s, 0, 0, TAU); g.fill();
    if (p.med >= 100 && p.vivo) { g.save(); g.globalCompositeOperation = 'lighter'; halo(g, p.cx, p.cy, 95 + Math.sin(this.t * 9) * 8, iris0(this.t * 9 | 0), .5); g.restore(); }
    if (p.dolorT > .1) PLANO = '#ffffff'; else if (p.inv > 0 && p.dashT <= 0 && this.n % 8 < 3 && this.fase === 'pelea') g.globalAlpha = .45;
    m.dibuja(g); PLANO = null; g.globalAlpha = 1;
    if (p.escudoT > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = p.escudoT * 1.6; for (let i = 0; i < 6; i++) { g.strokeStyle = iris0(i); g.lineWidth = 4; g.beginPath(); g.arc(p.cx, p.cy, 72 + i * 5, this.t * 5 + i, this.t * 5 + i + 4); g.stroke(); } g.restore(); }
  }
  nucleoVisible(g, p) { if (!p.vivo || this.fase !== 'pelea') return; const c = COL_LADO[p.lado], q = Math.sin(this.t * 10); g.fillStyle = '#150821'; circ(g, p.cx, p.cy, 12); g.fillStyle = c; circ(g, p.cx, p.cy, 10); g.fillStyle = '#ffffff'; circ(g, p.cx, p.cy, 6 + q); }
  dibuja(g, a) {
    g.save(); if (this.zoom > 1.002) { const z = this.zoom, x = lim(this.zx, ANCHO / 2 / z, ANCHO - ANCHO / 2 / z), y = lim(this.zy, ALTO / 2 / z, ALTO - ALTO / 2 / z); g.translate(ANCHO / 2, ALTO / 2); g.scale(z, z); g.translate(-x, -y); }
    if (this.temblor > .3) g.translate(azar(-1, 1) * this.temblor * .6, azar(-1, 1) * this.temblor * .6);
    dibujaEscenario(g, this.esc, this.t); g.fillStyle = `rgba(10,4,30,${this.corte ? .62 : .3})`; g.fillRect(-20, -20, ANCHO + 40, ALTO + 40);
    const atras = this.pj[0].accion ? 1 : 0; this.dibujaLuchador(g, this.pj[atras], a); this.dibujaLuchador(g, this.pj[1 - atras], a);
    this.balas.dibuja(g, this.tenue, a); this.pj.forEach(p => this.nucleoVisible(g, p)); this.fx.dibuja(g); g.restore();
  }
}

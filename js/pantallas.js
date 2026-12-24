/* Pantallas: portada, menú, selección, versus, pelea (HUD y pausa), resultados, opciones y ayuda. Y el bucle principal. */
'use strict';
const lz = document.getElementById('juego'), G = lz.getContext('2d', { alpha: false });
const FUENTE = 'Bangers,Impact,"Arial Black",sans-serif', FTX = '"Trebuchet MS",Verdana,"DejaVu Sans",sans-serif';
let ESCP = 1, CALIDAD = 1, zonas = [], raton = { x: -1, y: -1, click: false, mueve: false };
function ajusta() { const s = Math.min(innerWidth / ANCHO, innerHeight / ALTO), d = Math.min(devicePixelRatio || 1, 2); lz.style.width = ANCHO * s + 'px'; lz.style.height = ALTO * s + 'px'; ESCP = lim(s * d, .5, 1.75) * CALIDAD; lz.width = Math.round(ANCHO * ESCP); lz.height = Math.round(ALTO * ESCP); }
addEventListener('resize', ajusta); ajusta();
const aLienzo = e => { const r = lz.getBoundingClientRect(); raton.x = (e.clientX - r.left) / r.width * ANCHO; raton.y = (e.clientY - r.top) / r.height * ALTO; };
lz.addEventListener('pointermove', e => { aLienzo(e); raton.mueve = true; }); lz.addEventListener('pointerdown', e => { aLienzo(e); raton.click = true; AUDIO.despertar(); focus(); });

function letra(g, s, x, y, tam, col, al = 'left', borde = tam * .2) { g.font = `${tam}px ${FUENTE}`; g.textAlign = al; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; if (borde) { g.lineWidth = borde; g.strokeStyle = TINTA; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); }
function texto(g, s, x, y, tam, col = '#fff', al = 'left', peso = 700) { g.font = `${peso} ${tam}px ${FTX}`; g.textAlign = al; g.textBaseline = 'alphabetic'; g.fillStyle = col; g.fillText(s, x, y); }
function iriza(g, s, x, y, tam, t, al = 'center') { // letras arcoíris
  g.font = `${tam}px ${FUENTE}`; const w = g.measureText(s).width; let q = al === 'center' ? x - w / 2 : x; g.textAlign = 'left'; g.lineJoin = 'round';
  const L = [...s].map(c => { const r = [c, q]; q += g.measureText(c).width; return r; }), dy = i => Math.sin(t * 3 + i * .55) * tam * .035;
  g.strokeStyle = '#fff'; g.lineWidth = tam * .27; L.forEach(([c, X], i) => g.strokeText(c, X, y + dy(i))); g.strokeStyle = TINTA; g.lineWidth = tam * .19; L.forEach(([c, X], i) => g.strokeText(c, X, y + dy(i)));
  L.forEach(([c, X], i) => { const k = IRIS[(i + (t * 4 | 0)) % 8], d = g.createLinearGradient(0, y - tam * .75, 0, y); d.addColorStop(0, claro(k, .65)); d.addColorStop(.5, k); d.addColorStop(1, oscuro(k, .25)); g.fillStyle = d; g.fillText(c, X, y + dy(i)); });
}
function sesgo(g, x, y, w, h, s, c) { g.fillStyle = c; g.beginPath(); g.moveTo(x + s, y); g.lineTo(x + w + s, y); g.lineTo(x + w - s, y + h); g.lineTo(x - s, y + h); g.closePath(); g.fill(); }
function zona(x, y, w, h, fn, pasa) { zonas.push({ x, y, w, h, fn, pasa }); }
function tecla(g, s, x, y, col = '#fff') { g.font = `700 15px ${FTX}`; const w = Math.max(28, g.measureText(s).width + 16); caja(g, x, y - 1, w, 30, 7, 'rgba(0,0,0,.55)'); caja(g, x, y - 3, w, 28, 7, '#3a2a66'); caja(g, x + 2, y - 1, w - 4, 22, 5, '#5b459c'); texto(g, s, x + w / 2, y + 16, 15, col, 'center'); return w; }
const _ret = new Map();
function retrato(ch, pal, w, h, e, dy) { // busto recortado, con memoria
  const k = ch.id + pal + w + h + e; let c = _ret.get(k); if (c) return c; c = lienzo(w * 2, h * 2); const g = c.getContext('2d'); g.scale(2, 2); const d = g.createLinearGradient(0, 0, w, h); d.addColorStop(0, claro(ch.col, .15)); d.addColorStop(1, oscuro(ch.col, .7)); g.fillStyle = d; g.fillRect(0, 0, w, h);
  const m = new Muneco(ch, pal); m.t = 1; m.estado = 'presume'; m.e = e; m.x = 0; m.y = 0; m.suelo = true; for (let i = 0; i < 60; i++) m.anima(PASO); m.parp = 2; const [cx, cy] = m.rig.cab; m.x = m.y = 0; g.translate(w * .5 - cx * e, h * .5 - cy * e + (dy || 0)); m.dibuja(g, 0, 0); _ret.set(k, c); return c;
}
// Icono de cada ataque: [tipo de bala, color]
const ICONOS = { tao: [['ki', '#ff8a1f'], ['escama', '#2ff3d0'], ['petalo', '#ff4bd0'], ['ki', '#ff3d5a']], zaira: [['nota', '#ffd91f'], ['onda', '#35f0ff'], ['vinilo', '#ff3fa8'], ['nota', '#b44bff']], osario: [['craneo', '#b44bff'], ['hueso', '#35e0ff'], ['petalo', '#ff8a1f'], ['flama', '#ff3fa0']], nyx: [['aguja', '#22e6ff'], ['misil', '#ff5a2b'], ['aguja', '#b44bff'], ['mina', '#ff5a2b']], selene: [['estrella', '#ffd76b'], ['luna', '#8b6bff'], ['estrella', '#4be04b'], ['luna', '#ffd76b']], gama: [['shuriken', '#c6ff3d'], ['burbuja', '#26d9e8'], ['hoja', '#4be04b'], ['burbuja', '#4b7dff']], prisma: [['cristal', '#ff4bd0'], ['aguja', '#ffffff'], ['petalo', '#ffd91f'], ['orbe', '#4b7dff']] };
function icono(g, ch, i, x, y, k, lado = 0) { const [t, c] = ICONOS[ch.id][i], s = spriteBala(t, c, lado), w = s.lado * k; g.drawImage(s, x - w / 2, y - w / 2, w, w); }

const JUEGO = { t: 0, pant: null, n: 0, ctl: [new Control(), new Control()], cortina: 0 };
function ir(p) { JUEGO.sig = p; JUEGO.cortina = 1; }
function cambia(p) { JUEGO.pant = p; zonas = []; if (p.entra) p.entra(); }

/* ---------- fondo animado de los menús ---------- */
const FM = { esc: 'templo', balas: [], paso(dt) { if (this.balas.length < 46 && Math.random() < .3) this.balas.push({ x: azar(ANCHO), y: -40, vy: azar(50, 150), vx: azar(-20, 20), t: elige(['ki', 'estrella', 'petalo', 'nota', 'burbuja', 'shuriken', 'cristal', 'luna', 'craneo']), c: elige(IRIS), r: azar(TAU), e: azar(.7, 1.3) }); this.balas = this.balas.filter(b => { b.x += b.vx * dt; b.y += b.vy * dt; b.r += dt * 1.4; return b.y < ALTO + 60; }); },
  dibuja(g, esc, osc = .45) { dibujaEscenario(g, esc || this.esc, JUEGO.t); g.fillStyle = `rgba(14,5,38,${osc})`; g.fillRect(0, 0, ANCHO, ALTO); for (const b of this.balas) { const s = spriteBala(b.t, b.c, 0), w = s.lado * b.e, r = b.t === 'ki' || b.t === 'petalo' || b.t === 'cristal' ? 1.57 : GIRAN.has(b.t) && b.t !== 'craneo' ? b.r : 0; g.save(); g.globalAlpha = .8; g.translate(b.x, b.y); g.rotate(r); g.drawImage(s, -w / 2, -w / 2, w, w); g.restore(); } } };

/* ---------- lista de opciones con teclado, mando y ratón ---------- */
class Lista {
  constructor(items) { this.i = 0; this.it = items; }
  mueve(e) { const n = this.it.length, a = this.i; if (e.arr) this.i = (this.i + n - 1) % n; if (e.aba) this.i = (this.i + 1) % n; if (a !== this.i) AUDIO.fx('mover'); const o = this.it[this.i]; if (o.lado && (e.izq || e.der)) { o.lado(e.der ? 1 : -1); AUDIO.fx('mover'); } if (e.ok) this.elige(); }
  elige(d = 1) { const o = this.it[this.i]; AUDIO.fx('ok'); if (o.fn) o.fn(); else if (o.lado) o.lado(d); }
  dibuja(g, x, y, w = 380, h = 56, tam = 34) { this.it.forEach((o, i) => { const q = y + i * h, s = i === this.i, k = s ? 14 : 0; sesgo(g, x + k, q, w, h - 9, 9, s ? '#ffffff' : 'rgba(24,10,56,.82)'); if (s) sesgo(g, x + k + 5, q + 4, w - 10, h - 17, 8, IRIS[(JUEGO.t * 4 | 0) % 8]); const v = o.val ? o.val() : null; letra(g, o.n, x + k + 24, q + h * .5 + tam * .27, tam, '#fff', 'left'); if (v !== null) letra(g, '‹ ' + v + ' ›', x + w - 12 + k, q + h * .5 + tam * .27, tam * .85, s ? '#fff' : '#ffd91f', 'right'); zona(x, q, w, h - 9, () => { this.i = i; this.elige(raton.x > x + w * .5 && raton.x < x + w - 75 ? -1 : 1); }, () => { if (this.i !== i) { this.i = i; AUDIO.fx('mover'); } }); }); }
}

/* ---------- portada ---------- */
class Portada {
  entra() { AUDIO.musica('menu'); FM.esc = elige(['templo', 'azotea', 'velas', 'luna', 'pantano']); }
  constructor() {
    this.l = new Lista([{ n: 'Arcade', fn: () => ir(new Seleccion('arcade')) }, { n: 'Contra la CPU', fn: () => ir(new Seleccion('cpu')) }, ...(TACTIL.soloTacto ? [] : [{ n: 'Dos jugadores', fn: () => ir(new Seleccion('dos')) }]), { n: 'Ver CPU vs. CPU', fn: () => ir(new Seleccion('ver')) }, { n: 'Cómo se juega', fn: () => ir(new Ayuda()) }, { n: 'Opciones', fn: () => ir(new Opciones()) }]);
    this.m = [[GAMA, 1090, 690, 1.45, 'quieto'], [ZAIRA, 660, 665, 1.75, 'a4'], [OSARIO, 960, 680, 1.8, 'presume'], [SELENE, 1175, 665, 1.6, 'a1'], [NYX, 780, 700, 1.75, 'a1'], [TAO, 880, 712, 2.1, 'a2']].map(([c, x, y, e, p], i) => { const m = new Muneco(c); m.x = x; m.y = y; m.e = e; m.estado = p; m.f = x > 1000 ? -1 : 1; m.gesto = p[0] === 'a' ? 'ataque' : 'normal'; return m; });
  }
  paso(dt, e) { FM.paso(dt); this.m.forEach(m => m.anima(dt)); this.l.mueve(e); }
  dibuja(g) {
    FM.dibuja(g, null, .3); const d = g.createLinearGradient(0, 0, 640, 0); d.addColorStop(0, 'rgba(14,5,38,.85)'); d.addColorStop(1, 'rgba(14,5,38,0)'); g.fillStyle = d; g.fillRect(0, 0, 640, ALTO); this.m.forEach(m => m.dibuja(g));
    g.save(); g.translate(60, 150); g.rotate(-.045); IRIS.slice(0, 7).forEach((c, i) => { g.strokeStyle = alfa(c, .85); g.lineWidth = 6; g.beginPath(); g.moveTo(-90, 62 + i * 6); g.quadraticCurveTo(250, 30 + i * 6, 512, -76 + i * 5); g.stroke(); }); // estrella fugaz tras el logo
    g.save(); g.translate(522, -62); g.rotate(JUEGO.t * 1.2); g.lineJoin = 'round'; astro(g, 0, 0, 46, 21, 5); g.strokeStyle = TINTA; g.lineWidth = 12; g.stroke(); g.fillStyle = '#ffd91f'; g.fill(); astro(g, 0, 0, 25, 12, 5); g.fillStyle = '#fff'; g.fill(); g.restore();
    iriza(g, 'SHOOTING', 0, 0, 124, JUEGO.t, 'left'); iriza(g, 'STAR FIGHT', 40, 98, 98, JUEGO.t + 1, 'left'); g.restore(); letra(g, 'Cero puños. Puro proyectil.', 86, 300, 30, '#fff'); this.l.dibuja(g, 80, 338, 370, 56, 34);
    texto(g, TACTIL.activo ? 'Toca una opción' : 'Enter o botón A: elegir', 80, 700, 15, '#d9ccff');
  }
}

/* ---------- opciones y ayuda ---------- */
class Opciones {
  constructor(vuelve) {
    const gira = (k, n, f) => d => { OPC[k] = (OPC[k] + d + n) % n; guardarOpc(); if (f) f(); }, vol = k => d => { OPC[k] = lim(OPC[k] + d, 0, 10); guardarOpc(); AUDIO.volumen(); };
    this.l = new Lista([{ n: 'Cantidad de balas', val: () => NOM_DENS[OPC.densidad], lado: gira('densidad', 4) }, { n: 'Dificultad de la CPU', val: () => NOM_DIF[OPC.dificultad], lado: gira('dificultad', 4) }, { n: 'Rounds para ganar', val: () => OPC.rounds, lado: d => { OPC.rounds = (OPC.rounds - 1 + d + 3) % 3 + 1; guardarOpc(); } }, { n: 'Música', val: () => OPC.musica, lado: vol('musica') }, { n: 'Efectos', val: () => OPC.efectos, lado: vol('efectos') }, ...(TACTIL.soloTacto ? [] : [{ n: 'Controles', fn: () => ir(new Controles(this)) }]), { n: 'Volver', fn: () => ir(new Portada()) }]);
  }
  paso(dt, e) { FM.paso(dt); if (e.atras) { AUDIO.fx('no'); ir(new Portada()); } this.l.mueve(e); }
  dibuja(g) { FM.dibuja(g, null, .6); iriza(g, 'OPCIONES', 640, 150, 92, JUEGO.t); this.l.dibuja(g, 320, 205, 640, 66, 36); }
}
// Tabla para cambiar cada botón: elegir una casilla y apretar la tecla (o el botón del mando) nueva
const ACCIONES = [['izq', 'Izquierda'], ['der', 'Derecha'], ['arr', 'Saltar'], ['aba', 'Agacharse'], ['a1', 'Proyectil 1'], ['a2', 'Proyectil 2'], ['a3', 'Proyectil 3'], ['a4', 'Proyectil 4'], ['dash', 'Dash'], ['super', 'Súper'], ['escudo', 'Escudo']];
const ESQUEMAS = [['solo', 'Un jugador'], ['p1', 'Jugador 1 (de dos)'], ['p2', 'Jugador 2 (de dos)'], ['mando', 'Mando']];
class Controles {
  constructor(vuelve) { this.vuelve = vuelve; this.f = 4; this.c = 0; this.pide = false; this.aviso = ''; }
  sale() { AUDIO.fx('ok'); ir(this.vuelve); }
  fija(c) { return c === 3 && this.f < 4; }
  abre() { if (this.f === 11) { teclasDeFabrica(); AUDIO.fx('ok'); this.aviso = 'Volviste a los controles de fábrica'; } else if (this.f === 12) this.sale(); else if (this.fija(this.c)) AUDIO.fx('no'); else { this.pide = true; this.libre = false; this.aviso = ''; AUDIO.fx('mover'); } }
  captura() {
    const esq = ESQUEMAS[this.c][0], acc = ACCIONES[this.f][0]; let cod;
    if (recien.has('Escape')) { this.pide = false; AUDIO.fx('no'); return; }
    if (esq === 'mando') { const P = mandos(), b = P.flatMap(p => p.buttons.map((q, i) => q.pressed ? i : -1)).filter(i => i >= 0 && i !== 9 && (i < 12 || i > 15)); if (!b.length) { this.libre = true; return; } if (!this.libre) return; cod = b[0]; }
    else { cod = [...recien][0]; if (!cod) return; if (/^(Enter|NumpadEnter|Control|Alt|Meta|F\d)/.test(cod)) { this.aviso = 'Esa tecla está reservada; prueba con otra'; AUDIO.fx('no'); return; } }
    asigna(esq, acc, cod); this.pide = false; this.aviso = ''; AUDIO.fx('ok');
  }
  paso(dt, e) {
    FM.paso(dt); if (this.pide) { this.captura(); return; } if (e.atras) { this.sale(); return; }
    const a = this.f * 9 + this.c; if (e.arr) this.f = (this.f + 12) % 13; if (e.aba) this.f = (this.f + 1) % 13; if (this.f < 11) { if (e.izq) this.c = (this.c + 3) % 4; if (e.der) this.c = (this.c + 1) % 4; } if (a !== this.f * 9 + this.c) AUDIO.fx('mover'); if (e.ok) this.abre();
  }
  dibuja(g) {
    FM.dibuja(g, null, .66); iriza(g, 'CONTROLES', 640, 74, 64, JUEGO.t); caja(g, 60, 92, 1160, 500, 16, 'rgba(24,10,56,.9)'); const W = 232, X = c => 280 + c * W;
    ESQUEMAS.forEach(([, n], c) => texto(g, n, X(c) + W / 2, 122, 17, ['#ffd91f', '#35e6ff', '#ff8aa3', '#8dff9a'][c], 'center'));
    ACCIONES.forEach(([b, n], f) => { const y = 136 + f * 41; letra(g, n, 84, y + 26, 25, '#fff'); ESQUEMAS.forEach(([q], c) => {
      const s = this.f === f && this.c === c, fija = c === 3 && f < 4; if (s) caja(g, X(c) + 4, y - 3, W - 8, 40, 11, this.pide ? '#fff' : IRIS[(JUEGO.t * 4 | 0) % 8]); caja(g, X(c) + 8, y + 1, W - 16, 32, 8, fija ? '#24114a' : '#4a358a'); texto(g, s && this.pide ? (c === 3 ? 'Aprieta un botón…' : 'Aprieta una tecla…') : fija ? 'Palanca o cruceta' : nomTecla(TECLAS[q][b]), X(c) + W / 2, y + 23, 17, fija ? '#a796d6' : '#fff', 'center');
      zona(X(c), y - 3, W, 40, () => { if (this.pide) return; this.f = f; this.c = c; this.abre(); }, () => { if (!this.pide) { this.f = f; this.c = c; } }); }); });
    ['Restaurar', 'Volver'].forEach((n, i) => { const s = this.f === 11 + i, x = 380 + i * 280; caja(g, x, 604, 240, 46, 12, s ? '#fff' : 'rgba(24,10,56,.9)'); if (s) caja(g, x + 4, 608, 232, 38, 9, IRIS[(JUEGO.t * 4 | 0) % 8]); letra(g, n, x + 120, 637, 28, '#fff', 'center'); zona(x, 604, 240, 46, () => { if (this.pide) return; this.f = 11 + i; this.abre(); }, () => { if (!this.pide) this.f = 11 + i; }); });
    texto(g, this.aviso || (this.pide ? 'Esc para cancelar' : 'Flechas para moverte, Enter para cambiar. Si la tecla ya está en uso, se intercambian.'), 640, 688, 17, this.aviso ? '#ffd91f' : '#e3d8ff', 'center');
  }
}
function tablaTeclas(g, x, y, dos) {
  const E = dos ? [TECLAS.p1, TECLAS.p2] : [TECLAS.solo, TECLAS.mando], v = (e, ...b) => b.map(q => nomTecla(e[q])).join('  '), mov = e => e === TECLAS.mando ? 'Palanca' : v(e, 'izq', 'arr', 'aba', 'der');
  const F = [['Moverse', mov(E[0]), mov(E[1])], ...[['Proyectil 1 y 2', 'a1', 'a2'], ['Proyectil 3 y 4', 'a3', 'a4'], ['Dash', 'dash'], ['Súper', 'super'], ['Escudo', 'escudo']].map(([n, ...b]) => [n, v(E[0], ...b), v(E[1], ...b)])];
  caja(g, x, y, 560, 274, 14, 'rgba(24,10,56,.88)'); letra(g, dos ? 'Dos jugadores' : 'Un jugador', x + 22, y + 38, 26, '#ffd91f'); texto(g, dos ? 'Jugador 1' : 'Teclado', x + 232, y + 36, 15, '#35e6ff'); texto(g, dos ? 'Jugador 2' : 'Mando', x + 422, y + 36, 15, '#ff8aa3'); F.forEach((f, i) => { const q = y + 54 + i * 35; texto(g, f[0], x + 22, q + 18, 17); tecla(g, f[1], x + 230, q); tecla(g, f[2], x + 420, q); });
}
class Ayuda {
  toques(g) { [['Mitad izquierda', ['Apoya el dedo y arrástralo para moverte.', 'Hacia arriba saltas y apuntas arriba.', 'Hacia abajo te agachas.']], ['Mitad derecha', ['Los cuatro botones con dibujo son tus poderes:', 'mantenlos apretados para seguir disparando.', 'Además tienes Salto, Dash, Escudo y Súper.']]].forEach(([t, L], i) => { const x = 66 + i * 588; caja(g, x, 112, 560, 274, 14, 'rgba(24,10,56,.88)'); letra(g, t, x + 30, 172, 40, i ? '#ff8aa3' : '#35e6ff'); L.forEach((l, k) => texto(g, l, x + 30, 226 + k * 44, 19)); }); }
  paso(dt, e) { FM.paso(dt); if (e.ok || e.atras) { AUDIO.fx('ok'); ir(new Portada()); } }
  dibuja(g) {
    FM.dibuja(g, null, .62); iriza(g, 'CÓMO SE JUEGA', 640, 84, 66, JUEGO.t); if (TACTIL.activo) this.toques(g); else { tablaTeclas(g, 66, 112, false); tablaTeclas(g, 654, 112, true); }
    const R = [['Solo te daña el núcleo', 'El punto brillante del pecho. Pelo, capa y brazos no cuentan.', '#35e6ff'], ['Roza las balas', 'Pasar cerquita sin que te den llena la barra de súper.', '#ffd91f'], ['El dash atraviesa', 'En ocho direcciones, en suelo o aire. Eres invencible un instante.', '#4be04b'], ['Escudo: 40 de barra', 'Borra todas las balas rivales a tu alrededor.', '#ff8a1f'], ['Apunta con arriba y abajo', 'Mantén el botón para seguir disparando. Hay doble salto.', '#ff4bd0'], ['Los poderes chocan', 'Dispara a las balas rivales para borrarlas. Las grandes aguantan más.', '#b44bff']];
    R.forEach(([a, b, c], i) => { const x = 66 + (i % 2) * 588, y = 404 + (i / 2 | 0) * 82; caja(g, x, y, 560, 72, 12, 'rgba(24,10,56,.88)'); g.fillStyle = c; circ(g, x + 34, y + 36, 15); g.fillStyle = '#fff'; circ(g, x + 34, y + 36, 7); letra(g, a, x + 64, y + 32, 26, '#fff'); texto(g, b, x + 64, y + 56, 15, '#e3d8ff', 'left', 400); });
    letra(g, TACTIL.activo ? 'Toca para volver' : 'Enter para volver', 640, 690, 28, '#fff', 'center'); zona(0, 0, ANCHO, ALTO, () => { AUDIO.fx('ok'); ir(new Portada()); });
  }
}

/* ---------- selección ---------- */
class Seleccion {
  constructor(modo) { this.modo = modo; this.cur = [0, 3]; this.ok = [false, false]; this.act = 0; this.t = 0; this.esc = 0; this.lEsc = Object.keys(ESCENARIOS); this.m = [this.haz(0), this.haz(1)]; this.eligeEsc = false; }
  entra() { AUDIO.musica('menu'); }
  haz(l) { const ch = PERSONAJES[this.cur[l]], mismo = l && this.cur[0] === this.cur[1] ? 1 : 0, m = new Muneco(ch, mismo); m.x = l ? 1080 : 200; m.y = 455; m.f = l ? -1 : 1; m.e = ch.id === 'osario' ? 1.85 : 2; m.estado = 'presume'; m.pal = mismo; return m; }
  cerrado(i) { return PERSONAJES[i].jefe && !OPC.prisma; }
  mueve(l, d) { const n = PERSONAJES.length; do { this.cur[l] = (this.cur[l] + d + n) % n; } while (this.cerrado(this.cur[l])); AUDIO.fx('mover'); this.m[l] = this.haz(l); if (!l && this.modo !== 'arcade') this.m[1] = this.haz(1); }
  confirma(l) { if (this.cerrado(this.cur[l])) { AUDIO.fx('no'); return; } this.ok[l] = true; AUDIO.fx('ok'); const m = this.m[l]; m.estado = 'gana'; m.gesto = 'feliz'; if (this.modo === 'arcade') { this.sigue(); return; } if (this.modo !== 'dos') this.act = 1; if (this.ok[0] && this.ok[1]) { this.eligeEsc = true; this.esc = this.lEsc.indexOf(PERSONAJES[this.cur[1]].escena); } }
  sigue() {
    const a = PERSONAJES[this.cur[0]], b = PERSONAJES[this.cur[1]];
    if (this.modo === 'arcade') { const r = PERSONAJES.filter(p => p !== a && !p.jefe).sort(() => Math.random() - .5); if (!a.jefe) r.push(PRISMA); else r.push(TAO); const run = { ch: a, r, i: 0, cont: 0 }; ir(arcade(run)); return; }
    const c = this.modo === 'ver' ? 2 : null, jug = [{ ch: a, cpu: this.modo === 'ver' ? Math.max(2, OPC.dificultad) : c, pal: 0 }, { ch: b, cpu: this.modo === 'dos' ? null : this.modo === 'ver' ? Math.max(2, OPC.dificultad) : OPC.dificultad, pal: this.cur[0] === this.cur[1] ? 1 : 0 }]; ir(new Versus(jug, this.lEsc[this.esc], { modo: this.modo }));
  }
  paso(dt, e) {
    this.t += dt; FM.paso(dt); this.m.forEach(m => m.anima(dt));
    if (e.atras) { AUDIO.fx('no'); if (this.eligeEsc) { this.eligeEsc = false; this.ok[1] = false; if (this.modo === 'dos') this.ok[0] = false; } else if (this.modo !== 'dos' && this.act === 1) { this.act = 0; this.ok[0] = false; } else if (this.ok[0] || this.ok[1]) this.ok = [false, false]; else { ir(new Portada()); return; } this.m = [this.haz(0), this.haz(1)]; return; }
    if (this.eligeEsc) { const n = this.lEsc.length, d = e.der - e.izq; if (d) { this.esc = (this.esc + d + n) % n; AUDIO.fx('mover'); } if (e.ok) { AUDIO.fx('ok'); this.sigue(); } return; }
    if (this.modo === 'dos') for (let l = 0; l < 2; l++) { const q = e.jug[l]; if (this.ok[l]) continue; if (q.izq) this.mueve(l, -1); if (q.der) this.mueve(l, 1); if (q.ok) this.confirma(l); }
    else { const l = this.act; if (e.izq) this.mueve(l, -1); if (e.der) this.mueve(l, 1); if (e.ok) this.confirma(l); }
  }
  ficha(g, l) {
    const ch = PERSONAJES[this.cur[l]], x = l ? 1250 : 30, al = l ? 'right' : 'left', s = l ? -1 : 1; letra(g, ch.nombre, x, 96, 74, ch.col, al); texto(g, ch.titulo, x, 122, 18, '#fff', al);
    [['Vida', ch.vida / 145], ['Velocidad', (ch.vel - 200) / 160], ['Salto', (ch.salto - 720) / 250]].forEach(([n, v], i) => { const y = 474 + i * 22; texto(g, n, x, y + 12, 14, '#d9ccff', al); const bx = l ? x - 230 : x + 90; caja(g, bx, y + 2, 140, 11, 5, 'rgba(0,0,0,.5)'); caja(g, bx, y + 2, 140 * lim(v, .08, 1), 11, 5, ch.col); });
  }
  dibuja(g) {
    const ver2 = this.modo !== 'arcade'; FM.dibuja(g, this.eligeEsc ? this.lEsc[this.esc] : PERSONAJES[this.cur[this.modo === 'dos' ? 0 : this.act]].escena, .5);
    this.m[0].dibuja(g); if (ver2) { g.globalAlpha = this.act || this.modo === 'dos' ? 1 : .35; this.m[1].dibuja(g); g.globalAlpha = 1; } this.ficha(g, 0); if (ver2 && (this.act || this.modo === 'dos')) this.ficha(g, 1);
    iriza(g, this.eligeEsc ? 'ELIGE EL ESCENARIO' : 'ELIGE TU ESTRELLA', 640, 66, 48, JUEGO.t);
    if (this.eligeEsc) { const n = this.lEsc.length; for (let k = -1; k < 2; k++) { const id = this.lEsc[(this.esc + k + n) % n], w = k ? 200 : 330, h = w * 9 / 16, x = 640 + k * 275 - w / 2, y = 250 - h / 2; g.fillStyle = k ? 'rgba(255,255,255,.4)' : '#fff'; g.fillRect(x - 5, y - 5, w + 10, h + 10); g.drawImage(fondoDe(id), x, y, w, h); zona(x, y, w, h, () => { if (k) { this.esc = (this.esc + k + n) % n; AUDIO.fx('mover'); } else { AUDIO.fx('ok'); this.sigue(); } }); } letra(g, ESCENARIOS[this.lEsc[this.esc]].nombre, 640, 400, 38, '#fff', 'center'); }
    else { // ataques del que está eligiendo
      const l = this.modo === 'dos' ? 0 : this.act, ch = PERSONAJES[this.cur[l]]; if (this.modo !== 'dos') { caja(g, 420, 92, 440, 318, 16, 'rgba(24,10,56,.8)'); [...ch.ataques, ch.super].forEach((a, i) => { const y = 132 + i * 50; if (i < 4) icono(g, ch, i, 462, y, .8); else { g.fillStyle = iris0(JUEGO.t * 8 | 0); astro(g, 462, y, 19, 8, 5); g.fill(); } letra(g, a.n, 500, y + 9, 27, i < 4 ? '#fff' : '#ffd91f'); texto(g, TACTIL.activo ? (i < 4 ? '' : 'súper') : i < 4 ? nomTecla(TECLAS.solo['a' + (i + 1)]) : nomTecla(TECLAS.solo.super) + ' · súper', 838, y + 6, 15, '#cbb8ff', 'right'); }); texto(g, '«' + ch.frase + '»', 640, 394, 15, '#ffe9a8', 'center', 400); if (ver2) letra(g, this.act ? (this.modo === 'ver' ? 'Elige al segundo' : 'Elige a tu rival') : TACTIL.activo ? 'Toca dos veces a tu personaje' : 'Elige a tu personaje', 640, 446, 28, COL_LADO[this.act], 'center'); }
      else { texto(g, `Jugador 1: ${nomTecla(TECLAS.p1.izq)} y ${nomTecla(TECLAS.p1.der)}, luego ${nomTecla(TECLAS.p1.a1)}`, 640, 120, 17, COL_LADO[0], 'center'); texto(g, `Jugador 2: ${nomTecla(TECLAS.p2.izq)} y ${nomTecla(TECLAS.p2.der)}, luego ${nomTecla(TECLAS.p2.a1)} o Enter`, 640, 148, 17, COL_LADO[1], 'center'); for (let q = 0; q < 2; q++) { const c = PERSONAJES[this.cur[q]], X = q ? 660 : 370; caja(g, X, 176, 250, 224, 14, 'rgba(24,10,56,.8)'); c.ataques.forEach((a, i) => { icono(g, c, i, X + 34, 206 + i * 50, .62); texto(g, a.n, X + 62, 212 + i * 50, 15); }); } }
    }
    const n = PERSONAJES.length, w = 128, x0 = 640 - n * (w + 12) / 2 + 6; PERSONAJES.forEach((p, i) => {
      const x = x0 + i * (w + 12), y = 556, ce = this.cerrado(i), a = this.cur[0] === i, b = ver2 && (this.act || this.modo === 'dos') && this.cur[1] === i; const k = a || b ? 8 : 0; g.fillStyle = a && b ? '#fff' : a ? COL_LADO[0] : b ? COL_LADO[1] : 'rgba(255,255,255,.25)'; g.fillRect(x - 5, y - 5 - k, w + 10, 138); if (ce) { g.fillStyle = '#1b0f38'; g.fillRect(x, y - k, w, 128); letra(g, '?', x + w / 2, y + 86 - k, 72, iris0(JUEGO.t * 4 | 0), 'center'); texto(g, 'Gana el Arcade', x + w / 2, y + 116 - k, 13, '#fff', 'center'); } else { g.drawImage(retrato(p, 0, w, 128, 1.5, 6), x, y - k, w, 128); letra(g, p.nombre, x + w / 2, y + 122 - k, 24, '#fff', 'center'); }
      if (a) letra(g, this.modo === 'ver' ? 'CPU 1' : 'J1', x + 4, y + 16 - k, 22, COL_LADO[0]); if (b) letra(g, this.modo === 'dos' ? 'J2' : 'CPU', x + w - 4, y + 16 - k, 22, COL_LADO[1], 'right');
      if (!this.eligeEsc) zona(x, y, w, 128, () => { if (ce) { AUDIO.fx('no'); return; } const l = this.modo === 'dos' ? (this.ok[0] ? 1 : 0) : this.act; if (this.ok[l]) return; if (this.cur[l] !== i) { this.cur[l] = i; this.m[l] = this.haz(l); if (!l && ver2) this.m[1] = this.haz(1); AUDIO.fx('mover'); } else this.confirma(l); });
    });
  }
}
function arcade(run) { const riv = run.r[run.i], ult = run.i === run.r.length - 1, niv = Math.min(4, OPC.dificultad - .7 + run.i * .4 + (ult ? .3 : 0)); return new Versus([{ ch: run.ch, cpu: null, pal: 0 }, { ch: riv, cpu: Math.max(0, niv), pal: 0 }], riv.escena, { modo: 'arcade', run }); }

/* ---------- versus ---------- */
class Versus {
  constructor(jug, esc, extra) { this.a = [jug, esc, extra]; this.t = 0; this.jug = jug; this.esc = esc; this.extra = extra; this.m = jug.map((q, i) => { const m = new Muneco(q.ch, q.pal); m.f = i ? -1 : 1; m.e = 3.1; m.y = 760; m.estado = 'presume'; m.x = i ? 1020 : 260; return m; }); }
  entra() { AUDIO.musica(this.esc); fondoDe(this.esc); AUDIO.fx('gong'); }
  paso(dt, e) {
    this.t += dt; this.m.forEach(m => m.anima(dt));
    if (!this.pend) this.pend = this.jug.flatMap((q, l) => ICONOS[q.ch.id].flatMap(([t, c]) => [c, ...IRIS].map(k => [t, k, l]))); for (let i = 0; i < 2 && this.pend.length; i++) spriteBala(...this.pend.pop()); // balas listas antes de pelear
    if (this.t > .5 && e.ok || this.t > 3) { if (!this.ya) { this.ya = true; ir(new EnPelea(...this.a)); } }
  }
  dibuja(g) {
    const k = 1 - Math.pow(1 - Math.min(1, this.t * 2.4), 3); dibujaEscenario(g, this.esc, JUEGO.t);
    for (const l of [0, 1]) { const ch = this.jug[l].ch, x = (l ? 1 : -1) * (1 - k) * 700; g.save(); g.beginPath(); if (l) { g.moveTo(720 + x, 0); g.lineTo(ANCHO, 0); g.lineTo(ANCHO, ALTO); g.lineTo(560 + x, ALTO); } else { g.moveTo(0, 0); g.lineTo(720 + x, 0); g.lineTo(560 + x, ALTO); g.lineTo(0, ALTO); } g.clip(); const d = g.createLinearGradient(l ? ANCHO : 0, 0, 640, ALTO); d.addColorStop(0, alfa(ch.col, .95)); d.addColorStop(1, alfa(oscuro(ch.col, .75), .95)); g.fillStyle = d; g.fillRect(0, 0, ANCHO, ALTO); g.fillStyle = 'rgba(255,255,255,.09)'; for (let i = 0; i < 16; i++) { const y = (i * 97 + JUEGO.t * 300 * (l ? 1 : -1) % 1500 + 3000) % 1500 - 200; g.save(); g.translate(0, y); g.rotate(-.2); g.fillRect(-100, 0, 1600, 10 + i % 4 * 9); g.restore(); } g.translate(x, 0); this.m[l].dibuja(g); g.restore(); letra(g, ch.nombre, l ? 1240 + x : 40 + x, 640, 110, '#fff', l ? 'right' : 'left'); texto(g, ch.titulo, l ? 1236 + x : 44 + x, 678, 22, '#fff', l ? 'right' : 'left'); }
    g.strokeStyle = '#fff'; g.lineWidth = 9; g.beginPath(); g.moveTo(720, -5); g.lineTo(560, ALTO + 5); g.stroke(); const s = 1 + Math.max(0, .5 - this.t) * 4; g.save(); g.translate(640, 380); g.scale(s, s); iriza(g, 'VS', 0, 40, 170, JUEGO.t); g.restore(); letra(g, ESCENARIOS[this.esc].nombre, 640, 60, 32, '#fff', 'center'); if (this.extra.run) letra(g, this.extra.run.i === this.extra.run.r.length - 1 ? '¡Pelea final!' : `Pelea ${this.extra.run.i + 1} de ${this.extra.run.r.length}`, 640, 100, 28, '#ffd91f', 'center');
  }
}

/* ---------- la pelea en pantalla ---------- */
class EnPelea {
  constructor(jug, esc, extra) { this.a = [jug, esc, extra]; this.J = new Pelea(jug, esc, extra); this.extra = extra; this.pausa = null; this.vistos = 0; }
  entra() { AUDIO.musica(this.a[1]); }
  menuPausa() { this.pausa = new Lista([{ n: 'Seguir', fn: () => { this.pausa = null; } }, ...(TACTIL.soloTacto ? [] : [{ n: 'Cambiar controles', fn: () => ir(new Controles(this)) }]), { n: 'Reiniciar', fn: () => ir(new EnPelea(...this.a)) }, { n: 'Elegir personaje', fn: () => ir(new Seleccion(this.extra.modo)) }, { n: 'Salir al menú', fn: () => ir(new Portada()) }]); }
  paso(dt, e) {
    if (this.pausa) { if (e.atras) { this.pausa = null; return; } this.pausa.mueve(e); return; }
    if (e.pausa && !this.J.acabo) { AUDIO.fx('mover'); this.menuPausa(); return; }
    const P = mandos(), dos = this.extra.modo === 'dos'; let c = [null, null];
    if (dos) { const s = P.length === 1; c = [JUEGO.ctl[0].leer(TECLAS.p1, s ? null : P[0], true), JUEGO.ctl[1].leer(TECLAS.p2, s ? P[0] : P[1])]; } else if (this.extra.modo !== 'ver') c = [JUEGO.ctl[0].leer(TECLAS.solo, P[0], true), null];
    this.J.paso(dt, c); if (this.J.acabo && !this.ya) { this.ya = true; ir(new Resultado(this.J, this.a)); }
  }
  dibuja(g, a) {
    const J = this.J; J.dibuja(g, this.pausa ? 0 : a); this.hud(g, J); this.carteles(g, J); if (J.corte) this.corte(g, J.corte);
    if (this.pausa) { g.fillStyle = 'rgba(12,4,32,.72)'; g.fillRect(0, 0, ANCHO, ALTO); iriza(g, 'PAUSA', 640, 150, 96, JUEGO.t); this.pausa.dibuja(g, 80, 260, 400, 62, 36); if (!TACTIL.activo) tablaTeclas(g, 620, 250, this.extra.modo === 'dos'); }
  }
  hud(g, J) {
    J.pj.forEach((p, l) => {
      const c = COL_LADO[l]; g.save(); if (l) { g.translate(ANCHO, 0); g.scale(-1, 1); }
      sesgo(g, 104, 22, 452, 34, -8, '#fff'); sesgo(g, 107, 25, 446, 28, -7, '#1b0b36'); const W = 446, q = lim(p.hpV / p.ch.vida, 0, 1), r = p.hp / p.ch.vida;
      if (q > 0) sesgo(g, 107 + W * (1 - q), 25, W * q, 28, -7, '#ffffff'); if (r > 0) { sesgo(g, 107 + W * (1 - r), 25, W * r, 28, -7, r < .28 ? (J.n % 20 < 10 ? '#ff3d5a' : '#ff8a1f') : c); sesgo(g, 107 + W * (1 - r) - 1, 27, W * r, 9, -2, 'rgba(255,255,255,.42)'); }
      sesgo(g, 104, 64, 292, 17, -4, '#fff'); sesgo(g, 106, 66, 288, 13, -3, '#1b0b36'); if (p.med > 1) { const w = 288 * p.med / 100; if (p.med >= 100) for (let i = 0; i < 12; i++) sesgo(g, 106 + i * 24, 66, 24, 13, -3, iris0(i + (JUEGO.t * 12 | 0))); else sesgo(g, 106, 66, w, 13, -3, p.med >= COSTO_ESCUDO ? '#ffd91f' : '#a18cff'); } g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(106 + 288 * .4, 66, 2, 13);
      g.beginPath(); g.moveTo(18, 14); g.lineTo(98, 14); g.lineTo(90, 96); g.lineTo(10, 96); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.save(); g.beginPath(); g.moveTo(22, 18); g.lineTo(94, 18); g.lineTo(86, 92); g.lineTo(14, 92); g.closePath(); g.clip(); g.drawImage(retrato(p.ch, p.m.c === p.ch.pal[1] ? 1 : 0, 84, 84, 1.35, 2), 12, 14, 84, 84); g.restore();
      for (let i = 0; i < J.meta; i++) { g.fillStyle = TINTA; circ(g, 540 - i * 27, 73, 11); g.fillStyle = i < p.gano ? '#ffd91f' : '#4a3a70'; circ(g, 540 - i * 27, 73, 8); } g.restore();
      const x = l ? ANCHO - 104 : 104, al = l ? 'right' : 'left', nom = p.ch.nombre + (J.cpu[l] ? '  CPU' : this.extra.modo === 'dos' ? '  J' + (l + 1) : ''); letra(g, nom, x, 108, 27, '#fff', al);
      if (p.combo > 1) { letra(g, p.combo + ' golpes', l ? ANCHO - 30 : 30, 172, 44, c, al); } if (p.rocesN > 4) letra(g, 'Roce ×' + p.rocesN, l ? ANCHO - 30 : 30, 208, 25, '#fff', al);
      if (J.cpu[l] || TACTIL.activo) return; // recargas: solo para humanos
      const T = TECLAS[this.extra.modo === 'dos' ? (l ? 'p2' : 'p1') : 'solo'], K = ['a1', 'a2', 'a3', 'a4', 'super', 'escudo'].map(b => corto(T[b])); const x0 = l ? ANCHO - 6 * 60 - 14 : 20;
      for (let i = 0; i < 6; i++) { const X = x0 + i * 60, Y = 656, listo = i < 4 ? p.cds[i] <= 0 : i === 4 ? p.med >= 100 : p.med >= COSTO_ESCUDO; caja(g, X, Y, 54, 54, 12, listo ? '#fff' : 'rgba(255,255,255,.3)'); caja(g, X + 3, Y + 3, 48, 48, 10, '#24114a'); g.globalAlpha = listo ? 1 : .4; if (i < 4) icono(g, p.ch, i, X + 27, Y + 25, .62, l); else if (i === 4) { g.fillStyle = listo ? iris0(JUEGO.t * 10 | 0) : '#a18cff'; astro(g, X + 27, Y + 25, 17, 7, 5); g.fill(); } else { g.strokeStyle = listo ? '#35e6ff' : '#a18cff'; g.lineWidth = 5; g.beginPath(); g.arc(X + 27, Y + 25, 13, 0, TAU); g.stroke(); } g.globalAlpha = 1; if (i < 4 && p.cds[i] > 0) { const q = p.cds[i] / p.ch.ataques[i].cd; g.fillStyle = 'rgba(12,4,32,.7)'; g.fillRect(X + 3, Y + 3, 48, 48 * q); } if (!hayMando) letra(g, K[i], X + 49, Y + 51, K[i].length > 1 ? 16 : 19, '#fff', 'right'); }
    });
    letra(g, String(Math.ceil(J.reloj)), 640, 74, 62, J.reloj < 11 ? '#ff3d5a' : J.dilu ? '#ffd91f' : '#fff', 'center');
  }
  carteles(g, J) {
    const t = J.tF, golpe = (s, T, tam, y = 360) => { const k = 1 + Math.max(0, .22 - T) * 7; g.save(); g.globalAlpha = Math.min(1, T * 9); g.translate(640, y); g.scale(k, k); iriza(g, s, 0, 0, tam, JUEGO.t); g.restore(); };
    if (J.fase === 'intro') { if (t < 1.2) golpe(J.pj[0].gano === J.meta - 1 && J.pj[1].gano === J.meta - 1 && J.meta > 1 ? 'ROUND FINAL' : 'ROUND ' + J.round, t, 130); else golpe('¡DISPAREN!', t - 1.2, 150); }
    else if (J.fase === 'pelea' && J.tDilu > 0) golpe('¡LLUVIA DE ESTRELLAS!', 2 - J.tDilu, 74, 230);
    else if (J.fase === 'ko' && t > .08) golpe(!J.ganador ? 'EMPATE' : J.porTiempo ? 'TIEMPO' : J.ganador.hp >= J.ganador.ch.vida ? 'PERFECTO' : 'K. O.', t, 200, 400);
    else if (J.fase === 'fin' && J.ganador) golpe('GANA ' + J.ganador.ch.nombre, t, 110, 300);
  }
  corte(g, c) { // presentación del súper
    const t = c.t, k = t < .16 ? t / .16 : t > .8 ? Math.max(0, 1 - (t - .8) / .15) : 1, l = c.j.lado, ch = c.j.ch, h = 270 * k, y = 360 - h / 2; g.save(); g.beginPath(); g.moveTo(0, y + 34 * k); g.lineTo(ANCHO, y - 34 * k); g.lineTo(ANCHO, y + h - 34 * k); g.lineTo(0, y + h + 34 * k); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.clip(); const d = g.createLinearGradient(0, 0, ANCHO, 0); IRIS.forEach((q, i) => d.addColorStop(((i / 8 + JUEGO.t * .5) % 1), oscuro(q, .35))); g.fillStyle = d; g.fillRect(0, y - 24, ANCHO, h + 48); g.fillStyle = 'rgba(255,255,255,.3)'; for (let i = 0; i < 26; i++) { const x = (i * 171 + JUEGO.t * 2600 * (l ? -1 : 1)) % 1900; g.fillRect((x + 1900) % 1900 - 400, 210 + i * 47 % 300, 300, 3 + i % 4); }
    if (!c.m) { c.m = new Muneco(ch, c.j.m.c === ch.pal[1] ? 1 : 0); c.m.e = 4.6; c.m.f = l ? -1 : 1; c.m.estado = 'presume'; c.m.gesto = 'ataque'; c.m.x = c.m.y = 0; for (let i = 0; i < 40; i++) c.m.anima(PASO); c.m.parp = 2; } const m = c.m, x = (l ? 930 : 350) + (l ? -1 : 1) * t * 40; m.x = x; m.y = 0; const Y = 375 - m.rig.cab[1] * m.e; for (const q in m.cad) if (m.cad[q] && !c.fijo) for (const p of m.cad[q]) p.x += x; c.fijo = true; g.save(); g.translate(0, Y); m.x = x; m.dibuja(g, x, 0); g.restore(); g.restore(); if (k > .8) letra(g, ch.super.n, l ? 500 : 790, 385, 72, '#fff', 'center');
  }
}

/* ---------- resultado ---------- */
class Resultado {
  constructor(J, a) {
    this.J = J; this.a = a; this.x = a[2]; const W = J.campeon, humano = !J.cpu[W.lado]; this.gana = humano; this.m = new Muneco(W.ch, W.m.c === W.ch.pal[1] ? 1 : 0); this.m.e = 3; this.m.x = 330; this.m.y = 690; this.m.estado = 'gana'; this.m.gesto = 'feliz'; const r = this.x.run; this.final = r && humano && r.i === r.r.length - 1; if (this.final && !OPC.prisma) { this.nuevo = true; OPC.prisma = true; guardarOpc(); }
    const it = []; if (r) { if (this.final) it.push({ n: 'Volver al menú', fn: () => ir(new Portada()) }); else if (humano) it.push({ n: 'Siguiente pelea', fn: () => { r.i++; ir(arcade(r)); } }); else it.push({ n: 'Continuar', fn: () => { r.cont++; ir(arcade(r)); } }); } else it.push({ n: 'Revancha', fn: () => ir(new EnPelea(...a)) }); if (!this.final) { it.push({ n: 'Elegir personaje', fn: () => ir(new Seleccion(this.x.modo)) }); it.push({ n: 'Salir al menú', fn: () => ir(new Portada()) }); } this.l = new Lista(it);
  }
  entra() { AUDIO.musica('menu'); }
  paso(dt, e) { FM.paso(dt); this.m.anima(dt); this.l.mueve(e); }
  dibuja(g) {
    const W = this.J.campeon, ch = W.ch; FM.dibuja(g, this.a[1], .5); halo(g, 330, 400, 420, ch.col, .5); this.m.dibuja(g); if (this.final) { iriza(g, '¡ERES LA ESTRELLA!', 840, 130, 64, JUEGO.t); letra(g, this.nuevo ? 'Desbloqueaste a PRISMA' : 'El cielo quedó en calma… por ahora', 840, 184, 34, '#fff', 'center'); } else { iriza(g, 'GANA ' + ch.nombre, 870, 140, 90, JUEGO.t); }
    texto(g, '«' + ch.frase + '»', 870, 228, 19, '#ffe9a8', 'center'); caja(g, 620, 254, 500, 154, 14, 'rgba(24,10,56,.85)'); const [p, q] = this.J.pj; [['', p.ch.nombre, q.ch.nombre], ['Golpes acertados', p.stats.golpes, q.stats.golpes], ['Balas rozadas', p.stats.roces, q.stats.roces], ['Ataques lanzados', p.stats.tiros, q.stats.tiros]].forEach((f, i) => { const y = 286 + i * 33; texto(g, f[0], 644, y, 17, '#d9ccff'); letra(g, String(f[1]), 910, y + 3, 25, COL_LADO[0], 'center'); letra(g, String(f[2]), 1040, y + 3, 25, COL_LADO[1], 'center'); }); this.l.dibuja(g, 680, 446, 380, 62, 36);
  }
}

/* ---------- bucle ---------- */
function entradaMenu() {
  const e = leeMenu(), k = (...t) => t.some(x => recien.has(x)) ? 1 : 0, P = mandos(); e.jug = [{ izq: k(TECLAS.p1.izq), der: k(TECLAS.p1.der), ok: k(TECLAS.p1.a1) }, { izq: k(TECLAS.p2.izq), der: k(TECLAS.p2.der), ok: k(TECLAS.p2.a1, 'Enter', 'NumpadEnter') }];
  P.slice(0, 2).forEach((p, i) => { const m = leeMando(p), a = entradaMenu.a[i] || {}, q = e.jug[P.length === 1 ? 1 : i]; for (const [x, y] of [['izq', 'izq'], ['der', 'der'], ['ok', 'ok']]) if (m[x] && !a[x]) q[y] = 1; entradaMenu.a[i] = m; }); return e;
}
entradaMenu.a = [];
function tick() {
  JUEGO.t += PASO; JUEGO.n++; const e = entradaMenu();
  if (JUEGO.cortina > 0) { JUEGO.cortina -= PASO * 3.6; if (JUEGO.sig && JUEGO.cortina <= .5) { cambia(JUEGO.sig); JUEGO.sig = null; } }
  if (JUEGO.sig) { recien.clear(); raton.click = raton.mueve = false; return; }
  if (raton.mueve || raton.click) for (let i = zonas.length - 1; i >= 0; i--) { const z = zonas[i]; if (raton.x >= z.x && raton.x <= z.x + z.w && raton.y >= z.y && raton.y <= z.y + z.h) { if (raton.click) z.fn(); else if (z.pasa) z.pasa(); break; } } raton.click = raton.mueve = false;
  if (!JUEGO.sig) JUEGO.pant.paso(PASO, e); recien.clear();
}
function pinta1(a) { TACTIL.cuadro(JUEGO.pant); G.setTransform(ESCP, 0, 0, ESCP, 0, 0); G.globalAlpha = 1; zonas = []; JUEGO.pant.dibuja(G, a); const c = JUEGO.cortina; if (c > 0) { const k = c > .5 ? (1 - c) * 2 : c * 2; IRIS.forEach((q, i) => { G.fillStyle = q; const h = ALTO / 8; const w = ANCHO * lim(k * 1.7 - i * .09, 0, 1); G.fillRect(c > .5 ? 0 : ANCHO - w, i * h, w, h + 1); }); } }
let antes = 0, acum = 0, lentos = 0;
// Si el equipo no llega a 60 cuadros por segundo en plena pelea, baja la resolución del lienzo de a poco
function vigila(ms) { if (ms > 200 || CALIDAD <= .5 || !(JUEGO.pant instanceof EnPelea)) return; lentos = Math.max(0, lentos + (ms > 20 ? 1 : -1)); if (lentos > 70) { lentos = 0; CALIDAD = Math.max(.5, CALIDAD - .15); ajusta(); } }
function cuadro(t) { requestAnimationFrame(cuadro); vigila(t - antes); acum += Math.min(.1, (t - antes) / 1000 || 0); antes = t; let n = 0; while (acum >= PASO && n < 5) { tick(); acum -= PASO; n++; } if (n === 5) acum = 0; pinta1(acum / PASO); }
document.addEventListener('visibilitychange', () => { const p = JUEGO.pant; if (document.hidden && p instanceof EnPelea && !p.pausa && !p.J.acabo) p.menuPausa(); });
cambia(new Portada());
(document.fonts ? Promise.race([document.fonts.load('40px Bangers'), new Promise(r => setTimeout(r, 1500))]).catch(() => {}) : Promise.resolve()).then(() => { if (!window.SIN_BUCLE) requestAnimationFrame(cuadro); });

/* Shooting Star Fight — utilidades, entrada (teclado y mandos) y opciones guardadas. */
'use strict';
const ANCHO = 1280, ALTO = 720, PISO = 636, PASO = 1 / 60;
const TAU = Math.PI * 2;
const lim = (v, a, b) => v < a ? a : v > b ? b : v;
const mez = (a, b, t) => a + (b - a) * t;
const azar = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const elige = a => a[Math.random() * a.length | 0];
const difAng = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
// Azar con semilla: los escenarios salen siempre iguales
function semilla(s) { return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

/* ---------- color ---------- */
const _hex = new Map();
function rgb(h) {
  let c = _hex.get(h);
  if (!c) { const n = parseInt(h.slice(1), 16); c = [n >> 16 & 255, n >> 8 & 255, n & 255]; _hex.set(h, c); }
  return c;
}
const _mz = new Map();
function mezcla(a, b, t) {
  const k = a + b + t; let r = _mz.get(k);
  if (!r) {
    const x = rgb(a), y = rgb(b);
    r = '#' + [0, 1, 2].map(i => Math.round(mez(x[i], y[i], t)).toString(16).padStart(2, '0')).join('');
    if (_mz.size > 4000) _mz.clear();
    _mz.set(k, r);
  }
  return r;
}
const oscuro = (c, t) => mezcla(c, '#1a0833', t);
const claro = (c, t) => mezcla(c, '#ffffff', t);
const alfa = (h, a) => { const c = rgb(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
const IRIS = ['#ff3d5a', '#ff8a1f', '#ffd91f', '#4be04b', '#26d9e8', '#4b7dff', '#b44bff', '#ff4bd0'];

function lienzo(w, h) { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }

/* ---------- opciones ---------- */
const OPC = { densidad: 1, dificultad: 1, musica: 7, efectos: 8, rounds: 2, prisma: false };
try { Object.assign(OPC, JSON.parse(localStorage.getItem('diluvio') || '{}')); } catch (e) { /* sin almacenamiento */ }
function guardarOpc() { try { localStorage.setItem('diluvio', JSON.stringify(OPC)); } catch (e) { /* igual se juega */ } }

/* ---------- entrada ---------- */
const BOTONES = ['izq', 'der', 'arr', 'aba', 'a1', 'a2', 'a3', 'a4', 'dash', 'super', 'escudo'];
// Teclas de fábrica, una por acción. Se cambian en Opciones > Controles y quedan guardadas en OPC.teclas
const arma = l => Object.fromEntries(BOTONES.map((b, i) => [b, l[i]]));
const FABRICA = {
  solo: arma(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyA', 'KeyS', 'KeyZ', 'KeyX', 'KeyD', 'KeyC', 'Space']),
  p1: arma(['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyF', 'KeyG', 'KeyV', 'KeyB', 'KeyC', 'KeyT', 'KeyR']),
  p2: arma(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyU', 'KeyI', 'KeyJ', 'KeyK', 'KeyL', 'KeyO', 'KeyP']),
  mando: { a1: 2, a2: 3, a3: 0, a4: 1, dash: 5, super: 7, escudo: 4 },
};
const TECLAS = {};
for (const e in FABRICA) TECLAS[e] = { ...FABRICA[e], ...((OPC.teclas || {})[e] || {}) };
function guardarTeclas() { OPC.teclas = TECLAS; guardarOpc(); }
function teclasDeFabrica() { for (const e in FABRICA) Object.assign(TECLAS[e], FABRICA[e]); guardarTeclas(); }
// Asigna una tecla; si otra acción ya la usaba (también la del otro jugador), se intercambian
function asigna(esq, accion, cod) {
  const vieja = TECLAS[esq][accion];
  for (const e of esq === 'p1' || esq === 'p2' ? ['p1', 'p2'] : [esq]) for (const b in TECLAS[e]) if (TECLAS[e][b] === cod) TECLAS[e][b] = vieja;
  TECLAS[esq][accion] = cod; guardarTeclas();
}
const NOM_TECLA = { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Space: 'Espacio', ShiftLeft: 'Shift izq.', ShiftRight: 'Shift der.', Tab: 'Tab', CapsLock: 'Bloq Mayús', Backspace: 'Borrar', Semicolon: 'Ñ', Comma: ',', Period: '.', Slash: '-', Minus: "'", Equal: '¿', Quote: '´', BracketLeft: '`', BracketRight: '+', Backslash: 'Ç', Backquote: 'º', IntlBackslash: '<' };
const NOM_MANDO = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Select', 'Start', 'L3', 'R3'];
const nomTecla = c => typeof c === 'number' ? NOM_MANDO[c] || 'Botón ' + c : NOM_TECLA[c] || c.replace(/^Key|^Digit/, '').replace('Numpad', 'Num ');
const corto = c => ({ Space: 'Esp', ShiftLeft: 'Shi', ShiftRight: 'Shi' })[c] || nomTecla(c).replace('Num ', 'N').slice(0, 4);
const abajo = new Set(), recien = new Set();
let hayMando = false;
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (!/^F\d+$/.test(e.code)) e.preventDefault();
  if (!e.repeat) { abajo.add(e.code); recien.add(e.code); }
  AUDIO.despertar();
});
addEventListener('keyup', e => abajo.delete(e.code));
addEventListener('blur', () => { abajo.clear(); });

function mandos() {
  const l = navigator.getGamepads ? [...navigator.getGamepads()].filter(p => p && p.connected && p.buttons.length >= 10) : [];
  hayMando = l.length > 0;
  return l;
}
function leeMando(p) {
  const b = i => !!(p.buttons[i] && p.buttons[i].pressed), x = p.axes[0] || 0, y = p.axes[1] || 0;
  return {
    izq: x < -.4 || b(14), der: x > .4 || b(15), arr: b(12) || y < -.6, aba: y > .5 || b(13),
    ...Object.fromEntries(Object.entries(TECLAS.mando).map(([k, i]) => [k, b(i)])),
    ok: b(0), no: b(1), inicio: b(9),
  };
}
function controlVacio() { const c = {}; for (const b of BOTONES) { c[b] = false; c[b + '_'] = false; } return c; }
// Cada jugador tiene un Control: `x` = apretado, `x_` = recién apretado en este paso
class Control {
  constructor() { this.c = controlVacio(); this.antes = {}; }
  leer(mapa, mando, tactil) {
    const m = mando ? leeMando(mando) : null;
    for (const b of BOTONES) {
      let v = !!(m && m[b]), nuevo = false;
      if (mapa) { if (abajo.has(mapa[b])) v = true; if (recien.has(mapa[b])) v = nuevo = true; }
      if (tactil) { if (abajo.has('T:' + b)) v = true; if (recien.has('T:' + b)) v = nuevo = true; }
      this.c[b] = v; this.c[b + '_'] = nuevo || (v && !this.antes[b]); this.antes[b] = v;
    }
    return this.c;
  }
}
// Menús: junta todos los teclados y mandos. 0 = primer mando/teclado izquierdo, 1 = segundo
const _menuAntes = {};
function leeMenu() {
  const r = { izq: 0, der: 0, arr: 0, aba: 0, ok: 0, atras: 0, pausa: 0, click: null };
  const k = (...t) => t.some(x => recien.has(x));
  if (k('KeyA', 'ArrowLeft')) r.izq = 1; if (k('KeyD', 'ArrowRight')) r.der = 1;
  if (k('KeyW', 'ArrowUp')) r.arr = 1; if (k('KeyS', 'ArrowDown')) r.aba = 1;
  if (k('Enter', 'NumpadEnter', 'Space', 'KeyZ')) r.ok = 1;
  if (k('Escape', 'Backspace')) r.atras = 1;
  if (k('Escape', 'Enter')) r.pausa = 1;
  mandos().forEach((p, i) => {
    const m = leeMando(p), a = _menuAntes[i] || {}, n = x => m[x] && !a[x];
    if (n('izq')) r.izq = 1; if (n('der')) r.der = 1; if (n('arr')) r.arr = 1; if (n('aba')) r.aba = 1;
    if (n('ok') || n('inicio')) r.ok = 1; if (n('no')) r.atras = 1; if (n('inicio')) r.pausa = 1;
    _menuAntes[i] = m;
  });
  return r;
}

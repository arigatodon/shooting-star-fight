/* Controles táctiles: palanca flotante a la izquierda y botones a la derecha, por encima del lienzo.
 * Cada acción entra como una tecla virtual 'T:accion' en `abajo` y `recien` (ver Control.leer en nucleo.js). */
'use strict';
const TACTIL = (() => {
  const soloTacto = matchMedia('(pointer:coarse)').matches && !matchMedia('(any-hover:hover)').matches;
  const capa = document.getElementById('tactil'), pal = document.getElementById('palanca'), bola = pal.firstElementChild, atras = document.getElementById('atras'), llena = document.getElementById('llena'), gira = document.getElementById('gira');
  // [acción, columna desde la derecha, fila desde abajo, letrero]
  const DEF = [['arr', 0, 0, 'Salto'], ['a4', 1, 0], ['a3', 2, 0], ['dash', 0, 1, 'Dash'], ['a2', 1, 1], ['a1', 2, 1], ['escudo', 0, 2, 'Escudo'], ['super', 1, 2, 'Súper'], ['pausa', 0, 9, 'II']];
  const bot = DEF.map(([a, c, f, n]) => { const e = document.createElement('div'); e.className = 'b ' + a; e.style.setProperty('--c', c); e.style.setProperty('--f', f); if (n) e.textContent = n; else e.append(lienzo(120, 120)); capa.append(e); return { a, e, q: -1, ch: null }; });
  const dedos = new Map(); let activo = soloTacto, antes = new Set(), estado = '';
  function aplica() {
    const ya = new Set(); let palanca = null;
    for (const d of dedos.values()) { if (d.pal) { palanca = d; const x = d.dx, y = d.dy, l = Math.hypot(x, y); if (l > .28) { if (x < -.36) ya.add('izq'); if (x > .36) ya.add('der'); if (y < -.58) ya.add('arr'); if (y > .58) ya.add('aba'); } } else if (d.b) ya.add(d.b.a); }
    for (const a of ya) if (!antes.has(a)) { if (a === 'pausa') recien.add('Escape'); else { recien.add('T:' + a); abajo.add('T:' + a); } }
    for (const a of antes) if (!ya.has(a)) abajo.delete('T:' + a);
    antes = ya; for (const b of bot) b.e.classList.toggle('on', ya.has(b.a) && [...dedos.values()].some(d => d.b === b));
    pal.classList.toggle('on', !!palanca); if (palanca) { pal.style.left = palanca.x0 + 'px'; pal.style.top = palanca.y0 + 'px'; bola.style.transform = `translate(${palanca.dx * 100}%,${palanca.dy * 100}%)`; } else { pal.style.left = pal.style.top = ''; bola.style.transform = ''; }
  }
  function cercano(x, y) { let m = null, md = 1e9; for (const b of bot) { const r = b.e.getBoundingClientRect(); if (!r.width) continue; const d = Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2) / (r.width / 2); if (d < md && d < 1.35) { md = d; m = b; } } return m; }
  capa.addEventListener('pointerdown', e => {
    e.preventDefault(); AUDIO.despertar(); activo = true; const b = cercano(e.clientX, e.clientY);
    if (b) dedos.set(e.pointerId, { b }); else if (e.clientX < innerWidth * .5 && ![...dedos.values()].some(d => d.pal)) dedos.set(e.pointerId, { pal: true, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0 }); else dedos.set(e.pointerId, { b: null }); aplica();
  });
  capa.addEventListener('pointermove', e => {
    const d = dedos.get(e.pointerId); if (!d) return;
    if (d.pal) { const R = pal.offsetWidth * .36; let x = e.clientX - d.x0, y = e.clientY - d.y0; const l = Math.hypot(x, y); if (l > R) { d.x0 += x * (1 - R / l); d.y0 += y * (1 - R / l); x *= R / l; y *= R / l; } d.dx = x / R; d.dy = y / R; }
    else { const b = cercano(e.clientX, e.clientY); if (b && b.a !== 'pausa') d.b = b; } aplica();
  });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (dedos.delete(e.pointerId)) aplica(); });
  const suelta = () => { dedos.clear(); aplica(); }; addEventListener('blur', suelta);
  for (const n of ['contextmenu', 'selectstart', 'gesturestart']) document.addEventListener(n, e => e.preventDefault());
  document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  addEventListener('pointerdown', e => { if (e.pointerType === 'touch') activo = true; }, true);
  addEventListener('keydown', () => { if (!soloTacto) activo = false; });
  atras.addEventListener('click', () => { AUDIO.despertar(); recien.add('Escape'); });
  llena.addEventListener('click', async () => { AUDIO.despertar(); try { if (document.fullscreenElement) await document.exitFullscreen(); else { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } } catch (e) { /* el navegador no lo permite */ } });
  // Una vez por cuadro: qué se muestra y cuánto falta en cada recarga
  function cuadro(pant) {
    const pelea = pant instanceof EnPelea && !pant.pausa && !pant.J.acabo, ver = pelea && pant.extra.modo === 'ver', s = !activo ? '' : pelea ? (ver ? 'ver' : 'pelea') : pant instanceof Portada ? 'menu' : pant instanceof Resultado || pant instanceof Versus ? 'quieto' : 'dentro';
    if (s !== estado) { estado = s; document.body.dataset.tactil = s; suelta(); }
    if (s !== 'pelea') return; const p = pant.J.pj[0];
    for (const b of bot) {
      const i = /^a\d/.test(b.a) ? +b.a[1] - 1 : -1; if (i >= 0 && b.ch !== p.ch) { b.ch = p.ch; const g = b.e.firstChild.getContext('2d'); g.clearRect(0, 0, 120, 120); icono(g, p.ch, i, 60, 60, 1.5); }
      const q = i >= 0 ? p.cds[i] / p.ch.ataques[i].cd : b.a === 'super' ? 1 - p.med / 100 : b.a === 'escudo' ? Math.max(0, 1 - p.med / COSTO_ESCUDO) : b.a === 'dash' ? p.dashCD / .62 : 0, z = Math.ceil(lim(q, 0, 1) * 24) / 24;
      if (z !== b.q) { b.q = z; b.e.style.setProperty('--q', z * 360 + 'deg'); b.e.classList.toggle('no', z > 0); b.e.classList.toggle('lista', b.a === 'super' && z === 0); }
    }
  }
  if (!document.documentElement.requestFullscreen) llena.remove();
  return { cuadro, soloTacto, get activo() { return activo; } };
})();

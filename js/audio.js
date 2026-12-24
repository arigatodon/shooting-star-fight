/* Sonido: todo sintetizado con WebAudio (efectos y música por escenario). */
'use strict';
const AUDIO = (() => {
  let cx = null, gM, gE, ruido, paso = 0, prox = 0, tema = null, reloj = null, ultimo = {};
  const nota = n => 440 * Math.pow(2, (n - 69) / 12);
  // raíz MIDI, escala, tempo, progresión (grados en semitonos) y motivo de la melodía (índices de escala, -1 = silencio)
  const TEMAS = {
    menu:   { r: 45, bpm: 118, e: [0, 3, 5, 7, 10], pr: [0, -4, -2, 3], m: [4, -1, 3, 4, -1, 2, -1, 0, 2, -1, 3, -1, 1, -1, 2, -1], o: 'triangle' },
    templo: { r: 45, bpm: 138, e: [0, 1, 5, 7, 8], pr: [0, 0, -4, 1], m: [0, -1, 2, 3, -1, 4, 3, -1, 2, -1, 3, 2, 1, -1, 0, -1], o: 'square' },
    azotea: { r: 41, bpm: 128, e: [0, 3, 5, 6, 7, 10], pr: [0, 3, 5, -2], m: [4, 4, -1, 5, -1, 4, 2, -1, 0, -1, 2, -1, 4, 3, 2, -1], o: 'sawtooth' },
    velas:  { r: 40, bpm: 146, e: [0, 1, 4, 5, 7, 8, 10], pr: [0, 1, 0, -2], m: [4, -1, 5, 4, 3, -1, 2, -1, 1, 2, 3, -1, 2, 1, 0, -1], o: 'square' },
    orbita: { r: 43, bpm: 134, e: [0, 2, 3, 7, 8], pr: [0, -4, 3, -2], m: [0, 2, 4, 2, 3, 2, 4, 2, 0, 2, 4, 2, 3, 4, 3, 2], o: 'sawtooth' },
    luna:   { r: 44, bpm: 124, e: [0, 2, 3, 5, 7, 8, 11], pr: [0, 5, -4, -1], m: [4, -1, -1, 2, 6, -1, 4, -1, 5, -1, 4, 3, 2, -1, 1, -1], o: 'triangle' },
    pantano:{ r: 43, bpm: 126, e: [0, 2, 4, 7, 9], pr: [0, 5, -3, -5], m: [0, -1, 0, 2, -1, 3, -1, 2, 4, -1, 3, -1, 2, 0, -1, -1], o: 'square' },
    prisma: { r: 38, bpm: 164, e: [0, 2, 3, 5, 7, 8, 10], pr: [0, -4, -2, 1], m: [7, 4, 2, 4, 6, 4, 2, 4, 5, 4, 2, 4, 6, 5, 4, 2], o: 'sawtooth' },
  };
  function despertar() {
    if (cx) { if (cx.state === 'suspended') cx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    try {
      cx = new C();
      const comp = cx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 6; comp.connect(cx.destination);
      gM = cx.createGain(); gE = cx.createGain(); gM.connect(comp); gE.connect(comp);
      ruido = cx.createBuffer(1, cx.sampleRate, cx.sampleRate);
      const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      volumen(); prox = cx.currentTime + .05; reloj = setInterval(secuencia, 40);
    } catch (e) { cx = null; }
  }
  function volumen() { if (cx) { gM.gain.value = OPC.musica / 10 * .5; gE.gain.value = OPC.efectos / 10 * .7; } }
  function tono(sal, t, f, dur, tipo, vol, f2, q) {
    const o = cx.createOscillator(), g = cx.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    let s = o;
    if (q) { const fl = cx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(q, t); fl.frequency.exponentialRampToValueAtTime(Math.max(90, q * .25), t + dur); o.connect(fl); s = fl; }
    s.connect(g); g.connect(sal); o.start(t); o.stop(t + dur + .02);
  }
  function soplo(sal, t, dur, vol, f, tipo = 'highpass', f2) {
    const s = cx.createBufferSource(), g = cx.createGain(), fl = cx.createBiquadFilter();
    s.buffer = ruido; fl.type = tipo; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    s.connect(fl); fl.connect(g); g.connect(sal); s.start(t, Math.random() * .4); s.stop(t + dur + .02);
  }
  function secuencia() {
    if (!cx || cx.state !== 'running') return;
    if (prox < cx.currentTime - .3) prox = cx.currentTime + .03; // pestaña dormida: no recuperar notas atrasadas
    while (prox < cx.currentTime + .14) {
      const T = tema && TEMAS[tema];
      if (T && OPC.musica > 0) {
        const p = paso % 16, comp = (paso >> 4), ac = T.pr[(comp >> 1) % 4], sec = (comp >> 3) % 4, t = prox, dc = 60 / T.bpm / 4;
        if (p % 8 === 0 || (p === 6 && comp % 2)) { tono(gM, t, 130, .16, 'sine', .75, 42); }
        if (p % 8 === 4) { soplo(gM, t, .15, .32, 1500, 'bandpass'); tono(gM, t, 210, .08, 'triangle', .25, 120); }
        if (p % 2 === 0 || sec === 3) soplo(gM, t, p % 4 === 2 ? .09 : .03, .1, 8000);
        if (p % 2 === 0 || (p % 4 === 3)) tono(gM, t, nota(T.r - 12 + ac + (p % 8 === 6 ? 12 : 0)), dc * 1.7, 'sawtooth', .3, 0, 700);
        if (p % 4 === 0) [0, 7, 12].forEach(s => tono(gM, t, nota(T.r + 12 + ac + s), dc * 3.6, 'sawtooth', .045, 0, 1500));
        const i = T.m[(p + (sec === 2 ? 4 : 0)) % 16];
        if (i >= 0 && sec !== 0) { const n = T.r + 24 + ac + T.e[i % T.e.length] + 12 * (i / T.e.length | 0); tono(gM, t, nota(n), dc * 2.4, T.o, .1, 0, 3200); if (sec === 3) tono(gM, t + dc * 1.5, nota(n + 12), dc * 1.5, T.o, .035, 0, 2600); }
        prox += dc;
      } else prox += .1;
      paso++;
    }
  }
  const FX = {
    tiro: t => { tono(gE, t, azar(620, 780), .12, 'square', .1, 210, 2600); },
    tiro2: t => { tono(gE, t, azar(300, 360), .22, 'sawtooth', .14, 720, 2200); },
    tiro3: t => { tono(gE, t, 180, .4, 'sawtooth', .2, 60, 1500); soplo(gE, t, .3, .14, 900, 'bandpass', 300); },
    nota: t => { tono(gE, t, nota(elige([72, 75, 77, 79, 82])), .16, 'triangle', .22); },
    burbuja: t => { tono(gE, t, azar(240, 420), .13, 'sine', .28, azar(700, 1000)); },
    laser: t => { tono(gE, t, 1700, .16, 'sawtooth', .08, 300, 5000); },
    magia: t => { [0, 4, 7, 12].forEach((n, i) => tono(gE, t + i * .035, nota(80 + n), .2, 'triangle', .09)); },
    golpe: t => { soplo(gE, t, .16, .55, 1800, 'lowpass', 200); tono(gE, t, 190, .18, 'square', .3, 50, 1600); },
    roce: t => { tono(gE, t, azar(2300, 2900), .035, 'sine', .07); },
    choque: t => { tono(gE, t, azar(900, 1300), .07, 'triangle', .13, 400); },
    salto: t => { tono(gE, t, 280, .13, 'sine', .16, 560); },
    dash: t => { soplo(gE, t, .2, .24, 700, 'bandpass', 3000); },
    escudo: t => { tono(gE, t, 1200, .5, 'sine', .25, 180); soplo(gE, t, .4, .25, 5000, 'highpass', 900); },
    super: t => { tono(gE, t, 110, .9, 'sawtooth', .3, 880, 4000); [0, 7, 12, 19].forEach((n, i) => tono(gE, t + i * .06, nota(57 + n), .7, 'square', .1, 0, 3000)); soplo(gE, t, .8, .25, 300, 'bandpass', 5000); },
    ko: t => { tono(gE, t, 220, 1.3, 'sawtooth', .45, 28, 2500); soplo(gE, t, 1.1, .6, 2500, 'lowpass', 90); },
    mover: t => { tono(gE, t, 640, .05, 'square', .09); },
    ok: t => { tono(gE, t, 520, .08, 'square', .12); tono(gE, t + .07, 1040, .16, 'square', .12); },
    no: t => { tono(gE, t, 300, .14, 'square', .1, 150); },
    gong: t => { [110, 164, 233, 331].forEach(f => tono(gE, t, f, 1.3, 'sine', .16)); soplo(gE, t, .4, .1, 2400, 'bandpass'); },
    cuenta: t => { tono(gE, t, 440, .14, 'square', .13); },
  };
  function fx(n) {
    if (!cx || cx.state !== 'running' || !OPC.efectos) return;
    const t = cx.currentTime; if (ultimo[n] && t - ultimo[n] < (n === 'roce' ? .04 : .05)) return;
    ultimo[n] = t; FX[n](t);
  }
  return { despertar, fx, volumen, musica: n => { if (tema !== n) { tema = n; paso = 0; } }, get tema() { return tema; } };
})();

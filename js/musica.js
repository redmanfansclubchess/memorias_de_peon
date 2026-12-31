// =====================================================================
//  MdP · musica.js — LA MÚSICA de «Apertura sin red»
//  La toca la app con Web Audio: sin archivos de sonido y sin conexión. Las notas están en musica-notas.js.
//  · Cada jugada buena toca su compás: cuanto más lejos, más instrumentos y más deprisa.
//  · nivel(1) (ámbar): se van los acompañamientos y manda una nota grave que no encaja.
//  · «calma» (6.38.0): Satie, muy lento, en «Medio juego sin red»; al caer un peón, dos notas y sigue.
//  · «final» (6.42.1): Chopin, igual de lento, en «Final sin red». Y cada juego se abre con su arpegio (ENTRADAS).
//    nivel(2) (rojo): un latido constante y la melodía bajita, con notas a medio tono. nivel(0): vuelven todos.
//  Encendida o apagada, se recuerda en cada dispositivo (mdp-sinred-musica).
// =====================================================================
import { sonoro } from './audio.js';
import { PARTIDA, ENTRADAS, VICTORIA, GUAN, CAIDA, FANFARRIA, RETO, TROLL, AIDA, QUINTA, SATIE, CHOPIN } from './musica-notas.js';

let ac = null, salida = null, vias = null, reloj = 0, latidos = 0, tension = 0, libre = 0, estado = 0, cerca = 0, paso = 0, llegado = 0, vivas = new Set(), tema = '';
const pieza = () => (tema === 'troll' ? TROLL : tema === 'reto' ? RETO : PARTIDA);   // (6.36.0) el reto del día tiene la suya
const lenta = () => tema === 'calma' || tema === 'final';   // las que suenan de fondo, sin seguir tus jugadas
const CLAVE = 'mdp-sinred-musica';
export const encendida = () => localStorage.getItem(CLAVE) !== '0';
export function encender(si) { localStorage.setItem(CLAVE, si ? '1' : '0'); if (!si) parar(); }

function abrir() {
  if (!encendida()) return false;
  return !!contexto();
}
// Se llama la primera vez y también si el iPhone deja el sonido parado y hay que abrir otro (ver audio.js): la partida sigue
const contexto = sonoro(nuevo => {
    ac = nuevo; libre = 0; vivas = new Set();
    const comp = ac.createDynamicsCompressor(); salida = ac.createGain(); salida.gain.value = .85; salida.connect(comp).connect(ac.destination);
    vias = {}; for (const k of ['melodia', 'compas', 'ritmo', 'pulso', 'peligro', 'suelta']) { vias[k] = ac.createGain(); vias[k].connect(salida); }
    mezclar(.05);
});
const hz = m => 440 * 2 ** ((m - 69) / 12);
const anotar = o => { vivas.add(o); o.onended = () => vivas.delete(o); };

// --- Los instrumentos ---
function voz(via, t, f, dura, vol, { forma = 'triangle', ataque = .004, corte = 0, baja = 0 } = {}) {
  const o = ac.createOscillator(), g = ac.createGain(); o.type = forma; o.frequency.setValueAtTime(f, t);
  if (baja) o.frequency.exponentialRampToValueAtTime(f * baja, t + dura * .6);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + ataque); g.gain.exponentialRampToValueAtTime(.0006, t + Math.max(dura, ataque + .02));
  let n = o; if (corte) { const q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = corte; o.connect(q); n = q; }
  n.connect(g).connect(vias[via]); o.start(t); o.stop(t + dura + .05); anotar(o);
}
const pizz = (via, t, m, vol, dura = .3) => { voz(via, t, hz(m), dura, vol); voz(via, t, hz(m) * 2, dura * .5, vol * .35, { forma: 'sine' }); };
const piano = (via, t, m, vol, dura) => [[1, 1], [2, .42], [3, .2], [4, .1], [5.02, .05]].forEach(([k, v]) => voz(via, t, hz(m) * k, dura / Math.sqrt(k), vol * v, { forma: 'sine' }));
const metal = (via, t, m, vol, dura) => { for (const d of [-4, 4]) voz(via, t, hz(m) * 2 ** (d / 1200), dura * 1.25, vol * .5, { forma: 'sawtooth', ataque: .03, corte: 2200 }); };
let ruido = null;
function chas(via, t, vol, dura, corte = 5000) {
  if (!ruido) { ruido = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido; q.type = 'highpass'; q.frequency.value = corte;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0006, t + dura); s.connect(q).connect(g).connect(vias[via]); s.start(t); s.stop(t + dura + .02); anotar(s);
}
const timbal = (via, t, m, vol) => { voz(via, t, hz(m) * 1.5, .45, vol, { forma: 'sine', baja: .66 }); voz(via, t, hz(m) * 3, .16, vol * .4); chas(via, t, vol * .25, .04, 900); };
// El altavoz del móvil casi no da graves: el latido y la nota grave llevan armónicos para que se oigan igual
const golpe = (t, vol) => { voz('peligro', t, 78, .2, vol, { forma: 'sine', baja: .6 }); voz('peligro', t, 156, .13, vol * .55, { forma: 'triangle', baja: .7 }); chas('peligro', t, vol * .1, .03, 300); };
function grave(t, dura, vol) {
  for (const [f, v, d] of [[36, 1, 0], [36, .8, 9], [48, .8, -6], [55, .35, 0]]) {   // do grave contra el si menor: chirría a propósito
    const o = ac.createOscillator(), q = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = hz(f) * 2 ** (d / 1200);
    q.type = 'lowpass'; q.frequency.setValueAtTime(260, t); q.frequency.linearRampToValueAtTime(900, t + dura * .4); q.frequency.linearRampToValueAtTime(240, t + dura);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol * v, t + .12); g.gain.setValueAtTime(vol * v, t + dura * .55); g.gain.linearRampToValueAtTime(.0001, t + dura);
    o.connect(q).connect(g).connect(vias.peligro); o.start(t); o.stop(t + dura + .05); anotar(o);
  }
}

// --- La mezcla según cómo vas ---
const MEZCLA = [
  { melodia: .9, compas: .8, ritmo: .8, pulso: .5, peligro: 0, suelta: 1 },
  { melodia: .38, compas: 0, ritmo: 0, pulso: .18, peligro: 1, suelta: 1 },
  { melodia: .22, compas: 0, ritmo: 0, pulso: 0, peligro: 1, suelta: 1 },
];
function mezclar(seg = .35) { if (!vias) return; for (const [k, v] of Object.entries(MEZCLA[estado])) { const g = vias[k].gain; g.cancelScheduledValues(ac.currentTime); g.setTargetAtTime(v, ac.currentTime, seg / 3); } }
function quitarBucles() { clearInterval(reloj); clearTimeout(latidos); clearInterval(tension); reloj = latidos = tension = 0; }

// --- Lo que pide el juego ---
const ACENTO = [1.05, .75, .8, .9, 1.05, .75, .95, .75];
export function entrar(cual) {
  if (!abrir()) return; vias.suelta.gain.value = 1; const t = ac.currentTime + .05, c = 30 / 72, n = ENTRADAS[cual];
  for (let i = 0; i < 16; i++) piano('suelta', t + i * c, n[i % 8], .17 * ACENTO[i % 8], i === 15 ? 3.2 : 2.4);
}
export function fanfarria() { if (!abrir()) return; parar(); if (!abrir()) return; vias.suelta.gain.value = 1; const t = ac.currentTime + .08; for (const [m, a, d] of FANFARRIA) { metal('suelta', t + a, m, .16, d); metal('suelta', t + a, m - 12, .08, d); } timbal('suelta', t + 1.42, 48, .4); }
export function empezar(cual = '') {
  tema = cual; if (!abrir()) return; parar(); abrir(); if (lenta()) return calma(); estado = 0; llegado = 0; libre = 0; paso = 0; mezclar(.05); pulso();
}
// (6.38.0) El medio juego, Satie, y (6.42.1) los finales, Chopin: muy lentos, con un silencio al acabar. Se programa compás a compás, para poder pararlo
function calma() {
  const Z = tema === 'final' ? CHOPIN : SATIE, k = 60 / Z.tempo; estado = 0; vias.suelta.gain.value = .75; let n = 0, mio = ac, t = ac.currentTime + (Z === CHOPIN ? .8 - 3 * k : .8);   // Chopin empieza en la última negra de su primer compás
  const nota = (a, m, vol, d) => { if (t + a * k > ac.currentTime) piano('suelta', t + a * k, m, vol, d); };
  const sigue = () => {
    if (mio !== ac) { mio = ac; vias.suelta.gain.value = .75; t = ac.currentTime + .3; }   // si el sonido se ha tenido que abrir de nuevo, su reloj empieza de cero
    if (document.visibilityState !== 'visible') { t = Math.max(t, ac.currentTime + 1); return; }
    while (t < ac.currentTime + 2.5) {
      if (t < ac.currentTime - 4 * k) t = ac.currentTime + .1; const c = Z.compases[n];
      if (Z === SATIE) { for (const m of c[0]) nota(0, m, .13, 3.4 * k); for (const m of c[1]) nota(1, m, .045, 2.6 * k); for (const [m, a, d] of c[2]) nota(a, m, .15, Math.max(1.6, d * 1.25) * k); }
      else {
        for (const [m, a, d] of c[0]) nota(a, m, c[0].some(x => x[1] === a && x[0] !== m) ? .042 : .1, Math.max(.8, d * 1.3) * k);
        for (const [m, a, d, x] of c[1]) { nota(a, m, x === 0 ? .04 : .15, Math.max(.6, d * 1.2) * k); if (x) x.forEach((g, i) => nota(a - .09 * (x.length - i), g, .07, .3)); }
      }
      t += (Z === SATIE ? 3 : 4) * k; if (++n >= Z.compases.length) { n = 0; t += Z.silencio; }
    }
  };
  sigue(); reloj = setInterval(sigue, 500);
}
function pulso() {   // mientras piensas: un contrabajo muy suave
  clearInterval(reloj);
  reloj = setInterval(() => { if (document.visibilityState !== 'visible' || ac.currentTime < libre) return; const b = pieza().compases[Math.min(llegado, 14)].bajo; pizz('pulso', ac.currentTime + .02, b[paso++ % 2] , .3, .34); }, 620);
}
// La jugada n (1–15) ha sido buena: suena su compás
export function jugada(n) {
  if (!ac || !encendida() || !reloj || lenta()) return; const c = pieza().compases[Math.min(n, 15) - 1]; if (!c) return;
  llegado = n; const [t1, t2] = pieza().tempo, negra = 60 / (t1 + (t2 - t1) * (n - 1) / 14), k = negra / 2, t = Math.max(ac.currentTime + .06, Math.min(libre, ac.currentTime + 1));
  libre = t + 8 * k;
  for (const [m, a, d] of c.notas) {
    pizz('melodia', t + a * k, m, .34, .16 + d * k * .8);
    if (n >= 9) metal('compas', t + a * k, m, .07, d * k * .8);
    if (n >= 12) pizz('compas', t + a * k, m + 12, .13, .16);
    if (estado === 2 && a % 4 === 2) voz('melodia', t + a * k, hz(m + 1), .5, .3, { forma: 'triangle' });   // a medio tono: que chirríe
  }
  if (n >= 3) for (let q = 0; q < 4; q++) pizz('compas', t + q * 2 * k, c.bajo[q % 2], .3, .3);
  if (n >= 6) for (let q = 0; q < 4; q++) for (const m of c.acorde) pizz('compas', t + (q * 2 + 1) * k, m, .12, .12);
  if (n >= 8) { timbal('ritmo', t, c.bajo[0], .4); timbal('ritmo', t + 4 * k, c.bajo[1], .3); }
  if (n >= 10) for (let q = 0; q < 8; q++) chas('ritmo', t + q * k, q % 2 ? .1 : .05, .05);
  if (n >= 13) { chas('ritmo', t, .22, .7, 3500); for (let q = 0; q < 8; q++) timbal('ritmo', t + q * k, c.bajo[0], .18); }
}
// 0 bien · 1 ámbar · 2 rojo. cuanto: de 0 a 1, lo cerca que estás de caer (el latido se acelera)
export function nivel(n, cuanto = 0) {
  cerca = cuanto; if (!ac || !encendida() || !reloj) { estado = n; return; }
  const antes = estado; if (n === antes) return; estado = n; clearTimeout(latidos); clearInterval(tension); mezclar(n > antes ? .15 : .3);
  if (n === 1) { const g = () => grave(ac.currentTime + .03, 2.6, .17); g(); tension = setInterval(() => { if (document.visibilityState === 'visible') g(); }, 3300); }
  if (n === 2) { const l = () => { if (document.visibilityState === 'visible') { const t = ac.currentTime + .03; golpe(t, .8); golpe(t + .2, .55); } latidos = setTimeout(l, 1050 - 480 * cerca); }; l(); }
  if (n < antes && n === 0) { const t = ac.currentTime + .03; chas('suelta', t, .25, 1.1, 3000); for (const m of [59, 66, 71, 74, 78]) metal('suelta', t, m, .09, .7); timbal('suelta', t, 47, .5); }   // te has recuperado
}
export function caer() {
  if (!abrir()) return; if (lenta()) { const t = ac.currentTime + .05; for (const [m, a] of tema === 'final' ? [[53, 0], [48, .45], [41, .9]] : [[50, 0], [45, .45], [38, .9]]) piano('suelta', t + a, m, .24, 2.2); return; }
  parar(); if (!abrir()) return; estado = 0; vias.suelta.gain.value = 1; const t = ac.currentTime + .1;
  if (tema) { for (const [m, a, d] of QUINTA) for (const x of [0, -12, -24]) { metal('suelta', t + a, m + x, x ? .15 : .2, d); if (!x) piano('suelta', t + a, m, .14, d); } timbal('suelta', t + .8, 39, .5); timbal('suelta', t + 3.2, 38, .5); return; }
  for (const [i, [m, a, d]] of GUAN.entries()) {   // trombón con sordina: la nota cae y el filtro se abre y se cierra
    const o = ac.createOscillator(), q = ac.createBiquadFilter(), g = ac.createGain(), s = t + a; o.type = 'sawtooth';
    o.frequency.setValueAtTime(hz(m), s); o.frequency.linearRampToValueAtTime(hz(m) * (i === 3 ? .89 : .97), s + d);
    if (i === 3) { const w = ac.createOscillator(), wg = ac.createGain(); w.frequency.value = 6; wg.gain.value = 7; w.connect(wg).connect(o.frequency); w.start(s); w.stop(s + d); anotar(w); }
    q.type = 'lowpass'; q.Q.value = 4; q.frequency.setValueAtTime(400, s); q.frequency.linearRampToValueAtTime(1700, s + d * .35); q.frequency.linearRampToValueAtTime(450, s + d);
    g.gain.setValueAtTime(.0001, s); g.gain.linearRampToValueAtTime(.32, s + .04); g.gain.setValueAtTime(.3, s + d * .7); g.gain.linearRampToValueAtTime(.0001, s + d);
    o.connect(q).connect(g).connect(vias.suelta); o.start(s); o.stop(s + d + .05); anotar(o);
  }
  const u = t + 3.3, k = 60 / CAIDA.tempo;
  for (const [m, a, d] of CAIDA.notas) { piano('suelta', u + a * k, m, .22, Math.max(.35, d * k * 1.2)); piano('suelta', u + a * k, m - 12, .16, Math.max(.35, d * k * 1.2)); }
  for (let q = 0; q < 8; q++) { const b = CAIDA.bajos[q % 2]; for (const m of b) piano('suelta', u + q * k, m, .15, k * 1.1); }
}
export function coronar(limpia = true) {
  if (lenta()) parar();
  const espera = ac ? Math.max(0, libre - ac.currentTime) : 0; if (!abrir()) return; quitarBucles(); estado = 0; mezclar(.05); vias.suelta.gain.value = limpia ? 1 : .6;
  const V = tema && !lenta() ? AIDA : VICTORIA, t = ac.currentTime + Math.min(espera, 2) + .05, k = 60 / V.tempo;
  for (const [m, a, d] of V.notas) { metal('suelta', t + a * k, m, .2, d * k); metal('suelta', t + a * k, m + 12, .1, d * k); }
  for (const [m, a] of V.acordes) { timbal('suelta', t + a * k, m - 12, .5); for (const x of [0, 7, 12]) metal('suelta', t + a * k, m + x, .07, 1.7 * k); }
  if (limpia) for (const a of tema && !lenta() ? [1, 5, 9, 18] : [0, 4, 8, 14]) chas('suelta', t + a * k, .22, 1.2, 3500);
}
// Un segundo toque o salir del juego: silencio
export function parar() { quitarBucles(); libre = 0; if (!ac) return; for (const o of vivas) { try { o.stop(); } catch { /* ya había terminado */ } } vivas.clear(); }

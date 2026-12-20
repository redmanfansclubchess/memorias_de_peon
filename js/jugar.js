// =====================================================================
//  MdP · jugar.js — JUGAR CONTRA EL MOTOR
//  · Partida: desde «Jugar contra el motor» y desde la posición inicial.
//    Va a la lista «Contra el motor» y, sin ayudas, cuenta para tu Elo.
//  · Práctica: seguir una línea tuya, desde una posición o la revancha de
//    un error. No cuenta ni va a la lista; sí se analiza al terminar.
//  El motor (motor.js) juega a un Elo y finge pensar como un humano.
//  La partida en curso se guarda en el dispositivo (y en tus ajustes al
//  salir, para seguirla en otro): si cierras la app, sigue después.
//  by Manuel Esteve
// =====================================================================
import * as D from './datos.js';
import * as M from './motor.js';
import * as PA from './partidas.js';
import { Chess } from 'https://cdn.jsdelivr.net/npm/chess.js@1.4.0/+esm';
import { FEN_INICIAL, crearTableroJuego, verSan, diagrama, efecto, escapar as esc } from './tablero.js';

// Lo que viene de app.js (iconos, avisos, ajustes, repertorio…)
let C = null;
export function iniciar(ctx) { C = ctx; }

// ---------------------------------------------------------------------
//  Configuración: la última se recuerda (para «Repetir»)
// ---------------------------------------------------------------------
export const RITMOS = [['sin', 'Sin reloj'], ['1+0', '1+0'], ['3+0', '3+0'], ['3+2', '3+2'], ['5+0', '5+0'], ['5+3', '5+3'], ['10+0', '10+0'], ['10+5', '10+5'], ['pers', 'Personalizado']];
const DEF = { color: 'white', modo: 'elegido', elo: 1200, ritmo: '5+3', pers: { m: 15, i: 10 }, lineas: true, apertura: null };
const datosMotor = () => C.ajustes().motor || {};
export const cfg = () => ({ ...DEF, ...(datosMotor().ult || {}) });
const guardarMotor = cambios => C.guardarAjustes({ motor: { ...datosMotor(), ...cambios } });
const ritmoDe = c => {
  if (c.ritmo === 'sin') return null;
  if (c.ritmo === 'pers') return { base: Math.max(1, +c.pers?.m || 15) * 60, inc: Math.max(0, +c.pers?.i || 0) };
  const [m, i] = c.ritmo.split('+').map(Number); return { base: m * 60, inc: i || 0 };
};
const tcTxt = r => (r ? `${r.base / 60}+${r.inc}` : 'sin reloj');
const colorTxt = c => (c === 'white' ? 'blancas' : c === 'black' ? 'negras' : 'al azar');

// ---------------------------------------------------------------------
//  TU ELO CONTRA EL MOTOR: se calcula con tus partidas (cada una guarda su Elo antes y
//  después, si contó y su temporada). Así se puede rehacer siempre, sin perder nada.
//  En tus ajustes solo se apunta cuándo empieza cada temporada.
// ---------------------------------------------------------------------
export const temporadas = () => { const t = datosMotor().temporadas; return t?.length ? t : [{ n: 1, desde: '2000-01-01T00:00:00.000Z' }]; };
export const temporadaActual = () => temporadas().at(-1).n;
export const delMotor = () => D.lista('partidas').filter(p => p.origen === 'motor');
export const partidasMotor = () => delMotor().filter(p => p.juego?.tipo === 'partida');
const puntos = p => ({ victoria: 1, tablas: 0.5, derrota: 0 })[PA.miResultado(p)] ?? 0;
const fin = p => p.juego?.fin || p.editado_en || '';
export const contadas = (t = temporadaActual()) => partidasMotor().filter(p => p.juego?.cuenta && (p.juego.temporada || 1) === t).sort((a, b) => fin(a).localeCompare(fin(b)));
// Rehace tu Elo partida a partida (fórmula de motor.js): { elo, n, serie: [[fecha, elo]] }
export function eloActual(t = temporadaActual()) {
  let elo = 0, n = 0; const serie = [];
  for (const p of contadas(t)) { elo = M.eloNuevo(elo, p.juego.eloMotor, puntos(p), n); n++; serie.push([fin(p), elo]); }
  return { elo, n, serie };
}
export async function nuevaTemporada() {
  const t = temporadas();
  await guardarMotor({ temporadas: [...(datosMotor().temporadas?.length ? t : [{ n: 1, desde: '2000-01-01T00:00:00.000Z' }]), { n: t.at(-1).n + 1, desde: new Date().toISOString() }] });
}
// El rival con «Mi Elo»: tu Elo redondeado a 50 (al empezar, 800)
export const eloMiRival = () => M.redondearElo(Math.max(M.ELO_MIN, eloActual().elo));

// ---------------------------------------------------------------------
//  TU REPERTORIO, POR POSICIÓN (como el «repertorio por transposición» al traer partidas:
//  se compara la posición, no el orden de las jugadas). Para el motor que juega tus líneas
//  y para los avisos: «En tu línea…», «Te has salido…», «El motor se sale…».
// ---------------------------------------------------------------------
const clavePos = f => (f || '').split(' ').slice(0, 4).join(' ');
let idx = null, idxFirma = '';
function indiceRep(color) {
  const aps = C.aperturas().filter(a => a.color === color);
  const firma = color + aps.map(a => a.id + ':' + (a.editado_en || '')).join('|');
  if (idx && firma === idxFirma) return idx;
  const m = new Map();
  for (const a of aps) {
    const seqs = [...(a.lineas || []).filter(l => !l.juega || l.juega === a.color).map(l => ({ l, ej: C.leerRO(l.pgn) })), { l: null, ej: C.leerRO(a.tronco) }];
    for (const { l, ej } of seqs) {
      if (!ej?.jugadas?.length) continue;
      ej.jugadas.forEach((j, k) => {
        if (!j.uci) return;
        const key = clavePos(k ? ej.jugadas[k - 1].fen : ej.fen0);
        if (!m.has(key)) m.set(key, []);
        m.get(key).push({ uci: j.uci, san: j.san, a, l, k, ej });
      });
    }
  }
  idx = m; idxFirma = firma;
  return m;
}

// ---------------------------------------------------------------------
//  LA PARTIDA EN CURSO (G). Se guarda en el dispositivo a cada jugada.
//  jug: [{ u: uci, s: san, q: 'p' (antes de empezar) | 'y' (tú) | 'm' (motor), r: relojes tras la jugada }]
// ---------------------------------------------------------------------
const LOCAL = 'mdp-jugando';
let G = null, ch = null;          // la partida y sus reglas
let token = 0;                    // cambia al deshacer o salir: lo que pensaba el motor ya no vale
let pensando = false, vista = null, pistaEst = null, errorMotor = null;
const ahora = () => Date.now();
function cargar() {
  if (G) return G;
  let local = null; try { local = JSON.parse(localStorage.getItem(LOCAL) || 'null'); } catch { /* nada */ }
  const nube = C.ajustes().motorCurso || null;
  const x = [local, nube].filter(g => g && g.v === 1 && !g.fin).sort((a, b) => String(b.act).localeCompare(String(a.act)))[0] || null;
  if (x) { G = x; G.desde = null; rehacer(); }
  return G;
}
export const enCurso = () => cargar();
function rehacer() {
  ch = new Chess(G.fen0);
  for (const j of G.jug) ch.move({ from: j.u.slice(0, 2), to: j.u.slice(2, 4), promotion: j.u[4] || undefined });
}
function guardarLocal() { if (!G) return; G.act = new Date().toISOString(); try { localStorage.setItem(LOCAL, JSON.stringify({ ...G, desde: null })); } catch { /* sin almacenamiento */ } }
// Al salir de la pantalla: también en tus ajustes (para seguirla en otro dispositivo)
function guardarNube() { if (G && !G.fin) C.guardarAjustes({ motorCurso: { ...G, desde: null } }).catch(() => {}); }
async function olvidarCurso() {
  try { localStorage.removeItem(LOCAL); } catch { /* nada */ }
  if (C.ajustes().motorCurso) await C.guardarAjustes({ motorCurso: null });
}
const deQuien = () => (ch.turn() === G.color[0] ? 'y' : 'm');

// Relojes: lo que le queda a quien mueve se descuenta desde G.desde
const quedan = q => (!G.ritmo ? null : Math.max(0, G.reloj[q] - (G.desde && deQuien() === q && !G.pausa && !G.fin ? ahora() - G.desde : 0)));
function pararReloj() { if (!G?.ritmo || !G.desde) { if (G) G.desde = null; return; } const q = deQuien(); G.reloj[q] = quedan(q); G.desde = null; }
// Como en Lichess: el reloj no corre hasta que cada uno ha hecho su primera jugada
const empezado = () => G.jug.filter(j => j.q !== 'p').length >= 2;
function arrancarReloj() { if (G && !G.fin && !G.pausa && empezado()) G.desde = ahora(); }

// ---------------------------------------------------------------------
//  EMPEZAR: { tipo, color, modo, elo, ritmo, lineas, apertura } y, en una práctica, la fuente
//  ({ de, titulo, href, fen0, ucis }: las jugadas que ya estaban hechas)
// ---------------------------------------------------------------------
export async function empezar(c, fuente = null) {
  const tipo = fuente ? 'practica' : 'partida';
  let color = c.color === 'azar' ? (Math.random() < 0.5 ? 'white' : 'black') : c.color;
  let linea0 = null;
  if (!fuente && c.apertura) {
    const a = D.obtener('repertorio', c.apertura.ap), l = a && (a.lineas || []).find(x => x.id === c.apertura.l);
    if (l) { linea0 = { ap: a.id, l: l.id }; color = C.colorLinea(a, l); }
  }
  if (fuente) color = fuente.color;
  const elo = c.modo === 'mielo' ? eloMiRival() : M.redondearElo(c.elo);
  const ritmo = ritmoDe(c);
  const { elo: eloAntes } = eloActual();
  G = { v: 1, id: D.nuevoId(), tipo, fuente: fuente ? { de: fuente.de, titulo: fuente.titulo, href: fuente.href } : null,
    color, eleccion: c.color, modo: c.modo, elo, ritmo, tc: tcTxt(ritmo), lineas: !!c.lineas, linea0,
    fen0: fuente?.fen0 || FEN_INICIAL, jug: [], reloj: ritmo ? { y: ritmo.base * 1000, m: ritmo.base * 1000 } : null, desde: null,
    ayudas: { pistas: 0, deshechas: [], barra: 0 }, rep: { salida: null, ap: null }, pausa: null, fin: null, par: null,
    temporada: temporadaActual(), eloAntes, inicio: new Date().toISOString(), act: null };
  ch = new Chess(G.fen0);
  for (const u of fuente?.ucis || []) { const m = ch.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined }); G.jug.push({ u, s: m.san, q: 'p', r: G.reloj ? { ...G.reloj } : null }); }
  if (!fuente) await guardarMotor({ ult: { ...c } });
  guardarLocal();
  M.nuevaPartida().catch(() => {});
  location.replace('#/jugar/partida');
}
// Lo que hay que saber de una práctica, según de dónde vienes
export function fuenteDe(q) {
  const de = q.get('de'), leer = C.leerPgn;
  const desde = (ej, n) => ({ fen0: ej.fen0, ucis: ej.jugadas.slice(0, n).map(j => j.uci), fen: n ? ej.jugadas[n - 1].fen : ej.fen0 });
  if (de === 'linea') {
    const a = D.obtener('repertorio', q.get('ap')), l = a && (a.lineas || []).find(x => x.id === q.get('l'));
    const ej = l && leer(l.pgn); if (!ej?.jugadas.length) return null;
    const n = Math.min(ej.jugadas.length, +q.get('n') || ej.jugadas.length);
    return { de, titulo: `${a.nombre} · ${l.nombre || C.tipoLinea(a, l)}`, href: `#/linea/${a.id}?l=${l.id}`, color: C.colorLinea(a, l), ...desde(ej, n) };
  }
  if (de === 'partida' || de === 'momento') {
    const m = de === 'momento' ? D.obtener('momentos', q.get('id')) : null;
    const p = D.obtener('partidas', m ? m.partida_id : q.get('id')), ej = p && leer(p.pgn); if (!ej) return null;
    const n = Math.max(0, Math.min(ej.jugadas.length, m ? m.ply : +q.get('ply') || 0));
    const fen = n ? ej.jugadas[n - 1].fen : ej.fen0;
    const modelo = p.clase === 'modelo';
    const color = modelo || !p.color ? (fen.split(' ')[1] === 'b' ? 'black' : 'white') : p.color;
    return { de, titulo: modelo ? `Partida modelo · ${C.tituloModelo(p)}` : `Revancha · tu partida contra ${p.rival || 'tu rival'}`, href: `#/partida/${p.id}`, color, ...desde(ej, n) };
  }
  if (de === 'ejemplo') {
    const e = D.obtener('ejemplos', q.get('id')), ej = e && leer(e.pgn); if (!ej) return null;
    const n = Math.max(0, Math.min(ej.jugadas.length, q.has('ply') ? +q.get('ply') : e.es_ejercicio ? e.ply_pregunta || 0 : 0));
    const fen = n ? ej.jugadas[n - 1].fen : ej.fen0;
    return { de, titulo: e.titulo || 'Ejercicio', href: `#/ej/${e.id}`, color: fen.split(' ')[1] === 'b' ? 'black' : 'white', ...desde(ej, n) };
  }
  return null;
}

// ---------------------------------------------------------------------
//  EL TIEMPO HUMANO del motor. El tiempo no cambia su fuerza (la pone el Elo): solo
//  cuándo juega. Presupuesto: lo que le queda entre las jugadas que calcula que quedan,
//  más casi todo el incremento. De libro y obvias, rápido; si duda, más lento. Irregular
//  por parejas (4 y 6, 3 y 7…) para que cada pareja sume lo previsto. Con poco tiempo,
//  se acelera. Y, según su Elo y el ritmo, a veces pierde por tiempo, como un humano.
// ---------------------------------------------------------------------
const azar = (a, b) => a + Math.random() * (b - a);
function probBandera() {
  const e = G.elo, b = G.ritmo.base;
  const col = b <= 60 ? 0 : b <= 180 ? 1 : 2;
  if (e < 1000) return [0.12, 0.05, 0.004][col];
  if (e < 1500) return [0.05, 0.015, 0][col];
  return 0;
}
function tiempoObjetivo({ libro = false, obvia = false, dudas = false } = {}) {
  if (!G.ritmo) return libro ? azar(400, 900) : obvia ? azar(500, 1200) : azar(900, dudas ? 3200 : 2200);
  const resto = quedan('m'), inc = G.ritmo.inc * 1000, n = Math.floor(G.jug.length / 2) + 1;
  let media = resto / Math.max(15, 42 - n * 0.6) + 0.9 * inc;
  if (libro) return Math.max(300, Math.min(1500, media * 0.15 + azar(0, 300)));
  // A veces se le cae la bandera (solo donde lo haría un humano)
  if (resto < 12000 && Math.random() < probBandera()) return resto + 800;
  if (n <= 10) media *= 0.25 + 0.075 * n;   // en la apertura, un humano juega más deprisa
  if (obvia) media *= azar(0.35, 0.55);
  else {
    if (dudas && n > 6) media *= 1.6;
    if (G.par == null) { G.par = azar(0.45, 0.8) * (Math.random() < 0.5 ? 1 : -1); media *= 1 + G.par; }   // la primera de la pareja, más rápida o más lenta…
    else { media *= 1 - G.par; G.par = null; }                                                        // …y la segunda compensa
  }
  if (resto < 20000) media = Math.min(media, resto * 0.06 + inc * 0.8);   // con poco tiempo, se acelera
  return Math.max(250, Math.min(media, resto - 400 + Math.min(inc, 1000)));
}
function dormir(ms, tk) {
  return new Promise(ok => {
    const fin0 = ahora() + ms;
    const paso = () => { if (tk !== token || G?.fin) return ok(); const r = fin0 - ahora(); if (r <= 0) return ok(); setTimeout(paso, Math.min(r, 200)); };
    paso();
  });
}

// La primera jugada del motor con blancas, variada como un humano
const PRIMERAS = [['e2e4', 45], ['d2d4', 35], ['g1f3', 8], ['c2c4', 7], ['g2g3', 2], ['b2b3', 1], ['f2f4', 1], ['e2e3', 1]];
function primeraHumana() {
  let r = Math.random() * PRIMERAS.reduce((s, x) => s + x[1], 0);
  for (const [u, w] of PRIMERAS) { r -= w; if (r <= 0) return u; }
  return 'e2e4';
}
// La jugada del rival de tus líneas (la de la línea elegida primero; si no, una al azar)
function jugadaRepertorio(fen) {
  if (!G.lineas && !G.linea0) return null;
  const ent = indiceRep(G.color).get(clavePos(fen)); if (!ent?.length) return null;
  const elegida = G.linea0 && ent.filter(e => e.l?.id === G.linea0.l);
  if (elegida?.length) return elegida[0].uci;
  if (!G.lineas) return null;
  const ucis = [...new Set(ent.map(e => e.uci))];
  return ucis[Math.floor(Math.random() * ucis.length)];
}

// ---------------------------------------------------------------------
//  TURNOS
// ---------------------------------------------------------------------
async function turnoMotor() {
  if (!G || G.fin || G.pausa || !vista || deQuien() !== 'm' || pensando) return;
  const tk = ++token; pensando = true; errorMotor = null; pintar();
  arrancarReloj();
  const t0 = ahora(), fen = ch.fen(), ply = G.jug.length;
  let uci = null, info = {};
  try {
    if (ply === 0 && G.fen0 === FEN_INICIAL && !G.linea0) { uci = primeraHumana(); info = { libro: true }; }
    else if ((uci = jugadaRepertorio(fen))) info = { libro: true };
    else { const r = await M.jugadaMotor(fen, G.elo, { ply }); uci = r.uci; info = r; }
  } catch (e) { console.error(e); if (tk === token) { pensando = false; errorMotor = 'El motor no ha podido arrancar en este dispositivo. Cierra la app y ábrela otra vez.'; pintar(); } return; }
  if (tk !== token || !G || G.fin) { if (tk === token) pensando = false; return; }
  const espera = tiempoObjetivo(info) - (ahora() - t0);
  if (espera > 0) await dormir(espera, tk);
  if (tk !== token || !G || G.fin) return;
  pensando = false;
  if (!uci) return terminarPorReglas();
  aplicar(uci, 'm');
}

function aplicar(uci, q) {
  const fenAntes = ch.fen();
  const resto = G.ritmo && G.desde ? quedan(q) : null;   // antes de mover: luego el turno ya es del otro
  let m; try { m = ch.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || undefined }); } catch { pintar(); return; }
  if (resto != null) G.reloj[q] = resto + G.ritmo.inc * 1000;
  G.desde = null;
  G.jug.push({ u: uci, s: m.san, q, r: G.reloj ? { ...G.reloj } : null });
  pistaEst = null;
  efecto(m.captured ? 'capturar' : 'mover');
  // ¿Seguía tu repertorio? (por posición: también tras una transposición)
  const ent = indiceRep(G.color).get(clavePos(fenAntes));
  if (ent?.length) {
    G.rep.ap = ent[0].a.id;
    if (!ent.some(e => e.uci === uci)) {
      const ops = [...new Map(ent.map(e => [e.uci, e])).values()];
      const txt = ops.map(e => etiqueta(G.jug.length - 1, e.san)).join(' o ');
      if (!G.rep.salida) G.rep.salida = { ply: G.jug.length - 1, quien: q === 'y' ? 'yo' : 'rival' };
      G.pausa = q === 'y'
        ? { tipo: 'yo', texto: `Te has salido de tu repertorio: tu línea era ${txt}.`, ap: ops[0].a.id, l: ops[0].l?.id || null }
        : { tipo: 'rival', texto: `El motor se sale de tu repertorio: terreno nuevo. Tus líneas esperaban ${txt}.`, ap: ops[0].a.id, l: ops[0].l?.id || null };
      efecto('mal');
    }
  }
  guardarLocal();
  if (ch.isGameOver()) return terminarPorReglas();
  if (!G.pausa) { arrancarReloj(); if (q === 'y') turnoMotor(); }
  pintar();
}
const etiqueta = (ply, san) => `${Math.floor(ply / 2) + 1}.${ply % 2 ? '..' : ''}${verSan(san)}`;
function terminarPorReglas() {
  if (ch.isCheckmate()) return terminar(ch.turn() === 'w' ? '0-1' : '1-0', 'mate');
  if (ch.isStalemate()) return terminar('1/2-1/2', 'ahogado');
  if (ch.isThreefoldRepetition()) return terminar('1/2-1/2', 'repeticion');
  if (ch.isInsufficientMaterial()) return terminar('1/2-1/2', 'material');
  return terminar('1/2-1/2', 'cincuenta');
}
const ganaYo = () => (G.color === 'white' ? '1-0' : '0-1'), ganaMotor = () => (G.color === 'white' ? '0-1' : '1-0');

// Bandera: el reloj de quien mueve llega a 0
function vigilarReloj() {
  if (!G?.ritmo || G.fin || G.pausa || !G.desde) return;
  const q = deQuien();
  if (quedan(q) > 0) return;
  G.reloj[q] = 0; G.desde = null; token++; pensando = false;
  terminar(q === 'y' ? ganaMotor() : ganaYo(), q === 'y' ? 'tiempo-yo' : 'tiempo-motor');
}

// ---------------------------------------------------------------------
//  AYUDAS: la pista y deshacer cuentan como ayuda (la partida no cuenta para tu Elo);
//  la barra de evaluación, no (solo se apunta cuántas veces la miras).
// ---------------------------------------------------------------------
function fraseSinPieza(fen, uci, cp) {
  const c = new Chess(fen), yo = c.turn(), rival = yo === 'w' ? 'b' : 'w';
  let m; try { m = new Chess(fen).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || undefined }); } catch { return 'Piensa con calma: mira jaques, capturas y amenazas.'; }
  if (m.san.endsWith('#')) return 'Hay mate en una jugada. Búscalo.';
  if (cp >= 9000) return 'Hay un mate forzado: empieza por los jaques.';
  if (m.captured) {
    const tras = new Chess(fen); tras.move({ from: m.from, to: m.to, promotion: m.promotion });
    return tras.isAttacked(m.to, rival) ? 'Hay un cambio que te conviene: cuenta bien atacantes y defensores.' : 'Hay material que se puede ganar: mira qué está sin defender.';
  }
  if (m.san.includes('+')) return 'Un jaque cambia las cosas: mira los jaques.';
  if (m.flags.includes('k') || m.flags.includes('q')) return 'Piensa en la seguridad de tu rey.';
  if (m.promotion) return 'Hay una coronación cerca.';
  if (c.isAttacked(m.from, rival)) return 'Tienes algo en peligro: ponlo a salvo antes de nada.';
  if (cp <= -150) return 'Estás peor: busca la jugada que más complica a tu rival.';
  return 'Busca la jugada que mejora tu peor pieza o que frena el plan de tu rival.';
}
async function pedirPista() {
  if (!G || G.fin || G.pausa || deQuien() !== 'y') return;
  const fen = ch.fen();
  if (!pistaEst || pistaEst.fen !== fen) pistaEst = { fen, nivel: 0, mejor: null };
  G.ayudas.pistas++; guardarLocal();
  pistaEst.nivel++; pistaEst.cargando = true; pintar();
  try { if (!pistaEst.mejor) pistaEst.mejor = await M.mejorJugada(fen); } catch { pistaEst = null; return pintar(); }
  pistaEst.cargando = false;
  if (pistaEst.nivel === 1) pistaEst.frase = fraseSinPieza(fen, pistaEst.mejor.uci, pistaEst.mejor.cp);
  pintar();
}
function deshacer() {
  if (!G || G.fin) return;
  if (!G.jug.some(j => j.q === 'y')) return C.aviso('Aún no has jugado nada que deshacer');
  token++; M.parar(); pensando = false;
  const quitadas = [];
  while (G.jug.length && G.jug.at(-1).q === 'm') G.jug.pop();
  if (G.jug.length && G.jug.at(-1).q === 'y') quitadas.push(G.jug.pop().s);
  const ult = [...G.jug].reverse().find(j => j.r);
  if (G.ritmo) G.reloj = ult?.r ? { ...ult.r } : { y: G.ritmo.base * 1000, m: G.ritmo.base * 1000 };
  G.ayudas.deshechas.push(...quitadas);
  G.pausa = null; G.desde = null; pistaEst = null; G.par = null;
  rehacer(); guardarLocal(); arrancarReloj();
  C.aviso(`Deshecha: ${quitadas.map(verSan).join(', ')}. Cuenta como ayuda`);
  pintar();
  if (deQuien() === 'm') turnoMotor();
}
let barraHasta = 0, barraCp = null;
async function verBarra() {
  if (!G || G.fin) return;
  G.ayudas.barra++; guardarLocal();
  barraCp = null; barraHasta = ahora() + 60000; pintar();
  try { barraCp = await M.evaluar(ch.fen()); } catch { barraCp = null; }
  barraHasta = ahora() + 3000; pintar();
  setTimeout(() => pintar(), 3100);
}
function seguir() {
  if (!G?.pausa) return;
  G.pausa = null; guardarLocal(); arrancarReloj(); pintar();
  if (deQuien() === 'm') turnoMotor();
}
async function tablas() {
  if (!G || G.fin || deQuien() !== 'y') return;
  if (G.jug.length < 40) return C.aviso('El motor no acepta tablas tan pronto: sigue jugando');
  let cp = null; try { cp = await M.evaluar(ch.fen()); } catch { /* sin evaluación */ }
  if (cp != null && Math.abs(cp) <= 40) return terminar('1/2-1/2', 'acuerdo');
  C.aviso('El motor rechaza las tablas y sigue jugando');
}
// Si aún no habéis jugado los dos, se anula (como en Lichess): ni cuenta ni se guarda
async function anular() { token++; M.parar(); pensando = false; G = null; ch = null; await olvidarCurso(); }
async function abandonar() {
  if (!G || G.fin) return;
  if (G.tipo === 'partida' && !empezado()) {
    if (!confirm('¿Anulas la partida? Aún no habéis jugado los dos: no cuenta ni se guarda.')) return;
    await anular(); return C.ir('#/jugar');
  }
  if (!confirm(G.tipo === 'partida' ? '¿Abandonas la partida? Cuenta como derrota.' : '¿Terminas la práctica aquí?')) return;
  terminar(G.tipo === 'partida' ? ganaMotor() : '*', G.tipo === 'partida' ? 'abandono' : 'practica');
}

// ---------------------------------------------------------------------
//  AL TERMINAR: se guarda en Partidas (la práctica, aparte), tu Elo se actualiza si
//  contaba, y Stockfish la analiza aquí mismo, sin red, con el formato de Lichess.
// ---------------------------------------------------------------------
function pgnDe(g) {
  const c = new Chess(g.fen0), negras = g.fen0.split(' ')[1] === 'b';
  let n = +g.fen0.split(' ')[5] || 1, t = '';
  g.jug.forEach((j, i) => {
    const blanca = (i % 2 === 0) !== negras;
    if (blanca) t += `${n}. `; else if (i === 0) t += `${n}... `;
    t += j.s + ' ';
    if (!blanca) n++;
    c.move({ from: j.u.slice(0, 2), to: j.u.slice(2, 4), promotion: j.u[4] || undefined });
  });
  const cab = g.fen0 !== FEN_INICIAL ? `[SetUp "1"]\n[FEN "${g.fen0}"]\n\n` : '';
  return cab + t + (g.fin?.res || '*');
}
const MOTIVOS = { mate: 'por jaque mate', ahogado: 'por rey ahogado', repeticion: 'por repetición', material: 'por falta de material', cincuenta: 'por la regla de las 50 jugadas',
  acuerdo: 'de mutuo acuerdo', abandono: 'por abandono', practica: 'práctica terminada', 'tiempo-yo': 'por tiempo', 'tiempo-motor': 'por tiempo del motor' };
async function terminar(res, motivo, irA = true) {
  if (!G || G.fin) return;
  pararReloj(); token++; M.parar(); pensando = false;
  G.fin = { res, motivo };
  efecto('fin');
  const g = G, cuenta = g.tipo === 'partida' && !g.ayudas.pistas && !g.ayudas.deshechas.length;
  const { elo: antes, n } = eloActual(g.temporada);
  const p0 = { color: g.color, resultado: res };
  const despues = cuenta ? M.eloNuevo(antes, g.elo, puntos(p0), n) : antes;
  const ap = g.rep.ap && D.obtener('repertorio', g.rep.ap);
  const fila = {
    id: g.id, clase: 'mia', origen: 'motor', pgn: pgnDe(g), fecha: new Date().toISOString().slice(0, 10),
    color: g.color, rival: 'Stockfish', resultado: res === '*' ? null : res, apertura: ap?.nombre || null, ritmo: g.ritmo ? PA.ritmoDe(`${g.ritmo.base}+${g.ritmo.inc}`) : null,
    elo_propio: g.tipo === 'partida' ? antes : null, elo_rival: g.elo, favorita: false, analizada: false,
    juego: { tipo: g.tipo, modo: g.modo, eloMotor: g.elo, ritmo: g.tc, lineas: g.lineas, linea0: g.linea0, eleccion: g.eleccion,
      ayudas: g.ayudas, cuenta, eloAntes: antes, eloDespues: despues, temporada: g.temporada, salida: g.rep.salida, motivo,
      inicio: g.inicio, fin: new Date().toISOString(), bn: g.fen0.split(' ')[1] === 'b', fuente: g.fuente, previas: g.jug.filter(j => j.q === 'p').length },
  };
  await D.guardar('partidas', fila);
  G = null; ch = null;
  await olvidarCurso();
  if (irA) location.replace(`#/jugar/fin?p=${fila.id}`);
  analizar(fila.id);
}
// Análisis en segundo plano: sigue aunque cambies de pantalla
const analisis = new Map();   // id → { hechas, total, listo, error }
export const estadoAnalisis = id => analisis.get(id) || null;
export async function analizar(id) {
  if (analisis.get(id) && !analisis.get(id).listo && !analisis.get(id).error) return;
  const p = D.obtener('partidas', id), ej = p && C.leerPgn(p.pgn); if (!ej) return;
  const est = { hechas: 0, total: ej.jugadas.length + 1, listo: false, error: null };
  analisis.set(id, est);
  const avisarVista = () => { if (vista?.fin === id) pintarFin(); else if (vista?.partida === id) vista.alAnalizar?.(); };
  try {
    const a = await M.analizarPartida(ej.fen0, ej.jugadas.map(j => j.uci), p.color || 'white', { progreso: (h, t) => { est.hechas = h; est.total = t; avisarVista(); } });
    const q = D.obtener('partidas', id); if (!q || !a) return;
    q.analisis = a; q.analizada = true;
    await D.guardar('partidas', q);
    est.listo = true;
  } catch (e) { console.error(e); est.error = 'No se ha podido analizar en este dispositivo.'; }
  avisarVista();
}

// ---------------------------------------------------------------------
//  PANTALLAS
// ---------------------------------------------------------------------
const segm = (id, ops, actual) => `<div class="segmento jg-seg" id="${id}">${ops.map(([k, t]) => `<button type="button" data-k="${k}" class="${k === actual ? 'on' : ''}">${t}</button>`).join('')}</div>`;

// «Jugar contra el motor»: elegir color, rival, ritmo y apertura (o la práctica desde una posición)
export function vJugar(v, id, q) {
  if (id === 'partida') return vPartida(v);
  if (id === 'fin') return vFin(v, q.get('p'));
  const curso = cargar();
  if (q.get('repetir') && !curso) { empezar(cfg()); return; }
  const fuente = q.get('de') ? fuenteDe(q) : null;
  if (q.get('de') && !fuente) { C.aviso('No encuentro esa posición'); return C.ir('#/jugar'); }
  const c = cfg(), mi = eloActual();
  const aps = C.aperturas();
  const opsAp = aps.map(a => `<optgroup label="${a.color === 'black' ? '♚' : '♔'} ${esc(a.nombre)}">${(a.lineas || []).filter(l => l.tipo !== 'trampa').map(l =>
    `<option value="${a.id}|${l.id}"${c.apertura?.l === l.id ? ' selected' : ''}>${esc(l.nombre || C.tipoLinea(a, l))}</option>`).join('')}</optgroup>`).join('');
  v.innerHTML = `
    <div class="cab-vista"><a href="#/entrenar" class="btn-ico" aria-label="Volver">${C.ico('atras')}</a><h1>${fuente ? 'Practicar contra el motor' : 'Jugar contra el motor'}</h1></div>
    ${curso ? `<div class="tarjeta jg-curso"><b>Tienes una ${curso.tipo === 'partida' ? 'partida' : 'práctica'} a medias</b>
      <small>Contra Stockfish ${curso.elo} · ${curso.tc} · ${Math.ceil(curso.jug.length / 2)} jugadas</small>
      <div class="fila-btn"><a class="btn primario" href="#/jugar/partida">Seguir</a><button type="button" class="btn" id="jg-dejar">Abandonarla</button></div></div>` : ''}
    ${fuente ? `<div class="tarjeta jg-fuente"><div class="jg-dg">${diagrama({ fen0: fuente.fen, comentario0: '', formas0: [], jugadas: [] }, { orientacion: fuente.color })}</div>
      <div><b>${esc(fuente.titulo)}</b><small>Juegas con ${fuente.color === 'white' ? 'blancas' : 'negras'} desde aquí.</small>
      <p class="nota">Es una <b>práctica</b>: no cuenta para tu Elo ni va a tu lista. Al terminar, la analizas y conviertes tus errores en ejercicios.</p></div></div>` : ''}
    <form class="tarjeta jg-form" id="jg-form">
      ${fuente ? '' : `<p class="aj-sub">Con qué color</p>${segm('jg-color', [['white', '♔ Blancas'], ['black', '♚ Negras'], ['azar', 'Al azar']], c.color)}`}
      <p class="aj-sub">Tu rival</p>
      ${segm('jg-modo', [['elegido', 'Elo elegido'], ['mielo', `Mi Elo · ${eloMiRival()}`]], c.modo)}
      <div class="jg-elo" id="jg-elo-caja"${c.modo === 'mielo' ? ' hidden' : ''}>
        <input type="range" id="jg-elo" min="${M.ELO_MIN}" max="${M.ELO_MAX}" step="50" value="${M.redondearElo(c.elo)}" aria-label="Elo del motor">
        <b id="jg-elo-txt">${M.redondearElo(c.elo)}</b></div>
      <p class="nota" id="jg-mielo-txt"${c.modo === 'mielo' ? '' : ' hidden'}>${mi.n ? `Un rival de tu nivel: tu Elo contra el motor es <b>${mi.elo}</b>.` : 'Aún no tienes Elo contra el motor: empiezas en 0 y el rival, en 800.'}</p>
      <p class="aj-sub">Ritmo</p>
      ${segm('jg-ritmo', RITMOS, c.ritmo)}
      <div class="jg-pers" id="jg-pers"${c.ritmo === 'pers' ? '' : ' hidden'}>
        <label>Minutos <input type="number" id="jg-pm" min="1" max="180" value="${c.pers?.m || 15}" inputmode="numeric"></label>
        <label>Incremento (s) <input type="number" id="jg-pi" min="0" max="60" value="${c.pers?.i ?? 10}" inputmode="numeric"></label></div>
      ${fuente ? '' : `<p class="aj-sub">Empezar desde una apertura tuya <small>(opcional)</small></p>
      <select id="jg-ap"><option value="">Ninguna: el motor empieza como un humano</option>${opsAp}</select>
      <p class="nota">Si eliges una línea, juegas con su color y el motor sigue esa línea mientras dure.</p>`}
      <label class="check"><input type="checkbox" id="jg-lineas"${c.lineas ? ' checked' : ''}><span><b>El motor juega mis líneas</b><small>Mientras dure tu repertorio, contesta con las jugadas del rival de tus líneas (una al azar si hay varias). Cuando se acaba la teoría, juega por su cuenta.</small></span></label>
      <button class="btn primario jg-empezar" type="submit">${C.ico('motor', 'peq')} ${fuente ? 'Empezar la práctica' : 'Empezar la partida'}</button>
      <p class="nota">${fuente ? '' : 'Cuenta para tu Elo si juegas sin pistas y sin deshacer. La barra de evaluación no cuenta como ayuda. '}El Elo del motor es aproximado: no equivale exactamente al Elo de Lichess.</p>
    </form>`;
  const est = { color: c.color, modo: c.modo, ritmo: c.ritmo };
  v.querySelectorAll('.jg-seg').forEach(sg => sg.addEventListener('click', e => {
    const b = e.target.closest('[data-k]'); if (!b) return;
    sg.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    const k = { 'jg-color': 'color', 'jg-modo': 'modo', 'jg-ritmo': 'ritmo' }[sg.id]; est[k] = b.dataset.k;
    v.querySelector('#jg-elo-caja').hidden = est.modo === 'mielo';
    v.querySelector('#jg-mielo-txt').hidden = est.modo !== 'mielo';
    v.querySelector('#jg-pers').hidden = est.ritmo !== 'pers';
  }));
  const rango = v.querySelector('#jg-elo');
  rango.addEventListener('input', () => { v.querySelector('#jg-elo-txt').textContent = rango.value; });
  v.querySelector('#jg-dejar')?.addEventListener('click', async () => {
    const cuenta = curso.tipo === 'partida' && empezado();
    if (!confirm(cuenta ? '¿Abandonas la partida a medias? Cuenta como derrota.' : curso.tipo === 'partida' ? '¿Anulas la partida? Aún no habéis jugado los dos: no cuenta ni se guarda.' : '¿Dejas la práctica a medias? No se guarda.')) return;
    if (cuenta) { await terminar(ganaMotor(), 'abandono'); return; }
    await anular(); C.pintar();
  });
  v.querySelector('#jg-form').addEventListener('submit', async e => {
    e.preventDefault();
    if (cargar()) {
      const cuenta = G.tipo === 'partida' && empezado();
      if (!confirm(cuenta ? 'Tienes una partida a medias. ¿La abandonas (cuenta como derrota) y empiezas otra?' : 'Tienes una partida a medias. ¿La dejas y empiezas otra?')) return;
      if (cuenta) await terminar(ganaMotor(), 'abandono', false); else await anular();
    }
    const apv = v.querySelector('#jg-ap')?.value;
    const nueva = { color: est.color, modo: est.modo, elo: +rango.value, ritmo: est.ritmo, lineas: v.querySelector('#jg-lineas').checked,
      pers: { m: +v.querySelector('#jg-pm').value || 15, i: +v.querySelector('#jg-pi').value || 0 },
      apertura: apv ? { ap: apv.split('|')[0], l: apv.split('|')[1] } : null };
    if (fuente) { await empezar({ ...cfg(), ...nueva, apertura: null }, fuente); return; }
    await empezar(nueva);
  });
}
// La pantalla de la partida
function vPartida(v) {
  const g = cargar();
  if (!g) return C.ir('#/jugar');
  C.editar();   // que una sincronización no repinte la pantalla en mitad de la partida
  const nombreYo = (C.ajustes().lichess || '').trim() || 'Tú';
  v.innerHTML = `
    <div class="cab-vista"><a href="#/entrenar" class="btn-ico" aria-label="Volver">${C.ico('atras')}</a>
      <div class="ej-tit"><h1>${g.tipo === 'partida' ? 'Contra el motor' : 'Práctica'}</h1><small>${esc(g.fuente?.titulo || `Stockfish ${g.elo} · ${g.tc}${g.modo === 'mielo' ? ' · Mi Elo' : ''}`)}</small></div></div>
    <div class="jg-tarjeta" id="jg-tarjeta">
      <div class="jg-izq">
        <div class="jg-fila rival"><span class="jg-nombre">${C.ico('motor', 'peq')} Stockfish <small>${g.elo}</small></span><span class="jg-pensando" id="jg-pensando" hidden>pensando…</span><b class="jg-reloj" id="jg-reloj-m"></b></div>
        <p class="jg-rep vacio" id="jg-rep">&nbsp;</p>
        <div class="jg-tab-caja"><div class="jg-eval" id="jg-eval" hidden><i></i><span></span></div><div id="jg-tablero"></div></div>
        <div class="jg-fila yo"><span class="jg-nombre">${g.color === 'white' ? '♔' : '♚'} ${esc(nombreYo)} <small>${g.tipo === 'partida' ? eloActual(g.temporada).elo : 'práctica'}</small></span><b class="jg-reloj" id="jg-reloj-y"></b></div>
      </div>
      <div class="jg-der">
        <div class="jg-botones" id="jg-botones">
          <button type="button" class="btn" id="jg-pista">${C.ico('guia', 'peq')} Pista</button>
          <button type="button" class="btn" id="jg-deshacer">↶ Deshacer</button>
          <button type="button" class="btn" id="jg-barra">${C.ico('ojo', 'peq')} Barra</button>
          <button type="button" class="btn" id="jg-mas" aria-expanded="false">⋯</button>
        </div>
        <div class="jg-menu" id="jg-menu" hidden>
          <button type="button" class="btn peq" id="jg-tablas">½ Ofrecer tablas</button>
          <button type="button" class="btn peq" id="jg-girar">⇅ Girar el tablero</button>
          <button type="button" class="btn peq peligro" id="jg-abandonar">${g.tipo === 'partida' ? '⚑ Abandonar' : '⚑ Terminar aquí'}</button>
        </div>
        <div class="jg-aviso" id="jg-aviso" hidden></div>
        <p class="jg-sello" id="jg-sello"></p>
        <div class="jg-jugadas" id="jg-jugadas"></div>
      </div>
    </div>`;
  const tarjeta = v.querySelector('#jg-tarjeta');
  const tab = crearTableroJuego(v.querySelector('#jg-tablero'), {
    fen: ch.fen(), orientacion: g.color, color: g.color, pedirPromocion: C.pedirPromocion,
    // Debajo del tablero, siempre tu fila (con tu reloj); en el móvil, además, los botones
    caja: tarjeta, abajo: () => (v.querySelector('.jg-fila.yo')?.offsetHeight || 40) + (v.querySelector('#jg-botones')?.offsetHeight || 44) + 34,
    abajoLateral: () => (v.querySelector('.jg-fila.yo')?.offsetHeight || 40) + 30,
    alAjustar: (_l, lateral) => tarjeta.classList.toggle('con-columna', lateral),
    alMover: uci => { if (G && !G.fin && !G.pausa && deQuien() === 'y') aplicar(uci, 'y'); else pintar(); },
  });
  vista = { v, tab };
  const reloj = setInterval(() => { vigilarReloj(); pintarRelojes(); }, 200);
  const alOcultar = () => { if (document.visibilityState === 'hidden') { pararReloj(); guardarLocal(); guardarNube(); } else if (G && !G.fin) { arrancarReloj(); pintar(); if (deQuien() === 'm' && !pensando) turnoMotor(); } };
  document.addEventListener('visibilitychange', alOcultar);
  C.limpieza(() => {
    clearInterval(reloj); document.removeEventListener('visibilitychange', alOcultar);
    if (vista?.v === v) vista = null;
    token++; M.parar(); pensando = false;   // al salir, el motor deja de pensar; al volver, sigue
    tab.cerrar();
    if (G && !G.fin) { pararReloj(); guardarLocal(); guardarNube(); }
  });
  v.querySelector('#jg-pista').addEventListener('click', pedirPista);
  v.querySelector('#jg-deshacer').addEventListener('click', deshacer);
  v.querySelector('#jg-barra').addEventListener('click', verBarra);
  v.querySelector('#jg-tablas').addEventListener('click', tablas);
  v.querySelector('#jg-abandonar').addEventListener('click', abandonar);
  v.querySelector('#jg-girar').addEventListener('click', () => tab.girar());
  v.querySelector('#jg-mas').addEventListener('click', e => { const m = v.querySelector('#jg-menu'); m.hidden = !m.hidden; e.currentTarget.setAttribute('aria-expanded', !m.hidden); });
  v.querySelector('#jg-aviso').addEventListener('click', e => {
    const b = e.target.closest('[data-acc]'); if (!b) return;
    if (b.dataset.acc === 'seguir') seguir();
    else if (b.dataset.acc === 'deshacer') deshacer();
  });
  M.preparar();
  if (G.ritmo && G.act && ahora() - Date.parse(G.act) > 5000 && G.jug.some(j => j.q !== 'p')) C.aviso('Sigues donde lo dejaste: el reloj se para mientras estás fuera');
  arrancarReloj();
  pintar();
  if (deQuien() === 'm') turnoMotor();
}

function pintarRelojes() {
  if (!vista || !G || !vista.v.isConnected) return;
  const fmt = ms => { if (ms == null) return ''; const s = Math.ceil(ms / 1000); return s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : ms < 10000 ? (ms / 1000).toFixed(1) : `0:${String(s).padStart(2, '0')}`; };
  for (const q of ['y', 'm']) {
    const el = vista.v.querySelector('#jg-reloj-' + q); if (!el) continue;
    const ms = quedan(q);
    el.textContent = G.ritmo ? fmt(ms) : '';
    el.hidden = !G.ritmo;
    el.classList.toggle('activo', !G.fin && !G.pausa && deQuien() === q && !!G.desde);
    el.classList.toggle('poco', G.ritmo && ms < 20000);
  }
}

// Repinta lo que cambia (tablero, avisos, jugadas, sello)
function pintar() {
  if (!vista || !G || !vista.v.isConnected || vista.fin) return;
  const { v, tab } = vista, ultima = G.jug.at(-1);
  const mio = !G.fin && !G.pausa && deQuien() === 'y';
  const formas = [];
  if (pistaEst && pistaEst.fen === ch.fen() && pistaEst.nivel >= 2 && pistaEst.mejor?.uci) formas.push({ orig: pistaEst.mejor.uci.slice(0, 2), dest: pistaEst.mejor.uci.slice(2, 4), brush: 'blue' });
  tab.poner({ fen: ch.fen(), ultima: ultima?.u || null, mio, formas });
  v.querySelector('#jg-pensando').hidden = !pensando;
  // «📖 En tu línea…»
  const rep = v.querySelector('#jg-rep');
  const ent = indiceRep(G.color).get(clavePos(ch.fen()));
  if (ent?.length && !G.pausa) {
    const e = (G.linea0 && ent.find(x => x.l?.id === G.linea0.l)) || ent.find(x => x.l?.tipo === 'principal') || ent[0];
    const sig = e.ej.jugadas.slice(e.k, e.k + 3).map((j, i) => etiquetaCorta(G.jug.length + i, j.san)).join(' ');
    rep.innerHTML = `📖 En tu línea: <b>${esc(sig)}</b>`; rep.classList.remove('vacio');
  } else if (!G.pausa && G.jug.length && indiceRep(G.color).get(clavePos(fenAntes(1)))?.some(x => x.uci === ultima?.u)) {
    rep.innerHTML = '📖 Fin de tu línea: desde aquí, terreno tuyo'; rep.classList.remove('vacio');
  } else { rep.innerHTML = '&nbsp;'; rep.classList.add('vacio'); }   // guarda su sitio: el tablero no salta
  // Pausa de repertorio, pista, error del motor
  const av = v.querySelector('#jg-aviso');
  if (errorMotor) { av.className = 'jg-aviso mal'; av.innerHTML = `<p>${esc(errorMotor)}</p>`; av.hidden = false; }
  else if (G.pausa) {
    const enlace = G.pausa.l ? `#/linea/${G.pausa.ap}?l=${G.pausa.l}` : `#/apertura/${G.pausa.ap}`;
    av.className = 'jg-aviso ' + G.pausa.tipo;
    av.innerHTML = `<p><b>${G.pausa.tipo === 'yo' ? '📖 Fuera de tu repertorio' : '📖 Terreno nuevo'}</b> ${esc(G.pausa.texto)}</p>
      <div class="fila-btn"><button type="button" class="btn primario peq" data-acc="seguir">Seguir</button><a class="btn peq" href="${enlace}">Ver mi línea</a>
      <button type="button" class="btn peq" data-acc="deshacer">↶ Deshacer <small>(ayuda)</small></button></div>`;
    av.hidden = false;
  } else if (pistaEst && pistaEst.fen === ch.fen()) {
    av.className = 'jg-aviso pista';
    av.innerHTML = pistaEst.cargando ? '<p>Pensando una pista…</p>' : `<p>💡 ${esc(pistaEst.frase || 'Pista')}${pistaEst.nivel >= 2 ? ' <b>La flecha azul es la mejor jugada.</b>' : ' <small>(Pide otra pista para ver la jugada.)</small>'}</p>`;
    av.hidden = false;
  } else av.hidden = true;
  // Barra de evaluación (unos segundos)
  const ev = v.querySelector('#jg-eval');
  if (barraHasta > ahora()) {
    ev.hidden = false;
    if (barraCp == null) { ev.querySelector('span').textContent = '…'; ev.querySelector('i').style.width = '50%'; }
    else {
      const w = M.probGanar(barraCp);
      ev.querySelector('i').style.width = `${w}%`;
      ev.querySelector('span').textContent = Math.abs(barraCp) >= 9000 ? (barraCp > 0 ? 'Mate (blancas)' : 'Mate (negras)') : `${barraCp > 0 ? '+' : barraCp < 0 ? '−' : ''}${Math.abs(barraCp / 100).toFixed(1).replace('.', ',')}`;
    }
  } else ev.hidden = true;
  // Botones
  v.querySelector('#jg-pista').disabled = !mio;
  v.querySelector('#jg-deshacer').disabled = !G.jug.some(j => j.q === 'y');
  // Sello de ayudas
  const a = G.ayudas, partes = [a.pistas && `${a.pistas} ${a.pistas === 1 ? 'pista' : 'pistas'}`, a.deshechas.length && `${a.deshechas.length} ${a.deshechas.length === 1 ? 'deshecha' : 'deshechas'}`].filter(Boolean);
  v.querySelector('#jg-sello').innerHTML = G.tipo !== 'partida' ? '<span>Práctica: no cuenta para tu Elo</span>'
    : partes.length ? `<span class="con-ayuda">${partes.join(' · ')}: ya no cuenta para tu Elo</span>${a.barra ? ` · barra vista ${a.barra} ${a.barra === 1 ? 'vez' : 'veces'}` : ''}`
    : `<span class="sin-ayuda">Sin ayudas: cuenta para tu Elo</span>${a.barra ? ` · barra vista ${a.barra} ${a.barra === 1 ? 'vez' : 'veces'}` : ''}`;
  // Jugadas
  const lista = v.querySelector('#jg-jugadas');
  const negras = G.fen0.split(' ')[1] === 'b';
  lista.innerHTML = G.jug.map((j, i) => { const blanca = (i % 2 === 0) !== negras, n = Math.floor((i + (negras ? 1 : 0)) / 2) + (+G.fen0.split(' ')[5] || 1);
    return `${blanca ? `<i>${n}.</i>` : i === 0 ? `<i>${n}…</i>` : ''}<span class="${j.q === 'p' ? 'previa' : ''}${i === G.jug.length - 1 ? ' ult' : ''}">${esc(verSan(j.s))}</span>`; }).join(' ');
  lista.scrollTop = lista.scrollHeight;
  pintarRelojes();
}
const etiquetaCorta = (ply, san) => `${ply % 2 === 0 ? Math.floor(ply / 2) + 1 + '.' : ''}${verSan(san)}`;
// La posición de hace k jugadas
function fenAntes(k) { const c = new Chess(G.fen0); G.jug.slice(0, G.jug.length - k).forEach(j => c.move({ from: j.u.slice(0, 2), to: j.u.slice(2, 4), promotion: j.u[4] || undefined })); return c.fen(); }

// ---------------------------------------------------------------------
//  LA TARJETA DE RESULTADO (como la del Desafío) y el análisis
// ---------------------------------------------------------------------
function vFin(v, id) {
  const p = id && D.obtener('partidas', id);
  if (!p) return C.ir('#/jugar');
  vista = { v, fin: id };
  C.limpieza(() => { if (vista?.v === v) vista = null; });
  if (!p.analisis && !estadoAnalisis(id)) analizar(id);
  pintarFin();
}
function pintarFin() {
  const { v, fin: id } = vista || {}; if (!v?.isConnected) return;
  const p = D.obtener('partidas', id); if (!p) return;
  const j = p.juego || {}, res = PA.miResultado(p), a = j.ayudas || {};
  const titulo = { victoria: '¡Victoria!', tablas: 'Tablas', derrota: 'Derrota' }[res] || 'Terminada';
  const sello = [a.pistas && `${a.pistas} ${a.pistas === 1 ? 'pista' : 'pistas'}`, a.deshechas?.length && `${a.deshechas.length} ${a.deshechas.length === 1 ? 'deshecha' : 'deshechas'} (${a.deshechas.map(verSan).join(', ')})`].filter(Boolean).join(' · ');
  const est = estadoAnalisis(id), an = p.analisis;
  const mias = an ? an.e.filter(x => esMiaP(p, x.ply)) : [];
  const n = t => mias.filter(x => x.t === t).length;
  const momentos = D.lista('momentos').filter(m => m.partida_id === id);
  const porConvertir = mias.filter(x => x.t !== 'i' && !momentos.some(m => m.ply === x.ply));
  const dif = j.eloDespues - j.eloAntes;
  v.innerHTML = `
    <div class="cab-vista"><a href="#/entrenar" class="btn-ico" aria-label="Volver">${C.ico('atras')}</a><h1 class="oculto">Resultado</h1></div>
    <div class="rep-final desafio-fin jg-final ${res || ''}">
      <span class="etq">${C.ico('motor', 'peq')} ${j.tipo === 'partida' ? 'Contra el motor' : 'Práctica'} · Stockfish ${j.eloMotor} · ${esc(j.ritmo || '')}</span>
      <h2>${titulo}</h2>
      <p class="rep-msg">${esc(MOTIVOS[j.motivo] || '')}${p.apertura ? ` · ${esc(p.apertura)}` : ''}</p>
      ${j.tipo === 'partida' ? (j.cuenta
        ? `<div class="rep-nota jg-elo-fin"><span>Tu Elo contra el motor</span><b>${j.eloAntes} → ${j.eloDespues}</b><small class="${dif > 0 ? 'ok' : dif < 0 ? 'ko' : ''}">${dif > 0 ? '+' : dif < 0 ? '−' : '±'}${Math.abs(dif)}</small></div>`
        : `<p class="jg-sello-fin">${esc(sello)} · no cuenta para tu Elo (sigue en ${j.eloAntes})</p>`)
        : `<p class="nota">Práctica${j.fuente?.titulo ? ` · ${esc(j.fuente.titulo)}` : ''}: no cuenta para tu Elo${sello ? ` · ${esc(sello)}` : ''}.</p>`}
      ${a.barra ? `<p class="nota">Barra vista ${a.barra} ${a.barra === 1 ? 'vez' : 'veces'}.</p>` : j.tipo === 'partida' ? '<p class="nota">Sin mirar la barra.</p>' : ''}
      <h3 class="sec">El análisis de Stockfish</h3>
      ${an ? `<div class="err-cifras">
          <div class="ev-b"><b>${n('b')}</b><span>${n('b') === 1 ? 'error grave' : 'errores graves'}</span></div>
          <div class="ev-m"><b>${n('m')}</b><span>${n('m') === 1 ? 'error' : 'errores'}</span></div>
          <div class="ev-i"><b>${n('i')}</b><span>${n('i') === 1 ? 'imprecisión' : 'imprecisiones'}</span></div>
          ${an.prec?.yo != null ? `<div><b>${Math.round(an.prec.yo)}%</b><span>precisión</span></div>` : ''}</div>
          ${an.prec?.rival != null ? `<p class="nota">Precisión del motor: ${Math.round(an.prec.rival)}%.</p>` : ''}`
        : est?.error ? `<p class="nada peq">${esc(est.error)}</p>`
        : `<div class="progreso-barra grande"><span style="width:${est ? Math.round(est.hechas / Math.max(1, est.total) * 100) : 0}%"></span></div><p class="nota">Analizando aquí mismo, sin red… ${est ? `${est.hechas} de ${est.total} posiciones` : ''}</p>`}
      <div class="botones col rep-accion">
        ${an && porConvertir.length ? `<button type="button" class="btn primario" id="jg-conv">${C.ico('mas', 'peq')} Convertir mis errores en ejercicios (${porConvertir.length})</button>` : ''}
        <a class="btn${an && !porConvertir.length ? ' primario' : ''}" href="#/partida/${id}">Ver la partida analizada</a>
        ${j.tipo === 'partida' ? `<a class="btn" href="#/jugar?repetir=1&otra=${Date.now()}">Otra igual</a><a class="btn" href="#/jugar">Cambiar</a>`
          : `${j.fuente?.href ? `<a class="btn" href="${esc(j.fuente.href)}">Volver a ${j.fuente.de === 'linea' ? 'la línea' : j.fuente.de === 'ejemplo' ? 'el ejercicio' : 'la partida'}</a>` : ''}`}
      </div>
      ${an && porConvertir.length ? '<p class="nota">Pasan a ejercicios con la jugada buena de Stockfish, sin tick: revísalos y ponles el tick tú.</p>' : ''}
    </div>`;
  v.querySelector('#jg-conv')?.addEventListener('click', async e => {
    e.currentTarget.disabled = true;
    const ej = C.leerPgn(p.pgn); let k = 0;
    for (const x of porConvertir) if (await C.convertirError(p, ej, x)) k++;
    C.aviso(`${k} ${k === 1 ? 'ejercicio creado' : 'ejercicios creados'}: revisa su ficha y su tipo, y escribe «Qué pasó»`);
    pintarFin();
  });
}
// ¿Es tuya la jugada «ply»? (una práctica puede empezar con negras)
export const esMiaP = (p, k) => ((k % 2 === 0) !== !!p.juego?.bn) === (p.color !== 'black');

// ---------------------------------------------------------------------
//  ENTRENAR: el bloque «Jugar contra el motor»
// ---------------------------------------------------------------------
export function bloqueEntrenar() {
  const curso = cargar(), c = cfg(), mi = eloActual(), ps = partidasMotor();
  const rival = c.modo === 'mielo' ? `Mi Elo (${eloMiRival()})` : M.redondearElo(c.elo);
  const ritmo = c.ritmo === 'pers' ? `${c.pers?.m || 15}+${c.pers?.i ?? 0}` : c.ritmo === 'sin' ? 'sin reloj' : c.ritmo;
  const dato = ps.length ? `Tu Elo: ${mi.elo} · ${ps.length} ${ps.length === 1 ? 'partida' : 'partidas'}` : 'Tu Elo empieza en 0';
  const acciones = curso ? `<a class="btn primario peq" href="#/jugar/partida">Seguir la partida</a>`
    : datosMotor().ult ? `<a class="btn primario peq" href="#/jugar?repetir=1">Repetir: ${rival} · ${ritmo} · ${colorTxt(c.color)}</a><a class="btn peq" href="#/jugar">Elegir</a>`
    : '<a class="btn primario peq" href="#/jugar">Elegir y jugar</a>';
  return { dato, acciones };
}

// ---------------------------------------------------------------------
//  ESTADÍSTICAS (Mi progreso → Contra el motor)
// ---------------------------------------------------------------------
export function htmlEstadisticas() {
  const t = temporadaActual(), mi = eloActual(t), ps = partidasMotor().sort((a, b) => fin(a).localeCompare(fin(b)));
  if (!ps.length) return `<div class="tarjeta dia vacia"><span class="etq">Contra el motor</span><h2>Aún no has jugado</h2><p>Juega contra Stockfish desde Entrenar. Tu Elo contra el motor empieza en 0: subirá rápido al principio y luego se estabiliza.</p>
    <div class="fila-btn"><a class="btn primario" href="#/jugar">Jugar contra el motor</a></div></div>`;
  const sinAyuda = ps.filter(p => !p.juego?.ayudas?.pistas && !p.juego?.ayudas?.deshechas?.length);
  const barra = ps.map(p => p.juego?.ayudas?.barra || 0);
  let racha = 0; for (let i = barra.length - 1; i >= 0 && !barra[i]; i--) racha++;
  const tramos = [['Hasta 1000', 0, 1000], ['1000–1399', 1000, 1400], ['1400–1799', 1400, 1800], ['1800 o más', 1800, 9999]];
  const filaRes = ([nom, de, a]) => { const l = ps.filter(p => p.elo_rival >= de && p.elo_rival < a); if (!l.length) return '';
    const v = l.filter(p => PA.miResultado(p) === 'victoria').length, tb = l.filter(p => PA.miResultado(p) === 'tablas').length, d = l.length - v - tb;
    return `<tr><td>${nom}</td><td>${l.length}</td><td class="ok">${v}</td><td>${tb}</td><td class="ko">${d}</td><td>${Math.round((v + tb / 2) / l.length * 100)} %</td></tr>`; };
  const temps = temporadas();
  return `
    <h3 class="sec">Tu Elo contra el motor <small>temporada ${t}</small></h3>
    <div class="tarjeta jg-est">
      <div class="elo-casillas"><div class="elo-cas"><span class="elo-cas-t">Ahora</span><b>${mi.elo}</b><small>${mi.n} ${mi.n === 1 ? 'partida que cuenta' : 'partidas que cuentan'}</small></div>
        <div class="elo-cas"><span class="elo-cas-t">Sin ayudas</span><b>${sinAyuda.length}</b><small>de ${ps.length} ${ps.length === 1 ? 'partida' : 'partidas'}</small></div></div>
      ${mi.serie.length >= 2 ? graficaMotor(mi.serie) : '<p class="nota">La gráfica sale cuando tengas dos partidas que cuenten.</p>'}
      <p class="nota">K = 40 las primeras 30 partidas de la temporada; después, 20. El Elo del motor es aproximado: no equivale exactamente al Elo de Lichess.</p>
    </div>
    <h3 class="sec">Resultados por Elo del rival</h3>
    <div class="tarjeta"><table class="jg-tabla"><thead><tr><th>Rival</th><th>Partidas</th><th>Ganadas</th><th>Tablas</th><th>Perdidas</th><th>Puntos</th></tr></thead><tbody>${tramos.map(filaRes).join('')}</tbody></table></div>
    <h3 class="sec">La barra de evaluación</h3>
    <div class="tarjeta jg-est"><div class="elo-casillas">
      <div class="elo-cas"><span class="elo-cas-t">Media</span><b>${(barra.reduce((s, x) => s + x, 0) / barra.length).toFixed(1).replace('.', ',')}</b><small>veces por partida</small></div>
      <div class="elo-cas"><span class="elo-cas-t">Sin mirarla</span><b>${barra.filter(x => !x).length}</b><small>de ${barra.length} partidas</small></div>
      <div class="elo-cas"><span class="elo-cas-t">Racha</span><b>${racha}</b><small>${racha === 1 ? 'partida seguida' : 'partidas seguidas'} sin barra</small></div></div></div>
    <h3 class="sec">Temporadas</h3>
    <div class="tarjeta">${temps.length > 1 ? `<div class="lista">${temps.slice(0, -1).map(x => { const e = eloActual(x.n); return `<div class="fila-c"><span class="fila-txt"><b>Temporada ${x.n}</b><small>Terminó con ${e.elo} · ${e.n} ${e.n === 1 ? 'partida' : 'partidas'}</small></span></div>`; }).join('')}</div>` : ''}
      <p class="nota">¿Quieres medirte otra vez desde cero? Se cierra esta temporada (se guarda su historial) y empiezas otra en 0.</p>
      <button type="button" class="btn" id="jg-temporada">Empezar de 0 otra vez</button></div>`;
}
function graficaMotor(serie) {
  const vals = serie.map(x => x[1]), lo = Math.floor(Math.min(0, ...vals) / 100) * 100, hi = Math.ceil((Math.max(...vals) + 50) / 100) * 100;
  const X = i => (serie.length === 1 ? 50 : i / (serie.length - 1) * 100), Y = e => 100 - (e - lo) / Math.max(1, hi - lo) * 100;
  return `<div class="elo-graf jg-graf"><div class="eg-plano" role="img" aria-label="Tu Elo contra el motor, partida a partida">
      <span class="gl-y" style="top:0">${hi}</span><span class="gl-y" style="top:100%">${lo}</span>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none"><path class="eg-trazo jg-trazo" d="${serie.map(([, e], i) => `${i ? 'L' : 'M'}${X(i).toFixed(2)},${Y(e).toFixed(2)}`).join(' ')}"/></svg>
      <i class="eg-fin jg-fin-pt" style="left:${X(serie.length - 1)}%;top:${Y(vals.at(-1))}%"></i></div>
    <div class="gb-eje eg-eje"><span>1.ª partida</span><span>${serie.length}.ª</span></div></div>`;
}
export function montarEstadisticas(v) {
  v.querySelector('#jg-temporada')?.addEventListener('click', async () => {
    const mi = eloActual();
    if (!confirm(`Se cierra la temporada ${temporadaActual()} con ${mi.elo} de Elo (se guarda su historial) y empiezas otra en 0. ¿Seguro?`)) return;
    if (!confirm('¿De verdad? Tu Elo contra el motor vuelve a 0.')) return;
    await nuevaTemporada();
    C.aviso('Temporada nueva: tu Elo contra el motor empieza en 0');
    C.pintar(true);
  });
}

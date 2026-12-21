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
import { reglas, fen960, al960Azar } from './freestyle.js';
import * as NA from './aperturas.js';
import { FEN_INICIAL, crearTableroJuego, verSan, diagrama, efecto, escapar as esc, material } from './tablero.js';

// Lo que viene de app.js (iconos, avisos, ajustes, repertorio…)
let C = null;
export function iniciar(ctx) { C = ctx; }

// ---------------------------------------------------------------------
//  Configuración: la última se recuerda (para «Repetir»)
// ---------------------------------------------------------------------
export const RITMOS = [['sin', 'Sin reloj'], ['1+0', '1+0'], ['3+0', '3+0'], ['3+2', '3+2'], ['5+0', '5+0'], ['5+3', '5+3'], ['10+0', '10+0'], ['10+5', '10+5'], ['pers', 'Personalizado']];
const DEF = { color: 'white', modo: 'elegido', elo: 1200, ritmo: '5+3', pers: { m: 15, i: 10 }, lineas: true, apertura: null, variante: 'clasico', pos960: null };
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
// (6.22.0) CLÁSICO o FREESTYLE (ajedrez 960). Cada uno, en su cajón: sus temporadas, su Elo
// (también desde 800), su lista y sus estadísticas. Un solo selector, que se recuerda, decide
// qué ves en jugar, en la lista y en Mi progreso. Las del Freestyle llevan juego.freestyle.
const LVAR = 'mdp-variante';
let VAR = (() => { try { return localStorage.getItem(LVAR) === 'freestyle' ? 'freestyle' : 'clasico'; } catch { return 'clasico'; } })();
export const variante = () => VAR;
export const ponerVariante = v => { VAR = v === 'freestyle' ? 'freestyle' : 'clasico'; try { localStorage.setItem(LVAR, VAR); } catch { /* nada */ } };
export const esFreestyle = p => !!p?.juego?.freestyle;
// Hacer algo con la variante de una partida (sin cambiar la que ves)
function conVar(v, fn) { const antes = VAR; VAR = v; try { return fn(); } finally { VAR = antes; } }
const datosVar = () => (VAR === 'freestyle' ? datosMotor().fs || {} : datosMotor());
const guardarVar = cambios => (VAR === 'freestyle' ? guardarMotor({ fs: { ...(datosMotor().fs || {}), ...cambios } }) : guardarMotor(cambios));
// Temporadas: [{ n, desde, nombre }] y cuál juegas ahora («activa»). Puedes volver a una cerrada,
// ponerles nombre o borrarlas (con sus partidas). El número n es interno: lo que ves es su nombre.
const T0 = [{ n: 1, desde: '2000-01-01T00:00:00.000Z', nombre: null }];
export const temporadas = () => { const t = datosVar().temporadas; return t?.length ? t : T0; };
export const temporadaActual = () => { const t = temporadas(), a = datosVar().activa; return t.some(x => x.n === a) ? a : t.at(-1).n; };
export const nombreTemporada = n => temporadas().find(x => x.n === n)?.nombre || `Temporada ${n}`;
export const delMotor = () => D.lista('partidas').filter(p => p.origen === 'motor' && esFreestyle(p) === (VAR === 'freestyle'));
export const partidasMotor = () => delMotor().filter(p => p.juego?.tipo === 'partida');
// Para las estadísticas: sin las amistosas (las de prueba, o cuando juegas cansado)
export const paraEstadisticas = () => partidasMotor().filter(p => !p.juego?.amistosa);
const puntos = p => ({ victoria: 1, tablas: 0.5, derrota: 0 })[PA.miResultado(p)] ?? 0;
export const fin = p => p.juego?.fin || p.editado_en || '';
export const contadas = (t = temporadaActual()) => partidasMotor().filter(p => p.juego?.cuenta && !p.juego?.amistosa && (p.juego.temporada || 1) === t).sort((a, b) => fin(a).localeCompare(fin(b)));
// TU ELO, rehecho partida a partida. Cada temporada empieza en 800 (lo más flojo de Stockfish)
// y desde la primera partida va la regla normal (motor.js): K = 40 hasta la 30.ª y luego K = 20.
// Así, ganar a Stockfish 800 suma unos 20 y perder resta otros tantos: cuesta subir, como debe ser.
// (Sin Elo provisional, a petición de Manuel: ganar una a 800 no debe ponerte en 1200.)
export const ELO_INICIAL = 800;
export const PROVISIONALES = 0;   // ya no hay provisionales (se deja por los textos que lo miran)
export function eloActual(t = temporadaActual(), extra = []) {
  let elo = ELO_INICIAL, n = 0, mejor = 0; const serie = [], porId = new Map();
  for (const p of [...contadas(t), ...extra]) {
    const antes = elo;
    elo = M.eloNuevo(elo, p.juego.eloMotor, puntos(p), n); n++;
    mejor = Math.max(mejor, elo);
    serie.push([fin(p), elo]); porId.set(p.id, { antes, despues: elo, prov: false });
  }
  return { elo, n, serie, porId, mejor, provisional: false };
}
// Tu Elo de la temporada (800 si aún no has jugado ninguna que cuente)
export const eloTxt = (t = temporadaActual()) => `${eloActual(t).elo}`;
export const eloDe = p => conVar(esFreestyle(p) ? 'freestyle' : 'clasico', () => eloActual(p.juego?.temporada || 1).porId.get(p.id) || null);
async function guardarTemps(lista, activa) { await guardarVar({ temporadas: lista, activa }); }
export async function nuevaTemporada() {
  const t = temporadas(), n = Math.max(...t.map(x => x.n)) + 1;
  await guardarTemps([...t, { n, desde: new Date().toISOString(), nombre: null }], n);
}
export async function seguirTemporada(n) { await guardarTemps(temporadas(), n); }
export async function renombrarTemporada(n, nombre) { await guardarTemps(temporadas().map(x => (x.n === n ? { ...x, nombre: (nombre || '').trim() || null } : x)), temporadaActual()); }
// Lo que se borraría: sus partidas y prácticas, y los ejercicios que salieron de ellas
export function deTemporada(n) {
  const ps = delMotor().filter(p => (p.juego?.temporada || 1) === n);
  const ids = new Set(ps.map(p => p.id));
  return { ps, ms: D.lista('momentos').filter(m => ids.has(m.partida_id)) };
}
export async function borrarTemporada(n) {
  const { ps, ms } = deTemporada(n);
  for (const m of ms) await D.borrar('momentos', m.id);
  for (const p of ps) await D.borrar('partidas', p.id);
  let t = temporadas().filter(x => x.n !== n);
  if (!t.length) t = [{ n: n + 1, desde: new Date().toISOString(), nombre: null }];   // siempre hay una
  const activa = temporadaActual() === n ? t.at(-1).n : temporadaActual();
  await guardarTemps(t, activa);
}
// El rival con «Mi Elo»: tu Elo redondeado a 50 (al empezar, 800)
export const eloMiRival = () => { const e = eloActual(); return e.n ? M.redondearElo(Math.max(M.ELO_MIN, e.elo)) : M.ELO_MIN; };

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
// Las entradas de tu repertorio en una posición (en «Jugar mis líneas», solo las de esa apertura y sus ramas)
function repEnt(fen) {
  const ent = indiceRep(G.color).get(clavePos(fen));
  if (!ent?.length || !G.ml) return ent;
  const r = ent.filter(e => G.ml.aps.includes(e.a.id));
  return r.length ? r : null;
}

// ---------------------------------------------------------------------
//  (6.25.0) «JUGAR MIS LÍNEAS»: desde la jugada 1, como en una partida y sin chuleta.
//  Stockfish contesta con tus líneas (primero las que menos has jugado) y, si quieres,
//  te pone a prueba saliéndose con una jugada que no tienes. Cada salida se evalúa y,
//  al terminar, «Tu repertorio en esta partida» te propone qué hacer con ella.
// ---------------------------------------------------------------------
// La apertura y todas sus ramas
function familia(id) {
  const todas = C.aperturas(), ids = [id];
  for (let i = 0; i < ids.length; i++) for (const a of todas) if (a.padre_id === ids[i] && !ids.includes(a.id)) ids.push(a.id);
  return ids;
}
// Cuántas veces has jugado cada línea de esta apertura en «Jugar mis líneas»
function vecesLineas(ap) {
  const n = {};
  for (const p of D.lista('partidas')) if (p.juego?.misLineas?.ap === ap) for (const l of p.juego.misLineas.lineas || []) n[l] = (n[l] || 0) + 1;
  return n;
}
// El Elo de Stockfish para jugar tus líneas: tu Elo de Lichess más bajo (rápidas o blitz) menos 100;
// sin él, tu Elo contra Stockfish menos 100. Lo puedes cambiar al empezar.
export function eloLineas() {
  const l = C.eloLichessBajo?.();
  return M.redondearElo((l || conVar('clasico', () => eloMiRival())) - 100);
}
const nombreLinea = e => { const n = e.l ? e.l.nombre || C.tipoLinea(e.a, e.l) : e.a.nombre; return e.a.id !== G.ml.ap && e.l ? `${e.a.nombre} · ${n}` : n; };
const evTxt = x => (x == null ? '…' : `${x > 0 ? '+' : x < 0 ? '−' : ''}${Math.abs(x).toFixed(1).replace('.', ',')}`);
// La evaluación desde tu lado, en peones (con negras, positivo es bueno para ti)
async function evMia(fen) {
  const cp = await M.evaluar(fen); if (cp == null) return null;
  return Math.max(-10, Math.min(10, (G.color === 'white' ? cp : -cp) / 100));
}
// Cómo quedó una salida: tu línea frente a lo que se jugó
const VEREDICTO = {
  yo: d => (d > 0.3 ? 'mejor' : d >= -0.3 ? 'igual' : d > -1 ? 'imprecision' : 'error'),
  rival: d => (d > 0.3 ? 'floja' : d >= -0.3 ? 'igual' : 'fuerte'),
};
export const TXT_VEREDICTO = {
  mejor: 'mejor que tu línea', igual: 'igual de buena', imprecision: 'imprecisión de apertura (menos de un peón)', error: 'error de apertura (un peón o más)',
  floja: 'una jugada floja: se puede castigar', fuerte: 'más fuerte de lo que esperabas',
};
const pendSal = [];   // evaluaciones de salidas en curso (al terminar, se esperan)
function evaluarSalida(s) { const pr = evaluarSalida0(s); pendSal.push(pr); pr.finally(() => pendSal.splice(pendSal.indexOf(pr), 1)); }
async function evaluarSalida0(s) {
  try {
    const c = reglas(s.fenAntes); c.move({ from: s.esperado.uci.slice(0, 2), to: s.esperado.uci.slice(2, 4), promotion: s.esperado.uci[4] || undefined });
    const d = reglas(s.fenAntes); d.move({ from: s.uci.slice(0, 2), to: s.uci.slice(2, 4), promotion: s.uci[4] || undefined });
    s.evLinea = await evMia(c.fen());
    s.evJugada = await evMia(d.fen());
    if (s.evLinea != null && s.evJugada != null) s.veredicto = VEREDICTO[s.quien](s.evJugada - s.evLinea);
    if (s.quien === 'rival' && s.veredicto === 'floja') { const b = await M.mejorJugada(d.fen()); s.castigo = b?.uci ? M.sanes(d.fen(), [b.uci])[0] : null; }
  } catch { /* sin evaluación: la tarjeta lo dice */ }
  guardarLocal(); pintar();
}
// «Que me ponga a prueba»: una jugada que no tienes en tus líneas. Con Lichess conectado, de las que
// juega de verdad la gente de tu nivel (su base de partidas); si no, una buena de Stockfish.
const TRAMOS_ELO = [0, 1000, 1200, 1400, 1600, 1800, 2000, 2200, 2500];
function legal(fen, uci) {
  const c = reglas(fen);
  try { c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || undefined }); return uci; } catch { /* quizá un enroque «rey a la torre» */ }
  const ali = { e1h1: 'e1g1', e1a1: 'e1c1', e8h8: 'e8g8', e8a8: 'e8c8' }[uci];
  if (ali) { try { reglas(fen).move({ from: ali.slice(0, 2), to: ali.slice(2, 4) }); return ali; } catch { /* nada */ } }
  return null;
}
async function pruebaSalida(fen, ent) {
  const mias = new Set(ent.map(e => e.uci));
  const tok = C.tokenLichess?.();
  if (tok && navigator.onLine) {
    try {
      const yo = G.elo + 100, tramos = TRAMOS_ELO.filter(t => t >= yo - 300 && t <= yo + 100);
      const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 4000);
      const r = await fetch(`https://explorer.lichess.ovh/lichess?${new URLSearchParams({ variant: 'standard', fen, speeds: 'blitz,rapid,classical', ratings: (tramos.length ? tramos : [1400, 1600]).join(','), moves: '12', topGames: '0', recentGames: '0' })}`,
        { headers: { Authorization: 'Bearer ' + tok }, signal: ctl.signal });
      clearTimeout(t);
      if (r.ok) {
        const j = await r.json(), n = m => (m.white || 0) + (m.draws || 0) + (m.black || 0);
        const total = (j.moves || []).reduce((a, m) => a + n(m), 0);
        const cands = (j.moves || []).map(m => ({ uci: legal(fen, m.uci), n: n(m) })).filter(m => m.uci && !mias.has(m.uci) && m.n >= Math.max(3, total * 0.03));
        if (cands.length) {
          let x = Math.random() * cands.reduce((a, m) => a + m.n, 0);
          for (const m of cands) { x -= m.n; if (x <= 0) return { uci: m.uci, de: 'lichess', partidas: m.n }; }
        }
      } else G.ml.lichess = r.status;   // para saber si Lichess no deja (401: falta el permiso)
    } catch { /* sin respuesta: Stockfish */ }
  }
  const r = await M.buscar({ fen, multipv: 5, depth: 12 });
  const cands = r.lineas.filter(x => x.pv?.length).map(x => ({ uci: x.pv[0], cp: M.cpDe(x) }));
  const buenas = cands.filter(x => !mias.has(x.uci) && cands[0].cp - x.cp <= 60);
  return buenas.length ? { uci: buenas[Math.floor(Math.random() * buenas.length)].uci, de: 'stockfish' } : null;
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
  ch = reglas(G.fen0);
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
export async function empezar(c, fuente = null, { recordar = true } = {}) {
  const tipo = fuente ? 'practica' : 'partida';
  // Freestyle: solo partidas (las prácticas salen de tus posiciones clásicas)
  const fs = !fuente && c.variante === 'freestyle';
  if (fs) c = { ...c, apertura: null, lineas: false };
  ponerVariante(fs ? 'freestyle' : 'clasico');
  const n960 = fs ? (c.pos960 != null && c.pos960 !== '' ? ((Math.floor(+c.pos960) % 960) + 960) % 960 : al960Azar()) : null;
  let color = c.color === 'azar' ? (Math.random() < 0.5 ? 'white' : 'black') : c.color;
  let linea0 = null;
  if (!fuente && c.apertura) {
    const a = D.obtener('repertorio', c.apertura.ap), l = a && (a.lineas || []).find(x => x.id === c.apertura.l);
    if (l) { linea0 = { ap: a.id, l: l.id }; color = C.colorLinea(a, l); }
  }
  if (fuente) color = fuente.color;
  const ml = fuente?.de === 'apertura';
  const elo = c.modo === 'mielo' && !ml ? eloMiRival() : M.redondearElo(c.elo);
  const ritmo = ritmoDe(c);
  const { elo: eloAntes } = eloActual();
  G = { v: 1, id: D.nuevoId(), tipo, fuente: fuente ? { de: fuente.de, titulo: fuente.titulo, href: fuente.href } : null,
    color, eleccion: c.color, modo: c.modo, elo, ritmo, tc: tcTxt(ritmo), lineas: !!c.lineas, linea0,
    fen0: fuente?.fen0 || (fs ? fen960(n960) : FEN_INICIAL), freestyle: fs ? { n: n960 } : null, jug: [], reloj: ritmo ? { y: ritmo.base * 1000, m: ritmo.base * 1000 } : null, desde: null,
    ayudas: { pistas: 0, deshechas: [], barra: 0 }, rep: { salida: null, ap: null }, pausa: null, fin: null, par: null,
    amistosa: !ml && !!c.amistosa, temporada: temporadaActual(), eloAntes, inicio: new Date().toISOString(), act: null,
    ml: ml ? { ap: fuente.ap, aps: familia(fuente.ap), prueba: !!c.prueba, barra: !!c.barraFija, veces: vecesLineas(fuente.ap),
      lid: null, nombre: null, cambio: false, lineas: [], teoria: 0, fin: false, probado: false, pruebaDe: null, salidas: [] } : null };
  if (ml) { G.lineas = false; G.modo = 'elegido'; NA.cargar(); }
  ch = reglas(G.fen0);
  for (const u of fuente?.ucis || []) { const m = ch.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined }); G.jug.push({ u, s: m.san, q: 'p', r: G.reloj ? { ...G.reloj } : null }); }
  if (!fuente && recordar) await guardarMotor({ ult: { ...c } });
  guardarLocal();
  M.nuevaPartida().catch(() => {});
  location.replace('#/jugar/partida');
}
// Lo que hay que saber de una práctica, según de dónde vienes
export function fuenteDe(q) {
  const de = q.get('de'), leer = C.leerPgn;
  const desde = (ej, n) => ({ fen0: ej.fen0, ucis: ej.jugadas.slice(0, n).map(j => j.uci), fen: n ? ej.jugadas[n - 1].fen : ej.fen0 });
  if (de === 'apertura') {
    const a = D.obtener('repertorio', q.get('ap')); if (!a) return null;
    return { de, ap: a.id, titulo: `Mis líneas · ${a.nombre}`, href: `#/apertura/${a.id}`, color: a.color, fen0: FEN_INICIAL, ucis: [], fen: FEN_INICIAL };
  }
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
  if (de === 'analisis') return C.fuenteAnalisis?.() || null;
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
  // (6.21.0) Más pausado, y más cuanto más flojo: 800 → ×1,6 · 1000 → ×1,5 · 1200 o más → ×1,3
  const lento = G.elo >= 1200 ? 1.3 : 1.6 - (G.elo - 800) / 400 * 0.3;
  if (!G.ritmo) return (libro ? azar(500, 1100) : obvia ? azar(800, 1800) : azar(1400, dudas ? 4500 : 3200)) * (libro ? 1 : lento / 1.3);
  const resto = quedan('m'), inc = G.ritmo.inc * 1000, n = Math.floor(G.jug.length / 2) + 1;
  let media = resto / Math.max(15, 42 - n * 0.6) + 0.9 * inc;
  if (libro) return Math.max(300, Math.min(1500, media * 0.15 + azar(0, 300)));
  // A veces se le cae la bandera (solo donde lo haría un humano)
  if (resto < 12000 && Math.random() < probBandera()) return resto + 800;
  if (n <= 10) media *= 0.25 + 0.075 * n;   // en la apertura, un humano juega más deprisa
  media *= lento;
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
async function jugadaRepertorio(fen) {
  if (G.ml) {
    const ent = repEnt(fen); if (!ent?.length) return null;
    // A veces, una sola vez por partida, Stockfish se sale para ponerte a prueba
    if (G.ml.prueba && !G.ml.probado && G.jug.length >= 2 && Math.random() < 0.25) {
      G.ml.probado = true;
      const x = await pruebaSalida(fen, ent).catch(() => null);
      if (x) { G.ml.pruebaDe = x; return x.uci; }
    }
    // Variado: la jugada que lleva a la línea que menos has jugado (a igualdad, al azar)
    const v = G.ml.veces || {}, por = new Map();
    for (const e of ent) { const k = e.l ? v[e.l.id] || 0 : Infinity; por.set(e.uci, Math.min(por.get(e.uci) ?? Infinity, k)); }
    const min = Math.min(...por.values()), ops = [...por].filter(([, k]) => k === min).map(([u]) => u);
    return ops[Math.floor(Math.random() * ops.length)];
  }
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
    else if ((uci = await jugadaRepertorio(fen))) info = G.ml?.pruebaDe?.uci === uci ? {} : { libro: true };
    else { const r = await M.jugadaMotor(fen, G.elo, { ply }); uci = r.uci; info = r; }
  } catch (e) { console.error(e); if (tk === token) { pensando = false; errorMotor = 'Stockfish no ha podido arrancar en este dispositivo. Cierra la app y ábrela otra vez.'; pintar(); } return; }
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
  const ent = repEnt(fenAntes);
  if (ent?.length) {
    G.rep.ap = ent[0].a.id;
    const siguen = ent.filter(e => e.uci === uci);
    if (G.ml && siguen.length) {
      // En qué línea estás: la misma si sigue; si no, la principal o la primera (y te dice que has pasado a otra)
      const e = siguen.find(x => x.l?.id === G.ml.lid) || siguen.find(x => x.l?.tipo === 'principal') || siguen[0];
      const lid = e.l?.id || null;
      if (lid) G.ml.lid = lid;
      G.ml.nombre = nombreLinea(e);
      // Arriba, sin chuleta: tu apertura (o rama) y el nombre de Lichess de la posición, nunca jugadas
      const c0 = reglas(G.fen0), fens = G.jug.map(j => { c0.move({ from: j.u.slice(0, 2), to: j.u.slice(2, 4), promotion: j.u[4] || undefined }); return { fen: c0.fen() }; });
      const lich = NA.nombreDe({ jugadas: fens })?.nombre;
      const vista = lich ? `${e.a.nombre} · ${lich}` : e.a.nombre;
      G.ml.cambio = !!(G.ml.vista && vista !== G.ml.vista);
      G.ml.vista = vista;
      G.ml.lineas = [...new Set(siguen.map(x => x.l?.id).filter(Boolean))];
      G.ml.teoria = G.jug.length;
      // Se acaba tu teoría: pausa para seguir jugando o terminar y analizar
      if (!G.ml.fin && !repEnt(ch.fen())?.length && !ch.isGameOver()) {
        G.ml.fin = true;
        G.pausa = { tipo: 'fin', texto: `Has jugado tu teoría hasta el final (${G.ml.nombre}). ¿Sigues jugando o la terminas y la analizas?` };
      }
    }
    if (!ent.some(e => e.uci === uci)) {
      const ops = [...new Map(ent.map(e => [e.uci, e])).values()];
      const txt = ops.map(e => etiqueta(G.jug.length - 1, e.san)).join(' o ');
      if (!G.rep.salida) G.rep.salida = { ply: G.jug.length - 1, quien: q === 'y' ? 'yo' : 'rival' };
      G.pausa = q === 'y'
        ? { tipo: 'yo', texto: `Te has salido de tu repertorio: tu línea era ${txt}.`, ap: ops[0].a.id, l: ops[0].l?.id || null }
        : { tipo: 'rival', texto: `Stockfish se sale de tu repertorio: terreno nuevo. Tus líneas esperaban ${txt}.`, ap: ops[0].a.id, l: ops[0].l?.id || null };
      if (G.ml) {
        // La salida, con lo que esperaba tu línea (la que seguías, si puede ser) y su evaluación
        const e = ent.find(x => x.l?.id === G.ml.lid) || ent.find(x => x.l?.tipo === 'principal') || ent[0];
        const pr = q === 'm' && G.ml.pruebaDe?.uci === uci ? G.ml.pruebaDe : null;
        const sal = { ply: G.jug.length - 1, quien: q === 'y' ? 'yo' : 'rival', uci, san: m.san, fenAntes, prueba: pr ? pr.de : null, partidas: pr?.partidas || null,
          esperado: { uci: e.uci, san: e.san, ap: e.a.id, l: e.l?.id || null, k: e.k, nombre: nombreLinea(e), cont: e.ej.jugadas.slice(e.k, e.k + 4).map(j => j.san) } };
        G.ml.salidas.push(sal);
        G.pausa.texto = q === 'y' ? `Tu línea era ${txt}.` : `Stockfish juega ${etiqueta(sal.ply, m.san)}; tus líneas esperaban ${txt}.`;
        if (pr) G.pausa.texto = `Stockfish te pone a prueba con ${etiqueta(sal.ply, m.san)}${pr.de === 'lichess' ? `, una jugada de la gente de tu nivel en Lichess (${pr.partidas} partidas)` : ', una jugada buena que no tienes preparada'}. Tus líneas esperaban ${txt}.`;
        evaluarSalida(sal);
      }
      efecto('mal');
    }
  }
  guardarLocal();
  if (ch.isGameOver()) return terminarPorReglas();
  barraSiempre();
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
  const c = reglas(fen), yo = c.turn(), rival = yo === 'w' ? 'b' : 'w';
  let m; try { m = reglas(fen).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || undefined }); } catch { return 'Piensa con calma: mira jaques, capturas y amenazas.'; }
  if (m.san.endsWith('#')) return 'Hay mate en una jugada. Búscalo.';
  if (cp >= 9000) return 'Hay un mate forzado: empieza por los jaques.';
  if (m.captured) {
    const tras = reglas(fen); tras.move({ from: m.from, to: m.to, promotion: m.promotion });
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
let barraHasta = 0, barraCp = null, barraFija = null;
// En «Jugar mis líneas», si la quieres a la vista: se pone al día tras cada jugada (nunca dice la jugada)
function barraSiempre() {
  if (!G?.ml?.barra || G.fin) return;
  const fen = ch.fen();
  M.evaluar(fen).then(cp => { if (G && !G.fin && ch.fen() === fen) { barraFija = { fen, cp }; pintar(); } }).catch(() => {});
}
async function verBarra() {
  if (!G || G.fin) return;
  G.ayudas.barra++; guardarLocal();
  barraCp = null; barraHasta = ahora() + 60000; pintar();
  try { barraCp = await M.evaluar(ch.fen()); } catch { barraCp = null; }
  barraHasta = ahora() + 3000; pintar();
  setTimeout(() => pintar(), 3100);
}
// «Volver a mi línea»: quita la salida (tuya o de Stockfish) y se juega la de tu línea
function volverALinea() {
  const s = G?.ml?.salidas.at(-1);
  if (!G || G.fin || !G.pausa || !s || s.ply !== G.jug.length - 1) return;
  token++; M.parar(); pensando = false;
  G.jug.splice(s.ply);
  const ult = [...G.jug].reverse().find(j => j.r);
  if (G.ritmo) G.reloj = ult?.r ? { ...ult.r } : { y: G.ritmo.base * 1000, m: G.ritmo.base * 1000 };
  s.vuelta = true;
  if (G.rep.salida?.ply === s.ply) G.rep.salida = null;
  G.pausa = null; G.desde = null; pistaEst = null; G.par = null;
  rehacer();
  aplicar(s.esperado.uci, s.quien === 'yo' ? 'y' : 'm');
}
function seguir() {
  if (!G?.pausa) return;
  G.pausa = null; guardarLocal(); arrancarReloj(); pintar();
  if (deQuien() === 'm') turnoMotor();
}
async function tablas() {
  if (!G || G.fin || deQuien() !== 'y') return;
  if (G.jug.length < 40) return C.aviso('Stockfish no acepta tablas tan pronto: sigue jugando');
  let cp = null; try { cp = await M.evaluar(ch.fen()); } catch { /* sin evaluación */ }
  if (cp != null && Math.abs(cp) <= 40) return terminar('1/2-1/2', 'acuerdo');
  C.aviso('Stockfish rechaza las tablas y sigue jugando');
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
  const c = reglas(g.fen0), negras = g.fen0.split(' ')[1] === 'b';
  let n = +g.fen0.split(' ')[5] || 1, t = '';
  g.jug.forEach((j, i) => {
    const blanca = (i % 2 === 0) !== negras;
    if (blanca) t += `${n}. `; else if (i === 0) t += `${n}... `;
    t += j.s + ' ';
    if (!blanca) n++;
    c.move({ from: j.u.slice(0, 2), to: j.u.slice(2, 4), promotion: j.u[4] || undefined });
  });
  const cab = g.fen0 !== FEN_INICIAL ? `${g.freestyle ? '[Variant "Chess960"]\n' : ''}[SetUp "1"]\n[FEN "${g.fen0}"]\n\n` : '';
  return cab + t + (g.fin?.res || '*');
}
const MOTIVOS = { mate: 'por jaque mate', ahogado: 'por rey ahogado', repeticion: 'por repetición', material: 'por falta de material', cincuenta: 'por la regla de las 50 jugadas',
  acuerdo: 'de mutuo acuerdo', abandono: 'por abandono', practica: 'práctica terminada', 'tiempo-yo': 'por tiempo', 'tiempo-motor': 'por tiempo de Stockfish' };
async function terminar(res, motivo, irA = true) {
  if (!G || G.fin || G.terminando) return;
  if (G.ml && pendSal.length) { G.terminando = true; pararReloj(); await Promise.allSettled([...pendSal]); if (!G) return; G.terminando = false; }
  pararReloj(); token++; M.parar(); pensando = false;
  G.fin = { res, motivo };
  efecto('fin');
  const g = G, cuenta = g.tipo === 'partida' && !g.amistosa && !g.ayudas.pistas && !g.ayudas.deshechas.length;
  const vg = g.freestyle ? 'freestyle' : 'clasico';
  const { elo: antes } = conVar(vg, () => eloActual(g.temporada));
  const despues = cuenta ? conVar(vg, () => eloActual(g.temporada, [{ id: g.id, color: g.color, resultado: res, juego: { eloMotor: g.elo } }]).elo) : antes;
  const ap = g.rep.ap && D.obtener('repertorio', g.rep.ap);
  const fila = {
    id: g.id, clase: 'mia', origen: 'motor', pgn: pgnDe(g), fecha: new Date().toISOString().slice(0, 10),
    color: g.color, rival: 'Stockfish', resultado: res === '*' ? null : res, apertura: ap?.nombre || null, ritmo: g.ritmo ? PA.ritmoDe(`${g.ritmo.base}+${g.ritmo.inc}`) : null,
    elo_propio: g.tipo === 'partida' ? antes : null, elo_rival: g.elo, favorita: false, analizada: false,
    juego: { tipo: g.tipo, modo: g.modo, eloMotor: g.elo, ritmo: g.tc, lineas: g.lineas, linea0: g.linea0, eleccion: g.eleccion,
      ayudas: g.ayudas, cuenta, amistosa: !!g.amistosa, eloAntes: antes, eloDespues: despues, temporada: g.temporada, salida: g.rep.salida, motivo,
      inicio: g.inicio, fin: new Date().toISOString(), bn: g.fen0.split(' ')[1] === 'b', fuente: g.fuente, previas: g.jug.filter(j => j.q === 'p').length,
      ...(g.freestyle ? { freestyle: g.freestyle } : {}),
      ...(g.ml ? { misLineas: { ap: g.ml.ap, prueba: g.ml.prueba, lineas: g.ml.lineas, nombre: g.ml.nombre, teoria: g.ml.teoria, lichess: g.ml.lichess || null,
        salidas: g.ml.salidas.map(({ fenAntes, ...x }) => ({ ...x, fen: fenAntes })) } } : {}) },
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
  if (q.get('pos960') && !curso) { empezar({ ...cfg(), variante: 'freestyle', pos960: +q.get('pos960') }, null, { recordar: false }); return; }
  const fuente = q.get('de') ? fuenteDe(q) : null;
  if (q.get('de') && !fuente) { C.aviso('No encuentro esa posición'); return C.ir('#/jugar'); }
  const ml = fuente?.de === 'apertura';
  // En «Jugar mis líneas», Stockfish a tu nivel de Lichess (menos 100) y tus opciones de siempre
  const c = ml ? { ...cfg(), modo: 'elegido', elo: eloLineas(), prueba: !!datosMotor().ml?.prueba, barraFija: !!datosMotor().ml?.barra } : cfg();
  if (!fuente) ponerVariante(c.variante);   // lo último que jugaste
  const fsSel = () => !fuente && VAR === 'freestyle';
  // Tu Elo y «Mi Elo» de cada modalidad (cambian con el selector)
  const deVar = v => conVar(v, () => { const e = eloActual(); return { n: e.n, txt: eloTxt(), rival: eloMiRival() }; });
  const elos = { clasico: deVar('clasico'), freestyle: deVar('freestyle') };
  const miTxt = v => (elos[v].n ? `Un rival de tu nivel: tu Elo ${v === 'freestyle' ? 'en Freestyle' : 'contra Stockfish'} es <b>${elos[v].txt}</b>.` : 'Empiezas en 800: tu rival también, y tu Elo sube o baja con cada partida.');
  const aps = C.aperturas();
  const opsAp = aps.map(a => `<optgroup label="${a.color === 'black' ? '♚' : '♔'} ${esc(a.nombre)}">${(a.lineas || []).filter(l => l.tipo !== 'trampa').map(l =>
    `<option value="${a.id}|${l.id}"${c.apertura?.l === l.id ? ' selected' : ''}>${esc(l.nombre || C.tipoLinea(a, l))}</option>`).join('')}</optgroup>`).join('');
  v.innerHTML = `
    <div class="cab-vista"><a href="${esc(fuente?.href || '#/entrenar')}" class="btn-ico" aria-label="Volver">${C.ico('atras')}</a><h1>${ml ? 'Jugar mis líneas' : fuente ? 'Practicar contra Stockfish' : 'Jugar contra Stockfish'}</h1></div>
    ${curso ? `<div class="tarjeta jg-curso"><b>Tienes una ${curso.tipo === 'partida' ? 'partida' : 'práctica'} a medias</b>
      <small>Contra Stockfish ${curso.elo} · ${curso.tc} · ${Math.ceil(curso.jug.length / 2)} jugadas</small>
      <div class="fila-btn"><a class="btn primario" href="#/jugar/partida">Seguir</a><button type="button" class="btn" id="jg-dejar">Abandonarla</button></div></div>` : ''}
    ${ml ? `<div class="tarjeta jg-ml"><b>${esc(fuente.titulo.replace(/^Mis líneas · /, ''))}</b>
      <p>Desde la jugada 1, como en una partida y sin chuleta: arriba solo ves el nombre de la línea en la que estás. Stockfish contesta con tus líneas, primero las que menos has jugado. Si te sales tú o se sale él, te lo dice y lo evalúa; al terminar, podrás añadir esas salidas a tu repertorio o aprender de ellas.</p>
      <p class="nota">Es una <b>práctica</b>: no cuenta para tu Elo. Puedes jugar hasta el final o terminar cuando quieras.</p></div>`
    : fuente ? `<div class="tarjeta jg-fuente"><div class="jg-dg">${diagrama({ fen0: fuente.fen, comentario0: '', formas0: [], jugadas: [] }, { orientacion: fuente.color })}</div>
      <div><b>${esc(fuente.titulo)}</b><small>Juegas con ${fuente.color === 'white' ? 'blancas' : 'negras'} desde aquí.</small>
      <p class="nota">Es una <b>práctica</b>: no cuenta para tu Elo ni va a tu lista. Al terminar, la analizas y conviertes tus errores en ejercicios.</p></div></div>` : ''}
    <form class="tarjeta jg-form" id="jg-form">
      ${fuente ? '' : `${segm('jg-var', [['clasico', '♞ Clásico'], ['freestyle', '✦ Freestyle']], VAR)}
      <div class="jg-fs" id="jg-fs"${fsSel() ? '' : ' hidden'}>
        <div class="jg-fs-intro">
          <p class="jg-fs-lema">Ajedrez sin chuleta</p>
          <p>Bobby Fischer se cansó de ver partidas ganadas en casa, a base de memorizar aperturas, y decidió barajar las piezas. Los peones, en su sitio; detrás, todo cambia: el mismo orden para los dos, pero distinto cada vez. Hay <b>960 maneras</b> de colocarlas (por eso también se llama <b>ajedrez 960</b>), y en ninguna te sirve lo que te sabes de memoria.</p>
          <p>Aquí no hay libro ni repertorio que valga: desde la primera jugada, solo tú, el tablero y tu ingenio.</p>
          <p class="nota"><b>El enroque</b>: el rey y la torre acaban donde siempre (corto: rey en g y torre en f; largo: rey en c y torre en d). Para enrocar, lleva el rey encima de su torre.</p>
        </div>
        <p class="aj-sub">La posición</p>
        ${segm('jg-pos', [['azar', '🎲 Al azar'], ['num', 'Elegir número']], c.pos960 != null && c.pos960 !== '' ? 'num' : 'azar')}
        <div class="jg-fs-num" id="jg-fs-num"${c.pos960 != null && c.pos960 !== '' ? '' : ' hidden'}>
          <label>Número (0–959, como en Lichess; la 518 es la clásica) <input type="number" id="jg-n960" min="0" max="959" inputmode="numeric" value="${c.pos960 ?? ''}"></label>
          <div class="jg-fs-dg" id="jg-fs-dg"></div></div>
      </div>
      <p class="aj-sub">Con qué color</p>${segm('jg-color', [['white', '♔ Blancas'], ['black', '♚ Negras'], ['azar', 'Al azar']], c.color)}`}
      <p class="aj-sub">Tu rival</p>
      ${ml ? '' : segm('jg-modo', [['elegido', 'Elo elegido'], ['mielo', `Mi Elo · <span id="jg-mielo-n">${elos[fsSel() ? 'freestyle' : 'clasico'].rival}</span>`]], c.modo)}
      <div class="jg-elo" id="jg-elo-caja"${c.modo === 'mielo' ? ' hidden' : ''}>
        <input type="range" id="jg-elo" min="${M.ELO_MIN}" max="${M.ELO_MAX}" step="50" value="${M.redondearElo(c.elo)}" aria-label="Elo de Stockfish">
        <b id="jg-elo-txt">${M.redondearElo(c.elo)}</b></div>
      <p class="nota" id="jg-mielo-txt"${c.modo === 'mielo' && !ml ? '' : ' hidden'}>${miTxt(fsSel() ? 'freestyle' : 'clasico')}</p>
      <p class="aj-sub">Ritmo</p>
      ${segm('jg-ritmo', RITMOS, c.ritmo)}
      <div class="jg-pers" id="jg-pers"${c.ritmo === 'pers' ? '' : ' hidden'}>
        <label>Minutos <input type="number" id="jg-pm" min="1" max="180" value="${c.pers?.m || 15}" inputmode="numeric"></label>
        <label>Incremento (s) <input type="number" id="jg-pi" min="0" max="60" value="${c.pers?.i ?? 10}" inputmode="numeric"></label></div>
      ${fuente ? '' : `<div id="jg-solo-clasico"${fsSel() ? ' hidden' : ''}><p class="aj-sub">Empezar desde una apertura tuya <small>(opcional)</small></p>
      <select id="jg-ap"><option value="">Ninguna: Stockfish empieza como un humano</option>${opsAp}</select>
      <p class="nota">Si eliges una línea, juegas con su color y Stockfish sigue esa línea mientras dure.</p></div>`}
      ${ml ? `<label class="check"><input type="checkbox" id="jg-prueba"${c.prueba ? ' checked' : ''}><span><b>Que me ponga a prueba</b><small>A veces Stockfish se sale de tus líneas con una jugada que no tienes preparada: ${C.tokenLichess?.() ? 'de las que juega de verdad la gente de tu nivel en Lichess' : C.regalo ? 'una buena de Stockfish' : 'una buena de Stockfish (conecta Lichess en Ajustes para jugadas de gente real de tu nivel)'}.</small></span></label>
      <label class="check"><input type="checkbox" id="jg-barrafija"${c.barraFija ? ' checked' : ''}><span><b>La barra, a la vista</b><small>Para ver si sigues igualado. Nunca te dice la jugada.</small></span></label>` : ''}
      <label class="check"${ml ? ' hidden' : ''}><input type="checkbox" id="jg-amistosa"${c.amistosa ? ' checked' : ''}><span><b>Amistosa</b><small>De prueba, o cuando juegas cansado: ${fuente ? 'no cuenta en tus estadísticas' : 'no cuenta para tu Elo ni en tus estadísticas (sale en la lista, marcada)'}. Si quieres, la analizas igual.</small></span></label>
      <label class="check" id="jg-lineas-caja"${fsSel() || ml ? ' hidden' : ''}><input type="checkbox" id="jg-lineas"${c.lineas ? ' checked' : ''}><span><b>Stockfish juega mis líneas</b><small>Mientras dure tu repertorio, contesta con las jugadas del rival de tus líneas (una al azar si hay varias). Cuando se acaba la teoría, juega por su cuenta.</small></span></label>
      <button class="btn primario jg-empezar" type="submit">${C.ico('motor', 'peq')} ${fuente ? 'Empezar la práctica' : 'Empezar la partida'}</button>
      <p class="nota">${fuente ? '' : 'Cuenta para tu Elo si juegas sin pistas y sin deshacer. La barra de evaluación no cuenta como ayuda. '}${ml ? 'De partida, Stockfish juega con 100 puntos menos que tu Elo de Lichess: a igual Elo, suele jugar algo más fuerte. ' : ''}El Elo del motor es aproximado: no equivale exactamente al Elo de Lichess.</p>
    </form>`;
  const est = { color: c.color, modo: c.modo, ritmo: c.ritmo, pos: c.pos960 != null && c.pos960 !== '' ? 'num' : 'azar' };
  // El dibujo de la posición elegida (solo la fila de atrás cambia)
  const n960 = v.querySelector('#jg-n960');
  const verPos = () => {
    const caja = v.querySelector('#jg-fs-dg'); if (!caja) return;
    const n = n960.value === '' ? null : Math.max(0, Math.min(959, Math.floor(+n960.value)));
    caja.innerHTML = n == null ? '' : `${diagrama({ fen0: fen960(n), comentario0: '', formas0: [], jugadas: [] }, { orientacion: est.color === 'black' ? 'black' : 'white' })}<small>Posición ${n}</small>`;
  };
  n960?.addEventListener('input', verPos); verPos();
  v.querySelectorAll('.jg-seg').forEach(sg => sg.addEventListener('click', e => {
    const b = e.target.closest('[data-k]'); if (!b) return;
    sg.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    if (sg.id === 'jg-var') {
      ponerVariante(b.dataset.k);
      const fs = VAR === 'freestyle';
      v.querySelector('#jg-fs').hidden = !fs;
      v.querySelector('#jg-solo-clasico').hidden = fs; v.querySelector('#jg-lineas-caja').hidden = fs;
      v.querySelector('#jg-mielo-n').textContent = elos[VAR].rival;
      v.querySelector('#jg-mielo-txt').innerHTML = miTxt(VAR);
      return;
    }
    if (sg.id === 'jg-pos') { est.pos = b.dataset.k; v.querySelector('#jg-fs-num').hidden = est.pos !== 'num'; if (est.pos === 'num' && n960.value === '') { n960.value = al960Azar(); verPos(); } return; }
    const k = { 'jg-color': 'color', 'jg-modo': 'modo', 'jg-ritmo': 'ritmo' }[sg.id]; est[k] = b.dataset.k;
    if (k === 'color') verPos();
    v.querySelector('#jg-elo-caja').hidden = est.modo === 'mielo';
    v.querySelector('#jg-mielo-txt').hidden = est.modo !== 'mielo' || ml;
    v.querySelector('#jg-pers').hidden = est.ritmo !== 'pers';
  }));
  const rango = v.querySelector('#jg-elo');
  let tocado = false;
  rango.addEventListener('input', () => { tocado = true; v.querySelector('#jg-elo-txt').textContent = rango.value; });
  // Si aún no estaba guardado tu Elo de Lichess, se pide y se pone (si no has movido tú el rival)
  if (ml && !C.eloLichessBajo?.()) C.eloLichess?.().then(e => { if (e && !tocado && rango.isConnected) { rango.value = M.redondearElo(e - 100); v.querySelector('#jg-elo-txt').textContent = rango.value; } });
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
    const nueva = { color: est.color, modo: est.modo, elo: +rango.value, ritmo: est.ritmo, lineas: v.querySelector('#jg-lineas').checked, amistosa: v.querySelector('#jg-amistosa').checked,
      pers: { m: +v.querySelector('#jg-pm').value || 15, i: +v.querySelector('#jg-pi').value || 0 },
      apertura: apv ? { ap: apv.split('|')[0], l: apv.split('|')[1] } : null,
      variante: VAR, pos960: VAR === 'freestyle' && est.pos === 'num' && n960.value !== '' ? Math.max(0, Math.min(959, Math.floor(+n960.value))) : null };
    if (ml) {
      const prueba = v.querySelector('#jg-prueba').checked, barraFija = v.querySelector('#jg-barrafija').checked;
      await guardarMotor({ ml: { prueba, barra: barraFija } });
      await empezar({ ...cfg(), ...nueva, modo: 'elegido', amistosa: false, apertura: null, variante: 'clasico', prueba, barraFija }, fuente); return;
    }
    if (fuente) { await empezar({ ...cfg(), ...nueva, apertura: null, variante: 'clasico' }, fuente); return; }
    await empezar(nueva);
  });
}
// La barra vertical de «mis líneas»: pegada al borde del tablero y de su mismo alto
function colocarVbar(v) {
  const b = v.querySelector('#jg-vbar'), t = v.querySelector('#jg-tablero .tablero');
  if (!b || !t) return;
  requestAnimationFrame(() => { b.style.left = `${t.offsetLeft + t.offsetWidth + 4}px`; b.style.top = `${t.offsetTop}px`; b.style.height = `${t.offsetHeight}px`; });
}
// La pantalla de la partida
function vPartida(v) {
  const g = cargar();
  if (!g) return C.ir('#/jugar');
  C.editar();   // que una sincronización no repinte la pantalla en mitad de la partida
  const nombreYo = (C.ajustes().lichess || '').trim() || 'Tú';
  v.innerHTML = `
    <div class="cab-vista"><a href="#/entrenar" class="btn-ico" aria-label="Volver">${C.ico('atras')}</a>
      <div class="ej-tit"><h1>${g.freestyle ? 'Freestyle' : g.tipo === 'partida' ? 'Contra Stockfish' : 'Práctica'}</h1><small>${esc(g.fuente?.titulo || `${g.freestyle ? `Posición ${g.freestyle.n} · ` : ''}Stockfish ${g.elo} · ${g.tc}${g.modo === 'mielo' ? ' · Mi Elo' : ''}`)}</small></div></div>
    <div class="jg-tarjeta" id="jg-tarjeta">
      <div class="jg-izq">
        <div class="jg-fila rival"><span class="jg-nombre">${C.ico('motor', 'peq')} Stockfish <small>${g.elo}</small></span><span id="jg-mat-m"></span><span class="jg-pensando" id="jg-pensando" hidden>pensando…</span><b class="jg-reloj" id="jg-reloj-m"></b></div>
        <p class="jg-rep vacio" id="jg-rep">&nbsp;</p>
        <div class="jg-tab-caja${g.ml?.barra ? ' con-vbar' : ''}"><div class="jg-eval" id="jg-eval" hidden><i></i><span></span></div>${g.ml?.barra ? '<div class="jg-vbar" id="jg-vbar" aria-hidden="true"><i></i></div>' : ''}<div id="jg-tablero"></div></div>
        <div class="jg-fila yo"><span class="jg-nombre">${g.color === 'white' ? '♔' : '♚'} ${esc(nombreYo)} <small>${g.tipo === 'partida' ? (g.amistosa ? 'amistosa' : conVar(g.freestyle ? 'freestyle' : 'clasico', () => eloTxt(g.temporada))) : 'práctica'}</small></span><span id="jg-mat-y"></span><b class="jg-reloj" id="jg-reloj-y"></b></div>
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
    alAjustar: (_l, lateral) => { tarjeta.classList.toggle('con-columna', lateral); colocarVbar(v); },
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
    else if (b.dataset.acc === 'volver') volverALinea();
    else if (b.dataset.acc === 'terminar') terminar('*', 'practica');
  });
  M.preparar();
  if (G.ritmo && G.act && ahora() - Date.parse(G.act) > 5000 && G.jug.some(j => j.q !== 'p')) C.aviso('Sigues donde lo dejaste: el reloj se para mientras estás fuera');
  if (G.ml) NA.cargar();
  arrancarReloj();
  barraFija = null; barraSiempre();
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
  const sal = G.ml && G.pausa && G.pausa.tipo !== 'fin' ? G.ml.salidas.at(-1) : null;
  if (sal?.quien === 'yo') formas.push({ orig: sal.esperado.uci.slice(0, 2), dest: sal.esperado.uci.slice(2, 4), brush: 'green' });   // la jugada de tu línea
  tab.poner({ fen: ch.fen(), ultima: ultima?.u || null, mio, anticipar: !G.fin && !G.pausa && deQuien() === 'm', formas });
  v.querySelector('#jg-pensando').hidden = !pensando;
  { const m = material(ch.fen()), yo = G.color === 'white' ? 'w' : 'b';   // material, como en Lichess
    v.querySelector('#jg-mat-y').innerHTML = m[yo]; v.querySelector('#jg-mat-m').innerHTML = m[yo === 'w' ? 'b' : 'w']; }
  // «📖 En tu línea…»
  const rep = v.querySelector('#jg-rep');
  const ent = repEnt(ch.fen());
  if (G.ml) {
    // Sin chuleta: el nombre de la línea en la que estás, nunca la jugada que toca
    const ap = D.obtener('repertorio', G.ml.ap);
    const txt = G.ml.fin || G.ml.salidas.some(x => !x.vuelta) ? (G.pausa ? '' : G.ml.fin ? '📖 Fin de tu teoría: terreno tuyo' : '📖 Fuera de tus líneas: terreno tuyo')
      : G.ml.vista ? `📖 ${G.ml.cambio ? 'Has pasado a' : 'En tu línea'}: <b>${esc(G.ml.vista)}</b>` : `📖 Tus líneas: <b>${esc(ap?.nombre || '')}</b>`;
    // La barra a la vista, como en Lichess: vertical, junto al tablero y de su alto; la cifra, en esta fila
    const cp = G.ml.barra ? barraFija?.cp ?? null : undefined;
    const barra = cp === undefined ? '' : `<b class="jg-rep-ev" title="Evaluación de Stockfish">${cp == null ? '…' : Math.abs(cp) >= 9000 ? 'Mate' : evTxt(cp / 100)}</b>`;
    const vb = vista?.v.querySelector('#jg-vbar i');
    if (vb) { const pb = cp == null ? 50 : M.probGanar(cp); vb.style.height = `${pb}%`; vb.parentElement.classList.toggle('negras', G.color !== 'white'); }
    rep.innerHTML = `<span class="jg-rep-t">${txt || '&nbsp;'}</span>${barra}`; rep.classList.toggle('vacio', !txt && !barra); rep.classList.toggle('con-ev', !!barra); rep.classList.add('ml');
  } else if (ent?.length && !G.pausa) {
    const e = (G.linea0 && ent.find(x => x.l?.id === G.linea0.l)) || ent.find(x => x.l?.tipo === 'principal') || ent[0];
    const sig = e.ej.jugadas.slice(e.k, e.k + 3).map((j, i) => etiquetaCorta(G.jug.length + i, j.san)).join(' ');
    rep.innerHTML = `📖 En tu línea: <b>${esc(sig)}</b>`; rep.classList.remove('vacio');
  } else if (!G.pausa && G.jug.length && indiceRep(G.color).get(clavePos(fenAntes(1)))?.some(x => x.uci === ultima?.u)) {
    rep.innerHTML = '📖 Fin de tu línea: desde aquí, terreno tuyo'; rep.classList.remove('vacio');
  } else { rep.innerHTML = '&nbsp;'; rep.classList.add('vacio'); }   // guarda su sitio: el tablero no salta
  // Pausa de repertorio, pista, error del motor
  const av = v.querySelector('#jg-aviso');
  if (errorMotor) { av.className = 'jg-aviso mal'; av.innerHTML = `<p>${esc(errorMotor)}</p>`; av.hidden = false; }
  else if (G.pausa && G.ml) {
    av.className = 'jg-aviso ' + G.pausa.tipo;
    if (G.pausa.tipo === 'fin') av.innerHTML = `<p><b>📖 Fin de tu teoría</b> ${esc(G.pausa.texto)}</p>
      <div class="fila-btn"><button type="button" class="btn primario peq" data-acc="seguir">Seguir jugando</button><button type="button" class="btn peq" data-acc="terminar">Terminar y analizar</button></div>`;
    else {
      const s = G.ml.salidas.at(-1), ev = s && s.evJugada !== undefined
        ? `<p class="jg-ev-sal">Stockfish: tu línea <b>${evTxt(s.evLinea)}</b> · ${s.quien === 'yo' ? 'lo que jugaste' : 'su jugada'} <b>${evTxt(s.evJugada)}</b>${s.veredicto ? `: ${esc(TXT_VEREDICTO[s.veredicto])}` : ''}.</p>`
        : '<p class="jg-ev-sal">Stockfish la está mirando…</p>';
      const enlace = s?.esperado.l ? `#/linea/${s.esperado.ap}?l=${s.esperado.l}` : `#/apertura/${G.ml.ap}`;
      av.innerHTML = `<p><b>${G.pausa.tipo === 'yo' ? '📖 Te has salido' : '📖 Terreno nuevo'}</b> ${esc(G.pausa.texto)}</p>${ev}
        <div class="fila-btn"><button type="button" class="btn primario peq" data-acc="seguir">Seguir</button><button type="button" class="btn peq" data-acc="volver">↩ Volver a mi línea</button><a class="btn peq" href="${enlace}">Ver mi línea</a></div>`;
    }
    av.hidden = false;
  } else if (G.pausa) {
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
  const cpVer = barraCp;
  if (barraHasta > ahora()) {
    ev.hidden = false;
    if (cpVer == null) { ev.querySelector('span').textContent = '…'; ev.querySelector('i').style.width = '50%'; }
    else {
      const w = M.probGanar(cpVer);
      ev.querySelector('i').style.width = `${w}%`;
      ev.querySelector('span').textContent = Math.abs(cpVer) >= 9000 ? (cpVer > 0 ? 'Mate (blancas)' : 'Mate (negras)') : `${cpVer > 0 ? '+' : cpVer < 0 ? '−' : ''}${Math.abs(cpVer / 100).toFixed(1).replace('.', ',')}`;
    }
  } else ev.hidden = true;
  // Botones
  v.querySelector('#jg-pista').disabled = !mio;
  v.querySelector('#jg-deshacer').disabled = !G.jug.some(j => j.q === 'y');
  // Sello de ayudas
  const a = G.ayudas, partes = [a.pistas && `${a.pistas} ${a.pistas === 1 ? 'pista' : 'pistas'}`, a.deshechas.length && `${a.deshechas.length} ${a.deshechas.length === 1 ? 'deshecha' : 'deshechas'}`].filter(Boolean);
  v.querySelector('#jg-sello').innerHTML = G.tipo !== 'partida' ? `<span>Práctica${G.amistosa ? ' amistosa' : ''}: no cuenta para tu Elo</span>`
    : G.amistosa ? '<span>Amistosa: no cuenta para tu Elo ni en tus estadísticas</span>'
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
function fenAntes(k) { const c = reglas(G.fen0); G.jug.slice(0, G.jug.length - k).forEach(j => c.move({ from: j.u.slice(0, 2), to: j.u.slice(2, 4), promotion: j.u[4] || undefined })); return c.fen(); }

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
  // En Freestyle no se crean ejercicios (sus posiciones no se dan en el clásico): se practica al momento
  const porConvertir = j.freestyle ? [] : mias.filter(x => x.t !== 'i' && !momentos.some(m => m.ply === x.ply));
  const el = eloDe(p), dif = el ? el.despues - (el.antes ?? 0) : 0;
  const nT = j.temporada || 1, eloSigue = el ? '' : conVar(j.freestyle ? 'freestyle' : 'clasico', () => eloTxt(nT));
  v.innerHTML = `
    <div class="cab-vista"><a href="#/entrenar" class="btn-ico" aria-label="Volver">${C.ico('atras')}</a><h1 class="oculto">Resultado</h1></div>
    <div class="rep-final desafio-fin jg-final ${res || ''}">
      <span class="etq">${C.ico('motor', 'peq')} ${j.freestyle ? `Freestyle · posición ${j.freestyle.n}` : j.tipo === 'partida' ? 'Partida' : 'Práctica'} · Stockfish ${j.eloMotor} · ${esc(j.ritmo || '')}</span>
      <h2>${titulo}</h2>
      <p class="rep-msg">${esc(MOTIVOS[j.motivo] || '')}${p.apertura ? ` · ${esc(p.apertura)}` : ''}</p>
      ${j.tipo === 'partida' ? (el
        ? `<div class="rep-nota jg-elo-fin"><span>Tu Elo ${j.freestyle ? 'en Freestyle' : 'contra Stockfish'}</span>
            <b>${el.antes == null ? `${el.despues}${el.prov ? '?' : ''}` : `${el.antes} → ${el.despues}${el.prov ? '?' : ''}`}</b>
            <small class="${el.antes == null ? '' : dif > 0 ? 'ok' : dif < 0 ? 'ko' : ''}">${el.antes == null ? '' : `${dif > 0 ? '+' : dif < 0 ? '−' : '±'}${Math.abs(dif)}`}</small>
            </div>`
        : `<p class="jg-sello-fin">${j.amistosa ? 'Amistosa' : esc(sello)} · no cuenta para tu Elo (sigue en ${eloSigue})</p>`)
        : `<p class="nota">Práctica${j.fuente?.titulo ? ` · ${esc(j.fuente.titulo)}` : ''}: no cuenta para tu Elo${sello ? ` · ${esc(sello)}` : ''}.</p>`}
      ${a.barra ? `<p class="nota">Barra vista ${a.barra} ${a.barra === 1 ? 'vez' : 'veces'}.</p>` : j.tipo === 'partida' ? '<p class="nota">Sin mirar la barra.</p>' : ''}
      ${j.misLineas ? htmlMisLineas(p) : ''}
      <h3 class="sec">El análisis de Stockfish</h3>
      ${an ? (j.freestyle ? C.htmlTacticaFreestyle(p) : C.htmlFallosPartida(p)) : ''}
      ${an ? `<div class="err-cifras">
          <div class="ev-b"><b>${n('b')}</b><span>${n('b') === 1 ? 'error grave' : 'errores graves'}</span></div>
          <div class="ev-m"><b>${n('m')}</b><span>${n('m') === 1 ? 'error' : 'errores'}</span></div>
          <div class="ev-i"><b>${n('i')}</b><span>${n('i') === 1 ? 'imprecisión' : 'imprecisiones'}</span></div>
          ${an.prec?.yo != null ? `<div><b>${Math.round(an.prec.yo)}%</b><span>precisión</span></div>` : ''}</div>
          ${an.prec?.rival != null ? `<p class="nota">Precisión de Stockfish: ${Math.round(an.prec.rival)}%.</p>` : ''}`
        : est?.error ? `<p class="nada peq">${esc(est.error)}</p>`
        : `<div class="progreso-barra grande"><span style="width:${est ? Math.round(est.hechas / Math.max(1, est.total) * 100) : 0}%"></span></div><p class="nota">Analizando aquí mismo, sin red… ${est ? `${est.hechas} de ${est.total} posiciones` : ''}</p>`}
      <div class="botones col rep-accion">
        ${an && porConvertir.length ? `<button type="button" class="btn primario" id="jg-conv">${C.ico('mas', 'peq')} Convertir mis errores en ejercicios (${porConvertir.length})</button>` : ''}
        <a class="btn${an && !porConvertir.length ? ' primario' : ''}" href="#/partida/${id}">Ver la partida analizada</a>
        ${j.tipo === 'partida' ? `${j.freestyle ? `<a class="btn" href="#/jugar?pos960=${j.freestyle.n}&otra=${Date.now()}">Revancha en esta posición</a>` : ''}<a class="btn" href="#/jugar?repetir=1&otra=${Date.now()}">${j.freestyle ? 'Otra' : 'Otra igual'}</a><a class="btn" href="#/jugar">Cambiar</a>`
          : `${j.misLineas ? `<a class="btn" href="#/jugar?de=apertura&ap=${j.misLineas.ap}">Jugar otra vez</a>` : ''}${j.fuente?.href ? `<a class="btn" href="${esc(j.fuente.href)}">Volver a ${j.fuente.de === 'linea' ? 'la línea' : j.fuente.de === 'apertura' ? 'la apertura' : j.fuente.de === 'ejemplo' ? 'el ejercicio' : 'la partida'}</a>` : ''}`}
      </div>
      ${an && porConvertir.length ? '<p class="nota">Pasan a ejercicios con la jugada buena de Stockfish, sin tick: revísalos y ponles el tick tú.</p>' : ''}
    </div>`;
  // Tu salida, peor que tu línea: ejercicio de apertura (sin tick), con la jugada de tu línea como solución
  v.querySelectorAll('[data-ml-ej]').forEach(b => b.addEventListener('click', async () => {
    b.disabled = true;
    const s = j.misLineas.salidas[+b.dataset.mlEj], ej = C.leerPgn(p.pgn);
    const x = { ply: s.ply, t: s.veredicto === 'error' ? 'm' : 'i', mejor: s.esperado.san, linea: s.esperado.cont?.length ? s.esperado.cont : [s.esperado.san] };
    if (await C.convertirError(p, ej, x)) {
      const mo = D.lista('momentos').find(y => y.partida_id === p.id && y.ply === s.ply);
      if (mo) await D.guardar('momentos', { ...mo, tipo_error: 'apertura', comentario: `${s.veredicto === 'error' ? 'Error' : 'Imprecisión'} de apertura: en mi línea (${s.esperado.nombre}) tocaba ${etiqueta(s.ply, s.esperado.san)}.` });
      C.aviso('Ejercicio creado, sin tick: revísalo y pónselo tú');
    } else C.aviso('No he podido crear el ejercicio');
    pintarFin();
  }));
  v.querySelector('#jg-conv')?.addEventListener('click', async e => {
    e.currentTarget.disabled = true;
    const ej = C.leerPgn(p.pgn); let k = 0;
    for (const x of porConvertir) if (await C.convertirError(p, ej, x)) k++;
    C.aviso(`${k} ${k === 1 ? 'ejercicio creado' : 'ejercicios creados'}: revisa su ficha y su tipo, y escribe «Qué pasó»`);
    pintarFin();
  });
}
// «Tu repertorio en esta partida» (Jugar mis líneas): hasta dónde llegó tu teoría y qué hacer con cada salida
function htmlMisLineas(p) {
  const m = p.juego.misLineas, sal = m.salidas || [];
  const nJ = k => Math.floor(k / 2) + 1;
  const ed = s => `#/editar-linea/${s.esperado.ap}?l=nueva&tipo=secundaria&${s.vuelta && s.esperado.l ? `base=${s.esperado.l}&ply=${s.esperado.k}` : `partida=${p.id}&desde=${s.ply}&hasta=${s.ply + 1}`}`;
  const verL = s => (s.esperado.l ? `#/linea/${s.esperado.ap}?l=${s.esperado.l}` : `#/apertura/${s.esperado.ap}`);
  const fila = (s, i) => {
    const v = s.veredicto, yo = s.quien === 'yo', bien = yo ? v === 'igual' || v === 'mejor' : v === 'floja';
    const evs = s.evJugada != null ? ` Stockfish: tu línea <b>${evTxt(s.evLinea)}</b> · ${yo ? 'tu jugada' : 'la suya'} <b>${evTxt(s.evJugada)}</b>${v ? `: ${esc(TXT_VEREDICTO[v])}` : ''}.` : '';
    const que = yo ? `Jugaste <b>${esc(etiqueta(s.ply, s.san))}</b>; tu línea (${esc(s.esperado.nombre)}) seguía con <b>${esc(etiqueta(s.ply, s.esperado.san))}</b>.`
      : `Stockfish jugó <b>${esc(etiqueta(s.ply, s.san))}</b>${s.prueba === 'lichess' ? `, una jugada de la gente de tu nivel en Lichess (${s.partidas} partidas)` : s.prueba ? ' para ponerte a prueba' : ''}; tus líneas esperaban <b>${esc(etiqueta(s.ply, s.esperado.san))}</b>.`;
    const btn = yo
      ? (v === 'imprecision' || v === 'error'
        ? (s.vuelta ? `<a class="btn peq" href="${verL(s)}">Practicar mi línea</a>` : `<button type="button" class="btn primario peq" data-ml-ej="${i}">${C.ico('mas', 'peq')} Hacer ejercicio</button>`)
        : `<a class="btn primario peq" href="${ed(s)}">${C.ico('mas', 'peq')} Añadir como línea</a>${v === 'mejor' ? `<a class="btn peq" href="${verL(s)}">Revisar mi línea</a>` : ''}`)
      : `<a class="btn primario peq" href="${ed(s)}">${C.ico('mas', 'peq')} Preparar esta línea</a>`;
    const ya = yo && !s.vuelta && D.lista('momentos').some(x => x.partida_id === p.id && x.ply === s.ply);
    return `<div class="jg-sal ${yo ? 'yo' : 'rival'}${bien ? ' bien' : ''}"><p>${que}${evs}${s.castigo ? ` Lo mejor contra ella: <b>${esc(verSan(s.castigo))}</b>.` : ''}${s.vuelta ? ' <small>(Volviste a tu línea.)</small>' : ''}</p>
      <div class="fila-btn">${ya ? '<span class="ins-rev">✓ Ya es ejercicio</span>' : btn}</div></div>`;
  };
  return `<section class="jg-rep-fin"><span class="etq">📖 Tu repertorio en esta partida</span>
    <p>${m.teoria ? `Seguiste tu teoría hasta la jugada <b>${nJ(m.teoria - 1)}</b>${m.nombre ? ` (${esc(m.nombre)})` : ''}.` : 'Saliste de tu teoría desde el principio.'}${!sal.length && m.teoria ? ' Sin salirte: ¡bien!' : ''}</p>
    ${sal.map(fila).join('')}
    ${m.prueba && m.lichess === 401 ? '<p class="nota">Lichess no ha dejado usar su base de partidas: vuelve a «Conectar con Lichess» en Ajustes. Mientras, te pone a prueba Stockfish.</p>' : ''}
    ${sal.length ? '<p class="nota">Si se salió Stockfish, prepara la línea y coméntala; si te saliste tú y era peor, hazlo ejercicio: «Imprecisión» o «Error de apertura».</p>' : ''}</section>`;
}
// ¿Es tuya la jugada «ply»? (una práctica puede empezar con negras)
export const esMiaP = (p, k) => ((k % 2 === 0) !== !!p.juego?.bn) === (p.color !== 'black');

// ---------------------------------------------------------------------
//  ENTRENAR: el bloque «Jugar contra el motor»
// ---------------------------------------------------------------------
export function bloqueEntrenar() {
  const curso = cargar(), c = cfg(), fs = c.variante === 'freestyle';
  return conVar(fs ? 'freestyle' : 'clasico', () => {
  const rival = c.modo === 'mielo' ? `Mi Elo (${eloMiRival()})` : M.redondearElo(c.elo);
  const ritmo = c.ritmo === 'pers' ? `${c.pers?.m || 15}+${c.pers?.i ?? 0}` : c.ritmo === 'sin' ? 'sin reloj' : c.ritmo;
  const dato = `${fs ? 'Freestyle · ' : ''}Tu Elo: ${eloTxt()} · ${nombreTemporada(temporadaActual())}`;
  const acciones = curso ? `<a class="btn primario peq" href="#/jugar/partida">Seguir la partida</a>`
    : datosMotor().ult ? `<a class="btn primario peq" href="#/jugar?repetir=1">Repetir: ${fs ? 'Freestyle · ' : ''}${rival} · ${ritmo} · ${colorTxt(c.color)}</a><a class="btn peq" href="#/jugar">Elegir</a>`
    : '<a class="btn primario peq" href="#/jugar">Elegir y jugar</a>';
  return { dato, acciones };
  });
}

// ---------------------------------------------------------------------
//  ESTADÍSTICAS (Mi progreso → Contra el motor)
// ---------------------------------------------------------------------
export function graficaMotor(serie) {
  const vals = serie.map(x => x[1]), lo = Math.max(0, Math.floor((Math.min(...vals) - 50) / 100) * 100), hi = Math.ceil((Math.max(...vals) + 50) / 100) * 100;
  const X = i => (serie.length === 1 ? 50 : i / (serie.length - 1) * 100), Y = e => 100 - (e - lo) / Math.max(1, hi - lo) * 100;
  return `<div class="elo-graf jg-graf"><div class="eg-plano" role="img" aria-label="Tu Elo contra Stockfish, partida a partida">
      <span class="gl-y" style="top:0">${hi}</span><span class="gl-y" style="top:100%">${lo}</span>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none"><path class="eg-trazo jg-trazo" d="${serie.map(([, e], i) => `${i ? 'L' : 'M'}${X(i).toFixed(2)},${Y(e).toFixed(2)}`).join(' ')}"/></svg>
      <i class="eg-fin jg-fin-pt" style="left:${X(serie.length - 1)}%;top:${Y(vals.at(-1))}%"></i></div>
    <div class="gb-eje eg-eje"><span>1.ª partida</span><span>${serie.length}.ª</span></div></div>`;
}

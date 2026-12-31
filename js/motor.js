// =====================================================================
//  MdP · motor.js — Stockfish dentro de la app, sin conexión
//  Stockfish.js 19 «lite, single-threaded» (Nathan Rugg / Chess.com,
//  basado en Stockfish; licencia GPL-3.0), en js/motor/. Corre en un
//  Web Worker y habla UCI: la app no se congela mientras piensa.
//  Aquí: la fuerza por Elo (con errores creíbles por debajo de 1320),
//  la pista, la barra de evaluación y el análisis al terminar, con el
//  MISMO formato que el análisis de Lichess (partidas.analisis).
//  by Manuel Esteve
// =====================================================================
import { Chess } from 'https://cdn.jsdelivr.net/npm/chess.js@1.4.0/+esm';
import { reglas, es960 } from './freestyle.js';

const RUTA = new URL('./motor/stockfish-19-lite-single.js', import.meta.url).href;
export const ELO_MIN = 800, ELO_MAX = 2400, ELO_SF = 1320;   // por debajo de 1320, la fuerza la pone la app

// ---------------------------------------------------------------------
//  El Worker: se arranca la primera vez que hace falta y se queda.
//  Las búsquedas van en cola, una detrás de otra.
// ---------------------------------------------------------------------
let worker = null, listo = null, oyente = null, buscando = false;
let cola = Promise.resolve();
const enviar = c => worker.postMessage(c);

function arrancar() {
  if (listo) return listo;
  listo = new Promise((ok, mal) => {
    try { worker = new Worker(RUTA); } catch (e) { mal(e); return; }
    const t = setTimeout(() => mal(new Error('El motor no ha arrancado')), 30000);
    worker.onerror = e => { clearTimeout(t); mal(new Error(e.message || 'El motor ha fallado')); };
    worker.onmessage = e => oyente?.(String(e.data));
    oyente = l => {
      if (l === 'uciok') { enviar('setoption name Hash value 32'); enviar('isready'); }
      else if (l === 'readyok') { clearTimeout(t); oyente = null; ok(); }
    };
    enviar('uci');
  }).catch(e => { try { worker?.terminate(); } catch { /* ya estaba parado */ } worker = null; listo = null; throw e; });
  return listo;
}
// Para que la primera jugada no espere: se puede despertar antes de empezar
export const preparar = () => arrancar().then(() => true, () => false);

function enCola(fn) {
  const r = cola.then(fn, fn);
  cola = r.catch(() => {});
  return r;
}
// Corta la búsqueda en curso (su resultado llega enseguida y quien la pidió lo ignora)
export function parar() { if (buscando && worker) enviar('stop'); }
export const nuevaPartida = () => enCola(async () => { await arrancar(); enviar('ucinewgame'); enviar('isready'); await esperar('readyok'); });
function esperar(linea) { return new Promise(ok => { oyente = l => { if (l === linea) { oyente = null; ok(); } }; }); }

// Puntuación: { cp } o { mate } desde el bando que mueve
function leerInfo(l) {
  if (!/ pv /.test(l) || / (lowerbound|upperbound)/.test(l)) return null;
  const mpv = +(/ multipv (\d+)/.exec(l)?.[1] || 1);
  const sc = / score (cp|mate) (-?\d+)/.exec(l); if (!sc) return null;
  return { mpv, depth: +(/ depth (\d+)/.exec(l)?.[1] || 0), cp: sc[1] === 'cp' ? +sc[2] : null, mate: sc[1] === 'mate' ? +sc[2] : null, pv: l.split(' pv ')[1].trim().split(/\s+/) };
}

//  buscar({ fen, multipv, depth, movetime, nodes, elo, alInfo }) → { best, lineas: [{ cp, mate, pv }] }
//  elo (≥ 1320): Stockfish se limita a ese Elo (UCI_LimitStrength)
export function buscar(o) {
  return enCola(async () => {
    await arrancar();
    enviar(`setoption name MultiPV value ${o.multipv || 1}`);
    // (6.22.0) Freestyle: Stockfish en su modo 960 (enroca llevando el rey a la torre)
    enviar(`setoption name UCI_Chess960 value ${es960(o.fen) ? 'true' : 'false'}`);
    enviar(`setoption name UCI_LimitStrength value ${o.elo ? 'true' : 'false'}`);
    if (o.elo) enviar(`setoption name UCI_Elo value ${Math.max(ELO_SF, Math.min(3190, Math.round(o.elo)))}`);
    enviar(`position fen ${o.fen}`);
    return new Promise(ok => {
      const lineas = new Map();
      oyente = l => {
        if (l.startsWith('info ')) {
          const x = leerInfo(l); if (!x) return;
          lineas.set(x.mpv, x);
          // (6.21.0) Para el tablero de análisis: lo que va viendo, cada vez que termina una profundidad
          if (o.alInfo && x.mpv === (o.multipv || 1)) o.alInfo([...lineas.values()].sort((a, b) => a.mpv - b.mpv));
          return;
        }
        if (l.startsWith('bestmove')) {
          oyente = null; buscando = false;
          const best = l.split(/\s+/)[1];
          ok({ best: best && best !== '(none)' ? best : null, lineas: [...lineas.values()].sort((a, b) => a.mpv - b.mpv) });
        }
      };
      buscando = true;
      enviar('go' + (o.depth ? ` depth ${o.depth}` : '') + (o.movetime ? ` movetime ${o.movetime}` : '') + (o.nodes ? ` nodes ${o.nodes}` : ''));
    });
  });
}

// (6.42.0) Una mirada que va a más mientras tú piensas, y que se corta cuando hace falta:
//  hasta(d): en cuanto llegue a esa profundidad, para (si ya la pasó, ahora mismo) → la promesa de haber terminado
//  en(z): lo que veía z escalones antes del último: { d, cp (de quien mueve), pv }. Dos miradas que no coinciden: está en duda
export function sonda(fen, tope = 20, ms = 0) {
  const h = new Map(); let corta = tope, fin = false;
  const s = {
    fen, get d() { return Math.max(0, ...h.keys()); }, get fin() { return fin; },
    hasta: d => { corta = Math.min(corta, d); if (!fin && h.size && s.d >= corta) parar(); return s.listo; },
    en: (z = 0) => { const d = s.d - z; let k = 0; for (const x of h.keys()) if (x <= d && x > k) k = x; return h.get(k) || h.get(Math.min(...h.keys())); },
  };
  const ver = l => { const x = l[0]; if (x?.pv?.length) h.set(x.depth, { d: x.depth, cp: cpDe(x), pv: x.pv }); };
  s.listo = buscar({ fen, depth: tope, ...(ms ? { movetime: ms } : {}), alInfo: l => { ver(l); if (s.d >= corta) parar(); } }).then(r => { ver(r.lineas); fin = true; return s; });
  return s;
}

// ---------------------------------------------------------------------
//  Puntuaciones, probabilidad de ganar y precisión (fórmulas de Lichess)
// ---------------------------------------------------------------------
const MATE = 10000;
// Centipeones para el bando que mueve (un mate cuenta como muchísimo)
export const cpDe = x => (x.mate != null ? (x.mate > 0 ? MATE - x.mate : -MATE - x.mate) : x.cp);
// Probabilidad de ganar (0–100) con una ventaja en centipeones. Lichess la corta en ±1000.
export const probGanar = cp => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * Math.max(-1000, Math.min(1000, cp)))) - 1);
// Precisión de una jugada según lo que cae la probabilidad de ganar
export const precisionJugada = caida => Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * Math.max(0, caida)) - 3.1669));
// Precisión de la partida (como Lichess): media de la ponderada por lo movida que estaba la
// posición (desviación de la probabilidad en una ventana de jugadas) y de la armónica.
function precisionPartida(wins, color, blancaEmpieza = true) {
  // wins: probabilidad de ganar de las blancas en cada posición (0 … n)
  const n = wins.length - 1; if (n < 1) return null;
  const ventana = Math.max(2, Math.min(8, Math.floor(n / 10)));
  const pesos = [];
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, Math.min(i, n + 1 - ventana)), trozo = wins.slice(a, a + ventana);
    const media = trozo.reduce((s, x) => s + x, 0) / trozo.length;
    const desv = Math.sqrt(trozo.reduce((s, x) => s + (x - media) ** 2, 0) / trozo.length);
    pesos.push(Math.max(0.5, Math.min(12, desv)));
  }
  const precs = [], ps = [];
  for (let i = 0; i < n; i++) {
    const deBlancas = (i % 2 === 0) === blancaEmpieza;   // i: la jugada que lleva de la posición i a la i+1
    if ((deBlancas ? 'white' : 'black') !== color) continue;
    const antes = deBlancas ? wins[i] : 100 - wins[i], despues = deBlancas ? wins[i + 1] : 100 - wins[i + 1];
    precs.push(precisionJugada(antes - despues)); ps.push(pesos[i]);
  }
  if (!precs.length) return null;
  const pond = precs.reduce((s, x, i) => s + x * ps[i], 0) / ps.reduce((s, x) => s + x, 0);
  const arm = precs.length / precs.reduce((s, x) => s + 1 / Math.max(x, 0.01), 0);
  return Math.round(((pond + arm) / 2) * 10) / 10;
}
const evTxt = cpB => (Math.abs(cpB) >= MATE - 500 ? `#${cpB > 0 ? '' : '-'}${MATE - Math.abs(cpB)}` : (cpB / 100).toFixed(2));

// De UCI a SAN siguiendo una línea desde una posición (se para si algo no cuadra)
export function sanes(fen, ucis, max = 99) {
  const c = reglas(fen), r = [];
  for (const u of ucis.slice(0, max)) {
    try { const m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined }); r.push(m.san); } catch { break; }
  }
  return r;
}

// ---------------------------------------------------------------------
//  LA JUGADA DEL MOTOR según el Elo
//  · 1320 o más: Stockfish se limita a ese Elo (UCI_LimitStrength).
//  · Menos de 1320: poca profundidad y, entre sus candidatas (MultiPV), a veces una peor,
//    con más probabilidad cuanto más bajo el Elo. Errores CREÍBLES: jugadas que un motor de
//    poca profundidad ve como razonables (una pieza que tarda en verse), nunca una pieza
//    regalada a un peón ni un mate en una por debajo de los 1000.
//  · En las primeras jugadas, variado como un humano: entre las casi iguales, una al azar.
//  Devuelve { uci, dudas (posición complicada), obvia (solo hay una buena) }
// ---------------------------------------------------------------------
const VALOR = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
function creible(fen, uci, elo) {
  const c = reglas(fen);
  let m; try { m = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || 'q' }); } catch { return false; }
  if (elo >= 1000 && c.moves().some(s => s.endsWith('#'))) return false;   // deja mate en una
  if (elo >= 900 && m.piece !== 'p' && VALOR[m.piece] > 1) {
    // ¿se la come un peón ahí mismo? Eso no es un despiste creíble, es un regalo
    const peonAtaca = c.moves({ verbose: true }).some(x => x.piece === 'p' && x.to === m.to && x.flags.includes('c'));
    if (peonAtaca && !m.captured) return false;
  }
  return true;
}
export async function jugadaMotor(fen, elo, { ply = 0 } = {}) {
  elo = Math.max(ELO_MIN, Math.min(ELO_MAX, elo));
  // Vistazo rápido: las candidatas, para saber si la posición es complicada u obvia
  // (6.21.0) Por debajo de 1200, más flojo: mira menos (800 → 2 jugadas, 1000 → 4, 1200 → 5) y entre más candidatas
  const vista = await buscar({ fen, multipv: elo < 1100 ? 8 : elo < ELO_SF ? 6 : 4, depth: elo < ELO_SF ? Math.round(2 + (elo - ELO_MIN) / 120) : 10 });
  const cands = vista.lineas.filter(x => x.pv?.length).map(x => ({ uci: x.pv[0], cp: cpDe(x) }));
  if (!cands.length) return { uci: vista.best, dudas: false, obvia: true };
  const mejor = cands[0].cp;
  const perdida = x => mejor - x.cp;
  const dudas = cands.length > 1 && perdida(cands[1]) < 30;
  const obvia = cands.length === 1 || perdida(cands[1]) > 150;
  // Apertura: variado como un humano (entre las que casi no pierden)
  if (ply < 10) {
    const casi = cands.filter(x => perdida(x) <= (elo < 1500 ? 35 : 20));
    if (casi.length > 1 && Math.random() < 0.7) return { uci: casi[Math.floor(Math.random() * casi.length)].uci, dudas, obvia };
  }
  if (elo >= ELO_SF) {
    const r = await buscar({ fen, elo, movetime: 350 });
    return { uci: r.best || cands[0].uci, dudas, obvia };
  }
  // Por debajo de 1320: un poco de azar entre las candidatas…
  const T = 30 + (ELO_SF - elo) * 0.55;            // 800 → 316 · 1000 → 206 · 1200 → 96
  const tope = 150 + (ELO_SF - elo) * 1.2;         // lo más que puede perder una elección «normal»
  const validas = cands.filter(x => perdida(x) <= tope && (perdida(x) < 60 || creible(fen, x.uci, elo)));
  // …y, de vez en cuando, un despiste: una jugada que parece buena y no lo es
  const despiste = 0.03 + Math.max(0, (1300 - elo) / 500) * 0.19;   // 800 → 22 % · 1000 → 14 % · 1200 → 7 %
  if (Math.random() < despiste) {
    const malas = validas.filter(x => perdida(x) >= 80);
    if (malas.length) return { uci: malas[Math.floor(Math.random() * malas.length)].uci, dudas: true, obvia: false };
  }
  const pesos = validas.map(x => Math.exp(-perdida(x) / T)), total = pesos.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < validas.length; i++) { r -= pesos[i]; if (r <= 0) return { uci: validas[i].uci, dudas, obvia }; }
  return { uci: cands[0].uci, dudas, obvia };
}

// La mejor jugada (para la pista), a toda fuerza
export async function mejorJugada(fen) {
  const r = await buscar({ fen, depth: 14 });
  const x = r.lineas[0];
  return { uci: r.best, cp: x ? cpDe(x) : 0, pv: x?.pv || [] };
}
// La evaluación (para la barra), desde las blancas, en centipeones
export async function evaluar(fen) {
  const r = await buscar({ fen, depth: 14 });
  const x = r.lineas[0]; if (!x) return null;
  const cp = cpDe(x);
  return fen.split(' ')[1] === 'w' ? cp : -cp;
}

// ---------------------------------------------------------------------
//  ANÁLISIS DE UNA PARTIDA, sin red, con el formato del de Lichess:
//  { fecha, e: [{ ply, t: 'b'|'m'|'i', mejor, ev, linea }], cp: [centipeones], prec: { yo, rival } }
//  Imprecisión, error y error grave: la probabilidad de ganar cae 5, 10 y 15 puntos.
//  fen0: la posición de partida · ucis: las jugadas · color: el tuyo
//  progreso(hechas, total) · cancelado(): si devuelve true, se para
// ---------------------------------------------------------------------
export async function analizarPartida(fen0, ucis, color, { progreso = () => {}, cancelado = () => false, profundidad = 13, hoy = null } = {}) {
  const c = reglas(fen0), fens = [c.fen()];
  for (const u of ucis) { c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined }); fens.push(c.fen()); }
  const cpB = [], pvs = [];
  for (let i = 0; i < fens.length; i++) {
    if (cancelado()) return null;
    const pos = reglas(fens[i]), blancas = fens[i].split(' ')[1] === 'w';
    let cp, pv = [];
    if (pos.isCheckmate()) cp = -MATE;
    else if (pos.isDraw() || pos.isStalemate()) cp = 0;
    else { const r = await buscar({ fen: fens[i], depth: profundidad }); const x = r.lineas[0]; cp = x ? cpDe(x) : 0; pv = x?.pv || (r.best ? [r.best] : []); }
    cpB.push(blancas ? cp : -cp); pvs.push(pv);
    progreso(i + 1, fens.length);
  }
  const wins = cpB.map(probGanar), e = [];
  const blancaEmpieza = fens[0].split(' ')[1] === 'w';
  for (let i = 0; i < ucis.length; i++) {
    const deBlancas = (i % 2 === 0) === blancaEmpieza;
    const antes = deBlancas ? wins[i] : 100 - wins[i], despues = deBlancas ? wins[i + 1] : 100 - wins[i + 1];
    const caida = antes - despues;
    const t = caida >= 15 ? 'b' : caida >= 10 ? 'm' : caida >= 5 ? 'i' : null;
    if (!t || !pvs[i].length || pvs[i][0] === ucis[i]) continue;
    const linea = sanes(fens[i], pvs[i], 8);
    if (!linea.length) continue;
    e.push({ ply: i, t, mejor: linea[0], ev: `${evTxt(cpB[i])} → ${evTxt(cpB[i + 1])}`, linea });
  }
  const rival = color === 'white' ? 'black' : 'white';
  // cp: la ventaja tras cada jugada, para la gráfica (el mismo formato que las de Lichess)
  return { fecha: hoy || new Date().toISOString().slice(0, 10), e, cp: cpB.slice(1).map(Math.round), prec: { yo: precisionPartida(wins, color, blancaEmpieza), rival: precisionPartida(wins, rival, blancaEmpieza) }, motor: 'stockfish' };
}

// ---------------------------------------------------------------------
//  TU ELO CONTRA EL MOTOR (Elo clásico)
//  esperado = 1 / (1 + 10^((rival − yo)/400)) · nuevo = yo + K·(resultado − esperado)
//  K = 40 las primeras 30 partidas de la temporada; luego 20. Nunca baja de 0.
// ---------------------------------------------------------------------
export const esperado = (yo, rival) => 1 / (1 + 10 ** ((rival - yo) / 400));
export const kDe = jugadas => (jugadas < 30 ? 40 : 20);
export function eloNuevo(yo, rival, resultado, jugadas) {
  return Math.max(0, Math.round(yo + kDe(jugadas) * (resultado - esperado(yo, rival))));
}
export const redondearElo = e => Math.max(ELO_MIN, Math.min(ELO_MAX, Math.round(e / 50) * 50));

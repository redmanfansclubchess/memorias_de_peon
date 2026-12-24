// =====================================================================
//  MdP · celadas.js — LAS CELADAS, en dos grupos (6.34.0)
//  · «Mis celadas»: el rival se equivoca y tú castigas. { tipo: 'trampa', pgn }
//  · «¡Peligro! Celada a la vista»: te la ponen a ti y no hay que caer. { tipo: 'trampa', peligro: true, pgn, caida }:
//    pgn es la línea buena (tu defensa) y caida, la línea en la que caes. Se separan en una jugada tuya.
//  Aquí, lo que se calcula con Stockfish: dónde está el error, cuál era la buena y si a ti te conviene ponerla.
// =====================================================================
import { reglas } from './freestyle.js';
import { FEN_INICIAL } from './tablero.js';
import { buscar, cpDe } from './motor.js';

export const esPeligro = (a, l) => l?.tipo === 'trampa' && (!!l.peligro || (!!l.juega && l.juega !== a.color));
const contrario = c => (c === 'white' ? 'black' : 'white');
const deQuien = k => (k % 2 === 0 ? 'white' : 'black');
const fenAntes = (ej, k) => (k ? ej.jugadas[k - 1].fen : FEN_INICIAL);
const valorFinal = c => (c.isCheckmate() ? -10000 : 0);   // para quien mueve

// La jugada con la que se equivoca un bando (mira las últimas jugadas de la línea): { k, pierde, antes, linea }
export async function buscarError(ej, bando, { atras = 14 } = {}) {
  const n = ej.jugadas.length, desde = Math.max(0, n - atras), ev = new Map();
  const mirar = async k => {   // la posición tras k jugadas, para quien mueve
    if (ev.has(k)) return ev.get(k);
    const fen = fenAntes(ej, k), c = reglas(fen); let r;
    if (c.isGameOver()) r = { cp: valorFinal(c), pv: [] };
    else { const x = (await buscar({ fen, depth: 14 })).lineas[0]; r = { cp: cpDe(x), pv: x.pv || [] }; }
    ev.set(k, r); return r;
  };
  const tope = x => Math.max(-1000, Math.min(1000, x));
  const todos = [];
  for (let k = desde; k < n; k++) {
    if (deQuien(k) !== bando) continue;
    const a = await mirar(k), b = await mirar(k + 1);
    todos.push({ k, pierde: tope(a.cp) - tope(-b.cp), antes: a.cp, linea: a.pv, tras: b.pv });
  }
  // El error es el primero que ya hace daño de verdad; lo que venga después, con la partida perdida, no cuenta
  const max = Math.max(0, ...todos.map(x => x.pierde)); return todos.find(x => x.pierde >= Math.max(80, max * .35)) || todos.find(x => x.pierde === max) || null;
}
// Una línea a partir de las jugadas de otra (hasta k) y de las que da Stockfish
function conJugadas(ej, k, ucis, comentario = '') {
  const c = reglas(fenAntes(ej, k)), jugadas = ej.jugadas.slice(0, k).map(j => ({ ...j, formas: [...(j.formas || [])] }));
  for (const [i, u] of ucis.entries()) {
    let m = null; try { m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); } catch { /* no cuadra */ } if (!m) break;
    jugadas.push({ san: m.san, uci: u, fen: c.fen(), comentario: i ? '' : comentario, formas: i ? [] : [{ orig: u.slice(0, 2), dest: u.slice(2, 4), brush: 'green' }] });
  }
  return { ...ej, jugadas };
}
// De la línea en la que caes, la buena: { buena, caida, k } o null si en ella no te equivocas
export async function completar(caida, color) {
  const e = await buscarError(caida, color); if (!e || e.pierde < 80) return null;
  let entera = caida; if (caida.jugadas.length < e.k + 2 && e.tras.length) { entera = conJugadas(caida, caida.jugadas.length, e.tras.slice(0, 3)); entera.jugadas.slice(caida.jugadas.length).forEach(j => { j.formas = []; }); }
  return { buena: conJugadas(caida, e.k, e.linea.slice(0, 5)), caida: entera, k: e.k };
}
// Una celada mía: ¿y si el rival no cae? { k: su error, mejor: { san, … }, ev: cómo quedas tú (centipeones) }
export async function siNoCae(ej, color) {
  const e = await buscarError(ej, contrario(color)); if (!e || !e.linea.length) return null;
  const linea = conJugadas(ej, e.k, e.linea.slice(0, 3));
  return { k: e.k, mejor: linea.jugadas[e.k], ev: -e.antes, linea };
}

// =====================================================================
//  MdP · calculo.js — CÁLCULO DE VARIANTES: corregir lo que has calculado
//  · comparar(): tu variante contra la del ejercicio y sus «otras jugadas buenas».
//    El acierto lo decide SIEMPRE el ejercicio, nunca Stockfish.
//  · juzgar(): Stockfish solo explica tu primera jugada mala (cómo te castiga el rival),
//    o avisa de que era igual de buena que la del ejercicio.
// =====================================================================
import { reglas } from './freestyle.js';
import { buscar, cpDe, probGanar } from './motor.js';

const turnoDe = fen => fen.split(' ')[1];
const misma = (sol, uci) => sol.uci === uci || (sol.uci.length === 4 && sol.uci === uci.slice(0, 4));

// movs: [{ uci }] desde la pregunta (ply «inicio») → { tipo, i, linea }
//  bien: entera · corta: bien hasta ahí, pero sigue · mal: tu jugada i no es · rival: la defensa i es otra
//  linea: la solución que ibas siguiendo (la principal o la de «otra jugada buena») · principal: si es la principal
export function comparar(ej, inicio, movs) {
  let linea = ej.jugadas.slice(inicio), principal = true;
  // si acaba con una jugada del rival, esa no hace falta calcularla
  const corta = l => (l.length % 2 ? l : l.slice(0, -1));
  for (let i = 0; i < movs.length && i < linea.length; i++) {
    if (misma(linea[i], movs[i].uci)) continue;
    const mia = i % 2 === 0;
    const alt = mia && (linea[i].alt || []).find(v => v[0] && misma(v[0], movs[i].uci));
    if (alt) { linea = [...linea.slice(0, i), ...alt]; principal = false; continue; }
    return { tipo: mia ? 'mal' : 'rival', i, linea: corta(linea), principal };
  }
  linea = corta(linea);
  return { tipo: movs.length < linea.length ? 'corta' : 'bien', i: Math.min(movs.length, linea.length), linea, principal };
}

// La puntuación de una posición, vista por quien ACABA de mover en ella
async function nota(fen) {
  const c = reglas(fen);
  if (c.isCheckmate()) return { cp: 10000, mate: 0, pv: [] };
  if (c.isStalemate() || c.isDraw()) return { cp: 0, mate: null, tablas: true, pv: [] };
  const r = await buscar({ fen, depth: 14 }), x = r.lineas[0];
  if (!x) throw new Error('sin análisis');
  return { cp: -cpDe(x), mate: x.mate != null ? -x.mate : null, pv: x.pv || [] };
}
const ganaMate = x => x.mate != null && x.cp > 0;
const pts = cp => `${cp > 0 ? '+' : cp < 0 ? '−' : ''}${(Math.abs(cp) / 100).toFixed(1).replace('.', ',')}`;

// fenBuena / fenMia: la posición tras la jugada del ejercicio y tras la tuya
//  → { nivel, igual, texto, castigo: [{ uci, san, fen }…] }. La evaluación, como siempre, desde las blancas
//  nivel: 'igual' (tan buena o mejor) · 'floja' (no estropea nada, pero hay algo mejor: no es un fallo,
//  se sigue buscando) · 'mal' (pierdes la ventaja o quedas peor: Stockfish lo enseña)
export async function juzgar(fenBuena, fenMia) {
  const a = await nota(fenBuena), b = await nota(fenMia);
  const blancas = turnoDe(fenMia) === 'b', ev = b.mate == null ? ` (${pts(blancas ? b.cp : -b.cp)})` : '';
  const cae = probGanar(a.cp) - probGanar(b.cp);
  const igual = ganaMate(a) ? ganaMate(b) && b.mate <= a.mate : ganaMate(b) || cae < 5;
  const nivel = igual ? 'igual' : !b.tablas && (ganaMate(b) || b.cp >= 100 || (cae < 10 && b.cp > -50)) ? 'floja' : 'mal';
  const castigo = [], c = reglas(fenMia);
  for (const u of b.pv.slice(0, 5)) {
    let m = null; try { m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); } catch { /* línea cortada */ }
    if (!m) break;
    castigo.push({ uci: u, san: m.san, fen: c.fen() });
  }
  const texto = igual ? (b.mate === 0 ? 'Lo tuyo también es mate.' : cae < -5 ? `Stockfish la ve incluso mejor${ev}.` : `Stockfish la ve igual de buena${ev}.`)
    : b.tablas ? 'Con tu jugada la partida queda en tablas.'
    : b.mate != null && b.cp < 0 ? `Con tu jugada te dan mate en ${Math.abs(b.mate)}.`
    : ganaMate(b) ? 'También hay mate, pero más largo.'
    : ganaMate(a) && b.cp >= 150 ? `Sigues ganando${ev}, pero hay algo mucho más fuerte.`
    : b.cp >= 150 ? `Sigues ganando${ev}, pero hay algo más fuerte.`
    : b.cp >= 100 ? `Sigues mejor${ev}, pero hay algo más fuerte.`
    : nivel === 'floja' ? `No es mala${ev}, pero hay algo mejor.`
    : b.cp >= 50 ? `Te quedas solo un poco mejor${ev}.`
    : b.cp > -50 ? `Se te escapa la ventaja: queda igualado${ev}.`
    : b.cp > -300 ? `Quedas peor${ev}.` : `Quedas casi perdido${ev}.`;
  return { nivel, igual, texto, castigo };
}

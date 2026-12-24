// =====================================================================
//  MdP · calculo.js — CÁLCULO DE VARIANTES: corregir lo que has calculado
//  · comparar(): tu variante contra la del ejercicio y sus «otras jugadas buenas».
//    El acierto lo decide SIEMPRE el ejercicio, nunca Stockfish.
//  · juzgar(): Stockfish solo explica tu primera jugada mala (cómo te castiga el rival),
//    o avisa de que era igual de buena que la del ejercicio.
//  · juzgarSalida(): te sales de tu línea en la apertura, ¿te cuesta algo o vale para tu repertorio? (6.33.0)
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
  const linea = [], c = reglas(fenMia);
  for (const u of b.pv.slice(0, 11)) {
    let m = null; try { m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); } catch { /* línea cortada */ }
    if (!m) break;
    linea.push({ uci: u, san: m.san, fen: c.fen(), come: !!m.captured });
  }
  const castigo = linea.slice(0, hastaClaro(fenMia, linea, b.mate != null && b.cp < 0));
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
  // La barra: cómo estabas (con la buena) y cómo quedas, en probabilidad de ganar de las blancas
  const barra = x => (blancas ? 100 - probGanar(x.cp) : probGanar(x.cp));
  return { nivel, igual, texto, castigo, antes: barra(a), despues: barra(b) };
}
// (6.34.0) Cuántas jugadas del castigo enseñar: hasta el mate; si pierdes material, hasta que ha caído y ya no lo
// recuperas; si solo quedas peor, las tres primeras. Como mucho, unas cinco del rival.
const PESO = { p: 1, n: 3, b: 3, r: 5, q: 9 };
const cuenta = (fen, yo) => [...fen.split(' ')[0]].reduce((s, ch) => s + (PESO[ch.toLowerCase()] || 0) * ((ch === ch.toLowerCase()) === (yo === 'b') ? 1 : -1), 0);
function hastaClaro(fenMia, linea, hayMate) {
  if (hayMate) return Math.min(linea.length, 11);
  const yo = turnoDe(fenMia) === 'b' ? 'w' : 'b', saldo = [cuenta(fenMia, yo), ...linea.map(x => cuenta(x.fen, yo))];
  let n = linea.length; while (n > 1 && linea[n - 1].come) n--;   // la línea puede acabar a medio cambio: ahí no se mide
  const final = saldo[n]; if (final >= saldo[0]) return Math.min(3, linea.length);
  let k = n; while (k > 1 && saldo[k - 1] === final) k--;
  return Math.max(Math.min(3, linea.length), Math.min(k, 9));
}
// La ventaja de una posición para la barra (probabilidad de ganar de las blancas), sin gastar mucho
export async function barraDe(fen) {
  const c = reglas(fen); if (c.isCheckmate()) return turnoDe(fen) === 'w' ? 0 : 100; if (c.isDraw()) return 50;
  const x = (await buscar({ fen, depth: 11 })).lineas[0]; if (!x) return null;
  const p = probGanar(cpDe(x)); return turnoDe(fen) === 'w' ? p : 100 - p;
}

// (6.33.0) Te sales de tu línea: tu jugada contra la que tenías preparada, en la misma posición y con la misma
// profundidad. Si Stockfish ve una bastante mejor que las dos, se compara con esa.
//  → { cuesta: centipeones que pierdes (0 = nada), buena: san de la mejor, esLinea: si la buena es la tuya }
export const VALE = 30;          // menos de 0,3 peones: igual de buena
export async function juzgarSalida(fen, mia, linea) {
  const tras = san => { const c = reglas(fen), m = san && c.move(san); return m ? { san: m.san, fen: c.fen() } : null; };
  const ver = async f => { const c = reglas(f); if (c.isCheckmate()) return 10000; if (c.isDraw() || c.isStalemate()) return 0;
    const x = (await buscar({ fen: f, depth: 15 })).lineas[0]; if (!x) throw new Error('sin análisis'); return Math.max(-1000, Math.min(1000, -cpDe(x))); };
  const a = tras(mia); if (!a) throw new Error('jugada imposible');
  let b = null; try { b = tras(linea); } catch { /* tu línea no cuadra aquí: solo cuenta la mejor de Stockfish */ }
  const yo = await ver(a.fen);
  let ref = b ? { san: b.san, cp: await ver(b.fen), esLinea: true } : null;
  const u = (await buscar({ fen, depth: 15 })).best;
  if (u) {
    const c = reglas(fen), m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
    if (m.san !== a.san && m.san !== ref?.san) { const cp = await ver(c.fen()); if (!ref || cp - ref.cp > 60) ref = { san: m.san, cp, esLinea: false }; }
  }
  const pierde = ref ? ref.cp - yo : 0;
  return { cuesta: pierde > VALE ? Math.round(pierde) : 0, buena: ref?.san || a.san, esLinea: !!ref?.esLinea };
}

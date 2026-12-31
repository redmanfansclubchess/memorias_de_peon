// =====================================================================
//  MdP · explica.js — POR QUÉ UNA JUGADA ES MALA, dicho para que se entienda (6.41.0)
//  Para «Medio juego sin red», pero no depende de él.
//  · regla(A, B, cae): ¿quita una vida? Solo si baja 2 puntos o más y te deja igualado o peor (6.42.1)
//  · premio({…}): la copa o la medalla, según cómo acabas comparado con cómo empezaste
//  · explicar({…}): qué te hace él, jugada a jugada y hasta el final, qué piezas pierdes y ganas, y qué tenía la buena
//  · motivo, estado, numeros: lo mismo en una frase. Los números, siempre desde las blancas, como en Lichess
//  A y B: tu ventaja en centipeones, desde TU lado, con la jugada buena y con la tuya
//  by Manuel Esteve
// =====================================================================
import * as M from './motor.js';
import { reglas } from './freestyle.js';
import { decirPiezas, contar } from './calculo.js';
import { verSan } from './tablero.js';
import { leer, alcance, atacan, sq, VAL, EL, rey, blanca } from './planes.js';

const CLARA = 100;           // más de un peón: ventaja clara
const BAJA = 200, QUEDA = 50, PERDIENDO = -200;   // las tres cifras de las vidas y los premios, en centipeones y desde TU lado
const PLIES = 11;            // hasta dónde se mira: unas cinco jugadas de cada uno

// 'ok' · 'i' imprecisión · 'vida'. Con negras es igual: A y B ya vienen desde tu lado
export function regla(A, B, cae) {
  if (A - B >= BAJA && B <= QUEDA) return 'vida'; return cae < 5 ? 'ok' : 'i';
}
// La última vida solo se pierde si te quedas perdiendo de verdad: igualado, se sigue jugando
export const aguanta = B => B > PERDIENDO;
// v0: cómo empezaste · v1: cómo acabas · min: lo peor que has ido · gran: hubo un jugadón · salvadas: errores gordos que la última vida aguantó
// Se compara en probabilidad de ganar: medio punto pesa más cerca del 0 que cuando ya ganas de mucho
export function premio({ vidas = 0, v0, v1, min = v0, gran = false, salvadas = 0 }) {
  const d = M.probGanar(v1) - M.probGanar(v0), igual = d >= -3; if (v1 <= PERDIENDO && !(v0 <= PERDIENDO && igual)) return null;
  const n = vidas ? (d > 3 ? 3 : d >= -10 ? 2 : 1) : igual || remonta(min, v1) ? 3 : v1 > -CLARA ? 2 : 1;
  return (vidas ? 'm-' : '') + ['bronce', 'plata', 'oro'][Math.max(1, Math.min(3, n + (gran ? 1 : 0) - salvadas)) - 1];
}
export const remonta = (min, v1) => min <= PERDIENDO && v1 >= -30;
export const estado = cp => (cp >= 9000 ? 'con mate a favor' : cp <= -9000 ? 'con mate en contra' : cp >= 200 ? 'ganando' : cp > CLARA ? 'claramente mejor' : cp >= 50 ? 'un poco mejor' : cp > -50 ? 'igualado' : cp >= -CLARA ? 'un poco peor' : cp > -200 ? 'claramente peor' : 'perdiendo');
export function motivo(A, B) {
  const a = estado(A), b = estado(B), va = a === b ? (B > 0 ? `Sigues ${b}, pero con menos ventaja` : B > -50 ? 'Sigues igualado, pero podías estar mejor' : `Ya ibas ${a}, y ahora mucho más`) : `Ibas ${a} y ahora vas ${b}`, une = va[0].toLowerCase() + va.slice(1);
  if (B > CLARA) return a === b ? `${va}.` : `Sigues mejor, pero menos: ${une}.`;
  if (A > CLARA) return `Se te va la ventaja: ${une}.`; if (B < -CLARA && A >= -CLARA) return `Pasas a ir peor: ${une}.`; return `${va}.`;
}

const PESO = { p: 1, n: 3, b: 3, r: 5, q: 9 }, turno = f => f.split(' ')[1], SIN = x => x.replace(/^(el|la) /, '');
const suma = (fen, yo) => { const n = contar(fen, yo === 'w'), m = contar(fen, yo !== 'w'); return Object.keys(PESO).reduce((s, k) => s + PESO[k] * (n[k] - m[k]), 0); };
// Qué cambia de manos: { pierdo, gano } por piezas. Lo que se cambia por algo igual (y caballo por alfil) no se cuenta
export function caen(fa, fb, yo) {
  const w = yo === 'w', a = contar(fa, w), b = contar(fb, w), c = contar(fa, !w), d = contar(fb, !w), pierdo = {}, gano = {}, corona = d.q > c.q, corono = b.q > a.q;
  for (const k of 'qrbnp') { pierdo[k] = Math.max(0, a[k] - b[k]); gano[k] = Math.max(0, c[k] - d[k]); const x = Math.min(pierdo[k], gano[k]); pierdo[k] -= x; gano[k] -= x; }
  for (const [x, y] of [['n', 'b'], ['b', 'n']]) { const z = Math.min(pierdo[x], gano[y]); pierdo[x] -= z; gano[y] -= z; }
  if (corona && gano.p) gano.p--; if (corono && pierdo.p) pierdo.p--;
  return { pierdo, gano, corona, corono };
}

// Lo que sigue desde una posición, con las mejores jugadas de los dos. Si se queda corta, se mira otra vez desde el final
async function linea(fen, depth, pv = null) {
  const jug = []; let f = fen, cp = null;
  for (let v = 0; v < 3 && jug.length < PLIES + 1; v++) {
    const c = reglas(f); if (c.isGameOver()) break;
    let l = v || !pv ? null : pv;
    if (!l) { const x = (await M.buscar({ fen: f, depth: v ? 11 : depth })).lineas[0]; if (!x?.pv?.length) break; l = x.pv; cp ??= M.cpDe(x); }
    for (const u of l) { let m = null; try { m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); } catch { /* línea cortada */ } if (!m) break; jug.push({ uci: u, san: m.san, fen: c.fen(), come: m.captured || '' }); if (jug.length > PLIES) break; }
    f = jug.at(-1)?.fen || f;
  }
  return { cp, jug };
}
// Hasta dónde enseñarla: el material ya es el del final y no se está a medio cambio → { k, saldo }
function cierre(fen0, jug, yo) {
  const S = [suma(fen0, yo), ...jug.map(x => suma(x.fen, yo))], n = Math.min(PLIES, jug.length), quieta = k => !jug[k]?.come && (k < jug.length || !jug[k - 1]?.come || reglas(jug[k - 1].fen).isGameOver());
  if (n && reglas(jug[n - 1].fen).isCheckmate()) return { k: n, saldo: S[n] };
  let t = n; while (t > 0 && !quieta(t)) t--; if (!t) t = n;
  let k = t; while (k > 1) { let j = k - 1; while (j > 0 && !quieta(j)) j--; if (j < 1 || S[j] !== S[t]) break; k = j; }
  return { k, saldo: S[t] };
}

// Para enseñar unas pocas jugadas sin cortar un cambio por la mitad
export const corta = (jug, min) => { let k = Math.min(min, jug.length); while (k < jug.length && jug[k].come && k < PLIES) k++; return k; };
// Le comen (o te comen) y se podía recuperar, pero no es lo mejor: ¿qué pasa si se recupera? Es lo primero que uno se pregunta
async function siRecupera(jug, yo) {
  const a = jug[0]; if (!a?.come || !jug[1] || jug[1].uci.slice(2, 4) === a.uci.slice(2, 4)) return null;
  const c = reglas(a.fen), l = c.moves({ verbose: true }).filter(m => m.to === a.uci.slice(2, 4) && m.captured).sort((x, y) => (PESO[x.piece] || 99) - (PESO[y.piece] || 99))[0]; if (!l) return null;
  c.move({ from: l.from, to: l.to, promotion: l.promotion }); const uno = { uci: l.from + l.to + (l.promotion || ''), san: l.san, fen: c.fen(), come: l.captured }, z = await linea(uno.fen, 13), j = [uno, ...z.jug], k = Math.max(cierre(a.fen, j, yo).k, 2);
  return { base: a.fen, jug: j.slice(0, corta(j, Math.min(k, 4))) };
}
// Cada jugada, con lo que hace. «yo» es tu bando: «ataca tu dama» o «atacas su dama»
export function pasos(fen0, jug, yo) {
  let f = fen0; const r = [];
  for (const [i, x] of jug.entries()) {
    const { b, w } = leer(f), mio = (yo === 'w') === w, n = leer(x.fen).b, a = sq.I(x.uci), d = sq.I(x.uci.slice(2)), p = b[a].toLowerCase(), de = c => `${mio ? 'su' : 'tu'} ${SIN(EL[c])}`, t = [], c = reglas(x.fen);
    const vuelve = i && jug[i - 1].come && jug[i - 1].uci.slice(2, 4) === x.uci.slice(2, 4), K = rey(n, !w), jaque = c.inCheck?.() ?? c.isCheck?.();
    if (x.come) {
      const suelta = !atacan(b, d, !w).length && b[d];
      t.push(vuelve ? (mio ? `recuperas: comes ${de(x.come)}` : `recupera y se come ${de(x.come)}`) : `${mio ? 'comes' : 'se come'} ${de(x.come)}${suelta && x.come !== 'p' ? ', que no tenía defensa' : ''}`);
    }
    if (x.uci[4]) t.push(mio ? 'coronas: dama nueva' : 'corona: dama nueva para él');
    if (c.isCheckmate()) t.push('es mate');
    else {
      if (jaque) t.push(mio ? 'das jaque' : 'da jaque');
      // Lo que ataca la pieza desde ahí: lo que vale más que ella, lo que no tiene defensa o lo que está clavado
      const clavada = k => { if (atacan(n, K, w).length) return false; const z = n.slice(); z[k] = ''; return atacan(z, K, w).length > 0; };
      const vale = k => VAL[n[k].toLowerCase()], presa = k => n[k] && blanca(n[k]) !== w && 'nbrq'.includes(n[k].toLowerCase()) && (vale(k) > VAL[p] + .5 || !atacan(n, k, !w).length || clavada(k));
      const l = alcance(n, d).filter(presa).sort((u, v) => vale(v) - vale(u)).slice(0, 2);
      if (l.length && !(x.come && jug[i + 1]?.uci.slice(2, 4) === x.uci.slice(2, 4))) {
        const di = k => `${de(n[k].toLowerCase())} de ${sq(k)}${clavada(k) ? ', que está clavad' + ('rq'.includes(n[k].toLowerCase()) ? 'a' : 'o') : ''}`;
        let q = `${mio ? 'atacas' : 'ataca'} ${l.length > 1 ? 'a la vez ' : ''}${l.map(di).join(' y ')}`;
        // Y lo que hay detrás, en la misma línea
        if (l.length === 1 && 'brq'.includes(p)) { const z = n.slice(); z[l[0]] = ''; const tras = alcance(z, d).find(k => !alcance(n, d).includes(k) && n[k] && blanca(n[k]) !== w && 'nbrq'.includes(n[k].toLowerCase()) && (vale(k) > VAL[p] + .5 || !atacan(z, k, !w).length)); if (tras != null) q += ` y, detrás, ${de(n[tras].toLowerCase())} de ${sq(tras)}`; }
        t.push(q);
      }
    }
    if (!t.length && mio && p !== 'p' && atacan(b, a, !w).length) t.push(`apartas ${EL[p]}`);
    const g = f.split(' '); r.push({ n: `${g[5]}${w ? '.' : '…'}${verSan(x.san)}`, t: t.length > 1 ? `${t.slice(0, -1).join(', ')}${/ y /.test(t[0]) ? ' y, además, ' : ' y '}${t.at(-1)}` : t[0] || '', mio }); f = x.fen;
  }
  return r;
}

// antes: la posición en la que movías · previa: la de antes de que él moviera, si acababa de comer · mia: { fen } ·
// buena: la uci de la mejor · yo: 'w' | 'b' · A, B: ver arriba · q: qué hacía la buena, en una frase
//  → { motivo, material, pierdo, gano, castigo, pasos, buena: { n, uci, jug, pasos, q, gana }, visible }
//  pvA, pvB: las líneas del repaso a fondo (la buena, desde su primera jugada; la tuya, desde la respuesta de él)
export async function explicar({ antes, previa = null, ultima = null, mia, buena, yo, A, B, q = '', pvA = null, pvB = null }) {
  const f0 = suma(antes, yo), acaba = reglas(mia.fen).isGameOver(), cB = reglas(antes), mb = cB.move({ from: buena.slice(0, 2), to: buena.slice(2, 4), promotion: buena[4] }), fB = cB.fen();
  const mal = acaba ? { jug: [] } : await linea(mia.fen, 15, pvB), cm = cierre(mia.fen, mal.jug, yo);
  // (6.42.1) Siempre con tu mejor defensa: si se puede evitar, no se dice que la pierdes
  const bl = await linea(fB, 14, pvA?.[0] === buena && pvA.length > 1 ? pvA.slice(1) : null), jb = [{ uci: buena, san: mb.san, fen: fB, come: mb.captured || '' }, ...bl.jug], cb = cierre(antes, jb, yo);
  const mate = B <= -9000, dm = cm.saldo - f0, db = cb.saldo - f0, dif = db - dm;
  const castigo = mal.jug.slice(0, mate || dm <= -1 ? cm.k : corta(mal.jug, 5)), finM = castigo.at(-1)?.fen || mia.fen;
  // Si él acababa de comer y con la buena lo recuperabas, se cuenta desde antes de que comiera
  const ref = previa && cb.saldo - suma(previa, yo) >= 0 ? previa : antes, x = caen(ref, finM, yo), pierde = decirPiezas(x.pierdo), gana = decirPiezas(x.gano), y = caen(ref, jb[cb.k - 1].fen, yo);
  // Lo que la buena ganaba y tú también has ganado no se te ha escapado; lo que las dos entregan, tampoco cuenta
  for (const [o, z] of [[y.gano, x.gano], [y.pierdo, x.pierdo]]) for (const k in o) o[k] = Math.max(0, o[k] - z[k]);
  const ganaB = decirPiezas(y.gano), daB = decirPiezas(y.pierdo);
  const cuadra = mate || (Math.min(1000, A) - Math.max(-1000, B)) / 100 >= dif * .6;   // (6.42.0) si el número no baja lo que diría esa pieza, no se dice
  const valor = o => Object.entries(o).reduce((s, [k, n]) => s + PESO[k] * n, 0), neto = valor(x.pierdo) - valor(x.gano), dejas = valor(y.gano) - valor(y.pierdo), peorAun = !mate && dif >= 1 && (Math.min(1000, A) - Math.max(-1000, B)) / 100 - dif >= 1.5 ? ' Y, además, tus piezas quedan peor colocadas.' : '', ganaba = dif >= 1 && cb.saldo - suma(ref, yo) >= 1 && ganaB && dejas > 0 && cuadra, pierdes = neto > 0 && !(ganaba && dejas > neto);   // se dice lo más gordo: lo que pierdes o lo que dejas escapar
  const material = mate ? 'Te dan mate.' : x.corona ? `Él consigue una dama nueva${pierde ? ` y pierdes ${pierde}` : ''}.` : dif >= 1 && pierdes && cuadra ? `Pierdes ${pierde}${gana ? ` y solo ganas ${gana}` : ''}.${peorAun}`
    : ganaba ? `${pierde ? 'Dejas' : 'No pierdes piezas, pero dejas'} escapar ${ganaB}${daB ? ` por ${daB}` : ''}.${peorAun}` : acaba ? 'La partida queda en tablas.' : '';
  // Jaques sin parar: quien los da se salva
  const sinParar = (l, i0) => { const s = l.filter((_, i) => i % 2 === i0).slice(0, 4); return s.length >= 3 && s.every(z => /\+$/.test(z.san)); };
  const tablas = !mate && Math.abs(B) <= 15 && A >= 60 && sinParar(mal.jug, 0) ? 'Él se salva dándote jaques sin parar: tablas.' : Math.abs(A) <= 15 && B <= -60 && sinParar(jb, 0) ? 'Con la buena te salvabas dando jaques sin parar: tablas.' : !mate && Math.abs(B) <= 5 && A > CLARA && acaba ? 'La partida queda en tablas.' : '';
  const g = antes.split(' '), jug = jb.slice(0, ganaba || dif >= 1 ? corta(jb, Math.max(1, cb.k)) : corta(jb, 3)), sM = mate ? null : await siRecupera(mal.jug, yo), sB = await siRecupera(jb, yo), con = z => { if (!z) return null; const p = pasos(z.base, z.jug, yo); if (p[0]) p[0].t = p[0].t.replace(', que no tenía defensa', '').replace(/^se come/, 'recupera: se come').replace(/^comes/, 'recuperas: comes'); return { jug: z.jug, pasos: p }; };
  // Lo que él ya te hacía con su última jugada, si atacaba algo
  const v = ultima && pasos(ultima.fen0, [ultima], yo)[0], venia = v && /ataca|jaque/.test(v.t) ? v : null
  return { motivo: motivo(A, B), material: tablas || material, tablas: !!tablas, pierdo: dif >= 1 && pierdes && cuadra ? x.pierdo : {}, gano: dif >= 1 && pierdes && cuadra ? x.gano : {}, venia, castigo, pasos: pasos(mia.fen, castigo, yo), si: con(sM), visible: mate || x.corona || (dif >= 1 && cuadra),
    buena: { n: `${g[5]}${g[1] === 'w' ? '.' : '…'}${verSan(mb.san)}`, uci: buena, jug, pasos: pasos(antes, jug, yo), si: con(sB), q: ganaba && /^Cambias/.test(q) ? '' : q, gana: ganaba ? `${ganaB}${daB ? ` por ${daB}` : ''}` : '' } };
}
export { turno };

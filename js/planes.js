// =====================================================================
//  MdP · planes.js — LOS PLANES del medio juego (6.38.0)
//  Stockfish da jugadas, no planes: aquí se mira qué hace cada jugada buena en el tablero (y lo que viene detrás) y se
//  le pone nombre, siempre con una lista cerrada. Un plan solo se da por bueno si se ve; si no se ve ninguno, no se pregunta.
//  · PLANES: la lista, con su explicación (la guía del juego)
//  · mirar(fen, { ultima }): las mejores jugadas, con lo que cuesta cada una y su plan
//  · pregunta(x): tres planes: el de la mejor jugada y los de las otras buenas; los de jugadas peores, solo si no llegan a tres
//  · casa(plan, planes): ¿el plan que elegiste es el de tu jugada?
//  by Manuel Esteve
// =====================================================================
import * as M from './motor.js';
import { reglas } from './freestyle.js';

export const GRUPOS = { atacar: 'Atacar', debil: 'Debilidades', mejorar: 'Mejorar', cambiar: 'Cambiar', peones: 'Peones pasados', defender: 'Rey y defensa', especial: 'Especial' };
export const PLANES = {
  rey: ['atacar', 'Atacar al rey', 'Acerca piezas a su enroque y abre líneas antes de dar jaques. Un jaque suelto casi nunca ataca.'],
  abrir: ['atacar', 'Abrir líneas', 'Una ruptura: ofrece o cambia un peón para que torres, alfiles y dama tengan por dónde entrar. Conviene a quien tiene las piezas mejor puestas.'],
  avalancha: ['atacar', 'Avalancha de peones', 'Lanza los peones contra su enroque. Pide que tu rey esté a salvo en otro lado o que el centro esté cerrado.'],
  sacrificar: ['atacar', 'Sacrificar', 'Entrega material a cambio de algo que valga más: el rey rival, la iniciativa o un peón imparable.'],
  ganar: ['atacar', 'Ganar material', 'Hay algo que se puede ganar: una pieza sin defender, una clavada, un ataque doble. Calcula hasta el final.'],
  contra: ['atacar', 'Contraatacar', 'Te amenazan, pero en vez de defenderte creas una amenaza igual o mayor.'],
  casilla: ['debil', 'Ocupar una casilla débil', 'Una casilla que ningún peón rival puede atacar. Un caballo ahí, apoyado por un peón, no se va nunca.'],
  peonDebil: ['debil', 'Atacar un peón débil', 'Aislado, retrasado o doblado: suma atacantes hasta que no lo puedan defender, o hasta que sus piezas queden atadas.'],
  crear: ['debil', 'Crear una debilidad', 'Cambia o avanza un peón para que el rival se quede con uno aislado, retrasado o doblado.'],
  tapar: ['debil', 'Proteger tus casillas débiles', 'Controla con una pieza la casilla por la que se te quiere colar, y no muevas los peones que la guardan.'],
  desarrollo: ['mejorar', 'Completar el desarrollo', 'Saca las piezas que siguen en casa y liga las torres. Sin todas en juego, ningún plan funciona.'],
  peor: ['mejorar', 'Mejorar tu peor pieza', 'Si no hay nada urgente, busca la pieza que menos hace y llévala a una casilla mejor.'],
  columna: ['mejorar', 'Ocupar una columna abierta', 'La torre, en la columna sin peones o semiabierta. Si puedes, dobla las torres.'],
  septima: ['mejorar', 'Torre en séptima', 'Desde ahí ataca los peones sin mover y encierra al rey en su última fila.'],
  centro: ['mejorar', 'Luchar por el centro', 'Ocupa o ataca d4, e4, d5 y e5. Desde el centro se llega antes a todas partes.'],
  espacio: ['mejorar', 'Ganar espacio', 'Avanza peones para que tus piezas tengan sitio y las suyas se estorben. No dejes agujeros detrás.'],
  cambiar: ['cambiar', 'Cambiar piezas', 'Conviene si tienes ventaja de material, si estás apretado o si quitas a su mejor defensor o atacante.'],
  mala: ['cambiar', 'Cambiar tu pieza mala', 'Tu alfil tapado por tus propios peones, o la pieza que nunca juega, por una buena del rival.'],
  recuperar: ['cambiar', 'Recuperar material', 'Te acaban de comer algo: lo primero, volver a tener lo mismo. Mira con qué pieza conviene.'],
  final: ['cambiar', 'Pasar al final', 'Cambia las damas o lo que queda si el final te favorece: por material, por peones o por rey.'],
  pasado: ['peones', 'Crear un peón pasado', 'Un peón sin peones rivales delante ni a los lados. Sale de donde tienes más peones que el rival.'],
  avanzar: ['peones', 'Avanzar el peón pasado', 'Los peones pasados se empujan, con una pieza que los acompañe por detrás.'],
  frenar: ['peones', 'Frenar un peón pasado', 'Pon una pieza justo delante; el caballo es el que mejor bloquea. Después, atácalo.'],
  salvo: ['defender', 'Poner el rey a salvo', 'Enroca, o aparta el rey de la columna o la diagonal por donde te miran.'],
  activar: ['defender', 'Activar el rey', 'Con pocas piezas, el rey es una más: llévalo al centro.'],
  defender: ['defender', 'Defenderte', 'Hay una amenaza de verdad: páralo ahora y, si puedes, con una jugada que además mejore algo.'],
  profilaxis: ['defender', 'Frenar el plan del rival', 'Pregúntate qué quiere hacer él y quítaselo antes de que empiece.'],
  zugzwang: ['especial', 'Zugzwang', 'Dejar al rival sin una jugada buena: le toca mover y todo lo empeora. Pasa casi siempre en los finales, con pocas piezas.'],
};
export const nombrePlan = p => PLANES[p]?.[1] || '';

// ---------------------------------------------------------------------
//  UN TABLERO MÍNIMO: 0 = a1 … 63 = h8. Solo para mirar
// ---------------------------------------------------------------------
const VAL = { p: 1, n: 3, b: 3.1, r: 5, q: 9, k: 0 }, KN = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]], DI = [[1, 1], [1, -1], [-1, 1], [-1, -1]], RE = [[1, 0], [-1, 0], [0, 1], [0, -1]], TODO = [...DI, ...RE];
const I = s => s.charCodeAt(0) - 97 + (s.charCodeAt(1) - 49) * 8, X = i => i & 7, Y = i => i >> 3, blanca = c => c < 'a', dist = (a, b) => Math.max(Math.abs(X(a) - X(b)), Math.abs(Y(a) - Y(b)));
function leer(fen) {
  const [p, t] = fen.split(' '), b = Array(64).fill('');
  p.split('/').forEach((f, r) => { let x = 0; for (const ch of f) if (ch > '0' && ch < '9') x += +ch; else b[(7 - r) * 8 + x++] = ch; });
  return { b, w: t === 'w' };
}
function rayos(b, i, dirs, uno = false) {
  const r = []; for (const [dx, dy] of dirs) { let x = X(i) + dx, y = Y(i) + dy; while (x >= 0 && x < 8 && y >= 0 && y < 8) { const k = y * 8 + x; r.push(k); if (uno || b[k]) break; x += dx; y += dy; } } return r;
}
const alcance = (b, i) => { const c = b[i], t = c.toLowerCase(); return t === 'p' ? rayos(b, i, blanca(c) ? [[1, 1], [-1, 1]] : [[1, -1], [-1, -1]], true) : t === 'n' ? rayos(b, i, KN, true) : t === 'k' ? rayos(b, i, TODO, true) : rayos(b, i, t === 'b' ? DI : t === 'r' ? RE : TODO); };
const atacan = (b, s, w) => { const r = []; for (let i = 0; i < 64; i++) if (b[i] && blanca(b[i]) === w && alcance(b, i).includes(s)) r.push(i); return r; };
function mueve({ b, w }, u) {
  const a = I(u), d = I(u.slice(2)), n = b.slice(), p = b[a], t = p.toLowerCase(); let come = b[d];
  if (t === 'p' && X(a) !== X(d) && !come) { const e = d + (w ? -8 : 8); come = b[e]; n[e] = ''; }
  n[a] = ''; n[d] = u[4] ? (w ? u[4].toUpperCase() : u[4]) : p;
  if (t === 'k' && Math.abs(d - a) === 2) { const [ra, rd] = d > a ? [d + 1, d - 1] : [d - 2, d + 1]; n[rd] = n[ra]; n[ra] = ''; }
  return { b: n, w: !w, come: come ? come.toLowerCase() : '' };
}
const aFen = ({ b, w }) => Array.from({ length: 8 }, (_, r) => b.slice((7 - r) * 8, (7 - r) * 8 + 8).map(c => c || '1').join('')).join('/') + (w ? ' w' : ' b');   // solo para leerla otra vez
const saldo = (b, w) => b.reduce((s, c) => (c ? s + VAL[c.toLowerCase()] * (blanca(c) === w ? 1 : -1) : s), 0);
const rey = (b, w) => b.indexOf(w ? 'K' : 'k'), peones = (b, w) => b.reduce((l, c, i) => (c === (w ? 'P' : 'p') ? [...l, i] : l), []);
const sube = (i, w) => (w ? Y(i) : 7 - Y(i));   // la fila, contada desde tu lado: 0 … 7
const piezasDe = (b, w) => b.reduce((s, c) => (c && blanca(c) === w && !'kKpP'.includes(c) ? s + VAL[c.toLowerCase()] : s), 0);
function estructura(b, w) {
  const P = peones(b, w), E = peones(b, !w), f = w ? 1 : -1, cols = new Set(P.map(X)), r = { pasados: [], debiles: [] };
  for (const i of P) {
    const x = X(i), y = Y(i);
    if (!E.some(e => Math.abs(X(e) - x) <= 1 && (Y(e) - y) * f > 0)) { r.pasados.push(i); continue; }
    const solo = !cols.has(x - 1) && !cols.has(x + 1), abierta = !E.some(e => X(e) === x && (Y(e) - y) * f > 0), dob = P.some(q => q !== i && X(q) === x);
    const atras = !solo && !P.some(q => Math.abs(X(q) - x) === 1 && (Y(q) - y) * f <= 0) && E.some(e => Math.abs(X(e) - x) === 1 && Y(e) === y + 2 * f);
    if (solo || (dob && solo) || (atras && abierta)) r.debiles.push(i);
  }
  return r;
}
// Casilla débil del rival: ningún peón suyo la puede atacar ya, y está en su campo o en la mitad
const agujero = (b, s, w) => { const y = sube(s, w); return y >= 3 && y <= 5 && !peones(b, !w).some(e => Math.abs(X(e) - X(s)) === 1 && (Y(e) - Y(s)) * (w ? 1 : -1) > 0); };
const libres = (b, i) => { const w = blanca(b[i]); return alcance(b, i).filter(k => (!b[k] || blanca(b[k]) !== w) && !peones(b, !w).some(p => alcance(b, p).includes(k))).length; };
const alfilMalo = (b, i) => { const w = blanca(b[i]), col = (X(i) + Y(i)) % 2, P = peones(b, w).filter(p => (X(p) + Y(p)) % 2 === col); return P.filter(p => X(p) > 1 && X(p) < 6).length >= 2 && P.length >= 4 && libres(b, i) <= 5; };
const zona = (b, w) => { const k = rey(b, w), f = w ? 8 : -8; return new Set([k, ...rayos(b, k, TODO, true)].flatMap(i => [i, i + f]).filter(i => i >= 0 && i < 64)); };

const CLARO = 5.2;
// (6.39.0) Para contar el porqué: las piezas por su nombre, sin notación
const sq = i => 'abcdefgh'[X(i)] + (Y(i) + 1); sq.I = I;
const col = i => 'abcdefgh'[X(i)], EL = { p: 'el peón', n: 'el caballo', b: 'el alfil', r: 'la torre', q: 'la dama', k: 'el rey' }, UN = { p: 'un peón', n: 'un caballo', b: 'un alfil', r: 'una torre', q: 'la dama' }, SIN = x => x.replace(/^(el|la) /, ''), May = x => x[0].toUpperCase() + x.slice(1), min = x => x[0].toLowerCase() + x.slice(1);
// Qué se gana entre dos posiciones: «una torre por un caballo»
function trueque(b0, b1, w) {
  const pierde = l => ['q', 'r', 'b', 'n', 'p'].flatMap(c => Array(Math.max(0, b0.filter(x => x === (l ? c.toUpperCase() : c)).length - b1.filter(x => x === (l ? c.toUpperCase() : c)).length)).fill(c));
  const el = pierde(!w), yo = pierde(w); for (const c of [...yo]) { const k = el.findIndex(x => Math.abs(VAL[x] - VAL[c]) < .5); if (k >= 0) { el.splice(k, 1); yo.splice(yo.indexOf(c), 1); } }
  const di = l => { const n = {}; for (const c of l) n[c] = (n[c] || 0) + 1; const t = Object.entries(n).map(([c, k]) => (k === 1 ? UN[c] : `${k === 2 ? 'dos' : k} ${{ p: 'peones', n: 'caballos', b: 'alfiles', r: 'torres', q: 'damas' }[c]}`)); return t.length > 1 ? `${t.slice(0, -1).join(', ')} y ${t.at(-1)}` : t[0] || ''; };
  return el.length ? di(el) + (yo.length ? ` por ${di(yo)}` : '') : '';
}
// ---------------------------------------------------------------------
//  QUÉ HACE ESTA JUGADA → [{ p: plan, n: lo claro que está }], de más a menos claro
//  pv: la jugada y lo que sigue · ctx: { ultima: { a, come }, amenaza: lo que el rival ganaría si pasaras, en centipeones }
// ---------------------------------------------------------------------
export function planesDe(fen, pv, ctx = {}) {
  const tarde = ctx.tarde ?? +fen.split(' ')[5] > 18, t0 = leer(fen), w = t0.w, b = t0.b, u = pv[0], a = I(u), d = I(u.slice(2)), p = b[a].toLowerCase(), f = w ? 1 : -1, r = new Map(), pq = {}, pon = (k, n, q = '') => { if (n > (r.get(k) || 0)) { r.set(k, n); pq[k] = q; } }, yo = EL[p], Yo = May(yo), en = sq(d), va = `${Yo} de ${sq(a)}`;
  const ts = [t0]; for (const x of pv.slice(0, 9)) { if (!ts.at(-1).b[I(x)]) break; ts.push(mueve(ts.at(-1), x)); }
  const t1 = ts[1], n1 = t1.b, come = t1.come, kE = rey(b, !w), kY = rey(b, w), jaque = atacan(n1, kE, w).length > 0, enJaque = atacan(b, kY, !w).length > 0;
  const damas = b.includes('Q') && b.includes('q'), mio = piezasDe(b, w), suyo = piezasDe(b, !w), pocas = mio <= 13 && suyo <= 13;
  // El material, medido donde la línea se queda quieta
  let q = ts.length - 1; while (q > 1 && ts[q].come) q--; const m0 = saldo(b, w), m = k => saldo(ts[Math.min(k, ts.length - 1)].b, w) - m0, dm = m(q);
  const mE = estructura(b, !w), mE1 = estructura(ts[q].b, !w), mY = estructura(b, w), mY1 = estructura(n1, w), mYq = estructura(ts[q].b, w);
  const responde = ts[2]?.come && I(pv[1].slice(2)) === d, quieta = !come && !jaque, vuelve = !!(come && ctx.ultima?.come && ctx.ultima.a === d);
  // Su amenaza (g): ¿la evitas de verdad? Si en la línea buena la hace igual, no era por eso
  const gu = ctx.golpeU, gd = gu ? I(gu.slice(2)) : -1, evita = !gu || (pv[1] !== gu && !(ts[2]?.come && I(pv[1].slice(2)) === gd)), huye = gd === a;

  if (enJaque) pon('defender', 9, 'Estás en jaque: lo primero es salir de él.');
  if (vuelve) pon('recuperar', 10, `Te acababan de comer en ${en}, y ${yo} vuelve a comer ahí.`);
  if (ctx.mate > 0) pon('rey', 9.5, ctx.mate === 1 ? 'Es mate.' : `Hay mate en ${ctx.mate}, y empieza aquí.`);
  const entrega = (ctx.cp ?? 0) > -100 && m(2) <= -2 && m(4) <= -1.5 && m(3) <= -1;
  const gana = dm >= .9 ? trueque(b, ts[q].b, w) : ''; if (entrega) pon('sacrificar', 9, `Entregas material a propósito: ${dm >= .9 && gana ? `unas jugadas después has ganado ${gana}` : dm >= -.5 ? 'unas jugadas después lo has recuperado' : 'el ataque que consigues vale más'}.`);
  const igualan = come && come !== 'p' && responde && Math.abs(VAL[come] - VAL[p]) < .5;   // un cambio es un cambio, aunque después se gane algo
  // Qué ataca la pieza desde ahí: lo que vale más que ella o no tiene defensa
  const a_ = i => EL[n1[i].toLowerCase()].replace(/^el /, 'al ').replace(/^la /, 'a la ') + ` de ${sq(i)}`, presas = alcance(n1, d).filter(k => n1[k] && blanca(n1[k]) !== w && n1[k].toLowerCase() !== 'p' && (n1[k].toLowerCase() === 'k' || VAL[n1[k].toLowerCase()] > VAL[p] + .5 || !atacan(n1, k, !w).length)).sort((x, y) => (VAL[n1[y].toLowerCase()] || 99) - (VAL[n1[x].toLowerCase()] || 99)).slice(0, 2);
  const caza = x => (presas.length ? `${Yo} ${presas[0] === kE ? `da jaque${presas[1] != null ? ` y ataca ${a_(presas[1])}` : ''}` : `ataca ${presas.length > 1 ? 'a la vez ' : ''}${presas.map(a_).join(' y ')}`}: con las mejores jugadas, acabas ganando ${x}.` : `La jugada fuerza las cosas: aunque él acierte en todo, acabas ganando ${x}.`);
  if (vuelve || igualan) { /* ni recuperar ni cambiar es ganar */ } else if (dm >= 1.9) pon('ganar', come && !responde ? 8.6 : 7.6, come && !responde ? `${va} come en ${en}: ganas ${gana || UN[come]}.` : caza(gana || 'material')); else if (dm >= .9) pon('ganar', come === 'p' && m(2) >= .9 ? 7 : 5.2, come === 'p' && m(2) >= .9 ? `El peón de ${en} se puede comer: es un peón de más.` : caza(gana || 'un peón'));

  // Cambios
  const porque = m0 >= .9 ? ' Con material de más, cada cambio te acerca a ganar.' : '', cambio = (x, i) => `Cambias ${SIN(yo) === 'dama' ? 'las damas: sin ellas hay menos peligro para los dos reyes' : `tu ${SIN(yo)} por su ${SIN(EL[x])} de ${sq(i)}`}.${porque || (x !== 'q' && libres(b, i) > libres(b, a) + 1 ? ' Esa pieza suya hacía más que la tuya.' : '')}`;
  if (come && come !== 'p' && responde && Math.abs(VAL[come] - VAL[p]) < .5) {
    pon(p === 'q' || (ts[2] && piezasDe(ts[2].b, w) <= 10) ? 'final' : 'cambiar', 7.2, p === 'q' ? cambio(come, d) : `${cambio(come, d)} Ya quedan pocas piezas.`); if (p !== 'q') pon('cambiar', 7, cambio(come, d));
    if (p === 'b' && alfilMalo(b, a) && libres(b, a) <= 3) pon('mala', 8, `Tu alfil de ${sq(a)} estaba tapado por tus peones: lo cambias por ${UN[come]} que sí jugaba.`);
  } else if (quieta && 'nbrq'.includes(p)) {
    const rival = alcance(n1, d).find(k => n1[k] && blanca(n1[k]) !== w && Math.abs(VAL[n1[k].toLowerCase()] - VAL[p]) < .5 && (p === 'n' || p === 'b' || alcance(n1, k).includes(d)));
    const fin = ts[Math.min(5, ts.length - 1)].b, tipo = rival != null ? n1[rival].toLowerCase() : '', hay = (x, c, l) => x.filter(z => z === (l ? c.toUpperCase() : c)).length;
    if (rival != null && hay(fin, p, w) < hay(b, p, w) && hay(fin, tipo, !w) < hay(b, tipo, !w)) { const o = p === 'q' ? `La dama ofrece el cambio de damas desde ${en}.${porque}` : `${Yo} ofrece el cambio desde ${en}: por su ${SIN(EL[tipo])} de ${sq(rival)}.${porque}`; pon(p === 'q' ? 'final' : 'cambiar', 6.6, o); if (p === 'q') pon('cambiar', 6, o); if (p === 'b' && alfilMalo(b, a) && libres(b, a) <= 3) pon('mala', 7, `Tu alfil de ${sq(a)} está tapado por tus peones: ofreces cambiarlo por su ${SIN(EL[tipo])}.`); }
  }

  if (p === 'r' || p === 'q') {
    const sin = (x, l) => !peones(n1, l).some(i => X(i) === x), x1 = X(d), x0 = X(a), abierta = x => sin(x, true) && sin(x, false);
    if (quieta && x1 !== x0) { if (abierta(x1) && !abierta(x0)) pon('columna', p === 'r' ? 7 : 5, `${Yo} va a la columna ${col(d)}, que no tiene peones.`); else if (sin(x1, w) && !sin(x0, w) && p === 'r') pon('columna', 6.2, `La torre va a la columna ${col(d)}, donde no te tapa ningún peón tuyo.`); }
    if (quieta && p === 'r' && x1 !== x0 && abierta(x1)) pon('columna', 6, `La torre va a la columna ${col(d)}, que no tiene peones.`);
    if (quieta && p === 'r' && abierta(x1) && n1.some((c, i) => i !== d && X(i) === x1 && c === (w ? 'R' : 'r'))) pon('columna', 7, `Doblas las torres en la columna ${col(d)}, que está abierta.`);
    if (p === 'r' && sube(d, w) === 6 && sube(a, w) !== 6) pon('septima', come ? 6.6 : 7.8, `La torre entra en ${en}, tu séptima fila: molesta a sus peones y encierra al rey.`);
  }

  if (p === 'p') {
    const y = sube(d, w), toca = alcance(n1, d).filter(k => n1[k] && blanca(n1[k]) !== w), palanca = toca.some(k => 'pP'.includes(n1[k])), ala = X(kE) >= 5 ? [5, 6, 7] : X(kE) <= 2 ? [0, 1, 2] : [], pasado = mY.pasados.includes(a), miAla = ala.length && ala.includes(X(kY));
    if (pasado && quieta) pon('avanzar', y >= 4 ? 7.6 : 6.4, `Tu peón de ${sq(a)} está pasado: en ${en} se queda a ${7 - y === 1 ? 'un paso' : `${7 - y} pasos`} de coronar.`);
    if (!pasado && mY1.pasados.includes(d)) pon('pasado', pocas ? 7.6 : 6.4, `El peón llega a ${en} y ya no tiene peones rivales delante ni a los lados.`);
    else if (mYq.pasados.length > mY.pasados.length && dm < .9) pon('pasado', pocas ? 6.8 : 5, `Con lo que viene, tu peón de ${sq(mYq.pasados.find(i => !mY.pasados.includes(i)) ?? d)} queda pasado.`);
    const suP = toca.find(k => 'pP'.includes(n1[k])); if (come === 'p') pon('abrir', 6.3, `Cambias peones en ${en} y se abre la columna ${col(a)} para tus piezas.`); else if (palanca && y >= 3) pon('abrir', X(d) >= 2 && X(d) <= 5 ? 6.6 : 6.4, `El peón llega a ${en} y choca con el de ${sq(suP)}: si se cambian, se abren líneas.`);
    if (ala.includes(X(d)) && !miAla && y >= 3 && damas && !come) pon('avalancha', y >= 4 || (ala.includes(X(d)) && X(d) >= 6) ? 7 : 6, `El peón avanza a ${en}, contra su enroque; el tuyo está en otro lado.`);
    if (!come && [27, 28, 35, 36].includes(d)) pon('centro', palanca ? 6.2 : 6.6, `El peón ocupa ${en}, en pleno centro.`);
    const echa = toca.find(k => 'nbrqNBRQ'.includes(n1[k])); if (!come && !pasado && y >= 3) pon('espacio', echa != null ? 6.2 : y >= 4 ? 5.6 : 5.2, echa != null ? `El peón ataca ${EL[n1[echa].toLowerCase()].replace('el ', 'al ').replace('la ', 'a la ')} de ${sq(echa)}, que tiene que irse.` : `El peón avanza a ${en}: más sitio para tus piezas y menos para las suyas.`);
    // Un pasito que le quita una casilla a una pieza suya
    if (quieta && y <= 2) { let quien = null; const quita = alcance(n1, d).find(k => sube(k, w) >= 2 && b.some((c, i) => c && 'nb'.includes(c.toLowerCase()) && blanca(c) !== w && alcance(b, i).includes(k) && (quien = c.toLowerCase()))); if (quita != null) pon('profilaxis', 6, `Con el peón en ${en}, su ${SIN(EL[quien])} ya no puede ir a ${sq(quita)}.`); else if (X(d) >= 2 && X(d) <= 5) pon('centro', 5.2, `El peón de ${en} sostiene el centro.`); }
    const flojo = toca.find(k => mE.debiles.includes(k)); if (flojo != null) pon('peonDebil', 5, `Ataca su peón de ${sq(flojo)}, que ningún otro peón defiende.`);
  } else if (p === 'k') {
    if (Math.abs(d - a) === 2) pon('salvo', 9, 'Enrocas: el rey se esconde y la torre sale a jugar.');
    else if (!damas) { const c = i => Math.abs(X(i) - 3.5) + Math.abs(Y(i) - 3.5); if (c(d) < c(a) || (sube(d, w) > sube(a, w) && sube(d, w) >= 2)) pon('activar', 7, `Ya no hay damas: el rey va a ${en} y es una pieza más.`); else pon('salvo', 4.5, `El rey se aparta a ${en}.`); }
    else if (!enJaque) pon('salvo', sube(a, w) === 0 && X(a) >= 2 && X(a) <= 5 ? 6 : 4.5, `El rey se aparta a ${en}, donde estará más tranquilo.`);   // (6.41.0) ya enrocado, moverlo no es «ponerlo a salvo»
  } else {
    const casa = ((p === 'n' && [1, 6].includes(X(a))) || (p === 'b' && [2, 5].includes(X(a)))) && sube(a, w) === 0;
    if (casa && !come) pon(tarde ? 'peor' : 'desarrollo', 7, `${va} seguía en su casa, y ahora juega desde ${en}.`);   // pasada la 18, ya no se dice «desarrollo»: es tu peor pieza
    const apoyo = atacan(n1, d, w).some(i => 'pP'.includes(n1[i]));
    if (!come && p !== 'q' && agujero(b, d, w)) { const q = `${Yo} va a ${en}: ningún peón suyo lo puede echar${apoyo ? ', y uno tuyo lo sostiene' : ''}.`.replace(p === 'r' ? 'lo puede' : '~', 'la puede').replace(p === 'r' ? 'tuyo lo' : '~', 'tuyo la'); if (p === 'n') pon('casilla', apoyo ? 7.6 : atacan(n1, d, w).length ? 6.6 : 5.5, q); else if (p === 'b' && apoyo) pon('casilla', 6.2, q); else if (p === 'r' && apoyo) pon('casilla', 6, q); }
    // El camino hacia ella: la misma pieza llega en la siguiente
    if (quieta && p === 'n' && pv[2] && I(pv[2]) === d && !ts[3]?.come && agujero(b, I(pv[2].slice(2)), w) && sube(I(pv[2].slice(2)), w) >= 4) pon('casilla', 6.4, `El caballo va camino de ${pv[2].slice(2, 4)}, donde ningún peón suyo lo puede echar.`);
    if (quieta && (p === 'n' || p === 'b') && [27, 28, 35, 36].includes(d)) pon('centro', 5.6, `${Yo} se planta en ${en}, en pleno centro.`);
    if (quieta) {
      const g = libres(n1, d) - libres(b, a), peor = b.every((c, i) => !c || i === a || blanca(c) !== w || !'nbrNBR'.includes(c) || libres(b, i) >= libres(b, a));
      pon('peor', peor && g >= 2 ? 6 : g >= 3 ? 5.2 : g > 0 ? 4.2 : 3, g > 0 ? `${va} solo tenía ${libres(b, a)} ${libres(b, a) === 1 ? 'casilla buena' : 'casillas buenas'}; en ${en} tiene ${libres(n1, d)}.`.replace(libres(b, a) > 3 ? 'solo ' : '~', '').replace('solo tenía 0 casillas buenas', 'no tenía ninguna casilla buena') : `${Yo} busca un sitio mejor en ${en}.`);
    }
  }

  // Lo que ataca: peones débiles, pasados y el rey
  if ('nbrqk'.includes(p) && !come) {
    const antes = new Set(alcance(b, a)), ahora = alcance(n1, d).filter(k => !antes.has(k)), xr = p === 'r' || p === 'q' ? peones(n1, !w).filter(k => X(k) === X(d) && X(a) !== X(d)) : [];
    const bl = [...ahora, ...xr].find(k => mE.debiles.includes(k)); if (bl != null) pon('peonDebil', 6.3, `${Yo} apunta al peón de ${sq(bl)}, que ningún otro peón defiende.`);
    for (const s of mE.pasados) {
      if (sube(s, !w) < 3) continue; const x = X(s) === X(d) && (Y(d) - Y(s)) * f < 0; if (x && Math.abs(Y(d) - Y(s)) === 1) pon('frenar', 7.4, `${Yo} se pone delante de su peón pasado de ${sq(s)}, que ya no avanza.`); else if ((x && p === 'r') || ahora.includes(s)) pon('frenar', sube(s, !w) >= 4 ? 6.7 : 5.4, `${Yo} vigila su peón pasado de ${sq(s)}.`);
    }
  } else if (mE.pasados.includes(d) && sube(d, !w) >= 3) pon('frenar', 6.5, `Te comes su peón pasado de ${en}.`);
  if (p !== 'k' && p !== 'p' && damas) {
    const z = zona(b, !w), pega = (x, i) => alcance(x, i).filter(k => z.has(k)).length, cuantos = n1.reduce((s, c, i) => s + (c && blanca(c) === w && !'kKpP'.includes(c) && pega(n1, i) ? 1 : 0), 0), mas = pega(n1, d) - pega(b, a);
    const at = `${Yo} se suma al ataque: ya son ${cuantos} piezas mirando a su rey.`; if (mas > 0 && cuantos >= 3) pon('rey', cuantos >= 4 || jaque ? 7 : 6.3, at); else if (mas > 0 && cuantos === 2) pon('rey', jaque ? 5.6 : 4.8, at);
  }
  if (jaque && !come && damas) pon('rey', 5.8, 'El jaque le obliga a responder y no le deja tiempo.');
  // Debilidades que se crean, y las propias que se tapan
  if ((come || (p === 'p' && alcance(n1, d).some(k => n1[k] && 'pP'.includes(n1[k]) && blanca(n1[k]) !== w))) && mE1.debiles.length > mE.debiles.length && dm > -.9) pon('crear', mE1.debiles.length - mE.debiles.length > 1 ? 6.2 : 5.5, `Con lo que viene, su peón de ${sq(mE1.debiles.find(i => !mE.debiles.includes(i)) ?? mE1.debiles[0])} se queda sin otro peón que lo defienda.`);
  if (quieta && 'nbrq'.includes(p)) {
    const antes = new Set(alcance(b, a)); for (const s of alcance(n1, d)) if (!antes.has(s) && agujero(b, s, !w) && sube(s, w) <= 4 && atacan(b, s, !w).some(i => 'nN'.includes(b[i])) && !b[s] && !atacan(b, s, w).length) pon('tapar', 5.4, `${Yo} vigila ${sq(s)}, por donde se te podía colar su caballo.`);
  }
  // Amenazas del rival: pararlas, o crear una mayor
  const am = ctx.amenaza || 0;
  if (!enJaque && am >= 130) { const gol = ctx.golpe || 'algo serio'; if (jaque || (come && dm >= .9) || (dm >= 1.9 && !huye) || entrega) pon('contra', 6.9, `Él amenaza ${gol}, pero lo tuyo llega antes.`); else if (evita && (quieta || p === 'k')) pon('defender', Math.max(0, ...r.values()) >= 6.5 ? 5.6 : 6.9, `Él amenaza ${gol}: ${huye ? 'te quitas de ahí a tiempo' : 'con esto lo evitas'}.`); }   // si además hace otra cosa clara, ese es el plan (y defenderte también vale)
  else if (!enJaque && am >= 70 && quieta && evita) pon('profilaxis', 5.2, `Él quería ${ctx.golpe || 'mejorar'}: se lo quitas antes.`);
  if (ctx.zugzwang) pon('zugzwang', 9, 'Le toca mover, y cualquier jugada lo empeora.');
  // Una jugada tranquila que prepara la siguiente: el plan es el de la siguiente (torre a b1 para avanzar b4)
  if (!ctx.detras && quieta && !enJaque && pv[2] && ts.length > 3 && Math.max(0, ...r.values()) < 6.2) {
    // Solo si de verdad la prepara: es la misma pieza, le deja el paso libre o la apoya
    const c = ts[2], de = I(pv[2]), al = I(pv[2].slice(2)), misma = de === d, paso = !misma && alcance(c.b, de).includes(al) && !(alcance(b, de).includes(al)) && b[de] === c.b[de], apoya = !misma && ts[3] && 'pP'.includes(c.b[de]) && alcance(ts[3].b, d).includes(al);
    if (c.b[de] && (misma || paso || apoya) && !(atacan(c.b, rey(c.b, w), !w).length)) for (const y of planesDe(aFen(c), pv.slice(2), { detras: true, tarde, ultima: { a: I(pv[1].slice(2)), come: c.come } })) if (y.n >= 6 && !['recuperar', 'defender', 'ganar', 'salvo', 'cambiar', 'final'].includes(y.p)) pon(y.p, y.n - .8, y.q ? `${misma ? 'Es el primer paso' : 'Prepara la siguiente'}: ${min(y.q)}` : '');
  }
  return [...r].map(([k, n]) => ({ p: k, n, q: pq[k] })).sort((x, y) => y.n - x.n);
}

// ---------------------------------------------------------------------
//  LA POSICIÓN: las mejores jugadas, lo que cuesta cada una y sus planes
// ---------------------------------------------------------------------
const pierde = (mejor, cp) => M.probGanar(mejor) - M.probGanar(cp);
export async function mirar(fen, { ultima = null, depth = 13, multipv = 10 } = {}) {
  const l = (await M.buscar({ fen, depth, multipv })).lineas.filter(x => x.pv?.length); if (!l.length) return null;
  const mejor = M.cpDe(l[0]), t = leer(fen), enJaque = atacan(t.b, rey(t.b, t.w), !t.w).length > 0; let amenaza = 0, golpe = '', golpeU = null;
  if (!enJaque) {   // ¿qué haría él si tú pasaras?
    const g = fen.split(' '); g[1] = g[1] === 'w' ? 'b' : 'w'; g[3] = '-'; g[4] = '0';
    try { const y = (await M.buscar({ fen: g.join(' '), depth: Math.min(11, depth) })).lineas[0]; if (y) { amenaza = Math.max(0, Math.min(1000, mejor) + Math.min(1000, M.cpDe(y))); const de = t.b[I(y.pv[0])]?.toLowerCase(), a = I(y.pv[0].slice(2)), que = t.b[a]?.toLowerCase(); golpeU = y.pv[0]; golpe = y.mate > 0 ? 'darte mate' : que ? `comerte ${EL[que]} de ${sq(a)}` : de ? `llevar ${EL[de]} a ${sq(a)}` : ''; } } catch { /* sin amenaza */ }
  }
  const leerla = (pv, x = {}) => planesDe(fen, pv, { ultima, amenaza: amenaza - 40, golpe, golpeU, ...x });
  const jugadas = l.map(x => { const cp = M.cpDe(x); return { uci: x.pv[0], cp, pv: x.pv, cae: Math.max(0, pierde(mejor, cp)), planes: leerla(x.pv, { mate: x.mate, cp }) }; });
  return { fen, mejor, amenaza, jugadas, leerla };
}

// Tres planes. → null si no hay ninguno claro, o { ops: [{ p, bueno, mejor, uci, cae }], mejor } ya barajados
const baraja = (l, azar) => l.map(x => [azar(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
// Planes que se confunden entre sí: si uno es el bueno, el otro no sale como malo, porque se podría discutir
const VECINOS = { defender: 'contra profilaxis salvo tapar', contra: 'defender ganar rey sacrificar', profilaxis: 'defender tapar salvo frenar peor', centro: 'espacio abrir crear casilla', espacio: 'centro avalancha abrir profilaxis avanzar pasado', abrir: 'centro crear sacrificar avalancha espacio columna rey pasado', avalancha: 'rey espacio abrir',
  rey: 'avalancha sacrificar abrir contra', cambiar: 'final mala recuperar ganar crear', final: 'cambiar mala', mala: 'cambiar peor', desarrollo: 'peor salvo centro columna', peor: 'desarrollo casilla columna profilaxis centro tapar', columna: 'septima desarrollo peor peonDebil', septima: 'columna peonDebil rey', casilla: 'peor centro', peonDebil: 'crear ganar columna', crear: 'peonDebil abrir cambiar',
  pasado: 'avanzar abrir', avanzar: 'pasado espacio', frenar: 'peonDebil profilaxis defender', salvo: 'defender desarrollo activar profilaxis', activar: 'salvo peor', ganar: 'peonDebil contra cambiar recuperar', recuperar: 'ganar cambiar', sacrificar: 'abrir rey ganar', tapar: 'profilaxis defender peor', zugzwang: 'frenar profilaxis' };

// (6.41.0) Los tres planes, con cabeza: el de la mejor jugada, los de las otras jugadas buenas y, solo si no llegan a tres,
// los de jugadas peores que de verdad se pueden hacer ahí. Nunca uno que no tenga ninguna jugada detrás.
//  → null si no hay ninguno claro, o { ops: [{ p, bueno, mejor, uci, cae, q }], mejor, valen: { plan: … } }
const DE_SOBRA = ['peor', 'profilaxis', 'espacio', 'centro', 'rey', 'cambiar'];
export function pregunta(x, { azar = Math.random } = {}) {
  if (!x) return null; const [j0] = x.jugadas, claro = j0.planes[0]; if (!claro || claro.n < CLARO) return null;
  const valen = new Map(); for (const j of x.jugadas.filter(j => j.cae < 5)) for (const [i, y] of j.planes.entries()) if ((i < 2 || y.n >= CLARO) && y.n >= 4 && !(valen.get(y.p)?.cae <= j.cae)) valen.set(y.p, { p: y.p, bueno: true, uci: j.uci, cae: j.cae, n: y.n, i, q: y.q });
  const ops = [{ ...valen.get(claro.p), mejor: true, uci: j0.uci, cae: 0, q: claro.q }], mete = l => { for (const o of l) if (ops.length < 3 && !ops.some(y => y.p === o.p)) ops.push(o); };
  const claros = [...valen.values()].filter(o => o.n >= CLARO).sort((a, b) => a.cae - b.cae || b.n - a.n), una = new Set([j0.uci]);
  mete(claros.filter(o => !o.i && !una.has(o.uci) && una.add(o.uci))); mete(claros);   // primero, uno de cada jugada buena
  if (ops.length < 3) {
    const cerca = new Set([...valen.keys(), ...ops.flatMap(o => (VECINOS[o.p] || '').split(' '))]), lejos = l => l.filter(o => !cerca.has(o.p)), mal = j => ({ p: j.planes[0].p, bueno: false, uci: j.uci, cae: j.cae, q: j.planes[0].q });
    const peores = x.jugadas.filter(j => j.cae >= 5 && j.planes[0]?.n >= CLARO).map(mal), reales = [...hacibles(x)].map(([p, uci]) => ({ p, bueno: false, uci }));
    mete(baraja(lejos(peores), azar)); mete(baraja(lejos(reales), azar)); mete(peores.filter(o => !valen.has(o.p))); mete(reales.filter(o => !valen.has(o.p))); mete(DE_SOBRA.filter(p => !valen.has(p)).map(p => ({ p, bueno: false })));
  }
  return { ops: baraja(ops, azar), mejor: claro.p, valen: Object.fromEntries(valen) };
}
// Los planes que alguna jugada legal lleva de verdad. «Poner el rey a salvo», solo si sigue en el centro
function hacibles(x) {
  const r = new Map(), { b, w } = leer(x.fen), k = rey(b, w), centro = sube(k, w) === 0 && X(k) >= 2 && X(k) <= 5;
  for (const m of reglas(x.fen).moves({ verbose: true })) for (const y of x.leerla([m.from + m.to + (m.promotion || '')])) if (y.n >= CLARO && !r.has(y.p) && !['zugzwang', 'recuperar', 'sacrificar', 'contra'].includes(y.p) && (y.p !== 'salvo' || centro) && (y.p !== 'ganar' || m.captured)) r.set(y.p, m.from + m.to + (m.promotion || ''));
  return r;
}
// ¿El plan que elegiste es el de la jugada que hiciste? También si se llama casi igual: «ganar» y «recuperar», por ejemplo
const AFINES = [['ganar', 'recuperar'], ['espacio', 'avalancha'], ['espacio', 'avanzar'], ['peor', 'desarrollo'], ['peor', 'casilla'], ['peor', 'columna'], ['defender', 'profilaxis'], ['defender', 'tapar'], ['cambiar', 'final'], ['cambiar', 'mala'], ['rey', 'avalancha'], ['rey', 'sacrificar'], ['pasado', 'avanzar'], ['centro', 'espacio'], ['columna', 'septima'], ['peonDebil', 'ganar'], ['ganar', 'contra']];
export const casa = (p, planes) => planes.some((y, i) => (y.p === p && y.n >= 3) || (!i && y.n >= 4.5 && AFINES.some(([a, b]) => (a === p && b === y.p) || (b === p && a === y.p))));
export { leer, alcance, atacan, sq, VAL, EL, rey, blanca, planesDe as leerPlanes };

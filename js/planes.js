// =====================================================================
//  MdP · planes.js — LAS DECISIONES del medio juego: «¿Qué buscas con eso?» (6.42.0; antes, los planes)
//  Tú eliges la jugada y dices qué buscas; aquí se mira si la jugada lo hace. Solo se afirma lo que se ve en el tablero:
//  · DECISIONES: la lista, en su orden, con lo que se dice en cada caso y la explicación del «?»
//  · hechos(fen, uci, { ultima, pv, amenaza }) → { palabra: { v: true | false | null, q } }. null: no se puede saber, y se calla
//    (frenar, mejorar una pieza o preparar la siguiente no se comprueban nunca: ni suman ni restan)
//  · CATEGORIAS (6.43.0): atacar, defender, piezas, peones y comer, con siete palabras cada una
//  by Manuel Esteve
// =====================================================================
// clave: [nombre, lo hiciste, no lo hiciste, explicación]
export const DECISIONES = {
  // --- Atacar ---
  amenaza: ['Crear amenaza', 'creaste una amenaza', 'no amenazabas nada nuevo', 'Atacas un peón o una pieza que puedes ganar en la siguiente: no está defendido, vale más que lo que lo ataca o tienes más atacantes que él defensores. También amenazar mate. <i>Ejemplo: su peón tiene un defensor y tú lo atacas con dos piezas.</i>'],
  doble: ['Doble ataque', 'amenazaste dos cosas a la vez', 'no atacabas dos cosas a la vez', 'Una sola jugada que amenaza dos cosas: él solo puede salvar una. <i>Ejemplo: tu caballo da jaque y a la vez mira a la torre.</i>'],
  clavar: ['Clavar pieza', 'clavaste una pieza', 'no quedaba ninguna pieza clavada', 'Una pieza suya no se puede mover, o no le conviene, porque detrás hay algo que vale más. <i>Ejemplo: alfil a g5, con su caballo en f6 y su dama en d8.</i>'],
  descubierta: ['Descubierta', 'abriste un ataque a la descubierta', 'detrás de esa pieza no se abría ningún ataque', 'Mueves una pieza y la que estaba detrás pasa a atacar. Si lo que ataca es el rey, es un jaque a la descubierta. <i>Ejemplo: se va el caballo y tu torre queda mirando a su dama.</i>'],
  quitar: ['Quitar al defensor', 'quitaste al defensor', 'no atacabas ni comías a ningún defensor', 'Comes, o echas, a la pieza que defendía algo que tú ya atacabas. <i>Ejemplo: cambias su caballo de f6, que era el único que defendía h7.</i>'],
  jaque: ['Dar jaque/mate', 'diste jaque', 'no era jaque', 'Atacas a su rey y tiene que contestar. Un jaque solo es bueno si ganas algo con él: a veces su rey se va a un sitio mejor. Si no tiene respuesta, es mate. <i>Ejemplo: torre a e8, con su rey encerrado en g8.</i>'],
  rey: ['Atacar al rey', 'atacaste a su rey', 'no iba contra su rey', 'Acercas piezas a su rey o lanzas los peones contra su enroque: la <b>avalancha</b>, en el lado del tablero donde esté. Pide que tu rey esté tranquilo. <i>Ejemplo: g4 y h4 contra un rey enrocado en g8.</i>'],
  // --- Defender ---
  enroque: ['Enroque', 'enrocaste', 'no era un enroque', 'Guardas el rey y sacas la torre en una sola jugada. También vale «Rey a salvo». <i>Ejemplo: enroque corto antes de abrir el centro.</i>'],
  salvo: ['Rey a salvo', 'pusiste el rey a salvo', 'tu rey seguía igual', 'Sales de un jaque, apartas el rey del peligro o enrocas. <i>Ejemplo: el rey a h1, fuera de la diagonal de su alfil.</i>'],
  apartar: ['Apartar pieza', 'apartaste una pieza atacada', 'a esa pieza no la atacaba nadie', 'Te atacan una pieza, no quieres cambiarla ni perderla, y la llevas a otro sitio. <i>Ejemplo: su peón ataca a tu alfil de g5 y lo retiras a h4.</i>'],
  defender: ['Defender pieza', 'defendiste', 'no defendías nada', 'Apoyas una pieza o un peón con otra de las tuyas. Si ya estaba defendida, sumas más. También poner la torre detrás de tu peón pasado. <i>Ejemplo: peón a d3 para sujetar el de e4.</i>'],
  tapar: ['Tapar', 'tapaste', 'ahí no tapabas nada', 'Pones algo en medio entre la pieza que ataca y lo que atacaba. <i>Ejemplo: alfil a d2 cuando te dan jaque desde b4.</i>'],
  contra: ['Contraatacar', 'contraatacaste', 'no atacabas nada', 'Te atacan algo y, en vez de defenderlo, atacas tú algo que vale lo mismo o más. Cuenta bien quién come primero. <i>Ejemplo: amenaza tu caballo y tú amenazas su dama.</i>'],
  frenar: ['Frenar su plan', '', '', 'Evitas algo que todavía no ha llegado: una casilla por la que se te cuela, un avance, un peón pasado. Pregúntate siempre qué quiere él. <i>Ejemplo: peón a h3 para que su alfil no llegue a g4.</i>'],
  // --- Piezas ---
  desarrollar: ['Desarrollar pieza', 'sacaste una pieza de su casa', 'esa pieza ya estaba en juego', 'Sacas una pieza que <b>no se había movido</b> desde el principio. Si ya había salido, es «Mejorar pieza». Enrocar también cuenta, porque sale la torre. <i>Ejemplo: el alfil de c1 a g5.</i>'],
  mejorar: ['Mejorar pieza', '', '', 'Llevas una pieza a un sitio donde hace más. Suele ser la peor que tienes. También dar un rodeo con un caballo. <i>Ejemplo: un caballo de b1 a d2, a f1 y a g3.</i>'],
  columna: ['Ocupar columna', 'ocupaste una columna abierta', 'no ocupabas una columna abierta', 'Pones una torre o la dama en una columna <b>abierta</b> (sin peones) o <b>semiabierta</b> (sin peones tuyos). <i>Ejemplo: torre a c1 cuando ya no hay peones en la c.</i>'],
  torres: ['Doblar torres', 'doblaste', 'no quedaban dos en la misma columna', 'Dos torres, o torre y dama, en la misma columna, o las dos en séptima. Se apoyan una a otra y empujan el doble. <i>Ejemplo: una torre en d1, la otra en d2.</i>'],
  casilla: ['Casilla débil', 'ocupaste una casilla débil', 'esa casilla no es débil', 'Te pones donde <b>ningún peón suyo te puede echar</b>, ni ahora ni luego. Un caballo ahí, apoyado por un peón tuyo, es una joya. <i>Ejemplo: caballo en d5, si él ya no tiene peones en c ni en e.</i>'],
  activar: ['Activar el rey', 'activaste el rey', 'no movías el rey', 'Cuando quedan pocas piezas, el rey es una más: llévalo al centro o hacia los peones. <i>Ejemplo: en un final de peones, rey a e3 y a d4.</i>'],
  preparar: ['Preparar jugada', '', '', 'Esta jugada no hace nada sola: prepara la siguiente. <i>Ejemplo: torre a e1 para luego poder avanzar el peón a e4.</i>'],
  // --- Peones ---
  centro: ['Luchar por el centro', 'luchaste por el centro', 'no tocaba el centro', 'Ocupas o atacas d4, e4, d5 o e5, con un peón o con una pieza. Desde ahí tus piezas llegan antes a todas partes. <i>Ejemplo: el peón de c a c4, que ataca d5.</i>'],
  ruptura: ['Ruptura', 'tu peón chocó con el suyo', 'ningún peón tuyo chocaba con uno suyo', '<b>Abrir líneas con peones:</b> tu peón choca con uno suyo para que, al cambiarse, se abran columnas y diagonales para tus piezas. Si es en el centro, también vale «Luchar por el centro». <i>Ejemplo: peón a f5 contra su peón de e6.</i>'],
  espacio: ['Ganar espacio', 'ganaste espacio', 'no avanzaba ningún peón', 'Avanzas un peón sin chocar con los suyos: tus piezas tienen más sitio y las suyas, menos. Mira qué casillas dejas detrás. <i>Ejemplo: peón a a4 y luego a a5.</i>'],
  echar: ['Echar pieza', 'la atacaste con un peón', 'ningún peón tuyo atacaba una pieza', 'Tu peón ataca una pieza y la obliga a irse: él pierde un tiempo y tú ganas sitio. <i>Ejemplo: peón a h6 contra un alfil en g5.</i>'],
  pasado: ['Crear peón pasado', 'creaste un peón pasado', 'no salía ningún peón pasado nuevo', 'Un peón pasado no tiene peones suyos delante ni a los lados. Se consigue cambiando peones o avanzando el que sobra. <i>Ejemplo: tienes dos peones contra uno y avanzas el que no tiene a nadie delante.</i>'],
  avanzar: ['Avanzar peón pasado', 'avanzaste tu peón pasado', 'no movías un peón pasado', 'Empujas el que ya tienes: cada paso obliga más al rival. Apoyarlo por detrás con la torre es «Defender pieza». <i>Ejemplo: el peón de a5 a a6.</i>'],
  coronar: ['Coronar', 'coronaste', 'ningún peón coronaba', 'Tu peón llega al final y se convierte en lo que quieras, casi siempre en dama. <i>Ejemplo: peón a e8 y pides dama.</i>'],
  // --- Comer ---
  peon: ['Comer peón', 'te comiste un peón', 'no comías un peón', 'Te comes un peón, te lo recuperen o no. Antes, cuenta cuántas veces está defendido. <i>Ejemplo: caballo por el peón de e5.</i>'],
  ganar: ['Ganar pieza', 'ganaste material', 'no ganabas ninguna pieza', 'Comes una pieza que no está defendida, o que vale más que la que das. <i>Ejemplo: te llevas una torre y solo das un alfil.</i>'],
  recuperar: ['Recuperar pieza', 'recuperaste', 'no recuperabas nada', 'Te acaban de comer y tú vuelves a comer. <i>Ejemplo: te comen el caballo de c3 y comes con el peón de b2.</i>'],
  cambiar: ['Cambiar piezas', 'cambiaste', 'no era un cambio', 'Comes y te comen algo que vale lo mismo: caballo por caballo, caballo por alfil, torre por torre. Conviene si vas por delante, si estás apretado, si quitas a su mejor pieza, si le estropeas los peones o para llegar a un final bueno. <i>Ejemplo: torre por torre en la columna abierta.</i>'],
  ofrecer: ['Ofrecer cambio', 'ofreciste el cambio', 'ahí no te podían cambiar nada', 'Te pones donde él puede cambiar tu pieza por otra igual. Que lo acepte o no es cosa suya. <i>Ejemplo: llevas tu dama delante de la suya, y está defendida.</i>'],
  sacrificio: ['Sacrificio', 'entregaste material a propósito', 'no entregabas nada', 'Das material a propósito, a cambio de algo que vale más: el ataque, un mate, un peón que corona. <i>Ejemplo: alfil por el peón de h7 para sacar al rey.</i>'],
  intermedia: ['Jugada intermedia', 'colaste una jugada antes de la esperada', 'no colabas nada: era la jugada esperada', 'La que se cuela <b>antes</b> de la que todos esperan. <i>Ejemplo: te han comido una pieza y, en vez de comer ya, primero das un jaque.</i>'],
};
// (6.43.0) Las cinco categorías, en su orden: [clave, nombre, la pregunta que te haces, sus siete palabras]
export const CATEGORIAS = [
  ['atacar', 'Atacar', '¿A qué le hago daño?', ['amenaza', 'doble', 'clavar', 'descubierta', 'quitar', 'jaque', 'rey']],
  ['defender', 'Defender', '¿Qué tengo en peligro?', ['enroque', 'salvo', 'apartar', 'defender', 'tapar', 'contra', 'frenar']],
  ['piezas', 'Piezas', '¿Cuál puede estar mejor?', ['desarrollar', 'mejorar', 'columna', 'torres', 'casilla', 'activar', 'preparar']],
  ['peones', 'Peones', '¿Cuál me conviene mover?', ['centro', 'ruptura', 'espacio', 'echar', 'pasado', 'avanzar', 'coronar']],
  ['comer', 'Comer', '¿Qué puedo comer, y qué me dan a cambio?', ['peon', 'ganar', 'recuperar', 'cambiar', 'ofrecer', 'sacrificio', 'intermedia']],
];
// Las que dependen de lo que tienes en la cabeza: no se pueden comprobar, y ni suman ni restan
export const SIN_PRUEBA = new Set(['frenar', 'mejorar', 'preparar']);
export const nombreDecision = k => (k === 'nose' ? 'No lo sé' : DECISIONES[k]?.[0] || '');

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
const saldo = (b, w) => b.reduce((s, c) => (c ? s + VAL[c.toLowerCase()] * (blanca(c) === w ? 1 : -1) : s), 0);
const rey = (b, w) => b.indexOf(w ? 'K' : 'k'), peones = (b, w) => b.reduce((l, c, i) => (c === (w ? 'P' : 'p') ? [...l, i] : l), []);
const sube = (i, w) => (w ? Y(i) : 7 - Y(i));   // la fila, contada desde tu lado: 0 … 7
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
const zona = (b, w) => { const k = rey(b, w), f = w ? 8 : -8; return new Set([k, ...rayos(b, k, TODO, true)].flatMap(i => [i, i + f]).filter(i => i >= 0 && i < 64)); };

const sq = i => 'abcdefgh'[X(i)] + (Y(i) + 1); sq.I = I;
const EL = { p: 'el peón', n: 'el caballo', b: 'el alfil', r: 'la torre', q: 'la dama', k: 'el rey' }, UN = { p: 'un peón', n: 'un caballo', b: 'un alfil', r: 'una torre', q: 'la dama' }, SIN = x => x.replace(/^(el|la) /, '');
const vale = c => VAL[c.toLowerCase()], iguales = (a, b) => Math.abs(vale(a) - vale(b)) < .5, CENTRO = [27, 28, 35, 36];

// Comer de «a» a «d»: ¿es legal (tu rey no queda en jaque)? → el tablero de después, o null
function comer(b, a, d) { const w = blanca(b[a]), n = b.slice(); n[d] = b[a]; n[a] = ''; return atacan(n, rey(n, w), !w).length ? null : n; }
// Lo que gana «w» si empieza a comer en «s» y los dos comen mientras les convenga, siempre con la pieza que menos vale
function cambio(b, s, w) {
  if (!b[s]) return 0; const v = vale(b[s]), l = atacan(b, s, w).sort((x, y) => (vale(b[x]) || 99) - (vale(b[y]) || 99));
  for (const a of l) { const n = comer(b, a, s); if (n) return Math.max(0, v - cambio(n, s, !w)); }
  return 0;
}
const clavadas = (b, w) => {   // piezas suyas entre una tuya de largo alcance y algo que vale más
  const r = new Set(); for (let i = 0; i < 64; i++) if (b[i] && blanca(b[i]) === w && 'brqBRQ'.includes(b[i])) for (const k of alcance(b, i)) if (b[k] && blanca(b[k]) !== w && b[k].toLowerCase() !== 'k') {
    const z = b.slice(); z[k] = ''; if (alcance(z, i).some(t => t !== k && !alcance(b, i).includes(t) && b[t] && blanca(b[t]) !== w && (b[t].toLowerCase() === 'k' || (vale(b[t]) > vale(b[k]) + .5 && vale(b[t]) > vale(b[i]) + .5)))) r.add(k); }
  return r;
};

// ---------------------------------------------------------------------
//  ¿LA JUGADA HACE LO QUE DIJISTE?
//  ultima: { a (la casilla), come (la letra de lo que comió, o ''), pieza } · pv: tu jugada y lo que sigue, según Stockfish
//  amenaza: lo que ganarías de más si él pasara, contra lo mejor que tenías, en centipeones (si se sabe)
// ---------------------------------------------------------------------
export function hechos(fen, uci, { ultima = null, pv = null, amenaza = null, mate = false } = {}) {
  const t0 = leer(fen), { b, w } = t0, a = I(uci), d = I(uci.slice(2)), p = b[a].toLowerCase(), r = {}, di = (k, v, q = '') => { r[k] = { v, q }; };
  const l = pv?.[0] === uci ? pv : [uci], ts = [t0]; for (const u of l.slice(0, 11)) { if (!ts.at(-1).b[I(u)]) break; ts.push(mueve(ts.at(-1), u)); }
  const { b: n, come } = ts[1], enroque = p === 'k' && Math.abs(d - a) === 2, quieta = !come, f = w ? 1 : -1, yo = SIN(EL[p]), en = sq(d), kE = rey(n, !w), kY = rey(b, w), enJaque = atacan(b, kY, !w).length > 0, jaque = atacan(n, kE, w).length > 0;
  let q = ts.length - 1; while (q > 1 && ts[q].come) q--; const m0 = saldo(b, w), dm = saldo(ts[q].b, w) - m0, larga = ts.length >= 5, m = k => saldo(ts[Math.min(k, ts.length - 1)].b, w) - m0;
  const recupera = !!(come && ultima?.come && ultima.a === d), lePueden = atacan(n, d, !w).some(i => comer(n, i, d)), neto = (come ? VAL[come] : 0) - cambio(n, d, !w), gana = come ? VAL[come] : 0;
  const libre = [...Array(64).keys()], ajena = i => n[i] && blanca(n[i]) !== w, mia = i => n[i] && blanca(n[i]) === w;
  const era = i => (i === d ? a : enroque && i === (d > a ? d - 1 : d + 1) ? null : i), atacaba = (i, s) => { const j = era(i); return j != null && b[j] && alcance(b, j).includes(s); };   // ¿ya lo atacaba antes?

  // --- Material ---
  const porQue = come && lePueden && neto < -.5 ? `das ${UN[p]} por ${UN[come]}` : '', igualR = recupera && iguales(come, ultima.come), otra = come && come !== 'p', vuelve = !!ts[2]?.come && I(l[1].slice(2)) === d;
  if (come === 'p') {   // cómo acaba, solo si se ve en el tablero
    di('peon', true); r.peon.di = `te comiste un peón${igualR ? ', el que te debían' : !lePueden ? ' y no te lo pueden volver a comer' : !vuelve ? '' : p === 'p' ? ' y te lo recuperan: es un cambio de peones' : neto <= -.9 ? `, pero das ${UN[p]}` : ''}`;
  } else di('peon', false, otra ? `comías ${UN[come]}` : '');
  di('recuperar', recupera ? true : !come ? false : null, ''); if (recupera) r.recuperar.di = `recuperaste en ${en}`;
  if (otra) { const de = VAL[come] - (recupera ? VAL[ultima.come] : 0), sale = recupera ? neto - VAL[ultima.come] : neto; di('ganar', sale >= .9 && (dm >= .9 || !larga) ? true : igualR ? false : neto >= .9 || dm >= .9 || !larga ? null : false, igualR ? 'recuperabas lo que te habían comido' : porQue || (de > 0 && lePueden && iguales(come, p) ? 'era un cambio' : sale >= .9 ? (lePueden ? `${UN[come]} por ${UN[p]}` : UN[come]) : '')); }
  else if (come) di('ganar', dm >= 2 ? null : false, 'comías un peón');

  // --- Cambios: lo que se come y lo que te comen valen lo mismo ---
  const igualC = come && iguales(come, p) && lePueden, qC = igualR ? `${UN[ultima.come]} por ${UN[come]}` : igualC ? `${UN[p]} por ${UN[come]}` : '';
  const ofrece = (() => {
    if (jaque && !atacan(n, kE, w).includes(d)) return null;
    if ('nbrqp'.includes(p) && !come && atacan(n, d, !w).some(i => iguales(n[i], p) && comer(n, i, d)) && atacan(n, d, w).length) return d;
    for (const i of libre) if (i !== d && mia(i) && 'nbrq'.includes(n[i].toLowerCase()) && atacan(n, i, w).length && atacan(n, i, !w).some(k => iguales(n[k], n[i]) && !alcance(b, k).includes(i) && comer(n, k, i))) return i;
    return -1;
  })(), tira = neto <= -.9;
  if (ofrece != null && ofrece >= 0 && !tira) di('ofrecer', true, `${UN[n[ofrece].toLowerCase()]} en ${sq(ofrece)}`); else if (qC) di('ofrecer', true);
  else { const mira = alcance(n, d).some(k => ajena(k) && iguales(n[k], p)); di('ofrecer', ofrece == null || mira || tira || come ? null : false); }
  if (qC) di('cambiar', true, qC); else if (r.ofrecer.v && !come) { di('cambiar', true, r.ofrecer.q); r.cambiar.di = DECISIONES.ofrecer[1]; }
  else if (come) di('cambiar', porQue && dm <= -.9 ? false : larga && Math.abs(dm) < .5 && m(2) !== m(1) ? null : larga ? false : null, porQue || (neto >= .9 && !lePueden ? `te llevas ${UN[come]} sin dar nada` : ''));
  else di('cambiar', larga && !ts.slice(1, 5).some(x => x.come) && r.ofrecer.v === false ? false : null);
  // --- Sacrificio: después de tu jugada, él puede ganar algo que antes no ---
  const cuelga = neto <= -.9 ? d : libre.find(i => i !== d && mia(i) && !jaque && cambio(n, i, !w) - gana >= .9 && b[i] === n[i] && cambio(b, i, !w) < .9);
  if (cuelga != null) di('sacrificio', cuelga !== d && !(m(2) <= -.9 && dm <= -.5) ? null : true, cuelga === d ? (come ? `das ${UN[p]} por ${UN[come]}` : `das ${UN[p]}`) : `dejas ${EL[n[cuelga].toLowerCase()]} de ${sq(cuelga)}`);
  else di('sacrificio', larga && dm > -.9 && m(2) > -.9 && m(4) > -.9 && !libre.some(i => mia(i) && cambio(n, i, !w) - gana >= .9) ? false : null);

  // --- Amenazas ---
  const E0 = estructura(b, !w), pesca = libre.filter(i => ajena(i) && i !== kE && cambio(n, i, w) >= .9 && !(b[i] && cambio(b, i, w) >= .9)), clava0 = clavadas(b, w), clava = [...clavadas(n, w)].find(k => !clava0.has(k));
  const aprieta = libre.find(i => ajena(i) && n[i].toLowerCase() === 'p' && atacan(n, i, w).some(k => !atacaba(k, i)) && (E0.debiles.includes(i) || (atacan(n, i, w).length > 1 && atacan(n, i, w).length >= atacan(n, i, !w).length))), su = i => `su ${SIN(EL[n[i].toLowerCase()])} de ${sq(i)}`;
  pesca.sort((i, j) => vale(n[j]) - vale(n[i])); const AL = i => `${SIN(EL[n[i].toLowerCase()])} de ${sq(i)}`, a_ = i => `${'rq'.includes(n[i].toLowerCase()) ? 'a la' : 'al'} ${AL(i)}`;
  if (pesca.length) di('amenaza', true, `atacas ${su(pesca[0])}`);
  else if (jaque) di('amenaza', true, mate ? 'es mate' : 'das jaque'); else if (clava != null && !(come && vuelve)) di('amenaza', true, `clavas ${su(clava)}`); else if (aprieta != null && p !== 'k') di('amenaza', true, `aprietas ${su(aprieta)}`);
  else di('amenaza', amenaza == null ? null : amenaza >= 150 ? true : amenaza < 60 ? false : null);
  if (!come && !uci[4]) di('ganar', !larga || dm >= .9 || pesca.length || amenaza >= 60 ? null : false);   // sin comer, no se afirma: quizá caiga algo después
  di('jaque', jaque, mate ? 'y es mate' : ''); if (mate) r.jaque.di = 'diste mate', r.jaque.q = '';
  // Lo que pasa a estar atacado con esta jugada, y por quién
  const nuevos = []; for (const i of libre) if (mia(i)) for (const k of alcance(n, i)) if (ajena(k) && k !== kE && !atacaba(i, k)) nuevos.push([i, k]);
  const cosas = [...(jaque ? ['a su rey'] : []), ...pesca.map(a_)], blancos = new Set(nuevos.map(y => y[1]));
  const z = zona(n, !w), pega = (x, i) => alcance(x, i).filter(k => z.has(k)).length, mas = libre.some(i => mia(i) && !'kKpP'.includes(n[i]) && pega(n, i) > (era(i) == null ? 0 : pega(b, era(i))));
  di('doble', cosas.length >= 2 ? true : blancos.size + (jaque ? 1 : 0) < 2 && !mas ? false : null, cosas.length >= 2 ? `${cosas[0]} y ${cosas[1]}` : '');
  const larga_ = i => 'brq'.includes(n[i].toLowerCase()), detras = libre.some(i => mia(i) && larga_(i) && alcance(n, i).some(k => { if (!ajena(k)) return false; const y = n.slice(); y[k] = ''; return alcance(y, i).some(t => t !== k && ajena(t) && !alcance(n, i).includes(t)); }));
  di('clavar', clava != null ? (come && vuelve ? null : true) : detras ? null : false, clava != null && !(come && vuelve) ? su(clava) : '');
  {   // la pieza de detrás: la línea pasaba por la casilla que dejas
    const abre = enroque ? [] : libre.filter(i => i !== d && mia(i) && larga_(i) && alcance(b, i).includes(a)).flatMap(i => alcance(n, i).filter(k => k !== d && !alcance(b, i).includes(k)).map(k => [i, k])), da = abre.find(([, k]) => k === kE) || abre.filter(([, k]) => ajena(k) && n[k].toLowerCase() !== 'p').sort((x, y) => vale(n[y[1]]) - vale(n[x[1]]))[0];
    di('descubierta', da ? true : abre.length || enroque ? null : false, da ? `${EL[n[da[0]].toLowerCase()]} ataca ${da[1] === kE ? 'a su rey' : a_(da[1])}` : '');
  }
  {   // el defensor de algo que ya atacabas
    const suelta = x => { const y = b.slice(); y[x] = ''; return libre.find(i => i !== x && i !== d && i !== kE && b[i] && blanca(b[i]) !== w && atacan(b, i, w).length && cambio(b, i, w) < .9 && cambio(y, i, w) >= .9); };
    const x = come && n[d] && b[d] ? suelta(d) : undefined, cae = x != null && cambio(n, x, w) >= .9 ? [d, x] : pesca.map(i => [i, b[i] ? suelta(i) : undefined]).find(y => y[1] != null);
    di('quitar', cae ? true : come || pesca.length || nuevos.length || jaque ? null : false, cae ? `${EL[b[cae[0]].toLowerCase()]} de ${sq(cae[0])}, que defendía ${EL[b[cae[1]].toLowerCase()]} de ${sq(cae[1])}` : ''); if (cae && cae[0] !== d) r.quitar.di = 'atacaste al defensor';
  }
  // --- Su rey ---
  const ala = X(kE) >= 5 ? [5, 6, 7] : X(kE) <= 2 ? [0, 1, 2] : [3, 4], damas = n.some(c => c === (w ? 'Q' : 'q'));
  const cerca = p !== 'p' && p !== 'k' && dist(d, kE) < dist(a, kE);
  if (jaque) di('rey', true, mate ? 'das mate' : 'das jaque'); else if (p === 'p' && ala.length > 2 && ala.includes(X(d)) && sube(kE, !w) <= 1 && sube(d, w) >= 3) di('rey', true, 'avanzas los peones contra su rey');
  else di('rey', mas && damas && p !== 'k' && libre.filter(i => mia(i) && !'kKpP'.includes(n[i]) && pega(n, i)).length > 1 ? true : mas || cerca || p === 'p' || come ? null : false);
  // --- Dónde se pone ---
  const casaDe = { n: [1, 6], b: [2, 5], r: [0, 7], q: [3] }[p];
  if (enroque) di('desarrollar', true); else di('desarrollar', !!casaDe && casaDe.includes(X(a)) && sube(a, w) === 0, 'pk'.includes(p) ? `moviste ${EL[p]}` : '');
  const echan = peones(n, !w).some(e => Math.abs(X(e) - X(d)) === 1 && (Y(e) - Y(d)) * f > 0);
  if ('nbrq'.includes(p)) di('casilla', sube(d, w) >= 3 && echan ? false : sube(d, w) >= 3 && sube(d, w) <= 5 && 'nb'.includes(p) && neto > -.9 && !(come && lePueden) ? true : null, echan ? 'un peón suyo te puede echar de ahí' : ''); else di('casilla', p === 'p' ? false : null, 'moviste un peón');
  const sinMio = x => !peones(n, w).some(i => X(i) === x), sinSuyo = x => !peones(n, !w).some(i => X(i) === x), tor = enroque ? (d > a ? d - 1 : d + 1) : 'rq'.includes(p) ? d : null;
  if (tor == null) di('columna', p === 'p' && come ? null : false); else { const x = X(tor), l_ = 'abcdefgh'[x], dobla = libre.some(i => i !== tor && X(i) === x && 'RQrq'.includes(n[i]) && mia(i) && (n[i].toLowerCase() === 'r' || n[tor].toLowerCase() === 'r')); di('columna', sinMio(x) ? true : dobla ? null : false, sinMio(x) ? `la ${l_}, ${sinSuyo(x) ? 'abierta' : 'semiabierta'}` : `en la ${l_} tienes un peón tuyo`); }
  if (tor == null) di('torres', false); else {
    const T = i => i !== tor && mia(i) && 'rq'.includes(n[i].toLowerCase()) && (n[i].toLowerCase() === 'r' || n[tor].toLowerCase() === 'r'), ve = alcance(n, tor).filter(T), col = ve.find(i => X(i) === X(tor) && X(a) !== X(tor)), sep = sube(tor, w) === 6 && ve.find(i => Y(i) === Y(tor) && Y(a) !== Y(tor));
    di('torres', col != null || (sep != null && sep !== false) ? true : libre.some(i => T(i) && X(i) === X(tor)) ? null : false, col != null ? `${n[tor] === n[col] ? 'dos torres' : 'torre y dama'}, en la ${'abcdefgh'[X(tor)]}` : sep ? 'las dos en séptima' : '');
  }
  const fuerza = x => n.reduce((t, c) => (c && blanca(c) === x && !'pk'.includes(c.toLowerCase()) ? t + vale(c) : t), 0), final = fuerza(true) <= 10 && fuerza(false) <= 10, medio = i => Math.max(Math.abs(X(i) - 3.5), Math.abs(Y(i) - 3.5)), cercaP = i => Math.min(99, ...libre.filter(k => n[k] && n[k].toLowerCase() === 'p').map(k => dist(k, i)));
  if (p !== 'k') di('activar', false); else if (enroque) di('activar', false, 'enrocabas'); else di('activar', final && !enJaque && (medio(d) < medio(a) || cercaP(d) < cercaP(a) || sube(d, w) > sube(a, w)) ? true : null, 'hacia el centro o los peones');
  if (r.activar.v !== true && r.activar.v !== false) r.activar.q = '';
  const toca = libre.some(i => mia(i) && CENTRO.some(s => alcance(n, i).includes(s) && !atacaba(i, s)));
  di('centro', CENTRO.includes(d) || (toca && !(p === 'k')) ? true : come || alcance(n, d).some(s => CENTRO.includes(s)) || (pv?.[2] && CENTRO.includes(I(pv[2].slice(2)))) ? null : false);
  // --- Peones ---
  const choque = p === 'p' ? alcance(n, d).find(k => ajena(k) && n[k].toLowerCase() === 'p') : null;
  if (p !== 'p') di('ruptura', come === 'p' || cuelga != null ? null : false); else di('ruptura', choque != null || come === 'p' ? true : come ? null : false, choque != null ? `con el de ${sq(choque)}` : '');
  di('espacio', p !== 'p' ? false : come ? null : choque == null && sube(d, w) >= 3 ? true : null);
  const Y0 = estructura(b, w), Y1 = estructura(n, w), Yq = estructura(ts[q].b, w), nuevo = Y1.pasados.some(i => !Y0.pasados.includes(i) && !(i === d && Y0.pasados.includes(a))), apoya = Y1.pasados.find(i => i !== d && alcance(n, d).includes(i) && !atacaba(d, i));
  const yaLo = p === 'p' && Y0.pasados.includes(a);
  di('pasado', nuevo ? true : Yq.pasados.length > Y0.pasados.length ? null : false, nuevo ? '' : yaLo ? 'ese ya era pasado' : '');
  di('avanzar', yaLo || (p === 'p' && quieta && Y1.pasados.includes(d)), ''); di('coronar', uci[4] ? true : Y1.pasados.some(i => sube(i, w) >= 5) ? null : false);
  const ech = p === 'p' ? alcance(n, d).find(k => ajena(k) && !'pk'.includes(n[k].toLowerCase())) : null;
  di('echar', ech != null ? (neto <= -.9 && !come ? null : true) : p === 'p' ? false : nuevos.length ? null : false, ''); if (ech != null) r.echar.di = `tu peón ataca ${a_(ech)}`;
  // --- Defenderse y el rey ---
  const mal0 = libre.filter(i => b[i] && blanca(b[i]) === w && i !== kY && cambio(b, i, !w) >= .9), arregla = mal0.find(i => i !== a && n[i] === b[i] && cambio(n, i, !w) < .9);
  const loAtacan = p !== 'k' && atacan(b, a, !w).some(i => comer(b, i, a)), sano = cambio(n, d, !w) < .9 || (come && neto >= .9);
  di('apartar', p === 'k' ? (enJaque ? true : null) : !loAtacan ? false : sano && !recupera ? true : null, p === 'k' ? (enJaque ? 'el rey, que estaba en jaque' : '') : loAtacan && sano && !recupera ? `${EL[p]} de ${sq(a)}` : '');
  // Tapar: una pieza suya de largo alcance miraba a una tuya a través de la casilla donde te pones
  const tapa = come ? null : (() => { for (const i of libre) if (b[i] && blanca(b[i]) !== w && n[i] === b[i] && 'brq'.includes(b[i].toLowerCase()) && alcance(b, i).includes(d)) { const k = alcance(b, i).find(t => t !== a && b[t] && blanca(b[t]) === w && !alcance(n, i).includes(t)); if (k != null) return [i, k]; } return null; })(), linea = libre.some(i => b[i] && blanca(b[i]) !== w && 'brq'.includes(b[i].toLowerCase()) && alcance(b, i).includes(d));
  di('tapar', tapa ? true : come || linea ? null : false, tapa ? (tapa[1] === kY ? 'el jaque' : `el ataque ${a_(tapa[1])}`) : '');
  // Defender: algo tuyo que estaba atacado y ahora tiene un defensor más
  const suma = enJaque && p === 'k' ? [] : libre.filter(i => mia(i) && i !== d && i !== kY && n[i] === b[i] && libre.some(k => mia(k) && k !== i && alcance(n, k).includes(i) && !atacaba(k, i))), def = suma.filter(i => atacan(n, i, !w).length).sort((i, j) => vale(n[j]) - vale(n[i]))[0];
  if (arregla != null && come) di('defender', true, `comes la pieza que atacaba ${a_(arregla)}`); else if (arregla != null && tapa && !suma.includes(arregla)) di('defender', true, `tapas el ataque ${a_(arregla)}`);
  else if (def != null || (apoya != null && quieta)) di('defender', true, `${EL[n[def ?? apoya].toLowerCase()]} de ${sq(def ?? apoya)}`); else di('defender', suma.length || arregla != null || enJaque || loAtacan ? null : false);
  const pierdo = mal0.length ? Math.max(...mal0.map(i => cambio(b, i, !w))) : 0, gano = pesca.length ? Math.max(...pesca.map(i => cambio(n, i, w))) : 0, contraV = mal0.length && (gano >= pierdo - .5 && gano > 0);
  di('contra', contraV ? true : !nuevos.length && !jaque && !mas && p !== 'p' ? false : null, contraV ? `te atacaban ${EL[b[mal0[0]].toLowerCase()]} de ${sq(mal0[0])}, y atacas ${a_(pesca[0])}` : ''); di('frenar', null); di('enroque', enroque);
  const mz = zona(b, w); if (enJaque) di('salvo', true, 'sales del jaque'); else if (enroque) di('salvo', true, 'enrocas'); else di('salvo', p === 'k' || mz.has(a) || mz.has(d) || alcance(n, d).some(s => mz.has(s) && !alcance(b, a).includes(s)) || come ? null : false);
  // --- Colarse antes de la esperada ---
  const pend = ultima?.come && atacan(b, ultima.a, w).some(i => comer(b, i, ultima.a)), espera = pend || mal0.length;
  di('intermedia', recupera ? false : pend && (jaque || come) ? true : jaque || come || pesca.length || espera ? null : false, recupera || espera ? '' : 'no había nada a medias');
  for (const k of Object.keys(DECISIONES)) r[k] ??= { v: null, q: '' };
  return r;
}
export { leer, alcance, atacan, sq, VAL, EL, rey, blanca };

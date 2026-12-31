// =====================================================================
//  MdP · planes.js — LAS DECISIONES del medio juego: «¿Qué buscas con eso?» (6.42.0; antes, los planes)
//  Tú eliges la jugada y dices qué buscas; aquí se mira si la jugada lo hace. Solo se afirma lo que se ve en el tablero:
//  · DECISIONES: la lista, en su orden, con lo que se dice en cada caso y la explicación del «?»
//  · hechos(fen, uci, { ultima, pv, amenaza }) → { palabra: { v: true | false | null, q } }. null: no se puede saber, y se calla
//    (frenar, mejorar una pieza o preparar la siguiente no se comprueban: si la jugada es buena, valen)
//  by Manuel Esteve
// =====================================================================
// clave: [nombre, lo hiciste, no lo hiciste, explicación]
export const DECISIONES = {
  amenaza: ['Crear amenaza', 'creaste una amenaza', 'no amenazabas nada nuevo', 'Atacas algo que puedes ganar en la siguiente: una pieza sin defensa, una que vale más que la tuya o un mate. También cuenta apretar un peón débil, clavar una pieza o abrir un ataque a la descubierta. <i>Ejemplo: tu torre entra en la séptima y mira a sus peones.</i>'],
  ganar: ['Ganar material', 'ganaste material', 'no ganabas material', 'Comes algo que sale a cuenta, o recuperas lo que te acaban de comer. Antes, cuenta cuántas veces está defendido. <i>Ejemplo: te comen un caballo y tú vuelves a comer.</i>'],
  rey: ['Atacar al rey', 'atacaste a su rey', 'no iba contra su rey', 'Das jaque, acercas piezas a su rey o lanzas los peones contra su enroque: la <b>avalancha</b>, en el lado del tablero donde esté. Pide que tu rey esté tranquilo. <i>Ejemplo: g4 y h4 contra un rey enrocado en g8.</i>'],
  sacrificio: ['Sacrificio', 'entregaste material a propósito', 'no entregabas nada', 'Das material a propósito, a cambio de algo que vale más: el ataque, un mate, un peón que corona. <i>Ejemplo: alfil por el peón de h7 para sacar al rey.</i>'],
  cambiar: ['Cambiar piezas', 'cambiaste', 'no era un cambio', 'Comes y te comen algo que vale lo mismo. Conviene si vas por delante, si estás apretado, si quitas a su mejor pieza o para llegar a un final bueno. <i>Ejemplo: torre por torre en la columna abierta. Un caballo por un peón no es un cambio.</i>'],
  ofrecer: ['Ofrecer cambio', 'ofreciste el cambio', 'ahí no te podían cambiar nada', 'Te pones donde él puede cambiar tu pieza por otra igual. Que lo acepte o no es cosa suya. <i>Ejemplo: llevas tu dama delante de la suya, y está defendida.</i>'],
  mejorar: ['Mejorar pieza', '', '', 'Llevas una pieza a un sitio donde hace más. Suele ser la peor que tienes. También activar el rey cuando quedan pocas piezas, o dar un rodeo con un caballo. <i>Ejemplo: un caballo de b1 a d2, a f1 y a g3.</i>'],
  desarrollar: ['Desarrollar pieza', 'sacaste una pieza de su casa', 'esa pieza ya estaba en juego', 'Sacas una pieza que <b>no se había movido</b> desde el principio. Si ya había salido, es «Mejorar pieza». Enrocar también cuenta, porque sale la torre. <i>Ejemplo: el alfil de c1 a g5.</i>'],
  casilla: ['Casilla débil', 'ocupaste una casilla débil', 'esa casilla no es débil', 'Te pones donde <b>ningún peón suyo te puede echar</b>, ni ahora ni luego. Un caballo ahí, apoyado por un peón tuyo, es una joya. <i>Ejemplo: caballo en d5, si él ya no tiene peones en c ni en e.</i>'],
  columna: ['Ocupar columna', 'ocupaste una columna abierta', 'no ocupabas una columna abierta', 'Pones una torre o la dama en una columna <b>abierta</b> (sin peones) o <b>semiabierta</b> (sin peones tuyos). Doblar las torres también es esto. <i>Ejemplo: torre a c1 cuando ya no hay peones en la c.</i>'],
  centro: ['Luchar por el centro', 'luchaste por el centro', 'no tocaba el centro', 'Ocupas o atacas d4, e4, d5 o e5. Desde ahí tus piezas llegan antes a todas partes. <i>Ejemplo: el peón de c a c4, que ataca d5.</i>'],
  ruptura: ['Ruptura', 'tu peón chocó con el suyo', 'ningún peón tuyo chocaba con uno suyo', '<b>Abrir líneas con peones:</b> tu peón choca con uno suyo para que, al cambiarse, se abran columnas y diagonales para tus piezas. Si es en el centro, también vale «Luchar por el centro». <i>Ejemplo: peón a f5 contra su peón de e6.</i>'],
  espacio: ['Ganar espacio', 'ganaste espacio', 'no avanzaba ningún peón', 'Avanzas un peón sin chocar con los suyos: tus piezas tienen más sitio y las suyas, menos. Mira qué casillas dejas detrás. <i>Ejemplo: peón a a4 y luego a a5.</i>'],
  pasado: ['Peón pasado', 'jugaste con tu peón pasado', 'no tenía que ver con un peón pasado tuyo', 'Un peón pasado no tiene peones suyos delante ni a los lados. Vale crearlo, avanzarlo, defenderlo o apoyarlo, mejor con la torre por detrás. <i>Ejemplo: empujar el peón de a5 a a6.</i>'],
  defender: ['Defender o frenar', 'paraste lo que te hacía', '', 'Paras una amenaza, apartas o defiendes una pieza atacada, tapas una casilla por la que se te cuela, estropeas su plan o frenas su peón pasado. Pregúntate siempre qué quiere él. <i>Ejemplo: peón a h3 para que su alfil no llegue a g4.</i>'],
  salvo: ['Rey a salvo', 'pusiste el rey a salvo', 'tu rey seguía igual', 'Sales de un jaque, apartas el rey del peligro o enrocas. <i>Ejemplo: el rey a h1, fuera de la diagonal de su alfil.</i>'],
  preparar: ['Preparar jugada', '', '', 'Esta jugada no hace nada sola: prepara la siguiente. <i>Ejemplo: torre a e1 para luego poder avanzar el peón a e4.</i>'],
  intermedia: ['Jugada intermedia', 'colaste una jugada antes de la esperada', 'no colabas nada: era la jugada esperada', 'La que se cuela <b>antes</b> de la que todos esperan. <i>Ejemplo: te han comido una pieza y, en vez de comer ya, primero das un jaque.</i>'],
};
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
export function hechos(fen, uci, { ultima = null, pv = null, amenaza = null } = {}) {
  const t0 = leer(fen), { b, w } = t0, a = I(uci), d = I(uci.slice(2)), p = b[a].toLowerCase(), r = {}, di = (k, v, q = '') => { r[k] = { v, q }; };
  const l = pv?.[0] === uci ? pv : [uci], ts = [t0]; for (const u of l.slice(0, 11)) { if (!ts.at(-1).b[I(u)]) break; ts.push(mueve(ts.at(-1), u)); }
  const { b: n, come } = ts[1], enroque = p === 'k' && Math.abs(d - a) === 2, quieta = !come, f = w ? 1 : -1, yo = SIN(EL[p]), en = sq(d), kE = rey(n, !w), kY = rey(b, w), enJaque = atacan(b, kY, !w).length > 0, jaque = atacan(n, kE, w).length > 0;
  let q = ts.length - 1; while (q > 1 && ts[q].come) q--; const m0 = saldo(b, w), dm = saldo(ts[q].b, w) - m0, larga = ts.length >= 5, m = k => saldo(ts[Math.min(k, ts.length - 1)].b, w) - m0;
  const recupera = !!(come && ultima?.come && ultima.a === d), lePueden = atacan(n, d, !w).some(i => comer(n, i, d)), neto = (come ? VAL[come] : 0) - cambio(n, d, !w), gana = come ? VAL[come] : 0;
  const libre = [...Array(64).keys()], ajena = i => n[i] && blanca(n[i]) !== w, mia = i => n[i] && blanca(n[i]) === w;
  const era = i => (i === d ? a : enroque && i === (d > a ? d - 1 : d + 1) ? null : i), atacaba = (i, s) => { const j = era(i); return j != null && b[j] && alcance(b, j).includes(s); };   // ¿ya lo atacaba antes?

  // --- Material ---
  const porQue = come && lePueden && neto < -.5 ? `das ${UN[p]} por ${UN[come]}` : '';
  if (recupera || uci[4]) di('ganar', true, recupera ? `recuperas en ${en}` : 'el peón corona');
  else if (come) di('ganar', neto >= .9 && (dm >= .9 || !larga) ? true : neto >= .9 || dm >= .9 || !larga ? null : false, porQue || (lePueden ? 'era un cambio' : ''));

  // --- Cambios: lo que se come y lo que te comen valen lo mismo ---
  const igualR = recupera && iguales(come, ultima.come), igualC = come && iguales(come, p) && lePueden, qC = igualR ? `${UN[ultima.come]} por ${UN[come]}` : igualC ? `${UN[p]} por ${UN[come]}` : '';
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
  if (pesca.length) { const x = pesca.sort((i, j) => vale(n[j]) - vale(n[i]))[0]; di('amenaza', true, `atacas ${su(x)}`); }
  else if (jaque) di('amenaza', true, 'das jaque'); else if (clava != null) di('amenaza', true, `clavas ${su(clava)}`); else if (aprieta != null && p !== 'k') di('amenaza', true, `aprietas ${su(aprieta)}`);
  else di('amenaza', amenaza == null ? null : amenaza >= 150 ? true : amenaza < 60 ? false : null);
  if (!come && !uci[4]) di('ganar', !larga || dm >= .9 || pesca.length || amenaza >= 60 ? null : false);   // sin comer, no se afirma: quizá caiga algo después
  // --- Su rey ---
  const z = zona(n, !w), pega = (x, i) => alcance(x, i).filter(k => z.has(k)).length, ala = X(kE) >= 5 ? [5, 6, 7] : X(kE) <= 2 ? [0, 1, 2] : [3, 4], damas = n.some(c => c === (w ? 'Q' : 'q'));
  const mas = libre.some(i => mia(i) && !'kKpP'.includes(n[i]) && pega(n, i) > (era(i) == null ? 0 : pega(b, era(i)))), cerca = p !== 'p' && p !== 'k' && dist(d, kE) < dist(a, kE);
  if (jaque) di('rey', true, 'das jaque'); else if (p === 'p' && ala.includes(X(d)) && sube(kE, !w) <= 1 && sube(d, w) >= 3) di('rey', true, 'avanzas los peones contra su rey');
  else di('rey', mas && damas && p !== 'k' && libre.filter(i => mia(i) && !'kKpP'.includes(n[i]) && pega(n, i)).length > 1 ? true : mas || cerca || p === 'p' || come ? null : false);
  // --- Dónde se pone ---
  const casaDe = { n: [1, 6], b: [2, 5], r: [0, 7], q: [3] }[p];
  if (enroque) di('desarrollar', true); else di('desarrollar', !!casaDe && casaDe.includes(X(a)) && sube(a, w) === 0, 'pk'.includes(p) ? `moviste ${EL[p]}` : '');
  const echan = peones(n, !w).some(e => Math.abs(X(e) - X(d)) === 1 && (Y(e) - Y(d)) * f > 0);
  if ('nbrq'.includes(p)) di('casilla', sube(d, w) >= 3 && echan ? false : sube(d, w) >= 3 && sube(d, w) <= 5 && 'nb'.includes(p) && neto > -.9 && !(come && lePueden) ? true : null, echan ? 'un peón suyo te puede echar de ahí' : ''); else di('casilla', p === 'p' ? false : null, 'moviste un peón');
  const sinMio = x => !peones(n, w).some(i => X(i) === x), sinSuyo = x => !peones(n, !w).some(i => X(i) === x), tor = enroque ? (d > a ? d - 1 : d + 1) : 'rq'.includes(p) ? d : null;
  if (tor == null) di('columna', p === 'p' && come ? null : false); else { const x = X(tor), l_ = 'abcdefgh'[x], dobla = libre.some(i => i !== tor && X(i) === x && n[i] === (w ? 'R' : 'r')); di('columna', sinMio(x) ? true : dobla ? null : false, sinMio(x) ? `la ${l_}, ${sinSuyo(x) ? 'abierta' : 'semiabierta'}` : `en la ${l_} tienes un peón tuyo`); }
  const toca = libre.some(i => mia(i) && CENTRO.some(s => alcance(n, i).includes(s) && !atacaba(i, s)));
  di('centro', CENTRO.includes(d) || (toca && !(p === 'k')) ? true : come || alcance(n, d).some(s => CENTRO.includes(s)) || (pv?.[2] && CENTRO.includes(I(pv[2].slice(2)))) ? null : false);
  // --- Peones ---
  const choque = p === 'p' ? alcance(n, d).find(k => ajena(k) && n[k].toLowerCase() === 'p') : null;
  if (p !== 'p') di('ruptura', come === 'p' || cuelga != null ? null : false); else di('ruptura', choque != null || come === 'p' ? true : come ? null : false, choque != null ? `con el de ${sq(choque)}` : '');
  di('espacio', p !== 'p' ? false : come ? null : choque == null && sube(d, w) >= 3 ? true : null);
  const Y0 = estructura(b, w), Y1 = estructura(n, w), Yq = estructura(ts[q].b, w), nuevo = Y1.pasados.some(i => !Y0.pasados.includes(i) && !(i === d && Y0.pasados.includes(a))), apoya = Y1.pasados.find(i => i !== d && alcance(n, d).includes(i) && !atacaba(d, i));
  if ((p === 'p' && Y1.pasados.includes(d)) || nuevo) di('pasado', true); else if (apoya != null && quieta && sube(apoya, w) >= 3) di('pasado', true, `apoyas el de ${sq(apoya)}`); else di('pasado', Y1.pasados.length || Yq.pasados.length > 0 || p === 'p' ? null : false, Y1.pasados.length ? '' : 'no tienes ninguno');
  // --- Defenderse y el rey ---
  const mal0 = libre.filter(i => b[i] && blanca(b[i]) === w && i !== kY && cambio(b, i, !w) >= .9), arregla = mal0.find(i => (i === a ? cambio(n, d, !w) < .9 : n[i] === b[i] && cambio(n, i, !w) < .9) || (ultima && i !== a && ultima.a === d));
  di('defender', enJaque ? true : arregla != null ? true : null, enJaque ? 'sales del jaque' : arregla === a ? `apartas ${EL[p]}, que estaba en peligro` : arregla != null ? come ? 'quitas la pieza que te atacaba' : `defiendes ${EL[b[arregla].toLowerCase()]} de ${sq(arregla)}` : '');
  const mz = zona(b, w); if (enJaque) di('salvo', true, 'sales del jaque'); else if (enroque) di('salvo', true, 'enrocas'); else di('salvo', p === 'k' || mz.has(a) || mz.has(d) || alcance(n, d).some(s => mz.has(s) && !alcance(b, a).includes(s)) || come ? null : false);
  // --- Colarse antes de la esperada ---
  const pend = ultima?.come && atacan(b, ultima.a, w).some(i => comer(b, i, ultima.a)), espera = pend || mal0.length;
  di('intermedia', recupera ? false : pend && (jaque || come) ? true : jaque || come || pesca.length || espera ? null : false, recupera || espera ? '' : 'no había nada a medias');
  di('mejorar', null); di('preparar', null);
  return r;
}
export { leer, alcance, atacan, sq, VAL, EL, rey, blanca };

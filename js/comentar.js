// ---------------------------------------------------------------------
//  SUGERIR COMENTARIO
//  Explica con palabras sencillas qué hace una jugada: captura, jaque,
//  clavada, enfilada, doble ataque, amenazas, piezas que quedan colgando,
//  desarrollo, centro, enroque… Sin motor ni conexión: solo mira el tablero
//  antes y después de la jugada. Es un borrador para que tú lo corrijas.
// ---------------------------------------------------------------------

const VALOR = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const NOMBRE = { p: 'peón', n: 'caballo', b: 'alfil', r: 'torre', q: 'dama', k: 'rey' };
const FEM = { r: true, q: true };
const COLS = 'abcdefgh';

const tipo = pz => pz.toLowerCase();
const colorDe = pz => (pz === pz.toUpperCase() ? 'w' : 'b');
const otro = c => (c === 'w' ? 'b' : 'w');
const sq = (f, r) => COLS[f] + (r + 1);
const fc = s => [COLS.indexOf(s[0]), +s[1] - 1];
const art = pz => (FEM[tipo(pz)] ? 'la' : 'el');
const ado = (pz, m, f) => (FEM[tipo(pz)] ? f : m);   // atacado / atacada
// «el caballo de c6», «la dama de d8»
const nombre = (pz, s) => `${art(pz)} ${NOMBRE[tipo(pz)]} de ${s}`;
const lista = xs => (xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' y ' + xs.at(-1));

function leerFen(fen) {
  const b = {};
  fen.split(' ')[0].split('/').forEach((fila, i) => {
    let f = 0;
    for (const ch of fila) {
      if (/\d/.test(ch)) f += +ch;
      else { b[sq(f, 7 - i)] = ch; f++; }
    }
  });
  const p = fen.split(' ');
  return { b, turno: p[1] || 'w', enroques: p[2] || '-', num: +p[5] || 1 };
}

const RAYOS = { b: [[1, 1], [1, -1], [-1, 1], [-1, -1]], r: [[1, 0], [-1, 0], [0, 1], [0, -1]] };
RAYOS.q = [...RAYOS.b, ...RAYOS.r];
const SALTOS = { n: [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]], k: [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] };
const dentro = (f, r) => f >= 0 && f < 8 && r >= 0 && r < 8;

// Casillas que ataca la pieza de «s» (incluye las ocupadas: defender también es atacar)
function ataques(b, s) {
  const pz = b[s]; if (!pz) return [];
  const t = tipo(pz), [f, r] = fc(s), res = [];
  if (t === 'p') {
    const d = colorDe(pz) === 'w' ? 1 : -1;
    for (const df of [-1, 1]) if (dentro(f + df, r + d)) res.push(sq(f + df, r + d));
  } else if (SALTOS[t]) {
    for (const [df, dr] of SALTOS[t]) if (dentro(f + df, r + dr)) res.push(sq(f + df, r + dr));
  } else {
    for (const [df, dr] of RAYOS[t]) {
      let x = f + df, y = r + dr;
      while (dentro(x, y)) { res.push(sq(x, y)); if (b[sq(x, y)]) break; x += df; y += dr; }
    }
  }
  return res;
}
// Piezas de color «c» que atacan la casilla «s»
const atacantes = (b, s, c) => Object.keys(b).filter(o => colorDe(b[o]) === c && ataques(b, o).includes(s));

// Clavadas y enfiladas que hace el bando «c»: por cada pieza de largo alcance,
// mira qué dos piezas rivales hay seguidas en su línea.
function rayosX(b, c) {
  const clavadas = [], enfiladas = [];
  for (const s of Object.keys(b)) {
    const pz = b[s]; if (colorDe(pz) !== c || !RAYOS[tipo(pz)]) continue;
    const [f, r] = fc(s);
    for (const [df, dr] of RAYOS[tipo(pz)]) {
      let x = f + df, y = r + dr, primera = null;
      while (dentro(x, y)) {
        const o = sq(x, y), q = b[o];
        if (q) {
          if (colorDe(q) === c) break;
          if (!primera) primera = o;
          else {
            const v1 = VALOR[tipo(b[primera])], v2 = VALOR[tipo(q)];
            if (v2 > v1) clavadas.push({ desde: s, pieza: primera, detras: o });
            else if (v1 >= 5 && v1 > v2 && tipo(b[primera]) !== tipo(pz) && (v2 >= 3 || !atacantes(b, o, otro(c)).length)) enfiladas.push({ desde: s, pieza: primera, detras: o });
            break;
          }
        }
        x += df; y += dr;
      }
    }
  }
  return { clavadas, enfiladas };
}

// Aplica una jugada (uci: e2e4, e7e8q) con enroque, al paso y coronación
function mover(b0, uci) {
  const b = { ...b0 }, de = uci.slice(0, 2), a = uci.slice(2, 4), pz = b[de];
  const captura = b[a] || null;
  let alPaso = null;
  delete b[de];
  if (tipo(pz) === 'p' && de[0] !== a[0] && !captura) { alPaso = a[0] + de[1]; delete b[alPaso]; }
  b[a] = uci[4] ? (colorDe(pz) === 'w' ? uci[4].toUpperCase() : uci[4]) : pz;
  if (tipo(pz) === 'k' && Math.abs(COLS.indexOf(de[0]) - COLS.indexOf(a[0])) === 2) {
    const corto = a[0] === 'g', fila = a[1];
    const tde = (corto ? 'h' : 'a') + fila, ta = (corto ? 'f' : 'd') + fila;
    b[ta] = b[tde]; delete b[tde];
  }
  return { b, captura: captura || (alPaso ? (colorDe(pz) === 'w' ? 'p' : 'P') : null), alPaso };
}

const clave = x => `${x.desde}${x.pieza}${x.detras}`;
const mayus = t => t.charAt(0).toUpperCase() + t.slice(1);

//  fen: posición antes de la jugada · uci: la jugada · san: su notación
//  previa: la jugada anterior { uci, san } (para reconocer una recaptura)
export function sugerirComentario(fen, uci, san = '', previa = null) { return sugerirConIdeas(fen, uci, san, previa).texto; }

// Igual, pero dice también qué ideas (conceptos) ha reconocido, para enlazarlas con tus fichas
export function sugerirConIdeas(fen, uci, san = '', previa = null) {
  const { b: antes, enroques, num } = leerFen(fen);
  const de = uci.slice(0, 2), a = uci.slice(2, 4), pz = antes[de];
  if (!pz) return { texto: '', ideas: [] };
  const ideas = new Set();
  const c = colorDe(pz), r = otro(c), t = tipo(pz);
  const { b, captura } = mover(antes, uci);
  const yo = b[a];
  const frases = [];
  const reyR = Object.keys(b).find(s => b[s] === (r === 'w' ? 'K' : 'k'));
  const jaque = reyR && atacantes(b, reyR, c).length > 0;
  const mate = /#/.test(san);

  if (mate) return { texto: '¡Jaque mate!', ideas: ['mate'] };

  // 1. Lo que pasa en la casilla: enroque, captura, coronación
  if (t === 'k' && Math.abs(COLS.indexOf(de[0]) - COLS.indexOf(a[0])) === 2) {
    ideas.add('enroque');
    const reyRival = Object.keys(b).find(x => b[x] === (c === 'w' ? 'k' : 'K'));
    const opuestos = reyRival && (('fgh'.includes(reyRival[0]) && a[0] === 'c') || ('abc'.includes(reyRival[0]) && a[0] === 'g'));
    frases.push(`Enroca ${a[0] === 'g' ? 'corto' : 'largo'}: pone el rey a salvo y conecta las torres.`);
    if (opuestos) { frases.push('Con enroques opuestos la partida se vuelve una carrera: gana quien llegue antes con sus peones al rey rival.'); ideas.add('ataque-rey'); }
  }
  else if (captura) {
    const recaptura = previa && previa.uci?.slice(2, 4) === a && /x/.test(previa.san || '');
    frases.push(recaptura ? `Recaptura en ${a}: recupera el material.` : `Captura ${nombre(captura, a)}.`);
    // ¿Estaba defendida? Así se ve si es material limpio, un cambio o una pieza que vale más
    if (!recaptura && t !== 'k') {
      const defendida = atacantes(b, a, r).length > 0, vC = VALOR[tipo(captura)], vY = VALOR[t];
      if (!defendida) frases.push(`${mayus(ado(captura, 'estaba indefenso', 'estaba indefensa'))}: material limpio.`);
      else if (vC > vY) frases.push(`${mayus(ado(captura, 'estaba defendido', 'estaba defendida'))}, pero ${art(captura)} ${NOMBRE[tipo(captura)]} vale más que ${art(pz)} ${NOMBRE[t]}.`);
    }
  }
  if (uci[4]) frases.push(`Corona: el peón se convierte en ${uci[4] === 'q' ? 'dama' : NOMBRE[uci[4]]}.`);

  // 2. Jaque (directo o descubierto)
  const directo = jaque && ataques(b, a).includes(reyR);
  if (jaque) frases.push(directo ? 'Da jaque al rey.' : '¡Jaque descubierto! La pieza que se aparta destapa a otra que da jaque.');

  // 3. Clavadas y enfiladas nuevas
  const xa = rayosX(antes, c), xd = rayosX(b, c);
  const nuevas = (l0, l1) => l1.filter(x => !l0.some(y => clave(y) === clave(x)));
  for (const cl of nuevas(xa.clavadas, xd.clavadas).filter(x => tipo(b[x.pieza]) !== 'p').slice(0, 1)) {
    const pin = b[cl.pieza], tras = b[cl.detras];
    ideas.add('clavada');
    frases.push(tipo(tras) === 'k'
      ? `Clava ${nombre(pin, cl.pieza)} contra el rey: es una clavada absoluta, no se puede mover.`
      : `Clava ${nombre(pin, cl.pieza)} contra ${nombre(tras, cl.detras)}: clavada relativa; si se mueve, se pierde ${art(tras)} ${NOMBRE[tipo(tras)]}.`);
  }
  for (const en of nuevas(xa.enfiladas, xd.enfiladas).slice(0, 1)) {
    ideas.add('enfilada');
    frases.push(`Enfilada: ataca ${nombre(b[en.pieza], en.pieza)} y, cuando se aparte, ${nombre(b[en.detras], en.detras)} queda a tiro.`);
  }

  // 4. Amenazas nuevas: piezas rivales sin defensa o que valen más que quien las ataca
  const pinned = new Set(xd.clavadas.map(x => x.pieza));
  const amenazas = [];
  // Una pieza está amenazada si la atacan y no tiene defensa, o si la ataca otra que vale menos
  const amenazada = (tab, s) => {
    const at = atacantes(tab, s, c);
    return at.length && (!atacantes(tab, s, r).length || Math.min(...at.map(x => VALOR[tipo(tab[x])])) < VALOR[tipo(tab[s])]);
  };
  for (const s of Object.keys(b)) {
    if (colorDe(b[s]) !== r || tipo(b[s]) === 'k' || !amenazada(b, s) || (antes[s] === b[s] && amenazada(antes, s))) continue;
    const at = atacantes(b, s, c), at0 = atacantes(antes, s, c);
    amenazas.push({ s, defendida: atacantes(b, s, r).length > 0, desde: at.includes(a) ? a : at.find(x => !at0.includes(x)) || at[0], clavada: pinned.has(s) });
  }
  const ya = new Set(frases.join(' ').match(/de [a-h][1-8]/g) || []);
  const amen = amenazas.filter(x => !ya.has('de ' + x.s));
  const txtA = x => `${nombre(b[x.s], x.s)}${x.clavada ? `, que está ${ado(b[x.s], 'clavado', 'clavada')} y no puede escapar` : !x.defendida ? `, que no tiene defensa` : ''}`;
  if (amen.length >= 2 || (jaque && amen.length && amen.some(x => x.desde === a))) {
    ideas.add('doble');
    frases.push(`Doble ataque: ${jaque ? 'da jaque y ' : ''}amenaza ${lista(amen.slice(0, 2).map(x => nombre(b[x.s], x.s)))}${jaque ? '' : ' a la vez'}.`);
  } else if (amen.length) {
    const x = amen[0];
    if (x.desde !== a) ideas.add('descubierto');
    frases.push(x.desde !== a ? `Ataque descubierto: ${nombre(b[x.desde], x.desde)} ahora ataca ${txtA(x)}.` : `Amenaza ${txtA(x)}.`);
  }

  // 5. Si no hay nada táctico: la IDEA de la jugada, con lenguaje de ajedrez
  if (!frases.length) for (const f of ideaPosicional({ antes, b, de, a, t, c, r, pz, enroques, num, captura })) { if (f.texto) frases.push(f.texto); if (f.idea) ideas.add(f.idea); }

  if (t === 'q' && num <= 6 && !captura && frases.length && frases.length < 3) frases.push('Ojo: sacar la dama tan pronto permite al rival ganar tiempos atacándola.');

  // 6. Avisos para el que mueve: su pieza queda colgando o se clava sola
  const atR = atacantes(b, a, r);
  if (t !== 'k' && atR.length && !(captura && VALOR[tipo(captura)] >= VALOR[t])) {
    const def = atacantes(b, a, c).length, menor = atR.find(x => VALOR[tipo(b[x])] < VALOR[t]);
    if (!def) frases.push(`Cuidado: ${art(yo)} ${NOMBRE[t]} queda ${ado(yo, 'atacado', 'atacada')} y sin defensa.`);
    else if (menor) frases.push(`Cuidado: ${nombre(b[menor], menor)} puede capturar ${art(yo) === 'la' ? 'a la' : 'al'} ${NOMBRE[t]}, que vale más.`);
  } else if (captura && atR.length && VALOR[tipo(captura)] === VALOR[t] && !/Recaptura/.test(frases[0] || ''))
    frases.push('Es un cambio: el rival puede recapturar.');
  const ra = rayosX(antes, r).clavadas, rd = rayosX(b, r).clavadas;
  for (const cl of rd.filter(x => !ra.some(y => clave(y) === clave(x)) && tipo(b[x.pieza]) !== 'p').slice(0, 1))
    frases.push(`Ojo: ahora ${nombre(b[cl.pieza], cl.pieza)} queda ${ado(b[cl.pieza], 'clavado', 'clavada')} por ${nombre(b[cl.desde], cl.desde)}${tipo(b[cl.detras]) === 'k' ? ' contra el rey' : ''}.`);

  return { texto: frases.slice(0, 3).map(mayus).join(' '), ideas: [...ideas] };
}

// ---------------------------------------------------------------------
//  IDEAS POSICIONALES: qué busca una jugada tranquila. Sin motor: reglas que
//  miran el tablero (desarrollo, centro, rupturas, cadenas, puestos avanzados,
//  columnas, séptima, fianchetto, peón pasado, ataque al enroque, rey activo).
// ---------------------------------------------------------------------
const CENTRO = ['d4', 'e4', 'd5', 'e5'];
const flanco = f => ('efgh'.includes(f) ? 'de rey' : 'de dama');
const relativa = (s, c) => (c === 'w' ? +s[1] : 9 - +s[1]);   // fila vista desde el que juega (1 = la suya)
const reyDe = (b, c) => Object.keys(b).find(x => b[x] === (c === 'w' ? 'K' : 'k'));
const peonesDe = (b, c) => Object.keys(b).filter(x => b[x] === (c === 'w' ? 'P' : 'p'));
// Material sin peones ni rey: para saber si estamos en un final
const piezas = (b, c) => Object.keys(b).filter(x => colorDe(b[x]) === c && !'pk'.includes(tipo(b[x]))).reduce((n, x) => n + VALOR[tipo(b[x])], 0);
// ¿Algún peón rival podrá atacar algún día la casilla s? (para los puestos avanzados)
function atacablePorPeon(b, s, r) {
  const [f, fila] = fc(s);
  return peonesDe(b, r).some(p => { const [pf, pr] = fc(p); return Math.abs(pf - f) === 1 && (r === 'w' ? pr < fila : pr > fila); });
}
function zonaDelRey(rey) {
  if (!rey) return [];
  const [f, r] = fc(rey), z = [];
  for (const [df, dr] of SALTOS.k) if (dentro(f + df, r + dr)) z.push(sq(f + df, r + dr));
  return z;
}
function ideaPosicional({ antes, b, de, a, t, c, r, pz, enroques, num, captura }) {
  const res = [], decir = (texto, idea) => res.push({ texto, idea });
  const filaIni = c === 'w' ? '1' : '8';
  const reyR = reyDe(b, r), miRey = reyDe(b, c);
  const enrocadoR = reyR && (('gh'.includes(reyR[0]) || 'abc'.includes(reyR[0])) && relativa(reyR, r) <= 2);
  const final = piezas(b, 'w') <= 13 && piezas(b, 'b') <= 13;
  const controla = ataques(b, a).filter(s => CENTRO.includes(s));
  const apuntaAlRey = enrocadoR && t !== 'p' && t !== 'k' && ataques(b, a).some(s => zonaDelRey(reyR).includes(s)) && !ataques(antes, de).some(s => zonaDelRey(reyR).includes(s));

  if (t === 'p' && !captura) {
    const [f] = fc(a), contra = ataques(b, a).filter(s => b[s] === (r === 'w' ? 'P' : 'p'));
    const pasado = !peonesDe(b, r).some(p => Math.abs(fc(p)[0] - f) <= 1 && (c === 'w' ? +p[1] > +a[1] : +p[1] < +a[1]));
    if (pasado && relativa(a, c) >= 4) decir(`Empuja el peón pasado: cada paso lo acerca a coronar y obliga al rival a vigilarlo.`, 'pasado');
    else if (contra.length) {
      // cadena: el peón atacado está apoyado por otro peón o él mismo sostiene a otro (la base)
      const objetivo = contra[0], cadena = atacantes(b, objetivo, r).some(x => tipo(b[x]) === 'p') || ataques(b, objetivo).some(x => b[x] === b[objetivo]);
      decir(cadena ? `Ruptura contra la cadena de peones: ataca ${objetivo}, un eslabón de la cadena rival, para abrir líneas y discutir el centro.`
        : `Ruptura: el peón choca con el de ${objetivo} para abrir líneas.`, cadena ? 'cadena' : 'ruptura');
      if (cadena) res.push({ idea: 'ruptura', texto: '' });
    } else if (enrocadoR && Math.abs(fc(a)[0] - fc(reyR)[0]) <= 2 && relativa(a, c) >= 4 && !(miRey && Math.abs(fc(miRey)[0] - f) <= 2 && relativa(miRey, c) <= 2))
      decir(`Lanza el peón contra el enroque rival: quiere abrir columnas y diagonales hacia el rey.`, 'ataque-rey');
    else if (['g', 'b'].includes(a[0]) && relativa(a, c) === 3 && antes[(a[0] === 'g' ? 'f' : 'c') + filaIni] === (c === 'w' ? 'B' : 'b'))
      decir(`Prepara el fianchetto: el alfil irá a ${a[0]}${c === 'w' ? 2 : 7}, a la gran diagonal.`, 'fianchetto');
    else if (CENTRO.includes(a)) decir(`Ocupa el centro con el peón: gana espacio y quita casillas a las piezas rivales.`, 'centro');
    else if (['c', 'f'].includes(a[0]) && relativa(a, c) === 4) decir(`Lucha por el centro con el peón ${a[0]}: presiona ${a[0] === 'c' ? 'd4/d5' : 'e4/e5'} desde el flanco.`, 'centro');
    else if (relativa(a, c) >= 5) decir(`Gana espacio en el flanco ${flanco(a[0])}: el peón avanzado quita casillas a las piezas rivales.`, null);
    else decir(`Mueve el peón en el flanco ${flanco(a[0])}. Ojo: los peones no vuelven atrás y pueden dejar casillas débiles.`, null);
  } else if ((t === 'n' || t === 'b') && de[1] === filaIni) {
    const fian = t === 'b' && ['g2', 'b2', 'g7', 'b7'].includes(a);
    if (fian) decir(`Fianchetto: el alfil se instala en la gran diagonal, desde donde mira al centro y al flanco ${a[0] === 'g' ? 'de dama' : 'de rey'}.`, 'fianchetto');
    else decir(`Desarrolla ${art(pz)} ${NOMBRE[t]} a ${a}, en el flanco ${flanco(a[0])}${controla.length ? `: controla ${lista(controla)}` : ''}${apuntaAlRey ? ' y apunta al enroque rival' : ''}.`, 'desarrollo');
    const reyEn = b['e' + filaIni] === (c === 'w' ? 'K' : 'k');
    if (reyEn && enroques.includes(c === 'w' ? 'K' : 'k') && !b['f' + filaIni] && !b['g' + filaIni] && ['f' + filaIni, 'g' + filaIni].includes(de)) decir('Además deja libre el camino para enrocar corto.', 'enroque');
    if (controla.length) res.push({ idea: 'centro', texto: '' });
  } else if (t === 'n' && relativa(a, c) >= 4 && relativa(a, c) <= 6 && !atacablePorPeon(b, a, r) && atacantes(b, a, c).some(x => tipo(b[x]) === 'p'))
    decir(`Puesto avanzado: el caballo se instala en ${a}, apoyado por un peón y sin que ningún peón rival pueda echarlo.`, 'puesto');
  else if (t === 'r') {
    const peones = Object.keys(b).filter(s => s[0] === a[0] && tipo(b[s]) === 'p');
    const otraTorre = Object.keys(b).some(s => s !== a && s[0] === a[0] && b[s] === pz);
    if (relativa(a, c) === 7) decir('La torre llega a la séptima: ataca los peones desde atrás y encierra al rey.', 'septima');
    else if (!peones.length) decir(`${otraTorre ? 'Dobla las torres en' : 'Ocupa'} la columna abierta: la torre gana actividad y amenaza entrar en campo rival.`, 'columna');
    else if (!peones.some(s => colorDe(b[s]) === c)) decir(`${otraTorre ? 'Dobla las torres en' : 'Lleva la torre a'} la columna semiabierta: presiona el peón rival de esa columna.`, 'columna');
    else decir('Mueve la torre buscando una columna que se vaya a abrir.', null);
  } else if (t === 'k') {
    const alCentro = x => Math.abs(fc(x)[0] - 3.5) + Math.abs(fc(x)[1] - 3.5);
    if (final && alCentro(a) < alCentro(de)) decir('Activa el rey: en el final es una pieza más y se acerca al centro.', 'final');
    else if (final) decir('Mueve el rey.', null);
    else decir(enroques.includes(c === 'w' ? 'K' : 'k') || enroques.includes(c === 'w' ? 'Q' : 'q') ? 'Mueve el rey: pierde el derecho a enrocar.' : 'Mueve el rey a una casilla más segura.', null);
  } else if (apuntaAlRey) decir(`${mayus(art(pz))} ${NOMBRE[t]} apunta al enroque rival: prepara un ataque al rey.`, 'ataque-rey');
  else if (CENTRO.includes(a) && t !== 'q') decir(`Centraliza ${art(pz)} ${NOMBRE[t]}: desde el centro llega a todas partes.`, 'centro');
  else if (t === 'q' && num <= 6) decir('Saca la dama pronto: ojo, el rival puede ganar tiempos atacándola.', null);
  else decir(`Reorganiza ${art(pz)} ${NOMBRE[t]} buscando una casilla más activa.`, null);
  return res.filter(x => x.texto || x.idea);
}

// ---------------------------------------------------------------------
//  COLOR DE UNA FLECHA, con las reglas de la app:
//  rojo, ataca (o come) una pieza sin defensa (o da jaque); amarillo, una defendida
//  (habrá cambio); verde, una jugada sin amenaza. El azul (defender) solo lo pones tú.
// ---------------------------------------------------------------------
export function colorFlecha(fen, uci) {
  const { b: antes } = leerFen(fen);
  const de = uci.slice(0, 2), a = uci.slice(2, 4), pz = antes[de];
  if (!pz) return 'green';
  const c = colorDe(pz), r = otro(c);
  const { b, captura } = mover(antes, uci);
  if (captura) return atacantes(b, a, r).length ? 'yellow' : 'red';
  const objetivos = ataques(b, a).filter(s => b[s] && colorDe(b[s]) === r);
  if (objetivos.some(s => tipo(b[s]) === 'k' || !atacantes(b, s, r).length)) return 'red';
  return objetivos.length ? 'yellow' : 'green';
}

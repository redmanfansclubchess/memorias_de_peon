// =====================================================================
//  MdP · fallos.js — QUÉ FALLASTE Y QUÉ REPASAR
//  Para cada error tuyo de una partida analizada (por Lichess o por Stockfish en la app),
//  dice con palabras de ajedrez qué pasó y qué concepto repasar:
//   · un descuido: dejaste una pieza sin defensa, permitiste un mate o un golpe táctico;
//   · una oportunidad: no viste un mate, un ataque doble, una clavada…;
//   · de plan: la apertura, el enroque, una ruptura, el centro, el final…;
//   · y si no hay nada que se vea a simple vista, cálculo.
//  Solo mira el tablero (sin motor): la jugada, la de Stockfish y la respuesta del rival.
//  El nombre del concepto es el de tus fichas, para enlazarlo con la que tengas.
//  by Manuel Esteve
// =====================================================================
import { Chess } from 'https://cdn.jsdelivr.net/npm/chess.js@1.4.0/+esm';
import { reglas } from './freestyle.js';
import { verSan, motivoError } from './tablero.js';
import { sugerirConIdeas } from './comentar.js';

// Los conceptos: clave → nombre (el de la ficha), grupo, tipo de error y qué repasar
export const MOTIVOS = {
  'colgaste':     { nombre: 'Pieza colgada',          grupo: 'descuido',    tipo: 'descuido', repasa: 'Antes de mover, mira qué piezas tuyas quedan atacadas y sin defensa.' },
  'mate-recibido':{ nombre: 'Seguridad del rey',      grupo: 'descuido',    tipo: 'descuido', repasa: 'Antes de cada jugada, busca los jaques del rival: ¿puede darte mate?' },
  'pasillo-recibido': { nombre: 'Casilla de escape',  grupo: 'descuido',    tipo: 'descuido', repasa: 'Dale aire a tu rey (una casilla de escape) para que no te den mate en la última fila.' },
  'permitiste':   { nombre: 'Jugadas directas: jaques, capturas y amenazas', grupo: 'descuido', tipo: 'descuido', repasa: 'Antes de mover, pregúntate: ¿qué quiere hacer mi rival? Mira sus jaques, capturas y amenazas.' },
  'mate':         { nombre: 'Jugadas directas: jaques, capturas y amenazas', grupo: 'oportunidad', tipo: 'tactico', repasa: 'Cuando el rey rival está expuesto, mira primero todos los jaques.' },
  'pasillo':      { nombre: 'Mate del pasillo',        grupo: 'oportunidad', tipo: 'tactico', repasa: 'Un rey sin casilla de escape en su última fila: busca el jaque de torre o dama.' },
  'jaque-doble':  { nombre: 'Jaque doble',             grupo: 'oportunidad', tipo: 'tactico', repasa: 'Dos piezas dando jaque a la vez: el rey tiene que moverse.' },
  'doble':        { nombre: 'Ataque doble',            grupo: 'oportunidad', tipo: 'tactico', repasa: 'Una pieza que ataca dos cosas a la vez: busca piezas sin defensa y el rey.' },
  'clavada':      { nombre: 'Clavada',                 grupo: 'oportunidad', tipo: 'tactico', repasa: 'Una pieza que no se puede mover porque detrás hay otra más valiosa.' },
  'enfilada':     { nombre: 'Enfilada',                grupo: 'oportunidad', tipo: 'tactico', repasa: 'Atacas una pieza valiosa y, al apartarse, cae la de detrás.' },
  'descubierto':  { nombre: 'Ataque a la descubierta', grupo: 'oportunidad', tipo: 'tactico', repasa: 'Al mover una pieza, destapas el ataque de otra.' },
  'desprotegida': { nombre: 'Piezas desprotegidas',    grupo: 'oportunidad', tipo: 'tactico', repasa: 'Mira siempre qué piezas del rival están sin defender: son blancos fáciles.' },
  'directa':      { nombre: 'Jugadas directas: jaques, capturas y amenazas', grupo: 'oportunidad', tipo: 'tactico', repasa: 'Revisa en cada jugada los jaques, las capturas y las amenazas, tuyas y del rival.' },
  'enroque':      { nombre: 'Seguridad del rey',       grupo: 'plan',        tipo: 'plan',     repasa: 'No muevas los peones delante de tu rey enrocado sin un buen motivo.' },
  'dama-pronto':  { nombre: 'No saques la dama pronto', grupo: 'plan',       tipo: 'apertura', repasa: 'En la apertura, primero caballos y alfiles; la dama, después.' },
  'desarrollo':   { nombre: 'Desarrollo',              grupo: 'plan',        tipo: 'apertura', repasa: 'Saca tus piezas menores y enroca antes de lanzarte.' },
  'centro':       { nombre: 'Control del centro',      grupo: 'plan',        tipo: 'plan',     repasa: 'Ocupa y controla e4, d4, e5 y d5.' },
  'apertura':     { nombre: 'Los tres principios de la apertura', grupo: 'plan', tipo: 'apertura', repasa: 'Centro, desarrollo y enroque. Y repasa tu línea.' },
  'ruptura':      { nombre: 'Ruptura de peones',       grupo: 'plan',        tipo: 'plan',     repasa: 'Un avance de peón que abre la posición a tu favor.' },
  'columna':      { nombre: 'Columna abierta',         grupo: 'plan',        tipo: 'plan',     repasa: 'Las torres, a las columnas abiertas.' },
  'septima':      { nombre: 'Torre en séptima',        grupo: 'plan',        tipo: 'plan',     repasa: 'Una torre en la séptima ataca peones y encierra al rey.' },
  'puesto':       { nombre: 'Puesto avanzado',         grupo: 'plan',        tipo: 'plan',     repasa: 'Una casilla que ningún peón rival puede atacar: ideal para un caballo.' },
  'pasado':       { nombre: 'Peón pasado',             grupo: 'plan',        tipo: 'plan',     repasa: 'Los peones pasados se empujan.' },
  'ataque-rey':   { nombre: 'Iniciativa',              grupo: 'plan',        tipo: 'plan',     repasa: 'Cuando tienes la iniciativa, juega con amenazas y no des tiempo al rival.' },
  'peor-pieza':   { nombre: 'Mejorar la peor pieza',   grupo: 'plan',        tipo: 'plan',     repasa: 'Sin nada táctico, mejora la pieza que peor está.' },
  'final-peones': { nombre: 'Oposición',               grupo: 'plan',        tipo: 'final',    repasa: 'En los finales de peones, cada tiempo cuenta: oposición y casillas clave.' },
  'final':        { nombre: 'Final',                   grupo: 'plan',        tipo: 'final',    repasa: 'En el final, el rey es una pieza más: actívalo.' },
  'calculo':      { nombre: 'Cálculo',                 grupo: 'calculo',     tipo: 'calculo',  repasa: 'La diferencia se ve unas jugadas después: calcula la línea de Stockfish hasta el final.' },
};
export const GRUPOS = {
  descuido: 'Descuidos: lo que permitiste',
  oportunidad: 'Oportunidades: lo que no viste',
  plan: 'Plan, apertura y final',
  calculo: 'Cálculo',
};

const VALOR = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const PIEZA = { p: 'el peón', n: 'el caballo', b: 'el alfil', r: 'la torre', q: 'la dama', k: 'el rey' };
const mover = (c, m) => { try { return c.move(typeof m === 'string' ? m : { from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] || undefined }); } catch { return null; } };
// «18.Cd5» o «18…Cd5» (en tu notación)
const etq = (fen, san) => { const p = fen.split(' '); return `${p[5] || 1}.${p[1] === 'b' ? '..' : ''}${verSan(san)}`; };
// ¿Mate en la última fila (del pasillo)? Rey en su fila 1/8 y le da jaque una torre o dama por esa fila
function esPasillo(c) {
  if (!c.isCheckmate()) return false;
  const turno = c.turn(), b = c.board().flat().filter(Boolean);
  const rey = b.find(x => x.type === 'k' && x.color === turno); if (!rey) return false;
  const fila = rey.square[1]; if (fila !== (turno === 'w' ? '1' : '8')) return false;
  return b.some(x => x.color !== turno && 'rq'.includes(x.type) && x.square[1] === fila && c.isAttacked(rey.square, x.color));
}
// ¿Cuántas piezas dan jaque? (2 = jaque doble)
function cuantosJaques(c) {
  const turno = c.turn(), rey = c.board().flat().find(x => x && x.type === 'k' && x.color === turno);
  if (!rey) return 0;
  const f = c.fen().split(' '); f[1] = turno === 'w' ? 'b' : 'w'; f[3] = '-';
  let c2; try { c2 = reglas(f.join(' ')); } catch { return 1; }
  return c2.moves({ verbose: true }).filter(m => m.to === rey.square).length;
}

//  ej: la partida leída (fen0, jugadas [{san, uci, fen}]) · x: el error del análisis { ply, t, mejor, linea }
//  Devuelve { k, nombre, grupo, tipo, texto, repasa } o null
export function explicarError(ej, x) {
  const fen = x.ply ? ej.jugadas[x.ply - 1]?.fen : ej.fen0, mia = ej.jugadas[x.ply];
  if (!fen || !mia) return null;
  const yo = fen.split(' ')[1], rival = yo === 'w' ? 'b' : 'w';
  const res = (k, texto) => ({ k, ...MOTIVOS[k], texto });
  const tras = reglas(fen); if (!mover(tras, mia.san)) return null;
  const fenTras = tras.fen(), resp = ej.jugadas[x.ply + 1];
  const mejor = x.mejor ? x.mejor.replace(/[?!]+$/, '') : null;
  const linea = (x.linea || []).slice(0, 6);
  const tMejor = mejor ? `Lo bueno era ${etq(fen, mejor)}` : 'Stockfish prefería otra jugada';
  const tLinea = () => {
    if (!linea.length) return '';
    const c = reglas(fen), out = [];
    for (const s of linea) { const f = c.fen(); if (!mover(c, s)) break; out.push(out.length ? verSan(s) : etq(f, s)); }
    return out.length > 1 ? ` (${out.join(' ')})` : '';
  };

  // 1) DESCUIDOS: ¿qué permitió tu jugada?
  // ¿Mate en una para el rival?
  for (const m of tras.moves({ verbose: true })) {
    if (!m.san.endsWith('#')) continue;
    const c = reglas(fenTras); c.move(m.san);
    return res(esPasillo(c) ? 'pasillo-recibido' : 'mate-recibido',
      `Tras ${etq(fen, mia.san)}, tu rival tenía mate con ${etq(fenTras, m.san)}${esPasillo(c) ? ': mate del pasillo, a tu rey le faltaba una casilla de escape' : ''}. ${tMejor}.`);
  }
  // ¿Dejaste una pieza que el rival se comió gratis (o con una pieza que vale menos)?
  if (resp) {
    const c = reglas(fenTras), r = mover(c, resp.san);
    if (r?.captured && VALOR[r.captured] >= 3) {
      const defendida = c.isAttacked(r.to, yo);
      if (!defendida || VALOR[r.piece] < VALOR[r.captured]) {
        const quien = r.to === (mover(reglas(fen), mia.san)?.to) ? 'que acababas de mover ' : '';
        return res('colgaste', `Con ${etq(fen, mia.san)} dejaste ${PIEZA[r.captured]} ${quien}en ${r.to} ${defendida ? `a tiro de ${PIEZA[r.piece]}, que vale menos` : 'sin defensa'}, y tu rival se lo llevó con ${etq(fenTras, resp.san)}. ${tMejor}.`);
      }
    }
  }

  // 2) OPORTUNIDADES: ¿qué tenía la jugada buena?
  if (mejor) {
    const c = reglas(fen), b = mover(c, mejor);
    if (b) {
      // Mate (la buena, o su línea)
      const cm = reglas(fen); let mate = false, pas = false;
      for (const s of linea.length ? linea : [mejor]) { if (!mover(cm, s)) break; if (cm.isCheckmate()) { mate = true; pas = esPasillo(cm); break; } }
      if (mate) return res(pas ? 'pasillo' : 'mate', `Había mate${pas ? ' del pasillo' : ''}${tLinea() || `: ${etq(fen, mejor)}`}.`);
      if (c.inCheck() && cuantosJaques(c) >= 2) return res('jaque-doble', `No viste el jaque doble: ${etq(fen, mejor)}${tLinea()}.`);
      const { texto, ideas } = sugerirConIdeas(fen, b.from + b.to + (b.promotion || ''), b.san);
      const mot = motivoError(fen, mia.san, mejor);
      const porque = texto ? ` ${texto}` : '';
      if (ideas.includes('doble') || mot === 'doble') return res('doble', `No viste el ataque doble: ${etq(fen, mejor)}.${porque}${tLinea()}`);
      if (ideas.includes('clavada')) return res('clavada', `No viste la clavada: ${etq(fen, mejor)}.${porque}`);
      if (ideas.includes('enfilada')) return res('enfilada', `No viste la enfilada: ${etq(fen, mejor)}.${porque}`);
      if (ideas.includes('descubierto')) return res('descubierto', `No viste el ataque a la descubierta: ${etq(fen, mejor)}.${porque}`);
      if (mot === 'colgada') return res('desprotegida', `Había una pieza sin defender: ${etq(fen, mejor)} la ganaba.${porque}`);
      // 3) ¿La respuesta del rival fue un golpe táctico contra ti?
      if (resp) {
        const r = reglas(fenTras), rm = mover(r, resp.san);
        if (rm) {
          const ir = sugerirConIdeas(fenTras, rm.from + rm.to + (rm.promotion || ''), rm.san);
          const golpe = ['doble', 'clavada', 'enfilada', 'descubierto'].find(i => ir.ideas.includes(i));
          if (golpe) return res(golpe === 'doble' ? 'doble' : golpe, `Tu jugada permitió ${etq(fenTras, resp.san)}: ${ir.texto || 'un golpe táctico'} ${tMejor}.`.replace(/\s+/g, ' '));
        }
      }
      if (mot === 'enroque') return res('enroque', `Con ${etq(fen, mia.san)} debilitaste los peones de tu enroque. ${tMejor}.`);
      if (mot === 'directa') return res('directa', `${tMejor}: una jugada directa (${/[+#]/.test(mejor) ? 'jaque' : 'captura'}).${porque}`);
      // 4) DE PLAN
      const piezas = (fen.split(' ')[0].match(/[qrbnQRBN]/g) || []).length;
      if (piezas === 0) return res('final-peones', `En el final de peones, ${tMejor.toLowerCase()}${tLinea()}.`);
      if (x.ply < 20) {
        const m0 = reglas(fen).move(mia.san);
        if (m0?.piece === 'q' && x.ply < 14) return res('dama-pronto', `Sacaste la dama demasiado pronto con ${etq(fen, mia.san)}. ${tMejor}.`);
        if (ideas.includes('desarrollo')) return res('desarrollo', `En la apertura, mejor desarrollar: ${etq(fen, mejor)}.${porque}`);
        if (ideas.includes('centro')) return res('centro', `En la apertura, el centro: ${etq(fen, mejor)}.${porque}`);
        return res('apertura', `En la apertura, ${tMejor.toLowerCase()}.${porque}`);
      }
      if (piezas <= 4) return res('final', `En el final, ${tMejor.toLowerCase()}${tLinea()}.`);
      const pos = ['ruptura', 'centro', 'columna', 'septima', 'puesto', 'pasado', 'ataque-rey', 'desarrollo'].find(i => ideas.includes(i));
      if (pos) return res(pos, `${tMejor}.${porque}`);
    }
  }
  // 5) Nada a simple vista: cálculo
  return res('calculo', `${tMejor}${tLinea()}. La diferencia se ve unas jugadas después.`);
}

//  Resumen de muchos errores: [{ k, n, ej: [ {p, x, e} ] }] ordenado por veces
export function contar(lista) {
  const m = new Map();
  for (const it of lista) {
    if (!it.e) continue;
    const g = m.get(it.e.k) || { k: it.e.k, ...MOTIVOS[it.e.k], n: 0, casos: [] };
    g.n++; g.casos.push(it); m.set(it.e.k, g);
  }
  return [...m.values()].sort((a, b) => b.n - a.n);
}

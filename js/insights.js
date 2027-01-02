// =====================================================================
//  MdP · insights.js — TU JUEGO (6.31.0): el entrenador personal
//  Aquí solo se calcula (sin pantallas): de tus partidas analizadas salen cinco temas (repertorio,
//  fases, piezas, ventajas que se escapan y reloj) y, de ellos, tus puntos débiles con su «Entrenarlo».
//  No se guarda nada nuevo: todo sale de partidas.analisis (cp, rel, div, e, prec), sin SQL.
//  Las fórmulas son las de Lichess; una pérdida es siempre probabilidad de ganar, no peones.
//  Pantallas: insights-vistas.js · Informe A4: informe.js · Excel: excel.js
// =====================================================================
import { probGanar } from './motor.js';
import * as PA from './partidas.js';

const precJ = (a, b) => (b >= a ? 100 : Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * (a - b)) - 2.1669)));
export const PIEZAS = { Q: 'Dama', R: 'Torre', B: 'Alfil', N: 'Caballo', P: 'Peón', K: 'Rey' };
export const FASES = { apertura: 'Apertura', medio: 'Medio juego', final: 'Final' };
export const GANANDO = 300;      // +3: ventaja decisiva
export const MIN_CONSEJO = 10;          // con menos partidas no se dan consejos
export const TANDA = 25;         // la mejora: 25 partidas contra las 25 de antes
const media = l => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : null);
const esBlanca = k => k % 2 === 0;

// ---------------------------------------------------------------------
//  ¿Dónde empiezan el medio juego y el final? El mismo reparto que hace Lichess (solo hace falta en
//  las partidas contra Stockfish: en las de Lichess viene dado). Devuelve [medio, final] en medias jugadas.
// ---------------------------------------------------------------------
function mezcla(y, b, n) {
  const c = b * 10 + n;
  switch (c) {
    case 0: return 0; case 10: return 1 + (8 - y); case 20: return y > 2 ? y : 0;
    case 30: case 40: return y > 1 ? 2 + y : 0; case 1: return 1 + y; case 11: return 5 + Math.abs(4 - y);
    case 21: return 3 + y; case 31: return 4 + y; case 2: return y < 6 ? 8 - y : 0; case 12: return 11 - y;
    case 22: return 7; case 3: case 4: return y < 7 ? 10 - y : 0; case 13: return 12 - y; default: return 0;
  }
}
const casillas = fen => fen.split(' ')[0].split('/').reverse().map(f => [...f].flatMap(c => (/\d/.test(c) ? Array(+c).fill('') : [c])));   // [fila 1…8][a…h]
export function repartir(fens) {
  let medio = null, final = null;
  for (let i = 0; i < fens.length && final === null; i++) {
    const t = casillas(fens[i]), piezas = t.flat().filter(c => /[qrbn]/i.test(c)).length;
    if (piezas <= 6) { final = i; if (medio === null) break; }
    if (medio !== null) continue;
    const atras = t[0].filter(c => /[A-Z]/.test(c)).length < 4 || t[7].filter(c => /[a-z]/.test(c)).length < 4;
    let mix = 0;
    if (piezas > 10 && !atras) for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) {
      const q = [t[y][x], t[y][x + 1], t[y + 1][x], t[y + 1][x + 1]];
      mix += mezcla(y + 1, q.filter(c => /[A-Z]/.test(c)).length, q.filter(c => /[a-z]/.test(c)).length);
    }
    if (piezas <= 10 || atras || mix > 150) medio = i;
  }
  return medio === null ? null : [medio, final];
}

// ¿Es de tu repertorio? Tus dos primeras jugadas son las tuyas, o llegas a él por otro orden; si es el rival
// quien se sale, cuenta igual. Con negras, además, vale tu mismo planteamiento en otro orden o contra una
// primera jugada que no tienes preparada (…g6 y …d6 antes que …Cf6 sigue siendo tu Pirc o tu India de Rey).
let planes = null, firmaPlanes = '';
function mismoPlan(C, sanes, color, aps) {
  if (color !== 'black') return false;
  const mias = l => l.filter((_, k) => k % 2 === 1).map(s => s.replace(/[+#]/g, ''));
  if (firmaPlanes !== firmaRep || !planes) {
    planes = aps.filter(a => a.color === color).flatMap(a => (a.lineas || []).filter(l => !l.juega || l.juega === color))
      .map(l => new Set(mias((C.leerRO(l.pgn)?.jugadas || []).slice(0, 10).map(j => j.san)))).filter(x => x.size >= 3);
    firmaPlanes = firmaRep;
  }
  const yo = mias(sanes.slice(0, 6));
  return yo.length >= 2 && planes.some(x => yo.every(s => x.has(s)));
}

// ---------------------------------------------------------------------
//  UNA PARTIDA: sus jugadas tuyas, medidas
// ---------------------------------------------------------------------
//  C: lo que presta la app (leerRO, aperturas, analisisDe, esMia…)
const cache = new Map();
let firmaRep = '';
export const conVentaja = a => !!a?.cp?.some(x => x != null);
export function medir(C, p) {
  const a = C.analisisDe(p.id), ej = C.leerRO(p.pgn);
  if (!ej?.jugadas.length || !p.color || !PA.miResultado(p)) return null;
  const aps = C.aperturas(), firma = aps.map(x => x.id + (x.editado_en || '') + (x.lineas || []).length).join('|');
  if (firma !== firmaRep) { cache.clear(); firmaRep = firma; }
  const clave = `${p.id}|${p.editado_en || ''}|${a?.cp?.length || 0}|${a?.e?.length || 0}|${p.resultado}`;
  if (cache.has(clave)) return cache.get(clave);
  const sanes = ej.jugadas.map(j => j.san), fens = ej.jugadas.map(j => j.fen);
  const rep = PA.enRepertorio(sanes, p.color, aps, C.leerRO, s => s, fens);
  const dentro = PA.sigueMisAperturas(sanes, p.color, aps, C.leerRO, 2) || !!rep.transpuso || mismoPlan(C, sanes, p.color, aps);
  const f = { p, ej, a, rep, dentro, pt: { victoria: 1, tablas: 0.5, derrota: 0 }[PA.miResultado(p)], fecha: C.finP(p), blancas: p.color === 'white' };
  if (conVentaja(a)) {
    const s = f.blancas ? 1 : -1, n = sanes.length, tope = x => Math.max(-1000, Math.min(1000, x));
    const div = a.div || repartir([ej.fen0, ...fens]) || [], medio = div[0] ?? Infinity, final = div[1] ?? Infinity;
    const rel = a.rel || p.juego?.rel || [], inc = a.tc?.[1] ?? 0;
    const cp = a.cp.slice(0, n).map(x => (x == null ? null : tope(x)));
    // Rey ahogado: Lichess no evalúa esa última posición, pero ahí se escapa la ventaja
    const ahogado = cp.length >= n - 1 && cp[n - 1] == null && f.pt === 0.5 && PA.miResultado(p) === 'tablas';
    if (ahogado) cp[n - 1] = 0;
    const evs = [15]; for (const x of cp) evs.push(x == null ? evs.at(-1) : x);
    f.evs = evs.map(x => s * x);
    const juicio = new Map((a.e || []).map(x => [x.ply, x]));
    f.jug = [];
    for (let k = 0; k < cp.length; k++) {
      if (esBlanca(k) !== f.blancas || cp[k] == null) continue;
      const w0 = probGanar(f.evs[k]), w1 = probGanar(f.evs[k + 1]), l = sanes[k][0];
      const r = rel[k] ?? null, r0 = k >= 2 ? rel[k - 2] ?? null : null;
      f.jug.push({ ply: k, san: sanes[k], pieza: l === 'O' ? 'K' : 'QRBNK'.includes(l) ? l : 'P', fase: k < medio ? 'apertura' : k < final ? 'medio' : 'final',
        antes: f.evs[k], desp: f.evs[k + 1], acc: precJ(w0, w1), caida: Math.max(0, w0 - w1), t: juicio.get(k)?.t || null, x: juicio.get(k) || null,
        rel: r, seg: r != null && r0 != null ? Math.max(0, r0 - r + inc) : null, ahogado: ahogado && k === n - 1 });
    }
    f.max = Math.max(...f.evs);
    // La ventaja que se escapa: tu última jugada que pasa de +2 a menos de +1,5
    f.suelta = f.max >= GANANDO && f.pt < 1 ? f.jug.filter(j => j.antes >= 200 && j.desp < 150).at(-1) || null : null;
    // El cambio de damas: desaparecen las dos en jugadas seguidas
    const q = [ej.fen0, ...fens].map(x => { const t = x.split(' ')[0]; return (t.includes('Q') ? 1 : 0) + (t.includes('q') ? 1 : 0); });
    f.damas = null;
    for (let i = 1; i < q.length; i++) if (!q[i] && q[i - (i > 1 ? 2 : 1)] === 2) { f.damas = i - 1; break; }
    f.prec = a.prec?.yo ?? null;
    f.fin = f.jug.at(-1)?.rel ?? null;
  }
  // Tu repertorio: cuántas jugadas tuyas aguantó y, si alguien se salió, en qué posición
  if (rep.ply != null && rep.apertura) {
    f.aguanta = sanes.slice(0, rep.ply).filter((_, k) => esBlanca(k) === f.blancas).length;
    if ((rep.estado === 'yo' || rep.estado === 'rival') && sanes[rep.ply]) {
      const kl = rep.ply - (rep.desfase || 0), ln = C.leerRO(rep.linea ? rep.linea.pgn : rep.apertura.tronco);
      // ¿Solo otro orden? Jugaste antes una jugada que tu línea hace enseguida (con negras, dentro de tu planteamiento)
      const lim = x => String(x || '').replace(/[+#]/g, ''), yo = lim(sanes[rep.ply]);
      const orden = rep.estado === 'yo' && (ln?.jugadas || []).some((j, k) => k > kl && (k - kl) % 2 === 0 && k <= (f.blancas ? kl + 2 : 9) && lim(j.san) === yo);
      f.salida = { quien: orden ? 'orden' : rep.estado, ply: rep.ply, san: sanes[rep.ply], esperada: ln?.jugadas[kl]?.san || null, kl, fen: rep.ply ? fens[rep.ply - 1] : ej.fen0,
        clave: (rep.ply ? fens[rep.ply - 1] : ej.fen0).split(' ').slice(0, 4).join(' ') + '|' + sanes[rep.ply] };
    }
  }
  if (cache.size > 3000) cache.clear();
  if (f.salida?.quien === 'orden') f.aguanta = null;   // no dice cuánto aguantaste
  cache.set(clave, f);
  return f;
}

// ---------------------------------------------------------------------
//  TUS PARTIDAS, según lo elegido: { fuente: 'lichess' | 'stockfish', ritmo: 'todas' | 'blitz' | 'rápida', n: '50' | 'todas' }
// ---------------------------------------------------------------------
export const DE_SERIE = { fuente: 'lichess', ritmo: 'todas', n: '50' };
function candidatas(C, sel) {
  const todas = C.D.lista('partidas').filter(p => !p.borrado_en && p.clase !== 'modelo');
  // Contra Stockfish, solo las que cuentan para el Elo: ni amistosas, ni prácticas, ni «Jugar mis líneas», ni Freestyle
  const l = sel.fuente === 'stockfish' ? todas.filter(p => p.origen === 'motor' && p.juego?.tipo === 'partida' && p.juego.cuenta && !p.juego.amistosa && !p.juego.misLineas && !p.juego.freestyle && p.ritmo !== 'bala')
    : todas.filter(p => p.lichess_id && p.origen !== 'motor' && (['blitz', 'rápida'].includes(p.ritmo) || (sel.bala && p.ritmo === 'bala')));
  return l.filter(p => sel.ritmo === 'todas' || p.ritmo === sel.ritmo)
    .sort((a, b) => String(C.finP(b)).localeCompare(String(C.finP(a))) || String(b.creado_en || '').localeCompare(String(a.creado_en || '')));
}
const resultado = l => { const n = l.length, g = l.filter(f => f.pt === 1).length, e = l.filter(f => f.pt === 0.5).length;
  return { n, g, e, p: n - g - e, pct: n ? Math.round(media(l.map(f => f.pt)) * 100) : null, prec: media(l.filter(f => f.prec != null).map(f => f.prec)) }; };
const medidas = J => ({ n: J.length, acc: media(J.map(j => j.acc)), caida: media(J.map(j => j.caida)), graves: J.filter(j => j.t === 'b').length, pct: J.length ? J.filter(j => j.t === 'b').length / J.length * 100 : null });

// (6.45.0) «Mi repertorio» o «Todas las aperturas». De fábrica, tu repertorio; si no tienes, todas
export const hayRepertorio = C => C.aperturas().some(a => (a.lineas || []).length);
// Para el entrenador: tus partidas de Lichess ya analizadas, de la más nueva a la más antigua, sean de tu repertorio o no
export const medidasLichess = (C, bala = false) => candidatas(C, { ...DE_SERIE, bala }).map(p => medir(C, p)).filter(f => f?.jug);
export function resumir(C, sel) {
  const rep = hayRepertorio(C); sel = { ...sel, aps: rep && sel.aps !== 'todas' ? 'rep' : 'todas' };
  const todas = candidatas(C, sel).map(p => medir(C, p)).filter(Boolean);
  const dentro = sel.aps === 'todas' ? todas : todas.filter(f => f.dentro), sin = dentro.filter(f => !f.jug);
  const conD = dentro.filter(f => f.jug), F = sel.n === '50' ? conD.slice(0, 50) : conD;
  return analizar({ sel, conRep: rep, hay: conD.length, fuera: sel.aps === 'todas' ? [] : todas.filter(f => !f.dentro).map(f => f.p),
    sinAnalisis: sin.filter(f => !f.a).map(f => f.p), sinVentaja: sin.filter(f => f.a).map(f => f.p) }, F, conD);
}
// Las cuentas de un grupo de partidas ya medidas (la tabla de datos la usa también con sus filtros)
export function analizar(base, F, conD = F) {
  const S = { ...base, filas: F, tot: resultado(F) };
  if (!F.length) return { ...S, debiles: [], ventajas: [], escapan: [], salidas: [], ordenes: [], aperturas: [], fases: [], piezas: [] };
  const J = F.flatMap(f => f.jug.filter(j => !j.ahogado));
  S.jugadas = J.length;
  S.color = { blancas: resultado(F.filter(f => f.blancas)), negras: resultado(F.filter(f => !f.blancas)) };
  S.ritmos = ['blitz', 'rápida', 'clásica'].map(r => ({ r, ...resultado(F.filter(f => f.p.ritmo === r)) })).filter(x => x.n);
  S.fases = Object.keys(FASES).map(k => ({ k, nombre: FASES[k], ...medidas(J.filter(j => j.fase === k)) })).filter(x => x.n);
  S.piezas = Object.keys(PIEZAS).map(k => ({ k, nombre: PIEZAS[k], ...medidas(J.filter(j => j.pieza === k)), medio: medidas(J.filter(j => j.pieza === k && j.fase === 'medio')), final: medidas(J.filter(j => j.pieza === k && j.fase === 'final')) }))
    .filter(x => x.n).sort((a, b) => b.caida - a.caida);
  // Repertorio
  const aps = new Map();
  for (const f of F) if (f.rep.apertura) { const x = aps.get(f.rep.apertura.id) || { a: f.rep.apertura, l: [] }; x.l.push(f); aps.set(x.a.id, x); }
  S.aperturas = [...aps.values()].map(x => ({ a: x.a, l: x.l, ...resultado(x.l), aguanta: media(x.l.map(f => f.aguanta).filter(v => v != null)) })).sort((a, b) => b.n - a.n);
  S.aguanta = media(F.map(f => f.aguanta).filter(v => v != null));
  S.quien = { yo: 0, rival: 0, orden: 0 }; for (const f of F) if (f.salida) S.quien[f.salida.quien]++;
  // Iguales, juntas: las salidas de verdad y, aparte, las que son solo otro orden de jugadas
  const juntas = l => { const m = new Map();
    for (const f of l) { const x = m.get(f.salida.clave) || { ...f.salida, f, l: [] }; x.l.push(f); m.set(f.salida.clave, x); }
    return [...m.values()].map(x => ({ ...x, ...resultado(x.l) })).sort((a, b) => b.n - a.n || a.pct - b.pct); };
  S.salidas = juntas(F.filter(f => f.salida && f.salida.quien !== 'orden'));
  S.ordenes = juntas(F.filter(f => f.salida?.quien === 'orden'));
  // Rematar ventajas
  S.ventajas = F.filter(f => f.max >= GANANDO); S.escapan = S.ventajas.filter(f => f.pt < 1);
  // Reloj
  const cr = F.filter(f => f.fin != null), ng = cr.filter(f => f.pt < 1), gr = J.filter(j => j.t === 'b' && j.rel != null);
  S.reloj = { n: cr.length, noGanadas: ng, sobra: ng.filter(f => f.fin > 60), graves: gr.length, apurado: gr.filter(j => j.rel < 30).length,
    deprisa: gr.filter(j => j.seg != null && j.seg <= 5 && j.rel > 60).length, porFase: Object.keys(FASES).map(k => ({ k, seg: media(J.filter(j => j.fase === k && j.seg != null).map(j => j.seg)) })).filter(x => x.seg != null) };
  // En una línea: damas y fuerza del rival
  S.damas = { con: resultado(F.filter(f => f.damas != null)), sin: resultado(F.filter(f => f.damas == null)),
    ganando: resultado(F.filter(f => f.damas != null && f.evs[f.damas] >= 300)), igual: resultado(F.filter(f => f.damas != null && Math.abs(f.evs[f.damas]) < 300)), perdiendo: resultado(F.filter(f => f.damas != null && f.evs[f.damas] <= -300)) };
  const dif = f => (f.p.elo_rival && f.p.elo_propio ? f.p.elo_rival - f.p.elo_propio : null);
  S.rival = { flojos: resultado(F.filter(f => dif(f) !== null && dif(f) <= -50)), iguales: resultado(F.filter(f => dif(f) !== null && Math.abs(dif(f)) < 50)), fuertes: resultado(F.filter(f => dif(f) !== null && dif(f) >= 50)) };
  // El porqué que tú has puesto a tus errores (opcional)
  const pq = {}; for (const f of F) for (const v of Object.values(f.a.porque || {})) if (PORQUE[v]) pq[v] = (pq[v] || 0) + 1;
  S.porques = Object.entries(pq).map(([k, n]) => ({ k, n, nombre: PORQUE[k] })).sort((a, b) => b.n - a.n);
  // Mejora: tus 25 últimas contra las 25 de antes (siempre con todas las que hay de ese ritmo)
  const tanda = l => ({ ...resultado(l), graves: l.reduce((s, f) => s + f.jug.filter(j => j.t === 'b').length, 0) / Math.max(1, l.reduce((s, f) => s + f.jug.length, 0)) * 10 });
  S.mejora = conD.length >= TANDA * 2 ? { ahora: tanda(conD.slice(0, TANDA)), antes: tanda(conD.slice(TANDA, TANDA * 2)) } : { faltan: TANDA * 2 - conD.length };
  S.debiles = puntosDebiles(S);
  return S;
}
export const PORQUE = { vista: 'No lo vi', prisa: 'Con prisas', plan: 'No sabía el plan', calculo: 'Calculé mal', confianza: 'Me confié' };

// ---------------------------------------------------------------------
//  TUS PUNTOS DÉBILES, del que más pesa al que menos (como mucho 5). «entrenar» dice qué abrir.
// ---------------------------------------------------------------------
// «corto»: título y una línea, para la tarjeta de Inicio; la explicación completa se queda en Mi progreso
const LA_PIEZA = { P: 'el peón', N: 'el caballo', B: 'el alfil', R: 'la torre', Q: 'la dama' };
const conEl = n => `${/^apertura/i.test(n) ? 'la' : 'el'} ${n.toLowerCase()}`;
function puntosDebiles(S) {
  if (S.filas.length < MIN_CONSEJO) return [];
  const r = [], una = x => Math.max(2, Math.round(100 / x));
  const sueltas = S.escapan.filter(f => f.suelta);
  if (S.ventajas.length >= 4 && S.escapan.length >= 2) {
    const t = S.escapan.length / S.ventajas.length;
    if (t >= 0.25) r.push({ k: 'escapan', tema: 'rematar', peso: 10 + t * 100, titulo: `Consigues ventaja, pero ${S.escapan.length} de ${S.ventajas.length} se escapan`,
      corto: { titulo: 'Se te escapa la ventaja', frase: `${S.escapan.length} de ${S.ventajas.length} partidas.${sueltas.length ? ' Remata una contra Stockfish.' : ''}` },
      frase: 'Ibas ganando de forma clara y no acabaste ganando. Remata una de esas posiciones contra Stockfish.', entrenar: sueltas.length ? { tipo: 'rematar', l: sueltas } : null });
  }
  const yo = S.salidas.find(x => x.quien === 'yo' && x.n >= 2 && x.pct <= 60);
  if (yo) r.push({ k: 'salida', tema: 'repertorio', peso: 24 + 8 * Math.min(6, yo.n) - yo.pct / 5, salida: yo, entrenar: { tipo: 'linea', s: yo } });
  const el = S.salidas.find(x => x.quien === 'rival' && x.n >= 2 && x.pct <= 60);
  if (el) r.push({ k: 'sorpresa', tema: 'repertorio', peso: 18 + 6 * Math.min(6, el.n) - el.pct / 5, salida: el, entrenar: { tipo: 'preparar', s: el } });
  const fase = S.fases.filter(x => x.n >= 60 && x.graves >= 3).sort((a, b) => b.pct - a.pct)[0];
  if (fase) r.push({ k: 'fase', tema: 'fases', peso: fase.pct * 3, titulo: `Tu fase más floja: ${fase.nombre.toLowerCase()}`, frase: `Una de cada ${una(fase.pct)} jugadas tuyas ahí es un error grave.`, corto: { titulo: `Tu fase más floja: ${conEl(fase.nombre)}`, frase: `1 de cada ${una(fase.pct)} jugadas, error grave` }, fase, entrenar: { tipo: 'errores', solo: 'fase:' + fase.k } });
  const pz = S.piezas.find(x => x.k !== 'K' && x.n >= 40 && x.graves >= 2);
  if (pz) r.push({ k: 'pieza', tema: 'piezas', peso: pz.caida * 6, titulo: `La pieza que más se te resiste: ${pz.nombre.toLowerCase()}`, frase: `Es con la que más pierdes por jugada: una de cada ${una(pz.pct)} es un error grave.`, corto: { titulo: `Tu pieza más floja: ${LA_PIEZA[pz.k] || pz.nombre.toLowerCase()}`, frase: `1 de cada ${una(pz.pct)} jugadas, error grave` }, pieza: pz, entrenar: { tipo: 'errores', solo: 'pieza:' + pz.k } });
  const R = S.reloj;
  if (R.noGanadas.length >= 5 && R.sobra.length / R.noGanadas.length >= 0.5) r.push({ k: 'reloj', tema: 'reloj', peso: 42 * R.sobra.length / R.noGanadas.length, titulo: 'No es falta de tiempo: juegas deprisa',
    frase: `En ${R.sobra.length} de las ${R.noGanadas.length} que no ganaste te sobraba más de un minuto.`, corto: { titulo: 'Juegas demasiado deprisa', frase: `Te sobró tiempo en ${R.sobra.length} de ${R.noGanadas.length} sin ganar` }, entrenar: R.deprisa >= 3 ? { tipo: 'errores', solo: 'deprisa' } : { tipo: 'calculo' } });
  else if (R.graves >= 6 && R.apurado / R.graves >= 0.35) r.push({ k: 'apuros', tema: 'reloj', peso: 60 * R.apurado / R.graves, titulo: 'Los apuros de tiempo te cuestan partidas',
    frase: `${R.apurado} de tus ${R.graves} errores graves llegan con menos de 30 segundos.`, corto: { titulo: 'Te apuras de tiempo', frase: `${R.apurado} de ${R.graves} errores graves, con menos de 30 s` }, entrenar: { tipo: 'errores', solo: 'apurado' } });
  return r.sort((a, b) => b.peso - a.peso).slice(0, 5);
}

// Los errores que entran en «Entrenarlo»: solo = 'fase:medio' | 'pieza:R' | 'deprisa' | 'apurado' | 'forzada' (lo bueno era un jaque o una captura)
export function erroresDe(S, solo) {
  const [que, v] = String(solo || '').split(':'), r = new Set();
  const vale = { fase: j => j.fase === v, pieza: j => j.pieza === v, deprisa: j => j.seg != null && j.seg <= 5 && j.rel > 60, apurado: j => j.rel != null && j.rel < 30, forzada: j => j.t === 'b' && /[x+#]/.test(j.x?.mejor || '') }[que];
  if (vale) for (const f of S.filas) for (const j of f.jug) if ((j.t === 'b' || j.t === 'm') && vale(j)) r.add(`${f.p.id}:${j.ply}`);
  return r;
}
// Las partidas que hay detrás de un dato: 'escapan' | 'sobra' | 'fase:…' | 'pieza:…' | 'ap:id' | 'salida:n' | 'deprisa'
export function partidasDe(S, ver) {
  const [que, ...resto] = String(ver || '').split(':'), v = resto.join(':');
  switch (que) {
    case 'escapan': return S.escapan;
    case 'sobra': return S.reloj?.sobra || [];
    case 'ap': return S.aperturas.find(x => x.a.id === v)?.l || [];
    case 'salida': return S.salidas[+v]?.l || [];
    case 'orden': return S.ordenes[+v]?.l || [];
    case 'fase': return S.filas.filter(f => f.jug.some(j => j.t === 'b' && j.fase === v));
    case 'pieza': return S.filas.filter(f => f.jug.some(j => j.t === 'b' && j.pieza === v));
    case 'deprisa': case 'apurado': { const e = erroresDe(S, que); return S.filas.filter(f => f.jug.some(j => e.has(`${f.p.id}:${j.ply}`))); }
    default: return S.filas;
  }
}

// =====================================================================
//  MdP · tablero.js
//  Tablero de Lichess (chessground) + reglas (chess.js) + PGN propio.
//  Un ejemplo se guarda en PGN estándar; las flechas y casillas usan
//  el formato de Lichess dentro de los comentarios: [%cal Gf6d5] [%csl Rd4]
// =====================================================================
import { Chessground } from 'https://cdn.jsdelivr.net/npm/chessground@9.2.1/+esm';
import { Chess } from 'https://cdn.jsdelivr.net/npm/chess.js@1.4.0/+esm';
import { reglas, es960 } from './freestyle.js';
import { sonoro } from './audio.js';
import { conFuentes } from './fuentes.js';
import { sugerirComentario, colorFlecha } from './comentar.js';

export const FEN_INICIAL = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const COLORES = { G: 'green', R: 'red', B: 'blue', Y: 'yellow' };
const LETRA = { green: 'G', red: 'R', blue: 'B', yellow: 'Y' };
// Lo que significa cada color de flecha (tu código al preparar las líneas)
// Tus reglas de colores (Lichess da cuatro colores sin significado fijo; aquí cada uno dice algo)
const COLORES_FLECHA = [['green', 'g', 'sin amenaza'], ['yellow', 'y', 'ataca una pieza defendida'], ['blue', 'b', 'defiende (si es vital)'], ['red', 'r', 'ataca una pieza indefensa']];
const COLORES_CIRCULO = [['g', 'casilla libre'], ['y', 'atacada pero defendida (cambio)'], ['b', 'casilla débil (aún nadie llega)'], ['r', 'ahí te comen, o jaque sin escape']];
const FIGURAS = { K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘' };

let notacion = 'letras';
// Notación al mostrar jugadas: 'letras' (inglesa: Nf3), 'figuras' (♘f3) o 'espanol' (Cf3).
// Internamente todo se guarda en notación inglesa (SAN), como Lichess.
const ESPANOL = { K: 'R', Q: 'D', R: 'T', B: 'A', N: 'C' };
export function usarNotacion(modo) { notacion = ['figuras', 'espanol'].includes(modo) ? modo : 'letras'; }
export function verSan(san) {
  if (notacion === 'figuras') return san.replace(/[KQRBN]/g, l => FIGURAS[l]);
  if (notacion === 'espanol') return san.replace(/[KQRBN]/g, l => ESPANOL[l]);
  return san;
}
// La letra de cada pieza al escribir, según tu notación (con figuras se teclea la inglesa)
export const letraPieza = p => (notacion === 'espanol' ? ESPANOL[p] : p);
// Una jugada tecleada, en tu notación y sin ser quisquillosos: valen sin «x», sin «+» y con la pieza en
// minúscula. → { uci, san, promo } · { error: 'imposible' | 'ambigua' | 'peon' | 'nada', opciones: [san] }
export function leerEscrita(fen, txt) {
  const c = reglas(fen), legales = c.moves({ verbose: true }), t = txt.replace(/[\s.…]/g, '').replace(/0/g, 'O');
  const enr = t.match(/^o-?o(-?o)?[+#]?$/i);
  const da = m => ({ uci: m.from + m.to + (m.promotion || ''), san: m.san });
  if (enr) { const m = legales.find(x => x.san.replace(/[+#]/, '') === (enr[1] ? 'O-O-O' : 'O-O')); return m ? da(m) : { error: 'imposible' }; }
  const limpio = t.replace(/[x:+#=-]/g, ''), letras = ['K', 'Q', 'R', 'B', 'N'];
  const pieza = l => letras.find(p => letraPieza(p) === l.toUpperCase());
  const probar = u => {
    const m = u.match(/^([A-Z])?([a-h])?([1-8])?([a-h])([1-8])([A-Za-z])?$/); if (!m || (m[1] && !pieza(m[1])) || (m[6] && !pieza(m[6]))) return null;
    const tipo = m[1] ? pieza(m[1]).toLowerCase() : 'p', pr = m[6] && pieza(m[6]).toLowerCase();
    return legales.filter(x => x.piece === tipo && x.to === m[4] + m[5] && (!m[2] || x.from[0] === m[2]) && (!m[3] || x.from[1] === m[3]) && (!pr || x.promotion === pr))
      .map(x => Object.assign(x, { sinColumna: tipo === 'p' && x.from[0] !== x.to[0] && !m[2] }));
  };
  let l = probar(limpio);
  if (!l?.length && /^[a-z]/.test(limpio) && pieza(limpio[0])) l = probar(limpio[0].toUpperCase() + limpio.slice(1)) || l;
  if (!l) return { error: 'nada' };
  if (!l.length) return { error: 'imposible' };
  const rectas = l.filter(x => !x.sinColumna);
  if (!rectas.length) return { error: 'peon', opciones: l.map(x => x.san) };
  if (new Set(rectas.map(x => x.from)).size > 1) return { error: 'ambigua', opciones: rectas.map(x => x.san) };
  return rectas.length > 1 ? { uci: rectas[0].from + rectas[0].to, san: rectas[0].san, promo: true, color: rectas[0].color } : da(rectas[0]);
}
// Una jugada escrita en notación española (Cf3, Axb5, Tfe1, Dd2, R-e2, e8=D) a inglesa
const DE_ESPANOL = { R: 'K', D: 'Q', T: 'R', A: 'B', C: 'N' };
const deEspanol = san => san.replace(/^[RDTAC]/, l => DE_ESPANOL[l]).replace(/=([DTAC])/, (_, l) => '=' + DE_ESPANOL[l]);

// ---------------------------------------------------------------------
//  Modelo de un ejemplo
//  { fen0, comentario0, formas0:[], jugadas:[{san, uci, fen, comentario, formas:[]}] }
//  formas: [{orig:'f6', dest:'d5', brush:'green'}]  (sin dest = círculo)
// ---------------------------------------------------------------------
export function ejemploVacio(fen = FEN_INICIAL) {
  return { fen0: fen, comentario0: '', formas0: [], jugadas: [] };
}

function textoFormas(formas) {
  const cal = formas.filter(f => f.dest).map(f => LETRA[f.brush] + f.orig + f.dest);
  const csl = formas.filter(f => !f.dest).map(f => LETRA[f.brush] + f.orig);
  let t = '';
  if (cal.length) t += `[%cal ${cal.join(',')}] `;
  if (csl.length) t += `[%csl ${csl.join(',')}] `;
  return t;
}

function leerFormas(texto) {
  const formas = [];
  texto = texto.replace(/\[%(cal|csl)\s+([^\]]*)\]/g, (_, tipo, lista) => {
    lista.split(',').map(s => s.trim()).filter(Boolean).forEach(s => {
      const brush = COLORES[s[0]] || 'green';
      if (tipo === 'cal' && s.length >= 5) formas.push({ orig: s.slice(1, 3), dest: s.slice(3, 5), brush });
      if (tipo === 'csl' && s.length >= 3) formas.push({ orig: s.slice(1, 3), brush });
    });
    return '';
  });
  return { formas, texto: texto.replace(/\s+/g, ' ').trim() };
}

function comentarioPgn(texto, formas) {
  const t = (textoFormas(formas) + (texto || '').replace(/[{}]/g, '')).trim();
  return t ? ` { ${t} }` : '';
}

// «Otras jugadas buenas» de un ejercicio: cada una es una variante del PGN en lugar de su jugada,
// con «!» en su primera jugada (así se distingue de cualquier otra variante, que se ignora).
// En el ejemplo: ej.jugadas[k].alt = [[jugadas de la variante], …]
function secuenciaPgn(jugadas, turno, num, buena) {
  let txt = '';
  jugadas.forEach((j, i) => {
    if (turno === 'w') txt += ` ${num}.`;
    else if (i === 0 || jugadas[i - 1].comentario || jugadas[i - 1].formas?.length) txt += ` ${num}...`;
    txt += ` ${j.san}${buena && i === 0 ? '!' : ''}` + comentarioPgn(j.comentario, j.formas || []);
    if (turno === 'b') num++;
    turno = turno === 'w' ? 'b' : 'w';
  });
  return txt;
}
export function aPgn(ej) {
  let pgn = '';
  if (ej.fen0 !== FEN_INICIAL) pgn += `[SetUp "1"]\n[FEN "${ej.fen0}"]\n\n`;
  const partes = ej.fen0.split(' ');
  let turno = partes[1] || 'w';
  let num = parseInt(partes[5] || '1', 10) || 1;
  let cuerpo = comentarioPgn(ej.comentario0, ej.formas0).trim();
  ej.jugadas.forEach((j, i) => {
    const previa = ej.jugadas[i - 1];
    if (turno === 'w') cuerpo += ` ${num}.`;
    else if (i === 0 || previa.comentario || previa.formas.length || previa.alt?.length) cuerpo += ` ${num}...`;
    cuerpo += ` ${j.san}` + comentarioPgn(j.comentario, j.formas);
    for (const v of j.alt || []) if (v.length) cuerpo += ` (${secuenciaPgn(v, turno, num, true).trim()})`;
    if (turno === 'b') num++;
    turno = turno === 'w' ? 'b' : 'w';
  });
  return (pgn + cuerpo.trim() + ' *').trim();
}

export function dePgn(pgn) {
  pgn = pgn || '';
  const fenTag = pgn.match(/\[FEN\s+"([^"]+)"\]/);
  const ej = ejemploVacio(fenTag ? fenTag[1] : FEN_INICIAL);
  const cuerpo = pgn.replace(/\[[A-Za-z]+\s+"[^"]*"\]/g, ' ');
  const chess = reglas(ej.fen0);
  let i = 0, nivel = 0;
  let vari = null;   // variante que se está leyendo (primer nivel): { k, chess, jugadas, buena }
  while (i < cuerpo.length) {
    const c = cuerpo[i];
    if (c === '{') {
      const fin = cuerpo.indexOf('}', i);
      const bruto = cuerpo.slice(i + 1, fin < 0 ? cuerpo.length : fin);
      i = fin < 0 ? cuerpo.length : fin + 1;
      if (nivel === 1 && vari?.jugadas.length) {
        const { formas, texto } = leerFormas(bruto), d = vari.jugadas[vari.jugadas.length - 1];
        d.comentario = [d.comentario, texto].filter(Boolean).join(' '); d.formas.push(...formas);
      }
      if (nivel > 0) continue;
      const { formas, texto } = leerFormas(bruto);
      const destino = ej.jugadas.length ? ej.jugadas[ej.jugadas.length - 1] : null;
      if (destino) { destino.comentario = [destino.comentario, texto].filter(Boolean).join(' '); destino.formas.push(...formas); }
      else { ej.comentario0 = [ej.comentario0, texto].filter(Boolean).join(' '); ej.formas0.push(...formas); }
      continue;
    }
    if (c === '(') {
      nivel++; i++;
      if (nivel === 1 && ej.jugadas.length) {
        const k = ej.jugadas.length - 1;
        vari = { k, chess: reglas(k ? ej.jugadas[k - 1].fen : ej.fen0), jugadas: [], buena: false, rota: false };
      }
      continue;
    }
    if (c === ')') {
      if (nivel === 1 && vari) {
        if (vari.buena && vari.jugadas.length && !vari.rota) (ej.jugadas[vari.k].alt ||= []).push(vari.jugadas);
        vari = null;
      }
      nivel = Math.max(0, nivel - 1); i++; continue;
    }
    if (/\s/.test(c)) { i++; continue; }
    let fin = i;
    while (fin < cuerpo.length && !/[\s{}()]/.test(cuerpo[fin])) fin++;
    const tok = cuerpo.slice(i, fin);
    i = fin;
    if (nivel === 1 && vari && !vari.rota) {
      const lv = tok.replace(/^\d+\.+/, '');
      if (/^\$(1|3)$/.test(lv) && vari.jugadas.length === 1) { vari.buena = true; continue; }
      const sinSigno = lv.replace(/[!?]+$/, '');
      if (!sinSigno || /^\$\d+$/.test(sinSigno) || /^(1-0|0-1|1\/2-1\/2|\*)$/.test(sinSigno)) continue;
      let mv = null;
      try { mv = vari.chess.move(sinSigno); } catch (e) { try { mv = vari.chess.move(deEspanol(sinSigno)); } catch (e2) { mv = null; } }
      if (!mv) { vari.rota = true; continue; }
      if (!vari.jugadas.length && /^[^!?]*!!?$/.test(lv)) vari.buena = true;
      vari.jugadas.push({ san: mv.san, uci: mv.from + mv.to + (mv.promotion || ''), fen: vari.chess.fen(), comentario: '', formas: [] });
      continue;
    }
    if (nivel > 0) continue;
    const limpio = tok.replace(/^\d+\.+/, '').replace(/[!?]+$/, '');
    if (!limpio || /^\$\d+$/.test(limpio) || /^(1-0|0-1|1\/2-1\/2|\*)$/.test(limpio)) continue;
    let m = null;
    try { m = chess.move(limpio); } catch (e) {
      try { m = chess.move(deEspanol(limpio)); } catch (e2) { m = null; }   // ¿notación española?
    }
    if (!m) break;
    ej.jugadas.push({ san: m.san, uci: m.from + m.to + (m.promotion || ''), fen: chess.fen(), comentario: '', formas: [] });
  }
  return ej;
}

// ---------------------------------------------------------------------
//  Utilidades de posición
// ---------------------------------------------------------------------
function destinos(chess) {
  const d = new Map();
  for (const m of chess.moves({ verbose: true })) {
    if (!d.has(m.from)) d.set(m.from, []);
    d.get(m.from).push(m.to);
  }
  return d;
}
const colorDe = fen => (fen.split(' ')[1] === 'b' ? 'black' : 'white');
export const fenDe = (ej, ply) => (ply === 0 ? ej.fen0 : ej.jugadas[ply - 1].fen);
// Material, como en Lichess: piezas capturadas por cada bando y la ventaja (+1, +3…). Sale de las piezas que
// quedan en el tablero, así que vale también para Freestyle y para las coronaciones.
const VALOR = { p: 1, n: 3, b: 3, r: 5, q: 9 };
// Siluetas de las mismas piezas del tablero (cburnett), recortadas a su ancho: nítidas a cualquier tamaño y del color del texto
const SILUETA = {
  p: [10, 25, '<path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z"/>'],
  n: [5, 34.5, '<path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21"/><path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3"/><circle class="h" cx="14.6" cy="15.6" r="1.4"/>'],
  b: [5, 35, '<path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><circle cx="22.5" cy="8" r="2.5"/><path class="l" d="M22.5 15.5v7M19 18.6h7"/>'],
  r: [8, 29, '<path d="M9 39h27v-3H9v3zm3.5-7l1.5-2.5h17l1.5 2.5h-20zm-.5 4v-4h21v4H12zM14 29.5v-13h17v13H14zM14 16.5L11 14h23l-3 2.5H14zM11 14V9h4v2h5V9h5v2h5V9h4v5H11z"/>'],
  q: [3, 39, '<circle cx="6" cy="12" r="2"/><circle cx="14" cy="9" r="2"/><circle cx="22.5" cy="8" r="2"/><circle cx="31" cy="9" r="2"/><circle cx="39" cy="12" r="2"/><path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"/>'],
};
const NOMBRE_PIEZA = { p: ['peón', 'peones'], n: ['caballo', 'caballos'], b: ['alfil', 'alfiles'], r: ['torre', 'torres'], q: ['dama', 'damas'] };
const silueta = k => { const [x, w, d] = SILUETA[k]; return `<svg class="mp" viewBox="${x} 4.5 ${w} 36.5" style="--w:${(w / 36.5).toFixed(3)}" aria-hidden="true">${d}</svg>`; };
export function material(fen) {
  const cuenta = { w: { p: 0, n: 0, b: 0, r: 0, q: 0 }, b: { p: 0, n: 0, b: 0, r: 0, q: 0 } };
  for (const ch of String(fen || '').split(' ')[0]) { const k = ch.toLowerCase(); if (VALOR[k]) cuenta[ch === k ? 'b' : 'w'][k]++; }
  const html = (yo, otro) => {   // lo que «yo» ha capturado de más (las piezas del otro que faltan frente a las mías)
    let grupos = '', pts = 0; const dice = [];
    for (const k of ['q', 'r', 'b', 'n', 'p']) {
      const d = cuenta[yo][k] - cuenta[otro][k]; pts += d * VALOR[k];
      if (d > 0) { grupos += `<span class="mg">${silueta(k).repeat(d)}</span>`; dice.push(`${d} ${NOMBRE_PIEZA[k][d > 1 ? 1 : 0]}`); }
    }
    if (pts > 0) dice.push(`ventaja de ${pts}`);
    return grupos || pts > 0 ? `<span class="mat" role="img" aria-label="De más: ${dice.join(', ')}" title="De más: ${dice.join(', ')}">${grupos}${pts > 0 ? `<b>+${pts}</b>` : ''}</span>` : '';
  };
  return { w: html('w', 'b'), b: html('b', 'w') };
}
// La barra de evaluación, como en Lichess: vertical y fina, a la derecha del tablero y de su mismo alto. Tiene su
// hueco siempre reservado: el tablero no cambia de tamaño al ponerla o quitarla. Es la única de la app.
export function barraVertical(caja) {
  caja.classList.add('con-vbar');
  caja.insertAdjacentHTML('afterbegin', '<div class="jg-vbar" role="img" aria-label="Evaluación de Stockfish"><i></i></div>');
  const b = caja.querySelector('.jg-vbar');
  // Pegada al tablero, y lo sigue si cambia de tamaño o de sitio (girar el móvil, un aviso que aparece…)
  let t = null;
  // (6.42.0) Al terminar un juego, dos: a la izquierda, cómo estabas al empezar (quieta); a la derecha, la de siempre
  let ini = null, pie = null, al = {};
  const sitio = (x, izq) => { x.style.left = `${izq}px`; x.style.top = `${t.offsetTop}px`; x.style.height = `${t.offsetHeight}px`; };
  const pegar = () => { sitio(b, t.offsetLeft + t.offsetWidth + 4); if (ini) { sitio(ini, t.offsetLeft - 14); const an = `${t.offsetWidth + 32}px`; if (pie.style.width !== an) requestAnimationFrame(() => { if (pie) pie.style.width = an; }); } };
  const pinta = (x, blancas, abajo) => { x.classList.toggle('mirando', blancas == null); x.classList.toggle('negras', abajo !== 'white'); x.firstElementChild.style.height = `${blancas ?? 50}%`; };
  const ojo = new ResizeObserver(() => { if (t?.isConnected) pegar(); });
  return {
    colocar: () => { if (t) return; t = caja.querySelector('.tablero'); if (t) { ojo.observe(t); ojo.observe(caja); } },
    ver: si => b.classList.toggle('on', !!si),
    // blancas: su probabilidad de ganar (0–100), o null mientras Stockfish la mira; abajo, el color que tienes tú abajo
    poner: (blancas, abajo = 'white') => pinta(b, blancas, abajo),
    // doble({ blancas, abajo, alInicio, alFinal }) las pone; doble(null), las quita. rotulo: lo que dice la de la derecha
    doble: x => {
      if (!x) { if (ini) { ini.remove(); pie.remove(); ini = pie = null; caja.classList.remove('dos'); window.dispatchEvent(new Event('resize')); } return; }
      al = x; if (!ini) {
        caja.classList.add('dos'); caja.insertAdjacentHTML('afterbegin', '<div class="jg-vbar ini on" role="img" aria-label="Cómo estabas al empezar"><i></i></div>'); ini = caja.firstElementChild;
        caja.insertAdjacentHTML('afterend', '<div class="vb-pie"><button type="button">Inicio</button><button type="button">Final</button></div>'); pie = caja.nextElementSibling;
        for (const e of [ini, pie.firstElementChild]) e.addEventListener('click', () => al.alInicio?.()); for (const e of [b, pie.lastElementChild]) e.addEventListener('click', () => al.alFinal?.());
        window.dispatchEvent(new Event('resize')); if (t) pegar();
      }
      pinta(ini, x.blancas, x.abajo);
    },
    rotulo: tx => { if (pie) { pie.lastElementChild.textContent = tx; pie.lastElementChild.classList.toggle('aqui', tx === 'Final'); } },
  };
}
const formasDe = (ej, ply) => (ply === 0 ? ej.formas0 : ej.jugadas[ply - 1].formas);

// Como en Lichess, el tablero cabe entero en la pantalla: en el móvil manda el ancho y en
// el ordenador la altura. «ajuste.abajo()» dice cuánto ocupa lo que va justo debajo
// (flechas, botones). Lo de arriba cuenta como mucho 240 px: en una lista de ejemplos,
// cada tablero cabe cuando llegas a él.
// (6.31.1) Si es el único tablero de la pantalla, cuenta lo que de verdad tiene encima: sale entero nada más abrir.
// Con el móvil girado no hay alto para la cabecera: la página se coloca sola con el tablero a la vista.
// Pantalla ancha y apaisada (portátil, iPad o móvil en horizontal): tablero a la izquierda y, a la
// derecha, una columna con las jugadas, como en Lichess. En vertical, todo en una columna.
export const PANTALLA_ANCHA = '(orientation: landscape) and (min-width: 640px)';
export const ANCHO_LATERAL = 620;    // ancho mínimo de la caja para poner la columna al lado
const COLUMNA = 300;                 // lo que se reserva para la columna (con el hueco)
export const conColumna = caja => matchMedia(PANTALLA_ANCHA).matches && caja.clientWidth >= (window.innerHeight < 480 ? 520 : ANCHO_LATERAL);
const cabFina = () => { const c = document.querySelector('.cab'); return !c?.offsetHeight ? 0 : c.classList.contains('compacta') ? c.offsetHeight : c.offsetHeight - 14; };   // la cabecera, ya encogida
// (6.42.1) Con el tablero al lado, la cabecera entera y el título se quedan fijos: el tablero se para justo debajo
function fijarArriba(tarj, caja) {
  const cab = document.querySelector('.cab'), fija = cab?.offsetHeight && getComputedStyle(cab).position === 'sticky', raiz = document.documentElement; let y = fija ? cab.offsetHeight : 0;
  const sitio = e => Math.round(e.getBoundingClientRect().top + window.scrollY + e.clientTop + (parseFloat(getComputedStyle(e).paddingTop) || 0)), tit = [...document.querySelectorAll('#vista :is(.sr-cab, .rep-cab, .cab-vista)')].find(t => t.offsetHeight && getComputedStyle(t).position === 'sticky');
  // Cada cosa se queda justo donde está al abrir: no se mueve ni un punto
  if (tit) { raiz.style.setProperty('--cab', `${sitio(tit.parentElement)}px`); y = sitio(tarj); } else y = Math.min(y + 8, sitio(tarj));
  caja.style.setProperty('--arriba', `${Math.max(8, y)}px`);
}
function encajarAlto(el, ajuste) {
  let pend = 0, bajar = null, primera = true, eraLateral = false;
  const hacer = () => {
    cancelAnimationFrame(pend);
    pend = requestAnimationFrame(() => {
      if (!el.isConnected || !el.parentElement) return;
      const alto = window.visualViewport ? window.visualViewport.height : window.innerHeight;
      const barra = document.body.classList.contains('enfoque') ? 0 : (document.querySelector('.barra')?.offsetHeight || 0);
      const y0 = el.getBoundingClientRect().top + window.scrollY, tarj = el.closest('.visor-caja, .rep-tarjeta, .jg-tarjeta, .an-tarjeta') || el;
      const unico = document.querySelectorAll('#vista .tablero').length === 1, bajo = unico && alto < 480 && innerWidth > innerHeight, solo = bajo || (unico && y0 < alto * .8);
      const borde = y0 - tarj.getBoundingClientRect().top - window.scrollY;   // lo que hay dentro de la tarjeta, encima del tablero
      const lateral = !!ajuste.caja && conColumna(ajuste.caja);
      const arriba = bajo ? Math.min(borde, 48) + 6 : Math.min(y0, solo ? Infinity : 240, (!lateral && ajuste.arriba?.()) || Infinity);
      const ancho = lateral ? ajuste.caja.clientWidth - COLUMNA : Math.min(el.parentElement.clientWidth, +(getComputedStyle(el).maxWidth.match(/^([\d.]+)px$/) || [])[1] || Infinity);
      const fx = ajuste.flex?.();
      let lado;
      if (fx && !lateral) {
        // Caja de texto justo encima (el porqué de cada jugada): alto fijo mientras miras, para que
        // el tablero no suba ni baje. Manda el tablero entero en pantalla; la caja se queda con lo
        // que sobre (2 líneas en el móvil, hasta 4 en pantallas anchas) y, si el texto es largo, se desliza dentro.
        // Si lo de arriba (títulos) no deja sitio para el tablero a lo ancho, la página baja sola
        // hasta dejar la caja justo bajo la cabecera (solo al entrar: luego no se mueve).
        const y = r => r.getBoundingClientRect().top + window.scrollY;
        const hueco = y(el) - (y(fx) + fx.offsetHeight);
        const cab = document.body.classList.contains('enfoque') ? 0 : (document.querySelector('.cab')?.offsetHeight || 0);
        // En el móvil, 2 líneas de texto (lo largo se desliza dentro); en pantallas anchas, hasta 4
        const lh = parseFloat(getComputedStyle(fx).lineHeight) || 19.6, pad = 16;
        const MIN = Math.ceil(2 * lh + pad), MAX = ancho < 560 ? MIN : Math.ceil(4 * lh + pad);
        const libre = desde => alto - desde - hueco - ajuste.abajo() - barra - 12;
        if (bajar == null) bajar = innerWidth >= 700 || libre(y(fx)) - MIN >= ancho - 4 ? 0 : Math.max(0, y(fx) - cab - 8);
        const espacio = libre(y(fx) - bajar);
        const caja = Math.max(MIN, Math.min(MAX, espacio - ancho));
        lado = Math.floor(Math.max(240, Math.min(ancho, espacio - caja)));
        fx.style.height = caja + 'px';
        if (primera && bajar > 0) requestAnimationFrame(() => window.scrollTo({ top: bajar }));
        primera = false;
      } else {
        if (fx) fx.style.height = '';
        // En un móvil bajo (Safari con sus barras), la tarjeta sube hasta la cabecera para que el tablero no encoja
        const abajoY = alto - ajuste.abajo() - barra - 12, sube = solo && !bajo && !lateral && !ajuste.arriba && tarj !== el && (innerWidth < 600 || tarj.classList.contains('rep-tarjeta')) && abajoY - arriba < ancho * .88 ? Math.max(0, y0 - borde - cabFina() - 8) : 0;
        // Dos veces: al bajar, la cabecera se encoge y mueve la página
        if (sube && primera) requestAnimationFrame(() => { if (window.scrollY > 5) return; window.scrollTo({ top: sube });
          setTimeout(() => { const d = tarj.getBoundingClientRect().top - cabFina() - 8; if (tarj.isConnected && Math.abs(d) < 60) window.scrollBy({ top: d }); }, 120); });
        const espacio = alto - (arriba - sube) - (lateral ? (ajuste.abajoLateral?.() || 0) : ajuste.abajo()) - barra - (lateral && !bajo ? 30 : 12);   // (6.43.0) al lado de la columna, con aire: la página no se mueve
        // Con poco sitio, antes que encoger mucho el tablero, los botones de avanzar quedan justo debajo
        const justo = solo && !lateral && ajuste.abajoMin ? Math.min(ancho * .85, alto - (arriba - sube) - ajuste.abajoMin() - barra - 8) : 0;
        lado = Math.floor(Math.max(solo ? 180 : ajuste.arriba ? 220 : 260, Math.min(ancho, Math.max(espacio, justo))));
        if (bajo && primera) requestAnimationFrame(() => { const t = el.getBoundingClientRect().top - Math.min(borde, 48) - 6; if (window.scrollY < 5 && t > 0) window.scrollTo({ top: t }); });
        primera = false;
      }
      el.style.width = lado + 'px'; if (lateral) fijarArriba(tarj, ajuste.caja || document.documentElement);   // (6.42.0) para que el tablero te acompañe al bajar
      ajuste.alAjustar?.(lado, lateral);
      if (lateral !== eraLateral) { eraLateral = lateral; hacer(); }   // al girar, la columna cambia de sitio: se mide otra vez
    });
  };
  hacer();
  window.addEventListener('resize', hacer);
  window.visualViewport?.addEventListener('resize', hacer);
  return () => { cancelAnimationFrame(pend); window.removeEventListener('resize', hacer); window.visualViewport?.removeEventListener('resize', hacer); };
}

function montar(el, config, ajuste = null) {
  el.innerHTML = '<div class="cg-caja"></div>';
  const quitarAjuste = ajuste ? encajarAlto(el, ajuste) : () => {};
  const api = Chessground(el.firstChild, Object.assign({ coordinates: true, blockTouchScroll: true, animation: { duration: 180 }, trustAllEvents: location.hostname === '127.0.0.1' }, config));   // en local, las pruebas automáticas mueven las piezas
  Object.assign(api.state.drawable.brushes, pincelesSF);
  // Redibujar solo si el tamaño cambia de verdad (en píxeles enteros) y, como
  // mucho, una vez por fotograma. Sin esto, Safari puede entrar en un bucle:
  // redibujar mueve medio píxel, eso avisa de otro cambio, y vuelta a empezar.
  let ancho = Math.round(el.clientWidth), alto = Math.round(el.clientHeight), marco = 0;
  const ro = new ResizeObserver(() => {
    const w = Math.round(el.clientWidth), h = Math.round(el.clientHeight);
    if (w === ancho && h === alto) return;
    ancho = w; alto = h;
    cancelAnimationFrame(marco);
    marco = requestAnimationFrame(() => api.redrawAll());
  });
  ro.observe(el);
  // Medir dónde está el tablero justo al tocarlo: en el móvil la página se recoloca (la barra
  // de arriba se encoge, sale el teclado, aparece un aviso…) sin que el tablero lo sepa, y
  // marcaría la casilla que antes había bajo el dedo
  const medir = () => api.state?.dom?.bounds?.clear?.();
  el.addEventListener('touchstart', medir, { capture: true, passive: true });
  el.addEventListener('mousedown', medir, true);
  return { api, cerrar: () => { quitarAjuste(); cancelAnimationFrame(marco); ro.disconnect(); el.removeEventListener('touchstart', medir, { capture: true }); el.removeEventListener('mousedown', medir, true); api.destroy(); } };
}

export function etiquetaJugada(ej, ply) {
  const fen = fenDe(ej, ply - 1);
  const p = fen.split(' ');
  return (p[1] === 'w' ? `${p[5]}.` : `${p[5]}…`) + ' ' + verSan(ej.jugadas[ply - 1].san);
}

//  marcas (opcional): { pregunta: índice de la jugada pregunta, previas: atenuar las de antes }
// Momento crítico de una partida: [%critico <id del ejemplo>] en el comentario de la jugada
// que deja la posición; la siguiente jugada (la respuesta) lleva el «?»
const RE_CRITICO = /\[%critico\s+([^\]\s]+)\]/;
export const criticosDe = texto => [...String(texto || '').matchAll(/\[%critico\s+([^\]\s]+)\]/g)].map(m => m[1]);   // puede haber varios
// errores: { índice de jugada: 'i' | 'm' | 'b' } (imprecisión, error, error grave), como los colorea Lichess
const SIGNO_ERROR = { i: '?!', m: '?', b: '??' }, NOMBRE_ERROR = { i: 'Imprecisión', m: 'Error', b: 'Error grave' };
// Número de la jugada i de una secuencia que empieza con «turno» en la jugada «num»: «9.», «8…» o nada
const numSec = (i, turno, num) => {
  const n = num + Math.floor((i + (turno === 'b' ? 1 : 0)) / 2);
  return (turno === 'w') === (i % 2 === 0) ? `${n}.` : i === 0 ? `${n}…` : '';
};
export const textoSecuencia = (jugadas, turno, num) => jugadas.map((j, i) => (numSec(i, turno, num) ? numSec(i, turno, num) + ' ' : '') + verSan(j.san)).join(' ');
// La línea que se ve: la principal o, con vari = { k, n }, la de la otra jugada buena
// ej.jugadas[k].alt[n] (las jugadas de antes son las mismas: comentarios y flechas compartidos)
export function lineaDe(ej, vari) {
  const v = vari && ej.jugadas[vari.k]?.alt?.[vari.n];
  return v ? { ...ej, jugadas: [...ej.jugadas.slice(0, vari.k), ...v] } : ej;
}
//  vari (opcional): la otra jugada buena que se está viendo; actual es entonces el ply en esa línea.
//  Como en los estudios de Lichess (6.30.0): dos columnas, blancas y negras, y entre medias, a todo lo ancho,
//  las otras jugadas buenas (entre paréntesis, se pueden tocar) y los comentarios: aquí, sus dos primeras
//  líneas; entero, en su caja al tocarlo.
const comLista = (texto, ply) => {
  const x = String(texto || '').replace(/\[%[^\]]*\]/g, '').replace(/^\s*\[(?:Basado|Síntesis|Recreado)[^\]]*\]/, '').replace(/\s+/g, ' ').trim();
  return x ? `<button type="button" class="lj-com" data-ply="${ply}">${esc(x)}</button>` : '';
};
// Que la jugada actual se vea en la lista, sin mover la página
function centrarEn(lj) {
  const on = lj?.querySelector('.jug.on');
  if (on && lj.scrollHeight > lj.clientHeight) lj.scrollTop = Math.max(0, on.getBoundingClientRect().top - lj.getBoundingClientRect().top + lj.scrollTop - lj.clientHeight / 2 + 14);
}
function listaJugadas(ej, actual, marcas = null, errores = null, vari = null) {
  if (!ej.jugadas.length) return '';
  const p = ej.fen0.split(' ');
  let turno = p[1], num = parseInt(p[5], 10) || 1, html = comLista(ej.comentario0, 0);
  ej.jugadas.forEach((j, i) => {
    if (turno === 'w') html += `<span class="jnum">${num}.</span>`;
    else if (i === 0) html += `<span class="jnum">${num}…</span><span class="jhueco"></span>`;
    const preg = (marcas && marcas.pregunta === i) || (!marcas && i > 0 && RE_CRITICO.test(ej.jugadas[i - 1].comentario || '')) || (!marcas && i === 0 && RE_CRITICO.test(ej.comentario0 || ''));
    const previa = marcas?.previas && i < marcas.pregunta;
    const ev = errores?.[i], rival = ev?.[0] === 'r', grav = rival ? ev.slice(1) : ev;
    html += `<button class="jug${!vari && actual === i + 1 ? ' on' : ''}${preg ? ' preg' : ''}${previa ? ' previa' : ''}${ev ? (rival ? ' ev-r' : ' ev-' + ev) : ''}" data-ply="${i + 1}"${preg ? ` title="${marcas ? 'La pregunta del ejercicio' : 'Momento crítico'}"` : ev ? ` title="${rival ? 'Error de tu rival: tu oportunidad' : NOMBRE_ERROR[grav]} (Lichess)"` : ''}>${preg ? '<i>?</i>' : ''}${verSan(j.san)}${ev ? `<sup>${SIGNO_ERROR[grav]}</sup>` : j.marca ? `<sup>${esc(j.marca)}</sup>` : ''}</button>`;
    // Otras jugadas buenas, como en Lichess: (8… Rxd8 9. Dxb4 Cxb4)
    let hay = false;
    const com = comLista(j.comentario, i + 1);
    if (com) { hay = true; html += com; }
    (j.alt || []).forEach((v, n) => {
      const esta = vari && vari.k === i && vari.n === n;
      if (!v.length && !esta) return;
      hay = true;
      html += `<span class="lj-alt${esta ? ' activa' : ''}" title="También buena">(${v.length ? v.map((x, m) => {
        const nn = numSec(m, turno, num);
        return `${nn ? `<span class="alt-num">${nn}</span>` : ''}<button class="jug alt${esta && actual === i + m + 1 ? ' on' : ''}" data-alt="${i}.${n}" data-ply="${i + m + 1}">${verSan(x.san)}</button>`;
      }).join(' ') : '<span class="alt-num">…</span>'})</span>`;
    });
    if (turno === 'b') num++;
    turno = turno === 'w' ? 'b' : 'w';
    if (hay && turno === 'b' && i + 1 < ej.jugadas.length) html += `<span class="jnum">${num}…</span><span class="jhueco"></span>`;
  });
  return html;
}

// ---------------------------------------------------------------------
//  Teclado (como en Lichess): ← → jugada anterior y siguiente; ↑ ↓ (o Inicio y Fin) al principio y al
//  final. Manda el tablero que tocaste el último; si no, el único de la página, o el que está en el
//  centro de la pantalla (en una ficha con varios). ↑ ↓ solo con un tablero elegido, para no
//  quitarle a la página el desplazamiento.
// ---------------------------------------------------------------------
const navegables = new Set();
let navActivo = null;
function registrarTeclas(contenedor, paso) {
  const r = { contenedor, paso };
  navegables.add(r);
  const marcar = () => { navActivo = r; };
  contenedor.addEventListener('pointerdown', marcar, true);
  return () => { navegables.delete(r); if (navActivo === r) navActivo = null; contenedor.removeEventListener('pointerdown', marcar, true); };
}
if (typeof document !== 'undefined') document.addEventListener('keydown', e => {
  if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const dir = { ArrowLeft: 'ant', ArrowRight: 'sig', ArrowUp: 'ini', ArrowDown: 'fin', Home: 'ini', End: 'fin' }[e.key];
  if (!dir || e.target.closest?.('input, textarea, select, [contenteditable], dialog')) return;
  for (const r of [...navegables]) if (!r.contenedor.isConnected) navegables.delete(r);
  const visibles = [...navegables].filter(r => r.contenedor.offsetParent);
  let r = navActivo && visibles.includes(navActivo) ? navActivo : null;
  const elegido = !!r || visibles.length === 1;
  if (!r) r = visibles.length === 1 ? visibles[0] : visibles.find(x => { const b = x.contenedor.getBoundingClientRect(); return b.top < innerHeight / 2 && b.bottom > innerHeight / 2; });
  if (!r || (!elegido && (e.key === 'ArrowUp' || e.key === 'ArrowDown'))) return;
  e.preventDefault();
  r.paso(dir);
});

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------------------------------------------------------------------
//  VARIANTES: un PGN con variantes ⇄ varias líneas (cada línea, un camino
//  desde el principio). Así se guardan las líneas del repertorio y así se
//  intercambian con Lichess.
// ---------------------------------------------------------------------
// Lee un PGN con variantes y devuelve una línea (ejemplo) por cada rama
export function pgnARamas(pgn) {
  pgn = pgn || '';
  const fenTag = pgn.match(/\[FEN\s+"([^"]+)"\]/);
  const fen0 = fenTag ? fenTag[1] : FEN_INICIAL;
  const cuerpo = pgn.replace(/\[[A-Za-z]+\s+"[^"]*"\]/g, ' ');
  const raiz = { hijos: [], padre: null, comentario: '', formas: [] };
  const pila = [];
  let actual = raiz, ultimo = null, i = 0;
  while (i < cuerpo.length) {
    const c = cuerpo[i];
    if (c === '{') {
      const fin = cuerpo.indexOf('}', i);
      const { formas, texto } = leerFormas(cuerpo.slice(i + 1, fin < 0 ? cuerpo.length : fin));
      i = fin < 0 ? cuerpo.length : fin + 1;
      const destino = ultimo || actual;
      destino.comentario = [destino.comentario, texto].filter(Boolean).join(' ');
      destino.formas.push(...formas);
      continue;
    }
    if (c === '(') { pila.push({ actual, ultimo }); if (ultimo) actual = ultimo.padre; ultimo = null; i++; continue; }   // alternativa a la última jugada
    if (c === ')') { const e = pila.pop(); if (e) ({ actual, ultimo } = e); i++; continue; }
    if (/\s/.test(c)) { i++; continue; }
    let fin = i;
    while (fin < cuerpo.length && !/[\s{}()]/.test(cuerpo[fin])) fin++;
    const bruto = cuerpo.slice(i, fin).replace(/^\d+\.+/, '');
    const limpio = bruto.replace(/[!?]+$/, '');
    i = fin;
    // Las valoraciones del autor (?, ??, !, !!…, o $2, $4…) se guardan en la jugada: sirven para encontrar trampas
    if (/^\$\d+$/.test(bruto)) { if (ultimo && !ultimo.marca) ultimo.marca = NAG[bruto] || ''; continue; }
    if (!limpio || /^(1-0|0-1|1\/2-1\/2|\*)$/.test(limpio)) continue;
    const nodo = { san: limpio, marca: (bruto.match(/[!?]+$/) || [''])[0], hijos: [], padre: actual, comentario: '', formas: [] };
    actual.hijos.push(nodo);
    actual = nodo; ultimo = nodo;
  }
  const caminos = [];
  const recorrer = (n, camino) => { if (!n.hijos.length) { if (camino.length) caminos.push(camino); return; } n.hijos.forEach(h => recorrer(h, [...camino, h])); };
  recorrer(raiz, []);
  return caminos.map(camino => {
    const ej = ejemploVacio(fen0);
    ej.comentario0 = raiz.comentario; ej.formas0 = [...raiz.formas];
    const chess = reglas(fen0);
    for (const n of camino) {
      let m = null;
      try { m = chess.move(n.san); } catch (e) { try { m = chess.move(deEspanol(n.san)); } catch (e2) { m = null; } }
      if (!m) break;
      ej.jugadas.push({ san: m.san, uci: m.from + m.to + (m.promotion || ''), fen: chess.fen(), comentario: n.comentario, formas: [...n.formas], ...(n.marca ? { marca: n.marca } : {}) });
    }
    return ej;
  }).filter(ej => ej.jugadas.length);
}
const NAG = { '$1': '!', '$2': '?', '$3': '!!', '$4': '??', '$5': '!?', '$6': '?!' };

// Junta varias líneas en un PGN con variantes. La primera es la principal.
// lineas: [{ ej, nombre, nota }]; el nombre y la idea de cada línea van al final de su rama.
export function lineasAPgn(lineas, cabeceras = {}) {
  const fen0 = lineas[0]?.ej.fen0 || FEN_INICIAL;
  const raiz = { hijos: [] };
  for (const { ej, nombre, nota } of lineas) {
    let n = raiz;
    for (const j of ej.jugadas) {
      let h = n.hijos.find(x => x.san === j.san);
      if (!h) { h = { san: j.san, comentario: j.comentario || '', formas: j.formas || [], hijos: [], fin: [] }; n.hijos.push(h); }
      else if (!h.comentario && j.comentario) { h.comentario = j.comentario; h.formas = j.formas || []; }
      n = h;
    }
    const etiqueta = [nombre && `«${nombre}»`, nota].filter(Boolean).join(' — ');
    if (etiqueta && n !== raiz) n.fin.push(etiqueta);
  }
  const p = fen0.split(' ');
  const blancasPrimero = (p[1] || 'w') === 'w', num0 = parseInt(p[5] || '1', 10) || 1;
  const esBlanca = ply => (ply % 2 === 0) === blancasPrimero;
  const numero = ply => num0 + Math.floor((ply + (blancasPrimero ? 0 : 1)) / 2);
  const conNota = n => !!(n.comentario || n.fin.length || n.formas.length);
  const jugada = (n, ply, forzar) => (esBlanca(ply) ? ` ${numero(ply)}.` : forzar ? ` ${numero(ply)}...` : '') + ` ${n.san}` + comentarioPgn([n.comentario, ...n.fin].filter(Boolean).join(' '), n.formas);
  const escribir = (n, ply, forzar) => {
    if (!n.hijos.length) return '';
    const [principal, ...otras] = n.hijos;
    let t = jugada(principal, ply, forzar);
    for (const o of otras) t += ` (${(jugada(o, ply, true) + escribir(o, ply + 1, conNota(o))).trim()})`;
    return t + escribir(principal, ply + 1, otras.length > 0 || conNota(principal));
  };
  let cab = Object.entries(cabeceras).filter(([, v]) => v).map(([k, v]) => `[${k} "${String(v).replace(/"/g, "'")}"]`).join('\n');
  if (fen0 !== FEN_INICIAL) cab += `\n[SetUp "1"]\n[FEN "${fen0}"]`;
  return `${cab}\n\n${escribir(raiz, 0, true).trim()} *`;
}

// ---------------------------------------------------------------------
//  VISOR: ver un ejemplo y pasar las jugadas
// ---------------------------------------------------------------------
// El botón de Lichess va al final, lejos de las flechas (con el dedo se pulsaba sin querer).
// Con botonLichess: false, la vista lo pone en su fila de acciones y llama a abrirLichess().
// Botones para recorrer las jugadas. En el móvil, ◀ ▶ grandes (los que más se usan) e inicio y
// final más estrechos en los extremos; la jugada, encima. Iconos propios (no los emojis del sistema).
const ICO_NAV = {
  ini: '<path d="M6 5v14M18 6l-7 6 7 6"/>', ant: '<path d="M15 5l-7 7 7 7"/>',
  sig: '<path d="M9 5l7 7-7 7"/>', fin: '<path d="M18 5v14M6 6l7 6-7 6"/>',
};
const icoNav = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO_NAV[k]}</svg>`;
const navJugadas = (extra = '') => `<div class="nav-jug">
      <button data-ir="ini" class="nav-ext" aria-label="Inicio">${icoNav('ini')}</button>
      <button data-ir="ant" class="nav-paso" aria-label="Anterior">${icoNav('ant')}</button>
      <span class="ply-txt"></span>
      <button data-ir="sig" class="nav-paso" aria-label="Siguiente">${icoNav('sig')}</button>
      <button data-ir="fin" class="nav-ext" aria-label="Final">${icoNav('fin')}</button>${extra}
    </div>`;

export function crearVisor(contenedor, ej, { orientacion = 'white', material: conMaterial = null, ply: plyInicial = 0, alMover = () => {}, pgnLichess = null, idLichess = null, botonLichess = true, alColumna = null, critico = null, errores = null, detalles = null, plegable = false } = {}) {
  // detalles (partida analizada): { índice de jugada: { t, rival, mejor } } para rotular la jugada y
  // dibujar en gris transparente la mejor según Stockfish (solo esa jugada, sin amenazas)
  // En pantalla estrecha: tablero, flechas, comentario y jugadas, uno debajo de otro.
  // En pantalla ancha (CSS + encajarAlto): el tablero a la izquierda y «.v-lado» a la derecha,
  // con las jugadas arriba (se desplazan dentro), el comentario y las flechas abajo.
  contenedor.classList.add('visor-caja');
  // conMaterial (al ver una partida): { w, b } con el nombre de cada jugador (HTML). Como en Lichess, cada uno
  // en su lado del tablero, con lo que ha capturado de más. En los ejercicios no: daría pistas
  const filaMat = quien => `<div class="v-mat" data-mat="${quien}"><span class="v-jug">${conMaterial[quien]}</span><span class="v-cap"></span></div>`;
  const deArriba = orientacion === 'black' ? 'w' : 'b', deAbajo = orientacion === 'black' ? 'b' : 'w';
  contenedor.innerHTML = `<div class="visor-in">
    ${conMaterial ? `<div class="v-izq">${filaMat(deArriba)}<div class="tablero"></div>${filaMat(deAbajo)}</div>` : '<div class="tablero"></div>'}
    <div class="v-lado">
      ${navJugadas()}
      <div class="v-graf" hidden></div>
      <div class="v-motor" hidden></div>
      <div class="comentario-jug"></div>
      <div class="lista-jug"></div>
      <div class="v-extra"></div>
      ${botonLichess ? '<button type="button" class="btn-lichess" data-lichess>Analizar ↗</button>' : ''}
    </div></div>`;
  let ply = Math.max(0, Math.min(plyInicial, ej.jugadas.length));
  let vari = null;   // viendo otra jugada buena ({ k, n }), al tocarla en la lista
  // viendo la línea de Stockfish de un error: { k: índice de la jugada fallada, jug: la línea, volver: ply }
  let motor = null, graf = null;
  // Plegable (tarjetas de ejercicio): recogido, solo el tablero en la pregunta, sin flechas
  // (son la pista); tocar el tablero despliega las jugadas y volver a tocarlo las recoge
  let recogido = plegable;
  contenedor.classList.toggle('recogido', recogido);
  const L = () => (motor ? { ...ej, jugadas: [...ej.jugadas.slice(0, motor.k), ...motor.jug] } : lineaDe(ej, vari));
  const nav = contenedor.querySelector('.nav-jug'), ladoCol = contenedor.querySelector('.v-lado');
  const altoMat = () => [...contenedor.querySelectorAll('.v-mat')].reduce((s, x) => s + x.offsetHeight, 0);
  const { api, cerrar } = montar(contenedor.querySelector('.tablero'), {
    viewOnly: true, orientation: orientacion, fen: ej.fen0,
  }, { caja: contenedor, abajoMin: () => altoMat() / 2, abajo: () => nav.offsetHeight + 14 + altoMat() / 2, abajoLateral: () => altoMat() / 2, alAjustar: (lado, lateral) => {
    if (contenedor.classList.contains('con-columna') !== lateral || !alColumna?.hecho) { contenedor.classList.toggle('con-columna', lateral); if (alColumna) { alColumna(lateral); alColumna.hecho = true; } }
    nav.style.width = lateral ? '' : lado + 'px';
    ladoCol.style.height = lateral ? lado + altoMat() + 'px' : '';
    contenedor.querySelectorAll('.v-mat').forEach(x => { x.style.width = lado + 'px'; });
    requestAnimationFrame(centrarLista);   // con la columna ya montada, la jugada actual a la vista
  } });
  // Que la jugada actual se vea en la lista, sin mover la página
  function centrarLista() { centrarEn(contenedor.querySelector('.lista-jug')); }
  function pintar() {
    const l = L(), fen = fenDe(l, ply);
    const j = ply ? l.jugadas[ply - 1] : null;
    api.set({ fen, lastMove: j ? [j.uci.slice(0, 2), j.uci.slice(2, 4)] : undefined, check: reglas(fen).inCheck() ? colorDe(fen) : false });
    const det = !vari && !motor && ply ? detalles?.[ply - 1] : null;
    let mejor = [];
    if (det?.mejor) { try { const f = fenDe(l, ply - 1), m = reglas(f).move(det.mejor); if (m) mejor = flechasSF(f, [m.from + m.to]); } catch (e) { /* jugada que no cuadra: sin flecha */ } }
    const gravedad = !vari && !motor && ply ? (errores?.[ply - 1] || '').slice(-1) : '';
    const signo = SIGNO_ERROR[gravedad] || j?.marca;
    api.setAutoShapes(recogido ? [] : [...formasDe(l, ply), ...mejor, ...(SIGNO_COLOR[signo] ? [signoEn(j.uci.slice(2, 4), signo)] : [])]);
    const txt = (vari ? 'Otra buena · ' : motor && ply > motor.k ? 'Stockfish · ' : '') + (ply ? etiquetaJugada(l, ply) : (ej.jugadas.length ? 'Posición inicial' : ''));
    // La línea de Stockfish de este error: se ve en el tablero, a tu ritmo, y vuelves a la partida
    const vm = contenedor.querySelector('.v-motor');
    if (motor) {
      vm.innerHTML = `<span class="vm-t">Línea de Stockfish</span><span class="vm-l">${motor.jug.map((x, i) => { const n = motor.k + i + 1;
        return `<button type="button" class="jug${n === ply ? ' on' : ''}" data-mply="${n}">${esc(etiquetaJugada(l, n))}</button>`; }).join(' ')}</span><button type="button" class="btn peq" data-salir-motor>Volver a la partida</button>`;
      vm.hidden = false;
    } else if (det?.linea?.length) {
      vm.innerHTML = `<button type="button" class="btn peq" data-motor>▶ Ver la línea de Stockfish</button>`;
      vm.hidden = false;
    } else { vm.innerHTML = ''; vm.hidden = true; }
    contenedor.querySelector('.ply-txt').innerHTML = det
      ? `<span class="ev-etq ev-${det.rival ? 'r' : det.t}" title="${det.mejor ? esc('Lo mejor (Stockfish): ' + verSan(det.mejor) + ' · la flecha gris') : ''}">${NOMBRE_ERROR[det.t]}${det.rival ? ' del rival' : ''}</span>${esc(txt)}`
      : esc(txt);
    const com = ply ? j.comentario : ej.comentario0;
    const cc = contenedor.querySelector('.comentario-jug');
    const ids = criticosDe(com), texto = conFuentes(com);
    cc.innerHTML = (ids.length ? `<div class="momento-critico"><b><i>?</i> Momento crítico</b>${critico ? ids.map(critico).join('') : ''}</div>` : '') + texto;
    cc.classList.toggle('con-critico', ids.length > 0);
    cc.hidden = !texto && !ids.length;
    const lj = contenedor.querySelector('.lista-jug');
    lj.innerHTML = listaJugadas(ej, motor ? motor.volver : ply, null, errores, vari);
    contenedor.querySelector('.nav-jug').hidden = !ej.jugadas.length;
    centrarLista();
    if (conMaterial) { const m = material(fen); contenedor.querySelectorAll('.v-mat').forEach(x => { x.lastElementChild.innerHTML = m[x.dataset.mat]; }); }
    graf?.ir(motor ? motor.volver : ply);
    alMover(motor ? motor.volver : ply);
  }
  contenedor.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-lichess')) return abrirEnLichess(vari ? L() : ej, ply, { pgn: vari ? null : pgnLichess, id: vari ? null : idLichess, color: orientacion });
    if (b.dataset.ir) return paso(b.dataset.ir);
    if (b.hasAttribute('data-motor')) {
      const d = detalles?.[ply - 1], k = ply - 1, jug = [];
      try { const c = reglas(fenDe(ej, k)); for (const san of d.linea) { const m = c.move(san); jug.push({ san: m.san, uci: m.from + m.to + (m.promotion || ''), fen: c.fen(), comentario: '', formas: [] }); } } catch (e) { /* hasta donde se pueda leer */ }
      if (!jug.length) return;
      motor = { k, jug, volver: ply }; vari = null; ply = k + 1;
      return pintar();
    }
    if (b.hasAttribute('data-salir-motor')) { ply = motor.volver; motor = null; return pintar(); }
    if (b.dataset.mply) { ply = +b.dataset.mply; return pintar(); }
    if (b.dataset.alt) { const [k, n] = b.dataset.alt.split('.').map(Number); vari = { k, n }; ply = +b.dataset.ply; }
    else if (b.dataset.ply) { vari = null; motor = null; ply = +b.dataset.ply; }
    pintar();
  });
  // Botones y teclado; retroceder hasta antes de la otra jugada buena vuelve a la principal
  function paso(dir) {
    if (dir === 'ini') { vari = null; motor = null; ply = 0; }
    if (dir === 'ant') { ply = Math.max(0, ply - 1); if (vari && ply <= vari.k) vari = null; if (motor && ply <= motor.k) { ply = motor.volver; motor = null; } }
    if (dir === 'sig') ply = Math.min(L().jugadas.length, ply + 1);
    if (dir === 'fin') ply = L().jugadas.length;
    pintar();
  }
  const soltarTeclas = registrarTeclas(contenedor, d => { if (!recogido) paso(d); });
  if (plegable) contenedor.querySelector('.tablero').addEventListener('click', () => {
    recogido = !recogido;
    contenedor.classList.toggle('recogido', recogido);
    if (recogido) { vari = null; ply = Math.max(0, Math.min(plyInicial, ej.jugadas.length)); }
    pintar();
    window.dispatchEvent(new Event('resize'));   // el tablero se reajusta a lo que ocupa ahora
  });
  pintar();
  return { cerrar: () => { soltarTeclas(); cerrar(); }, ply: () => (motor ? motor.volver : ply), ir(n) { vari = null; motor = null; ply = Math.max(0, Math.min(n, ej.jugadas.length)); pintar(); },
    marcarErrores(m, d = null) { errores = m; detalles = d; pintar(); },
    // La gráfica de la ventaja (6.30.0): poner(caja, ir) la dibuja y devuelve { ir(ply) }; null la quita
    grafica(poner) {
      const g = contenedor.querySelector('.v-graf'); g.innerHTML = ''; g.hidden = !poner;
      graf = poner ? poner(g, k => { vari = null; motor = null; ply = Math.max(0, Math.min(k, ej.jugadas.length)); pintar(); }) || null : null;
      graf?.ir(motor ? motor.volver : ply); requestAnimationFrame(centrarLista);
    },
    extra: contenedor.querySelector('.v-extra'),
    abrirLichess: () => abrirEnLichess(vari ? L() : ej, ply, { pgn: vari ? null : pgnLichess, id: vari ? null : idLichess, color: orientacion }) };
}

// ---------------------------------------------------------------------
//  LICHESS: analizar con Stockfish lo que estás viendo (solo al pulsar)
//  · Con jugadas: se importa la línea o partida por la vía oficial
//    (POST /api/import) y se abre en la jugada que estás mirando (#ply).
//  · Sin jugadas, sin conexión o si falla: tablero de análisis con el FEN
//    completo (turno, enroques, al paso y contadores).
//  La pestaña se abre en el mismo toque (si no, Safari la bloquea).
// ---------------------------------------------------------------------
export const urlAnalisisFen = fen => 'https://lichess.org/analysis/standard/' + fen.trim().replace(/\s+/g, '_');
export function plyLichess(fen0, ply) {   // Lichess numera las medias jugadas desde el principio de la partida
  const [, turno = 'w', , , , num = '1'] = fen0.split(' ');
  return (Math.max(1, parseInt(num, 10) || 1) - 1) * 2 + (turno === 'b' ? 1 : 0) + ply;
}
// (6.21.0) «Analizar»: Lichess o el Stockfish de la app (sin conexión, solo Stockfish).
// La app pone aquí quién abre el tablero de análisis propio.
let analizador = null;
export const ponerAnalizador = f => { analizador = f; };
function elegirAnalisis(ej, ply, opciones) {
  document.querySelector('.an-elegir')?.remove();
  const sin = !navigator.onLine;
  const caja = document.createElement('div');
  caja.className = 'an-elegir';
  caja.innerHTML = `<div class="an-elegir-in" role="dialog" aria-label="Analizar">
    <b>Analizar esta posición</b>
    ${sin ? '<p>Estás sin conexión. ¿La abres en el Stockfish de la app?</p>' : '<p>¿Dónde la analizas?</p>'}
    <button type="button" class="btn primario" data-a="sf">Stockfish de la app${sin ? '' : ' · sin salir'}</button>
    <button type="button" class="btn" data-a="li"${sin ? ' disabled' : ''}>Lichess ↗${sin ? ' (sin conexión)' : ''}</button>
    <button type="button" class="btn-lichess" data-a="no">Cancelar</button></div>`;
  document.body.appendChild(caja);
  caja.addEventListener('click', e => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (!a && e.target !== caja) return;
    caja.remove();
    if (a === 'sf') analizador(ej, ply, opciones);
    else if (a === 'li') abrirEnLichess(ej, ply, { ...opciones, directo: true });
  });
}
export async function abrirEnLichess(ej, ply = ej.jugadas.length, { pgn = null, id = null, color = 'white', directo = false } = {}) {
  // Freestyle: directo al Stockfish de la app (sabe enrocar en 960 y no hay que salir)
  if (analizador && es960(ej.fen0)) return analizador(ej, ply, { pgn, id, color });
  if (analizador && !directo) return elegirAnalisis(ej, ply, { pgn, id, color });
  const negras = color === 'black' ? '/black' : '';
  const urlFen = urlAnalisisFen(fenDe(ej, ply)) + (negras ? '?color=black' : '');
  if (id) return window.open(`https://lichess.org/${encodeURIComponent(id)}${negras}#${plyLichess(ej.fen0, ply)}`, '_blank', 'noopener');   // ya está en Lichess
  const w = window.open('', '_blank');
  const ir = url => { if (w && !w.closed) w.location.href = url; else window.open(url, '_blank', 'noopener'); };
  if (!ej.jugadas.length || !navigator.onLine) return ir(urlFen);
  try {
    if (w) w.document.title = 'Abriendo Lichess…';
    const r = await fetch('https://lichess.org/api/import', {
      method: 'POST', headers: { Accept: 'application/json' },
      body: new URLSearchParams({ pgn: pgn || aPgn(ej) }),
    });
    if (!r.ok) throw new Error('Lichess: ' + r.status);
    const d = await r.json();
    ir(`${d.url || 'https://lichess.org/' + d.id}${negras}#${plyLichess(ej.fen0, ply)}`);
  } catch (err) {
    console.warn('Lichess import', err);
    ir(urlFen);
  }
}

// ---------------------------------------------------------------------
//  EDITOR: tres modos — Jugar, Dibujar y Posición
// ---------------------------------------------------------------------
const PIEZAS = ['K', 'Q', 'R', 'B', 'N', 'P'];
const ROL = { K: 'king', Q: 'queen', R: 'rook', B: 'bishop', N: 'knight', P: 'pawn' };

function fenCompleto(fenTablero, turno) {
  const filas = fenTablero.split('/');
  const en = (fila, col) => {
    let c = 0;
    for (const ch of filas[8 - fila]) {
      if (/\d/.test(ch)) c += +ch; else { if (c === col) return ch; c++; }
    }
    return null;
  };
  let enroque = '';
  if (en(1, 4) === 'K') { if (en(1, 7) === 'R') enroque += 'K'; if (en(1, 0) === 'R') enroque += 'Q'; }
  if (en(8, 4) === 'k') { if (en(8, 7) === 'r') enroque += 'k'; if (en(8, 0) === 'r') enroque += 'q'; }
  return `${fenTablero} ${turno} ${enroque || '-'} - 0 1`;
}

export function validarFen(fen) {
  try { reglas(fen); return null; } catch (e) { return e.message || 'Posición no válida'; }
}

//  sugerir(fenAntes, uci, san, previa) → texto: si se pasa (al comentar una partida), aparece
//  «Sugerir comentario» cuando hay una jugada y la app tiene algo que decir de ella.
//  lichess: botón «Analizar en Lichess» abajo, lejos de las flechas, en la jugada que ves.
export function crearEditor(contenedor, ej, { orientacion = 'white', alCambiar = () => {}, alPly = () => {}, pedirPromocion, marcas = () => null, sugerir = null, lichess = true, alternativas = false, tramos = null }) {
  // En los ejercicios, «Sugerir» escribe con palabras de ajedrez qué hace la jugada (para retocarlo)
  const sugerirFn = sugerir || (alternativas ? (fen, uci, san, previa) => sugerirComentario(fen, uci, san, previa) : null);
  contenedor.innerHTML = `
   <div class="ed-rejilla">
    <div class="ed-arriba">
    <div class="modos">
      <button data-modo="jugar" class="on">Jugar</button>
      <button data-modo="dibujar">Dibujar</button>
      <button data-modo="posicion">Posición</button>
    </div>
    <div class="herr herr-dibujar" hidden>
      <span class="pinceles">
        ${COLORES_FLECHA.map(([b, k, n]) => `<button data-pincel="${b}" class="pincel ${k}${b === 'green' ? ' on' : ''}" aria-label="${n}" title="${n} · ${COLORES_CIRCULO.find(c => c[0] === k)[1]} (círculo)"></button>`).join('')}
      </span>
      <button data-acc="deshacer" class="chip" aria-label="Deshacer el último dibujo" title="Deshacer">↶ Deshacer</button>
      <button data-acc="limpiar" class="chip">Borrar todo</button>
      <button data-acc="auto" class="chip" title="Flechas automáticas de esta jugada, con tu código de colores (sin motor)">✦ Automáticas</button>
      <p class="dib-nota" hidden></p>
      <p class="ayuda">Toca la casilla de salida y la de llegada para una flecha; dos veces la misma casilla, para un círculo. Repetir una flecha o un círculo lo quita; ↶ deshace el último dibujo.</p>
    </div>
    ${leyendaFlechas()}
    <div class="herr herr-posicion" hidden>
      <div class="paleta cg-wrap"></div>
      <div class="fila-btn">
        <button data-acc="turno" class="chip"></button>
        <button data-acc="inicial" class="chip">Inicial</button>
        <button data-acc="vaciar" class="chip">Vaciar</button>
      </div>
      <p class="ayuda">Elige una pieza y toca casillas para colocarla. Con la goma, quitas. También puedes arrastrar las piezas.</p>
    </div>
    </div>
    <div class="ed-tablero"><div class="ed-tablero-in">
    <div class="tablero"></div>
    ${navJugadas('<button data-acc="girar" class="nav-girar" aria-label="Girar tablero">⟲</button>')}
    </div></div>
    <div class="ed-abajo">
    <p class="ed-momento" hidden></p>
    <label class="campo-com"><span class="com-tit">Comentario</span> <small class="com-nota"></small>
      <textarea rows="2" class="com" placeholder="Idea, plan o explicación de la jugada"></textarea>
    </label>
    ${tramos ? `<div class="ed-tramo" hidden><button type="button" data-acc="tramo" class="chip"></button>
      <small>Al repasar, la línea se corta sola en tramos de 3 jugadas tuyas (4 si hay un cambio o un jaque a medias). Marca esta jugada si quieres que un tramo, el puzzle, empiece justo aquí: en el momento clave.</small></div>` : ''}
    ${sugerirFn ? '<button type="button" data-acc="sugerir" class="chip sugerir" hidden title="La app explica con palabras de ajedrez qué hace la jugada: qué come, jaque, clavada, doble ataque…">✎ Sugerir</button>' : ''}
    <label class="campo-pista" hidden><span class="com-tit">Pista</span> <small>(oculta: sale si la pides, con un círculo en la pieza)</small>
      <textarea rows="1" class="pista-ed" placeholder="Escribe aquí una pista, si quieres…"></textarea>
    </label>
    <div class="lista-jug"></div>
    <div class="ed-alt"></div>
    <button data-acc="cortar" class="chip peligro" hidden>Borrar desde aquí</button>
    ${lichess ? '<button type="button" data-acc="lichess" class="btn-lichess">Analizar ↗</button>' : ''}
    </div>
   </div>`;

  let modo = 'jugar', ply = ej.jugadas.length, pincel = 'green', origen = null, sugerencia = '';
  // «Otra jugada buena»: vari = { k, n } es la línea de ej.jugadas[k].alt[n], que sustituye a la
  // jugada k. Se edita igual que la principal (jugar, comentar, dibujar); L() es la línea que se ve.
  let vari = null;
  const L = () => lineaDe(ej, vari);
  const altDe = x => ej.jugadas[x.k]?.alt?.[x.n];
  const cambio = () => alCambiar(ej);
  function limpiarAlt() {   // una jugada buena sin jugadas no se guarda
    ej.jugadas.forEach(j => { if (j.alt) { j.alt = j.alt.filter(v => v.length); if (!j.alt.length) delete j.alt; } });
  }
  function aPrincipal() { vari = null; limpiarAlt(); }
  const textoSugerido = () => {
    const l = L(), j = l.jugadas[ply - 1], previa = ply > 1 ? l.jugadas[ply - 2] : null;
    try { return sugerirFn(previa ? previa.fen : l.fen0, j.uci, j.san, previa) || ''; } catch { return ''; }
  };
  let herramienta = 'K', turnoPos = colorDe(ej.fen0) === 'white' ? 'w' : 'b';
  const $ = s => contenedor.querySelector(s);
  const { api, cerrar } = montar($('.tablero'), {
    orientation: orientacion, fen: ej.fen0,
    drawable: { enabled: true, eraseOnClick: false, onChange: formas => { if (formas.length) { formas.forEach(alternarForma); api.setShapes([]); refrescar(); } } },
    events: { select: tocar, change: () => { if (modo === 'posicion') alCambiar(ej); } },
  });

  // El tablero se ajusta para caber entero en la pantalla (móvil, iPad u ordenador)
  const caja = $('.ed-tablero'), interior = $('.ed-tablero-in');
  let pendiente = 0, colocado = false;
  function ajustar() {
    cancelAnimationFrame(pendiente);
    pendiente = requestAnimationFrame(() => {
      const alto = window.visualViewport ? window.visualViewport.height : window.innerHeight;
      const enfoque = document.body.classList.contains('enfoque');
      const barra = enfoque ? 0 : (document.querySelector('.barra')?.offsetHeight || 0);
      const arriba = caja.getBoundingClientRect().top + window.scrollY;
      const nav = $('.nav-jug').offsetHeight + 14, bajo = alto < 480 && innerWidth > innerHeight;   // móvil girado: el tablero, a todo el alto
      const lado = Math.floor(Math.max(bajo ? 180 : 240, Math.min(caja.clientWidth, bajo ? alto - barra - 20 : alto - arriba - nav - barra - 10)));
      if (interior.style.width !== lado + 'px') interior.style.width = lado + 'px';
      if (bajo && !colocado) requestAnimationFrame(() => { if (window.scrollY < 5) window.scrollTo({ top: caja.getBoundingClientRect().top - 8 }); });
      colocado = true;
    });
  }
  window.addEventListener('resize', ajustar);
  window.visualViewport?.addEventListener('resize', ajustar);

  // Cada cambio de dibujo guarda cómo estaba antes, para poder deshacerlo
  const historial = [];
  const recordar = () => {
    const lista = formasDe(L(), ply);
    historial.push({ lista, antes: lista.map(x => ({ ...x })), p: ply, vari: vari && { ...vari } });
    if (historial.length > 100) historial.shift();
  };
  function deshacer() {
    while (historial.length) {
      const h = historial.pop();
      if (h.vari && !altDe(h.vari)) continue;            // esa jugada buena ya no existe
      if (h.p > lineaDe(ej, h.vari).jugadas.length) continue;   // esa jugada ya no existe
      h.lista.length = 0; h.lista.push(...h.antes);
      vari = h.vari; ply = h.p;
      cambio();
      return;
    }
  }

  function alternarForma(f) {
    recordar();
    const lista = formasDe(L(), ply);
    const k = lista.findIndex(x => x.orig === f.orig && x.dest === f.dest);
    if (k >= 0 && lista[k].brush === f.brush) lista.splice(k, 1);
    else if (k >= 0) lista[k].brush = f.brush;
    else lista.push({ orig: f.orig, dest: f.dest, brush: f.brush });
    cambio();
  }

  function tocar(casilla) {
    if (modo === 'dibujar') {
      if (!origen) { origen = casilla; refrescar(); return; }
      alternarForma(origen === casilla ? { orig: casilla, brush: pincel } : { orig: origen, dest: casilla, brush: pincel });
      origen = null;
      api.selectSquare(null);
      refrescar();
    } else if (modo === 'posicion' && herramienta) {
      const m = new Map();
      if (herramienta === 'X') m.set(casilla, undefined);
      else {
        const blanca = herramienta === herramienta.toUpperCase();
        m.set(casilla, { role: ROL[herramienta.toUpperCase()], color: blanca ? 'white' : 'black' });
      }
      api.setPieces(m);
      api.selectSquare(null);
      alCambiar(ej);
    }
  }

  async function mover(orig, dest) {
    const chess = reglas(fenDe(L(), ply));
    const pieza = chess.get(orig);
    let promotion;
    if (pieza && pieza.type === 'p' && (dest[1] === '8' || dest[1] === '1')) {
      promotion = pedirPromocion ? await pedirPromocion(pieza.color === 'w' ? 'white' : 'black') : 'q';
      if (!promotion) { refrescar(); return; }
    }
    let m;
    try { m = chess.move({ from: orig, to: dest, promotion }); } catch (e) { refrescar(); return; }
    const nueva = { san: m.san, uci: m.from + m.to + (m.promotion || ''), fen: chess.fen(), comentario: '', formas: [] };
    if (vari) {   // en otra jugada buena: se juega en ella, igual que en la principal
      const v = altDe(vari), i = ply - vari.k;
      if (i === 0 && m.san === ej.jugadas[vari.k].san) { alert('Esa es la jugada de la línea principal: haz la otra que también es buena.'); refrescar(); return; }
      const ya = i === 0 ? ej.jugadas[vari.k].alt.findIndex((w, x) => x !== vari.n && w[0]?.san === m.san) : -1;
      if (ya >= 0) {   // esa otra jugada buena ya estaba: vas a ella (sin repetirla)
        const k = vari.k, guardada = ej.jugadas[k].alt[ya];
        aPrincipal(); vari = { k, n: ej.jugadas[k].alt.indexOf(guardada) }; ply++; refrescar(); return;
      }
      if (v[i] && v[i].san === m.san) { ply++; refrescar(); return; }
      v.splice(i); v.push(nueva); ply++;
      cambio(); refrescar(); return;
    }
    const sig = ej.jugadas[ply];
    if (sig && sig.san === m.san) { ply++; refrescar(); return; }
    const n = (sig?.alt || []).findIndex(v => v[0]?.san === m.san);   // es otra jugada buena ya guardada: vas a ella
    if (n >= 0) { vari = { k: ply, n }; ply++; refrescar(); return; }
    ej.jugadas.splice(ply);
    quitarPistasDesde(ply + 1);
    ej.jugadas.push(nueva);
    ply++;
    cambio();
    refrescar();
  }

  function refrescar() {
    const l = L();
    const fen = fenDe(l, ply);
    const j = ply ? l.jugadas[ply - 1] : null;
    if (modo === 'posicion') {
      api.set({ movable: { free: true, color: 'both', showDests: false, events: {} }, draggable: { enabled: true, deleteOnDropOff: true }, lastMove: undefined, check: false });
      api.setAutoShapes([]);
    } else {
      const chess = reglas(fen);
      const turn = colorDe(fen);
      api.set({
        fen, turnColor: turn, lastMove: j ? [j.uci.slice(0, 2), j.uci.slice(2, 4)] : undefined,
        check: chess.inCheck() ? turn : false,
        movable: modo === 'jugar'
          ? { free: false, color: turn, dests: destinos(chess), showDests: true, events: { after: mover } }
          : { free: false, color: undefined, dests: new Map() },
        draggable: { enabled: modo === 'jugar' },
      });
      const formas = formasDe(l, ply).slice();
      if (origen) formas.push({ orig: origen, brush: 'paleGrey' });
      api.setAutoShapes(formas);
    }
    $('.ply-txt').textContent = vari && ply <= vari.k ? `En lugar de ${etiquetaJugada(ej, vari.k + 1)}`
      : (vari ? 'Otra buena · ' : '') + (ply ? etiquetaJugada(l, ply) : 'Posición inicial');
    const com = $('.com');
    if (document.activeElement !== com) com.value = (ply ? j.comentario : l.comentario0) || '';
    pintarTramo();
    $('.campo-com').hidden = modo === 'posicion' || (vari && ply <= vari.k);
    const bs = $('[data-acc="sugerir"]');
    if (bs) { sugerencia = modo === 'jugar' && ply ? textoSugerido() : ''; bs.hidden = !sugerencia || (j.comentario || '').includes(sugerencia); }
    $('.lista-jug').innerHTML = listaJugadas(ej, ply, marcas(), null, vari); centrarEn($('.lista-jug'));
    $('.nav-jug').querySelectorAll('[data-ir]').forEach(b => (b.disabled = modo === 'posicion'));
    $('[data-acc="cortar"]').hidden = modo === 'posicion' || ply >= l.jugadas.length;
    pintarAlternativas();
    pintarPapel();
    $('[data-acc="deshacer"]').disabled = !historial.length;
    alPly(ply);
    $('[data-acc="turno"]').textContent = turnoPos === 'w' ? 'Juegan blancas' : 'Juegan negras';
    contenedor.querySelectorAll('.modos button').forEach(b => b.classList.toggle('on', b.dataset.modo === modo));
    $('[data-modo="posicion"]').disabled = !!vari;   // la posición inicial se cambia desde la línea principal
    contenedor.querySelectorAll('.pincel').forEach(b => b.classList.toggle('on', b.dataset.pincel === pincel));
    $('.herr-dibujar').hidden = modo !== 'dibujar';
    $('.herr-posicion').hidden = modo !== 'posicion';
    pintarPaleta();
    ajustar();
  }

  // Tus pistas escritas (de cada jugada tuya, por su número): fuera del PGN, como Lichess
  function quitarPistasDesde(k) { for (const x of Object.keys(ej.pistas || {})) if (+x >= k) delete ej.pistas[x]; }
  // Qué es cada posición de un ejercicio, para saber qué escribes y qué dibujas:
  //  · te toca a ti: el comentario es el porqué de la jugada del rival (se ve cuando juega él) y
  //    las flechas son tu pista (salen con el 2º toque); en la pregunta, el comentario no se ve
  //  · le toca al rival: el comentario es tu explicación (se ve al mover) y las flechas, a la vista
  //  · antes de la pregunta: la introducción (solo en la ficha)
  function papel() {
    if (!alternativas || !ej.jugadas.length || modo === 'posicion') return null;
    const pq = Math.min(marcas()?.pregunta ?? 0, Math.max(0, ej.jugadas.length - 1));
    if (ply < pq) return 'intro';
    if (colorDe(fenDe(L(), ply)) !== colorDe(fenDe(ej, pq))) return 'rival';
    return ply === pq ? 'pregunta' : 'tu';
  }
  // Líneas: «✂ Empieza tramo aquí» en una jugada tuya (la marca [%tramo] en su comentario)
  const turno0 = () => (ej.fen0 || '').split(' ')[1] || 'w';
  const esMia = k => ((k % 2 === 0) === (turno0() === 'w')) === (tramos === 'white');
  function pintarTramo() {
    const caja = $('.ed-tramo');
    if (!caja) return;
    const j = !vari && ply ? L().jugadas[ply - 1] : null;
    caja.hidden = !j || !esMia(ply - 1) || modo === 'posicion';
    if (caja.hidden) return;
    const on = /\[%tramo\]/.test(j.comentario || '');
    const b = caja.querySelector('button');
    b.textContent = on ? '✂ Aquí empieza un tramo ✓ (toca para quitarlo)' : '✂ Empieza tramo aquí';
    b.classList.toggle('on', on);
  }
  function pintarPapel() {
    const p = papel(), l = L(), anterior = ply ? etiquetaJugada(l, ply) : '';
    const mom = $('.ed-momento'), tit = $('.campo-com .com-tit'), nota = $('.campo-com .com-nota'), com = $('.com'), dib = $('.dib-nota');
    const T = {
      intro: ['Antes de la pregunta · introducción', 'Comentario', '(se ve en la ficha)', 'Lo que pasa en esta jugada…', 'Introducción: estas flechas solo se ven en la ficha, no al practicar.'],
      pregunta: ['▶ Te toca a ti · la pregunta', ply ? `Comentario de ${anterior}` : 'Comentario', '(al practicar no se ve: al empezar, solo la pregunta)', 'Lo que pasa en esta jugada…', 'Estás dibujando la pista: sale con el 2º toque.'],
      tu: ['▶ Te toca a ti', 'Por qué juega esto el rival', '(se ve cuando juega él)', `Escribe por qué el rival juega ${anterior}… (vacío, la app lo explica sola)`, 'Estás dibujando la pista de tu jugada: sale con el 2º toque.'],
      rival: ['⏳ Ya has movido · piensa el rival', 'Tu explicación', '(se ve al mover, aciertes o falles)', `Explica ${anterior}… (vacío, la app lo explica sola)`, 'Estas flechas se ven mientras piensa el rival.'],
    }[p];
    mom.hidden = !T;
    if (T) { mom.textContent = T[0]; mom.className = 'ed-momento ' + (p === 'rival' ? 'riv' : p === 'intro' ? 'intro' : 'tu'); }
    tit.textContent = T ? T[1] : 'Comentario';
    nota.textContent = T ? T[2] : '';
    com.placeholder = T ? T[3] : 'Idea, plan o explicación de la jugada';
    dib.hidden = !T || modo !== 'dibujar'; if (T) dib.textContent = T[4];
    // la pista escrita: en tu turno, desde la pregunta (no dentro de otra jugada buena)
    const conPista = (p === 'pregunta' || p === 'tu') && !(vari && ply > vari.k) && ply < l.jugadas.length;
    $('.campo-pista').hidden = !conPista || modo === 'posicion';
    const pe = $('.pista-ed');
    if (conPista && document.activeElement !== pe) pe.value = ej.pistas?.[ply] || '';
  }
  // Dentro de otra jugada buena: qué es y cómo quitarla. En la línea principal, en una jugada
  // tuya de ejercicio: sus otras jugadas buenas (con «Quitar») y el botón para añadir otra.
  function pintarAlternativas() {
    const caja = $('.ed-alt');
    if (vari) {
      const v = altDe(vari);
      caja.innerHTML = `<div class="ed-alt-modo"><p><b>Otra jugada buena en lugar de ${esc(etiquetaJugada(ej, vari.k + 1))}</b>
        ${v.length ? 'Sigue en el tablero con la continuación (tus jugadas y las del rival). Comenta y dibuja igual que en la principal; se guarda con «Guardar». Para volver a la línea principal, toca una de sus jugadas en la lista.'
          : 'Hazla en el tablero y sigue con su continuación (tus jugadas y las del rival), como en la línea principal.'}</p>
        <button type="button" class="chip peligro" data-acc="alt-quitar">Quitar esta jugada buena</button></div>`;
      return;
    }
    const pq = Math.min(marcas()?.pregunta ?? 0, Math.max(0, ej.jugadas.length - 1));
    const tuya = ply >= pq && colorDe(fenDe(ej, ply)) === colorDe(fenDe(ej, pq));
    const sig = alternativas && modo === 'jugar' && tuya && ply < ej.jugadas.length ? ej.jugadas[ply] : null;
    const base = fenDe(ej, ply).split(' ');
    caja.innerHTML = sig ? `${(sig.alt || []).map((v, n) => `<span class="ed-alt-una"><span>También buena: <b>${esc(textoSecuencia(v, base[1], +base[5]))}</b></span><button type="button" class="chip" data-acc="alt-quitar" data-n="${n}">Quitar</button></span>`).join('')}
      <button type="button" class="chip alt-mas" data-acc="alt-nueva">＋ Otra jugada buena en lugar de ${esc(etiquetaJugada(ej, ply + 1))}</button>` : '';
  }
  function pintarPaleta() {
    const pal = $('.paleta');
    const piezas = [...PIEZAS, ...PIEZAS.map(p => p.toLowerCase())];
    pal.innerHTML = piezas.map(p =>
      `<button data-pieza="${p}" class="${herramienta === p ? 'on' : ''}" aria-label="${p}"><piece class="${ROL[p.toUpperCase()]} ${p === p.toUpperCase() ? 'white' : 'black'}"></piece></button>`
    ).join('') + `<button data-pieza="X" class="goma ${herramienta === 'X' ? 'on' : ''}" aria-label="Goma">✕</button>`;
  }

  function salirDePosicion() {
    const fen = fenCompleto(api.getFen(), turnoPos);
    const error = validarFen(fen);
    if (error) return 'La posición no es válida: revisa que haya un rey de cada color y que el bando que no mueve no esté en jaque.';
    ej.fen0 = fen;
    ej.jugadas = [];
    ej.pistas = {};
    ply = 0;
    alCambiar(ej);
    return null;
  }

  // Moverse por las jugadas (botones, lista o teclado). Retroceder hasta antes de la otra
  // jugada buena vuelve a la línea principal, como en Lichess.
  function ir(dir) {
    if (modo === 'posicion') return;
    if (dir === 'ini') { aPrincipal(); ply = 0; }
    if (dir === 'ant') { ply = Math.max(0, ply - 1); if (vari && ply < vari.k + (altDe(vari).length ? 1 : 0)) aPrincipal(); }
    if (dir === 'sig') ply = Math.min(L().jugadas.length, ply + 1);
    if (dir === 'fin') ply = L().jugadas.length;
    refrescar();
  }
  const soltarTeclas = registrarTeclas(contenedor, ir);

  contenedor.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const acc = b.dataset.acc;
    if (b.dataset.ir) return ir(b.dataset.ir);
    if (acc === 'alt-nueva' && !vari && ply < ej.jugadas.length) {
      const j = ej.jugadas[ply];
      (j.alt ||= []).push([]);
      vari = { k: ply, n: j.alt.length - 1 };
      modo = 'jugar'; origen = null;
      refrescar(); return;
    }
    if (acc === 'alt-quitar') {
      const x = vari || { k: ply, n: +b.dataset.n }, v = altDe(x);
      if (v?.length && !confirm(`¿Quitar la jugada buena ${textoSecuencia(v.slice(0, 1), fenDe(ej, x.k).split(' ')[1], +fenDe(ej, x.k).split(' ')[5])} y su continuación?`)) return;
      ej.jugadas[x.k].alt.splice(x.n, 1);
      aPrincipal(); ply = x.k;
      if (v?.length) cambio();
      refrescar(); return;
    }
    if (b.dataset.modo && b.dataset.modo !== modo) {
      if (b.dataset.modo === 'posicion' && ej.jugadas.length &&
          !confirm('Al cambiar la posición inicial se borrarán las jugadas de este ejemplo. ¿Seguir?')) return;
      if (modo === 'posicion') {
        const err = salirDePosicion();
        if (err) { alert(err); return; }
      }
      if (b.dataset.modo === 'posicion') { aPrincipal(); ply = 0; turnoPos = ej.fen0.split(' ')[1] === 'b' ? 'b' : 'w'; api.set({ fen: ej.fen0 }); }
      modo = b.dataset.modo; origen = null;
    }
    if (b.dataset.pincel) pincel = b.dataset.pincel;
    if (b.dataset.pieza) herramienta = herramienta === b.dataset.pieza ? null : b.dataset.pieza;
    if (b.dataset.alt) { const [k, n] = b.dataset.alt.split('.').map(Number); if (!vari || vari.k !== k || vari.n !== n) { aPrincipal(); vari = altDe({ k, n }) ? { k, n } : null; } ply = +b.dataset.ply; }
    else if (b.dataset.ply) { aPrincipal(); ply = +b.dataset.ply; }
    const l = L();
    if (acc === 'girar') { orientacion = orientacion === 'white' ? 'black' : 'white'; api.set({ orientation: orientacion }); alCambiar(ej, orientacion); }
    if (acc === 'limpiar' && formasDe(l, ply).length) { recordar(); formasDe(l, ply).length = 0; cambio(); }
    if (acc === 'auto' && ply) {   // flechas automáticas de la jugada que se ve (sustituyen a las que hubiera)
      const f = flechasAuto(fenDe(l, ply - 1), l.jugadas[ply - 1].uci);
      if (f.length) { recordar(); const fs = formasDe(l, ply); fs.length = 0; fs.push(...f); cambio(); }
    }
    if (acc === 'deshacer') deshacer();
    if (acc === 'sugerir' && ply && sugerencia) {
      const j = l.jugadas[ply - 1];
      if (!(j.comentario || '').includes(sugerencia)) { j.comentario = [j.comentario, sugerencia].filter(Boolean).join(' '); $('.com').value = j.comentario; cambio(); }
    }
    if (acc === 'tramo' && ply && !vari) {   // poner o quitar la marca de inicio de tramo
      const j = l.jugadas[ply - 1], c = j.comentario || '';
      j.comentario = /\[%tramo\]/.test(c) ? c.replace(/\s*\[%tramo\]\s*/g, ' ').trim() : `[%tramo] ${c}`.trim();
      $('.com').value = j.comentario; pintarTramo(); cambio();
    }
    if (acc === 'lichess') abrirEnLichess(l, ply, { color: orientacion });
    if (acc === 'turno') { turnoPos = turnoPos === 'w' ? 'b' : 'w'; }
    if (acc === 'inicial') { api.set({ fen: FEN_INICIAL }); turnoPos = 'w'; }
    if (acc === 'vaciar') { api.set({ fen: '8/8/8/8/8/8/8/8' }); }
    if (acc === 'cortar' && confirm('¿Borrar las jugadas que vienen después de esta posición?')) {
      if (vari) { altDe(vari).splice(Math.max(0, ply - vari.k)); if (!altDe(vari).length) { const k = vari.k; aPrincipal(); ply = k; } }
      else { ej.jugadas.splice(ply); quitarPistasDesde(ply + 1); }
      cambio();
    }
    refrescar();
  });

  $('.pista-ed').addEventListener('input', e => {
    ej.pistas ||= {};
    const t = e.target.value;
    if (t.trim()) ej.pistas[ply] = t; else delete ej.pistas[ply];
    cambio();
  });
  $('.com').addEventListener('input', e => {
    const l = L();
    if (vari && ply <= vari.k) return;
    if (ply) l.jugadas[ply - 1].comentario = e.target.value; else ej.comentario0 = e.target.value;
    $('.lista-jug').innerHTML = listaJugadas(ej, ply, marcas(), null, vari); centrarEn($('.lista-jug'));
    cambio();
  });

  refrescar();
  return {
    cerrar: () => { soltarTeclas(); window.removeEventListener('resize', ajustar); window.visualViewport?.removeEventListener('resize', ajustar); cerrar(); },
    ajustar,
    // Antes de guardar: si estás en «Posición», se valida y se fija; las jugadas buenas vacías no se guardan.
    confirmar() { limpiarAlt(); if (vari && !altDe(vari)) { vari = null; refrescar(); } return modo === 'posicion' ? salirDePosicion() : null; },
    orientacion: () => orientacion,
    ply: () => ply,
    enVariante: () => !!vari,
    repintar: refrescar,   // p. ej., al cambiar la pregunta del ejercicio
  };
}

// Un ejemplo sirve de ejercicio si tiene al menos una jugada
export const sirveDeEjercicio = ej => ej.jugadas.length > 0;

// ---------------------------------------------------------------------
//  ENTRENAR UNA LÍNEA DEL REPERTORIO
//  La app juega las jugadas del rival; tú, las tuyas, de principio a fin.
//  Dos intentos por jugada: si no sale, se muestra la buena y se sigue.
//  alJugada({ ok, otraVez, perdida, ply })  ·  alTerminar({ errores, perdidas })
//  alRival(jugada, comentario): el rival ha jugado; su comentario se enseña siempre
//  aprender: la primera vez, cada jugada tuya se enseña con una flecha y tu
//  comentario (alTurno), y solo tienes que repetirla; no cuenta como fallo.
//  fin: se para en esa jugada (para entrenar solo un trozo de la línea).
// ---------------------------------------------------------------------
//  ver: hasta esa jugada se ven las jugadas de los dos bandos, una a una cuando tú lo pidas
//  (verSiguiente / verHastaPregunta, o las teclas → espacio Intro y Fin);
//  alVer(jugada, comentario, ultima) en cada una.
// ---------------------------------------------------------------------
//  Sonido y vibración al entrenar (se activan en Ajustes). Sin archivos: tonos
//  cortos con Web Audio. La vibración solo existe en Android (Safari no la permite).
// ---------------------------------------------------------------------
const efectos = { sonido: true, vibrar: true, casillas: false };
const contexto = sonoro();
export function ponerEfectos(cfg) { Object.assign(efectos, cfg); }
// iOS solo deja sonar si el audio se ha «despertado» con un toque
if (typeof window !== 'undefined') window.addEventListener('pointerdown', () => { if (efectos.sonido) contexto(); }, { capture: true, passive: true });
const TONOS = {   // [frecuencia, duración, retardo, volumen, forma]
  mal: [[200, .18, 0, .22, 'sawtooth']],
  apuntada: [[587, .06, 0, .13, 'sine'], [784, .09, .06, .13, 'sine']],   // al calcular: «apuntada, sigue» (igual sea buena o mala)
  imposible: [[165, .06, 0, .3, 'triangle'], [165, .08, .12, .3, 'triangle']],   // «toc, toc»: esa no se puede; no es un fallo
  fin: [[660, .1, 0, .2, 'sine'], [880, .16, .1, .2, 'sine']],
};
// Los de mover, de madera (6.30.0): un golpe de pieza sobre el tablero. Son un chasquido muy corto (el roce)
// más el cuerpo de la madera, que se apaga enseguida; al capturar suenan dos piezas, más seco y más fuerte.
// Hechos aquí, sin archivos: [retardo, tono del cuerpo, duración, volumen, brillo del chasquido]
const GOLPES = {
  mover: [[0, 210, .085, .5, 1500]],
  capturar: [[0, 330, .05, .45, 2900], [.034, 185, .095, .6, 2000]],
};
let roce = null;
function golpe(ac, t, tono, dura, vol, brillo) {
  if (!roce || roce.sampleRate !== ac.sampleRate) {
    roce = ac.createBuffer(1, Math.ceil(ac.sampleRate * .05), ac.sampleRate);
    const d = roce.getChannelData(0); for (let k = 0; k < d.length; k++) d[k] = Math.random() * 2 - 1;
  }
  const suena = (nodo, v, s) => { const g = ac.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + s); nodo.connect(g).connect(ac.destination); };
  for (const [veces, v, s] of [[1, 1, dura], [2.72, .32, dura * .45]]) {   // el cuerpo: dos modos que no son armónicos, como en la madera
    const o = ac.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(tono * veces * 1.18, t); o.frequency.exponentialRampToValueAtTime(tono * veces, t + .018);
    suena(o, vol * v, s); o.start(t); o.stop(t + s + .02);
  }
  const r = ac.createBufferSource(), f = ac.createBiquadFilter(); r.buffer = roce;
  f.type = 'bandpass'; f.frequency.value = brillo; f.Q.value = .9;
  r.connect(f); suena(f, vol * .9, .022); r.start(t); r.stop(t + .045);
}
const VIBRAR = { mal: [60, 40, 60], fin: 30 };
export function efecto(tipo) {
  if (efectos.vibrar && VIBRAR[tipo] && navigator.vibrate) { try { navigator.vibrate(VIBRAR[tipo]); } catch {} }
  if (!efectos.sonido || !(TONOS[tipo] || GOLPES[tipo])) return;
  const ac = contexto(); if (!ac) return;
  const t0 = ac.currentTime + .01;
  for (const [r, tono, dura, vol, brillo] of GOLPES[tipo] || []) golpe(ac, t0 + r, tono, dura, vol, brillo);
  for (const [f, d, r, vol, forma] of TONOS[tipo] || []) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = forma; o.frequency.value = f;
    g.gain.setValueAtTime(vol, t0 + r); g.gain.exponentialRampToValueAtTime(.001, t0 + r + d);
    o.connect(g).connect(ac.destination); o.start(t0 + r); o.stop(t0 + r + d + .02);
  }
}
const sonidoDe = san => efecto(/x/.test(san || '') ? 'capturar' : 'mover');

// Leyenda pequeña y discreta; se pliega y se despliega con un toque (y se recuerda)
// La leyenda de colores: discreta («ⓘ Colores»), se abre solo si la tocas
export function leyendaFlechas() {
  return `<details class="leyenda-col"><summary>ⓘ Colores</summary>
    <p><b>Flechas</b> ${COLORES_FLECHA.map(([, k, n]) => `<span><i class="${k}"></i>${n}</span>`).join('')}</p>
    <p><b>Círculos</b> ${COLORES_CIRCULO.map(([k, n]) => `<span><u class="${k}"></u>${n}</span>`).join('')}</p></details>`;
}

// Pista: el círculo de la app (marrón, parpadeando) en la pieza que hay que mover
const circuloPista = sq => ({ orig: sq, brush: 'green', customSvg: { html: '<circle cx="50" cy="50" r="44" fill="none" stroke="#9a6b3c" stroke-width="7"><animate attributeName="opacity" values="1;.3;1" dur="1.6s" repeatCount="indefinite"/></circle>' } });

// El signo de una jugada en la esquina de su casilla, como en Lichess (6.30.0): ?? ? ?! en una partida
// analizada (o los que lleve escritos el PGN: ! !! !?) y, al practicar, el tick verde o la cruz roja.
const SIGNO_COLOR = { '??': '#df5353', '?': '#e6782a', '?!': '#d9a514', '!': '#3f9a4a', '!!': '#1d8f84', '!?': '#b45fc0', ok: '#3f9a4a', mal: '#df5353' };
const SIGNO_TRAZO = { ok: 'M66 22 l8 9 l15 -18', mal: 'M69 13 l18 18 M87 13 l-18 18' };
export const signoEn = (sq, tipo) => ({ orig: sq, customSvg: { html: `<g class="signo-jug" data-signo="${tipo}"><circle cx="78" cy="22" r="20" fill="${SIGNO_COLOR[tipo] || '#777'}" stroke="#fff" stroke-width="3"/>${SIGNO_TRAZO[tipo]
  ? `<path d="${SIGNO_TRAZO[tipo]}" fill="none" stroke="#fff" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>`
  : `<text x="78" y="32" text-anchor="middle" font-family="system-ui, -apple-system, Roboto, sans-serif" font-weight="800" font-size="${tipo.length > 1 ? 25 : 30}" fill="#fff">${tipo}</text>`}</g>` } });

// (6.38.0) Las jugadas de Stockfish, en toda la app: crema si mueven blancas, oscuras si mueven negras. La mejor, gruesa; las
// otras dos, finas. Cada flecha va sobre un borde del color contrario, para que se vea en todas las casillas. Los colores que
// usas tú (verde, amarillo, rojo y azul) quedan para lo que dices tú
export const pincelesSF = Object.fromEntries([['B', '#fff6df', '#4a3421'], ['N', '#2b2622', '#fffaf0']].flatMap(([k, color, borde]) => [
  [`sf${k}1`, { key: `sf${k}1`, color, opacity: 1, lineWidth: 10 }], [`sf${k}1b`, { key: `sf${k}1b`, color: borde, opacity: .9, lineWidth: 13.5 }],
  [`sf${k}2`, { key: `sf${k}2`, color, opacity: 1, lineWidth: 5 }], [`sf${k}2b`, { key: `sf${k}2b`, color: borde, opacity: .8, lineWidth: 8 }]]));
export const flechasSF = (fen, ucis) => { const k = fen.split(' ')[1] === 'w' ? 'B' : 'N';
  return ucis.slice(0, 3).map((u, i) => [u, i ? 2 : 1]).reverse().flatMap(([u, g]) => ['b', ''].map(b => ({ orig: u.slice(0, 2), dest: u.slice(2, 4), brush: `sf${k}${g}${b}` }))); };

// Una capa sobre el tablero que recoge los toques cuando las piezas no se ven donde de verdad están
// (previsualizar y calcular): casilla de salida y casilla de llegada, tocando o arrastrando.
//  esSuya(sq): hay una pieza de quien mueve (cambias de idea) · intentar(o, d): la jugada elegida
//  Los toques van por parejas, y una pareja solo empieza en una pieza del que mueve (en la posición que
//  imaginas): un toque suelto en otra casilla avisa y no descoloca los siguientes.
//  fina(o, d, cerca): si «d» no es legal y has tocado en el borde, la casilla de al lado que sí lo es
function capaToques(tablero, api, orientacion, { libre, esSuya, intentar, vacia = () => {}, fina = (o, d) => d }) {
  const capa = document.createElement('div');
  capa.className = 'calc-capa'; tablero.append(capa);
  let origen = null, abajoEn = null, elegidaEn = 0;
  const casilla = e => {
    const r = capa.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * 8), y = Math.floor((e.clientY - r.top) / r.height * 8);
    if (x < 0 || x > 7 || y < 0 || y > 7) return null;
    return orientacion === 'white' ? 'abcdefgh'[x] + (8 - y) : 'abcdefgh'[7 - x] + (y + 1);
  };
  // Las casillas vecinas si el dedo ha caído a menos de un cuarto del borde
  const cerca = e => {
    const r = capa.getBoundingClientRect(), l = r.width / 8, x = (e.clientX - r.left) / l, y = (e.clientY - r.top) / l, m = .25, s = [];
    for (const dx of [-m, 0, m]) for (const dy of [-m, 0, m]) { const q = casilla({ clientX: r.left + (x + dx) * l, clientY: r.top + (y + dy) * l }); if (q && !s.includes(q)) s.push(q); }
    return s;
  };
  const marcar = (...sqs) => { origen = sqs.length === 1 ? sqs[0] : null; api.state.highlight.custom = new Map(sqs.map(q => [q, 'mdp-sel'])); api.state.dom.redraw(); };
  const jugar = (o, d, e) => { if (esSuya(d)) { elegidaEn = Date.now(); return marcar(d); } marcar(); intentar(o, fina(o, d, cerca(e))); };
  capa.addEventListener('pointerdown', e => {
    if (!e.isPrimary || !libre()) return;
    e.preventDefault();
    const sq = casilla(e); if (!sq) return;
    if (origen && origen !== sq) { abajoEn = null; return jugar(origen, sq, e); }
    if (!origen && !esSuya(sq)) return vacia(sq);
    abajoEn = { sq, suelta: origen === sq && Date.now() - elegidaEn > 500 };   // un doble toque rápido no la suelta
    if (origen !== sq) elegidaEn = Date.now();
    marcar(sq);
    try { capa.setPointerCapture(e.pointerId); } catch { /* da igual */ }
  });
  capa.addEventListener('pointerup', e => {   // también arrastrando, o tocando otra vez para soltarla
    const a = abajoEn; abajoEn = null; if (!a || !libre()) return;
    const sq = casilla(e);
    if (sq && sq !== a.sq) jugar(a.sq, sq, e); else if (a.suelta) marcar();
  });
  capa.addEventListener('pointercancel', () => { abajoEn = null; });
  return { capa, marcar };
}

// El destino que querías: el tocado si es legal; si no, el único legal que tenías pegado al dedo
function destinoFino(c, o, d, cerca) {
  const legales = destinos(c).get(o) || [];
  if (legales.includes(d)) return d;
  const l = cerca.filter(x => legales.includes(x));
  return l.length === 1 ? l[0] : d;
}
export function crearEntrenoLinea(contenedor, ej, { color = 'white', inicio = 0, fin = Infinity, ver = 0, aprender = false, verIdeas = false, pausaInicio = 550, pedirPromocion, pistas = null, explicarAuto = false, cajaVer = null, otraLinea = null, alJugada = () => {}, alRival = () => {}, alVer = () => {}, alTurno = () => {}, alTerminar = () => {}, mirarAtras = false, alMirar = () => {}, calculo = 0, juez = null, medir = null, todasBuenas = false, maxIntentos = 2, castigoAparte = false } = {}) {
  contenedor.innerHTML = `<div class="tablero"></div>`;
  const turnoEn = ply => colorDe(fenDe(ej, ply));
  let ultima = Math.min(fin, ej.jugadas.length);   // hasta dónde se entrena
  let ply = Math.max(0, Math.min(inicio, ultima)), intentos = 0, errores = 0, perdidas = 0, terminado = false, espera = null;
  const { api, cerrar } = montar(contenedor.querySelector('.tablero'), {
    fen: fenDe(ej, ply), orientation: color, turnColor: turnoEn(ply),
    movable: { free: false, color: undefined, dests: new Map(), showDests: !efectos.casillas, events: { after: mover } },
    draggable: { enabled: true }, selectable: { enabled: true }, drawable: { enabled: true, eraseOnClick: true },
    events: { select: tocar, move: () => marcar(null) },
  }, { caja: contenedor.closest('.rep-tarjeta') || null, abajo: () => (document.querySelector('.rep-accion')?.offsetHeight || 0) + 10, flex: () => cajaVer,
    alAjustar: (lado, lateral) => contenedor.closest('.rep-tarjeta')?.classList.toggle('con-columna', lateral) });
  // CÁLCULO MENTAL: el tablero se queda «calculo» medias jugadas antes de la pregunta (vis) y tú juegas
  // desde la posición que imaginas: casilla de salida y casilla de llegada, aunque la pieza se vea en otro
  // sitio. Una capa encima recoge los toques, porque el tablero no sabe mover lo que aún no está ahí.
  const plyPreg = ply;
  let vis = calculo ? Math.max(0, ply - calculo) : ply, ocupado = false, cerrado = false, juicio = null, desviado = false;
  const imaginando = () => vis < plyPreg && ply === plyPreg && !terminado;
  const toques = calculo ? capaToques(contenedor.querySelector('.tablero'), api, color, {
    libre: () => !ocupado,
    esSuya: sq => reglas(fenDe(ej, ply)).get(sq)?.color === color[0],
    intentar: (o, d) => (destinos(reglas(fenDe(ej, ply))).get(o)?.includes(d) ? mover(o, d) : (efecto('imposible'), alJugada({ ok: false, imposible: true, ply }))),
    vacia: () => { efecto('imposible'); alJugada({ ok: false, imposible: true, ply }); }, fina: (o, d, cerca) => destinoFino(reglas(fenDe(ej, ply)), o, d, cerca),
  }) : null;
  const capa = toques?.capa;
  // Las jugadas que imaginabas, una a una en el tablero (al responder, o como pista)
  async function desfile(hasta) {
    ocupado = true;
    while (vis < hasta) {
      vis++; ponerPosicion([]);
      await new Promise(r => setTimeout(r, 420));
      if (cerrado) return new Promise(() => {});
    }
    ocupado = false;
  }
  // «Mostrar casillas posibles» (Ajustes): la app dibuja la casilla elegida y sus destinos
  // (punto en las vacías, anillo en las capturas), como Lichess, sin depender del tablero.
  function marcar(key) {
    if (!efectos.casillas) return;
    const st = api.state, m = new Map();
    const dests = key && st.movable?.color && st.pieces.get(key)?.color === st.movable.color ? st.movable.dests?.get(key) : null;
    if (dests?.length) {
      m.set(key, 'mdp-sel');
      for (const d of dests) m.set(d, st.pieces.has(d) ? 'mdp-cap' : 'mdp-dest');
    }
    api.state.highlight.custom = m;   // directo: así no depende de cómo mezcle la configuración
    api.state.dom.redraw();
  }
  // Mover tocando: pieza y después casilla, como en Lichess. El tablero ya lo hace solo;
  // si en algún móvil el segundo toque no llega a mover, lo completamos aquí.
  let tocada = null;
  function tocar(key) {
    if (mirando !== null) { volverDeMirar(); return; }   // mirando atrás, tocar el tablero vuelve a tu posición
    const antes = tocada;
    setTimeout(() => {
      const st = api.state; if (!st?.movable) return;
      const dests = st.movable.dests;
      const sigueAhi = antes && st.pieces.get(antes)?.color === st.movable.color;
      if (sigueAhi && antes !== key && dests?.get(antes)?.includes(key)) {   // no se movió: lo hacemos
        tocada = null;
        marcar(null);
        api.move(antes, key);
        mover(antes, key);
        return;
      }
      tocada = antes === key ? null : st.selected || (dests?.has(key) ? key : null);   // tocar otra vez la misma pieza la suelta
      marcar(tocada);
    }, 0);
  }
  const ponerPosicion = (formas = []) => {
    const k = imaginando() ? vis : ply;   // al previsualizar, la posición que se enseña va por detrás
    if (capa) capa.hidden = !imaginando();
    const fen = fenDe(ej, k), j = k ? ej.jugadas[k - 1] : null;
    const chess = reglas(fen), turno = colorDe(fen);
    const mio = k === ply && ply < ultima && ply >= ver && turno === color && !terminado;
    api.set({ fen, turnColor: turno, lastMove: j ? [j.uci.slice(0, 2), j.uci.slice(2, 4)] : undefined, check: chess.inCheck() ? turno : false,
      movable: { color: mio ? color : undefined, dests: mio ? destinos(chess) : new Map() } });
    tocada = null; marcar(null);
    api.setAutoShapes(formas);
    if (j && k !== sonado) { sonado = k; sonidoDe(j.san); }
  };
  let sonado = vis;   // la posición inicial no suena
  const flechaBuena = () => { const s = ej.jugadas[ply]; return { orig: s.uci.slice(0, 2), dest: s.uci.slice(2, 4), brush: 'green' }; };
  // Tus flechas de una posición (las que dibujaste al preparar la línea)
  const formasEn = k => (k > 0 ? ej.jugadas[k - 1].formas : ej.formas0) || [];
  // El comentario de una jugada (tu explicación, o el porqué del rival). Vacío en los ejercicios,
  // la app lo cuenta con palabras de ajedrez: qué mueve, qué come, si estaba defendido, jaque…
  const explicar = k => {
    const j = ej.jugadas[k];
    if (!j) return '';
    const propio = (j.comentario || '').trim();
    if (propio || !explicarAuto) return propio;
    try { return sugerirComentario(fenDe(ej, k), j.uci, j.san, k ? ej.jugadas[k - 1] : null) || ''; } catch { return ''; }
  };
  let pistasLinea = pistas;   // tu pista escrita de cada jugada tuya (no en «otra jugada buena»)
  // Al entrenar, los dibujos de tu posición son tu pista: no se ven mientras piensas (salvo si la
  // pides) y, una vez movido, ya no salen. Mientras piensa el rival se ven los dibujos de su
  // posición, y al mover él se quitan. Aprendiendo, siempre a la vista.
  let ideas = [], acertada = -1;   // acertada: el ply al que has llegado con una buena (para su tick)
  const tick = () => (ply > 0 && acertada === ply ? [signoEn(ej.jugadas[ply - 1].uci.slice(2, 4), 'ok')] : []);
  // Si empieza con la jugada del rival (ejercicio que arranca en su pregunta), primero se ve la
  // posición quieta un momento y después la jugada, delante de ti: así sabes qué acaba de pasar
  const plyInicio = ply;
  function avanzar() {
    if (ply >= ultima) {
      terminado = true; ponerPosicion([...ideas, ...tick()]);
      if (!perdidas) setTimeout(() => efecto('fin'), 250);
      alTerminar({ errores, perdidas });
      return;
    }
    if (ply < ver) {                     // viendo cómo se llega a la pregunta: tú decides cuándo pasar
      ponerPosicion(ply ? ej.jugadas[ply - 1].formas || [] : ej.formas0 || []);
      return;
    }
    if (turnoEn(ply) !== color) {        // juega el rival (si acabas de acertar y hay flechas, da tiempo a verlas)
      const pausa = ideas.length ? 1600 : ply === plyInicio ? pausaInicio : 550;
      ponerPosicion([...ideas, ...tick()]); ideas = [];
      espera = setTimeout(() => { espera = null; ply++; const jr = ej.jugadas[ply - 1]; ponerPosicion(aprender ? jr.formas || [] : []); alRival(etiquetaJugada(ej, ply), explicar(ply - 1)); avanzar(); }, pausa);
      return;
    }
    intentos = 0; ideas = [];
    if (aprender) { ponerPosicion([...(ply > inicio ? formasEn(ply) : []), flechaBuena()]); alTurno({ ply, comentario: ej.jugadas[ply].comentario || '' }); }
    else {
      ponerPosicion([]);                 // tablero limpio mientras piensas
      // Al repetir para practicar: tu comentario de cada jugada se ve sin pedir pista
      if (verIdeas) alTurno({ ply, comentario: (ej.jugadas[ply].comentario || '').trim() || (ply === inicio ? (ply ? ej.jugadas[ply - 1].comentario : ej.comentario0) || '' : '').trim() });
    }
  }
  // (6.37.0) Terminado, el tablero se queda libre: se mueven las piezas de los dos. Las reglas las lleva libre.js
  let alLibre = null, fenLibre = null;
  function ponerLibre({ fen, ultima: u = null, mio = false, formas = [] }) {
    const c = reglas(fen), t = colorDe(fen); fenLibre = fen;
    api.set({ fen, turnColor: t, lastMove: u ? [u.slice(0, 2), u.slice(2, 4)] : undefined, check: c.inCheck() ? t : false, movable: { color: mio ? t : undefined, dests: mio ? destinos(c) : new Map() } });
    tocada = null; marcar(null); if (formas) api.setAutoShapes(formas);
  }
  async function moverLibre(orig, dest) {
    const fen = fenLibre, p = reglas(fen).get(orig); let promo = '';
    if (p?.type === 'p' && (dest[1] === '8' || dest[1] === '1')) promo = pedirPromocion ? await pedirPromocion(colorDe(fen)) : 'q';
    if (cerrado || fen !== fenLibre) return;
    if (promo == null) return ponerLibre({ fen, mio: true });   // cancelada: la pieza vuelve
    alLibre(orig + dest + promo);
  }
  function libre(alMover) {
    volverDeMirar(); clearTimeout(espera); terminado = true; ocupado = false; juicio = null; vezLinea++; alLibre = alMover;
    if (!barra) barra = barraVertical(contenedor);
    return { tab: { poner: ponerLibre, formas: f => api.setAutoShapes(f || []), sonar: san => sonidoDe(san) }, barra };
  }
  async function mover(orig, dest) {
    if (alLibre) return moverLibre(orig, dest);
    if (ocupado || terminado || ply >= ultima || ply < ver) return;
    const sol = ej.jugadas[ply];
    if (turnoEn(ply) !== color) return;
    const pieza = reglas(fenDe(ej, ply)).get(orig);
    let promotion;
    if (pieza && pieza.type === 'p' && (dest[1] === '8' || dest[1] === '1'))
      promotion = sol.uci.length > 4 ? sol.uci[4] : (pedirPromocion ? await pedirPromocion(color) : 'q');
    intentos++; juicio = null;
    const es = uci => orig + dest + (promotion || '') === uci || (!promotion && orig + dest === uci.slice(0, 4));
    // ¿Otra jugada buena? Cuenta igual, y el ejercicio sigue por su continuación
    const otra = !es(sol.uci) && (sol.alt || []).find(v => es(v[0].uci));
    if ((otra || es(sol.uci)) && imaginando()) await desfile(ply);   // la has visto en tu cabeza: ahora, en el tablero
    if (otra) {
 const k = ply;
      ej = { ...ej, jugadas: [...ej.jugadas.slice(0, k), ...otra] };   // a partir de aquí, la línea de la otra
      ultima = ej.jugadas.length; desviado = true;
      if (!aprender) ideas = otra[0].formas || [];   // ya moviste: la pista se va; solo los dibujos del rival
      acertada = ++ply;
      pistasLinea = null;
      alJugada({ ok: true, alternativa: true, ply, sigue: otra.length > 1, comentario: explicar(k) });
      ponerPosicion([...ideas, ...tick()]);
      avanzar();
      return;
    }
    if (es(sol.uci)) {
      if (!aprender) ideas = sol.formas || [];   // ya moviste: la pista se va; mientras piensa el rival, sus dibujos
      acertada = ++ply;
      alJugada({ ok: true, ply, comentario: explicar(ply - 1) });
      ponerPosicion([...ideas, ...tick()]);
      avanzar();
      return;
    }
    // ¿Es la jugada de otra línea tuya? No es un fallo: te avisa y repites (no gasta intento)
    const deOtra = otraLinea ? otraLinea(fenDe(ej, ply), orig + dest + (promotion || '')) : null;
    if (deOtra) {
      intentos--;
      ponerPosicion(aprender ? [flechaBuena()] : []);
      alJugada({ ok: false, otraLinea: deOtra, ply });
      return;
    }
    if (juez && !aprender) return juzgarJugada(orig, dest, promotion);
    efecto('mal');
    if (aprender) {   // aprendiendo no se falla: se vuelve a enseñar la flecha
      ponerPosicion([signoEn(dest, 'mal'), flechaBuena()]);
      alJugada({ ok: false, otraVez: true, ply, aprender: true });
      return;
    }
    fallar(dest);
  }
  function fallar(dest) {
    errores++;
    if (intentos < maxIntentos) {
      ponerPosicion([signoEn(dest, 'mal')]);
      alJugada({ ok: false, otraVez: true, ply });
      return;
    }
    ensenar();
  }
  // STOCKFISH JUZGA una jugada que no es la buscada (juez, lo pone la app): si es buena o no estropea
  // nada, no es un fallo y se sigue buscando; si es mala, la castiga en el tablero. Mientras tanto,
  // el tablero no se toca. Sin Stockfish, como siempre: dos intentos.
  const ensenaJugada = (x, formas) => {
    const t = colorDe(x.fen);
    api.set({ fen: x.fen, turnColor: t, lastMove: [x.uci.slice(0, 2), x.uci.slice(2, 4)], check: reglas(x.fen).inCheck() ? t : false, movable: { color: undefined, dests: new Map() } });
    tocada = null; marcar(null); api.setAutoShapes(formas); sonidoDe(x.san);
  };
  const espacio = ms => new Promise(r => setTimeout(r, ms));
  async function juzgarJugada(orig, dest, promotion) {
    const k = ply, c = reglas(fenDe(ej, k)), oculta = imaginando();
    let m = null; try { m = c.move({ from: orig, to: dest, promotion }); } catch { /* no cuadra */ }
    if (!m) { efecto('mal'); return fallar(dest); }
    const mia = { k, uci: orig + dest + (promotion || ''), san: m.san, fen: c.fen(), jugada: etiquetaJugada({ ...ej, jugadas: [...ej.jugadas.slice(0, k), { san: m.san }] }, k + 1) };
    ocupado = true;
    if (!oculta) ensenaJugada(mia, []);
    alJugada({ ok: false, juzgando: true, ply });
    let j = null;
    try { j = await Promise.race([juez(ej.jugadas[k].fen, mia.fen, fenDe(ej, k)), espacio(12000)]); } catch { /* sin Stockfish */ }
    if (cerrado || terminado) return;
    if (!j) { ocupado = false; efecto('mal'); return fallar(dest); }
    if (todasBuenas && j.nivel !== 'mal') {   // en «¡Peligro!» basta con no caer: vale cualquiera que no estropee nada, y ahí acaba
      ocupado = false; desviado = true; pistasLinea = null;
      ej = { ...ej, jugadas: [...ej.jugadas.slice(0, k), { san: mia.san, uci: mia.uci, fen: mia.fen, comentario: '', formas: [] }] };
      ultima = acertada = ply = k + 1; sonado = ply;
      alJugada({ ok: true, alternativa: true, ply, sigue: false, comentario: '' });
      return avanzar();
    }
    if (j.nivel !== 'mal') {   // ni acierto ni fallo: vuelve a tu posición y busca la buena
      if (!oculta) await espacio(500);
      if (cerrado) return;
      intentos--; ocupado = false; ponerPosicion([]);
      return alJugada({ ok: false, sinFallo: true, ply, juicio: j, mia, principal: !desviado, errores });
    }
    efecto('mal');
    juicio = { j, mia, dest };
    if (oculta) { ocupado = false; if (intentos < maxIntentos) { errores++; ponerPosicion([]); return alJugada({ ok: false, otraVez: true, ply, juicio: j, mia }); } return fallar(dest); }
    errores++;
    const ultimo = intentos >= maxIntentos;
    if (castigoAparte && !ultimo) {   // con reloj: sigues al momento y, si quieres, pides verlo
      ocupado = false; ponerPosicion([signoEn(dest, 'mal')]);
      return alJugada({ ok: false, otraVez: true, ply, juicio: j, mia, aparte: true });
    }
    alJugada({ ok: false, otraVez: true, castigo: true, ultimo, ply, juicio: j, mia });
    await castigar();
  }
  // (6.34.0) La barra de Stockfish, solo mientras se enseña un castigo: antes daría pistas
  let barra = null;
  function verBarra(pct) {
    if (!barra) { barra = barraVertical(contenedor); barra.colocar(); }
    barra.poner(pct, color); barra.ver(true);
  }
  const sinBarra = () => barra?.ver(false);
  // Enseña una secuencia de jugadas en el tablero, con la barra. sigue(): si aún toca seguir
  async function pasarJugadas(lista, sigue, despues) {
    for (const [n, y] of lista.entries()) {
      await espacio(n ? 2000 : 900); if (!sigue()) return;
      ensenaJugada(y, n % 2 ? [] : [{ orig: y.uci.slice(0, 2), dest: y.uci.slice(2, 4), brush: 'red' }]);
      if (y.barra == null && medir) medir(y.fen).then(p => { y.barra = p; if (p != null && sigue() && api.getFen() === y.fen.split(' ')[0]) verBarra(p); }).catch(() => {});
      else if (y.barra != null) verBarra(y.barra); else if (despues != null) verBarra(despues);
    }
  }
  // Tu jugada y cómo te castiga, hasta que se ve claro
  async function castigar() {
    const x = juicio; if (!x) return;
    volverDeMirar();
    const vez = x.vez = (x.vez || 0) + 1, sigue = () => !cerrado && juicio === x && x.vez === vez;
    ocupado = true;
    if (x.j.antes != null) verBarra(x.j.antes);
    ensenaJugada(x.mia, [signoEn(x.dest, 'mal')]);
    setTimeout(() => { if (sigue() && x.j.despues != null) verBarra(x.j.despues); }, 450);
    await pasarJugadas(x.j.castigo, sigue, x.j.despues);
  }
  // Terminado el ejercicio: otra línea en el mismo tablero («Ver el error», «Ver qué habría pasado»)
  let vezLinea = 0;
  async function ensenarLinea(primera, resto, { antes = null } = {}) {
    const vez = ++vezLinea, sigue = () => !cerrado && vez === vezLinea;
    if (antes != null) verBarra(antes);
    ensenaJugada(primera, [signoEn(primera.uci.slice(2, 4), 'mal')]);
    if (medir) medir(primera.fen).then(p => { if (p != null && sigue() && api.getFen() === primera.fen.split(' ')[0]) verBarra(p); }).catch(() => {});
    await pasarJugadas(resto, sigue, null);
    return sigue();
  }
  // Después del castigo: tu segundo intento o, si era el último, la buena
  function trasCastigo() {
    const x = juicio; if (!x || cerrado) return;
    juicio = null; ocupado = false; sinBarra();
    if (intentos >= maxIntentos) return ensenar();
    ponerPosicion([signoEn(x.dest, 'mal')]);
  }
  // Segundo fallo o «No lo sé»: se enseña la jugada buena y se continúa
  async function ensenar() {
    if (imaginando()) await desfile(ply);
    const sol = ej.jugadas[ply];
    perdidas++;
    const tuyas = formasEn(ply);
    ply++;
    ponerPosicion([...tuyas, { orig: sol.uci.slice(0, 2), dest: sol.uci.slice(2, 4), brush: 'green' }]);   // la buena, con tus flechas
    alJugada({ ok: false, perdida: true, ply, jugada: etiquetaJugada(ej, ply), comentario: explicar(ply - 1) });
    espera = setTimeout(() => { espera = null; avanzar(); }, tuyas.length ? 2000 : 1200);
  }
  // Pista en el tablero, por escalones (como los puzzles de Lichess): 1) el círculo en la pieza
  // que hay que mover; 2) tus flechas de esta posición o, si no dibujaste ninguna, la flecha de la
  // jugada con el color de sus reglas (rojo, ataca sin defensa; amarillo, defendida; verde, nada)
  function pistaTablero(nivel) {
    volverDeMirar();
    if (ocupado || terminado || ply >= ultima || ply < ver || turnoEn(ply) !== color) return 0;
    const s = ej.jugadas[ply], pieza = circuloPista(s.uci.slice(0, 2)), tuyas = formasEn(ply);
    if (nivel <= 1) { api.setAutoShapes([pieza]); return 1; }
    let brush = 'green'; try { brush = colorFlecha(fenDe(ej, ply), s.uci); } catch { /* verde */ }
    api.setAutoShapes(tuyas.length ? [...tuyas, pieza] : [pieza, { ...flechaBuena(), brush }]);
    return tuyas.length ? 2 : 3;   // 3: no tenías flechas, se ve la jugada
  }
  // La pista escrita: solo la que escribiste tú para esa jugada (nunca un comentario que chive)
  function pista() {
    if (terminado || ply >= ultima || ply < ver) return null;
    return (pistasLinea?.[ply] || '').trim() || null;
  }
  // Fase «ver»: una jugada cada vez (botón, flecha → o espacio), o saltar hasta la pregunta
  function verSiguiente() {
    if (terminado || ply >= ver) return;
    ply++; const jv = ej.jugadas[ply - 1];
    alVer(etiquetaJugada(ej, ply), (jv.comentario || '').trim(), ply >= ver);
    avanzar();
  }
  function verHastaPregunta() {
    if (terminado || ply >= ver) return;
    ply = ver; const jv = ej.jugadas[ply - 1];
    alVer(etiquetaJugada(ej, ply), (jv.comentario || '').trim(), true);
    avanzar();
  }
  // Atrás: mientras miras, y también desde la pregunta si aún no has intentado nada
  // (vuelves a mirar y luego avanzas otra vez hasta ella)
  const puedeAtras = () => !terminado && ply > inicio && (ply < ver || (ply === ver && intentos === 0 && !errores));
  function verAnterior() {
    if (!puedeAtras()) return;
    clearTimeout(espera); ideas = [];
    ply--;
    ponerPosicion(formasEn(ply));
    alVer(ply > 0 ? etiquetaJugada(ej, ply) : '', ply > inicio ? (ej.jugadas[ply - 1].comentario || '').trim() : '', false, { atras: true, alInicio: ply === inicio });
  }
  // Mirar atrás (ejercicios): en tu turno, ‹ › pasan por las jugadas de antes sin tocar el ejercicio.
  // El tablero solo se mira; tocarlo, o › hasta el final, te devuelve a tu posición para jugar.
  let mirando = null;
  const puedeMirar = () => mirarAtras && !imaginando() && !ocupado && !terminado && !espera && ply > 0 && ply < ultima && ply >= ver && turnoEn(ply) === color;
  function mirar(paso) {
    if (mirando === null && !puedeMirar()) return;
    const k = Math.max(0, Math.min(ply, (mirando ?? ply) + paso));
    if (k === ply) return volverDeMirar();
    mirando = k;
    const fen = fenDe(ej, k), j = k ? ej.jugadas[k - 1] : null;
    api.set({ fen, turnColor: colorDe(fen), lastMove: j ? [j.uci.slice(0, 2), j.uci.slice(2, 4)]  : undefined, check: reglas(fen).inCheck() ? colorDe(fen) : false,
      movable: { color: undefined, dests: new Map() } });
    api.setAutoShapes([]); tocada = null; marcar(null);
    if (j && paso > 0) sonidoDe(j.san);
    alMirar({ k, jugada: k ? etiquetaJugada(ej, k) : 'antes de ' + etiquetaJugada(ej, 1) });
  }
  function volverDeMirar() {
    if (mirando === null) return;
    mirando = null; sonado = ply; ponerPosicion([]);
    alMirar(null);
  }
  const tecla = e => {
    if (!contenedor.isConnected) return document.removeEventListener('keydown', tecla);
    if (terminado || ocupado || e.target.closest?.('input, textarea, select, [contenteditable]')) return;
    if (mirarAtras && ply >= ver && (mirando !== null || puedeMirar()) && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      if (e.key === 'ArrowRight' && mirando === null) return;
      e.preventDefault(); mirar(e.key === 'ArrowLeft' ? -1 : 1); return;
    }
    if (e.key === 'ArrowLeft') { if (puedeAtras()) { e.preventDefault(); verAnterior(); } return; }
    if (ply >= ver) return;
    if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') { e.preventDefault(); verSiguiente(); }
    else if (e.key === 'End') { e.preventDefault(); verHastaPregunta(); }
  };
  if (ver > ply || mirarAtras) document.addEventListener('keydown', tecla);
  avanzar();
  return {
    cerrar: () => { cerrado = true; clearTimeout(espera); document.removeEventListener('keydown', tecla); cerrar(); },
    imaginando, faltan: () => (imaginando() ? Math.ceil((plyPreg - vis) / 2) : 0),
    ensenarUna: async () => { if (imaginando() && !ocupado) await desfile(Math.min(plyPreg, vis + 2)); },
    verSiguiente, verHastaPregunta, verAnterior, puedeAtras,
    mirar, volverDeMirar, puedeMirar, mirando: () => mirando,
    viendo: () => ply < ver && !terminado,
    pista, pistaTablero, castigar, trasCastigo, ensenarLinea, libre, ej: () => ej, explicar,
    ply: () => ply,
    total: () => ultima,
    // Dejarlo sin contar: ni acierto ni fallo. Se queda la posición, con la buena marcada
    dejar() {
      volverDeMirar(); if (ocupado || terminado) return false;
      clearTimeout(espera); vis = ply; terminado = true;
      ponerPosicion([flechaBuena()]); return true;
    },
    noLoSe() {
      volverDeMirar();
      if (ocupado || terminado || aprender || ply >= ultima || ply < ver || turnoEn(ply) !== color) return;
      errores++;
      ensenar();
    },
  };
}

// ---------------------------------------------------------------------
//  CALCULAR UNA VARIANTE: el tablero no se mueve. Tocas tus jugadas y las del rival, y se van
//  apuntando en una posición que no se ve. Corregir y enseñar lo hace app.js con mostrar().
//  previas: medias jugadas antes de la pregunta en las que se queda el tablero (previsualizar)
//  alCambiar(movs) al apuntar o quitar · alImposible() si la jugada no se puede hacer
// ---------------------------------------------------------------------
export function crearCalculoVariante(contenedor, ej, { color = 'white', inicio = 0, previas = 0, pedirPromocion, alCambiar = () => {}, alImposible = () => {}, arriba = null } = {}) {
  contenedor.innerHTML = '<div class="tablero"></div>';
  let vis = Math.max(0, inicio - previas), movs = [], activo = true, escribiendo = false, cerrado = false, apagar = null;
  const real = () => (movs.length ? movs.at(-1).fen : fenDe(ej, inicio));
  const { api, cerrar } = montar(contenedor.querySelector('.tablero'), {
    fen: fenDe(ej, vis), orientation: color, turnColor: colorDe(fenDe(ej, vis)),
    movable: { free: false, color: undefined, dests: new Map() },
    draggable: { enabled: false }, selectable: { enabled: false }, drawable: { enabled: true, eraseOnClick: true },
  }, { caja: contenedor.closest('.rep-tarjeta') || null, arriba, abajo: () => (document.querySelector('.rep-accion')?.offsetHeight || 0) + 10,
    alAjustar: (lado, lateral) => contenedor.closest('.rep-tarjeta')?.classList.toggle('con-columna', lateral) });
  const toques = capaToques(contenedor.querySelector('.tablero'), api, color, {
    libre: () => activo,
    vacia: sq => { efecto('imposible'); alImposible({ o: sq }); }, fina: (o, d, cerca) => destinoFino(reglas(real()), o, d, cerca),
    esSuya: sq => { const c = reglas(real()); return c.get(sq)?.color === c.turn(); },
    async intentar(o, d) {
      const c = reglas(real()), p = c.get(o);
      if (!destinos(c).get(o)?.includes(d)) { efecto('imposible'); return alImposible({ o, d, pieza: p?.type }); }
      let promotion;
      if (p?.type === 'p' && (d[1] === '8' || d[1] === '1')) {
        activo = false; promotion = pedirPromocion ? await pedirPromocion(p.color === 'w' ? 'white' : 'black') : 'q'; activo = true;
        if (!promotion || cerrado) return;
      }
      apuntar(c.move({ from: o, to: d, promotion }), c.fen());
      toques.marcar(o, d);   // un destello en las dos casillas: el toque ha entrado
      clearTimeout(apagar); apagar = setTimeout(() => { if (!cerrado) toques.marcar(); }, 350);
    },
  });
  toques.capa.addEventListener('pointerdown', () => clearTimeout(apagar), true);
  function apuntar(m, fen) {
    movs.push({ uci: m.from + m.to + (m.promotion || ''), san: m.san, fen, comentario: '', formas: [] });
    efecto('apuntada'); alCambiar(movs);
  }
  // Una posición en el tablero (la que sea): la última jugada marcada y sus flechas
  function mostrar(fen, { uci = null, san = null, formas = [] } = {}) {
    if (cerrado) return;
    const c = reglas(fen), t = colorDe(fen);
    api.set({ fen, turnColor: t, lastMove: uci ? [uci.slice(0, 2), uci.slice(2, 4)] : undefined, check: c.inCheck() ? t : false });
    toques.marcar(); api.setAutoShapes(formas);
    if (san) sonidoDe(san);
  }
  const enVis = () => { const j = vis ? ej.jugadas[vis - 1] : null; return [fenDe(ej, vis), { uci: j?.uci }]; };
  mostrar(...enVis());
  return {
    cerrar: () => { cerrado = true; clearTimeout(apagar); cerrar(); },
    movs: () => movs, visto: () => vis, tocaA: () => (colorDe(real()) === color ? 'yo' : 'rival'),
    faltan: () => Math.ceil((inicio - vis) / 2), acabada: () => reglas(real()).isGameOver(),
    recortar(n) { movs = movs.slice(0, n); toques.marcar(); alCambiar(movs); },
    meter(uci) { const c = reglas(real()); apuntar(c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || undefined }), c.fen()); },
    // pensar(true): el tablero quieto, para tocar · pensar(false): solo se mira
    pensar(si) { activo = si; toques.capa.hidden = !si || escribiendo; if (si) mostrar(...enVis()); },
    fen: real,
    // escribir(true): las jugadas se teclean y el tablero solo se mira
    escribir(si) { escribiendo = si; toques.capa.hidden = !activo || si; },
    async ensenarUna() {
      activo = false;
      for (const hasta = Math.min(inicio, vis + 2); vis < hasta;) { vis++; const [f, o] = enVis(); mostrar(f, { ...o, san: ej.jugadas[vis - 1].san }); await new Promise(r => setTimeout(r, 420)); if (cerrado) return; }
      activo = true;
    },
    marcarPieza: sq => api.setAutoShapes([circuloPista(sq)]),
    mostrar,
  };
}

// ---------------------------------------------------------------------
//  JUGAR CONTRA EL MOTOR: un tablero libre (todas las jugadas legales) para tu bando.
//  La partida la lleva jugar.js; aquí solo el tablero, tus jugadas y los dibujos.
//  alMover(uci) cuando juegas (con la coronación ya elegida). poner({ fen, ultima, mio, formas })
// ---------------------------------------------------------------------
export function crearTableroJuego(contenedor, { fen = FEN_INICIAL, orientacion = 'white', color = 'white', alMover = () => {}, pedirPromocion = null, caja = null, abajo = () => 0, abajoLateral = null, alAjustar = null } = {}) {
  contenedor.innerHTML = '<div class="tablero"></div>';
  let actual = fen, tocada = null, bando = color, guia = null, fija = null;   // fija: la jugada elegida, aún sin mover (6.42.0)
  const { api, cerrar } = montar(contenedor.querySelector('.tablero'), {
    fen, orientation: orientacion, turnColor: colorDe(fen),
    movable: { free: false, color: undefined, dests: new Map(), showDests: !efectos.casillas, events: { after: mover } },
    // Jugada anticipada (como en Lichess): mientras piensa el rival, mueves y queda marcada; sale al instante
    premovable: { enabled: true, showDests: true, castle: true }, draggable: { enabled: true }, selectable: { enabled: true }, drawable: { enabled: true, eraseOnClick: true },
    events: { select: tocar, move: () => marcar(null) },
  }, { caja, abajo, abajoLateral, alAjustar });
  const mia = k => { const c = api.state.pieces.get(k)?.color, m = api.state.movable.color; return !!c && (m === 'both' || c === m); };
  function marcar(key) {
    if (!efectos.casillas && !fija) return;
    const st = api.state, m = new Map(fija ? [[fija.slice(0, 2), 'mdp-fija'], [fija.slice(2, 4), 'mdp-fija']] : []);
    const dests = efectos.casillas && key && st.movable?.color && mia(key) ? st.movable.dests?.get(key) : null;
    if (dests?.length) { m.set(key, 'mdp-sel'); for (const d of dests) m.set(d, st.pieces.has(d) ? 'mdp-cap' : 'mdp-dest'); }
    api.state.highlight.custom = m; api.state.dom.redraw();
  }
  function tocar(key) {
    const antes = tocada;
    setTimeout(() => {
      const st = api.state; if (!st?.movable) return;
      const dests = st.movable.dests;
      const sigueAhi = antes && mia(antes);
      if (sigueAhi && antes !== key && dests?.get(antes)?.includes(key)) { tocada = null; marcar(null); api.move(antes, key); mover(antes, key); return; }
      tocada = antes === key ? null : st.selected || (dests?.has(key) ? key : null);
      marcar(tocada);
    }, 0);
  }
  async function mover(orig, dest) {
    const ch = reglas(actual), pieza = ch.get(orig);
    let promo = '';
    if (pieza?.type === 'p' && (dest[1] === '8' || dest[1] === '1')) {
      promo = pedirPromocion ? await pedirPromocion(bando === 'both' ? colorDe(actual) : bando) : 'q';
      if (!promo) { poner({ fen: actual, mio: true, ambos: bando === 'both' }); return; }   // cancelada: la pieza vuelve
    }
    try { ch.move({ from: orig, to: dest, promotion: promo || undefined }); } catch { poner({ fen: actual, mio: true, ambos: bando === 'both' }); return; }
    api.set({ movable: { color: undefined, dests: new Map() } });
    alMover(orig + dest + promo);
  }
  let ultimoMio = false;
  // Con «solo», las demás piezas no se mueven del sitio: el toque no llega al tablero
  const vigilar = e => {
    if (!guia) return; const t = e.touches?.[0] || e, k = api.getKeyAtDomPos([t.clientX, t.clientY]);
    if (!k || k === guia.orig || (k === guia.dest && (tocada === guia.orig || api.state.selected === guia.orig))) return;
    e.stopPropagation(); e.preventDefault(); if (k !== guia.dest) guia.alFallar?.(k);
  };
  for (const t of ['mousedown', 'touchstart']) contenedor.addEventListener(t, vigilar, { capture: true, passive: false });
  // anticipar: es el turno del rival y puedes dejar marcada tu jugada
  // (6.36.0) ambos: se mueven las piezas de los dos (para analizar) · solo: { orig, dest, alFallar }, la única jugada que se deja hacer
  function poner({ fen: f = actual, ultima = null, mio = false, anticipar = false, formas = [], ambos = false, solo = null, elegida = null } = {}) {
    if (fija && !elegida && !efectos.casillas) api.state.highlight.custom = new Map(); fija = elegida; actual = f; ultimoMio = mio; bando = ambos ? 'both' : color; guia = solo;
    const ch = reglas(f), turno = colorDe(f);
    if (!mio && !anticipar) api.cancelPremove();
    api.set({ fen: f, turnColor: turno, lastMove: ultima ? [ultima.slice(0, 2), ultima.slice(2, 4)] : undefined, check: ch.inCheck() ? turno : false,
      movable: { color: mio || anticipar ? bando : undefined, dests: solo ? new Map([[solo.orig, [solo.dest]]]) : mio ? destinos(ch) : new Map() } });
    tocada = null; marcar(null);
    api.setAutoShapes(formas);
    // Te toca y tenías una jugada anticipada: sale ya (si ya no es legal, se borra sola)
    if (mio && api.state.premovable.current) setTimeout(() => { if (actual === f && ultimoMio) { if (!api.playPremove()) api.cancelPremove(); } }, 0);
  }
  return {
    poner,
    sonar: san => sonidoDe(san),
    formas: f => api.setAutoShapes(f || []),
    girar: () => api.toggleOrientation(),
    ponerBando: c => { color = c; api.set({ orientation: c }); },   // (6.38.0) el medio juego: el bando se elige con el tablero delante
    quitarAnticipada: () => api.cancelPremove(),
    mio: () => ultimoMio,
    cerrar,
  };
}

// ---------------------------------------------------------------------
//  Diagrama fijo (para imprimir): casillas, piezas de Lichess y flechas
// ---------------------------------------------------------------------
const ROLES = { k: 'king', q: 'queen', r: 'rook', b: 'bishop', n: 'knight', p: 'pawn' };
const COLOR_FLECHA = { green: '#15781b', red: '#882020', blue: '#003088', yellow: '#e68f00' };
export function diagrama(ej, { orientacion = 'white', ply = 0 } = {}) {
  const fen = fenDe(ej, ply);
  const filas = fen.split(' ')[0].split('/').map(f => f.replace(/\d/g, n => '.'.repeat(+n)));
  const blancas = orientacion === 'white';
  let celdas = '';
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const ch = filas[blancas ? r : 7 - r][blancas ? c : 7 - c];
    const pieza = ch && ch !== '.' ? `<piece class="${ROLES[ch.toLowerCase()]} ${ch === ch.toUpperCase() ? 'white' : 'black'}"></piece>` : '';
    celdas += `<i class="${(r + c) % 2 ? 'os' : 'cl'}">${pieza}</i>`;
  }
  const centro = k => {
    const f = k.charCodeAt(0) - 97, n = +k[1];
    return [(blancas ? f : 7 - f) + 0.5, (blancas ? 8 - n : n - 1) + 0.5];
  };
  let svg = '';
  for (const f of formasDe(ej, ply)) {
    const color = COLOR_FLECHA[f.brush] || COLOR_FLECHA.green;
    const [x1, y1] = centro(f.orig);
    if (!f.dest) { svg += `<circle cx="${x1}" cy="${y1}" r="0.44" fill="none" stroke="${color}" stroke-width="0.08" opacity=".85"/>`; continue; }
    const [x2, y2] = centro(f.dest);
    const d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
    const xf = x2 - ux * 0.32, yf = y2 - uy * 0.32;
    svg += `<line x1="${x1}" y1="${y1}" x2="${xf}" y2="${yf}" stroke="${color}" stroke-width="0.16" stroke-linecap="round" opacity=".8"/>` +
      `<polygon points="${x2},${y2} ${xf - uy * 0.22},${yf + ux * 0.22} ${xf + uy * 0.22},${yf - ux * 0.22}" fill="${color}" opacity=".8"/>`;
  }
  return `<div class="diagrama cg-wrap"><div class="dg-casillas">${celdas}</div><svg viewBox="0 0 8 8" class="dg-flechas">${svg}</svg></div>`;
}

// Jugadas en notación, con sus comentarios (para imprimir o exportar)
export function textoJugadas(ej) {
  if (!ej.jugadas.length) return '';
  const p = ej.fen0.split(' ');
  let turno = p[1], num = parseInt(p[5], 10) || 1, html = '';
  ej.jugadas.forEach((j, i) => {
    if (turno === 'w') html += `<b>${num}.</b>`;
    else if (i === 0 || ej.jugadas[i - 1].comentario || ej.jugadas[i - 1].alt?.length) html += `<b>${num}…</b>`;
    html += `${esc(verSan(j.san))} `;
    if (j.comentario) html += `<i>${conFuentes(j.comentario)}</i> `;
    for (const v of j.alt || []) html += `<span class="lj-alt">(${esc(textoSecuencia(v, turno, num))})</span> `;
    if (turno === 'b') num++;
    turno = turno === 'w' ? 'b' : 'w';
  });
  return html.trim();
}

export { esc as escapar };

// ---------------------------------------------------------------------
//  ¿Qué tipo de error fue? Una pista para sugerir la ficha al convertir los errores de Lichess.
//  fen: la posición antes de tu jugada · jugada: la que hiciste · mejor: la de Stockfish (SAN).
//  'doble' (la buena atacaba dos piezas), 'colgada' (comía algo sin defensa), 'enroque' (moviste
//  un peón delante de tu rey enrocado), 'directa' (la buena era un jaque o una captura) o null.
// ---------------------------------------------------------------------
const VALOR_P = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
export function motivoError(fen, jugada, mejor) {
  let best = null, tras = null;
  try { tras = reglas(fen); best = tras.move(mejor); } catch (e) { best = null; }
  const yo = fen.split(' ')[1], rival = yo === 'w' ? 'b' : 'w';
  if (best) {
    let atacadas = [];
    try {
      const f = tras.fen().split(' '); f[1] = yo; f[3] = '-';
      atacadas = reglas(f.join(' ')).moves({ square: best.to, verbose: true }).filter(m => m.captured && VALOR_P[m.captured] >= 3).map(m => m.to);
    } catch (e) { /* posición rara: sin ataque doble */ }
    if (tras.inCheck()) atacadas.push('rey');
    if (new Set(atacadas).size >= 2) return 'doble';
    if (best.captured && VALOR_P[best.captured] >= 3) { try { if (!tras.isAttacked(best.to, rival)) return 'colgada'; } catch (e) { /* sin isAttacked */ } }
  }
  // Tu jugada: un peón delante de tu rey enrocado (f, g, h con el rey en g/h; a, b, c con el rey en a/b/c)
  try {
    const c = reglas(fen), m = c.move(jugada);
    if (m && m.piece === 'p' && !m.captured) {
      const filas = c.board().flat().filter(Boolean), rey = filas.find(x => x.type === 'k' && x.color === yo);
      const fr = rey?.square?.[0], fp = m.from[0];
      if (fr && ((/[gh]/.test(fr) && /[fgh]/.test(fp)) || (/[abc]/.test(fr) && /[abc]/.test(fp)))) return 'enroque';
    }
  } catch (e) { /* jugada que no cuadra */ }
  if (best && (best.captured || /[+#]/.test(best.san))) return 'directa';
  return null;
}

// ---------------------------------------------------------------------
//  FLECHAS AUTOMÁTICAS, con el código de colores de MdP y solo con las reglas del tablero
//  (sin motor): la jugada, verde si va a una casilla segura y roja si captura o se entrega
//  (sacrificio); y lo que la pieza ataca al llegar: roja si da jaque o ataca algo sin defensa,
//  amarilla si amenaza algo defendido que vale al menos lo mismo. Como mucho 3 por jugada.
//  La azul (planes) la pones tú.
// ---------------------------------------------------------------------
const VALOR_FL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
export function flechasAuto(fen, uci) {
  let c, m;
  try { c = reglas(fen); m = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || 'q' }); } catch { return []; }
  if (!m) return [];
  const yo = m.color, el = yo === 'w' ? 'b' : 'w';
  const seEntrega = c.isAttacked(m.to, el) && !c.isAttacked(m.to, yo);
  const formas = [{ orig: m.from, dest: m.to, brush: m.captured || seEntrega ? 'red' : 'green' }];
  const extra = [];
  if (c.inCheck()) {   // jaque: al rey
    const rey = c.board().flat().find(p => p && p.type === 'k' && p.color === el);
    if (rey) extra.push({ v: 1000, f: { orig: m.to, dest: rey.square, brush: 'red' } });
  } else {
    // Lo que ataca la pieza desde su casilla nueva: en la misma posición, como si volviera a mover ella
    const partes = c.fen().split(' '); partes[1] = yo; partes[3] = '-';
    let c2 = null; try { c2 = reglas(partes.join(' ')); } catch { c2 = null; }
    for (const x of c2 ? c2.moves({ square: m.to, verbose: true }).filter(x => x.captured && x.captured !== 'k') : []) {
      const defendida = c.isAttacked(x.to, el), v = VALOR_FL[x.captured];
      if (!defendida) extra.push({ v: v + 50, f: { orig: m.to, dest: x.to, brush: 'red' } });
      else if (v >= VALOR_FL[m.piece]) extra.push({ v, f: { orig: m.to, dest: x.to, brush: 'yellow' } });
    }
  }
  const vistos = new Set();
  for (const { f } of extra.sort((a, b) => b.v - a.v)) {
    if (formas.length >= 3 || vistos.has(f.dest)) continue;
    vistos.add(f.dest); formas.push(f);
  }
  return formas;
}
// Pone flechas automáticas en las jugadas de un bando ('w' | 'b') que no tengan dibujo tuyo.
// Devuelve cuántas jugadas ha completado.
export function completarFlechas(ej, lado, desde = 0) {
  let n = 0;
  ej.jugadas.forEach((j, k) => {
    if (k < desde || j.formas?.length) return;
    const fen = fenDe(ej, k);
    if (fen.split(' ')[1] !== lado) return;
    const f = flechasAuto(fen, j.uci);
    if (f.length) { j.formas = f; n++; }
  });
  return n;
}
// Lo revisado en Lichess sobre lo que había en MdP: manda la línea principal de Lichess; tus
// comentarios, dibujos y «otras jugadas buenas» se conservan mientras la línea siga igual hasta
// esa jugada (desde la primera jugada distinta, lo nuevo llega sin comentario). Los comentarios
// se escriben en MdP, no en Lichess. → { ej, cambia, desde }
export function fusionarRevision(viejo, pgnLichess) {
  const nuevo = dePgn(pgnLichess);
  if (!nuevo.jugadas.length && viejo.jugadas.length) return { ej: viejo, cambia: false, desde: -1 };
  if (fenClave4(nuevo.fen0) !== fenClave4(viejo.fen0)) return { ej: viejo, cambia: false, desde: -1, otraPosicion: true };
  let k = 0;
  while (k < viejo.jugadas.length && k < nuevo.jugadas.length && viejo.jugadas[k].san === nuevo.jugadas[k].san) k++;
  const cambia = k !== viejo.jugadas.length || k !== nuevo.jugadas.length;
  const ej = { ...viejo, jugadas: [...viejo.jugadas.slice(0, k), ...nuevo.jugadas.slice(k).map(j => ({ san: j.san, uci: j.uci, fen: j.fen, comentario: '', formas: [] }))] };
  return { ej, cambia, desde: cambia ? k : -1 };
}
const fenClave4 = f => String(f || '').split(' ').slice(0, 4).join(' ');

// =====================================================================
//  MdP · sinred.js — «ABRIENDO SIN RED» (6.34.0; vidas, premios y final, 6.35.0)
//  El juego de las aperturas: 15 jugadas por instinto contra Stockfish. Un peón avanza por un camino de 15 casillas;
//  si te quedas claramente peor, se cae y sale el de reserva. Al caer el segundo, se acaba (en el reto del día solo hay uno).
//  Premios: la forma dice si te han tirado (copa, con el primer peón; medalla, con el de reserva) y el color, cómo acabas.
//  · #/sin-red (la sala) · /blancas · /negras · /reto (el del día, igual para todos)
//  · #/sin-red/seguir: «Seguir por aquí», desde una línea tuya, con la ropa de siempre y sin puntuar.
//  Se guarda en ajustes.sinRed = { partidas: [{ id, f, c, j, h, x, p, a, e, pr, m, … }], album: { apertura: … }, retos: { día: … } }.
//  p: 'oro' | 'plata' | 'bronce' (copas) · 'm-oro'… (medallas) · e: cómo acabas, desde tu lado · pr: precisión · m: cómo te caíste
//  #/juego: sus estadísticas (Mi progreso, botón de arriba).
//  No cuenta en el Elo, ni en el repaso, ni en las demás estadísticas.
//  by Manuel Esteve
// =====================================================================
import * as D from './datos.js';
import * as M from './motor.js';
import * as APL from './aperturas.js';
import * as MU from './musica.js';
import { reglas } from './freestyle.js';
import { juzgar, barraDe } from './calculo.js';
import { crearGrafica } from './grafica.js';
import { crearTableroJuego, conColumna, barraVertical, verSan, signoEn, efecto, textoSecuencia, aPgn, diagrama, FEN_INICIAL, escapar as esc } from './tablero.js';
import { MAX_POR_COLOR, deArriba } from './repertorio.js';

let C = null;
export function iniciar(ctx) { C = ctx; }

export const TOPE = 15;
const AVISO = 50, ROJO = 100, FIN = 150, MARGEN_NEGRAS = 30, SUELTA = 50;   // centipeones; SUELTA: lo más que puede ceder el rival en una jugada
const limites = c => { const m = c === 'black' ? MARGEN_NEGRAS : 0; return { ambar: -(AVISO + m), rojo: -(ROJO + m), fin: -(FIN + m) }; };
const pausa = ms => new Promise(ok => setTimeout(ok, ms));
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const peones = cp => (Math.abs(cp) >= 9000 ? 'mate' : `${cp > 0 ? '+' : cp < 0 ? '−' : ''}${(Math.abs(cp) / 100).toFixed(1).replace('.', ',')}`);
// La familia de la apertura; «Peón de rey» y «Peón de dama» no dicen nada, y ahí se usa el apellido
const base = n => { const [f, r] = String(n || '').split(':').map(x => x.trim()); return /Pawn Game$/.test(f) && r ? r.split(',')[0] : f; };
const letra = c => (c === 'white' ? 'w' : 'b');
const etiqueta = (js, k) => `${Math.floor(k / 2) + 1}${k % 2 ? '…' : '.'}${verSan(js[k].san)}`;
const desdeBlancas = (ev, color) => (color === 'white' ? ev : -ev);

// ---------------------------------------------------------------------
//  EL RETO DEL DÍA: una apertura distinta cada día, la misma para todos. [cómo se dice, tu color, las jugadas, el plan del rival]
//  El plan: sus jugadas típicas, por orden, para cuando no quedan variantes con nombre (js/reto-libro.json) en sus cinco primeras.
// ---------------------------------------------------------------------
const RETOS = [
  ['a la Escandinava', 'white', 'e4 d5', 'Qxd5 Nf6 Qa5 c6 Bf5 Nxd5 e6 Nbd7'],
  ['al Gambito de Rey', 'black', 'e4 e5 f4', 'Nf3 Bc4 O-O d4 Nc3 d3 fxe5'],
  ['a la Siciliana', 'white', 'e4 c5', 'd6 Nc6 cxd4 Nf6 a6 e6 g6 Bg7'],
  ['a la Italiana', 'black', 'e4 e5 Nf3 Nc6 Bc4', 'c3 d3 O-O Re1 Nbd2 Bb3 h3'],
  ['a la Francesa', 'white', 'e4 e6', 'd5 c5 Nc6 Nf6 Qb6 Bd7 Be7 Nge7'],
  ['al Trompowsky', 'black', 'd4 Nf6 Bg5', 'e3 Bxf6 Nd2 c3 Bd3 Ngf3 O-O'],
  ['a la Caro-Kann', 'white', 'e4 c6', 'd5 Bf5 e6 dxe4 cxd5 Nf6 Nd7 Be7'],
  ['a la Escocesa', 'black', 'e4 e5 Nf3 Nc6 d4', 'Nxd4 Nc3 Be3 Bc4 Nxc6 O-O Be2'],
  ['a la Petrov', 'white', 'e4 e5 Nf3 Nf6', 'd6 Nxe4 d5 Bd6 O-O Nc6 Be7'],
  ['al Orangután', 'black', 'b4', 'Bb2 b5 e3 Nf3 c4 a4 Be2'],
  ['a la Holandesa', 'white', 'd4 f5', 'Nf6 e6 g6 Bg7 d6 Be7 O-O d5'],
  ['a la Vienesa', 'black', 'e4 e5 Nc3', 'Bc4 d3 f4 g3 Bg2 Nf3 O-O'],
  ['a la Pirc', 'white', 'e4 d6', 'Nf6 g6 Bg7 O-O c6 Nbd7 a6'],
  ['al Londres', 'black', 'd4 d5 Bf4', 'e3 Nf3 c3 Nbd2 Bd3 h3 O-O'],
  ['al gambito Budapest', 'white', 'd4 Nf6 c4 e5', 'Ng4 Nc6 Bb4+ Bc5 Qe7 Ngxe5 O-O d6'],
  ['a la Inglesa', 'black', 'c4', 'Nc3 g3 Bg2 Nf3 d3 O-O Rb1'],
  ['a la Berlinesa', 'white', 'e4 e5 Nf3 Nc6 Bb5 Nf6', 'Nxe4 Nd6 dxc6 Nf5 Be7 O-O d6 Bc5'],
  ['a la Grob', 'black', 'g4', 'Bg2 c4 h3 Qb3 Nc3 d3 e3 g5'],
  ['a la Alekhine', 'white', 'e4 Nf6', 'Nd5 d6 Nb6 Bg4 dxe5 Nc6 g6 e6 Nfd7'],
  ['al Gambito de Dama', 'black', 'd4 d5 c4', 'Nc3 Nf3 Bg5 e3 Bd3 O-O Rc1 Bxc4'],
  ['al gambito letón', 'white', 'e4 e5 Nf3 f5', 'Qf6 fxe4 Nf6 Qg6 Nc6 d6 d5 Bc5'],
  ['a la Bird', 'black', 'f4', 'Nf3 e3 b3 Bb2 Be2 O-O d4'],
  ['a la India de Rey', 'white', 'd4 Nf6 c4 g6', 'Bg7 d6 O-O e5 Nbd7 Nc6 c6 a6'],
  ['a la Española', 'black', 'e4 e5 Nf3 Nc6 Bb5', 'Ba4 O-O d3 c3 Re1 Bb3 h3 Bxc6'],
  ['al gambito Englund', 'white', 'd4 e5', 'Nc6 Qe7 d6 Nge7 f6 Qb4+ Bc5'],
  ['al Ataque Fegatello', 'black', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5', 'exd5 Bb5+ d3 Be2 Nf3 O-O Nc3'],
  ['a la Nimzoindia', 'white', 'd4 Nf6 c4 e6 Nc3 Bb4', 'O-O d5 c5 b6 Bb7 Bxc3 d6 Nc6'],
  ['a la Larsen', 'black', 'b3', 'Bb2 e3 Nf3 Be2 O-O d4 c4 Bb5'],
  ['a la Philidor', 'white', 'e4 e5 Nf3 d6', 'Nf6 Nbd7 Be7 O-O c6 exd4 h6'],
  ['al Blackmar-Diemer', 'black', 'd4 d5 e4', 'Nc3 f3 Nxf3 Bc4 Bg5 O-O Bd3'],
  ['a la Moderna', 'white', 'e4 g6', 'Bg7 d6 a6 c6 Nd7 b5 Nf6'],
  ['a los Cuatro Caballos', 'black', 'e4 e5 Nf3 Nc6 Nc3 Nf6', 'Bb5 O-O d3 d4 Bg5 Nd5 Bc4'],
  ['al gambito Benko', 'white', 'd4 Nf6 c4 c5 d5 b5', 'a6 Bxa6 d6 g6 Bg7 O-O Nbd7 axb5'],
  ['al gambito danés', 'black', 'e4 e5 d4 exd4 c3', 'Bc4 Nxc3 Bxb2 Nf3 O-O Nc3 Qb3'],
  ['a la Eslava', 'white', 'd4 d5 c4 c6', 'Nf6 dxc4 Bf5 e6 Nbd7 a6 Bb4 Be7'],
  ['a la Réti', 'black', 'Nf3', 'c4 g3 Bg2 O-O b3 Bb2 d3 d4'],
  ['a la defensa Barnes', 'white', 'e4 f6', 'e6 g6 c6 d6 d5 Nh6 Bg7 Nf7 O-O Ne7 Nc6'],
  ['a la Ponziani', 'black', 'e4 e5 Nf3 Nc6 c3', 'd4 d5 Bb5 Qa4 Bd3 e5 O-O'],
  ['a la Grünfeld', 'white', 'd4 Nf6 c4 g6 Nc3 d5', 'Nxd5 Nxc3 Bg7 c5 O-O Nc6 dxc4'],
  ['a la apertura Barnes', 'black', 'f3', 'e4 e3 c3 Ne2 d4 g3 Bg2 Nh3 Nf2 O-O Nc3'],
  ['al gambito Elefante', 'white', 'e4 e5 Nf3 d5', 'e4 Bd6 dxe4 Nf6 Qe7 O-O Nc6 Bg4'],
  ['al sistema Colle', 'black', 'd4 d5 Nf3 Nf6 e3', 'Bd3 c3 Nbd2 O-O e4 Qe2 Re1 dxc5'],
  ['al Gambito de Dama Aceptado', 'white', 'd4 d5 c4 dxc4', 'e6 Nf6 c5 a6 b5 Be7 O-O cxd4 Bb7 Nc6'],
];
// (6.35.0) EL PESCADO TROLL, idea de Manuel: uno de cada siete días, Stockfish empieza haciendo el payaso, como Carlsen,
// con una o dos jugadas malísimas, y después va a tope. [cómo se dice, tu color, sus payasadas]
const TROLL = [['al Gambito de Rey Troll', 'black', 'e4 Ke2'], ['a la Caro-Troll', 'white', 'f6 Kf7'], ['al Trolpowsky', 'black', 'h4 a4'], ['a la Nimzotroll', 'white', 'Na6 Nb8'],
  ['a la Apertura Trollinger', 'black', 'f3 Kf2'], ['a la Trollandesa', 'white', 'a5 h5'], ['al Ataque Voy-y-Vuelvo', 'black', 'Nh3 Ng1']];
const CICLO = RETOS.length + TROLL.length;   // 43 + 7 = 50 días
const dia = f => Math.round(Date.UTC(+f.slice(0, 4), +f.slice(5, 7) - 1, +f.slice(8, 10)) / 864e5);
export function retoDe(f) {
  const d = dia(f) % CICLO;
  if (d % 7 === 6) { const [nombre, color, malas] = TROLL[(d - 6) / 7]; return { f, nombre, color, jugadas: [], plan: malas.split(' '), troll: true }; }
  const [nombre, color, js, plan] = RETOS[(d - Math.floor(d / 7)) * 7 % RETOS.length];   // 43 es primo: salen todas antes de repetir
  return { f, nombre, color, jugadas: js.split(' '), plan: plan.split(' ') };
}
const fechaBonita = f => new Date(f + 'T12:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });
// Azar con semilla: en el reto, a las mismas jugadas, las mismas respuestas
function azarDe(texto) {
  let h = 2166136261; for (const ch of texto) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ---------------------------------------------------------------------
//  LO GUARDADO
// ---------------------------------------------------------------------
const datos = () => ({ partidas: [], album: {}, retos: {}, ...(C.ajustes().sinRed || {}) });
const guardar = async f => { const d = datos(), n = { partidas: [...d.partidas], album: { ...d.album }, retos: { ...d.retos } }; f(n); n.partidas = n.partidas.slice(-400); await C.guardarAjustes({ sinRed: n }); };
const esCopa = p => p === 'oro' || p === 'plata' || p === 'bronce', esMedalla = p => p === 'medalla' || /^m-/.test(p || '');
const colorDe = p => (p === 'medalla' ? 'bronce' : String(p || '').replace('m-', ''));   // las medallas de antes no tenían color
const premiosDe = (ps, es) => Object.fromEntries(['oro', 'plata', 'bronce'].map(c => [c, ps.filter(p => es(p.p) && colorDe(p.p) === c).length]));
export function resumen() {
  const d = datos(), ps = d.partidas, de = c => ps.filter(p => p.c === c), max = l => l.reduce((m, p) => Math.max(m, p.j), 0);
  const enteras = ps.filter(p => !p.q), media = enteras.length ? enteras.reduce((s, p) => s + p.j, 0) / enteras.length : null;
  let racha = 0; for (const p of [...enteras].reverse()) { if (!esCopa(p.p)) break; racha++; }
  const ap = new Map(); for (const p of enteras) { const n = base(p.a); if (!n) continue; if (!ap.has(n)) ap.set(n, []); ap.get(n).push(p.j); }
  const porAp = [...ap].map(([n, l]) => ({ n, veces: l.length, media: l.reduce((a, b) => a + b, 0) / l.length })).filter(x => x.veces > 1).sort((a, b) => b.media - a.media || b.veces - a.veces);
  const caidas = Array(TOPE + 1).fill(0); for (const p of enteras) if (p.k) caidas[Math.min(TOPE, p.k)]++;
  return { n: ps.length, record: { w: max(de('w')), b: max(de('b')) }, oros: { w: de('w').filter(p => p.p === 'oro').length, b: de('b').filter(p => p.p === 'oro').length },
    copas: premiosDe(ps, esCopa), medallas: premiosDe(ps, esMedalla), media, racha, porAp, caidas, album: d.album, retos: d.retos };
}

// ---------------------------------------------------------------------
//  DIBUJOS (6.35.0): copas y medallas. El oro, la más grande y con brillo; la plata, más sencilla; el bronce, pequeña,
//  cobriza y sin adornos. Las medallas llevan el peón dentro.
// ---------------------------------------------------------------------
const ESTRELLA = '<path class="e" d="M48 21l3.5 7.2 7.9 1.1-5.7 5.6 1.3 7.9-7-3.7-7 3.7 1.3-7.9-5.7-5.6 7.9-1.1z"/>', PEON = '<g class="pe"><circle cx="48" cy="50" r="6.4"/><path d="M40.5 57.5h15l-3 4c.6 5 3.6 8.5 7 11.500H36.500c3.4-3 6.4-6.5 7-11.500z"/></g>';
const DESTELLOS = '<path class="d" d="M12 8l1.8 4.7 4.7 1.8-4.7 1.800L12 21l-1.8-4.7-4.7-1.8 4.7-1.800zM85 60l1.5 3.7 3.7 1.5-3.7 1.500L85 70.400l-1.5-3.7-3.7-1.5 3.7-1.500z"/>';
const copa = c => `<svg class="sr-copa ${c}" viewBox="0 0 96 96" aria-hidden="true">${c === 'bronce'
  ? '<path class="a" d="M30 24H19c0 13 5 20 15 22M66 24h11c0 13-5 20-15 22"/><path class="c" d="M28 17h40v17c0 14-8 23-20 23s-20-9-20-23zM44 57h8v17h-8zM32 74h32v9H32z"/>'
  : `<path class="a" d="M26 20H12c0 18 6 27 19 29M70 20h14c0 18-6 27-19 29"/><path class="c" d="M25 12h46v20c0 18-9 29-23 29S25 50 25 32z"/><path class="b" d="M33 17v16c0 11 4 18 9 21"/><path class="c" d="M43 60h10v12H43zM32 72h32v7H32zM27 79h42v7H27z"/>${c === 'oro' ? ESTRELLA + DESTELLOS : ''}`}</svg>`;
const medalla = c => `<svg class="sr-copa medalla ${c}" viewBox="0 0 96 96" aria-hidden="true">${c === 'bronce' ? '<path class="r1" d="M37 8h22v28H37z"/>' : '<path class="r1" d="M30 6h16l8 32H40z"/><path class="r2" d="M66 6H50l-8 32h14z"/>'}
  ${c === 'oro' ? `<path class="c" d="${Array.from({ length: 32 }, (_, i) => { const r = i % 2 ? 27.5 : 32, g = i * Math.PI / 16; return `${i ? 'L' : 'M'}${(48 + r * Math.sin(g)).toFixed(1)} ${(61 - r * Math.cos(g)).toFixed(1)}`; }).join('')}z"/>` : '<circle class="c" cx="48" cy="61" r="28"/>'}${c === 'bronce' ? '' : '<circle class="b" cx="48" cy="61" r="22.5"/>'}${PEON}${c === 'oro' ? DESTELLOS : ''}</svg>`;
const premio = p => (esCopa(p) ? copa(p) : esMedalla(p) ? medalla(colorDe(p)) : '');
const nombrePremio = p => `${esCopa(p) ? 'Copa' : 'Medalla'} de ${colorDe(p)}`;
// El color, desde tu lado: oro, con ventaja (con negras, también igualando); plata, hasta medio peón por debajo; bronce, peor
const decimas = ev => Math.round(ev / 10) / 10;
const colorPremio = (ev, color) => { const d = decimas(ev); return d > .3 || (color === 'black' && d >= -.3) ? 'oro' : d >= -.5 ? 'plata' : 'bronce'; };
const comoSales = ev => { const d = decimas(ev); return d >= 90 ? 'dando mate' : d > 1 ? 'sales con clara ventaja' : d > .3 ? 'sales con ventaja' : d >= -.3 ? 'sales igualado' : d >= -.5 ? 'sales un poquito peor' : 'sales peor'; };
const pieza = (que, color) => `<piece class="${que} ${color}"></piece>`;

// ---------------------------------------------------------------------
//  LA TARJETA en Repertorio (arriba del todo) y el resumen en Mi progreso → Estudio
// ---------------------------------------------------------------------
export function tarjeta() {
  const r = resumen(), rec = Math.max(r.record.w, r.record.b);
  return `<a class="sr-puerta" href="#/sin-red"><span class="sr-puerta-txt"><b>Abriendo sin red</b><small>Sobrevive 15 jugadas por instinto</small>
      <span class="sr-puerta-pie"><i>¡Adelante!</i>${rec ? `<em>Tu récord: ${rec}</em>` : ''}</span></span>
    <span class="sr-puerta-cam cg-wrap" aria-hidden="true">${Array.from({ length: 6 }, (_, i) => `<i class="${i < 3 ? 'h' : ''}">${i === 3 ? pieza('pawn', 'white') : i === 5 ? '♛' : ''}</i>`).join('')}</span></a>`;
}
const coma = x => x.toFixed(1).replace('.', ',');
const vitrina = r => `<div class="sr-vitrina">${['oro', 'plata', 'bronce'].map(c => `<span>${copa(c)}<b>${r.copas[c]}</b><small>${c}</small></span>`).join('')}${['oro', 'plata', 'bronce'].map(c => `<span>${medalla(c)}<b>${r.medallas[c]}</b><small>${c}</small></span>`).join('')}</div>`;
const barrasCaidas = r => { const max = Math.max(1, ...r.caidas); return `<div class="sr-caidas"><div>${r.caidas.slice(1).map((n, i) => `<span title="Jugada ${i + 1}: ${n}"><i style="height:${Math.round(n / max * 100)}%"></i><small>${i + 1}</small></span>`).join('')}</div></div>`; };
function htmlEstadisticas(r) {
  return `<div class="sr-cifras">
      <div><b>${r.record.w || '–'}</b><span>récord ♔</span></div><div><b>${r.record.b || '–'}</b><span>récord ♚</span></div>
      <div><b>${r.media == null ? '–' : coma(r.media)}</b><span>jugadas de media</span></div><div><b>${r.racha}</b><span>copas seguidas</span></div></div>
    ${vitrina(r)}`;
}
// ---------------------------------------------------------------------
//  «JUEGO» (6.35.0): todas las estadísticas, en Mi progreso → Juego, y al final la puerta para jugar
// ---------------------------------------------------------------------
const COMO = { golpe: ['De un golpe', 'una jugada que pierde algo gordo'], mate: ['Por mate', 'no viste el mate'], poco: ['Poco a poco', 'varias jugadas flojas seguidas'], plan: ['Sin perder material', 'la posición se te hunde'] };
export function vJuego(v) {
  const r = resumen(), d = datos(), ent = d.partidas.filter(p => !p.q), hoy = C.hoy();
  const tarj = (t, h, sub = '') => `<section class="tarjeta jue"><h2>${t}</h2>${sub ? `<p class="nota">${sub}</p>` : ''}${h}</section>`;
  const cab = `<div class="cab-vista"><a href="#/progreso" class="btn-ico" aria-label="Volver">${C.ico('atras')}</a><h1>Juego</h1></div>`;
  if (!r.n) { v.innerHTML = `${cab}<p class="intro">Cuando juegues a «Abriendo sin red», aquí verás tus récords, tus copas y dónde te caes.</p>${tarjeta()}`; return; }
  const ult = ent.slice(-30), de = c => ent.filter(p => p.c === c), media = (l, f) => { const x = l.map(f).filter(y => y != null); return x.length ? x.reduce((a, b) => a + b, 0) / x.length : null; };
  // La escalada: hasta dónde llegaste en cada partida, con el color de su premio
  const escalada = `<div class="jue-esc" role="img" aria-label="Tus últimas ${ult.length} partidas">${ult.map(p => `<i class="${p.p ? (esCopa(p.p) ? 'co ' : 'me ') + colorDe(p.p) : ''}" style="height:${Math.max(5, Math.round(p.j / TOPE * 100))}%" title="${fechaBonita(p.f)}: ${p.j}${p.p ? ', ' + nombrePremio(p.p).toLowerCase() : ''}"></i>`).join('')}</div><div class="gb-eje"><span>${fechaBonita(ult[0].f)}</span><span>${fechaBonita(ult.at(-1).f)}</span></div>`;
  const llegan = Array.from({ length: TOPE }, (_, i) => Math.round(ent.filter(p => p.j >= i + 1).length / Math.max(1, ent.length) * 100));
  const camino = `<div class="jue-camino">${llegan.map((x, i) => `<span style="--x:${x}%" title="Jugada ${i + 1}: llegas limpio el ${x} %"><b>${x}</b><i></i><small>${i + 1}</small></span>`).join('')}</div>`;
  const lado = (c, t) => { const l = de(c), pr = media(l, p => p.pr), e = media(l, p => p.e); return `<div><h3>${t}</h3><p><b>${l.length}</b> ${l.length === 1 ? 'partida' : 'partidas'}</p><p><b>${l.length ? coma(media(l, p => p.j)) : '–'}</b> jugadas de media</p><p><b>${l.length ? Math.round(l.filter(p => p.p).length / l.length * 100) + ' %' : '–'}</b> de las veces llegas a la 15</p><p><b>${pr == null ? '–' : Math.round(pr) + ' %'}</b> de precisión</p>${e == null ? '' : `<p><b>${peones(desdeBlancas(e, c === 'w' ? 'white' : 'black'))}</b> al llegar</p>`}</div>`; };
  const ap = l => l.map(x => `<li><span>${esc(x.n)}<small>${x.veces} veces</small></span><i style="--x:${Math.round(x.media / TOPE * 100)}%"></i><b>${coma(x.media)}</b></li>`).join('');
  const mejores = r.porAp.slice(0, 5), peores = r.porAp.slice(5).slice(-5).reverse();
  // Los retos del día: cinco semanas, de lunes a domingo
  const h = new Date(hoy + 'T12:00'), lunes = (h.getDay() + 6) % 7, dias = Array.from({ length: 35 }, (_, i) => { const x = new Date(h); x.setDate(x.getDate() - lunes - 28 + i); return new Date(x - x.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); });
  const hechos = Object.values(r.retos), logrados = hechos.filter(x => x.p).length;
  const cal = `<div class="jue-cal">${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(x => `<small>${x}</small>`).join('')}${dias.map(f => { const x = r.retos[f]; return `<span class="${f > hoy ? 'fut' : x ? (x.p ? 'si' : 'no') : ''}${f === hoy ? ' hoy' : ''}" title="${fechaBonita(f)}: ${esc(retoDe(f).nombre)}${x ? (x.p ? `, ${nombrePremio(x.p).toLowerCase()}` : `, caíste en la ${x.k}`) : ''}">${x?.p ? premio(x.p) : x?.k ?? +f.slice(8)}</span>`; }).join('')}</div>`;
  const como = Object.keys(COMO).map(k => [k, ent.filter(p => p.m === k).length]).filter(x => x[1]), nComo = como.reduce((s, x) => s + x[1], 0), peor = r.caidas.indexOf(Math.max(...r.caidas));
  v.innerHTML = `${cab}<div class="jue-malla">
    ${tarj('Tus números', htmlEstadisticas(r))}
    ${tarj('La escalada', escalada, `Hasta dónde llegaste limpio en tus últimas ${ult.length === 1 ? 'partida' : `${ult.length} partidas`}.`)}
    ${tarj('El camino', camino, 'De cada 100 partidas, en cuántas pasas de cada casilla sin caerte.')}
    ${tarj('Blancas y negras', `<div class="jue-lados">${lado('w', '♔ Blancas')}${lado('b', '♚ Negras')}</div>`)}
    ${r.caidas.some(Boolean) ? tarj('Cómo te caes', `${barrasCaidas(r)}${como.length ? `<ul class="jue-como">${como.sort((a, b) => b[1] - a[1]).map(([k, n]) => `<li><b>${COMO[k][0]}</b> <small>${COMO[k][1]}</small><em>${Math.round(n / nComo * 100)} %</em></li>`).join('')}</ul>` : ''}`, `En qué jugada cae tu primer peón${ent.length > 4 ? `: sobre todo, en la <b>${peor}</b>` : ''}.`) : ''}
    ${tarj('Retos del día', cal, hechos.length ? `${hechos.length} ${hechos.length === 1 ? 'jugado' : 'jugados'} y ${logrados} ${logrados === 1 ? 'conseguido' : 'conseguidos'}. El número rojo es la jugada en la que caíste.` : 'Uno nuevo cada día, el mismo para todos.')}
    ${mejores.length ? tarj('Tus aperturas', `<div class="jue-aps"><div><h3>Las que mejor te salen</h3><ul>${ap(mejores)}</ul></div>${peores.length ? `<div><h3>Las que más te cuestan</h3><ul>${ap(peores)}</ul></div>` : ''}</div>`, 'Jugadas limpias de media, con dos partidas o más.') : ''}
    ${tarj('Tu álbum', htmlAlbum(r.album, false))}</div>${tarjeta()}`;
}
function htmlAlbum(album, titulo = true) {
  const l = Object.entries(album).sort((a, b) => a[0].localeCompare(b[0]));
  return `${titulo ? `<h2>Tu álbum <small>${l.length || ''}</small></h2>` : ''}${l.length ? `<div class="sr-album">${l.map(([n, x]) => `<div class="sr-cromo">${diagrama({ fen0: x.fen, formas0: [], jugadas: [] }, { orientacion: x.c === 'b' ? 'black' : 'white' })}<b>${esc(n)}</b><small>${x.c === 'b' ? '♚' : '♔'} ${x.n === 1 ? '1 copa' : `${x.n} copas`}${Object.keys(x.v || {}).length > 1 ? ` · ${Object.keys(x.v).length} variantes` : ''}</small></div>`).join('')}</div>`
    : '<p class="sr-nada">Gana una copa de oro o de plata y aquí se queda su cromo. Cada apertura, el suyo.</p>'}`;
}

// ---------------------------------------------------------------------
//  LA SALA: el reto del día, las dos puertas y tus números
// ---------------------------------------------------------------------
const INSTRUCCIONES = `<ul>
  <li><b>Juega por instinto</b> hasta la jugada 15. Debajo del camino irás viendo cómo se llama lo que juegas.</li>
  <li><b>Medio peón por debajo:</b> aviso ámbar, el peón tiembla. <b>Un peón:</b> solo un milagro te salva. <b>Peón y medio:</b> al suelo. Con negras tienes tres décimas más de margen.</li>
  <li><b>Tienes dos peones.</b> El de reserva espera arriba a la izquierda. Si cae el primero, ves el castigo y el otro sigue desde la última jugada en la que ibas bien. Si cae el segundo, se acabó.</li>
  <li><b>Tu récord</b> es la jugada a la que llegas con el primer peón.</li>
  <li><b>Copa</b> si llegas a la 15 con el primer peón. <b>Medalla</b> si llegas con el de reserva.</li>
  <li><b>Oro</b>, si acabas con ventaja (con negras vale igualar). <b>Plata</b>, hasta medio peón por debajo. <b>Bronce</b>, si acabas peor.</li>
  <li><b>Reto del día:</b> la misma apertura para todos, con un solo peón. El rival juega de verdad esa apertura las cinco primeras jugadas; después, a tope. Uno de cada siete días, Stockfish te vacila: empieza con una payasada y luego va en serio. Cuenta tu primer intento.</li>
  <li>En las demás partidas, el rival elige entre sus cinco mejores jugadas, sin ceder nunca más de medio peón. Nada de esto toca tu Elo ni tu repaso.</li></ul>`;
const btnMusica = () => `<button type="button" class="sr-ico" id="sr-musica" aria-pressed="${MU.encendida()}" aria-label="Música" title="Música">${MU.encendida() ? '<svg viewBox="0 0 24 24"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M9 18V6l10-2v12M3 3l18 18"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>'}</button>`;
const cabecera = (href, sub) => `<div class="cab-vista sr-cab"><a href="${href}" class="btn-ico" aria-label="Volver">${C.ico('atras')}</a><div class="sr-tit"><h1>Abriendo sin red</h1><small>${sub}</small></div>${btnMusica()}<button type="button" class="sr-ico" id="sr-duda" aria-label="Cómo se juega" title="Cómo se juega">?</button></div>`;
function comunes(v, alMusica = () => {}) {
  v.querySelector('#sr-musica').addEventListener('click', e => { const si = !MU.encendida(); MU.encender(si); e.currentTarget.outerHTML = btnMusica(); comunesMusica(v, alMusica); alMusica(si); });
  v.querySelector('#sr-duda').addEventListener('click', () => {
    const d = document.createElement('dialog'); d.className = 'sr-ayuda'; d.innerHTML = `<h2>Cómo se juega</h2>${INSTRUCCIONES}<button type="button" class="sr-btn oro">Entendido</button>`;
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('button')) d.close(); }); d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal();
  });
}
function comunesMusica(v, al) { v.querySelector('#sr-musica').addEventListener('click', e => { const si = !MU.encendida(); MU.encender(si); e.currentTarget.outerHTML = btnMusica(); comunesMusica(v, al); al(si); }); }
let dentro = false;   // para que la entrada (el foco y el acorde) solo salga al venir de fuera
function otroMundo() {
  document.body.classList.add('sin-red');
  C.limpieza(() => { document.body.classList.remove('sin-red'); MU.parar(); setTimeout(() => { if (!document.body.classList.contains('sin-red')) dentro = false; }, 60); });
}
function entrada() {
  if (dentro) return; dentro = true; MU.entrar(); if (quieto()) return;
  const d = document.createElement('div'); d.className = 'sr-foco'; d.innerHTML = `<div class="cg-wrap">${pieza('pawn', 'white')}</div><i></i>`;
  const fuera = () => d.remove(); d.addEventListener('pointerdown', fuera); document.body.append(d); setTimeout(fuera, 1900); C.limpieza(fuera);
}
export function vSinRed(v, sub, q) {
  if (sub === 'seguir') return vSeguir(v, q);
  if (['blancas', 'negras', 'reto'].includes(sub)) { otroMundo(); dentro = true; document.body.classList.add('sr-jugando'); C.limpieza(() => document.body.classList.remove('sr-jugando')); return partida(v, sub); }
  otroMundo(); M.preparar(); APL.cargar();
  const r = resumen(), hoy = C.hoy(), reto = retoDe(hoy), hecho = r.retos[hoy], primera = !localStorage.getItem('mdp-sinred-visto');
  localStorage.setItem('mdp-sinred-visto', '1');
  v.innerHTML = `<div class="sr">${cabecera('#/repertorio', 'Sobrevive 15 jugadas por instinto')}
    <div class="sr-sala">
      <a class="sr-reto" href="#/sin-red/reto"><small>Reto del día · ${fechaBonita(hoy)}</small><b>Sobrevive ${esc(reto.nombre)}${reto.troll ? ' 🐟' : ''}</b>
        <span>${reto.troll ? 'Stockfish te está vacilando · ' : ''}${reto.color === 'white' ? '♔ Con blancas' : '♚ Con negras'}${hecho ? ` · ${hecho.p ? `conseguido: ${nombrePremio(hecho.p).toLowerCase()}` : `caíste en la ${hecho.k}`}` : ''}</span><i>${hecho ? 'Practicarlo otra vez' : '¡Adelante!'}</i></a>
      <div class="sr-puertas"><a class="sr-bando cg-wrap b" href="#/sin-red/blancas">${pieza('pawn', 'white')}<b>Blancas</b><small>${r.record.w ? `Récord: ${r.record.w}` : 'Sin estrenar'}</small></a>
        <a class="sr-bando cg-wrap n" href="#/sin-red/negras">${pieza('pawn', 'black')}<b>Negras</b><small>${r.record.b ? `Récord: ${r.record.b}` : 'Sin estrenar'}</small></a></div></div>
    <details class="sr-como"${primera ? ' open' : ''}><summary>Cómo se juega</summary>${INSTRUCCIONES}</details>
    ${r.n ? `<section class="sr-panel"><h2>Tus números</h2>${htmlEstadisticas(r)}<a class="sr-btn sr-a-est" href="#/juego">Todas tus estadísticas</a></section>` : ''}
    <section class="sr-panel">${htmlAlbum(r.album)}</section></div>`;
  comunes(v); entrada();
}

// ---------------------------------------------------------------------
//  EL RIVAL: entre sus cinco mejores, las que no ceden más de medio peón. Las mejores salen más; un poco más las que
//  tienen nombre y un poco menos las que ya te ha jugado últimamente (se recuerda en el dispositivo, 30 partidas)
// ---------------------------------------------------------------------
const pos = fen => fen.split(' ').slice(0, 4).join(' ');
const recientes = () => { try { return JSON.parse(localStorage.getItem('mdp-sinred-rival')) || []; } catch { return []; } };
const tras = (fen, uci) => { const c = reglas(fen), m = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || undefined }); return { san: m.san, uci, fen: c.fen() }; };
async function mirar(fen, { multipv = 5, depth = 12 } = {}) {
  const r = await M.buscar({ fen, multipv, depth }); return r.lineas.filter(x => x.pv?.length).map(x => ({ uci: x.pv[0], cp: M.cpDe(x), pv: x.pv }));
}
function elegir(fen, cands, azar, reto) {
  const vistas = reto ? [] : recientes().flat(), p = pos(fen);
  const l = cands.filter(x => cands[0].cp - x.cp <= SUELTA).map(x => {
    const j = tras(fen, x.uci), ya = vistas.filter(y => y === p + x.uci).length;
    return { ...x, j, peso: Math.exp(-(cands[0].cp - x.cp) / 28) * (APL.tieneNombre(j.fen) ? 1.5 : 1) / (1 + ya * .6) };
  });
  let r = azar() * l.reduce((s, x) => s + x.peso, 0);
  return l.find(x => (r -= x.peso) <= 0) || l[0];
}
// (6.35.0) El rival del RETO DEL DÍA respeta la apertura: en sus cinco primeras jugadas elige entre las variantes que Lichess
// tiene con nombre ahí (js/reto-libro.json: ya sin las que regalan algo; el número es cuánto se juega) y, si no quedan, su
// plan típico, siempre que no ceda más de 0,6. Desde la sexta, o si no hay nada típico, la mejor: a tope.
const RESPETA = 5, CEDE = 60, CEDE_TROLL = 200;
let libro = null;
const cargarLibro = () => (libro ? Promise.resolve() : fetch(new URL('./reto-libro.json', import.meta.url)).then(r => r.json()).then(d => { libro = d; }).catch(() => {}));
async function jugadaReto(fen, cands, reto, n, azar) {
  const mejor = { ...cands[0], j: tras(fen, cands[0].uci) }; if (cands[0].cp > 9000) return mejor;
  const vale = async uci => { const j = tras(fen, uci), ya = cands.find(x => x.uci === uci); if (ya) return { ...ya, j }; const c = reglas(j.fen); if (c.isGameOver()) return null; const y = (await mirar(j.fen, { multipv: 1 }))[0]; return y ? { uci, cp: -y.cp, j } : null; };
  const deSan = san => { try { const m = reglas(fen).move(san); return m.from + m.to + (m.promotion || ''); } catch { return null; } };
  if (reto.troll) {
    const uci = reto.plan[n - 1] && deSan(reto.plan[n - 1]), x = uci && await vale(uci);
    return x && cands[0].cp - x.cp <= CEDE_TROLL && x.cp > -400 ? x : mejor;
  }
  if (n > RESPETA) return mejor;
  const ops = String(libro?.[fen.split(' ').slice(0, 3).join(' ')] || '').split(' ').filter(Boolean).map(x => ({ uci: x.slice(0, -1), peso: +x.at(-1) }));
  let mirados = 0;
  if (ops.length < 2) for (const san of reto.plan) {
    const uci = deSan(san); if (!uci || ops.some(o => o.uci === uci)) continue;
    if (++mirados > 6 || ops.length >= 3) break;
    const x = await vale(uci); if (x && cands[0].cp - x.cp <= CEDE) ops.push({ uci, peso: 3, x });
  }
  if (!ops.length) return mejor;
  let r = azar() * ops.reduce((s, o) => s + o.peso, 0); const o = ops.find(y => (r -= y.peso) <= 0) || ops[0];
  return o.x || await vale(o.uci) || mejor;
}

// ---------------------------------------------------------------------
//  TU REPERTORIO: ¿esta partida es una de tus líneas? ¿Hasta dónde, y quién se salió?
// ---------------------------------------------------------------------
function conRepertorio(js, color) {
  const camino = [FEN_INICIAL, ...js.map(j => j.fen)].map(pos), mia = k => (k % 2 === 0) === (color === 'white');
  let mejor = null;
  for (const a of C.aperturas()) { if (a.color !== color) continue;
    for (const l of a.lineas || []) { const ej = C.leerRO(l.pgn); if (!ej?.jugadas.length || ej.fen0 !== FEN_INICIAL || C.colorLinea(a, l) !== color) continue;
      const suyas = ej.jugadas.map(j => pos(j.fen));
      for (let k = Math.min(camino.length - 1, 40); k >= 3; k--) {
        const n = suyas.indexOf(camino[k]) + 1; if (!n) continue;
        const orden = ej.jugadas.slice(0, n).every((j, i) => js[i]?.san === j.san);
        const mias = Array.from({ length: k }, (_, i) => i).filter(mia).length; if (mias < 2) break;
        if (!mejor || k > mejor.k || (k === mejor.k && ((orden && !mejor.orden) || (orden === mejor.orden && ej.jugadas.length > mejor.ej.jugadas.length)))) mejor = { a, l, ej, k, n, orden };
        break;
      }
    }
  }
  if (!mejor) return null;
  const { a, l, ej, k, n, orden } = mejor, sigue = ej.jugadas[n], entera = k >= js.length, num = Math.floor(k / 2) + 1;
  const de = !orden ? `Has llegado a tu <b>${esc(a.nombre)}</b> por otro camino (jugada ${Math.ceil(k / 2)}).` : `Es de tu <b>${esc(a.nombre)}</b>: has seguido tu línea hasta la jugada ${Math.ceil(k / 2)}.`;
  const salida = entera ? '' : !sigue ? ' Ahí acaba tu línea; el resto es tuyo.' : mia(k) ? ` En la ${num} te has salido tú: tu línea sigue con <b>${esc(etiqueta(ej.jugadas, n))}</b>.` : ` En la ${num} se ha salido el rival.`;
  return { a, l, nueva: !entera, html: de + salida };
}

// ---------------------------------------------------------------------
//  LA PARTIDA
// ---------------------------------------------------------------------
function partida(v, tipo) {
  const hoy = C.hoy(), reto = tipo === 'reto' ? retoDe(hoy) : null, color = reto ? reto.color : tipo === 'negras' ? 'black' : 'white', lim = limites(color);
  const antes = resumen(), record = antes.record[letra(color)], primerReto = reto && !antes.retos[hoy];
  const mia = k => (k % 2 === 0) === (color === 'white'), numDe = k => Math.floor(k / 2) + 1;
  const VIDAS = reto ? 1 : 2;
  let js = [], hist = [], ini = 0, token = 0, fallos = 0, vista = null, ultCaida = null, precision = null, final15 = null, limpia = null, caidaEn = null, zona = 0, acabada = false, guardada = false, mirando = false, barra = null, caida = null, vistasRival = [], cuadros = [], retoHecho = null;
  v.innerHTML = `<div class="sr" data-zona="0">${cabecera('#/sin-red', reto ? `Reto del día · sobrevive ${esc(reto.nombre)}` : `Juegas con ${color === 'white' ? 'blancas' : 'negras'}`)}
    <div class="jg-tarjeta sr-juego" id="sr-juego">
      <div class="jg-izq"><div class="sr-camino cg-wrap" id="sr-camino" role="img" aria-label="Tu camino de 15 jugadas"></div>
        <div class="sr-nombre" id="sr-nombre" aria-live="polite"><b></b><small></small></div>
        <div class="jg-tab-caja"><div id="sr-tab"></div></div></div>
      <div class="jg-der"><div class="sr-msg" id="sr-msg" aria-live="polite"></div><div class="sr-botones" id="sr-botones"></div><div id="sr-final"></div></div>
    </div></div>`;
  const $ = s => v.querySelector(s), raiz = $('.sr'), juego = $('#sr-juego');
  barra = barraVertical($('.jg-tab-caja')); barra.colocar();
  const alaColumna = si => $(si ? '.jg-der' : '.jg-izq').prepend($('#sr-camino'), $('#sr-nombre'));
  if (conColumna(juego)) { juego.classList.add('con-columna'); alaColumna(true); }
  const debajo = () => ($('#sr-msg').offsetHeight || 60) + 62;
  const tab = crearTableroJuego($('#sr-tab'), { fen: FEN_INICIAL, orientacion: color, color, pedirPromocion: C.pedirPromocion, caja: juego, abajo: () => Math.min(debajo(), 132), abajoLateral: () => 12,
    alAjustar: (_l, lateral) => {   // en horizontal, el camino y el nombre van a la columna: el tablero, entero
      if (juego.classList.toggle('con-columna', lateral) !== !!$('.jg-der #sr-camino')) alaColumna(lateral);
    }, alMover: uci => mover(uci) });
  C.limpieza(() => { token++; M.parar(); tab.cerrar(); if (fallos && !guardada) apuntar(null, true); });
  comunes(v, si => { if (si && !acabada && !caida) { MU.empezar(); MU.nivel(zona, 0); } });
  const fen = () => (js.length ? js.at(-1).fen : FEN_INICIAL), hechas = () => js.filter((_, k) => mia(k)).length;

  // El camino: verdes las hechas, tu bandera en el récord y el peón (o la dama) donde estás
  function pintarCamino(que = 'pawn', cae = false) {
    const n = Math.min(TOPE, Math.max(1, hechas() + (cae || que === 'queen' || js.length && mia(js.length - 1) ? 0 : 1)));
    const reserva = fallos < VIDAS - 1 || (cae && fallos < VIDAS);   // mientras cae el primero, el otro sigue esperando
    $('#sr-camino').innerHTML = (reserva && !acabada ? `<em class="sr-reserva" title="Tu peón de reserva">${pieza('pawn', color)}</em>` : '') + Array.from({ length: TOPE }, (_, i) => { const c = i + 1;
      return `<span class="${c < n || que === 'queen' ? 'h' : ''}${c === n ? ' aqui' : ''}${cuadros[c] ? ' c' + cuadros[c] : ''}">${c === record && record < TOPE ? '<u class="sr-bandera" title="Tu récord"></u>' : ''}${c === n ? pieza(que, color) : c === TOPE ? '<b>♛</b>' : ''}</span>`; }).join('');
    $('#sr-camino').classList.toggle('cae', cae); $('#sr-camino').setAttribute('aria-label', `Jugada ${n} de ${TOPE}`);
  }
  function pintarNombre() {
    const x = APL.nombreDe({ jugadas: js }), n = hechas() + 1, falta = record - n + 1;
    $('#sr-nombre b').textContent = x?.nombre || (js.length ? 'Terreno desconocido' : 'La posición inicial');
    $('#sr-nombre small').textContent = limpia == null && record && record < TOPE && falta > 0 && falta <= 3 ? `Estás a ${falta} de tu récord` : limpia == null && record && record < TOPE && falta <= 0 ? '¡Has superado tu récord!' : `Jugada ${Math.min(caida || acabada ? Math.max(1, n - 1) : n, TOPE)} de ${TOPE}${fallos && !caida && !acabada ? ' · tu último peón' : ''}`;
  }
  const decir = (t, s = '', cls = '') => { const m = $('#sr-msg'); m.className = 'sr-msg ' + cls; m.innerHTML = `<b>${t}</b>${s ? `<small>${s}</small>` : ''}`; };
  const botones = h => { $('#sr-botones').innerHTML = h; };
  const terminarBtn = () => botones('<button type="button" class="sr-btn" data-sr="terminar">Terminar</button>');
  function ponerZona(cp) {
    const z = cp <= lim.rojo ? 2 : cp <= lim.ambar ? 1 : 0, sube = z > zona, vuelve = z === 0 && zona > 0; zona = z; raiz.dataset.zona = z;
    MU.nivel(z, Math.max(0, Math.min(1, (lim.rojo - cp) / (FIN - ROJO))));
    if (sube) { raiz.classList.remove('parpadea'); void raiz.offsetWidth; raiz.classList.add('parpadea'); }
    return vuelve;
  }
  function teToca(vuelve = false) {
    tab.poner({ fen: fen(), ultima: js.at(-1)?.uci, mio: true });
    pintarCamino(); pintarNombre(); terminarBtn();
    if (zona === 2) decir('Solo un milagro te salva', 'Vas más de un peón por debajo', 'rojo');
    else if (zona === 1) decir('Ojo, cuidado', 'Vas medio peón por debajo', 'ambar');
    else if (vuelve) decir('¡Te has recuperado!', 'Vuelves a pisar firme', 'bien');
    else decir('Te toca', js.length > 1 ? '' : 'Mueve lo que te pida el instinto');
  }
  async function rival(cands, tk) {
    const x = reto ? await jugadaReto(fen(), cands, reto, numDe(js.length), azarDe(hoy + pos(fen()))) : elegir(fen(), cands, Math.random, false);
    if (tk !== token) return;
    if (!reto) vistasRival.push(pos(fen()) + x.uci);
    await pausa(js.length ? 420 : 700); if (tk !== token) return;
    js.push({ ...x.j, ev: -x.cp }); tab.sonar(x.j.san);
    const c = reglas(fen());
    if (c.isCheckmate()) return caer({ cp: -10000 }, tk);
    if (c.isDraw() || c.isStalemate()) return completar();
    teToca(ponerZona(-x.cp));
  }
  async function empezar() {
    const tk = ++token; js = []; hist = []; ultCaida = vista = precision = final15 = null; zona = 0; fallos = 0; limpia = null; caidaEn = null; acabada = guardada = false; caida = null; retoHecho = null; cuadros = []; vistasRival = []; raiz.dataset.zona = 0; raiz.classList.remove('parpadea'); barra?.ver(false); $('#sr-final').innerHTML = '';
    MU.empezar(); tab.poner({ fen: FEN_INICIAL }); pintarCamino(); decir(reto ? `Sobrevive ${esc(reto.nombre)}` : 'Preparados…', reto ? (reto.troll ? 'Stockfish te está vacilando… y luego va a tope' : 'La misma para todos. Cuenta tu primer intento') : ''); botones('');
    try {
      await Promise.all([APL.cargar(), M.preparar(), reto ? cargarLibro() : null]); if (tk !== token) return;
      for (const san of reto?.jugadas || []) {   // la apertura del reto se juega sola
        await pausa(480); if (tk !== token) return;
        const c = reglas(fen()), m = c.move(san); js.push({ san: m.san, uci: m.from + m.to + (m.promotion || ''), fen: c.fen(), ev: null, puesta: true }); tab.poner({ fen: fen(), ultima: js.at(-1).uci }); tab.sonar(m.san); pintarCamino(); pintarNombre();
      }
      ini = js.length; for (let k = 0; k < ini; k++) if (mia(k)) cuadros[numDe(k)] = 'p';
      if (!mia(js.length)) { decir('Abre el rival…'); await rival(await mirar(fen()), tk); } else { if (js.length) js.at(-1).ev = (await mirar(fen(), { multipv: 1 }))[0]?.cp ?? 0; if (tk === token) teToca(); }
    } catch (e) { if (tk === token) { console.error(e); decir('Stockfish no arranca', 'Cierra la app, ábrela otra vez y prueba de nuevo', 'rojo'); } }
  }
  async function mover(uci) {
    if (acabada || caida || mirando) return;
    const tk = ++token, previa = js.length ? js.at(-1).ev ?? 0 : 30, x = tras(fen(), uci); js.push(x);
    tab.poner({ fen: fen(), ultima: uci }); tab.sonar(x.san); pintarNombre(); mirando = true;
    decir('El rival piensa…', '', zona === 2 ? 'rojo' : zona === 1 ? 'ambar' : '');
    try {
      const c = reglas(fen()); let cands = null, ev;
      if (c.isCheckmate()) ev = 10000; else if (c.isDraw() || c.isStalemate()) ev = 0;
      else {
        cands = await mirar(fen()); ev = -cands[0].cp; if (tk !== token) return;
        if (ev <= lim.fin + 25) { const y = (await mirar(fen(), { multipv: 1, depth: 16 }))[0]; if (tk !== token) return; if (y) ev = -y.cp; }   // antes de tirarte, lo mira mejor
      }
      x.ev = ev; x.pierde = Math.max(0, previa - ev); x.cae = Math.max(0, M.probGanar(previa) - M.probGanar(ev)); hist.push({ k: js.length - 1, ev, previa, cae: x.cae, txt: etiqueta(js, js.length - 1), uci: x.uci, fen: x.fen, antes: js.length > 1 ? js.at(-2).fen : FEN_INICIAL, vida: fallos });
      if (ev <= lim.fin) return caer(x, tk);
      const n = numDe(js.length - 1); cuadros[n] = ev <= lim.rojo ? 2 : ev <= lim.ambar ? 1 : 0; MU.jugada(n);
      if (!cands || n >= TOPE) { ponerZona(ev); return completar(); }
      pintarCamino(); await rival(cands, tk);
    } catch (e) { if (tk === token) { console.error(e); js.pop(); decir('Stockfish se ha parado', 'Prueba otra vez', 'rojo'); tab.poner({ fen: fen(), ultima: js.at(-1)?.uci, mio: true }); } }
    finally { if (tk === token) mirando = false; }
  }
  // Al suelo. Si has ido cediendo poco a poco, se señala la jugada que más te costó
  async function caer(x, tk) {
    mirando = false; const k = js.length - 1, ult = mia(k) ? k : k - 1, num = numDe(ult);
    let peor = ult; for (let i = ini; i <= ult; i++) if (mia(i) && (js[i].pierde || 0) > (js[peor].pierde || 0)) peor = i;
    if ((js[ult].pierde || 0) >= 80) peor = ult;   // la última ya era un error claro: es esa
    if (limpia == null) { limpia = num - 1; caidaEn = num; } fallos++; cuadros[num] = 'x';
    const ultima = fallos >= VIDAS; caida = { ult, peor, num, js: js.slice(), castigo: null, texto: '', antes: null, despues: null };
    raiz.dataset.zona = 3; tab.poner({ fen: fen(), ultima: js[k].uci, formas: [signoEn(js[ult].uci.slice(2, 4), 'mal')] }); pintarCamino('pawn', true); pintarNombre(); MU.caer(); if (!MU.encendida()) efecto('mal'); if (navigator.vibrate) try { navigator.vibrate([60, 40, 120]); } catch { /* no hay */ }
    if (reto && !retoHecho) retoHecho = { k: num, p: null, s: serie() };
    const titulo = `¡Al suelo en la jugada ${num}!`; decir(titulo, 'Mira cómo te castigan…', 'caido'); botones('');
    try {
      const fenAntes = i => (i ? js[i - 1].fen : FEN_INICIAL), buena = async i => { const y = (await mirar(fenAntes(i), { multipv: 1, depth: 14 }))[0]; return tras(fenAntes(i), y.uci); };
      const bPeor = await buena(peor); if (tk !== token) return;
      const bUlt = peor === ult ? bPeor : await buena(ult); if (tk !== token) return;
      const j = k === ult ? await juzgar(bUlt.fen, js[ult].fen, fenAntes(ult)) : { castigo: [], antes: null, despues: color === 'white' ? 0 : 100, texto: 'Te han dado mate.', frase: '' }; if (tk !== token) return;
      const lista = j.castigo.length ? textoSecuencia(j.castigo, js[ult].fen.split(' ')[1], +js[ult].fen.split(' ')[5]) : '', texto = j.nivel === 'igual' || j.nivel === 'floja' ? 'La posición ya no se aguanta.' : j.texto;
      Object.assign(caida, { castigo: j.castigo, antes: j.antes, despues: j.despues,
        texto: `${peor === ult ? '' : `Has ido cediendo poco a poco; la que más te costó fue <b>${esc(etiqueta(js, peor))}</b>. `}${esc(texto)}${lista ? ` <b>${esc(lista)}</b>` : ''}${j.frase ? `<br><b class="sr-frase">${esc(j.frase)}</b>` : ''}<br>Lo bueno era <b>${esc(etiqueta([...js.slice(0, peor), bPeor], peor))}</b>.`,
        como: /mate/i.test(texto + (j.frase || '')) ? 'mate' : peor !== ult ? 'poco' : /^No pierdes/.test(j.frase || '') ? 'plan' : 'golpe' });
    } catch { if (tk !== token) return; }
    ultCaida = caida;
    if (fallos === 1) comoCae = caida.como || null;
    if (ultima) { await final(null); return verCastigo(); }
    decir(titulo, caida.texto, 'caido');
    botones('<button type="button" class="sr-btn oro" data-sr="volver">Seguir con el otro peón</button><button type="button" class="sr-btn" data-sr="error">Ver el error</button><button type="button" class="sr-btn" data-sr="terminar">Terminar</button>');
    verCastigo();
  }
  let comoCae = null;
  // El castigo en el tablero, con la barra, que al final se queda puesta
  async function verCastigo() {
    const x = ultCaida; if (!x || (!caida && !acabada)) return; const tk = ++token, sigue = () => tk === token && v.isConnected, linea = x.js; vista = null;
    barra.colocar();
    if (x.antes != null) barra.poner(x.antes, color); barra.ver(x.antes != null || x.despues != null);
    tab.poner({ fen: linea[x.ult].fen, ultima: linea[x.ult].uci, formas: [signoEn(linea[x.ult].uci.slice(2, 4), 'mal')] }); await pausa(700); if (!sigue()) return;
    if (x.despues != null) barra.poner(x.despues, color);
    if (!x.castigo?.length && linea.length - 1 > x.ult) { const y = linea.at(-1); tab.poner({ fen: y.fen, ultima: y.uci, formas: [{ orig: y.uci.slice(0, 2), dest: y.uci.slice(2, 4), brush: 'red' }] }); }
    for (const [n, y] of (x.castigo || []).entries()) {
      await pausa(n ? 1050 : 600); if (!sigue()) return;
      tab.poner({ fen: y.fen, ultima: y.uci, formas: n % 2 ? [] : [{ orig: y.uci.slice(0, 2), dest: y.uci.slice(2, 4), brush: 'red' }] }); tab.sonar(y.san);
      if (y.barra != null) barra.poner(y.barra, color); else barraDe(y.fen).then(p => { y.barra = p; if (p != null && sigue()) barra.poner(p, color); }).catch(() => {});
    }
  }
  // Sale el peón de reserva: salta por las casillas hasta la última jugada en la que ibas bien
  function volver() {
    if (!caida) return; let k = caida.peor; while (k - 2 >= ini && (js[k - 2]?.ev ?? 0) <= lim.ambar) k -= 2;
    const desde = $('.sr-reserva piece')?.getBoundingClientRect();
    token++; caida = null; barra?.ver(false); js = js.slice(0, k); for (let c = numDe(k); c <= TOPE; c++) delete cuadros[c];
    zona = 0; MU.empezar(); $('#sr-camino').classList.remove('cae'); teToca(ponerZona(js.length ? js.at(-1).ev ?? 0 : 0) && false);
    if (!zona) decir('Te queda un peón', 'Sigues desde donde aún ibas bien', '');
    const p = $('#sr-camino span piece'); if (!desde || !p || quieto()) return;
    p.style.animation = 'none';   // si no, se mide a medio salto
    const a = p.getBoundingClientRect(), dx = desde.left + desde.width / 2 - a.left - a.width / 2, dy = desde.top + desde.height / 2 - a.top - a.height / 2, saltos = Math.max(2, Math.min(6, numDe(k)));
    const pasos = [{ transform: `translate(${dx}px, ${dy}px) scale(.55)`, offset: 0 }];
    for (let i = 1; i <= saltos; i++) { const e = i / saltos, m = (i - .5) / saltos; pasos.push({ transform: `translate(${dx * (1 - m)}px, -16px) scale(${.6 + .4 * m})`, offset: m }, { transform: `translate(${dx * (1 - e)}px, 0) scale(${.6 + .4 * e})`, offset: e }); }
    p.animate(pasos, { duration: 850, easing: 'linear' }).onfinish = () => { p.style.animation = ''; };
  }
  // Los cuadraditos para compartir
  const serie = () => Array.from({ length: TOPE }, (_, i) => cuadros[i + 1]).filter(x => x !== undefined).map(x => ({ p: '⬜', 0: '🟩', 1: '🟨', 2: '🟧', x: '🟥' })[x]).join('');
  async function completar() {
    const tk = ++token; mirando = false; acabada = true; if (limpia == null) limpia = TOPE;
    tab.poner({ fen: fen(), ultima: js.at(-1).uci }); pintarNombre(); decir('¡Has llegado a la 15!', 'Veamos cómo quedas…', 'bien'); botones('');
    // El resultado se mira con más calma que durante la partida
    let ev = js.at(-1).ev ?? 0; const c = reglas(fen()); if (!c.isGameOver()) try { const y = (await mirar(fen(), { multipv: 1, depth: 16 }))[0]; if (y) ev = (fen().split(' ')[1] === letra(color) ? 1 : -1) * y.cp; } catch { /* vale la de antes */ }
    if (tk !== token) return;
    js.at(-1).ev = ev; final15 = ev; const tipo = (fallos ? 'm-' : '') + colorPremio(ev, color), copaGanada = esCopa(tipo), oro = colorDe(tipo) === 'oro';
    pintarCamino(oro ? 'queen' : 'pawn'); raiz.dataset.zona = oro ? 4 : 0;
    if (reto && !retoHecho) retoHecho = { p: tipo, s: serie() };
    if (colorDe(tipo) === 'bronce') { MU.parar(); efecto('fin'); } else MU.coronar(oro);
    if (tipo === 'oro' || (copaGanada && antes.copas.oro + antes.copas.plata === 0)) confeti();
    final(tipo);
  }
  function apuntar(tipo, saliendo = false) {
    if (guardada) return Promise.resolve(); guardada = true;
    const x = APL.nombreDe({ jugadas: js }), jl = limpia ?? Math.max(0, hechas()), quien = letra(color), pr = precisionMia();
    const p = { id: D.nuevoId(), f: hoy, c: quien, j: jl, h: hechas(), x: fallos, p: tipo, a: x?.nombre || null, ...(caidaEn ? { k: caidaEn } : {}), ...(comoCae ? { m: comoCae } : {}), ...(final15 != null ? { e: Math.round(final15) } : {}), ...(pr != null ? { pr: Math.round(pr) } : {}), ...(!tipo && !fallos ? { q: 1 } : {}), ...(reto ? { r: 1 } : {}) };
    if (!reto && vistasRival.length) try { localStorage.setItem('mdp-sinred-rival', JSON.stringify([...recientes(), vistasRival].slice(-30))); } catch { /* sin sitio */ }
    return guardar(d => {
      d.partidas.push(p);
      if ((tipo === 'oro' || tipo === 'plata') && x) { const n = base(x.nombre), y = d.album[n]; d.album[n] = { n: (y?.n || 0) + 1, c: y?.c || quien, fen: y?.fen || js[x.ply - 1].fen, v: { ...(y?.v || {}), [x.nombre]: 1 }, f: y?.f || hoy }; }
      if (reto && !d.retos[hoy] && retoHecho) d.retos = Object.fromEntries(Object.entries({ ...d.retos, [hoy]: retoHecho }).sort().slice(-60));
    }).catch(e => { if (!saliendo) console.error(e); });
  }
  // Tu precisión, con la cuenta de Lichess: todas tus jugadas de la partida, también las que te tiraron
  const precisionMia = () => (hist.length ? hist.reduce((s, x) => s + M.precisionJugada(x.cae), 0) / hist.length : null);
  const compartirTxt = r => `Abriendo sin red · Reto del ${fechaBonita(hoy)}\nSobrevive ${reto.nombre}${reto.troll ? ' 🐟' : ''}\n${r.s} ${r.p ? `${{ oro: '🏆', plata: '🥈', bronce: '🥉' }[colorDe(r.p)]} ${nombrePremio(r.p)}` : `Jugada ${r.k}`}`;
  async function final(tipo) {
    acabada = true; const jl = limpia ?? hechas(), nuevoRecord = jl > record;
    const cayendo = caida, buenas = js.slice(0, caida ? caida.peor : js.length); caida = null; pintarNombre();
    const suyo = conRepertorio(buenas, color), nombre = APL.nombreDe({ jugadas: buenas });
    const antesAlbum = antes.album[base(nombre?.nombre)], cromo = (tipo === 'oro' || tipo === 'plata') && nombre && !antesAlbum;
    await apuntar(tipo); if (!v.isConnected) return;
    // La barra se queda puesta, con el número y la precisión
    const ev = cayendo ? cayendo.js.at(-1).ev ?? -10000 : js.length ? js.at(-1).ev : null, prob = ev == null ? null : M.probGanar(ev), pr = precisionMia();
    if (prob != null) { barra.colocar(); barra.poner(color === 'white' ? prob : 100 - prob, color); barra.ver(true); }
    const num = ev == null ? '' : `${peones(desdeBlancas(ev, color))} llevando ${color === 'white' ? 'blancas' : 'negras'}`;
    const [tit, txt] = tipo ? [nombrePremio(tipo), `${esCopa(tipo) ? 'Has llegado a la 15 sin caerte' : `Tu primer peón cayó en la ${caidaEn}, pero el otro ha llegado a la 15`}${/peor/.test(comoSales(ev)) ? ', pero ' : ' y '}${comoSales(ev)}: <b>${num}</b>.`]
      : cayendo ? [`¡Al suelo en la jugada ${cayendo.num}!`, cayendo.texto]
      : ['Lo dejas aquí', `Has aguantado ${jl} ${jl === 1 ? 'jugada limpia' : 'jugadas limpias'}${num ? ` y estabas en <b>${num}</b>` : ''}.`];
    decir(tit, txt, tipo ? `premio ${colorDe(tipo)}` : cayendo ? 'caido' : '');
    if (tipo) $('#sr-msg').insertAdjacentHTML('afterbegin', premio(tipo));
    const falta = record - jl;
    botones(`<div class="sr-marcas">${ev == null ? '' : `<span><b>${peones(desdeBlancas(ev, color))}</b>${cayendo ? 'al caer' : 'al terminar'}</span>`}${pr == null ? '' : `<span><b>${Math.round(pr)} %</b>precisión en la apertura</span>`}<span><b>${nuevoRecord ? '🚩' : jl}</b>${nuevoRecord ? `nuevo récord: ${jl}` : falta > 0 ? `te ${falta === 1 ? 'faltó 1' : `faltaron ${falta}`} para tu récord` : 'igualas tu récord'}</span></div>
      <button type="button" class="sr-btn oro sr-otra" data-sr="otra">Otra</button><a class="sr-btn" href="#/sin-red">Salir</a>${cayendo ? '<button type="button" class="sr-btn" data-sr="error">Ver el error</button>' : ''}${reto && (primerReto ? retoHecho : antes.retos[hoy]) ? '<button type="button" class="sr-btn" data-sr="compartir">Compartir</button>' : ''}`);
    const puedeGuardar = buenas.length >= 5;
    $('#sr-final').innerHTML = `${cromo ? `<p class="sr-extra">Cromo nuevo: <b>${esc(base(nombre.nombre))}</b></p>` : ''}
      ${hist.length > 1 ? '<details class="sr-panel sr-que"><summary>Qué ha pasado</summary><div class="sr-que-c"></div></details>' : ''}
      <section class="sr-panel sr-rep"><p>${suyo ? suyo.html : `No es de tu repertorio${nombre ? `: <b>${esc(nombre.nombre)}</b>` : ''}.`}</p>
        ${suyo ? (suyo.nueva && puedeGuardar ? '<button type="button" class="sr-btn" data-sr="anadir">Añadir lo nuevo a esa apertura</button>' : '') : puedeGuardar ? '<div class="sr-fila"><button type="button" class="sr-btn" data-sr="gusto">Solo por gusto</button><button type="button" class="sr-btn" data-sr="estudiar">Quiero estudiarla</button></div>' : ''}</section>`;
    const que = $('.sr-que'); que?.addEventListener('toggle', () => { if (que.open && !que.dataset.hecho) { que.dataset.hecho = 1; quePaso(que.querySelector('.sr-que-c'), cayendo ? cayendo.js : js.slice()); } });
    const pgn = () => { let l = buenas; while (l.length && !mia(l.length - 1)) l = l.slice(0, -1); return aPgn({ fen0: FEN_INICIAL, comentario0: '[Propia · Stockfish]', formas0: [], jugadas: l.map(j => ({ san: j.san, uci: j.uci, fen: j.fen, comentario: '', formas: [] })) }); };
    acciones.anadir = () => { sessionStorage.setItem('mdp-borrador-linea', JSON.stringify({ pgn: pgn(), nombre: nombre?.nombre || '' })); C.ir(`#/editar-linea/${suyo.a.id}?l=nueva&borrador=1`); };
    acciones.gusto = b => { b.closest('.sr-rep').innerHTML = '<p>Se queda en el juego. A la siguiente.</p>'; };
    acciones.estudiar = async () => {
      const ya = deArriba(C.aperturas().filter(a => a.color === color)), titulo = base(nombre?.nombre) || 'Apertura nueva';
      if (ya.length >= MAX_POR_COLOR && !confirm(`Ya tienes ${ya.length} aperturas con ${color === 'white' ? 'blancas' : 'negras'}, y lo recomendado son ${MAX_POR_COLOR}. Si estudias esta, quizá convenga dejar otra. ¿La añades igualmente?`)) return;
      const linea = pgn(), l = C.leerPgn(linea), corte = Math.max(2, Math.min(nombre?.ply || 4, 6, l.jugadas.length));
      const a = { id: D.nuevoId(), nombre: titulo, color, rol: 'secundaria', orden: ya.length, tronco: aPgn({ ...l, comentario0: '', jugadas: l.jugadas.slice(0, corte) }),
        lineas: [{ id: D.nuevoId(), creado_en: new Date().toISOString(), tipo: 'principal', nombre: nombre?.nombre || 'Línea principal', nota: null, pgn: linea }], creado_en: new Date().toISOString() };
      await D.guardar('repertorio', a); C.aviso('Apertura nueva en tu repertorio'); C.ir('#/apertura/' + a.id);
    };
  }
  // «Qué ha pasado»: la gráfica, tus jugadas marcadas, los momentos clave y los números. Se toca y el tablero va ahí
  const SIGNO = { b: ['??', 'errores graves', 'error grave'], m: ['?', 'errores', 'error'], i: ['?!', 'imprecisiones', 'imprecisión'], ok: ['✓', 'buenas', 'buena'] };
  const marcaDe = cae => (cae >= 15 ? 'b' : cae >= 10 ? 'm' : cae >= 5 ? 'i' : 'ok');
  function quePaso(caja, linea) {
    const cp = linea.map(j => (j.ev == null ? null : desdeBlancas(j.ev, color))), marca = k => (mia(k) && linea[k].cae != null ? marcaDe(linea[k].cae) : '');
    const n = { ok: 0, i: 0, m: 0, b: 0 }; for (const x of hist) n[marcaDe(x.cae)]++;
    const claves = hist.filter(x => x.cae >= 5).sort((x, y) => y.cae - x.cae).slice(0, 3).sort((x, y) => x.k - y.k || x.vida - y.vida);
    caja.innerHTML = `<div class="sr-graf"></div>
      <p class="sr-jugadas">${linea.map((j, k) => `${k % 2 ? '' : `<small>${numDe(k)}.</small>`}<button type="button" data-ply="${k}" class="${marca(k)}">${esc(verSan(j.san))}${marca(k) && marca(k) !== 'ok' ? SIGNO[marca(k)][0] : ''}</button>`).join(' ')}</p>
      <div class="sr-cuentas">${['ok', 'i', 'm', 'b'].map(k => `<span class="${k}"><b>${n[k]}</b>${SIGNO[k][n[k] === 1 ? 2 : 1]}</span>`).join('')}</div>
      ${claves.length ? `<h3>Momentos clave</h3><ul class="sr-claves">${claves.map((x, i) => `<li><button type="button" data-clave="${i}"><b class="${marcaDe(x.cae)}">${esc(x.txt)}${SIGNO[marcaDe(x.cae)][0]}</b> <span>de ${peones(desdeBlancas(x.previa, color))} a ${peones(desdeBlancas(x.ev, color))}</span><small>Buscando la buena…</small></button></li>`).join('')}</ul>` : '<p class="sr-extra">Ni una sola imprecisión.</p>'}`;
    const ver = (f, uci, ev, formas = []) => { token++; tab.poner({ fen: f, ultima: uci, formas }); if (ev != null) { barra.colocar(); const p = M.probGanar(ev); barra.poner(color === 'white' ? p : 100 - p, color); barra.ver(true); } };
    const irA = k => { const j = linea[k]; if (j) ver(j.fen, j.uci, j.ev, marca(k) && marca(k) !== 'ok' ? [signoEn(j.uci.slice(2, 4), SIGNO[marca(k)][0])] : []); graf?.ir(k + 1); caja.querySelectorAll('[data-ply]').forEach(b => b.classList.toggle('aqui', +b.dataset.ply === k)); };
    const graf = cp.filter(x => x != null).length > 2 ? crearGrafica(caja.querySelector('.sr-graf'), { ej: { fen0: FEN_INICIAL, jugadas: linea }, cp, marcas: Object.fromEntries(linea.map((_, k) => [k, marca(k)]).filter(([, m]) => m && m !== 'ok')), alIr: p => irA(Math.max(0, p - 1)) }) : null;
    graf?.ir(linea.length);
    caja.addEventListener('click', e => {
      const b = e.target.closest('[data-ply]'), c = e.target.closest('[data-clave]'); if (b) irA(+b.dataset.ply);
      if (c) { const x = claves[+c.dataset.clave]; ver(x.fen, x.uci, x.ev, [signoEn(x.uci.slice(2, 4), SIGNO[marcaDe(x.cae)][0]), ...(x.buena ? [{ orig: x.buena.slice(0, 2), dest: x.buena.slice(2, 4), brush: 'green' }] : [])]); }
    });
    (async () => { for (const [i, x] of claves.entries()) { let t = ''; try { const y = (await mirar(x.antes, { multipv: 1, depth: 14 }))[0], b = tras(x.antes, y.uci); x.buena = y.uci; t = b.uci === x.uci ? '' : `Mejor: ${etiqueta([...Array(x.k).fill(null), b], x.k)}`; } catch { /* sin Stockfish */ } const s = caja.querySelector(`[data-clave="${i}"] small`); if (s) s.textContent = t; } })();
  }
  const acciones = {
    terminar: () => { const era = !!caida; token++; M.parar(); if (!hechas() && !era) return C.ir('#/sin-red'); if (reto && !retoHecho) retoHecho = null; MU.parar(); if (!era && limpia == null) limpia = Math.max(0, hechas()); final(null); tab.poner({ fen: fen(), ultima: js.at(-1)?.uci }); },
    volver, error: () => { $('.jg-tab-caja').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); verCastigo(); }, otra: () => (reto ? C.ir('#/sin-red') : C.pintar()),
    compartir: async () => {
      const texto = compartirTxt(resumen().retos[hoy] || retoHecho);
      try { if (navigator.share) return await navigator.share({ text: texto }); } catch (e) { if (e.name === 'AbortError') return; }
      try { await navigator.clipboard.writeText(texto); C.aviso('Copiado: pégalo donde quieras'); } catch { prompt('Copia el resultado:', texto); }
    },
  };
  v.addEventListener('click', e => { const b = e.target.closest('[data-sr]'); if (b && acciones[b.dataset.sr]) acciones[b.dataset.sr](b); });
  function confeti() {
    if (quieto()) return; const c = document.createElement('div'); c.className = 'sr-confeti'; c.setAttribute('aria-hidden', 'true');
    c.innerHTML = Array.from({ length: 110 }, (_, i) => `<i style="left:${Math.random() * 100}%;--d:${(Math.random() * 1.4).toFixed(2)}s;--t:${(2.4 + Math.random() * 2).toFixed(2)}s;--x:${Math.round(Math.random() * 120 - 60)}px;--g:${Math.round(360 + Math.random() * 900)}deg;background:${['#f6c445', '#e4572e', '#3fa36c', '#3b82c4', '#fff4df'][i % 5]}"></i>`).join('');
    document.body.append(c); setTimeout(() => c.remove(), 6500); C.limpieza(() => c.remove());
  }
  empezar();
}

// ---------------------------------------------------------------------
//  «SEGUIR POR AQUÍ»: has jugado una buena que no es la de tu línea. Stockfish hace de rival hasta la jugada 10 y solo
//  te para si fallas. No cuenta en el repaso. ?ap= &l= (la línea) &ply= (hasta dónde) &san= (tu jugada) &volver=
// ---------------------------------------------------------------------
const vecesFallo = n => `${n} ${n === 1 ? 'fallo' : 'fallos'}`;
function vSeguir(v, q) {
  const a = D.obtener('repertorio', q.get('ap')), l = a?.lineas?.find(x => x.id === q.get('l')), ej = l && C.leerPgn(l.pgn), volverA = q.get('volver') || (a ? '#/apertura/' + a.id : '#/repertorio');
  if (!ej) return C.ir('#/repertorio');
  const color = C.colorLinea(a, l), mia = k => (k % 2 === 0) === (color === 'white'), ply = Math.min(+q.get('ply') || 0, ej.jugadas.length);
  let js = ej.jugadas.slice(0, ply).map(j => ({ ...j })), token = 0, barra = null, caida = null, ocupado = false, fallos = 0, peor = null;
  const c0 = reglas(js.length ? js.at(-1).fen : FEN_INICIAL); try { const m = c0.move(q.get('san')); js.push({ san: m.san, uci: m.from + m.to + (m.promotion || ''), fen: c0.fen(), comentario: '', formas: [] }); } catch { return C.ir(volverA); }
  const desde = js.length, tope = Math.max(10, Math.floor(ply / 2) + 4), lim = limites(color);
  v.innerHTML = `<div class="cab-vista"><a href="${esc(volverA)}" class="btn-ico" aria-label="Volver">${C.ico('atras')}</a><div class="ej-tit"><h1>Seguir por aquí</h1><small>${esc(a.nombre)} · hasta la jugada ${tope} · no cuenta en tu repaso</small></div></div>
    <div class="jg-tarjeta sg-t" id="sg-t"><div class="jg-izq"><div class="jg-tab-caja"><div id="sg-tab"></div></div></div>
      <div class="jg-der"><div class="ad-msg" id="sg-msg" aria-live="polite"></div><p class="nota" id="sg-nombre"></p><div class="fila-btn" id="sg-bot"></div></div></div>`;
  const $ = s => v.querySelector(s), t = $('#sg-t'), fen = () => js.at(-1).fen, hechas = () => Math.ceil(js.length / 2);
  barra = barraVertical($('.jg-tab-caja'));
  const tab = crearTableroJuego($('#sg-tab'), { fen: fen(), orientacion: color, color, pedirPromocion: C.pedirPromocion, caja: t, abajo: () => 205, abajoLateral: () => 12, alAjustar: (_l, lat) => t.classList.toggle('con-columna', lat), alMover: mover }); barra.colocar();
  C.limpieza(() => { token++; M.parar(); tab.cerrar(); });
  const decir = (h, cls = '') => { $('#sg-msg').className = 'ad-msg ' + cls; $('#sg-msg').innerHTML = h; }, bot = h => { $('#sg-bot').innerHTML = h; };
  const nombre = () => { const x = APL.nombreDe({ jugadas: js }); $('#sg-nombre').textContent = x ? x.nombre : ''; };
  const terminar = '<button type="button" class="btn" data-sg="fin">Terminar aquí</button>';
  async function rival(cands, tk) {
    const x = elegir(fen(), cands, Math.random, false); await pausa(450); if (tk !== token) return;
    js.push({ ...x.j, comentario: '', formas: [], ev: -x.cp }); tab.sonar(x.j.san); ocupado = false;
    if (reglas(fen()).isGameOver()) return final();
    tab.poner({ fen: fen(), ultima: x.j.uci, mio: true }); nombre(); decir('Vas bien. Te toca.'); bot(terminar);
  }
  async function mover(uci) {
    if (ocupado || caida) return; ocupado = true; const tk = ++token, previa = js.at(-1).ev ?? 0, x = { ...tras(fen(), uci), comentario: '', formas: [] };
    js.push(x); tab.poner({ fen: fen(), ultima: uci }); tab.sonar(x.san); nombre(); await mirarMia(x, previa, tk);
  }
  async function mirarMia(x, previa, tk) {
    decir('Stockfish la mira…'); bot('');
    try {
      const c = reglas(fen()); if (c.isGameOver()) { x.ev = c.isCheckmate() ? 10000 : 0; return final(); }
      const cands = await mirar(fen(), { depth: 13 }); if (tk !== token) return; x.ev = -cands[0].cp; const pierde = previa == null ? 0 : previa - x.ev;
      if (previa != null && (pierde >= 100 || x.ev <= lim.fin) && pierde >= 40 && x.ev < 200) return caer(x, tk);
      if (previa != null && pierde > (peor?.pierde || 25)) peor = { k: js.length - 1, pierde, txt: etiqueta(js, js.length - 1) };
      if (Math.floor((js.length - 1) / 2) + 1 >= tope) return final();
      await rival(cands, tk);
    } catch (e) { if (tk === token) { console.error(e); ocupado = false; decir('Stockfish no responde. Vuelve y prueba otra vez.', 'ko'); } }
  }
  async function caer(x, tk) {
    fallos++; ocupado = false; caida = x; efecto('mal'); const k = js.length - 1, antes = k ? js[k - 1].fen : FEN_INICIAL;
    const y = (await mirar(antes, { multipv: 1, depth: 14 }))[0], b = tras(antes, y.uci), j = await juzgar(b.fen, x.fen, antes); if (tk !== token) return;
    Object.assign(x, { castigo: j.castigo, antes: j.antes, despues: j.despues });
    decir(`<b>${esc(etiqueta(js, k))}</b> ${esc(j.texto)} ${j.castigo.length ? `Mira: <b>${esc(textoSecuencia(j.castigo, x.fen.split(' ')[1], +x.fen.split(' ')[5]))}</b>` : ''}${j.frase ? ` <b class="ju-frase">${esc(j.frase)}</b>` : ''}`, 'ko');
    bot('<button type="button" class="btn primario" data-sg="otra">Intentarlo</button><button type="button" class="btn" data-sg="error">Ver el error</button>' + terminar); verError();
  }
  async function verError() {
    const x = caida, tk = ++token; if (!x) return; if (x.antes != null) { barra.poner(x.antes, color); barra.ver(true); }
    tab.poner({ fen: x.fen, ultima: x.uci, formas: [signoEn(x.uci.slice(2, 4), 'mal')] }); await pausa(700); if (tk !== token) return; if (x.despues != null) barra.poner(x.despues, color);
    for (const [n, y] of (x.castigo || []).entries()) { await pausa(n ? 1050 : 600); if (tk !== token) return; tab.poner({ fen: y.fen, ultima: y.uci, formas: n % 2 ? [] : [{ orig: y.uci.slice(0, 2), dest: y.uci.slice(2, 4), brush: 'red' }] }); tab.sonar(y.san);
      barraDe(y.fen).then(p => { if (p != null && tk === token) barra.poner(p, color); }).catch(() => {}); }
  }
  function final() {
    token++; M.parar(); if (caida) js.pop(); caida = null; ocupado = true; while (js.length > desde && !mia(js.length - 1)) js.pop();
    const ev = js.at(-1).ev ?? 0, ver = color === 'white' ? ev : -ev; tab.poner({ fen: fen(), ultima: js.at(-1).uci }); barra.ver(true); barraDe(fen()).then(p => { if (p != null) barra.poner(p, color); }).catch(() => {});
    const como = ev >= 100 ? 'Quedas mejor' : ev >= 40 ? 'Quedas un poco mejor' : ev > lim.ambar ? 'Quedas igualado' : 'Quedas algo peor';
    decir(`<b>${como} (${peones(ver)})</b> en la jugada ${Math.floor((js.length - 1) / 2) + 1}${fallos ? `, con ${vecesFallo(fallos)} corregidos`.replace('1 fallo corregidos', '1 fallo corregido') : ', sin fallos'}.${peor && js[peor.k] ? ` La que más te costó: <b>${esc(peor.txt)}</b> (${(peor.pierde / 100).toFixed(1).replace('.', ',')}).` : ''} Es buena, aunque no es tu línea.`, ev > lim.ambar ? 'ok' : '');
    bot(`<a class="btn primario" href="${esc(volverA)}">Seguir con mi repaso</a><button type="button" class="btn" data-sg="anadir">Añadirla a mi apertura</button>`);
  }
  v.addEventListener('click', e => {
    const b = e.target.closest('[data-sg]'); if (!b) return;
    if (b.dataset.sg === 'error') return verError();
    if (b.dataset.sg === 'fin') return final();
    if (b.dataset.sg === 'otra') { token++; js.pop(); caida = null; barra.ver(false); tab.poner({ fen: fen(), ultima: js.at(-1).uci, mio: true }); decir('Busca otra: te toca.'); return bot(terminar); }
    sessionStorage.setItem('mdp-borrador-linea', JSON.stringify({ pgn: aPgn({ fen0: FEN_INICIAL, comentario0: ej.comentario0 || '', formas0: [], jugadas: js.map(j => ({ san: j.san, uci: j.uci, fen: j.fen, comentario: j.comentario || '', formas: j.formas || [] })) }), nombre: '' }));
    C.ir(`#/editar-linea/${a.id}?l=nueva&borrador=1&volver=${encodeURIComponent(volverA)}`);
  });
  APL.cargar().then(nombre); tab.poner({ fen: fen(), ultima: js.at(-1).uci }); mirarMia(js.at(-1), null, ++token);
}

// =====================================================================
//  MdP · sinred.js — «ABRIENDO SIN RED» (6.34.0)
//  El juego de las aperturas: 15 jugadas por instinto contra Stockfish. Un peón avanza por un camino de 15 casillas;
//  si te quedas claramente peor, se cae; si llegas limpio, corona.
//  · #/sin-red (la sala) · /blancas · /negras · /reto (el del día, igual para todos)
//  · #/sin-red/seguir: «Seguir por aquí», desde una línea tuya, con la ropa de siempre y sin puntuar.
//  Se guarda en ajustes.sinRed = { partidas: [{ id, f, c, j, h, x, p, a, … }], album: { apertura: … }, retos: { día: … } }.
//  No cuenta en el Elo, ni en el repaso, ni en las demás estadísticas.
//  by Manuel Esteve
// =====================================================================
import * as D from './datos.js';
import * as M from './motor.js';
import * as APL from './aperturas.js';
import * as MU from './musica.js';
import { reglas } from './freestyle.js';
import { juzgar, barraDe } from './calculo.js';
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
const vecesFallo = n => `${n} ${n === 1 ? 'fallo' : 'fallos'}`;

// ---------------------------------------------------------------------
//  EL RETO DEL DÍA: una apertura distinta cada día, la misma para todos. [cómo se dice, tu color, las jugadas]
// ---------------------------------------------------------------------
const RETOS = [
  ['a la Escandinava', 'white', 'e4 d5'], ['al Gambito de Rey', 'black', 'e4 e5 f4'], ['a la Siciliana', 'white', 'e4 c5'], ['a la Italiana', 'black', 'e4 e5 Nf3 Nc6 Bc4'],
  ['a la Francesa', 'white', 'e4 e6'], ['al Trompowsky', 'black', 'd4 Nf6 Bg5'], ['a la Caro-Kann', 'white', 'e4 c6'], ['a la Escocesa', 'black', 'e4 e5 Nf3 Nc6 d4'],
  ['a la Petrov', 'white', 'e4 e5 Nf3 Nf6'], ['al Orangután', 'black', 'b4'], ['a la Holandesa', 'white', 'd4 f5'], ['a la Vienesa', 'black', 'e4 e5 Nc3'],
  ['a la Pirc', 'white', 'e4 d6'], ['al Londres', 'black', 'd4 d5 Bf4'], ['al gambito Budapest', 'white', 'd4 Nf6 c4 e5'], ['a la Inglesa', 'black', 'c4'],
  ['a la Berlinesa', 'white', 'e4 e5 Nf3 Nc6 Bb5 Nf6'], ['a la Grob', 'black', 'g4'], ['a la Alekhine', 'white', 'e4 Nf6'], ['al Gambito de Dama', 'black', 'd4 d5 c4'],
  ['al gambito letón', 'white', 'e4 e5 Nf3 f5'], ['a la Bird', 'black', 'f4'], ['a la India de Rey', 'white', 'd4 Nf6 c4 g6'], ['a la Española', 'black', 'e4 e5 Nf3 Nc6 Bb5'],
  ['al gambito Englund', 'white', 'd4 e5'], ['al Ataque Fegatello', 'black', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5'], ['a la Nimzoindia', 'white', 'd4 Nf6 c4 e6 Nc3 Bb4'], ['a la Larsen', 'black', 'b3'],
  ['a la Philidor', 'white', 'e4 e5 Nf3 d6'], ['al Blackmar-Diemer', 'black', 'd4 d5 e4'], ['a la Moderna', 'white', 'e4 g6'], ['a los Cuatro Caballos', 'black', 'e4 e5 Nf3 Nc6 Nc3 Nf6'],
  ['al gambito Benko', 'white', 'd4 Nf6 c4 c5 d5 b5'], ['al gambito danés', 'black', 'e4 e5 d4 exd4 c3'], ['a la Eslava', 'white', 'd4 d5 c4 c6'], ['a la Réti', 'black', 'Nf3'],
  ['a la defensa Barnes', 'white', 'e4 f6'], ['a la Ponziani', 'black', 'e4 e5 Nf3 Nc6 c3'], ['a la Grünfeld', 'white', 'd4 Nf6 c4 g6 Nc3 d5'], ['a la apertura Barnes', 'black', 'f3'],
  ['al gambito Elefante', 'white', 'e4 e5 Nf3 d5'], ['al sistema Colle', 'black', 'd4 d5 Nf3 Nf6 e3'], ['al Gambito de Dama Aceptado', 'white', 'd4 d5 c4 dxc4'],
];
const dia = f => Math.round(Date.UTC(+f.slice(0, 4), +f.slice(5, 7) - 1, +f.slice(8, 10)) / 864e5);
export function retoDe(f) { const n = RETOS.length, [nombre, color, js] = RETOS[(dia(f) * 7) % n]; return { f, nombre, color, jugadas: js.split(' ') }; }   // n = 43, primo: salen todas antes de repetir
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
export function resumen() {
  const d = datos(), ps = d.partidas, de = c => ps.filter(p => p.c === c), max = l => l.reduce((m, p) => Math.max(m, p.j), 0);
  const enteras = ps.filter(p => !p.q), media = enteras.length ? enteras.reduce((s, p) => s + p.j, 0) / enteras.length : null;
  let racha = 0; for (const p of [...enteras].reverse()) { if (p.p !== 'oro') break; racha++; }
  const ap = new Map(); for (const p of enteras) { const n = base(p.a); if (!n) continue; if (!ap.has(n)) ap.set(n, []); ap.get(n).push(p.j); }
  const porAp = [...ap].map(([n, l]) => ({ n, veces: l.length, media: l.reduce((a, b) => a + b, 0) / l.length })).filter(x => x.veces > 1).sort((a, b) => b.media - a.media || b.veces - a.veces);
  const caidas = Array(TOPE + 1).fill(0); for (const p of enteras) if (p.k) caidas[Math.min(TOPE, p.k)]++;
  return { n: ps.length, record: { w: max(de('w')), b: max(de('b')) }, oros: { w: de('w').filter(p => p.p === 'oro').length, b: de('b').filter(p => p.p === 'oro').length },
    copas: { oro: ps.filter(p => p.p === 'oro').length, plata: ps.filter(p => p.p === 'plata').length, medalla: ps.filter(p => p.p === 'medalla').length }, media, racha, porAp, caidas, album: d.album, retos: d.retos };
}

// ---------------------------------------------------------------------
//  DIBUJOS: la copa (con su medalla si es de oro), la medalla con el número de fallos
// ---------------------------------------------------------------------
const copa = oro => `<svg class="sr-copa ${oro ? 'oro' : 'plata'}" viewBox="0 0 96 96" aria-hidden="true"><path class="a" d="M26 20H12c0 18 6 27 19 29M70 20h14c0 18-6 27-19 29"/><path class="c" d="M25 12h46v20c0 18-9 29-23 29S25 50 25 32z"/><path class="b" d="M33 17v16c0 11 4 18 9 21"/><path class="c" d="M43 60h10v12H43zM32 72h32v7H32zM27 79h42v7H27z"/>${oro ? '<circle class="m" cx="48" cy="34" r="12"/><path class="e" d="M48 26l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z"/>' : ''}</svg>`;
const medalla = n => `<svg class="sr-copa medalla" viewBox="0 0 96 96" aria-hidden="true"><path class="r1" d="M30 6h16l8 32H40z"/><path class="r2" d="M66 6H50l-8 32h14z"/><circle class="c" cx="48" cy="60" r="27"/><circle class="b" cx="48" cy="60" r="21"/><text x="48" y="70" text-anchor="middle">${n}</text></svg>`;
const premio = p => (p.p === 'oro' ? copa(true) : p.p === 'plata' ? copa(false) : p.p === 'medalla' ? medalla(p.x) : '');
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
export function htmlProgreso() {
  const r = resumen(); if (!r.n) return '';
  return `<h3 class="sec">Abriendo sin red</h3><div class="sr-prog">${htmlEstadisticas(r)}</div><a class="btn anadir-ej" href="#/sin-red">Jugar a «Abriendo sin red»</a>`;
}
function htmlEstadisticas(r) {
  const maxC = Math.max(1, ...r.caidas), peor = r.caidas.indexOf(maxC);
  const mejores = r.porAp.slice(0, 3), peores = r.porAp.slice(3).slice(-3).reverse(), fila = x => `<li><span>${esc(x.n)}</span><b>${x.media.toFixed(1).replace('.', ',')}</b></li>`;
  return `<div class="sr-cifras">
      <div><b>${r.record.w || '–'}</b><span>récord ♔</span></div><div><b>${r.record.b || '–'}</b><span>récord ♚</span></div>
      <div><b>${r.media == null ? '–' : r.media.toFixed(1).replace('.', ',')}</b><span>jugadas de media</span></div><div><b>${r.racha}</b><span>limpias seguidas</span></div></div>
    <div class="sr-vitrina"><span>${copa(true)}<b>${r.copas.oro}</b><small>♔ ${r.oros.w} · ♚ ${r.oros.b}</small></span><span>${copa(false)}<b>${r.copas.plata}</b><small>tambaleándote</small></span><span>${medalla('')}<b>${r.copas.medalla}</b><small>con fallos</small></span></div>
    ${r.caidas.some(Boolean) ? `<div class="sr-caidas"><p>Dónde te caes${r.n > 4 ? `: sobre todo en la jugada <b>${peor}</b>` : ''}</p><div>${r.caidas.slice(1).map((n, i) => `<span title="Jugada ${i + 1}: ${n}"><i style="height:${Math.round(n / maxC * 100)}%"></i><small>${i + 1}</small></span>`).join('')}</div></div>` : ''}
    ${mejores.length ? `<div class="sr-aps"><div><p>Las que mejor te salen</p><ul>${mejores.map(fila).join('')}</ul></div>${peores.length ? `<div><p>Las que más te cuestan</p><ul>${peores.map(fila).join('')}</ul></div>` : ''}</div>` : ''}`;
}
function htmlAlbum(album) {
  const l = Object.entries(album).sort((a, b) => a[0].localeCompare(b[0]));
  return `<h2>Tu álbum <small>${l.length || ''}</small></h2>${l.length ? `<div class="sr-album">${l.map(([n, x]) => `<div class="sr-cromo">${diagrama({ fen0: x.fen, formas0: [], jugadas: [] }, { orientacion: x.c === 'b' ? 'black' : 'white' })}<b>${esc(n)}</b><small>${x.c === 'b' ? '♚' : '♔'} ${x.n === 1 ? '1 corona' : `${x.n} coronas`}${Object.keys(x.v || {}).length > 1 ? ` · ${Object.keys(x.v).length} variantes` : ''}</small></div>`).join('')}</div>`
    : '<p class="sr-nada">Corona limpio y aquí se queda su cromo. Cada apertura, el suyo.</p>'}`;
}

// ---------------------------------------------------------------------
//  LA SALA: el reto del día, las dos puertas y tus números
// ---------------------------------------------------------------------
const INSTRUCCIONES = `<ul>
  <li><b>Juega por instinto</b> hasta la jugada 15. Debajo del camino irás viendo cómo se llama lo que juegas.</li>
  <li><b>Medio peón por debajo:</b> aviso ámbar, el peón tiembla. <b>Un peón:</b> solo un milagro te salva. <b>Peón y medio:</b> al suelo. Con negras tienes tres décimas más de margen.</li>
  <li><b>Si te caes</b>, ves el castigo y la jugada buena. Puedes volver a esa jugada y seguir por otro camino, o terminar.</li>
  <li><b>Tu récord</b> es la jugada a la que llegas <b>antes del primer fallo</b>. Si vuelves atrás puedes llegar a la 15, pero el récord ya no sube en esa partida.</li>
  <li><b>Copa de oro:</b> 15 limpias y sin zona de aviso. <b>Copa de plata:</b> sin fallos, pero llegas tambaleándote. <b>Medalla:</b> llegas con fallos, y dice cuántos.</li>
  <li><b>Reto del día:</b> la misma apertura para todos. Cuenta tu primer intento.</li>
  <li>El rival elige entre sus cinco mejores jugadas, sin ceder nunca más de medio peón. Nada de esto toca tu Elo ni tu repaso.</li></ul>`;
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
      <a class="sr-reto" href="#/sin-red/reto"><small>Reto del día · ${fechaBonita(hoy)}</small><b>Sobrevive ${esc(reto.nombre)}</b>
        <span>${reto.color === 'white' ? '♔ Con blancas' : '♚ Con negras'}${hecho ? ` · ${hecho.p === 'oro' ? '¡conseguido limpio!' : hecho.p === 'plata' ? 'llegaste tambaleándote' : `caíste en la ${hecho.k}`}` : ''}</span><i>${hecho ? 'Practicarlo otra vez' : '¡Adelante!'}</i></a>
      <div class="sr-puertas"><a class="sr-bando cg-wrap b" href="#/sin-red/blancas">${pieza('pawn', 'white')}<b>Blancas</b><small>${r.record.w ? `Récord: ${r.record.w}` : 'Sin estrenar'}</small></a>
        <a class="sr-bando cg-wrap n" href="#/sin-red/negras">${pieza('pawn', 'black')}<b>Negras</b><small>${r.record.b ? `Récord: ${r.record.b}` : 'Sin estrenar'}</small></a></div></div>
    <details class="sr-como"${primera ? ' open' : ''}><summary>Cómo se juega</summary>${INSTRUCCIONES}</details>
    ${r.n ? `<section class="sr-panel"><h2>Tus números</h2>${htmlEstadisticas(r)}</section>` : ''}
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
  let js = [], ini = 0, token = 0, fallos = 0, limpia = null, caidaEn = null, zona = 0, acabada = false, guardada = false, mirando = false, barra = null, caida = null, vistasRival = [], cuadros = [], retoHecho = null;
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
    $('#sr-camino').innerHTML = Array.from({ length: TOPE }, (_, i) => { const c = i + 1;
      return `<span class="${c < n || que === 'queen' ? 'h' : ''}${c === n ? ' aqui' : ''}${cuadros[c] ? ' c' + cuadros[c] : ''}">${c === record && record < TOPE ? '<u class="sr-bandera" title="Tu récord"></u>' : ''}${c === n ? pieza(que, color) : c === TOPE ? '<b>♛</b>' : ''}</span>`; }).join('');
    $('#sr-camino').classList.toggle('cae', cae); $('#sr-camino').setAttribute('aria-label', `Jugada ${n} de ${TOPE}`);
  }
  function pintarNombre() {
    const x = APL.nombreDe({ jugadas: js }), n = hechas() + 1, falta = record - n + 1;
    $('#sr-nombre b').textContent = x?.nombre || (js.length ? 'Terreno desconocido' : 'La posición inicial');
    $('#sr-nombre small').textContent = limpia == null && record && record < TOPE && falta > 0 && falta <= 3 ? `Estás a ${falta} de tu récord` : limpia == null && record && record < TOPE && falta <= 0 ? '¡Has superado tu récord!' : `Jugada ${Math.min(caida || acabada ? Math.max(1, n - 1) : n, TOPE)} de ${TOPE}${fallos ? ` · ${vecesFallo(fallos)}` : ''}`;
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
    const x = elegir(fen(), cands, reto ? azarDe(hoy + pos(fen())) : Math.random, !!reto);
    if (!reto) vistasRival.push(pos(fen()) + x.uci);
    await pausa(js.length ? 420 : 700); if (tk !== token) return;
    js.push({ ...x.j, ev: -x.cp }); tab.sonar(x.j.san);
    const c = reglas(fen());
    if (c.isCheckmate()) return caer({ cp: -10000 }, tk);
    if (c.isDraw() || c.isStalemate()) return completar();
    teToca(ponerZona(-x.cp));
  }
  async function empezar() {
    const tk = ++token; js = []; zona = 0; fallos = 0; limpia = null; caidaEn = null; acabada = guardada = false; caida = null; retoHecho = null; cuadros = []; vistasRival = []; raiz.dataset.zona = 0; raiz.classList.remove('parpadea'); barra?.ver(false); $('#sr-final').innerHTML = '';
    MU.empezar(); tab.poner({ fen: FEN_INICIAL }); pintarCamino(); decir(reto ? `Sobrevive ${esc(reto.nombre)}` : 'Preparados…', reto ? 'La misma para todos. Cuenta tu primer intento' : ''); botones('');
    try {
      await Promise.all([APL.cargar(), M.preparar()]); if (tk !== token) return;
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
      x.ev = ev; x.pierde = Math.max(0, previa - ev);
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
    if (limpia == null) { limpia = num - 1; caidaEn = num; } fallos++; cuadros[num] = 'x'; caida = { ult, peor, castigo: null };
    raiz.dataset.zona = 3; tab.poner({ fen: fen(), ultima: js[k].uci, formas: [signoEn(js[ult].uci.slice(2, 4), 'mal')] }); pintarCamino('pawn', true); pintarNombre(); MU.caer(); if (!MU.encendida()) efecto('mal'); if (navigator.vibrate) try { navigator.vibrate([60, 40, 120]); } catch { /* no hay */ }
    if (reto && !retoHecho) retoHecho = { k: num, p: null, s: serie() };
    decir(`¡Al suelo en la jugada ${num}!`, 'Mira cómo te castigan…', 'caido'); botones('');
    try {
      const fenAntes = i => (i ? js[i - 1].fen : FEN_INICIAL), buena = async i => { const y = (await mirar(fenAntes(i), { multipv: 1, depth: 14 }))[0]; return tras(fenAntes(i), y.uci); };
      const bPeor = await buena(peor); if (tk !== token) return;
      const bUlt = peor === ult ? bPeor : await buena(ult); if (tk !== token) return;
      const j = k === ult ? await juzgar(bUlt.fen, js[ult].fen) : { castigo: [], antes: null, despues: null, texto: 'Te han dado mate.' }; if (tk !== token) return;
      Object.assign(caida, { castigo: j.castigo, antes: j.antes, despues: j.despues });
      const lista = j.castigo.length ? textoSecuencia(j.castigo, js[ult].fen.split(' ')[1], +js[ult].fen.split(' ')[5]) : '';
      decir(`¡Al suelo en la jugada ${num}!`, `${peor === ult ? '' : `Has ido cediendo poco a poco; la que más te costó fue <b>${esc(etiqueta(js, peor))}</b>. `}${esc(j.texto)}${lista ? ` <b>${esc(lista)}</b>` : ''}<br>Lo bueno era <b>${esc(etiqueta([...js.slice(0, peor), bPeor], peor))}</b>.`, 'caido');
    } catch { if (tk !== token) return; decir(`¡Al suelo en la jugada ${num}!`, '', 'caido'); }
    botones(`<button type="button" class="sr-btn oro" data-sr="volver">Volver a la jugada ${numDe(peor)}</button><button type="button" class="sr-btn" data-sr="error">Ver el error</button><button type="button" class="sr-btn" data-sr="terminar">Terminar</button>`);
    verCastigo();
  }
  async function verCastigo() {
    const x = caida; if (!x) return; const tk = ++token, sigue = () => tk === token && caida === x;
    barra.colocar();
    if (x.antes != null) barra.poner(x.antes, color); barra.ver(x.antes != null);
    tab.poner({ fen: js[x.ult].fen, ultima: js[x.ult].uci, formas: [signoEn(js[x.ult].uci.slice(2, 4), 'mal')] }); await pausa(700); if (!sigue()) return;
    if (x.despues != null) barra.poner(x.despues, color);
    for (const [n, y] of (x.castigo || []).entries()) {
      await pausa(n ? 1050 : 600); if (!sigue()) return;
      tab.poner({ fen: y.fen, ultima: y.uci, formas: n % 2 ? [] : [{ orig: y.uci.slice(0, 2), dest: y.uci.slice(2, 4), brush: 'red' }] }); tab.sonar(y.san);
      if (y.barra != null) barra.poner(y.barra, color); else barraDe(y.fen).then(p => { y.barra = p; if (p != null && sigue()) barra.poner(p, color); }).catch(() => {});
    }
  }
  function volver() {
    const { peor } = caida; token++; caida = null; barra?.ver(false); js = js.slice(0, peor); for (let c = numDe(peor); c <= TOPE; c++) delete cuadros[c];
    zona = 0; MU.empezar(); $('#sr-camino').classList.remove('cae'); teToca(ponerZona(js.length ? js.at(-1).ev ?? 0 : 0) && false);
  }
  // Los cuadraditos para compartir
  const serie = () => Array.from({ length: TOPE }, (_, i) => cuadros[i + 1]).filter(x => x !== undefined).map(x => ({ p: '⬜', 0: '🟩', 1: '🟨', 2: '🟧', x: '🟥' })[x]).join('');
  function completar() {
    token++; mirando = false; acabada = true; const tipo = fallos ? 'medalla' : zona ? 'plata' : 'oro'; if (limpia == null) limpia = TOPE;
    tab.poner({ fen: fen(), ultima: js.at(-1).uci }); pintarCamino(tipo === 'oro' ? 'queen' : 'pawn'); pintarNombre(); raiz.dataset.zona = tipo === 'oro' ? 4 : zona;
    if (reto && !retoHecho) retoHecho = { p: tipo, s: serie() };
    if (tipo === 'medalla') efecto('fin'); else MU.coronar(tipo === 'oro'); if (tipo === 'medalla') MU.parar();
    if (tipo === 'oro') confeti();
    final(tipo);
  }
  function apuntar(tipo, saliendo = false) {
    if (guardada) return Promise.resolve(); guardada = true;
    const x = APL.nombreDe({ jugadas: js }), jl = limpia ?? Math.max(0, hechas()), quien = letra(color);
    const p = { id: D.nuevoId(), f: hoy, c: quien, j: jl, h: hechas(), x: fallos, p: tipo, a: x?.nombre || null, ...(caidaEn ? { k: caidaEn } : {}), ...(!tipo && !fallos ? { q: 1 } : {}), ...(reto ? { r: 1 } : {}) };
    if (!reto && vistasRival.length) try { localStorage.setItem('mdp-sinred-rival', JSON.stringify([...recientes(), vistasRival].slice(-30))); } catch { /* sin sitio */ }
    return guardar(d => {
      d.partidas.push(p);
      if (tipo === 'oro' && x) { const n = base(x.nombre), y = d.album[n]; d.album[n] = { n: (y?.n || 0) + 1, c: y?.c || quien, fen: y?.fen || js[x.ply - 1].fen, v: { ...(y?.v || {}), [x.nombre]: 1 }, f: y?.f || hoy }; }
      if (reto && !d.retos[hoy] && retoHecho) d.retos = Object.fromEntries(Object.entries({ ...d.retos, [hoy]: retoHecho }).sort().slice(-60));
    }).catch(e => { if (!saliendo) console.error(e); });
  }
  const compartirTxt = r => `Abriendo sin red · Reto del ${fechaBonita(hoy)}\nSobrevive ${reto.nombre}\n${r.s} ${r.p === 'oro' ? '¡Limpia! 🏆' : r.p === 'plata' ? 'Tambaleándome 🥈' : `Jugada ${r.k}`}`;
  async function final(tipo) {
    acabada = true; barra?.ver(false); const nuevoRecord = (limpia ?? hechas()) > record;
    const buenas = js.slice(0, caida ? caida.peor : js.length); caida = null;
    const suyo = conRepertorio(buenas, color), nombre = APL.nombreDe({ jugadas: buenas }), jl = limpia ?? hechas();
    const antesAlbum = antes.album[base(nombre?.nombre)], cromo = tipo === 'oro' && nombre && !antesAlbum;
    await apuntar(tipo); if (!v.isConnected) return;
    const [tit, txt] = tipo === 'oro' ? ['¡Coronas sin red!', '15 jugadas limpias, sin un solo aviso al final.']
      : tipo === 'plata' ? ['Coronas tambaleándote', `Sin fallos, pero llegas al medio juego por debajo (${peones(color === 'white' ? js.at(-1).ev : -js.at(-1).ev)}).`]
      : tipo === 'medalla' ? [`Lo consigues con ${vecesFallo(fallos)}`, `Limpio llegaste hasta la jugada ${jl}.`]
      : [fallos ? `Al suelo en la jugada ${caidaEn}` : 'Lo dejas aquí', `Has aguantado ${jl} ${jl === 1 ? 'jugada limpia' : 'jugadas limpias'}.`];
    decir(tit, txt, tipo === 'oro' ? 'oro' : tipo ? 'bien' : '');
    $('#sr-msg').insertAdjacentHTML('afterbegin', tipo ? premio({ p: tipo, x: fallos }) : '');
    botones(`<button type="button" class="sr-btn oro" data-sr="otra">Otra</button>${reto && (primerReto ? retoHecho : antes.retos[hoy]) ? '<button type="button" class="sr-btn" data-sr="compartir">Compartir</button>' : ''}<a class="sr-btn" href="#/sin-red">Salir</a>`);
    const puedeGuardar = buenas.length >= 5;
    $('#sr-final').innerHTML = `${nuevoRecord ? '<p class="sr-extra">🚩 Nuevo récord</p>' : ''}${cromo ? `<p class="sr-extra">Cromo nuevo: <b>${esc(base(nombre.nombre))}</b></p>` : ''}
      <section class="sr-panel sr-rep"><p>${suyo ? suyo.html : `No es de tu repertorio${nombre ? `: <b>${esc(nombre.nombre)}</b>` : ''}.`}</p>
        ${suyo ? (suyo.nueva && puedeGuardar ? '<button type="button" class="sr-btn" data-sr="anadir">Añadir lo nuevo a esa apertura</button>' : '') : puedeGuardar ? '<div class="sr-fila"><button type="button" class="sr-btn" data-sr="gusto">Solo por gusto</button><button type="button" class="sr-btn" data-sr="estudiar">Quiero estudiarla</button></div>' : ''}</section>
      <section class="sr-panel"><h2>Tus números</h2>${htmlEstadisticas(resumen())}</section>`;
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
  const acciones = {
    terminar: () => { const era = !!caida; token++; M.parar(); if (!hechas() && !era) return C.ir('#/sin-red'); if (reto && !retoHecho) retoHecho = null; MU.parar(); if (!era && limpia == null) limpia = Math.max(0, hechas()); final(null); tab.poner({ fen: fen(), ultima: js.at(-1)?.uci }); },
    volver, error: verCastigo, otra: () => (reto ? C.ir('#/sin-red') : C.pintar()),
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
    const y = (await mirar(antes, { multipv: 1, depth: 14 }))[0], b = tras(antes, y.uci), j = await juzgar(b.fen, x.fen); if (tk !== token) return;
    Object.assign(x, { castigo: j.castigo, antes: j.antes, despues: j.despues });
    decir(`<b>${esc(etiqueta(js, k))}</b> ${esc(j.texto)} ${j.castigo.length ? `Mira: <b>${esc(textoSecuencia(j.castigo, x.fen.split(' ')[1], +x.fen.split(' ')[5]))}</b>` : ''}`, 'ko');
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

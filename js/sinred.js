// =====================================================================
//  MdP · sinred.js — «APERTURA SIN RED» (6.34.0; vidas, premios y final, 6.35.0; reto guiado y repaso final, 6.36.0)
//  El juego de las aperturas: 15 jugadas por instinto contra Stockfish. Un peón avanza por un camino de 15 casillas;
//  si te quedas claramente peor, se cae y pierdes una vida: sale el de reserva. Con la segunda, se acaba (en el reto del día solo hay una).
//  Premios: la forma dice si te han tirado (copa, con el primer peón; medalla, con el de reserva) y el color, cómo acabas.
//  · #/sin-red (la sala) · /blancas · /negras · /reto (el del día, igual para todos: primero la puerta, y con ?ya=1 se juega)
//  · #/sin-red/seguir: «Seguir por aquí», desde una línea tuya, con la ropa de siempre y sin puntuar.
//  Se guarda en ajustes.sinRed = { partidas: [{ id, f, c, j, h, x, p, a, e, pr, m, … }], album: { apertura: … }, retos: { día: { n, c, p, k, s } } }.
//  p: 'oro' | 'plata' | 'bronce' (copas) · 'm-oro'… (medallas) · e: cómo acabas, desde tu lado · pr: precisión · m: cómo te caíste
//  g: errores graves · n: el nombre del reto. Sus estadísticas, en Mi progreso → Juego. Las aperturas del reto, en retos.js.
//  No cuenta en el Elo, ni en el repaso, ni en las demás estadísticas.
//  by Manuel Esteve
// =====================================================================
import * as D from './datos.js';
import * as M from './motor.js';
import * as APL from './aperturas.js';
import * as MU from './musica.js';
import { reglas } from './freestyle.js';
import { juzgar, barraDe } from './calculo.js';
import { crearRepaso, PASO_JUEGO, tras } from './libre.js';
import * as EST from './estadisticas.js';
import { retoDe, todos as todosRetos } from './retos.js';
import { rangoPremio } from './fusion.js';
import { crearGrafica } from './grafica.js';
import { crearTableroJuego, conColumna, barraVertical, verSan, signoEn, efecto, aPgn, diagrama, FEN_INICIAL, escapar as esc } from './tablero.js';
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

const fechaBonita = f => new Date(f + 'T12:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });
// Azar con semilla: en el reto, a las mismas jugadas, las mismas respuestas
function azarDe(texto) {
  let h = 2166136261; for (const ch of texto) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ---------------------------------------------------------------------
//  LO GUARDADO
// ---------------------------------------------------------------------
const datos = () => ({ partidas: [], album: {}, retos: {}, lineas: {}, ...(C.ajustes().sinRed || {}) });
const guardar = async f => { const d = datos(), n = { ...d, partidas: [...d.partidas], album: { ...d.album }, retos: { ...d.retos }, lineas: { ...d.lineas } }; f(n); n.partidas = n.partidas.slice(-400); await C.guardarAjustes({ sinRed: n }); };
const esCopa = p => p === 'oro' || p === 'plata' || p === 'bronce', esMedalla = p => p === 'medalla' || /^m-/.test(p || '');
const colorDe = p => (p === 'medalla' ? 'bronce' : String(p || '').replace('m-', ''));   // las medallas de antes no tenían color
const premiosDe = (ps, es) => Object.fromEntries(['oro', 'plata', 'bronce'].map(c => [c, ps.filter(p => es(p.p) && colorDe(p.p) === c).length]));
// (6.41.0) Lo mejor conseguido: oro, plata, bronce, medallas y, sin premio, la jugada más lejana. En retos[día].b, lo mejor de ese día
const elMejor = l => l.filter(Boolean).reduce((a, x) => (!a || rangoPremio(x) > rangoPremio(a) ? x : a), null);
export function resumen() {
  const d = datos(), ps = d.partidas, de = c => ps.filter(p => p.c === c), max = l => l.reduce((m, p) => Math.max(m, p.j), 0);
  const enteras = ps.filter(p => !p.q), media = enteras.length ? enteras.reduce((s, p) => s + p.j, 0) / enteras.length : null;
  let racha = 0; for (const p of [...enteras].reverse()) { if (!esCopa(p.p)) break; racha++; }
  // (6.42.0) Lo que se mueve: la precisión media de tus 10 últimas partidas con cada color; y, llegando a la 15, la mejor
  const prec = c => { const l = enteras.filter(p => p.c === c && p.pr != null).slice(-10); return { n: l.length, m: l.length ? Math.round(l.reduce((s, p) => s + p.pr, 0) / l.length) : null }; }, m15 = c => de(c).filter(p => p.j >= TOPE && p.pr != null).reduce((m, p) => Math.max(m ?? 0, p.pr), null);
  return { prec: { w: prec('w'), b: prec('b') }, mejor15: { w: m15('w'), b: m15('b') }, n: ps.length, record: { w: max(de('w')), b: max(de('b')) }, oros: { w: de('w').filter(p => p.p === 'oro').length, b: de('b').filter(p => p.p === 'oro').length },
    copas: premiosDe(ps, esCopa), medallas: premiosDe(ps, esMedalla), media, racha, album: d.album, retos: d.retos };
}

// ---------------------------------------------------------------------
//  DIBUJOS (6.35.0): copas y medallas. El oro, la más grande y con brillo; la plata, más sencilla; el bronce, pequeña,
//  cobriza y sin adornos. Las medallas llevan el peón dentro.
// ---------------------------------------------------------------------
const ESTRELLA = '<path class="e" d="M48 21l3.5 7.2 7.9 1.1-5.7 5.6 1.3 7.9-7-3.7-7 3.7 1.3-7.9-5.7-5.6 7.9-1.1z"/>', PEON = '<g class="pe"><circle cx="48" cy="45" r="6.6"/><rect x="40.500" y="50.500" width="15" height="3.400" rx="1.700"/><path d="M44.500 54h7c.5 5 2.500 7.500 5.500 9.500h-18c3-2 5-4.500 5.500-9.500z"/><rect x="36" y="64" width="24" height="5" rx="2"/></g>';
const DESTELLOS = '<path class="d" d="M12 8l1.8 4.7 4.7 1.8-4.7 1.800L12 21l-1.8-4.7-4.7-1.8 4.7-1.800zM85 60l1.5 3.7 3.7 1.5-3.7 1.500L85 70.400l-1.5-3.7-3.7-1.5 3.7-1.500z"/>';
export const copa = c => `<svg class="sr-copa ${c}" viewBox="0 0 96 96" aria-hidden="true"><path class="a" d="M26 20H12c0 18 6 27 19 29M70 20h14c0 18-6 27-19 29"/><path class="c" d="M25 12h46v20c0 18-9 29-23 29S25 50 25 32z"/>${c === 'bronce' ? '' : '<path class="b" d="M33 17v16c0 11 4 18 9 21"/>'}<path class="c" d="M43 60h10v12H43zM32 72h32v7H32zM27 79h42v9H27z"/>${ESTRELLA}${c === 'oro' ? DESTELLOS : ''}</svg>`;
// (6.38.0) La cinta, larga; el redondel, pequeño; y un suelo de su color, a la altura de la base de las copas
export const medalla = c => `<svg class="sr-copa medalla ${c}" viewBox="0 0 96 96" aria-hidden="true"><path class="r1" d="M31 2h15l7 36H41z"/><path class="r2" d="M65 2H50l-7 36h12z"/><path class="c" d="M25 82h46v6H25z"/>
  ${c === 'oro' ? `<path class="c" d="${Array.from({ length: 32 }, (_, i) => { const r = i % 2 ? 22.5 : 26, g = i * Math.PI / 16; return `${i ? 'L' : 'M'}${(48 + r * Math.sin(g)).toFixed(1)} ${(55 - r * Math.cos(g)).toFixed(1)}`; }).join('')}z"/>` : '<circle class="c" cx="48" cy="55" r="25"/>'}${PEON}${c === 'oro' ? DESTELLOS : ''}</svg>`;
const premio = p => (esCopa(p) ? copa(p) : esMedalla(p) ? medalla(colorDe(p)) : '');
const nombrePremio = p => `${esCopa(p) ? 'Copa' : 'Medalla'} ${colorDe(p)}`;
// El color, desde tu lado: oro, con ventaja (con negras, también igualando); plata, hasta medio peón por debajo; bronce, peor
const decimas = ev => Math.round(ev / 10) / 10;
// (6.41.0) Y oro también si juegas casi perfecto: 98 % de precisión o más
const PERFECTO = 98, casiPerfecto = pr => pr != null && Math.round(pr) >= PERFECTO;
const colorPremio = (ev, color, pr = null) => { const d = decimas(ev); return casiPerfecto(pr) || d > .3 || (color === 'black' && d >= -.3) ? 'oro' : d >= -.5 ? 'plata' : 'bronce'; };
const comoSales = ev => { const d = decimas(ev); return d >= 90 ? 'dando mate' : d > 1 ? 'sales con clara ventaja' : d > .3 ? 'sales con ventaja' : d >= -.3 ? 'sales igualado' : d >= -.5 ? 'sales un poquito peor' : 'sales peor'; };
export const pieza = (que, color) => `<piece class="${que} ${color}"></piece>`;

// ---------------------------------------------------------------------
//  LA TARJETA en Repertorio (arriba del todo) y el resumen en Mi progreso → Estudio
// ---------------------------------------------------------------------
export function tarjeta() {
  const r = resumen(), rec = Math.max(r.record.w, r.record.b);
  return `<a class="sr-puerta" href="#/sin-red"><span class="sr-puerta-txt"><b>Apertura sin red</b><small>Sobrevive 15 jugadas por instinto</small>
      <span class="sr-puerta-pie"><i>¡Adelante!</i>${rec ? `<em>Tu récord: ${rec}</em>` : ''}</span></span>
    <span class="sr-puerta-cam cg-wrap" aria-hidden="true">${Array.from({ length: 6 }, (_, i) => `<i class="${i < 3 ? 'h' : ''}">${i === 3 ? pieza('pawn', 'white') : i === 5 ? '♛' : ''}</i>`).join('')}</span></a>`;
}
const coma = x => x.toFixed(1).replace('.', ',');
// Los premios, en dos filas: las copas arriba y las medallas debajo, del mismo tamaño en los tres juegos.
// unicas: { copas, medallas }, las de los finales sin número (de un solo color), al final de su fila
const enVitrina = (d, n, t) => `<span${n ? '' : ' class="cero"'}>${d}<b>${n}</b><small>${t}</small></span>`;
export const vitrina = (r, unicas = null) => [['copa', copa, 'copas'], ['medalla', medalla, 'medallas']].map(([t, dib, k]) => `<div class="sr-vitrina ${k}">${['oro', 'plata', 'bronce'].map(c => enVitrina(dib(c), r[k][c], `${t} ${c}`)).join('')}${unicas ? enVitrina(dib('unica'), unicas[k], `${t} única`) : ''}</div>`).join('');
// (6.38.0) Una lista larga: diez a la vista. En iPad y Mac, el resto se desliza dentro; en el móvil, con «Ver todos» (lo abre vProgreso)
// (6.41.0) Una fila fina: a la izquierda (la fecha o el puesto), el nombre, el rey y lo mejor. Al tocarla, lo demás
export const fino = (izq, nombre, c, mejor, dentro) => `<li><details><summary><time>${izq}</time><b class="jue-nom">${nombre}</b>${c ? rey(c) : '<i></i>'}${mejor}</summary><div class="jue-den">${dentro}</div></details></li>`;
export const larga = (clase, l, todos = 'Ver todos') => `<ul class="${clase} jue-larga">${l.join('')}</ul>${l.length > 10 ? `<button type="button" class="btn jue-todos" data-ver-todo>${todos} (${l.length})</button>` : ''}`;
function htmlEstadisticas(r) {
  return `<div class="sr-cifras">
      ${['w', 'b'].map(c => `<div><b>${r.prec[c].m == null ? '–' : `${r.prec[c].m} %`}</b><span class="jue-con">precisión con ${rey(c)}</span></div>`).join('')}
      <div><b>${r.media == null ? '–' : coma(r.media)}</b><span>jugadas de media</span></div><div><b>${r.racha}</b><span>copas seguidas</span></div></div>
    ${r.prec.w.n || r.prec.b.n ? '<p class="nota-sr">Precisión de tus últimas 10 partidas.</p>' : ''}
    ${vitrina(r)}`;
}
// Las copas ganadas antes de que hubiera álbum también tienen su cromo
async function completarAlbum() {
  const falta = d => d.partidas.filter(p => (p.p === 'oro' || p.p === 'plata') && p.a && !d.album[base(p.a)]); if (!falta(datos()).length) return false;
  await APL.cargar(); if (!falta(datos()).some(p => APL.fenDe(p.a))) return false;
  await guardar(d => { for (const p of falta(d)) { const fen = APL.fenDe(p.a), n = base(p.a), y = d.album[n]; if (fen) d.album[n] = { n: (y?.n || 0) + 1, c: y?.c || p.c, fen: y?.fen || fen, v: { ...(y?.v || {}), [p.a]: 1 }, f: y?.f || p.f }; } });
  return true;
}
// ---------------------------------------------------------------------
//  «JUEGO»: Mi progreso → Juego (rehecho en la 6.36.0). Con pocas partidas, los números tal cual: ni porcentajes ni conclusiones
// ---------------------------------------------------------------------
const COMO = { golpe: ['De un golpe', 'una jugada que pierde algo gordo'], mate: ['Por mate', 'no viste el mate'], poco: ['Poco a poco', 'varias jugadas flojas seguidas'], plan: ['Sin perder material', 'la posición se te hunde'] };
const veces = n => `${n} ${n === 1 ? 'vez' : 'veces'}`, fechaCorta = f => new Date(f + 'T12:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }).replace('.', '');
// El rey, dibujado: se distingue el blanco del negro en los dos modos
export const rey = c => `<i class="jue-rey cg-wrap ${c === 'w' ? 'w' : 'b'}" aria-hidden="true">${pieza('king', c === 'w' ? 'white' : 'black')}</i>`;
// (6.43.0) Las primeras jugadas, en pequeño y en español, junto al nombre: (1.d4 Cf6)
const EN_ESP = { N: 'C', B: 'A', R: 'T', Q: 'D', K: 'R' };
const conJugadas = (nombre, sans) => `${esc(nombre)}${sans ? ` <small class="jue-mov">(${sans.split(' ').map((m, k) => `${k % 2 ? ' ' : `${k ? ' ' : ''}${k / 2 + 1}.`}${m.replace(/[NBRQK]/g, l => EN_ESP[l])}`).join('')})</small>` : ''}`;
let movReto = null;
const jugadasReto = n => { if (!movReto) { movReto = {}; for (const x of todosRetos().RETOS) movReto[x.nombre] = x.jugadas.join(' '); } return movReto[n] || ''; };
// La precisión, partida a partida: un punto por partida, claro con blancas y oscuro con negras
function htmlPrecision(ent) {
  const l = ent.filter(p => p.pr != null).slice(-30); if (l.length < 3) return '';
  const W = 460, H = 178, x = i => 34 + i * (W - 50) / (l.length - 1), suelo = Math.min(60, Math.floor(Math.min(...l.map(p => p.pr)) / 10) * 10), y = v => 12 + (100 - v) / (100 - suelo) * (H - 30);
  const marcas = [suelo, Math.round((suelo + 100) / 2), 100];
  return `<svg class="jue-graf" viewBox="0 0 ${W} ${H}" role="img" aria-label="Tu precisión en las últimas ${l.length} partidas">${marcas.map(v => `<path class="ej" d="M34 ${y(v)}H${W - 8}"/><text x="27" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
    ${['w', 'b'].map(c => { const q = l.map((p, i) => [p, i]).filter(z => z[0].c === c); return q.length > 1 ? `<path class="l ${c}" d="M${q.map(([p, i]) => `${x(i).toFixed(1)} ${y(p.pr).toFixed(1)}`).join('L')}"/>` : ''; }).join('')}
    ${l.map((p, i) => `<circle class="${p.c}" cx="${x(i).toFixed(1)}" cy="${y(p.pr).toFixed(1)}" r="5"><title>${fechaBonita(p.f)}: ${p.pr} %</title></circle>`).join('')}</svg>
    <p class="jue-ley graf"><span><i class="w"></i>con blancas</span><span><i class="b"></i>con negras</span></p>`;
}
const ladoDe = c => `<em class="jue-lado">${c === 'w' ? '♔ con blancas' : '♚ con negras'}</em>`;
export function htmlJuego() {
  const r = resumen(), d = datos(), ent = d.partidas.filter(p => !p.q), n = ent.length;
  const tarj = (t, h, sub = '', ancha = '') => EST.tarj(5, t, h, sub, ancha);
  if (!n) return `<p class="intro">Cuando juegues a «Apertura sin red», aquí verás tus récords, tus copas y dónde tropiezas.</p>${tarjeta()}`;
  // Resumen: una barra por partida
  const ult = ent.slice(-15), barras = EST.barras(ult.map(p => ({ j: p.j, c: p.c, p: p.p, t: `${fechaBonita(p.f)}: ${p.j}${p.p ? ', ' + nombrePremio(p.p).toLowerCase() : ''}` })), TOPE);
  // ¿Dónde tropiezo?
  const pasan = (m, t) => { const x = ent.filter(p => p.j >= m).length; return `<div><span>${t}</span><p>${n <= 20 ? Array.from({ length: n }, (_, i) => `<i class="${i < x ? 'on' : ''}"></i>`).join('') : `<i class="larga" style="--x:${Math.round(x / n * 100)}%"></i>`}</p><b>${x}${n >= 10 ? `<small>${Math.round(x / n * 100)} %</small>` : ''}</b></div>`; };
  const ks = ent.map(p => p.k).filter(Boolean).sort((a, b) => a - b), como = Object.keys(COMO).map(k => [k, ent.filter(p => p.m === k).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1]);
  let zona = '';
  if (ks.length >= 5) {
    let a = ks[0], b = ks.at(-1); if (b - a > 6) { const cuantas = i => ks.filter(k => k >= i && k <= i + 4).length; let m = a; for (let i = a; i <= b - 4; i++) if (cuantas(i) > cuantas(m)) m = i; const den = ks.filter(k => k >= m && k <= m + 4); a = den[0]; b = den.at(-1); }
    const x = ks.filter(k => k >= a && k <= b).length;
    zona = `<p class="jue-zona"><b>Tu zona peligrosa: ${a === b ? `la ${a}` : `de la ${a} a la ${b}`}.</b> Ahí has tropezado ${x === ks.length ? `las ${x} veces${a > 1 ? '; antes, nunca' : ''}` : `${x} de ${ks.length} veces`}.</p>`;
  }
  const tropiezo = `<div class="jue-pasa">${pasan(5, 'De la jugada 5')}${pasan(10, 'De la jugada 10')}${pasan(TOPE, 'Llegan a la 15')}</div>${zona}
    ${como.length ? `<ul class="jue-como">${como.map(([k, x]) => `<li><b>${COMO[k][0]}</b> <small>${COMO[k][1]}</small><em>${veces(x)}</em></li>`).join('')}</ul>` : ''}`;
  // Con blancas y con negras: la precisión, siempre junto a cómo acabó la partida
  const media = l => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : null), filas = [['ok', 'Sin perder vidas', 'a la 15 sin tropezar', p => esCopa(p.p)], ['me', 'Con la segunda vida', 'a la 15 con un tropiezo', p => esMedalla(p.p)], ['no', 'No llegaste', '', p => !p.p]];
  const jm = c => { const m = media(ent.filter(p => p.c === c).map(p => p.j)); return m == null ? '–' : coma(m); };
  const tabla = `<table class="jue-tab"><tr><th></th><th>♔ Blancas</th><th>♚ Negras</th><th>Precisión</th></tr>${filas.map(([cl, t, s, f]) => { const l = ent.filter(f), pr = media(l.map(p => p.pr).filter(x => x != null));
    return `<tr class="${cl}"><td><b>${t}</b>${s ? `<small>${s}</small>` : ''}</td><td><b>${l.filter(p => p.c === 'w').length}</b></td><td><b>${l.filter(p => p.c === 'b').length}</b></td><td>${cl === 'no' ? '–' : pr == null ? '<small>sin datos aún</small>' : `<b>${Math.round(pr)} %</b>`}</td></tr>`; }).join('')}
    <tr><td>Jugadas de media</td><td><b>${jm('w')}</b></td><td><b>${jm('b')}</b></td><td></td></tr>
    <tr><td>Precisión<small>tus 10 últimas</small></td>${['w', 'b'].map(c => `<td><b>${r.prec[c].m == null ? '–' : `${r.prec[c].m} %`}</b></td>`).join('')}<td></td></tr></table>`;
  // Retos del día y mejores aperturas (6.41.0): fuera, solo lo mejor que has conseguido; al tocar, los intentos y la media
  const res = x => (x.p ? `<span class="si">${premio(x.p)}${nombrePremio(x.p)}</span>` : `<span class="no">${x.k ? `Caíste en la ${x.k}` : `Hasta la ${x.j ?? 0}`}</span>`);
  const mediaDe = it => `de media: ${coma(media(it.map(p => p.j)))} jugadas sin tropezar`, bando = c => (c === 'w' ? 'Con blancas' : 'Con negras');
  const lineas = Object.entries(r.retos).sort((a, b) => b[0].localeCompare(a[0])).flatMap(([f, x]) => {
    // Los intentos del día, por apertura (el día que cambia la versión puede haber dos distintas)
    const g = new Map(); for (const p of ent) if (p.r && p.f === f) { const k = p.n || base(p.a) || 'Reto'; if (!g.has(k)) g.set(k, []); g.get(k).push(p); }
    if (!g.size || (x.n && !g.has(x.n))) g.set(x.n || 'Reto', []);
    return [...g].reverse().map(([nom, it]) => ({ f, nom, it, c: x.c || it[0]?.c, t: x.t, mejor: elMejor(x.n === nom || !it.length ? [x, x.b, ...it] : it) }));
  });
  const retos = lineas.map(({ f, nom, it, c, t, mejor }) => {
    const l = it.length ? it : [mejor], m = media(l.map(p => p.j ?? 0)), cuenta = it.length ? `<p>${it.length} ${it.length === 1 ? 'intento' : 'intentos'} · de media: ${coma(m)} de ${TOPE} jugadas (${Math.round(m / TOPE * 100)} %)</p>` : '';
    return fino(fechaCorta(f), t ? `${esc(nom)} 🐟` : conJugadas(nom, jugadasReto(nom) || APL.jugadasDe(nom)), c, res(mejor), `${cuenta}<ol>${(it.length ? it : [mejor]).map(p => `<li>${res(p)}</li>`).join('')}</ol>`);
  });
  const ap = new Map(); for (const p of ent) { const b = base(p.a); if (!b) continue; const k = b + p.c; if (!ap.has(k)) ap.set(k, { n: b, c: p.c, l: [] }); ap.get(k).l.push(p); }
  const prec = ent.map(p => p.pr).filter(x => x != null), nCopas = ent.filter(p => esCopa(p.p)).length;
  const mejores = [...ap.values()].map(x => ({ ...x, b: elMejor(x.l), m: media(x.l.map(p => p.j)) })).sort((a, b) => rangoPremio(b.b) - rangoPremio(a.b) || b.m - a.m || b.l.length - a.l.length);
  return `<div class="e-malla">
    <div class="e-col">${EST.tarj(1, 'Palmarés', EST.cifras([n, n === 1 ? 'partida' : 'partidas'], [`${Math.round(ent.filter(p => p.p).length / n * 100)} %`, 'con premio'], [prec.length ? `${Math.round(media(prec))} %` : '–', 'precisión'], [nCopas, nCopas === 1 ? 'copa' : 'copas']) + vitrina(r), '', 'palm')}
    ${EST.tarj(3, '¿Dónde tropiezo?', tropiezo, `De tus ${n} partidas, cuántas pasan sin tropezar.`)}</div>
    <div class="e-col">${EST.tarj(2, 'Resumen', barras, `${ult.length === 1 ? 'Tu última partida' : `Tus últimas ${ult.length} partidas`}. El número es la jugada hasta la que llegaste sin tropezar.`, 'llena')}
    ${EST.tarj(4, 'Con blancas y con negras', tabla, 'La precisión, siempre junto a cómo acabó la partida.')}</div>
    ${tarj('Retos del día', retos.length ? larga('jue-ret', retos) : '<p class="nada peq">Aún no has jugado ninguno.</p>', retos.length ? 'Lo mejor que has conseguido en cada uno. Tócalo para ver tus intentos.' : 'Uno nuevo cada día, el mismo para todos.', ' ancha')}
    ${htmlPrecision(ent) ? tarj('Tu precisión, partida a partida', htmlPrecision(ent), 'Cada punto es una partida; cuanto más arriba, mejor.', htmlLineas15() ? '' : ' ancha') : ''}
    ${htmlLineas15() ? tarj('Después de tu línea', htmlLineas15(), 'Al acabar una línea de tu Repertorio, con «Seguir hasta la 15» sigues tú solo contra Stockfish. Aquí, hasta qué jugada llegas sin caer.', htmlPrecision(ent) ? '' : ' ancha') : ''}
    ${mejores.length ? tarj('Mis mejores aperturas', larga('jue-ret', mejores.map((x, i) => fino(i + 1, conJugadas(x.n, APL.jugadasDe(x.n)), x.c, res(x.b), `<p>${bando(x.c)} · ${veces(x.l.length)} · ${mediaDe(x.l)}</p>`)), 'Ver todas'), 'Lo mejor que has conseguido con cada una, en cualquier partida del juego. Tócala para ver la media.', ' ancha') : ''}
    ${tarj(`Mi álbum${Object.keys(r.album).length ? ` · ${Object.keys(r.album).length} ${Object.keys(r.album).length === 1 ? 'cromo' : 'cromos'}` : ''}`, htmlAlbum(r.album, false), Object.keys(r.album).length ? 'Un cromo por cada apertura con la que has ganado una copa de oro o de plata.' : '', ' ancha')}
    ${EST.cierre([...ap.values()].map(x => ({ w: x.n, s: x.c === 'w' ? 'blancas' : 'negras', a: x.l.filter(p => p.p).length, b: x.l.length })), 'Veces que llegas a la jugada 15. Solo aperturas que has jugado 5 veces o más.', 'Cuando juegues una apertura 5 veces, aquí verás si te va bien o mal.', ['Las que mejor te van', 'Las que más te cuestan'])}</div>${tarjeta()}`;
}
export function montarJuego(v) { completarAlbum().then(si => { if (si && v.isConnected) C.pintar(true); }).catch(() => {}); }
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
  <li><b>En cada jugada, solo la palabra:</b> buena jugada, imprecisión, error o error grave, y su casilla se pinta de verde, amarillo o naranja. En rojo, la que te cuesta una vida.</li>
  <li><b>0,5 por debajo:</b> aviso, tu ficha tiembla. <b>1 por debajo:</b> tiembla más. <b>1,5 por debajo:</b> pierdes una vida. Con negras tienes tres décimas más de margen.</li>
  <li><b>Tienes dos vidas</b>: la que avanza y la que espera arriba a la izquierda. Si pierdes la primera, el tablero te enseña el error y sigues desde la última jugada en la que ibas bien. Si pierdes la segunda, se acabó.</li>
  <li><b>Tu récord</b> es la jugada a la que llegas sin perder ninguna vida. Cuando ya has llegado a la 15, lo que se mejora es la precisión.</li>
  <li><b>Copa</b> si llegas a la 15 con las dos vidas. <b>Medalla</b> si pierdes una por el camino.</li>
  <li><b>Oro</b>, si acabas con ventaja (con negras vale igualar) <b>o si juegas casi perfecto</b>: 98 % de precisión o más. <b>Plata</b>, hasta medio peón por debajo. <b>Bronce</b>, si acabas peor.</li>
  <li><b>El castigo:</b> Stockfish juega lo mejor por los dos, por ti y por él. Pasa solo, o a tu ritmo con ◀ ▶.</li>
  <li><b>Al terminar</b>, Stockfish repasa la partida a fondo. Toca una casilla de arriba para ver esa jugada, o recórrela con ◀ ▶: en cada jugada tuya te dice si era la mejor o cuál lo era y cuánto te dejaste. La barra de la izquierda es cómo empezabas; la de la derecha, cómo vas en esa jugada. La lista entera, en «Qué ha pasado». Y mueve cualquier pieza, tuya o suya, para probar otras jugadas. Las flechas son las tres mejores de Stockfish: claras si mueven blancas, oscuras si mueven negras. Nada de eso cambia tu resultado.</li>
  <li><b>El reto del día:</b> una apertura distinta cada día, con una sola vida. Tiene sus propias reglas dentro.</li>
  <li>En las demás partidas, el rival elige entre sus cinco mejores jugadas, sin ceder nunca más de 0,5. Nada de esto toca tu Elo ni tu repaso.</li></ul>`;
const COMO_RETO = `<ol><li>Él abre siempre con la apertura del día. Uno de cada siete días, Stockfish hace el payaso.</li>
  <li>La flecha verde te marca tus primeras jugadas. Solo se mueve esa pieza.</li>
  <li>Cuando se acaban las flechas, estás solo y Stockfish va a tope.</li>
  <li>Tienes una sola vida. Repítelo cuanto quieras: se queda lo mejor que consigas.</li></ol>`;
const btnMusica = () => `<button type="button" class="sr-ico" id="sr-musica" aria-pressed="${MU.encendida()}" aria-label="Música" title="Música">${MU.encendida() ? '<svg viewBox="0 0 24 24"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M9 18V6l10-2v12M3 3l18 18"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>'}</button>`;
export const cabecera = (href, sub, tit = 'Apertura sin red') => `<div class="cab-vista sr-cab"><a href="${href}" class="btn-ico" aria-label="Volver">${C.ico('atras')}</a><div class="sr-tit"><h1>${tit}</h1><small>${sub}</small></div>${btnMusica()}<button type="button" class="sr-ico" id="sr-duda" aria-label="Cómo se juega" title="Cómo se juega">?</button></div>`;
export function comunes(v, alMusica = () => {}, reglasReto = false) {   // reglasReto: true, o la ayuda de otro juego ({ tit, html })
  const ay = reglasReto.html ? reglasReto : reglasReto ? { tit: 'Cómo va el reto', html: COMO_RETO } : { tit: 'Cómo se juega', html: INSTRUCCIONES };
  v.querySelector('#sr-musica').addEventListener('click', e => { const si = !MU.encendida(); MU.encender(si); e.currentTarget.outerHTML = btnMusica(); comunesMusica(v, alMusica); alMusica(si); });
  v.querySelector('#sr-duda').addEventListener('click', () => {
    const d = document.createElement('dialog'); d.className = 'sr-ayuda'; d.innerHTML = `<h2>${ay.tit}</h2>${ay.html}<button type="button" class="sr-btn oro">Entendido</button>`;
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('button')) d.close(); }); d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal();
  });
}
function comunesMusica(v, al) { v.querySelector('#sr-musica').addEventListener('click', e => { const si = !MU.encendida(); MU.encender(si); e.currentTarget.outerHTML = btnMusica(); comunesMusica(v, al); al(si); }); }
let dentro = false;   // para que la entrada (el foco y el acorde) solo salga al venir de fuera
export function otroMundo() {
  document.body.classList.add('sin-red');
  C.limpieza(() => { document.body.classList.remove('sin-red'); MU.parar(); setTimeout(() => { if (!document.body.classList.contains('sin-red')) dentro = false; }, 60); });
}
// (6.42.1) Cada juego se abre con su arpegio, solo al llegar de fuera
export const llegar = cual => { if (dentro) return false; dentro = true; MU.entrar(cual); return true; };
function entrada() {
  if (!llegar('apertura') || quieto()) return;
  const d = document.createElement('div'); d.className = 'sr-foco'; d.innerHTML = `<div class="cg-wrap">${pieza('pawn', 'white')}</div><i></i>`;
  const fuera = () => d.remove(); d.addEventListener('pointerdown', fuera); document.body.append(d); setTimeout(fuera, 1900); C.limpieza(fuera);
}
export function vSinRed(v, sub, q) {
  if (sub === 'seguir') return vSeguir(v, q);
  if (sub === 'reto') { document.body.classList.add('sr-azul'); C.limpieza(() => document.body.classList.remove('sr-azul')); if (!q?.get('ya')) return vPuerta(v); }
  if (['blancas', 'negras', 'reto'].includes(sub)) { otroMundo(); dentro = true; document.body.classList.add('sr-jugando'); C.limpieza(() => document.body.classList.remove('sr-jugando')); return partida(v, sub); }
  otroMundo(); M.preparar(); APL.cargar();
  const r = resumen(), hoy = C.hoy(), reto = retoDe(hoy), hecho = hechoDe(r.retos, reto), primera = !localStorage.getItem('mdp-sinred-visto');
  localStorage.setItem('mdp-sinred-visto', '1');
  v.innerHTML = `<div class="sr">${cabecera('#/repertorio', 'Sobrevive 15 jugadas por instinto')}
    <div class="sr-sala">
      <a class="sr-reto" href="#/sin-red/reto"><small>El reto del día · ${fechaBonita(hoy)}</small><b>${nombreReto(reto)}</b>
        <span>${hecho ? `Lo mejor: ${logro(hecho)}` : 'Uno nuevo cada día, el mismo para todos'}</span><i>${hecho ? 'Otra vez' : '¡Adelante!'}</i></a>
      <div class="sr-puertas"><a class="sr-bando cg-wrap b" href="#/sin-red/blancas">${pieza('pawn', 'white')}<b>Blancas</b><small>${r.record.w ? `Récord: ${r.record.w >= TOPE ? dicho15(r.mejor15.w) : r.record.w}` : 'Sin estrenar'}</small></a>
        <a class="sr-bando cg-wrap n" href="#/sin-red/negras">${pieza('pawn', 'black')}<b>Negras</b><small>${r.record.b ? `Récord: ${r.record.b >= TOPE ? dicho15(r.mejor15.b) : r.record.b}` : 'Sin estrenar'}</small></a></div></div>
    <details class="sr-como"${primera ? ' open' : ''}><summary>Cómo se juega</summary>${INSTRUCCIONES}</details>
    ${r.n ? `<section class="sr-panel"><h2>Tus números</h2>${htmlEstadisticas(r)}<a class="sr-btn sr-a-est" href="#/progreso?tab=juego">Todas tus estadísticas</a></section>` : ''}
    <section class="sr-panel">${htmlAlbum(r.album)}</section></div>`;
  comunes(v); entrada(); completarAlbum().then(si => { if (si && v.isConnected) C.pintar(true); });
}
// El nombre del reto; el color, en pequeño, a su derecha
const nombreReto = r => `${esc(r.titulo)}${r.troll ? ' 🐟' : ''} <em class="sr-lado">${r.color === 'white' ? '♔ con blancas' : '♚ con negras'}</em>`;
const hechoDe = (retos, r) => (retos[r.f]?.n === r.nombre ? elMejor([retos[r.f], retos[r.f].b]) : null);   // lo mejor que has hecho hoy
const logro = x => (x.p ? nombrePremio(x.p).toLowerCase() : `caíste en la ${x.k}`);
const dicho15 = pr => `${TOPE} jugadas${pr == null ? '' : `, con ${Math.round(pr)} %`}`;   // con la 15 ya hecha, lo que se mejora es la precisión
// ---------------------------------------------------------------------
//  LA PUERTA DEL RETO (6.36.0): qué toca hoy y cómo va
// ---------------------------------------------------------------------
function vPuerta(v) {
  otroMundo(); dentro = true; M.preparar(); APL.cargar(); cargarLibro(); MU.fanfarria();
  const hoy = C.hoy(), r = retoDe(hoy), hecho = hechoDe(datos().retos, r), n = r.guiadas;
  v.innerHTML = `<div class="sr">${cabecera('#/sin-red', fechaBonita(hoy), 'El reto del día')}
    <div class="sr-portada"><h2>${nombreReto(r)}</h2>
      <p>${r.troll ? 'Hoy Stockfish hace el payaso. Después, sobrevive hasta la 15.' : n ? `Arranque guiado: ${n} ${n === 1 ? 'jugada' : 'jugadas'}. Después, sobrevive hasta la 15.` : 'Hoy no hay arranque guiado: sobrevive hasta la 15.'}</p>
      ${hecho ? `<p class="sr-hecho">Lo mejor que has conseguido: <b>${logro(hecho)}</b></p>` : ''}
      <a class="sr-btn oro" href="#/sin-red/reto?ya=1">${hecho ? 'Otra vez' : '¡Adelante!'}</a></div>
    ${hecho ? '' : `<p class="sr-aviso">⏳ Si hoy no la juegas, <b>no vuelve hasta dentro de 120 días</b>.</p>`}
    <section class="sr-panel sr-normas"><h2>Cómo va el reto</h2>${COMO_RETO}</section></div>`;
  comunes(v, () => {}, true);
}

// ---------------------------------------------------------------------
//  EL RIVAL: entre sus cinco mejores, las que no ceden más de medio peón. Las mejores salen más; un poco más las que
//  tienen nombre y un poco menos las que ya te ha jugado últimamente (se recuerda en el dispositivo, 30 partidas)
// ---------------------------------------------------------------------
const pos = fen => fen.split(' ').slice(0, 4).join(' ');
const recientes = () => { try { return JSON.parse(localStorage.getItem('mdp-sinred-rival')) || []; } catch { return []; } };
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
// (6.35.0) El rival del RETO DEL DÍA respeta la apertura: en sus cinco primeras jugadas (r.respeta) elige entre las variantes que Lichess
// tiene con nombre ahí (js/reto-libro.json: ya sin las que regalan algo; el número es cuánto se juega) y, si no quedan, su
// plan típico, siempre que no ceda más de 0,6. Desde la sexta, o si no hay nada típico, la mejor: a tope.
// Los días troll sigue su guion; la jugada que regale una pieza se la salta.
const CEDE = 60, CEDE_TROLL = 200;
let libro = null;
const cargarLibro = () => (libro ? Promise.resolve() : fetch(new URL('./reto-libro.json', import.meta.url)).then(r => r.json()).then(d => { libro = d; }).catch(() => {}));
async function jugadaReto(fen, cands, reto, n, azar, tuya) {
  const mejor = { ...cands[0], j: tras(fen, cands[0].uci) }; if (cands[0].cp > 9000) return mejor;
  const vale = async uci => { const j = tras(fen, uci), ya = cands.find(x => x.uci === uci); if (ya) return { ...ya, j }; const c = reglas(j.fen); if (c.isGameOver()) return null; const y = (await mirar(j.fen, { multipv: 1 }))[0]; return y ? { uci, cp: -y.cp, j } : null; };
  const deSan = san => { try { const m = reglas(fen).move(san); return m.from + m.to + (m.promotion || ''); } catch { return null; } };
  if (reto.troll) {
    if (reto.plan[0] === 'espejo') {   // copia tu última jugada, en su lado del tablero
      const u = n <= 7 && tuya && [...tuya].map((ch, i) => (i === 1 || i === 3 ? 9 - ch : ch)).join(''); let legal = false; try { legal = !!u && !!tras(fen, u); } catch { /* no se puede copiar */ }
      const x = legal && await vale(u); return x && cands[0].cp - x.cp <= 120 ? x : mejor;
    }
    for (let i = 0; i < 4 && reto.paso < reto.plan.length; i++) {
      const uci = deSan(reto.plan[reto.paso++]), x = uci && await vale(uci); if (x && cands[0].cp - x.cp <= CEDE_TROLL && x.cp > -400) return x;
    }
    return mejor;
  }
  if (n > reto.respeta) return mejor;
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

const HONDO = 18;   // lo que mira Stockfish en el repaso final
const SIGNO = { b: ['??', 'errores graves', 'error grave'], m: ['?', 'errores', 'error'], i: ['?!', 'imprecisiones', 'imprecisión'], ok: ['✓', 'buenas', 'buena'] };
const marcaDe = cae => (cae >= 15 ? 'b' : cae >= 10 ? 'm' : cae >= 5 ? 'i' : 'ok');
// ---------------------------------------------------------------------
//  LA PARTIDA
// ---------------------------------------------------------------------
function partida(v, tipo) {
  const hoy = C.hoy(), reto = tipo === 'reto' ? retoDe(hoy) : null, tema = reto ? (reto.troll ? 'troll' : 'reto') : '', color = reto ? reto.color : tipo === 'negras' ? 'black' : 'white', lim = limites(color);
  const antes = resumen(), record = antes.record[letra(color)], reto0 = reto ? hechoDe(antes.retos, reto) : null;
  const mia = k => (k % 2 === 0) === (color === 'white'), numDe = k => Math.floor(k / 2) + 1;
  const VIDAS = reto ? 1 : 2;
  let js = [], hist = [], ini = 0, token = 0, fallos = 0, vista = null, ultCaida = null, precision = null, final15 = null, limpia = null, caidaEn = null, zona = 0, acabada = false, guardada = false, mirando = false, barra = null, caida = null, vistasRival = [], cuadros = [], retoHecho = null, ojo = null, guia = null, arranca = false;
  v.innerHTML = `<div class="sr" data-zona="0">${cabecera(reto ? '#/sin-red/reto' : '#/sin-red', reto ? nombreReto(reto) : `Juegas con ${color === 'white' ? 'blancas' : 'negras'}`, reto ? 'El reto del día' : undefined)}
    <div class="jg-tarjeta sr-juego" id="sr-juego">
      <div class="jg-izq"><div class="sr-camino cg-wrap" id="sr-camino" role="img" aria-label="Tu camino de 15 jugadas"></div>
        <div class="sr-nombre" id="sr-nombre" aria-live="polite"><b></b><small></small></div>
        <div class="jg-tab-caja"><div id="sr-tab"></div></div>${PASO_JUEGO}</div>
      <div class="jg-der"><div class="sr-fijo"></div><div id="sr-hist"></div><div class="sr-msg" id="sr-msg" aria-live="polite"></div><div class="sr-botones" id="sr-botones"></div><div id="sr-final"></div></div>
    </div></div>`;
  const $ = s => v.querySelector(s), raiz = $('.sr'), juego = $('#sr-juego');
  barra = barraVertical($('.jg-tab-caja')); barra.colocar();
  // Con el tablero a un lado, ◀ ▶ va en la columna, a la vista
  const alaColumna = si => { if (!si) $('.jg-izq').prepend($('#sr-camino'), $('#sr-nombre')); if (si) $('.sr-fijo').append($('#sr-camino'), $('#sr-nombre'), $('.sr-paso')); else $('.jg-izq').append($('.sr-paso')); };
  if (conColumna(juego)) { juego.classList.add('con-columna'); alaColumna(true); }
  const debajo = () => ($('#sr-msg').offsetHeight || 60) + 62;
  const tab = crearTableroJuego($('#sr-tab'), { fen: FEN_INICIAL, orientacion: color, color, pedirPromocion: C.pedirPromocion, caja: juego, abajo: () => Math.min(debajo(), 132), abajoLateral: () => 12,
    alAjustar: (_l, lateral) => {   // en horizontal, el camino y el nombre van a la columna: el tablero, entero
      if (juego.classList.toggle('con-columna', lateral) !== !!$('.jg-der #sr-camino') || lateral !== !!$('.jg-der .sr-paso')) alaColumna(lateral);
    }, alMover: uci => (guia ? guia(uci) : repaso.activo() ? repaso.jugar(uci) : mover(uci)) });
  const repaso = crearRepaso({ v, tab, barra, caja: $('.sr-paso'), color, dos: true, marca: j => (j.cae != null && marcaDe(j.cae) !== 'ok' ? SIGNO[marcaDe(j.cae)][0] : null), alVer: (k, n) => { alVer(k); alPaso(k, n); if (acabada) $('#sr-camino').querySelectorAll('[data-cas]').forEach(s => s.classList.toggle('ya', k > 0 && +s.dataset.cas === numDe(k - 1) && mia(k - 1))); } }); let alVer = () => {};
  // (6.41.0) Al pasar por una jugada tuya: si era la mejor o cuál lo era, con su flecha
  function alPaso(k, n) {
    if (k == null || !acabada) return; const x = hist.find(y => y.fen === n.f), t = mejorTxt(x), s = v.querySelector('.sr-paso-txt small'); if (!t || !s) return; s.innerHTML = t; s.className = x.buena === x.uci || x.deja < 5 ? 'bien' : '';
    if (x.buena !== x.uci && x.deja >= 5 && !n.formas.some(f => f.brush === 'green')) { n.formas = [...n.formas, { orig: x.buena.slice(0, 2), dest: x.buena.slice(2, 4), brush: 'green' }]; tab.formas(n.formas); }
  }
  C.limpieza(() => { token++; repaso.cerrar(); ojo?.hasta(1); M.parar(); tab.cerrar(); if (fallos && !guardada) apuntar(null, true); });
  comunes(v, si => { if (si && !acabada && !caida) { MU.empezar(tema); MU.nivel(zona, 0); } }, !!reto);
  const fen = () => (js.length ? js.at(-1).fen : FEN_INICIAL), hechas = () => js.filter((_, k) => mia(k)).length;

  // Cada casilla, lo buena que fue esa jugada: verde, amarilla (imprecisión), naranja (error que aguantas) y roja (la que te cuesta la vida)
  const COLOR_CAS = { ok: 0, i: 1, m: 2, b: 2 };
  // El camino: verdes las hechas, tu bandera en el récord y el peón (o la dama) donde estás
  function pintarCamino(que = 'pawn', cae = false) {
    const n = Math.min(TOPE, Math.max(1, hechas() + (cae || que === 'queen' || js.length && mia(js.length - 1) ? 0 : 1)));
    const reserva = fallos < VIDAS - 1 || (cae && fallos < VIDAS);   // mientras cae el primero, el otro sigue esperando
    $('#sr-camino').innerHTML = (reserva && !acabada ? `<em class="sr-reserva" title="Tu otra vida">${pieza('pawn', color)}</em>` : '') + Array.from({ length: TOPE }, (_, i) => { const c = i + 1;
      return `<span class="${c < n || que === 'queen' || (acabada && cuadros[c] !== undefined) ? 'h' : ''}${c === n ? ' aqui' : ''}${cuadros[c] ? ' c' + cuadros[c] : ''}"${acabada && !caida && cuadros[c] !== undefined ? ` role="button" tabindex="0" data-cas="${c}" aria-label="Tu jugada ${c}"` : ''}>${c === record && record < TOPE ? '<u class="sr-bandera" title="Tu récord"></u>' : ''}${c === n ? pieza(que, color) : c === TOPE ? '<b>♛</b>' : ''}</span>`; }).join('');
    $('#sr-camino').classList.toggle('cae', cae); $('#sr-camino').setAttribute('aria-label', `Jugada ${n} de ${TOPE}`);
  }
  function pintarNombre() {
    const x = APL.nombreDe({ jugadas: js }), n = hechas() + 1, falta = record - n + 1;
    $('#sr-nombre b').textContent = x?.nombre || (js.length ? 'Terreno desconocido' : 'La posición inicial');
    $('#sr-nombre small').textContent = limpia == null && record && record < TOPE && falta > 0 && falta <= 3 ? `Estás a ${falta} de tu récord` : limpia == null && record && record < TOPE && falta <= 0 ? '¡Has superado tu récord!' : !js.length && record >= TOPE ? `Tu récord: ${dicho15(antes.mejor15[letra(color)])}` : `Jugada ${Math.min(caida || acabada ? Math.max(1, n - 1) : n, TOPE)} de ${TOPE}${fallos && !caida && !acabada ? ' · tu última vida' : ''}`;
  }
  const decir = (t, s = '', cls = '') => { const m = $('#sr-msg'); m.className = 'sr-msg ' + cls; m.innerHTML = `<b>${t}</b>${s ? `<small>${s}</small>` : ''}`; };
  const decirCaida = x => { if (!acabada) return decir(x.palabra, 'Pierdes una vida. Te queda otra', 'caido'); decir('', '', 'caido'); $('#sr-msg').innerHTML = `<p><b>${VIDAS > 1 && !acabada ? 'Pierdes una vida' : 'Al suelo'} en la ${x.num}</b>${x.corta ? ` · ${esc(x.corta)}` : ''}</p>${x.texto ? `<p>${x.texto}</p>` : ''}`; };
  const botones = h => { $('#sr-botones').innerHTML = h; };
  const terminarBtn = () => botones('<button type="button" class="sr-btn" data-sr="terminar">Terminar</button>');
  function ponerZona(cp) {
    const z = cp <= lim.rojo ? 2 : cp <= lim.ambar ? 1 : 0, sube = z > zona, vuelve = z === 0 && zona > 0; zona = z; raiz.dataset.zona = z;
    MU.nivel(z, Math.max(0, Math.min(1, (lim.rojo - cp) / (FIN - ROJO))));
    if (sube) { raiz.classList.remove('parpadea'); void raiz.offsetWidth; raiz.classList.add('parpadea'); }
    return vuelve;
  }
  // (6.42.0) Lo que dice de tu jugada: solo la palabra. Debajo, cómo vas, si vas por debajo
  const PALABRA = { ok: ['Buena jugada', 'bien'], i: ['Imprecisión', 'ambar'], m: ['Error', 'caido'], b: ['Error grave', 'caido'] };
  function teToca(vuelve = false) {
    tab.poner({ fen: fen(), ultima: js.at(-1)?.uci, mio: true });
    pintarCamino(); pintarNombre(); terminarBtn(); ojo = M.sonda(fen(), HONDO);   // mientras piensas, Stockfish va mirando
    const x = js.length > ini + 1 && mia(js.length - 2) && js.at(-2).cae != null ? PALABRA[marcaDe(js.at(-2).cae)] : null;
    if (zona === 2) decir(x?.[0] || 'Ojo', 'Vas más de un peón por debajo', 'rojo');
    else if (zona === 1) decir(x?.[0] || 'Ojo', 'Vas medio peón por debajo', x?.[1] === 'caido' ? 'caido' : 'ambar');
    else if (vuelve) decir('¡Te has recuperado!', 'Vuelves a pisar firme', 'bien');
    else if (arranca) decir('Ahora, tú. ¡Sobrevive!', '', 'bien');
    else if (x) decir(x[0], 'Te toca', x[1]);
    else decir('Te toca', js.length > 1 ? '' : 'Mueve lo que te pida el instinto');
  }
  async function rival(cands, tk) {
    const x = reto ? await jugadaReto(fen(), cands, reto, numDe(js.length), azarDe(hoy + pos(fen())), js.at(-1)?.uci) : elegir(fen(), cands, Math.random, false);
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
    const tk = ++token; js = []; hist = []; ultCaida = vista = precision = final15 = null; zona = 0; fallos = 0; limpia = null; caidaEn = null; acabada = guardada = false; caida = null; retoHecho = null; cuadros = []; vistasRival = []; raiz.dataset.zona = 0; raiz.classList.remove('parpadea'); barra?.ver(false); $('#sr-final').innerHTML = $('#sr-hist').innerHTML = ''; guia = null; arranca = false; if (reto) reto.paso = 0;
    MU.empezar(tema); tab.poner({ fen: FEN_INICIAL }); pintarCamino(); decir(reto ? `Sobrevive ${esc(reto.al)}` : 'Preparados…'); botones('');
    try {
      await Promise.all([APL.cargar(), M.preparar(), reto ? cargarLibro() : null]); if (tk !== token) return;
      // El arranque del reto (6.36.0): él mueve solo; tú, lo que dice la flecha. No cuenta en la precisión
      for (const [k, san] of (reto?.jugadas || []).entries()) {
        const c = reglas(fen()), m = c.move(san), x = { san: m.san, uci: m.from + m.to + (m.promotion || ''), fen: c.fen(), ev: null, puesta: true };
        if (mia(k)) await sigueFlecha(x, k); else await pausa(k ? 650 : 480);
        if (tk !== token) return;
        js.push(x); if (mia(k)) cuadros[numDe(k)] = 'p'; tab.poner({ fen: x.fen, ultima: x.uci }); tab.sonar(x.san); if (mia(k)) MU.jugada(numDe(k)); pintarCamino(); pintarNombre();
      }
      ini = js.length;
      if (reto) { arranca = true; $('#sr-hist').innerHTML = `<div class="sr-hist"><h2>${reto.troll ? esc(reto.titulo) + ' 🐟' : `Esto es ${esc(reto.un)}`}</h2><p>${reto.texto}</p></div>`; }
      if (!mia(js.length)) { decir('Abre el rival…'); await rival(await mirar(fen()), tk); } else { if (js.length) js.at(-1).ev = (await mirar(fen(), { multipv: 1 }))[0]?.cp ?? 0; if (tk === token) teToca(); }
    } catch (e) { if (tk === token) { console.error(e); decir('Stockfish no arranca', 'Cierra la app, ábrela otra vez y prueba de nuevo', 'rojo'); } }
  }
  const sigueFlecha = (x, k) => new Promise(ok => {
    const solo = { orig: x.uci.slice(0, 2), dest: x.uci.slice(2, 4), alFallar: () => { efecto('imposible'); const m = $('#sr-msg'); m.classList.remove('no'); void m.offsetWidth; m.classList.add('no'); } };
    guia = () => { guia = null; ok(); };
    tab.poner({ fen: fen(), ultima: js.at(-1)?.uci, mio: true, solo, formas: [{ ...solo, brush: 'green' }] }); pintarCamino(); pintarNombre();
    $('#sr-nombre small').textContent = `Arranque guiado · ${numDe(k)} de ${reto.guiadas}`; decir('Sigue la flecha', esc(reto.frases[k]), 'guia');
  });
  async function mover(uci) {
    if (acabada || caida || mirando) return;
    const tk = ++token, previa = js.length ? js.at(-1).ev ?? 0 : 30, x = tras(fen(), uci), a0 = fen(), miro = ojo; miro?.hasta(12); js.push(x); arranca = false; $('#sr-hist').innerHTML = '';
    tab.poner({ fen: fen(), ultima: uci }); tab.sonar(x.san); pintarNombre(); mirando = true;
    decir('El rival piensa…', '', zona === 2 ? 'rojo' : zona === 1 ? 'ambar' : '');
    try {
      const c = reglas(fen()); let cands = null, ev;
      if (c.isCheckmate()) ev = 10000; else if (c.isDraw() || c.isStalemate()) ev = 0;
      else {
        cands = await mirar(fen()); ev = -cands[0].cp; if (tk !== token) return;
        if (ev <= lim.fin + 25) { const y = (await mirar(fen(), { multipv: 1, depth: 16 }))[0]; if (tk !== token) return; if (y) ev = -y.cp; }   // antes de tirarte, lo mira mejor
      }
      // Antes de decir que es floja, se asegura: las dos posiciones, más hondo
      let previa1 = previa; if (cands && M.probGanar(previa) - M.probGanar(ev) >= 5) {
        const a = miro?.d >= 15 && miro.fen === a0 ? miro.en() : (await mirar(a0, { multipv: 1, depth: 16 }))[0], b = (await mirar(fen(), { multipv: 1, depth: 16 }))[0]; if (tk !== token) return;
        if (a && b) { ev = -b.cp; previa1 = (a.uci || a.pv[0]) === uci ? ev : Math.max(a.cp, ev); }
      }
      x.ev = ev; x.pierde = Math.max(0, previa1 - ev); x.cae = Math.max(0, M.probGanar(previa1) - M.probGanar(ev)); hist.push({ ojo: miro, k: js.length - 1, ev, previa, cae: x.cae, txt: etiqueta(js, js.length - 1), uci: x.uci, fen: x.fen, antes: js.length > 1 ? js.at(-2).fen : FEN_INICIAL, vida: fallos, ucis: js.map(j => j.uci) });
      if (ev <= lim.fin) return caer(x, tk);
      const n = numDe(js.length - 1); cuadros[n] = COLOR_CAS[marcaDe(x.cae)]; MU.jugada(n);
      if (!cands || n >= TOPE) { ponerZona(ev); return completar(); }
      pintarCamino(); decir(...[PALABRA[marcaDe(x.cae)]].flatMap(([t, c]) => [t, '', c])); await rival(cands, tk);
    } catch (e) { if (tk === token) { console.error(e); js.pop(); decir('Stockfish se ha parado', 'Prueba otra vez', 'rojo'); tab.poner({ fen: fen(), ultima: js.at(-1)?.uci, mio: true }); } }
    finally { if (tk === token) mirando = false; }
  }
  // Al suelo. Si has ido cediendo poco a poco, se señala la jugada que más te costó
  async function caer(x, tk) {
    mirando = false; const k = js.length - 1, ult = mia(k) ? k : k - 1, num = numDe(ult);
    let peor = ult; for (let i = ini; i <= ult; i++) if (mia(i) && (js[i].pierde || 0) > (js[peor].pierde || 0)) peor = i;
    if ((js[ult].pierde || 0) >= 80) peor = ult;   // la última ya era un error claro: es esa
    if (limpia == null) { limpia = num - 1; caidaEn = num; } fallos++; cuadros[num] = 'x';
    const ultima = fallos >= VIDAS, u = js[ult], mk = marcaDe(u.cae || 0); caida = { palabra: k !== ult ? 'Te han dado mate' : mk === 'ok' ? 'Vas 1,5 por debajo' : PALABRA[mk][0], ult, peor, num, js: js.slice(), castigo: null, texto: '', antes: null, despues: null };
    raiz.dataset.zona = 3; tab.poner({ fen: fen(), ultima: js[k].uci, formas: [signoEn(js[ult].uci.slice(2, 4), 'mal')] }); pintarCamino('pawn', true); pintarNombre(); MU.caer(); if (!MU.encendida()) efecto('mal'); if (navigator.vibrate) try { navigator.vibrate([60, 40, 120]); } catch { /* no hay */ }
    if (reto && !retoHecho) retoHecho = { k: num, p: null, s: serie() };
    // Qué ha pasado se mira por detrás: durante la partida, solo la palabra (y el error, si lo pides)
    const suya = caida, linea = js.slice(), n0 = fallos; suya.listo = porQue(suya, linea, { k, ult, peor }).then(() => { if (n0 === 1) comoCae = suya.como || null; });
    ultCaida = suya; decirCaida(suya);
    if (ultima) { decir(suya.palabra, 'Pierdes tu última vida', 'caido'); botones(''); await suya.listo; if (tk !== token) return; await final(null); return verCastigo(); }
    botones('<button type="button" class="sr-btn oro" data-sr="volver">Seguir con la otra vida</button><button type="button" class="sr-btn" data-sr="error">Verlo otra vez</button><button type="button" class="sr-btn" data-sr="terminar">Terminar</button>');
    await Promise.all([suya.listo, pausa(1300)]); if (tk === token && caida === suya) verCastigo();   // (6.42.1) el error se enseña solo
  }
  async function porQue(caida, js, { k, ult, peor }) {
    try {
      const fenAntes = i => (i ? js[i - 1].fen : FEN_INICIAL), buena = async i => { const y = (await mirar(fenAntes(i), { multipv: 1, depth: 14 }))[0]; return tras(fenAntes(i), y.uci); };
      const bPeor = await buena(peor); if (!v.isConnected) return;
      const bUlt = peor === ult ? bPeor : await buena(ult);
      const j = k === ult ? await juzgar(bUlt.fen, js[ult].fen, fenAntes(ult)) : { castigo: [], antes: null, despues: color === 'white' ? 0 : 100, texto: 'Te han dado mate.', frase: '' };
      const texto = j.nivel === 'igual' || j.nivel === 'floja' ? 'La posición ya no se aguanta.' : j.texto, f = String(j.frase || texto).replace(/\.$/, ''), corta = (/^(Pierdes|Cambias)/.test(f) ? 'quedas peor: ' : '') + f[0].toLowerCase() + f.slice(1);
      Object.assign(caida, { castigo: j.castigo, antes: j.antes, despues: j.despues, corta, dice: f[0].toUpperCase() + f.slice(1),
        texto: `${peor === ult ? '' : `La que más te costó: <b>${esc(etiqueta(js, peor))}</b>. `}Lo bueno era <b>${esc(etiqueta([...js.slice(0, peor), bPeor], peor))}</b>`,
        como: /mate/i.test(texto + (j.frase || '')) ? 'mate' : peor !== ult ? 'poco' : /^No pierdes/.test(j.frase || '') ? 'plan' : 'golpe' });
    } catch (e) { console.error(e); }
  }
  let comoCae = null;
  // El castigo en el tablero, con la barra: a tu ritmo con ◀ ▶ o solo, a 2 segundos por jugada. Si aún te queda un peón,
  // solo se mira: con el tablero libre y Stockfish al lado sería trampa
  async function verCastigo() {
    const x = ultCaida; if (!x || (!caida && !acabada)) return; const tk = ++token; await x.listo; if (tk !== token || !v.isConnected) return;
    const viva = caida; if (caida) repaso.cargar(x.js, x, { libre: false });
    await repaso.castigo(); if (viva && viva === caida && tk === token && x.dice) decir(x.dice, 'Pierdes una vida. Te queda otra', 'caido');
  }
  // Sale el peón de reserva: salta por las casillas hasta la última jugada en la que ibas bien
  function volver() {
    if (!caida) return; let k = caida.peor; while (k - 2 >= ini && (js[k - 2]?.ev ?? 0) <= lim.ambar) k -= 2;
    const desde = $('.sr-reserva piece')?.getBoundingClientRect();
    token++; repaso.cerrar(); caida = null; barra?.ver(false); js = js.slice(0, k); for (let c = numDe(k); c <= TOPE; c++) delete cuadros[c];
    zona = 0; MU.empezar(tema); $('#sr-camino').classList.remove('cae'); teToca(ponerZona(js.length ? js.at(-1).ev ?? 0 : 0) && false);
    if (!zona) decir('Te queda una vida', 'Sigues desde donde aún ibas bien', '');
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
    tab.poner({ fen: fen(), ultima: js.at(-1).uci }); pintarNombre(); decir('¡Has llegado a la 15!', 'Veamos cómo quedas…', 'bien'); botones(''); await pausa(700); if (tk !== token) return;
    // El resultado se mira con más calma que durante la partida
    await mejores(); if (tk !== token) return; let ev = js.at(-1).ev ?? 0; if (!mia(js.length - 1)) try { const s = await M.sonda(fen(), HONDO, 1500).listo; if (s.d && !reglas(fen()).isGameOver()) js.at(-1).ev = ev = s.en().cp; } catch { /* vale la de antes */ }
    if (tk !== token) return;
    final15 = ev; const tipo = (fallos ? 'm-' : '') + colorPremio(ev, color, precisionMia()), copaGanada = esCopa(tipo), oro = colorDe(tipo) === 'oro';
    pintarCamino(oro ? 'queen' : 'pawn'); raiz.dataset.zona = oro ? 4 : 0;
    if (reto && !retoHecho) retoHecho = { p: tipo, s: serie() };
    if (colorDe(tipo) === 'bronce') { MU.parar(); efecto('fin'); } else MU.coronar(oro);
    if (tipo === 'oro' || (copaGanada && antes.copas.oro + antes.copas.plata === 0)) confeti();
    final(tipo);
  }
  function apuntar(tipo, saliendo = false) {
    if (guardada) return Promise.resolve(); guardada = true;
    const x = APL.nombreDe({ jugadas: js }), jl = limpia ?? Math.max(0, hechas()), quien = letra(color), pr = precisionMia();
    const p = { id: D.nuevoId(), f: hoy, c: quien, j: jl, h: hechas(), x: fallos, p: tipo, a: x?.nombre || null, ...(caidaEn ? { k: caidaEn } : {}), ...(comoCae ? { m: comoCae } : {}), ...(final15 != null ? { e: Math.round(final15) } : {}), ...(pr != null ? { pr: Math.round(pr) } : {}), ...(!tipo && !fallos ? { q: 1 } : {}), ...(hist.length ? { g: hist.filter(y => marcaDe(y.cae) === 'b').length } : {}), ...(reto ? { r: 1, n: reto.nombre } : {}) };
    if (!reto && vistasRival.length) try { localStorage.setItem('mdp-sinred-rival', JSON.stringify([...recientes(), vistasRival].slice(-30))); } catch { /* sin sitio */ }
    return guardar(d => {
      d.partidas.push(p);
      if ((tipo === 'oro' || tipo === 'plata') && x) { const n = base(x.nombre), y = d.album[n]; d.album[n] = { n: (y?.n || 0) + 1, c: y?.c || quien, fen: y?.fen || js[x.ply - 1].fen, v: { ...(y?.v || {}), [x.nombre]: 1 }, f: y?.f || hoy }; }
      if (reto && retoHecho) {
        const y = d.retos[hoy], suyo = y?.n === reto.nombre ? y : null; if (y && !suyo) return;   // el día que cambia la versión puede haber otro
        d.retos = Object.fromEntries(Object.entries({ ...d.retos, [hoy]: suyo ? (rangoPremio(retoHecho) > rangoPremio(elMejor([suyo, suyo.b])) ? { ...suyo, b: retoHecho } : suyo) : { ...retoHecho, n: reto.nombre, c: quien, ...(reto.troll ? { t: 1 } : {}) } }).sort().slice(-130));
      }
    }).catch(e => { if (!saliendo) console.error(e); });
  }
  // Tu precisión, con la cuenta de Lichess: todas tus jugadas de la partida, también las que te tiraron
  // (6.41.0) La mejor en cada jugada tuya, al acabar. Si la tuya era la mejor, no resta nada: así el 98 % no baila
  // (6.42.0) A fondo y de una vez: de aquí salen los números, los colores y la precisión
  async function mejores() {
    if (hist.every(x => x.buena)) return; decir('Stockfish repasa tu partida', 'A fondo, jugada a jugada<span class="md-barrita"><i style="--x:0%"></i></span>'); botones('');
    const hondo = async (f, ya) => (ya?.fen === f && ya.d >= HONDO ? ya : await M.sonda(f, HONDO, 1500).listo);
    for (const [i, x] of hist.entries()) { if (x.buena) continue; if (!v.isConnected) return;
      try {
        const a = await hondo(x.antes, x.ojo); $('.md-barrita i')?.style.setProperty('--x', `${Math.round((i + .5) / hist.length * 100)}%`); if (!a.d) continue; const y = a.en(), over = reglas(x.fen).isGameOver(); let ev = x.ev;
        if (!over) { const b = await hondo(x.fen); if (b.d) ev = -b.en().cp; }
        const suya = y.pv[0] === x.uci; x.buena = y.pv[0]; x.ev = ev; x.previa = suya ? ev : Math.max(y.cp, ev); x.deja = suya ? 0 : Math.max(0, Math.min(y.cp, 1500) - Math.max(ev, -1500)); x.cae = Math.max(0, M.probGanar(x.previa) - M.probGanar(ev));
        for (const l of [js, caida?.js || []]) { const j = l.find(z => z.fen === x.fen); if (!j) continue; j.ev = ev; j.cae = x.cae; j.pierde = Math.max(0, x.previa - ev); if (x.k && l[x.k - 1]) l[x.k - 1].ev = x.previa; const n = numDe(x.k); if (cuadros[n] !== 'x' && cuadros[n] !== 'p') cuadros[n] = COLOR_CAS[marcaDe(x.cae)]; }
        $('.md-barrita i')?.style.setProperty('--x', `${Math.round((i + 1) / hist.length * 100)}%`);
      } catch (e) { console.error(e); return; } }
  }
  const mejorTxt = x => (!x?.buena ? '' : x.buena === x.uci ? 'La mejor' : x.deja < 5 ? 'Tan buena como la mejor' : `Mejor: <b>${esc(etiqueta([...Array(x.k).fill(null), tras(x.antes, x.buena)], x.k).replace(/^\d+(\.|…)/, ''))}</b> · te dejaste ${x.deja >= 1000 ? 'el mate' : coma(Math.max(10, x.deja) / 100)}`);
  // Qué te faltó para el oro, y dónde te lo dejaste
  function faltaOro(tipo) {
    if (!tipo || colorDe(tipo) === 'oro') return ''; const falta = (color === 'white' ? .4 : -.3) - decimas(final15), pr = precisionMia(), x = [...hist].sort((a, b) => (b.deja || 0) - (a.deja || 0))[0];
    return `Para el oro te ha faltado ${coma(Math.max(.1, falta))} más de ventaja${pr == null ? '' : `, o jugar casi perfecto (${PERFECTO} %; has hecho un ${Math.round(pr)} %)`}.${x?.buena && x.deja >= 5 ? ` Donde más te dejaste: <b>${esc(x.txt)}</b>; mejor, <b>${esc(verSan(tras(x.antes, x.buena).san))}</b> (${x.deja >= 1000 ? 'mate' : coma(Math.max(10, x.deja) / 100)}).` : ''}`;
  }
  const precisionMia = () => (hist.length ? hist.reduce((s, x) => s + M.precisionJugada(x.cae), 0) / hist.length : null);
  const compartirTxt = r => `Apertura sin red · Reto del ${fechaBonita(hoy)}\nSobrevive ${reto.al}${reto.troll ? ' 🐟' : ''}\n${r.s} ${r.p ? `${{ oro: '🏆', plata: '🥈', bronce: '🥉' }[colorDe(r.p)]} ${nombrePremio(r.p)}` : `Jugada ${r.k}`}`;
  async function final(tipo) {
    acabada = true; if (!tipo && hist.length) { await mejores(); if (!v.isConnected) return; }
    const jl = limpia ?? hechas(), nuevoRecord = jl > record;
    const cayendo = caida, buenas = js.slice(0, caida ? caida.peor : js.length); caida = null; pintarNombre();
    pintarCamino(tipo && colorDe(tipo) === 'oro' ? 'queen' : 'pawn', !!cayendo); if (tipo) $('#sr-camino').classList.remove('cae');
    const suyo = conRepertorio(buenas, color), nombre = APL.nombreDe({ jugadas: buenas });
    const antesAlbum = antes.album[base(nombre?.nombre)], cromo = (tipo === 'oro' || tipo === 'plata') && nombre && !antesAlbum;
    await apuntar(tipo); if (!v.isConnected) return;
    raiz.dataset.fin = 1;
    // La barra se queda puesta, con el número y la precisión
    const ev = cayendo ? cayendo.js.at(-1).ev ?? -10000 : js.length ? js.at(-1).ev : null, prob = ev == null ? null : M.probGanar(ev), pr = precisionMia();
    if (prob != null) { barra.colocar(); barra.poner(color === 'white' ? prob : 100 - prob, color); barra.ver(true); }
    const num = ev == null ? '' : `${peones(desdeBlancas(ev, color))} llevando ${color === 'white' ? 'blancas' : 'negras'}`;
    const [tit, txt] = tipo ? [nombrePremio(tipo), `${esCopa(tipo) ? 'Has llegado a la 15 sin caerte' : `Perdiste una vida en la ${caidaEn}, pero con la otra has llegado a la 15`}${/peor/.test(comoSales(ev)) ? ', pero ' : ' y '}${comoSales(ev)}: <b>${num}</b>.${colorDe(tipo) === 'oro' && colorPremio(ev, color) !== 'oro' ? ` <b>Oro por jugar casi perfecto: ${Math.round(pr)} %.</b>` : ''}${faltaOro(tipo) ? `<br>${faltaOro(tipo)}` : ''}`]
      : ['Lo dejas aquí', `Has aguantado ${jl} ${jl === 1 ? 'jugada limpia' : 'jugadas limpias'}${num ? ` y estabas en <b>${num}</b>` : ''}.`];
    if (cayendo && !tipo) decirCaida(cayendo); else decir(tit, txt, tipo ? `premio ${colorDe(tipo)}` : '');
    if (js.length) repaso.cargar(cayendo ? cayendo.js : js.slice(), cayendo, { libre: true, pr0: color === 'white' ? M.probGanar(hist[0]?.k === 0 ? hist[0].previa : 30) : 100 - M.probGanar(-30) });   // el tablero, libre: ◀ ▶ y a probar
    if (tipo) $('#sr-msg').insertAdjacentHTML('afterbegin', premio(tipo));
    const falta = record - jl, m15 = antes.mejor15[letra(color)], marca15 = record >= TOPE && jl >= TOPE, mejora15 = marca15 && pr != null && (m15 == null || Math.round(pr) > m15);   // con la 15 ya hecha, el récord es la precisión
    botones(`<div class="sr-marcas">${ev == null ? '' : `<span><b>${peones(desdeBlancas(ev, color))}</b>${cayendo ? 'al caer' : 'al terminar'}</span>`}${pr == null ? '' : `<span><b>${Math.round(pr)} %</b>precisión en la apertura</span>`}${marca15 ? `<span><b>${mejora15 ? '🚩' : jl}</b>${mejora15 ? 'nuevo récord: ' : 'tu récord: '}${dicho15(mejora15 ? pr : m15)}</span>` : `<span><b>${nuevoRecord ? '🚩' : jl}</b>${nuevoRecord ? `nuevo récord: ${jl}` : falta > 0 ? `te ${falta === 1 ? 'faltó 1' : `faltaron ${falta}`} para tu récord` : 'igualas tu récord'}</span>`}</div>
      <button type="button" class="sr-btn oro sr-otra" data-sr="otra">${reto ? 'Otra vez' : 'Otra'}</button><a class="sr-btn" href="#/sin-red">Salir</a>${cayendo ? '<button type="button" class="sr-btn" data-sr="error">Ver el error</button>' : ''}${reto && (retoHecho || reto0) ? '<button type="button" class="sr-btn" data-sr="compartir">Compartir</button>' : ''}`);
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
  function quePaso(caja, linea) {
    const cp = linea.map(j => (j.ev == null ? null : desdeBlancas(j.ev, color))), marca = k => (mia(k) && linea[k].cae != null ? marcaDe(linea[k].cae) : '');
    const n = { ok: 0, i: 0, m: 0, b: 0 }; for (const x of hist) n[marcaDe(x.cae)]++;
    const claves = [...hist].sort((x, y) => x.vida - y.vida || x.k - y.k);
    caja.innerHTML = `<div class="sr-graf"></div>
      <p class="sr-jugadas">${linea.map((j, k) => `${k % 2 ? '' : `<small>${numDe(k)}.</small>`}<button type="button" data-ply="${k}" class="${marca(k)}">${esc(verSan(j.san))}${marca(k) && marca(k) !== 'ok' ? SIGNO[marca(k)][0] : ''}</button>`).join(' ')}</p>
      <div class="sr-cuentas">${['ok', 'i', 'm', 'b'].map(k => `<span class="${k}"><b>${n[k]}</b>${SIGNO[k][n[k] === 1 ? 2 : 1]}</span>`).join('')}</div>
<h3>Jugada a jugada</h3><ul class="sr-claves">${claves.map((x, i) => `<li><button type="button" data-clave="${i}"><b class="${marcaDe(x.cae)}">${esc(x.txt)}${marcaDe(x.cae) === 'ok' ? '' : SIGNO[marcaDe(x.cae)][0]}</b>${marcaDe(x.cae) === 'ok' ? '' : ` <span>de ${peones(desdeBlancas(x.previa, color))} a ${peones(desdeBlancas(x.ev, color))}</span>`}<small>${mejorTxt(x)}</small></button></li>`).join('')}</ul>`;
    const irA = k => repaso.ir(k + 1);
    alVer = k => { if (k == null || !caja.isConnected) return; graf?.ir(k); caja.querySelectorAll('[data-ply]').forEach(b => b.classList.toggle('aqui', +b.dataset.ply === k - 1)); };
    const graf = cp.filter(x => x != null).length > 2 ? crearGrafica(caja.querySelector('.sr-graf'), { ej: { fen0: FEN_INICIAL, jugadas: linea }, cp, marcas: Object.fromEntries(linea.map((_, k) => [k, marca(k)]).filter(([, m]) => m && m !== 'ok')), alIr: p => irA(Math.max(0, p - 1)) }) : null;
    graf?.ir(linea.length);
    caja.addEventListener('click', e => {
      const b = e.target.closest('[data-ply]'), c = e.target.closest('[data-clave]'); if (b) irA(+b.dataset.ply);
      if (c) { const x = claves[+c.dataset.clave]; repaso.rama(x.ucis, [...(marcaDe(x.cae) === 'ok' ? [] : [signoEn(x.uci.slice(2, 4), SIGNO[marcaDe(x.cae)][0])]), ...(x.buena && x.buena !== x.uci ? [{ orig: x.buena.slice(0, 2), dest: x.buena.slice(2, 4), brush: 'green' }] : [])]); }
    });
  }
  const acciones = {
    terminar: () => { const era = !!caida; token++; M.parar(); if (!hechas() && !era) return C.ir('#/sin-red'); if (reto && !retoHecho) retoHecho = null; MU.parar(); if (!era && limpia == null) limpia = Math.max(0, hechas()); guia = null; if (!hist.length && !era) return C.ir(reto ? '#/sin-red/reto' : '#/sin-red'); final(null); },
    volver, error: () => { $('.jg-tab-caja').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); verCastigo(); }, otra: () => C.pintar(),
    compartir: async () => {
      const texto = compartirTxt(hechoDe(resumen().retos, reto) || retoHecho);
      try { if (navigator.share) return await navigator.share({ text: texto }); } catch (e) { if (e.name === 'AbortError') return; }
      try { await navigator.clipboard.writeText(texto); C.aviso('Copiado: pégalo donde quieras'); } catch { prompt('Copia el resultado:', texto); }
    },
  };
  v.addEventListener('click', e => { const c = e.target.closest('[data-cas]'); if (c) return repaso.ir((+c.dataset.cas - 1) * 2 + (color === 'white' ? 1 : 2)); const b = e.target.closest('[data-sr]'); if (b && acciones[b.dataset.sr]) acciones[b.dataset.sr](b); });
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
// (6.37.0) «Seguir hasta la 15» (?hasta=15): al acabar una línea entera, desde su última posición. De cada línea se guarda un solo
// dato, en ajustes.sinRed.lineas = { id: { m (lo más lejos, sin caer), u (la última vez), k (dónde caíste esa vez), n, f } }: dice qué líneas conviene alargar.
export const puedeSeguir = ej => !!ej && ej.fen0 === FEN_INICIAL && ej.jugadas.length >= 6 && ej.jugadas.length <= 2 * TOPE - 3 && !reglas(ej.jugadas.at(-1).fen).isGameOver();
export const urlHasta15 = (a, l, volver) => `#/sin-red/seguir?ap=${a.id}&l=${l.id}&hasta=${TOPE}&volver=${encodeURIComponent(volver)}`;
export const hastaDonde = l => { const x = datos().lineas[l.id]; return !x ? '' : x.m >= TOPE ? 'Ya la has llevado hasta la 15' : `Has llegado a la ${x.m}${x.k ? `; la última vez caíste en la ${x.k}` : ''}`; };
// En Mi progreso → Juego: una fila corta
function htmlLineas15() {
  const l = []; for (const a of C.aperturas()) for (const x of a.lineas || []) { const y = datos().lineas[x.id]; if (y) l.push({ a, x, y }); }
  if (!l.length) return ''; const ya = l.filter(z => z.y.m >= TOPE).length, caen = l.filter(z => z.y.m < TOPE).sort((p, q) => p.y.m - q.y.m);
  return `<p>${ya === 1 ? '<b>1 línea</b> llevada' : `<b>${ya} líneas</b> llevadas`} hasta la 15, de ${l.length} que has probado.</p>${caen.length ? `<h3>En estas caes antes</h3><ul class="jue-aps">${caen.slice(0, 8).map(({ a, x, y }) => `<li><a href="#/linea/${a.id}?l=${x.id}">${esc(x.nombre || a.nombre)}<small>${esc(a.nombre)}</small></a><small>llegaste a la ${y.m} de ${TOPE}</small></li>`).join('')}</ul>` : ''}`;
}
const vecesFallo = n => `${n} ${n === 1 ? 'fallo' : 'fallos'}`;
function vSeguir(v, q) {
  const a = D.obtener('repertorio', q.get('ap')), l = a?.lineas?.find(x => x.id === q.get('l')), ej = l && C.leerPgn(l.pgn), volverA = q.get('volver') || (a ? '#/apertura/' + a.id : '#/repertorio');
  if (!ej) return C.ir('#/repertorio');
  const color = C.colorLinea(a, l), mia = k => (k % 2 === 0) === (color === 'white'), ply = Math.min(+q.get('ply') || 0, ej.jugadas.length);
  let js = ej.jugadas.slice(0, ply).map(j => ({ ...j })), token = 0, barra = null, caida = null, ocupado = false, fallos = 0, peor = null;
  const h15 = !!q.get('hasta'); if (h15) js = ej.jugadas.map(j => ({ ...j }));
  const c0 = reglas(js.length ? js.at(-1).fen : FEN_INICIAL); if (!h15) try { const m = c0.move(q.get('san')); js.push({ san: m.san, uci: m.from + m.to + (m.promotion || ''), fen: c0.fen(), comentario: '', formas: [] }); } catch { return C.ir(volverA); }
  const desde = js.length, tope = h15 ? TOPE : Math.max(10, Math.floor(ply / 2) + 4), lim = limites(color);
  v.innerHTML = `<div class="cab-vista"><a href="${esc(volverA)}" class="btn-ico" aria-label="Volver">${C.ico('atras')}</a><div class="ej-tit"><h1>${h15 ? 'Seguir hasta la 15' : 'Seguir por aquí'}</h1><small>${esc(a.nombre)} · hasta la jugada ${tope} · no cuenta en tu repaso</small></div></div>
    <div class="jg-tarjeta sg-t" id="sg-t"><div class="jg-izq"><div class="jg-tab-caja"><div id="sg-tab"></div></div>${PASO_JUEGO}</div>
      <div class="jg-der"><div class="ad-msg" id="sg-msg" aria-live="polite"></div><p class="nota" id="sg-nombre"></p><div class="fila-btn" id="sg-bot"></div></div></div>`;
  const $ = s => v.querySelector(s), t = $('#sg-t'), fen = () => js.at(-1).fen, hechas = () => Math.ceil(js.length / 2);
  barra = barraVertical($('.jg-tab-caja'));
  const tab = crearTableroJuego($('#sg-tab'), { fen: fen(), orientacion: color, color, pedirPromocion: C.pedirPromocion, caja: t, abajo: () => 205, abajoLateral: () => 12, alAjustar: (_l, lat) => { t.classList.toggle('con-columna', lat); const paso = v.querySelector('.sr-paso'); if (lat) v.querySelector('.jg-der').prepend(paso); else v.querySelector('.jg-izq').append(paso); }, alMover: u => (repaso.activo() ? repaso.jugar(u) : mover(u)) }); barra.colocar();
  const repaso = crearRepaso({ v, tab, barra, caja: v.querySelector('.sr-paso'), color });
  C.limpieza(() => { token++; repaso.cerrar(); M.parar(); tab.cerrar(); });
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
  // Hasta dónde llegas de verdad: la jugada de antes de tu primera caída
  let apuntada = false;
  const apuntar15 = (m, k) => { if (!h15 || apuntada) return; apuntada = true; guardar(d => { const y = d.lineas[l.id]; d.lineas[l.id] = { m: Math.max(m, y?.m || 0), u: m, ...(k ? { k } : {}), n: (y?.n || 0) + 1, f: C.hoy() }; }).catch(console.error); };
  async function caer(x, tk) {
    fallos++; ocupado = false; caida = x; efecto('mal'); { const n = Math.floor((js.length - 1) / 2) + 1; apuntar15(n - 1, n); } const k = js.length - 1, antes = k ? js[k - 1].fen : FEN_INICIAL;
    const y = (await mirar(antes, { multipv: 1, depth: 14 }))[0], b = tras(antes, y.uci), j = await juzgar(b.fen, x.fen, antes); if (tk !== token) return;
    Object.assign(x, { castigo: j.castigo, antes: j.antes, despues: j.despues, ult: k });
    decir(`<b>${esc(etiqueta(js, k))}</b> ${esc(j.texto)} ${j.frase ? ` <b class="ju-frase">${esc(j.frase)}</b>` : ''}`, 'ko');
    bot('<button type="button" class="btn primario" data-sg="otra">Intentarlo</button><button type="button" class="btn" data-sg="error">Ver el error</button>' + terminar); verError();
  }
  function verError() { if (!caida) return; token++; repaso.cargar(js.slice(), caida, { libre: false }); repaso.castigo(); }
  function final() {
    token++; repaso.cerrar(); M.parar(); if (caida) js.pop(); caida = null; ocupado = true; while (js.length > desde && !mia(js.length - 1)) js.pop();
    if (js.length > desde) apuntar15(Math.floor((js.length - 1) / 2) + 1);
    const ev = js.at(-1).ev ?? 0, ver = color === 'white' ? ev : -ev; tab.poner({ fen: fen(), ultima: js.at(-1).uci }); barra.ver(true); barraDe(fen()).then(p => { if (p != null) barra.poner(p, color); }).catch(() => {});
    const como = ev >= 100 ? 'Quedas mejor' : ev >= 40 ? 'Quedas un poco mejor' : ev > lim.ambar ? 'Quedas igualado' : 'Quedas algo peor';
    decir(`<b>${como} (${peones(ver)})</b> en la jugada ${Math.floor((js.length - 1) / 2) + 1}${fallos ? `, con ${vecesFallo(fallos)} corregidos`.replace('1 fallo corregidos', '1 fallo corregido') : ', sin fallos'}.${peor && js[peor.k] ? ` La que más te costó: <b>${esc(peor.txt)}</b> (${(peor.pierde / 100).toFixed(1).replace('.', ',')}).` : ''}${h15 ? '' : ' Es buena, aunque no es tu línea.'}`, ev > lim.ambar ? 'ok' : '');
    if (js.length) { ocupado = false; repaso.cargar(js.slice(), null, { libre: true }); }   // y el tablero, libre
    bot(`<a class="btn primario" href="${esc(volverA)}">${h15 ? 'Volver' : 'Seguir con mi repaso'}</a>${h15 ? '<button type="button" class="btn" data-sg="otra15">Otra vez</button>' : ''}<button type="button" class="btn" data-sg="anadir">Añadirla a mi apertura</button>`);
  }
  v.addEventListener('click', e => {
    const b = e.target.closest('[data-sg]'); if (!b) return;
    if (b.dataset.sg === 'error') return verError();
    if (b.dataset.sg === 'fin') return final();
    if (b.dataset.sg === 'otra15') return C.pintar();
    if (b.dataset.sg === 'otra') { token++; repaso.cerrar(); js.pop(); caida = null; barra.ver(false); tab.poner({ fen: fen(), ultima: js.at(-1).uci, mio: true }); decir('Busca otra: te toca.'); return bot(terminar); }
    sessionStorage.setItem('mdp-borrador-linea', JSON.stringify({ pgn: aPgn({ fen0: FEN_INICIAL, comentario0: ej.comentario0 || '', formas0: [], jugadas: js.map(j => ({ san: j.san, uci: j.uci, fen: j.fen, comentario: j.comentario || '', formas: j.formas || [] })) }), nombre: '' }));
    C.ir(`#/editar-linea/${a.id}?l=nueva&borrador=1&volver=${encodeURIComponent(volverA)}`);
  });
  APL.cargar().then(nombre); tab.poner({ fen: fen(), ultima: js.at(-1).uci });
  if (h15 && !mia(js.length - 1)) {   // tu línea acaba con jugada del rival: te toca
    const tk = ++token; decir('Aquí acaba tu línea. Sigue tú.'); bot(terminar); ocupado = true;
    mirar(fen(), { multipv: 1, depth: 13 }).then(c => { js.at(-1).ev = c[0]?.cp ?? 0; }).catch(() => {}).then(() => { if (tk !== token) return; ocupado = false; tab.poner({ fen: fen(), ultima: js.at(-1).uci, mio: true }); });
  } else mirarMia(js.at(-1), null, ++token);
}

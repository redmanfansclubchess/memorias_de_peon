// =====================================================================
//  MdP · finales.js — «FINAL SIN RED» (6.37.0), el juego de los finales, hermano de «Apertura sin red»
//  Una posición ganada (hasta el mate) o de tablas (aguantar 15 jugadas) contra Stockfish, que se defiende a tope.
//  Dos vidas (los dos peones): pierdes una si dejas escapar la victoria o pierdes las tablas, y sigues desde antes del error. Tardar no es fallo.
//  · #/final-sin-red (la sala) · /1 · /2 · /3 (los niveles) · ?p=<id>: esa posición otra vez
//  Las posiciones, en finales.json: [{ i (id), f (fen), o: 'g'|'t', n (nivel), m (mate en, solo con 5 piezas o menos), c (concepto) }],
//  todas comprobadas con las tablas exactas. Durante la partida se preguntan a Lichess (solo se envía la posición) y, sin
//  conexión o si tarda, decide Stockfish.
//  Se guarda en ajustes.finales = { pos: { id: { v (veces), g (conseguidas), c (lo mejor), r (récord), b (veces que lo bajaste),
//    s y sn (jugadas de más y en cuántas), d (lo que se te resiste), u (cuándo) } }, turno: { nivel: n }, ult }.
//    mc: el color de la medalla (2 bronce · 3 plata · 4 oro; sin él, bronce) · c: 1 medalla · 2 bronce · 3 plata · 4 oro, o la copa única. Nunca baja.
//  No cuenta en el Elo, ni en el repaso, ni pone ticks.
//  by Manuel Esteve
// =====================================================================
import * as D from './datos.js';
import * as M from './motor.js';
import * as MU from './musica.js';
import { reglas } from './freestyle.js';
import { juzgar } from './calculo.js';
import { crearRepaso, PASO, tras } from './libre.js';
import { crearTableroJuego, conColumna, barraVertical, verSan, signoEn, efecto, escapar as esc } from './tablero.js';
import { copa, medalla, vitrina, larga, fino, pieza, cabecera, comunes, otroMundo, llegar } from './sinred.js';

let C = null;
export function iniciar(ctx) { C = ctx; }
const TOPE = 15, VIDAS = 2, pausa = ms => new Promise(ok => setTimeout(ok, ms));
const NIVELES = { 1: ['Fácil', 'Cortos'], 2: ['Medio', 'Con más camino'], 3: ['Difícil', 'Largos y de técnica'] };
// Lo que enseña cada posición: se dice al terminar
const IDEAS = {
  'Oposición': 'Los reyes, frente a frente: pierde el que tiene que mover.', 'Casillas clave': 'El rey, delante del peón.', 'Regla del cuadrado': '¿Llega el rey a parar el peón?',
  'Posición de Lucena': 'La torre hace el puente y el peón corona.', 'Posición de Philidor': 'La torre, en la sexta; cuando avanza el peón, jaques por detrás.', 'Triangulación': 'Perder un tiempo para que mueva el otro.',
  'Dama contra peón en séptima': 'Acercar el rey ganando tiempos con jaques.', 'Alfil equivocado y peón de torre': 'El alfil que no controla la casilla de coronación no gana.', 'Peón pasado alejado': 'El peón lejano distrae al rey.',
  'Peón pasado protegido': 'El peón que se defiende solo ata al rey.', 'Peones pasados unidos': 'Los dos juntos avanzan de la mano.', 'Rey activo': 'En los finales, el rey es una pieza más.', 'Torre activa': 'Una torre que ataca vale más que una que defiende.',
  'Ahogado': 'Sin jugadas y sin jaque: tablas.', 'Fortaleza': 'Montar un muro que no se pueda pasar.', 'Mate con torre': 'La torre corta y el rey empuja.', 'Mate con dama': 'La dama encierra y el rey remata. Cuidado con el ahogado.',
  'Mate con dos alfiles': 'Los alfiles, juntos; el rey, a la esquina.', 'Mate con alfil y caballo': 'El rey, a la esquina del color del alfil.', 'Mate de la escalera': 'Una pieza corta y la otra da jaque.', 'Enfilada': 'Ataca lo valioso y cae lo de detrás.',
  'Alfiles de distinto color': 'Con alfiles de distinto color, las tablas están cerca.', 'Principio de las dos debilidades': 'Con una debilidad no basta: crea otra.', 'Profilaxis': 'Antes de avanzar, mira qué quiere el otro.', 'Eliminar el contrajuego': 'Primero, quítale sus opciones.',
  'No te apresures': 'Mejora todo antes de decidir.', 'Convertir la ventaja material': 'Con material de más, simplifica.', 'Defensa tenaz': 'Pónselo difícil hasta el final.', 'Centralización': 'El rey, al centro.',
  'Dama contra torre': 'Separa la torre de su rey y gánala con un jaque doble o descubierto.', 'Mate con dos torres': 'La escalera: una corta y la otra da jaque.', 'Jaque perpetuo': 'Si no puedes ganar, no pares de dar jaques.',
};
let POS = null;
const cargar = () => (POS ? Promise.resolve(POS) : fetch(new URL('./finales.json', import.meta.url)).then(r => r.json()).then(l => { POS = l; return l; }));

// ---------------------------------------------------------------------
//  LO GUARDADO Y LO QUE SALE
// ---------------------------------------------------------------------
const datos = () => ({ pos: {}, turno: {}, ult: null, ...(C.ajustes().finales || {}) });
const guardar = async f => { const d = datos(), n = { ...d, pos: { ...d.pos }, turno: { ...d.turno } }; f(n); await C.guardarAjustes({ finales: n }); };
const sinNumero = p => p.o === 't' || !p.m;   // copa única: tablas, o ganadas con 6 piezas o más
const COLOR = { 2: 'bronce', 3: 'plata', 4: 'oro' };
// Oro: lo mejor, con una jugada de margen por cada diez. Plata: hasta la mitad más. Bronce: ganar en más
export const colorDe = (n, mejor) => (n <= mejor + Math.floor(mejor / 10) ? 4 : n <= Math.floor(mejor * 1.5) ? 3 : 2);
// (6.38.0) Las medallas también llevan color, por lo cerca que te quedas del mínimo
const dibujo = (c, unica, mc = 2) => (c >= 2 ? copa(unica ? 'unica' : COLOR[c]) : c === 1 ? medalla(unica ? 'unica' : COLOR[mc]) : '');
const nombreC = (c, unica, mc = 2) => (c === 1 ? (unica ? 'Medalla' : `Medalla ${COLOR[mc]}`) : unica ? 'Copa' : `Copa ${COLOR[c]}`);
// Dos nuevas por cada una repetida (la que más se te resiste o, si no hay, una en bronce). Sin nuevas: dos de las que hace más
// que no ves por una de las que más se te resisten. Nunca la misma dos veces seguidas
export function siguiente(lista, d, nivel, azar = Math.random) {
  const suyas = lista.filter(p => p.n === nivel), l = suyas.length > 1 ? suyas.filter(p => p.i !== d.ult) : suyas, x = p => d.pos[p.i], una = a => a[Math.floor(azar() * a.length)];
  const nuevas = l.filter(p => !x(p)), vistas = l.filter(x), toca = (d.turno[nivel] || 0) % 3 === 2;
  const cuesta = vistas.filter(p => x(p).d > 0).sort((a, b) => x(b).d - x(a).d || x(a).u - x(b).u), bronces = vistas.filter(p => (x(p).c < 3 && !sinNumero(p))), viejas = [...vistas].sort((a, b) => x(a).u - x(b).u);
  if (toca) return cuesta[0] || una(bronces) || una(nuevas) || viejas[0];
  return una(nuevas) || viejas[0];
}
export function resumen() {
  const x = Object.values(datos().pos), s = (k, f = () => true) => x.filter(f).reduce((a, p) => a + (p[k] || 0), 0);
  return { n: s('v'), bien: s('g'), copas: x.filter(p => p.c >= 2).length, medallas: x.filter(p => p.c === 1).length };
}

// ---------------------------------------------------------------------
//  LA TARJETA, en Entrenar → MdP, debajo de «Apertura sin red»
// ---------------------------------------------------------------------
export function tarjeta() {
  const r = resumen();
  return `<a class="sr-puerta ciruela" href="#/final-sin-red"><span class="sr-puerta-txt"><b>Final sin red</b><small>Gánalo hasta el mate o salva las tablas</small>
      <span class="sr-puerta-pie"><i>¡Adelante!</i>${r.copas ? `<em>${r.copas} ${r.copas === 1 ? 'copa' : 'copas'}</em>` : ''}</span></span>
    <span class="sr-puerta-cam cg-wrap" aria-hidden="true">${['', pieza('king', 'black'), '', pieza('king', 'white'), pieza('pawn', 'white'), ''].map(x => `<i>${x}</i>`).join('')}</span></a>`;
}

// ---------------------------------------------------------------------
//  «JUEGO → FINAL», en Mi progreso
// ---------------------------------------------------------------------
// (6.43.0) Junto al nombre de cada final, sus piezas: primero, el bando fuerte. Si cada posición es distinta, no se dibujan
const QUE = { k: 'king', q: 'queen', r: 'rook', b: 'bishop', n: 'knight', p: 'pawn' }, VALE = { q: 9, r: 5, b: 3.1, n: 3, p: 1, k: 0 };
function piezasDe(nombre) {
  const n = new Map(); const l = POS.filter(p => p.c === nombre);
  for (const p of l) {
    const t = p.f.split(' ')[0].replace(/[^a-z]/gi, ''), lado = f => [...t].filter(f).map(x => x.toLowerCase()).sort((a, b) => 'kqrbnp'.indexOf(a) - 'kqrbnp'.indexOf(b)), b = [lado(x => x < 'a'), lado(x => x >= 'a')];
    const peso = x => x.reduce((s, y) => s + VALE[y], 0); if (peso(b[1]) > peso(b[0])) b.reverse();
    const k = b.map(x => x.join('').replace(/p+/, 'p')).join(' '); n.set(k, (n.get(k) || 0) + 1);
  }
  const [k, x] = [...n].sort((a, b) => b[1] - a[1])[0] || []; if (!k || x < l.length * .5) return '';
  const [f, d] = k.split(' ').map((z, i) => [...z].map(y => pieza(QUE[y], i ? 'black' : 'white')).join(''));
  return `<i class="cg-wrap" aria-hidden="true">${f}<em>contra</em>${d}</i>`;
}
const TIPOS = [['p', 'Peones'], ['r', 'Torres'], ['q', 'Damas'], ['m', 'Alfiles y caballos'], ['x', 'Mezclados']];
const tipoDe = p => { const t = new Set(p.f.split(' ')[0].toLowerCase().replace(/[^qrbn]/g, '').replace(/[bn]/g, 'm')); return !t.size ? 'p' : t.size === 1 ? [...t][0] : 'x'; };
export function htmlJuego() {
  if (!POS) { cargar().then(() => C.pintar(true)).catch(() => {}); return '<p class="intro">Preparando tus finales…</p>'; }
  const d = datos(), l = POS.filter(p => d.pos[p.i]).map(p => ({ p, x: d.pos[p.i] })), r = resumen();
  if (!l.length) return `<p class="intro">Cuando juegues a «Final sin red», aquí verás tus copas y los finales que más se te resisten.</p>${tarjeta()}`;
  const tarj = (t, h, sub = '', ancha = '') => `<section class="tarjeta jue${ancha}"><h2>${t}</h2>${sub ? `<p class="nota">${sub}</p>` : ''}${h}</section>`;
  const s = (a, k) => a.reduce((n, y) => n + (y.x[k] || 0), 0), cifra = (n, t) => `<div><b>${n}</b><span>${t}</span></div>`, cifras = (...c) => `<div class="sr-cifras fin-cif">${c.join('')}</div>`;
  const exacto = l.filter(y => !sinNumero(y.p)), ganados = l.filter(y => y.p.o === 'g'), tablas = l.filter(y => y.p.o === 't'), de = (a, c) => a.filter(y => y.x.c === c).length;
  const sn = s(exacto, 'sn'), media = sn ? s(exacto, 's') / sn : null, coma = x => x.toFixed(1).replace('.', ',');
  const med = k => exacto.filter(y => y.x.c === 1 && (y.x.mc || 2) === k).length, unicos = l.filter(y => sinNumero(y.p));
  const premios = vitrina({ copas: { oro: de(exacto, 4), plata: de(exacto, 3), bronce: de(exacto, 2) }, medallas: { oro: med(4), plata: med(3), bronce: med(2) } }, { copas: unicos.filter(y => y.x.c >= 2).length, medallas: de(unicos, 1) });
  // (6.41.0) Mis finales, por nombre: fuera, lo mejor; al tocar, cada posición
  const vale = y => (y.x.c === 4 && sinNumero(y.p) ? 35 : y.x.c * 10 + (y.x.c === 1 && !sinNumero(y.p) ? y.x.mc || 2 : 0)), logro = y => (y.x.c ? `<span class="si">${dibujo(y.x.c, sinNumero(y.p), y.x.mc || 2)}${nombreC(y.x.c, sinNumero(y.p), y.x.mc || 2)}</span>` : '<span class="no">Se resiste</span>');
  const por = new Map(); for (const y of l) { if (!por.has(y.p.c)) por.set(y.p.c, []); por.get(y.p.c).push(y); }
  const mis = [...por].map(([n, a]) => ({ n, a: a.sort((x, y) => vale(y) - vale(x)) })).sort((x, y) => vale(y.a[0]) - vale(x.a[0]) || x.n.localeCompare(y.n));
  // (6.43.0) Por tipo, según las piezas que hay; y el mapa, un cuadrito por posición
  const porTipo = `<ul class="jue-barras sin">${TIPOS.map(([k, t]) => { const a = l.filter(y => tipoDe(y.p) === k), b = a.filter(y => y.x.c >= 1 || y.x.g > 0).length; return `<li><span>${t}</span><p><i style="width:${a.length ? b / a.length * 100 : 0}%"></i></p><b>${a.length ? `${b}<small>de ${a.length}</small>` : '–'}</b></li>`; }).join('')}</ul>`;
  const color = p => { const x = d.pos[p.i]; return !x ? '' : !x.c ? 'no' : sinNumero(p) ? (x.c >= 2 ? 'un' : 'un me') : x.c === 1 ? 'me' : ['br', 'pl', 'or'][x.c - 2]; };
  const mapa = `${[1, 2, 3].map(n => { const a = POS.filter(p => p.n === n), ya = a.filter(p => d.pos[p.i]?.c >= 1).length; return `<h3>${NIVELES[n][0]} <small>${ya} de ${a.length}</small></h3><div class="fin-mapa">${a.map(p => { const x = d.pos[p.i], t = `${p.c}: ${!x ? 'sin jugar' : x.c ? nombreC(x.c, sinNumero(p), x.mc || 2).toLowerCase() : 'se resiste'}`; return `<i class="${color(p)}" data-info="${esc(t)}" title="${esc(t)}"></i>`; }).join('')}</div>`; }).join('')}
    <p class="jue-ley fin-ley">${[['or', 'copa de oro'], ['pl', 'de plata'], ['br', 'de bronce'], ['un', 'copa única'], ['me', 'medalla'], ['no', 'se resiste'], ['', 'sin jugar']].map(([k, t]) => `<span><i class="${k}"></i>${t}</span>`).join('')}</p><p class="graf-info">Toca un cuadrito para ver qué final es.</p>`;
  const cuesta = l.filter(y => y.x.d > 0).sort((a, b) => b.x.d - a.x.d);
  return `<div class="jue-malla">
    ${tarj('Palmarés', cifras(cifra(r.n, r.n === 1 ? 'final jugado' : 'finales jugados'), cifra(r.n ? Math.round(r.bien / r.n * 100) + ' %' : '–', 'conseguidos'), cifra(r.copas, r.copas === 1 ? 'copa' : 'copas'), cifra(POS.length, 'en total')) + premios, 'Una copa por posición, siempre la mejor. Las violetas, en las tablas y donde no se sabe el número.', ' palm')}
    <div class="jue-pila">${tarj('Cómo los terminas', `<ul class="fin-como">
      <li><b>${ganados.filter(y => y.x.c >= 1).length}<i> de ${ganados.length}</i></b><span><strong>Finales ganados</strong><small>Había que ganar, y ganaste.</small></span></li>
      <li><b>${tablas.filter(y => y.x.g > 0).length}<i> de ${tablas.length}</i></b><span><strong>Tablas salvadas</strong><small>Aguantaste las 15 jugadas, o acabó antes en tablas.</small></span></li>
      <li><b>${media == null ? '–' : media < .05 ? '0' : coma(media)}</b><span><strong>Jugadas de más</strong><small>${media == null ? 'Al ganar, las que tardas de más sobre el camino más corto.' : media < .05 ? 'Cuando ganas, lo haces por el camino más corto.' : 'De media, lo que tardas de más al ganar, sobre el camino más corto.'} Solo se sabe con 5 piezas o menos.</small></span></li></ul>`)}
    ${tarj('Por tipo de final', porTipo, 'Los que has conseguido, de los que has jugado.')}</div>
    ${tarj('Tu mapa de finales', mapa, `Los ${POS.length} finales del juego. Cada cuadrito, lo mejor que has conseguido en él.`, ' ancha')}
    ${tarj('Mis finales', larga('jue-ret', mis.map(({ n, a }, i) => fino(i + 1, `${esc(n)} <small class="jue-mov fin-pz">${piezasDe(n)}<span>${a.filter(y => y.x.c >= 1).length} de ${POS.filter(p => p.c === n).length} conseguidos</span></small>`, '', logro(a[0]), `<p>${s(a, 'g')} de ${s(a, 'v')} ${s(a, 'v') === 1 ? 'intento' : 'intentos'} · ${a.length} ${a.length === 1 ? 'posición vista' : 'posiciones vistas'}</p><ol>${a.map(y => `<li><a href="#/final-sin-red/${y.p.n}?p=${y.p.i}">${y.p.o === 'g' ? 'Ganar' : 'Tablas'} · ${NIVELES[y.p.n][0].toLowerCase()} · ${y.x.v} ${y.x.v === 1 ? 'vez' : 'veces'}</a> ${logro(y)}</li>`).join('')}</ol>`))), 'Lo mejor que has conseguido en cada uno. Tócalo para ver tus intentos y repetirlo.', ' ancha')}
    ${tarj('Los que más se te resisten', cuesta.length ? larga('fin-res', cuesta.map(({ p, x }) => `<li><a href="#/final-sin-red/${p.n}?p=${p.i}"><span><b>${esc(p.c)}</b><small>${p.o === 'g' ? 'ganar' : 'tablas'} · ${NIVELES[p.n][0].toLowerCase()} · ${x.g || 0} de ${x.v} ${x.v === 1 ? 'vez' : 'veces'}</small></span>${C.ico('flecha', 'peq')}</a></li>`)) : '<p class="nada peq">Ninguno, de momento.</p>', cuesta.length ? 'Las veces que lo has conseguido. Tócalo para jugarlo.' : '', ' ancha')}</div>${tarjeta()}`;
}

// ---------------------------------------------------------------------
//  LA SALA
// ---------------------------------------------------------------------
const AYUDA = { tit: 'Cómo se juega', html: `<ul>
  <li><b>«¡Ganas, demuéstralo!»</b> Juega hasta dar mate.</li>
  <li><b>«¡Consigue tablas!»</b> Aguanta 15 jugadas sin perder, o acaba antes en tablas.</li>
  <li><b>Stockfish se defiende a tope.</b></li>
  <li><b>Tienes dos vidas</b>. Pierdes una si dejas escapar la victoria o las tablas: el tablero te enseña el error y sigues desde antes del error. Si pierdes la segunda, se acabó. Tardar más no es un fallo.</li>
  <li><b>Oro</b>, si lo haces como es (hasta 10 jugadas, clavado; con más, una de margen por cada diez). <b>Plata</b>, hasta la mitad más. <b>Bronce</b>, si tardas más.</li>
  <li><b>Medalla</b>, si perdiste una vida: de oro, plata o bronce, con la misma cuenta.</li>
  <li><b>Copa única:</b> en las tablas y en los finales de más de 5 piezas, donde no se sabe el número exacto. Ahí cuenta tu marca.</li>
  <li><b>Una copa por posición</b>, siempre la mejor: repetirla nunca te la quita.</li>
  <li><b>Al terminar</b> ves cómo se llama el final y, arriba, una casilla por cada jugada tuya: <b>verde</b>, bien; <b>amarilla</b>, sigues ganando pero lo alargas mucho; <b>roja</b>, se te escapa. Tócalas para verlas. Y mueves lo que quieras en el tablero, con la barra del inicio, la de ahora y las tres mejores jugadas de Stockfish.</li>
  <li>Nada de esto toca tu Elo, tu repaso ni tus ticks.</li></ul>` };
export function vFinales(v, sub, q) {
  otroMundo(); document.body.classList.add('sr-ciruela'); C.limpieza(() => document.body.classList.remove('sr-ciruela')); M.preparar(); llegar('final');
  if (NIVELES[sub]) { document.body.classList.add('sr-jugando'); C.limpieza(() => document.body.classList.remove('sr-jugando')); partida(v, +sub, q?.get('p')); return; }
  const pinta = () => {
    if (!v.isConnected) return; const d = datos(), r = resumen(), primera = !r.n;
    v.innerHTML = `<div class="sr">${cabecera('#/entrenar', 'Gánalo hasta el mate o salva las tablas', 'Final sin red')}
      <div class="fin-puertas">${[1, 2, 3].map(n => { const l = POS.filter(p => p.n === n), ya = l.filter(p => d.pos[p.i]?.c >= 2).length; return `<a class="sr-bando cg-wrap n" href="#/final-sin-red/${n}">${pieza(['pawn', 'rook', 'king'][n - 1], 'white')}<b>${NIVELES[n][0]}</b><small>${NIVELES[n][1]}</small><small class="fin-lleva">${ya} de ${l.length} copas</small><i style="--x:${l.length ? ya / l.length * 100 : 0}%"></i></a>`; }).join('')}</div>
      <details class="sr-como"${primera ? ' open' : ''}><summary>Cómo se juega</summary>${AYUDA.html}</details>
      ${r.n ? `<section class="sr-panel"><h2>Tus números</h2><div class="sr-cifras"><div><b>${r.n}</b><span>jugados</span></div><div><b>${Math.round(r.bien / r.n * 100)} %</b><span>conseguidos</span></div><div><b>${r.copas}</b><span>${r.copas === 1 ? 'copa' : 'copas'}</span></div><div><b>${r.medallas}</b><span>${r.medallas === 1 ? 'medalla' : 'medallas'}</span></div></div><a class="sr-btn sr-a-est" href="#/progreso?tab=juego&de=final">Todas tus estadísticas</a></section>` : ''}</div>`;
    comunes(v, () => {}, AYUDA);
  };
  if (POS) pinta(); else cargar().then(pinta).catch(() => { v.innerHTML = '<div class="sr"><p>No se han podido abrir los finales. Prueba otra vez con conexión.</p></div>'; });
}

// ---------------------------------------------------------------------
//  EL ÁRBITRO: 'w' gana quien mueve · 'l' pierde · 'd' tablas. Con conexión, las tablas exactas; si no, Stockfish
// ---------------------------------------------------------------------
const sabe = new Map(); let sinTablas = 0;   // hasta cuándo no se vuelve a preguntar, si no contesta
const cat = x => (/^cursed|^blessed|^draw/.test(x) ? 'd' : /win$/.test(x) ? 'w' : /loss$/.test(x) ? 'l' : null), alReves = { w: 'l', l: 'w', d: 'd' };
async function tablas(fen) {
  const k = fen.split(' ').slice(0, 4).join(' ') + ' 0 1'; if (sabe.has(k)) return sabe.get(k);
  if (!navigator.onLine || C.sinConexion() || Date.now() < sinTablas) return null;
  try {
    const r = await fetch('https://tablebase.lichess.ovh/standard?fen=' + encodeURIComponent(k.replaceAll(' ', '_')), { signal: AbortSignal.timeout(2500) }); if (!r.ok) throw new Error(r.status);
    const t = await r.json(), c = cat(t.category); if (!c) return null;
    const x = { c, exacto: true, l: t.moves.map(m => ({ uci: m.uci, c: alReves[cat(m.category)], dtm: m.dtm })) }; sabe.set(k, x); return x;
  } catch { sinTablas = Date.now() + 60000; return null; }
}
const GANA = 150, clave = f => f.split(' ').slice(0, 4).join(' ');
async function arbitro(fen) {
  const t = await tablas(fen); if (t) return t;
  const ver = async depth => (await M.buscar({ fen, depth, multipv: 4 })).lineas.filter(x => x.pv?.length).map(x => ({ uci: x.pv[0], cp: M.cpDe(x) }));
  let l = await ver(16); if (l[0] && Math.abs(Math.abs(l[0].cp) - GANA) < 100) l = await ver(22);   // si está en duda, lo mira mejor
  const de = cp => (cp >= GANA ? 'w' : cp <= -GANA ? 'l' : 'd'); return { c: de(l[0]?.cp ?? 0), l: l.map(x => ({ uci: x.uci, c: de(x.cp), cp: x.cp })) };
}
// El rival: perdido, lo que más aguanta; en tablas, lo que más te aprieta sin regalarte nada
async function respuesta(fen, a, yaVistas) {
  const vale = a.l.filter(x => x.c === a.c), nuevas = a.c === 'd' ? vale.filter(x => !yaVistas.has(clave(tras(fen, x.uci).fen))) : [];   // en tablas, no repite si puede hacer otra cosa
  const l = nuevas.length ? nuevas : vale.length ? vale : a.l;
  if (a.exacto && a.c === 'l' && l.every(x => x.dtm != null)) { const max = Math.max(...l.map(x => Math.abs(x.dtm))), t = l.filter(x => Math.abs(x.dtm) === max); return t[Math.floor(Math.random() * t.length)].uci; }
  if (l.length === 1 || !a.exacto) return l[0].uci;
  try { const y = (await M.buscar({ fen, depth: 15, multipv: 5 })).lineas.map(x => x.pv?.[0]), u = y.find(z => l.some(x => x.uci === z)); if (u) return u; } catch { /* vale la primera */ }
  return l[0].uci;
}

// ---------------------------------------------------------------------
//  LA PARTIDA
// ---------------------------------------------------------------------
async function partida(v, nivel, pid) {
  try { await cargar(); } catch { return C.ir('#/final-sin-red'); }
  if (!v.isConnected) return;
  const d0 = datos(), P = POS.find(p => p.i === pid) || siguiente(POS, d0, nivel); if (!P) return C.ir('#/final-sin-red');
  const ya = d0.pos[P.i], color = P.f.split(' ')[1] === 'b' ? 'black' : 'white', gana = P.o === 'g', unica = sinNumero(P), lema = gana ? '¡Ganas, demuéstralo!' : '¡Consigue tablas!';
  let js = [], token = 0, fallos = 0, caida = null, acabada = false, mirando = false, guardada = false, malas = [], hist = [], d0m = null;   // hist: todas tus jugadas, también las que te costaron una vida · d0m: el mate más corto en la posición en la que mueves, si se sabe
  const mia = k => k % 2 === 0, base = +P.f.split(' ')[5] || 1, fen = () => (js.length ? js.at(-1).fen : P.f), hechas = () => Math.ceil(js.length / 2);
  const etq = (k, j = js[k]) => { const f = (k ? js[k - 1].fen : P.f).split(' '); return `${+f[5] - base + 1}${f[1] === 'b' ? '…' : '.'}${verSan(j.san)}`; };
  v.innerHTML = `<div class="sr" data-zona="0">${cabecera('#/final-sin-red', `Nivel ${NIVELES[P.n][0].toLowerCase()} · juegas con ${color === 'white' ? 'blancas' : 'negras'}`, 'Final sin red')}
    <div class="jg-tarjeta sr-juego" id="sr-juego">
      <div class="jg-izq"><div class="fin-lema cg-wrap" id="fin-lema"></div><div class="sr-camino fin-cas" id="fin-cas" role="group" aria-label="Tus jugadas" hidden></div><div class="jg-tab-caja"><div id="sr-tab"></div></div>${PASO}</div>
      <div class="jg-der"><div class="sr-fijo"></div><div class="sr-msg" id="sr-msg" aria-live="polite"></div><div class="sr-botones" id="sr-botones"></div><div id="sr-final"></div></div></div></div>`;
  const $ = s => v.querySelector(s), raiz = $('.sr'), juego = $('#sr-juego');
  const barra = barraVertical($('.jg-tab-caja')); barra.colocar();
  // Con el tablero a un lado, ◀ ▶ y las tres mejores van en la columna, a la vista
  const alaColumna = si => { if (si) $('.sr-fijo').append($('#fin-lema'), $('#fin-cas'), $('.sr-paso')); else { $('.jg-izq').prepend($('#fin-lema'), $('#fin-cas')); $('.jg-izq').append($('.sr-paso')); } };
  if (conColumna(juego)) { juego.classList.add('con-columna'); alaColumna(true); }
  const tab = crearTableroJuego($('#sr-tab'), { fen: P.f, orientacion: color, color, pedirPromocion: C.pedirPromocion, caja: juego, abajo: () => Math.min(($('#sr-msg').offsetHeight || 60) + 62, 132), abajoLateral: () => 12,
    alAjustar: (_l, lat) => { if (juego.classList.toggle('con-columna', lat) !== !!$('.jg-der #fin-lema') || lat !== !!$('.jg-der .sr-paso')) alaColumna(lat); }, alMover: u => (repaso.activo() ? repaso.jugar(u) : mover(u)) });
  const repaso = crearRepaso({ v, tab, barra, caja: $('.sr-paso'), color, dos: true, marca: j => (j.mal ? '??' : null), alVer: (k, n) => { const i = n.cas ?? (k > 0 ? hist.findLastIndex(h => h.fen === n.f) : -1); $('#fin-cas').querySelectorAll('[data-cas]').forEach(s => { const ya = +s.dataset.cas === i; s.classList.toggle('ya', ya); if (ya && acabada) $('#fin-cas').scrollTo({ left: s.offsetLeft - $('#fin-cas').clientWidth / 2, behavior: 'smooth' }); }); } });
  C.limpieza(() => { token++; repaso.cerrar(); M.parar(); tab.cerrar(); if (fallos && !guardada) apuntar(0); });
  comunes(v, si => { if (si && !acabada) MU.empezar('final'); }, AYUDA);
  const decir = (t, s = '', cls = '') => { const m = $('#sr-msg'); m.className = 'sr-msg ' + cls; m.innerHTML = `<b>${t}</b>${s ? `<small>${s}</small>` : ''}`; }, botones = h => { $('#sr-botones').innerHTML = h; };
  function pintarLema(cae = false) {
    const n = hechas() + (mia(js.length) && !acabada && !caida ? 1 : 0), quedan = VIDAS - fallos + (cae ? 1 : 0);
    $('#fin-lema').innerHTML = `<span class="fin-peones${cae ? ' cae' : ''}" role="img" aria-label="${VIDAS - fallos} ${VIDAS - fallos === 1 ? 'vida' : 'vidas'}">${Array.from({ length: VIDAS }, (_, i) => `<i class="${i < quedan ? '' : 'no'}">${pieza('pawn', color)}</i>`).join('')}</span>
      <span class="fin-txt"><b>${lema}</b><small>${gana ? `Jugada ${Math.max(1, n)}${ya?.r ? ` · tu récord, ${ya.r}` : ''}` : `Jugada ${Math.min(Math.max(1, n), TOPE)} de ${TOPE}`}</small></span>`;
  }
  const terminarBtn = () => botones('<button type="button" class="sr-btn" data-fin="terminar">Terminar</button>');
  function teToca(t = 'Te toca', s = '', cls = '') { tab.poner({ fen: fen(), ultima: js.at(-1)?.uci, mio: true }); pintarLema(); terminarBtn(); decir(t, s, cls); }
  // Tablas por repetir tres veces, por 50 jugadas, por ahogado o por falta de piezas
  function acabaEn() {
    const c = reglas(fen()); if (c.isCheckmate()) return 'mate'; if (c.isStalemate()) return 'ahogado'; if (c.isInsufficientMaterial?.()) return 'sin piezas para dar mate'; if (c.isDraw()) return 'por 50 jugadas sin avanzar';
    const y = clave(fen()); return [P.f, ...js.map(j => j.fen)].filter(f => clave(f) === y).length >= 3 ? 'por repetir la posición' : null;
  }
  async function mover(uci) {
    if (acabada || caida || mirando) return; mirando = true;
    const tk = ++token, x = tras(fen(), uci); hist.push({ uci, fen: x.fen, ucis: [...js.map(j => j.uci), uci], antes: d0m }); js.push(x); tab.poner({ fen: fen(), ultima: uci }); tab.sonar(x.san); decir('Stockfish piensa…');
    try {
      const fin = acabaEn(); if (fin === 'mate') return lograr('mate');
      if (fin) return gana ? caer(x, tk, `${fin === 'ahogado' ? 'Lo has ahogado' : `Tablas ${fin}`}: se te escapa.`) : lograr(fin);
      const a = await arbitro(fen()); if (tk !== token) return;
      if (gana ? a.c !== 'l' : a.c === 'w') return caer(x, tk);
      // Cuánto alargas, solo si las tablas exactas lo dicen
      const dm = a.exacto && gana && a.l.length && a.l.every(z => z.dtm != null) ? Math.max(...a.l.map(z => Math.abs(z.dtm))) : null, h = hist.at(-1); if (dm != null && h.antes != null) h.mas = Math.max(0, Math.round((dm + 1 - h.antes) / 2));
      if (!gana && hechas() >= TOPE) return lograr('15');
      const u = await respuesta(fen(), a, new Set([P.f, ...js.map(j => j.fen)].map(clave))); await pausa(380); if (tk !== token) return; d0m = dm == null ? null : Math.abs(a.l.find(z => z.uci === u).dtm);
      const y = tras(fen(), u); js.push(y); tab.sonar(y.san); const f2 = acabaEn();
      if (f2 && f2 !== 'mate') { if (!gana) return lograr(f2); mirando = false; js.pop(); return caer(x, tk, `Tablas ${f2}: se te escapa.`); }
      teToca('Buena jugada', 'Te toca', 'bien');
    } catch (e) { if (tk === token) { console.error(e); while (js.length && !mia(js.length)) js.pop(); hist.pop(); teToca('Stockfish se ha parado', 'Prueba otra vez', 'rojo'); } }
    finally { if (tk === token) mirando = false; }
  }
  // Se te escapa: el castigo, y vuelta a la posición de antes con el otro peón
  async function caer(x, tk, porque = '') {
    mirando = false; fallos++; const k = js.length - 1, antes = k ? js[k - 1].fen : P.f, ultima = fallos >= VIDAS, num = hechas();
    caida = { ult: k, num, js: js.slice(), castigo: null, antes: null, despues: null, d0m: hist.at(-1).antes }; malas.push(x.uci); hist.at(-1).mal = x.mal = true;
    raiz.dataset.zona = 3; tab.poner({ fen: fen(), ultima: x.uci, formas: [signoEn(x.uci.slice(2, 4), 'mal')] }); pintarLema(true); MU.caer(); if (!MU.encendida()) efecto('mal'); if (navigator.vibrate) try { navigator.vibrate([60, 40, 120]); } catch { /* no hay */ }
    // Durante la partida, solo la palabra. El porqué, al terminar (o si lo pides con «Ver el error»)
    decir('Error grave', ultima ? 'Pierdes tu última vida' : 'Pierdes una vida. Te queda otra', 'caido'); botones(''); const suya = caida; suya.listo = porQue(suya, x, antes, k, porque);
    if (ultima) { await suya.listo; if (tk === token) final(0); return; }
    botones('<button type="button" class="sr-btn oro" data-fin="volver">Seguir con la otra vida</button><button type="button" class="sr-btn" data-fin="error">Verlo otra vez</button><button type="button" class="sr-btn" data-fin="terminar">Terminar</button>');
    await Promise.all([suya.listo, pausa(1300)]); if (tk === token && caida === suya) verCastigo();   // (6.42.1) el error se enseña solo
  }
  async function porQue(caida, x, antes, k, porque) {
    try {
      const a = await arbitro(antes); const b = tras(antes, a.l[0].uci);
      if (!porque) { const y = await arbitro(x.fen); porque = y.c === 'w' ? (gana ? 'Se te escapa y, además, ahora pierdes.' : 'Se te escapan las tablas: ahora pierdes.') : 'Se te escapa la victoria: ahora son tablas.'; }
      const lado = n => (color === 'white' ? n : 100 - n), pierde = /pierdes/.test(porque), j = reglas(x.fen).isGameOver() ? { castigo: [] } : await juzgar(b.fen, x.fen, antes);
      Object.assign(caida, { castigo: j.castigo, antes: lado(gana ? 98 : 50), despues: lado(pierde ? 2 : 50), texto: porque, buena: etq2(antes, b.san) });
    } catch (e) { console.error(e); caida.texto = porque; }
  }
  const etq2 = (f, san) => { const g = f.split(' '); return `${+g[5] - base + 1}${g[1] === 'b' ? '…' : '.'}${verSan(san)}`; };
  // Mientras te queda un peón, la buena no se dice: vas a jugar desde ahí
  const decirCaida = (conBuena = false) => { $('#sr-msg').className = 'sr-msg caido'; $('#sr-msg').innerHTML = `<p><b>${acabada ? 'Al suelo' : 'Pierdes una vida'} en la ${caida.num}</b></p><p>${esc(caida.texto || '')}</p>${conBuena && caida.buena ? `<p>Lo bueno era <b>${esc(caida.buena)}</b></p>` : ''}`; };
  let ultCaida = null;
  async function verCastigo() { const x = caida || ultCaida; if (!x) return; const tk = ++token; await x.listo; if (tk !== token || !v.isConnected) return; if (caida && !acabada) repaso.cargar(x.js, x, { libre: false, fen0: P.f }); const viva = !acabada && caida; await repaso.castigo(); if (viva && viva === caida && tk === token && x.texto) decir(x.texto.replace(/\.$/, ''), 'Pierdes una vida. Te queda otra', 'caido'); }
  function volver() { if (!caida) return; token++; repaso.cerrar(); barra.ver(false); js = js.slice(0, caida.ult); d0m = caida.d0m; caida = null; raiz.dataset.zona = 0; teToca('Te queda una vida', 'Sigues desde antes del error'); }
  const colorMed = () => (unica ? 2 : colorDe(hechas(), P.m));   // la medalla, del color que habría tenido la copa
  function lograr(como) { token++; mirando = false; acabada = true; const n = hechas(); final(fallos ? 1 : unica ? 4 : colorDe(n, P.m), como); }
  function apuntar(c) {
    if (guardada) return Promise.resolve(); guardada = true; const n = hechas(), ok = c > 0;
    return guardar(d => {
      const y = d.pos[P.i] || {}, limpia = c >= 2 && gana, mejora = limpia && y.r && n < y.r;
      d.pos[P.i] = { ...y, v: (y.v || 0) + 1, g: (y.g || 0) + (ok ? 1 : 0), c: Math.max(y.c || 0, c), ...(c === 1 && !unica ? { mc: Math.max(y.mc || 0, colorMed()) } : {}), d: c >= 2 ? Math.max(0, (y.d || 0) - 1) : (y.d || 0) + (ok ? 1 : 2), u: Date.now(),
        ...(limpia ? { r: Math.min(y.r || n, n) } : {}), ...(mejora ? { b: (y.b || 0) + 1 } : {}), ...(limpia && P.m ? { s: (y.s || 0) + Math.max(0, n - P.m), sn: (y.sn || 0) + 1 } : {}) };
      d.ult = P.i; if (!pid) d.turno[P.n] = (d.turno[P.n] || 0) + 1;
    }).catch(console.error);
  }
  async function final(c, como = '') {
    acabada = true; const n = hechas(), cayendo = caida; ultCaida = cayendo; pintarLema();
    await apuntar(c); if (!v.isConnected) return;
    raiz.dataset.fin = 1;
    raiz.dataset.zona = c === 4 ? 4 : 0;
    if (c) { if (c >= 3) MU.coronar(c === 4); else { MU.parar(); efecto('fin'); } }
    const mejor = P.m ? ` · lo mejor era en ${P.m}` : '', rec = !gana || c < 2 ? '' : !ya?.r ? ' · tu primera marca' : n < ya.r ? ` · ¡nuevo récord! Antes, ${ya.r}` : ` · tu récord, ${ya.r}`;
    if (c) {
      decir(nombreC(c, unica, colorMed()), (gana ? `Mate en ${n}${mejor}${rec}` : como === 'mate' ? `¡Y encima has dado mate en ${n}` + '!' : como === '15' ? 'Has aguantado las 15 jugadas' : como === 'ahogado' ? `Tablas por ahogado en la ${n}` : `Tablas ${como} en la ${n}`) + (c === 1 ? '. Perdiste una vida por el camino' : '') + '.', `premio ${unica ? 'unica' : COLOR[c === 1 ? colorMed() : c]}`);
      $('#sr-msg').insertAdjacentHTML('afterbegin', dibujo(c, unica, colorMed()));
    } else if (cayendo) decirCaida(true); else decir('Lo dejas aquí', '');
    let pr0 = 50; if (gana) try { const s = await M.sonda(P.f, 18, 1500).listo; if (s.d) pr0 = M.probGanar(s.en().cp); } catch { pr0 = 98; } if (!v.isConnected) return; if (color === 'black') pr0 = 100 - pr0;
    if (js.length) { caida = null; pintarCasillas(); repaso.cargar(cayendo ? cayendo.js : js.slice(), cayendo, { libre: true, fen0: P.f, pr0 }); }
    botones(`<button type="button" class="sr-btn oro sr-otra" data-fin="otra">Otro final</button><button type="button" class="sr-btn" data-fin="misma">Repetir este</button><a class="sr-btn" href="#/final-sin-red">Salir</a>${cayendo ? '<button type="button" class="sr-btn" data-fin="error">Ver el error</button>' : ''}`);
    const ficha = C.fichaDe?.(P.c); $('#sr-final').innerHTML = `<section class="sr-panel fin-que"><h2>${esc(P.c)}</h2>${IDEAS[P.c] ? `<p>${IDEAS[P.c]}</p>` : ''}${ficha ? `<a class="sr-btn" href="#/concepto/${ficha}">Abrir su ficha</a>` : ''}</section>`;
    if (cayendo) verCastigo();
  }
  // (6.42.0) Al terminar, una casilla por cada jugada tuya: verde, bien; amarilla, sigues ganando pero lo alargas mucho (solo si las
  // tablas exactas lo saben); roja, se te escapa. Se tocan, y si son muchas se deslizan
  const ALARGA = 3;
  function pintarCasillas() {
    if (!hist.length) return; const c = $('#fin-cas'); c.hidden = false;
    c.innerHTML = hist.map((h, i) => { const n = Math.ceil(h.ucis.length / 2), t = h.mal ? ' cx' : h.mas >= ALARGA ? ' c1' : ''; return `<span class="h${t}" role="button" tabindex="0" data-cas="${i}" aria-label="Tu jugada ${n}${h.mal ? ', se te escapa' : h.mas >= ALARGA ? `, ${h.mas} jugadas de más` : ''}">${n}</span>`; }).join('');
    window.dispatchEvent(new Event('resize'));
  }
  const irCas = i => { const h = hist[i]; repaso.rama(h.ucis, [signoEn(h.uci.slice(2, 4), h.mal ? '??' : h.mas >= ALARGA ? '?!' : 'ok')]); if (h.mas >= ALARGA) { const s = v.querySelector('.sr-paso-txt small'); if (s) s.textContent = `Ganas igual, pero ${h.mas} jugadas más tarde`; } };
  const acciones = {
    terminar: () => { token++; M.parar(); MU.parar(); if (!fallos && !js.length) return C.ir('#/final-sin-red'); if (fallos) final(0); else { guardada = true; final(0); } },
    volver, error: verCastigo, otra: () => (pid ? C.ir('#/final-sin-red/' + P.n) : C.pintar()), misma: () => (pid === P.i ? C.pintar() : C.ir(`#/final-sin-red/${P.n}?p=${P.i}`)),
  };
  v.addEventListener('click', e => { const c = e.target.closest('[data-cas]'); if (c) return irCas(+c.dataset.cas); const b = e.target.closest('[data-fin]'); if (b) acciones[b.dataset.fin]?.(); });
  MU.empezar('final'); arbitro(P.f).then(a => { if (!js.length && gana && a.exacto && a.l.every(z => z.dtm != null)) d0m = Math.min(...a.l.filter(z => z.c === 'w').map(z => Math.abs(z.dtm))) + 1; }).catch(() => {}); teToca('Te toca', `Juegas con ${color === 'white' ? 'blancas' : 'negras'}`, 'guia');
}

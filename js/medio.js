// =====================================================================
//  MdP · medio.js — «MEDIO JUEGO SIN RED» (6.38.0), el juego de los planes, hermano de la apertura y del final
//  Una posición de una partida real: la miras, eliges bando y juegas 10 jugadas contra Stockfish. En cada una, primero eliges
//  tu plan entre tres (solo el nombre) y luego mueves. El plan se juzga después de mover.
//  Dos peones: cae uno con cada error (10 puntos de probabilidad o más) y sigues desde la posición mala. Una imprecisión (5) no
//  tira a nadie: baja la copa. Elegir mal el bando no penaliza.
//  · #/medio-sin-red (la sala) · /libre · /apertura (la lista) y ?a=<apertura> · ?p=<id>&b=w|b: esa posición con ese bando
//  Las posiciones, en medio.json: [{ i (id), f (fen), v (ventaja en centipeones, desde las blancas), a (apertura), w, b, wt, bt, t, y,
//  r (la partida), m (cómo siguió), c (por qué está así) }]. Los planes y cómo se reconocen, en planes.js.
//  Se guarda en ajustes.medio = { partidas: [{ f, i, n, c, p, j, pl, pt, pr, im, o, lau, rem, v0, v1, a }], pos: { id: { u, v, l } }, planes: { clave: [vistos, veces] } }.
//    p: 'oro' | 'plata' | 'bronce' (copas) · 'm-oro'… (medallas) · n: nivel · o: 1 buen ojo, 0 no (si se podía) · l: niveles jugados
//  No cuenta en el Elo, ni en el repaso, ni pone ticks.
//  by Manuel Esteve
// =====================================================================
import * as M from './motor.js';
import * as MU from './musica.js';
import { reglas } from './freestyle.js';
import { juzgar } from './calculo.js';
import { crearRepaso, PASO, tras } from './libre.js';
import { GRUPOS, PLANES, nombrePlan, mirar, pregunta } from './planes.js';
import { crearTableroJuego, conColumna, barraVertical, flechasSF, verSan, signoEn, efecto, escapar as esc } from './tablero.js';
import { copa, medalla, vitrina, pieza, cabecera, comunes, otroMundo } from './sinred.js';

let C = null;
export function iniciar(ctx) { C = ctx; }
const JUGADAS = 10, VIDAS = 2, LAUREL = 8, IGUAL = 30, pausa = ms => new Promise(ok => setTimeout(ok, ms));
const NIVELES = { 1: ['Fácil', 1000], 2: ['Medio', 1500], 3: ['Difícil', 2000] };
const APERTURAS = { 'Española': /espa[ñn]ola|ruy/i, 'Londres': /londres/i, 'Pirc': /pirc/i, 'India de Rey': /india de rey/i, 'Italiana': /italiana/i, 'Siciliana': /siciliana/i, 'Francesa': /francesa/i, 'Caro-Kann': /caro/i, 'Gambito de dama': /gambito de dama/i, 'Eslava': /eslava/i, 'Nimzoindia': /nimzo/i, 'Inglesa': /inglesa/i };
let POS = null;
const cargar = () => (POS ? Promise.resolve(POS) : fetch(new URL('./medio.json', import.meta.url)).then(r => r.json()).then(l => { POS = l; return l; }));

// ---------------------------------------------------------------------
//  LO GUARDADO Y LO QUE SALE
// ---------------------------------------------------------------------
const datos = () => ({ partidas: [], pos: {}, planes: {}, ...(C.ajustes().medio || {}) });
const guardar = async f => { const d = datos(), n = { ...d, partidas: [...d.partidas], pos: { ...d.pos }, planes: { ...d.planes } }; f(n); n.partidas = n.partidas.slice(-400); await C.guardarAjustes({ medio: n }); };
const nivelDe = () => { const n = +localStorage.getItem('mdp-medio-nivel'); return NIVELES[n] ? n : 1; };
const esCopa = p => p === 'oro' || p === 'plata' || p === 'bronce', colorP = p => String(p || '').replace('m-', '');
const nombreP = p => `${esCopa(p) ? 'Copa' : 'Medalla'} ${colorP(p)}`;
const cuantas = (ps, es) => Object.fromEntries(['oro', 'plata', 'bronce'].map(c => [c, ps.filter(p => p.p && es(p.p) && colorP(p.p) === c).length]));
export function resumen() { const ps = datos().partidas, copas = cuantas(ps, esCopa), medallas = cuantas(ps, p => !esCopa(p)); return { n: ps.length, copas, medallas, nCopas: ps.filter(p => esCopa(p.p)).length }; }
// Primero, las que no has visto; después, las que no has jugado en este nivel; después, las que hace más que no ves
export function siguiente(lista, d, nivel, azar = Math.random) {
  const una = a => a[Math.floor(azar() * a.length)], x = p => d.pos[p.i];
  return una(lista.filter(p => !x(p))) || una(lista.filter(p => !(x(p).l || []).includes(nivel))) || [...lista].sort((a, b) => x(a).u - x(b).u)[0];
}
const coma = cp => { const d = Math.round(cp / 10) / 10; return `${d > 0 ? '+' : d < 0 ? '−' : ''}${Math.abs(d).toFixed(1).replace('.', ',')}`; };
const conSigno = cp => (Math.abs(cp) >= 9000 ? (cp > 0 ? 'mate a favor' : 'mate en contra') : coma(cp));

// El peón con su corona de laurel (8 de 10 planes) y la flecha que sube (remontada)
const HOJAS = [-1, 1].map(s => Array.from({ length: 7 }, (_, i) => { const g = (18 + i * 21) * Math.PI / 180, x = 48 + s * 36 * Math.sin(g), y = 47 + 36 * Math.cos(g); return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="10" ry="4.6" transform="rotate(${(s * (-(18 + i * 21) + 32)).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }).join('')).join('');
export const laurel = () => `<svg class="sr-laurel" viewBox="0 0 96 96" aria-hidden="true"><g class="h">${HOJAS}</g><g class="p"><circle cx="48" cy="33" r="10"/><path d="M37 45h22l-5 6c1 8 5 13 11 17v6H31v-6c6-4 10-9 11-17z"/></g></svg>`;
const SUBE = '<svg class="sr-laurel sube" viewBox="0 0 96 96" aria-hidden="true"><path d="M12 34l22 34 18-20 30-32"/><path d="M62 14h22v22"/></svg>';
const OJO = '<svg class="sr-laurel sube" viewBox="0 0 96 96" aria-hidden="true"><path d="M8 48s15-26 40-26 40 26 40 26-15 26-40 26S8 48 8 48z"/><circle cx="48" cy="48" r="12"/></svg>';

// ---------------------------------------------------------------------
//  LA TARJETA, en Entrenar → MdP, entre la apertura y el final
// ---------------------------------------------------------------------
export function tarjeta() {
  const r = resumen();
  return `<a class="sr-puerta bosque" href="#/medio-sin-red"><span class="sr-puerta-txt"><b>Medio juego sin red</b><small>Mira, elige bando y acierta el plan</small>
      <span class="sr-puerta-pie"><i>¡Adelante!</i>${r.nCopas ? `<em>${r.nCopas} ${r.nCopas === 1 ? 'copa' : 'copas'}</em>` : ''}</span></span>
    <span class="sr-puerta-cam cg-wrap" aria-hidden="true">${['', pieza('knight', 'white'), '', '', pieza('bishop', 'black'), ''].map(x => `<i>${x}</i>`).join('')}</span></a>`;
}

// ---------------------------------------------------------------------
//  «JUEGO → MEDIO JUEGO», en Mi progreso
// ---------------------------------------------------------------------
export function htmlJuego() {
  const d = datos(), ps = d.partidas, r = resumen(), n = ps.length;
  const tarj = (t, h, sub = '', ancha = '') => `<section class="tarjeta jue${ancha}"><h2>${t}</h2>${sub ? `<p class="nota">${sub}</p>` : ''}${h}</section>`, cifra = (x, t) => `<div><b>${x}</b><span>${t}</span></div>`;
  const s = (l, k) => l.reduce((a, p) => a + (p[k] || 0), 0), pct = (a, b) => (b ? Math.round(a / b * 100) + ' %' : '–'), media = l => { const y = l.filter(p => p.pr != null); return y.length ? Math.round(s(y, 'pr') / y.length) + ' %' : '–'; };
  const conOjo = ps.filter(p => p.o != null), detras = ps.filter(p => p.v0 <= -50);
  const dist = (dib, t, que, x, de, pie) => `<li>${dib}<span><b>${t}</b><small>${que}</small></span><em>${de ? `${x} <i>de ${de}</i>` : '–'}<small>${pie}</small></em></li>`;
  const tabla = `<table class="jue-tab"><tr><th></th><th>Partidas</th><th>Premios</th><th>Planes</th><th>Precisión</th></tr>${[1, 2, 3].map(k => { const l = ps.filter(p => p.n === k); return `<tr><td><b>${NIVELES[k][0]}</b><small>Stockfish ${NIVELES[k][1]}</small></td><td><b>${l.length || '–'}</b></td><td><b>${l.length ? l.filter(p => p.p).length : '–'}</b></td><td>${pct(s(l, 'pl'), s(l, 'pt'))}</td><td>${media(l)}</td></tr>`; }).join('')}</table>`;
  const pl = Object.entries(d.planes).filter(([k, x]) => PLANES[k] && x[1] >= 2).map(([k, [a, b]]) => ({ k, a, b, q: a / b })), bien = pl.filter(x => x.q >= .5).sort((a, b) => b.q - a.q || b.b - a.b).slice(0, 5), mal = pl.filter(x => x.q < .5).sort((a, b) => a.q - b.q || b.b - a.b).slice(0, 5);
  const listaP = l => `<ul class="jue-aps">${l.map(x => `<li><span>${nombrePlan(x.k)}</span><b>${x.a}<small>de ${x.b}</small></b></li>`).join('')}</ul>`;
  return `${n ? '' : '<p class="intro">Aún no hay ninguna partida terminada. Cuenta cuando juegas las 10 jugadas o te quedas sin peones.</p>'}<div class="jue-malla">
    ${tarj('Palmarés', `<div class="sr-cifras">${cifra(n, n === 1 ? 'partida' : 'partidas')}${cifra(pct(s(ps, 'pl'), s(ps, 'pt')), 'planes acertados')}${cifra(media(ps), 'precisión')}${cifra(r.nCopas, r.nCopas === 1 ? 'copa' : 'copas')}</div>${vitrina(r)}`)}
    ${tarj('Distintivos', `<ul class="md-dist">${dist(laurel(), 'Gran estratega', '8 de cada 10 planes', ps.filter(p => p.lau).length, n, 'partidas')}${dist(OJO, 'Buen ojo', 'Eliges el bando que va mejor', s(conOjo, 'o'), conOjo.length, 'elecciones')}${dist(SUBE, 'Remontada', 'Empiezas peor y lo igualas o lo superas', ps.filter(p => p.rem).length, detras.length, 'veces que ibas peor')}</ul>`)}
    ${tarj('Por niveles', tabla)}
    ${tarj('Tus planes', bien.length || mal.length ? `${bien.length ? `<h3>Los que mejor ves</h3>${listaP(bien)}` : ''}${mal.length ? `<h3>Los que se te escapan</h3>${listaP(mal)}` : ''}` : '<p class="nada peq">Con un par de partidas más, aquí verás cuáles reconoces y cuáles se te escapan.</p>')}</div>${tarjeta()}`;
}

// ---------------------------------------------------------------------
//  LA SALA
// ---------------------------------------------------------------------
const FRASE = 'Manos bajo el culo, como Tarrasch. Piensa y luego mueve.';
const AYUDA = { tit: 'Cómo se juega', html: `<ul>
  <li><b>Mira la posición</b> sin prisa, sacada de una partida de maestros, y elige con quién te quedas. Luego sabrás quién iba mejor, y cuánto. Elegir mal no te quita nada.</li>
  <li><b>10 jugadas.</b> En cada una, elige tu plan entre tres y luego mueve. Hasta que no mueves no se dice si el plan era bueno. Solo uno es el bueno, y entonces verás qué hacía la jugada. Si no hay ningún plan claro, solo mueves.</li>
  <li><b>Tienes dos peones.</b> Cae uno con cada error, y sigues desde ahí: no se vuelve atrás. Si cae el segundo, se acabó.</li>
  <li><b>Fallar solo el plan</b> no tira ningún peón: ves cuál era y su flecha.</li>
  <li><b>Oro</b>, con una imprecisión como mucho. <b>Plata</b>, con dos o tres. <b>Bronce</b>, con más. Si se te cayó un peón, en vez de copa es medalla.</li>
  <li><b>Gran estratega:</b> aciertas 8 de cada 10 planes. <b>Buen ojo:</b> eliges el bando que va mejor. <b>Remontada:</b> empiezas peor y acabas igualado o por delante.</li>
  <li><b>Al terminar</b> ves cómo siguió la partida real y mueves lo que quieras en el tablero, con las tres mejores jugadas de Stockfish.</li>
  <li><b>Las dos listas</b> de antes de elegir, el análisis en 30 segundos y tu rutina de pensamiento, <b>se pueden cambiar</b> en <b>Inicio → Rutina</b>, con «Editar». Aquí solo se leen; lo que cambies allí sale aquí.</li>
  <li>Nada de esto toca tu Elo, tu repaso ni tus ticks.</li></ul>` };
function guia(marcados = []) {
  const d = document.createElement('dialog'); d.className = 'sr-ayuda md-guia';
  d.innerHTML = `<h2>Guía de planes</h2>${Object.entries(GRUPOS).map(([g, t]) => `<h3>${t}</h3><dl>${Object.entries(PLANES).filter(([, x]) => x[0] === g).map(([k, x]) => `<div class="${marcados.includes(k) ? 'aqui' : ''}"><dt>${x[1]}</dt><dd>${x[2]}</dd></div>`).join('')}</dl>`).join('')}<button type="button" class="sr-btn oro">Cerrar</button>`;
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('button')) d.close(); }); d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal(); d.scrollTop = 0;
  d.querySelector('.aqui')?.scrollIntoView({ block: 'center' });
}
let dejada = null;   // la posición que estabas mirando cuando te fuiste a Rutina: al volver, la misma
export function vMedio(v, sub, q) {
  otroMundo(); document.body.classList.add('sr-bosque'); C.limpieza(() => document.body.classList.remove('sr-bosque')); M.preparar();
  const ap = q?.get('a'), pid = q?.get('p'), jugando = sub === 'libre' || (sub === 'apertura' && (ap || pid));
  if (jugando) { document.body.classList.add('sr-jugando'); C.limpieza(() => document.body.classList.remove('sr-jugando')); partida(v, sub, { ap, pid, bando: q.get('b') }); return; }
  const pinta = () => { if (v.isConnected) (sub === 'apertura' ? lista : sala)(v); };
  if (POS) pinta(); else cargar().then(pinta).catch(() => { v.innerHTML = '<div class="sr"><p>No se han podido abrir las posiciones. Prueba otra vez con conexión.</p></div>'; });
}
function sala(v) {
  const d = datos(), r = resumen(), vistas = l => l.filter(p => d.pos[p.i]).length, libres = POS.filter(p => !p.a), deAp = POS.filter(p => p.a);
  const niveles = () => `<div class="md-niveles" role="group" aria-label="El rival">${[1, 2, 3].map(n => `<button type="button" data-nivel="${n}" aria-pressed="${n === nivelDe()}"><b>${NIVELES[n][0]}</b><small>Stockfish ${NIVELES[n][1]}</small></button>`).join('')}</div>`;
  v.innerHTML = `<div class="sr">${cabecera('#/entrenar', 'Mira, elige bando y acierta el plan', 'Medio juego sin red')}
    ${niveles()}
    <div class="sr-puertas"><a class="sr-bando cg-wrap b" href="#/medio-sin-red/libre">${pieza('knight', 'white')}<b>Libre</b><small>Una posición cualquiera</small><small>${vistas(libres)} de ${libres.length} vistas</small></a>
      <a class="sr-bando cg-wrap n" href="#/medio-sin-red/apertura">${pieza('bishop', 'black')}<b>Desde una apertura</b><small>La tuya o una conocida</small><small>${vistas(deAp)} de ${deAp.length} vistas</small></a></div>
    <details class="sr-como"${r.n ? '' : ' open'}><summary>Cómo se juega</summary>${AYUDA.html}</details>
    <button type="button" class="sr-btn sr-a-est" data-md="guia">Guía de planes</button>
    ${r.n ? `<section class="sr-panel"><h2>Tus números</h2>${vitrina(r)}<a class="sr-btn sr-a-est" href="#/progreso?tab=juego&de=medio">Todas tus estadísticas</a></section>` : ''}</div>`;
  comunes(v, () => {}, AYUDA);
  v.querySelector('.sr').addEventListener('click', e => {
    if (e.target.closest('[data-md="guia"]')) return guia();
    const b = e.target.closest('[data-nivel]'); if (!b) return; localStorage.setItem('mdp-medio-nivel', b.dataset.nivel); v.querySelectorAll('[data-nivel]').forEach(x => x.setAttribute('aria-pressed', x === b));
  });
}
function lista(v) {
  const d = datos(), mias = C.aperturas().map(a => a.nombre || ''), todas = Object.keys(APERTURAS).filter(a => POS.some(p => p.a === a)), suyas = todas.filter(a => mias.some(n => APERTURAS[a].test(n)));
  const fila = l => `<div class="md-aps">${l.map(a => { const ps = POS.filter(p => p.a === a), ya = ps.filter(p => d.pos[p.i]).length; return `<a href="#/medio-sin-red/apertura?a=${encodeURIComponent(a)}"><b>${a}</b><small>${ya} de ${ps.length} vistas</small><i style="--x:${ya / ps.length * 100}%"></i></a>`; }).join('')}</div>`;
  const otras = todas.filter(a => !suyas.includes(a));
  v.innerHTML = `<div class="sr">${cabecera('#/medio-sin-red', `Stockfish ${NIVELES[nivelDe()][1]}`, 'Desde una apertura')}
    ${suyas.length ? `<h2 class="md-sec">Las tuyas</h2>${fila(suyas)}<h2 class="md-sec">Otras conocidas</h2>` : ''}${fila(otras)}</div>`;
  comunes(v, () => {}, AYUDA);
}

// ---------------------------------------------------------------------
//  LA PARTIDA
// ---------------------------------------------------------------------
async function partida(v, sub, { ap, pid, bando }) {
  try { await cargar(); } catch { return C.ir('#/medio-sin-red'); }
  if (!v.isConnected) return;
  const d0 = datos(), nivel = nivelDe(), aqui = location.hash, suyas = POS.filter(p => (sub === 'libre' ? !p.a : ap ? p.a === ap : p.a));
  const P = POS.find(p => p.i === (pid || (dejada?.hash === aqui && dejada.id))) || siguiente(suyas, d0, nivel); dejada = null; if (!P) return C.ir('#/medio-sin-red');
  const estrena = !d0.pos[P.i], turnoW = P.f.split(' ')[1] === 'w', puerta = `#/medio-sin-red/${sub}`, dePuerta = ap ? `?a=${encodeURIComponent(ap)}&` : '?';
  let color = 'white', js = [], turnos = [], x = null, preg = null, elegido = -1, token = 0, fallos = 0, im = 0, v0 = null, buenOjo = null, fase = 'mirar', guardada = false, repaso = null, ultCaida = null, mateado = false;
  let quedanError = 5;   // en cuántas de las diez sale un plan que lleva a un error (la mitad, si se puede)
  const deMi = cpBlancas => (color === 'white' ? cpBlancas : -cpBlancas), fen = () => (js.length ? js.at(-1).fen : P.f), base = +P.f.split(' ')[5] || 1;
  const probB = cp => { const p = M.probGanar(cp); return color === 'white' ? p : 100 - p; };   // cp, desde mi lado
  const etqEn = (f, san) => { const g = f.split(' '); return `${g[5]}${g[1] === 'b' ? '…' : '.'}${verSan(san)}`; }, antesDe = k => (k ? js[k - 1].fen : P.f), etq = k => etqEn(antesDe(k), js[k].san);
  v.innerHTML = `<div class="sr" data-zona="0">${cabecera(sub === 'apertura' ? '#/medio-sin-red/apertura' : '#/medio-sin-red', `${P.a ? P.a + ' · ' : ''}Stockfish ${NIVELES[nivel][1]}`, 'Medio juego sin red')}
    <div class="jg-tarjeta sr-juego" id="sr-juego">
      <div class="jg-izq"><div class="fin-lema cg-wrap md-lema" id="fin-lema"></div><div class="jg-tab-caja"><div id="sr-tab"></div></div>${PASO}</div>
      <div class="jg-der"><div class="md-planes" id="md-planes" role="group" aria-label="Tu plan" hidden></div><div class="sr-msg" id="sr-msg" aria-live="polite"></div><div class="sr-botones" id="sr-botones"></div><div id="sr-final"></div></div></div></div>`;
  const $ = s => v.querySelector(s), raiz = $('.sr'), juego = $('#sr-juego');
  const barra = barraVertical($('.jg-tab-caja'));
  // Con el tablero a un lado, ◀ ▶ y las tres mejores van en la columna, a la vista
  const alaColumna = si => { $(si ? '.jg-der' : '.jg-izq').prepend($('#fin-lema')); if (si) $('#fin-lema').after($('.sr-paso')); else $('.jg-izq').append($('.sr-paso')); };
  if (conColumna(juego)) { juego.classList.add('con-columna'); alaColumna(true); }
  const tab = crearTableroJuego($('#sr-tab'), { fen: P.f, orientacion: 'white', color, pedirPromocion: C.pedirPromocion, caja: juego, abajo: () => (fase === 'mirar' ? 132 : 150), abajoLateral: () => 12,
    alAjustar: (_l, lat) => { if (juego.classList.toggle('con-columna', lat) !== !!$('.jg-der #fin-lema') || lat !== !!$('.jg-der .sr-paso')) alaColumna(lat); }, alMover: u => (repaso?.activo() ? repaso.jugar(u) : mover(u)) });
  C.limpieza(() => { token++; repaso?.cerrar(); M.parar(); tab.cerrar(); if (fallos && !guardada) apuntar(null); });
  comunes(v, si => { if (si) MU.empezar('calma'); }, AYUDA);
  const decir = (t, s = '', cls = '') => { const m = $('#sr-msg'); m.className = 'sr-msg ' + cls; m.innerHTML = `<b>${t}</b>${s ? `<small>${s}</small>` : ''}`; }, botones = h => { $('#sr-botones').innerHTML = h; };
  // El camino: diez casillas, la de cada jugada con su color, y tu peón (o la dama, si llegas) donde estás
  function pintarLema(que = 'pawn') {
    if (fase === 'mirar') { $('#fin-lema').innerHTML = `<span class="fin-txt md-frase"><b>${FRASE}</b></span>`; return; }
    const cae = que === 'cae', hechas = turnos.length, n = Math.min(JUGADAS, Math.max(1, hechas + (fase === 'jugar' ? 1 : 0))), reserva = fase !== 'fin' && fallos < VIDAS - (cae ? 0 : 1);
    $('#fin-lema').innerHTML = `<div class="sr-camino${cae ? ' cae' : ''}" role="img" aria-label="Jugada ${n} de ${JUGADAS}. ${VIDAS - fallos === 1 ? 'Te queda un peón' : fallos ? 'Sin peones' : 'Dos peones'}">${reserva ? `<em class="sr-reserva" title="Tu peón de reserva">${pieza('pawn', color)}</em>` : ''}${Array.from({ length: JUGADAS }, (_, i) => `<span class="${i < hechas ? `h${{ i: ' c1', m: ' cx', b: ' cx' }[turnos[i].tipo] || ''}` : ''}">${i + 1 === n ? pieza(cae ? 'pawn' : que, color) : i + 1 === JUGADAS ? '<b>♛</b>' : ''}</span>`).join('')}</div>${fase === 'fin' ? '' : '<button type="button" class="md-guia-btn" data-md="guia">Guía</button>'}`;
  }
  // --- 1. Mirar y elegir bando ---
  const lista30 = (l, t, s) => `<details class="sr-como md-lista"><summary>${t}<small>${s}</small></summary><ol>${l.map(p => `<li>${esc(p)}</li>`).join('')}</ol></details>`;
  function miraYElige() {
    fase = 'mirar'; pintarLema(); tab.poner({ fen: P.f });
    decir('Mira bien antes de elegir', `Mueven ${turnoW ? 'blancas' : 'negras'}. ¿Con quién te quedas?`);
    botones(`<button type="button" class="sr-btn md-b" data-bando="w">♔ Blancas</button><button type="button" class="sr-btn md-n" data-bando="b">♚ Negras</button>`);
    $('#sr-final').innerHTML = `${lista30(C.analisis30(), 'Análisis posicional en 30 segundos', 'De una clase del FM Alejandro Castellanos')}${lista30(C.rutina(), 'Rutina de pensamiento', 'Tus pasos antes de mover')}<p class="md-cambiar">Las dos listas son tuyas. <a href="#/rutina" data-md="rutina">Cámbialas en Inicio → Rutina</a></p>`;
    previa = mirar(P.f).catch(() => null);
  }
  let previa = null;
  function elegir(b, revancha = false) {
    color = b === 'b' ? 'black' : 'white'; fase = 'jugar'; $('#sr-final').innerHTML = ''; tab.ponerBando(color); pintarLema(); botones('');
    repaso = crearRepaso({ v, tab, barra, caja: $('.sr-paso'), color, marca: j => ({ b: '??', m: '?', i: '?!' }[j.tipo] || null) });
    v0 = deMi(P.v); const igual = Math.abs(v0) <= IGUAL, bien = v0 > 0; if (estrena && !revancha && !igual) buenOjo = bien ? 1 : 0;
    barra.colocar(); barra.ver(true); barra.poner(probB(v0), color);
    decir(igual ? `${revancha ? 'Está' : 'Era difícil: está'} igualado, ${conSigno(v0)}` : `${revancha ? 'Ahora' : bien ? 'Has elegido bien:' : 'Has elegido mal:'} vas por ${bien ? 'delante' : 'detrás'}, ${conSigno(v0)}`, esc(P.c), igual ? '' : bien ? 'bien' : 'ambar');
    if (revancha) $('#sr-msg').classList.remove('ambar', 'bien');
    if (turnoW === (color === 'white')) turno(null, previa); else rival(++token, 2600);
  }
  // --- 2. Tu turno: tres planes y, después, la jugada ---
  function pintarPlanes() {
    const c = $('#md-planes'); c.hidden = false;
    c.innerHTML = preg ? preg.ops.map((o, i) => `<button type="button" data-plan="${i}" aria-pressed="${i === elegido}">${nombrePlan(o.p)}</button>`).join('') : '<button type="button" disabled>…</button>'.repeat(3);
  }
  async function turno(msg = null, ya = null, luego = null) {
    const tk = ++token, u = js.at(-1); fase = 'jugar'; x = preg = null; elegido = -1; pintarLema(); tab.poner({ fen: fen(), ultima: u?.uci }); pintarPlanes();
    if (msg) decir(...msg);
    try {
      x = await ya || await mirar(fen(), { ultima: u ? { a: u.uci.charCodeAt(2) - 97 + (u.uci[3] - 1) * 8, come: u.san.includes('x') } : null }); if (tk !== token) return; if (!x) throw new Error('sin jugadas');
      const quedan = JUGADAS - turnos.length, toca = n => n > 0 && Math.random() < n / quedan * 1.6;
      preg = pregunta(x, { conError: toca(quedanError) }) || { ops: [], valen: [] };
      if (preg.ops.some(o => o.error)) quedanError--;
      if (u) u.ev = x.mejor; pintarPlanes();
      if (!preg.ops.length) { elegido = 0; $('#md-planes').hidden = true; dejarMover(); }   // no hay plan que preguntar: solo mueves
      if (!preg.ops.length) { if (!msg || luego) decir('Aquí, solo mueve', luego ? luego[1] : 'No hay un plan que mande'); }
      else if (luego) decir(...luego); else if (!msg && turnos.length) decir('¿Cuál es tu plan?', 'Elígelo y luego mueve');
    } catch (e) { if (tk === token) { console.error(e); decir('Stockfish se ha parado', 'Sal y vuelve a entrar', 'rojo'); } }
  }
  const dejarMover = () => tab.poner({ fen: fen(), ultima: js.at(-1)?.uci, mio: true });
  function elegirPlan(i) {
    if (fase !== 'jugar' || !preg?.ops[i]) return; const antes = elegido; elegido = i; pintarPlanes(); if (antes < 0) dejarMover();
    const m = $('#sr-msg'); if (turnos.length || m.className === 'sr-msg ') decir('Ahora, mueve', `Tu plan: ${nombrePlan(preg.ops[i].p).toLowerCase()}`);
  }
  // --- 3. Has movido: primero la jugada; después, el plan ---
  async function mover(uci) {
    if (fase !== 'jugar' || !x || elegido < 0) return; fase = 'juzgar';
    const tk = ++token, antes = fen(), j = tras(antes, uci), y = x.jugadas.find(z => z.uci === uci), op = preg.ops[elegido] || null, mejorOp = preg.ops.find(o => o.mejor), sab = x;
    js.push(j); tab.poner({ fen: j.fen, ultima: uci }); tab.sonar(j.san); barra.ver(false); document.querySelectorAll('#md-planes button').forEach(b => { b.disabled = true; });
    try {
      const c = reglas(j.fen), fin = c.isCheckmate() ? 'mate' : c.isDraw() || c.isStalemate() ? 'tablas' : null, caida = (a, b) => Math.max(0, M.probGanar(a) - M.probGanar(b)), ver = async (f, depth) => M.cpDe((await M.buscar({ fen: f, depth })).lineas[0]);
      let cp = fin === 'mate' ? 10000 : fin ? 0 : y ? y.cp : null, cae = fin === 'mate' ? 0 : null;
      if (cp == null) { decir('Stockfish mira tu jugada…'); cp = -await ver(j.fen, 13); if (tk !== token) return; }
      cae ??= caida(sab.mejor, cp);
      if (cae >= 8 && !fin) { decir('Stockfish mira tu jugada…'); const a = await ver(antes, 16), b = -await ver(j.fen, 16); if (tk !== token) return; cp = b; cae = caida(a, b); }   // antes de tirar un peón, se asegura
      const tipo = cae >= 15 ? 'b' : cae >= 10 ? 'm' : cae >= 5 ? 'i' : 'ok', planBien = !!op?.bueno;
      Object.assign(j, { ev: cp, cae, tipo }); const t = { k: js.length - 1, op, mejor: mejorOp, planBien, conPlan: !!op, cae, tipo, buena: sab.jugadas[0].uci, fen: antes }; turnos.push(t);
      if (cae < 10) pintarLema();
      if (tipo === 'i') im++;
      if (tipo === 'm' || tipo === 'b') return caer(t, sab, tk, fin);
      // El porqué: si tu jugada ya lleva el plan, qué hace la tuya; si no, con cuál se hacía
      const nom = mejorOp ? nombrePlan(mejorOp.p) : '', floja = tipo === 'i', suyo = o => y?.planes.find(z => z.p === o.p)?.q, con = o => (o.uci && o.uci !== uci ? `Con <b>${esc(etqEn(antes, tras(antes, o.uci).san))}</b>. ` : '') + (o.q || '');
      const msg = !op ? [floja ? 'Había algo mejor' : '¡Buena jugada!', '', floja ? 'ambar' : 'bien']
        : planBien ? [floja ? 'Buen plan, jugada floja' : '¡Buen plan!', suyo(op) || con(op), floja ? 'ambar' : 'bien']
          : [`El plan era ${nom.toLowerCase()}`, `${floja || mejorOp.uci === uci ? '' : 'Tu jugada, bien. '}${con(mejorOp)}`, floja ? 'ambar' : ''];
      decir(...msg); const flecha = op && !planBien; if (floja) tab.formas([signoEn(uci.slice(2, 4), '?!')]);
      if (flecha) tab.formas([...flechasSF(antes, [mejorOp.uci]), ...(floja ? [signoEn(uci.slice(2, 4), '?!')] : [])]);
      if (fin || turnos.length >= JUGADAS) { await pausa(flecha ? 2200 : 1000); if (tk === token) acabar(fin); return; }
      rival(tk, flecha ? 2600 : floja ? 1800 : 1300, msg, op ? ['¿Y ahora, qué plan?', `<i>Antes:</i> ${nom.toLowerCase()}. ${msg[1].replace('Tu jugada, bien. ', '')}`] : null);
    } catch (e) { if (tk === token) { console.error(e); js.pop(); fase = 'jugar'; dejarMover(); pintarPlanes(); decir('Stockfish se ha parado', 'Prueba otra vez', 'rojo'); } }
  }
  async function rival(tk, espera, msg = null, luego = null) {
    try {
      const [r] = await Promise.all([M.jugadaMotor(fen(), NIVELES[nivel][1], { ply: 99 }), pausa(espera)]); if (tk !== token) return;
      const y = tras(fen(), r.uci); js.push(y); tab.poner({ fen: y.fen, ultima: y.uci }); tab.sonar(y.san);
      const c = reglas(y.fen); if (c.isCheckmate()) { fallos = VIDAS; mateado = true; y.ev = -10000; return final(null); } if (c.isDraw() || c.isStalemate()) { y.ev = 0; return acabar('tablas'); }
      turno(msg, null, luego);
    } catch (e) { if (tk === token) { console.error(e); decir('Stockfish se ha parado', 'Sal y vuelve a entrar', 'rojo'); } }
  }
  // Un error: cae un peón, se ve bajar la barra y se sigue desde ahí. Lo que venía (el castigo) no se enseña hasta el final
  async function caer(t, sab, tk, fin) {
    fallos++; const j = js.at(-1), ultima = fallos >= VIDAS, A = probB(sab.mejor), B = probB(j.ev); ultCaida = { ult: t.k, js: js.slice(), castigo: null, antes: A, despues: B };
    $('#md-planes').hidden = true; tab.formas([signoEn(j.uci.slice(2, 4), t.tipo === 'b' ? '??' : '?')]); pintarLema('cae'); MU.caer(); efecto('mal'); if (navigator.vibrate) try { navigator.vibrate([60, 40, 120]); } catch { /* no hay */ }
    barra.ver(true); barra.poner(A, color); setTimeout(() => { if (tk === token) barra.poner(B, color); }, 700);
    const tit = t.op?.error ? `${nombrePlan(t.op.p)} era un error` : t.tipo === 'b' ? 'Error grave: cae un peón' : 'Error: cae un peón'; decir(tit, 'A ver qué cuesta…', 'caido'); botones('');
    let frase = '';
    if (!fin) try { const q = await juzgar(tras(t.fen, t.buena).fen, j.fen, t.fen); if (tk !== token) return; frase = q.frase; ultCaida.castigo = q.castigo; } catch { /* sin explicación */ }
    if (tk !== token) return; else frase ||= fin ? 'Con eso son tablas.' : '';
    t.frase = frase; const buena = `Lo bueno era <b>${esc(etqEn(t.fen, tras(t.fen, t.buena).san))}</b>${t.mejor ? `: ${nombrePlan(t.mejor.p).toLowerCase()}. ${t.mejor.q || ''}` : '.'}`;
    const texto = `${esc(frase)} ${conSigno(sab.mejor)} → ${conSigno(j.ev)}<br>${buena}`; ultCaida.texto = [tit, texto];
    if (ultima || fin) return ultima ? final(null) : (await pausa(2200), tk === token && acabar(fin));
    decir(tit, texto, 'caido');
    if (turnos.length >= JUGADAS) { botones('<button type="button" class="sr-btn oro" data-md="fin">Ver cómo acabas</button>'); return; }
    botones('<button type="button" class="sr-btn oro" data-md="seguir">Seguir con el otro peón</button><button type="button" class="sr-btn" data-md="terminar">Terminar</button>');
  }
  function seguir() { if (fase !== 'juzgar') return; barra.ver(false); botones(''); pintarLema(); decir('Te queda un peón', 'Sigues desde aquí'); rival(++token, 500, ['Te queda un peón', 'Elige plan y mueve']); }
  // --- 4. El final ---
  function acabar(fin = null) { token++; final((fallos ? 'm-' : '') + (im <= 1 ? 'oro' : im <= 3 ? 'plata' : 'bronce'), fin); }
  function apuntar(p) {
    if (guardada) return Promise.resolve(null); guardada = true;
    const con = turnos.filter(t => t.conPlan), pl = con.filter(t => t.planBien).length, v1 = js.findLast(j => j.ev != null)?.ev ?? v0, tope = n => Math.max(-10000, Math.min(10000, Math.round(n)));
    const z = { f: C.hoy(), i: P.i, n: nivel, c: color === 'white' ? 'w' : 'b', p, j: turnos.length, pl, pt: con.length, pr: turnos.length ? Math.round(turnos.reduce((s, t) => s + M.precisionJugada(t.cae), 0) / turnos.length) : null, im, ...(buenOjo == null ? {} : { o: buenOjo }), ...(con.length >= 6 && pl >= con.length * LAUREL / 10 ? { lau: 1 } : {}), ...(p && v0 <= -50 && v1 >= -IGUAL ? { rem: 1 } : {}), v0, v1: tope(v1), ...(P.a ? { a: P.a } : {}) };
    return guardar(d => {
      d.partidas.push(z); const y = d.pos[P.i] || {}; d.pos[P.i] = { u: Date.now(), v: (y.v || 0) + 1, l: [...new Set([...(y.l || []), nivel])] };
      for (const t of con) { const k = t.mejor.p, [a, b] = d.planes[k] || [0, 0]; d.planes[k] = [a + (t.planBien ? 1 : 0), b + 1]; }
    }).then(() => z, e => { console.error(e); return z; });
  }
  async function final(p, fin = null, dejado = false) {
    token++; fase = 'fin'; $('#md-planes').hidden = true; pintarLema(p ? 'queen' : dejado ? 'pawn' : 'cae');
    let z = null; if (dejado && !fallos) guardada = true; else z = await apuntar(p); if (!v.isConnected) return;
    raiz.dataset.zona = p === 'oro' ? 4 : 0; if (p) MU.coronar(p === 'oro'); const con = turnos.filter(t => t.conPlan), pl = con.filter(t => t.planBien).length, malas = turnos.filter(t => t.tipo === 'm' || t.tipo === 'b').length;
    const ultimo = js.findLast(j => j.ev != null)?.ev, sales = fin === 'mate' ? '¡Has dado mate!' : fin ? 'Acaba en tablas.' : ultimo == null ? '' : `Acabas ${Math.abs(ultimo) <= IGUAL ? 'igualado' : ultimo > 0 ? 'por delante' : 'por detrás'}, ${conSigno(ultimo)}.`;
    if (p) { decir(nombreP(p), `${sales}${fallos ? ' Se te cayó un peón por el camino.' : ''}`, `premio ${colorP(p)}`); $('#sr-msg').insertAdjacentHTML('afterbegin', esCopa(p) ? copa(p) : medalla(colorP(p))); }
    else if (mateado) decir(`Te han dado mate en la jugada ${turnos.length}`, ultCaida ? `El peón cayó en la jugada ${turnos.findIndex(t => t.k === ultCaida.ult) + 1}: míralo en «Ver el error».` : 'Con ◀ ves por dónde vino.', 'caido');
    else if (dejado || !ultCaida) decir('Lo dejas aquí', sales); else decir(`Sin peones en la jugada ${turnos.length}`, ultCaida.texto?.[1] || '', 'caido');
    const dist = z ? [z.lau && [laurel(), 'Gran estratega', `${pl} planes de ${con.length}`], z.o && [OJO, 'Buen ojo', 'Elegiste el bando que iba mejor'], z.rem && [SUBE, 'Remontada', `De ${conSigno(v0)} a ${conSigno(z.v1)}`]].filter(Boolean) : [];
    const otro = color === 'white' ? 'b' : 'w', roto = !p && ultCaida;
    botones(`<button type="button" class="sr-btn oro sr-otra" data-md="otra">Otra posición</button><a class="sr-btn" href="${puerta}${dePuerta}p=${P.i}&b=${otro}">Jugar con el otro bando</a><a class="sr-btn" href="#/medio-sin-red">Salir</a>${roto ? '<button type="button" class="sr-btn" data-md="error">Ver el error</button>' : ''}`);
    let f = P.f; const m = P.m.split(' ').map(s => { const c = reglas(f), q = c.move(s), r = { t: (f.split(' ')[1] === 'w' ? `${f.split(' ')[5]}.` : ''), s: q.san, u: q.from + q.to + (q.promotion || '') }; f = c.fen(); return r; });
    const quien = (t, n) => `${t ? `<abbr>${t}</abbr> ` : ''}${esc(n)}`;
    $('#sr-final').innerHTML = `${dist.length ? `<div class="md-gana">${dist.map(([d, t, s]) => `<div>${d}<span><b>${t}</b><small>${s}</small></span></div>`).join('')}</div>` : ''}
      ${turnos.length ? `<section class="sr-panel"><div class="sr-cifras md-cif"><div><b>${z?.pr ?? Math.round(turnos.reduce((s, t) => s + M.precisionJugada(t.cae), 0) / turnos.length)} %</b><span>precisión</span></div><div><b>${pl}<i> de ${con.length}</i></b><span>planes</span></div><div><b>${im}</b><span>${im === 1 ? 'imprecisión' : 'imprecisiones'}</span></div><div><b>${malas}</b><span>${malas === 1 ? 'error' : 'errores'}</span></div></div></section>` : ''}
      <section class="sr-panel fin-que"><h2>Cómo siguió la partida</h2><p>${quien(P.wt, P.w)} – ${quien(P.bt, P.b)} <small>${P.r.replace('1/2-1/2', '½-½')}</small><br><small>${esc(P.t)}${P.t.includes(P.y) ? '' : `, ${P.y}`}</small></p>
        <p class="sr-jugadas">${m.map((q, k) => `${!k && !q.t ? `${base}…` : q.t ? ` ${q.t}` : ''}<button type="button" data-sigue="${k}">${verSan(q.s)}</button>`).join('')}</p></section>
      ${turnos.length ? `<details class="sr-como md-turnos"><summary>Tus planes, jugada a jugada</summary><ol class="sr-claves">${turnos.map(t => `<li><button type="button" data-ir="${t.k + 1}"><b>${etq(t.k)}</b> <span class="${{ b: 'b', m: 'm', i: 'i' }[t.tipo] || 'ok'}">${{ b: 'error grave', m: 'error', i: 'imprecisión' }[t.tipo] || 'bien'}</span>${t.op ? `<small>${t.planBien ? '✓' : '✗'} ${nombrePlan(t.op.p)}${t.op.mejor ? '' : ` · ${t.planBien ? 'mejor' : 'era'}: ${nombrePlan(t.mejor.p).toLowerCase()}`}${t.mejor.q ? `<br>${t.mejor.uci === js[t.k].uci ? '' : `Con ${esc(etqEn(t.fen, tras(t.fen, t.mejor.uci).san))}. `}${t.mejor.q}` : ''}</small>` : ''}</button></li>`).join('')}</ol></details>` : ''}`;
    maestro = m.map(q => q.u);
    if (js.length) repaso.cargar(js, roto ? ultCaida : null, { libre: true, fen0: P.f, en: roto ? ultCaida.ult + 1 : null }); else repaso.cargar([], null, { libre: true, fen0: P.f });
    if (roto) repaso.castigo();
  }
  let maestro = [];
  const acciones = {
    guia: () => guia(preg?.ops.map(o => o.p)), rutina: () => { dejada = { hash: aqui, id: P.i }; }, seguir, fin: () => acabar(), error: () => repaso.castigo(),
    terminar: () => { if (fase === 'fin') return; M.parar(); if (!turnos.length) return C.ir('#/medio-sin-red'); final(null, null, true); },
    otra: () => (pid ? C.ir(puerta + (ap ? dePuerta.slice(0, -1) : '')) : C.pintar()),
  };
  v.addEventListener('click', e => {
    const b = e.target.closest('[data-md],[data-bando],[data-plan],[data-sigue],[data-ir]')?.dataset; if (!b) return;
    if (b.bando) { if (fase === 'mirar') elegir(b.bando); } else if (b.plan) elegirPlan(+b.plan); else if (b.ir) repaso.ir(+b.ir); else if (b.sigue) repaso.rama(maestro.slice(0, +b.sigue + 1), []); else acciones[b.md]?.();
  });
  MU.empezar('calma'); if (bando === 'w' || bando === 'b') elegir(bando, true); else miraYElige();
}

// =====================================================================
//  MdP · medio.js — «MEDIO JUEGO SIN RED» (6.38.0), el juego de los planes, hermano de la apertura y del final
//  Una posición de una partida real: la miras, eliges bando y juegas 10 jugadas contra Stockfish. En cada una (6.42.0) eliges la
//  jugada, que se queda marcada sin moverse, dices qué buscas con eso (js/planes.js) y se juega. Mientras juegas, solo la palabra.
//  Al terminar, Stockfish repasa la partida entera a fondo: de ese único análisis salen colores, números, premio y explicaciones.
//  Dos vidas (6.42.1): se pierde una si tu jugada baja 2 puntos o más y te deja igualado o peor (regla(), en explica.js). Se comprueba
//  a fondo ANTES de quitarla y nunca se devuelve; si Stockfish duda, no se quita. La última, solo si te quedas en −2 o peor. Al perderla,
//  el tablero juega solo lo que pasa. El premio, según cómo acabas (premio()). Lo que no está comprobado no se dice.
//  Los números, siempre desde las blancas. Elegir mal el bando no penaliza.
//  · #/medio-sin-red (la sala) · /libre · /apertura (la lista) y ?a=<apertura> · ?p=<id>&b=w|b: esa posición con ese bando
//  Las posiciones, en medio.json: [{ i (id), f (fen), v (ventaja en centipeones, desde las blancas), a (apertura), w, b, wt, bt, t, y,
//  r (la partida), m (cómo siguió), c (por qué está así) }]. Se reparten solas según tu Repertorio (reparto()).
//  Se guarda en ajustes.medio = { partidas: [{ f, i, n, c, p, j, dc, dt, pr, im, o, ge, rem, v0, v1, a }], pos: { id: { u, v, l } }, decisiones: { clave: [bien, veces] } }.
//    p: 'oro' | 'plata' | 'bronce' (copas) · 'm-oro'… (medallas) · n: nivel · o: 1 buen ojo, 0 no (si se podía) · l: niveles jugados
//    bj: 1 si llegaste a ir perdiendo por 2 o más
//    dc de dt: decisiones acertadas, de las que se pueden comprobar · ge: Gran estratega. (pl, pt, lau y planes son de antes de la 6.42.0 y ya no se usan)
//  No cuenta en el Elo, ni en el repaso, ni pone ticks.
//  by Manuel Esteve
// =====================================================================
import * as M from './motor.js';
import * as MU from './musica.js';
import { reglas } from './freestyle.js';
import { regla, aguanta, premio, remonta, corta, estado, motivo, explicar } from './explica.js';
import { crearRepaso, PASO, tras } from './libre.js';
import { DECISIONES, CATEGORIAS, SIN_PRUEBA, nombreDecision, hechos } from './planes.js';
import { crearTableroJuego, conColumna, barraVertical, verSan, signoEn, efecto, escapar as esc } from './tablero.js';
import { rangoPremio } from './fusion.js';
import { rey, copa, medalla, vitrina, pieza, cabecera, comunes, otroMundo, llegar } from './sinred.js';

let C = null;
export function iniciar(ctx) { C = ctx; }
const GRAN = 12, JUGADAS = 10, VIDAS = 2, LAUREL = 8, IGUAL = 30, pausa = ms => new Promise(ok => setTimeout(ok, ms));
const NIVELES = { 1: ['Fácil', 1000], 2: ['Medio', 1500], 3: ['Difícil', 2000] };
// Cómo se reconoce cada apertura en los nombres de tu Repertorio (en español o como la llama Lichess)
const APERTURAS = {
  'Española': /espa[ñn]ola|ruy/i, 'Londres': /londres|london/i, 'Pirc': /pirc/i, 'India de Rey': /india de rey|king'?s indian(?! attack)/i, 'Italiana': /italiana?\b|giuoco/i, 'Siciliana': /sicilian/i,
  'Francesa': /francesa|french/i, 'Caro-Kann': /caro/i, 'Gambito de dama': /gambito de dama|queen'?s gambit/i, 'Eslava': /eslava|slav/i, 'Nimzoindia': /nimzo-?\s?indi/i, 'Inglesa': /inglesa|english/i,
  'Catalana': /catalan/i, 'Petrov': /petrov|petroff|rusa\b/i, 'Grünfeld': /gr[üu]e?nfeld/i, 'Benoni': /benoni/i, 'Escandinava': /escandinava|scandinavian/i, 'Escocesa': /escocesa|scotch/i, 'Holandesa': /holandesa|dutch/i,
  'India de dama': /india de dama|queen'?s indian/i, 'Bogoindia': /bogo/i, 'Cuatro caballos': /cuatro caballos|four knights/i, 'Vienesa': /vienesa|vienna/i, 'Apertura del alfil': /(apertura|juego) del? alfil|bishop'?s opening/i, 'Philidor': /philidor/i,
  'Ataque indio de rey': /ataque indio|king'?s indian attack/i, 'Larsen': /larsen/i, 'Réti': /r[ée]ti\b/i, 'Trompowsky': /trompowsk/i, 'Alekhine': /alekhine|alekhin|aliojin/i,
};
let POS = null;
const cargar = () => (POS ? Promise.resolve(POS) : fetch(new URL('./medio.json', import.meta.url)).then(r => r.json()).then(l => { POS = l; return l; }));

// ---------------------------------------------------------------------
//  LO GUARDADO Y LO QUE SALE
// ---------------------------------------------------------------------
const datos = () => ({ partidas: [], pos: {}, decisiones: {}, ...(C.ajustes().medio || {}) });
const guardar = async f => { const d = datos(), n = { ...d, partidas: [...d.partidas], pos: { ...d.pos }, decisiones: { ...d.decisiones } }; f(n); n.partidas = n.partidas.slice(-400); await C.guardarAjustes({ medio: n }); };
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
const conSigno = cp => (Math.abs(cp) >= 9000 ? `mate de las ${cp > 0 ? 'blancas' : 'negras'}` : coma(cp));   // siempre desde las blancas

const capturaDe = (f, j) => { try { return reglas(f).move({ from: j.uci.slice(0, 2), to: j.uci.slice(2, 4), promotion: j.uci[4] }).captured || ''; } catch { return ''; } };

// El peón con su corona de laurel (8 de 10 decisiones) y la flecha que sube (remontada)
const HOJAS = [-1, 1].map(s => Array.from({ length: 7 }, (_, i) => { const g = (18 + i * 21) * Math.PI / 180, x = 48 + s * 36 * Math.sin(g), y = 47 + 36 * Math.cos(g); return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="10" ry="4.6" transform="rotate(${(s * (-(18 + i * 21) + 32)).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }).join('')).join('');
export const laurel = () => `<svg class="sr-laurel" viewBox="0 0 96 96" aria-hidden="true"><g class="h">${HOJAS}</g><g class="p"><circle cx="48" cy="33" r="10"/><path d="M37 45h22l-5 6c1 8 5 13 11 17v6H31v-6c6-4 10-9 11-17z"/></g></svg>`;
const SUBE = '<svg class="sr-laurel sube" viewBox="0 0 96 96" aria-hidden="true"><path d="M12 34l22 34 18-20 30-32"/><path d="M62 14h22v22"/></svg>';

// ---------------------------------------------------------------------
//  LA TARJETA, en Entrenar → MdP, entre la apertura y el final
// ---------------------------------------------------------------------
export function tarjeta() {
  const r = resumen();
  return `<a class="sr-puerta bosque" href="#/medio-sin-red"><span class="sr-puerta-txt"><b>Medio juego sin red</b><small>Mira, elige bando y di qué buscas</small>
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
  const conOjo = ps.filter(p => p.o != null), detras = ps.filter(p => p.v0 <= -50 || p.bj), ojo = conOjo.length ? s(conOjo, 'o') / conOjo.length : 0;
  const dist = (dib, t, que, x, de, pie) => `<li>${dib}<span><b>${t}</b><small>${que}</small></span><em>${de ? `${x} <i>de ${de}</i>` : '–'}<small>${pie}</small></em></li>`;
  const fila = (t, l) => `<tr><td>${t}</td><td><b>${l.length || '–'}</b></td><td><b>${l.length ? l.filter(p => p.p).length : '–'}</b></td><td>${pct(s(l, 'dc'), s(l, 'dt'))}</td><td>${media(l)}</td></tr>`, cabeza = '<tr><th></th><th>Partidas</th><th>Premios</th><th>Decisiones</th><th>Precisión</th></tr>';
  const tabla = `<table class="jue-tab">${cabeza}${[1, 2, 3].map(k => fila(`<b>${NIVELES[k][0]}</b><small>Stockfish ${NIVELES[k][1]}</small>`, ps.filter(p => p.n === k))).join('')}${['w', 'b'].map(c => fila(`<b class="jue-con">${rey(c)} ${c === 'w' ? 'Blancas' : 'Negras'}</b>`, ps.filter(p => p.c === c))).join('')}</table>`;
  // Las palabras: desde 5 veces, y solo las que la app puede comprobar
  const pl = Object.entries(d.decisiones).filter(([k, x]) => (DECISIONES[k] || k === 'nose') && !SIN_PRUEBA.has(k) && x[1] >= 5).map(([k, [a, b]]) => ({ k, a, b, q: a / b })), bien = pl.filter(x => x.q >= .5).sort((a, b) => b.q - a.q || b.b - a.b).slice(0, 5), mal = pl.filter(x => x.q < .5).sort((a, b) => a.q - b.q || b.b - a.b).slice(0, 5);
  const listaP = l => `<ul class="jue-aps">${l.map(x => `<li><span>${nombreDecision(x.k)}</span><b>${x.a}<small>de ${x.b}</small></b></li>`).join('')}</ul>`;
  const cats = CATEGORIAS.map(([k, t, , l]) => { const x = l.filter(y => !SIN_PRUEBA.has(y)).map(y => d.decisiones[y] || [0, 0]); return [k, t, x.reduce((m, y) => m + y[0], 0), x.reduce((m, y) => m + y[1], 0)]; });
  const barrasC = cats.some(c => c[3]) ? `<ul class="jue-barras">${cats.map(([k, t, a, b]) => `<li>${dibujoCat(k)}<span>${t}</span><p><i style="width:${b ? a / b * 100 : 0}%"></i></p><b>${b ? `${a}<small>de ${b}</small>` : '–'}</b></li>`).join('')}</ul>` : '<p class="nada peq">Con la primera partida, aquí verás en qué aciertas más.</p>';
  return `${n ? '' : '<p class="intro">Aún no hay ninguna partida terminada. Cuenta cuando juegas las 10 jugadas o pierdes las dos vidas.</p>'}<div class="jue-malla">
    ${tarj('Palmarés', `<div class="sr-cifras">${cifra(n, n === 1 ? 'partida' : 'partidas')}${cifra(pct(s(ps, 'dc'), s(ps, 'dt')), 'decisiones acertadas')}${cifra(media(ps), 'precisión')}${cifra(r.nCopas, r.nCopas === 1 ? 'copa' : 'copas')}</div>${vitrina(r)}`, '', ' palm')}
    ${tarj('Distintivos', `<ul class="md-dist">${dist(laurel(), 'Gran estratega', '8 de cada 10 decisiones', ps.filter(p => p.ge).length, ps.filter(p => p.dt != null).length, 'partidas')}${dist(ojoDe(conOjo.length ? ojo : null), 'Buen ojo', 'Eliges el bando que va mejor. Si están igualados, no cuenta', s(conOjo, 'o'), conOjo.length, 'elecciones')}${dist(SUBE, 'Remontada', 'Vas peor y lo igualas o lo superas', ps.filter(p => p.rem).length, detras.length, 'veces que ibas peor')}</ul>`)}
    ${tarj('Por niveles y por bando', tabla)}
    ${htmlViaje(ps) ? tarj('De dónde sales y adónde llegas', htmlViaje(ps), 'Cada flecha es una partida. Arriba, vas ganando; abajo, perdiendo.') : ''}
    ${tarj('Qué buscas y cuánto aciertas', barrasC, 'Tus decisiones, por categorías. Cuentan cuando la jugada es buena y hace lo que dijiste.')}
    ${tarj('Tus decisiones', bien.length || mal.length ? `${bien.length ? `<h3>Las que mejor haces</h3>${listaP(bien)}` : ''}${mal.length ? `<h3>Las que te fallan</h3>${listaP(mal)}` : ''}` : '<p class="nada peq">Cuando uses una palabra 5 veces, aquí verás si te sale o te falla.</p>', 'Solo las que has usado 5 veces o más.')}</div>${tarjeta()}`;
}
// (6.43.0) El ojo, dentro de un círculo que se llena con las veces que aciertas el bando
const ojoDe = x => `<svg class="sr-laurel md-ojo" viewBox="0 0 96 96" role="img" aria-label="${x == null ? 'Sin datos aún' : `${Math.round(x * 100)} %`}"><circle class="f" cx="48" cy="48" r="42"/>${x ? `<circle class="v" cx="48" cy="48" r="42" pathLength="100" stroke-dasharray="${Math.round(x * 100)} 100" transform="rotate(-90 48 48)"/>` : ''}<path d="M20 48s10-17 28-17 28 17 28 17-10 17-28 17-28-17-28-17z"/><circle class="n" cx="48" cy="48" r="8"/></svg>`;
// De la ventaja con la que empiezas a la que acabas, en tus últimas partidas y siempre desde tu lado
function htmlViaje(ps) {
  const l = ps.filter(p => p.v0 != null && p.v1 != null).slice(-15); if (l.length < 2) return '';
  const W = 460, H = 190, T = 500, paso = (W - 50) / l.length, x = i => 42 + paso * (i + .5), y = v => 12 + (T - Math.max(-T, Math.min(T, v))) / (2 * T) * (H - 24);
  return `<svg class="jue-graf viaje" viewBox="0 0 ${W} ${H}" role="img" aria-label="Cómo empezaste y cómo acabaste tus últimas ${l.length} partidas">${[[T, '+5'], [0, '='], [-T, '−5']].map(([v, t]) => `<path class="ej${v ? '' : ' cero'}" d="M40 ${y(v)}H${W - 6}"/><text x="32" y="${y(v) + 4}" text-anchor="end">${t}</text>`).join('')}
    ${l.map((p, i) => { const a = y(p.v0), b = y(p.v1), c = Math.abs(p.v1 - p.v0) < 50 ? 'igual' : p.v1 > p.v0 ? 'sube' : 'baja', g = Math.min(7, Math.abs(b - a)), z = b < a ? g : -g, X = x(i); return `<g class="${c}"><title>${numero(p.v0)} → ${numero(p.v1)}</title>${c === 'igual' ? `<circle cx="${X}" cy="${b}" r="5"/>` : `<path d="M${X} ${a}V${b + z * .7}"/><path class="p" d="M${X} ${b}l-6 ${z * 1.3}h12z"/>`}</g>`; }).join('')}</svg>
    <p class="jue-ley graf"><span><i class="sube"></i>acabas mejor</span><span><i class="baja"></i>acabas peor</span><span><i class="igual"></i>más o menos igual</span></p>`;
}
const numero = v => (Math.abs(v) >= 9000 ? 'mate' : `${v > 0 ? '+' : v < 0 ? '−' : ''}${(Math.abs(v) / 100).toFixed(1).replace('.', ',')}`);

// ---------------------------------------------------------------------
//  LA SALA
// ---------------------------------------------------------------------
const FRASE = 'Manos bajo el culo, como Tarrasch. Piensa y luego mueve.';
const JUEGO = `<ul>
  <li><b>Mira la posición</b> sin prisa, sacada de una partida de maestros, y elige con quién te quedas. Luego sabrás quién iba mejor, y cuánto. Elegir mal no te quita nada.</li>
  <li><b>10 jugadas.</b> En cada una, elige tu jugada: se queda marcada, sin moverse. Entonces dices <b>qué buscas con eso</b>: atacar, defender, piezas, peones o comer; sale su lista, tocas una palabra y se juega. Antes de contestar puedes cambiar de jugada.</li>
  <li><b>Vale cualquier porqué que sea verdad.</b> Fallar el porqué no quita ninguna vida. «Mejorar pieza», «Preparar jugada» y «Frenar su plan» dependen de lo que tengas en la cabeza: la app no lo puede saber, y ni suman ni restan.</li>
  <li><b>«No lo sé»</b> tampoco quita vida, pero cuenta como decisión fallida: si juegas bien sin saber por qué, juegas por instinto.</li>
  <li><b>Mientras juegas, solo la palabra:</b> buena jugada, imprecisión, error o error grave. Si Stockfish no está seguro, la casilla sale en gris y se decide al terminar. Con un <b>¡jugadón!</b>, la única buena de verdad, brilla en verde y tu premio sube un escalón.</li>
  <li><b>Tienes dos vidas.</b> Se pierde una con un error gordo, y el tablero te enseña lo que pasa. Luego sigues desde ahí. Una vida perdida no vuelve; si te dan mate, se acaba.</li>
  <li><b>Copa</b>, si no pierdes ninguna vida: <b>oro</b>, si acabas igual o mejor que al empezar, o si remontas; <b>plata</b>, si acabas algo peor; <b>bronce</b>, perdiendo por poco.</li>
  <li><b>Medalla</b>, si perdiste una vida: <b>oro</b>, si acabas mejor que al empezar; <b>plata</b>, más o menos igual; <b>bronce</b>, algo peor.</li>
  <li><b>Para repasar:</b> toca una casilla de arriba, o usa ◀ ▶. En cada jugada tuya ves lo que buscabas, si lo hiciste y lo mejor. La barra de la izquierda es cómo empezaste; la de la derecha, cómo vas en esa jugada. Y mueve lo que quieras, con las tres mejores de Stockfish.</li>
  <li><b>Los números</b>, siempre desde las blancas, como en Lichess: +1,5 es bueno para las blancas y −1,5, para las negras.</li>
  <li><b>Gran estratega:</b> en 8 de cada 10 decisiones, la jugada es buena y hace lo que dijiste. <b>Buen ojo:</b> eliges el bando que va mejor. <b>Remontada:</b> vas peor y acabas igualado o por delante.</li>
  <li><b>Las dos listas</b> de antes de elegir, el análisis en 30 segundos y tu rutina de pensamiento, <b>se pueden cambiar</b> en <b>Inicio → Rutina</b>, con «Editar».</li>
  <li>Nada de esto toca tu Elo, tu repaso ni tus ticks.</li></ul>`;
// (6.43.0) Los dibujos de las cinco categorías, del mismo estilo que las piezas de Lichess y con los pies en la misma línea
const TRAZO = 'fill="#fff" stroke="#15120f" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
const ESPADA = '<path d="M4 4l7 1.500 21 22.500-4.500 4.500L5.500 11z"/><path d="M5 5l23 24" fill="none" stroke-width="1.400"/><path d="M34.500 21.500l3.500 3.500L25.500 38 22 34.500z"/><path d="M34 30l7 7.500-4 4-7.500-7z"/>';
const DIBUJOS = {
  atacar: `<svg viewBox="0 0 45 45"><g ${TRAZO}><g transform="matrix(-1 0 0 1 45 0)">${ESPADA}</g>${ESPADA}</g></svg>`,
  defender: `<svg viewBox="0 0 45 45"><g ${TRAZO}><path d="M22.500 2.500c6 4 11.500 5.300 18 5.300 0 16-4.500 28-18 35.200C9 35.800 4.500 23.800 4.500 7.800c6.500 0 12-1.300 18-5.300z"/><path d="M22.500 9v27.500C13.800 30.600 10.200 23 9.700 12.800c4.700-.3 8.900-1.500 12.800-3.800z" fill="#15120f" stroke="none"/></g></svg>`,
  comer: `<svg viewBox="0 0 45 45"><g ${TRAZO}><path d="M3 19C5 9.500 12.500 4 22 4c5.500 0 10 1.900 13.600 5.200L41.500 3.500V20H25l5.300-5.300C28 12.600 25.300 11.500 22 11.500c-5.300 0-9.300 2.700-11.200 7.500z"/><path d="M42 26c-2 9.500-9.500 15-19 15-5.500 0-10-1.900-13.600-5.200L3.500 41.500V25H20l-5.300 5.300c2.300 2.100 5 3.200 8.300 3.200 5.300 0 9.300-2.700 11.200-7.500z"/></g></svg>`,
};
export const dibujoCat = k => `<i class="md-ico cg-wrap ${k}" aria-hidden="true">${DIBUJOS[k] || pieza(k === 'piezas' ? 'knight' : 'pawn', 'white')}</i>`;
const PALABRAS = `${CATEGORIAS.map(([k, t, q, l]) => `<h3 class="md-cat">${dibujoCat(k)}<span>${t}<small>${q}</small></span></h3><dl>${l.map(x => `<div><dt>${DECISIONES[x][0]}</dt><dd>${DECISIONES[x][3]}</dd></div>`).join('')}</dl>`).join('')}<dl><div><dt>No lo sé</dt><dd>También es una respuesta. Pero si sale mucho, antes de mover pregúntate: ¿qué hace esta jugada que no hacía la posición de antes?</dd></div></dl>`;
const AYUDA = { tit: 'Cómo se juega', html: `${JUEGO}<details class="md-guia"><summary>¿Qué buscas con eso? Las palabras</summary>${PALABRAS}</details>` };
const AYUDA_JUG = { tit: '¿Qué buscas con eso?', html: `<div class="md-guia">${PALABRAS}<details><summary>Cómo se juega</summary>${JUEGO}</details></div>` };
function guia() {
  const d = document.createElement('dialog'); d.className = 'sr-ayuda md-guia'; d.innerHTML = `<h2>¿Qué buscas con eso?</h2>${PALABRAS}<button type="button" class="sr-btn oro">Cerrar</button>`;
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('button')) d.close(); }); d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal(); d.scrollTop = 0;
}
// (6.42.0) Cada posición, en un solo sitio: las de las aperturas de tu Repertorio, en «Desde una apertura»; el resto, en
// «Libre». Al añadir una apertura, sus posiciones se mudan solas. Sin repertorio (el regalo, al empezar), en los dos sitios
const POCAS = 5;
function reparto() {
  const mias = C.aperturas().map(a => a.nombre || ''), todas = [...new Set(POS.map(p => p.a).filter(Boolean))], suyas = new Set(todas.filter(a => mias.some(n => APERTURAS[a]?.test(n)))), con = mias.length > 0;
  return { con, suyas, libre: con ? POS.filter(p => !suyas.has(p.a)) : POS, aper: con ? POS.filter(p => suyas.has(p.a)) : POS.filter(p => p.a) };
}
const grupoDe = (r, a) => (a === 'otras' ? r.aper.filter(p => r.aper.filter(y => y.a === p.a).length < POCAS) : r.aper.filter(p => p.a === a));
let dejada = null;   // la posición que estabas mirando cuando te fuiste a Rutina: al volver, la misma
export function vMedio(v, sub, q) {
  otroMundo(); document.body.classList.add('sr-bosque'); C.limpieza(() => document.body.classList.remove('sr-bosque')); M.preparar(); llegar('medio');
  const ap = q?.get('a'), pid = q?.get('p'), jugando = sub === 'libre' || (sub === 'apertura' && (ap || pid));
  if (jugando) { document.body.classList.add('sr-jugando'); C.limpieza(() => document.body.classList.remove('sr-jugando')); partida(v, sub, { ap, pid, bando: q.get('b') }); return; }
  const pinta = () => { if (v.isConnected) (sub === 'apertura' ? lista : sala)(v); };
  if (POS) pinta(); else cargar().then(pinta).catch(() => { v.innerHTML = '<div class="sr"><p>No se han podido abrir las posiciones. Prueba otra vez con conexión.</p></div>'; });
}
function sala(v) {
  const d = datos(), r = resumen(), t = reparto(), vistas = l => `${l.filter(p => d.pos[p.i]).length} de ${l.length} vistas`;
  const niveles = () => `<div class="md-niveles" role="group" aria-label="El rival">${[1, 2, 3].map(n => `<button type="button" data-nivel="${n}" aria-pressed="${n === nivelDe()}"><b>${NIVELES[n][0]}</b><small>Stockfish ${NIVELES[n][1]}</small></button>`).join('')}</div>`;
  v.innerHTML = `<div class="sr">${cabecera('#/entrenar', 'Mira, elige bando y di qué buscas', 'Medio juego sin red')}
    ${niveles()}
    <div class="sr-puertas"><a class="sr-bando cg-wrap b" href="#/medio-sin-red/libre">${pieza('knight', 'white')}<b>Libre</b><small>${t.con ? 'De cualquier otra apertura' : 'Una posición cualquiera'}</small><small>${vistas(t.libre)}</small></a>
      <a class="sr-bando cg-wrap n" href="#/medio-sin-red/apertura">${pieza('bishop', 'black')}<b>Desde una apertura</b><small>${t.con ? 'Las de tu Repertorio' : 'La que tú elijas'}</small><small>${vistas(t.aper)}</small></a></div>
    <details class="sr-como"${r.n ? '' : ' open'}><summary>Cómo se juega</summary>${JUEGO}</details>
    <button type="button" class="sr-btn sr-a-est" data-md="guia">¿Qué buscas con eso? Las palabras</button>
    ${r.n ? `<section class="sr-panel"><h2>Tus números</h2>${vitrina(r)}<a class="sr-btn sr-a-est" href="#/progreso?tab=juego&de=medio">Todas tus estadísticas</a></section>` : ''}</div>`;
  comunes(v, () => {}, AYUDA);
  v.querySelector('.sr').addEventListener('click', e => {
    if (e.target.closest('[data-md="guia"]')) return guia();
    const b = e.target.closest('[data-nivel]'); if (!b) return; localStorage.setItem('mdp-medio-nivel', b.dataset.nivel); v.querySelectorAll('[data-nivel]').forEach(x => x.setAttribute('aria-pressed', x === b));
  });
}
function lista(v) {
  const d = datos(), t = reparto(), nombres = [...new Set(t.aper.map(p => p.a))], cuantas = a => grupoDe(t, a).length;
  // (6.41.0) Lo mejor que has conseguido en cada apertura
  const mejorDe = a => { const m = d.partidas.filter(p => p.a === a && p.p).reduce((x, p) => (!x || rangoPremio(p) > rangoPremio(x) ? p : x), null); return m ? `<em>${esCopa(m.p) ? copa(m.p) : medalla(colorP(m.p))}${nombreP(m.p)}</em>` : ''; };
  const fila = l => `<div class="md-aps">${l.map(a => { const ps = grupoDe(t, a), ya = ps.filter(p => d.pos[p.i]).length; return `<a href="#/medio-sin-red/apertura?a=${encodeURIComponent(a)}"><b>${a === 'otras' ? 'Otras aperturas' : a}</b><small>${ya} de ${ps.length} vistas</small>${mejorDe(a)}<i style="--x:${ya / ps.length * 100}%"></i></a>`; }).join('')}</div>`;
  const orden = nombres.sort((a, b) => cuantas(b) - cuantas(a) || a.localeCompare(b)), salen = t.con ? orden : [...orden.filter(a => cuantas(a) >= POCAS), ...(orden.some(a => cuantas(a) < POCAS) ? ['otras'] : [])];
  v.innerHTML = `<div class="sr">${cabecera('#/medio-sin-red', `Stockfish ${NIVELES[nivelDe()][1]}`, 'Desde una apertura')}
    ${salen.length ? `<p class="nota-sr">${t.con ? 'Las aperturas de tu Repertorio. Si añades otra, sus posiciones vienen aquí solas; las demás están en «Libre».' : 'Cuando tengas aperturas en tu Repertorio, aquí saldrán solo las tuyas.'}</p>${fila(salen)}` : '<p class="nota-sr">De las aperturas de tu Repertorio aún no hay posiciones. Las tienes todas en «Libre».</p><a class="sr-btn oro" href="#/medio-sin-red/libre">Jugar una libre</a>'}</div>`;
  comunes(v, () => {}, AYUDA);
}

// ---------------------------------------------------------------------
//  LA PARTIDA
//  Mientras piensas, Stockfish mira la posición; en cuanto eliges jugada, mira la tuya. Al contestar «¿Qué buscas con eso?»
//  ya sabe si es buena, sin esperas. Solo quita una vida si dos miradas coinciden. Al acabar, lo repasa todo a fondo
// ---------------------------------------------------------------------
const FONDO = 18, TOPE_MS = 1500, PERDIDO = -600, PERDIENDO = -300, PRISA = 16, SEGURO = 18, HONDO = 21, HONDO_MS = 4000;   // HONDO: antes de quitar una vida
const PALABRA = { ok: ['Buena jugada', 'bien'], i: ['Imprecisión', 'ambar'], m: ['Error', 'caido'], b: ['Error grave', 'caido'], d: ['Lo vemos al terminar', 'neutra'], p: ['Ya ibas perdiendo', 'neutra'] };   // d: en duda · p: ya ibas perdido, casi todo da igual y no se juzga
const May = x => x[0].toUpperCase() + x.slice(1), escalon = t => (t === 'ok' ? 0 : t === 'vida' ? 2 : 1);
// Tu jugada contra la mejor, en una mirada (z: 0, la más honda; 2, la de dos escalones antes). La mejor de Stockfish no resta nada
function mirada(a, b, uci, fin, z) {
  const x = a.en(z), B = fin === 'mate' ? 10000 : fin ? 0 : -b.en(z).cp, A = fin === 'mate' || x.pv[0] === uci ? B : Math.max(x.cp, B), cae = Math.max(0, M.probGanar(A) - M.probGanar(B));
  return { A, B, cae, tipo: regla(A, B, cae) };
}
// Lo que se afirma es lo que dicen las dos miradas. seguro: coinciden
function veredicto(a, b, uci, fin) {
  const l = [0, 2].map(z => mirada(a, b, uci, fin, z)), [x, y] = l, manda = escalon(y.tipo) < escalon(x.tipo) ? y.tipo : x.tipo;
  return { ...x, regla: manda, seguro: escalon(x.tipo) === escalon(y.tipo) || manda !== 'ok', tipo: manda === 'vida' ? (x.cae >= 15 ? 'b' : 'm') : manda === 'ok' ? 'ok' : 'i' };
}
async function partida(v, sub, { ap, pid, bando }) {
  try { await cargar(); } catch { return C.ir('#/medio-sin-red'); }
  if (!v.isConnected) return;
  const d0 = datos(), nivel = nivelDe(), aqui = location.hash, t0 = reparto(), suyas = sub === 'libre' ? t0.libre : ap ? grupoDe(t0, ap) : t0.aper;
  const P = POS.find(p => p.i === (pid || (dejada?.hash === aqui && dejada.id))) || siguiente(suyas, d0, nivel); dejada = null; if (!P) return C.ir('#/medio-sin-red');
  const estrena = !d0.pos[P.i], turnoW = P.f.split(' ')[1] === 'w', puerta = `#/medio-sin-red/${sub}`, dePuerta = ap ? `?a=${encodeURIComponent(ap)}&` : '?';
  let color = 'white', js = [], turnos = [], token = 0, fallos = 0, im = 0, v0 = null, buenOjo = null, fase = 'mirar', guardada = false, pendiente = null, repaso = null, mateado = false, visto = -1;
  let ojoA = null, ojoB = null, elegida = null, unica = false; const ojos = new Set();   // las dos miradas y tu jugada, marcada y sin mover
  const mirarla = (f, ...x) => { const s = M.sonda(f, ...x); ojos.add(s); s.listo.finally(() => ojos.delete(s)); return s; }, cortar = () => { for (const s of ojos) s.hasta(1); };
  const deMi = cpBlancas => (color === 'white' ? cpBlancas : -cpBlancas), num = cp => conSigno(deMi(cp)), yoSoy = () => (color === 'white' ? 'w' : 'b'), fen = () => (js.length ? js.at(-1).fen : P.f), base = +P.f.split(' ')[5] || 1;
  const probB = cp => { const p = M.probGanar(cp); return color === 'white' ? p : 100 - p; };   // cp, desde mi lado
  const etqEn = (f, san) => { const g = f.split(' '); return `${g[5]}${g[1] === 'b' ? '…' : '.'}${verSan(san)}`; }, antesDe = k => (k ? js[k - 1].fen : P.f), etq = k => etqEn(antesDe(k), js[k].san);
  v.innerHTML = `<div class="sr" data-zona="0">${cabecera(sub === 'apertura' ? '#/medio-sin-red/apertura' : '#/medio-sin-red', `${P.a ? P.a + ' · ' : ''}Stockfish ${NIVELES[nivel][1]}`, 'Medio juego sin red')}
    <div class="jg-tarjeta sr-juego" id="sr-juego">
      <div class="jg-izq"><div class="fin-lema cg-wrap md-lema" id="fin-lema"></div><div class="jg-tab-caja"><div id="sr-tab"></div></div><div class="md-tira" hidden><button type="button" data-tira="-1" aria-label="Tu decisión anterior">‹</button><div aria-live="polite"></div><button type="button" data-tira="1" aria-label="Tu decisión siguiente">›</button></div>${PASO}</div>
      <div class="jg-der"><div class="sr-fijo"></div><div class="sr-msg" id="sr-msg" aria-live="polite"></div><div class="md-planes md-dec" id="md-planes" role="group" aria-label="¿Qué buscas con eso?" hidden></div><div class="md-ver" id="md-ver" aria-live="polite" hidden></div><div class="sr-botones" id="sr-botones"></div><div id="sr-final"></div></div></div></div>`;
  const $ = s => v.querySelector(s), raiz = $('.sr'), juego = $('#sr-juego');
  const barra = barraVertical($('.jg-tab-caja'));
  // Con el tablero a un lado, el camino, ◀ ▶ y las tres mejores van en la columna, siempre a la vista
  const alaColumna = si => { if (si) $('.sr-fijo').append($('#fin-lema'), $('.md-tira'), $('.sr-paso')); else { $('.jg-izq').prepend($('#fin-lema')); $('.jg-izq').append($('.md-tira'), $('.sr-paso')); } };
  if (conColumna(juego)) { juego.classList.add('con-columna'); alaColumna(true); }
  const tab = crearTableroJuego($('#sr-tab'), { fen: P.f, orientacion: 'white', color, pedirPromocion: C.pedirPromocion, caja: juego, abajo: () => (fase === 'mirar' ? 132 : 196), abajoLateral: () => (fase === 'fin' ? 46 : 12),
    alAjustar: (_l, lat) => { if (juego.classList.toggle('con-columna', lat) !== !!$('.jg-der #fin-lema') || lat !== !!$('.jg-der .sr-paso')) alaColumna(lat); }, alMover: u => (repaso?.activo() ? repaso.jugar(u) : elegirJugada(u)) });
  C.limpieza(() => { token++; repaso?.cerrar(); cortar(); M.parar(); tab.cerrar(); if (!guardada && (pendiente || fallos)) apuntar(pendiente?.p ?? null); });
  comunes(v, si => { if (si) MU.empezar('calma'); }, AYUDA_JUG);
  const decir = (t, s = '', cls = '') => { const m = $('#sr-msg'); m.className = 'sr-msg ' + cls; m.innerHTML = `<b>${t}</b>${s ? `<small>${s}</small>` : ''}`; }, botones = h => { $('#sr-botones').innerHTML = h; };
  // El camino: diez casillas, la de cada jugada con su color, y tu peón (o la dama, si llegas) donde estás. Al acabar, se tocan
  const TONO = { ok: '', i: ' c1', m: ' cx', b: ' cx', d: ' cq', p: ' cq' }, tono = t => (t.gran ? ' cg' : t.salvada ? ' c2' : TONO[t.tipo]), yaPerdido = (x, a, uci) => x.A <= PERDIDO && a.en().pv[0] !== uci,
    queda = (x, a, uci) => (yaPerdido(x, a, uci) || (x.tipo === 'ok' && x.A <= PERDIENDO && x.A - x.B >= 50) ? 'p' : x.tipo);   // (6.43.0) perdiendo y empeorando, nunca es «buena»
  function pintarLema(que = 'pawn') {
    if (fase === 'mirar') { $('#fin-lema').innerHTML = `<span class="fin-txt md-frase"><b>${FRASE}</b></span>`; return; }
    const cae = que === 'cae', fin = fase === 'fin', hechas = turnos.length, n = Math.min(JUGADAS, Math.max(1, hechas + (fase === 'jugar' ? 1 : 0))), reserva = !fin && fallos < VIDAS - (cae ? 0 : 1);
    $('#fin-lema').innerHTML = `<div class="sr-camino${cae ? ' cae' : ''}" role="group" aria-label="Jugada ${n} de ${JUGADAS}. ${VIDAS - fallos === 1 ? 'Te queda una vida' : fallos ? 'Sin vidas' : 'Dos vidas'}">${reserva ? `<em class="sr-reserva" title="Tu otra vida">${pieza('pawn', color)}</em>` : ''}${Array.from({ length: JUGADAS }, (_, i) => `<span class="${i < hechas ? `h${tono(turnos[i])}` : ''}"${fin && i < hechas ? ` role="button" tabindex="0" data-cas="${i}" aria-label="Tu jugada ${i + 1}"` : ''}>${i + 1 === n ? pieza(cae ? 'pawn' : que, color) : i + 1 === JUGADAS ? '<b>♛</b>' : ''}</span>`).join('')}</div>`;
  }
  // --- 1. Mirar y elegir bando ---
  const lista30 = (l, t, s) => `<details class="sr-como md-lista"><summary>${t}<small>${s}</small></summary><ol>${l.map(p => `<li>${esc(p)}</li>`).join('')}</ol></details>`;
  function miraYElige() {
    fase = 'mirar'; pintarLema(); tab.poner({ fen: P.f });
    decir('Mira bien antes de elegir', `Mueven ${turnoW ? 'blancas' : 'negras'}. ¿Con quién te quedas?`);
    botones(`<button type="button" class="sr-btn md-b" data-bando="w">♔ Blancas</button><button type="button" class="sr-btn md-n" data-bando="b">♚ Negras</button>`);
    $('#sr-final').innerHTML = `${lista30(C.analisis30(), 'Análisis posicional en 30 segundos', 'De una clase del FM Alejandro Castellanos')}${lista30(C.rutina(), 'Rutina de pensamiento', 'Tus pasos antes de mover')}<p class="md-cambiar">Las dos listas son tuyas. <a href="#/rutina" data-md="rutina">Cámbialas en Inicio → Rutina</a></p>`;
    ojoA = mirarla(P.f, FONDO);
  }
  function elegir(b, revancha = false) {
    color = b === 'b' ? 'black' : 'white'; fase = 'jugar'; $('#sr-final').innerHTML = ''; tab.ponerBando(color); window.dispatchEvent(new Event('resize')); pintarLema(); botones('');
    repaso = crearRepaso({ v, tab, barra, caja: $('.sr-paso'), color, dos: true, marca: j => ({ b: '??', m: '?', i: '?!' }[j.tipo] || null), alVer });
    v0 = deMi(P.v); const igual = Math.abs(v0) <= IGUAL, bien = v0 > 0; if (estrena && !revancha && !igual) buenOjo = bien ? 1 : 0;
    decir(igual ? `${revancha ? 'Está' : 'Era difícil: está'} igualado, ${num(v0)}` : `${revancha ? 'Ahora' : bien ? 'Has elegido bien:' : 'Has elegido mal:'} vas ${estado(v0)}, ${num(v0)}`, esc(P.c), igual ? '' : bien ? 'bien' : 'ambar');
    if (revancha) $('#sr-msg').classList.remove('ambar', 'bien');
    if (turnoW === (color === 'white')) turno(); else { cortar(); ojoA = null; rival(++token, 2600); }
  }
  // --- 2. Tu turno: eliges la jugada, que se queda marcada, y dices qué buscas ---
  function turno() {
    ++token; fase = 'jugar'; elegida = null; ojoB = null; $('#md-planes').hidden = true; pintarLema(); if (ojoA?.fen !== fen()) ojoA = mirarla(fen(), FONDO); unica = reglas(fen()).moves().length === 1; dejarMover();
    if (turnos.length) { const m = $('#sr-msg'); m.querySelector('small')?.remove(); m.insertAdjacentHTML('beforeend', '<small>Te toca</small>'); }
    // (6.43.0) Si acabas de perder una vida y él no lo ha aprovechado, se dice; si no está claro, nada
    const u = turnos.at(-1), tk = token, o = ojoA; if (u?.vida && u.k === js.length - 2) o.listo.then(() => { if (tk === token && !elegida && fase === 'jugar' && o.d >= PRISA && seEscapa(u, o.en().cp)) { const m = $('#sr-msg small'); if (m) m.textContent = `Stockfish ${NIVELES[nivel][1]} no la ha visto. Te toca`; } });
  }
  // La ventaja vuelve, más o menos, adonde estaba antes de tu error
  const tope10 = x => Math.max(-1000, Math.min(1000, x)), seEscapa = (t, N) => { const A = tope10(t.A), B = tope10(t.B); N = tope10(N); return N >= A - Math.max(50, (A - B) * .25) && N - B >= 150; };
  const dejarMover = () => tab.poner({ fen: fen(), ultima: js.at(-1)?.uci, mio: true, elegida });
  function elegirJugada(uci) {
    if (fase !== 'jugar') return; const ant = ojoB; elegida = uci; ant?.hasta(1); ojoA.hasta(PRISA); ojoB = null;
    if (!reglas(tras(fen(), uci).fen).isGameOver()) ojoB = mirarla(tras(fen(), uci).fen, FONDO);
    if (unica) return responder(null);   // solo hay una jugada: no hay nada que decidir
    dejarMover(); const c = $('#md-planes');
    decir('¿Qué buscas con eso?', '', 'q');
    if (c.hidden) {
      c.innerHTML = `<p class="md-que">¿Qué buscas con eso?</p><div class="md-cats">${CATEGORIAS.map(([k, t]) => `<button type="button" data-cat="${k}" aria-expanded="false" aria-controls="md-lista">${dibujoCat(k)}<span>${t}</span></button>`).join('')}</div><div class="md-des" id="md-lista" hidden></div><button type="button" class="md-nose" data-plan="nose">No lo sé</button>`;
      c.classList.remove('abierta'); c.hidden = false; botones('');
    }
  }
  // --- 3. Has contestado: se mueve y se juzga. Solo la palabra ---
  async function responder(k) {
    if (fase !== 'jugar' || !elegida) return; fase = 'juzgar'; const tk = ++token, antes = fen(), uci = elegida, j = tras(antes, uci), a = ojoA; let b = ojoB; elegida = null; $('#md-planes').hidden = true;
    const previa = js.at(-1) || null, t = { k: js.length, dec: k, fen: antes, uci, unica, tipo: 'ok' }; js.push(j); tab.poner({ fen: j.fen, ultima: uci }); tab.sonar(j.san); decir('…', '', '');
    try {
      const c = reglas(j.fen); t.fin = c.isCheckmate() ? 'mate' : c.isDraw() || c.isStalemate() ? 'tablas' : null;
      await a.hasta(PRISA); if (b) await b.hasta(PRISA); if (tk !== token) return; if (!a.d || (b && !b.d)) throw new Error('sin análisis');
      let x = veredicto(a, b, uci, t.fin), A = a;
      if (!x.seguro || x.cae > 3.5) {   // antes de decir algo malo, se asegura
        if (a.d < SEGURO) A = await mirarla(antes, SEGURO).listo; if (b && b.d < SEGURO) b = await mirarla(j.fen, SEGURO).listo; if (tk !== token) return; x = veredicto(A, b, uci, t.fin);
      }
      if (x.regla === 'vida' && !yaPerdido(x, A, uci)) {   // y antes de quitar una vida, a fondo: una vez perdida, no vuelve
        const h = await mirarla(antes, HONDO, HONDO_MS).listo; if (h.d >= A.d) A = h; if (b) { const h2 = await mirarla(j.fen, HONDO, HONDO_MS).listo; if (h2.d >= b.d) b = h2; } if (tk !== token) return; x = veredicto(A, b, uci, t.fin);
      }
      Object.assign(t, { A: x.A, B: x.B, cae: x.cae, tipo: !x.seguro ? 'd' : queda(x, A, uci), a: A, b });
      const gordo = t.tipo === 'm' || t.tipo === 'b'; t.salvada = gordo && fallos >= VIDAS - 1 && aguanta(x.B); t.vida = gordo && !t.salvada;
      if (t.tipo === 'ok') t.gran = await jugadon(t, previa); if (tk !== token) return;
      turnos.push(t); Object.assign(j, { ev: x.B, cae: x.cae, tipo: t.tipo });
      if (gordo) return caer(t, tk, previa);
      pintarLema(); t.gran ? decir('¡Jugadón!', '', 'bien gran') : decir(PALABRA[t.tipo][0], '', PALABRA[t.tipo][1]); if (t.tipo === 'i') tab.formas([signoEn(uci.slice(2, 4), '?!')]);
      if (t.fin || turnos.length >= JUGADAS) { await pausa(900); if (tk === token) acabar(t.fin); return; }
      rival(tk, 900);
    } catch (e) { if (tk === token) { console.error(e); js.pop(); decir('Stockfish se ha parado', 'Prueba otra vez', 'rojo'); ojoA = null; turno(); } }
  }
  // ¡Jugadón!: la única buena, con mucha diferencia, y que no sea simplemente comerse algo que ya estaba ahí
  async function jugadon(t, previa) {
    const c = reglas(t.fen), m = c.moves({ verbose: true }).find(y => y.from + y.to + (y.promotion || '') === t.uci), V = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 99 };
    if (t.fin || t.B < -100 || t.a.en().pv[0] !== t.uci || c.moves().length <= 3 || !m || m.promotion || (m.captured && (V[m.captured] >= V[m.piece] || previa?.uci.slice(2, 4) === m.to))) return false;
    // Lo que se ve de un vistazo no es un jugadón: comerse algo que nadie defiende o quitar una pieza de donde se la comen
    const suyo = m.color === 'w' ? 'b' : 'w', le = c.attackers(m.from, suyo); if (m.captured && !c.isAttacked(m.to, suyo)) return false;
    if (le.length && (!c.isAttacked(m.from, m.color) || le.some(q => V[c.get(q).type] < V[m.piece]))) return false;
    const l = (await M.buscar({ fen: t.fen, depth: 15, multipv: 2 }).catch(() => ({ lineas: [] }))).lineas.filter(y => y.pv?.length); if (l.length < 2 || l[0].pv[0] !== t.uci) return false;
    const otra = M.cpDe(l[1]); return otra < 200 && M.probGanar(Math.min(t.A, M.cpDe(l[0]))) - M.probGanar(otra) >= GRAN;
  }
  const ultimaDe = k => { const u = js[k - 1]; return u ? { a: casillaI(u.uci), come: capturaDe(antesDe(k - 1), u) } : null; }, casillaI = u => u.charCodeAt(2) - 97 + (u.charCodeAt(3) - 49) * 8;
  const explicarla = (t, previa = js[t.k - 1]) => explicar({ antes: t.fen, previa: previa?.san.includes('x') ? antesDe(t.k - 1) : null, ultima: previa ? { ...previa, fen0: antesDe(t.k - 1), come: capturaDe(antesDe(t.k - 1), previa) } : null, mia: js[t.k], buena: t.a.en().pv[0], yo: yoSoy(), A: t.A, B: t.B, pvA: t.a.en().pv, pvB: t.b?.en().pv }).catch(e => { console.error(e); return null; });
  async function rival(tk, espera) {
    try {
      const [r] = await Promise.all([M.jugadaMotor(fen(), NIVELES[nivel][1], { ply: 99 }), pausa(espera)]); if (tk !== token) return;
      const y = tras(fen(), r.uci); js.push(y); tab.poner({ fen: y.fen, ultima: y.uci }); tab.sonar(y.san);
      const c = reglas(y.fen); if (c.isCheckmate()) { mateado = true; fallos = VIDAS; y.ev = -10000; return final(false); } if (c.isDraw() || c.isStalemate()) { y.ev = 0; return acabar('tablas'); }
      turno();
    } catch (e) { if (tk === token) { console.error(e); decir('Stockfish se ha parado', 'Sal y vuelve a entrar', 'rojo'); } }
  }
  // Un error gordo: el tablero juega solo lo que pasa, despacio, y con ◀ ▶ lo ves otra vez. Después sigues desde donde estabas
  let ultCaida = null;
  const enseña = x => (x.castigo.length <= 9 ? x.castigo : x.castigo.slice(0, corta(x.castigo, 5)));   // cinco jugadas suyas como mucho
  const queHaPasado = (t, x) => (t.B <= -9000 ? 'Hay mate contra ti' : x && x.castigo.length <= 9 && x.material ? x.material.replace(/ Y, además.*$/, '').replace(/\.$/, '') : t.A > 100 ? 'Se te va la ventaja' : t.A >= -100 ? 'Tu rival se queda mucho mejor' : 'Ahora vas mucho peor');
  async function caer(t, tk, previa) {
    if (t.vida) fallos++; const ultima = fallos >= VIDAS, u = js.at(-1).uci, vidas = t.salvada ? 'Aguantas: no pierdes la vida que te queda' : ultima ? 'Pierdes tu última vida' : 'Pierdes una vida. Te queda otra';
    tab.formas([signoEn(u.slice(2, 4), t.tipo === 'b' ? '??' : '?')]); pintarLema(t.vida ? 'cae' : 'pawn'); if (t.vida) MU.caer(); efecto('mal'); if (t.vida && navigator.vibrate) try { navigator.vibrate([60, 40, 120]); } catch { /* no hay */ }
    decir(PALABRA[t.tipo][0], vidas, 'caido'); botones('');
    const [x] = await Promise.all([explicarla(t, previa), pausa(1300)]); if (tk !== token) return; t.ex = x;
    ultCaida = { ult: t.k, castigo: x ? enseña(x) : [], antes: probB(t.A), despues: probB(t.B), frase: queHaPasado(t, x), vidas };
    const fin = t.fin || turnos.length >= JUGADAS;
    botones(ultima ? '<button type="button" class="sr-btn oro" data-md="resumen">Ver cómo ha ido</button>' : `<button type="button" class="sr-btn oro" data-md="${fin ? 'fin' : 'seguir'}">${fin ? 'Ver cómo acabas' : 'Seguir'}</button><button type="button" class="sr-btn" data-md="otravez">Verlo otra vez</button><button type="button" class="sr-btn" data-md="terminar">Terminar</button>`);
    repaso.cargar(js, ultCaida, { libre: false, fen0: P.f }); const entero = ultCaida.castigo.length ? await repaso.castigo() : true; if (tk !== token) return;
    decir(ultCaida.frase, vidas, 'caido'); if (ultima && entero) { await pausa(2200); if (tk === token) final(false); }
  }
  function seguir() { if (fase !== 'juzgar') return; ++token; repaso.cerrar(); barra.ver(false); tab.poner({ fen: fen(), ultima: js.at(-1).uci }); botones(''); pintarLema(); decir(fallos ? 'Te queda una vida' : 'Sigues', 'Sigues desde aquí'); rival(token, 700); }

  // --- 4. El final: Stockfish lo repasa todo a fondo. De ahí salen los colores, los números y las explicaciones; el premio, de cómo acabas ---
  const evs = () => js.filter(j => j.ev != null).map(j => j.ev), acaba = () => js.findLast(j => j.ev != null)?.ev ?? v0, peor = () => Math.min(v0, ...evs());
  const premioDe = () => premio({ vidas: turnos.filter(t => t.vida).length, v0, v1: acaba(), min: peor(), gran: turnos.some(t => t.gran), salvadas: turnos.filter(t => t.salvada).length });
  const acabar = (fin = null) => final(true, fin);
  async function repasar(tk) {
    const total = turnos.length * 2 + 1; let n = 0; const paso = () => { n++; const i = $('.md-barrita i'); if (i) i.style.setProperty('--x', `${Math.round(n / total * 100)}%`); };
    const hondo = async (f, ya) => { const s = ya?.d >= FONDO ? ya : await mirarla(f, FONDO, TOPE_MS).listo; paso(); return s; };
    for (const t of turnos) {
      t.a = await hondo(t.fen, t.a); if (tk !== token) return false; if (!t.fin) t.b = await hondo(js[t.k].fen, t.b); if (tk !== token) return false; if (!t.a.d || (t.b && !t.b.d)) continue;
      const x = veredicto(t.a, t.b, t.uci, t.fin); Object.assign(t, { A: x.A, B: x.B, cae: x.cae, tipo: t.vida || t.salvada ? t.tipo : yaPerdido(x, t.a, t.uci) ? 'p' : x.regla === 'vida' ? 'i' : queda(x, t.a, t.uci) });   // lo que ya se dijo de una vida no cambia: ni se quita ni se devuelve después
      if (t.tipo !== 'ok') t.gran = false; if ('imb'.includes(t.tipo)) { t.ex ??= await explicarla(t); if (tk !== token) return false; } else t.ex = null;
      Object.assign(js[t.k], { ev: t.B, cae: t.cae, tipo: t.tipo }); if (t.k) js[t.k - 1].ev = t.A;
      // ¿Hizo lo que dijiste?
      if (t.dec && t.dec !== 'nose') {
        const con = am => hechos(t.fen, t.uci, { mate: t.fin === 'mate', ultima: ultimaDe(t.k), pv: [t.uci, ...(t.b?.en().pv || [])], amenaza: am })[t.dec]; t.h = con(null);
        if (t.h.v === null && t.dec === 'amenaza' && !reglas(js[t.k].fen).inCheck() && !t.fin) { const g = js[t.k].fen.split(' '); g[1] = g[1] === 'w' ? 'b' : 'w'; g[3] = '-'; const z = await mirarla(g.join(' '), 14).listo; if (tk !== token) return false; if (z.d) t.h = con(z.en().cp - Math.max(t.A, t.B)); }
      }
      // «No lo sé» no quita vida, pero es una decisión fallida: cuenta en el porcentaje y en «Gran estratega» (Manuel: «si juegas bien por instinto, gran estratega no eres»)
      // (6.43.0) null: no se puede comprobar, y ni suma ni resta
      t.bien = !t.dec || t.dec === 'nose' ? false : t.h?.v == null ? null : t.tipo === 'ok' && t.h.v;
    }
    for (const t of turnos) if (t.vida) { const N = turnos.find(y => y.k === t.k + 2)?.A; t.noVista = N != null && seEscapa(t, N); }
    const u = js.at(-1); if (u.ev == null) { const s = await hondo(u.fen, null); if (tk !== token) return false; if (s.d) u.ev = s.en().cp * (u.fen.split(' ')[1] === yoSoy() ? 1 : -1); }
    return true;
  }
  function apuntar(p) {
    if (guardada) return Promise.resolve(null); guardada = true; const con = contadas(), bien = con.filter(t => t.bien).length, v1 = js.findLast(j => j.ev != null)?.ev ?? v0, tope = n => Math.max(-10000, Math.min(10000, Math.round(n))), repasada = turnos.length && turnos.every(t => t.bien !== undefined);
    im = turnos.filter(t => t.tipo === 'i').length;
    const z = { f: C.hoy(), i: P.i, n: nivel, c: yoSoy(), p, j: turnos.length, ...(repasada ? { dc: bien, dt: con.length } : {}), pr: precision(), im, ...(buenOjo == null ? {} : { o: buenOjo }), ...(repasada && con.length >= 6 && bien >= con.length * LAUREL / 10 ? { ge: 1 } : {}), ...(p && (v0 <= -50 && v1 >= -IGUAL || remonta(peor(), v1)) ? { rem: 1 } : {}), ...(peor() <= -200 ? { bj: 1 } : {}), v0, v1: tope(v1), ...(P.a ? { a: P.a } : {}) };
    return guardar(d => {
      d.partidas.push(z); const y = d.pos[P.i] || {}; d.pos[P.i] = { u: Date.now(), v: (y.v || 0) + 1, l: [...new Set([...(y.l || []), nivel])] };
      if (repasada) for (const t of con) { const [a, b] = d.decisiones[t.dec] || [0, 0]; d.decisiones[t.dec] = [a + (t.bien ? 1 : 0), b + 1]; }
    }).then(() => z, e => { console.error(e); return z; });
  }
  const contadas = () => turnos.filter(t => t.dec && t.tipo !== 'p' && t.bien !== null), marcaD = t => (t.tipo === 'p' || t.bien === null ? '' : t.bien ? '✓ ' : '✗ ');
  const precision = () => (turnos.length ? Math.round(turnos.reduce((s, t) => s + M.precisionJugada(t.cae || 0), 0) / turnos.length) : null);
  const estadoN = (cp, y = ', ', z = '') => (Math.abs(cp) >= 9000 ? estado(cp) : `${estado(cp)}${y}${num(cp)}${z}`);
  async function final(llega, fin = null, dejado = false) {   // llega: has jugado las 10, o ha acabado antes sin perder las dos vidas
    let p = llega ? premioDe() : null; const tk = ++token, enCaida = !llega && !dejado && !mateado && ultCaida; if (repaso.activo() && !enCaida) { repaso.cerrar(); tab.poner({ fen: fen(), ultima: js.at(-1)?.uci }); } fase = 'fin'; cortar(); $('#md-planes').hidden = true; botones(''); pintarLema(p ? 'queen' : dejado || llega ? 'pawn' : 'cae'); if (!dejado || fallos) pendiente = { p };
    if (turnos.length) { decir('Stockfish repasa tu partida', 'A fondo, jugada a jugada<span class="md-barrita"><i style="--x:0%"></i></span>'); let ok = false; try { ok = await repasar(tk); } catch (e) { console.error(e); ok = tk === token; } if (!ok || !v.isConnected) return; }
    if (llega) p = premioDe(); pendiente = { p }; raiz.dataset.fin = 1; pintarLema(p ? 'queen' : dejado || llega ? 'pawn' : 'cae');
    let z = null; if (dejado && !turnos.some(t => t.vida)) guardada = true; else z = await apuntar(p); if (!v.isConnected) return;
    raiz.dataset.zona = p === 'oro' ? 4 : 0; if (p) MU.coronar(p === 'oro'); const con = contadas(), bien = con.filter(t => t.bien).length, malas = turnos.filter(t => t.tipo === 'm' || t.tipo === 'b').length;
    const roto = turnos.filter(t => t.vida).at(-1), ultimo = js.findLast(j => j.ev != null)?.ev, sales = fin === 'mate' ? '¡Has dado mate!' : fin ? 'Acaba en tablas.' : ultimo == null ? '' : `Acabas ${estadoN(ultimo)}.`;
    if (p) { decir(nombreP(p), `${sales}${turnos.some(t => t.vida) ? ' Perdiste una vida por el camino.' : ''}`, `premio ${colorP(p)}`); $('#sr-msg').insertAdjacentHTML('afterbegin', esCopa(p) ? copa(p) : medalla(colorP(p))); }
    else if (mateado) decir(`Te han dado mate en la jugada ${turnos.length}`, 'Con ◀ ▶ ves por dónde vino', 'caido');
    else if (dejado) decir('Lo dejas aquí', sales); else if (llega) decir('Llegas al final, pero perdiendo', `${sales} Esta vez, sin premio.`); else decir(`Pierdes tu última vida en la jugada ${turnos.length}`, `${roto ? `${motivo(roto.A, roto.B)} De ${num(roto.A)} a ${num(roto.B)}.` : sales}`, 'caido');
    const dist = z ? [z.ge && [laurel(), 'Gran estratega', `${bien} decisiones de ${con.length}`], z.o && [ojoDe(1), 'Buen ojo', 'Elegiste el bando que iba mejor'], z.rem && [SUBE, 'Remontada', `De ${num(Math.min(v0, peor()))} a ${num(z.v1)}`]].filter(Boolean) : [];
    botones(`<button type="button" class="sr-btn oro sr-otra" data-md="otra">Otra posición</button><a class="sr-btn" href="${puerta}${dePuerta}p=${P.i}&b=${color === 'white' ? 'b' : 'w'}">Jugar con el otro bando</a><a class="sr-btn" href="#/medio-sin-red">Salir</a>`);
    let f = P.f; const m = P.m.split(' ').map(s => { const c = reglas(f), q = c.move(s), r = { t: (f.split(' ')[1] === 'w' ? `${f.split(' ')[5]}.` : ''), s: q.san, u: q.from + q.to + (q.promotion || '') }; f = c.fen(); return r; });
    const quien = (t, n) => `${t ? `<abbr>${t}</abbr> ` : ''}${esc(n)}`, cif = (x, t) => `<div><b>${x}</b><span>${t}</span></div>`;
    $('#sr-final').innerHTML = `${dist.length ? `<div class="md-gana">${dist.map(([d, t, s]) => `<div>${d}<span><b>${t}</b><small>${s}</small></span></div>`).join('')}</div>` : ''}
      ${turnos.length ? `<section class="sr-panel"><div class="sr-cifras md-cif">${cif(`${precision()} %`, 'precisión')}${cif(con.length ? `${bien}<i> de ${con.length}</i>` : '–', 'decisiones')}${cif(turnos.filter(t => t.tipo === 'i').length, turnos.filter(t => t.tipo === 'i').length === 1 ? 'imprecisión' : 'imprecisiones')}${cif(malas, malas === 1 ? 'error' : 'errores')}</div></section>
      <section class="sr-panel"><h2>Tus decisiones</h2><p>Empezaste ${estadoN(v0, ' (', ')')}${ultimo == null ? '' : ` y acabas ${estadoN(ultimo, ' (', ')')}`}.</p><ol class="sr-claves">${turnos.map(t => `<li><button type="button" data-ir="${t.k + 1}"><b>${esc(etq(t.k))}</b> <span class="${t.gran ? 'gran' : clase(t)}">${t.gran ? '¡jugadón!' : NOTA[t.tipo].toLowerCase()}${t.vida ? `, una vida${t.noVista ? '; no la vio' : ''}` : ''}</span><small>${t.dec ? `${marcaD(t)}${nombreDecision(t.dec)}` : 'Solo había una jugada'}</small></button></li>`).join('')}</ol><p class="nota-sr">Con ✓, la jugada era buena y hacía lo que dijiste. Sin marca, la app no lo puede saber, y no cuenta. Toca una para verla en el tablero.</p></section>` : ''}
      <section class="sr-panel fin-que"><h2>Cómo siguió la partida</h2><p>${quien(P.wt, P.w)} – ${quien(P.bt, P.b)} <small>${P.r.replace('1/2-1/2', '½-½')}</small><br><small>${esc(P.t)}${P.t.includes(P.y) ? '' : `, ${P.y}`}</small></p>
        <p class="sr-jugadas">${m.map((q, k) => `${!k && !q.t ? `${base}…` : q.t ? ` ${q.t}` : ''}<button type="button" data-sigue="${k}">${verSan(q.s)}</button>`).join('')}</p></section>`;
    maestro = m.map(q => q.u);
    // En «alVer» solo se sube el texto cuando tocas ◀ ▶ o una casilla: al llegar, manda el resultado
    const pr0 = probB(turnos[0]?.k === 0 ? turnos[0].A : v0); repaso.cargar(js, enCaida || null, { libre: true, fen0: P.f, pr0, en: enCaida ? js.length + enCaida.castigo.length : null });   // te quedas en la posición final: el tablero no salta
  }
  // --- Una jugada tuya, en tres líneas: lo que buscabas, tu jugada y lo mejor. El resto, plegado ---
  const NOTA = { ok: 'Buena', i: 'Imprecisión', m: 'Error', b: 'Error grave', d: 'Buena', p: 'Ya ibas perdiendo' }, clase = t => (t.tipo in TONO && 'imb'.includes(t.tipo) ? t.tipo : 'ok');
  function buscabas(t) {
    if (!t.dec) return 'Solo había una jugada.'; const ok = t.tipo === 'ok'; if (t.tipo === 'p') return `<b>${nombreDecision(t.dec)}.</b> ${t.h?.v === true ? `${May((t.h.di || DECISIONES[t.dec][1]) + (t.h.q ? `: ${t.h.q}` : ''))}.` : t.h?.v === false ? `${May(DECISIONES[t.dec][2])}.` : ''}`; if (t.dec === 'nose') return ok ? 'No lo sabías, y la jugada era buena.' : 'No lo sabías.';
    const [n, si, no] = DECISIONES[t.dec], h = t.h || { v: null }, q = h.q ? `: ${h.q}` : '', hizo = (h.di || si) + q;
    return `<b>${n}.</b> ${ok ? (h.v === true ? `Buena jugada, y ${hizo}.` : h.v === false ? `Buena jugada, pero ${no}${q}.` : 'Buena jugada.') : h.v === true ? `${May(hizo)}, pero había algo mejor.` : h.v === false ? `${May(no)}${q}, y había algo mejor.` : 'Pero había algo mejor.'}`;
  }
  function tuya(t) {
    if (t.tipo === 'p') return `<b>${esc(etq(t.k))}.</b> Ya ibas perdiendo${t.A - t.B >= 50 && t.A > -9000 ? `: de ${num(t.A)} a ${num(t.B)}` : ''}.`;
    const x = t.ex, luego = t.a.en().pv[2] === t.uci, que = t.tipo === 'ok' ? '' : x?.material ? ` ${x.material}` : '';
    return `<b class="${clase(t)}">${esc(etq(t.k))}, ${t.gran ? '¡jugadón!' : NOTA[t.tipo].toLowerCase() + '.'}</b> ${t.tipo === 'ok' ? (Math.abs(t.A - t.B) < 5 ? '' : `De ${num(t.A)} a ${num(t.B)}.`) : `De ${num(t.A)} a ${num(t.B)}.${que}${luego ? ' <b>Buena idea, pero antes iba otra.</b>' : ''}${t.noVista ? ` Stockfish ${NIVELES[nivel][1]} no la vio.` : ''}`}`;
  }
  const mejorDe = t => { const u = t.a.en().pv[0]; return u === t.uci ? 'La tuya.' : `<b>${esc(etqEn(t.fen, tras(t.fen, u).san))}</b>${t.ex?.buena.gana ? `: ganas ${t.ex.buena.gana}` : t.tipo === 'ok' ? (t.A - t.B < 30 ? ', muy parecida' : ', un poco mejor') : ''}.`; };
  const pasosHtml = (l, lado, en) => `<ol class="md-pasos">${l.map((p, i) => `<li class="${p.mio ? 'mio' : ''}${en && en.lado === lado && en.paso === i ? ' ya' : ''}"><b>${esc(p.n)}</b> ${p.t}</li>`).join('')}</ol>`;
  let abierto = false;
  function detalle(t, en = null, antesDeMover = false) {
    const x = t.ex, i = turnos.indexOf(t);
    return `${antesDeMover ? `<h3><small>Te tocaba mover. Jugaste ${esc(etq(t.k))}</small></h3>` : ''}<dl class="md-tres"><div><dt>Buscabas</dt><dd>${buscabas(t)}</dd></div><div><dt>Tu jugada</dt><dd>${tuya(t)}</dd></div><div><dt>Lo mejor</dt><dd>${mejorDe(t)}</dd></div></dl>
      ${x ? `<details class="md-mas"${abierto || en ? ' open' : ''}><summary>Verlo jugada a jugada</summary>${x.venia ? `<h4>Lo que él te hacía</h4>${pasosHtml([x.venia])}` : ''}${x.castigo.length ? `<h4>Después de tu jugada</h4>${pasosHtml(x.pasos, 'mal', en)}` : ''}${x.si ? `<p class="md-si">Y si recuperas:</p>${pasosHtml(x.si.pasos)}` : ''}
        <h4>Con la buena</h4>${pasosHtml(x.buena.pasos, 'bien', en)}${x.buena.si ? `<p class="md-si">Y si él recupera:</p>${pasosHtml(x.buena.si.pasos)}` : ''}
        <div class="md-verlo">${x.castigo.length ? `<button type="button" class="sr-btn" data-lado="mal" data-t="${i}">Ver qué pasa</button>` : ''}<button type="button" class="sr-btn" data-lado="bien" data-t="${i}">Ver la buena</button></div></details>` : ''}`;
  }
  // (6.43.0) Tu decisión de cada jugada, justo debajo del tablero, para pasarlas sin perderlo de vista
  let enTira = -1;
  function pintarTira(i) {
    const c = $('.md-tira'), con = turnos.length; c.hidden = !con; if (!con) return; enTira = i; const t = turnos[i], cat = t?.dec && CATEGORIAS.find(x => x[3].includes(t.dec));
    c.querySelector('div').innerHTML = t ? `<b>${marcaD(t)}${t.dec ? nombreDecision(t.dec) : 'Solo había una jugada'}</b><small>${i + 1} de ${con} · ${esc(etq(t.k))}${cat ? ` · ${cat[1]}` : ''}</small>` : '<b>Tus decisiones</b><small>Pásalas con ‹ › y mira el tablero</small>';
    c.querySelector('[data-tira="-1"]').disabled = i === 0; c.querySelector('[data-tira="1"]').disabled = i === con - 1;
  }
  const pasarTira = d => { const i = enTira < 0 ? (d > 0 ? 0 : turnos.length - 1) : enTira + d; if (turnos[i]) repaso.ir(turnos[i].k + 1); };
  function alVer(k, n) {
    if (fase !== 'fin') return; const c = $('#md-ver'); let t = null, h = '', cas = -1; abierto = c.querySelector('.md-mas')?.open ?? abierto;
    if (n.tx != null) { cas = n.tx; h = detalle(turnos[n.tx], { lado: n.lado, paso: n.paso }); }
    else if (k != null && (t = turnos.find(y => y.k === k - 1))) h = detalle(t); else if (k != null && (t = turnos.find(y => y.k === k))) h = detalle(t, null, true); else if (k == null) { if (visto === -1) { visto = -2; pintarTira(-1); } return; }
    if (t) cas = turnos.indexOf(t); if (cas >= 0 || visto === -1) pintarTira(visto === -1 ? -1 : cas); v.querySelectorAll('.sr-camino [data-cas]').forEach(s => s.classList.toggle('ya', +s.dataset.cas === cas));
    if (visto === -2 && c.compareDocumentPosition($('#sr-msg')) & 2) $('#sr-msg').before(c); if (visto === -1) visto = -2;   // al pasar jugadas, el texto sube junto al tablero
    c.hidden = !h; c.innerHTML = h;
    // En la columna, si has bajado, el texto de esa jugada vuelve a quedar justo debajo del camino
    if (h && visto === -2 && juego.classList.contains('con-columna')) { const b = $('.sr-fijo').getBoundingClientRect().bottom, r = c.getBoundingClientRect(); if (r.top < b - 4 || r.top > innerHeight - 160) window.scrollBy({ top: r.top - b - 8, behavior: 'smooth' }); }
  }
  const alTablero = () => { if (!juego.classList.contains('con-columna')) $('#fin-lema').scrollIntoView({ block: 'start', behavior: 'smooth' }); };
  function verLado(i, lado) { const t = turnos[i], x = t.ex; if (lado === 'mal') repaso.solo(repaso.colgar(t.k + 1, x.castigo, { tx: i, lado })); else repaso.solo(repaso.colgar(t.k, x.buena.jug, { tx: i, lado, verde: true })); alTablero(); }
  let maestro = [];
  const acciones = {
    rutina: () => { dejada = { hash: aqui, id: P.i }; }, seguir, fin: () => acabar(), resumen: () => final(false), otravez: async () => { const tk = ++token; await repaso.castigo(); if (tk === token && fase === 'juzgar') decir(ultCaida.frase, ultCaida.vidas, 'caido'); },
    terminar: () => { if (fase === 'fin') return; M.parar(); if (!turnos.length) return C.ir('#/medio-sin-red'); final(false, null, true); },
    otra: () => (pid ? C.ir(puerta + (ap ? dePuerta.slice(0, -1) : '')) : C.pintar()),
  };
  v.addEventListener('click', e => {
    const b = e.target.closest('[data-md],[data-bando],[data-plan],[data-sigue],[data-ir],[data-lado],[data-cas],[data-tira]')?.dataset; if (!b) return;
    if (b.tira) pasarTira(+b.tira); else if (b.bando) { if (fase === 'mirar') elegir(b.bando); } else if (b.plan) responder(b.plan); else if (b.lado) verLado(+b.t, b.lado); else if (b.cas) repaso.ir(turnos[+b.cas].k + 1); else if (b.ir) { repaso.ir(+b.ir); alTablero(); } else if (b.sigue) { repaso.rama(maestro.slice(0, +b.sigue + 1), []); alTablero(); } else acciones[b.md]?.();
  });
  // (6.43.0) Tocas una categoría y salen debajo sus siete palabras, con «No lo sé» en el hueco que queda. La página no se mueve
  function abrirCat(k) {
    const l = $('#md-lista'), c = $('#md-planes'); if (!l) return; const cat = CATEGORIAS.find(x => x[0] === k); c.classList.toggle('abierta', !!cat); c.classList.remove('baja'); l.hidden = !cat;
    c.querySelectorAll('[data-cat]').forEach(b => b.setAttribute('aria-expanded', b.dataset.cat === k)); if (!cat) return;
    l.innerHTML = [...cat[3], 'nose'].map(x => `<button type="button" data-plan="${x}">${nombreDecision(x)}</button>`).join('');
    const menu = document.querySelector('.barra'), suelo = menu?.offsetHeight ? Math.min(innerHeight, menu.getBoundingClientRect().top) : innerHeight;
    const cabe = () => suelo - l.getBoundingClientRect().top - 8; l.style.maxHeight = '';
    if (l.scrollHeight > cabe()) c.classList.add('baja');   // en pantallas bajas, las categorías se quedan en el nombre
    l.style.maxHeight = `${Math.max(130, cabe())}px`; l.scrollTop = 0;
  }
  v.addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (b) abrirCat(b.getAttribute('aria-expanded') === 'true' ? null : b.dataset.cat); });
  v.addEventListener('keydown', e => { if (e.key === 'Escape') abrirCat(null); });
  let giro = 0; const alGirar = () => { clearTimeout(giro); giro = setTimeout(() => { const b = v.querySelector('[data-cat][aria-expanded="true"]'); if (b) abrirCat(b.dataset.cat); }, 250); };
  addEventListener('resize', alGirar); C.limpieza(() => { clearTimeout(giro); removeEventListener('resize', alGirar); });
  MU.empezar('calma'); if (bando === 'w' || bando === 'b') { ojoA = mirarla(P.f, FONDO); elegir(bando, true); } else miraYElige();
}

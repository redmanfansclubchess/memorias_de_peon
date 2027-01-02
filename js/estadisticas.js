// =====================================================================
//  MdP · estadisticas.js — LAS ESTADÍSTICAS DE LOS TRES JUEGOS (6.44.0)
//  Las piezas comunes y las gráficas de Mi progreso → Juego. Los tres empiezan con «Palmarés» (vitrina, en sinred.js) y
//  cierran con «Tus puntos fuertes y flojos» (cierre). Aquí solo se dibuja: los datos los da cada juego.
//  · Medio juego: ¿Estás mejorando?, el viaje, las categorías que se abren y «¿Dónde se te tuerce la partida?»
//  · Finales: el álbum (una ficha por final y nivel, con su dibujo), «Tu colección» y «La revancha»
//  · montar(caja): lo que se toca. Cada gráfica se adapta al ancho de SU tarjeta (container queries), no al de la pantalla.
//  by Manuel Esteve
// =====================================================================
import { copa, medalla } from './sinred.js';
import { CATEGORIAS, SIN_PRUEBA, nombreDecision } from './planes.js';
import { escapar as esc } from './tablero.js';

const NIVEL = ['', 'Fácil', 'Medio', 'Difícil'], COLOR = ['', 'bronce', 'plata', 'oro', 'unica'];
const pct = (a, b) => (b ? Math.round(a / b * 100) + ' %' : '–'), media = l => (l.length ? Math.round(l.reduce((s, p) => s + p.pr, 0) / l.length) : null);
const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`, dia = f => new Date(f + 'T12:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }).replace('.', '');
const num = v => (Math.abs(v) >= 9000 ? 'mate' : `${v > 0 ? '+' : v < 0 ? '−' : ''}${(Math.abs(v) / 100).toFixed(1).replace('.', ',')}`);
const EQUIS = '<svg class="e-eq" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#b3352b"/><path d="M7.5 7.5l9 9M16.5 7.5l-9 9" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>';
const hueco = t => `<p class="e-vac">${t}</p>`;
export const tarj = (orden, t, h, sub = '', clase = '') => `<section class="tarjeta jue est ${clase}" style="--o:${orden}"><h2>${t}</h2>${sub ? `<p class="nota">${sub}</p>` : ''}<div class="e-cu">${h}</div></section>`;
export const cifras = (...l) => `<div class="sr-cifras">${l.map(([b, t]) => `<div><b>${b}</b><span>${t}</span></div>`).join('')}</div>`;

// ---------------------------------------------------------------------
//  «TUS PUNTOS FUERTES Y FLOJOS»: cómo se cierran los tres juegos. l: [{ w (nombre), a (bien), b (veces), dib, s }], con 5 veces o más
// ---------------------------------------------------------------------
export const MINIMO = 5;
const aro = x => `<div class="e-ar"><svg viewBox="0 0 78 78" aria-hidden="true"><circle class="f" cx="39" cy="39" r="33"/>${x.q ? `<circle class="v" cx="39" cy="39" r="33" transform="rotate(-90 39 39)" pathLength="100" stroke-dasharray="${x.q * 100} 100"/>` : ''}</svg>${x.dib ? `<span class="e-den">${x.dib}</span>` : `<b>${Math.round(x.q * 100)}%</b>`}</div>`;
const anillos = (l, mal) => `<ul class="e-ani${mal ? ' mal' : ''}">${l.map(x => `<li>${aro(x)}${esc(x.w)}<small>${x.a} de ${x.b}${x.s ? ` · ${x.s}` : ''}</small></li>`).join('')}</ul>`;
export function cierre(todos, nota, vacio, [si, no]) {
  const c = todos.filter(x => x.b >= MINIMO).map(x => ({ ...x, q: x.a / x.b })), bien = c.filter(x => x.q >= .6).sort((a, b) => b.q - a.q || b.b - a.b).slice(0, 3), mal = c.filter(x => x.q < .5).sort((a, b) => a.q - b.q || b.b - a.b).slice(0, 3), hay = bien.length || mal.length;
  return tarj(9, 'Tus puntos fuertes y flojos', hay ? `<div class="e-dosc"><div><h3>${si}</h3>${bien.length ? anillos(bien) : hueco('Aún no destaca ninguno.')}</div><div><h3>${no}</h3>${mal.length ? anillos(mal, true) : hueco('Nada por debajo de la mitad. Muy bien.')}</div></div>` : hueco(vacio), hay ? nota : '', 'ancha');
}

// ---------------------------------------------------------------------
//  APERTURA: el resumen, una barra por partida. l: [{ j, c, p (premio), t (lo que dice al pasar por encima) }]
// ---------------------------------------------------------------------
const claseP = p => (p ? String(p).replace('m-', 'me ') : 'na'), dibujoP = p => (!p ? '<i class="e-cua na"></i>' : p.startsWith('m-') ? medalla(p.slice(2)) : copa(p)), nombreP = p => (p.startsWith('m-') ? `medalla ${p.slice(2)}` : `copa ${p}`);
export const barras = (l, tope) => `<div class="e-rsm" role="img" aria-label="Hasta qué jugada llegaste en tus últimas ${l.length} partidas">${l.map(x => `<span title="${esc(x.t)}"><b>${x.j}</b><i class="${claseP(x.p)}" style="--h:${Math.max(.1, x.j / tope)}"></i>${P(x.c === 'w' ? 'K' : 'k')}</span>`).join('')}</div>
  <p class="e-ley">${['oro', 'plata', 'bronce', 'm-oro', 'm-plata', 'm-bronce', null].filter(p => l.some(x => (x.p || null) === p)).map(p => `<span>${dibujoP(p)}${p ? nombreP(p) : 'no llegaste'}</span>`).join('')}</p>`;

// ---------------------------------------------------------------------
//  MEDIO JUEGO. ps: las partidas guardadas (ajustes.medio.partidas), de la más antigua a la última
// ---------------------------------------------------------------------
const SF = { 1: 1000, 2: 1500, 3: 2000 }, ULT = 15;
const conPr = ps => ps.filter(p => p.pr != null).slice(-ULT), conViaje = ps => ps.filter(p => p.v0 != null && p.v1 != null).slice(-ULT);
const X = { pr: (i, n) => 34 + 406 * (n < 2 ? .5 : i / (n - 1)), vi: (i, n) => 40 + 410 * (i + .5) / n };
const ficha = p => `${p.p ? dibujoP(p.p) : EQUIS}<span><b>${dia(p.f)}</b> · Stockfish ${SF[p.n]} · ${p.c === 'w' ? 'blancas' : 'negras'}`;
const LEE = {
  pr: p => `<b>${p.pr} %</b> de precisión${p.dt ? ` · ${p.dc} de ${p.dt} decisiones` : ''}`,
  vi: p => `De <b>${num(p.v0)}</b> a <b>${num(p.v1)}</b> · ${p.p ? nombreP(p.p) : p.j < 10 ? `sin premio, en la jugada ${p.j}` : 'sin premio'}`,
};
export function mejorando(ps) {
  const l = conPr(ps), todas = ps.filter(p => p.pr != null), n = todas.length; if (!n) return hueco('Con la primera partida empieza tu gráfica.');
  const W = 460, H = 200, suelo = Math.min(40, Math.floor(Math.min(...l.map(p => p.pr)) / 10) * 10), x = i => X.pr(i, l.length), y = v => 12 + (100 - v) / (100 - suelo) * (H - 44), m = media(l);
  const antes = n >= 20 ? media(todas.slice(-20, -10)) : null, hoy = media(todas.slice(-10)), dif = antes == null ? null : hoy - antes, sube = dif >= 3, baja = dif <= -3;
  return `<p class="e-leer" data-lee="pr" aria-live="polite"></p><svg class="e-gr" data-graf="pr" viewBox="0 0 ${W} ${H}" role="img" aria-label="Precisión de tus últimas ${l.length} partidas; de media, ${m} %"><rect class="sel" y="4" height="${H - 30}" width="24" rx="6"/>${[50, 75, 100].map(v => `<path class="ej" d="M30 ${y(v)}H${W - 6}"/><text x="25" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}<path class="med" d="M30 ${y(m)}H${W - 6}"/>
    ${l.length > 1 ? `<path class="area" d="M${x(0)} ${y(suelo)}${l.map((p, i) => `L${x(i)} ${y(p.pr)}`).join('')}L${x(l.length - 1)} ${y(suelo)}z"/><path class="li" d="${l.map((p, i) => `${i ? 'L' : 'M'}${x(i)} ${y(p.pr)}`).join('')}"/>` : ''}${l.map((p, i) => `<circle class="pto" cx="${x(i)}" cy="${y(p.pr)}" r="5"/>`).join('')}<text x="${l.length > 1 ? x(0) : W / 2}" y="${H - 4}" text-anchor="${l.length > 1 ? 'start' : 'middle'}">${dia(l[0].f)}</text>${l.length > 1 ? `<text x="${W - 6}" y="${H - 4}" text-anchor="end">${dia(l.at(-1).f)}</text>` : ''}</svg>
    <p class="e-ver">${dif == null ? `<span>Con 20 partidas te diré si mejoras. Llevas ${n}.</span>` : `<b class="${sube ? 'si' : baja ? 'no' : ''}">${sube ? `▲ +${dif}` : baja ? `▼ −${-dif}` : '＝'}</b><span>${sube ? 'puntos más de precisión' : baja ? 'puntos menos de precisión' : 'Más o menos igual'} en tus 10 últimas que en las 10 de antes (${hoy}\u00a0% y ${antes}\u00a0%).</span>`}</p>`;
}
// De la ventaja con la que empiezas a la que acabas, siempre desde tu lado
export function viaje(ps) {
  const l = conViaje(ps); if (!l.length) return hueco('Con la primera partida, aquí verás tu primera flecha.');
  const W = 460, H = 210, T = 500, y = v => 10 + (T - Math.max(-T, Math.min(T, v))) / (2 * T) * (H - 20);
  return `<p class="e-leer" data-lee="vi" aria-live="polite"></p><svg class="e-gr" data-graf="vi" viewBox="0 0 ${W} ${H}" role="img" aria-label="Cómo empezaste y cómo acabaste tus últimas ${l.length} partidas"><rect class="sel" y="4" height="${H - 8}" width="24" rx="6"/>${[[T, '+5'], [0, '0'], [-T, '−5']].map(([v, t]) => `<path class="ej${v ? '' : ' cero'}" d="M36 ${y(v)}H${W - 4}"/><text x="30" y="${y(v) + 4}" text-anchor="end">${t}</text>`).join('')}
    ${l.map((p, i) => { const a = y(p.v0), b = y(p.v1), d = p.v1 - p.v0, c = Math.abs(d) < 50 ? 'igual' : d > 0 ? 'sube' : 'baja', g = Math.min(8, Math.abs(b - a)), z = b < a ? g : -g, x = X.vi(i, l.length); return `<g class="${c}">${c === 'igual' ? `<circle class="pn" cx="${x}" cy="${b}" r="5.5"/>` : `<path class="fl" d="M${x} ${a}V${b + z * .75}"/><path class="pn" d="M${x} ${b - z * .25}l-7 ${z * 1.4}h14z"/>`}</g>`; }).join('')}</svg>
    <p class="e-ley"><span class="sube"><em>▲</em>acabas mejor</span><span class="baja"><em>▼</em>acabas peor</span><span class="igual"><em>●</em>más o menos igual</span></p>`;
}
// Las cinco categorías: cada una se abre y enseña sus palabras. Las que la app no puede comprobar se nombran aparte
export function categorias(dec, dibujo) {
  const de = w => dec[w] || [0, 0], barra = (a, b, c = '') => `<span class="e-ba ${c}"><i style="width:${b ? a / b * 100 : 0}%"></i></span>`, nu = (a, b) => `<span class="e-nu">${b ? `${a} <small>de ${b}</small>` : '–'}</span>`;
  return `${CATEGORIAS.map(([k, t, , l]) => {
    const v = l.filter(w => !SIN_PRUEBA.has(w)), a = v.reduce((s, w) => s + de(w)[0], 0), b = v.reduce((s, w) => s + de(w)[1], 0), us = v.filter(w => de(w)[1]).sort((x, y) => de(y)[1] - de(x)[1]), no = v.filter(w => !de(w)[1]), sp = l.filter(w => SIN_PRUEBA.has(w)), lista = x => x.map(nombreDecision).join(', ');
    return `<div class="e-cat"><button type="button" data-abre aria-expanded="false">${dibujo(k)}<span>${t}</span>${barra(a, b)}${nu(a, b)}<svg class="fle" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 6l5 5 5-5"/></svg></button><div class="e-pal" hidden>${us.length ? `<ul>${us.map(w => { const [p, q] = de(w); return `<li><span>${nombreDecision(w)}</span>${barra(p, q, q < MINIMO ? 'pocas' : p / q < .5 ? 'mal' : '')}${nu(p, q)}</li>`; }).join('')}</ul>` : ''}${us.some(w => de(w)[1] < MINIMO) ? `<p>En pálido, las usadas menos de ${MINIMO} veces: aún es pronto.</p>` : ''}${no.length ? `<p>Sin usar: ${lista(no)}.</p>` : ''}${sp.length ? `<p>No ${sp.length === 1 ? 'cuenta' : 'cuentan'}, porque la app no lo puede comprobar: ${lista(sp)}.</p>` : ''}</div></div>`;
  }).join('')}<div class="e-nose"><span>«No lo sé»<small>Cuenta como fallo</small></span><b>${pl(de('nose')[1], 'vez', 'veces')}</b></div>`;
}
// «¿Dónde se te tuerce la partida?»: p.q, la calidad de cada jugada tuya (b buena · i imprecisión · m error · - no cuenta). Desde la 6.44.0
const porJugada = ps => Array.from({ length: 10 }, (_, k) => { const l = ps.map(p => p.q?.[k]).filter(c => c && c !== '-'), c = z => l.filter(x => x === z).length, n = l.length, i = c('i'), m = c('m'); return { k, n, b: c('b'), i, m, f: n ? (i + m) / n : 0 }; });
const peorJugada = J => [...J].sort((a, b) => b.f - a.f || b.m - a.m)[0];
export function torcida(todas) {
  const ps = todas.filter(p => p.q), n = ps.length, J = porJugada(ps), alto = peorJugada(J), tot = J.reduce((s, x) => s + x.n, 0), med = tot ? J.reduce((s, x) => s + x.i + x.m, 0) / tot : 0, M = Math.max(.3, alto.f), pico = n >= 10 && alto.i + alto.m >= 4 && alto.f >= med * 1.5 ? alto : null;
  const dice = !n ? '<span>Empieza a contar con la próxima partida que juegues.</span>' : n < 10 ? `<span>Con 10 partidas te diré cuál es tu jugada más difícil. Llevas ${n}.</span>` : pico ? `<b>La ${pico.k + 1}</b><span>es tu jugada más difícil: ahí fallas ${Math.max(1, Math.round(pico.f * 10))} de cada 10 veces. Párate un poco más.</span>` : '<span>Fallas más o menos igual en todas: no hay una jugada que se te atragante.</span>';
  return `<p class="e-leer" data-lee="tu" aria-live="polite"></p><div class="e-tu">${J.map(x => `<button type="button" data-jug="${x.k}" aria-pressed="false" aria-label="Jugada ${x.k + 1}: ${pl(x.b, 'buena', 'buenas')}, ${pl(x.i, 'imprecisión', 'imprecisiones')}, ${pl(x.m, 'error', 'errores')}"><span class="to">${x === pico ? `<em>${Math.round(x.f * 100)} %</em>` : x.k === 9 ? P('Q') : x.k ? '' : P('P')}<i class="im" style="height:${x.n ? x.i / x.n / M * 100 : 0}px"></i><i class="er" style="height:${x.n ? x.m / x.n / M * 100 : 0}px"></i></span><span class="ca">${x.k + 1}</span></button>`).join('')}</div>
    <p class="e-ley"><span><i class="e-cua im"></i>imprecisión</span><span><i class="e-cua er"></i>error</span>${n ? `<span>${ps.filter(p => p.j >= 10).length} de ${pl(n, 'partida llega', 'partidas llegan')} a la 10</span>` : ''}</p><p class="e-ver">${dice}</p>`;
}

// ---------------------------------------------------------------------
//  LOS DIBUJOS DE LOS FINALES: uno por tema, sin repetir, con las piezas de Lichess (cburnett) y unos pocos símbolos
// ---------------------------------------------------------------------
const PZ = {
  K: '<g fill="none" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5 11.63V6M20 8h5" stroke-linejoin="miter"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill="#fff" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" fill="#fff"/><path d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0"/></g>',
  Q: '<g fill="#fff" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0zm16.5-4.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM41 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM16 8.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM33 9a2 2 0 1 1-4 0 2 2 0 1 1 4 0z"/><path d="M9 26c8.5-1.5 21-1.5 27 0l2-12-7 11V11l-5.5 13.5-3-15-3 15-5.5-14V25L7 14l2 12z" stroke-linecap="butt"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" stroke-linecap="butt"/><path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none"/></g>',
  R: '<g fill="#fff" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 39h27v-3H9v3zm3-3v-4h21v4H12zm-1-22V9h4v2h5V9h5v2h5V9h4v5" stroke-linecap="butt"/><path d="M34 14l-3 3H14l-3-3"/><path d="M31 17v12.5H14V17" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M31 29.5l1.5 2.5h-20l1.5-2.5"/><path d="M11 14h23" fill="none" stroke-linejoin="miter"/></g>',
  B: '<g fill="none" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><g fill="#fff" stroke-linecap="butt"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><path d="M25 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z"/></g><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" stroke-linejoin="miter"/></g>',
  N: '<g fill="none" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" fill="#fff"/><path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" fill="#fff"/><path d="M9.5 25.5a.5.5 0 1 1-1 0 .5.5 0 1 1 1 0zm5.433-9.75a.5 1.5 30 1 1-.866-.5.5 1.5 30 1 1 .866.5z" fill="#000"/></g>',
  P: '<path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="#fff" stroke="#000" stroke-width="1.5" stroke-linecap="round"/>',
  k: '<g fill="none" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5 11.63V6" stroke-linejoin="miter"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill="#000" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" fill="#000"/><path d="M20 8h5" stroke-linejoin="miter"/><path d="M32 29.5s8.5-4 6.03-9.65C34.15 14 25 18 22.5 24.5l.01 2.1-.01-2.1C20 18 9.906 14 6.997 19.85c-2.497 5.65 4.853 9 4.853 9" stroke="#ececec"/><path d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0" stroke="#ececec"/></g>',
  p: '<path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" stroke="#000" stroke-width="1.5" stroke-linecap="round"/>',
};
const svg = d => `<svg viewBox="0 0 45 45" aria-hidden="true">${d}</svg>`;
const P = k => svg(PZ[k]);
const ALF = PZ.B, SIM = {mur:"<g fill=\"#c9895b\" stroke=\"#5b2c10\" stroke-width=\"2\"><path d=\"M4 10h17v8H4zM21 10h20v8H21zM4 18h9v8H4zM13 18h19v8H13zM32 18h9v8h-9zM4 26h17v9H4zM21 26h20v9H21z\"/></g>",pro:"<circle cx=\"22.500\" cy=\"22.500\" r=\"16\" fill=\"#fff8\" stroke=\"#a3291f\" stroke-width=\"4.500\"/><path d=\"M11.500 11.500l22 22\" stroke=\"#a3291f\" stroke-width=\"4.500\"/>",cam:"<path d=\"M7 16h29M29 8l8 8-8 8M38 31H9M16 23l-8 8 8 8\" stroke=\"#7a3b12\" stroke-width=\"3.500\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\"/>",cur:"<path d=\"M7 36C7 18 18 11 35 13M27 5l9 8-8 9\" stroke=\"#7a3b12\" stroke-width=\"3.500\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\"/>",lad:"<path d=\"M5 38V29h11V20h11V11h12\" stroke=\"#7a3b12\" stroke-width=\"3.500\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\"/>",mas:"<path d=\"M6 14h16M14 6v16M25 33h15\" stroke=\"#7a3b12\" stroke-width=\"3.500\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\"/>",uno:"<text x=\"22.500\" y=\"31\" text-anchor=\"middle\" font-family=\"Georgia,serif\" font-weight=\"700\" font-size=\"23\" fill=\"#4a230a\">1-0</text>",bcl:"<rect x=\"2\" y=\"2\" width=\"41\" height=\"41\" rx=\"4\" fill=\"#f4e2c4\" stroke=\"#7a3b12\"/>"+ALF,bos:"<rect x=\"2\" y=\"2\" width=\"41\" height=\"41\" rx=\"4\" fill=\"#a87650\" stroke=\"#5b2c10\"/>"+ALF,tri:'<path d="M22.500 6L39 37H6z" fill="none" stroke="#7a3b12" stroke-width="3" stroke-linejoin="round" stroke-dasharray="5 4"/>',cua:'<path d="M6 7h33v32H6z" fill="#fff6" stroke="#7a3b12" stroke-width="3" stroke-dasharray="5 4"/>',esc:'<path d="M22.500 3c6 4 11 5 17 5 0 15-4 27-17 34C9.500 35 5.500 23 5.500 8c6 0 11-1 17-5z" fill="#fff8" stroke="#35513a" stroke-width="2.500"/>',fle:'<path d="M6 30h28M26 21l9 9-9 9" fill="none" stroke="#7a3b12" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',ray:'<path d="M5 40L40 5M30 5h10v10" fill="none" stroke="#a3291f" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/>',rep:'<path d="M37 17A16 16 0 1 0 38 28M38 7v11H27" fill="none" stroke="#7a3b12" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/>',pas:'<path d="M14 9v27M31 9v27" stroke="#7a3b12" stroke-width="6" stroke-linecap="round"/>'};
const DIB = {'Ahogado':'k,esc','Alfil bueno y alfil malo':'B,mas','Alfil equivocado y peón de torre':'B,P','Alfiles de distinto color':'bcl,bos','Ataque doble':'N,ray','Casillas clave':'K,P','Centralización':'K,cua','Clavada':'B,ray','Convertir la ventaja material':'uno','Dama contra peón en séptima':'Q,p','Dama contra torre':'Q,R','Defensa tenaz':'K,esc','Desviación':'R,cur','Eliminar el contrajuego':'R,p','Enfilada':'R,ray','Fortaleza':'mur','Jaque doble':'N,k','Jaque perpetuo':'Q,rep','Mate con alfil y caballo':'B,N','Mate con dama':'Q','Mate con dos alfiles':'B,B','Mate con dos torres':'R,R','Mate con torre':'R','Mate de Anastasia':'R,N','Mate de la escalera':'R,lad','Mayoría de peones':'P,P,p','No te apresures':'pas','Oposición':'K,k','Peones pasados unidos':'P,P','Peón aislado':'P','Peón pasado alejado':'P,fle','Peón pasado protegido':'P,esc','Peón retrasado':'p','Pieza colgada':'N','Posición de Lucena':'R,P','Posición de Philidor':'R,esc','Principio de las dos debilidades':'p,p','Profilaxis':'pro','Regla del cuadrado':'P,cua','Rey activo':'K,fle','Ruptura para coronar':'P,ray','Sacrificio de calidad':'R,cam','Todo peón propio es un obstáculo':'P,mur','Torre activa':'R,fle','Transformar la ventaja':'cam','Triangulación':'K,tri'};
const QUE = {
  'Ahogado': 'El rey no está en jaque y no hay jugada legal: tablas.',
  'Alfil bueno y alfil malo': 'El bueno tiene libres las casillas de su color; al malo lo tapan sus propios peones.',
  'Alfil equivocado y peón de torre': 'El alfil no controla la casilla de coronación: si el rey rival llega al rincón, tablas.',
  'Alfiles de distinto color': 'Uno va por claras y otro por oscuras. Suele ayudar a hacer tablas.',
  'Ataque doble': 'Una jugada que ataca dos cosas a la vez.',
  'Casillas clave': 'Si tu rey llega a una de ellas, el peón corona.',
  'Centralización': 'Llevar las piezas, sobre todo el rey, al centro.',
  'Clavada': 'Una pieza no puede moverse, o no debe, porque detrás hay otra más valiosa.',
  'Convertir la ventaja material': 'Tienes material de más: se trata de ganar la partida.',
  'Dama contra peón en séptima': 'Frenar con la dama un peón a punto de coronar.',
  'Dama contra torre': 'Ganar con la dama contra la torre.',
  'Defensa tenaz': 'Estás peor: pon todas las trabas posibles.',
  'Desviación': 'Obligar a una pieza a dejar lo que defendía.',
  'Eliminar el contrajuego': 'Antes de ganar, quítale al rival lo único que tiene.',
  'Enfilada': 'Atacas una pieza valiosa y, al apartarse, cae la de detrás.',
  'Fortaleza': 'Una posición cerrada en la que el rival no puede entrar: tablas.',
  'Jaque doble': 'Dos piezas dan jaque a la vez: el rey tiene que moverse.',
  'Jaque perpetuo': 'Jaques sin fin: tablas.',
  'Mate con alfil y caballo': 'Llevar al rey a un rincón del color del alfil.',
  'Mate con dama': 'Dama y rey contra rey solo.',
  'Mate con dos alfiles': 'Los dos alfiles llevan al rey a un rincón.',
  'Mate con dos torres': 'Dos torres contra el rey solo.',
  'Mate con torre': 'Torre y rey contra rey solo.',
  'Mate de Anastasia': 'El caballo quita las salidas y la torre da mate en la banda.',
  'Mate de la escalera': 'Las piezas van cerrando fila tras fila hasta el borde.',
  'Mayoría de peones': 'Más peones que el rival en un lado: de ahí sale un pasado.',
  'No te apresures': 'Si el rival no puede hacer nada, mejora todo antes de actuar.',
  'Oposición': 'Los reyes, frente a frente: el que tiene que mover cede el paso.',
  'Peones pasados unidos': 'Dos peones pasados, uno al lado del otro: avanzan apoyándose.',
  'Peón aislado': 'No tiene peones propios en las columnas de al lado.',
  'Peón pasado alejado': 'Está lejos de los demás y se lleva al rey rival.',
  'Peón pasado protegido': 'Es pasado y lo defiende otro peón.',
  'Peón retrasado': 'Se quedó atrás y ningún peón puede defenderlo.',
  'Pieza colgada': 'Una pieza sin defensa: se puede capturar.',
  'Posición de Lucena': 'Torre y peón en séptima: se gana haciendo el puente.',
  'Posición de Philidor': 'La torre, en la sexta fila (la tercera de quien defiende), frena al rey: tablas.',
  'Principio de las dos debilidades': 'Con una debilidad se defiende; con dos, no llega a todo.',
  'Profilaxis': 'Evitar lo que quiere hacer el rival antes de que lo haga.',
  'Regla del cuadrado': 'Si el rey entra en el cuadrado del peón, lo alcanza.',
  'Rey activo': 'En el final, el rey es una pieza más: a jugar.',
  'Ruptura para coronar': 'Entregar un peón para que otro pase.',
  'Sacrificio de calidad': 'Dar la torre por un alfil o un caballo.',
  'Todo peón propio es un obstáculo': 'A veces tu propio peón es el que estorba.',
  'Torre activa': 'Mejor una torre que ataca que una que solo defiende.',
  'Transformar la ventaja': 'Cambiar una ventaja por otra más fácil de ganar.',
  'Triangulación': 'El rey da un rodeo para pasarle el turno al rival.',
};
export const dibujo = t => { const l = (DIB[t] || 'K').split(','); return `<span class="e-dib n${l.length}" aria-hidden="true">${l.map(k => svg(PZ[k] || SIM[k])).join('')}</span>`; };

// ---------------------------------------------------------------------
//  FINALES. l: [{ id, c (tema), n (nivel), o, v (veces), g (conseguidas), r }]. r, lo mejor: 0 se resiste · 1–3 medalla de bronce,
//  plata y oro · 4 medalla única · 11–13 copa · 14 copa única. total(tema, nivel): cuántas posiciones hay
// ---------------------------------------------------------------------
const dibR = r => (!r ? EQUIS : r > 10 ? copa(COLOR[r - 10]) : medalla(COLOR[r])), nomR = r => (!r ? 'Se resiste' : `${r > 10 ? 'Copa' : 'Medalla'} ${COLOR[r % 10].replace('unica', 'única')}`);
const valR = r => (r === 14 ? 13.5 : r === 4 ? 3.5 : r), mejorR = l => l.reduce((m, x) => (valR(x.r) > valR(m) ? x.r : m), 0), hechas = l => l.filter(x => x.r).length;
const enlace = x => `#/final-sin-red/${x.n}?p=${x.id}`;
let F = null, nivel = 0, deja = null;   // F: los finales que se ven · nivel: el que miras · deja: la ficha abierta al irte a jugar, para encontrarla igual al volver
const totalN = n => F.temas.reduce((s, t) => s + F.total(t, n), 0);
function interior() {
  const a = F.l.filter(x => x.n === nivel), g = new Map(); for (const x of a) { if (!g.has(x.c)) g.set(x.c, []); g.get(x.c).push(x); }
  const fs = [...g].map(([c, p]) => ({ c, r: mejorR(p), h: hechas(p), t: F.total(c, nivel) })).sort((x, y) => valR(y.r) - valR(x.r) || y.h - x.h || x.c.localeCompare(y.c));
  return `<div class="e-seg" role="group" aria-label="Nivel">${[1, 2, 3].map(n => { const z = F.l.filter(x => x.n === n); return `<button type="button" data-niv="${n}" aria-pressed="${n === nivel}">${NIVEL[n]}<small>${z.length ? `${hechas(z)} de ${totalN(n)}` : 'sin jugar'}</small></button>`; }).join('')}</div>
    ${fs.length ? `<div class="e-alb">${fs.map((x, i) => `<button type="button" class="e-fic ${x.r ? COLOR[x.r % 10] : 'no'}${x.r && x.r < 10 ? ' me' : ''}" style="--de:${(i % 7) * .7}s" data-tema="${esc(x.c)}" aria-expanded="false" aria-label="${esc(x.c)}: ${nomR(x.r).toLowerCase()}, ${x.h} de ${x.t}">${dibujo(x.c)}<span class="pie">${dibR(x.r)}${x.h}/${x.t}</span></button>`).join('')}</div>
      <p class="e-ley dos"><span>${copa('oro')}copa: sin perder vidas</span><span>${medalla('oro')}medalla: con una vida menos</span><span>${copa('unica')}lila: premio único</span><span>${EQUIS}se resiste</span></p>` : hueco(`Aún no has jugado ningún final de nivel ${NIVEL[nivel].toLowerCase()}. Aquí irán saliendo tus fichas.`)}`;
}
export function album(l, temas, total) {
  F = { l, temas, total }; if (deja) nivel = deja.n; else if (!nivel || !l.some(x => x.n === nivel)) nivel = [1, 2, 3].find(n => l.some(x => x.n === n)) || 1;
  return tarj(5, 'Tu álbum de finales<button type="button" class="e-ay" data-guia aria-label="Qué es cada dibujo">?</button>', `<div data-album>${interior()}</div>`, 'Una ficha por cada final que has jugado. Tócala para ver qué es y cómo te fue.', 'ancha');
}
// La ficha que tocas se abre justo debajo de su fila
function panel(caja, b, suave = true) {
  const A = caja.querySelector('.e-alb'), ya = b.getAttribute('aria-expanded') === 'true', fs = [...A.querySelectorAll('.e-fic')]; A.querySelector('.e-pan')?.remove(); fs.forEach(x => x.setAttribute('aria-expanded', 'false')); if (ya) return;
  b.setAttribute('aria-expanded', 'true'); const c = b.dataset.tema, p = F.l.filter(x => x.n === nivel && x.c === c).sort((x, y) => valR(y.r) - valR(x.r)), t = F.total(c, nivel), q = t - p.length, d = document.createElement('div');
  d.className = 'e-pan'; d.style.setProperty('--x', `${b.offsetLeft + b.offsetWidth / 2}px`);
  d.innerHTML = `<h3>${esc(c)}</h3><p class="q"><b>${nomR(mejorR(p))}</b> · ${hechas(p)} de ${t} ${t === 1 ? 'conseguido' : 'conseguidos'}</p>${QUE[c] ? `<p class="es">${QUE[c]}</p>` : ''}<button type="button" class="x" data-cierra aria-label="Cerrar">×</button><div class="e-pos">${p.map(x => `<a href="${enlace(x)}" data-va>${dibR(x.r)}<span><b>${nomR(x.r)}</b>${x.g} de ${pl(x.v, 'intento', 'intentos')}</span></a>`).join('')}</div><p class="fa">Toca una posición para jugarla otra vez.${q > 0 ? ` Te ${q === 1 ? 'queda 1' : `quedan ${q}`} por descubrir.` : ''}</p>`;
  fs.filter(x => x.offsetTop === b.offsetTop).at(-1).after(d); if (suave) d.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
export function coleccion(l, t) {
  const h = hechas(l); return `<div class="e-cole"><p><strong>Tu colección</strong><span class="e-nu">${h} <small>de ${t} finales</small></span></p><span class="e-tira" role="img" aria-label="${h} de ${t} finales conseguidos">${[3, 2, 1, 4].map(k => { const n = l.filter(x => x.r && x.r % 10 === k).length; return n ? `<i class="${COLOR[k]}" style="width:${n / t * 100}%"></i>` : ''; }).join('')}</span></div>`;
}
// «La revancha»: posiciones que aún no has conseguido. Primero, una de cada tema y nivel, las que más veces has intentado
export function revancha(l) {
  const rs = l.filter(x => !x.r).sort((a, b) => b.v - a.v), ya = new Set(), una = rs.filter(x => { const k = x.c + x.n; return !ya.has(k) && ya.add(k); }), orden = [...una, ...rs.filter(x => !una.includes(x))];
  return tarj(6, 'La revancha', orden.length ? `<div class="e-res">${orden.map(x => `<a href="${enlace(x)}">${dibujo(x.c)}<span><b>${esc(x.c)}</b><small>${x.o === 'g' ? 'Ganar' : 'Tablas'} · ${NIVEL[x.n].toLowerCase()} · ${pl(x.v, 'intento', 'intentos')}</small></span><em>Jugar ›</em></a>`).join('')}</div>${orden.length > 6 ? `<button type="button" class="btn jue-todos e-todas" data-ver-todo>Ver todas (${orden.length})</button>` : ''}` : hueco('No te queda ninguna pendiente.'), orden.length ? 'Posiciones que aún no has conseguido. ¿Otra vez?' : '', 'ancha');
}
function guia() {
  const d = document.createElement('dialog'); d.className = 'e-guia'; d.setAttribute('aria-label', 'Qué es cada dibujo');
  d.innerHTML = `<div class="gc"><h2>Qué es cada dibujo</h2><button type="button" class="x" aria-label="Cerrar">×</button></div><ul>${Object.keys(QUE).sort((a, b) => a.localeCompare(b, 'es')).map(t => `<li>${dibujo(t)}<span><b>${t}</b>${QUE[t]}</span></li>`).join('')}</ul>`;
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('.x')) d.close(); }); d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal(); d.querySelector('ul').scrollTop = 0;
}

// ---------------------------------------------------------------------
//  LO QUE SE TOCA. caja: la pantalla, recién pintada · ps: las partidas del medio juego, si son esas
// ---------------------------------------------------------------------
export function montar(caja, ps = null) {
  const lee = k => caja.querySelector(`[data-lee=${k}]`);
  const elige = (g, i) => { const l = (g === 'pr' ? conPr : conViaje)(ps), p = l[i], s = caja.querySelector(`[data-graf=${g}]`); if (!p || !s) return; s.querySelector('.sel').setAttribute('x', X[g](i, l.length) - 12); lee(g).innerHTML = `${ficha(p)}<br>${LEE[g](p)}</span>`; };
  const jugada = k => { const x = porJugada(ps.filter(p => p.q))[k]; caja.querySelectorAll('[data-jug]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.jug === k)); lee('tu').innerHTML = `<span><b>Jugada ${k + 1}</b> · ${x.n ? `la has jugado ${pl(x.n, 'vez', 'veces')}<br>${pl(x.b, 'buena', 'buenas')} · ${pl(x.i, 'imprecisión', 'imprecisiones')} · ${pl(x.m, 'error', 'errores')}` : 'aún sin datos'}</span>`; };
  if (ps) { elige('pr', conPr(ps).length - 1); elige('vi', conViaje(ps).length - 1); if (lee('tu')) jugada(peorJugada(porJugada(ps.filter(p => p.q))).k); }
  const alb = caja.querySelector('[data-album]'), ficha0 = c => [...alb.querySelectorAll('.e-fic')].find(b => b.dataset.tema === c);
  if (alb && deja) { const b = ficha0(deja.c); deja = null; if (b) panel(alb, b, false); }
  caja.addEventListener('click', e => {
    const s = e.target.closest('[data-graf]'); if (s) { const g = s.dataset.graf, r = s.getBoundingClientRect(), n = (g === 'pr' ? conPr : conViaje)(ps).length, x = (e.clientX - r.left) / r.width * 460; return elige(g, Math.max(0, Math.min(n - 1, g === 'pr' ? Math.round((x - 34) / 406 * (n - 1)) : Math.floor((x - 40) / 410 * n)))); }
    const b = e.target.closest('button, a[data-va]'); if (!b) return; const z = b.dataset;
    if (z.jug) jugada(+z.jug); else if ('abre' in z) { const o = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', o); b.nextElementSibling.hidden = !o; }
    else if (z.niv) { nivel = +z.niv; alb.innerHTML = interior(); alb.querySelector(`[data-niv="${nivel}"]`).focus({ preventScroll: true }); } else if (z.tema) panel(alb, b); else if ('cierra' in z) { const f = alb.querySelector('.e-fic[aria-expanded=true]'); panel(alb, f); f.focus({ preventScroll: true }); }
    else if ('guia' in z) guia(); else if ('va' in z) deja = { n: nivel, c: alb.querySelector('.e-fic[aria-expanded=true]')?.dataset.tema };
  });
  if (!alb) return; let ancho = innerWidth;   // al girar cambian las filas: la ficha abierta se vuelve a colocar
  const gira = () => { if (!alb.isConnected) return removeEventListener('resize', gira); if (innerWidth === ancho) return; ancho = innerWidth; const b = alb.querySelector('.e-fic[aria-expanded=true]'); if (b) { panel(alb, b, false); panel(alb, b, false); } };
  addEventListener('resize', gira);
}

// =====================================================================
//  MdP · analisis.js — EL TABLERO DE ANÁLISIS DE STOCKFISH, dentro de la app y sin red
//  Como el de Lichess: la posición (o la partida) de lo que estabas mirando, el tablero libre
//  para probar jugadas (si vuelves atrás y juegas otra, sale como variante), la barra y las 3
//  mejores líneas de Stockfish, que se actualizan solas.
//  En el Mac y en Safari se abre en otra pestaña (vas y vienes); en el iPhone, desde el icono,
//  en la misma ventana, y «Volver» te deja donde estabas. Lo que pruebas se guarda: si vuelves
//  a abrir la misma posición, lo encuentras como lo dejaste.
//  by Manuel Esteve
// =====================================================================
import * as M from './motor.js';
import { Chess } from 'https://cdn.jsdelivr.net/npm/chess.js@1.4.0/+esm';
import { reglas } from './freestyle.js';
import { crearTableroJuego, verSan, flechasSF, aPgn, escapar as esc, material, barraVertical } from './tablero.js';

let C = null;
export function iniciar(ctx) { C = ctx; }

const CLAVE = 'mdp-analisis';
const enApp = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

//  Abrir: ej (fen0 y jugadas con uci), ply (en qué jugada estabas), color (cómo girar el tablero)
export function abrir(ej, ply = ej.jugadas.length, { color = 'white', titulo = '' } = {}) {
  const datos = { fen0: ej.fen0, ucis: ej.jugadas.map(j => j.uci).filter(Boolean), ply, color, titulo, volver: location.hash || '#/inicio', t: Date.now() };
  const viejo = leer();
  // La misma partida o posición: se conserva lo que probaste (solo cambia dónde estabas)
  if (viejo && viejo.fen0 === datos.fen0 && viejo.ucis.join() === datos.ucis.join()) datos.arbol = viejo.arbol;
  try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch { /* sin almacenamiento */ }
  if (!enApp()) {
    const w = window.open(location.pathname + '#/analisis', 'mdp-analisis');
    if (w) { try { w.focus(); } catch { /* nada */ } return; }
  }
  location.hash = '#/analisis';
}
function leer() { try { return JSON.parse(localStorage.getItem(CLAVE) || 'null'); } catch { return null; } }
function guardar(d) { try { localStorage.setItem(CLAVE, JSON.stringify(d)); } catch { /* nada */ } }

// El árbol de jugadas: nodos { u (uci), s (san), f (fen), p (padre), h: [hijos] }. El 0 es la posición inicial.
function arbolDe(d) {
  if (d.arbol?.n?.length) return d.arbol;
  const n = [{ u: null, s: null, f: d.fen0, p: -1, h: [] }], c = reglas(d.fen0);
  let k = 0;
  for (const u of d.ucis) {
    let m; try { m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined }); } catch { break; }
    n.push({ u, s: m.san, f: c.fen(), p: k, h: [] }); n[k].h.push(n.length - 1); k = n.length - 1;
  }
  // Ir a la jugada en la que estabas
  let act = 0; for (let i = 0; i < d.ply && n[act].h.length; i++) act = n[act].h[0];
  return { n, act };
}

export function vAnalisis(v) {
  const d = leer();
  if (!d) { v.innerHTML = `<div class="cab-vista"><a href="#/inicio" class="btn-ico" aria-label="Volver">${C.ico('atras')}</a><h1>Análisis</h1></div>
    <p class="nada">Abre el análisis desde un ejercicio, una línea o una partida: «Analizar» → «Stockfish de la app».</p>`; return; }
  let A = arbolDe(d), orient = d.color || 'white', flecha = true, token = 0, ultimas = null;
  const otraPestana = !!window.opener && !enApp();
  v.innerHTML = `
    <div class="cab-vista"><a href="${esc(d.volver)}" class="btn-ico" id="an-volver" aria-label="Volver">${C.ico('atras')}</a>
      <div class="ej-tit"><h1>Análisis · Stockfish 19</h1><small>${esc(d.titulo || 'Sin conexión, aquí mismo')}</small></div></div>
    <div class="jg-tarjeta an-tarjeta" id="an-tarjeta">
      <div class="jg-izq">
        <div class="v-mat" id="an-mat-sup"><span class="v-jug"></span><span class="v-cap"></span></div>
        <div class="jg-tab-caja"><div id="an-tablero"></div></div>
        <div class="v-mat" id="an-mat-inf"><span class="v-jug"></span><span class="v-cap"></span></div>
        <div class="nav-jug an-nav">
          <button type="button" data-ir="ini" aria-label="Al principio">⏮</button><button type="button" data-ir="ant" aria-label="Anterior">◀</button>
          <button type="button" data-ir="sig" aria-label="Siguiente">▶</button><button type="button" data-ir="fin" aria-label="Al final">⏭</button></div>
      </div>
      <div class="jg-der">
        <div class="an-lineas" id="an-lineas"><p class="nota">Stockfish está pensando…</p></div>
        <div class="lista-jug an-jugadas" id="an-jugadas"></div>
        <div class="fila-btn an-botones">
          <button type="button" class="btn peq" id="an-girar">⇅ Girar</button>
          <button type="button" class="btn peq" id="an-flecha" aria-pressed="true">➚ Flecha</button>
          <button type="button" class="btn peq" id="an-copiar">⧉ Copiar la línea</button>
          <button type="button" class="btn peq" id="an-borrar">✕ Quitar variante</button>
          <a class="btn peq" id="an-jugar" href="#/jugar?de=analisis">${C.ico('motor', 'peq')} Jugar desde aquí</a>
        </div>
        <p class="nota">Mueve las piezas para probar jugadas: si vuelves atrás y juegas otra, sale como variante. Toca una línea de Stockfish para jugar su primera jugada. ${otraPestana ? 'Vuelve a la pestaña de la app cuando quieras: esta se queda abierta.' : '«Volver» te deja donde estabas; si vuelves a analizar lo mismo, lo encuentras como lo dejaste.'}</p>
      </div>
    </div>`;
  const tarjeta = v.querySelector('#an-tarjeta');
  const barra = barraVertical(v.querySelector('.jg-tab-caja'));
  barra.ver(true); barra.poner(null, orient);
  let probB = null;   // lo último que dijo Stockfish (blancas, 0–100)
  const tab = crearTableroJuego(v.querySelector('#an-tablero'), {
    fen: A.n[A.act].f, orientacion: orient, color: 'both', pedirPromocion: C.pedirPromocion, caja: tarjeta,
    abajo: () => (v.querySelector('.an-nav')?.offsetHeight || 48) + (v.querySelector('#an-mat-inf')?.offsetHeight || 30) + 22,
    abajoLateral: () => (v.querySelector('.an-nav')?.offsetHeight || 48) + (v.querySelector('#an-mat-inf')?.offsetHeight || 30) + 36,
    alAjustar: (_l, lateral) => { tarjeta.classList.toggle('con-columna', lateral); barra.colocar(); },
    alMover: uci => jugar(uci),
  });
  // Volver: si es otra pestaña, se cierra (la app sigue en la suya)
  v.querySelector('#an-volver').addEventListener('click', e => { if (otraPestana) { e.preventDefault(); window.close(); } });

  function jugar(uci) {
    const nodo = A.n[A.act];
    const ya = nodo.h.find(i => A.n[i].u === uci);
    if (ya != null) A.act = ya;
    else {
      const c = reglas(nodo.f); let m;
      try { m = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || undefined }); } catch { return pintar(); }
      A.n.push({ u: uci, s: m.san, f: c.fen(), p: A.act, h: [] }); nodo.h.push(A.n.length - 1); A.act = A.n.length - 1;
      tab.sonar(m.san);
    }
    guardarArbol(); pintar(); pensar();
  }
  const guardarArbol = () => { const x = leer() || d; x.arbol = A; guardar(x); };
  const ir = k => { if (k == null || !A.n[k]) return; A.act = k; guardarArbol(); pintar(); pensar(); };
  const camino = k => { const r = []; while (k > 0) { r.unshift(k); k = A.n[k].p; } return r; };
  // Etiqueta con número: «12.Cf3» / «12…Cf6»
  const etq = (k, conNum) => { const f = A.n[A.n[k].p].f.split(' '), num = f[5], b = f[1] === 'b';
    return `${conNum || !b ? `${num}.${b ? '..' : ''}` : ''}${verSan(A.n[k].s)}`; };
  // La lista, como en los estudios de Lichess: la línea principal en dos columnas (blancas y negras) y,
  // entre medias, cada variante entre paréntesis, a todo lo ancho
  function variante(k, conNum) {
    let html = '';
    while (A.n[k].h.length) {
      const [pri, ...otras] = A.n[k].h;
      html += ` <button type="button" class="an-j${pri === A.act ? ' act' : ''}" data-k="${pri}">${esc(etq(pri, conNum))}</button>`;
      for (const o of otras) html += ' ' + entreParentesis(o);
      conNum = otras.length > 0; k = pri;
    }
    return html;
  }
  const entreParentesis = o => `(<button type="button" class="an-j${o === A.act ? ' act' : ''}" data-k="${o}">${esc(etq(o, true))}</button>${variante(o, false)})`;
  function lista() {
    let html = '', k = 0, falta = true;   // falta: la jugada de negras abre fila (empiezan ellas, o tras una variante)
    while (A.n[k].h.length) {
      const [pri, ...otras] = A.n[k].h, f = A.n[k].f.split(' '), negras = f[1] === 'b';
      if (!negras || falta) html += `<span class="jnum">${f[5]}${negras ? '…' : '.'}</span>${negras ? '<span class="jhueco"></span>' : ''}`;
      html += `<button type="button" class="jug${pri === A.act ? ' on' : ''}" data-k="${pri}">${esc(verSan(A.n[pri].s))}</button>`;
      for (const o of otras) html += `<span class="lj-alt">${entreParentesis(o)}</span>`;
      falta = otras.length > 0; k = pri;
    }
    return html;
  }
  function pintarMaterial() {   // cada color en su lado, también al girar el tablero
    const m = material(A.n[A.act].f);
    for (const [id, c] of [['#an-mat-sup', orient === 'white' ? 'b' : 'w'], ['#an-mat-inf', orient === 'white' ? 'w' : 'b']]) {
      const x = v.querySelector(id); x.firstElementChild.textContent = c === 'w' ? '♔ Blancas' : '♚ Negras'; x.lastElementChild.innerHTML = m[c];
    }
  }
  function pintar() {
    const nodo = A.n[A.act];
    const formas = flecha && ultimas?.fen === nodo.f && ultimas.l[0]?.pv?.[0] ? flechasSF(nodo.f, ultimas.l.filter(x => x.pv?.length).map(x => x.pv[0])) : [];
    tab.poner({ fen: nodo.f, ultima: nodo.u, mio: !reglas(nodo.f).isGameOver(), formas });
    pintarMaterial();
    const caja = v.querySelector('#an-jugadas');
    caja.innerHTML = lista() || '<p class="nota">Mueve una pieza para empezar.</p>';
    const act = caja.querySelector('.act, .on');   // la jugada actual a la vista, sin mover la página
    if (act) caja.scrollTop += act.getBoundingClientRect().top - caja.getBoundingClientRect().top - caja.clientHeight / 2 + 14;
    v.querySelector('#an-borrar').disabled = !A.act || A.n[A.n[A.act].p].h[0] === A.act && !esVariante(A.act);
  }
  const esVariante = k => { while (k > 0) { const p = A.n[k].p; if (A.n[p].h[0] !== k) return true; k = p; } return false; };
  // Stockfish: 3 líneas, cada vez más hondo, hasta profundidad 22 (o hasta que cambies de posición)
  async function pensar() {
    const tk = ++token, fen = A.n[A.act].f, pos = reglas(fen);
    M.parar();
    if (pos.isGameOver()) { ultimas = null; pintarLineas(fen, [], pos.isCheckmate() ? 'Jaque mate' : 'Tablas'); return; }
    try {
      await M.buscar({ fen, multipv: 3, depth: 22, alInfo: l => { if (tk === token) { ultimas = { fen, l }; pintarLineas(fen, l); } } });
    } catch (e) { console.error(e); if (tk === token) v.querySelector('#an-lineas').innerHTML = '<p class="nota">Stockfish no ha podido arrancar en este dispositivo.</p>'; }
  }
  let dibujada = '';
  function pintarLineas(fen, l, fin = '') {
    if (!v.isConnected) return;
    const blancas = fen.split(' ')[1] === 'w';
    const txt = x => { const cp = M.cpDe(x), b = blancas ? cp : -cp;
      if (x.mate != null) { const m = blancas ? x.mate : -x.mate; return `#${m > 0 ? '' : '−'}${Math.abs(m)}`; }
      return `${b > 0 ? '+' : b < 0 ? '−' : ''}${Math.abs(b / 100).toFixed(1).replace('.', ',')}`; };
    if (fin) { probB = fin === 'Jaque mate' ? (blancas ? 0 : 100) : 50; barra.poner(probB, orient); v.querySelector('#an-lineas').innerHTML = `<p class="nota">${fin}.</p>`; return; }
    const x = l[0]; if (!x) return;
    const cpB = blancas ? M.cpDe(x) : -M.cpDe(x);
    probB = M.probGanar(cpB); barra.poner(probB, orient);
    v.querySelector('#an-lineas').innerHTML = l.map((y, i) => {
      const sans = M.sanes(fen, y.pv, 10), c = reglas(fen); let html = '';
      sans.forEach((s, j) => { const f = c.fen().split(' '); c.move(s); html += `${j === 0 || f[1] === 'w' ? `${f[5]}.${f[1] === 'b' ? '..' : ''}` : ''}${esc(verSan(s))} `; });
      return `<button type="button" class="an-linea${i === 0 ? ' mejor' : ''}" data-uci="${y.pv[0]}"><b>${txt(y)}</b><span>${html}</span></button>`;
    }).join('') + `<small class="an-prof">Profundidad ${x.depth}</small>`;
    // las flechas de las tres, solo si cambian (para no repintar el tablero a cada profundidad)
    const us = l.filter(y => y.pv?.length).map(y => y.pv[0]), k = fen + us.join(); if (flecha && us.length && dibujada !== k && v.isConnected) { dibujada = k; tab.formas(flechasSF(fen, us)); }
  }
  v.querySelector('#an-lineas').addEventListener('click', e => { const b = e.target.closest('[data-uci]'); if (b) jugar(b.dataset.uci); });
  v.querySelector('#an-jugadas').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) ir(+b.dataset.k); });
  v.querySelector('.an-nav').addEventListener('click', e => {
    const b = e.target.closest('[data-ir]'); if (!b) return;
    const k = b.dataset.ir;
    if (k === 'ini') ir(0); else if (k === 'ant') ir(A.act ? A.n[A.act].p : null);
    else if (k === 'sig') ir(A.n[A.act].h[0]); else { let x = A.act; while (A.n[x].h.length) x = A.n[x].h[0]; ir(x); }
  });
  const teclas = e => {
    if (!v.isConnected || /input|textarea|select/i.test(e.target.tagName)) return;
    if (e.key === 'ArrowLeft') ir(A.act ? A.n[A.act].p : null); else if (e.key === 'ArrowRight') ir(A.n[A.act].h[0]); else return;
    e.preventDefault();
  };
  document.addEventListener('keydown', teclas);
  v.querySelector('#an-girar').addEventListener('click', () => { orient = orient === 'white' ? 'black' : 'white'; tab.girar(); pintarMaterial(); barra.poner(probB, orient); });
  v.querySelector('#an-flecha').addEventListener('click', e => { flecha = !flecha; e.currentTarget.setAttribute('aria-pressed', flecha); dibujada = ''; if (!flecha) tab.formas([]); else if (ultimas) pintarLineas(ultimas.fen, ultimas.l); });
  v.querySelector('#an-borrar').addEventListener('click', () => {
    // Quita la variante en la que estás (desde su primera jugada distinta)
    let k = A.act; while (k > 0 && A.n[A.n[k].p].h[0] === k) k = A.n[k].p;
    if (!k) return;
    const p = A.n[k].p; A.n[p].h = A.n[p].h.filter(i => i !== k); A.act = p;
    guardarArbol(); pintar(); pensar();
  });
  v.querySelector('#an-copiar').addEventListener('click', async () => {
    // La línea hasta donde estás, en PGN (para pegarla en tu ejercicio o en una línea)
    const ks = camino(A.act), c = reglas(d.fen0);
    const ej = { fen0: d.fen0, comentario0: '', formas0: [], jugadas: ks.map(k => { c.move(A.n[k].s); return { san: A.n[k].s, uci: A.n[k].u, fen: c.fen(), comentario: '', formas: [] }; }) };
    const pgn = aPgn(ej);
    try { await navigator.clipboard.writeText(pgn); C.aviso('Línea copiada: pégala donde quieras'); } catch { prompt('Copia la línea:', pgn); }
  });
  // «Jugar desde aquí»: una práctica contra Stockfish desde esta posición
  v.querySelector('#an-jugar').addEventListener('click', () => { const x = leer() || d; x.arbol = A; x.jugarDesde = camino(A.act).map(k => A.n[k].u); guardar(x); });
  // Si desde la app abres otra posición, esta pestaña la recoge sola
  const alCambiar = e => { if (e.key === CLAVE && v.isConnected) { const x = leer(); if (x && x.t !== d.t) C.pintar(true); } };
  window.addEventListener('storage', alCambiar);
  C.limpieza(() => { token++; M.parar(); tab.cerrar(); document.removeEventListener('keydown', teclas); window.removeEventListener('storage', alCambiar); });
  M.preparar();
  pintar(); pensar();
}

// Para «Jugar desde aquí»: la posición del análisis como fuente de una práctica
export function fuenteAnalisis() {
  const d = leer(); if (!d) return null;
  const ucis = d.jugarDesde || d.ucis.slice(0, d.ply);
  const c = reglas(d.fen0); for (const u of ucis) { try { c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined }); } catch { break; } }
  return { de: 'analisis', titulo: d.titulo ? `Desde el análisis · ${d.titulo}` : 'Desde el análisis', href: '#/analisis', color: c.turn() === 'w' ? 'white' : 'black', fen0: d.fen0, ucis, fen: c.fen() };
}

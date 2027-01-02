// =====================================================================
//  MdP · libre.js — EL TABLERO LIBRE AL TERMINAR (del juego en la 6.36.0; en todos los ejercicios, 6.37.0)
//  El mismo tablero, ya sin prisa. ◀ ▶ (o las flechas del teclado) recorren la partida o el ejercicio y el castigo. Con
//  «libre», además, se mueven las piezas de los dos, desde cualquier sitio y hasta donde quieras, con la barra y las tres
//  mejores de Stockfish: en flechas, crema o oscuras según quién mueve (6.38.0), y escritas debajo (tócalas y se juegan), menos en los juegos.
//  No toca el resultado de nada.
//  Un árbol: { f (fen), u (uci), s (san), p (de dónde viene), h (por dónde sigue), pr (la barra), formas, com (comentario),
//    t: 'castigo' | 'mia', aparte: el castigo sale de un lado, no del final de la partida }
//  tab: { poner, formas, sonar } (crearTableroJuego, o el «libre» de los ejercicios en tablero.js)
//  by Manuel Esteve
// =====================================================================
import * as M from './motor.js';
import { reglas } from './freestyle.js';
import { barraDe, ASI_SIGUE } from './calculo.js';
import { verSan, signoEn, flechasSF, FEN_INICIAL, escapar as esc } from './tablero.js';

const pausa = ms => new Promise(ok => setTimeout(ok, ms));
export const tras = (fen, uci) => { const c = reglas(fen), m = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || undefined }); return { san: m.san, uci, fen: c.fen() }; };
export const PASO = '<div class="sr-paso" hidden><button type="button" data-paso="-1" aria-label="Anterior">◀</button><div class="sr-paso-txt" aria-live="polite"></div><button type="button" data-paso="1" aria-label="Siguiente">▶</button><div class="sr-tres"></div></div>';
// (6.44.0) En los tres juegos, sin las tres líneas escritas: la barra, las flechas de Stockfish y las piezas, que se mueven
export const PASO_JUEGO = PASO.replace('<div class="sr-tres"></div>', '');

// Las mejores jugadas, escritas: la ventaja (siempre desde las blancas) y cómo sigue
export const ventaja = (fen, x) => { const s = fen.split(' ')[1] === 'w' ? 1 : -1; if (x.mate != null) { const m = x.mate * s; return `#${m < 0 ? '−' : ''}${Math.abs(m)}`; } const d = Math.round(x.cp * s / 10) / 10; return `${d > 0 ? '+' : d < 0 ? '−' : ''}${Math.abs(d).toFixed(1).replace('.', ',')}`; };
export const lineaSF = (fen, x, max = 8) => { const c = reglas(fen); let t = ''; M.sanes(fen, x.pv, max).forEach((s, j) => { const f = c.fen().split(' '); c.move(s); t += `${j === 0 || f[1] === 'w' ? `${f[5]}${f[1] === 'b' ? '…' : '.'}` : ''}${verSan(s)} `; }); return esc(t.trim()); };
export const htmlTres = (fen, l) => l.slice(0, 3).map(x => `<button type="button" data-uci="${x.pv[0]}"><b>${ventaja(fen, x)}</b><span>${lineaSF(fen, x)}</span></button>`).join('');

//  dice(k, nodo): lo que pone entre ◀ y ▶ en esa jugada de la partida, si no es lo de siempre
//  marca(jugada): el signo (??, ?, ?!) que lleva una jugada, si lleva · volverA: lo que dice el botón de volver
export function crearRepaso({ v, tab, barra, caja, color, marca = () => null, volverA = 'Volver a la partida', alVer = () => {}, dos = false, dice = () => '' }) {   // dos: las dos barras, «Inicio» y «Final» (6.42.0)
  let N = [], act = 0, libre = false, tk = 0, ult = 0, principal = 0;
  const prob = ev => { const p = M.probGanar(ev); return color === 'white' ? p : 100 - p; }, dentroDe = f => f.split(' ')[1] === 'w';
  const activo = () => N.length > 0, tres = caja.querySelector('.sr-tres');
  const nuevo = (p, y, x = {}) => { N.push({ f: y.fen, u: y.uci, s: y.san, p, h: [], pr: null, formas: [], ...x }); N[p].h.push(N.length - 1); return N.length - 1; };
  const roja = y => ({ orig: y.uci.slice(0, 2), dest: y.uci.slice(2, 4), brush: 'red' });
  const seguido = (k, l, x = {}) => { for (const [n, y] of l.entries()) k = nuevo(k, y, { t: 'castigo', paso: n, pr: y.barra ?? null, formas: n % 2 ? [] : [x.verde ? { ...roja(y), brush: 'green' } : roja(y)], ...x }); return k; };
  // linea: las jugadas · caida: { ult, castigo, antes, despues } · en: dónde se queda (si no, al final) · quieto: el tablero
  // ya está ahí; no se redibuja ni piensa Stockfish hasta que toques algo
  function cargar(linea, caida, { libre: l, fen0 = FEN_INICIAL, formas0 = [], com0 = '', en = null, quieto = false, pr0 = null }) {
    tk++; libre = l; N = [{ f: fen0, u: null, p: -1, h: [], pr: pr0, formas: formas0, com: com0 }]; let k = 0;
    for (const j of linea) { const m = marca(j); k = nuevo(k, j, { pr: j.ev == null ? null : prob(j.ev), formas: m ? [signoEn(j.uci.slice(2, 4), m)] : j.formas || [], com: j.com || '' }); }
    principal = k; ult = caida ? caida.ult + 1 : k;
    if (caida) {
      if (!N[ult].formas.length) N[ult].formas = [signoEn(N[ult].u.slice(2, 4), 'mal')];
      if (caida.despues != null) N[ult].pr = caida.despues; if (caida.antes != null && N[ult - 1]) N[ult - 1].pr ??= caida.antes;
      seguido(k, caida.castigo || [], caida.x);
    }
    caja.hidden = false; barra.colocar(); if (dos) barra.doble(libre ? { blancas: pr0, abajo: color, alInicio: () => ver(0), alFinal: () => ver(principal) } : null); if (!quieto) barra.ver(true); ver(en ?? principal, { quieto });
  }
  // Un castigo que sale de un lado (en un ejercicio, tu jugada mala): desde la posición «desde». Devuelve por dónde empieza
  function caida(desde, primera, resto, { antes = null, despues = null } = {}) {
    const ya = N[desde].h.find(i => N[i].u === primera.uci); if (ya != null && N[ya].t === 'castigo') return ya;
    if (antes != null) N[desde].pr ??= antes;
    const k = nuevo(desde, primera, { t: 'castigo', aparte: true, pr: despues, formas: [signoEn(primera.uci.slice(2, 4), 'mal')] });
    seguido(k, resto, { aparte: true }); return k;
  }
  // (6.41.0) Una línea que sale de una jugada cualquiera de la partida. Devuelve por dónde empieza, y la segunda vez es la misma
  function colgar(k, l, x) {
    const ya = N[k].h.find(i => N[i].tx === x.tx && N[i].lado === x.lado); if (ya != null || !l.length) return ya ?? k;
    const i = N.length; seguido(k, l, { aparte: true, ...x }); return i;
  }
  const etq = k => { const f = N[N[k].p].f.split(' '); return `${f[5]}${f[1] === 'b' ? '…' : '.'}${verSan(N[k].s)}`; };
  const deLado = n => n.t === 'mia' || n.aparte;
  function ver(k, { sola = false, quieto = false } = {}) {
    const n = N[k]; act = k; const yo = ++tk, fin = reglas(n.f).isGameOver();
    tab.poner({ fen: n.f, ultima: n.u, mio: libre && !fin, ambos: libre, formas: quieto ? null : n.formas }); if (!quieto) { barra.ver(true); barra.poner(n.pr, color); } if (dos) barra.rotulo(k === principal ? 'Final' : 'Ahora');
    caja.querySelector('[data-paso="-1"]').disabled = !k; caja.querySelector('[data-paso="1"]').disabled = !n.h.length;
    caja.querySelector('.sr-paso-txt').innerHTML = deLado(n) ? `<button type="button" data-paso="volver">↩ ${volverA}</button>` : n.t === 'castigo' ? ASI_SIGUE
      : (libre && !n.t && dice(k, n)) || `${k ? `<b>${esc(etq(k))}</b>` : '<b>Al empezar</b>'}${libre ? '<small>Mueve cualquier pieza y prueba</small>' : ''}`;
    if (tres) { tres.innerHTML = ''; tres.hidden = !libre || fin || quieto; } alVer(n.t ? null : k, n);
    if (quieto) return yo;
    if (fin) { n.pr = reglas(n.f).isCheckmate() ? (dentroDe(n.f) ? 0 : 100) : 50; barra.poner(n.pr, color); }
    else if (libre && !sola) setTimeout(() => { if (yo === tk) pensar(n, yo); }, 180);
    else if (n.pr == null) barraDe(n.f).then(p => { if (p != null) n.pr ??= p; if (p != null && yo === tk) barra.poner(n.pr, color); }).catch(() => {});
    return yo;
  }
  // Cada vez más hondo, hasta que cambies de posición
  async function pensar(n, yo) {
    M.parar(); let dibujada = '';
    const poner = l => {
      l = l.filter(y => y.pv?.length); const [x] = l; if (yo !== tk || !v.isConnected || !x || x.depth < 9) return; const p = M.probGanar(M.cpDe(x)); n.pr = dentroDe(n.f) ? p : 100 - p; barra.poner(n.pr, color);
      if (tres) tres.innerHTML = htmlTres(n.f, l);
      const us = l.slice(0, 3).map(y => y.pv[0]); if (dibujada !== us.join()) { dibujada = us.join(); tab.formas([...flechasSF(n.f, us), ...n.formas]); }
    };
    try { const r = await M.buscar({ fen: n.f, depth: 20, multipv: 3, alInfo: l => { if (yo !== tk) M.parar(); else poner(l); } }); poner(r.lineas); } catch { /* sin Stockfish, el tablero sigue */ }
  }
  const ir = k => { if (N[k]) ver(k); };
  function jugar(uci) {
    const y = tras(N[act].f, uci), ya = N[act].h.find(i => N[i].u === uci); tab.sonar(y.san); ver(ya ?? nuevo(act, y, { t: 'mia' }));
  }
  // Ir a una jugada que quizá no sea de la partida final (la del primer peón, por ejemplo)
  function rama(ucis, formas) {
    let k = 0; for (const u of ucis) { const ya = N[k].h.find(i => N[i].u === u); k = ya ?? nuevo(k, tras(N[k].f, u), { t: 'mia' }); }
    N[k].formas = formas; ver(k);
  }
  const volver = () => { let k = act; while (deLado(N[k])) k = N[k].p; ver(k); };
  // El castigo, solo: 2 segundos por jugada. En cuanto tocas algo, se para y sigues tú
  async function castigo(desde = ult) {
    if (!activo()) return false; const antes = N[N[desde].p]?.pr, despues = N[desde].pr; let yo = ver(desde, { sola: true });
    if (antes != null && despues != null) { barra.poner(antes, color); await pausa(700); if (yo !== tk) return false; barra.poner(despues, color); }
    return solo(desde, yo, 1300, 2000);
  }
  // Las jugadas que siguen, una a una, hasta el final
  async function solo(k, yo = ver(k, { sola: true }), primera = 1300, ms = 1700) {
    const desde = k, tipo = N[k].t;
    while (N[k].h.length && N[N[k].h[0]].t !== 'mia' && (tipo || !N[N[k].h[0]].aparte)) { await pausa(k === desde ? primera : ms); if (yo !== tk || !v.isConnected) return false; k = N[k].h[0]; tab.sonar(N[k].s); yo = ver(k, { sola: true }); }
    if (libre) { await pausa(1200); if (yo === tk && v.isConnected) pensar(N[k], yo); }
    return yo === tk;
  }
  caja.addEventListener('click', e => { const u = e.target.closest('[data-uci]')?.dataset.uci; if (u) return jugar(u); const b = e.target.closest('[data-paso]')?.dataset.paso; if (b === 'volver') volver(); else if (b) andar(+b); });
  const andar = d => { if (!activo()) return; const k = d < 0 ? N[act].p : N[act].h[0]; if (N[k]) { if (d > 0) tab.sonar(N[k].s); ver(k); } };
  const teclas = e => {
    if (!caja.isConnected) return document.removeEventListener('keydown', teclas);
    if (!activo() || document.querySelector('dialog[open], .modal') || /input|textarea|select/i.test(e.target.tagName)) return;
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); andar(d); }
  };
  document.addEventListener('keydown', teclas);
  // Lo que se ve ahora: el camino desde el principio (para llevarlo a Lichess)
  const camino = () => { const l = []; for (let k = act; k > 0; k = N[k].p) l.unshift({ uci: N[k].u, san: N[k].s, fen: N[k].f }); return { fen0: N[0].f, jugadas: l, principal: !N[act].t, ply: act }; };
  return { cargar, castigo, solo, caida, colgar, activo, jugar, ir, rama, camino, cerrar: () => { tk++; if (dos) barra.doble(null); N = []; caja.hidden = true; } };
}

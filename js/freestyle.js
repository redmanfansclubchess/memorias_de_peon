// =====================================================================
//  MdP · freestyle.js — LAS REGLAS DEL FREESTYLE (ajedrez 960)
//  Las piezas de atrás, colocadas al azar en una de las 960 posiciones (las mismas
//  para los dos). Todo es como en el ajedrez de siempre salvo el enroque: el rey y la
//  torre acaban donde en el clásico (corto: rey en g, torre en f; largo: rey en c,
//  torre en d). Para enrocar, el rey se lleva encima de su torre, como en Lichess.
//
//  chess.js no sabe enrocar en 960, así que aquí hay una «librería» con lo mismo que la
//  app usa de chess.js: por dentro es chess.js sin derechos de enroque, y el enroque
//  lo pone esta capa. Los derechos van en el FEN al estilo Shredder («HAha»: las
//  columnas de las torres), que es como lo lee Stockfish en su modo 960.
//
//  reglas(fen): la de siempre para una posición normal y esta para una de Freestyle.
//  Así el ajedrez clásico no cambia nada.
//  by Manuel Esteve
// =====================================================================
import { Chess } from 'https://cdn.jsdelivr.net/npm/chess.js@1.4.0/+esm';

const COL = 'abcdefgh';
// ¿Es una posición de Freestyle? Sus derechos de enroque llevan columnas (A–H / a–h)
export const es960 = fen => /[A-Ha-h]/.test((fen || '').split(' ')[2] || '');
export const reglas = fen => (es960(fen) ? new Partida960(fen) : new Chess(fen));

// La posición n (0–959), con la numeración de siempre (la de Lichess): la 518 es la clásica
export function fen960(n) {
  n = ((Math.floor(+n) % 960) + 960) % 960;
  const fila = Array(8).fill(null), libres = () => fila.map((x, i) => (x ? -1 : i)).filter(i => i >= 0);
  let k = n;
  fila[(k % 4) * 2 + 1] = 'b'; k = Math.floor(k / 4);         // alfil de casillas claras
  fila[(k % 4) * 2] = 'b'; k = Math.floor(k / 4);             // alfil de casillas oscuras
  fila[libres()[k % 6]] = 'q'; k = Math.floor(k / 6);         // la dama
  const resto = ['nnrkr', 'nrnkr', 'nrknr', 'nrkrn', 'rnnkr', 'rnknr', 'rnkrn', 'rknnr', 'rknrn', 'rkrnn'][k];
  libres().forEach((i, j) => { fila[i] = resto[j]; });         // caballos, torres y rey (el rey, entre las torres)
  const torres = fila.map((x, i) => (x === 'r' ? i : -1)).filter(i => i >= 0);
  const enroque = `${COL[torres[1]].toUpperCase()}${COL[torres[0]].toUpperCase()}${COL[torres[1]]}${COL[torres[0]]}`;
  const negras = fila.join('');
  return `${negras}/pppppppp/8/8/8/8/PPPPPPPP/${negras.toUpperCase()} w ${enroque} - 0 1`;
}
export const al960Azar = () => Math.floor(Math.random() * 960);

export class Partida960 {
  constructor(fen) {
    const f = fen.split(' ');
    this.c = new Chess([f[0], f[1], '-', f[3] || '-', f[4] || '0', f[5] || '1'].join(' '));
    // Derechos: por color, la columna de la torre de cada lado (k: el del rey, q: el de la dama)
    this.der = { w: { k: null, q: null }, b: { k: null, q: null } };
    for (const l of (f[2] || '-').replace('-', '')) {
      const color = l === l.toUpperCase() ? 'w' : 'b', fila = color === 'w' ? '1' : '8';
      const rey = this.rey(color); if (!rey || rey[1] !== fila) continue;
      let col = l.toLowerCase();
      if (col === 'k' || col === 'q') {   // X-FEN «KQkq»: la torre más de fuera de ese lado
        const cols = [...COL].filter(x => this.c.get(x + fila)?.type === 'r' && this.c.get(x + fila)?.color === color && (col === 'k' ? x > rey[0] : x < rey[0]));
        col = col === 'k' ? cols.at(-1) : cols[0]; if (!col) continue;
      }
      const lado = col > rey[0] ? 'k' : 'q';
      if (this.c.get(col + fila)?.type === 'r') this.der[color][lado] = col;
    }
    this.vistas = [this.clave()];
  }
  rey(color) { for (const c of COL) for (const n of '18') { const p = this.c.get(c + n); if (p?.type === 'k' && p.color === color) return c + n; } return null; }
  enroqueTxt() {
    const t = (this.der.w.k || '').toUpperCase() + (this.der.w.q || '').toUpperCase() + (this.der.b.k || '') + (this.der.b.q || '');
    return t || '-';
  }
  fen() { const f = this.c.fen().split(' '); f[2] = this.enroqueTxt(); return f.join(' '); }
  clave() { return this.fen().split(' ').slice(0, 4).join(' '); }
  turn() { return this.c.turn(); }
  get(sq) { return this.c.get(sq); }
  board() { return this.c.board(); }
  put(p, sq) { return this.c.put(p, sq); }
  remove(sq) { return this.c.remove(sq); }
  inCheck() { return this.c.inCheck(); }
  isCheck() { return this.c.inCheck(); }
  isAttacked(sq, color) { return this.c.isAttacked(sq, color); }

  // Los enroques posibles ahora mismo para quien mueve
  enroques() {
    const color = this.c.turn(), rival = color === 'w' ? 'b' : 'w', fila = color === 'w' ? '1' : '8';
    const rey = this.rey(color); if (!rey || this.c.inCheck()) return [];
    const r = [];
    for (const lado of ['k', 'q']) {
      const tc = this.der[color][lado]; if (!tc) continue;
      const torre = tc + fila, destRey = (lado === 'k' ? 'g' : 'c') + fila, destTorre = (lado === 'k' ? 'f' : 'd') + fila;
      const i = [rey, torre, destRey, destTorre].map(s => COL.indexOf(s[0]));
      const desde = Math.min(...i), hasta = Math.max(...i);
      let ok = true;
      for (let x = desde; x <= hasta && ok; x++) { const s = COL[x] + fila; if (s !== rey && s !== torre && this.c.get(s)) ok = false; }
      if (!ok) continue;
      // Ni pasar por casillas atacadas ni acabar en jaque (sin el rey ni la torre, que no tapan nada)
      const t = new Chess(this.c.fen()); t.remove(rey); t.remove(torre);
      const a = COL.indexOf(rey[0]), b = COL.indexOf(destRey[0]);
      for (let x = Math.min(a, b); x <= Math.max(a, b) && ok; x++) if (t.isAttacked(COL[x] + fila, rival)) ok = false;
      if (ok) r.push({ lado, rey, torre, destRey, destTorre });
    }
    return r;
  }
  // Enrocar, sin comprobar nada (ya está comprobado)
  enrocar(e) {
    const color = this.c.turn(), f = this.c.fen().split(' ');
    const t = new Chess(this.c.fen());
    t.remove(e.rey); t.remove(e.torre);
    t.put({ type: 'k', color }, e.destRey); t.put({ type: 'r', color }, e.destTorre);
    const g = t.fen().split(' ');
    this.c = new Chess([g[0], color === 'w' ? 'b' : 'w', '-', '-', String(+f[4] + 1), String(+f[5] + (color === 'b' ? 1 : 0))].join(' '));
    this.der[color] = { k: null, q: null };
    const san = (e.lado === 'k' ? 'O-O' : 'O-O-O') + (this.c.isCheckmate() ? '#' : this.c.inCheck() ? '+' : '');
    return { color, from: e.rey, to: e.torre, piece: 'k', san, lan: e.rey + e.torre, flags: e.lado, captured: undefined, promotion: undefined, before: f.join(' '), after: this.fen() };
  }
  moves(o = {}) {
    const color = this.c.turn();
    const extra = this.enroques().map(e => {
      const p = new Partida960(this.fen()); const m = p.enrocar(e);
      return { color, from: e.rey, to: e.torre, piece: 'k', san: m.san, lan: m.lan, flags: e.lado };
    });
    if (o.verbose) return [...this.c.moves({ verbose: true }), ...extra].filter(m => !o.square || m.from === o.square);
    return [...this.c.moves(), ...extra.map(m => m.san)];
  }
  move(m) {
    let r = null;
    // El enroque: el rey encima de su torre (o «O-O» / «O-O-O»; o el rey a g/c si no hay duda)
    const es = this.enroques();
    if (typeof m === 'string') {
      const s = m.replace(/[+#!?]+$/, '').replace(/0/g, 'O');
      const e = s === 'O-O' ? es.find(x => x.lado === 'k') : s === 'O-O-O' ? es.find(x => x.lado === 'q') : null;
      if (s === 'O-O' || s === 'O-O-O') { if (!e) throw new Error('Enroque no válido: ' + m); r = this.enrocar(e); }
    } else {
      const e = es.find(x => x.rey === m.from && (x.torre === m.to || (x.destRey === m.to && !this.c.moves({ verbose: true }).some(y => y.from === m.from && y.to === m.to))));
      if (e) r = this.enrocar(e);
    }
    if (!r) {
      const color = this.c.turn(), rival = color === 'w' ? 'b' : 'w';
      r = this.c.move(m);   // lanza si no es legal, como chess.js
      if (r.piece === 'k') this.der[color] = { k: null, q: null };
      const fila = color === 'w' ? '1' : '8', filaR = color === 'w' ? '8' : '1';
      for (const lado of ['k', 'q']) {
        if (this.der[color][lado] && r.from === this.der[color][lado] + fila) this.der[color][lado] = null;
        if (this.der[rival][lado] && r.to === this.der[rival][lado] + filaR) this.der[rival][lado] = null;
      }
      r = { ...r, after: this.fen() };
    }
    this.vistas.push(this.clave());
    return r;
  }
  isCheckmate() { return this.c.isCheckmate(); }
  isStalemate() { return this.c.isStalemate() && !this.enroques().length; }
  isInsufficientMaterial() { return this.c.isInsufficientMaterial(); }
  isThreefoldRepetition() { const k = this.clave(); return this.vistas.filter(x => x === k).length >= 3; }
  isDrawByFiftyMoves() { return +this.c.fen().split(' ')[4] >= 100; }
  isDraw() { return this.isStalemate() || this.isInsufficientMaterial() || this.isThreefoldRepetition() || this.isDrawByFiftyMoves(); }
  isGameOver() { return this.isCheckmate() || this.isDraw(); }
}

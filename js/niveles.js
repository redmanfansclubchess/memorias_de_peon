// =====================================================================
//  MdP · niveles.js — EL NIVEL DE CADA EJERCICIO Y QUIÉN LO CREÓ (6.35.0)
//  · Los de Lichess llevan el suyo, el real, en el último comentario: «(puzle AbCdE, dificultad 1842)».
//  · Los creados por Claude (posiciones teóricas, mates básicos, teoría y los inventados) llevan un nivel ESTIMADO, en franjas de 200,
//    según la ficha y las jugadas que hay que encontrar. Se saca aquí, sin tocar los datos.
//  · Lo demás (clase, repertorio, tus partidas…) no lleva nivel: cuenta como de tu nivel.
//  by Manuel Esteve
// =====================================================================
const CREADO = /^(posici[oó]n te[oó]rica|mate b[aá]sico|teor[ií]a|recreada)\s*·|\(recreada\)/i;
export const creado = e => !!e && CREADO.test(String(e.titulo || '').trim());

// [parte del nombre de la ficha, con 1 jugada, con 2, con 3 o más]: el principio de la franja
const ESTIMADO = [[/pastor/i, 600, 600, 800], [/alfil y caballo/i, 1200, 1400, 1600], [/dos alfiles/i, 1000, 1200, 1400], [/mate con|escalera/i, 600, 800, 1000], [/ahogado/i, 1000, 1200, 1400],
  [/lucena/i, 1200, 1400, 1600], [/philidor/i, 1400, 1600, 1800], [/equivocado/i, 1400, 1400, 1600], [/dama contra/i, 1400, 1400, 1600], [/fortaleza/i, 1600, 1800, 1800], [/triangulaci/i, 1600, 1600, 1800]];
// Cuántas jugadas mueve quien resuelve (sin comentarios ni variantes)
function mias(pgn) {
  let t = String(pgn || '').replace(/\{[^}]*\}|\[[^\]]*\]/g, ' ').replace(/\$\d+/g, ' '); while (/\([^()]*\)/.test(t)) t = t.replace(/\([^()]*\)/g, ' ');
  return Math.ceil(t.split(/\s+/).filter(x => x && !/^\d+\.*$/.test(x) && !/^(\*|1-0|0-1|1\/2-1\/2)$/.test(x)).length / 2);
}
const guardado = new WeakMap();
//  → { n: Elo, estimado } o null. La ficha (c) solo hace falta en los creados
export function nivelDe(e, c = null) {
  if (!e) return null; const y = guardado.get(e); if (y && y.pgn === e.pgn && y.t === e.titulo) return y.r;
  const m = /dificultad (\d{3,4})\)/.exec(e.pgn || ''); let r = null;
  if (m) r = { n: +m[1], estimado: false };
  else if (creado(e)) { const f = ESTIMADO.find(([re]) => re.test(c?.titulo || '')), k = Math.max(1, Math.min(3, mias(e.pgn))); r = { n: (f ? f[k] : 1200) + 100, estimado: true }; }
  else if (/^Final de maestros/.test(e.titulo || '')) r = { n: 1900, estimado: true };   // ahí falló alguien de más de 2200
  guardado.set(e, { pgn: e.pgn, t: e.titulo, r }); return r;
}
export const franja = n => { const a = Math.floor(n / 200) * 200; return `${a}–${a + 200}`; };
// Frente a tu Elo: 'f' fácil · 's' de tu nivel (de 50 por debajo a 150 por encima) · 'd' difícil (hasta 400 más) · 'x' demasiado lejos
export function tramoNivel(n, elo) { const d = n - elo; return d < -400 || d > 400 ? 'x' : d < -50 ? 'f' : d <= 150 ? 's' : 'd'; }

// =====================================================================
//  MdP · aperturas.js — LOS NOMBRES DE LAS APERTURAS (los de Lichess)
//  aperturas-lichess.json: las 3.865 aperturas de Lichess (lichess-org/chess-openings,
//  dominio público, CC0), guardadas por posición, para reconocerlas también por
//  transposición. Se carga la primera vez que hace falta y funciona sin conexión.
//  Los nombres van en inglés, como en Lichess.
// =====================================================================
let mapa = null, cargando = null;

export function cargar() {
  if (mapa) return Promise.resolve(mapa);
  return (cargando ||= fetch(new URL('./aperturas-lichess.json', import.meta.url))
    .then(r => (r.ok ? r.json() : null))
    .then(d => (mapa = d))
    .catch(() => null)
    .finally(() => { if (!mapa) cargando = null; }));
}
const clave = fen => String(fen || '').split(' ').slice(0, 4).join(' ');

// La apertura más concreta que Lichess conoce en estas jugadas: { eco, nombre, ply }
// (ply: cuántas jugadas hacen falta para llegar a ella). Necesita cargar() antes.
export function nombreDe(ej) {
  if (!mapa || !ej?.jugadas?.length) return null;
  for (let k = ej.jugadas.length; k >= 1; k--) {
    const v = mapa[clave(ej.jugadas[k - 1].fen)];
    if (v) { const i = v.indexOf(' '); return { eco: v.slice(0, i), nombre: v.slice(i + 1), ply: k }; }
  }
  return null;
}
export const listo = () => !!mapa;
export const tieneNombre = fen => !!mapa?.[clave(fen)];

// La posición de una apertura por su nombre (para el cromo del álbum)
export const fenDe = nombre => { const k = mapa && Object.keys(mapa).find(x => mapa[x].slice(mapa[x].indexOf(' ') + 1) === nombre); return k ? `${k} 0 1` : null; };

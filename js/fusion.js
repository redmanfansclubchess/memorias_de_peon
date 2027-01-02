// =====================================================================
//  MdP · fusion.js
//  Juntar los cambios de dos dispositivos en vez de pisarlos.
//  Se compara cada campo con cómo estaba la última vez que este dispositivo
//  sincronizó (la «base»):
//   · si solo cambió en un lado, se queda ese cambio;
//   · si cambió en los dos: los contadores de estudio SE SUMAN, las listas
//     (líneas de una apertura, ejercicios para revisar…) SE UNEN elemento a
//     elemento, y en lo demás gana el cambio más reciente.
//  5 repasos en el móvil + 5 en el iPad + 3 en el Mac = 13, nunca 5 ni 3.
// =====================================================================

// Igualdad por contenido (sin importar el orden de las claves)
const canon = v => {
  if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
  if (v && typeof v === 'object') return '{' + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}';
  return JSON.stringify(v === undefined ? null : v);
};
export const igual = (a, b) => canon(a) === canon(b);
const esObjeto = v => !!v && typeof v === 'object' && !Array.isArray(v);

// Contadores: si los dos lados suman, el resultado es la suma de ambos
// (ruta = [tabla, campo, …subclaves]; «*» vale cualquier clave)
const CONTADORES = [
  ['ajustes', 'datos', 'estudio', 'dias', '*', /^(c|cr|w|d|r|p)$/],
  ['ajustes', 'datos', 'estudio', 'tarjetas', '*', /^(c|cr|w|d|r|p|mal)$/],
  ['ajustes', 'datos', 'diario', '*', /^(e|l|f|c[1-4])$/],   // (6.45.0) lo que haces cada día, para el entrenador
  ['ajustes', 'datos', 'estudioExtra', '*'],
  ['ajustes', 'datos', 'woodpecker', 'ciclo', 'curso', /^(seg|bien|regular|mal)$/],
  ['ajustes', 'datos', 'calculoEst', /^(bien|fallos|no)$/],
  ['ajustes', 'datos', 'finales', 'pos', '*', /^(v|g|b|s|sn)$/],
  ['ajustes', 'datos', 'medio', 'pos', '*', 'v'],
  ['ajustes', 'datos', 'medio', 'decisiones', '*', /^[01]$/],
  ['tarjetas', /^(aciertos|fallos)$/],
];
// Marcas que nunca empeoran (6.37.0, «Final sin red»): la mejor copa y el récord
const MEJOR = [[['ajustes', 'datos', 'finales', 'pos', '*', 'c'], Math.max], [['ajustes', 'datos', 'finales', 'pos', '*', 'r'], Math.min]];
// (6.41.0) Lo que vale un premio de «Apertura sin red»: oro, plata, bronce, medallas y, sin premio, la jugada más lejana
export const rangoPremio = x => ({ oro: 6, plata: 5, bronce: 4, 'm-oro': 3, 'm-plata': 2, 'm-bronce': 1, medalla: 1 }[x.p] || (x.k ?? (x.j ?? 0) + 1) / 100);
// Listas que son conjuntos: se unen (lo añadido en cada lado se queda; lo quitado, se quita)
const CONJUNTOS = new Set(['revisar', 'sesiones', 'hechas', 'vueltas', 'anteriores', 'etiquetas', 'conceptos', 'partidas_modelo']);
const PADRES_CONJUNTO = new Set(['recorridos']);

const encaja = (ruta, patron) => patron.length === ruta.length && patron.every((p, i) =>
  p === '*' || (p instanceof RegExp ? p.test(String(ruta[i])) : p === ruta[i]));
const esContador = ruta => CONTADORES.some(p => encaja(ruta, p));
const llevaContadores = ruta => CONTADORES.some(p => p.length > ruta.length && encaja(ruta, p.slice(0, ruta.length)));
const esConjunto = ruta => (ruta[2] === 'medio' && (ruta.at(-1) === 'partidas' || ruta.at(-1) === 'l')) || CONJUNTOS.has(ruta.at(-1)) || PADRES_CONJUNTO.has(ruta.at(-2));
const conId = arr => arr.length > 0 && arr.every(x => esObjeto(x) && x.id != null);

// b = base, l = local, s = servidor. c = { localGana, hayBase }:
// hayBase dice si se sabe cómo estaba la fila al sincronizar por última vez
// (entonces, que algo falte en la base significa que no existía).
const num = v => v == null || typeof v === 'number';
export function fusionarValor(b, l, s, ruta, c) {
  // Contadores: lo sumado en cada lado se suma (aunque los dos lleguen al mismo número)
  if (esContador(ruta) && num(l) && num(s) && num(b)) {
    if (igual(l, s) && (!c.hayBase || igual(l, b))) return l;
    return c.hayBase ? (l || 0) + (s || 0) - (b || 0) : Math.max(l || 0, s || 0);
  }
  if (typeof l === 'number' && typeof s === 'number') { const m = MEJOR.find(x => encaja(ruta, x[0])); if (m) return m[1](l, s); }
  if (igual(l, s)) {
    // Iguales en los dos lados pero con contadores dentro: cada lado sumó lo suyo
    if (c.hayBase && Array.isArray(l) && !igual(l, b) && llevaContadores(ruta)) return l.map((x, i) => fusionarValor(Array.isArray(b) ? b[i] : 0, x, s[i], [...ruta, i], c));
    if (c.hayBase && esObjeto(l) && !igual(l, b) && llevaContadores(ruta)) return fusionarObjeto(esObjeto(b) ? b : {}, l, s, ruta, c);
    return l;
  }
  if (c.hayBase) {
    if (igual(l, b)) return s;          // solo cambió en el otro dispositivo
    if (igual(s, b)) return l;          // solo cambió aquí
  }
  // Cambió en los dos lados (o no hay base con la que comparar)
  if (ruta[2] === 'sinRed' && ruta[3] === 'retos' && ruta.length === 5 && esObjeto(l) && esObjeto(s)) {   // el reto de un día: un intento entero, sin mezclar, y el mejor de los dos
    const g = c.localGana ? l : s, m = [g, l, s, l.b, s.b].filter(x => x && (x.n == null || x.n === g.n)).reduce((x, y) => (rangoPremio(y) > rangoPremio(x) ? y : x)), { b: _, ...yo } = g;
    return m === g ? yo : { ...yo, b: { p: m.p, ...(m.k ? { k: m.k } : {}), ...(m.s ? { s: m.s } : {}) } };
  }
  if (esObjeto(l) && esObjeto(s)) return fusionarObjeto(esObjeto(b) ? b : {}, l, s, ruta, c);
  if (Array.isArray(l) && Array.isArray(s)) {
    const bb = Array.isArray(b) ? b : [];
    if (llevaContadores(ruta)) return l.map((x, i) => fusionarValor(bb[i], x, s[i], [...ruta, i], c));   // [acertados, veces]
    if ((conId(l) || !l.length) && (conId(s) || !s.length)) return fusionarPorId(bb, l, s, ruta, c);
    if (esConjunto(ruta)) return fusionarConjunto(bb, l, s, c);
  }
  if (l === undefined) return c.hayBase && b !== undefined && !c.localGana ? s : c.hayBase && b !== undefined ? undefined : s;
  if (s === undefined) return c.hayBase && b !== undefined && !c.localGana ? undefined : l;
  return c.localGana ? l : s;
}

function fusionarObjeto(b, l, s, ruta, c) {
  const r = {};
  for (const k of new Set([...Object.keys(l), ...Object.keys(s)])) {
    const v = fusionarValor(b[k], l[k], s[k], [...ruta, k], c);
    if (v !== undefined) r[k] = v;
  }
  return r;
}

// Listas de elementos con id (las líneas de una apertura): elemento a elemento
function fusionarPorId(b, l, s, ruta, c) {
  const enB = c.hayBase ? new Map(b.filter(esObjeto).map(x => [x.id, x])) : new Map();
  const enL = new Map(l.map(x => [x.id, x])), enS = new Map(s.map(x => [x.id, x]));
  const quedan = new Map();
  for (const x of l) {
    if (enS.has(x.id)) quedan.set(x.id, fusionarValor(enB.get(x.id), x, enS.get(x.id), [...ruta, x.id], c));
    else if (!enB.has(x.id) || !igual(x, enB.get(x.id))) quedan.set(x.id, x);   // nuevo aquí, o borrado allí pero cambiado aquí
  }
  const res = l.filter(x => quedan.has(x.id)).map(x => quedan.get(x.id));
  s.forEach((x, i) => {
    if (enL.has(x.id)) return;
    if (enB.has(x.id) && igual(x, enB.get(x.id))) return;    // lo borraste aquí
    // nuevo en el otro dispositivo: va detrás del que lo precede allí
    let pos = res.length;
    for (let j = i - 1; j >= 0; j--) { const k = res.findIndex(y => y.id === s[j].id); if (k >= 0) { pos = k + 1; break; } }
    res.splice(pos, 0, x);
  });
  return res;
}

// Conjuntos (lista de ejercicios para revisar, sesiones…)
function fusionarConjunto(b, l, s, c) {
  const cb = new Set(c.hayBase ? b.map(canon) : []), cl = new Set(l.map(canon)), cs = new Set(s.map(canon));
  const res = l.filter(x => cs.has(canon(x)) || !cb.has(canon(x)));        // lo quitado en el otro lado, fuera
  const ya = new Set(res.map(canon));
  for (const x of s) { const c = canon(x); if (!ya.has(c) && !cl.has(c) && !cb.has(c)) { res.push(x); ya.add(c); } }
  return res;
}

// Una fila entera. No se tocan las marcas de tiempo (las pone quien guarda).
const SIN_FUSION = new Set(['editado_en', 'actualizado_en', 'user_id']);
export function fusionarFila(tabla, base, local, servidor) {
  const c = { localGana: new Date(local.editado_en || 0) > new Date(servidor.editado_en || 0), hayBase: !!base };
  base = base || {};
  const r = {};
  for (const k of new Set([...Object.keys(local), ...Object.keys(servidor)])) {
    if (SIN_FUSION.has(k)) { r[k] = k in local ? local[k] : servidor[k]; continue; }
    const v = fusionarValor(base[k], local[k], servidor[k], [tabla, k], c);
    if (v !== undefined) r[k] = v;
  }
  return r;
}

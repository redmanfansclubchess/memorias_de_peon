// =====================================================================
//  MdP · repaso.js — repetición espaciada (como Anki o Chessable)
//  Solo lógica, sin pantallas: qué tarjetas tocan hoy, cuándo vuelve
//  cada una según el resultado, la racha de días y la nota de la sesión.
//  Resultados: 'bien' · 'regular' (o se usó una pista) · 'mal'
// =====================================================================

export const SESION_NORMAL = 10;
export const SESION_RAPIDA = 5;
const MAX_INTERVALO = 180;   // días

// Fecha local en formato AAAA-MM-DD
export function hoyISO(d = new Date()) {
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
export function sumarDias(iso, n) {
  const d = new Date(iso + 'T12:00:00');
  d.setDate(d.getDate() + n);
  return hoyISO(d);
}

// Tras responder una tarjeta: cuándo vuelve y cómo cambia su «facilidad».
// Una tarjeta dominada (datos.dominada) no se pierde por un fallo suelto: ese «tropiezo»
// la trae a los 3 días y, si entonces la aciertas, recupera la mitad de su espacio.
// Solo si la vuelves a fallar deja de estar dominada y pasa a «en camino» (no a cero).
// historial: sus resultados anteriores, para saber cuándo se gana el dominio.
// (6.45.1) calculado: lo sacaste a la primera calculando o previsualizando, que es más difícil y vale más:
// vuelve a los 7 días, al 2.º queda asimilada (30), luego 90 y 180. datos.calc cuenta esos aciertos; un fallo lo pone
// a cero. Nunca acorta el plazo que tuvieras, y si aún no le tocaba no sube de escalón. Sin calcular, todo como siempre
export const PLAZOS_CALCULO = [7, 30, 90, MAX_INTERVALO];
export function planificar(tarjeta, resultado, hoy = hoyISO(), historial = [], calculado = false) {
  const t = Object.assign({ facilidad: 2.5, intervalo_dias: 0, repeticiones: 0, aciertos: 0, fallos: 0 }, tarjeta);
  const datos = { ...(tarjeta.datos || {}) };
  const tropiezo = datos.tropiezo;
  delete datos.bajada;
  if (aciertosSeguidos(historial) >= 3 && t.intervalo_dias >= DIAS_CONSOLIDADA) datos.dominada = true;   // ya lo estaba
  const calc = datos.calc || 0, previo = t.intervalo_dias;
  if (resultado === 'mal') {
    delete datos.calc;
    t.fallos += 1;
    t.facilidad = Math.max(1.3, t.facilidad - 0.2);
    if (datos.dominada && !tropiezo) {          // fallo suelto: sigue dominada, con interrogación
      datos.tropiezo = Math.max(t.intervalo_dias, DIAS_CONSOLIDADA);
      t.intervalo_dias = DIAS_TROPIEZO;
    } else if (datos.dominada) {                 // segundo fallo seguido: baja a «en camino»
      delete datos.dominada; delete datos.tropiezo;
      datos.bajada = true;
      t.repeticiones = 1;
      t.intervalo_dias = 2;
    } else {
      t.repeticiones = 0;
      t.intervalo_dias = 1;                      // vuelve mañana
    }
  } else {
    t.aciertos += 1;
    if (resultado === 'bien') {
      t.repeticiones += 1;
      t.intervalo_dias = t.repeticiones === 1 ? 1 : t.repeticiones === 2 ? 3 : Math.round(Math.max(t.intervalo_dias, 1) * t.facilidad);
      t.facilidad = Math.min(3, t.facilidad + 0.1);
    } else {                                     // regular: un tropiezo corregido o una pista
      t.repeticiones = Math.max(1, t.repeticiones);
      t.intervalo_dias = Math.max(1, Math.round(t.intervalo_dias * 1.2));
      t.facilidad = Math.max(1.3, t.facilidad - 0.15);
    }
    if (tropiezo) {                              // comprobada: recupera la mitad de su espacio
      delete datos.tropiezo;
      t.intervalo_dias = Math.max(DIAS_CONSOLIDADA, Math.round(tropiezo / 2));
    }
    if (resultado === 'bien' && calculado) {
      datos.calc = !calc ? 1 : calc + ((t.proxima || hoy) <= hoy ? 1 : 0);
      t.intervalo_dias = Math.max(t.intervalo_dias, previo, PLAZOS_CALCULO[Math.min(datos.calc, PLAZOS_CALCULO.length) - 1]);
      if (datos.calc >= 2) datos.dominada = true;
    } else if (calc && !tropiezo) t.intervalo_dias = Math.max(t.intervalo_dias, previo);   // después de calcularla, un acierto normal no la acerca
    if (!datos.dominada && aciertosSeguidos([...historial, resultado]) >= 3 && t.intervalo_dias >= DIAS_CONSOLIDADA) datos.dominada = true;
  }
  t.intervalo_dias = Math.min(t.intervalo_dias, MAX_INTERVALO);
  t.proxima = sumarDias(hoy, t.intervalo_dias);
  t.ultimo_resultado = resultado;
  t.facilidad = Math.round(t.facilidad * 100) / 100;
  t.datos = datos;
  return t;
}
const aciertosSeguidos = h => { let n = 0; for (let i = h.length - 1; i >= 0 && h[i] !== 'mal'; i--) n++; return n; };

// ¿Le toca hoy? Las falladas tocan siempre, salvo un tropiezo, que espera sus días
export const tocaHoy = (t, hoy = hoyISO()) =>
  !esNueva(t) && ((t.ultimo_resultado === 'mal' && !t.datos?.tropiezo) || (t.proxima || hoy) <= hoy);

// ¿La has hecho hoy, y bien? (su próxima fecha se contó desde hoy)
export const hechaHoy = (t, hoy = hoyISO()) => (t.ultimo_resultado === 'bien' || t.ultimo_resultado === 'regular') && t.intervalo_dias > 0 && t.proxima === sumarDias(hoy, t.intervalo_dias);

// Tarjetas que tocan hoy: primero las ya vistas que vencen (las más
// atrasadas antes), después las nuevas. Dentro de cada grupo, algo de mezcla.
export function pendientes(tarjetas, hoy = hoyISO()) {
  return tarjetas.filter(t => !t.borrado_en && (t.proxima || hoy) <= hoy);
}
export function seleccionar(tarjetas, n, hoy = hoyISO(), azar = Math.random) {
  const toca = pendientes(tarjetas, hoy);
  const vistas = toca.filter(t => t.ultimo_resultado).sort((a, b) => (a.proxima || '').localeCompare(b.proxima || '') || azar() - 0.5);
  const nuevas = toca.filter(t => !t.ultimo_resultado).sort(() => azar() - 0.5);
  return [...vistas, ...nuevas].slice(0, n);
}

// Para entrenar una apertura entera: primero lo que peor llevas
// (fallado, regular, sin estrenar y, al final, lo que sale bien), y dentro, lo que antes toca.
const PRIORIDAD = { mal: 0, regular: 1, undefined: 2, null: 2, bien: 3 };
export function ordenarParaEntrenar(tarjetas) {
  return [...tarjetas].sort((a, b) => (PRIORIDAD[a.ultimo_resultado] ?? 2) - (PRIORIDAD[b.ultimo_resultado] ?? 2)
    || String(a.proxima || '').localeCompare(String(b.proxima || '')));
}

// Nota sobre 10: bien = 1, regular = 0,5, mal = 0
export function nota(resultados) {
  if (!resultados.length) return 0;
  const p = resultados.reduce((s, r) => s + (r === 'bien' ? 1 : r === 'regular' ? 0.5 : 0), 0);
  return Math.round((p / resultados.length) * 100) / 10;
}

// Días seguidos repasando (cuenta hoy o, si aún no has repasado hoy, desde ayer)
export function racha(fechas, hoy = hoyISO()) {
  const dias = new Set(fechas);
  let d = dias.has(hoy) ? hoy : sumarDias(hoy, -1);
  let n = 0;
  while (dias.has(d)) { n++; d = sumarDias(d, -1); }
  return n;
}

// Estado de una ficha según sus tarjetas: domino · repasar · fallo · nuevo
// Cómo llevas un ejercicio: sin hacer · fallado · en camino · dominado
// (un dominado con un tropiezo sigue dominado; el que baja tras dos fallos, en camino)
export function estadoEjercicio(t, historial = []) {
  if (!t.ultimo_resultado) return 'sin';
  if (estadoTarjeta(t, historial) === 'consolidada') return 'dominado';
  return t.ultimo_resultado === 'mal' && !t.datos?.bajada ? 'fallado' : 'camino';
}
// El dominio de una ficha (o de una apertura) sale del conjunto de sus ejercicios:
//   Sin empezar · Fallo (fallas la mitad o más de lo hecho)
//   La domino (75 % de lo hecho dominado y hecho al menos 2 de cada 3) · En proceso (lo demás)
// Lo que no has hecho nunca cuenta como fallo. Si la ficha no tiene ejercicios, cuenta su tarjeta.
export const DOMINIO_MIN = 0.75;
export function dominio(tarjetas, historiales = new Map()) {
  const vivas = tarjetas.filter(t => !t.borrado_en);
  const ej = vivas.some(t => t.tipo !== 'concepto') ? vivas.filter(t => t.tipo !== 'concepto') : vivas;
  const n = { total: ej.length, dominado: 0, camino: 0, fallado: 0, sin: 0, porRevisar: 0 };
  for (const t of ej) { n[estadoEjercicio(t, historiales.get(t.id) || [])]++; if (t.datos?.tropiezo) n.porRevisar++; }
  n.hechos = n.dominado + n.camino + n.fallado;
  n.estado = !n.hechos ? 'nuevo'
    : n.fallado >= n.hechos / 2 ? 'fallo'
    : n.dominado / n.hechos >= DOMINIO_MIN && n.hechos >= Math.ceil(n.total * 2 / 3) ? 'domino'
    : 'repasar';
  return n;
}
export const estadoDe = (tarjetas, historiales) => dominio(tarjetas, historiales).estado;

// En la base de datos el «regular» se guarda como 'dudoso'
export const resultadoBD = r => (r === 'regular' ? 'dudoso' : r);

// =====================================================================
//  TANDAS (v5.6): Repasar 10 = 2 nuevas + 4 falladas + 4 de consolidación
//                 Repasar 5  = 1 nueva  + 2 falladas + 2 de consolidación
//                 Explorar   = 3 inéditas
//  · Nueva = nunca se te ha presentado. Deja de serlo al mostrarse
//    (datos.descubiertaEn), aciertes, falles o salgas a medias.
//  · Falladas: su último resultado fue «mal». Vuelven pronto, en la tanda
//    siguiente, aunque aún no «toquen» (nunca dentro de la misma tanda).
//  · Consolidación: las que tocan hoy (las más atrasadas antes). Si faltan,
//    se adelantan las que antes tocarían (nunca las que ya has hecho bien hoy). Si aun así faltan, la tanda es
//    completa con más nuevas y, si tampoco quedan, es más corta (y la app lo
//    dice); nunca se repite una tarjeta.
//  · Por nivel (6.35.0), si se sabe tu Elo: Repasar 10 = 2 fáciles, 6 de tu nivel y 2 difíciles; Repasar 5 = 1, 3 y 1.
//    Lo fallado que toca sale siempre, sea del nivel que sea. Ver js/niveles.js
//  · Variedad: se reparte entre aperturas y fichas, y no se repite lo de
//    la tanda anterior salvo lo fallado.
// =====================================================================
export const esNueva = t => !t.ultimo_resultado && !t.datos?.descubiertaEn && !t.datos?.aprendida;

// Estado de aprendizaje de una tarjeta (historial = sus resultados, del más antiguo al más reciente)
//   nueva · descubierta · aprendiendo · consolidada
// Consolidada: 3 aciertos seguidos (un «regular» por pista cuenta) e intervalo de 21 días o más
export const DIAS_CONSOLIDADA = 21;
const DIAS_TROPIEZO = 3;
export function estadoTarjeta(t, historial = []) {
  if (esNueva(t)) return 'nueva';
  if (!t.ultimo_resultado) return 'descubierta';
  if (t.datos?.dominada) return 'consolidada';   // un tropiezo no se la quita
  return aciertosSeguidos(historial) >= 3 && (t.intervalo_dias || 0) >= DIAS_CONSOLIDADA ? 'consolidada' : 'aprendiendo';
}

const barajar = (l, azar) => l.map(x => [azar(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
// Toma m de la lista respetando su orden de prioridad pero repartiendo entre grupos
function repartir(lista, m, grupo) {
  const porGrupo = new Map();
  for (const t of lista) { const g = grupo(t); if (!porGrupo.has(g)) porGrupo.set(g, []); porGrupo.get(g).push(t); }
  const colas = [...porGrupo.values()], r = [];
  while (r.length < m && colas.some(c => c.length)) for (const c of colas) { if (c.length && r.length < m) r.push(c.shift()); }
  return r;
}
// Intercala dos listas y coloca las nuevas repartidas (nunca la primera)
function intercalar(a, b, nuevas, grupo) {
  const r = [];
  for (let i = 0; i < Math.max(a.length, b.length); i++) { if (a[i]) r.push(a[i]); if (b[i]) r.push(b[i]); }
  const total = r.length + nuevas.length;
  nuevas.forEach((t, k) => r.splice(Math.min(r.length, Math.max(1, Math.round((k + 1) * total / (nuevas.length + 1)) - 1)), 0, t));
  for (let i = 1; i < r.length; i++) {   // evita dos seguidas del mismo tema si se puede
    if (grupo(r[i]) !== grupo(r[i - 1])) continue;
    const j = r.findIndex((x, k) => k > i && grupo(x) !== grupo(r[i - 1]));
    if (j > 0) [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

// Una tanda de repaso. conFicha: reserva un hueco para una ficha (la tarjeta de leerla y
// decir si te la sabes), que si no casi nunca sale entre tantas líneas y ejercicios.
export function seleccionarTanda(tarjetas, n, { hoy = hoyISO(), azar = Math.random, grupo = t => t.tipo, recientes = new Set(), conFicha = false, nivel = null, propios = [] } = {}) {
  let vivas = tarjetas.filter(t => !t.borrado_en);
  // (6.40.0) propios: los errores de tus partidas que tienen su hueco en esta tanda (elegirPropios). Van además de
  // las nuevas de siempre: son parte de la tanda, pero no gastan el cupo de nuevas
  const enTotal = n; if (propios.length) { const ya = new Set(propios.map(t => t.id)); vivas = vivas.filter(t => !ya.has(t.id)); n -= propios.length; }
  const conPropios = l => { const L = l.length + propios.length; propios.forEach((t, k) => l.splice(Math.min(l.length, Math.round((k + 1) * L / (propios.length + 1))), 0, t)); return l; };
  // (6.37.0) Lo que ya has hecho bien hoy no vuelve hoy: antes, al adelantar trabajo, salía lo de mañana, que era lo recién acertado
  const quedan = vivas.filter(t => !hechaHoy(t, hoy)); if (quedan.length >= n) vivas = quedan;
  const porFecha = (a, b) => String(a.proxima || hoy).localeCompare(String(b.proxima || hoy)) || azar() - 0.5;
  // La ficha reservada: la fallada o la que toca antes; si no, una nueva; si no, la más próxima
  let ficha = null;
  if (conFicha) {
    const fichas = vivas.filter(t => t.tipo === 'concepto' && !recientes.has(t.id));
    ficha = fichas.filter(t => tocaHoy(t, hoy)).sort(porFecha)[0] || barajar(fichas.filter(esNueva), azar)[0]
      || fichas.filter(t => !esNueva(t)).sort(porFecha)[0] || null;
    if (ficha) { vivas = vivas.filter(t => t !== ficha); n -= 1; }
  }
  const kNuevas = Math.min(n, ficha && esNueva(ficha) ? Math.max(0, Math.round(enTotal / 5) - 1) : Math.max(1, Math.round(enTotal / 5)));   // 10 → 2 · 5 → 1
  const nKFall = Math.floor((n - kNuevas) / 2);
  const nuevasDisp = barajar(vivas.filter(esNueva), azar);
  const vistas = vivas.filter(t => !esNueva(t));
  const falladas = barajar(vistas.filter(t => t.ultimo_resultado === 'mal' && tocaHoy(t, hoy)), azar).sort(porFecha);
  const tocan = vistas.filter(t => t.ultimo_resultado !== 'mal' && (t.proxima || hoy) <= hoy);
  const consolidar = [...barajar(tocan.filter(t => !recientes.has(t.id)), azar).sort(porFecha), ...tocan.filter(t => recientes.has(t.id))];
  if (nivel) return porNivel();
  const nuevas = repartir(nuevasDisp, kNuevas, grupo);
  const resto = n - nuevas.length;
  let F = repartir(falladas, Math.min(nKFall, resto), grupo);
  let C = repartir(consolidar, resto - F.length, grupo);
  if (F.length + C.length < resto) F = F.concat(repartir(falladas.filter(t => !F.includes(t)), resto - F.length - C.length, grupo));
  // (6.38.0) Los huecos, con más nuevas: lo que aún no toca no se adelanta (era lo que se repetía de un día para otro).
  // Solo cuando ya no queda ninguna nueva se adelantan las que antes tocarían
  const huecos = resto - F.length - C.length;
  if (huecos > 0) nuevas.push(...repartir(nuevasDisp.filter(t => !nuevas.includes(t)), huecos, grupo));
  if (F.length + C.length + nuevas.length < n) {
    const usadas = new Set([...F, ...C]), adelantar = vistas.filter(t => !usadas.has(t)).sort((a, b) => (recientes.has(a.id) - recientes.has(b.id)) || porFecha(a, b));
    C = C.concat(repartir(adelantar, n - F.length - C.length - nuevas.length, grupo));
  }
  const sesion = intercalar(F, C, nuevas, grupo);
  if (ficha) sesion.splice(Math.max(1, Math.floor(sesion.length / 2)), 0, ficha);   // nunca la primera
  const nNuevas = nuevas.length + (ficha && esNueva(ficha) ? 1 : 0);
  return { sesion: conPropios(sesion), nuevas: nNuevas, faltanNuevas: Math.max(0, kNuevas + (ficha && esNueva(ficha) ? 1 : 0) - nNuevas), conFicha: !!ficha };

  // La tanda por niveles. Primero, lo fallado que toca; después se llenan los cupos: con lo nuevo (sus 2 o 1), lo que toca
  // y, si a un cupo no le queda nada que toque, más nuevas. Los huecos que sobren, con lo más cercano a tu nivel.
  function porNivel() {
    const borde = Math.max(1, Math.round(enTotal / 5)), cupo = { f: borde, d: borde, s: Math.max(0, n - 2 * borde) };
    const elegidas = [], usadas = new Set(); let conNuevas = 0;
    const mete = t => { elegidas.push(t); usadas.add(t); const k = nivel(t); if (cupo[k] > 0) cupo[k]--; if (esNueva(t)) conNuevas++; };
    const llena = (lista, tope, vale) => { for (const t of repartir(lista.filter(x => !usadas.has(x)), lista.length, grupo)) { if (elegidas.length >= n || tope <= 0) return; if (vale(t)) { mete(t); tope--; } } };
    const hay = t => cupo[nivel(t)] > 0, cerca = t => nivel(t) !== 'x', todo = () => true;
    llena(falladas, nKFall, todo);
    // Lo nuevo, primero donde menos toca: así los cupos se llenan sin pasarse de nuevas
    const tocanDe = { f: 0, s: 0, d: 0, x: 0 }; for (const t of consolidar) tocanDe[nivel(t)]++;
    llena([...nuevasDisp].sort((a, b) => (tocanDe[nivel(a)] > 0) - (tocanDe[nivel(b)] > 0)), kNuevas, hay);
    llena(consolidar, n, hay); llena(nuevasDisp, n, hay);
    llena(falladas, n, todo); llena(consolidar, n, cerca); llena(nuevasDisp, n, cerca); llena([...consolidar, ...nuevasDisp], n, todo);
    // (6.38.0) Lo que aún no toca, solo si ya no queda nada nuevo
    llena(vistas.filter(t => !tocan.includes(t)).sort((a, b) => (recientes.has(a.id) - recientes.has(b.id)) || porFecha(a, b)), n, todo);
    const F = elegidas.filter(t => !esNueva(t) && t.ultimo_resultado === 'mal'), C = elegidas.filter(t => !esNueva(t) && t.ultimo_resultado !== 'mal'), N = elegidas.filter(esNueva);
    const sesion = intercalar(F, C, N, grupo); if (ficha) sesion.splice(Math.max(1, Math.floor(sesion.length / 2)), 0, ficha);
    const nn = conNuevas + (ficha && esNueva(ficha) ? 1 : 0);
    return { sesion: conPropios(sesion), nuevas: nn, faltanNuevas: Math.max(0, kNuevas + (ficha && esNueva(ficha) ? 1 : 0) - nn), conFicha: !!ficha };
  }
}

// (6.40.0) TUS ERRORES EN CADA TANDA: k tarjetas de errores de tus partidas. Primero lo que toca (lo fallado delante),
// después lo que aún no has practicado. Lo que falte lo pone la app convirtiendo errores nuevos; y solo si ya no
// queda ninguno (adelantar), se adelanta el que antes tocaría. Se reparten entre partidas distintas si se puede
export function elegirPropios(tarjetas, k, { hoy = hoyISO(), azar = Math.random, recientes = new Set(), grupo = t => t.id, adelantar = false } = {}) {
  const l = tarjetas.filter(t => !t.borrado_en && !hechaHoy(t, hoy)), fecha = t => String(t.proxima || hoy);
  const toca = barajar(l.filter(t => tocaHoy(t, hoy)), azar).sort((a, b) => (recientes.has(a.id) - recientes.has(b.id)) || (b.ultimo_resultado === 'mal') - (a.ultimo_resultado === 'mal') || fecha(a).localeCompare(fecha(b)));
  const nuevas = barajar(l.filter(esNueva), azar), luego = adelantar ? l.filter(t => !toca.includes(t) && !esNueva(t)).sort((a, b) => fecha(a).localeCompare(fecha(b))) : [];
  const r = []; for (const g of [toca, nuevas, luego]) if (r.length < k) r.push(...repartir(g, k - r.length, grupo));
  return r;
}

export function seleccionarExplorar(tarjetas, n = 3, { azar = Math.random, grupo = t => t.tipo } = {}) {
  const nuevas = barajar(tarjetas.filter(t => !t.borrado_en && esNueva(t)), azar);
  // primero variedad de áreas (líneas, fichas y ejemplos, partidas) y, dentro, de temas
  const porArea = repartir(nuevas, nuevas.length, t => t.tipo === 'linea' ? 'linea' : t.tipo === 'momento' ? 'momento' : 'concepto');
  const elegidas = [], temas = new Set();
  for (const t of porArea) if (elegidas.length < n && !temas.has(grupo(t))) { elegidas.push(t); temas.add(grupo(t)); }
  for (const t of porArea) if (elegidas.length < n && !elegidas.includes(t)) elegidas.push(t);
  return { sesion: elegidas, quedan: nuevas.length };
}

// «1 línea»: una línea de apertura al azar, pero con sentido: primero las falladas,
// después las que tocan hoy y, si no hay, una nueva. Nunca la misma que la última vez
// (salvo que sea la única).
export function elegirLinea(tarjetas, { hoy = hoyISO(), azar = Math.random, ultima = null } = {}) {
  const ls = tarjetas.filter(t => t.tipo === 'linea' && !t.borrado_en);
  const otras = ls.filter(t => t.id !== ultima);
  const grupos = [
    otras.filter(t => t.ultimo_resultado === 'mal'),
    otras.filter(t => !esNueva(t) && t.ultimo_resultado !== 'mal' && (t.proxima || hoy) <= hoy),
    otras.filter(esNueva),
    otras, ls,
  ];
  const g = grupos.find(x => x.length);
  return g ? g[Math.floor(azar() * g.length)] : null;
}

// =====================================================================
//  MdP · datos.js
//  Primero se guarda en el dispositivo (IndexedDB) y después se sube a
//  Supabase. Funciona sin conexión; al volver la cobertura, sincroniza.
//  Regla: si dos dispositivos cambian lo mismo, se JUNTAN los cambios
//  (fusion.js): nada de lo hecho en uno se pierde por lo hecho en otro.
// =====================================================================
import { REGALO } from './modo.js';   // primero: en la versión de regalo separa lo guardado en el navegador
import { fusionarFila } from './fusion.js';
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/+esm';

const SUPABASE_URL = 'https://clndogohdtigsvsxguuq.supabase.co';
const SUPABASE_KEY = 'sb_publishable_g3vpBbSnCs68v56UOQvHTQ_CH4n7ysM';
// ---------------------------------------------------------------------
//  COBERTURA: con señal débil, la app funciona como sin conexión.
//  · Cada petición a Supabase tiene un tiempo máximo (no se queda colgada).
//  · Antes de sincronizar se prueba la conexión: 3 intentos de 5 s como mucho.
//    Si fallan los 3, «cobertura débil»: 10 minutos sin volver a intentarlo
//    (sin gastar batería ni datos). El botón de sincronizar lo fuerza cuando quieras.
//  · «Modo sin conexión» (manual, para el monte): ni un intento hasta que lo quites.
// ---------------------------------------------------------------------
const ESPERA_PRUEBA = 5000, ESPERA_DATOS = 25000, PAUSA_DEBIL = 10 * 60 * 1000;
export const red = (() => { try { return { manual: false, debilHasta: 0, ...JSON.parse(localStorage.getItem('mdp-red') || '{}') }; } catch { return { manual: false, debilHasta: 0 }; } })();
const guardarRed = () => { try { localStorage.setItem('mdp-red', JSON.stringify(red)); } catch { /* sin almacenamiento */ } };
export const coberturaDebil = () => !red.manual && red.debilHasta > Date.now();
export const hayRed = () => navigator.onLine && !red.manual && !coberturaDebil();
export function ponerModoSinConexion(si) { red.manual = !!si; if (!si) red.debilHasta = 0; guardarRed(); avisar('sync'); }
function conLimite(ms) {
  return (url, op = {}) => {
    const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
    if (op.signal) op.signal.addEventListener('abort', () => c.abort());
    return fetch(url, { ...op, signal: c.signal }).finally(() => clearTimeout(t));
  };
}
// En la versión de regalo no hay nube: ni se crea la conexión
export const sb = REGALO ? null : createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: 'mdp-sesion' },
  global: { fetch: conLimite(ESPERA_DATOS) },
});
// ¿Responde Supabase? Una petición mínima, hasta 3 veces, 5 s cada una
async function probarConexion() {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await conLimite(ESPERA_PRUEBA)(`${SUPABASE_URL}/auth/v1/health`, { headers: { apikey: SUPABASE_KEY } });
      if (r.status < 500) { red.debilHasta = 0; guardarRed(); return true; }
    } catch { /* sin respuesta a tiempo */ }
    if (i < 2) await new Promise(r => setTimeout(r, 1500));
  }
  red.debilHasta = Date.now() + PAUSA_DEBIL; guardarRed(); avisar('sync');
  return false;
}

export const TABLAS = [
  'ajustes', 'bloques', 'clases', 'conceptos', 'enlaces_conceptos', 'ejemplos',
  'notas_rapidas', 'glosario', 'tecnicas', 'tarjetas', 'registro_repaso',
  'preguntas_maestro', 'repertorio', 'partidas', 'momentos', 'libros',
];
// Tablas que llegaron después: si aún no existen en Supabase (falta el SQL),
// la sincronización sigue con las demás y la app avisa en su pantalla.
const OPCIONALES = new Set(['libros']);
// Si a Supabase le falta una columna nueva, se dice qué SQL ejecutar (no un error técnico)
const errorClaro = (t, e) => {
  const col = /Could not find the '([^']+)' column/i.exec(e.message || '');
  return new Error(col ? `A Supabase le falta la columna «${col[1]}» en «${t}». Ejecuta en Supabase el SQL de actualización más reciente que te di (o la instalación completa) y vuelve a sincronizar.` : `${t}: ${e.message}`);
};
const faltaTabla = m => /does not exist|PGRST20[45]|Could not find the table|schema cache/i.test(m || '');
const clave = t => (t === 'ajustes' ? 'user_id' : 'id');

// ---------------------------------------------------------------------
//  IndexedDB mínimo
// ---------------------------------------------------------------------
let dbp;
function abrir() {
  if (!dbp) dbp = new Promise((ok, mal) => {
    const r = indexedDB.open(REGALO ? 'mdp-regalo' : 'mdp', 3);
    r.onupgradeneeded = () => {
      const d = r.result;
      for (const t of TABLAS) if (!d.objectStoreNames.contains(t)) d.createObjectStore(t, { keyPath: clave(t) });
      if (!d.objectStoreNames.contains('_meta')) d.createObjectStore('_meta');
      if (!d.objectStoreNames.contains('_base')) d.createObjectStore('_base');
    };
    r.onsuccess = () => { r.result.onclose = () => { dbp = null; }; ok(r.result); };
    r.onerror = () => { dbp = null; mal(r.error); };
  });
  return dbp;
}
// Safari puede cerrar la base por su cuenta (al volver de segundo plano, por ejemplo): se abre otra vez y se repite, sin perder nada
async function idb(tienda, modo, fn, repetir = true) {
  const d = await abrir();
  try { return await enBase(d, tienda, modo, fn); } catch (e) {
    if (!repetir || !['InvalidStateError', 'AbortError', 'UnknownError'].includes(e?.name)) throw e;
    dbp = null; return idb(tienda, modo, fn, false);
  }
}
function enBase(d, tienda, modo, fn) {
  return new Promise((ok, mal) => {
    const tx = d.transaction(tienda, modo);
    const res = fn(tx.objectStore(tienda));
    tx.oncomplete = () => ok(res && 'result' in res ? res.result : undefined);
    tx.onerror = () => mal(tx.error);
    tx.onabort = () => mal(tx.error || new DOMException('Cerrada', 'AbortError'));
  });
}
const metaLeer = k => idb('_meta', 'readonly', s => s.get(k));
const metaPoner = (k, v) => idb('_meta', 'readwrite', s => s.put(v, k));
// «Base»: cómo estaba una fila la última vez que se sincronizó, antes de cambiarla
// aquí. Solo existe mientras el cambio está por subir; sirve para juntarlo con
// lo que otro dispositivo haya cambiado mientras tanto.
const baseLeer = (t, id) => idb('_base', 'readonly', s => s.get(t + ':' + id));
const basePoner = (t, id, f) => idb('_base', 'readwrite', s => s.put(f, t + ':' + id));
const baseQuitar = (t, id) => idb('_base', 'readwrite', s => s.delete(t + ':' + id));

// ---------------------------------------------------------------------
//  Memoria: todo se carga al abrir la app (son textos, ocupan poco)
// ---------------------------------------------------------------------
// Cada tabla recuerda su lista de filas vivas hasta que algo cambia: con miles de ejercicios, rehacerla
// en cada consulta frenaba las pantallas
class Tabla extends Map {
  set(k, f) { this.vivas = null; return super.set(k, f); }
  delete(k) { this.vivas = null; return super.delete(k); }
  clear() { this.vivas = null; super.clear(); }
  lista() { return (this.vivas ||= [...this.values()].filter(f => !f.borrado_en)).slice(); }
}
const mem = Object.fromEntries(TABLAS.map(t => [t, new Tabla()]));
const oyentes = new Set();
export const alCambiar = fn => { oyentes.add(fn); return () => oyentes.delete(fn); };
let nCambios = 0;
export const cambios = () => nCambios;   // sube con cada cambio: lo que se calcula una vez vale hasta el siguiente
const avisar = motivo => { nCambios++; oyentes.forEach(fn => { try { fn(motivo); } catch (e) { console.error(e); } }); };

export async function cargarLocal() {
  for (const t of TABLAS) {
    const filas = await idb(t, 'readonly', s => s.getAll());
    mem[t] = new Tabla((filas || []).map(f => [f[clave(t)], f]));
  }
}

export async function borrarTodoLocal() {
  for (const t of [...TABLAS, '_meta', '_base']) await idb(t, 'readwrite', s => s.clear());
  for (const t of TABLAS) mem[t].clear();
}

export const lista = t => mem[t].lista();
// Lo que sale de una o varias tablas (un índice, una lista por ficha…) se calcula una vez y vale hasta que
// alguna de ellas cambia: const x = recordar(['ejemplos'], () => …); x()
export function recordar(tablas, hacer) {
  let de = null, valor;
  return () => {
    const ahora = tablas.map(t => { const m = mem[t]; m.lista(); return m.vivas; });
    if (!de || ahora.some((x, k) => x !== de[k])) { valor = hacer(); de = ahora; }
    return valor;
  };
}
export const obtener = (t, id) => { const f = mem[t].get(id); return f && !f.borrado_en ? f : null; };
export const obtenerAunBorrado = (t, id) => mem[t].get(id) || null;
export const buscarFila = (t, fn) => [...mem[t].values()].find(fn) || null;

export const nuevoId = () => (crypto.randomUUID ? crypto.randomUUID()
  : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = (Math.random() * 16) | 0; return (c === 'x' ? r : (r & 3) | 8).toString(16);
    }));

let usuarioId = null;
export const ponerUsuario = id => { usuarioId = id; };

// Cuándo se añadió algo a tu cuaderno (para «Nuevo» en Mi cuaderno; SQL v17)
const CON_CREADO = new Set(['conceptos', 'ejemplos', 'momentos', 'partidas', 'repertorio', 'clases']);
export async function guardar(t, fila) {
  const k = clave(t);
  if (!fila[k]) fila[k] = t === 'ajustes' ? usuarioId : nuevoId();
  // Primer cambio desde la última sincronización: se aparta cómo estaba (la base)
  const previo = mem[t].get(fila[k]);
  if (previo && !previo._pendiente && !fila._pendiente) {
    const enDisco = await idb(t, 'readonly', s => s.get(fila[k]));
    if (enDisco && !enDisco._pendiente) await basePoner(t, fila[k], enDisco);
  }
  if (CON_CREADO.has(t) && !fila.creado_en && !mem[t].has(fila[k])) fila.creado_en = new Date().toISOString();
  if (usuarioId) fila.user_id = usuarioId;
  fila.editado_en = new Date().toISOString();
  fila._pendiente = 1;
  mem[t].set(fila[k], fila);
  await idb(t, 'readwrite', s => s.put(fila));
  avisar('local');
  programarSubida();
  return fila;
}

// Muchas filas de golpe (tarjetas nuevas, por ejemplo): una sola escritura en el dispositivo
export async function guardarVarios(t, filas) {
  const ahora = new Date().toISOString();
  for (const f of filas) {
    if (!f[clave(t)]) f[clave(t)] = nuevoId();
    const previo = mem[t].get(f[clave(t)]);
    if (previo && !previo._pendiente && !f._pendiente) {
      const enDisco = await idb(t, 'readonly', s => s.get(f[clave(t)]));
      if (enDisco && !enDisco._pendiente) await basePoner(t, f[clave(t)], enDisco);
    }
    if (CON_CREADO.has(t) && !f.creado_en && !previo) f.creado_en = ahora;
    if (usuarioId) f.user_id = usuarioId;
    f.editado_en = ahora; f._pendiente = 1;
    mem[t].set(f[clave(t)], f);
  }
  await idb(t, 'readwrite', s => { for (const f of filas) s.put(f); });
  avisar('local');
  programarSubida();
}

export async function borrar(t, id) {
  const f = mem[t].get(id);
  if (!f) return;
  f.borrado_en = new Date().toISOString();
  mem[t].vivas = null;
  await guardar(t, f);
}

export const pendientes = () => (REGALO ? 0 : TABLAS.reduce((n, t) => n + [...mem[t].values()].filter(f => f._pendiente).length, 0));

// ---------------------------------------------------------------------
//  Sincronización con Supabase
// ---------------------------------------------------------------------
export const estadoSync = { enCurso: false, ultima: null, error: null, detalle: null, faltan: new Set() };
let temporizador = null;
let subidaAutomatica = true;
export const ponerSubidaAutomatica = si => { subidaAutomatica = !!si; };

function programarSubida() {
  if (!subidaAutomatica) return;
  clearTimeout(temporizador);
  temporizador = setTimeout(() => sincronizar().catch(() => {}), 4000);
}

// Al salir de la app (cambias de app, bloqueas el móvil, cierras la pestaña):
// lo que quede por subir se sube ya, sin esperar. Sin cobertura, se queda guardado aquí.
export function subirAlSalir() {
  if (!pendientes()) return;
  clearTimeout(temporizador);
  sincronizar().catch(() => {});
}

const limpiar = f => Object.fromEntries(Object.entries(f).filter(([k]) => !k.startsWith('_')));
// Columnas «not null» con valor por defecto en la base de datos (las de mdp_instalacion_completa.sql).
// Un null en ellas (de una copia o de un archivo de ejemplos) haría fallar la subida:
// se cambia por su valor por defecto. HOY: lo pone la base de datos (se quita la clave).
const HOY = Symbol('hoy');
const POR_DEFECTO = {
  ajustes: { datos: {} },
  bloques: { color: 'violeta', orden: 0, activo: true },
  clases: { fecha: HOY },
  conceptos: { etiquetas: [], estado: 'nuevo', origen: 'propio', orden: 0, publico: false },
  ejemplos: { fen_inicial: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', orientacion: 'white', es_ejercicio: false, orden: 0, ply_pregunta: 0, desde_inicio: false },
  notas_rapidas: { procesada: false },
  tecnicas: { estado: 'nuevo', orden: 0 },
  tarjetas: { ply: 0, facilidad: 2.5, intervalo_dias: 0, repeticiones: 0, proxima: HOY, aciertos: 0, fallos: 0, datos: {} },
  registro_repaso: { fecha: HOY },
  preguntas_maestro: { respondida: false },
  repertorio: { partidas_modelo: [], rol: 'principal', lineas: [], conceptos: [], revisada: false, estado: 'nuevo', orden: 0 },
  partidas: { origen: 'lichess', clase: 'mia', analizada: false, apertura_vista: false },
  momentos: { tipo: 'clave', es_ejercicio: false },
};
// Columnas de número entero en la base de datos: un decimal (93.1, de un archivo preparado fuera)
// haría fallar toda la subida. Se redondea aquí, al restaurar y al subir.
const ENTEROS = ['orden', 'ply', 'ply_pregunta'];
function sinNulos(t, f) {
  for (const k of ENTEROS) if (typeof f[k] === 'number' && !Number.isInteger(f[k])) f[k] = Math.round(f[k]);
  const def = POR_DEFECTO[t];
  if (!def) return f;
  for (const [k, v] of Object.entries(def)) {
    if (k in f && f[k] != null) continue;
    if (!(k in f)) continue;                 // si no viene, la base de datos ya pone su valor
    if (v === HOY) delete f[k]; else f[k] = typeof v === 'object' ? structuredClone(v) : v;
  }
  return f;
}
const firmaColumnas = f => Object.keys(f).sort().join(',');
function tramosIguales(filas) {
  const tramos = [];
  for (const f of filas) {
    const ultimo = tramos[tramos.length - 1];
    if (ultimo && firmaColumnas(ultimo[0]) === firmaColumnas(f)) ultimo.push(f); else tramos.push([f]);
  }
  return tramos;
}

// forzar: lo pide el usuario (botón de sincronizar): se salta la pausa por cobertura débil
export async function sincronizar({ forzar = false } = {}) {
  if (REGALO) return false;   // sin nube: todo está en el dispositivo
  if (estadoSync.enCurso || reiniciando || !navigator.onLine || red.manual) return false;
  if (coberturaDebil() && !forzar) return false;
  estadoSync.enCurso = estadoSync.probando = true; avisar('sync');
  const vale = await probarConexion();
  estadoSync.enCurso = estadoSync.probando = false; avisar('sync');
  if (!vale) return false;
  const { data: { session } } = await sb.auth.getSession();
  if (!session) { estadoSync.error = 'Entra de nuevo para sincronizar'; avisar('sync'); return false; }
  estadoSync.enCurso = true; estadoSync.error = null; estadoSync.detalle = null; estadoSync.juntadas = 0; avisar('sync');
  try {
    // 0) Si empezaste de cero en otro dispositivo, este se vacía antes de subir nada
    const vaciado = await comprobarReinicio();
    // 1) Subir lo pendiente (en orden: primero los padres, por las referencias).
    //    Antes, lo que otro dispositivo haya cambiado en esas mismas filas se junta con lo de aquí.
    for (const t of TABLAS) {
      if (!await juntarConServidor(t)) continue;
      const filas = [...mem[t].values()].filter(f => f._pendiente);
      if (t === 'bloques') filas.sort((a, b) => (a.padre_id ? 1 : 0) - (b.padre_id ? 1 : 0));
      for (let i = 0; i < filas.length; i += 200) {
        const lote = filas.slice(i, i + 200);
        // Un upsert con filas de columnas distintas rellena con null las que faltan
        // (y choca con las columnas «not null»): se sube en tramos de filas con las mismas columnas,
        // sin cambiar el orden (los bloques padre siguen yendo antes que sus hijos)
        let falta = false;
        const aceptada = new Map();   // lo que de verdad quedó guardado en Supabase
        for (const tramo of tramosIguales(lote.map(f => sinNulos(t, limpiar(f))))) {
          const { data, error } = await sb.from(t).upsert(tramo, { onConflict: clave(t) }).select(clave(t) + ',editado_en');
          if (error && OPCIONALES.has(t) && faltaTabla(error.message)) { estadoSync.faltan.add(t); falta = true; break; }
          if (error) throw errorClaro(t, error);
          for (const r of data || []) aceptada.set(r[clave(t)], new Date(r.editado_en).getTime());
        }
        if (falta) break;   // se queda pendiente hasta que exista la tabla
        for (const f of lote) {
          const actual = mem[t].get(f[clave(t)]);
          // Si otro dispositivo subió algo más nuevo justo a la vez, Supabase se quedó con lo suyo:
          // esto sigue por subir y en la próxima sincronización se junta
          const guardada = aceptada.get(f[clave(t)]);
          if (guardada != null && guardada !== new Date(f.editado_en).getTime()) { programarSubida(); continue; }
          if (actual && actual.editado_en === f.editado_en) {
            delete actual._pendiente; delete actual._sinFusion;
            await idb(t, 'readwrite', s => s.put(actual));
            await baseQuitar(t, f[clave(t)]);
          }
        }
      }
    }
    // 2) Bajar lo nuevo de otros dispositivos
    // Una vez (6.18.0): bajada completa desde cero, para recuperar filas que el orden de antes
    // (solo por actualizado_en, con empates en los cortes de 1000) pudo saltarse
    const completa = !(await metaLeer('bajada_completa_6180'));
    if (completa) for (const t of TABLAS) await metaPoner('cursor_' + t, null);
    let nuevos = 0;
    for (const t of TABLAS) {
      const cursor = (await metaLeer('cursor_' + t)) || '1970-01-01T00:00:00Z';
      const desde = new Date(new Date(cursor).getTime() - 5000).toISOString();
      let maximo = cursor, inicio = 0;
      for (;;) {
        const { data, error } = await sb.from(t).select('*').gt('actualizado_en', desde)
          .order('actualizado_en').order(clave(t)).range(inicio, inicio + 999);   // 2.º orden: sin empates, ninguna fila se salta ni se repite
        if (error && OPCIONALES.has(t) && faltaTabla(error.message)) { estadoSync.faltan.add(t); break; }
        if (error) throw new Error(`${t}: ${error.message}`);
        estadoSync.faltan.delete(t);
        for (const r of data) {
          const local = mem[t].get(r[clave(t)]);
          // Lo cambiado aquí y aún sin subir no se pisa: se junta en la próxima subida
          if (local && local._pendiente) { programarSubida(); continue; }
          const mismaVersion = local && new Date(local.editado_en).getTime() === new Date(r.editado_en).getTime();
          if (!mismaVersion) nuevos++;
          mem[t].set(r[clave(t)], r);
          await idb(t, 'readwrite', s => s.put(r));
          if (r.actualizado_en > maximo) maximo = r.actualizado_en;
        }
        if (data.length < 1000) break;
        inicio += 1000;
      }
      await metaPoner('cursor_' + t, maximo);
    }
    if (completa) await metaPoner('bajada_completa_6180', '1');
    estadoSync.ultima = new Date();
    await metaPoner('ultima_sync', estadoSync.ultima.toISOString());
    if (nuevos || vaciado || estadoSync.juntadas) avisar('datos');
    return true;
  } catch (e) {
    console.error(e);
    estadoSync.detalle = String(e.message || e);
    // Si se cortó por tiempo (cobertura débil), no es un error: se reintenta en 10 minutos
    if (/abort|Failed to fetch|NetworkError|Load failed/i.test(estadoSync.detalle)) { red.debilHasta = Date.now() + PAUSA_DEBIL; guardarRed(); estadoSync.error = null; return false; }
    estadoSync.error = navigator.onLine ? 'No se pudo sincronizar: ' + traducirError(estadoSync.detalle) : 'Sin conexión';
    return false;
  } finally {
    estadoSync.enCurso = false;
    avisar('sync');
  }
}

// Trae del servidor las filas que vas a subir y, si otro dispositivo las cambió
// después de tu última sincronización, junta los dos cambios (fusion.js).
// Devuelve false si la tabla aún no existe en Supabase.
async function juntarConServidor(t) {
  const k = clave(t);
  const filas = [...mem[t].values()].filter(f => f._pendiente && !f._sinFusion);
  for (let i = 0; i < filas.length; i += 100) {
    const lote = filas.slice(i, i + 100);
    const { data, error } = await sb.from(t).select('*').in(k, lote.map(f => f[k]));
    if (error && OPCIONALES.has(t) && faltaTabla(error.message)) { estadoSync.faltan.add(t); return false; }
    if (error) throw errorClaro(t, error);
    for (const srv of data || []) {
      const local = mem[t].get(srv[k]);
      if (!local || !local._pendiente) continue;
      const base = await baseLeer(t, srv[k]);
      const tSrv = new Date(srv.editado_en).getTime();
      if (base ? tSrv <= new Date(base.editado_en).getTime() : tSrv <= new Date(local.editado_en).getTime()) continue;   // nadie más la cambió
      const junta = fusionarFila(t, base ? limpiar(base) : null, limpiar(local), srv);
      // Más nueva que la del servidor, para que la acepte (aunque los relojes no vayan igual)
      junta.editado_en = new Date(Math.max(Date.now(), tSrv + 1)).toISOString();
      junta._pendiente = 1;
      mem[t].set(srv[k], junta);
      await idb(t, 'readwrite', s => s.put(junta));
      await basePoner(t, srv[k], srv);    // lo del servidor ya está incluido
      estadoSync.juntadas = (estadoSync.juntadas || 0) + 1;
    }
  }
  return true;
}

export async function leerUltimaSync() {
  const u = await metaLeer('ultima_sync');
  if (u) estadoSync.ultima = new Date(u);
}

function traducirError(m) {
  if (/permission denied/i.test(m)) return 'Supabase no da permiso a la app (falta ejecutar el SQL de permisos).';
  if (/schema must be one of|PGRST106/i.test(m)) return 'La Data API de Supabase no tiene expuesto el esquema «public».';
  if (/does not exist|PGRST20[45]|Could not find/i.test(m)) return 'Falta alguna tabla o columna en Supabase (revisa el SQL).';
  if (/JWT|token|401/i.test(m)) return 'La sesión ha caducado: entra de nuevo.';
  if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return 'No hay conexión con Supabase.';
  return m;
}

// Catálogo: añade lo que falte (por nombre), sin duplicar. de bloques y temas en Supabase.
export async function sembrarCatalogo() {
  if (REGALO) return 0;   // el catálogo llega con los datos de regalo
  const { data, error } = await sb.rpc('sembrar_catalogo');
  if (error) throw new Error(traducirError(error.message));
  return data || 0;
}

// ---------------------------------------------------------------------
//  Empezar de cero: borra TODOS tus datos en Supabase y en el dispositivo
//  (necesita conexión). Los ajustes se conservan.
//  Además deja una «marca de reinicio» en tus ajustes: los demás dispositivos
//  (el móvil, el Mac…) la ven al sincronizar y se vacían también, en vez de
//  seguir enseñando lo que tenían guardado.
// ---------------------------------------------------------------------
const DATOS = TABLAS.filter(t => t !== 'ajustes');
const ORDEN_BORRADO = ['libros_texto', 'libros', 'registro_repaso', 'tarjetas', 'momentos', 'partidas', 'repertorio', 'preguntas_maestro',
  'tecnicas', 'glosario', 'notas_rapidas', 'ejemplos', 'enlaces_conceptos', 'conceptos', 'clases', 'bloques'];

// Vacía los datos de este dispositivo. Se conserva lo que hayas creado después
// de la marca y aún no se haya subido (por ejemplo, sin conexión).
async function vaciarLocal(salvoDesde = null) {
  for (const t of DATOS) {
    const guardar = salvoDesde ? [...mem[t].values()].filter(f => f._pendiente && f.editado_en > salvoDesde) : [];
    await idb(t, 'readwrite', s => { s.clear(); for (const f of guardar) s.put(f); });
    mem[t] = new Tabla(guardar.map(f => [f[clave(t)], f]));
  }
  for (const t of TABLAS) await metaPoner('cursor_' + t, null);
  await idb('_base', 'readwrite', s => s.clear());
}

let reiniciando = false;
export async function borrarTodo() {
  if (REGALO) {   // sin nube: solo este dispositivo (también el texto de los libros)
    for (const l of mem.libros.values()) await metaPoner('texto:' + l.id, null);
    textos.clear();
    await vaciarLocal(); avisar('datos'); return;
  }
  if (!navigator.onLine) throw new Error('Necesitas conexión para empezar de cero.');
  const { data: { session } } = await sb.auth.getSession();
  if (!session) throw new Error('Entra de nuevo en la app antes de empezar de cero.');
  reiniciando = true;
  try {
    for (let i = 0; estadoSync.enCurso && i < 100; i++) await new Promise(r => setTimeout(r, 100));   // que acabe la sincronización en curso
    for (const t of ORDEN_BORRADO) {
      const { error } = await sb.from(t).delete().eq('user_id', usuarioId);
      if (error && t.startsWith('libros') && faltaTabla(error.message)) continue;
      if (error) throw new Error(`${t}: ${error.message}`);
    }
    const marca = new Date().toISOString();
    const aj = mem.ajustes.get(usuarioId) || { user_id: usuarioId, datos: {} };
    Object.assign(aj, { user_id: usuarioId, datos: { ...(aj.datos || {}), reinicio: marca }, editado_en: marca });
    const { error } = await sb.from('ajustes').upsert([limpiar(aj)], { onConflict: 'user_id' });
    if (error) throw new Error(`ajustes: ${error.message}`);
    delete aj._pendiente;
    mem.ajustes.set(usuarioId, aj);
    await idb('ajustes', 'readwrite', s => s.put(aj));
    await metaPoner('reinicio', marca);
    await vaciarLocal();
  } finally { reiniciando = false; }
  avisar('datos');
}

// Antes de sincronizar: ¿empezaste de cero en otro dispositivo?
async function comprobarReinicio() {
  const { data, error } = await sb.from('ajustes').select('datos').eq('user_id', usuarioId);
  if (error) throw new Error(`ajustes: ${error.message}`);
  const marca = data && data[0] && data[0].datos && data[0].datos.reinicio;
  if (!marca || marca <= ((await metaLeer('reinicio')) || '')) return false;
  await vaciarLocal(marca);
  await metaPoner('reinicio', marca);
  return true;
}

// ---------------------------------------------------------------------
//  Restaurar una copia (archivo .json descargado desde Ajustes).
//  Recupera todo lo que había en la copia; lo creado después se conserva.
// ---------------------------------------------------------------------
// «solo»: las tablas que se aceptan (Importar clase: nada de repertorio ni ajustes);
// «filtro(t, fila)»: si devuelve false, esa fila no entra; «cambiar(t, fila)»: retoca la fila antes de guardarla
export async function restaurarCopia(copia, { solo = null, filtro = null, cambiar = null } = {}) {
  const datos = copia && copia.datos;
  if (!datos || typeof datos !== 'object') throw new Error('El archivo no es una copia de Memorias de Peón.');
  const ahora = new Date().toISOString();
  let n = 0;
  for (const t of TABLAS) {
    if (solo && !solo.includes(t)) continue;
    const filas = Array.isArray(datos[t]) ? datos[t] : [], poner = [];
    for (const f of filas) {
      if (filtro && !filtro(t, f)) continue;
      const fila = Object.fromEntries(Object.entries(f).filter(([k]) => !k.startsWith('_') && k !== 'actualizado_en'));
      if (!fila[clave(t)] && t !== 'ajustes') continue;
      fila.user_id = usuarioId;
      if (t === 'ajustes') fila.user_id = usuarioId;
      if (cambiar) cambiar(t, fila);
      sinNulos(t, fila);                 // sin null en columnas obligatorias
      fila.editado_en = ahora;           // la copia manda sobre lo que haya ahora
      fila._pendiente = 1; fila._sinFusion = 1;
      poner.push(fila);
      n++;
    }
    if (!poner.length) continue;
    await idb(t, 'readwrite', s => { for (const f of poner) s.put(f); });   // de una vez: con miles de filas, segundos en vez de minutos
    for (const f of poner) mem[t].set(f[clave(t)], f);
  }
  avisar('datos');
  sincronizar().catch(() => {});
  return n;
}

// ---------------------------------------------------------------------
//  Texto completo de los libros (tabla libros_texto). No va en la copia de seguridad: se baja
//  cuando lo abres y se queda guardado en el dispositivo (caché del navegador), para leerlo y
//  buscar en él sin conexión. Si lo sustituyes en otro dispositivo, cambia su fecha y se baja otra vez.
// ---------------------------------------------------------------------
const textos = new Map();   // lo ya bajado en esta sesión
async function conexion() {
  if (!navigator.onLine) throw new Error('Necesitas conexión para el texto de los libros.');
  const { data: { session } } = await sb.auth.getSession();
  if (!session) throw new Error('Entra de nuevo en la app.');
}
function errorTexto(error) {
  if (faltaTabla(error.message)) return new Error('Falta la tabla de libros en Supabase: ejecuta el SQL de la versión 12.');
  return new Error(traducirError(error.message));
}
const CACHE_TEXTOS = 'mdp-libros-texto';
const claveTexto = id => `./libro-texto/${id}?v=${encodeURIComponent(mem.libros?.get(id)?.texto_fecha || '')}`;
async function textoDeCache(id) {
  try { const r = await (await caches.open(CACHE_TEXTOS)).match(claveTexto(id)); return r ? await r.text() : undefined; } catch (e) { return undefined; }
}
async function textoACache(id, texto) {
  try {
    const c = await caches.open(CACHE_TEXTOS);
    for (const k of await c.keys()) if (k.url.includes(`/libro-texto/${id}?`)) await c.delete(k);   // versiones viejas
    if (texto != null) await c.put(claveTexto(id), new Response(texto, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }));
  } catch (e) { /* sin caché (modo privado…): se baja cada vez */ }
}
// En la versión de regalo, el texto de los libros se guarda en el propio dispositivo
export async function leerTextoLibro(id) {
  if (textos.has(id)) return textos.get(id);
  if (REGALO) { const t = (await metaLeer('texto:' + id)) ?? null; textos.set(id, t); return t; }
  const guardado = await textoDeCache(id);
  if (guardado !== undefined) { textos.set(id, guardado); return guardado; }
  await conexion();
  const { data, error } = await sb.from('libros_texto').select('texto').eq('libro_id', id).maybeSingle();
  if (error) throw errorTexto(error);
  const t = data ? data.texto : null;
  textos.set(id, t);
  if (t) textoACache(id, t);
  return t;
}
export async function guardarTextoLibro(id, texto) {
  if (REGALO) { await metaPoner('texto:' + id, texto); textos.set(id, texto); return; }
  await conexion();
  const libro = mem.libros.get(id);   // la ficha tiene que estar ya en Supabase
  if (libro && libro._pendiente) {
    const { error } = await sb.from('libros').upsert([limpiar(libro)], { onConflict: 'id' });
    if (error) throw errorTexto(error);
  }
  const { error } = await sb.from('libros_texto').upsert([{ libro_id: id, texto, editado_en: new Date().toISOString() }], { onConflict: 'libro_id' });
  if (error) throw errorTexto(error);
  textos.set(id, texto);
  textoACache(id, texto);
}
export async function quitarTextoLibro(id) {
  if (REGALO) { await metaPoner('texto:' + id, null); textos.set(id, null); return; }
  await conexion();
  const { error } = await sb.from('libros_texto').delete().eq('libro_id', id);
  if (error) throw errorTexto(error);
  textos.set(id, null);
  textoACache(id, null);
}

window.addEventListener('online', () => { avisar('red'); sincronizar(); });
window.addEventListener('offline', () => avisar('red'));

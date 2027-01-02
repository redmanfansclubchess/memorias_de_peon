// =====================================================================
//  MdP · insights-vistas.js — lo que se ve de «Tu juego» (6.31.0)
//   · montarInsights(caja): la sección de Mi progreso → Partidas
//   · montarConsejo(caja): la frase de Inicio, una al día
//   · vDatos (#/datos): la tabla de tus partidas, con «Descargar Excel»
//   · vInforme (#/informe): el informe A4, para leerlo aquí y, si quieres, bajarlo en PDF
// =====================================================================
import * as D from './datos.js';
import * as I from './insights.js';
import * as PA from './partidas.js';
import { juzgarSalida } from './calculo.js';
import { libroExcel } from './excel.js';
import { Hojas } from './informe.js';
import { evCorta, reloj } from './grafica.js';
import { verSan, escapar as esc } from './tablero.js';

let C = null;   // lo que presta la app
export const iniciar = c => { C = { ...c, D }; };

// ---------------------------------------------------------------------
//  Lo elegido (de este dispositivo) y los textos comunes
// ---------------------------------------------------------------------
const leerSel = () => { try { return { ...I.DE_SERIE, ...JSON.parse(localStorage.getItem('mdp-insights') || '{}') }; } catch { return { ...I.DE_SERIE }; } };
const ponerSel = s => { try { localStorage.setItem('mdp-insights', JSON.stringify(s)); } catch { /* sin almacenamiento: solo esta vez */ } };
const dec = (x, n = 1) => (x == null ? '–' : x.toFixed(n).replace('.', ','));
const pc = x => (x == null ? '–' : `${Math.round(x)} %`);
const veces = n => `${n} ${n === 1 ? 'vez' : 'veces'}`;
const parts = n => `${n} ${n === 1 ? 'partida' : 'partidas'}`;
const RIT = { todas: 'blitz y rápida', blitz: 'blitz', 'rápida': 'rápida' };
const queMiro = s => `${s.fuente === 'stockfish' ? 'Stockfish' : 'Lichess'} · ${s.n === '50' ? 'últimas 50' : 'todas'} · ${s.fuente === 'stockfish' && s.ritmo === 'todas' ? 'todos los ritmos' : RIT[s.ritmo]}${s.aps === 'todas' ? ' · todas las aperturas' : ''}`;
// En papel y en Excel, siempre con letras españolas (en pantalla, como la tengas en Ajustes)
const enLetras = s => String(s || '').replace(/[NBRQK]/g, l => ({ N: 'C', B: 'A', R: 'T', Q: 'D', K: 'R' })[l]);
const num = (ply, san, ver = verSan) => `${Math.floor(ply / 2) + 1}${ply % 2 ? '…' : '.'}${ver(san)}`;
const venta = cp => (Math.abs(cp) >= 1000 ? (cp > 0 ? 'ganada' : 'perdida') : evCorta(cp) || '0,0');
const fecha = f => (f ? `${f.slice(8, 10)}-${f.slice(5, 7)}-${f.slice(0, 4)}` : '');
const rivalDe = p => (p.origen === 'motor' ? `Stockfish ${p.elo_rival || ''}`.trim() : p.rival || 'tu rival');
const RES = { 1: 'Ganada', 0.5: 'Tablas', 0: 'Perdida' }, CLASE = { 1: 'bien', 0.5: 'regular', 0: 'mal' };
const enc = encodeURIComponent, AQUI = '#/progreso?tab=partidas';
const diaN = () => Math.floor(new Date(C.hoy() + 'T12:00:00').getTime() / 864e5);

// ---------------------------------------------------------------------
//  (6.33.0) TE SALES DE TU LÍNEA: ¿te cuesta algo? Stockfish lo mira aquí mismo, una vez por salida, y se
//  recuerda en el dispositivo. Tres respuestas: solo otro orden · vale, incorpórala · te cuesta
// ---------------------------------------------------------------------
const CLAVE_V = 'mdp-salidas', claveV = s => `${s.clave}|${s.esperada || ''}`;
const leerV = () => { try { return JSON.parse(localStorage.getItem(CLAVE_V) || '{}'); } catch { return {}; } };
let vistos = null;
const veredicto = s => { if (!s || s.quien === 'rival') return null; const r = (vistos ||= leerV())[claveV(s)];
  return r ? { ...r, tipo: r.cuesta ? 'cuesta' : s.quien === 'orden' ? 'orden' : 'vale' } : null; };
async function mirarSalida(s) {
  const r = await juzgarSalida(s.fen, s.san, s.esperada);
  vistos = { ...leerV(), [claveV(s)]: r };
  const k = Object.keys(vistos); for (const x of k.slice(0, Math.max(0, k.length - 200))) delete vistos[x];
  try { localStorage.setItem(CLAVE_V, JSON.stringify(vistos)); } catch { /* sin almacenamiento: vale para esta vez */ }
}
const peones = cp => (cp >= 950 ? 'la partida' : `${dec(cp / 100)} ${cp >= 95 && cp < 105 ? 'peón' : 'peones'}`);
const txtV = (s, r) => (r.tipo === 'cuesta' ? `<b>Te cuesta ${peones(r.cuesta)}.</b> ${r.esLinea ? 'Mejor, tu línea' : 'La buena'}: ${esc(num(s.ply, r.buena))}`
  : r.tipo === 'orden' ? '<b>Solo otro orden:</b> no pierdes nada' : '<b>Vale, incorpórala:</b> tan buena como tu línea');
const lineaV = s => { const r = veredicto(s); return `<small class="ins-v ${r?.tipo || ''}" data-v="${esc(claveV(s))}">${r ? txtV(s, r) : 'Stockfish la está mirando…'}</small>`; };
// Añadirla a tu repertorio: desde tu partida, hasta antes de tu siguiente jugada floja (como mucho, 5 jugadas tuyas)
function incorporar(s, volver = AQUI) {
  const f = s.f, mala = f.jug?.find(j => j.ply > s.ply && j.t)?.ply ?? Infinity;
  let hasta = Math.min(s.ply + 9, mala, f.ej.jugadas.length); if ((hasta - s.ply) % 2 === 0) hasta--;   // acaba en jugada tuya
  return `#/editar-linea/${f.rep.apertura.id}?l=nueva&tipo=secundaria&partida=${f.p.id}&desde=${s.ply}&hasta=${hasta}&volver=${enc(volver)}`;
}

// Título y frase de un punto débil (los del repertorio se escriben aquí: llevan jugadas)
function textoDebil(d, ver = verSan) {
  if (!d.salida) return d;
  const s = d.salida, ap = s.f.rep.apertura.nombre, j = num(s.ply, s.san, ver);
  const r = veredicto(s);
  if (d.k === 'salida' && r?.tipo === 'vale') return { ...d, titulo: `${ap}: juegas otra, y también vale`, frase: `Juegas ${j}${s.esperada ? ` en vez de ${num(s.kl, s.esperada, ver)}` : ''}: ${veces(s.n)}, ${s.pct} % de los puntos. Stockfish la ve igual de buena: añádela a tu repertorio y prepárala.`,
    corto: { titulo: `${ap}: prepara tu otra jugada`, frase: `Juegas ${j} y es buena: añádela` } };
  return d.k === 'salida'
    ? { ...d, titulo: `${ap}: no juegas tu línea`, frase: `${s.esperada ? `Tienes preparada ${num(s.kl, s.esperada, ver)} y juegas ${j}` : `Te sales con ${j}`}: ${veces(s.n)}, ${s.pct} % de los puntos.${r?.tipo === 'cuesta' ? ` Te cuesta ${peones(r.cuesta)}.` : ''}`, corto: { titulo: `${ap}: no juegas tu línea`, frase: s.esperada ? `Juegas ${j} en vez de ${num(s.kl, s.esperada, ver)}` : `Te sales con ${j}` } }
    : { ...d, titulo: `${ap}: el rival te sorprende`, frase: `Te juegan ${j} y no lo tienes preparado: ${veces(s.n)}, ${s.pct} % de los puntos.`, corto: { titulo: `${ap}: el rival te sorprende`, frase: `Te juegan ${j} y no lo tienes preparado` } };
}
// «Entrenarlo»: adónde lleva cada consejo
function entrenar(d, S, volver = AQUI) {
  const e = d.entrenar, v = '&volver=' + enc(volver); if (!e) return null;
  if (e.tipo === 'rematar') { const f = e.l[diaN() % e.l.length];
    return { href: `#/jugar?de=partida&id=${f.p.id}&ply=${f.suelta.ply}`, txt: 'Entrenarlo', nota: `Hoy, contra ${rivalDe(f.p)}: ibas ${venta(f.suelta.antes)}. Remátala contra Stockfish.` }; }
  if (e.tipo === 'linea' && veredicto(e.s)?.tipo === 'vale') return { href: incorporar(e.s, volver), txt: 'Añadirla' };
  if (e.tipo === 'linea') { const { apertura: a, linea: l } = e.s.f.rep; if (!l) return { href: `#/apertura/${a.id}`, txt: 'Ver mi apertura' };
    const tr = C.tramosConTarjeta(a, l).find(t => e.s.kl >= t.desde - 1 && e.s.kl < t.hasta);
    if (tr?.t) return { href: `#/repaso?linea=${tr.t.id}&practica=1${v}`, txt: 'Entrenarlo', nota: `El tramo de «${l.nombre || a.nombre}».` };
    return C.lineaEntrenable(a, C.leerRO(l.pgn), l) ? { href: `#/repaso?entera=${l.id}${v}`, txt: 'Entrenarlo', nota: `La línea «${l.nombre || a.nombre}».` } : { href: `#/linea/${a.id}?l=${l.id}`, txt: 'Ver mi línea' }; }
  if (e.tipo === 'preparar') { const f = e.s.f, k = f.salida.ply; return { href: `#/editar-linea/${f.rep.apertura.id}?l=nueva&tipo=secundaria&partida=${f.p.id}&desde=${k}&hasta=${Math.min(k + 8, f.ej.jugadas.length)}${v}`, txt: 'Preparar la respuesta' }; }
  if (e.tipo === 'errores') { const n = I.erroresDe(S, e.solo).size; return n ? { href: `#/repaso?errores=${S.sel.fuente}&solo=${enc(e.solo)}&de=${S.sel.n}.${enc(S.sel.ritmo)}.${S.sel.aps}${v}`, txt: 'Entrenarlo', nota: `${n} ${n === 1 ? 'posición tuya' : 'posiciones tuyas'}, de 10 en 10.` } : null; }
  return { href: '#/calculo', txt: 'Entrenarlo', nota: 'Con el cálculo de variantes: mirar antes de mover.' };
}
// Para el repaso: ¿este error entra en lo que se está entrenando? («de» = lo que estaba elegido)
export function erroresPara(fuente, solo, de) {
  const [n, ritmo, aps] = String(de || '50.todas').split('.');
  return I.erroresDe(I.resumir(C, { fuente, n: n === 'todas' ? 'todas' : '50', ritmo: RIT[ritmo] ? ritmo : 'todas', aps }), solo);
}

// ---------------------------------------------------------------------
//  LA SECCIÓN (Mi progreso → Partidas)
// ---------------------------------------------------------------------
const abiertos = new Set();
const seg = (nombre, ops, v) => `<div class="segmento" role="group" aria-label="${nombre}">${ops.map(([k, t]) => `<button type="button" data-ins="${nombre}" data-v="${k}" class="${k === v ? 'on' : ''}" aria-pressed="${k === v}">${t}</button>`).join('')}</div>`;
const barras = (l, uni = ' %') => { const m = Math.max(...l.map(x => x.v), 0.001);
  return `<div class="ins-barras">${l.map(x => `<div class="ins-b${x.on ? ' on' : ''}"><span>${esc(x.t)}</span><span class="ins-pista"><i style="width:${Math.max(1, x.v / m * 100).toFixed(1)}%"></i></span><b>${dec(x.v, x.d ?? 0)}${uni}</b>${x.ver ? `<a class="ins-ver" href="${x.ver}" aria-label="Ver esas partidas">${C.ico('flecha', 'peq')}</a>` : ''}</div>`).join('')}</div>`; };
// (6.37.0) También se llega desde Partidas (?de=partidas) y desde Contra Stockfish (?de=motor): se abre con esas y «Volver» lleva allí
const ORIGENES = { partidas: ['#/partidas', 'lichess'], motor: ['#/motor-partidas', 'stockfish'] };
let origen = null;
function deDonde(q) { const o = ORIGENES[q?.get('de')]; origen = o ? o[0] : AQUI; if (o) { const s = leerSel(); if (s.fuente !== o[1]) ponerSel({ ...s, fuente: o[1] }); } }
export const accesos = de => `<div class="fila-btn acc-inf"><a class="btn" href="#/informe?de=${de}">${C.ico('libro', 'peq')} Informe · PDF</a><a class="btn" href="#/datos?de=${de}">${C.ico('rutina', 'peq')} Tabla · Excel</a></div>`;
const verP = v => `#/datos?ver=${enc(v)}`;
const boton = (e, clase = 'btn primario peq') => (e ? `<div class="ins-ent"><a class="${clase}" href="${esc(e.href)}">${C.ico('entrenar', 'peq')} ${e.txt}</a>${e.nota ? `<small>${esc(e.nota)}</small>` : ''}</div>` : '');

function temas(S) {
  const deb = k => S.debiles.map(d => textoDebil(d)).find(d => d.tema === k), R = S.reloj;
  const fMal = [...S.fases].filter(x => x.n >= 30).sort((a, b) => b.pct - a.pct)[0], pMal = S.piezas.find(x => x.k !== 'K' && x.n >= 20);
  const salidas = S.salidas.slice(0, 5);
  const r = [];
  r.push({ k: 'repertorio', ico: 'repertorio', t: 'Repertorio', d: S.aguanta == null ? '–' : `aguantas ${dec(S.aguanta)} jugadas`,
    h: S.aguanta == null && !S.aperturas.length ? '<p>Aquí verás cuánto aguantas en tus líneas cuando tengas tu <a href="#/repertorio">repertorio</a>.</p>' : `<p>De media sigues tu repertorio <b>${dec(S.aguanta)} jugadas</b>. Te sales tú en ${parts(S.quien.yo)}; el rival, en ${S.quien.rival}.${S.quien.orden ? ` En ${S.quien.orden} fue solo otro orden de jugadas.` : ''}</p>
      ${salidas.length ? `<div class="ins-sal">${salidas.map((s, i) => { const e = entrenar({ entrenar: { tipo: s.quien === 'yo' ? 'linea' : 'preparar', s } }, S);
        return `<div><span><b>${esc(num(s.ply, s.san))}</b> ${s.quien === 'yo' ? `<small>te sales tú${s.esperada ? ` · tu línea: ${esc(num(s.kl, s.esperada))}` : ''}</small>` : '<small>lo juega el rival · sin preparar</small>'}<small>${esc(s.f.rep.apertura.nombre)}</small></span>
          <a class="ins-dato" href="${verP('salida:' + i)}">${veces(s.n)}<small>${s.pct} %</small></a>${e ? `<a class="btn peq" href="${esc(e.href)}">${s.quien !== 'yo' ? 'Preparar' : veredicto(s)?.tipo === 'vale' ? 'Añadirla' : 'Repasar'}</a>` : ''}${s.quien === 'yo' ? lineaV(s) : ''}</div>`; }).join('')}</div>` : ''}
      ${S.ordenes.length ? `<h4>Otro orden de jugadas</h4><div class="ins-sal">${S.ordenes.slice(0, 4).map((s, i) => `<div><span><b>${esc(num(s.ply, s.san))}</b> <small>antes de tiempo${s.esperada ? ` · tu línea: ${esc(num(s.kl, s.esperada))}` : ''}</small><small>${esc(s.f.rep.apertura.nombre)}</small></span>
          <a class="ins-dato" href="${verP('orden:' + i)}">${veces(s.n)}<small>${s.pct} %</small></a>${lineaV(s)}</div>`).join('')}</div>` : ''}
      <h4>Tus aperturas</h4><div class="ins-aps">${S.aperturas.slice(0, 6).map(a => `<a href="${verP('ap:' + a.a.id)}"><span>${a.a.color === 'white' ? '♔' : '♚'} ${esc(a.a.nombre)}</span><small>${a.n}</small><b class="${a.pct >= 60 ? 'ok' : a.pct < 40 ? 'ko' : ''}">${a.pct} %</b></a>`).join('')}</div>
      <p class="nota">Partidas y puntos de cada una.</p>`, e: null });
  r.push({ k: 'fases', ico: 'reloj', i2: 'partidas', t: 'Fases', d: fMal ? `${fMal.nombre.toLowerCase()}, la más floja` : '–',
    h: `<p>De cada 100 jugadas tuyas, cuántas son un <b>error grave</b>:</p>${barras(S.fases.map(f => ({ t: f.nombre, v: f.pct, d: 0, on: f === fMal, ver: verP('fase:' + f.k) })), '')}
      <p class="nota">Precisión de tus jugadas: ${S.fases.map(f => `${f.nombre.toLowerCase()} ${dec(f.acc, 0)}`).join(' · ')}.</p>` });
  r.push({ k: 'piezas', ico: 'peon', t: 'Piezas', d: pMal ? `${pMal.nombre.toLowerCase()}, la que más pierde` : '–',
    h: `<p>Lo que pierdes de media con cada jugada, en <b>puntos de probabilidad de ganar</b>:</p>${barras(S.piezas.map(x => ({ t: x.nombre, v: x.caida, d: 1, on: x === pMal, ver: verP('pieza:' + x.k) })), '')}
      <p class="nota">Más larga, peor. La flecha abre las partidas con un error grave de esa pieza.</p>` });
  r.push({ k: 'rematar', ico: 'copa', t: 'Rematar ventajas', d: S.ventajas.length ? `${S.escapan.length} de ${S.ventajas.length} se escapan` : 'aún sin datos',
    h: `<p>Tuviste ventaja decisiva (+3 o más) en <b>${parts(S.ventajas.length)}</b> y no ganaste ${S.escapan.length}.</p>
      ${S.escapan.length ? `<div class="ins-sal">${S.escapan.slice(0, 5).map(f => `<div><a class="ins-p" href="#/partida/${f.p.id}"><b>${esc(rivalDe(f.p))}</b><small>${f.suelta ? `${esc(num(f.suelta.ply, f.suelta.san))}: de ${venta(f.suelta.antes)} a ${venta(f.suelta.desp)}${f.suelta.rel != null ? ` · reloj ${reloj(f.suelta.rel)}` : ''}` : 'se acabó el tiempo'}</small></a>
        ${f.suelta ? `<a class="btn peq" href="#/jugar?de=partida&id=${f.p.id}&ply=${f.suelta.ply}">Rematar</a>` : ''}</div>`).join('')}</div>${S.escapan.length > 5 ? `<a class="btn peq" href="${verP('escapan')}">Ver las ${S.escapan.length}</a>` : ''}` : ''}` });
  r.push({ k: 'reloj', ico: 'reloj', t: 'Reloj', d: !R.n ? 'sin datos de reloj' : R.noGanadas.length ? `te sobraba tiempo en ${R.sobra.length} de ${R.noGanadas.length}` : 'bien',
    h: !R.n ? '<p>Estas partidas no guardan el reloj de cada jugada.</p>' : `<p>De las ${R.noGanadas.length} que no ganaste, en <b>${R.sobra.length}</b> te sobraba más de un minuto.</p>
      ${R.graves ? `<p>De tus ${R.graves} errores graves, <b>${R.deprisa}</b> los jugaste en 5 segundos o menos teniendo tiempo, y <b>${R.apurado}</b> con menos de 30 segundos.</p>` : ''}
      ${R.porFase.length > 1 ? `<h4>Segundos por jugada</h4>${barras(R.porFase.map(x => ({ t: I.FASES[x.k], v: x.seg, d: 1 })), ' s')}` : ''}
      <div class="fila-btn">${R.sobra.length ? `<a class="btn peq" href="${verP('sobra')}">Ver esas partidas</a>` : ''}</div>` });
  return r.map(t => { const d = deb(t.k); return { ...t, e: t.k === 'repertorio' ? null : d ? entrenar(d, S) : null }; });
}
function htmlMejora(S) {
  const m = S.mejora; if (!m) return '';
  if (m.faltan) return `<p class="ins-mejora">Para ver tu mejora comparo tus 25 últimas con las 25 de antes: <b>faltan ${parts(m.faltan)}</b>.</p>`;
  const f = (t, a, b, uni, menos = false, n = 0) => { const x = +a.toFixed(n), y = +b.toFixed(n), mejor = menos ? x < y : x > y;
    return `<div><small>${t}</small><b>${dec(x, n)}${uni}</b><span class="${x === y ? '' : mejor ? 'ok' : 'ko'}">antes ${dec(y, n)}${uni}</span></div>`; };
  return `<h4>Tus 25 últimas, contra las 25 de antes</h4><div class="ins-tres">${f('Puntos', m.ahora.pct, m.antes.pct, ' %')}${f('Precisión', m.ahora.prec ?? 0, m.antes.prec ?? 0, ' %')}${f('Graves cada 10', m.ahora.graves, m.antes.graves, '', true, 1)}</div>`;
}
function htmlLinea(S) {
  const r = [], d = S.damas, v = S.rival;
  if (d.con.n >= 5 && d.sin.n >= 5) r.push(`<b>Damas:</b> ${d.con.pct} % de los puntos cuando se cambian y ${d.sin.pct} % cuando no${d.perdiendo.n >= 3 ? ` (${d.perdiendo.n} de esos cambios llegaron ya perdiendo)` : ''}.`);
  const l = [['más flojos', v.flojos], ['parecidos', v.iguales], ['más fuertes', v.fuertes]].filter(([, x]) => x.n >= 3);
  if (l.length > 1) r.push(`<b>Rivales:</b> ${l.map(([t, x]) => `${t}, ${x.pct} %`).join('; ')}.`);
  if (S.sel.ritmo === 'todas' && S.ritmos.length > 1) r.push(`<b>Ritmo:</b> ${S.ritmos.map(x => `${x.r}, ${x.pct} %`).join('; ')}.`);
  if (S.porques.length) r.push(`<b>Tu porqué más repetido:</b> ${S.porques[0].nombre.toLowerCase()} (${S.porques[0].n} de ${S.porques.reduce((a, x) => a + x.n, 0)}).`);
  return r.length ? `<div class="ins-linea">${r.map(x => `<p>${x}</p>`).join('')}</div>` : '';
}
function htmlAvisos(S) {
  const a = [], sf = S.sel.fuente === 'stockfish', lista = l => `<details class="ins-mas"><summary>Ver cuáles</summary><div class="lista">${l.slice(0, 30).map(p => `<a class="fila-c" href="#/partida/${p.id}"><span class="fila-txt"><b>${esc(rivalDe(p))}</b><small>${esc([fecha(C.finP(p)), p.apertura].filter(Boolean).join(' · '))}</small></span>${C.ico('flecha', 'peq')}</a>`).join('')}</div></details>`;
  if (S.sinAnalisis.length) a.push(`<b>${parts(S.sinAnalisis.length)} sin análisis</b>, y por eso no ${S.sinAnalisis.length === 1 ? 'cuenta' : 'cuentan'}. ${sf ? 'Ábrela y analízala.' : 'Pide el análisis en Lichess y, en la partida, toca «Traer el análisis». Sin conexión puedes usar Stockfish.'}${lista(S.sinAnalisis)}`);
  if (S.sinVentaja.length) a.push(sf ? `<b>${parts(S.sinVentaja.length)}</b> de antes de la 6.30.0, sin la ventaja de cada jugada: no ${S.sinVentaja.length === 1 ? 'cuenta' : 'cuentan'} aquí.` : `<b>${parts(S.sinVentaja.length)}</b> sin la ventaja de cada jugada. ${navigator.onLine ? 'La app la pide sola a Lichess.' : 'La app la pedirá a Lichess cuando haya conexión.'}`);
  if (S.fuera.length) a.push(`<b>${parts(S.fuera.length)} de otra apertura</b> que elegiste tú: con «Mi repertorio» no cuentan. Para verlas, elige «Todas las aperturas».${lista(S.fuera)}`);
  return a.length ? `<div class="ins-avisos">${a.map(x => `<div>${x}</div>`).join('')}</div>` : '';
}
function htmlSeccion(sel) {
  const S = I.resumir(C, sel), n = S.filas.length, d0 = S.debiles[0] && textoDebil(S.debiles[0]), e0 = d0 && entrenar(d0, S), sf = sel.fuente === 'stockfish';
  const cab = `<span class="pd-etq">Tu juego${n ? ` · ${parts(n)}` : ''}</span>
    <div class="ins-sel">${S.conRep ? seg('aps', [['rep', 'Mi repertorio'], ['todas', 'Todas las aperturas']], S.sel.aps) : ''}${seg('fuente', [['lichess', 'Lichess'], ['stockfish', 'Stockfish']], sel.fuente)}${seg('n', [['50', 'Últimas 50'], ['todas', 'Todas']], sel.n)}${seg('ritmo', [['todas', 'Juntas'], ['blitz', 'Blitz'], ['rápida', 'Rápida']], sel.ritmo)}</div>`;
  if (!n) return `${cab}<h2 class="ins-tit">Aún no hay partidas para mirar</h2><p class="ins-frase">${sf ? `Cuentan las partidas contra Stockfish que valen para tu Elo${S.sel.aps === 'rep' ? ', con las aperturas de tu repertorio' : ''}. Al terminar, Stockfish las analiza.` : `Cuentan tus partidas de Lichess de blitz y rápida${S.sel.aps === 'rep' ? ', con las aperturas de tu repertorio' : ''} y con su análisis traído.`}</p>
    <div class="fila-btn"><a class="btn peq" href="${sf ? '#/jugar' : '#/partidas'}">${sf ? 'Jugar contra Stockfish' : 'Ir a mis partidas'}</a></div>${htmlAvisos(S)}`;
  return `${cab}
    ${d0 ? `<h2 class="ins-tit">${esc(d0.titulo)}</h2><p class="ins-frase">${esc(d0.frase)}</p>${boton(e0, 'btn primario')}` : `<h2 class="ins-tit">${S.tot.pct} % de los puntos</h2><p class="ins-frase">${n < I.MIN_CONSEJO ? `Con ${I.MIN_CONSEJO} partidas empiezo a darte consejos: llevas ${n}.` : 'No veo ningún punto claramente flojo. ¡Sigue así!'}</p>`}
    <div class="ins-tres ins-tot"><div><small>Puntos</small><b>${S.tot.pct} %</b><span>${S.tot.g} gan. · ${S.tot.e} tab. · ${S.tot.p} perd.</span></div><div><small>Precisión</small><b>${S.tot.prec == null ? '–' : pc(S.tot.prec)}</b><span>media por partida</span></div><div><small>Por color</small><b>${S.color.blancas.pct ?? '–'} / ${S.color.negras.pct ?? '–'}</b><span>% blancas / negras</span></div></div>
    <div class="ins-temas">${temas(S).map(t => `<details class="ins-tema" data-tema="${t.k}"${abiertos.has(t.k) ? ' open' : ''}><summary>${C.ico(t.i2 || t.ico)}<span><b>${t.t}</b><small>${esc(t.d)}</small></span>${C.ico('abajo', 'peq')}</summary><div class="ins-det">${t.h}${boton(t.e)}</div></details>`).join('')}</div>
    ${htmlMejora(S)}${htmlLinea(S)}
    <div class="ins-salidas"><a href="#/informe">${C.ico('libro')}<span><b>Informe para leer</b><small>El resumen en hojas A4. Se lee aquí; el PDF, si lo quieres.</small></span></a>
      <a href="#/datos">${C.ico('rutina')}<span><b>Tabla de datos</b><small>Tus partidas, una por fila, para ordenar y filtrar. También en Excel.</small></span></a></div>
    ${htmlAvisos(S)}`;
}
export function montarInsights(caja) {
  if (!caja) return;
  const pintar = () => { caja.innerHTML = htmlSeccion(leerSel()); };
  pintar();
  caja.addEventListener('click', e => { const b = e.target.closest('[data-ins]'); if (!b) return;
    const s = leerSel(); s[b.dataset.ins] = b.dataset.v; ponerSel(s); pintar(); caja.querySelector(`[data-ins="${b.dataset.ins}"][data-v="${b.dataset.v}"]`)?.focus({ preventScroll: true }); });
  caja.addEventListener('toggle', e => { const k = e.target.dataset?.tema; if (k) abiertos[e.target.open ? 'add' : 'delete'](k); }, true);
  // Las ventajas que van llegando de Lichess: se repinta sin prisa
  let t = null; const llega = () => { clearTimeout(t); t = setTimeout(() => { if (caja.isConnected) pintar(); }, 1200); };
  addEventListener('mdp-ventaja', llega); C.limpieza(() => { clearTimeout(t); removeEventListener('mdp-ventaja', llega); });
  C.completarVentajas().catch(e => console.warn('Ventajas', e));
  // Stockfish mira tus salidas de una en una: el consejo de arriba y, al abrir «Repertorio», las de la lista
  let mirando = false;
  const mirar = async () => {
    if (mirando) return; mirando = true;
    const S = I.resumir(C, leerSel()), top = S.debiles[0]?.salida, vio = new Set();
    try {
      for (;;) {
        if (!caja.isConnected) return;
        const s = [...(top?.quien === 'yo' ? [top] : []), ...(abiertos.has('repertorio') ? [...S.salidas.slice(0, 5).filter(x => x.quien === 'yo'), ...S.ordenes.slice(0, 4)] : [])].find(x => !veredicto(x) && !vio.has(claveV(x)));
        if (!s) break;
        vio.add(claveV(s));
        try { await mirarSalida(s); } catch (e) { console.warn('Salida', e); caja.querySelectorAll('[data-v]').forEach(x => { if (x.dataset.v === claveV(s)) x.textContent = 'Stockfish no ha podido mirarla'; }); continue; }
        if (caja.isConnected) pintar();
      }
    } finally { mirando = false; }
  };
  const luego = setTimeout(mirar, 600); C.limpieza(() => clearTimeout(luego));
  caja.addEventListener('toggle', e => { if (e.target.dataset?.tema === 'repertorio' && e.target.open) mirar(); }, true);
  caja.addEventListener('click', e => { if (e.target.closest('[data-ins]')) mirar(); });
}

// ---------------------------------------------------------------------
//  EL CONSEJO DE INICIO: uno al día, rotando entre tus puntos más débiles. Se calcula una vez y se
//  recuerda hasta mañana, para que Inicio se abra igual de rápido que siempre.
// ---------------------------------------------------------------------
export function montarConsejo(caja) {
  if (!caja) return;
  const hoy = C.hoy(), huella = `3|${hoy}|${D.lista('partidas').length}`;
  const poner = c => {
    caja.innerHTML = c?.titulo ? `<a class="tarjeta dia consejo" href="${esc(c.href || AQUI)}"><span class="etq">El consejo de hoy</span><h2>${esc(c.titulo)}</h2><p>${esc(c.frase)}</p><span class="mas-txt">${esc(c.href ? c.txt : 'Ver mi juego')} ${C.ico('flecha', 'peq')}</span></a>` : '';
    caja.parentElement.classList.toggle('dos', !!c?.titulo && !!caja.previousElementSibling);
  };
  let g = null; try { g = JSON.parse(localStorage.getItem('mdp-consejo') || 'null'); } catch { /* se vuelve a calcular */ }
  if (g?.huella === huella && g.titulo) return poner(g);
  const t = setTimeout(() => {
    if (!caja.isConnected) return;
    let c = null;
    for (const fuente of ['lichess', 'stockfish']) {
      const S = I.resumir(C, { ...I.DE_SERIE, fuente }); if (!S.debiles.length) continue;
      const d = textoDebil(S.debiles[diaN() % S.debiles.length]), e = entrenar(d, S, '#/inicio');
      c = { ...(d.corto || { titulo: d.titulo, frase: d.frase }), href: e?.href, txt: e?.txt }; break;
    }
    // Sin consejo no se guarda nada: quizá aún están llegando tus partidas, y se mira otra vez al volver a Inicio
    if (c) try { localStorage.setItem('mdp-consejo', JSON.stringify({ huella, ...c })); } catch { /* sin almacenamiento */ }
    poner(c);
  }, 300);
  C.limpieza(() => clearTimeout(t));
}

// ---------------------------------------------------------------------
//  LA TABLA DE DATOS (#/datos)
// ---------------------------------------------------------------------
const cuenta = (f, t) => f.jug.filter(j => j.t === t).length;
const saleTxt = (f, ver) => (f.salida ? `${{ yo: 'Yo', rival: 'El rival', orden: 'Otro orden' }[f.salida.quien]}, ${num(f.salida.ply, f.salida.san, ver)}` : f.rep.estado === 'completa' ? 'Nadie' : '');
const COLS = [
  { k: 'fecha', t: 'Fecha', v: f => String(f.fecha), h: f => { const x = String(f.fecha); return x ? `${x.slice(8, 10)}-${x.slice(5, 7)}-${x.slice(2, 4)}` : ''; }, baja: 1 },
  { k: 'rival', t: 'Rival', v: f => rivalDe(f.p).toLowerCase(), h: f => esc(rivalDe(f.p)) },
  { k: 'res', t: 'Res.', v: f => f.pt, h: f => `<span class="dt-res ${CLASE[f.pt]}">${{ 1: 'G', 0.5: 'T', 0: 'P' }[f.pt]}</span>`, baja: 1, tit: 'Resultado' },
  { k: 'prec', t: 'Prec.', v: f => f.prec, h: f => (f.prec == null ? '–' : Math.round(f.prec)), n: 1, baja: 1, tit: 'Tu precisión' },
  { k: 'graves', t: '??', v: f => cuenta(f, 'b'), h: f => cuenta(f, 'b'), n: 1, baja: 1, tit: 'Errores graves' },
  { k: 'errores', t: '?', v: f => cuenta(f, 'm'), h: f => cuenta(f, 'm'), n: 1, baja: 1, tit: 'Errores' },
  { k: 'impr', t: '?!', v: f => cuenta(f, 'i'), h: f => cuenta(f, 'i'), n: 1, baja: 1, tit: 'Imprecisiones' },
  { k: 'ap', t: 'Apertura', v: f => (f.rep.apertura?.nombre || f.p.apertura || '').toLowerCase(), h: f => `${f.blancas ? '♔' : '♚'} ${esc(f.rep.apertura?.nombre || f.p.apertura || '')}`, w: 1 },
  { k: 'max', t: 'Mejor', v: f => f.max, h: f => esc(venta(f.max)), n: 1, baja: 1, tit: 'Tu mejor ventaja' },
  { k: 'fin', t: 'Reloj', v: f => f.fin, h: f => (f.fin == null ? '–' : reloj(f.fin)), n: 1, baja: 1, tit: 'Lo que te quedaba al acabar' },
  { k: 'aguanta', t: 'Aguantas', v: f => f.aguanta, h: f => f.aguanta ?? '–', n: 1, baja: 1, tit: 'Jugadas tuyas dentro de tu repertorio' },
  { k: 'sale', t: 'Se sale', v: f => saleTxt(f, x => x), h: f => esc(saleTxt(f, verSan)), w: 1 },
  { k: 'ritmo', t: 'Ritmo', v: f => f.p.ritmo || '', h: f => esc(f.p.ritmo || '') },
  { k: 'elo', t: 'Tu Elo', v: f => f.p.elo_propio, h: f => f.p.elo_propio || '–', n: 1, baja: 1 },
  { k: 'elor', t: 'Su Elo', v: f => f.p.elo_rival, h: f => f.p.elo_rival || '–', n: 1, baja: 1 },
  { k: 'jug', t: 'Jug.', v: f => Math.ceil(f.ej.jugadas.length / 2), h: f => Math.ceil(f.ej.jugadas.length / 2), n: 1, baja: 1, tit: 'Jugadas' },
];
const tabla = { orden: 'fecha', baja: true, ap: '', color: '', ritmo: '', vistas: 40 };   // se recuerda mientras la app está abierta
const VER = { escapan: () => 'Ventajas que se escapan', sobra: () => 'No ganadas, con más de un minuto de sobra', deprisa: () => 'Con errores graves por ir deprisa', apurado: () => 'Con errores en apuros',
  ap: (S, v) => S.aperturas.find(x => x.a.id === v)?.a.nombre, salida: (S, v) => S.salidas[+v] && `${num(S.salidas[+v].ply, S.salidas[+v].san)}, ${S.salidas[+v].f.rep.apertura.nombre}`, orden: (S, v) => S.ordenes[+v] && `Otro orden: ${num(S.ordenes[+v].ply, S.ordenes[+v].san)}, ${S.ordenes[+v].f.rep.apertura.nombre}`, fase: (S, v) => `Con errores graves en: ${(I.FASES[v] || '').toLowerCase()}`, pieza: (S, v) => `Con errores graves de ${(I.PIEZAS[v] || '').toLowerCase()}` };

export function vDatos(v, _id, q) {
  deDonde(q); const sel = leerSel(), S = I.resumir(C, sel), ver = q?.get('ver') || '', [vk, ...vr] = ver.split(':');
  const chip = VER[vk]?.(S, vr.join(':')) || '', base = chip ? I.partidasDe(S, ver) : S.filas;
  const aps = [...new Map(base.filter(f => f.rep.apertura).map(f => [f.rep.apertura.id, f.rep.apertura.nombre])).entries()].sort((a, b) => a[1].localeCompare(b[1], 'es'));
  const ritmos = [...new Set(base.map(f => f.p.ritmo).filter(Boolean))];
  if (!aps.some(([k]) => k === tabla.ap)) tabla.ap = ''; if (!ritmos.includes(tabla.ritmo)) tabla.ritmo = '';
  const opc = (l, x) => l.map(([k, t]) => `<option value="${esc(k)}"${k === x ? ' selected' : ''}>${esc(t)}</option>`).join('');
  v.innerHTML = `<div class="cab-vista"><a href="${origen}" class="btn-ico" aria-label="Volver">${C.ico('atras')}</a><h1>Tabla de datos</h1></div>
    <div class="dt-cab"><p class="nota">${esc(queMiro(sel))}</p><button type="button" class="btn primario peq" id="dt-excel"${base.length ? '' : ' disabled'}>${C.ico('descargar', 'peq')} Descargar Excel</button></div>
    ${chip ? `<p class="dt-chip"><span>${esc(chip)}</span><a href="#/datos${q?.get('de') ? '?de=' + enc(q.get('de')) : ''}" id="dt-todas" aria-label="Quitar este filtro y ver todas">Ver todas</a></p>` : ''}
    ${base.length ? `<div class="dt-filtros"><select id="dt-ap" aria-label="Apertura"><option value="">Todas las aperturas</option>${opc(aps, tabla.ap)}</select><select id="dt-color" aria-label="Color">${opc([['', 'Los dos colores'], ['b', 'Con blancas'], ['n', 'Con negras']], tabla.color)}</select>${ritmos.length > 1 ? `<select id="dt-ritmo" aria-label="Ritmo"><option value="">Todos los ritmos</option>${opc(ritmos.map(r => [r, r]), tabla.ritmo)}</select>` : ''}</div>
    <p class="nota dt-cuantas" aria-live="polite"></p>
    <div class="dt-caja"><table class="dt"><thead><tr></tr></thead><tbody></tbody></table><button type="button" class="btn dt-mas" hidden>Ver más</button></div>` : '<p class="nada">Aún no hay partidas analizadas para esta tabla.</p>'}`;
  if (!base.length) return;
  const cab = v.querySelector('.dt thead tr'), cuerpo = v.querySelector('.dt tbody'), mas = v.querySelector('.dt-mas');
  // La tabla ocupa el alto que queda libre: se mueve ella, no la página (con muy poca altura, como el móvil girado, también la página)
  const caja = v.querySelector('.dt-caja'), pie = v.closest('main') || v;
  const medir = () => { const alto = innerHeight - (caja.getBoundingClientRect().top + scrollY) - parseFloat(getComputedStyle(pie).paddingBottom) - 2; caja.style.maxHeight = Math.max(260, Math.floor(alto)) + 'px'; };
  addEventListener('resize', medir); C.limpieza(() => removeEventListener('resize', medir));
  let filas = [];
  const fila = f => `<tr data-id="${f.p.id}">${COLS.map((c, i) => `<td class="${c.n ? 'n' : ''}${c.w ? ' w' : ''}">${i === 1 ? `<a href="#/partida/${f.p.id}">${c.h(f)}</a>` : c.h(f)}</td>`).join('')}</tr>`;
  const pintar = () => {
    filas = base.filter(f => (!tabla.ap || f.rep.apertura?.id === tabla.ap) && (!tabla.color || (tabla.color === 'b') === f.blancas) && (!tabla.ritmo || f.p.ritmo === tabla.ritmo));
    const c = COLS.find(x => x.k === tabla.orden) || COLS[0];
    filas.sort((a, b) => { const x = c.v(a), y = c.v(b); if (x == null || y == null) return (x == null) - (y == null); return (typeof x === 'string' ? x.localeCompare(y, 'es') : x - y) * (tabla.baja ? -1 : 1); });
    cab.innerHTML = COLS.map(x => `<th class="${x.n ? 'n' : ''}" aria-sort="${x.k === c.k ? (tabla.baja ? 'descending' : 'ascending') : 'none'}"><button type="button" data-ord="${x.k}"${x.tit ? ` title="${x.tit}" aria-label="${x.tit}"` : ''}>${x.t}${x.k === c.k ? (tabla.baja ? ' ▾' : ' ▴') : ''}</button></th>`).join('');
    cuerpo.innerHTML = filas.slice(0, tabla.vistas).map(fila).join('');
    mas.hidden = filas.length <= tabla.vistas;
    const p = filas.length ? Math.round(filas.reduce((s, f) => s + f.pt, 0) / filas.length * 100) : 0;
    v.querySelector('.dt-cuantas').textContent = filas.length ? `${parts(filas.length)} · ${p} % de los puntos` : 'Ninguna partida con ese filtro.';
    v.querySelector('#dt-excel').disabled = !filas.length;
  };
  const verMas = () => { const n = tabla.vistas; tabla.vistas += 40; cuerpo.insertAdjacentHTML('beforeend', filas.slice(n, tabla.vistas).map(fila).join('')); mas.hidden = filas.length <= tabla.vistas; };
  pintar(); medir(); requestAnimationFrame(medir);
  cab.addEventListener('click', e => { const b = e.target.closest('[data-ord]'); if (!b) return; const c = COLS.find(x => x.k === b.dataset.ord);
    if (tabla.orden === c.k) tabla.baja = !tabla.baja; else { tabla.orden = c.k; tabla.baja = !!c.baja; } pintar(); cab.querySelector(`[data-ord="${c.k}"]`).focus({ preventScroll: true }); });
  cuerpo.addEventListener('click', e => { if (e.target.closest('a')) return; const t = e.target.closest('tr'); if (t) C.ir('#/partida/' + t.dataset.id); });
  mas.addEventListener('click', verMas);
  for (const [id, k] of [['dt-ap', 'ap'], ['dt-color', 'color'], ['dt-ritmo', 'ritmo']]) v.querySelector('#' + id)?.addEventListener('change', e => { tabla[k] = e.target.value; tabla.vistas = 40; pintar(); });
  if ('IntersectionObserver' in window) { const o = new IntersectionObserver(l => { if (l.some(x => x.isIntersecting) && !mas.hidden) verMas(); }, { root: caja, rootMargin: '400px' }); o.observe(mas); C.limpieza(() => o.disconnect()); }
  v.querySelector('#dt-excel').addEventListener('click', () => {
    const filtro = [chip, tabla.ap && aps.find(([k]) => k === tabla.ap)?.[1], tabla.color && (tabla.color === 'b' ? 'con blancas' : 'con negras'), tabla.ritmo].filter(Boolean).join(' · ');
    entregar(hacerExcel(I.analizar({ sel }, filas), filtro), `MdP-tabla-de-datos-${C.hoy()}.xlsx`);
  });
}
// El archivo, por el menú Compartir en el iPhone y el iPad; en los demás, a Descargas. La app no se queda copia.
async function entregar(blob, nombre) {
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const f = new File([blob], nombre, { type: blob.type });
  if (apple && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = nombre; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000);
  C.aviso(`Guardado en Descargas: ${nombre}`);
}

export function hacerExcel(S, filtro = '') {
  const L = p => (p.lichess_id ? `https://lichess.org/${p.lichess_id}${p.color === 'black' ? '/black' : ''}` : null);
  const r = [], t = s => ({ v: s, b: true }), R = (n, x) => [n, x.n, x.g, x.e, x.p, x.pct, x.prec];
  r.push([t('Qué hay aquí'), queMiro(S.sel) + (filtro ? ` · ${filtro}` : '')], ['Hecho el', fecha(C.hoy())], []);
  r.push([t('Resultados'), t('Partidas'), t('Ganadas'), t('Tablas'), t('Perdidas'), t('Puntos'), t('Precisión')], R('Total', S.tot), R('Con blancas', S.color.blancas), R('Con negras', S.color.negras), ...S.ritmos.map(x => R(x.r[0].toUpperCase() + x.r.slice(1), x)), []);
  r.push([t('Aperturas'), t('Partidas'), t('Ganadas'), t('Tablas'), t('Perdidas'), t('Puntos'), t('Precisión'), t('Jugadas que aguantas')], ...S.aperturas.map(a => [...R(a.a.nombre, a), a.aguanta]), []);
  const M = x => [x.nombre, x.n, x.graves, null, null, x.pct, x.acc, x.caida];
  const cabJ = n => [t(n), t('Jugadas'), t('Errores graves'), null, null, t('% graves'), t('Precisión'), t('Pérdida media')];
  r.push(cabJ('Fases'), ...S.fases.map(M), [], cabJ('Piezas'), ...S.piezas.map(M), []);
  r.push([t('Rematar y reloj')], ['Con ventaja decisiva (+3 o más)', S.ventajas.length], ['De ellas, sin ganar', S.escapan.length], ['No ganadas con reloj', S.reloj.noGanadas.length], ['De ellas, con más de un minuto de sobra', S.reloj.sobra.length], ['Errores graves en 5 segundos o menos, con tiempo', S.reloj.deprisa], ['Errores graves con menos de 30 segundos', S.reloj.apurado]);
  const cp = x => (x == null ? null : x / 100), et = { b: 'Error grave', m: 'Error', i: 'Imprecisión' };
  return libroExcel([
    { nombre: 'Resumen', cols: [{ t: 'Memorias de Peón', w: 44 }, { t: '', w: 12 }, { t: '', w: 14 }, { t: '', w: 9 }, { t: '', w: 10 }, { t: '', w: 11, f: '%' }, { t: '', w: 11, f: 'n1' }, { t: '', w: 22, f: 'n1' }], filas: r },
    { nombre: 'Partidas', filtro: true, cols: [['Fecha', 12, 'fecha'], ['Rival', 22], ['Color', 9], ['Resultado', 11], ['Puntos', 8, 'n1'], ['Ritmo', 9], ['Mi Elo', 8], ['Elo rival', 9], ['Mi apertura', 40], ['Apertura (nombre completo)', 40], ['Mi precisión', 12, 'n0'], ['Precisión rival', 13, 'n0'], ['Errores graves', 14], ['Errores', 9], ['Imprecisiones', 13], ['Mejor ventaja (peones)', 20, 'n1'], ['Se escapó', 10], ['Reloj al acabar (s)', 17], ['Jugadas en mi repertorio', 22], ['Quién se sale', 18], ['Jugadas', 9], ['Enlace', 34]].map(([a, w, f]) => ({ t: a, w, f })),
      filas: S.filas.map(f => [String(f.fecha).slice(0, 10), rivalDe(f.p), f.blancas ? 'Blancas' : 'Negras', RES[f.pt], f.pt, f.p.ritmo || '', f.p.elo_propio, f.p.elo_rival, f.rep.apertura?.nombre || '', f.p.apertura || '', f.prec, f.a.prec?.rival ?? null, cuenta(f, 'b'), cuenta(f, 'm'), cuenta(f, 'i'), cp(f.max), S.escapan.includes(f) ? 'Sí' : '', f.fin, f.aguanta ?? null, saleTxt(f, enLetras), Math.ceil(f.ej.jugadas.length / 2), L(f.p) ? { v: L(f.p), url: L(f.p) } : '']) },
    { nombre: 'Errores', filtro: true, cols: [['Fecha', 12, 'fecha'], ['Rival', 22], ['Color', 9], ['Mi apertura', 40], ['Jugada', 12], ['Lo mejor', 12], ['Tipo', 13], ['Fase', 13], ['Pieza', 10], ['Ventaja antes', 14, 'n1'], ['Ventaja después', 15, 'n1'], ['Pierdo (% de ganar)', 18, 'n1'], ['Segundos pensados', 17], ['Reloj (s)', 10], ['Concepto', 26], ['Mi porqué', 18]].map(([a, w, f]) => ({ t: a, w, f })),
      filas: S.filas.flatMap(f => { const con = new Map(C.fallosDe(f.p).map(c => [c.x.ply, c.e.nombre])); return f.jug.filter(j => j.t).map(j => [String(f.fecha).slice(0, 10), rivalDe(f.p), f.blancas ? 'Blancas' : 'Negras', f.rep.apertura?.nombre || '', num(j.ply, j.san, enLetras), enLetras(j.x.mejor), et[j.t], I.FASES[j.fase], I.PIEZAS[j.pieza], cp(j.antes), cp(j.desp), j.caida, j.seg, j.rel, con.get(j.ply) || '', I.PORQUE[f.a.porque?.[j.ply]] || '']); }) },
  ]);
}

// ---------------------------------------------------------------------
//  EL INFORME (#/informe): hojas A4. Lo que se lee aquí y el PDF son el mismo dibujo
// ---------------------------------------------------------------------
export function hacerInforme(S) {
  const sf = S.sel.fuente === 'stockfish', tit = sf ? 'Tu juego contra Stockfish' : 'Tu juego real en Lichess';
  const h = new Hojas(tit, `${tit} · ${fecha(C.hoy())} · Memorias de Peón`), L = enLetras, n = S.filas.length;
  const ref = f => { h.enlaces[f.p.id] = { app: `#/partida/${f.p.id}`, web: f.p.lichess_id ? `https://lichess.org/${f.p.lichess_id}${f.blancas ? '' : '/black'}` : null }; return `[[${rivalDe(f.p).replace(/[[\]|*]/g, '')}|${f.p.id}]]`; };
  const una = x => (x ? `una de cada ${Math.max(2, Math.round(100 / x))}` : 'ninguna'), fs = S.filas.map(f => String(f.fecha).slice(0, 10)).filter(Boolean).sort();
  const T = S.tot, resF = (nom, x, fuerte) => [nom, x.n, x.g, x.e, x.p, `**${x.pct ?? '–'} %**`, x.prec == null ? '–' : dec(x.prec, 0), ...(fuerte ? [{ fuerte }] : [])];
  const COLR = nom => [{ t: nom, w: 5.4 }, { t: 'Partidas', w: 1.3, a: 'd' }, { t: 'Ganadas', w: 1.3, a: 'd' }, { t: 'Tablas', w: 1.1, a: 'd' }, { t: 'Perdidas', w: 1.3, a: 'd' }, { t: 'Puntos', w: 1.2, a: 'd' }, { t: 'Precisión', w: 1.3, a: 'd' }];
  const quien = C.nombre() || '';
  h.h1(tit);
  h.p(`${quien ? quien + ' · ' : ''}${S.sel.n === '50' ? 'Últimas 50 partidas' : 'Todas tus partidas'} · ${sf && S.sel.ritmo === 'todas' ? 'todos los ritmos' : RIT[S.sel.ritmo]}${S.sel.aps === 'rep' ? ', con tu repertorio' : ', todas las aperturas'}${fs.length ? ` · ${fecha(fs[0])} a ${fecha(fs.at(-1))}` : ''}`, { c: '#6f6254', sep: 12 });
  h.cifras([[String(n), S.ritmos.length ? S.ritmos.map(x => `${x.n} de ${x.r}`).join(' y ') : 'partidas'], [`${T.pct} %`, `de los puntos: ${T.g} ganadas, ${T.e} tablas y ${T.p} perdidas`], [T.prec == null ? '–' : dec(T.prec, 0), 'de precisión media'], [`${S.escapan.length} de ${S.ventajas.length}`, 'ventajas decisivas que se escaparon']]);
  const deb = S.debiles.map(d => textoDebil(d, L));
  if (deb.length) {
    h.h2('Lo más importante');
    deb.forEach((d, i) => h.punto(`${i + 1}. ${d.titulo}${/[.!?]$/.test(d.titulo) ? '' : '.'}`, d.frase));
    const mejor = S.aperturas.filter(a => a.n >= 4).sort((a, b) => b.pct - a.pct)[0];
    if (mejor && mejor.pct >= 60) h.p(`**Lo que mejor te va:** ${mejor.a.nombre}, con el ${mejor.pct} % de los puntos en ${mejor.n} partidas.`);
    h.h2('Qué entrenaría, por orden');
    const QUE = { escapan: '**Rematar.** Juega contra Stockfish, desde la posición donde ibas ganando, una de las partidas de «Ventajas que se escapan». Una al día.', fase: d => `**${d.fase?.nombre}.** Practica tus errores de esa fase, de 10 en 10, y luego el cálculo de variantes.`, pieza: d => `**${d.pieza?.nombre}.** Practica tus errores con esa pieza y repasa las fichas donde manda.`,
      reloj: '**Pensar un poco más.** Antes de mover, una pregunta: ¿qué amenaza su última jugada?', apuros: '**Repartir el tiempo.** Juega la apertura de memoria y guarda el reloj para el medio juego.', salida: d => `**Tu línea.** Repasa el tramo de «${d.salida.f.rep.linea?.nombre || d.salida.f.rep.apertura.nombre}».`, sorpresa: d => `**Una respuesta nueva.** Prepara qué jugar contra ${num(d.salida.ply, d.salida.san, L)}.` };
    h.lista(deb.map(d => (typeof QUE[d.k] === 'function' ? QUE[d.k](d) : QUE[d.k])));
    h.nota('En MdP, cada punto tiene su botón «Entrenarlo»: Mi progreso, pestaña Partidas.');
  } else if (n < I.MIN_CONSEJO) h.p(`Son pocas partidas para sacar conclusiones: con ${I.MIN_CONSEJO} empiezan los consejos.`);
  if (S.mejora && !S.mejora.faltan) { const { ahora: a, antes: b } = S.mejora; h.h2('¿Mejoras?');
    h.tabla([{ t: 'Tus 25 últimas, contra las 25 de antes', w: 5 }, { t: 'Antes', w: 1.5, a: 'd' }, { t: 'Ahora', w: 1.5, a: 'd' }], [['Puntos', `${b.pct} %`, `**${a.pct} %**`], ['Precisión', dec(b.prec, 0), `**${dec(a.prec, 0)}**`], ['Errores graves cada 10 jugadas', dec(b.graves), `**${dec(a.graves)}**`]]); }
  h.h2('Tu repertorio', '1');
  h.tabla(COLR('Apertura'), [resF('Con blancas', S.color.blancas, true), ...S.aperturas.filter(a => a.a.color === 'white').map(a => resF(a.a.nombre, a)), resF('Con negras', S.color.negras, true), ...S.aperturas.filter(a => a.a.color !== 'white').map(a => resF(a.a.nombre, a))]);
  h.p(`De media sigues lo preparado **${dec(S.aguanta)} jugadas**. Te sales tú en ${S.quien.yo} de las ${n} partidas y el rival en ${S.quien.rival}.${S.quien.orden ? ` En otras ${S.quien.orden} fue solo otro orden de jugadas.` : ''}`);
  const sal = S.salidas.filter(s => s.n >= 2).slice(0, 8);
  if (sal.length) { h.h3('Dónde se rompe'); h.tabla([{ t: 'Apertura', w: 4.4 }, { t: 'Se juega', w: 1.5 }, { t: 'Tu línea', w: 1.5 }, { t: 'Quién', w: 1.2 }, { t: 'Veces', w: 0.9, a: 'd' }, { t: 'Puntos', w: 1.1, a: 'd' }],
    sal.map(s => [s.f.rep.apertura.nombre, num(s.ply, s.san, L), s.quien === 'yo' && s.esperada ? num(s.kl, s.esperada, L) : 'sin preparar', s.quien === 'yo' ? 'Tú' : 'El rival', s.n, `**${s.pct} %**`])); }
  h.h2('Las fases de la partida', '2');
  const fm = [...S.fases].sort((a, b) => b.pct - a.pct)[0];
  h.p('De cada 100 jugadas tuyas, cuántas son un error grave. Más larga, peor.', { z: 9, c: '#6f6254' });
  h.barras(S.fases.map(f => ({ t: f.nombre, v: f.pct, txt: dec(f.pct), nota: `precisión ${dec(f.acc, 0)}`, fuerte: f === fm })));
  if (fm?.pct) h.p(`**Qué significa.** En ${fm.k === 'apertura' ? 'la apertura' : fm.k === 'medio' ? 'el medio juego' : 'los finales'}, ${una(fm.pct)} jugadas tuyas es un error grave.${S.fases.length > 1 ? ` ${S.fases.filter(f => f !== fm).map(f => `En ${f.k === 'apertura' ? 'la apertura' : f.k === 'medio' ? 'el medio juego' : 'los finales'}, ${una(f.pct)}`).join('. ')}.` : ''}`);
  h.h2('Tus piezas', '3');
  h.p('Lo que pierdes de media con cada jugada de esa pieza, en puntos de probabilidad de ganar. Más larga, peor.', { z: 9, c: '#6f6254' });
  const pm = S.piezas.find(x => x.k !== 'K' && x.n >= 20);
  h.barras(S.piezas.map(x => ({ t: x.nombre, v: x.caida, txt: dec(x.caida), nota: `${x.n} jugadas`, fuerte: x === pm })));
  h.tabla([{ t: 'Precisión', w: 2 }, ...S.piezas.map(x => ({ t: x.nombre, w: 1.2, a: 'd' }))], [['Medio juego', ...S.piezas.map(x => dec(x.medio.acc, 0))], ['Final', ...S.piezas.map(x => dec(x.final.acc, 0))]]);
  h.h2('Ventajas que se escapan', '4');
  if (!S.escapan.length) h.p(S.ventajas.length ? `Ganaste las ${S.ventajas.length} partidas en las que tuviste ventaja decisiva. ¡Bien rematadas!` : 'Todavía no hay partidas con ventaja decisiva.');
  else { h.p(`En ${S.ventajas.length} de ${n} partidas tuviste una ventaja decisiva (+3 o más) y ${S.escapan.length} no las ganaste. Esta es la jugada en la que se fue:`);
    h.tabla([{ t: 'Día', w: 1.5 }, { t: 'Rival', w: 3 }, { t: 'Jugada', w: 1.5 }, { t: 'Ventaja', w: 2.6 }, { t: 'Reloj', w: 1.1, a: 'd' }, { t: 'Final', w: 1.4, a: 'd' }],
      S.escapan.map(f => [fecha(f.fecha), ref(f), f.suelta ? num(f.suelta.ply, f.suelta.san, L) : 'el tiempo', f.suelta ? `de ${venta(f.suelta.antes)} a ${venta(f.suelta.desp)}` : '', f.suelta?.rel != null ? reloj(f.suelta.rel) : '–', RES[f.pt]])); }
  h.h2('El reloj', '5');
  const R = S.reloj;
  if (!R.n) h.p('Estas partidas no guardan el reloj de cada jugada.');
  else { h.p(`De las ${R.noGanadas.length} que no ganaste, en **${R.sobra.length}** te sobraba más de un minuto. De tus ${R.graves} errores graves, **${R.deprisa}** los jugaste en 5 segundos o menos teniendo tiempo, y **${R.apurado}** con menos de 30 segundos.`);
    if (R.porFase.length > 1) { h.p('Segundos que piensas por jugada:', { z: 9, c: '#6f6254' }); h.barras(R.porFase.map(x => ({ t: I.FASES[x.k], v: x.seg, txt: dec(x.seg), nota: '' })), { uni: ' s' }); } }
  h.h2('Rivales y damas', '6');
  h.tabla(COLR('Rivales'), [['Más flojos (50 puntos menos, o más)', S.rival.flojos], ['Parecidos', S.rival.iguales], ['Más fuertes (50 puntos más, o más)', S.rival.fuertes]].filter(([, x]) => x.n).map(([t, x]) => resF(t, x)));
  h.tabla(COLR('Al cambiar las damas…'), [['Ibas ganando (+3 o más)', S.damas.ganando], ['Partida abierta', S.damas.igual], ['Ibas perdiendo (–3 o peor)', S.damas.perdiendo], ['No se cambiaron en jugadas seguidas', S.damas.sin]].filter(([, x]) => x.n).map(([t, x]) => resF(t, x)));
  h.nota('Con pocas partidas en un grupo, tómalo como una pista, no como una conclusión.');
  h.h2('Qué he contado');
  h.p(`**Dentro:** ${n} partidas${sf ? ' contra Stockfish, de las que cuentan para tu Elo' : ' de blitz y rápida'}, ${S.sel.aps === 'rep' ? 'con las aperturas de tu repertorio' : 'con cualquier apertura'} y con su análisis. **Fuera:** ${[S.fuera?.length && `${S.fuera.length} de otra apertura que elegiste tú`, S.sinAnalisis?.length && `${S.sinAnalisis.length} sin análisis`, S.sinVentaja?.length && `${S.sinVentaja.length} sin la ventaja de cada jugada`, sf ? 'amistosas, prácticas y Freestyle' : 'la bala'].filter(Boolean).join('; ')}.`);
  h.nota(`Las evaluaciones son de ${sf ? 'Stockfish, dentro de la app' : 'Lichess'}. La precisión de cada partida es la de su análisis; la de fases y piezas, la media de tus jugadas con la fórmula de Lichess. Por eso no son iguales.`);
  return h;
}
export function vInforme(v, _id, q) {
  deDonde(q); const sel = leerSel(), S = I.resumir(C, sel);
  v.innerHTML = `<div class="cab-vista"><a href="${origen}" class="btn-ico" aria-label="Volver">${C.ico('atras')}</a><h1>Informe</h1></div>
    ${S.filas.length ? `<div class="dt-cab"><p class="nota">${esc(queMiro(sel))}</p><span class="inf-btn"><button type="button" class="btn peq" id="inf-zoom" aria-pressed="false">${C.ico('ampliar', 'peq')} Ampliar</button><button type="button" class="btn primario peq" id="inf-pdf">${C.ico('descargar', 'peq')} Descargar PDF</button></span></div>
    <div class="inf-hojas"></div>` : '<p class="nada">Aún no hay partidas analizadas para hacer el informe.</p>'}`;
  if (!S.filas.length) return;
  const h = hacerInforme(S), caja = v.querySelector('.inf-hojas'), z = v.querySelector('#inf-zoom');
  caja.innerHTML = h.svg().join('');
  // Las hojas son A4 fijas: en el móvil se leen ampliadas, deslizando hacia el lado
  const zoom = (on, x = 0, y = null) => { const r = caja.getBoundingClientRect(), py = y == null ? null : (y - r.top) / r.height; caja.classList.toggle('grande', on); z.setAttribute('aria-pressed', on); z.innerHTML = `${C.ico(on ? 'reducir' : 'ampliar', 'peq')} ${on ? 'Reducir' : 'Ampliar'}`;
    if (on) caja.scrollLeft = x * caja.scrollWidth - caja.clientWidth / 2; if (py != null) window.scrollBy(0, caja.getBoundingClientRect().top + py * caja.getBoundingClientRect().height - y); };
  z.addEventListener('click', () => zoom(!caja.classList.contains('grande')));
  caja.addEventListener('dblclick', e => { const r = caja.getBoundingClientRect(); zoom(!caja.classList.contains('grande'), (e.clientX - r.left) / r.width, e.clientY); });
  v.querySelector('#inf-pdf').addEventListener('click', () => entregar(h.pdf(), `MdP-informe-${sel.fuente}-${C.hoy()}.pdf`));
}

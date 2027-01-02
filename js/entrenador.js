// =====================================================================
//  MdP · entrenador.js — EL ENTRENADOR SEMANAL (6.45.0)
//  No empieza solo: es un icono en Inicio. Tú creas el plan (objetivo, ritmo, hoy o el lunes) y él reparte las tareas
//  de 7 días; se marcan solas. Una semana nueva solo empieza si lo dices: si paras, no pasa nada.
//  Se guarda en ajustes.entrenador = { etapas: [{ id, ob, rt, bala, desde, hasta, pausa, ini, fin, semanas: [{ id, desde, hasta, rt, t, r }] }] }
//  y lo que haces cada día, en ajustes.diario = { día: { e: ejercicios, l: tramos, c1…c4: cálculos por largo, f: finales } }.
//  «Cumplido» (las tareas) y «mejorado» (tus partidas de Lichess) van siempre por separado.
// =====================================================================
import * as I from './insights.js';
import { reloj } from './grafica.js';
import { escapar as esc } from './tablero.js';

let C = null;   // lo que presta la app
export const iniciar = c => { C = c; };

const NUEVAS = 20, TOPE = 40, MIN_EJ = 20;      // partidas nuevas para comparar · las que más se miran · ejercicios para empezar
const dec = (x, n = 1) => (x == null ? '–' : x.toFixed(n).replace('.', ','));
const mediana = l => { const s = [...l].sort((a, b) => a - b), k = s.length >> 1; return !s.length ? null : s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2; };
const media = l => l.reduce((a, b) => a + b, 0) / Math.max(1, l.length);
const dia = f => (f.p || f).fecha?.slice(0, 10) || '';
const forzada = j => j.t === 'b' && /[x+#]/.test(j.x?.mejor || '');
const graves = (f, vale = () => true) => f.jug.filter(j => j.t === 'b' && vale(j)).length;
const n1 = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

// ---------------------------------------------------------------------
//  LOS OBJETIVOS: qué se mide en cada partida (menos es mejor) y qué se practica a la semana, en ritmo normal
// ---------------------------------------------------------------------
const OB = {
  tactica: { t: 'Ver jaques y capturas', mide: 'jaques o capturas buenos que se te pasan por partida', val: f => graves(f, j => forzada(j)), tareas: { e: 40, c1: 20, m: 4, r: 3 },
    consejo: 'Antes de mover, busca los jaques y las capturas: primero los suyos, luego los tuyos.' },
  tiempo: { t: 'Usar tu tiempo en las rápidas', mide: 'errores graves por partida rápida', vale: f => f.p.ritmo === 'rápida', val: f => graves(f), tareas: { e: 20, c2: 20, m: 4, r: 4 },
    consejo: 'Gasta el tiempo cuando la posición cambia: tras un cambio de piezas, una amenaza o un jaque.' },
  medio: { t: 'Medio juego', mide: 'errores graves en el medio juego, por partida', val: f => graves(f, j => j.fase === 'medio'), tareas: { m: 8, c2: 20, e: 20, r: 3 },
    consejo: 'Antes de cada jugada, di qué buscas con ella. Si no lo sabes, mejora tu peor pieza.' },
  rematar: { t: 'Rematar lo ganado', mide: 'de tus partidas con +3 no las ganas', pct: true, vale: f => f.max >= I.GANANDO, val: f => (f.pt < 1 ? 1 : 0), tareas: { f: 12, c2: 20, e: 20, r: 3 },
    consejo: 'Con ventaja, cambia piezas, no peones. Y antes de atacar, mira qué amenaza tu rival.' },
  apertura: { t: 'Salir bien de la apertura', mide: 'errores graves en la apertura, por partida', val: f => graves(f, j => j.fase === 'apertura'), tareas: { a: 8, l: 20, e: 20, r: 3 },
    consejo: 'Desarrolla, enroca y no muevas dos veces la misma pieza sin motivo. Si tu rival se sale, mira antes qué amenaza.' },
};
const TAREA = {
  e: { ico: 'entrenar', t: 'Ejercicios', corto: 'Ejercicios', s: 'Repasar 10, 5 o 3, Woodpecker o Desafío.', href: '#/repaso?n=10', btn: 'Practicar' },
  c1: { ico: 'calculo', t: 'Cálculos de variantes', corto: 'Cálculos', s: 'Con el botón «Cálculo» de cualquier ejercicio, o aquí.', href: '#/repaso?variantes=2', btn: 'Calcular' },
  c2: { ico: 'calculo', t: 'Cálculos de 2 jugadas', corto: 'Cálculos', s: 'De 2 jugadas tuyas o más.', href: '#/repaso?variantes=2', btn: 'Calcular' },
  m: { ico: 'juegos', t: 'Medio juego sin red', corto: 'Medio juego', s: 'Partidas del juego, con premio o sin él.', href: '#/medio-sin-red', btn: 'Jugar' },
  f: { ico: 'corona', t: 'Final sin red', corto: 'Finales', s: 'Finales jugados, con premio o sin él.', href: '#/final-sin-red', btn: 'Jugar' },
  a: { ico: 'juegos', t: 'Apertura sin red', corto: 'Aperturas', s: 'Partidas del juego, con premio o sin él.', href: '#/sin-red', btn: 'Jugar' },
  l: { ico: 'repertorio', t: 'Tramos de tus líneas', corto: 'Tramos', s: 'Con «1 tramo», «1 línea» o desde tu Repertorio.', href: '#/repaso?linea=auto', btn: 'Practicar' },
  r: { ico: 'reloj', t: 'Partidas rápidas', corto: 'Rápidas', s: 'En Lichess (luego las traes) o <a href="#/jugar">contra Stockfish</a>.', href: 'https://lichess.org/', btn: 'Lichess' },
};
const RITMOS = [['suave', 'Suave', 'unos 10 min al día', .5], ['normal', 'Normal', 'unos 20 min', 1], ['intenso', 'Intenso', 'unos 40 min', 2]];
const hayLineas = () => C.aperturas().some(a => (a.lineas || []).length);
function tareasDe(ob, rt) {
  const k = RITMOS.find(r => r[0] === rt)?.[3] || 1, t = { ...OB[ob].tareas };
  if (t.l && !hayLineas()) { delete t.l; t.e = 40; }   // sin repertorio, ejercicios
  return Object.fromEntries(Object.entries(t).map(([x, n]) => [x, Math.ceil(n * k)]));
}

// ---------------------------------------------------------------------
//  LO QUE HACES: se cuenta, no se apunta a mano
// ---------------------------------------------------------------------
const mias = () => C.D.lista('partidas').filter(p => !p.borrado_en && p.clase !== 'modelo');
function hecho(k, desde, hasta) {
  const en = f => f >= desde && f <= hasta, a = C.ajustes();
  if (k === 'm') return (a.medio?.partidas || []).filter(p => en(p.f)).length;
  if (k === 'a') return (a.sinRed?.partidas || []).filter(p => en(p.f)).length;
  if (k === 'r') return mias().filter(p => en(dia(p)) && ['rápida', 'clásica'].includes(p.ritmo) && p.resultado && (p.lichess_id || (p.origen === 'motor' && p.juego?.tipo === 'partida' && !p.juego.misLineas && !p.juego.freestyle))).length;
  const claves = k === 'c1' ? ['c1', 'c2', 'c3', 'c4'] : k === 'c2' ? ['c2', 'c3', 'c4'] : [k];
  return Object.entries(a.diario || {}).reduce((s, [d, x]) => s + (en(d) ? claves.reduce((q, c) => q + (x[c] || 0), 0) : 0), 0);
}
// Una semana: cada tarea con lo hecho, y si está cumplida («c»), a medias («m») o sin terminar («s»)
function semana(s) {
  const l = Object.entries(s.t || {}).filter(([k]) => TAREA[k]).map(([k, n]) => { const x = s.r?.[k] ?? hecho(k, s.desde, s.hasta); return { k, n, x, ok: x >= n }; });
  const ok = l.filter(x => x.ok).length, parte = media(l.map(x => Math.min(1, x.x / x.n)));
  return { l, ok, n: l.length, toda: l.length > 0 && ok === l.length, como: ok === l.length ? 'c' : ok || parte >= .5 ? 'm' : 's' };
}

// ---------------------------------------------------------------------
//  TUS PARTIDAS: blitz y rápidas de Lichess ya analizadas, sean de tu repertorio o no (las de bala, si las pides)
// ---------------------------------------------------------------------
const medidas = bala => I.medidasLichess(C, bala);
const hayBala = () => mias().some(p => p.lichess_id && p.ritmo === 'bala' && C.analisisDe(p.id));
function valorDe(ob, F) { const l = F.filter(f => !OB[ob].vale || OB[ob].vale(f)); return l.length ? media(l.map(OB[ob].val)) : null; }
const cifra = (ob, x) => (x == null ? '–' : OB[ob].pct ? `${Math.round(x * 100)} %` : dec(x));

// Los objetivos, del que más pesa al que menos, con tu dato
function objetivos(F) {
  const r = [], n = F.length; if (!n) return r;
  const J = F.flatMap(f => f.jug), g = J.filter(j => j.t === 'b'), ritmo = (l, t) => (t.length ? l.length / t.length : 0), base = ritmo(g, J) || 1;
  const fz = g.filter(forzada).length, parte = g.length ? fz / g.length : 0;
  r.push({ k: 'tactica', peso: parte * 100, d: g.length ? `En ${fz} de tus ${g.length} errores graves${parte >= .45 && parte < .5 ? ', casi la mitad' : parte >= .5 ? ', la mitad o más' : ''}, la jugada buena era un jaque o una captura.` : 'Mirar primero lo que obliga.' });
  const rap = F.filter(f => f.p.ritmo === 'rápida'), rel = rap.filter(f => f.fin != null && f.a.tc?.[0]);
  if (rel.length >= 5) { const queda = mediana(rel.map(f => f.fin)), de = mediana(rel.map(f => f.a.tc[0])), gr = media(rap.map(f => graves(f)));
    if (queda / de >= .4) r.push({ k: 'tiempo', peso: gr >= 1 ? 50 * queda / de : 15, d: `Cometes ${dec(gr)} errores graves por rápida y acabas con ${reloj(queda)} de los ${reloj(de)} sin usar.` }); }
  for (const [k, txt] of [['medio', 'en el medio juego'], ['apertura', 'en la apertura']]) {
    const Jf = J.filter(j => j.fase === k), gf = Jf.filter(j => j.t === 'b');
    r.push({ k, peso: 32 * Math.min(1.4, ritmo(gf, Jf) / base), d: g.length ? `${gf.length} de tus ${g.length} errores graves llegan ${txt}.` : 'Sin errores graves ahí.' });
  }
  const V = F.filter(f => f.max >= I.GANANDO), es = V.filter(f => f.pt < 1).length;
  if (V.length >= 4) r.push({ k: 'rematar', peso: es / V.length * 100, d: `En ${V.length} partidas llegaste a tener +3. No ganaste ${es}.` });
  return r.sort((a, b) => b.peso - a.peso);
}

// ¿HAS MEJORADO? Tus partidas nuevas contra las de antes, cada ritmo con el suyo. Con pocas no se dice nada, y si la
// diferencia puede ser casualidad, tampoco se da por segura (z: cuántas veces supera lo que bailan los números solos).
export function comparar(ob, F, desde, hasta = '9999') {
  const G = F.filter(f => !OB[ob].vale || OB[ob].vale(f)), enPlan = f => dia(f) >= desde && dia(f) <= hasta;
  const todas = (ob === 'rematar' ? F : G).filter(enPlan).length, nuevas = G.filter(enPlan).slice(0, TOPE), viejas = G.filter(f => dia(f) < desde);
  if (todas < NUEVAS) return { v: 'falta', n: todas };
  let a = 0, b = 0, va = 0, vb = 0, n = 0; const partes = [];
  for (const r of new Set(nuevas.map(f => f.p.ritmo))) {
    const x = nuevas.filter(f => f.p.ritmo === r).map(OB[ob].val), y = viejas.filter(f => f.p.ritmo === r).slice(0, TOPE).map(OB[ob].val);
    if (y.length >= 5) { partes.push([x, y]); n += x.length; }
  }
  if (n < (ob === 'rematar' ? 8 : NUEVAS / 2)) return { v: 'sin', n: todas };
  const suelta = l => { const m = media(l), v = l.reduce((s, x) => s + (x - m) ** 2, 0) / Math.max(1, l.length - 1); return Math.max(v, OB[ob].pct ? .1 : Math.max(m, .5) * .8) / l.length; };
  for (const [x, y] of partes) { const w = x.length / n; a += w * media(y); b += w * media(x); va += w * w * suelta(y); vb += w * w * suelta(x); }
  const z = (a - b) / Math.sqrt(va + vb);
  return { v: z >= 1.96 ? 'mejor' : z >= 1 ? 'parece' : z <= -1.96 ? 'peor' : z <= -1 ? 'parecepeor' : 'igual', a, b, n };
}
const VEREDICTO = {
  mejor: ['Has mejorado', 'La diferencia es clara: no parece casualidad.'],
  parece: ['Parece que mejoras', 'Aún no es seguro: con tan pocas partidas, puede ser casualidad.'],
  igual: ['Sigues igual', 'No hay una diferencia que se pueda dar por buena.'],
  parecepeor: ['Ahora te sale algo peor', 'Aún no es seguro: con tan pocas partidas, puede ser casualidad.'],
  peor: ['Ahora te sale peor', 'La diferencia es clara. Quizá convenga cambiar de objetivo o bajar el ritmo.'],
  sin: ['Aún no se puede saber', 'No tengo bastantes partidas tuyas de antes, del mismo ritmo, para comparar.'],
};
const ETIQ = { mejor: 'Mejoraste', parece: 'Parece que mejoraste', igual: 'Igual', parecepeor: 'Algo peor', peor: 'Peor' };

// ---------------------------------------------------------------------
//  EL PLAN: en qué punto está
// ---------------------------------------------------------------------
const etapas = () => C.ajustes().entrenador?.etapas || [];
const activa = () => etapas().filter(e => !e.hasta && OB[e.ob]).at(-1) || null;
const guardar = l => C.guardarAjustes({ entrenador: { ...(C.ajustes().entrenador || {}), etapas: l } });
const cambiar = (e, x) => guardar(etapas().map(y => (y.id === e.id ? { ...y, ...x } : y)));
const unaSemana = (ob, rt, desde) => ({ id: desde, desde, hasta: C.sumarDias(desde, 6), rt, t: tareasDe(ob, rt) });
const lunes = () => { const h = C.hoy(), d = new Date(h + 'T12:00:00').getDay(); return C.sumarDias(h, ((8 - d) % 7) || 7); };
function punto() {
  const e = activa(); if (!e) return null;
  const s = e.semanas.at(-1), hoy = C.hoy();
  return { e, s, n: e.semanas.length, x: semana(s), dia: Math.round((new Date(hoy + 'T12:00:00') - new Date(s.desde + 'T12:00:00')) / 864e5) + 1,
    est: e.pausa ? 'pausa' : hoy < s.desde ? 'espera' : hoy > s.hasta ? 'balance' : 'marcha' };
}
// Al cerrar una semana o una etapa se guarda lo hecho, para siempre
const cerrada = s => ({ ...s, r: Object.fromEntries(semana(s).l.map(x => [x.k, x.x])) });
const cerrarEtapa = e => { const hoy = C.hoy(), c = comparar(e.ob, medidas(e.bala), e.desde, hoy); return { ...e, hasta: hoy, pausa: null, fin: c.v, semanas: e.semanas.map(s => (s.r ? s : cerrada(s))) }; };
async function crear({ ob, rt, cuando, bala }) {
  const desde = cuando === 'lunes' ? lunes() : C.hoy();
  const nueva = { id: crypto.randomUUID(), ob, rt, desde, ini: valorDe(ob, medidas(bala).slice(0, NUEVAS)), ...(bala ? { bala: true } : {}), semanas: [unaSemana(ob, rt, desde)] };
  // La que había se cierra (si no llegó a empezar, no deja rastro)
  await guardar([...etapas().filter(e => e.hasta || e.desde <= C.hoy()).map(e => (e.hasta ? e : cerrarEtapa(e))), nueva]);
}
async function otraSemana(e, rt) {
  const hoy = C.hoy(), u = e.semanas.at(-1), desde = hoy > u.hasta ? hoy : C.sumarDias(hoy, 1);   // si acabaste antes, la nueva empieza mañana
  const ult = cerrada(hoy > u.hasta ? u : { ...u, hasta: hoy });
  await cambiar(e, { pausa: null, rt, semanas: [...e.semanas.slice(0, -1), ult, unaSemana(e.ob, rt, desde)] });
}

// ---------------------------------------------------------------------
//  PANTALLAS
// ---------------------------------------------------------------------
const ico = (...x) => C.ico(...x);
const corta = f => new Date(f + 'T12:00:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });
const entre = (a, b) => (a === b ? corta(a) : a.slice(0, 7) === b.slice(0, 7) ? `del ${+a.slice(8)} al ${corta(b)}` : `del ${corta(a)} al ${corta(b)}`);
const barra = p => `<span class="en-ba"><i style="width:${Math.round(Math.min(1, Math.max(0, p)) * 100)}%"></i></span>`;
const cab = (etq, tit, mas = '') => `<div class="en-cab">${ico('silbato')}<div>${etq ? `<span class="etq">${etq}</span>` : ''}<h2>${tit}</h2></div>${mas}</div>`;
const fuera = h => (/^https/.test(h) ? ' target="_blank" rel="noopener"' : '');

// Inicio: solo si hay un plan en marcha. Sin plan, nada (queda el icono, abajo)
export function tarjeta() {
  const p = punto(); if (!p || p.est === 'pausa') return '';
  const txt = p.est === 'balance' ? 'Semana terminada: mira tu balance' : p.est === 'espera' ? `Empieza el ${corta(p.s.desde)}` : `Día ${p.dia} de 7 · ${p.x.ok} de ${p.x.n} ${p.x.ok === 1 ? 'hecha' : 'hechas'}`;
  return `<a class="tarjeta en-mini" href="#/entrenador">${ico('silbato')}<span class="en-mt"><b>${OB[p.e.ob].t}</b><small>${txt}</small></span>
    ${p.est === 'marcha' ? `<span class="en-tira" aria-hidden="true">${p.x.l.map(t => `<i style="--x:${Math.round(Math.min(1, t.x / t.n) * 100)}%"></i>`).join('')}</span>` : ''}${ico('flecha', 'peq')}</a>`;
}
// Mi progreso: lo primero, si lo estás cumpliendo; y tus etapas
export function htmlProgreso() {
  const p = punto(), viejas = etapas().filter(e => e.hasta && OB[e.ob]).reverse();
  if (!p && !viejas.length) return '';
  const his = viejas.length ? `<details class="en-his"${p ? '' : ' open'}><summary>Mis etapas</summary><ul>${viejas.map(e => `<li><span><b>${OB[e.ob].t}</b><small>${n1(e.semanas.length, 'semana', 'semanas')} · desde el ${corta(e.desde)}</small></span>
      <span class="en-pu">${e.semanas.map(s => `<i class="${semana(s).como}"></i>`).join('')}</span><em class="${e.fin === 'mejor' || e.fin === 'parece' ? '' : 'ig'}">${ETIQ[e.fin] || 'Sin datos suficientes'}</em></li>`).join('')}</ul>
    <p class="en-ley"><span><i class="c"></i> cumplida</span> <span><i class="m"></i> a medias</span> <span><i class="s"></i> sin terminar: no cuenta como fallo</span></p></details>` : '';
  const est = p && { marcha: `día ${p.dia} de 7`, balance: 'semana terminada', espera: `empieza el ${corta(p.s.desde)}`, pausa: 'en pausa' }[p.est];
  return `<section class="tarjeta en-prog">${p ? `${cab(`Tu entrenador · ${est}`, OB[p.e.ob].t, `<a class="btn" href="#/entrenador">${p.est === 'balance' ? 'Ver el balance' : 'Ver mi plan'}</a>`)}
    <p class="en-va">${p.x.toda ? '<b>Semana cumplida.</b>' : `Llevas <b>${p.x.ok} de ${p.x.n}</b> tareas de esta semana.`}</p>
    <ul class="en-tres">${p.x.l.map(t => `<li class="${t.ok ? 'hecha' : ''}"><span>${TAREA[t.k].corto}</span>${barra(t.x / t.n)}<b>${t.x} <small>de ${t.n}</small></b></li>`).join('')}</ul>` : cab('', 'Tu entrenador', '<a class="btn" href="#/entrenador">Crear un plan</a>')}${his}</section>`;
}

export function vEntrenador(v, _id, q) {
  const p = punto();
  v.innerHTML = `<div class="cab-vista"><a href="#/inicio" class="btn-ico" aria-label="Volver">${ico('atras')}</a><h1>Entrenador</h1></div><div class="en-malla"></div>`;
  const m = v.querySelector('.en-malla');
  if (!p || q?.get('ver') === 'crear') return pintarCrear(v, m, p);
  if (p.est === 'pausa') return pintarPausa(m, p);
  if (p.est === 'balance' || (q?.get('ver') === 'balance' && p.est === 'marcha')) return pintarBalance(m, p);
  pintarPlan(m, p);
}

// --- Crear el plan
const elegido = { ob: null, rt: 'normal', cuando: 'hoy', bala: false, todos: false };
function pintarCrear(v, m, p) {
  const F = medidas(elegido.bala), obs = objetivos(F), ej = C.ejerciciosHechos(), faltaP = F.length < I.MIN_CONSEJO, faltaE = ej < MIN_EJ, puede = !faltaP && !faltaE;
  if (!obs.some(o => o.k === elegido.ob)) elegido.ob = obs[0]?.k || null;
  const ver = elegido.todos ? obs : obs.slice(0, 1).concat(obs.slice(1).filter(o => o.k === elegido.ob)), d = lunes();
  const req = (ok, t, s) => `<li class="${ok ? 'si' : ''}">${ok ? ico('check') : '<span class="en-gu">–</span>'}<span><b>${t}</b><small>${s}</small></span></li>`;
  const seg = (n, l, val) => `<div class="en-seg${l.length === 2 ? ' dos' : ''}" role="group">${l.map(([k, t, s]) => `<button type="button" data-${n}="${k}" aria-pressed="${k === val}">${t}<small>${s}</small></button>`).join('')}</div>`;
  m.innerHTML = `<div class="en-col">
      <section class="tarjeta en-pres${puede ? '' : ' en-llena'}">${cab('', 'Soy tu entrenador, creado con IA')}
        <p>¿Quieres entrenar con un plan semanal? Stockfish analiza tus partidas, y yo busco en ellas dónde pierdes más y te propongo qué practicar. Tú decides cuándo.</p>
        <p class="nota">No sustituyo a un maestro. Hacen falta paciencia y constancia.</p></section>
      <section class="tarjeta${puede ? '' : ' en-llena'}"><h2>${puede ? 'Lo que tengo para empezar' : 'Lo que necesito para empezar'}</h2><ul class="en-req">
        ${req(!faltaP, n1(F.length, 'partida analizada', 'partidas analizadas'), `Mínimo, ${I.MIN_CONSEJO}. ${elegido.bala ? 'Blitz, rápidas y bala' : 'Blitz y rápidas'} de Lichess, sean de tu repertorio o no.`)}
        ${req(!faltaE, n1(ej > 999 ? String(ej).replace(/\B(?=(\d{3})+$)/g, '.') : ej, 'ejercicio o repaso hecho', 'ejercicios y repasos hechos'), `Mínimo, ${MIN_EJ}.`)}</ul>
        ${hayBala() ? `<label class="check"><input type="checkbox" id="en-bala"${elegido.bala ? ' checked' : ''}><span>Contar también mis partidas bala</span></label>` : ''}</section>
      ${puede ? `<section class="tarjeta en-llena"><h2>Tu semana</h2><p class="nota">Se reparte como quieras. Cada tarea se marca sola.</p><ul class="en-prev">${Object.entries(tareasDe(elegido.ob, elegido.rt)).map(([k, n]) => `<li>${ico(TAREA[k].ico)}<span>${TAREA[k].t}</span><b>${n}</b></li>`).join('')}</ul></section>` : ''}</div>
    <div class="en-col">${puede ? `<section class="tarjeta"><h2>Qué vamos a mejorar</h2><p class="nota">Lo que más te cuesta ahora, primero.</p><div class="en-obs">${ver.map(o => `<button type="button" class="en-ob" data-ob="${o.k}" aria-pressed="${o.k === elegido.ob}"><span><b>${OB[o.k].t}</b><small>${esc(o.d)}</small></span>${ico('check')}</button>`).join('')}</div>
        ${elegido.todos || obs.length < 2 ? '' : '<button type="button" class="btn en-otro" id="en-otros">Ver otros</button>'}</section>
      <section class="tarjeta en-llena"><h2>Cuánto tiempo tienes</h2>${seg('rt', RITMOS, elegido.rt)}
        <h2 class="en-h2">Cuándo empiezas</h2>${seg('cuando', [['hoy', 'Hoy', `hasta el ${corta(C.sumarDias(C.hoy(), 6))}`], ['lunes', 'El lunes', `el ${corta(d)}`]], elegido.cuando)}
        <button type="button" class="btn primario en-crear" id="en-crear">Crear mi plan</button><p class="nota en-pie">${p ? 'Tu plan de ahora se cierra y queda en tus etapas.' : 'Podrás pausarlo, cambiarlo o quitarlo cuando quieras.'}</p></section>`
      : `<section class="tarjeta en-llena"><h2>Cómo conseguirlo</h2><ol class="en-pasos">
        ${faltaP ? '<li><b>Juega en Lichess</b>, en blitz o en rápidas.</li><li><b>Pide el análisis.</b> Al acabar la partida, en Lichess, pulsa «Solicitar un análisis informático».</li><li><b>Tráelas aquí</b>, en Partidas, con «Elegir de Lichess». Si ya las tenías sin analizar, ábrelas y toca «Traer el análisis».</li>' : ''}
        ${faltaE ? '<li><b>Haz unos ejercicios</b> con «Repasar 10», en Inicio.</li>' : ''}</ol>
        <div class="fila-btn">${faltaP ? '<a class="btn primario" href="#/partidas">Ir a Partidas</a>' : ''}${faltaE ? `<a class="btn${faltaP ? '' : ' primario'}" href="#/repaso?n=10">Repasar 10</a>` : ''}</div></section>`}</div>`;
  const otra = () => pintarCrear(v, m, p);
  m.onclick = async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'en-crear') { b.disabled = true; await crear(elegido); Object.assign(elegido, { ob: null, todos: false, cuando: 'hoy' }); C.aviso('Plan creado'); return C.repintar('#/entrenador'); }
    if (b.id === 'en-otros') elegido.todos = true;
    for (const k of ['ob', 'rt', 'cuando']) if (b.dataset[k]) elegido[k] = b.dataset[k];
    const sel = ['ob', 'rt', 'cuando'].find(k => b.dataset[k]), val = sel && b.dataset[sel]; otra();
    (sel ? m.querySelector(`[data-${sel}="${val}"]`) : m.querySelector('.en-ob'))?.focus({ preventScroll: true });
  };
  m.onchange = e => { if (e.target.id === 'en-bala') { elegido.bala = e.target.checked; otra(); } };
}

// --- El plan en marcha
function tareaHtml(t, e) {
  const T = TAREA[t.k]; let { s, href } = T;
  if (t.k === 'e' && e.ob === 'tactica' && I.erroresDe({ filas: medidas(e.bala).slice(0, 50) }, 'forzada').size >= 5) { href = '#/repaso?errores=lichess&solo=forzada&de=50.todas.todas&volver=' + encodeURIComponent('#/entrenador'); s = 'Aquí, los jaques y capturas que se te pasaron. También valen Repasar, Woodpecker y Desafío.'; }
  return `<li class="${t.ok ? 'hecha' : ''}"><span class="en-ic">${ico(t.ok ? 'check' : T.ico)}</span><div><p><b>${T.t}</b><span class="en-nu">${t.x} <small>de ${t.n}</small></span></p>${barra(t.x / t.n)}<small>${s}</small></div>${t.ok ? '<span class="en-listo">Hecha</span>' : `<a class="btn peq" href="${href}"${fuera(href)}>${T.btn}</a>`}</li>`;
}
function pintarPlan(m, p) {
  const { e, s, x } = p, o = OB[e.ob], F = medidas(e.bala), c = comparar(e.ob, F, e.desde), espera = p.est === 'espera';
  const sem = mias().filter(g => g.lichess_id && ['blitz', 'rápida', ...(e.bala ? ['bala'] : [])].includes(g.ritmo) && dia(g) >= s.desde && dia(g) <= s.hasta), sin = sem.filter(g => !C.analisisDe(g.id)).length;
  const letras = 'DLMXJVS', dias = Array.from({ length: 7 }, (_, i) => `<span class="${i + 1 < p.dia ? 'on' : i + 1 === p.dia ? 'hoy' : ''}"><i></i>${letras[new Date(C.sumarDias(s.desde, i) + 'T12:00:00').getDay()]}</span>`).join('');
  m.innerHTML = `<section class="tarjeta en-pres ancha">${cab(`Tu objetivo · semana ${p.n}${p.n <= 2 ? ' de 2' : ''}`, o.t, `<div class="en-dias" role="img" aria-label="${espera ? 'Aún no ha empezado' : `Día ${p.dia} de 7`}">${dias}</div>`)}</section>
    <div class="en-col"><section class="tarjeta en-llena"><h2>Tus tareas</h2><p class="nota">${espera ? `Empiezan a contar el ${corta(s.desde)}.` : x.toda ? '¡Semana cumplida! Lo que hagas de más también suma.' : 'A tu ritmo: si un día no puedes, no pasa nada.'}</p><ul class="en-tar">${x.l.map(t => tareaHtml(t, e)).join('')}</ul>
      ${x.toda ? '<a class="btn primario en-crear" href="#/entrenador?ver=balance">Ver el balance</a>' : ''}</section></div>
    <div class="en-col"><section class="tarjeta"><h2>Cómo sabremos si mejoras</h2>${medicion(e, c)}</section>
      <section class="tarjeta"><h2>Tus partidas de Lichess</h2><p>${sem.length ? `De esta semana has traído <b>${sem.length}</b>.${sin ? ` ${sin === 1 ? 'Falta' : 'Faltan'} <b>${sin}</b> por analizar.` : ' Todas, analizadas.'}` : 'De esta semana aún no has traído ninguna.'}</p><div class="fila-btn"><a class="btn" href="#/partidas">${sin ? 'Traer y analizar' : 'Traer partidas'}</a></div></section>
      <section class="tarjeta en-llena"><h2>Un consejo para tus partidas</h2><p>${o.consejo}</p></section></div>
    <div class="en-acc ancha"><a class="btn" href="#/entrenador?ver=crear">Cambiar objetivo</a><button type="button" class="btn" data-acc="pausa">Pausar</button><button type="button" class="btn" data-acc="fin">Terminar el plan</button></div>`;
  acciones(m, p);
}
function medicion(e, c) {
  const o = OB[e.ob];
  if (c.v === 'falta' || c.v === 'sin') return `<div class="en-med"><div><b>${cifra(e.ob, e.ini)}</b><span>${o.mide}, al empezar</span></div><div class="aun"><b>–</b><span>aún no se puede saber</span></div></div>
    <p class="nota en-falta">${c.v === 'falta' ? `${barra(c.n / NUEVAS)}Llevas ${n1(c.n, 'partida nueva analizada', 'partidas nuevas analizadas')} de las ${NUEVAS} que hacen falta${e.ob === 'tiempo' ? ' (solo rápidas)' : ''}.` : VEREDICTO.sin[1]}</p>`;
  const [t, d] = VEREDICTO[c.v], cl = { mejor: 'mejor', peor: 'peor' }[c.v] || '';
  return `<div class="en-med"><div><b>${cifra(e.ob, c.a)}</b><span>antes</span></div>${ico('flecha', 'en-fl')}<div class="${cl}"><b>${cifra(e.ob, c.b)}</b><span>ahora</span></div></div><p class="en-ver"><b>${t}.</b> ${d}</p>
    <p class="nota">${o.mide[0].toUpperCase() + o.mide.slice(1)}. ${c.n} partidas nuevas contra las de antes, cada ritmo con el suyo.</p>`;
}

// --- El balance de la semana
function pintarBalance(m, p) {
  const { e, s, x } = p, c = comparar(e.ob, medidas(e.bala), e.desde), pr = e.semanas.length > 1 ? semana(e.semanas.at(-2)) : null;
  const bien = c.v === 'mejor' || c.v === 'parece', antes = p.est === 'marcha';
  const tit = x.toda ? (bien ? 'Has cumplido y vas a mejor' : 'Has cumplido tu semana') : x.n > 2 && x.ok === x.n - 1 ? 'Has cumplido casi todo' : x.como === 'm' ? 'Has cumplido una parte' : 'Semana sin terminar';
  const frase = x.como === 's' ? 'No cuenta como fallo. Sigue cuando quieras, quizá con un ritmo más suave.'
    : c.v === 'mejor' && p.n >= 2 ? 'Este objetivo ya se nota en tus partidas. Es buen momento para pasar a otro.'
    : c.v === 'peor' && p.n >= 2 ? 'Tus partidas aún no lo notan. Prueba con otro objetivo o con menos ritmo.'
    : c.v === 'falta' ? 'Lo que has practicado ya está hecho. Para saber si se nota en tus partidas, hacen falta más.'
    : p.n < 2 ? 'El objetivo es de dos semanas: yo seguiría con lo mismo.' : 'Yo seguiría una semana más con lo mismo.';
  const otro = (c.v === 'mejor' || c.v === 'peor') && p.n >= 2;
  m.innerHTML = `<section class="tarjeta en-pres ancha">${cab(`Balance · ${entre(s.desde, antes ? C.hoy() : s.hasta)}`, tit)}<p>${frase}</p></section>
    <div class="en-col"><section class="tarjeta en-llena"><h2>Lo que has cumplido</h2><ul class="en-req">${x.l.map(t => `<li class="${t.ok ? 'si' : ''}">${t.ok ? ico('check') : '<span class="en-gu">–</span>'}<span><b>${TAREA[t.k].t}</b></span><span class="en-nu">${t.x} <small>de ${t.n}</small></span></li>`).join('')}</ul>
      <p class="en-sem"><b>${x.ok} de ${x.n}</b> tareas${pr ? ` · la semana anterior, ${pr.ok} de ${pr.n}` : ''}</p></section></div>
    <div class="en-col"><section class="tarjeta en-llena"><h2>Lo que ha cambiado en tus partidas</h2>${medicion(e, c)}</section></div>
    <section class="tarjeta ancha"><h2>¿Y la semana que viene?</h2><div class="en-sig"><button type="button" class="btn${otro ? '' : ' primario'}" data-acc="seguir">Seguir igual</button><button type="button" class="btn" data-acc="ritmo" aria-expanded="false">Cambiar el ritmo</button><a class="btn${otro ? ' primario' : ''}" href="#/entrenador?ver=crear">Otro objetivo</a><button type="button" class="btn" data-acc="pausa">Descansar</button></div>
      <div class="en-seg" id="en-ritmos" hidden>${RITMOS.map(([k, t, d]) => `<button type="button" data-rt="${k}" aria-pressed="${k === e.rt}">${t}<small>${d}</small></button>`).join('')}</div>
      <p class="nota en-pie">${antes ? 'La semana nueva empieza mañana.' : 'La semana nueva empieza hoy, cuando lo elijas.'}</p></section>`;
  acciones(m, p);
}

// --- En pausa: lo último que hiciste y seguir
function pintarPausa(m, p) {
  const { e, s, x } = p, misma = C.hoy() <= s.hasta && !x.toda;
  m.innerHTML = `<section class="tarjeta en-pres ancha">${cab('En pausa', OB[e.ob].t)}<p>Estás descansando desde el ${corta(e.pausa)}. En tu última semana hiciste <b>${x.ok} de ${x.n}</b> tareas.</p>
      <ul class="en-tres">${x.l.map(t => `<li class="${t.ok ? 'hecha' : ''}"><span>${TAREA[t.k].corto}</span>${barra(t.x / t.n)}<b>${t.x} <small>de ${t.n}</small></b></li>`).join('')}</ul></section>
    <section class="tarjeta ancha"><h2>¿Volvemos?</h2><p class="nota">${misma ? `Sigues con la misma semana, que acaba el ${corta(s.hasta)}.` : 'Empiezas una semana nueva. La de antes se queda como está: no cuenta como fallo.'}</p>
      <div class="en-sig tres"><button type="button" class="btn primario" data-acc="volver">Seguir</button><a class="btn" href="#/entrenador?ver=crear">Otro objetivo</a><button type="button" class="btn" data-acc="fin">Terminar el plan</button></div></section>`;
  acciones(m, p);
}
function acciones(m, p) {
  const { e } = p, ya = () => C.repintar('#/entrenador');
  m.onclick = async ev => {
    const r = ev.target.closest('[data-rt]'), b = ev.target.closest('[data-acc]');
    if (r) { await otraSemana(e, r.dataset.rt); return ya(); }
    if (!b) return;
    const a = b.dataset.acc;
    if (a === 'ritmo') { const c = m.querySelector('#en-ritmos'); c.hidden = !c.hidden; b.setAttribute('aria-expanded', !c.hidden); return; }
    if (a === 'seguir') await otraSemana(e, e.rt);
    if (a === 'pausa') { await cambiar(e, { pausa: C.hoy() }); C.aviso('En pausa. Te espero aquí'); }
    if (a === 'volver') C.hoy() <= p.s.hasta && !p.x.toda ? await cambiar(e, { pausa: null }) : await otraSemana(e, e.rt);
    if (a === 'fin') {
      if (!confirm('¿Terminar el plan? Lo que has hecho queda en «Mis etapas», en Mi progreso.')) return;
      await guardar(etapas().filter(x => x.id !== e.id || x.desde <= C.hoy()).map(x => (x.id === e.id ? cerrarEtapa(x) : x))); C.aviso('Plan terminado');
    }
    ya();
  };
}

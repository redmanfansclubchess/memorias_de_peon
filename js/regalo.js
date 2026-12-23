// =====================================================================
//  MdP · regalo.js — LA VERSIÓN DE REGALO
//  · La bienvenida (solo la primera vez): el mensaje de cada amigo (bienvenidas.txt,
//    según su enlace «…?para=nombre»), su nombre, su dispositivo, instalarla,
//    su usuario de Lichess y sus copias.
//  · Las copias: sin nube, son lo que protege lo suyo. En el iPhone y el iPad se abre
//    el menú Compartir («Guardar en Archivos»); en Android y el Mac, a Descargas.
//  · «Para empezar», en la Guía.
// =====================================================================
let C = null;
export function iniciar(ctx) { C = ctx; }

export const DISPOSITIVOS = [
  ['android', '📱', 'Móvil Android'], ['tablet', '📲', 'Tablet Android'], ['iphone', '📱', 'iPhone'], ['ipad', '📲', 'iPad'], ['mac', '💻', 'Mac'],
];
const esApple = d => d === 'iphone' || d === 'ipad';
export const instalada = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

// Cómo instalarla y dónde van las copias, según el dispositivo
export function textoInstalar(d) {
  if (esApple(d)) return `<ol class="rg-pasos"><li>Ábrela en <b>Safari</b>.</li><li>Pulsa <b>Compartir</b> (el cuadrado con la flecha hacia arriba).</li>
    <li>Elige <b>«Añadir a pantalla de inicio»</b> y pulsa <b>Añadir</b>.</li><li>Ábrela siempre desde su icono: así Safari no borra nada.</li></ol>
    <p class="nota">En el ${d === 'ipad' ? 'iPad' : 'iPhone'}, la app instalada guarda sus cosas aparte de Safari: sigue desde el icono.</p>`;
  if (d === 'mac') return `<ol class="rg-pasos"><li>En <b>Safari</b>: menú <b>Archivo → «Añadir al Dock»</b>.</li>
    <li>En <b>Chrome</b>: el icono de instalar, a la derecha de la barra de direcciones (o menú ⋮ → «Guardar y compartir» → «Instalar»).</li><li>Ábrela desde el Dock o el Launchpad.</li></ol>`;
  return `<ol class="rg-pasos"><li>Ábrela en <b>Chrome</b>.</li><li>Pulsa el menú <b>⋮</b> (arriba a la derecha).</li>
    <li>Elige <b>«Instalar aplicación»</b> o <b>«Añadir a pantalla de inicio»</b>, y confirma.</li><li>Ábrela desde su icono, como cualquier app${d === 'tablet' ? ' de la tablet' : ''}.</li></ol>`;
}
export function textoCopias(d) {
  if (esApple(d)) return `<p>Al pulsar <b>«Hacer copia»</b> se abre el menú Compartir: elige <b>«Guardar en Archivos»</b> y la carpeta <b>«MdP copias»</b> de iCloud Drive (la primera vez, créala con el icono de carpeta nueva). Así, aunque pierdas el ${d === 'ipad' ? 'iPad' : 'iPhone'}, tu copia sigue en iCloud.</p>
    <p>Para recuperarla: Ajustes → <b>«Restaurar desde una copia»</b> → iCloud Drive → «MdP copias».</p>`;
  if (d === 'mac') return `<p>Al pulsar <b>«Hacer copia»</b>, el archivo va a <b>Descargas</b>. Muévelo a una carpeta <b>«MdP copias»</b> en iCloud Drive o en tu Drive.</p>
    <p>Para recuperarla: Ajustes → <b>«Restaurar desde una copia»</b> y eliges el archivo.</p>`;
  return `<p>Al pulsar <b>«Hacer copia»</b>, el archivo <b>MdP-copia-(fecha).json</b> va a la carpeta <b>Descargas</b> de ${d === 'tablet' ? 'la tablet' : 'tu móvil'} (app <b>Archivos</b> → Descargas). Mejor aún: súbelo a tu <b>Google Drive</b>, a una carpeta «MdP copias»; así, aunque cambies de ${d === 'tablet' ? 'tablet' : 'móvil'}, no pierdes nada.</p>
    <p>Para recuperarla: Ajustes → <b>«Restaurar desde una copia»</b> → Descargas (o Drive).</p>`;
}

// La copia: un archivo con todo lo tuyo (también el texto de tus libros, que aquí no está en ninguna nube)
export async function hacerCopia() {
  const nombre = `MdP-copia-${C.hoy()}.json`, texto = await C.textoCopia();
  const archivo = new File([texto], nombre, { type: 'application/json' });
  const d = C.ajustes().dispositivo;
  if (esApple(d) && navigator.canShare?.({ files: [archivo] })) {
    try { await navigator.share({ files: [archivo], title: 'Copia de Memorias de Peón' }); }
    catch (e) { if (e.name === 'AbortError') return false; C.descargar(nombre, texto, 'application/json'); }
  } else C.descargar(nombre, texto, 'application/json');
  await C.guardarAjustes({ ultimaCopia: C.hoy(), copiaPospuesta: null });
  C.aviso(esApple(d) ? 'Copia hecha: guárdala en «MdP copias»' : 'Copia guardada en Descargas');
  return true;
}
export const diasSinCopia = () => { const u = C.ajustes().ultimaCopia; return u ? Math.round((new Date(C.hoy()) - new Date(u)) / 864e5) : null; };

// Los datos con los que empieza la app (fichas, ejemplos, clases y partidas modelo, sin progreso)
export async function cargarPaquete() {
  const r = await fetch('./datos-regalo.json');
  if (!r.ok) return 0;
  return C.D.restaurarCopia(await r.json());
}

// Lo de serie, al día: con cada versión nueva, los comentarios mejorados y el contenido nuevo llegan solos.
// «antes» trae la huella de los textos que se publicaron: si el tuyo no es uno de ellos es que lo has
// editado, y no se toca. Los que llevan tu tick, tampoco. Solo cambia el texto; tu progreso no.
const huella = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('');
export async function ponerAlDia(version) {
  if (C.ajustes().regaloDatos === version) return 0;
  let mejor = 0;
  const r = await fetch('./datos-regalo.json');
  if (!r.ok) return 0;
  const p = await r.json();
  if (p.version !== version) return 0;   // aún no ha llegado el archivo de esta versión: la próxima vez
  for (const nuevo of p.datos.ejemplos) {
    const antes = p.antes?.[nuevo.id]; if (!antes) continue;
    const mio = C.D.obtener('ejemplos', nuevo.id);
    if (!mio || mio.borrado_en || !mio.de_serie || mio.revisada_en || mio.pgn === nuevo.pgn) continue;
    if (!antes.includes(await huella(mio.pgn))) continue;
    await C.D.guardar('ejemplos', { ...mio, pgn: nuevo.pgn }); mejor++;
  }
  const nuevos = await traerNuevo(p.datos);
  await C.guardarAjustes({ regaloDatos: version });
  return mejor || nuevos ? { mejor, nuevos } : 0;
}

// LO NUEVO LLEGA SOLO: lo que trae esta versión y aquí no ha estado nunca (fichas, ejercicios, clases,
// partidas modelo…). Lo tuyo no se toca; lo que borraste no vuelve, ni los ejercicios de una ficha que
// borraste. Si ya tienes tu propia ficha con ese nombre, sus ejercicios van a la tuya.
export async function traerNuevo(datos) {
  const D = C.D, ahora = new Date().toISOString(), igual = new Map(), fuera = new Set(), entra = {};
  const suyo = id => igual.get(id) || id;
  const mirar = (t, sirve, gemela = null) => {
    entra[t] = [];
    for (const f of datos[t] || []) {
      const mio = D.obtenerAunBorrado(t, f.id);
      if (mio) { if (mio.borrado_en) fuera.add(f.id); continue; }
      const x = sirve({ ...f });
      if (!x) { fuera.add(f.id); continue; }
      const g = gemela?.(x);
      if (g) { igual.set(f.id, g.id); continue; }
      if (['conceptos', 'ejemplos', 'clases', 'partidas'].includes(t)) x.creado_en = ahora;   // «Nuevo» en el Cuaderno
      entra[t].push(x);
    }
  };
  const mismo = (a, b) => sinAcentos(a) === sinAcentos(b);
  const enSuBloque = x => { if (fuera.has(x.bloque_id)) return null; x.bloque_id = suyo(x.bloque_id); return x; };
  datos = { ...datos, bloques: [...(datos.bloques || [])].sort((a, b) => (a.padre_id ? 1 : 0) - (b.padre_id ? 1 : 0)) };
  const bloques = D.lista('bloques'), fichas = D.lista('conceptos'), tecnicas = D.lista('tecnicas');
  mirar('bloques', x => { if (x.padre_id) { if (fuera.has(x.padre_id)) return null; x.padre_id = suyo(x.padre_id); } return x; },
    x => bloques.find(b => mismo(b.nombre, x.nombre) && (b.padre_id || null) === (x.padre_id || null)));
  mirar('conceptos', enSuBloque, x => fichas.find(c => mismo(c.titulo, x.titulo)));
  mirar('ejemplos', x => {
    if (fuera.has(x.concepto_id)) return null;
    x.concepto_id = suyo(x.concepto_id);
    if (x.otras_fichas) x.otras_fichas = x.otras_fichas.filter(id => !fuera.has(id)).map(suyo);
    return x;
  });
  for (const t of ['clases', 'partidas', 'libros']) mirar(t, x => x);
  mirar('tecnicas', x => x, x => tecnicas.find(y => mismo(y.titulo || y.nombre, x.titulo || x.nombre)));
  if (Object.values(entra).some(l => l.length)) await D.restaurarCopia({ datos: entra });
  return entra.ejemplos.length;
}

// bienvenidas.txt: «=== nombre» y, debajo, su mensaje
const sinAcentos = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
async function mensajeDe(para) {
  if (!para) return null;
  try {
    const t = await (await fetch('./bienvenidas.txt')).text();
    let clave = null; const m = {};
    for (const l of t.split(/\r?\n/)) {
      if (/^\s*#/.test(l)) continue;
      const h = /^\s*===\s*(.+?)\s*$/.exec(l);
      if (h) { clave = sinAcentos(h[1]); m[clave] = []; m[clave].nombre = h[1]; continue; }
      if (clave) m[clave].push(l);
    }
    const x = m[sinAcentos(para)];
    return x ? { texto: x.join('\n').trim(), nombre: x.nombre } : null;
  } catch { return null; }
}
const parrafos = t => t.split(/\n\s*\n/).map(p => `<p>${C.esc(p).replace(/\n/g, '<br>')}</p>`).join('');

// LA BIENVENIDA: pantalla a pantalla; se resuelve cuando termina
export async function bienvenida(caja) {
  const para = new URLSearchParams(location.search).get('para');
  const de = await mensajeDe(para), mensaje = de?.texto;   // el nombre, tal como está escrito en bienvenidas.txt (con su tilde)
  const nombre0 = C.ajustes().nombre || de?.nombre || '';
  const pasos = ['hola', 'nombre', 'dispositivo', 'instalar', 'lichess', 'copias'];
  let i = 0;
  return new Promise(fin => {
    const pintar = () => {
      const a = C.ajustes(), d = a.dispositivo, paso = pasos[i];
      const cuerpo = {
        hola: () => `<div class="rg-msg">${mensaje ? parrafos(mensaje) : `<p>Bienvenido a <b>Memorias de Peón</b>: tu cuaderno y tu entrenador de ajedrez.</p>
            <p>Fichas de conceptos con ejemplos en el tablero, tus aperturas, repaso como en Anki, tus partidas de Lichess convertidas en ejercicios, partidas de los grandes, tus clases y Stockfish 19 dentro, sin conexión.</p>`}</div>
          <p class="rg-idea"><b>MdP es tu cuaderno:</b> la idea es que crees tus fichas y tus ejemplos con lo que aprendes en clase, en Lichess, en libros, en vídeos de YouTube o en otras apps. Para empezar, trae ya fichas con <b>ejemplos de serie</b>.</p>
          <p class="nota">Antes de empezar, cinco pasos rápidos para dejarla a tu gusto.</p>
          <button class="btn primario rg-sig" data-sig>${mensaje ? 'Abrir mi regalo 🎁' : 'Empezar'}</button>`,
        nombre: () => `<h2>¿Cómo te llamas?</h2><p>Para saludarte al abrirla.</p>
          <input id="rg-nombre" maxlength="30" value="${C.esc(nombre0)}" placeholder="Tu nombre" autocomplete="given-name">
          <button class="btn primario rg-sig" data-sig>Siguiente</button>`,
        dispositivo: () => `<h2>¿Dónde la vas a usar?</h2><p>Así te explico justo lo tuyo: cómo instalarla y dónde guardar tus copias.</p>
          <div class="rg-disp">${DISPOSITIVOS.map(([k, ic, t]) => `<button type="button" class="rg-d${d === k ? ' on' : ''}" data-disp="${k}"><span>${ic}</span>${t}</button>`).join('')}</div>`,
        instalar: () => `<h2>Instálala</h2>${instalada() ? '<p class="rg-ok">✓ Ya la tienes instalada. ¡Perfecto!</p><p>Funciona sin conexión: en el tren, en la montaña o donde no haya cobertura.</p>' : `<p>Como una app más, con su icono. Y funciona <b>sin conexión</b>: en el tren, en la montaña o donde no haya cobertura.</p>${textoInstalar(d)}`}
          <button class="btn primario rg-sig" data-sig>${instalada() ? 'Siguiente' : 'Hecho'}</button>`,
        lichess: () => `<h2>¿Juegas en Lichess?</h2><p>Escribe tu usuario y podrás traer las partidas que elijas para analizarlas con Stockfish y convertir tus errores en ejercicios. No hace falta contraseña ni conectar nada.</p>
          <p class="rg-pronto">✨ <b>En una próxima actualización:</b> conectar con tu cuenta de Lichess para enviar a un estudio de Lichess lo que prepares aquí: tus clases, fichas y líneas. La app sigue creciendo.</p>
          <input id="rg-lichess" value="${C.esc(a.lichess || '')}" placeholder="Tu usuario de Lichess" autocapitalize="off" autocorrect="off" spellcheck="false">
          <button class="btn primario rg-sig" data-sig>Siguiente</button><button type="button" class="enlace-acc rg-sin" data-sig="sin">No uso Lichess</button>`,
        copias: () => `<h2>Tus copias</h2><p>Todo lo tuyo se guarda <b>en este dispositivo</b>, sin cuentas ni nube. Por eso, de vez en cuando, haz una <b>copia</b>: la app te lo recordará cada semana.</p>
          ${textoCopias(d)}
          <button type="button" class="btn" id="rg-copia">Hacer mi primera copia</button>
          <label class="enlace-acc rg-rest">¿Vienes de otro dispositivo? Restaura tu copia<input type="file" id="rg-restaurar" accept=".json,application/json" hidden></label>
          <button class="btn primario rg-sig" data-sig>¡A jugar!</button>`,
      }[paso]();
      caja.innerHTML = `<div class="rg-bienvenida"><div class="logo-grande"><span class="mono">M<i>d</i>P</span></div>
        <h1 class="titulo-app">Memorias de Peón</h1><p class="lema">Todo peón propio es un obstáculo</p>
        <div class="tarjeta rg-tarjeta">${cuerpo}</div>
        <div class="rg-puntos">${pasos.map((_, k) => `<span class="${k === i ? 'on' : k < i ? 'hecho' : ''}"></span>`).join('')}</div>
        ${i ? '<button type="button" class="enlace-acc rg-atras" data-atras>‹ Atrás</button>' : ''}</div>`;
      caja.querySelector('input:not([type=file])')?.focus();
      caja.querySelector('[data-atras]')?.addEventListener('click', () => { i--; pintar(); });
      caja.querySelectorAll('[data-disp]').forEach(b => b.addEventListener('click', async () => { await C.guardarAjustes({ dispositivo: b.dataset.disp }); i++; pintar(); }));
      caja.querySelector('#rg-copia')?.addEventListener('click', () => hacerCopia());
      caja.querySelector('#rg-restaurar')?.addEventListener('change', async e => {
        const f = e.target.files[0]; if (!f) return;
        try { const n = await C.restaurar(JSON.parse(await f.text())); C.aviso(`Copia restaurada: ${n} elementos`); } catch (err) { alert('No se pudo restaurar: ' + err.message); }
      });
      caja.querySelectorAll('[data-sig]').forEach(b => b.addEventListener('click', async () => {
        if (paso === 'nombre') {
          const n = caja.querySelector('#rg-nombre').value.trim();
          if (!n) { caja.querySelector('#rg-nombre').focus(); return C.aviso('Escribe tu nombre'); }
          await C.guardarAjustes({ nombre: n });
        }
        if (paso === 'lichess') await C.guardarAjustes({ lichess: b.dataset.sig === 'sin' ? '' : caja.querySelector('#rg-lichess').value.trim() });
        if (paso === 'copias') { await C.guardarAjustes({ bienvenida: C.hoy() }); return fin(); }
        i++; pintar();
      }));
      caja.querySelector('#rg-nombre')?.addEventListener('keydown', e => { if (e.key === 'Enter') caja.querySelector('[data-sig]').click(); });
    };
    pintar();
  });
}

// La sección «Para empezar» de la Guía
export function htmlParaEmpezar() {
  const d = C.ajustes().dispositivo;
  return `<section class="tarjeta guia-empezar"><h2>Para empezar</h2>
    <details open><summary>💡 La idea de MdP</summary>
      <p>MdP es <b>tu cuaderno</b> de ajedrez: la idea es que crees tú las fichas y los ejemplos con lo que aprendes en clase, en Lichess, en libros, en vídeos de YouTube o en otras apps. Escribirlo con tus palabras y montarlo en el tablero es lo que hace que se quede.</p>
      <p>Para no empezar en blanco, la app trae <b>fichas con ejemplos de serie</b>: salen con la etiqueta «Ejemplos de serie». Úsalos como quieras: bórralos, cámbialos o añade los tuyos. Si uno te vale tal cual, ponle el <b>tick</b>.</p>
      <p>Una ficha pasa a <b>Trabajada</b> (en verde) cuando tiene un ejemplo tuyo o un ejemplo de serie con tu tick. En tu repaso diario salen todos los ejercicios, los nuevos poco a poco; si prefieres repasar solo los que llevan tu tick, actívalo en Ajustes → Entrenamiento.</p>
      <p>Con cada actualización pueden llegar <b>ejercicios y fichas nuevos</b>: aparecen solos, sin tocar lo tuyo ni devolverte lo que hayas borrado.</p></details>
    <details><summary>🛟 Tus copias, lo primero</summary>
      <p>Todo se guarda en este dispositivo, sin cuentas ni nube. Haz una copia cada semana (la app te lo recuerda; también con el botón «Copia» de arriba).</p>${textoCopias(d)}
      <p class="nota">Para pasar tus cosas a otro dispositivo, haz una copia en uno y restáurala en el otro.</p></details>
    <details><summary>♞ Lichess: tus partidas y el calentamiento</summary>
      <p>En Ajustes → Lichess, escribe tu usuario (sin contraseña ni permisos). Luego, en <a href="#/importar-partidas">Partidas → Traer de Lichess</a>, eliges cuáles. Stockfish las analiza aquí y tus errores se convierten en ejercicios.</p>
      <p>En <a href="#/entrenar">Entrenar</a> tienes el calentamiento con los puzzles de Lichess, por temas.</p><p class="rg-pronto">✨ <b>En una próxima actualización:</b> conectar con tu cuenta de Lichess para enviar a un estudio de Lichess lo que prepares aquí: tus clases, fichas y líneas. La app sigue creciendo.</p></details>
    <details><summary>📖 Tus aperturas y tus líneas</summary>
      <p>En <a href="#/repertorio">Repertorio</a>, crea tu apertura y mete sus líneas de una de estas tres formas:</p>
      <ul><li><b>Desde un estudio de Lichess</b>: prepara allí la línea (con variantes entre paréntesis), copia el enlace del estudio o su PGN y pégalo en «Importar líneas», dentro de la apertura. Cada variante entra como una línea.</li>
      <li><b>Con Stockfish, aquí dentro</b>: abre el tablero de análisis («Analizar»), juega la línea mirando sus 3 mejores jugadas, pulsa «Copiar la línea» y pégala en «Importar líneas».</li>
      <li><b>A mano</b>: en «Nueva línea», juega las jugadas en el tablero y comenta las tuyas.</li></ul>
      <p>El nombre de la apertura (el de Lichess, en inglés) sale solo al crear o importar la línea.</p></details>
    <details><summary>🎓 Tus clases (y la ayuda de una IA)</summary>
      <p>En <a href="#/clases">Clases</a> vienen de ejemplo las del curso de Iniciación 2 del FM Alejandro Castellanos. Puedes quedártelas o borrarlas en «Cursos, importar y borrar» → «Borrar este curso» (las fichas y los ejemplos se quedan).</p>
      <p>Crea tu curso con «Curso nuevo» y tus clases con el botón +. Para unos apuntes completos, con tableros y ejercicios, usa <b>«Importar clase»</b>: copia las instrucciones, pégalas en una IA (por ejemplo, Claude) con tus notas o fotos de la clase, y mete el archivo que te devuelva.</p></details>
    <details><summary>📚 Tus libros</summary>
      <p>En <a href="#/libros">Libros</a>, añade la ficha de cada libro (con un código para citarlo, como C21) y, si quieres, su texto: un archivo <b>.txt</b> (texto plano, UTF-8). La app busca sus capítulos y crea el índice. El texto se guarda en este dispositivo y va en tus copias.</p></details>
    <details><summary>🐟 Stockfish</summary>
      <p>Juega contra Stockfish a tu nivel, también al Freestyle (las piezas barajadas), con tu Elo y tus temporadas. Analiza cualquier posición con «Analizar». Todo sin conexión.</p></details>
  </section>`;
}

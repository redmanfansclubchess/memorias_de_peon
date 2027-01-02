// =====================================================================
//  MdP · sw.js — guarda la app en el dispositivo para usarla sin conexión.
//  Al publicar una versión nueva, cambia VERSION para que se actualice.
// =====================================================================
const VERSION = 'mdp-6.45.1';
const APP = [
  './', './index.html', './css/mdp.css', './js/app.js', './js/datos.js', './js/fusion.js', './js/tablero.js', './js/biblioteca.js', './js/repaso.js', './js/repertorio.js', './js/partidas.js', './js/comentar.js', './js/fuentes.js', './js/titulos.js', './js/apuntes.js', './js/jugar.js', './js/motor.js', './js/fallos.js', './js/analisis.js', './js/freestyle.js', './js/adivina.js', './js/sinred.js', './js/medio.js', './js/estadisticas.js', './js/entrenador.js', './js/medio.json', './js/planes.js', './js/explica.js', './js/finales.js', './js/finales.json', './js/retos.js', './js/audio.js', './js/musica.js', './js/musica-notas.js', './js/celadas.js', './js/calculo.js', './js/libre.js', './js/voz.js', './js/grafica.js', './js/insights.js', './js/insights-vistas.js', './js/informe.js', './js/excel.js', './js/aperturas.js', './js/niveles.js', './js/reto-libro.json', './js/aperturas-lichess.json', './js/modo.js', './js/regalo.js',
  './js/motor/stockfish-19-lite-single.js', './js/motor/stockfish-19-lite-single.wasm',
  './manifest.json', './favicon-32.png', './favicon-192.png', './icon-512.png', './apple-touch-icon.png',
];
// Versiones FIJAS (las probadas). Actualizar una librería es un cambio aparte, con sus pruebas.
const LIBRERIAS = [
  'https://cdn.jsdelivr.net/npm/chessground@9.2.1/assets/chessground.base.css',
  'https://cdn.jsdelivr.net/npm/chessground@9.2.1/assets/chessground.cburnett.css',
  'https://cdn.jsdelivr.net/npm/chessground@9.2.1/+esm',
  'https://cdn.jsdelivr.net/npm/chess.js@1.4.0/+esm',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/+esm',
];

// Las librerías (tablero, reglas, Supabase) van en una caja aparte que NO se borra al
// actualizar la app: así, tras una versión nueva, no hace falta internet para abrirla.
// Se guardan también los trocitos que cada librería importa (sus «/npm/…»).
const LIBS = 'mdp-librerias';
const FAMILIA = VERSION.replace(/[\d.]+$/, '');
// Solo se atienden los archivos de esta app y su página: si en la misma web hay otra app
// (la versión de regalo en su carpeta), sus archivos van a la red o a su propio sw.js
const BASE = new URL('./', self.location).pathname;
const PROPIOS = new Set(APP.map(p => new URL(p, self.location).pathname));
async function guardarLibreria(c, url, vistas = new Set()) {
  if (vistas.has(url)) return; vistas.add(url);
  let res = await c.match(url);
  if (!res) {   // la copia de la versión anterior sirve (sin gastar datos); si no hay, a internet
    res = await caches.match(url, { ignoreVary: true }) || await fetch(url);
    if (!res.ok) return;
    await c.put(url, res.clone());
  }
  if (!/\+esm|\.m?js(\?|$)/.test(url)) return;
  const texto = await res.clone().text();
  const hijos = [...texto.matchAll(/(?:from\s*|import\s*\(?\s*)["'](\/npm\/[^"']+)["']/g)].map(m => 'https://cdn.jsdelivr.net' + m[1]);
  await Promise.all(hijos.map(h => guardarLibreria(c, h, vistas).catch(() => {})));
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    await c.addAll(APP);
    const l = await caches.open(LIBS);
    await Promise.all(LIBRERIAS.map(u => guardarLibreria(l, u).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    // (los textos de tus libros, «mdp-libros-texto», se quedan: son para leerlos sin conexión)
    // Solo las versiones viejas de ESTA app («mdp-6.…» o, en la de regalo, «mdp-regalo-6.…»):
    // si la otra app vive en la misma web, sus copias no se tocan
    for (const k of await caches.keys()) if (k !== VERSION && k.startsWith(FAMILIA) && /^\d/.test(k.slice(FAMILIA.length))) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname.endsWith('supabase.co')) return;              // datos: siempre a la red
  if (url.hostname === 'cdn.jsdelivr.net') {                       // librerías: siempre la copia guardada (no caduca)
    e.respondWith(caches.match(req, { ignoreVary: true }).then(r => r || fetch(req).then(res => {
      if (res.ok) { const copia = res.clone(); caches.open(LIBS).then(c => c.put(req.url, copia)); }
      return res;
    })));
    return;
  }
  if (url.origin !== location.origin) return;
  const pagina = req.mode === 'navigate' && (url.pathname === BASE || url.pathname === BASE + 'index.html');
  if (!pagina && !PROPIOS.has(url.pathname)) return;
  // App: se sirve la copia guardada al instante y se actualiza por detrás.
  e.respondWith((async () => {
    const c = await caches.open(VERSION);
    const guardada = await c.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' ? await c.match('./index.html') : null);
    const red = fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; }).catch(() => null);
    return guardada || (await red) || new Response('Sin conexión', { status: 503 });
  })());
});

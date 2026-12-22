// =====================================================================
//  MdP · titulos.js — LOS TÍTULOS DE LOS JUGADORES (GM, IM, FM…)
//  Siempre el más alto que logró cada uno. Orden: el que lleva la partida (WhiteTitle /
//  BlackTitle), que manda siempre; esta lista (funciona sin conexión); y, para los demás,
//  la lista de la FIDE a través de Lichess, que se guarda en la partida.
//  GM-H (Gran Maestro Histórico) es una etiqueta de MdP para los grandes de antes de 1950,
//  cuando la FIDE empezó a dar títulos; GM-Hon es el honorífico, oficial de la FIDE.
// =====================================================================
export const TITULOS = { GM: 'Gran Maestro', IM: 'Maestro Internacional', FM: 'Maestro FIDE', CM: 'Candidato a Maestro', NM: 'Maestro Nacional',
  WGM: 'Gran Maestra', WIM: 'Maestra Internacional', WFM: 'Maestra FIDE', WCM: 'Candidata a Maestra',
  'GM-H': 'Gran Maestro Histórico', 'GM-HON': 'Gran Maestro Honorífico (FIDE)' };
const LISTA = {
  'GM-H': ['Paul Morphy', 'Adolf Anderssen', 'Wilhelm Steinitz', 'Siegbert Tarrasch', 'José Raúl Capablanca', 'Frank James Marshall', 'Frank Marshall',
    'Alexander Alekhine', 'Aron Nimzowitsch', 'Richard Réti', 'Emanuel Lasker'],
  'GM-HON': ['Esteban Canal'],
  GM: ['Magnus Carlsen', 'Hikaru Nakamura', 'Maxime Vachier-Lagrave', 'Jon Ludvig Hammer', 'Jorden van Foreest', 'Vladislav Kovalev', 'Wesley So', 'Yasser Seirawan',
    'Vlatko Kovacevic', 'Dragan Barlov', 'Nigel Short', 'Rafael Vaganian', 'Sergey Zagrebelny', 'Alexander Morozevich', 'Alexander Shabalov', 'Levon Aronian',
    'Peter Heine Nielsen', 'Jan Timman', 'Savielly Tartakower', 'Ossip Bernstein', 'Max Euwe', 'Wolfgang Unzicker',
    // Grandes maestros ya fallecidos: Lichess no los tiene en su lista
    'Robert James Fischer', 'Bobby Fischer', 'Boris Spassky', 'Mikhail Tal', 'Mijaíl Tal', 'Tigran Petrosian', 'Vasily Smyslov', 'Mikhail Botvinnik', 'David Bronstein',
    'Paul Keres', 'Efim Geller', 'Viktor Korchnoi', 'Bent Larsen', 'Samuel Reshevsky', 'Miguel Najdorf', 'Akiba Rubinstein', 'Svetozar Gligoric', 'Lev Polugaevsky'],
  IM: ['Ortvin Sarapu', 'Edward Lasker', 'George Alan Thomas', 'Israel Albert Horowitz', 'Rados Bakic', 'Stephen A. Muhammad'],
};
// «Carlsen, Magnus» y «Magnus Carlsen» son el mismo; sin tildes y sin iniciales sueltas («Short, Nigel D»)
const palabras = n => String(n || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ø/g, 'o').replace(/ł/g, 'l').replace(/đ/g, 'd')
  .split(/[^a-z]+/).filter(x => x.length > 1).sort();
const clave = n => palabras(n).join(' ');
const MAPA = new Map(Object.entries(LISTA).flatMap(([t, ns]) => ns.map(n => [clave(n), t])));
const anio = cab => +(String(cab.Date || cab.EventDate || '').match(/^(\d{4})/) || [])[1] || null;

// El título de un jugador de una partida modelo: quien = 'White' | 'Black'; '' si no tiene o no se sabe
export function tituloDe(cab, quien) {
  const puesto = String(cab[quien + 'Title'] || '').trim();
  if (puesto && puesto !== '-' && puesto !== '?') return puesto.toUpperCase();
  const k = clave(cab[quien]);
  if (k === 'lasker' && anio(cab) > 1941) return 'IM';   // «Lasker» a secas después de 1941: Edward (Emanuel ya había muerto)
  return MAPA.get(k) || '';
}
export const verTitulo = t => (t === 'GM-HON' ? 'GM-Hon' : t);

// Lo que dice la lista de la FIDE (por Lichess): solo si el nombre es exacto, hay un único titulado
// con ese nombre y la edad cuadra con el año de la partida. Con cualquier duda, nada.
// Devuelve el título, '' si no lo hay y null si no se ha podido preguntar.
export async function buscarTitulo(nombre, cab) {
  const k = clave(nombre), a = anio(cab);
  if (k.split(' ').length < 2 || (a && a < 1950)) return '';
  const cortar = new AbortController(), t = setTimeout(() => cortar.abort(), 6000);
  try {
    const r = await fetch('https://lichess.org/api/fide/player?q=' + encodeURIComponent(nombre), { signal: cortar.signal });
    if (!r.ok) return null;
    const con = (await r.json()).filter(x => clave(x.name) === k && x.title && TITULOS[x.title] && (!a || !x.year || a - x.year >= 8));
    return con.length === 1 ? con[0].title : '';
  } catch { return null; } finally { clearTimeout(t); }
}
// Escribe [WhiteTitle "GM"] en la cabecera, justo detrás del nombre
export function ponerTitulo(pgn, quien, titulo) {
  const tag = `[${quien}Title "${titulo}"]`, ya = new RegExp(`\\[${quien}Title\\s+"[^"]*"\\]`);
  return ya.test(pgn) ? pgn.replace(ya, () => tag) : pgn.replace(new RegExp(`\\[${quien}\\s+"[^"]*"\\]`), m => `${m}\n${tag}`);
}

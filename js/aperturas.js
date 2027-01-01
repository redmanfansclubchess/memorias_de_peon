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

// (6.43.0) Las primeras jugadas de cada familia, para enseñarlas junto a su nombre en las estadísticas de «Apertura sin red»
const JUGADAS = Object.fromEntries(`Accelerated London System=d4 d5 Bf4|Alapin Opening=e4 e5 Ne2|Alekhine Defense=e4 Nf6|Amar Opening=Nh3|Amazon Attack=d4 d5 Qd3|Anderssen's Opening=a3|Anglo-Slav Opening=d4 d6 c4 c6|Anti-Torre=d4 d5 Nf3 Bg4|Australian Defense=d4 Na6|Barnes Defense=e4 f6|Barnes Opening=f3|Barry Attack=d4 Nf6 Nf3 g6 Nc3 d5 Bf4|Basque Opening=b3 Nf6 d4|Bavarian Gambit=c4 e5 e4 d5|Benko Gambit Accepted=d4 Nf6 c4 c5 d5 b5 cxb5|Benko Gambit Declined=d4 Nf6 c4 c5 d5 b5 Nf3|Benko Gambit=d4 Nf6 c4 c5 d5 b5|Benoni Defense=d4 c5|Beyer Gambit=d4 d5 e4 e5|Bird Opening=f4|Bishop's Opening=e4 e5 Bc4|Blackmar-Diemer Gambit Accepted=d4 d5 e4 dxe4 Nc3 Nf6 f3 exf3|Blackmar-Diemer Gambit=d4 d5 e4|Blumenfeld Countergambit=d4 Nf6 c4 e6 Nf3 c5 d5 b5|Bogo-Indian Defense=d4 Nf6 c4 e6 Nf3 Bb4+|Bongcloud Attack=e4 e5 Ke2|Borg Defense=d4 g5|Busch-Gass Gambit=e4 e5 Nf3 Bc5|Canard Opening=d4 Nf6 f4|Caro-Kann Defense=e4 c6|Carr Defense=e4 h6|Catalan Opening=d4 Nf6 c4 e6 g3|Center Game Accepted=e4 e5 d4 exd4|Center Game=e4 e5 d4|Clemenz Opening=h3|Colle System=d4 d5 Nf3 Nf6 e3|Creepy Crawly Formation=a3 e5 h3 d5|Czech Defense=e4 d6 d4 Nf6 Nc3 c6|Damiano Defense=e4 e5 Nf3 f6|Danish Gambit Accepted=e4 e5 d4 exd4 c3 dxc3|Danish Gambit Declined=e4 e5 d4 exd4 c3 d5|Danish Gambit=e4 e5 d4 exd4 c3|Dresden Opening=e4 e5 Nf3 Nc6 c4|Duras Gambit=e4 f5|Dutch Defense=d4 f5|Döry Defense=d4 Nf6 Nf3 Ne4|East Indian Defense=d4 Nf6 Nf3 g6|Elephant Gambit=e4 e5 Nf3 d5|English Defense=d4 b6|English Opening=c4|English Orangutan=b4 Nf6 c4|Englund Gambit Declined=d4 e5 d5|Englund Gambit=d4 e5|Four Knights Game=e4 e5 Nf3 Nc6 Nc3 Nf6|French Defense=e4 e6|Global Opening=a3 e5 h3|Goldsmith Defense=e4 h5|Grob Opening=g4|Grünfeld Defense=d4 Nf6 c4 g6 Nc3 d5|Gunderam Defense=e4 e5 Nf3 Qe7|Gunderam Gambit=e4 e5 Nf3 c6|Hippopotamus Defense=e4 Nh6|Horwitz Defense=d4 e6|Hungarian Opening=g3|Hübsch Gambit=d4 d5 Nc3 Nf6 e4|Indian Defense=d4 Nf6|Irish Gambit=e4 e5 Nf3 Nc6 Nxe5|Italian Game=e4 e5 Nf3 Nc6 Bc4|Kangaroo Defense=d4 e6 c4 Bb4+|King's Gambit Accepted=e4 e5 f4 exf4|King's Gambit=e4 e5 f4|King's Head Opening=e4 e5 f3|King's Indian Attack=Nf3 d5 g3|King's Indian Defense=d4 Nf6 c4 g6|King's Knight Opening=e4 e5 Nf3|King's Pawn Game=e4|King's Pawn Opening=e4 e5|Kádas Opening=h4|Lasker Simul Special=g3 h5|Latvian Gambit Accepted=e4 e5 Nf3 f5 exf5|Latvian Gambit=e4 e5 Nf3 f5|Lemming Defense=e4 Na6|Levitsky Attack=d4 d5 Bg5|Lion Defense=e4 d6 d4 Nf6 Nc3 Nbd7|London System=d4 d5 Nf3 Nf6 Bf4|MacLeod Attack=e4 e5 c3|Maróczy Defense=e4 e5 d4 d6|Mason Attack=d4 d5 f4|McConnell Defense=e4 e5 Nf3 Qf6|Mengarini's Opening=e4 e5 a3|Mexican Defense=d4 Nf6 c4 Nc6|Mieses Opening=d3|Mikenas Defense=d4 Nc6|Modern Defense=e4 g6|Montevideo Defense=d4 Nf6 d5 Ng8|Napoleon Attack=e4 e5 Qf3|Neo-Grünfeld Defense=d4 Nf6 c4 g6 f3 d5|Nimzo-Indian Defense=d4 Nf6 c4 e6 Nc3 Bb4|Nimzo-Larsen Attack=b3|Nimzowitsch Defense=e4 Nc6|Old Indian Defense=d4 Nf6 c4 d6|Owen Defense=e4 b6|Pachman Wing Gambit=e4 e5 Nf3 Nc6 b4|Paleface Attack=d4 Nf6 f3|Petrov's Defense=e4 e5 Nf3 Nf6|Philidor Defense=e4 e5 Nf3 d6|Pirc Defense=e4 d6 d4 Nf6 Nc3 g6|Polish Defense=d4 b5|Polish Opening, with d5=b4 d5|Polish Opening=b4|Ponziani Opening=e4 e5 Nf3 Nc6 c3|Portuguese Opening=e4 e5 Bb5|Pseudo Queen's Indian Defense=d4 Nf6 Nf3 b6|Queen's Gambit Accepted=d4 d5 c4 dxc4|Queen's Gambit Declined=d4 d5 c4 e6|Queen's Gambit=d4 d5 c4|Queen's Indian Accelerated=d4 Nf6 c4 b6|Queen's Indian Defense=d4 Nf6 c4 e6 Nf3 b6|Queen's Pawn Game=d4|Queen's Pawn, Mengarini Attack=d4 Nf6 c4 g6 Qc2|Rapport-Jobava System, with e6=d4 d5 Nc3 e6 Bf4|Rapport-Jobava System=d4 d5 Nc3 Nf6 Bf4|Richter-Veresov Attack=d4 d5 Nc3 Nf6 Bg5|Ruy Lopez=e4 e5 Nf3 Nc6 Bb5|Réti Opening=Nf3 d5 c4|Saragossa Opening=c3|Scandinavian Defense=e4 d5|Scotch Game=e4 e5 Nf3 Nc6 d4|Semi-Slav Defense=d4 d5 c4 c6 Nc3 Nf6 Nf3 e6|Sicilian Defense=e4 c5|Slav Defense=d4 d5 c4 c6|Slav Indian=d4 Nf6 c4 c6|Sodium Attack=Na3|St. George Defense=e4 a6|Stonewall Attack=d4 d5 e3 Nf6 Bd3|Tarrasch Defense=d4 d5 c4 e6 Nc3 c5|Tayler Opening=e4 e5 Nf3 Nc6 Be2|Three Knights Opening=e4 e5 Nf3 Nc6 Nc3|Torre Attack=d4 Nf6 Nf3 e6 Bg5|Tortoise Opening=e4 e5 Bd3|Trompowsky Attack=d4 Nf6 Bg5|Valencia Opening=d3 e5 Nd2|Van Geet Opening=Nc3|Van't Kruijs Opening=e3|Veresov Attack=d4 d5 Nc3 f5|Veresov=d4 d5 Nc3 Nf6 f3|Vienna Gambit, with Max Lange Defense=e4 e5 Nc3 Nc6 f4|Vienna Game=e4 e5 Nc3|Vulture Defense=d4 Nf6 c4 c5 d5 Ne4|Wade Defense=d4 d6 Nf3 Bg4|Ware Defense=e4 a5|Ware Opening=a4|Wayward Queen Attack=e4 e5 Qh5|Zukertort Defense=e4 c5 Nf3 Na6|Zukertort Opening=Nf3|Zurich Gambit=d4 d5 g4`.split('|').map(x => x.split('=')));
export const jugadasDe = familia => JUGADAS[familia] || '';

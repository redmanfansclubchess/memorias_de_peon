// =====================================================================
//  MdP · musica-notas.js — LA PARTITURA de «Apertura sin red»
//  Aquí solo hay notas: se pueden cambiar sin tocar el juego. Quien las toca es musica.js.
//  Cada nota: [altura, cuándo empieza, cuánto dura]. La altura va en números MIDI (60 = do central, cada
//  número es un semitono) y el tiempo, en la unidad que dice cada pieza.
//  Todas son de dominio público (Grieg, Beethoven, Chopin; en el reto, Bizet, Fučík, Verdi y Beethoven); la entrada, la fanfarria y el «guan, guan» son propios.
// =====================================================================

// DURANTE LA PARTIDA · Grieg, «En la gruta del rey de la montaña» (si menor). Un compás por jugada, en corcheas.
// bajo: las dos notas que se alternan · tonica: para los acordes del acompañamiento
const A = o => [
  { bajo: [47, 54], acorde: [62, 66], notas: [[59 + o, 0, 1], [61 + o, 1, 1], [62 + o, 2, 1], [64 + o, 3, 1], [66 + o, 4, 1], [62 + o, 5, 1], [66 + o, 6, 2]] },
  { bajo: [47, 54], acorde: [61, 65], notas: [[65 + o, 0, 1], [61 + o, 1, 1], [65 + o, 2, 2], [64 + o, 4, 1], [60 + o, 5, 1], [64 + o, 6, 2]] },
  { bajo: [47, 54], acorde: [62, 66], notas: [[59 + o, 0, 1], [61 + o, 1, 1], [62 + o, 2, 1], [64 + o, 3, 1], [66 + o, 4, 1], [62 + o, 5, 1], [66 + o, 6, 1], [71 + o, 7, 1]] },
  { bajo: [50, 57], acorde: [62, 66], notas: [[69 + o, 0, 1], [66 + o, 1, 1], [62 + o, 2, 1], [66 + o, 3, 1], [69 + o, 4, 4]] },
];
const B = [
  { bajo: [42, 49], acorde: [61, 66], notas: [[66, 0, 1], [68, 1, 1], [70, 2, 1], [71, 3, 1], [73, 4, 1], [70, 5, 1], [73, 6, 2]] },
  { bajo: [42, 49], acorde: [62, 66], notas: [[74, 0, 1], [70, 1, 1], [74, 2, 2], [73, 4, 1], [70, 5, 1], [73, 6, 2]] },
  { bajo: [42, 49], acorde: [61, 66], notas: [[66, 0, 1], [68, 1, 1], [70, 2, 1], [71, 3, 1], [73, 4, 1], [70, 5, 1], [73, 6, 2]] },
  { bajo: [42, 49], acorde: [61, 66], notas: [[74, 0, 1], [70, 1, 1], [74, 2, 2], [73, 4, 4]] },
];
const FINAL = [
  { bajo: [42, 54], acorde: [66, 70], notas: [[66, 0, 1], [70, 1, 1], [73, 2, 1], [78, 3, 1], [73, 4, 1], [70, 5, 1], [73, 6, 2]] },
  { bajo: [42, 54], acorde: [66, 70], notas: [[78, 0, 1], [73, 1, 1], [78, 2, 2], [78, 4, 1], [73, 5, 1], [78, 6, 2]] },
  { bajo: [47, 54], acorde: [62, 66], notas: [[71, 0, 1], [74, 0, 1], [78, 0, 1], [71, 2, 1], [74, 2, 1], [78, 2, 1], [71, 4, 4], [74, 4, 4], [78, 4, 4], [83, 4, 4]] },
];
export const PARTIDA = { compases: [...A(0), ...B, ...A(12), ...FINAL], tempo: [120, 196] };   // negras por minuto: en la jugada 1 y en la 15

// AL ENTRAR · un si bemol mayor con sexta, desplegado al piano. En segundos
export const ENTRADA = [[46, 0, 3.6], [53, .16, 3.4], [58, .32, 3.2], [62, .5, 3], [67, .7, 2.8], [62, .98, 2.4], [70, 1.2, 2.6], [67, 1.44, 2.4], [74, 1.72, 2.6]];

// SI CORONAS · Beethoven, «Himno a la alegría» (re mayor). En negras
export const VICTORIA = {
  tempo: 168,
  notas: [[66, 0, 1], [66, 1, 1], [67, 2, 1], [69, 3, 1], [69, 4, 1], [67, 5, 1], [66, 6, 1], [64, 7, 1], [62, 8, 1], [62, 9, 1], [64, 10, 1], [66, 11, 1], [64, 12, 1.5], [62, 13.5, .5], [62, 14, 4]],
  acordes: [[50, 0], [57, 2], [50, 4], [57, 6], [50, 8], [55, 10], [57, 12], [50, 14]],
};

// SI CAES · primero el «guan, guan, guan, guan» y después Chopin, la «Marcha fúnebre» (si bemol menor). En negras
export const GUAN = [[62, 0, .42], [61, .46, .42], [60, .92, .42], [59, 1.38, 1.5]];   // en segundos
export const CAIDA = {
  tempo: 66,
  notas: [[58, 0, 1], [58, 1, .75], [58, 1.75, .25], [58, 2, 1], [61, 3, .75], [60, 3.75, .25], [60, 4, .75], [58, 4.75, .25], [58, 5, .75], [57, 5.75, .25], [58, 6, 2]],
  bajos: [[46, 53], [42, 49]],   // las campanadas del bajo, dos por compás
};

// =====================================================================
//  EL RETO DEL DÍA (6.36.0) · tiene su propia música
// =====================================================================
// Al llegar a la puerta: una fanfarria (do mayor). En segundos
export const FANFARRIA = [[67, 0, .14], [67, .17, .14], [67, .34, .14], [72, .52, .42], [67, .98, .2], [72, 1.2, .2], [76, 1.42, 1.3], [72, 1.42, 1.3], [67, 1.42, 1.3]];

// DURANTE EL RETO · Bizet, «Toreador» de Carmen (fa mayor). Un compás por jugada, en corcheas
const T1 = 5;   // está escrito en do y suena en fa
const compas = (bajo, acorde, notas, sube = 0) => ({ bajo: bajo.map(x => x + T1 - 12), acorde: acorde.map(x => x + T1), notas: notas.map(([m, a, d]) => [m + T1 + sube, a, d]) });
const DO = [60, 64], SOL7 = [59, 65], REm = [57, 65], MIm = [55, 64], MI = [56, 64];
const T9 = o => compas([53, 57], REm, [[71, 0, 1], [69, 1, .33], [71, 1.33, .33], [69, 1.67, .33], [68, 2, 1], [69, 3, 1], [62, 4, 1], [64, 5, 1], [65, 6, 2]], o);
const T10 = o => compas([55, 52], DO, [[65, 0, 1], [64, 1, 1], [60, 2, 1], [69, 3, 1], [67, 4, 4]], o);
const T11 = o => compas([55, 55], SOL7, [[67, 0, 1], [60, 1, 1], [55, 2, 1], [65, 3, 1], [64, 4, 2], [62, 6, 2]], o);
export const RETO = { tempo: [104, 152], compases: [
  compas([60, 55], DO, [[67, 0, 2], [69, 2, 1.5], [67, 3.5, .5], [64, 4, 2], [64, 6, 2]]),
  compas([60, 55], DO, [[64, 0, 1.5], [62, 1.5, .5], [64, 2, 1.5], [65, 3.5, .5], [64, 4, 4]]),
  compas([62, 60], SOL7, [[65, 0, 2], [62, 2, 1.5], [67, 3.5, .5], [64, 4, 4]]),
  compas([57, 55], REm, [[60, 0, 2], [57, 2, 1.5], [62, 3.5, .5], [55, 4, 4]]),
  compas([62, 57], REm, [[62, 0, 5], [69, 5, 1], [67, 6, 1], [65, 7, 1]]),
  compas([60, 64], DO, [[64, 0, 1], [62, 1, 1], [64, 2, 1], [65, 3, 1], [64, 4, 4]]),
  compas([59, 54], MIm, [[59, 0, 2], [64, 2, 2], [64, 4, 2], [63, 6, 1.5], [66, 7.5, .5]]),
  compas([64, 59], MI, [[71, 0, 8]]),
  T9(0), T10(0), T11(0), T9(12), T10(12), T11(12),
  compas([60, 48], DO, [[72, 0, 6], [76, 0, 6], [67, 0, 6], [84, 0, 6]]),
] };

// LOS DÍAS TROLL · Fučík, «Entrada de los gladiadores», la marcha del circo (mi bemol mayor). Un compás por jugada, en corcheas
const T2 = -2, circo = (bajo, acorde, notas) => ({ bajo: bajo.map(x => x + T2), acorde: acorde.map(x => x + T2), notas: notas.map(([m, a, d]) => [m + T2, a, d]) });
const FA = [[53, 48], [57, 60, 65]], DO7 = [[52, 48], [58, 60, 64]];
const G1 = () => circo(...FA, [[77, 0, 2], [76, 2, 2], [75, 4, 1], [76, 5, 1], [75, 6, 1], [74, 7, 1]]), G2 = () => circo(...FA, [[73, 0, 2], [72, 2, 2], [71, 4, 2], [72, 6, 2]]);
const G3 = () => circo(...FA, [[74, 0, 2], [73, 2, 2], [72, 4, 1], [74, 5, 1], [72, 6, 1], [71, 7, 1]]), G4 = () => circo(...FA, [[70, 0, 2], [69, 2, 2], [68, 4, 2], [69, 6, 2]]);
const G5 = () => circo(...DO7, [[72, 0, 2], [70, 2, 1], [70, 3, 1], [66, 4, 2], [67, 6, 2]]);
export const TROLL = { tempo: [132, 200], compases: [
  G1(), G2(), G3(), G4(), G5(), G5(),
  circo([58, 55], [58, 65], [[64, 0, 1], [65, 1, 1], [66, 2, 1], [67, 3, 1], [68, 4, 1], [69, 5, 1], [70, 6, 1], [71, 7, 1]]),
  circo([52, 48], [58, 64], [[72, 0, 1], [73, 1, 1], [74, 2, 1], [75, 3, 1], [74, 4, 2], [72, 6, 2]]),
  G1(), G2(), G3(), G4(),
  circo([55, 55], [59, 62, 65], [[67, 0, 2], [67, 2, 1], [67, 3, 1], [74, 4, 2], [67, 6, 2]]),
  circo(...DO7, [[72, 0, 1], [74, 1, 1], [72, 2, 1], [71, 3, 1], [72, 4, 2], [76, 6, 2]]),
  circo(...FA, [[77, 0, 6], [72, 0, 6], [69, 0, 6]]),
] };

// SI GANAS EL RETO · Verdi, la «Marcha triunfal» de Aida (la bemol mayor). En negras
const sib = l => l.map(([m, ...r]) => [m - 2, ...r]), t = 1 / 3;
export const AIDA = {
  tempo: 112,
  notas: sib([[65, 0, 1], [70, 1, 3], [72, 4, t], [65, 4 + t, t], [72, 4 + 2 * t, t], [74, 5, 1], [74, 6, 1], [74, 7, 1], [74, 8, t], [75, 8 + t, t], [70, 8 + 2 * t, t],
    [74, 9, 1.5], [72, 10.5, .5], [70, 11, 1], [72, 13, .75], [74, 13.75, .25], [74, 14, .75], [72, 14.75, .25], [70, 15, .5], [72, 16, .75], [74, 16.75, .25], [74, 17, .75], [72, 17.75, .25], [70, 18, 4]]),
  acordes: sib([[58, 1], [58, 3], [58, 5], [58, 7], [53, 9], [58, 11], [53, 13], [58, 15], [53, 17], [58, 18]]),
};
// SI CAES EN EL RETO · Beethoven, el comienzo de la Quinta Sinfonía (do menor). En segundos
export const QUINTA = [[67, .2, .16], [67, .4, .16], [67, .6, .16], [63, .8, 1.5], [65, 2.6, .16], [65, 2.8, .16], [65, 3, .16], [62, 3.2, 2.2]];

// «MEDIO JUEGO SIN RED» (6.38.0) · Satie, «Gymnopédie n.º 1» (1888), lenta y para pensar. Notas comprobadas en la edición
// de Mutopia (dominio público). Un compás de 3/4 por elemento: [bajo], [acorde en la segunda parte], [melodía]: [MIDI, inicio, duración] en negras
const S1 = [[43], [66, 62, 59]], S2 = [[38], [66, 61, 57]], larga = m => [[m, 0, 3]], tres = (a, b, c) => [[a, 0, 1], [b, 1, 1], [c, 2, 1]];
const frase = () => [[...S1, [[78, 1, 1], [81, 2, 1]]], [...S2, tres(79, 78, 73)], [...S1, tres(71, 73, 74)], [...S2, larga(69)]];
export const SATIE = { tempo: 63, silencio: 7, compases: [
  [...S1, []], [...S2, []], [...S1, []], [...S2, []], ...frase(), [...S1, [[66, 0, 9]]], [...S2, []], [...S1, []], [...S2, []], ...frase(),
  [[42], [66, 61, 57], larga(73)], [[35], [66, 62, 59], larga(78)], [[40], [59, 55], [[64, 0, 9]]], [[40], [67, 62, 59], []], [[38], [62, 57, 53], []],
  [[33], [64, 60, 57], tres(69, 71, 72)], [[38], [64, 59, 55], tres(76, 74, 71)], [[38], [64, 59, 55, 50], tres(74, 72, 71)], [[38], [62, 57, 52, 48], [[74, 0, 5]]], [[38], [62, 57, 54, 48], [[74, 2, 1]]],
  [[38], [65, 60, 57], tres(76, 77, 79)], [[38], [64, 60, 57], tres(81, 72, 74)], [[38], [64, 59, 55, 50], tres(76, 74, 71)], [[38], [62, 57, 52, 48], [[74, 0, 5]]], [[38], [62, 57, 54, 48], [[74, 2, 1]]],
  [[40], [67, 64, 59], larga(79)], [[42], [66, 61, 57], larga(78)], [[35], [66, 62, 59], tres(71, 69, 71)], [[40], [69, 64, 61], tres(73, 74, 76)], [[40], [69, 66, 61, 57], tres(73, 74, 76)], [[40], [62, 57], larga(66)],
  [[45, 55], [], [[72, 0, 3], [69, 0, 3], [64, 0, 3], [60, 0, 3]]], [[38, 45, 50], [], [[74, 0, 3], [69, 0, 3], [66, 0, 3], [62, 0, 3]]],
] };

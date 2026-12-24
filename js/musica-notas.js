// =====================================================================
//  MdP · musica-notas.js — LA PARTITURA de «Abriendo sin red»
//  Aquí solo hay notas: se pueden cambiar sin tocar el juego. Quien las toca es musica.js.
//  Cada nota: [altura, cuándo empieza, cuánto dura]. La altura va en números MIDI (60 = do central, cada
//  número es un semitono) y el tiempo, en la unidad que dice cada pieza.
//  Todas son de dominio público (Grieg, Beethoven, Chopin); la entrada y el «guan, guan» son propios.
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

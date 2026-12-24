// =====================================================================
//  MdP · retos.js — LAS APERTURAS DEL RETO DEL DÍA (6.36.0)
//  120 días: 103 aperturas y 17 «troll» (uno cada siete días). Ninguna se repite hasta que han salido todas.
//  El nombre es siempre la apertura del RIVAL. Las importantes van delante, mezcladas con alguna rara.
//  RETOS: [nombre, artículo, tu color, el arranque, las jugadas típicas del rival después, la idea y de dónde viene]
//  Artículo: f, la · m, el · mp, los. El arranque lo sigues con flechas, y cada jugada tuya lleva su frase (FRASES).
//  TROLL: [nombre, artículo, tu color, el guion del rival, lo que se cuenta]
//  Aquí solo hay contenido: se puede cambiar sin tocar el juego. Si cambian los arranques, hay que rehacer
//  js/reto-libro.json (Contenido/herramientas/reto-libro).
//  by Manuel Esteve
// =====================================================================
const RETOS = [
  ['Española', 'f', 'black', 'e4 e5 Nf3 Nc6 Bb5', 'Ba4 O-O d3 c3 Re1 Bb3 h3 Bxc6', 'El alfil presiona al caballo que defiende e5. También se llama <b>Ruy López</b>, por el clérigo de Zafra que la estudió en su libro de 1561.'],
  ['Siciliana', 'f', 'white', 'e4 c5', 'd6 Nc6 cxd4 Nf6 a6 e6 g6 Bg7', 'Las negras discuten d4 desde el lado, sin copiar tu peón, y buscan una partida desigual. Su nombre recuerda a los jugadores italianos que ya la analizaban hacia 1600.'],
  ['Londres', 'm', 'black', 'd4 d5 Bf4', 'e3 Nf3 c3 Nbd2 Bd3 h3 O-O', 'Saca el alfil antes de cerrar con e3 y monta siempre la misma pirámide: c3, d4 y e3. Se hizo popular en el torneo de <b>Londres de 1922</b>.'],
  ['Francesa', 'f', 'white', 'e4 e6', 'd5 c5 Nc6 Nf6 Qb6 Bd7 Be7 Nge7', 'Prepara …d5 con un muro sólido; a cambio, su alfil de c8 se queda encerrado. Se llama así por una partida por correspondencia que París ganó a Londres en 1834.'],
  ['Ataque Fegatello', 'm', 'black', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5', 'exd5 Bb5+ d3 Be2 Nf3 O-O Nc3', 'Caballo y alfil miran a la vez a f7. En italiano, <b>fegatello</b> es un trocito de hígado: si te descuidas, sacrifica en f7 y se lo come.'],
  ['Caro-Kann', 'f', 'white', 'e4 c6', 'd5 Bf5 e6 dxe4 cxd5 Nf6 Nd7 Be7', 'Prepara …d5 sin encerrar su alfil de c8: sólida como una roca. La analizaron <b>Horatio Caro y Marcus Kann</b>, y la publicaron en 1886.'],
  // --- semana 2
  ['Gambito de Dama', 'm', 'black', 'd4 d5 c4', 'Nc3 Nf3 Bg5 e3 Bd3 O-O Rc1 Bxc4', 'Ofrece el peón de c4 para quitarte el de d5 del centro. No es un regalo de verdad: casi siempre lo recupera. Aparece ya en los manuscritos de finales del siglo XV.'],
  ['Zorro Frito', 'm', 'white', 'e4 f6 d4 Kf7', 'e6 d5 Ne7 g6 c6 Kg8 Nd7', 'En inglés, <b>Fried Fox</b>: el rey sale de paseo en la jugada 2. Es una de las peores ideas que existen… y contra ti la va a defender Stockfish.'],
  ['Italiana', 'f', 'black', 'e4 e5 Nf3 Nc6 Bc4', 'c3 d3 O-O Re1 Nbd2 Bb3 h3', 'El alfil apunta a f7, el punto que solo defiende tu rey. Es de las más antiguas que se conocen: <b>Greco</b> ya la analizaba en el siglo XVII.'],
  ['Pirc', 'f', 'white', 'e4 d6 d4 Nf6 Nc3 g6', 'Bg7 O-O c6 Nbd7 a6 e5', 'Te deja el centro para atacarlo después con las piezas. Lleva el nombre del esloveno <b>Vasja Pirc</b>.'],
  ['Escocesa', 'f', 'black', 'e4 e5 Nf3 Nc6 d4', 'Nxd4 Nc3 Be3 Bc4 Nxc6 O-O Be2', 'Abre el centro enseguida, sin preparativos. Se hizo famosa en la partida por correspondencia entre <b>Edimburgo y Londres</b>, empezada en 1824.'],
  ['India de Rey', 'f', 'white', 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6', 'O-O e5 Nbd7 Nc6 c6 a6', 'Te regala el centro, enroca y luego ataca con …e5 y …f5. Fue un arma favorita de <b>Fischer y Kaspárov</b>.'],
  // --- semana 3
  ['Gambito de Rey', 'm', 'black', 'e4 e5 f4', 'Nf3 Bc4 O-O d4 Nc3 d3 fxe5', 'Da un peón para abrir la columna f y lanzarse contra tu rey. En el siglo XIX lo jugaba todo el mundo: con él se ganó la <b>Partida Inmortal</b>, en 1851.'],
  ['Escandinava', 'f', 'white', 'e4 d5', 'Qxd5 Nf6 Qa5 c6 Bf5 Nxd5 e6 Nbd7', 'Discute e4 desde la primera jugada, aunque la dama tenga que salir pronto. Ya se jugó en la partida de Valencia de hacia 1475, la más antigua conocida con las reglas de hoy.'],
  ['Trompowsky', 'm', 'black', 'd4 Nf6 Bg5', 'e3 Bxf6 Nd2 c3 Bd3 Ngf3 O-O', 'Molesta a tu caballo en la jugada 2 y te saca de la teoría. Lleva el nombre del brasileño <b>Octávio Trompowsky</b>.'],
  ['Najdorf', 'f', 'white', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6', 'e5 e6 b5 Be7 Nbd7', 'Ese …a6 pequeñito controla b5 y prepara …e5 o …b5. Es la siciliana más famosa, y lleva el nombre de <b>Miguel Najdorf</b>, polaco y argentino.'],
  ['Inglesa', 'f', 'black', 'c4', 'Nc3 g3 Bg2 Nf3 d3 O-O Rb1', 'Controla d5 desde el lado y deja el centro para luego. Se llama así por el inglés <b>Howard Staunton</b>, que la jugó en 1843.'],
  ['Petrov', 'f', 'white', 'e4 e5 Nf3 Nf6', 'd6 Nxe4 d5 Bd6 O-O Nc6 Be7', 'En vez de defender e5, ataca tu e4. Muy sólida. La estudió el ruso <b>Alexander Petrov</b>; también se llama Defensa Rusa.'],
  // --- semana 4
  ['Bongcloud', 'f', 'black', 'e4 e5 Ke2', 'Ke1 Kf3 d3 Nf3 c3 Ke3', 'El rey sale en la jugada 2 y pierde el enroque. Nació como una broma de internet, y <b>Carlsen y Nakamura</b> la jugaron entre ellos en 2021.'],
  ['Nimzoindia', 'f', 'white', 'd4 Nf6 c4 e6 Nc3 Bb4', 'O-O d5 c5 b6 Bb7 Bxc3 d6 Nc6', 'Clava tu caballo para que no puedas jugar e4, y a menudo lo cambia para doblarte los peones. Es una idea de <b>Aron Nimzowitsch</b>.'],
  ['Vienesa', 'f', 'black', 'e4 e5 Nc3', 'Bc4 d3 f4 g3 Bg2 Nf3 O-O', 'Saca primero el caballo de dama y se guarda el avance f4. La trabajaron los maestros de <b>Viena</b> en el siglo XIX.'],
  ['Holandesa', 'f', 'white', 'd4 f5', 'Nf6 e6 g6 Bg7 d6 Be7 O-O d5', 'Controla e4 con el peón de f y busca ataque contra tu rey. <b>Elías Stein</b>, que vivía en La Haya, la recomendó en su libro de 1789.'],
  ['Gambito Escocés', 'm', 'black', 'e4 e5 Nf3 Nc6 d4 exd4 Bc4', 'O-O c3 e5 Ng5 Nxd4 Re1 cxd3', 'No recupera el peón: prefiere sacar el alfil hacia f7 y ganar tiempo. Se parece mucho a la Italiana, pero con más prisa.'],
  ['Alekhine', 'f', 'white', 'e4 Nf6', 'Nd5 d6 Nb6 Bg4 dxe5 Nc6 g6 e6 Nfd7', 'Invita a tus peones a perseguir al caballo para atacarlos después. La puso de moda en 1921 el campeón del mundo <b>Alexander Alekhine</b>.'],
  // --- semana 5
  ['Catalana', 'f', 'black', 'd4 Nf6 c4 e6 g3', 'Bg2 Nf3 O-O Qc2 Nc3 Qa4+ dxc5', 'El alfil de g2 mira toda la diagonal, hasta b7. <b>Tartakower</b> la estrenó en Barcelona en 1929, cuando le pidieron una apertura en honor a Cataluña.'],
  ['Hipopótamo', 'm', 'white', 'e4 g6 d4 Bg7 Nc3 a6', 'd6 e6 b6 Ne7 Bb7 Nd7 h6 O-O', 'Todos los peones a la tercera y las piezas detrás, medio escondido, esperando a que te pases. <b>Spassky</b> lo jugó dos veces en el Mundial de 1966.'],
  ['Cuatro Caballos', 'mp', 'black', 'e4 e5 Nf3 Nc6 Nc3 Nf6', 'Bb5 O-O d3 d4 Bg5 Nd5 Bc4', 'Los cuatro caballos salen antes que nadie. Tranquila y simétrica, pero con trampas si te confías.'],
  ['Eslava', 'f', 'white', 'd4 d5 c4 c6', 'Nf6 dxc4 Bf5 e6 Nbd7 a6 Bb4 Be7', 'Defiende d5 con el peón de c, y así el alfil de c8 puede salir. La trabajaron maestros eslavos como Alapin y Alekhine.'],
  ['Gambito Evans', 'm', 'black', 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4', 'c3 d4 O-O Qb3 Ba3 cxd4 Re1', 'Da un peón para ganar tiempo con c3 y d4. Lo inventó hacia 1827 un marino galés, el <b>capitán William Evans</b>.'],
  ['Philidor', 'f', 'white', 'e4 e5 Nf3 d6', 'Nf6 Nbd7 Be7 O-O c6 exd4 h6', 'Defiende e5 con un peón: segura, pero apretada. <b>Philidor</b>, músico francés y el mejor de su siglo, decía que los peones son el alma del ajedrez.'],
  // --- semana 6
  ['Stafford', 'm', 'white', 'e4 e5 Nf3 Nf6 Nxe5 Nc6', 'dxc6 Bc5 Ng4 h5 Qe7 Qd4', 'Da un peón a cambio de un montón de trampas contra f2. Se ha hecho famoso en internet: si las conoces, vas ganando; si no, dura poco.'],
  ['Colle', 'm', 'black', 'd4 d5 Nf3 Nf6 e3', 'Bd3 c3 Nbd2 O-O e4 Qe2 Re1 dxc5', 'Parece tranquilo, pero prepara e4 y el alfil de d3 apunta a h7. Lo jugaba el belga <b>Edgard Colle</b>.'],
  ['Dragón', 'm', 'white', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6', 'Bg7 O-O Nc6 a6 Bd7', 'El alfil de g7 respira fuego por la gran diagonal. Dicen que su nombre viene de la <b>constelación del Dragón</b>, por el dibujo de sus peones.'],
  ['Réti', 'f', 'black', 'Nf3 d5 c4', 'g3 Bg2 O-O b3 Bb2 d3 d4 Na3 Nxc4', 'Ataca el centro desde los lados, sin ocuparlo. Con sus ideas, <b>Richard Réti</b> ganó a Capablanca en Nueva York en 1924.'],
  ['Gambito Budapest', 'm', 'white', 'd4 Nf6 c4 e5', 'Ng4 Nc6 Bb4+ Bc5 Qe7 Ngxe5 O-O d6', 'Da un peón y lo ataca enseguida con el caballo en g4. Cuidado con los jaques en b4. Se dio a conocer en <b>Budapest en 1916</b>.'],
  ['Gambito Halloween', 'm', 'black', 'e4 e5 Nf3 Nc6 Nc3 Nf6 Nxe5', 'd4 d5 e5 Bc4 f4 Qe2 O-O', 'Da un caballo por un peón en la jugada 4 y te persigue los otros dos con los peones. Se llama así porque asusta… aunque tienes una pieza de más.'],
  // --- semana 7
  ['Berlinesa', 'f', 'white', 'e4 e5 Nf3 Nc6 Bb5 Nf6', 'Nxe4 Nd6 dxc6 Nf5 Be7 O-O d6 Bc5', 'La llaman <b>el Muro de Berlín</b>. Con ella, Krámnik le quitó el título mundial a Kaspárov en el año 2000: Kaspárov no ganó ni una partida.'],
  ['Larsen', 'f', 'black', 'b3', 'Bb2 e3 Nf3 Be2 O-O d4 c4 Bb5', 'El alfil irá a b2 a mirar tu centro desde lejos. La jugaba el danés <b>Bent Larsen</b>, amigo de lo raro.'],
  ['Winawer', 'f', 'white', 'e4 e6 d4 d5 Nc3 Bb4', 'c5 Ne7 Nc6 Qa5 Bxc3+ dxe4', 'La Francesa más afilada: clava el caballo que defiende e4. Lleva el nombre del polaco <b>Szymon Winawer</b>.'],
  ['Gambito Danés', 'm', 'black', 'e4 e5 d4 exd4 c3', 'Bc4 Nxc3 Bxb2 Nf3 O-O Nc3 Qb3', 'Ofrece uno o dos peones para que sus alfiles apunten a tu rey desde la jugada 5. Lo popularizaron maestros <b>daneses</b> en el siglo XIX.'],
  ['Moderna', 'f', 'white', 'e4 g6', 'Bg7 d6 a6 c6 Nd7 b5 Nf6', 'Deja que ocupes todo el centro y lo ataca con el alfil de g7, sin prisa por sacar el caballo.'],
  ['Ponziani', 'f', 'black', 'e4 e5 Nf3 Nc6 c3', 'd4 d5 Bb5 Qa4 Bd3 e5 O-O', 'Prepara d4 con el peón de c, aunque le quita la casilla al caballo. La estudió el italiano <b>Domenico Ponziani</b> en el siglo XVIII.'],
  // --- semana 8
  ['Gambito Englund', 'm', 'white', 'd4 e5', 'Nc6 Qe7 d6 Nge7 f6 Qb4+ Bc5', 'Da un peón en la primera jugada para tenderte trampas con la dama en b4. Si las ves venir, te quedas mejor. Lo impulsó el sueco <b>Fritz Englund</b>.'],
  ['Francesa del Avance', 'f', 'black', 'e4 e6 d4 d5 e5', 'c3 Nf3 Be2 a3 Bd3 O-O Na3', 'Cierra el centro y te quita aire en el flanco de rey. Tu plan es atacar la base, d4, con …c5. A <b>Nimzowitsch</b> le encantaba.'],
  ['Grünfeld', 'f', 'white', 'd4 Nf6 c4 g6 Nc3 d5', 'Nxd5 Nxc3 Bg7 c5 O-O Nc6 dxc4', 'Te deja un centro enorme y después lo bombardea con …c5 y el alfil de g7. La estrenó el austriaco <b>Ernst Grünfeld</b> en 1922.'],
  ['Orangután', 'm', 'black', 'b4', 'Bb2 b5 e3 Nf3 c4 a4 Be2', '<b>Tartakower</b> la jugó en Nueva York en 1924, después de visitar el zoo: dijo que se lo había aconsejado la orangutana Susan.'],
  ['Dragón Acelerado', 'm', 'white', 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6', 'Bg7 Nf6 O-O d6 Qb6 d5', 'Como el Dragón, pero sin …d6: quiere jugar …d5 de un solo golpe. Tu mejor respuesta es c4, para impedirlo.'],
  ['Gambito Morra', 'm', 'black', 'e4 c5 d4 cxd4 c3', 'Nxc3 Nf3 Bc4 O-O Qe2 Rd1', 'Da un peón contra la Siciliana para abrir las columnas c y d. Lleva los nombres de <b>Pierre Morra</b> y del americano Ken Smith.'],
  // --- semana 9
  ['Gambito de Dama Rehusado', 'm', 'white', 'd4 d5 c4 e6', 'Nf6 Be7 O-O Nbd7 c6 h6 dxc4', 'No acepta el peón y sostiene d5 con el de e. Sólida como un muro: fue la gran protagonista del Mundial de <b>1927</b>, entre Capablanca y Alekhine.'],
  ['Grob', 'f', 'black', 'g4', 'Bg2 c4 h3 Qb3 Nc3 d3 e3 g5', 'De las peores primeras jugadas que hay, pero con veneno: el alfil de g2 mira a b7. El suizo <b>Henri Grob</b> la jugó cientos de veces por correspondencia.'],
  ['Scheveningen', 'f', 'white', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6', 'a6 Be7 O-O Nc6 Bd7', 'Dos peones juntitos en d6 y e6 y un contraataque a la espera. Se llama como el barrio de playa de <b>La Haya</b> donde se jugó un torneo en 1923.'],
  ['Jobava', 'm', 'black', 'd4 d5 Nc3 Nf6 Bf4', 'e3 Nb5 f3 Nf3 Bd3 h4 O-O', 'Un Londres con el caballo en c3, que sueña con saltar a b5. Lo popularizó el georgiano <b>Baadur Jobava</b>.'],
  ['Gambito Letón', 'm', 'white', 'e4 e5 Nf3 f5', 'Qf6 fxe4 Nf6 Qg6 Nc6 d6 d5 Bc5', 'Un Gambito de Rey al revés y con un tiempo menos: muy arriesgado. Lo analizaron a fondo los jugadores de <b>Letonia</b>.'],
  ['Española del Cambio', 'f', 'black', 'e4 e5 Nf3 Nc6 Bb5 a6 Bxc6', 'O-O d4 Nxd4 Nc3 d3 h3 Be3', 'Cambia alfil por caballo para doblarte los peones y ganar en el final. <b>Lasker</b> la usó mucho, y Fischer la resucitó en los años 60.'],
  // --- semana 10
  ['Benoni', 'f', 'white', 'd4 Nf6 c4 c5 d5 e6', 'exd5 d6 g6 Bg7 O-O Re8', 'Peones desiguales: tú mandas en el centro y ella en el flanco de dama. <b>Ben-Oni</b> significa en hebreo «hijo de mi dolor».'],
  ['Portuguesa', 'f', 'black', 'e4 e5 Bb5', 'Nf3 c3 O-O d4 Ba4 Qe2 Nc3', 'Una Española con prisa: el alfil sale antes que el caballo y no ataca nada todavía. Puedes echarlo con …c6.'],
  ['India de Dama', 'f', 'white', 'd4 Nf6 c4 e6 Nf3 b6', 'Bb7 Bb4+ Be7 O-O Ba6 d5', 'El alfil irá a b7 a vigilar e4, la casilla que quieres ocupar. Tranquila y muy sólida.'],
  ['Bird', 'f', 'black', 'f4', 'Nf3 e3 b3 Bb2 Be2 O-O d4', 'Una Holandesa con blancas: controla e5 con el peón de f. La jugó durante años el inglés <b>Henry Bird</b>, en el siglo XIX.'],
  ['Owen', 'f', 'white', 'e4 b6', 'Bb7 e6 Nf6 Bb4 c5 d5 Be7', 'Prepara el alfil de b7 y te deja todo el centro. La usaba el reverendo <b>John Owen</b>, que con ella ganó a Morphy en 1858.'],
  ['Siciliana Alapin', 'f', 'black', 'e4 c5 c3', 'd4 e5 Nf3 cxd4 Bc4 Bd3 Be2', 'Prepara d4 para tener dos peones en el centro y evita la teoría de la Siciliana. La jugaba <b>Simón Alapin</b>.'],
  // --- semana 11
  ['Ataque Marshall', 'm', 'white', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5', '', 'Da el peón de e5 para lanzarse contra tu rey. Según la leyenda, <b>Frank Marshall</b> lo guardó años para sorprender a Capablanca. Fue en 1918… y perdió.'],
  ['Van Geet', 'f', 'black', 'Nc3', 'e4 d4 Nf3 Bf4 f4 e3 Bg5', 'Empieza con el caballo de dama y espera a ver qué haces. La jugó mucho el holandés <b>Dirk van Geet</b>.'],
  ['Gambito de Dama Aceptado', 'm', 'white', 'd4 d5 c4 dxc4', 'e6 Nf6 c5 a6 b5 Be7 O-O cxd4 Bb7 Nc6', 'Coge el peón, pero no para quedárselo: te deja el centro y gana tiempo para sacar sus piezas y jugar …c5.'],
  ['Gambito Vienés', 'm', 'black', 'e4 e5 Nc3 Nf6 f4', 'fxe5 Nf3 Qf3 d3 d4 Bd3 Bc4', 'Un Gambito de Rey con el caballo ya en c3: por eso no conviene comer en f4. Lo mejor es golpear en el centro.'],
  ['León', 'm', 'white', 'e4 d6 d4 Nf6 Nc3 Nbd7', 'e5 Be7 c6 h6 O-O g5 Qc7', 'Se agazapa detrás de sus peones y a veces ruge con …g5 y …h5. Lo dieron a conocer dos autores <b>holandeses</b> en un libro entero.'],
  ['Caro-Kann del Avance', 'f', 'black', 'e4 c6 d4 d5 e5', 'Nf3 Be2 O-O Be3 c3 h4 Nc3', 'Gana espacio y te aprieta. A cambio, tu alfil de c8 puede salir a f5 antes de cerrar con …e6.'],
  // --- semana 12
  ['Gambito Benko', 'm', 'white', 'd4 Nf6 c4 c5 d5 b5', 'a6 Bxa6 d6 g6 Bg7 O-O Nbd7 axb5', 'Da un peón para tener abiertas las columnas a y b toda la partida. <b>Pal Benko</b> lo hizo famoso; también se llama Gambito Volga.'],
  ['Apertura del Alfil', 'f', 'black', 'e4 e5 Bc4', 'd3 Nf3 Nc3 c3 O-O f4 Bb3', 'Apunta a f7 antes de sacar el caballo. Es muy antigua: ya la recomendaba <b>Lucena</b>, y a Philidor le gustaba más que ninguna.'],
  ['Semieslava', 'f', 'white', 'd4 d5 c4 c6 Nf3 Nf6 Nc3 e6', 'Nbd7 dxc4 Bd6 Bb4 b5 O-O', 'Un triángulo de peones en c6, d5 y e6. Parece pasiva, pero esconde algunas de las líneas más salvajes que existen.'],
  ['Mieses', 'f', 'black', 'd3', 'g3 Bg2 Nf3 e4 O-O Nd2 c3', 'Un paso corto y a esperar. <b>Kaspárov</b> la eligió en 1997 para sacar de sus libros al ordenador Deep Blue.'],
  ['Nimzowitsch', 'f', 'white', 'e4 Nc6', 'd5 e5 d6 Nf6 e6 Bg4 dxe4', 'Saca el caballo antes que los peones y te invita a avanzar. Era una de las rarezas de <b>Nimzowitsch</b>.'],
  ['Ataque Panov', 'm', 'black', 'e4 c6 d4 d5 exd5 cxd5 c4', 'Nc3 Nf3 Bg5 cxd5 Qb3 Be2', 'Cambia en d5 y juega c4: acepta un peón aislado a cambio de piezas muy activas. Lo impulsó el soviético <b>Vasili Panov</b>.'],
  // --- semana 13
  ['Tarrasch', 'f', 'white', 'd4 d5 c4 e6 Nc3 c5', 'exd5 Nc6 Nf6 Be7 O-O cxd4', 'Acepta un peón aislado en d5 a cambio de piezas libres. <b>Siegbert Tarrasch</b> creía que era la única defensa correcta.'],
  ['Ataque Amazona', 'm', 'black', 'd4 d5 Qd3', 'c4 Nf3 Nc3 Bf4 Qg3 e4 Bg5', 'La dama sale a pasear en la jugada 2. No es buena idea: busca ganar tiempos atacándola mientras sacas tus piezas.'],
  ['Sveshnikov', 'f', 'white', 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5', 'd6 a6 b5 Be7 f5', 'Echa tu caballo de d4 aunque deje un agujero en d5. Parecía un error, hasta que <b>Yevgueni Sveshnikov</b> demostró lo contrario.'],
  ['Torre', 'm', 'black', 'd4 Nf6 Nf3 e6 Bg5', 'e3 Nbd2 Bd3 c3 O-O h4 e4', 'Clava tu caballo y monta una pirámide como la del Londres. El mexicano <b>Carlos Torre</b> ganó con él a Lasker en Moscú en 1925.'],
  ['Contragambito Albin', 'm', 'white', 'd4 d5 c4 e5', 'd4 Nc6 Bg4 Qd7 O-O-O f6 Nge7', 'Da un peón a cambio de otro muy molesto en d4. Ojo si juegas e3: esconde una celada con <b>coronación en caballo</b>.'],
  ['Apertura del Centro', 'f', 'black', 'e4 e5 d4 exd4 Qxd4', 'Qe3 Nc3 Bd2 O-O-O Bc4 Qd3', 'Recupera el peón con la dama, que queda en medio. Tu caballo a c6 la ataca y sales con ventaja de tiempo.'],
  // --- semana 14
  ['Gambito Elefante', 'm', 'white', 'e4 e5 Nf3 d5', 'e4 Bd6 dxe4 Nf6 Qe7 O-O Nc6 Bg4', 'Responde a tu ataque con otro, sin defender nada. Alegre y dudoso: si juegas con calma, sales mejor.'],
  ['Sämisch', 'f', 'black', 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3', 'Be3 Qd2 O-O-O Bd3 Nge2 g4 h4', 'Contra tu India de Rey, f3 sujeta e4 y prepara un ataque con Ae3, Dd2 y g4. Es una idea del alemán <b>Friedrich Sämisch</b>.'],
  ['Defensa San Jorge', 'f', 'white', 'e4 a6', 'b5 Bb7 e6 Nf6 c5 Be7 d5', 'Con ella, <b>Tony Miles</b> ganó al campeón del mundo Kárpov en 1980. El público se reía… hasta que dejó de reírse.'],
  ['Ataque Grand Prix', 'm', 'black', 'e4 c5 Nc3 Nc6 f4', 'Nf3 Bb5 Bc4 O-O d3 Qe1 f5', 'Lleva el peón a f4 y, con Dh4, va directo a por tu rey. Se hizo popular en los torneos ingleses del circuito <b>Grand Prix</b>.'],
  ['India Antigua', 'f', 'white', 'd4 Nf6 c4 d6', 'e5 Nbd7 Be7 O-O c6 g6 Bf5', 'Prepara …e5 y coloca el alfil en e7, sin fianchetto. Es más modesta que la India de Rey, pero muy firme.'],
  ['Blackmar-Diemer', 'm', 'black', 'd4 d5 e4', 'Nc3 f3 Nxf3 Bc4 Bg5 O-O Bd3', 'Da un peón para abrir la columna f y salir corriendo hacia tu rey. El alemán <b>Emil Diemer</b> le dedicó su vida.'],
  // --- semana 15
  ['Lemming', 'm', 'white', 'e4 Na6', 'e6 c6 d6 Nf6 g6 Bg7 Nc7', 'Saca el caballo al borde, donde peor está. Ocupa el centro con calma y verás que tienes ventaja desde el principio.'],
  ['Cuatro Peones', 'mp', 'black', 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f4', 'Nf3 Be2 O-O d5 e5 dxc5', 'Cuatro peones en fila contra tu India de Rey: impresiona, pero hay que sujetarlo todo. Golpea enseguida con …c5.'],
  ['Muro de Piedra', 'm', 'white', 'd4 f5 c4 Nf6 g3 e6 Bg2 d5', 'c6 Bd6 O-O Be7 Ne4 b6 Nbd7', 'Peones en f5, e6, d5 y c6: un muro que agarra e4 y no se mueve. El agujero está en e5: pon ahí un caballo.'],
  ['Tres Caballos', 'mp', 'black', 'e4 e5 Nf3 Nc6 Nc3', 'Bb5 d4 Bc4 g3 Nxd4 a3 O-O', 'Le falta uno para ser los Cuatro Caballos: el tuyo de g8. Puedes sacarlo y completar el grupo, o buscar otra cosa.'],
  ['Pterodáctilo', 'm', 'white', 'e4 g6 d4 Bg7 Nc3 c5', 'Qa5 cxd4 Nc6 Bxc3 Nf6 d6', 'Mezcla de Moderna y Siciliana, con la dama lista para salir a a5. La jugó mucho el canadiense <b>Lawrence Day</b>.'],
  ['Francesa Tarrasch', 'f', 'black', 'e4 e6 d4 d5 Nd2', 'exd5 Ngf3 e5 Bd3 c3 Bb5+ dxc5', 'El caballo va a d2 para que tu alfil no pueda clavarlo. Más tranquila; con ella sufrió muchas veces Korchnói contra <b>Kárpov</b>.'],
  // --- semana 16
  ['Gambito Schliemann', 'm', 'white', 'e4 e5 Nf3 Nc6 Bb5 f5', 'fxe4 Nf6 d5 Qxd5 Bc5 Nd4', 'Contesta a tu Española con un golpe en f5: o todo o nada. También se llama <b>Jaenisch</b>, por quien la analizó en 1847.'],
  ['Benko', 'f', 'black', 'g3', 'Bg2 Nf3 O-O d3 c4 d4 Nd2', 'Empieza por el fianchetto y elige el centro más tarde. Con ella, <b>Pal Benko</b> ganó a Fischer y a Tal en 1962.'],
  ['Contragambito Blumenfeld', 'm', 'white', 'd4 Nf6 c4 e6 Nf3 c5 d5 b5', 'fxe6 d5 Bd6 O-O Bb7 a6 exd5', 'Da un peón del flanco para quedarse con todo el centro. Se le ocurrió al ruso <b>Beniamin Blumenfeld</b>.'],
  ['Gambito Irlandés', 'm', 'black', 'e4 e5 Nf3 Nc6 Nxe5', 'd4 c3 Bc4 d5 e5 f4 O-O', 'Da un caballo por un peón en la jugada 3. Cuentan que su inventor, al final de su vida, confesó: «No vi que el peón estaba defendido».'],
  ['Bogoindia', 'f', 'white', 'd4 Nf6 c4 e6 Nf3 Bb4+', 'Bxd2+ Qe7 a5 O-O b6 d6 c5', 'Da un jaque para cambiar piezas y jugar tranquila. Lleva el nombre de <b>Efim Bogoliúbov</b>, dos veces aspirante al título mundial.'],
  ['Veresov', 'm', 'black', 'd4 d5 Nc3 Nf6 Bg5', 'f3 Qd3 Nf3 e3 Bxf6 e4 O-O-O', 'Clava tu caballo y quiere jugar e4 lo antes posible. Lo trabajó el soviético <b>Gavriil Veresov</b>.'],
  // --- semana 17
  ['Defensa Barnes', 'f', 'white', 'e4 f6', 'e6 g6 c6 d6 d5 Nh6 Bg7 Nf7 O-O Ne7 Nc6', 'Debilita al rey y le quita su casilla al caballo. Aun así, <b>Thomas Barnes</b> le ganó con ella una partida a Morphy en 1858.'],
  ['Ataque Austriaco', 'm', 'black', 'e4 d6 d4 Nf6 Nc3 g6 f4', 'Nf3 Bd3 e5 Bb5+ O-O Be2 dxc5', 'La respuesta más agresiva contra tu Pirc: tres peones en el centro y a por ti. Golpea pronto con …c5 o …e5.'],
  ['Canguro', 'm', 'white', 'd4 e6 c4 Bb4+', 'Bxd2+ Qe7 Nf6 a5 d6 O-O b6', 'Un jaque en la jugada 2, antes de sacar el caballo. También se llama Defensa <b>Keres</b>, por el gran jugador estonio.'],
  ['Ataque Indio de Rey', 'm', 'black', 'Nf3 d5 g3', 'Bg2 O-O d3 Nbd2 e4 Re1 c3', 'La India de Rey, pero con blancas y un tiempo de más: primero enroca y después juega e4. A <b>Fischer</b> le gustaba mucho.'],
  ['Anderssen', 'f', 'black', 'a3', 'c4 e3 d4 b4 Nf3 Nc3 Bb2', 'Un pasito y te cede el turno. <b>Adolf Anderssen</b> la jugó en 1858 contra Morphy, el mejor de su tiempo… y ganó una de las tres.'],
  ['Zukertort', 'f', 'black', 'Nf3', 'g3 d4 Bg2 O-O e3 c4 b3', 'Saca el caballo y no enseña sus cartas: puede acabar en casi cualquier apertura. Lleva el nombre de <b>Johannes Zukertort</b>.'],
  ['Apertura Barnes', 'f', 'black', 'f3', 'e4 e3 c3 Ne2 d4 g3 Bg2 Nh3 Nf2 O-O Nc3', 'Quizá la peor primera jugada: abre la diagonal hacia su rey y estorba al caballo. Así empieza el <b>mate del loco</b>.'],
];

const TROLL = [
  ['Gambito de Rey Troll', 'm', 'black', 'e4 f4 Kf2 Nf3 d4', 'Empieza como el Gambito de Rey, el de los románticos. Luego, el rey sale a mirar.'],
  ['Caro-Troll', 'f', 'white', 'Na6 c6 d5 Nc7 Nf6', 'Primero, un caballo al borde. Después, su Caro-Kann, como si nada.'],
  ['Trolpowsky', 'm', 'black', 'h4 d4 Bg5 e3 Nd2', 'Un peón que se equivoca de sitio, y luego el Trompowsky de verdad.'],
  ['Pirámide de Keotrolls', 'f', 'black', 'e4 d4 c4 d5 f3 b3', 'Hoy Stockfish está de obras: levanta una pirámide con cinco peones. Mira el tablero cuando la acabe.'],
  ['Trolliciana', 'f', 'white', 'h5 c5 Nc6 d6 Nf6', 'Un saludo con el peón de la torre… y una Siciliana.'],
  ['Erizotroll', 'm', 'white', 'a6 b6 c6 d6 e6 f6 g6 h6', 'Todos sus peones dan un pasito, uno por uno, hasta que tiene púas por todas partes.'],
  ['Trollañola', 'f', 'black', 'a4 e4 Nf3 Bb5 O-O', 'Un peón despistado y, después, una Española de las de siempre.'],
  ['Trolligator', 'm', 'white', 'a5 h5 a4 h4 Nc6 Nf6', 'Los peones de las dos torres avanzan a la vez: son las mandíbulas, y tú estás dentro.'],
  ['Ataque Voy-y-Vuelvo', 'm', 'black', 'Nh3 Ng1 Na3 Nb1 e4 d4', 'Los caballos salen a dar un paseo y vuelven a casa. Te regala cuatro jugadas: aprovéchalas.'],
  ['Trollandesa', 'f', 'white', 'a6 c6 e6 g6 Bg7 Ne7', 'Un muro con un ladrillo sí y otro no. Falta ver quién encuentra el hueco.'],
  ['Trolebús', 'm', 'black', 'f4 e4 d4 c4 Nf3 Nc3', 'Cuatro peones en fila por el centro, y no para en las paradas.'],
  ['Trollespejo', 'm', 'white', 'espejo', 'Hace lo mismo que tú, como si fuera tu reflejo. Hasta que se cansa.'],
  ['Trollbogán', 'm', 'black', 'd4 c3 e4 e5 Bd3 Ne2', 'Los peones bajan en escalera: b2, c3, d4 y e5. Solo falta tirarse.'],
  ['Trollandinava', 'f', 'white', 'a5 d5 Qxd5 Nf6 c6', 'Un pasito sin sentido y, enseguida, su Escandinava.'],
  ['Apertura Trollinger', 'f', 'black', 'b3 g3 a4 h4 Nc3 Nf3', 'Sus peones dibujan una V enorme. ¿De victoria? Eso ya lo veremos.'],
  ['Nimzotroll', 'f', 'white', 'Na6 Nb8 Nf6 e6 Bb4', 'El caballo se arrepiente y vuelve a su casa. Luego se acuerda de la Nimzoindia.'],
  ['Trollondres', 'm', 'black', 'f3 d4 Bf4 e3 c3', 'Primero, la peor jugada que se le ocurre. Después, su Londres de toda la vida.'],
];

// Lo que se te dice en cada jugada guiada: por las jugadas que llevan a ella
const FRASES = {
  'e4': 'Abre con el peón de rey: ocupas el centro y sales con dama y alfil.', 'd4': 'Abre con el peón de dama: centro y espacio.',
  'e4 e5': 'Contesta de tú a tú, en el centro.', 'e4 c5': 'Ataca d4 desde el lado, sin copiar su peón.', 'e4 e6': 'Prepara …d5 con un peón detrás.', 'e4 c6': 'Prepara …d5 sin encerrar tu alfil.', 'e4 d6': 'Tu Pirc: controla e5 y deja que venga.',
  'd4 d5': 'Planta tu peón en el centro y frena e4.', 'd4 Nf6': 'Saca el caballo: vigila e4 y d5.', 'Nf3 d5': 'Ocupa el centro, ya que él no lo hace.',
  'e4 e5 Nf3': 'Ataca el peón de e5 sacando el caballo.', 'e4 e5 Nf3 Nc6': 'Ataca tu peón de e5: defiéndelo con el caballo.',
  'e4 e5 Nf3 Nc6 Bb5': 'Presiona al caballo que defiende e5.', 'e4 e5 Nf3 Nc6 Bb5 a6': 'Pregúntale al alfil: ¿cambias o te vas?', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4': 'Retíralo sin soltar la presión.', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O': 'Pon a salvo tu rey: e4 se defiende solo.',
  'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1': 'Ahora sí, defiende e4 con la torre.', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3': 'Te lo atacan: guárdalo mirando a f7.', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3': 'Prepara d4 y dale una salida al alfil.',
  'e4 e5 Nf3 Nc6 Bc4 Nf6': 'Saca el otro caballo y ataca e4.', 'e4 e5 Nf3 Nc6 Bc4 Bc5': 'Saca tu alfil a la misma altura: mira a f2.', 'e4 e5 Nf3 Nc6 d4 exd4': 'Come: te atacaba e5 dos veces.', 'e4 e5 Nf3 Nc6 Nc3 Nf6': 'Completa el cuarteto de caballos y ataca e4.',
  'e4 e5 d4 exd4': 'Come: si no, pierdes e5.', 'e4 e5 Nc3 Nf6': 'Desarrolla y prepara …d5.', 'e4 e5 Nf3 Nf6 Nxe5': 'Está sin defensa: cómetelo.',
  'e4 c5 Nf3': 'Desarrolla y prepara d4.', 'e4 c5 Nf3 d6 d4': 'Abre el centro.', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4': 'Recupera, con el caballo en el centro.', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3': 'Te ataca e4: defiéndelo desarrollando.',
  'e4 c5 Nf3 Nc6 d4': 'Abre el centro.', 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4': 'Recupera, con el caballo en el centro.', 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3': 'Te ataca e4: defiéndelo desarrollando.', 'e4 c5 d4 cxd4': 'Come: le quitas un peón del centro.', 'e4 c5 Nc3 Nc6': 'Saca el caballo y vigila d4.',
  'e4 e6 d4': 'Te deja el centro: ocúpalo.', 'e4 e6 d4 d5': 'Ahora, lo que preparabas: ataca e4.', 'e4 e6 d4 d5 Nc3': 'Defiende e4 desarrollando.',
  'e4 c6 d4 d5': 'Ahora, lo que preparabas: ataca e4.', 'e4 c6 d4 d5 exd5 cxd5': 'Recupera con el peón de c.',
  'e4 d6 d4': 'Te deja el centro: ocúpalo.', 'e4 d6 d4 Nf6': 'Ataca e4 y sigue desarrollando.', 'e4 d6 d4 Nf6 Nc3': 'Te ataca e4: defiéndelo.', 'e4 d6 d4 Nf6 Nc3 g6': 'Prepara el alfil para la gran diagonal.',
  'e4 g6 d4': 'Te deja el centro: ocúpalo.', 'e4 g6 d4 Bg7 Nc3': 'Refuerza tu centro desarrollando.', 'e4 f6 d4': 'Te deja el centro: ocúpalo entero.',
  'd4 d5 c4': 'Gambito de Dama: ataca su peón de d5.', 'd4 d5 c4 e6 Nc3': 'Aumenta la presión sobre d5.', 'd4 d5 c4 c6 Nf3': 'Desarrolla con calma.', 'd4 d5 c4 c6 Nf3 Nf6 Nc3': 'Aumenta la presión sobre d5.',
  'd4 d5 Nf3 Nf6': 'Desarrolla y vigila e4.', 'd4 d5 Nc3 Nf6': 'Desarrolla y frena e4.',
  'd4 Nf6 c4': 'Gana espacio y controla d5.', 'd4 Nf6 c4 g6': 'Prepara el alfil para la gran diagonal.', 'd4 Nf6 c4 e6': 'Abre paso a tu alfil y prepara …d5.', 'd4 Nf6 c4 g6 Nc3': 'Prepara e4.', 'd4 Nf6 c4 g6 Nc3 Bg7': 'El alfil, a la gran diagonal.', 'd4 Nf6 c4 g6 Nc3 Bg7 e4': 'Ocupa todo el centro.', 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6': 'Tu India de Rey: frena e5.',
  'd4 Nf6 c4 e6 Nc3': 'Prepara e4.', 'd4 Nf6 c4 e6 Nf3': 'Desarrolla y evita la clavada.', 'd4 Nf6 c4 e6 Nf3 c5 d5': 'Avanza: ganas espacio.', 'd4 Nf6 c4 c5 d5': 'Avanza: ganas espacio.', 'd4 Nf6 Nf3 e6': 'Abre paso a tu alfil.',
  'd4 f5 c4': 'Gana espacio.', 'd4 f5 c4 Nf6 g3': 'Tu alfil irá a g2, a mirar e4.', 'd4 f5 c4 Nf6 g3 e6 Bg2': 'El alfil, a la gran diagonal.', 'd4 e6 c4': 'Gana espacio y controla d5.',
};

const ART = { f: ['La', 'a la', 'una'], m: ['El', 'al', 'un'], mp: ['Los', 'a los', 'unos'] };
const LARGAS = { 'Hipopótamo': 10 };   // cuántas jugadas respeta su plan (las demás, 5)
const montar = ([nombre, a, color, jugadas, plan, texto], troll) => {
  const [El, al, un] = ART[a], js = troll ? [] : jugadas.split(' '), mia = k => (k % 2 === 0) === (color === 'white');
  return { nombre, titulo: `${El} ${nombre}`, al: `${al} ${nombre}`, un: `${un} ${nombre}`, color, texto, troll, respeta: LARGAS[nombre] || 5, jugadas: js, plan: String(troll ? jugadas : plan).split(' ').filter(Boolean),
    frases: Object.fromEntries(js.map((_, k) => k).filter(mia).map(k => [k, FRASES[js.slice(0, k + 1).join(' ')] || ''])), guiadas: js.filter((_, k) => mia(k)).length };
};
export const CICLO = RETOS.length + TROLL.length;   // 103 + 17 = 120 días
const dia = f => Math.round(Date.UTC(+f.slice(0, 4), +f.slice(5, 7) - 1, +f.slice(8, 10)) / 864e5), PRIMERO = dia('2026-12-25');
export function retoDe(f) {
  const d = ((dia(f) - PRIMERO) % CICLO + CICLO) % CICLO;
  const x = d % 7 === 6 ? montar([...TROLL[(d - 6) / 7].slice(0, 4), '', TROLL[(d - 6) / 7][4]], true) : montar(RETOS[d - Math.floor((d + 1) / 7)], false);
  return { f, ...x };
}
export const todos = () => ({ RETOS: RETOS.map(r => montar(r, false)), TROLL: TROLL.map(t => montar([...t.slice(0, 4), '', t[4]], true)) });

// =====================================================================
//  MdP · Memorias de Peón · app.js  — pantallas y navegación
//  by Manuel Esteve
// =====================================================================
import { REGALO, ID_LOCAL } from './modo.js';   // primero: la versión de regalo separa lo guardado en el navegador
import * as D from './datos.js';
import { BIBLIOTECA } from './biblioteca.js';
import * as R from './repaso.js';
import * as RP from './repertorio.js';
import * as PA from './partidas.js';
import * as F from './fuentes.js';
import * as AP from './apuntes.js';
import * as J from './jugar.js';
import * as FA from './fallos.js';
import * as AN from './analisis.js';
import * as AD from './adivina.js';
import * as APL from './aperturas.js';
import { TITULOS, tituloDe, verTitulo, buscarTitulo, ponerTitulo } from './titulos.js';
import * as RG from './regalo.js';
import { comparar, juzgar, barraDe, fraseCastigo, ASI_SIGUE } from './calculo.js';
import * as SR from './sinred.js';
import * as FI from './finales.js';
import * as MJ from './medio.js';
import * as NV from './niveles.js';
import * as CE from './celadas.js';
import { preparar as prepararMotor, parar as pararMotor } from './motor.js';
import { crearRepaso, PASO } from './libre.js';
import { reglas } from './freestyle.js';
import { crearReproductor, sanAVoz, hayVoz } from './voz.js';
import { crearGrafica, hayGrafica } from './grafica.js';
import * as IV from './insights-vistas.js';
import { PORQUE } from './insights.js';
import * as EN from './entrenador.js';
import { sugerirConIdeas, sugerirComentario } from './comentar.js';
import { ponerAnalizador, FEN_INICIAL, fenDe, crearVisor, crearEditor, crearEntrenoLinea, crearCalculoVariante, crearTableroJuego, barraVertical, ponerEfectos, efecto, abrirEnLichess, etiquetaJugada, sirveDeEjercicio, motivoError, dePgn, aPgn, flechasAuto, completarFlechas, fusionarRevision, pgnARamas, lineasAPgn, ejemploVacio, validarFen, usarNotacion, verSan, letraPieza, leerEscrita, diagrama, textoJugadas, textoSecuencia, leyendaFlechas, escapar as esc } from './tablero.js';

export const VERSION = '6.45.1 (No necesita SQL. Calcular vale más que hacer el ejercicio en el tablero: si lo sacas a la primera calculando o previsualizando, queda hecho en tu repaso y vuelve a los 7 días; a la segunda vez queda asimilado y vuelve a los 30, luego a los 90 y a los 180. Vale en las sesiones de Cálculo, donde no sacarlo no baja nada, y en el repaso de siempre. Lo que haces en el tablero sigue igual). Antes, 6.45.0: (No necesita SQL. El entrenador semanal, si lo quieres: un icono en Inicio, abajo. Mira tus partidas de Lichess ya analizadas, te dice dónde pierdes más y te prepara siete días con ejercicios, cálculo, partidas y los juegos sin red; las tareas se marcan solas. Eliges el objetivo, el ritmo y si empiezas hoy o el lunes, y lo pausas o lo quitas cuando quieras. Al acabar la semana, el balance separa lo que has cumplido de lo que has mejorado, y si faltan partidas lo dice. Con plan, sale una tarjeta fina arriba en Inicio y es lo primero de Mi progreso, con tus etapas. «Tu juego» puede mirar tu repertorio o todas las aperturas. Lo que estudias en dos dispositivos el mismo día se suma también en el cálculo y el Desafío). Antes, 6.44.1: (No necesita SQL. Arreglo: las estadísticas de la apertura ya no dejan huecos en el Mac; van en dos columnas igualadas, como las del medio juego y las de los finales. «La revancha» se reparte también sin huecos. En el palmarés de la apertura, «con premio» en lugar de «llegas a la 15»: cuenta las copas y las medallas, y antes parecía llevar la contraria a «¿Dónde tropiezo?». Antes, 6.44.0: No necesita SQL. Estadísticas nuevas en los tres juegos, con el mismo palmarés arriba y «Tus puntos fuertes y flojos» al final. En el medio juego: si estás mejorando, qué buscas y cuánto aciertas (cada categoría se abre y enseña sus palabras) y dónde se te tuerce la partida, que empieza a contar desde hoy. En los finales, un álbum con una ficha y un dibujo por cada tipo de final, en lugar del mapa y de «Mis finales»; tócala para ver qué es y volver a jugarlo, y el «?» explica todos los dibujos. Además, tu colección y «La revancha», con los que aún no has conseguido. En la apertura, el palmarés lleva tus cifras, y tu precisión con cada color va en la tabla de blancas y negras. Al terminar un medio juego, una sola pareja de flechas ◀ ▶: pasas jugada a jugada, la del rival y la tuya, con lo que buscabas y si acertaste. En los tres juegos ya no salen las tres líneas escritas de Stockfish; en los ejercicios y en el análisis, sí. Antes, 6.43.0: No necesita SQL. En «Medio juego sin red», las palabras, mejor ordenadas: eliges tu jugada y luego Atacar, Defender, Piezas, Peones o Comer; cada una abre siete palabras, y «No lo sé» está siempre a mano. Hay palabras nuevas, como doble ataque, clavar, descubierta, enroque, tapar, contraatacar, doblar torres, echar pieza, coronar, comer peón o recuperar pieza. Lo que la app no puede saber («Mejorar pieza», «Preparar jugada» y «Frenar su plan») ni suma ni resta. Si Stockfish no ve tu error, te lo dice; y si ya ibas perdiendo y empeoras, no te dice «buena». Al terminar, pasas tus decisiones con ‹ › justo debajo del tablero. El tablero, un poco más pequeño en iPad y Mac: cabe entero y la página no sube ni baja. La flecha de volver, algo más grande. Estadísticas nuevas: en la apertura, tu precisión partida a partida y las primeras jugadas junto a cada nombre; en el medio juego, tus aciertos por categorías, de dónde sales y adónde llegas, y con blancas y con negras; en los finales, el mapa de los 386, por tipo de final y las piezas de cada uno. En Progreso, la evolución más clara, tu catálogo en un círculo y los repasos de los próximos 7 días; en Estudio, en qué estudias cada semana. Antes, 6.42.1: No necesita SQL. «Medio juego sin red», con las vidas claras: solo pierdes una con un error gordo que te deja igualado o peor; se comprueba a fondo antes de quitártela y ya no se devuelve ninguna al terminar. La última, solo si te quedas perdiendo de verdad; y si te dan mate, se acaba. En los tres juegos, al perder una vida el tablero te enseña solo, despacio, lo que pasa, y con ◀ ▶ lo ves otra vez; luego sigues. Las copas y las medallas dependen de cómo acabas: si remontas sin perder ninguna vida, copa de oro. Y si encuentras la única buena de verdad, ¡jugadón!: brilla en verde y sube el premio. Al terminar te quedas en la posición final. En el Mac y en el iPad en horizontal, la cabecera y el título no se mueven. Cada juego se abre con su arpegio, y «Final sin red» estrena música: el Nocturno en fa menor de Chopin. Antes, 6.42.0: No necesita SQL. «Medio juego sin red», nuevo por dentro: miras, eliges bando, eliges la jugada y, antes de moverse, la app te pregunta «¿Qué buscas con eso?»: un desplegable debajo del tablero, sin taparlo, con 18 palabras y «No lo sé»; en «?» están todas explicadas. «No lo sé» no quita vida, pero cuenta como decisión fallida: si juegas bien sin saber por qué, juegas por instinto. Con una sola jugada posible no pregunta. En los tres juegos, mientras juegas solo sale la palabra: buena jugada, imprecisión o error; el porqué, al terminar, cuando Stockfish repasa la partida entera a fondo, y solo si está comprobado. Entonces cada jugada se resume en tres líneas: qué buscabas, tu jugada y lo mejor. Las casillas de arriba se tocan y te llevan a esa jugada, también en los finales, y a los lados del tablero salen dos barras: cómo empezaste y cómo acabaste. Las vidas se llaman siempre vidas, nunca peones. En el Mac, en el iPad y con el móvil girado, el tablero baja contigo y se ve siempre entero: en los juegos, los ejercicios, contra Stockfish, el análisis y «Adivina la jugada». 550 posiciones: «Desde una apertura» son las de tu Repertorio y «Libre», todas las demás. Estadísticas más claras: la precisión de tus últimas 10 partidas con blancas y con negras, los retos con sus intentos, los finales en una sola tarjeta y «Tus decisiones». Antes, 6.41.0: No necesita SQL. «Medio juego sin red», corregido de arriba abajo: los planes que salen son los de las jugadas buenas, en verde siempre el de la mejor de Stockfish, y con «Otro plan» eliges uno distinto; si es el de una jugada buena, vale. Tienes dos vidas, en los tres juegos. Pierdes una solo si se te va la ventaja, si pasas a ir claramente peor o si te hundes más; si sigues ganando, te dice que se te escapó algo mejor. Y al terminar se explica cada vida, jugada a jugada: qué te hacía él, qué piezas pierdes y ganas y cuál era la buena; con ◀ ▶ ves también tus planes. Y 400 posiciones en vez de 200, más de tus aperturas (salen también en «Libre»). «Apertura sin red»: oro también con un 98 % de precisión, te dice qué te faltó para el oro y, al repasar, si cada jugada era la mejor o cuál lo era. Retos del día, aperturas y finales: a la vista, solo lo mejor que has conseguido; al tocarlos, los intentos y la media. Y tu rutina de pensamiento, en siete pasos. Antes, 6.40.0: No necesita SQL. Tus propios errores en cada tanda: al menos uno en Repasar 5 y dos en Repasar 10. Son errores graves de tus partidas de Lichess; si faltan, la app convierte uno en ejercicio, con comentarios, flechas y pistas, y sin tick. Si no te sirve, al terminar pulsa «Quitar de mis tarjetas»: no vuelve a salir, pero sigue en su partida, donde puedes volver a practicarlo. «Jugadas forzadas» en vez de «forzantes» en toda la app, con la diferencia explicada en su ficha. Botón «Juegos» en Inicio con los tres juegos. Y en el móvil, al terminar un ejercicio, los botones ya no se cortan. Antes, 6.39.0: No necesita SQL. «Medio juego sin red», mejorado: tu peón avanza por un camino de diez casillas y corona al llegar; cada casilla se pinta según tu jugada. «Terminar» ya no sale debajo de los planes: para salir, la flecha de arriba. Después de mover, una frase dice qué hacía la jugada para cumplir el plan. De los tres planes solo uno es el bueno, y siempre es el de la mejor jugada; si no hay ningún plan claro, solo mueves. En Mi progreso, sus estadísticas salen siempre, también antes de tu primera partida terminada. La guía de planes ya se lee entera hasta el final. Si juegas al medio juego en dos dispositivos, se juntan las partidas de los dos. Antes, 6.38.0: No necesita SQL. Juego nuevo, «Medio juego sin red» (Entrenar → Memorias de Peón): 200 posiciones de partidas reales, libres o desde una apertura. Miras la posición, eliges con quién jugar y, en cada una de tus 10 jugadas, eliges primero tu plan entre tres y luego mueves; dos peones, copas, medallas y tres distintivos: Buen ojo, Gran estratega y Remontada. Las estadísticas de los tres juegos llevan el mismo palmarés, con seis premios de mayor a menor; los retos del día van en una fila cada uno, con todos los que has jugado; tus mejores aperturas y el álbum tienen su propia tarjeta, y las medallas de los finales también son de oro, plata y bronce. Al terminar un ejercicio o un juego ves las tres mejores jugadas, y las flechas de Stockfish son claras si mueven blancas y oscuras si mueven negras. En Rutina está también el análisis en 30 segundos del FM Alejandro Castellanos. Y el repaso ya no adelanta tarjetas que aún no tocan: los huecos se llenan con nuevas. Antes, 6.37.0: No necesita SQL. Al terminar cualquier ejercicio, el tablero se queda libre, como en el juego: con ◀ ▶ pasas las jugadas con sus comentarios, y puedes mover cualquier pieza, tuya o del rival, con la barra y una flecha azul en la mejor; tu resultado no cambia. «Ver en Lichess» se abre directo y solo sale al terminar. Juego nuevo, «Final sin red» (Entrenar → Memorias de Peón): 386 finales en tres niveles, para ganarlos hasta el mate o salvar las tablas aguantando 15 jugadas, con dos peones, copas y medallas; sus estadísticas, en Mi progreso → Juego. Al acabar una línea entera, «Seguir hasta la 15» contra Stockfish. Los botones «Informe · PDF» y «Tabla · Excel» están también en Partidas, encima del buscador. Lo que aciertas hoy ya no vuelve a salir hoy en «Repasar 5» ni en «Repasar 10». Y la app va más ligera: Cuaderno, Partidas y Entrenar se abren mucho más rápido, y arrancar también. Antes, 6.36.0: No necesita SQL. El juego se llama ahora «Apertura sin red». Al terminar, el tablero es tuyo: con ◀ ▶ recorres la partida y el castigo, y puedes mover cualquier pieza, tuya o del rival, para probar otras jugadas, con la barra y una flecha azul en la mejor; nada de eso cambia tu resultado. El castigo va más despacio, a dos segundos por jugada, o a tu ritmo, y el mensaje final son dos líneas. En todos los castigos se dice que es así como sigue si los dos jugáis lo mejor, y la barra ya no sale al revés al empezar. El reto del día es nuevo: 120 días, con 103 aperturas y 17 disparates de Stockfish; una flecha te guía en las primeras jugadas, te cuenta qué apertura es y de dónde viene, y después sobrevives solo, con su propio color y su propia música. En Mi progreso, «Juego» está encima de Stockfish y sus estadísticas se entienden mejor: tu palmarés, dónde tropiezas, con blancas y con negras, tus retos y tus mejores aperturas. En Repertorio, las aperturas sin ramas, como el Londres, enseñan sus líneas agrupadas por la respuesta del rival. Antes, 6.35.0: No necesita SQL. 739 ejercicios nuevos, de los puzzles de Lichess de más de 1800 y de finales de maestros. El repaso los elige según tu Elo: en Repasar 10, 2 fáciles, 6 de tu nivel y 2 difíciles; en Repasar 5, 1, 3 y 1; lo que has fallado y toca sale primero, sea del nivel que sea, y en Ajustes eliges tu Elo más alto, el más bajo o mezclados. «Apertura sin red» ahora te da dos vidas: si pierdes la primera, sigues con la otra desde donde aún ibas bien. Hay copas de oro, plata y bronce si llegas con el primero, y medallas si llegas con el segundo. La barra no sale mientras juegas y al terminar se queda puesta, con tu precisión en la apertura, por qué caíste y «Qué ha pasado» para verlo jugada a jugada. El reto del día respeta la apertura en las cinco primeras jugadas del rival y después va a tope; y uno de cada siete días, Stockfish te vacila. En Mi progreso, el botón «Juego» lleva a todas sus estadísticas, y el juego está también en Entrenar. En todos los castigos, una frase dice cómo quedas. Los ejercicios creados por Claude lo dicen, muy pequeño, con su nivel estimado. La música ya no se queda muda en el iPhone. En el iPad y el Mac, las tarjetas del Cuaderno son más grandes. Antes, 6.34.0: No necesita SQL. «Apertura sin red», arriba en Repertorio: sobrevive 15 jugadas por instinto contra Stockfish, con un reto cada día, música, copas, un álbum de aperturas y tus récords; no cuenta en tu Elo ni en tu repaso. Las celadas, en dos grupos: «Mis celadas» y «¡Peligro! Celada a la vista». Cuando fallas, el castigo se ve hasta el final, con la barra de ventaja al lado. Si juegas una buena que no es la de tu línea, «Seguir por aquí» te deja continuarla hasta la jugada 10. Y un solo botón, «Importar líneas y celadas», que coloca cada una en su apertura y te lo enseña antes. Antes, 6.33.0: No necesita SQL. Cuando te sales de tu línea en la apertura, Stockfish te dice en Mi progreso → Partidas → Tu juego → Repertorio si es solo otro orden de jugadas, si vale (y la añades a tu repertorio con un toque) o cuánto te cuesta y cuál era la buena. 61 ejercicios nuevos con comentarios, pistas y flechas: el principio de las dos debilidades, triangulación, fortaleza, alfil equivocado, dama contra peón, ahogado, clavada, ataque doble y defensa. Antes, 6.32.0: No necesita SQL. 1.857 ejercicios nuevos en 110 fichas, de los puzzles de Lichess y de los finales de siempre, con sus comentarios, pistas y flechas. En tu repaso salen ya todos los ejercicios, tramos y fichas, los nuevos poco a poco; si prefieres repasar solo lo que lleva tu tick, actívalo en Ajustes → Entrenamiento. El tick lo sigues poniendo tú y ya no toca tu progreso. Lo que habías practicado sin tick entra como nuevo, no como atrasado, y tu historial se conserva. En Inicio ves cuántos te tocan hoy y cuántos nuevos te quedan. Practicar una ficha con ejercicios sin ver te da hasta 10, no 2. Fuera las fichas repetidas de Lucena y Philidor. En la versión de regalo, los ejercicios y las fichas nuevas llegan solos al actualizarse, sin tocar lo de cada uno ni devolver lo que haya borrado. Antes, 6.31.2: No necesita SQL. «El consejo de hoy», más corto: el título y una línea, con la misma letra que Cálculo, Woodpecker y Desafío; la explicación completa sigue en Mi progreso → Partidas. En «Explorar», cuando ya has visto todo lo revisado, te dice cuántos te quedan sin revisar, con el botón «Revisar». Antes, 6.31.1: No necesita SQL. Inicio enseña juntos el concepto del día y «El consejo de hoy», arriba del todo; en el móvil, uno debajo del otro y más recogidos. El consejo ya no se queda sin salir cuando tus partidas aún están llegando. En Ajustes, «Letra de lectura» hace más grande o más pequeño todo lo que se lee (teoría, apuntes, libros, explicaciones, ayudas y comentarios) sin tocar títulos ni botones. El tablero sale siempre entero en la pantalla, como en Lichess: arriba el título, enseguida el tablero, y debajo todo lo demás; con el móvil girado, las jugadas van al lado. En el Mac y en el iPad se aprovecha más la pantalla. En el iPad, «Repaso de hoy» pone 1 tramo y 1 línea abajo. La primera vez que se abre la app ya no se recarga sola, y si el sistema cierra los datos por detrás, se abren otra vez sin perder nada. La tabla de datos se ajusta a tu pantalla, con una sola barra y todas las columnas a la vista en el Mac. Las barras de color de las tarjetas, un poco más gruesas. Antes, 6.31.0: No necesita SQL. La app te dice qué se te da peor de verdad y te lo hace entrenar. En Mi progreso, pestaña Partidas, está «Tu juego»: cuánto aguantas tu repertorio y dónde te sales, en qué fase y con qué pieza fallas más, las ventajas que se te escapan y cómo usas el reloj, cada cosa con su botón «Entrenarlo». Vale para tus partidas de Lichess y para las de Stockfish. En Inicio, un consejo al día. Hay un informe en hojas A4 que se lee en la app y se descarga en PDF, y una tabla con tus partidas que se ordena, se filtra y se descarga en Excel. Y en cada error de una partida puedes apuntar por qué lo cometiste. Antes, 6.30.0: No necesita SQL.El tablero se parece mucho más a Lichess: la última jugada en su verde, el rey en jaque con resplandor rojo, y los signos ??, ? y ?! sobre la pieza al revisar una partida. Debajo del tablero hay una gráfica con la ventaja de cada jugada, tus errores y el reloj: tócala y te lleva a esa jugada. Tus partidas ya analizadas la reciben solas, poco a poco. Las jugadas van en dos columnas con los comentarios en medio, también en el móvil. Al practicar, un mensaje siempre en el mismo sitio te dice si es tu turno, si has acertado o si no es esa, y hay sonidos nuevos al mover y al capturar. Antes, 6.29.0: No necesita SQL. Al practicar, Stockfish mira la jugada que no es la buscada: si es buena, o no estropea nada, no cuenta como fallo y sigues buscando, la añades con el lápiz o lo dejas sin contar; si es mala, te enseña en el tablero cómo te castiga. Vale para ejercicios, aperturas, Woodpecker y Desafío, y el reloj se para mientras tanto. «Escuchar partida» en las partidas modelo: se mueve sola y te lee los comentarios, con la voz y la velocidad que elijas. La letra de los comentarios es más grande en el iPad y el Mac, y en Ajustes eliges el tamaño. «Repaso de hoy» cabe en dos filas en el móvil, los tramos de apertura llevan su etiqueta y el cálculo de variantes sale en Mi progreso. Antes, 6.28.1: No necesita SQL. En la versión de regalo, los ejercicios de serie se ponen al día solos cuando mejoran sus comentarios, sin tocar los que hayas editado o lleven tu tick. Antes, 6.28.0: No necesita SQL. En el «Cálculo de variantes» ahora también puedes escribir las jugadas, con un teclado propio en el móvil y con el del Mac: aprendes la notación, y si la escribes de otra forma te enseña la buena. Un cartel dice a quién le toca, claro si mueven las blancas y oscuro si mueven las negras; «jugada apuntada» y «jugada imposible» suenan distinto, y en el móvil caben a la vez el tablero, el turno y los botones. Cálculo de variantes, Woodpecker y Desafío tienen su tarjeta grande en Inicio y en Entrenar. El nombre del ejercicio se guarda hasta el final, para que no te dé la pista: el «?» de la pregunta lo explica y en Ajustes lo cambias. Antes, 6.27.0: No necesita SQL. Nuevo «Cálculo de variantes», en Inicio y en Entrenar. Puedes previsualizar (el tablero se queda 1, 2 o 3 jugadas antes, la idea de Roberto), calcular la variante entera (tocas tus jugadas y las del rival hasta el final sin que se mueva nada) o las dos cosas. Si fallas, ves lo que habías imaginado y cómo te castiga el rival, y lo vuelves a intentar. También está en el botón «Cálculo» de cada ejercicio; en Ajustes eliges si cuenta en Normal o en Exigente. Las jugadas que hay que imaginar se ven más grandes. Con el lápiz editas un ejercicio al terminarlo y sigues donde estabas. «Sin revisar» lleva ahora el círculo vacío del tick: tócalo y te lo explica. Antes, 6.26.0: No necesita SQL. Nuevo «Cálculo mental», una idea de Roberto: el tablero se queda 1, 2 o 3 jugadas antes de la pregunta, lees las jugadas, las imaginas y juegas desde ahí. Está en Entrenar → Memorias de Peón y, con el botón «Cálculo», en todos los ejercicios. Si uno no tiene jugadas anteriores, se las puedes añadir al editarlo: la app las busca en tus partidas y líneas, o pegas la partida. Las Técnicas ahora se abren al tocarlas: practicar aquí, practicar en Lichess o ver la ficha. Y puedes añadir las tuyas, editarlas y ocultar las que no quieras. Antes, 6.25.1: No necesita SQL. La ganancia de material se ve como en Lichess: las piezas dibujadas, más grandes y nítidas, y la ventaja (+3) bien clara. En el análisis y al ver una partida, cada jugador va en su lado del tablero con lo que ha capturado. Las partidas modelo llevan el título de sus jugadores (GM, IM, FM…) en todas las pantallas, siempre el más alto que lograron; GM-H es Gran Maestro Histórico y GM-Hon, honorífico. Los que falten, la app los busca sola. Una sola barra de evaluación, la vertical, a la derecha del tablero: en «Jugar mis líneas», el botón «Barra» la pone y la quita; en las demás partidas sale 3 segundos y se va sola. Las partidas de «Jugar mis líneas» ya no cuentan en «Lo que más fallas» ni en tus errores contra Stockfish. Y si las juegas con negras, Stockfish empieza siempre con una jugada de tus líneas. Antes, 6.25.0: No necesita SQL. Una clase queda revisada con sus apuntes, sus ejercicios y la teoría de sus fichas (los demás ejemplos de cada ficha los vas revisando con el tiempo); en el Diario, la clase revisada sale en verde con su tick y las demás dicen cuánto les falta. «Jugar mis líneas contra Stockfish», en cada apertura: desde la jugada 1, como en una partida y sin chuleta; arriba, solo el nombre de la línea en la que estás; Stockfish contesta con tus líneas, primero las que menos has jugado, y con «Que me ponga a prueba» a veces se sale con una jugada que no tienes (con Lichess conectado, de las que juega la gente de tu nivel); si te sales tú o se sale él, te lo dice con su evaluación y puedes «Volver a mi línea»; al terminar, «Tu repertorio en esta partida» te propone preparar la línea o hacer ejercicio de tu salida. Juega con 100 puntos menos que tu Elo de Lichess y no cuenta para tu Elo. La jugada anticipada ya se ve, en azul, como en Lichess. En la Guía, «La idea de MdP» (el complemento de Lichess) y cómo se revisa cada cosa; también en la ayuda (?) de cada pantalla. En el iPhone, la barra de menús de abajo ya no se sube a media pantalla al llegar al final. Antes, 6.24.1: No necesita SQL. Memorias de Peón ya es software libre, con licencia GPL-3 como Stockfish: en la Guía, «Software libre», y el archivo LICENSE con lo que lleva dentro. Antes, 6.24.0: No necesita SQL. La ganancia de material, como en Lichess: las piezas que ha capturado cada uno y la ventaja (+1, +3…), al jugar contra Stockfish (Clásico y Freestyle), en el tablero de análisis y al ver una partida. En los ejercicios no sale, para no dar pistas. Antes, 6.23.2: No necesita SQL. En Clases, cada pestaña puede ser un curso o un cuaderno: las clases con un maestro, un libro que estudias, una serie de vídeos…; al crearlo, «Con quién» (opcional) sale bajo su nombre, y «Nombre y con quién» lo cambia. En «Primeros pasos», «Saltar este paso» para el que no te toque, y el de clases se llama «Tus clases». En la versión de regalo, las fichas que traen ejemplos de serie no salen como Trabajadas hasta que añades uno tuyo o le pones el tick a uno de serie. Antes, 6.23.1: No necesita SQL. Al traer partidas de Lichess, si aún no tienes ninguna línea en tu repertorio, salen todas y no te pregunta si son de tu repertorio. Y retoques en la versión de regalo. Antes, 6.23.0: Necesita ejecutar el SQL. Los nombres de las aperturas, como en Lichess: al crear o importar una línea, la app reconoce la apertura (también por transposición) y le pone su nombre, en inglés; en el editor ves cuál es y «Usar este nombre». En Clases, una pestaña por curso: el de ahora y los que vengan («Curso nuevo», «Cambiar el nombre» y «Borrar este curso»), y cada clase en el suyo. «Importar clase»: mete una clase preparada en un archivo, con sus apuntes y ejercicios, sin tocar nada más; y «Prepárala con una IA» copia las instrucciones exactas, con la lista de tus fichas. Por dentro, la app y su versión de regalo pueden convivir en la misma web sin pisarse. Antes, 6.22.0: No necesita SQL. Freestyle contra Stockfish: al jugar eliges Clásico o Freestyle, el ajedrez de Fischer con las piezas barajadas, al azar o por número (de 0 a 959; la 518 es la clásica). El enroque, como en Lichess: lleva el rey encima de su torre. Tiene su propio Elo, que empieza en 800, y sus temporadas, aparte del clásico. No da ejercicios ni entra en tu repaso: al terminar ves el análisis y «La táctica de esta partida», hasta 3 conceptos con «Practicar» al momento y sus ejercicios de siempre; y «Revancha en esta posición». En Mi progreso → Stockfish y en la lista de partidas, el botón Clásico · Freestyle cambia todo lo que ves. En Entrenar → Mis partidas: Lichess y Stockfish con «Mis ejercicios» (los que tienen tick) y «Todos mis errores» (todos los de tus partidas analizadas, de 10 en 10, sin convertir ni tick); Modelo con «Adivina la jugada»: juegas una partida modelo en la piel del maestro y Stockfish te dice si tu jugada era igual de buena. En Inicio, junto a la Guía, un acceso a Stockfish. Antes, 6.21.1: No necesita SQL. En Entrenar, «Mis partidas» ahora va como las pestañas de Partidas: Lichess, Stockfish y Modelo, cada uno con cuántos ejercicios tiene con tick, que son los que entran al entrenar; y un enlace para revisar los que aún no lo tienen. En «Modelo» ves las partidas con momentos marcados y, si aún no tienen tick, te lleva a la partida para revisarlos. En el Mac y el iPad ya no queda un hueco en blanco al lado. La Guía empieza con una presentación de la app y, justo después, Stockfish 19. Antes, 6.21.0: No necesita SQL. Stockfish más humano y una pantalla para lo que más fallas. Stockfish 800–1000 falla más, a veces deja piezas, y piensa más despacio; de 1000 a 1200, un pelín más fácil; en todos los niveles, algo más pausado. Puedes anticipar tu jugada mientras piensa, como en Lichess. Tu Elo contra Stockfish empieza en 800 en cada temporada y sube o baja poco a poco con cada partida. Nueva casilla «Amistosa»: para partidas de prueba o cuando juegas cansado; no cuenta para tu Elo ni para tus estadísticas y sale marcada en la lista. Ya puedes borrar una partida contra Stockfish (el Elo se recalcula). Temporadas: en Mi progreso → Stockfish, la lista con «Seguir en esta», «Nombre» (por ejemplo, «Verano del 96»), «Borrar» (te dice antes cuántas partidas y ejercicios se van) y «Empezar otra». En Mi progreso, arriba, «Lo que más fallas»: de cada error tuyo, en Lichess y contra Stockfish, la app dice qué concepto falló (clavada, ataque doble, pieza colgada, rupturas…), la jugada buena y qué repasar, con botones a sus ejercicios y a la ficha; también sale en cada error de tus partidas y al terminar contra Stockfish. Estadísticas de Stockfish más completas: resultados, errores por partida, por Elo y por ritmo, tus aperturas y Lichess y Stockfish cara a cara. Los botones «Analizar» te dejan elegir entre Lichess y el Stockfish de la app (sin conexión, solo este): un tablero de análisis con barra, las 3 mejores líneas, tus variantes, «Copiar la línea» y «Jugar desde aquí»; en el Mac y el iPad se abre en otra pestaña. En la Guía, «Stockfish 19 dentro de MdP». Donde ponía «el motor», ahora pone Stockfish. Antes, 6.20.0: Necesita ejecutar el SQL. Juega contra Stockfish dentro de la app, también sin conexión: en Entrenar, «Jugar contra el motor». Eliges su Elo, de 800 a 2400, o «Mi Elo»; tu color; el ritmo, con un reloj en el que el motor piensa como una persona; y, si quieres, una línea tuya para empezar. Con «El motor juega mis líneas», contesta con las jugadas del rival de tu repertorio. Mientras sigues tu línea lo ves encima del tablero, y si te sales tú o se sale él, la partida se para y te lo dice. Ayudas: la pista y deshacer (la partida ya no cuenta para tu Elo) y la barra de evaluación (no cuenta, solo se apunta). Tu Elo contra el motor empieza en 0, con temporadas. Al terminar, Stockfish la analiza aquí mismo, con los colores y la precisión de Lichess, y tus errores pasan a ejercicios sin tick. Prácticas: «Seguir contra el motor» en cada línea y tramo, «Revancha» en cada error de tus partidas y «Jugar desde aquí» en ejercicios y partidas modelo. Partidas en tres listas, Lichess, Contra el motor y Modelo, con ⭐ favoritas arriba del todo. En Mi progreso, la pestaña Contra el motor. Y la app pide al navegador que no borre nunca tus datos. Antes, 6.19.1: No necesita SQL. En el Repertorio, cada rama se distingue por su nombre: en tus defensas ya no sale «Pirc, Pirc, Pirc», sino «Ataque Austriaco (4.f4)», «Desvíos tempranos…», «Ataques directos». Antes, 6.19.0: No necesita SQL. Cada ronda del Desafío tiene su pantalla: entras en un ejercicio, lo revisas y vuelves a la ronda; en cada uno decides tú, ✓ Revisado o Por revisar (la app nunca pone el tick por acertar). El Desafío también en Inicio: la primera vez te invita a elegir; después, «Repetir» el último o «Elegir otro». En Entrenar, «Revisar ejercicios» es un bloque más, con «Elegir» qué revisar. El resultado del repaso diario también tiene su pantalla: vuelves a él desde una tarjeta. Antes, 6.18.0: No necesita SQL. Desafío: ejercicios al azar de todo o de lo que elijas (un bloque, un tema, una ficha, una apertura con sus tramos y sus mates, tus partidas), tengan tick o no: 3, 5, 10 o muerte súbita; un fallo y pierdes la ronda, con pista cuenta a medias; «Cronometrar» para tus récords; el tick de revisado al terminar cada ejercicio; no toca tu repaso y va a tus estadísticas (los que más fallas, primero). Entrenar: el Desafío en Memorias de Peón y, abajo, «Revisar ejercicios»: uno tras otro, sin tick o los que más fallas. En el Cuaderno, al volver lo encuentras como lo dejaste. Sincronización: ninguna fila se salta al bajar (y una bajada completa, una vez). Al restaurar una copia, lo que trae y lo que no cuadra antes de aplicar nada, y si hace días que no haces copia, te lo propone; recordatorio discreto cada 14 días. «Enviar a revisar en Lichess» y «Traer revisión de Lichess»; si Lichess no está conectado en este dispositivo, aviso con «Conectar». Antes, 6.17.1: Volver siempre a la pantalla anterior también después de editar un ejemplo; en el Cuaderno, cada ficha plegada (un toque la despliega; desplegada, su nombre lleva a la ficha) con sus ejercicios en grupos plegables; un solo orden de fichas en toda la app, el de Conceptos, y Táctica de lo más básico a lo más elaborado; tu Elo en Partidas, compacto; un número de orden con decimales ya no atasca la sincronización. Antes, 6.17.0: En los ejercicios, ‹ › debajo del tablero para mirar las jugadas de antes (también 3 jugadas antes en los de tus partidas); en Inicio, las cuatro cifras iguales y centradas; tu Elo en Partidas, una casilla por ritmo y una gráfica ancha del último año; partidas modelo en dos listas, Clásicas (antes de 1980) y Modernas, y al editar puedes pasar una a la otra. Antes, 6.16.0: Los tres tamaños del tick (tramo, línea, apertura; ejemplo, grupo, ficha; apartado, apuntes, clase); fuera del Cuaderno, solo el tick; dentro, los contadores. En la apertura, la tarjeta de sus mates y sus conceptos arriba; en el Repertorio, el tick de cada apertura revisada y «♛ Mates»; en Inicio, «para entrenar»; el Cuaderno cuenta lo revisado por piezas; todos los bloques activos de serie. Antes, 6.15.1: Woodpecker: en un ciclo entra todo lo que elijas, tenga tick o no, como al practicar a mano. Antes, 6.15.0: El tick de revisado en toda la app, con el mismo aspecto: el pequeño lo pones tú en cada pieza (tramo, ejemplo, ejercicio de partida, teoría de ficha, apartado de clase, capítulo) y el intermedio y el grande salen solos con su contador; el repaso diario solo usa lo que tiene tick y, al ponerlo, entra como nuevo; los ejemplos de cada ficha, en grupos plegables por el comienzo de su título; revisión en Lichess: conectar en Ajustes, «Enviar a revisar» a tu estudio y «Traer revisión», con flechas automáticas con tu código (y botón «Automáticas» en el editor). Antes, 6.14.1: Tu Elo de Lichess, también cuando Lichess no le da tu historial a la app: el Elo de cada ritmo sale de tu perfil y la gráfica se hace con tus partidas puntuadas del último año. Antes, 6.14.0: Tu nombre de Lichess y tu Elo de cada partida junto a los de tu rival («♔ ManuelEsteve (1117) vs fherrero (1219)»), arriba de la partida y en las listas; tu Elo de Lichess vuelve a verse en Mi progreso y en Partidas, por ritmo y con el «?» de Lichess cuando es provisional (Lichess cambió cómo escribe los ritmos); al elegir partidas de Lichess, la app dice cuántas amistosas quedan ocultas por «Solo puntuadas»; la guía de revisión de cada partida, tocable paso a paso, y «Tu repertorio» dice qué hacer: «Repasar mi línea» la practica entera y al terminar marca el paso y vuelve a la partida. Antes, 6.13.0: Todos los ejercicios de tus partidas empiezan enseñando la última jugada del rival («Las blancas acaban de jugar…»), como en Lichess; en la partida analizada, «▶ Ver la línea de Stockfish» de cada error, a tu ritmo, y «Volver a la partida»; «Convertir todos» los errores en ejercicios, y al convertir la app te propone la ficha y el tipo de error y anota las oportunidades perdidas. Antes, 6.12.1: Entrenar abre al instante (no repasa cada línea una y otra vez); al entrenar una línea, si juegas la de otra línea tuya no es fallo: te avisa y repites; toques finos en el tablero para pasar jugadas y caja de comentarios de 2 líneas en el móvil; partida analizada: marco fijo en la jugada en la que estás, etiqueta de error (tuyo o del rival) y la mejor jugada de Stockfish en gris, la lista sigue a la jugada y «✓ Ya es ejercicio»; Biblioteca: «Cita» explicada, índice tocable con ✓ de leídos (te pregunta al salir), notas del libro y de cada capítulo, lectura cómoda en párrafos, «Buscar en el libro» (palabras o jugadas, también en español) y el texto guardado para leerlo sin conexión; subir un libro ya no se rechaza por unos pocos caracteres raros; «¿Has olvidado la contraseña?» y «Cambiar contraseña» en Ajustes. Antes, 6.12.0: Las jugadas de antes de tu tramo las pasas tú, a tu ritmo: ◀ ▶, tocando el tablero (mitad izquierda atrás, derecha adelante) o con las flechas; el comentario entero de cada jugada en una caja fija encima del tablero, que ya no se mueve y cabe entero en pantalla; al llegar a tu turno la caja te avisa «🎯 Tu turno» y puedes volver a mirar. Antes, 6.11.0: Tramos en el Cuaderno, para revisarlos uno a uno: una línea está revisada cuando lo están todos sus tramos; cada tramo con su tarjeta, como un ejercicio; los tramos ya no se cortan en medio de un cambio o un jaque; si editas una línea, el historial de sus tramos pasa al tramo que cubre esas jugadas; Entrenar: «1 tramo» y «1 línea» (entera, tramo a tramo); en el editor, «✂ Empieza tramo aquí». Antes, 6.10.0: Líneas por tramos: el repaso de tus aperturas, como un puzzle de 3 jugadas tuyas; la app hace pasar solas las de antes con su porqué y puedes parar o saltar a tu turno; los tramos que comparten varias líneas son una sola tarjeta y uno nuevo espera al anterior; tu historial de las líneas pasa a sus tramos; en cada línea, sus tramos y practicar la línea entera (práctica); Libros: en verde los que tienes completos en tu Supabase y en rojo los que faltan. Antes, 6.9.0: Apuntes de clase: la guía de estudio de cada clase, con sus ejercicios y partidas en el tablero, índice en pantallas anchas y notas de revisión; pestañas Resumen, Apuntes y Ejercicios en cada clase; Biblioteca › Apuntes de clase; imprimir los apuntes de una clase o todos, con la solución debajo de cada ejercicio; los apuntes salen en el buscador. Antes, 6.8.0: Cuaderno en la barra de abajo (Conceptos, en el menú de Inicio); cambiar la ficha principal de un ejercicio, o «Hacer principal» una de «También en». Antes, 6.7.0: En Ejercicios, todos tus puzzles: también los de tus partidas (P) y de partidas modelo (M), con su tarjeta, su editor y «Ver la partida»; un ejercicio puede estar «También en» otras fichas sin repetirse; «Celada» en vez de «trampa»; convertir una celada en ejercicio. Antes, 6.6.0: Ejercicios como los puzzles de Lichess: al empezar solo la pregunta; pista escrita y círculo en la pieza, y luego tus flechas o la de la jugada con su color; al mover, tu explicación (o la de la app, con palabras de ajedrez) y el porqué del rival; el editor dice en qué momento estás, qué escribes y qué dibujas; «Sugerir»; colores con significado (también los círculos). Antes, 6.5.1: Volver siempre a la pantalla de la que vienes, también en Fichas, Repertorio, Clases y Partidas; al practicar un ejercicio: Volver, Repetir y Otra ronda rápida; el editor vuelve adonde estabas; practicar y editar no cuentan en el camino de volver. Antes, 6.5.0: Colores de sección y de tema; Mi cuaderno con botones; un ejercicio en su pantalla, tarjetas limpias que se despliegan al tocar el tablero; volver adonde estabas; revisada de un toque; en el móvil el tablero marca la casilla que tocas; al practicar, la pista se va al mover. Antes, 6.4.4: Otra jugada buena: se juega, se comenta y se dibuja igual que la principal, sale entre paréntesis mientras la haces y se guarda con «Guardar»; se puede tocar en la lista y quitar; flechas del teclado para pasar jugadas, como en Lichess. Antes, 6.4.3: un ejercicio puede tener dos o más jugadas buenas, cada una con su continuación. Antes, 6.4.2: Los ejercicios se ven en su pregunta en toda la app; al practicar, la jugada del rival se ve despacio y con aviso; los ejemplos sin pregunta quedan como pendientes, con «Elegir la pregunta»; los ejemplos nuevos son ejercicio de serie. Antes, 6.4.1: Practicar cada ejercicio desde su ficha, con ×3 ×5 ×10; «Marcar revisada» en amarillo y verde al estar revisada; Mi cuaderno: listas numeradas de una línea con lo practicado y lo revisado; accesos de Conceptos dentro de cada bloque; botones de jugada grandes también en el iPad; al duplicar un ejemplo, la copia solo se guarda si la cambias. Antes, 6.4.0: Al entrenar, tus flechas salen después de jugar y la pista va por escalones; leyenda de colores; botones de jugada grandes en el móvil y sin zoom con dos toques; ejercicios directos a la pregunta; listas de ejercicios, ejemplos y momentos en Mi cuaderno; Entrenar con cuatro bloques; Partidas y Repertorio más compactos; Mi cuaderno en Conceptos; tarjetas según el ancho de pantalla. Antes, 6.3.0: Sincronización segura: lo que haces en cada dispositivo se junta y nunca se pisa, el estudio se suma, las líneas se juntan una a una; al salir de la app se sube lo pendiente; ver una ficha o entrenar ya no reescribe nada; Entrenar en dos bloques: Memorias de Peón y Lichess; «Practicada N veces»; Tus aperturas: cómo te va, en una sola tabla; el análisis de Lichess llega solo al traer la partida; Mi cuaderno: el índice de todo con su estado; botón «Revisada» en líneas, fichas, ejemplos y momentos; números de jugada más visibles; Consolidación: el repertorio se reconoce también por transposición al traer partidas; errores cada 10 jugadas tuyas; librerías en versión fija; Cobertura débil: funciona como sin conexión y no se queda esperando; «Modo sin conexión» para el monte; librerías guardadas para siempre; «Otra ronda rápida» arreglada; Estadísticas por apertura y línea con atajos para entrenarla; cuando pierdes; filtros al traer de Lichess; aviso si una partida no es de tu repertorio; Análisis más claro: tus errores en color fuerte, los del rival en verde, oportunidades perdidas y tus errores en la lista de partidas; Buscador de partidas con filtros combinados, en las tuyas y en las modelo; el análisis de Lichess en cada partida; Mi progreso en pestañas: Progreso, Estudio y Partidas; «Asimilada»; aperturas a 10 y 8 jugadas)';
const app = document.getElementById('app');

// ---------------------------------------------------------------------
//  Iconos (trazo fino, 24×24)
// ---------------------------------------------------------------------
const P = {
  inicio: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
  conceptos: 'M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h11M9 8h6',
  repertorio: 'M6 3v18M6 8h5a4 4 0 014 4v9M15 3v5',
  partidas: 'M4 4h16v16H4zM12 4v16M4 12h16M4 4h8v8H4zM12 12h8v8h-8z',
  entrenar: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7a5 5 0 100 10 5 5 0 000-10zM12 11a1 1 0 100 2 1 1 0 000-2z',
  clases: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  ajustes: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
  nube: 'M7 18a4.5 4.5 0 01-.6-9A6 6 0 0118 10a4 4 0 01-1 8z',
  mas: 'M12 5v14M5 12h14',
  buscar: 'M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4',
  atras: 'M15 5l-7 7 7 7',
  editar: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
  borrar: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  enlace: 'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1',
  externo: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
  flecha: 'M9 6l6 6-6 6',
  bandeja: 'M3 13h5l1 3h6l1-3h5M5 5h14l2 8v6H3v-6z',
  cuaderno: 'M7 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7zM7 3v18M10 8h7M10 12h7M4 7h3M4 12h3M4 17h3',
  subir: 'M12 16V5M7 10l5-5 5 5M5 19h14',
  altavoz: 'M4 9.5v5h3.5L12 18V6L7.5 9.5zM15.5 9a4 4 0 010 6M18 6.5a8 8 0 010 11', pausa: 'M8 5v14M16 5v14',
  arriba: 'M6 15l6-6 6 6', abajo: 'M6 9l6 6 6-6',
  juegos: 'M8 7.5h8a5 5 0 014.9 5.9l-.6 3a2.3 2.3 0 01-4.1 1L14.700 15.500H9.300L7.800 17.400a2.300 2.300 0 01-4.100-1l-.6-3A5 5 0 018 7.500zM8.300 10v3M6.800 11.500h3M15 10.500v.1M17 12.500v.1',
  rayo: 'M13 2L4 14h7l-1 8 9-12h-7z',
  copa: 'M7 4h10v4a5 5 0 01-10 0zM7 6H4v1a3 3 0 003 3M17 6h3v1a3 3 0 01-3 3M12 13v4M8 20h8M10 17h4',
  gafas: 'M2.5 14a3.5 3.5 0 107 0 3.5 3.5 0 10-7 0M14.5 14a3.5 3.5 0 107 0 3.5 3.5 0 10-7 0M9.5 13.5c1.2-1 3.8-1 5 0M2.5 13.5L5 6h2.5M21.5 13.5L19 6h-2.5',
  corona: 'M3 19h18M4 8l4 4 4-7 4 7 4-4-2 11H6z',
  peon: 'M12 3a3 3 0 100 6 3 3 0 000-6zM9.5 10h5L14 16h-4zM7 21h10l-1.5-5h-7z',
  brujula: 'M12 3a9 9 0 100 18 9 9 0 000-18zM15.5 8.5l-2 5-5 2 2-5z',
  libro: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14',
  calculo: 'M7 16a5 5 0 01-1-9.9 6 6 0 0111.3 1A4.5 4.5 0 0116.5 16zM9 11h.01M12 11h.01M15 11h.01M7 19.5h.01M4.5 21.5h.01',
  bandera: 'M5 21V4M5 4h12l-2.5 4L17 12H5',
  martillo: 'M14 3l7 7-3 3-7-7zM11.5 8.5L3 17l4 4 8.5-8.5',
  ojo: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z',
  reloj: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 3',
  llama: 'M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.4 2.6-5.6 3.7-8.8.9 1.6 1.4 3 1.6 4.4C12.4 9 13.6 6.7 13.4 3.5c3 2.3 5.1 6.1 5.1 10 0 4.5-2.7 7.5-6.5 7.5zM12 21c-1.5 0-2.6-1.1-2.6-2.7 0-1.6 1.2-2.5 2.1-4 .9 1.3 3.1 2.3 3.1 4.2 0 1.5-1.1 2.5-2.6 2.5z',
  check: 'M5 12l5 5 9-10',
  nota: 'M5 4h14v11l-5 5H5zM14 20v-5h5M9 9h6M9 12h3',
  glosario: 'M4 19V5a2 2 0 012-2h12v14H6a2 2 0 00-2 2zM4 19a2 2 0 002 2h12M9 7h6M9 10h4',
  rutina: 'M10 6h10M10 12h10M10 18h10M4 6l1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17',
  guia: 'M12 3a9 9 0 100 18 9 9 0 000-18zM9.5 9.5a2.5 2.5 0 115 0c0 1.7-2.5 2-2.5 3.7M12 17v.5',
  imprimir: 'M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z',
  copiar: 'M9 9h11v11H9zM5 15V4h11',
  ojo: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z',
  descargar: 'M12 4v11M7 10l5 5 5-5M5 20h14',
  ampliar: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
  reducir: 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5',
  motor: 'M8 8h8v8H8zM10 4v4M14 4v4M10 16v4M14 16v4M4 10h4M4 14h4M16 10h4M16 14h4M11 11h2v2h-2z',
  silbato: 'M9 9h12v4h-5.2A6 6 0 119 9zM9 13.5a1.5 1.5 0 100 3 1.5 1.5 0 000-3zM9 2.5v3M4.8 4l1.2 2.3M13.2 4L12 6.3',
  estrella: 'M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z',
};
const ico = (n, c = '') => `<svg class="ico ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n] || P.libro}"/></svg>`;

const COLORES = {
  rojo: '#c0392b', coral: '#d4663a', violeta: '#6d5bd0', azul: '#2f6fb5', verde: '#4a8a3a',
  ambar: '#c98a12', teal: '#198a7a', rosa: '#c2456e', gris: '#6e6a62',
};
const ICONOS_BLOQUE = ['rayo', 'corona', 'peon', 'brujula', 'libro', 'bandera', 'martillo', 'ojo', 'reloj'];
const col = c => COLORES[c] || COLORES.violeta;

// ---------------------------------------------------------------------
//  Utilidades
// ---------------------------------------------------------------------
const inl = s => F.pastillasEn(s.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>'));
// md(texto, { notas }) — las notas de clase admiten además viñetas con «*», líneas que acaban en «:»
// como subtítulos (en negrita) y enlaces web (https://…). Las líneas en blanco no cortan una lista.
const enlacesWeb = s => s.replace(/(https?:\/\/[^\s<]+[^\s<.,;:)])/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
function md(texto, { notas = false } = {}) {
  let html = '', lista = false;
  const vineta = notas ? /^\s*[-•*]\s+/ : /^\s*[-•]\s+/;
  const linea = t => notas ? enlacesWeb(inl(t)) : inl(t);
  for (const l of esc(texto || '').split('\n')) {
    if (!l.trim()) continue;
    const esTit = notas && /:\s*$/.test(l) && l.trim().length <= 90;
    if (vineta.test(l) && !esTit) {
      if (!lista) { html += '<ul>'; lista = true; }
      html += `<li>${linea(l.replace(vineta, ''))}</li>`;
    } else {
      if (lista) { html += '</ul>'; lista = false; }
      html += esTit ? `<p class="md-tit">${linea(l.replace(vineta, '').trim())}</p>` : `<p>${linea(l)}</p>`;
    }
  }
  return html + (lista ? '</ul>' : '');
}
const ordenar = (a, b) => (a.orden ?? 0) - (b.orden ?? 0) || String(a.nombre || a.titulo).localeCompare(b.nombre || b.titulo, 'es');
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const ir = h => { location.hash = h; };
function aviso(texto, accion) {
  document.querySelectorAll('.toast').forEach(x => x.remove());   // un aviso nuevo sustituye al anterior
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = texto;
  if (accion) {   // { texto, href }: un botón dentro del aviso
    const a = document.createElement('a');
    a.className = 'toast-accion'; a.href = accion.href || '#'; a.textContent = accion.texto;
    a.addEventListener('click', e => { if (accion.alPulsar) { e.preventDefault(); accion.alPulsar(); } t.remove(); });
    t.append(' ', a);
  }
  document.body.appendChild(t);
  const ms = accion ? 8000 : texto.length > 60 ? 6000 : 2200;
  setTimeout(() => t.classList.add('fuera'), ms);
  setTimeout(() => t.remove(), ms + 500);
}

// ---------------------------------------------------------------------
//  Consultas sobre los datos
// ---------------------------------------------------------------------
const bloques = () => D.lista('bloques').filter(b => !b.padre_id).sort(ordenar);
const bloquesActivos = () => bloques().filter(b => b.activo);
const bloques_ = () => bloques();   // para donde «bloques» es otra cosa
const temasDe = (id, soloActivos) => D.lista('bloques').filter(t => t.padre_id === id && (!soloActivos || t.activo)).sort(ordenar);
const conceptos = () => D.lista('conceptos');
// ¿Está la ficha en un bloque activo (y, si tiene tema, en un tema activo)?
function enBloqueActivo(c) {
  const b = c.bloque_id && D.obtener('bloques', c.bloque_id);
  if (!b || !b.activo) return false;
  return !b.padre_id || !!D.obtener('bloques', b.padre_id)?.activo;
}
// Fichas con las que trabajas: las de tus bloques activos y las que ya son tuyas
// (propias o trabajadas). Las de la biblioteca sin trabajar que quedaron en reserva no cuentan.
const fichasDeTrabajo = () => conceptos().filter(c => enBloqueActivo(c) || conceptoElegible(c));
// El orden de las fichas en toda la app, el de Conceptos: bloque, tema y la ficha en su tema
// (de lo más básico a lo más elaborado, como se estudia). Lo mismo en el Cuaderno, Ejercicios y Woodpecker.
const sitiosBloque = D.recordar(['bloques'], () => new Map());   // el sitio de cada bloque y tema, una sola vez
function claveFicha(c) {
  const sitios = sitiosBloque();
  let s = sitios.get(c.bloque_id);
  if (!s) {
    const raiz = bloqueRaiz(c.bloque_id), raices = bloques();
    const nb = raiz ? raices.findIndex(b => b.id === raiz.id) : -1;
    const nt = raiz ? temasDe(raiz.id).findIndex(t => t.id === c.bloque_id) : -1;
    sitios.set(c.bloque_id, s = [nb < 0 ? 999 : nb, nt < 0 ? -1 : nt]);
  }
  return [...s, c.orden ?? 0, c.titulo || ''];
}
function compararFichas(x, y) {
  const a = claveFicha(x), b = claveFicha(y);
  for (let k = 0; k < 3; k++) if (a[k] !== b[k]) return a[k] - b[k];
  return String(a[3]).localeCompare(b[3], 'es');
}
// Fichas de la biblioteca en tus temas activos que aún no has trabajado (sin ejemplo tuyo)
const porTrabajar = () => conceptos().filter(c => c.origen === 'mdp' && enBloqueActivo(c) && !ejemplosDe(c.id).length);
const ubicacion = c => { const t = c.bloque_id && D.obtener('bloques', c.bloque_id), b = bloqueRaiz(c.bloque_id); return [b?.nombre, t?.padre_id ? t.nombre : null].filter(Boolean).join(' · ') || 'Bandeja'; };

// ¿Se parecen dos nombres? Entiende variantes y erratas: «clavar», «clavado»
// o «clavda» → «Clavada». Devuelve 0 (igual) … 3 (parecido) o Infinity.
function distanciaEdicion(a, b, tope) {
  let fila = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const nueva = [i];
    let minimo = i;
    for (let j = 1; j <= b.length; j++) {
      nueva[j] = Math.min(fila[j] + 1, nueva[j - 1] + 1, fila[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      minimo = Math.min(minimo, nueva[j]);
    }
    if (minimo > tope) return tope + 1;   // ya no puede parecerse: se corta antes
    fila = nueva;
  }
  return fila[b.length];
}
function parecido(texto, nombre) {
  const a = norm(texto).replace(/\s+/g, ' ').trim(), b = norm(nombre).replace(/\s+/g, ' ').trim();
  if (a.length < 3 || !b) return Infinity;
  if (a === b) return 0;
  if (b.startsWith(a) || b.split(' ').some(w => w.startsWith(a)) || (a.length >= 5 && a.startsWith(b))) return 1;
  const tope = a.length <= 4 ? 1 : a.length <= 8 ? 2 : 3;
  if (Math.abs(a.length - b.length) <= tope && distanciaEdicion(a, b, tope) <= tope) return 2;
  let k = 0; while (k < a.length && k < b.length && a[k] === b[k]) k++;   // misma raíz
  return k >= 4 && k >= 0.7 * Math.min(a.length, b.length) ? 3 : Infinity;
}
const parecidoA = (texto, x) => Math.min(parecido(texto, x.titulo), ...(x.alias || []).map(al => parecido(texto, al)));
// Fichas de tu cuaderno y de la biblioteca (que aún no tienes) con un nombre parecido
function nombresParecidos(texto, excluir) {
  const fichas = conceptos().filter(c => c.id !== excluir).map(c => [parecidoA(texto, { titulo: c.titulo, alias: biblioItem(c.original?.id)?.alias }), c])
    .filter(([n]) => n < Infinity).sort((x, y) => x[0] - y[0] || x[1].titulo.localeCompare(y[1].titulo, 'es')).slice(0, 8);
  const biblio = BIBLIOTECA.filter(it => !fichaDeBiblio(it)).map(it => [parecidoA(texto, it), it])
    .filter(([n]) => n < Infinity).sort((x, y) => x[0] - y[0]).slice(0, 5);
  return { fichas, biblio };
}
function bloqueRaiz(id) {
  const b = id && D.obtener('bloques', id);
  return b ? (b.padre_id ? D.obtener('bloques', b.padre_id) : b) : null;
}
const conceptosDeBloque = id => {
  const ids = new Set([id, ...temasDe(id).map(t => t.id)]);
  return conceptos().filter(c => ids.has(c.bloque_id));
};
// Orden de los ejemplos de una ficha, por cómo empieza el título: Clásica, Patrón clásico,
// Mi apertura, Mi defensa (primero lo que haces tú, después «¡cuidado!», lo que te pueden
// hacer), Recreada y Moderna. Lo que no lleva etiqueta va al final. Dentro de cada grupo,
// en el orden en que los metiste. («Apertura ·» y «Defensa ·» son las de una copia compartida.)
const GRUPOS_EJ = [[/^cl[aá]sica\b/, 0], [/^patr[oó]n cl[aá]sico/, 1], [/^(mi )?apertura\b/, 2], [/^(mi )?defensa\b/, 3], [/^clase\b/, 3.8], [/^recread/, 4], [/^moderna\b/, 5]];
function grupoEjemplo(e) {
  const t = String(e.titulo || '').trim().toLowerCase();
  const g = GRUPOS_EJ.find(([re]) => re.test(t));
  if (!g) return 6;
  return g[1] + ((g[1] === 2 || g[1] === 3) && /cuidado/.test(t) ? 0.5 : 0);
}
// Un ejercicio se muestra siempre en su pregunta (la posición en la que te toca, con la última
// jugada del rival marcada); lo que aún no tiene pregunta, desde el principio.
const plyDeVista = (e, ej) => (e?.es_ejercicio && ej?.jugadas.length ? Math.max(0, Math.min(e.ply_pregunta || 0, ej.jugadas.length - 1)) : 0);
// (con miles de ejercicios: repartidos por ficha una sola vez, no una vez por cada ficha)
const porCampo = (tabla, campo, orden) => {
  const idx = D.recordar([tabla], () => { const m = new Map(); for (const f of D.lista(tabla)) { const k = f[campo]; if (!m.has(k)) m.set(k, []); m.get(k).push(f); } for (const l of m.values()) l.sort(orden); return m; });
  return id => (idx().get(id) || []).slice();
};
const ejemplosDe = porCampo('ejemplos', 'concepto_id', (a, b) => grupoEjemplo(a) - grupoEjemplo(b) || ordenar(a, b));
// (regalo) Lo que trae la app «de serie» (de_serie) no es trabajo tuyo: un ejemplo de serie pasa a tuyo al ponerle el tick
const deSerie = e => e.de_serie && !e.revisada_en;
const trabajada = c => ejemplosDe(c.id).some(e => !deSerie(e));
// La etiqueta de estado de una ficha: Trabajada (con ejemplo tuyo), Ejemplos de serie, o la de sin ejemplos
const estadoFicha = (c, sinEjemplos) => trabajada(c) ? `<span class="estado hecho">${ico('check', 'peq')} Trabajada</span>`
  : ejemplosDe(c.id).length ? '<span class="estado serie" title="Ejemplos que trae la app: bórralos, cámbialos, añade los tuyos o ponles el tick si te valen">Ejemplos de serie</span>'
  : `<span class="estado">${sinEjemplos}</span>`;
// Un puzzle puede tener varios motivos: su ficha principal y, además, «También en» otras fichas.
// Es el mismo ejercicio (una sola tarjeta en el repaso): sale en cada ficha, al final.
const enFicha = (x, id) => !!x && (x.concepto_id === id || (x.otras_fichas || []).includes(id));
const ejemplosTambien = id => D.lista('ejemplos').filter(e => !e.borrado_en && e.concepto_id !== id && (e.otras_fichas || []).includes(id)).sort(ordenar);
// Momentos de tus partidas (o de partidas modelo) convertidos en ejercicio
const momentosEjercicio = () => D.lista('momentos').filter(m => !m.borrado_en && m.es_ejercicio && (() => { const p = D.obtener('partidas', m.partida_id); return p && !p.borrado_en && leerRO(m.pgn)?.jugadas.length; })());
function relacionados(id) {
  return D.lista('enlaces_conceptos')
    .filter(e => e.concepto_a === id || e.concepto_b === id)
    .map(e => D.obtener('conceptos', e.concepto_a === id ? e.concepto_b : e.concepto_a))
    .filter(Boolean);
}

// ---------------------------------------------------------------------
//  Ajustes (tema, tablero, notación…)
// ---------------------------------------------------------------------
const AJ_DEF = { tema: 'auto', tablero: 'madera', notacion: 'letras', lichess: '', subida: true, primerosPasos: true, casillas: false, sonido: true, vibrar: true, alCalcular: 'normal', nombres: 'ocultos', soloTick: false, nivelEj: 'alto' };
const letraCom = () => localStorage.getItem('mdp-letra') || 'normal';   // letra de lectura y de los comentarios: de cada dispositivo
let usuario = null;
const ajustes = () => Object.assign({}, AJ_DEF, (usuario && D.obtener('ajustes', usuario.id)?.datos) || {});
async function guardarAjustes(cambios) {
  const fila = (usuario && D.obtener('ajustes', usuario.id)) || { user_id: usuario.id, datos: {} };
  fila.datos = Object.assign({}, fila.datos, cambios);
  await D.guardar('ajustes', fila);
  aplicarAjustes();
}
function aplicarAjustes() {
  const a = ajustes();
  document.documentElement.dataset.tema = a.tema;
  document.documentElement.dataset.tablero = a.tablero;
  document.documentElement.dataset.letra = letraCom();
  usarNotacion(a.notacion);
  ponerEfectos({ casillas: !!a.casillas, sonido: a.sonido !== false, vibrar: a.vibrar !== false });
  D.ponerSubidaAutomatica(a.subida);
  localStorage.setItem('mdp-aspecto', JSON.stringify({ tema: a.tema, tablero: a.tablero }));
  const oscuro = a.tema === 'oscuro' || (a.tema === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', oscuro ? '#161512' : '#f4f0e8');
}

// ---------------------------------------------------------------------
//  Estructura: cabecera, contenido y barra inferior
// ---------------------------------------------------------------------
let limpiezas = [];
let editando = false;
const limpiar = () => { limpiezas.forEach(f => { try { f(); } catch (e) {} }); limpiezas = []; };

function marco() {
  app.innerHTML = `
    <header class="cab">
      <a href="#/inicio" class="marca" aria-label="Inicio">
        <span class="mono">M<i>d</i>P</span>
        <span class="marca-txt"><b>Memorias de Peón</b><small class="lema-cab">Todo peón propio es un obstáculo</small><small class="autor">Casilla a casilla · by Manuel Esteve</small></span>
      </a>
      <button class="btn-ico" id="lupa" aria-label="Buscar">${ico('buscar')}</button>
      <button class="sync" id="sync"></button>
      <div class="cab-fina"><button class="btn-ico" id="fina-atras" aria-label="Volver">${ico('atras')}</button><b id="fina-tit"></b></div>
      <a href="#/ajustes" class="btn-ico" aria-label="Ajustes">${ico('ajustes')}</a>
    </header>
    <main id="vista"></main>
    <nav class="barra">
      ${[['inicio', 'Inicio'], ['cuaderno', 'Cuaderno'], ['repertorio', 'Repertorio'], ['partidas', 'Partidas'], ['entrenar', 'Entrenar'], ['clases', 'Clases']]
        .map(([r, t]) => `<a href="#/${r}" data-r="${r}" style="--c:var(--s-${{ conceptos: 'co', repertorio: 're', partidas: 'pa', entrenar: 'en', clases: 'cl' }[r] || 'in'})">${ico(r)}<span>${t}</span></a>`).join('')}
    </nav>`;
  document.getElementById('lupa').addEventListener('click', abrirBuscador);
  app.querySelector('.barra').addEventListener('click', e => { if (e.target.closest('a')) desdeBarra = true; });
  // Al bajar, la cabecera se encoge a una barra fina con «volver» y el título de la pantalla
  const cab = app.querySelector('.cab');
  let volverA = null;
  const girado = matchMedia('(orientation: landscape) and (max-height: 480px)');   // con el móvil girado, la cabecera no se queda fija
  const compactar = () => {
    // (6.42.1) Ni con el tablero al lado: la cabecera y el título se quedan, y solo se mueve la columna
    if (girado.matches || document.querySelector('#vista .con-columna')) return cab.classList.remove('compacta');
    // con margen entre encoger y crecer, para que no parpadee al cambiar de altura
    const si = cab.classList.contains('compacta') ? window.scrollY > 30 : window.scrollY > 120;
    if (si) {
      const vista = document.getElementById('vista'); if (!vista) return;
      volverA = vista.querySelector('.cab-vista a.volver, .cab-vista .btn-ico[href], .cab-vista button.btn-ico, .rep-cab #rep-salir');
      const h = vista.querySelector('.cab-vista h1, h1.ficha-tit, .rep-final h2, h1, h2');
      document.getElementById('fina-tit').textContent = (h?.textContent || '').trim();
      document.getElementById('fina-atras').hidden = !volverA;
    }
    cab.classList.toggle('compacta', si);
  };
  window.addEventListener('scroll', compactar, { passive: true });
  window.addEventListener('hashchange', () => setTimeout(compactar, 50));
  document.getElementById('fina-atras').addEventListener('click', () => volverA?.click());
  document.getElementById('sync').addEventListener('click', e => {
    if (REGALO) return ir('#/ajustes?ir=copia');
    if (D.estadoSync.error && /Entra/.test(D.estadoSync.error)) return ir('#/entrar');
    menuSync(e.currentTarget);
  });
  pintarSync();
}

// El botón de arriba: estado, «Sincronizar ahora» y el «Modo sin conexión» (para el monte)
function menuSync(boton) {
  document.getElementById('menu-sync')?.remove();
  const n = D.pendientes(), r = D.red;
  const estado = r.manual ? 'Modo sin conexión: no intento conectarme. Todo se guarda en este dispositivo.'
    : !navigator.onLine ? 'Sin conexión. Todo se guarda en este dispositivo.'
    : D.coberturaDebil() ? `Cobertura débil: vuelvo a probar ${new Date(r.debilHasta).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}. Mientras, todo se guarda aquí.`
    : D.estadoSync.ultima ? `Última sincronización: ${haceCuanto(D.estadoSync.ultima)}.` : 'Aún sin sincronizar.';
  const m = document.createElement('div');
  m.id = 'menu-sync'; m.className = 'menu-sync'; m.setAttribute('role', 'dialog');
  m.innerHTML = `<p>${esc(estado)}${n ? ` <b>${n} ${n === 1 ? 'cambio' : 'cambios'} por subir.</b>` : ''}</p>
    ${r.manual ? '' : '<button type="button" class="btn primario peq" id="ms-ya">Sincronizar ahora</button>'}
    <label class="check"><input type="checkbox" id="ms-manual"${r.manual ? ' checked' : ''}><span><b>Modo sin conexión</b><small>Para el monte o con mala señal: la app no intenta conectarse hasta que lo quites.</small></span></label>`;
  document.body.append(m);
  const rc = boton.getBoundingClientRect();
  m.style.top = `${rc.bottom + 8}px`; m.style.right = `${Math.max(8, innerWidth - rc.right)}px`;
  const cerrar = ev => { if (!m.contains(ev.target) && ev.target !== boton) { m.remove(); document.removeEventListener('click', cerrar, true); } };
  setTimeout(() => document.addEventListener('click', cerrar, true));
  m.querySelector('#ms-ya')?.addEventListener('click', async () => {
    m.remove();
    if (!navigator.onLine) return aviso('Sin conexión: los cambios están guardados en el dispositivo');
    const ok = await D.sincronizar({ forzar: true });
    aviso(ok ? 'Todo guardado en la nube' : D.coberturaDebil() ? 'Cobertura débil: lo intento de nuevo en 10 minutos' : (D.estadoSync.error || 'No se pudo sincronizar'));
  });
  m.querySelector('#ms-manual').addEventListener('change', async ev => {
    D.ponerModoSinConexion(ev.target.checked);
    m.remove();
    if (ev.target.checked) aviso('Modo sin conexión: todo se guarda en este dispositivo');
    else { aviso('Conectando…'); const ok = await D.sincronizar({ forzar: true }); aviso(ok ? 'Conectado: todo guardado en la nube' : 'Aún no hay buena señal: lo intento en 10 minutos'); }
  });
}

function pintarSync() {
  const b = document.getElementById('sync');
  if (!b) return;
  if (REGALO) {   // sin nube: el botón es el de la copia (en ámbar a partir de 7 días)
    const dd = RG.diasSinCopia(), tarde = dd === null || dd >= 7;
    b.className = 'sync ' + (tarde ? 'pend' : 'ok');
    b.innerHTML = `${ico(tarde ? 'descargar' : 'check')}<span>${dd === null ? (innerWidth < 440 ? 'Copia' : 'Haz tu copia') : dd === 0 ? 'Copia hoy' : `Copia · ${dd} d`}</span>`;
    b.title = dd === null ? 'Aún no has hecho ninguna copia' : `Última copia: hace ${dd} ${dd === 1 ? 'día' : 'días'}`;
    return;
  }
  const n = D.pendientes();
  let txt, cls;
  if (D.estadoSync.probando) { txt = 'Probando señal…'; cls = 'curso'; }
  else if (D.estadoSync.enCurso) { txt = 'Guardando…'; cls = 'curso'; }
  else if (D.red.manual) { txt = n ? `Sin conexión · ${n}` : 'Sin conexión'; cls = 'off manual'; }
  else if (!navigator.onLine) { txt = n ? `Sin conexión · ${n}` : 'Sin conexión'; cls = 'off'; }
  else if (D.coberturaDebil()) { txt = n ? `Cobertura débil · ${n}` : 'Cobertura débil'; cls = 'off debil'; }
  else if (D.estadoSync.error) { txt = /Entra/.test(D.estadoSync.error) ? 'Entrar' : 'Reintentar'; cls = 'error'; }
  else if (n) { txt = `<em class="solo-ancho">Subir </em>${n}`; cls = 'pend'; }
  else { txt = 'Al día'; cls = 'ok'; }
  b.className = 'sync ' + cls;
  b.innerHTML = `${ico(cls === 'pend' ? 'subir' : cls === 'ok' ? 'check' : 'nube')}<span>${txt}</span>`;
  b.title = n ? `${n} cambios guardados en el dispositivo, sin subir aún` : 'Todo está en la nube';
}

// ---------------------------------------------------------------------
//  Rutas
// ---------------------------------------------------------------------
const RUTAS = {
  inicio: vInicio, entrenador: EN.vEntrenador, conceptos: vConceptos, bloque: vBloque, concepto: vConcepto, editar: vEditarConcepto,
  ejemplo: vEjemplo, catalogo: vCatalogo, entrenar: vEntrenar, ajustes: vAjustes,
  repertorio: vRepertorio, 'sin-red': SR.vSinRed, 'medio-sin-red': MJ.vMedio, juegos: vJuegos, 'final-sin-red': FI.vFinales, juego: () => ir('#/progreso?tab=juego'), apertura: vApertura, 'editar-apertura': vEditarApertura, linea: vLinea, 'editar-linea': vEditarLinea, 'imprimir-repertorio': vImprimirRepertorio, 'importar-repertorio': vImportarRepertorio, 'importar-lineas': vImportarLineas,
  partidas: vPartidas, modelos: vModelos, 'editar-modelo': vEditarModelo, 'importar-partidas': vImportarPartidas, partida: vPartida, 'editar-partida': vEditarPartida, 'comentar-partida': vComentarPartida, momento: vMomento, 'resumen-partidas': vResumenPartidas, 'motor-partidas': vPartidasMotor, jugar: J.vJugar, analisis: AN.vAnalisis, adivina: AD.vAdivina, 'importar-clase': vImportarClase,
  clases: vClases, clase: vClase, apuntes: vApuntes, tramo: vTramo, 'imprimir-apuntes': vImprimirApuntes, notas: vNotas, glosario: vGlosario, rutina: vRutina, guia: vGuia, imprimir: vImprimir,
  biblioteca: vBiblioteca, cuaderno: vCuaderno, 'cuaderno-lista': vCuadernoLista, ej: vEjercicio, ejm: vEjercicioMomento, libros: vLibros, libro: vLibro, 'editar-libro': vEditarLibro, capitulo: vCapitulo, 'editar-indice': vEditarIndice,
  repaso: vRepaso, revisar: vRevisar, desafio: vDesafio, 'tablero-libre': vTableroLibre, 'desafio-ronda': vDesafioRonda, calculo: vCalculo, resultado: vResultado, 'revisar-ej': vRevisarEj, woodpecker: vWoodpecker, progreso: vProgreso, datos: IV.vDatos, informe: IV.vInforme, tecnicas: vTecnicas, tecnica: vTecnica, preguntas: vPreguntas, pregunta: vPregunta,
};

// ---------------------------------------------------------------------
//  SALIR SIN GUARDAR: cada editor se protege con protegerSalida(). Al salir
//  por cualquier camino (←, pestañas, lupa, Ajustes, «atrás» del navegador o
//  cerrando la ventana) con cambios sin guardar, la app pregunta antes.
//  Guardar o borrar ponen editando = false, así que no preguntan.
// ---------------------------------------------------------------------
let hayCambios = null, textoSalida = null, hashActual = location.hash;
const estadoCampos = v => [...v.querySelectorAll('input, textarea, select')]
  .filter(x => x.type !== 'search' && x.type !== 'file' && !x.closest('.editor'))
  .map(x => (x.type === 'checkbox' || x.type === 'radio' ? x.checked : x.value)).join('\u0001');
// Se llama al final de montar el editor; «extra» añade cambios que no son campos (el tablero)
// texto: lo que se pregunta al salir sin guardar (si la pantalla necesita decir algo más concreto)
function protegerSalida(v, extra = () => false, texto = null) {
  const inicial = estadoCampos(v);
  hayCambios = () => extra() || estadoCampos(v) !== inicial;
  textoSalida = texto;
}
const preguntaSalida = () => (textoSalida && textoSalida()) || 'Tienes cambios sin guardar. ¿Salir sin guardar?';
const conCambios = () => editando && !!hayCambios && hayCambios();

// ---------------------------------------------------------------------
//  VOLVER ADONDE ESTABAS
//  La app recuerda el camino de pantallas de esta sesión. La flecha de volver de cada pantalla
//  lleva a la anterior y dice cuál es («‹ Ejercicios», «‹ Mi cuaderno»…); al volver, la pantalla
//  queda como estaba (a la misma altura, con su búsqueda y su filtro) y lo que vienes de ver se
//  ilumina un momento. Las pestañas de abajo empiezan un camino nuevo. Sin camino (un enlace
//  directo), la flecha va a su sitio de siempre.
// ---------------------------------------------------------------------
const SECCIONES = ['inicio', 'cuaderno', 'repertorio', 'partidas', 'entrenar', 'clases'];
let camino = (() => { try { return JSON.parse(sessionStorage.getItem('mdp-camino')) || []; } catch { return []; } })();
let deVuelta = null, desdeBarra = false;
const guardarCamino = () => { try { sessionStorage.setItem('mdp-camino', JSON.stringify(camino.slice(-40))); } catch { /* sin almacenamiento: solo en memoria */ } };
// Nombre corto de una pantalla, para el botón de volver
function nombrePantalla(hash, vista = null) {
  const [ruta] = (hash.slice(2) || 'inicio').split('?');
  const [n, id] = ruta.split('/');
  const fijo = { inicio: 'Inicio', conceptos: 'Conceptos', repertorio: 'Repertorio', partidas: 'Partidas', entrenar: 'Entrenar', clases: 'Clases', cuaderno: 'Cuaderno',
    biblioteca: 'Biblioteca', modelos: 'Partidas modelo', catalogo: 'Bloques', glosario: 'Glosario', notas: 'Notas', rutina: 'Rutina', guia: 'Guía', libros: 'Libros', preguntas: 'Preguntas', apuntes: 'Apuntes de clase',
    ej: 'Ejercicio', ejm: 'Ejercicio', tramo: 'Tramo', partida: 'Partida', momento: 'Momento', clase: 'Clase', apertura: 'Apertura', linea: 'Línea', repaso: 'Repaso', progreso: 'Mi progreso', entrenador: 'Entrenador', juego: 'Juego', juegos: 'Juegos', datos: 'Tabla de datos', informe: 'Informe', woodpecker: 'Woodpecker', desafio: 'Desafío', calculo: 'Cálculo de variantes', 'desafio-ronda': 'Ronda', resultado: 'Resultado', 'revisar-ej': 'Revisar ejercicios', jugar: 'Stockfish', 'motor-partidas': 'Stockfish', analisis: 'Análisis', adivina: 'Adivina la jugada', 'importar-clase': 'Importar clase' }[n];
  if (n === 'cuaderno-lista') return LISTAS_CU[id] || 'Cuaderno';
  if (n === 'concepto') return D.obtener('conceptos', id)?.titulo || 'Ficha';
  if (n === 'bloque') return id === 'bandeja' ? 'Bandeja' : D.obtener('bloques', id)?.nombre || 'Conceptos';
  if (fijo) return fijo;
  const h = vista?.querySelector('.cab-vista h1, h1.ficha-tit, h1');
  return (h?.textContent || '').trim() || 'Volver';
}
// Pantallas «de paso» (practicar, editar, importar): no cuentan en el camino de volver
const DE_PASO = ['importar-repertorio', 'repaso', 'ejemplo', 'editar', 'editar-apertura', 'editar-linea', 'editar-partida', 'editar-modelo', 'comentar-partida', 'editar-libro', 'editar-indice', 'importar-partidas', 'importar-lineas', 'momento', 'jugar', 'analisis', 'adivina', 'importar-clase', 'sin-red', 'final-sin-red'];
const rutaDe = h => (h.slice(2) || 'inicio').split(/[/?]/)[0];
// Adónde ir al terminar en una pantalla de paso: la anterior del camino o, si no hay, la de siempre
const volverTras = defecto => camino[camino.length - 2]?.hash || defecto;
function anotarCamino(h) {
  const actual = camino[camino.length - 1], previa = camino[camino.length - 2];
  if (actual) {
    actual.scroll = window.scrollY;
    // lo que tenías desplegado (el Cuaderno): al volver por el camino lo encuentras igual
    const ab = [...(document.getElementById('vista')?.querySelectorAll('details[data-k][open]') || [])].map(d => d.dataset.k);
    if (ab.length) actual.abiertos = ab; else delete actual.abiertos;
  }
  const n = rutaDe(h);
  deVuelta = null;
  if (desdeBarra && SECCIONES.includes(n)) camino = [{ hash: h }];          // pestaña de abajo: camino nuevo
  else if (actual && actual.hash.split('?')[0] === h.split('?')[0]) actual.hash = h;   // la misma pantalla (repintada, o con otro filtro)
  else if (previa && previa.hash.split('?')[0] === h.split('?')[0]) {   // vuelves a la anterior (aunque traiga otro detalle: ?ej=…, un filtro)
    const dejada = camino.pop(); previa.hash = h; deVuelta = { scroll: previa.scroll || 0, desde: dejada.hash, abiertos: previa.abiertos || [] };
  }
  else if (actual && DE_PASO.includes(rutaDe(actual.hash))) camino[camino.length - 1] = { hash: h };   // la de paso no se queda en el camino
  else camino.push({ hash: h });
  desdeBarra = false;
  guardarCamino();
}
// Cuando una pantalla cambia su dirección sin salir (la búsqueda de una lista), el camino la recuerda así
function cambiarDireccion(h) {
  history.replaceState(null, '', h);
  hashActual = h;
  const actual = camino[camino.length - 1];
  if (actual) { actual.hash = h; guardarCamino(); }
}
// La flecha de volver de la pantalla: a la anterior del camino, con su nombre
// Editar un ejercicio a mitad de una sesión (repaso, Woodpecker, cálculo…): la sesión queda en pausa y,
// al guardar o salir del editor, sigue donde estaba. repasoVivo: lo que la sesión abierta deja hacer.
let repasoPausado = null, repasoVivo = null;
const enPausa = () => (repasoPausado && ['ejemplo', 'momento', 'editar-linea', 'sin-red'].includes(rutaDe(location.hash)) ? repasoPausado.hash : null);
function ponerVolver(vista) {
  const previa = camino[camino.length - 2];
  let a = vista.querySelector('.cab-vista > a.btn-ico:first-child');
  if (!a && previa && !DE_PASO.includes(rutaDe(location.hash || '#/inicio'))) {   // la pantalla no tiene «volver», pero vienes de otra
    a = document.createElement('a');
    let cab = vista.querySelector(':scope > .cab-vista, :scope > .inicio > .cab-vista');
    if (!cab) { cab = document.createElement('div'); cab.className = 'cab-vista'; vista.prepend(cab); }
    cab.prepend(a);
  }
  if (!a || /Cancelar/i.test(a.getAttribute('aria-label') || '') || (a.getAttribute('href') || '').startsWith('javascript')) return;
  const destino = enPausa() || (previa ? previa.hash : a.getAttribute('href'));
  a.setAttribute('href', destino);
  a.className = 'volver';
  a.setAttribute('aria-label', 'Volver');
  a.innerHTML = `${ico('atras', 'peq')}<span>${esc(nombrePantalla(destino))}</span>`;
}
// Al volver: lo que vienes de ver, iluminado un momento
function destellar(vista, desde) {
  const [ruta] = desde.slice(2).split('?');
  const el = vista.querySelector(`a[href="${CSS.escape(desde)}"], a[href^="#/${CSS.escape(ruta)}?"], a[href="#/${CSS.escape(ruta)}"]`);
  const fila = el?.closest('.cl-fila, .fila-c, .tarjeta, li') || el;
  if (!fila) return;
  fila.classList.remove('destello'); void fila.offsetWidth; fila.classList.add('destello');
}

let enBienvenida = false;   // (regalo) mientras se ve la bienvenida, nada se pinta encima
function pintar(conservarScroll) {
  if (!usuario || enBienvenida) return;
  anotarCamino(location.hash || '#/inicio');
  const scroll = window.scrollY;
  limpiar();
  editando = false;
  hayCambios = null; textoSalida = null;
  hashActual = location.hash;
  const [ruta, q] = (location.hash.slice(2) || 'inicio').split('?');
  const [nombre, id] = ruta.split('/');
  if (!['repaso', 'ejemplo', 'momento', 'editar-linea', 'sin-red'].includes(nombre)) repasoPausado = null;
  if (nombre === 'entrar') return REGALO ? ir('#/inicio') : vEntrar(true);
  if (!document.getElementById('vista')) marco();
  preguntarLectura();
  // Contenedor nuevo en cada pantalla: así no se acumulan eventos.
  const viejo = document.getElementById('vista');
  const vista = viejo.cloneNode(false);
  viejo.replaceWith(vista);
  document.querySelectorAll('.barra a').forEach(a => {
    const r = a.dataset.r;
    a.classList.toggle('on', r === nombre || (r === 'cuaderno' && ['cuaderno-lista', 'conceptos', 'bloque', 'concepto', 'ej', 'ejm', 'editar', 'ejemplo', 'catalogo', 'imprimir', 'biblioteca', 'apuntes', 'tramo'].includes(nombre))
      || (r === 'repertorio' && ['apertura', 'editar-apertura', 'linea', 'editar-linea', 'imprimir-repertorio', 'importar-lineas', 'importar-repertorio', 'sin-red'].includes(nombre)) || (r === 'partidas' && ['modelos', 'editar-modelo', 'importar-partidas', 'partida', 'editar-partida', 'comentar-partida', 'momento', 'resumen-partidas', 'motor-partidas'].includes(nombre)) || (r === 'clases' && ['clase', 'preguntas', 'pregunta', 'imprimir-apuntes'].includes(nombre)) || (r === 'entrenar' && ['repaso', 'progreso', 'juego', 'tecnicas', 'tecnica', 'woodpecker', 'revisar', 'desafio', 'desafio-ronda', 'tablero-libre', 'final-sin-red', 'revisar-ej', 'jugar'].includes(nombre)) || (r === 'inicio' && ['notas', 'glosario', 'rutina', 'guia', 'libros', 'libro', 'editar-libro', 'capitulo', 'editar-indice'].includes(nombre)));
  });
  // El color de la sección en la que estás: rayita bajo el título (y el icono de la barra)
  // (las pantallas de Conceptos cuelgan del Cuaderno en la barra, pero su color es el de Conceptos)
  const sec = ['conceptos', 'bloque', 'concepto', 'ej', 'ejm', 'editar', 'ejemplo', 'catalogo', 'biblioteca'].includes(nombre) ? 'co' : nombre === 'tramo' ? 're'
    : { repertorio: 're', partidas: 'pa', entrenar: 'en', clases: 'cl' }[document.querySelector('.barra a.on')?.dataset.r];
  if (sec) { vista.classList.add('con-sec'); vista.style.setProperty('--sec', `var(--s-${sec})`); }
  vigilarPgn(vista);
  (RUTAS[nombre] || vInicio)(vista, id, new URLSearchParams(q || ''));
  ponerVolver(vista);
  ponerAyuda(vista, nombre);
  const vuelta = deVuelta;
  if (vuelta?.abiertos?.length) for (const k of vuelta.abiertos) { const d = vista.querySelector(`details[data-k="${CSS.escape(k)}"]`); if (d) { vista.llenar?.(d); d.open = true; } }
  window.scrollTo(0, conservarScroll === true ? scroll : vuelta ? vuelta.scroll : 0);
  if (vuelta) destellar(vista, vuelta.desde);
  pintarSync();
}

// ---------------------------------------------------------------------
//  ENTRAR
// ---------------------------------------------------------------------
function vEntrar(reentrar = false) {
  limpiar();
  const guardado = JSON.parse(localStorage.getItem('mdp-usuario') || 'null');
  app.innerHTML = `
    <div class="entrar">
      <div class="logo-grande"><span class="mono">M<i>d</i>P</span></div>
      <h1 class="titulo-app">Memorias de Peón</h1>
      <p class="lema">Todo peón propio es un obstáculo</p>
      <p class="autor-entrar">Casilla a casilla · by Manuel Esteve</p>
      <form id="f-entrar" class="tarjeta">
        <label>Correo<input type="email" name="email" autocomplete="username" required value="${esc(guardado?.email || '')}"></label>
        <label>Contraseña<input type="password" name="clave" autocomplete="current-password" required></label>
        <p class="error" hidden></p>
        <button class="btn primario" type="submit">Entrar</button>
        ${reentrar && usuario ? '<a href="#/inicio" class="btn">Seguir sin conexión</a>' : ''}
        <button type="button" class="btn-txt" id="olvide">¿Has olvidado la contraseña?</button>
        <p class="nota" id="olvide-txt" hidden></p>
      </form>
      <p class="firma">by Manuel Esteve</p>
    </div>`;
  // ¿Has olvidado la contraseña? Te llega un correo con un enlace; al abrirlo, eliges otra
  document.getElementById('olvide').addEventListener('click', async e => {
    const f = document.getElementById('f-entrar'), email = f.email.value.trim(), txt = document.getElementById('olvide-txt');
    txt.hidden = false;
    if (!/\S+@\S+\.\S+/.test(email)) { txt.textContent = 'Escribe arriba tu correo y vuelve a pulsar.'; return; }
    if (!navigator.onLine) { txt.textContent = 'Necesitas conexión.'; return; }
    e.currentTarget.disabled = true; txt.textContent = 'Enviando…';
    const { error } = await D.sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
    e.currentTarget.disabled = false;
    txt.textContent = error ? textoErrorClave(error)
      : `Te hemos enviado un correo a ${email}. Ábrelo en este dispositivo y pulsa el enlace: la app te pedirá la contraseña nueva. Si no llega en unos minutos, mira en «Spam».`;
  });
  document.getElementById('f-entrar').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target, err = f.querySelector('.error'), btn = f.querySelector('button[type="submit"]');
    if (!navigator.onLine) { err.textContent = 'Para entrar la primera vez necesitas conexión.'; err.hidden = false; return; }
    btn.disabled = true; btn.textContent = 'Entrando…'; err.hidden = true;
    const { data, error } = await D.sb.auth.signInWithPassword({ email: f.email.value.trim(), password: f.clave.value });
    if (error) {
      err.textContent = /Invalid login/i.test(error.message) ? 'Correo o contraseña incorrectos.' : error.message;
      err.hidden = false; btn.disabled = false; btn.textContent = 'Entrar';
      return;
    }
    const u = { id: data.user.id, email: data.user.email };
    if (guardado && guardado.id !== u.id) await D.borrarTodoLocal();
    localStorage.setItem('mdp-usuario', JSON.stringify(u));
    await iniciarSesion(u);
    location.hash = '#/inicio';
  });
}

// Los mensajes de Supabase sobre contraseñas, en claro
function textoErrorClave(error) {
  const m = error?.message || String(error);
  if (/not authorized/i.test(m)) return 'Supabase no deja enviar el correo a esa dirección. En el panel de Supabase, añade ese correo al equipo (Organización › Team) o configura un servidor de correo propio.';
  if (/rate limit|too many|seconds/i.test(m)) return 'Has pedido demasiados correos seguidos. Espera un rato (Supabase solo deja unos pocos por hora) y vuelve a probar.';
  if (/should be different|same password/i.test(m)) return 'La contraseña nueva tiene que ser distinta de la de ahora.';
  if (/at least|weak|short/i.test(m)) return 'Esa contraseña es demasiado corta o sencilla.';
  return m;
}
// El enlace del correo vuelve a la app con #access_token=…&type=recovery (o con un error, si caducó)
async function recuperarDesdeEnlace() {
  const h = new URLSearchParams(location.hash.slice(1));
  if (!h.get('access_token') && !h.get('error_description')) return null;
  history.replaceState(null, '', location.pathname + location.search);
  if (h.get('error_description')) return { error: /expired|invalid/i.test(h.get('error_description')) ? 'El enlace ha caducado o ya se usó. Pide otro con «¿Has olvidado la contraseña?».' : h.get('error_description') };
  if (h.get('type') !== 'recovery') return null;
  const { data, error } = await D.sb.auth.setSession({ access_token: h.get('access_token'), refresh_token: h.get('refresh_token') || '' });
  return error ? { error: error.message } : { user: data.user };
}
function vNuevaClave(user) {
  limpiar();
  app.innerHTML = `
    <div class="entrar">
      <div class="logo-grande"><span class="mono">M<i>d</i>P</span></div>
      <h1 class="titulo-app">Memorias de Peón</h1>
      <form id="f-clave" class="tarjeta">
        <p><b>Elige tu contraseña nueva</b><br><small>${esc(user.email)}</small></p>
        <input type="email" name="email" autocomplete="username" value="${esc(user.email)}" hidden>
        <label>Contraseña nueva<input type="password" name="c1" autocomplete="new-password" minlength="6" required></label>
        <label>Repítela<input type="password" name="c2" autocomplete="new-password" minlength="6" required></label>
        <p class="error" hidden></p>
        <button class="btn primario" type="submit">Guardar y entrar</button>
      </form>
    </div>`;
  document.getElementById('f-clave').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target, err = f.querySelector('.error'), btn = f.querySelector('button');
    const mal = f.c1.value.length < 6 ? 'Al menos 6 caracteres.' : f.c1.value !== f.c2.value ? 'Las dos no coinciden.' : '';
    err.textContent = mal; err.hidden = !mal; if (mal) return;
    btn.disabled = true; btn.textContent = 'Guardando…';
    const { error } = await D.sb.auth.updateUser({ password: f.c1.value });
    if (error) { err.textContent = textoErrorClave(error); err.hidden = false; btn.disabled = false; btn.textContent = 'Guardar y entrar'; return; }
    const u = { id: user.id, email: user.email }, guardado = JSON.parse(localStorage.getItem('mdp-usuario') || 'null');
    if (guardado && guardado.id !== u.id) await D.borrarTodoLocal();
    localStorage.setItem('mdp-usuario', JSON.stringify(u));
    await iniciarSesion(u);
    location.hash = '#/inicio';
    aviso('Contraseña cambiada. ¡Dentro!');
  });
}
// Con la app ya abierta y sin que se note, va leyendo tus líneas y tus partidas de una en una: así la
// primera entrada en Cuaderno o en Partidas es tan rápida como las siguientes. Mientras entrenas, espera.
function irLeyendo() {
  const cola = [...aperturas().flatMap(a => (a.lineas || []).map(l => () => leerRO(l.pgn))), ...partidas().map(p => () => revisionDe(p, true))];
  const paso = () => {
    if (/^#\/(repaso|jugar|sin-red|medio-sin-red|final-sin-red|analisis|adivina)/.test(location.hash) || document.hidden) return setTimeout(paso, 5000);
    const f = cola.shift(); if (!f) return;
    try { f(); } catch { /* una partida mal escrita no frena a las demás */ }
    setTimeout(paso, 25);
  };
  paso();
}
async function iniciarSesion(u) {
  usuario = u;
  D.ponerUsuario(u.id);
  aplicarAjustes();
  marco();
  pintar();
  setTimeout(irLeyendo, 1500);
  moverAnalisis().catch(e => console.error(e));
  if (REGALO) await repasoConTodo().catch(e => console.error(e));
  if (!navigator.onLine) return ejerciciosDirectos().then(nombresCelada).then(nombresForzadas).catch(e => console.error(e));
  try {
    if (!D.lista('bloques').length) {
      await D.sembrarCatalogo();
    }
  } catch (e) { console.error(e); }
  if (await D.sincronizar()) await repasoConTodo().catch(e => console.error(e));   // con lo de tus otros dispositivos ya aquí
  await moverAnalisis().catch(e => console.error(e));   // por si el análisis llegó de otro dispositivo con la 5.21
  await ejerciciosDirectos().then(nombresCelada).then(nombresForzadas).catch(e => console.error(e));
  await activarTodosLosBloques().catch(e => console.error(e));
  await ordenarTacticaUnaVez().catch(e => console.error(e));
  const n = await sembrarBiblioteca();
  if (n) { aviso(`${n} fichas sugeridas de la biblioteca en tus temas activos`); pintar(true); }
  traerAlAbrir().catch(() => {});
  completarTitulos().catch(e => console.error(e));
  setTimeout(() => completarVentajas().catch(e => console.warn('Ventajas', e)), 5000);   // sin prisa: que la app arranque antes
}

// ---------------------------------------------------------------------
//  INICIO
// ---------------------------------------------------------------------
function conceptoDelDia() {
  const lista = conceptos().filter(enBloqueActivo).sort((a, b) => a.id.localeCompare(b.id));
  if (!lista.length) return null;
  const hoy = new Date().toISOString().slice(0, 10);
  let h = 0;
  for (const c of hoy) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return lista[h % lista.length];
}

function saludo() {
  const h = new Date().getHours();
  return h < 7 ? 'Buenas noches' : h < 14 ? 'Buenos días' : h < 21 ? 'Buenas tardes' : 'Buenas noches';
}

// ---------------------------------------------------------------------
//  REVISADA: lo marcas tú cuando has comprobado que el contenido está bien (jugadas,
//  comentarios, todo entendido). Si después lo editas, sigue revisado y se actualiza la fecha.
//  Se guarda en el propio elemento: revisada_en (fichas, ejemplos y momentos; SQL v17) y,
//  en las líneas, dentro de la apertura.
// ---------------------------------------------------------------------
const insigniaRevisada = x => (x?.revisada_en ? `<span class="ins-rev" title="Revisado el ${fechaLarga(x.revisada_en)}"><i class="tick-c">${ico('check', 'peq')}</i></span>` : '');
// EL TICK, el mismo en toda la app (pequeño): lo pones tú en cada pieza que se repasa (un tramo, un
// ejercicio, un momento, la teoría de una ficha, un apartado de una clase…). Un toque lo pone y otro
// lo quita; no cambia nada del contenido ni de tu progreso.
const botonRevisada = (x, { txt = 'Revisado', marcar = 'Revisar' } = {}) => (x?.revisada_en
  ? `<button type="button" class="tick on" data-rev="quitar" data-rid="${x.id}" title="${esc(txt)} el ${fechaLarga(x.revisada_en)}. Toca para quitar el tick"><i class="tick-c">${ico('check', 'peq')}</i><span>${esc(txt)}</span><small>${fechaCorta(x.revisada_en)}</small></button>`
  : `<button type="button" class="tick" data-rev="marcar" data-rid="${x.id}" title="Ponle el tick cuando lo des por bueno"><i class="tick-c"></i><span>${esc(marcar)}</span></button>`);
// El tick intermedio (un grupo) y el grande (una ficha, línea, partida, clase o libro): salen solos
// cuando todas sus piezas tienen el suyo. Con el contador de cuántas lo tienen.
const tickAuto = (hechos, total, txt, { grande = false } = {}) => (total
  ? `<span class="tick-auto${grande ? ' grande' : ''}${hechos >= total ? ' on' : ''}" title="${hechos >= total ? 'Todo revisado' : `${hechos} de ${total} con su tick`}"><i class="tick-c">${hechos >= total ? ico('check', 'peq') : ''}</i>${txt ? `<span>${esc(txt)}</span>` : ''}<small>${hechos}/${total}</small></span>` : '');
// El tick sin números (pantallas principales): sale solo cuando todo está revisado
const tickSolo = (txt = '', { grande = false } = {}) => `<span class="tick-auto on solo${grande ? ' grande' : ''}" title="Revisado"><i class="tick-c">${ico('check', 'peq')}</i>${txt ? `<span>${esc(txt)}</span>` : ''}</span>`;
// «SIN REVISAR»: el mismo círculo del tick, vacío. En un ejercicio se toca y explica qué es, con el
// tick y la edición a mano. sinRevisar() a secas: solo la etiqueta
const sinRevisar = (tipo = null, id = null) => `<span class="ins-sin"${tipo ? ` role="button" tabindex="0" data-sinrev="${tipo}:${id}" title="¿Qué es esto?"` : ''}><i class="tick-c"></i>Sin revisar</span>`;
const tipoRevisable = x => (D.obtener('ejemplos', x?.id) ? 'ejemplo' : D.obtener('momentos', x?.id) ? 'momento' : null);
const chipDeTarjeta = t => ((t?.tipo === 'ejemplo' || t?.tipo === 'momento') && !t._momento && !conTick(t) ? `<p class="rep-libre">${sinRevisar(t.tipo, t.ref_id)}</p>` : '');
// (6.35.0) El nivel del ejercicio y, si lo creó Claude, la etiqueta: muy pequeña, y al tocarla lo explica. Ver js/niveles.js
const nivelEj = e => NV.nivelDe(e, e?.concepto_id && D.obtener('conceptos', e.concepto_id));
const etiquetaNivel = e => { const x = e?.es_ejercicio && nivelEj(e); return NV.creado(e) && x ? `<button type="button" class="ej-creado" data-creado="${e.id}">Creado por Claude <i>?</i></button>` : x && !x.estimado ? `<span class="ej-creado">Nivel ${x.n}</span>` : ''; };
function abrirCreado(id) {
  const x = nivelEj(D.obtener('ejemplos', id)), d = document.createElement('div'); if (!x) return;
  d.className = 'modal'; d.innerHTML = `<div class="modal-caja sr-caja"><h2>Creado por Claude</h2><p>Ejercicio creado por Claude y comprobado con Stockfish o con las tablas de finales. Nivel estimado: ${NV.franja(x.n)}.</p><div class="botones"><button type="button" class="btn primario">Entendido</button></div></div>`;
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('button')) d.remove(); }); document.body.append(d); d.querySelector('button').focus();
}
const sinRecreada = s => String(s || '').replace(/^Recreada · /, '').replace(/ \(recreada\)/, '');   // lo dice ya «Creado por Claude»
const hashEditar = t => `#/${t.tipo === 'momento' ? 'momento' : 'ejemplo'}/${t.ref_id}`;
function abrirSinRevisar(tipo, id) {
  const x = D.obtener(TABLA_REF[tipo], id); if (!x) return;
  const vivo = repasoVivo, d = document.createElement('div');
  d.className = 'modal';
  d.innerHTML = `<div class="modal-caja sr-caja">
      <h2><i class="tick-c"></i> Sin revisar</h2>
      <p>Este ejercicio aún no lleva tu tick. Puede venir con la app o haberse preparado para ti. Míralo y decide: si te gusta, ponle el tick; si no, edítalo o bórralo.</p>
      <p>También puedes crear los tuyos o traerlos de Lichess. <b>Aquí mandas tú.</b></p>
      ${vivo?.sinResolver() && !vivo.desafio ? '<p class="nota">Ojo: al editarlo verás la solución.</p>' : ''}
      <div class="botones col"><button type="button" class="btn primario" data-sr="tick">${ico('check', 'peq')} Ponerle el tick</button>
        ${vivo?.desafio ? '' : `<button type="button" class="btn" data-sr="editar">${ico('editar', 'peq')} Editar</button>`}
        <button type="button" class="btn" data-sr="">Cerrar</button></div></div>`;
  d.addEventListener('click', async e => {
    const b = e.target.closest('[data-sr]');
    if (!b && e.target !== d) return;
    d.remove();
    if (b?.dataset.sr === 'editar') { const h = `#/${tipo}/${id}`; if (vivo) vivo.pausar(h); else ir(h); }
    if (b?.dataset.sr === 'tick') {
      x.revisada_en = R.hoyISO();
      await D.guardar(TABLA_REF[tipo], x); await estrenarTarjetas(id);
      document.querySelectorAll(`[data-sinrev="${tipo}:${id}"]`).forEach(c => { c.outerHTML = insigniaRevisada(x); });
      aviso(txtTick(true));
    }
  });
  document.body.appendChild(d);
}
// En captura: la etiqueta puede ir dentro de una fila que es un enlace
for (const ev of ['click', 'keydown']) document.addEventListener(ev, e => {
  const cre = e.target.closest?.('[data-creado]'); if (cre) { e.preventDefault(); e.stopPropagation(); return abrirCreado(cre.dataset.creado); }
  const c = e.target.closest?.('[data-sinrev]');
  if (!c || (ev === 'keydown' && e.key !== 'Enter')) return;
  e.preventDefault(); e.stopPropagation(); abrirSinRevisar(...c.dataset.sinrev.split(':'));
}, true);
// ---------------------------------------------------------------------
//  NOMBRES OCULTOS (ajustes.nombres): en una partida nadie te dice el tema, así que al practicar un
//  ejercicio la pregunta no lo nombra. Se tapan el nombre de la ficha y las preguntas escritas que lo
//  chivan («Mate en 2», «Desviación»); las que plantean otra cosa («¿cómo coronas?») se ven siempre.
//  No se borra nada: al terminar, o en Ajustes con «Visibles», sale todo.
// ---------------------------------------------------------------------
const CHIVA = /\bmate\b|jaque mate|\bclav|enfila|ataque doble|horquilla|tenedor|descubiert|desvi[ao]|rayos? x|sobrecarg|interferenc|despej|elimina|defensor|qui[eé]n defiende|atrapad|colgad|encubiert|desprotegid|molino|sacrific|intermedi|jugadas? directas?|ahogad|bater[ií]a|atracci[oó]n|\btrampa|celada|ruptura/i;
const chivaTema = (txt, c) => {
  const t = String(txt || '').replace(/amenazan? (con )?mate/gi, ''), nombre = (c?.titulo || '').split(' (')[0].trim().toLowerCase();
  return CHIVA.test(t) || (nombre.length > 3 && t.toLowerCase().includes(nombre));
};
const nombresOcultos = () => ajustes().nombres !== 'visibles';
// La pregunta en sus dos versiones; la clase decide cuál se ve
const preguntaHtml = (completa, tapada) => (tapada == null ? `<p class="rep-pregunta">${completa}</p>`
  : `<div class="rep-pregunta con-nombre${nombresOcultos() ? ' tapada' : ''}"><span class="pn-si">${completa}</span><span class="pn-no">${tapada}</span><button type="button" class="pn-ay" data-nombres aria-label="El nombre del ejercicio: ocultarlo o verlo">?</button></div>`);
function abrirNombres() {
  const oc = nombresOcultos(), vivo = repasoVivo, t = vivo?.tarjeta(), d = document.createElement('div');
  d.className = 'modal';
  d.innerHTML = `<div class="modal-caja sr-caja">
      <h2>${oc ? 'El nombre está oculto' : 'El nombre está a la vista'}</h2>
      <p>${oc ? 'El nombre del ejercicio, y la pregunta cuando dice el tema, te darían una pista. En una partida nadie te avisa. Al terminar los ves.' : 'El nombre del ejercicio y su pregunta te dan una pista. En una partida nadie te avisa: puedes ocultarlos y verlos solo al terminar.'}</p>
      <p>Lo cambias aquí o en <b>Ajustes → Entrenamiento</b>.</p>
      <p>¿Una pregunta o un comentario dice demasiado, o se queda corto? Edítalo y déjalo como tú quieras. <b>Son tus ejercicios.</b></p>
      ${t && vivo.sinResolver() && !vivo.desafio ? '<p class="nota">Ojo: al editarlo verás la solución.</p>' : ''}
      <div class="botones col"><button type="button" class="btn primario" data-pn="${oc ? 'visibles' : 'ocultos'}">${oc ? 'Ver los nombres' : 'Ocultar los nombres'}</button>
        ${t && !vivo.desafio ? `<button type="button" class="btn" data-pn="editar">${ico('editar', 'peq')} Editar este ejercicio</button>` : ''}
        <button type="button" class="btn" data-pn="">Cerrar</button></div></div>`;
  d.addEventListener('click', async e => {
    const b = e.target.closest('[data-pn]');
    if (!b && e.target !== d) return;
    d.remove();
    const k = b?.dataset.pn;
    if (k === 'editar') return vivo.pausar(hashEditar(t));
    if (!k) return;
    await guardarAjustes({ nombres: k });
    document.querySelectorAll('.rep-pregunta.con-nombre').forEach(p => p.classList.toggle('tapada', k === 'ocultos' && !p.classList.contains('hecha')));
    aviso(k === 'ocultos' ? 'Nombres ocultos: los verás al terminar' : 'Nombres a la vista');
  });
  document.body.appendChild(d);
}
document.addEventListener('click', e => { if (e.target.closest?.('[data-nombres]')) abrirNombres(); });
const txtTick = si => (soloTick() ? (si ? 'Tick puesto: entra en tu repaso' : 'Tick quitado: ya no entra en tu repaso') : si ? 'Revisado' : 'Tick quitado');
function montarRevisada(v, x, guardar, repintar, opciones) {
  v.querySelectorAll(`[data-rev][data-rid="${x.id}"]`).forEach(b => b.addEventListener('click', async () => {
    const marca = b.dataset.rev === 'marcar';
    x.revisada_en = marca ? R.hoyISO() : null;
    await guardar(x);
    if (marca) await estrenarTarjetas(x.id);
    aviso(txtTick(marca));
    // se repinta solo el botón (la pantalla no salta arriba), salvo que haya contadores que cambian
    const caja = b.closest('.fila-rev');
    if (caja) { caja.innerHTML = botonRevisada(x, opciones); montarRevisada(caja, x, guardar, repintar, opciones); opciones?.alCambiar?.(); } else repintar?.();
  }));
}
// Con «solo lo revisado», al ponerle el tick lo suyo entra en el repaso como nuevo (no como atrasado): el
// calendario empieza de cero; lo que hiciste antes se queda en tu historial y tus estadísticas. Sin esa
// opción ya estaba en tu repaso: el tick no toca tu progreso.
function comoNueva(t) {
  const d = { ...(t.datos || {}) };
  for (const k of ['descubiertaEn', 'aprendida', 'tropiezo', 'asimiladaTras', 'asimiladaEn', 'dificiles', 'calc']) delete d[k];
  return Object.assign(t, { ultimo_resultado: null, repeticiones: 0, intervalo_dias: 0, proxima: R.hoyISO(), datos: d });
}
async function estrenarTarjetas(id) {
  if (!soloTick()) return;
  for (const t of tarjetas()) {
    if (!(t.id === id || (t.tipo !== 'linea' && t.ref_id === id) || (t.datos?.refs || []).some(r => r.ref_id === id))) continue;
    await D.guardar('tarjetas', comoNueva(t));
  }
}
// EL REPASO DIARIO usa todo lo que tienes (menos lo que has dejado en reserva y no lleva tick). Con
// «Repasar solo los ejercicios revisados» (Ajustes, ajustes.soloTick), solo lo que lleva tu tick: un
// tramo, un ejemplo, un momento de partida o la teoría de una ficha.
const TABLA_REF = { concepto: 'conceptos', ejemplo: 'ejemplos', momento: 'momentos' };
function conTick(t) {
  if (t.tipo === 'linea') return !!t.datos?.revisada_en;
  return [{ tipo: t.tipo, ref_id: t.ref_id }, ...(t.datos?.refs || [])].some(r => !!D.obtener(TABLA_REF[r.tipo], r.ref_id)?.revisada_en);
}
const soloTick = () => !!ajustes().soloTick;
const enReserva = t => { const f = t.tipo === 'concepto' ? D.obtener('conceptos', t.ref_id) : t.tipo === 'ejemplo' ? fichaDeTarjeta(t) : null; return !!f && !enBloqueActivo(f); };
const enRepaso = (t, solo = soloTick()) => conTick(t) || (!solo && !enReserva(t));
const tarjetasRepaso = () => { const solo = soloTick(); return tarjetas().filter(t => enRepaso(t, solo)); };
// Una vez (6.32.0): lo que habías practicado a mano sin tick no estaba en tu repaso. Entra como nuevo, no
// como atrasado; tu historial y tus estadísticas se quedan como están.
async function repasoConTodo() {
  if (ajustes().repasoTodo) return;
  await prepararTarjetas();
  const ts = tarjetas().filter(t => !R.esNueva(t) && !conTick(t));
  ts.forEach(comoNueva);
  if (ts.length) await D.guardarVarios('tarjetas', ts);
  await guardarAjustes({ repasoTodo: R.hoyISO() });
}

function filaConcepto(c) {
  const b = bloqueRaiz(c.bloque_id);
  const esbozo = c.origen === 'mdp' && !ejemplosDe(c.id).length;
  return `<a class="fila-c${esbozo ? ' esbozo' : ''}" href="#/concepto/${c.id}" ${esbozo ? 'title="Ficha sugerida: añádele tu ejemplo para trabajarla"' : ''}>
      <span class="punto" style="--c:${b ? col(b.color) : 'var(--suave)'}"></span>
      <span class="fila-txt"><b>${esc(c.titulo)}</b>${c.principio ? `<small>${esc(c.principio)}</small>` : ''}</span>
      ${insigniaRevisada(c)}${ico('flecha', 'peq')}
    </a>`;
}

function vInicio(v) {
  const dia = conceptoDelDia();
  const mias = fichasDeTrabajo();
  const primeros = tarjetaPrimerosPasos();
  const recientes = [...mias].sort((a, b) => String(b.editado_en).localeCompare(String(a.editado_en))).slice(0, 5);
  const nEj = D.lista('ejemplos').length;
  const notasPendientes = D.lista('notas_rapidas').filter(n => !n.procesada).length;
  const b = dia && bloqueRaiz(dia.bloque_id);
  const sinResponder = preguntas().filter(p => !p.respondida).length;
  v.innerHTML = `<div class="inicio">
    <h1 class="saludo">${saludo()}, ${esc(ajustes().nombre || (REGALO ? '' : 'Manuel'))}</h1>
    ${tarjetaCopia()}
    ${primeros}
    ${EN.tarjeta()}
    <div class="par">${dia ? `
      <a class="tarjeta dia" href="#/concepto/${dia.id}" style="--c:${b ? col(b.color) : 'var(--acento)'}">
        <span class="etq">Concepto del día${b ? ' · ' + esc(b.nombre) : ''}</span>
        <h2>${esc(dia.titulo)}</h2>
        ${dia.principio ? `<blockquote>${esc(dia.principio)}</blockquote>` : ''}
        <span class="mas-txt">Repasar ${ico('flecha', 'peq')}</span>
      </a>` : primeros ? '' : `
      <div class="tarjeta dia vacia">
        <span class="etq">Empieza aquí</span>
        <h2>Tu primera ficha</h2>
        <p>Elige los bloques con los que vas a trabajar y apunta el primer concepto de tus clases.</p>
        <a class="btn primario" href="#/${bloquesActivos().length ? 'editar/nuevo' : 'catalogo'}">${bloquesActivos().length ? 'Crear ficha' : 'Elegir bloques'}</a>
      </div>`}<div id="consejo"></div></div>
    ${tarjetaRepasoHoy()}
    ${tarjetasReto()}
    ${notasPendientes ? `<a class="tarjeta aviso-notas" href="#/notas">${ico('nota')}<span><b>${notasPendientes} ${notasPendientes === 1 ? 'nota rápida' : 'notas rápidas'} por ordenar</b><small>Conviértelas en fichas cuando tengas un rato</small></span>${ico('flecha', 'peq')}</a>` : ''}
    <aside class="ini-lado">
      <div class="cifras">
        <div><b>${tarjetas().filter(t => t.tipo !== 'concepto' && !t.borrado_en).length}</b><span>para entrenar</span></div>
        <div><b>${mias.length}</b><span>fichas</span></div>
        <div><b>${nEj}</b><span>ejemplos</span></div>
        <div><b>${bloquesActivos().length}</b><span>bloques</span></div>
      </div>
      <nav class="atajos">
        <a href="#/biblioteca">${ico('libro')}<span>Biblioteca</span></a>
        <a href="#/conceptos">${ico('conceptos')}<span>Conceptos</span></a>
        <a href="#/preguntas">${ico('guia')}<span>Preguntas${sinResponder ? ' (' + sinResponder + ')' : ''}</span></a>
        <a href="#/rutina">${ico('rutina')}<span>Rutina</span></a>
        <a href="#/glosario">${ico('glosario')}<span>Glosario</span></a>
        <a href="#/notas">${ico('nota')}<span>Notas</span></a>
        <a href="#/jugar" class="atajo-sf">${ico('motor')}<span>Stockfish</span></a>
        <a href="#/guia">${ico('brujula')}<span>Guía</span></a>
        <a href="#/entrenador" class="atajo-en">${ico('silbato')}<span>Entrenador</span></a>
      </nav>
      <div class="acciones">
        <button class="accion" id="nota-rapida">${ico('nota')}<span>Nota rápida</span></button>
        <a class="accion" href="https://lichess.org/storm" target="_blank" rel="noopener">${ico('rayo')}<span>Calentar</span></a>
        <a class="accion" href="#/juegos">${ico('juegos')}<span>Juegos</span></a>
      </div>
    </aside>
    ${recientes.length ? `<h3 class="sec">Últimas fichas</h3><div class="lista">${recientes.map(filaConcepto).join('')}</div>` : ''}
    ${seccionPorTrabajar()}</div>`;
  IV.montarConsejo(v.querySelector('#consejo'));
  v.querySelector('#nota-rapida').addEventListener('click', () => abrirNotaRapida());
  v.addEventListener('click', e => {   // «Ver las fichas por trabajar» (desde Primeros pasos)
    if (!e.target.closest('[data-pt]')) return;
    const sec = v.querySelector('#por-trabajar');
    sec?.querySelector('details')?.setAttribute('open', '');
    sec?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  v.querySelector('#copia-ya')?.addEventListener('click', async () => { await descargarCopia(); if (!REGALO) aviso('Copia descargada. Guárdala en un sitio seguro.'); pintar(true); });
  v.querySelector('#copia-luego')?.addEventListener('click', async () => { await guardarAjustes({ copiaPospuesta: R.sumarDias(R.hoyISO(), 7) }); pintar(true); });
  v.querySelectorAll('[data-saltar]').forEach(b => b.addEventListener('click', async () => {
    await guardarAjustes({ pasosSaltados: [...new Set([...(ajustes().pasosSaltados || []), b.dataset.saltar])] }); pintar(true);
  }));
  v.querySelector('#pp-ocultar')?.addEventListener('click', async () => {
    await guardarAjustes({ primerosPasos: false });
    aviso('Ocultados. Puedes volver a mostrarlos en Ajustes → Ayuda.');
    pintar(true);
  });
  // Tarjetas nuevas (fichas o ejercicios recientes): se crean y se actualiza el contador
  const antes = R.pendientes(tarjetasRepaso()).length + ':' + tarjetas().length;
  prepararTarjetas().then(() => {
    if (v.isConnected && R.pendientes(tarjetasRepaso()).length + ':' + tarjetas().length !== antes) pintar(true);
  });
}

// ---------------------------------------------------------------------
//  CONCEPTOS: bloques activos, Bandeja y buscador
// ---------------------------------------------------------------------
function vConceptos(v, _id, q) {
  const activos = bloquesActivos();
  const bandeja = conceptos().filter(c => !c.bloque_id);
  v.innerHTML = `
    <div class="cab-vista cab-conceptos"><h1>Conceptos</h1>
      <span class="cab-acc">
        <a class="btn peq" href="#/biblioteca">${ico('libro', 'peq')} Biblioteca</a>
        <a class="btn peq" href="#/catalogo">Bloques</a>
        <a class="btn-ico" href="#/imprimir" aria-label="Imprimir">${ico('imprimir')}</a>
      </span>
    </div>
    <label class="buscador">${ico('buscar')}<input type="search" id="buscar" placeholder="Buscar: enfilada, peón aislado…" value="${esc(q.get('q') || '')}"></label>
    <div id="resultados"></div>
    <div id="bloques">
      ${activos.length ? '' : `
        <div class="tarjeta vacia">
          <h2>Elige tus bloques</h2>
          <p>Tu cuaderno se ordena en <b>Bloque → Tema → Ficha</b> (por ejemplo, Táctica → Motivos tácticos → Enfilada). Tienes un catálogo de 9 bloques y 40 temas preparado, en reserva: activa los que vayas a usar.</p>
          <a class="btn primario" href="#/catalogo">Abrir el catálogo</a>
        </div>`}
      <div class="rejilla">
        ${activos.map(b => {
          const n = conceptosDeBloque(b.id).length;
          return `<a class="bloque" href="#/bloque/${b.id}" style="--c:${col(b.color)}">
            <span class="bl-ico">${ico(b.icono)}</span>
            <b>${esc(b.nombre)}</b><small>${n} ${n === 1 ? 'ficha' : 'fichas'}</small></a>`;
        }).join('')}
        <a class="bloque bandeja" href="#/bloque/bandeja" style="--c:var(--suave)">
          <span class="bl-ico">${ico('bandeja')}</span>
          <b>Bandeja</b><small>${bandeja.length} sin clasificar</small></a>
      </div>
      <a class="btn flotante" href="#/editar/nuevo" aria-label="Nueva ficha">${ico('mas')}</a>
    </div>`;
  const inp = v.querySelector('#buscar');
  const buscar = () => {
    const t = norm(inp.value.trim());
    v.querySelector('#bloques').hidden = !!t;
    if (!t) { v.querySelector('#resultados').innerHTML = ''; return; }
    const res = conceptos().filter(c => norm([c.titulo, c.principio, c.explicacion, (c.etiquetas || []).join(' ')].join(' ')).includes(t));
    v.querySelector('#resultados').innerHTML = res.length
      ? `<div class="lista">${res.map(filaConcepto).join('')}</div>`
      : `<p class="nada">No hay fichas con «${esc(inp.value)}».</p>`;
  };
  inp.addEventListener('input', buscar);
  buscar();
}

// ---------------------------------------------------------------------
//  BLOQUE: sus temas (plegables) y fichas
// ---------------------------------------------------------------------
// Dentro de cada bloque, los accesos de Conceptos siguen a mano (en una fila discreta)
const accesosConceptos = () => `<nav class="accesos-c"><a href="#/biblioteca">${ico('libro', 'peq')} Biblioteca</a><a href="#/catalogo">Bloques</a></nav>`;
function vBloque(v, id, q = new URLSearchParams()) {
  if (id === 'bandeja') {
    const lista = conceptos().filter(c => !c.bloque_id).sort(ordenar);
    v.innerHTML = `
      <div class="cab-vista"><a href="#/conceptos" class="btn-ico">${ico('atras')}</a><h1>Bandeja</h1></div>
      ${accesosConceptos()}
      <p class="intro">Fichas aún sin clasificar. Ábrelas y elige su bloque cuando tengas un rato.</p>
      ${lista.length ? `<div class="lista">${lista.map(filaConcepto).join('')}</div>` : '<p class="nada">La bandeja está vacía.</p>'}
      <a class="btn flotante" href="#/editar/nuevo?bloque=bandeja" aria-label="Nueva ficha">${ico('mas')}</a>`;
    return;
  }
  const b = D.obtener('bloques', id);
  if (!b) return ir('#/conceptos');
  const temas = temasDe(id, true);
  const todas = conceptosDeBloque(id).sort(ordenar);
  const idsTemas = new Set(temas.map(t => t.id));
  const sueltas = todas.filter(c => !idsTemas.has(c.bloque_id));
  const plegados = JSON.parse(localStorage.getItem('mdp-plegados') || '{}');
  const grupo = (t, lista) => `
    <section class="grupo${plegados[t.id] ? ' plegado' : ''}" data-id="${t.id}">
      <button class="grupo-cab"><span>${esc(t.nombre)}</span><small>${lista.length}</small>${ico('abajo', 'peq')}</button>
      <div class="grupo-cuerpo">
        ${lista.length ? `<div class="lista">${lista.map(filaConcepto).join('')}</div>` : '<p class="nada peq">Sin fichas todavía.</p>'}
        <a class="anadir" href="#/editar/nuevo?bloque=${t.id}">${ico('mas', 'peq')} Ficha en «${esc(t.nombre)}»</a>
      </div>
    </section>`;
  v.innerHTML = `
    <div class="cab-vista color" style="--c:${col(b.color)}">
      <a href="#/conceptos" class="btn-ico">${ico('atras')}</a>
      <span class="bl-ico">${ico(b.icono)}</span><h1>${esc(b.nombre)}</h1>
    </div>
    ${accesosConceptos()}
    ${b.descripcion ? `<p class="intro">${esc(b.descripcion)}</p>` : ''}
    ${temas.map(t => grupo(t, todas.filter(c => c.bloque_id === t.id))).join('')}
    ${sueltas.length || !temas.length ? grupo({ id: 'suelto-' + id, nombre: temas.length ? 'Sin tema' : 'Fichas' }, sueltas).replace(`?bloque=suelto-${id}`, `?bloque=${id}`) : ''}
    ${!temas.length ? '' : `<p class="nota">¿Te falta un tema? Actívalo o créalo en <a href="#/catalogo?abrir=${id}">Bloques</a>.</p>`}
    <a class="btn flotante" href="#/editar/nuevo?bloque=${id}" aria-label="Nueva ficha">${ico('mas')}</a>`;
  v.querySelectorAll('.grupo-cab').forEach(btn => btn.addEventListener('click', () => {
    const s = btn.parentElement; s.classList.toggle('plegado');
    plegados[s.dataset.id] = s.classList.contains('plegado');
    localStorage.setItem('mdp-plegados', JSON.stringify(plegados));
  }));
  // Llegas desde Bloques a un tema concreto: se despliega y se muestra
  const destino = q.get('tema') && v.querySelector(`.grupo[data-id="${CSS.escape(q.get('tema'))}"]`);
  if (destino) {
    destino.classList.remove('plegado');
    destino.classList.add('resaltado');
    requestAnimationFrame(() => destino.scrollIntoView({ block: 'start' }));
  }
}

// ---------------------------------------------------------------------
//  FICHA DE CONCEPTO
// ---------------------------------------------------------------------
const LICHESS_TEMAS = [
  ['', 'Ninguno'],
  ['mateIn1', 'Mate en 1'], ['mateIn2', 'Mate en 2'], ['mateIn3', 'Mate en 3'], ['mateIn4', 'Mate en 4'],
  ['backRankMate', 'Mate del pasillo'], ['smotheredMate', 'Mate de la coz'], ['anastasiaMate', 'Mate de Anastasia'],
  ['arabianMate', 'Mate árabe'], ['bodenMate', 'Mate de Boden'], ['doubleBishopMate', 'Mate de los dos alfiles'],
  ['hookMate', 'Mate del gancho'], ['dovetailMate', 'Mate de la cola de golondrina'],
  ['pin', 'Clavada'], ['skewer', 'Enfilada'], ['fork', 'Ataque doble'], ['discoveredAttack', 'Ataque descubierto'],
  ['doubleCheck', 'Jaque doble'], ['xRayAttack', 'Rayos X'], ['hangingPiece', 'Pieza colgada'],
  ['trappedPiece', 'Pieza atrapada'], ['deflection', 'Desviación'], ['attraction', 'Atracción'],
  ['interference', 'Interferencia'], ['clearance', 'Despeje'], ['intermezzo', 'Jugada intermedia'],
  ['capturingDefender', 'Eliminar al defensor'], ['sacrifice', 'Sacrificio'], ['quietMove', 'Jugada tranquila'],
  ['defensiveMove', 'Jugada defensiva'], ['zugzwang', 'Zugzwang'], ['exposedKing', 'Rey expuesto'],
  ['kingsideAttack', 'Ataque al flanco de rey'], ['queensideAttack', 'Ataque al flanco de dama'],
  ['advancedPawn', 'Peón avanzado'], ['promotion', 'Coronación'], ['underPromotion', 'Subpromoción'],
  ['opening', 'Apertura'], ['middlegame', 'Medio juego'], ['endgame', 'Final'],
  ['pawnEndgame', 'Final de peones'], ['rookEndgame', 'Final de torres'], ['bishopEndgame', 'Final de alfiles'],
  ['knightEndgame', 'Final de caballos'], ['queenEndgame', 'Final de damas'],
];
// Secciones de Lichess que no son temas de puzzles
const LICHESS_SECCIONES = [
  ['https://lichess.org/practice', 'Práctica guiada (finales y mates básicos)', 'Práctica guiada'],
  ['https://lichess.org/training/coordinate', 'Coordenadas (visualización)', 'Entrenamiento de coordenadas'],
  ['https://lichess.org/analysis', 'Tablero de análisis', 'Tablero de análisis con motor'],
  ['attackingF2F7', 'Ataque a f2/f7', 'Puzzles de ataque a f2/f7'],
];
const nombreTemaLichess = k => (LICHESS_TEMAS.find(t => t[0] === k) || LICHESS_SECCIONES.find(t => t[0] === k) || [k, k])[1];
const textoPractica = k => { const sec = LICHESS_SECCIONES.find(t => t[0] === k); return sec ? sec[2] : 'Puzzles de ' + nombreTemaLichess(k); };
const urlPractica = k => /^https?:/.test(k) ? k : `https://lichess.org/training/${encodeURIComponent(k)}`;

// Mi estado en una ficha: lo deciden tus repasos (no se pone a mano) y debajo, tus números
const ESTADO_FICHA = { nuevo: 'Sin empezar', repasar: 'En proceso', fallo: 'Fallo', domino: 'Asimilada' };
function miEstadoFicha(c) {
  const tf = tarjetasDeFicha(c), ids = new Set(tf.map(t => t.id));
  const dom = R.dominio(tf, historialPorTarjeta()), estado = dom.estado;   // se calcula al verla: mirar no guarda nada
  const regs = D.lista('registro_repaso').filter(r => ids.has(r.tarjeta_id)).sort((x, y) => String(x.fecha).localeCompare(String(y.fecha)));
  const ejercicios = tf.filter(t => t.tipo !== 'concepto').length;
  const bien = regs.filter(r => r.resultado === 'bien').length;
  const ultimo = { bien: 'bien', dudoso: 'regular', mal: 'mal' }[regs.at(-1)?.resultado];
  const numeros = !tf.length ? 'Aún no tiene tarjetas de repaso.'
    : [ejercicios ? `${ejercicios} ${ejercicios === 1 ? 'ejercicio' : 'ejercicios'}` : 'solo la tarjeta de la ficha',
       regs.length ? `repasada ${regs.length} ${regs.length === 1 ? 'vez' : 'veces'}` : 'aún sin practicar',
       regs.length ? `${Math.round(bien / regs.length * 100)} % de aciertos` : '',
       ultimo ? `último: ${ultimo}` : ''].filter(Boolean).join(' · ');
  const est = tf.reduce((a, t) => a + estudioDe(t.id).total, 0);
  return `<div class="mi-estado"><span>Mi estado</span><span class="estado-ficha ${estado}">${ESTADO_FICHA[estado]}</span>
      <p class="mi-numeros">${numeros}${est ? ` · <b>estudiada ${vecesTxt(est)}</b>` : ''}</p>
      ${dom.total ? `<div class="mi-dominio">${barraDominio(dom)}<small>${dom.dominado} de ${dom.total} asimilados · ${dom.hechos} hechos${dom.fallado ? ` · ${dom.fallado} por repasar` : ''}${dom.porRevisar ? ` · ${dom.porRevisar} por comprobar` : ''}</small></div>` : ''}
      ${tf.length ? `<a class="btn primario peq" href="#/repaso?ficha=${c.id}">${ico('entrenar', 'peq')} Practicar esta ficha ahora</a>` : ''}
      ${tf.some(t => t.tipo !== 'concepto') ? botonesRepetir(`#/repaso?ficha=${c.id}`, 'Repetir sus ejercicios') : ''}
      <p class="nota">Se pone sola según tus repasos. «Asimilada» llega cuando tienes asimilado el 75 % de los ejercicios que has hecho y has hecho al menos 2 de cada 3; «Fallo», si fallas la mitad o más. Lo que no has hecho nunca cuenta como fallo.</p></div>`;
}

// La teoría de una ficha también lleva su tick: «Teoría leída»
const TICK_TEORIA = { txt: 'Teoría leída', marcar: 'Teoría leída' };
// GRUPOS DE UNA FICHA: sus ejemplos se agrupan por lo que va antes de « · » en el título
// («Clásica ·», «Mi apertura ·», «Mate en 1 ·»…). Cada grupo, plegable, con su tick intermedio.
const grupoDeEj = e => { const t = String(e.titulo || ''), i = t.indexOf(' · '); return i > 0 ? t.slice(0, i).trim() : ''; };
function gruposDeEj(lista) {
  const m = new Map();
  for (const x of lista) { const g = grupoDeEj(x.e) || 'Otros'; if (!m.has(g)) m.set(g, []); m.get(g).push(x); }
  return [...m];
}
// El tick grande de una ficha: su teoría y todos sus ejemplos con el suyo
function tickFicha(c) {
  const ejs = ejemplosDe(c.id).filter(e => !e.borrado_en);
  return tickAuto((c.revisada_en ? 1 : 0) + ejs.filter(e => e.revisada_en).length, 1 + ejs.length, 'Ficha revisada', { grande: true });
}
function ejemplosPorGrupos(c, ejemplos, tambien, abrirEj) {
  const todos = [...ejemplos.map(e => ({ e, de: false })), ...tambien.map(e => ({ e, de: true }))];
  const tarjeta = (x, n) => tarjetaEj(x.e, n, x.de ? D.obtener('conceptos', x.e.concepto_id) || c : c, `#/concepto/${c.id}?ej=${x.e.id}`, { de: x.de });
  const grupos = gruposDeEj(todos);
  if (grupos.length < 2 && !grupoDeEj(todos[0]?.e || {})) return `<div class="ejemplos">${todos.map((x, i) => tarjeta(x, i + 1)).join('')}</div>`;
  // Abiertos: todos si son pocos; si no, el primero que aún tiene ejemplos sin tick (o al que llegas)
  const pocos = todos.length <= 8;
  const primeroSin = grupos.findIndex(([, xs]) => xs.some(x => !x.e.revisada_en));
  let n = 0;
  return grupos.map(([g, xs], k) => {
    const abierto = pocos || k === primeroSin || xs.some(x => x.e.id === abrirEj);
    const html = `<details class="grupo-ej"${abierto ? ' open' : ''} data-ids="${xs.map(x => x.e.id).join(',')}">
      <summary><b>${esc(g)}</b><span class="g-tick">${tickAuto(xs.filter(x => x.e.revisada_en).length, xs.length, '')}</span></summary>
      <div class="ejemplos">${xs.map(x => tarjeta(x, ++n)).join('')}</div></details>`;
    return html;
  }).join('');
}
function vConcepto(v, id, q = new URLSearchParams()) {
  const c = D.obtener('conceptos', id);
  if (!c) return ir('#/conceptos');
  const b = bloqueRaiz(c.bloque_id);
  const tema = c.bloque_id && D.obtener('bloques', c.bloque_id)?.padre_id ? D.obtener('bloques', c.bloque_id) : null;
  const ejemplos = ejemplosDe(id), tambien = ejemplosTambien(id);
  const rel = relacionados(id);
  const clase = c.clase_id && D.obtener('clases', c.clase_id);
  const clasesEj = [...new Map(ejemplos.flatMap(clasesDe).filter(k => k.id !== clase?.id).map(k => [k.id, k])).values()];
  const mapa = terminos();
  const termino = terminoDeFicha(c, mapa);
  const itBiblio = BIBLIOTECA.find(x => norm(x.titulo) === norm(c.titulo) || (x.alias || []).some(a => norm(a) === norm(c.titulo)));
  const enAperturas = aperturas().filter(a => (a.conceptos || []).includes(id));
  const momCon = D.lista('momentos').filter(m => enFicha(m, id)).map(m => ({ m, p: D.obtener('partidas', m.partida_id) })).filter(x => x.p);
  const enPartidas = momCon.filter(x => !esModelo(x.p)), enModelos = momCon.filter(x => esModelo(x.p));
  const libros = librosCitados(c.explicacion, c.principio, ...ejemplos.map(e => e.pgn));
  const volver = b ? `#/bloque/${b.id}` : '#/bloque/bandeja';
  v.innerHTML = `
    <div class="cab-vista">
      <a href="${volver}" class="btn-ico" aria-label="Volver">${ico('atras')}</a>
      <span class="hueco"></span>
      <a href="#/imprimir?ficha=${id}" class="btn-ico" aria-label="Imprimir">${ico('imprimir')}</a>
      <a href="#/editar/${id}" class="btn peq">${ico('editar', 'peq')} Editar</a>
    </div>
    <article class="ficha" style="--c:${b ? col(b.color) : 'var(--suave)'}">
      <div class="etqs">
        ${estadoFicha(c, 'Pendiente de ejemplo')}
        ${c.origen === 'mdp' ? (biblioItem(c.original?.id)?.maestro ? '<span class="estado maestro">★ Principio del maestro</span>' : `<span class="estado mdp">${adaptada(c) ? 'Biblioteca MdP · adaptada' : 'Sugerida por MdP'}</span>`) : ''}
      </div>
      <h1 class="ficha-tit">${esc(c.titulo)}</h1>
      <nav class="ruta-c"><a href="#/conceptos">Conceptos</a> › <a href="${volver}">${b ? esc(b.nombre) : 'Bandeja'}</a>${tema ? ` › <a href="${volver}?tema=${tema.id}">${esc(tema.nombre)}</a>` : ''}</nav>
      <div class="ticks-grupo"><span class="fila-rev">${botonRevisada(c, TICK_TEORIA)}</span><span id="tick-ficha">${tickFicha(c)}</span></div>
      ${termino && termino.en ? `<p class="ficha-en"><span class="g-en">${esc(termino.en)}</span> en inglés · <a href="#/glosario?q=${encodeURIComponent(termino.es)}">glosario</a></p>` : ''}
      ${c.principio ? `<blockquote class="principio">${esc(c.principio)}</blockquote>` : ''}
      ${c.explicacion ? `<div class="md">${enlazar(md(c.explicacion), mapa, norm(c.titulo))}</div>` : ''}
      ${(c.etiquetas || []).length ? `<div class="chips">${c.etiquetas.map(t => `<a class="chip" href="#/conceptos?q=${encodeURIComponent(t)}">#${esc(t)}</a>`).join('')}</div>` : ''}
      ${[clase, ...clasesEj].filter(Boolean).map(k => `<a class="de-clase" href="#/clase/${k.id}">${ico('clases', 'peq')} Visto en la clase del ${fechaLarga(k.fecha)}</a>`).join('')}
    </article>
    ${conceptoElegible(c) ? miEstadoFicha(c) : ''}
    ${!c.original && itBiblio ? `<div class="aviso-biblio">${ico('libro', 'peq')} <span>La biblioteca tiene teoría de <b>${esc(itBiblio.titulo)}</b>.${c.principio || c.explicacion ? ' Solo se rellenará lo que esté vacío.' : ''}</span>
      <button class="btn peq" id="completar">Completar con la biblioteca</button></div>` : ''}
    ${c.pista && !ejemplos.length ? `<div class="pista"><b>Pista para tu ejemplo</b><p>${esc(c.pista)}</p></div>` : ''}
    <h3 class="sec">Ejemplos <small>${ejemplos.length || ''}</small></h3>
    ${botonRevision('f', c)}
    ${ejemplosPorGrupos(c, ejemplos, tambien, q.get('ej'))}
    <a class="btn anadir-ej" href="#/ejemplo/nuevo?concepto=${id}">${ico('mas')} Añadir ejemplo en el tablero</a>
    ${c.practica_lichess ? `
      <a class="tarjeta practicar" href="${esc(urlPractica(c.practica_lichess))}" target="_blank" rel="noopener">
        ${ico('entrenar')}<span><b>Practicar en Lichess</b><small>${esc(textoPractica(c.practica_lichess))}</small></span>${ico('externo', 'peq')}
      </a>` : ''}
    ${enAperturas.length ? `<h3 class="sec">En tu repertorio</h3><div class="chips">${enAperturas.map(a => `<a class="chip" href="#/apertura/${a.id}">${a.color === 'white' ? '♔' : '♚'} ${esc(a.nombre)}</a>`).join('')}</div>` : ''}
    ${rel.length ? `<h3 class="sec">Relacionado</h3><div class="chips">${rel.map(r => `<a class="chip" href="#/concepto/${r.id}">${ico('enlace', 'peq')} ${esc(r.titulo)}</a>`).join('')}</div>` : ''}
    ${enPartidas.length ? `<h3 class="sec">En tus partidas</h3><div class="lista">${enPartidas.map(({ m, p }) => `<a class="fila-c" href="#/partida/${p.id}"><span class="fila-txt"><b>${esc(TIPO_MOMENTO[m.tipo] || 'Momento')} · vs ${esc(p.rival || 'rival')}</b><small>${esc([p.fecha && fechaLarga(p.fecha), p.apertura].filter(Boolean).join(' · '))}</small></span>${ico('flecha', 'peq')}</a>`).join('')}</div>` : ''}
    ${enModelos.length ? `<h3 class="sec">En partidas modelo</h3><div class="lista">${enModelos.map(({ m, p }) => `<a class="fila-c" href="#/partida/${p.id}?ply=${m.ply + 1}"><span class="fila-txt"><b>${jugadoresHtml(p, { enlaces: false })}</b><small>${esc(TIPO_MOMENTO[m.tipo] || 'Momento')}${m.comentario ? ' · ' + esc(m.comentario) : ''}</small></span>${ico('flecha', 'peq')}</a>`).join('')}</div>` : ''}
    ${libros.length ? `<h3 class="sec">Fuentes</h3><div class="chips">${chipsLibros(libros)}</div>` : ''}`;
  v.querySelectorAll('.enl').forEach(bt => bt.addEventListener('click', () => abrirTermino(bt.dataset.k, mapa)));
  // Al poner o quitar un tick, solo se actualizan los contadores (la pantalla no salta arriba)
  const recontar = () => {
    const tf = v.querySelector('#tick-ficha'); if (tf) tf.innerHTML = tickFicha(c);
    v.querySelectorAll('.grupo-ej').forEach(g => { const ids = g.dataset.ids.split(','), x = g.querySelector('.g-tick');
      if (x) x.innerHTML = tickAuto(ids.filter(i => D.obtener('ejemplos', i)?.revisada_en).length, ids.length, ''); });
  };
  montarRevisada(v, c, x => D.guardar('conceptos', x), () => vConcepto(v, id), { ...TICK_TEORIA, alCambiar: recontar });
  montarTarjetasEj(v, [...ejemplos, ...tambien], c, () => vConcepto(v, id), 'ejemplos', { alCambiar: recontar });
  montarRevision(v, () => vConcepto(v, id, q));
  v.querySelector('#completar')?.addEventListener('click', async () => {
    const it = itBiblio;
    c.principio = c.principio || it.principio;
    c.explicacion = c.explicacion || it.explicacion;
    c.pista = c.pista || it.pista;
    c.practica_lichess = c.practica_lichess || it.lichess || null;
    c.original = { id: it.id, titulo: it.titulo, principio: it.principio, explicacion: it.explicacion };
    await D.guardar('conceptos', c);
    aviso('Ficha completada con la teoría de la biblioteca');
    pintar(true);
  });
  // Llegas desde una lista de Mi cuaderno: directo a ese ejemplo, resaltado
  const destino = q.get('ej') && v.querySelector(`.visor[data-ej="${CSS.escape(q.get('ej'))}"]`)?.closest('.ejemplo');
  if (destino) { const g = destino.closest('details'); if (g && !g.open) g.open = true; }
  if (destino) { destino.classList.add('resaltado'); requestAnimationFrame(() => destino.scrollIntoView({ block: 'start' })); }
}

// ---------------------------------------------------------------------
//  TARJETA DE UN EJERCICIO, limpia e igual en todas partes: título, el tablero en la pregunta
//  (sin flechas ni jugadas), la pregunta y sus botones. Tocar el tablero despliega las jugadas
//  para moverse por ellas, y volver a tocarlo las recoge. Abajo, la franja del color de su tema.
// ---------------------------------------------------------------------
const ejDe = e => { try { return dePgn(e.pgn || (e.fen_inicial ? `[FEN "${e.fen_inicial}"]` : '')); } catch { return null; } };
function preguntaEj(e, ejV) {
  if (e.enunciado) return esc(e.enunciado);
  if (!ejV) return '';
  const lado = fenDe(ejV, plyDeVista(e, ejV)).split(' ')[1] === 'b' ? 'negras' : 'blancas';
  return `Juegan <b>${lado}</b>. ¿Cuál es la mejor jugada?`;
}
//  Un ejemplo de una ficha o un momento de partida (los dos son ejercicios): de = se ve en otra ficha
//  («También en»), así que dice cuál es la suya; momento = { p } cuando es de una partida
function tarjetaEj(e, n, c, volver, { de = false, momento = null } = {}) {
  const b = c && bloqueRaiz(c.bloque_id), vol = encodeURIComponent(volver);
  const param = momento ? 'momento' : 'ejemplo', editar = momento ? `#/momento/${e.id}` : `#/ejemplo/${e.id}`;
  const titulo = momento ? tituloMomento(e, momento.p) : sinRecreada(e.titulo) || 'Ejemplo ' + (n || '');
  return `
    <div class="tarjeta ejemplo ej-limpia" data-eid="${e.id}" style="--c:${b ? col(b.color) : 'var(--s-pa)'}">
      <div class="ej-cab"><b>${n ? `<span class="ej-num">${n}</span>` : ''}${momento ? origenMomento(momento.p) : ''}${esc(titulo)}</b>
        ${momento ? '' : `<button class="btn-ico peq" data-dup="${e.id}" aria-label="Duplicar ejemplo" title="Duplicar (para otra respuesta del rival)">${ico('copiar')}</button>`}
        <a href="${editar}" class="btn-ico peq" aria-label="Editar ejercicio">${ico('editar')}</a></div>
      ${de ? `<p class="ej-de">Su ficha: <a href="#/concepto/${c.id}">${esc(c.titulo)}</a></p>` : ''}
      <div class="visor" data-ej="${e.id}"></div>
      <p class="toca-ver"><span class="tv-abrir">Toca el tablero para ver las jugadas</span><span class="tv-cerrar">Toca el tablero para recogerlas</span></p>
      ${e.es_ejercicio ? `<p class="ej-preg">${preguntaEj(e, ejDe(e))}</p>` : ''}
      <div class="ej-acciones">
        <span class="fila-rev">${botonRevisada(e)}</span>
        ${e.es_ejercicio ? `<a class="btn peq primario" href="#/repaso?${param}=${e.id}&volver=${vol}">▶ Practicar</a>`
          : `<span class="ins-sinpreg">Sin pregunta</span><a class="btn peq" href="${editar}?pregunta=1">Elegir la pregunta</a>`}
      </div>
      <div class="ej-acciones ej-acc2">
        ${e.es_ejercicio ? `<span class="ej-rep">${[3, 5, 10].map(k => `<a class="btn peq" href="#/repaso?${param}=${e.id}&rep=${k}&volver=${vol}" title="Repetir ${k} veces seguidas (práctica, no cuenta)">×${k}</a>`).join('')}</span>` : ''}
        <button type="button" class="enlace-acc ej-lichess" data-lichess-ej="${e.id}">Analizar ↗</button>
      </div>
      ${momento ? '' : etiquetaNivel(e)}
      ${!momento && (clasesDe(e).length || partidaDeEjemplo(e.id)) ? `<div class="ej-enlaces">${etiquetasClase(e)}${enlacePartidaEj(e.id)}</div>` : ''}
    </div>`;
}
// De dónde viene un ejercicio de partida: P (tuya) o M (modelo), pequeño y del color de Partidas
const origenMomento = p => (esModelo(p) ? '<i class="ej-orig" title="De una partida modelo">M</i>' : '<i class="ej-orig" title="De una partida tuya">P</i>');
function tituloMomento(m, p, { paraLichess = false } = {}) {
  const ej = leerRO(p.pgn), jug = ej && m.ply < ej.jugadas.length ? etiquetaJ(ej, m.ply) : '';
  return [esModelo(p) ? (paraLichess ? tituloModelo(p) : nombresModelo(p)) : `vs ${p.rival || 'rival'}`, jug].filter(Boolean).join(' · ');
}
function montarTarjetasEj(v, lista, c, repintar, tabla = 'ejemplos', opciones = undefined) {
  for (const e of lista) {
    montarRevisada(v, e, x => D.guardar(tabla, x), repintar, opciones);
    const el = v.querySelector(`.visor[data-ej="${CSS.escape(e.id)}"]`);
    if (!el) continue;
    const plegado = el.closest('details:not([open])');
    if (plegado) {   // en un grupo cerrado: el tablero se dibuja al abrirlo (70 tableros a la vez pesan)
      plegado.addEventListener('toggle', function abrir() { if (!plegado.open) return; plegado.removeEventListener('toggle', abrir); dibujarEj(v, e, el); });
      continue;
    }
    dibujarEj(v, e, el);
  }
  // Duplicar: la copia se abre en el editor y solo se guarda si la cambias (así no hay repetidos)
  v.querySelectorAll('[data-dup]').forEach(bt => bt.addEventListener('click', () => ir(`#/ejemplo/nuevo?concepto=${c.id}&copia=${bt.dataset.dup}`)));
}
function dibujarEj(v, e, el) {
    const ejV = ejDe(e);
    try {
      const vis = crearVisor(el, ejV, { orientacion: e.orientacion || (ejV && fenDe(ejV, 0).split(' ')[1] === 'b' ? 'black' : 'white'), botonLichess: false, ply: plyDeVista(e, ejV), plegable: true });
      limpiezas.push(vis.cerrar);
      v.querySelector(`[data-lichess-ej="${CSS.escape(e.id)}"]`)?.addEventListener('click', () => vis.abrirLichess());
    } catch (err) {
      console.error(err);
      el.innerHTML = '<p class="error">No se pudo dibujar este ejemplo.</p>';
    }
}
// Un ejercicio solo, en su pantalla (desde Mi cuaderno, el buscador…), y debajo el camino a todos los de su ficha
// Un momento de partida convertido en ejercicio, igual que los de las fichas
function vEjercicioMomento(v, id) {
  const m = D.obtener('momentos', id), p = m && !m.borrado_en && D.obtener('partidas', m.partida_id);
  if (!p) return ir('#/cuaderno-lista/ejercicios');
  const c = m.concepto_id && D.obtener('conceptos', m.concepto_id), b = c && bloqueRaiz(c.bloque_id);
  const lista = c ? [...ejemplosDe(c.id), ...ejemplosTambien(c.id)].filter(x => !x.borrado_en) : [];
  const rev = lista.filter(x => x.revisada_en).length;
  const verPartida = `#/partida/${p.id}${esModelo(p) ? '?ply=' + (m.ply + 1) : ''}`;
  v.innerHTML = `
    <div class="cab-vista"><a href="${verPartida}" class="btn-ico" aria-label="Volver">${ico('atras')}</a><h1 class="oculto">Ejercicio de partida</h1></div>
    <p class="ej-tema"><span class="pastilla-tema" style="--c:${b ? col(b.color) : 'var(--s-pa)'}"><i></i>${esc([b?.nombre, c?.titulo, esModelo(p) ? 'Partida modelo' : 'Mi partida'].filter(Boolean).join(' · '))}</span></p>
    <div class="ej-solo">${tarjetaEj(m, 0, c || null, `#/ejm/${id}`, { momento: { p } })}</div>
    <a class="tarjeta ver-todos" href="#/jugar?de=momento&id=${id}"><span><b>${ico('motor', 'peq')} ${esModelo(p) ? 'Jugar esta posición contra Stockfish' : 'Revancha contra Stockfish'}</b><small>Desde antes de la jugada: práctica, no cuenta para tu Elo</small></span>${ico('flecha', 'peq')}</a>
    <a class="tarjeta ver-todos" href="${verPartida}"><span><b>Ver la partida</b><small>${esModelo(p) ? jugadoresHtml(p, { enlaces: false }) : esc(`Tu partida contra ${p.rival || 'tu rival'}`)}</small></span>${ico('flecha', 'peq')}</a>
    ${c ? `<a class="tarjeta ver-todos" href="#/concepto/${c.id}"><span><b>Ver todos los de ${esc(c.titulo)}</b><small>${lista.length} ${lista.length === 1 ? 'ejemplo' : 'ejemplos'} · ${rev} ${rev === 1 ? 'revisado' : 'revisados'}</small></span>${ico('flecha', 'peq')}</a>` : ''}`;
  montarTarjetasEj(v, [m], c, () => vEjercicioMomento(v, id), 'momentos');
}
function vEjercicio(v, id) {
  const e = D.obtener('ejemplos', id);
  const c = e && !e.borrado_en && D.obtener('conceptos', e.concepto_id);
  if (!c) return ir('#/cuaderno-lista/ejercicios');
  const b = bloqueRaiz(c.bloque_id), lista = ejemplosDe(c.id).filter(x => !x.borrado_en);
  const n = lista.findIndex(x => x.id === id) + 1, rev = lista.filter(x => x.revisada_en).length;
  const otras = (e.otras_fichas || []).map(f => D.obtener('conceptos', f)).filter(x => x && !x.borrado_en);
  v.innerHTML = `
    <div class="cab-vista"><a href="#/concepto/${c.id}" class="btn-ico" aria-label="Volver">${ico('atras')}</a><h1 class="oculto">${esc(e.titulo || 'Ejercicio')}</h1></div>
    <p class="ej-tema"><span class="pastilla-tema" style="--c:${b ? col(b.color) : 'var(--suave)'}"><i></i>${esc([b?.nombre, c.titulo].filter(Boolean).join(' · '))}</span></p>
    <div class="ej-solo">${tarjetaEj(e, n, c, `#/ej/${id}`)}</div>
    <a class="tarjeta ver-todos" href="#/jugar?de=ejemplo&id=${id}"><span><b>${ico('motor', 'peq')} Jugar esta posición contra Stockfish</b><small>Práctica desde la pregunta: no cuenta para tu Elo</small></span>${ico('flecha', 'peq')}</a>
    <a class="tarjeta ver-todos" href="#/concepto/${c.id}"><span><b>Ver todos los de ${esc(c.titulo)}</b><small>${lista.length} ${lista.length === 1 ? 'ejemplo' : 'ejemplos'} · ${rev} ${rev === 1 ? 'revisado' : 'revisados'}</small></span>${ico('flecha', 'peq')}</a>
    ${otras.map(o => `<a class="tarjeta ver-todos" href="#/concepto/${o.id}"><span><b>También en ${esc(o.titulo)}</b><small>Ver todos los de ${esc(o.titulo)}</small></span>${ico('flecha', 'peq')}</a>`).join('')}`;
  montarTarjetasEj(v, [e], c, () => vEjercicio(v, id));
}

// ---------------------------------------------------------------------
//  EDITAR / NUEVA FICHA
// ---------------------------------------------------------------------
function opcionesBloque(actual) {
  const activos = bloquesActivos();
  const raiz = bloqueRaiz(actual);
  if (raiz && !activos.find(b => b.id === raiz.id)) activos.push(raiz);
  return `<option value="">Bandeja (sin clasificar)</option>` +
    activos.map(b => `<option value="${b.id}" ${raiz && raiz.id === b.id ? 'selected' : ''}>${esc(b.nombre)}${b.activo ? '' : ' (en reserva)'}</option>`).join('');
}
function opcionesTema(bloqueId, actual) {
  if (!bloqueId) return '';
  const temas = temasDe(bloqueId, true);
  const t = actual && D.obtener('bloques', actual);
  if (t && t.padre_id === bloqueId && !temas.find(x => x.id === t.id)) temas.push(t);
  return `<option value="">Sin tema</option>` + temas.map(x => `<option value="${x.id}" ${actual === x.id ? 'selected' : ''}>${esc(x.nombre)}</option>`).join('');
}

function vEditarConcepto(v, id, q) {
  editando = true;
  const nuevo = id === 'nuevo';
  const c = nuevo ? { titulo: '', principio: '', explicacion: '', etiquetas: [], practica_lichess: '', bloque_id: null } : D.obtener('conceptos', id);
  if (!c) return ir('#/conceptos');
  if (nuevo && q.get('bloque') && q.get('bloque') !== 'bandeja') c.bloque_id = q.get('bloque');
  if (nuevo && q.get('titulo')) c.titulo = q.get('titulo');
  const pregunta = nuevo && q.get('pregunta') && D.obtener('preguntas_maestro', q.get('pregunta'));
  if (pregunta) {
    c.titulo = (pregunta.texto || '').split('\n')[0].slice(0, 120);
    c.explicacion = pregunta.respuesta || null;
    c.clase_id = pregunta.clase_id || null;
  }
  const nota = nuevo && q.get('nota') && D.obtener('notas_rapidas', q.get('nota'));
  if (nota) {
    const lineas = (nota.texto || '').split('\n');
    c.titulo = lineas[0].slice(0, 120);
    c.explicacion = lineas.slice(1).join('\n').trim() || null;
    c.clase_id = nota.clase_id || null;
  }
  if (nuevo && !nota) c.clase_id = q.get('clase') || claseDeHoy()?.id || null;
  const clasesOrd = D.lista('clases').sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
  const raiz = bloqueRaiz(c.bloque_id);
  const temaId = c.bloque_id && D.obtener('bloques', c.bloque_id)?.padre_id ? c.bloque_id : '';
  const relIds = new Set(nuevo ? [] : relacionados(id).map(r => r.id));
  const otros = conceptos().filter(x => x.id !== id).sort((a, b) => a.titulo.localeCompare(b.titulo, 'es'));
  v.innerHTML = `
    <div class="cab-vista">
      <a href="${nuevo ? 'javascript:history.back()' : '#/concepto/' + id}" class="btn-ico" aria-label="Cancelar">${ico('atras')}</a>
      <h1>${nuevo ? 'Nueva ficha' : 'Editar ficha'}</h1>
    </div>
    <form id="f-concepto" class="form">
      <label>Nombre del concepto <small>el título de la ficha</small><input name="titulo" required maxlength="120" placeholder="Enfilada" value="${esc(c.titulo)}"></label>
      <div class="dos">
        <label>Bloque<select name="bloque">${opcionesBloque(c.bloque_id)}</select></label>
        <label>Tema<select name="tema" ${raiz ? '' : 'disabled'}>${opcionesTema(raiz?.id, temaId)}</select></label>
      </div>
      <p class="nota" id="aviso-tema" hidden>Este bloque no tiene temas activos. Puedes guardar la ficha sin tema, o activar sus temas en <a href="#/catalogo">Bloques</a>.</p>
      <label>Principio <small>la idea clave en una frase, la que te enseñó el maestro (opcional)</small>
        <input name="principio" maxlength="200" placeholder="Todo peón propio es un obstáculo" value="${esc(c.principio || '')}"></label>
      <label>Explicación <small>**negrita**, *cursiva* y listas empezando con «- »</small>
        <textarea name="explicacion" rows="7" placeholder="Lo que te explicó el maestro, con tus palabras">${esc(c.explicacion || '')}</textarea></label>
      <label>Etiquetas <small>separadas por comas</small>
        <input name="etiquetas" placeholder="medio juego, estructura" value="${esc((c.etiquetas || []).join(', '))}"></label>
      <label>Clase <small>en qué clase lo viste</small>
        <select name="clase"><option value="">Ninguna</option>${clasesOrd.map(k => `<option value="${k.id}" ${c.clase_id === k.id ? 'selected' : ''}>${fechaLarga(k.fecha)}${k.titulo ? ' · ' + esc(k.titulo) : ''}</option>`).join('')}</select></label>
      <label>Practicar en Lichess
        <select name="practica">${[...LICHESS_TEMAS, ...LICHESS_SECCIONES]
          .concat(c.practica_lichess && ![...LICHESS_TEMAS, ...LICHESS_SECCIONES].some(x => x[0] === c.practica_lichess) ? [[c.practica_lichess, c.practica_lichess]] : [])
          .map(([k, t]) => `<option value="${esc(k)}" ${c.practica_lichess === k ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
      ${otros.length ? `
        <fieldset class="rel"><legend>Relacionar con</legend>
          <input type="search" class="filtro-rel" placeholder="Filtrar fichas…">
          <div class="rel-lista">
            ${otros.map(o => `<label class="check"><input type="checkbox" value="${o.id}" ${relIds.has(o.id) ? 'checked' : ''}><span>${esc(o.titulo)}</span></label>`).join('')}
          </div>
        </fieldset>` : ''}
      ${c.original ? `<button class="btn" type="button" id="original">Recuperar el texto original de la biblioteca</button>` : ''}
      <div class="botones">
        <button class="btn primario" type="submit">Guardar</button>
        ${nuevo ? '' : `<button class="btn peligro" type="button" id="borrar">${ico('borrar', 'peq')} Borrar ficha</button>`}
      </div>
    </form>`;
  const f = v.querySelector('#f-concepto');
  // Mientras escribes el nombre: fichas parecidas que ya tienes (para no repetirlas)
  // y teoría de la biblioteca que aún no está en tu cuaderno
  const cajaBiblio = document.createElement('div');
  cajaBiblio.className = 'aviso-biblio parecidos'; cajaBiblio.hidden = true;
  f.titulo.closest('label').after(cajaBiblio);
  const buscarParecidos = () => {
    const texto = f.titulo.value.trim();
    const { fichas, biblio } = nombresParecidos(texto, nuevo ? null : id);
    const biblioUtil = biblio.filter(([, it]) => nuevo || !c.original);
    cajaBiblio.hidden = !fichas.length && !biblioUtil.length;
    if (cajaBiblio.hidden) return;
    cajaBiblio.innerHTML = `
      ${fichas.length ? `<p class="par-tit">${ico('conceptos', 'peq')} <span><b>Ya ${fichas.length === 1 ? 'tienes esta ficha' : 'tienes estas fichas'} en tu cuaderno</b> — ¿es alguna?</span></p>
        ${fichas.map(([, x]) => `<div class="par-fila"><span><b>${esc(x.titulo)}</b><small>${esc(ubicacion(x))}${x.origen === 'mdp' && !ejemplosDe(x.id).length ? ' · de la biblioteca, por trabajar' : ''}</small></span>
          <a class="btn peq" href="#/concepto/${x.id}" data-salir>Abrirla</a></div>`).join('')}` : ''}
      ${biblioUtil.length ? `<p class="par-tit">${ico('libro', 'peq')} <span><b>En la biblioteca</b> (aún no en tu cuaderno)</span></p>
        ${biblioUtil.map(([, it]) => `<div class="par-fila"><span><b>${esc(it.titulo)}</b><small>${esc(it.bloque)} · ${esc(it.tema)}</small></span>
          <button type="button" class="btn peq" data-usar="${it.id}">Usar su teoría</button></div>`).join('')}` : ''}
      <p class="nota">Si es otra cosa, sigue y guarda tu ficha nueva.</p>`;
  };
  f.titulo.addEventListener('input', buscarParecidos);
  cajaBiblio.addEventListener('click', e => {
    if (e.target.closest('[data-salir]')) { editando = false; return; }
    const it = biblioItem(e.target.closest('[data-usar]')?.dataset.usar);
    if (!it) return;
    if (f.principio.value.trim() || f.explicacion.value.trim()) {
      if (!confirm('Ya has escrito principio o explicación. ¿Sustituirlos por la teoría de la biblioteca?')) return;
    }
    f.titulo.value = it.titulo; f.principio.value = it.principio; f.explicacion.value = it.explicacion;
    if (!f.practica.value) f.practica.value = it.lichess || '';
    c.original = { id: it.id, titulo: it.titulo, principio: it.principio, explicacion: it.explicacion };
    c.pista = c.pista || it.pista;
    cajaBiblio.hidden = true;
    aviso('Teoría de la biblioteca añadida. Puedes cambiarla a tu manera.');
  });
  buscarParecidos();
  const avisoTema = () => { v.querySelector('#aviso-tema').hidden = !f.bloque.value || temasDe(f.bloque.value, true).length > 0; };
  f.bloque.addEventListener('change', () => {
    f.tema.innerHTML = opcionesTema(f.bloque.value, '');
    f.tema.disabled = !f.bloque.value;
    avisoTema();
  });
  avisoTema();
  v.querySelector('.filtro-rel')?.addEventListener('input', e => {
    const t = norm(e.target.value);
    v.querySelectorAll('.rel-lista .check').forEach(l => { l.hidden = t && !norm(l.textContent).includes(t); });
  });
  protegerSalida(v);
  f.addEventListener('submit', async e => {
    e.preventDefault();
    if (nuevo) {
      const [n, igual] = nombresParecidos(f.titulo.value.trim(), null).fichas[0] || [];
      if (igual && n <= 2 && !confirm(`Ya tienes «${igual.titulo}» en tu cuaderno (${ubicacion(igual)}). ¿Crear otra ficha igualmente?`)) return;
    }
    Object.assign(c, {
      titulo: f.titulo.value.trim(),
      bloque_id: f.tema.value || f.bloque.value || null,
      principio: f.principio.value.trim() || null,
      explicacion: f.explicacion.value.trim() || null,
      etiquetas: f.etiquetas.value.split(',').map(s => s.trim()).filter(Boolean),
      practica_lichess: f.practica.value || null,
      clase_id: f.clase.value || null,
    });
    if (c.revisada_en) c.revisada_en = R.hoyISO();   // revisada: sigue revisada, con la fecha al día
    delete c.de_serie;   // (regalo) al editarla, la ficha ya es tuya
    const guardado = await D.guardar('conceptos', c);
    if (nota) { nota.procesada = true; await D.guardar('notas_rapidas', nota); }
    if (pregunta && pregunta.pgn && !ejemplosDe(guardado.id).length)
      await D.guardar('ejemplos', { concepto_id: guardado.id, titulo: 'De mi pregunta al maestro', fen_inicial: pregunta.fen || dePgn(pregunta.pgn).fen0, pgn: pregunta.pgn, orientacion: 'white', orden: 0 });
    // Enlaces entre fichas (se guarda un único enlace por pareja)
    const marcados = new Set([...v.querySelectorAll('.rel-lista input:checked')].map(i => i.value));
    for (const o of otros) {
      const [a, b] = [guardado.id, o.id].sort();
      const existe = D.buscarFila('enlaces_conceptos', x => x.concepto_a === a && x.concepto_b === b);
      const activo = existe && !existe.borrado_en;
      if (marcados.has(o.id) && !activo) await D.guardar('enlaces_conceptos', Object.assign(existe || { concepto_a: a, concepto_b: b }, { borrado_en: null }));
      if (!marcados.has(o.id) && activo) await D.borrar('enlaces_conceptos', existe.id);
    }
    editando = false;
    aviso(nuevo ? 'Ficha guardada. Ahora puedes añadirle ejemplos en el tablero.' : 'Ficha guardada');
    ir('#/concepto/' + guardado.id);
  });
  v.querySelector('#original')?.addEventListener('click', () => {
    if (!confirm('¿Sustituir el texto por el original de la biblioteca? Tus cambios en el texto se perderán al guardar.')) return;
    const o = c.original;
    f.titulo.value = o.titulo || ''; f.principio.value = o.principio || ''; f.explicacion.value = o.explicacion || '';
    aviso('Texto original recuperado. Pulsa Guardar para quedártelo.');
  });
  v.querySelector('#borrar')?.addEventListener('click', async () => {
    if (!confirm(`¿Borrar la ficha «${c.titulo}» y sus ejemplos?`)) return;
    for (const ej of ejemplosDe(id)) await D.borrar('ejemplos', ej.id);
    await D.borrar('conceptos', id);
    editando = false;
    aviso('Ficha borrada');
    ir(raiz ? '#/bloque/' + raiz.id : '#/bloque/bandeja');
  });
}

// ---------------------------------------------------------------------
//  EDITOR DE EJEMPLO (tablero)
// ---------------------------------------------------------------------
function pedirPromocion(color) {
  return new Promise(ok => {
    const d = document.createElement('div');
    d.className = 'modal';
    d.innerHTML = `<div class="modal-caja"><p>Coronar en…</p><div class="promo cg-wrap">
      ${['q', 'r', 'b', 'n'].map(p => `<button data-p="${p}"><piece class="${{ q: 'queen', r: 'rook', b: 'bishop', n: 'knight' }[p]} ${color}"></piece></button>`).join('')}
      </div><button class="btn" data-p="">Cancelar</button></div>`;
    d.addEventListener('click', e => {
      const b = e.target.closest('[data-p]');
      if (!b && e.target !== d) return;
      d.remove(); ok(b ? b.dataset.p : '');
    });
    document.body.appendChild(d);
  });
}

// ---------------------------------------------------------------------
//  PEGAR: un FEN (posición), un PGN (jugadas, en notación inglesa o española)
//  o un enlace de Lichess (partida, estudio o tablero de análisis) → ejemplo
// ---------------------------------------------------------------------
function ejemploDesdeFen(texto) {
  const p = texto.trim().split(/\s+/);
  const def = ['w', '-', '-', '0', '1'];
  const fen = [p[0], ...def.map((d, i) => p[i + 1] || d)].join(' ');
  const err = validarFen(fen);
  if (err) throw new Error('Ese FEN no es una posición válida: ' + err);
  return ejemploVacio(fen);
}
function ejemploDesdePgn(texto) {
  const [p] = PA.separarPgn(texto);
  const pgn = p ? (p.cab.FEN ? `[FEN "${p.cab.FEN}"]\n` : '') + p.cuerpo : texto;
  const ej = leerPgn(pgn);
  if (!ej || (!ej.jugadas.length && !(p && p.cab.FEN))) throw new Error('No he encontrado jugadas ni posición en lo que has pegado.');
  return ej;
}
// Donde se pega un PGN también se puede cargar un archivo .pgn: con el botón
// «Elegir archivo .pgn» o arrastrándolo encima (Safari, si no, escribe su ruta)
const AREAS_PGN = 'textarea#pg-txt, textarea#pgn-txt, #f-imp textarea, #f-pegar textarea';
function aceptarArchivoPgn(area) {
  if (area.dataset.archivo) return;
  area.dataset.archivo = '1';
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'btn peq archivo-pgn';
  btn.innerHTML = `${ico('subir', 'peq')} Elegir archivo .pgn`;
  const input = Object.assign(document.createElement('input'), { type: 'file', accept: '.pgn,.txt,text/plain,application/x-chess-pgn', hidden: true });
  area.after(btn, input);
  const leer = async f => {
    if (!f) return;
    area.value = await f.text();
    area.dispatchEvent(new Event('input', { bubbles: true }));
    aviso(`Archivo cargado: ${f.name}`);
  };
  btn.addEventListener('click', e => { e.preventDefault(); input.click(); });
  input.addEventListener('change', () => { leer(input.files[0]); input.value = ''; });
  area.addEventListener('dragover', e => { if ([...(e.dataTransfer?.types || [])].includes('Files')) { e.preventDefault(); area.classList.add('soltar'); } });
  area.addEventListener('dragleave', () => area.classList.remove('soltar'));
  area.addEventListener('drop', e => {
    area.classList.remove('soltar');
    const f = e.dataTransfer?.files?.[0];
    if (f) { e.preventDefault(); leer(f); }
  });
}
function vigilarPgn(vista) {
  const buscar = () => vista.querySelectorAll(AREAS_PGN).forEach(aceptarArchivoPgn);
  new MutationObserver(buscar).observe(vista, { childList: true, subtree: true });
}
// ¿Lo pegado es solo un enlace de Lichess? (un PGN de Lichess también lleva enlaces en
// sus cabeceras [Site "…"], y entonces hay que leer el PGN, no descargar nada)
const soloEnlaceLichess = t => /^\s*https?:\/\/(?:www\.)?lichess\.org\/\S+\s*$/.test(String(t || ''));
// El PGN de una partida o de un estudio (o capítulo) de Lichess a partir de su enlace
async function pgnDeLichess(texto) {
  const u = decodeURIComponent((String(texto).match(/https?:\/\/(?:www\.)?lichess\.org\/\S+/) || [''])[0]);
  const estudio = u.match(/lichess\.org\/(?:api\/)?study\/([A-Za-z0-9]{8})(?:\/([A-Za-z0-9]{8}))?/);   // también el enlace de descarga (api/study/….pgn)
  const partida = !estudio && PA.idDeLichess(u);
  const pedir = estudio ? `https://lichess.org/api/study/${estudio[1]}${estudio[2] ? '/' + estudio[2] : ''}.pgn?clocks=false`
    : partida ? `https://lichess.org/game/export/${partida}?clocks=false&evals=false` : null;
  if (!pedir) throw new Error('No reconozco ese enlace de Lichess. Pega su PGN.');
  let r = null;
  try { r = await fetch(pedir, { headers: { Accept: 'application/x-chess-pgn' } }); } catch (e) { r = null; }
  if (!r || !r.ok) throw new Error('Lichess no ha dejado leer ese enlace desde aquí (o el estudio es privado). Copia allí el PGN («Compartir y exportar») y pégalo.');
  return r.text();
}
async function textoAEjemplo(texto) {
  const t = String(texto || '').trim();
  if (!t) throw new Error('Pega primero un FEN, un PGN o un enlace de Lichess.');
  const enlace = soloEnlaceLichess(t) && t.match(/https?:\/\/(?:www\.)?lichess\.org\/\S+/);
  if (enlace) {
    const u = decodeURIComponent(enlace[0]);
    const pgnEnUrl = u.match(/lichess\.org\/analysis\/pgn\/([^?#]+)/);
    if (pgnEnUrl) return ejemploDesdePgn(pgnEnUrl[1].replace(/_/g, ' '));
    const fenEnUrl = u.match(/lichess\.org\/(?:analysis|editor)\/(?:standard\/|fromPosition\/)?([^?#]+)/);
    if (fenEnUrl && fenEnUrl[1].split('/').length >= 8) return ejemploDesdeFen(fenEnUrl[1].replace(/_/g, ' '));
    return ejemploDesdePgn(await pgnDeLichess(u));
  }
  if (/^[pnbrqkPNBRQK1-8]+(\/[pnbrqkPNBRQK1-8]+){7}(\s|$)/.test(t)) return ejemploDesdeFen(t);
  return ejemploDesdePgn(t);
}
// «Crear ejemplo desde aquí» (desde una partida o una línea): eliges la ficha y si
// quieres las jugadas hasta esa posición o solo la posición; se abre el editor con ello.
// La ficha de las celadas convertidas en ejercicio: en Aperturas (en su tema de celadas, si lo hay)
async function fichaCeladas() {
  const ya = conceptos().find(c => norm(c.titulo) === norm('Celadas de apertura'));
  if (ya) return ya;
  const raiz = bloques().find(b => !b.padre_id && /apertura/.test(norm(b.nombre)));
  const tema = raiz && temasDe(raiz.id).find(t => /celada|trampa/.test(norm(t.nombre)));
  const c = { id: D.nuevoId(), titulo: 'Celadas de apertura', principio: 'Una jugada natural que pierde: apréndelas para tenderlas y, sobre todo, para no caer.',
    explicacion: '', etiquetas: [], bloque_id: (tema || raiz)?.id || null, creado_en: new Date().toISOString() };
  await D.guardar('conceptos', c);
  aviso('Creada la ficha «Celadas de apertura»');
  return c;
}
function crearEjemploDesde(ej, ply, color = 'white') {
  const fichas = [...conceptos()].sort((a, b) => (conceptoElegible(b) - conceptoElegible(a)) || a.titulo.localeCompare(b.titulo, 'es'));
  const d = document.createElement('div');
  d.className = 'modal hoja-abajo';
  d.innerHTML = `<div class="modal-caja termino crear-desde">
      <div class="t-cab"><b>Crear un ejemplo desde aquí</b></div>
      <p class="nota">${ply ? `Posición tras <b>${esc(etiquetaJ(ej, ply - 1))}</b>` : 'Posición inicial'}. ¿En qué ficha va?</p>
      <div class="segmento" id="cd-modo"><button class="on" data-m="jugadas">Con las jugadas hasta aquí</button><button data-m="posicion">Solo esta posición</button></div>
      <input type="search" id="cd-buscar" placeholder="Busca la ficha…" autocomplete="off">
      <div class="lista cd-lista">${fichas.map(c => `<button type="button" class="fila-c" data-c="${c.id}"><span class="fila-txt"><b>${esc(c.titulo)}</b><small>${esc(ubicacion(c))}</small></span>${ico('flecha', 'peq')}</button>`).join('') || '<p class="nada">Aún no tienes fichas: crea primero la ficha del concepto.</p>'}</div>
      <div class="botones"><button class="btn" data-cerrar>Cancelar</button></div>
    </div>`;
  let modo = 'jugadas';
  d.addEventListener('click', e => {
    if (e.target === d || e.target.closest('[data-cerrar]')) return d.remove();
    const m = e.target.closest('[data-m]');
    if (m) { modo = m.dataset.m; d.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', b === m)); return; }
    const f = e.target.closest('[data-c]');
    if (!f) return;
    const base = modo === 'posicion' ? ejemploVacio(ply ? ej.jugadas[ply - 1].fen : ej.fen0) : { ...ej, jugadas: ej.jugadas.slice(0, ply) };
    sessionStorage.setItem('mdp-borrador-ejemplo', aPgn(base));
    sessionStorage.setItem('mdp-borrador-color', color);
    d.remove();
    ir(`#/ejemplo/nuevo?concepto=${f.dataset.c}&borrador=1`);
  });
  d.querySelector('#cd-buscar').addEventListener('input', e => {
    const t = norm(e.target.value);
    d.querySelectorAll('.cd-lista [data-c]').forEach(b => { b.hidden = !!t && !norm(b.textContent).includes(t); });
  });
  document.body.appendChild(d);
}

const AYUDA_PEGAR = 'FEN: la posición (en Lichess, tablero de análisis o editor, campo «FEN»). PGN: las jugadas, en notación inglesa o española. Enlace: de una partida, un capítulo de estudio o el tablero de análisis de Lichess. De un PGN con variantes se toma la línea principal.';

// Pone delante de un ejercicio las jugadas de «fuente» que llevan a su posición de salida. null si no pasa por ella
// o si algo no cuadra (se rehace entero y se comprueba que no se ha perdido ninguna jugada)
function anteponer(ej, fuente) {
  const pos = f => String(f || '').split(' ').slice(0, 2).join(' '), ini = pos(ej.fen0);
  const k = (fuente?.jugadas || []).findIndex(j => pos(j.fen) === ini) + 1;
  if (!k) return null;
  const previas = fuente.jugadas.slice(0, k).map((j, n) => ({ san: j.san, uci: j.uci, fen: j.fen, comentario: n === k - 1 ? ej.comentario0 || '' : '', formas: n === k - 1 ? ej.formas0 || [] : [] }));
  try {
    const r = dePgn(aPgn({ ...ej, fen0: fuente.fen0, comentario0: '', formas0: [], jugadas: [...previas, ...ej.jugadas] }));
    const igual = r.jugadas.length === k + ej.jugadas.length && ej.jugadas.every((j, n) => r.jugadas[k + n].uci === j.uci && (r.jugadas[k + n].alt || []).length === (j.alt || []).length);
    return igual ? { ej: r, k, fuente } : null;
  } catch { return null; }
}
function buscarPrevias(ej, propio) {
  if (ej.fen0 === FEN_INICIAL) return null;
  const pos = f => String(f || '').split(' ').slice(0, 2).join(' '), ini = pos(ej.fen0);
  const mira = (pgn, donde) => { const x = leerRO(pgn); if (!x?.jugadas.some(j => pos(j.fen) === ini)) return null; const r = anteponer(ej, x); return r && { ...r, donde }; };
  for (const p of D.lista('partidas')) { if (p.borrado_en || J.esFreestyle(p)) continue; const r = mira(p.pgn, esModelo(p) ? `la partida modelo ${nombresModelo(p)}` : `tu partida contra ${p.rival || 'tu rival'}`); if (r) return r; }
  for (const a of aperturas()) for (const l of a.lineas || []) { const r = mira(l.pgn, `tu línea «${l.nombre || a.nombre}»`); if (r) return r; }
  for (const e of D.lista('ejemplos')) { if (e.borrado_en || e.id === propio) continue; const r = mira(e.pgn, `el ejemplo «${e.titulo || 'sin título'}»`); if (r) return r; }
  return null;
}
let propuesta = null;   // { ref, k, jugadas }: k, jugadas después de la pregunta
function ponerPropuesta(ej, id, preg) {
  const x = propuesta; propuesta = null;
  const j = x?.ref === id && ej.jugadas[preg + x.k]; if (!j) return false;
  if (!(j.alt || []).some(a => a[0]?.san === x.jugadas[0].san)) (j.alt ||= []).push(x.jugadas);
  setTimeout(() => aviso(`${verSan(x.jugadas[0].san)} está puesta como «otra jugada buena». Mírala y, si te convence, guarda.`), 0);
  return true;
}
function vEjemplo(v, id, q) {
  editando = true;
  const nuevo = id === 'nuevo';
  // Copia de otro ejemplo: todo igual que el original, pero aún sin guardar
  const original = nuevo && q.get('copia') ? D.obtener('ejemplos', q.get('copia')) : null;
  const fila = original ? { ...Object.fromEntries(Object.entries(original).filter(([k]) => !k.startsWith('_') && !['id', 'editado_en', 'actualizado_en', 'creado_en', 'borrado_en', 'revisada_en', 'orden'].includes(k))), titulo: `${original.titulo || 'Ejemplo'} (copia)` }
    : nuevo ? { concepto_id: q.get('concepto'), titulo: q.get('titulo') || '', orientacion: 'white', es_ejercicio: true } : D.obtener('ejemplos', id);
  if (!fila || !D.obtener('conceptos', fila.concepto_id)) return ir('#/conceptos');
  const concepto = D.obtener('conceptos', fila.concepto_id);
  // Desde otra pantalla («Crear ejemplo desde aquí») llega un borrador con la posición
  const borrador = nuevo && q.get('borrador') === '1' ? sessionStorage.getItem('mdp-borrador-ejemplo') : null;
  if (borrador) { sessionStorage.removeItem('mdp-borrador-ejemplo'); fila.orientacion = sessionStorage.getItem('mdp-borrador-color') || 'white'; }
  const ej = borrador ? dePgn(borrador) : nuevo && !original ? ejemploVacio() : dePgn(fila.pgn || `[FEN "${fila.fen_inicial}"]`);
  // Una jugada tuya igual de buena, propuesta al calcular: entra como «otra jugada buena» y tú decides
  const conPropuesta = !nuevo && ponerPropuesta(ej, id, fila.ply_pregunta || 0);
  let cambios = !!borrador || conPropuesta, orientacion = fila.orientacion || 'white';
  // Clases en las que se vio: la marca [%clase …] va en el PGN, pero aquí se elige con casillas
  const clasesIni = nuevo && !original ? [q.get('clase')].filter(Boolean) : idsClase(fila.pgn);
  const sinMarca = t => String(t || '').replace(/\s*\[%clase\s+[^\]]*\]/g, '').trim();
  ej.comentario0 = sinMarca(ej.comentario0); ej.jugadas.forEach(j => { j.comentario = sinMarca(j.comentario); });
  ej.pistas = { ...(fila.pistas || {}) };   // tus pistas escritas (fuera del PGN, que queda igual que en Lichess)
  let pregunta = fila.ply_pregunta || 0;   // jugada que es la pregunta del ejercicio (índice desde 0)
  // Si hay jugadas antes de la pregunta: de serie, empezar directamente en ella (como los puzzles de
  // Lichess); o, si lo eliges, jugarlas desde el principio
  let desdeInicio = (!nuevo || !!original) && fila.desde_inicio === true;
  v.innerHTML = `
    <div class="cab-vista ej-cab">
      <a href="#/concepto/${concepto.id}" class="btn-ico" aria-label="Volver" id="volver">${ico('atras')}</a>
      <div class="ej-tit"><h1>${original ? 'Copia del ejemplo' : nuevo ? 'Nuevo ejemplo' : 'Ejemplo'}</h1><small>${esc(concepto.titulo)}</small></div>
      <button class="btn-ico" id="ampliar" aria-label="Ampliar">${ico('ampliar')}</button>
      <button class="btn primario peq" id="guardar">Guardar</button>
    </div>
    <div id="editor" class="editor"></div>
    <div class="ej-pie">
      <details class="pegar-pgn"><summary>Pegar FEN, PGN o enlace de Lichess</summary>
        <p class="nota">${AYUDA_PEGAR}</p>
        <textarea id="pg-txt" rows="3" placeholder="r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3"></textarea>
        <button type="button" class="btn peq" id="pg-cargar">Cargar en el tablero</button></details>
      <label class="form solo"><span>Título del ejemplo <small>opcional</small></span>
        <input id="ej-titulo" maxlength="120" placeholder="Bloqueo del peón aislado con el caballo" value="${esc(fila.titulo || '')}"></label>
      <label class="form solo"><span>Ficha <small>donde va este ejemplo</small></span>
        <select id="ej-ficha">${conceptos().sort((a, b) => a.titulo.localeCompare(b.titulo, 'es')).map(c => `<option value="${c.id}"${c.id === concepto.id ? ' selected' : ''}>${esc(c.titulo)}</option>`).join('')}</select></label>
      ${selectorClases(clasesIni)}
      ${selectorTambien(fila.otras_fichas || [], concepto.id)}
      <label class="check"><input type="checkbox" id="ej-ejercicio" ${fila.es_ejercicio ? 'checked' : ''}><span>Usar como ejercicio de repaso <small>— como un puzzle: tú juegas y la app contesta</small></span></label>
      <div class="ej-panel" id="ej-panel"${fila.es_ejercicio ? '' : ' hidden'}>
        <div class="ej-preg" id="ej-preg-txt"></div>
        <button type="button" class="btn peq" id="ej-marcar"></button>
        <label class="form solo"><span>Tu pregunta <small>opcional</small></span>
          <input id="ej-enunciado" maxlength="160" value="${esc(fila.enunciado || '')}"></label>
        <div class="ej-antes" id="ej-antes" hidden>
          <p class="ej-antes-tit" id="ej-antes-tit"></p>
          <label class="check"><input type="radio" name="ej-modo" value="directo"><span><b>Empezar en la pregunta</b> <small>— como los puzzles de Lichess: la app hace la última jugada del rival y juegas tú</small></span></label>
          <label class="check"><input type="radio" name="ej-modo" value="jugar"><span><b>Jugarlas desde el principio</b> <small>— juegas tus jugadas y la app las del rival hasta llegar a la pregunta</small></span></label>
        </div>
        <details class="ej-previas" id="ej-previas"><summary>Añadir jugadas anteriores <small>para previsualizarlas</small></summary>
          <p class="nota">Las jugadas que llevaron a esta posición. Se ponen delante: la pregunta, la solución y tus comentarios no cambian.</p>
          <button type="button" class="btn peq" id="prev-buscar">${ico('buscar', 'peq')} Buscarlas en mis partidas y líneas</button>
          <p class="nota aviso-prev" id="prev-res" hidden></p>
          <label class="form solo"><span>O pega la partida <small>PGN o enlace de Lichess que pase por esta posición</small></span>
            <textarea id="prev-txt" rows="3" placeholder="1. e4 e5 2. Nf3 Nc6…"></textarea></label>
          <button type="button" class="btn peq" id="prev-cargar">Añadirlas</button></details>
      </div>
      ${nuevo ? '' : `<button class="btn peligro" id="borrar">${ico('borrar', 'peq')} Borrar este ejemplo</button>`}
    </div>`;
  // Añadir las jugadas de antes: se buscan en tus partidas, líneas y ejemplos, o en lo que pegues. Se ponen
  // delante sin tocar la solución, los comentarios, tus pistas ni el tick
  const ponerPrevias = r => {
    ed.cerrar();
    const k = r.ej.jugadas.length - ej.jugadas.length;
    const pistas = Object.fromEntries(Object.entries(ej.pistas || {}).map(([p, t]) => [String(+p + k), t]));
    Object.assign(ej, r.ej, { pistas });
    pregunta += k; cambios = true;
    montarEditor(); pintarPregunta();
    v.querySelector('#ej-previas').open = false;
    aviso(`${k} ${k === 1 ? 'jugada añadida' : 'jugadas añadidas'} antes. La pregunta es la misma: revísalo y guarda`);
  };
  const decirPrevias = t => { const x = v.querySelector('#prev-res'); x.textContent = t; x.hidden = !t; };
  v.querySelector('#prev-buscar').addEventListener('click', () => {
    const r = buscarPrevias(ej, nuevo ? null : fila.id);
    if (!r) return decirPrevias('Esta posición no sale en tus partidas, tus líneas ni tus otros ejemplos. Pega aquí debajo la partida.');
    const ult = r.fuente.jugadas.slice(Math.max(0, r.k - 6), r.k), f0 = fenAntes(r.fuente, Math.max(0, r.k - 6)).split(' ');
    if (confirm(`La he encontrado en ${r.donde}.\n\nÚltimas jugadas antes: ${textoSecuencia(ult, f0[1], +f0[5] || 1)}\n\n¿Las añado?`)) ponerPrevias(r);
  });
  v.querySelector('#prev-cargar').addEventListener('click', async () => {
    let fuente; try { fuente = await textoAEjemplo(v.querySelector('#prev-txt').value); } catch (err) { return decirPrevias(err.message); }
    const r = anteponer(ej, fuente);
    if (!r) return decirPrevias('Esas jugadas no pasan por la posición donde empieza el ejercicio. Comprueba que es la misma partida.');
    ponerPrevias(r);
  });
  if (q.get('previas') === '1') requestAnimationFrame(() => { const d = v.querySelector('#ej-previas'); if (d) { d.open = true; d.scrollIntoView({ block: 'center' }); } });
  // Panel del ejercicio: la pregunta es la jugada que estás viendo en el tablero
  const ladoEn = i => ((i <= 0 ? ej.fen0 : ej.jugadas[i - 1].fen).split(' ')[1] === 'b' ? 'negras' : 'blancas');
  const pintarPregunta = plyActual => {
    if (!v.querySelector('#ej-panel')) return;
    const p = Math.min(pregunta, Math.max(0, ej.jugadas.length - 1));
    const txt = v.querySelector('#ej-preg-txt'), btn = v.querySelector('#ej-marcar');
    const antes = v.querySelector('#ej-antes');
    antes.hidden = !p;
    if (p) {
      v.querySelector('#ej-antes-tit').innerHTML = `Hay <b>${p} ${p === 1 ? 'jugada' : 'jugadas'}</b> antes de la pregunta. Al entrenar:`;
      v.querySelectorAll('[name=ej-modo]').forEach(r => { r.checked = r.value === (desdeInicio ? 'jugar' : 'directo'); });
    }
    txt.innerHTML = ej.jugadas.length ? `
      <p><span class="ej-preg-etq">Pregunta</span> <b>${esc(etiquetaJ(ej, p))}</b> · juegan ${ladoEn(p)} <small>(solo lo ves tú: en la lista, con «?»)</small></p>
      <p><span class="ej-preg-etq">Empieza</span> ${!p ? 'en la posición inicial del ejemplo: la pregunta es la primera jugada' : desdeInicio ? 'desde el principio: juegas también las jugadas de antes' : 'directamente en la pregunta: la app hace antes la última jugada del rival (las de antes, en gris, se ven al terminar)'}</p>
      <p class="nota">Cuando aciertes, la app contesta con la jugada del rival y sigues hasta el final del ejemplo. <b>${textoCalculable(tuyasDesde(ej, p))}</b></p>`
      : '<p class="nota">Juega primero las jugadas en el tablero (modo Jugar).</p>';
    v.querySelector('#ej-enunciado').placeholder = `Juegan ${ladoEn(p)}. ${concepto.titulo}: ¿cuál es la mejor jugada?`;
    const n = plyActual ?? ed?.ply() ?? 0;
    if (ed?.enVariante?.()) { btn.disabled = true; btn.textContent = 'La pregunta se marca en la línea principal'; return; }
    btn.disabled = !n || n - 1 === p;
    btn.textContent = !n ? 'Para cambiar la pregunta, toca su jugada en la lista' : n - 1 === p ? `✓ ${etiquetaJ(ej, n - 1)} es la pregunta` : `Marcar ${etiquetaJ(ej, n - 1)} como pregunta`;
  };
  // En la lista de jugadas: la pregunta con «?» y las de antes en gris
  const marcas = () => (v.querySelector('#ej-ejercicio')?.checked && ej.jugadas.length
    ? { pregunta: Math.min(pregunta, ej.jugadas.length - 1), previas: !desdeInicio } : null);
  let ed;
  const montarEditor = () => {
    ed = crearEditor(v.querySelector('#editor'), ej, {
      orientacion,
      pedirPromocion,
      alCambiar: (_e, o) => { cambios = true; if (o) orientacion = o; },
      alPly: n => pintarPregunta(n),
      marcas,
      alternativas: true,   // «Otra jugada buena»
    });
  };
  montarEditor();
  pintarPregunta();
  // Pegar: se sustituye lo que hay en el tablero (el ejemplo es el mismo objeto)
  v.querySelector('#pg-cargar').addEventListener('click', async () => {
    let nuevoEj;
    try { nuevoEj = await textoAEjemplo(v.querySelector('#pg-txt').value); } catch (err) { return alert(err.message); }
    // ¿Son las mismas jugadas desde la misma posición? Entonces solo cambian comentarios y
    // dibujos: se conservan la pregunta, cómo empieza y la orientación del tablero
    const firma = e => `${e.fen0}|${e.jugadas.map(j => j.san).join(' ')}`;
    const mismas = ej.jugadas.length > 0 && firma(ej) === firma(nuevoEj);
    if (!mismas && (ej.jugadas.length || ej.fen0 !== FEN_INICIAL) && !confirm('Se sustituirá lo que hay ahora en el tablero. ¿Seguir?')) return;
    ed.cerrar();
    Object.assign(ej, nuevoEj);
    if (!mismas) pregunta = 0;
    cambios = true;
    montarEditor(); pintarPregunta();
    v.querySelector('.pegar-pgn').open = false;
    aviso(mismas ? 'Comentarios y dibujos actualizados; la pregunta sigue donde estaba'
      : nuevoEj.jugadas.length ? `${nuevoEj.jugadas.length} jugadas cargadas: la primera es la pregunta` : 'Posición cargada');
  });
  v.querySelector('#ej-marcar').addEventListener('click', () => {
    pregunta = ed.ply() - 1; cambios = true; ed.repintar();
    if (pregunta > 0) { aviso('Hay jugadas antes de la pregunta: elige debajo cómo empezar'); v.querySelector('#ej-antes').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  });
  v.querySelector('#ej-enunciado').addEventListener('input', () => { cambios = true; });
  v.querySelectorAll('[name=ej-modo]').forEach(r => r.addEventListener('change', () => { desdeInicio = r.value === 'jugar'; cambios = true; ed.repintar(); }));
  limpiezas.push(() => ed.cerrar());
  // «Ampliar»: oculta cabecera, barra inferior y título para dejar sitio al tablero
  const ampliar = v.querySelector('#ampliar');
  const ponerEnfoque = (si, guardarEleccion) => {
    document.body.classList.toggle('enfoque', si);
    ampliar.setAttribute('aria-label', si ? 'Reducir' : 'Ampliar');
    ampliar.querySelector('path').setAttribute('d', si ? P.reducir : P.ampliar);
    if (guardarEleccion) localStorage.setItem('mdp-enfoque', si ? '1' : '0');
    window.scrollTo(0, 0);
    ed.ajustar();
  };
  ampliar.addEventListener('click', () => ponerEnfoque(!document.body.classList.contains('enfoque'), true));
  // En el móvil se abre ampliado de serie; si lo cambias, se recuerda tu elección.
  const eleccion = localStorage.getItem('mdp-enfoque');
  ponerEnfoque(eleccion ? eleccion === '1' : window.innerWidth < 700, false);
  limpiezas.push(() => document.body.classList.remove('enfoque'));
  v.querySelector('#ej-titulo').addEventListener('input', () => { cambios = true; });
  v.querySelectorAll('[name=sel-clase]').forEach(i => i.addEventListener('change', () => { cambios = true; }));
  montarTambien(v, () => { cambios = true; }, v.querySelector('#ej-ficha'));
  v.querySelector('#ej-ejercicio').addEventListener('change', e => { cambios = true; v.querySelector('#ej-panel').hidden = !e.target.checked; ed.repintar(); });
  // Una copia sin cambios no se guarda: al salir se avisa y, si guardas, también
  const AVISO_COPIA = 'La copia no tiene cambios: es igual que el original. Si sales ahora, no se guarda (así no tendrás ejemplos repetidos).\n\n¿Salir sin guardar? (Cancelar: seguir editando)';
  const copiaIgual = () => original && conMarcasClase(aPgn(ej), clasesElegidas(v)) === original.pgn
    && v.querySelector('#ej-ejercicio').checked === !!original.es_ejercicio && Math.min(pregunta, Math.max(0, ej.jugadas.length - 1)) === (original.ply_pregunta || 0)
    && (v.querySelector('#ej-enunciado').value.trim() || null) === (original.enunciado || null)
    && JSON.stringify(ej.pistas || {}) === JSON.stringify(original.pistas || {});
  protegerSalida(v, () => cambios || !!original, () => (copiaIgual() ? AVISO_COPIA : null));
  // «Elegir la pregunta» (desde la ficha): se marca como ejercicio y se abre la parte de la pregunta
  if (q.get('pregunta') === '1' && !fila.es_ejercicio) {
    const casilla = v.querySelector('#ej-ejercicio');
    casilla.checked = true; casilla.dispatchEvent(new Event('change'));
    aviso('Ve con el tablero a la jugada que será la pregunta y pulsa «Marcar … como pregunta»');
    requestAnimationFrame(() => v.querySelector('#ej-panel')?.scrollIntoView({ block: 'center' }));
  }
  if (original) v.querySelector('.ej-cab').insertAdjacentHTML('afterend', `<p class="aviso-copia">Es una <b>copia</b> de «${esc(original.titulo || 'Ejemplo')}». Cambia lo que quieras (por ejemplo, la respuesta del rival) y guárdala. Si no cambias nada, no se guarda.</p>`);
  v.querySelector('#guardar').addEventListener('click', async () => {
    const err = ed.confirmar();
    if (err) return alert(err);
    if (copiaIgual()) { if (confirm(AVISO_COPIA)) { editando = false; ir('#/concepto/' + concepto.id); } return; }
    const comoEjercicio = v.querySelector('#ej-ejercicio').checked;
    if (comoEjercicio && !ej.jugadas.length) return alert('Para usarlo como ejercicio, juega en el tablero al menos la jugada que será la pregunta.');
    Object.assign(fila, {
      titulo: v.querySelector('#ej-titulo').value.trim() || null,
      es_ejercicio: comoEjercicio,
      ply_pregunta: Math.min(pregunta, Math.max(0, ej.jugadas.length - 1)),
      enunciado: v.querySelector('#ej-enunciado').value.trim() || null,
      desde_inicio: desdeInicio,
      fen_inicial: ej.fen0,
      pgn: conMarcasClase(aPgn(ej), clasesElegidas(v)),
      orientacion,
    });
    // La ficha principal (se puede cambiar: el ejercicio se va con todo lo suyo)
    const ficha = v.querySelector('#ej-ficha').value || concepto.id;
    if (ficha !== fila.concepto_id) { fila.concepto_id = ficha; if (!nuevo) fila.orden = ejemplosDe(ficha).length; }
    const otras = tambienElegidas(v, ficha);
    if (otras.length || fila.otras_fichas) fila.otras_fichas = otras;
    const pistas = Object.fromEntries(Object.entries(ej.pistas || {}).filter(([k, t]) => +k < ej.jugadas.length && String(t).trim()).map(([k, t]) => [k, String(t).trim()]));
    if (Object.keys(pistas).length || fila.pistas) fila.pistas = pistas;
    if (nuevo) fila.orden = ejemplosDe(fila.concepto_id).length;
    if (fila.revisada_en) fila.revisada_en = R.hoyISO();
    await D.guardar('ejemplos', fila);
    editando = false;
    aviso('Ejemplo guardado');
    ir(enPausa() || (nuevo ? `#/concepto/${fila.concepto_id}?ej=${fila.id}` : volverTras(`#/concepto/${fila.concepto_id}?ej=${fila.id}`)));   // su grupo, abierto y a la vista
  });
  v.querySelector('#borrar')?.addEventListener('click', async () => {
    if (!confirm('¿Borrar este ejemplo?')) return;
    await D.borrar('ejemplos', fila.id);
    editando = false;
    if (enPausa()) return ir(enPausa());
    const antes = volverTras('#/concepto/' + concepto.id);
    ir(antes.startsWith('#/ej/') ? '#/concepto/' + concepto.id : antes);
  });
}

// ---------------------------------------------------------------------
//  CATÁLOGO DE BLOQUES Y TEMAS (activar, renombrar, ordenar, crear…)
// ---------------------------------------------------------------------
function vCatalogo(v, _id, q) {
  editando = true;
  if (REGALO && !ajustes().catalogoVisto) guardarAjustes({ catalogoVisto: true });   // «Elige tus bloques y temas»: hecho
  const abiertos = new Set(q.get('abrir') ? [q.get('abrir')] : []);
  // Fichas que verás al abrir el bloque: las de sus temas activos y las sueltas
  const nVisibles = id => { const act = new Set(temasDe(id, true).map(t => t.id)); return conceptosDeBloque(id).filter(c => c.bloque_id === id || act.has(c.bloque_id)).length; };
  const verlas = fila => ({ texto: 'Verlas', href: fila.padre_id ? `#/bloque/${fila.padre_id}?tema=${fila.id}` : `#/bloque/${fila.id}` });
  const pintarCat = () => {
    const lista = bloques();
    v.innerHTML = `
      <div class="cab-vista"><a href="#/conceptos" class="btn-ico">${ico('atras')}</a><h1>Bloques y temas</h1></div>
      <div class="tarjeta guia">
        <p><b>Cómo se ordena tu cuaderno:</b> <span class="ruta-guia">Bloque → Tema → Ficha</span></p>
        <p>Ejemplo: <b>Táctica</b> → <b>Motivos tácticos</b> → <b>Enfilada</b>. Los bloques y los temas son las carpetas; las fichas, tus apuntes.</p>
        <p>Activa (interruptor verde) lo que vayas a usar. Lo que está en reserva no se pierde: queda guardado, sin estorbar. Toca un bloque para ver y activar sus temas.</p>
      </div>
      ${lista.length < 9 ? `<button class="btn anadir-cat" data-acc="catalogo">${ico('mas', 'peq')} Añadir lo que falte del catálogo (9 bloques y 40 temas)</button>` : ''}
      ${lista.map((b, i) => {
        const temas = temasDe(b.id);
        const abierto = abiertos.has(b.id);
        return `
        <section class="cat${abierto ? ' abierto' : ''}${b.activo ? '' : ' reserva'}" data-id="${b.id}" style="--c:${col(b.color)}">
          <div class="cat-cab">
            <button class="cat-nom" data-acc="abrir"><span class="bl-ico">${ico(b.icono)}</span>
              <span><b>${esc(b.nombre)}</b><small>${temas.filter(t => t.activo).length}/${temas.length} temas activos · ${conceptosDeBloque(b.id).length} fichas</small></span></button>
            <label class="interruptor" aria-label="Activo"><input type="checkbox" data-acc="activo" data-id="${b.id}" ${b.activo ? 'checked' : ''}><span></span></label>
          </div>
          ${b.activo ? `<a class="cat-ir" href="#/bloque/${b.id}">Ver sus ${nVisibles(b.id)} fichas ${ico('flecha', 'peq')}</a>` : ''}
          ${abierto ? `
          <div class="cat-cuerpo">
            <div class="temas">
              ${temas.map((t, j) => `
                <div class="tema${t.activo ? '' : ' reserva'}">
                  <input class="tema-nom" data-acc="nombre" data-id="${t.id}" value="${esc(t.nombre)}" aria-label="Nombre del tema">
                  <button class="btn-ico peq" data-acc="subir" data-id="${t.id}" ${j ? '' : 'disabled'} aria-label="Subir">${ico('arriba')}</button>
                  <button class="btn-ico peq" data-acc="borrar" data-id="${t.id}" aria-label="Borrar tema">${ico('borrar')}</button>
                  ${b.activo && t.activo ? `<a class="tema-ir" href="#/bloque/${b.id}?tema=${t.id}" aria-label="Ver las fichas de ${esc(t.nombre)}">${conceptos().filter(c => c.bloque_id === t.id).length} fichas ${ico('flecha', 'peq')}</a>` : ''}
                  <label class="interruptor peq"><input type="checkbox" data-acc="activo" data-id="${t.id}" ${t.activo ? 'checked' : ''}><span></span></label>
                </div>`).join('')}
              <form class="tema nuevo" data-acc="nuevo-tema"><input name="n" placeholder="Nuevo tema…"><button class="btn peq">Añadir</button></form>
            </div>
            <div class="cat-ajustes">
              <label>Nombre del bloque<input data-acc="nombre" data-id="${b.id}" value="${esc(b.nombre)}"></label>
              <label>Descripción<input data-acc="descripcion" data-id="${b.id}" value="${esc(b.descripcion || '')}" placeholder="Opcional"></label>
              <div class="paleta-col">${Object.keys(COLORES).map(k => `<button data-acc="color" data-v="${k}" style="--c:${COLORES[k]}" class="${b.color === k ? 'on' : ''}" aria-label="${k}"></button>`).join('')}</div>
              <div class="paleta-ico">${ICONOS_BLOQUE.map(k => `<button data-acc="icono" data-v="${k}" class="${b.icono === k ? 'on' : ''}">${ico(k)}</button>`).join('')}</div>
              <div class="fila-btn">
                <button class="btn peq" data-acc="mover" data-d="-1" ${i ? '' : 'disabled'}>${ico('arriba', 'peq')} Subir</button>
                <button class="btn peq" data-acc="mover" data-d="1" ${i < lista.length - 1 ? '' : 'disabled'}>${ico('abajo', 'peq')} Bajar</button>
                <button class="btn peq peligro" data-acc="borrar-bloque">${ico('borrar', 'peq')} Borrar bloque</button>
              </div>
            </div>
          </div>` : ''}
        </section>`;
      }).join('')}
      <form class="tarjeta nuevo-bloque" id="nuevo-bloque">
        <label>Crear un bloque nuevo<input name="n" placeholder="Por ejemplo: Partidas de grandes maestros"></label>
        <button class="btn">Crear</button>
      </form>`;
  };
  const reordenar = async (lista, item, d) => {
    const i = lista.indexOf(item), j = i + d;
    if (j < 0 || j >= lista.length) return;
    [lista[i], lista[j]] = [lista[j], lista[i]];
    for (let k = 0; k < lista.length; k++) if (lista[k].orden !== k + 1) { lista[k].orden = k + 1; await D.guardar('bloques', lista[k]); }
  };
  v.addEventListener('click', async e => {
    const el = e.target.closest('[data-acc]');
    if (!el || el.tagName === 'INPUT' || el.tagName === 'FORM') return;
    const sec = el.closest('.cat');
    const b = sec && D.obtener('bloques', sec.dataset.id);
    const acc = el.dataset.acc;
    if (acc === 'catalogo') {
      if (!navigator.onLine) return aviso('Necesitas conexión para traer el catálogo');
      el.disabled = true; el.textContent = 'Trayendo el catálogo…';
      try {
        await D.sincronizar({ forzar: true });
        const n = await D.sembrarCatalogo();
        await D.sincronizar({ forzar: true });
        aviso(n ? `Añadidos ${n} bloques y temas, en reserva` : 'Ya tenías todo el catálogo');
      } catch (err) { aviso('No se pudo: ' + err.message); }
    }
    if (acc === 'abrir') { abiertos.has(b.id) ? abiertos.delete(b.id) : abiertos.add(b.id); }
    if (acc === 'color') { b.color = el.dataset.v; await D.guardar('bloques', b); for (const t of temasDe(b.id)) { t.color = b.color; await D.guardar('bloques', t); } }
    if (acc === 'icono') { b.icono = el.dataset.v; await D.guardar('bloques', b); }
    if (acc === 'mover') await reordenar(bloques(), b, +el.dataset.d);
    if (acc === 'subir') { const t = D.obtener('bloques', el.dataset.id); await reordenar(temasDe(b.id), t, -1); }
    if (acc === 'borrar') {
      const t = D.obtener('bloques', el.dataset.id);
      const fichas = conceptos().filter(c => c.bloque_id === t.id);
      if (!confirm(fichas.length ? `El tema «${t.nombre}» tiene ${fichas.length} fichas. Pasarán al bloque, sin tema. ¿Borrar el tema?` : `¿Borrar el tema «${t.nombre}»?`)) return;
      for (const c of fichas) { c.bloque_id = b.id; await D.guardar('conceptos', c); }
      await D.borrar('bloques', t.id);
    }
    if (acc === 'borrar-bloque') {
      const fichas = conceptosDeBloque(b.id);
      if (!confirm(fichas.length ? `«${b.nombre}» tiene ${fichas.length} fichas. Pasarán a la Bandeja. ¿Borrar el bloque y sus temas?` : `¿Borrar el bloque «${b.nombre}» y sus temas?`)) return;
      for (const c of fichas) { c.bloque_id = null; await D.guardar('conceptos', c); }
      for (const t of temasDe(b.id)) await D.borrar('bloques', t.id);
      await D.borrar('bloques', b.id);
    }
    pintarCat();
  });
  v.addEventListener('change', async e => {
    const el = e.target;
    const acc = el.dataset.acc;
    const fila = el.dataset.id && D.obtener('bloques', el.dataset.id);
    if (!fila) return;
    if (acc === 'activo') {
      fila.activo = el.checked;
      await D.guardar('bloques', fila);
      if (!fila.padre_id && el.checked && !temasDe(fila.id).some(t => t.activo)) abiertos.add(fila.id);
      if (el.checked) {
        const n = await sembrarBiblioteca();
        if (n) aviso(`Han aparecido ${n} fichas sugeridas, translúcidas hasta que les añadas tu ejemplo.`, verlas(fila));
      }
      pintarCat();
    }
    if (acc === 'nombre' && el.value.trim()) { fila.nombre = el.value.trim(); await D.guardar('bloques', fila); }
    if (acc === 'descripcion') { fila.descripcion = el.value.trim() || null; await D.guardar('bloques', fila); }
  });
  v.addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target, nombre = f.n.value.trim();
    if (!nombre) return;
    let nueva;
    if (f.id === 'nuevo-bloque') {
      nueva = await D.guardar('bloques', { nombre, color: 'gris', icono: 'libro', orden: bloques().length + 1, activo: true, padre_id: null });
      abiertos.add(nueva.id);
    } else {
      const b = D.obtener('bloques', f.closest('.cat').dataset.id);
      nueva = await D.guardar('bloques', { nombre, padre_id: b.id, color: b.color, orden: temasDe(b.id).length + 1, activo: true });
    }
    const n = await sembrarBiblioteca();
    if (n) aviso(`Han aparecido ${n} fichas sugeridas, translúcidas hasta que les añadas tu ejemplo.`, verlas(nueva));
    pintarCat();
  });
  pintarCat();
}

// Tarjeta «Mi progreso» de Entrenar: se abre entera al tocarla
function tarjetaMiProgreso() {
  const { st, racha, repasos, media } = cifrasProgreso();
  const cat = Object.values(st.catalogo).reduce((a, c) => ({ total: a.total + c.nueva + c.descubierta + c.aprendiendo + c.consolidada,
    dom: a.dom + c.consolidada, proceso: a.proceso + c.aprendiendo, nuevas: a.nuevas + c.nueva + c.descubierta }), { total: 0, dom: 0, proceso: 0, nuevas: 0 });
  const conDatos = st.semanas.filter(w => w.n);
  const pct = st.mes ?? 0, R0 = 15.5, L = 2 * Math.PI * R0;
  // Aciertos de los últimos 7 días: una barra por día (alta = muchos aciertos; vacía = no repasaste)
  const dias = Array.from({ length: 7 }, (_, k) => R.hoyISO(new Date(Date.now() - (6 - k) * 864e5)));
  const porDia = new Map(dias.map(d => [d, 0]));
  for (const r of D.lista('registro_repaso')) {
    if (r.borrado_en || r.resultado !== 'bien') continue;
    const d = R.hoyISO(new Date(r.fecha)); if (porDia.has(d)) porDia.set(d, porDia.get(d) + 1);
  }
  const max = Math.max(1, ...porDia.values());
  const LETRA_DIA = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
  const tendencia = `<span class="mp-dias" title="Aciertos de los últimos 7 días">${dias.map(d => { const n = porDia.get(d);
    return `<span class="mp-dia"><i style="height:${n ? Math.max(8, Math.round(n / max * 100)) : 0}%" title="${n} ${n === 1 ? 'acierto' : 'aciertos'}"></i><small>${LETRA_DIA[new Date(d + 'T12:00').getDay()]}</small></span>`; }).join('')}
    <small class="mp-dias-t">aciertos, últimos 7 días</small></span>`;
  return `<a class="tarjeta mi-prog" href="#/progreso">
    <span class="mp-cab"><b>Mi progreso</b>${ico('flecha')}</span>
    <span class="mp-fila">
      <span class="mp-anillo" title="Aciertos de los últimos 30 días"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="${R0}" class="fondo"/><circle cx="18" cy="18" r="${R0}" class="valor" stroke-dasharray="${(L * pct / 100).toFixed(1)} ${L.toFixed(1)}"/></svg><b>${pctTxt(st.mes)}</b></span>
      <span class="mp-k mp-racha"><b>${ico('llama', 'llama')} ${racha}</b><span>días de racha</span></span>
      <span class="mp-k"><b>${repasos}</b><span>repasos</span></span>
      <span class="mp-k"><b>${media === null ? '–' : String(media).replace('.', ',')}</b><span>nota media</span></span>
      <span class="mp-k${st.pendientes ? ' mp-pend' : ''}"><b>${st.pendientes}</b><span>para repasar</span></span>
      ${tendencia}
    </span>
    <span class="mp-barra"><i style="width:${cat.total ? (cat.dom / cat.total * 100).toFixed(1) : 0}%"></i><i class="p" style="width:${cat.total ? (cat.proceso / cat.total * 100).toFixed(1) : 0}%"></i></span>
    <span class="mp-pie"><span>Asimiladas: ${cat.dom} de ${cat.total}</span><span>En proceso ${cat.proceso} · Por descubrir ${cat.nuevas}</span></span>
  </a>`;
}

// ---------------------------------------------------------------------
//  ENTRENAR: enlaces directos a Lichess
// «Repetir ×3 / ×5 / ×10»: práctica seguida que no cuenta en el repaso
const botonesRepetir = (url, txt) => `<div class="repetir-n"><span>${txt} <small>(práctica, no cuenta)</small></span>${[3, 5, 10].map(n => `<a class="btn peq" href="${url}&rep=${n}">×${n}</a>`).join('')}</div>`;
const barajar = l => { const a = [...l]; for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
// ---------------------------------------------------------------------
//  Ejercicios para revisar: los que marcas en el repaso porque no se entiende por qué gana
//  (la línea acaba demasiado pronto, falta un comentario…). Se guardan en tus ajustes;
//  desde aquí los sacas en PGN para continuarlos en Lichess y devolverlos pulidos.
// ---------------------------------------------------------------------
const marcadoRevisar = t => (ajustes().revisar || []).some(x => x.id === t.ref_id && x.tipo === t.tipo);
async function alternarRevisar(t) {
  const l = [...(ajustes().revisar || [])];
  const k = l.findIndex(x => x.id === t.ref_id && x.tipo === t.tipo);
  if (k >= 0) l.splice(k, 1); else l.push({ tipo: t.tipo, id: t.ref_id, fecha: hoyISO() });
  await guardarAjustes({ revisar: l });
  return k < 0;
}
// Lo que se revisa: un ejemplo de ficha o un momento de partida, con su título y su PGN
function aRevisar(x) {
  if (x.tipo === 'ejemplo') {
    const e = D.obtener('ejemplos', x.id); if (!e || e.borrado_en) return null;
    const c = D.obtener('conceptos', e.concepto_id);
    return { ...x, titulo: e.titulo || 'Ejemplo sin título', sub: c ? 'Ficha: ' + c.titulo : '', pgn: e.pgn, abrir: `#/ejemplo/${e.id}`, practicar: `#/repaso?ejemplo=${e.id}&practica=1&volver=${encodeURIComponent('#/revisar')}` };
  }
  const m = D.obtener('momentos', x.id), p = m && D.obtener('partidas', m.partida_id); if (!m || !p) return null;
  return { ...x, titulo: `${esModelo(p) ? nombresModelo(p) : 'vs ' + (p.rival || 'rival')} · ${TIPO_MOMENTO[m.tipo] || 'Momento'}`, sub: m.comentario || '',
    pgn: m.pgn || `[SetUp "1"]\n[FEN "${m.fen}"]\n\n*`, abrir: `#/momento/${m.id}`, practicar: null };
}
// PGN para Lichess: sin las marcas internas de la app, con el título en la cabecera
function pgnParaRevisar(r) {
  const limpio = sinMarcaClase(String(r.pgn || '').replace(/\s*\[%critico\s+[^\]]*\]/g, ''));
  return `[Event "${r.titulo.replace(/"/g, "'")}"]\n[MdP "${r.tipo}:${r.id}"]\n` + limpio.replace(/^\s+/, '');
}
function vRevisar(v) {
  const lista = (ajustes().revisar || []).map(aRevisar).filter(Boolean);
  const todo = lista.map(pgnParaRevisar).join('\n\n');
  v.innerHTML = `
    <div class="cab-vista"><a href="#/entrenar" class="btn-ico">${ico('atras')}</a><h1>Por revisar</h1></div>
    <p class="intro">Los que marcaste «por revisar» en el repaso o al final de un desafío. Sácalos en PGN, ábrelos en Lichess y continúa con el motor hasta que se vea por qué gana. Luego me pasas el PGN y los dejo pulidos en la app.</p>
    ${lista.length ? `<div class="fila-btn"><button class="btn primario peq" id="rv-copiar">${ico('copiar', 'peq')} Copiar todos los PGN</button>
      <button class="btn peq" id="rv-bajar">${ico('descargar', 'peq')} Descargar .pgn</button></div>
    <div class="lista">${lista.map((r, k) => `<div class="fila-c rv-fila"><span class="fila-txt"><b>${esc(r.titulo)}</b><small>${esc([r.sub, 'marcado el ' + fechaCorta(r.fecha)].filter(Boolean).join(' · '))}</small></span>
      <span class="rv-acc">${r.practicar ? `<a class="btn peq" href="${r.practicar}">Ver</a>` : ''}<a class="btn peq" href="${r.abrir}">Editar</a>
      <button class="btn peq" data-copiar="${k}">PGN</button><button class="btn-ico peq" data-quitar="${k}" aria-label="Quitar de la lista">${ico('borrar', 'peq')}</button></span></div>`).join('')}</div>`
    : '<p class="nada">No tienes ejercicios marcados. En el repaso, pulsa «Revisar este ejercicio» cuando uno no se entienda.</p>'}`;
  const copiar = async txt => { try { await navigator.clipboard.writeText(txt); aviso('PGN copiado'); } catch { prompt('Copia el PGN:', txt); } };
  v.querySelector('#rv-copiar')?.addEventListener('click', () => copiar(todo));
  v.querySelector('#rv-bajar')?.addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([todo + '\n'], { type: 'application/x-chess-pgn' }));
    a.download = `MdP-para-revisar-${hoyISO()}.pgn`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  });
  v.querySelector('.lista')?.addEventListener('click', async e => {
    const c = e.target.closest('[data-copiar]'); if (c) return copiar(pgnParaRevisar(lista[+c.dataset.copiar]));
    const q = e.target.closest('[data-quitar]'); if (!q) return;
    const r = lista[+q.dataset.quitar];
    await guardarAjustes({ revisar: (ajustes().revisar || []).filter(x => !(x.id === r.id && x.tipo === r.tipo)) });
    vRevisar(v);
  });
}

// ---------------------------------------------------------------------
//  DESAFÍO: ejercicios al azar de todo lo que tienes, con tick o sin él. Un fallo y pierdes la
//  ronda; con pista sigues, pero cuenta a medias. 3, 5, 10 o «Muerte súbita» (hasta el primer
//  fallo). Con «Cronometrar», el tiempo de cada ejercicio y del total. No toca tu repaso: se
//  guarda en tus estadísticas (ajustes.desafio).
// ---------------------------------------------------------------------
const datosDesafio = () => ({ hist: [], fallos: {}, record: 0, ...(ajustes().desafio || {}) });
function ejercicioDesafio(t) {
  if (!t || t.borrado_en) return null;
  if (t.tipo === 'ejemplo') {
    const e = D.obtener('ejemplos', t.ref_id), c = e && !e.borrado_en && e.es_ejercicio && fichaDeTarjeta(t);
    return c ? { t, c, b: bloqueRaiz(c.bloque_id)?.id || 'bandeja', tema: c.bloque_id } : null;
  }
  if (t.tipo === 'momento') {
    const x = momentoDeTarjeta(t); if (!x) return null;
    const c = x.m.concepto_id && D.obtener('conceptos', x.m.concepto_id);
    return { t, c: c && !c.borrado_en ? c : null, b: c ? bloqueRaiz(c.bloque_id)?.id : null, tema: c?.bloque_id, part: esModelo(x.p) ? 'modelo' : 'mia' };
  }
  if (t.tipo === 'linea') { const r = lineaDeTarjeta(t, true); return r?.tramo ? { t, a: r.a, raiz: r.a.padre_id || r.a.id, color: r.a.color } : null; }
  return null;
}
const todosDesafio = () => { const vistos = new Set(); return tarjetas().map(ejercicioDesafio).filter(x => x && !vistos.has(x.t.id) && vistos.add(x.t.id)); };
// Lo que entra en cada opción: todo; un bloque, un tema o una ficha; una apertura (sus tramos y sus mates);
// todas tus aperturas o defensas; tus partidas o las partidas modelo
function filtroDesafio(k) {
  const [tipo, id] = String(k || 'todo').split(':');
  if (tipo === 'b') return x => x.b === id;
  if (tipo === 't') return x => x.tema === id;
  if (tipo === 'c') return x => x.c?.id === id;
  if (tipo === 'a') { const a = D.obtener('repertorio', id), mates = new Set(a ? matesDeApertura(a).map(c => c.id) : []); return x => (x.a && (x.a.id === id || x.raiz === id)) || (x.c && mates.has(x.c.id)); }
  if (tipo === 'ab') return x => x.a && x.color !== 'black';
  if (tipo === 'an') return x => x.a && x.color === 'black';
  if (tipo === 'pm') return x => x.part === 'mia';
  if (tipo === 'pmod') return x => x.part === 'modelo';
  return () => true;
}
function nombreDesafio(k) {
  const [tipo, id] = String(k || 'todo').split(':');
  if (tipo === 'b') return D.obtener('bloques', id)?.nombre || 'Bandeja';
  if (tipo === 't') return D.obtener('bloques', id)?.nombre || 'Tema';
  if (tipo === 'c') return D.obtener('conceptos', id)?.titulo || 'Ficha';
  if (tipo === 'a') { const a = D.obtener('repertorio', id); return a ? `${a.color === 'black' ? '♚' : '♔'} ${a.nombre}` : 'Apertura'; }
  return { ab: '♔ Todas tus aperturas', an: '♚ Todas tus defensas', pm: 'Tus partidas', pmod: 'Partidas modelo' }[tipo] || 'Todo';
}
// Cómo se llama y adónde lleva un ejercicio del desafío (para el resumen y las estadísticas)
function fichaDesafio(t) {
  if (t?.tipo === 'ejemplo') { const e = D.obtener('ejemplos', t.ref_id); return e ? { titulo: e.titulo || 'Ejercicio', sub: fichaDeTarjeta(t)?.titulo || '', href: '#/ej/' + e.id } : null; }
  if (t?.tipo === 'momento') { const x = momentoDeTarjeta(t); return x ? { titulo: tituloMomento(x.m, x.p), sub: esModelo(x.p) ? 'Partida modelo' : 'Tu partida', href: '#/ejm/' + x.m.id } : null; }
  if (t?.tipo === 'linea') { const r = lineaDeTarjeta(t, true); return r?.tramo ? { titulo: `${r.l.nombre || tipoLinea(r.a, r.l)} · tramo ${r.tramo.n} de ${r.tramo.de}`, sub: r.a.nombre, href: '#/tramo/' + t.id } : null; }
  return null;
}
async function anotarDesafio(entrada, fallada) {
  const d = datosDesafio();
  const fallos = { ...d.fallos };
  if (fallada) fallos[fallada] = (fallos[fallada] || 0) + 1;
  const record = entrada.n === 'ms' ? Math.max(d.record || 0, entrada.hechos) : d.record || 0;
  await guardarAjustes({ desafio: { ...d, hist: [...d.hist, entrada].slice(-300), fallos, record } });
  return { nuevoRecord: entrada.n === 'ms' && entrada.hechos > (d.record || 0) && entrada.hechos > 0 };
}
// Los que más fallas en los desafíos (los primeros que conviene revisar)
const masFallados = () => Object.entries(datosDesafio().fallos).map(([id, n]) => ({ t: D.obtener('tarjetas', id), n })).filter(x => x.t && !x.t.borrado_en && fichaDesafio(x.t)).sort((a, b) => b.n - a.n);
const TAM_DESAFIO = [['3', '3'], ['5', '5'], ['10', '10'], ['ms', 'Muerte súbita']];
const RES_DESAFIO = { limpio: '¡Superado!', ayuda: 'Superado con ayuda', perdido: 'Perdido', racha: 'Muerte súbita' };
// Las opciones de «Qué» (Desafío y Revisar ejercicios): todo; cada bloque con sus temas y fichas;
// cada apertura y defensa (sus tramos y sus mates); tus partidas y las partidas modelo
function opcionesAmbito(todos, elegido = 'todo') {
  const cuenta = k => todos.filter(filtroDesafio(k)).length;
  const op = (k, txt, sangria = 0) => { const n = cuenta(k); return n ? `<option value="${esc(k)}"${elegido === k ? ' selected' : ''}>${'\u2003'.repeat(sangria)}${esc(txt)} (${n})</option>` : ''; };
  const grupos = [];
  for (const b of bloquesActivos()) {
    const ops = [op('b:' + b.id, `${b.nombre}: todo`)];
    const fichas = todos.filter(x => x.b === b.id && x.c).map(x => x.c);
    const unicas = [...new Map(fichas.map(c => [c.id, c])).values()].sort(compararFichas);
    for (const t of temasDe(b.id, true)) {
      const deT = unicas.filter(c => c.bloque_id === t.id);
      if (!deT.length) continue;
      ops.push(op('t:' + t.id, t.nombre, 1), ...deT.map(c => op('c:' + c.id, c.titulo, 2)));
    }
    ops.push(...unicas.filter(c => !temasDe(b.id, true).some(t => t.id === c.bloque_id)).map(c => op('c:' + c.id, c.titulo, 1)));
    if (ops.some(Boolean)) grupos.push(`<optgroup label="${esc(b.nombre)}">${ops.join('')}</optgroup>`);
  }
  const aps = aperturasEnOrden().filter(a => !a.padre_id);
  const opAp = [op('ab', '♔ Todas tus aperturas'), ...aps.filter(a => a.color !== 'black').map(a => op('a:' + a.id, '♔ ' + a.nombre, 1)), op('an', '♚ Todas tus defensas'), ...aps.filter(a => a.color === 'black').map(a => op('a:' + a.id, '♚ ' + a.nombre, 1))].join('');
  const opPart = [op('pm', 'Tus partidas'), op('pmod', 'Partidas modelo')].join('');
  return `${op('todo', 'Todo')}${grupos.join('')}${opAp ? `<optgroup label="Aperturas y defensas (tramos y mates)">${opAp}</optgroup>` : ''}${opPart ? `<optgroup label="Partidas">${opPart}</optgroup>` : ''}`;
}
function vDesafio(v) {
  const todos = todosDesafio(), d = datosDesafio(), ult = d.ult || {};
  const opciones = opcionesAmbito(todos, ult.k || 'todo');
  // Estadísticas
  const h = d.hist, jugados = h.filter(x => x.n !== 'ms'), lim = jugados.filter(x => x.res === 'limpio').length, ayu = jugados.filter(x => x.res === 'ayuda').length;
  const mejores = ['3', '5', '10'].map(n => [n, h.filter(x => String(x.n) === n && x.seg != null && (x.res === 'limpio' || x.res === 'ayuda')).sort((a, b) => a.seg - b.seg).slice(0, 3)]).filter(([, l]) => l.length);
  const fall = masFallados().slice(0, 10);
  v.innerHTML = `
    <div class="cab-vista"><a href="#/entrenar/mdp" class="btn-ico" aria-label="Volver">${ico('atras')}</a><h1>Desafío</h1></div>
    <p class="intro">Ejercicios al azar de lo que elijas, <b>tengan tick o no</b>. Un fallo y pierdes la ronda; con pista sigues, pero cuenta a medias. No toca tu repaso: se guarda en tus estadísticas.</p>
    <form class="tarjeta desafio-f" id="f-desafio">
      <label>Qué <select name="k">${opciones}</select></label>
      <div class="d-tam" role="radiogroup" aria-label="Cuántos">${TAM_DESAFIO.map(([k, t]) => `<label class="opcion"><input type="radio" name="n" value="${k}"${(ult.n || '5') === k ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>
      <label class="d-crono"><input type="checkbox" name="crono"${ult.crono ? ' checked' : ''}><span><b>Cronometrar</b><small>Tu tiempo en cada ejercicio y en total, para tus récords</small></span></label>
      <button class="btn primario ancho" type="submit">${ico('copa', 'peq')} Empezar el desafío</button>
    </form>
    <h3 class="sec">Tus desafíos</h3>
    ${h.length ? `<div class="cifras d-cifras">
        <div><b>${jugados.length}</b><span>jugados</span></div>
        <div><b class="ok">${lim}</b><span>superados</span></div>
        <div><b class="reg">${ayu}</b><span>con ayuda</span></div>
        <div><b>${d.record || 0}</b><span>récord muerte súbita</span></div></div>
      ${mejores.length ? `<div class="tarjeta d-mejores"><b>Mejores tiempos</b>${mejores.map(([n, l]) => `<p><span class="d-n">${n}</span>${l.map((x, k) => `<span class="d-t${k ? '' : ' oro'}">${reloj(x.seg)}<small>${esc(nombreDesafio(x.k))}${x.res === 'ayuda' ? ' · con ayuda' : ''}</small></span>`).join('')}</p>`).join('')}</div>` : ''}
      ${fall.length ? `<h3 class="sec">Los que más fallas <small>revísalos primero</small></h3><div class="lista">${fall.map(x => { const f = fichaDesafio(x.t); return `<a class="fila-c" href="${f.href}"><span class="fila-txt"><b>${esc(f.titulo)}</b><small>${esc(f.sub)}</small></span><span class="d-fallos">${x.n} ${x.n === 1 ? 'fallo' : 'fallos'}</span>${ico('flecha', 'peq')}</a>`; }).join('')}</div>` : ''}
      <h3 class="sec">Los últimos</h3><div class="lista">${h.slice(-8).reverse().map(x => `<${x.id && x.ts ? `a href="#/desafio-ronda/${x.id}"` : 'div'} class="fila-c"><span class="res-punto ${x.res === 'limpio' || (x.res === 'racha' && x.hechos) ? 'bien' : x.res === 'ayuda' ? 'regular' : 'mal'}"></span><span class="fila-txt"><b>${x.n === 'ms' ? `Muerte súbita: ${x.hechos}` : `${RES_DESAFIO[x.res]} · ${x.hechos} de ${x.n}`}</b><small>${esc(nombreDesafio(x.k))} · ${fechaCorta(String(x.f).slice(0, 10))}${x.seg != null ? ' · ⏱ ' + reloj(x.seg) : ''}</small></span>${x.id && x.ts ? `${ico('flecha', 'peq')}</a>` : '</div>'}`).join('')}</div>`
      : '<p class="nada peq">Aún no has jugado ningún desafío.</p>'}`;
  v.querySelector('#f-desafio').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target, k = f.k.value, n = f.n.value, crono = f.crono.checked;
    await guardarAjustes({ desafio: { ...datosDesafio(), ult: { k, n, crono } } });
    ir(`#/repaso?desafio=${encodeURIComponent(k)}&dn=${n}${crono ? '&crono=1' : ''}`);
  });
}

// REVISAR EJERCICIOS: entrenar editando. Uno tras otro, sin volver a la lista: lo miras, lo editas
// si hace falta, le pones el tick y pasas al siguiente. «sin»: los que no tienen tick, en el orden de
// Conceptos; «fallos»: los que más fallas en los desafíos.
function listaRevisarEj(modo, k = 'todo') {
  const dentro = filtroDesafio(k), vale = t => { const x = ejercicioDesafio(t); return x && dentro(x); };
  if (modo === 'fallos') return masFallados().map(x => x.t).filter(vale);
  const fichas = fichasDeTrabajo().sort(compararFichas), ts = tarjetas().filter(x => !x.borrado_en);
  const deRef = new Map(ts.filter(t => t.tipo === 'ejemplo' || t.tipo === 'momento').map(t => [t.tipo + t.ref_id, t]));
  const out = new Set();
  for (const c of fichas) for (const e of ejemplosDe(c.id).filter(e => !e.borrado_en && e.es_ejercicio)) { const t = deRef.get('ejemplo' + e.id); if (t) out.add(t); }
  for (const m of momentosEjercicio()) { const t = deRef.get('momento' + m.id); if (t) out.add(t); }
  for (const f of filasTramos()) { const t = D.obtener('tarjetas', f.x.id); if (t) out.add(t); }   // y los tramos de tus aperturas
  return [...out].filter(vale);
}
const conTickRev = t => (t.tipo === 'ejemplo' ? !!D.obtener('ejemplos', t.ref_id)?.revisada_en : t.tipo === 'momento' ? !!D.obtener('momentos', t.ref_id)?.revisada_en : !!t.datos?.revisada_en);
function resumenRevisar() {
  const l = listaRevisarEj('sin'), sin = l.filter(t => !conTickRev(t)).length;
  return { total: l.length, sin, fallos: masFallados().length, marcados: (ajustes().revisar || []).length };
}
function vRevisarEj(v, _id, q) {
  const modo = q.get('modo') === 'fallos' ? 'fallos' : 'sin', amb = q.get('k') || 'todo';
  const lista = listaRevisarEj(modo, amb), cuentan = modo === 'sin' ? t => !conTickRev(t) : () => true;
  const pendientes = lista.filter(cuentan);
  let k = lista.findIndex(t => t.id === q.get('id'));
  if (k < 0) k = lista.findIndex(cuentan);
  const titulo = (modo === 'fallos' ? 'Los que más fallas' : 'Revisar ejercicios') + (amb !== 'todo' ? ' · ' + nombreDesafio(amb) : '');
  if (k < 0) {
    v.innerHTML = `<div class="cab-vista"><a href="#/entrenar" class="btn-ico" aria-label="Volver">${ico('atras')}</a><h1>${titulo}</h1></div>
      <div class="tarjeta vacia"><span class="etq">¡Al día!</span><h2>${modo === 'fallos' ? 'Aún no has fallado ninguno en un desafío' : amb !== 'todo' ? `Todo «${esc(nombreDesafio(amb))}» tiene el tick` : 'Todos tus ejercicios tienen el tick'}</h2>
      <a class="btn primario" href="#/entrenar">Volver a Entrenar</a></div>`;
    return;
  }
  const t = lista[k];
  const busca = paso => { for (let j = k + paso; j >= 0 && j < lista.length; j += paso) if (cuentan(lista[j])) return lista[j]; return null; };
  const ant = busca(-1), sig = busca(1), pos = pendientes.indexOf(t) + 1;
  const ir2 = x => `#/revisar-ej?modo=${modo}${amb !== 'todo' ? '&k=' + encodeURIComponent(amb) : ''}&id=${x.id}`;
  v.innerHTML = `
    <div class="cab-vista"><a href="#/entrenar" class="btn-ico" aria-label="Volver">${ico('atras')}</a><h1>${titulo}</h1></div>
    <div class="rv-nav">${ant ? `<a class="btn peq" href="${ir2(ant)}">‹ Anterior</a>` : '<span></span>'}
      <span class="rv-pos">${pos ? `${pos} de ${pendientes.length}` : 'Revisado ✓'}${modo === 'sin' ? ' sin tick' : ''}</span>
      ${sig ? `<a class="btn primario peq" href="${ir2(sig)}">Siguiente ›</a>` : '<span></span>'}</div>
    <div id="rv-uno"></div>`;
  const caja = v.querySelector('#rv-uno');
  if (t.tipo === 'ejemplo') vEjercicio(caja, t.ref_id);
  else if (t.tipo === 'momento') vEjercicioMomento(caja, t.ref_id);
  else vTramo(caja, t.id);
}

// (6.37.0) Un ejercicio en el tablero libre, desde el resumen de una ronda del Desafío: #/tablero-libre/<tarjeta>?volver=
function vTableroLibre(v, id, q) {
  const t = D.obtener('tarjetas', id), f = t && fichaDesafio(t), salir = q.get('volver') || '#/desafio'; if (!f) return ir(salir);
  let ej, en = 0;
  if (t.tipo === 'ejemplo') { const e = D.obtener('ejemplos', t.ref_id); ej = ejemploDeFila(e); en = e.ply_pregunta || 0; }
  else if (t.tipo === 'momento') { const { m, p, ej: e0 } = momentoDeTarjeta(t), x = conJugadaRival(e0, leerRO(p.pgn), m.ply); ej = x.ej; en = x.antes; }
  else { const x = lineaDeTarjeta(t); ej = { ...x.ej, jugadas: x.ej.jugadas.slice(0, x.tramo.hasta) }; en = x.tramo.desde; }
  if (!ej) return ir(salir);
  const color = (en ? ej.jugadas[en - 1].fen : ej.fen0).split(' ')[1] === 'b' ? 'black' : 'white', $ = s => v.querySelector(s);
  v.innerHTML = `<div class="cab-vista"><a href="${esc(salir)}" class="btn-ico" aria-label="Volver">${ico('atras')}</a><div class="ej-tit"><h1>${esc(f.titulo)}</h1><small>${esc(f.sub)}</small></div></div>
    <div class="jg-tarjeta sg-t" id="tl"><div class="jg-izq"><div class="jg-tab-caja"><div id="tl-tab"></div></div>${PASO}</div><div class="jg-der"><div class="rep-com" id="rep-com" aria-live="polite" hidden></div></div></div>`;
  let rp = null; const barra = barraVertical($('.jg-tab-caja'));
  const tab = crearTableroJuego($('#tl-tab'), { fen: ej.fen0, orientacion: color, color, pedirPromocion, caja: $('#tl'), abajo: () => 110, abajoLateral: () => 12,
    alAjustar: (_l, lat) => { $('#tl').classList.toggle('con-columna', lat); const p = $('.sr-paso'); if (lat) $('.jg-der').prepend(p); else $('.jg-izq').append(p); }, alMover: u => rp.jugar(u) });
  rp = crearRepaso({ v, tab, barra, caja: $('.sr-paso'), color, volverA: 'Volver al ejercicio', alVer: (_k, n) => { const c = $('#rep-com'); c.innerHTML = n.com ? F.conFuentes(n.com) : ''; c.hidden = !n.com; } });
  limpiezas.push(() => { rp.cerrar(); pararMotor(); tab.cerrar(); });
  const com = k => { const j = ej.jugadas[k], c = (j.comentario || '').trim(); if (c || t.tipo === 'linea') return c; try { return sugerirComentario(k ? ej.jugadas[k - 1].fen : ej.fen0, j.uci, j.san, k ? ej.jugadas[k - 1] : null) || ''; } catch { return ''; } };
  rp.cargar(ej.jugadas.map((j, k) => ({ ...j, com: com(k) })), null, { libre: true, fen0: ej.fen0, formas0: ej.formas0 || [], com0: (ej.comentario0 || '').trim(), en });
}

// ---------------------------------------------------------------------
// ENTRENAR: Mi progreso arriba y dos bloques, cada uno con su pantalla:
//  · Memorias de Peón: lo que se entrena dentro de la app (el repaso de hoy está en Inicio)
//  · Lichess: tu perfil y los entrenamientos de Lichess (se abren allí)
const LICHESS = 'https://lichess.org';
const lichessT = k => `${LICHESS}/training/${k}`;
const GRUPOS_LICHESS = [
  ['Calentar', 'rayo', [['Puzzle Storm', `${LICHESS}/storm`, 'Contrarreloj de 3 minutos'], ['Puzzle Streak', `${LICHESS}/streak`, 'Racha sin fallar'], ['Puzzle Racer', `${LICHESS}/racer`, 'Carrera contra otros'], ['Puzzles', `${LICHESS}/training`, 'A tu nivel']]],
  ['Mates', 'corona', [['Mate en 1', lichessT('mateIn1')], ['Mate en 2', lichessT('mateIn2')], ['Mate en 3', lichessT('mateIn3')], ['Mate en 4', lichessT('mateIn4')], ['Mate del pasillo', lichessT('backRankMate')], ['Mate de la coz', lichessT('smotheredMate')], ['Mate de Anastasia', lichessT('anastasiaMate')], ['Mate árabe', lichessT('arabianMate')], ['Mate de Boden', lichessT('bodenMate')]]],
  ['Táctica', 'rayo', [['Clavada', lichessT('pin')], ['Enfilada', lichessT('skewer')], ['Ataque doble', lichessT('fork')], ['Ataque descubierto', lichessT('discoveredAttack')], ['Rayos X', lichessT('xRayAttack')], ['Pieza colgada', lichessT('hangingPiece')], ['Desviación', lichessT('deflection')], ['Atracción', lichessT('attraction')], ['Interferencia', lichessT('interference')], ['Jugada intermedia', lichessT('intermezzo')], ['Eliminar al defensor', lichessT('capturingDefender')], ['Jugada tranquila', lichessT('quietMove')]]],
  ['Por fases', 'brujula', [['Apertura', lichessT('opening')], ['Medio juego', lichessT('middlegame')], ['Final', lichessT('endgame')], ['Finales de peones', lichessT('pawnEndgame')], ['Finales de torres', lichessT('rookEndgame')], ['Todos los temas', `${LICHESS}/training/themes`]]],
  ['Aperturas', 'libro', [['Puzzles por apertura', `${LICHESS}/training/openings`, 'Elige tu apertura'], ['Explorador de aperturas', `${LICHESS}/analysis#explorer`, 'Lo que juegan los maestros']]],
  ['Práctica guiada', 'bandera', [['Práctica', `${LICHESS}/practice`, 'Mates básicos, finales de peones y torres…'], ['Coordenadas', `${LICHESS}/training/coordinate`, 'Visión del tablero'], ['Analizar', `${LICHESS}/analysis`, 'Tablero de análisis con motor']]],
];
function vEntrenar(v, parte) {
  if (parte === 'mdp') return vEntrenarMdP(v);
  if (parte === 'lichess') return vEntrenarLichess(v);
  const c = wpCiclo(), usuarioL = ajustes().lichess;
  const aps = aperturas(), lineas = aps.flatMap(a => a.lineas || []);
  // Los ejercicios de tus partidas, como las pestañas de Partidas: Lichess · Stockfish · Modelo.
  // «con»: los que entran en tu repaso (todos, o solo los del tick); «sin»: los que aún no llevan tick.
  const tm = tarjetas().filter(t => t.tipo === 'momento' && !t.borrado_en && momentoDeTarjeta(t));
  const deQue = t => { const p = momentoDeTarjeta(t).p; return esModelo(p) ? 'mo' : p.origen === 'motor' ? 'sf' : 'li'; };
  const solo = soloTick(), nT = (k, con) => tm.filter(t => deQue(t) === k && (con ? enRepaso(t, solo) : !conTick(t))).length;
  const mods = modelos();
  // Cada bloque: un color, un dato vivo y lo que haces con él
  const bloque = (cls, ic, titulo, txt, dato, acciones, href = '') => `
    <div class="ent-bloque ${cls}">
      ${href ? `<a class="ent-enlace" href="${href}" aria-label="${esc(titulo)}"></a>` : ''}
      <span class="ent-ico">${ico(ic)}</span>
      <span class="ent-txt"><b>${titulo}</b><small>${txt}</small></span>
      <span class="ent-pie">${dato ? `<span class="ent-estado">${dato}</span>` : '<span></span>'}<span class="ent-acc">${acciones}</span></span>
    </div>`;
  // «Aperturas», «Defensas», «Partidas modelo»: se despliega la lista para elegir y entrenar ya
  const eleccion = (id, titulo, items, vacio = 'Aún no hay ninguna.') => `<div class="ent-elegir" id="${id}" hidden><p class="ent-elegir-t">${titulo}</p>${items.length ? `<div class="lista">${items.join('')}</div>` : `<p class="nada peq">${vacio}</p>`}</div>`;
  const filaAp = a => `<a class="fila-c" href="#/repaso?ap=${a.id}&volver=${encodeURIComponent('#/entrenar')}"><span class="fila-txt"><b>${a.color === 'black' ? '♚' : '♔'} ${esc(a.nombre)}</b><small>${(a.lineas || []).length} líneas</small></span>${ico('flecha', 'peq')}</a>`;
  // Partidas modelo con momentos: con tick, a estudiar; sin tick, a la partida para revisarlos
  const conMomentos = mods.filter(p => momentosDe(p.id).length);
  const filaModelo = p => {
    const ms = tm.filter(t => momentoDeTarjeta(t).p.id === p.id), con = ms.filter(conTick).length, sin = ms.length - con;
    const txt = [con ? `${con} con tick` : '', sin ? `${sin} sin tick` : ''].filter(Boolean).join(' · ') || `${momentosDe(p.id).length} momentos`;
    return `<a class="fila-c" href="${con || (sin && !solo) ? `#/repaso?partida=${p.id}&volver=${encodeURIComponent('#/entrenar')}` : `#/partida/${p.id}`}"><span class="fila-txt"><b>${jugadoresHtml(p, { enlaces: false })}</b><small>${txt}${con || (sin && !solo) ? '' : ': ábrela y revísalos'}</small></span>${ico('flecha', 'peq')}</a>`;
  };
  v.innerHTML = `
    <div class="cab-vista"><h1>Entrenar</h1></div>
    ${tarjetaMiProgreso()}
    <div class="ent-bloques">
      ${bloque('mdp', 'peon', 'Memorias de Peón', 'Cálculo de variantes, Woodpecker, Desafío, juegos sin red, a ciegas y técnicas',
        c?.curso ? `Woodpecker: vuelta ${c.curso.n}, ${c.curso.hechas.length} de ${c.ids.length}` : datosDesafio().hist.length ? `Desafío · récord ${datosDesafio().record || 0}` : '',
        `<a class="btn primario peq" href="#/entrenar/mdp">${c?.curso ? 'Seguir' : 'Abrir'}</a>`, '#/entrenar/mdp')}
      ${(m => bloque('motor', 'motor', 'Jugar contra Stockfish', 'Stockfish 19 a tu nivel, con reloj humano y sin conexión. Al terminar, el análisis y tus errores, en ejercicios',
        m.dato, m.acciones, '#/jugar'))(J.bloqueEntrenar())}
      ${bloque('lichess', 'externo', 'Lichess', 'Tu perfil, puzzles, mates, táctica, fases, aperturas y práctica guiada',
        usuarioL ? '@' + esc(usuarioL) : '', '<a class="btn peq oscuro" href="#/entrenar/lichess">Abrir</a>', '#/entrenar/lichess')}
      ${bloque('lineas', 'repertorio', 'Mis líneas', 'Aperturas y defensas: entrena las líneas de una, primero lo que peor llevas',
        `${lineas.filter(l => l.tipo === 'principal').length} principales · ${lineas.filter(l => l.tipo !== 'principal').length} respuestas y celadas`,
        `<button class="btn peq" data-elegir="el-blancas">♔ Aperturas</button><button class="btn peq" data-elegir="el-negras">♚ Defensas</button>`)}
      ${(() => {
        const li = nT('li', true), sf = nT('sf', true), mo = nT('mo', true), sin = nT('li', false) + nT('sf', false) + nT('mo', false);
        return bloque('partidas', 'partidas', 'Mis partidas', 'Entrena con tus errores de Lichess y de Stockfish, y con las partidas de los grandes.',
          sin ? `<a href="#/revisar-ej?modo=sin&k=pm">${sin} ejercicios sin tick: revísalos ›</a>` : `${li + sf + mo} ejercicios con tick`,
          `<button class="btn peq" data-elegir="el-p-lichess">Lichess</button><button class="btn peq" data-elegir="el-p-stockfish">Stockfish</button><button class="btn peq" data-elegir="el-modelos">Modelo</button>`);
      })()}
      ${(r => (r.total ? bloque('revisar', 'gafas', 'Revisar ejercicios', 'Revísalo, edítalo si hace falta y ponle el tick. Uno tras otro, sin volver a la lista.',
        `<span class="rv-pend">${r.sin} sin tick</span> · <span class="rv-ok">${r.total - r.sin} con tick</span>`,
        `<button class="btn peq" data-elegir="el-revisar">Elegir</button>${r.fallos ? `<a class="btn peq" href="#/revisar-ej?modo=fallos">Los que más fallo <small>${r.fallos}</small></a>` : ''}${r.sin ? '<a class="btn primario peq" href="#/revisar-ej?modo=sin">Siguiente sin revisar ›</a>' : ''}`) : ''))(resumenRevisar())}
    </div>
    <div class="ent-elegir" id="el-revisar" hidden><p class="ent-elegir-t">${ico('gafas', 'peq')} ¿Qué quieres revisar?</p>
      <form class="rv-elegir" id="f-rv-elegir"><select name="k"></select><button class="btn primario peq" type="submit">Revisar</button></form>
      ${(ajustes().revisar || []).length ? `<p class="nota"><a href="#/revisar">Marcados «por revisar»: ${(ajustes().revisar || []).length} ›</a></p>` : ''}</div>
    ${eleccion('el-blancas', '♔ Tus aperturas: elige una y empieza', aps.filter(a => a.color !== 'black').map(filaAp))}
    ${eleccion('el-negras', '♚ Tus defensas: elige una y empieza', aps.filter(a => a.color === 'black').map(filaAp))}
    ${['lichess', 'stockfish'].map(k => { const nom = k === 'lichess' ? 'Lichess' : 'Stockfish', con = nT(k === 'lichess' ? 'li' : 'sf', true), todos = cuantosErrores(k), vol = encodeURIComponent('#/entrenar');
      return `<div class="ent-elegir" id="el-p-${k}" hidden><p class="ent-elegir-t">Tus partidas de ${nom}</p><div class="lista">
        ${con ? `<a class="fila-c" href="#/repaso?momentos=${k}&volver=${vol}"><span class="fila-txt"><b>Mis ejercicios <small>${con}</small></b><small>${solo ? 'Los que convertiste y revisaste (con tick)' : 'Los que has convertido'}: entran en tu repaso.</small></span>${ico('flecha', 'peq')}</a>`
          : `<div class="fila-c"><span class="fila-txt"><b>Mis ejercicios <small>0</small></b><small>Aún no tienes ejercicios ${solo ? 'con tick ' : ''}de ${nom}: conviértelos desde cada partida analizada${solo ? ' y revísalos' : ''}.</small></span></div>`}
        ${todos ? `<a class="fila-c" href="#/repaso?errores=${k}&volver=${vol}"><span class="fila-txt"><b>Todos mis errores <small>${todos}</small></b><small>Directo: los errores de tus partidas analizadas, de 10 en 10 y al azar. Sin convertir ni tick; no se guarda nada.</small></span>${ico('flecha', 'peq')}</a>`
          : `<div class="fila-c"><span class="fila-txt"><b>Todos mis errores <small>0</small></b><small>${k === 'lichess' ? 'Trae tus partidas de Lichess con su análisis' : 'Juega contra Stockfish: al terminar, la analiza'} y aquí tendrás sus errores.</small></span></div>`}
      </div></div>`; }).join('')}
    <div class="ent-elegir" id="el-modelos" hidden><p class="ent-elegir-t">🎯 Adivina la jugada: elige una partida y juégala en la piel del maestro</p>
      ${mods.length ? `<div class="lista ad-lista">${mods.map(p => `<a class="fila-c" href="#/adivina/${p.id}"><span class="fila-txt"><b>${jugadoresHtml(p, { enlaces: false })}</b></span>${ico('flecha', 'peq')}</a>`).join('')}</div>`
        : '<p class="nada peq">Aún no tienes partidas modelo: añádelas en <a href="#/modelos">Partidas → Modelo</a>.</p>'}
      <p class="ent-elegir-t ad-sub">Sus momentos marcados</p>
      ${conMomentos.length ? `<div class="lista">${conMomentos.map(filaModelo).join('')}</div>`
        : `<p class="nada peq">Aún no has marcado momentos en tus ${mods.length} partidas modelo. Abre una en <a href="#/modelos">Partidas → Modelo</a>, marca sus momentos clave y ponles el tick: aquí podrás estudiarlos.</p>`}</div>`;
  v.querySelector('#f-rv-elegir')?.addEventListener('submit', e => { e.preventDefault(); ir(`#/revisar-ej?modo=sin&k=${encodeURIComponent(e.target.k.value)}`); });
  v.querySelectorAll('[data-elegir]').forEach(b => b.addEventListener('click', () => {
    const caja = v.querySelector('#' + b.dataset.elegir), abrir = caja.hidden;
    v.querySelectorAll('.ent-elegir').forEach(x => { x.hidden = true; });
    v.querySelectorAll('[data-elegir]').forEach(x => x.classList.remove('on'));
    if (abrir && caja.id === 'el-revisar' && !caja.querySelector('select').options.length) caja.querySelector('select').innerHTML = opcionesAmbito(todosDesafio());
    caja.hidden = !abrir; b.classList.toggle('on', abrir);
    if (abrir) caja.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }));
}
// El resultado de un repaso, en su propia pantalla: si entras en una tarjeta y vuelves, sigue ahí
function mostrarResultado(html) {
  const id = Date.now().toString(36);
  try { sessionStorage.setItem('mdp-resultado-' + id, html); } catch { /* sin almacenamiento: se ve igual */ }
  ir('#/resultado/' + id);
  if (!sessionStorage.getItem('mdp-resultado-' + id)) document.getElementById('vista').innerHTML = html;
}
function vResultado(v, id) {
  const html = sessionStorage.getItem('mdp-resultado-' + id);
  if (!html) return ir('#/inicio');
  v.innerHTML = html;
}
// Una ronda del Desafío: su resultado y sus ejercicios. En cada uno decides tú: ✓ Revisado (entra en tu
// repaso) o Por revisar (amarillo, a tu lista de pendientes). Si no tocas nada, se queda como estaba.
function vDesafioRonda(v, id) {
  const d = datosDesafio(), x = d.hist.find(h => h.id === id);
  if (!x) return ir('#/desafio');
  const muerte = x.n === 'ms', hechos = x.hechos, sesionN = (x.ts || []).length;
  const titulo = muerte ? (hechos && hechos >= (d.record || 0) ? `¡Récord: ${hechos}!` : `Racha de ${hechos}`) : x.res === 'perdido' ? 'Ronda perdida' : x.res === 'limpio' ? '¡Desafío superado!' : 'Superado con ayuda';
  const otra = `#/repaso?desafio=${encodeURIComponent(x.k)}&dn=${x.n}${x.seg != null ? '&crono=1' : ''}`;
  const filas = (x.ts || []).map((tid, k) => {
    const t = D.obtener('tarjetas', tid), f = t && fichaDesafio(t); if (!f) return '';
    const fila = t.tipo === 'ejemplo' ? D.obtener('ejemplos', t.ref_id) : t.tipo === 'momento' ? D.obtener('momentos', t.ref_id) : { id: t.id, revisada_en: t.datos?.revisada_en || null };
    const pend = t.tipo !== 'linea' && marcadoRevisar(t);
    return `<div class="fila-c dr-fila"><a class="dr-enlace" href="${f.href}"><span class="res-punto ${x.rs?.[k] || 'bien'}"></span><span class="fila-txt"><b>${esc(f.titulo)}</b><small>${esc(f.sub)}${x.t?.[k] != null ? ' · ⏱ ' + reloj(x.t[k]) : ''}</small></span></a>
      <span class="dr-acc"><a class="btn peq dr-libre" href="#/tablero-libre/${t.id}?volver=${encodeURIComponent('#/desafio-ronda/' + x.id)}" aria-label="Probar jugadas en el tablero" title="Probar jugadas en el tablero">${ico('peon', 'peq')}</a><span class="fila-rev">${botonRevisada(fila)}</span>${t.tipo !== 'linea' ? `<button type="button" class="btn peq dr-pend${pend ? ' on' : ''}" data-pend="${t.id}">${pend ? '● Por revisar' : 'Por revisar'}</button><a class="btn peq lapiz" href="${hashEditar(t)}" aria-label="Editar este ejercicio" title="Editar este ejercicio">${ico('editar', 'peq')}</a>` : ''}</span></div>`;
  }).join('');
  v.innerHTML = `
    <div class="cab-vista"><a href="#/desafio" class="btn-ico" aria-label="Volver">${ico('atras')}</a><h1 class="oculto">Ronda</h1></div>
    <div class="rep-final desafio-fin ${x.res}">
      <span class="etq">${ico('copa', 'peq')} Desafío · ${esc(nombreDesafio(x.k))} · ${fechaCorta(String(x.f).slice(0, 10))}</span>
      <h2>${titulo}</h2>
      <p class="rep-msg">${muerte ? `${hechos} ${hechos === 1 ? 'ejercicio' : 'ejercicios'} seguidos sin fallar${x.ayuda ? `, ${x.ayuda} con pista` : ''} · récord: ${d.record || 0}` : `${hechos} de ${x.n}${x.ayuda ? ` · ${x.ayuda} con pista` : ''}`}</p>
      ${x.seg != null ? `<div class="rep-nota"><b>${reloj(x.seg)}</b></div><p class="nota">Tiempo total · ${reloj(x.seg / Math.max(1, sesionN))} de media por ejercicio</p>` : ''}
      <h3 class="sec">Los de esta ronda</h3><p class="nota dr-nota">Tú decides en cada uno: ✓ Revisado o Por revisar. Toca el nombre para verlo y vuelves aquí.</p>
      <div class="lista dr-lista">${filas}</div>
      <div class="botones col rep-accion">
        <a class="btn primario" href="${otra}&otra=${Date.now()}">Otra ronda</a>
        <a class="btn" href="#/desafio">Cambiar el desafío</a>
      </div>
    </div>`;
  for (const tid of x.ts || []) {
    const t = D.obtener('tarjetas', tid); if (!t) continue;
    if (t.tipo === 'ejemplo') { const e = D.obtener('ejemplos', t.ref_id); if (e) montarRevisada(v, e, y => D.guardar('ejemplos', y), () => {}); }
    else if (t.tipo === 'momento') { const m = D.obtener('momentos', t.ref_id); if (m) montarRevisada(v, m, y => D.guardar('momentos', y), () => {}); }
    else { const r = { id: t.id, revisada_en: t.datos?.revisada_en || null }; montarRevisada(v, r, y => revisarTramo(t, y.revisada_en), () => {}); }
  }
  v.querySelectorAll('[data-pend]').forEach(b => b.addEventListener('click', async () => {
    const t = D.obtener('tarjetas', b.dataset.pend), si = await alternarRevisar(t);
    b.classList.toggle('on', si); b.textContent = si ? '● Por revisar' : 'Por revisar';
    aviso(si ? 'Apuntado en «Por revisar»' : 'Quitado de «Por revisar»');
  }));
}
// Las tarjetas de los tres retos (Cálculo de variantes, Woodpecker y Desafío), del mismo molde y en el
// mismo orden en Inicio y en Entrenar → Memorias de Peón: icono y nombre, cómo vas y sus botones
const tarjetaReto = (icono, nombre, titulo, sub, botones) => `<div class="tarjeta wp reto">
      <span class="etq">${ico(icono, 'peq')} ${nombre}</span>
      <b>${titulo}</b>
      <small>${sub}</small>
      <div class="fila-btn">${botones}</div>
    </div>`;
const tarjetasReto = () => tarjetaCalculo() + tarjetaWoodpecker() + tarjetaDesafio();
// Desafío: la primera vez invita a jugar; después, «Repetir» el último o «Elegir otro»
function tarjetaDesafio() {
  const d = datosDesafio(), u = d.hist.at(-1), ult = d.ult;
  if (!u || !ult) return tarjetaReto('copa', 'Desafío', 'Un fallo y pierdes la ronda', 'Ejercicios al azar de todo, con tick o sin él: 3, 5, 10 o muerte súbita.', '<a class="btn primario" href="#/desafio">Elegir y empezar</a>');
  const tam = ult.n === 'ms' ? 'muerte súbita' : ult.n;
  return tarjetaReto('copa', `Desafío · ${esc(nombreDesafio(u.k))}`,
    `${u.n === 'ms' ? `Muerte súbita: racha de ${u.hechos}` : `${RES_DESAFIO[u.res]} · ${u.hechos} de ${u.n}`}${u.seg != null ? ` · ${reloj(u.seg)}` : ''}`,
    `Récord en muerte súbita: ${d.record || 0}`,
    `<a class="btn primario" href="#/repaso?desafio=${encodeURIComponent(ult.k)}&dn=${ult.n}${ult.crono ? '&crono=1' : ''}">Repetir: ${esc(nombreDesafio(ult.k))} · ${tam}${ult.crono ? ' · ⏱' : ''}</a><a class="btn" href="#/desafio">Elegir otro</a>`);
}
// ---------------------------------------------------------------------
//  CÁLCULO DE VARIANTES. Previsualizar: el tablero se queda 1, 2 o 3 jugadas antes, las imaginas y
//  juegas desde ahí. Calcular: tocas la variante entera, tus jugadas y las del rival, sin mover nada.
//  Se puede hacer una cosa, la otra o las dos. Estadísticas en ajustes.calculoEst = { bien, fallos, no, larga }
// ---------------------------------------------------------------------
const QUE_CALCULAR = `<p><b>Normal</b>: si la sacas al 2.º o 3.er intento, cuenta como <b>bien</b>. Si la dejas, no se apunta nada: juegas el ejercicio como siempre y eso es lo que cuenta.</p>
  <p><b>Exigente</b>, para jugadores fuertes: al 2.º intento cuenta como <b>regular</b> y, si la dejas, como <b>mal</b>.</p>
  <p><b>En tu repaso vale más</b>: si la sacas a la primera, el ejercicio vuelve a los 7 días y, a la segunda vez, queda asimilado. En las sesiones de Cálculo, no sacarla no le baja nada.</p>
  <p>Una jugada imposible, o una defensa del rival que no es la del ejercicio, nunca es un fallo. Se elige en Ajustes. Las estadísticas de cálculo cuentan siempre lo que pasó.</p>`;
const ejerciciosCalculo = (n, m, lista = todosDesafio().map(x => x.t)) => lista.filter(t => t.tipo !== 'linea' && (n || m)
  && (!n || jugadasAntes(t) >= n) && (!m || (x => (m >= MAX_VARIANTE ? x >= MAX_VARIANTE : x === m))(jugadasTuyas(t))));
const nombreCalculo = (n, m) => [n ? `Previsualizar ${n}` : '', m ? `Calcular ${m >= MAX_VARIANTE ? '4 o más' : m}` : ''].filter(Boolean).join(' · ') || 'Cálculo de variantes';
async function anotarCalculo(como, largo) {
  const e = { bien: 0, fallos: 0, no: 0, larga: 0, ...(ajustes().calculoEst || {}) };
  e[como]++; if (largo > e.larga) e.larga = largo;
  await guardarAjustes({ calculoEst: e });
  if (como !== 'no') { calculado = true; await apuntarDia('c' + Math.max(1, Math.min(4, largo))); }
}
// (6.45.0) Lo que haces cada día, para el entrenador: e ejercicios, l tramos, c1…c4 cálculos (por jugadas tuyas), f finales.
// Un ejercicio calculado cuenta como cálculo, no también como ejercicio
let calculado = false;
async function apuntarDia(k) {
  const hoy = R.hoyISO(), d = { ...(ajustes().diario || {}) };
  d[hoy] = { ...(d[hoy] || {}), [k]: (d[hoy]?.[k] || 0) + 1 };
  for (const x of Object.keys(d)) if (x < R.sumarDias(hoy, -400)) delete d[x];
  await guardarAjustes({ diario: d });
}
const statsCalculo = () => { const e = { bien: 0, fallos: 0, no: 0, larga: 0, ...(ajustes().calculoEst || {}) }, total = e.bien + e.fallos + e.no; return { ...e, total, pct: total ? Math.round((e.bien + e.fallos) / total * 100) : 0 }; };
const cifrasCalculo = () => { const e = statsCalculo(); return e.total ? `<div class="cifras cv-cifras">
    <div><b>${e.pct} %</b><span>variantes conseguidas</span></div>
    <div><b>${e.larga}</b><span>${e.larga === 1 ? 'jugada tuya' : 'jugadas tuyas'}, la más larga</span></div></div>
    <p class="nota cv-det">De ${e.total}: ${e.bien} a la primera, ${e.fallos} con fallos o pista y ${e.no} no conseguidas.</p>` : ''; };
// Las jugadas que hay que imaginar, grandes: las ya enseñadas, apagadas
function imaginaHtml(ej, k0, n, vistas) {
  const p = fenAntes(ej, k0).split(' ');
  return `<p class="rc-tit">Imagina ${n === 1 ? 'esta jugada' : `estas ${n} jugadas`}</p><p class="rc-jug">${Array.from({ length: n }, (_, k) => `<span class="${k < vistas ? 'vista' : ''}">${esc(textoSecuencia(ej.jugadas.slice(k0 + k * 2, k0 + k * 2 + 2), p[1], (+p[5] || 1) + k).replace(/([.…]) /g, '$1'))}</span>`).join(' ')}</p>`;
}
const hashCalculo = (n, m) => `#/repaso?${[n ? 'calculo=' + n : '', m ? 'variantes=' + m : ''].filter(Boolean).join('&')}`;
function tarjetaCalculo() {
  const e = statsCalculo(), u = ajustes().calculoUlt;
  if (!e.total && !u) return tarjetaReto('calculo', 'Cálculo de variantes', 'Calcula sin mover las piezas', 'Imagina las jugadas, las tuyas y las del rival, hasta el final. Tú eliges cuántas.', '<a class="btn primario" href="#/calculo">Elegir y empezar</a>');
  return tarjetaReto('calculo', 'Cálculo de variantes',
    e.total ? `${e.pct} % de variantes conseguidas` : 'Calcula sin mover las piezas',
    e.larga ? `La más larga: ${e.larga} ${e.larga === 1 ? 'jugada tuya' : 'jugadas tuyas'}` : 'Aún no has completado ninguna variante',
    u && (u.n || u.m) ? `<a class="btn primario" href="${hashCalculo(u.n, u.m)}">Repetir: ${nombreCalculo(u.n, u.m)}</a><a class="btn" href="#/calculo">Elegir otro</a>` : '<a class="btn primario" href="#/calculo">Elegir y empezar</a>');
}
async function vCalculo(v) {
  const u = ajustes().calculoUlt || { n: 0, m: 2 }, primera = !localStorage.getItem('mdp-calculo-idea');
  const fila = (nombre, ops, val) => `<div class="d-tam" role="radiogroup" aria-labelledby="cv-${nombre}">${ops.map(([k, t]) => `<label class="opcion"><input type="radio" name="${nombre}" value="${k}"${+k === val ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
  v.innerHTML = `
    <div class="cab-vista"><a href="#/entrenar/mdp" class="btn-ico" aria-label="Volver">${ico('atras')}</a><h1>Cálculo de variantes</h1></div>
    ${primera ? '<div class="tarjeta cv-idea"><p>Aquí calculas con <b>tus</b> ejercicios. Míralos, amplíalos y edítalos a tu gusto; cuando des uno por bueno, ponle el tick verde. Para calcular, un ejercicio necesita al menos 2 jugadas tuyas.</p><button type="button" class="btn peq" id="cv-vale">Entendido</button></div>' : ''}
    <form class="tarjeta desafio-f" id="f-calculo">
      <div><b id="cv-n">Previsualizar</b><small>El tablero se queda antes de la pregunta. Lees las jugadas, las imaginas y juegas desde ahí.</small></div>
      ${fila('n', [[0, 'No'], [1, '1'], [2, '2'], [3, '3']], u.n)}
      <div><b id="cv-m">Calcular</b><small>Tocas o escribes la variante entera, tus jugadas y las del rival, sin que se mueva nada. Se cuentan las tuyas.</small></div>
      ${fila('m', [[0, 'No'], [2, '2'], [3, '3'], [4, '4 o más']], u.m)}
      <p class="cv-hay" id="cv-hay" aria-live="polite">Contando tus ejercicios…</p>
      <button class="btn primario ancho" type="submit" disabled>${ico('calculo', 'peq')} Empezar</button>
    </form>
    ${statsCalculo().total ? `<h3 class="sec">Tus variantes</h3>${cifrasCalculo()}` : ''}
    <p class="nota">Entran todos tus ejercicios, tengan tick o no. Los que saques cuentan como bien en tu repaso; los que no, no bajan.</p>`;
  v.querySelector('#cv-vale')?.addEventListener('click', e => { localStorage.setItem('mdp-calculo-idea', '1'); e.currentTarget.closest('.cv-idea').remove(); });
  const f = v.querySelector('#f-calculo'), leer = () => [+f.n.value, +f.m.value];
  let lista = null;
  const contar = () => {
    if (!lista) return;
    const [n, m] = leer(), hay = ejerciciosCalculo(n, m, lista).length;
    v.querySelector('#cv-hay').innerHTML = !n && !m ? 'Elige al menos una de las dos.' : `<b>${hay}</b> ${hay === 1 ? 'ejercicio' : 'ejercicios'} para elegir · tandas de ${Math.min(hay, R.SESION_RAPIDA) || R.SESION_RAPIDA}`;
    f.querySelector('[type=submit]').disabled = !hay;
  };
  f.addEventListener('change', contar);
  f.addEventListener('submit', e => { e.preventDefault(); const [n, m] = leer(); if (n || m) ir(hashCalculo(n, m)); });
  await prepararTarjetas();
  await new Promise(ok => setTimeout(ok, 30));   // primero se ve la pantalla
  if (!v.isConnected) return;
  lista = todosDesafio().map(x => x.t); contar();
}
// (6.40.0) Los tres juegos juntos: desde «Juegos», en Inicio
function vJuegos(v) {
  v.innerHTML = `<div class="cab-vista"><a href="#/inicio" class="btn-ico">${ico('atras')}</a><h1>Juegos</h1></div>${SR.tarjeta()}${MJ.tarjeta()}${FI.tarjeta()}`;
}
function vEntrenarMdP(v) {
  const dif = jugadasDificiles().length, rev = (ajustes().revisar || []).length;
  v.innerHTML = `
    <div class="cab-vista"><a href="#/entrenar" class="btn-ico">${ico('atras')}</a><h1>Memorias de Peón</h1></div>
    ${tarjetasReto()}${SR.tarjeta()}${MJ.tarjeta()}${FI.tarjeta()}
    <h3 class="sec">Más formas de entrenar</h3>
    ${dif ? `<a class="tarjeta practicar" href="#/repaso?dificiles=1">${ico('llama')}<span><b>Mis jugadas difíciles</b><small>${dif} ${dif === 1 ? 'jugada' : 'jugadas'} de tu repertorio que sueles fallar</small></span>${ico('flecha', 'peq')}</a>` : ''}
    <a class="tarjeta practicar" href="#/repaso?n=5&ciegas=1">${ico('ojo')}<span><b>Repaso a ciegas</b><small>Nivel básico: mira la posición, oculta las piezas y juega de memoria</small></span>${ico('flecha', 'peq')}</a>
    <a class="tarjeta practicar" href="#/tecnicas">${ico('bandera')}<span><b>Técnicas</b><small>Lo esencial que hay que saber: practícalo aquí o en Lichess, y añade las tuyas</small></span>${ico('flecha', 'peq')}</a>
    ${rev ? `<a class="tarjeta practicar" href="#/revisar">${ico('editar')}<span><b>Ejercicios para revisar</b><small>${rev} ${rev === 1 ? 'marcado' : 'marcados'}: sácalos en PGN, continúalos en Lichess y devuélvelos pulidos</small></span>${ico('flecha', 'peq')}</a>` : ''}`;
}
function vEntrenarLichess(v) {
  const usuarioL = ajustes().lichess;
  v.innerHTML = `
    <div class="cab-vista"><a href="#/entrenar" class="btn-ico">${ico('atras')}</a><h1>Lichess</h1></div>
    <p class="intro">Se abren en Lichess. Necesitan conexión.</p>
    ${usuarioL ? `<a class="tarjeta practicar" href="${LICHESS}/@/${encodeURIComponent(usuarioL)}" target="_blank" rel="noopener">${ico('peon')}<span><b>Mi perfil de Lichess</b><small>@${esc(usuarioL)}</small></span>${ico('externo', 'peq')}</a>`
      : `<a class="tarjeta practicar" href="#/ajustes">${ico('peon')}<span><b>Mi perfil de Lichess</b><small>Pon tu usuario en Ajustes</small></span>${ico('flecha', 'peq')}</a>`}
    ${GRUPOS_LICHESS.map(([g, i, enlaces]) => `
      <h3 class="sec">${ico(i, 'peq')} ${g}</h3>
      <div class="enlaces">
        ${enlaces.map(([n, u, d]) => `<a class="enlace" href="${u}" target="_blank" rel="noopener"><b>${n}</b>${d ? `<small>${d}</small>` : ''}</a>`).join('')}
      </div>`).join('')}`;
}

// ---------------------------------------------------------------------
//  AJUSTES
// ---------------------------------------------------------------------
// =====================================================================
//  REVISIÓN EN LICHESS: lo que aún no tiene tick se envía a un estudio tuyo («MdP · Revisión»),
//  uno por capítulo. Allí lo revisas con el motor (corriges o completas jugadas; borras el capítulo
//  de lo que no te guste) y «Traer revisión de Lichess» lo devuelve: actualiza las jugadas (tus comentarios se
//  quedan), pone flechas automáticas donde no hayas dibujado, borra aquí lo que borraste allí (te
//  pregunta antes) y vacía el estudio. El tick lo pones tú en MdP.
//  · Permiso: OAuth de Lichess con PKCE (sin claves): estudios, leer y escribir. El permiso se guarda
//    solo en este dispositivo; el estudio y lo enviado, en tus ajustes (en todos).
//  · Cada capítulo lleva la etiqueta [MdP "e:id"] (ejemplo), "m:id" (momento) o "l:id" (línea).
// =====================================================================
const CLIENTE_L = 'memorias-de-peon', MAX_CAPS = 63;
const tokenL = () => { try { return localStorage.getItem('mdp-lichess-token') || ''; } catch { return ''; } };
const revL = () => ({ estudio: '', items: {}, ...(ajustes().revisionL || {}) });
const guardarRevL = x => guardarAjustes({ revisionL: { ...revL(), ...x } });
const idEstudioL = t => (String(t || '').match(/study\/([A-Za-z0-9]{8})/) || String(t || '').trim().match(/^([A-Za-z0-9]{8})$/) || [])[1] || '';
const b64url = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const vueltaL = () => location.origin + location.pathname;
async function conectarLichess() {
  const verifier = b64url(crypto.getRandomValues(new Uint8Array(32)));
  const challenge = b64url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))));
  const state = b64url(crypto.getRandomValues(new Uint8Array(12)));
  localStorage.setItem('mdp-oauth-l', JSON.stringify({ verifier, state }));
  location.href = `${LICHESS}/oauth?${new URLSearchParams({ response_type: 'code', client_id: CLIENTE_L, redirect_uri: vueltaL(),
    code_challenge_method: 'S256', code_challenge: challenge, scope: 'study:read study:write', state })}`;
}
// Al volver de Lichess (…/?code=…&state=…): se cambia el código por el permiso y se limpia la dirección
async function volverDeLichess() {
  const q = new URLSearchParams(location.search);
  if (!q.get('state') || !(q.get('code') || q.get('error'))) return null;
  let guardado = null; try { guardado = JSON.parse(localStorage.getItem('mdp-oauth-l') || 'null'); } catch { /* nada */ }
  history.replaceState(null, '', location.pathname + '#/ajustes?ir=revision');
  if (!guardado || guardado.state !== q.get('state')) return 'La conexión con Lichess no se pudo comprobar. Vuelve a pulsar «Conectar con Lichess».';
  localStorage.removeItem('mdp-oauth-l');
  if (q.get('error')) return 'No diste permiso en Lichess: MdP no podrá usar tus estudios.';
  try {
    const r = await fetch(`${LICHESS}/api/token`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ grant_type: 'authorization_code', code: q.get('code'), code_verifier: guardado.verifier, redirect_uri: vueltaL(), client_id: CLIENTE_L }) });
    const j = await r.json();
    if (!j.access_token) return 'Lichess no dio el permiso. Prueba otra vez.';
    localStorage.setItem('mdp-lichess-token', j.access_token);
    return 'ok';
  } catch { return 'No se pudo hablar con Lichess. Prueba otra vez con conexión.'; }
}
// Sin permiso de Lichess en este dispositivo (nunca dado, caducado o borrado por Safari): aviso con «Conectar»
const TEXTO_CONECTAR_L = 'Vuelve a conectar Lichess en este dispositivo. El permiso se da una vez en cada uno (iPhone, iPad y Mac) y Safari puede borrarlo si pasas unos días sin abrir la app.';
const errorConectarL = () => Object.assign(new Error(TEXTO_CONECTAR_L), { conectar: true });
const avisoErrorL = e => (e?.conectar ? aviso(e.message, { texto: 'Conectar', alPulsar: () => conectarLichess() }) : aviso(e?.message || String(e)));
async function fetchL(ruta, opciones = {}) {
  const r = await fetch(LICHESS + ruta, { ...opciones, headers: { Authorization: 'Bearer ' + tokenL(), ...(opciones.headers || {}) } });
  if (r.status === 401) { localStorage.removeItem('mdp-lichess-token'); throw errorConectarL(); }
  if (r.status === 403 || r.status === 404) throw new Error('Lichess no deja usar ese estudio. Comprueba la dirección en Ajustes (tiene que ser tuyo).');
  if (r.status === 429) throw new Error('Lichess pide esperar un minuto. Vuelve a probar en un momento.');
  if (!r.ok) throw new Error(`Lichess respondió con un error (${r.status}).`);
  return r;
}

// Qué se revisa de cada bloque: lo que aún no tiene tick. f: ficha · k: clase · p: partida · l: línea
function piezaRev(tipo, x, a) {
  if (tipo === 'l') {
    const ej = leerPgn(x.pgn);
    return ej && ej.jugadas.length ? { k: 'l:' + x.id, titulo: x.nombre || tipoLinea(a, x), ej, lado: a.color === 'black' ? 'b' : 'w', orient: a.color === 'black' ? 'black' : 'white' } : null;
  }
  const ej = tipo === 'm' ? leerPgn(x.pgn) : ejDe(x);
  if (!ej || !ej.jugadas.length) return null;
  const ply = tipo === 'm' ? 0 : plyDeVista(x, ej), lado = fenDe(ej, ply).split(' ')[1];
  const p = tipo === 'm' && D.obtener('partidas', x.partida_id);
  return { k: tipo + ':' + x.id, titulo: tipo === 'm' ? (p ? tituloMomento(x, p, { paraLichess: true }) : 'Momento') : x.titulo || 'Ejemplo', ej, lado, desde: ply,
    orient: (tipo === 'm' ? p?.color : x.orientacion) || (lado === 'b' ? 'black' : 'white') };
}
function piezasRevision(tipo, x, a) {
  if (tipo === 'f') return ejemplosDe(x.id).filter(e => !e.borrado_en && !e.revisada_en).map(e => piezaRev('e', e)).filter(Boolean);
  if (tipo === 'k') return ejemplosDeClase(x.id).filter(e => !e.revisada_en).map(e => piezaRev('e', e)).filter(Boolean);
  if (tipo === 'p') return momentosDe(x.id).filter(m => m.es_ejercicio && !m.revisada_en).map(m => piezaRev('m', m)).filter(Boolean);
  if (tipo === 'l') return tramosConTarjeta(a, x).every(tr => tr.t?.datos?.revisada_en) ? [] : [piezaRev('l', x, a)].filter(Boolean);
  return [];
}
function nombreCont(tipo, x, a) {
  return tipo === 'f' ? `Ficha · ${x.titulo}` : tipo === 'k' ? `Clase · ${x.titulo || fechaLarga(x.fecha)}` : tipo === 'p' ? `Partida · vs ${x.rival || 'rival'}` : `Línea · ${a.nombre} · ${x.nombre || tipoLinea(a, x)}`;
}
const AYUDA_REV = `<details class="rev-ayuda"><summary aria-label="Cómo funciona la revisión en Lichess">?</summary>
  <ol><li><b>Enviar a revisar en Lichess</b> manda lo que aún no tiene tick a tu estudio «MdP · Revisión» (se conecta en Ajustes, una vez en cada dispositivo: iPhone, iPad y Mac).</li>
  <li><b>Revisa allí con el motor</b>: corrige o completa jugadas; borra el capítulo de lo que no te guste. Los comentarios, mejor en MdP.</li>
  <li><b>Traer revisión de Lichess</b>: se actualizan las jugadas y el estudio se vacía. Luego, en MdP, pon el tick a lo que des por bueno.</li></ol></details>`;
// El botón de cada bloque: «Enviar a revisar en Lichess (n)» y, ya enviado, «Traer revisión de Lichess»
function botonRevision(tipo, x, a = null) {
  if (!x?.id || REGALO) return '';   // regalo: se revisa con «Analizar» (Stockfish, aquí dentro)
  const cont = tipo + ':' + x.id, enviados = Object.values(revL().items).filter(i => i.cont === cont).length;
  const pend = enviados ? 0 : piezasRevision(tipo, x, a).length;
  if (!enviados && !pend) return '';
  return `<div class="revision-l">${enviados
    ? `<button type="button" class="btn peq" data-rev-traer>${ico('descargar', 'peq')} Traer revisión de Lichess <small>${enviados}</small></button>`
    : `<button type="button" class="btn peq" data-rev-enviar="${cont}" data-rev-a="${a?.id || ''}">${ico('subir', 'peq')} Enviar a revisar en Lichess <small>${pend}</small></button>`}${AYUDA_REV}</div>`;
}
function montarRevision(v, repintar) {
  v.querySelectorAll('[data-rev-enviar]').forEach(b => b.addEventListener('click', async () => {
    const [tipo, id] = b.dataset.revEnviar.split(':'), a = b.dataset.revA ? D.obtener('repertorio', b.dataset.revA) : null;
    const x = tipo === 'f' ? D.obtener('conceptos', id) : tipo === 'k' ? D.obtener('clases', id) : tipo === 'p' ? D.obtener('partidas', id) : (a?.lineas || []).find(l => l.id === id);
    if (!x) return;
    b.disabled = true;
    try { aviso(await enviarARevisar(tipo, x, a)); repintar(); } catch (e) { avisoErrorL(e); b.disabled = false; }
  }));
  v.querySelectorAll('[data-rev-traer]').forEach(b => b.addEventListener('click', async () => {
    b.disabled = true;
    try { aviso(await traerRevision()); repintar(); } catch (e) { avisoErrorL(e); b.disabled = false; }
  }));
}
function listoParaRevisar() {
  if (!tokenL()) throw errorConectarL();
  if (!revL().estudio) { ir('#/ajustes?ir=revision'); throw new Error('Falta la dirección de tu estudio «MdP · Revisión» (Ajustes › Revisión en Lichess).'); }
}
const tagPgn = (k, x) => `[${k} "${String(x || '').replace(/["\\]/g, "'")}"]`;
function pgnCapitulo(pz, cont) {
  const cuerpo = aPgn(pz.ej), conFen = cuerpo.startsWith('[');
  return [tagPgn('Event', cont), tagPgn('White', pz.titulo), tagPgn('Black', 'MdP'), tagPgn('MdP', pz.k)].join('\n') + (conFen ? '\n' : '\n\n') + cuerpo;
}
async function enviarARevisar(tipo, x, a) {
  listoParaRevisar();
  const r = revL(), cont = tipo + ':' + x.id, nombre = nombreCont(tipo, x, a);
  const todas = piezasRevision(tipo, x, a), hueco = MAX_CAPS - Object.keys(r.items).length;
  if (!todas.length) return 'No hay nada sin tick que enviar.';
  if (hueco <= 0) throw new Error('Tu estudio de revisión está lleno (64 capítulos). Usa «Traer revisión de Lichess» antes de enviar más.');
  const lote = todas.slice(0, hueco), items = { ...r.items };
  for (const orient of ['white', 'black']) {
    const grupo = lote.filter(pz => pz.orient === orient);
    if (!grupo.length) continue;
    const res = await fetchL(`/api/study/${r.estudio}/import-pgn`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ pgn: grupo.map(pz => pgnCapitulo(pz, nombre)).join('\n\n\n'), orientation: orient, variant: 'standard', name: grupo[0].titulo }) });
    const caps = (await res.json().catch(() => ({}))).chapters || [];
    grupo.forEach((pz, i) => { items[pz.k] = { cont, nombre, titulo: pz.titulo, cap: caps[i]?.id || null }; });
  }
  await guardarRevL({ items });
  const resto = todas.length - lote.length;
  return `${lote.length} ${lote.length === 1 ? 'enviado' : 'enviados'} a tu estudio de Lichess${resto ? `. Faltan ${resto}: usa «Traer revisión de Lichess» y envía el resto` : ''}.`;
}
// Las partidas de un PGN con varias (el estudio entero)
// Las partidas de un PGN con varias (el estudio entero): cada una empieza por sus etiquetas
const partesPgn = t => String(t || '').replace(/\r/g, '').split(/\n\s*\n(?=\[[A-Za-z])/).map(x => x.trim()).filter(Boolean);
const tagDe = (pgn, k) => (pgn.match(new RegExp(`\\[${k}\\s+"([^"]*)"\\]`)) || [])[1] || '';
async function traerRevision() {
  listoParaRevisar();
  const r = revL(), items = { ...r.items };
  if (!Object.keys(items).length) return 'No hay nada enviado a revisar.';
  const res = await fetchL(`/api/study/${r.estudio}.pgn?comments=true&variations=false&clocks=false`, { headers: { Accept: 'application/x-chess-pgn' } });
  const caps = partesPgn(await res.text()).map(pgn => ({ pgn, k: tagDe(pgn, 'MdP'), cap: (tagDe(pgn, 'ChapterURL').match(/\/([A-Za-z0-9]{8})$/) || [])[1] || '' }));
  const porCap = new Map(caps.filter(c => c.cap).map(c => [c.cap, c])), porK = new Map(caps.filter(c => c.k).map(c => [c.k, c]));
  let cambiados = 0, flechas = 0; const borradas = [], aBorrarL = [];
  for (const [k, it] of Object.entries(items)) {
    const c = porK.get(k) || (it.cap && porCap.get(it.cap));
    if (!c) { borradas.push([k, it]); continue; }
    if (c.cap) aBorrarL.push(c.cap);
    const [tipo, id] = k.split(':');
    if (tipo === 'l') {
      const x = lineaPorId(id); if (!x) continue;
      const viejo = leerPgn(x.l.pgn); if (!viejo) continue;
      const f = fusionarRevision(viejo, c.pgn), n = completarFlechas(f.ej, x.a.color === 'black' ? 'b' : 'w');
      if (f.cambia || n) { x.l.pgn = aPgn(f.ej); await D.guardar('repertorio', x.a); cambiados += f.cambia ? 1 : 0; flechas += n; }
      continue;
    }
    const tabla = tipo === 'm' ? 'momentos' : 'ejemplos', fila = D.obtener(tabla, id); if (!fila) continue;
    const pz = piezaRev(tipo, fila); if (!pz) continue;
    const f = fusionarRevision(pz.ej, c.pgn), n = completarFlechas(f.ej, pz.lado, pz.desde || 0);
    if (f.cambia || n) { fila.pgn = aPgn(f.ej); await D.guardar(tabla, fila); cambiados += f.cambia ? 1 : 0; flechas += n; }
  }
  // Lo que borraste en Lichess: se borra aquí, si quieres (las líneas no se borran nunca desde aquí)
  let nBorr = 0;
  const borrables = borradas.filter(([k]) => !k.startsWith('l:'));
  if (borrables.length && confirm(`En Lichess borraste ${borrables.length === 1 ? 'este capítulo' : `${borrables.length} capítulos`}:\n\n${borrables.map(([, it]) => '· ' + it.titulo).join('\n')}\n\n¿${borrables.length === 1 ? 'Lo' : 'Los'} borro también en MdP?`)) {
    for (const [k] of borrables) { const [tipo, id] = k.split(':'); await D.borrar(tipo === 'm' ? 'momentos' : 'ejemplos', id); nBorr++; }
  }
  // El estudio se vacía (sus capítulos enviados por MdP)
  for (const cap of aBorrarL) { try { await fetchL(`/api/study/${r.estudio}/${cap}`, { method: 'DELETE' }); } catch (e) { console.warn(e); } }
  await guardarRevL({ items: {} });
  return [`Revisión traída: ${cambiados} con jugadas nuevas`, flechas ? `${flechas} jugadas con flechas automáticas` : '', nBorr ? `${nBorr} borrados` : '',
    'El estudio queda vacío. Ahora pon el tick a lo que des por bueno.'].filter(Boolean).join(' · ');
}
// Ajustes › Revisión en Lichess
function ajustesRevision() {
  if (REGALO) return '';
  const r = revL(), con = !!tokenL(), items = Object.values(r.items);
  const porCont = [...items.reduce((m, it) => m.set(it.nombre, (m.get(it.nombre) || 0) + 1), new Map())];
  return `<fieldset id="revision"><legend>Revisión en Lichess</legend>
    <p class="nota">«Enviar a revisar en Lichess» manda a un estudio tuyo lo que aún no tiene tick; lo revisas allí con el motor y lo devuelves con «Traer revisión de Lichess». ${AYUDA_REV}</p>
    ${con ? `<p class="rev-estado ok">${ico('check', 'peq')} MdP está conectado con tu Lichess en este dispositivo. <button type="button" class="enlace-acc" id="rev-descon">Desconectar</button></p>`
      : `<p class="rev-estado">MdP aún no puede usar tus estudios desde este dispositivo. El permiso se da una vez en cada uno (iPhone, iPad y Mac).</p><button type="button" class="btn primario peq" id="rev-con">Conectar con Lichess</button>
        <p class="nota">Te lleva a Lichess, que te pide permiso para que MdP lea y escriba tus estudios. Pulsa «Autorizar» y vuelves aquí. Sin claves ni contraseñas. Con la conexión, además, «Jugar mis líneas» te pone a prueba con lo que juega de verdad la gente de tu nivel.</p>`}
    <label>Tu estudio «MdP · Revisión» <small>(su dirección de Lichess)</small><input id="rev-estudio" value="${r.estudio ? 'https://lichess.org/study/' + esc(r.estudio) : ''}" placeholder="https://lichess.org/study/AbCd1234" autocapitalize="off" autocorrect="off"></label>
    <p class="nota">Créalo una vez en Lichess (Aprender › Estudios › +), con visibilidad Privado, y pega aquí su dirección.</p>
    ${items.length ? `<p class="aj-sub">Enviado a revisar <small>${items.length} de 64</small></p>
      <ul class="rev-lista">${porCont.map(([n, k]) => `<li>${esc(n)} <small>${k}</small></li>`).join('')}</ul>
      <div class="fila-btn"><button type="button" class="btn primario peq" data-rev-traer>${ico('descargar', 'peq')} Traer revisión de Lichess</button>
        <a class="btn peq" href="https://lichess.org/study/${esc(r.estudio)}" target="_blank" rel="noopener">${ico('externo', 'peq')} Abrir el estudio</a></div>` : ''}
  </fieldset>`;
}
function montarAjustesRevision(v) {
  v.querySelector('#rev-con')?.addEventListener('click', () => conectarLichess());
  v.querySelector('#rev-descon')?.addEventListener('click', () => { localStorage.removeItem('mdp-lichess-token'); aviso('Desconectado de Lichess en este dispositivo'); pintar(true); });
  v.querySelector('#rev-estudio')?.addEventListener('change', async e => {
    const id = idEstudioL(e.target.value);
    if (e.target.value.trim() && !id) return aviso('Esa dirección no parece de un estudio de Lichess');
    await guardarRevL({ estudio: id }); aviso(id ? 'Estudio guardado' : 'Estudio quitado');
  });
  montarRevision(v, () => pintar(true));
}

function vAjustes(v) {
  const a = ajustes(), sl = syncL();
  const radio = (nombre, valor, texto) => `<label class="opcion"><input type="radio" name="${nombre}" value="${valor}" ${a[nombre] === valor ? 'checked' : ''}><span>${texto}</span></label>`;
  const ult = D.estadoSync.ultima ? D.estadoSync.ultima.toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' }) : 'nunca';
  v.innerHTML = `
    <div class="cab-vista"><h1>Ajustes</h1></div>
    <form id="f-aj" class="form">
      <fieldset><legend>Aspecto</legend>
        <div class="opciones">${radio('tema', 'auto', 'Según el móvil')}${radio('tema', 'claro', 'Claro')}${radio('tema', 'oscuro', 'Oscuro')}</div>
        <span class="aj-sub">Letra de lectura <small>(en este dispositivo)</small></span>
        <div class="opciones">${[['pequena', 'Pequeña'], ['normal', 'Normal'], ['grande', 'Grande']].map(([k, t]) => `<label class="opcion"><input type="radio" name="letra" value="${k}" ${letraCom() === k ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div>
        <p class="pista-rep aj-muestra">La torre ocupa la columna abierta y amenaza con entrar en séptima.</p>
        <p class="nota">Cambia lo que se lee: teoría, apuntes, libros, explicaciones y comentarios. Los títulos y los botones no.</p></fieldset>
      <fieldset><legend>Tablero</legend>
        <div class="opciones tableros">
          ${[['madera', 'Madera'], ['azul', 'Azul'], ['verde', 'Verde']].map(([k, t]) => `<label class="opcion tab-op"><input type="radio" name="tablero" value="${k}" ${a.tablero === k ? 'checked' : ''}><span class="muestra ${k}"></span><span>${t}</span></label>`).join('')}
        </div></fieldset>
      <fieldset><legend>Notación</legend>
        <div class="opciones">${radio('notacion', 'espanol', 'Española (Cf3)')}${radio('notacion', 'letras', 'Inglesa (Nf3)')}${radio('notacion', 'figuras', 'Figuras (♘f3)')}</div></fieldset>
      <fieldset><legend>Entrenamiento</legend>
        <label class="check"><input type="checkbox" name="soloTick" ${a.soloTick ? 'checked' : ''}><span>Repasar solo los ejercicios revisados (con tick) <small>(apagado: te salen todos, los nuevos poco a poco; los que no llevan tu tick, con «Sin revisar»)</small></span></label>
        <div class="aj-calc"><span class="aj-sub">Nivel de los ejercicios</span><details class="que"><summary aria-label="Cómo se eligen">?</summary><div class="que-txt"><p>Según tu Elo de Lichess en rápidas o blitz, de estos dos el que elijas. En <b>Repasar 10</b> salen 2 fáciles, 6 de tu nivel y 2 difíciles; en <b>Repasar 5</b>, 1, 3 y 1.</p><p>De tu nivel es desde 50 puntos menos hasta 150 más. Difícil, hasta 400 más.</p><p>Lo que has fallado y toca repasar sale primero, sea del nivel que sea (hasta la mitad de la tanda). Tus líneas, tus partidas y lo que no lleva nivel cuentan como de tu nivel.</p></div></details></div>
        <div class="opciones">${radio('nivelEj', 'alto', 'Mi Elo más alto')}${radio('nivelEj', 'bajo', 'El más bajo')}${radio('nivelEj', 'mezcla', 'Mezclados')}</div>
        <p class="nota">${a.nivelEj === 'mezcla' ? 'Salen de todos los niveles.' : (e => (e ? `Ahora: ${e}.` : 'Pon tu usuario de Lichess más abajo y se ajustará solo. Mientras tanto, mezclados.'))(eloLichess(a.nivelEj === 'bajo' ? 'bajo' : 'alto'))}</p>
        <label class="check"><input type="checkbox" name="casillas" ${a.casillas ? 'checked' : ''}><span>Mostrar casillas posibles <small>(al tocar una pieza, puntos donde puede ir, como en Lichess)</small></span></label>
        <label class="check"><input type="checkbox" name="sonido" ${a.sonido !== false ? 'checked' : ''}><span>Sonido al mover, capturar, fallar y terminar</span></label>
        <label class="check"><input type="checkbox" name="vibrar" ${a.vibrar !== false ? 'checked' : ''}><span>Vibrar al fallar <small>(solo en Android: el iPhone no lo permite desde una web)</small></span></label>
        <div class="aj-calc"><span class="aj-sub">El nombre del ejercicio</span><details class="que"><summary aria-label="Qué cambia">?</summary><div class="que-txt"><p><b>Oculto</b>: practicas sin saber el tema, como en una partida. Se tapan el nombre y las preguntas que lo dicen («Mate en 2», «Desviación»); los ves al terminar o como última pista.</p><p><b>Visible</b>: el nombre y la pregunta, desde el principio.</p><p>Si un comentario o una pregunta dice demasiado, edítalo: son tus ejercicios.</p></div></details></div>
        <div class="opciones">${radio('nombres', 'ocultos', 'Oculto')}${radio('nombres', 'visibles', 'Visible')}</div>
        <div class="aj-calc"><span class="aj-sub">Al calcular una variante en tu repaso</span><details class="que"><summary aria-label="Qué cambia">?</summary><div class="que-txt">${QUE_CALCULAR}</div></details></div>
        <div class="opciones">${radio('alCalcular', 'normal', 'Normal')}${radio('alCalcular', 'exigente', 'Exigente')}</div></fieldset>
      <fieldset id="lichess"><legend>Lichess</legend>
        <label>Tu usuario<input name="lichess" value="${esc(a.lichess)}" placeholder="usuario" autocapitalize="off" autocorrect="off"></label>
        <p class="nota">Con tu usuario, la app lee tus partidas públicas de Lichess (sin contraseña ni permisos). En «Mis partidas» eliges cuáles traer, o las traes todas; estos filtros se aplican siempre.</p>
        <p class="aj-sub">Ritmos <small>(según la clasificación de Lichess)</small></p>
        <div class="opciones ritmos-l">${RITMOS_L.map(([k, t, d]) => `<label class="check"><input type="checkbox" name="ls-ritmo" value="${k}" ${sl.ritmos.includes(k) ? 'checked' : ''}><span>${t} <small>${d}</small></span></label>`).join('')}</div>
        <label class="check"><input type="checkbox" name="ls-puntuadas" ${sl.puntuadas ? 'checked' : ''}><span>Solo partidas puntuadas <small>(no las amistosas)</small></span></label>
        <label class="check"><input type="checkbox" name="ls-aperturas" ${sl.aperturas ? 'checked' : ''}><span>Solo las de tu repertorio <small>(tus 3 primeras jugadas son las de alguna de tus líneas; si el rival se sale antes, se trae como «respuesta sin preparar»). Apágalo para traer también las de otras aperturas.</small></span></label>
        <label class="check"><input type="checkbox" name="ls-auto" ${sl.autoAbrir ? 'checked' : ''}><span>Traer solas las nuevas al abrir la app <small>(apagado de serie: normalmente las eliges tú; como mucho cada 3 horas)</small></span></label>
        <p class="nota">Para traer partidas, ve a «Mis partidas»: allí eliges cuáles o las traes todas.</p></fieldset>
      ${ajustesRevision()}
      <fieldset><legend>Ayuda</legend>
        <label class="check"><input type="checkbox" name="primerosPasos" ${a.primerosPasos !== false ? 'checked' : ''}><span>Mostrar «Primeros pasos» en Inicio <small>(desaparece sola cuando los completas)</small></span></label>
        <p class="nota">En cada pantalla, el botón <b>?</b> explica para qué sirve. El manual completo está en <a href="#/guia">Guía</a>.</p></fieldset>
      ${REGALO ? `<fieldset><legend>Tu dispositivo</legend>
        <div class="opciones">${RG.DISPOSITIVOS.map(([k, , t]) => radio('dispositivo', k, t)).join('')}</div>
        <p class="nota">Para explicarte cómo instalarla y dónde van tus copias.</p><p class="nota" id="aj-persist"></p></fieldset>` : `<fieldset><legend>Nube</legend>
        <label class="check"><input type="checkbox" name="subida" ${a.subida ? 'checked' : ''}><span>Subir los cambios automáticamente cuando haya conexión</span></label>
        <p class="nota">Última sincronización: ${ult}. Cambios sin subir: ${D.pendientes()}.</p>
        <p class="nota" id="aj-persist"></p>
        ${D.estadoSync.error ? `<p class="error">${esc(D.estadoSync.error)}${D.estadoSync.detalle ? `<br><small>Detalle técnico: ${esc(D.estadoSync.detalle)}</small>` : ''}</p>` : ''}
        <button type="button" class="btn" id="sincr">${ico('nube', 'peq')} Sincronizar ahora</button>
      </fieldset>`}
      <fieldset id="copia"><legend>Copia de seguridad</legend>
        ${REGALO ? `<p class="nota">Todo lo tuyo está en este dispositivo: la copia es lo que lo protege. ${RG.diasSinCopia() === null ? 'Aún no has hecho ninguna.' : `La última, hace ${RG.diasSinCopia()} ${RG.diasSinCopia() === 1 ? 'día' : 'días'}.`}</p>${RG.textoCopias(a.dispositivo)}`
          : '<p class="nota">Tus datos ya están en Supabase. Esto es una copia extra en un archivo, por si acaso.</p>'}
        <div class="fila-btn">
          <button type="button" class="btn${REGALO ? ' primario' : ''}" id="copia-json">${ico('descargar', 'peq')} ${REGALO ? 'Hacer copia' : 'Descargar copia completa'}</button>
          <button type="button" class="btn" id="copia-pgn">${ico('descargar', 'peq')} Ejemplos en PGN</button>
        </div>
        ${REGALO ? '' : `<p class="aj-sub">Copia para compartir</p>
        <p class="nota">Para darle la app a otra persona: van tus fichas con todos sus ejemplos y prácticas, el glosario, las técnicas y tu bibliografía. No van tus partidas, tus repasos ni tu progreso, tus notas, tus clases ni tus preguntas al maestro. En los títulos, «Mi apertura ·» pasa a «Apertura ·» y «Mi defensa ·» a «Defensa ·». Se carga con «Restaurar desde una copia» en una cuenta nueva.</p>
        <label class="check"><input type="checkbox" id="compartir-aperturas"><span>Incluir también mis aperturas (sin mi progreso)</span></label>
        <div class="fila-btn"><button type="button" class="btn" id="copia-compartir">${ico('descargar', 'peq')} Descargar copia para compartir</button></div>`}
        <p class="nota">Para recuperar una copia descargada antes: elige el archivo <b>MdP-copia-….json</b>. Vuelve todo lo que había en ella; lo que hayas creado después se conserva.</p>
        <label class="btn subir-copia">${ico('subir', 'peq')} Restaurar desde una copia<input type="file" id="restaurar" accept=".json,application/json" hidden></label>
      </fieldset>
      <details class="peligro-zona">
        <summary>Zona peligrosa</summary>
        <p><b>Empezar de cero</b> borra todas tus fichas, ejemplos, clases, notas, repasos y preguntas, ${REGALO ? 'en este dispositivo' : 'en este dispositivo y en la nube'}. La app queda como recién instalada, con el catálogo en reserva. Tus ajustes se conservan.</p>
        <p class="nota">Consejo: descarga antes una copia completa, por si acaso.</p>
        <label>Para confirmar, escribe <b>BORRAR</b><input id="confirmar-borrar" autocomplete="off" autocapitalize="characters" placeholder="BORRAR"></label>
        <button type="button" class="btn peligro" id="empezar-cero" disabled>Borrar todo y empezar de cero</button>
      </details>
      ${REGALO ? '' : `<fieldset><legend>Cuenta</legend>
        <p class="nota">${esc(usuario.email)}</p>
        <details class="cambiar-clave"><summary>Cambiar contraseña</summary>
          <label>Contraseña nueva<input type="password" id="clave1" autocomplete="new-password" minlength="6"></label>
          <label>Repítela<input type="password" id="clave2" autocomplete="new-password" minlength="6"></label>
          <p class="error" id="clave-err" hidden></p>
          <button type="button" class="btn primario" id="clave-ok">Guardar la contraseña nueva</button>
          <p class="nota">Es la de esta app (su Supabase). Las otras apps tienen la suya.</p>
        </details>
        <button type="button" class="btn peligro" id="salir">Cerrar sesión</button>
      </fieldset>`}
    </form>
    <p class="firma">Memorias de Peón · versión ${REGALO ? VERSION.split(' ')[0] : VERSION + '<br>by Manuel Esteve'}</p>`;
  const f = v.querySelector('#f-aj');
  f.addEventListener('change', e => {
    const n = e.target.name;
    if (!n || e.target.id === 'ls-desde') return;
    if (n === 'letra') { localStorage.setItem('mdp-letra', e.target.value); return aplicarAjustes(); }
    if (n.startsWith('ls-')) {   // filtros de Lichess: van juntos en «lichessSync»
      const ritmos = [...f.querySelectorAll('input[name=ls-ritmo]:checked')].map(x => x.value);
      return guardarSyncL({ ritmos, puntuadas: f['ls-puntuadas'].checked, aperturas: f['ls-aperturas'].checked, autoAbrir: f['ls-auto'].checked });
    }
    guardarAjustes({ [n]: e.target.type === 'checkbox' ? e.target.checked : e.target.value.trim() });
  });
  if (location.hash.endsWith("ir=lichess")) setTimeout(() => v.querySelector('#lichess')?.scrollIntoView({ block: 'start' }), 50);
  if (location.hash.endsWith("ir=copia")) setTimeout(() => v.querySelector('#copia')?.scrollIntoView({ block: 'start' }), 50);
  if (location.hash.endsWith("ir=revision")) setTimeout(() => v.querySelector('#revision')?.scrollIntoView({ block: 'start' }), 50);
  montarAjustesRevision(v);
  v.querySelector('#copia-json').addEventListener('click', async () => { await descargarCopia(); if (REGALO) pintar(true); });
  v.querySelector('#copia-compartir')?.addEventListener('click', () => { descargarCompartida(v.querySelector('#compartir-aperturas').checked); aviso('Copia para compartir descargada'); });
  v.querySelector('#copia-pgn').addEventListener('click', () => {
    const partes = [];
    for (const e of D.lista('ejemplos')) {
      const c = D.obtener('conceptos', e.concepto_id);
      if (!c) continue;
      const b = bloqueRaiz(c.bloque_id);
      const cuerpo = (e.pgn || '').replace(/\[(SetUp|FEN)[^\]]*\]\s*/g, '').trim() || '*';
      const cab = [`[Event "${(c.titulo || '').replace(/"/g, "'")}"]`, `[Site "Memorias de Peón"]`, `[White "${(e.titulo || 'Ejemplo').replace(/"/g, "'")}"]`,
        `[Black "${(b ? b.nombre : 'Bandeja').replace(/"/g, "'")}"]`, `[Result "*"]`];
      if (e.fen_inicial && !e.fen_inicial.startsWith('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w')) cab.push('[SetUp "1"]', `[FEN "${e.fen_inicial}"]`);
      partes.push(cab.join('\n') + '\n\n' + cuerpo);
    }
    if (!partes.length) return aviso('Aún no tienes ejemplos');
    descargar(`MdP-ejemplos-${hoyISO()}.pgn`, partes.join('\n\n') + '\n', 'application/x-chess-pgn');
  });
  v.querySelector('#restaurar').addEventListener('change', async e => {
    const archivo = e.target.files[0];
    if (!archivo) return;
    try {
      const copia = JSON.parse(await archivo.text());
      if (copia.tipo === 'compartida') { await cargarCompartida(copia); e.target.value = ''; return; }
      const fecha = copia.fecha ? new Date(copia.fecha).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' }) : 'desconocida';
      if (!copia.datos || typeof copia.datos !== 'object') throw new Error('El archivo no es una copia de Memorias de Peón.');
      // Antes de restaurar: ¿una copia de lo que tienes ahora? (si no la has hecho hoy)
      const ult = ajustes().ultimaCopia, dias = ult ? Math.round((new Date(R.hoyISO()) - new Date(ult)) / 864e5) : null;
      if (dias !== 0 && confirm(`${dias === null ? 'Aún no has hecho ninguna copia de seguridad.' : `Hace ${dias} ${dias === 1 ? 'día' : 'días'} que no haces copia de seguridad.`}\n\n¿Descargas antes una copia de lo que tienes ahora?\n\nAceptar: descargarla primero · Cancelar: seguir sin ella`)) descargarCopia();
      // Lo que trae, antes de aplicar nada
      if (!confirm(`Copia del ${fecha}\n\n${previaCopia(copia)}\n\n¿Restaurar?`)) { e.target.value = ''; return; }
      const n = await restaurarCompleta(copia);
      aviso(`Copia restaurada: ${n} elementos recuperados`);
      pintar();
    } catch (err) { alert('No se pudo restaurar: ' + err.message); }
    e.target.value = '';
  });
  const conf = v.querySelector('#confirmar-borrar'), btnCero = v.querySelector('#empezar-cero');
  conf.addEventListener('input', () => { btnCero.disabled = conf.value.trim().toUpperCase() !== 'BORRAR'; });
  btnCero.addEventListener('click', async () => {
    if (conf.value.trim().toUpperCase() !== 'BORRAR') return;
    if (!confirm(`Última comprobación: se borrará TODO tu cuaderno${REGALO ? ' de este dispositivo' : ', aquí y en la nube'}. ¿Seguir?`)) return;
    btnCero.disabled = true; btnCero.textContent = 'Borrando…';
    try {
      await D.borrarTodo();
      if (REGALO) await RG.cargarPaquete();   // vuelve como el primer día
      await iniciarSesion(usuario);
      aviso('Listo: la app está como recién instalada');
      ir('#/inicio');
    } catch (err) { alert(err.message); btnCero.disabled = false; btnCero.textContent = 'Borrar todo y empezar de cero'; }
  });
  // ¿Puede el navegador borrar lo guardado en este dispositivo? (se pide que no, al abrir la app)
  (async () => {
    const el = v.querySelector('#aj-persist'); if (!el || !navigator.storage?.persisted) return;
    const si = await navigator.storage.persisted().catch(() => false);
    const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const app = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    el.innerHTML = si ? '✓ Lo guardado en este dispositivo está protegido: el navegador no lo borra.'
      : ios && !app ? 'En el iPhone y el iPad, usa MdP desde su icono de la pantalla de inicio (Safari → Compartir → <b>Añadir a pantalla de inicio</b>): así Safari no borra lo guardado en el dispositivo.'
      : REGALO ? 'Instálala (con su icono en la pantalla de inicio) y haz copias: así no pierdes nada.'
      : 'El navegador aún no ha prometido guardar tus datos para siempre. Con la sincronización activa no pasa nada: todo está también en la nube.';
  })();
  v.querySelector('#sincr')?.addEventListener('click', async () => {
    const ok = await D.sincronizar({ forzar: true });
    aviso(ok ? 'Todo guardado en la nube' : (D.estadoSync.error || 'No se pudo sincronizar'));
    pintar();
  });
  v.querySelector('#clave-ok')?.addEventListener('click', async e => {
    const c1 = v.querySelector('#clave1').value, c2 = v.querySelector('#clave2').value, err = v.querySelector('#clave-err');
    const mal = c1.length < 6 ? 'Al menos 6 caracteres.' : c1 !== c2 ? 'Las dos no coinciden.' : !navigator.onLine ? 'Necesitas conexión para cambiarla.' : '';
    err.textContent = mal; err.hidden = !mal; if (mal) return;
    const b = e.currentTarget; b.disabled = true;
    const { error } = await D.sb.auth.updateUser({ password: c1 });
    b.disabled = false;
    if (error) { err.textContent = textoErrorClave(error); err.hidden = false; return; }
    v.querySelector('#clave1').value = v.querySelector('#clave2').value = '';
    v.querySelector('.cambiar-clave').open = false;
    aviso('Contraseña cambiada');
  });
  v.querySelector('#salir')?.addEventListener('click', async () => {
    const n = D.pendientes();
    if (n && !confirm(`Tienes ${n} cambios sin subir a la nube. Si cierras sesión ahora, se perderán. ¿Cerrar sesión igualmente?`)) return;
    if (!n && !confirm('¿Cerrar sesión en este dispositivo?')) return;
    await D.sb.auth.signOut().catch(() => {});
    await D.borrarTodoLocal();
    localStorage.removeItem('mdp-usuario');
    usuario = null;
    vEntrar();
  });
}

// ---------------------------------------------------------------------
//  Utilidades de la fase 1B
// ---------------------------------------------------------------------
const hoyISO = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
function fechaLarga(f) {
  if (!f) return '';
  const d = new Date(f + 'T12:00:00');
  return d.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', year: d.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined });
}
const claseDeHoy = () => D.lista('clases').find(k => k.fecha === hoyISO()) || null;
const adaptada = c => c.original && ['titulo', 'principio', 'explicacion'].some(k => (c[k] || '') !== (c.original[k] || ''));
// Copia de seguridad completa (y se anota la fecha para el recordatorio mensual)
// Qué trae una copia (o un JSON preparado fuera) frente a lo que tienes, y lo que no cuadra
const NOMBRES_TABLA = { ajustes: 'ajustes', bloques: 'bloques y temas', clases: 'clases', conceptos: 'fichas', enlaces_conceptos: 'enlaces entre fichas', ejemplos: 'ejemplos',
  notas_rapidas: 'notas rápidas', glosario: 'términos del glosario', tecnicas: 'técnicas', tarjetas: 'tarjetas de repaso', registro_repaso: 'repasos', preguntas_maestro: 'preguntas al maestro',
  repertorio: 'aperturas', partidas: 'partidas', momentos: 'momentos', libros: 'libros' };
function previaCopia(copia) {
  const datos = copia.datos, lineas = [], avisos = [];
  // cambia si algún campo que trae es distinto del tuyo (null y vacío cuentan igual; las fechas internas, no)
  const META = ['editado_en', 'actualizado_en', 'user_id', 'creado_en'];
  const igual = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
  const distinta = (local, f) => Object.entries(f).some(([k, x]) => !k.startsWith('_') && !META.includes(k) && !igual(local[k], typeof x === 'number' && !Number.isInteger(x) && ['orden', 'ply', 'ply_pregunta'].includes(k) ? Math.round(x) : x));
  let decimales = 0, sinId = 0;
  for (const t of D.TABLAS) {
    const filas = Array.isArray(datos[t]) ? datos[t] : [];
    if (!filas.length) continue;
    let nuevas = 0, cambian = 0;
    for (const f of filas) {
      for (const k of ['orden', 'ply', 'ply_pregunta']) if (typeof f[k] === 'number' && !Number.isInteger(f[k])) decimales++;
      const id = t === 'ajustes' ? 'x' : f.id;
      if (!id) { sinId++; continue; }
      const local = t === 'ajustes' ? D.lista('ajustes')[0] : D.obtener(t, id);
      if (!local) nuevas++; else if (distinta(local, f)) cambian++;
    }
    if (t === 'ajustes') { if (cambian || nuevas) avisos.push('Trae tus ajustes: sustituirán los de ahora.'); continue; }
    if (nuevas || cambian) lineas.push(`· ${NOMBRES_TABLA[t] || t}: ${[nuevas && `${nuevas} ${nuevas === 1 ? 'nueva' : 'nuevas'}`, cambian && `${cambian} ${cambian === 1 ? 'cambia' : 'cambian'}`].filter(Boolean).join(', ')}`);
    if (t === 'repertorio') avisos.push(`Trae ${filas.length} ${filas.length === 1 ? 'apertura' : 'aperturas'}: ${filas.length === 1 ? 'esa apertura se sustituye entera' : 'esas aperturas se sustituyen enteras'}, con todas sus líneas.`);
  }
  if (!lineas.length && !avisos.length) lineas.push('· No trae nada distinto de lo que ya tienes.');
  const ejs = Array.isArray(datos.ejemplos) ? datos.ejemplos : [], fichasCopia = new Set((datos.conceptos || []).map(c => c.id));
  const huerfanos = ejs.filter(x => x.concepto_id && !fichasCopia.has(x.concepto_id) && !D.obtener('conceptos', x.concepto_id)).length;
  if (huerfanos) avisos.push(`${huerfanos} ${huerfanos === 1 ? 'ejemplo es' : 'ejemplos son'} de fichas que no existen: no se verán.`);
  if (decimales) avisos.push(`${decimales} ${decimales === 1 ? 'número de orden trae' : 'números de orden traen'} decimales: se redondean.`);
  if (sinId) avisos.push(`${sinId} ${sinId === 1 ? 'fila no tiene' : 'filas no tienen'} identificador: no se ${sinId === 1 ? 'restaura' : 'restauran'}.`);
  return `Trae:\n${lineas.join('\n')}${avisos.length ? `\n\nOjo:\n${avisos.map(x => '· ' + x).join('\n')}` : ''}`;
}
// La copia completa, en texto. En la versión de regalo lleva también el texto de los libros (no hay nube que lo guarde)
async function textoCopia() {
  const datos = Object.fromEntries(D.TABLAS.map(t => [t, D.lista(t)]));
  const textos = {};
  if (REGALO) for (const l of D.lista('libros')) { const t = await D.leerTextoLibro(l.id).catch(() => null); if (t) textos[l.id] = t; }
  return JSON.stringify({ app: 'Memorias de Peón', version: VERSION, fecha: new Date().toISOString(), datos, ...(REGALO ? { textos } : {}) }, null, 1);
}
async function descargarCopia() {
  if (REGALO) return RG.hacerCopia();
  descargar(`MdP-copia-${hoyISO()}.json`, await textoCopia(), 'application/json');
  guardarAjustes({ ultimaCopia: R.hoyISO(), copiaPospuesta: null });
}
// Restaurar una copia completa (y, en la de regalo, el texto de sus libros)
async function restaurarCompleta(copia) {
  const n = await D.restaurarCopia(copia);
  if (REGALO && copia.textos) for (const [id, t] of Object.entries(copia.textos)) await D.guardarTextoLibro(id, t);
  return n;
}
// ---------------------------------------------------------------------
//  COPIA PARA COMPARTIR: la app para otra persona, sin lo personal.
//  Van las fichas y sus ejemplos (con sus prácticas), bloques, enlaces, glosario,
//  técnicas y libros; las aperturas, solo si lo eliges. Sin progreso: todo «nuevo».
//  Al cargarla, cada id se cambia por uno propio de la otra cuenta (en Supabase
//  los ids son de todos y no pueden repetirse entre cuentas).
// ---------------------------------------------------------------------
const TABLAS_COMPARTIR = ['bloques', 'conceptos', 'enlaces_conceptos', 'ejemplos', 'glosario', 'tecnicas', 'libros'];
const tituloCompartido = t => String(t || '').replace(/^\s*mi apertura\s*·\s*(rama\s+)?/i, 'Apertura · ').replace(/^\s*mi defensa\s*·\s*/i, 'Defensa · ');
function descargarCompartida(conAperturas) {
  const quitar = f => { const x = { ...f }; delete x.user_id; delete x.editado_en; delete x.actualizado_en; delete x._pendiente; return x; };
  const datos = {};
  for (const t of [...TABLAS_COMPARTIR, ...(conAperturas ? ['repertorio'] : [])]) {
    datos[t] = D.lista(t).map(f => {
      const x = quitar(f);
      if (t === 'ejemplos') x.titulo = tituloCompartido(x.titulo);
      if ('estado' in x && t !== 'bloques') x.estado = 'nuevo';
      if (t === 'tecnicas') x.notas = null;
      if (t === 'repertorio') x.revisada = false;
      return x;
    });
  }
  descargar(`MdP-compartir-${hoyISO()}.json`, JSON.stringify({ app: 'Memorias de Peón', tipo: 'compartida', version: VERSION, fecha: new Date().toISOString(), conAperturas: !!conAperturas, datos }, null, 1), 'application/json');
}
async function cargarCompartida(copia) {
  const conTrabajo = ['ejemplos', 'partidas', 'repertorio', 'registro_repaso'].some(t => D.lista(t).length);
  if (conTrabajo) return alert('Esta es una copia para compartir: solo se carga en una cuenta nueva, sin ejemplos, aperturas ni partidas. Si es tu cuenta, usa tu copia completa.');
  if (!confirm(`¿Cargar esta copia para compartir? Las fichas de serie de esta cuenta se sustituyen por las de la copia${copia.conAperturas ? ', con sus aperturas' : ''}.`)) return;
  aviso('Cargando la copia… tarda unos segundos');
  // Fuera las fichas y bloques de serie de la cuenta nueva: los de la copia los sustituyen
  for (const t of ['tarjetas', 'enlaces_conceptos', 'conceptos', 'bloques', 'glosario', 'tecnicas']) for (const f of D.lista(t)) await D.borrar(t, f.id);
  // Ids nuevos y propios de esta cuenta, los mismos en todas las tablas (también dentro de las líneas)
  let texto = JSON.stringify(copia.datos || {});
  const ids = [...new Set(texto.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g) || [])];
  const nuevos = new Map();
  for (const id of ids) nuevos.set(id, await idDeterminista(`${usuario.id}:compartida:${id}`));
  texto = texto.replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g, m => nuevos.get(m) || m);
  const n = await D.restaurarCopia({ datos: JSON.parse(texto) });
  aviso(`Copia cargada: ${n} elementos`);
  pintar();
}

// Recordatorio en Inicio, discreto: si hay datos y la última copia tiene 14 días o más (o no hay ninguna). «Más tarde»: una semana
function tarjetaCopia() {
  const a = ajustes(), hoy = R.hoyISO();
  if (!(fichasDeTrabajo().some(conceptoElegible) || aperturas().length || partidas().length)) return '';
  if (a.copiaPospuesta && a.copiaPospuesta > hoy) return '';
  const dias = a.ultimaCopia ? Math.round((new Date(hoy) - new Date(a.ultimaCopia)) / 864e5) : null;
  if (dias !== null && dias < (REGALO ? 7 : 14)) return '';
  return `<section class="aviso-copia2">
      <span>${ico('descargar', 'peq')} ${dias === null ? 'Aún no has hecho ninguna copia de seguridad.' : `Hace ${dias} días que no haces copia de seguridad.`}</span>
      <span class="ac-btn"><button class="btn primario peq" id="copia-ya">Hacer copia</button><button class="enlace-acc" id="copia-luego">Más tarde</button></span>
    </section>`;
}

function descargar(nombre, texto, tipo) {
  const url = URL.createObjectURL(new Blob([texto], { type: tipo + ';charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url; a.download = nombre;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

// ---------------------------------------------------------------------
//  NOTA RÁPIDA (ventana para apuntar en diez segundos)
// ---------------------------------------------------------------------
function abrirNotaRapida() {
  const hoy = claseDeHoy();
  const d = document.createElement('div');
  d.className = 'modal';
  d.innerHTML = `<form class="modal-caja nota-caja">
      <p>Nota rápida</p>
      <textarea name="t" rows="5" placeholder="La primera línea será el título si luego la conviertes en ficha" required></textarea>
      <label class="check"><input type="checkbox" name="clase" ${hoy ? 'checked' : ''}><span>${hoy ? `De la clase de hoy${hoy.titulo ? ' · ' + esc(hoy.titulo) : ''}` : 'Crear la clase de hoy y apuntarla ahí'}</span></label>
      <div class="botones"><button type="button" class="btn" data-cerrar>Cancelar</button><button class="btn primario">Guardar</button></div>
    </form>`;
  document.body.appendChild(d);
  const f = d.querySelector('form');
  setTimeout(() => f.t.focus(), 50);
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-cerrar]')) d.remove(); });
  f.addEventListener('submit', async e => {
    e.preventDefault();
    let claseId = null;
    if (f.clase.checked) claseId = (hoy || await D.guardar('clases', { fecha: hoyISO(), titulo: null })).id;
    await D.guardar('notas_rapidas', { texto: f.t.value.trim(), clase_id: claseId, procesada: false });
    d.remove();
    aviso('Nota guardada');
    pintar(true);
  });
}

// ---------------------------------------------------------------------
//  NOTAS RÁPIDAS
// ---------------------------------------------------------------------
function vNotas(v) {
  const notas = D.lista('notas_rapidas').sort((a, b) => (a.procesada - b.procesada) || String(b.editado_en).localeCompare(String(a.editado_en)));
  v.innerHTML = `
    <div class="cab-vista"><a href="#/inicio" class="btn-ico">${ico('atras')}</a><h1>Notas rápidas</h1></div>
    <p class="intro">Lo que apuntas deprisa en clase. Conviértelo en ficha cuando tengas un rato.</p>
    ${notas.length ? notas.map(n => {
      const k = n.clase_id && D.obtener('clases', n.clase_id);
      return `<div class="tarjeta nota${n.procesada ? ' hecha' : ''}" data-id="${n.id}">
        <div class="md">${md(n.texto)}</div>
        <small class="nota-meta">${k ? `Clase del ${fechaLarga(k.fecha)} · ` : ''}${new Date(n.editado_en).toLocaleDateString('es-ES')}</small>
        <div class="fila-btn">
          ${n.procesada ? '<span class="estado hecho">Ordenada</span>' : `<a class="btn peq primario" href="#/editar/nuevo?nota=${n.id}">Hacer ficha</a>
          <button class="btn peq" data-acc="hecha">Marcar como ordenada</button>`}
          <button class="btn-ico peq" data-acc="borrar" aria-label="Borrar">${ico('borrar')}</button>
        </div></div>`;
    }).join('') : '<p class="nada">No tienes notas. Usa «Nota rápida» en Inicio.</p>'}
    <button class="btn flotante" id="nueva-nota" aria-label="Nota rápida">${ico('nota')}</button>`;
  v.querySelector('#nueva-nota').addEventListener('click', () => abrirNotaRapida());
  v.addEventListener('click', async e => {
    const b = e.target.closest('[data-acc]');
    if (!b) return;
    const n = D.obtener('notas_rapidas', b.closest('[data-id]').dataset.id);
    if (b.dataset.acc === 'hecha') { n.procesada = true; await D.guardar('notas_rapidas', n); }
    if (b.dataset.acc === 'borrar') { if (!confirm('¿Borrar esta nota?')) return; await D.borrar('notas_rapidas', n.id); }
    pintar(true);
  });
}

// ---------------------------------------------------------------------
//  DIARIO DE CLASES
// ---------------------------------------------------------------------
// El curso y el maestro (datos de fuentes oficiales; el Elo, con el mes en que se miró).
// Si lo actualizas desde la app (copiándolo de su ficha FIDE), se guarda en tus ajustes y manda sobre esto.
const CURSO = {
  nombre: 'Curso Online Iniciación 2', temporada: '2026-2027',
  maestro: 'Alejandro Castellanos Gómez', titulo: 'FM', club: 'Coimbra Jumilla', fide: '22284141',
  elo: { clasico: 2294, rapidas: 2277, blitz: 2202, mes: '2026-12' }, maximo: { elo: 2324, año: 2018 },
  logros: ['Campeón de España por tramos', 'Campeón regional absoluto y por tramos'],
};
function maestroActual() {
  const m = ajustes().maestro || {};
  return { ...CURSO, titulo: m.titulo || CURSO.titulo, elo: { ...CURSO.elo, ...(m.elo || {}) }, maximo: { ...CURSO.maximo, ...(m.maximo || {}) } };
}
const mesLargo = ym => new Date(ym + '-15T12:00:00').toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
const mesesDesde = ym => { const [a, m] = String(ym).split('-').map(Number), h = new Date(); return (h.getFullYear() - a) * 12 + (h.getMonth() + 1 - m); };
function tarjetaMaestro() {
  const c = maestroActual();
  const revisar = mesesDesde(c.elo.mes) >= 6;
  // Compacta: nombre, club y Elo a la vista; logros, enlaces y «Actualizar Elo», al desplegar
  return `<div class="tarjeta maestro" id="maestro">
    <span class="etq">${esc(c.nombre)} · ${esc(c.temporada)}</span>
    <h2>${c.titulo ? `<abbr title="${esc(TITULOS[c.titulo] || c.titulo)}">${esc(c.titulo)}</abbr> ` : ''}${esc(c.maestro)}</h2>
    <p class="m-club">${esc(c.club)}</p>
    <div class="m-elo">
      <span><b>${c.elo.clasico}</b><small>clásico</small></span><span><b>${c.elo.rapidas}</b><small>rápidas</small></span>
      <span><b>${c.elo.blitz}</b><small>blitz</small></span><span class="m-max"><b>${c.maximo.elo}</b><small>máx. ${c.maximo.año}</small></span>
    </div>
    <details class="m-mas"><summary>Logros y enlaces${revisar ? ' <span class="m-revisar">· revisar Elo</span>' : ''}</summary>
      <p class="nota">Elo FIDE de ${mesLargo(c.elo.mes)}. El de hoy, en su ficha oficial.</p>
      <ul class="m-logros">${c.logros.map(l => `<li>${ico('bandera', 'peq')} ${esc(l)}</li>`).join('')}</ul>
      <div class="fila-btn"><a class="btn peq" href="https://ratings.fide.com/profile/${c.fide}" target="_blank" rel="noopener">Ficha FIDE</a>
        <a class="btn peq" href="https://www.365chess.com/players/Alejandro_Castellanos_Gomez" target="_blank" rel="noopener">Sus partidas</a></div>
      <button type="button" class="m-actualizar" id="m-actualizar">Actualizar Elo</button>
      <form class="m-form" id="m-form" hidden>
        <p class="nota">Copia los datos de su <a href="https://ratings.fide.com/profile/${c.fide}" target="_blank" rel="noopener">ficha FIDE</a>. Al guardar, queda anotado el mes de hoy.</p>
        <div class="m-campos">
          <label>Clásico<input name="clasico" type="number" inputmode="numeric" min="1000" max="3000" required value="${c.elo.clasico}"></label>
          <label>Rápidas<input name="rapidas" type="number" inputmode="numeric" min="1000" max="3000" required value="${c.elo.rapidas}"></label>
          <label>Blitz<input name="blitz" type="number" inputmode="numeric" min="1000" max="3000" required value="${c.elo.blitz}"></label>
          <label>Máximo<input name="maximo" type="number" inputmode="numeric" min="1000" max="3000" required value="${c.maximo.elo}"></label>
          <label>Año del máximo<input name="año" type="number" inputmode="numeric" min="1990" max="2100" required value="${c.maximo.año}"></label>
          <label>Título<select name="titulo">${['GM', 'IM', 'FM', 'CM', ''].map(t => `<option value="${t}"${t === (c.titulo || '') ? ' selected' : ''}>${t || 'Sin título'}</option>`).join('')}</select></label>
        </div>
        <div class="fila-btn"><button class="btn peq primario">Guardar</button><button type="button" class="btn peq" id="m-cancelar">Cancelar</button></div>
      </form>
    </details>
  </div>`;
}
function montarMaestro(v, repintar) {
  const f = v.querySelector('#m-form'), b = v.querySelector('#m-actualizar');
  if (!f) return;
  b.addEventListener('click', () => { f.hidden = false; b.hidden = true; });
  v.querySelector('#m-cancelar').addEventListener('click', () => { f.hidden = true; b.hidden = false; });
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const n = k => Math.round(+f[k].value);
    const hoy = new Date(), mes = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}`;
    await guardarAjustes({ maestro: { titulo: f.titulo.value, elo: { clasico: n('clasico'), rapidas: n('rapidas'), blitz: n('blitz'), mes }, maximo: { elo: n('maximo'), año: n('año') } } });
    aviso('Elo actualizado');
    repintar();
  });
}
// (6.23.0) CURSOS: las clases de cada curso (Iniciación 2, el del año que viene…) van en su pestaña.
// Las clases sin curso son del curso de siempre (CURSO.nombre); los cursos aún vacíos se guardan en ajustes.
const cursoDe = k => k.curso || CURSO.nombre;
const conQuien = c => (ajustes().cursosCon || {})[c] || '';   // «Con quién» de cada curso o cuaderno (opcional)
function cursos() {
  const conClases = new Set(D.lista('clases').map(cursoDe));
  const l = [...new Set([CURSO.nombre, ...(ajustes().cursos || []), ...conClases])];
  return l.filter(c => conClases.has(c) || (ajustes().cursos || []).includes(c) || (c === CURSO.nombre && l.length === 1));
}
function cursoActivo() {
  const l = cursos(), g = localStorage.getItem('mdp-curso');
  if (l.includes(g)) return g;
  const ult = D.lista('clases').sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)))[0];
  return ult ? cursoDe(ult) : l[0];
}
// Pone el curso a una clase: el de siempre no se escribe (así no hace falta la columna nueva para nada más)
const ponerCurso = (k, c) => { if (c && c !== CURSO.nombre) k.curso = c; else if (k.curso) k.curso = null; };
function vClases(v) {
  const curso = cursoActivo(), lista = cursos();
  const clases = D.lista('clases').filter(k => cursoDe(k) === curso).sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
  v.innerHTML = `
    <div class="cab-vista"><h1>Diario de clases</h1>
      <a class="btn peq" href="#/preguntas">${ico('guia', 'peq')} Preguntas${preguntas().filter(p => !p.respondida).length ? ' · ' + preguntas().filter(p => !p.respondida).length : ''}</a></div>
    ${lista.length > 1 ? `<div class="segmento var-sel cursos-sel">${lista.map(c => `<button type="button" data-curso="${esc(c)}" class="${c === curso ? 'on' : ''}">${esc(c)}</button>`).join('')}</div>` : ''}
    ${curso === CURSO.nombre ? tarjetaMaestro() : `<div class="tarjeta curso-cab"><span class="etq">Curso o cuaderno</span><h2>${esc(curso)}</h2>${conQuien(curso) ? `<p class="curso-con">Con ${esc(conQuien(curso))}</p>` : ''}</div>`}
    <details class="curso-opc"><summary>Cursos, importar y borrar</summary>
      <div class="fila-btn">
        <a class="btn peq primario" href="#/importar-clase?curso=${encodeURIComponent(curso)}">${ico('mas', 'peq')} Importar clase</a>
        <button type="button" class="btn peq" id="curso-nuevo">${ico('mas', 'peq')} Curso o cuaderno nuevo</button>
        ${curso !== CURSO.nombre ? '<button type="button" class="btn peq" id="curso-nombre">Nombre y con quién</button>' : ''}
        ${clases.length || curso !== CURSO.nombre ? `<button type="button" class="btn peq peligro" id="curso-borrar">${ico('borrar', 'peq')} Borrar este curso</button>` : ''}</div>
      <p class="nota">Un curso, las clases con un maestro, un libro que estudias, una serie de vídeos…: cada uno en su pestaña, con sus clases, apuntes y ejercicios. «Importar clase» mete una clase preparada (por ejemplo, con una IA) sin tocar nada más. «Borrar este curso» borra sus clases y sus apuntes; las fichas y los ejemplos se quedan en tu cuaderno.</p>
    </details>
    ${clases.length ? `<div class="lista">${clases.map(k => {
      const n = conceptos().filter(c => c.clase_id === k.id).length, ne = ejemplosDeClase(k.id).length, np = partidasDeClase(k.id).length;
      const [r, t] = piezasClase(k), hecha = t && r >= t;
      return `<a class="fila-c${hecha ? ' clase-rev' : ''}" href="#/clase/${k.id}">
        <span class="fecha-cal"><b>${new Date(k.fecha + 'T12:00:00').getDate()}</b><small>${new Date(k.fecha + 'T12:00:00').toLocaleDateString('es-ES', { month: 'short' })}</small></span>
        <span class="fila-txt"><b>${esc(k.titulo || 'Clase del ' + fechaLarga(k.fecha))}</b><small>${[n ? `${n} ${n === 1 ? 'ficha' : 'fichas'}` : '', ne ? `${ne} ${ne === 1 ? 'ejemplo' : 'ejemplos'}` : '', np ? `${np} ${np === 1 ? 'partida' : 'partidas'}` : '', AP.hayApuntes(k) ? 'apuntes' : '', k.deberes ? 'con deberes' : ''].filter(Boolean).join(' · ') || 'Sin fichas aún'}</small></span>
        ${hecha ? tickSolo('', { grande: true }) : t ? `<small class="clase-cuenta" title="${r} de ${t} con su tick">${r}/${t}</small>` : ''}${ico('flecha', 'peq')}</a>`;
    }).join('')}</div>` : `<div class="tarjeta vacia"><h2>Tu primera clase${curso !== CURSO.nombre ? ' de este curso' : ''}</h2><p>Apunta la fecha, lo que visteis y los deberes, con el botón +. Las fichas que crees ese día quedarán unidas a la clase. O mete una ya preparada con «Importar clase».</p></div>`}
    <button class="btn flotante" id="nueva-clase" aria-label="Nueva clase">${ico('mas')}</button>`;
  montarMaestro(v, () => vClases(v));
  v.querySelectorAll('[data-curso]').forEach(b => b.addEventListener('click', () => { localStorage.setItem('mdp-curso', b.dataset.curso); vClases(v); }));
  v.querySelector('#nueva-clase').addEventListener('click', async () => {
    const hoy = clases.find(k => k.fecha === hoyISO());
    // La clase nueva no se guarda hasta pulsar «Guardar»: así no quedan clases vacías
    ir(hoy ? '#/clase/' + hoy.id : `#/clase/nueva?editar=1&curso=${encodeURIComponent(curso)}`);
  });
  v.querySelector('#curso-nuevo').addEventListener('click', async () => {
    const n = (prompt('Nombre del curso o cuaderno nuevo (por ejemplo, «Avanzado 2027-2028», «Clases con el GM Fulano», «Finales de torres» o «Vídeos de YouTube»)') || '').trim().slice(0, 60);
    if (!n) return;
    if (cursos().includes(n)) return alert('Ya tienes un curso con ese nombre.');
    const con = (prompt('¿Con quién? (opcional: el maestro, el libro, el canal…)') || '').trim().slice(0, 60);
    await guardarAjustes({ cursos: [...(ajustes().cursos || []), n], cursosCon: { ...(ajustes().cursosCon || {}), ...(con ? { [n]: con } : {}) } });
    localStorage.setItem('mdp-curso', n); vClases(v);
  });
  v.querySelector('#curso-nombre')?.addEventListener('click', async () => {
    const n = (prompt('Nombre del curso o cuaderno', curso) || '').trim().slice(0, 60);
    if (!n) return;
    if (n !== curso && cursos().includes(n)) return alert('Ya tienes un curso con ese nombre.');
    const pc = prompt('¿Con quién? (opcional: el maestro, el libro, el canal…)', conQuien(curso));
    if (pc === null && n === curso) return;
    const con = pc === null ? conQuien(curso) : pc.trim().slice(0, 60);
    if (n !== curso) for (const k of D.lista('clases').filter(k => cursoDe(k) === curso)) { ponerCurso(k, n); await D.guardar('clases', k); }
    const cc = { ...(ajustes().cursosCon || {}) }; delete cc[curso]; if (con) cc[n] = con;
    await guardarAjustes({ cursos: (ajustes().cursos || []).map(c => (c === curso ? n : c)), cursosCon: cc });
    localStorage.setItem('mdp-curso', n); vClases(v);
  });
  v.querySelector('#curso-borrar')?.addEventListener('click', async () => {
    if (!confirm(`¿Borrar «${curso}»? Se borran sus ${clases.length} ${clases.length === 1 ? 'clase' : 'clases'} con sus apuntes. Las fichas, los ejemplos y las partidas no se borran: se quedan en tu cuaderno, solo dejan de estar unidas a la clase.`)) return;
    if (clases.length > 2 && prompt(`Para confirmar, escribe BORRAR`) !== 'BORRAR') return;
    for (const k of clases) await borrarClase(k.id);
    const cc = { ...(ajustes().cursosCon || {}) }; delete cc[curso];
    await guardarAjustes({ cursos: (ajustes().cursos || []).filter(c => c !== curso), cursosCon: cc });
    localStorage.removeItem('mdp-curso');
    aviso('Curso borrado'); vClases(v);
  });
}
// (6.23.0) IMPORTAR CLASE: una clase preparada en un archivo (por ejemplo, con una IA), con sus apuntes,
// sus ejemplos y, si hace falta, fichas nuevas. Solo entra eso: nunca el repertorio, tus partidas ni tus ajustes.
const TABLAS_CLASE = ['clases', 'conceptos', 'ejemplos', 'enlaces_conceptos', 'preguntas_maestro', 'partidas', 'momentos'];
function instruccionesIA() {
  const temas = D.lista('bloques').filter(b => b.padre_id && b.activo !== false).map(b => `- ${D.obtener('bloques', b.padre_id)?.nombre || ''} › ${b.nombre}: ${b.id}`).join('\n');
  const fichas = conceptos().map(c => `- ${c.titulo}: ${c.id}`).join('\n');
  return `Eres mi ayudante de ajedrez. Uso la app «Memorias de Peón» (MdP) y quiero meter en ella los apuntes de una clase.
Te paso mis notas de la clase (texto, fotos o PDF). Devuélveme UN SOLO archivo JSON, listo para «Importar clase», con este formato:

{ "app": "MdP", "version": "importar-clase", "fecha": "AAAA-MM-DD",
  "datos": {
    "clases":   [ { "id": "<uuid>", "fecha": "AAAA-MM-DD", "titulo": "…", "resumen": "lo que vimos (texto, admite **negrita**)", "deberes": "…", "apuntes": { … } } ],
    "ejemplos": [ { "id": "<uuid>", "concepto_id": "<id de una ficha>", "titulo": "…", "fen_inicial": "<FEN>", "pgn": "…", "orientacion": "white|black", "es_ejercicio": true, "enunciado": "Juegan blancas: ¿qué harías?", "orden": 1, "revisada_en": null } ],
    "conceptos": [ solo si de verdad hace falta una ficha nueva: { "id": "<uuid>", "bloque_id": "<id de un tema>", "titulo": "…", "principio": "la frase clave", "explicacion": "…", "orden": 1 } ]
  } }

LOS APUNTES (clases.apuntes) son la guía de estudio de la clase:
{ "cab": "Curso · clase N", "titulo": "…", "sub": "…", "datos": [["Fecha","…"],["Maestro","…"]], "pie": "…", "b": [ bloques ] }
Bloques (los textos admiten **negrita** y *cursiva*):
- {"t":"h","x":"Apartado"} (va al índice) · {"t":"h3","x":"Subapartado"} · {"t":"p","x":"Párrafo"}
- {"t":"ul","items":["…"]} · {"t":"ol","items":["…"]}
- {"t":"caja","tipo":"clave|regla|aviso|consejo","tit":"…","x":"…"} (o "items":[…])
- {"t":"tabla","cab":["…"],"filas":[["…"]]} · {"t":"check","cab":["…"],"filas":[["…"]]}
- {"t":"pasos","items":[["Título","línea","línea"]],"pie":"…"}
- {"t":"fig","tab":[{"fen":"<FEN>","dib":"[%cal Ge2e4][%csl Rd5]","tit":"…","x":"…"}],"pie":"…"} (diagramas fijos)
- {"t":"ej","id":"<id de un ejemplo de este archivo>","tipo":"ejemplo","filas":[["Idea","…"]],"nota":"…"} (un ejercicio en el tablero, dentro de los apuntes)
- {"t":"nota","x":"…"} (algo que conviene revisar)

LOS EJEMPLOS Y EJERCICIOS:
- Cada ejemplo va en una ficha mía (concepto_id). Usa una de esta lista; crea una ficha nueva solo si ninguna encaja.
- Para unirlo a la clase, el PGN empieza por el comentario { [%clase <id de la clase>] }.
- PGN desde la posición de la pregunta: [SetUp "1"] [FEN "<FEN>"]. Jugadas en notación inglesa (SAN de Lichess: Nf3, Bxe5, O-O); comentarios en español, con letras españolas (C, A, T, D, R).
- Si es ejercicio ("es_ejercicio": true), la primera jugada del PGN es la solución. De 1 a 3-4 jugadas mías, hasta que se vea claro por qué se gana. Comenta cada jugada mía y cada respuesta del rival.
- Flechas, con mi código: verde [%cal Gxxyy] mi jugada buena; amarilla Y amenaza a algo defendido; roja R captura, sacrificio, ataque sin defensa o jaque; azul B plan.
- Comprueba que todas las jugadas son legales en su posición.

REGLAS: ids nuevos en formato UUID v4 (no repitas ninguno); "revisada_en": null (el tick lo pongo yo); "orden" siempre entero; nada de repertorio ni de partidas mías.

MIS TEMAS (bloque_id, para una ficha nueva):
${temas || '(ninguno)'}

MIS FICHAS (concepto_id):
${fichas || '(ninguna)'}

Si algo de mis notas no se entiende, pregúntame antes de hacer el archivo.`;
}
function vImportarClase(v, _id, q = new URLSearchParams()) {
  const lista = cursos(), curso0 = lista.includes(q.get('curso')) ? q.get('curso') : cursoActivo();
  let copia = null;
  v.innerHTML = `
    <div class="cab-vista"><a href="#/clases" class="btn-ico" aria-label="Volver">${ico('atras')}</a><h1>Importar clase</h1></div>
    <section class="tarjeta imp-ia">
      <h2>Prepárala con una IA</h2>
      <ol class="pasos-ia">
        <li>Pulsa <b>«Copiar las instrucciones»</b>: llevan el formato exacto y la lista de tus fichas.</li>
        <li>Abre una IA (por ejemplo, <a href="https://claude.ai" target="_blank" rel="noopener">Claude</a>), pega las instrucciones y añade tus notas de la clase: texto, fotos de la libreta o el PDF del maestro.</li>
        <li>Te devolverá un archivo <b>.json</b>. Guárdalo y elígelo abajo (o pega su texto).</li>
      </ol>
      <button type="button" class="btn primario" id="ia-copiar">Copiar las instrucciones</button>
      <p class="nota">Revisa siempre lo que te prepare: los ejercicios llegan sin tick, para que los mires y les pongas el tick tú.</p>
    </section>
    <section class="tarjeta">
      <h2>Meter la clase</h2>
      <label class="form solo"><span>Curso</span><select id="ic-curso">${lista.map(c => `<option${c === curso0 ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
      <label class="form solo"><span>El archivo (.json)</span><input type="file" id="ic-archivo" accept=".json,application/json"></label>
      <details><summary>O pega su texto</summary><textarea id="ic-texto" rows="5" placeholder='{ "app": "MdP", "datos": { "clases": [ … ] } }'></textarea>
        <button type="button" class="btn peq" id="ic-leer">Leer</button></details>
      <div id="ic-res"></div>
    </section>`;
  const res = v.querySelector('#ic-res');
  v.querySelector('#ia-copiar').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(instruccionesIA()); aviso('Instrucciones copiadas: pégalas en la IA'); }
    catch { res.innerHTML = `<p class="nota">No he podido copiarlas solas: selecciónalas y cópialas.</p><textarea rows="8" readonly>${esc(instruccionesIA())}</textarea>`; }
  });
  const leer = texto => {
    try { copia = JSON.parse(texto); } catch { copia = null; }
    const d = copia?.datos;
    if (!d || !Array.isArray(d.clases) || !d.clases.length) { copia = null; res.innerHTML = '<p class="aviso-err">Este archivo no trae ninguna clase. Pide a la IA el formato de las instrucciones.</p>'; return; }
    const cuenta = t => (Array.isArray(d[t]) ? d[t].filter(f => t !== 'partidas' || f.clase === 'modelo').length : 0);
    const fuera = Object.keys(d).filter(t => !TABLAS_CLASE.includes(t) && Array.isArray(d[t]) && d[t].length);
    const ya = d.clases.filter(k => D.obtener('clases', k.id)).length;
    res.innerHTML = `<div class="ic-resumen"><p><b>${d.clases.map(k => esc(k.titulo || 'Clase del ' + k.fecha)).join(' · ')}</b></p>
      <p class="nota">${[['clases', 'clase', 'clases'], ['ejemplos', 'ejemplo', 'ejemplos'], ['conceptos', 'ficha nueva', 'fichas nuevas'], ['partidas', 'partida modelo', 'partidas modelo'], ['preguntas_maestro', 'pregunta', 'preguntas']]
        .filter(([t]) => cuenta(t)).map(([t, a, b]) => `${cuenta(t)} ${cuenta(t) === 1 ? a : b}`).join(' · ')}</p>
      ${ya ? `<p class="nota">⚠️ ${ya === 1 ? 'Esta clase ya está' : 'Algunas clases ya están'} en tu app: se sustituirá por la del archivo.</p>` : ''}
      ${fuera.length ? `<p class="nota">Trae también otras cosas (${fuera.map(esc).join(', ')}) que no se tocan: solo entra lo de la clase.</p>` : ''}
      <button type="button" class="btn primario" id="ic-ok">Importar</button></div>`;
    res.querySelector('#ic-ok').addEventListener('click', async e => {
      e.currentTarget.disabled = true;
      const curso = v.querySelector('#ic-curso').value;
      try {
        const n = await D.restaurarCopia(copia, { solo: TABLAS_CLASE,
          filtro: (t, f) => t !== 'partidas' || f.clase === 'modelo',
          cambiar: (t, f) => { if (t === 'clases') { delete f.curso; ponerCurso(f, curso); } if ('revisada_en' in f && !D.obtener(t, f.id)) f.revisada_en = null; } });
        localStorage.setItem('mdp-curso', curso);
        aviso(`Clase importada (${n} ${n === 1 ? 'cosa' : 'cosas'})`);
        ir(d.clases.length === 1 ? '#/clase/' + d.clases[0].id : '#/clases');
      } catch (err) { alert(err.message); e.currentTarget.disabled = false; }
    });
  };
  v.querySelector('#ic-archivo').addEventListener('change', async e => { const f = e.target.files[0]; if (f) leer(await f.text()); });
  v.querySelector('#ic-leer').addEventListener('click', () => leer(v.querySelector('#ic-texto').value));
}
// Borra una clase: sus fichas, ejemplos, partidas y notas no se borran, solo dejan de estar unidas a ella
async function borrarClase(id) {
  for (const c of conceptos().filter(c => c.clase_id === id)) { c.clase_id = null; await D.guardar('conceptos', c); }
  for (const n of D.lista('notas_rapidas').filter(n => n.clase_id === id)) { n.clase_id = null; await D.guardar('notas_rapidas', n); }
  for (const e of ejemplosDeClase(id)) { e.pgn = conMarcasClase(e.pgn, idsClase(e.pgn).filter(x => x !== id)); await D.guardar('ejemplos', e); }
  for (const p of partidasDeClase(id)) { p.pgn = conMarcasClase(p.pgn, idsClase(p.pgn).filter(x => x !== id)); await D.guardar('partidas', p); }
  await D.borrar('clases', id);
}

// Fichas de una clase: las creadas en ella y las que tienen ejemplos de ella
const fichasDeClase = id => [...new Set([...conceptos().filter(c => c.clase_id === id), ...ejemplosDeClase(id).map(e => D.obtener('conceptos', e.concepto_id)).filter(Boolean)])].filter(c => !c.borrado_en).sort(ordenar);
// Las piezas de una clase: los apartados de sus apuntes, sus ejercicios y la teoría de sus fichas
// (solo la teoría: los demás ejemplos de cada ficha se revisan con el tiempo, en la ficha). [con tick, total]
function piezasClase(k) {
  const ap = AP.hayApuntes(k) ? k.apuntes.b.filter(b => b.t === 'h') : [], ejs = ejemplosDeClase(k.id), fs = fichasDeClase(k.id);
  return [ap.filter(b => (k.apuntes.rev || {})[AP.claveApartado(b)]).length + ejs.filter(e => e.revisada_en).length + fs.filter(c => c.revisada_en).length, ap.length + ejs.length + fs.length];
}
function vClase(v, id, q) {
  const nueva = id === 'nueva';
  const k = nueva ? { fecha: hoyISO(), titulo: null, resumen: null, deberes: null } : D.obtener('clases', id);
  if (nueva && cursos().includes(q.get('curso'))) ponerCurso(k, q.get('curso'));
  if (!k) return ir('#/clases');
  if (nueva && q.get('editar') !== '1') return ir('#/clases');
  const partidasK = nueva ? [] : partidasDeClase(id);
  const ejsClase = ejemplosDeClase(id).sort(ordenar);
  const fichas = nueva ? [] : fichasDeClase(id);
  const notas = D.lista('notas_rapidas').filter(n => n.clase_id === id);
  const editar = q.get('editar') === '1';
  editando = editar;
  // Pestañas: Resumen (lo tuyo), Apuntes (la guía de la clase) y Ejercicios (sus ejemplos y partidas)
  const conAp = AP.hayApuntes(k), conEj = ejsClase.length + partidasK.length > 0;
  const pest = editar || nueva ? 'resumen' : ({ apuntes: conAp, ejercicios: conEj }[q.get('pest')] ? q.get('pest') : 'resumen');
  const pestanas = !editar && (conAp || conEj) ? `<nav class="pest-clase">${[['resumen', 'Resumen'], conAp && ['apuntes', 'Apuntes'], conEj && ['ejercicios', `Ejercicios${ejsClase.length ? ` <small>${ejsClase.length}</small>` : ''}`]]
    .filter(Boolean).map(([p, t]) => `<button type="button" data-pest="${p}" class="${p === pest ? 'on' : ''}">${t}</button>`).join('')}</nav>` : '';
  let apVisores = [];
  // Los ticks de la clase: uno por apartado de sus apuntes, uno por ejercicio y la teoría de cada ficha; el grande, cuando están todos
  const aparts = conAp ? k.apuntes.b.filter(b => b.t === 'h') : [], revAp = (conAp && k.apuntes.rev) || {};
  const tickApartado = b => ({ id: 'apu:' + (k.id || 'nueva') + ':' + AP.claveApartado(b), revisada_en: revAp[AP.claveApartado(b)] || null });
  const ticksClase = () => {
    const ha = aparts.filter(b => (k.apuntes.rev || {})[AP.claveApartado(b)]).length, he = ejsClase.filter(e => D.obtener('ejemplos', e.id)?.revisada_en).length,
      hf = fichas.filter(c => D.obtener('conceptos', c.id)?.revisada_en).length;
    return `${tickAuto(ha + he + hf, aparts.length + ejsClase.length + fichas.length, 'Clase revisada', { grande: true })}${aparts.length ? tickAuto(ha, aparts.length, 'Apuntes') : ''}${ejsClase.length ? tickAuto(he, ejsClase.length, 'Ejercicios') : ''}${fichas.length ? tickAuto(hf, fichas.length, 'Teoría') : ''}`;
  };
  const vApuntesClase = () => {
    const { html, visores } = AP.htmlApuntes(k.apuntes, { ejercicio: b => infoApunte(b, `#/clase/${id}?pest=apuntes`),
      tickH: b => `<span class="fila-rev">${botonRevisada(tickApartado(b), { txt: 'Leído', marcar: 'Leído' })}</span>`,
      tickEj: (b, info) => (info.x ? `<span class="fila-rev">${botonRevisada(info.x)}</span>` : '') });
    apVisores = visores;
    return marcoApuntes(k, html);
  };
  const vResumen = () => `
      <p class="intro">${fechaLarga(k.fecha)}</p>
      ${k.resumen ? `<div class="tarjeta"><span class="etq">Lo que vimos</span><div class="md">${md(k.resumen, { notas: true })}</div></div>` : ''}
      ${k.deberes ? `<div class="tarjeta deberes"><span class="etq">Deberes</span><div class="md">${md(k.deberes, { notas: true })}</div></div>` : ''}
      <h3 class="sec">Fichas de esta clase <small>${fichas.length || ''}</small></h3>
      ${fichas.length ? `<div class="lista">${fichas.map(filaConcepto).join('')}</div>` : ''}
      <a class="btn anadir-ej" href="#/editar/nuevo?clase=${id}">${ico('mas')} Nueva ficha de esta clase</a>
      ${preguntas().filter(p => p.clase_id === id).length ? `<h3 class="sec">Preguntas al maestro</h3><div class="lista">${preguntas().filter(p => p.clase_id === id).map(filaPregunta).join('')}</div>` : ''}
      ${notas.length ? `<h3 class="sec">Notas rápidas</h3>${notas.map(n => `<div class="tarjeta nota${n.procesada ? ' hecha' : ''}"><div class="md">${md(n.texto)}</div></div>`).join('')}` : ''}`;
  const vEjercicios = () => `
      ${partidasK.length ? `<h3 class="sec">${partidasK.length === 1 ? 'Partida de esta clase' : 'Partidas de esta clase'} <small>${partidasK.length > 1 ? partidasK.length : ''}</small></h3>
      ${partidasK.map(tarjetaPartidaClase).join('')}` : ''}
      ${ejsClase.length ? `<h3 class="sec">Ejemplos de esta clase <small>${ejsClase.length}</small></h3>
      <div class="lista">${ejsClase.map(e => { const c = D.obtener('conceptos', e.concepto_id);
        return `<div class="fila-c ej-clase"><a class="fila-txt" href="#/ej/${e.id}"><b>${esc(e.titulo.replace(/^clase\s*·\s*[^:]*:\s*/i, ''))}</b><small>Ficha: ${esc(c?.titulo || '—')}</small></a>
          <span class="fila-rev">${botonRevisada(e)}</span>
          ${e.es_ejercicio ? `<a class="btn peq" href="#/repaso?ejemplo=${e.id}&volver=${encodeURIComponent(`#/clase/${id}?pest=ejercicios`)}">${ico('entrenar', 'peq')} Practicar</a>` : ''}</div>`; }).join('')}</div>` : ''}`;
  v.innerHTML = `
    <div class="cab-vista"><a href="#/clases" class="btn-ico" aria-label="Volver">${ico('atras')}</a><div class="ej-tit"><h1>${nueva ? 'Nueva clase' : esc(k.titulo || 'Clase')}</h1>${cursos().length > 1 ? `<small>${esc(cursoDe(k))}</small>` : ''}</div>
      ${editar ? '' : pest === 'apuntes' ? `<a href="#/imprimir-apuntes?clase=${id}" class="btn peq">${ico('imprimir', 'peq')} PDF</a>` : `<a href="#/clase/${id}?editar=1" class="btn peq">${ico('editar', 'peq')} Editar</a>`}</div>
    ${editar ? `
      <form id="f-clase" class="form">
        <div class="dos dos-estrecho"><label>Fecha<input type="date" name="fecha" required value="${esc(k.fecha)}"></label>
          <label>Título (opcional)<input name="titulo" value="${esc(k.titulo || '')}" placeholder="Estructuras de peones"></label></div>
        ${cursos().length > 1 ? `<label>Curso<select name="curso">${cursos().map(c => `<option${c === cursoDe(k) ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select></label>` : ''}
        <label>Lo que vimos<textarea name="resumen" rows="6" placeholder="Ideas principales de la clase">${esc(k.resumen || '')}</textarea></label>
        <label>Deberes<textarea name="deberes" rows="3" placeholder="Ejercicios o partidas para la próxima clase">${esc(k.deberes || '')}</textarea></label>
        <div class="botones"><button class="btn primario">Guardar</button>${nueva ? `<a class="btn" href="#/clases">Cancelar</a>` : `<button type="button" class="btn peligro" id="borrar-clase">${ico('borrar', 'peq')}</button>`}</div>
      </form>` : (nueva || !(aparts.length + ejsClase.length + fichas.length) ? '' : `<div class="ticks-grupo" id="ticks-clase">${ticksClase()}</div>${botonRevision('k', k)}`)
        + pestanas + (pest === 'apuntes' ? vApuntesClase() : pest === 'ejercicios' ? vEjercicios() : vResumen())}`;
  montarApuntes(v, apVisores);
  if (!editar && !nueva) {
    const recontar = () => { const x = v.querySelector('#ticks-clase'); if (x) x.innerHTML = ticksClase(); };
    for (const b of aparts) montarRevisada(v, tickApartado(b), async x => {
      k.apuntes = { ...k.apuntes, rev: { ...(k.apuntes.rev || {}) } };
      if (x.revisada_en) k.apuntes.rev[AP.claveApartado(b)] = x.revisada_en; else delete k.apuntes.rev[AP.claveApartado(b)];
      await D.guardar('clases', k);
    }, null, { txt: 'Leído', marcar: 'Leído', alCambiar: recontar });
    const vistos = new Set();
    for (const { info } of apVisores) if (info.x && !vistos.has(info.x.id)) { vistos.add(info.x.id); montarRevisada(v, info.x, x => D.guardar(info.tabla, x), null, { alCambiar: recontar }); }
    if (pest === 'ejercicios') for (const e of ejsClase) montarRevisada(v, e, x => D.guardar('ejemplos', x), null, { alCambiar: recontar });
    montarRevision(v, () => vClase(v, id, q));
  }
  v.querySelectorAll('[data-pest]').forEach(b => b.addEventListener('click', () => {
    cambiarDireccion(`#/clase/${id}${b.dataset.pest === 'resumen' ? '' : '?pest=' + b.dataset.pest}`);
    pintar(true);
  }));
  if (editar) protegerSalida(v);
  v.querySelector('#f-clase')?.addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target;
    Object.assign(k, { fecha: f.fecha.value, titulo: f.titulo.value.trim() || null, resumen: f.resumen.value.trim() || null, deberes: f.deberes.value.trim() || null });
    if (f.curso) ponerCurso(k, f.curso.value);
    const fila = await D.guardar('clases', k);
    editando = false;
    aviso('Clase guardada');
    ir('#/clase/' + fila.id);
  });
  v.querySelector('#borrar-clase')?.addEventListener('click', async () => {
    if (!confirm('¿Borrar esta clase? Sus fichas, ejemplos, partidas y notas no se borran, solo dejan de estar unidas a ella.')) return;
    await borrarClase(id);
    editando = false;
    ir('#/clases');
  });
}

// Una partida de la clase (modelo o tuya): para abrirla o estudiar sus momentos
function tarjetaPartidaClase(p) {
  const n = momentosDe(p.id).filter(m => m.es_ejercicio).length;
  return `<div class="tarjeta partida-clase">${ico('libro')}<div class="pc-txt">
    <b class="pc-jug">${jugadoresHtml(p)}</b>
    <small>${esc(subtituloModelo(p))}</small>
    ${p.leccion ? `<p class="pc-leccion">${esc(p.leccion)}</p>` : ''}
    <div class="fila-btn"><a class="btn primario peq" href="#/partida/${p.id}">${ico('partidas', 'peq')} Abrir la partida</a>
      ${n ? `<a class="btn peq" href="#/repaso?partida=${p.id}">${ico('entrenar', 'peq')} Estudiarla</a>` : ''}</div></div></div>`;
}

// ---------------------------------------------------------------------
//  APUNTES DE CLASE: la guía de estudio de cada clase, con tableros de MdP
//  (el texto y su formato, en apuntes.js; aquí, lo que enlaza con tus datos)
// ---------------------------------------------------------------------
// Lo que necesitan los apuntes de un ejercicio, momento o partida tuyos (null si ya no está)
function infoApunte(b, volver) {
  if (b.tipo === 'partida') {
    const p = D.obtener('partidas', b.id);
    return p && !p.borrado_en ? { titulo: esModelo(p) ? nombresModelo(p) : `vs ${p.rival || 'rival'}`, sub: subtituloModelo(p), html: tarjetaPartidaClase(p) } : null;
  }
  const momento = b.tipo === 'momento', x = D.obtener(momento ? 'momentos' : 'ejemplos', b.id);
  const p = momento && x && D.obtener('partidas', x.partida_id);
  const ej = x && !x.borrado_en && (!momento || p) ? ejDe(x) : null;
  if (!ej) return null;
  const ply = momento ? 0 : plyDeVista(x, ej), esEj = !!x.es_ejercicio;
  return {
    titulo: momento ? tituloMomento(x, p) : (x.titulo || 'Ejemplo').replace(/^clase\s*·\s*[^:]*:\s*/i, ''),
    ej, ply, ejercicio: esEj, orientacion: (momento ? p.color : x.orientacion) || (fenDe(ej, ply).split(' ')[1] === 'b' ? 'black' : 'white'),
    pregunta: esEj ? preguntaEj(x, ej) : '', abrir: momento ? `#/ejm/${x.id}` : `#/ej/${x.id}`, x, tabla: momento ? 'momentos' : 'ejemplos',
    practicar: esEj ? `#/repaso?${momento ? 'momento' : 'ejemplo'}=${x.id}&volver=${encodeURIComponent(volver)}` : null,
  };
}
// Los apuntes y, en pantallas anchas, su índice al lado
function marcoApuntes(k, html) {
  const idx = AP.apartados(k.apuntes);
  return `<div class="apu-marco">${idx.length > 1 ? `<nav class="apu-indice"><b>Índice</b>${idx.map(a => `<button type="button" data-apu-ir="${a.id}">${esc(a.x)}</button>`).join('')}</nav>` : ''}
    <article class="apuntes">${AP.cabeceraApuntes(k.apuntes, `<p class="apu-fecha">${fechaLarga(k.fecha)}</p>`)}${html}${k.apuntes.pie ? `<p class="apu-pie">${esc(k.apuntes.pie)}</p>` : ''}</article></div>`;
}
function montarApuntes(v, visores) {
  for (const { i, info } of visores) {
    const el = v.querySelector(`[data-apu-visor="${i}"]`);
    if (!el) continue;
    try {
      const vis = crearVisor(el, info.ej, { orientacion: info.orientacion, botonLichess: false, ply: info.ply, plegable: true });
      limpiezas.push(vis.cerrar);
      v.querySelector(`[data-apu-lichess="${i}"]`)?.addEventListener('click', () => vis.abrirLichess());
    } catch (err) {
      console.error(err);
      el.innerHTML = '<p class="error">No se pudo dibujar este ejercicio.</p>';
    }
  }
  v.querySelectorAll('[data-apu-ir]').forEach(b => b.addEventListener('click', () => v.querySelector('#' + b.dataset.apuIr)?.scrollIntoView({ behavior: 'smooth', block: 'start' })));
}
const clasesConApuntes = () => D.lista('clases').filter(AP.hayApuntes).sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));

// Biblioteca › Apuntes de clase: todas las guías, de la última a la primera
function vApuntes(v) {
  const lista = clasesConApuntes();
  v.innerHTML = `
    <div class="cab-vista"><a href="#/biblioteca" class="btn-ico">${ico('atras')}</a><h1>Apuntes de clase</h1>
      ${lista.length ? `<a href="#/imprimir-apuntes" class="btn peq">${ico('imprimir', 'peq')} Imprimir todos</a>` : ''}</div>
    <p class="intro">La guía de estudio de cada clase, con sus ejercicios en el tablero.</p>
    ${lista.length ? `<div class="lista">${lista.map(k => { const n = ejemplosDeClase(k.id).length;
      return `<a class="fila-c apu-fila" href="#/clase/${k.id}?pest=apuntes">
        <span class="fecha-cal"><b>${new Date(k.fecha + 'T12:00:00').getDate()}</b><small>${new Date(k.fecha + 'T12:00:00').toLocaleDateString('es-ES', { month: 'short' })}</small></span>
        <span class="fila-txt"><b>${esc(k.titulo || 'Clase')}</b><small>${esc(k.apuntes.titulo)}${n ? ` · ${n} ${n === 1 ? 'ejemplo' : 'ejemplos'}` : ''}</small></span>${ico('flecha', 'peq')}</a>`; }).join('')}</div>`
    : '<div class="tarjeta vacia"><h2>Aún no hay apuntes</h2><p>Cuando cargues la guía de una clase, aparecerá aquí y en la pestaña «Apuntes» de esa clase.</p></div>'}`;
}

// Imprimir (o guardar en PDF) los apuntes de una clase o todos, cada clase en página nueva
function vImprimirApuntes(v, _id, q) {
  const una = q.get('clase') && D.obtener('clases', q.get('clase'));
  const lista = una ? [una].filter(AP.hayApuntes) : clasesConApuntes().reverse();
  v.innerHTML = `
    <div class="no-imp">
      <div class="cab-vista"><a href="${una ? `#/clase/${una.id}?pest=apuntes` : '#/apuntes'}" class="btn-ico">${ico('atras')}</a><h1>Imprimir apuntes</h1></div>
      <p class="nota">${una ? esc(una.titulo || 'Clase') : `${lista.length} ${lista.length === 1 ? 'clase' : 'clases'}, cada una en página nueva`}. Los ejercicios llevan debajo la solución. En la ventana de impresión elige «Guardar como PDF» si lo quieres en archivo.</p>
      <button class="btn primario ancho" id="p-imp">${ico('imprimir', 'peq')} Imprimir o guardar en PDF</button>
      <h3 class="sec">Vista previa</h3>
    </div>
    <div class="hoja hoja-ap">
      ${lista.map(k => `<article class="p-apuntes">
        <header class="p-portada"><span class="mono">M<i>d</i>P</span><div><b>Memorias de Peón</b><small>Apuntes de clase · ${esc(k.titulo || '')} · ${fechaLarga(k.fecha)}</small></div></header>
        <div class="apuntes">${AP.cabeceraApuntes(k.apuntes)}${AP.htmlApuntes(k.apuntes, { imp: true, ejercicio: b => infoApunte(b, '#/inicio') }).html}${k.apuntes.pie ? `<p class="apu-pie">${esc(k.apuntes.pie)}</p>` : ''}</div>
      </article>`).join('') || '<p class="nada">No hay apuntes que imprimir.</p>'}
    </div>`;
  v.querySelector('#p-imp').addEventListener('click', () => window.print());
}

// ---------------------------------------------------------------------
//  GLOSARIO español – inglés
// ---------------------------------------------------------------------
// Términos básicos. Los que define la biblioteca (biblioteca.js) no se repiten aquí.
const GLOSARIO = [
  ['Apertura', 'Opening', 'Primera fase: desarrollo, centro y seguridad del rey.'],
  ['Bloqueo', 'Blockade', 'Situar una pieza delante de un peón para frenarlo. Ideal: el caballo.'],
  ['Enroque', 'Castling', 'Movimiento de rey y torre que protege al rey y activa la torre.'],
  ['Final', 'Endgame', 'Fase con poco material, donde el rey se vuelve una pieza activa.'],
  ['Medio juego', 'Middlegame', 'Fase de planes, ataques y maniobras tras el desarrollo.'],
  ['Sacrificio', 'Sacrifice', 'Entregar material a cambio de ataque, posición o mate.'],
  ['Tablas', 'Draw', 'Final de partida sin ganador.'],
  ['Zugzwang', 'Zugzwang', 'Cualquier jugada empeora la posición: estar obligado a mover perjudica.'],
];
function vGlosario(v, _id, q) {
  const mapa = terminos();
  const todos = [...mapa.values()].filter(t => t.def || t.en).sort((a, b) => a.es.localeCompare(b.es, 'es'));
  v.innerHTML = `
    <div class="cab-vista"><a href="#/inicio" class="btn-ico">${ico('atras')}</a><h1>Glosario</h1></div>
    <p class="intro">${todos.length} términos. «Ver ficha» abre tu ficha con tus ejemplos; «Ver en la biblioteca», la teoría de serie.</p>
    <label class="buscador">${ico('buscar')}<input type="search" id="g-buscar" placeholder="Busca en español o en inglés" value="${esc(q.get('q') || '')}"></label>
    <div class="lista glosario">${todos.map(t => `
      <div class="g-fila" data-t="${esc(norm(t.es + ' ' + (t.en || '') + ' ' + (t.def || '') + ' ' + t.alias.join(' ')))}">
        <div><b>${esc(t.es)}</b> <span class="g-en">${esc(t.en || '')}</span>${t.propio ? ' <span class="estado">mío</span>' : ''}</div>
        <small>${esc(t.def || '')}</small>
        <div class="g-acc">
          ${t.ficha ? `<a class="chip" href="#/concepto/${t.ficha}">${ico('conceptos', 'peq')} Ver ficha</a>`
            : t.biblio ? `<a class="chip" href="#/biblioteca/${t.biblio}">${ico('libro', 'peq')} Ver en la biblioteca</a>`
            : `<a class="chip" href="#/editar/nuevo?titulo=${encodeURIComponent(t.es)}">${ico('mas', 'peq')} Crear ficha</a>`}
          ${t.propio ? `<button class="btn-ico peq g-borrar" data-id="${t.propio}" aria-label="Borrar">${ico('borrar')}</button>` : ''}
        </div>
      </div>`).join('')}</div>
    <form class="tarjeta form" id="g-nuevo">
      <b>Añadir un término</b>
      <div class="dos"><input name="es" placeholder="Español" required><input name="en" placeholder="Inglés"></div>
      <input name="def" placeholder="Definición breve">
      <button class="btn">Añadir</button>
    </form>`;
  const inp = v.querySelector('#g-buscar');
  const filtrar = () => {
    const t = norm(inp.value);
    v.querySelectorAll('.g-fila').forEach(f => { f.hidden = t && !f.dataset.t.includes(t); });
  };
  inp.addEventListener('input', filtrar);
  filtrar();
  v.querySelector('#g-nuevo').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target;
    await D.guardar('glosario', { termino_es: f.es.value.trim(), termino_en: f.en.value.trim() || null, definicion: f.def.value.trim() || null });
    aviso('Término añadido');
    pintar(true);
  });
  v.querySelectorAll('.g-borrar').forEach(b => b.addEventListener('click', async () => {
    if (!confirm('¿Borrar este término?')) return;
    await D.borrar('glosario', b.dataset.id); pintar(true);
  }));
}

// ---------------------------------------------------------------------
//  RUTINA DE PENSAMIENTO
// ---------------------------------------------------------------------
const RUTINA_DEF = [
  '¿Qué amenaza su última jugada? ¿Qué ha dejado sin defender?',
  '¿Qué hay flojo, suyo y mío? Reyes, piezas sueltas y piezas en línea',
  'Jaques, capturas y amenazas: las mías y las suyas',
  '¿Nada forzado? Mejoro mi peor pieza: columna abierta o casilla débil',
  'Elijo dos o tres candidatas, sin tocar nada',
  'Calculo: mi jugada, su mejor respuesta, mi jugada. ¿Quién queda mejor?',
  'Antes de soltar: ¿qué me hace él? ¿Dejo algo colgado?',
];
// (6.38.0) La lista del profesor, para mirar una posición antes de jugarla. Sale también en «Medio juego sin red»
const ANALISIS_DEF = [
  'Material: ¿tenéis las mismas piezas?',
  'Peones: ¿cuántas islas? ¿Hay aislados, retrasados o pasados?',
  'Desarrollo: ¿quién tiene más piezas en juego?',
  'Alfiles: ¿diagonales libres? ¿De distinto color?',
  'Columnas: ¿de quién son las abiertas y semiabiertas?',
  'Reyes: ¿cuál está más seguro?',
  'Casillas débiles: ¿cuáles no puede defender ningún peón?',
  'Puntos flojos: ¿qué hay sin defender?',
];
function vRutina(v, _id, q) {
  const pasos = ajustes().rutina || RUTINA_DEF, pos30 = ajustes().analisis30 || ANALISIS_DEF;
  const editar = q.get('editar') === '1';
  editando = editar;
  v.innerHTML = `
    <div class="cab-vista"><a href="#/inicio" class="btn-ico">${ico('atras')}</a><h1>Rutina de pensamiento</h1>
      ${editar ? '' : `<a href="#/rutina?editar=1" class="btn peq">${ico('editar', 'peq')} Editar</a>`}</div>
    ${editar ? `
      <form id="f-rutina" class="form">
        <label>Rutina de pensamiento, un paso por línea<textarea name="pasos" rows="10">${esc(pasos.join('\n'))}</textarea></label>
        <label>Análisis posicional en 30 segundos, una pregunta por línea<textarea name="pos30" rows="10">${esc(pos30.join('\n'))}</textarea></label>
        <div class="botones"><button class="btn primario">Guardar</button><button type="button" class="btn" id="r-def">Volver a las de serie</button></div>
      </form>` : `
      <p class="intro">Repásala antes de cada jugada importante, hasta que salga sola. Con «Editar» cambias las dos listas; salen también en «Medio juego sin red».</p>
      <ol class="rutina">${pasos.map(p => `<li><label><input type="checkbox"><span>${esc(p)}</span></label></li>`).join('')}</ol>
      <h3 class="sec">Análisis posicional en 30 segundos</h3>
      <p class="intro">De una clase del FM Alejandro Castellanos. Para saber quién está mejor, y por qué.</p>
      <ol class="rutina">${pos30.map(p => `<li><label><input type="checkbox"><span>${esc(p)}</span></label></li>`).join('')}</ol>`}`;
  v.querySelector('#f-rutina')?.addEventListener('submit', async e => {
    e.preventDefault();
    const lista = (x, def) => { const l = x.value.split('\n').map(s => s.trim()).filter(Boolean); return !l.length || l.join() === def.join() ? null : l; };
    await guardarAjustes({ rutina: lista(e.target.pasos, RUTINA_DEF), analisis30: lista(e.target.pos30, ANALISIS_DEF) });
    editando = false; ir('#/rutina');
  });
  v.querySelector('#r-def')?.addEventListener('click', async () => { await guardarAjustes({ rutina: null, analisis30: null }); editando = false; ir('#/rutina'); });
}

// ---------------------------------------------------------------------
//  GUÍA
// ---------------------------------------------------------------------
function vGuia(v) {
  v.innerHTML = `
    <div class="cab-vista"><a href="#/inicio" class="btn-ico">${ico('atras')}</a><h1>Guía</h1></div>
    <div class="guia-app">
      ${REGALO ? RG.htmlParaEmpezar() : ''}
      <section class="tarjeta guia-intro"><h2>La idea de MdP</h2>
        <p>MdP no busca copiar a otras apps de ejercicios. Es <b>el complemento de Lichess</b>: tu cuaderno personal, enlazado con tu usuario. Aquí guardas tus aperturas, las estudias y las analizas; ves los errores de tus partidas de Lichess y estudias <b>lo que de verdad fallas y lo que de verdad necesitas</b>. No son ejercicios infinitos: son los tuyos, los que salen de tus aperturas y de tus partidas, que son los que te vas a encontrar cuando juegues.</p>
        <p class="guia-frase">«MdP no es un almacén de ejercicios: es el cuaderno donde guardas los tuyos y tus preferidos»</p>
        <p>Los ejercicios son tuyos: los que vienen con la app y los que traes. Míralos, amplíalos, edítalos o bórralos. Al terminar uno, el <b>lápiz</b> te lleva a editarlo y luego sigues donde estabas. Los que aún no llevan tu tick salen como ${sinRevisar()}: tócalo y decide.</p>
        <ol class="guia-pasos">
          <li><b>Trae o crea.</b> Tus clases y sus apuntes, tus fichas, tus aperturas línea a línea y los errores de tus partidas de Lichess.</li>
          <li><b>Revisa.</b> Léelo, practícalo, prepáralo. Cuando lo das por bueno, ponle el tick ✓. Solo lo pones tú: la app nunca lo pone sola.</li>
          <li><b>Repasa.</b> Todo sale en tu repaso diario, lo nuevo poco a poco, y vuelve justo cuando empiezas a olvidarlo. Si prefieres repasar solo lo que lleva tu tick, actívalo en <a href="#/ajustes">Ajustes → Entrenamiento</a>.</li></ol>
        <p>El tick te dice qué has mirado ya con calma. <b>La meta: tenerlo todo revisado.</b> Y luego, a Lichess, que es donde se nota.</p>
        <h3>Cómo se revisa cada cosa</h3>
        <ul class="guia-rev">
          <li><b>Una clase:</b> lee sus apuntes y márcalos «Leído», haz sus ejercicios y ponles el tick, y lee la teoría de sus fichas. Con todo, la clase se pone en verde en el diario. Los demás ejemplos de cada ficha los irás revisando con el tiempo.</li>
          <li><b>Una ficha:</b> la teoría («Teoría leída») y cada ejemplo, uno a uno. La ficha lleva el tick grande cuando lo tiene todo.</li>
          <li><b>Una línea de tu repertorio:</b> sus tramos. Practícalos, comenta cada jugada tuya y ponle el tick a cada tramo; la línea y la apertura se marcan solas.</li>
          <li><b>Una partida de Lichess:</b> sigue su guía de revisión. Sus errores, convertidos en ejercicios, llevan su tick como cualquier otro.</li></ul>
        <h3>Lo que tienes en MdP</h3>
        <ul><li><b>Fichas de conceptos</b> con tus ejemplos en el tablero, flechas y comentarios, y su teoría en la Biblioteca.</li>
        <li><b>Repaso diario como en Anki</b>: cada tarjeta vuelve justo cuando empiezas a olvidarla. Y el <b>Woodpecker</b> y el <b>Desafío</b> para la táctica.</li>
        <li><b>Cálculo de variantes</b> (en Inicio y en <a href="#/calculo">Entrenar → Memorias de Peón</a>, y con el botón «Cálculo» de cada ejercicio). <b>Previsualizar</b>: el tablero se queda 1, 2 o 3 jugadas antes, las imaginas y juegas desde ahí. <b>Calcular</b>: tocas la variante entera, tus jugadas y las del rival, sin que se mueva nada, y al final la compruebas. Si fallas, ves dónde se tuerce y cómo te castiga el rival. Hacen falta al menos 2 jugadas tuyas; con más de 4 ya es cálculo largo.</li>
        <li><b>Tres juegos sin red</b>, contra Stockfish y con dos vidas (en <a href="#/juegos">Inicio → Juegos</a>): <a href="#/sin-red">Apertura</a>, <a href="#/medio-sin-red">Medio juego</a> (miras una posición de una partida real, eliges bando y, en cada jugada, dices qué buscas con ella) y <a href="#/final-sin-red">Final</a>.</li>
        <li><b>El entrenador</b> (abajo en <a href="#/entrenador">Inicio → Entrenador</a>), si lo quieres: mira tus partidas analizadas, te propone qué mejorar y te prepara la semana con ejercicios, cálculo, partidas y los juegos, que son una forma amena de mejorar. Las tareas se marcan solas y al final te dice si has cumplido y si se nota en tus partidas. No empieza hasta que tú creas el plan. Hacen falta tus aperturas metidas, paciencia y constancia.</li>
        <li><b>Técnicas esenciales</b> (mates básicos, finales…): las practicas aquí o en Lichess, y añades las que quieras.</li>
        <li><b>Tu repertorio</b>: creas tus aperturas y defensas, línea a línea y con tus ideas, y las practicas por tramos hasta la jugada 10.</li>
        <li><b>Tus partidas de Lichess</b>, analizadas: cada error tuyo se convierte en un ejercicio. La app te dice qué concepto fallaste y qué repasar.</li>
        <li><b>Partidas modelo</b> de los grandes, con su título: GM, IM, FM…; <b>GM-H</b> es Gran Maestro Histórico, para los grandes de antes de que existieran los títulos oficiales, y <b>GM-Hon</b>, honorífico. También, tus <b>clases</b> con apuntes y una <b>biblioteca</b> de libros.</li></ul>
        ${REGALO ? '' : `<p class="guia-plus"><b>Conecta MdP con tu Lichess</b> en cada dispositivo (<a href="#/ajustes">Ajustes</a> → «Conectar con Lichess»): Lichess te pide permiso, pulsas «Autorizar» y listo, sin claves ni contraseñas. Así llevas y traes tus estudios, y al jugar tus líneas Stockfish puede ponerte a prueba con lo que juega de verdad la gente de tu nivel.</p>`}
        <p class="guia-plus">Y el gran plus: <b>Stockfish 19</b>, uno de los motores más fuertes del mundo, <b>dentro de la app y sin conexión</b>. Juegas contra él a tu nivel, sigues tus aperturas, juegas la revancha de tus errores y analizas cualquier posición.</p></section>
      <section class="tarjeta guia-sf"><h2>Stockfish 19 dentro de MdP</h2>
        <p>La app lleva <b>Stockfish 19</b>, uno de los motores de ajedrez más fuertes del mundo. Funciona <b>dentro de tu móvil, sin conexión</b>. Con él puedes:</p>
        <ul><li><b>Jugar contra el ordenador</b> (Entrenar → <a href="#/jugar">Jugar contra Stockfish</a>), a tu nivel: de 800 a 2400 o «Mi Elo», con reloj y pensando como una persona. Puedes anticipar tu jugada mientras piensa, como en Lichess. Sin pistas ni deshacer, cuenta para tu Elo: empiezas en 800 y sube o baja con cada partida, por temporadas. Las «Amistosas» no cuentan.</li>
        <li><b>Freestyle</b>: el ajedrez de Fischer, con las piezas barajadas (una de 960 posiciones; la 518 es la clásica). Se elige al jugar contra Stockfish, con su propio Elo y sus temporadas, aparte del clásico. No da ejercicios: al terminar ves el análisis y «La táctica de esta partida», con «Practicar» al momento y los ejercicios de esos conceptos. En Mi progreso y en la lista, el botón Clásico · Freestyle cambia lo que ves.</li>
        <li><b>Adivina la jugada</b> (Entrenar → Mis partidas → Modelo): juegas una partida modelo en la piel del maestro; si no aciertas, Stockfish te dice si tu jugada era igual de buena.</li>
        <li><b>Jugar tus líneas</b> («Jugar mis líneas contra Stockfish», en cada apertura): desde la jugada 1, como en una partida y sin chuleta. Arriba ves solo el nombre de la línea en la que estás; Stockfish contesta con tus líneas, primero las que menos has jugado, y con «Que me ponga a prueba» a veces se sale con una jugada que no tienes. Si te sales tú o se sale él, te lo dice y lo evalúa, y puedes «Volver a mi línea». Al terminar, <b>Tu repertorio en esta partida</b>: prepara la línea nueva o haz ejercicio de tu salida. Juega con 100 puntos menos que tu Elo de Lichess (a igual Elo, Stockfish suele jugar algo más fuerte) y no cuenta para tu Elo.</li>
        <li><b>Seguir tus líneas</b> desde donde acaban («Seguir contra Stockfish» en cada línea y tramo). Contesta con las jugadas de tu repertorio y te avisa si te sales tú o se sale él.</li>
        <li><b>Jugar la revancha de tus errores</b> y continuar ejercicios y partidas modelo desde cualquier posición. Son prácticas: no cuentan para tu Elo.</li>
        <li><b>Analizar como en Lichess</b>: en cada «Analizar» eliges Lichess o el <b>Stockfish de la app</b>. Se abre un tablero de análisis con la barra, las 3 mejores líneas y tus variantes. En el Mac y en Safari, en otra pestaña, para ir y venir mientras corriges el ejercicio.</li>
        <li><b>Analizar tus partidas</b> sin red y convertir tus errores en ejercicios. La app te dice <b>qué fallaste</b> (no viste una clavada, dejaste una pieza sin defensa…) y qué ficha repasar. En Mi progreso tienes <b>lo que más fallas</b>, lo más importante para mejorar.</li></ul>
        <p class="nota">Stockfish (licencia GPL-3.0), de los autores de Stockfish; versión para navegador de nmrugg/stockfish.js.</p></section>
      <section class="tarjeta"><h2>Cómo se ordena</h2>
        <p class="ruta-guia">Bloque → Tema → Ficha</p>
        <p>Ejemplo: <b>Táctica</b> → <b>Motivos tácticos</b> → <b>Enfilada</b>. Bloques y temas son las carpetas; las fichas, tus apuntes. Actívalos o déjalos en reserva en <a href="#/catalogo">Conceptos → Bloques</a>.</p></section>
      <section class="tarjeta"><h2>La biblioteca</h2>
        <p>En <a href="#/biblioteca">Biblioteca</a> tienes la teoría de serie, ordenada por bloques y temas. Lo que está en reserva lo puedes leer igualmente y añadirlo a tu cuaderno con un toque. Las fichas de serie aparecen translúcidas hasta que les añades tu propio ejemplo: el tablero lo pones tú.</p></section>
      <section class="tarjeta"><h2>Una ficha</h2>
        <p><b>Nombre del concepto</b> (Enfilada), <b>principio</b> (la frase clave), <b>explicación</b> (con **negrita**, *cursiva* y listas «- »), etiquetas, la clase en que lo viste y su enlace a los puzzles de Lichess.</p>
        <p>Una ficha está <b>Trabajada</b> cuando le añades al menos un ejemplo tuyo.</p></section>
      <section class="tarjeta"><h2>El tablero</h2>
        <p>Dentro de cada ficha: <b>Añadir ejemplo en el tablero</b>. Tres modos:</p>
        <ul><li><b>Posición</b>: <i>Vaciar</i> y coloca las piezas que quieras (la ✕ las quita). Indica quién juega.</li>
        <li><b>Jugar</b>: mueve; la notación se escribe sola. Escribe un comentario en cada jugada.</li>
        <li><b>Dibujar</b>: elige color, toca salida y llegada para una flecha; dos veces la misma casilla para marcarla.</li></ul></section>
      <section class="tarjeta"><h2>Repaso diario</h2>
        <p>Como en Anki: cada día, en Inicio, <b>Repasar 10</b> o <b>Repasar 5</b>: lo nuevo, lo que fallaste y lo que toca consolidar, con nota sobre 10. En todas salen <b>errores de tus partidas de Lichess</b> (al menos 2 en la de 10 y 1 en la de 5): si faltan, la app convierte sola un error grave, con sus comentarios. Si alguno no te sirve, al terminar pulsa <b>Quitar de mis tarjetas</b>; sigue en su partida, y allí puedes volver a practicarlo. <b>Explorar 3</b> te presenta 3 tarjetas que nunca has visto; desde entonces entran en tus repasos. Una tarjeta deja de ser nueva en cuanto se te presenta. En el tablero, la pista te da primero el concepto y después la idea, nunca la jugada; si la usas, cuenta como Regular. Si juegas otra cosa, <b>Stockfish la mira</b>: si es buena o no estropea nada, no es un fallo (buscas otra, la añades con el lápiz o lo dejas sin contar); si es mala, te enseña en el tablero cómo te castiga. Cada tanda de 10 incluye una ficha (la tarjeta de leerla y decir si te la sabes) y las de 5, una cada dos tandas. Lo que aciertas vuelve cada vez más tarde; lo que fallas, en la tanda siguiente. Con 3 aciertos seguidos y un intervalo de 3 semanas, el ejercicio está asimilado; un fallo suelto no se lo quita: vuelve a los 3 días y, si lo aciertas, recupera la mitad de su espacio (si lo vuelves a fallar, pasa a «en camino»). Una ficha está <b>asimilada</b> cuando tienes asimilado el 75 % de los ejercicios que has hecho y has hecho al menos 2 de cada 3; está en <b>Fallo</b> si fallas la mitad o más. Lo que no has hecho nunca cuenta como fallo. Tus líneas de apertura se repasan <b>por tramos</b> de 3 jugadas tuyas, como un puzzle: la app te enseña las jugadas de antes con su porqué y las pasas tú, a tu ritmo (◀ ▶, tocando el tablero o con las flechas del teclado); al llegar a tu tramo te avisa: «Ahora tú». Los tramos que comparten varias líneas son una sola tarjeta, y uno nuevo no sale hasta que has empezado el anterior. <b>1 tramo</b> te propone el que más urge (primero los fallados, luego los que tocan, luego uno nuevo); <b>1 línea</b>, la línea que más lo necesita, entera, tramo a tramo (cuenta en tu repaso). En el Cuaderno, <b>Tramos</b> los reúne todos para revisarlos: una línea está revisada cuando lo están todos sus tramos. En el editor de una línea, «✂ Empieza tramo aquí» fija dónde empieza un tramo (el momento clave). En la pantalla de cada línea ves sus tramos y puedes practicar uno, o <b>la línea entera</b> (práctica, no cuenta), también con <b>⇄ el bando del rival</b>. Debajo de cada tablero, <b>Analizar en Lichess</b> abre esa posición (o la línea o partida entera) en el análisis de Lichess con Stockfish. En <a href="#/progreso">Mi progreso</a> ves qué tienes asimilado, qué repasar y en qué fallas.</p>
        <p>Para crear ejercicios de tablero, marca «Usar como ejercicio de repaso» en un ejemplo: la primera jugada será la solución.</p></section>
      <section class="tarjeta"><h2>Repertorio</h2>
        <p>Tus aperturas, elegidas por ti: hasta 5 por color (3 principales y 2 secundarias). La app no te propone ninguna; te guía para que cada una quede completa, paso a paso: <b>las jugadas que la definen</b>, objetivos, <b>línea principal</b>, <b>respuestas del rival</b>, estructura, planes, rupturas, <b>celadas</b>, tácticas, partidas modelo, conceptos de tu cuaderno y, al final, revisarla con tu maestro.</p>
        <p>Cada apertura muestra su porcentaje y el <b>siguiente paso</b>. En cada línea tienes enlaces para comprobarla en Lichess: el tablero de análisis y el <b>explorador</b>, donde ves qué juegan de verdad los rivales. También puedes pegar un PGN copiado de Lichess.</p>
        <p><b>Entrenar</b>: la app hace las jugadas del rival y tú las tuyas, con dos intentos por jugada; la pista es tu comentario, nunca la jugada. Cada línea que llega al menos a tu 5.ª jugada entra en el repaso diario: la que te sale bien tarda más en volver y la que fallas vuelve mañana. Con <b>Entrenar esta apertura</b> repasas todas sus líneas cuando quieras, primero las que peor llevas. El icono de impresora saca el repertorio en PDF.</p></section>
      <section class="tarjeta"><h2>Libros</h2>
        <p>En <a href="#/libros">Libros</a> está tu bibliografía, común a todo el cuaderno. Cada libro tiene un código para citarlo en los comentarios de tus líneas: <b>[Basado en C21, cap. 1]</b> si la idea sale de un libro, <b>[Síntesis]</b> (o <b>[Síntesis: C21, S21]</b>) si reúne varios. Lo que no lleva etiqueta es explicación tuya. Al entrenar se ven como pastillas: tócalas y se abre la ficha del libro.</p>
        <p>Al subir el texto, la app busca sus capítulos y crea el <b>índice</b> (puedes corregirlo con «Editar el índice»). Cada capítulo se lee, se copia o se descarga por separado, y una pastilla «[Basado en C21, cap. 7]» te lleva a ese capítulo.</p>
        <p>Puedes subir el <b>texto</b> de cada libro (un archivo .txt). ${REGALO ? 'Se guarda en este dispositivo y va en tus copias.' : 'Se guarda en tu Supabase, en privado, y no ocupa sitio en el móvil hasta que lo pides.'} Desde la ficha lo descargas o lo copias para dárselo a una IA junto con tu copia de seguridad.</p></section>
      <section class="tarjeta"><h2>Partidas modelo</h2>
        <p>En Partidas → <a href="#/modelos">Partidas modelo</a> guardas partidas de grandes jugadores: pega su PGN, indica la fuente (libro con su código, publicación o enlace) y desde qué lado la estudias. Marca sus momentos críticos: la jugada del maestro queda como solución. Con <b>Estudiar esta partida</b> la recorres parándote en cada momento para decidir qué jugarías; esas preguntas entran también en tus tandas de repaso, con su partida, torneo, año y jugada, y un enlace a la partida en ese punto. Si un momento crítico es el mismo ejercicio que ya tienes en una ficha (misma posición y misma solución), comparten tarjeta y progreso, y la tarjeta indica dónde más aparece. No se mezclan con tus partidas ni con tus estadísticas de juego.</p></section>
      <section class="tarjeta"><h2>Mis partidas</h2>
        <p>Solo las que eliges: las que jugaste pensando. Tráelas de Lichess marcándolas en la lista de tus últimas partidas, o pega su enlace o su PGN. Cada partida tiene su <b>guía de revisión</b>: los datos, tu apertura (la app detecta dónde se salió alguien de tu repertorio y te deja añadir la respuesta del rival como línea nueva), <b>tus ideas antes del motor</b>, los <b>momentos clave</b>, el motor de Lichess, tus <b>errores convertidos en ejercicios</b> de repaso, los conceptos de tu cuaderno y <b>la lección</b>.</p>
        <p>Para marcar un momento, ve a la jugada en el tablero de la partida y pulsa «Marcar momento». En <b>Resumen</b> ves tus resultados por color y apertura, y tus errores más repetidos.</p></section>
      <section class="tarjeta"><h2>En clase</h2>
        <p><b>Nota rápida</b> (en Inicio) para apuntar al vuelo; luego, en <a href="#/notas">Notas</a>, la conviertes en ficha. En <a href="#/clases">Clases</a> tienes el diario: lo que visteis, deberes y las fichas de cada día. Si la clase tiene su guía de estudio, la pestaña <b>Apuntes</b> la muestra con sus ejercicios en el tablero; todas están también en <a href="#/apuntes">Biblioteca › Apuntes de clase</a>, y se pueden imprimir.</p></section>
      <section class="tarjeta"><h2>Sin conexión</h2>
        <p>${REGALO ? `Todo se guarda al momento en este dispositivo, sin cuentas ni nube, y funciona sin cobertura. Arriba, el botón <b>Copia</b> te dice cuántos días hace de tu última copia: tócalo para hacer otra.` : `Todo se guarda al momento en el móvil. Arriba verás <b>Subir N</b> si hay cambios pendientes, y <b>Al día</b> cuando ya están en la nube. Para que funcione sin cobertura, instala la app: Safari → Compartir → <b>Añadir a pantalla de inicio</b>`}.</p></section>
      <section class="tarjeta"><h2>Papel y copias</h2>
        <p><b>Imprimir</b>: desde una ficha (icono de impresora) o desde Conceptos. En la ventana de impresión elige «Guardar como PDF». En Ajustes tienes la <b>copia de seguridad</b> y la exportación de tus ejemplos en PGN.</p></section>
      <section class="tarjeta"><h2>Software libre</h2>
        <p>Memorias de Peón es <b>software libre</b> (licencia GPL-3): puedes usarla, copiarla, cambiarla y compartirla, siempre que lo que compartas siga siendo libre y con la misma licencia. Lleva dentro <b>Stockfish 19</b> (GPL-3, <a href="https://github.com/official-stockfish/Stockfish" target="_blank" rel="noopener">su código</a>), el tablero de Lichess (chessground, GPL-3) y, de Lichess, los nombres de las aperturas y muchos de los ejercicios (dominio público). Los detalles, en el archivo LICENSE.</p></section>
    </div>`;
}

// ---------------------------------------------------------------------
//  LIBROS: la bibliografía común a todo el cuaderno
//  La ficha (código, autor, título…) se sincroniza como lo demás. El texto
//  completo va aparte (D.leerTextoLibro…): solo en Supabase, se baja al pedirlo.
// ---------------------------------------------------------------------
const kb = t => Math.max(1, Math.round(new Blob([t]).size / 1024));
const tamTexto = n => (n >= 1024 ? (n / 1024).toFixed(1).replace('.', ',') + ' MB' : n + ' KB');

// Dónde citas un libro: líneas e ideas de tus aperturas, fichas y sus ejemplos
function citasDeLibro(codigo) {
  const r = [];
  for (const a of aperturas()) {
    const secciones = ['ideas', 'planes', 'rupturas', 'estructura', 'tacticas'].filter(k => F.cita(a[k], codigo));
    if (secciones.length) r.push({ a, l: null });
    for (const l of a.lineas || []) if (F.cita(l.pgn, codigo) || F.cita(l.nota, codigo)) r.push({ a, l });
  }
  for (const c of conceptos()) {
    const ej = ejemplosDe(c.id).filter(e => F.cita(e.pgn, codigo));
    if (F.cita(c.explicacion, codigo) || F.cita(c.principio, codigo) || ej.length) r.push({ c, n: ej.length });
  }
  return r;
}
// Libros citados en unos textos (para enlazarlos desde una línea o una ficha)
function librosCitados(...textos) {
  const cods = new Map();
  for (const e of textos.flatMap(t => F.citas(t))) for (const c of e.tipo === 'libro' ? [e.codigo] : e.codigos || []) cods.set(c.toLowerCase(), c);
  return [...cods.values()].map(c => F.libroPorCodigo(c) || { codigo: c });
}
const chipsLibros = ls => ls.map(l => l.id ? `<a class="chip" href="#/libro/${l.id}">📖 ${esc(F.apellido(l))} <small>${esc(l.codigo)}</small></a>` : `<a class="chip" href="#/editar-libro/nuevo?codigo=${encodeURIComponent(l.codigo)}">📖 ${esc(l.codigo)} <small>sin ficha</small></a>`).join('');

// Cabecera que acompaña al texto al descargarlo o copiarlo (para la IA)
function cabeceraLibro(l) {
  return [`[MdP · Libro ${l.codigo}]`, l.autor && `Autor: ${l.autor}`, `Título: ${l.titulo}`,
    (l.editorial || l.anio) && `Edición: ${[l.editorial, l.anio].filter(Boolean).join(', ')}`, l.isbn && `ISBN: ${l.isbn}`,
    l.capitulos && `Capítulos consultados:\n${l.capitulos}`, l.notas && `Notas: ${l.notas}`, '-----', ''].filter(Boolean).join('\n');
}
const archivoLibro = l => `${l.codigo} - ${(F.apellido(l) || 'libro')} - ${l.titulo}`.replace(/[\\/:*?"<>|]+/g, '').slice(0, 90) + '.txt';

// El texto de un libro, limpio: saltos de línea normales, sin guiones de corte de línea ni
// guiones blandos, y los caracteres que no se leen (o de control) cambiados por «?»
function limpiarTextoLibro(bruto) {
  let t = String(bruto).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').replace(/\f/g, '\n');
  t = t.replace(/\u00AD\n(?=[A-ZÁÉÍÓÚÑ])/g, '-').replace(/\u00AD\n?/g, '');             // guion blando: fuera (o «-» si sigue mayúscula)
  t = t.replace(/([a-záéíóúñü])-\n(?=[a-záéíóúñü])/g, '$1');                             // palabra cortada al final de línea
  let raros = 0;
  t = t.replace(/[\uFFFD\u0000-\u0008\u000B\u000E-\u001F\u007F]/g, () => { raros++; return '?'; });
  return { texto: t, raros };
}
async function subirTextoLibro(l, file) {
  if (file.size > 8e6) throw new Error(`«${file.name}» pasa de 8 MB: ¿seguro que es solo texto?`);
  if (!/\.(txt|md|text)$/i.test(file.name) && file.type && !file.type.startsWith('text/')) throw new Error(`«${file.name}» no es un archivo de texto (.txt).`);
  const { texto: t, raros } = limpiarTextoLibro(await file.text());
  // Solo se rechaza si los caracteres raros son muchos (más de 1 por cada 1000): entonces la
  // codificación está mal. Si son pocos, se cambian por «?» y el libro se sube igual.
  if (raros > Math.max(5, t.length / 1000)) throw new Error(`«${file.name}» no se lee bien: tiene ${raros} caracteres raros. Guárdalo como texto UTF-8 y prueba otra vez.`);
  if (t.trim().length < 200) throw new Error(`«${file.name}» está casi vacío.`);
  if ((l.indice || []).some(e => e.m) && !confirm('El índice se rehará a partir del texto nuevo y se perderán los capítulos que añadiste a mano. ¿Seguir?')) return;
  l.texto_fecha = new Date().toISOString();   // antes de guardar: la copia del dispositivo va con esta fecha
  await D.guardarTextoLibro(l.id, t);
  l.texto_kb = kb(t);
  l.indice = F.detectarIndice(t);
  await D.guardar('libros', l);
}

// ¿Tienes el libro entero (su texto) en tu Supabase? Verde, sí; rojo, falta conseguirlo
const EN_TU = REGALO ? 'en este dispositivo' : 'en tu Supabase';   // dónde se guarda el texto de los libros
const estadoTextoLibro = (l, largo = false) => l.texto_kb
  ? `<span class="lib-est si" title="Texto completo guardado ${EN_TU}">● ${largo ? `Libro completo ${EN_TU} · ${tamTexto(l.texto_kb)}` : 'Completo'}</span>`
  : `<span class="lib-est no" title="Aún no tienes su texto">○ ${largo ? 'Falta el libro: aún no tienes su texto' : 'Falta'}</span>`;
function vLibros(v) {
  const ls = F.libros();
  const conTexto = ls.filter(l => l.texto_kb);
  const falta = D.estadoSync.faltan.has('libros');
  v.innerHTML = `
    <div class="cab-vista"><a href="#/biblioteca" class="btn-ico">${ico('atras')}</a><h1>Libros</h1>
      <a class="btn peq primario" href="#/editar-libro/nuevo">${ico('mas', 'peq')} Nuevo</a></div>
    <p class="intro">Tu bibliografía, común a todo el cuaderno. Cada libro tiene un código (<b>«cita»</b>) para citarlo en los comentarios, por ejemplo <b>[Basado en B14, cap. 3]</b>. La cita es la <b>inicial del apellido del autor y las dos últimas cifras del año</b>: B14 = Bojkov, 2014. Si dos coinciden, se añade una letra: SA20 (Sawyer) y SO95 (Soltis). Cada libro puede guardar también su <b>texto</b> para trabajarlo con una IA.</p>
    ${falta ? `<p class="aviso-sql">${ico('nube', 'peq')} Falta actualizar Supabase para los libros: ejecuta el SQL de la versión 12 y el de la 14 (índice). Mientras, las fichas se quedan en este dispositivo.</p>` : ''}
    ${ls.length ? `<p class="lib-resumen"><span class="lib-est si">● ${conTexto.length}</span> con el libro completo ${EN_TU} · <span class="lib-est no">○ ${ls.length - conTexto.length}</span> sin él${ls.length - conTexto.length ? ': búscalos para tenerlos enteros' : ''}</p>
    <p class="lib-cols" aria-hidden="true"><span>Cita</span><span>Libro</span></p>
    <div class="lista">${ls.map(l => {
      const n = citasDeLibro(l.codigo).length, le = leidosDe(l);
      return `<a class="fila-c" href="#/libro/${l.id}"><span class="cod-libro">${esc(l.codigo)}</span>
        <span class="fila-txt"><b>${esc(l.titulo)}</b><small>${esc([l.autor, l.anio].filter(Boolean).join(' · '))}${n ? ` · ${n} ${n === 1 ? 'cita' : 'citas'}` : ''}${(l.indice || []).length ? ` · ${le ? `✓ ${le} de ${l.indice.length} leídos` : 'sin abrir'}` : ''}</small></span>${estadoTextoLibro(l)}${ico('flecha', 'peq')}</a>`;
    }).join('')}</div>` : '<p class="nada">Aún no tienes libros. Crea el primero con «Nuevo», o restaura una copia que los traiga.</p>'}
    ${ls.length ? `<div class="fila-btn libros-acc">
      <label class="btn">${ico('subir', 'peq')} Subir textos (.txt)<input type="file" id="subir-textos" accept=".txt,.md,text/plain" multiple hidden></label>
      ${conTexto.length ? `<button class="btn" id="bajar-todos">${ico('descargar', 'peq')} Descargar todos los textos</button>` : ''}
    </div>
    <p class="nota">Para subir varios de una vez, el nombre de cada archivo tiene que empezar por el código de su libro: «C21 - Caruana.txt». Solo texto: los PDF no se guardan.</p>` : ''}
    <section class="tarjeta etiquetas" id="etiquetas">
      <h2>Cómo citar en los comentarios</h2>
      <p>${F.conFuentes('[Basado en C21, cap. 1]')} <code>[Basado en C21, cap. 1]</code> La idea sale de ese libro (escríbelo con tus palabras, no copies párrafos).</p>
      <p>${F.conFuentes('[Síntesis]')} <code>[Síntesis]</code> o <code>[Síntesis: C21, S21]</code> Reúne lo que dicen varios libros.</p>
    </section>`;
  v.querySelector('#subir-textos')?.addEventListener('change', async e => {
    const files = [...e.target.files];
    e.target.value = '';
    let bien = 0; const mal = [];
    for (const f of files) {
      const cod = (f.name.match(/^\s*([A-Za-zÀ-ÿ]+\d+)/) || [])[1];
      const l = cod && F.libroPorCodigo(cod);
      if (!l) { mal.push(`«${f.name}»: su nombre no empieza por el código de ningún libro`); continue; }
      try { aviso(`Subiendo ${l.codigo}…`); await subirTextoLibro(l, f); bien++; } catch (err) { mal.push(err.message); }
    }
    if (mal.length) alert((bien ? `${bien} ${bien === 1 ? 'texto guardado' : 'textos guardados'}.\n\n` : '') + 'No se pudo:\n· ' + mal.join('\n· '));
    else aviso(`${bien} ${bien === 1 ? 'texto guardado' : 'textos guardados'}`);
    pintar(true);
  });
  v.querySelector('#bajar-todos')?.addEventListener('click', async () => {
    try {
      aviso('Preparando los textos…');
      const partes = [];
      for (const l of conTexto) { const t = await D.leerTextoLibro(l.id); if (t) partes.push(cabeceraLibro(l) + t.trim()); }
      descargar(`MdP-libros-${hoyISO()}.txt`, partes.join('\n\n=====================================================================\n\n') + '\n', 'text/plain');
    } catch (err) { alert(err.message); }
  });
}

function vLibro(v, id, q) {
  const l = D.obtener('libros', id);
  if (!l) return ir('#/libros');
  const det = q.get('det');
  const citado = det ? F.entradaCitada(l.indice, det) : -1;
  const usos = citasDeLibro(l.codigo), lec = lecturaDe(l.id);
  v.innerHTML = `
    <div class="cab-vista"><a href="#/libros" class="btn-ico">${ico('atras')}</a><h1>${esc(l.codigo)}</h1>
      <a class="btn peq" href="#/editar-libro/${l.id}">Editar</a></div>
    <article class="tarjeta libro-ficha">
      <h2>${esc(l.titulo)}</h2>
      ${l.autor ? `<p class="libro-autor">${esc(l.autor)}</p>` : ''}
      <p>${estadoTextoLibro(l, true)}</p>
      <p class="libro-datos">${esc([l.editorial, l.anio].filter(Boolean).join(', '))}${l.isbn ? `${l.editorial || l.anio ? ' · ' : ''}ISBN ${esc(l.isbn)}` : ''}</p>
      <p class="nota">Para citarlo: <code>[Basado en ${esc(l.codigo)}, cap. 3]</code></p>
      ${det ? `<p class="cita-act">Citado en tu comentario: <b>${esc(det)}</b></p>` : ''}
    </article>
    ${l.texto_kb ? `<h3 class="sec">Índice ${(l.indice || []).length ? tickAuto(leidosDe(l), l.indice.length, 'Libro leído', { grande: true }) : ''}</h3>
    <section class="tarjeta indice-libro" id="indice-libro">
      ${(l.indice || []).length ? `<p class="nota">Toca un capítulo para leerlo. El ✓ son los que marcaste como leídos.</p>
      <ol class="indice${l.indice.length > 12 ? ' largo' : ''}">${l.indice.map((e, k) => `<li class="${e.k}${k === citado ? ' citado' : ''}${lec[e.t]?.l ? ' leido' : ''}"><a href="#/capitulo/${l.id}?c=${k}"><span class="ix-t">${esc(e.t)}</span>${lec[e.t]?.n ? '<span class="ix-nota" title="Tiene notas">✎</span>' : ''}${lec[e.t]?.l ? '<span class="ix-ok" title="Leído">✓</span>' : ''}<span class="ix-ir">›</span></a></li>`).join('')}</ol>`
        : `<p class="nada peq" id="sin-indice">${navigator.onLine ? 'Buscando los capítulos en el texto…' : 'Sin conexión: el índice se creará cuando haya red.'}</p>`}
      <div class="fila-btn"><a class="btn peq" href="#/editar-indice/${l.id}">${ico('editar', 'peq')} Editar el índice</a></div>
    </section>` : ''}
    <h3 class="sec">Notas</h3>
    <section class="tarjeta">
      <textarea id="l-notas" class="notas-libro" rows="3" placeholder="Lo que te parezca interesante del libro o de algún capítulo…">${esc(l.notas || '')}</textarea>
      <p class="nota" id="l-notas-ok" hidden>Guardado</p>
    </section>
    ${l.texto_kb && (l.indice || []).length ? `<h3 class="sec">Buscar en el libro</h3>
    <section class="tarjeta buscar-libro">
      <form class="fila-btn" id="b-form"><input id="b-q" type="search" placeholder="Una palabra o una jugada: Berlin, Nf3, Cf3…" autocomplete="off" enterkeyhint="search"><button class="btn peq primario">Buscar</button></form>
      <div id="b-res"></div>
    </section>` : ''}
    <h3 class="sec">Texto del libro</h3>
    <section class="tarjeta" id="texto-libro">
      ${l.texto_kb ? `<p>Guardado ${EN_TU} · ${tamTexto(l.texto_kb)}${l.texto_fecha ? ' · ' + new Date(l.texto_fecha).toLocaleDateString('es-ES') : ''}</p>
      <div class="fila-btn">
        <button class="btn primario peq" id="t-bajar">${ico('descargar', 'peq')} Descargar .txt</button>
        <button class="btn peq" id="t-copiar">Copiar texto</button>
      </div>
      <p class="nota">Para trabajar tu apertura con una IA: pásale este texto y tu copia de seguridad (Ajustes).</p>
      <div class="fila-btn">
        <label class="btn peq">${ico('subir', 'peq')} Sustituir<input type="file" id="t-subir" accept=".txt,.md,text/plain" hidden></label>
        <button class="btn peq peligro" id="t-quitar">Quitar el texto</button>
      </div>`
      : `<p>Sin texto. Sube un archivo .txt con el contenido del libro (no un PDF). ${REGALO ? 'Se guarda en este dispositivo y va en tus copias.' : 'Se guarda solo en tu Supabase, en privado.'}</p>
      <div class="fila-btn"><label class="btn primario peq">${ico('subir', 'peq')} Subir texto (.txt)<input type="file" id="t-subir" accept=".txt,.md,text/plain" hidden></label></div>`}
    </section>
    <h3 class="sec">Dónde lo citas</h3>
    ${usos.length ? `<div class="lista">${usos.map(({ a, l: ln, c, n }) => c
      ? `<a class="fila-c" href="#/concepto/${c.id}"><span class="fila-txt"><b>${esc(c.titulo)}</b><small>Ficha${n ? ` · ${n} ${n === 1 ? 'ejemplo' : 'ejemplos'}` : ''}</small></span>${ico('flecha', 'peq')}</a>`
      : ln
      ? `<a class="fila-c" href="#/linea/${a.id}?l=${ln.id}"><span class="fila-txt"><b>${esc(ln.nombre || tipoLinea(a, ln) || 'Línea')}</b><small>${esc(a.nombre)} · ${esc(tipoLinea(a, ln) || '')}</small></span>${ico('flecha', 'peq')}</a>`
      : `<a class="fila-c" href="#/apertura/${a.id}"><span class="fila-txt"><b>${esc(a.nombre)}</b><small>Guía de la apertura</small></span>${ico('flecha', 'peq')}</a>`).join('')}</div>`
      : '<p class="nada">Aún no lo citas en ningún comentario.</p>'}
    ${l.capitulos ? `<details class="tarjeta cap-consultados"><summary>Capítulos consultados</summary><div class="md">${md(l.capitulos)}</div></details>` : ''}`;
  { const c = v.querySelector('.indice.largo li.citado'); if (c) c.parentElement.scrollTop = c.offsetTop - c.parentElement.offsetTop - 40; }
  // El texto se baja al abrir la ficha: así «Copiar» funciona al primer toque (el móvil
  // solo deja copiar justo al tocar, no después de esperar a la red)
  let texto = null;
  if (l.texto_kb) D.leerTextoLibro(l.id).then(async t => {
    texto = t;
    if (t && !l.indice) {   // libros subidos antes del índice: se crea ahora
      l.indice = F.detectarIndice(t);
      await D.guardar('libros', l);
      if (location.hash.startsWith('#/libro/' + l.id)) pintar(true);
    }
  }).catch(() => {});
  const conTexto = async () => {
    const t = texto ?? await D.leerTextoLibro(l.id);
    if (!t) throw new Error(`No se encuentra el texto ${EN_TU}. Súbelo otra vez.`);
    texto = t;
    return cabeceraLibro(l) + t;
  };
  v.querySelector('#t-bajar')?.addEventListener('click', async () => {
    try { descargar(archivoLibro(l), await conTexto(), 'text/plain'); } catch (err) { alert(err.message); }
  });
  // Notas del libro: se guardan solas al dejar de escribir
  const notas = v.querySelector('#l-notas');
  let tNotas = null;
  const guardarNotas = async () => {
    const n = notas.value.trim() || null;
    if ((l.notas || null) === n) return;
    l.notas = n; await D.guardar('libros', l);
    const ok = v.querySelector('#l-notas-ok'); if (ok) { ok.hidden = false; setTimeout(() => { ok.hidden = true; }, 1500); }
  };
  notas.addEventListener('input', () => { clearTimeout(tNotas); tNotas = setTimeout(guardarNotas, 900); });
  notas.addEventListener('blur', guardarNotas);
  // Buscar en el libro: dónde aparece una palabra o una jugada, con su capítulo
  v.querySelector('#b-form')?.addEventListener('submit', async e => {
    e.preventDefault();
    const q = v.querySelector('#b-q').value.trim(), res = v.querySelector('#b-res');
    if (q.length < 2) { res.innerHTML = '<p class="nada peq">Escribe al menos 2 letras.</p>'; return; }
    res.innerHTML = '<p class="nota">Buscando…</p>';
    let t;
    try { t = texto ?? (texto = await D.leerTextoLibro(l.id)); } catch (err) { res.innerHTML = `<p class="nada peq">${esc(err.message)}</p>`; return; }
    if (!t) { res.innerHTML = '<p class="nada peq">No se encuentra el texto. Súbelo otra vez.</p>'; return; }
    const hall = F.buscarEnLibro(t, l.indice, q);
    res.innerHTML = !hall.length ? `<p class="nada peq">«${esc(q)}» no aparece en el libro.</p>`
      : `<p class="nota">${hall.length >= 200 ? 'Más de 200 resultados: estos son los primeros.' : `${hall.length} ${hall.length === 1 ? 'resultado' : 'resultados'}`}</p>
        <div class="lista">${hall.slice(0, 200).map(h => `<a class="fila-c b-hall" href="#/capitulo/${l.id}?c=${h.k}&q=${encodeURIComponent(q)}&n=${h.n}"><span class="fila-txt"><b>${esc(l.indice[h.k]?.t || '')}</b><small>…${esc(h.antes)}<mark>${esc(h.txt)}</mark>${esc(h.despues)}…</small></span>${ico('flecha', 'peq')}</a>`).join('')}</div>`;
  });
  v.querySelector('#t-copiar')?.addEventListener('click', async () => {
    try {
      const t = texto ? cabeceraLibro(l) + texto : await conTexto();
      await navigator.clipboard.writeText(t);
      aviso(`Texto copiado (${tamTexto(kb(t))}). Pégalo en la IA.`);
    } catch (err) { aviso(texto ? 'El móvil no ha dejado copiar. Prueba «Descargar .txt».' : err.message); }
  });
  v.querySelector('#t-subir')?.addEventListener('change', async e => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    try { aviso('Subiendo el texto…'); await subirTextoLibro(l, f); aviso('Texto guardado'); } catch (err) { alert(err.message); }
    pintar(true);
  });
  v.querySelector('#t-quitar')?.addEventListener('click', async () => {
    if (!confirm('¿Quitar el texto de este libro? La ficha se queda.')) return;
    try { await D.quitarTextoLibro(l.id); l.texto_kb = null; l.texto_fecha = null; await D.guardar('libros', l); aviso('Texto quitado'); } catch (err) { alert(err.message); }
    pintar(true);
  });
}

function vEditarLibro(v, id, q) {
  editando = true;
  const nuevo = id === 'nuevo';
  const l = nuevo ? { codigo: q.get('codigo') || '', autor: '', titulo: '', editorial: '', anio: null, isbn: '', capitulos: '', notas: '' } : D.obtener('libros', id);
  if (!l) return ir('#/libros');
  v.innerHTML = `
    <div class="cab-vista"><a href="${nuevo ? '#/libros' : '#/libro/' + l.id}" class="btn-ico">${ico('atras')}</a><h1>${nuevo ? 'Nuevo libro' : 'Editar libro'}</h1></div>
    <form id="f-libro" class="form">
      <label>Código <small>el que escribes en los comentarios: [Basado en C21, cap. 1]</small>
        <input name="codigo" required maxlength="12" autocapitalize="characters" placeholder="C21" value="${esc(l.codigo)}"></label>
      <label>Título<input name="titulo" required placeholder="Caruana's Ruy Lopez" value="${esc(l.titulo)}"></label>
      <label>Autor<input name="autor" placeholder="Fabiano Caruana" value="${esc(l.autor || '')}"></label>
      <div class="dos">
        <label>Editorial<input name="editorial" value="${esc(l.editorial || '')}"></label>
        <label>Año<input name="anio" type="number" min="1400" max="2100" inputmode="numeric" value="${l.anio ?? ''}"></label>
      </div>
      <label>ISBN<input name="isbn" value="${esc(l.isbn || '')}"></label>
      <label>Capítulos consultados <small>uno por línea</small><textarea name="capitulos" rows="5">${esc(l.capitulos || '')}</textarea></label>
      <label>Notas<textarea name="notas" rows="3">${esc(l.notas || '')}</textarea></label>
      ${nuevo ? `<label>Texto del libro <small>opcional, un archivo .txt</small><input type="file" name="texto" accept=".txt,.md,text/plain"></label>` : ''}
      <div class="botones">
        <button class="btn primario">Guardar</button>
        ${nuevo ? '' : `<button type="button" class="btn peligro" id="l-borrar">${ico('borrar', 'peq')}</button>`}
      </div>
    </form>`;
  const f = v.querySelector('#f-libro');
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const codigo = f.codigo.value.trim().replace(/\s+/g, '');
    const otro = F.libroPorCodigo(codigo);
    if (otro && otro.id !== l.id) return alert(`El código ${codigo} ya es de «${otro.titulo}». Elige otro.`);
    const anio = parseInt(f.anio.value, 10);
    Object.assign(l, { codigo, titulo: f.titulo.value.trim(), autor: f.autor.value.trim() || null, editorial: f.editorial.value.trim() || null,
      anio: Number.isFinite(anio) ? anio : null, isbn: f.isbn.value.trim() || null, capitulos: f.capitulos.value.trim() || null, notas: f.notas.value.trim() || null });
    const fila = await D.guardar('libros', l);
    editando = false;
    const archivo = nuevo && f.texto.files[0];
    if (archivo) { try { aviso('Subiendo el texto…'); await subirTextoLibro(fila, archivo); } catch (err) { alert('La ficha se ha guardado, pero el texto no: ' + err.message); } }
    aviso('Libro guardado');
    ir('#/libro/' + fila.id);
  });
  v.querySelector('#l-borrar')?.addEventListener('click', async () => {
    const n = citasDeLibro(l.codigo).length;
    if (!confirm(`¿Borrar «${l.titulo}»?${n ? ` Lo citas ${n} ${n === 1 ? 'vez' : 'veces'}: esas pastillas quedarán sin ficha.` : ''}${l.texto_kb ? ' Su texto también se borra.' : ''}`)) return;
    if (l.texto_kb) { try { await D.quitarTextoLibro(l.id); } catch (err) { /* sin conexión: el texto se queda en Supabase */ } }
    editando = false;
    await D.borrar('libros', l.id);
    aviso('Libro borrado');
    ir('#/libros');
  });
  protegerSalida(v);
}

// Un capítulo del libro: leerlo, copiarlo o descargarlo (para trabajarlo con una IA)
// Lectura de los libros (en tus ajustes: viaja entre dispositivos sin tocar Supabase):
// por libro y por título de capítulo, { l: fecha en que lo marcaste leído, n: tus notas }
const lecturaDe = id => ajustes().lecturas?.[id] || {};
const leidosDe = l => { const lec = lecturaDe(l.id); return (l.indice || []).filter(e => lec[e.t]?.l).length; };
async function guardarLectura(id, titulo, cambios) {
  const todas = { ...(ajustes().lecturas || {}) }, lib = { ...(todas[id] || {}) };
  const x = { ...(lib[titulo] || {}), ...cambios };
  for (const k of Object.keys(x)) if (x[k] == null || x[k] === '') delete x[k];
  if (Object.keys(x).length) lib[titulo] = x; else delete lib[titulo];
  if (Object.keys(lib).length) todas[id] = lib; else delete todas[id];
  await guardarAjustes({ lecturas: todas });
}
// Al salir de un capítulo sin ✓: «¿Lo marcas como leído? Sí · No, solo miraba» (abajo, sin tapar)
let capituloAbierto = null;
function preguntarLectura() {
  const vieja = document.querySelector('.barra-leido');
  if (vieja && vieja.dataset.en !== location.hash) vieja.remove();
  const c = capituloAbierto; capituloAbierto = null;
  if (!c || location.hash.startsWith(`#/capitulo/${c.id}?c=${c.k}`)) return;
  const l = D.obtener('libros', c.id);
  if (!l || lecturaDe(l.id)[c.t]?.l) return;
  const b = document.createElement('div');
  b.className = 'barra-leido'; b.setAttribute('role', 'dialog'); b.dataset.en = location.hash;
  b.innerHTML = `<p>¿Marcas <b>${esc(c.t.length > 60 ? c.t.slice(0, 58) + '…' : c.t)}</b> como leído?</p>
    <div class="fila-btn"><button class="btn primario peq" data-si>✓ Sí</button><button class="btn peq" data-no>No, solo miraba</button></div>`;
  document.body.append(b);
  b.addEventListener('click', async e => {
    if (e.target.closest('[data-si]')) {
      await guardarLectura(l.id, c.t, { l: R.hoyISO() });
      aviso('Capítulo marcado como leído ✓');
      if (location.hash.startsWith('#/libro/' + l.id) || location.hash.startsWith('#/libros')) pintar(true);
    }
    if (e.target.closest('[data-si], [data-no]')) b.remove();
  });
}
// El texto de un capítulo, para leer cómodo: párrafos (las líneas cortadas se unen), las jugadas
// y los diagramas en su línea, y lo buscado, resaltado
function htmlCapitulo(cap, q) {
  const lineas = cap.split('\n'), vacias = lineas.filter(x => !x.trim()).length;
  // Si el texto casi no tiene líneas en blanco, cada línea es un párrafo; si las tiene, separan párrafos
  const porLinea = vacias < lineas.length / 25;
  let bloques = [], act = [];
  const cerrar = () => { if (act.length) bloques.push(act.join(' ')); act = []; };
  for (const x of lineas) { const t = x.trim(); if (!t) cerrar(); else if (porLinea) { act.push(t); cerrar(); } else act.push(t); }
  cerrar();
  // Un párrafo cortado (por un salto de página del libro) se une al anterior: el anterior no
  // termina en punto y este empieza en minúscula o con una jugada
  const unidos = [];
  for (const b of bloques) {
    const prev = unidos.at(-1);
    if (prev && !/[.!?:;)»”"]$/.test(prev) && /^[a-z0-9(…]/.test(b)) unidos[unidos.length - 1] = prev + ' ' + b;
    else unidos.push(b);
  }
  let n = 0;
  const marcar = txt => {
    if (!q) return esc(txt);
    let out = '', i = 0;
    for (const x of F.buscarEnTexto(txt, q)) { out += esc(txt.slice(i, x.i)) + `<mark data-n="${n++}">${esc(txt.slice(x.i, x.i + x.len))}</mark>`; i = x.i + x.len; }
    return out + esc(txt.slice(i));
  };
  // Un párrafo que es casi solo jugadas (una partida o una variante larga) va en su caja
  const esJugadas = t => { const w = t.split(/\s+/); return w.length >= 4 && w.filter(x => /^(\d+\.*|[KQRBNCADTR]?[a-h]?[1-8]?x?[a-h][1-8](=?[QRBN])?[+#!?]*|0-0(-0)?[+#!?]*|O-O(-O)?[+#!?]*|\(D\)|[!?]+)$/.test(x)).length / w.length > .7; };
  return unidos.map(b => { const t = b.replace(/(\p{L})- (\p{Ll})/gu, '$1$2'); return `<p${esJugadas(t) ? ' class="lj"' : ''}>${marcar(t)}</p>`; }).join('');
}
function vCapitulo(v, id, q) {
  const l = D.obtener('libros', id);
  if (!l || !(l.indice || []).length) return ir('#/libros');
  const k = Math.max(0, Math.min(+q.get('c') || 0, l.indice.length - 1)), e = l.indice[k];
  const busca = q.get('q') || '', nBusca = +q.get('n') || 0;
  const pintarCap = () => {
    const lec = lecturaDe(l.id)[e.t] || {};
    v.querySelector('#c-estado').innerHTML = lec.l
      ? `<span class="cap-leido">✓ Leído el ${esc(fechaCorta(lec.l))}</span><button type="button" class="btn-txt peq" id="c-quitar">Quitar el ✓</button>`
      : '<span class="nota">Al salir te preguntará si lo marcas como leído.</span>';
    v.querySelector('#c-quitar')?.addEventListener('click', async () => {
      if (!confirm(`¿Quitar el ✓ de «${e.t}»? Volverá a salir como no leído.`)) return;
      await guardarLectura(l.id, e.t, { l: null });
      aviso('✓ quitado'); pintarCap();
    });
  };
  v.innerHTML = `
    <div class="cab-vista"><a href="#/libro/${l.id}" class="btn-ico">${ico('atras')}</a><h1>${esc(l.codigo)}</h1></div>
    <article class="tarjeta capitulo">
      <p class="nota">${esc(l.titulo)}</p><h2>${esc(e.t)}</h2>
      <p class="cap-estado" id="c-estado"></p>
      ${busca ? `<p class="nota cap-busca">Buscando «<mark>${esc(busca)}</mark>» · <a href="#/capitulo/${l.id}?c=${k}">quitar</a></p>` : ''}
      <div class="texto-libro" id="c-texto"><p class="nota">${navigator.onLine ? 'Cargando…' : 'Cargando…'}</p></div>
      <h3 class="cap-notas-t">Mis notas de este capítulo</h3>
      <textarea id="c-notas" class="notas-libro" rows="3" placeholder="Lo que quieras apuntar de este capítulo (breve)…">${esc(lecturaDe(l.id)[e.t]?.n || '')}</textarea>
      <p class="nota" id="c-notas-ok" hidden>Guardado</p>
      <div class="fila-btn">
        <button class="btn peq" id="c-copiar">Copiar el capítulo</button>
        <button class="btn peq" id="c-bajar">${ico('descargar', 'peq')} Descargar .txt</button>
      </div>
      <div class="fila-btn nav-cap">
        ${k > 0 ? `<a class="btn peq" href="#/capitulo/${l.id}?c=${k - 1}">◀ ${esc(l.indice[k - 1].t.slice(0, 40))}</a>` : ''}<span class="hueco"></span>
        ${k < l.indice.length - 1 ? `<a class="btn peq" href="#/capitulo/${l.id}?c=${k + 1}">${esc(l.indice[k + 1].t.slice(0, 40))} ▶</a>` : ''}
      </div>
    </article>`;
  pintarCap();
  capituloAbierto = { id: l.id, k, t: e.t };
  // Notas del capítulo: se guardan solas
  const notas = v.querySelector('#c-notas');
  let tN = null;
  const guardarN = async () => {
    const n = notas.value.trim();
    if ((lecturaDe(l.id)[e.t]?.n || '') === n) return;
    await guardarLectura(l.id, e.t, { n: n || null });
    const ok = v.querySelector('#c-notas-ok'); if (ok) { ok.hidden = false; setTimeout(() => { ok.hidden = true; }, 1500); }
  };
  notas.addEventListener('input', () => { clearTimeout(tN); tN = setTimeout(guardarN, 900); });
  notas.addEventListener('blur', guardarN);
  let cap = '';
  const conCabecera = () => cabeceraLibro(l).replace(/-----\n$/, `Capítulo: ${e.t}\n-----\n`) + cap;
  D.leerTextoLibro(l.id).then(t => {
    cap = t ? F.textoCapitulo(t, l.indice, k) : '';
    const caja = v.querySelector('#c-texto'); if (!caja) return;
    caja.innerHTML = cap ? htmlCapitulo(cap, busca) : '<p class="nada peq">No se encuentra el texto. Súbelo otra vez en la ficha del libro.</p>';
    if (busca) {
      const m = caja.querySelector(`mark[data-n="${nBusca}"]`) || caja.querySelector('mark');
      if (m) { m.classList.add('actual'); requestAnimationFrame(() => m.scrollIntoView({ block: 'center' })); }
    }
  }).catch(err => { const caja = v.querySelector('#c-texto'); if (caja) caja.innerHTML = `<p class="nada peq">${esc(err.message)}</p>`; });
  v.querySelector('#c-copiar').addEventListener('click', async () => {
    if (!cap) return aviso('Aún se está cargando el texto.');
    try { await navigator.clipboard.writeText(conCabecera()); aviso(`Capítulo copiado (${tamTexto(kb(cap))}). Pégalo en la IA.`); }
    catch (err) { aviso('El móvil no ha dejado copiar. Prueba «Descargar .txt».'); }
  });
  v.querySelector('#c-bajar').addEventListener('click', () => {
    if (!cap) return aviso('Aún se está cargando el texto.');
    descargar(archivoLibro(l).replace(/\.txt$/, ` - ${e.t}`.replace(/[\\/:*?"<>|]+/g, '').slice(0, 60) + '.txt'), conCabecera(), 'text/plain');
  });
}

// Corregir el índice: cambiar títulos, quitar entradas, añadir capítulos buscando en el texto
function vEditarIndice(v, id) {
  const l = D.obtener('libros', id);
  if (!l) return ir('#/libros');
  editando = true;
  let ix = (l.indice || []).map(e => ({ ...e })), texto = null;
  const pintarLista = () => {
    v.querySelector('#ix-lista').innerHTML = ix.length ? ix.map((e, k) => `<div class="ix-fila ${e.k}"><input data-k="${k}" value="${esc(e.t)}"><button type="button" class="btn-ico peq" data-quitar="${k}" aria-label="Quitar">✕</button></div>`).join('')
      : '<p class="nada peq">El índice está vacío. Añade capítulos buscando su título en el texto.</p>';
  };
  v.innerHTML = `
    <div class="cab-vista"><a href="#/libro/${l.id}" class="btn-ico">${ico('atras')}</a><h1>Índice · ${esc(l.codigo)}</h1></div>
    <p class="intro">Cambia los títulos, quita lo que no sea un capítulo y añade los que falten. Cada capítulo llega hasta donde empieza el siguiente.</p>
    <div id="ix-lista" class="ix-lista"></div>
    <section class="tarjeta">
      <h3>Añadir un capítulo</h3>
      <p class="nota">Escribe el principio de su título tal como aparece en el libro.</p>
      <div class="fila-btn"><input id="ix-buscar" placeholder="Por ejemplo: Berlin Defence"><button type="button" class="btn peq" id="ix-ir">Buscar</button></div>
      <div id="ix-res" class="lista"></div>
    </section>
    <div class="botones">
      <button class="btn primario" id="ix-guardar">Guardar el índice</button>
      <button type="button" class="btn" id="ix-detectar">Volver a detectarlo</button>
    </div>`;
  pintarLista();
  const conTexto = async () => texto ?? (texto = await D.leerTextoLibro(l.id));
  v.querySelector('#ix-lista').addEventListener('input', e => { const k = e.target.dataset.k; if (k !== undefined) ix[+k].t = e.target.value; });
  v.querySelector('#ix-lista').addEventListener('click', e => { const k = e.target.closest('[data-quitar]')?.dataset.quitar; if (k !== undefined) { ix.splice(+k, 1); pintarLista(); } });
  v.querySelector('#ix-ir').addEventListener('click', async () => {
    const qtxt = v.querySelector('#ix-buscar').value.trim().toLowerCase();
    if (qtxt.length < 3) return aviso('Escribe al menos 3 letras.');
    try {
      const t = await conTexto(); if (!t) return aviso('Este libro no tiene texto.');
      const res = []; let desde = 0;
      while (res.length < 12) {
        const p = t.toLowerCase().indexOf(qtxt, desde); if (p < 0) break;
        const ini = t.lastIndexOf('\n', p) + 1, fin = t.indexOf('\n', p);
        res.push({ i: ini, linea: t.slice(ini, fin < 0 ? undefined : fin).trim().slice(0, 120) });
        desde = (fin < 0 ? t.length : fin) + 1;
      }
      v.querySelector('#ix-res').innerHTML = res.length ? res.map(r => `<button type="button" class="fila-c" data-i="${r.i}" data-t="${esc(r.linea)}"><span class="fila-txt"><b>${esc(r.linea)}</b><small>posición ${Math.round(r.i / t.length * 100)} % del libro · añadir aquí</small></span></button>`).join('') : '<p class="nada peq">No aparece en el texto.</p>';
    } catch (err) { alert(err.message); }
  });
  v.querySelector('#ix-res').addEventListener('click', e => {
    const b = e.target.closest('[data-i]'); if (!b) return;
    ix.push({ t: b.dataset.t, n: '', k: 'cap', i: +b.dataset.i, m: 1 });
    ix.sort((a, b2) => a.i - b2.i); pintarLista(); aviso('Añadido. Recuerda guardar.');
  });
  v.querySelector('#ix-detectar').addEventListener('click', async () => {
    if (!confirm('¿Rehacer el índice desde el texto? Se perderán los cambios sin guardar.')) return;
    try { const t = await conTexto(); ix = F.detectarIndice(t || ''); pintarLista(); aviso(ix.length ? `${ix.length} entradas detectadas` : 'No se han encontrado capítulos: añádelos a mano.'); } catch (err) { alert(err.message); }
  });
  v.querySelector('#ix-guardar').addEventListener('click', async () => {
    l.indice = ix.filter(e => e.t.trim()).sort((a, b) => a.i - b.i);
    await D.guardar('libros', l);
    editando = false;
    aviso('Índice guardado');
    ir('#/libro/' + l.id);
  });
  protegerSalida(v);
}

// Al tocar una pastilla de fuente en cualquier comentario: la ficha del libro, sin salir de donde estás
function abrirFuente(ds) {
  let cuerpo = '', boton = '';
  if (ds.fuente === 'libro') {
    const l = F.libroPorCodigo(ds.codigo);
    if (l) {
      cuerpo = `<div class="t-cab"><b>${esc(l.titulo)}</b><span class="cod-libro">${esc(l.codigo)}</span></div>
        <p class="t-def">${esc(F.refLibro({ ...l, titulo: null }))}</p>
        ${ds.detalle ? `<p class="cita-act">Citado: <b>${esc(ds.detalle)}</b></p>` : ''}
        ${l.capitulos ? `<div class="md libro-caps">${md(l.capitulos)}</div>` : ''}`;
      const kc = F.entradaCitada(l.indice, ds.detalle);
      boton = (kc >= 0 ? `<a class="btn" href="#/capitulo/${l.id}?c=${kc}">Leer el capítulo</a>` : '') +
        `<a class="btn primario" href="#/libro/${l.id}${ds.detalle ? '?det=' + encodeURIComponent(ds.detalle) : ''}">Abrir la ficha</a>`;
    } else {
      cuerpo = `<div class="t-cab"><b>${esc(ds.codigo)}</b></div><p class="t-def">Este código no está en tus libros. Añádelo para que la cita tenga su ficha.</p>`;
      boton = `<a class="btn primario" href="#/editar-libro/nuevo?codigo=${encodeURIComponent(ds.codigo)}">Añadir el libro</a>`;
    }
  } else if (ds.fuente === 'sintesis') {
    const cods = (ds.codigos || '').split(',').filter(Boolean);
    const ls = cods.length ? cods.map(c => F.libroPorCodigo(c) || { codigo: c, titulo: '(sin ficha)' }) : F.libros();
    cuerpo = `<div class="t-cab"><b>Síntesis</b></div>
      <p class="t-def">Idea que reúne lo que dicen varios libros de tu bibliografía${cods.length ? '' : '; no se atribuye a uno solo'}.</p>
      ${ls.length ? `<ul class="libro-lista">${ls.map(l => `<li>${l.id ? `<a href="#/libro/${l.id}">` : ''}<span class="cod-libro">${esc(l.codigo)}</span> ${esc(l.titulo)}${l.id ? '</a>' : ''}</li>`).join('')}</ul>` : ''}`;
    boton = `<a class="btn primario" href="#/libros">Ver la bibliografía</a>`;
  } else {
    cuerpo = `<div class="t-cab"><b>Revisada con Stockfish</b></div>
      <p class="t-def">La preparaste o la recreaste tú y la comprobaste con Stockfish en Lichess. No sale de un libro.</p>`;
  }
  const d = document.createElement('div');
  d.className = 'modal hoja-abajo';
  d.innerHTML = `<div class="modal-caja termino fuente-caja">${cuerpo}<div class="botones"><button class="btn" data-cerrar>Cerrar</button>${boton}</div></div>`;
  d.addEventListener('click', ev => {
    if (ev.target === d || ev.target.closest('[data-cerrar]') || ev.target.closest('a')) d.remove();
  });
  document.body.appendChild(d);
}
document.addEventListener('click', e => {
  const b = e.target.closest('.fuente[data-fuente]');
  if (!b || b.closest('.fuente-caja')) return;
  e.preventDefault(); e.stopPropagation();
  abrirFuente(b.dataset);
}, true);

// ---------------------------------------------------------------------
//  IMPRIMIR / PDF
// ---------------------------------------------------------------------
function vImprimir(v, _id, q) {
  const ficha = q.get('ficha');
  const sel = q.get('bloque') || (ficha ? '' : 'todos');
  const conEj = q.get('ej') !== '0';
  let lista;
  if (ficha) lista = [D.obtener('conceptos', ficha)].filter(Boolean);
  else if (sel === 'todos') lista = bloquesActivos().flatMap(b => conceptosDeBloque(b.id));
  else if (sel === 'bandeja') lista = conceptos().filter(c => !c.bloque_id);
  else lista = conceptosDeBloque(sel);
  const ordenBloque = id => { const b = bloqueRaiz(id); return b ? b.orden : 999; };
  lista.sort((a, b) => ordenBloque(a.bloque_id) - ordenBloque(b.bloque_id) || ordenar(a, b));
  const titulo = ficha ? (lista[0]?.titulo || '') : sel === 'todos' ? 'Todos mis bloques' : sel === 'bandeja' ? 'Bandeja' : (D.obtener('bloques', sel)?.nombre || '');
  const fichaHtml = c => {
    const b = bloqueRaiz(c.bloque_id);
    const t = c.bloque_id && D.obtener('bloques', c.bloque_id)?.padre_id ? D.obtener('bloques', c.bloque_id) : null;
    const ejs = conEj ? ejemplosDe(c.id) : [];
    return `<article class="p-ficha" style="--c:${b ? col(b.color) : '#888'}">
      <div class="p-cab"><span>${b ? esc(b.nombre) + (t ? ' · ' + esc(t.nombre) : '') : 'Bandeja'}</span></div>
      <h2>${esc(c.titulo)}</h2>
      ${c.principio ? `<blockquote>${esc(c.principio)}</blockquote>` : ''}
      ${c.explicacion ? `<div class="md">${md(c.explicacion)}</div>` : ''}
      ${ejs.map((e, i) => {
        let ej; try { ej = dePgn(e.pgn || `[FEN "${e.fen_inicial}"]`); } catch (err) { return ''; }
        return `<div class="p-ej">${diagrama(ej, { orientacion: e.orientacion, ply: plyDeVista(e, ej) })}
          <div class="p-ej-txt"><b>${esc(e.titulo || 'Ejemplo ' + (i + 1))}</b>
          ${ej.comentario0 ? `<p>${F.conFuentes(ej.comentario0)}</p>` : ''}
          ${ej.jugadas.length ? `<p class="p-jug">${textoJugadas(ej)}</p>` : `<p class="p-turno">Juegan ${ej.fen0.split(' ')[1] === 'b' ? 'negras' : 'blancas'}</p>`}</div></div>`;
      }).join('')}
    </article>`;
  };
  v.innerHTML = `
    <div class="no-imp">
      <div class="cab-vista"><a href="${ficha ? '#/concepto/' + ficha : '#/conceptos'}" class="btn-ico">${ico('atras')}</a><h1>Imprimir</h1></div>
      ${ficha ? '' : `<div class="form"><label>Qué imprimir
        <select id="p-sel"><option value="todos" ${sel === 'todos' ? 'selected' : ''}>Todos los bloques activos</option>
        ${bloquesActivos().map(b => `<option value="${b.id}" ${sel === b.id ? 'selected' : ''}>${esc(b.nombre)}</option>`).join('')}
        <option value="bandeja" ${sel === 'bandeja' ? 'selected' : ''}>Bandeja</option></select></label></div>`}
      <label class="check"><input type="checkbox" id="p-ej" ${conEj ? 'checked' : ''}><span>Incluir los ejemplos con su diagrama</span></label>
      <p class="nota">${lista.length} ${lista.length === 1 ? 'ficha' : 'fichas'}. En la ventana de impresión elige «Guardar como PDF» si lo quieres en archivo.</p>
      <button class="btn primario ancho" id="p-imp">${ico('imprimir', 'peq')} Imprimir o guardar en PDF</button>
      <h3 class="sec">Vista previa</h3>
    </div>
    <div class="hoja">
      <header class="p-portada"><span class="mono">M<i>d</i>P</span><div><b>Memorias de Peón</b><small>${esc(titulo)} · ${new Date().toLocaleDateString('es-ES')}</small></div></header>
      ${lista.map(fichaHtml).join('') || '<p class="nada">No hay fichas que imprimir.</p>'}
      <footer class="p-pie">Memorias de Peón · Casilla a casilla${REGALO ? '' : ' · by Manuel Esteve'}</footer>
    </div>`;
  const recargar = () => {
    const p = new URLSearchParams();
    if (ficha) p.set('ficha', ficha); else p.set('bloque', v.querySelector('#p-sel').value);
    if (!v.querySelector('#p-ej').checked) p.set('ej', '0');
    history.replaceState(null, '', '#/imprimir?' + p.toString());
    pintar(true);
  };
  v.querySelector('#p-sel')?.addEventListener('change', recargar);
  v.querySelector('#p-ej').addEventListener('change', recargar);
  v.querySelector('#p-imp').addEventListener('click', () => window.print());
}

// ---------------------------------------------------------------------
//  BIBLIOTECA: las fichas de serie aparecen al activar su tema
// ---------------------------------------------------------------------
const idsHechos = new Map();
async function idDeterminista(texto) {
  // Mismo id en todos tus dispositivos, para que nunca se dupliquen. Se recuerda: es siempre el mismo.
  if (idsHechos.has(texto)) return idsHechos.get(texto);
  const id = await calcularId(texto);
  idsHechos.set(texto, id);
  return id;
}
async function calcularId(texto) {
  const h = new Uint8Array(await crypto.subtle.digest('SHA-1', new TextEncoder().encode(texto)));
  h[6] = (h[6] & 0x0f) | 0x50; h[8] = (h[8] & 0x3f) | 0x80;
  const x = [...h.slice(0, 16)].map(b => b.toString(16).padStart(2, '0')).join('');
  return `${x.slice(0, 8)}-${x.slice(8, 12)}-${x.slice(12, 16)}-${x.slice(16, 20)}-${x.slice(20, 32)}`;
}
let sembrando = false;
// 6.16.0: todos los bloques y temas, activos de serie (los que vengan nuevos también, al instalar).
// Se hace una vez; después puedes desactivar lo que quieras y se respeta.
async function activarTodosLosBloques() {
  if (ajustes().todosBloques) return;
  for (const b of D.lista('bloques')) if (!b.borrado_en && !b.activo) { b.activo = true; await D.guardar('bloques', b); }
  await guardarAjustes({ todosBloques: true });
}
// Táctica en el orden en que se estudia, de lo más básico a lo más elaborado (una vez; luego lo cambias tú):
// primero mirar qué está sin defender, luego las armas y al final cómo se preparan
const ORDEN_TACTICA = [
  ['Piezas desprotegidas', ['Jugadas directas', 'Pieza colgada', 'Piezas desprotegidas', 'Desprotegida encubierta', 'Pieza atrapada']],
  ['Motivos tácticos', ['Ataque doble', 'Clavada', 'Enfilada', 'Ataque a la descubierta', 'Jaque doble', 'Rayos X']],
  ['Mecanismos de combinación', ['Eliminación del defensor', 'Desviación', 'Atracción', 'Sobrecarga', 'Interferencia', 'Despeje', 'Jugada intermedia', 'Molino']]];
async function ordenarTacticaUnaVez() {
  if (ajustes().ordenTactica) return;
  const raiz = bloques().find(b => norm(b.nombre) === 'tactica');
  if (raiz) {
    const temas = temasDe(raiz.id), deTema = n => temas.find(t => norm(t.nombre) === norm(n));
    let nt = 0;
    for (const [nombre] of ORDEN_TACTICA) { const t = deTema(nombre); if (t && t.orden !== nt) { t.orden = nt; await D.guardar('bloques', t); } nt++; }
    for (const t of temas) if (!ORDEN_TACTICA.some(([n]) => norm(n) === norm(t.nombre)) && (t.orden ?? 0) < nt) { t.orden = nt++; await D.guardar('bloques', t); }
    const fichas = conceptos().filter(c => bloqueRaiz(c.bloque_id)?.id === raiz.id);
    let n = 0;
    for (const [nombre, titulos] of ORDEN_TACTICA) {
      const t = deTema(nombre);
      for (const tit of titulos) {
        const c = fichas.find(x => norm(x.titulo).startsWith(norm(tit)));
        n++;
        if (!c) continue;
        const cambios = c.orden !== n || (t && c.bloque_id !== t.id);
        if (cambios) { c.orden = n; if (t) c.bloque_id = t.id; await D.guardar('conceptos', c); }
      }
    }
    // las demás fichas de Táctica, detrás, en el orden que tenían
    for (const c of fichas.filter(c => !ORDEN_TACTICA.some(([, ts]) => ts.some(tit => norm(c.titulo).startsWith(norm(tit))))).sort(ordenar)) {
      if ((c.orden ?? 0) <= n) { c.orden = ++n; await D.guardar('conceptos', c); }
    }
  }
  await guardarAjustes({ ordenTactica: true });
}
async function sembrarBiblioteca() {
  if (sembrando || !usuario || !crypto.subtle) return 0;
  sembrando = true;
  let n = 0;
  try {
    const titulos = new Set(conceptos().map(c => norm(c.titulo)));
    for (const it of BIBLIOTECA) {
      const { b, t } = ubicar(it);
      if (!b || !t || !b.activo || !t.activo) continue;
      const id = await idDeterminista(usuario.id + ':' + it.id);
      if (D.obtenerAunBorrado('conceptos', id)) continue;            // ya está (o la borraste tú)
      if (titulos.has(norm(it.titulo))) continue;                     // ya tienes tu propia ficha
      if (REGALO && D.buscarFila('conceptos', c => c.borrado_en && norm(c.titulo) === norm(it.titulo))) continue;   // la de serie que borraste no vuelve
      await D.guardar('conceptos', {
        id, titulo: it.titulo, principio: it.principio, explicacion: it.explicacion, pista: it.pista,
        practica_lichess: it.lichess, bloque_id: t.id, etiquetas: [], origen: 'mdp', orden: BIBLIOTECA.indexOf(it) + 1,
        original: { id: it.id, titulo: it.titulo, principio: it.principio, explicacion: it.explicacion },
      });
      titulos.add(norm(it.titulo));
      n++;
    }
  } catch (e) { console.error(e); }
  sembrando = false;
  return n;
}

// ---------------------------------------------------------------------
//  TÉRMINOS: glosario + biblioteca + tus fichas, todo enlazado
// ---------------------------------------------------------------------
const GENERICOS = new Set(['final', 'centro', 'tablas', 'desarrollo', 'apertura', 'medio juego', 'sacrificio', 'enroque', 'bloqueo', 'iniciativa', 'gambito']);
function terminos() {
  const mapa = new Map();
  const poner = (es, en, def, extra = {}) => {
    const k = norm(es);
    const prev = mapa.get(k) || { es, alias: [] };
    mapa.set(k, Object.assign(prev, { es, en: en || prev.en, def: def || prev.def }, extra, { alias: [...prev.alias, ...(extra.alias || [])] }));
  };
  for (const [es, en, def] of GLOSARIO) poner(es, en, def);
  for (const it of BIBLIOTECA) poner(it.titulo, it.en, it.def, { alias: it.alias || [], biblio: it.id });
  for (const g of D.lista('glosario')) poner(g.termino_es, g.termino_en, g.definicion, { propio: g.id });
  // ¿Qué término tiene ficha?
  const fichas = conceptos();
  for (const [k, t] of mapa) {
    const c = fichas.find(f => (t.biblio && f.original?.id === t.biblio)) ||
      fichas.find(f => norm(f.titulo) === k || t.alias.some(a => norm(a) === norm(f.titulo)));
    if (c) t.ficha = c.id;
  }
  // Tus fichas sin término en el glosario también se enlazan
  for (const f of fichas) {
    const k = norm(f.titulo);
    if (![...mapa.values()].some(t => t.ficha === f.id)) mapa.set(k, { es: f.titulo, alias: [], ficha: f.id, def: f.principio || '' });
  }
  return mapa;
}
function terminoDeFicha(c, mapa = terminos()) {
  return [...mapa.values()].find(t => t.ficha === c.id) || null;
}

// Convierte en enlaces las palabras con ficha o glosario dentro de un texto ya en HTML
function enlazar(html, mapa, excluir) {
  const variantes = [];
  for (const [k, t] of mapa) {
    if (k === excluir || GENERICOS.has(k) || t.es.includes('/') || t.es.length < 4) continue;
    for (const v of [t.es, ...t.alias]) if (v && v.length >= 4 && norm(v) !== excluir) variantes.push([v, k]);
  }
  if (!variantes.length) return html;
  variantes.sort((a, b) => b[0].length - a[0].length);
  const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(^|[^\\p{L}])(${variantes.map(v => escRe(esc(v[0]))).join('|')})(?![\\p{L}])`, 'giu');
  const clave = new Map(variantes.map(([v, k]) => [esc(v).toLowerCase(), k]));
  const usados = new Set();
  return html.split(/(<[^>]+>)/).map(trozo => trozo.startsWith('<') ? trozo : trozo.replace(re, (m, antes, pal) => {
    const k = clave.get(pal.toLowerCase());
    if (!k || usados.has(k)) return m;
    usados.add(k);
    return `${antes}<button class="enl" data-k="${esc(k)}">${pal}</button>`;
  })).join('');
}

// Globo con la definición, el diagrama de tu ejemplo y el enlace a la ficha
function abrirTermino(k, mapa = terminos()) {
  const t = mapa.get(k);
  if (!t) return;
  const c = t.ficha && D.obtener('conceptos', t.ficha);
  const e = c && ejemplosDe(c.id)[0];
  let dg = '';
  if (e) { try { const ejG = dePgn(e.pgn || `[FEN "${e.fen_inicial}"]`); dg = diagrama(ejG, { orientacion: e.orientacion, ply: plyDeVista(e, ejG) }); } catch (err) { dg = ''; } }
  const d = document.createElement('div');
  d.className = 'modal hoja-abajo';
  d.innerHTML = `<div class="modal-caja termino">
      <div class="t-cab"><b>${esc(t.es)}</b>${t.en ? `<span class="g-en">${esc(t.en)}</span>` : ''}</div>
      ${t.def ? `<p class="t-def">${esc(t.def)}</p>` : ''}
      ${c && c.principio && c.principio !== t.def ? `<blockquote class="t-principio">${esc(c.principio)}</blockquote>` : ''}
      ${dg ? `<div class="t-dg">${dg}<small>${esc(e.titulo || 'Tu ejemplo')}</small></div>` : (c ? '<p class="nota">Esta ficha aún no tiene ejemplo tuyo.</p>' : '')}
      <div class="botones">
        <button class="btn" data-cerrar>Cerrar</button>
        ${c ? `<a class="btn primario" href="#/concepto/${c.id}">Abrir ficha</a>`
          : t.biblio ? `<a class="btn primario" href="#/biblioteca/${t.biblio}">Ver en la biblioteca</a>`
          : `<a class="btn primario" href="#/editar/nuevo?titulo=${encodeURIComponent(t.es)}">Crear ficha</a>`}
      </div></div>`;
  d.addEventListener('click', ev => { if (ev.target === d || ev.target.closest('[data-cerrar]') || ev.target.closest('a')) d.remove(); });
  document.body.appendChild(d);
}

// ---------------------------------------------------------------------
//  AYUDA: «Primeros pasos» en Inicio y el botón «?» de cada pantalla
// ---------------------------------------------------------------------
//  Los pasos se marcan solos según lo que ya has hecho. La tarjeta desaparece
//  al completarlos (o si la ocultas; se recupera en Ajustes → Ayuda).
const PRIMEROS_PASOS = [
  { id: 'bloques', titulo: 'Elige tus bloques y temas', ir: () => '#/catalogo',
    ayuda: 'Activa solo lo que estés trabajando con tu maestro. Al activar un tema aparecen, translúcidas, las fichas de la biblioteca de ese tema.',
    hecho: () => (REGALO ? !!ajustes().catalogoVisto : D.lista('bloques').some(t => t.padre_id && t.activo && D.obtener('bloques', t.padre_id)?.activo)) },
  { id: 'ficha', titulo: 'Trabaja tu primera ficha', ir: () => (porTrabajar().length ? '#pt' : '#/editar/nuevo'),
    ayuda: () => (porTrabajar().length
      ? `Tienes ${porTrabajar().length} fichas de la biblioteca en tus temas activos, abajo en «Por trabajar». Abre una, léela y adáptala con Editar a lo que te dijo tu maestro. Si te enseñó algo que no está, crea una ficha nueva.`
      : 'Un concepto de tus clases, con tus palabras. Si su nombre ya está en tu cuaderno o en la biblioteca, la app te lo dirá.'),
    hecho: () => conceptos().some(c => (!c.de_serie && (c.origen !== 'mdp' || adaptada(c))) || trabajada(c)) },
  { id: 'ejemplo', titulo: 'Un ejemplo en el tablero',
    ir: () => {   // a tu ficha más reciente (o a una de tus bloques activos)
      const c = [...conceptos().filter(conceptoElegible)].sort((x, y) => String(y.editado_en).localeCompare(String(x.editado_en)))[0] || porTrabajar()[0];
      return c ? `#/ejemplo/nuevo?concepto=${c.id}` : '#/conceptos';
    },
    ayuda: () => `Dentro de una ficha, «Añadir ejemplo en el tablero». Con su ejemplo, la ficha queda Trabajada y entra en el repaso.${REGALO ? ' Si un ejemplo de serie te vale, ponle el tick: también cuenta.' : ''}`,
    hecho: () => D.lista('ejemplos').some(e => !deSerie(e)) },
  { id: 'clase', titulo: 'Tus clases', ir: () => '#/clases',
    ayuda: 'Si vas a clases, las das o estudias por tu cuenta (un libro, unos vídeos), apúntalo en Clases: cada curso o cuaderno en su pestaña, con sus clases, apuntes y ejercicios.',
    hecho: () => D.lista('clases').some(k => !k.de_serie) },
  { id: 'apertura', titulo: 'Tu primera apertura', ir: () => '#/repertorio',
    ayuda: 'Tu apertura principal con blancas o tu defensa contra 1.e4. La guía te irá pidiendo cada parte.',
    hecho: () => aperturas().length > 0 },
  { id: 'partida', titulo: 'Tu primera partida', ir: () => '#/importar-partidas',
    ayuda: 'Trae de Lichess una partida que jugaras pensando y revísala con su guía.',
    hecho: () => partidas().length > 0 },
  { id: 'repaso', titulo: 'Tu primer repaso', ir: () => (tarjetas().length ? '#/repaso?n=5' : null),
    ayuda: 'Cuando tengas fichas trabajadas, «Repasar 10» o «Repasar 5», aquí en Inicio. Unos minutos al día, como en Anki.',
    hecho: () => D.lista('registro_repaso').length > 0 },
];

function seccionPorTrabajar() {
  const lista = porTrabajar();
  if (!lista.length) return '';
  const grupos = new Map();
  for (const c of lista.sort(ordenar)) { if (!grupos.has(c.bloque_id)) grupos.set(c.bloque_id, []); grupos.get(c.bloque_id).push(c); }
  const orden = id => { const t = D.obtener('bloques', id), b = bloqueRaiz(id); return (b?.orden || 0) * 1000 + (t?.padre_id ? t.orden || 0 : 0); };
  return `<section id="por-trabajar">
      <h3 class="sec">Por trabajar <small>${lista.length}</small></h3>
      <p class="nota">Fichas de la biblioteca en tus temas activos. Ábrelas, léelas, adáptalas con Editar a lo que te dijo tu maestro y añádeles tu ejemplo.</p>
      ${[...grupos].sort((x, y) => orden(x[0]) - orden(y[0])).map(([tid, fichas], i) => `
        <details class="pt-grupo"${i === 0 ? ' open' : ''}><summary>${esc(ubicacion(fichas[0]))} <small>${fichas.length}</small></summary>
          <div class="lista">${fichas.map(filaConcepto).join('')}</div></details>`).join('')}
    </section>`;
}

function tarjetaPrimerosPasos() {
  if (ajustes().primerosPasos === false) return '';
  const salt = ajustes().pasosSaltados || [];   // «Saltar»: el paso que no te toca cuenta como hecho
  const pasos = PRIMEROS_PASOS.map(p => ({ ...p, ok: salt.includes(p.id) || p.hecho() }));
  const hechos = pasos.filter(p => p.ok).length;
  if (hechos === pasos.length) return '';
  const sig = pasos.find(p => !p.ok);
  return `<section class="tarjeta primeros">
      <div class="pp-cab"><span class="etq">Primeros pasos · ${hechos} de ${pasos.length}</span>
        <button class="btn-ico peq" id="pp-ocultar" aria-label="Ocultar los primeros pasos" title="Ocultar">✕</button></div>
      <div class="progreso-barra"><span style="width:${Math.round(hechos / pasos.length * 100)}%"></span></div>
      <div class="pp-lista">${pasos.map((p, i) => {
        const url = !p.ok && p.ir();
        return `<div class="pp-paso${p.ok ? ' hecho' : ''}${p === sig ? ' actual' : ''}">
          <span class="paso-n">${p.ok ? ico('check', 'peq') : i + 1}</span>
          <div class="pp-txt"><b>${esc(p.titulo)}</b>${p === sig ? `<small>${esc(typeof p.ayuda === 'function' ? p.ayuda() : p.ayuda)}</small>${
            url === '#pt' ? `<span class="fila-btn"><button class="btn primario peq" data-pt>Ver las ${porTrabajar().length} fichas por trabajar</button><a class="btn peq" href="#/editar/nuevo">Crear una nueva</a></span>`
            : url ? `<a class="btn primario peq" href="${url}">Hacerlo ahora ${ico('flecha', 'peq')}</a>` : ''}<button type="button" class="enlace-acc pp-saltar" data-saltar="${p.id}">Saltar este paso</button>` : ''}</div>
          ${p !== sig && !p.ok && url ? (url === '#pt' ? `<button class="btn-ico peq" data-pt aria-label="Ver">${ico('flecha', 'peq')}</button>` : `<a class="btn-ico peq" href="${url}" aria-label="Ir">${ico('flecha', 'peq')}</a>`) : ''}
        </div>`;
      }).join('')}</div>
      <p class="nota">Se marcan solos al hacerlos; el que no te toque, sáltalo. Cuando termines, esta tarjeta desaparece (con ✕ la quitas ya).</p>
    </section>`;
}

// Texto corto de cada pantalla (el manual completo está en la Guía)
const AYUDAS = {
  conceptos: ['Conceptos', 'El **tick ✓** (la teoría de cada ficha y cada ejemplo) te dice qué has revisado ya. Tu cuaderno, ordenado en **Bloque → Tema → Ficha**. Arriba buscas. «Bloques» para activar lo que estudias o dejarlo en reserva; «Biblioteca» para leer toda la teoría de serie; con + creas una ficha. La Bandeja guarda las fichas sin clasificar.'],
  bloque: ['Un bloque', 'Sus temas y sus fichas. Las **translúcidas** son de la biblioteca: ábrelas, adáptalas a lo que te dijo tu maestro y añádeles tu ejemplo para que pasen a **Trabajada**.'],
  catalogo: ['Bloques y temas', 'Vienen **todos activados**; con el interruptor desactivas lo que no quieras ver. Toca un bloque para ver sus temas. Al activar un tema aparecen sus fichas de la biblioteca, translúcidas. Lo que dejas en reserva **no se borra**.'],
  libros: ['Libros', 'Tu **bibliografía**, común a todo el cuaderno. Cada libro lleva una **cita** (B14, C21…): la inicial del apellido del autor y las dos últimas cifras del año. Úsala en los comentarios: «[Basado en C21, cap. 1]» o «[Síntesis]». Debajo de cada libro ves cuántos capítulos has leído. Si subes su **texto** (.txt), lo puedes leer, buscar, descargar o copiar para trabajarlo con una IA.'],
  libro: ['Un libro', 'Arriba, el **índice**: toca un capítulo para leerlo; el ✓ son los que marcaste como leídos (al salir de un capítulo, la app te pregunta). Debajo, tus **notas** del libro (se guardan solas) y **Buscar en el libro**: una palabra o una jugada (Cf3 busca también Nf3). Luego el texto, **dónde lo citas** y, abajo del todo, los capítulos consultados. Al leer un capítulo tienes sus propias notas y, si te equivocaste, «Quitar el ✓».'],
  'editar-libro': ['Editar el libro', 'El **código** es lo que escribes en los comentarios: «[Basado en C21, cap. 1]». Corto y sin espacios: inicial del autor y año (C21), o lo que prefieras, pero sin repetirlo.'],
  biblioteca: ['Biblioteca', 'La teoría de serie de MdP, solo texto: definición, principio y explicación. Puedes leerla aunque esté en reserva y añadirla a tu cuaderno con un toque. **El tablero lo pones tú.** Arriba, **Libros**: tu bibliografía, con su índice y capítulos.'],
  concepto: ['Una ficha', 'Principio, explicación y tus ejemplos. Las palabras subrayadas abren el glosario. **«Añadir ejemplo en el tablero»** la deja Trabajada. «Editar» cambia el texto (abajo está «Borrar ficha»); la impresora la saca en PDF. **El tick ✓**: el de la teoría («Teoría leída») y el de cada ejemplo lo pones tú cuando los das por buenos. En tu repaso salen todos; si solo quieres los del tick, actívalo en Ajustes → Entrenamiento. Los ejemplos se agrupan por el comienzo de su título («Clásica ·», «Mate en 1 ·»…), cada grupo con su contador, y la ficha entera lleva el tick grande cuando todo está revisado. No hace falta revisarlo todo de golpe: empieza por la teoría y ve sumando ejemplos. **«Enviar a revisar en Lichess»** manda lo que no tiene tick a tu estudio de Lichess (?).'],
  editar: ['Editar la ficha', 'Nombre, bloque y tema, el **principio** (la frase clave) y la explicación, con **negrita**, *cursiva* y listas empezando con «- ». Si el nombre está en la biblioteca, puedes traer su teoría.'],
  ejemplo: ['El tablero', 'Tres modos. **Posición**: «Vaciar» y coloca las piezas; indica quién juega. **Jugar**: mueve y la notación se escribe sola; comenta cada jugada. **Dibujar**: elige color y toca salida y llegada para una flecha. Marca «Usar como ejercicio» para que entre en el repaso.'],
  repertorio: ['Repertorio', '**La meta: tenerlo todo revisado.** Prepara cada línea, comenta tus jugadas y practica sus tramos; cuando un tramo te sale bien, ponle el tick. Tus aperturas, **elegidas por ti**: hasta 5 por color (3 principales y 2 secundarias). Cada una tiene su guía, su **árbol** de líneas y se puede **importar y exportar** a Lichess con variantes. **«Importar líneas y celadas»**: un solo archivo, y la app coloca cada línea en su apertura; te lo enseña antes de guardar. Arriba, **«Apertura sin red»**: un juego para sobrevivir 15 jugadas por instinto; no cuenta en tu Elo ni en tu repaso. Debajo de cada color, la app te avisa de las respuestas del rival que aún no tienes preparadas. El **tick** junto al nombre sale cuando la apertura está revisada entera (todos los tramos de sus líneas); «♛ Mates» abre sus mates.'],
  apertura: ['Una apertura', 'Arriba, el **siguiente paso** con «Hacerlo ahora»; en «La guía», los 12 pasos. Cada línea lleva un punto de color según cómo te sale al entrenarla. **«Entrenar esta apertura»** repasa todas sus líneas, primero las que peor llevas. Debajo de «Mis jugadas difíciles», sus **mates** (♛), con el tick grande cuando están todos revisados; los conceptos de la apertura, arriba, bajo «Preparada». Las celadas van en dos grupos: **«Mis celadas»** (el rival cae y tú castigas) y **«¡Peligro! Celada a la vista»** (te la ponen a ti y no debes caer). **«Jugar mis líneas contra Stockfish»** las juega contigo desde la jugada 1, sin chuleta; al terminar te dice dónde os salisteis y qué añadir a tu repertorio.'],
  'editar-linea': ['Una línea', 'Juega las jugadas desde la posición inicial, o pega un PGN copiado de Lichess. **«¿Qué juega el rival aquí?»** abre el explorador de Lichess donde has llegado. Comenta las jugadas clave: esos comentarios serán tus pistas al entrenar. **«Analizar en Lichess»** (abajo) abre lo que llevas jugado con Stockfish para comprobarlo. Desde una línea o una partida, **«Cambiar mi jugada»** crea una alternativa o una nueva principal (la antigua se sigue entrenando); **«Eliminar esta línea»** la quita del repaso y conserva tu historial.'],
  modelos: ['Partidas modelo', 'Partidas de grandes jugadores para estudiar. **Marca sus momentos críticos** (la jugada del maestro es la solución) y pulsa **Estudiar esta partida**: se para en cada uno y te pregunta qué jugarías. **Escuchar partida**, debajo de las flechas, la mueve sola y te lee los comentarios. Esas preguntas entran en tus tandas. No cuentan en tus estadísticas de partidas.'],
  'editar-modelo': ['Partida modelo', 'Pega el PGN con su cabecera (jugadores, torneo, fecha). En **Fuente**, el código del libro si es de tu bibliografía («C21, cap. 7»), una publicación o un enlace.'],
  partidas: ['Mis partidas', '**«Elegir de Lichess»** te enseña tus partidas por ritmo (blitz, rápidas, clásicas o todas) y periodo (30 días, 3 meses o todo el historial); cada una dice si es de tu repertorio, si el rival te sorprendió («respuesta sin preparar») o si es de otra apertura. Marca las que quieras y tráelas. Si algo no sale, mira las notas de abajo: dicen cuántas quedan ocultas por «Solo mi repertorio» y cuántas amistosas por «Solo puntuadas». **«Traer todas sin elegir»** las trae de golpe con tus filtros de Ajustes → Lichess (de serie: sin bala, solo puntuadas y solo tu repertorio). «Pegar PGN o enlace» sirve para cualquier partida. «Resumen»: tus resultados, dónde se sale tu repertorio y tus errores más repetidos. **«Informe · PDF»** y **«Tabla · Excel»**: tus números, para guardar o imprimir.'],
  partida: ['Revisar una partida', 'Sigue el **siguiente paso** de arriba, o toca cualquier paso de **la guía**: cada uno te lleva a su sitio. Arriba ves los dos jugadores con su Elo en esa partida: tu nombre de Lichess y el de tu rival. Debajo del tablero, **la gráfica** enseña quién va ganando en cada momento: claro arriba, ventaja de las blancas; oscuro abajo, de las negras. Los puntos son los errores (en verde, los del rival); tócala para ir a esa jugada y ver la ventaja y el reloj. En cada error de Lichess, la flecha gris es la mejor jugada y **«▶ Ver la línea de Stockfish»** te deja seguirla en el tablero. **«Convertir todos»** pasa tus errores a ejercicios con su ficha y tipo propuestos: tú solo los revisas. Para marcar un momento clave, ve a la jugada con las flechas del tablero y pulsa **«Marcar tu jugada»**: siempre marca una jugada tuya (si lo último que ves es la del rival, marca la tuya de después), que es lo que luego practicas. En «Tu repertorio» ves si alguien se salió de lo preparado. En **«Tu repertorio»** la app te dice qué hacer: si te saliste, «Repasar mi línea» la practica entera y, al terminar, el paso queda hecho y vuelves aquí; si se salió el rival, añade su jugada o pulsa «Visto». El **tick grande** de la partida sale solo cuando la guía está al 100 % y sus ejercicios tienen su tick; sus ejercicios entran en tu repaso.'],
  momento: ['Un momento clave', 'Elige si fue error, buena jugada, duda o momento clave. Si fue un error, **juega en el tablero la jugada buena** y marca «Usar como ejercicio»: entrará en tu repaso. Enlázalo con su ficha o mándalo como pregunta al maestro.'],
  entrenar: ['Entrenar', 'Arriba, **Mi progreso** con tus aciertos de los últimos 7 días. Debajo, cuatro bloques: **Memorias de Peón** (el **cálculo de variantes**, el **Woodpecker** y el **Desafío**; debajo, los tres juegos, «Apertura sin red», «Medio juego sin red» y «Final sin red», tus jugadas difíciles, el repaso a ciegas, las Técnicas y los ejercicios para revisar), **Lichess** (tu perfil y sus entrenamientos, que se abren allí), **Mis líneas** (elige una apertura o una defensa y entrena sus líneas) y **Mis partidas** (los momentos críticos de tus partidas de Lichess, o una partida modelo). El **repaso de hoy** está en Inicio. En tu repaso diario sale todo, lo nuevo poco a poco; en Ajustes → Entrenamiento puedes dejar **solo lo que lleva tu tick**.'],
  calculo: ['Cálculo de variantes', '**Previsualizar**: el tablero se queda 1, 2 o 3 jugadas antes de la pregunta; las lees, las imaginas y juegas desde ahí. **Calcular**: dices la variante entera sin que se mueva nada, tus jugadas y las del rival, una detrás de otra; el cartel de encima del tablero te recuerda **a quién le toca** (claro, blancas; oscuro, negras). Con **Tocar**, la casilla donde **estaría** la pieza y la de llegada. Con **Escribir**, la jugada como en una planilla: C caballo, A alfil, T torre, D dama, R rey, y el peón sin letra (Cf3, exd5, O-O), o con las letras inglesas si es la notación que tienes en Ajustes; si te falta algo, la app te dice cómo se escribe. Puedes elegir una, la otra o las dos. Al **Comprobar**, si está bien la ves en el tablero; si no, ves dónde se tuerce y cómo te castiga el rival, y lo intentas otra vez o miras la solución. Una jugada imposible no se apunta, y otra defensa legal del rival no es un fallo. La **Pista** te escribe lo que llevas. Los ejercicios son tuyos: para que uno se pueda calcular, alárgalo al editarlo hasta que tenga al menos 2 jugadas tuyas. **En tu repaso vale más** que hacerlo en el tablero: a la primera, el ejercicio vuelve a los 7 días; la segunda vez queda asimilado y vuelve a los 30, luego a los 90 y a los 180. Con fallos o pista, cuenta como un acierto normal, y en estas sesiones no sacarlo no le baja nada.'],
  tecnicas: ['Técnicas esenciales', 'Toca una técnica y elige: **practicar aquí** (los ejercicios de su ficha, uno tras otro), **practicar en Lichess** o **ver la ficha**. Cuentan en tu repaso (si en Ajustes has elegido repasar solo lo revisado, los que no llevan tick son práctica libre). La app marca cada técnica sola: **Practicando** cuando empiezas a repasar su ficha y **Asimilada** cuando todas sus tarjetas lo están. Con **«Añadir técnica»**, al final de la lista, metes las que falten: su nombre, su grupo, su ficha y, si quieres, un enlace de Lichess. Con **«Editar»** cambias cualquiera; las de serie se ocultan y se recuperan.'],
  woodpecker: ['Ciclo Woodpecker', 'Método de entrenamiento táctico: repites **el mismo bloque de ejercicios** varias veces y en cada vuelta intentas tardar menos. Elige qué entrenar: **un bloque** (1, 2 o 3 ejercicios de cada tema), **un tema** entero, **una apertura** (al azar, las que más fallas, las que no has entrenado, por tandas o elegidas por ti) o **tus partidas**. «Por tandas» recorre la apertura por partes: cada ciclo nuevo coge las líneas siguientes. El reloj solo corre mientras resuelves: se para cuando Stockfish mira tu jugada o te enseña **«¿Por qué no?»**. Es práctica: tus tarjetas siguen su calendario de repaso. En un ciclo puedes meter lo que quieras, **tenga tick o no**: es práctica que eliges tú y no cambia tu repaso diario.'],
  entrenador: ['El entrenador', 'No empieza solo: **tú creas el plan** y lo pausas o lo quitas cuando quieras. Stockfish analiza tus partidas y la app, programada con inteligencia artificial, busca en ellas dónde pierdes más y te propone qué entrenar. No sustituye a un maestro. **1.** Juega en Lichess y, al acabar, pide allí el análisis informático; luego, en **Partidas**, tráelas con «Elegir de Lichess». Cuentan blitz y rápidas, sean de tu repertorio o no. **2.** Elige qué mejorar, cuánto tiempo tienes y si empiezas hoy o el lunes. **3.** Haz las tareas cuando quieras: **se marcan solas**. Cada objetivo lleva su juego, y un ejercicio calculado cuenta como cálculo. **4.** Mira el **balance**: lo que has cumplido y, aparte, si se nota en tus partidas. Para eso hacen falta 20 nuevas analizadas; con menos, te diré que aún no se puede saber. Si dejas una semana a medias, no cuenta como fallo.'],
  juego: ['Juego', 'Lo tienes en **Mi progreso → Juego**: tus números de «Apertura sin red», «Medio juego sin red» y «Final sin red»; arriba eliges cuál. Las copas y las medallas van de mayor a menor: la copa, sin perder ninguna vida; la medalla, con una perdida. En los retos, las aperturas y los finales sale **lo mejor que has conseguido**; tócalos para ver los intentos. En la apertura, la **precisión** es la de tus últimas 10 partidas con cada color, y el gráfico la enseña partida a partida. En el medio juego, las **barras** dicen en qué aciertas más, atacando, defendiendo, con las piezas, con los peones o comiendo, y **Tus decisiones**, qué palabras te salen y cuáles te fallan (desde 5 veces). En los finales, el **mapa** tiene un cuadrito por posición, del color de lo mejor que has conseguido.'],
  datos: ['Tabla de datos', 'Cada fila es una partida. Toca el nombre de una **columna** para ordenar por ella, y otra vez para darle la vuelta. Toca una **partida** para abrirla en el tablero. Desliza hacia los lados, o gira el teléfono, para ver más columnas. **??**, **?** y **?!** son tus errores graves, errores e imprecisiones; **Mejor**, la mayor ventaja que tuviste; **Aguantas**, las jugadas que seguiste tu repertorio. **Descargar Excel** crea el archivo en tres hojas: resumen, partidas y errores.'],
  informe: ['Informe', 'Tu juego en hojas A4, para leerlo aquí sin descargar nada. Usa lo que tengas elegido en Mi progreso: Lichess o Stockfish, las últimas 50 o todas, y el ritmo. **Ampliar** agranda la letra. **Descargar PDF** lo guarda para imprimirlo o compartirlo: sale igual desde cualquier dispositivo.'],
  progreso: ['Mi progreso', '**Progreso**: lo asimilado, que solo deciden tus repasos en días distintos (3 aciertos seguidos con 3 semanas de intervalo). Cada ficha lleva una **barra con sus ejercicios**: verde, asimilados; verde claro, en camino; rojo, fallados; beige, sin hacer. **Asimilada**: el 75 % de lo hecho, asimilado, y hechos al menos 2 de cada 3. El calendario cuenta todo lo que estudias (toca un día para ver el desglose). **Estudio**: todo lo que trabajas (tarjetas, cálculo, Woodpecker, desafíos, repeticiones ×3/×5/×10 y práctica), lo que más repites, lo que más se te resiste y cuántas veces estudiaste algo hasta asimilarlo. **Partidas**: arriba, **Tu juego**, qué se te da peor de verdad y un botón para entrenarlo. Cuentan tus partidas de blitz y rápida (la bala, no) con las aperturas de tu repertorio; elige las últimas 50 o todas. **Lichess** usa los análisis de Lichess, y para traerlos hace falta internet; **Stockfish** mira tus partidas contra Stockfish que cuentan para el Elo, y funciona sin conexión. En **Repertorio**, si te sales de tu línea, Stockfish te dice si es **solo otro orden**, si **vale** (y la añades con un toque) o cuánto **te cuesta**. La mejora compara tus 25 últimas partidas con las 25 de antes. **Informe para leer** lo cuenta en hojas A4 y **Tabla de datos** enseña tus partidas una por una. Debajo, tu Elo de Lichess por ritmo (rápidas, blitz y clásicas; la bala no), con el «?» de Lichess si aún es provisional, tus errores graves por partida, dónde fallas y tus errores por tema. **Juego**: tus números de «Apertura sin red». El **Palmarés**, con tus récords, copas y medallas. **Resumen**: hasta qué jugada llegaste sin tropezar en cada partida. **¿Dónde tropiezo?**, cuántas pasan de la 5, de la 10 y de la 15, y tu zona peligrosa. En **Con blancas y con negras**, la precisión va siempre junto a cómo acabó la partida. En **Retos del día**, cuenta tu primer intento; si lo repetiste, toca la línea y los ves todos.'],

  jugar: ['Contra Stockfish', 'Juegas contra **Stockfish**, dentro de la app y sin conexión. Elige **Clásico** o **Freestyle**, su Elo (de 800 a 2400) o **«Mi Elo»**, tu color, el ritmo y, en el clásico, si quieres, una línea tuya para empezar. **Partida** (desde la posición inicial): va a la lista «Contra Stockfish» y, sin ayudas, cuenta para tu Elo, que empieza en 800 en cada temporada. **Amistosa**: no cuenta. **Práctica** (desde una línea, una posición o la revancha de un error): no cuenta ni va a la lista. **Pista** (primero una frase; si insistes, la flecha azul) y **Deshacer** son ayudas: la partida ya no cuenta. La **barra** sale 3 segundos a la derecha del tablero y no es ayuda: solo se apunta. En «Jugar mis líneas», el botón la pone y la quita. Si te sales de tu repertorio, o se sale Stockfish, la partida se para y te lo dice. **Freestyle**: las piezas barajadas, al azar o por número (la 518 es la clásica); para enrocar, lleva el rey encima de su torre. Tiene su propio Elo y no da ejercicios. Stockfish finge pensar como una persona: el tiempo no cambia su fuerza. Su Elo es aproximado: no equivale exactamente al de Lichess. Al terminar, Stockfish la analiza aquí mismo y, en el clásico, tus errores pasan a ejercicios, sin tick.'],
  'motor-partidas': ['Contra Stockfish', 'Tus partidas contra Stockfish desde la posición inicial. Las que jugaste sin ayudas cuentan para tu Elo. Toca la ⭐ para marcar una favorita: sale arriba del todo. Las prácticas no van a esta lista.'],
  clases: ['Diario de clases', '**Revisa cada clase así:** lee sus apuntes y márcalos «Leído», haz sus ejercicios y ponles el tick, y lee la teoría de sus fichas. Con todo, la clase se pone en verde. Con **+** apuntas la clase de hoy: lo que visteis y los deberes. Las fichas que crees ese día quedan unidas a ella. «Preguntas» guarda tus dudas para el maestro. En cada clase, «Apuntes» trae su guía de estudio con los ejercicios en el tablero. Las partidas de una clase se revisan en Partidas.'],
  preguntas: ['Preguntas para el maestro', 'Apunta las dudas cuando te surjan, con la posición si hace falta. Cuando te responda, escribe la respuesta y **conviértela en ficha**.'],
};

function ponerAyuda(v, nombre) {
  const a = AYUDAS[nombre];
  const cab = a && v.querySelector('.cab-vista');
  if (!cab || cab.querySelector('.btn-ayuda')) return;
  const ancla = cab.querySelector(':scope > h1') || cab.querySelector('.ej-tit');
  const b = document.createElement('button');
  b.className = 'btn-ayuda'; b.type = 'button'; b.textContent = '?';
  b.setAttribute('aria-label', 'Ayuda de esta pantalla');
  b.addEventListener('click', () => abrirAyuda(a));
  ancla ? ancla.after(b) : cab.append(b);
}

function abrirAyuda([titulo, texto]) {
  const d = document.createElement('div');
  d.className = 'modal hoja-abajo';
  d.innerHTML = `<div class="modal-caja termino">
      <div class="t-cab"><b>${esc(titulo)}</b></div>
      <p class="t-def">${inl(esc(texto))}</p>
      <div class="botones"><a class="btn" href="#/guia">${ico('guia', 'peq')} Guía completa</a><button class="btn primario" data-cerrar>Entendido</button></div>
    </div>`;
  d.addEventListener('click', ev => { if (ev.target === d || ev.target.closest('[data-cerrar]') || ev.target.closest('a')) d.remove(); });
  document.body.appendChild(d);
}

// ---------------------------------------------------------------------
//  BUSCADOR GLOBAL (lupa de la cabecera)
// ---------------------------------------------------------------------
function abrirBuscador() {
  const d = document.createElement('div');
  d.className = 'modal buscador-global';
  d.innerHTML = `<div class="modal-caja bg-caja">
      <label class="buscador">${ico('buscar')}<input type="search" id="bg-in" placeholder="Busca fichas, aperturas, partidas, glosario…" autocomplete="off" autocapitalize="off"></label>
      <div id="bg-res"><p class="nota">Escribe las primeras letras: «enf», «peon ais», «skewer»…</p></div>
    </div>`;
  document.body.appendChild(d);
  const inp = d.querySelector('#bg-in'), res = d.querySelector('#bg-res');
  const cerrar = () => { d.remove(); document.removeEventListener('keydown', tecla); };
  const tecla = e => { if (e.key === 'Escape') cerrar(); };
  document.addEventListener('keydown', tecla);
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('a')) cerrar(); });
  setTimeout(() => inp.focus(), 30);
  const mapa = terminos();
  inp.addEventListener('input', () => {
    const q = norm(inp.value.trim());
    if (!q) { res.innerHTML = '<p class="nota">Escribe las primeras letras: «enf», «peon ais», «skewer»…</p>'; return; }
    const puntuar = (titulo, resto) => { const t = norm(titulo); return t.startsWith(q) ? 0 : t.split(/\s+/).some(p => p.startsWith(q)) ? 1 : t.includes(q) ? 2 : norm(resto).includes(q) ? 3 : 9; };
    const top = (lista, f) => lista.map(x => [f(x), x]).filter(([p]) => p < 9).sort((a, b) => a[0] - b[0]).slice(0, 6).map(([, x]) => x);
    const fichas = top(conceptos(), c => puntuar(c.titulo, [c.principio, c.explicacion, (c.etiquetas || []).join(' ')].join(' ')));
    const ejs = top(D.lista('ejemplos').filter(e => !e.borrado_en && D.obtener('conceptos', e.concepto_id)), e => { const c = D.obtener('conceptos', e.concepto_id); return Math.min(puntuar(e.titulo || '', e.enunciado || ''), puntuar(c.titulo, '') + 1); });
    const gl = top([...mapa.entries()].filter(([, t]) => t.def || t.en), ([, t]) => Math.min(puntuar(t.es, t.def || ''), puntuar(t.en || '', '')));
    const cl = top(D.lista('clases'), k => puntuar(k.titulo || '', [k.resumen, k.deberes, fechaLarga(k.fecha)].join(' ')));
    const apu = top(clasesConApuntes(), k => puntuar(k.apuntes.titulo, AP.textoApuntes(k.apuntes)));
    const nt = top(D.lista('notas_rapidas'), n => puntuar((n.texto || '').split('\n')[0], n.texto));
    const pt = top(partidas(), p => puntuar(p.rival || '', [p.apertura, p.leccion, p.notas].join(' ')));
    const ap = top(aperturas(), a => puntuar(a.nombre, [a.eco, a.ideas, a.planes, (a.lineas || []).map(l => l.nombre).join(' ')].join(' ')));
    const grupo = (tit, html) => html ? `<h3 class="sec">${tit}</h3><div class="lista">${html}</div>` : '';
    res.innerHTML = (grupo('Fichas', fichas.map(filaConcepto).join('')) +
      grupo('Ejercicios y ejemplos', ejs.map(e => { const c = D.obtener('conceptos', e.concepto_id); return `<a class="fila-c" href="#/ej/${e.id}">${ico('entrenar', 'peq')}<span class="fila-txt"><b>${esc(e.titulo || 'Ejemplo')}</b><small>${esc(c.titulo)}${e.es_ejercicio ? '' : ' · sin pregunta'}</small></span></a>`; }).join('')) +
      grupo('Partidas modelo', top(modelos(), p => puntuar(tituloModelo(p), [p.apertura, p.fuente, p.notas, p.leccion].join(' '))).map(p => `<a class="fila-c" href="#/partida/${p.id}">${ico('libro', 'peq')}<span class="fila-txt"><b>${jugadoresHtml(p, { enlaces: false })}</b><small>${esc(subtituloModelo(p))}</small></span></a>`).join('')) +
      grupo('Partidas', pt.map(p => `<a class="fila-c" href="#/partida/${p.id}">${ico('partidas', 'peq')}<span class="fila-txt"><b>vs ${esc(p.rival || 'rival')}</b><small>${[p.fecha && fechaLarga(p.fecha), p.apertura].filter(Boolean).map(esc).join(' · ')}</small></span></a>`).join('')) +
      grupo('Repertorio', ap.map(a => `<a class="fila-c" href="#/apertura/${a.id}">${ico('repertorio', 'peq')}<span class="fila-txt"><b>${esc(a.nombre)}</b><small>${COLOR_TXT[a.color]}</small></span></a>`).join('')) +
      grupo('Glosario y biblioteca', gl.map(([k, t]) => `<a class="fila-c" href="${t.ficha ? '#/concepto/' + t.ficha : t.biblio ? '#/biblioteca/' + t.biblio : '#/glosario?q=' + encodeURIComponent(t.es)}">${ico('glosario', 'peq')}<span class="fila-txt"><b>${esc(t.es)} <span class="g-en">${esc(t.en || '')}</span></b><small>${esc(t.def || '')}</small></span></a>`).join('')) +
      grupo('Apuntes de clase', apu.map(k => `<a class="fila-c" href="#/clase/${k.id}?pest=apuntes">${ico('clases', 'peq')}<span class="fila-txt"><b>${esc(k.apuntes.titulo)}</b><small>${esc(k.titulo || 'Clase')} · ${fechaLarga(k.fecha)}</small></span></a>`).join('')) +
      grupo('Clases', cl.map(k => `<a class="fila-c" href="#/clase/${k.id}">${ico('clases', 'peq')}<span class="fila-txt"><b>${esc(k.titulo || 'Clase')}</b><small>${fechaLarga(k.fecha)}</small></span></a>`).join('')) +
      grupo('Notas', nt.map(n => `<a class="fila-c" href="#/notas">${ico('nota', 'peq')}<span class="fila-txt"><b>${esc((n.texto || '').split('\n')[0])}</b></span></a>`).join(''))) ||
      `<p class="nada">Nada con «${esc(inp.value)}».</p>`;
  });
}

// ---------------------------------------------------------------------
//  BIBLIOTECA: ver toda la teoría de serie, esté o no en tu cuaderno
// ---------------------------------------------------------------------
const ESTILO_CATALOGO = {
  'Táctica': ['rojo', 'rayo'], 'Ataque y defensa del rey': ['coral', 'corona'], 'Estructuras de peones': ['violeta', 'peon'],
  'Estrategia': ['azul', 'brujula'], 'Aperturas': ['verde', 'libro'], 'Finales': ['ambar', 'bandera'],
  'Técnica': ['teal', 'martillo'], 'Cálculo y visualización': ['rosa', 'ojo'], 'Juego práctico': ['gris', 'reloj'],
};
const biblioItem = id => BIBLIOTECA.find(x => x.id === id) || null;
function ubicar(it) {
  const b = bloques().find(x => norm(x.nombre) === norm(it.bloque));
  const t = b && temasDe(b.id).find(x => norm(x.nombre) === norm(it.tema));
  return { b, t };
}
const fichaDeBiblio = it => conceptos().find(c => c.original?.id === it.id) || conceptos().find(c => norm(c.titulo) === norm(it.titulo)) || null;
const colorBiblio = it => { const { b } = ubicar(it); return col(b ? b.color : (ESTILO_CATALOGO[it.bloque] || ['gris'])[0]); };

// Añade una ficha de la biblioteca a tu cuaderno: activa su bloque y su tema
async function anadirDeBiblioteca(it) {
  let { b, t } = ubicar(it);
  const [color, icono] = ESTILO_CATALOGO[it.bloque] || ['gris', 'libro'];
  if (!b) b = await D.guardar('bloques', { nombre: it.bloque, color, icono, orden: bloques().length + 1, activo: true, padre_id: null });
  else if (!b.activo) { b.activo = true; await D.guardar('bloques', b); }
  if (!t) t = await D.guardar('bloques', { nombre: it.tema, padre_id: b.id, color: b.color, orden: temasDe(b.id).length + 1, activo: true });
  else if (!t.activo) { t.activo = true; await D.guardar('bloques', t); }
  const borrada = D.obtenerAunBorrado('conceptos', await idDeterminista(usuario.id + ':' + it.id));
  if (borrada && borrada.borrado_en) { borrada.borrado_en = null; borrada.bloque_id = t.id; await D.guardar('conceptos', borrada); }
  await sembrarBiblioteca();
  return fichaDeBiblio(it);
}

// ---------------------------------------------------------------------
//  MI CUADERNO: el índice de todo lo que has metido en la app, con su estado.
//  Revisada (la marcas tú) · Sin revisar · Nuevo (añadido en los últimos 7 días) ·
//  Practicada N veces (tus repasos, repeticiones y Woodpecker).
//  En las partidas, «revisada» es tu guía de revisión, y aparte, si tienen el análisis de Lichess.
// ---------------------------------------------------------------------
const FILTROS_CU = [['todo', 'Todo'], ['sin', 'Sin revisar'], ['rev', 'Revisado'], ['nuevo', 'Nuevo']];
// Lo común de Mi cuaderno y sus listas: el filtro, qué es nuevo (7 días), cuántas veces lo
// has practicado y las etiquetas de estado
function estadoCuaderno(q) {
  prepararTarjetas();
  const f = FILTROS_CU.some(([k]) => k === q.get('f')) ? q.get('f') : 'todo';
  const hace7 = Date.now() - 7 * 864e5;
  const esNuevo = x => !!x?.creado_en && Date.parse(x.creado_en) > hace7;
  const tPor = new Map(tarjetas().filter(t => !t.borrado_en).map(t => [t.tipo + ':' + t.ref_id, t]));
  const veces = (tipo, id) => { if (tipo === 'tramo') return estudioDe(id).total; if (tipo === 'linea') { const x = lineaPorId(id); return x ? estudioLinea(x.a, x.l).total : 0; } const t = tPor.get(tipo + ':' + id); return t ? estudioDe(t.id).total : 0; };
  const pasa = x => f === 'todo' || (f === 'sin' ? !x.revisada_en : f === 'rev' ? !!x.revisada_en : esNuevo(x));
  const chips = (x, n, conSin = true) => `<span class="cu-chips">${insigniaRevisada(x) || (conSin ? sinRevisar(tipoRevisable(x), x?.id) : '')}${esNuevo(x) ? '<span class="ins-nuevo">Nuevo</span>' : ''}${n ? `<span class="ins-prac">Practicada ${n} ${n === 1 ? 'vez' : 'veces'}</span>` : ''}</span>`;
  return { f, esNuevo, veces, pasa, chips };
}
function vCuaderno(v, _id, q) {
  const { f, esNuevo, veces, pasa, chips } = estadoCuaderno(q);
  const fila = (href, titulo, sub, x, n, cls = '') => `<a class="fila-c cu-fila${cls}" href="${href}"><span class="fila-txt"><b>${esc(titulo)}</b><span class="cu-meta">${sub ? `<small>${esc(sub)}</small>` : ''}${chips(x, n)}</span></span>${ico('flecha', 'peq')}</a>`;
  // --- Conceptos: bloque → ficha → sus ejemplos
  const fichas = fichasDeTrabajo(), ejs = fichas.flatMap(c => ejemplosDe(c.id));
  const ejerc = [...ejs.filter(e => e.es_ejercicio), ...momentosEjercicio()], lectura = ejs.filter(e => !e.es_ejercicio);
  const grupos = [...bloquesActivos().map(b => [b, fichas.filter(c => bloqueRaiz(c.bloque_id)?.id === b.id)]), [{ nombre: 'Bandeja' }, fichas.filter(c => !bloqueRaiz(c.bloque_id))]].filter(([, l]) => l.length);
  // Cada ficha, plegada: el primer toque la despliega (sus ejercicios, por grupos, también plegados);
  // desplegada, su nombre es el enlace a la ficha y el resto de la fila la vuelve a plegar.
  // Al volver al Cuaderno, todo cerrado otra vez. Con un filtro, se abren solas las que tienen algo.
  const filtrando = f !== 'todo';
  // Lo que está plegado no se crea hasta que lo abres: con miles de ejercicios, abrir el Cuaderno pesaba
  const porLlenar = new Map(), plegado = (k, html) => { if (filtrando) return html(); porLlenar.set(k, html); return ''; };
  const htmlConceptos = grupos.map(([b, l]) => {
    const filas = [...l].sort(compararFichas).map(c => {
      const todos = ejemplosDe(c.id).filter(e => !e.borrado_en), sus = todos.filter(pasa);
      if (!pasa(c) && !sus.length) return '';
      const fila1 = e => fila(`#/ej/${e.id}`, e.titulo || 'Ejemplo', e.es_ejercicio ? 'Ejercicio' : 'Sin pregunta todavía', e, veces('ejemplo', e.id), ' cu-sub');
      const grs = gruposDeEj(sus.map(e => ({ e })));
      const dentro = () => !sus.length ? '<p class="nada peq cu-vacio">Sin ejemplos todavía.</p>'
        : grs.length < 2 ? `<div class="lista">${sus.map(fila1).join('')}</div>`
        : grs.map(([g, xs]) => `<details class="cu-gr" data-k="g:${c.id}:${esc(g)}"${filtrando ? ' open' : ''}><summary><span>${esc(g)}</span><small>${xs.length} · ${xs.filter(x => x.e.revisada_en).length}/${xs.length} con tick</small><span class="cu-fl" aria-hidden="true"></span></summary><div class="lista">${plegado(`g:${c.id}:${g}`, () => xs.map(x => fila1(x.e)).join(''))}</div></details>`).join('');
      return `<details class="cu-ficha" data-k="f:${c.id}"${filtrando && sus.length ? ' open' : ''}><summary class="fila-c cu-fila"><span class="fila-txt"><a class="cu-nombre" href="#/concepto/${c.id}"><b>${esc(c.titulo)}</b></a><span class="cu-meta"><small>${todos.length} ${todos.length === 1 ? 'ejemplo' : 'ejemplos'}${todos.length ? ` · ${todos.filter(e => e.revisada_en).length}/${todos.length} con tick` : ''}</small>${chips(c, veces('concepto', c.id))}</span></span><span class="cu-fl" aria-hidden="true"></span></summary>
        <div class="cu-dentro">${plegado(`f:${c.id}`, dentro)}</div></details>`;
    }).join('');
    return filas ? `<details class="cu-grupo" data-k="b:${b.id || 'bandeja'}"${filtrando ? ' open' : ''}><summary><b>${esc(b.nombre)}</b><small>${l.length} ${l.length === 1 ? 'ficha' : 'fichas'} · ${l.filter(c => c.revisada_en).length} revisadas</small></summary><div class="cu-fichas">${filas}</div></details>` : '';
  }).join('');
  // --- Repertorio: apertura → líneas
  const aps = aperturas(), lineas = aps.flatMap(a => (a.lineas || []).map(l => [a, l])), mTr = tarjetasPorClave();
  const htmlRep = aps.map(a => {
    const ls = (a.lineas || []).filter(pasa).sort((x, y) => (x.tipo === 'principal' ? -1 : 0) - (y.tipo === 'principal' ? -1 : 0));
    if (!ls.length) return '';
    return `<details class="cu-grupo"${f !== 'todo' ? ' open' : ''}><summary><b>${a.color === 'black' ? '♚' : '♔'} ${esc(a.nombre)}</b><small>${(a.lineas || []).length} líneas · ${(a.lineas || []).filter(l => l.revisada_en).length} revisadas${a.revisada ? ' · revisada con tu maestro' : ''}</small></summary>
      <div class="lista">${ls.map(l => { const trs = tramosConTarjeta(a, l, mTr).filter(tr => tr.t);
        return fila(`#/linea/${a.id}?l=${l.id}`, l.nombre || tipoLinea(a, l), `${tipoLinea(a, l)}${trs.length ? ` · ${trs.filter(tr => tr.t.datos?.revisada_en).length}/${trs.length} tramos con tick` : ''}`, l, veces('linea', l.id)); }).join('')}</div></details>`;
  }).join('');
  // --- Partidas: tuyas (análisis + tu revisión) y sus momentos; modelo; clases
  const mias = partidas(), mods = modelos();
  const revisadaP = p => !revisionDe(p, true).siguiente;
  const momentos = D.lista('momentos').filter(m => !m.borrado_en && D.obtener('partidas', m.partida_id) && !D.obtener('partidas', m.partida_id).borrado_en);
  const momMias = momentos.filter(m => !esModelo(D.obtener('partidas', m.partida_id))).filter(pasa);
  const conAn = mias.filter(p => analisisDe(p.id)).length, revP = mias.filter(revisadaP).length;
  const clases = D.lista('clases').filter(k => !k.borrado_en).sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
  const nTramos = new Set(tarjetas().filter(t => t.tipo === 'linea' && t.datos?.clave).map(t => t.id)).size;
  // Lo revisado, por piezas: cada una lleva su tick pequeño
  const tramosT = tarjetas().filter(t => t.tipo === 'linea' && t.datos?.clave && !t.borrado_en);
  const aparts = clases.flatMap(k => (AP.hayApuntes(k) ? k.apuntes.b.filter(b => b.t === 'h').map(b => !!(k.apuntes.rev || {})[AP.claveApartado(b)]) : []));
  const piezas = [['Tramos', tramosT.length, tramosT.filter(t => t.datos?.revisada_en).length], ['Ejemplos', ejs.length, ejs.filter(e => e.revisada_en).length],
    ['Momentos', momentos.length, momentos.filter(m => m.revisada_en).length], ['Teoría', fichas.length, fichas.filter(c => c.revisada_en).length],
    ['Apartados de clase', aparts.length, aparts.filter(Boolean).length]].filter(([, n]) => n);
  const nTot = piezas.reduce((x, [, n]) => x + n, 0), nRev = piezas.reduce((x, [, , r]) => x + r, 0);
  v.innerHTML = `
    <div class="cab-vista"><h1>Cuaderno</h1></div>
    <details class="cu-colores"><summary>ⓘ Colores</summary>
      <p>Cada parte de la app tiene su color, el mismo en la barra de abajo:
        <span style="--c:var(--s-co)"><i></i>Conceptos</span> <span style="--c:var(--s-re)"><i></i>Repertorio</span> <span style="--c:var(--s-pa)"><i></i>Partidas</span> <span style="--c:var(--s-cl)"><i></i>Clases</span> <span style="--c:var(--s-en)"><i></i>Entrenar</span>.
        Dentro de Conceptos, cada tema lleva el suyo, en la franja de abajo.</p>
      <p>«Revisada» la marcas tú cuando compruebas que algo está bien; «Practicada» la apunta la app cada vez que lo entrenas.</p></details>
    <div class="cu-cifras">
      ${[['co', 'conceptos', '#/conceptos', fichas.length, 'Fichas'],
        ['co', 'entrenar', `#/cuaderno-lista/ejercicios${f === 'todo' ? '' : '?f=' + f}`, ejerc.length, 'Ejercicios'],
        ['co', 'nota', `#/cuaderno-lista/lectura${f === 'todo' ? '' : '?f=' + f}`, lectura.length, 'Sin pregunta'],
        ['re', 'repertorio', '#/repertorio', lineas.length, 'Líneas'],
        ['re', 'llama', `#/cuaderno-lista/tramos${f === 'todo' ? '' : '?f=' + f}`, nTramos, 'Tramos'],
        ['cl', 'clases', '#/clases', clases.length, 'Clases'],
        ['pa', 'partidas', '#/partidas', mias.length, 'Partidas tuyas'],
        ['pa', 'reloj', `#/cuaderno-lista/momentos${f === 'todo' ? '' : '?f=' + f}`, momentos.length, 'Momentos'],
        ['pa', 'libro', '#/modelos', mods.length, 'Partidas modelo']]
        .map(([s, i, href, n, t]) => `<a class="cu-boton" href="${href}" style="--c:var(--s-${s})"><span class="cu-ico">${ico(i)}</span><span class="cu-txt"><b>${n}</b><span>${t}</span></span></a>`).join('')}
    </div>
    <div class="tarjeta cu-rev"><div class="cu-rev-txt"><b>${nRev}</b> de ${nTot} revisados</div>
      <div class="barra-dom"><span class="dom" style="width:${nTot ? Math.round(nRev / nTot * 100) : 0}%"></span></div>
      <p class="cu-rev-des">${piezas.map(([t, n, r]) => `${t} <b>${r}/${n}</b>`).join(' · ')}</p></div>
    <nav class="segmento cu-filtros">${FILTROS_CU.map(([k, t]) => `<a href="#/cuaderno${k === 'todo' ? '' : '?f=' + k}" class="${k === f ? 'on' : ''}">${t}</a>`).join('')}</nav>
    <h2 class="sec-grande">Conceptos</h2>
    ${htmlConceptos || '<p class="nada peq">Nada con este filtro.</p>'}
    <h2 class="sec-grande">Repertorio</h2>
    ${htmlRep || '<p class="nada peq">Nada con este filtro.</p>'}
    <h2 class="sec-grande">Tus partidas</h2>
    <p class="nota">${cuantasTxt(mias.length)} · ${conAn} con análisis de Lichess · ${revP} ${revP === 1 ? 'revisada' : 'revisadas'} con tu guía (los 8 pasos)</p>
    ${f === 'todo' || f === 'nuevo' ? (l => l.length ? `<details class="cu-grupo"${f !== 'todo' ? ' open' : ''}><summary><b>Las partidas</b><small>${l.length}${f === 'nuevo' ? ' nuevas' : ''}</small></summary>
      <div class="lista">${l.slice(0, 60).map(p => `<a class="fila-c cu-fila" href="#/partida/${p.id}"><span class="fila-txt"><b>vs ${esc(p.rival || 'rival')}</b><small>${esc([p.fecha && fechaCorta(p.fecha), p.ritmo, p.apertura].filter(Boolean).join(' · '))}</small>
        <span class="cu-chips">${analisisDe(p.id) ? '<span class="ins-an-cu">Con análisis</span>' : '<span class="ins-sin">Sin análisis</span>'}${revisadaP(p) ? '<span class="ins-rev">✓ Revisada</span>' : `<span class="ins-sin">Revisión ${revisionDe(p, true).pct || 0} %</span>`}${esNuevo(p) ? '<span class="ins-nuevo">Nueva</span>' : ''}</span></span>${ico('flecha', 'peq')}</a>`).join('')}</div>
      ${l.length > 60 ? `<a class="btn peq" href="#/partidas">Ver las ${l.length} en Partidas</a>` : ''}</details>` : '')(f === 'nuevo' ? mias.filter(esNuevo) : mias) : ''}
    ${momMias.length ? `<details class="cu-grupo"${f !== 'todo' ? ' open' : ''}><summary><b>Momentos y ejercicios de tus partidas</b><small>${momMias.length}</small></summary>
      <div class="lista">${momMias.map(m => { const p = D.obtener('partidas', m.partida_id), ej = leerRO(p.pgn); return fila(`#/momento/${m.id}`, `${TIPO_MOMENTO[m.tipo] || 'Momento'} · ${ej && m.ply < ej.jugadas.length ? etiquetaJ(ej, m.ply) : 'posición'}`, `vs ${p.rival || 'rival'}${m.es_ejercicio ? ' · ejercicio' : ''}`, m, veces('momento', m.id)); }).join('')}</div></details>` : ''}
    <h2 class="sec-grande">Partidas modelo</h2>
    ${mods.length ? `<details class="cu-grupo"${f !== 'todo' ? ' open' : ''}><summary><b>Partidas modelo</b><small>${mods.length}</small></summary><div class="lista">${mods.filter(p => f !== 'nuevo' || esNuevo(p)).map(filaModelo).join('')}</div></details>` : '<p class="nada peq">Aún no tienes partidas modelo.</p>'}
    <h2 class="sec-grande">Clases</h2>
    ${clases.length ? `<div class="lista">${clases.filter(k => f !== 'nuevo' || esNuevo(k)).map(k => `<a class="fila-c" href="#/clase/${k.id}"><span class="fila-txt"><b>${esc(k.titulo || 'Clase')}</b><small>${fechaLarga(k.fecha)} · ${(([r, n]) => (n ? `${r}/${n} con tick · ` : ''))(piezasClase(k))}${ejemplosDeClase(k.id).length} ejemplos · ${partidasDeClase(k.id).length} partidas</small></span>${ico('flecha', 'peq')}</a>`).join('')}</div>` : '<p class="nada peq">Aún no tienes clases.</p>'}`;
  v.llenar = d => { const k = d?.dataset?.k, h = porLlenar.get(k); if (!h) return; porLlenar.delete(k); d.lastElementChild.innerHTML = h(); };
  v.addEventListener('click', e => { const s = e.target.closest('summary'); if (s) v.llenar(s.parentElement); }, true);
  v.addEventListener('toggle', e => v.llenar(e.target), true);   // abierto sin tocar (buscar en la página)
  // Cerrada, el nombre también despliega; abierta, el nombre lleva a la ficha
  v.querySelectorAll('.cu-ficha > summary .cu-nombre').forEach(a => a.addEventListener('click', e => {
    const d = a.closest('details');
    if (!d.open) { e.preventDefault(); d.open = true; }
  }));
}

// Listas de Mi cuaderno: todos los ejercicios (o los ejemplos aún sin pregunta, o los momentos de tus
// partidas) en una sola lista, una línea cada uno, con el motivo delante («Clavada · Clásica ·
// …») y en el orden de Conceptos. Buscador (sin tildes ni plurales: «clavadas», «clásicas»),
// el filtro de Mi cuaderno y una barra a la derecha para recorrer la lista con el dedo.
const LISTAS_CU = { ejercicios: 'Ejercicios', lectura: 'Sin pregunta todavía', momentos: 'Momentos de partidas', tramos: 'Tramos de tus aperturas' };
function filasCuaderno(tipo) {
  const fichas = fichasDeTrabajo();
  // Orden de Conceptos: bloque, tema, ficha
  const clave = claveFicha;
  const comparar = (x, y) => { for (let k = 0; k < 4; k++) { const d = k === 3 ? String(x[k]).localeCompare(y[k], 'es') : x[k] - y[k]; if (d) return d; } return 0; };
  const busca = c => { const r = bloqueRaiz(c.bloque_id), t = c.bloque_id && D.obtener('bloques', c.bloque_id); return [c.titulo, r?.nombre, t?.nombre, ...(c.etiquetas || [])].join(' '); };
  if (tipo === 'tramos') return filasTramos();
  if (tipo === 'momentos') {
    return D.lista('momentos').filter(m => !m.borrado_en).map(m => {
      const p = D.obtener('partidas', m.partida_id); if (!p || p.borrado_en) return null;
      const c = m.concepto_id && D.obtener('conceptos', m.concepto_id);
      const ej = leerRO(p.pgn), jug = ej && m.ply < ej.jugadas.length ? etiquetaJ(ej, m.ply) : '';
      const mod = esModelo(p);
      const titulo = [mod ? 'Modelo' : 'Mi partida', mod ? nombresModelo(p) : `vs ${p.rival || 'rival'}`, jug].filter(Boolean).join(' · ');
      return { x: m, tipo: 'momento', motivo: c ? c.titulo : TIPO_MOMENTO[m.tipo] || 'Momento', titulo, href: `#/momento/${m.id}`,
        orden: c ? clave(c) : [1000, 0, 0, String(p.fecha || '')], texto: [c ? busca(c) : '', TIPO_MOMENTO[m.tipo], titulo, m.comentario].join(' ') };
    }).filter(Boolean).sort((a, b) => comparar(a.orden, b.orden));
  }
  // Ejercicios: todos tus puzzles. Los de tus partidas (P) y de partidas modelo (M) van con su
  // ficha, al final de los de esa ficha; los que no tienen ficha, al final de todo
  const deP = tipo === 'ejercicios' ? momentosEjercicio() : [];
  const filaM = (m, c) => {
    const p = D.obtener('partidas', m.partida_id), mod = esModelo(p);
    return { x: m, tipo: 'momento', origen: mod ? 'M' : 'P', motivo: c ? c.titulo : mod ? 'Partida modelo' : 'Mi partida', titulo: tituloMomento(m, p), href: `#/ejm/${m.id}`,
      texto: [c ? busca(c) : '', mod ? 'modelo partida' : 'mi partida', tituloMomento(m, p), m.comentario].join(' ') };
  };
  const ficheros = new Set(fichas.map(c => c.id));
  return [...fichas.sort((a, b) => comparar(clave(a), clave(b))).flatMap(c => [
    ...ejemplosDe(c.id).filter(e => !e.borrado_en && !!e.es_ejercicio === (tipo === 'ejercicios'))
      .map(e => ({ x: e, tipo: 'ejemplo', motivo: c.titulo, titulo: e.titulo || 'Ejemplo', href: `#/ej/${e.id}`, texto: [busca(c), e.titulo, e.enunciado].join(' ') })),
    ...deP.filter(m => m.concepto_id === c.id).map(m => filaM(m, c))]),
    ...deP.filter(m => !ficheros.has(m.concepto_id)).map(m => filaM(m, null))];
}
// Los tramos de tus aperturas, cada uno una vez: por apertura (madres primero), línea (la principal
// primero) y tramo. En el Cuaderno se revisan como los ejercicios.
function aperturasEnOrden() {
  return [...aperturas()].sort((x, y) => (x.color === y.color ? 0 : x.color === 'white' ? -1 : 1) || (x.padre_id ? 1 : 0) - (y.padre_id ? 1 : 0) || (x.orden ?? 0) - (y.orden ?? 0));
}
function filasTramos() {
  const m = tarjetasPorClave(), vistos = new Set(), filas = [];
  for (const a of aperturasEnOrden()) for (const l of [...(a.lineas || [])].sort((x, y) => (x.tipo === 'principal' ? 0 : 1) - (y.tipo === 'principal' ? 0 : 1))) {
    for (const tr of tramosConTarjeta(a, l, m)) {
      if (!tr.t || vistos.has(tr.t.id)) continue;
      vistos.add(tr.t.id);
      const titulo = `${l.tipo === 'trampa' ? '⚠' : `${tr.n}/${tr.de}`} · ${l.nombre || tipoLinea(a, l)} · ${textoTramo(tr)}`;
      filas.push({ x: { ...tr.t, revisada_en: tr.t.datos?.revisada_en || null }, tipo: 'tramo', motivo: a.nombre, titulo, href: `#/tramo/${tr.t.id}`,
        texto: [a.nombre, l.nombre, tipoLinea(a, l), titulo, a.color === 'white' ? 'blancas' : 'negras'].join(' ') });
    }
  }
  return filas;
}

// Un tramo, como la tarjeta de un ejercicio: su posición, sus jugadas con su porqué, practicarlo y revisarlo
function vTramo(v, id) {
  const t = D.obtener('tarjetas', id), ln = t && lineaDeTarjeta(t);
  if (!ln?.tramo) return ir('#/cuaderno-lista/tramos');
  const { a, l, ej, tramo } = ln, color = colorLinea(a, l);
  const otras = [];
  for (const b of aperturasEnOrden()) for (const x of b.lineas || []) if (x.id !== l.id && tramosDe(b, x, leerRO(x.pgn)).some(tr => tr.clave === tramo.clave)) otras.push([b, x]);
  const rev = { id: t.id, revisada_en: t.datos?.revisada_en || null };
  const [c, est] = estadoTramo(t), n = estudioDe(t.id).total;
  v.innerHTML = `
    <div class="cab-vista"><a href="#/linea/${a.id}?l=${l.id}" class="btn-ico" aria-label="Volver">${ico('atras')}</a><h1 class="oculto">Tramo</h1></div>
    <p class="ej-tema"><span class="pastilla-tema" style="--c:var(--s-re)"><i></i>${a.color === 'white' ? '♔' : '♚'} ${esc(a.nombre)}</span></p>
    <div class="ej-solo"><article class="tarjeta ej-limpia tramo-solo">
      <div class="ej-cab"><b>${esc(l.nombre || tipoLinea(a, l))}</b><small>${l.tipo === 'trampa' ? 'Celada' : `Tramo ${tramo.n} de ${tramo.de}`} · tus ${textoTramo(tramo)} · <span class="tramo-est ${c}">${est}</span>${n ? ` · practicado ${vecesTxt(n)}` : ''}</small></div>
      <div class="visor" id="tr-visor"></div>
      <p class="toca-ver"><span class="tv-abrir">Toca el tablero para ver las jugadas del tramo</span><span class="tv-cerrar">Toca el tablero para recogerlas</span></p>
      ${l.nota ? `<p class="tramo-idea"><b>La idea de la línea:</b> ${F.conFuentes(l.nota)}</p>` : ''}
      <div class="fila-btn"><a class="btn primario peq" href="#/repaso?linea=${t.id}&volver=${encodeURIComponent('#/tramo/' + t.id)}">${ico('entrenar', 'peq')} Practicar</a>
        <span class="fila-rev">${botonRevisada(rev)}</span>
        <a class="btn peq" href="#/linea/${a.id}?l=${l.id}">Ver la línea</a>
        ${l.tipo !== 'trampa' ? `<a class="btn peq" href="#/jugar?de=linea&ap=${a.id}&l=${l.id}&n=${tramo.hasta}" title="Práctica: no cuenta para tu Elo">${ico('motor', 'peq')} Seguir contra Stockfish</a>` : ''}</div>
    </article></div>
    ${otras.length ? `<p class="nota tramo-otras">Este tramo es el mismo en ${otras.length === 1 ? 'otra línea' : `otras ${otras.length} líneas`} (una sola tarjeta; sus comentarios salen de la primera):</p>
      <div class="lista">${otras.map(([b, x]) => `<a class="fila-c" href="#/linea/${b.id}?l=${x.id}"><span class="fila-txt"><b>${esc(x.nombre || tipoLinea(b, x))}</b><small>${esc(b.nombre)}</small></span>${ico('flecha', 'peq')}</a>`).join('')}</div>` : ''}`;
  // El tablero: en la posición del tramo; al tocarlo, sus jugadas (hasta el final del tramo)
  const vis = crearVisor(v.querySelector('#tr-visor'), { ...ej, jugadas: ej.jugadas.slice(0, tramo.hasta) }, { orientacion: color, ply: tramo.desde, plegable: true, botonLichess: true });
  limpiezas.push(vis.cerrar);
  montarRevisada(v, rev, x => revisarTramo(t, x.revisada_en));
}

// «clavadas» encuentra «Clavada», «clásicas» «Clásica», «mates» «Mate»; varias palabras, todas
const variantes = w => [...new Set([w, w.replace(/es$/, ''), w.replace(/s$/, '')])].filter(x => x.length >= 3 || x === w);
const encajaBusqueda = (texto, q) => { const t = norm(texto); return norm(q).split(/\s+/).filter(Boolean).every(w => variantes(w).some(x => t.includes(x))); };
function vCuadernoLista(v, tipo, q) {
  if (!LISTAS_CU[tipo]) return ir('#/cuaderno');
  const { f, veces, pasa } = estadoCuaderno(q);
  const todas = filasCuaderno(tipo).filter(r => pasa(r.x));
  // Una línea por ejercicio: número, motivo, nombre y, en columnas fijas, [5×] practicada y ✓ revisada
  const estado = r => { const n = veces(r.tipo, r.x.id);
    return `<span class="cl-est"><span>${n ? `<i class="cl-px" title="Practicada ${n} ${n === 1 ? 'vez' : 'veces'}">${n}×</i>` : ''}</span><span>${r.x.revisada_en ? `<i class="cl-ok" title="Revisada el ${esc(fechaLarga(r.x.revisada_en))}">${ico('check', 'peq')}</i>` : ''}</span></span>`; };
  const enlace = k => `#/cuaderno-lista/${tipo}${k === 'todo' ? '' : '?f=' + k}`;
  v.innerHTML = `
    <div class="cab-vista"><a href="#/cuaderno${f === 'todo' ? '' : '?f=' + f}" class="btn-ico" aria-label="Volver">${ico('atras')}</a><h1>${LISTAS_CU[tipo]}</h1><span class="cl-cuenta" id="cl-cuenta"></span></div>
    <label class="buscador">${ico('buscar')}<input type="search" id="cl-buscar" placeholder="Buscar: clavada, mates, mi apertura, clásica…" value="${esc(q.get('q') || '')}"></label>
    <nav class="segmento cu-filtros">${FILTROS_CU.map(([k, t]) => `<a href="${enlace(k)}" class="${k === f ? 'on' : ''}">${t}</a>`).join('')}</nav>
    <p class="cl-leyenda"><span><i class="cl-px">5×</i> practicada 5 veces</span><span><i class="cl-ok">${ico('check', 'peq')}</i> revisada</span></p>
    <div class="lista cl-lista" id="cl-lista">${todas.map((r, i) => `<a class="cl-fila" href="${r.href}" data-i="${i}"><span class="cl-n"></span><span class="cl-t">${r.origen ? `<i class="ej-orig" title="${r.origen === 'M' ? 'De una partida modelo' : 'De una partida tuya'}">${r.origen}</i>` : ''}<b>${esc(r.motivo)}</b> · ${esc(r.titulo)}</span>${estado(r)}${ico('flecha', 'peq')}</a>`).join('')}</div>
    <p class="nada peq" id="cl-nada" hidden>Nada con esta búsqueda.</p>
    <div class="cl-carril" id="cl-carril" hidden><span class="cl-pomo"></span><span class="cl-burbuja" hidden></span></div>`;
  const filas = [...v.querySelectorAll('.cl-fila')];
  const cuenta = () => {
    const vis = filas.filter(x => !x.hidden), rev = vis.filter(x => todas[+x.dataset.i].x.revisada_en).length;
    vis.forEach((x, k) => { x.querySelector('.cl-n').textContent = k + 1; });   // numeradas según lo que ves
    v.querySelector('#cl-cuenta').textContent = `${vis.length} · ${rev} ${rev === 1 ? 'revisado' : 'revisados'}`;
    v.querySelector('#cl-nada').hidden = !!vis.length;
    carril.actualizar();
  };
  const caja = v.querySelector('#cl-buscar');
  const filtrar = () => {
    const t = caja.value.trim();
    filas.forEach(x => { x.hidden = !!t && !encajaBusqueda(todas[+x.dataset.i].texto, t); });
    const u = new URLSearchParams(q); if (t) u.set('q', t); else u.delete('q');
    cambiarDireccion(`#/cuaderno-lista/${tipo}${u.toString() ? '?' + u : ''}`);
    cuenta();
  };
  const carril = montarCarril(v.querySelector('#cl-carril'), v.querySelector('#cl-lista'), el => { const r = todas[+el.dataset.i]; return r.motivo; });
  caja.addEventListener('input', filtrar);
  filtrar();
}
// Barra para recorrer una lista larga con el dedo: arrastras el tirador y la página baja o sube;
// mientras arrastras, una burbuja dice dónde estás («17 de 60 · Enfilada»).
function montarCarril(carrilEl, listaEl, etiqueta) {
  const pomo = carrilEl.querySelector('.cl-pomo'), burbuja = carrilEl.querySelector('.cl-burbuja');
  let arrastrando = false;
  const visibles = () => [...listaEl.children].filter(x => !x.hidden);
  const rango = () => { const r = listaEl.getBoundingClientRect(), y0 = r.top + scrollY - 80; return { y0, alto: Math.max(1, r.height - innerHeight + 160) }; };
  const pintar = () => {
    if (carrilEl.hidden) return;
    carrilEl.style.top = Math.max(80, listaEl.getBoundingClientRect().top) + 'px';   // empieza donde empieza la lista
    const { y0, alto } = rango(), t = Math.min(1, Math.max(0, (scrollY - y0) / alto));
    const h = carrilEl.clientHeight - pomo.offsetHeight;
    pomo.style.transform = `translateY(${t * h}px)`;
    burbuja.style.transform = `translateY(${t * h}px)`;
    if (arrastrando) {
      const vis = visibles(), y = innerHeight * 0.4;
      const el = vis.find(x => x.getBoundingClientRect().bottom > y) || vis[vis.length - 1];
      if (el) { burbuja.innerHTML = `<small>${vis.indexOf(el) + 1} de ${vis.length}</small><b>${esc(etiqueta(el))}</b>`; burbuja.hidden = false; }
    }
  };
  const irA = clientY => {
    const r = carrilEl.getBoundingClientRect(), t = Math.min(1, Math.max(0, (clientY - r.top - pomo.offsetHeight / 2) / (r.height - pomo.offsetHeight)));
    const { y0, alto } = rango();
    scrollTo(0, y0 + t * alto);
  };
  carrilEl.addEventListener('pointerdown', e => { arrastrando = true; carrilEl.setPointerCapture(e.pointerId); carrilEl.classList.add('activo'); irA(e.clientY); e.preventDefault(); });
  carrilEl.addEventListener('pointermove', e => { if (arrastrando) irA(e.clientY); });
  const soltar = () => { arrastrando = false; burbuja.hidden = true; carrilEl.classList.remove('activo'); };
  carrilEl.addEventListener('pointerup', soltar); carrilEl.addEventListener('pointercancel', soltar);
  const alDesplazar = () => { if (!carrilEl.isConnected) return removeEventListener('scroll', alDesplazar); requestAnimationFrame(pintar); };
  addEventListener('scroll', alDesplazar, { passive: true });
  return { actualizar() { carrilEl.hidden = visibles().length < 25; pintar(); } };
}

function vBiblioteca(v, id, q) {
  if (id) return vBiblioItem(v, id);
  const bloquesB = [...new Set(BIBLIOTECA.map(x => x.bloque))];
  const enCuaderno = BIBLIOTECA.filter(fichaDeBiblio).length;
  const nLibros = F.libros().length, nApuntes = clasesConApuntes().length;
  v.innerHTML = `
    <div class="cab-vista"><a href="#/conceptos" class="btn-ico">${ico('atras')}</a><h1>Biblioteca</h1></div>
    <p class="intro">${BIBLIOTECA.length} fichas de teoría de serie · ${enCuaderno} ya en tu cuaderno. Las demás están en reserva: aparecen al activar su tema o con «Añadir a mi cuaderno».</p>
    <a class="tarjeta enlace-libros" href="#/libros"><span class="el-ico">${ico('libro')}</span>
      <span><b>Libros</b><small>${nLibros ? `${nLibros} ${nLibros === 1 ? 'libro' : 'libros'} · ` : ''}Tu bibliografía, con su índice y capítulos</small></span>${ico('flecha', 'peq')}</a>
    <a class="tarjeta enlace-libros" href="#/apuntes"><span class="el-ico">${ico('clases')}</span>
      <span><b>Apuntes de clase</b><small>${nApuntes ? `${nApuntes} ${nApuntes === 1 ? 'clase' : 'clases'} · ` : ''}La guía de estudio de cada clase, con sus tableros</small></span>${ico('flecha', 'peq')}</a>
    <label class="buscador">${ico('buscar')}<input type="search" id="b-buscar" placeholder="Filtrar: clavada, peón pasado…" value="${esc(q.get('q') || '')}"></label>
    ${bloquesB.map(nb => {
      const items = BIBLIOTECA.filter(x => x.bloque === nb);
      const temas = [...new Set(items.map(x => x.tema))];
      return `<section class="b-bloque" style="--c:${colorBiblio(items[0])}">
        <h2 class="b-tit"><span class="bl-ico">${ico((ESTILO_CATALOGO[nb] || [, 'libro'])[1])}</span>${esc(nb)}</h2>
        ${temas.map(tm => `<h3 class="sec">${esc(tm)}</h3><div class="lista">${items.filter(x => x.tema === tm).map(it => {
          const c = fichaDeBiblio(it);
          const est = c ? estadoFicha(c, 'En tu cuaderno') : '<span class="estado reserva">En reserva</span>';
          return `<a class="fila-c b-fila" href="${c ? '#/concepto/' + c.id : '#/biblioteca/' + it.id}" data-t="${esc(norm([it.titulo, it.en, it.principio, (it.alias || []).join(' ')].join(' ')))}">
            <span class="punto" style="--c:${colorBiblio(it)}"></span>
            <span class="fila-txt"><b>${it.maestro ? '★ ' : ''}${esc(it.titulo)}</b><small>${esc(it.principio)}</small></span>${est}</a>`;
        }).join('')}</div>`).join('')}
      </section>`;
    }).join('')}`;
  const inp = v.querySelector('#b-buscar');
  const filtrar = () => {
    const t = norm(inp.value.trim());
    v.querySelectorAll('.b-fila').forEach(f => { f.hidden = t && !f.dataset.t.includes(t); });
    v.querySelectorAll('.b-bloque .lista').forEach(l => { const s = l.previousElementSibling; const vis = [...l.children].some(f => !f.hidden); l.hidden = !vis; s.hidden = !vis; });
    v.querySelectorAll('.b-bloque').forEach(s => { s.hidden = ![...s.querySelectorAll('.b-fila')].some(f => !f.hidden); });
  };
  inp.addEventListener('input', filtrar);
  filtrar();
}

function vBiblioItem(v, id) {
  const it = biblioItem(id);
  if (!it) return ir('#/biblioteca');
  const c = fichaDeBiblio(it);
  if (c) return ir('#/concepto/' + c.id);       // ya está en tu cuaderno: se abre tu ficha
  const mapa = terminos();
  v.innerHTML = `
    <div class="cab-vista"><a href="#/biblioteca" class="btn-ico" aria-label="Volver">${ico('atras')}</a><span class="hueco"></span></div>
    <article class="ficha" style="--c:${colorBiblio(it)}">
      <div class="etqs">
        <span class="etq-bloque">${esc(it.bloque)} · ${esc(it.tema)}</span>
        <span class="estado reserva">En reserva</span>
        ${it.maestro ? '<span class="estado maestro">★ Principio del maestro</span>' : '<span class="estado mdp">Biblioteca MdP</span>'}
      </div>
      <h1 class="ficha-tit">${esc(it.titulo)}</h1>
      ${it.en ? `<p class="ficha-en"><span class="g-en">${esc(it.en)}</span> en inglés</p>` : ''}
      <blockquote class="principio">${esc(it.principio)}</blockquote>
      <div class="md">${enlazar(md(it.explicacion), mapa, norm(it.titulo))}</div>
    </article>
    <div class="pista"><b>Pista para tu ejemplo</b><p>${esc(it.pista)}</p></div>
    ${it.lichess ? `<a class="tarjeta practicar" href="${esc(urlPractica(it.lichess))}" target="_blank" rel="noopener">${ico('entrenar')}<span><b>Practicar en Lichess</b><small>${esc(textoPractica(it.lichess))}</small></span>${ico('externo', 'peq')}</a>` : ''}
    <button class="btn primario ancho" id="anadir">${ico('mas', 'peq')} Añadir a mi cuaderno</button>
    <p class="nota">Se activará el tema «${esc(it.tema)}» y aparecerán también sus otras fichas, translúcidas hasta que les añadas tu ejemplo.</p>`;
  v.querySelectorAll('.enl').forEach(bt => bt.addEventListener('click', () => abrirTermino(bt.dataset.k, mapa)));
  v.querySelector('#anadir').addEventListener('click', async e => {
    e.target.disabled = true;
    const f = await anadirDeBiblioteca(it);
    aviso('Añadida a tu cuaderno. Ahora créale tu ejemplo en el tablero.');
    ir(f ? '#/concepto/' + f.id : '#/conceptos');
  });
}

// =====================================================================
//  FASE 2 · REPASO, PROGRESO, TÉCNICAS Y PREGUNTAS PARA EL MAESTRO
// =====================================================================
const tarjetas = () => D.lista('tarjetas');
const conceptoElegible = c => c.origen !== 'mdp' || ejemplosDe(c.id).length > 0;   // las translúcidas no entran
// Huella de un ejercicio: la posición de la pregunta (sin contadores) y la jugada solución.
// Dos ejercicios con la misma huella son el mismo: comparten tarjeta, identificador y progreso.
const fenClave = f => String(f || '').split(' ').slice(0, 4).join(' ');
// (se recuerda mientras el ejercicio no cambie: con miles, leerlos todos en cada repaso se notaba)
const huellasEj = new Map();
function huellaEjercicio(tipo, fila) {
  const firma = `${tipo}|${fila.ply_pregunta || 0}|${fila.fen_inicial || ''}|${fila.pgn || ''}`, antes = huellasEj.get(fila.id);
  if (antes?.firma === firma) return antes.h;
  const h = calcularHuella(tipo, fila);
  huellasEj.set(fila.id, { firma, h });
  return h;
}
function calcularHuella(tipo, fila) {
  const ej = leerRO(fila.pgn || (tipo === 'ejemplo' ? `[FEN "${fila.fen_inicial}"]` : ''));   // ya leído: no se vuelve a reproducir
  if (!ej || !ej.jugadas.length) return null;
  const k = tipo === 'ejemplo' ? Math.max(0, Math.min(fila.ply_pregunta || 0, ej.jugadas.length - 1)) : 0;
  return fenClave(fenDe(ej, k)) + ' ' + ej.jugadas[k].uci;
}
function ejemploDeFila(e) { try { return dePgn(e.pgn || `[FEN "${e.fen_inicial}"]`); } catch (err) { return null; } }
// El ejercicio de un momento, con la jugada del rival de antes delante (si la partida la tiene y
// casa con la posición del momento). antes: 1 si se añadió, 0 si no (posición suelta)
function conJugadaRival(ej, ejP, ply) {
  const j = ply > 0 && ejP?.jugadas[ply - 1];
  const pos = f => String(f || '').split(' ').slice(0, 4).join(' ');
  if (!j || !ej?.jugadas.length || pos(j.fen) !== pos(ej.fen0)) return { ej, antes: 0 };
  // las 3 jugadas de antes (6 medias), para poder mirarlas con ‹ ›; la última del rival lleva el comentario
  const n = Math.min(6, ply), k0 = ply - n;
  const fen0 = k0 > 0 ? ejP.jugadas[k0 - 1].fen : ejP.fen0;
  const previas = ejP.jugadas.slice(k0, ply).map((x, i) => ({ san: x.san, uci: x.uci, fen: x.fen, comentario: i === n - 1 ? ej.comentario0 || '' : '', formas: [] }));
  return { ej: { ...ej, fen0, comentario0: '', jugadas: [...previas, ...ej.jugadas] }, antes: n };
}
// CALCULAR: cuántas jugadas tuyas hay desde la pregunta hasta el final del ejercicio
const tuyasDesde = (ej, preg) => Math.ceil((ej.jugadas.length - preg) / 2);
function jugadasTuyas(t) {
  const fila = t.tipo === 'ejemplo' ? D.obtener('ejemplos', t.ref_id) : t.tipo === 'momento' ? D.obtener('momentos', t.ref_id) : null;
  const ej = fila && leerRO(fila.pgn);
  return ej?.jugadas.length ? tuyasDesde(ej, t.tipo === 'ejemplo' ? Math.min(fila.ply_pregunta || 0, ej.jugadas.length - 1) : 0) : 0;
}
const textoCalculable = n => (n < 2 ? '' : n <= 4 ? `${n} jugadas tuyas: se puede calcular.` : `${n} jugadas tuyas: cálculo largo, de nivel alto.`);
// Previsualizar: cuántas jugadas enteras (la tuya y la del rival) hay antes de la pregunta de un ejercicio
const MAX_CALCULO = 3, MAX_VARIANTE = 4;   // «4» es «4 o más»
function jugadasAntes(t) {
  if (t.tipo === 'ejemplo') return Math.floor((D.obtener('ejemplos', t.ref_id)?.ply_pregunta || 0) / 2);
  const x = t.tipo === 'momento' && momentoDeTarjeta(t);
  return x && conJugadaRival(x.ej, leerRO(x.p.pgn), x.m.ply).antes ? Math.floor(x.m.ply / 2) : 0;
}
function momentoDeTarjeta(t) {
  if (t?._momento) return t._momento;   // un error de Lichess que practicas sin convertirlo
  if (!t || t.tipo !== 'momento') return null;
  const m = D.obtener('momentos', t.ref_id), p = m && D.obtener('partidas', m.partida_id);
  if (!p || !m.pgn || !leerRO(m.pgn)) return null;
  let copia = null;   // ej: la copia para el tablero, solo cuando se pide (contar momentos no la necesita)
  return { m, p, get ej() { return (copia ??= leerPgn(m.pgn)); } };
}
function fichaDeTarjeta(t) {
  if (t.tipo === 'linea') return null;
  if (t.tipo === 'momento') { const m = D.obtener('momentos', t.ref_id); return m?.concepto_id ? D.obtener('conceptos', m.concepto_id) : null; }
  if (t.tipo === 'concepto') return D.obtener('conceptos', t.ref_id);
  const e = D.obtener('ejemplos', t.ref_id);
  return e && D.obtener('conceptos', e.concepto_id);
}
const deLaFicha = (r, c) => (r.tipo === 'ejemplo' && enFicha(D.obtener('ejemplos', r.ref_id), c.id)) || (r.tipo === 'momento' && enFicha(D.obtener('momentos', r.ref_id), c.id));
const tarjetasDeFicha = c => tarjetas().filter(t => (t.tipo === 'concepto' && t.ref_id === c.id) || deLaFicha(t, c) || (t.datos?.refs || []).some(r => deLaFicha(r, c)));
// Procedencias de una tarjeta compartida, menos la que se está mostrando
function tambienEn(t) {
  const otras = (t.datos?.refs || []).filter(r => !(r.tipo === t.tipo && r.ref_id === t.ref_id));
  const txt = otras.map(r => {
    if (r.tipo === 'ejemplo') { const e = D.obtener('ejemplos', r.ref_id), c = e && D.obtener('conceptos', e.concepto_id); return c ? `<a href="#/concepto/${c.id}">ficha ${esc(c.titulo)}</a>` : ''; }
    const m = D.obtener('momentos', r.ref_id), p = m && D.obtener('partidas', m.partida_id);
    if (!p) return '';
    return esModelo(p) ? `<a href="#/partida/${p.id}?ply=${m.ply + 1}">${jugadoresHtml(p, { enlaces: false })}${anioPgn(cabecerasPgn(p.pgn)) ? ', ' + anioPgn(cabecerasPgn(p.pgn)) : ''}</a>` : `<a href="#/partida/${p.id}">tu partida contra ${esc(p.rival || 'tu rival')}</a>`;
  }).filter(Boolean);
  return txt.length ? ` · También en: ${txt.join(', ')}` : '';
}
// Tema de una tarjeta, para que una tanda no se concentre en uno solo
function temaDeTarjeta(t) {
  if (t.tipo === 'linea') { const r = lineaDeTarjeta(t, true); return 'ap:' + (r ? r.a.id : '?'); }
  if (t.tipo === 'momento') { const m = D.obtener('momentos', t.ref_id); return m?.concepto_id ? 'c:' + m.concepto_id : 'p:' + (m?.partida_id || '?'); }
  return 'c:' + (fichaDeTarjeta(t)?.id || '?');
}
const diasRepasados = () => [...estudioPorDia().keys()];   // la racha: días en que estudiaste algo (repaso, Woodpecker, repeticiones…)

// Crea (sin duplicar) las tarjetas de tus fichas y de tus ejemplos marcados como ejercicio
// Solo se recalcula si ha cambiado algo de lo que sale una tarjeta (antes se rehacía al
// abrir Inicio, Progreso o una apertura, y eso frenaba la app).
let preparando = null, huellaPreparada = '';
const huellaTarjetas = () => ['conceptos', 'ejemplos', 'momentos', 'partidas', 'repertorio', 'tarjetas', 'bloques', 'ajustes']
  .map(t => { const l = D.lista(t); return l.length + '@' + l.reduce((m, f) => (String(f.editado_en || '') > m ? String(f.editado_en || '') : m), ''); }).join('|');
function prepararTarjetas() {
  if (preparando) return preparando;
  const h = huellaTarjetas();
  if (h === huellaPreparada) return Promise.resolve();
  // .finally libera el bloqueo siempre, aunque no haya nada que preparar
  // La huella se toma ANTES de preparar: si mientras tanto llega algo nuevo (una copia restaurada,
  // la sincronización), la próxima vez se vuelve a preparar en vez de darlo por hecho.
  preparando = crearTarjetasQueFalten().then(() => { huellaPreparada = h; }).finally(() => { preparando = null; });
  return preparando;
}
// De un tirón, con miles de ejercicios, la app se quedaba parada al abrirla: se hace a ratitos, y si mientras
// tanto llega algo nuevo (la sincronización, una copia), se empieza otra vez para no trabajar con datos a medias.
const fuentesTarjetas = D.recordar(['conceptos', 'ejemplos', 'momentos', 'partidas', 'repertorio', 'bloques'], () => ({}));
async function crearTarjetasQueFalten(intento = 1) {
    try {
      const alEmpezar = fuentesTarjetas();
      let desde = performance.now();
      const respiro = async () => { if (performance.now() - desde < 12 || document.hidden) return; await new Promise(r => setTimeout(r)); desde = performance.now(); };
      const hoy = R.hoyISO();
      const quiero = new Map();
      for (const c of conceptos()) if (conceptoElegible(c)) quiero.set(await idDeterminista(`${usuario.id}:concepto:${c.id}`), { tipo: 'concepto', ref_id: c.id });
      // Ejercicios de las fichas y momentos de partidas (tuyas y modelo). Si varios son
      // el mismo ejercicio (misma huella), comparten una sola tarjeta con todas sus procedencias.
      const ejercicios = [];
      for (const e of D.lista('ejemplos')) {
        if (!e.es_ejercicio || !D.obtener('conceptos', e.concepto_id)) continue;
        await respiro();
        const ej = leerRO(e.pgn || `[FEN "${e.fen_inicial}"]`);
        if (ej && sirveDeEjercicio(ej) && ej.jugadas.length > (e.ply_pregunta || 0))
          ejercicios.push({ id: await idDeterminista(`${usuario.id}:ejemplo:${e.id}`), tipo: 'ejemplo', ref_id: e.id, huella: huellaEjercicio('ejemplo', e) });
      }
      for (const m of D.lista('momentos')) {
        if (m.es_ejercicio && D.obtener('partidas', m.partida_id) && leerRO(m.pgn)?.jugadas.length)
          ejercicios.push({ id: await idDeterminista(`${usuario.id}:momento:${m.id}`), tipo: 'momento', ref_id: m.id, huella: huellaEjercicio('momento', m) });
      }
      // Un momento crítico que repite un ejercicio que ya tienes (misma posición y misma solución)
      // se une a él. Los ejemplos de una ficha no se unen entre sí: «Duplicar» crea a propósito
      // el mismo arranque con otra respuesta del rival. Y nunca se unen dos tarjetas con historia
      // propia, para no perder progreso.
      const historia = x => { const t = D.obtener('tarjetas', x.id); return t ? (t.aciertos || 0) + (t.fallos || 0) + (t.ultimo_resultado ? 1 : 0) : 0; };
      const ejPorHuella = new Map(), momPorHuella = new Map();
      for (const x of ejercicios) {
        const mapa = x.tipo === 'ejemplo' ? ejPorHuella : momPorHuella;
        if (!x.huella) { quiero.set(x.id, { tipo: x.tipo, ref_id: x.ref_id, refs: null }); continue; }
        if (!mapa.has(x.huella)) mapa.set(x.huella, []);
        mapa.get(x.huella).push(x);
      }
      for (const ejs of ejPorHuella.values()) for (const x of ejs) quiero.set(x.id, { tipo: x.tipo, ref_id: x.ref_id, refs: null });
      for (const [h, moms] of momPorHuella) {
        const ejs = ejPorHuella.get(h) || [];
        const base = [...ejs].sort((a, b) => historia(b) - historia(a))[0] || [...moms].sort((a, b) => historia(b) - historia(a))[0];
        const grupo = [base, ...moms.filter(x => x !== base)];
        if (grupo.filter(x => historia(x) > 0).length > 1) {   // varias con progreso propio: se quedan separadas
          for (const x of moms) quiero.set(x.id, { tipo: x.tipo, ref_id: x.ref_id, refs: null });
          continue;
        }
        quiero.set(base.id, { tipo: base.tipo, ref_id: base.ref_id, refs: grupo.length > 1 ? grupo.map(x => ({ tipo: x.tipo, ref_id: x.ref_id })) : null });
      }
      // Los tramos de tus líneas: una tarjeta por tramo, y una sola si varias líneas lo comparten
      // (de ella salen los comentarios de su primera línea: la principal y las madres van antes).
      // El id sale de las jugadas: es el mismo en todos tus dispositivos, y si un tramo desaparece
      // al editar y vuelve, vuelve con su historial.
      const porClave = new Map();
      const orden = [...aperturas()].sort((x, y) => (x.padre_id ? 1 : 0) - (y.padre_id ? 1 : 0) || (x.orden ?? 0) - (y.orden ?? 0));
      for (const a of orden) {
        for (const l of [...(a.lineas || [])].sort((x, y) => (x.tipo === 'principal' ? 0 : 1) - (y.tipo === 'principal' ? 0 : 1))) {
          await respiro();
          for (const tr of tramosDe(a, l, leerRO(l.pgn))) if (!porClave.has(tr.clave)) porClave.set(tr.clave, { ref_id: l.id, ply: tr.desde });
        }
      }
      for (const [clave, x] of porClave) quiero.set(await idDeterminista(`${usuario.id}:tramo:${clave}`), { tipo: 'linea', ...x, clave });
      if (intento < 4 && fuentesTarjetas() !== alEmpezar) return crearTarjetasQueFalten(intento + 1);
      const nuevas = [];
      for (const [id, { refs = null, clave = null, ply = 0, ...x }] of quiero) {
        const t = D.obtenerAunBorrado('tarjetas', id);
        if (!t) { nuevas.push({ id, ...x, ply, facilidad: 2.5, intervalo_dias: 0, repeticiones: 0, proxima: hoy, aciertos: 0, fallos: 0, datos: refs ? { refs } : clave ? { clave } : {} }); continue; }
        let cambia = false;
        if (t.borrado_en) { t.borrado_en = null; cambia = true; }
        if (JSON.stringify(t.datos?.refs || null) !== JSON.stringify(refs)) {   // procedencias del ejercicio
          t.datos = { ...(t.datos || {}) };
          if (refs) t.datos.refs = refs; else delete t.datos.refs;
          cambia = true;
        }
        if (clave && (t.ref_id !== x.ref_id || t.ply !== ply || t.datos?.clave !== clave)) {   // tramo: su línea de referencia
          t.ref_id = x.ref_id; t.ply = ply; t.datos = { ...(t.datos || {}), clave }; cambia = true;
        }
        if (cambia) await D.guardar('tarjetas', t);
      }
      if (nuevas.length) await D.guardarVarios('tarjetas', nuevas);
      await heredarHistorial(quiero);
      await revisarTramosDeLineasRevisadas();
      for (const t of tarjetas()) if (!quiero.has(t.id)) await D.borrar('tarjetas', t.id);
    } catch (e) { console.error(e); }
}

// REVISADA en los tramos: se guarda en su tarjeta (datos.revisada_en). Una línea está revisada
// cuando lo están todos sus tramos (se calcula al marcar o quitar uno); marcar la línea entera
// marca sus tramos. Si editas la línea, sigue revisada, como todo en la app, y sus tramos nuevos también.
async function sincronizarRevisionLineas(claves) {
  const m = tarjetasPorClave();
  for (const a of aperturas()) {
    let cambia = false;
    for (const l of a.lineas || []) {
      const trs = tramosConTarjeta(a, l, m);
      if (!trs.length || !trs.some(tr => claves.has(tr.clave))) continue;
      const todos = trs.every(tr => tr.t?.datos?.revisada_en), r = todos ? (l.revisada_en || R.hoyISO()) : null;
      if ((l.revisada_en || null) !== r) { l.revisada_en = r; cambia = true; }
    }
    if (cambia) await D.guardar('repertorio', a);
  }
}
async function revisarTramo(t, fecha) {
  t.datos = { ...(t.datos || {}), revisada_en: fecha };
  await D.guardar('tarjetas', t);
  if (fecha) await estrenarTarjetas(t.id);
  await sincronizarRevisionLineas(new Set([t.datos.clave]));
}
async function revisarLinea(a, l) {   // tras marcar o quitar la línea: sus tramos igual
  const trs = tramosConTarjeta(a, l).filter(tr => tr.t);
  for (const tr of trs) if ((tr.t.datos?.revisada_en || null) !== (l.revisada_en || null)) {
    tr.t.datos = { ...(tr.t.datos || {}), revisada_en: l.revisada_en || null }; await D.guardar('tarjetas', tr.t);
    if (l.revisada_en) await estrenarTarjetas(tr.t.id);
  }
  await sincronizarRevisionLineas(new Set(trs.map(tr => tr.clave)));   // otras líneas que comparten tramos
}
async function revisarTramosDeLineasRevisadas() {   // una línea revisada: sus tramos también (los nuevos, al editarla)
  const m = tarjetasPorClave();
  for (const a of aperturas()) for (const l of a.lineas || []) if (l.revisada_en)
    for (const tr of tramosConTarjeta(a, l, m)) if (tr.t && !tr.t.datos?.revisada_en) { tr.t.datos = { ...(tr.t.datos || {}), revisada_en: l.revisada_en }; await D.guardar('tarjetas', tr.t); }
}

// HERENCIA DEL HISTORIAL. Una tarjeta de línea que deja de existir no se lleva su historial:
//  · las líneas enteras de antes de los tramos (6.10.0) lo dejan en el primer tramo de su línea;
//  · un tramo que desaparece (editas la línea, o cambia la forma de cortar) lo deja en el tramo
//    que ahora cubre sus mismas jugadas.
//  Calendario y aciertos se suman, con el calendario más prudente (el que antes vuelve); cada
//  jugada que fallabas va al tramo donde está ahora; lo que ya habías aprendido no vuelve a
//  enseñarse con flechas; la tarjeta vieja se borra y su registro cuenta en la nueva (datos.antes).
//  Cada tarjeta apunta de cuáles ha heredado (datos.de): así nunca hereda dos veces.
const RANGO_RES = { mal: 3, regular: 2, bien: 1 };
const conHistoria = v => !!(v.ultimo_resultado || v.repeticiones || v.aciertos || v.fallos || v.datos?.aprendida || v.datos?.revisada_en || Object.keys(v.datos?.dificiles || {}).length);
// Los tramos de la línea donde sigue estando lo de una tarjeta vieja (o nada)
function lineaHeredera(v) {
  const x = lineaPorId(v.ref_id);
  if (!v.datos?.clave) return x ? { ...x, desde: -1 } : null;   // línea entera: su primer tramo
  const previas = v.datos.clave.split('|')[1].split(' ').slice(0, v.ply);   // las jugadas de antes del tramo viejo
  const encaja = l => { const ej = leerRO(l.pgn); return ej && previas.every((san, k) => ej.jugadas[k]?.san === san); };
  if (x && encaja(x.l)) return { ...x, desde: v.ply };
  for (const a of aperturas()) for (const l of a.lineas || []) if (colorLinea(a, l) === v.datos.clave.split('|')[0] && encaja(l)) return { a, l, desde: v.ply };
  return null;
}
async function heredarHistorial(quiero) {
  const viejas = tarjetas().filter(t => t.tipo === 'linea' && !quiero.has(t.id) && conHistoria(t));
  if (!viejas.length) return;
  const m = tarjetasPorClave(), cambiadas = new Set();
  const de = (t, id) => (t.datos?.de || []).includes(id);
  const marcar = (t, id) => { t.datos = { ...(t.datos || {}), de: [...(t.datos?.de || []), id] }; cambiadas.add(t); };
  for (const v of viejas) {
    const x = lineaHeredera(v), trs = x ? tramosConTarjeta(x.a, x.l, m) : [];
    const t = x && (x.desde < 0 ? trs[0] : trs.find(tr => tr.desde <= x.desde && x.desde < tr.hasta) || trs.find(tr => tr.desde >= x.desde))?.t;
    if (!t || t.id === v.id) continue;
    const nueva = !de(t, v.id);
    if (nueva) {
      const primera = !(t.datos?.antes || []).length && !t.ultimo_resultado;
      if (v.ultimo_resultado || v.repeticiones) {
        if (primera) Object.assign(t, { facilidad: v.facilidad, intervalo_dias: v.intervalo_dias, repeticiones: v.repeticiones, proxima: v.proxima, ultimo_resultado: v.ultimo_resultado });
        else {
          t.facilidad = Math.min(t.facilidad ?? 2.5, v.facilidad ?? 2.5);
          t.intervalo_dias = Math.min(t.intervalo_dias ?? 0, v.intervalo_dias ?? 0);
          t.repeticiones = Math.max(t.repeticiones || 0, v.repeticiones || 0);
          if (v.proxima && (!t.proxima || v.proxima < t.proxima)) t.proxima = v.proxima;
          if ((RANGO_RES[v.ultimo_resultado] || 0) > (RANGO_RES[t.ultimo_resultado] || 0)) t.ultimo_resultado = v.ultimo_resultado;
        }
        t.aciertos = (t.aciertos || 0) + (v.aciertos || 0); t.fallos = (t.fallos || 0) + (v.fallos || 0);
      }
      for (const k of ['aprendida', 'aprendidaEn', 'descubiertaEn', 'conocida']) if (v.datos?.[k] && !t.datos?.[k]) t.datos = { ...(t.datos || {}), [k]: v.datos[k] };
      t.datos = { ...(t.datos || {}), antes: [...new Set([...(t.datos?.antes || []), ...(v.datos?.antes || []), v.id])] };
      marcar(t, v.id);
    }
    // Las jugadas que fallabas, al tramo donde están ahora; y lo ya aprendido, sin flechas otra vez
    const tope = v.datos?.clave ? -1 : RP.limitePlies(x.a);
    for (const tr of trs) {
      if (!tr.t || (tr.t === t ? !nueva : de(tr.t, v.id))) continue;
      const fall = Object.entries(v.datos?.dificiles || {}).filter(([k]) => +k >= tr.desde && +k < tr.hasta);
      const conocida = tr.t !== t && v.datos?.aprendida && tr.desde < tope;
      if (!fall.length && !conocida) continue;
      const d = { ...(tr.t.datos || {}) }, f = { ...(d.dificiles || {}) };
      for (const [k, n] of fall) f[k] = (f[k] || 0) + n;
      if (fall.length) d.dificiles = f;
      if (conocida) d.conocida = true;
      tr.t.datos = d;
      if (tr.t !== t) marcar(tr.t, v.id);
    }
  }
  for (const t of cambiadas) await D.guardar('tarjetas', t);
}

// ---------------------------------------------------------------------
//  ESTUDIO: todo lo que trabajas, cuente o no para el repaso. Los repasos salen de
//  registro_repaso; el resto (cálculo «c», Woodpecker «w», desafío «d», repeticiones ×3/×5/×10 «r» y práctica «p»)
//  se apunta en tus ajustes, por día y por tarjeta. No toca el calendario de repaso
//  ni lo asimilado: solo suma.
// ---------------------------------------------------------------------
// Los tipos de estudio, en el orden en que se enseñan: [clave, nombre, en una frase]
const TIPOS_ESTUDIO = [['repaso', 'Tarjetas', 'tarjetas'], ['c', 'Cálculo', 'cálculo'], ['w', 'Woodpecker', 'Woodpecker'], ['d', 'Desafío', 'desafío'], ['r', 'Repeticiones', 'repeticiones'], ['p', 'Práctica', 'práctica']];
const desgloseEstudio = d => TIPOS_ESTUDIO.filter(([k]) => d[k]).map(([k, t]) => `${t} ${d[k]}`).join(' · ');
// enRepaso: además ha contado como repaso (6.45.1); «cr» lo apunta para no sumarlo dos veces
async function anotarEstudio(t, origen, res, enRepaso = false) {
  if (!t?.id || t._momento) return;   // un error de una partida que no has convertido: solo es mirar
  const e = ajustes().estudio || {}, hoy = R.hoyISO();
  const dias = { ...(e.dias || {}) }, d = { ...(dias[hoy] || {}) };
  d[origen] = (d[origen] || 0) + 1; if (enRepaso) d.cr = (d.cr || 0) + 1; dias[hoy] = d;
  for (const k of Object.keys(dias)) if (k < R.sumarDias(hoy, -400)) delete dias[k];
  const ts = { ...(e.tarjetas || {}) }, x = { ...(ts[t.id] || {}) };
  x[origen] = (x[origen] || 0) + 1; if (enRepaso) x.cr = (x.cr || 0) + 1; if (res === 'mal') x.mal = (x.mal || 0) + 1; x.u = hoy; ts[t.id] = x;
  await guardarAjustes({ estudio: { dias, tarjetas: ts } });
}
// Cuánto has estudiado una tarjeta: repasos (del historial) + lo demás
function estudioDe(id) {
  const h = historialPorTarjeta().get(id) || [], est = ajustes().estudio?.tarjetas || {};
  const x = {};   // lo de esta tarjeta y lo de las que heredó
  for (const k of [id, ...(D.obtener('tarjetas', id)?.datos?.antes || [])]) for (const [o, n] of Object.entries(est[k] || {})) if (typeof n === 'number') x[o] = (x[o] || 0) + n;
  const r = { repaso: Math.max(0, h.length - (x.cr || 0)), w: x.w || 0, r: x.r || 0, p: x.p || 0, c: x.c || 0, d: x.d || 0, mal: h.filter(y => y === 'mal').length + (x.mal || 0) };
  r.total = TIPOS_ESTUDIO.reduce((s, [k]) => s + r[k], 0);
  return r;
}
// Estudio por día: repasos + Woodpecker (los de antes, en «estudioExtra») + repeticiones + práctica
function estudioPorDia() {
  const m = new Map(), suma = (k, o, n) => { const d = m.get(k) || { repaso: 0, c: 0, w: 0, r: 0, p: 0, d: 0 }; d[o] += n; m.set(k, d); };
  for (const r of D.lista('registro_repaso')) if (!r.borrado_en) suma(R.hoyISO(new Date(r.fecha)), 'repaso', 1);
  for (const [k, n] of Object.entries(ajustes().estudioExtra || {})) suma(k, 'w', n);
  for (const [k, d] of Object.entries(ajustes().estudio?.dias || {})) { for (const o of ['c', 'w', 'r', 'p', 'd']) if (d[o]) suma(k, o, d[o]); if (d.cr) suma(k, 'repaso', -Math.min(d.cr, m.get(k)?.repaso || 0)); }
  for (const d of m.values()) d.total = TIPOS_ESTUDIO.reduce((s, [k]) => s + d[k], 0);
  return m;
}

// ¿Ya la has respondido hoy en tu repaso? Calcularla el mismo día no la adelanta otra vez
const respondidaHoy = id => { const hoy = R.hoyISO(); return D.lista('registro_repaso').some(r => r.tarjeta_id === id && !r.borrado_en && R.hoyISO(new Date(r.fecha)) === hoy); };
async function registrarRespuesta(t, res, calculada = false) {
  const antes = R.estadoTarjeta(t, historialPorTarjeta().get(t.id) || []);
  const nueva = R.planificar(t, res, R.hoyISO(), historialPorTarjeta().get(t.id) || [], calculada && !respondidaHoy(t.id));
  await D.guardar('tarjetas', nueva);
  await D.guardar('registro_repaso', { tarjeta_id: t.id, fecha: new Date().toISOString(), resultado: R.resultadoBD(res) });
  // La primera vez que queda asimilada se apunta cuánto estudio le ha costado (repasos + práctica)
  if (antes !== 'consolidada' && !nueva.datos?.asimiladaTras && R.estadoTarjeta(nueva, historialPorTarjeta().get(t.id) || []) === 'consolidada') {
    nueva.datos = { ...(nueva.datos || {}), asimiladaTras: estudioDe(t.id).total, asimiladaEn: R.hoyISO() };
    await D.guardar('tarjetas', nueva);
  }
  // El estado de la ficha y de la apertura sale siempre de tus repasos (se calcula al mostrarlo):
  // entrenar no reescribe la ficha ni la apertura, así no pisa lo que cambies en otro dispositivo
}

// ---------------------------------------------------------------------
//  Tarjeta «Repaso de hoy» para Inicio
// ---------------------------------------------------------------------
function tarjetaRepasoHoy() {
  const hoy = R.hoyISO(), ts = tarjetasRepaso();
  const n = ts.filter(t => R.tocaHoy(t, hoy)).length;
  const nuevas = ts.filter(R.esNueva).length, vistas = ts.length - nuevas;
  const ra = R.racha(diasRepasados());
  if (!tarjetas().length) return '';
  return `<div class="tarjeta repaso-hoy">
      <div class="rh-txt"><span class="etq">Repaso de hoy</span>
        <b id="rep-n">${n ? `${n} para repasar` : vistas ? '¡Al día!' : 'Para empezar'}</b>
        <small>${nuevas ? `${nuevas} ${nuevas === 1 ? 'nuevo' : 'nuevos'}${nuevas > 2 && vistas >= R.SESION_NORMAL ? ', de 2 en 2' : ''} · ` : ''}${ra ? `Racha: ${ra} ${ra === 1 ? 'día' : 'días seguidos'}` : 'Empieza hoy tu racha'}</small></div>
      <div class="rh-btn">
        <a class="btn primario" href="#/repaso?n=10">${ico('entrenar', 'peq')} Repasar 10</a>
        <a class="btn" href="#/repaso?n=5">${ico('rayo', 'peq')} Repasar 5</a>
        <a class="btn" href="#/repaso?explorar=1">✦ Explorar 3</a>
        <a class="btn" href="#/repaso?linea=auto">♞ 1 tramo</a>
        <a class="btn" href="#/repaso?serie=auto">♞ 1 línea</a>
      </div></div>`;
}

// ---------------------------------------------------------------------
//  CICLO WOODPECKER: el mismo bloque de ejercicios, vuelta tras vuelta, cada
//  vez más rápido. Es práctica: no cambia el calendario de tus tarjetas.
//  Se guarda en tus ajustes (se sincronizan): sin tablas nuevas.
//  ajustes.woodpecker = { ciclo: { nombre, ids, creado, vueltas: [{ n, fin, seg, bien, regular, mal, total }],
//                                  curso: { n, hechas: [ids], seg, bien, regular, mal } | null }, anteriores: [ciclos] }
// ---------------------------------------------------------------------
const wpDatos = () => ajustes().woodpecker || {};
const wpCiclo = () => wpDatos().ciclo || null;
const reloj = seg => { seg = Math.round(seg || 0); const h = Math.floor(seg / 3600), m = Math.floor(seg / 60) % 60, s = seg % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0'); };
const pctWp = x => (x && x.total ? Math.round((x.bien + x.regular) / x.total * 100) : null);
// Lo que se puede entrenar en un ciclo: los ejercicios de tus fichas (por bloque y tema),
// los momentos de tus partidas y las líneas de tus aperturas
function materialWoodpecker() {
  // Un ciclo lo eliges tú: entra todo, tenga tick o no (como practicar a mano). Es práctica: no toca tu calendario
  const bloques = new Map(), temas = new Map(), momentos = [];
  for (const t of tarjetas()) {
    if (t.tipo === 'momento') { if (momentoDeTarjeta(t)) momentos.push(t.id); continue; }
    if (t.tipo !== 'ejemplo' || !D.obtener('ejemplos', t.ref_id)) continue;
    const c = fichaDeTarjeta(t);
    if (!c) continue;
    if (!temas.has(c.id)) {
      const b = bloqueRaiz(c.bloque_id), kb = b ? b.id : 'bandeja';
      if (!bloques.has(kb)) bloques.set(kb, { k: kb, nombre: b ? b.nombre : 'Bandeja', temas: [] });
      const tema = { k: c.id, nombre: c.titulo, bloque: kb, ids: [] };
      temas.set(c.id, tema); bloques.get(kb).temas.push(tema);
    }
    temas.get(c.id).ids.push(t.id);
  }
  for (const b of bloques.values()) b.temas.sort((x, y) => compararFichas(D.obtener('conceptos', x.k), D.obtener('conceptos', y.k)));
  const aps = aperturas().map(a => {
    const m = tarjetasPorClave(), vistos = new Set(), lineas = [];   // cada tramo una vez, con la primera línea que lo tiene
    for (const l of a.lineas || []) for (const tr of tramosConTarjeta(a, l, m)) if (tr.t && !vistos.has(tr.t.id)) { vistos.add(tr.t.id); lineas.push({ l, t: tr.t, tr }); }
    return { a, lineas };
  }).filter(x => x.lineas.length);
  const nB = k => { const i = bloques_().findIndex(b => b.id === k); return i < 0 ? 999 : i; };
  return { bloques: [...bloques.values()].sort((x, y) => nB(x.k) - nB(y.k)), temas, momentos, aps };
}
const barajado = l => { l = [...l]; for (let k = l.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [l[k], l[j]] = [l[j], l[k]]; } return l; };
const wpUnidad = (c, n = c.ids.length) => (c.tipo === 'apertura' ? (n === 1 ? 'tramo' : 'tramos') : (n === 1 ? 'ejercicio' : 'ejercicios'));
// Líneas de una apertura ya recorridas en ciclos «por tandas»
const wpRecorridas = a => new Set((wpDatos().recorridos || {})[a.id] || []);
function tarjetaWoodpecker() {
  const c = wpCiclo();
  if (!c) return tarjetaReto('rayo', 'Ciclo Woodpecker', 'El mismo bloque, vuelta tras vuelta', 'Repites los mismos ejercicios, cada vez más rápido. No cambia tu repaso.', '<a class="btn primario" href="#/woodpecker">Preparar un ciclo</a>');
  const ult = c.vueltas.at(-1), cur = c.curso;
  return tarjetaReto('rayo', `Ciclo Woodpecker · ${esc(c.nombre)}`,
    cur ? `Vuelta ${cur.n}: ${cur.hechas.length} de ${c.ids.length}` : `Vuelta ${c.vueltas.length + 1} por empezar`,
    `${c.ids.length} ${wpUnidad(c)}${ult ? ` · Vuelta ${ult.n}: ${reloj(ult.seg)}, ${pctWp(ult)} % de aciertos` : ''}${cur ? ` · llevas ${reloj(cur.seg)}` : ''}`,
    `<a class="btn primario" href="#/repaso?wp=1">${cur ? 'Seguir la vuelta' : 'Empezar la vuelta'}</a><a class="btn" href="#/woodpecker">Ver el ciclo</a>`);
}
const WP_CUALES = [
  ['azar', 'Al azar', 'Las que toquen'],
  ['fallo', 'Las que más fallo', 'Primero las de más fallos'],
  ['nuevas', 'Sin entrenar', 'Las que aún no has hecho'],
  ['tandas', 'Por tandas', 'Recorre la apertura por partes'],
  ['elegir', 'Elegirlas yo', 'Marca las que quieras'],
];
function vWoodpecker(v) {
  const c = wpCiclo(), M = materialWoodpecker();
  const hay = M.temas.size || M.momentos.length || M.aps.length;
  // Lo que vas eligiendo en el formulario (se repinta solo esa parte)
  const f = { modo: M.temas.size ? 'bloque' : M.aps.length ? 'apertura' : 'partidas', bloque: '*', fuera: new Set(), porTema: 2,
    tema: [...M.temas.keys()][0], ap: M.aps[0]?.a.id, cuantas: 5, cuales: 'azar', elegidas: new Set() };
  const temasDeBloque = () => f.bloque === '*' ? [...M.temas.values()] : M.bloques.find(b => b.k === f.bloque)?.temas || [];
  const apSel = () => M.aps.find(x => x.a.id === f.ap);
  // El ciclo que saldría con lo elegido: { nombre, ids, tipo, recorrer }
  function propuesta() {
    if (f.modo === 'bloque') {
      const temas = temasDeBloque().filter(t => !f.fuera.has(t.k));
      const nom = f.bloque === '*' ? 'Todos los bloques' : M.bloques.find(b => b.k === f.bloque)?.nombre;
      return { tipo: 'bloque', nombre: `${nom} · ${f.porTema} por tema`, ids: barajado(temas.flatMap(t => barajado(t.ids).slice(0, f.porTema))), temas: temas.length };
    }
    if (f.modo === 'tema') { const t = M.temas.get(f.tema); return t ? { tipo: 'tema', nombre: t.nombre, ids: barajado(t.ids) } : null; }
    if (f.modo === 'partidas') return { tipo: 'partidas', nombre: 'Mis partidas', ids: barajado(M.momentos) };
    const x = apSel(); if (!x) return null;
    const n = f.cuantas || x.lineas.length, ls = x.lineas;
    let elegidas;
    if (f.cuales === 'elegir') elegidas = ls.filter(y => f.elegidas.has(y.t.id));
    else if (f.cuales === 'fallo') elegidas = ls.filter(y => y.t.fallos).sort((p, q) => q.t.fallos - p.t.fallos || (q.t.fallos / (q.t.aciertos + q.t.fallos)) - (p.t.fallos / (p.t.aciertos + p.t.fallos))).slice(0, n);
    else if (f.cuales === 'nuevas') elegidas = barajado(ls.filter(y => !y.t.ultimo_resultado)).slice(0, n);
    else if (f.cuales === 'tandas') { const hechas = wpRecorridas(x.a); elegidas = ls.filter(y => !hechas.has(y.t.id)).slice(0, n); }
    else elegidas = barajado(ls).slice(0, n);
    const ordenFijo = f.cuales === 'tandas' || f.cuales === 'elegir';
    const ids = (ordenFijo ? elegidas : barajado(elegidas)).map(y => y.t.id);
    const tanda = f.cuales === 'tandas' && n < ls.length ? ` · tanda ${Math.floor(wpRecorridas(x.a).size / n) + 1} de ${Math.ceil(ls.length / n)}` : '';
    const etq = { azar: 'al azar', fallo: 'las que más fallo', nuevas: 'sin entrenar', tandas: 'por tandas', elegir: 'elegidas' }[f.cuales];
    return { tipo: 'apertura', nombre: `${x.a.nombre} · ${ids.length} ${etq}${tanda}`, ids, recorrer: f.cuales === 'tandas' ? x.a.id : null };
  }
  const seg = (nombre, val, ops) => `<div class="segmento" data-campo="${nombre}">${ops.map(([k, t]) => `<button type="button" data-v="${k}" class="${String(val) === String(k) ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  function pintarForm() {
    const caja = v.querySelector('#wp-config');
    if (!caja) return;
    let cuerpo = '';
    if (f.modo === 'bloque') {
      const temas = temasDeBloque();
      cuerpo = `
        <label>Bloque<select data-campo="bloque"><option value="*">Todos los bloques (${M.temas.size} temas)</option>${M.bloques.map(b => `<option value="${esc(b.k)}"${f.bloque === b.k ? ' selected' : ''}>${esc(b.nombre)} (${b.temas.length} ${b.temas.length === 1 ? 'tema' : 'temas'})</option>`).join('')}</select></label>
        <div class="wp-etq">Temas <small>toca para quitar o poner</small></div>
        <div class="wp-temas">${temas.map(t => `<button type="button" class="wp-tema${f.fuera.has(t.k) ? '' : ' on'}" data-tema="${esc(t.k)}">${esc(t.nombre)} <small>${t.ids.length}</small></button>`).join('')}</div>
        <div class="wp-etq">Ejercicios por tema</div>${seg('porTema', f.porTema, [[1, '1 de cada'], [2, '2'], [3, '3']])}`;
    } else if (f.modo === 'tema') {
      cuerpo = `<label>Tema<select data-campo="tema">${M.bloques.map(b => `<optgroup label="${esc(b.nombre)}">${b.temas.map(t => `<option value="${esc(t.k)}"${f.tema === t.k ? ' selected' : ''}>${esc(t.nombre)} (${t.ids.length})</option>`).join('')}</optgroup>`).join('')}</select></label>
        <p class="nota">Entran todos sus ejercicios.</p>`;
    } else if (f.modo === 'partidas') {
      cuerpo = `<p class="nota">Los momentos críticos de tus partidas: ${M.momentos.length}.</p>`;
    } else {
      const x = apSel(), total = x?.lineas.length || 0, hechas = x ? [...wpRecorridas(x.a)].filter(id => x.lineas.some(y => y.t.id === id)).length : 0;
      cuerpo = `
        <label>Apertura<select data-campo="ap">${M.aps.map(y => `<option value="${y.a.id}"${f.ap === y.a.id ? ' selected' : ''}>${esc(y.a.nombre)} (${y.lineas.length} tramos)</option>`).join('')}</select></label>
        <div class="wp-etq">Cuáles</div>
        <div class="wp-cuales">${WP_CUALES.map(([k, t, sub]) => `<button type="button" class="wp-cual${f.cuales === k ? ' on' : ''}" data-cual="${k}"><b>${t}</b><small>${sub}</small></button>`).join('')}</div>
        ${f.cuales === 'elegir' ? `<div class="wp-lineas">${x.lineas.map(y => `<label class="wp-linea"><input type="checkbox" data-linea="${y.t.id}"${f.elegidas.has(y.t.id) ? ' checked' : ''}><span><b>${esc(y.l.nombre || tipoLinea(x.a, y.l))}</b><small>${y.tr.de > 1 ? `Tramo ${y.tr.n} · ${textoTramo(y.tr)}` : esc(tipoLinea(x.a, y.l))}${y.t.fallos ? ` · ${y.t.fallos} ${y.t.fallos === 1 ? 'fallo' : 'fallos'}` : ''}${!y.t.ultimo_resultado ? ' · sin entrenar' : ''}</small></span></label>`).join('')}</div>`
        : `<div class="wp-etq">Cuántas</div>${seg('cuantas', f.cuantas, [[5, '5'], [10, '10'], [15, '15'], [0, `Todas (${total})`]])}`}
        ${f.cuales === 'tandas' ? `<div class="wp-recorrido"><span class="mp-barra"><i style="width:${total ? hechas / total * 100 : 0}%"></i></span><small>${hechas} de ${total} tramos recorridos${hechas && hechas >= total ? ' · ¡completa! El próximo ciclo vuelve a empezar' : ''}</small>${hechas ? '<button type="button" class="enlace" id="wp-reiniciar">Empezar de cero</button>' : ''}</div>` : ''}`;
    }
    const p = propuesta(), n = p?.ids.length || 0;
    caja.innerHTML = `${cuerpo}
      <div class="wp-resumen"><b>${n} ${p ? wpUnidad(p, n) : 'ejercicios'}</b><span>${p ? esc(p.nombre) : ''}${p?.temas ? ` · ${p.temas} temas` : ''}</span></div>
      <p class="nota">Se eligen una vez y ya no cambian: cada vuelta son los mismos, en el mismo orden.</p>
      <button class="btn primario"${n ? '' : ' disabled'}>${c ? 'Empezar un ciclo nuevo' : 'Preparar el ciclo'}</button>`;
  }
  const modos = [['bloque', 'Un bloque', M.temas.size], ['tema', 'Un tema', M.temas.size], ['apertura', 'Una apertura', M.aps.length], ['partidas', 'Mis partidas', M.momentos.length]].filter(m => m[2]);
  const formNuevo = `
    <form id="wp-nuevo" class="form tarjeta">
      <div class="wp-etq">¿Qué quieres entrenar?</div>
      <div class="wp-modos">${modos.map(([k, t]) => `<button type="button" data-modo="${k}" class="${f.modo === k ? 'on' : ''}">${t}</button>`).join('')}</div>
      <div id="wp-config"></div>
    </form>`;
  v.innerHTML = `
    <div class="cab-vista"><a href="#/entrenar/mdp" class="btn-ico">${ico('atras')}</a><h1>Ciclo Woodpecker</h1></div>
    <p class="intro">Haces <b>el mismo bloque de ejercicios</b> varias veces. La primera vuelta, despacio; en cada vuelta siguiente intenta tardar menos sin fallar más. Los patrones se vuelven automáticos. Es práctica: <b>no cambia el calendario</b> de tus tarjetas.</p>
    ${!hay ? '<p class="nada">Aún no tienes ejercicios en el tablero. Márcalos en tus ejemplos («Usar como ejercicio de repaso»), en los momentos críticos de tus partidas o crea líneas en tus aperturas.</p>' : ''}
    ${c ? `
      <h3 class="sec">${esc(c.nombre)} <small>${c.ids.length} ${wpUnidad(c)} · desde el ${fechaLarga(c.creado)}</small></h3>
      <div class="tarjeta tabla-prog"><table><thead><tr><th>Vuelta</th><th>Tiempo</th><th>Aciertos</th><th>A la primera</th><th>Terminada</th></tr></thead><tbody>
        ${c.vueltas.map((x, k) => { const ant = c.vueltas[k - 1]; const dif = ant ? Math.round((x.seg - ant.seg) / ant.seg * 100) : null;
          return `<tr><th>${x.n}</th><td>${reloj(x.seg)}${dif !== null ? ` <small class="${dif <= 0 ? 'ok' : 'ko'}">${dif > 0 ? '+' : ''}${dif} %</small>` : ''}</td><td>${pctWp(x)} %</td><td>${x.bien}</td><td>${fechaLarga(x.fin)}</td></tr>`; }).join('')}
        ${c.curso ? `<tr class="en-curso"><th>${c.curso.n}</th><td>${reloj(c.curso.seg)}…</td><td colspan="3">${c.curso.hechas.length} de ${c.ids.length} hechos</td></tr>` : ''}
        ${!c.vueltas.length && !c.curso ? '<tr><td colspan="5">Aún no has hecho ninguna vuelta.</td></tr>' : ''}
      </tbody></table></div>
      <div class="fila-btn"><a class="btn primario" href="#/repaso?wp=1">${c.curso ? 'Seguir la vuelta ' + c.curso.n : 'Empezar la vuelta ' + (c.vueltas.length + 1)}</a>
        <button class="btn" id="wp-cerrar">${c.vueltas.length ? 'Terminar este ciclo' : 'Descartar este ciclo'}</button></div>
      <p class="nota">El reloj solo corre mientras resuelves con la app abierta. Puedes dejar una vuelta a medias y seguir otro día.</p>
      <details class="tarjeta"><summary>Empezar otro ciclo</summary>${formNuevo}</details>`
    : hay ? formNuevo : ''}
    ${(wpDatos().anteriores || []).length ? `<h3 class="sec">Ciclos anteriores</h3><div class="lista">${wpDatos().anteriores.map((a, k) => ({ a, k })).reverse().map(({ a, k }) => `<div class="fila-c"><span class="fila-txt"><b>${esc(a.nombre)}</b><small>${a.ids.length} ${wpUnidad(a)} · ${a.vueltas.length} ${a.vueltas.length === 1 ? 'vuelta' : 'vueltas'}${a.vueltas.length ? ` · de ${reloj(a.vueltas[0].seg)} a ${reloj(a.vueltas.at(-1).seg)}` : ''}</small></span><button class="btn-ico" data-borrar-ciclo="${k}" title="Borrar este ciclo" aria-label="Borrar este ciclo">${ico('borrar')}</button></div>`).join('')}</div>` : ''}`;
  pintarForm();
  // Un ciclo sin ninguna vuelta hecha no se guarda en «Ciclos anteriores»
  const archivar = () => { const d = wpDatos(), ac = d.ciclo; return ac && (ac.vueltas.length || ac.curso?.hechas.length) ? [...(d.anteriores || []), { ...ac, curso: null }].slice(-10) : d.anteriores || []; };
  const form = v.querySelector('#wp-nuevo');
  form?.addEventListener('click', e => {
    const b = e.target.closest('button[type=button]');
    if (!b) return;
    if (b.dataset.modo) { f.modo = b.dataset.modo; form.querySelectorAll('.wp-modos button').forEach(x => x.classList.toggle('on', x === b)); }
    else if (b.dataset.tema) f.fuera.has(b.dataset.tema) ? f.fuera.delete(b.dataset.tema) : f.fuera.add(b.dataset.tema);
    else if (b.dataset.cual) f.cuales = b.dataset.cual;
    else if (b.dataset.v !== undefined) f[b.parentElement.dataset.campo] = +b.dataset.v;
    else if (b.id === 'wp-reiniciar') {
      if (!confirm('¿Empezar de cero el recorrido de esta apertura?')) return;
      const d = wpDatos(); guardarAjustes({ woodpecker: { ...d, recorridos: { ...(d.recorridos || {}), [f.ap]: [] } } }).then(pintarForm);
      return;
    } else return;
    pintarForm();
  });
  form?.addEventListener('change', e => {
    const el = e.target;
    if (el.dataset.linea) { el.checked ? f.elegidas.add(el.dataset.linea) : f.elegidas.delete(el.dataset.linea); }
    else if (el.dataset.campo) { f[el.dataset.campo] = el.value; if (el.dataset.campo === 'bloque') f.fuera.clear(); if (el.dataset.campo === 'ap') f.elegidas.clear(); }
    pintarForm();
  });
  form?.addEventListener('submit', async e => {
    e.preventDefault();
    const p = propuesta();
    if (!p || !p.ids.length) return;
    if (c && (c.vueltas.length || c.curso) && !confirm('¿Terminar el ciclo actual y empezar otro? El actual queda en «Ciclos anteriores».')) return;
    await guardarAjustes({ woodpecker: { ...wpDatos(), anteriores: archivar(), ciclo: { nombre: p.nombre, tipo: p.tipo, recorrer: p.recorrer || null, ids: p.ids, creado: R.hoyISO(), vueltas: [], curso: null } } });
    pintar(true);
  });
  v.querySelector('#wp-cerrar')?.addEventListener('click', async () => {
    const vacio = !c.vueltas.length && !c.curso?.hechas.length;
    if (!confirm(vacio ? '¿Descartar este ciclo? No has hecho ninguna vuelta, así que no se guarda.' : '¿Terminar este ciclo? Queda guardado en «Ciclos anteriores».')) return;
    await guardarAjustes({ woodpecker: { ...wpDatos(), anteriores: archivar(), ciclo: null } });
    pintar(true);
  });
  v.querySelectorAll('[data-borrar-ciclo]').forEach(b => b.addEventListener('click', async () => {
    const d = wpDatos(), k = +b.dataset.borrarCiclo, a = d.anteriores[k];
    if (!a || !confirm(`¿Borrar el ciclo «${a.nombre}»? No se puede deshacer.`)) return;
    await guardarAjustes({ woodpecker: { ...d, anteriores: d.anteriores.filter((_, i) => i !== k) } });
    pintar(true);
  }));
}
// Una respuesta dentro de la vuelta (y el día cuenta en tu calendario de estudio)
async function anotarWoodpecker(id, res, seg) {
  const d = wpDatos(), c = d.ciclo;
  if (!c) return null;
  const cur = c.curso || { n: c.vueltas.length + 1, hechas: [], seg: 0, bien: 0, regular: 0, mal: 0 };
  if (!cur.hechas.includes(id)) { cur.hechas.push(id); cur[res] = (cur[res] || 0) + 1; }
  cur.seg += seg;
  let cerrada = null;
  if (c.ids.every(x => cur.hechas.includes(x) || !D.obtener('tarjetas', x))) {
    cerrada = { n: cur.n, fin: R.hoyISO(), seg: cur.seg, bien: cur.bien, regular: cur.regular, mal: cur.mal, total: cur.hechas.length - (cur.nada || 0) };
    c.vueltas = [...c.vueltas, cerrada]; c.curso = null;
    if (c.recorrer && cerrada.n === 1) {   // «por tandas»: estas líneas ya están recorridas
      const prev = (d.recorridos || {})[c.recorrer] || [];
      d.recorridos = { ...(d.recorridos || {}), [c.recorrer]: [...new Set([...prev, ...c.ids])] };
    }
  } else c.curso = cur;
  await guardarAjustes({ woodpecker: { ...d, ciclo: c } });   // el día y la tarjeta suman como estudio (anotarEstudio)
  return cerrada;
}

// ---------------------------------------------------------------------
//  SESIÓN DE REPASO
// ---------------------------------------------------------------------
async function vRepaso(v, _id, q) {
  editando = true;
  const explorar = q.get('explorar') === '1';
  // «1 línea»: una sola línea (al azar con sentido, o la que pidas). Con el bando del rival,
  // o al repetirla justo después, es solo práctica: no cuenta ni cambia su calendario.
  // Una línea: ?linea=<tarjeta> (un tramo; «auto», el que más urge) o ?entera=<línea> (la línea
  // entera, desde su pantalla: es práctica, no toca el calendario)
  const lineaEntera = q.get('entera') && lineaPorId(q.get('entera'));
  const modoLinea = q.get('linea') || (lineaEntera ? 'entera' : null);
  const inversa = q.get('inversa') === '1';
  // Ciclo Woodpecker: la vuelta en curso del bloque, con reloj. Práctica: no cambia el calendario
  const wp = q.get('wp') === '1';
  // «Hacer el ejercicio» desde el momento crítico de una partida modelo: solo ese ejemplo, como práctica
  // Practicar un ejercicio suelto: de una ficha (?ejemplo=) o de una partida (?momento=)
  const soloEjemplo = q.get('ejemplo') || q.get('momento'), soloTipo = q.get('momento') ? 'momento' : 'ejemplo';
  // «Repetir ×3, ×5, ×10»: el mismo ejercicio, la misma ficha o la misma línea varias veces seguidas.
  // Es práctica pura: no toca el calendario ni el dominio; tus comentarios se ven sin pedir pista.
  const repetir = [3, 5, 10].includes(+q.get('rep')) ? +q.get('rep') : 0;
  // «Practicar» un error que marcó Lichess sin convertirlo en ejercicio: no cuenta en nada
  const [errPid, errPly] = (q.get('error') || '').split(':'), errorSuelto = errPid ? D.obtener('partidas', errPid) : null;
  // (6.22.0) «Todos mis errores»: los de tus partidas analizadas (Lichess o Stockfish), sin convertir ni tick
  const errTodos = ['lichess', 'stockfish'].includes(q.get('errores')) ? q.get('errores') : null;
  // Desafío: al azar de lo elegido, tenga tick o no; un fallo y se pierde la ronda. Práctica: no toca el calendario
  const desafio = q.get('desafio'), muerte = q.get('dn') === 'ms', tamDesafio = [3, 5, 10].includes(+q.get('dn')) ? +q.get('dn') : 5, crono = !!desafio && q.get('crono') === '1';
  // Cálculo de variantes, práctica. calculo=N: previsualizar (al menos N jugadas antes de la pregunta);
  // variantes=M: calcular la variante entera, de M jugadas tuyas (4 = 4 o más). calcEn: lo elegido en una tarjeta
  const calcSesion = Math.max(0, Math.min(MAX_CALCULO, +q.get('calculo') || 0)), varSesion = [2, 3, 4].includes(+q.get('variantes')) ? +q.get('variantes') : 0, enCalculo = !!calcSesion || !!varSesion;
  let calcEn = new Map();
  // (6.45.1) deCabeza: la has sacado a la primera calculando o previsualizando
  let deCabeza = false;
  // Todos los ejercicios de una ficha, seguidos (Técnicas). Los que no están en tu repaso son práctica libre: no cuentan
  const todos = q.get('todos') === '1' && !!q.get('ficha');
  const practica = enCalculo || inversa || q.get('practica') === '1' || wp || repetir > 0 || !!errorSuelto || !!errTodos || !!lineaEntera || !!desafio;
  const n = explorar ? 3 : q.get('n') === '5' ? R.SESION_RAPIDA : R.SESION_NORMAL;
  // «Entrenar esta apertura»: todas sus líneas, primero las que peor llevas
  const apertura = q.get('ap') ? D.obtener('repertorio', q.get('ap')) : null;
  const ciegasSesion = q.get('ciegas') === '1';
  const modoDificiles = q.get('dificiles') === '1';
  // «Practicar esta ficha ahora»: todos sus ejercicios, aunque no te toquen hoy (y cuentan)
  const ficha = q.get('ficha') ? D.obtener('conceptos', q.get('ficha')) : null;
  // «Estudiar esta partida»: sus momentos críticos, en el orden de la partida
  const partidaEst = q.get('partida') ? D.obtener('partidas', q.get('partida')) : null;
  // «Partidas de Lichess» (Entrenar): los momentos críticos de tus partidas, primero lo que peor llevas
  const qMom = q.get('momentos'), momentosMios = ['mias', 'lichess', 'stockfish'].includes(qMom);
  const volver = /^#\/[\w\-\/?=&.%]*$/.test(q.get('volver') || '') ? q.get('volver') : null;   // de dónde vienes (p. ej., una partida modelo)
  const libre = t => practica || (todos && !enRepaso(t));
  const salida = volver ? volver : enCalculo ? '#/calculo' : lineaEntera && q.get('desde') === 'linea' ? `#/linea/${lineaEntera.a.id}?l=${lineaEntera.l.id}`
    : modoLinea && modoLinea !== 'auto' && q.get('desde') === 'linea' ? (() => { const r = lineaDeTarjeta(D.obtener('tarjetas', modoLinea) || {}); return r ? `#/linea/${r.a.id}?l=${r.l.id}` : '#/inicio'; })()
    : errorSuelto ? '#/partida/' + errorSuelto.id : wp ? '#/woodpecker' : desafio ? '#/desafio' : partidaEst ? '#/partida/' + partidaEst.id : apertura ? '#/apertura/' + apertura.id : ficha ? '#/concepto/' + ficha.id : '#/inicio';
  v.innerHTML = '<p class="nada">Preparando tu repaso…</p>';
  await prepararTarjetas();
  if (!v.isConnected) return;
  // Vuelves de editar un ejercicio: la sesión sigue donde estaba
  const pausa = repasoPausado?.hash === location.hash ? repasoPausado : null; repasoPausado = null;
  let sesion, avisoNuevas = '';
  const comoSe = pausa?.comoSe || new Map();   // tarjeta compartida → cómo se muestra aquí (en «Estudiar», como momento de la partida)
  const valida = t => t.dificil || (t.tipo === 'momento' ? momentoDeTarjeta(t) : fichaDeTarjeta(t) || lineaDeTarjeta(t));
  // Para elegir qué toca: un tramo nuevo espera a que hayas empezado el anterior de su línea
  const mClave = tarjetasPorClave(), disponible = t => valida(t) && !tramoBloqueado(t, mClave);
  if (pausa) {
    calcEn = pausa.calcEn;
    sesion = pausa.sesion.map((t, k) => { const x = !t.dificil && !t._momento && !t._entera && D.obtener('tarjetas', t.id); return x ? (t._rep ? { ...x, _rep: t._rep } : x) : t; })
      .filter((t, k) => k < pausa.i || t._momento || t._entera || (valida(t) && !t.borrado_en));
  } else if (enCalculo) {
    guardarAjustes({ calculoUlt: { n: calcSesion, m: varSesion } });
    sesion = barajar(ejerciciosCalculo(calcSesion, varSesion)).slice(0, R.SESION_RAPIDA);
  } else if (todos) {
    const orden = t => D.obtener('ejemplos', t.ref_id)?.orden ?? 999;
    sesion = tarjetasDeFicha(ficha).filter(t => t.tipo !== 'concepto' && valida(t)).sort((a, b) => orden(a) - orden(b));
  } else if (errTodos) {
    sesion = barajar(erroresSueltos(errTodos, q.get('solo') ? IV.erroresPara(errTodos, q.get('solo'), q.get('de')) : null)).slice(0, R.SESION_NORMAL);
  } else if (errorSuelto) {
    const x = analisisDe(errorSuelto.id)?.e.find(y => y.ply === +errPly), r = x && ejDeError(errorSuelto, x);
    sesion = r ? [{ id: 'error-' + errorSuelto.id + '-' + x.ply, tipo: 'momento', ref_id: null,
      _momento: { m: { ply: x.ply, fen: r.fen, tipo: 'error', comentario: null, concepto_id: null }, p: errorSuelto, ej: r.sol } }] : [];
  } else if (soloEjemplo) {
    const t = tarjetas().find(x => !x.borrado_en && ((x.tipo === soloTipo && x.ref_id === soloEjemplo) || (x.datos?.refs || []).some(r => r.tipo === soloTipo && r.ref_id === soloEjemplo)));
    sesion = t && valida(t) ? [t] : [];
  } else if (desafio) {
    const pool = barajar(todosDesafio().filter(filtroDesafio(desafio)).map(x => x.t));
    sesion = muerte ? pool : pool.slice(0, tamDesafio);
  } else if (wp) {
    const c = wpCiclo();
    if (!c) { editando = false; return ir('#/woodpecker'); }
    const hechas = new Set(c.curso?.hechas || []);
    sesion = c.ids.map(id => D.obtener('tarjetas', id)).filter(t => t && valida(t) && !hechas.has(t.id));
  } else if (modoDificiles) sesion = jugadasDificiles(apertura).slice(0, R.SESION_NORMAL);
  else if (q.get('serie')) {   // «1 línea»: la que más lo necesita, entera, tramo a tramo (cuenta)
    const x = lineaQueMasUrge(ajustes().ultimaSerie);
    sesion = x ? [...new Set(x.trs.map(tr => tr.t))] : [];
    if (x) guardarAjustes({ ultimaSerie: x.l.id });
  }
  else if (lineaEntera) sesion = [{ id: 'entera:' + lineaEntera.l.id, tipo: 'linea', ref_id: lineaEntera.l.id, ply: 0, datos: {}, _entera: true }];
  else if (modoLinea) {
    const t = modoLinea === 'auto' ? R.elegirLinea(tarjetasRepaso().filter(disponible), { ultima: ajustes().ultimaLinea }) : D.obtener('tarjetas', modoLinea);
    sesion = t && valida(t) ? [t] : [];
    if (t && !practica) guardarAjustes({ ultimaLinea: t.id });
  } else if (partidaEst) {
    const orden = new Map(momentosDe(partidaEst.id).map(m => [m.id, m.ply]));
    for (const t of tarjetas()) {
      const r = [{ tipo: t.tipo, ref_id: t.ref_id }, ...(t.datos?.refs || [])].find(x => x.tipo === 'momento' && orden.has(x.ref_id));
      if (r) comoSe.set(t.id, r);
    }
    sesion = tarjetas().filter(t => comoSe.has(t.id)).sort((a, b) => orden.get(comoSe.get(a.id).ref_id) - orden.get(comoSe.get(b.id).ref_id));
  } else if (momentosMios) {
    let k = 0;
    sesion = R.ordenarParaEntrenar(tarjetasRepaso().filter(t => { if (t.tipo !== 'momento' || !valida(t)) return false; const p = momentoDeTarjeta(t).p;
      return !esModelo(p) && (qMom === 'mias' || (qMom === 'stockfish') === (p.origen === 'motor')); }))
      .filter(t => !R.esNueva(t) || k++ < 2).slice(0, R.SESION_NORMAL);
  } else if (apertura || ficha) {
    // Una apertura o una ficha entera: primero lo que peor llevas; como mucho 2 nuevas por tanda
    // (en una ficha con poco visto, las que hagan falta para llegar a 10)
    let k = 0;
    const suyas = (apertura ? tarjetasDeApertura(apertura) : tarjetasDeFicha(ficha)).filter(disponible);
    const tope = apertura ? 2 : Math.max(2, R.SESION_NORMAL - suyas.filter(t => !R.esNueva(t)).length);
    sesion = R.ordenarParaEntrenar(suyas).filter(t => !R.esNueva(t) || k++ < tope);
  } else if (explorar) {
    const r = R.seleccionarExplorar(tarjetasRepaso().filter(disponible), 3, { grupo: temaDeTarjeta });
    sesion = r.sesion;
    if (r.quedan && r.quedan < 3) avisoNuevas = `Solo ${r.quedan === 1 ? 'quedaba 1 tarjeta inédita' : `quedaban ${r.quedan} tarjetas inéditas`}.${soloTick() ? ' Revisa más para seguir explorando.' : ''}`;
  } else {
    // Repasar 10 / 5: exactamente 2 / 1 nuevas; el resto, falladas y consolidación a partes iguales
    // Una ficha en cada tanda de 10 y, en las de 5, una cada dos tandas
    const sinFicha = ajustes().tandasSinFicha || 0;
    // (6.40.0) y, siempre, errores de tus partidas: 1 en la de 5 y 2 en la de 10
    const recientes = new Set(ajustes().ultimaTanda || []), propios = await propiosParaTanda(n, recientes);
    if (!v.isConnected) return;
    const r = R.seleccionarTanda(tarjetasRepaso().filter(disponible), n, { grupo: temaDeTarjeta, recientes, propios,
      conFicha: n >= R.SESION_NORMAL || sinFicha >= 1, nivel: nivelParaTanda() });
    sesion = r.sesion;
    if (r.faltanNuevas) avisoNuevas = r.nuevas ? `Solo quedaba ${r.nuevas} tarjeta nueva; el resto es repaso.` : 'No quedan tarjetas nuevas: esta tanda es solo de repaso. Crea fichas, ejemplos o líneas nuevas cuando quieras.';
    if (sesion.length && sesion.length < n) avisoNuevas += ` La tanda tiene ${sesion.length} tarjetas: no hay más para repasar.`;
    guardarAjustes({ ultimaTanda: sesion.map(t => t.id), tandasSinFicha: r.conFicha ? 0 : sinFicha + 1 });
  }
  if (repetir && sesion.length && !pausa) {
    const base = (ficha && repetir ? tarjetasDeFicha(ficha).filter(valida) : sesion).filter(t => t.tipo !== 'concepto');
    sesion = [];
    for (let n = 1; n <= repetir; n++) sesion.push(...(n === 1 ? base : barajar(base)).map(t => ({ ...t, _rep: { n, de: repetir, varios: base.length > 1 } })));
  }
  if (!sesion.length && enCalculo) {
    editando = false;
    v.innerHTML = `
      <div class="cab-vista"><a href="#/calculo" class="btn-ico">${ico('atras')}</a><h1>Cálculo de variantes</h1></div>
      <div class="tarjeta vacia"><h2>No hay ejercicios así</h2><p>Elige menos jugadas, o alarga los tuyos al editarlos.</p>
        <a class="btn primario" href="#/calculo">Volver</a></div>`;
    return;
  }
  if (!sesion.length && desafio) {
    editando = false;
    v.innerHTML = `
      <div class="cab-vista"><a href="#/desafio" class="btn-ico">${ico('atras')}</a><h1>Desafío</h1></div>
      <div class="tarjeta vacia"><h2>No hay ejercicios en «${esc(nombreDesafio(desafio))}»</h2><p>Elige otra cosa para tu desafío.</p>
        <a class="btn primario" href="#/desafio">Volver</a></div>`;
    return;
  }
  if (!sesion.length && wp) {
    editando = false;
    v.innerHTML = `
      <div class="cab-vista"><a href="#/woodpecker" class="btn-ico">${ico('atras')}</a><h1>Ciclo Woodpecker</h1></div>
      <div class="tarjeta vacia"><h2>Este ciclo se ha quedado sin ejercicios</h2><p>Sus ejercicios se han borrado o ya no sirven. Prepara un ciclo nuevo.</p>
        <a class="btn primario" href="#/woodpecker">Ir al ciclo</a></div>`;
    return;
  }
  if (!sesion.length && modoLinea) {
    editando = false;
    v.innerHTML = `
      <div class="cab-vista"><a href="#/inicio" class="btn-ico">${ico('atras')}</a><h1>1 tramo</h1></div>
      <div class="tarjeta vacia"><h2>No hay tramos para entrenar</h2><p>Añade líneas a tus aperturas (con al menos ${RP.MIN_PROPIAS} jugadas tuyas) y aparecerán aquí.</p>
        <a class="btn primario" href="#/repertorio">Ir a Aperturas</a></div>`;
    return;
  }
  if (!sesion.length && partidaEst) {
    editando = false;
    v.innerHTML = `
      <div class="cab-vista"><a href="${salida}" class="btn-ico">${ico('atras')}</a><h1>Estudiar la partida</h1></div>
      <div class="tarjeta vacia"><h2>Aún no tiene momentos críticos con pregunta</h2>
        <p>En el tablero de la partida, ve a una posición importante y pulsa «Marcar momento crítico».</p>
        <a class="btn primario" href="${salida}">Volver a la partida</a></div>`;
    return;
  }
  if (!sesion.length && ficha) {
    editando = false;
    v.innerHTML = `
      <div class="cab-vista"><a href="${salida}" class="btn-ico">${ico('atras')}</a><h1>${esc(ficha.titulo)}</h1></div>
      <div class="tarjeta vacia"><span class="etq">Sin ejercicios</span><h2>Esta ficha aún no tiene nada que practicar</h2>
        <p>Añade un ejemplo en el tablero y márcalo como «Usar como ejercicio de repaso».</p>
        <a class="btn primario" href="${salida}">Volver a la ficha</a></div>`;
    return;
  }
  if (!sesion.length && modoDificiles) {
    editando = false;
    v.innerHTML = `
      <div class="cab-vista"><a href="${salida}" class="btn-ico">${ico('atras')}</a><h1>Jugadas difíciles</h1></div>
      <div class="tarjeta vacia"><span class="etq">¡Limpio!</span><h2>No tienes jugadas difíciles</h2>
        <p>Cuando falles una jugada al entrenar tus líneas, aparecerá aquí hasta que te salga bien.</p>
        <a class="btn primario" href="${salida}">Volver</a></div>`;
    return;
  }
  if (!sesion.length && apertura) {
    editando = false;
    v.innerHTML = `
      <div class="cab-vista"><a href="${salida}" class="btn-ico">${ico('atras')}</a><h1>Entrenar</h1></div>
      <div class="tarjeta vacia"><h2>Aún no hay líneas para entrenar</h2>
        <p>Entran las líneas de «${esc(apertura.nombre)}» que llegan al menos a tu ${RP.MIN_PROPIAS}.ª jugada.</p>
        <a class="btn primario" href="${salida}">Volver a la apertura</a></div>`;
    return;
  }
  if (!sesion.length && explorar) {
    editando = false;
    const sin = soloTick() ? resumenRevisar().sin : 0;
    v.innerHTML = `
      <div class="cab-vista"><a href="#/inicio" class="btn-ico">${ico('atras')}</a><h1>Explorar</h1></div>
      <div class="tarjeta vacia"><h2>${soloTick() ? 'Has visto todo lo revisado' : 'Lo has visto todo'}</h2>
        <p>${sin ? `Te ${sin === 1 ? 'queda 1' : `quedan ${sin}`} sin revisar.` : 'Crea ejercicios o líneas nuevas.'}</p>
        <div class="fila-btn" style="justify-content:center">${sin ? '<a class="btn primario" href="#/revisar-ej?modo=sin">Revisar</a>' : ''}<a class="btn${sin ? '' : ' primario'}" href="#/repaso?n=10">Repasar 10</a></div></div>`;
    return;
  }
  if (avisoNuevas) aviso(avisoNuevas);
  if (!sesion.length) {
    editando = false;
    v.innerHTML = `
      <div class="cab-vista"><a href="#/inicio" class="btn-ico">${ico('atras')}</a><h1>Repaso</h1></div>
      ${tarjetas().length ? `<div class="tarjeta vacia"><span class="etq">¡Al día!</span><h2>Hoy no te toca nada</h2>
          <p>Tus tarjetas volverán cuando toque. Si quieres, puedes adelantar trabajo.</p>
          <a class="btn primario" href="#/repaso?n=${n}&adelantar=1">Repasar por adelantado</a></div>`
        : `<div class="tarjeta vacia"><h2>Aún no hay tarjetas</h2>
          <p>Entran en el repaso tus fichas y las de la biblioteca que ya has trabajado con tu ejemplo, y las líneas de tu repertorio que llegan al menos a tu ${RP.MIN_PROPIAS}.ª jugada. Además, en cualquier ejemplo puedes marcar «Usar como ejercicio de repaso».</p>
          <a class="btn primario" href="#/conceptos">Ir a mis fichas</a></div>`}`;
    return;
  }
  const resultados = pausa?.resultados || [];
  let i = pausa?.i || 0, cerrarTablero = null, sinResolver = true;

  const cabecera = () => `
    <div class="rep-cab">
      <button class="btn-ico" id="rep-salir" aria-label="Salir">${ico('atras')}</button>
      <div class="rep-barra"><span style="width:${desafio && muerte ? 0 : Math.round(i / sesion.length * 100)}%"></span></div>
      ${modoLinea && sesion[i]?._rep ? `<b class="rep-cuenta">${cuentaRep()}</b>` : ''}
      ${lineaEntera ? `<a class="btn peq${inversa ? ' primario' : ''}" href="#/repaso?entera=${lineaEntera.l.id}${inversa ? '' : '&inversa=1'}${q.get('desde') ? '&desde=' + q.get('desde') : ''}" title="La misma línea con el otro bando (práctica, no cuenta)">⇄ ${inversa ? 'Tu bando' : 'Bando del rival'}</a>`
        : modoLinea ? ''
        : desafio ? `<b class="rep-cuenta">${muerte ? `Racha ${i}` : `${Math.min(i + 1, sesion.length)} de ${sesion.length}`}</b>${crono ? `<b id="wp-reloj">⏱ ${reloj(segundos)}</b>` : ''}`
        : wp ? `<b class="rep-cuenta">${Math.min(i + 1, sesion.length)} de ${sesion.length}</b><b id="wp-reloj">⏱ ${reloj(wpBase + segundos)}</b>` : `<b class="rep-cuenta">${cuentaRep()}</b>`}
    </div>`;
  // Al repetir: «Repetición 2 de 5» (un ejercicio) o «Vuelta 2 de 5 · 3 de 8» (una ficha)
  const cuentaRep = () => {
    const r = sesion[i]?._rep;
    if (!r) return `${Math.min(i + 1, sesion.length)} de ${sesion.length}`;
    if (!r.varios) return `↻ ${r.n} de ${r.de}`;
    const enVuelta = sesion.slice(0, i + 1).filter(t => t._rep === r || (t._rep && t._rep.n === r.n && t._rep.de === r.de)).length;
    return `↻ ${r.n} de ${r.de} · ${enVuelta} de ${sesion.filter(t => t._rep && t._rep.n === r.n && t._rep.de === r.de).length}`;
  };
  // Reloj del Woodpecker: solo corre con la app a la vista
  const wpBase = pausa ? pausa.wpBase : wp ? wpCiclo()?.curso?.seg || 0 : 0;
  let segundos = pausa?.segundos || 0, segTarjeta = pausa?.segTarjeta || 0, cerradaWp = null, parado = false, wpCola = pausa?.wpCola || Promise.resolve();   // las respuestas se anotan en orden
  const tiempos = pausa?.tiempos || [];   // desafío con reloj: los segundos de cada ejercicio
  if (wp || crono) {
    const tic = setInterval(() => {
      if (parado || document.visibilityState !== 'visible') return;   // parado: Stockfish piensa o te enseña algo
      segundos++;
      const r = v.querySelector('#wp-reloj'); if (r) r.textContent = '⏱ ' + reloj(wpBase + segundos);
    }, 1000);
    limpiezas.push(() => clearInterval(tic));
  }
  // En pausa para editar: se guarda por dónde vas (en memoria) y se vuelve al salir del editor
  const pausar = destino => {
    repasoPausado = { hash: location.hash, sesion, i, resultados, segundos, segTarjeta, tiempos, wpBase, wpCola, comoSe, calcEn };
    editando = false; ir(destino);
  };
  repasoVivo = { pausar, desafio: !!desafio, sinResolver: () => sinResolver, tarjeta: () => (editable(sesion[i]) ? sesion[i] : null) };
  limpiezas.push(() => { repasoVivo = null; });
  // El lápiz: sale al terminar el ejercicio. Primero se anota la respuesta; al volver, el siguiente
  const editable = t => (t?.tipo === 'ejemplo' || t?.tipo === 'momento') && !t._momento && !desafio;
  const botonLapiz = t => (editable(t) ? `<button type="button" class="btn-lichess lapiz" id="rep-editar" aria-label="Editar este ejercicio" title="Editar este ejercicio" hidden>${ico('editar', 'peq')}</button>` : '');
  // (6.40.0) Al terminar un error de tus partidas, quitarlo si no te sirve
  const quitable = t => editable(t) && t.tipo === 'momento' && !t._rep && !esModelo(D.obtener('partidas', D.obtener('momentos', t.ref_id)?.partida_id));
  const ponerLapiz = res => {
    const qt = v.querySelector('#rep-quitar'); if (qt) qt.hidden = false;
    const b = v.querySelector('#rep-editar'); if (!b) return;
    const h = hashEditar(sesion[i]);
    b.hidden = false; b.addEventListener('click', () => siguiente(res, h), { once: true });
  };
  // (6.37.0) AL TERMINAR, EL TABLERO SE QUEDA LIBRE, como en «Apertura sin red»: ◀ ▶ pasan el ejercicio, con sus comentarios, y tu
  // error; y se mueve cualquier pieza, con la barra y la mejor de Stockfish. El resultado no cambia, y los relojes esperan.
  // En el Desafío no (se mira en el resumen de la ronda). Stockfish no piensa hasta que tocas algo.
  function abrirLibre({ tab, barra, ej, hasta = ej.jugadas.length, en = hasta, color, explicar, quieto = true }) {
    parado = true;
    const caja = v.querySelector('.sr-paso'), com = v.querySelector('#rep-com');
    const rp = crearRepaso({ v, tab, barra, caja, color, volverA: 'Volver al ejercicio', alVer: (k, n) => {
      const txt = n.t === 'castigo' ? `<small class="ju-asi">${ASI_SIGUE}</small>` : n.com ? F.conFuentes(n.com) : '';
      com.innerHTML = txt; com.hidden = !txt;
    } });
    rp.cargar(ej.jugadas.slice(0, hasta).map((j, k) => ({ ...j, com: explicar(k) })), null, { libre: true, fen0: ej.fen0, formas0: ej.formas0 || [], com0: (ej.comentario0 || '').trim(), en, quieto });
    const cerrar = cerrarTablero; cerrarTablero = () => { rp.cerrar(); pararMotor(); cerrar?.(); };
    ponerLichess(ej, () => rp.camino(), color);
    return rp;
  }
  // «Ver en Lichess», solo al terminar (antes chivaría la solución): se abre en lo que estés mirando
  function ponerLichess(ej, camino, color) {
    const b = v.querySelector('#rep-lichess'); if (!b || !b.hidden) return; b.hidden = false;
    b.addEventListener('click', () => {
      if (!navigator.onLine) return aviso('Para verlo en Lichess hace falta conexión');
      const c = camino(); if (c.principal) abrirEnLichess(ej, c.ply, { color, directo: true }); else abrirEnLichess(c, c.jugadas.length, { color, directo: true });
    });
  }
  const siguiente = (res, editarAntes = null) => {
    resultados.push(res);
    const it = sesion[i]; parado = false;
    if (res !== 'nada' && !it.dificil && !calculado && it.tipo !== 'concepto') apuntarDia(it.tipo === 'linea' ? 'l' : 'e').catch(console.error);
    calculado = false; const cabeza = deCabeza; deCabeza = false;
    if (res === 'nada') { /* la dejaste sin encontrar la buena: ni acierto ni fallo */ }
    else if (todos && !it._rep && !enRepaso(it)) { /* fuera de tu repaso: práctica libre, no se apunta en ningún sitio */ }
    else if (!it.dificil && !practica && !it._rep) registrarRespuesta(it, res, cabeza);   // las jugadas difíciles y la práctica no cambian el calendario
    else { const tr = it.dificil ? it.t : it, origen = it._rep ? 'r' : wp ? 'w' : desafio ? 'd' : enCalculo || calcEn.get(i)?.n || calcEn.get(i)?.v ? 'c' : 'p';   // pero sí suman como estudio
      // (6.45.1) Sacada en una sesión de Cálculo: también es un repaso bien hecho. Fallarla no baja nada, y una vez al día
      const vale = enCalculo && !it._rep && !it._momento && res !== 'mal' && enRepaso(it) && !respondidaHoy(it.id) && !(it.datos?.calc && (it.proxima || '') > R.hoyISO());
      if (vale) registrarRespuesta(it, 'bien', cabeza).catch(console.error);
      wpCola = wpCola.then(() => anotarEstudio(tr, origen, res, vale)).catch(() => {}); }
    if (wp && !sesion[i]._rep) { const seg = segundos - segTarjeta; segTarjeta = segundos; const id = sesion[i].id; wpCola = wpCola.then(() => anotarWoodpecker(id, res, seg)).then(x => { if (x) cerradaWp = x; }).catch(() => {}); }
    if (crono) { tiempos.push(segundos - segTarjeta); segTarjeta = segundos; }
    i++;
    if (cerrarTablero) { cerrarTablero(); cerrarTablero = null; }
    if (editarAntes) return pausar(editarAntes);
    if (desafio && res === 'mal') return finalDesafio();   // un fallo: ronda perdida
    i < sesion.length ? pintarTarjeta() : final();
  };
  const botonesNota = () => `<div class="rep-notas">
      <button class="btn mal" data-res="mal">Mal</button>
      <button class="btn regular" data-res="regular">Regular</button>
      <button class="btn bien" data-res="bien">Bien</button></div>`;

  function pintarTarjeta() {
    const real = sesion[i]; sinResolver = true; deCabeza = calculado = false;
    if (real.dificil) return pintarDificil(real);
    if (R.esNueva(real) && !libre(real) && !real._rep) {   // se ha presentado: ya no es nueva, aciertes, falles o salgas a medias
      real.datos = { ...(real.datos || {}), descubiertaEn: R.hoyISO() };
      setTimeout(() => D.guardar('tarjetas', real), 0);
    }
    // la respuesta se guarda siempre en la tarjeta real; aquí solo cambia cómo se presenta
    const t = comoSe.has(real.id) ? { ...real, ...comoSe.get(real.id) } : real;
    if (t.tipo === 'linea') return pintarLinea(t);
    if (t.tipo === 'momento') return pintarMomento(t);
    const c = fichaDeTarjeta(t);
    const b = bloqueRaiz(c.bloque_id);
    const color = b ? col(b.color) : 'var(--suave)';
    if (t.tipo === 'concepto') {
      v.innerHTML = cabecera() + `
        <article class="rep-tarjeta" style="--c:${color}">
          <span class="etq-bloque">${b ? esc(b.nombre) : 'Bandeja'}</span>
          <h1 class="ficha-tit">${esc(c.titulo)}</h1>
          <p class="rep-pregunta">¿Recuerdas la idea? Piénsala antes de darle la vuelta.</p>
          <div id="rep-dorso" hidden>
            ${c.principio ? `<blockquote class="principio">${esc(c.principio)}</blockquote>` : ''}
            ${c.explicacion ? `<div class="md">${md(c.explicacion)}</div>` : '<p class="nota">Esta ficha aún no tiene explicación.</p>'}
            <p class="rep-pregunta">¿Lo sabías?</p>
          </div>
        </article>
        <div class="rep-accion" id="rep-accion"><button class="btn primario ancho" id="rep-girar">Mostrar la respuesta</button></div>`;
      v.querySelector('#rep-girar').addEventListener('click', () => {
        v.querySelector('#rep-dorso').hidden = false;
        v.querySelector('#rep-accion').innerHTML = botonesNota();
      });
    } else pintarEjemplo(t, c, color);
  }

  // EL MENSAJE, como en los puzzles de Lichess (6.30.0): una caja con su icono, siempre en el mismo sitio (encima
  // de los botones). tipo: 'turno' (el rey de tu color) · 'bien' ✓ · 'mal' ✗ · 'mira' (Stockfish piensa) · 'info'
  const ICONO_MSG = { bien: '<path d="M5 12.5l4.6 5L19 7"/>', mal: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>', info: '<path d="M12 11v6M12 7v.2"/>' };
  const iconoMsg = (tipo, color) => (tipo === 'turno' ? `<span class="cg-wrap rm-rey"><piece class="king ${color}"></piece></span>`
    : tipo === 'mira' ? '<i class="rm-mira"></i>' : `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONO_MSG[tipo] || ICONO_MSG.info}</svg>`);
  // ENTRENAR EN EL TABLERO, como un puzzle que sigue: empieza en la pregunta (o
  // desde el principio), tú juegas tus jugadas y la app contesta con las del rival
  // hasta el final. Dos intentos por jugada. La pista es tu comentario de esa
  // jugada (y, si no hay, la idea de la ficha); nunca la jugada.
  // Nota: todo a la primera = Bien; algún fallo o pista = Regular; si se escapa una jugada = Mal.
  // A ciegas (nivel básico): miras la posición, ocultas las piezas y juegas de memoria.
  // Las jugadas del rival se anuncian por escrito. Volver a ver las piezas cuenta como pista.
  // seguir: la línea pasa del tope recomendado (10 / 8 jugadas). Al llegar al tope se pregunta si
  // terminar o seguir; lo que cuenta es hasta el tope (resPrevio), lo de después es práctica.
  function pintarEntreno(op) {
    const { ej, color, inicio = 0, fin = Infinity, ver = 0, aprender = false, etiqueta = '', pregunta, extras = [], nota = '', pie = '', css = 'var(--acento)', alFinal = () => {}, seguir = 0, resPrevio = null, anunciarRival = false, pistas: pistasEscritas = null, explicarAuto = false, unidad = 'línea', linea = null, mirarAtras = false, calc = null, preg = inicio, editarLinea = linea, empieza = '' } = op;
    const nCalc = calc?.n || 0, idTarjeta = sesion[i]?.ref_id;
    // Antes de la pregunta (ver > inicio) las jugadas las pasas tú: ◀ ▶, tocando el tablero (mitad
    // izquierda atrás, derecha adelante) o con las flechas. El porqué de cada una va en una caja de
    // alto fijo encima del tablero, para que el tablero no se mueva.
    let anunciado = !anunciarRival;
    let ciegas = false, ocultadas = false;
    const falladas = new Set(), limpias = new Set();   // índices de tus jugadas: falladas y acertadas a la primera
    const hasta = Math.min(fin, ej.jugadas.length);
    const lado = i => ((ej.fen0.split(' ')[1] === 'b') === (i % 2 === 0) ? 'black' : 'white');
    const mias = desde => ej.jugadas.slice(desde, hasta).filter((_, k) => lado(desde + k) === color).length;
    const desdeTuyas = Math.max(inicio, ver);   // si se ven pasar las jugadas de antes, no cuentan
    const total = mias(desdeTuyas);
    const pistasExtra = extras.filter(([, txt]) => txt);
    let pistas = 0, extrasUsadas = 0, hecho = false, nivelPista = 0;
    v.innerHTML = cabecera() + `
      <article class="rep-tarjeta" style="--c:${css}">
        ${etiqueta}
        ${resPrevio ? preguntaHtml(`<b>Más allá de la jugada ${Math.ceil(inicio / 2)}</b> · Sigue tu línea hasta el final. Es práctica: lo que cuenta ya está anotado.`) : preguntaHtml(pregunta, op.tapada)}
        ${chipDeTarjeta(sesion[i])}
        ${nCalc ? `<div class="rep-calc" id="rep-calc"></div>` : ''}
        ${ver > inicio ? '<div class="rep-viendo" id="rep-viendo" aria-live="polite"></div>' : ''}
        <div class="rep-tablero"></div>
        ${PASO}<div class="rep-com" id="rep-com" aria-live="polite" hidden></div>
        ${mirarAtras ? `<div class="rep-mirar" id="rep-mirar" hidden><button type="button" class="btn peq" data-mirar="-1" aria-label="Jugada anterior">‹</button><span class="rm-txt"></span><button type="button" class="btn peq" data-mirar="1" aria-label="Jugada siguiente">›</button></div>` : ''}
        ${aprender ? leyendaFlechas() : ''}
        <div class="rep-pistas" id="rep-pistas"></div>
        ${ciegasSesion ? '<p class="nota" id="rep-ciegas-txt">Memoriza la posición. Cuando la tengas, oculta las piezas y juega de memoria.</p>' : ''}
        <div id="rep-fin" hidden></div>
        <div class="rep-accion" id="rep-accion">
        <div class="msg-lic" id="rep-msg" aria-live="polite"><span class="rm-ico"></span><div><b id="rep-aviso"></b><small id="rep-prog"></small></div></div>
        <div class="fila-btn rep-ver" id="rep-ver"${ver > inicio ? '' : ' hidden'}>
          <button class="btn" id="rep-ver-ant" aria-label="Jugada anterior">◀</button>
          <button class="btn primario" id="rep-ver-sig">Siguiente ▶</button>
          <button class="btn" id="rep-ver-fin">⏭ ${empieza ? 'Empezar' : 'Pregunta'}</button>
        </div>
        ${calc && !nCalc ? '<div class="rep-calc-elige" id="rep-calc-elige" hidden></div>' : ''}
        <div id="rep-juicio" aria-live="polite" hidden></div>
        <div class="fila-btn" id="rep-castigo" hidden><button type="button" class="btn" data-castigo="otra">↻ Verlo otra vez</button><button type="button" class="btn primario" data-castigo="seguir"></button></div>
        <div class="fila-btn" id="rep-ayuda"${aprender || ver > inicio ? ' hidden' : ''}>
          <button class="btn" id="rep-pista">${ico('guia', 'peq')} Pista</button>
          ${nCalc > 1 ? `<button class="btn" id="rep-ensename">${ico('ojo', 'peq')} <span>Enséñame una</span></button>` : ''}
          ${calc && !nCalc ? `<button class="btn" id="rep-calculo">${ico('calculo', 'peq')} Cálculo</button>` : ''}
          <button class="btn" id="rep-ciegas"${nCalc ? ' hidden' : ''}>${ico('ojo', 'peq')} <span>${ciegasSesion ? 'Ya la tengo: ocultar' : 'A ciegas'}</span></button>
          <button class="btn" id="rep-nose">No lo sé</button>
        </div>
        ${wp || aprender || repetir || desafio ? '' : `<div class="rep-repetir" id="rep-repetir" hidden><span>Repetir <small>(práctica, no cuenta)</small></span>
          ${[3, 5, 10].map(n => `<button type="button" class="btn peq" data-repetir="${n}">×${n}</button>`).join('')}</div>`}
        <button class="btn primario ancho" id="rep-sig" hidden>Siguiente</button>
        </div>
        <div class="rep-enlaces"><button type="button" class="btn-lichess" id="rep-lichess" hidden>Ver en Lichess ↗</button>
          ${(sesion[i]?.tipo === 'ejemplo' || sesion[i]?.tipo === 'momento') && !sesion[i]._momento && !desafio ? `<button type="button" class="btn-lichess" id="rep-revisar">${marcadoRevisar(sesion[i]) ? '✓ Para revisar' : 'Revisar este ejercicio'}</button>` : ''}${botonLapiz(sesion[i])}${quitable(sesion[i]) ? '<button type="button" class="btn-lichess" id="rep-quitar" hidden>Quitar de mis tarjetas</button>' : ''}</div>
      </article>`;
    v.querySelector('#rep-quitar')?.addEventListener('click', async e => {
      const b = e.currentTarget, m = D.obtener('momentos', sesion[i].ref_id), si = m.es_ejercicio; b.disabled = true;
      await quitarDeTarjetas(m, si); b.disabled = false; b.textContent = si ? '↩ Devolverlo a mis tarjetas' : 'Quitar de mis tarjetas';
      aviso(si ? 'Quitado. El error sigue en su partida' : 'Vuelve a tus tarjetas');
    });
    v.querySelector('#rep-revisar')?.addEventListener('click', async e => {
      const btn = e.currentTarget, si = await alternarRevisar(sesion[i]);
      btn.textContent = si ? '✓ Para revisar' : 'Revisar este ejercicio';
      aviso(si ? 'Apuntado en «Ejercicios para revisar» (Entrenar)' : 'Quitado de la lista para revisar');
    });
    // mientras ves cómo se llega a la pregunta, tocar el tablero también pasa: mitad derecha,
    // adelante; mitad izquierda, atrás. En tu turno el tablero vuelve a ser para mover.
    // Ojo: en el móvil el tablero (chessground) cancela el «click» de los toques para poder
    // arrastrar piezas; por eso se escuchan los «pointer» (que llegan siempre, dedo o ratón) en
    // la fase de captura, y solo cuenta un toque corto y quieto. Se mide sobre el tablero mismo.
    const zonaTab = v.querySelector('.rep-tablero');
    let toque = null;
    zonaTab.addEventListener('pointerdown', e => {
      toque = entreno.viendo() && e.isPrimary ? { x: e.clientX, y: e.clientY, t: Date.now() } : null;
    }, true);
    zonaTab.addEventListener('pointercancel', () => { toque = null; }, true);
    zonaTab.addEventListener('pointerup', e => {
      const tq = toque; toque = null;
      if (!tq || !entreno.viendo() || Math.hypot(e.clientX - tq.x, e.clientY - tq.y) > 12 || Date.now() - tq.t > 600) return;
      const r = (zonaTab.querySelector('.tablero') || zonaTab).getBoundingClientRect();
      const atras = e.clientX - r.left < r.width / 2;
      if (atras) entreno.verAnterior(); else entreno.verSiguiente();
      // un destello en el lado tocado, para saber qué ha pasado
      const f = document.createElement('span');
      f.className = 'rep-destello ' + (atras ? 'izq' : 'der'); f.textContent = atras ? '◀' : '▶';
      zonaTab.append(f); setTimeout(() => f.remove(), 450);
    }, true);
    const ponerCiegas = si => {
      ciegas = si;
      v.querySelector('.rep-tablero').classList.toggle('a-ciegas', si);
      v.querySelector('#rep-ciegas span').textContent = si ? 'Ver piezas' : 'A ciegas';
      v.querySelector('#rep-ciegas-txt')?.remove();
    };
    // Sin texto: «Tu turno» (o que mires, si aún estás viendo las jugadas de antes). Al terminar, el resultado va aparte
    const avisar = (txt, cls) => {
      const caja = v.querySelector('#rep-msg'), mirando = ver > inicio && !v.querySelector('#rep-ver').hidden, tipo = txt ? cls || 'info' : mirando ? 'info' : 'turno';
      caja.hidden = hecho;
      if (caja.dataset.tipo !== tipo) { caja.dataset.tipo = tipo; caja.firstElementChild.innerHTML = iconoMsg(tipo, color); }
      v.querySelector('#rep-aviso').textContent = txt || (mirando ? 'Mira las jugadas de antes' : 'Tu turno');
    };
    // Previsualizar: las jugadas que hay que imaginar (las ya enseñadas, apagadas) y, la primera vez, cómo se juega
    const pintarCalc = () => {
      const caja = v.querySelector('#rep-calc'); if (!caja) return;
      const primera = !localStorage.getItem('mdp-calculo-visto');
      caja.innerHTML = imaginaHtml(ej, inicio - nCalc * 2, nCalc, nCalc - entreno.faltan()) + (primera ? '<p class="rc-como">El tablero no se mueve. Juega desde ahí: toca donde <b>estaría</b> tu pieza y, después, su casilla de llegada.</p>' : '');
      if (primera) localStorage.setItem('mdp-calculo-visto', '1');
    };
    const sinCalculo = () => { v.querySelector('#rep-calculo')?.remove(); v.querySelector('#rep-calc-elige')?.remove(); };
    const empezarCalculo = (n, conVariante) => { calcEn.set(i, { n, v: conVariante }); if (cerrarTablero) { cerrarTablero(); cerrarTablero = null; } pintarTarjeta(); };
    const prog = () => {   // cuenta solo tus jugadas
      const hechas = total - mias(Math.max(desdeTuyas, Math.min(entreno.ply(), ej.jugadas.length)));
      v.querySelector('#rep-prog').textContent = `${aprender ? 'Aprendiendo · ' : ''}${color === 'white' ? 'Juegas con blancas' : 'Juegas con negras'}${total > 1 ? ` · jugada ${Math.min(hechas + 1, total)} de ${total}` : ''}`;
    };
    avisar('');
    // Si caes en la celada tal cual, el castigo es el que está preparado, con sus comentarios
    const juzgarCelada = async (buena, mia, antes) => { const j = await juzgar(buena, mia, antes), c = op.caida, x = c?.ej.jugadas[c.k];
      return j?.nivel === 'mal' && x && x.fen.split(' ').slice(0, 2).join() === mia.split(' ').slice(0, 2).join() && c.ej.jugadas.length > c.k + 1 ? { ...j, castigo: c.ej.jugadas.slice(c.k + 1), frase: fraseCastigo(antes || mia, c.ej.jugadas.at(-1).fen, color === 'white' ? 'w' : 'b', j.cp) } : j; };
    const entreno = crearEntrenoLinea(v.querySelector('.rep-tablero'), ej, {
      color, inicio, fin, ver, aprender, pedirPromocion, verIdeas: !!sesion[i]._rep, calculo: nCalc * 2, pausaInicio: anunciarRival ? 1400 : 550, pistas: pistasEscritas, explicarAuto, cajaVer: v.querySelector('#rep-viendo'), mirarAtras,
      juez: aprender ? null : juzgarCelada, medir: barraDe, todasBuenas: !!op.todasBuenas, maxIntentos: desafio ? 1 : 2, castigoAparte: wp,
      alMirar: m => pintarMirar(m),
      otraLinea: linea ? (fen, uci) => otraLineaTuya(fen, uci, linea) : null,
      alVer: (jugada, comentario, ultima, { alInicio = false } = {}) => {   // cómo se llega a la pregunta, a tu ritmo
        if (alInicio) return inicioVer();
        const viendo = v.querySelector('#rep-viendo');
        if (!ultima) {
          viendo.classList.remove('pregunta');
          viendo.innerHTML = `<b>${esc(jugada)}</b> ${comentario ? F.conFuentes(comentario) : ''}`;
          viendo.scrollTop = 0;
          v.querySelector('#rep-ver').hidden = false;
          v.querySelector('#rep-ayuda').hidden = true;
          return botonesVer();
        }
        // Tu turno: la caja cambia de color y lo dice claro; ▶ y los toques ya no pasan nada.
        // Si aún no has intentado nada, «◀ Volver a mirar» deja repasar lo de antes.
        viendo.classList.add('pregunta');
        viendo.innerHTML = `<p class="rv-turno"><span>Ahora tú</span><button type="button" class="rv-volver" id="rv-volver">◀ Volver a mirar</button></p>
          ${comentario ? `<p class="rv-com"><b>${esc(jugada)}</b> ${F.conFuentes(comentario)}</p>` : ''}`;
        viendo.scrollTop = 0;
        v.querySelector('#rep-pistas').innerHTML = '';
        v.querySelector('#rep-ver').hidden = true;
        v.querySelector('#rep-ayuda').hidden = aprender;
        avisar('');
        if (ajustes().vibrar !== false) try { navigator.vibrate?.(25); } catch {}
        prog();
      },
      alTurno: ({ comentario }) => {   // aprendiendo (flecha) o repitiendo: tu comentario aquí, sin pedir pista
        if (comentario) v.querySelector('#rep-pistas').insertAdjacentHTML('beforeend', `<p class="pista-rep"><b>Idea:</b> ${F.conFuentes(comentario)}</p>`);
        if (aprender) avisar('Juega la de la flecha', 'turno');
      },
      alRival: (jugada, comentario) => {   // la respuesta del rival y su porqué (tu comentario en esa jugada); tu idea de antes sigue
        setTimeout(() => pintarMirar(null), 0);
        if (ciegas) avisar(`El rival juega ${jugada}`);
        if (!anunciado) {   // la jugada de antes de la pregunta: al empezar, solo la pregunta (su comentario chivaría)
          anunciado = true; avisar(`Han jugado ${jugada}. Tu turno`, 'turno');
          return;
        }
        const caja = v.querySelector('#rep-pistas');
        caja.querySelectorAll('.pista-rep.rival, .pista-rep:not(.idea)').forEach(x => x.remove());
        if (comentario) caja.insertAdjacentHTML('beforeend', `<p class="pista-rep rival"><b>${esc(jugada)}</b> ${F.conFuentes(comentario)}</p>`);
      },
      alJugada: ({ ok, otraVez, perdida, jugada, comentario, ply: p, alternativa, sigue, otraLinea, imposible, ...x }) => {
        setTimeout(() => pintarMirar(null), 0);
        if (imposible) return avisar('Esa no se puede hacer ahí. No cuenta como fallo: prueba otra', 'info');
        sinCalculo();
        if (otraLinea) { juicio(`<p>${esc(otraLinea)}</p>`, ' idea'); return avisar('Es de otra línea tuya', 'info'); }   // jugada de otra línea tuya: ni fallo ni pista, repites
        v.querySelector('#rv-volver')?.remove();
        // Stockfish mira tu jugada (el reloj, si lo hay, se para)
        v.querySelector('#rep-ayuda').hidden = !!(x.juzgando || x.castigo); parado = !!(x.juzgando || x.castigo);
        juicio('');
        if (x.juzgando) return avisar('Stockfish la mira…', 'mira');
        if (x.sinFallo) return noEsFallo(x);
        if (!otraVez) nivelPista = 0;
        if (!aprender) {
          if (otraVez) falladas.add(p);
          else if (perdida) falladas.add(p - 1);
          else if (ok && !falladas.has(p - 1)) limpias.add(p - 1);
        }
        if (!otraVez) {   // si fallas, sigue a la vista lo que jugó el rival; al acertar (o al enseñarte la buena), tu idea
          v.querySelector('#rep-pistas').innerHTML = comentario && !aprender ? `<p class="pista-rep idea">${explicarAuto ? '' : '<b>Tu idea:</b> '}${F.conFuentes(comentario)}</p>` : '';
        }
        if (aprender && otraVez) return avisar('Esa no: juega la de la flecha', 'mal');
        if (otraVez && x.juicio) {
          prog();
          return contarCastigo(x);
        }
        if (alternativa && op.todasBuenas) avisar('¡No has caído!', 'bien');
        else if (alternativa) avisar(sigue ? '¡También buena! Sigue' : '¡También buena!', 'bien');   // otra jugada buena: acierto igual, y se sigue por ella
        else if (ok) avisar(entreno.ply() < entreno.total() ? '¡Buena jugada! Sigue' : '¡Buena jugada!', 'bien');
        else if (otraVez && desafio) {   // en el desafío no hay segundo intento: se pierde la ronda y ves la buena
          avisar('No es esa: ronda perdida.', 'mal');
          setTimeout(() => { entreno.noLoSe(); perderDesafio(); }, 600);
        }
        else if (otraVez) avisar('No es esa. Te queda un intento', 'mal');
        else if (perdida && desafio) { avisar('No es esa: ronda perdida.', 'mal'); perderDesafio(); }
        else if (perdida) avisar(`La buena era ${jugada}. Sigue`, 'mal');
        prog();
      },
      alTerminar: ({ errores, perdidas }) => {
        if (hecho) return; hecho = true; sinResolver = false;
        const vv = v.querySelector('#rep-viendo');
        if (vv) { vv.classList.remove('pregunta'); vv.innerHTML = '<span class="nota">Terminado: el resultado, debajo del tablero.</span>'; }
        if (ciegas) ponerCiegas(false);   // al terminar se ven las piezas
        const res = resPrevio || (desafio && (errores || perdidas) ? 'mal' : aprender ? 'bien' : perdidas ? 'mal' : errores || pistas ? 'regular' : 'bien');
        if (!resPrevio) alFinal({ falladas, limpias, res });
        v.querySelector('#rep-ayuda').hidden = true; sinCalculo();
        // Llegas al tope recomendado y la línea sigue: ¿terminar aquí o seguir?
        if (seguir > hasta && !resPrevio) {
          const jug = Math.ceil(hasta / 2);
          avisar('');
          const caja = v.querySelector('#rep-fin');
          const quedan = Math.ceil((seguir - hasta) / 2);
          caja.innerHTML = `<div class="rep-tope"><b>Jugada ${jug}: hasta aquí lo recomendado</b>
            <p>Hasta aquí, <span class="rep-res-txt ${res}">${res === 'bien' ? 'todo a la primera' : res === 'regular' ? 'con algún tropiezo (Regular)' : 'se te escapó alguna (Mal)'}</span>. Tu línea sigue ${quedan} ${quedan === 1 ? 'jugada' : 'jugadas'} más: si sigues, es práctica y no cuenta como error.</p></div>`;
          caja.hidden = false;
          // los dos botones, abajo y a mano (en el móvil, fijos sobre la barra)
          const acc = v.querySelector('#rep-accion');
          acc.insertAdjacentHTML('afterbegin', '<div class="rep-tope-acc" id="rep-tope-acc"><button class="btn primario" id="rep-seguir">Seguir la línea</button><button class="btn" id="rep-terminar">Terminar aquí</button></div>');
          acc.querySelector('#rep-seguir').addEventListener('click', () => { entreno.cerrar(); pintarEntreno({ ...op, inicio: hasta, ver: hasta, fin: seguir, seguir: 0, resPrevio: res, aprender }); });
          acc.querySelector('#rep-terminar').addEventListener('click', () => { acc.querySelector('#rep-tope-acc')?.remove(); mostrarFin(); });
          return;
        }
        mostrarFin();
        function mostrarFin() {
        destapar(); if (nCalc && res === 'bien') deCabeza = true;
        const texto = desafio ? (res === 'mal' ? 'Ronda perdida: aquí se acaba el desafío.' : res === 'regular' ? 'Resuelto con pista: cuenta a medias.' : '¡Resuelto a la primera!')
          : resPrevio ? `Línea completa. Lo que cuenta es hasta la jugada ${Math.ceil(inicio / 2)}: ${res === 'bien' ? 'Bien' : res === 'regular' ? 'Regular' : 'Mal'}.`
          : aprender ? `${unidad === 'tramo' ? 'Tramo aprendido' : 'Línea aprendida'}. Volverá mañana para que ${unidad === 'tramo' ? 'lo' : 'la'} juegues tú solo.`
          : res === 'bien' ? `¡Perfecto, todo a la primera${ocultadas ? ' y a ciegas' : nCalc ? ' y calculado de cabeza' : ''}!` : res === 'regular' ? 'Bien, con algún tropiezo o pista: cuenta como Regular.'
          : `${perdidas === 1 ? 'Se te escapó 1 jugada' : `Se te escaparon ${perdidas} jugadas`}.${libre(sesion[i]) ? '' : ' Volverá mañana.'}`;
        v.querySelector('#rep-ayuda').hidden = true;
        avisar('');
        const fin = v.querySelector('#rep-fin');
        fin.innerHTML = `<p class="rep-resultado ${res}">${texto}</p>
          <p class="p-jug rep-linea-txt">${textoJugadas(ej)}</p>
          ${nota ? `<p class="comentario-jug">${F.conFuentes(nota)}</p>` : ''}
          ${pie ? `<p class="nota">${pie}</p>` : ''}`;
        fin.hidden = false;
        const rr = v.querySelector('#rep-repetir'); if (rr) rr.hidden = false;
        ponerLapiz(res);
        aLibre();
        ponerCaida(errores);
        const sig = v.querySelector('#rep-sig');
        sig.hidden = false;
        // (6.37.0) La línea entera, y ahora sin libro: contra Stockfish hasta la 15
        if (unidad === 'línea' && linea && !desafio && !sesion[i]?._rep && linea.l.tipo !== 'trampa' && SR.puedeSeguir(leerRO(linea.l.pgn))) {
          sig.insertAdjacentHTML('beforebegin', '<button type="button" class="btn ancho" id="rep-15">Seguir hasta la 15</button>');
          v.querySelector('#rep-15').addEventListener('click', () => siguiente(res, SR.urlHasta15(linea.a, linea.l, location.hash)));
        }
        if (desafio && (res === 'mal' || i === sesion.length - 1)) sig.textContent = 'Ver el resultado';
        sig.addEventListener('click', () => siguiente(res));
        // ×3 / ×5 / ×10: las repeticiones entran justo después, como práctica; luego sigue tu repaso
        rr?.addEventListener('click', e => {
          const b = e.target.closest('[data-repetir]'); if (!b) return;
          const n = +b.dataset.repetir, real = sesion[i];
          const base = { ...real }; delete base._rep;
          sesion.splice(i + 1, 0, ...Array.from({ length: n }, (_, k) => ({ ...base, _rep: { n: k + 1, de: n, varios: false } })));
          siguiente(res);
        });
        }
      },
    });
    cerrarTablero = () => entreno.cerrar();
    if (!aprender) setTimeout(() => { if (v.isConnected) prepararMotor(); }, 1200);   // Stockfish, despierto por si hace falta
    // Buena o floja, pero no la que toca: no es un fallo. Se busca otra, se edita (lápiz) o se deja sin contar
    // El juicio va junto a los botones: en el móvil se lee sin deslizar, y sin tapar el tablero
    function juicio(html, clase = '') {
      const caja = v.querySelector('#rep-juicio');
      caja.className = 'pista-rep juicio' + clase; caja.innerHTML = html; caja.hidden = !html;
      if (html) requestAnimationFrame(() => {
        const barra = v.querySelector('#rep-accion'), sobra = v.querySelector('.rep-tablero').getBoundingClientRect().bottom + 6 - barra.getBoundingClientRect().top;
        if (getComputedStyle(barra).position === 'fixed' && sobra > 0) window.scrollBy({ top: sobra, behavior: 'smooth' });
      });
      return caja;
    }
    function noEsFallo({ juicio: j, mia, principal, errores }) {
      const real = sesion[i], enLinea = editarLinea && !inversa;
      const titulo = j.nivel === 'igual' ? `Buena, pero no es la ${enLinea ? 'de tu línea' : 'del ejercicio'}. Busca otra` : 'No es fallo, pero hay algo mejor';
      const puede = principal && (enLinea || editable(real)) && !real._rep;
      avisar(titulo, 'info');
      const caja = juicio(`<p><b>${esc(mia.jugada)}</b> ${esc(j.texto)}</p>
        ${puede || !(errores || desafio) ? `<div class="ju-acc">${puede ? `<button type="button" class="btn-ico ju-lapiz" aria-label="${enLinea ? 'Añadirla a tu apertura' : 'Editar el ejercicio'}" title="${enLinea ? 'Añadirla a tu apertura' : 'Editar el ejercicio'}">${ico('editar', 'peq')}</button>` : ''}
          ${enLinea && !real._rep && !desafio ? '<button type="button" class="btn peq ju-seguir">Seguir por aquí</button>' : ''}
          ${errores || desafio ? '' : '<button type="button" class="btn peq ju-dejar">Dejarlo: no cuenta</button>'}</div>` : ''}`, ' idea');
      caja.querySelector('.ju-seguir')?.addEventListener('click', () => pausar(`#/sin-red/seguir?ap=${editarLinea.a.id}&l=${editarLinea.l.id}&ply=${mia.k}&san=${encodeURIComponent(mia.san)}&volver=${encodeURIComponent(location.hash)}`));
      caja.querySelector('.ju-lapiz')?.addEventListener('click', () => {
        if (enLinea) return pausar(`#/editar-linea/${editarLinea.a.id}?l=nueva&base=${editarLinea.l.id}&ply=${mia.k}&san=${encodeURIComponent(mia.san)}&volver=${encodeURIComponent(location.hash)}`);
        if (j.nivel === 'igual') propuesta = { ref: real.ref_id, k: mia.k - preg, jugadas: [{ san: mia.san, uci: mia.uci, fen: mia.fen, comentario: '', formas: [] }] };
        pausar(hashEditar(real));
      });
      caja.querySelector('.ju-dejar')?.addEventListener('click', () => {
        if (hecho || !entreno.dejar()) return;
        hecho = true; sinResolver = false; destapar(); avisar('');
        if (ciegas) ponerCiegas(false);
        juicio(''); v.querySelector('#rep-pistas').innerHTML = '';
        v.querySelector('#rep-ayuda').hidden = true; sinCalculo();
        const fin = v.querySelector('#rep-fin');
        fin.innerHTML = `<p class="rep-resultado nada">Sin contar: ni acierto ni fallo.</p><p class="p-jug rep-linea-txt">${textoJugadas(ej)}</p>${pie ? `<p class="nota">${pie}</p>` : ''}`;
        fin.hidden = false; ponerLapiz('nada'); aLibre();
        const sig = v.querySelector('#rep-sig'); sig.hidden = false;
        sig.addEventListener('click', () => siguiente('nada'));
      });
    }
    // El tablero, libre. En el Desafío solo sale «Ver en Lichess»
    let rp = null;
    function aLibre() {
      const real = entreno.ej(), en = entreno.ply();
      if (desafio) return ponerLichess(real, () => ({ principal: true, ply: entreno.ply() }), color);
      v.querySelector('#rep-mirar')?.remove(); v.querySelector('#rep-viendo')?.remove(); v.querySelector('#rep-pistas').innerHTML = '';
      const x = entreno.libre(u => rp.jugar(u));
      rp = abrirLibre({ ...x, ej: real, hasta: Math.min(entreno.total(), real.jugadas.length), en, color, explicar: entreno.explicar });
    }
    // Al terminar: «Ver el error» (lo que fallaste, hasta el final) o, en una celada en la que no caíste, «Ver qué habría pasado»
    let ultimoError = null;
    function ponerCaida(errores) {
      const c = op.caida, x = c ? { k: c.k, primera: c.ej.jugadas[c.k], resto: c.ej.jugadas.slice(c.k + 1), fen: c.k ? c.ej.jugadas[c.k - 1].fen : c.ej.fen0 } : ultimoError ? { k: ultimoError.mia.k, primera: ultimoError.mia, resto: ultimoError.juicio.castigo, antes: ultimoError.juicio.antes, despues: ultimoError.juicio.despues } : null;
      if (!x?.primera || !x.resto.length) return;
      if (c) {
        const p = x.fen.split(' ');
        v.querySelector('#rep-fin').insertAdjacentHTML('afterbegin', `<div class="celada-caja peligro"><b>¡Peligro! Celada a la vista</b><p>${c.nombre ? esc(c.nombre) + '. ' : ''}${errores ? 'Así se cae' : 'Así habrías caído'}: ${esc(textoSecuencia(c.ej.jugadas.slice(c.k), p[1], +p[5] || 1))}</p></div>`);
      }
      const txt = errores ? 'Ver el error' : 'Ver qué habría pasado';
      v.querySelector('#rep-sig').insertAdjacentHTML('beforebegin', `<button type="button" class="btn ancho" id="rep-caida">${txt}</button>`);
      const b = v.querySelector('#rep-caida'), ver = async () => { if (rp) { rp.castigo(rp.caida(x.k, x.primera, x.resto, x)); b.textContent = '↻ Verlo otra vez'; return; } b.disabled = true; const bien = await entreno.ensenarLinea(x.primera, x.resto, { antes: x.antes ?? null }); if (bien && b.isConnected) { b.disabled = false; b.textContent = '↻ Verlo otra vez'; } };
      b.addEventListener('click', ver);
      if (c?.auto && !errores) setTimeout(() => { if (b.isConnected && !b.disabled) ver(); }, 1300);
    }
    // Mala: qué pasa y cómo te castiga. Con reloj (Woodpecker), solo si lo pides
    function contarCastigo({ juicio: j, mia, castigo, ultimo, aparte }) {
      ultimoError = { juicio: j, mia };
      const p = mia.fen.split(' '), titulo = 'No es esa' + (castigo ? '' : '. Te queda un intento');
      const linea = j.castigo.length ? textoSecuencia(j.castigo, p[1], +p[5] || 1) : '';
      avisar(titulo, 'mal');
      const contar = () => juicio(`<p><b>${esc(mia.jugada)}</b> ${esc(j.texto)}${linea ? ` Mira: <b>${esc(linea)}</b>` : ''}${j.frase ? ` <b class="ju-frase">${esc(j.frase)}</b>` : ''}${linea ? `<small class="ju-asi">${ASI_SIGUE}</small>` : ''}</p>`, ' ko');
      const fila = (txt, ver) => {
        parado = true; v.querySelector('#rep-ayuda').hidden = true;
        const f = v.querySelector('#rep-castigo'); f.hidden = false;
        f.querySelector('[data-castigo="otra"]').hidden = !j.castigo.length;
        f.querySelector('[data-castigo="seguir"]').textContent = txt;
        if (ver) entreno.castigar();
      };
      if (aparte) {
        return juicio(`<button type="button" class="btn peq ju-porque">¿Por qué no?</button>`, ' ko').querySelector('.ju-porque').addEventListener('click', () => { contar(); fila('Intentarlo', true); });
      }
      contar();
      if (castigo) fila(ultimo ? 'Ver la buena' : 'Intentarlo', false);
    }
    v.querySelector('#rep-castigo').addEventListener('click', e => {
      const b = e.target.closest('[data-castigo]'); if (!b) return;
      if (b.dataset.castigo === 'otra') return entreno.castigar();
      v.querySelector('#rep-castigo').hidden = true; parado = false; juicio('');
      v.querySelector('#rep-ayuda').hidden = false; avisar('Te queda un intento', 'turno');
      entreno.trasCastigo(); pintarMirar(null);
    });
    pintarCalc();
    // Pista al previsualizar: con 3 jugadas las enseña una a una; con 2, solo la primera; con 1, no hay
    v.querySelector('#rep-ensename')?.addEventListener('click', async e => {
      const b = e.currentTarget; if (b.disabled || !entreno.imaginando()) return;
      b.disabled = true; pistas++;
      await entreno.ensenarUna();
      pintarCalc();
      const quedan = entreno.faltan();
      if (!quedan || nCalc === 2) b.remove();
      else { b.disabled = false; b.querySelector('span').textContent = quedan === 1 ? 'Enséñamelas todas' : 'Enséñame otra'; }
    });
    // «Cálculo»: previsualizar (cuántas jugadas antes), calcular la variante hasta el final, o las dos cosas
    v.querySelector('#rep-calculo')?.addEventListener('click', () => {
      const caja = v.querySelector('#rep-calc-elige');
      caja.hidden = !caja.hidden; if (caja.hidden) return;
      let n = 0, conV = calc.tuyas > 1;
      const pinta = () => {
        const op = (k, v, t, on) => `<button type="button" class="btn${on ? ' on' : ''}" data-${k}="${v}" aria-pressed="${on}">${t}</button>`;
        caja.innerHTML = `<p><span>Previsualizar</span>${calc.hay ? `<span class="rc-n">${op('previas', 0, 'No', !n)}${Array.from({ length: Math.min(MAX_CALCULO, calc.hay) }, (_, k) => op('previas', k + 1, k + 1, n === k + 1)).join('')}</span>`
            : `<small>Sin jugadas anteriores.${calc.editar ? ` <a href="#/ejemplo/${idTarjeta}?previas=1" id="rc-previas">Añadirlas</a>` : ''}</small>`}</p>
          <p><span>Calcular</span>${calc.tuyas > 1 ? `<span class="rc-n">${op('variante', 0, 'No', !conV)}${op('variante', 1, `${calc.tuyas} jugadas`, conV)}</span>` : '<small>Solo tiene 1 jugada tuya.</small>'}</p>
          <button type="button" class="btn primario ancho" id="rc-empezar"${n || conV ? '' : ' disabled'}>Empezar</button>`;
        caja.querySelector('#rc-empezar').addEventListener('click', () => empezarCalculo(n, conV));
        caja.querySelector('#rc-previas')?.addEventListener('click', e => { e.preventDefault(); pausar(e.currentTarget.getAttribute('href')); });
      };
      caja.onclick = e => {
        const b = e.target.closest('[data-previas], [data-variante]'); if (!b) return;
        if (b.dataset.previas) n = +b.dataset.previas; else conV = b.dataset.variante === '1';
        pinta();
      };
      pinta();
    });
    // Desafío: al primer fallo se acaba la ronda. La buena ya está en el tablero (puedes seguir
    // jugando el ejercicio si quieres); el resultado, con un toque
    function perderDesafio() {
      if (hecho) return; hecho = true; destapar(); aLibre();
      v.querySelector('#rep-ayuda').hidden = true;
      const fin = v.querySelector('#rep-fin');
      fin.innerHTML = `<p class="rep-resultado mal">La buena la tienes en el tablero.</p><p class="p-jug rep-linea-txt">${textoJugadas(ej)}</p>`;
      fin.hidden = false;
      const sig = v.querySelector('#rep-sig');
      sig.textContent = 'Ver el resultado'; sig.hidden = false;
      sig.addEventListener('click', () => siguiente('mal'));
    }
    // Las jugadas de antes del ejercicio: ‹ › debajo del tablero, solo en tu turno
    function pintarMirar(m) {
      const fila = v.querySelector('#rep-mirar'); if (!fila || !entreno) return;
      const viendo = m || null, puede = viendo || entreno.puedeMirar();
      fila.hidden = !puede; if (!puede) return;
      fila.classList.toggle('on', !!viendo);
      fila.querySelector('[data-mirar="-1"]').disabled = !!viendo && viendo.k === 0;
      fila.querySelector('[data-mirar="1"]').disabled = !viendo;
      fila.querySelector('.rm-txt').innerHTML = viendo ? `Mirando: <b>${esc(viendo.jugada)}</b> · toca el tablero para volver` : 'Jugadas anteriores';
    }
    v.querySelector('#rep-mirar')?.addEventListener('click', e => { const b = e.target.closest('[data-mirar]'); if (b) entreno.mirar(+b.dataset.mirar); });
    prog();
    if (!anunciado) avisar(`Mira: juegan las ${color === 'white' ? 'negras' : 'blancas'}…`, 'info');
    // Pista por escalones: 1) tu comentario y la pieza que hay que mover; 2) tus flechas de esta
    // posición (o la jugada, si no dibujaste ninguna); después, la idea de la ficha
    v.querySelector('#rep-pista').addEventListener('click', () => {
      sinCalculo();
      const caja = v.querySelector('#rep-pistas');
      if (nivelPista < 2) {
        const n = entreno.pistaTablero(++nivelPista);
        if (n) {
          pistas++;
          const propia = nivelPista === 1 ? entreno.pista() : null;
          if (nivelPista === 1) caja.innerHTML = propia ? `<p class="pista-rep"><b>Pista:</b> ${F.conFuentes(propia)}</p>` : `<p class="pista-rep"><span class="pista-nota">${entreno.imaginando() ? 'Tu jugada sale de la casilla marcada' : 'La pieza que hay que mover está marcada'}. ¿Otra pista? Vuelve a pulsar.</span></p>`;
          else caja.insertAdjacentHTML('beforeend', `<p class="pista-rep"><span class="pista-nota">${n === 3 ? 'Esta es la jugada.' : 'Tus flechas de esta posición.'}</span></p>`);
          return;
        }
      }
      if (extrasUsadas < pistasExtra.length) {
        const [b, txt] = pistasExtra[extrasUsadas++];
        pistas++; caja.insertAdjacentHTML('beforeend', `<p class="pista-rep"><b>${esc(b)}:</b> ${esc(txt)}</p>`);
        return;
      }
      caja.insertAdjacentHTML('beforeend', '<p class="pista-rep">No hay más pistas. Escribe un comentario en esta jugada al editar y la tendrás la próxima vez.</p>');
    });
    v.querySelector('#rep-nose').addEventListener('click', () => { entreno.noLoSe(); if (desafio) perderDesafio(); });
    v.querySelector('#rep-ver-sig').addEventListener('click', () => entreno.verSiguiente());
    v.querySelector('#rep-ver-ant').addEventListener('click', () => entreno.verAnterior());
    v.querySelector('#rep-ver-fin').addEventListener('click', () => entreno.verHastaPregunta());
    v.querySelector('#rep-viendo')?.addEventListener('click', e => { if (e.target.closest('#rv-volver')) entreno.verAnterior(); });
    // ◀ apagado al principio; debajo del tablero, por dónde vas
    function botonesVer() {
      v.querySelector('#rep-ver-ant').disabled = !entreno.puedeAtras();
      v.querySelector('#rep-prog').textContent = empieza || `Jugada ${Math.max(1, Math.ceil(entreno.ply() / 2))} de ${Math.ceil(ver / 2)}`;
      avisar('');
    }
    // Antes de la primera jugada: la introducción (si la hay) y cómo pasar
    function inicioVer() {
      const viendo = v.querySelector('#rep-viendo');
      viendo.classList.remove('pregunta');
      viendo.innerHTML = ej.comentario0?.trim() ? F.conFuentes(ej.comentario0.trim())
        : `<b>Pasa las jugadas</b> <span class="nota">con <b>▶</b> o tocando el lado derecho del tablero.</span>`;
      viendo.scrollTop = 0;
      v.querySelector('#rep-pistas').innerHTML = '';
      v.querySelector('#rep-ver').hidden = false;
      v.querySelector('#rep-ayuda').hidden = true;
      botonesVer();
      v.querySelector('#rep-prog').textContent = empieza || '';
    }
    if (entreno.viendo()) inicioVer();
    v.querySelector('#rep-ciegas').addEventListener('click', () => {
      if (ciegas) pistas++;   // volver a mirar cuenta como pista
      else ocultadas = true;
      sinCalculo();
      ponerCiegas(!ciegas);
    });
  }
  // «Practicar más en Lichess» con el tema de la ficha (o el de su teoría original)
  const masEnLichess = c => {
    const k = c && (c.practica_lichess || biblioItem(c.original?.id)?.lichess);
    return k ? ` · <a href="${esc(urlPractica(k))}" target="_blank" rel="noopener">${ico('externo', 'peq')} Practicar más en Lichess</a>` : '';
  };
  const quienJuega = (ej, i) => { const f = i <= 0 ? ej.fen0 : ej.jugadas[i - 1].fen; return f.split(' ')[1] === 'b' ? 'black' : 'white'; };
  const juegan = c => (c === 'white' ? 'Juegan blancas' : 'Juegan negras');
  // Al terminar, el nombre y la pregunta completa salen siempre
  const destapar = () => { const p = v.querySelector('.rep-pregunta.con-nombre'); if (p) { p.classList.add('hecha'); p.classList.remove('tapada'); }
    const t = sesion[i], enl = v.querySelector('.rep-enlaces'); if (enl && t?.tipo === 'ejemplo' && !enl.querySelector('.ej-creado')) enl.insertAdjacentHTML('beforeend', etiquetaNivel(D.obtener('ejemplos', t.ref_id))); };
  const pistaTema = c => (c && nombresOcultos() ? [['Tema', c.titulo]] : []);

  // Lo elegido en esta tarjeta o, si no, lo de la sesión, hasta donde da el ejercicio
  const modoCalculo = (hay, tuyas) => { const x = calcEn.get(i) || { n: calcSesion, v: !!varSesion }; return { n: Math.min(x.n, hay), v: x.v && tuyas > 1 }; };

  // -------------------------------------------------------------------
  //  CALCULAR LA VARIANTE: el tablero se queda quieto y tocas todas las jugadas, las tuyas y las
  //  del rival, hasta el final. Al comprobar: si está bien, la ves en el tablero; si no, ves lo que
  //  habías imaginado, dónde se tuerce y cómo te castiga el rival (Stockfish), sin darte la solución.
  //  El acierto lo decide el ejercicio (y sus «otras jugadas buenas»). Ver js/calculo.js
  // -------------------------------------------------------------------
  function pintarCalculo(op) {
    const { ej, color, preg, n: nPrev = 0, etiqueta = '', pregunta, extras = [], pie = '', css = 'var(--acento)', pistas: pistasEscritas = null } = op;
    const real = sesion[i], tuyas = tuyasDesde(ej, preg), estricto = varSesion > 0 || !!desafio || ajustes().alCalcular === 'exigente';
    let fallos = 0, pistas = 0, escrito = false, marcada = false, idea = 0, hecho = false, turno = 0, mala = null;
    const defensas = new Map(), pistasExtra = extras.filter(([, txt]) => txt);
    const $ = s => v.querySelector(s), primera = !localStorage.getItem('mdp-variantes-visto');
    v.innerHTML = cabecera() + `
      <article class="rep-tarjeta" style="--c:${css}">
        ${etiqueta}
        ${preguntaHtml(pregunta, op.tapada)}
        ${chipDeTarjeta(real)}
        <div class="cv-caja"><div class="cv-tit"><b>Calcula ${tuyas} jugadas</b>
          <span class="segmento cv-modo" role="group" aria-label="Cómo apuntas las jugadas"><button type="button" data-cvm="tocar">Tocar</button><button type="button" data-cvm="escribir">Escribir</button></span>
          <details class="que"><summary aria-label="Cómo cuenta">?</summary><div class="que-txt">${QUE_CALCULAR}</div></details></div>
          ${primera ? '<p class="rc-como">El tablero no se mueve. Toca donde <b>estaría</b> cada pieza y su casilla de llegada, o escribe la jugada. Primero la tuya, luego la del <b>rival</b>, y así hasta el final. Después, «Comprobar».</p>' : ''}
          <p id="cv-cuenta" aria-live="polite"></p></div>
        ${nPrev ? '<div class="rep-calc" id="rep-calc"></div>' : ''}
        <div class="rep-tablero"></div>
        ${PASO}<div class="rep-com" id="rep-com" aria-live="polite" hidden></div>
        <div class="cv-lineas" id="cv-lineas" hidden><button type="button" class="btn peq" data-linea="buena">La del ejercicio</button><button type="button" class="btn peq" data-linea="mia">La tuya</button></div>
        <div class="rep-mirar cv-pasos" id="cv-pasos" hidden><button type="button" class="btn peq" data-paso="-1" aria-label="Jugada anterior">‹</button><span class="rm-txt"></span><button type="button" class="btn peq" data-paso="1" aria-label="Jugada siguiente">›</button></div>
        <div class="rep-pistas" id="rep-pistas"></div>
        <div id="rep-fin" hidden></div>
        <div class="rep-accion" id="rep-accion">
          <div class="msg-lic" id="rep-msg" aria-live="polite" hidden><span class="rm-ico"></span><div><b id="rep-aviso"></b></div></div>
          <div id="cv-pensar">
            <p class="rep-aviso flota" id="cv-aviso" aria-live="polite" hidden></p>
            <div class="cv-tec" id="cv-tec" hidden></div>
            <div class="fila-btn cv-ayuda">
              <button class="btn" id="cv-deshacer">Deshacer</button>
              <button class="btn" id="cv-nuevo">De nuevo</button>
              <button class="btn" id="rep-pista">Pista</button>
              <button class="btn" id="cv-dejar">${estricto ? 'No lo sé' : 'Dejarlo'}</button>
            </div>
            <button class="btn primario ancho" id="cv-comprobar">Comprobar</button>
          </div>
          <div class="fila-btn" id="cv-fallo" hidden>
            <button class="btn primario" id="cv-otra">Volver a intentarlo</button>
            <button class="btn" id="cv-solucion">Ver la solución</button>
          </div>
          <button class="btn primario ancho" id="rep-sig" hidden>Siguiente</button>
        </div>
        <div class="rep-enlaces"><button type="button" class="btn-lichess" id="rep-lichess" hidden>Ver en Lichess ↗</button>${botonLapiz(real)}</div>
      </article>`;
    if (primera) localStorage.setItem('mdp-variantes-visto', '1');
    // Mientras piensas, el aviso va encima de los botones: debajo del tablero no se vería
    const avisar = (txt, cls) => {
      const x = $('#cv-aviso'), m = $('#rep-msg'), pensando = !$('#cv-pensar').hidden, tipo = cls || 'info';
      x.hidden = !txt || !pensando; m.hidden = !txt || pensando;
      if (pensando) { x.textContent = txt; x.className = `rep-aviso ${cls || ''} flota`; return; }
      m.dataset.tipo = tipo; m.firstElementChild.innerHTML = iconoMsg(tipo, color); $('#rep-aviso').textContent = txt;
    };
    const fenIni = fenAntes(ej, preg);
    const escribir = (l, k = 0) => { const p = (k ? l[k - 1].fen : fenIni).split(' '); return textoSecuencia(l.slice(k), p[1], +p[5] || 1); };
    const etiq = (l, k) => { const p = (k ? l[k - 1].fen : fenIni).split(' '); return textoSecuencia([l[k]], p[1], +p[5] || 1); };
    const estado = () => {
      const m = calc.movs(), acabada = calc.acabada();
      const yo = calc.tocaA() === 'yo', blancas = (color === 'white') === yo;
      $('#cv-cuenta').innerHTML = `${acabada ? '<b class="cv-turno">Fin de la partida</b>' : `<b class="cv-turno ${yo ? 'yo' : 'rival'} ${blancas ? 'b' : 'n'}"><i></i>${yo ? 'Mueves tú' : 'Ahora mueve al rival'}</b>`}<span>${m.length} ${m.length === 1 ? 'apuntada' : 'apuntadas'}</span>`;
      for (const id of ['#cv-deshacer', '#cv-nuevo', '#cv-comprobar']) $(id).disabled = !m.length;
      if ($('#ct-txt')) pintarTecleado();
      const e = $('#cv-escrito'); if (e) e.innerHTML = m.length ? `<b>Llevas:</b> ${esc(escribir(m))}` : 'Aún no has tocado ninguna jugada.';
    };
    // Lo que tiene que verse encima del tablero al calcular: la cabecera, a quién le toca y lo que imaginas
    const encima = () => (document.querySelector('.cab')?.offsetHeight ? 58 : 0) + ($('#cv-cuenta')?.offsetHeight || 0) + 14 + ($('#rep-calc')?.offsetHeight ? $('#rep-calc').offsetHeight + 10 : 0);
    const imagina = () => { const caja = $('#rep-calc'); if (caja) caja.innerHTML = imaginaHtml(ej, preg - nPrev * 2, nPrev, nPrev - calc.faltan()); };
    const calc = crearCalculoVariante($('.rep-tablero'), ej, { color, inicio: preg, previas: nPrev * 2, pedirPromocion, arriba: () => ($('.rep-tarjeta')?.classList.contains('con-columna') || document.querySelector('.con-columna') ? 240 : encima()),
      alCambiar: () => { avisar(''); estado(); },
      alImposible: ({ o, d, pieza }) => {
        const quien = calc.tocaA() === 'yo' ? 'tuya' : 'del rival';
        avisar(d ? `He leído ${verSan((pieza && pieza !== 'p' ? pieza.toUpperCase() : '') + o)}-${d}, y esa jugada no se puede hacer ahí. No la he apuntado ni cuenta como fallo.`
          : `Ahora ${calc.tocaA() === 'yo' ? 'mueves tú' : 'mueve el rival'}, y en ${o} no hay ninguna pieza ${quien}.${nPrev ? ' Toca donde estaría cada pieza, no donde se ve.' : ''}`, 'info');
      } });
    // Escribir las jugadas: el teclado de la app (el del móvil taparía el tablero) o el del ordenador
    let tecleado = '', escribiendo = false, deNuevo = false;   // deNuevo: tras un aviso, la siguiente tecla empieza otra vez (⌫ corrige)
    const piezas = ['N', 'B', 'R', 'Q', 'K'], cara = p => (ajustes().notacion === 'figuras' ? verSan(p) : letraPieza(p));
    $('#cv-tec').innerHTML = `<div class="ct-fila"><output id="ct-txt" aria-live="polite"></output><button type="button" data-t="+" aria-label="Jaque">+</button><button type="button" data-t="borrar" aria-label="Borrar">⌫</button><button type="button" class="ct-ok" data-t="ok">Apuntar</button></div>
      <div class="ct-teclas">${piezas.map(p => `<button type="button" class="ct-p" data-t="${letraPieza(p)}">${cara(p)}</button>`).join('')}<button type="button" data-t="x" aria-label="Captura">x</button><button type="button" class="ct-e" data-t="O-O">O-O</button><button type="button" class="ct-e" data-t="O-O-O">O-O-O</button>${[...'abcdefgh12345678'].map(x => `<button type="button" data-t="${x}">${x}</button>`).join('')}</div>`;
    const pintarTecleado = () => {
      $('#ct-txt').innerHTML = tecleado ? esc(ajustes().notacion === 'figuras' ? verSan(tecleado) : tecleado) : `<small>${calc.acabada() ? 'Fin de la partida' : calc.tocaA() === 'yo' ? 'Tu jugada' : 'La del rival'}</small>`;
      $('[data-t="ok"]').disabled = !tecleado; $('[data-t="borrar"]').disabled = !tecleado;
    };
    async function apuntarEscrita() {
      const j = leerEscrita(calc.fen(), tecleado), op = (j.opciones || []).map(verSan);
      deNuevo = !!j.error; if (j.error) efecto('imposible');
      if (j.error === 'nada') return avisar('Así no la entiendo. Pieza y casilla, por ejemplo ' + verSan('Nf3') + '; un peón, solo la casilla: e4.', 'info');
      if (j.error === 'ambigua') return avisar(`Pueden ir dos piezas iguales: di cuál, ${op.slice(0, 2).join(' o ')}.`, 'info');
      if (j.error === 'peon') return avisar(`Cuando un peón captura, se escribe también su columna: ${op[0]}.`, 'info');
      if (j.error) return avisar('Esa jugada no se puede hacer en la posición que imaginas. No la he apuntado y no cuenta como fallo.', 'info');
      const puesto = tecleado; let uci = j.uci;
      if (j.promo) { const p = await pedirPromocion(j.color === 'w' ? 'white' : 'black'); if (!p || !v.isConnected) return; uci += p; }
      tecleado = ''; calc.meter(uci);
      const bien = verSan(calc.movs().at(-1).san);
      if ((ajustes().notacion === 'figuras' ? verSan(puesto) : puesto) !== bien) avisar(`Apuntada. Se escribe ${bien}`, 'info');
    }
    const teclear = t => {
      if (t === 'ok') { if (tecleado) apuntarEscrita(); return; }
      if (deNuevo && t !== 'borrar') tecleado = '';
      deNuevo = false; avisar('');
      if (t === 'borrar') tecleado = /^O-O/.test(tecleado) ? '' : tecleado.slice(0, -1);
      else if (/^O-O/.test(t)) tecleado = t;
      else if (tecleado.length < 8) tecleado += t;
      pintarTecleado();
    };
    $('#cv-tec').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) { b.blur(); teclear(b.dataset.t); } });
    const tecla = e => {
      if (!v.isConnected) return document.removeEventListener('keydown', tecla);
      if (!escribiendo || $('#cv-pensar').hidden || e.metaKey || e.ctrlKey || e.altKey || document.querySelector('.modal') || e.target.closest?.('input, textarea, select, button, a, summary')) return;
      const t = e.key === 'Enter' ? 'ok' : e.key === 'Backspace' ? 'borrar' : /^[a-hx1-8+#=O0-]$/i.test(e.key) || piezas.some(p => letraPieza(p) === e.key.toUpperCase()) ? e.key : null;
      if (t) { e.preventDefault(); teclear(t); }
    };
    document.addEventListener('keydown', tecla);
    const ponerModo = si => {
      escribiendo = si; tecleado = ''; calc.escribir(si); localStorage.setItem('mdp-calculo-modo', si ? 'escribir' : 'tocar');
      v.querySelectorAll('[data-cvm]').forEach(b => { const on = (b.dataset.cvm === 'escribir') === si; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      $('#cv-tec').hidden = !si; pintarTecleado(); dispatchEvent(new Event('resize'));
    };
    v.querySelector('.cv-modo').addEventListener('click', e => { const b = e.target.closest('[data-cvm]'); if (b) { b.blur(); ponerModo(b.dataset.cvm === 'escribir'); encuadrar(); } });
    cerrarTablero = () => { turno++; document.removeEventListener('keydown', tecla); calc.cerrar(); };
    ponerModo(localStorage.getItem('mdp-calculo-modo') === 'escribir');
    imagina(); estado();
    // Que se vea todo sin deslizar: el tablero (y lo que haya que leer debajo) por encima de los botones
    const encuadrar = (abajo = '.rep-tablero') => [60, 500].forEach(ms => setTimeout(() => {   // dos veces: al deslizar, la cabecera se encoge
      if (!v.isConnected || real !== sesion[i] || (innerHeight < 480 && innerWidth > innerHeight)) return;   // con el móvil girado ya lo coloca el tablero
      const el = $(abajo), barra = $('#rep-accion'); if (!el || !barra) return;
      const fija = getComputedStyle(barra).position === 'fixed', tope = fija ? barra.getBoundingClientRect().top : innerHeight;
      const sobra = el.getBoundingClientRect().bottom + 8 - tope, cabe = $('.rep-tablero').getBoundingClientRect().top - ($('#cv-pensar').hidden ? 62 : encima());
      if (cabe < 0) scrollBy({ top: cabe, behavior: 'smooth' });
      else if (sobra > 0) scrollBy({ top: Math.min(sobra, Math.max(0, cabe)), behavior: 'smooth' });
    }, ms));
    encuadrar();
    // Una línea en el tablero, despacio y con sus flechas; con ‹ › la pasas tú
    let pasos = [], paso = 0;
    const verPaso = k => {
      const p = pasos[k]; if (!p) return; paso = k;
      calc.mostrar(p.fen, p);
      $('#cv-pasos .rm-txt').innerHTML = `${p.txt ? `<b class="${p.cls || ''}">${esc(p.txt)}</b>` : 'La posición'}${p.com ? `<small>${p.com}</small>` : ''}`;
      $('[data-paso="-1"]').disabled = !k; $('[data-paso="1"]').disabled = k >= pasos.length - 1;
    };
    async function pasar(desde = 0) {
      const yo = ++turno; $('#cv-pasos').hidden = false;
      for (let k = desde; k < pasos.length; k++) { verPaso(k); await new Promise(r => setTimeout(r, k ? 1500 : 700)); if (yo !== turno) return; }
    }
    const comTexto = (l, k) => { const j = l[k], com = (j.comentario || '').trim(); if (com) return com; try { return sugerirComentario(k ? l[k - 1].fen : fenIni, j.uci, j.san, k ? l[k - 1] : null) || ''; } catch { return ''; } };
    const pasosDe = l => [{ fen: fenIni }, ...l.map((j, k) => {
      const antes = k ? l[k - 1].fen : fenIni; let formas = j.formas || [], com = comTexto(l, k);
      if (k % 2 === 0 && !formas.length) try { formas = flechasAuto(antes, j.uci); } catch { /* sin flechas */ }
      return { fen: j.fen, uci: j.uci, san: j.san, txt: etiq(l, k), formas, com: com && F.conFuentes(com), cls: 'ok' };
    })];
    $('#cv-pasos').addEventListener('click', e => { const b = e.target.closest('[data-paso]'); if (b) { turno++; verPaso(paso + +b.dataset.paso); } });
    const pensar = si => {
      if (si) { turno++; mala = null; }
      calc.pensar(si);
      for (const x of [$('.cv-caja'), $('#rep-calc')]) if (x) x.hidden = !si;
      encuadrar(si ? '.rep-tablero' : '#cv-pasos');
      $('#cv-pensar').hidden = !si; $('#cv-pasos').hidden = si; $('#cv-fallo').hidden = true; $('#rep-pistas').innerHTML = '';
      if (si) { if (escrito) mostrarEscrito(); estado(); }
    };
    const mostrarEscrito = () => { escrito = true; $('#rep-pistas').insertAdjacentHTML('afterbegin', '<p class="pista-rep" id="cv-escrito"></p>'); estado(); };

    function comprobar() {
      const m = calc.movs(), r = comparar(ej, preg, m);
      if (m.length < r.linea.length && !calc.acabada()) {   // le falta: no se dice si va bien o mal
        const f = Math.ceil(r.linea.length / 2) - Math.ceil(m.length / 2);
        return avisar(f > 0 ? `Calcula hasta el final: te ${f === 1 ? 'falta 1 jugada tuya' : `faltan ${f} jugadas tuyas`}.` : 'Calcula hasta el final: falta alguna jugada.', 'info');
      }
      if (r.tipo === 'rival') {   // otra defensa legal: se corrige y no es un fallo
        const veces = (defensas.get(r.i) || 0) + 1; defensas.set(r.i, veces);
        const suya = etiq(m, r.i);
        calc.recortar(r.i);
        if (veces < 2) return avisar(`Vas bien, pero ${suya} no es la defensa del ejercicio. Es legal y no cuenta como fallo: busca otra respuesta del rival y sigue desde ahí.`, 'info');
        calc.meter(r.linea[r.i].uci);
        return avisar(`En el ejercicio, el rival contesta ${etiq(calc.movs(), r.i)}. Ya está apuntada: sigue desde ahí.`, 'info');
      }
      if (r.tipo === 'mal') return fallo(r, m.map(x => ({ ...x })));
      hecho = true; hechaBien = m;
      const limpio = !fallos && !pistas; deCabeza = limpio;
      anotarCalculo(limpio ? 'bien' : 'fallos', Math.ceil(r.linea.length / 2));
      pensar(false); pasos = pasosDe(r.linea); pasar();
      efecto('fin');
      terminar(limpio ? 'bien' : pistas || estricto ? 'regular' : 'bien', limpio ? '¡Variante calculada a la primera!' : fallos ? `Variante conseguida al ${fallos + 1}.º intento.` : 'Variante conseguida, con pista.');
    }

    async function fallo(r, m) {
      fallos++; efecto('mal');
      const k = r.i, buena = r.linea[k], tuya = m[k];
      pensar(false);
      mala = { r, m };
      pasos = pasosDe(m.slice(0, k + 1));
      Object.assign(pasos.at(-1), { cls: 'ko', com: 'Aquí se tuerce.', formas: [{ orig: tuya.uci.slice(0, 2), dest: tuya.uci.slice(2, 4), brush: 'red' }] });
      avisar(`${etiq(m, k)} no es la jugada del ejercicio.`, 'mal');
      $('#rep-pistas').innerHTML = '<p class="pista-rep"><span class="pista-nota">Stockfish mira por qué…</span></p>';
      if (desafio) { $('#cv-otra').hidden = true; $('#cv-solucion').textContent = 'Ver la buena'; }
      $('#cv-fallo').hidden = false;
      const estaMala = mala; pasar();
      let j = null; try { j = await juzgar(buena.fen, tuya.fen, k ? m[k - 1].fen : preg ? ej.jugadas[preg - 1].fen : ej.fen0); } catch { /* sin Stockfish: solo la corrección */ }
      if (mala !== estaMala || hecho || !v.isConnected) return;
      if (!j) { $('#rep-pistas').innerHTML = ''; return; }
      if (j.igual) {   // igual de buena: ni acierto ni fallo; tú decides si la añades
        fallos--; $('#cv-otra').hidden = false;
        avisar('No es la del ejercicio, pero no cuenta como fallo.', 'info');
        const puede = r.principal && real.tipo !== 'linea' && !real._momento && !desafio;
        $('#rep-pistas').innerHTML = `<p class="pista-rep idea"><b>${esc(etiq(m, k))}</b> ${esc(j.texto)} Busca la del ejercicio${puede ? ' o añade la tuya: tú decides' : ''}.${puede ? ' <button type="button" class="btn peq" id="cv-proponer">Proponer la mía</button>' : ''}</p>`;
        $('#cv-proponer')?.addEventListener('click', () => {
          propuesta = { ref: real.ref_id, k: k, jugadas: m.slice(k).map(x => ({ san: x.san, uci: x.uci, fen: x.fen, comentario: '', formas: [] })) };
          pausar(hashEditar(real));
        });
        return;
      }
      if (j.nivel === 'floja') {   // no estropea nada, pero hay algo mejor: a seguir buscando
        fallos--; $('#cv-otra').hidden = false; avisar('No es fallo, pero hay algo mejor. Busca otra.', 'info');
        $('#rep-pistas').innerHTML = `<p class="pista-rep"><b>${esc(etiq(m, k))}</b> ${esc(j.texto)}</p>`;
        return;
      }
      peorFallo = { m, k, j };
      const l = [...m.slice(0, k + 1), ...j.castigo];
      j.castigo.forEach((x, n) => pasos.push({ fen: x.fen, uci: x.uci, san: x.san, txt: etiq(l, k + 1 + n), cls: n % 2 ? '' : 'ko',
        com: n ? '' : 'Así te castiga el rival.', formas: n % 2 ? [] : [{ orig: x.uci.slice(0, 2), dest: x.uci.slice(2, 4), brush: 'red' }] }));
      mala.pasos = pasos;
      $('#rep-pistas').innerHTML = `<p class="pista-rep">${esc(j.texto)}${j.castigo.length ? ` El rival contesta <b>${esc(escribir(l, k + 1))}</b>.` : ''}${j.frase ? ` <b class="ju-frase">${esc(j.frase)}</b>` : ''}${j.castigo.length ? `<small class="ju-asi">${ASI_SIGUE}</small>` : ''}</p>`;
      $('[data-paso="1"]').disabled = paso >= pasos.length - 1;
      if (j.castigo.length) { await new Promise(s => setTimeout(s, 900)); if (mala === estaMala && !hecho && v.isConnected && paso === k + 1) pasar(k + 2); }
    }

    // La solución: la del ejercicio y, si fallaste, la tuya al lado para compararlas
    function solucion() {
      hecho = true;
      const linea = comparar(ej, preg, []).linea, mia = mala && (mala.pasos || pasos), ultima = mala;
      anotarCalculo('no', 0);
      pensar(false); mala = ultima;
      const lineas = { buena: pasosDe(linea), mia }, caja = $('#cv-lineas');
      const elegir = q => { pasos = lineas[q]; caja.querySelectorAll('[data-linea]').forEach(b => { b.classList.toggle('on', b.dataset.linea === q); b.classList.toggle('ko', b.dataset.linea === 'mia'); }); pasar(); };
      caja.hidden = !mia;
      caja.addEventListener('click', e => { const b = e.target.closest('[data-linea]'); if (b) elegir(b.dataset.linea); });
      elegir('buena');
      terminar('mal', desafio ? 'Ronda perdida: aquí se acaba el desafío.' : estricto ? `No conseguida.${libre(real) ? '' : ' Volverá mañana.'}` : 'Esta no ha salido calculando. Juégala ahora en el tablero' + (libre(real) ? '.' : ': eso es lo que cuenta en tu repaso.'), !estricto);
    }
    // La variante conseguida (o la solución) en un tablero libre: pasa sola una vez y, si fallaste, «Ver el error»
    function aLibre() {
      const linea = comparar(ej, preg, hechaBien || []).linea, todo = { ...ej, jugadas: [...ej.jugadas.slice(0, preg), ...linea] };
      if (desafio) return ponerLichess(todo, () => ({ principal: true, ply: preg }), color);
      turno++; calc.cerrar(); $('#cv-pasos').hidden = $('#cv-lineas').hidden = true; $('#rep-pistas').innerHTML = '';
      const pasosL = pasosDe(linea), hueco = $('.rep-tablero'); let rp = null;
      const tab = crearTableroJuego(hueco, { fen: fenIni, orientacion: color, color, pedirPromocion, caja: $('.rep-tarjeta'), abajo: () => ($('.rep-accion')?.offsetHeight || 0) + 10, alAjustar: (_l, lat) => $('.rep-tarjeta')?.classList.toggle('con-columna', lat), alMover: u => rp.jugar(u) });
      cerrarTablero = () => { document.removeEventListener('keydown', tecla); tab.cerrar(); };
      todo.jugadas = todo.jugadas.map((j, k) => (k < preg ? j : { ...j, formas: pasosL[k - preg + 1]?.formas || j.formas }));
      rp = abrirLibre({ tab, barra: barraVertical(hueco), ej: todo, en: preg, color, quieto: false, explicar: k => (k < preg ? (todo.jugadas[k].comentario || '').trim() : comTexto(linea, k - preg)) });
      rp.solo(preg);
      if (peorFallo) {
        $('#rep-sig').insertAdjacentHTML('beforebegin', '<button type="button" class="btn ancho" id="rep-caida">Ver el error</button>');
        $('#rep-caida').addEventListener('click', () => {
          let k = preg; const m = peorFallo.m; for (let n = 0; n < peorFallo.k; n++) if (todo.jugadas[k]?.uci === m[n].uci) k++; else return;
          rp.castigo(rp.caida(k, m[peorFallo.k], peorFallo.j?.castigo || [], peorFallo.j || {}));
        });
      }
    }
    let hechaBien = null, peorFallo = null;
    const jugarNormal = () => { calcEn.set(i, { n: 0, v: false }); if (cerrarTablero) { cerrarTablero(); cerrarTablero = null; } pintarTarjeta(); };

    function terminar(res, texto, aJugar = false) {
      avisar(''); sinResolver = false; if (!aJugar) destapar();
      const fin = $('#rep-fin');
      fin.innerHTML = `<p class="rep-resultado ${res}">${texto}</p><p class="p-jug rep-linea-txt">${textoJugadas(ej)}</p>${pie ? `<p class="nota">${pie}</p>` : ''}`;
      fin.hidden = false;
      const sig = $('#rep-sig'); sig.hidden = false;
      if (aJugar) { sig.textContent = 'Jugarlo en el tablero'; sig.addEventListener('click', jugarNormal); return; }
      aLibre();
      if (desafio && (res === 'mal' || i === sesion.length - 1)) sig.textContent = 'Ver el resultado';
      sig.addEventListener('click', () => siguiente(res));
      ponerLapiz(res);
    }
    $('#cv-deshacer').addEventListener('click', () => calc.recortar(calc.movs().length - 1));
    $('#cv-nuevo').addEventListener('click', () => calc.recortar(0));
    $('#cv-comprobar').addEventListener('click', comprobar);
    $('#cv-otra').addEventListener('click', () => { const k = mala.r.i; pensar(true); calc.recortar(k); avisar(k ? 'Lo de antes estaba bien y sigue apuntado: continúa desde ahí.' : ''); });
    $('#cv-solucion').addEventListener('click', solucion);
    $('#cv-dejar').addEventListener('click', () => {
      if (estricto) return solucion();
      if (fallos || calc.movs().length) anotarCalculo('no', 0);
      jugarNormal();
    });
    // Pista por escalones: lo que llevas, por escrito; una de las jugadas que imaginas; tu pista (o la
    // pieza de la primera jugada) y la idea de la ficha
    $('#rep-pista').addEventListener('click', async () => {
      const caja = $('#rep-pistas');
      if (!escrito && calc.movs().length) { pistas++; return mostrarEscrito(); }
      if (calc.faltan() > 1) { pistas++; await calc.ensenarUna(); return imagina(); }
      if (!marcada) {
        marcada = true; pistas++;
        const txt = pistasEscritas?.[preg];
        calc.marcarPieza(ej.jugadas[preg].uci.slice(0, 2));
        return caja.insertAdjacentHTML('beforeend', `<p class="pista-rep">${txt ? `<b>Pista:</b> ${F.conFuentes(txt)}` : '<span class="pista-nota">Tu primera jugada sale de la casilla marcada.</span>'}</p>`);
      }
      if (idea < pistasExtra.length) { const [b, txt] = pistasExtra[idea++]; pistas++; return caja.insertAdjacentHTML('beforeend', `<p class="pista-rep"><b>${esc(b)}:</b> ${esc(txt)}</p>`); }
      avisar('No hay más pistas.', 'info');
    });
  }

  // Ejercicio de un ejemplo de la ficha: empieza en la jugada que elegiste como pregunta
  // De serie empieza directamente en la pregunta, como los puzzles de Lichess: la app hace antes
  // la última jugada del rival (con su casilla marcada) para que veas qué acaba de pasar.
  function pintarEjemplo(t, c, css) {
    const fila = D.obtener('ejemplos', t.ref_id);
    const ej = ejemploDeFila(fila);
    const preg = Math.min(fila.ply_pregunta || 0, ej.jugadas.length - 1);
    const color = quienJuega(ej, preg);
    const repitiendo = !!t._rep;
    const jugarAntes = !repitiendo && preg > 0 && fila.desde_inicio === true;   // solo si lo elegiste en el editor
    const desde = jugarAntes ? 0 : preg > 0 && quienJuega(ej, preg - 1) !== color ? preg - 1 : preg;
    const pregunta = fila.enunciado ? esc(fila.enunciado)
      : jugarAntes ? `<b>Juegas con ${color === 'white' ? 'blancas' : 'negras'}.</b> ${esc(c.titulo)}: juega desde el principio; la app mueve las del rival y, al llegar a la pregunta, busca la mejor jugada.`
      : `<b>${juegan(color)}.</b> ${esc(c.titulo)}: ¿cuál es la mejor jugada?`;
    const hay = Math.floor(preg / 2), tuyas = tuyasDesde(ej, preg), modo = modoCalculo(hay, tuyas), nc = modo.n;
    const tapada = fila.enunciado && !chivaTema(fila.enunciado, c) ? pregunta
      : jugarAntes && !nc && !modo.v ? `<b>Juegas con ${color === 'white' ? 'blancas' : 'negras'}.</b> Juega desde el principio; la app mueve las del rival y, al llegar a la pregunta, busca la mejor jugada.`
      : `<b>${juegan(color)}.</b> ¿Cuál es la mejor jugada?`;
    const comun = {
      tapada, ej, color, preg, inicio: nc ? preg : desde, css, anunciarRival: !nc && desde < preg && !jugarAntes, mirarAtras: true, calc: { hay, n: nc, tuyas, editar: true },
      pregunta: (nc || modo.v) && jugarAntes && !fila.enunciado ? `<b>${juegan(color)}.</b> ${esc(c.titulo)}: ¿cuál es la mejor jugada?` : pregunta,
      pistas: fila.pistas || null, explicarAuto: true,
      extras: [...pistaTema(c), ['Idea', c.principio]],
      pie: `Ficha: <a href="#/concepto/${c.id}">${esc(c.titulo)}</a>${fila.titulo ? ' · ' + esc(fila.titulo) : ''}${tambienEn(t)}${masEnLichess(c)}${etiquetasClase(fila)}${enlacePartidaEj(fila.id)}`,
    };
    return modo.v ? pintarCalculo({ ...comun, preg, n: nc }) : pintarEntreno(comun);
  }

  // Momento de una partida tuya convertido en ejercicio
  const chivaBuena = (m, ej0) => { const s = String(m.comentario || ''), b = verSan(ej0.jugadas[0]?.san || '').replace(/[+#]/g, ''); return /lo bueno era|había mate/i.test(s) || (!!b && s.includes(b)); };
  function pintarMomento(t) {
    const { m, p, ej: ej0 } = momentoDeTarjeta(t);
    const c = m.concepto_id && D.obtener('conceptos', m.concepto_id);
    const ejP = esModelo(p) ? leerPgn(p.pgn) : null;
    // Como en Lichess: antes de tu pregunta, la app hace la última jugada del rival (sacada de la
    // partida) y la marca en el tablero, para que veas qué acaba de pasar
    const { ej, antes } = conJugadaRival(ej0, leerRO(p.pgn), m.ply);
    const color = quienJuega(ej, antes);
    const pistas = m.pistas && antes ? Object.fromEntries(Object.entries(m.pistas).map(([k, v]) => [String(+k + antes), v])) : m.pistas || null;
    const hay = antes ? Math.floor(m.ply / 2) : 0, tuyas = tuyasDesde(ej, antes), modo = modoCalculo(Math.min(hay, Math.floor(antes / 2)), tuyas), nc = modo.n;
    const comun = {
      tapada: c ? `<b>${juegan(color)}.</b> ${esModelo(p) ? '¿Qué jugarías?' : '¿Qué debiste jugar?'}` : null,
      ej, color, preg: antes, pistas, explicarAuto: true, inicio: nc ? antes : Math.max(0, antes - 1), anunciarRival: !nc && antes > 0, mirarAtras: true, calc: { hay, n: nc, tuyas },
      etiqueta: esModelo(p) ? `<span class="etq-bloque">${ico('libro', 'peq')} Partida modelo · ${esc([nombresModelo(p), subtituloModelo(p), ejP && ejP.jugadas[m.ply] ? etiquetaJ(ejP, m.ply) : ''].filter(Boolean).join(' · '))}</span>`
        : `<span class="etq-bloque">${ico('partidas', 'peq')} Tu partida contra ${esc(p.rival || 'tu rival')}${p.fecha ? ' · ' + esc(fechaLarga(p.fecha)) : ''}</span>`,
      pregunta: `<b>${juegan(color)}.</b> ${c ? esc(c.titulo) + ': ' : ''}${esModelo(p) ? '¿qué jugarías?' : '¿qué debiste jugar?'}`,
      // Lo que anotaste: de pista solo si no dice la jugada; al terminar, siempre
      extras: [...pistaTema(c), ['Idea', c?.principio], ['Lo que anotaste', chivaBuena(m, ej0) ? '' : m.comentario]], nota: esModelo(p) ? '' : chivaBuena(m, ej0) ? /^Oportunidad perdida:.*?no lo aproveché\./.exec(m.comentario)?.[0] || '' : m.comentario || '',
      pie: `De <a href="#/partida/${p.id}${esModelo(p) ? '?ply=' + (m.ply + 1) : ''}">${esModelo(p) ? jugadoresHtml(p, { enlaces: false }) + ' (ver la partida en esta jugada)' : `tu partida contra ${esc(p.rival || 'tu rival')}`}</a>${c ? ` · Ficha: <a href="#/concepto/${c.id}">${esc(c.titulo)}</a>` : ''}${tambienEn(t)}${masEnLichess(c)}`,
    };
    return modo.v ? pintarCalculo({ ...comun, preg: antes, n: nc }) : pintarEntreno(comun);
  }

  // Una jugada difícil: empieza justo antes de ella y sigue unas jugadas más
  function pintarDificil(it) {
    const { t, idx, a, l, ej, veces } = it;
    pintarEntreno({
      ej, color: a.color, inicio: idx, fin: Math.min(RP.limitePlies(a), idx + 6), editarLinea: { a, l },
      alFinal: async ({ falladas, limpias }) => { if (it._rep) return; anotarDificiles(t, falladas, limpias); await D.guardar('tarjetas', t); },
      etiqueta: `<span class="etq-bloque">${ico('rayo', 'peq')} Jugada difícil · ${esc(a.nombre)}</span>`,
      pregunta: `<b>${juegan(a.color)}.</b> ${esc(l.nombre || tipoLinea(a, l))}: aquí has fallado ${veces} ${veces === 1 ? 'vez' : 'veces'}. ¿Tu jugada?`,
      nota: l.nota,
      pie: `<a href="#/linea/${a.id}?l=${l.id}">Ver la línea</a> · <a href="#/apertura/${a.id}">${esc(a.nombre)}</a>`,
    });
  }

  // Fin de un tramo suelto («1 tramo») o de la línea entera
  function finalLinea() {
    const t = sesion[0], r = lineaDeTarjeta(t), res = resultados[0];
    // Desde la guía de una partida («Repasar mi línea»): el paso «Tu apertura» queda hecho
    const deP = lineaEntera && q.get('partida') && D.obtener('partidas', q.get('partida'));
    if (deP && !deP.apertura_vista) { deP.apertura_vista = true; D.guardar('partidas', deP); }
    const desde = q.get('desde') ? '&desde=' + q.get('desde') : '', vol = volver ? '&volver=' + encodeURIComponent(volver) : '';
    const repite = lineaEntera ? `#/repaso?entera=${lineaEntera.l.id}${inversa ? '&inversa=1' : ''}${desde}${vol}` : `#/repaso?linea=${t.id}&practica=1${desde}${vol}`;
    v.innerHTML = `
      <div class="rep-final">
        <span class="etq">${practica ? 'Práctica terminada' : 'Tramo repasado'}</span>
        <h2>${esc(r?.l.nombre || 'Línea')}</h2>
        <p class="nota">${esc(r?.a.nombre || '')}${r?.tramo ? ` · tramo ${r.tramo.n} de ${r.tramo.de}` : ' · la línea entera'}${inversa ? ' · con el bando del rival' : ''}</p>
        <p class="rep-msg"><span class="res-punto ${res}"></span> ${res === 'bien' ? 'Bien' : res === 'regular' ? 'Regular' : res === 'nada' ? 'Sin contar' : 'Mal'}${practica && res !== 'nada' ? ' · no cuenta en tu repaso' : ''}</p>
        <div class="botones col rep-accion">
          ${lineaEntera ? '' : `<a class="btn primario" href="#/repaso?linea=auto">Otro tramo</a>`}
          <a class="btn${lineaEntera && !deP ? ' primario' : ''}" href="${repite}&otra=${Date.now()}">Repetir ${lineaEntera ? 'la línea' : 'este tramo'} <small>(práctica)</small></a>
          <a class="btn${deP ? ' primario' : ''}" href="${salida}">${deP ? '‹ Volver a la partida' : 'Salir'}</a>
        </div>
        ${deP ? '<p class="nota">✓ Paso «Tu apertura» de la partida, hecho.</p>' : ''}
      </div>`;
  }

  // Fin de «Repetir ×N»: cómo ha ido cada vuelta, y otra tanda si quieres
  function finalRepetir() {
    const cuenta = r => resultados.filter(x => x === r).length;
    const t0 = sesion[0], varios = t0?._rep?.varios;
    const ln = t0 && lineaDeTarjeta(t0), c = t0 && !ln && fichaDeTarjeta(t0);
    const nombre = enCalculo ? nombreCalculo(calcSesion, varSesion) : ficha ? ficha.titulo : ln ? (ln.l.nombre || tipoLinea(ln.a, ln.l)) : t0?._momento ? `Tu error contra ${t0._momento.p.rival || 'tu rival'}` : c ? c.titulo : 'Ejercicio';
    const otra = location.hash.replace(/([?&])otra=\d+/, '$1').replace(/[?&]$/, '');
    const conSuTick = todos ? sesion.filter(t => !t._rep && enRepaso(t)).length : 0;
    v.innerHTML = `
      <div class="rep-final">
        <span class="etq">${enCalculo ? 'Cálculo terminado' : 'Práctica terminada'}${conSuTick || enCalculo ? '' : ' · no cuenta en tu repaso'}</span>
        <h2>${esc(nombre)}</h2>
        <p class="rep-msg">${repetir ? `${repetir} ${varios ? 'vueltas' : 'repeticiones'}${varios ? ` · ${sesion.length / repetir} ejercicios por vuelta` : ''}` : conSuTick ? `${sesion.length} ejercicios · ${conSuTick === sesion.length ? 'cuentan en tu repaso' : `${conSuTick} con tick, que ${conSuTick === 1 ? 'cuenta' : 'cuentan'} en tu repaso`}` : enCalculo ? `${sesion.length === 1 ? '1 ejercicio' : `${sesion.length} ejercicios`} · los que has sacado cuentan en tu repaso` : sesion.length === 1 ? 'Sin prisas: tu repaso sigue su calendario.' : `${sesion.length} ejercicios · tu repaso sigue su calendario`}</p>
        <div class="cifras">
          <div><b class="ok">${cuenta('bien')}</b><span>a la primera</span></div>
          <div><b class="reg">${cuenta('regular')}</b><span>${varSesion ? 'con fallos o pista' : 'con tropiezo'}</span></div>
          <div><b class="ko">${cuenta('mal')}</b><span>${varSesion ? 'no conseguidas' : 'se escapó'}</span></div>
        </div>
        ${cuenta('nada') ? `<p class="nota">${cuenta('nada')} sin contar.</p>` : ''}
        ${varSesion ? cifrasCalculo() : ''}
        <div class="botones col rep-accion">
          ${repetir ? `<a class="btn primario" href="${otra}${otra.includes('?') ? '&' : '?'}otra=${Date.now()}">Otra tanda ×${repetir}</a>`
            : `<a class="btn primario" href="${otra}${otra.includes('?') ? '&' : '?'}otra=${Date.now()}">${enCalculo ? 'Otra tanda' : 'Otra vez'}</a>
              ${enCalculo || todos ? '' : `<div class="repetir-n fin-rep"><span>Repetir seguido</span>${[3, 5, 10].map(k => `<a class="btn peq" href="${otra}${otra.includes('?') ? '&' : '?'}rep=${k}">×${k}</a>`).join('')}</div>`}`}
          <a class="btn" href="${salida}">${salida === '#/tecnicas' ? '‹ Volver a Técnicas' : 'Salir'}</a>
        </div>
      </div>`;
  }

  async function finalDesafio() {
    editando = false;
    const perdida = resultados.at(-1) === 'mal', hechos = resultados.filter(r => r !== 'mal').length, conAyuda = resultados.filter(r => r === 'regular').length;
    const res = muerte ? 'racha' : perdida ? 'perdido' : conAyuda ? 'ayuda' : 'limpio';
    const fallada = perdida ? sesion[resultados.length - 1]?.id : null;
    const id = Date.now().toString(36);
    await anotarDesafio({ id, f: new Date().toISOString(), k: desafio, n: muerte ? 'ms' : sesion.length, res, hechos, ayuda: conAyuda, seg: crono ? segundos : null, t: crono ? tiempos : undefined,
      ts: sesion.slice(0, resultados.length).map(t => t.id), rs: [...resultados] }, fallada);
    efecto(res === 'perdido' ? 'mal' : 'fin');
    ir('#/desafio-ronda/' + id);   // su pantalla: desde ella revisas sus ejercicios y vuelves
  }

  async function finalWoodpecker() {
    v.innerHTML = '<p class="nada">Guardando la vuelta…</p>';
    await wpCola;   // que termine de anotarse la última respuesta
    const c = wpCiclo(), x = cerradaWp || c?.vueltas.at(-1), ant = c?.vueltas.at(-2);
    if (!x) return ir('#/woodpecker');
    const dif = ant ? x.seg - ant.seg : null;
    efecto('fin');
    v.innerHTML = `
      <div class="rep-final">
        <span class="etq">Ciclo Woodpecker · ${esc(c.nombre)}</span>
        <h2>Vuelta ${x.n} terminada</h2>
        <div class="rep-nota"><b>${reloj(x.seg)}</b></div>
        <p class="rep-msg">${pctWp(x)} % de aciertos · ${x.bien} a la primera de ${x.total}</p>
        ${ant ? `<p class="nota">Vuelta ${ant.n}: ${reloj(ant.seg)} y ${pctWp(ant)} %. ${dif < 0 ? `Has tardado <b>${reloj(-dif)} menos</b>.` : dif > 0 ? `Esta vez ${reloj(dif)} más: no pasa nada, lo importante es no fallar.` : 'El mismo tiempo.'}</p>` : '<p class="nota">La próxima vuelta son los mismos ejercicios: intenta tardar menos sin fallar más.</p>'}
        <div class="botones col rep-accion">
          <a class="btn primario" href="#/woodpecker">Ver el ciclo</a>
          <a class="btn" href="#/inicio">Volver a Inicio</a>
        </div>
      </div>`;
  }

  // Una línea: un tramo (la app hace pasar el inicio y tú juegas el tramo) o la línea entera
  function pintarLinea(t) {
    const { a, l, ej, tramo } = lineaDeTarjeta(t);
    const nombre = esc(l.nombre || tipoLinea(a, l));
    const suColor = colorLinea(a, l), color = inversa ? (suColor === 'white' ? 'black' : 'white') : suColor;
    const celada = l.tipo === 'trampa', peligro = celada && !!l.caida, sepP = peligro ? sepCaida(l, ej) : -1;
    if (!tramo && inversa && celada) {   // ⇄ de una celada: ponerla tú (las de «¡Peligro!») o ser el que no cae (las tuyas)
      const pie = `<a href="#/linea/${a.id}?l=${l.id}">Ver la celada</a>`, etiqueta = `<span class="etq-bloque">⇄ ${esc(a.nombre)} · Celada</span>`, deQue = color === 'white' ? 'blancas' : 'negras';
      if (peligro) return pintarEntreno({ ej: leerPgn(l.caida), color, ver: sepP + 1, unidad: 'celada', etiqueta, pie, empieza: 'La celada', pregunta: `<b>${nombre}</b> · Ahora la pones tú, con ${deQue}. Ha caído: castígalo.` });
      v.innerHTML = cabecera() + '<p class="nada">Stockfish prepara la celada…</p>';
      const vez = i;
      return CE.siNoCae(ej, suColor).catch(() => null).then(r => { if (!v.isConnected || vez !== i) return;
        if (!r) { aviso('Stockfish no responde. Prueba otra vez.'); return ir(salida); }
        pintarEntreno({ ej: r.linea, color, ver: r.k, fin: r.k + 1, unidad: 'celada', todasBuenas: true, etiqueta, pie, empieza: 'La celada', caida: { ej, k: r.k },
          pregunta: `<b>¡Peligro! Celada a la vista</b> · Ahora te la ponen a ti, con ${deQue}. No caigas.` }); });
    }
    if (!tramo) {   // la línea entera, desde su pantalla: práctica
      return pintarEntreno({
        ej, color, unidad: 'línea', linea: inversa ? null : { a, l },
        etiqueta: `<span class="etq-bloque">${a.color === 'white' ? '♔' : '♚'} ${esc(a.nombre)} · ${tipoLinea(a, l)}</span>`,
        pregunta: `<b>${nombre}</b> · ${inversa ? `Juegas con ${color === 'white' ? 'blancas' : 'negras'}, el bando del rival` : `La línea entera, con ${color === 'white' ? 'blancas' : 'negras'}`}. Práctica: no cuenta en tu repaso.`,
        extras: [['La idea de la línea', l.nota]], nota: l.nota,
        pie: `<a href="#/linea/${a.id}?l=${l.id}">Ver la línea</a> · <a href="#/apertura/${a.id}">${esc(a.nombre)}</a>`,
      });
    }
    // Aprender con la flecha: la primera vez (salvo lo que ya aprendiste con la línea entera) y
    // otra vez si la última salió mal o con pista
    const nueva = !practica && !t._rep && ((!t.ultimo_resultado && !t.datos?.aprendida && !t.datos?.conocida) || t.ultimo_resultado === 'mal' || t.ultimo_resultado === 'regular');
    const aprendeAqui = nueva && !peligro, avisado = !peligro || !!modoLinea;   // «¡Peligro!»: sin flecha (sería la solución) y, en el repaso diario, sin avisar hasta el final
    const primera = peligro && !practica && !t._rep && !t.datos?.caidaVista;
    pintarEntreno({
      ej, color, ver: tramo.desde, fin: tramo.hasta, aprender: aprendeAqui, unidad: 'tramo', todasBuenas: peligro, caida: peligro ? { ej: leerPgn(l.caida), k: sepP, auto: primera, nombre: l.nombre } : null, linea: inversa ? null : { a, l },
      alFinal: ({ falladas, limpias }) => {
        if (practica || t._rep) return;   // la práctica no toca tus jugadas difíciles ni el calendario
        anotarDificiles(t, falladas, limpias);
        if (nueva) t.datos = { ...t.datos, aprendida: true, aprendidaEn: R.hoyISO() };
        if (peligro) t.datos = { ...t.datos, caidaVista: true };
      },
      etiqueta: `<span class="etq-tramo ${a.color === 'white' ? 'b' : 'n'}">♞ Apertura · <b>${celada && avisado ? 'Celada' : tramo.de > 1 ? `Tramo ${tramo.n}</b> de ${tramo.de}<b>` : 'Tramo'}</b></span>`, empieza: `${celada && avisado ? 'La celada' : 'Tu tramo'} empieza en la ${numJ(tramo.desde)}`,
      pregunta: `<b>${esc(a.nombre)}</b> ${avisado ? ` · ${nombre}` : ''}${peligro ? (avisado ? '. ¡Peligro! Celada a la vista: no caigas.' : '') : celada ? '. El rival se equivoca: castígalo.' : ''}${aprendeAqui ? '. Nuevo: sigue la flecha.' : ''}`,
      extras: peligro ? [] : [['La idea de la línea', l.nota]], nota: l.nota,
      pie: `<a href="#/linea/${a.id}?l=${l.id}">Ver la línea</a> · <a href="#/apertura/${a.id}">${esc(a.nombre)}</a>`,
    });
  }

  function final() {
    editando = false;
    if (desafio) return finalDesafio();
    if (repetir || todos || (practica && !wp && !modoLinea)) return finalRepetir();   // práctica: no cuenta, y el final lo dice
    if (modoLinea) return finalLinea();
    if (wp) return finalWoodpecker();
    // las repeticiones que metiste a mitad de repaso son práctica: no entran en la nota
    const cuentan = sesion.map((t, k) => [t, resultados[k]]).filter(([t, r]) => !t._rep && r !== 'nada');
    const sesionC = cuentan.map(([t]) => t), resC = cuentan.map(([, r]) => r);
    const nt = R.nota(resC);
    const cuenta = r => resC.filter(x => x === r).length;
    if (!cuentan.length) { editando = false; aviso('Sin contar: ni acierto ni fallo'); return ir(salida); }
    if (!apertura && !modoDificiles) {
      const sesiones = [...(ajustes().sesiones || []), { fecha: R.hoyISO(), n: resC.length, nota: nt }].slice(-60);
      guardarAjustes({ sesiones });
    }
    const ra = R.racha([...diasRepasados(), R.hoyISO()]);
    const msg = nt >= 9 ? '¡Excelente!' : nt >= 7 ? 'Muy bien' : nt >= 5 ? 'Aprobado: sigue así' : 'Hoy ha costado. Lo fallado volverá mañana, y así se aprende.';
    const quedan = R.pendientes(tarjetasRepaso()).length;
    mostrarResultado(`
      <div class="rep-final">
        <span class="etq">Repaso terminado</span>
        <div class="rep-nota"><b>${String(nt).replace('.', ',')}</b><small>/ 10</small></div>
        <p class="rep-msg">${msg}</p>
        <div class="cifras">
          <div><b class="ok">${cuenta('bien')}</b><span>bien</span></div>
          <div><b class="reg">${cuenta('regular')}</b><span>regular</span></div>
          <div><b class="ko">${cuenta('mal')}</b><span>mal</span></div>
        </div>
        <p class="nota">Racha: ${ra} ${ra === 1 ? 'día' : 'días seguidos'}.</p>
        <div class="lista">${sesionC.map((t, k) => { const resultados = resC;
          if (t.dificil) return `<a class="fila-c" href="#/linea/${t.a.id}?l=${t.l.id}"><span class="res-punto ${resultados[k]}"></span><span class="fila-txt"><b>${esc(etiquetaJ(t.ej, t.idx))} · ${esc(t.l.nombre || tipoLinea(t.a, t.l))}</b><small>Jugada difícil · ${esc(t.a.nombre)}</small></span>${ico('flecha', 'peq')}</a>`;
          const mo = momentoDeTarjeta(t);
          if (mo) return `<a class="fila-c" href="#/partida/${mo.p.id}"><span class="res-punto ${resultados[k]}"></span><span class="fila-txt"><b>${esc(TIPO_MOMENTO[mo.m.tipo])} · vs ${esc(mo.p.rival || 'rival')}</b><small>Momento de tu partida</small></span>${ico('flecha', 'peq')}</a>`;
          const ln = lineaDeTarjeta(t);
          if (ln) return `<a class="fila-c" href="#/linea/${ln.a.id}?l=${ln.l.id}"><span class="res-punto ${resultados[k]}"></span><span class="fila-txt"><b>${esc(ln.l.nombre || tipoLinea(ln.a, ln.l))}</b><small>${esc(ln.a.nombre)} · ${tipoLinea(ln.a, ln.l)}</small></span>${ico('flecha', 'peq')}</a>`;
          const c = fichaDeTarjeta(t);
          return `<a class="fila-c" href="${t.tipo === 'ejemplo' ? '#/ej/' + t.ref_id : '#/concepto/' + c.id}"><span class="res-punto ${resultados[k]}"></span><span class="fila-txt"><b>${esc(c.titulo)}</b><small>${t.tipo === 'ejemplo' ? 'Ejercicio en el tablero' : 'Tarjeta de concepto'}</small></span>${ico('flecha', 'peq')}</a>`;
        }).join('')}</div>
        <div class="botones rep-accion">
          <a class="btn primario" href="${salida}">${salida === '#/inicio' ? 'Volver a Inicio' : '‹ Volver'}</a>
          ${soloEjemplo ? `<a class="btn" href="#/repaso?${soloTipo}=${encodeURIComponent(soloEjemplo)}${repetir ? '&rep=' + repetir : ''}${volver ? '&volver=' + encodeURIComponent(volver) : ''}&otra=${Date.now()}">↻ Repetir</a>` : ''}
          ${ficha ? `<a class="btn" href="#/repaso?ficha=${ficha.id}&otra=${Date.now()}">Practicarla otra vez</a>` : !apertura && quedan ? `<a class="btn" href="#/repaso?n=5">Otra ronda rápida</a>` : ''}
        </div>
      </div>`);
  }

  v.addEventListener('click', e => {
    const b = e.target.closest('[data-res]');
    if (b) return siguiente(b.dataset.res);
    if (e.target.closest('#rep-salir')) {
      if (!resultados.length || confirm('¿Salir del repaso? Lo que ya has respondido queda guardado.')) { editando = false; ir(salida); }
    }
  });
  limpiezas.push(() => { if (cerrarTablero) cerrarTablero(); });
  i < sesion.length ? pintarTarjeta() : final();
}

// ---------------------------------------------------------------------
//  MI PROGRESO
// ---------------------------------------------------------------------
// Tus fichas, según el dominio de sus ejercicios (R.dominio)
const ESTADOS = [
  ['fallo', 'Fallo', 'Fallas la mitad o más de los ejercicios que has hecho.'],
  ['repasar', 'En proceso', 'Vas sumando ejercicios asimilados.'],
  ['domino', 'Asimilada', 'El 75 % o más de lo hecho, asimilado, y hechos al menos 2 de cada 3.'],
  ['nuevo', 'Sin empezar', 'Aún no has hecho ninguno de sus ejercicios.'],
];
// Barra de una ficha: un trocito por ejercicio (dominado · en camino · fallado · sin hacer)
const barraDominio = d => `<span class="seg" aria-hidden="true">${[['dominado', 'd'], ['camino', 'c'], ['fallado', 'f'], ['sin', 's']]
  .map(([k, c]) => `<i class="${c}"></i>`.repeat(d[k])).join('')}</span>`;
function filaDominio(c, d) {
  const extra = [`${d.hechos} de ${d.total} hechos`, d.fallado ? `${d.fallado} por repasar` : '', d.porRevisar ? `${d.porRevisar} por comprobar` : ''].filter(Boolean).join(' · ');
  return `<a class="fila-dom" href="#/concepto/${c.id}">
    <span class="fd-nom"><b>${esc(c.titulo)}</b><small>${extra}</small></span>
    ${barraDominio(d)}
    <span class="fd-num ${d.estado}">${d.dominado} de ${d.total}<small>asimilados</small></span>${ico('flecha', 'peq')}</a>`;
}
// ---------------------------------------------------------------------
//  ESTADÍSTICAS: salen del historial de repasos (registro_repaso) y del
//  estado de cada tarjeta; no se guarda nada nuevo
// ---------------------------------------------------------------------
const MODULOS = [['linea', 'Repertorio'], ['trampa', 'Celadas'], ['concepto', 'Conceptos'], ['momento', 'Mis partidas'], ['modelo', 'Partidas modelo']];
const moduloDe = t => (t.tipo === 'linea' ? (lineaDeTarjeta(t)?.l.tipo === 'trampa' ? 'trampa' : 'linea') : t.tipo === 'momento' ? (esModelo(D.obtener('partidas', D.obtener('momentos', t.ref_id)?.partida_id)) ? 'modelo' : 'momento') : 'concepto');
const acierto = r => r === 'bien' || r === 'dudoso' || r === 'regular';
function estadisticas() {
  const regs = D.lista('registro_repaso').filter(r => !r.borrado_en).sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)));
  const porTarjeta = historialPorTarjeta();
  const ts = tarjetas().filter(t => !t.borrado_en && (t.tipo === 'momento' ? momentoDeTarjeta(t) : fichaDeTarjeta(t) || lineaDeTarjeta(t)));
  const tPorId = new Map(ts.map(t => [t.id, t]));
  for (const [vieja, nueva] of aliasTarjetas()) if (tPorId.has(nueva)) tPorId.set(vieja, tPorId.get(nueva));   // líneas enteras de antes de los tramos
  const catalogo = Object.fromEntries(MODULOS.map(([k]) => [k, { nueva: 0, descubierta: 0, aprendiendo: 0, consolidada: 0 }]));
  for (const t of ts) catalogo[moduloDe(t)][R.estadoTarjeta(t, porTarjeta.get(t.id) || [])]++;
  const pct = l => (l.length ? Math.round(l.filter(r => acierto(r.resultado)).length / l.length * 100) : null);
  const hace = d => new Date(Date.now() - d * 864e5).toISOString();
  const porModulo = Object.fromEntries(MODULOS.map(([k]) => [k, pct(regs.filter(r => tPorId.has(r.tarjeta_id) && moduloDe(tPorId.get(r.tarjeta_id)) === k))]));
  // Evolución: % de aciertos de las últimas 8 semanas (de lunes a domingo)
  const lunes = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
  const semanas = [];
  for (let k = 7; k >= 0; k--) {
    const ini = lunes(Date.now() - k * 7 * 864e5), fin = new Date(ini.getTime() + 7 * 864e5);
    const l = regs.filter(r => { const f = new Date(r.fecha); return f >= ini && f < fin; });
    semanas.push({ ini, n: l.length, pct: pct(l) });
  }
  // Lo que más fallas: líneas y fichas, por número de fallos (y su % de aciertos)
  const fallos = (filtro) => {
    const m = new Map();
    for (const r of regs) { const t = tPorId.get(r.tarjeta_id); if (!t || !filtro(t)) continue;
      const k = t.tipo === 'linea' ? t.ref_id : fichaDeTarjeta(t)?.id || t.id;
      const x = m.get(k) || { t, n: 0, mal: 0 }; x.n++; if (r.resultado === 'mal') x.mal++; m.set(k, x); }
    return [...m.values()].filter(x => x.mal).sort((a, b) => b.mal - a.mal || a.n - b.n).slice(0, 5);
  };
  const hoy = R.hoyISO();
  return {
    total: regs.length, mes: pct(regs.filter(r => r.fecha >= hace(30))), siempre: pct(regs),
    pendientes: ts.filter(t => R.tocaHoy(t, hoy) && enRepaso(t)).length,
    catalogo, porModulo, semanas,
    lineas: fallos(t => t.tipo === 'linea'), fichas: fallos(t => t.tipo !== 'linea' && fichaDeTarjeta(t)),
  };
}

// Calendario de estudio: un cuadrito por día (las últimas 18 semanas), más oscuro cuanto más
// repasaste. Cuenta todo lo que estudias (TIPOS_ESTUDIO).
function calendarioEstudio(semanas = 18) {
  const dd = estudioPorDia(), porDia = new Map([...dd].map(([k, d]) => [k, d.total]));
  const desglose = f => { const d = dd.get(f); return d ? desgloseEstudio(d) : 'sin estudio'; };
  const hoy = R.hoyISO(), d = new Date(hoy + 'T12:00:00');
  const lunesHoy = R.sumarDias(hoy, -((d.getDay() + 6) % 7));
  const ini = R.sumarDias(lunesHoy, -7 * (semanas - 1));
  const nivel = n => (!n ? 0 : n < 10 ? 1 : n < 25 ? 2 : n < 50 ? 3 : 4);   // 1–9 · 10–24 · 25–49 · 50 o más
  let celdas = '', meses = '', dias = 0, total = 0, mesAnt = '';
  for (let w = 0; w < semanas; w++) {
    const lunes = R.sumarDias(ini, w * 7), mes = new Date(lunes + 'T12:00:00').toLocaleDateString('es-ES', { month: 'short' }).replace('.', '');
    meses += `<span>${mes !== mesAnt ? mes : ''}</span>`; mesAnt = mes;
    for (let k = 0; k < 7; k++) {
      const f = R.sumarDias(lunes, k);
      if (f > hoy) { celdas += '<i class="futuro"></i>'; continue; }
      const n = porDia.get(f) || 0; if (n) { dias++; total += n; }
      celdas += `<i class="n${nivel(n)}${f === hoy ? ' hoy' : ''}" data-info="${esc(fechaLarga(f))}: ${n ? esc(desglose(f)) : 'sin estudio'}" title="${esc(fechaLarga(f))}: ${n ? esc(desglose(f)) : 'sin estudio'}"></i>`;
    }
  }
  return `<h3 class="sec">Calendario de estudio <small>${dias} ${dias === 1 ? 'día' : 'días'} en ${semanas} semanas</small></h3>
    <div class="tarjeta calendario" style="--sem:${semanas}">
      <div class="cal-meses">${meses}</div>
      <div class="cal-cuerpo"><div class="cal-dias"><span>L</span><span></span><span>X</span><span></span><span>V</span><span></span><span>D</span></div>
        <div class="cal-celdas">${celdas}</div></div>
      <p class="cal-info" aria-live="polite">Toca un día para ver qué estudiaste.</p>
      <p class="nota cal-ley" title="1–9 · 10–24 · 25–49 · 50 o más al día">Menos <i class="n0"></i><i class="n1"></i><i class="n2"></i><i class="n3"></i><i class="n4"></i> más · ${total} en total</p>
    </div>`;
}
// Las cifras de tu progreso (Entrenar y Mi progreso)
function cifrasProgreso() {
  const ses = (ajustes().sesiones || []).slice(-7);
  const media = ses.length ? Math.round(ses.reduce((s, x) => s + x.nota, 0) / ses.length * 10) / 10 : null;
  return { st: estadisticas(), racha: R.racha(diasRepasados()), repasos: D.lista('registro_repaso').length, media };
}
const pctTxt = x => (x === null ? '–' : x + '%');
// ---------------------------------------------------------------------
//  MI PROGRESO: tres pestañas que no se mezclan
//   · Progreso: lo asimilado (solo cuentan tus repasos, en días distintos)
//   · Estudio: todo lo que trabajas (repaso, Woodpecker, repeticiones, práctica)
//   · Partidas: tus partidas de Lichess (Elo, errores graves, tus errores por tema)
// ---------------------------------------------------------------------
const PESTANAS_PROG = [['progreso', 'Progreso'], ['estudio', 'Estudio'], ['partidas', 'Partidas'], ['motor', 'Stockfish'], ['juego', 'Juego']];
function vProgreso(v, _id, q) {
  prepararTarjetas();
  const tab = PESTANAS_PROG.some(([k]) => k === q?.get('tab')) ? q.get('tab') : 'progreso', de = { medio: 'medio', final: 'final' }[q?.get('de')] || 'apertura', JUEGOS = { apertura: ['Apertura', SR], medio: ['Medio juego', MJ], final: ['Final', FI] };
  v.innerHTML = `
    <div class="cab-vista"><a href="#/entrenar" class="btn-ico">${ico('atras')}</a><h1>Mi progreso</h1></div>
    <nav class="segmento pestanas-prog con-juego">${PESTANAS_PROG.map(([k, t]) => `<a href="#/progreso${k === 'progreso' ? '' : '?tab=' + k}" class="${k === tab ? 'on' : ''}${k === 'juego' ? ' pest-juego' : ''}">${t}</a>`).join('')}</nav>
    <div class="prog-cuerpo">${tab === 'estudio' ? htmlEstudio() : tab === 'partidas' ? htmlPartidasProg() : tab === 'motor' ? htmlMotorProg() : tab === 'juego' ? `<nav class="jue-elige" aria-label="Juego">${Object.entries(JUEGOS).map(([k, x]) => `<a class="btn${k === de ? ' primario' : ''}" href="#/progreso?tab=juego${k === 'apertura' ? '' : '&de=' + k}">${x[0]}</a>`).join('')}</nav>${JUEGOS[de][1].htmlJuego()}` : htmlProgresoGeneral()}</div>`;
  if (tab === 'motor') montarMotorProg(v);
  if (tab === 'juego') JUEGOS[de][1].montarJuego(v);
  // Tocar un día del calendario o una barra: lo que estudiaste ese día
  v.addEventListener('click', e => {
    const t = e.target.closest('[data-ver-todo]'); if (t) { t.previousElementSibling.classList.add('todo'); t.remove(); return; }
    const c = e.target.closest('[data-info]'); if (!c) return;
    const caja = c.closest('.tarjeta')?.querySelector('.cal-info, .graf-info'); if (!caja) return;
    caja.textContent = c.dataset.info;
    c.closest('.tarjeta').querySelectorAll('.marcado').forEach(x => x.classList.remove('marcado')); c.classList.add('marcado');
  });
  if (tab === 'partidas') { IV.montarInsights(v.querySelector('#insights')); montarElo(v.querySelector('#elo-caja')); }
}

// Nombre y enlace de una tarjeta, para las listas de estudio
function describirTarjeta(t) {
  const ln = t.tipo === 'linea' && lineaDeTarjeta(t);
  if (ln) return { titulo: ln.l.nombre || tipoLinea(ln.a, ln.l), sub: ln.a.nombre + (ln.tramo?.de > 1 ? ` · tramo ${ln.tramo.n}` : ''), href: `#/linea/${ln.a.id}?l=${ln.l.id}`, clase: 'linea' };
  if (t.tipo === 'momento') { const x = momentoDeTarjeta(t); return x ? { titulo: `${etiquetaJ(leerPgn(x.p.pgn) || x.ej, x.m.ply) || 'Momento'}`, sub: esModelo(x.p) ? nombresModelo(x.p) : `Tu partida contra ${x.p.rival || 'tu rival'}`, href: `#/momento/${x.m.id}`, clase: 'momento' } : null; }
  const c = fichaDeTarjeta(t); if (!c) return null;
  if (t.tipo === 'ejemplo') { const e = D.obtener('ejemplos', t.ref_id); return { titulo: e?.titulo || 'Ejercicio', sub: c.titulo, href: `#/concepto/${c.id}`, clase: 'ejercicio' }; }
  return { titulo: c.titulo, sub: 'La ficha', href: `#/concepto/${c.id}`, clase: 'ficha' };
}
// (6.43.0) Las últimas 12 semanas, una barra por semana, con un color por forma de estudiar. Las cifras de debajo son su leyenda
function semanasEstudio(dd) {
  const hoy = R.hoyISO(), lunes = R.sumarDias(hoy, -((new Date(hoy + 'T12:00:00').getDay() + 6) % 7)), l = [];
  for (let k = 11; k >= 0; k--) {
    const ini = R.sumarDias(lunes, -7 * k), x = { ini, total: 0 };
    for (let i = 0; i < 7; i++) { const d = dd.get(R.sumarDias(ini, i)); if (d) for (const [c] of TIPOS_ESTUDIO) { x[c] = (x[c] || 0) + (d[c] || 0); x.total += d[c] || 0; } }
    l.push(x);
  }
  const max = Math.max(1, ...l.map(x => x.total));
  return `<div class="tarjeta graf-barras sem-est"><div class="gb-barras">${l.map((x, i) => { const t = `${i === 11 ? 'Esta semana' : `Semana del ${fechaCorta(x.ini)}`}: ${x.total ? desgloseEstudio(x) : 'sin estudio'}`;
    return `<button type="button" class="gb-barra pila" data-info="${esc(t)}" aria-label="${esc(t)}"><b>${x.total || ''}</b>${[...TIPOS_ESTUDIO].reverse().filter(([c]) => x[c]).map(([c]) => `<i class="te-${c}" style="height:${x[c] / max * 84}%"></i>`).join('')}</button>`; }).join('')}</div>
    <div class="gb-eje"><span>${fechaCorta(l[0].ini)}</span><span>esta semana</span></div><p class="graf-info">Toca una semana para ver el desglose.</p></div>`;
}
const vecesTxt = n => `${n} ${n === 1 ? 'vez' : 'veces'}`;
function htmlEstudio() {
  const dd = estudioPorDia(), hoy = R.hoyISO();
  const suma = (desde, campo = 'total') => [...dd].filter(([k]) => k >= desde).reduce((a, [, d]) => a + d[campo], 0);
  const tot = o => suma('0000', o);
  // Últimos 28 días, barra por día
  const dias = Array.from({ length: 28 }, (_, k) => R.sumarDias(hoy, k - 27)), maxD = Math.max(1, ...dias.map(f => dd.get(f)?.total || 0));
  const desglose = desgloseEstudio;
  // Por tarjeta
  const ts = tarjetas().filter(t => !t.borrado_en).map(t => ({ t, e: estudioDe(t.id), d: describirTarjeta(t) })).filter(x => x.d && x.e.total);
  const mas = [...ts].sort((a, b) => b.e.total - a.e.total).slice(0, 8);
  const fallas = ts.filter(x => x.e.mal).sort((a, b) => b.e.mal - a.e.mal || a.e.total - b.e.total).slice(0, 5);
  const asim = tarjetas().filter(t => t.datos?.asimiladaTras).map(t => ({ t, d: describirTarjeta(t) })).filter(x => x.d).sort((a, b) => String(b.t.datos.asimiladaEn).localeCompare(String(a.t.datos.asimiladaEn)));
  const media = l => (l.length ? Math.round(l.reduce((a, x) => a + x.t.datos.asimiladaTras, 0) / l.length) : null);
  const mLin = media(asim.filter(x => x.t.tipo === 'linea')), mEj = media(asim.filter(x => x.t.tipo !== 'linea'));
  const fila = (x, extra) => `<a class="fila-c est-fila" href="${x.d.href}"><span class="est-clase ${x.d.clase}"></span><span class="fila-txt"><b>${esc(x.d.titulo)}</b><small>${esc(x.d.sub)} · ${extra}</small></span>${ico('flecha', 'peq')}</a>`;
  const reparto = e => TIPOS_ESTUDIO.filter(([k]) => e[k]).map(([k, , t]) => `${e[k]} ${t}`).join(', ');
  return `
    <p class="intro peq">Todo lo que trabajas suma aquí. Mide tu esfuerzo; lo asimilado solo lo deciden tus repasos.</p>
    <div class="cifras-prog est-cifras">
      <div class="cp-ok"><b>${suma(R.sumarDias(hoy, -6))}</b><span>esta semana</span></div>
      <div><b>${suma(R.sumarDias(hoy, -29))}</b><span>en 30 días</span></div>
      <div><b>${tot('total')}</b><span>en total</span></div>
      <div><b>${[...dd.keys()].length}</b><span>días de estudio</span></div>
    </div>
    <h3 class="sec">En qué estudias <small>últimas 12 semanas</small></h3>
    ${semanasEstudio(dd)}
    <div class="est-reparto">${TIPOS_ESTUDIO.map(([k, t]) => `<div><b>${tot(k)}</b><span><i class="te-${k}"></i>${t}</span></div>`).join('')}</div>
    ${resumenCalculoProg()}${resumenDesafioProg()}
    <h3 class="sec">Últimas 4 semanas <small>ejercicios al día</small></h3>
    <div class="tarjeta graf-barras">
      <div class="gb-barras">${dias.map(f => { const d = dd.get(f); const n = d?.total || 0;
        return `<button type="button" class="gb-barra${f === hoy ? ' hoy' : ''}" data-info="${esc(fechaLarga(f))}: ${n ? esc(desglose(d)) : 'sin estudio'}" aria-label="${esc(fechaLarga(f))}: ${n}"><i style="height:${n ? Math.max(4, Math.round(n / maxD * 100)) : 0}%"></i></button>`; }).join('')}</div>
      <div class="gb-eje"><span>${fechaCorta(dias[0])}</span><span>hoy</span></div>
      <p class="graf-info">Toca un día para ver qué estudiaste.</p>
    </div>
    <h3 class="sec">Lo que más repites</h3>
    ${mas.length ? `<div class="lista">${mas.map(x => fila(x, `<b>${vecesTxt(x.e.total)}</b> (${reparto(x.e)})${x.e.mal ? ` · ${x.e.mal} ${x.e.mal === 1 ? 'fallo' : 'fallos'}` : ''}`)).join('')}</div>`
      : '<p class="nada peq">Cuando repases o repitas ejercicios, aquí verás lo que más trabajas.</p>'}
    ${fallas.length ? `<h3 class="sec">Lo que más se te resiste</h3><div class="lista">${fallas.map(x => fila(x, `<b class="ko">${x.e.mal} ${x.e.mal === 1 ? 'fallo' : 'fallos'}</b> en ${vecesTxt(x.e.total)}`)).join('')}</div>
      <p class="nota">Un buen sitio para «Repetir ×5».</p>` : ''}
    <h3 class="sec">Asimiladas y lo que te costaron</h3>
    ${asim.length ? `${mLin !== null || mEj !== null ? `<div class="est-medias">${mLin !== null ? `<div><b>${mLin}</b><span>veces de media por línea</span></div>` : ''}${mEj !== null ? `<div><b>${mEj}</b><span>veces de media por ejercicio</span></div>` : ''}</div>` : ''}
      <div class="lista">${asim.slice(0, 10).map(x => fila(x, `asimilada tras <b>${vecesTxt(x.t.datos.asimiladaTras)}</b> · ${fechaCorta(x.t.datos.asimiladaEn)}`)).join('')}</div>`
      : '<p class="nada peq">Cuando una tarjeta quede asimilada (3 aciertos seguidos con 3 semanas de intervalo), aquí verás cuántas veces la estudiaste hasta conseguirlo.</p>'}`;
}

// Mi progreso › Estudio: tu cálculo, en corto (como los desafíos)
function resumenCalculoProg() {
  const e = statsCalculo(); if (!e.total) return '';
  return `<h3 class="sec">Tu cálculo</h3>
    <a class="tarjeta practicar desafio-t" href="#/calculo">${ico('calculo')}<span><b>${e.bien} a la primera · ${e.fallos} con ayuda · ${e.no} no conseguidas</b>
      <small>${e.pct} % de variantes conseguidas${e.larga ? ` · la más larga: ${e.larga} ${e.larga === 1 ? 'jugada tuya' : 'jugadas tuyas'}` : ''}</small></span>${ico('flecha', 'peq')}</a>`;
}
// Mi progreso › Estudio: tus desafíos, en corto (el detalle, en la pantalla del Desafío)
function resumenDesafioProg() {
  const d = datosDesafio(), h = d.hist; if (!h.length) return '';
  const j = h.filter(x => x.n !== 'ms'), mejor = h.filter(x => x.seg != null && x.res !== 'perdido' && x.n !== 'ms').sort((a, b) => a.seg / a.n - b.seg / b.n)[0];
  const fall = masFallados().slice(0, 3);
  return `<h3 class="sec">Tus desafíos</h3>
    <a class="tarjeta practicar desafio-t" href="#/desafio">${ico('copa')}<span><b>${j.filter(x => x.res === 'limpio').length} superados · ${j.filter(x => x.res === 'ayuda').length} con ayuda · ${j.filter(x => x.res === 'perdido').length} perdidos</b>
      <small>Récord en muerte súbita: ${d.record || 0}${mejor ? ` · mejor media: ${reloj(mejor.seg / mejor.n)} por ejercicio` : ''}${fall.length ? ` · más fallados: ${fall.map(x => esc(fichaDesafio(x.t).titulo)).join(', ')}` : ''}</small></span>${ico('flecha', 'peq')}</a>`;
}
// Tu punto débil: el tema (ficha) que más se repite en los errores de tus partidas de los
// últimos 2 meses, con un atajo para repetir sus ejercicios
function puntoDebil() {
  const desde = R.sumarDias(R.hoyISO(), -60), n = new Map();
  for (const m of D.lista('momentos')) {
    if (m.borrado_en || m.tipo !== 'error' || !m.concepto_id) continue;
    const p = D.obtener('partidas', m.partida_id); if (!p || esModelo(p) || p.borrado_en || (p.fecha || '') < desde) continue;
    n.set(m.concepto_id, (n.get(m.concepto_id) || 0) + 1);
  }
  const [id, veces] = [...n].sort((a, b) => b[1] - a[1])[0] || [];
  const c = veces >= 2 && D.obtener('conceptos', id);
  return c ? { c, veces, ejercicios: tarjetasDeFicha(c).some(t => t.tipo !== 'concepto') } : null;
}
function tarjetaPuntoDebil() {
  const x = puntoDebil(); if (!x) return '';
  return `<div class="tarjeta punto-debil"><span class="pd-etq">Tu punto débil ahora</span>
    <b>${esc(x.c.titulo)}</b><p>${x.veces} errores en tus partidas de los últimos 2 meses. Trabajarlo un rato se notará en la próxima.</p>
    <div class="fila-btn">${x.ejercicios ? `<a class="btn primario peq" href="#/repaso?ficha=${x.c.id}&rep=5">${ico('entrenar', 'peq')} Repetir sus ejercicios ×5</a>` : ''}<a class="btn peq" href="#/concepto/${x.c.id}">Ver la ficha</a></div></div>`;
}

// =====================================================================
//  6.21.0 · QUÉ FALLAS Y QUÉ REPASAR. Cada error tuyo (Lichess o Stockfish) explicado con
//  palabras de ajedrez (fallos.js) y enlazado con la ficha que lo trabaja. Es lo más
//  importante de la app: aprender de tus errores para no repetirlos.
// =====================================================================
const cacheFallos = new Map();
function fallosDe(p) {
  const a = analisisDe(p.id); if (!a) return [];
  const clave = `${p.id}|${a.fecha || ''}|${a.e.length}|${p.editado_en || ''}`;
  if (cacheFallos.has(clave)) return cacheFallos.get(clave);
  const ej = leerRO(p.pgn);
  const r = ej ? a.e.filter(x => x.t !== 'i' && esMia(p, x.ply) && ej.jugadas[x.ply]).map(x => ({ p, x, ej, e: FA.explicarError(ej, x) })).filter(c => c.e) : [];
  cacheFallos.set(clave, r);
  return r;
}
const fichaPorNombre = nombre => conceptos().find(c => norm(c.titulo) === norm(nombre)) || null;
const conEjercicios = c => c && tarjetasDeFicha(c).some(t => t.tipo !== 'concepto');
// «Repasar la ficha» (si la tienes en tu cuaderno) o el consejo
function repasarHtml(e, { botones = false } = {}) {
  const c = fichaPorNombre(e.nombre);
  if (!botones) return c ? `<a href="#/concepto/${c.id}" class="lqf-ficha">Repasar «${esc(c.titulo)}»</a>` : `<i>${esc(e.repasa)}</i>`;
  return c ? `${conEjercicios(c) ? `<a class="btn primario peq" href="#/repaso?ficha=${c.id}&rep=5">${ico('entrenar', 'peq')} Sus ejercicios ×5</a>` : ''}<a class="btn peq" href="#/concepto/${c.id}">Repasar la ficha</a>` : '';
}
// En cada error de la partida: qué pasó y qué repasar
function conceptoDeError(p, x) {
  const c = fallosDe(p).find(f => f.x.ply === x.ply); if (!c) return '';
  return `<small class="err-concepto"><b>🎯 ${esc(c.e.nombre)}</b> ${esc(c.e.texto)} ${repasarHtml(c.e)}</small>`;
}
// Al terminar una partida contra Stockfish: tus errores, uno a uno
function htmlFallosPartida(p) {
  const l = fallosDe(p); if (!l.length) return '';
  return `<div class="lqf-partida">${l.map(c => `<div class="lqf-caso ev-${c.x.t}"><b>${esc(etiquetaJ(c.ej, c.x.ply))}${SIGNO_EV[c.x.t]} · ${esc(c.e.nombre)}</b>
    <span>${esc(c.e.texto)}</span>${repasarHtml(c.e)}</div>`).join('')}</div>`;
}
// (6.22.0) Al terminar una partida Freestyle: «La táctica de esta partida». Los conceptos que
// hubo (como mucho 3), con la jugada y qué pasó; «Practicar» la posición al momento (no se
// guarda nada) y, para llevarlo al clásico, los ejercicios de tu cuaderno de ese concepto.
function htmlTacticaFreestyle(p) {
  const l = fallosDe(p);
  if (!l.length) return '<p class="nota">Stockfish no ve errores tuyos que valga la pena repasar. ¡Bien jugado!</p>';
  const grupos = FA.contar(l);
  const top = [...grupos.filter(g => !['calculo', 'final'].includes(g.k)), ...grupos.filter(g => ['calculo', 'final'].includes(g.k))].slice(0, 3);
  const volver = encodeURIComponent(`#/jugar/fin?p=${p.id}`);
  return `<div class="tarjeta lqf fs-tactica"><span class="pd-etq">La táctica de esta partida</span>
    ${top.length > 1 ? `<p class="fs-conceptos">${top.map(g => `<b>${esc(g.nombre)}</b>`).join(' · ')}</p>` : ''}
    ${top.map(g => `<div class="fs-concepto"><b class="fs-c-tit">🎯 ${esc(g.nombre)}${g.n > 1 ? ` <small>×${g.n}</small>` : ''}</b>
      ${g.casos.map(c => `<div class="lqf-caso ev-${c.x.t}"><b>${esc(etiquetaJ(c.ej, c.x.ply))}${SIGNO_EV[c.x.t]}</b><span>${esc(c.e.texto)}</span>
        <div class="lqf-acc"><a class="btn peq" href="#/repaso?error=${p.id}:${c.x.ply}&volver=${volver}">Practicar</a></div></div>`).join('')}
      <div class="lqf-acc">${repasarHtml(g.casos[0].e, { botones: true })}</div></div>`).join('')}
    <p class="nota">Practicar no guarda nada: es para probarla ahora. Para llevarlo a tu ajedrez de siempre, los ejercicios y la ficha de cada concepto.</p></div>`;
}
// La tarjeta destacada: lo que más fallas en un grupo de partidas
const finP = p => p.juego?.fin || p.fecha || '';
function htmlLoQueFallas(ps, { donde = 'en tus partidas', ruta = '#/partidas' } = {}) {
  const orden = ps.filter(p => analisisDe(p.id)).sort((a, b) => String(finP(a)).localeCompare(String(finP(b))));
  const casos = orden.flatMap(fallosDe);
  if (!casos.length) return '';
  // Arriba, el concepto concreto que más se repite («Cálculo» y «Final» son cajones de sastre: van en la lista)
  const grupos = FA.contar(casos), top = grupos.find(g => !['calculo', 'final'].includes(g.k)) || grupos[0], tot = casos.length;
  const recientes = new Set(orden.slice(-10).map(p => p.id));
  const pct = n => Math.round(n / tot * 100);
  const porGrupo = Object.entries(FA.GRUPOS).map(([g, t]) => [t, casos.filter(c => c.e.grupo === g).length]).filter(x => x[1]);
  const caso = c => `<div class="fila-c lqf-c"><span class="fila-txt"><b>${esc(etiquetaJ(c.ej, c.x.ply))}${SIGNO_EV[c.x.t]} <small>· ${c.p.origen === 'motor' ? `Stockfish ${c.p.elo_rival || ''}` : esc(c.p.rival || 'tu rival')}${c.p.fecha ? ' · ' + esc(fechaCorta(c.p.fecha)) : ''}</small></b>
      <small>${esc(c.e.texto)}</small></span>
      <span class="lqf-acc"><a class="btn peq" href="#/repaso?error=${c.p.id}:${c.x.ply}">Practicar</a><a class="btn peq" href="#/partida/${c.p.id}">Partida</a></span></div>`;
  return `<section class="tarjeta lqf">
    <span class="pd-etq">Lo que más fallas ${esc(donde)}</span>
    <h2 class="lqf-tit">${esc(top.nombre)} <small>${top.n} de ${tot} errores · ${pct(top.n)} %</small></h2>
    <p class="lqf-consejo">${esc(top.repasa)}</p>
    <div class="fila-btn">${repasarHtml(top, { botones: true })}</div>
    ${porGrupo.length > 1 ? `<div class="lqf-grupos">${porGrupo.map(([t, n]) => `<span><b>${pct(n)} %</b> ${esc(t)}</span>`).join('')}</div>` : ''}
    <div class="lqf-lista">${grupos.slice(0, 8).map(g => { const nr = g.casos.filter(c => recientes.has(c.p.id)).length;
      return `<details class="lqf-mot"><summary><span class="te-nombre"><b>${esc(g.nombre)}</b><small>${g.n} ${g.n === 1 ? 'error' : 'errores'}${orden.length > 10 ? ` · ${nr} en tus últimas 10` : ''}</small></span>
        <span class="te-pista"><span style="width:${pct(g.n)}%"></span></span><b class="te-pct">${pct(g.n)}%</b></summary>
        <div class="lqf-det"><p class="nota">${esc(g.repasa)}</p><div class="fila-btn">${repasarHtml(g, { botones: true })}</div>
          <div class="lista">${g.casos.slice(-6).reverse().map(caso).join('')}</div></div></details>`; }).join('')}</div>
    <p class="nota">Sale de ${cuantasTxt(orden.length)} ${orden.length === 1 ? 'analizada' : 'analizadas'}: la app mira cada error tuyo (jugada, la buena de Stockfish y la respuesta del rival) y dice qué concepto falló. Es una orientación: tú decides al convertirlo en ejercicio.</p>
  </section>`;
}
// Errores por partida (barras) y en qué fase fallas: para Lichess y para Stockfish
function htmlErroresBarras(ps, { vacio = '' } = {}) {
  const lista = ps.filter(p => analisisDe(p.id)).sort((a, b) => String(finP(a)).localeCompare(String(finP(b))));
  const datos = lista.map(p => { const a = analisisDe(p.id), mios = a.e.filter(x => esMia(p, x.ply)), j = Math.max(1, jugadasPropias(p)), b = mios.filter(x => x.t === 'b').length, m = mios.filter(x => x.t === 'm').length;
    return { p, a, b, m, i: mios.filter(x => x.t === 'i').length, mios, j, rb: b / j * 10, rm: m / j * 10 }; });
  if (!datos.length) return vacio;
  const ult = datos.slice(-20), maxB = Math.max(0.5, ...ult.map(x => x.rb + x.rm));
  const media = l => (l.length ? tasaGraves(l.map(x => x.p))?.t ?? null : null);
  const ahora = media(datos.slice(-10)), antes = datos.length >= 12 ? media(datos.slice(-20, -10)) : null;
  const precs = datos.filter(x => x.a.prec?.yo != null).map(x => x.a.prec.yo);
  const precM = l => (l.length ? Math.round(l.reduce((s, v) => s + v, 0) / l.length) : null);
  const fases = { apertura: 0, medio: 0, final: 0 };
  for (const x of datos) { const ej = leerRO(x.p.pgn); if (!ej) continue; for (const e of x.mios) if (e.t !== 'i' && ej.jugadas[e.ply]) fases[faseDe(fenAntes(ej, e.ply), e.ply)]++; }
  const totF = fases.apertura + fases.medio + fases.final;
  return `
    <h3 class="sec">Errores por partida <small>${datos.length} ${datos.length === 1 ? 'partida analizada' : 'partidas analizadas'}</small></h3>
    <div class="tarjeta graf-barras graf-errores">
      ${precs.length ? `<div class="err-cifras lqf-prec"><div><b>${precM(precs.slice(-10))}%</b><span>precisión media (últimas ${Math.min(10, precs.length)})</span></div>${precs.length > 10 ? `<div><b>${precM(precs.slice(0, -10))}%</b><span>antes</span></div>` : ''}<div class="ev-b"><b>${tasaTxt(media(datos) ?? 0)}</b><span>graves cada 10 jugadas</span></div></div>` : ''}
      <div class="gb-barras">${ult.map(x => `<button type="button" class="gb-barra pila" data-info="${esc(`${x.p.fecha ? fechaCorta(x.p.fecha) + ' · ' : ''}contra ${x.p.origen === 'motor' ? `Stockfish ${x.p.elo_rival}` : x.p.rival || 'tu rival'}: ${x.b} ${x.b === 1 ? 'error grave' : 'errores graves'}, ${x.m} ${x.m === 1 ? 'error' : 'errores'}, ${x.i} imprecisiones en ${x.j} jugadas tuyas (${tasaTxt(x.rb)} graves cada 10)${x.a.prec ? ` · ${Math.round(x.a.prec.yo)}% de precisión` : ''}`)}" aria-label="${x.b} errores graves">
        <i class="ev-m" style="height:${Math.round(x.rm / maxB * 100)}%"></i><i class="ev-b" style="height:${Math.round(x.rb / maxB * 100)}%"></i></button>`).join('')}</div>
      <div class="gb-eje"><span>${ult[0].p.fecha ? fechaCorta(ult[0].p.fecha) : 'antes'}</span><span>la última</span></div>
      <p class="graf-ley"><span class="ev-ley ev-b">errores graves</span> <span class="ev-ley ev-m">errores</span></p>
      <p class="graf-info">Toca una partida para ver sus números.</p>
      ${ahora !== null ? `<p class="nota">Errores graves cada 10 jugadas tuyas, en tus últimas ${Math.min(10, datos.length)}: <b>${tasaTxt(ahora)}</b>${antes !== null ? ` (antes, ${tasaTxt(antes)}). ${tasaTxt(ahora) === tasaTxt(antes) ? 'Igual que antes.' : ahora < antes ? '<b class="ok">Van bajando.</b>' : 'Han subido un poco: mira lo que más fallas.'}` : ''}${datos.length < POCOS_DATOS ? ' <i>Pocos datos aún: tómalo como orientación.</i>' : ''}</p>` : ''}
      <p class="nota peq">Cada barra es una partida: su altura, los errores cada 10 jugadas tuyas (así una partida corta y una larga se comparan).</p>
    </div>
    ${totF ? `<h3 class="sec">En qué fase fallas</h3><div class="tipos-err">${[['apertura', 'Apertura', 'hasta la jugada 12'], ['medio', 'Medio juego', ''], ['final', 'Final', 'con pocas piezas']].map(([k, t, ay]) => `<div class="te-barra"><span class="te-nombre"><b>${t}</b><small>${fases[k]} ${fases[k] === 1 ? 'error' : 'errores'}${ay ? ' · ' + ay : ''}</small></span><span class="te-pista"><span style="width:${Math.round(fases[k] / totF * 100)}%"></span></span><b class="te-pct">${Math.round(fases[k] / totF * 100)}%</b></div>`).join('')}</div>` : ''}`;
}
// Resultados de un grupo de partidas: marcador por color y racha
const marcadorDe = l => { const c = r => l.filter(p => PA.miResultado(p) === r).length; return `<span class="marcador"><b class="ok">${c('victoria')}</b> <b class="reg">${c('tablas')}</b> <b class="ko">${c('derrota')}</b></span>`; };
const pctPuntos = l => { const pts = l.map(puntosDe).filter(x => x !== undefined); return pts.length ? Math.round(pts.reduce((a, b) => a + b, 0) / pts.length * 100) : null; };
function rachaDe(l) {   // la actual: «3 victorias seguidas», «5 sin perder»…
  const r = l.map(PA.miResultado).filter(Boolean); if (!r.length) return '';
  let v = 0; for (let i = r.length - 1; i >= 0 && r[i] === 'victoria'; i--) v++;
  let s = 0; for (let i = r.length - 1; i >= 0 && r[i] !== 'derrota'; i--) s++;
  return v >= 2 ? `${v} victorias seguidas` : s >= 3 ? `${s} partidas sin perder` : '';
}
function htmlResultados(ps) {
  if (!ps.length) return '';
  const orden = [...ps].sort((a, b) => String(finP(a)).localeCompare(String(finP(b))));
  const ult = orden.slice(-10), racha = rachaDe(orden);
  const fila = (t, l) => (l.length ? `<div class="fila-c"><span class="fila-txt"><b>${t}</b><small>${cuantasTxt(l.length)}${pctPuntos(l) !== null ? ` · ${pctPuntos(l)} % de los puntos` : ''}</small></span>${marcadorDe(l)}</div>` : '');
  return `<h3 class="sec">Resultados</h3>
    <div class="tarjeta">
      <div class="ult-res" aria-label="Tus últimas ${ult.length}">${ult.map(p => `<span class="res-punto ${CLASE_RES[PA.miResultado(p)] || ''}" title="${esc(PA.TEXTO_RESULTADO[PA.miResultado(p)] || '')}"></span>`).join('')}<small>tus últimas ${ult.length}${racha ? ` · <b>${racha}</b>` : ''}</small></div>
      <div class="lista">${fila('♔ Con blancas', ps.filter(p => p.color === 'white'))}${fila('♚ Con negras', ps.filter(p => p.color === 'black'))}</div>
    </div>`;
}

// Lichess y Stockfish, cara a cara (solo si hay partidas analizadas de los dos)
function htmlComparar() {
  const li = partidas().filter(p => analisisDe(p.id)), sf = J.paraEstadisticas().filter(p => analisisDe(p.id));
  if (!li.length || !sf.length) return '';
  const prec = l => { const v = l.map(p => analisisDe(p.id).prec?.yo).filter(x => x != null); return v.length ? `${Math.round(v.reduce((a, b) => a + b, 0) / v.length)} %` : '—'; };
  const tg = l => { const t = tasaGraves(l); return t ? tasaTxt(t.t) : '—'; };
  const top = l => { const g = FA.contar(l.flatMap(fallosDe))[0]; return g ? esc(g.nombre) : '—'; };
  const pp = l => (pctPuntos(l) ?? '—') + (pctPuntos(l) !== null ? ' %' : '');
  return `<h3 class="sec">Lichess y Stockfish, cara a cara</h3>
    <div class="tarjeta"><table class="jg-tabla cmp-tabla"><thead><tr><th></th><th>Lichess</th><th>Stockfish</th></tr></thead><tbody>
      <tr><td>Partidas analizadas</td><td>${li.length}</td><td>${sf.length}</td></tr>
      <tr><td>Precisión media</td><td>${prec(li)}</td><td>${prec(sf)}</td></tr>
      <tr><td>Graves cada 10 jugadas</td><td>${tg(li)}</td><td>${tg(sf)}</td></tr>
      <tr><td>Puntos</td><td>${pp(li)}</td><td>${pp(sf)}</td></tr>
      <tr><td>Lo que más fallas</td><td>${top(li)}</td><td>${top(sf)}</td></tr>
    </tbody></table>
    <p class="nota">Si contra Stockfish fallas lo mismo que en Lichess, ese es tu punto débil de verdad.</p></div>`;
}

// =====================================================================
//  Mi progreso › Stockfish: tu Elo y sus temporadas, lo que fallas, errores, resultados,
//  aperturas, ayudas y la comparación con Lichess. Sin las amistosas.
// =====================================================================
// (6.22.0) Clásico · Freestyle: un botón cambia todo lo que ves (lista, Elo, temporadas y estadísticas)
const selectorVariante = () => `<div class="segmento var-sel">${[['clasico', '♞ Clásico'], ['freestyle', '✦ Freestyle']].map(([k, t]) => `<button type="button" data-var="${k}" class="${J.variante() === k ? 'on' : ''}">${t}</button>`).join('')}</div>`;
const montarSelectorVariante = (v, alCambiar) => v.querySelectorAll('[data-var]').forEach(b => b.addEventListener('click', () => { if (J.variante() !== b.dataset.var) { J.ponerVariante(b.dataset.var); alCambiar(); } }));
function htmlMotorProg() {
  const fs = J.variante() === 'freestyle';
  const t = J.temporadaActual(), mi = J.eloActual(t), todas = J.paraEstadisticas();
  const dela = todas.filter(p => (p.juego?.temporada || 1) === t).sort((a, b) => J.fin(a).localeCompare(J.fin(b)));
  const practicas = fs ? [] : J.delMotor().filter(p => p.juego?.tipo === 'practica' && !p.juego?.amistosa && !p.juego?.misLineas);
  if (!J.partidasMotor().length && !practicas.length) return `${selectorVariante()}<div class="tarjeta dia vacia"><span class="etq">${fs ? 'Freestyle' : 'Stockfish'}</span><h2>Aún no has jugado${fs ? ' al Freestyle' : ''}</h2>
    <p>${fs ? 'Elige «Freestyle» al jugar contra Stockfish: las piezas, barajadas. Tiene su propio Elo, que empieza en 800.' : 'Juega contra Stockfish desde Entrenar. Empiezas en 800 y tu Elo sube o baja con cada partida.'}</p>
    <div class="fila-btn"><a class="btn primario" href="#/jugar">${fs ? 'Jugar al Freestyle' : 'Jugar contra Stockfish'}</a></div></div>${htmlTemporadas()}`;
  // Por Elo del rival y por ritmo
  const tramos = [['Hasta 999', 0, 1000], ['1000–1199', 1000, 1200], ['1200–1499', 1200, 1500], ['1500–1799', 1500, 1800], ['1800 o más', 1800, 9999]];
  const filaT = (nom, l) => { if (!l.length) return ''; const c = r => l.filter(p => PA.miResultado(p) === r).length;
    return `<tr><td>${nom}</td><td>${l.length}</td><td class="ok">${c('victoria')}</td><td>${c('tablas')}</td><td class="ko">${c('derrota')}</td><td>${pctPuntos(l)} %</td></tr>`; };
  const tabla = filas => `<table class="jg-tabla"><thead><tr><th></th><th>Part.</th><th>Gan.</th><th>Tab.</th><th>Perd.</th><th>Puntos</th></tr></thead><tbody>${filas}</tbody></table>`;
  const ritmos = [...new Set(todas.map(p => p.juego?.ritmo || 'sin reloj'))];
  // Aperturas: resultados y quién se salió del repertorio
  const aps = new Map(); for (const p of todas) { const k = p.apertura || 'Fuera de tu repertorio'; aps.set(k, [...(aps.get(k) || []), p]); }
  const sal = q => todas.filter(p => p.juego?.salida?.quien === q).length;
  // Ayudas: sin ayudas, pistas y barra (las últimas 10 contra las de antes)
  const ay = l => ({ sin: l.filter(p => !p.juego?.ayudas?.pistas && !p.juego?.ayudas?.deshechas?.length).length, pistas: l.reduce((s, p) => s + (p.juego?.ayudas?.pistas || 0), 0) / Math.max(1, l.length),
    barra: l.reduce((s, p) => s + (p.juego?.ayudas?.barra || 0), 0) / Math.max(1, l.length) });
  const orden = [...todas].sort((a, b) => J.fin(a).localeCompare(J.fin(b))), u10 = ay(orden.slice(-10)), a10 = orden.length > 10 ? ay(orden.slice(0, -10)) : null;
  let rachaBarra = 0; for (let i = orden.length - 1; i >= 0 && !orden[i].juego?.ayudas?.barra; i--) rachaBarra++;
  const dec = x => String(Math.round(x * 10) / 10).replace('.', ',');
  return `${selectorVariante()}
    <h3 class="sec">Tu Elo ${fs ? 'en Freestyle' : 'contra Stockfish'} <small>${esc(J.nombreTemporada(t))}</small></h3>
    <div class="tarjeta jg-est">
      <div class="elo-casillas">
        <div class="elo-cas"><span class="elo-cas-t">Ahora</span><b>${J.eloTxt(t)}</b><small>${mi.n ? `${mi.n} ${mi.n === 1 ? 'partida que cuenta' : 'partidas que cuentan'}` : 'empiezas en 800'}</small></div>
        <div class="elo-cas"><span class="elo-cas-t">Tu mejor</span><b>${mi.mejor || '—'}</b><small>en esta temporada</small></div>
        <div class="elo-cas"><span class="elo-cas-t">Sin ayudas</span><b>${ay(dela).sin}</b><small>de ${cuantasTxt(dela.length)}</small></div>
      </div>
      ${mi.serie.length >= 2 ? J.graficaMotor(mi.serie) : '<p class="nota">La gráfica sale cuando tengas dos partidas que cuenten.</p>'}
      <p class="nota">Cada temporada empieza en 800. Cada partida suma o resta según tu resultado y el Elo de Stockfish: ganar a uno de tu nivel, unos +20 (K = 40 hasta la 30.ª partida; luego K = 20, la mitad). El Elo de Stockfish en la app es aproximado: no equivale exactamente al de Lichess.</p>
    </div>
    ${htmlLoQueFallas([...todas, ...practicas], { donde: fs ? 'en Freestyle' : 'contra Stockfish', ruta: '#/motor-partidas' })}
    ${htmlResultados(todas)}
    ${htmlErroresBarras([...todas, ...practicas])}
    <h3 class="sec">Por Elo de Stockfish</h3>
    <div class="tarjeta">${tabla(tramos.map(([n, de, a]) => filaT(n, todas.filter(p => p.elo_rival >= de && p.elo_rival < a))).join(''))}</div>
    ${ritmos.length > 1 ? `<h3 class="sec">Por ritmo</h3><div class="tarjeta">${tabla(ritmos.map(r => filaT(esc(r), todas.filter(p => (p.juego?.ritmo || 'sin reloj') === r))).join(''))}</div>` : ''}
    ${fs ? '' : `<h3 class="sec">Tus aperturas contra Stockfish</h3>
    <div class="tarjeta"><div class="lista">${[...aps].sort((a, b) => b[1].length - a[1].length).slice(0, 8).map(([k, l]) => `<div class="fila-c"><span class="fila-txt"><b>${esc(k)}</b><small>${cuantasTxt(l.length)} · ${pctPuntos(l)} % de los puntos</small></span>${marcadorDe(l)}</div>`).join('')}</div>
      ${sal('yo') || sal('rival') ? `<p class="nota">Te saliste tú de tu repertorio en ${cuantasTxt(sal('yo'))}; Stockfish, en ${cuantasTxt(sal('rival'))}${sal('rival') ? ': prepara esas respuestas en tus líneas' : ''}.</p>` : ''}</div>`}
    <h3 class="sec">Las ayudas</h3>
    <div class="tarjeta jg-est"><div class="elo-casillas">
      <div class="elo-cas"><span class="elo-cas-t">Pistas</span><b>${dec(u10.pistas)}</b><small>por partida (últimas 10)${a10 ? ` · antes ${dec(a10.pistas)}` : ''}</small></div>
      <div class="elo-cas"><span class="elo-cas-t">Barra</span><b>${dec(u10.barra)}</b><small>veces por partida${a10 ? ` · antes ${dec(a10.barra)}` : ''}</small></div>
      <div class="elo-cas"><span class="elo-cas-t">Sin barra</span><b>${rachaBarra}</b><small>${rachaBarra === 1 ? 'partida seguida' : 'partidas seguidas'}</small></div></div>
      <p class="nota">Lo ideal: cada vez menos pistas y menos barra. Juegas mejor cuando decides tú.</p></div>
    ${fs ? '' : htmlComparar()}
    ${htmlTemporadas()}`;
}
// Tus temporadas: seguir en otra, ponerle nombre, borrarla o empezar de 0
function htmlTemporadas() {
  const act = J.temporadaActual();
  return `<h3 class="sec">Tus temporadas</h3>
    <div class="tarjeta"><div class="lista">${[...J.temporadas()].reverse().map(x => { const e = J.eloActual(x.n), d = J.deTemporada(x.n);
      return `<div class="fila-c temp-fila${x.n === act ? ' activa' : ''}"><span class="fila-txt"><b>${esc(J.nombreTemporada(x.n))}${x.n === act ? ' <small class="chip-rep">jugando</small>' : ''}</b>
        <small>${e.n ? `Elo ${e.elo}` : 'empieza en 800'} · ${cuantasTxt(d.ps.filter(p => p.juego?.tipo === 'partida').length)}${x.desde > '2001' ? ` · desde ${esc(fechaCorta(x.desde.slice(0, 10)))}` : ''}</small></span>
        <span class="temp-acc">${x.n !== act ? `<button type="button" class="btn peq primario" data-temp-seguir="${x.n}">Seguir en esta</button>` : ''}
          <button type="button" class="btn peq" data-temp-nombre="${x.n}">Nombre</button><button type="button" class="btn peq peligro" data-temp-borrar="${x.n}">Borrar</button></span></div>`; }).join('')}</div>
      <p class="nota">${J.variante() === 'freestyle' ? 'Son las temporadas del Freestyle, aparte de las del clásico. ' : ''}Cada temporada guarda su Elo. Puedes volver a una cerrada y seguir desde su Elo, ponerle nombre («Verano 2027») o borrarla con sus partidas. Juegas en una cada vez.</p>
      <button type="button" class="btn" id="temp-nueva">Empezar de 0 otra vez</button></div>`;
}
function montarMotorProg(v) {
  montarSelectorVariante(v, () => pintar(true));
  v.addEventListener('click', async e => {
    const b = e.target.closest('[data-temp-seguir],[data-temp-nombre],[data-temp-borrar],#temp-nueva'); if (!b) return;
    if (b.id === 'temp-nueva') {
      if (!confirm(`Se cierra «${J.nombreTemporada(J.temporadaActual())}» (se guarda, y puedes volver a ella) y empiezas otra, otra vez desde 800. ¿Seguro?`)) return;
      await J.nuevaTemporada(); aviso('Temporada nueva: tu Elo vuelve a empezar'); return pintar(true);
    }
    if (b.dataset.tempSeguir) {
      const n = +b.dataset.tempSeguir;
      await J.seguirTemporada(n); aviso(`Juegas en «${J.nombreTemporada(n)}»: sigues desde su Elo`); return pintar(true);
    }
    if (b.dataset.tempNombre) {
      const n = +b.dataset.tempNombre, nom = prompt('Nombre de la temporada (vacío: «Temporada N»)', J.temporadas().find(x => x.n === n)?.nombre || '');
      if (nom === null) return;
      await J.renombrarTemporada(n, nom.slice(0, 40)); return pintar(true);
    }
    if (b.dataset.tempBorrar) {
      const n = +b.dataset.tempBorrar, { ps, ms } = J.deTemporada(n);
      if (!confirm(`¿Borrar «${J.nombreTemporada(n)}»? Se borran ${cuantasTxt(ps.length)} (con sus prácticas)${ms.length ? ` y ${ms.length} ${ms.length === 1 ? 'ejercicio que salió' : 'ejercicios que salieron'} de ellas` : ''}. No se puede deshacer.`)) return;
      await J.borrarTemporada(n); aviso('Temporada borrada'); return pintar(true);
    }
  });
}

// Fase de la partida en la que cae un error: apertura (hasta la jugada 12), final (pocas piezas) o medio juego
function faseDe(fen, ply) {
  if (ply < 24) return 'apertura';
  const piezas = (fen.split(' ')[0].match(/[qrbnQRBN]/g) || []).length;
  return piezas <= 6 ? 'final' : 'medio';
}
function htmlPartidasProg() {
  const ps = partidas();
  return `
    <section class="tarjeta ins" id="insights"></section>
    ${htmlLoQueFallas(ps, { donde: 'en tus partidas de Lichess' })}
    ${tarjetaPuntoDebil()}
    <h3 class="sec">Tu Elo en Lichess</h3>
    <div class="tarjeta graf-elo" id="elo-caja"><p class="nota">Cargando tu Elo…</p></div>
    ${htmlResultados(ps)}
    ${htmlErroresBarras(ps, { vacio: '<p class="nada peq">Aún no has traído el análisis de ninguna partida. En cada partida tuya, «Traer el análisis» de Lichess (o «Analizar con Stockfish», sin red): verás aquí qué fallas y cómo bajan tus errores graves.</p>' })}
    ${htmlCuandoPierdes()}
    ${htmlComparar()}
    <h2 class="sec-grande">Resumen de tus partidas</h2>
    ${htmlResumenPartidas()}`;
}

// Cuando pierdes: ¿más errores graves que cuando ganas? (solo partidas con análisis de Lichess)
function htmlCuandoPierdes() {
  const an = partidas().filter(p => analisisDe(p.id) && PA.miResultado(p));
  const de = r => an.filter(p => PA.miResultado(p) === r);
  const v = de('victoria'), t = de('tablas'), d = de('derrota');
  if (an.length < 3 || !d.length) return '';
  const tv = tasaGraves(v), tt = tasaGraves(t), td = tasaGraves(d);
  const mv = tv ? tv.t : null, md = td.t;
  const lectura = d.length < 3 || an.length < POCOS_DATOS ? 'Aún son pocas partidas analizadas: tómalo como orientación, no como diagnóstico.'
    : mv !== null && md >= mv * 1.5 + 0.2 ? 'En tus derrotas fallas bastante más: muchas se deciden por errores graves. Revisar esas jugadas y la táctica es lo que más rinde.'
    : 'Tus derrotas no tienen muchos más errores graves que tus victorias: mira también el plan y la apertura (las imprecisiones que se acumulan).';
  return `<h3 class="sec">Cuando pierdes <small>errores graves cada 10 jugadas tuyas</small></h3>
    <div class="tarjeta">
      <div class="err-cifras cp-res">
        <div class="ev-b"><b>${tasaTxt(td.t)}</b><span>en ${d.length} ${d.length === 1 ? 'derrota' : 'derrotas'}</span></div>
        ${tt ? `<div><b>${tasaTxt(tt.t)}</b><span>en ${t.length === 1 ? '1 partida en tablas' : t.length + ' tablas'}</span></div>` : ''}
        ${tv ? `<div class="ev-r"><b>${tasaTxt(tv.t)}</b><span>en ${v.length} ${v.length === 1 ? 'victoria' : 'victorias'}</span></div>` : ''}
      </div>
      <p class="nota">${lectura}</p>
      <div class="fila-btn"><a class="btn peq" href="#/partidas?r=derrota&an=graves">Ver mis derrotas con errores graves</a></div>
    </div>`;
}
// Tus aperturas: cómo te va. Una sola tabla (antes eran dos: «Por apertura» y «Tus líneas»):
// cada apertura con su marcador, sus puntos y sus errores graves; al abrirla, línea a línea,
// con un toque para entrenar la línea o preparar la respuesta. Las partidas que no son de tu
// repertorio van aparte, con el nombre de apertura que les pone Lichess.
function htmlPorApertura(ps = partidas()) {
  const marcador = l => { const c = r => l.filter(p => PA.miResultado(p) === r).length;
    return `<span class="marcador"><b class="ok">${c('victoria')}</b> <b class="reg">${c('tablas')}</b> <b class="ko">${c('derrota')}</b></span>`; };
  const numeros = l => { const pts = l.map(puntosDe).filter(x => x !== undefined), tg = tasaGraves(l);
    const pct = pts.length ? Math.round(pts.reduce((a, b) => a + b, 0) / pts.length * 100) : null;
    return `<b>${cuantasTxt(l.length)}</b>${pct !== null ? ` · <b class="${pct >= 60 ? 'ok' : pct < 40 ? 'ko' : ''}">${pct} %</b> de los puntos` : ''}${tg ? ` · ${tasaTxt(tg.t)} errores graves cada 10 jugadas${tg.n < POCOS_DATOS ? ' (pocos datos)' : ''}` : ''}`; };
  const mias = new Map(), otras = new Map();
  for (const p of ps) {
    const r = p.color ? revisionDe(p, true).rep : null;
    if (!r?.apertura) { const k = (p.apertura || '').split(':')[0].trim() || 'Sin apertura'; otras.set(k, [...(otras.get(k) || []), p]); continue; }
    const g = mias.get(r.apertura.id) || { a: r.apertura, ps: [], lineas: new Map() };
    g.ps.push(p); mias.set(r.apertura.id, g);
    let k, sub, acc = '';
    if (r.estado === 'completa') {
      k = 'l' + (r.linea?.id || ''); sub = r.linea ? (r.linea.nombre || 'tu línea') : 'dentro de tu apertura';
      if (r.linea && lineaEntrenable(r.apertura, leerRO(r.linea.pgn), r.linea)) acc = `<a class="btn primario peq" href="#/repaso?entera=${r.linea.id}&desde=linea">Practicar la línea</a>`;
    } else if (r.estado === 'rival') {
      const ej = leerRO(p.pgn), sal = ej?.jugadas[r.ply] ? etiquetaJ(ej, r.ply) : '';
      k = 'r' + sal; sub = `el rival se salió con ${sal || 'otra jugada'} · sin preparar`;
      acc = `<a class="btn primario peq" href="#/editar-linea/${r.apertura.id}?l=nueva&tipo=secundaria&partida=${p.id}&desde=${r.ply}&hasta=${Math.min(r.ply + 8, ej?.jugadas.length || r.ply + 8)}">Preparar respuesta</a>`;
    } else if (r.estado === 'yo') {
      k = 'y'; sub = 'te saliste tú de la línea';
      if (r.linea) acc = `<a class="btn peq" href="#/linea/${r.apertura.id}?l=${r.linea.id}">Repasar mi línea</a>`;
    } else { k = 'o'; sub = 'sin comparar con tu línea'; }
    const x = g.lineas.get(k) || { sub, acc, ps: [] };
    x.ps.push(p); g.lineas.set(k, x);
  }
  const grupos = [...mias.values()].sort((a, b) => b.ps.length - a.ps.length);
  const resto = [...otras].sort((a, b) => b[1].length - a[1].length);
  if (!grupos.length && !resto.length) return '';
  return `<h3 class="sec">Tus aperturas: cómo te va</h3>
    ${grupos.length ? `<div class="pa-grupos">${grupos.map(g => `
      <details class="pa-grupo"><summary><span class="fila-txt"><b>${g.a.color === 'white' ? '♔' : '♚'} ${esc(g.a.nombre)}</b><small class="pa-num">${numeros(g.ps)}</small></span>${marcador(g.ps)}</summary>
        <div class="lista">${[...g.lineas.values()].sort((a, b) => b.ps.length - a.ps.length).map(x => `
          <div class="fila-c pa-fila"><span class="fila-txt"><b>${esc(x.sub)}</b><small class="pa-num">${numeros(x.ps)}</small>
            ${x.acc ? `<span class="pa-acc">${x.acc}</span>` : ''}</span>${marcador(x.ps)}</div>`).join('')}
          <div class="fila-c pa-pie"><a class="btn peq" href="#/partidas?ap=a:${g.a.id}">Ver sus partidas</a></div></div>
      </details>`).join('')}</div>` : ''}
    ${resto.length ? `<p class="aj-sub pa-otras">Fuera de tu repertorio <small>(nombre de apertura de Lichess)</small></p>
      <div class="lista">${resto.map(([n, l]) => `<div class="fila-c"><span class="fila-txt"><b>${esc(n)}</b><small class="pa-num">${numeros(l)}</small></span>${marcador(l)}</div>`).join('')}</div>` : ''}
    <p class="nota">Marcador: <b class="ok">victorias</b> · <b class="reg">tablas</b> · <b class="ko">derrotas</b>. Toca una apertura para verla línea a línea.</p>`;
}

// Elo de Lichess (público): una línea por ritmo, sin bala. Se guarda para verlo sin conexión.
async function montarElo(caja) {
  if (!caja) return;
  const u = (ajustes().lichess || '').trim();
  if (!u) { caja.innerHTML = '<p class="nota">Escribe tu usuario de Lichess en <a href="#/ajustes?ir=lichess">Ajustes</a> y aquí verás tu Elo junto a tus errores graves.</p>'; return; }
  let preparando = false;
  const pintar = datos => {
    if (!caja.isConnected) return;
    if (datos.error) { caja.innerHTML = `<p class="nota">No se ha podido traer tu Elo de Lichess: ${esc(datos.error)} Vuelve a abrir esta pestaña más tarde.</p>`; return; }
    const series = RITMOS_ELO.map(k => ({ k, t: nombreRitmo(k), ahora: eloAhora(datos, k), puntos: puntosElo(datos, k).map(([y, m, d, r]) => ({ f: new Date(y, m, d), r })) })).filter(x => x.puntos.length || x.ahora);
    if (!series.length) { caja.innerHTML = `<p class="nota">En Lichess, <b>${esc(u)}</b> aún no tiene Elo en rápidas, blitz o clásicas (la bala no se cuenta).</p>`; return; }
    const hace = new Date(Date.now() - 365 * 864e5);
    const elegido = caja.dataset.ritmo && series.find(x => x.k === caja.dataset.ritmo) || [...series].sort((a, b) => b.puntos.filter(p => p.f >= hace).length - a.puntos.filter(p => p.f >= hace).length)[0];
    let pts = elegido.puntos.filter(p => p.f >= hace); if (pts.length < 2) pts = elegido.puntos.slice(-30);
    const prov = elegido.ahora?.prov;
    const grafica = pts.length >= 2 ? graficaLinea(pts.map(p => ({ x: p.f.getTime(), y: p.r, info: `${p.f.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })}: ${p.r}` })), `Elo ${elegido.t.toLowerCase()}`, elegido.ahora?.txt)
      : `<div class="graf-linea sin-puntos"><div class="gl-cab"><b>${esc(elegido.ahora?.txt || '')}</b><span>${preparando ? 'Preparando la gráfica con tus partidas de Lichess…' : 'Sin partidas puntuadas de este ritmo en el último año'}</span></div></div>`;
    caja.innerHTML = `<div class="segmento elo-ritmos">${series.map(x => `<button type="button" data-ritmo="${x.k}" class="${x.k === elegido.k ? 'on' : ''}">${x.t}${x.ahora ? ` <small>${x.ahora.txt}</small>` : ''}</button>`).join('')}</div>
      ${grafica}
      <p class="nota">Elo ${elegido.t.toLowerCase()} de <b>${esc(u)}</b> en Lichess${datos.t ? ` · actualizado ${fechaCorta(R.hoyISO(new Date(datos.t)))}` : ''}${datos.viejo ? ' (sin conexión: el último que se trajo)' : ''}${datos.hDe === 'partidas' && pts.length >= 2 ? ' · gráfica hecha con tus partidas puntuadas' : ''}. Compáralo con tus errores graves de abajo.</p>
      ${prov ? '<p class="nota">El <b>«?»</b> es de Lichess: tu Elo aún es <b>provisional</b> (pocas partidas, o hace tiempo que no juegas en este ritmo). Se fija solo al jugar unas cuantas más.</p>' : ''}`;
    caja.querySelector('.elo-ritmos').addEventListener('click', e => { const b = e.target.closest('[data-ritmo]'); if (b) { caja.dataset.ritmo = b.dataset.ritmo; pintar(datos); } });
    activarGrafica(caja);
  };
  caja.innerHTML = '<p class="nota">Pidiendo tu Elo a Lichess…</p>';
  const datos = await datosElo(u);
  preparando = !datos.error && datos.hDe !== 'lichess' && (datos.hViejo || datos.hDe !== 'partidas');
  pintar(datos);
  if (preparando) { const d2 = await historialDePartidas(u, datos); preparando = false; pintar(d2); }
}
// Gráfica de línea sencilla: una serie, una escala, toca o pasa el dedo para leer cada punto
function graficaLinea(pts, nombre, cabecera = null) {
  const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), yMin = Math.min(...ys), yMax = Math.max(...ys);
  const pad = Math.max(10, Math.round((yMax - yMin) * 0.15)), lo = Math.floor((yMin - pad) / 10) * 10, hi = Math.ceil((yMax + pad) / 10) * 10;
  const X = x => (x1 === x0 ? 50 : (x - x0) / (x1 - x0) * 100), Y = y => 100 - (y - lo) / (hi - lo) * 100;
  const d = pts.map((p, k) => `${k ? 'L' : 'M'}${X(p.x).toFixed(2)},${Y(p.y).toFixed(2)}`).join(' ');
  const ult = pts.at(-1), dif = ult.y - pts[0].y;
  const mes = x => new Date(x).toLocaleDateString('es-ES', { month: 'short', year: '2-digit' }).replace('.', '');
  return `<div class="graf-linea" data-pts='${esc(JSON.stringify(pts.map(p => [X(p.x), Y(p.y), p.info])))}'>
      <div class="gl-cab"><b>${esc(String(cabecera ?? ult.y))}</b><span class="${dif > 0 ? 'ok' : dif < 0 ? 'ko' : ''}">${dif > 0 ? '+' : ''}${dif} en el periodo</span></div>
      <div class="gl-plano" role="img" aria-label="${esc(nombre)}: de ${pts[0].y} a ${ult.y}">
        <span class="gl-y gl-hi">${hi}</span><span class="gl-y gl-lo">${lo}</span>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none"><line x1="0" x2="100" y1="50" y2="50" class="gl-rejilla"/><path d="${d}" class="gl-trazo"/></svg>
        <i class="gl-punto" style="left:${X(ult.x)}%;top:${Y(ult.y)}%"></i><i class="gl-cruz" hidden></i><i class="gl-sel" hidden></i>
      </div>
      <div class="gb-eje"><span>${mes(x0)}</span><span>${mes(x1)}</span></div>
      <p class="graf-info">Toca la gráfica para leer cada punto.</p></div>`;
}
function activarGrafica(caja) {
  const g = caja.querySelector('.graf-linea[data-pts]'); if (!g) return;
  const pts = JSON.parse(g.dataset.pts), plano = g.querySelector('.gl-plano'), cruz = g.querySelector('.gl-cruz'), sel = g.querySelector('.gl-sel'), info = g.querySelector('.graf-info');
  const mover = e => {
    const r = plano.getBoundingClientRect(), x = ((e.touches ? e.touches[0].clientX : e.clientX) - r.left) / r.width * 100;
    const p = pts.reduce((a, b) => (Math.abs(b[0] - x) < Math.abs(a[0] - x) ? b : a));
    cruz.hidden = sel.hidden = false; cruz.style.left = sel.style.left = p[0] + '%'; sel.style.top = p[1] + '%'; info.textContent = p[2];
  };
  plano.addEventListener('pointermove', mover); plano.addEventListener('pointerdown', mover);
}

// (6.43.0) Los gráficos de Progreso, dibujados aquí
function graficaEvolucion(l) {
  const W = 480, H = 236, x = i => (l.length === 1 ? W / 2 : 64 + i * (W - 92) / (l.length - 1)), y = v => 26 + (100 - v) / 100 * (H - 82), con = l.map((w, i) => [w, i]).filter(z => z[0].pct !== null);
  return `<div class="tarjeta evol"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Porcentaje de aciertos por semana">${[0, 50, 100].map(v => `<path class="ej" d="M34 ${y(v)}H${W - 6}"/><text x="27" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
    ${con.length > 1 ? `<path class="area" d="M${x(con[0][1])} ${y(0)}L${con.map(([w, i]) => `${x(i).toFixed(1)} ${y(w.pct).toFixed(1)}`).join('L')}L${x(con.at(-1)[1])} ${y(0)}z"/><path class="lin" d="M${con.map(([w, i]) => `${x(i).toFixed(1)} ${y(w.pct).toFixed(1)}`).join('L')}"/>` : ''}
    ${con.map(([w, i]) => `<circle cx="${x(i).toFixed(1)}" cy="${y(w.pct).toFixed(1)}" r="5"/><text class="v" x="${x(i).toFixed(1)}" y="${(y(w.pct) - 11).toFixed(1)}" text-anchor="middle">${w.pct} %</text>`).join('')}
    ${l.map((w, i) => `<text x="${x(i).toFixed(1)}" y="${H - 30}" text-anchor="middle">${w.ini.getDate()}/${w.ini.getMonth() + 1}</text><text class="n" x="${x(i).toFixed(1)}" y="${H - 10}" text-anchor="middle">${w.n}</text>`).join('')}</svg>
    <p class="nota">Arriba, el % de aciertos; debajo de cada fecha, cuántos repasos hiciste esa semana.</p></div>`;
}
const PARTES_CAT = [['consolidada', 'Asimiladas', 'as'], ['aprendiendo', 'Aprendiendo', 'ap'], ['descubierta', 'A medias', 'me'], ['nueva', 'Por descubrir', 'nu']];
function circuloCatalogo(cat) {
  const n = Object.fromEntries(PARTES_CAT.map(([k]) => [k, Object.values(cat).reduce((a, c) => a + c[k], 0)])), total = Object.values(n).reduce((a, b) => a + b, 0); let va = 0;
  const arcos = PARTES_CAT.filter(([k]) => n[k]).map(([k, , cl]) => { const p = n[k] / total * 100, a = `<circle class="${cl}" cx="60" cy="60" r="48" pathLength="100" stroke-dasharray="${Math.max(p - .8, .4).toFixed(2)} 100" stroke-dashoffset="${(-va).toFixed(2)}"/>`; va += p; return a; }).join('');
  return `<div class="tarjeta cat-circ"><svg viewBox="0 0 120 120" role="img" aria-label="${n.consolidada} asimiladas de ${total}"><g transform="rotate(-90 60 60)">${arcos}</g><text class="g" x="60" y="62" text-anchor="middle">${n.consolidada}</text><text x="60" y="78" text-anchor="middle">${n.consolidada === 1 ? 'asimilada' : 'asimiladas'}</text></svg>
    <ul>${PARTES_CAT.map(([k, t, cl]) => `<li><i class="${cl}"></i>${t}<b>${n[k]}</b></li>`).join('')}<li class="tot">En total<b>${total}</b></li></ul></div>`;
}
// Solo lo que ya tiene fecha: lo nuevo entra aparte, cuando a ti te viene bien
function proximosRepasos() {
  const hoy = R.hoyISO(), dias = Array.from({ length: 7 }, (_, k) => R.sumarDias(hoy, k)), n = dias.map(() => 0);
  for (const t of tarjetas()) { if (t.borrado_en || R.esNueva(t) || !enRepaso(t) || !(t.tipo === 'momento' ? momentoDeTarjeta(t) : fichaDeTarjeta(t) || lineaDeTarjeta(t))) continue; const k = R.tocaHoy(t, hoy) ? 0 : dias.indexOf(String(t.proxima).slice(0, 10)); if (k >= 0) n[k]++; }
  const max = Math.max(1, ...n), total = n.reduce((a, b) => a + b, 0);
  return `<div class="tarjeta prox"><div class="prox-b">${n.map((x, k) => `<div${k ? '' : ' class="hoy"'}><b>${x}</b><i style="height:${x ? Math.max(4, x / max * 100) : 1}px"></i><span>${k === 0 ? 'hoy' : k === 1 ? 'mañana' : new Date(dias[k] + 'T12:00:00').toLocaleDateString('es-ES', { weekday: 'short' }).replace('.', '')}</span></div>`).join('')}</div>
    <p class="nota">${total ? `${total} ${total === 1 ? 'repaso' : 'repasos'} con fecha. En «hoy» entra también lo atrasado; lo nuevo, aparte.` : 'Nada con fecha esta semana: buen momento para descubrir algo nuevo.'}</p></div>`;
}
function htmlProgresoGeneral() {
  const fichas = conceptos().filter(conceptoElegible);
  const dom = tecnicasDominadas();
  const { st, racha, repasos, media } = cifrasProgreso();
  const hist = historialPorTarjeta();
  const conDominio = fichas.map(c => {
    return [c, R.dominio(tarjetasDeFicha(c), hist)];
  });
  const semanas = st.semanas.slice(Math.max(0, Math.min(st.semanas.findIndex(w => w.n), st.semanas.length - 1)));
  return `
    ${EN.htmlProgreso()}
    ${tarjetaPuntoDebil()}
    <div class="cifras-prog">
      <div class="cp-racha"><b>${ico('llama', 'llama')} ${racha}</b><span>días de racha</span></div>
      <div><b>${repasos}</b><span>repasos</span></div>
      <div><b>${media === null ? '–' : String(media).replace('.', ',')}</b><span>nota media</span></div>
      <div class="${st.mes === null ? '' : 'cp-ok'}"><b>${pctTxt(st.mes)}</b><span>aciertos · 30 días</span></div>
      <div class="${st.siempre === null ? '' : 'cp-ok'}"><b>${pctTxt(st.siempre)}</b><span>aciertos · siempre</span></div>
      <div class="${st.pendientes ? 'cp-pend' : ''}"><b>${st.pendientes}</b><span>para repasar</span></div>
    </div>
    <div class="prog-dos">
      <div>${calendarioEstudio()}</div>
      <div><h3 class="sec">Evolución <small>% de aciertos por semana</small></h3>
        ${graficaEvolucion(semanas)}</div>
    </div>
    <div class="prog-par">
      <div><h3 class="sec">Tu catálogo, de un vistazo</h3>${circuloCatalogo(st.catalogo)}</div>
      <div><h3 class="sec">Lo que te viene <small>repasos, 7 días</small></h3>${proximosRepasos()}</div>
    </div>
    <h3 class="sec">Tu catálogo</h3>
    <div class="tarjeta tabla-prog">
      <table><thead><tr><th></th><th title="Nunca se te han presentado">Por descubrir</th><th title="Se te presentaron pero saliste antes de responder (con ✕ o cerrando la app)">A medias</th><th>Apren&shy;diendo</th><th title="3 aciertos seguidos e intervalo de 3 semanas o más">Asimi&shy;ladas</th><th>% aciertos</th></tr></thead>
      <tbody>${MODULOS.map(([k, nom]) => { const c = st.catalogo[k]; return `<tr><th>${nom}</th><td>${c.nueva}</td><td>${c.descubierta}</td><td>${c.aprendiendo}</td><td><b class="${c.consolidada ? 'ok' : ''}">${c.consolidada}</b></td><td class="tp-pct">${pctTxt(st.porModulo[k])}${st.porModulo[k] === null ? '' : `<i><u style="width:${st.porModulo[k]}%"></u></i>`}</td></tr>`; }).join('')}</tbody></table>
      <p class="nota">Asimilada: 3 aciertos seguidos (con pista también cuentan) y un intervalo de 3 semanas o más. Un fallo suelto no se la quita: vuelve a los pocos días para comprobarla.</p>
    </div>
    ${st.lineas.length ? `<h3 class="sec">Variantes que más fallas</h3><div class="lista">${st.lineas.map(x => { const r = lineaDeTarjeta(x.t); return r ? `<a class="fila-c" href="#/linea/${r.a.id}?l=${r.l.id}"><span class="fila-txt"><b>${esc(r.l.nombre || tipoLinea(r.a, r.l))}</b><small>${esc(r.a.nombre)} · ${x.mal} ${x.mal === 1 ? 'fallo' : 'fallos'} en ${x.n} ${x.n === 1 ? 'repaso' : 'repasos'}</small></span>${ico('flecha', 'peq')}</a>` : ''; }).join('')}</div>` : ''}
    ${st.fichas.length ? `<h3 class="sec">Conceptos que necesitan refuerzo</h3><div class="lista">${st.fichas.map(x => { const c = fichaDeTarjeta(x.t); return c ? `<a class="fila-c" href="#/concepto/${c.id}"><span class="fila-txt"><b>${esc(c.titulo)}</b><small>${x.mal} ${x.mal === 1 ? 'fallo' : 'fallos'} en ${x.n} ${x.n === 1 ? 'repaso' : 'repasos'}</small></span>${ico('flecha', 'peq')}</a>` : ''; }).join('')}</div>` : ''}
    <h2 class="sec-grande">Tus fichas</h2>
    <p class="leyenda-dom"><span class="d">asimilados</span><span class="c">en camino</span><span class="f">fallados</span><span class="s">sin hacer</span></p>
    ${ESTADOS.map(([k, tit, sub]) => {
      const l = conDominio.filter(([, d]) => d.estado === k);
      if (!l.length) return '';
      const filas = `<div class="tarjeta lista-dom">${l.map(([c, d]) => filaDominio(c, d)).join('')}</div>`;
      return k === 'nuevo'
        ? `<details class="grupo-dom"><summary class="sec est-${k}">${tit} <small>${l.length}</small></summary><p class="nota">${sub} Entran en tu repaso diario.</p>${filas}</details>`
        : `<h3 class="sec est-${k}" title="${sub}">${tit} <small>${l.length}</small></h3>${filas}`;
    }).join('')}
    <a class="tarjeta practicar" href="#/tecnicas">${ico('bandera')}<span><b>Técnicas esenciales</b><small>${dom} de ${listaTecnicas().length} asimiladas</small></span>${ico('flecha', 'peq')}</a>`;
}

// ---------------------------------------------------------------------
//  TÉCNICAS ESENCIALES (el «carné» de habilidades)
// ---------------------------------------------------------------------
const TECNICAS = [
  ['mate-dama', 'Mate con dama', 'Mates básicos', 'fin-mate-dama'],
  ['mate-torre', 'Mate con torre', 'Mates básicos', 'fin-mate-torre'],
  ['escalera', 'Mate de la escalera', 'Mates básicos', 'fin-escalera'],
  ['dos-alfiles', 'Mate con dos alfiles', 'Mates básicos', 'fin-dos-alfiles'],
  ['alfil-caballo', 'Mate con alfil y caballo', 'Mates básicos', 'fin-alfil-caballo'],
  ['oposicion', 'Oposición', 'Finales de peones', 'fin-oposicion'],
  ['cuadrado', 'Regla del cuadrado', 'Finales de peones', 'fin-cuadrado'],
  ['casillas-clave', 'Casillas clave', 'Finales de peones', 'fin-casillas-clave'],
  ['triangulacion', 'Triangulación', 'Finales de peones', 'fin-triangulacion'],
  ['ruptura-coronar', 'Ruptura para coronar', 'Finales de peones', 'est-ruptura-coronar'],
  ['pasado-alejado', 'Peón pasado alejado', 'Finales de peones', 'est-pasado-alejado'],
  ['lucena', 'Posición de Lucena', 'Finales de torres', 'fin-lucena'],
  ['philidor', 'Posición de Philidor', 'Finales de torres', 'fin-philidor'],
  ['alfil-equivocado', 'Alfil equivocado y peón de torre', 'Piezas menores', 'fin-alfil-equivocado'],
  ['dama-peon', 'Dama contra peón en séptima', 'Finales de damas', 'fin-dama-peon'],
  ['perpetuo', 'Jaque perpetuo', 'Recursos de defensa', 'tec-perpetuo'],
];
const ESTADO_TEC = [['nuevo', 'Pendiente'], ['repasar', 'Practicando'], ['domino', 'Asimilada']];
// El estado de cada técnica lo pone la app con tus repasos de su ficha:
// Pendiente (sin ficha o sin repasar) · Practicando · Dominada (todas sus tarjetas dominadas)
// Resultados de cada tarjeta, del más antiguo al más reciente (se rehace solo si cambia el registro)
let historiales = { clave: '', mapa: new Map() };
// Tarjetas viejas → la tarjeta que heredó su historial (las líneas enteras de antes de los tramos)
function aliasTarjetas() {
  const m = new Map();
  for (const t of tarjetas()) for (const id of t.datos?.antes || []) m.set(id, t.id);
  return m;
}
function historialPorTarjeta() {
  const vez = D.cambios();
  if (historiales.vez === vez) return historiales.mapa;   // nada ha cambiado desde la última vez
  const regs = D.lista('registro_repaso'), alias = aliasTarjetas();
  const clave = `${regs.length}:${regs.at(-1)?.id || ''}:${alias.size}`;
  if (historiales.clave === clave) { historiales.vez = vez; return historiales.mapa; }
  const m = new Map();
  for (const r of regs.filter(r => !r.borrado_en).sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)))) {
    const id = alias.get(r.tarjeta_id) || r.tarjeta_id;
    if (!m.has(id)) m.set(id, []);
    m.get(id).push(r.resultado === 'dudoso' ? 'regular' : r.resultado);
  }
  historiales = { clave, mapa: m, vez };
  return m;
}
// Tus cambios, en tus ajustes: { propias: { id: { titulo, grupo, ficha, lichess } }, cambios: { id de serie: {…} }, ocultas: { id: true } }
const datosTecnicas = () => ({ propias: {}, cambios: {}, ocultas: {}, ...(ajustes().tecnicas || {}) });
function listaTecnicas(ocultas = false) {
  const d = datosTecnicas();
  return [...TECNICAS.map(([id, titulo, grupo, bid]) => ({ id, titulo, grupo, bid, lichess: biblioItem(bid)?.lichess || '', serie: true, ...(d.cambios[id] || {}) })),
    ...Object.entries(d.propias).map(([id, t]) => ({ id, ...t }))].filter(t => !!d.ocultas[t.id] === ocultas);
}
const ejerciciosDeFicha = f => tarjetasDeFicha(f).filter(t => t.tipo !== 'concepto');
// La ficha de una técnica: la que elegiste o, en las de serie, la suya (si hay dos iguales, la que tiene ejemplos)
function fichaDeTecnica(t) {
  if (t.ficha) return D.obtener('conceptos', t.ficha) || null;
  const it = t.bid && biblioItem(t.bid); if (!it) return null;
  const cs = conceptos().filter(c => c.original?.id === it.id || norm(c.titulo) === norm(it.titulo));
  const peso = c => ejerciciosDeFicha(c).length * 1000 + ejemplosDe(c.id).length * 10 + (c.original?.id === it.id ? 1 : 0);
  return cs.sort((a, b) => peso(b) - peso(a))[0] || null;
}
function estadoTecnica(t, hist = historialPorTarjeta()) {
  const f = fichaDeTecnica(t);
  if (!f) return { estado: 'nuevo', ficha: null, n: 0, txt: t.bid ? 'Añade su ficha a tu cuaderno para practicarla aquí' : 'Sin ficha: practícala en Lichess' };
  const ts = tarjetasDeFicha(f), n = ejerciciosDeFicha(f).length;
  const est = ts.map(x => R.estadoTarjeta(x, hist.get(x.id) || []));
  const hechas = est.filter(e => e === 'aprendiendo' || e === 'consolidada').length, cons = est.filter(e => e === 'consolidada').length;
  if (ts.length && cons === ts.length) return { estado: 'domino', ficha: f, n, txt: `${cons} de ${ts.length} tarjetas asimiladas` };
  if (hechas) return { estado: 'repasar', ficha: f, n, txt: `${cons} de ${ts.length} tarjetas asimiladas` };
  return { estado: 'nuevo', ficha: f, n, txt: n ? `${n} ${n === 1 ? 'ejercicio' : 'ejercicios'}` : 'Aún no tiene ejercicios' };
}
const tecnicasDominadas = () => { const h = historialPorTarjeta(); return listaTecnicas().filter(t => estadoTecnica(t, h).estado === 'domino').length; };
let tecAbierta = null;   // la que tenías abierta: al volver de practicar o de su ficha, sigue abierta
function vTecnicas(v) {
  const hist = historialPorTarjeta(), ts = listaTecnicas(), ocultas = listaTecnicas(true);
  const est = new Map(ts.map(t => [t.id, estadoTecnica(t, hist)]));
  const dom = ts.filter(t => est.get(t.id).estado === 'domino').length;
  const cuerpo = (t, e) => {
    const sinTick = e.n && !ejerciciosDeFicha(e.ficha).some(t => enRepaso(t));
    const lichess = `<a class="btn${e.n ? '' : ' primario'}" href="${esc(urlPractica(t.lichess || 'https://lichess.org/practice'))}" target="_blank" rel="noopener">Practicar en Lichess ↗</a>`;
    return `<div class="tec-cuerpo">
      ${e.n ? `<a class="btn primario" href="#/repaso?ficha=${e.ficha.id}&todos=1&volver=${encodeURIComponent('#/tecnicas')}">${ico('entrenar', 'peq')} Practicar aquí · ${e.n} ${e.n === 1 ? 'ejercicio' : 'ejercicios'}</a>` : ''}
      ${lichess}
      ${e.ficha ? `<a class="btn" href="#/concepto/${e.ficha.id}">${ico('conceptos', 'peq')} Ver la ficha</a>` : t.bid ? `<a class="btn" href="#/biblioteca/${t.bid}">${ico('mas', 'peq')} Añadir la ficha</a>` : ''}
      ${e.ficha && !e.n ? `<a class="btn" href="#/ejemplo/nuevo?concepto=${e.ficha.id}">${ico('mas', 'peq')} Añadir ejercicio</a>` : ''}
      <p class="nota">${sinTick ? `${sinRevisar()} Practicas, pero no cuenta.` : ''} <a class="tec-editar" href="#/tecnica/${encodeURIComponent(t.id)}">Editar</a></p></div>`;
  };
  v.innerHTML = `
    <div class="cab-vista"><a href="#/entrenar/mdp" class="btn-ico">${ico('atras')}</a><h1>Técnicas esenciales</h1></div>
    <p class="intro">Lo que todo ajedrecista debe saber hacer sin pensar. Toca una para practicarla.</p>
    <div class="progreso-barra"><span style="width:${ts.length ? Math.round(dom / ts.length * 100) : 0}%"></span></div>
    <p class="nota">${dom} de ${ts.length} asimiladas</p>
    ${[...new Set(ts.map(t => t.grupo))].map(g => `<h3 class="sec">${esc(g)}</h3><div class="lista">${ts.filter(t => t.grupo === g).map(t => {
      const e = est.get(t.id), nom = ESTADO_TEC.find(x => x[0] === e.estado)[1];
      return `<details class="tec${e.estado === 'domino' ? ' hecha' : ''}" data-tec="${esc(t.id)}"${tecAbierta === t.id ? ' open' : ''}>
        <summary><span class="tec-txt"><b>${esc(t.titulo)}</b><small>${esc(e.txt)}</small></span><span class="tec-estado ${e.estado}">${nom}</span>${ico('flecha', 'peq')}</summary>
        ${cuerpo(t, e)}</details>`;
    }).join('')}</div>`).join('')}
    <a class="btn tec-nueva" href="#/tecnica/nueva">${ico('mas', 'peq')} Añadir técnica</a>
    ${ocultas.length ? `<details class="tec-ocultas"><summary>Ocultas (${ocultas.length})</summary>${ocultas.map(t => `<div class="fila-btn"><span>${esc(t.titulo)}</span><button type="button" class="btn peq" data-recuperar="${esc(t.id)}">Recuperar</button></div>`).join('')}</details>` : ''}`;
  const todas = [...v.querySelectorAll('.tec')];
  todas.forEach(d => d.addEventListener('toggle', () => {
    if (d.open) { tecAbierta = d.dataset.tec; todas.forEach(x => { if (x !== d) x.open = false; }); }
    else if (tecAbierta === d.dataset.tec) tecAbierta = null;
  }));
  v.querySelectorAll('[data-recuperar]').forEach(b => b.addEventListener('click', async () => {
    const d = datosTecnicas(), oc = { ...d.ocultas }; delete oc[b.dataset.recuperar];
    await guardarAjustes({ tecnicas: { ...d, ocultas: oc } }); pintar(true);
  }));
  // Un ejercicio recién añadido aún no tiene su tarjeta: al crearla, sale en la cuenta
  const antes = tarjetas().length;
  prepararTarjetas().then(() => { if (v.isConnected && tarjetas().length !== antes) pintar(true); });
}
// Añadir o editar una técnica: nombre, grupo, su ficha y su enlace de Lichess
function vTecnica(v, id) {
  editando = true;
  const nueva = id === 'nueva', t = nueva ? { titulo: '', grupo: '', lichess: '' } : [...listaTecnicas(), ...listaTecnicas(true)].find(x => x.id === decodeURIComponent(id));
  if (!t) { editando = false; return ir('#/tecnicas'); }
  const grupos = [...new Set([...listaTecnicas(), ...listaTecnicas(true)].map(x => x.grupo))], ficha = nueva ? null : fichaDeTecnica(t);
  v.innerHTML = `
    <div class="cab-vista"><a href="#/tecnicas" class="btn-ico">${ico('atras')}</a><h1>${nueva ? 'Añadir técnica' : 'Editar técnica'}</h1></div>
    <form id="f-tec" class="form">
      <label>Nombre<input name="titulo" required maxlength="80" placeholder="Maniobra de Réti" value="${esc(t.titulo)}"></label>
      <label>Grupo<select name="grupo">${grupos.map(g => `<option${g === t.grupo ? ' selected' : ''}>${esc(g)}</option>`).join('')}<option value="+">Otro grupo…</option></select></label>
      <label id="tec-otro" hidden>Nombre del grupo<input name="otro" maxlength="40" placeholder="Finales de alfiles"></label>
      <label>Su ficha <small>de ella salen los ejercicios para practicar aquí</small>
        <select name="ficha">${nueva ? '<option value="+">Crear una ficha nueva con este nombre</option>' : ficha ? '' : '<option value="+">Crear una ficha nueva con este nombre</option>'}<option value=""${!nueva && !ficha ? ' selected' : ''}>Sin ficha, solo en Lichess</option>
          ${conceptos().sort((a, b) => a.titulo.localeCompare(b.titulo, 'es')).map(c => `<option value="${c.id}"${ficha?.id === c.id ? ' selected' : ''}>${esc(c.titulo)}</option>`).join('')}</select></label>
      <label>Enlace de Lichess <small>opcional: un estudio, un tema o una práctica</small>
        <input name="lichess" inputmode="url" autocapitalize="off" autocorrect="off" placeholder="https://lichess.org/practice" value="${esc(t.lichess ? urlPractica(t.lichess) : '')}"></label>
      <div class="botones"><button class="btn primario" type="submit">Guardar</button>
        ${nueva ? '' : `<button class="btn peligro" type="button" id="tec-quitar">${t.serie ? 'Ocultarla' : `${ico('borrar', 'peq')} Borrar`}</button>`}</div>
      ${nueva ? '' : `<p class="nota">${t.serie ? 'Es de serie: si la ocultas, la puedes recuperar abajo del todo, en Técnicas.' : 'Al borrarla, su ficha y sus ejercicios se quedan en tu cuaderno.'}</p>`}
    </form>`;
  const f = v.querySelector('#f-tec'), otro = () => { v.querySelector('#tec-otro').hidden = f.grupo.value !== '+'; };
  f.grupo.addEventListener('change', otro); otro();
  protegerSalida(v);
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const titulo = f.titulo.value.trim(), grupo = f.grupo.value === '+' ? f.otro.value.trim() : f.grupo.value;
    if (!titulo) return;
    if (!grupo) return alert('Escribe el nombre del grupo.');
    let lichess = f.lichess.value.trim();
    if (lichess && !/^https?:\/\//i.test(lichess)) lichess = 'https://' + lichess;
    if (lichess) { try { const u = new URL(lichess); if (!/(^|\.)lichess\.org$/.test(u.hostname)) throw 0; } catch { return alert('El enlace tiene que ser de lichess.org.'); } }
    let deFicha = f.ficha.value || null;
    if (deFicha === '+') {
      const ya = conceptos().find(c => norm(c.titulo) === norm(titulo));
      deFicha = ya ? ya.id : D.nuevoId();
      if (!ya) await D.guardar('conceptos', { id: deFicha, titulo, bloque_id: null, etiquetas: [], estado: 'nuevo' });
    }
    const d = datosTecnicas(), x = { titulo, grupo, lichess, ficha: deFicha }, clave = nueva ? D.nuevoId() : t.id;
    if (t.serie && deFicha === (ficha?.id || null) && !d.cambios[t.id]?.ficha) delete x.ficha;   // la de siempre: sigue siendo automática
    await guardarAjustes({ tecnicas: t.serie ? { ...d, cambios: { ...d.cambios, [clave]: x } } : { ...d, propias: { ...d.propias, [clave]: x } } });
    editando = false; tecAbierta = clave;
    aviso(nueva ? 'Técnica añadida' : 'Técnica guardada'); ir('#/tecnicas');
  });
  v.querySelector('#tec-quitar')?.addEventListener('click', async () => {
    if (!confirm(t.serie ? `¿Ocultar «${t.titulo}»? La puedes recuperar cuando quieras.` : `¿Borrar la técnica «${t.titulo}»? Su ficha y sus ejercicios no se tocan.`)) return;
    const d = datosTecnicas(), propias = { ...d.propias };
    if (!t.serie) delete propias[t.id];
    await guardarAjustes({ tecnicas: t.serie ? { ...d, ocultas: { ...d.ocultas, [t.id]: true } } : { ...d, propias } });
    editando = false; tecAbierta = null; ir('#/tecnicas');
  });
}

// ---------------------------------------------------------------------
//  PREGUNTAS PARA EL MAESTRO
// ---------------------------------------------------------------------
const preguntas = () => D.lista('preguntas_maestro').sort((a, b) => (a.respondida - b.respondida) || String(b.editado_en).localeCompare(String(a.editado_en)));
function filaPregunta(p) {
  const k = p.clase_id && D.obtener('clases', p.clase_id);
  return `<a class="fila-c${p.respondida ? ' respondida' : ''}" href="#/pregunta/${p.id}">
    <span class="res-punto ${p.respondida ? 'bien' : 'regular'}"></span>
    <span class="fila-txt"><b>${esc((p.texto || '').split('\n')[0])}</b>
      <small>${p.respondida ? 'Respondida' : 'Pendiente'}${p.pgn ? ' · con posición' : ''}${k ? ' · clase del ' + fechaLarga(k.fecha) : ''}</small></span>${ico('flecha', 'peq')}</a>`;
}
function vPreguntas(v) {
  const l = preguntas(), pend = l.filter(p => !p.respondida);
  v.innerHTML = `
    <div class="cab-vista"><a href="#/clases" class="btn-ico">${ico('atras')}</a><h1>Preguntas para el maestro</h1></div>
    <p class="intro">Apunta tus dudas durante la semana y llévalas a clase. Con la posición, si hace falta.</p>
    <h3 class="sec">Pendientes <small>${pend.length}</small></h3>
    ${pend.length ? `<div class="lista">${pend.map(filaPregunta).join('')}</div>` : '<p class="nada peq">No tienes dudas pendientes.</p>'}
    ${l.length > pend.length ? `<h3 class="sec">Respondidas</h3><div class="lista">${l.filter(p => p.respondida).map(filaPregunta).join('')}</div>` : ''}
    <a class="btn flotante" href="#/pregunta/nueva" aria-label="Nueva pregunta">${ico('mas')}</a>`;
}
function vPregunta(v, id, q = new URLSearchParams()) {
  editando = true;
  const nueva = id === 'nueva';
  const p = nueva ? { texto: q.get('texto') || '', respuesta: '', respondida: false, clase_id: null, pgn: q.get('pgn') || null } : D.obtener('preguntas_maestro', id);
  if (!p) return ir('#/preguntas');
  const ej = p.pgn ? dePgn(p.pgn) : (p.fen ? ejemploVacio(p.fen) : null);
  let conPosicion = !!ej, ejemplo = ej || ejemploVacio(), ed = null;
  const clasesOrd = D.lista('clases').sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
  v.innerHTML = `
    <div class="cab-vista"><a href="#/preguntas" class="btn-ico">${ico('atras')}</a><h1>${nueva ? 'Nueva pregunta' : 'Pregunta'}</h1></div>
    <form id="f-preg" class="form">
      <label>Tu duda<textarea name="texto" rows="3" required placeholder="¿Por qué aquí no conviene cambiar el alfil?">${esc(p.texto || '')}</textarea></label>
      <div id="preg-pos">${conPosicion ? '' : `<button type="button" class="btn" id="preg-add">${ico('mas', 'peq')} Añadir una posición</button>`}</div>
      <div id="preg-editor" class="editor"${conPosicion ? '' : ' hidden'}></div>
      <label>Clase <small>en la que se la preguntaste</small>
        <select name="clase"><option value="">Aún no</option>${clasesOrd.map(k => `<option value="${k.id}" ${p.clase_id === k.id ? 'selected' : ''}>${fechaLarga(k.fecha)}${k.titulo ? ' · ' + esc(k.titulo) : ''}</option>`).join('')}</select></label>
      <label>Respuesta del maestro<textarea name="respuesta" rows="4" placeholder="Lo que te explicó">${esc(p.respuesta || '')}</textarea></label>
      <div class="botones">
        <button class="btn primario">Guardar</button>
        ${nueva ? '' : `<button type="button" class="btn peligro" id="preg-borrar">${ico('borrar', 'peq')}</button>`}
      </div>
      ${!nueva && p.respondida ? `<a class="btn ancho" href="#/editar/nuevo?pregunta=${p.id}">${ico('conceptos', 'peq')} Convertir en ficha</a>` : ''}
    </form>`;
  const abrirEditor = () => {
    v.querySelector('#preg-editor').hidden = false;
    v.querySelector('#preg-pos').innerHTML = `<button type="button" class="btn peq" id="preg-quitar">Quitar la posición</button>`;
    ed = crearEditor(v.querySelector('#preg-editor'), ejemplo, { pedirPromocion, alCambiar: () => { tableroCambiado = true; } });
    limpiezas.push(ed.cerrar);
    conPosicion = true;
  };
  let tableroCambiado = false;
  if (conPosicion) abrirEditor();
  v.querySelector('#preg-pos').addEventListener('click', e => {
    if (e.target.closest('#preg-add')) { abrirEditor(); tableroCambiado = true; }
    if (e.target.closest('#preg-quitar')) {
      tableroCambiado = true;
      if (ed) ed.cerrar(); ed = null; conPosicion = false; ejemplo = ejemploVacio();
      v.querySelector('#preg-editor').hidden = true; v.querySelector('#preg-editor').innerHTML = '';
      v.querySelector('#preg-pos').innerHTML = `<button type="button" class="btn" id="preg-add">${ico('mas', 'peq')} Añadir una posición</button>`;
    }
  });
  protegerSalida(v, () => tableroCambiado);
  v.querySelector('#f-preg').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target;
    if (ed) { const err = ed.confirmar(); if (err) return alert(err); }
    Object.assign(p, {
      texto: f.texto.value.trim(), respuesta: f.respuesta.value.trim() || null,
      respondida: !!f.respuesta.value.trim(), clase_id: f.clase.value || null,
      fen: conPosicion ? ejemplo.fen0 : null, pgn: conPosicion ? aPgn(ejemplo) : null,
    });
    await D.guardar('preguntas_maestro', p);
    editando = false;
    aviso(p.respondida ? 'Pregunta respondida. Puedes convertirla en ficha.' : 'Pregunta guardada para tu próxima clase');
    ir(p.respondida ? '#/pregunta/' + p.id : '#/preguntas');
  });
  v.querySelector('#preg-borrar')?.addEventListener('click', async () => {
    if (!confirm('¿Borrar esta pregunta?')) return;
    await D.borrar('preguntas_maestro', p.id); editando = false; ir('#/preguntas');
  });
}

// ---------------------------------------------------------------------
//  REPERTORIO (fase 3): tus aperturas, construidas por ti, con guía
// ---------------------------------------------------------------------
const aperturas = () => D.lista('repertorio').sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0) || a.nombre.localeCompare(b.nombre, 'es'));
// La apertura de la que cuelga (si existe y no está borrada)
const padreDe = a => (a?.padre_id && a.padre_id !== a.id ? D.obtener('repertorio', a.padre_id) : null) || null;
const leerPgn = p => { if (!p) return null; try { return dePgn(p); } catch (e) { return null; } };
// Lectura para consultar (listas, comparaciones con tu repertorio): el mismo PGN no se
// vuelve a reproducir jugada a jugada en cada pantalla. Quien la use NO debe modificarla;
// para editar o mostrar en un tablero, leerPgn (copia nueva).
const pgnLeidos = new Map();
const leerRO = p => {
  if (!p) return null;
  if (!pgnLeidos.has(p)) { if (pgnLeidos.size > 9000) pgnLeidos.clear(); pgnLeidos.set(p, leerPgn(p)); }
  return pgnLeidos.get(p);
};
const COLOR_TXT = { white: 'Con blancas', black: 'Con negras' };
const TIPO_LINEA = { principal: 'Línea principal', secundaria: 'Respuesta del rival', trampa: 'Celada' };
const TIPO_ELEGIR = { principal: 'Línea principal', secundaria: 'Alternativa mía o respuesta del rival', trampa: 'Mi celada (el rival cae y yo castigo)', peligro: '¡Peligro! Celada a la vista (para no caer yo)' };
// Una secundaria que se separa de la principal en una jugada TUYA es tu alternativa;
// si se separa en una del rival, es una respuesta del rival. Sale de las jugadas: no se guarda.
const cacheTipo = new Map();
function tipoLinea(a, l) {
  if (l?.tipo === 'trampa') return CE.esPeligro(a, l) ? '¡Peligro! Celada a la vista' : 'Mi celada';
  if (!l || l.tipo !== 'secundaria') return TIPO_LINEA[l?.tipo] || 'Línea';
  const p = (a?.lineas || []).find(x => x.tipo === 'principal');
  if (!p || !l.pgn) return TIPO_LINEA.secundaria;
  const k = p.pgn + '|' + l.pgn;
  if (!cacheTipo.has(k)) {
    const e1 = leerRO(l.pgn), e2 = leerRO(p.pgn), sep = e1 && e2 ? RP.separacion(e1, e2) : -1;
    cacheTipo.set(k, sep >= 0 && (sep % 2 === 0) === (colorLinea(a, l) === 'white') ? 'Alternativa mía' : TIPO_LINEA.secundaria);
  }
  return cacheTipo.get(k);
}
// La jugada TUYA que toca viendo la posición tras «n» jugadas: la que acabas de hacer
// o, si lo último fue del rival, la siguiente (la posición que tienes delante)
function jugadaMia(n, color, total) {
  const mia = k => (k % 2 === 0) === (color === 'white');
  let k = n > 0 && mia(n - 1) ? n - 1 : n;
  if (!mia(k)) k++;
  return Math.min(k, total);
}
const ESTADO_PASO = { hecho: ['check', 'Hecho'], medio: ['reloj', 'A medias'], falta: ['mas', 'Falta'] };
const pasoUrl = (a, p) => (p.ir ? p.ir(a) : `#/editar-apertura/${a.id}?campo=${p.campo || p.clave}`);
const fenFinal = ej => (ej.jugadas.length ? ej.jugadas[ej.jugadas.length - 1].fen : ej.fen0);
// Las líneas también son tarjetas de repaso (desde el principio de la partida)
// Cada línea se entrena con el color de la apertura, salvo las trampas «para no caer», que juegas con el bando que castiga
const colorLinea = (a, l) => l?.juega || a.color;
const lineaEntrenable = (a, ej, l) => !!ej && ej.fen0 === FEN_INICIAL && RP.jugadasPropias(ej, colorLinea(a, l)) >= RP.MIN_PROPIAS;

// ---------------------------------------------------------------------
//  TRAMOS: una línea se estudia entera, pero se repasa por tramos de 3 jugadas tuyas, como un
//  puzzle: la app hace pasar el inicio (con el porqué de cada jugada) y te pregunta en el tramo.
//  Se cortan siempre en el mismo sitio desde la jugada 1 (1–3, 4–6…), así las líneas que
//  empiezan igual comparten el tramo y su tarjeta. Nunca en caliente: si tu última jugada da
//  jaque, o el rival contesta comiendo o dando jaque, el tramo sigue una jugada tuya más (4), para
//  acabar con la posición tranquila. Al final no queda una jugada suelta: se une a la anterior.
//  Una celada es un solo tramo: tus últimas jugadas, hasta el castigo.
//  [%tramo] en el comentario de una jugada tuya hace empezar ahí un tramo (opcional).
// ---------------------------------------------------------------------
const TRAMO = 3;
const cacheTramos = new Map();
// Dónde se separan la línea buena y la caída de una celada «¡Peligro!»: la jugada en la que te la juegas
const sepCaida = (l, ej = leerRO(l.pgn)) => { const c = l.caida && leerRO(l.caida); return c && ej ? RP.separacion(ej, c) : -1; };
function tramosDe(a, l, ej) {
  if (!lineaEntrenable(a, ej, l)) return [];
  const color = colorLinea(a, l), k0 = `${color}|${l.tipo}|${l.pgn}|${l.caida || ''}`;
  if (cacheTramos.has(k0)) return cacheTramos.get(k0);
  const mias = ej.jugadas.map((_, k) => k).filter(k => (k % 2 === 0) === (color === 'white'));
  let grupos = [];
  if (l.caida) { const s = sepCaida(l, ej); grupos = [s >= 0 ? mias.filter(k => k >= s).slice(0, TRAMO) : mias.slice(-TRAMO)]; }   // «¡Peligro!»: desde la jugada en la que caerías
  else if (l.tipo === 'trampa') { const m = mias.findIndex(k => /\[%tramo\]/.test(ej.jugadas[k].comentario || '')); grupos = [m >= 0 ? mias.slice(m) : mias.slice(-TRAMO)]; }
  else {
    const caliente = k => /\+/.test(ej.jugadas[k]?.san || '') || /[x+]/.test(ej.jugadas[k + 1]?.san || '');
    for (const k of mias) {
      const g = grupos.at(-1);
      const marca = /\[%tramo\]/.test(ej.jugadas[k].comentario || '');
      const lleno = g && (g.length >= TRAMO + 1 || (g.length >= TRAMO && !caliente(g.at(-1))));
      if (!g || marca || lleno) grupos.push([k]); else g.push(k);
    }
  }
  if (grupos.length > 1 && grupos.at(-1).length === 1) grupos.at(-2).push(...grupos.pop());
  const sans = ej.jugadas.map(j => j.san);
  const r = grupos.map((g, i) => ({ n: i + 1, de: grupos.length, desde: g[0], hasta: g.at(-1) + 1, mias: g.length, clave: `${color}|${sans.slice(0, g.at(-1) + 1).join(' ')}${l.caida ? '|peligro' : ''}` }));   // «¡Peligro!»: su propia tarjeta, aunque un tramo tenga las mismas jugadas
  if (cacheTramos.size > 2000) cacheTramos.clear();
  cacheTramos.set(k0, r);
  return r;
}
const numJ = k => Math.floor(k / 2) + 1;   // índice de jugada → número de jugada
// La primera frase de un comentario (al ver pasar las jugadas: lo justo para seguir el porqué)
const textoTramo = tr => (tr.mias === 1 ? `jugada ${numJ(tr.desde)}` : `jugadas ${numJ(tr.desde)}–${numJ(tr.hasta - 1)}`);
// Las tarjetas de tramo, por su clave (las jugadas desde el principio)
const tarjetasPorClave = () => new Map(tarjetas().filter(t => t.tipo === 'linea' && t.datos?.clave).map(t => [t.datos.clave, t]));
// Los tramos de una línea, cada uno con su tarjeta (si ya la tiene)
function tramosConTarjeta(a, l, m = tarjetasPorClave()) {
  return tramosDe(a, l, leerRO(l.pgn)).map(tr => ({ ...tr, t: m.get(tr.clave) || null }));
}
// Tus jugadas de repertorio, por posición: si al entrenar una línea juegas la de OTRA línea tuya
// (p. ej. 1.e4 de la Española cuando toca el Londres) no es un fallo: la app te avisa y repites.
let idxJugadas = null, idxFirma = '';
function indiceJugadasTuyas() {
  const aps = aperturas(), firma = aps.map(a => a.id + ':' + (a.editado_en || '') + ':' + (a.lineas || []).length).join('|');
  if (idxJugadas && firma === idxFirma) return idxJugadas;
  const m = new Map(), pos = fen => fen.split(' ').slice(0, 4).join(' ');
  for (const a of aps) for (const l of a.lineas || []) {
    const ej = leerRO(l.pgn); if (!ej) continue;
    const blancas = colorLinea(a, l) === 'white';
    ej.jugadas.forEach((j, k) => {
      const antes = k ? ej.jugadas[k - 1].fen : ej.fen0;
      if ((antes.split(' ')[1] === 'w') !== blancas) return;
      const clave = pos(antes) + '|' + j.uci;
      if (!m.has(clave)) m.set(clave, []);
      m.get(clave).push({ a, l });
    });
  }
  idxJugadas = m; idxFirma = firma;
  return m;
}
function otraLineaTuya(fen, uci, { a, l }) {
  const pos = fen.split(' ').slice(0, 4).join(' ');
  const lista = (indiceJugadasTuyas().get(pos + '|' + uci) || []).filter(x => x.l.id !== l.id);
  if (!lista.length) return null;
  const x = lista.find(y => y.a.id !== a.id) || lista[0];
  const nom = (b, m) => m.nombre || tipoLinea(b, m);
  return x.a.id !== a.id
    ? `No es fallo: es de tu ${x.a.nombre}. Aquí toca ${a.nombre}, «${nom(a, l)}».`
    : `No es fallo: es de tu línea «${nom(x.a, x.l)}». Aquí toca «${nom(a, l)}».`;
}
const lineaPorId = id => { for (const a of aperturas()) { const l = (a.lineas || []).find(x => x.id === id); if (l) return { a, l }; } return null; };
// La línea (y el tramo) de una tarjeta. La línea entera, para practicarla desde su pantalla, es una
// tarjeta de paso ({ _entera: true }); las tarjetas antiguas, de antes de los tramos, también la línea entera.
// soloLeer: cuando solo hace falta saber de qué línea y apertura es (sin tablero)
function lineaDeTarjeta(t, soloLeer = false) {
  if (!t || t.tipo !== 'linea') return null;
  const x = lineaPorId(t.ref_id);
  if (!x) return null;
  const ro = leerRO(x.l.pgn);
  if (!ro) return null;
  const tramo = t._entera || !t.datos?.clave ? null : tramosDe(x.a, x.l, ro).find(tr => tr.clave === t.datos.clave);
  if (tramo === undefined) return null;
  // ej: la línea leída. Para consultar (listas, estadísticas) no hace falta: solo se reproduce
  // jugada a jugada, en copia nueva, cuando alguien la pide de verdad (un tablero, el editor)
  let copia = null;
  const r = { ...x, tramo };
  Object.defineProperty(r, 'ej', { enumerable: true, get: () => (soloLeer ? ro : (copia ??= leerPgn(x.l.pgn))) });
  return r;
}
// «1 línea» en Entrenar: la línea que más lo necesita (un tramo fallado, luego regular, luego
// los que tocan hoy, luego una con tramos nuevos), sin repetir la última; entre iguales, al azar
function lineaQueMasUrge(ultima) {
  const m = tarjetasPorClave(), hoy = R.hoyISO(), peso = t => (t.ultimo_resultado === 'mal' ? 4 : t.ultimo_resultado === 'regular' ? 3 : R.esNueva(t) ? 1 : R.tocaHoy(t, hoy) ? 2 : 0);
  let mejor = -1, cand = [];
  for (const a of aperturas()) for (const l of a.lineas || []) {
    if (l.id === ultima) continue;
    const trs = tramosConTarjeta(a, l, m).filter(tr => tr.t && enRepaso(tr.t));
    if (!trs.length) continue;
    const p = Math.max(...trs.map(tr => peso(tr.t)));
    if (p > mejor) { mejor = p; cand = []; }
    if (p === mejor) cand.push({ a, l, trs });
  }
  return cand[Math.floor(Math.random() * cand.length)] || null;
}
// Un tramo nuevo no sale hasta que hayas empezado el anterior de su línea
function tramoBloqueado(t, m) {
  if (t.tipo !== 'linea' || !R.esNueva(t)) return false;
  const ln = lineaDeTarjeta(t, true);
  if (!ln?.tramo || ln.tramo.n === 1) return false;
  const prev = tramosDe(ln.a, ln.l, ln.ej)[ln.tramo.n - 2], tp = prev && (m || tarjetasPorClave()).get(prev.clave);
  return !!tp && R.esNueva(tp);
}
const tarjetasDeApertura = a => { const m = tarjetasPorClave(), out = new Set(); for (const l of a.lineas || []) for (const tr of tramosConTarjeta(a, l, m)) if (tr.t) out.add(tr.t); return [...out]; };
// Cuánto has estudiado una línea: sus tramos, la línea entera y las tarjetas de antes de los tramos
function estudioLinea(a, l) {
  const ids = new Set(['entera:' + l.id]);
  for (const tr of tramosConTarjeta(a, l)) if (tr.t) ids.add(tr.t.id);
  const r = { total: 0, mal: 0 };
  for (const id of ids) { const e = estudioDe(id); r.total += e.total; r.mal += e.mal; }
  return r;
}
// Estado de un tramo, en palabras y en color (para la pantalla de la línea)
function estadoTramo(t) {
  if (!t) return ['nu', 'Nuevo'];
  const h = historialPorTarjeta().get(t.id) || [], e = R.estadoTarjeta(t, h), hoy = R.tocaHoy(t, R.hoyISO());
  if (e === 'nueva') return ['nu', 'Nuevo'];
  if (e === 'consolidada') return ['ok', 'Asimilado'];
  const u = t.ultimo_resultado;
  return [u === 'mal' ? 'ko' : u === 'regular' ? 're' : 'bi', (u === 'mal' ? 'Fallado' : u === 'regular' ? 'Regular' : 'Aprendiendo') + (hoy ? ' · hoy' : '')];
}
// Jugadas difíciles: las que más fallas de tus líneas (cada tarjeta recuerda en
// datos.dificiles cuántas veces fallaste cada jugada tuya)
function jugadasDificiles(a) {
  const lista = [];
  for (const t of (a ? tarjetasDeApertura(a) : tarjetas().filter(x => x.tipo === 'linea'))) {
    const ln = lineaDeTarjeta(t);
    if (!ln) continue;
    for (const [k, veces] of Object.entries(t.datos?.dificiles || {})) if (veces > 0 && +k < ln.ej.jugadas.length) lista.push({ dificil: true, t, idx: +k, veces, ...ln });
  }
  return lista.sort((x, y) => y.veces - x.veces);
}
// Apunta en la tarjeta las jugadas falladas y descuenta las que ya salen bien
function anotarDificiles(t, falladas, limpias) {
  const d = { ...(t.datos || {}) }, f = { ...(d.dificiles || {}) };
  for (const k of falladas) f[k] = (f[k] || 0) + 1;
  for (const k of limpias) if (f[k]) { f[k]--; if (!f[k]) delete f[k]; }
  d.dificiles = f;
  t.datos = d;
}
const RES_TXT = { bien: 'Te sale bien', regular: 'Regular', mal: 'Fallada' };
const filaAvisos = l => l.map(x => `<li class="${x.tipo}">${ico(ESTADO_PASO[x.tipo][0], 'peq')}<span>${esc(x.texto)}</span></li>`).join('');

// «Contra la Siciliana · 2.Cf3 y Ab5» → «Siciliana» (para el resumen de las ramas)
// Nombre de una rama en su chip: lo que la distingue de sus hermanas. «Contra la Francesa · 2.Cf3 y Avance» → «Francesa»;
// si lo de antes del «·» repite la apertura madre («Pirc · Ataque Austriaco (4.f4)» en la Pirc), lo de después:
// «Ataque Austriaco (4.f4)»; el paréntesis se queda si es corto (la jugada), se va si es una lista.
const nombreCorto = (a, padre) => {
  const partes = String(a.nombre || '').split(' · ').map(x => x.trim()).filter(Boolean);
  const raizPadre = norm(String(padre?.nombre || '').replace(/\(.*?\)/g, '')).trim();
  const repite = partes.length > 1 && raizPadre && (norm(partes[0]) === raizPadre || raizPadre.startsWith(norm(partes[0])));
  let t = (repite ? partes.slice(1).join(' · ') : partes[0] || '').replace(/^contra\s+(la|el|los|las)?\s*/i, '');
  t = t.replace(/\s*\(([^)]*)\)/g, (m, dentro) => dentro.length <= 8 ? ` (${dentro})` : '').trim();
  return t || a.nombre;
};
// Una apertura está revisada cuando todos los tramos de todas sus líneas tienen el tick
function aperturaRevisada(a, m = tarjetasPorClave()) {
  const ls = (a.lineas || []).filter(l => leerRO(l.pgn)?.jugadas.length);
  return !!ls.length && ls.every(l => { const trs = tramosConTarjeta(a, l, m); return trs.length && trs.every(tr => tr.t?.datos?.revisada_en); });
}
// Los mates de una apertura: las fichas del subbloque «Mates de mis aperturas» enlazadas a ella
// (Editar › Fichas relacionadas) o que la nombran en su título («Mates de la Española»). Las ramas, los de su apertura.
const esFichaMates = c => { const t = c?.bloque_id && D.obtener('bloques', c.bloque_id); return !!t && norm(t.nombre).includes('mates de mis aperturas'); };
function matesDeApertura(a) {
  const raiz = a.padre_id ? D.obtener('repertorio', a.padre_id) || a : a;
  const palabras = norm(raiz.nombre.split('·')[0]).split(/[^a-zñ0-9]+/).filter(w => w.length >= 4 && !['sistema', 'defensa', 'apertura', 'variante', 'ataque'].includes(w));
  return conceptos().filter(c => !c.borrado_en && esFichaMates(c) && ([raiz.id, a.id].some(id => (D.obtener('repertorio', id)?.conceptos || []).includes(c.id)) || palabras.some(w => norm(c.titulo).includes(w))));
}
const fichaRevisada = c => { const ejs = ejemplosDe(c.id).filter(e => !e.borrado_en); return !!ejs.length && ejs.every(e => e.revisada_en); };
// (6.36.0) Una apertura sin ramas (el Londres, el Colle…) enseña en su tarjeta sus líneas, juntas por la primera respuesta
// del rival, y sus celadas aparte. Es solo una forma de verlas: en los datos no cambia nada. Si son pocas o todas empiezan igual, no hace falta.
function gruposDeLineas(a) {
  const m = new Map(), k = a.color === 'white' ? 1 : 0; let n = 0;
  const cel = (a.lineas || []).filter(l => l.tipo === 'trampa');
  for (const l of a.lineas || []) { if (l.tipo === 'trampa') continue; const j = leerRO(l.pgn)?.jugadas[k]; if (!j) continue; if (!m.has(j.san)) m.set(j.san, []); m.get(j.san).push(l); n++; }
  return n < 4 || m.size < 2 ? [] : [...[...m].map(([san, ls]) => ({ san: `${k ? '1…' : '1.'}${verSan(san)}`, ls })).sort((x, y) => y.ls.length - x.ls.length), ...(cel.length ? [{ san: 'Celadas', ls: cel, cel: true }] : [])];
}
function vRepertorio(v) {
  const todas = aperturas();
  const cob = RP.cobertura(todas, leerRO, verSan);
  const bloque = color => {
    const delColor = todas.filter(a => a.color === color);
    const lista = RP.deArriba(delColor);
    // Cada apertura, compacta: nombre, papel y jugadas en una línea; debajo, su progreso y lo
    // siguiente. Sus ramas (lo que juegas si el rival no entra) van en un marco dentro de ella,
    // cada una con un toque a su apertura.
    const tarjetaAp = a => {
      const r = RP.analizar(a, leerRO, verSan);
      const hs = RP.hijasDe(delColor, a.id).sort((x, y) => (x.orden ?? 0) - (y.orden ?? 0)), gs = hs.length ? [] : gruposDeLineas(a);
      return `<div class="ap-tarjeta bando-${color}">
        <a class="fila-ap" href="#/apertura/${a.id}">
          <span class="pieza-ap" aria-hidden="true">${color === 'white' ? '♔' : '♚'}</span>
          <span class="ap-cuerpo">
            <span class="ap-l1"><b class="nombre-ap">${esc(a.nombre)}</b>${aperturaRevisada(a) ? tickSolo() : ''}<span class="rol ${a.rol}">${a.rol === 'principal' ? 'Principal' : 'Secundaria'}</span>
              <small class="ap-jug">${r.tronco && r.tronco.jugadas.length ? esc(RP.jugadasTexto(r.tronco, verSan)) : 'Sin jugadas todavía'}</small></span>
            <span class="ap-l2"><span class="progreso-barra"><span style="width:${r.pct}%"></span></span><small class="sig">${r.siguiente ? `Siguiente: ${esc(r.siguiente.titulo)}` : '✓ Completa'} · ${r.pct}%</small></span>
          </span>
          ${ico('flecha', 'peq')}</a>
        ${(ms => hs.length || ms.length || gs.length ? `<div class="ap-ramas">${ms.map(c => `<a class="ap-rama ap-mates" href="#/repaso?ficha=${c.id}&volver=${encodeURIComponent('#/repertorio')}" title="Practicar ${esc(c.titulo)}">♛ Mates${fichaRevisada(c) ? ' ✓' : ''}</a>`).join('')}${hs.length ? `<span class="ap-ramas-t">${hs.length} ${hs.length === 1 ? 'rama' : 'ramas'}</span>${hs.map(h => `<a class="ap-rama" href="#/apertura/${h.id}" title="${esc(h.nombre)}">${esc(nombreCorto(h, a))}</a>`).join('')}` : ''}${gs.length ? `<span class="ap-ramas-t">${gs.reduce((n, g) => n + (g.cel ? 0 : g.ls.length), 0)} líneas</span>${gs.map((g, i) => `<button type="button" class="ap-rama" data-grupo="${a.id}:${i}" aria-expanded="false">${esc(g.san)} <small>${g.ls.length}</small></button>`).join('')}` : ''}</div>${gs.map((g, i) => `<div class="ap-grupo" data-de="${a.id}:${i}" hidden>${g.ls.map(l => `<a href="#/linea/${a.id}?l=${l.id}">${esc(l.nombre || tipoLinea(a, l))}</a>`).join('')}</div>`).join('')}` : '')(matesDeApertura(a))}
      </div>`;
    };
    return `
      <h3 class="sec">${color === 'white' ? '♔' : '♚'} ${COLOR_TXT[color]} <small>${lista.length} de ${RP.MAX_POR_COLOR}</small></h3>
      ${lista.length ? `<div class="aperturas">${lista.map(tarjetaAp).join('')}</div>` : ''}
      <ul class="cobertura">${filaAvisos(cob[color])}</ul>
      <a class="btn anadir-ej" href="#/editar-apertura/nueva?color=${color}">${ico('mas')} ${color === 'white' ? 'Añadir apertura con blancas' : 'Añadir defensa con negras'}</a>`;
  };
  v.innerHTML = `
    <div class="cab-vista"><h1>Repertorio</h1>${todas.length ? `<span class="hueco"></span><a href="#/imprimir-repertorio" class="btn-ico" aria-label="Imprimir">${ico('imprimir')}</a>` : ''}</div>
    ${SR.tarjeta()}
    ${todas.length ? '' : `
      <div class="tarjeta dia vacia">
        <span class="etq">Tu repertorio, a tu manera</span>
        <h2>Empieza por tu apertura principal</h2>
        <p>Elige tú las aperturas: hasta ${RP.MAX_POR_COLOR} por color, ${RP.MAX_ROL.principal} principales y ${RP.MAX_ROL.secundaria} secundarias. Lo que juegas cuando el rival no entra en tu apertura (por ejemplo, contra la Siciliana si juegas la Española) es una rama de ella y no cuenta. La app no te propone ninguna; te guía paso a paso para que cada una quede completa: jugadas, línea principal, respuestas del rival, planes, celadas…</p>
      </div>`}
    ${todas.length ? `<a class="btn anadir-ej" href="#/importar-repertorio">${ico('descargar')} Importar líneas y celadas</a>` : ''}
    ${bloque('white')}
    ${bloque('black')}
    ${todas.some(a => (a.lineas || []).length) ? `<h3 class="sec">Exportar a Lichess</h3>
      <p class="nota">Todo tu repertorio en un PGN: cada apertura será un capítulo de tu estudio de Lichess, con sus variantes.</p>
      <div class="fila-btn"><button class="btn" id="exp-copiar">${ico('copiar', 'peq')} Copiar PGN</button><button class="btn" id="exp-bajar">${ico('descargar', 'peq')} Descargar PGN</button></div>` : ''}`;
  v.addEventListener('click', e => {
    const b = e.target.closest('[data-grupo]'); if (!b) return; const caja = b.closest('.ap-tarjeta'), abre = b.getAttribute('aria-expanded') !== 'true';
    caja.querySelectorAll('[data-grupo]').forEach(x => x.setAttribute('aria-expanded', x === b && abre)); caja.querySelectorAll('.ap-grupo').forEach(x => { x.hidden = !(abre && x.dataset.de === b.dataset.grupo); });
  });
  v.querySelector('#exp-copiar')?.addEventListener('click', () => exportarPgn(pgnDeVarias(todas), 'repertorio', 'copiar'));
  v.querySelector('#exp-bajar')?.addEventListener('click', () => exportarPgn(pgnDeVarias(todas), 'repertorio', 'bajar'));
}

function vApertura(v, id) {
  const a = D.obtener('repertorio', id);
  if (!a) return ir('#/repertorio');
  const r = RP.analizar(a, leerPgn, verSan);
  const color = a.color;
  const sig = r.siguiente;
  const padre = padreDe(a);
  const hijas = padre ? [] : RP.hijasDe(aperturas(), a.id);
  const fichas = (a.conceptos || []).map(cid => D.obtener('conceptos', cid)).filter(Boolean);
  const mates = matesDeApertura(a), fichasNoMates = fichas.filter(c => !mates.some(x => x.id === c.id) && !esFichaMates(c));
  const mClave = tarjetasPorClave();
  const estadoLinea = l => {   // el peor de sus tramos (y cuántos llevas)
    if (!lineaEntrenable(a, l.ej, l)) return `<span class="res-punto corta" title="Aún corta para entrenar"></span>`;
    const trs = tramosConTarjeta(a, l, mClave), hechos = trs.filter(x => x.t?.ultimo_resultado);
    const peor = hechos.map(x => x.t.ultimo_resultado).sort((x, y) => (RANGO_RES[y] || 0) - (RANGO_RES[x] || 0))[0];
    return `<span class="res-punto ${peor || ''}" title="${peor ? RES_TXT[peor] : 'Sin entrenar'} · ${hechos.length} de ${trs.length} ${trs.length === 1 ? 'tramo' : 'tramos'}"></span>`;
  };
  const filaLinea = l => {
    const sep = r.principal && l.tipo !== 'principal' && l.ej ? RP.separacion(l.ej, r.principal.ej) : -1;
    const n = l.ej ? l.ej.jugadas.length : 0;
    const faltan = RP.MIN_PROPIAS - RP.jugadasPropias(l.ej, colorLinea(a, l));
    return `<a class="fila-c" href="#/linea/${a.id}?l=${l.id}">${estadoLinea(l)}
      <span class="fila-txt"><b>${esc(l.nombre || tipoLinea(a, l))}</b>
      <small>${sep >= 0 ? `Se separa en ${esc(RP.etiquetaPly(l.ej, sep, verSan))} · ` : ''}hasta la jugada ${Math.ceil(n / 2) || 0}${faltan > 0 ? ` · para entrenarla, ${faltan} ${faltan === 1 ? 'jugada tuya más' : 'jugadas tuyas más'}` : ''}${l.nota ? ' · ' + esc(l.nota.slice(0, 60)) : ''}</small></span>
      ${insigniaRevisada((a.lineas || []).find(x => x.id === l.id) || l)}${ico('flecha', 'peq')}</a>`;
  };
  const entrenables = (a.lineas || []).filter(l => lineaEntrenable(a, leerRO(l.pgn), l));
  const tramosAp = tarjetasDeApertura(a), hoyToca = R.pendientes(tramosAp.filter(t => !R.esNueva(t) && enRepaso(t))).length;
  const dificiles = jugadasDificiles(a).length;
  const seccion = (titulo, contenido, clave) => contenido ? `<h3 class="sec">${titulo} <a class="btn-ico peq" href="#/editar-apertura/${a.id}?campo=${clave}" aria-label="Editar">${ico('editar')}</a></h3><div class="md">${md(contenido)}</div>` : '';
  v.innerHTML = `
    <div class="cab-vista">
      <a href="${padre ? '#/apertura/' + padre.id : '#/repertorio'}" class="btn-ico" aria-label="Volver">${ico('atras')}</a>
      <span class="hueco"></span>
      <a href="#/imprimir-repertorio?ap=${a.id}" class="btn-ico" aria-label="Imprimir">${ico('imprimir')}</a>
      <a href="#/editar-apertura/${a.id}" class="btn peq">${ico('editar', 'peq')} Editar</a>
    </div>
    <article class="ficha ap-cab">
      <div class="etqs"><span class="etq-bloque">${COLOR_TXT[color]}${a.eco ? ' · ' + esc(a.eco) : ''}</span>
        <span class="rol ${a.rol}">${a.rol === 'principal' ? 'Principal' : 'Secundaria'}</span>
        ${a.revisada ? `<span class="estado hecho">${ico('check', 'peq')} Revisada con el maestro</span>` : ''}</div>
      ${padre ? `<a class="cuelga" href="#/apertura/${padre.id}">${ico('atras', 'peq')} Rama de ${esc(padre.nombre)}</a>` : ''}
      <h1 class="ficha-tit">${esc(a.nombre)}</h1>
      ${r.tronco && r.tronco.jugadas.length ? `<p class="tronco">${esc(RP.jugadasTexto(r.tronco, verSan))}
        <a href="${esc(RP.urlExplorador(fenFinal(r.tronco), color))}" target="_blank" rel="noopener" class="chip">${ico('externo', 'peq')} Explorador</a></p>` : ''}
      <div class="progreso-barra grande"><span style="width:${r.pct}%"></span></div>
      <p class="nota">Preparada al <b>${r.pct}%</b></p>
      ${aperturaRevisada(a) ? `<div class="ticks-grupo">${tickSolo('Apertura revisada', { grande: true })}</div>` : ''}
      ${fichasNoMates.length ? `<p class="ap-conceptos"><small>Conceptos</small>${fichasNoMates.map(c => `<a class="chip" href="#/concepto/${c.id}">${esc(c.titulo)}</a>`).join('')}</p>` : ''}
    </article>
    ${entrenables.length ? `<a class="tarjeta practicar" href="#/repaso?ap=${a.id}">${ico('entrenar')}<span><b>Entrenar esta apertura</b>
        <small>${entrenables.length} ${entrenables.length === 1 ? 'línea' : 'líneas'} · ${tramosAp.length} ${tramosAp.length === 1 ? 'tramo' : 'tramos'}${hoyToca ? ` · ${hoyToca} ${hoyToca === 1 ? 'toca' : 'tocan'} hoy` : ''} · primero lo que peor llevas</small></span>${ico('flecha', 'peq')}</a>
      <a class="tarjeta practicar" href="#/jugar?de=apertura&ap=${a.id}">${ico('motor')}<span><b>Jugar mis líneas contra Stockfish</b>
        <small>Desde la jugada 1, como en una partida y sin chuleta · no cuenta para tu Elo</small></span>${ico('flecha', 'peq')}</a>` : ''}
    ${dificiles ? `<a class="tarjeta practicar" href="#/repaso?dificiles=1&ap=${a.id}">${ico('rayo')}<span><b>Mis jugadas difíciles</b>
        <small>${dificiles} ${dificiles === 1 ? 'jugada que sueles fallar' : 'jugadas que sueles fallar'} en esta apertura</small></span>${ico('flecha', 'peq')}</a>` : ''}
    ${mates.map(c => `<div class="tarjeta practicar mates-ap"><a class="mates-ir" href="#/repaso?ficha=${c.id}&volver=${encodeURIComponent('#/apertura/' + a.id)}"><span class="mates-ico" aria-hidden="true">♛</span><span><b>${esc(c.titulo)}</b>
        <small>Practícalos</small></span></a>${fichaRevisada(c) ? tickSolo('Revisados', { grande: true }) : ''}<a class="enlace-acc" href="#/concepto/${c.id}">Ver ›</a></div>`).join('')}
    ${padre ? '' : `<h3 class="sec">Ramas de la apertura <small>${hijas.length || ''}</small></h3>
    ${hijas.length ? `<div class="lista">${hijas.map(h => `<a class="fila-c" href="#/apertura/${h.id}"><span class="fila-txt"><b>${esc(h.nombre)}</b>
      <small>${esc(h.rol === 'principal' ? 'Principal' : 'Secundaria')} · ${esc(RP.jugadasTexto(leerRO(h.tronco) || { jugadas: [] }, verSan) || 'sin jugadas todavía')} · ${(h.lineas || []).length} ${(h.lineas || []).length === 1 ? 'línea' : 'líneas'}</small></span>${ico('flecha', 'peq')}</a>`).join('')}</div>`
      : '<p class="nada peq">Lo que juegas cuando el rival no entra en esta apertura (por ejemplo, contra la Siciliana): cada rama tiene sus propias líneas y planes, y no cuenta en tu tope de aperturas.</p>'}
    <a class="btn anadir-ej" href="#/editar-apertura/nueva?color=${color}&padre=${a.id}">${ico('mas')} Añadir rama</a>`}
    <h3 class="sec">Línea principal</h3>
    ${r.principal ? `<div class="lista">${filaLinea(r.principal)}</div>`
      : `<a class="btn anadir-ej" href="#/editar-linea/${a.id}?l=nueva&tipo=principal">${ico('mas')} Crear la línea principal</a>`}
    <h3 class="sec">Respuestas del rival <small>${r.secundarias.length || ''}</small></h3>
    ${r.secundarias.length ? `<div class="lista">${r.secundarias.map(filaLinea).join('')}</div>` : '<p class="nada peq">Las alternativas del rival a tu línea principal.</p>'}
    <a class="btn anadir-ej" href="#/editar-linea/${a.id}?l=nueva&tipo=secundaria">${ico('mas')} Añadir respuesta del rival</a>
    ${[[false, 'Mis celadas', 'Las que pones tú: el rival se equivoca y lo castigas.', 'trampa', 'Añadir una celada mía'], [true, '¡Peligro! Celada a la vista', 'Las que te ponen a ti: aquí se trata de no caer.', 'peligro', 'Añadir una para no caer']].map(([pel, tit, txt, tipo, mas]) => {
      const ls = r.trampas.filter(l => CE.esPeligro(a, l) === pel);
      return `<h3 class="sec${pel ? ' sec-peligro' : ''}">${tit} <small>${ls.length || ''}</small></h3>
    ${ls.length ? `<div class="lista">${ls.map(filaLinea).join('')}</div>` : `<p class="nada peq">${txt}</p>`}
    <a class="btn anadir-ej" href="#/editar-linea/${a.id}?l=nueva&tipo=${tipo}">${ico('mas')} ${mas}</a>`; }).join('')}
    <a class="btn anadir-ej" href="#/importar-lineas/${a.id}">${ico('descargar')} Importar líneas (PGN o estudio de Lichess)</a>
    ${r.avisosLineas.length ? `<ul class="cobertura">${r.avisosLineas.map(x => `<li class="medio">${ico('reloj', 'peq')}<span>${esc(x.texto)}</span></li>`).join('')}</ul>` : ''}
    ${sig ? `<div class="pista siguiente"><b>Siguiente paso · ${esc(sig.titulo)}</b><p>${esc(sig.ayuda)}</p>
      ${sig.clave === 'revisada' ? `<div class="fila-btn"><button class="btn primario peq" id="revisada">${ico('check', 'peq')} Ya la he revisado</button>
        <a class="btn peq" href="#/pregunta/nueva?texto=${encodeURIComponent(`Repertorio · ${a.nombre}: `)}">Apuntar una pregunta</a></div>`
        : `<a class="btn primario peq" href="${pasoUrl(a, sig)}">Hacerlo ahora ${ico('flecha', 'peq')}</a>`}</div>`
      : `<div class="pista siguiente"><b>¡Apertura completa!</b><p>Ahora toca jugarla y repasarla. Cuando tu maestro te corrija algo, edítalo: la guía te avisará si falta algo.</p></div>`}
    <details class="guia-ap"${r.pct < 100 ? ' open' : ''}><summary>La guía: ${r.pasos.filter(p => p.estado === 'hecho').length} de ${r.pasos.length} pasos</summary>
      <div class="lista">${r.pasos.map((p, i) => `<a class="fila-c paso ${p.estado}" href="${p.clave === 'revisada' ? '#/editar-apertura/' + a.id + '?campo=revisada' : pasoUrl(a, p)}">
        <span class="paso-n">${p.estado === 'hecho' ? ico('check', 'peq') : i + 1}</span>
        <span class="fila-txt"><b>${esc(p.titulo)}</b><small>${esc(p.detalle)}</small></span>${ico('flecha', 'peq')}</a>`).join('')}</div>
    </details>
    ${seccion('Objetivos', a.ideas, 'ideas')}
    ${arbolHtml(a)}
    ${seccion('Estructura de peones', a.estructura, 'estructura')}
    ${seccion('Planes del medio juego', a.planes, 'planes')}
    ${seccion('Rupturas', a.rupturas, 'rupturas')}
    ${seccion('Tácticas típicas', a.tacticas, 'tacticas')}
    ${(a.partidas_modelo || []).length ? `<h3 class="sec">Partidas modelo</h3><div class="enlaces">${a.partidas_modelo.map(p => p.url
      ? `<a class="enlace" href="${esc(p.url)}" target="_blank" rel="noopener"><b>${esc(p.titulo || 'Partida')}</b><small>${ico('externo', 'peq')} Abrir</small></a>`
      : `<span class="enlace"><b>${esc(p.titulo || 'Partida')}</b></span>`).join('')}</div>` : ''}
    ${(a.lineas || []).length ? `<h3 class="sec">Exportar a Lichess</h3>
      <p class="nota">Todas sus líneas juntas en un PGN con variantes. En Lichess: tu estudio → Añadir capítulo → PGN, y pega o sube el archivo.</p>
      <div class="fila-btn"><button class="btn" id="exp-copiar">${ico('copiar', 'peq')} Copiar PGN</button><button class="btn" id="exp-bajar">${ico('descargar', 'peq')} Descargar PGN</button></div>` : ''}`;
  v.querySelector('#exp-copiar')?.addEventListener('click', () => exportarPgn(pgnDeApertura(a), a.nombre, 'copiar'));
  v.querySelector('#exp-bajar')?.addEventListener('click', () => exportarPgn(pgnDeApertura(a), a.nombre, 'bajar'));
  const antes = tarjetasDeApertura(a).length;
  prepararTarjetas().then(() => { if (v.isConnected && tarjetasDeApertura(a).length !== antes) pintar(true); });
  v.querySelector('#revisada')?.addEventListener('click', async () => {
    a.revisada = true;
    await D.guardar('repertorio', a);
    aviso('Apertura revisada con tu maestro');
    pintar(true);
  });
}

// ---------------------------------------------------------------------
//  REPERTORIO 5.0: árbol, importar y exportar (PGN con variantes ⇄ Lichess)
// ---------------------------------------------------------------------
const ORDEN_TIPO = ['principal', 'secundaria', 'trampa'];
const lineasOrdenadas = a => [...(a.lineas || [])].sort((x, y) => ORDEN_TIPO.indexOf(x.tipo) - ORDEN_TIPO.indexOf(y.tipo))
  .map(l => ({ l, ej: leerPgn(l.pgn) })).filter(x => x.ej);

// El árbol de la apertura: las líneas juntas hasta donde coinciden, y sus ramas
function arbolHtml(a) {
  const lineas = lineasOrdenadas(a);
  if (lineas.length < 2) return '';
  const num = (ply, forzar) => (ply % 2 === 1 ? `${(ply + 1) / 2}.` : forzar ? `${ply / 2}…` : '');
  const tramo = (n, forzar) => {   // jugadas seguidas sin ramas, hasta una bifurcación o un final
    let txt = '', x = n, primera = true;
    for (;;) {
      txt += `${num(x.ply, primera && forzar)}${esc(verSan(x.san))} `;
      primera = false;
      if (x.hijos.length !== 1 || x.lineas.length) break;
      x = x.hijos[0];
    }
    const finales = x.lineas.map(l => `<a class="arb-fin ${l.tipo}" href="#/linea/${a.id}?l=${l.id}">${esc(l.nombre || tipoLinea(a, l))}</a>`).join(' ');
    return `<span class="arb-tramo">${txt.trim()}</span>${finales ? ' ' + finales : ''}${x.hijos.length > 1 || (x.hijos.length && x.lineas.length) ? ramas(x) : ''}`;
  };
  const ramas = n => `<ul class="arbol">${n.hijos.map(h => `<li>${tramo(h, true)}</li>`).join('')}</ul>`;
  const raiz = RP.arbol(lineas);
  return `<details class="arbol-caja" open><summary>${ico('repertorio', 'peq')} El árbol de tu apertura <small>${lineas.length} líneas</small></summary>
      <div class="arbol-raiz">${raiz.hijos.length === 1 ? tramo(raiz.hijos[0], false) : ramas(raiz)}</div></details>`;
}

// PGN con variantes de una apertura (para Lichess: Estudio → Añadir capítulo → PGN)
function pgnDeApertura(a) {
  const lineas = lineasOrdenadas(a).flatMap(({ l, ej }) => { const x = { ej, nombre: l.nombre || tipoLinea(a, l), nota: l.nota }, c = l.caida && leerPgn(l.caida); return c ? [x, { ej: c, nombre: `${x.nombre}: así caes` }] : [x]; });
  if (!lineas.length) return null;
  return lineasAPgn(lineas, {
    Event: a.nombre, Site: 'Memorias de Peón', White: a.color === 'white' ? 'Mi repertorio' : '?', Black: a.color === 'black' ? 'Mi repertorio' : '?',
    Result: '*', ECO: a.eco || '', Annotator: 'Memorias de Peón',
  });
}
const nombreArchivo = t => `MdP-${norm(t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'repertorio'}.pgn`;
async function copiarTexto(texto) {
  try { await navigator.clipboard.writeText(texto); return true; } catch (e) { return false; }
}
const pgnDeVarias = lista => lista.map(pgnDeApertura).filter(Boolean).join('\n\n');
// Exportar: descargar el archivo .pgn o copiarlo para pegarlo en Lichess
async function exportarPgn(texto, nombre, como) {
  if (!texto) return alert('Aún no hay líneas que exportar.');
  if (como === 'copiar') return aviso(await copiarTexto(texto) ? 'PGN copiado. En Lichess: tu estudio → Añadir capítulo → PGN → pégalo.' : 'No se ha podido copiar: usa «Descargar PGN».');
  descargar(nombreArchivo(nombre), texto, 'application/x-chess-pgn');
}

// Importar líneas a una apertura: un PGN (con variantes) o un estudio de Lichess
// Nombre de un capítulo de un estudio de Lichess (o de una partida de un PGN con varias)
function nombreCapitulo(cab, i) {
  if (cab.ChapterName) return cab.ChapterName;
  const ev = cab.Event || '';
  if (cab.StudyName && ev.startsWith(cab.StudyName + ': ')) return ev.slice(cab.StudyName.length + 2);
  if (cab.White && cab.Black && !/^\?*$/.test(cab.White)) return `${cab.White} – ${cab.Black}`;
  return ev && !/^\?*$/.test(ev) ? ev : `Capítulo ${i + 1}`;
}
// Un capítulo que es una partida jugada (con jugadores y resultado), no una línea de repertorio
const esPartidaJugada = cab => !!cab.White && !!cab.Black && !/^\?*$/.test(cab.White) && !/^\?*$/.test(cab.Black) && /^(1-0|0-1|1\/2-1\/2)$/.test(cab.Result || '');

// El nombre que le pusiste tú al capítulo (no «Capítulo 1» ni el de la partida)
const tituloPropio = cab => { const t = (cab.ChapterName || '').trim(); return t && !/^(cap[ií]tulo|chapter)\s*\d+$/i.test(t) ? t : ''; };
function celadasHechas(ramas, a) {
  const out = [];
  for (const cap of new Set(ramas.filter(r => r.celada).map(r => r.cap))) {
    const rs = ramas.filter(r => r.cap === cap), peligro = rs[0].celada === 'peligro', caida = rs[1]; if (peligro && !caida) continue;
    out.push({ ej: rs[0], caida, tender: !peligro, hecha: true, juega: a.color, nombre: rs[0].titulo || rs[0].capNombre, nota: rs[0].nota || null, cap });
  }
  return out;
}
function vImportarLineas(v, apId) {
  const a = D.obtener('repertorio', apId);
  if (!a) return ir('#/repertorio');
  editando = true;
  let ramas = [];
  v.innerHTML = `
    <div class="cab-vista"><a href="#/apertura/${a.id}" class="btn-ico">${ico('atras')}</a><div class="ej-tit"><h1>Importar líneas</h1><small>${esc(a.nombre)}</small></div></div>
    <form id="f-imp" class="form">
      <label>PGN o enlace de un estudio de Lichess
        <small class="ayuda-paso">Cada variante del PGN se convierte en una línea de tu apertura. En Lichess, abre tu estudio y copia su enlace (o el del capítulo), o su PGN desde «Compartir y exportar». Notación inglesa o española.</small>
        <textarea name="t" rows="7" placeholder="1. e4 c6 2. d4 d5 3. e5 (3. exd5 cxd5 4. Bd3) (3. Nc3 dxe4 4. Nxe4) 3... Bf5 *"></textarea></label>
      <button class="btn primario" type="submit">Ver las líneas</button>
    </form>
    <div id="imp-res"></div>`;
  const caja = v.querySelector('#imp-res');
  const existentes = (a.lineas || []).map(l => (leerRO(l.pgn)?.jugadas || []).map(j => j.san).join(' '));
  const yaEsta = s => existentes.some(e => e === s || e.startsWith(s + ' '));
  v.querySelector('#f-imp').addEventListener('submit', async e => {
    e.preventDefault();
    await APL.cargar();   // (6.23.0) para nombrar cada línea con el nombre de Lichess
    let texto = e.target.t.value.trim();
    if (!texto) return;
    try {
      if (soloEnlaceLichess(texto)) texto = await pgnDeLichess(texto);
    } catch (err) { return alert(err.message); }
    // Cada línea recuerda de qué capítulo del estudio viene (y si ese capítulo es una partida jugada)
    ramas = PA.separarPgn(texto).flatMap((p, ci) => pgnARamas((p.cab.FEN ? `[FEN "${p.cab.FEN}"]\n` : '') + p.cuerpo)
      .map(r => ({ ...r, cap: ci, capNombre: nombreCapitulo(p.cab, ci), titulo: tituloPropio(p.cab), celada: p.cab.Celada || '', nota: p.cab.Nota || null, partida: esPartidaJugada(p.cab) })));
    if (!ramas.length) ramas = pgnARamas(texto);
    ramas = ramas.filter(r => r.fen0 === FEN_INICIAL);
    // (6.34.0) Las celadas preparadas para MdP vienen ya con su grupo: [Celada "mia"] o [Celada "peligro"] (la línea buena y, como variante, la caída)
    const hechas = celadasHechas(ramas, a); ramas = ramas.filter(r => !r.celada);
    if (!ramas.length && !hechas.length) return alert('No he encontrado líneas desde la posición inicial en lo que has pegado.');
    // Un estudio repite a menudo el mismo comienzo en varios capítulos: fuera las líneas
    // repetidas y las que ya están dentro de otra más larga (el árbol las enseña igual)
    // Trampas del autor (jugadas marcadas con ? o ??, o comentarios que hablan de trampas)
    const trampasYa = (a.lineas || []).filter(l => l.tipo === 'trampa').map(l => (leerRO(l.pgn)?.jugadas || []).map(j => j.san).join(' '));
    const trampas = [...hechas.map(h => ({ ...h, ya: trampasYa.includes(h.ej.jugadas.map(j => j.san).join(' ')) })), ...RP.buscarTrampas(ramas, a.color, trampasYa, verSan)];
    const sanes = ramas.map(r => r.jugadas.map(j => j.san).join(' '));
    const vistas = new Set(), total = ramas.length;
    ramas = ramas.filter((r, i) => {
      if (vistas.has(sanes[i])) return false;
      vistas.add(sanes[i]);
      return !sanes.some((o, k) => k !== i && o.startsWith(sanes[i] + ' '));
    });
    const omitidas = total - ramas.length;
    const principal = (a.lineas || []).find(l => l.tipo === 'principal');
    // Sin principal todavía: se propone la primera que empieza como la mayoría (y la puedes cambiar)
    const cuenta = {};
    ramas.forEach(r => { const k = r.jugadas[0]?.san; cuenta[k] = (cuenta[k] || 0) + 1; });
    const mayoria = Object.keys(cuenta).sort((x, y) => cuenta[y] - cuenta[x])[0];
    let elegida = principal || !ramas.length ? -1 : Math.max(0, ramas.findIndex(r => r.jugadas[0]?.san === mayoria && !r.partida));
    // Capítulos en el orden del estudio (solo se enseñan si hay más de uno)
    const caps = [];
    ramas.forEach((r, i) => {
      let c = caps.find(x => x.cap === r.cap);
      if (!c) caps.push(c = { cap: r.cap, nombre: r.capNombre, partida: r.partida, idx: [] });
      c.idx.push(i);
    });
    const porCapitulos = caps.length > 1;
    const marcadasTr = new Set(trampas.map((t, i) => ((t.tender || t.hecha) && !t.ya && !t.partida ? i : -1)).filter(i => i >= 0));
    const verNombre = n => n;   // el nombre ya viene con la notación elegida
    const pintarLista = () => {
      const base = principal ? leerPgn(principal.pgn) : ramas[elegida];
      const marcadas = new Set([...caja.querySelectorAll('.imp-fila input:checked')].map(x => +x.value));
      const primeraVez = !caja.querySelector('.imp-lista');
      caja.innerHTML = `
      ${ramas.length ? `<h3 class="sec">${ramas.length} ${ramas.length === 1 ? 'línea encontrada' : 'líneas encontradas'}</h3>` : ''}
      ${omitidas ? `<p class="nota">He quitado ${omitidas} ${omitidas === 1 ? 'línea repetida o que ya va dentro de otra más larga' : 'líneas repetidas o que ya van dentro de otras más largas'}.</p>` : ''}
      ${principal || !ramas.length ? '' : '<p class="nota">Elige con ★ cuál es tu <b>línea principal</b>; las demás serán respuestas del rival.</p>'}
      ${porCapitulos ? '<p class="nota">Las líneas van agrupadas por capítulos del estudio. Toca la casilla de un capítulo para quitarlo o ponerlo entero; los que son partidas jugadas vienen desmarcados.</p>' : ''}
      <div class="lista imp-lista">${(porCapitulos ? caps : [{ idx: ramas.map((_, i) => i) }]).map(c => (porCapitulos ? `
        <label class="imp-cap"><input type="checkbox" class="imp-cap-chk" data-cap="${c.cap}" aria-label="Todo el capítulo">
          <b>${esc(c.nombre)}</b><small>${c.idx.length} ${c.idx.length === 1 ? 'línea' : 'líneas'}${c.partida ? ' · parece una partida jugada' : ''}</small></label>` : '') + c.idx.map(i => {
        const r = ramas[i];
        const ya = yaEsta(r.jugadas.map(j => j.san).join(' '));
        const larga = r.jugadas.length > RP.limitePlies(a);
        const sep = i === elegida ? -1 : RP.separacion(r, base);
        const marcada = primeraVez ? !ya && r.jugadas[0]?.san === mayoria && !r.partida : marcadas.has(i) || i === elegida;
        return `<div class="fila-c imp-fila${ya ? ' ya' : ''}${i === elegida ? ' princ' : ''}" data-cap="${r.cap ?? ''}">
          <input type="checkbox" value="${i}" ${ya ? 'disabled' : i === elegida ? 'checked disabled' : marcada ? 'checked' : ''} aria-label="Importar esta línea">
          <span class="fila-txt"><b>${i === elegida ? '★ Línea principal' : r.titulo && caps.find(c => c.cap === r.cap)?.idx.length === 1 ? esc(r.titulo) : sep >= 0 ? `Desde ${esc(RP.etiquetaPly(r, sep, verSan))}` : 'Línea'}</b>
          ${APL.nombreDe(r) ? `<small class="ap-lichess">📖 ${esc(APL.nombreDe(r).nombre)}</small>` : ''}<small>${esc(RP.jugadasTexto(r, verSan)).slice(0, 140)}${ya ? ' · <b>ya la tienes</b>' : ''}${larga ? ` · pasa de la jugada ${RP.LIMITE_JUGADAS[a.rol] || 10} recomendada: al entrenar te preguntará si sigues` : ''}${r.jugadas[0]?.san !== mayoria ? ' · <b>empieza distinto</b>' : ''}</small></span>
          ${principal || ya ? '' : `<button type="button" class="btn-ico imp-princ" data-i="${i}" aria-label="Hacer principal" title="Hacer principal">${i === elegida ? '★' : '☆'}</button>`}</div>`;
      }).join('')).join('')}</div>
      ${trampas.length ? `
      <h3 class="sec">Celadas encontradas <small>${trampas.length}</small></h3>
      <p class="nota"><b>Para tender</b>: se equivoca el rival y tú castigas (vienen marcadas). <b>Para no caer</b>: te equivocas tú; Stockfish pone la jugada buena y entrenas a no caer. Las <b>posibles</b> son jugadas que el autor explica con palabras («mistake», «loses a pawn»…) sin marcarlas con ?: míralas antes de guardarlas. Marca las que quieras: se guardan en las Celadas de la apertura y salen como tarjetas.</p>
      <div class="lista imp-trampas">${trampas.map((t, i) => `
        <div class="fila-c imp-tr"><input type="checkbox" value="${i}" ${marcadasTr.has(i) ? 'checked' : ''} aria-label="Guardar esta celada">
          <span class="fila-txt"><b>${esc(verNombre(t.nombre))}</b><small>${t.hecha ? (t.ya ? '<b>Ya la tienes</b>' : t.tender ? 'Mis celadas' : '¡Peligro! Celada a la vista') : t.posible ? `El autor lo comenta como error: revísala (${t.tender ? 'para tender' : 'para no caer'})` : t.tender ? 'Para tender' : 'Para no caer'}${t.capNombre ? ' · ' + esc(t.capNombre) : ''} · ${esc(RP.jugadasTexto(t.ej, verSan)).slice(0, 120)}</small></span></div>`).join('')}</div>` : ''}
      <div class="botones"><button class="btn primario" id="imp-ok">Añadir a ${esc(a.nombre)}</button></div>`;
      caja.querySelectorAll('.imp-princ').forEach(b => b.addEventListener('click', () => { elegida = +b.dataset.i; pintarLista(); }));
      caja.querySelectorAll('.imp-fila:not(.ya)').forEach(f => f.addEventListener('click', e => {   // tocar la fila marca o desmarca
        if (e.target.closest('button, input')) return;
        const c = f.querySelector('input'); if (!c.disabled) c.checked = !c.checked;   // la principal siempre va
      }));
      // La casilla del capítulo refleja sus líneas y las marca o desmarca todas a la vez
      const filasCap = cap => [...caja.querySelectorAll(`.imp-fila[data-cap="${cap}"]:not(.ya) input`)];
      const reflejar = () => caja.querySelectorAll('.imp-cap-chk').forEach(ch => {
        const xs = filasCap(ch.dataset.cap), n = xs.filter(x => x.checked).length;
        ch.checked = n > 0 && n === xs.length; ch.indeterminate = n > 0 && n < xs.length; ch.disabled = !xs.length;
      });
      caja.querySelectorAll('.imp-cap-chk').forEach(ch => ch.addEventListener('change', () => {
        filasCap(ch.dataset.cap).forEach(x => { x.checked = ch.checked || +x.value === elegida; });
        reflejar();
      }));
      caja.querySelector('.imp-lista').addEventListener('click', () => setTimeout(reflejar));
      caja.querySelectorAll('.imp-tr').forEach(f => {
        const c = f.querySelector('input');
        const anotar = () => { c.checked ? marcadasTr.add(+c.value) : marcadasTr.delete(+c.value); };
        c.addEventListener('change', anotar);
        f.addEventListener('click', e => { if (e.target.closest('input')) return; c.checked = !c.checked; anotar(); });
      });
      reflejar();
      caja.querySelector('#imp-ok').addEventListener('click', guardar);
    };
    const guardar = async () => {
      const marcadas = [...caja.querySelectorAll('.imp-fila input:checked')].map(x => +x.value);   // solo líneas, no las casillas de capítulo
      const tr = [...marcadasTr].sort((x, y) => x - y).map(i => trampas[i]);
      if (!marcadas.length && !tr.length) return;
      // La principal va primero
      const orden = principal ? marcadas : [elegida, ...marcadas.filter(i => i !== elegida)];
      const base = principal ? leerPgn(principal.pgn) : ramas[elegida];
      a.lineas = a.lineas || [];
      const elegidas = marcadas.length ? orden.map(i => ramas[i]) : [];
      elegidas.forEach(r => {
        const tipo = !principal && r === ramas[elegida] ? 'principal' : 'secundaria';
        const sep = tipo === 'principal' ? -1 : RP.separacion(r, base);
        const mio = r.titulo && (elegidas.filter(x => x.cap === r.cap).length === 1 || elegidas.find(x => x.cap === r.cap) === r), lich = mio ? r.titulo : r.titulo || APL.nombreDe(r)?.nombre, desde = sep >= 0 ? `desde ${RP.etiquetaPly(r, sep, verSan)}` : '';
        a.lineas.push({ id: D.nuevoId(), tipo, nombre: lich ? (mio || tipo === 'principal' || !desde ? lich : `${lich} (${desde})`) : tipo === 'principal' ? 'Línea principal' : desde ? 'D' + desde.slice(1) : 'Importada', nota: null, pgn: aPgn(r) });
      });
      if (tr.some(t => !t.tender && !t.hecha)) aviso('Stockfish busca la jugada buena…');
      for (const t of tr) {   // «para no caer»: la línea buena y, aparte, la caída
        const peligro = t.tender ? null : t.hecha ? { buena: t.ej, caida: t.caida } : await CE.completar(t.ej, a.color).catch(() => null);
        if (!t.tender && !peligro) continue;
        a.lineas.push({ id: D.nuevoId(), tipo: 'trampa', nombre: t.nombre, nota: t.nota, pgn: aPgn(peligro?.buena || t.ej), ...(peligro ? { peligro: true, caida: aPgn(peligro.caida) } : {}) });
      }
      // Si la apertura aún no tenía sus jugadas, se toman las comunes a todas las líneas
      if (elegidas.length && !leerPgn(a.tronco)?.jugadas.length) {
        const ss = elegidas.map(r => r.jugadas.map(j => j.san));
        let k = 0; while (k < 8 && ss.every(x => x[k] && x[k] === ss[0][k])) k++;
        const t = elegidas[0]; a.tronco = aPgn({ ...t, jugadas: t.jugadas.slice(0, Math.max(k, Math.min(2, t.jugadas.length))).map(j => ({ ...j, comentario: '', formas: [] })) });
      }
      await D.guardar('repertorio', a);
      editando = false;
      aviso([elegidas.length ? `${elegidas.length} ${elegidas.length === 1 ? 'línea añadida' : 'líneas añadidas'}` : '', tr.length ? `${tr.length} ${tr.length === 1 ? 'celada' : 'celadas'}` : ''].filter(Boolean).join(' y '));
      ir('#/apertura/' + a.id);
    };
    pintarLista();
  });
}

// ---------------------------------------------------------------------
//  IMPORTAR EN EL REPERTORIO (6.34.0): un solo sitio y un solo archivo. La app reconoce de qué apertura o rama es
//  cada línea y la coloca; tú ves antes dónde va cada una. Un archivo preparado para MdP lo trae escrito:
//  [Apertura "Londres"], [Celada "mia|peligro"] y [Sustituye "línea antigua"] (varias, separadas por «||»).
// ---------------------------------------------------------------------
function destinoDe(cab, ej) {
  const aps = aperturas();
  if (cab.Apertura) { const x = aps.find(a => norm(a.nombre) === norm(cab.Apertura)); if (x) return { a: x, seguro: true }; }
  let mejor = null;
  for (const a of aps) {   // la que más jugadas comparte con sus líneas, y que empiece como ella
    const t = leerRO(a.tronco); if (!t?.jugadas.length || !RP.empiezaCon(ej, t)) continue;
    let p = t.jugadas.length;
    for (const l of a.lineas || []) { const x = leerRO(l.pgn); if (!x) continue; const s = RP.separacion(ej, x); p = Math.max(p, s < 0 ? ej.jugadas.length : s); }
    p += t.jugadas.length / 100; if (!mejor || p > mejor.p) mejor = { a, p };
  }
  return { a: mejor?.a || null, seguro: false };
}
function vImportarRepertorio(v) {
  editando = true; let items = [];
  v.innerHTML = `<div class="cab-vista"><a href="#/repertorio" class="btn-ico" aria-label="Volver">${ico('atras')}</a><div class="ej-tit"><h1>Importar</h1><small>Cada línea, a su apertura</small></div></div>
    <div class="form"><label class="btn primario imp-archivo">${ico('descargar', 'peq')} Elegir el archivo<input type="file" id="imp-file" accept=".pgn,.txt,application/x-chess-pgn,text/plain" hidden></label>
      <details class="pegar-pgn"><summary>O pegar un PGN o el enlace de un estudio de Lichess</summary><textarea id="imp-txt" rows="6" placeholder="1. d4 d5 2. Bf4 …"></textarea><button type="button" class="btn" id="imp-ver">Ver las líneas</button></details></div>
    <div id="imp-res"></div>`;
  const caja = v.querySelector('#imp-res');
  const clave = ej => ej.jugadas.map(j => j.san).join(' ');
  const leer = async texto => {
    texto = (texto || '').trim(); if (!texto) return;
    await APL.cargar();
    try { if (soloEnlaceLichess(texto)) texto = await pgnDeLichess(texto); } catch (e) { return alert(e.message); }
    items = [];
    PA.separarPgn(texto).forEach((p, ci) => {
      const rs = pgnARamas((p.cab.FEN ? `[FEN "${p.cab.FEN}"]\n` : '') + p.cuerpo).filter(r => r.fen0 === FEN_INICIAL); if (!rs.length) return;
      const titulo = tituloPropio(p.cab), cel = p.cab.Celada, quita = (p.cab.Sustituye || '').split('||').map(x => x.trim()).filter(Boolean);
      if (cel) { if (cel !== 'peligro' || rs[1]) items.push({ ej: rs[0], nota: p.cab.Nota || null, caida: cel === 'peligro' ? rs[1] : null, celada: cel, nombre: titulo || nombreCapitulo(p.cab, ci), quita, ...destinoDe(p.cab, rs[0]) }); return; }
      const vistas = rs.map(clave);
      rs.filter((r, i) => !vistas.some((o, k) => (k !== i && o.startsWith(vistas[i] + ' ')) || (k < i && o === vistas[i]))).forEach((r, i, l) => {
        const lich = APL.nombreDe(r)?.nombre, ap = destinoDe(p.cab, r), pr = (ap.a?.lineas || []).find(x => x.tipo === 'principal'), s = pr ? RP.separacion(r, leerRO(pr.pgn)) : -1, desde = s >= 0 ? ` (desde ${RP.etiquetaPly(r, s, verSan)})` : '';
        items.push({ ej: r, nombre: titulo ? titulo + (l.length > 1 && i ? desde : '') : (lich || 'Importada') + desde, quita: i ? [] : quita, partida: esPartidaJugada(p.cab), ...ap });
      });
    });
    if (!items.length) return alert('No he encontrado líneas desde la posición inicial.');
    marcar(); pintarLista();
  };
  const marcar = () => items.forEach(x => { x.ya = !!x.a && (x.a.lineas || []).some(l => { if (x.celada && (l.tipo !== 'trampa' || !!l.peligro !== (x.celada === 'peligro'))) return false; const e = leerRO(l.pgn), s = e ? clave(e) : ''; return s === clave(x.ej) || s.startsWith(clave(x.ej) + ' '); });
    x.fuera = x.quita.filter(n => x.a?.lineas?.some(l => l.nombre === n)); if (x.va === undefined || x.ya) x.va = !!x.a && !x.ya && !x.partida; x.cambia ??= true; });
  const TIPO = { mia: 'Mis celadas', peligro: '¡Peligro! Celada a la vista' };
  const pintarLista = () => {
    const orden = aperturas(), grupos = [...orden.filter(a => items.some(x => x.a === a)), ...(items.some(x => !x.a) ? [null] : [])], n = items.filter(x => x.va).length;
    const opciones = a => `<option value="">Elige dónde va</option>${orden.map(y => `<option value="${y.id}"${y === a ? ' selected' : ''}>${y.color === 'white' ? '♔' : '♚'} ${esc(y.nombre)}</option>`).join('')}`;
    caja.innerHTML = `<p class="nota">${items.length} ${items.length === 1 ? 'encontrada' : 'encontradas'}${items.some(x => x.ya) ? `, ${items.filter(x => x.ya).length} ya las tienes` : ''}${items.every(x => x.ya) ? '. No hay nada que añadir.' : '. Mira dónde va cada una y pulsa «Añadir».'}</p>
      ${grupos.map(a => { const xs = items.map((x, i) => [x, i]).filter(([x]) => x.a === a);
        return `<label class="imp-cap"><input type="checkbox" data-grupo="${a?.id || ''}" ${xs.some(([x]) => x.va) ? 'checked' : ''} ${xs.every(([x]) => x.ya || !x.a) ? 'disabled' : ''} aria-label="Todo el grupo"><b>${a ? `${a.color === 'white' ? '♔' : '♚'} ${esc(a.nombre)}` : 'Sin colocar'}</b><small>${xs.length}</small></label>
        <div class="lista">${xs.map(([x, i]) => `<div class="fila-c imp-fila${x.ya ? ' ya' : ''}"><input type="checkbox" data-i="${i}" ${x.va ? 'checked' : ''} ${x.ya || !x.a ? 'disabled' : ''} aria-label="Importar «${esc(x.nombre)}»">
          <span class="fila-txt"><b>${esc(x.nombre)}</b><small>${x.celada ? `<span class="imp-cel ${x.celada}">${TIPO[x.celada]}</span> · ` : ''}${esc(RP.jugadasTexto(x.ej, verSan)).slice(0, 90)}…${x.ya ? ' · <b>ya la tienes</b>' : ''}</small>
          ${x.fuera.length && !x.ya ? `<label class="check imp-quita"><input type="checkbox" data-quita="${i}" ${x.cambia ? 'checked' : ''}><span>Es una corrección: quita ${x.fuera.map(q => `«${esc(q)}»`).join(' y ')}</span></label>` : ''}
          ${x.seguro ? '' : `<select data-donde="${i}" aria-label="Dónde va">${opciones(x.a)}</select>`}</span></div>`).join('')}</div>`; }).join('')}
      <div class="botones"><button type="button" class="btn primario" id="imp-todo" ${n ? '' : 'disabled'}>${n ? `Añadir ${n === 1 ? 'la marcada' : `las ${n}`}` : 'Nada que añadir'}</button></div>`;
    caja.querySelector('#imp-todo').addEventListener('click', guardar);
  };
  caja.addEventListener('change', e => {
    const d = e.target.dataset;
    if (d.i !== undefined) items[+d.i].va = e.target.checked;
    else if (d.quita !== undefined) items[+d.quita].cambia = e.target.checked;
    else if (d.donde !== undefined) { const x = items[+d.donde]; x.a = aperturas().find(a => a.id === e.target.value) || null; x.va = undefined; marcar(); }
    else if (d.grupo !== undefined) items.forEach(x => { if ((x.a?.id || '') === d.grupo && x.a && !x.ya) x.va = e.target.checked; });
    const y = window.scrollY; pintarLista(); window.scrollTo(0, y);
  });
  async function guardar() {
    const va = items.filter(x => x.va && x.a); if (!va.length) return;
    let quitadas = 0;
    for (const a of new Set(va.map(x => x.a))) {
      a.lineas = a.lineas || [];
      for (const x of va.filter(y => y.a === a)) {
        const fuera = x.cambia ? a.lineas.filter(l => x.fuera.includes(l.nombre)) : [], eraPrincipal = fuera.some(l => l.tipo === 'principal');
        a.lineas = a.lineas.filter(l => !fuera.includes(l)); quitadas += fuera.length;
        const tipo = x.celada ? 'trampa' : eraPrincipal || !a.lineas.length ? 'principal' : 'secundaria';
        const l = { id: D.nuevoId(), creado_en: new Date().toISOString(), tipo, nombre: x.nombre, nota: x.nota || null, pgn: aPgn(x.ej), ...(x.celada === 'peligro' ? { peligro: true, caida: aPgn(x.caida) } : {}) };
        if (tipo === 'principal') a.lineas.unshift(l); else a.lineas.push(l);
      }
      await D.guardar('repertorio', a);
    }
    editando = false; const nc = va.filter(x => x.celada).length, nl = va.length - nc;
    aviso([nl ? `${nl} ${nl === 1 ? 'línea' : 'líneas'}` : '', nc ? `${nc} ${nc === 1 ? 'celada' : 'celadas'}` : ''].filter(Boolean).join(' y ') + (quitadas ? ` · ${quitadas} antiguas fuera` : ' en su sitio'));
    ir('#/repertorio');
  }
  v.querySelector('#imp-file').addEventListener('change', async e => { const f = e.target.files[0]; if (f) await leer(await f.text()); e.target.value = ''; });
  v.querySelector('#imp-ver').addEventListener('click', () => leer(v.querySelector('#imp-txt').value));
}

// Imprimir el repertorio (o una apertura): guía, líneas en notación y diagramas
function vImprimirRepertorio(v, _id, q) {
  const sel = q.get('ap') || 'todas';
  const conDiag = q.get('diag') !== '0';
  const lista = sel === 'todas' ? aperturas().sort((a, b) => (a.color === b.color ? 0 : a.color === 'white' ? -1 : 1)) : [D.obtener('repertorio', sel)].filter(Boolean);
  const volver = sel === 'todas' ? '#/repertorio' : '#/apertura/' + sel;
  const bloqueTxt = (tit, t) => t ? `<h3 class="p-sub">${tit}</h3><div class="md">${md(t)}</div>` : '';
  const lineaHtml = (a, l) => {
    const ej = leerPgn(l.pgn);
    if (!ej) return '';
    return `<div class="p-ej">${conDiag ? diagrama(ej, { orientacion: a.color, ply: ej.jugadas.length }) : ''}
      <div class="p-ej-txt"><b>${esc(l.nombre || tipoLinea(a, l))}</b> <small>· ${tipoLinea(a, l)}</small>
      <p class="p-jug">${textoJugadas(ej)}</p>${l.nota ? `<p>${esc(l.nota)}</p>` : ''}</div></div>`;
  };
  const apHtml = a => {
    const r = RP.analizar(a, leerPgn, verSan);
    const orden = ['principal', 'secundaria', 'trampa'];
    const lineas = [...(a.lineas || [])].sort((x, y) => orden.indexOf(x.tipo) - orden.indexOf(y.tipo));
    const fichas = (a.conceptos || []).map(cid => D.obtener('conceptos', cid)).filter(Boolean);
    return `<article class="p-ficha p-apertura" style="--c:${a.color === 'white' ? '#b9a27c' : '#2a241d'}">
      <div class="p-cab"><span>${COLOR_TXT[a.color]} · ${a.rol === 'principal' ? 'Principal' : 'Secundaria'}${a.eco ? ' · ' + esc(a.eco) : ''} · preparada al ${r.pct}%</span></div>
      <h2>${esc(a.nombre)}</h2>
      ${r.tronco && r.tronco.jugadas.length ? `<blockquote>${esc(RP.jugadasTexto(r.tronco, verSan))}</blockquote>` : ''}
      ${bloqueTxt('Objetivos', a.ideas)}
      ${lineas.length ? `<h3 class="p-sub">Líneas</h3>${lineas.map(l => lineaHtml(a, l)).join('')}` : ''}
      ${bloqueTxt('Estructura de peones', a.estructura)}
      ${bloqueTxt('Planes del medio juego', a.planes)}
      ${bloqueTxt('Rupturas', a.rupturas)}
      ${bloqueTxt('Tácticas típicas', a.tacticas)}
      ${(a.partidas_modelo || []).length ? `<h3 class="p-sub">Partidas modelo</h3><ul>${a.partidas_modelo.map(pm => `<li>${esc(pm.titulo || pm.url)}</li>`).join('')}</ul>` : ''}
      ${fichas.length ? `<h3 class="p-sub">Conceptos</h3><p>${fichas.map(c => esc(c.titulo)).join(' · ')}</p>` : ''}
    </article>`;
  };
  v.innerHTML = `
    <div class="no-imp">
      <div class="cab-vista"><a href="${volver}" class="btn-ico">${ico('atras')}</a><h1>Imprimir repertorio</h1></div>
      <div class="form"><label>Qué imprimir
        <select id="p-sel"><option value="todas" ${sel === 'todas' ? 'selected' : ''}>Todo el repertorio</option>
        ${aperturas().map(a => `<option value="${a.id}" ${sel === a.id ? 'selected' : ''}>${a.color === 'white' ? '♔' : '♚'} ${esc(a.nombre)}</option>`).join('')}</select></label></div>
      <label class="check"><input type="checkbox" id="p-diag" ${conDiag ? 'checked' : ''}><span>Un diagrama al final de cada línea</span></label>
      <p class="nota">Cada apertura empieza en una página nueva. En la ventana de impresión elige «Guardar como PDF» si lo quieres en archivo.</p>
      <button class="btn primario ancho" id="p-imp">${ico('imprimir', 'peq')} Imprimir o guardar en PDF</button>
      <h3 class="sec">Vista previa</h3>
    </div>
    <div class="hoja">
      <header class="p-portada"><span class="mono">M<i>d</i>P</span><div><b>Memorias de Peón · Repertorio</b><small>${sel === 'todas' ? 'Todo el repertorio' : esc(lista[0]?.nombre || '')} · ${new Date().toLocaleDateString('es-ES')}</small></div></header>
      ${lista.map(apHtml).join('') || '<p class="nada">Aún no tienes aperturas.</p>'}
      <footer class="p-pie">Memorias de Peón · Casilla a casilla${REGALO ? '' : ' · by Manuel Esteve'}</footer>
    </div>`;
  const recargar = () => {
    const p = new URLSearchParams({ ap: v.querySelector('#p-sel').value });
    if (!v.querySelector('#p-diag').checked) p.set('diag', '0');
    history.replaceState(null, '', '#/imprimir-repertorio?' + p.toString());
    pintar(true);
  };
  v.querySelector('#p-sel').addEventListener('change', recargar);
  v.querySelector('#p-diag').addEventListener('change', recargar);
  v.querySelector('#p-imp').addEventListener('click', () => window.print());
}

// ---------------------------------------------------------------------
//  MIS PARTIDAS (fase 4): solo las que eliges, revisadas con una guía
// ---------------------------------------------------------------------
// Tus partidas y las partidas modelo comparten tabla: «clase» las separa ('mia' por defecto)
const esModelo = p => p?.clase === 'modelo';
// Partidas modelo ⇄ ejercicios: el comentario del momento crítico lleva [%critico <id del ejemplo>].
// Desde la partida, «Hacer el ejercicio»; desde el ejercicio, «Ver la partida entera».
// Ejemplos de clase: llevan [%clase <id de la clase>] en su PGN (no hace falta otra columna).
// El ejemplo vive en su ficha de siempre (Clavada, Peón aislado…); la marca solo dice de qué clase sale.
// Las partidas modelo vistas en clase llevan la misma marca, en el comentario inicial. Puede haber varias.
const RE_CLASES = /\[%clase\s+([^\]\s]+)\]/g;
const idsClase = pgn => [...new Set([...String(pgn || '').matchAll(RE_CLASES)].map(m => m[1]))];
const clasesDe = x => idsClase(x?.pgn).map(id => D.obtener('clases', id)).filter(Boolean).sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)));
const ejemplosDeClase = id => D.lista('ejemplos').filter(e => !e.borrado_en && (e.pgn || '').includes(`[%clase ${id}]`));
const partidasDeClase = id => modelos().filter(p => !p.borrado_en && (p.pgn || '').includes(`[%clase ${id}]`));
const sinMarcaClase = t => String(t || '').replace(/\s*\[%clase\s+[^\]]*\]/g, '').replace(/\{\s*\}/g, '').replace(/^[ \t]+/gm, '').trim();
// Pone las marcas en el comentario inicial de un PGN (tras la cabecera, antes de la primera jugada)
function conMarcasClase(pgn, ids) {
  const limpio = sinMarcaClase(pgn);
  if (!ids.length) return limpio;
  const m = /^((?:\s*\[[A-Za-z0-9_]+\s+"[^"]*"\]\s*)*)/.exec(limpio);
  const cab = m[1].trim(), cuerpo = limpio.slice(m[1].length).trim();
  const marca = ids.map(id => `[%clase ${id}]`).join(' ');
  const cuerpoN = cuerpo.startsWith('{') ? cuerpo.replace(/^\{\s*/, `{ ${marca} `) : `{ ${marca} } ${cuerpo}`;
  return (cab ? cab + '\n\n' : '') + cuerpoN;
}
const fechaCorta = f => new Date(f + 'T12:00:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
const etiquetaClase = (k, verbo = 'Visto') => `<a class="chip de-clase" href="#/clase/${k.id}">${ico('clases', 'peq')} ${verbo} en clase · ${fechaCorta(k.fecha)}</a>`;
const etiquetasClase = (x, verbo) => clasesDe(x).map(k => etiquetaClase(k, verbo)).join('');
// Elegir las clases de un ejemplo o una partida (casillas, para poder marcar más de una)
function selectorClases(ids) {
  const clases = D.lista('clases').sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
  if (!clases.length) return '';
  const elegidas = clases.filter(k => ids.includes(k.id));
  return `<details class="sel-clases"${elegidas.length ? ' open' : ''}><summary>Visto en clase <small>${elegidas.length ? elegidas.map(k => esc(k.titulo || fechaCorta(k.fecha))).join(' · ') : 'ninguna'}</small></summary>
    <div class="sel-clases-lista">${clases.map(k => `<label class="check"><input type="checkbox" name="sel-clase" value="${k.id}"${ids.includes(k.id) ? ' checked' : ''}><span>${esc(k.titulo || 'Clase')} <small>${fechaCorta(k.fecha)}</small></span></label>`).join('')}</div></details>`;
}
const clasesElegidas = v => [...v.querySelectorAll('[name=sel-clase]:checked')].map(i => i.value);
// «También en»: otras fichas del mismo puzzle (otro motivo táctico). Es el mismo ejercicio.
// La ficha principal se elige aparte (select); aquí, cada ficha marcada puede «Hacer principal».
function selectorTambien(ids, principal) {
  const fichas = conceptos().sort((a, b) => a.titulo.localeCompare(b.titulo, 'es'));
  const elegidas = ids.filter(i => i !== principal).map(i => D.obtener('conceptos', i)).filter(Boolean);
  return `<details class="sel-clases sel-tambien"${elegidas.length ? ' open' : ''}><summary>También en otras fichas <small>${elegidas.length ? elegidas.map(c => esc(c.titulo)).join(' · ') : 'ninguna'}</small></summary>
    <p class="nota">Si el puzzle tiene otro motivo (una enfilada, un doble ataque…), márcalo: sale también en esa ficha, sin repetirse.</p>
    <input type="search" class="tambien-buscar" placeholder="Busca la ficha…" autocomplete="off">
    <div class="sel-clases-lista">${fichas.map(c => `<label class="check"${c.id === principal ? ' hidden' : ''}><input type="checkbox" name="sel-tambien" value="${c.id}"${ids.includes(c.id) && c.id !== principal ? ' checked' : ''}><span>${esc(c.titulo)} <small>${esc(ubicacion(c))}</small></span><button type="button" class="chip hacer-principal" data-principal="${c.id}">Hacer principal</button></label>`).join('')}</div></details>`;
}
const tambienElegidas = (v, principal) => [...v.querySelectorAll('[name=sel-tambien]:checked')].map(i => i.value).filter(x => x && x !== principal);
//  selFicha: el <select> de la ficha principal (si cambia, esa ficha sale de «También en»)
function montarTambien(v, alCambiar, selFicha = null) {
  const caja = v.querySelector('.sel-tambien'); if (!caja) return;
  const resumen = () => { const n = [...caja.querySelectorAll('[name=sel-tambien]:checked')].map(i => i.closest('label').querySelector('span').firstChild.textContent.trim()); caja.querySelector('summary small').textContent = n.length ? n.join(' · ') : 'ninguna'; };
  const ocultarPrincipal = () => {
    const p = selFicha?.value;
    caja.querySelectorAll('label.check').forEach(l => { const i = l.querySelector('input'); const es = i.value === p; l.hidden = es; if (es) i.checked = false; });
  };
  caja.querySelectorAll('[name=sel-tambien]').forEach(i => i.addEventListener('change', () => { resumen(); alCambiar(); }));
  caja.querySelector('.tambien-buscar')?.addEventListener('input', e => {
    const t = norm(e.target.value), p = selFicha?.value;
    caja.querySelectorAll('label.check').forEach(l => { l.hidden = l.querySelector('input').value === p || (!!t && !norm(l.textContent).includes(t)); });
  });
  // «Hacer principal»: intercambia, la principal de antes pasa a «También en»
  caja.addEventListener('click', e => {
    const b = e.target.closest('.hacer-principal'); if (!b || !selFicha) return;
    e.preventDefault();
    const antes = selFicha.value;
    selFicha.value = b.dataset.principal;
    ocultarPrincipal();
    const vieja = caja.querySelector(`[name=sel-tambien][value="${CSS.escape(antes)}"]`); if (vieja) vieja.checked = true;
    resumen(); alCambiar();
    aviso(`Ahora su ficha principal es «${selFicha.selectedOptions[0]?.textContent || ''}»`);
  });
  selFicha?.addEventListener('change', () => { ocultarPrincipal(); resumen(); alCambiar(); });
}
// Títulos de ajedrez (etiquetas PGN WhiteTitle / BlackTitle, como en Lichess): «FM» en pequeño delante del nombre
const insignia = t => { t = String(t || '').trim().toUpperCase(); return TITULOS[t] ? `<abbr class="tit-ajedrez" title="${TITULOS[t]}">${verTitulo(t)}</abbr>&nbsp;` : ''; };
// Jugadores de una partida: título, nombre y, si el PGN trae WhiteFideId / BlackFideId, enlace a su ficha FIDE
function jugadoresHtml(p, { enlaces = true } = {}) {
  const c = cabecerasPgn(p.pgn);
  const uno = (n, id, t) => !n ? '?' : insignia(t) + (enlaces && /^\d+$/.test(id || '') ? `<a href="https://ratings.fide.com/profile/${id}" target="_blank" rel="noopener">${esc(n)}</a>` : esc(n));
  return c.White || c.Black ? `${uno(c.White, c.WhiteFideId, tituloDe(c, 'White'))} – ${uno(c.Black, c.BlackFideId, tituloDe(c, 'Black'))}` : esc(p.rival || 'Partida modelo');
}
// Encima y debajo del tablero, al ver una partida: quién juega con cada color
function nombresTablero(p) {
  const c = cabecerasPgn(p.pgn), modelo = esModelo(p), mio = p.color === 'black' ? 'Black' : 'White';
  const uno = (q, rey) => `${rey} ${insignia(modelo ? tituloDe(c, q) : c[q + 'Title'])}${esc(c[q] && c[q] !== '?' ? c[q] : modelo ? (q === 'White' ? 'Blancas' : 'Negras') : q === mio ? miNombre() : p.rival || 'Rival')}`;
  return { w: uno('White', '♔'), b: uno('Black', '♚') };
}
// En tus partidas, el título del rival (si el PGN de Lichess lo trae)
const insigniaRival = p => { const c = cabecerasPgn(p.pgn); return insignia(p.color === 'black' ? c.WhiteTitle : c.BlackTitle); };
function partidaDeEjemplo(idEj) {
  const marca = `[%critico ${idEj}]`;
  for (const p of D.lista('partidas')) {
    if (!esModelo(p) || !String(p.pgn || '').includes(marca)) continue;
    const ej = leerRO(p.pgn), k = ej ? ej.jugadas.findIndex(j => (j.comentario || '').includes(marca)) : -1;
    return { p, ply: k + 1 };   // la posición del momento crítico (0: la inicial)
  }
  return null;
}
const enlacePartidaEj = idEj => { const r = partidaDeEjemplo(idEj);
  return r ? `<a class="chip enlace-partida" href="#/partida/${r.p.id}?ply=${r.ply}">${ico('partidas', 'peq')} Ver la partida entera</a>` : ''; };
function botonEjercicioCritico(idEj, volver) {
  const e = D.obtener('ejemplos', idEj);
  if (!e) return '';
  const ficha = D.obtener('conceptos', e.concepto_id);
  return `<a class="btn primario peq" href="#/repaso?ejemplo=${idEj}&practica=1&volver=${encodeURIComponent(volver)}">${ico('entrenar', 'peq')} Hacer el ejercicio${ficha ? ' · ' + esc(ficha.titulo) : ''}</a>`;
}
const ordenarPartidas = l => l.sort((a, b) => String(b.fecha || '').localeCompare(String(a.fecha || '')) || String(b.editado_en).localeCompare(String(a.editado_en)));
const partidas = () => ordenarPartidas(D.lista('partidas').filter(p => !esModelo(p) && p.origen !== 'motor'));
// Las partidas contra el motor (sin las prácticas, que no van a la lista)
const partidasMotor = () => ordenarPartidas(J.partidasMotor());
const modelos = () => ordenarPartidas(D.lista('partidas').filter(esModelo));
const momentosDe = porCampo('momentos', 'partida_id', (a, b) => a.ply - b.ply);
const sanesDe = ej => (ej ? ej.jugadas.map(j => j.san) : []);
const repDePartida = (p, ej) => PA.enRepertorio(sanesDe(ej), p.color, aperturas(), leerRO, verSan, ej?.jugadas.map(j => j.fen));
const CLASE_RES = { victoria: 'bien', tablas: 'regular', derrota: 'mal' };
const TIPO_MOMENTO = { error: 'Error', acierto: 'Buena jugada', duda: 'Duda', clave: 'Momento clave' };
// Tú y tu rival, con el Elo de cada uno en esa partida: «♔ ManuelEsteve (1117) vs fherrero (1219)».
// Tu nombre es el de tu cuenta de Lichess en Ajustes (o «Tú» si no la has puesto).
const miNombre = () => (ajustes().lichess || '').trim() || 'Tú';
const vsRival = p => `${p.color === 'white' ? '♔' : p.color === 'black' ? '♚' : ''} <span class="yo-nombre">${esc(miNombre())}${p.elo_propio ? ` <small>(${p.elo_propio})</small>` : ''}</span> vs <span class="jug-nombre">${insigniaRival(p)}${esc(p.rival || 'rival sin nombre')}${p.elo_rival ? ` <small>(${p.elo_rival})</small>` : ''}</span>`;
const urlPartidaLichess = (p, ej) => (p.lichess_id ? `https://lichess.org/${p.lichess_id}${p.color === 'black' ? '/black' : ''}` : RP.urlAnalisis(ej, p.color || 'white'));
// Jugada que se marca en un momento: «ply» es la posición ANTES de esa jugada
const fenAntes = (ej, ply) => (ply <= 0 ? ej.fen0 : ej.jugadas[ply - 1].fen);
const etiquetaJ = (ej, i) => (ej.jugadas[i] ? etiquetaJugada(ej, i + 1) : '');   // i: índice de la jugada (desde 0)
// soloLeer: para listas y filtros (no se toca la partida leída, así no se reproduce otra vez)
const revisiones = D.recordar(['partidas', 'momentos', 'repertorio'], () => new Map());
function revisionDe(p, soloLeer = false) {
  if (soloLeer && D.obtener('partidas', p.id) === p) {   // en las listas, una vez por partida hasta que algo cambie
    const m = revisiones();
    if (!m.has(p.id)) m.set(p.id, calcularRevision(p, true));
    return m.get(p.id);
  }
  return calcularRevision(p, soloLeer);
}
function calcularRevision(p, soloLeer) {
  const ej = soloLeer ? leerRO(p.pgn) : leerPgn(p.pgn);
  const rep = repDePartida(p, ej);
  return { ej, rep, ...PA.analizar(p, momentosDe(p.id), ej, rep) };
}

// En la lista: tus errores según Lichess, o «sin análisis»
function insigniaAnalisis(p) {
  const a = analisisDe(p.id);
  if (!a) return ' <span class="ins-an no">sin análisis</span>';
  const m = a.e.filter(x => esMia(p, x.ply)), n = t => m.filter(x => x.t === t).length;
  if (!m.length) return ' <span class="ins-an ok">✓ sin errores</span>';
  return ` <span class="ins-an" title="Análisis de Lichess: tus errores graves (??), errores (?) e imprecisiones (?!)">${[['b', '??'], ['m', '?'], ['i', '?!']].filter(([t]) => n(t)).map(([t, s]) => `<i class="ev-${t}">${n(t)}<sup>${s}</sup></i>`).join('')}</span>`;
}
function filaPartida(p) {
  const r = revisionDe(p, true);
  const res = PA.miResultado(p);
  return `<a class="fila-c" href="#/partida/${p.id}"><span class="res-punto ${CLASE_RES[res] || ''}" title="${PA.TEXTO_RESULTADO[res] || ''}"></span>
    <span class="fila-txt"><b>${vsRival(p)}</b>
      <small>${[p.fecha ? fechaLarga(p.fecha) : '', p.ritmo, p.apertura].filter(Boolean).map(esc).join(' · ')}</small>
      ${chipRepertorio(r.rep)}
      <small class="sig"><span class="sig-txt">${r.siguiente ? (empezada(p) ? `Revisión ${r.pct}% · siguiente: ${esc(r.siguiente.titulo)}` : 'Sin empezar a revisar') : '✓ Revisada'}</span>${insigniaAnalisis(p)}</small></span>
    ${estrella(p)}${ico('flecha', 'peq')}</a>`;
}
// Dónde se salió alguien de tu repertorio, en corto (el detalle está en la partida)
function chipRepertorio(rep) {
  if (!rep?.apertura || !['yo', 'rival'].includes(rep.estado)) return '';
  const j = `${Math.floor(rep.ply / 2) + 1}.${rep.ply % 2 ? '..' : ''}`;
  return rep.estado === 'yo' ? `<small class="chip-rep yo">Te saliste de tu repertorio en la jugada ${j}</small>`
    : `<small class="chip-rep rival">${rep.ply < 6 ? 'Respuesta sin preparar' : 'El rival se salió de tu línea'} en la jugada ${j}</small>`;
}
// Has empezado a revisarla: la apertura vista, algún comentario, momento, lección o análisis
const empezada = p => !!(p.apertura_vista || p.analizada || (p.leccion || '').trim() || (p.notas || '').trim() || momentosDe(p.id).length || /\{[^}]*\S[^}]*\}/.test(p.pgn || ''));
const haceCuanto = iso => { const m = Math.round((Date.now() - new Date(iso)) / 60000); return m < 1 ? 'ahora mismo' : m < 60 ? `hace ${m} min` : m < 1440 ? `hace ${Math.round(m / 60)} h` : `hace ${Math.round(m / 1440)} ${Math.round(m / 1440) === 1 ? 'día' : 'días'}`; };

// Filtro rápido por cómo fue la apertura (sale solo de tu repertorio; no se guarda nada)
const FILTROS_P = [['todas', 'Todas'], ['repertorio', 'De repertorio'], ['yo', 'Te saliste'], ['rival', 'Se salió el rival']];
const categoriaP = p => { const e = revisionDe(p, true).rep?.estado; return e === 'completa' ? 'repertorio' : e === 'yo' || e === 'rival' ? e : 'otra'; };
// ---------------------------------------------------------------------
//  BUSCADOR DE PARTIDAS (las tuyas y las modelo): filtros que se combinan, un resumen
//  de lo que queda y la lista de 30 en 30. Los filtros van en la dirección (#/partidas?c=black&r=derrota…),
//  así al volver atrás siguen puestos.
//  Cada filtro: { k, t (nombre), ops: [[valor, texto, n]], texto?: placeholder, sugerencias?: [] , pasa(p, valor) }
// ---------------------------------------------------------------------
const POR_PAGINA = 30;
// Qué filtro tenías abierto y cuántas filas veías: si la vista se repinta (al sincronizar), sigue igual
const vistaBP = {};
const puntosDe = p => ({ victoria: 1, tablas: 0.5, derrota: 0 })[PA.miResultado(p)];
const graves = p => { const a = analisisDe(p.id); return a ? a.e.filter(x => x.t === 'b' && esMia(p, x.ply)).length : null; };
// Errores graves «cada 10 jugadas tuyas»: así una partida de 20 jugadas y otra de 60 se comparan.
// Para un grupo se suman errores y jugadas de todas (no se promedian tasas sueltas).
const jugadasPropias = p => (leerRO(p.pgn)?.jugadas || []).filter((_, k) => esMia(p, k)).length;
const POCOS_DATOS = 5;
function tasaGraves(l) {
  const a = l.filter(p => analisisDe(p.id)), j = a.reduce((s, p) => s + jugadasPropias(p), 0);
  return a.length && j ? { t: a.reduce((s, p) => s + graves(p), 0) / j * 10, n: a.length } : null;
}
const tasaTxt = x => String(Math.round(x * 10) / 10).replace('.', ',');
const erroresMios = p => { const a = analisisDe(p.id); return a ? a.e.filter(x => x.t !== 'i' && esMia(p, x.ply)).length : null; };
const fuerzaRival = p => (p.elo_rival && p.elo_propio ? (p.elo_rival - p.elo_propio > 100 ? 'fuerte' : p.elo_propio - p.elo_rival > 100 ? 'debil' : 'igual') : null);
const sinAcentos = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const cuantasTxt = n => `${n} ${n === 1 ? 'partida' : 'partidas'}`;

function buscadorMias(lista) {
  const reps = lista.map(p => [p, revisionDe(p, true).rep]);
  const repDe = new Map(reps);
  // Aperturas y líneas de tu repertorio que salen en tus partidas
  const aps = new Map(), lns = new Map();
  for (const [, r] of reps) if (r?.apertura) { aps.set(r.apertura.id, r.apertura); if (r.linea && r.estado === 'completa') lns.set(r.linea.id, [r.apertura, r.linea]); }
  const hoy = R.hoyISO();
  const desde = { '1m': R.sumarDias(hoy, -31), '3m': R.sumarDias(hoy, -92), ano: hoy.slice(0, 4) + '-01-01' };
  return {
    titulo: 'partidas', lista,
    filtros: [
      FILTRO_FAV,
      { k: 'c', t: 'Color', ops: [['white', 'Blancas'], ['black', 'Negras']], pasa: (p, x) => p.color === x },
      { k: 'r', t: 'Resultado', ops: [['victoria', 'Victorias'], ['tablas', 'Tablas'], ['derrota', 'Derrotas']], pasa: (p, x) => PA.miResultado(p) === x },
      { k: 'ri', t: 'Ritmo', ops: [['blitz', 'Blitz'], ['rápida', 'Rápidas'], ['clásica', 'Clásicas']], pasa: (p, x) => p.ritmo === x },
      { k: 'ap', t: 'Apertura', ops: [
          ...[...aps.values()].sort((a, b) => a.nombre.localeCompare(b.nombre)).flatMap(a => [['a:' + a.id, `${a.color === 'black' ? '♚' : '♔'} ${a.nombre}`],
            ...[...lns.values()].filter(([x]) => x.id === a.id).map(([, l]) => ['l:' + l.id, `· ${l.nombre || 'línea'}`, 'sub'])]),
          ['rep:yo', 'Te saliste de tu repertorio'], ['rep:rival', 'Se salió el rival'], ['rep:otra', 'Fuera de tu repertorio']],
        pasa: (p, x) => { const r = repDe.get(p), [k, id] = x.split(':');
          return k === 'a' ? r?.apertura?.id === id : k === 'l' ? r?.estado === 'completa' && r.linea?.id === id : categoriaP(p) === id; } },
      { k: 'rv', t: 'Rival', texto: 'Nombre del rival', sugerencias: [...new Set(lista.map(p => p.rival).filter(Boolean))].sort(),
        ops: [['fuerte', 'Más fuerte que tú'], ['igual', 'De tu nivel (±100)'], ['debil', 'Más débil que tú']], pasa: (p, x) => fuerzaRival(p) === x,
        pasaTexto: (p, t) => sinAcentos(p.rival).includes(sinAcentos(t)) },
      { k: 'fe', t: 'Fecha', ops: [['1m', 'Último mes'], ['3m', 'Últimos 3 meses'], ['ano', 'Este año']], pasa: (p, x) => (p.fecha || '') >= desde[x] },
      { k: 'an', t: 'Análisis', ops: [['con', 'Con análisis de Lichess'], ['graves', 'Con errores graves'], ['sin', 'Sin revisar']],
        pasa: (p, x) => (x === 'con' ? !!analisisDe(p.id) : x === 'graves' ? graves(p) > 0 : !empezada(p) && !!revisionDe(p, true).siguiente) },
    ],
    ordenes: [['fecha', 'Más recientes', (a, b) => String(b.fecha || '').localeCompare(String(a.fecha || ''))],
      ['elo', 'Rival más fuerte', (a, b) => (b.elo_rival || 0) - (a.elo_rival || 0)],
      ['errores', 'Más errores', (a, b) => (graves(b) ?? -1) - (graves(a) ?? -1) || (erroresMios(b) ?? -1) - (erroresMios(a) ?? -1)]],
    resumen: l => {
      const pts = l.map(puntosDe).filter(x => x !== undefined);
      return [cuantasTxt(l.length), pts.length ? `${Math.round(pts.reduce((a, b) => a + b, 0) / pts.length * 100)} % de los puntos` : '',
        tasaGraves(l) ? (x => `${tasaTxt(x.t)} errores graves cada 10 jugadas tuyas (${x.n} ${x.n === 1 ? 'analizada' : 'analizadas'}${x.n < POCOS_DATOS ? ', pocos datos' : ''})`)(tasaGraves(l)) : ''].filter(Boolean).join(' · ');
    },
    fila: filaPartida,
    // Sin filtros, como siempre: en revisión, sin empezar y revisadas
    grupos: l => { const pend = l.filter(p => revisionDe(p, true).siguiente);
      return [['En revisión', pend.filter(empezada), ''], ['Sin empezar', pend.filter(p => !empezada(p)), 'Traídas, pero aún sin revisar. Revisa solo las que te enseñen algo: no hace falta hacerlas todas.'], ['Revisadas', l.filter(p => !pend.includes(p)), '']]; },
  };
}

function montarBuscador(caja, B, q, ruta) {
  const est = {};
  for (const f of B.filtros) { if (q.get(f.k)) est[f.k] = q.get(f.k); if (f.texto && q.get(f.k + 't')) est[f.k + 't'] = q.get(f.k + 't'); }
  if (q.get('f') && ['yo', 'rival', 'repertorio', 'otra'].includes(q.get('f'))) est.ap = 'rep:' + q.get('f');   // enlaces de antes
  if (q.get('o')) est.o = q.get('o');
  const previo = vistaBP[ruta] || {};
  let abierto = previo.abierto || null, limite = previo.limite || POR_PAGINA;
  const recordar = () => { vistaBP[ruta] = { abierto, limite }; };
  caja.innerHTML = `<div class="bp-chips" role="toolbar" aria-label="Filtros"></div><div class="bp-panel" hidden></div><p class="bp-resumen" aria-live="polite"></p><div class="bp-lista"></div>`;
  const chips = caja.querySelector('.bp-chips'), panel = caja.querySelector('.bp-panel'), resumen = caja.querySelector('.bp-resumen'), lista = caja.querySelector('.bp-lista');
  const opsDe = f => (typeof f.ops === 'function' ? f.ops(est) : f.ops);
  const visible = f => !f.visible || f.visible(est);
  // Un filtro oculto (p. ej. «Lleva» sin jugador) no filtra
  const vivos = () => B.filtros.filter(visible);
  const activos = () => vivos().filter(f => est[f.k] || est[f.k + 't']);
  const etiqueta = f => [est[f.k + 't'] ? `«${est[f.k + 't']}»` : '', est[f.k] ? (opsDe(f).find(o => o[0] === est[f.k])?.[1] || '').replace(/^· /, '') : ''].filter(Boolean).join(', ');
  const pasaTodo = (p, salvo) => vivos().every(f => f.k === salvo || ((!est[f.k] || f.pasa(p, est[f.k], est)) && (!est[f.k + 't'] || f.pasaTexto(p, est[f.k + 't']))));
  const guardarURL = () => { recordar(); const u = new URLSearchParams(Object.entries(est).filter(([, v]) => v)); history.replaceState(null, '', ruta + (u.toString() ? '?' + u : '')); };
  const pintarChips = () => {
    const orden = B.ordenes.find(o => o[0] === est.o) || B.ordenes[0], x = chips.scrollLeft;   // la fila no salta al repintar
    chips.innerHTML = vivos().map(f => { const on = est[f.k] || est[f.k + 't'];
        return `<button type="button" class="bp-chip${on ? ' on' : ''}${abierto === f.k ? ' abierto' : ''}" data-chip="${f.k}" aria-expanded="${abierto === f.k}">${f.t}${on ? `: <b>${esc(etiqueta(f))}</b>` : ''}</button>`; }).join('')
      + `<button type="button" class="bp-chip orden${abierto === 'o' ? ' abierto' : ''}" data-chip="o">${ico('flecha', 'peq')} ${orden[1]}</button>`
      + (activos().length ? '<button type="button" class="bp-limpiar" data-limpiar>Quitar filtros</button>' : '');
    chips.scrollLeft = x;
  };
  const pintarPanel = () => {
    if (!abierto) { panel.hidden = true; panel.innerHTML = ''; return; }
    panel.hidden = false;
    if (abierto === 'o') { panel.innerHTML = `<div class="bp-ops">${B.ordenes.map(([k, t]) => `<button type="button" class="bp-op${(est.o || B.ordenes[0][0]) === k ? ' on' : ''}" data-o="${k}">${t}</button>`).join('')}</div>`; return; }
    const f = B.filtros.find(x => x.k === abierto);
    panel.innerHTML = `${f.texto ? `<label class="bp-texto">${ico('buscar', 'peq')}<input type="search" list="bp-sug-${f.k}" placeholder="${esc(f.texto)}" value="${esc(est[f.k + 't'] || '')}" autocomplete="off"></label>
        <datalist id="bp-sug-${f.k}">${(f.sugerencias || []).map(x => `<option value="${esc(x)}">`).join('')}</datalist>` : ''}
      <div class="bp-ops-caja"></div>`;
    pintarOps(f);
    panel.querySelector('input')?.addEventListener('input', e => {
      est[f.k + 't'] = e.target.value.trim(); limite = POR_PAGINA;
      // si el texto cambia el sentido de otros filtros (el resultado, desde el jugador), se limpian los que ya no valen
      for (const g of B.filtros) if (est[g.k] && (!visible(g) || !opsDe(g).some(o => o[0] === est[g.k]))) delete est[g.k];
      pintarChips(); pintarOps(f); pintarLista(); guardarURL();
    });
  };
  // Las opciones del filtro abierto, con cuántas quedarían con cada una (y el resto de filtros puestos)
  const pintarOps = f => {
    const c = panel.querySelector('.bp-ops-caja'); if (!c) return;
    const base = B.lista.filter(p => pasaTodo(p, f.k)), ops = opsDe(f);
    c.innerHTML = ops.length ? `<div class="bp-ops">${ops.map(([v, t, sub]) => { const n = base.filter(p => f.pasa(p, v, est) && (!est[f.k + 't'] || f.pasaTexto(p, est[f.k + 't']))).length;
      return `<button type="button" class="bp-op${est[f.k] === v ? ' on' : ''}${sub ? ' sub' : ''}${n ? '' : ' vacia'}" data-v="${esc(v)}">${esc(t)} <small>${n}</small></button>`; }).join('')}</div>` : '';
  };
  const pintarLista = () => {
    let l = B.lista.filter(p => pasaTodo(p));
    const orden = B.ordenes.find(o => o[0] === est.o) || B.ordenes[0];
    l = [...l].sort(orden[2]);
    l = [...l.filter(p => p.favorita), ...l.filter(p => !p.favorita)];   // ⭐ las favoritas, arriba del todo
    resumen.textContent = B.resumen(l);
    const pagina = (arr, clave) => `<div class="lista">${arr.slice(0, limite).map(B.fila).join('')}</div>${arr.length > limite ? `<button type="button" class="btn peq bp-mas" data-mas="${clave}">Ver ${Math.min(POR_PAGINA, arr.length - limite)} más <small>(quedan ${arr.length - limite})</small></button>` : ''}`;
    if (!l.length) { lista.innerHTML = `<p class="nada peq">Ninguna ${B.titulo === 'partidas' ? 'partida' : 'partida modelo'} con estos filtros.</p>`; return; }
    if (!activos().length && !est.o && B.grupos) {
      const favs = l.filter(p => p.favorita);
      lista.innerHTML = [['⭐ Favoritas', favs, ''], ...B.grupos(l.filter(p => !p.favorita))].filter(([, g]) => g.length).map(([t, g, nota]) => `<h3 class="sec">${t} <small>${g.length}</small></h3>${nota ? `<p class="nota">${nota}</p>` : ''}${pagina(g, t)}`).join('');
    } else lista.innerHTML = pagina(l, 'todo');
  };
  caja.addEventListener('click', e => {
    const c = e.target.closest('[data-chip]');
    if (c) { abierto = abierto === c.dataset.chip ? null : c.dataset.chip; pintarChips(); pintarPanel(); panel.querySelector('input')?.focus(); return; }
    if (e.target.closest('[data-limpiar]')) { for (const k of Object.keys(est)) if (k !== 'o') delete est[k]; abierto = null; limite = POR_PAGINA; pintarChips(); pintarPanel(); pintarLista(); guardarURL(); return; }
    const o = e.target.closest('[data-o]');
    if (o) { est.o = o.dataset.o === B.ordenes[0][0] ? undefined : o.dataset.o; abierto = null; pintarChips(); pintarPanel(); pintarLista(); guardarURL(); return; }
    const op = e.target.closest('[data-v]');
    if (op) { est[abierto] = est[abierto] === op.dataset.v ? undefined : op.dataset.v; limite = POR_PAGINA; pintarChips(); pintarPanel(); pintarLista(); guardarURL(); return; }
    if (e.target.closest('[data-mas]')) { limite += POR_PAGINA; pintarLista(); recordar(); }
  });
  caja.addEventListener('click', () => recordar());
  pintarChips(); pintarPanel(); pintarLista();
}

function vPartidas(v, _id, q = new URLSearchParams()) {
  const lasMias = partidas();
  const u = ajustes().lichess, cfg = syncL();
  const filtros = [cfg.ritmos.map(k => RITMOS_L.find(r => r[0] === k)?.[1]).filter(Boolean).join(', '), cfg.puntuadas ? 'solo puntuadas' : 'puntuadas y amistosas', cfg.aperturas ? 'solo tu repertorio' : 'cualquier apertura'].join(' · ');
  v.innerHTML = `
    <div class="cab-vista"><h1>Mis partidas</h1>${lasMias.length ? `<span class="hueco"></span><a class="btn peq" href="#/resumen-partidas">${ico('check', 'peq')} Resumen</a>` : ''}</div>
    ${pestanasPartidas('mias')}
    ${lasMias.length ? '' : `<div class="tarjeta dia vacia"><span class="etq">Aprender de tus partidas</span>
      <h2>Solo las que jugaste pensando</h2>
      <p>Trae de Lichess las partidas que quieras revisar, una a una o eligiéndolas de una lista. La app te guía: tus ideas antes del motor, los momentos clave, tus errores convertidos en ejercicios y la lección que te llevas.</p></div>`}
    ${u ? `<div class="tarjeta sync-l">
        <div class="sync-fila">
          <div class="sync-txt"><b>Lichess · @${esc(u)}</b><small>${cfg.ultima ? 'Última vez: ' + haceCuanto(cfg.ultima) : 'Aún no has traído partidas'}<span class="sync-filtros"> · ${esc(filtros)}</span> · <a href="#/ajustes?ir=lichess">cambiar</a></small></div>
          <div class="sync-acc">
            <a class="btn primario" href="#/importar-partidas">${ico('descargar', 'peq')} Elegir de Lichess</a>
            <button type="button" class="enlace-acc" id="tt-abrir" aria-expanded="false">Traer todas</button>
            <a class="enlace-acc" href="#/importar-partidas?modo=pegar">${ico('mas', 'peq')} Pegar PGN</a>
          </div>
        </div>
        <details class="traer-todas" id="tt-panel"><summary hidden>Traer todas sin elegir</summary>
          <p class="aj-sub">Ritmo</p>${segmento('tt-ritmo', RITMO_ELEGIR, 'todas')}
          <p class="aj-sub">Periodo</p>${segmento('tt-periodo', [['nuevas', 'Las nuevas desde la última vez'], ...PERIODO_ELEGIR], 'nuevas')}
          <p class="aj-sub">Cuáles</p>
          <label class="check"><input type="checkbox" id="tt-rep"${cfg.aperturas ? ' checked' : ''}><span>Solo las de tu repertorio <small>(también las que el rival se salió: esas te enseñan qué preparar)</small></span></label>
          <label class="check"><input type="checkbox" id="tt-punt"${cfg.puntuadas ? ' checked' : ''}><span>Solo puntuadas</span></label>
          <button class="btn" id="traer-l">${ico('descargar', 'peq')} Traerlas todas</button>
          <p class="nota">Lo que marques aquí se queda guardado (es lo mismo que en Ajustes → Lichess). Las que ya tienes no se repiten y las que borraste no vuelven.</p></details></div>`
      : `<a class="tarjeta practicar" href="#/ajustes?ir=lichess">${ico('peon')}<span><b>Traer tus partidas de Lichess</b><small>Escribe tu usuario en Ajustes y podrás elegir tus partidas de Lichess (sin bala)</small></span>${ico('flecha', 'peq')}</a>`}
    <div id="elo-l"></div>
    ${u ? '' : `<div class="fila-btn"><a class="btn peq" href="#/importar-partidas?modo=pegar">${ico('mas', 'peq')} Pegar PGN o enlace</a></div>`}
    ${lasMias.length ? IV.accesos('partidas') + '<div id="bp" class="buscador-p"></div>' : ''}`;
  if (lasMias.length) montarBuscador(v.querySelector('#bp'), buscadorMias(lasMias), q, '#/partidas');
  pintarElo(v.querySelector('#elo-l'));
  v.querySelector('#tt-abrir')?.addEventListener('click', e => {   // «Traer todas»: sus opciones, debajo, solo si las pides
    const panel = v.querySelector('#tt-panel'); panel.open = !panel.open;
    e.currentTarget.setAttribute('aria-expanded', panel.open); e.currentTarget.classList.toggle('on', panel.open);
  });
  v.querySelectorAll('.traer-todas .segmento').forEach(sg => sg.addEventListener('click', e => {
    const b = e.target.closest('[data-k]'); if (!b) return;
    sg.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  }));
  // Los filtros se cambian aquí mismo y se guardan para la próxima vez
  v.querySelector('#tt-rep')?.addEventListener('change', e => guardarSyncL({ aperturas: e.target.checked }));
  v.querySelector('#tt-punt')?.addEventListener('change', e => guardarSyncL({ puntuadas: e.target.checked }));
  v.querySelector('#traer-l')?.addEventListener('click', async e => {
    const b = e.currentTarget, rit = v.querySelector('#tt-ritmo .on').dataset.k, per = v.querySelector('#tt-periodo .on').dataset.k;
    b.disabled = true; b.textContent = 'Trayendo…';
    const r = await traerDeLichess({ ritmos: ritmosDe(rit), desde: per === 'nuevas' ? null : desdeDe(per),
      progreso: x => { if (b.isConnected) b.textContent = `Revisadas ${x.revisadas}…`; } });
    if (r.error) { alert(r.error); b.disabled = false; b.textContent = 'Traerlas todas'; return; }
    aviso(textoTraidas(r));
    if (v.isConnected) pintar(true);
  });
}

// ---------------------------------------------------------------------
//  SINCRONIZAR CON LICHESS: trae tus partidas nuevas, solo las que interesan.
//  Lee tus partidas públicas (no hace falta conectar la cuenta). Filtros en
//  Ajustes → Lichess: ritmos (clasificación oficial de Lichess, «speed»),
//  solo puntuadas, y solo las de tu repertorio (tus 3 primeras jugadas).
//  Lo que no pasa el filtro no se guarda. Una petición cada vez; si Lichess
//  pide esperar (429), se espera un minuto.
// ---------------------------------------------------------------------
const RITMOS_L = [['blitz', 'Blitz', '3 y 5 minutos'], ['rapid', 'Rápidas', '10 a 25 min'], ['classical', 'Clásicas', '30 min o más'], ['correspondence', 'Correspondencia', 'por días'], ['bullet', 'Bala', '1 y 2 minutos'], ['ultraBullet', 'Ultrabala', 'menos de 30 s']];
const SYNC_DEF = { ritmos: ['blitz', 'rapid', 'classical', 'correspondence'], puntuadas: true, aperturas: true, autoAbrir: false, hasta: 0, ultima: null, espera: 0 };
// Sin ninguna línea en el repertorio, «Solo mi repertorio» no tiene sentido: escondería todas las partidas
const hayRepertorio = () => D.lista('repertorio').some(a => a.lineas?.length);
const syncL = () => { const c = { ...SYNC_DEF, ...(ajustes().lichessSync || {}) }; if (!hayRepertorio()) c.aperturas = false; return c; };
const guardarSyncL = cambios => guardarAjustes({ lichessSync: { ...syncL(), ...cambios } });
// Elegir ritmo y periodo (al elegir partidas y al traerlas todas). «Todas» = los ritmos de Ajustes
const RITMO_ELEGIR = [['blitz', 'Blitz'], ['rapid', 'Rápidas'], ['classical', 'Clásicas'], ['todas', 'Todas']];
const PERIODO_ELEGIR = [['30', '30 días'], ['90', '3 meses'], ['todo', 'Todo el historial']];
const ritmosDe = k => (k === 'todas' || !k ? syncL().ritmos : [k]);
const desdeDe = k => (k === 'todo' ? 0 : Date.now() - (+k || 30) * 864e5);
const segmento = (id, opciones, actual) => `<div class="segmento" id="${id}">${opciones.map(([k, t]) => `<button type="button" data-k="${k}" class="${k === actual ? 'on' : ''}">${t}</button>`).join('')}</div>`;
// Una página de partidas de Lichess (las más recientes primero). Una petición cada vez.
async function pedirPartidasL({ u, ritmos, desde = 0, until = null, max = 200, puntuadas = true }) {
  const cfg = syncL();
  if (!u) return { error: 'Escribe tu usuario de Lichess en Ajustes → Lichess.' };
  if (!ritmos.length) return { error: 'No has elegido ningún ritmo en Ajustes → Lichess.' };
  if (!navigator.onLine) return { error: 'Necesitas conexión para traer partidas de Lichess.' };
  if (cfg.espera > Date.now()) return { error: 'Lichess pidió esperar un poco. Prueba dentro de un minuto.' };
  // Con evals/literate/accuracy, si la partida ya está analizada en Lichess, su análisis viene con ella
  const q = new URLSearchParams({ since: String(desde || 0), max: String(max), perfType: ritmos.join(','), moves: 'true', pgnInJson: 'true', opening: 'true', clocks: 'true', division: 'true', evals: 'true', literate: 'true', accuracy: 'true' });
  // Las amistosas se piden también y se apartan aquí: así se puede decir cuántas se han ocultado
  if (until) q.set('until', String(until));
  try {
    const resp = await fetch(`https://lichess.org/api/games/user/${encodeURIComponent(u)}?${q}`, { headers: { Accept: 'application/x-ndjson' } });
    if (resp.status === 429) { await guardarSyncL({ espera: Date.now() + 61000 }); return { error: 'Lichess pide esperar un minuto antes de volver a pedir partidas.' }; }
    if (resp.status === 404) return { error: `Lichess no encuentra al usuario «${u}».` };
    if (!resp.ok) return { error: `Lichess respondió con un error (${resp.status}). Prueba más tarde.` };
    const crudos = (await resp.text()).split('\n').filter(Boolean).map(l => JSON.parse(l));
    const validas = crudos.filter(g => (g.variant || 'standard') === 'standard' && ritmos.includes(g.speed));
    const juegos = validas.filter(g => !puntuadas || g.rated);
    const viejo = Math.min(...crudos.map(g => g.createdAt || Infinity));
    return { juegos, crudos: crudos.length, oldest: isFinite(viejo) ? viejo : null, amistosas: validas.length - juegos.length };
  } catch { return { error: 'No se ha podido hablar con Lichess. Prueba más tarde.' }; }
}
// El criterio único de «es de tu repertorio» (con transposiciones): ver PA.esDeMiRepertorio
// (ej: la partida ya leída, o su PGN: las posiciones solo se calculan si hacen falta)
const esDeMiRep = (sanes, color, ej) => PA.esDeMiRepertorio(sanes, color, aperturas(), leerRO, () => (typeof ej === 'string' ? leerPgn(ej) : ej)?.jugadas.map(j => j.fen));
// ¿Cómo encaja una partida con tu repertorio? (para la lista de elegir y para filtrar)
function encajeL(fila, sanes) {
  if (!fila.color || !sanes.length) return { sigue: false, txt: 'Fuera de tu repertorio', cls: 'fuera' };
  const ej = leerPgn(fila.pgn);
  if (!esDeMiRep(sanes, fila.color, ej)) return { sigue: false, txt: 'Fuera de tu repertorio', cls: 'fuera' };
  const rep = ej ? repDePartida(fila, ej) : null;
  const j = rep && ej.jugadas[rep.ply] ? etiquetaJ(ej, rep.ply) : '';
  if (rep?.estado === 'rival') return { sigue: true, txt: rep.ply < 6 ? `Respuesta sin preparar: ${j}` : `El rival se salió: ${j}`, cls: 'rival' };
  if (rep?.estado === 'yo') return { sigue: true, txt: `Te saliste: ${j}`, cls: 'yo' };
  return { sigue: true, txt: 'De tu repertorio', cls: 'rep' };
}
let trayendoL = null;
//  Traer TODAS (sin elegir): ritmo y periodo elegidos; sin «desde», las nuevas desde la última vez
function traerDeLichess(op = {}) { return trayendoL || (trayendoL = traerDeLichess_(op).finally(() => { trayendoL = null; })); }
async function traerDeLichess_({ desde = null, ritmos = null, progreso = () => {} } = {}) {
  const u = (ajustes().lichess || '').trim(), cfg = syncL();
  const inicio = desde ?? (cfg.hasta ? cfg.hasta + 1 : Date.now() - 30 * 864e5);
  const r = { nuevas: 0, yaEstaban: 0, otras: 0, revisadas: 0, amistosas: 0 };
  let hasta = cfg.hasta || 0, until = null;
  for (let pagina = 0; pagina < 25; pagina++) {   // como mucho 25 × 200 partidas por vez
    const x = await pedirPartidasL({ u, ritmos: ritmos || cfg.ritmos, desde: inicio, until, puntuadas: cfg.puntuadas });
    if (x.error) return { ...r, error: x.error };
    for (const g of x.juegos) {
      r.revisadas++;
      hasta = Math.max(hasta, g.createdAt || 0);
      const fila = PA.filaDeLichess(g, u), sanes = (g.moves || '').split(' ').filter(Boolean);
      if (!fila || !fila.color || !sanes.length || (cfg.aperturas && !esDeMiRep(sanes, fila.color, fila.pgn))) { r.otras++; continue; }
      const y = await guardarPartida(fila, { revivir: false });
      y.nueva ? r.nuevas++ : r.yaEstaban++;
    }
    r.amistosas += x.amistosas || 0;
    progreso(r);
    if (x.crudos < 200 || !x.oldest) break;
    until = x.oldest - 1;   // quedan más: seguir hacia atrás
  }
  await guardarSyncL({ hasta, ultima: new Date().toISOString(), espera: 0 });
  return r;
}
const textoTraidas = r => r.error ? r.error
  : (r.nuevas ? `${r.nuevas} ${r.nuevas === 1 ? 'partida nueva' : 'partidas nuevas'} de Lichess${r.otras ? ` (${r.otras} de otras aperturas, sin traer)` : ''}`
  : r.revisadas ? `Ninguna partida nueva${syncL().aperturas ? ' de tu repertorio' : ''} (${r.revisadas} ${r.revisadas === 1 ? 'revisada' : 'revisadas'})` : 'No hay partidas nuevas en Lichess')
  + (r.amistosas ? `. ${r.amistosas} ${r.amistosas === 1 ? 'amistosa sin traer' : 'amistosas sin traer'}: tienes «Solo puntuadas»` : '');
// Al abrir la app (solo si lo activas en Ajustes), como mucho cada 3 horas
async function traerAlAbrir() {
  const cfg = syncL();
  if (!cfg.autoAbrir || !ajustes().lichess || (cfg.ultima && Date.now() - new Date(cfg.ultima) < 3 * 3600e3)) return;
  const r = await traerDeLichess();
  if (r.nuevas) { aviso(textoTraidas(r)); if (/^#\/(partidas|inicio)?$/.test(location.hash || '#/')) pintar(true); }
}

// Tu Elo en Lichess (público), el mismo para Partidas y Mi progreso: el historial de cada ritmo
// (rating-history) y tu Elo de ahora con su «?» si es provisional (el perfil). Lichess escribe
// los ritmos a su manera («blitz», antes «Blitz»): se comparan siempre en minúsculas.
// Se guarda 6 horas en este dispositivo para verlo sin conexión.
const ritmoIgual = (a, b) => String(a || '').toLowerCase() === String(b || '').toLowerCase();
const NOMBRE_RITMO = { blitz: 'Blitz', rapid: 'Rápidas', classical: 'Clásicas', correspondence: 'Correspondencia', bullet: 'Bala', ultrabullet: 'Ultrabala' };
const nombreRitmo = k => NOMBRE_RITMO[String(k).toLowerCase()] || k;
const RITMOS_ELO = ['rapid', 'blitz', 'classical'];   // sin bala
let pidiendoElo = null;
async function datosElo(u, { fresco = false } = {}) {
  const k = 'mdp-elo-' + u.toLowerCase();
  let c = null;
  try { c = JSON.parse(localStorage.getItem(k) || 'null'); } catch { /* sin almacenamiento */ }
  if (c && !Array.isArray(c.h)) c = null;   // copias de versiones anteriores
  if (c && c.p && !fresco && Date.now() - c.t < 6 * 3600e3) return c;
  if (!navigator.onLine) return c ? { ...c, viejo: true } : { error: 'sin conexión' };
  pidiendoElo = pidiendoElo || (async () => {
    try {
      const [rh, rp] = await Promise.all([
        fetch(`https://lichess.org/api/user/${encodeURIComponent(u)}/rating-history`, { headers: { Accept: 'application/json' } }),
        fetch(`https://lichess.org/api/user/${encodeURIComponent(u)}`, { headers: { Accept: 'application/json' } })]);
      if (rh.status === 404 || rp.status === 404) return { error: `Lichess no encuentra al usuario «${u}». Revísalo en Ajustes → Lichess.` };
      if (!rh.ok) return c ? { ...c, viejo: true } : { error: `Lichess respondió con un error (${rh.status}).` };
      const h = await rh.json();
      if (!Array.isArray(h)) return c ? { ...c, viejo: true } : { error: 'Lichess ha contestado algo inesperado.' };
      const perfs = rp.ok ? ((await rp.json()).perfs || {}) : (c?.p || {});
      const p = {};
      for (const [nom, x] of Object.entries(perfs)) if (x && x.rating) p[nom.toLowerCase()] = { r: x.rating, prov: !!x.prov, n: x.games || 0 };
      // Lichess puede contestar el historial vacío a la app (aunque a ti, con tu sesión, te lo da):
      // entonces la gráfica se hace con tus partidas (historialDePartidas) y se guarda la última que hubo
      const conPuntos = x => RITMOS_ELO.some(r => (x || []).find(y => ritmoIgual(y.name, r))?.points?.length);
      const datos = conPuntos(h) ? { t: Date.now(), h, p, hDe: 'lichess' }
        : { t: Date.now(), h: c?.h || [], p, hDe: c?.hDe === 'partidas' ? 'partidas' : null, hViejo: true };
      try { localStorage.setItem(k, JSON.stringify(datos)); } catch { /* sin almacenamiento */ }
      return datos;
    } catch { return c ? { ...c, viejo: true } : { error: 'No se ha podido hablar con Lichess.' }; }
    finally { setTimeout(() => { pidiendoElo = null; }, 0); }
  })();
  return pidiendoElo;
}
// (6.25.0) Tu Elo de Lichess más bajo entre rápidas y blitz (para «Jugar mis líneas»), de lo ya guardado;
// si aún no está, lo pide para la próxima vez
const eloLichessBajo = () => eloLichess('bajo');
function eloLichess(cual) {
  const u = (ajustes().lichess || '').trim(); if (!u) return null;
  let d = null; try { d = JSON.parse(localStorage.getItem('mdp-elo-' + u.toLowerCase()) || 'null'); } catch { /* sin almacenamiento */ }
  if (!d?.p) { if (navigator.onLine) datosElo(u).catch(() => {}); return null; }
  const rs = ['rapid', 'blitz'].map(r => eloAhora({ h: Array.isArray(d.h) ? d.h : [], p: d.p }, r)?.r).filter(Boolean);
  return rs.length ? Math[cual === 'alto' ? 'max' : 'min'](...rs) : null;
}
// (6.35.0) Los ejercicios del repaso, según tu Elo (Ajustes → Entrenamiento): 'alto' o 'bajo' entre rápidas y blitz, o 'mezcla'.
// Sin Elo de Lichess, mezclados como siempre. Lo que no lleva nivel (líneas, fichas, clase, tus partidas) cuenta como de tu nivel
function nivelParaTanda() {
  const cual = ajustes().nivelEj, elo = cual === 'mezcla' ? null : eloLichess(cual === 'bajo' ? 'bajo' : 'alto'); if (!elo) return null;
  return t => { const x = t.tipo === 'ejemplo' && nivelEj(D.obtener('ejemplos', t.ref_id)); return x ? NV.tramoNivel(x.n, elo) : 's'; };
}
// Los puntos de un ritmo ([año, mes 0-11, día, Elo]) y tu Elo de ahora con su «?»
const puntosElo = (d, ritmo) => (d.h.find(x => ritmoIgual(x.name, ritmo))?.points || []);
function eloAhora(d, ritmo) {
  const x = d.p?.[String(ritmo).toLowerCase()], ps = puntosElo(d, ritmo);
  const r = (x && x.n > 0 ? x.r : null) ?? ps.at(-1)?.[3];
  return r ? { r, prov: !!x?.prov, txt: `${r}${x?.prov ? '?' : ''}` } : null;
}
// La gráfica sin el historial de Lichess: tus partidas puntuadas del último año (rápidas, blitz y
// clásicas) traen tu Elo y lo que ganaste o perdiste en cada una; se queda el último de cada día.
// Lichess las manda a unas 20 por segundo: como mucho 300 (unos 15 s), y se guarda 6 horas.
let pidiendoHist = null;
async function historialDePartidas(u, datos) {
  if (datos.hDe === 'lichess' || !navigator.onLine) return datos;
  pidiendoHist = pidiendoHist || (async () => {
    try {
      const q = new URLSearchParams({ since: String(Date.now() - 365 * 864e5), max: '300', rated: 'true', perfType: RITMOS_ELO.join(','),
        moves: 'false', pgnInJson: 'false', tags: 'false', clocks: 'false', evals: 'false', opening: 'false' });
      const r = await fetch(`https://lichess.org/api/games/user/${encodeURIComponent(u)}?${q}`, { headers: { Accept: 'application/x-ndjson' } });
      if (!r.ok) return datos;
      const yo = u.toLowerCase(), porRitmo = new Map();
      for (const l of (await r.text()).split('\n')) {
        if (!l.trim()) continue;
        let g; try { g = JSON.parse(l); } catch { continue; }
        const c = (g.players?.white?.user?.name || '').toLowerCase() === yo ? 'white' : (g.players?.black?.user?.name || '').toLowerCase() === yo ? 'black' : null;
        const j = c && g.players[c];
        if (!j?.rating || !g.createdAt || (g.variant || 'standard') !== 'standard') continue;
        const f = new Date(g.lastMoveAt || g.createdAt), dia = `${f.getFullYear()}-${f.getMonth()}-${f.getDate()}`;
        if (!porRitmo.has(g.speed)) porRitmo.set(g.speed, new Map());
        const m = porRitmo.get(g.speed);
        if (!m.has(dia)) m.set(dia, [f.getFullYear(), f.getMonth(), f.getDate(), j.rating + (j.ratingDiff || 0)]);   // llegan de la más nueva a la más vieja
      }
      if (!porRitmo.size) return datos;
      const h = [...porRitmo].map(([name, m]) => ({ name, points: [...m.values()].sort((a, b) => new Date(a[0], a[1], a[2]) - new Date(b[0], b[1], b[2])) }));
      const nuevo = { ...datos, h, hDe: 'partidas', hViejo: false };
      try { localStorage.setItem('mdp-elo-' + yo, JSON.stringify(nuevo)); } catch { /* sin almacenamiento */ }
      return nuevo;
    } catch { return datos; }
    finally { setTimeout(() => { pidiendoHist = null; }, 0); }
  })();
  return pidiendoHist;
}
// Tu Elo en Partidas: una casilla por ritmo (número grande, centrado) y, debajo, una gráfica ancha
// del último año con una línea por ritmo, solo si hay al menos 5 puntos. Si Lichess no da el
// historial, la gráfica se hace con tus partidas puntuadas (historialDePartidas) y se repinta.
async function pintarElo(caja) {
  const u = (ajustes().lichess || '').trim();
  if (!u || !caja) return;
  let datos = await datosElo(u);
  if (!caja.isConnected) return;
  if (datos.error) { caja.innerHTML = `<p class="nota">Tu Elo de Lichess no ha llegado: ${esc(datos.error)}</p>`; return; }
  pintarEloCon(caja, u, datos);
  if (datos.hDe !== 'lichess' && (datos.hViejo || datos.hDe !== 'partidas')) {
    datos = await historialDePartidas(u, datos);
    if (caja.isConnected) pintarEloCon(caja, u, datos);
  }
}
function pintarEloCon(caja, u, datos) {
  const desde = Date.now() - 365 * 864e5, hace30 = Date.now() - 30 * 864e5;
  const ritmos = RITMOS_ELO.filter(k => syncL().ritmos.some(r => ritmoIgual(r, k)));
  const series = ritmos.map(k => {
    const ps = puntosElo(datos, k).map(([y, m, d, r]) => [new Date(y, m, d).getTime(), r]);
    const ahora = eloAhora(datos, k);
    const antes = [...ps].reverse().find(([t]) => t <= hace30);
    return { k, ps, ahora, dif: ahora && antes ? ahora.r - antes[1] : null, anio: ps.filter(([t]) => t >= desde) };
  }).filter(x => x.ahora || x.ps.length);
  if (!series.length) { caja.innerHTML = ''; return; }
  const casillas = series.map(x => `<div class="elo-cas r-${x.k}">
      <span class="elo-cas-t"><i class="elo-pt"></i>${esc(nombreRitmo(x.k))}</span>
      <b>${x.ahora?.r ?? x.ps.at(-1)[1]}</b>
      <small>${x.ahora?.prov ? 'provisional' : x.dif === null ? (x.ps.length ? 'sin partidas hace un mes' : 'Elo actual') : x.dif === 0 ? 'igual que hace 30 días'
        : `<span class="${x.dif > 0 ? 'ok' : 'ko'}">${x.dif > 0 ? '+' : '−'}${Math.abs(x.dif)}</span> en 30 días`}</small></div>`).join('');
  const conLinea = series.filter(x => x.anio.length >= 2);
  const total = conLinea.reduce((n, x) => n + x.anio.length, 0);
  caja.innerHTML = `<h3 class="sec">Tu Elo en Lichess <small>@${esc(u)}</small></h3>
    <div class="tarjeta elo2">
      <div class="elo-casillas">${casillas}</div>
      ${total >= 5 ? graficaElo(conLinea, desde) : ''}
    </div>`;
  activarGraficaElo(caja);
}
function graficaElo(series, desdeAnio) {
  // el eje empieza en tu primer punto del año (si empezaste a jugar hace poco, no queda medio vacío)
  const primero = Math.min(...series.map(x => x.anio[0][0])), hasta = Date.now();
  const desde = Math.max(desdeAnio, primero - (hasta - primero) * 0.03), todos = series.flatMap(x => x.anio.map(p => p[1]));
  const pad = Math.max(10, Math.round((Math.max(...todos) - Math.min(...todos)) * 0.12));
  const lo = Math.floor((Math.min(...todos) - pad) / 50) * 50, hi = Math.ceil((Math.max(...todos) + pad) / 50) * 50;
  const X = t => (t - desde) / (hasta - desde) * 100, Y = r => 100 - (r - lo) / (hi - lo) * 100;
  const medio = Math.round((lo + hi) / 2 / 50) * 50;
  const mes = t => new Date(t).toLocaleDateString('es-ES', { month: 'short', year: '2-digit' }).replace('.', '');
  const datosJs = series.map(x => ({ k: x.k, n: nombreRitmo(x.k), p: x.anio.map(([t, r]) => [+X(t).toFixed(2), +Y(r).toFixed(2), t, r]) }));
  return `<div class="elo-graf" data-series='${esc(JSON.stringify(datosJs))}'>
      <div class="eg-plano" role="img" aria-label="Tu Elo en el último año">
        <span class="gl-y" style="top:0">${hi}</span><span class="gl-y" style="top:${Y(medio)}%">${medio}</span><span class="gl-y" style="top:100%">${lo}</span>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none"><line x1="0" x2="100" y1="${Y(medio)}" y2="${Y(medio)}" class="gl-rejilla"/>
          ${series.map(x => `<path class="eg-trazo r-${x.k}" d="${x.anio.map(([t, r], i) => `${i ? 'L' : 'M'}${X(t).toFixed(2)},${Y(r).toFixed(2)}`).join(' ')}"/>`).join('')}</svg>
        ${series.map(x => `<i class="eg-fin r-${x.k}" style="left:${X(x.anio.at(-1)[0])}%;top:${Y(x.anio.at(-1)[1])}%"></i>`).join('')}
        <i class="gl-cruz" hidden></i>${series.map(x => `<i class="eg-sel r-${x.k}" data-k="${x.k}" hidden></i>`).join('')}
      </div>
      <div class="gb-eje eg-eje"><span>${mes(desde)}</span><span>hoy</span></div>
      <p class="eg-info">Toca la gráfica para ver tu Elo de un día.</p>
    </div>`;
}
function activarGraficaElo(caja) {
  const g = caja.querySelector('.elo-graf'); if (!g) return;
  const series = JSON.parse(g.dataset.series), plano = g.querySelector('.eg-plano'), cruz = g.querySelector('.gl-cruz'), info = g.querySelector('.eg-info');
  const mover = e => {
    const r = plano.getBoundingClientRect(), x = Math.min(100, Math.max(0, (e.clientX - r.left) / r.width * 100));
    // el punto más cercano de todas las líneas da el día; de cada ritmo, su Elo de ese día (el último que tenía)
    const cerca = series.flatMap(s => s.p).reduce((a, b) => (Math.abs(b[0] - x) < Math.abs(a[0] - x) ? b : a));
    cruz.hidden = false; cruz.style.left = cerca[0] + '%';
    const partes = [];
    for (const s of series) {
      const sel = g.querySelector(`.eg-sel[data-k="${s.k}"]`), p = [...s.p].reverse().find(q => q[2] <= cerca[2]);
      sel.hidden = !p; if (!p) continue;
      sel.style.left = cerca[0] + '%'; sel.style.top = p[1] + '%';
      partes.push(`${series.length > 1 ? s.n + ' ' : ''}<b>${p[3]}</b>`);
    }
    info.innerHTML = `${new Date(cerca[2]).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })}: ${partes.join(' · ')}`;
  };
  plano.addEventListener('pointermove', mover); plano.addEventListener('pointerdown', mover);
}

// Guardar partidas nuevas sin duplicar: el id sale del id de Lichess
// revivir: false (sincronización automática) → una partida que borraste no vuelve sola
async function guardarPartida(fila, { revivir = true } = {}) {
  const datos = { ...fila };
  delete datos.blancas; delete datos.negras; delete datos.rated; delete datos.jugadas; delete datos.analisisL;
  // Si ya estaba analizada en Lichess, el análisis entra con ella (sin pulsar «Traer el análisis»)
  if (fila.analisisL && !datos.analisis) {
    const an = analisisDeTexto(fila.analisisL.texto, leerPgn(datos.pgn), fila.analisisL.prec, fila.analisisL.extra);
    if (an.analisis) { datos.analisis = an.analisis; datos.analizada = true; }
  }
  if (datos.lichess_id) {
    const id = await idDeterminista(`${usuario.id}:partida:${datos.lichess_id}`);
    const previa = D.obtenerAunBorrado('partidas', id);
    if (previa && (!previa.borrado_en || !revivir)) {
      // Ya la tenías: si le faltaba el análisis y ahora Lichess lo da, se le añade (sin tocar nada más)
      if (!previa.borrado_en && !previa.analisis && datos.analisis) { previa.analisis = datos.analisis; previa.analizada = true; await D.guardar('partidas', previa); }
      // …y si lo tenías de una versión anterior, sin la ventaja ni el reloj de cada jugada, se le añaden
      else if (!previa.borrado_en && datos.analisis && faltaVentaja(previa)) await ponerVentaja(previa, datos.analisis);
      return { fila: previa, nueva: false };
    }
    return { fila: await D.guardar('partidas', Object.assign(previa || {}, datos, { id, borrado_en: null })), nueva: true };
  }
  return { fila: await D.guardar('partidas', datos), nueva: true };
}

// ---------------------------------------------------------------------
//  PARTIDAS MODELO: partidas de grandes jugadores para estudiar.
//  Misma tabla que las tuyas (clase 'modelo'); el PGN se guarda con su
//  cabecera (jugadores, torneo, fecha). Sus momentos críticos son
//  «momentos» normales: preguntas «¿qué jugarías?» que entran en tus tandas.
// ---------------------------------------------------------------------
const cabecerasPgn = pgn => Object.fromEntries([...String(pgn || '').matchAll(/\[(\w+)\s+"([^"]*)"\]/g)].map(m => [m[1], m[2]]));
const anioPgn = c => (String(c.Date || c.EventDate || '').match(/^(\d{4})/) || [])[1] || '';
function tituloModelo(p) {
  const c = cabecerasPgn(p.pgn);
  return c.White || c.Black ? `${c.White || '?'} – ${c.Black || '?'}` : (p.rival || 'Partida modelo');
}
// Lo mismo con sus títulos, en texto («GM Magnus Carlsen – GM Hikaru Nakamura»). Para enviar a Lichess o buscar, tituloModelo
function nombresModelo(p) {
  const c = cabecerasPgn(p.pgn), uno = q => [verTitulo(tituloDe(c, q)), c[q] || '?'].filter(Boolean).join(' ');
  return c.White || c.Black ? `${uno('White')} – ${uno('Black')}` : (p.rival || 'Partida modelo');
}
// Completa los títulos que faltan en las partidas modelo (los que no están en titulos.js), con la lista de la FIDE en
// Lichess. Nunca cambia uno que ya esté puesto; cada nombre se pregunta una sola vez en cada dispositivo.
let completando = false;
async function completarTitulos() {
  if (completando) return; completando = true;
  try {
    for (const p of modelos()) {   // (6.25.1) Kovacevic – Seirawan, 1980: es Vlatko, no Vladimir
      if (!/\[White "Vladimir Kovacevic"\]/.test(p.pgn || '') || !/\[Black "Yasser Seirawan"\]/.test(p.pgn)) continue;
      const bien = t => (t ? t.replace('Vladimir Kovacevic', 'Vlatko Kovačević') : t);
      await D.guardar('partidas', { ...p, pgn: bien(p.pgn), rival: bien(p.rival) });
    }
    const sabidos = JSON.parse(localStorage.getItem('mdp-titulos') || '{}');
    let preguntas = 0, puestos = 0;
    for (const { id } of modelos()) for (const q of ['White', 'Black']) {
      const c = cabecerasPgn(D.obtener('partidas', id)?.pgn), n = c[q];
      if (!n || tituloDe(c, q) || editando) continue;
      if (sabidos[n] == null) {
        if (!D.hayRed() || preguntas >= 20) continue;
        if (preguntas++) await new Promise(r => setTimeout(r, 1000));   // con calma: Lichess lo pide
        const t = await buscarTitulo(n, c);
        if (t == null) return;   // sin respuesta: otro día
        sabidos[n] = t; localStorage.setItem('mdp-titulos', JSON.stringify(sabidos));
      }
      const p = D.obtener('partidas', id);
      if (!sabidos[n] || !p || p.borrado_en || editando || tituloDe(cabecerasPgn(p.pgn), q)) continue;
      await D.guardar('partidas', { ...p, pgn: ponerTitulo(p.pgn, q, sabidos[n]) }); puestos++;
    }
    if (puestos && !editando && /^#\/(modelos|partida\/)/.test(location.hash)) pintar(true);
  } finally { completando = false; }
}
function subtituloModelo(p) {
  const c = cabecerasPgn(p.pgn);
  return [c.Event && c.Event !== '?' ? c.Event : '', anioPgn(c), c.Result && c.Result !== '*' ? c.Result : '', p.apertura].filter(Boolean).join(' · ');
}
// La fuente es texto libre; los códigos de tu bibliografía que aparezcan en ella se enlazan
function fuenteHtml(texto) {
  if (!texto) return '';
  const cods = [...new Set((String(texto).match(/\b[A-Za-zÀ-ÿ]{1,3}\d{2}\b/g) || []).filter(c => F.libroPorCodigo(c)))];
  const url = String(texto).match(/https?:\/\/\S+/);
  return `<p class="fuente-modelo"><small>Fuente</small> ${esc(texto)}${url ? ` <a href="${esc(url[0])}" target="_blank" rel="noopener">${ico('externo', 'peq')}</a>` : ''}</p>
    ${cods.length ? `<div class="chips">${chipsLibros(cods.map(c => F.libroPorCodigo(c)))}</div>` : ''}`;
}
const pestanasPartidas = actual => `<div class="segmento pestanas-p"><a href="#/partidas" class="${actual === 'mias' ? 'on' : ''}">Lichess</a><a href="#/motor-partidas" class="${actual === 'motor' ? 'on' : ''}">Stockfish</a><a href="#/modelos" class="${actual === 'modelos' ? 'on' : ''}">Modelo</a></div>`;
// ⭐ Favoritas: un toque marca o desmarca (en las tres listas y en la partida). Arriba del todo.
const estrella = p => `<span class="estrella${p.favorita ? ' on' : ''}" role="button" tabindex="0" data-fav="${p.id}" aria-pressed="${!!p.favorita}" aria-label="${p.favorita ? 'Quitar de favoritas' : 'Marcar como favorita'}">${ico('estrella', 'peq')}</span>`;
const FILTRO_FAV = { k: 'fav', t: '⭐ Favoritas', ops: [['si', 'Solo favoritas']], pasa: p => !!p.favorita };
async function alternarFavorita(id, el) {
  const p = D.obtener('partidas', id); if (!p) return;
  p.favorita = !p.favorita;
  await D.guardar('partidas', p);
  document.querySelectorAll(`[data-fav="${CSS.escape(id)}"]`).forEach(x => { x.classList.toggle('on', p.favorita); x.setAttribute('aria-pressed', p.favorita); x.setAttribute('aria-label', p.favorita ? 'Quitar de favoritas' : 'Marcar como favorita'); });
  aviso(p.favorita ? '⭐ Favorita: sale arriba del todo' : 'Quitada de favoritas');
  void el;
}

// La lista «Contra el motor»: tus partidas contra Stockfish (las prácticas no van aquí)
function filaMotor(p) {
  const res = PA.miResultado(p), j = p.juego || {}, a = j.ayudas || {};
  const ayudas = [a.pistas && `${a.pistas} ${a.pistas === 1 ? 'pista' : 'pistas'}`, a.deshechas?.length && `${a.deshechas.length} ${a.deshechas.length === 1 ? 'deshecha' : 'deshechas'}`].filter(Boolean).join(' · ');
  const el = J.eloDe(p), dif = el ? el.despues - (el.antes ?? 0) : 0;
  return `<a class="fila-c" href="#/partida/${p.id}"><span class="res-punto ${CLASE_RES[res] || ''}" title="${PA.TEXTO_RESULTADO[res] || ''}"></span>
    <span class="fila-txt"><b>${p.color === 'white' ? '♔' : '♚'} Stockfish <small>(${p.elo_rival})</small>${j.modo === 'mielo' ? ' <small class="chip-rep">Mi Elo</small>' : ''}${j.amistosa ? ' <small class="chip-rep">Amistosa</small>' : ''}</b>
      <small>${[p.fecha ? fechaLarga(p.fecha) : '', j.ritmo, j.freestyle ? `posición ${j.freestyle.n}` : p.apertura].filter(Boolean).map(esc).join(' · ')}</small>
      <small class="sig"><span class="sig-txt">${el ? (el.antes == null ? `Elo ${el.despues}${el.prov ? '?' : ''} (tu primera)` : `Elo ${el.antes} → ${el.despues}${el.prov ? '?' : ''} (${dif >= 0 ? '+' : '−'}${Math.abs(dif)})`) : j.amistosa ? 'amistosa · no contó' : esc(ayudas ? ayudas + ' · no contó' : 'no contó')}${a.barra ? ` · barra ${a.barra}` : ''}</span>${insigniaAnalisis(p)}</small></span>
    ${estrella(p)}${ico('flecha', 'peq')}</a>`;
}
function buscadorMotor(lista) {
  return {
    titulo: 'partidas', lista,
    filtros: [
      FILTRO_FAV,
      { k: 'c', t: 'Color', ops: [['white', 'Blancas'], ['black', 'Negras']], pasa: (p, x) => p.color === x },
      { k: 'r', t: 'Resultado', ops: [['victoria', 'Victorias'], ['tablas', 'Tablas'], ['derrota', 'Derrotas']], pasa: (p, x) => PA.miResultado(p) === x },
      { k: 'te', t: 'Temporada', ops: J.temporadas().map(x => [String(x.n), J.nombreTemporada(x.n)]), pasa: (p, x) => String(p.juego?.temporada || 1) === x },
      { k: 'el', t: 'Rival', ops: [['a', 'Hasta 1000'], ['b', '1000–1399'], ['c', '1400–1799'], ['d', '1800 o más']], pasa: (p, x) => ({ a: p.elo_rival < 1000, b: p.elo_rival >= 1000 && p.elo_rival < 1400, c: p.elo_rival >= 1400 && p.elo_rival < 1800, d: p.elo_rival >= 1800 })[x] },
      { k: 'ay', t: 'Ayudas', ops: [['sin', 'Sin ayudas (contaron)'], ['con', 'Con ayudas'], ['am', 'Amistosas']], pasa: (p, x) => (x === 'am' ? !!p.juego?.amistosa : !p.juego?.amistosa && (x === 'sin') === !!p.juego?.cuenta) },
      { k: 'an', t: 'Análisis', ops: [['graves', 'Con errores graves'], ['limpias', 'Sin errores graves']], pasa: (p, x) => (x === 'graves' ? graves(p) > 0 : graves(p) === 0) },
    ],
    ordenes: [['fecha', 'Más recientes', (a, b) => String(b.juego?.fin || '').localeCompare(String(a.juego?.fin || ''))],
      ['elo', 'Rival más fuerte', (a, b) => (b.elo_rival || 0) - (a.elo_rival || 0)]],
    resumen: l => { const pts = l.map(puntosDe).filter(x => x !== undefined);
      return [cuantasTxt(l.length), pts.length ? `${Math.round(pts.reduce((a, b) => a + b, 0) / pts.length * 100)} % de los puntos` : ''].filter(Boolean).join(' · '); },
    fila: filaMotor,
  };
}
function vPartidasMotor(v, _id, q = new URLSearchParams()) {
  const ls = partidasMotor(), curso = J.enCurso(), fs = J.variante() === 'freestyle';
  v.innerHTML = `
    <div class="cab-vista"><h1>Contra Stockfish</h1><span class="hueco"></span><a class="btn peq primario" href="#/jugar">${ico('motor', 'peq')} Jugar</a></div>
    ${pestanasPartidas('motor')}
    ${selectorVariante()}
    ${curso ? `<a class="tarjeta practicar" href="#/jugar/partida">${ico('motor')}<span><b>Tienes una partida a medias</b><small>Contra Stockfish ${curso.elo} · ${esc(curso.tc)}: sigue donde lo dejaste</small></span>${ico('flecha', 'peq')}</a>` : ''}
    ${ls.length ? `<p class="nota">Tu Elo ${fs ? 'en Freestyle' : 'contra Stockfish'}: <b>${J.eloTxt()}</b> · ${esc(J.nombreTemporada(J.temporadaActual()))} · <a href="#/progreso?tab=motor">ver tu progreso</a></p>${fs ? '' : IV.accesos('motor')}<div id="bp" class="buscador-p"></div>`
      : fs ? `<div class="tarjeta dia vacia"><span class="etq">Freestyle</span><h2>Aún no has jugado al Freestyle</h2>
        <p>Las piezas, barajadas: una de las 960 posiciones, y a pensar desde la primera jugada. Tiene su propio Elo, que empieza en 800.</p>
        <div class="fila-btn"><a class="btn primario" href="#/jugar">${ico('motor', 'peq')} Jugar al Freestyle</a></div></div>`
      : `<div class="tarjeta dia vacia"><span class="etq">Stockfish 19</span><h2>Juega contra Stockfish</h2>
        <p>Elige su Elo (de 800 a 2400) o juega contra «Mi Elo», con reloj y tiempo humano. Al terminar, Stockfish la analiza aquí mismo, sin red, y tus errores pasan a ejercicios.</p>
        <div class="fila-btn"><a class="btn primario" href="#/jugar">${ico('motor', 'peq')} Jugar contra Stockfish</a></div></div>`}
    <p class="nota">Aquí van las partidas desde la posición inicial. Las prácticas (desde una línea, una posición o la revancha de un error) no van a la lista.</p>`;
  if (ls.length) montarBuscador(v.querySelector('#bp'), buscadorMotor(ls), q, '#/motor-partidas');
  montarSelectorVariante(v, () => pintar(true));
}

// Buscador de partidas modelo: jugador, apertura, tema, época, clase y resultado.
// Con un jugador escrito, el resultado se lee desde él (Carlsen + «Pierde» = las que perdió Carlsen)
// y aparece «Lleva»: con blancas o con negras.
const EPOCAS = [['xix', 'Siglo XIX', 0, 1899], ['xx1', 'De 1900 a 1945', 1900, 1945], ['sov', 'Era soviética (1946–1990)', 1946, 1990], ['ord', 'De 1991 a 2009', 1991, 2009], ['act', 'Actual (desde 2010)', 2010, 9999]];
function buscadorModelos(lista) {
  const cab = new Map(lista.map(p => [p, cabecerasPgn(p.pgn)]));
  const jugadores = [...new Set(lista.flatMap(p => [cab.get(p).White, cab.get(p).Black]).filter(x => x && x !== '?'))].sort((a, b) => a.localeCompare(b));
  // Lado del jugador escrito en esta partida: 'white', 'black' o null
  const lado = (p, t) => { const c = cab.get(p), n = sinAcentos(t); return sinAcentos(c.White).includes(n) ? 'white' : sinAcentos(c.Black).includes(n) ? 'black' : null; };
  const familia = p => String(p.apertura || cab.get(p).Opening || '').split(':')[0].trim();
  const temas = p => { const ids = new Set(momentosDe(p.id).map(m => m.concepto_id).filter(Boolean));
    for (const m of String(p.pgn || '').matchAll(/\[%critico\s+([^\]\s]+)\]/g)) { const e = D.obtener('ejemplos', m[1]); if (e?.concepto_id) ids.add(e.concepto_id); }
    return ids; };
  const epoca = p => { const a = +anioPgn(cab.get(p)); return a ? EPOCAS.find(([, , d, h]) => a >= d && a <= h)?.[0] : null; };
  const fams = [...new Set(lista.map(familia).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const conceptosT = [...new Set(lista.flatMap(p => [...temas(p)]))].map(id => D.obtener('conceptos', id)).filter(Boolean).sort((a, b) => a.titulo.localeCompare(b.titulo));
  const clasesT = [...new Map(lista.flatMap(p => clasesDe(p)).map(k => [k.id, k])).values()].sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)));
  return {
    titulo: 'modelos', lista,
    filtros: [
      FILTRO_FAV,
      { k: 'jg', t: 'Jugador', texto: 'Carlsen, Fischer…', sugerencias: jugadores, ops: [], pasa: () => true, pasaTexto: (p, t) => !!lado(p, t) },
      { k: 'ap', t: 'Apertura', ops: fams.map(f => [f, f]), pasa: (p, x) => familia(p) === x },
      { k: 'te', t: 'Tema', ops: conceptosT.map(c => [c.id, c.titulo]), pasa: (p, x) => temas(p).has(x) },
      { k: 'ep', t: 'Época', ops: EPOCAS.map(([k, t]) => [k, t]), pasa: (p, x) => epoca(p) === x },
      { k: 'cl', t: 'Clase', ops: clasesT.map(k => [k.id, `${k.titulo || 'Clase'} · ${fechaCorta(k.fecha)}`]), pasa: (p, x) => idsClase(p.pgn).includes(x) },
      { k: 're', t: 'Resultado', ops: est => (est.jgt ? [['gana', 'Gana'], ['tablas', 'Tablas'], ['pierde', 'Pierde']] : [['1-0', 'Ganan blancas'], ['1/2-1/2', 'Tablas'], ['0-1', 'Ganan negras']]),
        pasa: (p, x, est = {}) => { const r = cab.get(p).Result;
          if (!est.jgt) return r === x;
          const l = lado(p, est.jgt); if (!l || !r || r === '*') return false;
          return x === 'tablas' ? r === '1/2-1/2' : (x === 'gana') === (r === (l === 'white' ? '1-0' : '0-1')) && r !== '1/2-1/2'; } },
      { k: 'll', t: 'Lleva', visible: est => !!est.jgt, ops: [['white', 'Con blancas'], ['black', 'Con negras']], pasa: (p, x, est = {}) => !est.jgt || lado(p, est.jgt) === x },
    ],
    ordenes: [['nuevas', 'Últimas añadidas', (a, b) => String(b.editado_en || '').localeCompare(String(a.editado_en || ''))],
      ['anio', 'Por año', (a, b) => (+anioPgn(cab.get(a)) || 0) - (+anioPgn(cab.get(b)) || 0)],
      ['jugador', 'Por jugador', (a, b) => String(cab.get(a).White || '').localeCompare(String(cab.get(b).White || ''))]],
    resumen: l => `${l.length} ${l.length === 1 ? 'partida modelo' : 'partidas modelo'}`,
    grupos: l => { const porAnio = (a, b) => (+anioPgn(cab.get(a)) || 9999) - (+anioPgn(cab.get(b)) || 9999);
      return [['Clásicas', l.filter(p => epocaModelo(p) === 'clasica').sort(porAnio)], ['Modernas', l.filter(p => epocaModelo(p) !== 'clasica').sort(porAnio)]]; },
    fila: filaModelo,
  };
}
// Clásicas y modernas: por el año de la partida (antes de 1980, clásica; sin año, moderna).
// Puedes cambiar cualquiera al editarla (una moderna que ya es clásica): se guarda en tus ajustes.
const CORTE_MODERNAS = 1980;
const epocaPorAnio = pgn => { const a = +anioPgn(cabecerasPgn(pgn)); return a && a < CORTE_MODERNAS ? 'clasica' : 'moderna'; };
const epocaModelo = p => ajustes().epocaModelos?.[p.id] || epocaPorAnio(p.pgn);
async function guardarEpocaModelo(id, pgn, epoca) {
  const m = { ...(ajustes().epocaModelos || {}) };
  if (epoca === epocaPorAnio(pgn)) delete m[id]; else m[id] = epoca;
  await guardarAjustes({ epocaModelos: m });
}
function filaModelo(p) {
  const n = momentosDe(p.id).length;
  return `<a class="fila-c" href="#/partida/${p.id}">${ico('libro', 'peq')}<span class="fila-txt"><b>${jugadoresHtml(p, { enlaces: false })}</b>
        <small>${esc(subtituloModelo(p))}</small><small class="sig">${clasesDe(p).map(k => 'Vista en clase · ' + fechaCorta(k.fecha)).concat(n ? [`${n} ${n === 1 ? 'momento crítico' : 'momentos críticos'}`] : clasesDe(p).length ? [] : ['Sin momentos críticos todavía']).join(' · ')}${p.fuente ? ' · ' + esc(p.fuente) : ''}</small></span>${estrella(p)}${ico('flecha', 'peq')}</a>`;
}

function vModelos(v, _id, q = new URLSearchParams()) {
  const ls = modelos();
  v.innerHTML = `
    <div class="cab-vista"><h1>Partidas modelo</h1><span class="hueco"></span><a class="btn peq primario" href="#/editar-modelo/nuevo">${ico('mas', 'peq')} Añadir</a></div>
    ${pestanasPartidas('modelos')}
    ${ls.length ? `<div id="bp" class="buscador-p"></div>`
      : `<div class="tarjeta dia vacia"><span class="etq">Aprender de los maestros</span><h2>Partidas que son lecciones</h2>
        <p>Pega el PGN de una partida de un gran jugador (de un libro, de Lichess, de una base de datos), indica de dónde sale y marca sus momentos críticos. Luego la estudias: la partida avanza y se para en cada momento para preguntarte qué jugarías.</p></div>`}
    <p class="nota">Las partidas modelo no cuentan en tus estadísticas de partidas ni en tu resumen: tienen su propia fila en «Mi progreso».</p>`;
  if (ls.length) montarBuscador(v.querySelector('#bp'), buscadorModelos(ls), q, '#/modelos');
}

function vEditarModelo(v, id) {
  editando = true;
  const nueva = id === 'nuevo';
  const p = nueva ? { clase: 'modelo', origen: 'otro', pgn: '', color: 'white', fuente: '', notas: '', leccion: '' } : D.obtener('partidas', id);
  if (!p || !esModelo(p)) return ir('#/modelos');
  v.innerHTML = `
    <div class="cab-vista"><a href="${nueva ? '#/modelos' : '#/partida/' + p.id}" class="btn-ico">${ico('atras')}</a><h1>${nueva ? 'Nueva partida modelo' : 'Editar partida modelo'}</h1></div>
    <form id="f-modelo" class="form">
      <label>PGN de la partida <small>con su cabecera (White, Black, Event, Date…) si la tiene. Los títulos (GM, IM…) los pone la app; si falta alguno, escríbelo en WhiteTitle o BlackTitle</small>
        <textarea name="pgn" rows="8" required placeholder='[White "Capablanca"]&#10;[Black "Marshall"]&#10;[WhiteTitle "GM"]&#10;[Event "Nueva York"]&#10;[Date "1918.10.23"]&#10;&#10;1. e4 e5 2. Nf3 Nc6 …'>${esc(sinMarcaClase(p.pgn))}</textarea></label>
      ${selectorClases(idsClase(p.pgn))}
      <label>Fuente <small>libro (con su código: «C21, cap. 7»), publicación, base de datos o enlace</small>
        <input name="fuente" value="${esc(p.fuente || '')}" placeholder="C21, cap. 7 · Informant 59 · https://…"></label>
      <label>Estudiarla desde el lado de<select name="color"><option value="white"${p.color !== 'black' ? ' selected' : ''}>Blancas</option><option value="black"${p.color === 'black' ? ' selected' : ''}>Negras</option></select></label>
      <label>Lista <small>clásicas, las de antes de ${CORTE_MODERNAS}; modernas, desde ${CORTE_MODERNAS}. Cámbiala cuando una moderna ya sea clásica</small>
        <select name="epoca"><option value="clasica"${nueva || epocaModelo(p) !== 'clasica' ? '' : ' selected'}>Clásica</option><option value="moderna"${!nueva && epocaModelo(p) !== 'clasica' ? ' selected' : ''}>Moderna</option><option value=""${nueva ? ' selected' : ''}>Según su año</option></select></label>
      <label>Por qué estudiarla <small>contexto, planes, qué enseña</small><textarea name="notas" rows="4">${esc(p.notas || '')}</textarea></label>
      <label>La lección <small>en una frase</small><input name="leccion" value="${esc(p.leccion || '')}"></label>
      <div class="botones"><button class="btn primario">Guardar</button>
        ${nueva ? '' : `<button type="button" class="btn peligro" id="m-borrar">${ico('borrar', 'peq')}</button>`}</div>
    </form>`;
  const f = v.querySelector('#f-modelo');
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const texto = conMarcasClase(f.pgn.value.trim(), clasesElegidas(v));
    const [una] = PA.separarPgn(texto);
    const ej = una && leerPgn(texto);
    if (!ej || !ej.jugadas.length) return alert('No se puede leer ese PGN. Comprueba que las jugadas son legales.');
    if (!nueva && sinMarcaClase(p.pgn) !== sinMarcaClase(texto) && momentosDe(p.id).length && !confirm('Has cambiado las jugadas. Los momentos críticos guardan su número de jugada: revísalos después. ¿Guardar?')) return;
    const c = una.cab, fecha = String(c.Date || '').replace(/\./g, '-');
    Object.assign(p, {
      clase: 'modelo', origen: p.origen || 'otro', pgn: texto, color: f.color.value,
      fuente: f.fuente.value.trim() || null, notas: f.notas.value.trim() || null, leccion: f.leccion.value.trim() || null,
      rival: [c.White, c.Black].filter(Boolean).join(' – ') || null, fecha: /^\d{4}-\d{2}-\d{2}$/.test(fecha) ? fecha : null,
      resultado: ['1-0', '0-1', '1/2-1/2'].includes(c.Result) ? c.Result : null, apertura: c.Opening || c.ECO || null,
    });
    const fila = await D.guardar('partidas', p);
    await guardarEpocaModelo(fila.id, texto, f.epoca.value || epocaPorAnio(texto));
    editando = false;
    aviso('Partida modelo guardada');
    ir('#/partida/' + fila.id);
    completarTitulos().catch(e => console.error(e));
  });
  v.querySelector('#m-borrar')?.addEventListener('click', async () => {
    const ms = momentosDe(p.id);
    if (!confirm(`¿Borrar esta partida modelo${ms.length ? ` y sus ${ms.length} momentos críticos` : ''}?`)) return;
    for (const m of ms) await D.borrar('momentos', m.id);
    await D.borrar('partidas', p.id);
    editando = false;
    aviso('Partida modelo borrada');
    ir('#/modelos');
  });
  protegerSalida(v);
}

function vModelo(v, p, q) {
  const ej = leerPgn(p.pgn) || ejemploVacio();
  const ms = momentosDe(p.id);
  const fichas = [...new Map(ms.filter(m => m.concepto_id).map(m => [m.concepto_id, D.obtener('conceptos', m.concepto_id)]).filter(x => x[1])).values()];
  const conEjercicio = ms.filter(m => m.es_ejercicio).length;
  v.innerHTML = `
    <div class="cab-vista">
      <a href="#/modelos" class="btn-ico" aria-label="Volver">${ico('atras')}</a><span class="hueco"></span>
    <article class="ficha ap-cab">
      <h1 class="ficha-tit">${jugadoresHtml(p)}</h1>
      <p class="nota">${esc(subtituloModelo(p))}</p>
    </article>
      ${estrella(p)}
      <a href="#/editar-modelo/${p.id}" class="btn peq">${ico('editar', 'peq')} Editar</a>
    </div>
    <div class="tarjeta ejemplo" id="tablero-partida">
      <div class="visor" id="visor-partida"></div>
      <div class="fila-btn"><button class="btn primario" id="marcar">${ico('bandera', 'peq')} <span>Marcar momento crítico</span></button>
        <a class="btn" href="#/comentar-partida/${p.id}">${ico('editar', 'peq')} Comentar jugadas</a>
        <button class="btn" id="crear-ej">${ico('mas', 'peq')} Crear ejemplo desde aquí</button>
        <button class="btn" id="jugar-aqui">${ico('motor', 'peq')} Jugar desde aquí contra Stockfish</button>
        <button class="btn" id="lichess-p">${ico('externo', 'peq')} Analizar</button></div>
      ${ms.length ? `<div class="chips momentos-chips">${ms.map(m => `<button class="chip tipo-${m.tipo}" data-ir="${m.ply + 1}">${esc(etiquetaJ(ej, m.ply) || 'Final')}</button>`).join('')}</div>` : ''}
    </div>
    <div class="ficha ap-cab p-resto">
      <div class="etqs"><span class="etq-bloque">${ico('libro', 'peq')} Partida modelo · la estudias con ${p.color === 'black' ? 'negras' : 'blancas'}</span></div>
      ${clasesDe(p).length ? `<div class="ej-enlaces">${etiquetasClase(p, 'Vista')}</div>` : ''}
      ${fuenteHtml(p.fuente)}
      ${p.notas ? `<div class="md">${md(p.notas, { notas: true })}</div>` : ''}
      ${p.leccion ? `<blockquote class="principio">${esc(p.leccion)}</blockquote>` : ''}
    </div>
    ${conEjercicio ? `<a class="tarjeta practicar" href="#/repaso?partida=${p.id}">${ico('entrenar')}<span><b>Estudiar esta partida</b><small>Se para en sus ${conEjercicio} ${conEjercicio === 1 ? 'momento crítico' : 'momentos críticos'} y te pregunta qué jugarías</small></span>${ico('flecha', 'peq')}</a>` : ''}
    <h3 class="sec">Momentos críticos <small>${ms.length || ''}</small></h3>
    ${ms.length ? `<div class="lista">${ms.map(m => `<a class="fila-c" href="#/momento/${m.id}"><span class="tipo-m ${m.tipo}">${TIPO_MOMENTO[m.tipo]}</span>
      <span class="fila-txt"><b>${m.ply < ej.jugadas.length ? esc(etiquetaJ(ej, m.ply)) : 'Posición final'}</b>
      <small>${[m.comentario, m.es_ejercicio ? 'pregunta de repaso' : '', m.concepto_id && D.obtener('conceptos', m.concepto_id)?.titulo].filter(Boolean).map(esc).join(' · ')}</small></span>${ico('flecha', 'peq')}</a>`).join('')}</div>`
      : '<p class="nada peq">Ve a una posición importante en el tablero y pulsa «Marcar momento crítico». La jugada del maestro queda como solución.</p>'}
    ${fichas.length ? `<h3 class="sec">Conceptos que enseña</h3><div class="lista">${fichas.map(c => { const n = tarjetasDeFicha(c).length;
      return `<a class="fila-c" href="#/concepto/${c.id}"><span class="fila-txt"><b>${esc(c.titulo)}</b><small>${n ? `${n} ${n === 1 ? 'ejercicio' : 'ejercicios'} en tu cuaderno` : 'Ficha'}</small></span>${ico('flecha', 'peq')}</a>`; }).join('')}</div>` : ''}`;
  const marcar = v.querySelector('#marcar');
  let vis = null, voz = null;
  vis = crearVisor(v.querySelector('#visor-partida'), ej, {
    material: nombresTablero(p), orientacion: p.color || 'white', ply: Math.min(+(q?.get('ply')) || 1, ej.jugadas.length), pgnLichess: p.pgn, botonLichess: false,
    critico: idEj => botonEjercicioCritico(idEj, `#/partida/${p.id}?ply=${vis?.ply() ?? (+(q?.get('ply')) || 1)}`),
    alMover: n => { voz?.alMover(n); marcar.disabled = n === 0; marcar.querySelector('span').textContent = n ? `Marcar momento: ${etiquetaJ(ej, n - 1)}` : 'Elige una jugada'; },
  });
  limpiezas.push(vis.cerrar);
  if (hayVoz() && ej.jugadas.length) {   // «Escuchar partida»: debajo de las flechas
    const cab = cabecerasPgn(p.pgn), quien = n => String(n || '').replace(/^([^,]+),\s*(.+)$/, '$2 $1'), blancas = quien(cab.White), negras = quien(cab.Black);
    const caja = document.createElement('div'); caja.className = 'voz';
    v.querySelector('#visor-partida .nav-jug').after(caja);
    voz = crearReproductor(caja, { vis, total: ej.jugadas.length, ico, aviso, editar: `#/comentar-partida/${p.id}`,
      texto: n => (n ? `${sanAVoz(ej.jugadas[n - 1].san)}. ${ej.jugadas[n - 1].comentario || ''}` : `${blancas && negras ? `${blancas} contra ${negras}. ` : ''}${ej.comentario0 || ''}`),
      final: { '1-0': 'Ganan las blancas.', '0-1': 'Ganan las negras.', '1/2-1/2': 'Tablas.' }[cab.Result] || '' });
    limpiezas.push(voz.cerrar);
  }
  marcar.addEventListener('click', () => ir(`#/momento/nuevo?partida=${p.id}&ply=${vis.ply() - 1}`));
  v.querySelector('#jugar-aqui').addEventListener('click', () => ir(`#/jugar?de=partida&id=${p.id}&ply=${vis.ply()}`));
  v.querySelector('#crear-ej').addEventListener('click', () => crearEjemploDesde(ej, vis.ply(), p.color || 'white'));
  v.querySelector('#lichess-p').addEventListener('click', () => vis.abrirLichess());
  v.querySelector('.momentos-chips')?.addEventListener('click', e => { const b = e.target.closest('[data-ir]'); if (b) vis.ir(+b.dataset.ir); });
}

function vImportarPartidas(v, _id, q) {
  const pegar = q.get('modo') === 'pegar';
  let usuarioL = ajustes().lichess || '';
  const cfgL = syncL();
  v.innerHTML = `
    <div class="cab-vista"><a href="#/partidas" class="btn-ico">${ico('atras')}</a><h1>Traer partidas</h1></div>
    <div class="segmento" id="modo"><button data-m="lichess" class="${pegar ? '' : 'on'}">Elegir de Lichess</button><button data-m="pegar" class="${pegar ? 'on' : ''}">Pegar PGN o enlace</button></div>
    <section id="m-lichess"${pegar ? ' hidden' : ''}>
      ${usuarioL ? `<p class="nota">Tus partidas de <b>@${esc(usuarioL)}</b>. Marca las que quieras revisar. <a href="#/ajustes?ir=lichess">Cambiar usuario o filtros</a></p>`
        : `<form id="f-usuario" class="form"><label>Tu usuario de Lichess<input name="u" required placeholder="usuario" autocapitalize="off" autocomplete="off"></label><button class="btn primario">Ver mis partidas</button></form>`}
      <div class="elegir-l"${usuarioL ? '' : ' hidden'}>
        <p class="aj-sub">Ritmo</p>${segmento('el-ritmo', RITMO_ELEGIR, 'todas')}
        <p class="aj-sub">Periodo</p>${segmento('el-periodo', PERIODO_ELEGIR, '30')}
        <div class="opciones">
          ${hayRepertorio() ? `<label class="check"><input type="checkbox" id="el-rep" ${cfgL.aperturas ? 'checked' : ''}><span>Solo mi repertorio</span></label>` : ''}
          <label class="check"><input type="checkbox" id="el-punt" ${cfgL.puntuadas ? 'checked' : ''}><span>Solo puntuadas</span></label></div>
      </div>
      <div id="l-res"></div>
    </section>
    <section id="m-pegar"${pegar ? '' : ' hidden'}>
      <form id="f-pegar" class="form">
        <label>PGN o enlace de la partida<small class="ayuda-paso">En Lichess, abre la partida y copia su enlace, o su PGN (en «Compartir y exportar» o en «FEN y PGN» del tablero de análisis). Puedes pegar varias partidas seguidas.</small>
          <textarea name="t" rows="8" placeholder="https://lichess.org/abcd1234  ·  o  [Event &quot;Rated Rapid game&quot;] …"></textarea></label>
        <button class="btn primario" type="submit">Añadir</button>
      </form>
    </section>`;
  v.querySelector('#modo').addEventListener('click', e => {
    const m = e.target.closest('[data-m]')?.dataset.m; if (!m) return;
    v.querySelectorAll('#modo button').forEach(b => b.classList.toggle('on', b.dataset.m === m));
    v.querySelector('#m-lichess').hidden = m !== 'lichess'; v.querySelector('#m-pegar').hidden = m !== 'pegar';
    if (m === 'lichess' && !lista.length) cargar();
  });
  // --- Elegir de Lichess: ritmo, periodo y filtros; 50 cada vez, con «Ver más antiguas»
  const caja = v.querySelector('#l-res');
  let lista = [], until = null, pidiendo = false, turno = 0, amistosas = 0;
  const ya = () => new Set(D.lista('partidas').map(p => p.lichess_id).filter(Boolean));
  const opciones = () => ({ rit: v.querySelector('#el-ritmo .on')?.dataset.k, per: v.querySelector('#el-periodo .on')?.dataset.k,
    rep: v.querySelector('#el-rep')?.checked, punt: v.querySelector('#el-punt')?.checked });
  const pintarLista = (fin, mas) => {
    const o = opciones(), tengo = ya(), hayRep = hayRepertorio();
    const vis = lista.filter(x => !o.rep || x.enc.sigue);
    const ocultas = lista.length - vis.length;
    caja.innerHTML = `
      ${vis.length ? `<div class="lista imp-lista">${vis.map(x => {
        const g = x.fila, res = PA.miResultado(g), tiene = tengo.has(g.lichess_id);
        return `<label class="fila-c imp-fila${tiene ? ' ya' : ''}">
          <input type="checkbox" value="${x.i}" ${tiene ? 'disabled' : ''}>
          <span class="res-punto ${CLASE_RES[res] || ''}"></span>
          <span class="fila-txt"><b>${vsRival(g)}</b>
          <small>${[g.fecha ? fechaLarga(g.fecha) : '', g.ritmo, g.rated ? 'puntuada' : 'amistosa', Math.ceil(g.jugadas / 2) + ' jugadas'].filter(Boolean).map(esc).join(' · ')}</small>
          <small>${esc(g.apertura || '')}</small>
          ${tiene || hayRep ? `<small class="chip-rep ${x.enc.cls}">${tiene ? 'Ya la tienes' : esc(x.enc.txt)}</small>` : ''}</span></label>`;
      }).join('')}</div>` : `<p class="nada">${lista.length ? 'Ninguna de estas partidas es de tu repertorio.' : amistosas ? 'En ese periodo solo hay amistosas.' : 'No hay partidas con ese ritmo en ese periodo.'}</p>`}
      ${ocultas ? `<p class="nota">${ocultas} de otras aperturas ocultas. Quita «Solo mi repertorio» para verlas.</p>` : ''}
      ${amistosas ? `<p class="nota">${amistosas} ${amistosas === 1 ? 'amistosa oculta' : 'amistosas ocultas'} (sin puntuar). Quita «Solo puntuadas» para ${amistosas === 1 ? 'verla' : 'verlas'}.</p>` : ''}
      ${mas ? '<button class="btn" id="mas-l">Ver más antiguas</button>' : fin && lista.length ? '<p class="nota">No hay más partidas en este periodo.</p>' : ''}
      ${vis.length ? '<div class="botones pegados"><button class="btn primario" id="importar" disabled>Marca las que quieras traer</button></div>' : ''}`;
    const boton = caja.querySelector('#importar');
    caja.querySelector('.imp-lista')?.addEventListener('change', () => {
      const n = caja.querySelectorAll('.imp-lista input:checked').length;
      boton.disabled = !n; boton.textContent = n ? `Traer ${n === 1 ? 'la partida elegida' : `las ${n} elegidas`}` : 'Marca las que quieras traer';
    });
    boton?.addEventListener('click', async () => {
      const marcadas = [...caja.querySelectorAll('.imp-lista input:checked')].map(x => lista[+x.value]);
      // Aviso si alguna no es de tus aperturas (las «respuesta sin preparar» sí lo son: no avisan)
      const fuera = hayRepertorio() ? marcadas.filter(x => !x.enc.sigue) : [];   // sin repertorio, no se pregunta
      if (fuera.length && !confirm(marcadas.length === 1 ? `Esta partida no es de tu repertorio (${fuera[0].fila.apertura || 'otra apertura'}). ¿La subes igualmente?`
        : `${fuera.length} de las ${marcadas.length} marcadas no son de tu repertorio${fuera.length <= 3 ? ` (${[...new Set(fuera.map(x => x.fila.apertura || 'otra apertura'))].join(', ')})` : ''}. ¿Las subes igualmente?`)) return;
      const elegidas = marcadas.map(x => x.fila);
      let ultima = null;
      for (const g of elegidas) ultima = (await guardarPartida(g)).fila;
      aviso(`${elegidas.length} ${elegidas.length === 1 ? 'partida traída' : 'partidas traídas'}. Empieza su revisión cuando quieras.`);
      ir(elegidas.length === 1 ? '#/partida/' + ultima.id : '#/partidas');
    });
    caja.querySelector('#mas-l')?.addEventListener('click', () => cargar(false));
  };
  async function cargar(deNuevo = true) {
    if (!usuarioL || pidiendo) return;
    const o = opciones(), mio = ++turno;
    if (deNuevo) { lista = []; until = null; amistosas = 0; caja.innerHTML = '<p class="nada">Pidiendo tus partidas a Lichess…</p>'; }
    else caja.querySelector('#mas-l')?.replaceWith(Object.assign(document.createElement('p'), { className: 'nada', textContent: 'Pidiendo más…' }));
    pidiendo = true;
    const x = await pedirPartidasL({ u: usuarioL, ritmos: ritmosDe(o.rit), desde: desdeDe(o.per), until, max: 50, puntuadas: o.punt });
    pidiendo = false;
    if (mio !== turno) return;
    if (x.error) { caja.innerHTML = `<div class="pista"><b>No se han podido traer</b><p>${esc(x.error)} También puedes usar «Pegar PGN o enlace».</p></div>`; return; }
    for (const g of x.juegos) {
      const fila = PA.filaDeLichess(g, usuarioL);
      if (fila) lista.push({ i: lista.length, fila, enc: encajeL(fila, (g.moves || '').split(' ').filter(Boolean)) });
    }
    amistosas += x.amistosas || 0;
    until = x.oldest ? x.oldest - 1 : null;
    pintarLista(x.crudos < 50, x.crudos >= 50 && until);
  }
  v.querySelectorAll('.elegir-l .segmento').forEach(sg => sg.addEventListener('click', e => {
    const b = e.target.closest('[data-k]'); if (!b || b.classList.contains('on')) return;
    sg.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    turno++; pidiendo = false; cargar();
  }));
  v.querySelector('#el-punt')?.addEventListener('change', () => { turno++; pidiendo = false; cargar(); });
  v.querySelector('#el-rep')?.addEventListener('change', () => pintarLista(!caja.querySelector('#mas-l'), !!caja.querySelector('#mas-l')));
  v.querySelector('#f-usuario')?.addEventListener('submit', async e => {
    e.preventDefault();
    usuarioL = e.target.u.value.trim(); if (!usuarioL) return;
    await guardarAjustes({ lichess: usuarioL });
    e.target.remove(); v.querySelector('.elegir-l').hidden = false; cargar();
  });
  if (!pegar) cargar();
  // --- Pegar PGN o enlace
  v.querySelector('#f-pegar').addEventListener('submit', async e => {
    e.preventDefault();
    let texto = e.target.t.value.trim();
    if (!texto) return;
    const lid = PA.idDeLichess(texto);
    if (lid && !/\d\.\s*\S/.test(texto.replace(/https?:\S+/g, ''))) {   // solo un enlace: se pide el PGN a Lichess
      try {
        const r = await fetch(`https://lichess.org/game/export/${lid}?clocks=false&evals=false&opening=true`, { headers: { Accept: 'application/x-chess-pgn' } });
        if (!r.ok) throw new Error();
        texto = await r.text();
      } catch (err) {
        return alert('Lichess no ha dejado a la app leer esa partida desde aquí. Pega su PGN: en Lichess, abre la partida y cópialo en «Compartir y exportar» (o en «FEN y PGN» del tablero de análisis).');
      }
    }
    const filas = PA.separarPgn(texto).map(x => PA.filaDePgn(x, ajustes().lichess)).filter(f => leerPgn(f.pgn)?.jugadas.length);
    if (!filas.length) return alert('No he encontrado jugadas en lo que has pegado. Comprueba que sea un PGN (notación inglesa: Nf3, Bb5…).');
    // Aviso si no es de tus aperturas (si no sabemos tu color, no se puede saber: no avisa)
    const fuera = !hayRepertorio() ? [] : filas.filter(f => { const ej = leerPgn(f.pgn); return f.color && !esDeMiRep(ej.jugadas.map(j => j.san), f.color, ej); });
    if (fuera.length && !confirm(filas.length === 1 ? `Esta partida no es de tu repertorio (${fuera[0].apertura || 'otra apertura'}). ¿La subes igualmente?`
      : `${fuera.length} de las ${filas.length} partidas no son de tu repertorio. ¿Las subes igualmente?`)) return;
    let ultima = null, nuevas = 0;
    for (const f of filas) { const r = await guardarPartida(f); ultima = r.fila; if (r.nueva) nuevas++; }
    aviso(nuevas ? `${nuevas} ${nuevas === 1 ? 'partida añadida' : 'partidas añadidas'}` : 'Ya tenías esa partida');
    ir(filas.length === 1 ? '#/partida/' + ultima.id : '#/partidas');
  });
}

// ---------------------------------------------------------------------
//  Errores que marca Lichess: tras pedir el análisis del ordenador, Lichess exporta la
//  partida con comentarios («Mistake. Bh3 was best.») y la línea buena entre paréntesis.
//  Aquí se leen tal cual (sin motor propio) para convertir cada error en un ejercicio.
// ---------------------------------------------------------------------
const TIPO_LICHESS = { Blunder: 'Error grave', Mistake: 'Error', Inaccuracy: 'Imprecisión' };
const CLAVE_LICHESS = { Blunder: 'b', Mistake: 'm', Inaccuracy: 'i' }, NOMBRE_EV = { b: 'Error grave', m: 'Error', i: 'Imprecisión' }, SIGNO_EV = { b: '??', m: '?', i: '?!' };
// Lee el PGN anotado de Lichess: { ply, t: 'b'|'m'|'i', jugada, mejor, ev: «0.97 → 2.03», linea: [jugadas] }
// (de los dos bandos: los colores de la lista de jugadas son de los dos, como en Lichess)
function erroresLichess(texto, jug = lineaLichess(texto)) {
  const evalDe = c => { const x = /\[%eval\s+([^\],\s]+)/.exec(c || ''); return x ? (x[1][0] === '#' ? 'mate ' + x[1].slice(1) : x[1]) : ''; };
  return jug.map((j, ply) => {
    const x = /(?:\(([^)]*)\)\s*)?(Blunder|Mistake|Inaccuracy)\.(?:\s*[^.]*mate[^.]*\.)?\s*(\S+)\s+was best\./.exec(j.com);
    if (!x) return null;
    const antes = ply ? evalDe(jug[ply - 1].com) : '', ahora = evalDe(j.com);
    return { ply, t: CLAVE_LICHESS[x[2]], jugada: j.san, mejor: x[3].replace(/[?!]+$/, ''),
      ev: (x[1] || (antes && ahora ? `${antes} → ${ahora}` : '')).trim(),
      linea: (j.alts[0] && j.alts[0][0] === x[3] ? j.alts[0] : [x[3]]).slice(0, 8) };
  }).filter(Boolean);
}
// La línea principal de ese PGN, con sus comentarios y variantes: [{ san, com, alts }]
function lineaLichess(texto) {
  const cuerpo = String(texto || '').replace(/^\s*(\[[^\]]*\]\s*)+/, '');
  const jug = [];   // línea principal: { san, com, alts: [variantes] }
  let prof = 0, alt = null, m;
  const re = /\{([^}]*)\}|(\()|(\))|([^\s{}()]+)/g;
  while ((m = re.exec(cuerpo))) {
    if (m[1] !== undefined) { if (prof === 0 && jug.length) jug[jug.length - 1].com += ' ' + m[1]; continue; }
    if (m[2]) { prof++; if (prof === 1 && jug.length) { alt = []; jug[jug.length - 1].alts.push(alt); } continue; }
    if (m[3]) { prof = Math.max(0, prof - 1); continue; }
    const t = m[4].replace(/^\d+\.(\.\.)?/, '').replace(/[?!]+$/, '');
    if (!t || /^(\$\d+|1-0|0-1|1\/2-1\/2|\*)$/.test(t)) continue;
    if (prof === 0) jug.push({ san: t, com: '', alts: [] });
    else if (prof === 1 && alt) alt.push(t);
  }
  return jug;
}
// Del PGN anotado de Lichess al análisis de una partida (ej: la partida ya leída).
// Solo vale si sus jugadas son las de esta partida. Con evaluaciones y sin errores: «sin errores».
function analisisDeTexto(texto, ej, prec = null, extra = null) {
  const jug = lineaLichess(texto), todos = erroresLichess(texto, jug), conEval = /\[%eval/.test(texto || '');
  const mas = () => ventajaDeTexto(texto, jug, ej, extra);
  if (!todos.length) return conEval ? { analisis: { fecha: R.hoyISO(), e: [], prec, ...mas() } } : { motivo: 'sin-analisis' };
  const e = todos.filter(x => { const a = ej?.jugadas[x.ply]?.san; return a && a.replace(/[+#]/g, '') === x.jugada.replace(/[+#]/g, ''); });
  if (!e.length) return { motivo: 'otra-partida' };
  return { analisis: { fecha: R.hoyISO(), e: e.map(({ ply, t, mejor, ev, linea }) => ({ ply, t, mejor, ev, linea })), prec, ...mas() } };
}
// (6.30.0) LA VENTAJA Y EL RELOJ DE CADA JUGADA, dentro del propio análisis (sin SQL) y muy compactos:
//  cp: la ventaja desde las blancas tras cada jugada, en centipeones (un mate en n, ±(10000 − n)); null si falta
//  rel: los segundos que le quedan a quien acaba de mover · tc: [segundos, incremento]
//  div: jugadas (medias) en las que empiezan el medio juego y el final · fases: tu precisión en cada una
// Solo si las jugadas son exactamente las de esta partida. Con la 6.29.0 se siguen abriendo: no los mira.
function ventajaDeTexto(texto, jug, ej, extra) {
  const lim = s => s.replace(/[+#]/g, ''), n = ej?.jugadas.length;
  if (!n || jug.length !== n || jug.some((j, k) => lim(j.san) !== lim(ej.jugadas[k].san))) return {};
  const r = {};
  const cp = jug.map(j => { const x = /\[%eval\s+(#?)(-?[\d.]+)/.exec(j.com);
    if (!x) return null;
    if (!x[1]) return Math.round(+x[2] * 100);
    return x[2][0] === '-' ? -(10000 + +x[2]) : 10000 - +x[2]; });
  const mate = reglas(ej.jugadas[n - 1].fen).isCheckmate();
  if (mate) cp[n - 1] = ej.jugadas[n - 1].fen.split(' ')[1] === 'b' ? 10000 : -10000;
  if (cp.some((x, k) => x != null && !(mate && k === n - 1))) r.cp = cp;
  const rel = jug.map(j => { const x = /\[%clk\s+(\d+):(\d+):(\d+)/.exec(j.com); return x ? +x[1] * 3600 + +x[2] * 60 + +x[3] : null; });
  if (rel.some(x => x != null)) r.rel = rel;
  const tc = /\[TimeControl\s+"(\d+)\+(\d+)"\]/.exec(texto); if (tc) r.tc = [+tc[1], +tc[2]];
  if (extra?.div) r.div = extra.div;
  if (extra?.fases) r.fases = extra.fases;
  return r;
}
// Partidas de Lichess analizadas antes de la 6.30.0: se les añaden la ventaja y el reloj sin tocar nada más
// (ni sus errores, ni la fecha, ni lo que ya hayas revisado)
const faltaVentaja = p => !!(p?.lichess_id && p.analisis && !p.analisis.motor && !p.analisis.cp && !p.borrado_en && !esModelo(p));
async function ponerVentaja(p, an) {
  const { cp, rel, tc, div, fases } = an || {};
  p.analisis = { ...p.analisis, cp: cp || [], ...(rel ? { rel } : {}), ...(tc ? { tc } : {}), ...(div ? { div } : {}), ...(fases ? { fases } : {}) };   // [] = Lichess no la tiene: no se vuelve a pedir
  await D.guardar('partidas', p);
}
// De 30 en 30, una petición cada vez y con pausa. Si se corta o Lichess pide esperar, sigue donde se quedó la próxima vez.
let completandoV = false;
async function completarVentajas(primero = null) {   // primero: la que estás mirando
  if (completandoV) return; completandoV = true;
  try {
    const u = (ajustes().lichess || '').trim(), pedidas = new Set();
    for (;;) {
      const ids = D.lista('partidas').filter(p => faltaVentaja(p) && !pedidas.has(p.lichess_id))
        .sort((a, b) => (b.lichess_id === primero) - (a.lichess_id === primero) || String(b.fecha || '').localeCompare(String(a.fecha || ''))).slice(0, 30).map(p => p.lichess_id);
      if (!ids.length || !D.hayRed() || syncL().espera > Date.now()) return;
      if (pedidas.size) await new Promise(r => setTimeout(r, 4000));
      ids.forEach(x => pedidas.add(x));
      const q = new URLSearchParams({ evals: 'true', literate: 'true', clocks: 'true', division: 'true', accuracy: 'true', pgnInJson: 'true' });
      const resp = await fetch('https://lichess.org/api/games/export/_ids?' + q, { method: 'POST', headers: { Accept: 'application/x-ndjson' }, body: ids.join(',') });
      if (resp.status === 429) return guardarSyncL({ espera: Date.now() + 61000 });
      if (!resp.ok) return;
      for (const l of (await resp.text()).split('\n').filter(Boolean)) {
        const g = JSON.parse(l), p = D.lista('partidas').find(x => x.lichess_id === g.id);
        if (!faltaVentaja(p)) continue;
        const an = analisisDeTexto(g.pgn, leerPgn(p.pgn), null, PA.extrasLichess(g, p.color).extra).analisis;
        await ponerVentaja(p, an);
        dispatchEvent(new CustomEvent('mdp-ventaja', { detail: p.id }));
      }
    }
  } finally { completandoV = false; IV.montarConsejo(document.querySelector('#consejo:empty')); }   // si Inicio esperaba tus partidas, ya hay consejo
}
// El análisis de Lichess se guarda en la propia partida (columna «analisis», SQL v16): así los
// colores siguen ahí y no engorda tus ajustes aunque tengas mil partidas.
// (En la 5.21 se guardaba en tus ajustes: moverAnalisis() lo muda a cada partida al abrir la app.)
const analisisDe = id => D.obtener('partidas', id)?.analisis || (ajustes().lichessAnalisis || {})[id] || null;
async function moverAnalisis() {
  const viejo = ajustes().lichessAnalisis; if (!viejo || !Object.keys(viejo).length) return;
  for (const [id, a] of Object.entries(viejo)) {
    const p = D.obtener('partidas', id);
    if (p && !p.analisis) { p.analisis = a; await D.guardar('partidas', p); }
  }
  await guardarAjustes({ lichessAnalisis: null });
}
// 6.4.0: los ejercicios empiezan directamente en la pregunta. Hasta ahora, «desde el principio»
// era lo de serie y venía marcado en todos; se quita una vez (lo hace el primer dispositivo que
// se actualiza) y desde entonces solo lo tienen los que lo elijas tú en el editor.
async function ejerciciosDirectos() {
  if (ajustes().ejerciciosDirectos) return;
  for (const f of D.lista('ejemplos')) if (f.desde_inicio !== false) { f.desde_inicio = false; await D.guardar('ejemplos', f); }
  await guardarAjustes({ ejerciciosDirectos: true });
}
// «Celada» en vez de «trampa»: los nombres de línea que puso la app al importar («Trampa · 3…d5?»)
// (6.40.0) «Jugadas forzadas», como en clase, en vez de «forzantes»: en tus fichas, bloques, ejercicios y rutina. Una vez.
// Lo que va entre comillas («forzantes») se deja: es la nota que explica el otro nombre
const aForzada = t => t.replace(/la más forzante/gi, 'la que menos deja elegir').replace(/(«?)(f)orzante(s?)/gi, (x, c, f, s) => (c ? x : `${f}orzada${s}`));
const forzadasEn = o => (typeof o === 'string' ? aForzada(o) : Array.isArray(o) ? o.map(forzadasEn) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, x]) => [k, k === 'id' ? x : forzadasEn(x)])) : o);
async function nombresForzadas() {
  if (ajustes().forzadas) return;
  const it = BIBLIOTECA.find(x => x.id === 'cal-forzantes');
  for (const [t, campos] of Object.entries({ bloques: ['nombre', 'descripcion'], conceptos: ['titulo', 'principio', 'explicacion', 'pista', 'original'], ejemplos: ['titulo', 'enunciado', 'pgn'], momentos: ['comentario', 'pgn', 'pistas'], glosario: ['termino', 'definicion'], tecnicas: ['titulo', 'nombre', 'descripcion'] })) {
    const filas = [];
    for (const f of D.lista(t)) {
      const n = {}; for (const k of campos) { const x = f[k]; if (x && /forzante/i.test(typeof x === 'string' ? x : JSON.stringify(x))) n[k] = forzadasEn(x); }
      // La ficha de la biblioteca, si no la has tocado: con la explicación nueva (directas y forzadas)
      if (t === 'conceptos' && it && f.original?.id === it.id && (f.explicacion || '') === (f.original.explicacion || '')) { n.explicacion = it.explicacion; n.original = { ...forzadasEn(f.original), explicacion: it.explicacion }; }
      if (Object.keys(n).length) filas.push({ ...f, ...n });
    }
    for (const f of filas) await D.guardar(t, f);
  }
  const r = ajustes().rutina;
  await guardarAjustes({ forzadas: true, ...(r ? { rutina: forzadasEn(r) } : {}) });
}
async function nombresCelada() {
  if (ajustes().celadas) return;
  for (const a of D.lista('repertorio')) {
    let cambia = false;
    for (const l of a.lineas || []) if (/^Trampa\b/.test(l.nombre || '')) { l.nombre = l.nombre.replace(/^Trampa\b/, 'Celada'); cambia = true; }
    if (cambia) await D.guardar('repertorio', a);
  }
  await guardarAjustes({ celadas: true });
}
// Tus errores con su color por gravedad; los del rival, siempre en verde (ahí puedes ponerte por delante)
const marcasDe = (a, p) => (a ? Object.fromEntries(a.e.map(x => [x.ply, p && !esMia(p, x.ply) ? 'r' + x.t : x.t])) : null);
const detallesDe = (a, p) => (a ? Object.fromEntries(a.e.map(x => [x.ply, { t: x.t, rival: !!p && !esMia(p, x.ply), mejor: x.mejor, linea: x.linea || null }])) : null);
const esMia = (p, k) => ((k % 2 === 0) !== !!p?.juego?.bn) === (p.color !== 'black');
// Un error de Lichess como ejercicio: la posición antes de tu jugada y la buena, con su línea
// (6.22.0) Todos los errores (graves y errores) de tus partidas analizadas, como tarjetas sueltas que no
// se guardan: Lichess (las tuyas que no son de Stockfish) o Stockfish (sin Freestyle)
// cuales: solo esos («partida:ply»), para «Entrenarlo» (Tu juego)
function erroresSueltos(de, cuales = null) {
  const r = [];
  for (const p of D.lista('partidas')) {
    if (p.borrado_en || esModelo(p) || J.esFreestyle(p) || p.juego?.misLineas || (de === 'stockfish') !== (p.origen === 'motor')) continue;
    const a = analisisDe(p.id); if (!a) continue;
    for (const x of a.e) {
      if (x.t === 'i' || !esMia(p, x.ply) || (cuales && !cuales.has(`${p.id}:${x.ply}`))) continue;
      const e = ejDeError(p, x); if (!e) continue;
      r.push({ id: 'error-' + p.id + '-' + x.ply, tipo: 'momento', ref_id: null, _momento: { m: { ply: x.ply, fen: e.fen, tipo: 'error', comentario: null, concepto_id: null }, p, ej: e.sol } });
    }
  }
  return r;
}
const cuantosErrores = de => { let n = 0; for (const p of D.lista('partidas')) { if (p.borrado_en || esModelo(p) || J.esFreestyle(p) || p.juego?.misLineas || (de === 'stockfish') !== (p.origen === 'motor')) continue;
  const a = analisisDe(p.id); if (a) n += a.e.filter(x => x.t !== 'i' && esMia(p, x.ply)).length; } return n; };
function ejDeError(p, x) {
  const ej = leerPgn(p.pgn); if (!ej?.jugadas[x.ply]) return null;
  const fen = fenAntes(ej, x.ply);
  for (let n = x.linea.length; n >= 1; n--) {
    const sol = leerPgn(`[SetUp "1"]\n[FEN "${fen}"]\n\n${x.linea.slice(0, n).join(' ')} *`);
    if (sol && sol.jugadas.length === n) {
      sol.jugadas[0].comentario = `${p.origen === 'motor' || p.analisis?.motor ? 'Stockfish' : 'Lichess'}: ${NOMBRE_EV[x.t].toLowerCase()}${x.ev ? ` (${x.ev})` : ''}. En la partida jugaste ${etiquetaJ(ej, x.ply)}; lo mejor era esta.`;
      return { sol, fen };
    }
  }
  return null;
}
// Al convertir un error de Lichess: la app propone la ficha y el tipo de error según lo que pasó
// (tú solo lo revisas). Y si el rival acababa de fallar, lo deja escrito: oportunidad perdida.
const MOTIVO_FICHA = {
  doble: ['Ataque doble', 'tactico'], colgada: ['Pieza colgada', 'tactico'],
  enroque: ['Seguridad del rey', 'plan'], directa: ['Jugadas directas: jaques, capturas y amenazas', 'tactico'],
};
function sugerenciaError(p, ej, x, a) {
  // (6.21.0) Primero, lo que explica fallos.js (el concepto que falló); si no tienes esa ficha, lo de antes
  const ex = FA.explicarError(ej, x), cx = ex && fichaPorNombre(ex.nombre);
  const mot = motivoError(fenAntes(ej, x.ply), ej.jugadas[x.ply].san, x.mejor);
  const [titulo, tipo0] = MOTIVO_FICHA[mot] || [];
  const c = cx || (titulo && conceptos().find(k => norm(k.titulo) === norm(titulo)));
  const tipo = (cx && PA.TIPOS_ERROR[ex.tipo] ? ex.tipo : null) || tipo0;
  const previo = (a?.e || []).find(y => y.ply === x.ply - 1 && y.t !== 'i');
  const op = previo && !esMia(p, previo.ply);
  return {
    concepto_id: c?.id || null,
    tipo_error: tipo || (op ? 'tactico' : null) || PA.sugerirTipoError({ ply: x.ply, fen: fenAntes(ej, x.ply) })?.tipo || null,
    comentario: op ? `Oportunidad perdida: mi rival acababa de fallar con ${etiquetaJ(ej, x.ply - 1)}${SIGNO_EV[previo.t]} y no lo aproveché.${ex ? ' ' + ex.texto : ''}` : ex ? `${ex.nombre}: ${ex.texto}` : null,
  };
}
async function convertirError(p, ej, x) {
  // (6.40.0) El ejercicio llega hecho: línea corta, comentario en cada jugada, flechas y pistas (js/fallos.js)
  const r = FA.ejercicioDeError(ej, x, SIGNO_EV[x.t]) || ejDeError(p, x); if (!r) return null;
  await ponerQuitado(p, x.ply, false);
  const id = await idDeterminista(`${usuario.id}:error:${p.id}:${x.ply}`);   // el mismo en todos tus dispositivos: no se duplica
  return D.guardar('momentos', { id, borrado_en: null, partida_id: p.id, ply: x.ply, fen: r.fen, tipo: 'error', es_ejercicio: true, revisada_en: null, pgn: aPgn(r.sol), ...(r.pistas ? { pistas: r.pistas } : {}), ...sugerenciaError(p, ej, x, analisisDe(p.id)) });
}
// (6.40.0) TUS ERRORES EN CADA TANDA. «Quitar de mis tarjetas»: el error sigue en su partida, con sus comentarios, pero
// deja de ser ejercicio y la app no lo vuelve a convertir sola (analisis.quitados, como los porqués). Se deshace en la partida.
const quitado = (p, ply) => !!p?.analisis?.quitados?.[ply];
async function ponerQuitado(p, ply, si) {
  if (!p?.analisis || quitado(p, ply) === si) return;
  const q = { ...(p.analisis.quitados || {}) }; if (si) q[ply] = 1; else delete q[ply];
  p.analisis = { ...p.analisis, quitados: q }; await D.guardar('partidas', p);
}
async function quitarDeTarjetas(m, si) { m.es_ejercicio = !si; await D.guardar('momentos', m); await ponerQuitado(D.obtener('partidas', m.partida_id), m.ply, si); }
// Solo tus partidas de Lichess de ajedrez clásico: ni Stockfish, ni Freestyle, ni «Jugar mis líneas»
const partidaPropia = p => !!p && !p.borrado_en && !!p.lichess_id && !esModelo(p) && p.origen !== 'motor' && !J.esFreestyle(p) && !p.juego?.misLineas;
const errorPropio = t => { const m = t.tipo === 'momento' && D.obtener('momentos', t.ref_id); return !!m && m.tipo === 'error' && partidaPropia(D.obtener('partidas', m.partida_id)); };
const temaPropio = t => D.obtener('momentos', t.ref_id)?.partida_id;
// Convierte hasta k errores graves sin convertir, al azar entre los 40 más recientes y de partidas distintas si se puede
async function convertirPropios(k) {
  const con = new Set(D.lista('momentos').map(m => m.partida_id + ':' + m.ply)), l = [];
  for (const p of D.lista('partidas').filter(partidaPropia).sort((a, b) => String(b.fecha || '').localeCompare(String(a.fecha || '')))) {
    for (const x of p.analisis?.e || []) if (x.t === 'b' && esMia(p, x.ply) && !con.has(p.id + ':' + x.ply) && !quitado(p, x.ply)) l.push({ p, x });
    if (l.length >= 40) break;
  }
  const hechas = [], de = new Set();
  for (const pase of [0, 1]) for (const { p, x } of barajar(l)) {
    if (hechas.length >= k) return hechas;
    if (pase ? con.has(p.id + ':' + x.ply) : de.has(p.id)) continue;
    const ej = leerPgn(p.pgn), m = ej && await convertirError(p, ej, x); con.add(p.id + ':' + x.ply); if (!m) continue;
    de.add(p.id);
    const id = await idDeterminista(`${usuario.id}:momento:${m.id}`), previa = D.obtenerAunBorrado('tarjetas', id);
    hechas.push(await D.guardar('tarjetas', previa ? { ...previa, borrado_en: null } : { id, tipo: 'momento', ref_id: m.id, ply: 0, facilidad: 2.5, intervalo_dias: 0, repeticiones: 0, proxima: R.hoyISO(), aciertos: 0, fallos: 0, datos: {} }));
  }
  return hechas;
}
// Los que entran en una tanda: 1 en la de 5 y 2 en la de 10. Con «solo los revisados», los que lleven tu tick
async function propiosParaTanda(n, recientes) {
  const k = n >= R.SESION_NORMAL ? 2 : 1, mias = tarjetasRepaso().filter(t => errorPropio(t) && momentoDeTarjeta(t)), op = { recientes, grupo: temaPropio };
  let r = R.elegirPropios(mias, k, op);
  if (r.length < k && !soloTick()) try { r = [...r, ...await convertirPropios(k - r.length)]; } catch (e) { console.error(e); }
  if (r.length < k) { const ya = new Set(r.map(t => t.id)); r = [...r, ...R.elegirPropios(mias.filter(t => !ya.has(t.id)), k - r.length, { ...op, adelantar: true })]; }
  return r;
}
// Pide a Lichess el PGN con el análisis del ordenador y, con él, tu precisión, los relojes y las fases
async function traerAnalisis(p) {
  const r = await fetch(`https://lichess.org/game/export/${p.lichess_id}?evals=true&literate=true&clocks=true&division=true&accuracy=true&pgnInJson=true`, { headers: { Accept: 'application/json' } });
  if (!r.ok) throw new Error(r.status === 404 ? 'Lichess no encuentra la partida' : 'Lichess respondió ' + r.status);
  const g = await r.json();
  return { texto: g.pgn || '', ...PA.extrasLichess(g, p.color === 'black' ? 'black' : 'white') };
}

// «Tu apertura» en la guía: qué hacer según lo que pasó (la jugada concreta ya la dice el texto de arriba)
function queHacerApertura(rep, entrenable) {
  return {
    rival: 'si su jugada te puede volver a salir, añádela a tu repertorio (al guardarla, este paso queda hecho). Si no merece la pena, pulsa «Visto».',
    yo: entrenable ? 'repasa tu línea entera en el tablero. Al terminar, este paso queda hecho y vuelves aquí.' : 'mira tu línea para recordar qué tocaba y pulsa «Visto».',
    completa: 'seguiste lo que tenías preparado. Si quieres, practica la línea; luego pulsa «Visto».',
    fuera: 'esta partida no es de tu repertorio. Si quieres jugar esta apertura, añádela en Repertorio; si no, pulsa «Visto».',
    'sin-lineas': 'tu apertura aún no tiene líneas para comparar: añade la de esta partida o pulsa «Visto».',
    'sin-repertorio': 'aún no tienes aperturas con este color. Pulsa «Visto» y sigue con la guía.',
    'sin-color': 'indica con qué color jugaste (Editar) para compararla con tu repertorio.',
  }[rep.estado] || 'pulsa «Visto» cuando lo hayas mirado.';
}
function vPartida(v, id, q) {
  const p = D.obtener('partidas', id);
  if (!p) return ir('#/partidas');
  if (esModelo(p)) return vModelo(v, p, q);
  const r = revisionDe(p), ej = r.ej || ejemploVacio(), rep = r.rep;
  const ms = momentosDe(id);
  const res = PA.miResultado(p);
  // (6.22.0) Freestyle: solo jugar y ver el análisis (sin guía de revisión, repertorio ni ejercicios)
  const fs960 = J.esFreestyle(p), oc = fs960 ? ' hidden' : '';
  const sig = r.siguiente;
  const errSinEj = ms.find(m => m.tipo === 'error' && !m.es_ejercicio && !quitado(p, m.ply)), sinConcepto = ms.find(m => !m.concepto_id);
  // Cada paso de la guía lleva a su sitio: otra pantalla, o la parte de esta («@id»: se baja hasta ella)
  const accion = paso => ({
    datos: `#/editar-partida/${id}`, comentarios: `#/comentar-partida/${id}`, leccion: `#/editar-partida/${id}?campo=leccion`,
    apertura: '@rep-caja', momentos: '@tablero-partida', motor: '@err-lichess',
    ejercicios: errSinEj ? `#/momento/${errSinEj.id}` : '@err-lichess', conceptos: sinConcepto ? `#/momento/${sinConcepto.id}` : '@momentos-p',
  }[paso.clave] || null);
  const enlacePaso = x => { const a = accion(x); return !a ? '' : a[0] === '@' ? `href="#${a.slice(1)}" data-bajar="${a.slice(1)}"` : `href="${a}"`; };
  const filaMomento = m => `<a class="fila-c" href="#/momento/${m.id}"><span class="tipo-m ${m.tipo}">${TIPO_MOMENTO[m.tipo]}</span>
    <span class="fila-txt"><b>${m.ply < ej.jugadas.length ? esc(etiquetaJ(ej, m.ply)) : 'Posición final'}</b>
    <small>${[m.tipo === 'error' && PA.TIPOS_ERROR[m.tipo_error]?.nombre, m.comentario, m.es_ejercicio ? 'ejercicio de repaso' : '', m.concepto_id && D.obtener('conceptos', m.concepto_id)?.titulo].filter(Boolean).map(esc).join(' · ')}</small></span>${insigniaRevisada(m)}${ico('flecha', 'peq')}</a>`;
  v.innerHTML = `
    <div class="cab-vista">
      <a href="#/partidas" class="btn-ico" aria-label="Volver">${ico('atras')}</a>
      <span class="hueco"></span>
    <article class="ficha ap-cab">
      <div class="etqs"><span class="etq-bloque">${[p.color === 'white' ? 'Con blancas' : p.color === 'black' ? 'Con negras' : 'Color sin indicar', p.ritmo, p.fecha && fechaLarga(p.fecha)].filter(Boolean).map(esc).join(' · ')}</span>
        ${res ? `<span class="resultado ${CLASE_RES[res]}">${PA.TEXTO_RESULTADO[res]}</span>` : ''}</div>
      <h1 class="ficha-tit">${vsRival(p)}</h1>
    </article>
      ${estrella(p)}
      ${p.origen === 'motor' ? `<button type="button" class="btn peq peligro" id="borrar-motor">${ico('borrar', 'peq')} Borrar</button>` : ''}
      ${fs960 ? '' : `<a href="${esc(urlPartidaLichess(p, ej))}" target="_blank" rel="noopener" class="btn peq">${ico('externo', 'peq')} Lichess</a>`}
      <a href="#/editar-partida/${id}" class="btn peq">${ico('editar', 'peq')} Editar</a>
    </div>
    <div class="tarjeta ejemplo" id="tablero-partida">
      <div class="visor" id="visor-partida"></div>
      <div class="fila-btn"><button class="btn primario" id="marcar"${oc}>${ico('bandera', 'peq')} <span>Marcar tu jugada</span></button>
        <a class="btn" id="cambiar-linea" hidden>${ico('editar', 'peq')} <span>Cambiar mi línea</span></a>
        <a class="btn" href="#/comentar-partida/${id}">${ico('editar', 'peq')} Comentar jugadas</a>
        <button class="btn" id="crear-ej"${oc}>${ico('mas', 'peq')} Crear ejemplo desde aquí</button>
        <button class="btn" id="jugar-aqui">${ico('motor', 'peq')} Jugar desde aquí contra Stockfish</button>
        <button class="btn" id="lichess-p">${ico('externo', 'peq')} Analizar</button></div>
      ${ms.length ? `<div class="chips momentos-chips">${ms.map(m => `<button class="chip tipo-${m.tipo}" data-ir="${m.ply + 1}">${esc(etiquetaJ(ej, m.ply) || 'Final')}</button>`).join('')}</div>` : ''}
    </div>
    ${fs960 ? '' : sig ? `<div class="pista siguiente"><b>Siguiente paso · ${esc(sig.titulo)}</b><p>${esc(sig.ayuda)}</p>
      ${sig.clave === 'motor' ? `<div class="fila-btn"><a class="btn peq" href="${esc(urlPartidaLichess(p, ej))}" target="_blank" rel="noopener">${ico('externo', 'peq')} Analizar en Lichess</a><button class="btn primario peq" id="analizada">${ico('check', 'peq')} Ya la he analizado</button></div>`
        : sig.clave === 'apertura' ? `<a class="btn primario peq" ${enlacePaso(sig)}>Verlo ${ico('flecha', 'peq')}</a>`
        : sig.clave === 'momentos' ? `<a class="btn primario peq" ${enlacePaso(sig)}>Ir al tablero ${ico('flecha', 'peq')}</a>`
        : accion(sig) ? `<a class="btn primario peq" ${enlacePaso(sig)}>Hacerlo ahora ${ico('flecha', 'peq')}</a>` : ''}</div>`
      : `<div class="pista siguiente"><b>¡Partida revisada!</b><p>Sus errores ya están en tu repaso. Relee la lección antes de tu próxima partida.</p></div>`}
    <details class="guia-ap"${oc}><summary>La guía: ${r.pasos.filter(x => x.estado === 'hecho').length} de ${r.pasos.length} pasos</summary>
      <div class="lista">${r.pasos.map((x, i) => `<a class="fila-c paso ${x.estado}" ${enlacePaso(x)}>
        <span class="paso-n">${x.estado === 'hecho' ? ico('check', 'peq') : i + 1}</span>
        <span class="fila-txt"><b>${esc(x.titulo)}</b><small>${esc(x.detalle)}</small></span>${accion(x) ? ico('flecha', 'peq') : ''}</a>`).join('')}</div>
    </details>
    <div class="ficha ap-cab p-resto">
      ${p.apertura ? `<p class="nota">${esc(p.apertura)}</p>` : ''}
      ${p.notas ? `<div class="contexto-p"><small>Contexto de la partida</small><div class="md">${md(p.notas)}</div></div>` : ''}
      ${fs960 ? `<p class="nota">✦ Freestyle · posición ${p.juego.freestyle.n}. Aquí no hay ejercicios: practica sus errores al momento.</p>` : `<div class="progreso-barra grande"><span style="width:${r.pct}%"></span></div>
      <p class="nota">Revisada al <b>${r.pct}%</b></p>`}
      ${fs960 ? '' : (() => { const ejs = ms.filter(m => m.es_ejercicio), conT = ejs.filter(m => m.revisada_en).length;
        return `<div class="ticks-grupo">${tickAuto(r.pasos.filter(x => x.estado === 'hecho').length + conT, r.pasos.length + ejs.length, 'Partida revisada', { grande: true })}
          ${ejs.length ? tickAuto(conT, ejs.length, 'Ejercicios') : ''}</div>`; })()}
    </div>
    <section class="tarjeta err-lichess" id="err-lichess">
      <h3 class="sec">${p.origen === 'motor' || analisisDe(id)?.motor ? 'Análisis de Stockfish' : 'Análisis de Lichess'} <small id="err-resumen"></small></h3>
      <div id="err-cuerpo"></div>
      <details class="err-pegar"${p.lichess_id ? '' : ' open'}${p.origen === 'motor' ? ' hidden' : ''}><summary>${p.lichess_id ? '¿No funciona? Pega el PGN anotado' : 'Pega el PGN anotado de Lichess'}</summary>
        <p class="nota">En Lichess, con el análisis hecho: Compartir y exportar → «PGN anotado» (o «Descargar anotado»). Cópialo y pégalo aquí.</p>
        <textarea id="err-txt" rows="4" placeholder="[Event …] 1. e4 { [%eval 0.2] } e5 …"></textarea>
        <button class="btn primario peq" id="err-leer">Leer el análisis</button></details>
    </section>
    <section class="tarjeta rep-caja" id="rep-caja"${oc}><h3 class="sec">${ico('repertorio', 'peq')} Tu repertorio</h3>
      <p>${esc(rep.texto)}</p>
      ${p.apertura_vista ? '' : `<p class="nota que-hacer"><b>Qué hacer:</b> ${esc(queHacerApertura(rep, rep.linea && lineaEntrenable(rep.apertura, leerRO(rep.linea.pgn), rep.linea)))}</p>`}
      <div class="fila-btn">
        ${rep.estado === 'rival' && rep.apertura ? `<a class="btn primario peq" href="#/editar-linea/${rep.apertura.id}?l=nueva&tipo=secundaria&partida=${id}&desde=${rep.ply}&hasta=${Math.min(rep.ply + 8, ej.jugadas.length)}">${ico('mas', 'peq')} Añadirla a mi repertorio</a>` : ''}
        ${rep.estado === 'yo' && rep.linea ? (lineaEntrenable(rep.apertura, leerRO(rep.linea.pgn), rep.linea)
          ? `<a class="btn primario peq" href="#/repaso?entera=${rep.linea.id}&desde=linea&partida=${id}&volver=${encodeURIComponent('#/partida/' + id)}">${ico('entrenar', 'peq')} Repasar mi línea</a><a class="btn peq" href="#/linea/${rep.apertura.id}?l=${rep.linea.id}">Verla</a>`
          : `<a class="btn primario peq" href="#/linea/${rep.apertura.id}?l=${rep.linea.id}">Ver mi línea</a>`) : ''}
        ${rep.estado === 'sin-color' ? `<a class="btn peq" href="#/editar-partida/${id}">Indicar mi color</a>` : ''}
        ${rep.estado === 'completa' && rep.linea && lineaEntrenable(rep.apertura, leerRO(rep.linea.pgn), rep.linea) ? `<a class="btn primario peq" href="#/repaso?entera=${rep.linea.id}&desde=linea">${ico('entrenar', 'peq')} Practicar esta línea</a>` : ''}
        ${rep.apertura ? `<a class="btn peq" href="#/partidas?ap=a:${rep.apertura.id}">Ver todas con esta apertura</a>` : ''}
        ${p.apertura_vista ? `<span class="estado hecho">${ico('check', 'peq')} Revisado</span>` : `<button class="btn peq" id="rep-visto">${ico('check', 'peq')} Visto</button>`}
      </div></section>
    ${fs960 ? '' : `<h3 class="sec" id="momentos-p">Momentos clave <small>${ms.length || ''}</small></h3>
    ${botonRevision('p', p)}
    ${ms.length ? `<div class="lista">${ms.map(filaMomento).join('')}</div>` : '<p class="nada peq">Ve a una jugada tuya en el tablero y pulsa «Marcar tu jugada».</p>'}`}
    ${p.leccion ? `<h3 class="sec">La lección <a class="btn-ico peq" href="#/editar-partida/${id}?campo=leccion" aria-label="Editar">${ico('editar')}</a></h3><blockquote class="principio">${esc(p.leccion)}</blockquote>` : ''}
`;
  // Tablero: el botón marca SIEMPRE una jugada tuya, que es lo que luego practicas.
  // Si lo último que ves es tu jugada, esa; si es la del rival, la tuya de después
  // (la posición que tienes delante, con tu turno). Así nunca queda un momento en
  // el que el tablero te pide mover las piezas del rival.
  const marcar = v.querySelector('#marcar');
  const plyMarcar = n => jugadaMia(n, p.color === 'black' ? 'black' : 'white', ej.jugadas.length);
  // «Cambiar mi línea»: en una jugada tuya que estaba dentro de tu línea (también tras una transposición)
  const cambiarL = v.querySelector('#cambiar-linea');
  const lineaEn = k => {
    if (!rep.linea || rep.linea.tipo === 'trampa') return -1;
    const desde = rep.transpuso ? rep.transpuso.ply + 1 : 0, kl = k - (rep.desfase || 0);
    return k >= desde && k <= rep.ply && kl >= 0 ? kl : -1;
  };
  let colocarGuia = null, enColumna = false;
  const vis = crearVisor(v.querySelector('#visor-partida'), ej, {
    material: nombresTablero(p), orientacion: p.color || 'white', ply: Math.min(1, ej.jugadas.length), pgnLichess: p.pgn, idLichess: p.lichess_id, botonLichess: false, errores: marcasDe(analisisDe(id), p), detalles: detallesDe(analisisDe(id), p),
    // En pantalla ancha, el siguiente paso y la guía pasan a la columna de la derecha, bajo las jugadas;
    // si ahí está la gráfica, no caben sin tapar los botones: van justo debajo del tablero
    alColumna: colocarGuia = lateral => {
      enColumna = lateral;
      const paso = v.querySelector('.pista.siguiente'), guia = v.querySelector('.guia-ap'), caja = v.querySelector('#tablero-partida');
      const extra = v.querySelector('#visor-partida .v-extra');
      if (!paso || !guia || !caja || !extra) return;
      if (!lateral || hayGrafica(analisisDe(id)) || innerHeight < 480) caja.after(paso, guia); else extra.append(paso, guia);
    },
    alMover: n => {
      if (!marcar) return;
      const k = plyMarcar(n);
      marcar.querySelector('span').textContent = k < ej.jugadas.length ? `Marcar tu jugada: ${etiquetaJ(ej, k)}` : 'Marcar la posición final';
      const kl = lineaEn(k);
      if (cambiarL) {
        cambiarL.hidden = kl < 0;
        if (kl >= 0) {
          cambiarL.querySelector('span').textContent = `Cambiar mi línea: ${etiquetaJ(ej, k)}`;
          cambiarL.href = `#/editar-linea/${rep.apertura.id}?l=nueva&base=${rep.linea.id}&ply=${kl}&partida=${id}&volver=${encodeURIComponent('#/partida/' + id)}`;
        }
      }
    },
  });
  limpiezas.push(vis.cerrar);
  // La gráfica de la ventaja. En las de Lichess de antes de la 6.30.0 llega sola (con conexión); en las de
  // Stockfish, al pedirla: la analiza otra vez aquí, sin tocar los errores que ya tenías
  const ponerGrafica = () => {
    const a = analisisDe(id);
    if (enColumna) colocarGuia(true);
    if (hayGrafica(a)) return vis.grafica((caja, alIr) => crearGrafica(caja, { ej, cp: a.cp, rel: a.rel || p.juego?.rel, div: a.div, marcas: marcasDe(a, p), alIr }));
    if (a?.motor && !a.cp && ej.jugadas.length > 3) return vis.grafica(caja => {
      caja.innerHTML = '<button type="button" class="btn peq vg-pedir">Ver la gráfica de la partida</button>';
      caja.firstElementChild.addEventListener('click', async e => {
        const b = e.currentTarget; b.disabled = true;
        const tic = setInterval(() => { const x = J.estadoAnalisis(id); if (!b.isConnected) return clearInterval(tic); if (x) b.textContent = `Stockfish la prepara… ${x.hechas} de ${x.total}`; }, 400);
        await J.analizar(id); clearInterval(tic); if (v.isConnected && caja.isConnected) ponerGrafica();
      });
    });
    vis.grafica(null);
  };
  ponerGrafica();
  if (faltaVentaja(p)) {
    const llega = e => { if (e.detail === id) { removeEventListener('mdp-ventaja', llega); if (v.isConnected) ponerGrafica(); } };
    addEventListener('mdp-ventaja', llega); limpiezas.push(() => removeEventListener('mdp-ventaja', llega));
    completarVentajas(p.lichess_id).catch(e => console.warn('Ventajas', e));
  }
  marcar.addEventListener('click', () => ir(`#/momento/nuevo?partida=${id}&ply=${plyMarcar(vis.ply())}`));
  v.querySelector('#crear-ej').addEventListener('click', () => crearEjemploDesde(ej, vis.ply(), p.color || 'white'));
  v.querySelector('#jugar-aqui').addEventListener('click', () => ir(`#/jugar?de=partida&id=${id}&ply=${vis.ply()}`));
  v.querySelector('#borrar-motor')?.addEventListener('click', async () => {
    const n = ms.length;
    if (!confirm(`¿Borrar esta partida contra Stockfish${n ? ` y ${n} ${n === 1 ? 'ejercicio o momento que salió' : 'ejercicios o momentos que salieron'} de ella` : ''}? Tu Elo se recalcula como si no se hubiera jugado.`)) return;
    for (const m of ms) await D.borrar('momentos', m.id);
    await D.borrar('partidas', id);
    aviso('Partida borrada'); ir('#/motor-partidas');
  });
  v.querySelector('#lichess-p').addEventListener('click', () => vis.abrirLichess());
  v.querySelector('.momentos-chips')?.addEventListener('click', e => { const b = e.target.closest('[data-ir]'); if (b) vis.ir(+b.dataset.ir); });
  const desplazar = (sel, e) => { e.preventDefault(); v.querySelector(sel).scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  montarRevision(v, () => pintar(true));
  // Los pasos que están en esta misma pantalla: bajar hasta su parte (y abrirla si estaba plegada)
  v.addEventListener('click', e => {
    const a = e.target.closest('[data-bajar]'); if (!a) return;
    const destino = v.querySelector('#' + a.dataset.bajar); if (!destino) return;
    if (destino.tagName === 'DETAILS') destino.open = true;
    desplazar('#' + a.dataset.bajar, e);
  });
  v.querySelector('#rep-visto')?.addEventListener('click', async () => { p.apertura_vista = true; await D.guardar('partidas', p); pintar(true); });
  v.querySelector('#analizada')?.addEventListener('click', async () => { p.analizada = true; await D.guardar('partidas', p); aviso('Ahora marca como momento cada error que te enseñó el motor'); pintar(true); });
  // Análisis de Lichess: los colores en la lista de jugadas y, debajo, tus errores con su posición
  // para practicarlos (no cuenta) o convertirlos en ejercicio (entran en tu repaso)
  const cuerpo = v.querySelector('#err-cuerpo'), resumenE = v.querySelector('#err-resumen');
  let conImprecisiones = false;
  const pintarAnalisis = () => {
    const a = analisisDe(id);
    if (!a) {
      resumenE.textContent = '';
      const enCurso = J.estadoAnalisis(id);
      cuerpo.innerHTML = (p.origen === 'motor' ? '' : `<p class="nota">Lichess marca tus imprecisiones, errores y errores graves si pides el <b>análisis por ordenador</b> de la partida (encender el motor en el tablero no vale: ese análisis no se guarda).</p>
        ${p.lichess_id ? `<div class="fila-btn"><a class="btn peq" href="${esc(urlPartidaLichess(p, ej))}" target="_blank" rel="noopener">${ico('externo', 'peq')} Abrir en Lichess</a>
          <button class="btn primario peq" id="err-traer">${ico('descargar', 'peq')} Traer el análisis</button></div>` : ''}`)
        + (enCurso && !enCurso.listo && !enCurso.error ? `<p class="nota">Stockfish la está analizando aquí mismo… ${enCurso.hechas} de ${enCurso.total} posiciones.</p>`
        : `<p class="nota">${p.origen === 'motor' ? 'Aún sin analizar.' : 'O, sin red,'} Stockfish la analiza aquí mismo, con los mismos colores que Lichess.</p>
          <div class="fila-btn"><button class="btn${p.origen === 'motor' ? ' primario' : ''} peq" id="err-sf">${ico('motor', 'peq')} Analizar con Stockfish</button></div>`);
      cuerpo.querySelector('#err-traer')?.addEventListener('click', traer);
      cuerpo.querySelector('#err-sf')?.addEventListener('click', async ev => {
        ev.currentTarget.disabled = true; ev.currentTarget.textContent = 'Analizando…';
        const tic = setInterval(() => { if (!cuerpo.isConnected) return clearInterval(tic); const x = J.estadoAnalisis(id); const b = cuerpo.querySelector('#err-sf'); if (b && x) b.textContent = `Analizando… ${x.hechas} de ${x.total}`; }, 400);
        await J.analizar(id); clearInterval(tic);
        if (!cuerpo.isConnected) return;
        if (analisisDe(id)) { aviso('Análisis de Stockfish listo'); pintar(true); } else pintarAnalisis();
      });
      return;
    }
    const mios = a.e.filter(x => esMia(p, x.ply)), rival = a.e.filter(x => !esMia(p, x.ply));
    // Oportunidad perdida: tu rival acaba de fallar (error o grave) y en tu jugada siguiente fallas tú
    const fallo = new Map(rival.filter(x => x.t !== 'i').map(x => [x.ply, x]));
    const opDe = x => (x.t !== 'i' && fallo.get(x.ply - 1)) || null;
    const perdidas = mios.filter(opDe);
    const n = (l, t) => l.filter(x => x.t === t).length;
    resumenE.textContent = `${a.motor ? 'hecho' : 'traído'} el ${fechaCorta(a.fecha)}`;
    const visibles = mios.filter(x => conImprecisiones || x.t !== 'i');
    // (6.22.0) En Freestyle no se crean ejercicios: se practica al momento
    const fs = J.esFreestyle(p);
    const pendConv = fs ? [] : visibles.filter(x => !ms.find(m => m.ply === x.ply) && !quitado(p, x.ply));
    cuerpo.innerHTML = `<div class="err-cifras">
        <div class="ev-b"><b>${n(mios, 'b')}</b><span>${n(mios, 'b') === 1 ? 'error grave' : 'errores graves'}</span></div>
        <div class="ev-m"><b>${n(mios, 'm')}</b><span>${n(mios, 'm') === 1 ? 'error' : 'errores'}</span></div>
        <div class="ev-i"><b>${n(mios, 'i')}</b><span>${n(mios, 'i') === 1 ? 'imprecisión' : 'imprecisiones'}</span></div>
        ${a.prec ? `<div><b>${Math.round(a.prec.yo)}%</b><span>precisión</span></div>` : ''}</div>
      <p class="nota">Tu rival: ${n(rival, 'b')} ${n(rival, 'b') === 1 ? 'grave' : 'graves'}, ${n(rival, 'm')} ${n(rival, 'm') === 1 ? 'error' : 'errores'}, ${n(rival, 'i')} ${n(rival, 'i') === 1 ? 'imprecisión' : 'imprecisiones'}${a.prec?.rival != null ? ` · ${Math.round(a.prec.rival)}% de precisión` : ''}. En la lista de jugadas: <span class="ev-ley ev-i">imprecisión</span> <span class="ev-ley ev-m">error</span> <span class="ev-ley ev-b">error grave</span> <span class="ev-ley ev-r">error del rival: tu oportunidad</span></p>
      ${perdidas.length ? `<p class="nota op-resumen"><b>${perdidas.length} ${perdidas.length === 1 ? 'oportunidad perdida' : 'oportunidades perdidas'}</b>: tu rival falló y en la jugada siguiente fallaste tú. Son los errores que más enseñan.</p>` : ''}
      ${!mios.length ? `<p class="nada peq">${a.motor ? 'Stockfish' : 'Lichess'} no marcó errores tuyos. ¡Bien jugada!</p>` : !visibles.length ? '<p class="nada peq">Solo imprecisiones: márcalas abajo si quieres verlas.</p>'
      : `<div class="err-grid">${visibles.map(x => { const hay = ms.find(m => m.ply === x.ply);
        return `<div class="err-card ev-${x.t}">
          <button type="button" class="err-dg" data-ver="${x.ply}" aria-label="Ver en el tablero">${diagrama(ej, { orientacion: p.color || 'white', ply: x.ply })}</button>
          <div class="err-txt"><span class="err-tipo">${NOMBRE_EV[x.t]}</span>
            <b>${esc(etiquetaJ(ej, x.ply))}${SIGNO_EV[x.t]}</b>
            <small>Lo mejor: <b>${esc(verSan(x.mejor))}</b>${x.ev ? ` · ${esc(x.ev)}` : ''}</small>
            ${quitado(p, x.ply) && !hay?.es_ejercicio ? '<small class="err-quitado">Quitado de las tarjetas</small>' : ''}${conceptoDeError(p, x)}
            <select class="err-porque" data-porque="${x.ply}" aria-label="Por qué fallaste (opcional)"><option value="">¿Por qué? (opcional)</option>${Object.entries(PORQUE).map(([k, t]) => `<option value="${k}"${a.porque?.[x.ply] === k ? ' selected' : ''}>${t}</option>`).join('')}</select>
            ${opDe(x) ? `<small class="op-perdida">Oportunidad perdida: tu rival acababa de fallar (${esc(etiquetaJ(ej, x.ply - 1))}${SIGNO_EV[opDe(x).t]}) y aquí podías ponerte por delante.</small>` : ''}</div>
            <div class="err-acc"><a class="btn peq" href="#/repaso?error=${id}:${x.ply}">Practicar</a><a class="btn peq" href="#/jugar?de=partida&id=${id}&ply=${x.ply}" title="Juega desde antes de tu error contra Stockfish">${ico('motor', 'peq')} Revancha</a>
              ${hay?.es_ejercicio ? `<a class="btn peq ya-ejercicio" href="#/momento/${hay.id}">${ico('check', 'peq')} Ya es ejercicio</a>`
                : quitado(p, x.ply) && !fs ? `<button type="button" class="btn peq" data-volver="${x.ply}">Volver a practicarlo</button>`
                : hay ? `<a class="btn peq" href="#/momento/${hay.id}">Ver el momento</a>` : fs ? '' : `<button type="button" class="btn primario peq" data-conv="${x.ply}">Convertir en ejercicio</button>`}</div></div>`; }).join('')}</div>`}
      <div class="err-pie">${n(mios, 'i') ? `<label class="check"><input type="checkbox" id="err-imp"${conImprecisiones ? ' checked' : ''}><span>Ver también ${n(mios, 'i') === 1 ? 'la imprecisión' : `las ${n(mios, 'i')} imprecisiones`}</span></label>` : '<span></span>'}
        ${p.lichess_id && !a.motor ? `<button type="button" class="btn-lichess peq" id="err-traer">Volver a traer</button>` : ''}</div>
      ${pendConv.length > 1 ? `<div class="fila-btn"><button type="button" class="btn primario" id="err-todos">${ico('mas', 'peq')} Convertir todos (${pendConv.length})</button></div>
      <p class="nota">Pasan a ejercicios con la jugada buena de Stockfish, y la app te propone su ficha y el tipo de error. Tú solo los revisas y escribes «Qué pasó».</p>` : ''}
      <p class="nota">${fs ? 'Freestyle: «Practicar» la prueba al momento, sin guardar nada (sus posiciones no se dan en el clásico).' : '«Practicar» no cuenta en nada; «Convertir en ejercicio» lo mete en tu repaso.'}</p>`;
    cuerpo.querySelectorAll('[data-porque]').forEach(s => s.addEventListener('change', async () => {
      const pq = { ...(p.analisis?.porque || {}) }; if (s.value) pq[s.dataset.porque] = s.value; else delete pq[s.dataset.porque];
      p.analisis = { ...(p.analisis || a), porque: pq }; await D.guardar('partidas', p);
    }));
    cuerpo.querySelector('#err-imp')?.addEventListener('change', e => { conImprecisiones = e.target.checked; pintarAnalisis(); });
    cuerpo.querySelector('#err-todos')?.addEventListener('click', async e => {
      e.currentTarget.disabled = true;
      let n = 0;
      for (const x of pendConv) if (await convertirError(p, ej, x)) n++;
      aviso(`${n} ${n === 1 ? 'ejercicio creado' : 'ejercicios creados'}: revisa su ficha y su tipo, y escribe «Qué pasó»`);
      pintar(true);
    });
    cuerpo.querySelector('#err-traer')?.addEventListener('click', traer);
  };
  // Guarda lo leído (solo si casa con esta partida) y lo pinta
  const leer = async (texto, prec = null, extra = null) => {
    const an = analisisDeTexto(texto, ej, prec, extra);
    if (!an.analisis) {
      cuerpo.insertAdjacentHTML('afterbegin', `<p class="nada peq err-msg">${an.motivo === 'otra-partida' ? 'Ese análisis es de otra partida: sus jugadas no coinciden con esta.' : 'Esta partida aún no tiene el análisis por ordenador en Lichess. Ábrela allí, pulsa «Análisis por ordenador» (pestaña del análisis), espera a que termine y vuelve a traerlo.'}</p>`);
      return false;
    }
    p.analisis = { ...an.analisis, ...(p.analisis?.porque ? { porque: p.analisis.porque } : {}), ...(p.analisis?.quitados ? { quitados: p.analisis.quitados } : {}) };   // tus porqués y lo que quitaste no se pierden al volver a traerlo
    p.analizada = true;
    await D.guardar('partidas', p);
    vis.marcarErrores(marcasDe(analisisDe(id), p), detallesDe(analisisDe(id), p)); ponerGrafica();
    pintarAnalisis();
    return true;
  };
  async function traer(e) {
    const b = e.currentTarget; b.disabled = true; const t0 = b.textContent; b.textContent = 'Pidiendo a Lichess…';
    v.querySelectorAll('.err-msg').forEach(x => x.remove());
    try { const { texto, prec, extra } = await traerAnalisis(p); if (await leer(texto, prec, extra)) aviso('Análisis traído de Lichess'); }
    catch (err) { cuerpo.insertAdjacentHTML('afterbegin', `<p class="nada peq err-msg">No se pudo hablar con Lichess (${esc(err.message)}). ¿Tienes conexión? También puedes pegar el PGN anotado.</p>`); }
    if (b.isConnected) { b.disabled = false; b.textContent = t0; }
  }
  v.querySelector('#err-leer').addEventListener('click', async () => {
    v.querySelectorAll('.err-msg').forEach(x => x.remove());
    if (await leer(v.querySelector('#err-txt').value)) { v.querySelector('.err-pegar').open = false; v.querySelector('#err-txt').value = ''; aviso('Análisis leído'); }
  });
  cuerpo.addEventListener('click', async e => {
    const d = e.target.closest('[data-ver]');
    if (d) { vis.ir(+d.dataset.ver + 1); v.querySelector('#tablero-partida').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    const vu = e.target.closest('[data-volver]');
    if (vu) {   // vuelve con los comentarios que tenía; si borraste el momento, se hace otra vez
      vu.disabled = true; const ply = +vu.dataset.volver, hay = momentosDe(id).find(m => m.ply === ply && m.pgn), x = analisisDe(id).e.find(y => y.ply === ply);
      if (hay) await quitarDeTarjetas(hay, false); else if (!(x && await convertirError(p, ej, x))) return aviso('No he podido preparar el ejercicio');
      aviso('Vuelve a tus tarjetas'); return pintar(true);
    }
    const b = e.target.closest('[data-conv]'); if (!b) return;
    const x = analisisDe(id).e.find(y => y.ply === +b.dataset.conv), m = x && await convertirError(p, ej, x);
    if (!m) return alert('No he podido leer la jugada buena de Lichess en esta posición. Márcala a mano con «Marcar tu jugada».');
    aviso(m.concepto_id ? 'Ejercicio creado: revisa la ficha y el tipo que te propongo' : 'Ejercicio creado: elige su ficha (el tema) y el tipo de error');
    ir('#/momento/' + m.id);
  });
  pintarAnalisis();
}

function vEditarPartida(v, id, q) {
  editando = true;
  const p = D.obtener('partidas', id);
  if (!p) return ir('#/partidas');
  const solo = q.get('campo') === 'leccion';
  const paso = PA.PASOS.find(x => x.clave === 'leccion');
  const sel = (n, ops, val) => `<select name="${n}">${ops.map(([k, t]) => `<option value="${k}" ${val === k ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
  v.innerHTML = `
    <div class="cab-vista"><a href="#/partida/${id}" class="btn-ico" id="volver">${ico('atras')}</a><h1>${solo ? 'La lección' : 'Editar partida'}</h1></div>
    <form id="f-partida" class="form">
      ${solo ? '' : `
      <div class="dos"><label>Rival<input name="rival" value="${esc(p.rival || '')}" maxlength="60"></label>
        <label>Jugué con${sel('color', [['', '—'], ['white', 'Blancas'], ['black', 'Negras']], p.color || '')}</label></div>
      <div class="dos"><label>Resultado${sel('resultado', [['', '—'], ['1-0', '1-0 (ganan blancas)'], ['0-1', '0-1 (ganan negras)'], ['1/2-1/2', '½-½ (tablas)']], p.resultado || '')}</label>
        <label>Ritmo${sel('ritmo', [['', '—'], ['bala', 'Bala'], ['blitz', 'Blitz'], ['rápida', 'Rápida'], ['clásica', 'Clásica'], ['correspondencia', 'Correspondencia']], p.ritmo || '')}</label></div>
      <div class="dos"><label>Fecha<input type="date" name="fecha" value="${esc(p.fecha || '')}"></label>
        <label>Apertura<input name="apertura" value="${esc(p.apertura || '')}" maxlength="120"></label></div>
      <div class="dos"><label>Mi Elo<input name="elo_propio" inputmode="numeric" value="${p.elo_propio || ''}"></label>
        <label>Elo del rival<input name="elo_rival" inputmode="numeric" value="${p.elo_rival || ''}"></label></div>
      <label>Contexto de la partida <small class="ayuda-paso">Lo que quieras recordar: torneo, ronda, ritmo, quién era el rival, cómo llegabas. Escríbelo a tu manera.</small>
        <textarea name="notas" rows="3" placeholder="Liga · tablero 3 · 90+30 · rival 1850 FIDE · llegué cansado">${esc(p.notas || '')}</textarea></label>
      <label class="check"><input type="checkbox" name="analizada" ${p.analizada ? 'checked' : ''}><span>Ya la he analizado con el motor</span></label>`}
      <label>La lección<small class="ayuda-paso">${esc(paso.ayuda)}</small><textarea name="leccion" rows="${solo ? 6 : 3}" placeholder="Antes de cambiar piezas, mira qué estructura queda.">${esc(p.leccion || '')}</textarea></label>
      <div class="botones"><button class="btn primario" type="submit">Guardar</button>
        ${solo ? '' : `<button type="button" class="btn peligro" id="borrar-p">${ico('borrar', 'peq')} Borrar partida</button>`}</div>
    </form>`;
  const f = v.querySelector('#f-partida');
  if (solo) f.leccion.focus();
  protegerSalida(v);
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const val = k => (f.elements[k] ? f.elements[k].value.trim() : undefined);
    if (!solo) {
      Object.assign(p, { rival: val('rival') || null, color: val('color') || null, resultado: val('resultado') || null, ritmo: val('ritmo') || null,
        fecha: val('fecha') || null, apertura: val('apertura') || null, elo_propio: +val('elo_propio') || null, elo_rival: +val('elo_rival') || null,
        analizada: f.analizada.checked, notas: val('notas') || null });
    }
    p.leccion = val('leccion') || null;
    await D.guardar('partidas', p);
    editando = false; aviso('Guardado'); ir('#/partida/' + id);
  });
  v.querySelector('#borrar-p')?.addEventListener('click', async () => {
    if (!confirm('¿Borrar esta partida con sus momentos clave?')) return;
    for (const m of momentosDe(id)) await D.borrar('momentos', m.id);
    const motor = D.obtener('partidas', id)?.origen === 'motor';
    await D.borrar('partidas', id);
    editando = false; aviso('Partida borrada'); ir(motor ? '#/motor-partidas' : '#/partidas');
  });
}

// Comentar las jugadas de la partida (tus ideas, antes del motor)
// «Sugerir comentario» en tus partidas: la idea de la jugada y, si tienes una ficha de
// ese concepto en tu cuaderno, su nombre (para que lo relaciones al repasar)
const IDEA_FICHA = { clavada: ['clavada'], enfilada: ['enfilada', 'rayos x'], doble: ['doble ataque', 'ataque doble', 'horquilla'], descubierto: ['descubiert'],
  ruptura: ['ruptura'], cadena: ['cadena'], puesto: ['puesto avanzado', 'casilla fuerte', 'avanzada'], columna: ['columna abierta', 'columna'], septima: ['septima'],
  fianchetto: ['fianchetto'], enroque: ['enroque'], desarrollo: ['desarrollo'], centro: ['centro'], pasado: ['peon pasado'], 'ataque-rey': ['ataque al rey', 'ataque sobre el rey'],
  final: ['rey activo', 'actividad del rey'], mate: ['mate'] };
const sinTildes = x => String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
function sugerirConFichas(fen, uci, san, previa) {
  const { texto, ideas } = sugerirConIdeas(fen, uci, san, previa);
  if (!texto) return '';
  const fichas = conceptos(), elegidas = [];
  for (const i of ideas) {
    const c = (IDEA_FICHA[i] || []).map(k => fichas.find(f => sinTildes(f.titulo).includes(k))).find(Boolean);
    if (c && !elegidas.includes(c)) elegidas.push(c);
  }
  return elegidas.length ? `${texto} (Concepto: ${elegidas.slice(0, 2).map(c => c.titulo).join(', ')}.)` : texto;
}
function vComentarPartida(v, id) {
  editando = true;
  const p = D.obtener('partidas', id);
  const ej = p && leerPgn(p.pgn);
  if (!ej) return ir('#/partidas');
  const antes = sanesDe(ej).join(' ');
  let cambios = false;
  v.innerHTML = `
    <div class="cab-vista ej-cab">
      <a href="#/partida/${id}" class="btn-ico" id="volver">${ico('atras')}</a>
      <div class="ej-tit"><h1>Comentar jugadas</h1><small>vs ${esc(p.rival || 'rival')}</small></div>
      <button class="btn primario peq" id="guardar">Guardar</button>
    </div>
    <div id="editor" class="editor"></div>
    <div class="ej-pie"><details class="ayuda-linea" open><summary>Cómo hacerlo</summary>
      <p>${esc(PA.PASOS.find(x => x.clave === 'comentarios').ayuda)}</p>
      <p class="nota">Elige una jugada en la lista o con las flechas y escribe en «Comentario». Si la app reconoce la idea de la jugada (desarrollo, ruptura, clavada, ataque al rey…), aparece «Sugerir comentario»: lo escribe por ti y tú lo corriges. También puedes dibujar flechas. No cambies las jugadas: aquí solo se comenta.</p></details></div>`;
  const ed = crearEditor(v.querySelector('#editor'), ej, { orientacion: p.color || 'white', pedirPromocion, sugerir: sugerirConFichas, alCambiar: () => { cambios = true; } });
  limpiezas.push(ed.cerrar);
  protegerSalida(v, () => cambios);
  v.querySelector('#guardar').addEventListener('click', async () => {
    const err = ed.confirmar(); if (err) return alert(err);
    if (sanesDe(ej).join(' ') !== antes && !confirm('Has cambiado jugadas de la partida. ¿Guardar así? Los momentos marcados podrían no coincidir.')) return;
    // Conserva la cabecera del PGN (jugadores, torneo…) que tienen las partidas modelo
    const cab = (p.pgn.match(/^\s*\[\w+\s+"[^"]*"\]\s*$/gm) || []).map(l => l.trim()).filter(l => !/^\[(SetUp|FEN)\s/.test(l)).join('\n');
    const cuerpo = aPgn(ej);
    p.pgn = cab ? cab + (cuerpo.startsWith('[') ? '\n' : '\n\n') + cuerpo : cuerpo;
    await D.guardar('partidas', p);
    editando = false; aviso('Comentarios guardados'); ir('#/partida/' + id);
  });
}

// Un momento clave: qué pasó, la jugada buena, su ficha y, si quieres, ejercicio
function vMomento(v, id, q) {
  editando = true;
  const nuevo = id === 'nuevo';
  const m = nuevo ? { partida_id: q.get('partida'), ply: Math.max(0, +q.get('ply') || 0), tipo: 'error', comentario: '', concepto_id: null, es_ejercicio: false } : D.obtener('momentos', id);
  const p = m && D.obtener('partidas', m.partida_id);
  const ej = p && leerPgn(p.pgn);
  if (!ej) return ir('#/partidas');
  m.fen = m.fen || fenAntes(ej, m.ply);
  const jugada = ej.jugadas[m.ply];
  const jugueYo = jugada && (m.ply % 2 === 0) === (p.color !== 'black');
  const modelo = esModelo(p);
  // En una partida modelo, la solución propuesta es la jugada del maestro y cómo siguió
  const pos = (m.pgn && leerPgn(m.pgn)) || (modelo && jugada && leerPgn(`[SetUp "1"]\n[FEN "${m.fen}"]\n\n${ej.jugadas.slice(m.ply, m.ply + 3).map(j => j.san).join(' ')} *`)) || ejemploVacio(m.fen);
  if (nuevo && modelo) { m.tipo = 'clave'; m.es_ejercicio = true; }
  const conPropuesta = !nuevo && ponerPropuesta(pos, id, 0);
  pos.pistas = { ...(m.pistas || {}) };   // tus pistas escritas, fuera del PGN
  const fichas = conceptos().sort((a, b) => a.titulo.localeCompare(b.titulo, 'es'));
  let cambios = conPropuesta;
  v.innerHTML = `
    <div class="cab-vista ej-cab">
      <a href="#/partida/${p.id}" class="btn-ico" id="volver">${ico('atras')}</a>
      <div class="ej-tit"><h1>${nuevo ? 'Nuevo momento' : 'Momento clave'}</h1><small>${modelo ? jugadoresHtml(p, { enlaces: false }) : 'vs ' + esc(p.rival || 'rival')}${jugada ? ' · ' + esc(etiquetaJ(ej, m.ply)) : ''}</small></div>
      <button class="btn primario peq" id="guardar">Guardar</button>
    </div>
    ${nuevo ? '' : `<div class="fila-rev">${botonRevisada(m)}</div>`}
    <div class="segmento" id="tipo">${Object.entries(TIPO_MOMENTO).map(([k, t]) => `<button data-t="${k}" class="${m.tipo === k ? 'on ' + k : ''}">${t}</button>`).join('')}</div>
    ${jugada ? `<p class="nota">En la partida se jugó <b>${esc(etiquetaJ(ej, m.ply))}</b>${modelo ? '. Abajo, la posición de antes y la jugada del maestro como solución (cámbiala si el libro da otra).' : (jugueYo ? ' (tu jugada)' : ' (jugada del rival)') + '. Abajo, la posición de antes.'}</p>` : ''}
    <div id="editor" class="editor"></div>
    <div class="ej-pie">
      <p class="nota">Si fue un error, juega en el tablero <b>la jugada buena</b> (y, si quieres, cómo sigue).</p>
      <label class="form solo"><span>${modelo ? 'La idea <small>qué hay que ver en esta posición</small>' : 'Qué pasó <small>lo que pensabas, lo que no viste</small>'}</span>
        <textarea id="m-com" rows="3" placeholder="No vi que el caballo quedaba clavado…">${esc(m.comentario || '')}</textarea></label>
      <label class="form solo"><span>Concepto de tu cuaderno</span>
        <select id="m-concepto"><option value="">Ninguno</option>${fichas.map(c => `<option value="${c.id}" ${m.concepto_id === c.id ? 'selected' : ''}>${esc(c.titulo)}</option>`).join('')}</select></label>
      <a class="nota" id="m-nueva-ficha" href="#/editar/nuevo">¿No está la ficha? Crear una nueva</a>
      ${selectorTambien(m.otras_fichas || [], m.concepto_id)}
      <div class="tipo-error" id="te"${m.tipo === 'error' ? '' : ' hidden'}>
        <span class="te-tit">Tipo de error <small id="te-sug"></small></span>
        <div class="te-ops">${Object.entries(PA.TIPOS_ERROR).map(([k, x]) => `<button type="button" data-te="${k}" class="${m.tipo_error === k ? 'on' : ''}"><b>${x.nombre}</b><small>${x.ayuda}</small></button>`).join('')}</div>
      </div>
      <label class="check"><input type="checkbox" id="m-ejercicio" ${m.es_ejercicio ? 'checked' : ''}><span>Usar como ejercicio de repaso <small>— la primera jugada que juegues es la solución; si sigues jugando, el repaso continúa con ellas</small> <b class="m-calc" id="m-calc"></b></span></label>
      <div class="fila-btn">
        <a class="btn peq" href="#/pregunta/nueva?texto=${encodeURIComponent(`Partida contra ${p.rival || 'rival'}${jugada ? ', ' + etiquetaJ(ej, m.ply) : ''}: `)}&pgn=${encodeURIComponent(`[FEN "${m.fen}"]`)}">${ico('guia', 'peq')} Preguntar al maestro</a>
      </div>
      ${nuevo ? '' : `<button class="btn peligro" id="borrar">${ico('borrar', 'peq')} Borrar este momento</button>`}
    </div>`;
  const ed = crearEditor(v.querySelector('#editor'), pos, { orientacion: p.color || 'white', pedirPromocion, alternativas: true, alCambiar: () => { cambios = true; decirCalculable(); } });
  function decirCalculable() { v.querySelector('#m-calc').textContent = textoCalculable(tuyasDesde(pos, 0)); }
  decirCalculable();
  limpiezas.push(ed.cerrar);
  // Tipo de error: la app sugiere (por la ficha enlazada o la posición) y tú eliges
  let tipoError = m.tipo_error || null;
  const sugerir = () => {
    const c = D.obtener('conceptos', v.querySelector('#m-concepto').value);
    const sg = PA.sugerirTipoError({ bloque: c && bloqueRaiz(c.bloque_id)?.nombre, titulo: c?.titulo, ply: m.ply, fen: m.fen });
    v.querySelector('#te-sug').textContent = sg ? `· la app sugiere ${PA.TIPOS_ERROR[sg.tipo].nombre} (${sg.porque})` : '· elige el que mejor lo describa';
    v.querySelectorAll('[data-te]').forEach(b => { b.className = [b.dataset.te === tipoError && 'on', sg && b.dataset.te === sg.tipo && 'sug'].filter(Boolean).join(' '); });
  };
  sugerir();
  v.querySelector('#m-concepto').addEventListener('change', sugerir);
  v.querySelector('.te-ops').addEventListener('click', e => {
    const b = e.target.closest('[data-te]'); if (!b) return;
    tipoError = tipoError === b.dataset.te ? null : b.dataset.te; cambios = true; sugerir();
  });
  v.querySelector('#tipo').addEventListener('click', e => {
    const b = e.target.closest('[data-t]'); if (!b) return;
    m.tipo = b.dataset.t; cambios = true;
    v.querySelectorAll('#tipo button').forEach(x => { x.className = x === b ? 'on ' + x.dataset.t : ''; });
    v.querySelector('#te').hidden = m.tipo !== 'error';
  });
  v.querySelectorAll('#m-com, #m-concepto, #m-ejercicio').forEach(x => x.addEventListener('input', () => { cambios = true; }));
  montarTambien(v, () => { cambios = true; }, v.querySelector('#m-concepto'));
  if (!nuevo) montarRevisada(v, m, x => D.guardar('momentos', x));
  protegerSalida(v, () => cambios);
  v.querySelector('#guardar').addEventListener('click', async () => {
    const err = ed.confirmar(); if (err) return alert(err);
    const comoEj = v.querySelector('#m-ejercicio').checked;
    if (comoEj && !pos.jugadas.length) return alert('Para usarlo como ejercicio, juega en el tablero la jugada buena: será la solución.');
    Object.assign(m, { comentario: v.querySelector('#m-com').value.trim() || null, concepto_id: v.querySelector('#m-concepto').value || null,
      tipo_error: m.tipo === 'error' ? tipoError : null,
      es_ejercicio: comoEj, pgn: pos.jugadas.length || pos.comentario0 ? aPgn(pos) : null });
    const otrasM = tambienElegidas(v, m.concepto_id);
    if (otrasM.length || m.otras_fichas) m.otras_fichas = otrasM;
    const pistasM = Object.fromEntries(Object.entries(pos.pistas || {}).filter(([k, t]) => +k < pos.jugadas.length && String(t).trim()).map(([k, t]) => [k, String(t).trim()]));
    if (Object.keys(pistasM).length || m.pistas) m.pistas = pistasM;
    if (m.revisada_en) m.revisada_en = R.hoyISO();
    await D.guardar('momentos', m);
    editando = false;
    aviso(comoEj ? 'Momento guardado' + (m.revisada_en ? '' : ': ponle el tick cuando lo des por bueno') : 'Momento guardado');
    ir(enPausa() || volverTras('#/partida/' + p.id));
  });
  v.querySelector('#borrar')?.addEventListener('click', async () => {
    if (!confirm('¿Borrar este momento?')) return;
    if (m.tipo === 'error') await ponerQuitado(p, m.ply, true);   // si no, la app lo volvería a convertir
    await D.borrar('momentos', m.id);
    const antes = enPausa() || volverTras('#/partida/' + p.id);
    editando = false; ir(antes.startsWith('#/ejm/') ? '#/partida/' + p.id : antes);
  });
}

// Un consejo para el tipo de error que más se repite
const CONSEJO_ERROR = {
  tactico: 'Haz cada día unos ejercicios de táctica (en tu repaso o en Lichess) y enlaza cada error con su ficha de motivo táctico.',
  calculo: 'Antes de jugar, calcula hasta el final y vuelve a mirar la posición: ¿qué jugada fuerte tiene el rival? Practica con «A ciegas».',
  plan: 'Antes de mover, pregúntate qué quieres hacer en las próximas jugadas y dónde van tus piezas. Coméntalo con tu maestro.',
  apertura: 'Entrena tus aperturas y añade a tu repertorio las jugadas del rival que te sorprendieron.',
  final: 'Repasa tus fichas de finales y técnica: son pocas posiciones que se repiten mucho.',
  descuido: 'Antes de cada jugada: ¿qué amenaza el rival? ¿qué piezas tengo colgadas? Un minuto de comprobación ahorra muchos puntos.',
};

// Dónde se sale tu repertorio en tus partidas: las jugadas que más se repiten
function seccionDesvios(ps) {
  const m = new Map();
  for (const p of ps) {
    const ej = leerPgn(p.pgn), rep = repDePartida(p, ej);
    if (!rep.apertura || !['yo', 'rival'].includes(rep.estado) || !ej?.jugadas[rep.ply]) continue;
    const k = `${rep.estado}|${rep.apertura.id}|${rep.linea?.id || ''}|${ej.jugadas.slice(0, rep.ply + 1).map(j => j.san).join(' ')}`;
    const x = m.get(k) || { rep, jugada: etiquetaJ(ej, rep.ply), n: 0, d: 0 };
    x.n++; if (PA.miResultado(p) === 'derrota') x.d++;
    m.set(k, x);
  }
  const l = [...m.values()].sort((a, b) => b.n - a.n || b.d - a.d).slice(0, 8);
  if (!l.length) return '';
  return `<h3 class="sec">Dónde se sale tu repertorio</h3>
    <div class="lista">${l.map(x => {
      const href = x.rep.linea ? `#/linea/${x.rep.apertura.id}?l=${x.rep.linea.id}` : `#/apertura/${x.rep.apertura.id}`;
      return `<a class="fila-c" href="${href}"><span class="fila-txt"><b>${x.rep.estado === 'yo' ? 'Tú te sales' : x.rep.ply < 6 ? 'Respuesta sin preparar' : 'El rival se sale'}: ${esc(x.jugada)}</b>
        <small>${esc(x.rep.apertura.nombre)}${x.rep.linea?.nombre ? ' · ' + esc(x.rep.linea.nombre) : ''} · ${x.n} ${x.n === 1 ? 'partida' : 'partidas'}${x.d ? ` · ${x.d} ${x.d === 1 ? 'derrota' : 'derrotas'}` : ''}</small></span>${ico('flecha', 'peq')}</a>`;
    }).join('')}</div>
    <p class="nota">Si eres tú, entrena esa línea. Si es el rival y se repite, añade su jugada como línea nueva.</p>`;
}
function vResumenPartidas(v) {
  v.innerHTML = `<div class="cab-vista"><a href="#/partidas" class="btn-ico">${ico('atras')}</a><h1>Resumen</h1></div>
    <p class="nota">Tus gráficas de partidas (Elo, errores graves, punto débil) están en <a href="#/progreso?tab=partidas">Mi progreso → Partidas</a>.</p>` + htmlResumenPartidas();
}
function htmlResumenPartidas() {
  const ps = partidas();
  const s = PA.resumen(ps, D.lista('momentos').filter(m => { const pa = D.obtener('partidas', m.partida_id); return pa && !esModelo(pa); }));
  const marcador = x => `<span class="marcador"><b class="ok">${x.v}</b> <b class="reg">${x.t}</b> <b class="ko">${x.d}</b></span>`;
  const ejercicios = D.lista('momentos').filter(m => m.es_ejercicio && !esModelo(D.obtener('partidas', m.partida_id))).length;
  return `
    <div class="cifras">
      <div><b>${s.total.n}</b><span>partidas</span></div>
      <div><b>${s.total.n ? Math.round((s.total.v + s.total.t / 2) / s.total.n * 100) : 0}%</b><span>puntos</span></div>
      <div><b>${ejercicios}</b><span>ejercicios</span></div>
    </div>
    <div class="lista">
      <div class="fila-c"><span class="fila-txt"><b>♔ Con blancas</b><small>${s.porColor.white.n} partidas</small></span>${marcador(s.porColor.white)}</div>
      <div class="fila-c"><span class="fila-txt"><b>♚ Con negras</b><small>${s.porColor.black.n} partidas</small></span>${marcador(s.porColor.black)}</div>
    </div>
    ${htmlPorApertura(ps) || '<p class="nada peq">Sin partidas todavía.</p>'}
    ${seccionDesvios(ps)}
    <h3 class="sec">Tus errores por tipo</h3>
    ${s.porTipo.length ? `<div class="tipos-err">${s.porTipo.map(x => `<div class="te-barra"><span class="te-nombre"><b>${esc(PA.TIPOS_ERROR[x.tipo].nombre)}</b><small>${x.n} ${x.n === 1 ? 'error' : 'errores'}</small></span>
        <span class="te-pista"><span style="width:${x.pct}%"></span></span><b class="te-pct">${x.pct}%</b></div>`).join('')}</div>
      <p class="nota">Sobre ${s.conTipo} ${s.conTipo === 1 ? 'error' : 'errores'} con tipo elegido.${s.sinTipo ? ` ${s.sinTipo} ${s.sinTipo === 1 ? 'error no tiene' : 'errores no tienen'} tipo todavía: ábrelos y elígelo.` : ''}</p>
      ${s.porTipo[0].pct >= 40 && s.conTipo >= 3 ? `<div class="pista"><b>Lo que más se repite: ${esc(PA.TIPOS_ERROR[s.porTipo[0].tipo].nombre.toLowerCase())}</b><p>${esc(CONSEJO_ERROR[s.porTipo[0].tipo])}</p></div>` : ''}`
      : `<p class="nada peq">${s.sinTipo ? `Tienes ${s.sinTipo} ${s.sinTipo === 1 ? 'error' : 'errores'} sin tipo. Abre cada momento y elige de qué tipo fue: aquí verás el porcentaje de cada uno.` : 'Cuando marques errores en tus partidas y elijas su tipo, aquí verás el porcentaje de cada uno.'}</p>`}
    <h3 class="sec">Mis errores por tema</h3>
    ${s.repetidos.length ? `<div class="tipos-err">${s.repetidos.map(x => { const c = D.obtener('conceptos', x.id); return c ? `<a class="te-barra" href="#/concepto/${c.id}"><span class="te-nombre"><b>${esc(c.titulo)}</b><small>${x.n} ${x.n === 1 ? 'error' : 'errores'}</small></span><span class="te-pista"><span style="width:${Math.round(x.n / s.repetidos[0].n * 100)}%"></span></span><b class="te-pct">${x.n}</b></a>` : ''; }).join('')}</div>
      <p class="nota">El tema es la ficha que enlazas a cada error. Buen material para tu próxima clase.</p>` : '<p class="nada peq">Cuando enlaces tus errores con fichas del cuaderno (el tema: clavada, descubierta…), aquí verás los que más se repiten.</p>'}
    ${s.sinConcepto ? `<p class="nota">${s.sinConcepto} ${s.sinConcepto === 1 ? 'error sin concepto enlazado' : 'errores sin concepto enlazado'}.</p>` : ''}`;
}

// Editar los datos y los textos de una apertura. Con ?campo=… se edita un solo
// paso de la guía, con su explicación, para ir completándola poco a poco.
function vEditarApertura(v, id, q) {
  editando = true;
  const nueva = id === 'nueva';
  const a = nueva ? { nombre: '', color: q.get('color') === 'black' ? 'black' : 'white', rol: 'principal', padre_id: D.obtener('repertorio', q.get('padre'))?.id || null, lineas: [], conceptos: [], partidas_modelo: [] } : D.obtener('repertorio', id);
  if (!a) return ir('#/repertorio');
  if (nueva && !a.padre_id && RP.deArriba(aperturas()).filter(x => x.color === a.color && x.rol === 'principal').length >= RP.MAX_ROL.principal) a.rol = 'secundaria';
  // De qué apertura puede colgar: solo de una de primer nivel del mismo color (no hay nietas)
  const tieneHijas = !nueva && RP.hijasDe(aperturas(), a.id).length > 0;
  const posiblesPadres = RP.deArriba(aperturas()).filter(x => x.id !== a.id);
  const campo = nueva ? null : q.get('campo');
  const paso = campo && RP.PASOS.find(p => (p.campo || p.clave) === campo);
  const mostrar = k => !campo || campo === k;
  const ayuda = k => { const p = RP.PASOS.find(x => x.campo === k); return p ? `<small class="ayuda-paso">${esc(p.ayuda)}</small>` : ''; };
  const area = (k, titulo, filas, ph) => mostrar(k) ? `<label>${titulo}${ayuda(k)}<textarea name="${k}" rows="${campo ? 9 : filas}" placeholder="${esc(ph)}">${esc(a[k] || '')}</textarea></label>` : '';
  const todas = conceptos().sort((x, y) => x.titulo.localeCompare(y.titulo, 'es'));
  const marcadas = new Set(a.conceptos || []);
  let partidas = (a.partidas_modelo || []).map(p => ({ ...p }));
  const volver = nueva ? (a.padre_id ? '#/apertura/' + a.padre_id : '#/repertorio') : '#/apertura/' + id;
  const opcionesPadre = color => posiblesPadres.filter(x => x.color === color).map(x => `<option value="${x.id}" ${a.padre_id === x.id ? 'selected' : ''}>${esc(x.nombre)}</option>`).join('');
  v.innerHTML = `
    <div class="cab-vista">
      <a href="${volver}" class="btn-ico" aria-label="Cancelar" id="volver">${ico('atras')}</a>
      <h1>${nueva ? (a.color === 'white' ? 'Nueva apertura' : 'Nueva defensa') : paso ? esc(paso.titulo) : 'Editar apertura'}</h1>
    </div>
    ${paso && !paso.campo ? '' : ''}
    <form id="f-apertura" class="form">
      ${!campo ? `
        <label>Nombre <small>como tú la llamas</small><input name="nombre" required maxlength="80" value="${esc(a.nombre)}" placeholder="${a.color === 'white' ? 'Italiana, Londres, Gambito de dama…' : 'Caro-Kann, Siciliana Najdorf, Nimzoindia…'}"></label>
        <div class="dos">
          <label>Color<select name="color" ${tieneHijas || a.padre_id ? 'disabled' : ''}><option value="white" ${a.color === 'white' ? 'selected' : ''}>Con blancas</option><option value="black" ${a.color === 'black' ? 'selected' : ''}>Con negras</option></select></label>
          <label>Papel<select name="rol"><option value="principal" ${a.rol === 'principal' ? 'selected' : ''}>Principal</option><option value="secundaria" ${a.rol === 'secundaria' ? 'selected' : ''}>Secundaria</option></select></label>
        </div>
        ${tieneHijas ? `<p class="nota">Esta apertura tiene ramas: es de primer nivel y su color no se cambia.</p>`
          : `<label>Rama de <small>si es lo que juegas cuando el rival no entra en otra de tus aperturas</small><select name="padre_id"><option value="">Ninguna: es una apertura propia</option>${opcionesPadre(a.color)}</select></label>`}
        ${nueva ? `<p class="nota">Después de guardar, la app te irá pidiendo cada parte: primero las jugadas que la definen y luego la línea principal, las respuestas del rival, los planes, las celadas…</p>` : `<label>Código ECO <small>opcional, lo ves en el explorador de Lichess</small><input name="eco" maxlength="8" value="${esc(a.eco || '')}" placeholder="B12"></label>`}` : ''}
      ${nueva ? '' : `
        ${area('ideas', 'Objetivos de la apertura', 4, 'Qué busco con ella…')}
        ${area('estructura', 'Estructura de peones', 3, 'Cómo quedan los peones…')}
        ${area('planes', 'Planes del medio juego', 5, 'Mi plan: …\nEl plan del rival: …')}
        ${area('rupturas', 'Rupturas', 3, '…c5 para atacar el centro…')}
        ${area('tacticas', 'Tácticas típicas', 3, 'Clavada del Nc6 con el alfil…')}
        ${mostrar('partidas') ? `<fieldset class="rel"><legend>Partidas modelo</legend>${ayuda('partidas')}
          <div id="partidas"></div>
          <button type="button" class="btn peq" id="mas-partida">${ico('mas', 'peq')} Añadir partida</button></fieldset>` : ''}
        ${mostrar('conceptos') ? `<fieldset class="rel"><legend>Conceptos de tu cuaderno</legend>${ayuda('conceptos')}
          ${todas.length ? `<input type="search" class="filtro-rel" placeholder="Filtrar fichas…">
          <div class="rel-lista">${todas.map(c => `<label class="check"><input type="checkbox" value="${c.id}" ${marcadas.has(c.id) ? 'checked' : ''}><span>${esc(c.titulo)}</span></label>`).join('')}</div>`
          : '<p class="nada peq">Aún no tienes fichas en tu cuaderno.</p>'}</fieldset>` : ''}
        ${mostrar('revisada') ? `${campo ? `<p class="nota">${esc(RP.PASOS.find(p => p.clave === 'revisada').ayuda)}</p>` : ''}
          <label class="check"><input type="checkbox" name="revisada" ${a.revisada ? 'checked' : ''}><span>Revisada con mi maestro</span></label>
          ${campo ? `<a class="btn" href="#/pregunta/nueva?texto=${encodeURIComponent(`Repertorio · ${a.nombre}: `)}">${ico('guia', 'peq')} Apuntar una pregunta para el maestro</a>` : ''}` : ''}`}
      <div class="botones">
        <button class="btn primario" type="submit">Guardar</button>
        ${!nueva && !campo ? `<button type="button" class="btn peligro" id="borrar-ap">${ico('borrar', 'peq')} Borrar apertura</button>` : ''}
      </div>
      ${campo ? `<a class="nota" href="#/editar-apertura/${id}">Editar toda la apertura</a>` : ''}
    </form>`;
  const f = v.querySelector('#f-apertura');
  const pintarPartidas = () => {
    const caja = v.querySelector('#partidas');
    if (!caja) return;
    caja.innerHTML = partidas.length ? partidas.map((p, i) => `<div class="partida-fila" data-i="${i}">
        <input data-k="titulo" placeholder="Capablanca – Alekhine, 1927" value="${esc(p.titulo || '')}">
        <input data-k="url" type="url" placeholder="https://lichess.org/…" value="${esc(p.url || '')}">
        <button type="button" class="btn-ico peq" data-quitar="${i}" aria-label="Quitar">${ico('borrar')}</button></div>`).join('')
      : '<p class="nada peq">Ninguna todavía.</p>';
  };
  pintarPartidas();
  v.querySelector('#mas-partida')?.addEventListener('click', () => { partidas.push({ titulo: '', url: '' }); pintarPartidas(); v.querySelector('.partida-fila:last-child input')?.focus(); });
  v.querySelector('#partidas')?.addEventListener('input', e => { const i = e.target.closest('[data-i]')?.dataset.i; if (i != null) partidas[i][e.target.dataset.k] = e.target.value; });
  v.querySelector('#partidas')?.addEventListener('click', e => { const i = e.target.closest('[data-quitar]')?.dataset.quitar; if (i != null) { partidas.splice(+i, 1); pintarPartidas(); } });
  v.querySelector('.filtro-rel')?.addEventListener('input', e => {
    const t = norm(e.target.value);
    v.querySelectorAll('.rel-lista .check').forEach(l => { l.hidden = t && !norm(l.textContent).includes(t); });
  });
  if (campo) f.querySelector(`[name="${campo}"]`)?.focus();
  // Si cuelga de otra apertura, el color es el suyo; si no cuelga, se elige color y se ven sus posibles padres
  const selColor = f.elements.color, selPadre = f.elements.padre_id;
  selPadre?.addEventListener('change', () => { selColor.disabled = !!selPadre.value || tieneHijas; });
  selColor?.addEventListener('change', () => { if (selPadre) selPadre.innerHTML = `<option value="">Ninguna: es una apertura propia</option>${opcionesPadre(selColor.value)}`; });
  protegerSalida(v);
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const val = k => (f.elements[k] ? f.elements[k].value.trim() : undefined);
    if (!campo) {
      a.nombre = val('nombre');
      a.rol = val('rol');
      if (f.elements.padre_id) {
        const p = D.obtener('repertorio', val('padre_id'));
        a.padre_id = p && p.id !== a.id && !padreDe(p) ? p.id : null;
        if (a.padre_id) a.color = p.color;   // lo que cuelga juega con el color de su apertura
      }
      if (!a.padre_id && !tieneHijas) a.color = val('color');
      if (!nueva) a.eco = val('eco') || null;
      if (!a.nombre) return alert('Escribe el nombre de la apertura.');
    }
    for (const k of ['ideas', 'estructura', 'planes', 'rupturas', 'tacticas']) if (f.elements[k]) a[k] = val(k) || null;
    if (v.querySelector('#partidas')) a.partidas_modelo = partidas.map(p => ({ titulo: (p.titulo || '').trim(), url: (p.url || '').trim() })).filter(p => p.titulo || p.url);
    if (v.querySelector('.rel-lista')) a.conceptos = [...v.querySelectorAll('.rel-lista input:checked')].map(i => i.value);
    if (f.elements.revisada) a.revisada = f.elements.revisada.checked;
    if (nueva) a.orden = a.padre_id ? RP.hijasDe(aperturas(), a.padre_id).length + 1 : aperturas().filter(x => x.color === a.color).length;
    await D.guardar('repertorio', a);
    editando = false;
    if (nueva) { aviso('Apertura creada. Primer paso: juega las jugadas que la definen.'); return ir(`#/editar-linea/${a.id}?tronco=1`); }
    aviso('Guardado');
    ir('#/apertura/' + a.id);
  });
  v.querySelector('#borrar-ap')?.addEventListener('click', async () => {
    const hijas = RP.hijasDe(aperturas(), a.id);
    if (!confirm(`¿Borrar «${a.nombre}» con todas sus líneas?${hijas.length ? `\n\nSus ramas (${hijas.map(h => h.nombre).join(', ')}) no se borran: pasan a ser aperturas propias.` : ''}`)) return;
    for (const h of hijas) { h.padre_id = null; await D.guardar('repertorio', h); }
    await D.borrar('repertorio', a.id);
    editando = false;
    aviso('Apertura borrada');
    ir('#/repertorio');
  });
}

// Lo propio de una celada: la caída (en «¡Peligro!») o qué pasa si el rival no cae (en las mías)
async function montarCelada(v, a, l, ej, repintar) {
  const caja = v.querySelector('#celada-info');
  if (l.caida) {
    const c = leerPgn(l.caida), s = sepCaida(l, ej); if (!c || s < 0) return;
    const p = (s ? ej.jugadas[s - 1].fen : ej.fen0).split(' ');
    caja.innerHTML = `<div class="celada-caja peligro"><b>¡Peligro! Celada a la vista</b><p>Te salva <b>${esc(etiquetaJ(ej, s))}</b>. Si juegas <b>${esc(etiquetaJ(c, s))}</b>, caes: ${esc(textoSecuencia(c.jugadas.slice(s), p[1], +p[5] || 1))}.</p>
      <a class="btn peq" href="#/editar-linea/${a.id}?l=${l.id}&caida=1&volver=${encodeURIComponent(`#/linea/${a.id}?l=${l.id}`)}">Cambiar la caída</a></div>`;
    return;
  }
  if (CE.esPeligro(a, l)) {   // de antes de la 6.34.0: solo tenía la caída, jugada con el otro bando. Se completa sola
    caja.innerHTML = '<p class="nota">Stockfish busca la jugada que te salva…</p>';
    const r = await CE.completar(ej, a.color).catch(() => null); if (!v.isConnected) return;
    if (!r) { caja.innerHTML = '<p class="nota">No encuentro tu error en esta línea. Con «Editar» puedes pasarla a «Mi celada».</p>'; return; }
    delete l.juega; Object.assign(l, { peligro: true, pgn: aPgn(r.buena), caida: aPgn(r.caida) });
    await D.guardar('repertorio', a); await prepararTarjetas(); if (v.isConnected) repintar(); return;
  }
  const clave = 'mdp-celadas', firma = l.id + ':' + l.pgn.length; let m = {}; try { m = JSON.parse(localStorage.getItem(clave)) || {}; } catch { /* vacío */ }
  if (!m[firma]) {
    caja.innerHTML = '<p class="nota">Stockfish mira qué pasa si el rival no cae…</p>';
    const r = await CE.siNoCae(ej, a.color).catch(() => null); if (!v.isConnected) return;
    if (!r) { caja.innerHTML = ''; return; }
    m[firma] = { ev: r.ev, j: etiquetaJ(r.linea, r.k) }; localStorage.setItem(clave, JSON.stringify(m));
  }
  const { ev, j } = m[firma], limite = a.color === 'white' ? -50 : -80, n = `${ev < 0 ? '−' : '+'}${(Math.abs(ev) / 100).toFixed(1).replace('.', ',')}`;
  caja.innerHTML = `<div class="celada-caja${ev < limite ? ' ojo' : ''}"><b>Si no cae</b><p>Lo mejor para el rival es <b>${esc(j)}</b>: ${ev < limite ? `quedas peor (${n} para ti). Úsala sabiéndolo.` : ev > 50 ? `aun así quedas mejor (${n} para ti).` : `quedas bien (${n} para ti). Ponerla no te cuesta nada.`}</p></div>`;
}

function vLinea(v, apId, q) {
  const a = D.obtener('repertorio', apId);
  const l = a && (a.lineas || []).find(x => x.id === q.get('l'));
  if (!l) return ir(a ? '#/apertura/' + apId : '#/repertorio');
  const ej = leerPgn(l.pgn);
  if (!ej) return ir('#/apertura/' + apId);
  const principal = (a.lineas || []).find(x => x.tipo === 'principal');
  const sep = principal && l.tipo !== 'principal' ? RP.separacion(ej, leerPgn(principal.pgn)) : -1;
  const fichasAp = (a.conceptos || []).map(cid => D.obtener('conceptos', cid)).filter(Boolean);
  const librosLinea = librosCitados(l.pgn, l.nota);
  // Sus tramos (cada uno, su tarjeta de repaso) y practicarla entera, que es práctica
  const trs = tramosConTarjeta(a, l), aqui = encodeURIComponent(`#/linea/${a.id}?l=${l.id}`), est = estudioLinea(a, l);
  const entera = `#/repaso?entera=${l.id}&desde=linea`;
  v.innerHTML = `
    <div class="cab-vista">
      <a href="#/apertura/${a.id}" class="btn-ico" aria-label="Volver">${ico('atras')}</a>
      <div class="ej-tit"><h1>${esc(l.nombre || tipoLinea(a, l))}</h1><small>${esc(a.nombre)} · ${tipoLinea(a, l)}</small></div>
      <a href="#/editar-linea/${a.id}?l=${l.id}" class="btn peq">${ico('editar', 'peq')} Editar</a>
    </div>
    <div class="visor" id="visor-linea"></div>
    ${l.tipo !== 'trampa' ? `<div class="fila-btn"><a class="btn" id="cambiar-l">${ico('editar', 'peq')} <span>Cambiar mi jugada</span></a></div>
      <p class="nota">Ve con las flechas a la jugada que quieres cambiar, compruébala con «Analizar» (Lichess o Stockfish) y pulsa «Cambiar mi jugada»: la guardas como alternativa o como nueva principal.</p>` : ''}
    <div class="ticks-grupo">${tickAuto(trs.filter(tr => tr.t?.datos?.revisada_en).length, trs.length, 'Línea revisada')}
      <span class="fila-rev">${botonRevisada(l, { txt: 'Todos sus tramos', marcar: 'Tick a todos sus tramos' })}</span></div>
    ${botonRevision('l', l, a)}
    ${l.tipo === 'trampa' ? '<div id="celada-info"></div>' : ''}
    ${sep >= 0 ? `<p class="nota">Se separa de tu línea principal en <b>${esc(RP.etiquetaPly(ej, sep, verSan))}</b>.</p>` : ''}
    ${trs.length ? `<div class="tramos-linea" role="list">${trs.map(tr => { const [c, txt] = estadoTramo(tr.t);
        return `<div class="tramo-c" role="listitem"><a class="tramo-l ${c}" ${tr.t ? `href="#/repaso?linea=${tr.t.id}&volver=${aqui}"` : 'aria-disabled="true"'} title="Practicar este tramo">
          <b>${l.tipo === 'trampa' ? (CE.esPeligro(a, l) ? 'No caigas' : 'Castígalo') : `Tramo ${tr.n}`}</b><span>${textoTramo(tr)}</span><small>${txt}</small></a>
          ${tr.t ? `<span class="fila-rev">${botonRevisada({ id: tr.t.id, revisada_en: tr.t.datos?.revisada_en || null })}</span>` : ''}</div>`; }).join('')}</div>
      <p class="nota tramos-nota">Toca un tramo para practicarlo. Cuando lo des por bueno, ponle el tick${soloTick() ? ': entonces entra en tu repaso diario' : ''}. ${trs.length > 1 ? 'Los tramos que comparte con otras líneas son una sola tarjeta.' : ''}</p>
      <div class="fila-btn entrenar-linea">
      <a class="btn primario" href="${entera}">${ico('entrenar', 'peq')} Practicar la línea entera</a>
      ${botonesRepetir(entera, 'Repetir la línea')}
      ${est.total ? `<p class="nota est-linea">Estudiada ${vecesTxt(est.total)}${est.mal ? ` · ${est.mal} ${est.mal === 1 ? 'fallo' : 'fallos'}` : ''} · la línea entera es práctica: no toca tu calendario</p>` : ''}
      ${SR.hastaDonde(l) ? `<p class="nota est-linea">${SR.hastaDonde(l)} contra Stockfish · <a href="${SR.urlHasta15(a, l, location.hash)}">Seguir hasta la 15</a></p>` : ''}
      <a class="btn" href="${entera}&inversa=1" title="Práctica: no cuenta en tu repaso">⇄ ${l.tipo !== 'trampa' ? 'Con el bando del rival' : CE.esPeligro(a, l) ? 'Ponla tú' : 'No caigas tú'}</a>
      ${l.tipo !== 'trampa' ? `<a class="btn" href="#/jugar?de=linea&ap=${a.id}&l=${l.id}" title="Práctica: no cuenta para tu Elo">${ico('motor', 'peq')} Seguir contra Stockfish</a>` : ''}</div>` : ''}
    ${l.nota ? `<div class="md">${md(l.nota)}</div>` : ''}
    ${fichasAp.length ? `<h3 class="sec">Conceptos de esta apertura</h3><div class="chips">${fichasAp.map(c => `<a class="chip" href="#/concepto/${c.id}">${ico('enlace', 'peq')} ${esc(c.titulo)}</a>`).join('')}</div>` : ''}
    ${librosLinea.length ? `<h3 class="sec">Fuentes de esta línea</h3><div class="chips">${chipsLibros(librosLinea)}</div>` : ''}
    <div class="fila-btn">
      <a class="chip" href="${esc(RP.urlExplorador(fenFinal(ej), a.color))}" target="_blank" rel="noopener">${ico('externo', 'peq')} Explorador al final</a>
      <a class="chip" href="#/pregunta/nueva?texto=${encodeURIComponent(`${a.nombre} · ${l.nombre || tipoLinea(a, l)}: `)}&pgn=${encodeURIComponent(l.pgn)}">${ico('guia', 'peq')} Preguntar al maestro</a>
      <button class="chip" id="crear-ej">${ico('mas', 'peq')} Crear ejemplo desde aquí</button>
    </div>`;
  // Una celada como puzzle: la línea entera va a un ejercicio nuevo (ficha «Celadas de apertura») y
  // tú eliges la pregunta, la de no caer o la de castigar
  if (l.tipo === 'trampa') {
    v.querySelector('#visor-linea').insertAdjacentHTML('afterend', `<div class="fila-btn"><button class="btn" id="celada-ej">${ico('entrenar', 'peq')} Convertir en ejercicio</button></div>
      <p class="nota">Crea un puzzle con esta celada; tú eliges la pregunta: cómo no caer o cómo castigarla.</p>`);
    v.querySelector('#celada-ej').addEventListener('click', async () => {
      const c = await fichaCeladas();
      sessionStorage.setItem('mdp-borrador-ejemplo', aPgn(ej));
      sessionStorage.setItem('mdp-borrador-color', colorLinea(a, l));
      ir(`#/ejemplo/nuevo?concepto=${c.id}&borrador=1&titulo=${encodeURIComponent(`${a.nombre} · ${l.nombre || 'Celada'}`)}`);
    });
  }
  if (l.tipo === 'trampa') montarCelada(v, a, l, ej, () => vLinea(v, apId, q));
  const cambiar = v.querySelector('#cambiar-l'), suColor = colorLinea(a, l);
  const vis = crearVisor(v.querySelector('#visor-linea'), ej, { orientacion: a.color, alMover: n => {
    if (!cambiar) return;
    const k = jugadaMia(n, suColor, ej.jugadas.length);
    cambiar.querySelector('span').textContent = k < ej.jugadas.length ? `Cambiar mi jugada: ${etiquetaJ(ej, k)}` : 'Añadir mi jugada aquí';
    cambiar.href = `#/editar-linea/${a.id}?l=nueva&base=${l.id}&ply=${k}&volver=${encodeURIComponent('#/linea/' + a.id + '?l=' + l.id)}`;
  } });
  limpiezas.push(vis.cerrar);
  v.querySelector('#crear-ej').addEventListener('click', () => crearEjemploDesde(ej, vis.ply(), a.color));
  montarRevisada(v, l, async () => { await D.guardar('repertorio', a); await revisarLinea(a, l); }, () => vLinea(v, apId, q), { txt: 'Todos sus tramos', marcar: 'Tick a todos sus tramos', alCambiar: () => vLinea(v, apId, q) });
  montarRevision(v, () => vLinea(v, apId, q));
  for (const tr of trs) if (tr.t) montarRevisada(v, { id: tr.t.id, revisada_en: tr.t.datos?.revisada_en || null }, x => revisarTramo(tr.t, x.revisada_en), null, { alCambiar: () => vLinea(v, apId, q) });
}

// Editor de una línea (o de las jugadas que definen la apertura, con ?tronco=1)
function vEditarLinea(v, apId, q) {
  editando = true;
  const a = D.obtener('repertorio', apId);
  if (!a) return ir('#/repertorio');
  a.lineas = a.lineas || [];
  const esTronco = q.get('tronco') === '1';
  const nueva = !esTronco && (q.get('l') || 'nueva') === 'nueva';
  const l = esTronco ? null : nueva ? { id: D.nuevoId(), creado_en: new Date().toISOString(), tipo: ['principal', 'secundaria', 'trampa'].includes(q.get('tipo')) ? q.get('tipo') : q.get('tipo') === 'peligro' ? 'trampa' : 'secundaria', ...(q.get('tipo') === 'peligro' ? { peligro: true } : {}), nombre: '', nota: '', pgn: '' } : a.lineas.find(x => x.id === q.get('l'));
  if (!esTronco && !l) return ir('#/apertura/' + apId);
  if (nueva && l.tipo === 'principal' && a.lineas.some(x => x.tipo === 'principal')) l.tipo = 'secundaria';
  // Una línea nueva empieza con las jugadas que definen tu apertura, o con las
  // de una partida tuya cuando el rival se salió de lo preparado
  const desdePartida = nueva && q.get('partida') ? D.obtener('partidas', q.get('partida')) : null;
  // «Cambiar mi línea aquí»: la nueva empieza con las jugadas de otra línea tuya hasta
  // justo antes de la jugada que quieres cambiar (conserva sus comentarios y fuentes)
  const base = nueva && q.get('base') ? a.lineas.find(x => x.id === q.get('base')) : null;
  const corte = base ? Math.max(0, +q.get('ply') || 0) : 0; let conSan = false;
  let ej = (esTronco ? leerPgn(a.tronco) : nueva ? leerPgn(a.tronco) : leerPgn(q.get('caida') && l.caida ? l.caida : l.pgn)) || ejemploVacio();
  const editaCaida = !!q.get('caida') && !!l?.caida;
  if (base) {
    const bj = leerPgn(base.pgn);
    if (bj) {
      l.nombre = bj.jugadas[corte] ? `Alternativa a ${etiquetaJ(bj, corte)}` : 'Continuación nueva';
      ej = bj; ej.jugadas = ej.jugadas.slice(0, corte);
      ej.comentario0 = '[Propia · Stockfish]';
      l.tipo = 'secundaria';
      if (q.get('san')) try {   // la que jugaste al practicar (Stockfish la ve buena): ya puesta
        const c = reglas(fenFinal(ej)), m = c.move(q.get('san'));
        if (m) { ej.jugadas.push({ san: m.san, uci: m.from + m.to + (m.promotion || ''), fen: c.fen(), comentario: '', formas: [] }); conSan = true; }
      } catch { /* no cuadra: la pones tú */ }
    }
  } else if (nueva && q.get('borrador')) {   // de «Apertura sin red» o de «Seguir por aquí»: las jugadas ya puestas
    let b = null; try { b = JSON.parse(sessionStorage.getItem('mdp-borrador-linea')); } catch { /* nada */ }
    const bj = b && leerPgn(b.pgn); if (bj) { ej = bj; l.nombre = b.nombre || ''; conSan = true; }
  } else if (desdePartida) {
    const pj = leerPgn(desdePartida.pgn);
    if (pj) {
      const k = +q.get('desde');
      const jugada = pj.jugadas[k] ? `${Math.floor(k / 2) + 1}.${k % 2 ? '..' : ''} ${verSan(pj.jugadas[k].san)}` : '';
      l.nombre = `${jugada ? jugada + ' ' : ''}(partida contra ${desdePartida.rival || 'mi rival'})`;
      ej = pj; ej.comentario0 = '[Propia · Stockfish]';   // línea tuya, sacada de tu partida y comprobada con el motor
      ej.jugadas = ej.jugadas.slice(0, +q.get('hasta') || ej.jugadas.length).map(j => ({ ...j, comentario: '', formas: [] }));
    }
  }
  // (6.33.0) La jugada distinta era tuya, no del rival: vienes de «Vale, incorpórala»
  const otraMia = !!desdePartida && (+q.get('desde') % 2 === 0) === (a.color === 'white');
  const pasoAyuda = esTronco ? RP.PASOS[0].ayuda : otraMia ? 'Es la jugada que haces tú en tus partidas, y Stockfish la ve tan buena como la de tu línea. Deja solo las jugadas que quieras practicar, escribe la idea y guarda: tu línea de antes sigue igual.' : l.peligro && (nueva || editaCaida) ? 'Juega la línea en la que caes, con tu error y el castigo. Al guardar, Stockfish pone la jugada buena y, al entrenar, se trata de no caer.' : l.peligro ? 'Esta es la línea buena, la que te salva. La caída se cambia desde la pantalla de la celada.' : RP.PASOS.find(p => p.clave === (l.tipo === 'principal' ? 'principal' : l.tipo === 'trampa' ? 'trampas' : 'secundarias')).ayuda;
  let cambios = conSan, ed;
  v.innerHTML = `
    <div class="cab-vista ej-cab">
      <a href="#/apertura/${a.id}" class="btn-ico" aria-label="Volver" id="volver">${ico('atras')}</a>
      <div class="ej-tit"><h1>${esTronco ? 'Jugadas que la definen' : base ? (conSan ? 'Nueva alternativa' : 'Cambiar mi línea') : otraMia ? 'Nueva: mi otra jugada' : nueva ? 'Nueva: ' + tipoLinea(a, l).toLowerCase() : 'Editar línea'}</h1><small>${esc(a.nombre)}</small></div>
      <button class="btn-ico" id="ampliar" aria-label="Ampliar">${ico('ampliar')}</button>
      <button class="btn primario peq" id="guardar">Guardar</button>
    </div>
    <div id="editor" class="editor"></div>
    <div class="ej-pie">
      ${base ? `<p class="nota">Son las jugadas de «${esc(base.nombre || tipoLinea(a, base))}» hasta justo antes de tu jugada ${corte < (leerPgn(base.pgn)?.jugadas.length || 0) ? `(allí jugabas <b>${esc(etiquetaJ(leerPgn(base.pgn), corte))}</b>)` : ''}. <b>Juega en el tablero tu jugada nueva</b> y, si quieres, cómo sigue. Para comprobarla, «Analizar en Lichess» abre esta posición con Stockfish.</p>
        <fieldset class="como-queda"><legend>Cómo queda</legend>
          <label class="check"><input type="radio" name="queda" value="secundaria" checked><span>Como alternativa <small>— tu línea sigue igual y esta se entrena también</small></span></label>
          <label class="check"><input type="radio" name="queda" value="principal"><span>Como nueva principal <small>— la actual pasa a alternativa y se sigue entrenando</small></span></label></fieldset>` : ''}
      ${!base && desdePartida ? `<p class="nota">Son las jugadas de tu partida contra ${esc(desdePartida.rival || 'tu rival')}. Corta donde quieras que acabe la línea (selecciona la jugada y usa el corte del tablero) y escribe tu idea.</p>` : ''}
      <details class="ayuda-linea"${nueva || esTronco ? ' open' : ''}><summary>Cómo hacerlo</summary><p>${esc(pasoAyuda)}</p>
        <p class="nota">Juega las jugadas en el tablero (modo Jugar). Para comentar una jugada, selecciónala y escribe en «Comentario».</p></details>
      <div class="fila-btn"><a class="chip" id="explorar" target="_blank" rel="noopener">${ico('externo', 'peq')} ¿Qué juega el rival aquí? Explorador</a></div>
      ${esTronco ? '' : `
        <label class="form solo"><span>Nombre de la línea <small>opcional</small></span>
          <input id="l-nombre" maxlength="100" placeholder="${l.tipo === 'trampa' ? 'Celada de …' : l.tipo === 'principal' ? 'Variante principal' : 'Si juega 3...Cf6'}" value="${esc(l.nombre || '')}">
          <small class="ap-lichess" id="l-lichess"></small></label>
        <label class="form solo"${base ? ' hidden' : ''}><span>Tipo</span><select id="l-tipo">${Object.entries(TIPO_ELEGIR).map(([k, t]) => `<option value="${k}" ${(CE.esPeligro(a, l) ? 'peligro' : l.tipo) === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
        <label class="form solo"><span>La idea <small>por qué la juegas, qué buscas, qué evitar</small></span>
          <textarea id="l-nota" rows="3" placeholder="${l.tipo === 'trampa' ? 'Si el rival come el peón…' : 'Con …c5 ataco el centro antes de que…'}">${esc(l.nota || '')}</textarea></label>`}
      <details class="pegar-pgn"><summary>Pegar un PGN o un enlace de Lichess</summary>
        <p class="nota">Un PGN (en notación inglesa o española) o el enlace de una partida o de un estudio de Lichess. Se toma la línea principal, sin variantes.</p>
        <textarea id="pgn-txt" rows="4" placeholder="1. e4 c6 2. d4 d5 3. e5 Af5"></textarea>
        <button type="button" class="btn peq" id="pgn-cargar">Cargar en el tablero</button></details>
      ${!nueva && !esTronco ? `<button class="btn peligro" id="borrar">${ico('borrar', 'peq')} Eliminar esta línea</button>` : ''}
    </div>`;
  // (6.23.0) El nombre de Lichess de lo que llevas jugado: se pone solo si la línea nueva no tiene nombre
  const caLich = v.querySelector('#l-lichess');
  const verLichess = () => {
    if (!caLich) return;
    const n = APL.nombreDe(ej);
    caLich.innerHTML = n ? `📖 Lichess: <b>${esc(n.nombre)}</b> <small>${esc(n.eco)}</small> <button type="button" class="btn peq" id="l-usar">Usar este nombre</button>` : '';
    caLich.querySelector('#l-usar')?.addEventListener('click', () => { v.querySelector('#l-nombre').value = n.nombre; cambios = true; });
  };
  APL.cargar().then(verLichess);
  const montarEditor = () => {
    ed = crearEditor(v.querySelector('#editor'), ej, { orientacion: a.color, pedirPromocion, tramos: esTronco ? null : colorLinea(a, l), alCambiar: () => { cambios = true; verLichess(); } });
  };
  montarEditor();
  limpiezas.push(() => ed.cerrar());
  const ampliar = v.querySelector('#ampliar');
  const ponerEnfoque = (si, guardarEleccion) => {
    document.body.classList.toggle('enfoque', si);
    ampliar.setAttribute('aria-label', si ? 'Reducir' : 'Ampliar');
    ampliar.querySelector('path').setAttribute('d', si ? P.reducir : P.ampliar);
    if (guardarEleccion) localStorage.setItem('mdp-enfoque', si ? '1' : '0');
    window.scrollTo(0, 0);
    ed.ajustar();
  };
  ampliar.addEventListener('click', () => ponerEnfoque(!document.body.classList.contains('enfoque'), true));
  // Igual que en los ejemplos: en el móvil se abre ampliado, salvo que prefieras lo contrario
  const eleccion = localStorage.getItem('mdp-enfoque');
  ponerEnfoque(eleccion ? eleccion === '1' : window.innerWidth < 700, false);
  limpiezas.push(() => document.body.classList.remove('enfoque'));
  // El explorador se abre en la posición a la que has llegado
  v.querySelector('#explorar').addEventListener('pointerdown', e => { e.currentTarget.href = RP.urlExplorador(fenFinal(ej), a.color); });
  v.querySelector('#explorar').href = RP.urlExplorador(fenFinal(ej), a.color);
  v.querySelectorAll('#l-nombre, #l-nota, #l-tipo').forEach(x => x.addEventListener('input', () => { cambios = true; }));
  v.querySelectorAll('input[name=queda]').forEach(x => x.addEventListener('change', () => { v.querySelector('#l-tipo').value = x.value; cambios = true; }));
  v.querySelector('#pgn-cargar').addEventListener('click', async () => {
    let nuevoEj;
    try { nuevoEj = await textoAEjemplo(v.querySelector('#pgn-txt').value); } catch (err) { return alert(err.message); }
    if (!nuevoEj.jugadas.length) return alert('Para una línea hacen falta jugadas desde la posición inicial: pega un PGN o el enlace de una partida.');
    ed.cerrar(); ej = nuevoEj; montarEditor(); cambios = true; verLichess();
    v.querySelector('.pegar-pgn').open = false;
    aviso(`${ej.jugadas.length} jugadas cargadas`);
  });
  protegerSalida(v, () => cambios);
  v.querySelector('#guardar').addEventListener('click', async () => {
    const err = ed.confirmar();
    if (err) return alert(err);
    if (ej.fen0 !== FEN_INICIAL) return alert('Las líneas del repertorio empiezan desde la posición inicial. En el modo Posición, pulsa «Inicial».');
    if (!ej.jugadas.length) return alert('Juega al menos una jugada en el tablero.');
    if (esTronco) {
      a.tronco = aPgn(ej);
    } else {
      l.nombre = v.querySelector('#l-nombre').value.trim() || (nueva ? APL.nombreDe(ej)?.nombre : null) || null;
      l.nota = v.querySelector('#l-nota').value.trim() || null;
      const tipo = v.querySelector('#l-tipo').value, era = !!l.caida; let par = null;
      if (tipo === 'peligro') {   // dos líneas: la buena y la caída, que se separan en una jugada tuya
        const otraEj = era ? leerPgn(editaCaida ? l.pgn : l.caida) : null, sep = otraEj ? RP.separacion(ej, otraEj) : -1;
        if (sep >= 0 && (sep % 2 === 0) === (a.color === 'white')) par = editaCaida ? { buena: otraEj, caida: ej } : { buena: ej, caida: otraEj };
        else if (era && !editaCaida) return alert('La línea buena tiene que separarse de la caída en una jugada tuya. Para cambiar la caída, entra desde la pantalla de la celada.');
        else {
          aviso('Stockfish busca la jugada buena…');
          try { par = await CE.completar(ej, a.color); } catch { return alert('Stockfish no responde. Prueba otra vez.'); }
          if (!par) return alert('En esta línea no te equivocas: juega la línea en la que caes, con tu error y el castigo.');
        }
      }
      l.tipo = par ? 'trampa' : tipo; delete l.juega; delete l.peligro; delete l.caida;
      if (par) { l.peligro = true; l.caida = aPgn(par.caida); }
      l.pgn = aPgn(par ? par.buena : ej);
      if (l.revisada_en) l.revisada_en = R.hoyISO();
      if (base && ej.jugadas.length <= corte) return alert('Juega en el tablero tu jugada nueva: la línea aún es igual que la otra.');
      const tronco = leerPgn(a.tronco);
      if (tronco && tronco.jugadas.length && !RP.empiezaCon(ej, tronco)
        && !confirm(`Esta línea no empieza con ${RP.jugadasTexto(tronco, verSan)}. ¿Guardarla igualmente?`)) return;
      const otra = a.lineas.find(x => x.tipo === 'principal' && x.id !== l.id);
      if (l.tipo === 'principal' && otra) {
        if (!confirm(`Ya tienes una línea principal («${otra.nombre || 'Línea principal'}»). ¿Esta pasa a ser la principal? La otra se queda como alternativa y se sigue entrenando.`)) return;
        otra.tipo = 'secundaria';
      }
      if (nueva) a.lineas.push(l);
    }
    await D.guardar('repertorio', a);
    editando = false;
    const larga = !esTronco && ej.jugadas.length > RP.limitePlies(a);
    aviso(esTronco ? 'Jugadas guardadas. Siguiente: los objetivos de la apertura.'
      : larga ? `Línea guardada. Pasa de la jugada ${RP.LIMITE_JUGADAS[a.rol]} recomendada para una apertura ${a.rol}: al entrenarla, la app te preguntará si terminas ahí o sigues.` : 'Línea guardada');
    if (desdePartida) { desdePartida.apertura_vista = true; await D.guardar('partidas', desdePartida); }
    if (q.get('volver')) return ir(q.get('volver'));
    if (desdePartida) {
      return ir('#/partida/' + desdePartida.id);
    }
    ir('#/apertura/' + a.id);
  });
  v.querySelector('#borrar')?.addEventListener('click', async () => {
    if (!confirm('¿Eliminar esta línea? Dejará de salir en tu repaso. Tu historial de repasos se conserva.')) return;
    a.lineas = a.lineas.filter(x => x.id !== l.id);
    await D.guardar('repertorio', a);
    editando = false;
    ir('#/apertura/' + a.id);
  });
}


// ---------------------------------------------------------------------
//  ARRANQUE
// ---------------------------------------------------------------------
async function arrancar() {
  J.iniciar({ ico, aviso, ir, pintar, ajustes, guardarAjustes, aperturas, leerRO, leerPgn, colorLinea, tipoLinea, nombresModelo, pedirPromocion, convertirError,
    limpieza: f => limpiezas.push(f), editar: () => { editando = true; }, htmlFallosPartida, htmlTacticaFreestyle, fuenteAnalisis: AN.fuenteAnalisis,
    tokenLichess: () => (REGALO ? null : tokenL()), eloLichessBajo, regalo: REGALO,
    eloLichess: async () => { const u = (ajustes().lichess || '').trim(); if (!u) return null; await datosElo(u).catch(() => null); return eloLichessBajo(); } });
  IV.iniciar({ ico, aviso, ir, aperturas, leerRO, analisisDe, finP, fallosDe, tramosConTarjeta, lineaEntrenable, completarVentajas, hoy: () => R.hoyISO(),
    limpieza: f => limpiezas.push(f), nombre: () => ajustes().nombre || (REGALO ? '' : 'Manuel Esteve') });
  EN.iniciar({ D, ico, aviso, ajustes, guardarAjustes, aperturas, leerRO, analisisDe, finP, hoy: () => R.hoyISO(), sumarDias: R.sumarDias,
    ejerciciosHechos: () => [...estudioPorDia().values()].reduce((s, d) => s + d.total, 0), repintar: h => (location.hash === h ? pintar() : ir(h)) });
  AN.iniciar({ ico, aviso, pintar, pedirPromocion, limpieza: f => limpiezas.push(f) });
  AD.iniciar({ ico, aviso, ir, pedirPromocion, leerPgn, cabecerasPgn, jugadoresHtml, limpieza: f => limpiezas.push(f) });
  FI.iniciar({ ico, aviso, ir, pintar, ajustes, guardarAjustes, apuntarDia, pedirPromocion, limpieza: f => limpiezas.push(f), sinConexion: () => !D.hayRed(),
    fichaDe: n => { const c = D.lista('conceptos').find(x => x.titulo === n); return c?.id; } });
  MJ.iniciar({ ico, aviso, ir, pintar, ajustes, guardarAjustes, aperturas, pedirPromocion, hoy: () => R.hoyISO(), limpieza: f => limpiezas.push(f), rutina: () => ajustes().rutina || RUTINA_DEF, analisis30: () => ajustes().analisis30 || ANALISIS_DEF });
  SR.iniciar({ ico, aviso, ir, pintar, ajustes, guardarAjustes, aperturas, leerRO, leerPgn, colorLinea, pedirPromocion, hoy: () => R.hoyISO(), limpieza: f => limpiezas.push(f) });
  RG.iniciar({ D, ajustes, guardarAjustes, aviso, esc, descargar, textoCopia, restaurar: restaurarCompleta, hoy: () => R.hoyISO() });
  // «Analizar»: Lichess o el tablero de análisis de Stockfish de la app (sin conexión, también)
  ponerAnalizador((ej, ply, { color } = {}) => AN.abrir(ej, ply, { color, titulo: document.querySelector('main h1')?.textContent?.trim() || nombrePantalla(location.hash) || '' }));
  // ⭐ Un toque marca o desmarca una partida favorita (en las listas, sin abrir la partida)
  document.addEventListener('click', e => {
    const f = e.target.closest('[data-fav]'); if (!f) return;
    e.preventDefault(); e.stopPropagation();
    alternarFavorita(f.dataset.fav, f);
  }, true);
  // Tocar «GM», «GM-H»… dice qué es (en el móvil no hay ratón que pasar por encima); dentro de un enlace, manda el enlace
  document.addEventListener('click', e => { const t = e.target.closest('.tit-ajedrez'); if (t && !t.closest('a, button')) aviso(t.title); });
  document.addEventListener('keydown', e => { const f = e.target.closest?.('[data-fav]'); if (f && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); alternarFavorita(f.dataset.fav, f); } });
  // Que el navegador no borre nunca tus datos (en iPhone y iPad, mejor desde el icono de la pantalla de inicio)
  navigator.storage?.persist?.().catch(() => {});
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(e => console.warn('SW', e));
    let recargado = false, habia = !!navigator.serviceWorker.controller;   // la primera vez no hay versión vieja: no se recarga
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!habia) { habia = true; return; }
      if (recargado || editando) return;
      recargado = true; location.reload();
    });
  }
  await D.cargarLocal();
  await D.leerUltimaSync();
  D.alCambiar(motivo => {
    pintarSync();
    // Datos nuevos de otro dispositivo: se repinta, salvo en mitad de un repaso o un ejercicio
    // (lo nuevo se verá al pasar a otra pantalla)
    if (motivo === 'datos' && !editando && usuario && !/^#\/repaso/.test(location.hash)) pintar(true);
  });
  // Un enlace a la pantalla en la que ya estás (p. ej. «Otra ronda rápida» al acabar una ronda
  // rápida): la dirección no cambia y el navegador no haría nada. Se vuelve a pintar.
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#/"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || new URL(a.href).hash !== location.hash) return;
    e.preventDefault();
    if (conCambios() && !confirm(preguntaSalida())) return;
    pintar();
  });
  window.addEventListener('hashchange', () => {
    if (conCambios() && !confirm(preguntaSalida())) {
      history.replaceState(null, '', hashActual);   // te quedas donde estabas, con lo escrito
      return;
    }
    pintar();
  });
  window.addEventListener('beforeunload', e => { if (conCambios()) { e.preventDefault(); e.returnValue = ''; } });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => usuario && aplicarAjustes());
  // Al volver, se baja lo nuevo; al salir, se sube lo tuyo (respeta la cobertura débil y el modo sin conexión)
  document.addEventListener('visibilitychange', () => { if (!usuario) return; if (document.visibilityState === 'visible') D.sincronizar(); else D.subirAlSalir(); });
  window.addEventListener('pagehide', () => { if (usuario) D.subirAlSalir(); });
  if (REGALO) {   // sin cuenta: un usuario de este dispositivo; la primera vez, los datos de regalo y la bienvenida
    usuario = { id: ID_LOCAL, email: '' };
    D.ponerUsuario(ID_LOCAL);
    aplicarAjustes();
    if (!D.lista('bloques').length) await RG.cargarPaquete().catch(e => console.error(e));
    if (!ajustes().bienvenida) { enBienvenida = true; await RG.bienvenida(app); enBienvenida = false; if (location.search) history.replaceState(null, '', location.pathname + location.hash); }   // el enlace personal se queda en la bienvenida: si comparten la app, nadie ve el mensaje
    await iniciarSesion(usuario);
    RG.ponerAlDia(VERSION.split(' ')[0]).then(n => { if (n) aviso(n.nuevos ? `✨ ${n.nuevos === 1 ? '1 ejercicio nuevo' : `${n.nuevos} ejercicios nuevos`}` : `${n.mejor} ${n.mejor === 1 ? 'ejercicio de serie tiene' : 'ejercicios de serie tienen'} comentarios mejorados`); }).catch(e => console.error(e));   // sin red, la próxima vez
    return;
  }
  const deLichess = await volverDeLichess();   // vuelves de dar permiso en Lichess
  if (deLichess) setTimeout(() => aviso(deLichess === 'ok' ? 'MdP ya puede usar tus estudios de Lichess' : deLichess), 1500);
  const rec = await recuperarDesdeEnlace().catch(e => ({ error: e.message }));
  if (rec?.user) return vNuevaClave(rec.user);
  const guardado = JSON.parse(localStorage.getItem('mdp-usuario') || 'null');
  if (rec?.error && guardado) { await iniciarSesion(guardado); return aviso(rec.error); }
  if (rec?.error) { vEntrar(); const t = document.getElementById('olvide-txt'); t.textContent = rec.error; t.hidden = false; return; }
  if (!guardado) return vEntrar();
  await iniciarSesion(guardado);
}

arrancar().catch(e => {
  console.error(e);
  app.innerHTML = `<div class="entrar"><p class="error">No se pudo abrir la app: ${esc(e.message || e)}</p><button class="btn" onclick="location.reload()">Reintentar</button></div>`;
});

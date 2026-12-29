// =====================================================================
//  MdP · biblioteca.js — fichas de serie («Sugerida por MdP»)
//  Solo teoría: el ejemplo en el tablero lo crea el alumno.
//  Cada ficha aparece cuando su tema está activo, translúcida hasta
//  que se le añade un ejemplo propio. Textos propios de MdP.
//  Tanda 1 · Táctica (18 fichas)
//  Tanda 2 · Estructuras de peones (17 fichas)
//  Tanda 3 · Estrategia (20 fichas), con el principio del maestro:
//            «Todo peón propio es un obstáculo» (maestro: true)
//  Tanda 4 · Ataque y defensa del rey (14 fichas)
//  Tanda 5 · Finales (19 fichas)
//  Tanda 6 · Aperturas (10) · Tanda 7 · Técnica (6)
//  Tanda 8 · Cálculo y visualización (6) · Tanda 9 · Juego práctico (6)
//  El campo «lichess» admite un tema de puzzles (skewer) o una dirección completa (https://…).
// =====================================================================
export const BIBLIOTECA_VERSION = '9';

export const BIBLIOTECA = [
  // ================================================================
  //  TÁCTICA (tanda 1)
  // ================================================================

  // ------------------------------------------------ Piezas desprotegidas
  {
    id: 'tac-colgada', bloque: 'Táctica', tema: 'Piezas desprotegidas',
    titulo: 'Pieza colgada', en: 'Hanging piece', lichess: 'hangingPiece', alias: ['colgada', 'colgado', 'piezas colgadas'],
    def: 'Pieza atacada y sin defensa suficiente: se puede capturar gratis.',
    principio: 'Antes de cada jugada: ¿qué piezas están colgadas, mías y suyas?',
    explicacion: `Una pieza colgada es una pieza atacada que no está defendida (o no lo suficiente) y que se puede capturar sin perder nada.
- Es el error más frecuente en todos los niveles: muchísimas partidas se deciden por una pieza que se deja colgada.
- También está en peligro la pieza defendida pero **atacada por otra de menos valor** (una torre atacada por un caballo).
**Hábito**: tras cada jugada del rival, mira qué ataca; antes de cada jugada tuya, mira qué dejas sin defensa.`,
    pista: 'Monta una posición en la que, tras su última jugada, una pieza rival haya quedado atacada y sin defensa.',
  },
  {
    id: 'tac-desprotegidas', bloque: 'Táctica', tema: 'Piezas desprotegidas',
    titulo: 'Piezas desprotegidas', en: 'Loose pieces', lichess: 'hangingPiece',
    alias: ['pieza desprotegida', 'desprotegida', 'desprotegidas', 'piezas sueltas', 'pieza suelta'],
    def: 'Piezas sin ninguna defensa, aunque nadie las ataque todavía: blancos naturales de la táctica.',
    principio: 'Pieza desprotegida, pieza en peligro: casi toda la táctica empieza aquí.',
    explicacion: `Una pieza desprotegida es la que no tiene ninguna defensa, aunque ahora mismo nadie la ataque. No es un error todavía, pero es un **objetivo**: casi todos los ataques dobles, enfiladas y descubiertas buscan piezas desprotegidas.
- Cuantas más piezas desprotegidas tengas, más táctica tendrá a mano tu rival.
- En el medio juego conviene que tus piezas se defiendan entre sí.
**Hábito**: localiza las piezas desprotegidas de los dos bandos. Los ingleses lo resumen así: *las piezas sueltas se caen*.`,
    pista: 'Monta una posición con dos piezas rivales sin defensa y busca la jugada que ataque a las dos a la vez.',
  },
  {
    id: 'tac-encubierta', bloque: 'Táctica', tema: 'Piezas desprotegidas',
    titulo: 'Desprotegida encubierta', en: 'Falsely defended piece', lichess: 'capturingDefender',
    alias: ['desprotegidas encubiertas', 'defensa aparente', 'falsa defensa'],
    def: 'Pieza que parece defendida, pero cuyo defensor no puede o no debe recapturar.',
    principio: 'Que una pieza tenga un defensor no significa que esté defendida.',
    explicacion: `Es una pieza que **parece defendida, pero su defensa no funciona**. A simple vista está protegida; en realidad está tan expuesta como una pieza colgada.
- El defensor está **clavado** y no puede capturar.
- El defensor está **sobrecargado**: ya defiende otra cosa importante.
- Al recapturar, el defensor **deja algo peor** al descubierto: una casilla de mate, otra pieza o su rey.
- La captura llega **con jaque** o con otra amenaza mayor, y no hay tiempo de recapturar.
**Hábito**: no cuentes solo defensores; comprueba si de verdad pueden defender.`,
    pista: 'Monta una posición en la que una pieza rival esté defendida solo por otra que está clavada contra su rey.',
  },
  {
    id: 'tac-atrapada', bloque: 'Táctica', tema: 'Piezas desprotegidas',
    titulo: 'Pieza atrapada', en: 'Trapped piece', lichess: 'trappedPiece', alias: ['atrapada', 'pieza encerrada'],
    def: 'Pieza sin casillas seguras a las que huir: si la atacan, se pierde.',
    principio: 'Una pieza sin casillas de escape se puede cazar.',
    explicacion: `Una pieza está atrapada cuando no tiene casillas seguras a las que ir: si la atacan, se pierde aunque no esté clavada.
- Un clásico: el alfil que captura el peón de a7 (o de a2) y queda encerrado tras …b6 (o b3).
- También el caballo en el borde del tablero o la dama que se adentra a comer peones lejanos.
- Las piezas en el borde y en campo enemigo son las más fáciles de atrapar.
**Hábito**: antes de meter una pieza en terreno enemigo, comprueba por dónde saldría.`,
    pista: 'Coloca un alfil blanco que acabe de capturar el peón de a7 y busca la jugada de peón negro que lo deja sin salida.',
  },

  // ------------------------------------------------ Motivos tácticos
  {
    id: 'tac-ataque-doble', bloque: 'Táctica', tema: 'Motivos tácticos',
    titulo: 'Ataque doble', en: 'Fork', lichess: 'fork', alias: ['horquilla', 'doble ataque'],
    def: 'Una sola pieza ataca a la vez dos objetivos. Con caballo se llama horquilla.',
    principio: 'Una jugada, dos amenazas: el rival solo puede atender una.',
    explicacion: `Una sola pieza ataca a la vez dos (o más) objetivos: piezas indefensas, piezas de más valor que la atacante, el rey o una casilla de mate.
- Con el caballo se llama **horquilla**, y es especialmente traicionera porque sus ataques se ven peor.
- Peones y dama también hacen ataques dobles con mucha frecuencia.
- Es más fuerte si una de las amenazas es un **jaque**: el rival no tiene tiempo de salvar lo otro.
**Cómo prevenirlo**: vigila las casillas desde las que un caballo enemigo atacaría dos piezas tuyas, y no dejes piezas sin defensa.`,
    pista: 'Coloca un caballo que pueda saltar a una casilla desde la que dé jaque al rey y ataque a la vez a la dama o a una torre.',
  },
  {
    id: 'tac-clavada', bloque: 'Táctica', tema: 'Motivos tácticos',
    titulo: 'Clavada', en: 'Pin', lichess: 'pin', alias: ['clavado', 'clavada absoluta', 'clavada relativa'],
    def: 'Una pieza no puede moverse sin dejar expuesta a otra más valiosa que tiene detrás.',
    principio: 'La pieza clavada es una pieza paralizada: atácala otra vez.',
    explicacion: `Una pieza de largo alcance (alfil, torre o dama) ataca a una pieza que tiene detrás, en la misma línea, otra más valiosa.
- **Clavada absoluta**: detrás está el rey. La pieza clavada no puede moverse legalmente.
- **Clavada relativa**: detrás hay otra pieza valiosa (la dama, una torre). Puede moverse, pero se pierde material.
**Cómo aprovecharla**: ataca a la pieza clavada con un peón o con otra pieza; como no puede escapar, suele caer.
**Cómo defenderte**: interpón otra pieza, aparta lo que hay detrás o ataca a la pieza que clava.`,
    pista: 'Coloca un alfil que clave un caballo contra el rey o la dama, y un peón tuyo que pueda atacar a ese caballo.',
  },
  {
    id: 'tac-enfilada', bloque: 'Táctica', tema: 'Motivos tácticos',
    titulo: 'Enfilada', en: 'Skewer', lichess: 'skewer', alias: [],
    def: 'Ataque en línea a una pieza valiosa que, al apartarse, deja indefensa a la que tiene detrás.',
    principio: 'Es una clavada al revés: la pieza valiosa va delante y, al apartarse, deja caer la de detrás.',
    explicacion: `Una pieza de largo alcance ataca en línea a una pieza valiosa que tiene otra detrás. La de delante tiene que apartarse (muchas veces porque es el rey y está en jaque) y la de detrás queda indefensa.
- Es muy típica con el rey delante y la dama o una torre detrás.
- Aparece mucho en las diagonales largas y en los finales de torres.
**Diferencia con la clavada**: en la clavada, la pieza más valiosa está detrás; en la enfilada, delante.
**Cómo evitarla**: no dejes tu rey y otra pieza importante en la misma línea abierta, y vigila los jaques largos del rival.`,
    pista: 'Busca una posición con el rey y la dama rivales en la misma diagonal o columna, y una pieza tuya que pueda dar jaque por esa línea.',
  },
  {
    id: 'tac-descubierta', bloque: 'Táctica', tema: 'Motivos tácticos',
    titulo: 'Ataque a la descubierta', en: 'Discovered attack', lichess: 'discoveredAttack',
    alias: ['ataque descubierto', 'jaque a la descubierta', 'descubierta'],
    def: 'Una pieza se mueve y destapa el ataque de otra pieza propia que estaba detrás.',
    principio: 'Mueves la pieza de delante y ataca la de detrás: dos golpes en una sola jugada.',
    explicacion: `Dos piezas propias están en la misma línea: una de largo alcance detrás y otra delante que le tapa el camino. Al mover la de delante, se **descubre** el ataque de la de detrás.
- La fuerza está en que la pieza que se mueve puede crear **otra amenaza** al mismo tiempo: capturar, atacar otra pieza o dar jaque.
- Si lo que se descubre es un jaque, se llama **jaque a la descubierta**, uno de los recursos más fuertes del ajedrez.
**Cómo detectarlo**: fíjate en las piezas que están delante de las torres, alfiles o dama, apuntando hacia un rey o una dama.`,
    pista: 'Pon un alfil detrás de un caballo propio, apuntando a la dama rival, y busca la jugada de caballo que además amenace algo.',
  },
  {
    id: 'tac-jaque-doble', bloque: 'Táctica', tema: 'Motivos tácticos',
    titulo: 'Jaque doble', en: 'Double check', lichess: 'doubleCheck', alias: [],
    def: 'Jaque de dos piezas a la vez: la única defensa es mover el rey.',
    principio: 'Contra un jaque doble solo vale mover el rey.',
    explicacion: `Es un caso especial del jaque a la descubierta en el que **dan jaque las dos piezas a la vez**: la que se mueve y la que queda descubierta.
- No se puede capturar a las dos ni tapar dos líneas en una sola jugada, así que **la única defensa es mover el rey**.
- Por eso permite sacrificios espectaculares: aunque la pieza que da jaque esté atacada, el rival no puede capturarla.
- Está detrás de muchos mates, como el mate de la coz.`,
    pista: 'Coloca una torre y un alfil propios apuntando al rey rival, uno tapando al otro, y busca la jugada que deje a los dos dando jaque.',
  },
  {
    id: 'tac-rayos-x', bloque: 'Táctica', tema: 'Motivos tácticos',
    titulo: 'Rayos X', en: 'X-ray', lichess: 'xRayAttack', alias: [],
    def: 'Una pieza ataca o defiende a través de otra pieza que está en medio.',
    principio: 'Una pieza sigue actuando a través de la que tiene delante.',
    explicacion: `Una pieza de largo alcance ataca o defiende una casilla **a través** de otra pieza que se interpone, propia o contraria.
- **Rayos X defensivos**: una torre defiende una casilla a través de la torre o la dama rival; tras los cambios en esa línea, la casilla sigue defendida.
- **Rayos X ofensivos**: al doblar torres o poner la dama detrás de una torre, cuando se cambia la primera, la segunda llega a la casilla clave.
**Para qué sirve**: para contar bien atacantes y defensores. Una pieza «tapada» también cuenta si los cambios la destapan.`,
    pista: 'Monta una columna con tus dos torres dobladas frente a una torre rival y cuenta qué queda tras los cambios.',
  },

  // ------------------------------------------------ Mecanismos de combinación
  {
    id: 'tac-eliminacion', bloque: 'Táctica', tema: 'Mecanismos de combinación',
    titulo: 'Eliminación del defensor', en: 'Removing the defender', lichess: 'capturingDefender',
    alias: ['eliminar al defensor', 'eliminación de la defensa'],
    def: 'Capturar o cambiar la pieza que protege algo importante para ganarlo después.',
    principio: 'Captura al que defiende y lo defendido caerá.',
    explicacion: `Capturar o cambiar la pieza que protege una casilla o una pieza importante, para conseguir después esa casilla o esa pieza.
- A menudo se entrega material: una torre por el caballo que defendía el mate, y después mate.
- Se parece a la desviación, pero aquí el defensor no se aparta: **desaparece**.
**Pregunta clave**: ¿qué pieza impide mi táctica? ¿La puedo capturar, aunque me cueste material?`,
    pista: 'Monta una posición en la que un caballo rival sea lo único que impide un mate, y una pieza tuya pueda capturarlo.',
  },
  {
    id: 'tac-desviacion', bloque: 'Táctica', tema: 'Mecanismos de combinación',
    titulo: 'Desviación', en: 'Deflection', lichess: 'deflection', alias: ['desviar'],
    def: 'Obligar a una pieza defensora a abandonar la casilla o línea que defiende.',
    principio: 'Si un defensor estorba, apártalo.',
    explicacion: `Obligar a una pieza enemiga a abandonar una casilla o una línea donde cumple una función defensiva importante.
- Se hace con un **sacrificio** o una **amenaza** que no puede ignorar: un jaque, una captura que hay que devolver, un ataque a una pieza mayor.
- En cuanto el defensor se va, aparece la táctica: mate en la última fila, una pieza que cae, un peón que corona.
**Pregunta clave**: ¿qué pieza rival sostiene toda su posición? Esa es la que hay que desviar.`,
    pista: 'Busca una posición en la que una torre rival defienda su última fila y otra pieza tuya pueda obligarla a abandonarla.',
  },
  {
    id: 'tac-atraccion', bloque: 'Táctica', tema: 'Mecanismos de combinación',
    titulo: 'Atracción', en: 'Attraction (decoy)', lichess: 'attraction', alias: ['atraer'],
    def: 'Obligar a una pieza enemiga a ir a una casilla donde será víctima de una táctica.',
    principio: 'Lleva a la pieza enemiga a la casilla donde tú la quieres.',
    explicacion: `Obligar a una pieza del rival, a menudo el rey o la dama, a ir a una casilla concreta donde quedará expuesta a una táctica.
- Casi siempre se hace con un **sacrificio** que hay que aceptar.
- Ejemplos: atraer al rey a una casilla donde recibe un jaque doble; atraer a la dama a una casilla donde sufre una horquilla o una enfilada.
**Diferencia con la desviación**: en la desviación sacas a la pieza de donde está; en la atracción, la llevas adonde tú quieres.`,
    pista: 'Busca un sacrificio que obligue al rey rival a ir a una casilla desde la que tu caballo le dé jaque atacando a la vez a la dama.',
  },
  {
    id: 'tac-sobrecarga', bloque: 'Táctica', tema: 'Mecanismos de combinación',
    titulo: 'Sobrecarga', en: 'Overloading', lichess: 'deflection', alias: ['sobrecargada', 'sobrecargado', 'pieza sobrecargada'],
    def: 'Una pieza tiene demasiadas tareas defensivas a la vez y no puede cumplirlas todas.',
    principio: 'Una pieza no puede hacer dos trabajos a la vez.',
    explicacion: `Una pieza defensora está sobrecargada cuando tiene **dos o más tareas** a la vez: defender dos piezas, o una pieza y una casilla de mate.
- Si la obligas a cumplir una tarea, abandona la otra.
- Casi siempre se combina con la desviación: amenazas o capturas una de las cosas que defiende y, al responder, deja caer la otra.
**Cómo detectarla**: para cada defensor del rival, pregúntate «¿qué está defendiendo?». Si la respuesta tiene dos cosas, hay táctica.`,
    pista: 'Coloca una dama rival que defienda a la vez una torre y la casilla de mate de su rey.',
  },
  {
    id: 'tac-interferencia', bloque: 'Táctica', tema: 'Mecanismos de combinación',
    titulo: 'Interferencia', en: 'Interference', lichess: 'interference', alias: [],
    def: 'Interponer una pieza para cortar la defensa entre dos piezas contrarias.',
    principio: 'Corta la línea entre el defensor y lo que defiende.',
    explicacion: `Colocar una pieza en una casilla que **interrumpe la línea** entre una pieza defensora del rival y lo que defiende.
- Funciona contra piezas de largo alcance (torres, alfiles, dama) que defienden a distancia.
- Muchas veces la pieza que se interpone se sacrifica: si la capturan, la defensa se rompe igualmente.
**Típico**: dos piezas rivales que se protegen por la misma línea; una pieza tuya se mete en medio.`,
    pista: 'Monta una posición con dos torres rivales que se defienden por la última fila, y busca la casilla donde interponer una pieza tuya.',
  },
  {
    id: 'tac-despeje', bloque: 'Táctica', tema: 'Mecanismos de combinación',
    titulo: 'Despeje', en: 'Clearance', lichess: 'clearance', alias: ['despeje de línea', 'despeje de casilla'],
    def: 'Apartar (a menudo sacrificando) una pieza propia para dejar libre una casilla o una línea.',
    principio: 'A veces la mejor jugada es quitarse de en medio.',
    explicacion: `Mover, a menudo sacrificando, una pieza propia para **dejar libre** una casilla, una columna o una diagonal que necesita otra pieza tuya.
- **Despeje de casilla**: la pieza ocupa justo la casilla donde otra daría mate o un ataque doble.
- **Despeje de línea**: la pieza tapa la columna o la diagonal de una torre, un alfil o la dama.
- Se suele hacer con amenaza (jaque o captura) para no dar tiempo al rival.`,
    pista: 'Coloca una pieza tuya tapando la diagonal de tu alfil hacia el rey rival y busca cómo apartarla con ganancia de tiempo.',
  },
  {
    id: 'tac-intermedia', bloque: 'Táctica', tema: 'Mecanismos de combinación',
    titulo: 'Jugada intermedia', en: 'Intermezzo (zwischenzug)', lichess: 'intermezzo', alias: ['intermezzo', 'zwischenzug'],
    def: 'Una jugada con amenaza intercalada antes de la respuesta que parecía obligada.',
    principio: 'Antes de lo «obligado», mira si hay algo mejor.',
    explicacion: `En lugar de hacer la jugada que parece forzada (normalmente recapturar), se intercala **otra jugada con una amenaza más fuerte**: un jaque, una captura o un ataque a una pieza mayor.
- El rival tiene que responder y, después, haces la jugada que esperaba, en mejores condiciones.
- También sirve para defender: ante un ataque, una jugada intermedia puede cambiar el resultado de los cambios.
**Hábito**: antes de recapturar en automático, revisa jaques, capturas y amenazas.`,
    pista: 'Monta un cambio de piezas en el que, antes de recapturar, puedas dar un jaque que gane material.',
  },
  {
    id: 'tac-molino', bloque: 'Táctica', tema: 'Mecanismos de combinación',
    titulo: 'Molino', en: 'Windmill', lichess: 'discoveredAttack', alias: [],
    def: 'Serie de jaques a la descubierta seguidos que van ganando material en cada vuelta.',
    principio: 'Jaque, captura, jaque, captura: la descubierta que se repite.',
    explicacion: `Una serie de **jaques a la descubierta** seguidos: una pieza (normalmente una torre) va y viene dando jaques descubiertos y, en cada ida o vuelta, captura material.
- La pareja típica es torre más alfil: el alfil da jaque cada vez que la torre se mueve.
- El rey rival solo puede moverse entre dos casillas, así que no puede romper el mecanismo.
- El ejemplo más famoso es la partida Torre–Lasker, Moscú 1925.`,
    pista: 'Coloca tu torre en la séptima fila y tu alfil apuntando al rey rival, de forma que la torre tape el jaque del alfil.',
  },

  // ================================================================
  //  ESTRUCTURAS DE PEONES (tanda 2)
  // ================================================================

  // ------------------------------------------------ Debilidades de peones
  {
    id: 'est-aislado', bloque: 'Estructuras de peones', tema: 'Debilidades de peones',
    titulo: 'Peón aislado', en: 'Isolated pawn', lichess: '', alias: ['peones aislados', 'aislado'],
    def: 'Peón sin peones propios en las columnas vecinas: ningún peón puede defenderlo.',
    principio: 'Un peón aislado solo puede defenderse con piezas, y eso las ata.',
    explicacion: `Un peón está aislado cuando no hay peones propios en las columnas de al lado. Ningún peón puede protegerlo, así que tienen que hacerlo las piezas.
- **La casilla de delante** es un buen puesto para el rival: ningún peón puede echar a la pieza que se instale allí.
- Es un **objetivo** fácil de atacar, sobre todo en columnas abiertas o semiabiertas.
- Cuantas menos piezas quedan en el tablero, más débil se vuelve: en los finales suele ser una desventaja clara.
**No siempre es malo**: a cambio suele dar columnas abiertas y juego activo a las piezas.`,
    pista: 'Monta una estructura con un peón aislado en la columna c o e y una pieza rival bien instalada en la casilla de delante.',
  },
  {
    id: 'est-aislado-central', bloque: 'Estructuras de peones', tema: 'Debilidades de peones',
    titulo: 'Peón aislado central', en: 'Isolated queen’s pawn (IQP)', lichess: '', alias: ['peón de dama aislado', 'IQP'],
    def: 'Peón aislado en la columna d (d4 o d5): fuerza dinámica en el medio juego, debilidad en el final.',
    principio: 'Con el peón aislado, busca el ataque; contra él, bloquea y cambia piezas.',
    explicacion: `Es el peón aislado más famoso: un peón en **d4** (o d5) sin peones en las columnas c y e. Sale en muchas aperturas (Gambito de dama, Caro-Kann, Nimzoindia, Siciliana Alapin…).
**Para quien lo tiene**:
- Da espacio y dos casillas fuertes para los caballos (e5 y c5).
- Las columnas c y e quedan abiertas para las torres.
- El plan es **atacar**, a menudo sobre el enroque rival, y preparar la ruptura **d4-d5** en el momento justo.
**Para quien juega contra él**:
- **Bloquea** la casilla de delante (d5): el mejor bloqueador es el caballo.
- **Cambia piezas**, sobre todo las menores: cada cambio quita fuerza al ataque y acerca un final en el que el peón será débil.
- Presiónalo con torres y piezas, y no permitas la ruptura d4-d5.`,
    pista: 'Monta una posición con un peón blanco aislado en d4 y un caballo negro bloqueando en d5.',
  },
  {
    id: 'est-doblado', bloque: 'Estructuras de peones', tema: 'Debilidades de peones',
    titulo: 'Peón doblado', en: 'Doubled pawns', lichess: '', alias: ['peones doblados', 'doblados'],
    def: 'Dos peones propios en la misma columna, normalmente tras una captura.',
    principio: 'Dos peones en la misma columna se estorban: ni se defienden ni avanzan juntos.',
    explicacion: `Aparecen cuando un peón captura y se coloca delante o detrás de otro peón propio.
- **No pueden defenderse entre sí**, y el de delante bloquea al de detrás.
- Pierden capacidad de crear un peón pasado: en una mayoría con peones doblados, a veces no se consigue coronar.
- Suelen ser más débiles si además están aislados.
**Compensaciones habituales**: una columna semiabierta al lado, más control de casillas centrales o la pareja de alfiles. Por eso, a veces se aceptan a propósito.`,
    pista: 'Monta un cambio de alfil por caballo que deje al rival con peones doblados en la columna c o f.',
  },
  {
    id: 'est-retrasado', bloque: 'Estructuras de peones', tema: 'Debilidades de peones',
    titulo: 'Peón retrasado', en: 'Backward pawn', lichess: '', alias: ['retrasado', 'peones retrasados'],
    def: 'Peón que se ha quedado atrás respecto a sus vecinos y no puede avanzar sin perderse.',
    principio: 'El peón retrasado deja delante una casilla débil: ocúpala.',
    explicacion: `Es un peón que se ha quedado por detrás de los peones de las columnas vecinas: ellos ya no pueden protegerlo, y no puede avanzar porque la casilla de delante está controlada por un peón rival.
- **La casilla de delante** se convierte en un puesto fijo para una pieza rival.
- Si está en una **columna semiabierta**, las torres rivales lo atacan de frente.
- Ejemplo típico: el peón de d6 de muchas Sicilianas, con la casilla d5 delante.
**Para quien lo tiene**: la clave es conseguir avanzarlo (la ruptura) o controlar con piezas la casilla de delante.`,
    pista: 'Monta una estructura con un peón negro retrasado en d6 y un caballo blanco instalado en d5.',
  },
  {
    id: 'est-colgantes', bloque: 'Estructuras de peones', tema: 'Debilidades de peones',
    titulo: 'Peones colgantes', en: 'Hanging pawns', lichess: '', alias: ['colgantes'],
    def: 'Dos peones unidos en el centro (normalmente c y d) sin peones propios a los lados.',
    principio: 'Unidos y móviles son fuertes; obligados a avanzar, se vuelven débiles.',
    explicacion: `Dos peones, uno al lado del otro (típicamente c4 y d4, o c5 y d5), sin peones propios en las columnas b y e.
- **Fuerza**: controlan el centro y pueden avanzar para abrir el juego en el momento oportuno.
- **Debilidad**: no se protegen el uno al otro en diagonal. Si uno avanza, el otro puede quedar retrasado o aislado.
**Contra ellos**: atácalos con piezas y con rupturas laterales (b4-b5 o e3-e4) para obligar a que uno avance o a que tengan que defenderse con piezas.
**Con ellos**: mantenlos unidos, apóyalos con piezas activas y elige bien el momento de avanzar.`,
    pista: 'Monta una posición con peones negros en c5 y d5, sin peones en b y e, y piezas blancas presionándolos.',
  },

  // ------------------------------------------------ Cadenas de peones
  {
    id: 'est-cadena', bloque: 'Estructuras de peones', tema: 'Cadenas de peones',
    titulo: 'Cadena de peones', en: 'Pawn chain', lichess: '', alias: ['cadenas de peones', 'base de la cadena', 'base débil'],
    def: 'Peones en diagonal que se protegen unos a otros. Se ataca por su base.',
    principio: 'Ataca la cadena por su base: el peón de atrás no tiene quien lo defienda.',
    explicacion: `Peones colocados en diagonal, cada uno protegiendo al de delante (por ejemplo, d4-e5 frente a d5-e6 en la Francesa).
- **La base** es el último peón de la cadena: ningún peón la defiende, y es el punto débil.
- **La cabeza** es el peón más avanzado; atacarla también es posible, pero suele ser menos eficaz.
- **Hacia dónde apunta**: normalmente cada bando juega en el flanco hacia el que apunta su cadena. En la Francesa, las blancas atacan en el flanco de rey y las negras atacan la base d4 con …c5.
**Plan típico**: rupturas de peón contra la base, apoyadas por piezas.`,
    pista: 'Monta la cadena de la Francesa (d4-e5 contra d5-e6) y prepara la ruptura negra …c5 contra la base.',
  },

  // ------------------------------------------------ Peón pasado y mayorías
  {
    id: 'est-pasado', bloque: 'Estructuras de peones', tema: 'Peón pasado y mayorías',
    titulo: 'Peón pasado', en: 'Passed pawn', lichess: 'advancedPawn', alias: ['peones pasados', 'pasado'],
    def: 'Peón sin peones rivales delante ni en las columnas vecinas: nada lo frena salvo las piezas.',
    principio: 'Los peones pasados se empujan; los del rival se bloquean.',
    explicacion: `Un peón está pasado cuando ningún peón rival puede frenarlo ni capturarlo en su camino a la coronación.
- **Hay que avanzarlo**: cuanto más avanzado, más piezas rivales tiene que atar.
- **Para frenarlo, bloquéalo**: pon una pieza justo delante. El caballo es un bloqueador excelente, y en los finales, el rey.
- **Regla de Tarrasch**: las torres van detrás de los peones pasados, tanto de los propios como de los rivales.
**Valor**: en los finales, un peón pasado suele decidir la partida.`,
    pista: 'Monta un final de torres con un peón pasado y coloca cada torre según la regla de Tarrasch.',
  },
  {
    id: 'est-pasado-protegido', bloque: 'Estructuras de peones', tema: 'Peón pasado y mayorías',
    titulo: 'Peón pasado protegido', en: 'Protected passed pawn', lichess: 'pawnEndgame', alias: ['pasado protegido'],
    def: 'Peón pasado defendido por otro peón: el rey rival no puede capturarlo.',
    principio: 'Un pasado protegido trabaja solo y deja libre a tu rey.',
    explicacion: `Es un peón pasado defendido por otro peón propio.
- El rey rival **no puede capturarlo**, así que queda atado a vigilarlo.
- Tu rey, en cambio, queda **libre** para atacar en el otro flanco.
- En los finales de peones suele ser decisivo.`,
    pista: 'Monta un final de peones con un pasado protegido en un flanco y tu rey libre para atacar en el otro.',
  },
  {
    id: 'est-pasados-unidos', bloque: 'Estructuras de peones', tema: 'Peón pasado y mayorías',
    titulo: 'Peones pasados unidos', en: 'Connected passed pawns', lichess: 'advancedPawn', alias: ['pasados unidos'],
    def: 'Dos peones pasados en columnas vecinas: se protegen y avanzan juntos.',
    principio: 'Dos pasados unidos avanzan como una apisonadora.',
    explicacion: `Dos peones pasados en columnas contiguas.
- Se protegen el uno al otro mientras avanzan: si capturan a uno, el otro sigue adelante.
- Son tan fuertes que, cuando llegan juntos a la sexta fila, a menudo vencen a una torre sin ayuda de su rey.
- Para frenarlos hay que bloquear el que va delante y atacar al de atrás.`,
    pista: 'Monta dos peones blancos pasados unidos en sexta contra una torre negra, con el rey negro lejos.',
  },
  {
    id: 'est-mayoria', bloque: 'Estructuras de peones', tema: 'Peón pasado y mayorías',
    titulo: 'Mayoría de peones', en: 'Pawn majority', lichess: '', alias: ['mayoría en el flanco de dama', 'mayoría'],
    def: 'Más peones que el rival en un flanco: con ellos se puede crear un peón pasado.',
    principio: 'Una mayoría sana es un peón pasado en potencia: el candidato va primero.',
    explicacion: `Tienes mayoría en un flanco cuando allí tienes más peones que el rival (por ejemplo, tres contra dos).
- Bien avanzada, **crea un peón pasado**.
- **El candidato va primero**: avanza antes el peón que no tiene un peón rival delante, apoyado por los demás.
- La **mayoría en el flanco de dama** se valora mucho en los finales: el pasado que crea queda lejos de los reyes.
- Si la mayoría tiene peones doblados, quizá no logre crear un pasado.`,
    pista: 'Monta una mayoría blanca de tres contra dos en el flanco de dama y crea el peón pasado avanzando primero el candidato.',
  },
  {
    id: 'est-pasado-alejado', bloque: 'Estructuras de peones', tema: 'Peón pasado y mayorías',
    titulo: 'Peón pasado alejado', en: 'Outside passed pawn', lichess: 'pawnEndgame', alias: ['pasado alejado'],
    def: 'Peón pasado lejos del resto de peones: desvía al rey rival y gana el final.',
    principio: 'El pasado alejado es un señuelo: el rey rival va a por él y tu rey se come el resto.',
    explicacion: `Es un peón pasado situado lejos de la masa principal de peones, normalmente en una columna del borde.
- En los finales de peones, el rey rival tiene que ir a frenarlo.
- Mientras tanto, **tu rey se va al otro flanco** y captura los peones que quedan.
- Por eso se considera una ventaja decisiva en los finales de peones.`,
    pista: 'Monta un final de peones con un peón pasado tuyo en la columna a y el resto de peones en el flanco de rey.',
  },

  // ------------------------------------------------ Rupturas
  {
    id: 'est-ruptura', bloque: 'Estructuras de peones', tema: 'Rupturas',
    titulo: 'Ruptura de peones', en: 'Pawn break', lichess: '', alias: ['ruptura', 'rupturas'],
    def: 'Avance de peón que ataca la estructura rival para abrir líneas o cambiar el centro.',
    principio: 'Las rupturas son los planes de los peones: prepáralas antes de jugarlas.',
    explicacion: `Una ruptura es un avance de peón que choca con los peones del rival para abrir columnas y diagonales o para cambiar la estructura.
- Casi todas las estructuras tienen **rupturas típicas**: …c5 y …f6 en la Francesa, …f5 en la India de rey, b4-b5 en la Carlsbad.
- **Hay que prepararla**: con piezas que apoyen la casilla de ruptura y que estén listas para aprovechar las líneas que se abren.
- **El momento importa**: demasiado pronto no funciona; demasiado tarde, el rival ya se ha organizado.
**Pregunta clave**: ¿cuál es mi ruptura en esta estructura? ¿Y la de mi rival?`,
    pista: 'Monta una estructura de la Francesa y prepara con piezas la ruptura …c5 antes de jugarla.',
  },
  {
    id: 'est-ruptura-coronar', bloque: 'Estructuras de peones', tema: 'Rupturas',
    titulo: 'Ruptura para coronar', en: 'Breakthrough', lichess: 'promotion', alias: ['rotura', 'sacrificio de ruptura'],
    def: 'Sacrificio de peones que abre paso a uno de ellos para coronar.',
    principio: 'A veces un peón se entrega para que otro corone.',
    explicacion: `En los finales de peones, cuando los peones de los dos bandos están frente a frente, un sacrificio puede abrir paso a uno de ellos.
- El caso clásico: tres peones blancos en a5, b5 y c5 contra tres negros en a7, b7 y c7, sin reyes cerca. **b6!** gana: si …cxb6, a6!; y si …axb6, c6!, y un peón blanco corona.
- Hay que **calcular** con precisión: si el rey rival está cerca, la ruptura puede fallar.`,
    pista: 'Monta el caso clásico: peones blancos en a5, b5 y c5 contra negros en a7, b7 y c7, con los reyes lejos, y encuentra la ruptura.',
  },

  // ------------------------------------------------ Estructuras tipo
  {
    id: 'est-carlsbad', bloque: 'Estructuras de peones', tema: 'Estructuras tipo',
    titulo: 'Estructura Carlsbad', en: 'Carlsbad structure', lichess: '', alias: ['carlsbad', 'ataque de minorías', 'ataque de las minorías'],
    def: 'Estructura del Gambito de dama, variante del cambio, con el famoso ataque de minorías.',
    principio: 'En la Carlsbad, las blancas atacan con la minoría: b4-b5 contra c6.',
    explicacion: `Aparece en el Gambito de dama, variante del cambio: blancas con peones en a2, b2, d4 y e3; negras con a7, b7, c6 y d5 (la columna c abierta para las blancas, la e para las negras).
**Plan blanco: el ataque de minorías**. Avanzar b4-b5 con dos peones contra tres para cambiar en c6 y dejar a las negras un peón débil en c6 (retrasado) o aislado.
**Otros planes blancos**: la ruptura central e3-e4 (preparada con f3) o el ataque en el flanco de rey.
**Plan negro**: juego en el flanco de rey, un caballo en e4 y, a veces, …c5 para cambiar la estructura.`,
    pista: 'Monta la estructura Carlsbad y juega el ataque de minorías b4-b5 hasta crear la debilidad en c6.',
  },
  {
    id: 'est-maroczy', bloque: 'Estructuras de peones', tema: 'Estructuras tipo',
    titulo: 'Estructura Maroczy', en: 'Maróczy bind', lichess: '', alias: ['maroczy', 'bind de maroczy'],
    def: 'Peones blancos en c4 y e4 que frenan las rupturas …b5 y …d5 de las negras.',
    principio: 'La Maroczy es una tenaza: las blancas ganan espacio, las negras esperan su ruptura.',
    explicacion: `Estructura típica de algunas Sicilianas: las blancas colocan peones en **c4 y e4**, y las negras tienen su peón en d6.
- **Para las blancas**: espacio y control de d5; las rupturas negras …b5 y …d5 son muy difíciles.
- **Para las negras**: posición sólida pero con poco espacio. Conviene **cambiar piezas** (con menos piezas, la falta de espacio molesta menos) y preparar con paciencia …b5, …d5 o …f5.
- Las negras suelen buscar la casilla d4 para un caballo y presionar c4.`,
    pista: 'Monta una Maroczy con peones blancos en c4 y e4 y prepara con las negras la ruptura …b5.',
  },
  {
    id: 'est-erizo', bloque: 'Estructuras de peones', tema: 'Estructuras tipo',
    titulo: 'Erizo', en: 'Hedgehog', lichess: '', alias: ['estructura erizo'],
    def: 'Peones negros en a6, b6, d6 y e6: posición compacta que espera su momento para romper.',
    principio: 'El erizo parece pasivo, pero tiene las púas preparadas: …b5 y …d5.',
    explicacion: `Las negras colocan sus peones en **a6, b6, d6 y e6** (normalmente contra peones blancos en c4 y e4) y las piezas detrás, en las tres primeras filas.
- Es una posición **compacta y elástica**: cede espacio, pero no tiene debilidades fáciles.
- Las negras esperan el momento de **romper** con …b5 o …d5; cuando la ruptura llega, la posición se abre y las piezas negras saltan.
- **Para las blancas**: aprovechar el espacio sin precipitarse y vigilar siempre esas dos rupturas.`,
    pista: 'Monta una estructura de erizo y prepara la ruptura …d5 con las piezas negras.',
  },
  {
    id: 'est-stonewall', bloque: 'Estructuras de peones', tema: 'Estructuras tipo',
    titulo: 'Stonewall', en: 'Stonewall', lichess: '', alias: ['muro de piedra'],
    def: 'Peones en c3, d4, e3 y f4 (o c6, d5, e6 y f5): casilla fuerte delante y un alfil malo detrás.',
    principio: 'El Stonewall regala una casilla fuerte… y deja otra débil.',
    explicacion: `Peones en **c3, d4, e3 y f4** (blancas) o **c6, d5, e6 y f5** (negras, en la Holandesa Stonewall).
- **Ventaja**: una casilla muy fuerte delante para un caballo (e5 para las blancas, e4 para las negras) y posibilidades de ataque en el flanco de rey.
- **Inconvenientes**: la casilla de detrás del peón e queda débil (e4 para las blancas, e5 para las negras), y el alfil del color de los peones queda malo, encerrado tras ellos.
- Los planes giran en torno a esas dos casillas: ocupar la fuerte y vigilar la débil.`,
    pista: 'Monta un Stonewall blanco y coloca un caballo en e5 apoyado por los peones d4 y f4.',
  },
  // ================================================================
  //  ESTRATEGIA (tanda 3)
  // ================================================================

  // ------------------------------------------------ Piezas buenas y malas
  {
    id: 'estr-peon-obstaculo', bloque: 'Estrategia', tema: 'Piezas buenas y malas', maestro: true,
    titulo: 'Todo peón propio es un obstáculo', en: 'Every own pawn is an obstacle', lichess: '',
    alias: ['peón propio es un obstáculo', 'peones propios', 'peón obstáculo'],
    def: 'Tus propios peones cortan las líneas de tus piezas: cada uno debe estar donde ayude, no donde estorbe.',
    principio: 'Todo peón propio es un obstáculo.',
    explicacion: `Los peones son la única pieza que no puede retroceder, y además **ocupan casillas y cortan líneas a tus propias piezas**: tapan la diagonal de un alfil, la columna de una torre o el camino de la dama.
- **Antes de mover un peón**, pregúntate a qué pieza tuya le va a quitar o le va a dar espacio. Un avance de peón es para siempre.
- **Un alfil detrás de sus propios peones** del mismo color de casilla se convierte en un alfil malo: el peón es su obstáculo.
- **Una torre detrás de un peón propio** apenas sirve; por eso las torres buscan columnas abiertas, sin peones propios.
- Cada avance de peón deja casillas que **ese peón ya nunca podrá controlar**: el rival puede usarlas.
**Por eso**: mueve los peones con un plan (abrir líneas, ganar espacio, romper la estructura rival), no por mover; y coloca tus piezas donde tus propios peones no las encierren.`,
    pista: 'Monta una posición con un alfil encerrado tras sus propios peones del mismo color y otra en la que esos peones avancen y lo liberen.',
  },
  {
    id: 'estr-alfil-malo', bloque: 'Estrategia', tema: 'Piezas buenas y malas',
    titulo: 'Alfil bueno y alfil malo', en: 'Good and bad bishop', lichess: '', alias: ['alfil malo', 'alfil bueno'],
    def: 'Un alfil es malo cuando sus propios peones centrales están en casillas de su color y le quitan movilidad.',
    principio: 'Pon tus peones en casillas del color contrario a tu alfil.',
    explicacion: `Un alfil es **malo** cuando sus propios peones, sobre todo los centrales y bloqueados, están en casillas de su mismo color: chocan con ellos y se queda sin diagonales.
- Es **bueno** cuando sus peones están en casillas del color contrario y él tiene las diagonales libres.
- Un alfil malo puede ser útil para defender, pero en los finales suele ser una desventaja seria.
**Cómo mejorarlo**: sácalo por delante de la cadena de peones, cámbialo por una pieza rival o cambia la estructura con una ruptura.
**Contra un alfil malo**: fija sus peones en casillas de su color y cambia tus piezas activas solo si te conviene el final.`,
    pista: 'Monta una estructura cerrada en la que uno de los alfiles quede detrás de sus peones del mismo color.',
  },
  {
    id: 'estr-pareja-alfiles', bloque: 'Estrategia', tema: 'Piezas buenas y malas',
    titulo: 'Pareja de alfiles', en: 'Bishop pair', lichess: '', alias: ['los dos alfiles', 'dos alfiles'],
    def: 'Tener los dos alfiles frente a alfil y caballo o dos caballos: ventaja en posiciones abiertas.',
    principio: 'Con la pareja de alfiles, abre la posición.',
    explicacion: `Los dos alfiles juntos **controlan casillas de los dos colores** y se complementan muy bien.
- Son especialmente fuertes en **posiciones abiertas** y en los finales con peones en los dos flancos.
- Quien los tiene suele buscar abrir el juego con rupturas de peón.
- Quien juega contra ellos intenta mantener la posición cerrada, instalar caballos en casillas fuertes o cambiar uno de los alfiles.`,
    pista: 'Monta un final abierto con peones en ambos flancos: dos alfiles contra alfil y caballo.',
  },
  {
    id: 'estr-caballo-alfil', bloque: 'Estrategia', tema: 'Piezas buenas y malas',
    titulo: 'Caballo contra alfil', en: 'Knight versus bishop', lichess: '', alias: [],
    def: 'El caballo prefiere posiciones cerradas y casillas fuertes; el alfil, posiciones abiertas y peones en los dos flancos.',
    principio: 'Posición cerrada, caballo; posición abierta, alfil.',
    explicacion: `Valen más o menos lo mismo, pero no son iguales: **depende de la estructura de peones**.
- **El caballo** es mejor en posiciones cerradas, con peones bloqueados, y cuando tiene una **casilla fuerte** (un puesto avanzado) desde la que no lo pueden echar.
- **El alfil** es mejor en posiciones abiertas, cuando hay peones en los dos flancos y cuando el caballo no tiene puntos de apoyo.
- Un alfil malo, encerrado tras sus peones, suele ser peor que un buen caballo.`,
    pista: 'Monta un caballo instalado en un puesto avanzado frente a un alfil malo encerrado por sus peones.',
  },

  // ------------------------------------------------ Centro y espacio
  {
    id: 'estr-centro', bloque: 'Estrategia', tema: 'Centro y espacio',
    titulo: 'Control del centro', en: 'Control of the center', lichess: '', alias: ['el centro', 'centro', 'casillas centrales'],
    def: 'Dominar e4, d4, e5 y d5 con peones y piezas: desde el centro, las piezas llegan antes a todas partes.',
    principio: 'Quien domina el centro, domina la partida.',
    explicacion: `Las casillas **e4, d4, e5 y d5** son las más importantes del tablero: desde ellas las piezas tienen más alcance y llegan antes a cualquier flanco.
- El centro se puede **ocupar** con peones o **controlar** a distancia con piezas (como en las defensas hipermodernas).
- Un buen centro da **espacio** y hace más difíciles los ataques en los flancos.
- **Ante un ataque en un flanco, reacciona en el centro**: es el antídoto clásico.`,
    pista: 'Monta una posición en la que un bando ataca en un flanco y el otro responde con una ruptura central.',
  },
  {
    id: 'estr-tipos-centro', bloque: 'Estrategia', tema: 'Centro y espacio',
    titulo: 'Centro abierto y centro cerrado', en: 'Open and closed center', lichess: '', alias: ['centro cerrado', 'centro abierto'],
    def: 'El tipo de centro decide los planes: abierto favorece la táctica y los alfiles; cerrado, los planes en los flancos.',
    principio: 'Mira el centro antes de elegir el plan.',
    explicacion: `La forma del centro decide dónde y cómo se juega.
- **Centro abierto** (sin peones centrales o con pocos): juego rápido y táctico; importan el desarrollo, los alfiles y la seguridad del rey.
- **Centro cerrado** (peones bloqueados): el juego se traslada a los **flancos**; cada bando ataca donde apunta su cadena de peones, y los caballos ganan valor.
- **Centro móvil** (peones centrales que pueden avanzar): su avance puede ser decisivo, y el rival intenta frenarlo o atacarlo.
- **Centro fijo o en tensión**: todo gira en torno a quién cambia primero y cuándo.`,
    pista: 'Monta un centro cerrado (por ejemplo, d5-e4 contra d6-e5) y piensa en qué flanco juega cada bando.',
  },
  {
    id: 'estr-espacio', bloque: 'Estrategia', tema: 'Centro y espacio',
    titulo: 'Ventaja de espacio', en: 'Space advantage', lichess: '', alias: ['ventajas de espacio', 'espacio'],
    def: 'Tener más terreno detrás de tus peones: tus piezas maniobran mejor y las del rival se estorban.',
    principio: 'Con más espacio, evita los cambios; con menos, búscalos.',
    explicacion: `Tienes más espacio cuando tus peones están más avanzados y dejan más terreno libre detrás para tus piezas.
- **Quien tiene más espacio** maniobra con comodidad y puede pasar de un flanco a otro; le conviene **evitar los cambios** para que el rival siga apretado.
- **Quien tiene menos espacio** tiene piezas que se estorban; le conviene **cambiar piezas** y preparar una ruptura que libere su posición.
- El espacio solo es ventaja si se puede mantener: los peones muy avanzados también pueden convertirse en objetivos.`,
    pista: 'Monta una posición con mucho espacio para un bando y piensa qué piezas debería cambiar el otro para respirar.',
  },

  // ------------------------------------------------ Casillas fuertes y débiles
  {
    id: 'estr-puesto-avanzado', bloque: 'Estrategia', tema: 'Casillas fuertes y débiles',
    titulo: 'Puesto avanzado', en: 'Outpost', lichess: '', alias: ['casilla fuerte', 'casillas fuertes'],
    def: 'Casilla en campo rival, apoyada por un peón propio, desde la que ningún peón enemigo puede echarte.',
    principio: 'Un caballo en un puesto avanzado vale más que una torre pasiva.',
    explicacion: `Es una casilla en el campo del rival que **ningún peón enemigo puede atacar** y que está **apoyada por un peón propio**.
- Es el lugar ideal para un **caballo**: desde allí controla casillas clave y no hay forma sencilla de echarlo.
- Para conseguirlo, a menudo hay que cambiar la pieza rival que podría disputarlo.
- Para evitarlo, vigila los avances de tus peones: cada avance puede crear un puesto avanzado para el rival.`,
    pista: 'Monta un caballo blanco en d5 apoyado por un peón en e4, sin peones negros que puedan atacarlo.',
  },
  {
    id: 'estr-casilla-debil', bloque: 'Estrategia', tema: 'Casillas fuertes y débiles',
    titulo: 'Casilla débil', en: 'Weak square (hole)', lichess: '', alias: ['casillas débiles', 'agujero'],
    def: 'Casilla de tu campo que ninguno de tus peones puede ya proteger.',
    principio: 'Lo que tus peones ya no defienden, lo ocupará el rival.',
    explicacion: `Una casilla es débil (un **agujero**) cuando ninguno de tus peones puede ya protegerla, porque los de las columnas vecinas han avanzado o han desaparecido.
- El rival puede instalar en ella una pieza, sobre todo un caballo, sin que puedas echarla con un peón.
- Las más peligrosas son las que están **cerca de tu rey** o en el **centro**.
- Si la casilla débil está delante de un peón retrasado o aislado, la debilidad es doble.
**Defensa**: vigila la casilla con piezas, cambia las piezas rivales que puedan llegar a ella o, si es posible, ocúpala tú primero.`,
    pista: 'Monta una posición en la que, tras el avance de un peón negro, la casilla d6 o f6 se convierta en un agujero.',
  },
  {
    id: 'estr-complejo-color', bloque: 'Estrategia', tema: 'Casillas fuertes y débiles',
    titulo: 'Debilidad de un color', en: 'Weak color complex', lichess: '', alias: ['complejo de casillas débiles', 'casillas de un color'],
    def: 'Varias casillas débiles del mismo color, normalmente tras perder el alfil de ese color.',
    principio: 'Sin el alfil de un color, cuida las casillas de ese color.',
    explicacion: `Cuando un bando pierde o cambia el alfil de un color y sus peones están en casillas del otro color, **todas las casillas del color del alfil desaparecido** quedan sin vigilancia.
- Las piezas rivales, sobre todo la dama y el alfil del mismo color, se cuelan por esas casillas.
- Es muy peligroso **alrededor del enroque**: por ejemplo, sin el alfil de casillas negras tras …g6, las casillas f6, h6 y g7 se debilitan.
**Por eso**: piensa dos veces antes de cambiar el alfil que defiende las casillas alrededor de tu rey.`,
    pista: 'Monta un enroque negro con …g6 en el que el alfil negro de casillas oscuras ya no esté, y una dama blanca que entre por h6.',
  },

  // ------------------------------------------------ Columnas y filas
  {
    id: 'estr-columna-abierta', bloque: 'Estrategia', tema: 'Columnas y filas',
    titulo: 'Columna abierta', en: 'Open file', lichess: '', alias: ['columnas abiertas', 'doblar torres'],
    def: 'Columna sin peones: la autopista natural de las torres.',
    principio: 'Las torres, a las columnas abiertas.',
    explicacion: `Una columna abierta es la que no tiene peones de ningún bando.
- Es el lugar natural de las **torres**: desde allí pueden penetrar en el campo rival.
- **Doblar torres** (una detrás de otra) en la columna aumenta mucho su fuerza.
- Quien controla la columna suele acabar entrando en la séptima fila.
**Si el rival domina la columna**: disputa las casillas de entrada con piezas menores o planta una torre propia enfrente.`,
    pista: 'Monta una columna abierta con tus dos torres dobladas y la casilla de entrada en séptima libre.',
  },
  {
    id: 'estr-semiabierta', bloque: 'Estrategia', tema: 'Columnas y filas',
    titulo: 'Columna semiabierta', en: 'Half-open file', lichess: '', alias: ['columnas semiabiertas'],
    def: 'Columna sin peones propios pero con un peón rival: sirve para presionar ese peón.',
    principio: 'Por la columna semiabierta, presiona el peón del rival.',
    explicacion: `Una columna es semiabierta para ti cuando no tiene peones tuyos pero sí uno del rival.
- Tus torres pueden **presionar ese peón** de frente, sobre todo si es débil (retrasado, aislado o la base de una cadena).
- Muchas aperturas giran en torno a ellas: la columna c en la Siciliana para las negras, la columna c en la Carlsbad para las blancas.`,
    pista: 'Monta la columna c semiabierta en una Siciliana, con una torre negra presionando el peón blanco de c2 o c3.',
  },
  {
    id: 'estr-septima', bloque: 'Estrategia', tema: 'Columnas y filas',
    titulo: 'Torre en séptima', en: 'Rook on the seventh rank', lichess: '', alias: ['séptima fila', 'torres en séptima'],
    def: 'Una torre en la séptima fila ataca los peones rivales y encierra a su rey.',
    principio: 'Una torre en séptima es un tormento; dos, muchas veces, la partida.',
    explicacion: `La séptima fila (la segunda para las negras) es donde están los peones del rival que aún no se han movido.
- Una torre allí **ataca esos peones** y **encierra al rey** rival en la última fila.
- **Dos torres en séptima** suelen ser decisivas: amenazan peones y mates.
- Se llega a ella normalmente a través de una columna abierta.`,
    pista: 'Monta un final de torres con tu torre en séptima atacando los peones rivales y su rey encerrado en la octava.',
  },
  {
    id: 'estr-ligar-torres', bloque: 'Estrategia', tema: 'Columnas y filas',
    titulo: 'Ligar torres', en: 'Connecting the rooks', lichess: '', alias: ['torres ligadas', 'conectar las torres'],
    def: 'Despejar la primera fila para que las dos torres se vean y se protejan.',
    principio: 'Cuando tus torres se ven, el desarrollo ha terminado.',
    explicacion: `Las torres están ligadas cuando no hay ninguna pieza entre ellas en la primera fila, de modo que se defienden mutuamente.
- Es la **señal de que el desarrollo ha terminado**: piezas menores fuera, rey enrocado y dama movida.
- A partir de ahí, las torres pueden ir juntas a las columnas abiertas o doblarse.
- Con las torres ligadas, la primera fila también queda mejor protegida contra los mates del pasillo.`,
    pista: 'Monta una posición recién desarrollada con las torres ligadas y una columna abierta a la que llevarlas.',
  },

  // ------------------------------------------------ Coordinación de piezas
  {
    id: 'estr-peor-pieza', bloque: 'Estrategia', tema: 'Coordinación de piezas',
    titulo: 'Mejorar la peor pieza', en: 'Improve your worst piece', lichess: 'quietMove', alias: ['la peor pieza', 'peor pieza'],
    def: 'Si no hay nada concreto, busca tu pieza menos activa y llévala a una casilla mejor.',
    principio: 'Cuando no sepas qué hacer, mejora tu peor pieza.',
    explicacion: `Si en la posición no hay táctica ni un plan inmediato, una regla muy útil es buscar **tu pieza peor colocada** y llevarla a una buena casilla.
- Una posición es tan fuerte como su pieza más débil: una sola pieza inactiva puede costar la partida.
- A veces la mejora necesita varias jugadas (una **maniobra**): el caballo que va de b1 a d2, f1 y g3, o la torre que se activa por la tercera fila.
- La misma pregunta, al revés: ¿cuál es la peor pieza del rival? Intenta que siga siendo mala.`,
    pista: 'Monta una posición tranquila con una pieza tuya claramente inactiva y planifica la maniobra para activarla.',
  },
  {
    id: 'estr-centralizacion', bloque: 'Estrategia', tema: 'Coordinación de piezas',
    titulo: 'Centralización', en: 'Centralization', lichess: '', alias: ['centralizar'],
    def: 'Llevar las piezas hacia el centro, donde tienen más alcance y llegan antes a cualquier flanco.',
    principio: 'Un caballo en el borde es un caballo triste: centraliza tus piezas.',
    explicacion: `Las piezas en el centro tienen **más casillas a su alcance** y pueden acudir rápido a cualquier flanco.
- Un caballo en el centro controla ocho casillas; en una esquina, solo dos. De ahí el dicho de que un caballo en el borde es un caballo triste.
- La dama y el rey en los finales también ganan muchísimo en el centro.
- Antes de atacar en un flanco, conviene tener las piezas centralizadas, listas para acudir.`,
    pista: 'Monta un caballo en el borde y busca la maniobra más corta para centralizarlo.',
  },

  // ------------------------------------------------ Iniciativa y profilaxis
  {
    id: 'estr-iniciativa', bloque: 'Estrategia', tema: 'Iniciativa y profilaxis',
    titulo: 'Iniciativa', en: 'Initiative', lichess: '', alias: ['tener la iniciativa'],
    def: 'Ser quien crea amenazas y obliga al rival a responder.',
    principio: 'Quien amenaza, decide; quien responde, sufre.',
    explicacion: `Tienes la iniciativa cuando eres tú quien **crea amenazas** y el rival se limita a responderlas.
- Con la iniciativa marcas el ritmo de la partida: el rival no tiene tiempo para sus planes.
- A veces merece la pena **entregar material** para conseguirla o mantenerla.
- La iniciativa se pierde con jugadas lentas: cuando la tienes, busca amenazas concretas.
**Si la tiene el rival**: busca cambios, cierra líneas y prepara un contraataque en el momento oportuno.`,
    pista: 'Monta una posición en la que entregar un peón te dé ventaja de desarrollo y amenazas continuas.',
  },
  {
    id: 'estr-profilaxis', bloque: 'Estrategia', tema: 'Iniciativa y profilaxis',
    titulo: 'Profilaxis', en: 'Prophylaxis', lichess: 'quietMove', alias: ['jugada profiláctica', 'profiláctica'],
    def: 'Prevenir el plan del rival antes de que llegue a ejecutarlo.',
    principio: 'Antes de jugar, pregúntate qué quiere hacer tu rival.',
    explicacion: `Es la costumbre de preguntarse, en cada jugada, **qué quiere hacer el rival**, y de impedirlo antes de que suceda.
- Una jugada profiláctica puede parecer tranquila: mover el rey a una casilla más segura, tapar una casilla de entrada, cambiar una pieza clave.
- Es especialmente útil cuando la posición es estable y el rival depende de un único plan o de una ruptura.
- La pregunta de oro: «si ahora le tocara jugar a él, ¿qué haría?».`,
    pista: 'Monta una posición en la que el rival prepare una ruptura y busca la jugada que la impida antes de que llegue.',
  },

  // ------------------------------------------------ Los cambios
  {
    id: 'estr-cambios', bloque: 'Estrategia', tema: 'Los cambios',
    titulo: 'Qué piezas cambiar', en: 'Which pieces to exchange', lichess: '', alias: ['los cambios', 'cambiar piezas'],
    def: 'Cada cambio modifica la posición: cambia las piezas buenas del rival y conserva las tuyas.',
    principio: 'No cambies por cambiar: cambia para mejorar tu posición.',
    explicacion: `Cada cambio de piezas transforma la posición. Antes de cambiar, pregúntate **a quién beneficia**.
- **Con ventaja de material**: cambia piezas, no peones. Cuantas menos piezas queden, más pesa tu ventaja.
- **Con menos espacio**: los cambios te dan aire.
- **Si atacas**: evita cambiar tus piezas de ataque; **si defiendes**, busca cambiar las piezas atacantes del rival.
- **Cambia la pieza buena del rival** por una tuya peor (por ejemplo, tu alfil malo por su buen caballo).
- **Cambia el defensor** de una debilidad o de una casilla clave.`,
    pista: 'Monta una posición en la que un cambio concreto deje al rival con un alfil malo contra tu buen caballo.',
  },
  // ================================================================
  //  ATAQUE Y DEFENSA DEL REY (tanda 4)
  // ================================================================

  // ------------------------------------------------ Patrones de mate
  {
    id: 'rey-pasillo', bloque: 'Ataque y defensa del rey', tema: 'Patrones de mate',
    titulo: 'Mate del pasillo', en: 'Back-rank mate', lichess: 'backRankMate', alias: ['mate de la última fila', 'última fila'],
    def: 'Mate con torre o dama en la última fila contra un rey encerrado por sus propios peones.',
    principio: 'Un rey sin casilla de escape vive con el mate a una jugada.',
    explicacion: `Una torre o la dama da jaque en la última fila y el rey no puede salir porque **sus propios peones** le tapan las casillas de delante.
- Es uno de los mates más frecuentes de la práctica.
- Muchas combinaciones consisten en **desviar o eliminar** al defensor de la última fila para que llegue este mate.
**Cómo prevenirlo**: abre una casilla de escape a tu rey (mover un peón del enroque, lo que se llama «hacer luft») cuando haya calma, o mantén una pieza vigilando la primera fila.`,
    pista: 'Monta un rey negro en g8 con peones en f7, g7 y h7 y una torre blanca que pueda llegar a la octava fila.',
  },
  {
    id: 'rey-coz', bloque: 'Ataque y defensa del rey', tema: 'Patrones de mate',
    titulo: 'Mate de la coz', en: 'Smothered mate', lichess: 'smotheredMate', alias: ['mate ahogado', 'legado de philidor'],
    def: 'Mate de caballo a un rey rodeado por sus propias piezas, sin casillas libres.',
    principio: 'Cuando el rey está rodeado por los suyos, basta un caballo.',
    explicacion: `El rey está tan rodeado por sus propias piezas que un **caballo** le da mate sin ayuda.
- El caso clásico es el rey en h8 con torre en g8 y peones en g7 y h7: un caballo en f7 da mate.
- La combinación más famosa para llegar a él es el «legado de Philidor»: jaque doble de caballo y dama, **sacrificio de dama en g8** que obliga a la torre a capturar y, después, Nf7 mate.
- Es una mezcla de **atracción** (la torre va a g8) y **jaque doble**.`,
    pista: 'Monta un rey negro en h8 con torre en g8 y peones en g7 y h7, y un caballo blanco que pueda llegar a f7.',
  },
  {
    id: 'rey-anastasia', bloque: 'Ataque y defensa del rey', tema: 'Patrones de mate',
    titulo: 'Mate de Anastasia', en: 'Anastasia’s mate', lichess: 'anastasiaMate', alias: [],
    def: 'Caballo en e7 que cierra al rey en el borde y torre o dama que da mate por la columna h.',
    principio: 'Caballo que cierra, torre que remata por la columna del borde.',
    explicacion: `El rey está en el borde (por ejemplo, en h7) con un peón propio en g7. Un **caballo en e7** controla g8 y g6, y una **torre o la dama da mate por la columna h**.
- Suele llegar tras un sacrificio en h7 o en h5 que abre la columna.
- La clave es el caballo: sin él, el rey escaparía por g8 o g6.`,
    pista: 'Monta un rey negro en h7 con peón en g7, un caballo blanco en e7 y una torre blanca que pueda entrar por la columna h.',
  },
  {
    id: 'rey-arabe', bloque: 'Ataque y defensa del rey', tema: 'Patrones de mate',
    titulo: 'Mate árabe', en: 'Arabian mate', lichess: 'arabianMate', alias: [],
    def: 'Torre y caballo contra el rey en la esquina: el caballo protege a la torre y le quita la última casilla.',
    principio: 'Torre y caballo se bastan contra el rey arrinconado.',
    explicacion: `Es uno de los mates más antiguos que se conocen. El rey está en la **esquina** (h8), un **caballo en f6** y una **torre en h7** que da mate.
- El caballo protege a la torre y además controla g8, la última casilla de escape.
- Aparece mucho cuando la columna h o la séptima fila se abren delante del enroque.`,
    pista: 'Monta un rey negro en h8, un caballo blanco en f6 y una torre blanca que pueda llegar a h7.',
  },
  {
    id: 'rey-boden', bloque: 'Ataque y defensa del rey', tema: 'Patrones de mate',
    titulo: 'Mate de Boden', en: 'Boden’s mate', lichess: 'bodenMate', alias: ['mate de los dos alfiles cruzados'],
    def: 'Dos alfiles en diagonales cruzadas dan mate a un rey enrocado largo y bloqueado por sus piezas.',
    principio: 'Dos alfiles en aspa son una red para el rey.',
    explicacion: `Dos alfiles en **diagonales que se cruzan** dan mate a un rey (normalmente enrocado largo, en c8 o c1) cuyas casillas de alrededor están ocupadas por sus propias piezas.
- Suele llegar tras un **sacrificio de dama en c6** (o c3) que abre la diagonal.
- Un alfil da el jaque y el otro corta las casillas de escape.`,
    pista: 'Monta un rey negro enrocado largo en c8, con torre en d8 y peón en b7, y dos alfiles blancos que puedan cruzar sus diagonales.',
  },

  // ------------------------------------------------ Sacrificios típicos
  {
    id: 'rey-alfil-h7', bloque: 'Ataque y defensa del rey', tema: 'Sacrificios típicos',
    titulo: 'Sacrificio del alfil en h7', en: 'Greek gift', lichess: 'kingsideAttack', alias: ['sacrificio griego', 'regalo griego', 'alfil en h7'],
    def: 'Bxh7+ seguido de Ng5+ y Qh5: ataque relámpago contra el enroque corto.',
    principio: 'Antes de dar el regalo griego, comprueba que el caballo y la dama llegan.',
    explicacion: `El ataque clásico contra el enroque corto: **Bxh7+**, y tras Kxh7, **Ng5+** y **Qh5** con amenaza de mate en h7.
**Condiciones para que funcione**:
- Alfil apuntando a h7 (en d3) y caballo que pueda saltar a g5.
- La dama puede llegar a h5 (o a la columna h) a tiempo.
- No hay un caballo negro en f6 que defienda h7 (a menudo un peón en e5 lo ha echado).
- Las negras no tienen defensas rápidas, como un alfil que capture en g5.
**Cuidado**: si falla una condición, se pierde una pieza. Calcula las tres retiradas del rey: g8, g6 y h6.`,
    pista: 'Monta una posición con alfil blanco en d3, caballo en f3, dama en d1, peón en e5 y el rey negro enrocado sin caballo en f6.',
  },
  {
    id: 'rey-doble-alfiles', bloque: 'Ataque y defensa del rey', tema: 'Sacrificios típicos',
    titulo: 'Doble sacrificio de alfiles', en: 'Double bishop sacrifice', lichess: 'sacrifice', alias: ['sacrificio de lasker'],
    def: 'Entregar los dos alfiles en h7 y g7 para destrozar el enroque y dar entrada a dama y torre.',
    principio: 'Dos alfiles por un enroque desnudo puede ser un buen negocio.',
    explicacion: `Se sacrifican los **dos alfiles**, en h7 y en g7, para dejar el rey sin peones y atacarlo con la dama y una torre.
- La partida modelo es Lasker–Bauer, Ámsterdam 1889: Bxh7+, Qh5+, Bxg7 y la torre se suma al ataque por la tercera fila.
- Funciona si la dama y una torre llegan rápido y el rey no tiene defensores cerca.`,
    pista: 'Monta un enroque negro con los dos alfiles blancos apuntando a h7 y g7, y la dama y una torre listas para entrar.',
  },
  {
    id: 'rey-calidad', bloque: 'Ataque y defensa del rey', tema: 'Sacrificios típicos',
    titulo: 'Sacrificio de calidad', en: 'Exchange sacrifice', lichess: 'sacrifice', alias: ['entregar la calidad', 'la calidad'],
    def: 'Entregar una torre por una pieza menor a cambio de ataque, estructura o casillas.',
    principio: 'La calidad se puede entregar cuando lo que se gana vale más que la diferencia.',
    explicacion: `Entregar una **torre por un alfil o un caballo** (la «calidad»). Se pierde material, pero a cambio se consigue algo más valioso:
- **Ataque**: eliminar la pieza que defiende el enroque rival.
- **Estructura**: romper los peones del rival o conseguir un peón pasado fuerte.
- **Casillas**: quedarse con un caballo o un alfil dominante contra una torre sin columnas.
Es una idea más posicional de lo que parece: muchas veces no hay un mate inmediato, sino una posición mejor a largo plazo.`,
    pista: 'Monta una posición en la que dar una torre por el caballo que defiende el enroque rival deje su rey sin protección.',
  },
  {
    id: 'rey-f7', bloque: 'Ataque y defensa del rey', tema: 'Sacrificios típicos',
    titulo: 'El punto débil f7', en: 'The weak f7 square', lichess: 'attackingF2F7', alias: ['f7', 'punto f7', 'casilla f7'],
    def: 'Al empezar la partida, f7 (y f2) solo los defiende el rey: blanco favorito de los primeros ataques.',
    principio: 'En la apertura, vigila f7: solo lo defiende tu rey.',
    explicacion: `Al inicio de la partida, el peón de **f7** (f2 para las blancas) solo está defendido por el rey. Por eso muchos ataques tempranos apuntan allí.
- El alfil en c4 y la dama o el caballo suelen combinarse contra él (el famoso mate del pastor es el caso más elemental).
- Los sacrificios en f7 sacan al rey de su casilla y lo exponen.
**Defensa**: desarrolla, enroca pronto y no muevas el peón de f sin motivo.`,
    pista: 'Monta una apertura en la que el alfil de c4 y el caballo de g5 ataquen a la vez f7.',
  },

  // ------------------------------------------------ Enroques opuestos
  {
    id: 'rey-enroques-opuestos', bloque: 'Ataque y defensa del rey', tema: 'Enroques opuestos',
    titulo: 'Enroques opuestos', en: 'Opposite-side castling', lichess: 'kingsideAttack', alias: ['enroque opuesto'],
    def: 'Cada rey enrocado en un flanco distinto: carrera de ataques con peones.',
    principio: 'Con enroques opuestos, gana el que llega primero.',
    explicacion: `Cuando un rey está en el flanco de rey y el otro en el de dama, cada bando puede **lanzar sus peones** contra el rey rival sin debilitar el suyo.
- Se convierte en una **carrera**: cada tiempo cuenta, y la defensa pasiva suele perder.
- Lo importante es **abrir líneas** (columnas) contra el rey rival lo antes posible.
- A veces se sacrifica un peón solo para abrir una columna un tiempo antes.`,
    pista: 'Monta una posición con enroques opuestos y peones de los dos bandos avanzando contra el rey contrario.',
  },
  {
    id: 'rey-avalancha', bloque: 'Ataque y defensa del rey', tema: 'Enroques opuestos',
    titulo: 'Avalancha de peones', en: 'Pawn storm', lichess: 'kingsideAttack', alias: ['tormenta de peones', 'ataque con peones'],
    def: 'Avance de varios peones contra el enroque rival para abrir líneas.',
    principio: 'Los peones abren la puerta; las piezas entran.',
    explicacion: `Avanzar varios peones juntos (normalmente g, h y a veces f) contra el enroque del rival.
- El objetivo es **abrir columnas** para torres y dama, o echar a las piezas que defienden el rey.
- Funciona sobre todo cuando tu rey está en el otro flanco (enroques opuestos) o el centro está cerrado.
- Si tu rey está enrocado en ese mismo flanco, avanzar sus peones lo debilita: piénsalo dos veces.`,
    pista: 'Monta un ataque blanco con los peones g y h avanzando contra un enroque corto negro, con tu rey enrocado largo.',
  },

  // ------------------------------------------------ Defensa del rey
  {
    id: 'rey-seguridad', bloque: 'Ataque y defensa del rey', tema: 'Defensa del rey',
    titulo: 'Seguridad del rey', en: 'King safety', lichess: 'exposedKing', alias: ['rey expuesto', 'rey en el centro'],
    def: 'Un rey bien guardado permite jugar al resto de piezas; uno expuesto lo condiciona todo.',
    principio: 'Primero, tu rey a salvo; después, todo lo demás.',
    explicacion: `En la apertura y el medio juego, el rey es la pieza más vulnerable.
- **Enroca pronto**, sobre todo si el centro se va a abrir: un rey en el centro con columnas abiertas es un blanco fácil.
- **Los peones del enroque** son su escudo: cada uno que avanza deja casillas débiles.
- **Las piezas defensoras** (sobre todo el caballo en f6 o f3) valen oro: cambiarlas o desviarlas es el primer paso de muchos ataques.
- En los finales, todo cambia: el rey debe salir y ser activo.`,
    pista: 'Monta una posición con un rey sin enrocar en una columna e abierta y busca cómo atacarlo.',
  },
  {
    id: 'rey-luft', bloque: 'Ataque y defensa del rey', tema: 'Defensa del rey',
    titulo: 'Casilla de escape', en: 'Luft', lichess: 'backRankMate', alias: ['luft', 'hacer luft'],
    def: 'Mover un peón del enroque para dar al rey una salida y evitar el mate del pasillo.',
    principio: 'Cuando haya calma, dale aire a tu rey.',
    explicacion: `Una jugada de peón (normalmente h3 o …h6, a veces g3 o …g6) que abre una **casilla de escape** al rey enrocado.
- Previene el **mate del pasillo** y libera a las piezas que vigilaban la primera fila.
- Hay que hacerla en un momento tranquilo y eligiendo bien el peón: mover un peón del enroque también crea alguna debilidad.`,
    pista: 'Monta una posición en la que una torre esté atada a defender la primera fila, y libérala abriendo una casilla de escape.',
  },
  {
    id: 'rey-defensa', bloque: 'Ataque y defensa del rey', tema: 'Defensa del rey',
    titulo: 'Cómo defenderse de un ataque', en: 'Defending against an attack', lichess: 'defensiveMove', alias: ['defensa activa'],
    def: 'Cambiar atacantes, cerrar líneas, traer defensores y contraatacar en el centro.',
    principio: 'Contra un ataque en el flanco, la mejor defensa suele ser el centro.',
    explicacion: `Cuando el rival ataca a tu rey, no basta con esperar.
- **Cambia piezas atacantes**: cada cambio quita fuerza al ataque.
- **Trae defensores** a tiempo, antes de que lleguen todos los atacantes.
- **Cierra líneas** que el rival necesita abrir.
- **Contraataca en el centro**: una ruptura central obliga al atacante a volver.
- A veces conviene **devolver material** para cortar la iniciativa.
- Y sobre todo, sigue mirando jaques, capturas y amenazas: la táctica también defiende.`,
    pista: 'Monta un ataque rival en el flanco de rey y busca la ruptura central que lo frena.',
  },

  // ================================================================
  //  FINALES (tanda 5)
  // ================================================================

  // ------------------------------------------------ Mates básicos
  {
    id: 'fin-mate-dama', bloque: 'Finales', tema: 'Mates básicos',
    titulo: 'Mate con dama', en: 'Queen checkmate', lichess: 'https://lichess.org/practice', alias: [],
    def: 'Rey y dama contra rey solo: se lleva al rey al borde y se da mate con ayuda del rey propio.',
    principio: 'La dama encierra; el rey se acerca; cuidado con el ahogado.',
    explicacion: `Con rey y dama contra rey solo, el mate es obligado.
- La dama **reduce el espacio** del rey rival, saltando como un caballo respecto a él, hasta llevarlo al borde.
- Después, **acerca tu rey** para apoyar el mate.
- **Cuidado con el ahogado**: no dejes al rey rival sin jugadas si no está en jaque.`,
    pista: 'Coloca rey y dama blancos contra el rey negro en el centro y llévalo al borde paso a paso.',
  },
  {
    id: 'fin-mate-torre', bloque: 'Finales', tema: 'Mates básicos',
    titulo: 'Mate con torre', en: 'Rook checkmate', lichess: 'https://lichess.org/practice', alias: [],
    def: 'Rey y torre contra rey solo: la torre corta filas y el rey empuja hasta el borde.',
    principio: 'La torre corta, el rey empuja.',
    explicacion: `Con rey y torre contra rey solo también se gana siempre.
- La torre **corta** al rey rival en una franja del tablero.
- Tu rey se acerca y, con la **oposición** (reyes frente a frente), la torre da jaque y reduce la franja.
- Cuando el rival tiene que mover y no puede acercarse, haz una **jugada de espera** con la torre.
- Al final, el mate llega en el borde con los reyes enfrentados.`,
    pista: 'Coloca rey y torre blancos contra el rey negro en el centro y reduce su espacio fila a fila.',
  },
  {
    id: 'fin-escalera', bloque: 'Finales', tema: 'Mates básicos',
    titulo: 'Mate de la escalera', en: 'Ladder mate', lichess: 'https://lichess.org/practice', alias: ['mate con dos torres', 'la escalera'],
    def: 'Dos torres (o torre y dama) que se van alternando en filas consecutivas hasta el borde.',
    principio: 'Una corta, la otra da jaque: peldaño a peldaño.',
    explicacion: `Con dos torres (o torre y dama) no hace falta el rey.
- Una pieza **corta** una fila y la otra **da jaque** en la siguiente; luego se alternan, como subiendo una escalera, hasta llegar al borde.
- Si el rey rival se acerca a una torre, llévala al otro lado del tablero, lejos de él.`,
    pista: 'Coloca dos torres blancas y el rey negro en el centro y practica la escalera hasta la octava fila.',
  },
  {
    id: 'fin-dos-alfiles', bloque: 'Finales', tema: 'Mates básicos',
    titulo: 'Mate con dos alfiles', en: 'Two bishops checkmate', lichess: 'https://lichess.org/practice', alias: [],
    def: 'Los dos alfiles juntos, con ayuda del rey, empujan al rey rival a una esquina.',
    principio: 'Los alfiles hacen la pared; el rey los acompaña.',
    explicacion: `Rey y dos alfiles ganan contra rey solo.
- Los alfiles, uno al lado del otro, forman una **barrera** diagonal que el rey rival no puede cruzar.
- Tu rey se acerca y entre los tres llevan al rival al **borde** y luego a una **esquina**, donde llega el mate.
- Ojo con el ahogado en las últimas jugadas.`,
    pista: 'Coloca rey y dos alfiles blancos contra el rey negro en el centro y llévalo a una esquina.',
  },
  {
    id: 'fin-alfil-caballo', bloque: 'Finales', tema: 'Mates básicos',
    titulo: 'Mate con alfil y caballo', en: 'Bishop and knight checkmate', lichess: 'https://lichess.org/practice', alias: [],
    def: 'El mate básico más difícil: solo se da en una esquina del color del alfil.',
    principio: 'Alfil y caballo solo dan mate en la esquina del color del alfil.',
    explicacion: `Es el mate elemental más difícil, y hay que hacerlo en menos de 50 jugadas.
- Solo se puede dar en una **esquina del color del alfil**.
- Primero se lleva al rey rival al borde; si se refugia en la esquina equivocada, hay que **trasladarlo** a la buena.
- Para ese traslado existe una maniobra conocida del caballo en forma de «W».
- No es urgente dominarlo pronto, pero es un gran ejercicio de coordinación.`,
    pista: 'Coloca rey, alfil de casillas blancas y caballo contra el rey negro en a1 (esquina oscura) y trasládalo a h1 (esquina clara).',
  },

  // ------------------------------------------------ Finales de peones
  {
    id: 'fin-oposicion', bloque: 'Finales', tema: 'Finales de peones',
    titulo: 'Oposición', en: 'Opposition', lichess: 'pawnEndgame', alias: ['tener la oposición', 'oposición directa', 'oposición distante'],
    def: 'Reyes enfrentados con una casilla en medio: quien no tiene que mover, la gana.',
    principio: 'En los finales de peones, quien tiene la oposición manda.',
    explicacion: `Los reyes están en oposición cuando quedan **frente a frente con una casilla en medio** (en la misma columna, fila o diagonal). La «tiene» el bando que **no** está obligado a mover: el otro rey tiene que ceder el paso.
- **Oposición directa**: una casilla de separación.
- **Oposición distante**: tres o cinco casillas de separación; se convierte en directa al acercarse.
- Es la clave de casi todos los finales de rey y peón: decide si el peón corona o si el defensor hace tablas.`,
    pista: 'Coloca rey y peón blancos contra el rey negro y busca la posición en la que, con la oposición, el peón corona.',
  },
  {
    id: 'fin-cuadrado', bloque: 'Finales', tema: 'Finales de peones',
    titulo: 'Regla del cuadrado', en: 'Rule of the square', lichess: 'pawnEndgame', alias: ['el cuadrado'],
    def: 'Si el rey rival puede entrar en el cuadrado del peón, lo alcanza antes de que corone.',
    principio: 'Dibuja el cuadrado: si el rey entra, el peón no corona.',
    explicacion: `Para saber si un rey alcanza a un peón pasado sin ayuda, imagina un **cuadrado** cuyo lado va desde el peón hasta la casilla de coronación.
- Si el rey rival **está dentro del cuadrado** (o puede entrar con su jugada), alcanza al peón.
- Si no puede entrar, el peón corona.
- **Ojo**: si el peón está en su casilla inicial, cuenta el cuadrado desde la casilla siguiente, porque puede avanzar dos.`,
    pista: 'Coloca un peón blanco pasado y el rey negro justo dentro y justo fuera de su cuadrado, y compara.',
  },
  {
    id: 'fin-triangulacion', bloque: 'Finales', tema: 'Finales de peones',
    titulo: 'Triangulación', en: 'Triangulation', lichess: 'zugzwang', alias: [],
    def: 'Maniobra del rey en triángulo para perder un tiempo y pasar el turno al rival.',
    principio: 'Si te sobra un tiempo, triangula y pásale el turno.',
    explicacion: `A veces la posición sería ganadora si le tocara mover al rival. La **triangulación** consigue eso: tu rey recorre tres casillas en triángulo y vuelve a la misma posición, mientras el rey rival, con menos espacio, no puede imitarlo.
- Resultado: la misma posición, pero **con el turno cambiado**.
- Es una forma de provocar **zugzwang**.`,
    pista: 'Monta un final de peones en el que tu rey tenga sitio para triangular y el rival no.',
  },
  {
    id: 'fin-casillas-clave', bloque: 'Finales', tema: 'Finales de peones',
    titulo: 'Casillas clave', en: 'Key squares', lichess: 'pawnEndgame', alias: ['casilla clave'],
    def: 'Casillas que, si tu rey las alcanza, hacen coronar a tu peón hagas lo que hagas.',
    principio: 'No persigas la coronación: conquista las casillas clave.',
    explicacion: `En los finales de rey y peón, hay casillas que, si tu rey las alcanza, el peón corona **juegue lo que juegue el rival**: las casillas clave.
- Para un peón que aún no ha pasado la mitad del tablero (salvo los peones de torre), son las **tres casillas dos filas por delante**: con el peón en e4, son d6, e6 y f6.
- Cuando el peón avanza más, también lo son las casillas de la fila de delante.
- Pensar en casillas clave es más fácil que calcular todas las jugadas.`,
    pista: 'Coloca un peón blanco en e4 y marca con colores sus casillas clave d6, e6 y f6.',
  },

  // ------------------------------------------------ Finales de torres
  {
    id: 'fin-lucena', bloque: 'Finales', tema: 'Finales de torres',
    titulo: 'Posición de Lucena', en: 'Lucena position', lichess: 'rookEndgame', alias: ['lucena', 'construir un puente', 'hacer el puente'],
    def: 'Final ganado de torre y peón: el rey sale de delante del peón y la torre «hace el puente».',
    principio: 'En la Lucena, construye el puente.',
    explicacion: `Es la posición ganadora más importante de los finales de torres: tu peón en séptima, tu rey en la casilla de coronación y el rey rival **cortado** al menos una columna.
- El problema es que tu rey no puede salir sin recibir jaques laterales.
- La solución es **«construir un puente»**: lleva tu torre a la **cuarta fila**, saca al rey y, cuando lleguen los jaques, interpón la torre.
- Su nombre viene del español Luis Ramírez de Lucena, que escribió uno de los primeros libros de ajedrez, en 1497.`,
    pista: 'Monta la posición: rey blanco en d8, peón blanco en d7, torre blanca en la columna e cortando al rey negro (por ejemplo, en g7) y la torre negra lista para dar jaques laterales.',
  },
  {
    id: 'fin-philidor', bloque: 'Finales', tema: 'Finales de torres',
    titulo: 'Posición de Philidor', en: 'Philidor position', lichess: 'rookEndgame', alias: ['philidor', 'defensa de philidor', 'tercera fila'],
    def: 'Defensa de tablas de torre contra torre y peón: la torre en la tercera fila y luego jaques por detrás.',
    principio: 'En la Philidor, la torre en tu tercera fila; cuando el peón avanza, jaques por detrás.',
    explicacion: `Es la defensa de tablas clave cuando tu rey está delante del peón rival.
- Coloca tu torre en **tu tercera fila** (la sexta para el atacante): así el rey rival no puede avanzar.
- Cuando el peón llega a esa fila, ya no puede proteger a su rey: entonces tu torre se va **al fondo del tablero** y da **jaques por detrás**, y el rey atacante no encuentra refugio.
- Si dejas pasar el momento o pones la torre pasiva en tu primera fila demasiado pronto, se pierde.`,
    pista: 'Monta: rey negro en e8 y torre negra en b6; peón blanco en e5 con su rey detrás (en d4 o f4) y torre blanca en a7. Practica la defensa.',
  },
  {
    id: 'fin-torre-activa', bloque: 'Finales', tema: 'Finales de torres',
    titulo: 'Torre activa', en: 'Active rook', lichess: 'rookEndgame', alias: ['actividad de la torre'],
    def: 'En los finales de torres, una torre activa vale a menudo más que un peón de ventaja.',
    principio: 'En los finales de torres, actividad antes que material.',
    explicacion: `Los finales de torres son los más frecuentes, y en ellos la **actividad** lo decide casi todo.
- Una torre que ataca peones, corta al rey rival o da jaques vale más que una torre atada a defender.
- Muchas veces compensa **entregar un peón** para activar la torre.
- Recuerda la **regla de Tarrasch**: torres detrás de los peones pasados, propios o rivales.`,
    pista: 'Monta un final de torres con un peón de menos pero tu torre activa en séptima.',
  },

  // ------------------------------------------------ Finales de piezas menores
  {
    id: 'fin-alfiles-distinto', bloque: 'Finales', tema: 'Finales de piezas menores',
    titulo: 'Alfiles de distinto color', en: 'Opposite-colored bishops', lichess: 'bishopEndgame', alias: ['alfiles de color contrario'],
    def: 'Alfiles que van por casillas de distinto color: en el final, muy a menudo tablas.',
    principio: 'Con alfiles de distinto color, uno o dos peones de más no siempre ganan.',
    explicacion: `Cada bando tiene un alfil, pero de colores de casilla diferentes, así que nunca se pueden enfrentar.
- **En el final**: son famosos por sus tablas. El defensor bloquea los peones en casillas del color de su alfil y el atacante no puede echarlo.
- **En el medio juego**: favorecen al atacante, porque el alfil del defensor no puede tapar las casillas que ataca el otro.
- Por eso, si vas perdiendo, buscar alfiles de distinto color en el final es un buen recurso de salvación.`,
    pista: 'Monta un final de alfiles de distinto color con dos peones de ventaja para un bando, bien bloqueados por el otro.',
  },
  {
    id: 'fin-alfil-equivocado', bloque: 'Finales', tema: 'Finales de piezas menores',
    titulo: 'Alfil equivocado y peón de torre', en: 'Wrong bishop', lichess: 'bishopEndgame', alias: ['alfil equivocado'],
    def: 'Alfil que no controla la casilla de coronación de un peón de torre: el rey rival en la esquina hace tablas.',
    principio: 'Peón de torre con el alfil equivocado: el rey en la esquina salva.',
    explicacion: `Con un **peón de torre** (columna a o h) y un alfil que **no controla su casilla de coronación**, el rey defensor solo tiene que llegar a esa esquina para hacer tablas: nadie puede echarlo de allí.
- Es una excepción importante: material de sobra que no gana.
- Por eso, al cambiar piezas hacia un final, fíjate en el color de tu alfil y en qué peón te quedará.`,
    pista: 'Coloca un peón blanco en h6, un alfil blanco de casillas claras (no controla h8, que es oscura) y el rey negro en h8.',
  },

  // ------------------------------------------------ Finales de damas
  {
    id: 'fin-dama-peon', bloque: 'Finales', tema: 'Finales de damas',
    titulo: 'Dama contra peón en séptima', en: 'Queen versus pawn', lichess: 'queenEndgame', alias: [],
    def: 'La dama gana contra los peones de caballo y centrales; contra el de alfil o de torre suele ser tablas.',
    principio: 'Peón de alfil o de torre en séptima: cuidado, que el ahogado salva.',
    explicacion: `Con la dama contra un peón en séptima apoyado por su rey, la técnica es dar jaques hasta obligar al rey a ponerse **delante** de su peón, y aprovechar ese tiempo para acercar tu rey.
- Contra **peones centrales o de caballo** (columnas b, d, e y g): se gana.
- Contra un **peón de alfil o de torre** (columnas a, c, f y h): normalmente son **tablas**, porque el defensor aprovecha recursos de **ahogado**. Solo se gana si tu rey ya está cerca.`,
    pista: 'Coloca un peón negro en c2 con su rey cerca y tu dama lejos, y comprueba el recurso de ahogado.',
  },

  // ------------------------------------------------ Fortalezas
  {
    id: 'fin-fortaleza', bloque: 'Finales', tema: 'Fortalezas',
    titulo: 'Fortaleza', en: 'Fortress', lichess: 'defensiveMove', alias: ['fortalezas'],
    def: 'Posición defensiva que el rival no puede romper aunque tenga más material.',
    principio: 'Si no puedes ganar material, construye un muro que no se pueda romper.',
    explicacion: `Una fortaleza es una posición en la que el bando con menos material **no puede perder**, porque el rival no encuentra forma de entrar.
- Se basa en casillas que el atacante no puede ocupar y en piezas defensoras bien colocadas.
- Ejemplos típicos: el rey en la esquina con el alfil equivocado, o una torre y peones que impiden la entrada del rey rival.
- Cuando vas perdiendo, buscar una fortaleza es a menudo la mejor tabla de salvación.`,
    pista: 'Monta una posición con material de menos en la que el rey rival no tenga casillas de entrada.',
  },

  // ------------------------------------------------ Principios de finales
  {
    id: 'fin-rey-activo', bloque: 'Finales', tema: 'Principios de finales',
    titulo: 'Rey activo', en: 'Active king', lichess: 'endgame', alias: ['centralizar el rey', 'activar el rey'],
    def: 'En el final, el rey deja de esconderse y se convierte en una pieza fuerte.',
    principio: 'En el final, el rey es una pieza más: sácalo.',
    explicacion: `Con pocas piezas en el tablero, el peligro de mate desaparece y el rey se convierte en una **pieza muy fuerte**.
- Llévalo hacia el **centro** o hacia donde estén los peones.
- Un rey activo ataca peones, apoya los tuyos y frena los pasados del rival.
- Muchos finales se ganan simplemente porque un rey llega antes que el otro.`,
    pista: 'Monta un final de peones con un rey centralizado y otro pasivo en el borde.',
  },
  {
    id: 'fin-dos-debilidades', bloque: 'Finales', tema: 'Principios de finales',
    titulo: 'Principio de las dos debilidades', en: 'Principle of two weaknesses', lichess: 'endgame', alias: ['dos debilidades', 'segunda debilidad'],
    def: 'Una debilidad se puede defender; dos, en flancos distintos, desbordan al defensor.',
    principio: 'Si una debilidad no basta, crea una segunda en el otro flanco.',
    explicacion: `Un rival con **una sola debilidad** suele poder defenderla. Pero si creas **una segunda debilidad** lejos de la primera (en el otro flanco), sus piezas no pueden atender las dos a la vez.
- La técnica: ataca la primera debilidad para atar al defensor y luego abre un segundo frente.
- Es una de las ideas centrales de la técnica de finales y de convertir la ventaja.`,
    pista: 'Monta un final en el que el rival tenga un peón débil en un flanco y crea otro objetivo en el contrario.',
  },
  {
    id: 'fin-no-apresurarse', bloque: 'Finales', tema: 'Principios de finales',
    titulo: 'No te apresures', en: 'Do not hurry', lichess: 'endgame', alias: ['no apresurarse'],
    def: 'En un final ventajoso, mejora todas tus piezas antes de pasar a la acción decisiva.',
    principio: 'Con ventaja en el final, no hay prisa: mejora todo antes de decidir.',
    explicacion: `En un final con ventaja, si el rival no tiene contrajuego, **no hay que precipitarse**.
- Mejora primero todo lo que se pueda: rey activo, peones en buenas casillas, piezas en sus mejores puestos.
- Solo entonces pasa a la acción decisiva.
- Repetir jugadas para ganar tiempo en el reloj o confundir al rival también forma parte de esta técnica.`,
    pista: 'Monta un final con ventaja clara en el que sea mejor mejorar el rey antes de avanzar el peón pasado.',
  },
  // ================================================================
  //  APERTURAS (tanda 6)
  // ================================================================

  // ------------------------------------------------ Principios de apertura
  {
    id: 'ape-principios', bloque: 'Aperturas', tema: 'Principios de apertura',
    titulo: 'Los tres principios de la apertura', en: 'Opening principles', lichess: 'opening', alias: ['principios de apertura', 'principios de la apertura'],
    def: 'Centro, desarrollo y enroque: lo que hay que hacer en las primeras jugadas.',
    principio: 'Centro, desarrollo y enroque: en ese orden de ideas.',
    explicacion: `En las primeras jugadas, casi todo se resume en tres ideas:
- **Centro**: ocúpalo o contrólalo con peones y piezas.
- **Desarrollo**: saca rápido las piezas menores a buenas casillas.
- **Enroque**: pon el rey a salvo y conecta las torres.
Antes de memorizar líneas, entender estos principios te permite jugar bien cualquier apertura, incluso cuando el rival se sale de la teoría.`,
    pista: 'Juega una apertura cualquiera durante diez jugadas y marca con flechas cómo cada jugada cumple (o no) uno de los tres principios.',
  },
  {
    id: 'ape-desarrollo', bloque: 'Aperturas', tema: 'Principios de apertura',
    titulo: 'Desarrollo', en: 'Development', lichess: 'opening', alias: ['desarrollar', 'desarrollo de piezas'],
    def: 'Sacar las piezas de sus casillas iniciales a puestos activos.',
    principio: 'Cada jugada de apertura debería traer una pieza nueva al juego.',
    explicacion: `Desarrollar es sacar las piezas a casillas donde trabajen.
- Primero las **piezas menores**: los caballos suelen salir antes que los alfiles, porque sus mejores casillas se conocen antes (f3, c3, f6, c6).
- **No muevas la misma pieza dos veces** sin motivo: es un tiempo perdido.
- La **dama** y las **torres** entran después, cuando ya hay líneas abiertas.
- Quien termina antes el desarrollo suele llevar la iniciativa en el medio juego.`,
    pista: 'Monta una posición tras ocho jugadas en la que un bando tenga todas las piezas menores fuera y el otro solo dos, y señala la diferencia.',
  },
  {
    id: 'ape-tiempo', bloque: 'Aperturas', tema: 'Principios de apertura',
    titulo: 'El valor del tiempo', en: 'Tempo', lichess: 'opening', alias: ['tempo', 'tiempos', 'ganar un tiempo', 'perder un tiempo'],
    def: 'Cada jugada es un tiempo: en la apertura, perderlos cuesta caro.',
    principio: 'En la apertura, un tiempo vale casi tanto como un peón.',
    explicacion: `Un **tiempo** es una jugada. En la apertura, quien gasta jugadas en cosas poco útiles se queda atrás en el desarrollo.
- **Se gana un tiempo** desarrollando con amenaza (atacando una pieza que tiene que moverse).
- **Se pierde un tiempo** moviendo dos veces la misma pieza, sacando la dama para que la persigan o con jugadas de peón innecesarias.
- Por eso los gambitos funcionan: se entrega un peón a cambio de tiempos de desarrollo.`,
    pista: 'Monta una apertura en la que un bando gane tiempos atacando a la dama rival mientras desarrolla sus piezas.',
  },
  {
    id: 'ape-dama-pronto', bloque: 'Aperturas', tema: 'Principios de apertura',
    titulo: 'No saques la dama pronto', en: 'Early queen development', lichess: 'opening', alias: ['dama pronto', 'sacar la dama pronto'],
    def: 'La dama en juego demasiado pronto es un blanco que regala tiempos al rival.',
    principio: 'Saca la dama cuando las piezas menores ya estén fuera.',
    explicacion: `La dama es la pieza más valiosa, así que **cualquier pieza menor que la ataque la obliga a moverse**.
- Si sale demasiado pronto, el rival se desarrolla **atacándola** y gana tiempos.
- Las amenazas rápidas con la dama (como el mate del pastor) se defienden con facilidad, y después la dama queda mal colocada.
- Hay excepciones en algunas aperturas, pero la regla general es: primero piezas menores, luego la dama.`,
    pista: 'Monta una apertura en la que la dama blanca salga en la jugada 2 y las negras ganen tres tiempos atacándola.',
  },
  {
    id: 'ape-gambito', bloque: 'Aperturas', tema: 'Principios de apertura',
    titulo: 'Gambito', en: 'Gambit', lichess: 'opening', alias: ['gambitos'],
    def: 'Sacrificio de material en la apertura a cambio de desarrollo, centro o iniciativa.',
    principio: 'Un gambito cambia material por tiempo: úsalo para atacar o lo habrás regalado.',
    explicacion: `Un gambito es una apertura en la que se **entrega material**, normalmente un peón, a cambio de:
- **Desarrollo rápido** o **iniciativa**.
- **Control del centro** o líneas abiertas contra el rey rival.
Ejemplos: el Gambito de rey, el Evans o el Gambito de dama (que en realidad no es un sacrificio verdadero, porque el peón suele recuperarse).
**Contra un gambito**: no hace falta conservar el peón a toda costa; a menudo lo mejor es devolverlo para completar el desarrollo.`,
    pista: 'Monta las primeras jugadas de un gambito y marca con flechas qué consigue el bando que entrega el peón.',
  },

  // ------------------------------------------------ Trampas típicas
  {
    id: 'ape-pastor', bloque: 'Aperturas', tema: 'Celadas típicas',
    titulo: 'Mate del pastor', en: 'Scholar’s mate', lichess: 'mateIn1', alias: ['pastor'],
    def: 'Mate en cuatro jugadas con dama y alfil sobre f7.',
    principio: 'Contra el mate del pastor, defiende f7 y desarróllate con tempo.',
    explicacion: `El mate rápido más conocido: **1.e4 e5 2.Bc4 Nc6 3.Qh5 Nf6?? 4.Qxf7#**. La dama y el alfil se combinan contra f7, que solo defiende el rey.
- **Cómo evitarlo**: tras Qh5, jugadas como …g6 o …Qe7 defienden, y luego …Nf6 gana un tiempo atacando a la dama.
- Es la mejor ilustración de por qué **f7 es débil al principio** y de por qué la dama sacada pronto se convierte después en un blanco.`,
    pista: 'Juega 1.e4 e5 2.Bc4 Nc6 3.Qh5 y prueba la defensa …g6 seguida de …Nf6.',
  },
  {
    id: 'ape-loco', bloque: 'Aperturas', tema: 'Celadas típicas',
    titulo: 'Mate del loco', en: 'Fool’s mate', lichess: 'mateIn1', alias: [],
    def: 'El mate más rápido posible: 1.f3 e5 2.g4 Qh4#.',
    principio: 'Los peones f y g protegen a tu rey: no los muevas a la ligera.',
    explicacion: `El mate más rápido que existe: **1.f3 e5 2.g4 Qh4#**. Las blancas debilitan la diagonal e1–h4 moviendo sus peones f y g, y la dama negra da mate.
- En la práctica casi nunca ocurre, pero enseña algo útil: **mover los peones f y g al principio debilita mucho al rey**.`,
    pista: 'Juega 1.f3 e5 2.g4 y marca con una flecha la diagonal por la que llega el mate.',
  },
  {
    id: 'ape-legal', bloque: 'Aperturas', tema: 'Celadas típicas',
    titulo: 'Mate de Légal', en: 'Légal’s mate', lichess: 'opening', alias: ['trampa de legal', 'celada de legal'],
    def: 'Sacrificio de dama tras una clavada que no es real, con mate de tres piezas menores.',
    principio: 'Una clavada sobre la dama no es absoluta: la pieza «clavada» se puede mover.',
    explicacion: `Celada clásica: **1.e4 e5 2.Nf3 d6 3.Bc4 Bg4 4.Nc3 g6? 5.Nxe5! Bxd1?? 6.Bxf7+ Ke7 7.Nd5#**.
- Las negras creen que el caballo de f3 está clavado, pero la clavada es **relativa** (detrás está la dama, no el rey): el caballo se mueve y entrega la dama.
- Si las negras capturan la dama, llega el mate con tres piezas menores.
- Lección: **una clavada relativa no impide moverse** si lo que se gana compensa.`,
    pista: 'Juega la línea hasta 5.Nxe5 y marca con flechas el mate que amenaza si las negras capturan la dama.',
  },

  // ------------------------------------------------ Paso al medio juego
  {
    id: 'ape-plan', bloque: 'Aperturas', tema: 'Paso al medio juego',
    titulo: 'Del desarrollo al plan', en: 'From opening to middlegame', lichess: 'middlegame', alias: ['paso al medio juego', 'buscar un plan'],
    def: 'Al terminar el desarrollo, la estructura de peones dice dónde jugar.',
    principio: 'Terminado el desarrollo, pregunta a los peones cuál es el plan.',
    explicacion: `Cuando las piezas están fuera y el rey enrocado, empieza el medio juego, y con él la pregunta: **¿y ahora qué?**
- **Mira la estructura de peones**: ella indica las rupturas, las casillas fuertes y el flanco donde jugar.
- **Busca la peor pieza** y mejórala.
- **Mira qué quiere el rival** (profilaxis).
Conocer los planes típicos de tu apertura vale más que memorizar muchas jugadas: con el plan claro, las jugadas salen solas.`,
    pista: 'Monta la posición tras el desarrollo de una apertura que juegues y marca con flechas la ruptura típica de cada bando.',
  },
  {
    id: 'ape-sin-teoria', bloque: 'Aperturas', tema: 'Paso al medio juego',
    titulo: 'Cuando se acaba la teoría', en: 'Out of book', lichess: 'opening', alias: ['salir de la teoría', 'fuera de libro'],
    def: 'Si no recuerdas la línea o el rival se sale de ella, vuelve a los principios.',
    principio: 'Si no sabes la teoría, juega los principios.',
    explicacion: `Tarde o temprano, tú o tu rival saldréis de lo que sabéis de memoria.
- **No te asustes**: vuelve a los tres principios (centro, desarrollo y enroque).
- Si el rival hace una jugada rara, pregúntate qué amenaza y qué debilita.
- Después de la partida, **revisa la apertura** y anota en tu repertorio qué deberías haber jugado.
Una apertura bien entendida resiste mejor las sorpresas que una aprendida solo de memoria.`,
    pista: 'Monta una apertura en la que el rival se salga pronto de la teoría y busca la respuesta según los principios.',
  },

  // ================================================================
  //  TÉCNICA (tanda 7)
  // ================================================================

  // ------------------------------------------------ Convertir la ventaja
  {
    id: 'tec-ventaja-material', bloque: 'Técnica', tema: 'Convertir la ventaja',
    titulo: 'Convertir la ventaja material', en: 'Converting a material advantage', lichess: 'crushing', alias: ['convertir la ventaja', 'ganar la partida ganada'],
    def: 'Con material de más: simplifica, quita contrajuego y avanza con seguridad.',
    principio: 'Con ventaja, cambia piezas, no peones, y no le des oportunidades al rival.',
    explicacion: `Ir ganando no es haber ganado. Para convertir una ventaja de material:
- **Cambia piezas, no peones**: cuantas menos piezas, más pesa tu ventaja; los peones son los que acaban coronando.
- **Quita el contrajuego** del rival antes de buscar la victoria: piezas activas, peones pasados, ataques al rey.
- **Pon tu rey a salvo** y tus piezas coordinadas.
- **Juega seguro**: no necesitas la jugada más brillante, sino la que no da opciones.`,
    pista: 'Monta una posición con una pieza de ventaja en la que el rival tenga un peón pasado peligroso, y elimínalo antes de atacar.',
  },
  {
    id: 'tec-transformar', bloque: 'Técnica', tema: 'Convertir la ventaja',
    titulo: 'Transformar la ventaja', en: 'Transforming an advantage', lichess: 'advantage', alias: ['transformar ventajas'],
    def: 'Cambiar una ventaja por otra más fácil de aprovechar en el momento oportuno.',
    principio: 'Una ventaja que no se puede aprovechar se transforma en otra que sí.',
    explicacion: `Las ventajas no son eternas: una iniciativa se apaga, un alfil bueno puede encerrarse. Por eso, a veces hay que **cambiar una ventaja por otra**:
- La **iniciativa**, por material (ganar un peón).
- Un **ataque**, por un final mejor.
- Una **ventaja de espacio**, por una debilidad permanente en el campo rival.
La clave es hacerlo **en el momento justo**, antes de que la primera ventaja desaparezca.`,
    pista: 'Monta una posición con un ataque que se está apagando y busca cómo cambiarlo por un final con un peón de más.',
  },
  {
    id: 'tec-contrajuego', bloque: 'Técnica', tema: 'Convertir la ventaja',
    titulo: 'Eliminar el contrajuego', en: 'Neutralizing counterplay', lichess: 'defensiveMove', alias: ['contrajuego'],
    def: 'Antes de rematar, quita al rival cualquier recurso activo.',
    principio: 'Primero apaga su fuego; después, enciende el tuyo.',
    explicacion: `Cuando vas ganando, el único peligro es el **contrajuego** del rival: sus piezas activas, sus peones pasados o los ataques a tu rey.
- Identifica **qué es lo único que puede hacer el rival** y neutralízalo.
- Una jugada profiláctica a tiempo vale más que una amenaza propia.
- Solo cuando el rival no tenga nada que hacer, pasa a la acción decisiva.`,
    pista: 'Monta una posición ganadora en la que el rival amenace con su única torre activa, y neutralízala antes de avanzar.',
  },

  // ------------------------------------------------ Defensa de posiciones peores
  {
    id: 'tec-defensa-tenaz', bloque: 'Técnica', tema: 'Defensa de posiciones peores',
    titulo: 'Defensa tenaz', en: 'Tenacious defense', lichess: 'defensiveMove', alias: ['defender posiciones peores', 'defenderse'],
    def: 'En una posición peor, poner problemas en cada jugada y buscar recursos de tablas.',
    principio: 'Una posición peor no es una partida perdida: ponle problemas en cada jugada.',
    explicacion: `Todos llegamos a posiciones peores. Lo que diferencia al buen jugador es **cómo se defiende**:
- **No te rindas mentalmente**: el rival también puede equivocarse, sobre todo si le pones problemas.
- **Busca actividad**: una pieza activa defiende mejor que dos pasivas.
- **Cambia piezas** si te quitan presión, y busca finales con recursos de tablas (alfiles de distinto color, fortalezas).
- **Complica** cuando la defensa pasiva no tiene futuro.
- Y conoce los recursos de salvación: **jaque perpetuo**, **ahogado** y **fortaleza**.`,
    pista: 'Monta una posición con un peón de menos y busca el plan que dé más problemas al rival.',
  },
  {
    id: 'tec-perpetuo', bloque: 'Técnica', tema: 'Defensa de posiciones peores',
    titulo: 'Jaque perpetuo', en: 'Perpetual check', lichess: 'defensiveMove', alias: ['perpetuo'],
    def: 'Una serie de jaques que el rey rival no puede evitar: la partida acaba en tablas.',
    principio: 'Si vas perdiendo y puedes dar jaques sin fin, tienes tablas.',
    explicacion: `Si puedes dar **jaques indefinidamente** y el rey rival no puede escapar de ellos, la partida termina en tablas (por repetición de la posición).
- Es uno de los grandes **recursos de salvación**: muchas posiciones perdidas se salvan con una dama que da jaques.
- Suele aparecer cuando el rey rival tiene pocos peones delante.
**Para el que va ganando**: antes de lanzarte, deja a tu rey un refugio para que los jaques se acaben.`,
    pista: 'Monta una posición con material de menos en la que tu dama pueda dar jaques sin fin al rey rival desprotegido.',
  },
  {
    id: 'tec-ahogado', bloque: 'Técnica', tema: 'Defensa de posiciones peores',
    titulo: 'Ahogado', en: 'Stalemate', lichess: 'defensiveMove', alias: ['rey ahogado'],
    def: 'El bando que mueve no tiene jugadas legales y no está en jaque: la partida es tablas.',
    principio: 'Sin jugadas y sin jaque: tablas. Para el que pierde, una salvación; para el que gana, una celada.',
    explicacion: `Una posición es de **ahogado** cuando el bando al que le toca mover **no tiene ninguna jugada legal y no está en jaque**. La partida termina en tablas.
- **Para el que defiende**: buscar el ahogado (por ejemplo, sacrificando las últimas piezas que le quedan para que su rey no tenga jugadas) puede salvar una partida perdida.
- **Para el que ataca**: con mucha ventaja hay que tener cuidado, sobre todo en los mates con dama; siempre deja al rey rival alguna jugada hasta el mate.`,
    pista: 'Monta un final de rey y dama contra rey en el que una jugada descuidada de la dama provoque ahogado.',
  },

  // ================================================================
  //  CÁLCULO Y VISUALIZACIÓN (tanda 8)
  // ================================================================
  {
    id: 'cal-candidatas', bloque: 'Cálculo y visualización', tema: 'Jugadas candidatas',
    titulo: 'Jugadas candidatas', en: 'Candidate moves', lichess: 'long', alias: ['candidatas'],
    def: 'Las pocas jugadas serias que conviene analizar antes de decidir.',
    principio: 'Antes de calcular ninguna, haz la lista de todas tus candidatas.',
    explicacion: `Antes de calcular, **haz una lista** de las jugadas razonables de la posición, normalmente entre dos y cuatro. Son tus **jugadas candidatas**.
- Así evitas el error típico de enamorarte de la primera jugada que ves.
- Incluye siempre las **jugadas forzadas** (jaques, capturas y amenazas) y las jugadas «naturales» de la posición.
- Después, calcula cada una por orden y compáralas.
La idea la popularizó Alexander Kotov en su libro *Piense como un gran maestro*.`,
    pista: 'Monta una posición del medio juego y marca con flechas de colores tus tres candidatas antes de calcular ninguna.',
  },
  {
    id: 'cal-forzantes', bloque: 'Cálculo y visualización', tema: 'Jugadas forzadas',
    titulo: 'Jugadas forzadas', en: 'Forcing moves', lichess: 'short', alias: ['jaques capturas y amenazas', 'forzantes'],
    def: 'Jaques, capturas y amenazas: obligan al rival a responder y reducen el cálculo.',
    principio: 'Jaques, capturas y amenazas: míralos siempre primero, los tuyos y los suyos.',
    explicacion: `Las jugadas **directas** son los **jaques**, las **capturas** y las **amenazas**: lo primero que se mira. Una jugada **forzada** es la que no deja elegir al rival; también se llama así su única respuesta.
- Busca entre las directas y quédate con las que fuerzan: reducen las respuestas del rival y hacen el cálculo más fácil y fiable.
- Casi todas las combinaciones son una cadena de jugadas forzadas.
- Revisa también **las del rival**: muchas veces la amenaza que no viste está en su próximo jaque.
En algunos libros las verás como «forzantes».`,
    pista: 'Monta una posición y marca en verde tus jaques, capturas y amenazas, y en rojo los del rival.',
  },
  {
    id: 'cal-arbol', bloque: 'Cálculo y visualización', tema: 'Árbol de variantes',
    titulo: 'Árbol de variantes', en: 'Tree of variations', lichess: 'veryLong', alias: ['calcular variantes', 'cálculo'],
    def: 'Calcular de forma ordenada, rama por rama, sin saltar de una a otra.',
    principio: 'Calcula cada rama hasta el final, una sola vez, y evalúa al llegar.',
    explicacion: `Calcular bien es calcular **con orden**:
- Elige una candidata y sigue su línea **hasta una posición tranquila**; después, **evalúala**.
- Pasa a la siguiente candidata sin volver una y otra vez a la anterior.
- En cada rama, considera **las mejores respuestas del rival**, no las que te convienen.
- Si una rama es claramente mala, abandónala pronto y no pierdas tiempo.
Con la práctica, el árbol se hace más profundo y más fiable.`,
    pista: 'Monta una posición táctica y escribe en los comentarios del ejemplo las dos ramas principales que has calculado.',
  },
  {
    id: 'cal-visualizacion', bloque: 'Cálculo y visualización', tema: 'Visualización',
    titulo: 'Visualización', en: 'Visualization', lichess: 'https://lichess.org/training/coordinate', alias: ['ver el tablero', 'ajedrez a ciegas'],
    def: 'Ver mentalmente cómo quedará el tablero varias jugadas más allá.',
    principio: 'Lo que no puedes ver en la cabeza, no lo puedes calcular.',
    explicacion: `Calcular es, en el fondo, **ver el tablero en la cabeza** tras varias jugadas.
- Un error típico es «ver» piezas donde ya no están (una pieza que se movió en la variante sigue en su casilla en nuestra imaginación).
- Se entrena con ejercicios de **coordenadas** (saber qué casilla es cada una), con problemas que se resuelven sin mover las piezas y repasando partidas solo con la notación.
- Mejorar la visualización mejora directamente el cálculo.`,
    pista: 'Monta una posición sencilla, juega cuatro jugadas sin moverlas en el tablero y comprueba después si las «viste» bien.',
  },
  {
    id: 'cal-evaluacion', bloque: 'Cálculo y visualización', tema: 'Evaluación de la posición',
    titulo: 'Evaluar la posición', en: 'Position evaluation', lichess: '', alias: ['evaluación', 'desequilibrios'],
    def: 'Decidir quién está mejor y por qué: material, rey, actividad y estructura.',
    principio: 'Evalúa al final de la variante, no en mitad de ella.',
    explicacion: `Al final de cada variante hay que decidir **quién está mejor**. Para ello, repasa:
- **Material**: quién tiene más y si hay compensación.
- **Seguridad de los reyes**.
- **Actividad de las piezas** y coordinación.
- **Estructura de peones**: debilidades, peones pasados, casillas fuertes.
- **Iniciativa**: quién manda en este momento.
Estos «desequilibrios» también te dan el plan: refuerza los que te favorecen y corrige los que no.`,
    pista: 'Monta una posición equilibrada en material y anota en el comentario quién está mejor según cada uno de los cinco puntos.',
  },
  {
    id: 'cal-respuesta-rival', bloque: 'Cálculo y visualización', tema: 'Árbol de variantes',
    titulo: 'La respuesta del rival', en: 'The opponent’s reply', lichess: 'defensiveMove', alias: ['ceguera', 'jugada del rival'],
    def: 'El error más común al calcular: no ver la mejor respuesta del rival.',
    principio: 'Calcula para el rival como si jugara él contra ti.',
    explicacion: `El fallo más habitual en el cálculo no es ver mal nuestra jugada, sino **no ver la mejor respuesta del rival**.
- Pregúntate siempre: «Si yo fuera él, ¿qué jugaría?».
- Presta especial atención a sus **jugadas intermedias**, a sus **jaques** y a las **retiradas con amenaza**.
- Cuando una línea te parezca demasiado buena, desconfía: suele haber una respuesta que no has visto.`,
    pista: 'Monta una combinación «bonita» que falle por una jugada intermedia del rival y marca esa respuesta con una flecha roja.',
  },

  // ================================================================
  //  JUEGO PRÁCTICO (tanda 9)
  // ================================================================
  {
    id: 'pra-rutina', bloque: 'Juego práctico', tema: 'Rutina de pensamiento',
    titulo: 'Rutina de pensamiento', en: 'Thinking process', lichess: '', alias: ['rutina', 'método de pensamiento'],
    def: 'Una lista fija de preguntas que repasar en cada jugada importante.',
    principio: 'Piensa siempre en el mismo orden: así no se te escapa nada.',
    explicacion: `Una rutina es una **lista de preguntas** que repasas en cada jugada importante, siempre en el mismo orden, hasta que se vuelve automática:
- ¿Qué amenaza la última jugada del rival?
- ¿Qué jaques, capturas y amenazas hay?
- ¿Hay piezas desprotegidas?
- ¿Cuál es mi peor pieza? ¿Y mi plan?
- ¿Cuáles son mis candidatas? Calcula y evalúa.
- Comprobación final antes de jugar.
En la app la tienes en **Inicio → Rutina**, y puedes adaptarla a tu manera.`,
    pista: 'Coge una posición de tus clases y pasa por todas las preguntas de la rutina, anotando la respuesta en el comentario.',
  },
  {
    id: 'pra-comprobacion', bloque: 'Juego práctico', tema: 'Rutina de pensamiento',
    titulo: 'Comprobación final', en: 'Blunder check', lichess: 'hangingPiece', alias: ['blunder check', 'comprobar antes de jugar'],
    def: 'Antes de jugar, un último vistazo: ¿qué deja esta jugada sin defender?',
    principio: 'Antes de soltar la pieza: ¿qué deja colgado esta jugada?',
    explicacion: `Justo antes de jugar, un último vistazo de unos segundos a la jugada elegida:
- ¿Deja alguna pieza **sin defender**?
- ¿Permite algún **jaque**, captura o amenaza que no había?
- ¿Abre una **línea** hacia mi rey o mi dama?
Es el hábito que más puntos ahorra: la mayoría de las partidas no se pierden por falta de ideas, sino por un descuido.`,
    pista: 'Monta una posición con una jugada natural que deja una pieza colgada y señálala con una flecha roja.',
  },
  {
    id: 'pra-reloj', bloque: 'Juego práctico', tema: 'Gestión del reloj',
    titulo: 'Gestión del reloj', en: 'Time management', lichess: '', alias: ['el reloj', 'uso del tiempo'],
    def: 'Repartir el tiempo: rápido en lo conocido, despacio en los momentos críticos.',
    principio: 'Guarda tiempo para los momentos críticos.',
    explicacion: `El reloj es parte de la partida.
- **Juega rápido** lo que conoces (la apertura que te sabes, las jugadas obvias).
- **Piensa despacio** en los **momentos críticos**: cambios de estructura, sacrificios, paso a un final.
- **No te quedes atascado**: si llevas mucho tiempo dudando entre dos jugadas parecidas, elige una y sigue.
- Divide la partida en tramos y comprueba cómo vas de tiempo cada cierto número de jugadas.`,
    pista: 'Revisa una partida tuya y anota en qué jugadas gastaste más tiempo y si eran realmente las críticas.',
  },
  {
    id: 'pra-apuros', bloque: 'Juego práctico', tema: 'Gestión del reloj',
    titulo: 'Apuros de tiempo', en: 'Time trouble (zeitnot)', lichess: '', alias: ['zeitnot', 'apuro de tiempo'],
    def: 'Jugar con muy poco tiempo: simplificar, jugar seguro y no complicarse.',
    principio: 'Con poco tiempo, jugadas sencillas y seguras.',
    explicacion: `Cuando te queda muy poco tiempo:
- **Simplifica**: jugadas seguras, piezas defendidas, sin complicaciones innecesarias.
- **Revisa solo lo imprescindible**: jaques, capturas y amenazas del rival.
- Si es el rival quien está apurado, **mantén la tensión** y ponle problemas, pero sin arriesgar tú.
- Lo mejor es no llegar a ese punto: administra el tiempo desde el principio.`,
    pista: 'Juega una partida rápida en Lichess y, después, revisa qué errores cometiste en el apuro de tiempo.',
  },
  {
    id: 'pra-calma', bloque: 'Juego práctico', tema: 'Psicología',
    titulo: 'Mantener la calma', en: 'Staying calm', lichess: '', alias: ['psicología', 'después de un error'],
    def: 'Tras un error o una sorpresa, respira, reevalúa y sigue jugando.',
    principio: 'Después de un error, la partida sigue: la siguiente jugada es la importante.',
    explicacion: `La parte mental pesa mucho en el resultado.
- **Tras un error**, el peligro es encadenar otro. Respira, acepta la nueva situación y busca la mejor jugada en la posición que tienes ahora.
- **Con ventaja**, no te relajes: muchas partidas se escapan en la recta final.
- **Juega el tablero, no al rival**: su nombre o su puntuación no mueven las piezas.
- **Ante una jugada sorprendente**, no te asustes: compruébala con calma.`,
    pista: 'Revisa una partida en la que te equivocaste y anota qué pensaste justo después del error.',
  },
  {
    id: 'pra-analizar', bloque: 'Juego práctico', tema: 'Análisis de mis partidas',
    titulo: 'Analizar mis partidas', en: 'Analyzing your own games', lichess: 'https://lichess.org/analysis', alias: ['análisis de partidas', 'analizar partidas'],
    def: 'Revisar tus partidas primero tú y después con el motor, para aprender de tus errores.',
    principio: 'Analiza primero sin motor: el motor da la jugada, tú tienes que encontrar el porqué.',
    explicacion: `Tus partidas son tu mejor material de estudio.
- **Primero tú, sin motor**: repasa los momentos clave, qué pensaste y qué alternativas había.
- **Después, con el motor**: comprueba tus conclusiones y busca dónde se torció la partida.
- **Anota los errores** y relaciónalos con conceptos: ¿fue una pieza desprotegida? ¿una ruptura que no viste?
- Con el tiempo verás tus **errores típicos**, y sabrás exactamente qué estudiar.`,
    pista: 'Coge una partida tuya reciente, busca el momento en que cambió la evaluación y crea un ejemplo con esa posición.',
  },
];

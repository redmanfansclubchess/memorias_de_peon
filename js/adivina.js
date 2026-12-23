// =====================================================================
//  MdP · adivina.js — «ADIVINA LA JUGADA» con las partidas modelo
//  Juegas la partida en la piel del maestro: el rival mueve solo y tú intentas encontrar
//  cada jugada suya. Si aciertas, sigue; si no, Stockfish compara tu jugada con la del
//  maestro (a veces la tuya es igual de buena) y el tablero sigue con la de la partida.
//  No hay que marcar nada ni se guarda nada: es entrenamiento directo con tus 31 modelos.
//  by Manuel Esteve
// =====================================================================
import * as D from './datos.js';
import * as M from './motor.js';
import { reglas } from './freestyle.js';
import { crearTableroJuego, verSan, signoEn, escapar as esc } from './tablero.js';

let C = null;
export function iniciar(ctx) { C = ctx; }

const pausa = ms => new Promise(ok => setTimeout(ok, ms));
// Ventaja para quien juega (en centipeones) tras una jugada
async function evalTras(fen, uci, yo) {
  const c = reglas(fen);
  try { c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || undefined }); } catch { return null; }
  if (c.isCheckmate()) return 100000;
  const cpB = await M.evaluar(c.fen());
  return cpB == null ? null : yo === 'white' ? cpB : -cpB;
}
const evTxt = cp => (Math.abs(cp) >= 9000 ? 'mate' : `${cp > 0 ? '+' : cp < 0 ? '−' : ''}${Math.abs(cp / 100).toFixed(1).replace('.', ',')}`);

export function vAdivina(v, id) {
  const p = D.obtener('partidas', id), ej = p && C.leerPgn(p.pgn);
  if (!ej?.jugadas.length) { C.aviso('No encuentro esa partida'); return C.ir('#/entrenar'); }
  const cab = C.cabecerasPgn(p.pgn);
  const res = cab.Result || p.resultado || '';
  const yo = p.color === 'white' || p.color === 'black' ? p.color : res === '0-1' ? 'black' : 'white';
  // «Carlsen, Magnus» → «Magnus Carlsen»
  const nombre = (yo === 'white' ? cab.White : cab.Black)?.replace(/^([^,]+),\s*(.+)$/, '$2 $1') || (yo === 'white' ? 'las blancas' : 'las negras');
  const fenDe = k => (k ? ej.jugadas[k - 1].fen : ej.fen0);
  const esMia = k => (reglas(fenDe(k)).turn() === 'w') === (yo === 'white');
  const total = ej.jugadas.filter((_, k) => esMia(k)).length;
  let k = 0, token = 0, fin = false;
  const cuenta = { exacta: 0, buena: 0, fallo: 0 };
  v.innerHTML = `
    <div class="cab-vista"><a href="#/entrenar" class="btn-ico" aria-label="Volver">${C.ico('atras')}</a>
      <div class="ej-tit"><h1>Adivina la jugada</h1><small>${C.jugadoresHtml(p, { enlaces: false })}</small></div></div>
    <div class="jg-tarjeta" id="ad-tarjeta">
      <div class="jg-izq">
        <p class="ad-quien">Juegas como <b>${esc(nombre)}</b> (${yo === 'white' ? '♔ blancas' : '♚ negras'})</p>
        <div class="jg-tab-caja"><div id="ad-tablero"></div></div>
        <div class="ad-marcador" id="ad-marcador"></div>
      </div>
      <div class="jg-der">
        <div class="ad-msg" id="ad-msg"></div>
        <div class="fila-btn">
          <button type="button" class="btn peq" id="ad-saltar">Saltar la apertura</button>
          <button type="button" class="btn peq" id="ad-ver">No la veo: enséñamela</button>
          <a class="btn peq" href="#/partida/${p.id}">Ver la partida</a></div>
        <p class="nota">El rival mueve solo; tú buscas cada jugada de ${esc(nombre)}. Si no aciertas, Stockfish compara la tuya con la del maestro: a veces es igual de buena. No se guarda nada.</p>
      </div>
    </div>`;
  const tarjeta = v.querySelector('#ad-tarjeta'), msg = v.querySelector('#ad-msg');
  const tab = crearTableroJuego(v.querySelector('#ad-tablero'), {
    fen: ej.fen0, orientacion: yo, color: yo, pedirPromocion: C.pedirPromocion, caja: tarjeta,
    abajo: () => (v.querySelector('#ad-marcador')?.offsetHeight || 30) + 24,
    abajoLateral: () => (v.querySelector('#ad-marcador')?.offsetHeight || 30) + 24,
    alAjustar: (_l, lateral) => tarjeta.classList.toggle('con-columna', lateral),
    alMover: uci => probar(uci),
  });
  C.limpieza(() => { token++; M.parar(); tab.cerrar(); });
  const marcador = () => {
    const hechas = cuenta.exacta + cuenta.buena + cuenta.fallo;
    v.querySelector('#ad-marcador').innerHTML = `<span class="ok">✓ ${cuenta.exacta}</span><span class="ad-buena">≈ ${cuenta.buena}</span><span class="ko">✗ ${cuenta.fallo}</span><small>${hechas} de ${total} jugadas</small>`;
  };
  const decir = (html, cls = '') => { msg.className = 'ad-msg ' + cls; msg.innerHTML = html; };
  const etq = kk => { const f = fenDe(kk).split(' '); return `${f[5]}.${f[1] === 'b' ? '..' : ''}${verSan(ej.jugadas[kk].san)}`; };
  // Avanza: el rival mueve solo (con una pausa para verlo) hasta que te toca
  async function seguir() {
    const tk = ++token;
    while (k < ej.jugadas.length && !esMia(k)) {
      await pausa(k ? 550 : 200); if (tk !== token) return;
      tab.poner({ fen: fenDe(k + 1), ultima: ej.jugadas[k].uci }); tab.sonar(ej.jugadas[k].san); k++;
    }
    if (k >= ej.jugadas.length) return terminar();
    tab.poner({ fen: fenDe(k), ultima: k ? ej.jugadas[k - 1].uci : null, mio: true });
    if (!msg.dataset.fijo) decir(`Te toca: ¿qué jugó ${esc(nombre)}?`);
    msg.dataset.fijo = '';
  }
  async function probar(uci) {
    if (fin || k >= ej.jugadas.length) return;
    const buena = ej.jugadas[k], fen = fenDe(k), tk = ++token;
    if (uci === buena.uci) {
      cuenta.exacta++; marcador();
      tab.poner({ fen: fenDe(k + 1), ultima: uci, formas: [signoEn(uci.slice(2, 4), 'ok')] }); tab.sonar(buena.san);
      decir(`✓ <b>${esc(etq(k))}</b>: ¡eso jugó!`, 'ok'); msg.dataset.fijo = '1';
      k++; return seguir();
    }
    // No es la del maestro: ¿es igual de buena?
    decir('Stockfish compara tu jugada con la del maestro…');
    const tuya = reglas(fen); let mv = null; try { mv = tuya.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || undefined }); } catch { /* nada */ }
    tab.poner({ fen: tuya.fen(), ultima: uci });
    const [eT, eM] = [await evalTras(fen, uci, yo), await evalTras(fen, buena.uci, yo)];
    if (tk !== token) return;
    const igual = eT != null && eM != null && eT >= eM - 15;   // hasta 0,15 peones por debajo: igual de buena
    if (igual) cuenta.buena++; else cuenta.fallo++;
    marcador(); tab.formas([signoEn(uci.slice(2, 4), igual ? 'ok' : 'mal')]);
    decir(`${igual ? '≈ Igual de buena' : '✗ No'}: jugaste <b>${esc(verSan(mv?.san || uci))}</b>${eT != null ? ` (${evTxt(eT)})` : ''}; ${esc(nombre)} jugó <b>${esc(etq(k))}</b>${eM != null ? ` (${evTxt(eM)})` : ''}.`, igual ? 'buena' : 'ko');
    msg.dataset.fijo = '1';
    await pausa(1400); if (tk !== token) return;
    tab.poner({ fen: fenDe(k + 1), ultima: buena.uci }); tab.sonar(buena.san);
    k++; seguir();
  }
  function terminar() {
    fin = true; token++;
    tab.poner({ fen: fenDe(ej.jugadas.length), ultima: ej.jugadas.at(-1).uci });
    const hechas = cuenta.exacta + cuenta.buena + cuenta.fallo, pct = hechas ? Math.round((cuenta.exacta + cuenta.buena) / hechas * 100) : 0;
    decir(`<b>Fin de la partida.</b> Has encontrado ${cuenta.exacta} jugadas del maestro y ${cuenta.buena} igual de buenas: <b>${pct} %</b> de ${hechas}. ${pct >= 70 ? '¡Piensas como un maestro!' : pct >= 45 ? 'Buen trabajo: repítela dentro de unos días.' : 'Repítela con calma: cada vez verás más.'}`, 'ok');
  }
  v.querySelector('#ad-ver').addEventListener('click', async () => {
    if (fin || k >= ej.jugadas.length || !esMia(k)) return;
    const tk = ++token, buena = ej.jugadas[k];
    cuenta.fallo++; marcador();
    decir(`${esc(nombre)} jugó <b>${esc(etq(k))}</b>.`, 'ko'); msg.dataset.fijo = '1';
    tab.poner({ fen: fenDe(k + 1), ultima: buena.uci }); tab.sonar(buena.san);
    k++; await pausa(900); if (tk === token) seguir();
  });
  // Saltar la apertura: hasta la jugada 10 (no cuenta)
  v.querySelector('#ad-saltar').addEventListener('click', e => {
    if (fin) return;
    const hasta = Math.min(ej.jugadas.length - 1, 18);
    if (k >= hasta) return;
    token++; k = hasta; e.currentTarget.disabled = true;
    decir('Apertura saltada: empiezas en la jugada 10.'); msg.dataset.fijo = '1';
    seguir();
  });
  M.preparar();
  marcador(); seguir();
}

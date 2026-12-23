// =====================================================================
//  MdP · grafica.js
//  LA GRÁFICA DE LA PARTIDA, como en Lichess (6.30.0): la ventaja tras cada jugada, en probabilidad de
//  ganar. Lo claro, por encima de la línea del centro, es ventaja de las blancas; lo oscuro, de las negras.
//  Se toca o se desliza el dedo y el tablero va a esa jugada.
//  crearGrafica(caja, { ej, cp, rel, div, marcas, alIr(ply) }) → { ir(ply) }
//   cp, rel, div: los del análisis de la partida (ver ventajaDeTexto en app.js)
//   marcas: { índice de jugada: 'b' | 'm' | 'rb'… }: los puntos de los errores, con sus colores de siempre
// =====================================================================
import { probGanar } from './motor.js';
import { escapar as esc } from './tablero.js';

export const evCorta = cp => {
  if (cp == null) return '';
  const x = Math.round(cp / 10) / 10;
  return `${x > 0 ? '+' : x < 0 ? '−' : ''}${Math.abs(x).toFixed(1).replace('.', ',')}`;
};
export const reloj = s => (s == null ? '' : s >= 3600 ? `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);
export const hayGrafica = a => !!a?.cp?.length && a.cp.filter(x => x != null).length > 3;

export function crearGrafica(caja, { ej, cp, rel = null, div = null, marcas = null, alIr = () => {} }) {
  const n = Math.min(cp.length, ej.jugadas.length);
  // Una posición sin evaluar (raro) toma la de antes: la línea no se corta
  let ultimo = cp.find(x => x != null) ?? 0;
  const val = [ultimo]; for (let k = 0; k < n; k++) { ultimo = cp[k] ?? ultimo; val.push(ultimo); }
  const X = k => (n ? k / n * 100 : 0), Y = k => 100 - probGanar(val[k]);
  const pts = val.map((_, k) => `${X(k).toFixed(2)},${Y(k).toFixed(2)}`);
  const area = `M0,50 L${pts.join(' L')} L100,50 Z`;
  const fases = [['Apertura', 0], ['Medio juego', div?.[0]], ['Final', div?.[1]]].filter(([, k]) => k != null && k <= n);
  caja.innerHTML = `<div class="vg-plano" role="img" aria-label="Gráfica de la ventaja en cada jugada">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <defs><clipPath id="vg-sup"><rect x="0" y="-5" width="100" height="55"/></clipPath><clipPath id="vg-inf"><rect x="0" y="50" width="100" height="55"/></clipPath></defs>
        <path class="vg-b" clip-path="url(#vg-sup)" d="${area}"/><path class="vg-n" clip-path="url(#vg-inf)" d="${area}"/>
        <line class="vg-cero" x1="0" x2="100" y1="50" y2="50"/>
        ${fases.slice(1).map(([, k]) => `<line class="vg-fase" x1="${X(k)}" x2="${X(k)}" y1="0" y2="100"/>`).join('')}
        <path class="vg-linea" d="M${pts.join(' L')}"/></svg>
      ${fases.length > 1 ? fases.map(([t, k], i) => { const ancho = X(fases[i + 1]?.[1] ?? n) - X(k); return ancho > 17 ? `<span class="vg-etq" style="left:${X(k)}%">${t}</span>` : ''; }).join('') : ''}
      ${Object.entries(marcas || {}).filter(([k, m]) => +k < n && !/i$/.test(m)).map(([k, m]) => `<i class="vg-p ev-${m[0] === 'r' ? 'r' : m}" style="left:${X(+k + 1)}%;top:${Y(+k + 1)}%"></i>`).join('')}
      <i class="vg-cruz"></i><i class="vg-sel"></i>
    </div><p class="vg-info" aria-live="off"></p>`;
  const plano = caja.querySelector('.vg-plano'), cruz = caja.querySelector('.vg-cruz'), sel = caja.querySelector('.vg-sel'), info = caja.querySelector('.vg-info');
  let aqui = -1;
  function ir(ply) {
    const k = Math.max(0, Math.min(n, ply)); aqui = k;
    cruz.style.left = sel.style.left = X(k) + '%'; sel.style.top = Y(k) + '%';
    const s = k ? rel?.[k - 1] : null;
    info.innerHTML = k ? `${cp[k - 1] == null ? '' : Math.abs(cp[k - 1]) > 9000 ? `<b>${10000 - Math.abs(cp[k - 1]) ? `Mate en ${10000 - Math.abs(cp[k - 1])}` : 'Jaque mate'} de las ${cp[k - 1] > 0 ? 'blancas' : 'negras'}</b>` : `<span>Ventaja <b>${esc(evCorta(cp[k - 1]))}</b></span>`}${s != null ? `<span>Reloj <b>${reloj(s)}</b></span>` : ''}` : '<span>Toca la gráfica para ir a una jugada</span>';
  }
  let dentro = false;
  const mover = e => {
    const r = plano.getBoundingClientRect(), k = Math.round(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * n);
    if (k !== aqui) alIr(k);
  };
  plano.addEventListener('pointerdown', e => { if (!e.isPrimary) return; dentro = true; try { plano.setPointerCapture(e.pointerId); } catch { /* da igual */ } mover(e); });
  plano.addEventListener('pointermove', e => { if (dentro) mover(e); });
  for (const t of ['pointerup', 'pointercancel']) plano.addEventListener(t, () => { dentro = false; });
  return { ir };
}

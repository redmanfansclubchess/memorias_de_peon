// =====================================================================
//  MdP · apuntes.js
//  Apuntes de clase: la guía de estudio de cada clase (lo que traía su PDF),
//  guardada como bloques en clases.apuntes y dibujada con tableros de MdP.
//
//  clases.apuntes = { cab, titulo, sub, datos: [[etiqueta, valor]], pie, b: [bloques] }
//  Bloques ({ t: tipo, … }); los textos admiten **negrita** y *cursiva*:
//    p { x }                 párrafo              h { x }      apartado (va al índice)
//    h3 { x }                subapartado          ul / ol { items }
//    caja { tit, x?, items?, ol?, tipo }          recuadro: clave · regla · aviso · consejo
//    tabla { cab, filas }    tabla                check { cab, filas }  lista de verificación
//    pasos { items: [[título, línea, línea]], pie }                   figura de pasos
//    fig { tab: [{ fen, dib?, tit, x }], pie }    figura con tableros ([%cal …][%csl …])
//    ej { id, tipo: ejemplo | momento | partida, tit?, filas?: [[etiqueta, texto]], nota? }
//                            un ejercicio o partida de MdP, con lo que decía de él la guía
//    nota { x }              «Nota MdP»: algo de la guía que conviene revisar
// =====================================================================
import { dePgn, diagrama, fenDe, textoSecuencia, escapar as esc } from './tablero.js';

export const hayApuntes = k => !!k?.apuntes?.b?.length;
const inl = s => esc(s || '').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>');
const limpio = s => String(s || '').replace(/\*/g, '');

// Todo el texto, para el buscador
export function textoApuntes(ap) {
  if (!ap?.b) return '';
  const partes = [ap.cab, ap.titulo, ap.sub, ...(ap.datos || []).flat()];
  for (const b of ap.b) partes.push(b.x, b.tit, b.pie, ...(b.items || []).flat(), ...(b.cab || []), ...(b.filas || []).flat(), b.nota, ...(b.tab || []).flatMap(t => [t.tit, t.x]));
  return limpio(partes.filter(Boolean).join(' '));
}

// La clave de un apartado (su texto): con ella se guarda su tick en apuntes.rev
export const claveApartado = b => limpio(b.x).trim().toLowerCase();
// Los apartados, para el índice (en pantallas anchas)
export const apartados = ap => (ap?.b || []).map((b, i) => (b.t === 'h' ? { id: 'apu-' + i, x: limpio(b.x) } : null)).filter(Boolean);

// Un tablero de figura (posición fija, con sus flechas): se toca para jugarla en Lichess
function figura(t, imp) {
  let ej; try { ej = dePgn(`[FEN "${t.fen}"]\n\n${t.dib ? `{ ${t.dib} } ` : ''}*`); } catch { return ''; }
  const tab = diagrama(ej, { orientacion: t.ori || 'white' });
  return `<figure class="apu-fig-t">${imp ? tab : `<a href="https://lichess.org/analysis/${encodeURIComponent(t.fen.replace(/ /g, '_'))}" target="_blank" rel="noopener" title="Jugar la posición en Lichess">${tab}</a>`}
    <figcaption>${t.tit ? `<b>${inl(t.tit)}</b>` : ''}${t.x ? `<p>${inl(t.x)}</p>` : ''}</figcaption></figure>`;
}
const tabla = (cab, filas, cls = '') => `<div class="apu-tabla-c"><table class="apu-tabla ${cls}"><thead><tr>${cab.map(c => `<th>${inl(c)}</th>`).join('')}</tr></thead>
  <tbody>${filas.map(f => `<tr>${f.map((c, i) => `<td${cab[i] ? ` data-c="${esc(limpio(cab[i]))}"` : ''}>${inl(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const nota = x => `<p class="apu-nota"><b>📝 Nota MdP:</b> ${inl(x)}</p>`;
const filasEj = b => `${(b.filas || []).length ? `<dl class="apu-dl">${b.filas.map(([e, x]) => `<dt>${inl(e)}</dt><dd>${inl(x)}</dd>`).join('')}</dl>` : ''}${b.nota ? nota(b.nota) : ''}`;

// La solución escrita, para el papel: las jugadas desde la pregunta
function solucion(info) {
  const { ej, ply } = info;
  const resto = ej.jugadas.slice(ply);
  if (!resto.length) return '';
  const f = fenDe(ej, ply).split(' ');
  return `<p class="apu-sol"><b>${info.ejercicio ? 'Solución' : 'Jugadas'}:</b> ${esc(textoSecuencia(resto, f[1], +f[5] || 1))}</p>`;
}

//  ejercicio(b) → lo que la app sabe del ejercicio o partida del bloque (o null si ya no está):
//  { titulo, ej, ply, orientacion, ejercicio, pregunta, practicar, abrir }  ·  partida: { titulo, sub, html }
//  Devuelve { html, visores: [{ i, info }] }: los tableros que se mueven ([data-apu-visor=i]) los monta la app.
//  tickH(b, i) y tickEj(b, info): el tick de cada apartado y de cada ejercicio (en pantalla, no en papel)
export function htmlApuntes(ap, { imp = false, ejercicio = () => null, tickH = null, tickEj = null } = {}) {
  const visores = [];
  const html = ap.b.map((b, i) => {
    switch (b.t) {
      case 'p': return `<p>${inl(b.x)}</p>`;
      case 'h': return !imp && tickH ? `<div class="apu-h-fila" id="apu-${i}"><h2 class="apu-h">${inl(b.x)}</h2>${tickH(b, i)}</div>` : `<h2 class="apu-h" id="apu-${i}">${inl(b.x)}</h2>`;
      case 'h3': return `<h3 class="apu-h3">${inl(b.x)}</h3>`;
      case 'ul': case 'ol': return `<${b.t} class="apu-lista">${b.items.map(x => `<li>${inl(x)}</li>`).join('')}</${b.t}>`;
      case 'caja': return `<aside class="apu-caja ${esc(b.tipo || 'clave')}"><b class="apu-caja-t">${inl(b.tit)}</b>${b.x ? `<p>${inl(b.x)}</p>` : ''}
        ${b.items ? `<${b.ol ? 'ol' : 'ul'}>${b.items.map(x => `<li>${inl(x)}</li>`).join('')}</${b.ol ? 'ol' : 'ul'}>` : ''}</aside>`;
      case 'tabla': return tabla(b.cab, b.filas);
      case 'check': return `<div class="apu-check">${b.filas.map(f => `<div class="apu-check-f"><i aria-hidden="true"></i><div><b>${inl(f[0])}</b><p>${inl(f[1])}</p>${f[2] ? `<small>${inl(f[2])}</small>` : ''}</div></div>`).join('')}</div>`;
      case 'pasos': return `<figure class="apu-pasos"><div>${b.items.map((p, k) => `<div class="apu-paso p${k}"><b>${inl(p[0])}</b>${p.slice(1).map(x => `<span>${inl(x)}</span>`).join('')}</div>`).join('')}</div>${b.pie ? `<figcaption>${inl(b.pie)}</figcaption>` : ''}</figure>`;
      case 'fig': return `<figure class="apu-fig"><div class="apu-fig-ts">${b.tab.map(t => figura(t, imp)).join('')}</div>${b.pie ? `<figcaption>${inl(b.pie)}</figcaption>` : ''}</figure>`;
      case 'nota': return nota(b.x);
      case 'ej': {
        const info = ejercicio(b);
        if (!info) return b.filas || b.nota ? `<section class="apu-ej sin"><b class="apu-ej-t">${inl(b.tit || 'Ejercicio')}</b>${filasEj(b)}</section>` : '';
        if (b.tipo === 'partida') return imp ? `<p class="apu-partida-imp"><b>Partida modelo:</b> ${esc(info.titulo)}${info.sub ? ` · ${esc(info.sub)}` : ''}</p>` : info.html;
        const tit = b.tit ? inl(b.tit) : esc(info.titulo);
        if (imp) return `<section class="apu-ej imp">${diagrama(info.ej, { orientacion: info.orientacion, ply: info.ply })}
          <div class="apu-ej-txt"><b class="apu-ej-t">${tit}</b>${info.pregunta ? `<p class="apu-preg">${info.pregunta}</p>` : ''}${filasEj(b)}${solucion(info)}</div></section>`;
        visores.push({ i, info });
        return `<section class="apu-ej">
          <div class="apu-ej-cab"><b class="apu-ej-t">${tit}</b>${info.abrir ? `<a class="enlace-acc" href="${info.abrir}">Abrir ›</a>` : ''}</div>
          <div class="apu-ej-cuerpo"><div class="apu-ej-tab"><div class="visor" data-apu-visor="${i}"></div>
            <p class="toca-ver"><span class="tv-abrir">Toca el tablero para ver las jugadas</span><span class="tv-cerrar">Toca el tablero para recogerlas</span></p></div>
            <div class="apu-ej-txt">${info.pregunta ? `<p class="apu-preg">${info.pregunta}</p>` : ''}${filasEj(b)}
              <div class="apu-ej-acc">${tickEj ? tickEj(b, info) : ''}${info.practicar ? `<a class="btn peq primario" href="${info.practicar}">▶ Practicar</a>` : ''}
                <button type="button" class="enlace-acc" data-apu-lichess="${i}">Analizar en Lichess ↗</button></div></div></div>
        </section>`;
      }
      default: return '';
    }
  }).join('\n');
  return { html, visores };
}

// La cabecera: qué guía es, título, subtítulo y los datos que traía
export const cabeceraApuntes = (ap, extra = '') => `
  ${ap.cab ? `<p class="apu-cab">${inl(ap.cab)}</p>` : ''}<h1 class="apu-tit">${inl(ap.titulo)}</h1>
  ${ap.sub ? `<p class="apu-sub">${inl(ap.sub)}</p>` : ''}
  ${(ap.datos || []).length ? `<dl class="apu-datos">${ap.datos.map(([k, x]) => `<div><dt>${inl(k)}</dt><dd>${inl(x)}</dd></div>`).join('')}</dl>` : ''}${extra}`;

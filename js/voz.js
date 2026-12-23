// =====================================================================
//  MdP · voz.js — «ESCUCHAR PARTIDA»
//  La app mueve, lee la jugada y su comentario en voz alta y pasa sola a la siguiente. Usa la voz
//  del dispositivo (gratis, sin internet). El texto escrito no cambia: «Cf3» solo se convierte en
//  «caballo efe tres» al hablar. En los comentarios, la notación es siempre la española (R = rey).
//  by Manuel Esteve
// =====================================================================
const PIEZA = { R: 'rey', D: 'dama', T: 'torre', A: 'alfil', C: 'caballo', K: 'rey', Q: 'dama', B: 'alfil', N: 'caballo',
  '♔': 'rey', '♕': 'dama', '♖': 'torre', '♗': 'alfil', '♘': 'caballo', '♙': '', '♚': 'rey', '♛': 'dama', '♜': 'torre', '♝': 'alfil', '♞': 'caballo', '♟': '' };
const LETRA = { a: 'a', b: 'be', c: 'ce', d: 'de', e: 'e', f: 'efe', g: 'ge', h: 'hache' };
const NUM = ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho'];
const remate = s => (s === '#' ? ', jaque mate' : s === '+' ? ', jaque' : '');
const trozo = t => [...t].map(x => LETRA[x] || NUM[+x]).join(' ');
// De la notación a las palabras
export function aVoz(texto) {
  return String(texto || '')
    .replace(/\[[^\]]*\]/g, ' ')   // citas de libros y marcas: no se leen
    .replace(/(?:\d+\s*(?:\.{1,3}|…)\s*)?\b[O0]-[O0]-[O0]([+#]?)/g, (_, s) => 'enroque largo' + remate(s))
    .replace(/(?:\d+\s*(?:\.{1,3}|…)\s*)?\b[O0]-[O0]([+#]?)/g, (_, s) => 'enroque corto' + remate(s))
    .replace(/(^|[^\p{L}\d])(?:\d+\s*(?:\.{1,3}|…)\s*)?([RDTACKQBN♔-♟]?)([a-h]?[1-8]?)(x?)([a-h][1-8])(?:=([DTACQRBN]))?([+#]?)[!?]{0,2}(?![\p{L}\d])/gu, (_, ini, p, de, x, a, cor, s) =>
      ini + '\u0001' + [PIEZA[p] || '', de ? trozo(de) : '', x ? 'por' : '', trozo(a), cor ? 'y corona ' + (cor === 'R' ? 'torre' : PIEZA[cor]) : ''].filter(Boolean).join(' ') + remate(s) + '\u0002')
    .replace(/\u0002 \u0001/g, ', ').replace(/[\u0001\u0002]/g, '')   // dos jugadas seguidas: una pausa entre ellas
    .replace(/(\d{3,4})\s*[-–]\s*(\d{3,4})/g, '$1 a $2')
    .replace(/[«»“”"*_]/g, '').replace(/\s*[()[\]]\s*/g, ', ').replace(/,\s*([.,;:])/g, '$1').replace(/\s+/g, ' ').trim();
}
// Las jugadas de la partida se guardan en inglés: ahí la R es torre
export const sanAVoz = san => aVoz(String(san).replace(/R/g, 'T').replace(/K/g, 'R'));

// ---------- Hablar
export const hayVoz = () => 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
const nota = v => (/es[-_]ES/i.test(v.lang) ? 4 : 0) + (/premium|mejorada|enhanced|natural/i.test(v.name) ? 3 : 0) + (/^(Mónica|Monica|Marisol|Jorge|Google)/.test(v.name) ? 2 : 0) - (/^(Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley)/.test(v.name) ? 3 : 0);
const voces = () => speechSynthesis.getVoices().filter(v => /^es/i.test(v.lang)).sort((a, b) => nota(b) - nota(a) || a.name.localeCompare(b.name));
const VEL = [['0.85', 'Lenta'], ['1', 'Normal'], ['1.15', 'Rápida']];
const guardada = () => localStorage.getItem('mdp-voz') || '', velocidad = () => localStorage.getItem('mdp-voz-vel') || '1';
let turno = 0, guardia = null, frase = null;   // turno: al parar o cambiar de jugada, lo que quedaba por decir ya no vale
function callar() { turno++; clearTimeout(guardia); speechSynthesis.cancel(); }
function hablar(texto, alAcabar, alFallar) {
  callar();
  const mio = turno, frases = aVoz(texto).match(/[^.!?…;:]+[.!?…;:]*/g)?.map(x => x.trim()).filter(x => /[\p{L}\d]/u.test(x)) || [];
  const vel = +velocidad(), lista = voces(), v = lista.find(x => x.voiceURI === guardada()) || lista[0];
  const decir = k => {
    if (mio !== turno) return;
    if (k >= frases.length) return alAcabar();
    const u = frase = new SpeechSynthesisUtterance(frases[k]);   // Safari pierde el aviso del final si nadie guarda la frase
    u.lang = v?.lang || 'es-ES'; if (v) u.voice = v; u.rate = vel;
    let ya = false;
    const sigue = () => { if (ya || mio !== turno) return; ya = true; clearTimeout(guardia); decir(k + 1); };
    u.onend = sigue;
    u.onerror = () => { if (mio === turno) alFallar(); };
    guardia = setTimeout(sigue, 4000 + frases[k].length * 160 / vel);   // por si el navegador no avisa al terminar
    speechSynthesis.speak(u);
  };
  decir(0);
}

// ---------------------------------------------------------------------
//  El reproductor: una fila pequeña junto a las flechas de la partida.
//  vis: el visor · total: jugadas · texto(n): lo que se lee en la jugada n (0, la presentación)
//  editar: enlace para comentar la partida → { alMover(n), cerrar() }: el visor avisa de cada cambio
// ---------------------------------------------------------------------
export function crearReproductor(caja, { vis, total, texto, final = '', editar, ico, aviso }) {
  if (!hayVoz()) { caja.hidden = true; return { alMover() {}, cerrar() {} }; }
  let sonando = false, ply = vis.ply(), espera = null, pantalla = null;
  caja.innerHTML = `<div class="voz-fila"><button type="button" class="btn" data-voz="play"></button>
      <button type="button" class="btn-ico" data-voz="ajustes" aria-label="Voz y velocidad" aria-expanded="false">${ico('ajustes', 'peq')}</button>
      <button type="button" class="btn-ico voz-q" data-voz="ayuda" aria-label="Ayuda" aria-expanded="false">?</button></div>
    <div class="voz-panel" data-panel="ajustes" hidden><label>Voz <select></select></label>
      <div class="segmento voz-vel">${VEL.map(([k, t]) => `<button type="button" data-vel="${k}">${t}</button>`).join('')}</div></div>
    <p class="voz-panel nota" data-panel="ayuda" hidden>Lee lo que hay escrito en cada jugada. ¿Quieres que la cuente con más gracia? <a href="${editar}">Edita los comentarios</a>: una anécdota, una frase de un comentarista con su nombre… Si bloqueas la pantalla, se para.</p>`;
  const $ = s => caja.querySelector(s), sel = $('select');
  const boton = () => {
    const b = $('[data-voz="play"]'); b.classList.toggle('primario', sonando);
    b.innerHTML = `${ico(sonando ? 'pausa' : 'altavoz', 'peq')} ${sonando ? 'Parar' : ply > 1 && ply < total ? 'Seguir escuchando' : 'Escuchar partida'}`;
  };
  const ponerVoces = () => {
    const l = voces(), actual = guardada();
    sel.replaceChildren(...l.map(v => new Option(`${v.name.replace(/\s*\(.*español.*\)/i, '')} · ${/ES$/i.test(v.lang) ? 'España' : v.lang.replace(/^es[-_]/i, '')}`, v.voiceURI)));
    if (l.some(v => v.voiceURI === actual)) sel.value = actual;
  };
  const pintarVel = () => caja.querySelectorAll('[data-vel]').forEach(b => b.classList.toggle('on', b.dataset.vel === velocidad()));
  // Que la pantalla no se apague mientras escuchas
  async function despierta(si) {
    try { if (si) { pantalla ||= await navigator.wakeLock?.request('screen'); if (!sonando) despierta(false); } else { const p = pantalla; pantalla = null; await p?.release(); } } catch { /* no se puede: da igual */ }
  }
  function parar() { sonando = false; clearTimeout(espera); callar(); boton(); despierta(false); }
  function decir() {
    clearTimeout(espera);
    hablar(texto(ply) + (ply >= total && final ? ' ' + final : ''), () => { espera = setTimeout(() => { if (!sonando) return; ply >= total ? parar() : vis.ir(ply + 1); }, 450); },
      () => { parar(); aviso('La voz ha fallado. Prueba con otra en la rueda de al lado.'); });
  }
  caja.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.vel) { localStorage.setItem('mdp-voz-vel', b.dataset.vel); pintarVel(); if (sonando) decir(); return; }
    if (b.dataset.voz === 'play') {
      if (sonando) return parar();
      sonando = true; despierta(true);
      if (ply <= 1 || ply >= total) { if (ply) vis.ir(0); else decir(); } else decir();
      return boton();
    }
    for (const p of caja.querySelectorAll('[data-panel]')) { const si = p.dataset.panel === b.dataset.voz && p.hidden; p.hidden = !si; $(`[data-voz="${p.dataset.panel}"]`).setAttribute('aria-expanded', si); }
  });
  sel.addEventListener('change', () => { localStorage.setItem('mdp-voz', sel.value); if (sonando) decir(); else hablar('Así sueno yo.', () => {}, () => {}); });
  const oculta = () => { if (document.visibilityState === 'hidden' && sonando) parar(); };
  document.addEventListener('visibilitychange', oculta);
  speechSynthesis.addEventListener?.('voiceschanged', ponerVoces);
  ponerVoces(); pintarVel(); boton();
  return {
    alMover(n) { if (n === ply) return; ply = n; if (sonando) decir(); boton(); },
    cerrar() { parar(); document.removeEventListener('visibilitychange', oculta); speechSynthesis.removeEventListener?.('voiceschanged', ponerVoces); },
  };
}

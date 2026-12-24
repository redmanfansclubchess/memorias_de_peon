// =====================================================================
//  MdP · audio.js — EL SONIDO QUE NO SE QUEDA MUDO (6.35.0)
//  En el iPhone, una llamada, Siri, bloquear la pantalla o cambiar de app pueden dejar el sonido «interrumpido» o parado
//  aunque diga que va. Aquí se reanuda al volver y al tocar; y, si aun así no avanza, se abre otro nuevo en el siguiente toque
//  (el iPhone solo deja hacerlo con un toque).
//  sonoro(alCrear) → dame(): el contexto de audio listo, o null si el navegador no tiene
// =====================================================================
export function sonoro(alCrear = () => {}) {
  let ac = null, mudo = false, mirando = 0;
  const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  function dame() {
    if (!AC) return null;
    if (!ac || mudo || ac.state === 'closed') {
      const viejo = ac; ac = new AC(); mudo = false; alCrear(ac);
      if (viejo && viejo.state !== 'closed') viejo.close().catch(() => {});
    }
    if (ac.state !== 'running') ac.resume().catch(() => {});
    return ac;
  }
  function mirar() {   // ¿avanza de verdad?
    clearTimeout(mirando); if (!ac) return; const este = ac, t = ac.currentTime;
    mirando = setTimeout(() => { if (este === ac && document.visibilityState === 'visible' && (ac.state !== 'running' || ac.currentTime === t)) mudo = true; }, 450);
  }
  if (AC) {
    window.addEventListener('pointerdown', () => { if (ac) { dame(); mirar(); } }, { capture: true, passive: true });
    window.addEventListener('pointerup', () => { if (ac && ac.state !== 'running') dame(); }, { capture: true, passive: true });
    document.addEventListener('visibilitychange', () => { if (ac && document.visibilityState === 'visible') { if (ac.state !== 'running') ac.resume().catch(() => {}); mirar(); } });
  }
  return dame;
}

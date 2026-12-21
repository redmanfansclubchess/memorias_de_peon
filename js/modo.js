// =====================================================================
//  MdP · modo.js — ¿la app de Manuel o la versión de regalo?
//  La versión de regalo es la misma app sin cuenta ni nube: todo se guarda en el
//  dispositivo y se protege con copias. Solo cambia esta línea (la pone el script
//  que prepara el zip de regalo): en la app de Manuel, false.
// =====================================================================
export const REGALO = false;
// En la versión de regalo no hay cuenta: un usuario fijo, solo de este dispositivo
export const ID_LOCAL = '00000000-0000-4000-8000-0000000000aa';

// Las dos apps pueden vivir en la misma web (github.io): para que no se mezclen,
// lo que la de regalo guarda en el navegador lleva delante «regalo:».
if (REGALO) {
  const P = 'regalo:', S = Storage.prototype, g = S.getItem, s = S.setItem, r = S.removeItem;
  S.getItem = function (k) { return g.call(this, P + k); };
  S.setItem = function (k, v) { return s.call(this, P + k, v); };
  S.removeItem = function (k) { return r.call(this, P + k); };
}

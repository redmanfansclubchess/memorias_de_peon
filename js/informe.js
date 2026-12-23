// =====================================================================
//  MdP · informe.js — hojas A4 (6.31.0): lo que se lee en la app y el PDF son el mismo dibujo
//  La hoja se compone una sola vez, en puntos (595 × 842), con las letras que lleva dentro cualquier
//  lector de PDF (Helvetica y Times): por eso sale igual en el iPhone, en el iPad, en el Mac y en papel.
//   const h = new Hojas(titulo); h.h1(…); h.p(…); h.tabla(…) …   →   h.svg()  y  h.pdf()
//  En los textos: **negrita** y [[texto|clave]] para un enlace (h.enlaces[clave] = { app, web }).
//  Sin librerías ni internet.
// =====================================================================
const EXTRA = '€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ';
const CP1252 = [0x80, 0x82, 0x83, 0x84, 0x85, 0x86, 0x87, 0x88, 0x89, 0x8a, 0x8b, 0x8c, 0x8e, 0x91, 0x92, 0x93, 0x94, 0x95, 0x96, 0x97, 0x98, 0x99, 0x9a, 0x9b, 0x9c, 0x9e, 0x9f];
// Anchos de cada letra (milésimas): Helvetica, Helvetica negrita, Times y Times negrita
const ANCHOS = [
  '278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,333,400,549,333,333,333,576,537,278,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,549,611,556,556,556,556,500,556,500,744,222,556,333,1000,556,556,333,1000,667,333,1000,611,222,222,333,333,350,556,1000,333,1000,500,333,944,500,667',
  '278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,278,333,556,556,556,556,280,556,333,737,370,556,584,333,737,333,400,549,333,333,333,576,556,278,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,549,611,611,611,611,611,556,611,556,744,278,556,500,1000,556,556,333,1000,667,333,1000,611,278,278,500,500,350,556,1000,333,1000,556,333,944,500,667',
  '250,333,408,500,500,833,778,180,333,333,500,564,250,333,250,278,500,500,500,500,500,500,500,500,500,500,278,278,564,564,564,444,921,722,667,667,722,611,556,722,722,333,389,722,611,889,722,722,556,722,667,556,611,722,722,944,722,722,611,333,278,333,469,500,333,444,500,444,500,444,333,500,500,278,278,500,278,778,500,500,500,500,333,389,278,500,500,722,500,500,444,480,200,480,541,250,333,500,500,500,500,200,500,333,760,276,500,564,333,760,333,400,549,300,300,333,576,453,250,333,300,310,500,750,750,750,444,722,722,722,722,722,722,889,667,611,611,611,611,333,333,333,333,722,722,722,722,722,722,722,564,722,722,722,722,722,722,556,500,444,444,444,444,444,444,667,444,444,444,444,444,278,278,278,278,500,500,500,500,500,500,500,549,500,500,500,500,500,500,500,500,744,333,500,444,1000,500,500,333,1000,556,333,889,611,333,333,444,444,350,500,1000,333,980,389,333,722,444,722',
  '250,333,555,500,500,1000,833,278,333,333,500,570,250,333,250,278,500,500,500,500,500,500,500,500,500,500,333,333,570,570,570,500,930,722,667,722,722,667,611,778,778,389,500,778,667,944,722,778,611,778,722,556,667,722,722,1000,722,722,667,333,278,333,581,500,333,500,556,444,556,444,333,500,556,278,333,556,278,833,556,500,556,556,444,389,333,556,500,722,500,500,444,394,220,394,520,250,333,500,500,500,500,220,500,333,747,300,500,570,333,747,333,400,549,300,300,333,576,540,250,333,300,330,500,750,750,750,500,722,722,722,722,722,722,1000,722,667,667,667,667,389,389,389,389,722,722,778,778,778,778,778,570,778,722,722,722,722,722,611,556,500,500,500,500,500,500,722,444,444,444,444,444,278,278,278,278,500,556,500,500,500,500,500,549,500,556,556,556,556,500,556,500,744,333,500,500,1000,500,500,333,1000,556,333,1000,667,333,333,500,500,350,500,1000,333,1000,389,333,722,444,722',
].map(s => s.split(',').map(Number));
const FUENTES = [['Helvetica', 'Helvetica, Arial, sans-serif', 400], ['Helvetica-Bold', 'Helvetica, Arial, sans-serif', 700], ['Times-Roman', '"Times New Roman", Times, serif', 400], ['Times-Bold', '"Times New Roman", Times, serif', 700]];
const pos = c => { const u = c.codePointAt(0); if (u >= 32 && u <= 126) return u - 32; if (u >= 160 && u <= 255) return 95 + u - 160; const k = EXTRA.indexOf(c); return k < 0 ? -1 : 191 + k; };
// Lo que la letra del PDF no tiene se cambia por algo que sí
const limpio = s => [...String(s ?? '').normalize('NFC').replace(/−/g, '–').replace(/→/g, '»').replace(/≥/g, '>').replace(/≤/g, '<').replace(/\u202f/g, '\u00a0')].map(c => (pos(c) < 0 ? '?' : c)).join('');
export const ancho = (s, f, z) => { let w = 0; for (const c of s) w += ANCHOS[f][pos(c)] || 0; return w * z / 1000; };
const byte = c => { const u = c.codePointAt(0), k = EXTRA.indexOf(c); return k >= 0 ? CP1252[k] : u; };
const n2 = x => String(Math.round(x * 100) / 100);
const rgb = h => [1, 3, 5].map(i => n2(parseInt(h.slice(i, i + 2), 16) / 255)).join(' ');
const xml = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const W = 595, H = 842;
const MX = 46, ARRIBA = 44, ABAJO = 50, AN = W - 2 * MX;
export const TINTA = '#2b231b', GRIS = '#6f6254', ACENTO = '#7a5128', RAYA = '#d9ccb6', BARRA = '#c9ae88', FUERTE = '#9c5a33', PAPEL = '#fffdf8', VERDE = '#3f6b2a', VERDE_P = '#eef3e6';

export class Hojas {
  constructor(titulo, pie = '') { this.titulo = titulo; this.pie = pie; this.enlaces = {}; this.hojas = []; this.nueva(); }
  nueva() { this.ops = []; this.hojas.push(this.ops); this.y = ARRIBA; }
  cabe(h) { if (this.y + h > H - ABAJO) this.nueva(); }
  hueco(h) { if (this.y > ARRIBA) this.y += h; }
  // --- piezas sueltas
  letra(s, x, y, { z = 10, f = 0, c = TINTA, a = 'i', href = null } = {}) {
    s = limpio(s); const w = ancho(s, f, z); if (a === 'd') x -= w; else if (a === 'c') x -= w / 2;
    if (s.trim()) this.ops.push({ q: 't', s, x, y, z, f, c, w, href }); return w;
  }
  caja(x, y, w, h, c, { r = 0, borde = null } = {}) { this.ops.push({ q: 'r', x, y, w, h, c, r, borde }); }
  raya(x, y, w, c = RAYA, g = 0.6) { this.ops.push({ q: 'l', x, y, w, c, g }); }
  // --- texto con **negrita** y enlaces, partido en renglones
  renglones(t, w, z, f = 0) {
    const trozos = String(t).split(/(\*\*.+?\*\*|\[\[.+?\|.+?\]\])/).filter(Boolean).map(x => {
      const n = /^\*\*(.+)\*\*$/.exec(x), l = /^\[\[(.+)\|(.+)\]\]$/.exec(x);
      return n ? { s: n[1], f: f | 1 } : l ? { s: l[1], f, href: l[2] } : { s: x, f };
    });
    const r = [[]]; let x = 0, esp = 0;
    for (const tr of trozos) for (const pal of limpio(tr.s).split(/( +)/)) {
      if (!pal) continue;
      if (/^ +$/.test(pal)) { esp = ancho(' ', tr.f, z); continue; }
      const a = ancho(pal, tr.f, z);
      if (x && x + esp + a > w) { r.push([]); x = 0; esp = 0; }
      const ult = r.at(-1).at(-1);
      if (ult && ult.f === tr.f && ult.href === tr.href) { ult.s += (esp ? ' ' : '') + pal; ult.w = ancho(ult.s, tr.f, z); x = ult.x + ult.w; }
      else { r.at(-1).push({ s: pal, f: tr.f, href: tr.href, x: x + esp, w: a }); x += esp + a; }
      esp = 0;
    }
    return r;
  }
  ponerRenglones(rs, x, z, l, { c = TINTA, a = 'i', w = AN } = {}) {
    for (const r of rs) {
      const total = r.length ? r.at(-1).x + r.at(-1).w : 0, x0 = a === 'c' ? x + (w - total) / 2 : a === 'd' ? x + w - total : x;
      for (const s of r) this.letra(s.s, x0 + s.x, this.y + z * 0.95, { z, f: s.f, c: s.href ? ACENTO : c, href: s.href });
      this.y += l;
    }
  }
  // --- bloques
  h1(t) { const z = 27, rs = this.renglones(t, AN, z, 3); this.ponerRenglones(rs, MX, z, 31); this.y += 2; }
  h2(t, n = '') { this.hueco(14); this.cabe(80); let x = MX; if (n) x += this.letra(n, MX, this.y + 15, { z: 10, f: 1, c: '#8a6a43' }) + 7; this.letra(t, x, this.y + 15, { z: 17, f: 3 }); this.y += 23; }
  h3(t) { this.hueco(6); this.cabe(50); this.letra(t, MX, this.y + 10, { z: 11, f: 1 }); this.y += 16; }
  p(t, { z = 10, c = TINTA, x = MX, w = AN, sep = 6 } = {}) {
    const l = z * 1.45; for (const r of this.renglones(t, w, z)) { this.cabe(l); this.ponerRenglones([r], x, z, l, { c }); } this.y += sep;
  }
  nota(t) { this.p(t, { z: 8.8, c: GRIS }); }
  cifras(l) {   // [[cifra, texto]…]
    const g = 9, w = (AN - g * (l.length - 1)) / l.length, tx = l.map(([, t]) => this.renglones(t, w - 18, 8.6)), h = 37 + Math.max(...tx.map(t => t.length)) * 11.4;
    this.cabe(h + 12); const y0 = this.y;
    l.forEach(([v], i) => { const x = MX + i * (w + g); this.caja(x, y0, w, h, '#ffffff', { r: 7, borde: '#e0d5c1' }); this.letra(v, x + 9, y0 + 25, { z: 21, f: 3 }); this.y = y0 + 32; this.ponerRenglones(tx[i], x + 9, 8.6, 11.4, { c: GRIS }); });
    this.y = y0 + h + 12;
  }
  punto(t, texto) {   // un hallazgo: título y su explicación, con una raya al lado
    const z = 10, rs = this.renglones(texto, AN - 13, z), tt = this.renglones(t, AN - 13, 12.8, 3), h = tt.length * 16.5 + rs.length * 14.5;
    this.cabe(h + 10); this.caja(MX, this.y, 2.6, h, '#85603a'); this.ponerRenglones(tt, MX + 13, 12.8, 16.5); this.ponerRenglones(rs, MX + 13, z, 14.5); this.y += 10;
  }
  verde(t) {   // «En MdP: …»
    const rs = this.renglones(t, AN - 24, 9.8), h = rs.length * 14.2 + 13; this.cabe(h + 8);
    this.caja(MX, this.y, AN, h, VERDE_P, { r: 7 }); const y0 = this.y; this.y += 6.5; this.ponerRenglones(rs, MX + 12, 9.8, 14.2); this.y = y0 + h + 9;
  }
  lista(l) { l.forEach((t, i) => { const rs = this.renglones(t, AN - 18, 10); this.cabe(rs.length * 14.5 + 4); this.letra(`${i + 1}.`, MX + 11, this.y + 9.5, { z: 10, f: 1, c: '#8a6a43', a: 'd' }); this.ponerRenglones(rs, MX + 18, 10, 14.5); this.y += 4; }); this.y += 3; }
  barras(l, { max = null, uni = '' } = {}) {   // [{ t, v, txt, nota, fuerte }]
    const m = max || Math.max(...l.map(x => x.v), 0.0001), x0 = MX + 88, w = AN - 88 - 150;
    this.cabe(l.length * 17 + 6);
    for (const b of l) { this.letra(b.t, MX, this.y + 9.5, { z: 9.8, f: b.fuerte ? 1 : 0 }); this.caja(x0, this.y + 0.5, Math.max(1.5, w * b.v / m), 11, b.fuerte ? FUERTE : BARRA, { r: 2 });
      this.letra((b.txt ?? b.v) + uni, x0 + w + 48, this.y + 9.5, { z: 9.8, f: 1, a: 'd' }); if (b.nota) this.letra(b.nota, MX + AN, this.y + 9.5, { z: 8.8, c: GRIS, a: 'd' }); this.y += 17; }
    this.y += 6;
  }
  tabla(cols, filas) {   // cols: [{ t, w, a: 'd' }] (w: partes del ancho); filas: [[…]] con { fuerte: true } opcional al final
    const suma = cols.reduce((s, c) => s + c.w, 0), an = cols.map(c => c.w / suma * AN), xs = an.map((_, i) => MX + an.slice(0, i).reduce((a, b) => a + b, 0));
    const poner = (t, i, y, z, c, f) => { const al = cols[i].a === 'd'; let rs = this.renglones(t, 9999, z, f)[0];
      const hueco = an[i] - 8; while (rs.length && rs.at(-1).x + rs.at(-1).w > hueco && rs.at(-1).s.length > 2) { const u = rs.at(-1); u.s = u.s.replace(/.…?$/u, '').trimEnd() + '…'; u.w = ancho(u.s, u.f, z); }
      const total = rs.length ? rs.at(-1).x + rs.at(-1).w : 0, x0 = al ? xs[i] + an[i] - 3 - total : xs[i] + 3;
      for (const s of rs) this.letra(s.s, x0 + s.x, y, { z, f: s.f, c: s.href ? ACENTO : c, href: s.href }); };
    const cab = () => { cols.forEach((c, i) => poner(c.t, i, this.y + 9, 8.8, GRIS, 1)); this.y += 13.5; this.raya(MX, this.y, AN, '#c4b394', 0.9); };
    this.cabe(13.5 + 16 * Math.min(3, filas.length)); cab();
    for (const f of filas) {
      const fuerte = f.at(-1)?.fuerte;
      if (this.y + (fuerte ? 48 : 16) > H - ABAJO) { this.nueva(); cab(); }   // un grupo no empieza en el último renglón
      const cel = fuerte ? f.slice(0, -1) : f;
      if (fuerte) this.caja(MX, this.y + 0.5, AN, 15.2, '#f6efe2');
      cel.forEach((v, i) => poner(String(v ?? ''), i, this.y + 11.3, 9.4, TINTA, fuerte ? 1 : 0)); this.y += 16; this.raya(MX, this.y, AN, '#ece3d3', 0.5);
    }
    this.y += 9;
  }
  // --- el pie, cuando ya se sabe cuántas hojas son
  acabar() {
    if (this.hecho) return; this.hecho = true;
    this.hojas.forEach((ops, i) => { this.ops = ops; this.letra(this.pie || this.titulo, MX, H - 22, { z: 8.4, c: '#8d7f6e' }); this.letra(`${i + 1} de ${this.hojas.length}`, W - MX, H - 22, { z: 8.4, c: '#8d7f6e', a: 'd' }); });
  }
  svg() {   // una por hoja, para leerlas en la app
    this.acabar();
    return this.hojas.map((ops, i) => `<svg class="a4" viewBox="0 0 ${W} ${H}" role="img" aria-label="${xml(this.titulo)}, hoja ${i + 1}"><rect width="${W}" height="${H}" fill="${PAPEL}"/>${ops.map(o => {
      if (o.q === 'r') return `<rect x="${n2(o.x)}" y="${n2(o.y)}" width="${n2(o.w)}" height="${n2(o.h)}" rx="${Math.min(o.r, o.w / 2)}" fill="${o.c}"${o.borde ? ` stroke="${o.borde}" stroke-width=".8"` : ''}/>`;
      if (o.q === 'l') return `<line x1="${n2(o.x)}" x2="${n2(o.x + o.w)}" y1="${n2(o.y)}" y2="${n2(o.y)}" stroke="${o.c}" stroke-width="${o.g}"/>`;
      const [, fam, peso] = FUENTES[o.f], t = `<text x="${n2(o.x)}" y="${n2(o.y)}" font-family='${fam}' font-weight="${peso}" font-size="${o.z}" fill="${o.c}" textLength="${n2(o.w)}" lengthAdjust="spacingAndGlyphs">${xml(o.s)}</text>`;
      const e = o.href && this.enlaces[o.href]; return e?.app ? `<a href="${xml(e.app)}">${t}</a>` : t;
    }).join('')}</svg>`);
  }
  pdf() {
    this.acabar();
    const obj = [], cad = s => '(' + [...s].map(c => { const b = byte(c); return b > 126 || b < 32 || c === '(' || c === ')' || c === '\\' ? '\\' + b.toString(8).padStart(3, '0') : c; }).join('') + ')';
    const Y = y => n2(H - y), N = this.hojas.length, base = 7;   // 1 catálogo · 2 páginas · 3–6 fuentes · 7 datos
    obj[1] = '<< /Type /Catalog /Pages 2 0 R /Lang (es) >>';
    obj[2] = `<< /Type /Pages /Count ${N} /Kids [${this.hojas.map((_, i) => `${base + 1 + i * 2} 0 R`).join(' ')}] >>`;
    FUENTES.forEach(([n], i) => { obj[3 + i] = `<< /Type /Font /Subtype /Type1 /BaseFont /${n} /Encoding /WinAnsiEncoding >>`; });
    obj[7] = `<< /Title ${cad(limpio(this.titulo))} /Creator (Memorias de Pe\\363n) >>`;
    const caja = o => { const r = Math.min(o.r, o.w / 2, o.h / 2), x = o.x, y = H - o.y - o.h, w = o.w, h = o.h, k = r * 0.4477;
      return r < 0.3 ? `${n2(x)} ${n2(y)} ${n2(w)} ${n2(h)} re` : [`${n2(x + r)} ${n2(y)} m ${n2(x + w - r)} ${n2(y)} l`, `${n2(x + w - k)} ${n2(y)} ${n2(x + w)} ${n2(y + k)} ${n2(x + w)} ${n2(y + r)} c ${n2(x + w)} ${n2(y + h - r)} l`,
        `${n2(x + w)} ${n2(y + h - k)} ${n2(x + w - k)} ${n2(y + h)} ${n2(x + w - r)} ${n2(y + h)} c ${n2(x + r)} ${n2(y + h)} l`, `${n2(x + k)} ${n2(y + h)} ${n2(x)} ${n2(y + h - k)} ${n2(x)} ${n2(y + h - r)} c ${n2(x)} ${n2(y + r)} l`, `${n2(x)} ${n2(y + k)} ${n2(x + k)} ${n2(y)} ${n2(x + r)} ${n2(y)} c h`].join(' '); };
    this.hojas.forEach((ops, i) => {
      const c = [`${rgb(PAPEL)} rg 0 0 ${W} ${H} re f`], notas = [];
      for (const o of ops) {
        if (o.q === 'r') c.push(`${rgb(o.c)} rg ${o.borde ? `${rgb(o.borde)} RG .8 w ` : ''}${caja(o)} ${o.borde ? 'B' : 'f'}`);
        else if (o.q === 'l') c.push(`${rgb(o.c)} RG ${o.g} w ${n2(o.x)} ${Y(o.y)} m ${n2(o.x + o.w)} ${Y(o.y)} l S`);
        else { c.push(`BT ${rgb(o.c)} rg /F${o.f} ${o.z} Tf ${n2(o.x)} ${Y(o.y)} Td ${cad(o.s)} Tj ET`);
          const e = o.href && this.enlaces[o.href]; if (e?.web) notas.push(`<< /Type /Annot /Subtype /Link /Border [0 0 0] /Rect [${n2(o.x)} ${Y(o.y + 2.5)} ${n2(o.x + o.w)} ${Y(o.y - o.z)}] /A << /S /URI /URI ${cad(limpio(e.web))} >> >>`); }
      }
      const s = c.join('\n');
      obj[base + 1 + i * 2] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << ${FUENTES.map((_, k) => `/F${k} ${3 + k} 0 R`).join(' ')} >> >> /Contents ${base + 2 + i * 2} 0 R${notas.length ? ` /Annots [${notas.join(' ')}]` : ''} >>`;
      obj[base + 2 + i * 2] = `<< /Length ${s.length} >>\nstream\n${s}\nendstream`;
    });
    let t = '%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n'; const donde = [];
    for (let k = 1; k < obj.length; k++) { donde[k] = t.length; t += `${k} 0 obj\n${obj[k]}\nendobj\n`; }
    const x = t.length;
    t += `xref\n0 ${obj.length}\n0000000000 65535 f \n${donde.slice(1).map(d => String(d).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${obj.length} /Root 1 0 R /Info 7 0 R >>\nstartxref\n${x}\n%%EOF`;
    return new Blob([Uint8Array.from(t, ch => ch.charCodeAt(0))], { type: 'application/pdf' });   // todo es ASCII, salvo la segunda línea: un byte por letra
  }
}

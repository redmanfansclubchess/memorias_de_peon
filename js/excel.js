// =====================================================================
//  MdP · excel.js — un libro de Excel (.xlsx) hecho en el propio dispositivo (6.31.0)
//  Un .xlsx es un zip con unos textos dentro: aquí se escribe a mano, sin librerías ni internet.
//  libroExcel([{ nombre, cols: [{ t, w, f }], filas: [[…]], cabecera }]) → Blob
//   f: formato de la columna: 'fecha' (AAAA-MM-DD) | 'n1' (un decimal) | 'n0' | '%' (0–100) | nada (texto o número tal cual)
//   Una celda puede ser { v, url } (enlace) o { v, b: true } (negrita)
// =====================================================================
const T = new TextEncoder();
const esc = s => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const TABLA = (() => { const t = new Uint32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[i] = c >>> 0; } return t; })();
const crc = b => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = TABLA[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };

function zip(archivos) {   // sin comprimir: pesa poco y lo abre cualquiera
  const partes = [], indice = []; let pos = 0;
  const num = (v, n) => Array.from({ length: n }, (_, i) => (v >>> (8 * i)) & 255);
  for (const [nombre, texto] of archivos) {
    const n = T.encode(nombre), d = T.encode(texto), c = crc(d);
    const comun = [...num(20, 2), ...num(0x0800, 2), ...num(0, 2), ...num(0, 2), ...num(0x5c21, 2), ...num(c, 4), ...num(d.length, 4), ...num(d.length, 4), ...num(n.length, 2), ...num(0, 2)];
    const cab = new Uint8Array([0x50, 0x4b, 3, 4, ...comun, ...n]);
    indice.push(new Uint8Array([0x50, 0x4b, 1, 2, ...num(20, 2), ...comun, ...num(0, 2), ...num(0, 2), ...num(0, 2), ...num(0, 4), ...num(pos, 4), ...n]));
    partes.push(cab, d); pos += cab.length + d.length;
  }
  const tam = indice.reduce((s, x) => s + x.length, 0);
  return [...partes, ...indice, new Uint8Array([0x50, 0x4b, 5, 6, 0, 0, 0, 0, ...num(archivos.length, 2), ...num(archivos.length, 2), ...num(tam, 4), ...num(pos, 4), 0, 0])];
}
const letra = i => (i >= 26 ? letra(Math.floor(i / 26) - 1) : '') + String.fromCharCode(65 + i % 26);
const diaExcel = f => Math.round((Date.UTC(+f.slice(0, 4), +f.slice(5, 7) - 1, +f.slice(8, 10)) - Date.UTC(1899, 11, 30)) / 864e5);
const ESTILO = { fecha: 2, n1: 3, n0: 4, '%': 5 };

function hoja(h, i) {
  const enlaces = [], filas = [];
  const celda = (v, r, c) => {
    const ref = letra(c) + r; let e = ESTILO[h.cols[c]?.f] || 0;
    if (v && typeof v === 'object') { if (v.url) { enlaces.push([ref, v.url]); e = 6; } else if (v.b) e = 7; v = v.v; }
    if (v == null || v === '') return '';
    if (h.cols[c]?.f === 'fecha' && /^\d{4}-\d\d-\d\d/.test(v)) return `<c r="${ref}" s="2"><v>${diaExcel(v)}</v></c>`;
    if (typeof v === 'number' && Number.isFinite(v)) return `<c r="${ref}" s="${e}"><v>${Math.round((h.cols[c]?.f === '%' ? v / 100 : v) * 1e6) / 1e6}</v></c>`;
    return `<c r="${ref}"${e === 6 || e === 7 ? ` s="${e}"` : ''} t="inlineStr"><is><t xml:space="preserve">${esc(v)}</t></is></c>`;
  };
  filas.push(`<row r="1" ht="20" customHeight="1">${h.cols.map((c, k) => `<c r="${letra(k)}1" s="1" t="inlineStr"><is><t>${esc(c.t)}</t></is></c>`).join('')}</row>`);
  h.filas.forEach((f, n) => filas.push(`<row r="${n + 2}">${f.map((v, c) => celda(v, n + 2, c)).join('')}</row>`));
  const fin = `${letra(h.cols.length - 1)}${h.filas.length + 1}`;
  const xml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><dimension ref="A1:${fin}"/><sheetViews><sheetView${i ? '' : ' tabSelected="1"'} workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="16"/><cols>${h.cols.map((c, k) => `<col min="${k + 1}" max="${k + 1}" width="${c.w || 12}" customWidth="1"/>`).join('')}</cols><sheetData>${filas.join('')}</sheetData>${h.filtro && h.filas.length ? `<autoFilter ref="A1:${fin}"/>` : ''}${enlaces.length ? `<hyperlinks>${enlaces.map(([r], k) => `<hyperlink ref="${r}" r:id="rId${k + 1}"/>`).join('')}</hyperlinks>` : ''}</worksheet>`;
  const rels = enlaces.length ? `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${enlaces.map(([, u], k) => `<Relationship Id="rId${k + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="${esc(u)}" TargetMode="External"/>`).join('')}</Relationships>` : null;
  return { xml, rels };
}

export function libroExcel(hojas) {
  const cab = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', P = 'http://schemas.openxmlformats.org/package/2006';
  const hechas = hojas.map(hoja), nombre = h => esc(h.nombre.replace(/[\\/?*[\]:]/g, ' ').slice(0, 31));
  const filtros = hojas.map((h, i) => (h.filtro && h.filas.length ? `<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">'${nombre(h)}'!$A$1:$${letra(h.cols.length - 1)}$${h.filas.length + 1}</definedName>` : '')).join('');
  const xf = (n, f, extra = '') => `<xf numFmtId="${n}" fontId="${f}" fillId="0" borderId="0" xfId="0"${n ? ' applyNumberFormat="1"' : ''}${f ? ' applyFont="1"' : ''}${extra}/>`;
  const archivos = [
    ['[Content_Types].xml', `${cab}<Types xmlns="${P}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${hojas.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', `${cab}<Relationships xmlns="${P}/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${cab}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${R}"><sheets>${hojas.map((h, i) => `<sheet name="${nombre(h)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets>${filtros ? `<definedNames>${filtros}</definedNames>` : ''}</workbook>`],
    ['xl/_rels/workbook.xml.rels', `${cab}<Relationships xmlns="${P}/relationships">${hojas.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${R}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${hojas.length + 1}" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', `${cab}<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="3"><numFmt numFmtId="164" formatCode="dd/mm/yyyy"/><numFmt numFmtId="165" formatCode="0.0"/><numFmt numFmtId="166" formatCode="0%"/></numFmts><fonts count="4"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><u/><sz val="11"/><color rgb="FF7A5128"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF85603A"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="8">${xf(0, 0)}<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center"/></xf>${xf(164, 0)}${xf(165, 0)}${xf(1, 0)}${xf(166, 0)}${xf(0, 2)}${xf(0, 3)}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
    ...hechas.flatMap((h, i) => [[`xl/worksheets/sheet${i + 1}.xml`, h.xml], ...(h.rels ? [[`xl/worksheets/_rels/sheet${i + 1}.xml.rels`, h.rels]] : [])]),
  ];
  return new Blob(zip(archivos), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

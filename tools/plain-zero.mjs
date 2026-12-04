/**
 * Plain (unslashed) zero for Atkinson Hyperlegible Next.
 *
 * The face draws its zero with a diagonal slash, and it has no unslashed
 * alternate (its only zeros are `zero` and the tabular `zero.tf`, both slashed).
 * The client wants plain zeros in prices and dates, so tools/build-fonts.mjs
 * runs this on each STATIC instance (wght 400 and 600) before compressing:
 *
 *   the zero keeps its outer contour; its inner contours (the counter, split in
 *   two by the slash) are replaced by the inner contour of the letter "O",
 *   scaled and moved to fill exactly the zero's own counter box.
 *
 * Static instances only: a variable font would also need its gvar deltas
 * rewritten, so this refuses a font that still has gvar.
 *
 * Plain TrueType (cmap/glyf/loca) surgery, no dependencies. Exports one function:
 *   plainZero(ttf: Buffer) => Buffer
 */

const ON_CURVE = 0x01;
const X_SHORT = 0x02;
const Y_SHORT = 0x04;
const REPEAT = 0x08;
const X_SAME_OR_POS = 0x10;
const Y_SAME_OR_POS = 0x20;

function readTables(buf) {
  const numTables = buf.readUInt16BE(4);
  const tables = new Map();
  for (let i = 0; i < numTables; i++) {
    const rec = 12 + i * 16;
    const tag = buf.toString('latin1', rec, rec + 4);
    const offset = buf.readUInt32BE(rec + 8);
    const length = buf.readUInt32BE(rec + 12);
    tables.set(tag, Buffer.from(buf.subarray(offset, offset + length)));
  }
  return { sfntVersion: buf.readUInt32BE(0), tables };
}

function checksum(b) {
  const padded = b.length % 4 ? Buffer.concat([b, Buffer.alloc(4 - (b.length % 4))]) : b;
  let sum = 0;
  for (let i = 0; i < padded.length; i += 4) sum = (sum + padded.readUInt32BE(i)) >>> 0;
  return sum;
}

function writeFont(sfntVersion, tables) {
  const tags = [...tables.keys()].sort();
  const n = tags.length;
  const pow = 2 ** Math.floor(Math.log2(n));
  const header = Buffer.alloc(12 + n * 16);
  header.writeUInt32BE(sfntVersion, 0);
  header.writeUInt16BE(n, 4);
  header.writeUInt16BE(pow * 16, 6);
  header.writeUInt16BE(Math.log2(pow), 8);
  header.writeUInt16BE(n * 16 - pow * 16, 10);
  // head.checkSumAdjustment is computed over the whole file with itself zeroed.
  tables.get('head').writeUInt32BE(0, 8);
  const chunks = [header];
  let offset = header.length;
  tags.forEach((tag, i) => {
    const data = tables.get(tag);
    const rec = 12 + i * 16;
    header.write(tag, rec, 'latin1');
    header.writeUInt32BE(checksum(data), rec + 4);
    header.writeUInt32BE(offset, rec + 8);
    header.writeUInt32BE(data.length, rec + 12);
    const pad = (4 - (data.length % 4)) % 4;
    chunks.push(data, Buffer.alloc(pad));
    offset += data.length + pad;
  });
  const font = Buffer.concat(chunks);
  const headOffset = header.readUInt32BE(12 + tags.indexOf('head') * 16 + 8);
  font.writeUInt32BE((0xb1b0afba - checksum(font)) >>> 0, headOffset + 8);
  return font;
}

/** Simple-glyph decoder: contours as arrays of { x, y, on }. */
function decodeGlyph(data) {
  const nContours = data.readInt16BE(0);
  if (nContours < 0) throw new Error('plain-zero: composite glyph, expected a simple one');
  const endPts = [];
  for (let i = 0; i < nContours; i++) endPts.push(data.readUInt16BE(10 + i * 2));
  const nPoints = endPts[endPts.length - 1] + 1;
  let p = 10 + nContours * 2;
  p += 2 + data.readUInt16BE(p); // skip instructions
  const flags = [];
  while (flags.length < nPoints) {
    const f = data[p++];
    flags.push(f);
    if (f & REPEAT) for (let r = data[p++]; r > 0; r--) flags.push(f);
  }
  const coords = (short, same) => {
    const out = [];
    let v = 0;
    for (const f of flags) {
      if (f & short) {
        const d = data[p++];
        v += f & same ? d : -d;
      } else if (!(f & same)) {
        v += data.readInt16BE(p);
        p += 2;
      }
      out.push(v);
    }
    return out;
  };
  const xs = coords(X_SHORT, X_SAME_OR_POS);
  const ys = coords(Y_SHORT, Y_SAME_OR_POS);
  const contours = [];
  let start = 0;
  for (const end of endPts) {
    const c = [];
    for (let i = start; i <= end; i++) c.push({ x: xs[i], y: ys[i], on: !!(flags[i] & ON_CURVE) });
    contours.push(c);
    start = end + 1;
  }
  return contours;
}

/** Simple-glyph encoder: no instructions, explicit 16-bit deltas (always valid). */
function encodeGlyph(contours) {
  const pts = contours.flat();
  const xMin = Math.min(...pts.map((q) => q.x));
  const yMin = Math.min(...pts.map((q) => q.y));
  const xMax = Math.max(...pts.map((q) => q.x));
  const yMax = Math.max(...pts.map((q) => q.y));
  const head = Buffer.alloc(10 + contours.length * 2 + 2);
  head.writeInt16BE(contours.length, 0);
  head.writeInt16BE(xMin, 2);
  head.writeInt16BE(yMin, 4);
  head.writeInt16BE(xMax, 6);
  head.writeInt16BE(yMax, 8);
  let end = -1;
  contours.forEach((c, i) => {
    end += c.length;
    head.writeUInt16BE(end, 10 + i * 2);
  });
  head.writeUInt16BE(0, 10 + contours.length * 2); // instructionLength
  const flags = Buffer.from(pts.map((q) => (q.on ? ON_CURVE : 0)));
  const coords = Buffer.alloc(pts.length * 4);
  let px = 0;
  let py = 0;
  pts.forEach((q, i) => {
    coords.writeInt16BE(q.x - px, i * 2);
    px = q.x;
  });
  pts.forEach((q, i) => {
    coords.writeInt16BE(q.y - py, pts.length * 2 + i * 2);
    py = q.y;
  });
  const glyph = Buffer.concat([head, flags, coords]);
  return glyph.length % 4 ? Buffer.concat([glyph, Buffer.alloc(4 - (glyph.length % 4))]) : glyph;
}

/** Glyph id for a BMP code point, from a cmap format 4 (or 12) subtable. */
function glyphIdFor(cmap, cp) {
  const n = cmap.readUInt16BE(2);
  for (let i = 0; i < n; i++) {
    const off = cmap.readUInt32BE(4 + i * 8 + 4);
    const format = cmap.readUInt16BE(off);
    if (format === 4) {
      const segX2 = cmap.readUInt16BE(off + 6);
      const ends = off + 14;
      const starts = ends + segX2 + 2;
      const deltas = starts + segX2;
      const ranges = deltas + segX2;
      for (let s = 0; s < segX2; s += 2) {
        if (cmap.readUInt16BE(ends + s) < cp) continue;
        const start = cmap.readUInt16BE(starts + s);
        if (start > cp) break;
        const delta = cmap.readInt16BE(deltas + s);
        const ro = cmap.readUInt16BE(ranges + s);
        if (ro === 0) return (cp + delta) & 0xffff;
        const g = cmap.readUInt16BE(ranges + s + ro + (cp - start) * 2);
        return g === 0 ? 0 : (g + delta) & 0xffff;
      }
    } else if (format === 12) {
      const groups = cmap.readUInt32BE(off + 12);
      for (let gi = 0; gi < groups; gi++) {
        const g = off + 16 + gi * 12;
        const start = cmap.readUInt32BE(g);
        if (cp >= start && cp <= cmap.readUInt32BE(g + 4)) return cmap.readUInt32BE(g + 8) + (cp - start);
      }
    }
  }
  throw new Error(`plain-zero: U+${cp.toString(16).toUpperCase().padStart(4, '0')} not in cmap`);
}

const bbox = (points) => {
  const on = points.filter((q) => q.on);
  return {
    xMin: Math.min(...on.map((q) => q.x)),
    xMax: Math.max(...on.map((q) => q.x)),
    yMin: Math.min(...on.map((q) => q.y)),
    yMax: Math.max(...on.map((q) => q.y)),
  };
};
const area = (b) => (b.xMax - b.xMin) * (b.yMax - b.yMin);

export function plainZero(ttf) {
  const { sfntVersion, tables } = readTables(ttf);
  if (tables.has('gvar') || tables.has('fvar')) {
    throw new Error('plain-zero: variable font; run it on a static instance (pin every axis)');
  }
  const head = tables.get('head');
  const maxp = tables.get('maxp');
  const longLoca = head.readInt16BE(50) === 1;
  const numGlyphs = maxp.readUInt16BE(4);
  const loca = tables.get('loca');
  const glyf = tables.get('glyf');
  const offsets = [];
  for (let i = 0; i <= numGlyphs; i++) {
    offsets.push(longLoca ? loca.readUInt32BE(i * 4) : loca.readUInt16BE(i * 2) * 2);
  }
  const glyphs = [];
  for (let i = 0; i < numGlyphs; i++) glyphs.push(glyf.subarray(offsets[i], offsets[i + 1]));

  const zeroId = glyphIdFor(tables.get('cmap'), 0x30);
  const oId = glyphIdFor(tables.get('cmap'), 0x4f);
  const zero = decodeGlyph(glyphs[zeroId]);
  const letterO = decodeGlyph(glyphs[oId]);
  if (zero.length !== 3) {
    throw new Error(`plain-zero: expected the slashed zero (3 contours), found ${zero.length}; already plain?`);
  }
  // The outer contour is the one with the largest box; the rest are the counter.
  const byArea = (cs) => [...cs].sort((a, b) => area(bbox(b)) - area(bbox(a)));
  const [zeroOuter, ...zeroInner] = byArea(zero);
  const [, oInner] = byArea(letterO);
  const target = bbox(zeroInner.flat());
  const source = bbox(oInner);
  const sx = (target.xMax - target.xMin) / (source.xMax - source.xMin);
  const sy = (target.yMax - target.yMin) / (source.yMax - source.yMin);
  const counter = oInner.map((q) => ({
    x: Math.round(target.xMin + (q.x - source.xMin) * sx),
    y: Math.round(target.yMin + (q.y - source.yMin) * sy),
    on: q.on,
  }));
  glyphs[zeroId] = encodeGlyph([zeroOuter, counter]);

  // Rebuild glyf + loca (long offsets), keep maxp's maxima valid.
  const newLoca = Buffer.alloc((numGlyphs + 1) * 4);
  let off = 0;
  glyphs.forEach((g, i) => {
    newLoca.writeUInt32BE(off, i * 4);
    off += g.length;
  });
  newLoca.writeUInt32BE(off, numGlyphs * 4);
  tables.set('glyf', Buffer.concat(glyphs.map((g) => Buffer.from(g))));
  tables.set('loca', newLoca);
  head.writeInt16BE(1, 50);
  const nPoints = zeroOuter.length + counter.length;
  if (maxp.readUInt32BE(0) === 0x00010000) {
    if (maxp.readUInt16BE(6) < nPoints) maxp.writeUInt16BE(nPoints, 6);
    if (maxp.readUInt16BE(8) < 2) maxp.writeUInt16BE(2, 8);
  }
  return writeFont(sfntVersion, tables);
}

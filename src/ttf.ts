import { readFileSync } from 'node:fs';

export interface Point2D {
  x: number;
  y: number;
}

interface RawPoint {
  x: number;
  y: number;
  onCurve: boolean;
}

interface TableEntry {
  offset: number;
  length: number;
}

export interface GlyphData {
  glyphId: number;
  advanceWidth: number;
  leftSideBearing: number;
  contours: Point2D[][]; // in font units, y-up, flattened quadratic curves
}

function readU16(buf: Buffer, off: number): number {
  return buf.readUInt16BE(off);
}

function readI16(buf: Buffer, off: number): number {
  return buf.readInt16BE(off);
}

function readU32(buf: Buffer, off: number): number {
  return buf.readUInt32BE(off);
}

/**
 * Pure TypeScript TrueType (.ttf) parser supporting cmap (format 4 & 12),
 * simple + composite glyf outlines, hmtx advances, and kern pairs.
 */
export class TrueTypeFont {
  private readonly buf: Buffer;
  private readonly tables: Map<string, TableEntry>;
  readonly unitsPerEm: number;
  readonly ascender: number;
  readonly descender: number;
  readonly lineGap: number;
  private readonly indexToLocFormat: number;
  private readonly numGlyphs: number;
  private readonly numberOfHMetrics: number;
  private readonly cmapMap: Map<number, number>;
  private readonly kernMap: Map<number, number>;
  private readonly glyphCache: Map<number, GlyphData>;

  constructor(filePath: string) {
    this.buf = readFileSync(filePath);
    this.tables = new Map();
    this.cmapMap = new Map();
    this.kernMap = new Map();
    this.glyphCache = new Map();

    const numTables = readU16(this.buf, 4);
    for (let i = 0; i < numTables; i++) {
      const rec = 12 + i * 16;
      const tag = this.buf.toString('ascii', rec, rec + 4);
      const offset = readU32(this.buf, rec + 8);
      const length = readU32(this.buf, rec + 12);
      this.tables.set(tag, { offset, length });
    }

    const head = this.requireTable('head');
    this.unitsPerEm = readU16(this.buf, head.offset + 18);
    this.indexToLocFormat = readI16(this.buf, head.offset + 50);

    const hhea = this.requireTable('hhea');
    this.ascender = readI16(this.buf, hhea.offset + 4);
    this.descender = readI16(this.buf, hhea.offset + 6);
    this.lineGap = readI16(this.buf, hhea.offset + 8);
    this.numberOfHMetrics = readU16(this.buf, hhea.offset + 34);

    const maxp = this.requireTable('maxp');
    this.numGlyphs = readU16(this.buf, maxp.offset + 4);

    this.parseCmap();
    this.parseKern();
  }

  private requireTable(tag: string): TableEntry {
    const t = this.tables.get(tag);
    if (!t) throw new Error(`TTF missing required table '${tag}'`);
    return t;
  }

  private parseCmap(): void {
    const cmap = this.requireTable('cmap');
    const numSubtables = readU16(this.buf, cmap.offset + 2);
    let chosenOffset = -1;
    let chosenFormat = -1;

    for (let i = 0; i < numSubtables; i++) {
      const rec = cmap.offset + 4 + i * 8;
      const platformId = readU16(this.buf, rec);
      const encodingId = readU16(this.buf, rec + 2);
      const subOffset = cmap.offset + readU32(this.buf, rec + 4);
      const format = readU16(this.buf, subOffset);

      if (format === 12 && (platformId === 0 || (platformId === 3 && encodingId === 10))) {
        chosenOffset = subOffset;
        chosenFormat = 12;
        break;
      }
      if (format === 4 && (platformId === 0 || (platformId === 3 && encodingId === 1))) {
        chosenOffset = subOffset;
        chosenFormat = 4;
      }
    }

    if (chosenOffset < 0) throw new Error('TTF has no supported Unicode cmap subtable');

    if (chosenFormat === 12) {
      const nGroups = readU32(this.buf, chosenOffset + 12);
      for (let i = 0; i < nGroups; i++) {
        const gOff = chosenOffset + 16 + i * 12;
        const startCode = readU32(this.buf, gOff);
        const endCode = readU32(this.buf, gOff + 4);
        const startGlyph = readU32(this.buf, gOff + 8);
        for (let cp = startCode; cp <= endCode; cp++) {
          this.cmapMap.set(cp, startGlyph + (cp - startCode));
        }
      }
    } else if (chosenFormat === 4) {
      const segCount = readU16(this.buf, chosenOffset + 6) >> 1;
      const endCodesOff = chosenOffset + 14;
      const startCodesOff = endCodesOff + segCount * 2 + 2;
      const idDeltaOff = startCodesOff + segCount * 2;
      const idRangeOff = idDeltaOff + segCount * 2;

      for (let i = 0; i < segCount; i++) {
        const endCode = readU16(this.buf, endCodesOff + i * 2);
        const startCode = readU16(this.buf, startCodesOff + i * 2);
        if (startCode === 0xffff && endCode === 0xffff) break;
        const idDelta = readI16(this.buf, idDeltaOff + i * 2);
        const rangeOffsetPos = idRangeOff + i * 2;
        const idRangeOffset = readU16(this.buf, rangeOffsetPos);

        for (let cp = startCode; cp <= endCode; cp++) {
          let gid = 0;
          if (idRangeOffset === 0) {
            gid = (cp + idDelta) & 0xffff;
          } else {
            const addr = rangeOffsetPos + idRangeOffset + (cp - startCode) * 2;
            const rawGid = readU16(this.buf, addr);
            if (rawGid !== 0) gid = (rawGid + idDelta) & 0xffff;
          }
          if (gid !== 0) this.cmapMap.set(cp, gid);
        }
      }
    }
  }

  private parseKern(): void {
    const kern = this.tables.get('kern');
    if (!kern) return;
    const nTables = readU16(this.buf, kern.offset + 2);
    let pos = kern.offset + 4;
    for (let t = 0; t < nTables; t++) {
      if (pos + 6 > kern.offset + kern.length) break;
      const length = readU16(this.buf, pos + 2);
      const coverage = readU16(this.buf, pos + 4);
      const format = coverage >> 8;
      const horizontal = (coverage & 1) !== 0;
      if (format === 0 && horizontal) {
        const nPairs = readU16(this.buf, pos + 6);
        let p = pos + 14;
        for (let i = 0; i < nPairs; i++) {
          const left = readU16(this.buf, p);
          const right = readU16(this.buf, p + 2);
          const val = readI16(this.buf, p + 4);
          this.kernMap.set((left << 16) | right, val);
          p += 6;
        }
      }
      pos += length;
    }
  }

  getGlyphId(codePoint: number): number {
    return this.cmapMap.get(codePoint) ?? 0;
  }

  getKerning(leftGid: number, rightGid: number): number {
    return this.kernMap.get((leftGid << 16) | rightGid) ?? 0;
  }

  private getHMetrics(glyphId: number): { advanceWidth: number; leftSideBearing: number } {
    const hmtx = this.requireTable('hmtx');
    if (glyphId < this.numberOfHMetrics) {
      const off = hmtx.offset + glyphId * 4;
      return {
        advanceWidth: readU16(this.buf, off),
        leftSideBearing: readI16(this.buf, off + 2),
      };
    }
    const lastAdv = readU16(this.buf, hmtx.offset + (this.numberOfHMetrics - 1) * 4);
    const lsbOff = hmtx.offset + this.numberOfHMetrics * 4 + (glyphId - this.numberOfHMetrics) * 2;
    return {
      advanceWidth: lastAdv,
      leftSideBearing: lsbOff + 2 <= hmtx.offset + hmtx.length ? readI16(this.buf, lsbOff) : 0,
    };
  }

  private getGlyphByteRange(glyphId: number): { start: number; end: number } {
    const loca = this.requireTable('loca');
    const glyf = this.requireTable('glyf');
    if (glyphId < 0 || glyphId >= this.numGlyphs) return { start: 0, end: 0 };
    if (this.indexToLocFormat === 0) {
      const s = readU16(this.buf, loca.offset + glyphId * 2) * 2;
      const e = readU16(this.buf, loca.offset + (glyphId + 1) * 2) * 2;
      return { start: glyf.offset + s, end: glyf.offset + e };
    }
    const s = readU32(this.buf, loca.offset + glyphId * 4);
    const e = readU32(this.buf, loca.offset + (glyphId + 1) * 4);
    return { start: glyf.offset + s, end: glyf.offset + e };
  }

  getGlyph(glyphId: number): GlyphData {
    const cached = this.glyphCache.get(glyphId);
    if (cached) return cached;

    const { advanceWidth, leftSideBearing } = this.getHMetrics(glyphId);
    const rawContours = this.parseGlyphRawContours(glyphId, 0);
    const contours = rawContours.map((rc) => flattenQuadraticContour(rc));

    const data: GlyphData = { glyphId, advanceWidth, leftSideBearing, contours };
    this.glyphCache.set(glyphId, data);
    return data;
  }

  private parseGlyphRawContours(glyphId: number, depth: number): RawPoint[][] {
    if (depth > 8) return [];
    const { start, end } = this.getGlyphByteRange(glyphId);
    if (end <= start) return [];

    const numContours = readI16(this.buf, start);
    if (numContours >= 0) {
      return this.parseSimpleGlyph(start, numContours);
    }
    return this.parseCompositeGlyph(start + 10, depth + 1);
  }

  private parseSimpleGlyph(offset: number, numContours: number): RawPoint[][] {
    if (numContours === 0) return [];
    let pos = offset + 10;
    const endPts: number[] = [];
    for (let i = 0; i < numContours; i++) {
      endPts.push(readU16(this.buf, pos));
      pos += 2;
    }
    const numPoints = endPts[numContours - 1]! + 1;
    const instructionLength = readU16(this.buf, pos);
    pos += 2 + instructionLength;

    const flags: number[] = [];
    while (flags.length < numPoints) {
      const flag = this.buf[pos++]!;
      flags.push(flag);
      if ((flag & 0x08) !== 0) {
        const repeat = this.buf[pos++]!;
        for (let r = 0; r < repeat; r++) flags.push(flag);
      }
    }

    const xs: number[] = new Array(numPoints);
    let curX = 0;
    for (let i = 0; i < numPoints; i++) {
      const f = flags[i]!;
      const xShort = (f & 0x02) !== 0;
      const xSameOrPos = (f & 0x10) !== 0;
      if (xShort) {
        const dx = this.buf[pos++]!;
        curX += xSameOrPos ? dx : -dx;
      } else if (!xSameOrPos) {
        curX += readI16(this.buf, pos);
        pos += 2;
      }
      xs[i] = curX;
    }

    const ys: number[] = new Array(numPoints);
    let curY = 0;
    for (let i = 0; i < numPoints; i++) {
      const f = flags[i]!;
      const yShort = (f & 0x04) !== 0;
      const ySameOrPos = (f & 0x20) !== 0;
      if (yShort) {
        const dy = this.buf[pos++]!;
        curY += ySameOrPos ? dy : -dy;
      } else if (!ySameOrPos) {
        curY += readI16(this.buf, pos);
        pos += 2;
      }
      ys[i] = curY;
    }

    const contours: RawPoint[][] = [];
    let startPt = 0;
    for (let c = 0; c < numContours; c++) {
      const endPt = endPts[c]!;
      const pts: RawPoint[] = [];
      for (let i = startPt; i <= endPt; i++) {
        pts.push({ x: xs[i]!, y: ys[i]!, onCurve: (flags[i]! & 0x01) !== 0 });
      }
      if (pts.length >= 2) contours.push(pts);
      startPt = endPt + 1;
    }
    return contours;
  }

  private parseCompositeGlyph(startOffset: number, depth: number): RawPoint[][] {
    let pos = startOffset;
    const result: RawPoint[][] = [];

    while (true) {
      const flags = readU16(this.buf, pos);
      const compGid = readU16(this.buf, pos + 2);
      pos += 4;

      const arg1And2Words = (flags & 0x0001) !== 0;
      const argsAreXY = (flags & 0x0002) !== 0;
      let arg1 = 0;
      let arg2 = 0;
      if (arg1And2Words) {
        arg1 = argsAreXY ? readI16(this.buf, pos) : readU16(this.buf, pos);
        arg2 = argsAreXY ? readI16(this.buf, pos + 2) : readU16(this.buf, pos + 2);
        pos += 4;
      } else {
        arg1 = argsAreXY ? this.buf.readInt8(pos) : this.buf.readUInt8(pos);
        arg2 = argsAreXY ? this.buf.readInt8(pos + 1) : this.buf.readUInt8(pos + 1);
        pos += 2;
      }

      let a = 1;
      let b = 0;
      let c = 0;
      let d = 1;
      if ((flags & 0x0008) !== 0) {
        const s = readI16(this.buf, pos) / 16384;
        a = s;
        d = s;
        pos += 2;
      } else if ((flags & 0x0040) !== 0) {
        a = readI16(this.buf, pos) / 16384;
        d = readI16(this.buf, pos + 2) / 16384;
        pos += 4;
      } else if ((flags & 0x0080) !== 0) {
        a = readI16(this.buf, pos) / 16384;
        b = readI16(this.buf, pos + 2) / 16384;
        c = readI16(this.buf, pos + 4) / 16384;
        d = readI16(this.buf, pos + 6) / 16384;
        pos += 8;
      }

      const dx = argsAreXY ? arg1 : 0;
      const dy = argsAreXY ? arg2 : 0;
      const subContours = this.parseGlyphRawContours(compGid, depth);
      for (const sc of subContours) {
        result.push(
          sc.map((pt) => ({
            x: pt.x * a + pt.y * c + dx,
            y: pt.x * b + pt.y * d + dy,
            onCurve: pt.onCurve,
          })),
        );
      }

      if ((flags & 0x0020) === 0) break;
    }

    return result;
  }

  measureText(text: string, fontSize: number, boldStrength = 0): number {
    const scale = fontSize / this.unitsPerEm;
    const extraAdvance = boldStrength > 0 ? fontSize * boldStrength * 1.15 : 0;
    const cps = Array.from(text);
    let width = 0;
    let prevGid = -1;
    for (let i = 0; i < cps.length; i++) {
      const cp = cps[i]!.codePointAt(0)!;
      const gid = this.getGlyphId(cp);
      if (prevGid >= 0) {
        width += this.getKerning(prevGid, gid) * scale;
      }
      const g = this.getGlyph(gid);
      width += g.advanceWidth * scale + (cp !== 32 ? extraAdvance : 0);
      prevGid = gid;
    }
    return width;
  }
}

function flattenQuadraticContour(raw: RawPoint[]): Point2D[] {
  const n = raw.length;
  if (n < 2) return [];

  // Build explicit sequence starting at an on-curve point
  const first = raw[0]!;
  const last = raw[n - 1]!;
  const expanded: RawPoint[] = [];

  let startPt: Point2D;
  let startIndex = 0;
  if (first.onCurve) {
    startPt = { x: first.x, y: first.y };
    startIndex = 1;
  } else if (last.onCurve) {
    startPt = { x: last.x, y: last.y };
    startIndex = 0;
  } else {
    startPt = { x: (last.x + first.x) * 0.5, y: (last.y + first.y) * 0.5 };
    startIndex = 0;
  }
  expanded.push({ x: startPt.x, y: startPt.y, onCurve: true });

  for (let i = 0; i < n; i++) {
    const idx = (startIndex + i) % n;
    if (first.onCurve && idx === 0) continue;
    const cur = raw[idx]!;
    const prev = expanded[expanded.length - 1]!;
    if (!cur.onCurve && !prev.onCurve) {
      expanded.push({
        x: (prev.x + cur.x) * 0.5,
        y: (prev.y + cur.y) * 0.5,
        onCurve: true,
      });
    }
    expanded.push(cur);
  }
  if (!expanded[expanded.length - 1]!.onCurve) {
    expanded.push({ x: startPt.x, y: startPt.y, onCurve: true });
  }

  const out: Point2D[] = [];
  let i = 0;
  while (i < expanded.length) {
    const p0 = expanded[i]!;
    const nextIdx = (i + 1) % expanded.length;
    const p1 = expanded[nextIdx]!;
    if (p1.onCurve) {
      out.push({ x: p0.x, y: p0.y });
      i += 1;
    } else {
      const p2 = expanded[(i + 2) % expanded.length]!;
      const steps = 6;
      for (let s = 0; s < steps; s++) {
        const t = s / steps;
        const mt = 1 - t;
        out.push({
          x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
          y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y,
        });
      }
      i += 2;
    }
  }
  return out;
}

/**
 * Clean FreeType-style contour outward-normal emboldening in pixel space (y-down).
 * Keeps stems crisp and uniform without double-strike ghosting.
 */
export function emboldenContoursPixelSpace(contours: Point2D[][], deltaPx: number): Point2D[][] {
  if (deltaPx <= 0) return contours;
  return contours.map((poly) => {
    const n = poly.length;
    if (n < 3) return poly;
    // In TrueType (y-up), outer contours are CW and holes are CCW.
    // After flipping to y-down screen coordinates, outer contours are CCW and holes are CW.
    // For a y-down flipped TrueType outer contour (e.g. (0,0)->(0,-10)->(10,-10)->(10,0)),
    // the edge vector (dx, dy) has outward normal (+dy, -dx)/len — which pushes outer walls
    // outward and shrinks inner holes inward, cleanly thickening stems without ghosting!
    const out: Point2D[] = new Array(n);
    for (let i = 0; i < n; i++) {
      const prev = poly[(i - 1 + n) % n]!;
      const cur = poly[i]!;
      const next = poly[(i + 1) % n]!;

      const dx1 = cur.x - prev.x;
      const dy1 = cur.y - prev.y;
      const len1 = Math.hypot(dx1, dy1) || 1;
      const nx1 = dy1 / len1;
      const ny1 = -dx1 / len1;

      const dx2 = next.x - cur.x;
      const dy2 = next.y - cur.y;
      const len2 = Math.hypot(dx2, dy2) || 1;
      const nx2 = dy2 / len2;
      const ny2 = -dx2 / len2;

      let nx = nx1 + nx2;
      let ny = ny1 + ny2;
      const nlen = Math.hypot(nx, ny);
      if (nlen < 1e-4) {
        nx = nx2;
        ny = ny2;
      } else {
        nx /= nlen;
        ny /= nlen;
      }
      // Miter scale clamped to avoid spikes at acute corners
      const dot = Math.max(0.5, nx * nx2 + ny * ny2);
      const scale = Math.min(1.4, 1 / dot);
      // Slightly stronger horizontal embolden than vertical for crisp readability
      out[i] = {
        x: cur.x + nx * deltaPx * scale * 1.15,
        y: cur.y + ny * deltaPx * scale * 0.65,
      };
    }
    return out;
  });
}

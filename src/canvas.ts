import { emboldenContoursPixelSpace, TrueTypeFont } from './ttf.ts';
import type { Point2D } from './ttf.ts';

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface ClipRect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export interface GradientStop {
  offset: number;
  color: string;
}

export function parseHexColor(hex: string): RGB {
  const clean = hex.startsWith('#') ? hex.slice(1) : hex;
  if (clean.length === 3) {
    return {
      r: parseInt(clean[0]! + clean[0]!, 16),
      g: parseInt(clean[1]! + clean[1]!, 16),
      b: parseInt(clean[2]! + clean[2]!, 16),
    };
  }
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

export interface TextStyle {
  font: TrueTypeFont;
  size: number;
  color: string;
  bold?: number; // 0 = regular, e.g. 0.032 for medium/semibold, 0.048 for bold
  align?: 'left' | 'center' | 'right';
  alpha?: number;
}

export interface StrokeOptions {
  closed?: boolean;
  cap?: 'butt' | 'round';
  alpha?: number;
}

/**
 * Deterministic 2D anti-aliased vector + TrueType text canvas (pure Node 22 stdlib).
 * Uses exact horizontal coverage across 8x vertical sub-scanlines for crisp typography
 * and flat editorial vector illustrations.
 */
export class Canvas2D {
  readonly width: number;
  readonly height: number;
  readonly pixels: Uint8Array;
  private clipStack: ClipRect[];

  constructor(width: number, height: number, bgHex = '#FFFFFF') {
    this.width = width;
    this.height = height;
    this.pixels = new Uint8Array(width * height * 3);
    this.clipStack = [{ x0: 0, y0: 0, x1: width, y1: height }];
    this.clear(bgHex);
  }

  clear(hex: string): void {
    const c = parseHexColor(hex);
    for (let i = 0; i < this.pixels.length; i += 3) {
      this.pixels[i] = c.r;
      this.pixels[i + 1] = c.g;
      this.pixels[i + 2] = c.b;
    }
  }

  getClip(): ClipRect {
    return this.clipStack[this.clipStack.length - 1]!;
  }

  pushClip(x: number, y: number, w: number, h: number): void {
    const cur = this.getClip();
    const nx0 = Math.max(cur.x0, Math.floor(x));
    const ny0 = Math.max(cur.y0, Math.floor(y));
    const nx1 = Math.min(cur.x1, Math.ceil(x + w));
    const ny1 = Math.min(cur.y1, Math.ceil(y + h));
    this.clipStack.push({
      x0: nx0,
      y0: ny0,
      x1: Math.max(nx0, nx1),
      y1: Math.max(ny0, ny1),
    });
  }

  popClip(): void {
    if (this.clipStack.length > 1) this.clipStack.pop();
  }

  private blendPixel(idx: number, r: number, g: number, b: number, a: number): void {
    if (a <= 0) return;
    if (a >= 0.999) {
      this.pixels[idx] = r;
      this.pixels[idx + 1] = g;
      this.pixels[idx + 2] = b;
      return;
    }
    const inv = 1 - a;
    this.pixels[idx] = Math.round(r * a + this.pixels[idx]! * inv);
    this.pixels[idx + 1] = Math.round(g * a + this.pixels[idx + 1]! * inv);
    this.pixels[idx + 2] = Math.round(b * a + this.pixels[idx + 2]! * inv);
  }

  fillRect(x: number, y: number, w: number, h: number, hex: string, alpha = 1): void {
    if (w <= 0 || h <= 0 || alpha <= 0) return;
    const clip = this.getClip();
    const rx0 = Math.max(clip.x0, x);
    const ry0 = Math.max(clip.y0, y);
    const rx1 = Math.min(clip.x1, x + w);
    const ry1 = Math.min(clip.y1, y + h);
    if (rx1 <= rx0 || ry1 <= ry0) return;

    const c = parseHexColor(hex);
    const iy0 = Math.floor(ry0);
    const iy1 = Math.ceil(ry1) - 1;
    const ix0 = Math.floor(rx0);
    const ix1 = Math.ceil(rx1) - 1;

    for (let py = iy0; py <= iy1; py++) {
      const cy = Math.min(py + 1, ry1) - Math.max(py, ry0);
      if (cy <= 0) continue;
      const rowBase = py * this.width * 3;
      for (let px = ix0; px <= ix1; px++) {
        const cx = Math.min(px + 1, rx1) - Math.max(px, rx0);
        if (cx <= 0) continue;
        this.blendPixel(rowBase + px * 3, c.r, c.g, c.b, cx * cy * alpha);
      }
    }
  }

  strokeRect(x: number, y: number, w: number, h: number, lineWidth: number, hex: string, alpha = 1): void {
    const lw = Math.max(0.5, lineWidth);
    this.fillRect(x, y, w, lw, hex, alpha);
    this.fillRect(x, y + h - lw, w, lw, hex, alpha);
    this.fillRect(x, y + lw, lw, Math.max(0, h - 2 * lw), hex, alpha);
    this.fillRect(x + w - lw, y + lw, lw, Math.max(0, h - 2 * lw), hex, alpha);
  }

  /**
   * Analytic horizontal-exact + vertical-supersampled polygon filler (non-zero winding).
   */
  fillContours(
    contours: Point2D[][],
    hex: string,
    alpha = 1,
    subSamplesY = 6,
    gammaBoost = 1.0,
  ): void {
    if (contours.length === 0 || alpha <= 0) return;
    const clip = this.getClip();
    if (clip.x1 <= clip.x0 || clip.y1 <= clip.y0) return;

    // Collect edges & bounding box
    const edgesX0: number[] = [];
    const edgesY0: number[] = [];
    const edgesX1: number[] = [];
    const edgesY1: number[] = [];
    const edgesDir: number[] = [];

    let minY = Infinity;
    let maxY = -Infinity;
    let minX = Infinity;
    let maxX = -Infinity;

    for (const poly of contours) {
      const n = poly.length;
      if (n < 3) continue;
      for (let i = 0; i < n; i++) {
        const a = poly[i]!;
        const b = poly[(i + 1) % n]!;
        if (a.y === b.y) continue;
        if (a.y < b.y) {
          edgesX0.push(a.x);
          edgesY0.push(a.y);
          edgesX1.push(b.x);
          edgesY1.push(b.y);
          edgesDir.push(1);
        } else {
          edgesX0.push(b.x);
          edgesY0.push(b.y);
          edgesX1.push(a.x);
          edgesY1.push(a.y);
          edgesDir.push(-1);
        }
        if (a.y < minY) minY = a.y;
        if (a.y > maxY) maxY = a.y;
        if (a.x < minX) minX = a.x;
        if (a.x > maxX) maxX = a.x;
      }
    }

    if (edgesX0.length === 0) return;
    const yStart = Math.max(clip.y0, Math.floor(minY));
    const yEnd = Math.min(clip.y1 - 1, Math.floor(maxY));
    const xStart = Math.max(clip.x0, Math.floor(minX));
    const xEnd = Math.min(clip.x1 - 1, Math.ceil(maxX));
    if (yEnd < yStart || xEnd < xStart) return;

    const spanW = xEnd - xStart + 1;
    const rowCov = new Float32Array(spanW);
    const c = parseHexColor(hex);
    const invSub = 1 / subSamplesY;
    const edgeCount = edgesX0.length;

    const hitsX: number[] = [];
    const hitsD: number[] = [];

    for (let py = yStart; py <= yEnd; py++) {
      rowCov.fill(0);

      for (let s = 0; s < subSamplesY; s++) {
        const sy = py + (s + 0.5) * invSub;
        hitsX.length = 0;
        hitsD.length = 0;

        for (let e = 0; e < edgeCount; e++) {
          const y0 = edgesY0[e]!;
          const y1 = edgesY1[e]!;
          if (sy >= y0 && sy < y1) {
            const t = (sy - y0) / (y1 - y0);
            hitsX.push(edgesX0[e]! + t * (edgesX1[e]! - edgesX0[e]!));
            hitsD.push(edgesDir[e]!);
          }
        }

        const hn = hitsX.length;
        if (hn < 2) continue;

        // Insertion sort (tiny array per scanline, usually 2-12 elements)
        for (let i = 1; i < hn; i++) {
          const kx = hitsX[i]!;
          const kd = hitsD[i]!;
          let j = i - 1;
          while (j >= 0 && hitsX[j]! > kx) {
            hitsX[j + 1] = hitsX[j]!;
            hitsD[j + 1] = hitsD[j]!;
            j--;
          }
          hitsX[j + 1] = kx;
          hitsD[j + 1] = kd;
        }

        let winding = 0;
        for (let i = 0; i < hn - 1; i++) {
          winding += hitsD[i]!;
          if (winding !== 0) {
            const segX0 = Math.max(xStart, hitsX[i]!);
            const segX1 = Math.min(xEnd + 1, hitsX[i + 1]!);
            if (segX1 <= segX0) continue;
            const p0 = Math.floor(segX0);
            const p1 = Math.floor(segX1 - 1e-6);
            if (p0 === p1) {
              rowCov[p0 - xStart]! += (segX1 - segX0) * invSub;
            } else {
              rowCov[p0 - xStart]! += (p0 + 1 - segX0) * invSub;
              for (let px = p0 + 1; px < p1; px++) {
                rowCov[px - xStart]! += invSub;
              }
              rowCov[p1 - xStart]! += (segX1 - p1) * invSub;
            }
          }
        }
      }

      const rowBase = py * this.width * 3;
      for (let i = 0; i < spanW; i++) {
        let cov = rowCov[i]!;
        if (cov <= 0.002) continue;
        if (cov > 1) cov = 1;
        if (gammaBoost !== 1.0 && cov < 0.999) {
          cov = Math.pow(cov, gammaBoost);
        }
        this.blendPixel(rowBase + (xStart + i) * 3, c.r, c.g, c.b, cov * alpha);
      }
    }
  }

  fillLinearGradient(
    contours: Point2D[][],
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    stops: GradientStop[],
    alpha = 1,
  ): void {
    if (contours.length === 0 || stops.length === 0 || alpha <= 0) return;
    const parsed = stops.map((s) => ({ offset: s.offset, c: parseHexColor(s.color) }));
    const clip = this.getClip();

    const edgesX0: number[] = [];
    const edgesY0: number[] = [];
    const edgesX1: number[] = [];
    const edgesY1: number[] = [];
    const edgesDir: number[] = [];
    let minY = Infinity;
    let maxY = -Infinity;
    let minX = Infinity;
    let maxX = -Infinity;

    for (const poly of contours) {
      const n = poly.length;
      if (n < 3) continue;
      for (let i = 0; i < n; i++) {
        const a = poly[i]!;
        const b = poly[(i + 1) % n]!;
        if (a.y === b.y) continue;
        if (a.y < b.y) {
          edgesX0.push(a.x);
          edgesY0.push(a.y);
          edgesX1.push(b.x);
          edgesY1.push(b.y);
          edgesDir.push(1);
        } else {
          edgesX0.push(b.x);
          edgesY0.push(b.y);
          edgesX1.push(a.x);
          edgesY1.push(a.y);
          edgesDir.push(-1);
        }
        if (a.y < minY) minY = a.y;
        if (a.y > maxY) maxY = a.y;
        if (a.x < minX) minX = a.x;
        if (a.x > maxX) maxX = a.x;
      }
    }
    if (edgesX0.length === 0) return;

    const yStart = Math.max(clip.y0, Math.floor(minY));
    const yEnd = Math.min(clip.y1 - 1, Math.floor(maxY));
    const xStart = Math.max(clip.x0, Math.floor(minX));
    const xEnd = Math.min(clip.x1 - 1, Math.ceil(maxX));
    if (yEnd < yStart || xEnd < xStart) return;

    const spanW = xEnd - xStart + 1;
    const rowCov = new Float32Array(spanW);
    const subSamplesY = 4;
    const invSub = 1 / subSamplesY;
    const dx = x1 - x0;
    const dy = y1 - y0;
    const lenSq = dx * dx + dy * dy || 1;
    const hitsX: number[] = [];
    const hitsD: number[] = [];

    const sampleGrad = (px: number, py: number): RGB => {
      let t = ((px - x0) * dx + (py - y0) * dy) / lenSq;
      if (t <= parsed[0]!.offset) return parsed[0]!.c;
      const last = parsed[parsed.length - 1]!;
      if (t >= last.offset) return last.c;
      for (let i = 0; i < parsed.length - 1; i++) {
        const a = parsed[i]!;
        const b = parsed[i + 1]!;
        if (t >= a.offset && t <= b.offset) {
          const u = (t - a.offset) / (b.offset - a.offset || 1);
          return {
            r: Math.round(a.c.r + (b.c.r - a.c.r) * u),
            g: Math.round(a.c.g + (b.c.g - a.c.g) * u),
            b: Math.round(a.c.b + (b.c.b - a.c.b) * u),
          };
        }
      }
      return last.c;
    };

    for (let py = yStart; py <= yEnd; py++) {
      rowCov.fill(0);
      for (let s = 0; s < subSamplesY; s++) {
        const sy = py + (s + 0.5) * invSub;
        hitsX.length = 0;
        hitsD.length = 0;
        for (let e = 0; e < edgesX0.length; e++) {
          const ey0 = edgesY0[e]!;
          const ey1 = edgesY1[e]!;
          if (sy >= ey0 && sy < ey1) {
            const t = (sy - ey0) / (ey1 - ey0);
            hitsX.push(edgesX0[e]! + t * (edgesX1[e]! - edgesX0[e]!));
            hitsD.push(edgesDir[e]!);
          }
        }
        const hn = hitsX.length;
        if (hn < 2) continue;
        for (let i = 1; i < hn; i++) {
          const kx = hitsX[i]!;
          const kd = hitsD[i]!;
          let j = i - 1;
          while (j >= 0 && hitsX[j]! > kx) {
            hitsX[j + 1] = hitsX[j]!;
            hitsD[j + 1] = hitsD[j]!;
            j--;
          }
          hitsX[j + 1] = kx;
          hitsD[j + 1] = kd;
        }
        let winding = 0;
        for (let i = 0; i < hn - 1; i++) {
          winding += hitsD[i]!;
          if (winding !== 0) {
            const segX0 = Math.max(xStart, hitsX[i]!);
            const segX1 = Math.min(xEnd + 1, hitsX[i + 1]!);
            if (segX1 <= segX0) continue;
            const p0 = Math.floor(segX0);
            const p1 = Math.floor(segX1 - 1e-6);
            if (p0 === p1) {
              rowCov[p0 - xStart]! += (segX1 - segX0) * invSub;
            } else {
              rowCov[p0 - xStart]! += (p0 + 1 - segX0) * invSub;
              for (let px = p0 + 1; px < p1; px++) rowCov[px - xStart]! += invSub;
              rowCov[p1 - xStart]! += (segX1 - p1) * invSub;
            }
          }
        }
      }

      const rowBase = py * this.width * 3;
      for (let i = 0; i < spanW; i++) {
        const cov = Math.min(1, rowCov[i]!);
        if (cov <= 0.002) continue;
        const c = sampleGrad(xStart + i + 0.5, py + 0.5);
        this.blendPixel(rowBase + (xStart + i) * 3, c.r, c.g, c.b, cov * alpha);
      }
    }
  }

  fillPolygon(points: Point2D[], hex: string, alpha = 1): void {
    this.fillContours([points], hex, alpha, 5);
  }

  fillRoundedRect(x: number, y: number, w: number, h: number, r: number, hex: string, alpha = 1): void {
    const poly = roundedRectPoints(x, y, w, h, r);
    this.fillContours([poly], hex, alpha, 5);
  }

  strokeRoundedRect(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    lineWidth: number,
    hex: string,
    alpha = 1,
  ): void {
    const poly = roundedRectPoints(x, y, w, h, r);
    this.strokePolyline(poly, lineWidth, hex, { closed: true, alpha });
  }

  fillCircle(cx: number, cy: number, radius: number, hex: string, alpha = 1): void {
    const poly = circlePoints(cx, cy, radius, radius, Math.max(16, Math.ceil(radius * 2.2)));
    this.fillContours([poly], hex, alpha, 5);
  }

  strokeCircle(cx: number, cy: number, radius: number, lineWidth: number, hex: string, alpha = 1): void {
    const poly = circlePoints(cx, cy, radius, radius, Math.max(20, Math.ceil(radius * 2.5)));
    this.strokePolyline(poly, lineWidth, hex, { closed: true, alpha });
  }

  fillEllipse(cx: number, cy: number, rx: number, ry: number, hex: string, alpha = 1): void {
    const poly = circlePoints(cx, cy, rx, ry, Math.max(18, Math.ceil(Math.max(rx, ry) * 2.2)));
    this.fillContours([poly], hex, alpha, 5);
  }

  drawLine(x0: number, y0: number, x1: number, y1: number, width: number, hex: string, alpha = 1): void {
    this.strokePolyline([{ x: x0, y: y0 }, { x: x1, y: y1 }], width, hex, { cap: 'round', alpha });
  }

  strokePolyline(points: Point2D[], width: number, hex: string, opts: StrokeOptions = {}): void {
    const n = points.length;
    if (n < 2 || width <= 0) return;
    const half = width * 0.5;
    const closed = opts.closed ?? false;
    const cap = opts.cap ?? 'round';
    const alpha = opts.alpha ?? 1;
    const segCount = closed ? n : n - 1;
    const contours: Point2D[][] = [];

    for (let i = 0; i < segCount; i++) {
      const a = points[i]!;
      const b = points[(i + 1) % n]!;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy);
      if (len < 1e-4) continue;
      const nx = (-dy / len) * half;
      const ny = (dx / len) * half;
      contours.push([
        { x: a.x + nx, y: a.y + ny },
        { x: b.x + nx, y: b.y + ny },
        { x: b.x - nx, y: b.y - ny },
        { x: a.x - nx, y: a.y - ny },
      ]);
      if (cap === 'round' || (closed && half >= 0.8)) {
        contours.push(circlePoints(a.x, a.y, half, half, Math.max(8, Math.ceil(half * 3))));
      }
    }
    if (!closed && cap === 'round') {
      const last = points[n - 1]!;
      contours.push(circlePoints(last.x, last.y, half, half, Math.max(8, Math.ceil(half * 3))));
    }
    this.fillContours(contours, hex, alpha, 4);
  }

  drawDashedLine(
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    width: number,
    hex: string,
    dashLen = 4,
    gapLen = 3,
    alpha = 1,
  ): void {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const total = Math.hypot(dx, dy);
    if (total < 1e-3) return;
    const ux = dx / total;
    const uy = dy / total;
    let dist = 0;
    while (dist < total) {
      const segEnd = Math.min(total, dist + dashLen);
      this.drawLine(x0 + ux * dist, y0 + uy * dist, x0 + ux * segEnd, y0 + uy * segEnd, width, hex, alpha);
      dist += dashLen + gapLen;
    }
  }

  /**
   * Draws crisp anti-aliased TrueType text at exact floating-point coordinates.
   * `y` is the TOP of the em-box (baseline = y + ascender * scale).
   */
  drawText(text: string, x: number, y: number, style: TextStyle): number {
    const font = style.font;
    const size = style.size;
    const bold = style.bold ?? 0;
    const alpha = style.alpha ?? 1;
    const scale = size / font.unitsPerEm;
    const baseline = y + font.ascender * scale;
    const totalWidth = font.measureText(text, size, bold);

    let penX = x;
    if (style.align === 'center') penX = x - totalWidth * 0.5;
    else if (style.align === 'right') penX = x - totalWidth;

    const extraAdvance = bold > 0 ? size * bold * 1.15 : 0;
    const emboldenPx = bold > 0 ? size * bold * 0.5 : 0;
    const chars = Array.from(text);
    const allContours: Point2D[][] = [];
    let prevGid = -1;

    for (let i = 0; i < chars.length; i++) {
      const cp = chars[i]!.codePointAt(0)!;
      const gid = font.getGlyphId(cp);
      if (prevGid >= 0) {
        penX += font.getKerning(prevGid, gid) * scale;
      }
      const g = font.getGlyph(gid);
      if (g.contours.length > 0) {
        let pxContours = g.contours.map((contour) =>
          contour.map((pt) => ({
            x: penX + pt.x * scale,
            y: baseline - pt.y * scale,
          })),
        );
        if (emboldenPx > 0) {
          pxContours = emboldenContoursPixelSpace(pxContours, emboldenPx);
        }
        for (const c of pxContours) allContours.push(c);
      }
      penX += g.advanceWidth * scale + (cp !== 32 ? extraAdvance : 0);
      prevGid = gid;
    }

    // Slight gamma darkening on text keeps 11px-13px stems sharp on both light and dark backgrounds
    const rgb = parseHexColor(style.color);
    const luma = 0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b;
    const gammaBoost = luma < 140 ? 0.80 : 0.84;
    this.fillContours(allContours, style.color, alpha, 8, gammaBoost);
    return totalWidth;
  }

  /**
   * Truncates text cleanly with an ellipsis so it never overflows `maxWidth`.
   */
  fitText(text: string, maxWidth: number, style: TextStyle): string {
    const bold = style.bold ?? 0;
    if (style.font.measureText(text, style.size, bold) <= maxWidth) return text;
    const ell = '…';
    let lo = 0;
    let hi = text.length;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      const cand = text.slice(0, mid).trimEnd() + ell;
      if (style.font.measureText(cand, style.size, bold) <= maxWidth) lo = mid;
      else hi = mid - 1;
    }
    return text.slice(0, lo).trimEnd() + ell;
  }

  /**
   * Wraps text onto up to `maxLines` lines within `maxWidth`, returning number of lines drawn.
   */
  drawWrappedText(
    text: string,
    x: number,
    y: number,
    maxWidth: number,
    lineHeight: number,
    maxLines: number,
    style: TextStyle,
  ): number {
    const lines = wrapTextLines(text, maxWidth, maxLines, style);
    for (let i = 0; i < lines.length; i++) {
      this.drawText(lines[i]!, x, y + i * lineHeight, style);
    }
    return lines.length;
  }
}

export function wrapTextLines(
  text: string,
  maxWidth: number,
  maxLines: number,
  style: TextStyle,
): string[] {
  const bold = style.bold ?? 0;
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';

  for (let i = 0; i < words.length; i++) {
    const w = words[i]!;
    const cand = cur.length === 0 ? w : `${cur} ${w}`;
    if (style.font.measureText(cand, style.size, bold) <= maxWidth) {
      cur = cand;
    } else {
      if (cur.length > 0) {
        lines.push(cur);
        cur = w;
      } else {
        lines.push(w);
        cur = '';
      }
      if (lines.length === maxLines) break;
    }
  }
  if (cur.length > 0 && lines.length < maxLines) {
    lines.push(cur);
  }
  // If words remained unplaced on the last line, trim last line nicely with ellipsis
  const joinedLen = lines.join(' ').split(/\s+/).filter(Boolean).length;
  if (joinedLen < words.length && lines.length > 0) {
    const lastIdx = lines.length - 1;
    let last = lines[lastIdx]!;
    while (last.length > 1 && style.font.measureText(`${last}…`, style.size, bold) > maxWidth) {
      last = last.slice(0, -1).trimEnd();
    }
    lines[lastIdx] = `${last}…`;
  }
  return lines;
}

export function roundedRectPoints(x: number, y: number, w: number, h: number, r: number): Point2D[] {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  if (rad <= 0.1) {
    return [
      { x, y },
      { x: x + w, y },
      { x: x + w, y: y + h },
      { x, y: y + h },
    ];
  }
  const segs = 6;
  const pts: Point2D[] = [];
  const corners = [
    { cx: x + w - rad, cy: y + rad, a0: -Math.PI / 2, a1: 0 },
    { cx: x + w - rad, cy: y + h - rad, a0: 0, a1: Math.PI / 2 },
    { cx: x + rad, cy: y + h - rad, a0: Math.PI / 2, a1: Math.PI },
    { cx: x + rad, cy: y + rad, a0: Math.PI, a1: Math.PI * 1.5 },
  ];
  for (const c of corners) {
    for (let i = 0; i <= segs; i++) {
      const a = c.a0 + ((c.a1 - c.a0) * i) / segs;
      pts.push({ x: c.cx + Math.cos(a) * rad, y: c.cy + Math.sin(a) * rad });
    }
  }
  return pts;
}

export function circlePoints(cx: number, cy: number, rx: number, ry: number, segments = 24): Point2D[] {
  const pts: Point2D[] = [];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    pts.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry });
  }
  return pts;
}

import { Canvas2D } from './canvas.ts';
import { REGION_STYLES } from './news-data.ts';
import { TrueTypeFont } from './ttf.ts';
import type { RegionKey } from './news-data.ts';
import type { Point2D } from './ttf.ts';

export interface MapPin {
  num: number;
  lat: number;
  lon: number;
  region: RegionKey;
}

/**
 * Simplified, geographically accurate world continent polygons in [lon, lat] degrees
 * for crisp mini-map rendering in the top-right corner.
 */
const CONTINENTS: Array<Array<[number, number]>> = [
  // North & Central America
  [
    [-166, 65], [-145, 70], [-125, 70], [-95, 68], [-80, 62], [-64, 58], [-55, 50],
    [-66, 44], [-75, 36], [-81, 25], [-88, 21], [-97, 25], [-96, 18], [-84, 10],
    [-78, 8], [-85, 11], [-94, 15], [-105, 20], [-112, 30], [-124, 42], [-132, 54],
    [-152, 60], [-164, 58],
  ],
  // Greenland
  [
    [-52, 60], [-42, 61], [-22, 71], [-20, 80], [-44, 82], [-60, 76], [-54, 67],
  ],
  // South America
  [
    [-78, 9], [-68, 11], [-52, 4], [-35, -6], [-39, -18], [-48, -26], [-56, -36],
    [-66, -50], [-71, -54], [-75, -44], [-71, -24], [-80, -5], [-79, 4],
  ],
  // Europe (mainland)
  [
    [-9, 37], [-9, 43], [-2, 44], [-4, 48], [2, 51], [8, 54], [10, 58], [6, 62],
    [16, 69], [28, 70], [42, 67], [46, 56], [42, 46], [30, 46], [26, 41], [22, 37],
    [14, 41], [12, 45], [5, 43], [-2, 37],
  ],
  // UK & Ireland
  [
    [-6, 50], [1, 51], [-1, 57], [-6, 58], [-9, 53],
  ],
  // Africa
  [
    [-16, 15], [-10, 32], [10, 37], [32, 31], [43, 12], [51, 11], [41, -2],
    [40, -16], [33, -26], [20, -35], [14, -22], [12, -6], [8, 4], [-8, 5], [-17, 14],
  ],
  // Madagascar
  [
    [44, -25], [49, -13], [50, -16], [47, -25],
  ],
  // Asia & Middle East
  [
    [27, 41], [42, 46], [46, 56], [42, 67], [68, 72], [105, 74], [142, 72], [174, 66],
    [162, 58], [140, 52], [130, 42], [122, 38], [121, 30], [114, 22], [108, 12],
    [103, 2], [99, 14], [91, 22], [80, 14], [76, 8], [72, 21], [62, 25], [56, 26],
    [59, 22], [44, 13], [35, 29], [36, 37],
  ],
  // Japan
  [
    [130, 32], [136, 34], [141, 39], [145, 44], [140, 42], [135, 36], [130, 33],
  ],
  // Indonesia / Philippines cluster
  [
    [96, 5], [106, -6], [116, -8], [119, -4], [105, -2],
  ],
  [
    [118, 5], [125, 16], [122, 18], [119, 10],
  ],
  // Australia
  [
    [114, -22], [130, -12], [142, -11], [153, -27], [150, -37], [138, -35],
    [122, -34], [115, -34], [113, -26],
  ],
  // New Zealand
  [
    [167, -46], [174, -41], [178, -37], [174, -36], [169, -43],
  ],
];

export function drawMiniWorldMap(
  canvas: Canvas2D,
  sansFont: TrueTypeFont,
  x: number,
  y: number,
  w: number,
  h: number,
  pins: MapPin[],
): void {
  canvas.pushClip(x, y, w, h);

  // Soft ocean background
  canvas.fillRoundedRect(x, y, w, h, 4, '#EFF6FF');

  // Subtle equirectangular graticule
  for (const lat of [-30, 0, 30, 60]) {
    const py = latToY(lat, y, h);
    canvas.drawLine(x, py, x + w, py, 0.7, '#DBEAFE');
  }
  for (const lon of [-120, -60, 0, 60, 120]) {
    const px = lonToX(lon, x, w);
    canvas.drawLine(px, y, px, y + h, 0.7, '#DBEAFE');
  }

  // Continents
  for (const poly of CONTINENTS) {
    const pts: Point2D[] = poly.map(([lon, lat]) => ({
      x: lonToX(lon, x, w),
      y: latToY(lat, y, h),
    }));
    canvas.fillPolygon(pts, '#CBD5E1');
    canvas.strokePolyline(pts, 0.75, '#94A3B8', { closed: true });
  }

  // Compute deterministic non-overlapping pin positions
  const pinR = 7.4;
  const minDist = 16.4;
  const placed = pins.map((p) => {
    const tx = lonToX(p.lon, x, w);
    const ty = latToY(p.lat, y, h);
    return {
      pin: p,
      tx,
      ty,
      px: clamp(tx, x + 10, x + w - 10),
      py: clamp(ty, y + 9, y + h - 9),
    };
  });

  for (let iter = 0; iter < 36; iter++) {
    for (let i = 0; i < placed.length; i++) {
      for (let j = i + 1; j < placed.length; j++) {
        const a = placed[i]!;
        const b = placed[j]!;
        let dx = b.px - a.px;
        let dy = b.py - a.py;
        let dist = Math.hypot(dx, dy);
        if (dist < minDist) {
          if (dist < 0.01) {
            dx = 1;
            dy = 0.4;
            dist = Math.hypot(dx, dy);
          }
          const push = (minDist - dist) * 0.52;
          const ux = dx / dist;
          const uy = dy / dist;
          a.px -= ux * push;
          a.py -= uy * push;
          b.px += ux * push;
          b.py += uy * push;
        }
      }
    }
    // Gently pull back toward true geographic point & clamp inside map frame
    for (const p of placed) {
      p.px += (p.tx - p.px) * 0.06;
      p.py += (p.ty - p.py) * 0.06;
      p.px = clamp(p.px, x + 10, x + w - 10);
      p.py = clamp(p.py, y + 9, y + h - 9);
    }
  }

  // Draw leader lines first where pin shifted > 5px
  for (const p of placed) {
    if (Math.hypot(p.px - p.tx, p.py - p.ty) > 5) {
      canvas.drawLine(p.tx, p.ty, p.px, p.py, 1.0, '#475569');
      canvas.fillCircle(p.tx, p.ty, 1.8, '#0F172A');
    }
  }

  // Draw numbered pins (rounded pill for 2-digit numbers so numerals never clip)
  for (const p of placed) {
    const col = REGION_STYLES[p.pin.region].color;
    const isTwoDigit = p.pin.num >= 10;
    if (isTwoDigit) {
      const pw = 18.4;
      const ph = 14.6;
      canvas.fillRoundedRect(p.px - pw * 0.5 - 1.1, p.py - ph * 0.5 - 1.1, pw + 2.2, ph + 2.2, 8.2, '#FFFFFF');
      canvas.fillRoundedRect(p.px - pw * 0.5, p.py - ph * 0.5, pw, ph, 7.2, col);
    } else {
      canvas.fillCircle(p.px, p.py, pinR + 1.1, '#FFFFFF');
      canvas.fillCircle(p.px, p.py, pinR, col);
    }
    const numStr = String(p.pin.num);
    const numSize = 11;
    canvas.drawText(numStr, p.px, p.py - numSize * 0.6, {
      font: sansFont,
      size: numSize,
      color: '#FFFFFF',
      bold: 0.04,
      align: 'center',
    });
  }

  // Crisp map frame + corner tag (11px)
  canvas.strokeRoundedRect(x + 0.5, y + 0.5, w - 1, h - 1, 4, 1.1, '#94A3B8');
  canvas.fillRoundedRect(x + 4, y + h - 16, 62, 13, 2, '#FFFFFF', 0.9);
  canvas.drawText('MAP 1–13', x + 7, y + h - 15.5, {
    font: sansFont,
    size: 11,
    color: '#334155',
    bold: 0.045,
  });

  canvas.popClip();
}

function lonToX(lon: number, x: number, w: number): number {
  return x + ((lon + 175) / 355) * w;
}

function latToY(lat: number, y: number, h: number): number {
  // Crop Antarctica (lat from +78 down to -58) so inhabited continents fill the map cleanly
  return y + ((78 - lat) / 136) * h;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

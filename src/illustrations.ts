import { Canvas2D, circlePoints, roundedRectPoints } from './canvas.ts';
import { TrueTypeFont } from './ttf.ts';
import type { IllustrationScene } from './news-data.ts';
import type { Point2D } from './ttf.ts';

/**
 * Bright, flat editorial vector illustration library drawn purely in code.
 * Unified ink color (#1E293B), consistent stroke weights, crisp rounded shapes,
 * and zero randomness for 100% deterministic rendering.
 */

const INK = '#1E293B';
const WHITE = '#FFFFFF';

export interface IllustrationContext {
  canvas: Canvas2D;
  sansFont: TrueTypeFont;
  x: number;
  y: number;
  w: number;
  h: number;
  scene: IllustrationScene;
  accent: string;
  statOverlay: string;
  isLead: boolean;
}

export function drawIllustration(ctx: IllustrationContext): void {
  const { canvas, x, y, w, h, scene, accent, statOverlay, sansFont, isLead } = ctx;

  canvas.pushClip(x, y, w, h);

  // Normalized coordinate helpers (design space 0..100 in X and 0..100 in Y)
  const sx = (u: number): number => x + (u / 100) * w;
  const sy = (v: number): number => y + (v / 100) * h;
  const sw = (du: number): number => (du / 100) * w;
  const sh = (dv: number): number => (dv / 100) * h;
  const strokeW = isLead ? 1.7 : 1.35;

  switch (scene) {
    case 'summit_treaty':
      drawSummitTreaty(canvas, x, y, w, h, sx, sy, sw, sh, strokeW, accent);
      break;
    case 'parliament_vote':
      drawParliamentVote(canvas, x, y, w, h, sx, sy, sw, sh, strokeW, accent);
      break;
    case 'central_bank':
      drawCentralBank(canvas, x, y, w, h, sx, sy, sw, sh, strokeW, accent);
      break;
    case 'conflict_strike':
      drawConflictStrike(canvas, x, y, w, h, sx, sy, sw, sh, strokeW, accent);
      break;
    case 'quake_storm':
      drawQuakeStorm(canvas, x, y, w, h, sx, sy, sw, sh, strokeW, accent);
      break;
    case 'energy_climate':
      drawEnergyClimate(canvas, x, y, w, h, sx, sy, sw, sh, strokeW, accent);
      break;
    case 'tech_ai_chip':
      drawTechAiChip(canvas, x, y, w, h, sx, sy, sw, sh, strokeW, accent);
      break;
    case 'space_launch':
      drawSpaceLaunch(canvas, x, y, w, h, sx, sy, sw, sh, strokeW, accent);
      break;
    case 'shipping_trade':
      drawShippingTrade(canvas, x, y, w, h, sx, sy, sw, sh, strokeW, accent);
      break;
    case 'court_verdict':
      drawCourtVerdict(canvas, x, y, w, h, sx, sy, sw, sh, strokeW, accent);
      break;
    case 'health_bio':
      drawHealthBio(canvas, x, y, w, h, sx, sy, sw, sh, strokeW, accent);
      break;
    case 'protest_civic':
      drawProtestCivic(canvas, x, y, w, h, sx, sy, sw, sh, strokeW, accent);
      break;
    case 'sports_culture':
      drawSportsCulture(canvas, x, y, w, h, sx, sy, sw, sh, strokeW, accent);
      break;
    case 'aviation_rail':
      drawAviationRail(canvas, x, y, w, h, sx, sy, sw, sh, strokeW, accent);
      break;
    case 'election_ballot':
      drawElectionBallot(canvas, x, y, w, h, sx, sy, sw, sh, strokeW, accent);
      break;
  }

  // Subtle dark editorial frame
  canvas.strokeRect(x, y, w, h, 1, '#CBD5E1');

  // Bold typographic stat overlay pill (crisp real TTF font, >=12px on cards, 16px on leads)
  drawStatOverlayBadge(canvas, sansFont, x, y, w, h, statOverlay, accent, isLead);

  canvas.popClip();
}

function drawStatOverlayBadge(
  canvas: Canvas2D,
  font: TrueTypeFont,
  x: number,
  y: number,
  w: number,
  h: number,
  label: string,
  accent: string,
  isLead: boolean,
): void {
  const fontSize = isLead ? 16 : 12.5;
  const bold = 0.04;
  const padX = isLead ? 9 : 6;
  const padY = isLead ? 4 : 3;
  const textW = font.measureText(label, fontSize, bold);
  const badgeW = Math.min(w - 10, textW + padX * 2 + 5);
  const badgeH = fontSize + padY * 2;
  const bx = x + 5;
  const by = y + h - badgeH - 5;

  // Crisp shadow + solid dark navy backing + left region accent stripe
  canvas.fillRoundedRect(bx + 1.5, by + 1.5, badgeW, badgeH, 3.5, '#0F172A', 0.35);
  canvas.fillRoundedRect(bx, by, badgeW, badgeH, 3.5, '#0F172A', 0.94);
  canvas.fillRoundedRect(bx, by, 4, badgeH, 2, accent, 1);

  const fitted = canvas.fitText(label, badgeW - padX * 2 - 4, { font, size: fontSize, color: WHITE, bold });
  canvas.drawText(fitted, bx + padX + 3, by + padY - 1.5, {
    font,
    size: fontSize,
    color: WHITE,
    bold,
  });
}

function fillSky(canvas: Canvas2D, x: number, y: number, w: number, h: number, top: string, bottom: string): void {
  const rect: Point2D[] = [
    { x, y },
    { x: x + w, y },
    { x: x + w, y: y + h },
    { x, y: y + h },
  ];
  canvas.fillLinearGradient([rect], x, y, x, y + h, [
    { offset: 0, color: top },
    { offset: 1, color: bottom },
  ]);
}

/** Unified flat-editorial stylized figure (head + torso + shoulders + optional accent tie/scarf). */
function drawPerson(
  canvas: Canvas2D,
  cx: number,
  baseY: number,
  scale: number,
  coatColor: string,
  skinColor: string,
  hairColor: string,
  strokeW: number,
): void {
  const headR = 5.2 * scale;
  const bodyW = 14 * scale;
  const bodyH = 17 * scale;
  // Torso
  canvas.fillRoundedRect(cx - bodyW / 2, baseY - bodyH, bodyW, bodyH, 5 * scale, coatColor);
  canvas.strokeRoundedRect(cx - bodyW / 2, baseY - bodyH, bodyW, bodyH, 5 * scale, strokeW, INK);
  // Shirt V
  canvas.fillPolygon(
    [
      { x: cx - 3 * scale, y: baseY - bodyH },
      { x: cx + 3 * scale, y: baseY - bodyH },
      { x: cx, y: baseY - bodyH + 7 * scale },
    ],
    WHITE,
  );
  // Head
  const headY = baseY - bodyH - headR - 1.5 * scale;
  canvas.fillCircle(cx, headY, headR, skinColor);
  // Hair cap
  canvas.fillEllipse(cx, headY - headR * 0.55, headR * 0.95, headR * 0.48, hairColor);
  canvas.strokeCircle(cx, headY, headR, strokeW, INK);
}

// 1. Diplomatic summit / peace talks
function drawSummitTreaty(
  canvas: Canvas2D,
  x: number,
  y: number,
  w: number,
  h: number,
  sx: (u: number) => number,
  sy: (v: number) => number,
  sw: (du: number) => number,
  sh: (dv: number) => number,
  strokeW: number,
  accent: string,
): void {
  fillSky(canvas, x, y, w, h, '#FEF3C7', '#FDE68A');
  // Architectural hall columns in background
  for (let i = 0; i < 5; i++) {
    const cx = sx(8 + i * 20);
    canvas.fillRect(cx, sy(6), sw(6), sh(72), '#FFFBEB', 0.7);
  }
  // Globe emblem centered behind delegates
  const gx = sx(52);
  const gy = sy(34);
  const gr = Math.min(sw(14), sh(22));
  canvas.fillCircle(gx, gy, gr, '#DBEAFE');
  canvas.strokeCircle(gx, gy, gr, strokeW, '#1D4ED8');
  canvas.strokePolyline(
    [
      { x: gx - gr, y: gy },
      { x: gx + gr, y: gy },
    ],
    1.1,
    '#1D4ED8',
  );
  canvas.strokePolyline(
    [
      { x: gx, y: gy - gr },
      { x: gx, y: gy + gr },
    ],
    1.1,
    '#1D4ED8',
  );

  // Two delegates facing across conference table
  const pScale = h / 110;
  drawPerson(canvas, sx(28), sy(72), pScale * 1.1, '#1E3A8A', '#F1C27D', '#1E293B', strokeW);
  drawPerson(canvas, sx(74), sy(72), pScale * 1.1, '#0F766E', '#C68642', '#334155', strokeW);

  // Small desk flags
  canvas.drawLine(sx(14), sy(72), sx(14), sy(46), strokeW, INK);
  canvas.fillRect(sx(14), sy(46), sw(9), sh(10), accent);
  canvas.strokeRect(sx(14), sy(46), sw(9), sh(10), 1, INK);

  canvas.drawLine(sx(88), sy(72), sx(88), sy(46), strokeW, INK);
  canvas.fillRect(sx(79), sy(46), sw(9), sh(10), '#0284C7');
  canvas.strokeRect(sx(79), sy(46), sw(9), sh(10), 1, INK);

  // Curved summit table
  canvas.fillRoundedRect(sx(10), sy(68), sw(82), sh(34), 8, '#92400E');
  canvas.strokeRoundedRect(sx(10), sy(68), sw(82), sh(34), 8, strokeW, INK);
  canvas.fillRoundedRect(sx(13), sy(70), sw(76), sh(10), 4, '#B45309');

  // Treaty document & golden seal at center of table
  canvas.fillPolygon(
    [
      { x: sx(44), y: sy(62) },
      { x: sx(60), y: sy(62) },
      { x: sx(63), y: sy(84) },
      { x: sx(41), y: sy(84) },
    ],
    WHITE,
  );
  canvas.strokePolyline(
    [
      { x: sx(44), y: sy(62) },
      { x: sx(60), y: sy(62) },
      { x: sx(63), y: sy(84) },
      { x: sx(41), y: sy(84) },
    ],
    strokeW,
    INK,
    { closed: true },
  );
  canvas.drawLine(sx(46), sy(68), sx(58), sy(68), 1.3, '#64748B');
  canvas.drawLine(sx(45), sy(73), sx(59), sy(73), 1.3, '#64748B');
  canvas.fillCircle(sx(56), sy(79), Math.min(sw(3.5), sh(5.5)), '#EF4444');
}

// 2. Parliament vote / legislative session
function drawParliamentVote(
  canvas: Canvas2D,
  x: number,
  y: number,
  w: number,
  h: number,
  sx: (u: number) => number,
  sy: (v: number) => number,
  sw: (du: number) => number,
  sh: (dv: number) => number,
  strokeW: number,
  accent: string,
): void {
  fillSky(canvas, x, y, w, h, '#E0F2FE', '#BAE6FD');
  // Sun / editorial disc
  canvas.fillCircle(sx(82), sy(24), Math.min(sw(9), sh(14)), '#FDE047');

  // Classical dome building
  canvas.fillEllipse(sx(50), sy(46), sw(20), sh(24), '#F8FAFC');
  canvas.strokePolyline(circlePoints(sx(50), sy(46), sw(20), sh(24), 24), strokeW, INK, { closed: true });
  canvas.drawLine(sx(50), sy(22), sx(50), sy(11), strokeW, INK);
  canvas.fillRect(sx(50), sy(11), sw(8), sh(7), accent);

  // Pediment & columns
  canvas.fillRect(sx(20), sy(46), sw(60), sh(36), WHITE);
  canvas.strokeRect(sx(20), sy(46), sw(60), sh(36), strokeW, INK);
  canvas.fillPolygon(
    [
      { x: sx(17), y: sy(46) },
      { x: sx(50), y: sy(32) },
      { x: sx(83), y: sy(46) },
    ],
    '#E2E8F0',
  );
  canvas.strokePolyline(
    [
      { x: sx(17), y: sy(46) },
      { x: sx(50), y: sy(32) },
      { x: sx(83), y: sy(46) },
    ],
    strokeW,
    INK,
    { closed: true },
  );

  for (let i = 0; i < 6; i++) {
    const cx = sx(25 + i * 9.5);
    canvas.fillRect(cx, sy(50), sw(4.2), sh(28), '#CBD5E1');
    canvas.strokeRect(cx, sy(50), sw(4.2), sh(28), 1, INK);
  }

  // Hemicycle vote bar at bottom right
  canvas.fillRect(sx(0), sy(82), sw(100), sh(18), '#0F766E', 0.16);
  canvas.fillRoundedRect(sx(52), sy(72), sw(42), sh(18), 4, WHITE);
  canvas.strokeRoundedRect(sx(52), sy(72), sw(42), sh(18), 4, strokeW, INK);
  canvas.fillRoundedRect(sx(54), sy(75), sw(24), sh(12), 2.5, '#10B981');
  canvas.fillRoundedRect(sx(79), sy(75), sw(13), sh(12), 2.5, '#EF4444');
}

// 3. Central bank / economy / rates
function drawCentralBank(
  canvas: Canvas2D,
  x: number,
  y: number,
  w: number,
  h: number,
  sx: (u: number) => number,
  sy: (v: number) => number,
  sw: (du: number) => number,
  sh: (dv: number) => number,
  strokeW: number,
  accent: string,
): void {
  fillSky(canvas, x, y, w, h, '#EFF6FF', '#DBEAFE');
  // Subtle chart grid
  for (let g = 1; g <= 4; g++) {
    canvas.drawLine(sx(6), sy(g * 18), sx(94), sy(g * 18), 1, '#BFDBFE');
  }
  // Bar columns rising
  const bars = [26, 36, 32, 48, 44, 58, 52];
  for (let i = 0; i < bars.length; i++) {
    const bh = bars[i]!;
    const bx = sx(10 + i * 11.5);
    const col = i >= 5 ? accent : '#93C5FD';
    canvas.fillRoundedRect(bx, sy(88 - bh), sw(8), sh(bh), 2.5, col);
    canvas.strokeRoundedRect(bx, sy(88 - bh), sw(8), sh(bh), 2.5, 1.1, INK);
  }
  // Crisp trend line + circular markers
  const pts: Point2D[] = [
    { x: sx(14), y: sy(58) },
    { x: sx(28), y: sy(48) },
    { x: sx(42), y: sy(53) },
    { x: sx(58), y: sy(32) },
    { x: sx(74), y: sy(37) },
    { x: sx(89), y: sy(20) },
  ];
  canvas.strokePolyline(pts, strokeW * 1.4, '#DC2626');
  for (const pt of pts) {
    canvas.fillCircle(pt.x, pt.y, isLeadRadius(h, 3.6), WHITE);
    canvas.strokeCircle(pt.x, pt.y, isLeadRadius(h, 3.6), 1.5, '#DC2626');
  }
  // Golden currency disc top-left
  const cx = sx(20);
  const cy = sy(24);
  const cr = Math.min(sw(9), sh(15));
  canvas.fillCircle(cx, cy, cr, '#FBBF24');
  canvas.strokeCircle(cx, cy, cr, strokeW, INK);
  canvas.strokeCircle(cx, cy, cr * 0.72, 1.1, '#B45309');
}

// 4. Conflict / grid repair / humanitarian strike
function drawConflictStrike(
  canvas: Canvas2D,
  x: number,
  y: number,
  w: number,
  h: number,
  sx: (u: number) => number,
  sy: (v: number) => number,
  sw: (du: number) => number,
  sh: (dv: number) => number,
  strokeW: number,
  accent: string,
): void {
  fillSky(canvas, x, y, w, h, '#334155', '#64748B');
  // Warm amber horizon glow
  canvas.fillEllipse(sx(62), sy(74), sw(34), sh(24), '#F97316', 0.45);
  // City skyline silhouette
  const bldgs: Array<[number, number, number]> = [
    [6, 13, 38],
    [21, 16, 52],
    [39, 12, 34],
    [53, 18, 46],
    [73, 14, 40],
    [88, 10, 30],
  ];
  for (const [bx, bw, bh] of bldgs) {
    canvas.fillRect(sx(bx), sy(92 - bh), sw(bw), sh(bh), '#1E293B');
    // Lit windows
    for (let wy = 92 - bh + 7; wy < 82; wy += 10) {
      canvas.fillRect(sx(bx + 3), sy(wy), sw(3), sh(4), '#FDE047', 0.85);
      if (bw > 13) canvas.fillRect(sx(bx + 9), sy(wy), sw(3), sh(4), '#FDE047', 0.65);
    }
  }
  // Power pylon silhouette + warning lightning flash
  canvas.strokePolyline(
    [
      { x: sx(62), y: sy(22) },
      { x: sx(56), y: sy(44) },
      { x: sx(64), y: sy(44) },
      { x: sx(58), y: sy(66) },
    ],
    strokeW * 1.4,
    '#FACC15',
  );
  // Smoke plumes (clean flat editorial circles)
  canvas.fillCircle(sx(44), sy(34), Math.min(sw(8), sh(12)), '#CBD5E1', 0.78);
  canvas.fillCircle(sx(51), sy(26), Math.min(sw(9.5), sh(14)), '#E2E8F0', 0.75);
  canvas.fillCircle(sx(38), sy(42), Math.min(sw(6), sh(9)), '#94A3B8', 0.7);
  // Alert beacon stripe
  canvas.fillRect(sx(0), sy(88), sw(100), sh(12), accent, 0.85);
}

// 5. Earthquake / storm / tsunami
function drawQuakeStorm(
  canvas: Canvas2D,
  x: number,
  y: number,
  w: number,
  h: number,
  sx: (u: number) => number,
  sy: (v: number) => number,
  sw: (du: number) => number,
  sh: (dv: number) => number,
  strokeW: number,
  accent: string,
): void {
  fillSky(canvas, x, y, w, h, '#FEF2F2', '#FED7AA');
  // Concentric epicenter rings
  const ex = sx(66);
  const ey = sy(56);
  for (const r of [24, 17, 10]) {
    canvas.strokeCircle(ex, ey, Math.min(sw(r), sh(r * 1.35)), strokeW, '#DC2626', 0.65);
  }
  canvas.fillCircle(ex, ey, Math.min(sw(4.5), sh(6.5)), '#DC2626');

  // Coastal wave band
  canvas.fillPolygon(
    [
      { x: sx(0), y: sy(72) },
      { x: sx(22), y: sy(64) },
      { x: sx(44), y: sy(72) },
      { x: sx(68), y: sy(63) },
      { x: sx(100), y: sy(70) },
      { x: sx(100), y: sy(100) },
      { x: sx(0), y: sy(100) },
    ],
    '#0284C7',
  );
  // Seismograph spike across top
  const wave: Point2D[] = [
    { x: sx(4), y: sy(32) },
    { x: sx(18), y: sy(32) },
    { x: sx(24), y: sy(14) },
    { x: sx(30), y: sy(52) },
    { x: sx(36), y: sy(18) },
    { x: sx(42), y: sy(46) },
    { x: sx(48), y: sy(28) },
    { x: sx(54), y: sy(32) },
    { x: sx(94), y: sy(32) },
  ];
  canvas.strokePolyline(wave, strokeW * 1.4, accent);
}

// 6. Energy / climate / renewables
function drawEnergyClimate(
  canvas: Canvas2D,
  x: number,
  y: number,
  w: number,
  h: number,
  sx: (u: number) => number,
  sy: (v: number) => number,
  sw: (du: number) => number,
  sh: (dv: number) => number,
  strokeW: number,
  accent: string,
): void {
  fillSky(canvas, x, y, w, h, '#E0F2FE', '#FEF9C3');
  // Bright sun
  canvas.fillCircle(sx(80), sy(24), Math.min(sw(10), sh(16)), '#FACC15');
  canvas.strokeCircle(sx(80), sy(24), Math.min(sw(10), sh(16)), strokeW, '#CA8A04');

  // Rolling green hills
  canvas.fillEllipse(sx(30), sy(92), sw(44), sh(30), '#10B981');
  canvas.fillEllipse(sx(76), sy(95), sw(42), sh(26), '#059669');

  // Wind turbines (2 crisp towers)
  const drawTurbine = (tx: number, ty: number, r: number): void => {
    canvas.drawLine(tx, ty, tx, sy(80), strokeW * 1.3, INK);
    for (let k = 0; k < 3; k++) {
      const ang = -Math.PI / 2 + (k * 2 * Math.PI) / 3 + 0.25;
      canvas.drawLine(tx, ty, tx + Math.cos(ang) * r, ty + Math.sin(ang) * r, strokeW * 1.3, WHITE);
      canvas.drawLine(tx, ty, tx + Math.cos(ang) * r, ty + Math.sin(ang) * r, strokeW * 0.85, INK);
    }
    canvas.fillCircle(tx, ty, 3, accent);
  };
  drawTurbine(sx(26), sy(36), Math.min(sw(13), sh(22)));
  drawTurbine(sx(50), sy(46), Math.min(sw(10), sh(17)));

  // Solar panel array bottom right
  canvas.fillPolygon(
    [
      { x: sx(62), y: sy(62) },
      { x: sx(92), y: sy(62) },
      { x: sx(87), y: sy(84) },
      { x: sx(57), y: sy(84) },
    ],
    '#1D4ED8',
  );
  canvas.strokePolyline(
    [
      { x: sx(62), y: sy(62) },
      { x: sx(92), y: sy(62) },
      { x: sx(87), y: sy(84) },
      { x: sx(57), y: sy(84) },
    ],
    strokeW,
    INK,
    { closed: true },
  );
  canvas.drawLine(sx(72), sy(62), sx(67), sy(84), 1, '#93C5FD');
  canvas.drawLine(sx(82), sy(62), sx(77), sy(84), 1, '#93C5FD');
  canvas.drawLine(sx(59.5), sy(73), sx(89.5), sy(73), 1, '#93C5FD');
}

// 7. Tech / AI / Semiconductor wafer
function drawTechAiChip(
  canvas: Canvas2D,
  x: number,
  y: number,
  w: number,
  h: number,
  sx: (u: number) => number,
  sy: (v: number) => number,
  sw: (du: number) => number,
  sh: (dv: number) => number,
  strokeW: number,
  accent: string,
): void {
  fillSky(canvas, x, y, w, h, '#0F172A', '#1E3A8A');
  // Circuit traces
  const traceY = [22, 38, 54, 70];
  for (const ty of traceY) {
    canvas.drawLine(sx(8), sy(ty), sx(92), sy(ty), 1.1, '#38BDF8', 0.45);
    canvas.fillCircle(sx(12), sy(ty), 2.3, '#38BDF8');
    canvas.fillCircle(sx(88), sy(ty), 2.3, '#38BDF8');
  }
  // Silicon die square in center
  const cw = sw(34);
  const ch = sh(52);
  const cx = sx(33);
  const cy = sy(20);
  // Gold pins
  for (let i = 0; i < 4; i++) {
    const px = cx + ((i + 0.5) * cw) / 4;
    canvas.drawLine(px, cy - 6, px, cy + ch + 6, 2, '#FBBF24');
    const py = cy + ((i + 0.5) * ch) / 4;
    canvas.drawLine(cx - 7, py, cx + cw + 7, py, 2, '#FBBF24');
  }
  canvas.fillRoundedRect(cx, cy, cw, ch, 4, '#1E293B');
  canvas.strokeRoundedRect(cx, cy, cw, ch, 4, strokeW, '#38BDF8');
  // Inner core
  canvas.fillRoundedRect(cx + cw * 0.22, cy + ch * 0.22, cw * 0.56, ch * 0.56, 3, accent);
  canvas.fillRoundedRect(cx + cw * 0.36, cy + ch * 0.36, cw * 0.28, ch * 0.28, 2, '#FDE047');
}

// 8. Space launch / satellite
function drawSpaceLaunch(
  canvas: Canvas2D,
  x: number,
  y: number,
  w: number,
  h: number,
  sx: (u: number) => number,
  sy: (v: number) => number,
  sw: (du: number) => number,
  sh: (dv: number) => number,
  strokeW: number,
  accent: string,
): void {
  fillSky(canvas, x, y, w, h, '#0F172A', '#1E40AF');
  // Stars (deterministic positions)
  const stars: Array<[number, number]> = [
    [14, 18], [26, 32], [40, 14], [76, 20], [88, 36], [66, 12], [20, 56],
  ];
  for (const [ux, uy] of stars) {
    canvas.fillCircle(sx(ux), sy(uy), 1.6, '#FEF08A');
  }
  // Earth horizon arc
  canvas.fillEllipse(sx(50), sy(118), sw(66), sh(46), '#0EA5E9');
  canvas.fillEllipse(sx(50), sy(122), sw(62), sh(42), '#0284C7');

  // Orbital trajectory arc
  canvas.drawDashedLine(sx(18), sy(64), sx(84), sy(26), 1.3, '#93C5FD', 4, 3);

  // Rocket body tilted slightly upward-right
  const rx = sx(52);
  const ry = sy(44);
  canvas.fillPolygon(
    [
      { x: rx - 7, y: ry + 14 },
      { x: rx + 12, y: ry - 16 },
      { x: rx + 21, y: ry - 18 },
      { x: rx + 18, y: ry - 8 },
      { x: rx - 1, y: ry + 20 },
    ],
    WHITE,
  );
  canvas.strokePolyline(
    [
      { x: rx - 7, y: ry + 14 },
      { x: rx + 12, y: ry - 16 },
      { x: rx + 21, y: ry - 18 },
      { x: rx + 18, y: ry - 8 },
      { x: rx - 1, y: ry + 20 },
    ],
    strokeW,
    INK,
    { closed: true },
  );
  // Exhaust flame
  canvas.fillPolygon(
    [
      { x: rx - 7, y: ry + 14 },
      { x: rx - 1, y: ry + 20 },
      { x: rx - 16, y: ry + 28 },
    ],
    '#F97316',
  );
  canvas.fillCircle(rx + 9, ry - 6, 2.8, accent);
}

// 9. Maritime shipping / trade
function drawShippingTrade(
  canvas: Canvas2D,
  x: number,
  y: number,
  w: number,
  h: number,
  sx: (u: number) => number,
  sy: (v: number) => number,
  sw: (du: number) => number,
  sh: (dv: number) => number,
  strokeW: number,
  accent: string,
): void {
  fillSky(canvas, x, y, w, h, '#E0F2FE', '#BAE6FD');
  // Ocean
  canvas.fillRect(sx(0), sy(68), sw(100), sh(32), '#0284C7');
  canvas.drawLine(sx(6), sy(78), sx(38), sy(78), 1.4, '#7DD3FC');
  canvas.drawLine(sx(58), sy(84), sx(90), sy(84), 1.4, '#7DD3FC');

  // Container ship hull
  canvas.fillPolygon(
    [
      { x: sx(12), y: sy(58) },
      { x: sx(88), y: sy(58) },
      { x: sx(82), y: sy(73) },
      { x: sx(18), y: sy(73) },
    ],
    '#1E293B',
  );
  canvas.fillRect(sx(16), sy(67), sw(68), sh(6), '#DC2626');
  // Bridge superstructure
  canvas.fillRect(sx(70), sy(34), sw(11), sh(24), WHITE);
  canvas.strokeRect(sx(70), sy(34), sw(11), sh(24), strokeW, INK);
  canvas.fillRect(sx(72), sy(38), sw(7), sh(5), '#0EA5E9');
  // Stacked containers
  const colors = [accent, '#F59E0B', '#10B981', '#2563EB', '#EF4444'];
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 4; col++) {
      const bx = sx(19 + col * 12);
      const by = sy(46 - row * 12);
      canvas.fillRect(bx, by, sw(11), sh(11), colors[(row * 3 + col) % colors.length]!);
      canvas.strokeRect(bx, by, sw(11), sh(11), 1, INK);
    }
  }
}

// 10. Court / verdict / justice
function drawCourtVerdict(
  canvas: Canvas2D,
  x: number,
  y: number,
  w: number,
  h: number,
  sx: (u: number) => number,
  sy: (v: number) => number,
  sw: (du: number) => number,
  sh: (dv: number) => number,
  strokeW: number,
  accent: string,
): void {
  fillSky(canvas, x, y, w, h, '#EEF2FF', '#E0E7FF');
  // Marble pillar backdrop
  canvas.fillRect(sx(12), sy(8), sw(76), sh(66), '#F8FAFC', 0.85);
  canvas.strokeRect(sx(12), sy(8), sw(76), sh(66), 1, '#CBD5E1');
  // Balance scale center column positioned cleanly above bottom-left badge
  canvas.drawLine(sx(50), sy(14), sx(50), sy(64), strokeW * 1.4, INK);
  canvas.fillRoundedRect(sx(38), sy(60), sw(24), sh(7), 3, accent);
  canvas.strokeRoundedRect(sx(38), sy(60), sw(24), sh(7), 3, strokeW, INK);
  // Beam
  canvas.drawLine(sx(24), sy(24), sx(76), sy(24), strokeW * 1.4, INK);
  canvas.fillCircle(sx(50), sy(24), 4, '#F59E0B');
  // Scale pans
  const drawPan = (px: number, py: number): void => {
    canvas.drawLine(px, sy(24), px - sw(8), py, 1.1, INK);
    canvas.drawLine(px, sy(24), px + sw(8), py, 1.1, INK);
    canvas.fillPolygon(
      [
        { x: px - sw(10), y: py },
        { x: px + sw(10), y: py },
        { x: px + sw(7), y: py + sh(9) },
        { x: px - sw(7), y: py + sh(9) },
      ],
      '#F59E0B',
    );
    canvas.strokePolyline(
      [
        { x: px - sw(10), y: py },
        { x: px + sw(10), y: py },
        { x: px + sw(7), y: py + sh(9) },
        { x: px - sw(7), y: py + sh(9) },
      ],
      strokeW,
      INK,
      { closed: true },
    );
  };
  drawPan(sx(27), sy(44));
  drawPan(sx(73), sy(40));
}

// 11. Public health / vaccine / bio
function drawHealthBio(
  canvas: Canvas2D,
  x: number,
  y: number,
  w: number,
  h: number,
  sx: (u: number) => number,
  sy: (v: number) => number,
  sw: (du: number) => number,
  sh: (dv: number) => number,
  strokeW: number,
  accent: string,
): void {
  fillSky(canvas, x, y, w, h, '#ECFDF5', '#D1FAE5');
  // Shield / medical cross
  canvas.fillRoundedRect(sx(18), sy(18), sw(28), sh(50), 8, WHITE);
  canvas.strokeRoundedRect(sx(18), sy(18), sw(28), sh(50), 8, strokeW, '#059669');
  canvas.fillRect(sx(29), sy(28), sw(6), sh(30), '#EF4444');
  canvas.fillRect(sx(23), sy(39), sw(18), sh(8), '#EF4444');
  // Vaccine vial on right
  canvas.fillRoundedRect(sx(58), sy(26), sw(20), sh(46), 4, WHITE);
  canvas.fillRect(sx(59), sy(48), sw(18), sh(23), accent, 0.78);
  canvas.strokeRoundedRect(sx(58), sy(26), sw(20), sh(46), 4, strokeW, INK);
  canvas.fillRoundedRect(sx(61), sy(16), sw(14), sh(10), 2, '#94A3B8');
  canvas.strokeRoundedRect(sx(61), sy(16), sw(14), sh(10), 2, strokeW, INK);
  // Measurement ticks
  for (let i = 0; i < 3; i++) {
    canvas.drawLine(sx(60), sy(36 + i * 10), sx(66), sy(36 + i * 10), 1.2, INK);
  }
}

// 12. Civic protest / labor rally
function drawProtestCivic(
  canvas: Canvas2D,
  x: number,
  y: number,
  w: number,
  h: number,
  sx: (u: number) => number,
  sy: (v: number) => number,
  sw: (du: number) => number,
  sh: (dv: number) => number,
  strokeW: number,
  accent: string,
): void {
  fillSky(canvas, x, y, w, h, '#FEF3C7', '#FDE68A');
  // Placards held aloft
  const signs: Array<[number, number, string]> = [
    [16, 18, accent],
    [42, 12, '#0284C7'],
    [68, 20, '#DC2626'],
  ];
  for (const [ux, uy, col] of signs) {
    canvas.drawLine(sx(ux + 8), sy(uy + 20), sx(ux + 8), sy(64), strokeW, INK);
    canvas.fillRoundedRect(sx(ux), sy(uy), sw(18), sh(20), 2.5, col);
    canvas.strokeRoundedRect(sx(ux), sy(uy), sw(18), sh(20), 2.5, strokeW, INK);
    canvas.drawLine(sx(ux + 3), sy(uy + 8), sx(ux + 15), sy(uy + 8), 1.5, WHITE);
    canvas.drawLine(sx(ux + 3), sy(uy + 14), sx(ux + 12), sy(uy + 14), 1.5, WHITE);
  }
  const pScale = h / 115;
  drawPerson(canvas, sx(24), sy(88), pScale, '#1D4ED8', '#F1C27D', '#1E293B', strokeW);
  drawPerson(canvas, sx(50), sy(88), pScale, '#0F766E', '#C68642', '#0F172A', strokeW);
  drawPerson(canvas, sx(76), sy(88), pScale, '#B91C1C', '#E0AC69', '#334155', strokeW);
}

// 13. Sports / culture
function drawSportsCulture(
  canvas: Canvas2D,
  x: number,
  y: number,
  w: number,
  h: number,
  sx: (u: number) => number,
  sy: (v: number) => number,
  sw: (du: number) => number,
  sh: (dv: number) => number,
  strokeW: number,
  accent: string,
): void {
  fillSky(canvas, x, y, w, h, '#064E3B', '#047857');
  // Floodlight beams
  canvas.fillPolygon(
    [
      { x: sx(10), y: sy(10) },
      { x: sx(44), y: sy(90) },
      { x: sx(22), y: sy(90) },
    ],
    '#FEF08A',
    0.2,
  );
  canvas.fillPolygon(
    [
      { x: sx(90), y: sy(10) },
      { x: sx(78), y: sy(90) },
      { x: sx(56), y: sy(90) },
    ],
    '#FEF08A',
    0.2,
  );
  // Golden trophy cup
  canvas.fillPolygon(
    [
      { x: sx(36), y: sy(22) },
      { x: sx(64), y: sy(22) },
      { x: sx(58), y: sy(52) },
      { x: sx(42), y: sy(52) },
    ],
    '#FBBF24',
  );
  canvas.strokePolyline(
    [
      { x: sx(36), y: sy(22) },
      { x: sx(64), y: sy(22) },
      { x: sx(58), y: sy(52) },
      { x: sx(42), y: sy(52) },
    ],
    strokeW,
    INK,
    { closed: true },
  );
  canvas.fillRect(sx(47), sy(52), sw(6), sh(16), '#F59E0B');
  canvas.fillRoundedRect(sx(36), sy(68), sw(28), sh(12), 3, accent);
  canvas.strokeRoundedRect(sx(36), sy(68), sw(28), sh(12), 3, strokeW, INK);
}

// 14. Aviation / high-speed rail
function drawAviationRail(
  canvas: Canvas2D,
  x: number,
  y: number,
  w: number,
  h: number,
  sx: (u: number) => number,
  sy: (v: number) => number,
  sw: (du: number) => number,
  sh: (dv: number) => number,
  strokeW: number,
  accent: string,
): void {
  fillSky(canvas, x, y, w, h, '#FFE4E6', '#FEF3C7');
  // Viaduct bridge arches
  canvas.fillRect(sx(0), sy(64), sw(100), sh(10), '#94A3B8');
  for (let i = 0; i < 4; i++) {
    canvas.fillRect(sx(12 + i * 24), sy(74), sw(7), sh(26), '#64748B');
  }
  // Sleek high-speed bullet train nose
  canvas.fillPolygon(
    [
      { x: sx(8), y: sy(40) },
      { x: sx(66), y: sy(40) },
      { x: sx(88), y: sy(54) },
      { x: sx(88), y: sy(64) },
      { x: sx(8), y: sy(64) },
    ],
    WHITE,
  );
  canvas.strokePolyline(
    [
      { x: sx(8), y: sy(40) },
      { x: sx(66), y: sy(40) },
      { x: sx(88), y: sy(54) },
      { x: sx(88), y: sy(64) },
      { x: sx(8), y: sy(64) },
    ],
    strokeW,
    INK,
    { closed: true },
  );
  // Racing stripe + cockpit window
  canvas.fillRect(sx(8), sy(55), sw(78), sh(5), accent);
  canvas.fillPolygon(
    [
      { x: sx(60), y: sy(43) },
      { x: sx(70), y: sy(43) },
      { x: sx(79), y: sy(51) },
      { x: sx(60), y: sy(51) },
    ],
    '#0F172A',
  );
  for (let i = 0; i < 4; i++) {
    canvas.fillRoundedRect(sx(14 + i * 11), sy(44), sw(8), sh(7), 2, '#38BDF8');
  }
}

// 15. Election / referendum ballot
function drawElectionBallot(
  canvas: Canvas2D,
  x: number,
  y: number,
  w: number,
  h: number,
  sx: (u: number) => number,
  sy: (v: number) => number,
  sw: (du: number) => number,
  sh: (dv: number) => number,
  strokeW: number,
  accent: string,
): void {
  fillSky(canvas, x, y, w, h, '#FAF5FF', '#E9D5FF');
  // Ballot box
  canvas.fillRoundedRect(sx(22), sy(46), sw(56), sh(42), 5, accent);
  canvas.strokeRoundedRect(sx(22), sy(46), sw(56), sh(42), 5, strokeW, INK);
  canvas.fillRect(sx(34), sy(50), sw(32), sh(5), '#0F172A');
  // Crisp white ballot card entering slot
  canvas.fillPolygon(
    [
      { x: sx(38), y: sy(14) },
      { x: sx(64), y: sy(14) },
      { x: sx(62), y: sy(52) },
      { x: sx(36), y: sy(52) },
    ],
    WHITE,
  );
  canvas.strokePolyline(
    [
      { x: sx(38), y: sy(14) },
      { x: sx(64), y: sy(14) },
      { x: sx(62), y: sy(52) },
      { x: sx(36), y: sy(52) },
    ],
    strokeW,
    INK,
    { closed: true },
  );
  // Bold green checkmark on ballot
  canvas.strokePolyline(
    [
      { x: sx(44), y: sy(32) },
      { x: sx(49), y: sy(39) },
      { x: sx(58), y: sy(24) },
    ],
    strokeW * 1.8,
    '#10B981',
  );
}

function isLeadRadius(h: number, r: number): number {
  return h > 110 ? r : r * 0.8;
}

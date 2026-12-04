import { Canvas2D, circlePoints } from './canvas.ts';
import { TrueTypeFont } from './ttf.ts';
import type { IllustrationScene } from './news-data.ts';
import type { Point2D } from './ttf.ts';

/**
 * Bright, flat editorial vector illustration library drawn purely in code.
 * All 13 scenes are tailored to Thursday 3 December 2026 stories with unified
 * ink (#1E293B), consistent stroke weights, crisp rounded shapes, and zero
 * randomness for 100% byte-deterministic rendering.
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
  const strokeW = isLead ? 1.65 : 1.3;

  switch (scene) {
    case 'kyiv_strike_diplomacy':
      drawKyivStrikeDiplomacy(canvas, x, y, w, h, sx, sy, sw, sh, strokeW, accent);
      break;
    case 'senate_chip_hearing':
      drawSenateChipHearing(canvas, x, y, w, h, sx, sy, sw, sh, strokeW, accent);
      break;
    case 'mideast_gaza_riyadh':
      drawMideastGazaRiyadh(canvas, x, y, w, h, sx, sy, sw, sh, strokeW, accent);
      break;
    case 'crypto_quantum_drop':
      drawCryptoQuantumDrop(canvas, x, y, w, h, sx, sy, sw, sh, strokeW, accent);
      break;
    case 'france_haiti_vote':
      drawFranceHaitiVote(canvas, x, y, w, h, sx, sy, sw, sh, strokeW, accent);
      break;
    case 'court_verdict':
      drawCourtVerdict(canvas, x, y, w, h, sx, sy, sw, sh, strokeW, accent);
      break;
    case 'nepal_flood_toll':
      drawNepalFloodToll(canvas, x, y, w, h, sx, sy, sw, sh, strokeW, accent);
      break;
    case 'venezuela_return':
      drawVenezuelaReturn(canvas, x, y, w, h, sx, sy, sw, sh, strokeW, accent);
      break;
    case 'canada_parliament':
      drawCanadaParliament(canvas, x, y, w, h, sx, sy, sw, sh, strokeW, accent);
      break;
    case 'sudan_quad_exit':
      drawSudanQuadExit(canvas, x, y, w, h, sx, sy, sw, sh, strokeW, accent);
      break;
    case 'uk_bbc_review':
      drawUkBbcReview(canvas, x, y, w, h, sx, sy, sw, sh, strokeW, accent);
      break;
    case 'shipping_trade':
      drawShippingTrade(canvas, x, y, w, h, sx, sy, sw, sh, strokeW, accent);
      break;
    case 'space_flyby':
      drawSpaceFlyby(canvas, x, y, w, h, sx, sy, sw, sh, strokeW, accent);
      break;
  }

  // Crisp editorial border
  canvas.strokeRect(x, y, w, h, 1, '#CBD5E1');

  // Bold typographic stat overlay pill (real TTF font, >=12.5px on cards, 15.5px on leads)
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
  const fontSize = isLead ? 15.5 : 12.5;
  const bold = 0.04;
  const padX = isLead ? 8.5 : 6;
  const padY = isLead ? 3.8 : 2.8;
  const textW = font.measureText(label, fontSize, bold);
  const badgeW = Math.min(w - 10, textW + padX * 2 + 5);
  const badgeH = fontSize + padY * 2;
  const bx = x + 5;
  const by = y + h - badgeH - 5;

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
  const headR = 5.0 * scale;
  const bodyW = 13.5 * scale;
  const bodyH = 16.5 * scale;
  canvas.fillRoundedRect(cx - bodyW / 2, baseY - bodyH, bodyW, bodyH, 5 * scale, coatColor);
  canvas.strokeRoundedRect(cx - bodyW / 2, baseY - bodyH, bodyW, bodyH, 5 * scale, strokeW, INK);
  canvas.fillPolygon(
    [
      { x: cx - 2.8 * scale, y: baseY - bodyH },
      { x: cx + 2.8 * scale, y: baseY - bodyH },
      { x: cx, y: baseY - bodyH + 6.5 * scale },
    ],
    WHITE,
  );
  const headY = baseY - bodyH - headR - 1.4 * scale;
  canvas.fillCircle(cx, headY, headR, skinColor);
  canvas.fillEllipse(cx, headY - headR * 0.55, headR * 0.95, headR * 0.48, hairColor);
  canvas.strokeCircle(cx, headY, headR, strokeW, INK);
}

// 1. LEAD 1 — Kyiv Obolon mall strike & Berlin summons Russian envoy
function drawKyivStrikeDiplomacy(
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
  fillSky(canvas, x, y, w, h, '#1E293B', '#475569');
  // Warm impact glow behind Obolon mall
  canvas.fillEllipse(sx(38), sy(64), sw(28), sh(30), '#EA580C', 0.45);
  canvas.fillEllipse(sx(38), sy(64), sw(16), sh(18), '#FACC15', 0.5);

  // Background Kyiv apartment blocks
  const blocks: Array<[number, number, number]> = [
    [4, 12, 46],
    [18, 10, 38],
    [60, 11, 42],
    [86, 10, 36],
  ];
  for (const [bx, bw, bh] of blocks) {
    canvas.fillRect(sx(bx), sy(90 - bh), sw(bw), sh(bh), '#0F172A');
    for (let wy = 90 - bh + 7; wy < 82; wy += 9) {
      canvas.fillRect(sx(bx + 2.5), sy(wy), sw(2.5), sh(3.5), '#FDE047', 0.65);
      canvas.fillRect(sx(bx + 6.2), sy(wy), sw(2.5), sh(3.5), '#FDE047', 0.45);
    }
  }

  // Obolon glass-atrium shopping center
  canvas.fillRoundedRect(sx(24), sy(48), sw(32), sh(42), 3, '#334155');
  canvas.strokeRoundedRect(sx(24), sy(48), sw(32), sh(42), 3, strokeW, '#0F172A');
  // Curved glass canopy roof with breach notch
  canvas.fillRect(sx(27), sy(55), sw(26), sh(18), '#7DD3FC', 0.8);
  canvas.drawLine(sx(35), sy(55), sx(35), sy(73), 1.1, INK);
  canvas.drawLine(sx(44), sy(55), sx(44), sy(73), 1.1, INK);
  canvas.drawLine(sx(27), sy(64), sx(53), sy(64), 1.1, INK);
  // Impact starburst on roof
  canvas.fillPolygon(
    [
      { x: sx(38), y: sy(32) },
      { x: sx(42), y: sy(44) },
      { x: sx(50), y: sy(41) },
      { x: sx(44), y: sy(50) },
      { x: sx(36), y: sy(54) },
      { x: sx(31), y: sy(46) },
      { x: sx(27), y: sy(42) },
      { x: sx(35), y: sy(43) },
    ],
    '#F97316',
  );
  // Stylized rising smoke plumes
  canvas.fillCircle(sx(43), sy(26), Math.min(sw(7), sh(11)), '#CBD5E1', 0.84);
  canvas.fillCircle(sx(50), sy(18), Math.min(sw(8.5), sh(13)), '#E2E8F0', 0.8);
  canvas.fillCircle(sx(36), sy(33), Math.min(sw(5.5), sh(8.5)), '#94A3B8', 0.78);

  // Diplomatic summons dossier card (upper-right) with German tricolor band
  const dx = sx(66);
  const dy = sy(14);
  const dw = sw(26);
  const dh = sh(58);
  canvas.fillRoundedRect(dx, dy, dw, dh, 4, WHITE);
  canvas.strokeRoundedRect(dx, dy, dw, dh, 4, strokeW, INK);
  // Black-red-gold German diplomatic header bars
  canvas.fillRect(dx + 2, dy + 2, dw - 4, sh(5), '#0F172A');
  canvas.fillRect(dx + 2, dy + 2 + sh(5), dw - 4, sh(5), '#DC2626');
  canvas.fillRect(dx + 2, dy + 2 + sh(10), dw - 4, sh(5), '#FACC15');
  // Summons text lines & crimson wax seal
  canvas.drawLine(dx + 6, dy + sh(25), dx + dw - 6, dy + sh(25), 1.4, '#475569');
  canvas.drawLine(dx + 6, dy + sh(33), dx + dw - 9, dy + sh(33), 1.4, '#64748B');
  canvas.drawLine(dx + 6, dy + sh(41), dx + dw - 12, dy + sh(41), 1.4, '#64748B');
  canvas.fillCircle(dx + dw - 11, dy + dh - 11, Math.min(sw(4), sh(6)), '#DC2626');
  canvas.strokeCircle(dx + dw - 11, dy + dh - 11, Math.min(sw(4), sh(6)), 1.1, INK);

  // Ground stripe
  canvas.fillRect(sx(0), sy(89), sw(100), sh(11), accent, 0.9);
}

// 2. LEAD 2 — Nvidia CEO Jensen Huang testifies before US Senate Banking on China AI chips
function drawSenateChipHearing(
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
  // Senate chamber architectural panels
  for (let i = 0; i < 5; i++) {
    canvas.fillRect(sx(6 + i * 20), sy(6), sw(12), sh(72), '#FFFFFF', 0.55);
  }
  // Crisp US Capitol dome silhouette top-left
  canvas.fillEllipse(sx(22), sy(26), sw(10), sh(14), '#CBD5E1', 0.85);
  canvas.strokePolyline(circlePoints(sx(22), sy(26), sw(10), sh(14), 20), 1.0, '#64748B', { closed: true });
  canvas.fillRect(sx(12), sy(26), sw(20), sh(14), '#CBD5E1', 0.85);
  canvas.drawLine(sx(22), sy(12), sx(22), sy(7), 1.3, '#475569');

  // Witness figure at Senate hearing microphone (positioned cleanly above bottom-left badge)
  const pScale = h / 112;
  drawPerson(canvas, sx(28), sy(61), pScale * 1.02, '#0F172A', '#F1C27D', '#64748B', strokeW);
  // Witness desk
  canvas.fillRoundedRect(sx(8), sy(56), sw(42), sh(18), 4, '#92400E');
  canvas.strokeRoundedRect(sx(8), sy(56), sw(42), sh(18), 4, strokeW, INK);
  // Gooseneck microphone
  canvas.strokePolyline(
    [
      { x: sx(38), y: sy(56) },
      { x: sx(36), y: sy(42) },
      { x: sx(32), y: sy(39) },
    ],
    strokeW * 1.1,
    INK,
  );
  canvas.fillCircle(sx(31.5), sy(38.5), 3.2, '#0F172A');

  // Red dashed export-control gate down the center-right
  canvas.drawDashedLine(sx(56), sy(10), sx(56), sy(84), 2.0, '#DC2626', 5, 3);
  canvas.fillCircle(sx(56), sy(46), Math.min(sw(4.5), sh(7)), '#DC2626');
  canvas.drawLine(sx(53.5), sy(46), sx(58.5), sy(46), 2.2, WHITE);

  // Glowing AI GPU chip on right
  const cx = sx(64);
  const cy = sy(20);
  const cw = sw(26);
  const ch = sh(52);
  // Gold contact pins
  for (let i = 0; i < 4; i++) {
    const px = cx + ((i + 0.5) * cw) / 4;
    canvas.drawLine(px, cy - 5, px, cy + ch + 5, 1.8, '#F59E0B');
    const py = cy + ((i + 0.5) * ch) / 4;
    canvas.drawLine(cx - 6, py, cx + cw + 6, py, 1.8, '#F59E0B');
  }
  canvas.fillRoundedRect(cx, cy, cw, ch, 4, '#0F172A');
  canvas.strokeRoundedRect(cx, cy, cw, ch, 4, strokeW, '#10B981');
  // Nvidia-inspired emerald silicon core
  canvas.fillRoundedRect(cx + cw * 0.18, cy + ch * 0.18, cw * 0.64, ch * 0.64, 3, '#10B981');
  canvas.fillRoundedRect(cx + cw * 0.34, cy + ch * 0.34, cw * 0.32, ch * 0.32, 2, accent);
}

// 3. LEAD 3 — US 60-day Gaza 500-troop ISF plan & Houthi missile debris hits Riyadh tower
function drawMideastGazaRiyadh(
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
  // Warm desert-gold & clear sky gradient
  fillSky(canvas, x, y, w, h, '#FEF3C7', '#FDE68A');
  // Mediterranean horizon strip on left half
  canvas.fillRect(sx(0), sy(64), sw(50), sh(36), '#0EA5E9', 0.3);
  // Subtle vertical editorial split rule
  canvas.drawDashedLine(sx(52), sy(8), sx(52), sy(86), 1.3, '#94A3B8', 4, 3);

  // LEFT HALF: Multinational Stabilization Force shield & peacekeepers above badge
  canvas.fillPolygon(
    [
      { x: sx(26), y: sy(8) },
      { x: sx(41), y: sy(14) },
      { x: sx(39), y: sy(34) },
      { x: sx(26), y: sy(45) },
      { x: sx(13), y: sy(34) },
      { x: sx(11), y: sy(14) },
    ],
    '#0284C7',
  );
  canvas.strokePolyline(
    [
      { x: sx(26), y: sy(8) },
      { x: sx(41), y: sy(14) },
      { x: sx(39), y: sy(34) },
      { x: sx(26), y: sy(45) },
      { x: sx(13), y: sy(34) },
      { x: sx(11), y: sy(14) },
    ],
    strokeW,
    INK,
    { closed: true },
  );
  canvas.fillCircle(sx(26), sy(26), Math.min(sw(5.2), sh(8)), WHITE);
  canvas.fillCircle(sx(26), sy(26), Math.min(sw(2.8), sh(4.2)), '#0284C7');
  // 3 stylized peacekeeping figures cleanly visible above bottom badge
  const pScale = h / 150;
  drawPerson(canvas, sx(16), sy(65), pScale, '#1E3A8A', '#E0AC69', '#0284C7', 1.2);
  drawPerson(canvas, sx(28), sy(65), pScale, '#1E3A8A', '#C68642', '#0284C7', 1.2);
  drawPerson(canvas, sx(40), sy(65), pScale, '#1E3A8A', '#F1C27D', '#0284C7', 1.2);

  // RIGHT HALF: Riyadh glass office tower & missile interception arc
  canvas.fillRect(sx(52), sy(78), sw(48), sh(22), '#D97706', 0.35);
  // Background towers
  canvas.fillRect(sx(60), sy(46), sw(10), sh(38), '#64748B');
  canvas.fillRect(sx(85), sy(52), sw(9), sh(32), '#475569');
  // Tall Riyadh Taawanyah office tower
  canvas.fillRoundedRect(sx(71), sy(26), sw(13), sh(60), 2, '#E0F2FE');
  canvas.strokeRoundedRect(sx(71), sy(26), sw(13), sh(60), 2, strokeW, INK);
  for (let wy = 32; wy <= 74; wy += 8) {
    canvas.drawLine(sx(73), sy(wy), sx(82), sy(wy), 1.2, '#0284C7');
  }
  // Incoming missile dashed trail (from lower-right) + air defense interceptor (from left)
  canvas.drawDashedLine(sx(96), sy(14), sx(76), sy(24), 1.6, '#DC2626', 4, 2);
  canvas.drawDashedLine(sx(58), sy(64), sx(74), sy(25), 1.6, '#0F766E', 4, 2);
  // Interception flash at upper floors
  canvas.fillCircle(sx(75), sy(24), Math.min(sw(5.5), sh(8.5)), '#F97316', 0.85);
  canvas.fillCircle(sx(75), sy(24), Math.min(sw(3), sh(4.5)), '#FEF08A');
  // Subtle accent trim
  canvas.fillRect(sx(52), sy(88), sw(48), sh(12), accent, 0.25);
}

// 4. CARD 4 — Bitcoin plunges below $52,000 on NSA/tech post-quantum warning
function drawCryptoQuantumDrop(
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
  _accent: string,
): void {
  fillSky(canvas, x, y, w, h, '#FEF2F2', '#FEE2E2');
  for (let g = 1; g <= 3; g++) {
    canvas.drawLine(sx(6), sy(g * 22), sx(94), sy(g * 22), 0.9, '#FECACA');
  }
  // Descending price bars (cleanly framed below top emblems)
  const bars = [42, 38, 40, 30, 22, 14];
  for (let i = 0; i < bars.length; i++) {
    const bh = bars[i]!;
    const bx = sx(10 + i * 13);
    const col = i >= 4 ? '#DC2626' : '#FCA5A5';
    canvas.fillRoundedRect(bx, sy(88 - bh), sw(9), sh(bh), 2, col);
    canvas.strokeRoundedRect(bx, sy(88 - bh), sw(9), sh(bh), 2, 1, INK);
  }
  // Sharp plunging red trendline + arrowhead
  const dropPts: Point2D[] = [
    { x: sx(16), y: sy(34) },
    { x: sx(34), y: sy(38) },
    { x: sx(52), y: sy(34) },
    { x: sx(70), y: sy(52) },
    { x: sx(86), y: sy(66) },
  ];
  canvas.strokePolyline(dropPts, strokeW * 1.6, '#B91C1C');
  canvas.fillPolygon(
    [
      { x: sx(89), y: sy(69) },
      { x: sx(81), y: sy(69) },
      { x: sx(87), y: sy(57) },
    ],
    '#B91C1C',
  );

  // Golden Bitcoin coin emblem with crisp vertical currency bars (top-left)
  const cx = sx(18);
  const cy = sy(21);
  const cr = Math.min(sw(9.2), sh(15));
  canvas.fillCircle(cx, cy, cr, '#F59E0B');
  canvas.strokeCircle(cx, cy, cr, strokeW, INK);
  canvas.drawLine(cx - 2.2, cy - cr * 0.56, cx - 2.2, cy + cr * 0.56, 1.5, WHITE);
  canvas.drawLine(cx + 1.4, cy - cr * 0.56, cx + 1.4, cy + cr * 0.56, 1.5, WHITE);
  canvas.drawLine(cx - 3.6, cy - cr * 0.34, cx + 3.4, cy - cr * 0.34, 1.4, WHITE);
  canvas.drawLine(cx - 3.6, cy, cx + 3.8, cy, 1.4, WHITE);
  canvas.drawLine(cx - 3.6, cy + cr * 0.34, cx + 3.4, cy + cr * 0.34, 1.4, WHITE);

  // Quantum atom + warning ring (top-right)
  const qx = sx(78);
  const qy = sy(24);
  canvas.strokePolyline(circlePoints(qx, qy, sw(13), sh(7), 20), 1.2, '#0284C7', { closed: true });
  canvas.strokePolyline(circlePoints(qx, qy, sw(7), sh(14), 20), 1.2, '#0284C7', { closed: true });
  canvas.fillCircle(qx, qy, 3.3, '#1D4ED8');
}

// 5. CARD 5 — France National Assembly 134-0 unanimous vote on 1825 Haiti debt
function drawFranceHaitiVote(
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
  _accent: string,
): void {
  fillSky(canvas, x, y, w, h, '#E0F2FE', '#CCFBF1');
  // Palais Bourbon classical facade
  canvas.fillRect(sx(22), sy(36), sw(56), sh(34), WHITE);
  canvas.strokeRect(sx(22), sy(36), sw(56), sh(34), strokeW, INK);
  canvas.fillPolygon(
    [
      { x: sx(18), y: sy(36) },
      { x: sx(50), y: sy(18) },
      { x: sx(82), y: sy(36) },
    ],
    '#E2E8F0',
  );
  canvas.strokePolyline(
    [
      { x: sx(18), y: sy(36) },
      { x: sx(50), y: sy(18) },
      { x: sx(82), y: sy(36) },
    ],
    strokeW,
    INK,
    { closed: true },
  );
  for (let i = 0; i < 6; i++) {
    const cx = sx(26 + i * 9);
    canvas.fillRect(cx, sy(40), sw(4), sh(26), '#CBD5E1');
    canvas.strokeRect(cx, sy(40), sw(4), sh(26), 0.9, INK);
  }
  // Mini French tricolor (top-left) & Haitian blue-red flag (top-right)
  canvas.fillRect(sx(8), sy(14), sw(4), sh(11), '#1D4ED8');
  canvas.fillRect(sx(12), sy(14), sw(4), sh(11), WHITE);
  canvas.fillRect(sx(16), sy(14), sw(4), sh(11), '#DC2626');
  canvas.strokeRect(sx(8), sy(14), sw(12), sh(11), 0.9, INK);

  canvas.fillRect(sx(80), sy(14), sw(12), sh(5.5), '#1D4ED8');
  canvas.fillRect(sx(80), sy(19.5), sw(12), sh(5.5), '#DC2626');
  canvas.strokeRect(sx(80), sy(14), sw(12), sh(11), 0.9, INK);

  // Unanimous 134-0 green vote bar (with neutral abstention tail)
  canvas.fillRoundedRect(sx(56), sy(72), sw(38), sh(17), 3.5, WHITE);
  canvas.strokeRoundedRect(sx(56), sy(72), sw(38), sh(17), 3.5, strokeW, INK);
  canvas.fillRoundedRect(sx(58), sy(75), sw(25), sh(11), 2, '#10B981');
  canvas.fillRoundedRect(sx(84), sy(75), sw(8), sh(11), 2, '#CBD5E1');
}

// 6. CARD 6 — South Korea Supreme Court upholds Kim Keon Hee 5-yr prison term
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
  fillSky(canvas, x, y, w, h, '#FFF7ED', '#FED7AA');
  canvas.fillRect(sx(8), sy(8), sw(84), sh(62), '#FFFFFF', 0.9);
  canvas.strokeRect(sx(8), sy(8), sw(84), sh(62), 1.1, '#FB923C');
  // Subtle Korean Taegeuk courtroom seal at top-center
  canvas.fillCircle(sx(50), sy(14), Math.min(sw(4), sh(6)), '#DC2626');
  canvas.fillEllipse(sx(50), sy(16), sw(3.6), sh(3), '#1D4ED8');
  // Balance scale column & base
  canvas.drawLine(sx(38), sy(20), sx(38), sy(61), strokeW * 1.4, INK);
  canvas.fillRoundedRect(sx(27), sy(57), sw(22), sh(7), 3, accent);
  canvas.strokeRoundedRect(sx(27), sy(57), sw(22), sh(7), 3, strokeW, INK);
  // Beam
  canvas.drawLine(sx(16), sy(28), sx(60), sy(28), strokeW * 1.4, INK);
  canvas.fillCircle(sx(38), sy(28), 3.6, '#F59E0B');

  const drawPan = (px: number, py: number): void => {
    canvas.drawLine(px, sy(28), px - sw(7), py, 1.1, INK);
    canvas.drawLine(px, sy(28), px + sw(7), py, 1.1, INK);
    canvas.fillPolygon(
      [
        { x: px - sw(9), y: py },
        { x: px + sw(9), y: py },
        { x: px + sw(6.5), y: py + sh(9) },
        { x: px - sw(6.5), y: py + sh(9) },
      ],
      '#F59E0B',
    );
    canvas.strokePolyline(
      [
        { x: px - sw(9), y: py },
        { x: px + sw(9), y: py },
        { x: px + sw(6.5), y: py + sh(9) },
        { x: px - sw(6.5), y: py + sh(9) },
      ],
      strokeW,
      INK,
      { closed: true },
    );
  };
  drawPan(sx(19), sy(44));
  drawPan(sx(57), sy(44));

  // Bold judicial gavel & sound block on right
  canvas.fillRoundedRect(sx(68), sy(55), sw(20), sh(8), 2.5, '#92400E');
  canvas.strokeRoundedRect(sx(68), sy(55), sw(20), sh(8), 2.5, strokeW, INK);
  canvas.drawLine(sx(77), sy(36), sx(88), sy(52), 2.6, '#78350F');
  canvas.fillRoundedRect(sx(69), sy(28), sw(16), sh(11), 3, '#B45309');
  canvas.strokeRoundedRect(sx(69), sy(28), sw(16), sh(11), 3, strokeW, INK);
}

// 7. CARD 7 — Nepal declares 3,915 August flood missing deceased
function drawNepalFloodToll(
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
  fillSky(canvas, x, y, w, h, '#FEF3C7', '#E2E8F0');
  // Himalayan peaks with snow caps
  const drawPeak = (u1: number, uTop: number, vTop: number, u2: number, col: string): void => {
    canvas.fillPolygon(
      [
        { x: sx(u1), y: sy(64) },
        { x: sx(uTop), y: sy(vTop) },
        { x: sx(u2), y: sy(64) },
      ],
      col,
    );
    canvas.fillPolygon(
      [
        { x: sx(uTop - (uTop - u1) * 0.3), y: sy(vTop + (64 - vTop) * 0.32) },
        { x: sx(uTop), y: sy(vTop) },
        { x: sx(uTop + (u2 - uTop) * 0.3), y: sy(vTop + (64 - vTop) * 0.32) },
      ],
      WHITE,
    );
  };
  drawPeak(4, 28, 16, 54, '#64748B');
  drawPeak(32, 56, 12, 82, '#475569');
  drawPeak(64, 84, 24, 100, '#64748B');

  // Monsoon rain streaks
  for (let i = 0; i < 6; i++) {
    const rx = sx(12 + i * 14);
    canvas.drawLine(rx, sy(8), rx - 3, sy(22), 1.1, '#0284C7', 0.55);
  }

  // Rising floodwater waves across bottom
  canvas.fillPolygon(
    [
      { x: sx(0), y: sy(62) },
      { x: sx(20), y: sy(54) },
      { x: sx(44), y: sy(63) },
      { x: sx(70), y: sy(53) },
      { x: sx(100), y: sy(60) },
      { x: sx(100), y: sy(100) },
      { x: sx(0), y: sy(100) },
    ],
    '#0284C7',
  );
  canvas.drawLine(sx(8), sy(72), sx(48), sy(72), 1.3, '#BAE6FD');
  canvas.drawLine(sx(56), sy(79), sx(92), sy(79), 1.3, '#BAE6FD');

  // Official casualty registry scroll (upper right)
  canvas.fillRoundedRect(sx(72), sy(28), sw(20), sh(34), 3, WHITE);
  canvas.strokeRoundedRect(sx(72), sy(28), sw(20), sh(34), 3, strokeW, INK);
  canvas.fillRect(sx(72), sy(28), sw(20), sh(6), accent);
  canvas.drawLine(sx(75), sy(40), sx(89), sy(40), 1.2, '#475569');
  canvas.drawLine(sx(75), sy(47), sx(87), sy(47), 1.2, '#475569');
  canvas.drawLine(sx(75), sy(54), sx(85), sy(54), 1.2, '#475569');
}

// 8. CARD 8 — Venezuela's Edmundo González returns from exile in Spain
function drawVenezuelaReturn(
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
  _accent: string,
): void {
  fillSky(canvas, x, y, w, h, '#FEF9C3', '#DBEAFE');
  // Subtle Venezuelan tricolor horizon ribbon
  canvas.fillRect(sx(0), sy(54), sw(100), sh(5), '#FACC15', 0.8);
  canvas.fillRect(sx(0), sy(59), sw(100), sh(5), '#1D4ED8', 0.8);
  canvas.fillRect(sx(0), sy(64), sw(100), sh(5), '#DC2626', 0.8);
  // Runway tarmac
  canvas.fillRect(sx(0), sy(69), sw(100), sh(31), '#334155');
  canvas.drawDashedLine(sx(6), sy(82), sx(94), sy(82), 1.8, '#FDE047', 6, 4);

  // Descending commercial jet (landing left-to-right onto Caracas tarmac)
  canvas.drawDashedLine(sx(10), sy(16), sx(38), sy(34), 1.3, '#64748B', 3, 2);
  canvas.fillPolygon(
    [
      { x: sx(30), y: sy(32) },
      { x: sx(76), y: sy(40) },
      { x: sx(84), y: sy(46) },
      { x: sx(74), y: sy(50) },
      { x: sx(28), y: sy(41) },
    ],
    WHITE,
  );
  canvas.strokePolyline(
    [
      { x: sx(30), y: sy(32) },
      { x: sx(76), y: sy(40) },
      { x: sx(84), y: sy(46) },
      { x: sx(74), y: sy(50) },
      { x: sx(28), y: sy(41) },
    ],
    strokeW,
    INK,
    { closed: true },
  );
  // Tail fin & wing
  canvas.fillPolygon(
    [
      { x: sx(28), y: sy(33) },
      { x: sx(24), y: sy(18) },
      { x: sx(35), y: sy(20) },
      { x: sx(39), y: sy(34) },
    ],
    '#7E22CE',
  );
  canvas.strokePolyline(
    [
      { x: sx(28), y: sy(33) },
      { x: sx(24), y: sy(18) },
      { x: sx(35), y: sy(20) },
      { x: sx(39), y: sy(34) },
    ],
    strokeW,
    INK,
    { closed: true },
  );
  canvas.fillPolygon(
    [
      { x: sx(50), y: sy(42) },
      { x: sx(63), y: sy(44) },
      { x: sx(52), y: sy(58) },
      { x: sx(44), y: sy(56) },
    ],
    '#CBD5E1',
  );
}

// 9. CARD 9 — Canada PM Carney's Bill C-39 clears House of Commons 169-153
function drawCanadaParliament(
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
  // Parliament Hill side wings
  canvas.fillRect(sx(14), sy(48), sw(72), sh(34), '#F8FAFC');
  canvas.strokeRect(sx(14), sy(48), sw(72), sh(34), strokeW, INK);
  // Green copper mansard roof
  canvas.fillPolygon(
    [
      { x: sx(12), y: sy(48) },
      { x: sx(18), y: sy(38) },
      { x: sx(82), y: sy(38) },
      { x: sx(88), y: sy(48) },
    ],
    '#0F766E',
  );
  // Iconic central Ottawa Peace Tower
  canvas.fillRect(sx(43), sy(18), sw(14), sh(64), WHITE);
  canvas.strokeRect(sx(43), sy(18), sw(14), sh(64), strokeW, INK);
  canvas.fillPolygon(
    [
      { x: sx(42), y: sy(18) },
      { x: sx(50), y: sy(4) },
      { x: sx(58), y: sy(18) },
    ],
    '#0F766E',
  );
  // Tower clock face
  canvas.fillCircle(sx(50), sy(31), Math.min(sw(4.5), sh(7)), '#FDE047');
  canvas.strokeCircle(sx(50), sy(31), Math.min(sw(4.5), sh(7)), 1, INK);
  // Canadian flag top-left
  canvas.fillRect(sx(12), sy(14), sw(4), sh(12), '#BE123C');
  canvas.fillRect(sx(16), sy(14), sw(6), sh(12), WHITE);
  canvas.fillRect(sx(22), sy(14), sw(4), sh(12), '#BE123C');
  canvas.fillCircle(sx(19), sy(20), 2.3, '#BE123C');
  canvas.strokeRect(sx(12), sy(14), sw(14), sh(12), 0.9, INK);

  // Split 169-153 Commons vote tally bar bottom-right
  canvas.fillRoundedRect(sx(58), sy(71), sw(36), sh(18), 3.5, WHITE);
  canvas.strokeRoundedRect(sx(58), sy(71), sw(36), sh(18), 3.5, strokeW, INK);
  canvas.fillRoundedRect(sx(60), sy(74), sw(17), sh(12), 2, '#10B981');
  canvas.fillRoundedRect(sx(78), sy(74), sw(14), sh(12), 2, accent);
}

// 10. CARD 10 — UAE exits 4-nation Sudan peace Quad mediation
function drawSudanQuadExit(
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
  _accent: string,
): void {
  fillSky(canvas, x, y, w, h, '#ECFDF5', '#FEF3C7');
  // Four-seat round mediation table positioned cleanly above bottom-left badge
  canvas.fillEllipse(sx(45), sy(43), sw(22), sh(18), '#B45309');
  canvas.strokePolyline(circlePoints(sx(45), sy(43), sw(22), sh(18), 28), strokeW, INK, { closed: true });
  // Stylized Nile Y-confluence map on table
  canvas.strokePolyline(
    [
      { x: sx(45), y: sy(30) },
      { x: sx(45), y: sy(43) },
      { x: sx(39), y: sy(53) },
    ],
    2.2,
    '#38BDF8',
  );
  canvas.drawLine(sx(45), sy(43), sx(51), sy(53), 2.2, '#38BDF8');

  // 3 remaining Quad delegates around left/top/bottom-right of table
  const pScale = h / 138;
  drawPerson(canvas, sx(20), sy(49), pScale, '#1D4ED8', '#F1C27D', '#1E293B', 1.2);
  drawPerson(canvas, sx(45), sy(26), pScale, '#15803D', '#C68642', '#0F172A', 1.2);
  drawPerson(canvas, sx(66), sy(64), pScale, '#0F766E', '#E0AC69', '#334155', 1.2);

  // 4th seat pushed back + bold red exit arrow on upper-right (UAE departs Quad)
  canvas.fillRoundedRect(sx(74), sy(32), sw(10), sh(17), 3, '#E2E8F0');
  canvas.strokeRoundedRect(sx(74), sy(32), sw(10), sh(17), 3, 1.2, '#94A3B8');
  canvas.drawLine(sx(70), sy(21), sx(90), sy(21), 2.4, '#DC2626');
  canvas.fillPolygon(
    [
      { x: sx(94), y: sy(21) },
      { x: sx(86), y: sy(14) },
      { x: sx(86), y: sy(28) },
    ],
    '#DC2626',
  );
}

// 11. CARD 11 — BBC launches independent Israel-Gaza news coverage review
function drawUkBbcReview(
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
  fillSky(canvas, x, y, w, h, '#EEF2FF', '#C7D2FE');
  // Broadcast radio tower on left
  canvas.fillPolygon(
    [
      { x: sx(22), y: sy(18) },
      { x: sx(30), y: sy(78) },
      { x: sx(14), y: sy(78) },
    ],
    '#334155',
  );
  canvas.fillCircle(sx(22), sy(18), 3.2, '#DC2626');
  // Signal wave arcs
  canvas.strokeCircle(sx(22), sy(18), Math.min(sw(8), sh(12)), 1.2, accent, 0.7);
  canvas.strokeCircle(sx(22), sy(18), Math.min(sw(13), sh(20)), 1.1, accent, 0.45);

  // Editorial news dossier document on right
  canvas.fillRoundedRect(sx(48), sy(14), sw(34), sh(60), 3.5, WHITE);
  canvas.strokeRoundedRect(sx(48), sy(14), sw(34), sh(60), 3.5, strokeW, INK);
  canvas.fillRect(sx(52), sy(20), sw(26), sh(9), accent);
  for (let ly = 36; ly <= 62; ly += 8) {
    canvas.drawLine(sx(52), sy(ly), sx(76), sy(ly), 1.4, '#64748B');
  }

  // Independent review magnifying glass over dossier (cleanly clear of badge)
  const mx = sx(74);
  const my = sy(40);
  const mr = Math.min(sw(10.5), sh(16));
  canvas.drawLine(mx + mr * 0.65, my + mr * 0.65, mx + mr * 1.45, my + mr * 1.45, 3.2, INK);
  canvas.fillCircle(mx, my, mr, '#E0F2FE', 0.78);
  canvas.strokeCircle(mx, my, mr, strokeW * 1.35, INK);
}

// 12. CARD 12 — CPTPP opens entry talks for UAE, Indonesia, Philippines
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
  // Pacific ocean
  canvas.fillRect(sx(0), sy(66), sw(100), sh(34), '#0284C7');
  canvas.drawLine(sx(8), sy(77), sx(38), sy(77), 1.4, '#7DD3FC');
  canvas.drawLine(sx(58), sy(83), sx(90), sy(83), 1.4, '#7DD3FC');

  // 3 rising accession trade arcs in sky (UAE, Indonesia, Philippines)
  for (let i = 0; i < 3; i++) {
    const ux = 20 + i * 20;
    canvas.fillCircle(sx(ux), sy(18), 4.2, i === 0 ? '#10B981' : i === 1 ? '#DC2626' : '#1D4ED8');
    canvas.strokeCircle(sx(ux), sy(18), 4.2, 1, INK);
  }
  canvas.drawDashedLine(sx(20), sy(18), sx(60), sy(18), 1.2, '#0369A1', 3, 2);

  // Container ship hull
  canvas.fillPolygon(
    [
      { x: sx(12), y: sy(56) },
      { x: sx(88), y: sy(56) },
      { x: sx(82), y: sy(71) },
      { x: sx(18), y: sy(71) },
    ],
    '#1E293B',
  );
  canvas.fillRect(sx(16), sy(65), sw(68), sh(6), '#DC2626');
  // Bridge superstructure
  canvas.fillRect(sx(70), sy(32), sw(11), sh(24), WHITE);
  canvas.strokeRect(sx(70), sy(32), sw(11), sh(24), strokeW, INK);
  canvas.fillRect(sx(72), sy(36), sw(7), sh(5), '#0EA5E9');
  // Stacked containers
  const colors = [accent, '#F59E0B', '#10B981', '#2563EB', '#EF4444'];
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 4; col++) {
      const bx = sx(19 + col * 12);
      const by = sy(44 - row * 12);
      canvas.fillRect(bx, by, sw(11), sh(11), colors[(row * 3 + col) % colors.length]!);
      canvas.strokeRect(bx, by, sw(11), sh(11), 1, INK);
    }
  }
}

// 13. CARD 13 — NASA Europa Clipper nails 3,228 km Earth gravity-assist pass
function drawSpaceFlyby(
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
  _accent: string,
): void {
  fillSky(canvas, x, y, w, h, '#020617', '#1E3A8A');
  // Crisp deterministic starfield
  const stars: Array<[number, number]> = [
    [12, 16], [24, 30], [38, 12], [62, 14], [74, 34], [90, 50], [18, 48], [48, 42],
  ];
  for (const [ux, uy] of stars) {
    canvas.fillCircle(sx(ux), sy(uy), 1.4, '#FEF08A');
  }

  // Earth limb glowing in lower-left
  canvas.fillEllipse(sx(24), sy(96), sw(34), sh(40), '#0EA5E9');
  canvas.fillEllipse(sx(20), sy(94), sw(18), sh(16), '#10B981', 0.8);
  canvas.strokePolyline(circlePoints(sx(24), sy(96), sw(34), sh(40), 28), 1.3, '#7DD3FC', { closed: true });

  // Distant Jupiter & icy Europa target (top-right)
  const jx = sx(84);
  const jy = sy(22);
  const jr = Math.min(sw(9), sh(14));
  canvas.fillCircle(jx, jy, jr, '#F59E0B');
  canvas.fillRect(jx - jr * 0.9, jy - 2, jr * 1.8, 3, '#B45309', 0.75);
  canvas.fillCircle(sx(72), sy(16), 3.2, '#E0F2FE');

  // Gravity-assist slingshot trajectory arc curving past Earth toward Jupiter
  const arc: Point2D[] = [
    { x: sx(6), y: sy(66) },
    { x: sx(22), y: sy(48) },
    { x: sx(44), y: sy(38) },
    { x: sx(66), y: sy(26) },
    { x: sx(76), y: sy(20) },
  ];
  for (let i = 0; i < arc.length - 1; i++) {
    canvas.drawDashedLine(arc[i]!.x, arc[i]!.y, arc[i + 1]!.x, arc[i + 1]!.y, 1.4, '#93C5FD', 3.5, 2.5);
  }

  // Europa Clipper spacecraft with signature wide blue twin solar arrays
  const px = sx(48);
  const py = sy(38);
  // Giant twin solar wings
  canvas.fillPolygon(
    [
      { x: px - sw(18), y: py - sh(8) },
      { x: px - sw(4), y: py - sh(2) },
      { x: px - sw(6), y: py + sh(8) },
      { x: px - sw(20), y: py + sh(2) },
    ],
    '#2563EB',
  );
  canvas.fillPolygon(
    [
      { x: px + sw(4), y: py - sh(2) },
      { x: px + sw(18), y: py + sh(4) },
      { x: px + sw(16), y: py + sh(14) },
      { x: px + sw(2), y: py + sh(8) },
    ],
    '#2563EB',
  );
  // Central gold bus + white high-gain dish antenna
  canvas.fillRoundedRect(px - sw(4.5), py - sh(6), sw(9), sh(14), 2, '#FBBF24');
  canvas.strokeRoundedRect(px - sw(4.5), py - sh(6), sw(9), sh(14), 2, strokeW * 0.9, INK);
  canvas.fillEllipse(px, py - sh(8), sw(5.5), sh(4), WHITE);
}

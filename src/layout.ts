import { Canvas2D } from './canvas.ts';
import { drawIllustration } from './illustrations.ts';
import { drawMiniWorldMap } from './map.ts';
import { REGION_ORDER, REGION_STYLES } from './news-data.ts';
import { TrueTypeFont } from './ttf.ts';
import type { MapPin } from './map.ts';
import type {
  BriefStory,
  EditionData,
  LeadStory,
  NumberedCardStory,
  RegionKey,
  ReliabilityCode,
} from './news-data.ts';

export interface RenderFonts {
  serif: TrueTypeFont;
  sans: TrueTypeFont;
}

const WIDTH = 1024;
const HEIGHT = 1024;
const MARGIN_X = 12;
const INNER_W = WIDTH - MARGIN_X * 2; // 1000px

const INK_DARK = '#0F172A';
const INK_BODY = '#1E293B';
const INK_MUTED = '#475569';
const BORDER_LIGHT = '#CBD5E1';
const BORDER_SUBTLE = '#E2E8F0';
const RED_ACCENT = '#B91C1C';

/**
 * Renders the full 1024x1024 front-page world news image deterministically.
 */
export function renderFrontPage(edition: EditionData, fonts: RenderFonts): Canvas2D {
  const canvas = new Canvas2D(WIDTH, HEIGHT, '#FFFFFF');

  // Compute live story & region counts deterministically from data
  const regionCounts = new Map<RegionKey, number>();
  for (const r of REGION_ORDER) regionCounts.set(r, 0);
  const bump = (r: RegionKey): void => {
    regionCounts.set(r, (regionCounts.get(r) ?? 0) + 1);
  };
  for (const s of edition.leads) bump(s.region);
  for (const s of edition.cards) bump(s.region);
  for (const s of edition.briefs) bump(s.region);

  const totalStories = edition.leads.length + edition.cards.length + edition.briefs.length;
  const activeRegions = Array.from(regionCounts.values()).filter((n) => n > 0).length;

  // --- 1. TOP EDITORIAL RULE ---
  canvas.fillRect(MARGIN_X, 6, INNER_W, 2.5, INK_DARK);

  // --- 2. MASTHEAD + RED SUBTITLE + 6 KPI CARDS (Left) & MINI WORLD MAP (Top-Right) ---
  const mapW = 248;
  const mapH = 108;
  const mapX = WIDTH - MARGIN_X - mapW;
  const mapY = 11;
  const leftW = mapX - MARGIN_X - 10; // 742px

  // Masthead date (title case bold serif, NEVER all-caps)
  canvas.drawText(edition.dateHeading, MARGIN_X, 10, {
    font: fonts.serif,
    size: 28,
    color: INK_DARK,
  });

  // Header stats badge: "N stories · N regions"
  const statsLabel = `${totalStories} stories · ${activeRegions} regions`;
  const statsSize = 12.5;
  const statsBold = 0.036;
  const statsTextW = fonts.sans.measureText(statsLabel, statsSize, statsBold);
  const statsPillW = statsTextW + 16;
  const statsPillX = MARGIN_X + leftW - statsPillW;
  canvas.fillRoundedRect(statsPillX, 16, statsPillW, 21, 3.5, INK_DARK);
  canvas.drawText(statsLabel, statsPillX + 8, 18.5, {
    font: fonts.sans,
    size: statsSize,
    color: '#FFFFFF',
    bold: statsBold,
  });

  // Red subtitle naming the three leads
  const subStyle = { font: fonts.sans, size: 12, color: RED_ACCENT, bold: 0.035 };
  const subFitted = canvas.fitText(edition.redSubtitle, leftW, subStyle);
  canvas.drawText(subFitted, MARGIN_X, 45, subStyle);

  // Thin divider under subtitle
  canvas.fillRect(MARGIN_X, 61, leftW, 1, BORDER_SUBTLE);

  // 6 KPI stat cards (y = 66..117, height 51px)
  const kpiCount = Math.min(6, edition.kpis.length);
  const kpiGap = 6;
  const kpiW = (leftW - kpiGap * (kpiCount - 1)) / kpiCount;
  const kpiY = 66;
  const kpiH = 51;
  for (let i = 0; i < kpiCount; i++) {
    const kpi = edition.kpis[i]!;
    const kx = MARGIN_X + i * (kpiW + kpiGap);
    canvas.fillRoundedRect(kx, kpiY, kpiW, kpiH, 3.5, '#F8FAFC');
    canvas.strokeRoundedRect(kx, kpiY, kpiW, kpiH, 3.5, 1, BORDER_LIGHT);
    canvas.fillRect(kx + 1, kpiY + 1, kpiW - 2, 3, kpi.accent);

    const valFitted = canvas.fitText(kpi.value, kpiW - 10, {
      font: fonts.serif,
      size: 17,
      color: INK_DARK,
    });
    canvas.drawText(valFitted, kx + kpiW * 0.5, kpiY + 8, {
      font: fonts.serif,
      size: 17,
      color: INK_DARK,
      align: 'center',
    });

    const lblFitted = canvas.fitText(kpi.label, kpiW - 8, {
      font: fonts.sans,
      size: 11,
      color: INK_MUTED,
      bold: 0.03,
    });
    canvas.drawText(lblFitted, kx + kpiW * 0.5, kpiY + 32, {
      font: fonts.sans,
      size: 11,
      color: INK_MUTED,
      bold: 0.03,
      align: 'center',
    });
  }

  // Mini world map in top-right corner with pins 1..13
  const mapPins: MapPin[] = [
    ...edition.leads.map((s) => ({ num: s.num, lat: s.lat, lon: s.lon, region: s.region })),
    ...edition.cards.map((s) => ({ num: s.num, lat: s.lat, lon: s.lon, region: s.region })),
  ];
  drawMiniWorldMap(canvas, fonts.sans, mapX, mapY, mapW, mapH, mapPins);

  // --- 3. COLOR-CODED REGION TAGS ROW (y = 122..141, height 19px) ---
  drawRegionStrip(canvas, fonts.sans, MARGIN_X, 122, INNER_W, 19, regionCounts);

  // --- 4. HORIZONTAL TIMELINE: THURSDAY IN UTC (y = 145..168, height 23px) ---
  drawTimelineStrip(canvas, fonts.sans, MARGIN_X, 145, INNER_W, 23, edition);

  // --- 5. THREE LEAD STORY CARDS (y = 172..404, height 232px) ---
  const leadGap = 11;
  const leadW = (INNER_W - leadGap * 2) / 3; // 326px
  const leadY = 172;
  const leadH = 232;
  for (let i = 0; i < Math.min(3, edition.leads.length); i++) {
    const lx = MARGIN_X + i * (leadW + leadGap);
    drawLeadCard(canvas, fonts, lx, leadY, leadW, leadH, edition.leads[i]!);
  }

  // --- 6. TEN NUMBERED ILLUSTRATION CARDS (2 rows x 5 cols, y = 410..737) ---
  const cols = 5;
  const colGap = 10;
  const rowGap = 7;
  const cardW = (INNER_W - colGap * (cols - 1)) / cols; // 192px
  const cardH = 160;
  const gridStartY = 410;
  for (let i = 0; i < Math.min(10, edition.cards.length); i++) {
    const row = Math.floor(i / cols);
    const col = i % cols;
    const cx = MARGIN_X + col * (cardW + colGap);
    const cy = gridStartY + row * (cardH + rowGap);
    drawNumberedCard(canvas, fonts, cx, cy, cardW, cardH, edition.cards[i]!);
  }

  // --- 7. THREE-COLUMN WORLD IN BRIEF (y = 743..975, height 232px) ---
  drawBriefsSection(canvas, fonts, MARGIN_X, 743, INNER_W, 232, edition.briefs);

  // --- 8. DATE VERIFICATION & FOOTER (y = 979..1019, height 40px) ---
  drawFooter(canvas, fonts.sans, MARGIN_X, 979, INNER_W, 40, edition);

  return canvas;
}

function drawRegionStrip(
  canvas: Canvas2D,
  sansFont: TrueTypeFont,
  x: number,
  y: number,
  w: number,
  h: number,
  counts: Map<RegionKey, number>,
): void {
  const active = REGION_ORDER.filter((r) => (counts.get(r) ?? 0) > 0);
  if (active.length === 0) return;

  // Measure each pill's natural width so all 13 fit cleanly with generous dot clearance
  const items = active.map((r) => {
    const st = REGION_STYLES[r];
    const text = `${st.label} ${counts.get(r)}`;
    const tw = sansFont.measureText(text, 11, 0.042);
    return { key: r, style: st, text, pillW: tw + 18 };
  });

  const totalNatural = items.reduce((acc, it) => acc + it.pillW, 0);
  const gap = Math.max(2.5, Math.min(7, (w - totalNatural) / Math.max(1, items.length - 1)));
  const totalUsed = totalNatural + gap * (items.length - 1);
  const scaleX = totalUsed > w ? (w - 2.5 * (items.length - 1)) / totalNatural : 1;

  let curX = x;
  for (const it of items) {
    const pw = it.pillW * scaleX;
    canvas.fillRoundedRect(curX, y, pw, h, 3, it.style.tint);
    canvas.strokeRoundedRect(curX, y, pw, h, 3, 0.9, it.style.color, 0.55);
    canvas.fillCircle(curX + 6.2, y + h * 0.5, 2.7, it.style.color);
    const label = canvas.fitText(it.text, pw - 14.5, {
      font: sansFont,
      size: 11,
      color: INK_DARK,
      bold: 0.042,
    });
    canvas.drawText(label, curX + 12.2, y + 2.5, {
      font: sansFont,
      size: 11,
      color: INK_DARK,
      bold: 0.042,
    });
    curX += pw + (scaleX < 1 ? 2.5 : gap);
  }
}

function drawTimelineStrip(
  canvas: Canvas2D,
  sansFont: TrueTypeFont,
  x: number,
  y: number,
  w: number,
  h: number,
  edition: EditionData,
): void {
  canvas.fillRoundedRect(x, y, w, h, 3.5, '#F8FAFC');
  canvas.strokeRoundedRect(x, y, w, h, 3.5, 1, BORDER_LIGHT);

  // Left title pill: THURSDAY IN UTC
  const titleW = 114;
  canvas.fillRoundedRect(x, y, titleW, h, 3.5, INK_DARK);
  canvas.drawText('THURSDAY IN UTC', x + 7, y + 5, {
    font: sansFont,
    size: 11,
    color: '#FFFFFF',
    bold: 0.036,
  });

  // Evenly distribute timeline ticks across the remaining width so none ever collide
  const ticks = edition.timeline;
  const trackX = x + titleW + 8;
  const trackW = w - titleW - 14;
  const segW = trackW / Math.max(1, ticks.length);

  // Subtle horizontal connector rail behind dots
  canvas.drawLine(trackX + 6, y + h * 0.5, trackX + trackW - 6, y + h * 0.5, 1.2, '#CBD5E1');

  for (let i = 0; i < ticks.length; i++) {
    const tk = ticks[i]!;
    const sx = trackX + i * segW;
    const col = REGION_STYLES[tk.region].color;

    // Mask rail behind pill text
    canvas.fillRoundedRect(sx + 2, y + 3, segW - 6, h - 6, 2.5, '#F8FAFC');
    canvas.fillCircle(sx + 8, y + h * 0.5, 3.5, col);

    const timeW = sansFont.measureText(tk.timeLabel, 11, 0.036);
    canvas.drawText(tk.timeLabel, sx + 15, y + 5, {
      font: sansFont,
      size: 11,
      color: INK_DARK,
      bold: 0.036,
    });
    const availTextW = segW - 22 - timeW;
    const shortTxt = canvas.fitText(tk.text, availTextW, {
      font: sansFont,
      size: 11,
      color: INK_BODY,
    });
    canvas.drawText(shortTxt, sx + 18 + timeW, y + 5, {
      font: sansFont,
      size: 11,
      color: INK_BODY,
    });
  }
}

function drawLeadCard(
  canvas: Canvas2D,
  fonts: RenderFonts,
  x: number,
  y: number,
  w: number,
  h: number,
  story: LeadStory,
): void {
  const st = REGION_STYLES[story.region];

  canvas.fillRoundedRect(x, y, w, h, 4, '#FFFFFF');
  canvas.strokeRoundedRect(x, y, w, h, 4, 1.1, BORDER_LIGHT);
  // Top region accent bar
  canvas.fillRect(x + 1, y + 1, w - 2, 3.5, st.color);

  // Card header row: numbered circle + region + location | source [C]
  const hdrY = y + 8;
  canvas.fillCircle(x + 14, hdrY + 7, 7.5, st.color);
  canvas.drawText(String(story.num), x + 14, hdrY + 0.2, {
    font: fonts.sans,
    size: 11,
    color: '#FFFFFF',
    bold: 0.04,
    align: 'center',
  });

  const leftTag = `${st.label.toUpperCase()} · ${story.location}`;
  canvas.drawText(
    canvas.fitText(leftTag, w - 132, { font: fonts.sans, size: 11, color: st.color, bold: 0.036 }),
    x + 26,
    hdrY + 1,
    { font: fonts.sans, size: 11, color: st.color, bold: 0.036 },
  );

  const srcStr = `${story.source} [${story.reliability}]`;
  canvas.drawText(srcStr, x + w - 7, hdrY + 1, {
    font: fonts.sans,
    size: 11,
    color: INK_MUTED,
    align: 'right',
  });

  // Big editorial illustration (314 x 113)
  const pad = 6;
  const artY = y + 25;
  const artH = 113;
  drawIllustration({
    canvas,
    sansFont: fonts.sans,
    x: x + pad,
    y: artY,
    w: w - pad * 2,
    h: artH,
    scene: story.scene,
    accent: st.color,
    statOverlay: story.statOverlay,
    isLead: true,
  });

  // Bold Serif Headline (~19px, 2 lines)
  const headY = artY + artH + 6;
  canvas.drawWrappedText(story.headline, x + pad + 1, headY, w - pad * 2 - 2, 21.5, 2, {
    font: fonts.serif,
    size: 19,
    color: INK_DARK,
  });

  // WHY IT MATTERS (12px body text, 2 lines)
  const wimY = headY + 46;
  canvas.fillRect(x + pad, wimY - 2, w - pad * 2, 1, BORDER_SUBTLE);
  const prefix = 'WHY IT MATTERS: ';
  const prefixStyle = { font: fonts.sans, size: 11.5, color: RED_ACCENT, bold: 0.04 };
  const prefixW = fonts.sans.measureText(prefix, prefixStyle.size, prefixStyle.bold);
  canvas.drawText(prefix, x + pad + 1, wimY + 2, prefixStyle);

  // Flow first line right after prefix, second line flush left
  const bodyStyle = { font: fonts.sans, size: 12, color: INK_BODY };
  const words = story.whyItMatters.split(/\s+/);
  let line1 = '';
  let splitIdx = 0;
  const avail1 = w - pad * 2 - 2 - prefixW;
  for (let i = 0; i < words.length; i++) {
    const cand = line1.length === 0 ? words[i]! : `${line1} ${words[i]!}`;
    if (fonts.sans.measureText(cand, bodyStyle.size) <= avail1) {
      line1 = cand;
      splitIdx = i + 1;
    } else {
      break;
    }
  }
  canvas.drawText(line1, x + pad + 1 + prefixW, wimY + 1.5, bodyStyle);
  const rest = words.slice(splitIdx).join(' ');
  if (rest.length > 0) {
    const line2 = canvas.fitText(rest, w - pad * 2 - 2, bodyStyle);
    canvas.drawText(line2, x + pad + 1, wimY + 16, bodyStyle);
  }
}

function drawNumberedCard(
  canvas: Canvas2D,
  fonts: RenderFonts,
  x: number,
  y: number,
  w: number,
  h: number,
  story: NumberedCardStory,
): void {
  const st = REGION_STYLES[story.region];

  canvas.fillRoundedRect(x, y, w, h, 3.5, '#FFFFFF');
  canvas.strokeRoundedRect(x, y, w, h, 3.5, 1, BORDER_LIGHT);
  canvas.fillRect(x + 1, y + 1, w - 2, 2.5, st.color);

  // Header: crisp pill badge (adapts cleanly for 2-digit numbers 10..13) + region tag
  const hdrY = y + 5.5;
  const badgeW = story.num >= 10 ? 19.5 : 14.5;
  const badgeH = 14;
  canvas.fillRoundedRect(x + 5, hdrY, badgeW, badgeH, 7, st.color);
  canvas.drawText(String(story.num), x + 5 + badgeW * 0.5, hdrY + 0.5, {
    font: fonts.sans,
    size: 11,
    color: '#FFFFFF',
    bold: 0.04,
    align: 'center',
  });

  canvas.drawText(st.label.toUpperCase(), x + 5 + badgeW + 4.5, hdrY + 0.8, {
    font: fonts.sans,
    size: 11,
    color: st.color,
    bold: 0.036,
  });

  const relColor = reliabilityColor(story.reliability);
  canvas.drawText(`[${story.reliability}]`, x + w - 5, hdrY + 0.5, {
    font: fonts.sans,
    size: 11,
    color: relColor,
    bold: 0.036,
    align: 'right',
  });

  // Flat editorial illustration (182 x 80)
  const pad = 5;
  const artY = y + 22;
  const artH = 80;
  drawIllustration({
    canvas,
    sansFont: fonts.sans,
    x: x + pad,
    y: artY,
    w: w - pad * 2,
    h: artH,
    scene: story.scene,
    accent: st.color,
    statOverlay: story.statOverlay,
    isLead: false,
  });

  // Bold Serif Headline (13px, 2 lines)
  const headY = artY + artH + 4;
  canvas.drawWrappedText(story.headline, x + pad + 1, headY, w - pad * 2 - 2, 15.5, 2, {
    font: fonts.serif,
    size: 13,
    color: INK_DARK,
  });

  // City · Source footer (11px)
  const metaY = y + h - 16;
  const metaText = canvas.fitText(`${story.location} · ${story.source}`, w - pad * 2 - 2, {
    font: fonts.sans,
    size: 11,
    color: INK_MUTED,
  });
  canvas.drawText(metaText, x + pad + 1, metaY, {
    font: fonts.sans,
    size: 11,
    color: INK_MUTED,
  });
}

function drawBriefsSection(
  canvas: Canvas2D,
  fonts: RenderFonts,
  x: number,
  y: number,
  w: number,
  h: number,
  briefs: BriefStory[],
): void {
  // Top rule + header bar
  canvas.fillRect(x, y, w, 2, INK_DARK);
  const headerH = 19;
  canvas.fillRect(x, y + 2, w, headerH, '#F1F5F9');

  canvas.drawText(`WORLD IN BRIEF · ${briefs.length} MORE STORIES`, x + 6, y + 4.5, {
    font: fonts.sans,
    size: 12,
    color: INK_DARK,
    bold: 0.04,
  });

  canvas.drawText('[C] Confirmed multi-wire   [O] Official/agency   [R] Single wire', x + w - 6, y + 5, {
    font: fonts.sans,
    size: 11,
    color: INK_MUTED,
    bold: 0.03,
    align: 'right',
  });

  const bodyY = y + headerH + 3;
  const bodyH = h - headerH - 6;
  const cols = 3;
  const colGap = 11;
  const colW = (w - colGap * (cols - 1)) / cols; // 326px
  const rowsPerCol = Math.ceil(briefs.length / cols);
  const rowH = bodyH / Math.max(1, rowsPerCol); // ~17.5px for 11 rows

  // Column vertical dividers
  for (let c = 1; c < cols; c++) {
    const dx = x + c * colW + (c - 0.5) * colGap;
    canvas.fillRect(dx, bodyY, 1, bodyH, BORDER_SUBTLE);
  }

  for (let i = 0; i < briefs.length; i++) {
    const b = briefs[i]!;
    const col = Math.floor(i / rowsPerCol);
    const row = i % rowsPerCol;
    const cx = x + col * (colW + colGap);
    const cy = bodyY + row * rowH;

    // Subtle alternating row stripe for effortless horizontal tracking
    if (row % 2 === 1) {
      canvas.fillRect(cx, cy, colW, rowH - 0.5, '#F8FAFC');
    }

    const st = REGION_STYLES[b.region];
    // Region color dot
    canvas.fillCircle(cx + 4.5, cy + rowH * 0.5, 2.7, st.color);

    // Geo tag (bold 11.5px)
    const tagStyle = { font: fonts.sans, size: 11.5, color: st.color, bold: 0.036 };
    const tagStr = `${b.tag}:`;
    const tagW = fonts.sans.measureText(tagStr, tagStyle.size, tagStyle.bold);
    canvas.drawText(tagStr, cx + 10, cy + 2, tagStyle);

    // Right-aligned source + reliability code (11px)
    const relStr = `[${b.reliability}]`;
    const relW = fonts.sans.measureText(relStr, 11, 0.036);
    const srcStr = b.source;
    const srcW = fonts.sans.measureText(srcStr, 11, 0);
    const rightReserve = srcW + relW + 8;

    canvas.drawText(relStr, cx + colW - 2, cy + 2.5, {
      font: fonts.sans,
      size: 11,
      color: reliabilityColor(b.reliability),
      bold: 0.036,
      align: 'right',
    });
    canvas.drawText(srcStr, cx + colW - relW - 5, cy + 2.5, {
      font: fonts.sans,
      size: 11,
      color: INK_MUTED,
      align: 'right',
    });

    // Concise 1-line story body (12px)
    const textX = cx + 13 + tagW;
    const availW = colW - (textX - cx) - rightReserve - 4;
    const bodyStyle = { font: fonts.sans, size: 12, color: INK_DARK };
    const fitted = canvas.fitText(b.text, availW, bodyStyle);
    canvas.drawText(fitted, textX, cy + 1.5, bodyStyle);
  }
}

function drawFooter(
  canvas: Canvas2D,
  sansFont: TrueTypeFont,
  x: number,
  y: number,
  w: number,
  h: number,
  edition: EditionData,
): void {
  canvas.fillRect(x, y, w, 1.5, INK_DARK);
  canvas.fillRect(x, y + 2, w, h - 2, '#F8FAFC');

  const line1Style = { font: sansFont, size: 11, color: INK_DARK, bold: 0.03 };
  canvas.drawText(canvas.fitText(edition.dateCheckLine, w - 10, line1Style), x + 5, y + 5, line1Style);

  const line2Style = { font: sansFont, size: 11, color: INK_MUTED };
  canvas.drawText(canvas.fitText(edition.footerLine, w - 10, line2Style), x + 5, y + 21, line2Style);
}

function reliabilityColor(code: ReliabilityCode): string {
  if (code === 'C') return '#047857';
  if (code === 'O') return '#1D4ED8';
  return '#B45309';
}

import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderFrontPage } from './src/layout.ts';
import { EDITION } from './src/news-data.ts';
import { encodeRgbPng, validatePngBuffer } from './src/png.ts';
import { TrueTypeFont } from './src/ttf.ts';

const ROOT_DIR = dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const OUTPUT_PATH = join(OUTPUT_DIR, 'entry.png');

const SERIF_FONT_PATH = join(ROOT_DIR, 'assets/fonts/PTSerif-Bold.ttf');
const SANS_FONT_PATH = join(ROOT_DIR, 'assets/fonts/PTSans-Regular.ttf');

function loadFont(path: string): TrueTypeFont {
  if (!existsSync(path)) {
    throw new Error(`Required bundled font file missing: ${path}`);
  }
  return new TrueTypeFont(path);
}

function validateEdition(edition: typeof EDITION): void {
  const totalStories = edition.leads.length + edition.cards.length + edition.briefs.length;
  const regions = new Set([
    ...edition.leads.map((s) => s.region),
    ...edition.cards.map((s) => s.region),
    ...edition.briefs.map((s) => s.region),
  ]);
  if (edition.leads.length !== 3) {
    throw new Error(`Expected 3 lead stories, got ${edition.leads.length}`);
  }
  if (edition.cards.length < 10 || edition.cards.length > 12) {
    throw new Error(`Expected 10-12 numbered cards, got ${edition.cards.length}`);
  }
  if (totalStories < 45 || totalStories > 49) {
    throw new Error(`Expected 45-49 total stories, got ${totalStories}`);
  }
  if (regions.size < 10) {
    throw new Error(`Expected at least 10 regions, got ${regions.size}`);
  }
  if (/template/i.test(edition.editionNote) || /template/i.test(edition.redSubtitle)) {
    throw new Error('Refusing to emit edition containing TEMPLATE placeholder text');
  }
}

function main(): void {
  validateEdition(EDITION);

  const serif = loadFont(SERIF_FONT_PATH);
  const sans = loadFont(SANS_FONT_PATH);

  const canvas = renderFrontPage(EDITION, { serif, sans });
  const png = encodeRgbPng(canvas.pixels, canvas.width, canvas.height);

  const check = validatePngBuffer(png, { maxBytes: 1048576, maxWidth: 1024, maxHeight: 1024 });
  if (!check.valid) {
    throw new Error(`Generated PNG failed validation: ${check.errors.join('; ')}`);
  }

  mkdirSync(OUTPUT_DIR, { recursive: true });
  writeFileSync(OUTPUT_PATH, png);
}

main();

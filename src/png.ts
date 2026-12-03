import { deflateSync } from 'node:zlib';

const PNG_SIGNATURE = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? (0xedb88320 ^ (c >>> 1)) >>> 0 : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(parts: Uint8Array[]): number {
  let c = 0xffffffff;
  for (const buf of parts) {
    for (let i = 0; i < buf.length; i++) {
      c = CRC_TABLE[(c ^ buf[i]!) & 0xff]! ^ (c >>> 8);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type: string, data: Uint8Array): Buffer {
  const typeBytes = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.allocUnsafe(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.allocUnsafe(4);
  crcBuf.writeUInt32BE(crc32([typeBytes, data]), 0);
  return Buffer.concat([lenBuf, typeBytes, data, crcBuf]);
}

function paethPredictor(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function scoreFilteredRow(row: Uint8Array): number {
  let score = 0;
  for (let i = 0; i < row.length; i++) {
    const v = row[i]!;
    score += v < 128 ? v : 256 - v;
  }
  return score;
}

/**
 * Deterministically encodes an RGB24 pixel buffer (width * height * 3) as a valid PNG.
 * Uses optimal per-scanline PNG filtering (None/Sub/Up/Avg/Paeth) and zlib level 9.
 */
export function encodeRgbPng(rgb: Uint8Array, width: number, height: number): Buffer {
  if (rgb.length !== width * height * 3) {
    throw new Error(`Invalid RGB buffer length: expected ${width * height * 3}, got ${rgb.length}`);
  }
  const stride = width * 3;
  const raw = Buffer.allocUnsafe((stride + 1) * height);

  const candNone = new Uint8Array(stride);
  const candSub = new Uint8Array(stride);
  const candUp = new Uint8Array(stride);
  const candAvg = new Uint8Array(stride);
  const candPaeth = new Uint8Array(stride);
  const zeroRow = new Uint8Array(stride);

  for (let y = 0; y < height; y++) {
    const rowOff = y * stride;
    const prevOff = (y - 1) * stride;
    const prevRow = y === 0 ? zeroRow : rgb.subarray(prevOff, prevOff + stride);

    for (let x = 0; x < stride; x++) {
      const cur = rgb[rowOff + x]!;
      const left = x >= 3 ? rgb[rowOff + x - 3]! : 0;
      const up = prevRow[x]!;
      const upLeft = x >= 3 ? prevRow[x - 3]! : 0;

      candNone[x] = cur;
      candSub[x] = (cur - left) & 0xff;
      candUp[x] = (cur - up) & 0xff;
      candAvg[x] = (cur - ((left + up) >> 1)) & 0xff;
      candPaeth[x] = (cur - paethPredictor(left, up, upLeft)) & 0xff;
    }

    const candidates: Array<{ id: number; data: Uint8Array; score: number }> = [
      { id: 0, data: candNone, score: scoreFilteredRow(candNone) },
      { id: 1, data: candSub, score: scoreFilteredRow(candSub) },
      { id: 2, data: candUp, score: scoreFilteredRow(candUp) },
      { id: 3, data: candAvg, score: scoreFilteredRow(candAvg) },
      { id: 4, data: candPaeth, score: scoreFilteredRow(candPaeth) },
    ];

    let best = candidates[0]!;
    for (let i = 1; i < candidates.length; i++) {
      if (candidates[i]!.score < best.score) best = candidates[i]!;
    }

    const dst = y * (stride + 1);
    raw[dst] = best.id;
    raw.set(best.data, dst + 1);
  }

  const ihdr = Buffer.allocUnsafe(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB truecolor
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const idat = deflateSync(raw, { level: 9 });

  return Buffer.concat([
    Buffer.from(PNG_SIGNATURE),
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', idat),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

export interface PngValidationResult {
  valid: boolean;
  width: number;
  height: number;
  bytes: number;
  errors: string[];
}

export function validatePngBuffer(
  png: Buffer,
  limits = { maxBytes: 1048576, maxWidth: 1024, maxHeight: 1024 },
): PngValidationResult {
  const errors: string[] = [];
  if (png.length < 33) {
    return { valid: false, width: 0, height: 0, bytes: png.length, errors: ['PNG too short'] };
  }
  for (let i = 0; i < 8; i++) {
    if (png[i] !== PNG_SIGNATURE[i]) {
      errors.push('Invalid PNG signature');
      break;
    }
  }
  let width = 0;
  let height = 0;
  let sawIhdr = false;
  let sawIdat = false;
  let sawIend = false;
  let offset = 8;

  while (offset + 12 <= png.length) {
    const len = png.readUInt32BE(offset);
    const type = png.toString('ascii', offset + 4, offset + 8);
    if (offset + 12 + len > png.length) {
      errors.push(`Truncated chunk ${type}`);
      break;
    }
    const typeAndData = png.subarray(offset + 4, offset + 8 + len);
    const expectedCrc = png.readUInt32BE(offset + 8 + len);
    const actualCrc = crc32([typeAndData]);
    if (expectedCrc !== actualCrc) {
      errors.push(`CRC mismatch on chunk ${type}`);
    }
    if (type === 'IHDR') {
      sawIhdr = true;
      width = png.readUInt32BE(offset + 8);
      height = png.readUInt32BE(offset + 12);
    } else if (type === 'IDAT') {
      sawIdat = true;
    } else if (type === 'IEND') {
      sawIend = true;
    }
    offset += 12 + len;
  }

  if (offset !== png.length) errors.push('Trailing bytes after PNG chunks');
  if (!sawIhdr || !sawIdat || !sawIend) errors.push('Missing required PNG chunks');
  if (png.length > limits.maxBytes) errors.push(`Exceeds max bytes: ${png.length} > ${limits.maxBytes}`);
  if (width < 1 || width > limits.maxWidth || height < 1 || height > limits.maxHeight) {
    errors.push(`Dimensions out of bounds: ${width}x${height}`);
  }
  return { valid: errors.length === 0, width, height, bytes: png.length, errors };
}

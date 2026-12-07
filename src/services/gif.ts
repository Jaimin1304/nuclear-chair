/**
 * Minimal zero-dependency GIF89a animated encoder optimized for crisp pixel art.
 * Uses exact local palettes when a frame has <= 256 unique RGB colors (lossless!),
 * and falls back to popularity-weighted RGB555 quantization when anti-aliased text
 * pushes color count above 256.
 */

export interface GifFrame {
  /** Tightly packed RGBA bytes (width * height * 4). */
  rgba: Uint8ClampedArray;
  /** Frame display duration in milliseconds. */
  delayMs: number;
}

class ByteWriter {
  private buf: Uint8Array;
  private len = 0;

  constructor(initial = 65536) {
    this.buf = new Uint8Array(initial);
  }

  private ensure(extra: number) {
    if (this.len + extra <= this.buf.length) return;
    let next = this.buf.length * 2;
    while (next < this.len + extra) next *= 2;
    const grown = new Uint8Array(next);
    grown.set(this.buf.subarray(0, this.len));
    this.buf = grown;
  }

  u8(v: number) {
    this.ensure(1);
    this.buf[this.len++] = v & 0xff;
  }

  u16(v: number) {
    this.ensure(2);
    this.buf[this.len++] = v & 0xff;
    this.buf[this.len++] = (v >> 8) & 0xff;
  }

  ascii(s: string) {
    this.ensure(s.length);
    for (let i = 0; i < s.length; i++) this.buf[this.len++] = s.charCodeAt(i) & 0xff;
  }

  bytes(data: Uint8Array) {
    this.ensure(data.length);
    this.buf.set(data, this.len);
    this.len += data.length;
  }

  toUint8Array(): Uint8Array {
    return this.buf.slice(0, this.len);
  }
}

function quantizeFrame(
  rgba: Uint8ClampedArray,
  pixelCount: number,
): { palette: Uint8Array; colorBits: number; indices: Uint8Array } {
  const exact = new Map<number, number>();
  const colors: number[] = [];
  let overflow = false;

  for (let i = 0; i < pixelCount; i++) {
    const o = i * 4;
    const rgb = (rgba[o] << 16) | (rgba[o + 1] << 8) | rgba[o + 2];
    if (!exact.has(rgb)) {
      if (colors.length >= 256) {
        overflow = true;
        break;
      }
      exact.set(rgb, colors.length);
      colors.push(rgb);
    }
  }

  const indices = new Uint8Array(pixelCount);

  if (!overflow) {
    for (let i = 0; i < pixelCount; i++) {
      const o = i * 4;
      indices[i] = exact.get((rgba[o] << 16) | (rgba[o + 1] << 8) | rgba[o + 2]) ?? 0;
    }
    const colorBits = Math.max(2, Math.ceil(Math.log2(Math.max(2, colors.length))));
    const tableSize = 1 << colorBits;
    const palette = new Uint8Array(tableSize * 3);
    for (let i = 0; i < colors.length; i++) {
      const c = colors[i];
      palette[i * 3] = (c >> 16) & 0xff;
      palette[i * 3 + 1] = (c >> 8) & 0xff;
      palette[i * 3 + 2] = c & 0xff;
    }
    return { palette, colorBits, indices };
  }

  // Fallback: RGB555 popularity quantization (fast, clean for pixel art + subtle AA text).
  const counts = new Uint32Array(32768);
  const sumR = new Uint32Array(32768);
  const sumG = new Uint32Array(32768);
  const sumB = new Uint32Array(32768);
  const nonZero: number[] = [];

  for (let i = 0; i < pixelCount; i++) {
    const o = i * 4;
    const r = rgba[o];
    const g = rgba[o + 1];
    const b = rgba[o + 2];
    const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    if (counts[key] === 0) nonZero.push(key);
    counts[key]++;
    sumR[key] += r;
    sumG[key] += g;
    sumB[key] += b;
  }

  nonZero.sort((a, b) => counts[b] - counts[a]);
  const topCount = Math.min(256, nonZero.length);
  const palette = new Uint8Array(256 * 3);
  const lut = new Int16Array(32768);
  lut.fill(-1);

  for (let i = 0; i < topCount; i++) {
    const k = nonZero[i];
    const c = counts[k];
    palette[i * 3] = Math.round(sumR[k] / c);
    palette[i * 3 + 1] = Math.round(sumG[k] / c);
    palette[i * 3 + 2] = Math.round(sumB[k] / c);
    lut[k] = i;
  }

  for (let i = 0; i < pixelCount; i++) {
    const o = i * 4;
    const r = rgba[o];
    const g = rgba[o + 1];
    const b = rgba[o + 2];
    const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let idx = lut[key];
    if (idx === -1) {
      let best = 0;
      let bestDist = Infinity;
      for (let p = 0; p < topCount; p++) {
        const dr = r - palette[p * 3];
        const dg = g - palette[p * 3 + 1];
        const db = b - palette[p * 3 + 2];
        const d = dr * dr + dg * dg + db * db;
        if (d < bestDist) {
          bestDist = d;
          best = p;
          if (d === 0) break;
        }
      }
      lut[key] = best;
      idx = best;
    }
    indices[i] = idx;
  }

  return { palette, colorBits: 8, indices };
}

function writeLzw(out: ByteWriter, indices: Uint8Array, minCodeSize: number) {
  out.u8(minCodeSize);
  const clearCode = 1 << minCodeSize;
  const endCode = clearCode + 1;
  let codeSize = minCodeSize + 1;
  let nextCode = endCode + 1;

  // Open-addressing hash table for (prefix << 8) | suffix -> code
  const HASH_SIZE = 8192;
  const HASH_MASK = HASH_SIZE - 1;
  const keys = new Int32Array(HASH_SIZE);
  const vals = new Int16Array(HASH_SIZE);
  keys.fill(-1);

  const block = new Uint8Array(256);
  let blockLen = 0;
  let bitBuf = 0;
  let bitCount = 0;

  const flushBlock = () => {
    if (blockLen === 0) return;
    out.u8(blockLen);
    out.bytes(block.subarray(0, blockLen));
    blockLen = 0;
  };

  const emit = (code: number) => {
    bitBuf |= code << bitCount;
    bitCount += codeSize;
    while (bitCount >= 8) {
      block[blockLen++] = bitBuf & 0xff;
      bitBuf >>= 8;
      bitCount -= 8;
      if (blockLen === 255) flushBlock();
    }
  };

  const resetTable = () => {
    keys.fill(-1);
    codeSize = minCodeSize + 1;
    nextCode = endCode + 1;
  };

  emit(clearCode);
  if (indices.length === 0) {
    emit(endCode);
  } else {
    let prefix = indices[0];
    for (let i = 1; i < indices.length; i++) {
      const k = indices[i];
      const combined = (prefix << 8) | k;
      let slot = ((combined * 2654435761) >>> 19) & HASH_MASK;
      let found = -1;
      while (true) {
        const entry = keys[slot];
        if (entry === -1) break;
        if (entry === combined) {
          found = vals[slot];
          break;
        }
        slot = (slot + 1) & HASH_MASK;
      }
      if (found !== -1) {
        prefix = found;
      } else {
        emit(prefix);
        if (nextCode < 4096) {
          keys[slot] = combined;
          vals[slot] = nextCode;
          if (nextCode === 1 << codeSize && codeSize < 12) codeSize++;
          nextCode++;
        } else {
          emit(clearCode);
          resetTable();
        }
        prefix = k;
      }
    }
    emit(prefix);
    emit(endCode);
  }

  if (bitCount > 0) {
    block[blockLen++] = bitBuf & 0xff;
    if (blockLen === 255) flushBlock();
  }
  flushBlock();
  out.u8(0); // block terminator
}

/**
 * Encodes an array of RGBA frames into a looping GIF89a Uint8Array.
 */
export function encodeGif(
  width: number,
  height: number,
  frames: GifFrame[],
  loopCount = 0,
): Uint8Array {
  if (width <= 0 || height <= 0 || !frames.length) {
    throw new Error('Invalid GIF dimensions or empty frame list.');
  }
  const pixelCount = width * height;
  const out = new ByteWriter(Math.max(65536, pixelCount * Math.min(4, frames.length)));

  // Header
  out.ascii('GIF89a');
  // Logical Screen Descriptor (no global color table; each frame carries a crisp local palette)
  out.u16(width);
  out.u16(height);
  out.u8(0x70); // color resolution = 8 bits/channel, no GCT
  out.u8(0); // background color index
  out.u8(0); // pixel aspect ratio

  // NETSCAPE2.0 looping extension (0 = loop forever)
  if (frames.length > 1) {
    out.u8(0x21);
    out.u8(0xff);
    out.u8(0x0b);
    out.ascii('NETSCAPE2.0');
    out.u8(0x03);
    out.u8(0x01);
    out.u16(loopCount);
    out.u8(0x00);
  }

  for (const frame of frames) {
    const { palette, colorBits, indices } = quantizeFrame(frame.rgba, pixelCount);
    const delayCs = Math.max(2, Math.round(frame.delayMs / 10));

    // Graphic Control Extension
    out.u8(0x21);
    out.u8(0xf9);
    out.u8(0x04);
    out.u8(0x04); // disposal = do not dispose (every frame overwrites full canvas)
    out.u16(delayCs);
    out.u8(0x00);
    out.u8(0x00);

    // Image Descriptor
    out.u8(0x2c);
    out.u16(0);
    out.u16(0);
    out.u16(width);
    out.u16(height);
    out.u8(0x80 | (colorBits - 1)); // local color table flag + size

    // Local Color Table
    out.bytes(palette);

    // LZW Image Data
    writeLzw(out, indices, Math.max(2, colorBits));
  }

  // GIF Trailer
  out.u8(0x3b);
  return out.toUint8Array();
}

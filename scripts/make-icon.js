// Generates assets/icons/icon.ico from the Aelix brand mark.
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

const SIZES = [16, 24, 32, 48, 64, 128, 256];

function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

function encodePNG(width, height, rgba) {
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0;
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; ihdr[9] = 6; // 8-bit RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function smooth(e0, e1, x) {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}
function sdRoundRect(px, py, cx, cy, hw, hh, r) {
  const dx = Math.abs(px - cx) - (hw - r);
  const dy = Math.abs(py - cy) - (hh - r);
  const ox = Math.max(dx, 0), oy = Math.max(dy, 0);
  return Math.hypot(ox, oy) + Math.min(Math.max(dx, dy), 0) - r;
}

// Sample one point in a 0..1 icon space. Returns [r,g,b,a] in 0..1.
function sample(x, y) {
  // Rounded square: full canvas with a small margin.
  const size = 0.92;
  const half = size / 2;
  const center = 0.5;
  const radius = size * 0.30;
  const dSquare = sdRoundRect(x, y, center, center, half, half, radius);
  const mask = 1 - smooth(-0.004, 0.004, dSquare);
  if (mask <= 0) return [0, 0, 0, 0];

  // Gradient (135deg: top-left #c7bcff -> bottom-right #8f7ee8).
  const t = clamp(((x + y) / 2) * 1, 0, 1);
  const g0 = [0xc7, 0xbc, 0xff], g1 = [0x8f, 0x7e, 0xe8];
  let r = lerp(g0[0], g1[0], t) / 255;
  let g = lerp(g0[1], g1[1], t) / 255;
  let b = lerp(g0[2], g1[2], t) / 255;

  // Bars from the CSS brand mark (38px box): bars 4x{10,18,13}, gap 3, radius 2,
  // bottom padding 9, group centered horizontally.
  const k = size / (38 / 38) * 1; // design coordinate scale
  // Map icon 0..1 to 38-unit design box centered in the canvas.
  const left = center - half;
  const dx = (x - left) / size * 38;
  const dy = (y - left) / size * 38;
  const bars = [10, 18, 13];
  const groupW = 4 * 3 + 3 * 2; // 18
  const startX = (38 - groupW) / 2;
  const bottom = 38 - 9;
  const barColor = [0x14, 0x14, 0x18];
  const barAlpha = 0.85;
  for (let i = 0; i < 3; i++) {
    const h = bars[i];
    const bx0 = startX + i * 7;
    const bx1 = bx0 + 4;
    const by1 = bottom;
    const by0 = bottom - h;
    const ocx = (bx0 + bx1) / 2;
    const ocy = (by0 + by1) / 2;
    const hw = (bx1 - bx0) / 2;
    const hh = (by1 - by0) / 2;
    const d = sdRoundRect(dx, dy, ocx, ocy, hw, hh, 2);
    // Convert design-space edge to icon-space edge for antialiasing.
    const edge = d / 38 * size;
    const bm = 1 - smooth(0, 0.004, edge + 0.002);
    if (bm > 0) {
      r = lerp(r, barColor[0] / 255, bm * barAlpha);
      g = lerp(g, barColor[1] / 255, bm * barAlpha);
      b = lerp(b, barColor[2] / 255, bm * barAlpha);
    }
  }
  return [r, g, b, mask];
}

function render(size) {
  const ss = 4; // supersampling
  const out = Buffer.alloc(size * size * 4);
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let sy = 0; sy < ss; sy++) {
        for (let sx = 0; sx < ss; sx++) {
          const x = (px + (sx + 0.5) / ss) / size;
          const y = (py + (sy + 0.5) / ss) / size;
          const c = sample(x, y);
          r += c[0] * c[3];
          g += c[1] * c[3];
          b += c[2] * c[3];
          a += c[3];
        }
      }
      const n = ss * ss;
      const alpha = a / n;
      const i = (py * size + px) * 4;
      if (alpha > 0) {
        out[i] = Math.round(r / a * 255);
        out[i + 1] = Math.round(g / a * 255);
        out[i + 2] = Math.round(b / a * 255);
      }
      out[i + 3] = Math.round(alpha * 255);
    }
  }
  return encodePNG(size, size, out);
}

const pngs = SIZES.map((s) => render(s));

const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2); // icon type
header.writeUInt16LE(SIZES.length, 4);

let offset = 6 + 16 * SIZES.length;
const entries = [];
for (let i = 0; i < SIZES.length; i++) {
  const size = SIZES[i];
  const e = Buffer.alloc(16);
  e[0] = size >= 256 ? 0 : size;
  e[1] = size >= 256 ? 0 : size;
  e[2] = 0; e[3] = 0;
  e.writeUInt16LE(1, 4);
  e.writeUInt16LE(32, 6);
  e.writeUInt32LE(pngs[i].length, 8);
  e.writeUInt32LE(offset, 12);
  offset += pngs[i].length;
  entries.push(e);
}

const ico = Buffer.concat([header, ...entries, ...pngs]);
const outDir = path.join(__dirname, '..', 'assets', 'icons');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'icon.ico'), ico);
// Also keep a 256px PNG for the app window icon.
fs.writeFileSync(path.join(outDir, 'icon.png'), pngs[SIZES.length - 1]);
console.log('Wrote assets/icons/icon.ico (' + ico.length + ' bytes) and icon.png');

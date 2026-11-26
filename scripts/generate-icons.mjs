// Generates the PWA icons without requiring a native image library.
// Run: node scripts/generate-icons.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const TEAL = [15, 118, 110];
const WHITE = [255, 255, 255];

const table = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) crc = table[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
}

function distanceToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lengthSquared = dx * dx + dy * dy;
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lengthSquared));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function draw(size, scale) {
  const strokes = [
    [0.56, 0.22, 0.56, 0.8], // vertical
    [0.32, 0.29, 0.72, 0.29], // top bar
    [0.32, 0.43, 0.72, 0.43], // second bar
    [0.72, 0.29, 0.34, 0.62], // diagonal leg
    [0.28, 0.8, 0.76, 0.8], // base
  ];
  const thickness = size * 0.04 * scale;
  const pixels = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      // Map into a centred square so maskable icons keep content in the safe zone.
      const nx = 0.5 + (x / size - 0.5) / scale;
      const ny = 0.5 + (y / size - 0.5) / scale;
      const white = strokes.some(([x1, y1, x2, y2]) =>
        distanceToSegment(nx, ny, x1, y1, x2, y2) <= thickness / size,
      );
      const color = white ? WHITE : TEAL;
      const offset = (y * size + x) * 4;
      pixels[offset] = color[0];
      pixels[offset + 1] = color[1];
      pixels[offset + 2] = color[2];
      pixels[offset + 3] = 255;
    }
  }
  return pixels;
}

function png(size, scale) {
  const pixels = draw(size, scale);
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y += 1) {
    raw[y * (size * 4 + 1)] = 0; // filter: none
    pixels.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const publicDir = new URL('../public/', import.meta.url);
mkdirSync(publicDir, { recursive: true });

writeFileSync(new URL('icon-192.png', publicDir), png(192, 1));
writeFileSync(new URL('icon-512.png', publicDir), png(512, 1));
writeFileSync(new URL('maskable-512.png', publicDir), png(512, 0.72));
writeFileSync(new URL('apple-touch-icon.png', publicDir), png(180, 1));
console.log('PWA icons written to frontend/public');

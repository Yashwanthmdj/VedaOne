const fs = require('fs');
const zlib = require('zlib');

function crc32(buffer) {
  let crc = ~0;
  for (let index = 0; index < buffer.length; index += 1) {
    crc ^= buffer[index];
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }
  return ~crc >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const typeBuffer = Buffer.from(type);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])));
  return Buffer.concat([length, typeBuffer, data, crc]);
}

function createPng(size, draw) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8;
  header[9] = 6;
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y += 1) {
    const row = y * (size * 4 + 1);
    raw[row] = 0;
    for (let x = 0; x < size; x += 1) {
      const [red, green, blue, alpha] = draw(x, y, size);
      const offset = row + 1 + x * 4;
      raw[offset] = red;
      raw[offset + 1] = green;
      raw[offset + 2] = blue;
      raw[offset + 3] = alpha;
    }
  }
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const gold = [180, 138, 72, 255];
const maroon = [134, 63, 50, 255];

function lotus(x, y, size) {
  const center = (size - 1) / 2;
  const unit = size / 128;
  const cx = center;
  const cy = center + 4 * unit;
  for (let petal = 0; petal < 8; petal += 1) {
    const angle = (Math.PI * 2 * petal) / 8 - Math.PI / 2;
    const px = cx + Math.cos(angle) * 26 * unit;
    const py = cy + Math.sin(angle) * 26 * unit;
    const dx = x - px;
    const dy = y - py;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const localX = dx * cos + dy * sin;
    const localY = -dx * sin + dy * cos;
    const rx = 14 * unit;
    const ry = 28 * unit;
    const ellipse = (localX * localX) / (rx * rx) + (localY * localY) / (ry * ry);
    if (ellipse <= 1 && ellipse >= 0.68) {
      return gold;
    }
  }
  const distance = Math.hypot(x - cx, y - cy);
  if (distance <= 8 * unit) {
    return maroon;
  }
  if (distance <= 16 * unit && distance >= 16 * unit - 2.4 * unit) {
    return gold;
  }
  return [0, 0, 0, 0];
}

fs.writeFileSync('assets/images/splash-icon.png', createPng(256, lotus));

import { deflateSync } from 'node:zlib'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'icons')
const bg = [16, 17, 19, 255]
const ink = [236, 234, 230, 255]
const accent = [214, 242, 92, 255]

function crc32(buffer) {
  let crc = ~0
  for (const byte of buffer) {
    crc ^= byte
    for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1))
  }
  return ~crc >>> 0
}

function chunk(type, data) {
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length)
  const name = Buffer.from(type)
  const checksum = Buffer.alloc(4)
  checksum.writeUInt32BE(crc32(Buffer.concat([name, data])))
  return Buffer.concat([length, name, data, checksum])
}

function png(size, pixels) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const header = Buffer.alloc(13)
  header.writeUInt32BE(size, 0)
  header.writeUInt32BE(size, 4)
  header[8] = 8
  header[9] = 6
  const raw = Buffer.alloc(size * (size * 4 + 1))
  for (let y = 0; y < size; y += 1) {
    const row = y * (size * 4 + 1)
    raw[row] = 0
    for (let x = 0; x < size; x += 1) {
      const source = (y * size + x) * 4
      const target = row + 1 + x * 4
      raw[target] = pixels[source]
      raw[target + 1] = pixels[source + 1]
      raw[target + 2] = pixels[source + 2]
      raw[target + 3] = pixels[source + 3]
    }
  }
  return Buffer.concat([
    signature,
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

function paint(size) {
  const pixels = new Uint8Array(size * size * 4)
  const radius = size * 0.22
  const cx = (size - 1) / 2
  const cy = (size - 1) / 2
  const rx = size * 0.3
  const ry = size * 0.15
  const stroke = Math.max(1, size * 0.045)
  const pupil = size * 0.075
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const dx = x - cx
      const dy = y - cy
      const inside = rounded(dx, dy, size, radius)
      const eye = Math.hypot(dx / rx, dy / ry)
      const edge = Math.abs(eye - 1) * Math.min(rx, ry)
      const pupilDistance = Math.hypot(dx, dy)
      const color = !inside ? [0, 0, 0, 0] : pupilDistance <= pupil ? accent : edge <= stroke ? ink : bg
      pixels.set(color, (y * size + x) * 4)
    }
  }
  return pixels
}

function rounded(dx, dy, size, radius) {
  const half = size / 2
  const ax = Math.abs(dx)
  const ay = Math.abs(dy)
  const box = half - radius
  if (ax <= box || ay <= box) return ax <= half && ay <= half
  return (ax - box) ** 2 + (ay - box) ** 2 <= radius ** 2
}

mkdirSync(root, { recursive: true })
for (const size of [16, 32, 48, 128]) {
  writeFileSync(join(root, `${size}.png`), png(size, paint(size)))
}

const CRC32_POLY = 0xedb88320;
const CRC32_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n += 1) {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? (CRC32_POLY ^ (c >>> 1)) >>> 0 : c >>> 1;
  CRC32_TABLE[n] = c >>> 0;
}

export function crc32UpdateByte(crc: number, byte: number): number {
  return (CRC32_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8)) >>> 0;
}

export function crc32UpdateBytes(crc: number, data: Uint8Array): number {
  let next = crc >>> 0;
  for (const byte of data) next = crc32UpdateByte(next, byte);
  return next;
}

export function crc32(data: Uint8Array): number {
  return (crc32UpdateBytes(0xffffffff, data) ^ 0xffffffff) >>> 0;
}

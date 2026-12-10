import { Inflate } from "fflate";
import { crc32UpdateByte, crc32UpdateBytes } from "../crc32.ts";
export { crc32 } from "../crc32.ts";
import type { ZipCryptoCrackTarget } from "../types.ts";

const STREAM_CHUNK_SIZE = 64 * 1024;

export const ZIPCRYPTO_VERIFY_MAX_ENCRYPTED_PAYLOAD_BYTES = 32 * 1024 * 1024;
export const ZIPCRYPTO_VERIFY_MAX_UNCOMPRESSED_BYTES = 64 * 1024 * 1024;

function finalizeCrc32(internalState: number): number {
  return (internalState ^ 0xffffffff) >>> 0;
}

export type ZipCryptoKeys = [number, number, number];

interface ZipCryptoDecryptor {
  keys: ZipCryptoKeys;
}

export function createZipCryptoKeys(password: Uint8Array): ZipCryptoKeys {
  const keys: ZipCryptoKeys = [0x12345678, 0x23456789, 0x34567890];
  for (const byte of password) updateZipCryptoKeys(keys, byte);
  return keys;
}

export function updateZipCryptoKeys(keys: ZipCryptoKeys, plainByte: number): void {
  keys[0] = crc32UpdateByte(keys[0], plainByte);
  keys[1] = (keys[1] + (keys[0] & 0xff)) >>> 0;
  keys[1] = (Math.imul(keys[1], 134775813) + 1) >>> 0;
  keys[2] = crc32UpdateByte(keys[2], (keys[1] >>> 24) & 0xff);
}

export function decryptZipCryptoByte(keys: ZipCryptoKeys): number {
  const temp = (keys[2] | 2) >>> 0;
  return (Math.imul(temp, temp ^ 1) >>> 8) & 0xff;
}

function createDecryptor(password: string): ZipCryptoDecryptor {
  return { keys: createZipCryptoKeys(new TextEncoder().encode(password)) };
}

function decryptChunk(decryptor: ZipCryptoDecryptor, encrypted: Uint8Array): Uint8Array {
  const plain = new Uint8Array(encrypted.length);
  for (let index = 0; index < encrypted.length; index += 1) {
    const plainByte = encrypted[index] ^ decryptZipCryptoByte(decryptor.keys);
    plain[index] = plainByte;
    updateZipCryptoKeys(decryptor.keys, plainByte);
  }
  return plain;
}

export function decryptZipCryptoEntryWithKeys(
  encryptedData: Uint8Array,
  initialKeys: ZipCryptoKeys,
): Uint8Array {
  return decryptChunk(
    { keys: [initialKeys[0] >>> 0, initialKeys[1] >>> 0, initialKeys[2] >>> 0] },
    encryptedData,
  );
}

/**
 * Decrypts a complete traditional PKWARE encrypted entry blob, including its
 * 12-byte encryption header. The returned bytes therefore also include the
 * decrypted header at indexes 0..11.
 *
 * Verification itself uses the streaming decryptor above and does not allocate
 * this whole output buffer; this helper remains useful for small fixtures and
 * diagnostic tooling.
 */
export function decryptZipCryptoEntry(encryptedData: Uint8Array, password: string): Uint8Array {
  return decryptChunk(createDecryptor(password), encryptedData);
}

class InflatedSizeLimitError extends Error {
  constructor() {
    super("inflated payload exceeds declared size");
    this.name = "InflatedSizeLimitError";
  }
}

function encryptedPayload(target: ZipCryptoCrackTarget): Uint8Array {
  return target.encryptedData.subarray(12);
}

function verifyStoredPayload(
  decryptor: ZipCryptoDecryptor,
  payload: Uint8Array,
  target: ZipCryptoCrackTarget,
): boolean {
  if (payload.length !== target.uncompressedSize) return false;
  let crcState = 0xffffffff;
  for (let offset = 0; offset < payload.length; offset += STREAM_CHUNK_SIZE) {
    const plainChunk = decryptChunk(decryptor, payload.slice(offset, offset + STREAM_CHUNK_SIZE));
    crcState = crc32UpdateBytes(crcState, plainChunk);
  }
  return finalizeCrc32(crcState) === target.crc32 >>> 0;
}

function verifyDeflatePayload(
  decryptor: ZipCryptoDecryptor,
  payload: Uint8Array,
  target: ZipCryptoCrackTarget,
): boolean {
  // Some valid empty Deflate entries omit the otherwise normal two-byte empty
  // final block. Accept exactly that zero-length special case; non-empty
  // payloads are still decoded as real DEFLATE streams below.
  if (payload.length === 0) {
    return target.uncompressedSize === 0 && target.crc32 >>> 0 === 0;
  }

  let emittedBytes = 0;
  let crcState = 0xffffffff;
  let reachedFinalBlock = false;
  const inflater = new Inflate((chunk: Uint8Array, final: boolean) => {
    emittedBytes += chunk.length;
    // Throwing through fflate's synchronous push path is deliberate: it stops
    // bitstream consumption immediately rather than letting a crafted stream
    // expand far beyond the ZIP header's declared uncompressed size.
    if (emittedBytes > target.uncompressedSize) throw new InflatedSizeLimitError();
    crcState = crc32UpdateBytes(crcState, chunk);
    if (final) reachedFinalBlock = true;
  });

  try {
    for (let offset = 0; offset < payload.length; offset += STREAM_CHUNK_SIZE) {
      const end = Math.min(payload.length, offset + STREAM_CHUNK_SIZE);
      const plainChunk = decryptChunk(decryptor, payload.slice(offset, end));
      inflater.push(plainChunk, end === payload.length);
    }
  } catch {
    return false;
  }

  return (
    reachedFinalBlock &&
    emittedBytes === target.uncompressedSize &&
    finalizeCrc32(crcState) === target.crc32 >>> 0
  );
}

/**
 * Verifies a candidate with zero practical false positives. The one-byte
 * header check is only a fast rejection step; apparent matches are confirmed
 * by inflating (when needed) and checking both exact plaintext length and the
 * complete CRC-32.
 *
 * Both decryption and inflation are streaming. Inflated bytes are counted and
 * CRCed incrementally and are never materialized as a whole, while declared
 * sizes above the browser safety bounds are rejected up front.
 */
export function verifyZipCryptoWithKeys(
  target: ZipCryptoCrackTarget,
  initialKeys: ZipCryptoKeys,
): boolean {
  if (
    target.encryptedData.length < 12 ||
    !Number.isSafeInteger(target.uncompressedSize) ||
    target.uncompressedSize < 0 ||
    target.uncompressedSize > ZIPCRYPTO_VERIFY_MAX_UNCOMPRESSED_BYTES
  ) {
    return false;
  }
  const payload = encryptedPayload(target);
  if (payload.length > ZIPCRYPTO_VERIFY_MAX_ENCRYPTED_PAYLOAD_BYTES) return false;

  const decryptor: ZipCryptoDecryptor = {
    keys: [initialKeys[0] >>> 0, initialKeys[1] >>> 0, initialKeys[2] >>> 0],
  };
  const header = decryptChunk(decryptor, target.encryptedData.slice(0, 12));
  if (header[11] !== target.checkByte) return false;

  if (target.compressionMethod === 0) return verifyStoredPayload(decryptor, payload, target);
  if (target.compressionMethod === 8) return verifyDeflatePayload(decryptor, payload, target);
  return false;
}

export function verifyZipCryptoCandidate(target: ZipCryptoCrackTarget, password: string): boolean {
  return verifyZipCryptoWithKeys(target, createZipCryptoKeys(new TextEncoder().encode(password)));
}

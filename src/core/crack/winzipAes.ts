import type { WinZipAesCrackTarget } from "../types.ts";

const PBKDF2_ITERATIONS = 1000;
const SHA1_BLOCK_SIZE = 64;
const HMAC_STREAM_CHUNK_SIZE = 64 * 1024;
export const WINZIP_AES_VERIFY_MAX_ENCRYPTED_PAYLOAD_BYTES = 64 * 1024 * 1024;
const encoder = new TextEncoder();

function rotateLeft(value: number, bits: number): number {
  return ((value << bits) | (value >>> (32 - bits))) >>> 0;
}

function writeSha1Digest(state: readonly number[]): Uint8Array {
  const digest = new Uint8Array(20);
  const out = new DataView(digest.buffer);
  for (let index = 0; index < 5; index += 1) out.setUint32(index * 4, state[index], false);
  return digest;
}

/** Incremental SHA-1 implementation with bounded memory use. */
export class Sha1Digest {
  private state = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0];
  private readonly pending = new Uint8Array(SHA1_BLOCK_SIZE);
  private pendingLength = 0;
  private totalBytes = 0;

  update(message: Uint8Array): void {
    this.totalBytes += message.length;
    let offset = 0;

    if (this.pendingLength > 0) {
      const needed = SHA1_BLOCK_SIZE - this.pendingLength;
      const copied = Math.min(needed, message.length);
      this.pending.set(message.slice(0, copied), this.pendingLength);
      this.pendingLength += copied;
      offset += copied;
      if (this.pendingLength === SHA1_BLOCK_SIZE) {
        this.compress(this.pending, 0);
        this.pendingLength = 0;
      }
    }

    while (offset + SHA1_BLOCK_SIZE <= message.length) {
      this.compress(message, offset);
      offset += SHA1_BLOCK_SIZE;
    }

    if (offset < message.length) {
      const rest = message.length - offset;
      this.pending.set(message.slice(offset), 0);
      this.pendingLength = rest;
    }
  }

  digest(): Uint8Array {
    const bitLengthLow = (this.totalBytes << 3) >>> 0;
    const bitLengthHigh = Math.floor(this.totalBytes / 0x20000000) >>> 0;
    const finalLength = this.pendingLength < 56 ? SHA1_BLOCK_SIZE : SHA1_BLOCK_SIZE * 2;
    const finalBlocks = new Uint8Array(finalLength);
    finalBlocks.set(this.pending.slice(0, this.pendingLength));
    finalBlocks[this.pendingLength] = 0x80;
    const view = new DataView(finalBlocks.buffer);
    view.setUint32(finalLength - 4, bitLengthLow, false);
    view.setUint32(finalLength - 8, bitLengthHigh, false);
    for (let offset = 0; offset < finalLength; offset += SHA1_BLOCK_SIZE) {
      this.compress(finalBlocks, offset);
    }
    return writeSha1Digest(this.state);
  }

  private compress(block: Uint8Array, blockOffset: number): void {
    const words = new Uint32Array(80);
    for (let index = 0; index < 16; index += 1) {
      const at = blockOffset + index * 4;
      words[index] = (
        (block[at] << 24) |
        (block[at + 1] << 16) |
        (block[at + 2] << 8) |
        block[at + 3]
      ) >>> 0;
    }
    for (let index = 16; index < 80; index += 1) {
      words[index] = rotateLeft(words[index - 3] ^ words[index - 8] ^ words[index - 14] ^ words[index - 16], 1);
    }

    let [h0, h1, h2, h3, h4] = this.state;
    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;

    for (let index = 0; index < 80; index += 1) {
      let f: number;
      let k: number;
      if (index < 20) {
        f = (b & c) | (~b & d);
        k = 0x5a827999;
      } else if (index < 40) {
        f = b ^ c ^ d;
        k = 0x6ed9eba1;
      } else if (index < 60) {
        f = (b & c) | (b & d) | (c & d);
        k = 0x8f1bbcdc;
      } else {
        f = b ^ c ^ d;
        k = 0xca62c1d6;
      }
      const temp = (rotateLeft(a, 5) + f + e + k + words[index]) >>> 0;
      e = d;
      d = c;
      c = rotateLeft(b, 30);
      b = a;
      a = temp;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    this.state = [h0, h1, h2, h3, h4];
  }
}

/** Pure TypeScript SHA-1, used when a one-shot digest is convenient. */
export function sha1Bytes(message: Uint8Array): Uint8Array {
  const digest = new Sha1Digest();
  digest.update(message);
  return digest.digest();
}

/** Incremental HMAC-SHA1; updates do not copy or retain the message chunks. */
export class HmacSha1Stream {
  private readonly inner = new Sha1Digest();
  private readonly outerPrefix = new Uint8Array(SHA1_BLOCK_SIZE);

  constructor(key: Uint8Array) {
    let effectiveKey = key;
    if (effectiveKey.length > SHA1_BLOCK_SIZE) effectiveKey = sha1Bytes(effectiveKey);
    const paddedKey = new Uint8Array(SHA1_BLOCK_SIZE);
    paddedKey.set(effectiveKey);

    const innerPrefix = new Uint8Array(SHA1_BLOCK_SIZE);
    for (let index = 0; index < SHA1_BLOCK_SIZE; index += 1) {
      innerPrefix[index] = paddedKey[index] ^ 0x36;
      this.outerPrefix[index] = paddedKey[index] ^ 0x5c;
    }
    this.inner.update(innerPrefix);
  }

  update(message: Uint8Array): void {
    this.inner.update(message);
  }

  digest(): Uint8Array {
    const innerDigest = this.inner.digest();
    const outer = new Sha1Digest();
    outer.update(this.outerPrefix);
    outer.update(innerDigest);
    return outer.digest();
  }
}

export function hmacSha1Pure(key: Uint8Array, message: Uint8Array): Uint8Array {
  const hmac = new HmacSha1Stream(key);
  hmac.update(message);
  return hmac.digest();
}

/** HMAC over a potentially large ciphertext without materializing a second copy. */
export function hmacSha1PureStreaming(key: Uint8Array, message: Uint8Array): Uint8Array {
  const hmac = new HmacSha1Stream(key);
  for (let offset = 0; offset < message.length; offset += HMAC_STREAM_CHUNK_SIZE) {
    hmac.update(message.subarray(offset, offset + HMAC_STREAM_CHUNK_SIZE));
  }
  return hmac.digest();
}

export function pbkdf2HmacSha1Pure(
  password: Uint8Array,
  salt: Uint8Array,
  iterations: number,
  derivedLength: number,
): Uint8Array {
  const blockCount = Math.ceil(derivedLength / 20);
  const derived = new Uint8Array(blockCount * 20);
  const blockSalt = new Uint8Array(salt.length + 4);
  blockSalt.set(salt);

  for (let block = 1; block <= blockCount; block += 1) {
    new DataView(blockSalt.buffer).setUint32(salt.length, block, false);
    let u = hmacSha1Pure(password, blockSalt);
    const result = u.slice();
    for (let iteration = 1; iteration < iterations; iteration += 1) {
      u = hmacSha1Pure(password, u);
      for (let index = 0; index < 20; index += 1) result[index] ^= u[index];
    }
    derived.set(result, (block - 1) * 20);
  }
  return derived.slice(0, derivedLength);
}

function exactArrayBuffer(data: Uint8Array): ArrayBuffer {
  return data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer;
}

function webCrypto(): Crypto | null {
  return typeof globalThis.crypto !== "undefined" && globalThis.crypto.subtle ? globalThis.crypto : null;
}

export async function pbkdf2HmacSha1(
  password: Uint8Array,
  salt: Uint8Array,
  iterations: number,
  derivedLength: number,
): Promise<Uint8Array> {
  const cryptoApi = webCrypto();
  if (!cryptoApi) return pbkdf2HmacSha1Pure(password, salt, iterations, derivedLength);
  try {
    const key = await cryptoApi.subtle.importKey("raw", exactArrayBuffer(password), "PBKDF2", false, [
      "deriveBits",
    ]);
    const bits = await cryptoApi.subtle.deriveBits(
      {
        name: "PBKDF2",
        hash: "SHA-1",
        salt: exactArrayBuffer(salt),
        iterations,
      },
      key,
      derivedLength * 8,
    );
    return new Uint8Array(bits);
  } catch {
    return pbkdf2HmacSha1Pure(password, salt, iterations, derivedLength);
  }
}

export async function hmacSha1(key: Uint8Array, message: Uint8Array): Promise<Uint8Array> {
  const cryptoApi = webCrypto();
  if (!cryptoApi) return hmacSha1Pure(key, message);
  try {
    const cryptoKey = await cryptoApi.subtle.importKey(
      "raw",
      exactArrayBuffer(key),
      { name: "HMAC", hash: "SHA-1" },
      false,
      ["sign"],
    );
    return new Uint8Array(await cryptoApi.subtle.sign("HMAC", cryptoKey, exactArrayBuffer(message)));
  } catch {
    return hmacSha1Pure(key, message);
  }
}

function bytesEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let index = 0; index < a.length; index += 1) difference |= a[index] ^ b[index];
  return difference === 0;
}

/**
 * WinZip AES verification. PBKDF2-HMAC-SHA1 output layout is
 * encryption-key || authentication-key || two password-verification bytes.
 * A two-byte hit is always confirmed with the HMAC-SHA1-80 authentication
 * code over the complete encrypted payload, eliminating false positives.
 *
 * The authentication pass uses the incremental pure-TS HMAC implementation.
 * It accepts ciphertext in bounded chunks, so even multi-megabyte archives do
 * not require a second contiguous copy merely for WebCrypto's one-shot API.
 */
export async function verifyWinZipAesCandidate(
  target: WinZipAesCrackTarget,
  password: string,
): Promise<boolean> {
  if (target.encryptedData.length > WINZIP_AES_VERIFY_MAX_ENCRYPTED_PAYLOAD_BYTES) return false;
  const keyLength = 8 * (target.aesStrength + 1);
  const derivedLength = keyLength * 2 + 2;
  const derived = await pbkdf2HmacSha1(
    encoder.encode(password),
    target.salt,
    PBKDF2_ITERATIONS,
    derivedLength,
  );

  const verification = derived.slice(keyLength * 2, keyLength * 2 + 2);
  if (!bytesEqual(verification, target.pwdVerify)) return false;

  const authenticationKey = derived.slice(keyLength, keyLength * 2);
  const authentication = hmacSha1PureStreaming(authenticationKey, target.encryptedData);
  return bytesEqual(authentication.slice(0, target.authCode.length), target.authCode);
}

const K = new Uint32Array([
  0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
  0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
  0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
  0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
  0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
  0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
  0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
  0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2,
]);

function rotr(x: number, n: number): number { return (x >>> n) | (x << (32 - n)); }

export class Sha256 {
  private state = new Uint32Array([0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]);
  private readonly block = new Uint8Array(64);
  private blockLength = 0;
  private totalBytes = 0;

  update(data: Uint8Array): void {
    this.totalBytes += data.length;
    let offset = 0;
    if (this.blockLength) {
      const take = Math.min(64 - this.blockLength, data.length);
      this.block.set(data.subarray(0, take), this.blockLength);
      this.blockLength += take;
      offset += take;
      if (this.blockLength === 64) { this.compress(this.block, 0); this.blockLength = 0; }
    }
    while (offset + 64 <= data.length) { this.compress(data, offset); offset += 64; }
    if (offset < data.length) {
      this.block.set(data.subarray(offset));
      this.blockLength = data.length - offset;
    }
  }

  digest(): Uint8Array {
    const bitLow = (this.totalBytes << 3) >>> 0;
    const bitHigh = Math.floor(this.totalBytes / 0x20000000) >>> 0;
    const finalLength = this.blockLength < 56 ? 64 : 128;
    const final = new Uint8Array(finalLength);
    final.set(this.block.subarray(0, this.blockLength));
    final[this.blockLength] = 0x80;
    const view = new DataView(final.buffer);
    view.setUint32(finalLength - 8, bitHigh, false);
    view.setUint32(finalLength - 4, bitLow, false);
    this.compress(final, 0);
    if (finalLength === 128) this.compress(final, 64);
    const out = new Uint8Array(32);
    const outView = new DataView(out.buffer);
    for (let i = 0; i < 8; i += 1) outView.setUint32(i * 4, this.state[i], false);
    return out;
  }

  private compress(data: Uint8Array, offset: number): void {
    const w = new Uint32Array(64);
    for (let i = 0; i < 16; i += 1) {
      const at = offset + i * 4;
      w[i] = ((data[at] << 24) | (data[at + 1] << 16) | (data[at + 2] << 8) | data[at + 3]) >>> 0;
    }
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let [a,b,c,d,e,f,g,h] = this.state;
    for (let i = 0; i < 64; i += 1) {
      const s1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + s1 + ch + K[i] + w[i]) >>> 0;
      const s0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (s0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    this.state[0] = (this.state[0] + a) >>> 0;
    this.state[1] = (this.state[1] + b) >>> 0;
    this.state[2] = (this.state[2] + c) >>> 0;
    this.state[3] = (this.state[3] + d) >>> 0;
    this.state[4] = (this.state[4] + e) >>> 0;
    this.state[5] = (this.state[5] + f) >>> 0;
    this.state[6] = (this.state[6] + g) >>> 0;
    this.state[7] = (this.state[7] + h) >>> 0;
  }
}

export function sha256(data: Uint8Array): Uint8Array {
  const digest = new Sha256();
  digest.update(data);
  return digest.digest();
}

export function hmacSha256Pure(key: Uint8Array, message: Uint8Array): Uint8Array {
  let effective = key;
  if (effective.length > 64) effective = sha256(effective);
  const inner = new Uint8Array(64);
  const outer = new Uint8Array(64);
  for (let i = 0; i < 64; i += 1) {
    const b = i < effective.length ? effective[i] : 0;
    inner[i] = b ^ 0x36;
    outer[i] = b ^ 0x5c;
  }
  const innerHash = new Sha256();
  innerHash.update(inner);
  innerHash.update(message);
  const outerHash = new Sha256();
  outerHash.update(outer);
  outerHash.update(innerHash.digest());
  return outerHash.digest();
}

export function pbkdf2HmacSha256Pure(password: Uint8Array, salt: Uint8Array, iterations: number, derivedLength: number): Uint8Array {
  const blocks = Math.ceil(derivedLength / 32);
  const out = new Uint8Array(blocks * 32);
  const blockSalt = new Uint8Array(salt.length + 4);
  blockSalt.set(salt);
  const view = new DataView(blockSalt.buffer);
  for (let block = 1; block <= blocks; block += 1) {
    view.setUint32(salt.length, block, false);
    let u = hmacSha256Pure(password, blockSalt);
    const result = u.slice();
    for (let i = 1; i < iterations; i += 1) {
      u = hmacSha256Pure(password, u);
      for (let j = 0; j < 32; j += 1) result[j] ^= u[j];
    }
    out.set(result, (block - 1) * 32);
  }
  return out.slice(0, derivedLength);
}

function exactArrayBuffer(data: Uint8Array): ArrayBuffer {
  return data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer;
}

export async function pbkdf2HmacSha256(password: Uint8Array, salt: Uint8Array, iterations: number, derivedLength: number): Promise<Uint8Array> {
  const cryptoApi = globalThis.crypto?.subtle ? globalThis.crypto : null;
  if (!cryptoApi) return pbkdf2HmacSha256Pure(password, salt, iterations, derivedLength);
  try {
    const key = await cryptoApi.subtle.importKey("raw", exactArrayBuffer(password), "PBKDF2", false, ["deriveBits"]);
    const bits = await cryptoApi.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: exactArrayBuffer(salt), iterations }, key, derivedLength * 8);
    return new Uint8Array(bits);
  } catch {
    return pbkdf2HmacSha256Pure(password, salt, iterations, derivedLength);
  }
}

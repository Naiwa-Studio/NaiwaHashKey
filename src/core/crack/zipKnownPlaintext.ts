import { BlobReader, BlobWriter, ZipReader, ZipWriter } from "@zip.js/zip.js";
import type { Entry, FileEntry } from "@zip.js/zip.js";
import { deflateSync, inflateSync } from "fflate";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import type { ZipCryptoCrackTarget } from "../types.ts";
import { crc32 } from "../crc32.ts";
import { isTauriDesktop } from "./sshClient.ts";
import {
  decryptZipCryptoByte,
  decryptZipCryptoEntryWithKeys,
  verifyZipCryptoWithKeys,
} from "./zipCrypto.ts";
import type { ZipCryptoKeys } from "./zipCrypto.ts";

export const ZIP_KPA_MIN_PLAINTEXT_BYTES = 12;
export const ZIP_KPA_MAX_Z_REDUCE_BYTES = 65536;

const CRC32_POLY = 0xedb88320;
const MULT = 134775813; // 0x08088405
const MULT_INV = 0xd94fa8cd; // MULT * MULT_INV == 1 (mod 2^32)

export interface ZipKpaProgress {
  phase: "z-reduce" | "search";
  done: number;
  total: number;
  zCandidatesRemaining: number;
  speed: number;
  elapsedMs: number;
  etaSeconds: number | null;
}

export interface ZipKpaResult {
  status: "found" | "not_found" | "cancelled" | "error";
  keys?: ZipCryptoKeys;
  keysHex?: string;
  zCandidatesChecked: number;
  zCandidatesTotal: number;
  elapsedMs: number;
  engine: "rust-native" | "browser-worker" | "js-inline";
  errorMessage?: string;
}

export interface KnownHeaderPreset {
  id: string;
  label: string;
  note: string;
  hex: string;
}

export const KNOWN_FILE_HEADER_PRESETS: ReadonlyArray<KnownHeaderPreset> = [
  {
    id: "png",
    label: "PNG 图片前 16 字节（签名 + IHDR）",
    note: "仅适用于「存储(Store/未压缩)」的 PNG 文件",
    hex: "89 50 4E 47 0D 0A 1A 0A 00 00 00 0D 49 48 44 52",
  },
  {
    id: "zip_inner",
    label: "内嵌 ZIP 文件头前 14 字节（常见无压缩）",
    note: "适用于 Store 嵌套 ZIP（PK\\x03\\x04）",
    hex: "50 4B 03 04 14 00 00 00 08 00",
  },
  {
    id: "jpg_jfif",
    label: "JPEG (JFIF) 图片前 16 字节",
    note: "适用于标准 JFIF 格式的 Store JPEG 文件",
    hex: "FF D8 FF E0 00 10 4A 46 49 46 00 01 01 00 00 01",
  },
];

// --- Lazy-initialized Biham-Kocher lookup tables ---

interface KpaTables {
  crcTab: Uint32Array;
  crcInv: Uint8Array;
  /** For each keystream byte k (0..255), the 64 valid 14-bit values (bits [15..2] of Z). */
  z14ForK: Uint16Array[];
  /**
   * Indexed by (k << 6) | top6, where top6 = (z14 >>> 10) & 0x3f.
   * Each entry packs (idx6 << 16) | z14.
   */
  z14ByKTop6: Uint32Array[];
  /** msbProd[d] = list of v0 in 0..255 such that ((v0 * MULT) >>> 24) === d */
  msbProd: Uint8Array[];
  /** msbProdInv[d] = list of d0 in 0..255 such that ((d0 * MULT_INV) >>> 24) === d */
  msbProdInv: Uint8Array[];
}

let cachedTables: KpaTables | null = null;

function getTables(): KpaTables {
  if (cachedTables) return cachedTables;

  const crcTab = new Uint32Array(256);
  const crcInv = new Uint8Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let bit = 0; bit < 8; bit += 1) {
      c = c & 1 ? (CRC32_POLY ^ (c >>> 1)) >>> 0 : c >>> 1;
    }
    crcTab[n] = c >>> 0;
    crcInv[c >>> 24] = n;
  }

  const z14Lists: number[][] = Array.from({ length: 256 }, () => []);
  const z14ByKTop6Lists: number[][] = Array.from({ length: 256 * 64 }, () => []);
  for (let z14 = 0; z14 < 0x10000; z14 += 4) {
    const temp = (z14 | 2) >>> 0;
    const k = (Math.imul(temp, temp ^ 1) >>> 8) & 0xff;
    const idx6 = z14Lists[k].length;
    z14Lists[k].push(z14);
    const top6 = (z14 >>> 10) & 0x3f;
    z14ByKTop6Lists[(k << 6) | top6].push((idx6 << 16) | z14);
  }

  const z14ForK = z14Lists.map((arr) => Uint16Array.from(arr));
  const z14ByKTop6 = z14ByKTop6Lists.map((arr) => Uint32Array.from(arr));

  const msbProdLists: number[][] = Array.from({ length: 256 }, () => []);
  const msbProdInvLists: number[][] = Array.from({ length: 256 }, () => []);
  for (let b = 0; b < 256; b += 1) {
    msbProdLists[(Math.imul(b, MULT) >>> 24) & 0xff].push(b);
    msbProdInvLists[(Math.imul(b, MULT_INV) >>> 24) & 0xff].push(b);
  }

  cachedTables = {
    crcTab,
    crcInv,
    z14ForK,
    z14ByKTop6,
    msbProd: msbProdLists.map((arr) => Uint8Array.from(arr)),
    msbProdInv: msbProdInvLists.map((arr) => Uint8Array.from(arr)),
  };
  return cachedTables;
}

function nowMs(): number {
  return typeof performance !== "undefined" ? performance.now() : Date.now();
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function formatZipCryptoKeys(keys: ZipCryptoKeys): string {
  return keys.map((k) => (k >>> 0).toString(16).padStart(8, "0")).join(" ");
}

export function parseHexBytes(input: string): Uint8Array {
  const cleaned = input.replace(/0x/gi, "").replace(/[\s,:-]+/g, "");
  if (cleaned.length === 0) return new Uint8Array();
  if (cleaned.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(cleaned)) {
    throw new Error("十六进制格式无效：请输入偶数个 0-9 / A-F 字符（可用空格分隔）。");
  }
  const out = new Uint8Array(cleaned.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = Number.parseInt(cleaned.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

/**
 * Rewinds ZipCrypto internal keys `(X, Y, Z)` from byte offset `pos` back to offset `0`
 * using ONLY `ciphertext[0..pos-1]`.
 */
export function rewindZipCryptoKeys(
  keysAtPos: ZipCryptoKeys,
  ciphertext: Uint8Array,
  pos: number,
): ZipCryptoKeys {
  const { crcTab, crcInv } = getTables();
  let x = keysAtPos[0] >>> 0;
  let y = keysAtPos[1] >>> 0;
  let z = keysAtPos[2] >>> 0;

  for (let i = pos - 1; i >= 0; i -= 1) {
    // 1. Recover Z[i] from Z[i+1] and MSB(Y[i+1])
    const idxZ = crcInv[z >>> 24];
    const zPrev = ((((z ^ crcTab[idxZ]) << 8) >>> 0) | (idxZ ^ (y >>> 24))) >>> 0;

    // 2. Recover plaintext byte p[i] using keystream(Z[i])
    const k = decryptZipCryptoByte([0, 0, zPrev]);
    const p = ciphertext[i] ^ k;

    // 3. Recover Y[i] from Y[i+1] and LSB(X[i+1])
    const yPrev = (Math.imul((y - 1) >>> 0, MULT_INV) - (x & 0xff)) >>> 0;

    // 4. Recover X[i] from X[i+1] and p[i]
    const idxX = crcInv[x >>> 24];
    const xPrev = ((((x ^ crcTab[idxX]) << 8) >>> 0) | (idxX ^ p)) >>> 0;

    x = xPrev;
    y = yPrev;
    z = zPrev;
  }

  return [x, y, z];
}

/**
 * Builds the contiguous known-plaintext slice against `target.encryptedData`.
 *
 * `payloadOffset` is relative to the entry's compressed/stored payload (i.e. offset 12 in `encryptedData`).
 * When `payloadOffset === 0`, automatically prepends `target.checkByte` at encrypted offset 11,
 * giving `plaintext.length + 1` contiguous known bytes!
 */
export function prepareZipKpaInput(
  target: ZipCryptoCrackTarget,
  plaintext: Uint8Array,
  payloadOffset = 0,
): { offset: number; plaintext: Uint8Array; includesCheckByte: boolean } {
  if (!Number.isInteger(payloadOffset) || payloadOffset < 0) {
    throw new Error("已知明文偏移量必须是非负整数。");
  }
  const encryptedOffset = 12 + payloadOffset;
  if (encryptedOffset + plaintext.length > target.encryptedData.length) {
    throw new Error(
      `已知明文超出加密数据长度（目标条目压缩流仅 ${Math.max(0, target.encryptedData.length - 12)} 字节）。`,
    );
  }

  if (payloadOffset === 0) {
    const combined = new Uint8Array(plaintext.length + 1);
    combined[0] = target.checkByte & 0xff;
    combined.set(plaintext, 1);
    if (combined.length < ZIP_KPA_MIN_PLAINTEXT_BYTES) {
      throw new Error(
        `已知明文至少需要 ${ZIP_KPA_MIN_PLAINTEXT_BYTES - 1} 字节（含校验字节共 ${ZIP_KPA_MIN_PLAINTEXT_BYTES} 字节），当前仅 ${plaintext.length} 字节。`,
      );
    }
    return { offset: 11, plaintext: combined, includesCheckByte: true };
  }

  if (plaintext.length < ZIP_KPA_MIN_PLAINTEXT_BYTES) {
    throw new Error(
      `非起始偏移量的已知明文至少需要 ${ZIP_KPA_MIN_PLAINTEXT_BYTES} 字节，当前仅 ${plaintext.length} 字节。`,
    );
  }
  return { offset: encryptedOffset, plaintext: plaintext.slice(), includesCheckByte: false };
}

/**
 * Generates candidate compressed streams for a Deflate ZipCrypto entry from an unencrypted copy
 * of the file (tries standard deflate levels 6, 9, 1, 0 in order of popularity).
 */
export function buildDeflatePlaintextCandidates(
  rawUncompressedFile: Uint8Array,
  expectedCompressedPayloadLength?: number,
): Array<{ label: string; bytes: Uint8Array }> {
  const levels: Array<{ level: 6 | 9 | 1 | 5 | 4; label: string }> = [
    { level: 6, label: "标准压缩（Level 6）" },
    { level: 9, label: "最大压缩（Level 9）" },
    { level: 1, label: "快速压缩（Level 1）" },
    { level: 5, label: "中等压缩（Level 5）" },
  ];
  const results: Array<{ label: string; bytes: Uint8Array }> = [];
  const seenKey = new Set<string>();

  for (const { level, label } of levels) {
    const deflated = deflateSync(rawUncompressedFile, { level });
    if (
      expectedCompressedPayloadLength !== undefined &&
      deflated.length !== expectedCompressedPayloadLength
    ) {
      continue;
    }
    const sig = `${deflated.length}:${crc32(deflated)}`;
    if (!seenKey.has(sig)) {
      seenKey.add(sig);
      results.push({ label, bytes: deflated });
    }
  }
  return results;
}

/**
 * Stage 1 of Biham-Kocher / Stay's Z-reduction:
 * Reduces the 2^22 candidate space of `Z[index][31..2]` backwards from `endIdx` down to `11`
 * using a compact 512 KB bitset.
 */
export async function reduceZCandidates(
  keystream: Uint8Array,
  options?: {
    signal?: AbortSignal;
    onProgress?: (doneSteps: number, totalSteps: number, remaining: number) => void;
  },
): Promise<{ candidates: Uint32Array; cancelled: boolean }> {
  const { crcTab, crcInv, z14ForK, z14ByKTop6 } = getTables();
  const limit = Math.min(keystream.length, ZIP_KPA_MAX_Z_REDUCE_BYTES);
  const startIdx = limit - 1;
  const targetIdx = 11;
  const totalSteps = Math.max(0, startIdx - targetIdx);

  // Initialize all 2^22 values of Z[startIdx][31..2] consistent with keystream[startIdx]
  const z14Init = z14ForK[keystream[startIdx]];
  let current = new Uint32Array(1 << 22);
  let ptr = 0;
  for (let hi = 0; hi < 0x10000; hi += 1) {
    const hiShifted = (hi << 16) >>> 0;
    for (let j = 0; j < 64; j += 1) {
      current[ptr++] = (hiShifted | z14Init[j]) >>> 0;
    }
  }

  options?.onProgress?.(0, totalSteps, current.length);
  if (totalSteps === 0) {
    return { candidates: current, cancelled: false };
  }

  const bitset = new Uint8Array(1 << 19); // 512 KB = 2^22 bits
  let curBuf = current;
  let curLen = current.length;
  let nextBuf = new Uint32Array(1 << 22);
  let lastYield = nowMs();

  for (let i = startIdx; i > targetIdx; i -= 1) {
    if (options?.signal?.aborted) {
      return { candidates: new Uint32Array(0), cancelled: true };
    }
    bitset.fill(0);
    const kPrevBase = keystream[i - 1] << 6;
    let nextLen = 0;

    for (let cIdx = 0; cIdx < curLen; cIdx += 1) {
      const zi = curBuf[cIdx];
      const idx = crcInv[zi >>> 24];
      const zPrevTop22 = (((zi ^ crcTab[idx]) << 8) & 0xfffffc00) >>> 0;
      const top6 = (zPrevTop22 >>> 10) & 0x3f;
      const hiPrev = zPrevTop22 >>> 16;
      const bucket = z14ByKTop6[kPrevBase | top6];
      const hiShifted = (hiPrev << 16) >>> 0;
      const hiBitBase = hiPrev << 6;

      for (let b = 0; b < bucket.length; b += 1) {
        const packed = bucket[b];
        const idx6 = packed >>> 16;
        const bitPos = hiBitBase | idx6;
        const byteIdx = bitPos >>> 3;
        const mask = 1 << (bitPos & 7);
        if ((bitset[byteIdx] & mask) === 0) {
          bitset[byteIdx] |= mask;
          nextBuf[nextLen++] = (hiShifted | (packed & 0xffff)) >>> 0;
        }
      }
    }

    const tmp = curBuf;
    curBuf = nextBuf;
    nextBuf = tmp;
    curLen = nextLen;

    const doneSteps = startIdx - i + 1;
    const now = nowMs();
    if (now - lastYield >= 25 || doneSteps === totalSteps) {
      options?.onProgress?.(doneSteps, totalSteps, curLen);
      await sleep(0);
      lastYield = nowMs();
    }
  }

  return { candidates: curBuf.slice(0, curLen), cancelled: false };
}

/**
 * Tests a single Z[11][31..2] candidate through Biham-Kocher Z -> Y -> X recovery.
 * Returns the initial ZipCrypto keys at offset 0 if a verified match is found, otherwise null.
 */
function testZ11Candidate(
  z11_30: number,
  keystream: Uint8Array,
  plaintext: Uint8Array,
  ciphertext: Uint8Array,
  offset: number,
  target: ZipCryptoCrackTarget,
): ZipCryptoKeys | null {
  const { crcTab, crcInv, z14ByKTop6, msbProd, msbProdInv } = getTables();

  // Arrays for indices 4..11 (offset by 0..11)
  const zFull = new Uint32Array(12);
  const yMsb = new Uint8Array(12);

  const checkXYAndVerify = (
    y8: number,
    z8: number,
    lsbX8: number,
    lsbX9: number,
    lsbX10: number,
    lsbX11: number,
  ): ZipCryptoKeys | null => {
    // Reconstruct full 32-bit X[8] from LSB(X[8..11]) and plaintext[8..10]
    const t8 = crcTab[(lsbX8 ^ plaintext[8]) & 0xff];
    const t9 = crcTab[(lsbX9 ^ plaintext[9]) & 0xff];
    const t10 = crcTab[(lsbX10 ^ plaintext[10]) & 0xff];

    const b0 = lsbX8;
    const b1 = (lsbX9 ^ (t8 & 0xff)) & 0xff;
    const b2 = (lsbX10 ^ ((t8 >>> 8) & 0xff) ^ (t9 & 0xff)) & 0xff;
    const b3 = (lsbX11 ^ ((t8 >>> 16) & 0xff) ^ ((t9 >>> 8) & 0xff) ^ (t10 & 0xff)) & 0xff;
    const x8 = (b0 | (b1 << 8) | (b2 << 16) | (b3 << 24)) >>> 0;

    // Fast backward verification across indices 7 down to 0
    let x = x8;
    let y = y8;
    let z = z8;
    for (let j = 7; j >= 0; j -= 1) {
      const idxZ = crcInv[z >>> 24];
      const zPrev = ((((z ^ crcTab[idxZ]) << 8) >>> 0) | (idxZ ^ (y >>> 24))) >>> 0;
      const temp = (zPrev | 2) >>> 0;
      if (((Math.imul(temp, temp ^ 1) >>> 8) & 0xff) !== keystream[j]) {
        return null;
      }
      const yPrev = (Math.imul((y - 1) >>> 0, MULT_INV) - (x & 0xff)) >>> 0;
      const idxX = crcInv[x >>> 24];
      const xPrev = ((((x ^ crcTab[idxX]) << 8) >>> 0) | (idxX ^ plaintext[j])) >>> 0;
      x = xPrev;
      y = yPrev;
      z = zPrev;
    }

    // Rewind from `offset` back to offset 0 using ciphertext[0..offset-1]
    const initialKeys = rewindZipCryptoKeys([x, y, z], ciphertext, offset);
    if (verifyZipCryptoWithKeys(target, initialKeys)) {
      return initialKeys;
    }
    return null;
  };

  const searchYFromMsbs = (): ZipCryptoKeys | null => {
    const m11 = yMsb[11];
    const m10 = yMsb[10];
    const m9 = yMsb[9];
    const m8 = yMsb[8];
    const m7 = yMsb[7];
    const m6 = yMsb[6];
    const z8 = zFull[8];

    // Step 11 -> 10 -> 9 -> 8 -> 7 -> 6 via V_j = Y_{j-1} + LSB(X_j)
    // V11[31..24] is m10 (for mid = 0..65535), plus rare wrap case (m10 + 1) when mid === 0
    const m10Plus1 = (m10 + 1) & 0xff;
    for (let iter = 0; iter <= 65536; iter += 1) {
      const v11Hi =
        iter < 65536
          ? (((m10 << 24) | (iter << 8)) >>> 0)
          : ((m10Plus1 << 24) >>> 0);
      const base11 = (Math.imul(v11Hi, MULT) + 1) >>> 0;
      const need11 = (m11 - (base11 >>> 24)) & 0xff;

      for (let carry11 = 0; carry11 <= 1; carry11 += 1) {
        const list11 = msbProd[(need11 - carry11) & 0xff];
        for (let i11 = 0; i11 < list11.length; i11 += 1) {
          const v0 = list11[i11];
          const y11 = (base11 + Math.imul(v0, MULT)) >>> 0;
          if ((y11 >>> 24) !== m11) continue;
          const v11 = (v11Hi | v0) >>> 0;

          // Step 11 -> 10 (find d11 = 255 - lsbX11)
          const base10 = Math.imul((v11 - 256) >>> 0, MULT_INV) >>> 0;
          const need10 = (m9 - (base10 >>> 24)) & 0xff;
          for (let off10 = -1; off10 <= 1; off10 += 1) {
            const list10 = msbProdInv[(need10 + off10) & 0xff];
            for (let i10 = 0; i10 < list10.length; i10 += 1) {
              const d11 = list10[i10];
              const v10 = (base10 + Math.imul(d11, MULT_INV)) >>> 0;
              const v10Msb = v10 >>> 24;
              if (v10Msb !== m9 && !(v10Msb === ((m9 + 1) & 0xff) && (v10 & 0x00ffffff) < 256)) {
                continue;
              }
              const lsbX11 = 255 - d11;
              const y10 = (v11 - lsbX11) >>> 0;
              if ((y10 >>> 24) !== m10) continue;

              // Step 10 -> 9 (find d10 = 255 - lsbX10)
              const base9 = Math.imul((v10 - 256) >>> 0, MULT_INV) >>> 0;
              const need9 = (m8 - (base9 >>> 24)) & 0xff;
              for (let off9 = -1; off9 <= 1; off9 += 1) {
                const list9 = msbProdInv[(need9 + off9) & 0xff];
                for (let i9 = 0; i9 < list9.length; i9 += 1) {
                  const d10 = list9[i9];
                  const v9 = (base9 + Math.imul(d10, MULT_INV)) >>> 0;
                  const v9Msb = v9 >>> 24;
                  if (v9Msb !== m8 && !(v9Msb === ((m8 + 1) & 0xff) && (v9 & 0x00ffffff) < 256)) {
                    continue;
                  }
                  const lsbX10 = 255 - d10;
                  const y9 = (v10 - lsbX10) >>> 0;
                  if ((y9 >>> 24) !== m9) continue;

                  // Step 9 -> 8 (find d9 = 255 - lsbX9)
                  const base8 = Math.imul((v9 - 256) >>> 0, MULT_INV) >>> 0;
                  const need8 = (m7 - (base8 >>> 24)) & 0xff;
                  for (let off8 = -1; off8 <= 1; off8 += 1) {
                    const list8 = msbProdInv[(need8 + off8) & 0xff];
                    for (let i8 = 0; i8 < list8.length; i8 += 1) {
                      const d9 = list8[i8];
                      const v8 = (base8 + Math.imul(d9, MULT_INV)) >>> 0;
                      const v8Msb = v8 >>> 24;
                      if (v8Msb !== m7 && !(v8Msb === ((m7 + 1) & 0xff) && (v8 & 0x00ffffff) < 256)) {
                        continue;
                      }
                      const lsbX9 = 255 - d9;
                      const y8 = (v9 - lsbX9) >>> 0;
                      if ((y8 >>> 24) !== m8) continue;

                      // Step 8 -> 7 (find d8 = 255 - lsbX8)
                      const base7 = Math.imul((v8 - 256) >>> 0, MULT_INV) >>> 0;
                      const need7 = (m6 - (base7 >>> 24)) & 0xff;
                      for (let off7 = -1; off7 <= 1; off7 += 1) {
                        const list7 = msbProdInv[(need7 + off7) & 0xff];
                        for (let i7 = 0; i7 < list7.length; i7 += 1) {
                          const d8 = list7[i7];
                          const v7 = (base7 + Math.imul(d8, MULT_INV)) >>> 0;
                          const v7Msb = v7 >>> 24;
                          if (v7Msb !== m6 && !(v7Msb === ((m6 + 1) & 0xff) && (v7 & 0x00ffffff) < 256)) {
                            continue;
                          }
                          const lsbX8 = 255 - d8;
                          const y7 = (v8 - lsbX8) >>> 0;
                          if ((y7 >>> 24) !== m7) continue;

                          const found = checkXYAndVerify(y8, z8, lsbX8, lsbX9, lsbX10, lsbX11);
                          if (found) return found;
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
    return null;
  };

  // Recursive Z stepping from index 11 down to index 4
  const recurseZ = (idx: number, zi30: number): ZipCryptoKeys | null => {
    const crcIdx = crcInv[zi30 >>> 24];
    const zPrevTop22 = (((zi30 ^ crcTab[crcIdx]) << 8) & 0xfffffc00) >>> 0;
    const top6 = (zPrevTop22 >>> 10) & 0x3f;
    const bucket = z14ByKTop6[(keystream[idx - 1] << 6) | top6];
    const hiShifted = zPrevTop22 & 0xffff0000;

    for (let b = 0; b < bucket.length; b += 1) {
      const z14 = bucket[b] & 0xffff;
      const zPrev30 = (hiShifted | z14) >>> 0;
      // Recover missing 2 LSBs of Z[idx] from Z[idx-1][9..8]
      const zFullCur = (zi30 | (((zPrev30 >>> 8) ^ crcTab[crcIdx]) & 0x03)) >>> 0;
      zFull[idx] = zFullCur;

      if (idx <= 10) {
        // Now BOTH zFull[idx + 1] and zFull[idx] are exact 32-bit values => exact MSB(Y[idx + 1])!
        const nextCrcIdx = crcInv[zFull[idx + 1] >>> 24];
        yMsb[idx + 1] = (nextCrcIdx ^ (zFullCur & 0xff)) & 0xff;
      }

      if (idx === 5) {
        // We now have zFull[11..5] and yMsb[11..6] -> run Stage 2 Y/X recovery!
        const found = searchYFromMsbs();
        if (found) return found;
      } else {
        const found = recurseZ(idx - 1, zPrev30);
        if (found) return found;
      }
    }
    return null;
  };

  return recurseZ(11, z11_30);
}

/**
 * Pure TypeScript Biham-Kocher known-plaintext attack against a ZipCrypto entry.
 */
export async function attackZipCryptoKnownPlaintext(params: {
  target: ZipCryptoCrackTarget;
  plaintext: Uint8Array;
  payloadOffset?: number;
  signal?: AbortSignal;
  onProgress?: (progress: ZipKpaProgress) => void;
}): Promise<ZipKpaResult> {
  const { target, signal, onProgress } = params;
  const startedAt = nowMs();

  let prepared: { offset: number; plaintext: Uint8Array; includesCheckByte: boolean };
  try {
    prepared = prepareZipKpaInput(target, params.plaintext, params.payloadOffset ?? 0);
  } catch (err) {
    return {
      status: "error",
      zCandidatesChecked: 0,
      zCandidatesTotal: 0,
      elapsedMs: nowMs() - startedAt,
      engine: "js-inline",
      errorMessage: err instanceof Error ? err.message : String(err),
    };
  }

  const { offset, plaintext } = prepared;
  const ciphertext = target.encryptedData;
  const keystream = new Uint8Array(plaintext.length);
  for (let i = 0; i < plaintext.length; i += 1) {
    keystream[i] = ciphertext[offset + i] ^ plaintext[i];
  }

  // Stage 1: Z-reduction
  const reduction = await reduceZCandidates(keystream, {
    signal,
    onProgress: (done, total, remaining) => {
      const elapsed = Math.max(1, nowMs() - startedAt);
      const speed = total > 0 ? (done / elapsed) * 1000 : 0;
      onProgress?.({
        phase: "z-reduce",
        done,
        total: Math.max(1, total),
        zCandidatesRemaining: remaining,
        speed,
        elapsedMs: elapsed,
        etaSeconds: speed > 0 && total > done ? (total - done) / speed : null,
      });
    },
  });

  if (reduction.cancelled) {
    return {
      status: "cancelled",
      zCandidatesChecked: 0,
      zCandidatesTotal: 0,
      elapsedMs: nowMs() - startedAt,
      engine: "js-inline",
    };
  }

  // Stage 2: Search over surviving Z[11] candidates
  const candidates = reduction.candidates;
  const total = candidates.length;
  const searchStartedAt = nowMs();
  let lastProgressAt = searchStartedAt;
  let lastYieldAt = searchStartedAt;

  onProgress?.({
    phase: "search",
    done: 0,
    total,
    zCandidatesRemaining: total,
    speed: 0,
    elapsedMs: searchStartedAt - startedAt,
    etaSeconds: null,
  });

  for (let i = 0; i < total; i += 1) {
    if (signal?.aborted) {
      return {
        status: "cancelled",
        zCandidatesChecked: i,
        zCandidatesTotal: total,
        elapsedMs: nowMs() - startedAt,
        engine: "js-inline",
      };
    }

    const found = testZ11Candidate(candidates[i], keystream, plaintext, ciphertext, offset, target);
    const checked = i + 1;

    if (found) {
      const elapsed = nowMs() - startedAt;
      onProgress?.({
        phase: "search",
        done: checked,
        total,
        zCandidatesRemaining: total - checked,
        speed: elapsed > 0 ? (checked / elapsed) * 1000 : checked,
        elapsedMs: elapsed,
        etaSeconds: 0,
      });
      return {
        status: "found",
        keys: found,
        keysHex: formatZipCryptoKeys(found),
        zCandidatesChecked: checked,
        zCandidatesTotal: total,
        elapsedMs: elapsed,
        engine: "js-inline",
      };
    }

    const now = nowMs();
    if (now - lastProgressAt >= 120 || checked === total) {
      const searchElapsed = Math.max(1, now - searchStartedAt);
      const speed = (checked / searchElapsed) * 1000;
      onProgress?.({
        phase: "search",
        done: checked,
        total,
        zCandidatesRemaining: total - checked,
        speed,
        elapsedMs: now - startedAt,
        etaSeconds: speed > 0 ? Math.max(0, (total - checked) / speed) : null,
      });
      lastProgressAt = now;
    }

    if (now - lastYieldAt >= 20) {
      await sleep(0);
      lastYieldAt = nowMs();
    }
  }

  return {
    status: "not_found",
    zCandidatesChecked: total,
    zCandidatesTotal: total,
    elapsedMs: nowMs() - startedAt,
    engine: "js-inline",
  };
}

/**
 * Smart dispatcher for ZipCrypto Known-Plaintext Attack:
 * - Tauri Desktop -> multi-threaded pure Rust engine (`start_zip_kpa_job`)
 * - Browser -> dedicated non-blocking Web Worker (`zipKpaWorker.ts`)
 * - Node / Tests -> inline TypeScript engine
 */
export async function runZipKnownPlaintextAttack(params: {
  target: ZipCryptoCrackTarget;
  plaintext: Uint8Array;
  payloadOffset?: number;
  signal?: AbortSignal;
  onProgress?: (progress: ZipKpaProgress) => void;
}): Promise<ZipKpaResult> {
  const { target, plaintext, payloadOffset = 0, signal, onProgress } = params;

  let prepared: { offset: number; plaintext: Uint8Array; includesCheckByte: boolean };
  try {
    prepared = prepareZipKpaInput(target, plaintext, payloadOffset);
  } catch (err) {
    return {
      status: "error",
      zCandidatesChecked: 0,
      zCandidatesTotal: 0,
      elapsedMs: 0,
      engine: "js-inline",
      errorMessage: err instanceof Error ? err.message : String(err),
    };
  }

  // 1. Prefer Tauri multi-threaded Rust native engine on Desktop
  if (isTauriDesktop()) {
    try {
      return await runZipKpaOnTauriRust({
        target,
        offset: prepared.offset,
        plaintext: prepared.plaintext,
        signal,
        onProgress,
      });
    } catch {
      // Fall back cleanly to Web Worker if Tauri command is unavailable
    }
  }

  // 2. Use Web Worker in browser environments
  if (typeof Worker !== "undefined") {
    try {
      return await runZipKpaInWorker({
        target,
        plaintext,
        payloadOffset,
        signal,
        onProgress,
      });
    } catch {
      // Fall back cleanly to inline JS
    }
  }

  // 3. Inline JS engine
  return attackZipCryptoKnownPlaintext({
    target,
    plaintext,
    payloadOffset,
    signal,
    onProgress,
  });
}

async function runZipKpaOnTauriRust(params: {
  target: ZipCryptoCrackTarget;
  offset: number;
  plaintext: Uint8Array;
  signal?: AbortSignal;
  onProgress?: (progress: ZipKpaProgress) => void;
}): Promise<ZipKpaResult> {
  const { target, offset, plaintext, signal, onProgress } = params;
  const startedAt = nowMs();

  let jobId = "";
  let settled = false;

  return new Promise<ZipKpaResult>((resolve, reject) => {
    const unlisteners: Array<() => void> = [];
    const cleanup = () => {
      signal?.removeEventListener("abort", onAbort);
      while (unlisteners.length > 0) {
        unlisteners.pop()?.();
      }
    };

    const onAbort = () => {
      if (jobId) {
        void invoke("cancel_zip_kpa_job", { jobId }).catch(() => undefined);
      }
    };
    signal?.addEventListener("abort", onAbort);

    void (async () => {
      try {
        const unlistenProg = await listen<{
          jobId: string;
          phase: "z-reduce" | "search";
          done: number;
          total: number;
          zCandidatesRemaining: number;
          speed: number;
          elapsedMs: number;
          etaSeconds: number | null;
        }>("zip-kpa-progress", (event) => {
          if (jobId && event.payload.jobId !== jobId) return;
          onProgress?.({
            phase: event.payload.phase,
            done: event.payload.done,
            total: event.payload.total,
            zCandidatesRemaining: event.payload.zCandidatesRemaining,
            speed: event.payload.speed,
            elapsedMs: event.payload.elapsedMs,
            etaSeconds: event.payload.etaSeconds,
          });
        });
        unlisteners.push(unlistenProg);

        const unlistenDone = await listen<{
          jobId: string;
          status: "found" | "not_found" | "cancelled" | "error";
          candidates?: Array<[number, number, number]>;
          zCandidatesChecked: number;
          zCandidatesTotal: number;
          elapsedMs: number;
          errorMessage?: string;
        }>("zip-kpa-complete", (event) => {
          if (jobId && event.payload.jobId !== jobId) return;
          if (settled) return;
          settled = true;
          cleanup();

          const payload = event.payload;
          if (payload.status === "found" && payload.candidates && payload.candidates.length > 0) {
            for (const candidateKeys of payload.candidates) {
              const keys: ZipCryptoKeys = [
                candidateKeys[0] >>> 0,
                candidateKeys[1] >>> 0,
                candidateKeys[2] >>> 0,
              ];
              if (verifyZipCryptoWithKeys(target, keys)) {
                resolve({
                  status: "found",
                  keys,
                  keysHex: formatZipCryptoKeys(keys),
                  zCandidatesChecked: payload.zCandidatesChecked,
                  zCandidatesTotal: payload.zCandidatesTotal,
                  elapsedMs: payload.elapsedMs || nowMs() - startedAt,
                  engine: "rust-native",
                });
                return;
              }
            }
            resolve({
              status: "not_found",
              zCandidatesChecked: payload.zCandidatesChecked,
              zCandidatesTotal: payload.zCandidatesTotal,
              elapsedMs: payload.elapsedMs || nowMs() - startedAt,
              engine: "rust-native",
            });
            return;
          }

          resolve({
            status: payload.status,
            zCandidatesChecked: payload.zCandidatesChecked,
            zCandidatesTotal: payload.zCandidatesTotal,
            elapsedMs: payload.elapsedMs || nowMs() - startedAt,
            engine: "rust-native",
            errorMessage: payload.errorMessage,
          });
        });
        unlisteners.push(unlistenDone);

        // Send only ciphertext[0 .. offset + plaintext.length] (sufficient for Z-reduce + rewind + checkByte!)
        const neededCipherLen = Math.min(target.encryptedData.length, offset + plaintext.length);
        const cipherSlice = Array.from(target.encryptedData.subarray(0, neededCipherLen));
        const plainSlice = Array.from(plaintext);

        jobId = await invoke<string>("start_zip_kpa_job", {
          request: {
            ciphertext: cipherSlice,
            plaintext: plainSlice,
            offset,
            checkByte: target.checkByte,
          },
        });
        if (signal?.aborted) onAbort();
      } catch (err) {
        if (!settled) {
          settled = true;
          cleanup();
          reject(err);
        }
      }
    })();
  });
}

async function runZipKpaInWorker(params: {
  target: ZipCryptoCrackTarget;
  plaintext: Uint8Array;
  payloadOffset: number;
  signal?: AbortSignal;
  onProgress?: (progress: ZipKpaProgress) => void;
}): Promise<ZipKpaResult> {
  return new Promise<ZipKpaResult>((resolve, reject) => {
    const worker = new Worker(new URL("./zipKpaWorker.ts", import.meta.url), {
      type: "module",
    });
    let settled = false;

    const cleanup = () => {
      params.signal?.removeEventListener("abort", onAbort);
      worker.terminate();
    };
    const onAbort = () => {
      worker.postMessage({ type: "cancel" });
    };
    params.signal?.addEventListener("abort", onAbort);

    worker.onmessage = (event: MessageEvent) => {
      const msg = event.data;
      if (msg.type === "progress") {
        params.onProgress?.(msg.progress as ZipKpaProgress);
        return;
      }
      if (msg.type === "complete" && !settled) {
        settled = true;
        cleanup();
        resolve({
          ...(msg.result as ZipKpaResult),
          engine: "browser-worker",
        });
      }
    };
    worker.onerror = (event) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error(event.message || "明文攻击 Worker 异常退出"));
    };

    worker.postMessage({
      type: "start",
      target: params.target,
      plaintext: params.plaintext,
      payloadOffset: params.payloadOffset,
    });
  });
}

function isFileEntry(entry: Entry): entry is FileEntry {
  return !entry.directory && typeof entry.getData === "function";
}

/**
 * Decrypts EVERY ZipCrypto entry in a ZIP archive directly using the recovered internal keys
 * `[key0, key1, key2]` — without ever needing the original password string!
 *
 * Returns an unlocked ZIP Blob (or the single decrypted file Blob if there is only 1 file).
 */
export async function decryptZipArchiveWithKeys(params: {
  zipBlob: Blob;
  keys: ZipCryptoKeys;
  archiveName: string;
}): Promise<{ blob: Blob; downloadName: string; fileCount: number }> {
  const { zipBlob, keys, archiveName } = params;
  const reader = new ZipReader(new BlobReader(zipBlob));
  try {
    const entries = await reader.getEntries();
    const files = entries.filter(isFileEntry);
    if (files.length === 0) {
      throw new Error("压缩包内没有可导出的文件。");
    }

    const decryptedFiles: Array<{ name: string; bytes: Uint8Array }> = [];

    for (const entry of files) {
      if (!entry.encrypted) {
        const blob = await entry.getData(new BlobWriter());
        decryptedFiles.push({
          name: entry.filename,
          bytes: new Uint8Array(await blob.arrayBuffer()),
        });
        continue;
      }

      // Read local file header to locate the encrypted entry data
      const headerBuf = new Uint8Array(await zipBlob.slice(entry.offset, entry.offset + 30).arrayBuffer());
      const view = new DataView(headerBuf.buffer, headerBuf.byteOffset, headerBuf.byteLength);
      if (view.getUint32(0, true) !== 0x04034b50) {
        throw new Error(`条目「${entry.filename}」的本地文件头无效。`);
      }
      const compressionMethod = view.getUint16(8, true);
      const fnameLen = view.getUint16(26, true);
      const extraLen = view.getUint16(28, true);
      const dataOffset = entry.offset + 30 + fnameLen + extraLen;
      const compressedSize = entry.compressedSize;
      const encryptedRaw = new Uint8Array(
        await zipBlob.slice(dataOffset, dataOffset + compressedSize).arrayBuffer(),
      );
      if (encryptedRaw.length < 12) {
        throw new Error(`条目「${entry.filename}」的加密数据不完整。`);
      }

      const decryptedAll = decryptZipCryptoEntryWithKeys(encryptedRaw, keys);
      const payload = decryptedAll.subarray(12);
      let plainBytes: Uint8Array;
      if (compressionMethod === 0) {
        plainBytes = payload.slice();
      } else if (compressionMethod === 8) {
        plainBytes = payload.length === 0 ? new Uint8Array(0) : inflateSync(payload);
      } else {
        throw new Error(`条目「${entry.filename}」使用了暂不支持的压缩方式 (${compressionMethod})。`);
      }

      if (entry.signature !== undefined && crc32(plainBytes) !== (entry.signature >>> 0)) {
        throw new Error(`条目「${entry.filename}」解密后 CRC32 校验失败，可能使用了不同的加密密码。`);
      }
      decryptedFiles.push({ name: entry.filename, bytes: plainBytes });
    }

    if (decryptedFiles.length === 1) {
      const only = decryptedFiles[0];
      const fileName = only.name.split("/").pop() || "decrypted";
      const copy = new Uint8Array(only.bytes.length);
      copy.set(only.bytes);
      return {
        blob: new Blob([copy.buffer]),
        downloadName: fileName,
        fileCount: 1,
      };
    }

    const outWriter = new BlobWriter("application/zip");
    const writer = new ZipWriter(outWriter);
    for (const file of decryptedFiles) {
      const copy = new Uint8Array(file.bytes.length);
      copy.set(file.bytes);
      await writer.add(file.name, new BlobReader(new Blob([copy.buffer])));
    }
    const unlockedBlob = await writer.close();
    const baseName = archiveName.replace(/\.zip$/i, "");
    return {
      blob: unlockedBlob,
      downloadName: `${baseName}_已密钥解锁.zip`,
      fileCount: decryptedFiles.length,
    };
  } finally {
    await reader.close().catch(() => undefined);
  }
}

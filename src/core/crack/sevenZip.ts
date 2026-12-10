import { Inflate } from "fflate";
import type { SevenZipCrackTarget } from "../types.ts";
import { decryptAes256CbcNoPadding } from "./aes.ts";
import { crc32 } from "../crc32.ts";
import { decodeLzma1Prefix, decodeLzma2Prefix, LZMA_BROWSER_MAX_OUTPUT_BYTES } from "./lzma.ts";
import { Sha256 } from "./sha256.ts";
import { validateDecryptedSevenZipHeader } from "../sevenZip.ts";

export const SEVENZIP_VERIFY_MAX_ENCRYPTED_BYTES = 16 * 1024 * 1024;
export const SEVENZIP_VERIFY_MAX_OUTPUT_BYTES = 16 * 1024 * 1024;

function utf16le(password: string): Uint8Array {
  const out = new Uint8Array(password.length * 2);
  for (let i = 0; i < password.length; i += 1) {
    const code = password.charCodeAt(i);
    out[i * 2] = code & 0xff;
    out[i * 2 + 1] = code >>> 8;
  }
  return out;
}

export function sevenZipKey(password: string, salt: Uint8Array, numCyclesPower: number): Uint8Array {
  const passwordBytes = utf16le(password);
  if (numCyclesPower === 63) {
    const key = new Uint8Array(32);
    key.set(salt.subarray(0, Math.min(32, salt.length)));
    let offset = Math.min(32, salt.length);
    key.set(passwordBytes.subarray(0, 32 - offset), offset);
    return key;
  }
  if (numCyclesPower > 24) throw new Error("7z KDF 迭代指数超过本地验证安全上限。");
  const rounds = 1 << numCyclesPower;
  const item = new Uint8Array(salt.length + passwordBytes.length + 8);
  item.set(salt);
  item.set(passwordBytes, salt.length);
  const counterAt = salt.length + passwordBytes.length;
  const sha = new Sha256();
  for (let counter = 0; counter < rounds; counter += 1) {
    // Counter is the low four bytes of the little-endian uint64 used by 7z;
    // high bytes remain zero for every iteration count accepted here.
    item[counterAt] = counter & 0xff;
    item[counterAt + 1] = (counter >>> 8) & 0xff;
    item[counterAt + 2] = (counter >>> 16) & 0xff;
    item[counterAt + 3] = (counter >>> 24) & 0xff;
    sha.update(item);
  }
  return sha.digest();
}

function inflatePrefixBounded(input: Uint8Array, prefixSize: number): Uint8Array {
  if (prefixSize > SEVENZIP_VERIFY_MAX_OUTPUT_BYTES) throw new Error("Deflate 输出超过安全上限");
  const out = new Uint8Array(prefixSize);
  let stored = 0;
  let produced = 0;
  let failed = false;
  const inflate = new Inflate((chunk) => {
    produced += chunk.length;
    const needed = prefixSize - stored;
    if (needed > 0) {
      const kept = chunk.subarray(0, Math.min(needed, chunk.length));
      out.set(kept, stored);
      stored += kept.length;
    }
  });
  try {
    const inputChunkSize = 64 * 1024;
    for (let offset = 0; offset < input.length && produced < prefixSize; offset += inputChunkSize) {
      const end = Math.min(input.length, offset + inputChunkSize);
      inflate.push(input.subarray(offset, end), end === input.length);
    }
    if (input.length === 0) inflate.push(new Uint8Array(), true);
  } catch {
    failed = true;
  }
  if (failed || produced < prefixSize || stored !== prefixSize) throw new Error("Deflate 解压失败或大小不符");
  return out;
}

function substreamOffset(target: SevenZipCrackTarget): number {
  return target.substreamOffset ?? 0;
}

function folderUnpackedPrefixSize(target: SevenZipCrackTarget): number {
  return target.folderUnpackedPrefixSize ?? substreamOffset(target) + target.uncompressedSize;
}

function folderOutputSize(target: SevenZipCrackTarget): number {
  return target.folderUncompressedSize ?? folderUnpackedPrefixSize(target);
}

function validSubstreamGeometry(target: SevenZipCrackTarget): boolean {
  const offset = substreamOffset(target);
  const prefix = folderUnpackedPrefixSize(target);
  return Number.isSafeInteger(offset) && offset >= 0 &&
    Number.isSafeInteger(prefix) && prefix === offset + target.uncompressedSize &&
    prefix <= folderOutputSize(target);
}

function decompress(target: SevenZipCrackTarget, packed: Uint8Array): Uint8Array {
  const prefixSize = folderUnpackedPrefixSize(target);
  if (target.innerCodec === "copy" || target.innerCodec === "none") {
    if (packed.length < prefixSize) throw new Error("Copy 流大小不符");
    return packed.slice(0, prefixSize);
  }
  if (target.innerCodec === "lzma") return decodeLzma1Prefix(packed, target.innerCodecProps ?? new Uint8Array(), prefixSize, folderOutputSize(target), LZMA_BROWSER_MAX_OUTPUT_BYTES);
  if (target.innerCodec === "lzma2") return decodeLzma2Prefix(packed, target.innerCodecProps ?? new Uint8Array(), prefixSize, LZMA_BROWSER_MAX_OUTPUT_BYTES);
  if (target.innerCodec === "deflate") return inflatePrefixBounded(packed, prefixSize);
  throw new Error("不支持的 7z 内层压缩编码。");
}

export function verifySevenZipWithKey(target: SevenZipCrackTarget, key: Uint8Array): boolean {
  try {
    if (key.length !== 32) return false;
    if (target.encryptedData.length === 0 || target.unpackedSize === 0 || target.uncompressedSize === 0) return false;
    if (target.crc32 === null && target.decryptedCrc32 == null) return false;
    if (target.encryptedData.length > SEVENZIP_VERIFY_MAX_ENCRYPTED_BYTES) return false;
    if (!validSubstreamGeometry(target)) return false;
    const prefixSize = folderUnpackedPrefixSize(target);
    if (prefixSize > SEVENZIP_VERIFY_MAX_OUTPUT_BYTES) return false;
    if (target.encryptedData.length % 16 !== 0 || target.unpackedSize > target.encryptedData.length) return false;
    const decryptedPadded = decryptAes256CbcNoPadding(key, target.iv, target.encryptedData);
    const packed = decryptedPadded.subarray(0, target.unpackedSize);
    if (target.decryptedCrc32 != null && crc32(packed) !== target.decryptedCrc32 >>> 0) return false;
    const plain = decompress(target, packed);
    if (plain.length !== prefixSize) return false;
    const offset = substreamOffset(target);
    if (target.crc32 !== null && crc32(plain.subarray(offset, offset + target.uncompressedSize)) !== target.crc32 >>> 0) return false;
    if (target.headerEncrypted && !validateDecryptedSevenZipHeader(plain)) return false;
    return true;
  } catch {
    return false;
  }
}

export async function verifySevenZipCandidate(target: SevenZipCrackTarget, password: string): Promise<boolean> {
  try {
    if (target.numCyclesPower > 22 && target.numCyclesPower !== 63) return false;
    if (target.encryptedData.length === 0 || target.unpackedSize === 0 || target.uncompressedSize === 0) return false;
    if (target.crc32 === null && target.decryptedCrc32 == null) return false;
    if (target.encryptedData.length > SEVENZIP_VERIFY_MAX_ENCRYPTED_BYTES) return false;
    if (!validSubstreamGeometry(target)) return false;
    const prefixSize = folderUnpackedPrefixSize(target);
    if (prefixSize > SEVENZIP_VERIFY_MAX_OUTPUT_BYTES) return false;
    if (target.encryptedData.length % 16 !== 0 || target.unpackedSize > target.encryptedData.length) return false;
    const key = sevenZipKey(password, target.salt, target.numCyclesPower);
    return verifySevenZipWithKey(target, key);
  } catch {
    return false;
  }
}

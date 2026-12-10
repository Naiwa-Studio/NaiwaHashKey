import { BlobReader, ZipReader } from "@zip.js/zip.js";
import type { Entry } from "@zip.js/zip.js";
import type {
  WinZipAesCrackTarget,
  ZipCrackTarget,
  ZipEncryptionKind,
  ZipHashExtraction,
  ZipInspection,
} from "./types.ts";

export type { ZipInspection } from "./types.ts";

export const ENCRYPTION_LABELS: Record<ZipEncryptionKind, string> = {
  none: "无加密",
  zipCrypto: "ZipCrypto（传统加密）",
  aes128: "WinZip AES-128",
  aes192: "WinZip AES-192",
  aes256: "WinZip AES-256",
  unknown: "未知加密方式",
};

const ENCRYPTION_ORDER: readonly ZipEncryptionKind[] = [
  "none",
  "zipCrypto",
  "aes128",
  "aes192",
  "aes256",
  "unknown",
];

const COMPRESSION_METHOD_AES = 0x63;
const EXTRA_FIELD_ZIP64 = 0x0001;
const EXTRA_FIELD_AES = 0x9901;
const LOCAL_FILE_HEADER_SIGNATURE = 0x04034b50;
const ENCRYPTED_FLAG = 1 << 0;
const DATA_DESCRIPTOR_FLAG = 1 << 3;
const STRONG_ENCRYPTION_FLAG = 1 << 6;
const AES_PASSWORD_VERIFY_LENGTH = 2;
const AES_AUTH_CODE_LENGTH = 10;
const AES_VENDOR_ID = 0x4541; // "AE" as stored little-endian in the WinZip AES extra field
const ZIP64_SENTINEL32 = 0xffffffff;

/** Official hashcat inline-token payload limits. */
export const ZIPCRYPTO_HASHCAT_MAX_ENCRYPTED_DATA_BYTES = 320 * 1024;
export const WINZIP_AES_HASHCAT_MAX_ENCRYPTED_PAYLOAD_BYTES = 8 * 1024 * 1024;

/** Conservative browser-memory bounds used before a target is offered for local recovery. */
export const ZIPCRYPTO_BROWSER_MAX_ENCRYPTED_PAYLOAD_BYTES = 32 * 1024 * 1024;
export const ZIPCRYPTO_BROWSER_MAX_UNCOMPRESSED_BYTES = 64 * 1024 * 1024;
export const WINZIP_AES_BROWSER_MAX_ENCRYPTED_PAYLOAD_BYTES = 64 * 1024 * 1024;

export class ZipInspectionError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "ZipInspectionError";
  }
}

const ZIP_ERROR_MESSAGES: Record<string, string> = {
  "File format is not recognized": "文件不是有效的 ZIP 格式",
  "Encrypted central directory is not supported": "暂不支持中央目录加密的 ZIP 文件",
  "Invalid signature": "ZIP 文件签名无效，文件可能已损坏",
  "End of central directory not found": "找不到 ZIP 中央目录结尾记录，文件可能不完整或已损坏",
  "End of Zip64 central directory not found": "找不到 Zip64 中央目录记录，文件可能不完整",
  "End of Zip64 central directory locator not found": "找不到 Zip64 中央目录定位记录，文件可能不完整",
  "Central directory header not found": "找不到 ZIP 中央目录头，文件可能已损坏",
  "Local file header not found": "找不到本地文件头，文件可能已损坏",
  "Zip64 extra field not found": "缺少 Zip64 扩展字段，文件可能已损坏",
  "Overlapping entry": "ZIP 条目数据重叠，文件可能已损坏",
  "Entry encrypted": "条目已加密，无法读取",
  "Encryption not supported": "使用了不支持的加密方式",
  "Compression method not supported": "使用了不支持的压缩方法",
};

interface AesExtraField {
  vendorVersion: number;
  vendorId: number;
  strength: number;
  compressionMethod: number;
}

interface ParsedLocalHeader {
  versionNeeded: number;
  rawBitFlag: number;
  compressionMethod: number;
  dosModTime: number;
  dosModDate: number;
  crc32: number;
  compressedSize: number;
  uncompressedSize: number;
  filenameLength: number;
  extraFieldLength: number;
  dataOffset: number;
  extraFields: Map<number, Uint8Array[]>;
  aesExtraField: AesExtraField | null;
}

interface ZipCryptoTargetMetadata {
  kind: "zipCrypto";
  compressionMethod: number;
  compressedSize: number;
  uncompressedSize: number;
  crc32: number;
  checkByte: number;
  usesModTimeCheck: boolean;
  dosModTime: number;
}

interface WinZipAesTargetMetadata {
  kind: "winzipAes";
  aesStrength: 1 | 2 | 3;
  compressionMethod: number;
  compressedSize: number;
  saltLength: number;
  encryptedDataLength: number;
}

type CrackTargetMetadata = ZipCryptoTargetMetadata | WinZipAesTargetMetadata;

interface EntryParseContext {
  entry: Entry;
  local: ParsedLocalHeader;
  kind: ZipEncryptionKind;
  target: CrackTargetMetadata | null;
  encryptedPayloadSize: number;
  encryptedDataLength: number;
  hashcatExportable: boolean;
  browserCrackabilityReason?: string;
}

function toInspectionError(error: unknown): ZipInspectionError {
  const raw = error instanceof Error ? error.message : String(error);
  const message = ZIP_ERROR_MESSAGES[raw] ?? `无法解析 ZIP 文件：${raw}`;
  return new ZipInspectionError(message, { cause: error });
}

function isEncryptedCentralDirectoryError(error: unknown): boolean {
  return error instanceof Error && error.message === "Encrypted central directory is not supported";
}

const HEX_BYTE_TABLE = Array.from({ length: 256 }, (_, value) => value.toString(16).padStart(2, "0"));

function hex(bytes: Uint8Array): string {
  const out = new Array<string>(bytes.length);
  for (let index = 0; index < bytes.length; index += 1) out[index] = HEX_BYTE_TABLE[bytes[index]];
  return out.join("");
}

function hexNumber(value: number, width = 0): string {
  return Math.trunc(value).toString(16).padStart(width, "0");
}

function readUint16(view: DataView, offset: number): number {
  if (offset + 2 > view.byteLength) throw new ZipInspectionError("ZIP 本地文件头不完整，文件可能已损坏");
  return view.getUint16(offset, true);
}

function readUint32(view: DataView, offset: number): number {
  if (offset + 4 > view.byteLength) throw new ZipInspectionError("ZIP 本地文件头不完整，文件可能已损坏");
  return view.getUint32(offset, true);
}

function readUint64AsNumber(view: DataView, offset: number): number {
  if (offset + 8 > view.byteLength) throw new ZipInspectionError("ZIP64 扩展字段不完整，文件可能已损坏");
  const value = view.getBigUint64(offset, true);
  if (value > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new ZipInspectionError("ZIP64 条目过大，当前浏览器版本无法安全解析");
  }
  return Number(value);
}

/**
 * Parses an extra-field area strictly. A truncated header or record is
 * structural corruption, not optional metadata that can be safely ignored.
 * ZIP64 and WinZip AES records are additionally singleton records: accepting
 * duplicates would make security-critical size/encryption metadata ambiguous.
 */
function parseExtraFields(data: Uint8Array): Map<number, Uint8Array[]> {
  const fields = new Map<number, Uint8Array[]>();
  let offset = 0;
  while (offset < data.length) {
    if (offset + 4 > data.length) {
      throw new ZipInspectionError("ZIP 扩展字段头不完整，文件可能已损坏");
    }
    const type = data[offset] | (data[offset + 1] << 8);
    const size = data[offset + 2] | (data[offset + 3] << 8);
    offset += 4;
    if (offset + size > data.length) {
      throw new ZipInspectionError("ZIP 扩展字段记录不完整，文件可能已损坏");
    }
    if ((type === EXTRA_FIELD_ZIP64 || type === EXTRA_FIELD_AES) && fields.has(type)) {
      throw new ZipInspectionError(
        type === EXTRA_FIELD_ZIP64
          ? "ZIP64 扩展字段重复出现，文件可能已损坏"
          : "WinZip AES 扩展字段重复出现，文件可能已损坏",
      );
    }
    const values = fields.get(type) ?? [];
    values.push(data.slice(offset, offset + size));
    fields.set(type, values);
    offset += size;
  }
  return fields;
}

function parseAesExtraField(data: Uint8Array | undefined): AesExtraField | null {
  if (!data) return null;
  if (data.length !== 7) {
    throw new ZipInspectionError("WinZip AES 扩展字段长度必须恰好为 7 字节，文件可能已损坏");
  }
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const vendorVersion = view.getUint16(0, true);
  const vendorId = view.getUint16(2, true);
  if (vendorId !== AES_VENDOR_ID) {
    throw new ZipInspectionError("WinZip AES 扩展字段的厂商标识无效，文件可能已损坏");
  }
  if (vendorVersion !== 1 && vendorVersion !== 2) {
    throw new ZipInspectionError("仅支持 AE-1 或 AE-2 格式的 WinZip AES 条目");
  }
  const strength = data[4];
  if (strength !== 1 && strength !== 2 && strength !== 3) {
    throw new ZipInspectionError("WinZip AES 扩展字段的加密强度无效，文件可能已损坏");
  }
  return {
    vendorVersion,
    vendorId,
    strength,
    compressionMethod: view.getUint16(5, true),
  };
}

function resolveZip64LocalSizes(
  zip64: Uint8Array | undefined,
  compressedSize: number,
  uncompressedSize: number,
): { compressedSize: number; uncompressedSize: number } {
  const needsUncompressed = uncompressedSize === ZIP64_SENTINEL32;
  const needsCompressed = compressedSize === ZIP64_SENTINEL32;
  if (!needsUncompressed && !needsCompressed) {
    // In the fixed-order ZIP64 encoding a field is present only when its
    // corresponding 32-bit header field is the sentinel. With no sentinels the
    // well-formed payload length is exactly zero; anything else is trailing data.
    if (zip64 && zip64.length !== 0) {
      throw new ZipInspectionError("ZIP64 扩展字段包含没有对应哨兵值的意外数据，文件可能已损坏");
    }
    return { compressedSize, uncompressedSize };
  }
  if (!zip64) {
    throw new ZipInspectionError("ZIP64 长度哨兵值缺少对应的 ZIP64 扩展字段，文件可能已损坏");
  }

  const expectedLength = (needsUncompressed ? 8 : 0) + (needsCompressed ? 8 : 0);
  if (zip64.length < expectedLength) {
    throw new ZipInspectionError(
      needsUncompressed
        ? "ZIP64 扩展字段缺少未压缩长度，文件可能已损坏"
        : "ZIP64 扩展字段缺少压缩长度，文件可能已损坏",
    );
  }
  if (zip64.length !== expectedLength) {
    throw new ZipInspectionError("ZIP64 扩展字段包含意外的尾部字节，文件可能已损坏");
  }

  const zip64View = new DataView(zip64.buffer, zip64.byteOffset, zip64.byteLength);
  let cursor = 0;
  let resolvedUncompressed = uncompressedSize;
  let resolvedCompressed = compressedSize;
  // ZIP64 values occur in the fixed header order and are present only for
  // fields whose 32-bit counterpart is the 0xffffffff sentinel.
  if (needsUncompressed) {
    resolvedUncompressed = readUint64AsNumber(zip64View, cursor);
    cursor += 8;
  }
  if (needsCompressed) {
    resolvedCompressed = readUint64AsNumber(zip64View, cursor);
  }
  return { compressedSize: resolvedCompressed, uncompressedSize: resolvedUncompressed };
}

function validateCentralZip64ExtraField(entry: Entry, zip64: Uint8Array | undefined): void {
  if (!zip64) return;
  // zip.js has already resolved the sentinel-directed central ZIP64 fields.
  // Their presence tells us exactly how many fixed-order bytes are permitted;
  // anything shorter or longer is malformed rather than harmless padding.
  const resolved = entry.extraFieldZip64;
  let expectedLength = 0;
  if (resolved?.uncompressedSize !== undefined) expectedLength += 8;
  if (resolved?.compressedSize !== undefined) expectedLength += 8;
  if (resolved?.offset !== undefined) expectedLength += 8;
  if (resolved?.diskNumberStart !== undefined) expectedLength += 4;
  if (zip64.length !== expectedLength) {
    throw new ZipInspectionError("中央目录 ZIP64 扩展字段长度无效或包含尾部字节，文件可能已损坏");
  }
}

function checkedOffsetSum(...values: number[]): number {
  let total = 0;
  for (const value of values) {
    if (!Number.isSafeInteger(value) || value < 0 || !Number.isSafeInteger(total + value)) {
      throw new ZipInspectionError("ZIP 偏移量超出当前浏览器可安全表示的范围");
    }
    total += value;
  }
  return total;
}

async function readBlobSlice(
  blob: Blob,
  offset: number,
  length: number,
  errorMessage: string,
): Promise<Uint8Array> {
  if (
    !Number.isSafeInteger(offset) ||
    !Number.isSafeInteger(length) ||
    offset < 0 ||
    length < 0 ||
    length > blob.size - offset
  ) {
    throw new ZipInspectionError(errorMessage);
  }
  const end = checkedOffsetSum(offset, length);
  const bytes = new Uint8Array(await blob.slice(offset, end).arrayBuffer());
  if (bytes.length !== length) throw new ZipInspectionError(errorMessage);
  return bytes;
}

interface LocalFixedHeader {
  versionNeeded: number;
  rawBitFlag: number;
  compressionMethod: number;
  dosModTime: number;
  dosModDate: number;
  crc32: number;
  compressedSize32: number;
  uncompressedSize32: number;
  filenameLength: number;
  extraFieldLength: number;
}

function parseLocalFixedHeader(bytes: Uint8Array): LocalFixedHeader {
  if (bytes.length !== 30) {
    throw new ZipInspectionError("找不到本地文件头，文件可能已损坏");
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (readUint32(view, 0) !== LOCAL_FILE_HEADER_SIGNATURE) {
    throw new ZipInspectionError("本地文件头签名无效，文件可能已损坏");
  }
  return {
    versionNeeded: readUint16(view, 4),
    rawBitFlag: readUint16(view, 6),
    compressionMethod: readUint16(view, 8),
    dosModTime: readUint16(view, 10),
    dosModDate: readUint16(view, 12),
    crc32: readUint32(view, 14),
    compressedSize32: readUint32(view, 18),
    uncompressedSize32: readUint32(view, 22),
    filenameLength: readUint16(view, 26),
    extraFieldLength: readUint16(view, 28),
  };
}

/**
 * Reads exactly the two small local-header regions needed for metadata:
 * the fixed 30-byte header and then the extra-field area. The filename bytes
 * are skipped by offset arithmetic and no entry payload is touched here.
 */
async function readLocalHeader(blob: Blob, entryOffset: number): Promise<ParsedLocalHeader> {
  if (!Number.isSafeInteger(entryOffset) || entryOffset < 0) {
    throw new ZipInspectionError("找不到本地文件头，文件可能已损坏");
  }
  const fixedBytes = await readBlobSlice(
    blob,
    entryOffset,
    30,
    "找不到本地文件头，文件可能已损坏",
  );
  const fixed = parseLocalFixedHeader(fixedBytes);
  const extraStart = checkedOffsetSum(entryOffset, 30, fixed.filenameLength);
  const dataOffset = checkedOffsetSum(extraStart, fixed.extraFieldLength);
  const extraBytes = fixed.extraFieldLength === 0
    ? new Uint8Array(0)
    : await readBlobSlice(
      blob,
      extraStart,
      fixed.extraFieldLength,
      "ZIP 本地文件名或扩展字段超出文件范围，文件可能已损坏",
    );

  const extraFields = parseExtraFields(extraBytes);
  const zip64 = extraFields.get(EXTRA_FIELD_ZIP64)?.[0];
  const { compressedSize, uncompressedSize } = resolveZip64LocalSizes(
    zip64,
    fixed.compressedSize32,
    fixed.uncompressedSize32,
  );

  return {
    versionNeeded: fixed.versionNeeded,
    rawBitFlag: fixed.rawBitFlag,
    compressionMethod: fixed.compressionMethod,
    dosModTime: fixed.dosModTime,
    dosModDate: fixed.dosModDate,
    crc32: fixed.crc32,
    compressedSize,
    uncompressedSize,
    filenameLength: fixed.filenameLength,
    extraFieldLength: fixed.extraFieldLength,
    dataOffset,
    extraFields,
    aesExtraField: parseAesExtraField(extraFields.get(EXTRA_FIELD_AES)?.[0]),
  };
}

function aesKind(strength: number | undefined): ZipEncryptionKind {
  if (strength === 1) return "aes128";
  if (strength === 2) return "aes192";
  if (strength === 3) return "aes256";
  return "unknown";
}

function centralExtraFields(entry: Entry): Map<number, Uint8Array[]> {
  return parseExtraFields(entry.rawExtraField ?? new Uint8Array(0));
}

function centralAesExtraField(extraFields: Map<number, Uint8Array[]>): AesExtraField | null {
  return parseAesExtraField(extraFields.get(EXTRA_FIELD_AES)?.[0]);
}

function classifyEntry(entry: Entry, local: ParsedLocalHeader, centralAes: AesExtraField | null): ZipEncryptionKind {
  const rawBitFlag = local.rawBitFlag ?? entry.rawBitFlag ?? 0;
  if (!entry.encrypted && (rawBitFlag & ENCRYPTED_FLAG) === 0) return "none";
  if (rawBitFlag & STRONG_ENCRYPTION_FLAG) return "unknown";

  const aes = local.aesExtraField ?? centralAes;
  if (local.compressionMethod === COMPRESSION_METHOD_AES || aes) {
    return aesKind(aes?.strength);
  }
  if (entry.zipCrypto || (rawBitFlag & ENCRYPTED_FLAG) !== 0) return "zipCrypto";
  return "unknown";
}

function validateCentralEntryMetadata(entry: Entry): void {
  // zip.js normally rejects unresolved central-directory sentinels while
  // reading entries. Keep explicit guards here as well: an unresolved sentinel
  // must never be mistaken for a real four-gibibyte size or offset.
  if (
    entry.offset === ZIP64_SENTINEL32 ||
    entry.compressedSize === ZIP64_SENTINEL32 ||
    entry.uncompressedSize === ZIP64_SENTINEL32
  ) {
    throw new ZipInspectionError("ZIP64 哨兵值未由有效的 ZIP64 扩展字段解析，文件可能已损坏");
  }
  if (
    !Number.isSafeInteger(entry.offset) ||
    !Number.isSafeInteger(entry.compressedSize) ||
    !Number.isSafeInteger(entry.uncompressedSize) ||
    entry.offset < 0 ||
    entry.compressedSize < 0 ||
    entry.uncompressedSize < 0
  ) {
    throw new ZipInspectionError(`条目「${entry.filename}」的 ZIP 元数据长度或偏移无效`);
  }
}

function buildAesTargetMetadata(
  entry: Entry,
  local: ParsedLocalHeader,
  centralAes: AesExtraField | null,
): WinZipAesTargetMetadata | null {
  const aes = local.aesExtraField ?? centralAes;
  const strength = aes?.strength;
  if (strength !== 1 && strength !== 2 && strength !== 3) return null;

  const saltLength = 4 + strength * 4;
  const compressedSize = entry.compressedSize;
  const minimumSize = saltLength + AES_PASSWORD_VERIFY_LENGTH + AES_AUTH_CODE_LENGTH;
  if (!Number.isSafeInteger(compressedSize) || compressedSize < minimumSize) return null;

  return {
    kind: "winzipAes",
    aesStrength: strength,
    compressionMethod: aes?.compressionMethod ?? entry.compressionMethod,
    compressedSize,
    saltLength,
    encryptedDataLength: compressedSize - minimumSize,
  };
}

function buildZipCryptoTargetMetadata(
  entry: Entry,
  local: ParsedLocalHeader,
): ZipCryptoTargetMetadata | null {
  if (entry.compressionMethod !== 0 && entry.compressionMethod !== 8) return null;
  if (
    entry.crc32 === undefined ||
    !Number.isSafeInteger(entry.compressedSize) ||
    !Number.isSafeInteger(entry.uncompressedSize) ||
    entry.uncompressedSize < 0 ||
    entry.compressedSize < 12
  ) {
    return null;
  }

  const rawBitFlag = local.rawBitFlag ?? entry.rawBitFlag ?? 0;
  const usesModTimeCheck = Boolean(rawBitFlag & DATA_DESCRIPTOR_FLAG);
  const crc32 = entry.crc32 >>> 0;
  const dosModTime = local.dosModTime & 0xffff;
  const checkByte = usesModTimeCheck ? ((dosModTime >>> 8) & 0xff) : ((crc32 >>> 24) & 0xff);

  return {
    kind: "zipCrypto",
    compressionMethod: entry.compressionMethod,
    compressedSize: entry.compressedSize,
    uncompressedSize: entry.uncompressedSize,
    crc32,
    checkByte,
    usesModTimeCheck,
    dosModTime,
  };
}

function encryptedDataLength(target: CrackTargetMetadata): number {
  return target.kind === "winzipAes" ? target.encryptedDataLength : target.compressedSize;
}

function encryptedPayloadLength(target: CrackTargetMetadata): number {
  return target.kind === "winzipAes"
    ? target.encryptedDataLength
    : Math.max(0, target.compressedSize - 12);
}

function zipCryptoHashcatExportable(encryptedDataLength: number): {
  exportable: boolean;
  notice?: string;
} {
  if (encryptedDataLength <= ZIPCRYPTO_HASHCAT_MAX_ENCRYPTED_DATA_BYTES) {
    return { exportable: true };
  }
  return {
    exportable: false,
    notice:
      `ZipCrypto 的 hashcat 17200/17210 内联加密数据上限为 320 KiB（327,680 字节），` +
      `而目标条目为 ${encryptedDataLength.toLocaleString("zh-CN")} 字节。` +
      "为避免生成 hashcat 会拒绝的无效哈希，未导出 $pkzip2$ 字符串；浏览器本地碰撞是否可用仍会按安全内存上限另行判断。",
  };
}

function aesHashcatExportable(encryptedDataLength: number): { exportable: boolean; notice?: string } {
  if (encryptedDataLength <= WINZIP_AES_HASHCAT_MAX_ENCRYPTED_PAYLOAD_BYTES) {
    return { exportable: true };
  }
  return {
    exportable: false,
    notice:
      "WinZip AES 的 hashcat 13600 内联密文上限为 8 MiB（8,388,608 字节，十六进制 token 约 16 MiB），" +
      `而目标条目密文为 ${encryptedDataLength.toLocaleString("zh-CN")} 字节。` +
      "为避免生成 hashcat 会拒绝的无效哈希，未导出 $zip2$ 字符串；浏览器本地碰撞是否可用仍会按安全内存上限另行判断。",
  };
}

function hashcatExportPolicyForMetadata(target: CrackTargetMetadata): { exportable: boolean; notice?: string } {
  return target.kind === "winzipAes"
    ? aesHashcatExportable(target.encryptedDataLength)
    : zipCryptoHashcatExportable(target.compressedSize);
}

function browserCrackabilityReasonForMetadata(target: CrackTargetMetadata): string | undefined {
  if (target.kind === "zipCrypto") {
    const payloadLength = encryptedPayloadLength(target);
    if (payloadLength > ZIPCRYPTO_BROWSER_MAX_ENCRYPTED_PAYLOAD_BYTES) {
      return `目标 ZipCrypto 条目的加密数据超过 32 MiB 浏览器安全上限，为避免内存溢出暂不支持在浏览器内碰撞。`;
    }
    if (target.uncompressedSize > ZIPCRYPTO_BROWSER_MAX_UNCOMPRESSED_BYTES) {
      return `目标 ZipCrypto 条目声明的解压大小超过 64 MiB 浏览器安全上限，为避免 ZIP 炸弹或内存溢出暂不支持在浏览器内碰撞。`;
    }
    return undefined;
  }
  if (target.encryptedDataLength > WINZIP_AES_BROWSER_MAX_ENCRYPTED_PAYLOAD_BYTES) {
    return "目标 WinZip AES 条目的密文超过 64 MiB 浏览器安全上限，为避免内存溢出暂不支持在浏览器内碰撞。";
  }
  return undefined;
}

function makeAesHash(target: WinZipAesCrackTarget, targetEntrySize: number): ZipHashExtraction {
  const exportPolicy = aesHashcatExportable(target.encryptedData.length);
  return {
    format: "zip2",
    hashcatMode: 13600,
    hashString: exportPolicy.exportable
      ? `$zip2$*0*${target.aesStrength}*0*${hex(target.salt)}*${hex(target.pwdVerify)}*` +
        `${hexNumber(target.encryptedData.length)}*${hex(target.encryptedData)}*${hex(target.authCode)}*$/zip2$`
      : null,
    hashcatExportable: exportPolicy.exportable,
    hashcatExportNotice: exportPolicy.notice,
    targetEntryName: target.entryName,
    targetEntrySize,
    target,
  };
}

function makeZipCryptoHash(
  target: Extract<ZipCrackTarget, { kind: "zipCrypto" }>,
  versionNeeded: number,
  archiveOffset: number,
): ZipHashExtraction {
  const checksumBytes = versionNeeded < 20 ? 2 : 1;
  const checksumFromCrc = (target.crc32 >>> 16) & 0xffff;
  const checksumFromTimestamp = target.dosModTime & 0xffff;
  // hashcat 17200 是单条目 Deflate，17210 是单条目 Store（未压缩）。
  const hashcatMode = target.compressionMethod === 8 ? 17200 : 17210;
  const exportPolicy = zipCryptoHashcatExportable(target.encryptedData.length);

  return {
    format: "pkzip2",
    hashcatMode,
    hashString: exportPolicy.exportable
      ? `$pkzip2$1*${checksumBytes}*2*0*` +
        `${hexNumber(target.compressedSize)}*${hexNumber(target.uncompressedSize)}*` +
        `${hexNumber(target.crc32, 8)}*${hexNumber(archiveOffset)}*0*${target.compressionMethod}*` +
        `${hexNumber(target.encryptedData.length)}*${hexNumber(checksumFromCrc, 4)}*${hexNumber(checksumFromTimestamp, 4)}*` +
        `${hex(target.encryptedData)}*$/pkzip2$`
      : null,
    hashcatExportable: exportPolicy.exportable,
    hashcatExportNotice: exportPolicy.notice,
    targetEntryName: target.entryName,
    targetEntrySize: target.uncompressedSize,
    target,
  };
}

async function parseEntry(entry: Entry, blob: Blob): Promise<EntryParseContext> {
  validateCentralEntryMetadata(entry);
  const centralFields = centralExtraFields(entry);
  validateCentralZip64ExtraField(entry, centralFields.get(EXTRA_FIELD_ZIP64)?.[0]);
  const centralAes = centralAesExtraField(centralFields);
  const local = await readLocalHeader(blob, entry.offset);
  const kind = classifyEntry(entry, local, centralAes);
  let target: CrackTargetMetadata | null = null;

  if (kind === "aes128" || kind === "aes192" || kind === "aes256") {
    target = buildAesTargetMetadata(entry, local, centralAes);
  } else if (kind === "zipCrypto") {
    target = buildZipCryptoTargetMetadata(entry, local);
  }

  const exportPolicy = target ? hashcatExportPolicyForMetadata(target) : { exportable: false };
  return {
    entry,
    local,
    kind,
    target,
    encryptedPayloadSize: target ? encryptedPayloadLength(target) : 0,
    encryptedDataLength: target ? encryptedDataLength(target) : 0,
    hashcatExportable: exportPolicy.exportable,
    browserCrackabilityReason: target ? browserCrackabilityReasonForMetadata(target) : undefined,
  };
}

function encryptedCentralDirectoryInspection(): ZipInspection {
  return {
    entries: 0,
    directories: 0,
    encryptedEntries: 0,
    encryption: [ENCRYPTION_LABELS.unknown],
    primaryEncryption: "unknown",
    primaryEncryptionLabel: ENCRYPTION_LABELS.unknown,
    hash: null,
    crackable: false,
    unrecoverableReason:
      "该 ZIP 使用了加密中央目录或强加密。v0.1 仅支持逐条目的 ZipCrypto 与 WinZip AES 加密，无法读取其条目元数据。",
  };
}

function emptyInspection(entries: number, directories: number): ZipInspection {
  return {
    entries,
    directories,
    encryptedEntries: 0,
    encryption: [],
    primaryEncryption: "none",
    primaryEncryptionLabel: ENCRYPTION_LABELS.none,
    hash: null,
    crackable: false,
    unrecoverableReason: "ZIP 中没有可碰撞的文件条目。",
  };
}

function compareTargetContexts(a: EntryParseContext, b: EntryParseContext): number {
  // A browser-viable target is useful for the product's primary local-recovery
  // flow. Among those, prefer a hashcat-exportable target over an oversized
  // non-exportable one, then choose the smallest encrypted payload.
  const aBrowserCrackable = a.browserCrackabilityReason === undefined ? 1 : 0;
  const bBrowserCrackable = b.browserCrackabilityReason === undefined ? 1 : 0;
  if (aBrowserCrackable !== bBrowserCrackable) return bBrowserCrackable - aBrowserCrackable;
  if (a.hashcatExportable !== b.hashcatExportable) return a.hashcatExportable ? -1 : 1;
  if (a.encryptedPayloadSize !== b.encryptedPayloadSize) {
    return a.encryptedPayloadSize - b.encryptedPayloadSize;
  }
  if (a.encryptedDataLength !== b.encryptedDataLength) {
    return a.encryptedDataLength - b.encryptedDataLength;
  }
  return a.entry.offset - b.entry.offset;
}

async function readEntryPayload(
  blob: Blob,
  dataOffset: number,
  compressedSize: number,
  entryName: string,
): Promise<Uint8Array> {
  if (!Number.isSafeInteger(compressedSize) || compressedSize < 0) {
    throw new ZipInspectionError(`条目「${entryName}」的压缩长度无效`);
  }
  if (
    !Number.isSafeInteger(dataOffset) ||
    dataOffset < 0 ||
    compressedSize > blob.size - dataOffset
  ) {
    throw new ZipInspectionError(`条目「${entryName}」的数据超出文件范围，ZIP 可能已损坏`);
  }
  return readBlobSlice(
    blob,
    dataOffset,
    compressedSize,
    `条目「${entryName}」的数据超出文件范围，ZIP 可能已损坏`,
  );
}

function materializeAesTarget(
  entry: Entry,
  metadata: WinZipAesTargetMetadata,
  raw: Uint8Array,
): WinZipAesCrackTarget {
  const encryptedPayloadEnd = raw.length - AES_AUTH_CODE_LENGTH;
  return {
    kind: "winzipAes",
    entryName: entry.filename,
    aesStrength: metadata.aesStrength,
    compressionMethod: metadata.compressionMethod,
    salt: raw.slice(0, metadata.saltLength),
    pwdVerify: raw.slice(metadata.saltLength, metadata.saltLength + AES_PASSWORD_VERIFY_LENGTH),
    encryptedData: raw.slice(metadata.saltLength + AES_PASSWORD_VERIFY_LENGTH, encryptedPayloadEnd),
    authCode: raw.slice(encryptedPayloadEnd),
  };
}

function materializeZipCryptoTarget(
  entry: Entry,
  metadata: ZipCryptoTargetMetadata,
  raw: Uint8Array,
): Extract<ZipCrackTarget, { kind: "zipCrypto" }> {
  return {
    kind: "zipCrypto",
    entryName: entry.filename,
    compressionMethod: metadata.compressionMethod,
    compressedSize: metadata.compressedSize,
    uncompressedSize: metadata.uncompressedSize,
    crc32: metadata.crc32,
    checkByte: metadata.checkByte,
    usesModTimeCheck: metadata.usesModTimeCheck,
    dosModTime: metadata.dosModTime,
    encryptedData: raw.slice(),
  };
}

function materializeTarget(
  context: EntryParseContext,
  raw: Uint8Array,
): ZipCrackTarget | null {
  if (!context.target) return null;
  return context.target.kind === "winzipAes"
    ? materializeAesTarget(context.entry, context.target, raw)
    : materializeZipCryptoTarget(context.entry, context.target, raw);
}

export async function inspectZip(blob: Blob): Promise<ZipInspection> {
  const reader = new ZipReader(new BlobReader(blob));
  try {
    const entries = await reader.getEntries();
    const files = entries.filter((entry) => !entry.directory);
    const directories = entries.length - files.length;
    if (files.length === 0) return emptyInspection(0, directories);

    const contexts: EntryParseContext[] = [];
    for (const entry of files) {
      contexts.push(await parseEntry(entry, blob));
    }

    const kinds = new Set<ZipEncryptionKind>();
    let encryptedEntries = 0;
    for (const context of contexts) {
      kinds.add(context.kind);
      if (context.kind !== "none") encryptedEntries += 1;
    }

    const encryption = ENCRYPTION_ORDER.filter((kind) => kinds.has(kind)).map(
      (kind) => ENCRYPTION_LABELS[kind],
    );

    // All size, exportability, and browser-memory decisions are made above from
    // metadata alone. Payload bytes are read below at most once, only for the
    // single selected target, and never for a target already deemed too large
    // for safe in-browser recovery.
    const usableContexts = contexts
      .filter((context) => context.target !== null)
      .sort(compareTargetContexts);
    const chosen = usableContexts[0];

    let chosenTarget: ZipCrackTarget | null = null;
    if (chosen?.target && chosen.browserCrackabilityReason === undefined) {
      const payload = await readEntryPayload(
        blob,
        chosen.local.dataOffset,
        chosen.target.compressedSize,
        chosen.entry.filename,
      );
      chosenTarget = materializeTarget(chosen, payload);
    }

    let hash: ZipHashExtraction | null = null;
    if (chosenTarget?.kind === "winzipAes" && chosen) {
      hash = makeAesHash(chosenTarget, chosen.entry.uncompressedSize);
    } else if (chosenTarget?.kind === "zipCrypto" && chosen) {
      hash = makeZipCryptoHash(
        chosenTarget,
        chosen.local.versionNeeded & 0xff,
        chosen.entry.offset,
      );
    }

    const encryptedContexts = contexts.filter((context) => context.kind !== "none");
    const primaryEncryption: ZipEncryptionKind =
      chosen?.kind ??
      (encryptedContexts.some((context) => context.kind === "unknown")
        ? "unknown"
        : (encryptedContexts[0]?.kind ?? "none"));

    const browserReason = chosen?.browserCrackabilityReason;
    let unrecoverableReason: string | undefined;
    if (!chosen) {
      if (encryptedContexts.length === 0) {
        unrecoverableReason = "该 ZIP 未使用密码加密，无需进行密码找回。";
      } else if (encryptedContexts.some((context) => context.kind === "unknown")) {
        unrecoverableReason =
          "检测到强加密、加密中央目录或无法识别的加密方式。v0.1 仅支持 ZipCrypto 与 WinZip AES。";
      } else if (encryptedContexts.every((context) => !context.target)) {
        unrecoverableReason =
          "加密条目使用了 v0.1 不支持的压缩方式或关键元数据缺失；ZipCrypto 目前支持 Store 与 Deflate。";
      } else {
        unrecoverableReason = "没有找到结构完整、可用于密码找回的加密条目。";
      }
    } else if (browserReason) {
      unrecoverableReason = browserReason;
    } else if (!hash || !chosenTarget) {
      unrecoverableReason = "没有找到结构完整、可用于密码找回的加密条目。";
    }

    return {
      entries: files.length,
      directories,
      encryptedEntries,
      encryption,
      primaryEncryption,
      primaryEncryptionLabel: ENCRYPTION_LABELS[primaryEncryption],
      hash,
      crackable: hash !== null && chosenTarget !== null && !browserReason,
      unrecoverableReason,
    };
  } catch (error) {
    if (isEncryptedCentralDirectoryError(error)) return encryptedCentralDirectoryInspection();
    if (error instanceof ZipInspectionError) throw error;
    throw toInspectionError(error);
  } finally {
    await reader.close().catch(() => undefined);
  }
}

export interface ZipCryptoEntryRecord {
  entryName: string;
  compressionMethod: number;
  compressedSize: number;
  uncompressedSize: number;
  crc32: number;
  checkByte: number;
  usesModTimeCheck: boolean;
  dosModTime: number;
  dataOffset: number;
}

/**
 * Lists metadata for all ZipCrypto-encrypted file entries in a ZIP archive
 * so Known-Plaintext Attack can target any specific entry the user has plaintext for.
 */
export async function listZipCryptoEntries(blob: Blob): Promise<ZipCryptoEntryRecord[]> {
  const reader = new ZipReader(new BlobReader(blob));
  try {
    const entries = await reader.getEntries();
    const files = entries.filter((entry) => !entry.directory);
    const out: ZipCryptoEntryRecord[] = [];
    for (const entry of files) {
      const ctx = await parseEntry(entry, blob);
      if (ctx.kind === "zipCrypto" && ctx.target?.kind === "zipCrypto") {
        out.push({
          entryName: entry.filename,
          compressionMethod: ctx.target.compressionMethod,
          compressedSize: ctx.target.compressedSize,
          uncompressedSize: ctx.target.uncompressedSize,
          crc32: ctx.target.crc32,
          checkByte: ctx.target.checkByte,
          usesModTimeCheck: ctx.target.usesModTimeCheck,
          dosModTime: ctx.target.dosModTime,
          dataOffset: ctx.local.dataOffset,
        });
      }
    }
    return out;
  } finally {
    await reader.close().catch(() => undefined);
  }
}

/**
 * Reads a full ZipCryptoCrackTarget for a specific entry name inside a ZIP archive.
 */
export async function loadZipCryptoTargetByName(
  blob: Blob,
  entryName: string,
): Promise<Extract<ZipCrackTarget, { kind: "zipCrypto" }> | null> {
  const reader = new ZipReader(new BlobReader(blob));
  try {
    const entries = await reader.getEntries();
    const match = entries.find((e) => !e.directory && e.filename === entryName);
    if (!match) return null;
    const ctx = await parseEntry(match, blob);
    if (ctx.kind !== "zipCrypto" || ctx.target?.kind !== "zipCrypto") return null;
    const payload = await readEntryPayload(
      blob,
      ctx.local.dataOffset,
      ctx.target.compressedSize,
      match.filename,
    );
    return materializeZipCryptoTarget(match, ctx.target, payload);
  } finally {
    await reader.close().catch(() => undefined);
  }
}

/**
 * Extracts raw compressed (or stored) stream bytes from an UNENCRYPTED ZIP archive
 * to supply byte-exact known plaintext for Deflate-compressed ZipCrypto entries.
 */
export async function readUnencryptedZipRawEntry(
  plainZipBlob: Blob,
  preferredEntryName?: string,
): Promise<{ entryName: string; compressionMethod: number; rawStream: Uint8Array; crc32: number } | null> {
  const reader = new ZipReader(new BlobReader(plainZipBlob));
  try {
    const entries = await reader.getEntries();
    const files = entries.filter((e) => !e.directory && !e.encrypted);
    if (files.length === 0) return null;
    const preferredBase = preferredEntryName?.split("/").pop()?.toLowerCase();
    const chosen =
      (preferredEntryName ? files.find((e) => e.filename === preferredEntryName) : undefined) ??
      (preferredBase
        ? files.find((e) => e.filename.split("/").pop()?.toLowerCase() === preferredBase)
        : undefined) ??
      files[0];
    const local = await readLocalHeader(plainZipBlob, chosen.offset);
    const compressedSize =
      local.compressedSize > 0 ? local.compressedSize : chosen.compressedSize;
    const rawStream = await readEntryPayload(
      plainZipBlob,
      local.dataOffset,
      compressedSize,
      chosen.filename,
    );
    return {
      entryName: chosen.filename,
      compressionMethod: local.compressionMethod,
      rawStream,
      crc32: (chosen.signature ?? local.crc32) >>> 0,
    };
  } finally {
    await reader.close().catch(() => undefined);
  }
}

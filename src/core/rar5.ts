import type { ArchiveHashExtraction, ArchiveInspection, Rar5CrackTarget } from "./types.ts";
import { crc32 } from "./crc32.ts";
import { sha256 } from "./crack/sha256.ts";

export class Rar5InspectionError extends Error {
  constructor(message: string) { super(message); this.name = "Rar5InspectionError"; }
}

const RAR5_SIG = [0x52,0x61,0x72,0x21,0x1a,0x07,0x01,0x00];
const RAR4_SIG = [0x52,0x61,0x72,0x21,0x1a,0x07,0x00];
const MAX_HEADER_SIZE = 2 * 1024 * 1024;
const MAX_BLOCKS = 100_000;
const decoder = new TextDecoder();

async function slice(blob: Blob, start: number, size: number, what = "RAR5 区块"): Promise<Uint8Array> {
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(size) || start < 0 || size < 0 || start + size > blob.size) {
    throw new Rar5InspectionError(`${what}超出文件范围，RAR5 文件可能已损坏。`);
  }
  return new Uint8Array(await blob.slice(start, start + size).arrayBuffer());
}

function bytesMatch(data: Uint8Array, sig: readonly number[]): boolean {
  return sig.every((byte, index) => data[index] === byte);
}

class Reader {
  pos = 0;
  readonly data: Uint8Array;
  readonly limit: number;
  constructor(data: Uint8Array, limit = data.length) { this.data = data; this.limit = limit; }
  ensure(count: number, what: string): void {
    if (count < 0 || this.pos + count > this.limit) throw new Rar5InspectionError(`${what}不完整，RAR5 文件可能已损坏。`);
  }
  byte(what: string): number { this.ensure(1, what); return this.data[this.pos++]; }
  uint32(what: string): number {
    this.ensure(4, what);
    const v = new DataView(this.data.buffer, this.data.byteOffset + this.pos, 4).getUint32(0, true);
    this.pos += 4; return v;
  }
  bytes(count: number, what: string): Uint8Array {
    this.ensure(count, what);
    const out = this.data.subarray(this.pos, this.pos + count);
    this.pos += count; return out;
  }
  vint(what: string, maxBytes = 10): bigint {
    let value = 0n;
    for (let i = 0; i < maxBytes; i += 1) {
      const b = this.byte(what);
      value |= BigInt(b & 0x7f) << BigInt(i * 7);
      if ((b & 0x80) === 0) {
        if (value > BigInt(Number.MAX_SAFE_INTEGER)) throw new Rar5InspectionError(`${what}超过安全整数范围。`);
        return value;
      }
    }
    throw new Rar5InspectionError(`${what}的可变长整数超过 10 字节上限。`);
  }
  number(what: string): number { return Number(this.vint(what)); }
}

interface Block {
  offset: number;
  type: number;
  flags: number;
  dataSize: number;
  body: Reader;
  extra: Uint8Array;
  headerEnd: number;
  nextOffset: number;
}

async function readBlock(blob: Blob, offset: number): Promise<Block | null> {
  if (offset >= blob.size) return null;
  const prefix = await slice(blob, offset, Math.min(32, blob.size - offset));
  const probe = new Reader(prefix);
  probe.uint32("RAR5 块 CRC32");
  const sizeStart = probe.pos;
  const headerSize = probe.vint("RAR5 块大小", 3);
  if (headerSize <= 0n || headerSize > BigInt(MAX_HEADER_SIZE)) throw new Rar5InspectionError("RAR5 块大小无效或超过 2 MiB 上限。");
  const sizeFieldLength = probe.pos - sizeStart;
  const total = 4 + sizeFieldLength + Number(headerSize);
  const raw = total === prefix.length ? prefix : await slice(blob, offset, total);
  const view = new DataView(raw.buffer, raw.byteOffset, raw.byteLength);
  const storedCrc = view.getUint32(0, true);
  if (crc32(raw.subarray(4)) !== storedCrc) throw new Rar5InspectionError("RAR5 块 CRC32 校验失败，文件可能已损坏。");

  const reader = new Reader(raw.subarray(4 + sizeFieldLength, total));
  const type = reader.number("RAR5 块类型");
  const flags = reader.number("RAR5 块标志");
  let extraSize = 0, dataSize = 0;
  if (flags & 1) extraSize = reader.number("RAR5 额外区大小");
  if (flags & 2) dataSize = reader.number("RAR5 数据区大小");
  const extraStart = reader.limit - extraSize;
  if (extraSize < 0 || extraSize > reader.limit || reader.pos > extraStart) throw new Rar5InspectionError("RAR5 额外区大小无效。");
  const body = new Reader(reader.data, extraStart);
  body.pos = reader.pos;
  const extra = reader.data.subarray(extraStart, reader.limit);
  const headerEnd = offset + total;
  const nextOffset = headerEnd + dataSize;
  if (nextOffset > blob.size) throw new Rar5InspectionError("RAR5 数据区超出文件范围。");
  return { offset, type, flags, dataSize, body, extra, headerEnd, nextOffset };
}

function parseEncryptionFields(reader: Reader, hasIv: boolean, what: string): Rar5CrackTarget {
  const version = reader.number(`${what}加密版本`);
  if (version !== 0) throw new Rar5InspectionError(`${what}使用了不支持的加密版本 ${version}。`);
  const flags = reader.number(`${what}加密标志`);
  const kdfCount = reader.byte(`${what} KDF 计数`);
  if (kdfCount === 0 || kdfCount > 31) throw new Rar5InspectionError(`RAR5 KDF 迭代指数 ${kdfCount} 无效；hashcat 13000 仅支持 1 到 31。`);
  const salt = reader.bytes(16, `${what}盐值`).slice();
  const iv = hasIv ? reader.bytes(16, `${what} IV`).slice() : new Uint8Array(16);
  let hasPswCheck = (flags & 1) !== 0;
  let pswCheck = new Uint8Array(8);
  if (hasPswCheck) {
    pswCheck = reader.bytes(8, `${what}密码校验值`).slice();
    const checksum = reader.uint32(`${what}密码校验和`);
    const expected = sha256(pswCheck).subarray(0, 4);
    const actual = new Uint8Array(4);
    new DataView(actual.buffer).setUint32(0, checksum, true);
    for (let i = 0; i < 4; i += 1) if (expected[i] !== actual[i]) throw new Rar5InspectionError(`${what}密码校验值的 SHA-256 校验和不匹配。`);
    if (pswCheck.every((byte) => byte === 0)) hasPswCheck = false;
  }
  return { kind: "rar5", entryName: "", headerEncrypted: false, kdfCount, salt, iv, pswCheck, hasPswCheck };
}

function* extraRecords(data: Uint8Array): Generator<{ type: number; data: Uint8Array }> {
  const reader = new Reader(data);
  while (reader.pos < reader.limit) {
    const size = reader.number("RAR5 额外记录大小");
    const start = reader.pos;
    const type = reader.number("RAR5 额外记录类型");
    const end = start + size;
    if (end > reader.limit) throw new Rar5InspectionError("RAR5 额外记录大小无效。");
    yield { type, data: data.subarray(reader.pos, end) };
    reader.pos = end;
  }
}

function parseFileBlock(block: Block): { name: string; directory: boolean; encrypted: boolean; target: Rar5CrackTarget | null } {
  const fileFlags = block.body.number("RAR5 文件标志");
  block.body.number("RAR5 解压大小");
  block.body.number("RAR5 文件属性");
  if (fileFlags & 2) block.body.uint32("RAR5 修改时间");
  if (fileFlags & 4) block.body.uint32("RAR5 数据 CRC32");
  block.body.number("RAR5 压缩信息");
  block.body.number("RAR5 宿主系统");
  const nameLength = block.body.number("RAR5 文件名长度");
  const name = decoder.decode(block.body.bytes(nameLength, "RAR5 文件名"));
  let encrypted = false;
  let target: Rar5CrackTarget | null = null;
  for (const record of extraRecords(block.extra)) {
    if (record.type !== 0x01) continue;
    const fields = parseEncryptionFields(new Reader(record.data), true, `文件「${name}」`);
    fields.entryName = name;
    fields.headerEncrypted = false;
    encrypted = true;
    target = fields;
  }
  return { name, directory: (fileFlags & 1) !== 0 || name.endsWith("/"), encrypted, target };
}

function preferCrackTarget(current: Rar5CrackTarget | null, candidate: Rar5CrackTarget | null): Rar5CrackTarget | null {
  if (!candidate) return current;
  if (!current) return candidate;
  if (!current.hasPswCheck && candidate.hasPswCheck) return candidate;
  return current;
}

function hashFor(target: Rar5CrackTarget): ArchiveHashExtraction<Rar5CrackTarget> {
  const hex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return {
    format: "rar5", hashcatMode: 13000,
    hashString: `$rar5$16$${hex(target.salt)}$${target.kdfCount}$${hex(target.iv)}$8$${hex(target.pswCheck)}`,
    hashcatExportable: true,
    targetEntryName: target.entryName || "加密头部",
    targetEntrySize: 0,
    target,
  };
}

export async function inspectRar5(blob: Blob): Promise<ArchiveInspection> {
  const sig = await slice(blob, 0, Math.min(8, blob.size), "RAR 签名");
  if (bytesMatch(sig, RAR4_SIG)) throw new Rar5InspectionError("暂不支持旧版 RAR3/RAR4 格式，当前仅支持 RAR5。");
  if (!bytesMatch(sig, RAR5_SIG)) throw new Rar5InspectionError("文件不是有效的 RAR5 格式。");
  let offset = 8;
  const seenBlocks = { entries: 0, directories: 0, encryptedEntries: 0 };
  const seenTypes = new Set<string>();
  let target: Rar5CrackTarget | null = null;
  let reason: string | undefined;

  for (let count = 0; count < MAX_BLOCKS && offset < blob.size; count += 1) {
    const block = await readBlock(blob, offset);
    if (!block) break;
    offset = block.nextOffset;
    if (block.type === 4) {
      const fields = parseEncryptionFields(block.body, false, "RAR5 归档加密头");
      fields.headerEncrypted = true;
      fields.entryName = "加密归档头";
      fields.iv = await slice(blob, block.headerEnd, 16, "RAR5 加密头 IV");
      target = preferCrackTarget(target, fields);
      // In header-encrypted archives the standalone 16-byte IV is followed by
      // AES ciphertext rather than plaintext RAR blocks, so scanning must stop here.
      seenBlocks.encryptedEntries += 1;
      seenTypes.add("RAR5 加密头部");
      break;
    }
    if (block.type === 2) {
      const file = parseFileBlock(block);
      if (file.directory) seenBlocks.directories += 1; else seenBlocks.entries += 1;
      if (file.encrypted) {
        seenBlocks.encryptedEntries += 1;
        seenTypes.add("RAR5 AES-256");
        target = preferCrackTarget(target, file.target);
      }
      continue;
    }
    if (block.type === 5) break;
  }
  if (offset > blob.size || seenBlocks.entries + seenBlocks.directories + seenBlocks.encryptedEntries === 0 && !target) {
    throw new Rar5InspectionError("RAR5 区块不完整或未找到有效块。");
  }
  let hash: ArchiveHashExtraction<Rar5CrackTarget> | null = null;
  if (target?.hasPswCheck) {
    hash = hashFor(target);
    if (target.kdfCount > 20) reason = `RAR5 KDF 迭代指数 ${target.kdfCount} 超过浏览器安全上限 20；已导出 hashcat 13000 哈希，请改用桌面 Hashcat 碰撞。`;
  } else if (target) {
    reason = "RAR5 加密记录缺少有效的密码校验值（或校验值为全零无效标记），无法可靠验证候选密码。";
  }
  const encrypted = seenBlocks.encryptedEntries > 0;
  return {
    archiveFormat: "rar5", entries: seenBlocks.entries, directories: seenBlocks.directories,
    encryptedEntries: seenBlocks.encryptedEntries,
    encryption: [...seenTypes], primaryEncryption: encrypted ? "rar5" : "none",
    primaryEncryptionLabel: encrypted ? "RAR5 AES-256" : "无加密",
    hash, crackable: hash !== null && (target?.kdfCount ?? 99) <= 20,
    unrecoverableReason: reason,
  };
}

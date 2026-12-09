import type { ArchiveHashExtraction, ArchiveInspection, SevenZipCrackTarget } from "./types.ts";
import { crc32 } from "./crc32.ts";
import { decodeLzma1, decodeLzma2 } from "./crack/lzma.ts";
import { Inflate } from "fflate";

export class SevenZipInspectionError extends Error {
  constructor(message: string) { super(message); this.name = "SevenZipInspectionError"; }
}

const SIG = [0x37,0x7a,0xbc,0xaf,0x27,0x1c];
const SIG_HEADER_SIZE = 32;
const AES_ID = "06f10701";
const COPY_ID = "00";
const LZMA_ID = "030101";
const LZMA2_ID = "21";
const DEFLATE_ID = "040108";
const MAX_NEXT_HEADER = 16 * 1024 * 1024;
const SEVENZIP_HASHCAT_MAX_ENCRYPTED_BYTES = 8 * 1024 * 1024;
export const SEVENZIP_BROWSER_MAX_ENCRYPTED_BYTES = 16 * 1024 * 1024;
export const SEVENZIP_BROWSER_MAX_UNCOMPRESSED_BYTES = 16 * 1024 * 1024;
const MAX_PACK_STREAMS = 1024;
const MAX_FOLDERS = 1024;
const MAX_CODERS_PER_FOLDER = 16;
const MAX_CODER_STREAMS = 16;
const MAX_SUBSTREAMS = 65_536;
const MAX_FILES = 65_536;
const MAX_HEADER_SECTIONS = 256;
const MAX_SKIP_PROPERTIES = 256;
const decoder = new TextDecoder("utf-16le");

async function read(blob: Blob, start: number, size: number, what: string): Promise<Uint8Array> {
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(size) || start < 0 || size < 0 || start + size > blob.size) {
    throw new SevenZipInspectionError(`${what}超出文件范围，7z 文件可能已损坏。`);
  }
  return new Uint8Array(await blob.slice(start, start + size).arrayBuffer());
}

function hex(data: Uint8Array): string { return [...data].map((b) => b.toString(16).padStart(2, "0")).join(""); }

class Reader {
  pos = 0;
  readonly data: Uint8Array;
  constructor(data: Uint8Array) { this.data = data; }
  ensure(n: number, what: string): void {
    if (!Number.isSafeInteger(n) || n < 0 || n > this.data.length - this.pos) throw new SevenZipInspectionError(`${what}不完整，7z 头部可能已损坏。`);
  }
  byte(what = "字节"): number { this.ensure(1, what); return this.data[this.pos++]; }
  bytes(n: number, what: string): Uint8Array { this.ensure(n, what); const out = this.data.subarray(this.pos, this.pos + n); this.pos += n; return out; }
  uint32(what: string): number { this.ensure(4, what); const v = new DataView(this.data.buffer, this.data.byteOffset + this.pos, 4).getUint32(0, true); this.pos += 4; return v; }
  uint64(what = "7z UINT64"): number {
    const first = this.byte(what);
    if (first === 0xff) {
      const raw = this.bytes(8, what);
      let value = 0n;
      for (let i = 0; i < 8; i += 1) value |= BigInt(raw[i]) << BigInt(i * 8);
      if (value > BigInt(Number.MAX_SAFE_INTEGER)) throw new SevenZipInspectionError(`${what}超过 JavaScript 安全整数范围。`);
      return Number(value);
    }
    let extra = 0;
    let mask = 0x80;
    while (extra < 7 && (first & mask) !== 0) { extra += 1; mask >>= 1; }
    if (extra === 0) return first;
    const highBits = first & ((1 << (7 - extra)) - 1);
    let low = 0n;
    for (let i = 0; i < extra; i += 1) low |= BigInt(this.byte(what)) << BigInt(i * 8);
    const value = (BigInt(highBits) << BigInt(8 * extra)) + low;
    if (value > BigInt(Number.MAX_SAFE_INTEGER)) throw new SevenZipInspectionError(`${what}超过 JavaScript 安全整数范围。`);
    return Number(value);
  }
}

function bits(reader: Reader, count: number, what: string): boolean[] {
  const out: boolean[] = [];
  for (let i = 0; i < count; i += 8) {
    const b = reader.byte(what);
    for (let bit = 7; bit >= 0 && out.length < count; bit -= 1) out.push((b & (1 << bit)) !== 0);
  }
  return out;
}

function readDigests(reader: Reader, count: number, what: string): Array<number | null> {
  const all = reader.byte(what) !== 0;
  const defined = all ? Array(count).fill(true) : bits(reader, count, what);
  return defined.map((yes) => yes ? reader.uint32(what) : null);
}

interface Coder { id: string; numIn: number; numOut: number; props: Uint8Array }
interface BindPair { input: number; output: number }
interface Folder {
  coders: Coder[];
  bindPairs: BindPair[];
  totalInStreams: number;
  totalOutStreams: number;
  packedStreamIndices: number[];
  unpackSizes: number[];
  crc: number | null;
  packedStreams: number;
  packStreamIndex: number;
  packSize: number;
  packOffset: number;
  substreamStart: number;
  substreamCount: number;
}
interface RawSubstreamsInfo {
  counts: number[] | null;
  explicitSizes: number[];
  crcs: Array<number | null> | null;
  sawSize: boolean;
}
interface StreamsInfo {
  packPos: number;
  packSizes: number[];
  folders: Folder[];
  substreamSizes: number[];
  substreamCrcs: Array<number | null>;
  substreamsRaw?: RawSubstreamsInfo;
}
interface FilesInfo { count: number; names: string[]; emptyStream: boolean[]; emptyFile: boolean[] }

type FolderCore = Pick<Folder, "coders" | "bindPairs" | "totalInStreams" | "totalOutStreams" | "packedStreamIndices" | "packedStreams">;

function readStreamCount(reader: Reader, what: string, max: number): number {
  const value = reader.uint64(what);
  if (!Number.isInteger(value) || value < 1 || value > max) throw new SevenZipInspectionError(`${what}无效或超过安全上限 ${max}。`);
  return value;
}

function readFolder(reader: Reader): FolderCore {
  const coderCount = reader.uint64("Folder 编码器数量");
  if (!Number.isInteger(coderCount) || coderCount < 1 || coderCount > MAX_CODERS_PER_FOLDER) throw new SevenZipInspectionError("7z Folder 编码器数量无效或超过安全上限。");
  const coders: Coder[] = [];
  let totalInStreams = 0;
  let totalOutStreams = 0;
  const streamTotalLimit = MAX_CODERS_PER_FOLDER * MAX_CODER_STREAMS;
  for (let i = 0; i < coderCount; i += 1) {
    const flags = reader.byte("编码器标志");
    if (flags & 0x80) throw new SevenZipInspectionError("7z 使用了不支持的备选编码器标记。");
    if (flags & 0x40) throw new SevenZipInspectionError("7z 编码器标志包含非法保留位。");
    const idSize = flags & 0x0f;
    if (idSize < 1 || idSize > 8) throw new SevenZipInspectionError("7z 编码器 ID 长度无效。");
    const id = hex(reader.bytes(idSize, "编码器 ID"));
    let numIn = 1;
    let numOut = 1;
    if (flags & 0x10) {
      numIn = reader.uint64("编码器输入流数");
      numOut = reader.uint64("编码器输出流数");
    }
    if (!Number.isInteger(numIn) || !Number.isInteger(numOut) || numIn < 1 || numOut < 1 || numIn > MAX_CODER_STREAMS || numOut > MAX_CODER_STREAMS) {
      throw new SevenZipInspectionError("7z 编码器输入/输出流数量无效或超过安全上限。");
    }
    let props = new Uint8Array();
    if (flags & 0x20) {
      const size = reader.uint64("编码器属性大小");
      if (size > 1024) throw new SevenZipInspectionError("7z 编码器属性过大。");
      props = reader.bytes(size, "编码器属性").slice();
    }
    coders.push({ id, numIn, numOut, props });
    totalInStreams += numIn;
    totalOutStreams += numOut;
    if (totalInStreams > streamTotalLimit || totalOutStreams > streamTotalLimit) throw new SevenZipInspectionError("7z Folder 编码器拓扑超过安全上限。");
  }

  const bindPairCount = totalOutStreams - 1;
  const bindPairs: BindPair[] = [];
  const usedInputs = new Set<number>();
  const usedOutputs = new Set<number>();
  for (let i = 0; i < bindPairCount; i += 1) {
    const input = reader.uint64("BindPair 输入");
    const output = reader.uint64("BindPair 输出");
    if (input >= totalInStreams || output >= totalOutStreams) throw new SevenZipInspectionError("7z BindPair 索引超出编码器拓扑范围。");
    if (usedInputs.has(input) || usedOutputs.has(output)) throw new SevenZipInspectionError("7z BindPair 拓扑包含重复连接。");
    usedInputs.add(input);
    usedOutputs.add(output);
    bindPairs.push({ input, output });
  }

  const packedStreams = totalInStreams - bindPairCount;
  if (packedStreams < 1 || packedStreams > MAX_PACK_STREAMS) throw new SevenZipInspectionError("7z packed stream 数量无效或超过安全上限。");
  const packedStreamIndices: number[] = [];
  if (packedStreams > 1) {
    const seen = new Set<number>();
    for (let i = 0; i < packedStreams; i += 1) {
      const index = reader.uint64("Packed index");
      if (index >= totalInStreams || seen.has(index)) throw new SevenZipInspectionError("7z packed stream 索引无效或重复。");
      seen.add(index);
      packedStreamIndices.push(index);
    }
  }
  return { coders, bindPairs, totalInStreams, totalOutStreams, packedStreamIndices, packedStreams };
}

function readPackInfo(reader: Reader, out: Partial<StreamsInfo>): void {
  out.packPos = reader.uint64("PackPos");
  const count = reader.uint64("Pack stream 数量");
  if (!Number.isInteger(count) || count > MAX_PACK_STREAMS) throw new SevenZipInspectionError("7z pack stream 数量过大。");
  const sizes: number[] = [];
  let sawSize = false;
  let sawCrc = false;
  let sections = 0;
  for (;;) {
    if (++sections > MAX_HEADER_SECTIONS) throw new SevenZipInspectionError("PackInfo 区段数量超过安全上限。");
    const id = reader.byte("PackInfo ID");
    if (id === 0) break;
    if (id === 0x09) {
      if (sawSize) throw new SevenZipInspectionError("PackInfo 包含重复的大小区段。");
      sawSize = true;
      for (let i = 0; i < count; i += 1) sizes.push(reader.uint64("Pack size"));
    } else if (id === 0x0a) {
      if (sawCrc) throw new SevenZipInspectionError("PackInfo 包含重复的 CRC 区段。");
      sawCrc = true;
      readDigests(reader, count, "Pack CRC");
    } else throw new SevenZipInspectionError(`PackInfo 包含未知 ID 0x${id.toString(16)}。`);
  }
  if (!sawSize || sizes.length !== count) throw new SevenZipInspectionError("PackInfo 缺少 pack stream 大小。");
  out.packSizes = sizes;
}

function readUnpackInfo(reader: Reader, out: Partial<StreamsInfo>): void {
  if (reader.byte("UnPackInfo folder 标记") !== 0x0b) throw new SevenZipInspectionError("UnPackInfo 缺少 Folder 标记。");
  const count = reader.uint64("Folder 数量");
  if (!Number.isInteger(count) || count > MAX_FOLDERS) throw new SevenZipInspectionError("7z Folder 数量过大。");
  const external = reader.byte("Folder external");
  if (external !== 0) throw new SevenZipInspectionError("暂不支持外部 Folder 数据。");
  const foldersRaw: FolderCore[] = [];
  for (let i = 0; i < count; i += 1) foldersRaw.push(readFolder(reader));
  if (reader.byte("CodersUnPackSize 标记") !== 0x0c) throw new SevenZipInspectionError("UnPackInfo 缺少解压大小标记。");
  const folders: Folder[] = [];
  for (const raw of foldersRaw) {
    const outputs = raw.totalOutStreams;
    const unpackSizes: number[] = [];
    for (let i = 0; i < outputs; i += 1) unpackSizes.push(reader.uint64("Folder 输出大小"));
    folders.push({ ...raw, unpackSizes, crc: null, packStreamIndex: 0, packSize: 0, packOffset: 0, substreamStart: 0, substreamCount: 1 });
  }
  let sawCrc = false;
  let sections = 0;
  for (;;) {
    if (++sections > MAX_HEADER_SECTIONS) throw new SevenZipInspectionError("UnPackInfo 区段数量超过安全上限。");
    const id = reader.byte("UnPackInfo ID");
    if (id === 0) break;
    if (id !== 0x0a) throw new SevenZipInspectionError(`UnPackInfo 包含未知 ID 0x${id.toString(16)}。`);
    if (sawCrc) throw new SevenZipInspectionError("UnPackInfo 包含重复的 Folder CRC 区段。");
    sawCrc = true;
    const crcs = readDigests(reader, count, "Folder CRC");
    folders.forEach((folder, i) => { folder.crc = crcs[i]; });
  }
  out.folders = folders;
}

function readSubStreamsInfo(reader: Reader, out: Partial<StreamsInfo>): void {
  const folders = out.folders ?? [];
  const raw: RawSubstreamsInfo = { counts: null, explicitSizes: [], crcs: null, sawSize: false };
  let sections = 0;
  for (;;) {
    if (++sections > MAX_HEADER_SECTIONS) throw new SevenZipInspectionError("SubStreamsInfo 区段数量超过安全上限。");
    const id = reader.byte("SubStreamsInfo ID");
    if (id === 0) break;
    if (id === 0x0d) {
      if (raw.counts !== null) throw new SevenZipInspectionError("SubStreamsInfo 包含重复的子流数量区段。");
      const counts: number[] = [];
      let total = 0;
      for (let i = 0; i < folders.length; i += 1) {
        const count = readStreamCount(reader, "子流数量", MAX_SUBSTREAMS);
        total += count;
        if (total > MAX_SUBSTREAMS) throw new SevenZipInspectionError("7z 子流总数超过安全上限。");
        counts.push(count);
      }
      raw.counts = counts;
    } else if (id === 0x09) {
      if (raw.sawSize) throw new SevenZipInspectionError("SubStreamsInfo 包含重复的大小区段。");
      raw.sawSize = true;
      const counts = raw.counts ?? folders.map(() => 1);
      for (let folderIndex = 0; folderIndex < folders.length; folderIndex += 1) {
        for (let i = 0; i + 1 < counts[folderIndex]; i += 1) raw.explicitSizes.push(reader.uint64("子流大小"));
      }
    } else if (id === 0x0a) {
      if (raw.crcs !== null) throw new SevenZipInspectionError("SubStreamsInfo 包含重复的 CRC 区段。");
      const counts = raw.counts ?? folders.map(() => 1);
      let digestSlots = 0;
      for (let i = 0; i < folders.length; i += 1) {
        if (counts[i] !== 1 || folders[i].crc === null) digestSlots += counts[i];
      }
      raw.crcs = readDigests(reader, digestSlots, "子流 CRC");
    } else throw new SevenZipInspectionError(`SubStreamsInfo 包含未知 ID 0x${id.toString(16)}。`);
  }
  out.substreamsRaw = raw;
}

function finalOutputIndex(folder: Folder): number {
  const boundOutputs = new Set(folder.bindPairs.map((pair) => pair.output));
  const unbound: number[] = [];
  for (let index = 0; index < folder.totalOutStreams; index += 1) if (!boundOutputs.has(index)) unbound.push(index);
  if (unbound.length !== 1) throw new SevenZipInspectionError("7z Folder 输出拓扑无效。");
  return unbound[0];
}

function folderOutputSize(folder: Folder): number {
  return folder.unpackSizes[finalOutputIndex(folder)] ?? 0;
}

function finalizeSubstreams(out: Partial<StreamsInfo>): void {
  const folders = out.folders ?? [];
  const raw = out.substreamsRaw ?? { counts: null, explicitSizes: [], crcs: null, sawSize: false };
  const counts = raw.counts ?? folders.map(() => 1);
  if (counts.length !== folders.length) throw new SevenZipInspectionError("7z 子流数量与 Folder 数量不一致。");
  const sizes: number[] = [];
  const crcs: Array<number | null> = [];
  let explicitCursor = 0;
  let digestCursor = 0;
  let globalIndex = 0;
  for (let folderIndex = 0; folderIndex < folders.length; folderIndex += 1) {
    const folder = folders[folderIndex];
    const count = counts[folderIndex];
    folder.substreamStart = globalIndex;
    folder.substreamCount = count;
    const outputSize = folderOutputSize(folder);
    if (raw.sawSize) {
      let preceding = 0;
      for (let substream = 0; substream + 1 < count; substream += 1) {
        const size = raw.explicitSizes[explicitCursor++];
        if (size === undefined || size > outputSize - preceding) throw new SevenZipInspectionError("7z 子流大小无效或超过 Folder 输出大小。");
        sizes.push(size);
        preceding += size;
      }
      sizes.push(outputSize - preceding);
    } else {
      if (count !== 1) throw new SevenZipInspectionError("7z 多子流 Folder 缺少子流大小。");
      sizes.push(outputSize);
    }

    if (count === 1 && folder.crc !== null) {
      crcs.push(folder.crc);
    } else if (raw.crcs !== null) {
      for (let substream = 0; substream < count; substream += 1) {
        if (digestCursor >= raw.crcs.length) throw new SevenZipInspectionError("7z 子流 CRC 数量不足。");
        crcs.push(raw.crcs[digestCursor++]);
      }
    } else {
      for (let substream = 0; substream < count; substream += 1) crcs.push(null);
    }
    globalIndex += count;
  }
  if (raw.sawSize && explicitCursor !== raw.explicitSizes.length) throw new SevenZipInspectionError("7z 子流大小数量与子流拓扑不一致。");
  if (raw.crcs !== null && digestCursor !== raw.crcs.length) throw new SevenZipInspectionError("7z 子流 CRC 数量与子流拓扑不一致。");
  out.substreamSizes = sizes;
  out.substreamCrcs = crcs;
}

function readStreamsInfo(reader: Reader): StreamsInfo {
  const out: Partial<StreamsInfo> = { packPos: 0, packSizes: [], folders: [], substreamSizes: [], substreamCrcs: [] };
  let sawPackInfo = false;
  let sawUnpackInfo = false;
  let sawSubStreamsInfo = false;
  let sections = 0;
  for (;;) {
    if (++sections > MAX_HEADER_SECTIONS) throw new SevenZipInspectionError("StreamsInfo 区段数量超过安全上限。");
    const id = reader.byte("StreamsInfo ID");
    if (id === 0) break;
    if (id === 0x06) {
      if (sawPackInfo) throw new SevenZipInspectionError("StreamsInfo 包含重复的 PackInfo 区段。");
      sawPackInfo = true;
      readPackInfo(reader, out);
    } else if (id === 0x07) {
      if (sawUnpackInfo) throw new SevenZipInspectionError("StreamsInfo 包含重复的 UnPackInfo 区段。");
      sawUnpackInfo = true;
      readUnpackInfo(reader, out);
    } else if (id === 0x08) {
      if (sawSubStreamsInfo) throw new SevenZipInspectionError("StreamsInfo 包含重复的 SubStreamsInfo 区段。");
      sawSubStreamsInfo = true;
      readSubStreamsInfo(reader, out);
    } else throw new SevenZipInspectionError(`StreamsInfo 包含未知 ID 0x${id.toString(16)}。`);
  }
  const packSizes = out.packSizes ?? [];
  const folders = out.folders ?? [];
  const packedTotal = folders.reduce((sum, folder) => sum + folder.packedStreams, 0);
  if (packedTotal !== packSizes.length) throw new SevenZipInspectionError("7z pack stream 数量与 Folder 拓扑不一致。");
  let packIndex = 0;
  let relativeOffset = out.packPos ?? 0;
  for (const folder of folders) {
    folder.packStreamIndex = packIndex;
    let packSize = 0;
    for (let i = 0; i < folder.packedStreams; i += 1) {
      const size = packSizes[packIndex + i];
      if (!Number.isSafeInteger(packSize + size)) throw new SevenZipInspectionError("7z packed stream 总大小超过安全整数范围。");
      packSize += size;
    }
    folder.packSize = packSize;
    folder.packOffset = relativeOffset;
    if (!Number.isSafeInteger(relativeOffset + packSize)) throw new SevenZipInspectionError("7z packed stream 位置超过安全整数范围。");
    relativeOffset += packSize;
    packIndex += folder.packedStreams;
  }
  finalizeSubstreams(out);
  return out as StreamsInfo;
}

function skipArchiveProperties(reader: Reader): void {
  let properties = 0;
  for (;;) {
    if (++properties > MAX_SKIP_PROPERTIES) throw new SevenZipInspectionError("ArchiveProperties 属性数量超过安全上限。");
    const id = reader.byte("ArchiveProperties ID");
    if (id === 0) return;
    const size = reader.uint64("ArchiveProperties 大小");
    reader.bytes(size, "ArchiveProperties 数据");
  }
}

function readFilesInfo(reader: Reader): FilesInfo {
  const count = reader.uint64("文件数量");
  if (!Number.isInteger(count) || count > MAX_FILES) throw new SevenZipInspectionError("7z 文件数量过大。");
  const names = Array(count).fill("") as string[];
  const emptyStream = Array(count).fill(false) as boolean[];
  const emptyFile = Array(count).fill(false) as boolean[];
  const seenKnownProperties = new Set<number>();
  let properties = 0;
  for (;;) {
    if (++properties > MAX_HEADER_SECTIONS) throw new SevenZipInspectionError("FilesInfo 属性数量超过安全上限。");
    const id = reader.byte("FilesInfo 属性 ID");
    if (id === 0) break;
    if ((id === 0x11 || id === 0x0e || id === 0x0f) && seenKnownProperties.has(id)) {
      throw new SevenZipInspectionError("FilesInfo 包含重复的关键属性区段。");
    }
    seenKnownProperties.add(id);
    const size = reader.uint64("FilesInfo 属性大小");
    if (size > reader.data.length - reader.pos) throw new SevenZipInspectionError("FilesInfo 属性超出头部范围。");
    const end = reader.pos + size;
    if (id === 0x11) {
      const external = reader.byte("文件名 external");
      if (external !== 0) reader.pos = end;
      else {
        for (let i = 0; i < count; i += 1) {
          const start = reader.pos;
          while (reader.pos + 1 < end && !(reader.data[reader.pos] === 0 && reader.data[reader.pos + 1] === 0)) reader.pos += 2;
          names[i] = decoder.decode(reader.data.subarray(start, reader.pos));
          reader.pos += 2;
        }
      }
    } else if (id === 0x0e) {
      const values = bits(reader, count, "EmptyStream"); values.forEach((v,i)=>emptyStream[i]=v);
    } else if (id === 0x0f) {
      const emptyCount = emptyStream.filter(Boolean).length;
      const values = bits(reader, emptyCount, "EmptyFile"); let at=0;
      for (let i=0;i<count;i+=1) if (emptyStream[i]) emptyFile[i]=values[at++] ?? false;
    }
    reader.pos = end;
  }
  return { count, names, emptyStream, emptyFile };
}

interface ParsedHeader { kind: "raw" | "encoded"; streams: StreamsInfo; files: FilesInfo | null; endPos: number }

function parseHeader(data: Uint8Array): ParsedHeader {
  const reader = new Reader(data);
  const id = reader.byte("7z 头类型");
  if (id === 0x17) {
    const streams = readStreamsInfo(reader);
    return { kind: "encoded", streams, files: null, endPos: reader.pos };
  }
  if (id !== 0x01) throw new SevenZipInspectionError("7z NextHeader 既不是普通 Header 也不是 EncodedHeader。");
  let streams: StreamsInfo | null = null;
  let files: FilesInfo | null = null;
  let sawArchiveProperties = false;
  let sawAdditionalStreamsInfo = false;
  let sections = 0;
  for (;;) {
    if (++sections > MAX_HEADER_SECTIONS) throw new SevenZipInspectionError("7z Header 区段数量超过安全上限。");
    const section = reader.byte("7z Header ID");
    if (section === 0) break;
    if (section === 0x02) {
      if (sawArchiveProperties) throw new SevenZipInspectionError("7z Header 包含重复的 ArchiveProperties 区段。");
      sawArchiveProperties = true;
      skipArchiveProperties(reader);
    } else if (section === 0x04) {
      if (streams) throw new SevenZipInspectionError("7z Header 包含重复的 MainStreamsInfo 区段。");
      streams = readStreamsInfo(reader);
    } else if (section === 0x05) {
      if (files) throw new SevenZipInspectionError("7z Header 包含重复的 FilesInfo 区段。");
      files = readFilesInfo(reader);
    } else if (section === 0x03) {
      if (sawAdditionalStreamsInfo) throw new SevenZipInspectionError("7z Header 包含重复的 AdditionalStreamsInfo 区段。");
      sawAdditionalStreamsInfo = true;
      readStreamsInfo(reader);
    } else throw new SevenZipInspectionError(`7z Header 包含暂不支持的区段 0x${section.toString(16)}。`);
  }
  if (!streams) throw new SevenZipInspectionError("7z 普通 Header 缺少 MainStreamsInfo。");
  return { kind: "raw", streams, files, endPos: reader.pos };
}

export function validateDecryptedSevenZipHeader(data: Uint8Array): boolean {
  if (data.length === 0 || data[0] !== 0x01) return false;
  try {
    const parsed = parseHeader(data);
    if (parsed.kind !== "raw" || parsed.endPos > data.length) return false;
    for (let index = parsed.endPos; index < data.length; index += 1) if (data[index] !== 0) return false;
    return true;
  } catch {
    return false;
  }
}

function codecName(id: string): SevenZipCrackTarget["innerCodec"] {
  if (id === COPY_ID) return "copy";
  if (id === LZMA_ID) return "lzma";
  if (id === LZMA2_ID) return "lzma2";
  if (id === DEFLATE_ID) return "deflate";
  return "unknown";
}

const FILTER_NAMES: Record<string, string> = {
  "03": "Delta",
  "04": "BCJ/x86",
  "05": "BCJ-PPC",
  "06": "BCJ-IA64",
  "07": "BCJ-ARM",
  "08": "BCJ-ARMThumb",
  "09": "BCJ-SPARC",
  "03030103": "BCJ/x86",
  "0303011b": "BCJ2",
  "03030205": "BCJ-PPC",
  "03030401": "BCJ-IA64",
  "03030501": "BCJ-ARM",
  "03030701": "BCJ-ARMThumb",
  "03030805": "BCJ-SPARC",
};

function unsupportedCoderLabel(id: string): string {
  const filter = FILTER_NAMES[id];
  if (filter) return `${filter} 过滤器`;
  return `不受支持的编码器 0x${id}`;
}

interface FolderClassification {
  aesIndex: number;
  innerCoderIndex: number;
  innerCodec: SevenZipCrackTarget["innerCodec"];
  unsupportedReason?: string;
}

function classifyFolder(folder: Folder): FolderClassification | null {
  const aesIndexes = folder.coders.map((coder, index) => coder.id === AES_ID ? index : -1).filter((index) => index >= 0);
  if (aesIndexes.length === 0) return null;
  const aesIndex = aesIndexes[0];
  const unsupported = (reason: string): FolderClassification => ({ aesIndex, innerCoderIndex: -1, innerCodec: "unknown", unsupportedReason: reason });
  if (aesIndexes.length !== 1) return unsupported("该 7z Folder 包含多个 AES 编码器，编码器链不受支持。");
  const simpleStreams = folder.packedStreams === 1 && folder.coders.every((coder) => coder.numIn === 1 && coder.numOut === 1);
  if (!simpleStreams) return unsupported("该 7z 使用复杂的多输入/多输出编码器拓扑，浏览器验证器和 hashcat 11600 导出均不支持。");
  if (folder.coders.length === 1) return { aesIndex, innerCoderIndex: aesIndex, innerCodec: "copy" };
  if (folder.coders.length === 2 && aesIndex === 0) {
    const inner = codecName(folder.coders[1].id);
    if (inner !== "unknown") return { aesIndex, innerCoderIndex: 1, innerCodec: inner };
    return unsupported(`该 7z 在 AES 后使用${unsupportedCoderLabel(folder.coders[1].id)}，无法安全验证或导出为 hashcat 11600。`);
  }
  const unsupportedAfterAes = folder.coders.slice(aesIndex + 1).find((coder) => codecName(coder.id) === "unknown");
  const detail = unsupportedAfterAes ? unsupportedCoderLabel(unsupportedAfterAes.id) : "多段编码器链或非标准 AES 顺序";
  return unsupported(`该 7z 使用${detail}，浏览器验证器和 hashcat 11600 导出均不支持。`);
}

function aesProps(props: Uint8Array): { numCyclesPower: number; salt: Uint8Array; iv: Uint8Array; originalIvLength: number } {
  if (props.length === 0) return { numCyclesPower: 0, salt: new Uint8Array(), iv: new Uint8Array(16), originalIvLength: 0 };
  const b0 = props[0], numCyclesPower = b0 & 0x3f;
  if ((b0 & 0xc0) === 0) {
    if (props.length !== 1) throw new SevenZipInspectionError("7z AES 属性长度无效。");
    return { numCyclesPower, salt: new Uint8Array(), iv: new Uint8Array(16), originalIvLength: 0 };
  }
  if (props.length < 2) throw new SevenZipInspectionError("7z AES 属性不完整。");
  const b1 = props[1];
  const saltSize = ((b0 >> 7) & 1) + (b1 >> 4);
  const ivSize = ((b0 >> 6) & 1) + (b1 & 0x0f);
  if (props.length !== 2 + saltSize + ivSize) throw new SevenZipInspectionError("7z AES salt/IV 长度与属性不符。");
  const salt = props.slice(2, 2 + saltSize);
  const iv = new Uint8Array(16);
  iv.set(props.slice(2 + saltSize, 2 + saltSize + ivSize));
  return { numCyclesPower, salt, iv, originalIvLength: ivSize };
}

export function makeHash(target: SevenZipCrackTarget): ArchiveHashExtraction<SevenZipCrackTarget> {
  const dataType = target.innerCodec === "copy" ? 0 : target.innerCodec === "lzma" ? 1 : target.innerCodec === "lzma2" ? 2 : target.innerCodec === "deflate" ? 7 : -1;
  const problems: string[] = [];
  if (dataType < 0) problems.push("内层编码器不受 hashcat 11600 支持");
  if (!Number.isInteger(target.numCyclesPower) || target.numCyclesPower < 0 || target.numCyclesPower > 31) problems.push("KDF 迭代指数不在 hashcat 11600 支持的 0 到 31 范围内");
  if (target.salt.length !== 0) problems.push("hashcat 11600 不支持非空 salt");
  if (target.encryptedData.length === 0) problems.push("加密数据为空");
  if (target.encryptedData.length % 16 !== 0) problems.push("加密数据长度不是 AES 块大小的整数倍");
  if (target.encryptedData.length > SEVENZIP_HASHCAT_MAX_ENCRYPTED_BYTES) problems.push("加密数据超过 hashcat 11600 官方 8 MiB 上限");
  if (target.unpackedSize === 0) problems.push("解密流大小为空");
  if (target.unpackedSize > target.encryptedData.length) problems.push("解密流大小超过加密数据长度");
  if (target.uncompressedSize === 0) problems.push("CRC 目标明文大小为空");
  if (target.crc32 === null) problems.push("缺少可用于验证的 CRC32");
  if (dataType > 0 && String(target.uncompressedSize).length > 7) problems.push("CRC 数据长度超出 hashcat 11600 解析上限");
  if (target.innerCodec === "lzma" && (target.innerCodecProps?.length ?? 0) !== 5) problems.push("LZMA 属性长度无效");
  if (target.innerCodec === "lzma2" && (target.innerCodecProps?.length ?? 0) !== 1) problems.push("LZMA2 属性长度无效");
  if (target.substreamOffset !== 0) problems.push("目标 CRC 属于 Folder 的后续子流，而 hashcat 11600 只能校验首个子流/Folder CRC");
  const exportable = problems.length === 0;
  let hashString: string | null = null;
  if (exportable) {
    const base = `$7z$${dataType}$${target.numCyclesPower}$${target.salt.length}$${hex(target.salt)}$${target.originalIvLength ?? 16}$${hex(target.iv)}$${target.crc32}$${target.encryptedData.length}$${target.unpackedSize}$${hex(target.encryptedData)}`;
    hashString = dataType === 0 ? base : `${base}$${target.uncompressedSize}$${hex(target.innerCodecProps ?? new Uint8Array())}`;
  }
  return {
    format: "7z", hashcatMode: 11600, hashString,
    hashcatExportable: exportable,
    hashcatExportNotice: exportable ? undefined : `该 7z 不满足 hashcat 11600 导出约束（${problems.join("；")}），未生成 $7z$ 哈希字符串。`,
    targetEntryName: target.entryName,
    targetEntrySize: target.uncompressedSize,
    target,
  };
}

function validateStreamGeometry(streams: StreamsInfo, blobSize: number, packedDataEnd: number): void {
  for (const folder of streams.folders) {
    if (folder.packedStreams < 1) throw new SevenZipInspectionError("7z Folder 缺少有效的 packed stream。");
    const start = SIG_HEADER_SIZE + folder.packOffset;
    const end = start + folder.packSize;
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < SIG_HEADER_SIZE || end < start || end > blobSize || end > packedDataEnd) {
      throw new SevenZipInspectionError("7z packed stream 位置或大小超出归档数据边界。");
    }
  }
}

function outputSizeAtCoder(folder: Folder, coderIndex: number): number {
  let outputOffset = 0;
  for (let index = 0; index < coderIndex; index += 1) outputOffset += folder.coders[index].numOut;
  return folder.unpackSizes[outputOffset] ?? 0;
}

function fileNameForSubstream(files: FilesInfo | null, substreamIndex: number): string | null {
  if (!files) return null;
  let cursor = 0;
  for (let index = 0; index < files.count; index += 1) {
    if (files.emptyStream[index]) continue;
    if (cursor === substreamIndex) return files.names[index] || null;
    cursor += 1;
  }
  return null;
}

interface Candidate {
  folder: Folder;
  classification: FolderClassification;
  aes: ReturnType<typeof aesProps>;
  aesUnpackedSize: number;
  folderUncompressedSize: number;
  globalSubstreamIndex: number;
  substreamOffset: number;
  substreamSize: number;
  substreamCrc: number | null;
}

function candidatePrefixSize(candidate: Candidate): number {
  return candidate.substreamOffset + candidate.substreamSize;
}

function candidateViable(candidate: Candidate): boolean {
  return !candidate.classification.unsupportedReason &&
    candidate.folder.packSize > 0 &&
    candidate.folder.packSize % 16 === 0 &&
    candidate.aesUnpackedSize > 0 &&
    candidate.aesUnpackedSize <= candidate.folder.packSize &&
    candidate.substreamSize > 0 &&
    Number.isSafeInteger(candidatePrefixSize(candidate)) &&
    candidatePrefixSize(candidate) <= candidate.folderUncompressedSize &&
    candidate.substreamCrc !== null;
}

function candidateHashcatPotential(candidate: Candidate): boolean {
  if (!candidateViable(candidate) || candidate.substreamOffset !== 0) return false;
  const codec = candidate.classification.innerCodec;
  if (codec !== "copy" && codec !== "lzma" && codec !== "lzma2" && codec !== "deflate") return false;
  if (!Number.isInteger(candidate.aes.numCyclesPower) || candidate.aes.numCyclesPower < 0 || candidate.aes.numCyclesPower > 31) return false;
  if (candidate.aes.salt.length !== 0 || candidate.folder.packSize > SEVENZIP_HASHCAT_MAX_ENCRYPTED_BYTES) return false;
  if (codec !== "copy" && String(candidate.substreamSize).length > 7) return false;
  const props = candidate.classification.innerCoderIndex >= 0 && candidate.classification.innerCoderIndex !== candidate.classification.aesIndex
    ? candidate.folder.coders[candidate.classification.innerCoderIndex].props
    : new Uint8Array();
  if (codec === "lzma" && props.length !== 5) return false;
  if (codec === "lzma2" && props.length !== 1) return false;
  return true;
}

function chooseCandidate(candidates: Candidate[]): Candidate | undefined {
  let best: Candidate | undefined;
  for (const candidate of candidates) {
    if (!candidateViable(candidate)) continue;
    if (!best) {
      best = candidate;
      continue;
    }
    const prefixDelta = candidatePrefixSize(candidate) - candidatePrefixSize(best);
    if (prefixDelta < 0 || (prefixDelta === 0 && candidateHashcatPotential(candidate) && !candidateHashcatPotential(best))) best = candidate;
  }
  return best ?? candidates[0];
}

function decodeBoundedDeflateHeader(input: Uint8Array, expectedSize: number): Uint8Array {
  const chunks: Uint8Array[] = [];
  let total = 0;
  let overflow = false;
  let done = false;
  const inflater = new Inflate((chunk, final) => {
    if (overflow) return;
    if (total + chunk.length > expectedSize) {
      overflow = true;
      return;
    }
    chunks.push(chunk.slice());
    total += chunk.length;
    if (final) done = true;
  });
  inflater.push(input, true);
  if (overflow || !done || total !== expectedSize) {
    throw new SevenZipInspectionError("7z Deflate 压缩头部解压失败。");
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.length;
  }
  return out;
}

async function tryDecodeUnencryptedEncodedHeader(
  blob: Blob,
  streams: StreamsInfo,
): Promise<Uint8Array | null> {
  if (streams.folders.length !== 1) return null;
  const folder = streams.folders[0];
  if (folder.coders.some((coder) => coder.id === AES_ID)) return null;
  if (folder.coders.length !== 1) return null;
  const coder = folder.coders[0];
  if (coder.numIn !== 1 || coder.numOut !== 1) return null;
  const unpackedSize = folder.unpackSizes[0] ?? 0;
  if (
    folder.packSize === 0 ||
    unpackedSize < 2 ||
    folder.packSize > MAX_NEXT_HEADER ||
    unpackedSize > MAX_NEXT_HEADER
  ) {
    return null;
  }
  const packed = await read(blob, SIG_HEADER_SIZE + folder.packOffset, folder.packSize, "7z 压缩头部");
  let headerBytes: Uint8Array;
  try {
    if (coder.id === COPY_ID) {
      if (packed.length < unpackedSize) throw new Error("Copy header too short");
      headerBytes = packed.subarray(0, unpackedSize);
    } else if (coder.id === LZMA_ID) {
      headerBytes = decodeLzma1(packed, coder.props, unpackedSize, MAX_NEXT_HEADER);
    } else if (coder.id === LZMA2_ID) {
      headerBytes = decodeLzma2(packed, coder.props, unpackedSize, MAX_NEXT_HEADER);
    } else if (coder.id === DEFLATE_ID) {
      headerBytes = decodeBoundedDeflateHeader(packed, unpackedSize);
    } else {
      return null;
    }
  } catch {
    throw new SevenZipInspectionError("7z 压缩头部解压失败，文件可能已损坏。");
  }
  const expectedCrc = folder.crc ?? streams.substreamCrcs[folder.substreamStart] ?? null;
  if (expectedCrc !== null && crc32(headerBytes) !== expectedCrc) {
    throw new SevenZipInspectionError("7z 压缩头部 CRC32 校验失败。");
  }
  return headerBytes;
}

export async function inspectSevenZip(blob: Blob): Promise<ArchiveInspection> {
  const head = await read(blob, 0, Math.min(SIG_HEADER_SIZE, blob.size), "7z 签名头");
  if (head.length < SIG_HEADER_SIZE || !SIG.every((b,i)=>head[i]===b)) throw new SevenZipInspectionError("文件不是有效的 7z 格式。");
  const view = new DataView(head.buffer, head.byteOffset, head.byteLength);
  const startCrc = view.getUint32(8, true);
  if (crc32(head.subarray(12, 32)) !== startCrc) throw new SevenZipInspectionError("7z StartHeader CRC32 校验失败。");
  const nextOffset = Number(view.getBigUint64(12, true));
  const nextSize = Number(view.getBigUint64(20, true));
  const nextCrc = view.getUint32(28, true);
  if (!Number.isSafeInteger(nextOffset) || !Number.isSafeInteger(nextSize) || nextSize < 2 || nextSize > MAX_NEXT_HEADER || SIG_HEADER_SIZE + nextOffset + nextSize > blob.size) {
    throw new SevenZipInspectionError("7z NextHeader 偏移或大小无效。");
  }
  const nextHeader = await read(blob, SIG_HEADER_SIZE + nextOffset, nextSize, "7z NextHeader");
  if (crc32(nextHeader) !== nextCrc) throw new SevenZipInspectionError("7z NextHeader CRC32 校验失败。");
  let parsed = parseHeader(nextHeader);
  validateStreamGeometry(parsed.streams, blob.size, SIG_HEADER_SIZE + nextOffset);
  if (parsed.kind === "encoded") {
    const unpackedHeader = await tryDecodeUnencryptedEncodedHeader(blob, parsed.streams);
    if (unpackedHeader !== null) {
      const decoded = parseHeader(unpackedHeader);
      if (decoded.kind !== "raw") {
        throw new SevenZipInspectionError("7z 压缩头部解压后不是有效的 Header 记录。");
      }
      validateStreamGeometry(decoded.streams, blob.size, SIG_HEADER_SIZE + nextOffset);
      parsed = decoded;
    }
  }

  let entries = parsed.files ? parsed.files.count - parsed.files.emptyStream.filter(Boolean).length : 0;
  const directories = parsed.files ? parsed.files.emptyStream.filter((v,i)=>v && parsed.files!.emptyFile[i]).length : 0;
  entries = Math.max(0, entries);
  let encryptedEntries = 0;
  const candidates: Candidate[] = [];
  for (const folder of parsed.streams.folders) {
    const classification = classifyFolder(folder);
    if (!classification) continue;
    encryptedEntries += 1;
    const aes = aesProps(folder.coders[classification.aesIndex].props);
    const aesUnpackedSize = outputSizeAtCoder(folder, classification.aesIndex);
    const folderUncompressedSize = folderOutputSize(folder);
    let substreamOffset = 0;
    for (let localSubstream = 0; localSubstream < folder.substreamCount; localSubstream += 1) {
      const globalSubstreamIndex = folder.substreamStart + localSubstream;
      const substreamSize = parsed.streams.substreamSizes[globalSubstreamIndex] ?? 0;
      candidates.push({
        folder,
        classification,
        aes,
        aesUnpackedSize,
        folderUncompressedSize,
        globalSubstreamIndex,
        substreamOffset,
        substreamSize,
        substreamCrc: parsed.streams.substreamCrcs[globalSubstreamIndex] ?? null,
      });
      substreamOffset += substreamSize;
    }
  }
  const chosen = chooseCandidate(candidates);
  let target: SevenZipCrackTarget | null = null;
  let hash: ArchiveHashExtraction<SevenZipCrackTarget> | null = null;
  let reason: string | undefined;
  if (parsed.kind === "encoded" && !chosen) reason = "7z 使用了头部加密，但未能识别 AES-256-SHA256 加密头部编码器。";
  if (!chosen) reason ??= parsed.kind === "encoded" ? "7z 加密头部结构不受支持。" : "该 7z 未检测到 AES-256 加密数据流。";
  if (chosen) {
    if (chosen.classification.unsupportedReason) reason = chosen.classification.unsupportedReason;
    else if (chosen.folder.packSize === 0 || chosen.aesUnpackedSize === 0 || chosen.substreamSize === 0) reason = "目标 7z 加密流或 CRC 明文为空，无法可靠验证候选密码。";
    else if (chosen.folder.packSize % 16 !== 0 || chosen.aesUnpackedSize > chosen.folder.packSize) reason = "目标 7z AES 加密流长度无效。";
    else if (chosen.substreamCrc === null) reason = "目标 7z 缺少可用于验证的 CRC32，无法可靠验证候选密码。";
    else if (chosen.folder.packSize > SEVENZIP_BROWSER_MAX_ENCRYPTED_BYTES) reason = "目标 7z 加密流超过 16 MiB 浏览器安全上限，暂不支持浏览器内碰撞。";
    else if (candidatePrefixSize(chosen) > SEVENZIP_BROWSER_MAX_UNCOMPRESSED_BYTES) reason = "目标 7z 子流前缀解压大小超过 16 MiB 浏览器安全上限，暂不支持浏览器内碰撞。";
    else if (chosen.aes.numCyclesPower > 22 && chosen.aes.numCyclesPower !== 63) reason = `7z KDF 迭代指数 ${chosen.aes.numCyclesPower} 超过浏览器安全上限 22；仍可按 hashcat 11600 支持情况导出哈希并改用桌面 Hashcat。`;

    if (chosen.folder.packSize <= SEVENZIP_BROWSER_MAX_ENCRYPTED_BYTES) {
      const absolute = SIG_HEADER_SIZE + chosen.folder.packOffset;
      const encryptedData = await read(blob, absolute, chosen.folder.packSize, "7z 加密数据流");
      const globalSubstreamIndex = chosen.globalSubstreamIndex;
      const innerCodec = chosen.classification.innerCodec;
      const singleCopyStream = innerCodec === "copy" && chosen.folder.substreamCount === 1;
      target = {
        kind: "sevenZip",
        entryName: parsed.kind === "encoded" ? "加密头部" : (fileNameForSubstream(parsed.files, globalSubstreamIndex) || "加密数据"),
        headerEncrypted: parsed.kind === "encoded",
        numCyclesPower: chosen.aes.numCyclesPower,
        salt: chosen.aes.salt,
        iv: chosen.aes.iv,
        originalIvLength: chosen.aes.originalIvLength,
        encryptedData,
        unpackedSize: chosen.aesUnpackedSize,
        uncompressedSize: chosen.substreamSize,
        substreamOffset: chosen.substreamOffset,
        folderUnpackedPrefixSize: candidatePrefixSize(chosen),
        folderUncompressedSize: chosen.folderUncompressedSize,
        crc32: chosen.substreamCrc,
        innerCodec,
        innerCodecProps: chosen.classification.innerCoderIndex >= 0 && chosen.classification.innerCoderIndex !== chosen.classification.aesIndex ? chosen.folder.coders[chosen.classification.innerCoderIndex].props : undefined,
        decryptedCrc32: singleCopyStream ? chosen.substreamCrc : null,
      };
      hash = makeHash(target);
    }
  }
  const encrypted = encryptedEntries > 0 || parsed.kind === "encoded";
  return {
    archiveFormat: "7z", entries, directories, encryptedEntries: encrypted ? Math.max(1, encryptedEntries) : 0,
    encryption: encrypted ? ["7z AES-256-SHA256"] : [], primaryEncryption: encrypted ? "sevenZipAes" : "none",
    primaryEncryptionLabel: encrypted ? (parsed.kind === "encoded" ? "7z AES-256（加密头部）" : "7z AES-256") : "无加密",
    hash, crackable: target !== null && !reason,
    unrecoverableReason: reason,
  };
}

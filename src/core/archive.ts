import type { ArchiveInspection } from "./types.ts";
import { inspectRar5, Rar5InspectionError } from "./rar5.ts";
import { inspectSevenZip, SevenZipInspectionError } from "./sevenZip.ts";
import { inspectZip, ZipInspectionError } from "./zip.ts";

export class ArchiveInspectionError extends Error {
  constructor(message: string) { super(message); this.name = "ArchiveInspectionError"; }
}

const RAR5 = [0x52,0x61,0x72,0x21,0x1a,0x07,0x01,0x00];
const RAR4 = [0x52,0x61,0x72,0x21,0x1a,0x07,0x00];
const SEVENZ = [0x37,0x7a,0xbc,0xaf,0x27,0x1c];

function ext(name: string): string { return name.toLowerCase().match(/\.[^.]+$/)?.[0] ?? ""; }
function isZipMagic(head: Uint8Array): boolean {
  return head.length >= 4 && head[0] === 0x50 && head[1] === 0x4b && [3,5,7].includes(head[2]) && [4,6,8].includes(head[3]);
}

export async function inspectArchive(blob: Blob, fileName: string): Promise<ArchiveInspection> {
  let head = new Uint8Array();
  if (blob.size > 0) head = new Uint8Array(await blob.slice(0, Math.min(8, blob.size)).arrayBuffer());
  const extension = ext(fileName);
  try {
    if (isZipMagic(head) || extension === ".zip") {
      const result = await inspectZip(blob);
      return { ...result, archiveFormat: "zip" };
    }
    if (SEVENZ.every((b,i)=>head[i]===b) || extension === ".7z") return inspectSevenZip(blob);
    if (RAR5.every((b,i)=>head[i]===b) || extension === ".rar") return inspectRar5(blob);
    if (RAR4.every((b,i)=>head[i]===b)) throw new ArchiveInspectionError("暂不支持旧版 RAR3/RAR4 格式，当前仅支持 RAR5。");
    throw new ArchiveInspectionError("暂不支持该压缩包格式；当前支持 ZIP、RAR5 与 7z。");
  } catch (error) {
    if (error instanceof ZipInspectionError || error instanceof Rar5InspectionError || error instanceof SevenZipInspectionError || error instanceof ArchiveInspectionError) {
      throw error instanceof ArchiveInspectionError ? error : new ArchiveInspectionError(error.message);
    }
    throw new ArchiveInspectionError(error instanceof Error ? error.message : "无法检查该压缩包。");
  }
}

export { ZipInspectionError, Rar5InspectionError, SevenZipInspectionError };

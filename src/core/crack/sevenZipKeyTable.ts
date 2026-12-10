import type { SevenZipCrackTarget } from "../types.ts";
import { sevenZipKey, verifySevenZipWithKey } from "./sevenZip.ts";

export const N7KT_MAGIC = [0x4e, 0x37, 0x4b, 0x54] as const; // "N7KT"
export const N7KT_VERSION = 1;
export const N7KT_DEFAULT_CYCLES_POWER = 19;
export const N7KT_MAX_ENTRIES = 2_000_000;
export const N7KT_MAX_PASSWORD_BYTES = 1024;
export const N7KT_FILE_EXTENSION = ".n7kt";

export interface SevenZipKeyTableEntry {
  password: string;
  key: Uint8Array;
}

export interface SevenZipKeyTableMeta {
  id: string;
  name: string;
  numCyclesPower: number;
  saltHex: string;
  count: number;
  byteLength: number;
  createdAt: number;
  updatedAt: number;
}

export interface SevenZipKeyTable extends SevenZipKeyTableMeta {
  salt: Uint8Array;
  entries: SevenZipKeyTableEntry[];
}

export interface SevenZipTableBuildProgress {
  done: number;
  total: number;
  speed: number;
  elapsedMs: number;
  etaSeconds: number | null;
  currentPassword?: string;
}

export interface SevenZipTableCrackProgress {
  tried: number;
  total: number;
  speed: number;
  elapsedMs: number;
  etaSeconds: number | null;
  currentPassword?: string;
}

export interface SevenZipTableCrackResult {
  status: "found" | "exhausted" | "cancelled" | "error";
  password?: string;
  tried: number;
  total: number;
  elapsedMs: number;
  avgSpeed: number;
  errorMessage?: string;
}

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder("utf-8", { fatal: true });

function bytesToHex(bytes: Uint8Array): string {
  let out = "";
  for (let i = 0; i < bytes.length; i += 1) {
    out += bytes[i].toString(16).padStart(2, "0");
  }
  return out;
}

function nowMs(): number {
  return typeof performance !== "undefined" ? performance.now() : Date.now();
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function isSevenZipTargetTableCompatible(target: SevenZipCrackTarget): {
  compatible: boolean;
  numCyclesPower: number;
  reason?: string;
} {
  if (target.salt.length > 0) {
    return {
      compatible: false,
      numCyclesPower: target.numCyclesPower,
      reason: `该 7z 压缩包启用了 ${target.salt.length} 字节随机盐（Salt），无法复用通用无盐预计算密钥表。`,
    };
  }
  if (target.numCyclesPower > 22 && target.numCyclesPower !== 63) {
    return {
      compatible: false,
      numCyclesPower: target.numCyclesPower,
      reason: `该 7z 压缩包的迭代指数 2^${target.numCyclesPower} 超出本地安全上限。`,
    };
  }
  return {
    compatible: true,
    numCyclesPower: target.numCyclesPower,
  };
}

export function estimateEncodedSevenZipKeyTableBytes(
  entries: ReadonlyArray<SevenZipKeyTableEntry>,
  saltLength = 0,
): number {
  let size = 16 + saltLength;
  for (const entry of entries) {
    size += 2 + textEncoder.encode(entry.password).length + 32;
  }
  return size;
}

/**
 * Encodes a 7z precomputed key table into compact binary `.n7kt` format.
 *
 * Layout:
 * - [0..4]   magic "N7KT"
 * - [4..6]   version uint16 LE (1)
 * - [6]      numCyclesPower uint8
 * - [7]      saltLength uint8
 * - [8..12]  entryCount uint32 LE
 * - [12..16] reserved uint32 LE (0)
 * - [16..16+saltLength] salt bytes
 * - Repeated entryCount times:
 *   - uint16 LE pwdByteLen
 *   - pwdByteLen bytes UTF-8 password
 *   - 32 bytes AES-256 key
 */
export function encodeSevenZipKeyTable(params: {
  numCyclesPower: number;
  salt?: Uint8Array;
  entries: ReadonlyArray<SevenZipKeyTableEntry>;
}): Uint8Array {
  const salt = params.salt ?? new Uint8Array();
  if (salt.length > 255) throw new Error("Salt 长度不能超过 255 字节。");
  if (params.entries.length > N7KT_MAX_ENTRIES) {
    throw new Error(`预计算表条目数超过上限（${N7KT_MAX_ENTRIES}）。`);
  }

  const encodedPasswords: Uint8Array[] = new Array(params.entries.length);
  let totalBytes = 16 + salt.length;
  for (let i = 0; i < params.entries.length; i += 1) {
    const entry = params.entries[i];
    if (entry.key.length !== 32) {
      throw new Error(`第 ${i + 1} 条密钥长度无效（应为 32 字节）。`);
    }
    const pwdBytes = textEncoder.encode(entry.password);
    if (pwdBytes.length > N7KT_MAX_PASSWORD_BYTES) {
      throw new Error(`第 ${i + 1} 条密码超过最大长度限制。`);
    }
    encodedPasswords[i] = pwdBytes;
    totalBytes += 2 + pwdBytes.length + 32;
  }

  const out = new Uint8Array(totalBytes);
  const view = new DataView(out.buffer);
  out[0] = N7KT_MAGIC[0];
  out[1] = N7KT_MAGIC[1];
  out[2] = N7KT_MAGIC[2];
  out[3] = N7KT_MAGIC[3];
  view.setUint16(4, N7KT_VERSION, true);
  out[6] = params.numCyclesPower & 0xff;
  out[7] = salt.length & 0xff;
  view.setUint32(8, params.entries.length, true);
  view.setUint32(12, 0, true);
  if (salt.length > 0) out.set(salt, 16);

  let offset = 16 + salt.length;
  for (let i = 0; i < params.entries.length; i += 1) {
    const pwdBytes = encodedPasswords[i];
    view.setUint16(offset, pwdBytes.length, true);
    offset += 2;
    out.set(pwdBytes, offset);
    offset += pwdBytes.length;
    out.set(params.entries[i].key, offset);
    offset += 32;
  }

  return out;
}

export function decodeSevenZipKeyTable(
  data: Uint8Array,
  meta?: { id?: string; name?: string; createdAt?: number; updatedAt?: number },
): SevenZipKeyTable {
  if (data.byteLength < 16) {
    throw new Error("无效的 7z 预计算密钥表文件（文件过短）。");
  }
  if (
    data[0] !== N7KT_MAGIC[0] ||
    data[1] !== N7KT_MAGIC[1] ||
    data[2] !== N7KT_MAGIC[2] ||
    data[3] !== N7KT_MAGIC[3]
  ) {
    throw new Error("无效的 7z 预计算密钥表文件（文件标识不是 N7KT）。");
  }
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const version = view.getUint16(4, true);
  if (version !== N7KT_VERSION) {
    throw new Error(`不支持的 7z 预计算密钥表版本：v${version}`);
  }
  const numCyclesPower = data[6];
  const saltLength = data[7];
  const entryCount = view.getUint32(8, true);
  if (entryCount > N7KT_MAX_ENTRIES) {
    throw new Error(`预计算表条目数 ${entryCount} 超过安全上限。`);
  }
  if (16 + saltLength > data.byteLength) {
    throw new Error("7z 预计算密钥表头损坏（Salt 越界）。");
  }
  const salt = data.slice(16, 16 + saltLength);
  let offset = 16 + saltLength;
  const entries: SevenZipKeyTableEntry[] = new Array(entryCount);

  for (let i = 0; i < entryCount; i += 1) {
    if (offset + 2 > data.byteLength) {
      throw new Error("7z 预计算密钥表数据被截断。");
    }
    const pwdLen = view.getUint16(offset, true);
    offset += 2;
    if (pwdLen > N7KT_MAX_PASSWORD_BYTES || offset + pwdLen + 32 > data.byteLength) {
      throw new Error("7z 预计算密钥表条目损坏或被截断。");
    }
    const password = textDecoder.decode(data.subarray(offset, offset + pwdLen));
    offset += pwdLen;
    const key = data.slice(offset, offset + 32);
    offset += 32;
    entries[i] = { password, key };
  }

  const now = Date.now();
  return {
    id: meta?.id ?? `n7kt-${now.toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    name: meta?.name ?? `7z 预计算表 (2^${numCyclesPower})`,
    numCyclesPower,
    salt,
    saltHex: bytesToHex(salt),
    count: entries.length,
    byteLength: data.byteLength,
    createdAt: meta?.createdAt ?? now,
    updatedAt: meta?.updatedAt ?? now,
    entries,
  };
}

export function mergeSevenZipKeyEntries(
  existing: ReadonlyArray<SevenZipKeyTableEntry>,
  additions: ReadonlyArray<SevenZipKeyTableEntry>,
): SevenZipKeyTableEntry[] {
  const seen = new Set<string>();
  const merged: SevenZipKeyTableEntry[] = [];
  for (const item of existing) {
    if (!seen.has(item.password)) {
      seen.add(item.password);
      merged.push(item);
    }
  }
  for (const item of additions) {
    if (!seen.has(item.password)) {
      seen.add(item.password);
      merged.push(item);
    }
  }
  return merged;
}

export async function buildSevenZipKeyTable(params: {
  passwords: ReadonlyArray<string>;
  numCyclesPower?: number;
  salt?: Uint8Array;
  existingPasswords?: ReadonlySet<string>;
  signal?: AbortSignal;
  onProgress?: (progress: SevenZipTableBuildProgress) => void;
}): Promise<{ entries: SevenZipKeyTableEntry[]; cancelled: boolean; elapsedMs: number }> {
  const numCyclesPower = params.numCyclesPower ?? N7KT_DEFAULT_CYCLES_POWER;
  const salt = params.salt ?? new Uint8Array();
  const seen = new Set<string>(params.existingPasswords ?? []);
  const uniquePasswords: string[] = [];
  for (const pwd of params.passwords) {
    if (!seen.has(pwd)) {
      seen.add(pwd);
      uniquePasswords.push(pwd);
    }
  }

  const total = uniquePasswords.length;
  const entries: SevenZipKeyTableEntry[] = [];
  const startedAt = nowMs();
  let lastProgressAt = startedAt;
  let lastYieldAt = startedAt;

  params.onProgress?.({
    done: 0,
    total,
    speed: 0,
    elapsedMs: 0,
    etaSeconds: null,
  });

  for (let i = 0; i < total; i += 1) {
    if (params.signal?.aborted) {
      return { entries, cancelled: true, elapsedMs: nowMs() - startedAt };
    }
    const password = uniquePasswords[i];
    const key = sevenZipKey(password, salt, numCyclesPower);
    entries.push({ password, key });

    const now = nowMs();
    const done = i + 1;
    if (now - lastProgressAt >= 120 || done === total) {
      const elapsed = Math.max(1, now - startedAt);
      const speed = (done / elapsed) * 1000;
      params.onProgress?.({
        done,
        total,
        speed,
        elapsedMs: elapsed,
        etaSeconds: speed > 0 ? Math.max(0, (total - done) / speed) : null,
        currentPassword: password,
      });
      lastProgressAt = now;
    }

    if (now - lastYieldAt >= 25) {
      await sleep(0);
      lastYieldAt = nowMs();
    }
  }

  return { entries, cancelled: false, elapsedMs: nowMs() - startedAt };
}

/**
 * Builds a 7z key table in a background Web Worker when available in browser/Tauri,
 * keeping the UI 100% responsive even during heavy 2^19 SHA-256 computations.
 */
export async function buildSevenZipKeyTableInWorker(params: {
  passwords: ReadonlyArray<string>;
  numCyclesPower?: number;
  salt?: Uint8Array;
  existingPasswords?: ReadonlySet<string>;
  signal?: AbortSignal;
  onProgress?: (progress: SevenZipTableBuildProgress) => void;
}): Promise<{ entries: SevenZipKeyTableEntry[]; cancelled: boolean; elapsedMs: number }> {
  if (typeof Worker === "undefined") {
    return buildSevenZipKeyTable(params);
  }

  const numCyclesPower = params.numCyclesPower ?? N7KT_DEFAULT_CYCLES_POWER;
  const salt = params.salt ?? new Uint8Array();
  const seen = new Set<string>(params.existingPasswords ?? []);
  const uniquePasswords: string[] = [];
  for (const pwd of params.passwords) {
    if (!seen.has(pwd)) {
      seen.add(pwd);
      uniquePasswords.push(pwd);
    }
  }

  return new Promise((resolve, reject) => {
    let worker: Worker;
    try {
      worker = new Worker(new URL("./sevenZipTableWorker.ts", import.meta.url), {
        type: "module",
      });
    } catch {
      void buildSevenZipKeyTable(params).then(resolve, reject);
      return;
    }

    const entries: SevenZipKeyTableEntry[] = [];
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
      if (msg.type === "chunk") {
        for (const item of msg.entries as SevenZipKeyTableEntry[]) {
          entries.push({ password: item.password, key: new Uint8Array(item.key) });
        }
        return;
      }
      if (msg.type === "progress") {
        params.onProgress?.(msg.progress as SevenZipTableBuildProgress);
        return;
      }
      if (msg.type === "complete" && !settled) {
        settled = true;
        cleanup();
        resolve({
          entries,
          cancelled: Boolean(msg.cancelled),
          elapsedMs: Number(msg.elapsedMs ?? 0),
        });
        return;
      }
      if (msg.type === "error" && !settled) {
        settled = true;
        cleanup();
        reject(new Error(String(msg.message ?? "构建预计算表失败")));
      }
    };

    worker.onerror = (event) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error(event.message || "预计算 Worker 异常退出"));
    };

    worker.postMessage({
      type: "build",
      passwords: uniquePasswords,
      numCyclesPower,
      salt,
    });
  });
}

/**
 * Rapidly tests a 7z archive against one or more precomputed key tables,
 * bypassing the expensive 2^19 SHA-256 KDF completely.
 */
export async function crackSevenZipWithKeyTables(params: {
  target: SevenZipCrackTarget;
  tables: ReadonlyArray<SevenZipKeyTable>;
  signal?: AbortSignal;
  onProgress?: (progress: SevenZipTableCrackProgress) => void;
}): Promise<SevenZipTableCrackResult> {
  const { target, tables, signal, onProgress } = params;
  const compat = isSevenZipTargetTableCompatible(target);
  if (!compat.compatible) {
    return {
      status: "error",
      tried: 0,
      total: 0,
      elapsedMs: 0,
      avgSpeed: 0,
      errorMessage: compat.reason ?? "当前 7z 压缩包不兼容预计算表。",
    };
  }

  const matchingTables = tables.filter(
    (t) => t.numCyclesPower === target.numCyclesPower && t.salt.length === 0,
  );
  const total = matchingTables.reduce((acc, t) => acc + t.entries.length, 0);
  if (total === 0) {
    return {
      status: "error",
      tried: 0,
      total: 0,
      elapsedMs: 0,
      avgSpeed: 0,
      errorMessage: `没有匹配迭代参数 2^${target.numCyclesPower} 的预计算密钥表，请先生成或导入。`,
    };
  }

  const startedAt = nowMs();
  let lastProgressAt = startedAt;
  let lastYieldAt = startedAt;
  let tried = 0;

  onProgress?.({
    tried: 0,
    total,
    speed: 0,
    elapsedMs: 0,
    etaSeconds: null,
  });

  for (const table of matchingTables) {
    for (let i = 0; i < table.entries.length; i += 1) {
      if (signal?.aborted) {
        const elapsed = nowMs() - startedAt;
        return {
          status: "cancelled",
          tried,
          total,
          elapsedMs: elapsed,
          avgSpeed: elapsed > 0 ? (tried / elapsed) * 1000 : 0,
        };
      }
      const entry = table.entries[i];
      tried += 1;
      if (verifySevenZipWithKey(target, entry.key)) {
        const elapsed = nowMs() - startedAt;
        const speed = elapsed > 0 ? (tried / elapsed) * 1000 : tried * 1000;
        onProgress?.({
          tried,
          total,
          speed,
          elapsedMs: elapsed,
          etaSeconds: 0,
          currentPassword: entry.password,
        });
        return {
          status: "found",
          password: entry.password,
          tried,
          total,
          elapsedMs: elapsed,
          avgSpeed: speed,
        };
      }

      const now = nowMs();
      if (now - lastProgressAt >= 80 || tried === total) {
        const elapsed = Math.max(1, now - startedAt);
        const speed = (tried / elapsed) * 1000;
        onProgress?.({
          tried,
          total,
          speed,
          elapsedMs: elapsed,
          etaSeconds: speed > 0 ? Math.max(0, (total - tried) / speed) : null,
          currentPassword: entry.password,
        });
        lastProgressAt = now;
      }

      if (now - lastYieldAt >= 20) {
        await sleep(0);
        lastYieldAt = nowMs();
      }
    }
  }

  const elapsed = nowMs() - startedAt;
  return {
    status: "exhausted",
    tried,
    total,
    elapsedMs: elapsed,
    avgSpeed: elapsed > 0 ? (tried / elapsed) * 1000 : 0,
  };
}

// --- Persistent IndexedDB storage (with clean in-memory fallback for Node/tests) ---

const IDB_NAME = "naiwahashkey_keytables_v1";
const IDB_STORE = "sevenzip_tables";

interface StoredKeyTableRecord {
  id: string;
  name: string;
  numCyclesPower: number;
  saltHex: string;
  count: number;
  byteLength: number;
  createdAt: number;
  updatedAt: number;
  blobBytes: Uint8Array;
}

const memoryTableStore = new Map<string, StoredKeyTableRecord>();

function hasIndexedDb(): boolean {
  return typeof indexedDB !== "undefined" && indexedDB !== null;
}

function openTableDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("无法打开本地预计算表数据库"));
  });
}

function toMeta(record: StoredKeyTableRecord): SevenZipKeyTableMeta {
  return {
    id: record.id,
    name: record.name,
    numCyclesPower: record.numCyclesPower,
    saltHex: record.saltHex,
    count: record.count,
    byteLength: record.byteLength,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

export async function listSevenZipKeyTables(): Promise<SevenZipKeyTableMeta[]> {
  if (!hasIndexedDb()) {
    return [...memoryTableStore.values()]
      .map(toMeta)
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }
  const db = await openTableDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, "readonly");
    const store = tx.objectStore(IDB_STORE);
    const req = store.getAll();
    req.onsuccess = () => {
      const rows = (req.result as StoredKeyTableRecord[]) ?? [];
      resolve(rows.map(toMeta).sort((a, b) => b.updatedAt - a.updatedAt));
    };
    req.onerror = () => reject(req.error ?? new Error("读取 7z 预计算表列表失败"));
    tx.oncomplete = () => db.close();
  });
}

export async function getSevenZipKeyTable(id: string): Promise<SevenZipKeyTable | null> {
  let record: StoredKeyTableRecord | undefined;
  if (!hasIndexedDb()) {
    record = memoryTableStore.get(id);
  } else {
    const db = await openTableDb();
    record = await new Promise<StoredKeyTableRecord | undefined>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, "readonly");
      const req = tx.objectStore(IDB_STORE).get(id);
      req.onsuccess = () => resolve(req.result as StoredKeyTableRecord | undefined);
      req.onerror = () => reject(req.error ?? new Error("读取 7z 预计算表失败"));
      tx.oncomplete = () => db.close();
    });
  }
  if (!record) return null;
  const bytes = record.blobBytes instanceof Uint8Array
    ? record.blobBytes
    : new Uint8Array(record.blobBytes as ArrayBuffer);
  return decodeSevenZipKeyTable(bytes, {
    id: record.id,
    name: record.name,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  });
}

export async function saveSevenZipKeyTable(table: {
  id?: string;
  name: string;
  numCyclesPower: number;
  salt?: Uint8Array;
  entries: ReadonlyArray<SevenZipKeyTableEntry>;
  createdAt?: number;
}): Promise<SevenZipKeyTableMeta> {
  const now = Date.now();
  const id = table.id ?? `n7kt-${now.toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const salt = table.salt ?? new Uint8Array();
  const blobBytes = encodeSevenZipKeyTable({
    numCyclesPower: table.numCyclesPower,
    salt,
    entries: table.entries,
  });

  const record: StoredKeyTableRecord = {
    id,
    name: table.name.trim() || `7z 预计算表 (2^${table.numCyclesPower})`,
    numCyclesPower: table.numCyclesPower,
    saltHex: bytesToHex(salt),
    count: table.entries.length,
    byteLength: blobBytes.byteLength,
    createdAt: table.createdAt ?? now,
    updatedAt: now,
    blobBytes,
  };

  if (!hasIndexedDb()) {
    memoryTableStore.set(id, record);
    return toMeta(record);
  }

  const db = await openTableDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, "readwrite");
    tx.objectStore(IDB_STORE).put(record);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error("保存 7z 预计算表失败"));
    };
  });
  return toMeta(record);
}

export async function deleteSevenZipKeyTable(id: string): Promise<void> {
  if (!hasIndexedDb()) {
    memoryTableStore.delete(id);
    return;
  }
  const db = await openTableDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, "readwrite");
    tx.objectStore(IDB_STORE).delete(id);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error("删除 7z 预计算表失败"));
    };
  });
}

export function clearMemorySevenZipKeyTables(): void {
  memoryTableStore.clear();
}

import type { AttackMode, CrackCheckpoint, HashTestedRecord, UiAttackTab } from "./types.ts";
import { readStorageJson, writeStorageJsonResult } from "./storage.ts";

const CHECKPOINT_STORAGE_KEY = "naiwahashkey.checkpoints.v1";
const TESTED_STORAGE_KEY = "naiwahashkey.tested-hashes.v1";
const MAX_CHECKPOINTS = 32;
const MAX_TESTED_RECORDS = 80;

function fnv1aHex(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
}

/** Stable identifier for a single archive hash regardless of file rename/move. */
export function buildHashKey(hashStringOrFallback: string): string {
  const normalized = hashStringOrFallback.trim();
  return `hk_${fnv1aHex(normalized)}_${fnv1aHex(normalized.split("").reverse().join(""))}_${normalized.length.toString(16)}`;
}

export function buildCheckpointKey(params: {
  hashKey: string;
  attackMode: AttackMode;
  uiTab?: UiAttackTab;
  configSummary: string;
}): string {
  const raw = `${params.hashKey}|${params.attackMode}|${params.uiTab ?? params.attackMode}|${params.configSummary}`;
  return `cp_${fnv1aHex(raw)}_${fnv1aHex(raw.split("").reverse().join(""))}`;
}

function isValidCheckpoint(item: unknown): item is CrackCheckpoint {
  if (!item || typeof item !== "object") return false;
  const cp = item as Partial<CrackCheckpoint>;
  return (
    typeof cp.key === "string" &&
    cp.key.length > 0 &&
    typeof cp.hashKey === "string" &&
    cp.hashKey.length > 0 &&
    typeof cp.archiveName === "string" &&
    typeof cp.attackMode === "string" &&
    typeof cp.tried === "number" &&
    Number.isFinite(cp.tried) &&
    cp.tried > 0 &&
    typeof cp.total === "number" &&
    Number.isFinite(cp.total) &&
    cp.total > 0 &&
    typeof cp.updatedAt === "number"
  );
}

function isValidTestedRecord(item: unknown): item is HashTestedRecord {
  if (!item || typeof item !== "object") return false;
  const rec = item as Partial<HashTestedRecord>;
  return (
    typeof rec.id === "string" &&
    rec.id.length > 0 &&
    typeof rec.hashKey === "string" &&
    rec.hashKey.length > 0 &&
    typeof rec.summary === "string" &&
    (rec.status === "exhausted" || rec.status === "found") &&
    typeof rec.updatedAt === "number"
  );
}

export function loadCheckpoints(): CrackCheckpoint[] {
  const raw = readStorageJson(CHECKPOINT_STORAGE_KEY);
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(isValidCheckpoint)
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, MAX_CHECKPOINTS);
}

export function getCheckpoint(key: string): CrackCheckpoint | null {
  if (!key) return null;
  return loadCheckpoints().find((cp) => cp.key === key) ?? null;
}

export function getCheckpointsForHash(hashKey: string): CrackCheckpoint[] {
  if (!hashKey) return [];
  return loadCheckpoints().filter((cp) => cp.hashKey === hashKey);
}

export function saveCheckpoint(checkpoint: CrackCheckpoint): boolean {
  if (!checkpoint.key || !checkpoint.hashKey || checkpoint.tried <= 0) return false;
  const existing = loadCheckpoints().filter((cp) => cp.key !== checkpoint.key);
  const next = [checkpoint, ...existing].slice(0, MAX_CHECKPOINTS);
  return writeStorageJsonResult(CHECKPOINT_STORAGE_KEY, next).ok;
}

export function deleteCheckpoint(key: string): boolean {
  if (!key) return true;
  const existing = loadCheckpoints();
  const next = existing.filter((cp) => cp.key !== key);
  if (next.length === existing.length) return true;
  return writeStorageJsonResult(CHECKPOINT_STORAGE_KEY, next).ok;
}

export function loadTestedRecords(): HashTestedRecord[] {
  const raw = readStorageJson(TESTED_STORAGE_KEY);
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(isValidTestedRecord)
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, MAX_TESTED_RECORDS);
}

export function getTestedRecordsForHash(hashKey: string): HashTestedRecord[] {
  if (!hashKey) return [];
  return loadTestedRecords().filter((r) => r.hashKey === hashKey);
}

export function recordTestedHashRun(record: HashTestedRecord): boolean {
  if (!record.id || !record.hashKey) return false;
  const existing = loadTestedRecords().filter((r) => r.id !== record.id);
  const next = [record, ...existing].slice(0, MAX_TESTED_RECORDS);
  return writeStorageJsonResult(TESTED_STORAGE_KEY, next).ok;
}

export function clearHashMemory(hashKey: string): void {
  if (!hashKey) return;
  const remainingCp = loadCheckpoints().filter((cp) => cp.hashKey !== hashKey);
  writeStorageJsonResult(CHECKPOINT_STORAGE_KEY, remainingCp);
  const remainingTested = loadTestedRecords().filter((r) => r.hashKey !== hashKey);
  writeStorageJsonResult(TESTED_STORAGE_KEY, remainingTested);
}

/**
 * Given an exhausted brute-force history for the same hash and exact charset,
 * compute the lowest untested minLength so previously exhausted lengths are never repeated.
 */
export function computeUntestedBruteMinLength(
  tested: readonly HashTestedRecord[],
  charset: string,
  requestedMin: number,
  requestedMax: number,
): { effectiveMin: number; skippedCount: bigint; allCovered: boolean } {
  if (!charset || requestedMin > requestedMax) {
    return { effectiveMin: requestedMin, skippedCount: 0n, allCovered: false };
  }
  const coveredLengths = new Set<number>();
  for (const rec of tested) {
    if (rec.status !== "exhausted" || rec.attackMode !== "bruteforce") continue;
    if (rec.bruteCharset !== charset) continue;
    if (typeof rec.bruteMinLength !== "number" || typeof rec.bruteMaxLength !== "number") continue;
    for (let len = rec.bruteMinLength; len <= rec.bruteMaxLength; len += 1) {
      coveredLengths.add(len);
    }
  }
  let effectiveMin = requestedMin;
  const radix = BigInt(Array.from(charset).length);
  let skippedCount = 0n;
  while (effectiveMin <= requestedMax && coveredLengths.has(effectiveMin)) {
    skippedCount += radix ** BigInt(effectiveMin);
    effectiveMin += 1;
  }
  return {
    effectiveMin,
    skippedCount,
    allCovered: effectiveMin > requestedMax,
  };
}

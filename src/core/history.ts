import type { HistoryRecord } from "./types.ts";
import {
  readStorageJson,
  removeStorageValueResult,
  writeStorageJsonResult,
} from "./storage.ts";
import type { StorageOperationResult } from "./storage.ts";

const HISTORY_STORAGE_KEY = "naiwahashkey.history.v1";

export interface HistoryMutationResult {
  records: HistoryRecord[];
  storageOk: boolean;
  storageError?: string;
}

function validStatus(value: unknown): value is HistoryRecord["status"] {
  return value === "found" || value === "exhausted" || value === "cancelled" || value === "error";
}

function validAttackMode(value: unknown): value is NonNullable<HistoryRecord["attackMode"]> {
  return value === "dictionary" || value === "mask" || value === "bruteforce" || value === "rules";
}

function validArchiveFormat(value: unknown): value is NonNullable<HistoryRecord["archiveFormat"]> {
  return value === "zip" || value === "rar5" || value === "7z";
}

function validateRecord(value: unknown): HistoryRecord | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Partial<HistoryRecord>;
  if (
    typeof record.id !== "string" ||
    typeof record.timestamp !== "number" ||
    typeof record.fileName !== "string" ||
    typeof record.encryptionLabel !== "string" ||
    !validStatus(record.status) ||
    (record.password !== null && typeof record.password !== "string") ||
    typeof record.passwordSaved !== "boolean" ||
    typeof record.attempts !== "number" ||
    typeof record.elapsedMs !== "number" ||
    typeof record.avgSpeed !== "number"
  ) {
    return null;
  }
  return {
    id: record.id,
    timestamp: record.timestamp,
    fileName: record.fileName,
    archiveFormat: validArchiveFormat(record.archiveFormat) ? record.archiveFormat : undefined,
    encryptionLabel: record.encryptionLabel,
    attackMode: validAttackMode(record.attackMode) ? record.attackMode : undefined,
    status: record.status,
    password: record.passwordSaved && typeof record.password === "string" ? record.password : null,
    passwordSaved: record.passwordSaved && typeof record.password === "string",
    attempts: Math.max(0, record.attempts),
    elapsedMs: Math.max(0, record.elapsedMs),
    avgSpeed: Math.max(0, record.avgSpeed),
  };
}

export function loadHistory(): HistoryRecord[] {
  const raw = readStorageJson(HISTORY_STORAGE_KEY);
  if (!raw || typeof raw !== "object") return [];
  const records = (raw as { records?: unknown }).records;
  if (!Array.isArray(records)) return [];
  return records.map(validateRecord).filter((record): record is HistoryRecord => record !== null);
}

export function redactHistoryRecordsInMemory(records: HistoryRecord[]): HistoryRecord[] {
  return records.map((record) => ({
    ...record,
    password: null,
    passwordSaved: false,
  }));
}

export function historyNeedsPasswordRedaction(records: HistoryRecord[]): boolean {
  return records.some((record) => record.password !== null || record.passwordSaved);
}

/**
 * Inspects the serialized representation before validation normalizes it.
 * This intentionally catches inconsistent legacy rows such as
 * `{ passwordSaved: false, password: "..." }`: those plaintext bytes are not
 * exposed by loadHistory(), but they still exist on disk and must be erased at
 * startup when the user has disabled plaintext persistence.
 */
export function storedHistoryNeedsPasswordRedaction(): boolean {
  const raw = readStorageJson(HISTORY_STORAGE_KEY);
  if (!raw || typeof raw !== "object") return false;
  const records = (raw as { records?: unknown }).records;
  if (!Array.isArray(records)) return false;
  return records.some((value) => {
    if (!value || typeof value !== "object") return false;
    const record = value as Partial<HistoryRecord>;
    return typeof record.password === "string" || record.passwordSaved === true;
  });
}

export interface InitialHistoryState {
  records: HistoryRecord[];
  redactHistoryOnStartup: boolean;
}

/**
 * Loads startup history in the exact shape the UI should expose. When plaintext
 * persistence is disabled, plaintext is redacted before first render; callers
 * must still perform the durable redactHistoryPasswords() rewrite from an
 * effect so storage failures can be surfaced to the user.
 */
export function loadInitialHistoryState(savePlaintextPassword: boolean): InitialHistoryState {
  const storedHistory = loadHistory();
  const redactHistoryOnStartup =
    savePlaintextPassword === false &&
    (historyNeedsPasswordRedaction(storedHistory) || storedHistoryNeedsPasswordRedaction());
  return {
    records: redactHistoryOnStartup ? redactHistoryRecordsInMemory(storedHistory) : storedHistory,
    redactHistoryOnStartup,
  };
}

function recordsForPersistence(records: HistoryRecord[], savePlaintextPassword: boolean): HistoryRecord[] {
  if (!savePlaintextPassword) return redactHistoryRecordsInMemory(records);
  return records.map((record) => {
    const passwordSaved = record.passwordSaved && typeof record.password === "string";
    return {
      ...record,
      password: passwordSaved ? record.password : null,
      passwordSaved,
    };
  });
}

function saveHistoryResult(records: HistoryRecord[], savePlaintextPassword: boolean): {
  records: HistoryRecord[];
  write: StorageOperationResult;
} {
  const persistedRecords = recordsForPersistence(records, savePlaintextPassword);
  return {
    records: persistedRecords,
    write: writeStorageJsonResult(HISTORY_STORAGE_KEY, { version: 1, records: persistedRecords }),
  };
}

function mutationResult(records: HistoryRecord[], write: StorageOperationResult): HistoryMutationResult {
  return {
    records,
    storageOk: write.ok,
    storageError: write.errorMessage,
  };
}

/**
 * Appends a run to local history. When savePlaintextPassword is false the
 * plaintext is deliberately dropped before serialization, so it never enters
 * persistent storage even transiently through this API.
 *
 * The false preference is enforced for the entire persisted array rather than
 * only the newly appended row: legacy plaintext already present in storage (or
 * plaintext left behind by an earlier failed mutation) is never rewritten.
 * The returned records mirror that redaction so callers cannot accidentally
 * keep displaying stale plaintext as durable state.
 */
export function appendHistory(record: HistoryRecord, savePlaintextPassword = true): HistoryMutationResult {
  const passwordSaved = savePlaintextPassword && record.status === "found" && typeof record.password === "string";
  const normalized: HistoryRecord = {
    ...record,
    password: passwordSaved ? record.password : null,
    passwordSaved,
  };
  const records = [normalized, ...loadHistory()];
  const persisted = saveHistoryResult(records, savePlaintextPassword);
  return mutationResult(persisted.records, persisted.write);
}

export function deleteHistoryRecord(id: string, savePlaintextPassword = true): HistoryMutationResult {
  const records = loadHistory().filter((record) => record.id !== id);
  const persisted = saveHistoryResult(records, savePlaintextPassword);
  return mutationResult(persisted.records, persisted.write);
}

export function clearHistory(): StorageOperationResult {
  return removeStorageValueResult(HISTORY_STORAGE_KEY);
}

/**
 * Irreversibly strips plaintext passwords from every existing history record.
 * This is invoked immediately when the plaintext-saving preference is turned
 * off; it does not wait for another history mutation to happen.
 */
export function redactHistoryPasswords(): HistoryMutationResult {
  const records = redactHistoryRecordsInMemory(loadHistory());
  const persisted = saveHistoryResult(records, false);
  return mutationResult(persisted.records, persisted.write);
}

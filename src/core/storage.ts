const memoryBacking = new Map<string, string>();

class MemoryStorage implements Storage {
  get length(): number {
    return memoryBacking.size;
  }

  clear(): void {
    memoryBacking.clear();
  }

  getItem(key: string): string | null {
    return memoryBacking.has(key) ? memoryBacking.get(key)! : null;
  }

  key(index: number): string | null {
    return [...memoryBacking.keys()][index] ?? null;
  }

  removeItem(key: string): void {
    memoryBacking.delete(key);
  }

  setItem(key: string, value: string): void {
    memoryBacking.set(key, String(value));
  }
}

const fallbackStorage = new MemoryStorage();
const BROWSER_STORAGE_UNAVAILABLE_MESSAGE = "浏览器 localStorage 不可用或已被隐私/安全设置阻止";

export interface StorageOperationResult {
  ok: boolean;
  errorMessage?: string;
}

function probeStorage(candidate: Storage): Storage {
  // Access can itself throw in hardened/private browser contexts.
  const probe = "__naiwahashkey_probe__";
  candidate.getItem(probe);
  return candidate;
}

/**
 * Resolves storage without ever pretending that a browser-localStorage failure
 * is durable persistence. The memory-backed implementation is strictly a
 * non-browser/test fallback; in a windowed browser environment an unavailable
 * or throwing window.localStorage produces no backend, which write/remove APIs
 * convert into explicit `{ ok: false }` results.
 */
function storage(): Storage | null {
  if (typeof window !== "undefined") {
    try {
      const browserStorage = window.localStorage;
      return browserStorage ? probeStorage(browserStorage) : null;
    } catch {
      return null;
    }
  }

  let nodeInjectedStorage: Storage | undefined;
  try {
    nodeInjectedStorage = typeof globalThis.localStorage === "undefined" ? undefined : globalThis.localStorage;
  } catch {
    // An explicitly injected but throwing Node/mock storage must fail honestly
    // too; only a completely absent backend uses the unit-test memory fallback.
    return null;
  }
  if (nodeInjectedStorage) {
    try {
      return probeStorage(nodeInjectedStorage);
    } catch {
      return null;
    }
  }
  return fallbackStorage;
}

function describeError(error: unknown): string {
  return error instanceof Error && error.message ? error.message : String(error);
}

function unavailableResult(): StorageOperationResult {
  return { ok: false, errorMessage: BROWSER_STORAGE_UNAVAILABLE_MESSAGE };
}

export function readStorageJson(key: string): unknown | null {
  try {
    const backend = storage();
    if (!backend) return null;
    const raw = backend.getItem(key);
    if (raw === null) return null;
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

/** Detailed variant used by higher-level modules so quota failures can reach the UI. */
export function writeStorageJsonResult(key: string, value: unknown): StorageOperationResult {
  const backend = storage();
  if (!backend) return unavailableResult();
  try {
    backend.setItem(key, JSON.stringify(value));
    return { ok: true };
  } catch (error) {
    return { ok: false, errorMessage: describeError(error) };
  }
}

/** Returns false instead of throwing when the browser storage quota is exceeded. */
export function writeStorageJson(key: string, value: unknown): boolean {
  return writeStorageJsonResult(key, value).ok;
}

/** Detailed removal result; removal can also fail in restricted storage contexts. */
export function removeStorageValueResult(key: string): StorageOperationResult {
  const backend = storage();
  if (!backend) return unavailableResult();
  try {
    backend.removeItem(key);
    return { ok: true };
  } catch (error) {
    return { ok: false, errorMessage: describeError(error) };
  }
}

export function removeStorageValue(key: string): boolean {
  return removeStorageValueResult(key).ok;
}

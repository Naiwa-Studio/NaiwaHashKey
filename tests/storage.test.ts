import assert from "node:assert/strict";
import test from "node:test";
import {
  readStorageJson,
  removeStorageValueResult,
  writeStorageJsonResult,
} from "../src/core/storage.ts";

function defineGlobalValue(name: "window" | "localStorage", value: unknown): () => void {
  const target = globalThis as Record<string, unknown>;
  const previous = Object.getOwnPropertyDescriptor(target, name);
  Object.defineProperty(target, name, {
    value,
    configurable: true,
    writable: true,
  });
  return () => {
    if (previous) Object.defineProperty(target, name, previous);
    else delete target[name];
  };
}

test("browser-like missing localStorage reports write/remove failures instead of memory-backed success", () => {
  const restoreWindow = defineGlobalValue("window", {});
  try {
    const write = writeStorageJsonResult("naiwahashkey.storage-test", { value: 1 });
    assert.equal(write.ok, false);
    assert.match(write.errorMessage ?? "", /localStorage|不可用|阻止/);
    const remove = removeStorageValueResult("naiwahashkey.storage-test");
    assert.equal(remove.ok, false);
    assert.match(remove.errorMessage ?? "", /localStorage|不可用|阻止/);
  } finally {
    restoreWindow();
  }
});

test("browser-like throwing localStorage accessor reports write/remove failures honestly", () => {
  const windowObject = {};
  Object.defineProperty(windowObject, "localStorage", {
    configurable: true,
    get() {
      throw new Error("blocked by private mode");
    },
  });
  const restoreWindow = defineGlobalValue("window", windowObject);
  try {
    const write = writeStorageJsonResult("naiwahashkey.storage-test", { value: 1 });
    assert.equal(write.ok, false);
    assert.match(write.errorMessage ?? "", /localStorage|不可用|阻止/);
    const remove = removeStorageValueResult("naiwahashkey.storage-test");
    assert.equal(remove.ok, false);
  } finally {
    restoreWindow();
  }
});

test("explicit Node localStorage injection remains available for unit tests", () => {
  const backing = new Map<string, string>();
  const storage = {
    get length() {
      return backing.size;
    },
    clear(): void {
      backing.clear();
    },
    getItem(key: string): string | null {
      return backing.has(key) ? backing.get(key)! : null;
    },
    key(index: number): string | null {
      return [...backing.keys()][index] ?? null;
    },
    removeItem(key: string): void {
      backing.delete(key);
    },
    setItem(key: string, value: string): void {
      backing.set(key, String(value));
    },
  };
  const restoreStorage = defineGlobalValue("localStorage", storage);
  try {
    assert.equal(writeStorageJsonResult("naiwahashkey.storage-test", { value: 42 }).ok, true);
    assert.deepEqual(readStorageJson("naiwahashkey.storage-test"), { value: 42 });
    assert.equal(removeStorageValueResult("naiwahashkey.storage-test").ok, true);
    assert.equal(readStorageJson("naiwahashkey.storage-test"), null);
  } finally {
    restoreStorage();
  }
});

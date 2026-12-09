import assert from "node:assert/strict";
import test from "node:test";
import {
  appendHistory,
  clearHistory,
  deleteHistoryRecord,
  historyNeedsPasswordRedaction,
  loadHistory,
  loadInitialHistoryState,
  redactHistoryPasswords,
  redactHistoryRecordsInMemory,
  storedHistoryNeedsPasswordRedaction,
} from "../src/core/history.ts";
import { DEFAULT_SETTINGS, loadSettings, saveSettings, saveSettingsResult, updateSettings } from "../src/core/settings.ts";
import { readStorageJson, writeStorageJson } from "../src/core/storage.ts";
import type { HistoryRecord } from "../src/core/types.ts";
import { installThrowingStorage } from "./helpers/mockStorage.ts";

function historyFixture(password: string | null = "secret-password"): HistoryRecord {
  return {
    id: `test-${Math.random().toString(36).slice(2)}`,
    timestamp: Date.now(),
    fileName: "archive.zip",
    encryptionLabel: "ZipCrypto（传统加密）",
    status: "found",
    password,
    passwordSaved: password !== null,
    attempts: 42,
    elapsedMs: 1200,
    avgSpeed: 35,
  };
}

test("history persists plaintext when savePlaintextPassword is true", () => {
  clearHistory();
  const record = historyFixture("plaintext-secret");
  const mutation = appendHistory(record, true);
  assert.equal(mutation.storageOk, true);
  assert.equal(mutation.records.length, 1);
  assert.equal(mutation.records[0].password, "plaintext-secret");
  assert.equal(mutation.records[0].passwordSaved, true);
  assert.equal(loadHistory()[0].password, "plaintext-secret");
});

test("history never serializes plaintext when savePlaintextPassword is false", () => {
  clearHistory();
  const record = historyFixture("must-not-be-stored");
  const mutation = appendHistory(record, false);
  assert.equal(mutation.records[0].password, null);
  assert.equal(mutation.records[0].passwordSaved, false);
  assert.equal(loadHistory()[0].password, null);
  const raw = JSON.stringify(readStorageJson("naiwahashkey.history.v1"));
  assert.equal(raw.includes("must-not-be-stored"), false);
});

test("append with plaintext saving disabled rewrites pre-existing legacy plaintext redacted", () => {
  clearHistory();
  appendHistory({ ...historyFixture("legacy-plaintext-secret"), id: "legacy" }, true);
  assert.equal(JSON.stringify(readStorageJson("naiwahashkey.history.v1")).includes("legacy-plaintext-secret"), true);

  const mutation = appendHistory({ ...historyFixture("new-plaintext-secret"), id: "new" }, false);
  assert.equal(mutation.storageOk, true);
  assert.equal(mutation.records.length, 2);
  assert.equal(mutation.records.every((record) => record.password === null && !record.passwordSaved), true);
  assert.equal(loadHistory().every((record) => record.password === null && !record.passwordSaved), true);

  const raw = JSON.stringify(readStorageJson("naiwahashkey.history.v1"));
  assert.equal(raw.includes("legacy-plaintext-secret"), false);
  assert.equal(raw.includes("new-plaintext-secret"), false);
  clearHistory();
});

test("delete with plaintext saving disabled is also a redacting persistence boundary", () => {
  clearHistory();
  appendHistory({ ...historyFixture("delete-boundary-secret"), id: "keep" }, true);
  appendHistory({ ...historyFixture("other-secret"), id: "delete-me" }, true);
  const mutation = deleteHistoryRecord("delete-me", false);
  assert.equal(mutation.storageOk, true);
  assert.equal(mutation.records.length, 1);
  assert.equal(mutation.records[0].password, null);
  assert.equal(mutation.records[0].passwordSaved, false);
  assert.equal(JSON.stringify(readStorageJson("naiwahashkey.history.v1")).includes("delete-boundary-secret"), false);
  clearHistory();
});

test("startup redaction helpers detect and strip every plaintext-bearing history shape", () => {
  const plaintext = historyFixture("startup-secret");
  const inconsistentFlag = { ...historyFixture(null), passwordSaved: true };
  assert.equal(historyNeedsPasswordRedaction([plaintext]), true);
  assert.equal(historyNeedsPasswordRedaction([inconsistentFlag]), true);
  const redacted = redactHistoryRecordsInMemory([plaintext, inconsistentFlag]);
  assert.equal(redacted.every((record) => record.password === null && !record.passwordSaved), true);
  assert.equal(historyNeedsPasswordRedaction(redacted), false);

  clearHistory();
  const inconsistentStored = { ...historyFixture("normalized-away-secret"), passwordSaved: false };
  assert.equal(writeStorageJson("naiwahashkey.history.v1", { version: 1, records: [inconsistentStored] }), true);
  assert.equal(loadHistory()[0].password, null);
  assert.equal(storedHistoryNeedsPasswordRedaction(), true);
  const initialDisabled = loadInitialHistoryState(false);
  assert.equal(initialDisabled.redactHistoryOnStartup, true);
  assert.equal(initialDisabled.records.every((record) => record.password === null && !record.passwordSaved), true);
  const initialEnabled = loadInitialHistoryState(true);
  assert.equal(initialEnabled.redactHistoryOnStartup, false);
  redactHistoryPasswords();
  assert.equal(JSON.stringify(readStorageJson("naiwahashkey.history.v1")).includes("normalized-away-secret"), false);
  assert.equal(storedHistoryNeedsPasswordRedaction(), false);
  clearHistory();
});

test("history accepts and preserves error status as a failed run", () => {
  clearHistory();
  const mutation = appendHistory({
    ...historyFixture(null),
    status: "error",
    password: "must-not-be-stored",
    passwordSaved: true,
  });
  assert.equal(mutation.records[0].status, "error");
  assert.equal(mutation.records[0].password, null);
  assert.equal(mutation.records[0].passwordSaved, false);
  assert.equal(loadHistory()[0].status, "error");
});

test("history delete-one and clear-all work", () => {
  clearHistory();
  const first = appendHistory(historyFixture("one"), true);
  const second = appendHistory({ ...historyFixture("two"), id: "second" }, true);
  assert.equal(second.records.length, 2);
  assert.equal(first.records.length, 1);
  const afterDelete = deleteHistoryRecord("second");
  assert.equal(afterDelete.storageOk, true);
  assert.equal(afterDelete.records.length, 1);
  assert.equal(clearHistory().ok, true);
  assert.equal(loadHistory().length, 0);
});

test("redactHistoryPasswords immediately strips all previously stored plaintext", () => {
  clearHistory();
  appendHistory(historyFixture("redact-me"), true);
  appendHistory({ ...historyFixture("redact-me-too"), id: "second" }, true);
  assert.equal(JSON.stringify(readStorageJson("naiwahashkey.history.v1")).includes("redact-me"), true);

  const redaction = redactHistoryPasswords();
  assert.equal(redaction.storageOk, true);
  assert.equal(redaction.records.length, 2);
  assert.equal(redaction.records.every((record) => record.password === null && !record.passwordSaved), true);
  assert.equal(loadHistory().every((record) => record.password === null && !record.passwordSaved), true);
  const raw = JSON.stringify(readStorageJson("naiwahashkey.history.v1"));
  assert.equal(raw.includes("redact-me"), false);
  clearHistory();
});

test("storage write and removal failures are propagated for history operations", () => {
  clearHistory();
  const restore = installThrowingStorage();
  try {
    const append = appendHistory(historyFixture("ephemeral"), true);
    assert.equal(append.storageOk, false);
    assert.match(append.storageError ?? "", /quota/);
    const deletion = deleteHistoryRecord("anything");
    assert.equal(deletion.storageOk, false);
    const redaction = redactHistoryPasswords();
    assert.equal(redaction.storageOk, false);
    assert.equal(clearHistory().ok, false);
  } finally {
    restore();
  }
  clearHistory();
});

test("settings default, persist, and validate malformed values", () => {
  saveSettings(DEFAULT_SETTINGS);
  assert.deepEqual(loadSettings(), DEFAULT_SETTINGS);
  assert.equal(DEFAULT_SETTINGS.compute.deviceMode, "gpu");
  assert.equal(DEFAULT_SETTINGS.compute.workloadProfile, 3);
  assert.equal(DEFAULT_SETTINGS.compute.enginePreference, "auto");
  assert.equal(DEFAULT_SETTINGS.remoteWorker.autoConnect, true);

  const updated = updateSettings({ theme: "light", savePlaintextPassword: false });
  assert.equal(updated.storageOk, true);
  assert.equal(updated.settings.theme, "light");
  assert.equal(updated.settings.savePlaintextPassword, false);
  assert.equal(loadSettings().theme, "light");
  saveSettings({
    ...DEFAULT_SETTINGS,
    theme: "dark",
    savePlaintextPassword: true,
    language: "zh-CN",
  });
  assert.equal(loadSettings().theme, "dark");
});

test("settings redacts remote worker token from localStorage when rememberToken is false", () => {
  const res = saveSettingsResult({
    ...DEFAULT_SETTINGS,
    remoteWorker: {
      enabled: true,
      endpoint: "127.0.0.1:8787",
      token: "nwk_ephemeral_secret",
      autoConnect: true,
      rememberToken: false,
    },
  });
  assert.equal(res.storageOk, true);
  assert.equal(res.settings.remoteWorker.token, "nwk_ephemeral_secret");
  const raw = JSON.stringify(readStorageJson("naiwahashkey.settings.v1"));
  assert.equal(raw.includes("nwk_ephemeral_secret"), false);
  assert.equal(loadSettings().remoteWorker.token, "");

  // Fail-closed: if a token was previously persisted and disabling rememberToken fails on setItem,
  // the persisted settings entry is removed rather than leaving the old token on disk.
  const backing = new Map<string, string>();
  let failWrites = false;
  let removedKey: string | null = null;
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    writable: true,
    value: {
      getItem: (k: string) => backing.get(k) ?? null,
      setItem: (k: string, v: string) => {
        if (failWrites) throw new Error("quota exceeded");
        backing.set(k, v);
      },
      removeItem: (k: string) => {
        removedKey = k;
        backing.delete(k);
      },
    },
  });
  try {
    saveSettings({
      ...DEFAULT_SETTINGS,
      remoteWorker: {
        enabled: true,
        endpoint: "127.0.0.1:8787",
        token: "nwk_persisted_old_token",
        autoConnect: true,
        rememberToken: true,
      },
    });
    assert.equal(loadSettings().remoteWorker.token, "nwk_persisted_old_token");
    failWrites = true;
    const failRes = saveSettingsResult({
      ...DEFAULT_SETTINGS,
      remoteWorker: {
        enabled: true,
        endpoint: "127.0.0.1:8787",
        token: "nwk_persisted_old_token",
        autoConnect: true,
        rememberToken: false,
      },
    });
    assert.equal(failRes.storageOk, false);
    assert.equal(removedKey, "naiwahashkey.settings.v1");
    assert.equal(backing.has("naiwahashkey.settings.v1"), false);
    assert.equal(loadSettings().remoteWorker.token, "");
  } finally {
    delete (globalThis as { localStorage?: Storage }).localStorage;
  }
  saveSettings(DEFAULT_SETTINGS);
});

test("settings storage write failure returns false instead of throwing", () => {
  const restore = installThrowingStorage();
  try {
    const result = saveSettingsResult(DEFAULT_SETTINGS);
    assert.equal(result.storageOk, false);
    assert.match(result.storageError ?? "", /quota/);
    assert.equal(saveSettings(DEFAULT_SETTINGS), false);
  } finally {
    restore();
  }
  saveSettings(DEFAULT_SETTINGS);
});

test("history reload preserves attackMode/archiveFormat and accepts legacy records without them", () => {
  clearHistory();
  const modern = appendHistory({ ...historyFixture(null), attackMode: "rules", archiveFormat: "7z" });
  assert.equal(modern.records[0].attackMode, "rules");
  assert.equal(modern.records[0].archiveFormat, "7z");
  assert.equal(loadHistory()[0].attackMode, "rules");
  assert.equal(loadHistory()[0].archiveFormat, "7z");
  const legacy = historyFixture(null) as Omit<HistoryRecord, "attackMode" | "archiveFormat"> & Record<string, unknown>;
  delete legacy.attackMode;
  delete legacy.archiveFormat;
  assert.equal(writeStorageJson("naiwahashkey.history.v1", { version: 1, records: [legacy] }), true);
  assert.equal(loadHistory()[0].attackMode, undefined);
  assert.equal(loadHistory()[0].archiveFormat, undefined);
  clearHistory();
});

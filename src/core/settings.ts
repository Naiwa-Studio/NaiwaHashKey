import type {
  AppSettings,
  EnginePreference,
  HashcatComputeSettings,
  HashcatDeviceMode,
  HashcatWorkloadProfile,
  RemoteWorkerConfig,
} from "./types.ts";
import { readStorageJson, removeStorageValueResult, writeStorageJsonResult } from "./storage.ts";

const SETTINGS_STORAGE_KEY = "naiwahashkey.settings.v1";

export interface SettingsMutationResult {
  settings: AppSettings;
  storageOk: boolean;
  storageError?: string;
}

export const DEFAULT_COMPUTE_SETTINGS: HashcatComputeSettings = {
  enginePreference: "auto",
  deviceMode: "gpu",
  workloadProfile: 3,
  hwmonTempAbort: 95,
};

export const DEFAULT_REMOTE_SSH_CONFIG = {
  host: "",
  port: 22,
  username: "root",
  authType: "password" as const,
  keyPath: "",
  remotePort: 8787,
  autoBootstrap: true,
};

export const DEFAULT_REMOTE_WORKER_CONFIG: RemoteWorkerConfig = {
  enabled: false,
  connectionMode: "ssh",
  ssh: { ...DEFAULT_REMOTE_SSH_CONFIG },
  endpoint: "127.0.0.1:8787",
  token: "",
  autoConnect: true,
  rememberToken: true,
};

export const DEFAULT_SETTINGS: AppSettings = {
  theme: "light",
  uiMode: "simple",
  savePlaintextPassword: true,
  checkUpdatesOnStartup: true,
  language: "zh-CN",
  compute: { ...DEFAULT_COMPUTE_SETTINGS },
  remoteWorker: { ...DEFAULT_REMOTE_WORKER_CONFIG },
};

function sanitizeEnginePreference(value: unknown): EnginePreference {
  if (value === "tauri-hashcat" || value === "remote-hashcat" || value === "browser" || value === "auto") {
    return value;
  }
  return DEFAULT_COMPUTE_SETTINGS.enginePreference;
}

function sanitizeDeviceMode(value: unknown): HashcatDeviceMode {
  if (value === "gpu" || value === "auto" || value === "cpu") return value;
  return DEFAULT_COMPUTE_SETTINGS.deviceMode;
}

function sanitizeWorkloadProfile(value: unknown): HashcatWorkloadProfile {
  if (value === 1 || value === 2 || value === 3 || value === 4) return value;
  return DEFAULT_COMPUTE_SETTINGS.workloadProfile;
}

function sanitizeHwmonTempAbort(value: unknown): number {
  if (value === 0) return 0;
  if (typeof value === "number" && Number.isInteger(value) && value >= 60 && value <= 110) {
    return value;
  }
  return DEFAULT_COMPUTE_SETTINGS.hwmonTempAbort ?? 95;
}

function sanitizeComputeSettings(raw: unknown): HashcatComputeSettings {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_COMPUTE_SETTINGS };
  const value = raw as Partial<HashcatComputeSettings>;
  return {
    enginePreference: sanitizeEnginePreference(value.enginePreference),
    deviceMode: sanitizeDeviceMode(value.deviceMode),
    workloadProfile: sanitizeWorkloadProfile(value.workloadProfile),
    hwmonTempAbort: sanitizeHwmonTempAbort(value.hwmonTempAbort),
  };
}

function sanitizeRemoteSshConfig(raw: unknown): NonNullable<RemoteWorkerConfig["ssh"]> {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_REMOTE_SSH_CONFIG };
  const value = raw as Partial<NonNullable<RemoteWorkerConfig["ssh"]>>;
  const portNum = typeof value.port === "number" && Number.isInteger(value.port) && value.port >= 1 && value.port <= 65535
    ? value.port
    : 22;
  const remotePortNum =
    typeof value.remotePort === "number" && Number.isInteger(value.remotePort) && value.remotePort >= 1 && value.remotePort <= 65535
      ? value.remotePort
      : 8787;
  return {
    host: typeof value.host === "string" ? value.host.trim() : "",
    port: portNum,
    username: typeof value.username === "string" && value.username.trim() ? value.username.trim() : "root",
    authType: value.authType === "key" ? "key" : "password",
    keyPath: typeof value.keyPath === "string" ? value.keyPath.trim() : "",
    remotePort: remotePortNum,
    autoBootstrap: typeof value.autoBootstrap === "boolean" ? value.autoBootstrap : true,
  };
}

function sanitizeRemoteWorkerConfig(raw: unknown): RemoteWorkerConfig {
  if (!raw || typeof raw !== "object") {
    return {
      ...DEFAULT_REMOTE_WORKER_CONFIG,
      ssh: { ...DEFAULT_REMOTE_SSH_CONFIG },
    };
  }
  const value = raw as Partial<RemoteWorkerConfig>;
  const rememberToken = typeof value.rememberToken === "boolean" ? value.rememberToken : true;
  return {
    enabled: typeof value.enabled === "boolean" ? value.enabled : false,
    connectionMode: value.connectionMode === "direct" ? "direct" : "ssh",
    ssh: sanitizeRemoteSshConfig(value.ssh),
    endpoint:
      typeof value.endpoint === "string" && value.endpoint.trim().length > 0
        ? value.endpoint.trim()
        : DEFAULT_REMOTE_WORKER_CONFIG.endpoint,
    token: rememberToken && typeof value.token === "string" ? value.token.trim() : "",
    autoConnect: typeof value.autoConnect === "boolean" ? value.autoConnect : true,
    rememberToken,
  };
}

function serializeSettingsForStorage(settings: AppSettings): AppSettings {
  return {
    ...settings,
    language: "zh-CN",
    compute: sanitizeComputeSettings(settings.compute),
    remoteWorker: {
      ...settings.remoteWorker,
      connectionMode: settings.remoteWorker.connectionMode === "direct" ? "direct" : "ssh",
      ssh: sanitizeRemoteSshConfig(settings.remoteWorker.ssh),
      endpoint: settings.remoteWorker.endpoint.trim() || DEFAULT_REMOTE_WORKER_CONFIG.endpoint,
      token: settings.remoteWorker.rememberToken ? settings.remoteWorker.token.trim() : "",
    },
  };
}

export function loadSettings(): AppSettings {
  const raw = readStorageJson(SETTINGS_STORAGE_KEY);
  if (!raw || typeof raw !== "object") {
    return {
      ...DEFAULT_SETTINGS,
      compute: { ...DEFAULT_COMPUTE_SETTINGS },
      remoteWorker: { ...DEFAULT_REMOTE_WORKER_CONFIG, ssh: { ...DEFAULT_REMOTE_SSH_CONFIG } },
    };
  }
  const value = raw as Partial<AppSettings>;
  return {
    theme: value.theme === "dark" ? "dark" : "light",
    uiMode: value.uiMode === "pro" ? "pro" : "simple",
    savePlaintextPassword:
      typeof value.savePlaintextPassword === "boolean" ? value.savePlaintextPassword : true,
    checkUpdatesOnStartup:
      typeof value.checkUpdatesOnStartup === "boolean" ? value.checkUpdatesOnStartup : true,
    language: "zh-CN",
    compute: sanitizeComputeSettings(value.compute),
    remoteWorker: sanitizeRemoteWorkerConfig(value.remoteWorker),
  };
}

export function saveSettingsResult(settings: AppSettings): SettingsMutationResult {
  const normalized: AppSettings = {
    theme: settings.theme === "dark" ? "dark" : "light",
    uiMode: settings.uiMode === "pro" ? "pro" : "simple",
    savePlaintextPassword: Boolean(settings.savePlaintextPassword),
    checkUpdatesOnStartup:
      typeof settings.checkUpdatesOnStartup === "boolean" ? settings.checkUpdatesOnStartup : true,
    language: "zh-CN",
    compute: sanitizeComputeSettings(settings.compute),
    remoteWorker: {
      enabled: Boolean(settings.remoteWorker?.enabled),
      connectionMode: settings.remoteWorker?.connectionMode === "direct" ? "direct" : "ssh",
      ssh: sanitizeRemoteSshConfig(settings.remoteWorker?.ssh),
      endpoint:
        typeof settings.remoteWorker?.endpoint === "string" &&
        settings.remoteWorker.endpoint.trim().length > 0
          ? settings.remoteWorker.endpoint.trim()
          : DEFAULT_REMOTE_WORKER_CONFIG.endpoint,
      token: typeof settings.remoteWorker?.token === "string" ? settings.remoteWorker.token.trim() : "",
      autoConnect:
        typeof settings.remoteWorker?.autoConnect === "boolean"
          ? settings.remoteWorker.autoConnect
          : true,
      rememberToken:
        typeof settings.remoteWorker?.rememberToken === "boolean"
          ? settings.remoteWorker.rememberToken
          : true,
    },
  };
  const write = writeStorageJsonResult(SETTINGS_STORAGE_KEY, serializeSettingsForStorage(normalized));
  if (!write.ok && !normalized.remoteWorker.rememberToken) {
    // Fail closed: if rewriting redacted settings failed (e.g. quota error),
    // remove the persisted settings entry so an older saved token cannot linger on disk.
    removeStorageValueResult(SETTINGS_STORAGE_KEY);
  }
  return {
    settings: normalized,
    storageOk: write.ok,
    storageError: write.errorMessage,
  };
}

export function saveSettings(settings: AppSettings): boolean {
  return saveSettingsResult(settings).storageOk;
}

export function updateSettings(patch: Partial<AppSettings>): SettingsMutationResult {
  const current = loadSettings();
  const next: AppSettings = {
    ...current,
    ...patch,
    compute: patch.compute ? { ...current.compute, ...patch.compute } : current.compute,
    remoteWorker: patch.remoteWorker
      ? { ...current.remoteWorker, ...patch.remoteWorker }
      : current.remoteWorker,
    language: "zh-CN",
  };
  return saveSettingsResult(next);
}

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AboutSponsor } from "./components/about/AboutSponsor.tsx";
import { IconArrowUpRight, IconShield, IconX } from "./components/icons/Icons.tsx";
import { CrackRunner } from "./components/crack/CrackRunner.tsx";
import { DropZone } from "./components/crack/DropZone.tsx";
import { HashInfoCard } from "./components/crack/HashInfoCard.tsx";
import { WordlistSourceTabs } from "./components/crack/WordlistSourceTabs.tsx";
import { AttackModePanel } from "./components/crack/AttackModePanel.tsx";
import { HistoryTable } from "./components/history/HistoryTable.tsx";
import { PageShell } from "./components/layout/PageShell.tsx";
import { SidebarNav } from "./components/layout/SidebarNav.tsx";
import { SettingsPage } from "./components/settings/SettingsPage.tsx";
import { WordlistTable } from "./components/wordlists/WordlistTable.tsx";
import { fetchRemoteVitals, probeRemoteWorker } from "./core/crack/remoteEngine.ts";
import {
  createRecoveryEngine,
  detectEngineKind,
  detectLocalHashcatStatus,
  resolveRecoveryEngine,
} from "./core/crack/tauriEngine.ts";
import type { RecoveryEngine } from "./core/crack/types.ts";
import {
  appendHistory,
  clearHistory,
  deleteHistoryRecord,
  loadInitialHistoryState,
  redactHistoryPasswords,
} from "./core/history.ts";
import { loadSettings, saveSettingsResult } from "./core/settings.ts";
import type {
  AppSettings,
  ClueRuleOptions,
  CrackProgress,
  CrackResult,
  CrackStatus,
  ArchiveInspection,
  EngineKind,
  AttackMode,
  AttackSpec,
  BruteForceConfig,
  LocalHashcatStatus,
  MaskAttackConfig,
  PageKey,
  RemoteWorkerState,
  RemoteWorkerVitals,
  RulesAttackConfig,
  WordlistRecord,
} from "./core/types.ts";
import {
  addUserWordlist,
  BUILTIN_WORDLISTS,
  dedupeCandidatesDetailed,
  deleteUserWordlist,
  estimateClues,
  generateClueCandidates,
  getBuiltinEntries,
  loadUserWordlists,
  parseWordlistFile,
  parseWordlistTextDetailed,
  truncatePasteInput,
  WORDLIST_MAX_LINES,
} from "./core/wordlist.ts";
import type { AddWordlistResult, StoredWordlist } from "./core/wordlist.ts";
import { inspectArchive } from "./core/archive.ts";
import { estimateAttackKeyspace, estimateBruteForce, estimateRules, parseMask } from "./core/crack/generators.ts";
import { APP_VERSION, checkForUpdates } from "./core/updateCheck.ts";
import type { UpdateCheckState } from "./core/updateCheck.ts";

const DEFAULT_MASK_CONFIG: MaskAttackConfig = { mask: "?l?l?l?d?d", custom1: "", custom2: "", custom3: "", custom4: "" };
const DEFAULT_BRUTE_CONFIG: BruteForceConfig = { digits: true, lower: true, upper: false, symbols: false, customChars: "", minLength: 1, maxLength: 4 };
const DEFAULT_RULES_CONFIG: RulesAttackConfig = { enabledRules: ["capitalize", "appendDigits", "appendYears"], includeOriginal: true };
const DEFAULT_CLUE_RULES: ClueRuleOptions = {
  caseVariants: true,
  numberSuffixes: true,
  leetSpeak: false,
  combineClues: true,
};

function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function initialProgress(total: number): CrackProgress {
  return {
    tried: 0,
    total,
    speed: 0,
    elapsedMs: 0,
    etaSeconds: null,
  };
}

function loadInitialPersistentState(): {
  settings: AppSettings;
  historyRecords: ReturnType<typeof loadInitialHistoryState>["records"];
  redactHistoryOnStartup: boolean;
} {
  const settings = loadSettings();
  const history = loadInitialHistoryState(settings.savePlaintextPassword);
  return {
    settings,
    historyRecords: history.records,
    redactHistoryOnStartup: history.redactHistoryOnStartup,
  };
}

export default function App() {
  const [initialPersistentState] = useState(loadInitialPersistentState);
  const [page, setPage] = useState<PageKey>("crack");
  const [settings, setSettings] = useState<AppSettings>(initialPersistentState.settings);
  const [historyRecords, setHistoryRecords] = useState(initialPersistentState.historyRecords);
  const [userWordlists, setUserWordlists] = useState<StoredWordlist[]>(() => loadUserWordlists());

  const [selectedArchive, setSelectedArchive] = useState<{ file: File; inspection: ArchiveInspection } | null>(null);
  const [archiveError, setArchiveError] = useState<string | null>(null);
  const [isInspecting, setIsInspecting] = useState(false);
  const [localStatus, setLocalStatus] = useState<LocalHashcatStatus | null>(null);
  const [remoteState, setRemoteState] = useState<RemoteWorkerState>({
    status: "disconnected",
    normalizedUrl: null,
    health: null,
    errorMessage: null,
    lastCheckedAt: null,
  });
  const [remoteVitals, setRemoteVitals] = useState<RemoteWorkerVitals | null>(null);
  const [runEngineKind, setRunEngineKind] = useState<EngineKind>(() => detectEngineKind());
  const [attackMode, setAttackMode] = useState<AttackMode>("dictionary");
  const [maskConfig, setMaskConfig] = useState<MaskAttackConfig>(DEFAULT_MASK_CONFIG);
  const [bruteConfig, setBruteConfig] = useState<BruteForceConfig>(DEFAULT_BRUTE_CONFIG);
  const [rulesConfig, setRulesConfig] = useState<RulesAttackConfig>(DEFAULT_RULES_CONFIG);
  const [crackStatus, setCrackStatus] = useState<CrackStatus>("idle");
  const [crackProgress, setCrackProgress] = useState<CrackProgress | null>(null);
  const [crackResult, setCrackResult] = useState<CrackResult | null>(null);

  const [selectedWordlistIds, setSelectedWordlistIds] = useState<Set<string>>(
    () => new Set(BUILTIN_WORDLISTS[0] ? [BUILTIN_WORDLISTS[0].id] : []),
  );
  const [pasteText, setPasteText] = useState("");
  const [pasteInputTruncated, setPasteInputTruncated] = useState(false);
  const [pasteEnabled, setPasteEnabled] = useState(false);
  const [clues, setClues] = useState<string[]>([]);
  const [clueRules, setClueRules] = useState<ClueRuleOptions>(DEFAULT_CLUE_RULES);
  const [cluesEnabled, setCluesEnabled] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [wordlistWarnings, setWordlistWarnings] = useState<string[]>([]);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [updateState, setUpdateState] = useState<UpdateCheckState>({
    status: "idle",
    currentVersion: APP_VERSION,
  });
  const [updateBannerDismissed, setUpdateBannerDismissed] = useState(false);

  const inspectionRevision = useRef(0);
  const remoteProbeSeq = useRef(0);
  const remoteVitalsSeq = useRef(0);
  const updateCheckSeq = useRef(0);
  const browserEngineRef = useRef<RecoveryEngine | null>(null);
  const tauriEngineRef = useRef<RecoveryEngine | null>(null);
  const remoteEngineRef = useRef<RecoveryEngine | null>(null);
  const activeRunEngineRef = useRef<RecoveryEngine | null>(null);
  const runActiveRef = useRef(false);
  const runRecordedRef = useRef(true);
  const activeRunMetaRef = useRef<{ fileName: string; encryptionLabel: string; attackMode: AttackMode; archiveFormat: ArchiveInspection["archiveFormat"] } | null>(null);
  const settingsRef = useRef(settings);

  const isRunActive = crackStatus === "running" || crackStatus === "paused";

  useEffect(() => {
    runActiveRef.current = isRunActive;
  }, [isRunActive]);

  const handleCheckUpdates = useCallback(async (silent = false) => {
    const seq = ++updateCheckSeq.current;
    if (!silent) {
      setUpdateState({ status: "checking", currentVersion: APP_VERSION });
      setUpdateBannerDismissed(false);
    }
    const result = await checkForUpdates({ currentVersion: APP_VERSION });
    if (seq !== updateCheckSeq.current) return;
    if (silent && result.status === "error") {
      // Keep silent startup checks unobtrusive when offline.
      return;
    }
    setUpdateState(result);
  }, []);

  useEffect(() => {
    if (!initialPersistentState.settings.checkUpdatesOnStartup) return;
    void handleCheckUpdates(true);
  }, [handleCheckUpdates, initialPersistentState.settings.checkUpdatesOnStartup]);

  useEffect(() => {
    if (!initialPersistentState.redactHistoryOnStartup) return;
    // Plaintext-saving was already disabled when the app started, so legacy
    // plaintext must not wait for a user action before being erased from the
    // persisted history array. In-memory state was redacted before first render;
    // this effect performs the durable rewrite and surfaces quota/permission failures.
    const redaction = redactHistoryPasswords();
    setHistoryRecords(redaction.records);
    if (!redaction.storageOk) reportStorageFailure("启动时历史明文密码移除", redaction.storageError);
  }, [initialPersistentState.redactHistoryOnStartup]);

  useEffect(() => {
    settingsRef.current = settings;
    document.documentElement.dataset.theme = settings.theme;
    const saved = saveSettingsResult(settings);
    if (!saved.storageOk) reportStorageFailure("设置保存", saved.storageError);
  }, [settings]);

  const refreshLocalGpuStatus = useCallback((force = false) => {
    void detectLocalHashcatStatus(force).then((status) => {
      setLocalStatus(status);
    });
  }, []);

  useEffect(() => {
    refreshLocalGpuStatus(false);
  }, [refreshLocalGpuStatus]);

  const probeConfiguredRemote = useCallback(async (endpoint: string, token: string) => {
    const seq = ++remoteProbeSeq.current;
    setRemoteState((prev) => ({
      ...prev,
      status: "connecting",
      errorMessage: null,
    }));
    const result = await probeRemoteWorker({ endpoint, token });
    if (seq !== remoteProbeSeq.current) return;
    if (result.ok) {
      setRemoteState({
        status: "connected",
        normalizedUrl: result.url,
        health: result.health,
        errorMessage: null,
        lastCheckedAt: Date.now(),
      });
    } else {
      setRemoteState({
        status: "error",
        normalizedUrl: result.url,
        health: null,
        errorMessage: result.error,
        lastCheckedAt: Date.now(),
      });
    }
  }, []);

  useEffect(() => {
    const { enabled, autoConnect, endpoint, token } = settings.remoteWorker;
    // Always invalidate any in-flight probe from earlier settings before branching.
    remoteProbeSeq.current += 1;
    if (!enabled || !endpoint.trim() || !token.trim()) {
      setRemoteState({
        status: "disconnected",
        normalizedUrl: null,
        health: null,
        errorMessage: null,
        lastCheckedAt: null,
      });
      return;
    }
    if (!autoConnect) {
      setRemoteState((prev) =>
        prev.status === "connecting"
          ? { ...prev, status: "disconnected" }
          : prev,
      );
      return;
    }
    const timer = window.setTimeout(() => {
      void probeConfiguredRemote(endpoint, token);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [
    settings.remoteWorker.enabled,
    settings.remoteWorker.autoConnect,
    settings.remoteWorker.endpoint,
    settings.remoteWorker.token,
    probeConfiguredRemote,
  ]);

  useEffect(() => {
    remoteVitalsSeq.current += 1;
    if (remoteState.status !== "connected" || !remoteState.normalizedUrl) {
      setRemoteVitals(null);
      return;
    }
    const endpoint = remoteState.normalizedUrl;
    const token = settings.remoteWorker.token;
    const seq = ++remoteVitalsSeq.current;
    let cancelled = false;

    const poll = async () => {
      const result = await fetchRemoteVitals({ endpoint, token });
      if (cancelled || seq !== remoteVitalsSeq.current) return;
      setRemoteVitals(result.ok ? result.vitals : null);
    };

    void poll();
    const timer = window.setInterval(() => {
      void poll();
    }, 2000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [remoteState.status, remoteState.normalizedUrl, settings.remoteWorker.token]);

  useEffect(() => {
    return () => {
      browserEngineRef.current?.dispose();
      browserEngineRef.current = null;
      tauriEngineRef.current?.dispose();
      tauriEngineRef.current = null;
      remoteEngineRef.current?.dispose();
      remoteEngineRef.current = null;
      activeRunEngineRef.current = null;
    };
  }, []);

  const wordlistRecords = useMemo<WordlistRecord[]>(
    () => [...BUILTIN_WORDLISTS, ...userWordlists],
    [userWordlists],
  );

  const pasteParse = useMemo(() => parseWordlistTextDetailed(pasteText), [pasteText]);
  const pasteCandidates = pasteParse.entries;
  const clueEstimate = useMemo(() => estimateClues(clues, clueRules), [clues, clueRules]);
  const activeClueCandidates = useMemo(
    () => (cluesEnabled && clues.length > 0 ? generateClueCandidates(clues, clueRules) : []),
    [clues, clueRules, cluesEnabled],
  );

  const selectedWordlistCandidateSources = useMemo<Array<Iterable<string>>>(() => {
    const sources: Array<Iterable<string>> = [];
    for (const id of selectedWordlistIds) {
      const builtinEntries = getBuiltinEntries(id);
      if (builtinEntries.length > 0) {
        sources.push(builtinEntries);
        continue;
      }
      const saved = userWordlists.find((list) => list.id === id);
      if (saved) sources.push(saved.entries);
    }
    return sources;
  }, [selectedWordlistIds, userWordlists]);

  const combinedCandidates = useMemo(
    () =>
      dedupeCandidatesDetailed(
        undefined,
        ...selectedWordlistCandidateSources,
        pasteEnabled ? pasteCandidates : [],
        activeClueCandidates,
      ),
    [selectedWordlistCandidateSources, pasteEnabled, pasteCandidates, activeClueCandidates],
  );
  const candidateEntries = combinedCandidates.entries;
  const attackSpec = useMemo<AttackSpec>(() => {
    if (attackMode === "mask") return { mode: "mask", config: maskConfig };
    if (attackMode === "bruteforce") return { mode: "bruteforce", config: bruteConfig };
    if (attackMode === "rules") return { mode: "rules", baseWords: candidateEntries, config: rulesConfig };
    return { mode: "dictionary", candidates: candidateEntries };
  }, [attackMode, maskConfig, bruteConfig, rulesConfig, candidateEntries]);
  const attackKeyspace = useMemo(() => estimateAttackKeyspace(attackSpec), [attackSpec]);
  const maskEstimate = useMemo(() => parseMask(maskConfig), [maskConfig]);
  const bruteEstimate = useMemo(() => estimateBruteForce(bruteConfig), [bruteConfig]);
  const rulesEstimateDetailed = useMemo(() => estimateRules(candidateEntries, rulesConfig), [candidateEntries, rulesConfig]);
  const activeKeyspaceLabel = attackMode === "dictionary" ? `${candidateEntries.length.toLocaleString("zh-CN")} 条` : attackKeyspace.toLocaleString("zh-CN");
  
  const pasteTruncationWarning = useMemo(() => {
    if (!pasteInputTruncated && !pasteParse.truncated) return null;
    const parts: string[] = [];
    if (pasteInputTruncated || pasteParse.byteTruncated) {
      parts.push("粘贴内容超过 5 MiB 浏览器安全上限，已仅保留前 5 MiB 内容");
    }
    if (pasteParse.lineTruncated) {
      parts.push(
        `粘贴词表超过 100,000 行上限，已保留前 ${pasteParse.acceptedLines.toLocaleString("zh-CN")} 条非空候选，忽略其余 ${pasteParse.omittedLines.toLocaleString("zh-CN")} 条`,
      );
    }
    return parts.join("；") + "。";
  }, [pasteInputTruncated, pasteParse]);

  const combinedTruncationWarning = combinedCandidates.truncated
    ? `合并后的候选池超过 ${combinedCandidates.capLimit.toLocaleString("zh-CN")} 条浏览器安全上限，已仅按来源顺序保留前 ${combinedCandidates.capLimit.toLocaleString("zh-CN")} 条去重候选，后续候选不会参与本次碰撞。`
    : null;

  const wordlistResourceNotice = useMemo(
    () => [...wordlistWarnings, pasteTruncationWarning, combinedTruncationWarning].filter(Boolean).join("；"),
    [wordlistWarnings, pasteTruncationWarning, combinedTruncationWarning],
  );

  function reportStorageFailure(operation: string, detail?: string): void {
    setStorageError(
      `${operation}未能写入浏览器本地存储，本次更改可能不会持久保存` +
        `${detail ? `（${detail}）` : ""}。请检查浏览器剩余存储空间、隐私模式或站点数据权限。`,
    );
  }

  function addWordlistWarning(message: string): void {
    setWordlistWarnings((previous) => (previous.includes(message) ? previous : [...previous, message]));
  }

  function getEngine(kind: EngineKind): RecoveryEngine {
    const ref =
      kind === "remote-hashcat"
        ? remoteEngineRef
        : kind === "tauri-hashcat"
          ? tauriEngineRef
          : browserEngineRef;
    if (!ref.current) ref.current = createRecoveryEngine(kind).engine;
    return ref.current;
  }

  function resetRunState(): void {
    setCrackStatus("idle");
    setCrackProgress(null);
    setCrackResult(null);
  }

  async function handleSelectFile(file: File): Promise<void> {
    if (runActiveRef.current) return;
    const revision = ++inspectionRevision.current;
    setArchiveError(null);
    setSelectedArchive(null);
    resetRunState();

    if (!/\.(zip|rar|7z)$/i.test(file.name)) {
      setIsInspecting(false);
      setArchiveError("暂不支持该格式；当前支持 ZIP、RAR5 与 7z。");
      return;
    }

    setIsInspecting(true);
    try {
      const inspection = await inspectArchive(file, file.name);
      if (revision !== inspectionRevision.current) return;
      setSelectedArchive({ file, inspection });
    } catch (error) {
      if (revision !== inspectionRevision.current) return;
      setArchiveError(error instanceof Error ? error.message : "无法读取压缩包文件。");
    } finally {
      if (revision === inspectionRevision.current) setIsInspecting(false);
    }
  }

  function toggleWordlistId(id: string): void {
    if (runActiveRef.current) return;
    setSelectedWordlistIds((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function commitSavedWordlist(result: AddWordlistResult | null): void {
    if (!result) return;
    setUserWordlists(result.lists);
    setSelectedWordlistIds((previous) => new Set(previous).add(result.record.id));
    if (result.inputTruncated) {
      addWordlistWarning(
        `词表超过 ${WORDLIST_MAX_LINES.toLocaleString("zh-CN")} 条上限，仅保存前 ${result.record.count.toLocaleString("zh-CN")} 条去重候选，忽略其余 ${result.omittedInputEntries.toLocaleString("zh-CN")} 条`,
      );
    }
    if (!result.storageOk) reportStorageFailure(`词表「${result.record.name}」保存`, result.storageError);
  }

  function savePasteWordlist(): void {
    if (runActiveRef.current) return;
    const entries = pasteCandidates;
    if (entries.length === 0) return;
    commitSavedWordlist(
      addUserWordlist({
        name: "粘贴词表",
        source: "paste",
        entries,
        description: "从破解页粘贴文本保存",
        dedupeByContent: true,
      }),
    );
  }

  function saveCluesWordlist(): void {
    if (runActiveRef.current || clues.length === 0) return;
    const entries = generateClueCandidates(clues, clueRules);
    if (entries.length === 0) return;
    const label = clues.slice(0, 3).join(" + ");
    commitSavedWordlist(
      addUserWordlist({
        name: `线索生成：${label}${clues.length > 3 ? "…" : ""}`,
        source: "clues",
        entries,
        description: "由线索与变换规则生成",
        dedupeByContent: true,
      }),
    );
  }

  async function handleImportFiles(fileList: FileList): Promise<void> {
    if (runActiveRef.current) return;
    const files = Array.from(fileList);
    if (files.length === 0) return;

    setIsImporting(true);
    setImportError(null);
    const errors: string[] = [];
    const warnings: string[] = [];
    const importedIds: string[] = [];
    let latestLists: StoredWordlist[] | null = null;

    try {
      for (const file of files) {
        if (!file.name.toLowerCase().endsWith(".txt")) {
          errors.push(`「${file.name}」不是 .txt 文件`);
          continue;
        }
        const parsed = await parseWordlistFile(file);
        if (parsed.rejected) {
          warnings.push(
            parsed.rejectionReason === "file-too-large"
              ? `「${file.name}」超过 5 MiB 单文件安全上限，已拒绝导入`
              : `「${file.name}」读取失败，未导入`,
          );
          continue;
        }
        if (parsed.lineTruncated) {
          warnings.push(
            `「${file.name}」超过 ${WORDLIST_MAX_LINES.toLocaleString("zh-CN")} 行上限，仅导入前 ${parsed.acceptedLines.toLocaleString("zh-CN")} 条非空候选，忽略其余 ${parsed.omittedLines.toLocaleString("zh-CN")} 条`,
          );
        }
        if (parsed.byteTruncated) {
          warnings.push(`「${file.name}」超过 5 MiB 解码安全上限，已仅读取前 5 MiB 内容`);
        }
        if (parsed.entries.length === 0) {
          errors.push(`「${file.name}」没有有效候选行`);
          continue;
        }
        const result = addUserWordlist({
          name: file.name.replace(/\.txt$/i, ""),
          source: "import",
          entries: parsed.entries,
          description: `导入自 ${file.name}`,
          dedupeByContent: true,
        });
        if (!result) {
          errors.push(`「${file.name}」没有有效候选行`);
          continue;
        }
        latestLists = result.lists;
        importedIds.push(result.record.id);
        if (result.inputTruncated) {
          warnings.push(
            `「${file.name}」保存时触发 ${WORDLIST_MAX_LINES.toLocaleString("zh-CN")} 条词表上限，已忽略其余 ${result.omittedInputEntries.toLocaleString("zh-CN")} 条`,
          );
        }
        if (!result.storageOk) reportStorageFailure(`词表「${file.name}」导入保存`, result.storageError);
      }
    } finally {
      setIsImporting(false);
    }

    if (runActiveRef.current) return;
    if (latestLists) setUserWordlists(latestLists);
    if (importedIds.length > 0) {
      setSelectedWordlistIds((previous) => {
        const next = new Set(previous);
        for (const id of importedIds) next.add(id);
        return next;
      });
    }
    setWordlistWarnings(warnings);
    setImportError(errors.length > 0 ? errors.join("；") : null);
  }

  function handleDeleteWordlist(id: string): void {
    if (runActiveRef.current) return;
    const mutation = deleteUserWordlist(id);
    setUserWordlists(mutation.lists);
    if (!mutation.storageOk) reportStorageFailure("词表删除", mutation.storageError);
    setSelectedWordlistIds((previous) => {
      if (!previous.has(id)) return previous;
      const next = new Set(previous);
      next.delete(id);
      return next;
    });
  }

  function recordRunCompletion(result: CrackResult): void {
    if (runRecordedRef.current) return;
    runRecordedRef.current = true;
    const meta = activeRunMetaRef.current;
    if (!meta) return;

    const password = result.status === "found" ? (result.password ?? null) : null;
    const historyMutation = appendHistory(
      {
        id: createId(),
        timestamp: Date.now(),
        fileName: meta.fileName,
        encryptionLabel: meta.encryptionLabel,
        status: result.status,
        password,
        passwordSaved: settingsRef.current.savePlaintextPassword && password !== null,
        attempts: result.tried,
        elapsedMs: result.elapsedMs,
        avgSpeed: result.avgSpeed,
        attackMode: meta.attackMode,
        archiveFormat: meta.archiveFormat,
      },
      settingsRef.current.savePlaintextPassword,
    );
    setHistoryRecords(historyMutation.records);
    if (!historyMutation.storageOk) reportStorageFailure("碰撞历史保存", historyMutation.storageError);
  }

  function completeRun(result: CrackResult): void {
    runActiveRef.current = false;
    setCrackResult(result);
    setCrackStatus(result.status);
    recordRunCompletion(result);
  }

  function autoSaveActiveSources(): void {
    if (pasteEnabled && pasteCandidates.length > 0) savePasteWordlist();
    if (cluesEnabled && activeClueCandidates.length > 0) saveCluesWordlist();
  }

  const remoteConnected =
    settings.remoteWorker.enabled &&
    remoteState.status === "connected" &&
    remoteState.health !== null;
  const remoteHashcatAvailable = remoteState.health?.hashcatAvailable === true;
  const remoteGpuAvailable = remoteState.health?.gpuAvailable === true;
  const localHashcatAvailable = localStatus?.available === true;
  const localGpuAvailable = localStatus?.gpuAvailable === true;
  const activeDefaultEngine = resolveRecoveryEngine({
    preference: settings.compute.enginePreference,
    localAvailable: localHashcatAvailable,
    remoteConnected,
    remoteHashcatAvailable,
    remoteGpuAvailable,
    localGpuAvailable,
    deviceMode: settings.compute.deviceMode,
    hash: null,
  }).kind;

  function startRun(): void {
    const hash = selectedArchive?.inspection.hash ?? null;
    const target = hash?.target;
    if (!selectedArchive || !hash || !target || attackKeyspace === 0n || runActiveRef.current || isImporting) return;

    const resolved = resolveRecoveryEngine({
      preference: settings.compute.enginePreference,
      localAvailable: localHashcatAvailable,
      remoteConnected,
      remoteHashcatAvailable,
      remoteGpuAvailable,
      localGpuAvailable,
      deviceMode: settings.compute.deviceMode,
      hash,
    });
    const engineKindForRun = resolved.kind;
    const engine = getEngine(engineKindForRun);
    activeRunEngineRef.current = engine;
    setRunEngineKind(engineKindForRun);

    autoSaveActiveSources();
    activeRunMetaRef.current = {
      fileName: selectedArchive.file.name,
      encryptionLabel: selectedArchive.inspection.primaryEncryptionLabel,
      attackMode,
      archiveFormat: selectedArchive.inspection.archiveFormat,
    };
    runRecordedRef.current = false;
    runActiveRef.current = true;
    setCrackResult(null);
    setCrackProgress(initialProgress(Number(attackKeyspace > BigInt(Number.MAX_SAFE_INTEGER) ? BigInt(Number.MAX_SAFE_INTEGER) : attackKeyspace)));
    setCrackStatus("running");

    engine.start({
      target,
      candidates: candidateEntries,
      attack: attackSpec,
      hashString: hash.hashString,
      hashcatMode: hash.hashcatMode,
      deviceMode: settings.compute.deviceMode,
      workloadProfile: settings.compute.workloadProfile,
      remoteEndpoint: settings.remoteWorker.endpoint,
      remoteToken: settings.remoteWorker.token,
      onProgress: (progress) => setCrackProgress(progress),
      onComplete: completeRun,
    });
  }

  function pauseRun(): void {
    if (!runActiveRef.current || crackStatus !== "running") return;
    activeRunEngineRef.current?.pause();
    if (!runActiveRef.current) return;
    setCrackProgress((previous) => (previous ? { ...previous, speed: 0, etaSeconds: null } : previous));
    setCrackStatus("paused");
  }

  function resumeRun(): void {
    if (!runActiveRef.current || crackStatus !== "paused") return;
    activeRunEngineRef.current?.resume();
    if (!runActiveRef.current) return;
    setCrackStatus("running");
  }

  function cancelRun(): void {
    if (!isRunActive) return;
    activeRunEngineRef.current?.cancel();
  }

  let startDisabledReason: string | undefined;
  if (isRunActive) {
    startDisabledReason = "碰撞正在运行或已暂停。";
  } else if (!selectedArchive) {
    startDisabledReason = "请先选择一个有效的加密压缩包。";
  } else if (!selectedArchive.inspection.crackable) {
    startDisabledReason = selectedArchive.inspection.unrecoverableReason ?? "该压缩包无法提取可碰撞哈希。";
  } else if (attackKeyspace === 0n) {
    startDisabledReason = "请配置一个非空候选空间。";
  } else if (isImporting) {
    startDisabledReason = "正在导入词表，请稍候。";
  }

  const canStart =
    !isRunActive &&
    !isImporting &&
    selectedArchive !== null &&
    selectedArchive.inspection.crackable &&
    attackKeyspace > 0n;

  const selectedHash = selectedArchive?.inspection.hash ?? null;
  const prospectiveResolution = resolveRecoveryEngine({
    preference: settings.compute.enginePreference,
    localAvailable: localHashcatAvailable,
    remoteConnected,
    remoteHashcatAvailable,
    remoteGpuAvailable,
    localGpuAvailable,
    deviceMode: settings.compute.deviceMode,
    hash: selectedHash,
  });
  const runnerEngineKind = crackStatus === "idle" && crackResult === null ? prospectiveResolution.kind : runEngineKind;

  const activeGpuSummary = useMemo(() => {
    if (runnerEngineKind === "remote-hashcat") {
      const gpus = remoteState.health?.devices.filter((d) => d.type === "gpu") ?? [];
      return gpus.length > 0 ? gpus.map((g) => g.name).join(" + ") : null;
    }
    if (runnerEngineKind === "tauri-hashcat") {
      const gpus = localStatus?.devices.filter((d) => d.type === "gpu") ?? [];
      return gpus.length > 0 ? gpus.map((g) => g.name).join(" + ") : null;
    }
    return null;
  }, [runnerEngineKind, remoteState.health, localStatus]);

  function clearAllHistory(): void {
    const removal = clearHistory();
    setHistoryRecords([]);
    if (!removal.ok) reportStorageFailure("历史记录清空", removal.errorMessage);
  }

  function handleDeleteHistoryRecord(id: string): void {
    const mutation = deleteHistoryRecord(id, settingsRef.current.savePlaintextPassword);
    setHistoryRecords(mutation.records);
    if (!mutation.storageOk) reportStorageFailure("历史记录删除", mutation.storageError);
  }

  function handleUpdateSettings(patch: Partial<AppSettings>): void {
    const turningOffPlaintext =
      patch.savePlaintextPassword === false && settingsRef.current.savePlaintextPassword !== false;
    if (turningOffPlaintext) {
      // Redact durable history in the same user action. Waiting for a future
      // write would leave previously recovered plaintext on disk indefinitely.
      const redaction = redactHistoryPasswords();
      setHistoryRecords(redaction.records);
      if (!redaction.storageOk) reportStorageFailure("历史明文密码移除", redaction.storageError);
    }
    setSettings((previous) => ({
      ...previous,
      ...patch,
      compute: patch.compute ? { ...previous.compute, ...patch.compute } : previous.compute,
      remoteWorker: patch.remoteWorker
        ? { ...previous.remoteWorker, ...patch.remoteWorker }
        : previous.remoteWorker,
      language: "zh-CN",
    }));
  }

  return (
    <div className="app-shell">
      <SidebarNav
        activePage={page}
        onSelectPage={setPage}
        historyCount={historyRecords.length}
        wordlistCount={wordlistRecords.length}
        isCrackActive={isRunActive}
        engineKind={activeDefaultEngine}
        remoteConnected={remoteConnected && remoteHashcatAvailable}
        gpuAvailable={Boolean(localStatus?.gpuAvailable || (remoteHashcatAvailable && remoteGpuAvailable))}
        updateState={updateState}
      />

      <main className="main-content">
        {updateState.status === "update-available" && !updateBannerDismissed && (
          <div className="update-banner" role="status">
            <div className="update-banner-text">
              <span className="update-dot" aria-hidden="true" />
              <span>
                发现新版本 <strong className="mono">v{updateState.latestVersion}</strong>
                <span className="update-banner-sub">（当前 v{updateState.currentVersion}）</span>
              </span>
            </div>
            <div className="update-banner-actions">
              <a
                href={updateState.releaseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-sm"
              >
                前往下载
                <IconArrowUpRight size={13} />
              </a>
              <button
                type="button"
                className="btn btn-ghost btn-sm btn-icon"
                aria-label="关闭更新提示"
                onClick={() => setUpdateBannerDismissed(true)}
              >
                <IconX size={14} />
              </button>
            </div>
          </div>
        )}

        {storageError && (
          <section className="notice error-notice" role="alert" style={{ marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
              <div>
                <strong>本地存储写入失败</strong>
                <p>{storageError}</p>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                aria-label="关闭本地存储错误提示"
                onClick={() => setStorageError(null)}
              >
                知道了
              </button>
            </div>
          </section>
        )}

        <div hidden={page !== "crack"}>
          <PageShell
            id="crack-title"
            title="破解"
            action={
              <span className="privacy-chip">
                <IconShield size={13} />
                <span>仅在本地处理</span>
              </span>
            }
          >
            <DropZone
              selectedFile={
                selectedArchive
                  ? {
                      name: selectedArchive.file.name,
                      size: selectedArchive.file.size,
                      encryptionLabel: selectedArchive.inspection.primaryEncryptionLabel,
                      archiveFormat: selectedArchive.inspection.archiveFormat,
                    }
                  : null
              }
              isInspecting={isInspecting}
              disabled={isRunActive}
              onSelectFile={(file) => void handleSelectFile(file)}
            />

            {archiveError && (
              <section className="notice error-notice" role="alert">
                <strong>检查失败</strong>
                <p>{archiveError}</p>
              </section>
            )}

            {selectedArchive && (
              <HashInfoCard fileName={selectedArchive.file.name} inspection={selectedArchive.inspection} attackMode={attackMode} maskPattern={maskConfig.mask} maskConfig={maskConfig} bruteConfig={bruteConfig} rulesConfig={rulesConfig} />
            )}

            {selectedArchive?.inspection.crackable && (
              <>
                <AttackModePanel
                  mode={attackMode}
                  disabled={isRunActive}
                  dictionaryPanel={<WordlistSourceTabs
                    embedded
                    wordlists={wordlistRecords}
                    selectedWordlistIds={selectedWordlistIds}
                    pasteText={pasteText}
                    pasteLineCount={pasteCandidates.length}
                    pasteEnabled={pasteEnabled}
                    clues={clues}
                    clueRules={clueRules}
                    cluesEnabled={cluesEnabled}
                    clueEstimate={clueEstimate}
                    totalUniqueCandidates={candidateEntries.length}
                    isImporting={isImporting}
                    importError={importError}
                    resourceNotice={wordlistResourceNotice || null}
                    disabled={isRunActive}
                    onImportFiles={(files) => void handleImportFiles(files)}
                    onToggleWordlistId={toggleWordlistId}
                    onDeleteWordlist={handleDeleteWordlist}
                    onPasteTextChange={(value) => {
                      if (runActiveRef.current) return;
                      const bounded = truncatePasteInput(value);
                      setPasteInputTruncated(bounded.truncated);
                      setPasteText(bounded.text);
                    }}
                    onTogglePasteEnabled={(enabled) => { if (!runActiveRef.current) setPasteEnabled(enabled); }}
                    onSavePasteWordlist={savePasteWordlist}
                    onCluesChange={(nextClues) => { if (!runActiveRef.current) setClues(nextClues); }}
                    onClueRulesChange={(rules) => { if (!runActiveRef.current) setClueRules(rules); }}
                    onToggleCluesEnabled={(enabled) => { if (!runActiveRef.current) setCluesEnabled(enabled); }}
                    onSaveCluesWordlist={saveCluesWordlist}
                  />}
                  dictionaryCount={candidateEntries.length}
                  maskConfig={maskConfig}
                  maskKeyspace={maskEstimate.keyspace}
                  maskError={maskEstimate.error}
                  maskPreview={maskEstimate.preview}
                  onMaskConfigChange={(config) => { if (!runActiveRef.current) setMaskConfig(config); }}
                  bruteConfig={bruteConfig}
                  bruteCharsetSize={bruteEstimate.charsetSize}
                  bruteKeyspace={bruteEstimate.keyspace}
                  brutePreview={bruteEstimate.preview}
                  onBruteConfigChange={(config) => { if (!runActiveRef.current) setBruteConfig(config); }}
                  rulesConfig={rulesConfig}
                  rulesEstimatedTotal={rulesEstimateDetailed.estimatedTotal}
                  rulesPreviewRows={rulesEstimateDetailed.previewRows}
                  onRulesConfigChange={(config) => { if (!runActiveRef.current) setRulesConfig(config); }}
                  activeKeyspaceLabel={activeKeyspaceLabel}
                  onModeChange={(mode) => {
                    if (runActiveRef.current) return;
                    setAttackMode(mode);
                    resetRunState();
                  }}
                />

                <CrackRunner
                  status={crackStatus}
                  canStart={canStart}
                  disabledReason={startDisabledReason}
                  candidateCount={Number(attackKeyspace > BigInt(Number.MAX_SAFE_INTEGER) ? BigInt(Number.MAX_SAFE_INTEGER) : attackKeyspace)}
                  candidateCountLabel={activeKeyspaceLabel}
                  attackMode={attackMode}
                  engineKind={runnerEngineKind}
                  deviceMode={settings.compute.deviceMode}
                  gpuSummary={activeGpuSummary}
                  engineFallbackReason={prospectiveResolution.fallbackReason ?? null}
                  progress={crackProgress}
                  result={crackResult}
                  savePlaintextPassword={settings.savePlaintextPassword}
                  onStart={startRun}
                  onPause={pauseRun}
                  onResume={resumeRun}
                  onCancel={cancelRun}
                  onOpenSettings={() => setPage("settings")}
                />
              </>
            )}
          </PageShell>
        </div>

        {page === "history" && (
          <HistoryTable
            records={historyRecords}
            savePlaintextPassword={settings.savePlaintextPassword}
            onDeleteOne={handleDeleteHistoryRecord}
            onClearAll={clearAllHistory}
            onGoToCrack={() => setPage("crack")}
          />
        )}

        {page === "wordlists" && (
          <WordlistTable
            wordlists={wordlistRecords}
            disabled={isRunActive}
            onDeleteWordlist={handleDeleteWordlist}
            onGoToCrack={() => setPage("crack")}
            onImportFiles={(files) => void handleImportFiles(files)}
          />
        )}

        {page === "about" && (
          <AboutSponsor
            updateState={updateState}
            onCheckUpdates={() => void handleCheckUpdates(false)}
          />
        )}

        {page === "settings" && (
          <SettingsPage
            engineKind={activeDefaultEngine}
            localStatus={localStatus}
            remoteState={remoteState}
            remoteVitals={remoteVitals}
            updateState={updateState}
            settings={settings}
            historyCount={historyRecords.length}
            onUpdateSettings={handleUpdateSettings}
            onClearHistory={clearAllHistory}
            onTestRemoteConnection={() =>
              void probeConfiguredRemote(settings.remoteWorker.endpoint, settings.remoteWorker.token)
            }
            onRefreshLocalGpu={() => refreshLocalGpuStatus(true)}
            onCheckUpdates={() => void handleCheckUpdates(false)}
          />
        )}
      </main>
    </div>
  );
}

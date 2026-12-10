import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { AboutSponsor } from "./components/about/AboutSponsor.tsx";
import { IconArchive, IconArrowUpRight, IconX } from "./components/icons/Icons.tsx";
import { CrackRunner } from "./components/crack/CrackRunner.tsx";
import { DropZone } from "./components/crack/DropZone.tsx";
import { HashInfoCard } from "./components/crack/HashInfoCard.tsx";
import { SimpleModeView } from "./components/crack/SimpleModeView.tsx";
import type { SimpleChoice, SimpleLengthHint } from "./components/crack/SimpleModeView.tsx";
import { WordlistSourceTabs } from "./components/crack/WordlistSourceTabs.tsx";
import { AttackModePanel } from "./components/crack/AttackModePanel.tsx";
import { SevenZipKeyTablePanel } from "./components/crack/AttackModes/SevenZipKeyTablePanel.tsx";
import { ZipKnownPlaintextPanel } from "./components/crack/AttackModes/ZipKnownPlaintextPanel.tsx";
import { HistoryTable } from "./components/history/HistoryTable.tsx";
import { PageShell } from "./components/layout/PageShell.tsx";
import { SidebarNav } from "./components/layout/SidebarNav.tsx";
import { TopHeader } from "./components/layout/TopHeader.tsx";
import { SettingsPage } from "./components/settings/SettingsPage.tsx";
import { WordlistTable } from "./components/wordlists/WordlistTable.tsx";
import { formatBigCount } from "./components/format.ts";
import {
  buildCheckpointKey,
  buildHashKey,
  clearHashMemory,
  computeUntestedBruteMinLength,
  deleteCheckpoint,
  getCheckpoint,
  getTestedRecordsForHash,
  recordTestedHashRun,
  saveCheckpoint,
} from "./core/checkpoint.ts";
import {
  buildAutoPipelineStages,
  buildInstantProbeCandidates,
  compileVisualBlocks,
  VISUAL_BLOCK_PRESETS,
} from "./core/crack/autoPipeline.ts";
import type { AutoPipelineStage, VisualFormatBlock } from "./core/crack/autoPipeline.ts";
import { iteratePatternCandidates } from "./core/crack/pattern.ts";
import { fetchRemoteVitals, probeRemoteWorker } from "./core/crack/remoteEngine.ts";
import {
  connectRemoteSsh,
  disconnectRemoteSsh,
  isTauriDesktop,
} from "./core/crack/sshClient.ts";
import {
  createRecoveryEngine,
  detectEngineKind,
  detectLocalHashcatStatus,
  resolveRecoveryEngine,
} from "./core/crack/tauriEngine.ts";
import type { RecoveryEngine } from "./core/crack/types.ts";
import { oneClickExtractArchive } from "./core/extract.ts";
import {
  appendHistory,
  clearHistory,
  deleteHistoryRecord,
  loadInitialHistoryState,
  redactHistoryPasswords,
} from "./core/history.ts";
import { DEFAULT_REMOTE_SSH_CONFIG, loadSettings, saveSettingsResult } from "./core/settings.ts";
import { DEFAULT_SMART_CLUES_CONFIG, generateSmartClues } from "./core/smartClues.ts";
import type {
  AppSettings,
  ArchiveInspection,
  AttackMode,
  AttackSpec,
  BruteForceConfig,
  ClueRuleOptions,
  CrackProgress,
  CrackResult,
  CrackStatus,
  EngineKind,
  LocalHashcatStatus,
  MaskAttackConfig,
  PageKey,
  RemoteWorkerState,
  RemoteWorkerVitals,
  RulesAttackConfig,
  SmartCluesConfig,
  UiAttackTab,
  UiExperienceMode,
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
import {
  estimateAttackKeyspace,
  estimateBruteForce,
  estimateRules,
  parseMask,
} from "./core/crack/generators.ts";
import { APP_VERSION, checkForUpdates } from "./core/updateCheck.ts";
import type { UpdateCheckState } from "./core/updateCheck.ts";

const DEFAULT_MASK_CONFIG: MaskAttackConfig = {
  mask: "?d?d?d?d?d?d",
  custom1: "",
  custom2: "",
  custom3: "",
  custom4: "",
};
const DEFAULT_BRUTE_CONFIG: BruteForceConfig = {
  digits: true,
  lower: false,
  upper: false,
  symbols: false,
  customChars: "",
  minLength: 1,
  maxLength: 6,
};
const DEFAULT_RULES_CONFIG: RulesAttackConfig = {
  enabledRules: ["capitalize", "appendDigits", "appendYears", "appendSymbols"],
  includeOriginal: true,
};
const DEFAULT_CLUE_RULES: ClueRuleOptions = {
  caseVariants: true,
  numberSuffixes: true,
  leetSpeak: false,
  combineClues: true,
};

const INSTANT_PROBE_TIMEOUT_MS = 3000;
const BLOCK_PATTERN_MATERIALIZE_CAP = 200_000;

function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function initialProgress(total: number, tried = 0): CrackProgress {
  return {
    tried,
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

function filterByLengthHint(candidates: readonly string[], hint: SimpleLengthHint): string[] {
  if (hint === "any") return [...candidates];
  return candidates.filter((c) => {
    const len = Array.from(c).length;
    if (hint === "short") return len <= 6;
    if (hint === "medium") return len >= 6 && len <= 10;
    return len >= 10;
  });
}

export default function App() {
  const [initialPersistentState] = useState(loadInitialPersistentState);
  const [page, setPage] = useState<PageKey>("crack");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [settings, setSettings] = useState<AppSettings>(initialPersistentState.settings);
  const [historyRecords, setHistoryRecords] = useState(initialPersistentState.historyRecords);
  const [userWordlists, setUserWordlists] = useState<StoredWordlist[]>(() => loadUserWordlists());

  const [selectedArchive, setSelectedArchive] = useState<{
    file: File;
    inspection: ArchiveInspection;
    nativePath?: string | null;
  } | null>(null);
  const [archiveError, setArchiveError] = useState<string | null>(null);
  const [isInspecting, setIsInspecting] = useState(false);
  const [isGlobalDragging, setIsGlobalDragging] = useState(false);
  const [isInstantProbing, setIsInstantProbing] = useState(false);
  const [instantProbeSkipped, setInstantProbeSkipped] = useState(false);
  const [extractState, setExtractState] = useState<{
    status: "idle" | "extracting" | "done" | "error";
    message?: string;
  }>({ status: "idle" });

  const [localStatus, setLocalStatus] = useState<LocalHashcatStatus | null>(null);
  const [remoteState, setRemoteState] = useState<RemoteWorkerState>({
    status: "disconnected",
    normalizedUrl: null,
    health: null,
    errorMessage: null,
    lastCheckedAt: null,
  });
  const [remoteVitals, setRemoteVitals] = useState<RemoteWorkerVitals | null>(null);
  const [sshPassword, setSshPassword] = useState("");
  const [activeRemoteSession, setActiveRemoteSession] = useState<{ endpoint: string; token: string } | null>(null);
  const [runEngineKind, setRunEngineKind] = useState<EngineKind>(() => detectEngineKind());

  // Simple Mode state
  const [simpleChoice, setSimpleChoice] = useState<SimpleChoice>("auto");
  const [simpleLengthHint, setSimpleLengthHint] = useState<SimpleLengthHint>("any");
  const [activeAutoStageIndex, setActiveAutoStageIndex] = useState(0);

  // Visual Format Block Builder (shared cleanly by Simple Mode 'format' & Pro Mode 'mask')
  const [visualBlocks, setVisualBlocks] = useState<VisualFormatBlock[]>(() =>
    VISUAL_BLOCK_PRESETS[2].blocks.map((b, i) => ({ ...b, id: `init-${i}` })),
  );
  const [useRawMaskSyntax, setUseRawMaskSyntax] = useState(false);

  // Pro Mode 5-tab order: bruteforce -> dictionary -> smart -> mask -> special
  const [uiTab, setUiTab] = useState<UiAttackTab>("bruteforce");
  const [specialSubTool, setSpecialSubTool] = useState<"7z-table" | "zip-kpa">("7z-table");
  const [dictionaryRulesEnabled, setDictionaryRulesEnabled] = useState(false);
  const [smartCluesConfig, setSmartCluesConfig] = useState<SmartCluesConfig>(DEFAULT_SMART_CLUES_CONFIG);
  const [maskConfig, setMaskConfig] = useState<MaskAttackConfig>(DEFAULT_MASK_CONFIG);
  const [bruteConfig, setBruteConfig] = useState<BruteForceConfig>(DEFAULT_BRUTE_CONFIG);
  const [rulesConfig, setRulesConfig] = useState<RulesAttackConfig>(DEFAULT_RULES_CONFIG);
  const [crackStatus, setCrackStatus] = useState<CrackStatus>("idle");
  const [crackProgress, setCrackProgress] = useState<CrackProgress | null>(null);
  const [crackResult, setCrackResult] = useState<CrackResult | null>(null);
  const [checkpointRevision, setCheckpointRevision] = useState(0);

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
  const dragDepthRef = useRef(0);
  const lastCheckpointSaveRef = useRef(0);
  const instantProbeTimerRef = useRef<number | null>(null);
  const instantProbeEngineRef = useRef<RecoveryEngine | null>(null);
  const instantProbeActiveRef = useRef(false);
  const autoRelayQueueRef = useRef<{
    stages: AutoPipelineStage[];
    currentIndex: number;
    hashKey: string;
    fileName: string;
    encryptionLabel: string;
    archiveFormat: ArchiveInspection["archiveFormat"];
    target: NonNullable<ArchiveInspection["hash"]>["target"];
    hashString: string | null;
    hashcatMode: number;
    engineKind: EngineKind;
  } | null>(null);

  const browserEngineRef = useRef<RecoveryEngine | null>(null);
  const tauriEngineRef = useRef<RecoveryEngine | null>(null);
  const remoteEngineRef = useRef<RecoveryEngine | null>(null);
  const activeRunEngineRef = useRef<RecoveryEngine | null>(null);
  const runActiveRef = useRef(false);
  const runRecordedRef = useRef(true);
  const activeRunMetaRef = useRef<{
    fileName: string;
    encryptionLabel: string;
    attackMode: AttackMode;
    uiTab: UiAttackTab;
    archiveFormat: ArchiveInspection["archiveFormat"];
    hashKey: string;
    checkpointKey: string;
    summary: string;
    engineKind: EngineKind;
    sessionId: string;
    bruteCharset?: string;
    bruteMinLength?: number;
    bruteMaxLength?: number;
    autoStageId?: string;
  } | null>(null);
  const settingsRef = useRef(settings);

  const isSimpleMode = settings.uiMode !== "pro";
  const isRunActive = crackStatus === "running" || crackStatus === "paused";

  useEffect(() => {
    runActiveRef.current = isRunActive;
  }, [isRunActive]);

  // Intercept external links inside Tauri desktop WebView so sponsor / GitHub / release links open in the OS browser.
  useEffect(() => {
    if (!isTauriDesktop()) return;
    const onDocumentClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute("href")?.trim();
      if (!href || !(href.startsWith("https://") || href.startsWith("http://"))) return;
      event.preventDefault();
      void invoke("open_external_url", { url: href }).catch(() => {
        window.open(href, "_blank", "noopener,noreferrer");
      });
    };
    document.addEventListener("click", onDocumentClick);
    return () => document.removeEventListener("click", onDocumentClick);
  }, []);

  const handleCheckUpdates = useCallback(async (silent = false) => {
    const seq = ++updateCheckSeq.current;
    if (!silent) {
      setUpdateState({ status: "checking", currentVersion: APP_VERSION });
      setUpdateBannerDismissed(false);
    }
    const result = await checkForUpdates({ currentVersion: APP_VERSION });
    if (seq !== updateCheckSeq.current) return;
    if (silent && result.status === "error") return;
    setUpdateState(result);
  }, []);

  useEffect(() => {
    if (!initialPersistentState.settings.checkUpdatesOnStartup) return;
    void handleCheckUpdates(true);
  }, [handleCheckUpdates, initialPersistentState.settings.checkUpdatesOnStartup]);

  useEffect(() => {
    if (!initialPersistentState.redactHistoryOnStartup) return;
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

  const handleConnectRemote = useCallback(async () => {
    const rw = settingsRef.current.remoteWorker;
    const connMode = rw.connectionMode ?? "ssh";
    if (connMode === "direct") {
      setActiveRemoteSession(null);
      await probeConfiguredRemote(rw.endpoint, rw.token);
      return;
    }

    const ssh = rw.ssh ?? DEFAULT_REMOTE_SSH_CONFIG;
    if (!ssh.host.trim()) {
      setRemoteState({
        status: "error",
        normalizedUrl: null,
        health: null,
        errorMessage: "请先输入远程服务器 IP 或域名。",
        lastCheckedAt: Date.now(),
      });
      return;
    }

    const seq = ++remoteProbeSeq.current;
    setRemoteState({
      status: "connecting",
      normalizedUrl: null,
      health: null,
      errorMessage: null,
      lastCheckedAt: null,
    });

    try {
      const info = await connectRemoteSsh({
        host: ssh.host.trim(),
        port: ssh.port,
        username: ssh.username.trim() || "root",
        authType: ssh.authType,
        password: sshPassword,
        keyPath: ssh.keyPath.trim() || undefined,
        remotePort: ssh.remotePort,
        token: rw.token.trim() || undefined,
        autoBootstrap: ssh.autoBootstrap,
      });
      if (seq !== remoteProbeSeq.current) return;
      setActiveRemoteSession({ endpoint: info.localEndpoint, token: info.token });
      await probeConfiguredRemote(info.localEndpoint, info.token);
    } catch (error) {
      if (seq !== remoteProbeSeq.current) return;
      setActiveRemoteSession(null);
      setRemoteState({
        status: "error",
        normalizedUrl: null,
        health: null,
        errorMessage: error instanceof Error ? error.message : String(error),
        lastCheckedAt: Date.now(),
      });
    }
  }, [probeConfiguredRemote, sshPassword]);

  const handleDisconnectRemote = useCallback(() => {
    remoteProbeSeq.current += 1;
    setActiveRemoteSession(null);
    setRemoteVitals(null);
    setRemoteState({
      status: "disconnected",
      normalizedUrl: null,
      health: null,
      errorMessage: null,
      lastCheckedAt: null,
    });
    void disconnectRemoteSsh();
  }, []);

  useEffect(() => {
    const { enabled, autoConnect, endpoint, token, connectionMode } = settings.remoteWorker;
    if ((connectionMode ?? "ssh") === "ssh") {
      if (!enabled) {
        setActiveRemoteSession(null);
        setRemoteState({
          status: "disconnected",
          normalizedUrl: null,
          health: null,
          errorMessage: null,
          lastCheckedAt: null,
        });
      }
      return;
    }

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
        prev.status === "connecting" ? { ...prev, status: "disconnected" } : prev,
      );
      return;
    }
    const timer = window.setTimeout(() => {
      void probeConfiguredRemote(endpoint, token);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [
    settings.remoteWorker.enabled,
    settings.remoteWorker.connectionMode,
    settings.remoteWorker.autoConnect,
    settings.remoteWorker.endpoint,
    settings.remoteWorker.token,
    probeConfiguredRemote,
  ]);

  const effectiveRemoteEndpoint = activeRemoteSession?.endpoint ?? settings.remoteWorker.endpoint;
  const effectiveRemoteToken = activeRemoteSession?.token ?? settings.remoteWorker.token;

  useEffect(() => {
    remoteVitalsSeq.current += 1;
    if (remoteState.status !== "connected" || !remoteState.normalizedUrl) {
      setRemoteVitals(null);
      return;
    }
    const endpoint = remoteState.normalizedUrl;
    const token = effectiveRemoteToken;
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
  }, [remoteState.status, remoteState.normalizedUrl, effectiveRemoteToken]);

  const stopInstantProbe = useCallback(() => {
    instantProbeActiveRef.current = false;
    if (instantProbeTimerRef.current !== null) {
      window.clearTimeout(instantProbeTimerRef.current);
      instantProbeTimerRef.current = null;
    }
    instantProbeEngineRef.current?.cancel();
    instantProbeEngineRef.current?.dispose();
    instantProbeEngineRef.current = null;
    setIsInstantProbing(false);
  }, []);

  useEffect(() => {
    return () => {
      stopInstantProbe();
      browserEngineRef.current?.dispose();
      browserEngineRef.current = null;
      tauriEngineRef.current?.dispose();
      tauriEngineRef.current = null;
      remoteEngineRef.current?.dispose();
      remoteEngineRef.current = null;
      activeRunEngineRef.current = null;
      void disconnectRemoteSsh();
    };
  }, [stopInstantProbe]);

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

  const rawSmartCluesResult = useMemo(
    () => generateSmartClues(smartCluesConfig),
    [smartCluesConfig],
  );

  const simpleFilteredSmartResult = useMemo(() => {
    if (!isSimpleMode || simpleLengthHint === "any") return rawSmartCluesResult;
    const filtered = filterByLengthHint(rawSmartCluesResult.candidates, simpleLengthHint);
    return {
      ...rawSmartCluesResult,
      candidates: filtered,
      totalCount: filtered.length,
      preview: filtered.slice(0, 14),
    };
  }, [isSimpleMode, simpleLengthHint, rawSmartCluesResult]);

  const compiledBlocks = useMemo(() => compileVisualBlocks(visualBlocks), [visualBlocks]);

  const autoStages = useMemo<AutoPipelineStage[]>(
    () => (selectedArchive ? buildAutoPipelineStages(selectedArchive.file.name) : []),
    [selectedArchive],
  );

  // Stable hash key so the app remembers everything tested against the SAME archive hash.
  const currentHashKey = useMemo(() => {
    if (!selectedArchive) return "";
    const hash = selectedArchive.inspection.hash;
    if (hash?.hashString) return buildHashKey(hash.hashString);
    return buildHashKey(
      `${selectedArchive.inspection.archiveFormat}|${selectedArchive.file.size}|${hash?.targetEntryName ?? selectedArchive.file.name}|${hash?.targetEntrySize ?? 0}`,
    );
  }, [selectedArchive]);

  const testedRecords = useMemo(
    () => (currentHashKey ? getTestedRecordsForHash(currentHashKey) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentHashKey, checkpointRevision],
  );

  const completedAutoStageIds = useMemo(() => {
    const set = new Set<string>();
    for (const rec of testedRecords) {
      if (rec.status === "exhausted") {
        for (const stage of autoStages) {
          if (rec.id.endsWith(stage.id) || rec.summary === stage.title) {
            set.add(stage.id);
          }
        }
      }
    }
    return set;
  }, [testedRecords, autoStages]);

  const maskEstimate = useMemo(() => parseMask(maskConfig), [maskConfig]);
  const bruteEstimate = useMemo(() => estimateBruteForce(bruteConfig), [bruteConfig]);
  const rulesEstimateDetailed = useMemo(
    () => estimateRules(candidateEntries, rulesConfig),
    [candidateEntries, rulesConfig],
  );

  const bruteAutoSkip = useMemo(() => {
    if (isSimpleMode || uiTab !== "bruteforce" || !bruteEstimate.charset || bruteEstimate.error) {
      return { effectiveMin: bruteConfig.minLength, skippedCount: 0n, allCovered: false };
    }
    return computeUntestedBruteMinLength(
      testedRecords,
      bruteEstimate.charset,
      bruteConfig.minLength,
      bruteConfig.maxLength,
    );
  }, [isSimpleMode, uiTab, bruteEstimate.charset, bruteEstimate.error, testedRecords, bruteConfig.minLength, bruteConfig.maxLength]);

  const effectiveBruteConfig = useMemo<BruteForceConfig>(() => {
    if (bruteAutoSkip.allCovered || bruteAutoSkip.effectiveMin === bruteConfig.minLength) {
      return bruteConfig;
    }
    return { ...bruteConfig, minLength: bruteAutoSkip.effectiveMin };
  }, [bruteConfig, bruteAutoSkip]);

  // Build materialized AttackSpec for Visual Block Builder (uses native Hashcat mask when possible!)
  const visualBlockAttackSpec = useMemo<AttackSpec>(() => {
    if (compiledBlocks.maskConfig) {
      return { mode: "mask", config: compiledBlocks.maskConfig };
    }
    if (compiledBlocks.patternConfig && !compiledBlocks.error) {
      const candidates: string[] = [];
      for (const c of iteratePatternCandidates(compiledBlocks.patternConfig)) {
        candidates.push(c);
        if (candidates.length >= BLOCK_PATTERN_MATERIALIZE_CAP) break;
      }
      return { mode: "dictionary", candidates };
    }
    return { mode: "dictionary", candidates: [] };
  }, [compiledBlocks]);

  const effectiveAttackMode: AttackMode = useMemo(() => {
    if (isSimpleMode) {
      if (simpleChoice === "auto") {
        const nextStage = autoStages.find((s) => !completedAutoStageIds.has(s.id)) ?? autoStages[0];
        return nextStage?.attack.mode ?? "dictionary";
      }
      if (simpleChoice === "clues") return "dictionary";
      return visualBlockAttackSpec.mode;
    }
    if (uiTab === "bruteforce") return "bruteforce";
    if (uiTab === "mask") return useRawMaskSyntax ? "mask" : visualBlockAttackSpec.mode;
    if (uiTab === "smart") return "dictionary";
    return dictionaryRulesEnabled ? "rules" : "dictionary";
  }, [
    isSimpleMode,
    simpleChoice,
    autoStages,
    completedAutoStageIds,
    visualBlockAttackSpec.mode,
    uiTab,
    useRawMaskSyntax,
    dictionaryRulesEnabled,
  ]);

  const attackSpec = useMemo<AttackSpec>(() => {
    if (isSimpleMode) {
      if (simpleChoice === "auto") {
        const nextStage = autoStages.find((s) => !completedAutoStageIds.has(s.id)) ?? autoStages[0];
        return nextStage?.attack ?? { mode: "dictionary", candidates: [] };
      }
      if (simpleChoice === "clues") {
        return { mode: "dictionary", candidates: simpleFilteredSmartResult.candidates };
      }
      return visualBlockAttackSpec;
    }
    if (uiTab === "mask") {
      return useRawMaskSyntax ? { mode: "mask", config: maskConfig } : visualBlockAttackSpec;
    }
    if (uiTab === "bruteforce") return { mode: "bruteforce", config: effectiveBruteConfig };
    if (uiTab === "smart") return { mode: "dictionary", candidates: rawSmartCluesResult.candidates };
    if (dictionaryRulesEnabled) {
      return { mode: "rules", baseWords: candidateEntries, config: rulesConfig };
    }
    return { mode: "dictionary", candidates: candidateEntries };
  }, [
    isSimpleMode,
    simpleChoice,
    autoStages,
    completedAutoStageIds,
    simpleFilteredSmartResult.candidates,
    visualBlockAttackSpec,
    uiTab,
    useRawMaskSyntax,
    maskConfig,
    effectiveBruteConfig,
    rawSmartCluesResult.candidates,
    dictionaryRulesEnabled,
    candidateEntries,
    rulesConfig,
  ]);

  const attackKeyspace = useMemo(() => {
    try {
      return estimateAttackKeyspace(attackSpec);
    } catch {
      return 0n;
    }
  }, [attackSpec]);

  const activeKeyspaceLabel =
    uiTab === "smart"
      ? `${rawSmartCluesResult.totalCount.toLocaleString("zh-CN")} 条`
      : uiTab === "dictionary" && !dictionaryRulesEnabled
        ? `${candidateEntries.length.toLocaleString("zh-CN")} 条`
        : `${formatBigCount(attackKeyspace)} 条`;

  const currentConfigSummary = useMemo(() => {
    if (isSimpleMode) {
      if (simpleChoice === "auto") {
        const nextStage = autoStages.find((s) => !completedAutoStageIds.has(s.id)) ?? autoStages[0];
        return nextStage ? nextStage.title : "智能一键尝试";
      }
      if (simpleChoice === "clues") {
        const tag = [...smartCluesConfig.words, ...smartCluesConfig.dates, ...smartCluesConfig.numbers]
          .slice(0, 3)
          .join("+");
        return `记忆线索(${tag || "空"})`;
      }
      return `格式：${compiledBlocks.summary}`;
    }
    if (uiTab === "bruteforce") {
      const parts: string[] = [];
      if (bruteConfig.digits) parts.push("数字");
      if (bruteConfig.lower) parts.push("小写");
      if (bruteConfig.upper) parts.push("大写");
      if (bruteConfig.symbols) parts.push("符号");
      if (bruteConfig.customChars) parts.push(`自定义(${bruteConfig.customChars})`);
      const lenLabel =
        effectiveBruteConfig.minLength === effectiveBruteConfig.maxLength
          ? `${effectiveBruteConfig.minLength}位`
          : `${effectiveBruteConfig.minLength}–${effectiveBruteConfig.maxLength}位`;
      return `暴力 ${lenLabel} ${parts.join("+")}`;
    }
    if (uiTab === "smart") {
      const tag = [...smartCluesConfig.words, ...smartCluesConfig.dates, ...smartCluesConfig.numbers]
        .slice(0, 3)
        .join("+");
      return `智能联想(${tag || "空"})`;
    }
    if (uiTab === "mask") {
      return useRawMaskSyntax ? `掩码 ${maskConfig.mask}` : `格式 ${compiledBlocks.summary}`;
    }
    const ids = [...selectedWordlistIds].sort().join(",");
    return dictionaryRulesEnabled
      ? `字典+变形(${ids}|${rulesConfig.enabledRules.join(",")})`
      : `字典(${ids}|${candidateEntries.length})`;
  }, [
    isSimpleMode,
    simpleChoice,
    autoStages,
    completedAutoStageIds,
    smartCluesConfig,
    compiledBlocks.summary,
    uiTab,
    bruteConfig,
    effectiveBruteConfig,
    useRawMaskSyntax,
    maskConfig.mask,
    selectedWordlistIds,
    dictionaryRulesEnabled,
    rulesConfig.enabledRules,
    candidateEntries.length,
  ]);

  const currentCheckpointKey = useMemo(() => {
    if (!currentHashKey) return "";
    let detail = "";
    if (isSimpleMode) {
      if (simpleChoice === "auto") {
        const nextStage = autoStages.find((s) => !completedAutoStageIds.has(s.id)) ?? autoStages[0];
        detail = `simple-auto|${nextStage?.id ?? "none"}`;
      } else if (simpleChoice === "clues") {
        detail = `simple-clues|${simpleLengthHint}|${JSON.stringify(smartCluesConfig)}`;
      } else {
        detail = `simple-format|${compiledBlocks.summary}`;
      }
    } else {
      detail =
        uiTab === "bruteforce"
          ? `${bruteEstimate.charset}|${effectiveBruteConfig.minLength}-${effectiveBruteConfig.maxLength}`
          : uiTab === "mask"
            ? useRawMaskSyntax
              ? `${maskConfig.mask}|${maskConfig.custom1}|${maskConfig.custom2}|${maskConfig.custom3}|${maskConfig.custom4}`
              : `blocks|${compiledBlocks.summary}`
            : uiTab === "smart"
              ? JSON.stringify(smartCluesConfig)
              : `${[...selectedWordlistIds].sort().join(",")}|${pasteEnabled ? pasteCandidates.length : 0}|${dictionaryRulesEnabled ? rulesConfig.enabledRules.join(",") : "plain"}`;
    }
    return buildCheckpointKey({
      hashKey: currentHashKey,
      attackMode: effectiveAttackMode,
      uiTab,
      configSummary: detail,
    });
  }, [
    currentHashKey,
    isSimpleMode,
    simpleChoice,
    autoStages,
    completedAutoStageIds,
    simpleLengthHint,
    smartCluesConfig,
    compiledBlocks.summary,
    uiTab,
    effectiveAttackMode,
    bruteEstimate.charset,
    effectiveBruteConfig,
    useRawMaskSyntax,
    maskConfig,
    selectedWordlistIds,
    pasteEnabled,
    pasteCandidates.length,
    dictionaryRulesEnabled,
    rulesConfig.enabledRules,
  ]);

  const activeCheckpoint = useMemo(
    () => (currentCheckpointKey ? getCheckpoint(currentCheckpointKey) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentCheckpointKey, checkpointRevision],
  );

  const autoSkipNotice = useMemo(() => {
    if (isSimpleMode || uiTab !== "bruteforce") return null;
    if (bruteAutoSkip.allCovered) {
      return `当前字符集的 ${bruteConfig.minLength}–${bruteConfig.maxLength} 位之前已全部排查完（无匹配）。可增加位数或勾选更多字符集继续尝试。`;
    }
    if (bruteAutoSkip.effectiveMin > bruteConfig.minLength) {
      return `当前字符集的 ${bruteConfig.minLength}–${bruteAutoSkip.effectiveMin - 1} 位已排查过（共跳过 ${formatBigCount(bruteAutoSkip.skippedCount)} 条），本次将直接从 ${bruteAutoSkip.effectiveMin} 位开始跑。`;
    }
    return null;
  }, [isSimpleMode, uiTab, bruteAutoSkip, bruteConfig.minLength, bruteConfig.maxLength]);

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
    ? `合并后的候选池超过 ${combinedCandidates.capLimit.toLocaleString("zh-CN")} 条浏览器安全上限，已仅按来源顺序保留前 ${combinedCandidates.capLimit.toLocaleString("zh-CN")} 条去重候选。`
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
    setExtractState({ status: "idle" });
    autoRelayQueueRef.current = null;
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

  // Automatic 3-second instant probe in Simple Mode right after dropping an archive
  const runInstantProbe = useCallback(
    (file: File, inspection: ArchiveInspection, hashKey: string) => {
      if (!inspection.crackable || !inspection.hash) return;
      const existingTested = getTestedRecordsForHash(hashKey);
      if (existingTested.length > 0) return;

      stopInstantProbe();
      const probeCandidates = buildInstantProbeCandidates(file.name);
      if (probeCandidates.length === 0) return;

      const resolved = resolveRecoveryEngine({
        preference: settingsRef.current.compute.enginePreference,
        localAvailable: localHashcatAvailable,
        remoteConnected,
        remoteHashcatAvailable,
        remoteGpuAvailable,
        localGpuAvailable,
        deviceMode: settingsRef.current.compute.deviceMode,
        hash: inspection.hash,
      });

      const probeEngine = createRecoveryEngine(resolved.kind).engine;
      instantProbeEngineRef.current = probeEngine;
      instantProbeActiveRef.current = true;
      setIsInstantProbing(true);
      setInstantProbeSkipped(false);

      instantProbeTimerRef.current = window.setTimeout(() => {
        if (!instantProbeActiveRef.current) return;
        stopInstantProbe();
      }, INSTANT_PROBE_TIMEOUT_MS);

      probeEngine.start({
        target: inspection.hash.target,
        candidates: probeCandidates,
        attack: { mode: "dictionary", candidates: probeCandidates },
        hashString: inspection.hash.hashString,
        hashcatMode: inspection.hash.hashcatMode,
        deviceMode: settingsRef.current.compute.deviceMode,
        workloadProfile: settingsRef.current.compute.workloadProfile,
        hwmonTempAbort: settingsRef.current.compute.hwmonTempAbort,
        remoteEndpoint: effectiveRemoteEndpoint,
        remoteToken: effectiveRemoteToken,
        onProgress: () => undefined,
        onComplete: (res) => {
          if (!instantProbeActiveRef.current) return;
          stopInstantProbe();
          if (res.status === "found" && res.password !== undefined) {
            setCrackResult(res);
            setCrackStatus("found");
            recordTestedHashRun({
              id: `${hashKey}-instant-probe`,
              hashKey,
              archiveName: file.name,
              attackMode: "dictionary",
              summary: "3秒极速试探",
              status: "found",
              tried: res.tried,
              updatedAt: Date.now(),
            });
            setCheckpointRevision((r) => r + 1);
            const historyMutation = appendHistory(
              {
                id: createId(),
                timestamp: Date.now(),
                fileName: file.name,
                encryptionLabel: inspection.primaryEncryptionLabel,
                status: "found",
                password: res.password,
                passwordSaved: settingsRef.current.savePlaintextPassword,
                attempts: res.tried,
                elapsedMs: res.elapsedMs,
                avgSpeed: res.avgSpeed,
                attackMode: "dictionary",
                archiveFormat: inspection.archiveFormat,
              },
              settingsRef.current.savePlaintextPassword,
            );
            setHistoryRecords(historyMutation.records);
          }
        },
      });
    },
    [
      stopInstantProbe,
      localHashcatAvailable,
      remoteConnected,
      remoteHashcatAvailable,
      remoteGpuAvailable,
      localGpuAvailable,
      effectiveRemoteEndpoint,
      effectiveRemoteToken,
    ],
  );

  const handleSelectFile = useCallback(
    async (file: File): Promise<void> => {
      if (runActiveRef.current) return;
      stopInstantProbe();
      const revision = ++inspectionRevision.current;
      setPage("crack");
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
        const nativePath = (file as File & { path?: string }).path ?? null;
        setSelectedArchive({ file, inspection, nativePath });

        if (inspection.hash?.target.kind === "sevenZip") {
          setSpecialSubTool("7z-table");
        } else if (inspection.hash?.target.kind === "zipCrypto") {
          setSpecialSubTool("zip-kpa");
        }
        if (settingsRef.current.uiMode !== "pro" && inspection.crackable && inspection.hash) {
          const hk = inspection.hash.hashString
            ? buildHashKey(inspection.hash.hashString)
            : buildHashKey(`${inspection.archiveFormat}|${file.size}|${inspection.hash.targetEntryName}`);
          runInstantProbe(file, inspection, hk);
        }
      } catch (error) {
        if (revision !== inspectionRevision.current) return;
        setArchiveError(error instanceof Error ? error.message : "无法读取压缩包文件。");
      } finally {
        if (revision === inspectionRevision.current) setIsInspecting(false);
      }
    },
    [stopInstantProbe, runInstantProbe],
  );

  // Global window-level drag-and-drop so dropping a new archive works EVERY time (1st, 2nd, Nth) anywhere in the window.
  useEffect(() => {
    const hasFiles = (event: DragEvent): boolean =>
      Boolean(event.dataTransfer?.types && Array.from(event.dataTransfer.types).includes("Files"));

    const onDragEnter = (event: DragEvent) => {
      if (!hasFiles(event) || runActiveRef.current) return;
      event.preventDefault();
      dragDepthRef.current += 1;
      setIsGlobalDragging(true);
    };
    const onDragOver = (event: DragEvent) => {
      if (!hasFiles(event) || runActiveRef.current) return;
      event.preventDefault();
    };
    const onDragLeave = (event: DragEvent) => {
      if (!hasFiles(event)) return;
      dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
      if (dragDepthRef.current === 0) setIsGlobalDragging(false);
    };
    const onDrop = (event: DragEvent) => {
      dragDepthRef.current = 0;
      setIsGlobalDragging(false);
      if (!hasFiles(event) || runActiveRef.current) return;
      const file = event.dataTransfer?.files?.[0];
      if (!file) return;
      if (file.name.toLowerCase().endsWith(".txt")) return;
      event.preventDefault();
      void handleSelectFile(file);
    };

    window.addEventListener("dragenter", onDragEnter);
    window.addEventListener("dragover", onDragOver);
    window.addEventListener("dragleave", onDragLeave);
    window.addEventListener("drop", onDrop);
    return () => {
      window.removeEventListener("dragenter", onDragEnter);
      window.removeEventListener("dragover", onDragOver);
      window.removeEventListener("dragleave", onDragLeave);
      window.removeEventListener("drop", onDrop);
    };
  }, [handleSelectFile]);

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

    if (result.status === "cancelled" || (result.status === "error" && result.tried > 0)) {
      if (result.tried > 0 && result.total > 0 && result.tried < result.total) {
        saveCheckpoint({
          key: meta.checkpointKey,
          hashKey: meta.hashKey,
          archiveName: meta.fileName,
          attackMode: meta.attackMode,
          uiTab: meta.uiTab,
          summary: meta.summary,
          tried: result.tried,
          total: result.total,
          engineKind: meta.engineKind,
          sessionId: meta.sessionId,
          updatedAt: Date.now(),
        });
      }
    } else if (result.status === "found" || result.status === "exhausted") {
      deleteCheckpoint(meta.checkpointKey);
      recordTestedHashRun({
        id: meta.autoStageId ? `${meta.hashKey}-${meta.autoStageId}` : meta.checkpointKey,
        hashKey: meta.hashKey,
        archiveName: meta.fileName,
        attackMode: meta.attackMode,
        uiTab: meta.uiTab,
        summary: meta.summary,
        bruteCharset: meta.bruteCharset,
        bruteMinLength: meta.bruteMinLength,
        bruteMaxLength: meta.bruteMaxLength,
        status: result.status,
        tried: result.tried,
        updatedAt: Date.now(),
      });
    }
    setCheckpointRevision((r) => r + 1);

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

  function launchAutoRelayStage(stageIndex: number, resumeCheckpoint: { tried: number; sessionId?: string; engineKind: EngineKind } | null): void {
    const relay = autoRelayQueueRef.current;
    if (!relay || stageIndex >= relay.stages.length) {
      autoRelayQueueRef.current = null;
      runActiveRef.current = false;
      setCrackStatus("exhausted");
      return;
    }

    const stage = relay.stages[stageIndex];
    relay.currentIndex = stageIndex;
    setActiveAutoStageIndex(stageIndex);

    const cpKey = buildCheckpointKey({
      hashKey: relay.hashKey,
      attackMode: stage.attack.mode,
      uiTab: "bruteforce",
      configSummary: `simple-auto|${stage.id}`,
    });
    const sessionId = resumeCheckpoint?.sessionId ?? cpKey;
    const skip = resumeCheckpoint?.tried ?? 0;
    const restoreSession = Boolean(
      resumeCheckpoint && resumeCheckpoint.engineKind === relay.engineKind && relay.engineKind !== "browser",
    );

    const engine = getEngine(relay.engineKind);
    activeRunEngineRef.current = engine;
    setRunEngineKind(relay.engineKind);

    activeRunMetaRef.current = {
      fileName: relay.fileName,
      encryptionLabel: relay.encryptionLabel,
      attackMode: stage.attack.mode,
      uiTab: "bruteforce",
      archiveFormat: relay.archiveFormat,
      hashKey: relay.hashKey,
      checkpointKey: cpKey,
      summary: stage.title,
      engineKind: relay.engineKind,
      sessionId,
      autoStageId: stage.id,
      ...(stage.attack.mode === "bruteforce"
        ? { bruteCharset: "0123456789", bruteMinLength: 1, bruteMaxLength: 6 }
        : {}),
    };
    lastCheckpointSaveRef.current = Date.now();
    runRecordedRef.current = false;
    runActiveRef.current = true;
    const totalNum = Number(
      stage.keyspace > BigInt(Number.MAX_SAFE_INTEGER) ? BigInt(Number.MAX_SAFE_INTEGER) : stage.keyspace,
    );
    setCrackProgress(initialProgress(totalNum, skip));
    setCrackStatus("running");

    engine.start({
      target: relay.target,
      candidates: stage.attack.mode === "dictionary" ? stage.attack.candidates : [],
      attack: stage.attack,
      hashString: relay.hashString,
      hashcatMode: relay.hashcatMode,
      deviceMode: settingsRef.current.compute.deviceMode,
      workloadProfile: settingsRef.current.compute.workloadProfile,
      hwmonTempAbort: settingsRef.current.compute.hwmonTempAbort,
      remoteEndpoint: effectiveRemoteEndpoint,
      remoteToken: effectiveRemoteToken,
      skip: skip > 0 ? skip : undefined,
      sessionId,
      restoreSession,
      onProgress: (progress) => {
        setCrackProgress(progress);
        const now = Date.now();
        if (now - lastCheckpointSaveRef.current >= 2000 && progress.tried > 0 && progress.total > 0) {
          lastCheckpointSaveRef.current = now;
          const meta = activeRunMetaRef.current;
          if (meta) {
            saveCheckpoint({
              key: meta.checkpointKey,
              hashKey: meta.hashKey,
              archiveName: meta.fileName,
              attackMode: meta.attackMode,
              uiTab: meta.uiTab,
              summary: meta.summary,
              tried: progress.tried,
              total: progress.total,
              totalLabel: progress.totalLabel,
              engineKind: meta.engineKind,
              sessionId: meta.sessionId,
              updatedAt: now,
            });
          }
        }
      },
      onComplete: (result) => {
        recordRunCompletion(result);
        if (result.status === "exhausted" && autoRelayQueueRef.current) {
          // Automatically advance to the next untested stage in the relay!
          const testedNow = getTestedRecordsForHash(relay.hashKey);
          const doneSummaries = new Set(testedNow.filter((r) => r.status === "exhausted").map((r) => r.summary));
          let nextIdx = stageIndex + 1;
          while (nextIdx < relay.stages.length && doneSummaries.has(relay.stages[nextIdx].title)) {
            nextIdx += 1;
          }
          if (nextIdx < relay.stages.length) {
            launchAutoRelayStage(nextIdx, null);
            return;
          }
        }
        autoRelayQueueRef.current = null;
        runActiveRef.current = false;
        setCrackResult(result);
        setCrackStatus(result.status);
      },
    });
  }

  function completeRun(result: CrackResult): void {
    autoRelayQueueRef.current = null;
    runActiveRef.current = false;
    setCrackResult(result);
    setCrackStatus(result.status);
    recordRunCompletion(result);
  }

  function autoSaveActiveSources(): void {
    if (!isSimpleMode && uiTab === "dictionary" && pasteEnabled && pasteCandidates.length > 0) savePasteWordlist();
    if (!isSimpleMode && uiTab === "dictionary" && cluesEnabled && activeClueCandidates.length > 0) saveCluesWordlist();
  }

  function startRun(resumeFromCheckpoint = false): void {
    const hash = selectedArchive?.inspection.hash ?? null;
    const target = hash?.target;
    if (!selectedArchive || !hash || !target || runActiveRef.current || isImporting) return;
    stopInstantProbe();
    setExtractState({ status: "idle" });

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

    // Simple Mode Auto 4-Stage Relay
    if (isSimpleMode && simpleChoice === "auto") {
      if (autoStages.length === 0) return;
      let startIdx = autoStages.findIndex((s) => !completedAutoStageIds.has(s.id));
      if (startIdx === -1) startIdx = 0;

      const cp = resumeFromCheckpoint ? activeCheckpoint : null;
      if (!resumeFromCheckpoint && currentCheckpointKey) {
        deleteCheckpoint(currentCheckpointKey);
        setCheckpointRevision((r) => r + 1);
      }

      autoRelayQueueRef.current = {
        stages: autoStages,
        currentIndex: startIdx,
        hashKey: currentHashKey,
        fileName: selectedArchive.file.name,
        encryptionLabel: selectedArchive.inspection.primaryEncryptionLabel,
        archiveFormat: selectedArchive.inspection.archiveFormat,
        target,
        hashString: hash.hashString,
        hashcatMode: hash.hashcatMode,
        engineKind: engineKindForRun,
      };
      setCrackResult(null);
      launchAutoRelayStage(
        startIdx,
        cp ? { tried: cp.tried, sessionId: cp.sessionId, engineKind: cp.engineKind } : null,
      );
      return;
    }

    if (attackKeyspace === 0n) return;

    const engine = getEngine(engineKindForRun);
    activeRunEngineRef.current = engine;
    setRunEngineKind(engineKindForRun);

    const cp = resumeFromCheckpoint ? activeCheckpoint : null;
    if (!resumeFromCheckpoint && currentCheckpointKey) {
      deleteCheckpoint(currentCheckpointKey);
      setCheckpointRevision((r) => r + 1);
    }

    const sessionId = cp?.sessionId ?? currentCheckpointKey;
    const skip = cp ? cp.tried : 0;
    const restoreSession = Boolean(cp && cp.engineKind === engineKindForRun && engineKindForRun !== "browser");

    autoSaveActiveSources();
    activeRunMetaRef.current = {
      fileName: selectedArchive.file.name,
      encryptionLabel: selectedArchive.inspection.primaryEncryptionLabel,
      attackMode: effectiveAttackMode,
      uiTab,
      archiveFormat: selectedArchive.inspection.archiveFormat,
      hashKey: currentHashKey,
      checkpointKey: currentCheckpointKey,
      summary: currentConfigSummary,
      engineKind: engineKindForRun,
      sessionId,
      bruteCharset: !isSimpleMode && uiTab === "bruteforce" ? bruteEstimate.charset : undefined,
      bruteMinLength: !isSimpleMode && uiTab === "bruteforce" ? effectiveBruteConfig.minLength : undefined,
      bruteMaxLength: !isSimpleMode && uiTab === "bruteforce" ? effectiveBruteConfig.maxLength : undefined,
    };
    lastCheckpointSaveRef.current = Date.now();
    runRecordedRef.current = false;
    runActiveRef.current = true;
    setCrackResult(null);
    const totalNum = Number(
      attackKeyspace > BigInt(Number.MAX_SAFE_INTEGER) ? BigInt(Number.MAX_SAFE_INTEGER) : attackKeyspace,
    );
    setCrackProgress(initialProgress(totalNum, skip));
    setCrackStatus("running");

    engine.start({
      target,
      candidates: attackSpec.mode === "dictionary" ? attackSpec.candidates : candidateEntries,
      attack: attackSpec,
      hashString: hash.hashString,
      hashcatMode: hash.hashcatMode,
      deviceMode: settings.compute.deviceMode,
      workloadProfile: settings.compute.workloadProfile,
      hwmonTempAbort: settings.compute.hwmonTempAbort,
      remoteEndpoint: effectiveRemoteEndpoint,
      remoteToken: effectiveRemoteToken,
      skip: skip > 0 ? skip : undefined,
      sessionId,
      restoreSession,
      onProgress: (progress) => {
        setCrackProgress(progress);
        const now = Date.now();
        if (now - lastCheckpointSaveRef.current >= 2000 && progress.tried > 0 && progress.total > 0) {
          lastCheckpointSaveRef.current = now;
          const meta = activeRunMetaRef.current;
          if (meta) {
            saveCheckpoint({
              key: meta.checkpointKey,
              hashKey: meta.hashKey,
              archiveName: meta.fileName,
              attackMode: meta.attackMode,
              uiTab: meta.uiTab,
              summary: meta.summary,
              tried: progress.tried,
              total: progress.total,
              totalLabel: progress.totalLabel,
              engineKind: meta.engineKind,
              sessionId: meta.sessionId,
              updatedAt: now,
            });
          }
        }
      },
      onComplete: completeRun,
    });
  }

  async function handleOneClickExtract(): Promise<void> {
    if (!selectedArchive || crackResult?.password === undefined) return;
    setExtractState({ status: "extracting" });
    const outcome = await oneClickExtractArchive({
      file: selectedArchive.file,
      password: crackResult.password,
      archiveFormat: selectedArchive.inspection.archiveFormat,
      nativePath: selectedArchive.nativePath,
    });
    setExtractState({
      status: outcome.ok ? "done" : "error",
      message: outcome.message,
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
    autoRelayQueueRef.current = null;
    activeRunEngineRef.current?.cancel();
  }

  let startDisabledReason: string | undefined;
  if (isRunActive) {
    startDisabledReason = "任务正在运行或已暂停。";
  } else if (!selectedArchive) {
    startDisabledReason = "请先拖入或选择一个加密压缩包。";
  } else if (!selectedArchive.inspection.crackable) {
    startDisabledReason = selectedArchive.inspection.unrecoverableReason ?? "该压缩包无法直接找回密码。";
  } else if (!isSimpleMode && uiTab === "bruteforce" && bruteAutoSkip.allCovered) {
    startDisabledReason = "该范围已全部排查完，请调大位数或增加字符集。";
  } else if (attackKeyspace === 0n) {
    startDisabledReason =
      (isSimpleMode && simpleChoice === "clues") || (!isSimpleMode && uiTab === "smart")
        ? "请先填至少 1 个词、生日或数字。"
        : "请先配置有效的格式或范围。";
  } else if (isImporting) {
    startDisabledReason = "正在导入词表，请稍候。";
  }

  const canStart =
    !isRunActive &&
    !isImporting &&
    selectedArchive !== null &&
    selectedArchive.inspection.crackable &&
    !(!isSimpleMode && uiTab === "bruteforce" && bruteAutoSkip.allCovered) &&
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
      const redaction = redactHistoryPasswords();
      setHistoryRecords(redaction.records);
      if (!redaction.storageOk) reportStorageFailure("历史明文密码移除", redaction.storageError);
    }
    setSettings((previous) => ({
      ...previous,
      ...patch,
      compute: patch.compute ? { ...previous.compute, ...patch.compute } : previous.compute,
      remoteWorker: patch.remoteWorker
        ? {
            ...previous.remoteWorker,
            ...patch.remoteWorker,
            ssh: patch.remoteWorker.ssh
              ? {
                  ...(previous.remoteWorker.ssh ?? DEFAULT_REMOTE_SSH_CONFIG),
                  ...patch.remoteWorker.ssh,
                }
              : previous.remoteWorker.ssh,
          }
        : previous.remoteWorker,
      language: "zh-CN",
    }));
  }

  function handleSpecialFoundPassword(
    password: string,
    stats: { tried: number; total: number; elapsedMs: number; avgSpeed: number },
  ): void {
    const archive = selectedArchive;
    const foundResult: CrackResult = {
      status: "found",
      password,
      tried: stats.tried,
      total: stats.total,
      elapsedMs: stats.elapsedMs,
      avgSpeed: stats.avgSpeed,
    };
    setCrackStatus("found");
    setCrackResult(foundResult);
    setCrackProgress({
      tried: stats.tried,
      total: stats.total,
      speed: stats.avgSpeed,
      elapsedMs: stats.elapsedMs,
      etaSeconds: 0,
      currentCandidate: password,
    });
    if (archive) {
      const savePlain = settingsRef.current.savePlaintextPassword;
      const mutation = appendHistory(
        {
          id: createId(),
          timestamp: Date.now(),
          fileName: archive.file.name,
          archiveFormat: archive.inspection.archiveFormat,
          encryptionLabel: archive.inspection.primaryEncryptionLabel,
          attackMode: "dictionary",
          status: "found",
          password: savePlain ? password : null,
          passwordSaved: savePlain,
          attempts: stats.tried,
          elapsedMs: stats.elapsedMs,
          avgSpeed: stats.avgSpeed,
        },
        savePlain,
      );
      setHistoryRecords(mutation.records);
      if (!mutation.storageOk) reportStorageFailure("历史记录保存", mutation.storageError);
    }
  }

  function switchUiMode(mode: UiExperienceMode): void {
    if (isRunActive || isInstantProbing) return;
    handleUpdateSettings({ uiMode: mode });
  }

  return (
    <div className={`app-shell${sidebarCollapsed ? " is-sidebar-collapsed" : ""}`}>
      {isGlobalDragging && (
        <div className="global-drop-overlay" aria-live="polite">
          <div className="global-drop-box">
            <IconArchive size={34} />
            <strong>松开鼠标，立即载入压缩包</strong>
            <span>支持 ZIP · RAR5 · 7z，原文件仅在本地解析</span>
          </div>
        </div>
      )}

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
        theme={settings.theme}
        collapsed={sidebarCollapsed}
        onToggleTheme={() =>
          handleUpdateSettings({ theme: settings.theme === "dark" ? "light" : "dark" })
        }
      />

      <div className="app-inset">
        <TopHeader
          activePage={page}
          onSelectPage={setPage}
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebar={() => setSidebarCollapsed((prev) => !prev)}
          theme={settings.theme}
          onToggleTheme={() =>
            handleUpdateSettings({ theme: settings.theme === "dark" ? "light" : "dark" })
          }
          uiMode={settings.uiMode}
          onSwitchUiMode={switchUiMode}
          engineKind={activeDefaultEngine}
          remoteConnected={remoteConnected && remoteHashcatAvailable}
          gpuAvailable={Boolean(localStatus?.gpuAvailable || (remoteHashcatAvailable && remoteGpuAvailable))}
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
            title="找回密码"
            subtitle="支持 ZIP · RAR5 · 7z 离线解析，按场景自由切换普通或专业模式。"
            action={
              <div className="mode-pill-switch" role="group" aria-label="界面模式切换">
                <button
                  type="button"
                  className={isSimpleMode ? "active" : ""}
                  aria-pressed={isSimpleMode}
                  disabled={isRunActive || isInstantProbing}
                  onClick={() => switchUiMode("simple")}
                >
                  普通模式
                </button>
                <button
                  type="button"
                  className={!isSimpleMode ? "active" : ""}
                  aria-pressed={!isSimpleMode}
                  disabled={isRunActive || isInstantProbing}
                  onClick={() => switchUiMode("pro")}
                >
                  专业模式
                </button>
              </div>
            }
          >
            {isSimpleMode ? (
              <SimpleModeView
                selectedFile={
                  selectedArchive
                    ? {
                        name: selectedArchive.file.name,
                        size: selectedArchive.file.size,
                        archiveFormat: selectedArchive.inspection.archiveFormat,
                        encryptionLabel: selectedArchive.inspection.primaryEncryptionLabel,
                      }
                    : null
                }
                crackable={Boolean(selectedArchive?.inspection.crackable)}
                unrecoverableReason={selectedArchive?.inspection.unrecoverableReason}
                archiveError={archiveError}
                isInspecting={isInspecting}
                isInstantProbing={isInstantProbing}
                instantProbeSkipped={instantProbeSkipped}
                onSkipInstantProbe={() => {
                  setInstantProbeSkipped(true);
                  stopInstantProbe();
                }}
                engineKind={runnerEngineKind}
                gpuSummary={activeGpuSummary}
                choice={simpleChoice}
                onChoiceChange={(next) => {
                  if (!isRunActive) {
                    setSimpleChoice(next);
                    resetRunState();
                  }
                }}
                autoStages={autoStages}
                activeStageIndex={activeAutoStageIndex}
                completedStageIds={completedAutoStageIds}
                smartCluesConfig={smartCluesConfig}
                smartCluesResult={simpleFilteredSmartResult}
                lengthHint={simpleLengthHint}
                onLengthHintChange={(hint) => {
                  setSimpleLengthHint(hint);
                  resetRunState();
                }}
                onSmartCluesChange={(next) => {
                  setSmartCluesConfig(next);
                  resetRunState();
                }}
                visualBlocks={visualBlocks}
                onVisualBlocksChange={(next) => {
                  setVisualBlocks(next);
                  resetRunState();
                }}
                status={crackStatus}
                canStart={canStart}
                disabledReason={startDisabledReason}
                progress={crackProgress}
                result={crackResult}
                activeCheckpoint={activeCheckpoint}
                testedRecords={testedRecords}
                extractState={extractState}
                onSelectFile={(file) => void handleSelectFile(file)}
                onStart={() => startRun(false)}
                onResumeCheckpoint={() => startRun(true)}
                onPause={pauseRun}
                onResume={resumeRun}
                onCancel={cancelRun}
                onOneClickExtract={() => void handleOneClickExtract()}
                onSwitchToProWordlist={() => {
                  switchUiMode("pro");
                  setUiTab("dictionary");
                }}
                specialShortcut={
                  selectedArchive?.inspection.hash?.target.kind === "sevenZip" &&
                  selectedArchive.inspection.hash.target.salt.length === 0
                    ? { kind: "7z-table", label: "⚡ 7z 预计算密钥表（毫秒级查表）→" }
                    : selectedArchive?.inspection.hash?.target.kind === "zipCrypto"
                      ? { kind: "zip-kpa", label: "🔑 有里面某个文件的原文件？已知明文秒破 →" }
                      : null
                }
                onOpenSpecialShortcut={(kind) => {
                  setSpecialSubTool(kind);
                  switchUiMode("pro");
                  setUiTab("special");
                }}
                onClearHashMemory={() => {
                  if (!currentHashKey) return;
                  clearHashMemory(currentHashKey);
                  setCheckpointRevision((r) => r + 1);
                }}
              />
            ) : (
              <>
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
                  <HashInfoCard
                    fileName={selectedArchive.file.name}
                    inspection={selectedArchive.inspection}
                    attackMode={effectiveAttackMode}
                    maskPattern={maskConfig.mask}
                    maskConfig={useRawMaskSyntax ? maskConfig : (compiledBlocks.maskConfig ?? maskConfig)}
                    bruteConfig={effectiveBruteConfig}
                    rulesConfig={rulesConfig}
                  />
                )}

                {selectedArchive?.inspection.crackable && (
                  <>
                    <AttackModePanel
                      uiTab={uiTab}
                      disabled={isRunActive}
                      dictionaryPanel={
                        <WordlistSourceTabs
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
                          onTogglePasteEnabled={(enabled) => {
                            if (!runActiveRef.current) setPasteEnabled(enabled);
                          }}
                          onSavePasteWordlist={savePasteWordlist}
                          onCluesChange={(nextClues) => {
                            if (!runActiveRef.current) setClues(nextClues);
                          }}
                          onClueRulesChange={(rules) => {
                            if (!runActiveRef.current) setClueRules(rules);
                          }}
                          onToggleCluesEnabled={(enabled) => {
                            if (!runActiveRef.current) setCluesEnabled(enabled);
                          }}
                          onSaveCluesWordlist={saveCluesWordlist}
                        />
                      }
                      dictionaryCount={candidateEntries.length}
                      dictionaryRulesEnabled={dictionaryRulesEnabled}
                      onDictionaryRulesEnabledChange={(enabled) => {
                        if (!runActiveRef.current) {
                          setDictionaryRulesEnabled(enabled);
                          resetRunState();
                        }
                      }}
                      smartCluesConfig={smartCluesConfig}
                      smartCluesResult={rawSmartCluesResult}
                      onSmartCluesChange={(next) => {
                        if (!runActiveRef.current) {
                          setSmartCluesConfig(next);
                          resetRunState();
                        }
                      }}
                      maskConfig={maskConfig}
                      maskKeyspace={maskEstimate.keyspace}
                      maskError={maskEstimate.error}
                      maskPreview={maskEstimate.preview}
                      onMaskConfigChange={(config) => {
                        if (!runActiveRef.current) {
                          setMaskConfig(config);
                          resetRunState();
                        }
                      }}
                      visualBlocks={visualBlocks}
                      onVisualBlocksChange={(next) => {
                        if (!runActiveRef.current) {
                          setVisualBlocks(next);
                          resetRunState();
                        }
                      }}
                      useRawMaskSyntax={useRawMaskSyntax}
                      onUseRawMaskSyntaxChange={(raw) => {
                        if (!runActiveRef.current) {
                          setUseRawMaskSyntax(raw);
                          resetRunState();
                        }
                      }}
                      bruteConfig={bruteConfig}
                      bruteCharsetSize={bruteEstimate.charsetSize}
                      bruteKeyspace={bruteEstimate.keyspace}
                      brutePreview={bruteEstimate.preview}
                      onBruteConfigChange={(config) => {
                        if (!runActiveRef.current) {
                          setBruteConfig(config);
                          resetRunState();
                        }
                      }}
                      rulesConfig={rulesConfig}
                      rulesEstimatedTotal={rulesEstimateDetailed.estimatedTotal}
                      rulesPreviewRows={rulesEstimateDetailed.previewRows}
                      onRulesConfigChange={(config) => {
                        if (!runActiveRef.current) {
                          setRulesConfig(config);
                          resetRunState();
                        }
                      }}
                      activeKeyspaceLabel={activeKeyspaceLabel}
                      specialPanel={
                        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                          <div className="segmented-control" role="group" aria-label="特殊加速工具选择">
                            <button
                              type="button"
                              className={specialSubTool === "7z-table" ? "active" : ""}
                              disabled={isRunActive}
                              onClick={() => setSpecialSubTool("7z-table")}
                            >
                              ⚡ 7z 预计算密钥表
                            </button>
                            <button
                              type="button"
                              className={specialSubTool === "zip-kpa" ? "active" : ""}
                              disabled={isRunActive}
                              onClick={() => setSpecialSubTool("zip-kpa")}
                            >
                              🔑 ZIP 已知明文攻击（bkcrack 原理）
                            </button>
                          </div>

                          {specialSubTool === "7z-table" ? (
                            <SevenZipKeyTablePanel
                              target={
                                selectedArchive.inspection.hash?.target.kind === "sevenZip"
                                  ? selectedArchive.inspection.hash.target
                                  : null
                              }
                              userWordlists={userWordlists}
                              disabled={isRunActive}
                              onFoundPassword={handleSpecialFoundPassword}
                            />
                          ) : (
                            <ZipKnownPlaintextPanel
                              archiveFile={selectedArchive.file}
                              defaultTarget={
                                selectedArchive.inspection.hash?.target.kind === "zipCrypto"
                                  ? selectedArchive.inspection.hash.target
                                  : null
                              }
                              disabled={isRunActive}
                            />
                          )}
                        </div>
                      }
                      onTabChange={(nextTab) => {
                        if (runActiveRef.current) return;
                        setUiTab(nextTab);
                        resetRunState();
                      }}
                    />

                    {(uiTab !== "special" || crackStatus === "found") && (
                      <CrackRunner
                      status={crackStatus}
                      canStart={canStart}
                      disabledReason={startDisabledReason}
                      candidateCount={Number(
                        attackKeyspace > BigInt(Number.MAX_SAFE_INTEGER)
                          ? BigInt(Number.MAX_SAFE_INTEGER)
                          : attackKeyspace,
                      )}
                      candidateCountLabel={activeKeyspaceLabel}
                      attackMode={effectiveAttackMode}
                      uiTab={uiTab}
                      engineKind={runnerEngineKind}
                      deviceMode={settings.compute.deviceMode}
                      gpuSummary={activeGpuSummary}
                      engineFallbackReason={prospectiveResolution.fallbackReason ?? null}
                      progress={crackProgress}
                      result={crackResult}
                      savePlaintextPassword={settings.savePlaintextPassword}
                      activeCheckpoint={activeCheckpoint}
                      testedRecords={testedRecords}
                      autoSkipNotice={autoSkipNotice}
                      extractState={extractState}
                      onOneClickExtract={() => void handleOneClickExtract()}
                      onStart={() => startRun(false)}
                      onResumeCheckpoint={() => startRun(true)}
                      onClearHashMemory={() => {
                        if (!currentHashKey) return;
                        clearHashMemory(currentHashKey);
                        setCheckpointRevision((r) => r + 1);
                      }}
                      onPause={pauseRun}
                      onResume={resumeRun}
                      onCancel={cancelRun}
                      onOpenSettings={() => setPage("settings")}
                    />
                    )}
                  </>
                )}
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
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <WordlistTable
              wordlists={wordlistRecords}
              disabled={isRunActive}
              onDeleteWordlist={handleDeleteWordlist}
              onGoToCrack={() => setPage("crack")}
              onImportFiles={(files) => void handleImportFiles(files)}
            />
            <section className="card" aria-labelledby="n7kt-manage-title">
              <div className="section-header" style={{ marginBottom: 12 }}>
                <h3 id="n7kt-manage-title" style={{ marginBottom: 0 }}>
                  ⚡ 7z 预计算密钥表（离线加速库）
                </h3>
                <span className="pill tone-brand">.n7kt</span>
              </div>
              <SevenZipKeyTablePanel
                target={
                  selectedArchive?.inspection.hash?.target.kind === "sevenZip"
                    ? selectedArchive.inspection.hash.target
                    : null
                }
                userWordlists={userWordlists}
                disabled={isRunActive}
                onFoundPassword={handleSpecialFoundPassword}
              />
            </section>
          </div>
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
            sshPassword={sshPassword}
            onSshPasswordChange={setSshPassword}
            updateState={updateState}
            settings={settings}
            historyCount={historyRecords.length}
            onUpdateSettings={handleUpdateSettings}
            onClearHistory={clearAllHistory}
            onTestRemoteConnection={() => void handleConnectRemote()}
            onDisconnectRemote={handleDisconnectRemote}
            onRefreshLocalGpu={() => refreshLocalGpuStatus(true)}
            onCheckUpdates={() => void handleCheckUpdates(false)}
          />
        )}
      </main>
      </div>
    </div>
  );
}

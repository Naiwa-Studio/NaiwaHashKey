import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import App from "./.generated/App.js";
import { AboutSponsor } from "./.generated/AboutSponsor.js";
import { CrackRunner } from "./.generated/CrackRunner.js";
import { AttackModePanel } from "./.generated/AttackModePanel.js";
import { WordlistSourceTabs } from "./.generated/WordlistSourceTabs.js";
import { DropZone } from "./.generated/DropZone.js";
import { buildHashcatCommand, HashInfoCard } from "./.generated/HashInfoCard.js";
import { HistoryTable } from "./.generated/HistoryTable.js";
import { SettingsPage } from "./.generated/SettingsPage.js";
import { WordlistTable } from "./.generated/WordlistTable.js";
import { DEFAULT_SETTINGS } from "../src/core/settings.ts";
import { DEFAULT_SMART_CLUES_CONFIG, generateSmartClues } from "../src/core/smartClues.ts";
import type { HistoryRecord, ZipInspection } from "../src/core/types.ts";

const noop = () => undefined;

function html(element: ReactElement): string {
  return renderToStaticMarkup(element);
}

test("App crack page and sidebar render all five application pages and Simple/Pro mode switcher", () => {
  const markup = html(createElement(App));
  for (const label of ["找回密码", "历史记录", "密码词表", "设置", "关于", "普通模式", "专业模式"]) {
    assert.equal(markup.includes(label), true, label);
  }
  assert.equal(markup.includes('href="https://github.com/Naiwa-Studio/NaiwaHashKey"'), true);
});

test("HashInfoCard renders a clear warning for non-exportable oversized hashes", () => {
  const inspection: ZipInspection = {
    entries: 1,
    directories: 0,
    encryptedEntries: 1,
    encryption: ["WinZip AES-256"],
    primaryEncryption: "aes256",
    primaryEncryptionLabel: "WinZip AES-256",
    crackable: true,
    hash: {
      format: "zip2",
      hashcatMode: 13600,
      hashString: null,
      hashcatExportable: false,
      hashcatExportNotice: "测试：密文超过 8 MiB，未导出无效 hashcat 字符串。",
      targetEntryName: "large.bin",
      targetEntrySize: 9000000,
      target: {
        kind: "winzipAes",
        entryName: "large.bin",
        aesStrength: 3,
        compressionMethod: 0,
        salt: new Uint8Array(16),
        pwdVerify: new Uint8Array(2),
        encryptedData: new Uint8Array(0),
        authCode: new Uint8Array(10),
      },
    },
  };
  const markup = html(createElement(HashInfoCard, { fileName: "large.zip", inspection }));
  assert.equal(markup.includes("哈希超出 hashcat 单行导出上限"), true);
  assert.equal(markup.includes("测试：密文超过 8 MiB"), true);
  assert.equal(markup.includes("复制哈希"), false);
});

function historyRecord(overrides: Partial<HistoryRecord>): HistoryRecord {
  return {
    id: "record-1",
    timestamp: 1700000000000,
    fileName: "archive.zip",
    encryptionLabel: "ZipCrypto（传统加密）",
    status: "found",
    password: "plain-secret",
    passwordSaved: true,
    attempts: 42,
    elapsedMs: 1200,
    avgSpeed: 35,
    ...overrides,
  };
}


test("HashInfoCard surfaces browser-memory unrecoverable reasons even when a hash exists", () => {
  const inspection: ZipInspection = {
    entries: 1,
    directories: 0,
    encryptedEntries: 1,
    encryption: ["ZipCrypto（传统加密）"],
    primaryEncryption: "zipCrypto",
    primaryEncryptionLabel: "ZipCrypto（传统加密）",
    crackable: false,
    unrecoverableReason: "测试：声明解压大小超过 64 MiB，浏览器本地碰撞不可用。",
    hash: {
      format: "pkzip2",
      hashcatMode: 17200,
      hashString: "$pkzip2$test$/pkzip2$",
      hashcatExportable: true,
      targetEntryName: "zipbomb.txt",
      targetEntrySize: 64 * 1024 * 1024 + 1,
      target: {
        kind: "zipCrypto",
        entryName: "zipbomb.txt",
        compressionMethod: 8,
        compressedSize: 100,
        uncompressedSize: 64 * 1024 * 1024 + 1,
        crc32: 0,
        checkByte: 0,
        usesModTimeCheck: false,
        dosModTime: 0,
        encryptedData: new Uint8Array(12),
      },
    },
  };
  const markup = html(createElement(HashInfoCard, { fileName: "zipbomb.zip", inspection }));
  assert.equal(markup.includes("浏览器本地碰撞不可用"), true);
  assert.equal(markup.includes("测试：声明解压大小超过 64 MiB"), true);
});

test("HistoryTable redacts plaintext when saving is disabled and renders error as 失败", () => {
  const records = [
    historyRecord({ id: "found" }),
    historyRecord({ id: "error", status: "error", password: null, passwordSaved: false }),
  ];
  const markup = html(createElement(HistoryTable, {
    records,
    savePlaintextPassword: false,
    onDeleteOne: noop,
    onClearAll: noop,
    onGoToCrack: noop,
  }));
  assert.equal(markup.includes("plain-secret"), false);
  assert.equal(markup.includes("未保存"), true);
  assert.equal(markup.includes("失败"), true);
});

test("HistoryTable shows and copies plaintext only when plaintext saving is enabled", () => {
  const markup = html(createElement(HistoryTable, {
    records: [historyRecord({})],
    savePlaintextPassword: true,
    onDeleteOne: noop,
    onClearAll: noop,
    onGoToCrack: noop,
  }));
  assert.equal(markup.includes("plain-secret"), true);
  assert.equal(markup.includes("复制"), true);
});

test("AboutSponsor renders the verbatim legal disclaimer and Apache-2.0 license", () => {
  const markup = html(createElement(AboutSponsor));
  assert.equal(markup.includes("NaiwaHashKey 仅供用户找回"), true);
  assert.equal(markup.includes("自己拥有或已获授权"), true);
  assert.equal(markup.includes("请勿用于未经授权访问他人数据"), true);
  assert.equal(markup.includes("Apache-2.0"), true);
  assert.equal(markup.includes("纯自愿捐赠"), true);
  const hrefs = new Set(Array.from(markup.matchAll(/href="([^"]+)"/g), (match) => match[1]));
  assert.equal(hrefs.has("https://ifdian.net/a/naiwalol"), true);
  assert.equal(hrefs.has("https://ko-fi.com/naiwalol"), true);
});

test("SettingsPage renders theme, plaintext-history, clear-history, GPU thermal controls, remote auto-SSH, update check, and version controls", () => {
  const markup = html(createElement(SettingsPage, {
    settings: {
      ...DEFAULT_SETTINGS,
      theme: "dark",
      savePlaintextPassword: false,
      remoteWorker: { ...DEFAULT_SETTINGS.remoteWorker, enabled: true },
    },
    historyCount: 3,
    updateState: {
      status: "update-available",
      currentVersion: "0.4.0",
      latestVersion: "0.5.0",
      releaseUrl: "https://github.com/Naiwa-Studio/NaiwaHashKey/releases/tag/v0.5.0",
      releaseName: "v0.5.0",
      publishedAt: null,
    },
    onUpdateSettings: noop,
    onClearHistory: noop,
  }));
  for (const text of [
    "界面外观",
    "深灰",
    "浅色",
    "保存找回的明文密码",
    "启动时检查更新",
    "清空历史记录",
    "算力加速与温控",
    "显卡高温保护上限",
    "远程 GPU 加速",
    "服务器 IP / 域名",
    "连接远程 GPU",
    "v0.4.0",
    "v0.5.0",
    "检查更新",
  ]) {
    assert.equal(markup.includes(text), true, text);
  }
});

test("WordlistTable renders wordlist management metadata", () => {
  const markup = html(createElement(WordlistTable, {
    wordlists: [{
      id: "builtin-top100",
      name: "常见弱口令 Top 100",
      source: "builtin",
      count: 100,
      createdAt: 0,
      readonly: true,
    }],
    disabled: false,
    onDeleteWordlist: noop,
    onGoToCrack: noop,
  }));
  assert.equal(markup.includes("词表总数"), true);
  assert.equal(markup.includes("常见弱口令 Top 100"), true);
  assert.equal(markup.includes("只读内置"), true);
});

test("CrackRunner paused state displays zero speed and paused ETA", () => {
  const markup = html(createElement(CrackRunner, {
    status: "paused",
    canStart: false,
    candidateCount: 100,
    progress: { tried: 25, total: 100, speed: 0, elapsedMs: 1500, etaSeconds: null },
    result: null,
    savePlaintextPassword: true,
    onStart: noop,
    onPause: noop,
    onResume: noop,
    onCancel: noop,
  }));
  assert.equal(markup.includes("已暂停"), true);
  assert.equal(markup.includes("0 /秒"), true);
  assert.equal(markup.includes("25.0%"), true);
});

test("CrackRunner found state renders recovered password and plaintext-save metadata", () => {
  const markup = html(createElement(CrackRunner, {
    status: "found",
    canStart: true,
    candidateCount: 100,
    progress: null,
    result: { status: "found", password: "recovered-secret", tried: 42, total: 100, elapsedMs: 2000, avgSpeed: 21 },
    savePlaintextPassword: false,
    onStart: noop,
    onPause: noop,
    onResume: noop,
    onCancel: noop,
  }));
  assert.equal(markup.includes("recovered-secret"), true);
  assert.equal(markup.includes("未保存明文"), true);
  assert.equal(markup.includes("复制密码"), true);
});

test("CrackRunner exhausted and error states render their key failure messaging", () => {
  const exhausted = html(createElement(CrackRunner, {
    status: "exhausted",
    canStart: true,
    candidateCount: 100,
    progress: null,
    result: { status: "exhausted", tried: 100, total: 100, elapsedMs: 2000, avgSpeed: 50 },
    savePlaintextPassword: true,
    onStart: noop,
    onPause: noop,
    onResume: noop,
    onCancel: noop,
  }));
  assert.equal(exhausted.includes("这轮未找到密码"), true);

  const error = html(createElement(CrackRunner, {
    status: "error",
    canStart: true,
    candidateCount: 100,
    progress: null,
    result: { status: "error", tried: 3, total: 100, elapsedMs: 20, avgSpeed: 150, errorMessage: "测试 worker 错误" },
    savePlaintextPassword: true,
    onStart: noop,
    onPause: noop,
    onResume: noop,
    onCancel: noop,
  }));
  assert.equal(error.includes("运行中断"), true);
  assert.equal(error.includes("测试 worker 错误"), true);
});

test("v0.4 AttackModePanel, DropZone badges, HashInfoCard CLI export, CrackRunner resume, and Settings MCP snippet render", () => {
  const smartResult = generateSmartClues(DEFAULT_SMART_CLUES_CONFIG);
  const panel = html(createElement(AttackModePanel, {
    uiTab: "mask", onTabChange: noop, dictionaryPanel: createElement("div"), dictionaryCount: 10,
    dictionaryRulesEnabled: false, onDictionaryRulesEnabledChange: noop,
    smartCluesConfig: DEFAULT_SMART_CLUES_CONFIG, smartCluesResult: smartResult, onSmartCluesChange: noop,
    maskConfig: { mask: "?d?d", custom1: "", custom2: "", custom3: "", custom4: "" }, maskKeyspace: 100n, maskError: null, maskPreview: ["00"], onMaskConfigChange: noop,
    bruteConfig: { digits: true, lower: true, upper: false, symbols: false, customChars: "", minLength: 1, maxLength: 12 },
    bruteCharsetSize: 36, bruteKeyspace: 1332n, brutePreview: ["0"], onBruteConfigChange: noop,
    rulesConfig: { enabledRules: ["upper"], includeOriginal: true }, rulesEstimatedTotal: 2n, rulesPreviewRows: [], onRulesConfigChange: noop,
    activeKeyspaceLabel: "100",
  }));
  for (const text of ["暴力破解", "字典破解", "智能联想", "按格式猜测", "?d"]) assert.equal(panel.includes(text), true, text);
  const drop = html(createElement(DropZone, { selectedFile: { name: "x.7z", size: 1, encryptionLabel: "7z AES-256", archiveFormat: "7z" }, isInspecting: false, disabled: false, onSelectFile: noop }));
  assert.equal(drop.includes(".zip,.rar,.7z") || drop.includes("7Z"), true);
  const settings = html(createElement(SettingsPage, { engineKind: "browser", settings: { ...DEFAULT_SETTINGS }, historyCount: 0, onUpdateSettings: noop, onClearHistory: noop }));
  assert.equal(settings.includes("mcpServers"), true);
  assert.equal(settings.includes("v0.4.0"), true);

  const remoteRunner = html(createElement(CrackRunner, {
    status: "running",
    canStart: false,
    candidateCount: 100,
    engineKind: "remote-hashcat",
    deviceMode: "gpu",
    gpuSummary: "NVIDIA RTX 4090",
    progress: {
      tried: 20,
      total: 100,
      speed: 1200000,
      elapsedMs: 500,
      etaSeconds: 1,
      deviceSummary: "NVIDIA RTX 4090 (98% · 64°C)",
    },
    result: null,
    savePlaintextPassword: true,
    onStart: noop,
    onPause: noop,
    onResume: noop,
    onCancel: noop,
  }));
  assert.equal(remoteRunner.includes("远程 GPU · NVIDIA RTX 4090"), true);
  assert.equal(remoteRunner.includes("NVIDIA RTX 4090 (98% · 64°C)"), true);
});

function assertEveryAriaControlsIdExists(markup: string): void {
  const ids = new Set([...markup.matchAll(/ id="([^"]+)"/g)].map((match) => match[1]));
  const controls = [...markup.matchAll(/aria-controls="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(controls.length > 0, true);
  for (const id of controls) assert.equal(ids.has(id), true, `missing tabpanel #${id}`);
}

test("AttackModePanel and WordlistSourceTabs mount every tabpanel referenced by aria-controls", () => {
  const smartResult = generateSmartClues(DEFAULT_SMART_CLUES_CONFIG);
  const attackPanel = html(createElement(AttackModePanel, {
    uiTab: "bruteforce", onTabChange: noop, dictionaryPanel: createElement("div"), dictionaryCount: 0,
    dictionaryRulesEnabled: false, onDictionaryRulesEnabledChange: noop,
    smartCluesConfig: DEFAULT_SMART_CLUES_CONFIG, smartCluesResult: smartResult, onSmartCluesChange: noop,
    maskConfig: { mask: "?d", custom1: "", custom2: "", custom3: "", custom4: "" }, maskKeyspace: 10n, maskError: null, maskPreview: [], onMaskConfigChange: noop,
    bruteConfig: { digits: true, lower: false, upper: false, symbols: false, customChars: "", minLength: 1, maxLength: 1 },
    bruteCharsetSize: 10, bruteKeyspace: 10n, brutePreview: [], onBruteConfigChange: noop,
    rulesConfig: { enabledRules: [], includeOriginal: false }, rulesEstimatedTotal: 0n, rulesPreviewRows: [], onRulesConfigChange: noop,
    activeKeyspaceLabel: "0",
  }));
  assertEveryAriaControlsIdExists(attackPanel);
  for (const panelId of ["attack-panel-bruteforce", "attack-panel-dictionary", "attack-panel-smart", "attack-panel-mask"]) {
    assert.equal(attackPanel.includes(`id="${panelId}"`), true, panelId);
  }

  const sourceTabs = html(createElement(WordlistSourceTabs, {
    wordlists: [], selectedWordlistIds: new Set(), pasteText: "", pasteLineCount: 0, pasteEnabled: false,
    clues: [], clueRules: { caseVariants: false, numberSuffixes: false, leetSpeak: false, combineClues: false }, cluesEnabled: false,
    clueEstimate: { estimatedCount: 0, exceedsWarning: false, exceedsCap: false, warningThreshold: 0, capLimit: 0, preview: [] },
    totalUniqueCandidates: 0, isImporting: false, importError: null,
    onImportFiles: noop, onToggleWordlistId: noop, onDeleteWordlist: noop, onPasteTextChange: noop,
    onTogglePasteEnabled: noop, onSavePasteWordlist: noop, onCluesChange: noop, onClueRulesChange: noop,
    onToggleCluesEnabled: noop, onSaveCluesWordlist: noop,
  }));
  assertEveryAriaControlsIdExists(sourceTabs);
  for (const panelId of ["wordlist-panel-import", "wordlist-panel-paste", "wordlist-panel-builtin", "wordlist-panel-clues"]) {
    assert.equal(sourceTabs.includes(`id="${panelId}"`), true, panelId);
  }
});

test("HashInfoCard hashcat export expands multi-charset brute force and uses naiwahashkey.rule", () => {
  const bruteCommand = buildHashcatCommand(13600, "archive.hash", "bruteforce", undefined, undefined, {
    digits: true, lower: true, upper: false, symbols: false, customChars: "?", minLength: 1, maxLength: 4,
  });
  assert.equal(bruteCommand.includes("-1 '0123456789abcdefghijklmnopqrstuvwxyz??'"), true, bruteCommand);
  assert.equal(bruteCommand.includes("?1?1?1?1"), true, bruteCommand);

  const rulesCommand = buildHashcatCommand(13600, "archive.hash", "rules", undefined, undefined, undefined, {
    enabledRules: ["capitalize", "appendDigits"], includeOriginal: true,
  });
  assert.equal(rulesCommand.includes("-r naiwahashkey.rule"), true, rulesCommand);
  assert.equal(rulesCommand.includes("best64.rule"), false);
  assert.equal(rulesCommand.includes("capitalize,appendDigits"), true);
});

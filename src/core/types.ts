export type ArchiveFormat = "zip" | "rar5" | "7z";

export type ZipEncryptionKind =
  | "none"
  | "zipCrypto"
  | "aes128"
  | "aes192"
  | "aes256"
  | "unknown";

export type ArchiveEncryptionKind =
  | ZipEncryptionKind
  | "rar5"
  | "sevenZipAes";

export interface ZipCryptoCrackTarget {
  kind: "zipCrypto";
  entryName: string;
  compressionMethod: number;
  compressedSize: number;
  uncompressedSize: number;
  crc32: number;
  /** Expected 12th byte of decrypted ZipCrypto header (CRC32 high byte or DOS modTime high byte if bit 3 is set) */
  checkByte: number;
  /** True when general purpose bit 3 (data descriptor) is set */
  usesModTimeCheck: boolean;
  dosModTime: number;
  /** Full encrypted entry bytes including the 12-byte encryption header */
  encryptedData: Uint8Array;
}

export interface WinZipAesCrackTarget {
  kind: "winzipAes";
  entryName: string;
  /** 1 = AES-128, 2 = AES-192, 3 = AES-256 */
  aesStrength: 1 | 2 | 3;
  /** Real compression method stored in AE-x extra field */
  compressionMethod: number;
  /** 8 (AES-128), 12 (AES-192), or 16 (AES-256) bytes */
  salt: Uint8Array;
  /** 2-byte password verification value */
  pwdVerify: Uint8Array;
  /** Encrypted compressed payload (without salt, pwdVerify, or authCode) */
  encryptedData: Uint8Array;
  /** 10-byte HMAC-SHA1-80 authentication code */
  authCode: Uint8Array;
}

export interface Rar5CrackTarget {
  kind: "rar5";
  entryName: string;
  /** Header-encrypted archive vs per-file encrypted record */
  headerEncrypted: boolean;
  /** KDF lg2 count (iterations = 2^kdfCount, typically 15 => 32768) */
  kdfCount: number;
  /** 16-byte salt */
  salt: Uint8Array;
  /** 16-byte AES-256-CBC IV */
  iv: Uint8Array;
  /** 8-byte password check value (present when encryption flag bit 0 is set) */
  pswCheck: Uint8Array;
  hasPswCheck: boolean;
}

export interface SevenZipCrackTarget {
  kind: "sevenZip";
  entryName: string;
  /** True when archive was created with -mhe=on (EncodedHeader encrypted) */
  headerEncrypted: boolean;
  /** 7z SHA-256 KDF cycles power (iterations = 2^numCyclesPower, typically 19) */
  numCyclesPower: number;
  salt: Uint8Array;
  /** 16-byte AES-256-CBC IV (padded with zeros to 16 bytes) */
  iv: Uint8Array;
  /** IV length before zero-padding, when present in the archive */
  originalIvLength?: number;
  /** AES-256-CBC encrypted stream */
  encryptedData: Uint8Array;
  /** Unpacked (decrypted, before inner decompression) size */
  unpackedSize: number;
  /** Final uncompressed size of the selected substream (for data-level CRC verification) */
  uncompressedSize: number;
  /** Cumulative uncompressed offset of the selected substream inside its folder output */
  substreamOffset: number;
  /** Number of folder output bytes that must be decompressed to reach the end of the selected substream */
  folderUnpackedPrefixSize: number;
  /** Total uncompressed output size of the containing solid folder when different */
  folderUncompressedSize?: number;
  /** Expected CRC32 of decrypted/uncompressed stream when available */
  crc32: number | null;
  /** Inner compression method behind AES */
  innerCodec: "none" | "copy" | "lzma" | "lzma2" | "deflate" | "unknown";
  /** Optional 5-byte LZMA properties or 1-byte LZMA2 dict prop */
  innerCodecProps?: Uint8Array;
  /** Optional CRC of the decrypted raw stream (e.g. EncodedHeader CRC) */
  decryptedCrc32?: number | null;
}

export type ZipCrackTarget = ZipCryptoCrackTarget | WinZipAesCrackTarget;
export type ArchiveCrackTarget = ZipCrackTarget | Rar5CrackTarget | SevenZipCrackTarget;

export interface ArchiveHashExtraction<TTarget extends ArchiveCrackTarget = ArchiveCrackTarget> {
  format: "pkzip2" | "zip2" | "rar5" | "7z";
  /** Hashcat mode number (13600 WinZip AES, 17200/17210 PKZIP, 13000 RAR5, 11600 7-Zip) */
  hashcatMode: number;
  /** Standard hashcat/john string, or null when payload exceeds hashcat inline token limits */
  hashString: string | null;
  hashcatExportable: boolean;
  hashcatExportNotice?: string;
  targetEntryName: string;
  targetEntrySize: number;
  target: TTarget;
}

export type ZipHashExtraction = ArchiveHashExtraction<ZipCrackTarget>;

export interface ZipInspection {
  archiveFormat?: ArchiveFormat;
  entries: number;
  directories: number;
  encryptedEntries: number;
  encryption: string[];
  primaryEncryption: ZipEncryptionKind;
  primaryEncryptionLabel: string;
  hash: ZipHashExtraction | null;
  crackable: boolean;
  unrecoverableReason?: string;
}

export interface ArchiveInspection {
  archiveFormat: ArchiveFormat;
  entries: number;
  directories: number;
  encryptedEntries: number;
  encryption: string[];
  primaryEncryption: ArchiveEncryptionKind;
  primaryEncryptionLabel: string;
  hash: ArchiveHashExtraction | null;
  crackable: boolean;
  unrecoverableReason?: string;
}

export type WordlistSourceType = "builtin" | "import" | "paste" | "clues";

export interface WordlistRecord {
  id: string;
  name: string;
  source: WordlistSourceType;
  count: number;
  createdAt: number;
  readonly?: boolean;
  description?: string;
}

export interface ClueRuleOptions {
  caseVariants: boolean;
  numberSuffixes: boolean;
  leetSpeak: boolean;
  combineClues: boolean;
}

export interface ClueEstimate {
  estimatedCount: number;
  exceedsWarning: boolean;
  exceedsCap: boolean;
  warningThreshold: number;
  capLimit: number;
  preview: string[];
}

export interface SmartCluesConfig {
  /** Words, pinyin names, nicknames, account prefixes (e.g. ["abc", "zhangsan", "zs"]) */
  words: string[];
  /** Birthdays or memorable dates (e.g. ["19980520", "1998-05-20"]) */
  dates: string[];
  /** Phone numbers, lucky numbers, short numeric fragments (e.g. ["888", "13800138000"]) */
  numbers: string[];
  /** Generate lowercase / Capitalized / UPPERCASE variants */
  caseVariants: boolean;
  /** Combine words, dates, and numbers with direct concat and common separators (_, ., -, @) */
  combineWithSeparators: boolean;
  /** Append frequent suffixes (123, 123456, 666, 888, 520, 2020-2026, !, @, #) */
  commonSuffixes: boolean;
  /** Append unknown trailing digits 0..N (0 = disabled, 1..4 = up to N digits after base words) */
  trailingDigitsMax: 0 | 1 | 2 | 3 | 4;
  /** Enable leet substitutions (a->4, e->3, i->1, o->0, s->5), duplicate, and reverse */
  advancedVariants: boolean;
}

export type PatternSegment =
  | string
  | string[]
  | { literal: string; optional?: boolean }
  | { choices: string[]; optional?: boolean }
  | {
      mask: string;
      custom1?: string;
      custom2?: string;
      custom3?: string;
      custom4?: string;
      optional?: boolean;
    }
  | { range: [number, number]; pad?: number; optional?: boolean }
  | { chars: string; minLength: number; maxLength: number };

export interface PatternAttackConfig {
  /** Structured segment slots combined via Cartesian product */
  segments?: PatternSegment[];
  /** Inline brace/mask expressions (e.g. ["{abd,Abd}{12,@,}{,?d?d}"]) */
  patterns?: string[];
}

export type AttackMode = "dictionary" | "mask" | "bruteforce" | "rules";

export type UiAttackTab = "bruteforce" | "dictionary" | "smart" | "mask" | "special";

export interface MaskAttackConfig {
  mask: string;
  custom1: string;
  custom2: string;
  custom3: string;
  custom4: string;
}

export interface BruteForceConfig {
  digits: boolean;
  lower: boolean;
  upper: boolean;
  symbols: boolean;
  customChars: string;
  minLength: number;
  maxLength: number;
}

export type RulePresetId =
  | "capitalize"
  | "upper"
  | "lower"
  | "reverse"
  | "duplicate"
  | "appendDigits"
  | "appendYears"
  | "appendSymbols"
  | "leet";

export interface RulesAttackConfig {
  enabledRules: RulePresetId[];
  includeOriginal: boolean;
}

export type AttackSpec =
  | { mode: "dictionary"; candidates: string[] }
  | { mode: "mask"; config: MaskAttackConfig }
  | { mode: "bruteforce"; config: BruteForceConfig }
  | { mode: "rules"; baseWords: string[]; config: RulesAttackConfig };

export type EngineKind = "browser" | "tauri-hashcat" | "remote-hashcat";

export type EnginePreference = "auto" | "tauri-hashcat" | "remote-hashcat" | "browser";

export type HashcatDeviceMode = "gpu" | "auto" | "cpu";

export type HashcatWorkloadProfile = 1 | 2 | 3 | 4;

export interface HashcatDeviceInfo {
  id: number;
  name: string;
  type: "gpu" | "cpu" | "other";
}

export interface LocalHashcatStatus {
  available: boolean;
  engine: "hashcat-sidecar" | "hashcat-system" | "browser";
  source: "sidecar" | "system" | "none";
  version: string | null;
  gpuAvailable: boolean;
  devices: HashcatDeviceInfo[];
  defaultDeviceMode: HashcatDeviceMode;
}

export type RemoteConnectionMode = "ssh" | "direct";

export type RemoteSshAuthType = "password" | "key";

export interface RemoteSshConfig {
  host: string;
  port: number;
  username: string;
  authType: RemoteSshAuthType;
  /** Private key file path when authType === "key" (empty = auto-detect ~/.ssh/id_ed25519 / id_rsa) */
  keyPath: string;
  /** Remote worker listen port on the GPU server (default 8787) */
  remotePort: number;
  /** Automatically install & start remote worker via SSH if not running */
  autoBootstrap: boolean;
}

export interface RemoteWorkerConfig {
  enabled: boolean;
  /** "ssh" = built-in Tauri auto-SSH direct to remote IP; "direct" = manual endpoint/tunnel */
  connectionMode?: RemoteConnectionMode;
  /** Built-in SSH connection details */
  ssh?: RemoteSshConfig;
  /** Accepts port ("8787"), host:port ("127.0.0.1:8787"), or full URL ("http://127.0.0.1:8787") */
  endpoint: string;
  /** Bearer token generated by the Linux GPU worker */
  token: string;
  /** Automatically connect on startup / config save */
  autoConnect: boolean;
  /** Whether to persist the token in localStorage (false = keep in memory only) */
  rememberToken: boolean;
}

export interface RemoteWorkerHealth {
  ok: boolean;
  version: string;
  engine: "remote-hashcat";
  hashcatAvailable: boolean;
  hashcatVersion: string | null;
  gpuAvailable: boolean;
  defaultDeviceMode: HashcatDeviceMode;
  defaultWorkloadProfile: HashcatWorkloadProfile;
  devices: HashcatDeviceInfo[];
  activeJobId: string | null;
  latencyMs?: number;
}

export interface RemoteWorkerVitals {
  memory: { usedBytes: number; totalBytes: number; usedPercent: number };
  gpu: Array<{ id: number; name: string; tempC: number | null; utilPercent: number | null }>;
  source: "job" | "idle-probe" | "unavailable";
  sampledAt: number;
}

export interface RemoteWorkerState {
  status: "disconnected" | "connecting" | "connected" | "error";
  normalizedUrl: string | null;
  health: RemoteWorkerHealth | null;
  errorMessage: string | null;
  lastCheckedAt: number | null;
}

export interface HashcatComputeSettings {
  enginePreference: EnginePreference;
  deviceMode: HashcatDeviceMode;
  workloadProfile: HashcatWorkloadProfile;
  /** GPU temperature abort threshold in °C (default 95; 0 disables hwmon thermal abort via --hwmon-disable) */
  hwmonTempAbort?: number;
}

export type CrackStatus =
  | "idle"
  | "running"
  | "paused"
  | "found"
  | "exhausted"
  | "cancelled"
  | "error";

export interface CrackProgress {
  tried: number;
  total: number;
  speed: number;
  elapsedMs: number;
  etaSeconds: number | null;
  currentCandidate?: string;
  totalLabel?: string;
  deviceSummary?: string;
  devices?: Array<{ id: number; name: string; tempC: number | null; utilPercent: number | null }>;
}

export interface CrackResult {
  status: "found" | "exhausted" | "cancelled" | "error";
  password?: string;
  tried: number;
  total: number;
  elapsedMs: number;
  avgSpeed: number;
  errorMessage?: string;
}

export interface HistoryRecord {
  id: string;
  timestamp: number;
  fileName: string;
  archiveFormat?: ArchiveFormat;
  encryptionLabel: string;
  attackMode?: AttackMode;
  status: "found" | "exhausted" | "cancelled" | "error";
  password: string | null;
  passwordSaved: boolean;
  attempts: number;
  elapsedMs: number;
  avgSpeed: number;
}

export interface CrackCheckpoint {
  key: string;
  hashKey: string;
  archiveName: string;
  attackMode: AttackMode;
  uiTab?: UiAttackTab;
  summary: string;
  tried: number;
  total: number;
  totalLabel?: string;
  engineKind: EngineKind;
  sessionId?: string;
  updatedAt: number;
}

export interface HashTestedRecord {
  id: string;
  hashKey: string;
  archiveName: string;
  attackMode: AttackMode;
  uiTab?: UiAttackTab;
  summary: string;
  /** For exhausted brute-force runs, remembers charset + maxLength so larger ranges can auto-skip tested lengths */
  bruteCharset?: string;
  bruteMinLength?: number;
  bruteMaxLength?: number;
  status: "exhausted" | "found";
  tried: number;
  updatedAt: number;
}

export type ThemeMode = "dark" | "light";

export type UiExperienceMode = "simple" | "pro";

export interface AppSettings {
  theme: ThemeMode;
  uiMode: UiExperienceMode;
  savePlaintextPassword: boolean;
  checkUpdatesOnStartup: boolean;
  language: "zh-CN";
  compute: HashcatComputeSettings;
  remoteWorker: RemoteWorkerConfig;
}

export type PageKey = "crack" | "history" | "wordlists" | "about" | "settings";

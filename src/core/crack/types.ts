import type {
  ArchiveCrackTarget,
  AttackSpec,
  CrackProgress,
  CrackResult,
  HashcatDeviceMode,
  HashcatWorkloadProfile,
} from "../types.ts";

export interface RecoveryEngineStartOptions {
  target: ArchiveCrackTarget;
  candidates?: string[];
  attack?: AttackSpec;
  hashString?: string | null;
  hashcatMode?: number;
  deviceMode?: HashcatDeviceMode;
  workloadProfile?: HashcatWorkloadProfile;
  /** GPU temperature abort threshold in °C (default 95; 0 = --hwmon-disable) */
  hwmonTempAbort?: number;
  remoteEndpoint?: string;
  remoteToken?: string;
  /** Skip the first N candidates when resuming a previously interrupted run */
  skip?: number;
  /** Persistent Hashcat session identifier for native --session / --restore checkpointing */
  sessionId?: string;
  /** When true and a persisted session restore file exists, restore directly from Hashcat checkpoint */
  restoreSession?: boolean;
  onProgress: (progress: CrackProgress) => void;
  onComplete: (result: CrackResult) => void;
}

/** Pluggable local recovery engine. Browser and Tauri-hashcat share this contract. */
export interface RecoveryEngine {
  start(options: RecoveryEngineStartOptions): void;
  pause(): void;
  resume(): void;
  cancel(): void;
  dispose(): void;
}

export type RecoveryWorkerInboundMessage =
  | { type: "start"; target: ArchiveCrackTarget; candidates?: string[]; attack?: AttackSpec; skip?: number }
  | { type: "pause" }
  | { type: "resume" }
  | { type: "cancel" };

export type RecoveryWorkerOutboundMessage =
  | { type: "progress"; progress: CrackProgress }
  | { type: "complete"; result: CrackResult };

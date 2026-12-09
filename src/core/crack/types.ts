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
  remoteEndpoint?: string;
  remoteToken?: string;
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
  | { type: "start"; target: ArchiveCrackTarget; candidates?: string[]; attack?: AttackSpec }
  | { type: "pause" }
  | { type: "resume" }
  | { type: "cancel" };

export type RecoveryWorkerOutboundMessage =
  | { type: "progress"; progress: CrackProgress }
  | { type: "complete"; result: CrackResult };

import type { ArchiveCrackTarget } from "../types.ts";
import { verifyRar5Candidate } from "./rar5.ts";
import { verifySevenZipCandidate } from "./sevenZip.ts";
import { verifyWinZipAesCandidate } from "./winzipAes.ts";
import { verifyZipCryptoCandidate } from "./zipCrypto.ts";

export async function verifyCandidate(target: ArchiveCrackTarget, password: string): Promise<boolean> {
  if (target?.kind === "winzipAes") return verifyWinZipAesCandidate(target, password);
  if (target?.kind === "zipCrypto") return verifyZipCryptoCandidate(target, password);
  if (target?.kind === "rar5") return verifyRar5Candidate(target, password);
  if (target?.kind === "sevenZip") return verifySevenZipCandidate(target, password);
  throw new Error("碰撞目标类型无效或不受支持。");
}

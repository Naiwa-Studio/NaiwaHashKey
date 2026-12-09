import type { Rar5CrackTarget } from "../types.ts";
import { pbkdf2HmacSha256 } from "./sha256.ts";

const encoder = new TextEncoder();

export function rar5PasswordCheckMaterial(derived32: Uint8Array): Uint8Array {
  const out = new Uint8Array(8);
  for (let i = 0; i < 32; i += 1) out[i % 8] ^= derived32[i];
  return out;
}

function equal(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a[i] ^ b[i];
  return diff === 0;
}

export async function rar5Pbkdf2(password: string, target: Rar5CrackTarget): Promise<Uint8Array> {
  if (target.kdfCount < 1 || target.kdfCount > 20) throw new Error("RAR5 KDF 迭代指数无效或超过浏览器安全上限 20。");
  return pbkdf2HmacSha256(encoder.encode(password), target.salt, (1 << target.kdfCount) + 32, 32);
}

export async function verifyRar5Candidate(target: Rar5CrackTarget, password: string): Promise<boolean> {
  if (
    !target.hasPswCheck ||
    target.pswCheck.length !== 8 ||
    target.pswCheck.every((byte) => byte === 0) ||
    target.kdfCount < 1 ||
    target.kdfCount > 20
  ) return false;
  const derived = await rar5Pbkdf2(password, target);
  return equal(rar5PasswordCheckMaterial(derived), target.pswCheck);
}

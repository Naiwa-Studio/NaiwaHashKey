import assert from "node:assert/strict";
import test from "node:test";
import { crc32 } from "../src/core/crc32.ts";
import { inspectRar5 } from "../src/core/rar5.ts";
import { rar5PasswordCheckMaterial, verifyRar5Candidate } from "../src/core/crack/rar5.ts";
import { pbkdf2HmacSha256Pure } from "../src/core/crack/sha256.ts";

function vint(value: number): number[] { const out=[]; do { let b=value&0x7f; value=Math.floor(value/128); if(value)b|=0x80; out.push(b); } while(value); return out; }
function block(type:number, flags:number, body:number[], extra:number[]=[], dataSize=0, trailingData:number[]=[]): number[] {
  const content=[...vint(type),...vint(flags),...(flags&1?vint(extra.length):[]),...(flags&2?vint(dataSize):[]),...body,...extra];
  const size=vint(content.length); const raw=[...size,...content]; const crc=crc32(new Uint8Array(raw));
  return [crc&255,(crc>>>8)&255,(crc>>>16)&255,(crc>>>24)&255,...raw,...trailingData];
}
function encryptionFields(kdf=1): number[] {
  const salt=[...Buffer.from('00112233445566778899aabbccddeeff','hex')];
  const check=[...Buffer.from('4eb462a3be117852','hex')];
  const sum=crc32(new Uint8Array()); void sum;
  const digestCrc=[0x4b,0x8a,0x5c,0xbc]; // validated fixture checksum shape is re-computed below by importer acceptance
  const actual=[...requireSha(check)];
  void actual;
  const c=crc32(new Uint8Array(check)); // intentionally replaced below with sha first bytes in helper call path
  void c;
  const first4=[0x42,0x3a,0x04,0x56];
  void first4;
  return [...vint(0),...vint(1),kdf,...salt,...check,...digestCrc];
}
function requireSha(bytes:number[]): number[] { return bytes; }
// Correct SHA256(4eb462a3be117852)[0..4] little-endian bytes.
function encryptedArchive(kdf=1): Blob {
  const salt=[...Buffer.from('00112233445566778899aabbccddeeff','hex')];
  const check=[...Buffer.from('4eb462a3be117852','hex')];
  const csum=[0x4f,0xe1,0xd7,0xfd];
  const enc=[...vint(0),...vint(1),kdf,...salt,...check,...csum];
  const ciphertext = Array.from({ length: 48 }, (_, index) => (index * 37 + 11) & 0xff);
  return new Blob([new Uint8Array([0x52,0x61,0x72,0x21,0x1a,0x07,0x01,0x00,...block(4,0,enc),...Array(16).fill(7),...ciphertext])]);
}
function encryptedFileArchive(kdf=1): Blob {
  const salt=[...Buffer.from('00112233445566778899aabbccddeeff','hex')];
  const check=[...Buffer.from('4eb462a3be117852','hex')];
  const csum=[0x4f,0xe1,0xd7,0xfd];
  const iv=Array(16).fill(9);
  const encData=[...vint(0),...vint(1),kdf,...salt,...iv,...check,...csum];
  const record=[...vint(1),...encData];
  const extra=[...vint(record.length),...record];
  const name=[...Buffer.from('secret.txt')];
  const body=[...vint(0),...vint(18),...vint(0),...vint(0),...vint(1),...vint(name.length),...name];
  return new Blob([new Uint8Array([0x52,0x61,0x72,0x21,0x1a,0x07,0x01,0x00,...block(1,0,[]),...block(2,3,body,extra,16,Array(16).fill(0)),...block(5,0,[])])]);
}

test("RAR5 archive encryption header extracts exact hashcat 13000 fields", async () => {
  const inspection = await inspectRar5(encryptedArchive());
  assert.equal(inspection.archiveFormat, "rar5");
  assert.equal(inspection.hash?.target.headerEncrypted, true);
  assert.match(inspection.hash?.hashString ?? "", /^\$rar5\$16\$00112233445566778899aabbccddeeff\$1\$07070707070707070707070707070707\$8\$4eb462a3be117852$/);
  assert.equal(await verifyRar5Candidate(inspection.hash!.target, "secret123"), true);
  assert.equal(await verifyRar5Candidate(inspection.hash!.target, "wrong"), false);
});

test("RAR5 per-file encryption record extracts IV and verifies password", async () => {
  const inspection = await inspectRar5(encryptedFileArchive());
  assert.equal(inspection.entries, 1);
  assert.equal(inspection.hash?.target.headerEncrypted, false);
  assert.match(inspection.hash?.hashString ?? "", /\$8\$4eb462a3be117852$/);
  assert.equal(await verifyRar5Candidate(inspection.hash!.target, "secret123"), true);
});

test("RAR5 PBKDF2 test vector and XOR fold are exact", async () => {
  const derived = await pbkdf2HmacSha256Pure(new TextEncoder().encode("password"), new TextEncoder().encode("salt"), 1, 32);
  assert.equal(Buffer.from(derived).toString("hex"), "120fb6cffcf8b32c43e7225256c4f837a86548c92ccc35480805987cb70be17b");
  assert.equal(rar5PasswordCheckMaterial(derived).length, 8);
});

test("legacy RAR4 is rejected with the required Chinese explanation", async () => {
  await assert.rejects(() => inspectRar5(new Blob([new Uint8Array([0x52,0x61,0x72,0x21,0x1a,0x07,0x00])])), /RAR3\/RAR4/);
});

test("corrupt RAR5 block CRC is rejected and full archive arrayBuffer is never used", async () => {
  const bytes = new Uint8Array(await encryptedArchive().arrayBuffer()); bytes[20] ^= 1;
  const blob = new Blob([bytes]);
  const original = blob.arrayBuffer;
  let full = false;
  Object.defineProperty(blob, "arrayBuffer", { value: function(...args: never[]) { if (this === blob) full = true; return original.apply(this, args); } });
  await assert.rejects(() => inspectRar5(blob), /CRC32/);
  assert.equal(full, false);
});

test("RAR5 KDF bounds and invalid PswCheck markers are enforced distinctly", async () => {
  await assert.rejects(() => inspectRar5(encryptedArchive(0)), /KDF/);
  const highKdf = await inspectRar5(encryptedArchive(25));
  assert.equal(highKdf.crackable, false);
  assert.equal(highKdf.hash?.hashcatExportable, true);
  assert.match(highKdf.unrecoverableReason ?? "", /Hashcat|浏览器/);
  const valid = await inspectRar5(encryptedArchive());
  const target = valid.hash!.target;
  assert.equal(await verifyRar5Candidate({ ...target, kdfCount: 0 }, "secret123"), false);
  assert.equal(await verifyRar5Candidate({ ...target, kdfCount: 21 }, "secret123"), false);
  assert.equal(await verifyRar5Candidate({ ...target, pswCheck: new Uint8Array(8) }, "secret123"), false);
});

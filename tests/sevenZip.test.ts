import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { createCipheriv } from "node:crypto";
import { inspectSevenZip, makeHash, validateDecryptedSevenZipHeader } from "../src/core/sevenZip.ts";
import { sevenZipKey, verifySevenZipCandidate } from "../src/core/crack/sevenZip.ts";
import { crc32 } from "../src/core/crc32.ts";

function blob(name: string): Blob { return new Blob([readFileSync(`tests/fixtures/${name}`)]); }

test("real 7z data-encrypted Copy/LZMA/LZMA2 fixtures verify and export exact $7z$ fields", async () => {
  const cases: Array<[string, string, number]> = [
    ["mhe-off-copy.7z", "copy", 0],
    ["mhe-off-lzma.7z", "lzma", 1],
    ["mhe-off-lzma2.7z", "lzma2", 2],
  ];
  for (const [file, codec, dataType] of cases) {
    const inspection = await inspectSevenZip(blob(file));
    assert.equal(inspection.crackable, true, file);
    assert.equal(inspection.hash?.target.headerEncrypted, false);
    assert.equal(inspection.hash?.target.innerCodec, codec);
    assert.match(inspection.hash?.hashString ?? "", new RegExp(`^\\$7z\\$${dataType}\\$19\\$0\\$\\$16\\$[0-9a-f]{32}\\$`));
    assert.equal(await verifySevenZipCandidate(inspection.hash!.target, "secret123"), true, file);
    assert.equal(await verifySevenZipCandidate(inspection.hash!.target, "wrong-password"), false, file);
  }
});

test("real 7z encrypted-header fixtures verify decrypted header structure and CRC", async () => {
  for (const file of ["mhe-on-copy.7z", "mhe-on-lzma.7z"]) {
    const inspection = await inspectSevenZip(blob(file));
    assert.equal(inspection.crackable, true, file);
    assert.equal(inspection.hash?.target.headerEncrypted, true);
    assert.match(inspection.hash?.hashString ?? "", /^\$7z\$/);
    assert.equal(await verifySevenZipCandidate(inspection.hash!.target, "secret123"), true, file);
    assert.equal(await verifySevenZipCandidate(inspection.hash!.target, "wrong-password"), false, file);
  }
});

test("corrupt signature/header CRC is rejected and bounded slices avoid full-arrayBuffer inspection", async () => {
  await assert.rejects(() => inspectSevenZip(new Blob([new Uint8Array(32)])), /7z/);
  const bytes = new Uint8Array(readFileSync("tests/fixtures/mhe-off-copy.7z")); bytes[70] ^= 1;
  await assert.rejects(() => inspectSevenZip(new Blob([bytes])), /CRC32|损坏/);
  const original = new Blob([readFileSync("tests/fixtures/mhe-off-copy.7z")]);
  let whole = false;
  const originalRead = original.arrayBuffer;
  Object.defineProperty(original, "arrayBuffer", { value: function(...args: never[]) { if (this === original) whole = true; return originalRead.apply(this, args); } });
  await inspectSevenZip(original);
  assert.equal(whole, false);
});

test("empty, zero-size, CRC-less, malformed-length, and unsupported targets are strictly rejected", async () => {
  const inspection = await inspectSevenZip(blob("mhe-off-copy.7z"));
  const target = inspection.hash!.target;
  assert.equal(await verifySevenZipCandidate({ ...target, encryptedData: new Uint8Array() }, "secret123"), false);
  assert.equal(await verifySevenZipCandidate({ ...target, unpackedSize: 0 }, "secret123"), false);
  assert.equal(await verifySevenZipCandidate({ ...target, uncompressedSize: 0 }, "secret123"), false);
  assert.equal(await verifySevenZipCandidate({ ...target, crc32: null, decryptedCrc32: null }, "secret123"), false);
  assert.equal(await verifySevenZipCandidate({ ...target, encryptedData: target.encryptedData.slice(0, -1) }, "secret123"), false);
  assert.equal(await verifySevenZipCandidate({ ...target, unpackedSize: target.encryptedData.length + 1 }, "secret123"), false);
  assert.equal(await verifySevenZipCandidate({ ...target, innerCodec: "unknown" }, "secret123"), false);
});

test("7z UINT64 0xff form is decoded and huge stream counts are rejected before allocation", () => {
  const u64ff = (value: bigint) => [0xff, ...Array.from({ length: 8 }, (_, i) => Number((value >> BigInt(i * 8)) & 0xffn))];
  const valid = new Uint8Array([0x01, 0x04, 0x06, ...u64ff(1n), 0x00, 0x09, 0x00, 0x00, 0x00]);
  assert.equal(validateDecryptedSevenZipHeader(valid), true);
  const huge = new Uint8Array([0x01, 0x04, 0x06, 0x00, ...u64ff(BigInt(Number.MAX_SAFE_INTEGER)), 0x09, 0x00, 0x00, 0x00]);
  assert.equal(validateDecryptedSevenZipHeader(huge), false);
});

test("hashcat 11600 rejects numCyclesPower 63 while preserving the browser target", async () => {
  const inspection = await inspectSevenZip(blob("mhe-off-copy.7z"));
  const target = { ...inspection.hash!.target, numCyclesPower: 63 };
  const exported = makeHash(target);
  assert.equal(exported.hashcatExportable, false);
  assert.equal(exported.hashString, null);
  assert.match(exported.hashcatExportNotice ?? "", /0 到 31|hashcat 11600/);
});

function u32le(value: number): number[] {
  return [value & 0xff, (value >>> 8) & 0xff, (value >>> 16) & 0xff, (value >>> 24) & 0xff];
}

function makeMultiSubstreamCopyArchive(): Uint8Array {
  const first = Buffer.from("X");
  const second = Buffer.from("hello");
  const folderPlain = Buffer.concat([first, second]);
  const iv = Buffer.alloc(16);
  iv[0] = 1;
  const key = Buffer.from(sevenZipKey("secret123", new Uint8Array(), 1));
  const padded = Buffer.alloc(16);
  folderPlain.copy(padded);
  const cipher = createCipheriv("aes-256-cbc", key, iv);
  cipher.setAutoPadding(false);
  const encrypted = Buffer.concat([cipher.update(padded), cipher.final()]);
  const props = [0x41, 0x0f, ...iv];
  const secondCrc = crc32(new Uint8Array(second));
  const header = Buffer.from([
    0x01, 0x04,
    0x06, 0x00, 0x01, 0x09, encrypted.length, 0x00,
    0x07, 0x0b, 0x01, 0x00,
    0x01, 0x24, 0x06, 0xf1, 0x07, 0x01, props.length, ...props,
    0x0c, folderPlain.length,
    0x00,
    0x08, 0x0d, 0x02, 0x09, first.length, 0x0a, 0x00, 0x40, ...u32le(secondCrc), 0x00,
    0x00,
    0x00,
  ]);
  const signature = Buffer.alloc(32);
  Buffer.from([0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c, 0x00, 0x04]).copy(signature);
  signature.writeBigUInt64LE(BigInt(encrypted.length), 12);
  signature.writeBigUInt64LE(BigInt(header.length), 20);
  signature.writeUInt32LE(crc32(header), 28);
  signature.writeUInt32LE(crc32(signature.subarray(12, 32)), 8);
  return new Uint8Array(Buffer.concat([signature, encrypted, header]));
}

test("multi-substream solid folder selects and verifies a later valid substream at its exact offset", async () => {
  const inspection = await inspectSevenZip(new Blob([makeMultiSubstreamCopyArchive()]));
  assert.equal(inspection.crackable, true, inspection.unrecoverableReason);
  const target = inspection.hash?.target;
  assert.ok(target);
  assert.equal(target.substreamOffset, 1);
  assert.equal(target.uncompressedSize, 5);
  assert.equal(target.folderUnpackedPrefixSize, 6);
  assert.equal(target.folderUncompressedSize, 6);
  assert.equal(target.crc32, crc32(new Uint8Array(Buffer.from("hello"))));
  assert.equal(inspection.hash?.hashcatExportable, false);
  assert.equal(inspection.hash?.hashString, null);
  assert.match(inspection.hash?.hashcatExportNotice ?? "", /后续子流|hashcat 11600/);
  assert.equal(await verifySevenZipCandidate(target, "secret123"), true);
  assert.equal(await verifySevenZipCandidate(target, "wrong-password"), false);
});

test("hundreds of repeated zero-sized header properties are rejected under the explicit iteration budget", () => {
  const crafted = [0x01, 0x02];
  for (let index = 0; index < 300; index += 1) crafted.push(0x99, 0x00);
  crafted.push(0x00, 0x00);
  const started = performance.now();
  assert.equal(validateDecryptedSevenZipHeader(new Uint8Array(crafted)), false);
  assert.equal(performance.now() - started < 50, true);
});

function makeMultiSubstreamLzmaArchive(): Uint8Array {
  const folderPlain = Buffer.from("abc ".repeat(15) + "abc\n");
  const packedLzma = Buffer.from("0030988892e9b08d50f04000", "hex");
  const firstSize = 10;
  const second = folderPlain.subarray(firstSize);
  const iv = Buffer.alloc(16);
  iv[0] = 1;
  const key = Buffer.from(sevenZipKey("secret123", new Uint8Array(), 1));
  const padded = Buffer.alloc(16);
  packedLzma.copy(padded);
  const cipher = createCipheriv("aes-256-cbc", key, iv);
  cipher.setAutoPadding(false);
  const encrypted = Buffer.concat([cipher.update(padded), cipher.final()]);
  const aesProps = [0x41, 0x0f, ...iv];
  const lzmaProps = Buffer.from("5d00100000", "hex");
  const secondCrc = crc32(new Uint8Array(second));
  const header = Buffer.from([
    0x01, 0x04,
    0x06, 0x00, 0x01, 0x09, encrypted.length, 0x00,
    0x07, 0x0b, 0x01, 0x00,
    0x02,
    0x24, 0x06, 0xf1, 0x07, 0x01, aesProps.length, ...aesProps,
    0x23, 0x03, 0x01, 0x01, lzmaProps.length, ...lzmaProps,
    0x01, 0x00,
    0x0c, packedLzma.length, folderPlain.length,
    0x00,
    0x08, 0x0d, 0x02, 0x09, firstSize, 0x0a, 0x00, 0x40, ...u32le(secondCrc), 0x00,
    0x00,
    0x00,
  ]);
  const signature = Buffer.alloc(32);
  Buffer.from([0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c, 0x00, 0x04]).copy(signature);
  signature.writeBigUInt64LE(BigInt(encrypted.length), 12);
  signature.writeBigUInt64LE(BigInt(header.length), 20);
  signature.writeUInt32LE(crc32(header), 28);
  signature.writeUInt32LE(crc32(signature.subarray(12, 32)), 8);
  return new Uint8Array(Buffer.concat([signature, encrypted, header]));
}

test("multi-substream LZMA folder verifies the exact later substream after bounded prefix decoding", async () => {
  const inspection = await inspectSevenZip(new Blob([makeMultiSubstreamLzmaArchive()]));
  assert.equal(inspection.crackable, true, inspection.unrecoverableReason);
  const target = inspection.hash?.target;
  assert.ok(target);
  assert.equal(target.innerCodec, "lzma");
  assert.equal(target.substreamOffset, 10);
  assert.equal(target.uncompressedSize, 54);
  assert.equal(target.folderUnpackedPrefixSize, 64);
  assert.equal(target.crc32, crc32(new Uint8Array(Buffer.from("abc ".repeat(15) + "abc\n").subarray(10))));
  assert.equal(await verifySevenZipCandidate(target, "secret123"), true);
  assert.equal(await verifySevenZipCandidate(target, "wrong-password"), false);
});

test("unencrypted compressed EncodedHeader (0x17) decodes inner kHeader for solid -mhe=off archives", async () => {
  const plain = Buffer.from("solid-header-test-content");
  const iv = Buffer.alloc(16);
  iv[0] = 7;
  const key = Buffer.from(sevenZipKey("hdrpass123", new Uint8Array(), 1));
  const padded = Buffer.alloc(Math.ceil(plain.length / 16) * 16);
  plain.copy(padded);
  const cipher = createCipheriv("aes-256-cbc", key, iv);
  cipher.setAutoPadding(false);
  const encrypted = Buffer.concat([cipher.update(padded), cipher.final()]);
  const aesProps = [0x41, 0x0f, ...iv];
  const plainCrc = crc32(new Uint8Array(plain));

  // Inner raw kHeader (0x01) describing the encrypted data stream at offset 0
  const innerHeader = Buffer.from([
    0x01, 0x04,
    0x06, 0x00, 0x01, 0x09, encrypted.length, 0x00,
    0x07, 0x0b, 0x01, 0x00,
    0x01,
    0x24, 0x06, 0xf1, 0x07, 0x01, aesProps.length, ...aesProps,
    0x0c, plain.length,
    0x0a, 0x01, ...u32le(plainCrc),
    0x00,
    0x00,
    0x00,
  ]);

  // Wrap innerHeader inside an unencrypted Copy-encoded kEncodedHeader (0x17)
  // StreamsInfo: PackInfo(packPos=encrypted.length, numPackStreams=1, size=innerHeader.length)
  //              UnpackInfo(1 folder, 1 Copy coder [0x01, 0x00], unpackSize=innerHeader.length, CRC=crc32(innerHeader))
  const headerCrc = crc32(new Uint8Array(innerHeader));
  const encodedHeader = Buffer.from([
    0x17,
    0x06, encrypted.length, 0x01, 0x09, innerHeader.length, 0x00,
    0x07, 0x0b, 0x01, 0x00,
    0x01, 0x01, 0x00,
    0x0c, innerHeader.length,
    0x0a, 0x01, ...u32le(headerCrc),
    0x00,
    0x00,
  ]);

  const payload = Buffer.concat([encrypted, innerHeader]);
  const signature = Buffer.alloc(32);
  Buffer.from([0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c, 0x00, 0x04]).copy(signature);
  signature.writeBigUInt64LE(BigInt(payload.length), 12);
  signature.writeBigUInt64LE(BigInt(encodedHeader.length), 20);
  signature.writeUInt32LE(crc32(new Uint8Array(encodedHeader)), 28);
  signature.writeUInt32LE(crc32(new Uint8Array(signature.subarray(12, 32))), 8);

  const archive = new Uint8Array(Buffer.concat([signature, payload, encodedHeader]));
  const inspection = await inspectSevenZip(new Blob([archive]));
  assert.equal(inspection.crackable, true, inspection.unrecoverableReason);
  const target = inspection.hash?.target;
  assert.ok(target);
  assert.equal(target.headerEncrypted, false);
  assert.equal(await verifySevenZipCandidate(target, "hdrpass123"), true);
  assert.equal(await verifySevenZipCandidate(target, "wrong-password"), false);
});

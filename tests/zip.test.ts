import assert from "node:assert/strict";
import test from "node:test";
import { Uint8ArrayReader, Uint8ArrayWriter, ZipReader } from "@zip.js/zip.js";
import { verifyCandidate } from "../src/core/crack/browserEngine.ts";
import { inspectZip, ZipInspectionError } from "../src/core/zip.ts";
import {
  asBlob,
  centralDirectoryOffset,
  concat,
  createManualAesFixture,
  createManualZip,
  createPlainFixture,
  createZipCryptoFixture,
  createZipJsAesFixture,
  mutateAesExtraFields,
  u16,
  u32,
} from "./helpers/zipFixtures.ts";

async function assertZipCryptoRoundTrip(zip: Uint8Array, password: string, expected: string): Promise<void> {
  const reader = new ZipReader(new Uint8ArrayReader(zip));
  try {
    const [entry] = await reader.getEntries();
    const plain = await entry.getData(new Uint8ArrayWriter(), { password });
    assert.equal(new TextDecoder().decode(plain), expected);
  } finally {
    await reader.close();
  }
}

class NoFullArrayBufferBlob extends Blob {
  override arrayBuffer(): Promise<ArrayBuffer> {
    throw new Error("inspection attempted to materialize the full archive");
  }
}

class SliceTrackingBlob extends Blob {
  readonly sliceCalls: Array<{ start: number; end: number }> = [];

  override slice(start = 0, end = this.size, contentType?: string): Blob {
    this.sliceCalls.push({ start, end });
    return super.slice(start, end, contentType);
  }
}

function localPayloadRange(zip: Uint8Array, offset: number): { start: number; end: number } {
  const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  const compressedSize = view.getUint32(offset + 18, true);
  const filenameLength = view.getUint16(offset + 26, true);
  const extraLength = view.getUint16(offset + 28, true);
  const start = offset + 30 + filenameLength + extraLength;
  return { start, end: start + compressedSize };
}

test("ZipCrypto Store without data descriptor: inspect, hash, correct/wrong verification", async () => {
  const password = "correct horse";
  const content = "store-me store-me store-me";
  const zip = createZipCryptoFixture({
    password,
    compressionMethod: 0,
    useDataDescriptor: false,
    content,
  });
  await assertZipCryptoRoundTrip(zip, password, content);

  const inspection = await inspectZip(asBlob(zip));
  assert.equal(inspection.primaryEncryption, "zipCrypto");
  assert.equal(inspection.crackable, true);
  assert.ok(inspection.hash);
  assert.equal(inspection.hash.format, "pkzip2");
  // hashcat 17210 is the single-entry Store/uncompressed mode.
  assert.equal(inspection.hash.hashcatMode, 17210);
  assert.match(inspection.hash.hashString, /^\$pkzip2\$1\*1\*2\*0\*[0-9a-f]+\*[0-9a-f]+\*[0-9a-f]{8}\*0\*[0-9a-f]+\*0\*[0-9a-f]+\*[0-9a-f]{4}\*[0-9a-f]{4}\*[0-9a-f]+\*\$\/pkzip2\$$/);

  const target = inspection.hash.target;
  assert.equal(target.kind, "zipCrypto");
  if (target.kind !== "zipCrypto") return;
  assert.equal(target.compressionMethod, 0);
  assert.equal(target.usesModTimeCheck, false);
  assert.equal(target.checkByte, (target.crc32 >>> 24) & 0xff);
  assert.equal(target.encryptedData.length, target.compressedSize);
  assert.equal(await verifyCandidate(target, password), true);
  assert.equal(await verifyCandidate(target, "wrong-password"), false);
});

test("ZipCrypto Deflate without data descriptor: inspect, hash, correct/wrong verification", async () => {
  const password = " deflate secret ";
  const content = "deflate me deflate me deflate me deflate me";
  const zip = createZipCryptoFixture({
    password,
    compressionMethod: 8,
    useDataDescriptor: false,
    content,
  });
  await assertZipCryptoRoundTrip(zip, password, content);

  const inspection = await inspectZip(asBlob(zip));
  assert.equal(inspection.crackable, true);
  assert.ok(inspection.hash);
  // hashcat 17200 is the single-entry Deflate/compressed mode.
  assert.equal(inspection.hash.hashcatMode, 17200);
  const target = inspection.hash.target;
  assert.equal(target.kind, "zipCrypto");
  if (target.kind !== "zipCrypto") return;
  assert.equal(target.compressionMethod, 8);
  assert.equal(target.usesModTimeCheck, false);
  assert.equal(await verifyCandidate(target, password), true);
  assert.equal(await verifyCandidate(target, "wrong-password"), false);
});

test("ZipCrypto bit-3 data descriptor uses DOS time high byte and verifies exactly", async () => {
  const password = "descriptor-password";
  const content = "content protected with a data descriptor";
  const zip = createZipCryptoFixture({
    password,
    compressionMethod: 8,
    useDataDescriptor: true,
    content,
  });
  await assertZipCryptoRoundTrip(zip, password, content);

  const inspection = await inspectZip(asBlob(zip));
  assert.equal(inspection.crackable, true);
  assert.ok(inspection.hash);
  const target = inspection.hash.target;
  assert.equal(target.kind, "zipCrypto");
  if (target.kind !== "zipCrypto") return;
  assert.equal(target.usesModTimeCheck, true);
  assert.equal(target.checkByte, (target.dosModTime >>> 8) & 0xff);
  const hashFields = inspection.hash.hashString?.split("*") ?? [];
  assert.equal(hashFields[11], ((target.crc32 >>> 16) & 0xffff).toString(16).padStart(4, "0"));
  assert.equal(hashFields[12], (target.dosModTime & 0xffff).toString(16).padStart(4, "0"));
  assert.equal(await verifyCandidate(target, password), true);
  assert.equal(await verifyCandidate(target, "wrong-password"), false);
});

const AES_BITS = { 1: 128, 2: 192, 3: 256 } as const;

for (const strength of [1, 2, 3] as const) {
  test(`WinZip AES-${AES_BITS[strength]}: inspect, $zip2$ extraction, correct/wrong verification`, async () => {
    const password = `aes-${strength}-password`;
    const zip = await createZipJsAesFixture({
      password,
      strength,
      compressionLevel: strength === 1 ? 0 : 9,
    });
    const inspection = await inspectZip(asBlob(zip));
    assert.equal(inspection.primaryEncryption, `aes${AES_BITS[strength]}`);
    assert.equal(inspection.crackable, true);
    assert.ok(inspection.hash);
    assert.equal(inspection.hash.format, "zip2");
    assert.equal(inspection.hash.hashcatMode, 13600);
    assert.match(
      inspection.hash.hashString,
      /^\$zip2\$\*0\*[123]\*0\*[0-9a-f]+\*[0-9a-f]{4}\*[0-9a-f]+\*(?:[0-9a-f]{2})*\*[0-9a-f]{20}\*\$\/zip2\$$/,
    );

    const target = inspection.hash.target;
    assert.equal(target.kind, "winzipAes");
    if (target.kind !== "winzipAes") return;
    assert.equal(target.aesStrength, strength);
    assert.equal(target.salt.length, 4 + strength * 4);
    assert.equal(target.pwdVerify.length, 2);
    assert.equal(target.authCode.length, 10);
    assert.equal(await verifyCandidate(target, password), true);
    assert.equal(await verifyCandidate(target, "wrong-password"), false);
  });
}

test("AES target selection chooses the smallest non-empty encrypted entry", async () => {
  const zip = await createZipJsAesFixture({
    password: "shared-password",
    strength: 1,
    entries: [
      { name: "large.txt", content: "large".repeat(100) },
      { name: "small.txt", content: "tiny" },
    ],
  });
  const inspection = await inspectZip(asBlob(zip));
  assert.equal(inspection.hash?.targetEntryName, "small.txt");
});

test("ZIP64 extra fields in local headers are handled for WinZip AES entries", async () => {
  const password = "zip64-aes-password";
  const zip = await createZipJsAesFixture({ password, strength: 3, zip64: true });
  const inspection = await inspectZip(asBlob(zip));
  assert.equal(inspection.crackable, true);
  assert.equal(inspection.hash?.target.kind, "winzipAes");
  assert.ok(inspection.hash);
  assert.equal(await verifyCandidate(inspection.hash.target, password), true);
});

test("non-encrypted ZIP is reported cleanly as non-crackable", async () => {
  const inspection = await inspectZip(asBlob(await createPlainFixture()));
  assert.equal(inspection.primaryEncryption, "none");
  assert.equal(inspection.primaryEncryptionLabel, "无加密");
  assert.equal(inspection.crackable, false);
  assert.equal(inspection.hash, null);
  assert.match(inspection.unrecoverableReason ?? "", /未使用密码加密/);
});

test("empty and directory-only ZIPs are handled cleanly", async () => {
  const empty = await inspectZip(asBlob(createManualZip([])));
  assert.equal(empty.entries, 0);
  assert.equal(empty.directories, 0);
  assert.equal(empty.crackable, false);

  const directoryOnly = await inspectZip(asBlob(createManualZip([{ name: "folder/", data: "" }])));
  assert.equal(directoryOnly.entries + directoryOnly.directories >= 0, true);
  assert.equal(directoryOnly.crackable, false);
});

test("strong encryption flag is reported as unknown/non-crackable rather than a crack target", async () => {
  const zip = createManualZip([
    {
      name: "strong.bin",
      data: "strong encrypted placeholder",
      password: "pw",
      compressionMethod: 0,
      strongEncryptionFlag: true,
    },
  ]);
  const inspection = await inspectZip(asBlob(zip));
  assert.equal(inspection.primaryEncryption, "unknown");
  assert.equal(inspection.crackable, false);
  assert.equal(inspection.hash, null);
  assert.match(inspection.unrecoverableReason ?? "", /强加密|无法识别/);
});

test("corrupted bytes and truncated archives raise ZipInspectionError", async () => {
  await assert.rejects(() => inspectZip(new Blob([new Uint8Array([1, 2, 3, 4])])), ZipInspectionError);
  const zip = createZipCryptoFixture({ password: "pw", compressionMethod: 0, useDataDescriptor: false });
  await assert.rejects(() => inspectZip(asBlob(zip.slice(0, Math.max(1, zip.length - 20)))), ZipInspectionError);
});

test("0-byte ZipCrypto Store entries are inspectable, exportable, and exactly verifiable", async () => {
  const password = "empty-store-password";
  const zip = createZipCryptoFixture({
    password,
    compressionMethod: 0,
    useDataDescriptor: false,
    content: "",
  });
  const inspection = await inspectZip(asBlob(zip));
  assert.equal(inspection.crackable, true);
  assert.ok(inspection.hash);
  assert.equal(inspection.hash.hashcatExportable, true);
  assert.equal(typeof inspection.hash.hashString, "string");
  const target = inspection.hash.target;
  assert.equal(target.kind, "zipCrypto");
  if (target.kind !== "zipCrypto") return;
  assert.equal(target.uncompressedSize, 0);
  assert.equal(target.crc32, 0);
  assert.equal(target.encryptedData.length, 12);
  assert.equal(await verifyCandidate(target, password), true);
  assert.equal(await verifyCandidate(target, "wrong"), false);
});

test("0-byte ZipCrypto Deflate entries work with and without the empty final deflate block", async () => {
  const password = "empty-deflate-password";
  for (const omitEmptyBlock of [false, true]) {
    const zip = createManualZip([
      {
        name: "empty.txt",
        data: "",
        password,
        compressionMethod: 8,
        compressedDataOverride: omitEmptyBlock ? new Uint8Array(0) : undefined,
      },
    ]);
    const inspection = await inspectZip(asBlob(zip));
    assert.equal(inspection.crackable, true);
    assert.ok(inspection.hash);
    const target = inspection.hash.target;
    assert.equal(target.kind, "zipCrypto");
    if (target.kind !== "zipCrypto") continue;
    assert.equal(target.uncompressedSize, 0);
    assert.equal(target.crc32, 0);
    assert.equal(target.encryptedData.length, omitEmptyBlock ? 12 : 14);
    assert.equal(await verifyCandidate(target, password), true, `omitEmptyBlock=${omitEmptyBlock}`);
    assert.equal(await verifyCandidate(target, "wrong"), false);
  }
});

test("0-byte WinZip AES payload produces the legal mode-13600 empty-data token and verifies", async () => {
  const password = "empty-aes-password";
  const zip = createManualAesFixture({ password });
  const inspection = await inspectZip(asBlob(zip));
  assert.equal(inspection.primaryEncryption, "aes128");
  assert.equal(inspection.crackable, true);
  assert.ok(inspection.hash);
  assert.equal(inspection.hash.hashcatExportable, true);
  assert.match(inspection.hash.hashString ?? "", /\*0\*\*[0-9a-f]{20}\*\$\/zip2\$$/);
  const target = inspection.hash.target;
  assert.equal(target.kind, "winzipAes");
  if (target.kind !== "winzipAes") return;
  assert.equal(target.encryptedData.length, 0);
  assert.equal(target.salt.length, 8);
  assert.equal(target.authCode.length, 10);
  assert.equal(await verifyCandidate(target, password), true);
  assert.equal(await verifyCandidate(target, "wrong"), false);
});

test("oversized ZipCrypto encrypted data is locally crackable but not hashcat-exportable", async () => {
  const oversizedPlaintext = new Uint8Array(327_669); // + 12-byte header => 327,681 encrypted bytes
  const zip = createManualZip([
    { name: "oversized.bin", data: oversizedPlaintext, password: "pw", compressionMethod: 0 },
  ]);
  const inspection = await inspectZip(asBlob(zip));
  assert.equal(inspection.crackable, true);
  assert.ok(inspection.hash);
  assert.equal(inspection.hash.hashcatExportable, false);
  assert.equal(inspection.hash.hashString, null);
  assert.match(inspection.hash.hashcatExportNotice ?? "", /320 KiB|327,680/);
});

test("oversized WinZip AES encrypted payload is locally crackable but not hashcat-exportable", async () => {
  const zip = createManualAesFixture({
    password: "pw",
    encryptedPayload: new Uint8Array(8 * 1024 * 1024 + 1),
  });
  const inspection = await inspectZip(asBlob(zip));
  assert.equal(inspection.crackable, true);
  assert.ok(inspection.hash);
  assert.equal(inspection.hash.hashcatExportable, false);
  assert.equal(inspection.hash.hashString, null);
  assert.match(inspection.hash.hashcatExportNotice ?? "", /8 MiB|8,388,608/);
});

test("ZipCrypto entries declaring over 64 MiB uncompressed skip target payload reads entirely", async () => {
  const zip = createZipCryptoFixture({
    password: "pw",
    compressionMethod: 0,
    useDataDescriptor: false,
    content: "x".repeat(80_000),
  }).slice();
  const payloadRange = localPayloadRange(zip, 0);
  const central = centralDirectoryOffset(zip);
  const tooLarge = 64 * 1024 * 1024 + 1;
  zip[central + 24] = tooLarge & 0xff;
  zip[central + 25] = (tooLarge >>> 8) & 0xff;
  zip[central + 26] = (tooLarge >>> 16) & 0xff;
  zip[central + 27] = (tooLarge >>> 24) & 0xff;

  const blob = new SliceTrackingBlob([zip]);
  const inspection = await inspectZip(blob);
  assert.equal(inspection.hash, null);
  assert.equal(inspection.crackable, false);
  assert.match(inspection.unrecoverableReason ?? "", /64 MiB|内存溢出/);
  assert.equal(
    blob.sliceCalls.some(({ start, end }) => start === payloadRange.start && end === payloadRange.end),
    false,
    "browser-ineligible target payload must never be sliced/materialized",
  );
});

test("large archive inspection never invokes arrayBuffer on the full source Blob", async () => {
  const zip = createManualZip([
    { name: "large.bin", data: new Uint8Array(327_669), password: "pw", compressionMethod: 0 },
  ]);
  const inspection = await inspectZip(new NoFullArrayBufferBlob([zip]));
  assert.equal(inspection.crackable, true);
  assert.equal(inspection.hash?.targetEntryName, "large.bin");
  assert.equal(inspection.hash?.target.kind, "zipCrypto");
});

test("inspection reads the payload slice for only the single chosen target entry", async () => {
  const zip = createManualZip([
    { name: "large.txt", data: "L".repeat(100), password: "pw", compressionMethod: 0 },
    { name: "small.txt", data: "tiny", password: "pw", compressionMethod: 0 },
  ]);
  const firstRange = localPayloadRange(zip, 0);
  const secondOffset = firstRange.end;
  const secondRange = localPayloadRange(zip, secondOffset);
  const blob = new SliceTrackingBlob([zip]);

  const inspection = await inspectZip(blob);
  assert.equal(inspection.hash?.targetEntryName, "small.txt");
  assert.equal(
    blob.sliceCalls.some(({ start, end }) => start === secondRange.start && end === secondRange.end),
    true,
    "the chosen small target payload should be read exactly through its bounded slice",
  );
  assert.equal(
    blob.sliceCalls.some(({ start, end }) => start === firstRange.start && end === firstRange.end),
    false,
    "the unchosen larger target payload must not be materialized",
  );
});

test("mixed AES+ZipCrypto archives choose the smallest encrypted payload across both families", async () => {
  const zipCryptoSmaller = createManualZip([
    { name: "aes.bin", aes: { password: "pw", strength: 1, encryptedPayload: new Uint8Array(40) } },
    { name: "small.txt", data: "tiny", password: "pw", compressionMethod: 0 },
  ]);
  const first = await inspectZip(asBlob(zipCryptoSmaller));
  assert.equal(first.hash?.targetEntryName, "small.txt");
  assert.equal(first.hash?.target.kind, "zipCrypto");

  const aesSmaller = createManualZip([
    { name: "aes.bin", aes: { password: "pw", strength: 1, encryptedPayload: new Uint8Array(2) } },
    { name: "large.txt", data: "this plaintext is much larger than two bytes", password: "pw", compressionMethod: 0 },
  ]);
  const second = await inspectZip(asBlob(aesSmaller));
  assert.equal(second.hash?.targetEntryName, "aes.bin");
  assert.equal(second.hash?.target.kind, "winzipAes");
});

test("target selection prefers a hashcat-exportable target over a non-exportable oversized target", async () => {
  const zip = createManualZip([
    { name: "big-zipcrypto.bin", data: new Uint8Array(327_669), password: "pw", compressionMethod: 0 },
    { name: "exportable-aes.bin", aes: { password: "pw", strength: 1, encryptedPayload: new Uint8Array(400_000) } },
  ]);
  const inspection = await inspectZip(asBlob(zip));
  assert.equal(inspection.hash?.targetEntryName, "exportable-aes.bin");
  assert.equal(inspection.hash?.target.kind, "winzipAes");
  assert.equal(inspection.hash?.hashcatExportable, true);
});

test("ZipCrypto hash uses the actual local-header archive offset for a second entry", async () => {
  const zip = createManualZip([
    { name: "plain.txt", data: "x".repeat(31), compressionMethod: 0 },
    { name: "secret.txt", data: "secret", password: "pw", compressionMethod: 0 },
  ]);
  const inspection = await inspectZip(asBlob(zip));
  const parts = inspection.hash?.hashString?.split("*") ?? [];
  assert.equal(inspection.hash?.targetEntryName, "secret.txt");
  assert.equal(parts[7], "46"); // 70 decimal: 30-byte header + 9-byte name + 31 bytes of first entry data
  assert.equal(parts[8], "0");
});

function u64le(value: number): Uint8Array {
  const out = new Uint8Array(8);
  new DataView(out.buffer).setBigUint64(0, BigInt(value), true);
  return out;
}

test("valid ZIP64 local extra fields resolve 0xffffffff size sentinels", async () => {
  const plain = new TextEncoder().encode("abc");
  const encryptedCompressedSize = plain.length + 12;
  const zip64Extra = concat([
    u16(0x0001),
    u16(16),
    u64le(plain.length),
    u64le(encryptedCompressedSize),
  ]);
  const zip = createManualZip([
    {
      name: "zip64.bin",
      data: plain,
      password: "pw",
      compressionMethod: 0,
      localCompressedSizeOverride: 0xffffffff,
      localUncompressedSizeOverride: 0xffffffff,
      localExtraFields: zip64Extra,
    },
  ]);
  const inspection = await inspectZip(asBlob(zip));
  assert.equal(inspection.crackable, true);
  assert.equal(inspection.hash?.target.kind, "zipCrypto");
});

test("unresolved ZIP64 local size sentinels are rejected", async () => {
  const zip = createManualZip([
    {
      name: "bad-zip64.bin",
      data: "abc",
      password: "pw",
      compressionMethod: 0,
      localCompressedSizeOverride: 0xffffffff,
    },
  ]);
  await assert.rejects(() => inspectZip(asBlob(zip)), /ZIP64/);
});

function aesExtraFieldBytes(strength: number, additionalBytes = new Uint8Array(0)): Uint8Array {
  const data = concat([
    u16(2),
    u16(0x4541),
    new Uint8Array([strength]),
    u16(0),
    additionalBytes,
  ]);
  return concat([u16(0x9901), u16(data.length), data]);
}

function zip64LocalSizeExtra(uncompressedSize: number, compressedSize: number, trailingBytes = 0): Uint8Array {
  const trailing = new Uint8Array(trailingBytes);
  return concat([
    u16(0x0001),
    u16(16 + trailingBytes),
    u64le(uncompressedSize),
    u64le(compressedSize),
    trailing,
  ]);
}

test("duplicate WinZip AES and ZIP64 extra field records are rejected", async () => {
  const aesExtra = aesExtraFieldBytes(1);
  const duplicateAes = createManualZip([
    {
      name: "duplicate-aes.bin",
      aes: { password: "pw", strength: 1, encryptedPayload: new Uint8Array(0) },
      localExtraFields: concat([aesExtra, aesExtra]),
    },
  ]);
  await assert.rejects(() => inspectZip(asBlob(duplicateAes)), /AES|重复/);

  const plain = new TextEncoder().encode("abc");
  const zip64Extra = zip64LocalSizeExtra(plain.length, plain.length + 12);
  const duplicateZip64 = createManualZip([
    {
      name: "duplicate-zip64.bin",
      data: plain,
      password: "pw",
      compressionMethod: 0,
      localCompressedSizeOverride: 0xffffffff,
      localUncompressedSizeOverride: 0xffffffff,
      localExtraFields: concat([zip64Extra, zip64Extra]),
    },
  ]);
  await assert.rejects(() => inspectZip(asBlob(duplicateZip64)), /ZIP64|重复/);
});

test("WinZip AES extra fields require exact length 7 and strength 1, 2, or 3", async () => {
  for (const [label, extra] of [
    ["8-byte AES data", aesExtraFieldBytes(1, new Uint8Array([0]))],
    ["invalid AES strength", aesExtraFieldBytes(4)],
  ] as const) {
    const zip = createManualZip([
      {
        name: "bad-aes.bin",
        aes: { password: "pw", strength: 1, encryptedPayload: new Uint8Array(0) },
        localExtraFields: extra,
      },
    ]);
    await assert.rejects(() => inspectZip(asBlob(zip)), /AES|长度|强度/, label);
  }
});

test("ZIP64 extra fields reject trailing and unexpected non-sentinel bytes", async () => {
  const plain = new TextEncoder().encode("abc");
  const trailingZip64 = createManualZip([
    {
      name: "trailing-zip64.bin",
      data: plain,
      password: "pw",
      compressionMethod: 0,
      localCompressedSizeOverride: 0xffffffff,
      localUncompressedSizeOverride: 0xffffffff,
      localExtraFields: zip64LocalSizeExtra(plain.length, plain.length + 12, 1),
    },
  ]);
  await assert.rejects(() => inspectZip(asBlob(trailingZip64)), /ZIP64/);

  const unexpectedNoSentinel = createManualZip([
    {
      name: "unexpected-zip64.bin",
      data: plain,
      password: "pw",
      compressionMethod: 0,
      localExtraFields: concat([u16(0x0001), u16(1), new Uint8Array([0])]),
    },
  ]);
  await assert.rejects(() => inspectZip(asBlob(unexpectedNoSentinel)), /ZIP64/);
});

test("central-directory ZIP64 extra fields reject trailing bytes after sentinel-directed fields", async () => {
  function centralZip64Fixture(trailingBytes: number): Uint8Array {
    const plain = new TextEncoder().encode("abc");
    const compressedSize = plain.length + 12;
    const zip = createManualZip([
      {
        name: "central-zip64.bin",
        data: plain,
        password: "pw",
        compressionMethod: 0,
        centralExtraFields: zip64LocalSizeExtra(plain.length, compressedSize, trailingBytes),
      },
    ]).slice();
    const central = centralDirectoryOffset(zip);
    for (const fieldOffset of [20, 24]) {
      zip[central + fieldOffset] = 0xff;
      zip[central + fieldOffset + 1] = 0xff;
      zip[central + fieldOffset + 2] = 0xff;
      zip[central + fieldOffset + 3] = 0xff;
    }
    return zip;
  }

  const valid = await inspectZip(asBlob(centralZip64Fixture(0)));
  assert.equal(valid.crackable, true);
  await assert.rejects(() => inspectZip(asBlob(centralZip64Fixture(1))), /ZIP64/);
});

test("truncated ZIP64 extra records and trailing truncated extra headers are rejected", async () => {
  const truncatedRecord = createManualZip([
    {
      name: "truncated.bin",
      data: "abc",
      password: "pw",
      compressionMethod: 0,
      localCompressedSizeOverride: 0xffffffff,
      localExtraFields: concat([u16(0x0001), u16(8), u32(0)]), // declares 8 bytes, contains only 4
    },
  ]);
  await assert.rejects(() => inspectZip(asBlob(truncatedRecord)), /扩展字段/);

  const truncatedHeader = createManualZip([
    {
      name: "truncated-header.bin",
      data: "abc",
      password: "pw",
      compressionMethod: 0,
      localExtraFields: new Uint8Array([1, 2]),
    },
  ]);
  await assert.rejects(() => inspectZip(asBlob(truncatedHeader)), /扩展字段头/);
});

test("unresolved central ZIP64 sentinel values are rejected", async () => {
  for (const [fieldOffset, label] of [
    [20, "compressed size"],
    [24, "uncompressed size"],
    [42, "local header offset"],
  ] as const) {
    const zip = createZipCryptoFixture({ password: "pw", compressionMethod: 0, useDataDescriptor: false }).slice();
    const central = centralDirectoryOffset(zip);
    for (let index = 0; index < 4; index += 1) zip[central + fieldOffset + index] = 0xff;
    await assert.rejects(() => inspectZip(asBlob(zip)), /ZIP64/, label);
  }
});

test("AE-1 and AE-2 WinZip AES metadata versions are both accepted", async () => {
  const ae2 = createManualAesFixture({ password: "pw" });
  const ae2Inspection = await inspectZip(asBlob(ae2));
  assert.equal(ae2Inspection.crackable, true);

  const ae1 = mutateAesExtraFields(createManualAesFixture({ password: "pw" }), (field) => {
    field[0] = 1;
    field[1] = 0;
  });
  const ae1Inspection = await inspectZip(asBlob(ae1));
  assert.equal(ae1Inspection.crackable, true);
  assert.equal(ae1Inspection.hash?.target.kind, "winzipAes");
  assert.equal(await verifyCandidate(ae1Inspection.hash!.target, "pw"), true);
});

test("invalid WinZip AES vendor IDs and versions are rejected strictly", async () => {
  const badVersion = mutateAesExtraFields(createManualAesFixture({ password: "pw" }), (field) => {
    field[0] = 3;
    field[1] = 0;
  });
  await assert.rejects(() => inspectZip(asBlob(badVersion)), /AE-1|AE-2/);

  const badVendor = mutateAesExtraFields(createManualAesFixture({ password: "pw" }), (field) => {
    field[2] = 0x58;
    field[3] = 0x58;
  });
  await assert.rejects(() => inspectZip(asBlob(badVendor)), /厂商标识/);
});

test("invalid central-directory WinZip AES metadata is rejected even when local metadata is valid", async () => {
  function aesExtra(version: number, vendor: number, declaredLength = 7): Uint8Array {
    return concat([
      u16(0x9901),
      u16(declaredLength),
      u16(version),
      u16(vendor),
      new Uint8Array([1]),
      u16(0),
    ]);
  }

  for (const [label, extra] of [
    ["bad vendor", aesExtra(2, 0x5858)],
    ["bad version", aesExtra(3, 0x4541)],
    ["truncated AE record", aesExtra(2, 0x4541, 6)],
  ] as const) {
    const zip = createManualZip([
      {
        name: "aes.bin",
        aes: { password: "pw", strength: 1, encryptedPayload: new Uint8Array(0) },
        centralExtraFields: extra,
      },
    ]);
    await assert.rejects(() => inspectZip(asBlob(zip)), /AES|扩展字段/, label);
  }
});

test("hashcat payload limits are inclusive at the exact ZipCrypto and WinZip AES boundaries", async () => {
  const zipCrypto = createManualZip([
    {
      name: "exact-limit.bin",
      data: new Uint8Array(327_668), // + 12-byte header = exactly 327,680 encrypted bytes
      password: "pw",
      compressionMethod: 0,
    },
  ]);
  const zipCryptoInspection = await inspectZip(asBlob(zipCrypto));
  assert.equal(zipCryptoInspection.hash?.hashcatExportable, true);
  assert.equal(typeof zipCryptoInspection.hash?.hashString, "string");

  const aes = createManualAesFixture({
    password: "pw",
    encryptedPayload: new Uint8Array(8 * 1024 * 1024),
  });
  const aesInspection = await inspectZip(asBlob(aes));
  assert.equal(aesInspection.hash?.hashcatExportable, true);
  assert.equal(typeof aesInspection.hash?.hashString, "string");
});

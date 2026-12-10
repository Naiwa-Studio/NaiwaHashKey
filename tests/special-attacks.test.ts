import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { BlobReader, BlobWriter, ZipReader } from "@zip.js/zip.js";
import { inspectSevenZip } from "../src/core/sevenZip.ts";
import { sevenZipKey, verifySevenZipWithKey } from "../src/core/crack/sevenZip.ts";
import {
  buildSevenZipKeyTable,
  clearMemorySevenZipKeyTables,
  crackSevenZipWithKeyTables,
  decodeSevenZipKeyTable,
  deleteSevenZipKeyTable,
  encodeSevenZipKeyTable,
  getSevenZipKeyTable,
  isSevenZipTargetTableCompatible,
  listSevenZipKeyTables,
  mergeSevenZipKeyEntries,
  saveSevenZipKeyTable,
} from "../src/core/crack/sevenZipKeyTable.ts";
import {
  attackZipCryptoKnownPlaintext,
  buildDeflatePlaintextCandidates,
  decryptZipArchiveWithKeys,
  formatZipCryptoKeys,
  parseHexBytes,
  prepareZipKpaInput,
  rewindZipCryptoKeys,
} from "../src/core/crack/zipKnownPlaintext.ts";
import {
  createZipCryptoKeys,
  decryptZipCryptoByte,
  updateZipCryptoKeys,
} from "../src/core/crack/zipCrypto.ts";
import {
  listZipCryptoEntries,
  loadZipCryptoTargetByName,
  readUnencryptedZipRawEntry,
} from "../src/core/zip.ts";
import { asBlob, createManualZip } from "./helpers/zipFixtures.ts";

// ==================== Feature A: 7z Precomputed Key Table ====================

test("7z key table .n7kt binary format round-trips UTF-8/empty passwords and rejects corruption", () => {
  const entries = [
    { password: "", key: sevenZipKey("", new Uint8Array(), 4) },
    { password: "secret123", key: sevenZipKey("secret123", new Uint8Array(), 4) },
    { password: "中文密码🔐", key: sevenZipKey("中文密码🔐", new Uint8Array(), 4) },
  ];
  const encoded = encodeSevenZipKeyTable({ numCyclesPower: 4, entries });
  const decoded = decodeSevenZipKeyTable(encoded, { name: "测试表" });

  assert.equal(decoded.name, "测试表");
  assert.equal(decoded.numCyclesPower, 4);
  assert.equal(decoded.salt.length, 0);
  assert.equal(decoded.count, 3);
  assert.equal(decoded.entries[0].password, "");
  assert.equal(decoded.entries[1].password, "secret123");
  assert.equal(decoded.entries[2].password, "中文密码🔐");
  assert.deepEqual(decoded.entries[2].key, entries[2].key);

  // Reject bad magic & truncated buffer
  const badMagic = encoded.slice();
  badMagic[0] = 0x00;
  assert.throws(() => decodeSevenZipKeyTable(badMagic), /N7KT/);
  assert.throws(() => decodeSevenZipKeyTable(encoded.subarray(0, 10)), /过短/);
  assert.throws(() => decodeSevenZipKeyTable(encoded.subarray(0, encoded.length - 5)), /截断|损坏/);
});

test("7z key table builder deduplicates, supports incremental merge, cancellation, and storage CRUD", async () => {
  clearMemorySevenZipKeyTables();

  const built = await buildSevenZipKeyTable({
    passwords: ["aaa", "bbb", "aaa", "ccc"],
    numCyclesPower: 4,
    existingPasswords: new Set(["bbb"]),
  });
  assert.equal(built.cancelled, false);
  assert.deepEqual(
    built.entries.map((e) => e.password),
    ["aaa", "ccc"],
  );

  // Merge deduplicates properly
  const merged = mergeSevenZipKeyEntries(built.entries, [
    { password: "ccc", key: new Uint8Array(32) },
    { password: "ddd", key: sevenZipKey("ddd", new Uint8Array(), 4) },
  ]);
  assert.deepEqual(
    merged.map((e) => e.password),
    ["aaa", "ccc", "ddd"],
  );

  // Persist -> list -> load -> delete
  const meta = await saveSevenZipKeyTable({
    name: "测试存储表",
    numCyclesPower: 4,
    entries: merged,
  });
  const list = await listSevenZipKeyTables();
  assert.equal(list.length, 1);
  assert.equal(list[0].id, meta.id);
  assert.equal(list[0].count, 3);

  const loaded = await getSevenZipKeyTable(meta.id);
  assert.ok(loaded);
  assert.equal(loaded.entries.length, 3);
  assert.deepEqual(loaded.entries[0].key, built.entries[0].key);

  await deleteSevenZipKeyTable(meta.id);
  assert.equal((await listSevenZipKeyTables()).length, 0);
});

test("7z precomputed key table cracks real 2^19 unsalted 7z fixtures instantaneously without recomputing SHA-256", async () => {
  const copyArchive = new Blob([readFileSync("tests/fixtures/mhe-off-copy.7z")]);
  const lzmaHeaderArchive = new Blob([readFileSync("tests/fixtures/mhe-on-lzma.7z")]);

  const inspCopy = await inspectSevenZip(copyArchive);
  const inspLzma = await inspectSevenZip(lzmaHeaderArchive);
  assert.ok(inspCopy.hash && inspLzma.hash);

  // Salted target must be flagged incompatible
  const saltedCompat = isSevenZipTargetTableCompatible({
    ...inspCopy.hash.target,
    salt: new Uint8Array([1, 2, 3, 4]),
  });
  assert.equal(saltedCompat.compatible, false);

  // Unsalted target must be compatible
  assert.equal(isSevenZipTargetTableCompatible(inspCopy.hash.target).compatible, true);

  // Build ONE precomputed table for 2^19 (just 3 entries so unit test stays fast)
  const built = await buildSevenZipKeyTable({
    passwords: ["wrong1", "secret123", "wrong2"],
    numCyclesPower: 19,
  });
  const encoded = encodeSevenZipKeyTable({ numCyclesPower: 19, entries: built.entries });
  const table = decodeSevenZipKeyTable(encoded, { name: "标准 2^19 表" });

  // Verify direct key helper
  assert.equal(verifySevenZipWithKey(inspCopy.hash.target, built.entries[0].key), false);
  assert.equal(verifySevenZipWithKey(inspCopy.hash.target, built.entries[1].key), true);

  // Reuse the SAME precomputed table against BOTH different 7z archives at millisecond speed!
  const res1 = await crackSevenZipWithKeyTables({
    target: inspCopy.hash.target,
    tables: [table],
  });
  assert.equal(res1.status, "found");
  assert.equal(res1.password, "secret123");
  assert.equal(res1.tried, 2);

  const res2 = await crackSevenZipWithKeyTables({
    target: inspLzma.hash.target,
    tables: [table],
  });
  assert.equal(res2.status, "found");
  assert.equal(res2.password, "secret123");
  assert.equal(res2.tried, 2);
});

// ==================== Feature B: ZipCrypto Known-Plaintext Attack ====================

test("ZipCrypto KPA helpers parse hex, auto-prepend checkByte, and rewind keys accurately", () => {
  assert.deepEqual(
    Array.from(parseHexBytes("89 50 4E 47 0d:0a,1a-0a")),
    [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
  );
  assert.throws(() => parseHexBytes("abc"), /十六进制/);

  const initial = createZipCryptoKeys(new TextEncoder().encode("Rewind!Long#Key99"));
  const plain = new TextEncoder().encode("0123456789abcdef_hello_zipcrypto_rewind");
  const cipher = new Uint8Array(plain.length);
  const k: [number, number, number] = [...initial];
  for (let i = 0; i < plain.length; i += 1) {
    cipher[i] = plain[i] ^ decryptZipCryptoByte(k);
    updateZipCryptoKeys(k, plain[i]);
  }
  const rewound = rewindZipCryptoKeys(k, cipher, plain.length);
  assert.deepEqual(rewound, initial);

  // 11 bytes at payloadOffset 0 + 1 checkByte = 12 bytes (accepted!)
  const dummyTarget = {
    kind: "zipCrypto" as const,
    entryName: "a.bin",
    compressionMethod: 0,
    compressedSize: 30,
    uncompressedSize: 18,
    crc32: 0,
    checkByte: 0x77,
    usesModTimeCheck: false,
    dosModTime: 0,
    encryptedData: new Uint8Array(30),
  };
  const prep = prepareZipKpaInput(dummyTarget, new Uint8Array(11), 0);
  assert.equal(prep.offset, 11);
  assert.equal(prep.plaintext.length, 12);
  assert.equal(prep.plaintext[0], 0x77);
  assert.equal(prep.includesCheckByte, true);

  // 10 bytes at payloadOffset 0 => only 11 total => rejected
  assert.throws(() => prepareZipKpaInput(dummyTarget, new Uint8Array(10), 0), /至少需要/);
  // 11 bytes at nonzero offset => no checkByte => rejected
  assert.throws(() => prepareZipKpaInput(dummyTarget, new Uint8Array(11), 1), /至少需要/);
});

test("ZipCrypto KPA recovers exact internal keys for a 24-char password and decrypts entire multi-file ZIP without password", async () => {
  const unbreakablePassword = "X9!vL2#pQ8$mK4&zW7*nB1@r";
  const expectedKeys = createZipCryptoKeys(new TextEncoder().encode(unbreakablePassword));

  // Build a real multi-file ZipCrypto ZIP:
  // 1) known.bin (Stored, 8KB) — user has an unencrypted copy of this file
  // 2) secret.txt (Deflate) — user does NOT know this file's contents at all!
  const knownBytes = new Uint8Array(8192);
  for (let i = 0; i < knownBytes.length; i += 1) {
    knownBytes[i] = ((i * 53 + 17) ^ (i >>> 4)) & 0xff;
  }
  const secretText = "机密文档内容：完全不需要原密码，内部密钥即可直接解密整个 ZIP！🎉";

  const zipBytes = createManualZip([
    {
      name: "known.bin",
      data: knownBytes,
      password: unbreakablePassword,
      compressionMethod: 0,
    },
    {
      name: "folder/secret.txt",
      data: secretText,
      password: unbreakablePassword,
      compressionMethod: 8,
    },
  ]);
  const zipBlob = asBlob(zipBytes);

  // 1. List entries and load target for known.bin
  const entries = await listZipCryptoEntries(zipBlob);
  assert.equal(entries.length, 2);
  const target = await loadZipCryptoTargetByName(zipBlob, "known.bin");
  assert.ok(target);

  // 2. Run Biham-Kocher known-plaintext attack
  const kpaResult = await attackZipCryptoKnownPlaintext({
    target,
    plaintext: knownBytes,
    payloadOffset: 0,
  });
  assert.equal(kpaResult.status, "found");
  assert.ok(kpaResult.keys);
  assert.equal(kpaResult.keysHex, formatZipCryptoKeys(expectedKeys));

  // 3. Use ONLY the recovered internal keys (NO password string!) to unlock the ENTIRE ZIP
  const unlocked = await decryptZipArchiveWithKeys({
    zipBlob,
    keys: kpaResult.keys,
    archiveName: "locked.zip",
  });
  assert.equal(unlocked.fileCount, 2);
  assert.equal(unlocked.downloadName, "locked_已密钥解锁.zip");

  // 4. Verify the unlocked ZIP opens without any password and secret.txt matches 100%
  const reader = new ZipReader(new BlobReader(unlocked.blob));
  try {
    const unlockedEntries = await reader.getEntries();
    const secretEntry = unlockedEntries.find((e) => e.filename === "folder/secret.txt");
    assert.ok(secretEntry && !secretEntry.directory && "getData" in secretEntry);
    const decryptedBlob = await secretEntry.getData!(new BlobWriter());
    assert.equal(await decryptedBlob.text(), secretText);
  } finally {
    await reader.close();
  }
});

test("ZipCrypto KPA supports Deflate entries via unencrypted reference ZIP stream extraction", async () => {
  const password = "DeflateKpa#Password2026";
  const expectedKeys = createZipCryptoKeys(new TextEncoder().encode(password));

  // Incompressible pseudo-random bytes so the Deflate stream is also ~8KB (fast Z-reduction in JS!)
  const rawPayload = new Uint8Array(8192);
  let seed = 0x13579bdf;
  for (let i = 0; i < rawPayload.length; i += 1) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    rawPayload[i] = (seed >>> 24) & 0xff;
  }

  const encryptedZip = asBlob(
    createManualZip([
      { name: "photo.dat", data: rawPayload, password, compressionMethod: 8 },
    ]),
  );
  const unencryptedZip = asBlob(
    createManualZip([
      { name: "photo.dat", data: rawPayload, compressionMethod: 8 },
    ]),
  );

  // Extract raw Deflate stream from the unencrypted ZIP
  const extracted = await readUnencryptedZipRawEntry(unencryptedZip, "photo.dat");
  assert.ok(extracted);
  assert.equal(extracted.compressionMethod, 8);

  const target = await loadZipCryptoTargetByName(encryptedZip, "photo.dat");
  assert.ok(target);
  assert.equal(target.compressionMethod, 8);

  // Verify buildDeflatePlaintextCandidates produces non-empty streams too
  const deflateCands = buildDeflatePlaintextCandidates(rawPayload);
  assert.ok(deflateCands.length >= 1);

  const kpaResult = await attackZipCryptoKnownPlaintext({
    target,
    plaintext: extracted.rawStream,
    payloadOffset: 0,
  });
  assert.equal(kpaResult.status, "found");
  assert.equal(kpaResult.keysHex, formatZipCryptoKeys(expectedKeys));
});

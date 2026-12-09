import assert from "node:assert/strict";
import test from "node:test";
import { deflateRawSync } from "node:zlib";
import { verifyCandidate } from "../src/core/crack/browserEngine.ts";
import { crc32 } from "../src/core/crack/zipCrypto.ts";
import {
  HmacSha1Stream,
  hmacSha1,
  hmacSha1Pure,
  hmacSha1PureStreaming,
  pbkdf2HmacSha1,
  pbkdf2HmacSha1Pure,
  sha1Bytes,
} from "../src/core/crack/winzipAes.ts";
import { inspectZip } from "../src/core/zip.ts";
import { asBlob, createManualZip } from "./helpers/zipFixtures.ts";

function hex(data: Uint8Array): string {
  return [...data].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

test("CRC32, SHA-1, HMAC-SHA1, and PBKDF2 test vectors", () => {
  assert.equal(crc32(new TextEncoder().encode("123456789")), 0xcbf43926);
  assert.equal(hex(sha1Bytes(new TextEncoder().encode("abc"))), "a9993e364706816aba3e25717850c26c9cd0d89d");
  assert.equal(
    hex(hmacSha1Pure(new TextEncoder().encode("key"), new TextEncoder().encode("The quick brown fox jumps over the lazy dog"))),
    "de7c9b85b8b78aa6bc8a7a36f70a90701c9db4d9",
  );
  assert.equal(
    hex(pbkdf2HmacSha1Pure(new TextEncoder().encode("password"), new TextEncoder().encode("salt"), 1, 20)),
    "0c60c80f961f0e71f3a9b524af6012062fe037a6",
  );
});

test("incremental SHA-1/HMAC-SHA1 matches one-shot digests across awkward chunk boundaries", () => {
  const key = new TextEncoder().encode("authentication-key");
  const message = new Uint8Array(200_001);
  for (let index = 0; index < message.length; index += 1) message[index] = index & 0xff;

  const streaming = new HmacSha1Stream(key);
  const chunkSizes = [1, 63, 64, 65, 127, 4096, 8191, 997];
  let offset = 0;
  let chunkIndex = 0;
  while (offset < message.length) {
    const end = Math.min(message.length, offset + chunkSizes[chunkIndex % chunkSizes.length]);
    streaming.update(message.subarray(offset, end));
    offset = end;
    chunkIndex += 1;
  }
  assert.deepEqual(streaming.digest(), hmacSha1Pure(key, message));
  assert.deepEqual(hmacSha1PureStreaming(key, message), hmacSha1Pure(key, message));
});

test("WebCrypto PBKDF2/HMAC-SHA1 and pure TypeScript fallbacks are byte-identical", async () => {
  const password = new TextEncoder().encode("pässword-with-unicode-密码");
  const salt = new Uint8Array([1, 99, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]);
  const message = new Uint8Array(128_123);
  for (let index = 0; index < message.length; index += 1) message[index] = (index * 37) & 0xff;

  assert.deepEqual(
    await pbkdf2HmacSha1(password, salt, 1000, 66),
    pbkdf2HmacSha1Pure(password, salt, 1000, 66),
  );
  assert.deepEqual(await hmacSha1(salt, message), hmacSha1Pure(salt, message));
  assert.deepEqual(await hmacSha1(salt, message), hmacSha1PureStreaming(salt, message));
});

test("bounded streaming ZipCrypto inflation rejects crafted oversized deflate output", async () => {
  const password = "zip-bomb-password";
  // Highly compressible zeros produce a small DEFLATE stream but a large output.
  // The archive metadata declares only one uncompressed byte, so verification
  // must abort as soon as the stream crosses that declared bound.
  const oversizedCompressed = new Uint8Array(deflateRawSync(new Uint8Array(1024 * 1024)));
  const zip = createManualZip([
    {
      name: "crafted.bin",
      data: "A",
      password,
      compressionMethod: 8,
      compressedDataOverride: oversizedCompressed,
    },
  ]);
  const inspection = await inspectZip(asBlob(zip));
  assert.equal(inspection.crackable, true);
  assert.ok(inspection.hash);
  assert.equal(inspection.hash.target.kind, "zipCrypto");
  assert.equal(await verifyCandidate(inspection.hash.target, password), false);
});
